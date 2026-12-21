#!/usr/bin/env node
// Servidor MCP de FFmpeg (sin dependencias): le da a Claude herramientas para editar video y audio.
// Se registra en .mcp.json (raíz del repo) y habla JSON-RPC por stdin/stdout, un mensaje por línea.
// Solo toca archivos dentro de este repositorio o de la carpeta temporal del sistema.
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MOTOR = path.resolve(AQUI, '..');
const REPO = path.resolve(MOTOR, '..');
const TMP = path.resolve(tmpdir());

function ruta(p, {debeExistir = false} = {}) {
	if (typeof p !== 'string' || !p.trim()) throw new Error('Falta una ruta de archivo.');
	const abs = path.resolve(REPO, p);
	const dentro = (base) => abs === base || abs.startsWith(base + path.sep);
	if (!dentro(REPO) && !dentro(TMP)) throw new Error(`Ruta fuera del proyecto: ${p}`);
	if (debeExistir && !existsSync(abs)) throw new Error(`No existe: ${p}`);
	if (!debeExistir) mkdirSync(path.dirname(abs), {recursive: true});
	return abs;
}

function correr(bin, args, {cwd = REPO} = {}) {
	return new Promise((resolve, reject) => {
		const p = spawn(bin, args, {cwd, stdio: ['ignore', 'pipe', 'pipe']});
		let out = '';
		let err = '';
		p.stdout.on('data', (d) => (out += d));
		p.stderr.on('data', (d) => (err += d));
		p.on('error', reject);
		p.on('close', (code) => (code === 0 ? resolve({out, err}) : reject(new Error(`${path.basename(bin)} falló (${code}): ${err.slice(-1500)}`))));
	});
}
const ffmpeg = (args) => correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

async function info(abs) {
	const {out} = await correr('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', abs]);
	const j = JSON.parse(out);
	const v = j.streams.find((s) => s.codec_type === 'video');
	const a = j.streams.find((s) => s.codec_type === 'audio');
	const fps = v?.avg_frame_rate ? (([n, d]) => (d ? +(n / d).toFixed(3) : 0))(v.avg_frame_rate.split('/').map(Number)) : undefined;
	return {
		duracion_s: +(+j.format.duration || 0).toFixed(3),
		tamano_mb: +(statSync(abs).size / 1048576).toFixed(2),
		video: v ? {ancho: v.width, alto: v.height, fps, codec: v.codec_name} : null,
		audio: a ? {codec: a.codec_name, canales: a.channels, hz: +a.sample_rate} : null,
	};
}

async function lufs(abs) {
	const {err} = await correr('ffmpeg', ['-hide_banner', '-nostats', '-i', abs, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
	const I = err.match(/I:\s+(-?[\d.]+) LUFS/g);
	const P = err.match(/Peak:\s+(-?[\d.]+) dBFS/g);
	return {lufs: I ? parseFloat(I.at(-1).split(':')[1]) : null, pico_dbfs: P ? parseFloat(P.at(-1).split(':')[1]) : null};
}

const VIDEO_OUT = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
const AUDIO_OUT = ['-c:a', 'aac', '-b:a', '192k'];

const HERRAMIENTAS = [
	{
		name: 'info_video',
		description: 'Muestra duración, tamaño, resolución, fps y audio de un video o audio.',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}}, required: ['archivo']},
		run: async ({archivo}) => info(ruta(archivo, {debeExistir: true})),
	},
	{
		name: 'recortar',
		description: 'Corta un pedazo de un video (inicio y fin en segundos).',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, inicio: {type: 'number'}, fin: {type: 'number'}, salida: {type: 'string'}}, required: ['archivo', 'inicio', 'fin', 'salida']},
		run: async ({archivo, inicio, fin, salida}) => {
			if (!(fin > inicio)) throw new Error('fin debe ser mayor que inicio.');
			const o = ruta(salida);
			await ffmpeg(['-ss', String(inicio), '-i', ruta(archivo, {debeExistir: true}), '-t', String(fin - inicio), ...VIDEO_OUT, ...AUDIO_OUT, o]);
			return info(o);
		},
	},
	{
		name: 'unir',
		description: 'Une varios videos en uno, en orden (los pasa todos a 1080x1920, 30 fps).',
		inputSchema: {type: 'object', properties: {archivos: {type: 'array', items: {type: 'string'}}, salida: {type: 'string'}}, required: ['archivos', 'salida']},
		run: async ({archivos, salida}) => {
			if (!Array.isArray(archivos) || archivos.length < 2) throw new Error('Pasa al menos 2 videos.');
			const abs = archivos.map((a) => ruta(a, {debeExistir: true}));
			const datos = await Promise.all(abs.map(info));
			const partes = abs.map((_, i) => {
				const v = `[${i}:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p[v${i}]`;
				// Un video sin sonido recibe silencio de su misma duración.
				const a = datos[i].audio
					? `[${i}:a]aresample=48000,aformat=channel_layouts=stereo[a${i}]`
					: `anullsrc=r=48000:cl=stereo,atrim=0:${datos[i].duracion_s}[a${i}]`;
				return `${v};${a}`;
			});
			const filtro = partes.join(';') + ';' + abs.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${abs.length}:v=1:a=1[v][a]`;
			const o = ruta(salida);
			await ffmpeg([...abs.flatMap((a) => ['-i', a]), '-filter_complex', filtro, '-map', '[v]', '-map', '[a]', ...VIDEO_OUT, ...AUDIO_OUT, o]);
			return info(o);
		},
	},
	{
		name: 'vertical',
		description: 'Pasa un video horizontal a vertical 9:16 (1080x1920): "recorte" llena la pantalla, "fondo_borroso" lo deja completo sobre un fondo desenfocado.',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, salida: {type: 'string'}, modo: {type: 'string', enum: ['recorte', 'fondo_borroso']}}, required: ['archivo', 'salida']},
		run: async ({archivo, salida, modo = 'fondo_borroso'}) => {
			const vf =
				modo === 'recorte'
					? 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1'
					: 'split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:2,eq=brightness=-0.08[f];[b]scale=1080:1920:force_original_aspect_ratio=decrease[c];[f][c]overlay=(W-w)/2:(H-h)/2,setsar=1';
			const o = ruta(salida);
			await ffmpeg(['-i', ruta(archivo, {debeExistir: true}), '-filter_complex', vf, ...VIDEO_OUT, '-c:a', 'copy', o]);
			return info(o);
		},
	},
	{
		name: 'poner_musica',
		description: 'Pone música de fondo a un video. Si el video tiene voz, la música baja sola cuando hablan (ducking).',
		inputSchema: {type: 'object', properties: {video: {type: 'string'}, musica: {type: 'string'}, salida: {type: 'string'}, volumen_musica: {type: 'number', description: '0 a 1 (por defecto 0.25)'}}, required: ['video', 'musica', 'salida']},
		run: async ({video, musica, salida, volumen_musica = 0.25}) => {
			const v = ruta(video, {debeExistir: true});
			const d = (await info(v)).duracion_s;
			const tieneVoz = (await info(v)).audio !== null;
			const fade = `afade=t=out:st=${Math.max(0, d - 1.5)}:d=1.5`;
			const filtro = tieneVoz
				? `[1:a]volume=${volumen_musica},atrim=0:${d},${fade}[m];[0:a]asplit[voz][key];[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=400[md];[voz][md]amix=inputs=2:duration=first:normalize=0[a]`
				: `[1:a]volume=${volumen_musica},atrim=0:${d},${fade}[a]`;
			const o = ruta(salida);
			await ffmpeg(['-i', v, '-stream_loop', '-1', '-i', ruta(musica, {debeExistir: true}), '-filter_complex', filtro, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', ...AUDIO_OUT, '-shortest', o]);
			return info(o);
		},
	},
	{
		name: 'extraer_audio',
		description: 'Saca el audio de un video (mp3, m4a o wav según la extensión de salida).',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, salida: {type: 'string'}}, required: ['archivo', 'salida']},
		run: async ({archivo, salida}) => {
			const o = ruta(salida);
			const ext = path.extname(o).toLowerCase();
			const codec = ext === '.wav' ? ['-c:a', 'pcm_s16le'] : ext === '.mp3' ? ['-c:a', 'libmp3lame', '-q:a', '2'] : AUDIO_OUT;
			await ffmpeg(['-i', ruta(archivo, {debeExistir: true}), '-vn', ...codec, o]);
			return info(o);
		},
	},
	{
		name: 'quemar_subtitulos',
		description: 'Pega subtítulos (.srt o .ass) dentro del video para que siempre se vean.',
		inputSchema: {type: 'object', properties: {video: {type: 'string'}, subtitulos: {type: 'string'}, salida: {type: 'string'}}, required: ['video', 'subtitulos', 'salida']},
		run: async ({video, subtitulos, salida}) => {
			const s = ruta(subtitulos, {debeExistir: true});
			const o = ruta(salida);
			const estilo = s.endsWith('.srt') ? ":force_style='FontName=Inter Display,FontSize=16,Bold=1,Outline=3,Shadow=0,MarginV=180,Alignment=2'" : '';
			const esc = path.relative(REPO, s).replace(/\\/g, '/').replace(/'/g, "\\'").replace(/:/g, '\\:');
			await ffmpeg(['-i', ruta(video, {debeExistir: true}), '-vf', `subtitles='${esc}'${estilo}`, ...VIDEO_OUT, '-c:a', 'copy', o]);
			return info(o);
		},
	},
	{
		name: 'comprimir',
		description: 'Hace el video más liviano para mandarlo por WhatsApp o subirlo más rápido.',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, salida: {type: 'string'}, calidad: {type: 'string', enum: ['alta', 'media', 'baja']}}, required: ['archivo', 'salida']},
		run: async ({archivo, salida, calidad = 'media'}) => {
			const crf = {alta: '21', media: '25', baja: '29'}[calidad] ?? '25';
			const o = ruta(salida);
			await ffmpeg(['-i', ruta(archivo, {debeExistir: true}), '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '128k', o]);
			return info(o);
		},
	},
	{
		name: 'cuadro',
		description: 'Saca una foto (JPG) de un momento del video, para portada o para revisar.',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, tiempo: {type: 'number'}, salida: {type: 'string'}}, required: ['archivo', 'tiempo', 'salida']},
		run: async ({archivo, tiempo, salida}) => {
			const o = ruta(salida);
			await ffmpeg(['-ss', String(tiempo), '-i', ruta(archivo, {debeExistir: true}), '-frames:v', '1', '-q:v', '2', o]);
			return {archivo: o};
		},
	},
	{
		name: 'normalizar_volumen',
		description: 'Deja el volumen al nivel de YouTube, TikTok e Instagram (-14 LUFS) sin saturar.',
		inputSchema: {type: 'object', properties: {archivo: {type: 'string'}, salida: {type: 'string'}, lufs: {type: 'number'}}, required: ['archivo', 'salida']},
		run: async ({archivo, salida, lufs: meta = -14}) => {
			const a = ruta(archivo, {debeExistir: true});
			const antes = await lufs(a);
			if (antes.lufs === null) throw new Error('El archivo no tiene audio.');
			const o = ruta(salida);
			const conVideo = (await info(a)).video !== null;
			await ffmpeg(['-i', a, '-af', `volume=${(meta - antes.lufs).toFixed(2)}dB,alimiter=limit=0.84:attack=4:release=60:level=disabled`, ...(conVideo ? ['-c:v', 'copy'] : []), ...AUDIO_OUT, o]);
			return {antes, despues: await lufs(o)};
		},
	},
	{
		name: 'crear_reel',
		description: 'Hace un reel completo con el motor (voz, mundo 3D, personaje, subtítulos, música) a partir de un guion JSON en motor/guiones/.',
		inputSchema: {type: 'object', properties: {guion: {type: 'string', description: 'p. ej. motor/guiones/mi-tema.json'}}, required: ['guion']},
		run: async ({guion}) => {
			const g = ruta(guion, {debeExistir: true});
			const {out} = await correr(process.execPath, [path.join(MOTOR, 'scripts', 'hacer-reel.mjs'), g], {cwd: REPO});
			return {resultado: out.trim().split('\n').slice(-6).join('\n')};
		},
	},
];

// ---------------- JSON-RPC por stdio ----------------
const enviar = (m) => process.stdout.write(JSON.stringify(m) + '\n');
const responder = (id, result) => enviar({jsonrpc: '2.0', id, result});
const fallar = (id, code, message) => enviar({jsonrpc: '2.0', id, error: {code, message}});

async function atender(m) {
	const {id, method, params = {}} = m;
	const esPedido = id !== undefined && id !== null;
	try {
		if (method === 'initialize') {
			return responder(id, {
				protocolVersion: typeof params.protocolVersion === 'string' ? params.protocolVersion : '2024-11-05',
				capabilities: {tools: {}},
				serverInfo: {name: 'ffmpeg-motor', version: '1.0.0'},
			});
		}
		if (method === 'ping') return esPedido && responder(id, {});
		if (method === 'tools/list') return responder(id, {tools: HERRAMIENTAS.map(({name, description, inputSchema}) => ({name, description, inputSchema}))});
		if (method === 'tools/call') {
			const h = HERRAMIENTAS.find((x) => x.name === params.name);
			if (!h) return fallar(id, -32602, `Herramienta desconocida: ${params.name}`);
			try {
				const r = await h.run(params.arguments ?? {});
				return responder(id, {content: [{type: 'text', text: JSON.stringify(r, null, 2)}]});
			} catch (e) {
				return responder(id, {content: [{type: 'text', text: String(e.message ?? e)}], isError: true});
			}
		}
		if (method?.startsWith('notifications/')) return;
		if (esPedido) fallar(id, -32601, `Método no soportado: ${method}`);
	} catch (e) {
		if (esPedido) fallar(id, -32603, String(e.message ?? e));
	}
}

const rl = readline.createInterface({input: process.stdin});
rl.on('line', (linea) => {
	if (!linea.trim()) return;
	let m;
	try {
		m = JSON.parse(linea);
	} catch {
		return fallar(null, -32700, 'JSON inválido');
	}
	for (const x of Array.isArray(m) ? m : [m]) atender(x);
});
