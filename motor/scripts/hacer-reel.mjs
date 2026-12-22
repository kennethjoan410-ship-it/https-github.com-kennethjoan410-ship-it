#!/usr/bin/env node
/*
  Hace un reel vertical completo a partir de un guion JSON:
  voz (ya grabada, o gratis con edge-tts) → tiempos de cada palabra → mezcla con música y efectos → mundo 3D en Remotion → MP4 final.

  uso:  node motor/scripts/hacer-reel.mjs motor/guiones/<tema>.json
        (o desde motor/:  npm run reel -- guiones/<tema>.json)
  opciones:  --sin-video   solo voz, audio y datos (para revisar rápido)
             --cuadros 30,90   además saca esas fotos sueltas para revisar

  El guion (ver motor/guiones/EJEMPLO.json):
  {
    "titulo": "…", "voz": "es-GT-MartaNeural", "velocidad": "+8%", "musica": "alegre|tranquila|misterio|energia",
    "paleta": "dia|atardecer|noche",
    "voz_grabada": "carpeta/con/escena_00.wav, escena_01.wav…",   (opcional: usa esa voz en vez de edge-tts)
    "escenas": [ {"texto": "Frase con *palabra importante*.", "titular": "IDEA CORTA", "imagen": "ruta/opcional.jpg",
                  "icono": "moneda", "dato": "70%", "color": "#FFD23F", "gesto": "saludo|senala|brazos|piensa|normal"} ]
  }
*/
import {spawn, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const MOTOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(MOTOR, '..');
const SR = 48000;
const FPS = 30;
const PYTHON = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const COLORES = ['#4FC6FF', '#FF8A3D', '#3EE07B', '#B57BFF', '#FF5D8F', '#FFD23F', '#2EC4B6', '#FF6B6B'];
const MUSICAS = ['alegre', 'tranquila', 'misterio', 'energia'];

const args = process.argv.slice(2);
const guionRuta = args.find((a) => a.endsWith('.json'));
const SIN_VIDEO = args.includes('--sin-video');
const CUADROS = (() => {
	const i = args.indexOf('--cuadros');
	return i >= 0 ? args[i + 1].split(',').map(Number) : [];
})();
if (!guionRuta) {
	console.log('uso: node motor/scripts/hacer-reel.mjs motor/guiones/<tema>.json');
	process.exit(1);
}

const paso = (m) => console.log(`\n▶ ${m}`);
const fallar = (m) => {
	console.error(`\n✖ ${m}`);
	process.exit(1);
};

// ------------------------------------------------------------ utilidades
function correr(bin, a, {entrada, binario = false} = {}) {
	const r = spawnSync(bin, a, {input: entrada, maxBuffer: 1 << 30, encoding: binario ? 'buffer' : 'utf8'});
	if (r.error) fallar(`No se pudo ejecutar ${bin}: ${r.error.message}`);
	if (r.status !== 0) fallar(`${bin} falló:\n${(binario ? r.stderr.toString() : r.stderr).slice(-2000)}`);
	return r;
}
const ffmpegLeer = (archivo, canales = 1) => {
	const r = correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', archivo, '-f', 'f32le', '-ac', String(canales), '-ar', String(SR), '-'], {binario: true});
	const b = r.stdout;
	return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4).slice();
};
function escribirWav(ruta, izq, der) {
	const n = izq.length;
	const buf = Buffer.alloc(44 + n * 8);
	buf.write('RIFF', 0);
	buf.writeUInt32LE(36 + n * 8, 4);
	buf.write('WAVEfmt ', 8);
	buf.writeUInt32LE(16, 16);
	buf.writeUInt16LE(3, 20); // float
	buf.writeUInt16LE(2, 22);
	buf.writeUInt32LE(SR, 24);
	buf.writeUInt32LE(SR * 8, 28);
	buf.writeUInt16LE(8, 32);
	buf.writeUInt16LE(32, 34);
	buf.write('data', 36);
	buf.writeUInt32LE(n * 8, 40);
	for (let i = 0; i < n; i++) {
		buf.writeFloatLE(izq[i], 44 + i * 8);
		buf.writeFloatLE(der[i], 48 + i * 8);
	}
	writeFileSync(ruta, buf);
}
function medirLufs(archivo) {
	const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', archivo, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 1 << 26});
	const I = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1);
	const P = [...r.stderr.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1);
	return {I: I ? parseFloat(I[1]) : -70, pico: P ? parseFloat(P[1]) : 0};
}
const db = (x) => Math.pow(10, x / 20);
const norm = (s) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9ñ]/g, '');
function azar(semilla) {
	let a = semilla >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Junta las marcas de tiempo de la voz con las palabras del guion (para recuperar signos y los *énfasis*). */
function alinear(marcas, texto) {
	// el énfasis puede abarcar varias palabras: "*uno por ciento*" marca las tres
	let dentro = false;
	const toks = texto
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => {
			const abre = /^[¡¿"'(«]*\*/.test(w);
			const cierra = /\*[.,:;!?…"')»]*$/.test(w) && (!abre || (w.match(/\*/g) || []).length >= 2);
			const enf = dentro || w.includes('*');
			if (abre) dentro = true;
			if (cierra) dentro = false;
			return {orig: w.replace(/\*/g, ''), enf, n: norm(w)};
		});
	let p = 0;
	const out = [];
	for (const m of marcas) {
		const objetivo = norm(m.texto);
		const inicio = m.inicio;
		const fin = m.inicio + m.dur;
		let q = p;
		let acum = '';
		const usados = [];
		while (q < toks.length && (acum.length < objetivo.length || toks[q].n === '')) {
			if (toks[q].n === '' && acum.length >= objetivo.length) break;
			acum += toks[q].n;
			usados.push(toks[q]);
			q++;
			if (acum === objetivo) break;
			if (!objetivo.startsWith(acum)) break;
		}
		if (acum === objetivo && usados.length) {
			p = q;
			out.push({texto: usados.map((u) => u.orig).join(' '), inicio, fin, enfasis: usados.some((u) => u.enf)});
		} else {
			// no coincidió: buscamos la palabra un poco más adelante
			const k = toks.findIndex((x, j) => j >= p && j < p + 5 && x.n === objetivo);
			if (k >= 0) {
				if (out.length && k > p) out[out.length - 1].texto += ' ' + toks.slice(p, k).map((u) => u.orig).join(' ');
				out.push({texto: toks[k].orig, inicio, fin, enfasis: toks[k].enf});
				p = k + 1;
			} else out.push({texto: m.texto, inicio, fin, enfasis: false});
		}
	}
	if (p < toks.length && out.length) out[out.length - 1].texto += ' ' + toks.slice(p).map((u) => u.orig).join(' ');
	return out;
}

// ------------------------------------------------------------ 1. guion
const guionAbs = path.resolve(process.cwd(), guionRuta);
if (!existsSync(guionAbs)) fallar(`No encuentro el guion: ${guionRuta}`);
const guion = JSON.parse(readFileSync(guionAbs, 'utf8'));
const slug = path.basename(guionAbs, '.json');
if (!Array.isArray(guion.escenas) || guion.escenas.length < 2) fallar('El guion necesita al menos 2 escenas.');
if (guion.escenas.length > 14) fallar('Máximo 14 escenas (el reel quedaría muy largo).');
const trabajo = path.join(MOTOR, 'public', 'reel', slug);
const salida = path.join(REPO, 'videos', 'reels', slug);
mkdirSync(path.join(trabajo, 'img'), {recursive: true});
const musica = MUSICAS.includes(guion.musica) ? guion.musica : 'alegre';
const n = guion.escenas.length;
// voz ya grabada (por ejemplo, de Tella): una carpeta junto al guion con escena_00.wav, escena_01.wav…
const grabada = guion.voz_grabada ? path.resolve(path.dirname(guionAbs), guion.voz_grabada) : null;
if (grabada && !existsSync(grabada)) fallar(`No encuentro la carpeta de la voz grabada: ${guion.voz_grabada}`);
console.log(`🎬 "${guion.titulo ?? slug}" — ${n} escenas, voz ${grabada ? 'ya grabada' : (guion.voz ?? 'es-GT-MartaNeural')}, música ${musica}`);

// imágenes (rutas relativas al guion)
const imagenes = guion.escenas.map((e, i) => {
	if (!e.imagen) return null;
	const src = path.resolve(path.dirname(guionAbs), e.imagen);
	if (!existsSync(src)) fallar(`No encuentro la imagen de la escena ${i + 1}: ${e.imagen}`);
	const ext = path.extname(src).toLowerCase() || '.jpg';
	copyFileSync(src, path.join(trabajo, 'img', `${i}${ext}`));
	return `reel/${slug}/img/${i}${ext}`;
});

// ------------------------------------------------------------ 2. voz
paso(grabada ? 'Midiendo la voz grabada (el tiempo de cada palabra)…' : 'Grabando la voz (edge-tts, gratis)…');
const textos = guion.escenas.map((e) => e.texto.replace(/\*/g, '').trim());
const pedido = grabada
	? {grabada: readdirSync(grabada).filter((f) => f.startsWith('escena_')).sort().map((f) => [f, statSync(path.join(grabada, f)).size, statSync(path.join(grabada, f)).mtimeMs]), escenas: textos}
	: {voz: guion.voz ?? 'es-GT-MartaNeural', velocidad: guion.velocidad ?? '+8%', tono: guion.tono ?? '+0Hz', escenas: textos};
const clave = createHash('sha1').update(JSON.stringify(pedido)).digest('hex');
const carpetaVoz = path.join(trabajo, 'voz');
const claveRuta = path.join(carpetaVoz, 'clave.txt');
if (existsSync(claveRuta) && readFileSync(claveRuta, 'utf8') === clave) {
	console.log('  (la voz no cambió: uso la que ya estaba)');
} else {
	rmSync(carpetaVoz, {recursive: true, force: true});
	mkdirSync(carpetaVoz, {recursive: true});
	writeFileSync(path.join(carpetaVoz, 'pedido.json'), JSON.stringify(pedido));
	const pedidoRuta = path.join(carpetaVoz, 'pedido.json');
	const r = grabada
		? spawnSync(PYTHON, [path.join(MOTOR, 'scripts', 'tiempos_voz.py'), pedidoRuta, grabada, carpetaVoz], {stdio: 'inherit'})
		: spawnSync(PYTHON, [path.join(MOTOR, 'scripts', 'voz.py'), pedidoRuta, carpetaVoz], {stdio: 'inherit'});
	if (r.status !== 0) fallar(grabada ? 'No se pudo medir la voz grabada. ¿Está instalado faster-whisper? (pip install faster-whisper)' : 'No se pudo generar la voz. ¿Está instalado edge-tts? (pip install edge-tts)');
	writeFileSync(claveRuta, clave);
}

// ------------------------------------------------------------ 3. línea de tiempo
paso('Armando la línea de tiempo…');
const ENTRADA = 0.25;
const PAUSA = 0.24;
const COLA = 1.5;
const clips = guion.escenas.map((e, i) => {
	const audio = ffmpegLeer(path.join(carpetaVoz, `escena_${String(i).padStart(2, '0')}.mp3`));
	const marcas = JSON.parse(readFileSync(path.join(carpetaVoz, `escena_${String(i).padStart(2, '0')}.json`), 'utf8'));
	if (!marcas.length) fallar(`La voz de la escena ${i + 1} no trae palabras.`);
	const ult = marcas[marcas.length - 1];
	const finHabla = ult.inicio + ult.dur;
	const largo = Math.min(audio.length / SR, finHabla + 0.2);
	return {audio: audio.subarray(0, Math.round(largo * SR)), marcas, finHabla, largo};
});
let t = ENTRADA;
const escenas = [];
const palabras = [];
clips.forEach((c, i) => {
	const e = guion.escenas[i];
	const vozInicio = t;
	alinear(c.marcas, e.texto).forEach((w) => palabras.push({texto: w.texto, inicio: +(vozInicio + w.inicio).toFixed(3), fin: +(vozInicio + w.fin).toFixed(3), escena: i, enfasis: w.enfasis}));
	escenas.push({
		inicio: i === 0 ? 0 : +(vozInicio - 0.16).toFixed(3),
		fin: 0,
		vozInicio: +vozInicio.toFixed(3),
		vozFin: +(vozInicio + c.finHabla).toFixed(3),
		texto: e.texto.replace(/\*/g, ''),
		titular: (e.titular ?? '').toUpperCase(),
		imagen: imagenes[i],
		icono: e.icono ?? null,
		dato: e.dato ?? null,
		color: e.color ?? COLORES[i % COLORES.length],
		gesto: e.gesto ?? (i === 0 ? 'saludo' : i === n - 1 ? 'brazos' : 'senala'),
	});
	t += c.largo + PAUSA;
});
const duracion = +(escenas[n - 1].vozFin + COLA).toFixed(3);
escenas.forEach((e, i) => (e.fin = i < n - 1 ? escenas[i + 1].inicio : duracion));
console.log(`  duración: ${duracion.toFixed(1)} s, ${palabras.length} palabras`);
if (duracion < 25 || duracion > 50) console.log(`  ⚠ el reel dura ${duracion.toFixed(1)} s (lo ideal es 30–45 s)`);

// ------------------------------------------------------------ 4. audio: voz + música + efectos
paso('Mezclando voz, música y efectos…');
const N = Math.ceil(duracion * SR);
const voz = new Float32Array(N);
clips.forEach((c, i) => {
	const o = Math.round(escenas[i].vozInicio * SR);
	for (let k = 0; k < c.audio.length && o + k < N; k++) voz[o + k] += c.audio[k];
});
// voz a -16 LUFS
const tmpVoz = path.join(trabajo, '_voz.wav');
escribirWav(tmpVoz, voz, voz);
const gVoz = db(-16 - medirLufs(tmpVoz).I);
for (let k = 0; k < N; k++) voz[k] *= gVoz;
rmSync(tmpVoz);

// boca: energía de la voz en cada cuadro
const nCuadros = Math.ceil(duracion * FPS);
const rms = Array.from({length: nCuadros}, (_, f) => {
	const a = Math.round((f / FPS) * SR);
	const b = Math.min(N, a + Math.round(SR / FPS));
	let s = 0;
	for (let k = a; k < b; k++) s += voz[k] * voz[k];
	return Math.sqrt(s / Math.max(1, b - a));
});
const conVoz = rms.filter((x) => x > 0.01).sort((a, b) => a - b);
const ref = conVoz[Math.floor(conVoz.length * 0.92)] || 1;
let prev = 0;
const boca = rms.map((x) => {
	let v = Math.min(1, Math.pow(Math.max(0, x / ref - 0.06), 0.75) * 1.05);
	v = v > prev ? v : prev * 0.55 + v * 0.45;
	prev = v;
	return Math.round(v * 100) / 100;
});

// "hay voz" (para bajar la música): según las palabras, con subida y bajada suaves
const activo = new Float32Array(N);
for (const p of palabras) {
	const a = Math.max(0, Math.round((p.inicio - 0.08) * SR));
	const b = Math.min(N, Math.round((p.fin + 0.14) * SR));
	for (let k = a; k < b; k++) activo[k] = 1;
}
const env = new Float32Array(N);
{
	const subir = 1 - Math.exp(-1 / (0.06 * SR));
	const bajar = 1 - Math.exp(-1 / (0.28 * SR));
	let e = 0;
	for (let k = 0; k < N; k++) {
		e += (activo[k] - e) * (activo[k] > e ? subir : bajar);
		env[k] = e;
	}
}

// música
const mus = ffmpegLeer(path.join(MOTOR, 'musica', `${musica}.m4a`), 2);
const musN = mus.length / 2;
const izq = new Float32Array(N);
const der = new Float32Array(N);
const baseMus = db(guion.volumenMusica ?? -5);
for (let k = 0; k < N; k++) {
	const j = k % musN; // si el reel es más largo que la pista, vuelve a empezar
	const tt = k / SR;
	const fade = Math.min(1, tt / 0.05) * Math.min(1, (duracion - tt) / 1.3);
	const g = baseMus * db(-9.5 * env[k]) * Math.max(0, fade);
	izq[k] = mus[j * 2] * g + voz[k];
	der[k] = mus[j * 2 + 1] * g + voz[k];
}

// efectos: cada uno sincronizado con algo que pasa en pantalla
const cacheSfx = {};
const sfx = (nombre) => (cacheSfx[nombre] ??= ffmpegLeer(path.join(MOTOR, 'sfx', `${nombre}.wav`), 2));
const rnd = azar(slug.length * 131 + n);
const eventos = [];
const poner = (nombre, tiempo, gananciaDb, tono = 1) => eventos.push({nombre, tiempo, gananciaDb, tono});
const variante = (base, cuantas) => `${base}_${1 + Math.floor(rnd() * cuantas)}`;
escenas.forEach((e, i) => {
	const sale = i === 0 ? 0.02 : e.inicio - 0.02;
	if (i > 0) {
		const w = variante('whoosh', 3);
		const largoW = {whoosh_1: 0.42, whoosh_2: 0.36, whoosh_3: 0.5}[w];
		poner(w, e.inicio - largoW * 0.55, -8, 0.95 + rnd() * 0.1); // el giro de cámara
	}
	poner(variante('sube', 2), sale, -14, 0.95 + rnd() * 0.12); // la pantalla sale del suelo
	poner(variante('thump', 2), sale + 0.3, -13); // y se planta
	poner(variante('pop', 3), (i === 0 ? 0.12 : e.inicio + 0.22) + 0.08, -12, 0.92 + rnd() * 0.16); // aparece la etiqueta
	if (i === 0) poner(variante('boing', 2), e.vozInicio - 0.05, -13); // Chispa brinca y saluda
});
palabras.filter((p) => p.enfasis).forEach((p) => poner(variante('tick', 3), p.inicio - 0.01, -17, 0.9 + rnd() * 0.2));
const ultima = escenas[n - 1];
// el confeti revienta con la palabra clave del cierre (p. ej. "¡Comenta!"); si no hay, al empezar la última escena
const claveFinal = palabras.find((p) => p.escena === n - 1 && p.enfasis);
const tConfeti = claveFinal ? Math.max(ultima.vozInicio + 0.1, claveFinal.inicio - 0.05) : ultima.vozInicio + 0.15;
poner('brillo_2', tConfeti - 0.03, -11); // confeti
poner('boing_2', ultima.vozInicio - 0.05, -14, 1.08);
poner('ding_1', duracion - 1.15, -10);
for (const ev of eventos) {
	const s = sfx(ev.nombre);
	const largo = Math.floor(s.length / 2 / ev.tono);
	const o = Math.round(ev.tiempo * SR);
	const g = db(ev.gananciaDb);
	for (let k = 0; k < largo; k++) {
		const dst = o + k;
		if (dst < 0 || dst >= N) continue;
		const pos = k * ev.tono;
		const a = Math.floor(pos);
		const f = pos - a;
		const gk = g * db(-4 * env[dst]); // un poco más bajos cuando hay voz
		izq[dst] += (s[a * 2] * (1 - f) + (s[a * 2 + 2] ?? 0) * f) * gk;
		der[dst] += (s[a * 2 + 1] * (1 - f) + (s[a * 2 + 3] ?? 0) * f) * gk;
	}
}

// master a -14 LUFS (YouTube / TikTok / Instagram) con limitador
const mezclaWav = path.join(trabajo, 'mezcla.wav');
escribirWav(mezclaWav, izq, der);
const antes = medirLufs(mezclaWav);
const mezcla = path.join(trabajo, 'mezcla.m4a');
correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', mezclaWav, '-af', `volume=${(-14 - antes.I).toFixed(2)}dB,alimiter=limit=0.84:attack=4:release=60:level=disabled`, '-c:a', 'aac', '-b:a', '192k', mezcla]);
rmSync(mezclaWav);
const despues = medirLufs(mezcla);
console.log(`  audio: ${despues.I.toFixed(1)} LUFS, pico ${despues.pico.toFixed(1)} dBFS, ${eventos.length} efectos`);

// ------------------------------------------------------------ 5. datos para Remotion
const props = {duracion, paleta: guion.paleta ?? 'dia', escenas, palabras, boca, confeti: +tConfeti.toFixed(3), semilla: [...slug].reduce((a, c) => a + c.charCodeAt(0), 0)};
const propsRuta = path.join(trabajo, 'props.json');
writeFileSync(propsRuta, JSON.stringify(props));
if (SIN_VIDEO) {
	console.log(`\n✔ Listo (sin video): ${path.relative(REPO, propsRuta)}`);
	process.exit(0);
}

// ------------------------------------------------------------ 6. video
paso('Animando el mundo 3D (esto tarda unos minutos)…');
const {bundle} = await import('@remotion/bundler');
const {renderMedia, renderStill, selectComposition} = await import('@remotion/renderer');
const navegadorNube = '/opt/pw-browsers/chromium_headless_shell';
const opciones = {
	logLevel: 'error',
	...(existsSync(navegadorNube) ? {browserExecutable: navegadorNube} : {}),
	chromiumOptions: {gl: process.env.REMOTION_GL || (existsSync(navegadorNube) ? 'swangle' : 'angle')},
};
const serveUrl = await bundle({entryPoint: path.join(MOTOR, 'src', 'index.ts'), publicDir: path.join(MOTOR, 'public')});
const comp = await selectComposition({serveUrl, id: 'Reel', inputProps: props, ...opciones});
for (const f of CUADROS) {
	await renderStill({composition: comp, serveUrl, frame: f, output: path.join(trabajo, `cuadro_${f}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, inputProps: props, ...opciones});
	console.log(`  foto: ${path.relative(REPO, path.join(trabajo, `cuadro_${f}.jpg`))}`);
}
const mudo = path.join(trabajo, 'video_mudo.mp4');
const t0 = Date.now();
let ultimoAviso = -1;
await renderMedia({
	composition: comp,
	serveUrl,
	codec: 'h264',
	crf: 19,
	muted: true,
	imageFormat: 'jpeg',
	jpegQuality: 92,
	pixelFormat: 'yuv420p',
	colorSpace: 'bt709',
	concurrency: Math.max(1, os.cpus().length),
	outputLocation: mudo,
	inputProps: props,
	...opciones,
	onProgress: ({progress}) => {
		const p = Math.floor(progress * 10);
		if (p !== ultimoAviso) {
			ultimoAviso = p;
			console.log(`  ${p * 10}% (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
		}
	},
});

// ------------------------------------------------------------ 7. unir video + audio, portada y hoja de revisión
paso('Uniendo video y audio…');
mkdirSync(salida, {recursive: true});
const final = path.join(salida, `${slug}.mp4`);
correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', mudo, '-i', mezcla, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', final]);
const mb = statSync(final).size / 1048576;
if (mb > 45) {
	// GitHub avisa arriba de 50 MB: lo comprimo un poco más
	const tmp = final.replace('.mp4', '_tmp.mp4');
	correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', final, '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', tmp]);
	copyFileSync(tmp, final);
	rmSync(tmp);
}
// portada: cuando ya se ve la palabra clave del gancho (en verde), con Chispa de ojos abiertos
const clave0 = palabras.find((p) => p.escena === 0 && p.enfasis);
const tPortada = Math.max(0.8, Math.min(clave0 ? clave0.inicio + 0.2 : 1.3, escenas[0].fin - 0.2));
await renderStill({composition: comp, serveUrl, frame: Math.round(tPortada * FPS), output: path.join(salida, 'portada.jpg'), imageFormat: 'jpeg', jpegQuality: 92, inputProps: {...props, sinParpadeo: true}, ...opciones});
const hoja = path.join(trabajo, 'hoja.jpg');
correr('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', final, '-vf', `fps=${(12 / duracion).toFixed(4)},scale=270:480,tile=6x2`, '-frames:v', '1', hoja]);
console.log(`\n✔ Reel listo: ${path.relative(REPO, final)} (${duracion.toFixed(1)} s, ${(statSync(final).size / 1048576).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s de render)`);
console.log(`  portada: ${path.relative(REPO, path.join(salida, 'portada.jpg'))}`);
console.log(`  hoja de revisión: ${path.relative(REPO, hoja)}`);
