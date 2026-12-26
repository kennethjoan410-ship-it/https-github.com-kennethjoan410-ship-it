#!/usr/bin/env node
/*
  Exporta la página de un episodio a MP4 (1080x1920, 30 cuadros por segundo), cuadro por cuadro.

  uso:  node personajes/estudio/exportar.js <carpeta del video> <segundos> <salida.mp4> [navegadores] [parámetros] [cuadros]
        node personajes/estudio/exportar.js videos/chicas-goticas-por-dentro 55 episodio.mp4
        node personajes/estudio/exportar.js videos/bostezo-por-dentro 11.6 prueba.mp4 4 "esc=0.5"   (prueba rápida a la mitad de tamaño)

  Para corregir solo una parte de un video ya exportado, se dice qué cuadros volver a dibujar (el resto queda idéntico):
        node personajes/estudio/exportar.js videos/motor-v8-por-dentro 13.9 prueba.mp4 4 "" 118-262

  Cada navegador ocupa un procesador, así que conviene abrir tantos como procesadores haya (4 en esta máquina).

  La página abierta con "?cap" tiene que ofrecer window.ready y window.renderAt(t), y dibujar en <canvas id="c">.
  Si existe <carpeta>/assets/audio.m4a, lo pone como sonido.
  Trabaja en pedazos de 2 segundos: si se corta, al volver a correrlo sigue donde iba.
  Al final los une y los comprime a unos 8 Mbps, con el color estándar de video (bt709): 55 segundos pesan cerca de 57 MB.
  Necesita ffmpeg y Playwright con Chromium.
*/
const {spawn, spawnSync} = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const FPS = 30;
const POR_PEDAZO = 60;
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
	'.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.otf': 'font/otf', '.ttf': 'font/ttf', '.wasm': 'application/wasm'};
const pedazo = (carpeta, k) => path.join(carpeta, `pedazo_${String(k).padStart(4, '0')}.mp4`);

function servidor(raiz) {
	return new Promise((listo) => {
		const s = http.createServer((q, r) => {
			const ruta = path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname));
			if (!ruta.startsWith(raiz + path.sep) || !fs.existsSync(ruta) || fs.statSync(ruta).isDirectory()) {
				r.writeHead(404);
				return r.end();
			}
			r.writeHead(200, {'content-type': TIPOS[path.extname(ruta).toLowerCase()] || 'application/octet-stream'});
			fs.createReadStream(ruta).pipe(r);
		});
		s.listen(0, '127.0.0.1', () => listo(s));
	});
}

// un navegador: dibuja los pedazos que le tocan, del cuadro «ini» al «total» (sin incluirlo), de «por» en «por»
async function trabajador(url, carpeta, yo, cuantos, total, ini, por) {
	const {chromium} = require('playwright');
	const mios = [];
	for (let k = yo; ini + k * por < total; k += cuantos) if (!fs.existsSync(pedazo(carpeta, k))) mios.push(k);
	if (!mios.length) return;
	const nav = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']});
	const pag = await nav.newPage({viewport: {width: 540, height: 960}});
	pag.on('pageerror', (e) => console.error('  error en la página:', e.message));
	await pag.goto(url);
	await pag.waitForFunction('window.ready===true', null, {timeout: 180000});
	for (const k of mios) {
		const desde = ini + k * por;
		const hasta = Math.min(total, desde + por);
		const parte = pedazo(carpeta, k) + '.parte.mp4';
		const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
			'-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), parte], {stdio: ['pipe', 'inherit', 'inherit']});
		for (let n = desde; n < hasta; n++) {
			const b64 = await pag.evaluate(async (t) => {
				await window.renderAt(t);
				return document.getElementById('c').toDataURL('image/jpeg', 0.93).split(',')[1];
			}, n / FPS);
			if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
		}
		ff.stdin.end();
		if (await new Promise((r) => ff.on('close', r))) throw new Error(`ffmpeg falló en el pedazo ${k}`);
		fs.renameSync(parte, pedazo(carpeta, k));
		console.log(`  listo de ${+(desde / FPS).toFixed(1)} a ${+(hasta / FPS).toFixed(1)} s`);
	}
	await nav.close();
}

const corre = (cmd, args) => {
	const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28});
	if (r.status !== 0) throw new Error(`${cmd} falló: ${r.stderr.slice(-400)}`);
	return r.stdout;
};

// solo se puede cortar sin perder calidad donde el video tiene un cuadro completo: abre la zona hasta esos cuadros
function zona(video, cuadros, total) {
	const [a, b] = cuadros.split('-').map(Number);
	const claves = corre('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', video])
		.split('\n').filter((l) => l.includes('K')).map((l) => Math.round(parseFloat(l) * FPS)).sort((p, q) => p - q);
	return [Math.max(...claves.filter((k) => k <= a)), Math.min(total, ...claves.filter((k) => k > b))];
}

// cambia los cuadros [ini, tope) de un video ya exportado; lo demás se copia tal cual
function parchar(video, nuevo, carpeta, ini, tope, total, audio) {
	const cortes = [ini, tope].filter((k) => k > 0 && k < total);
	corre('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_frames', cortes.join(','), '-segment_format', 'mpegts', path.join(carpeta, 'viejo_%d.ts')]);
	corre('ffmpeg', ['-y', '-loglevel', 'error', '-i', nuevo, '-c', 'copy', path.join(carpeta, 'nuevo.ts')]);
	const tiras = [...(ini > 0 ? ['viejo_0.ts'] : []), 'nuevo.ts', ...(tope < total ? [`viejo_${ini > 0 ? 2 : 1}.ts`] : [])];
	const lista = path.join(carpeta, 'tiras.txt');
	fs.writeFileSync(lista, tiras.map((t) => `file '${path.join(carpeta, t)}'`).join('\n'));
	const junto = video.replace(/\.mp4$/, '') + '.nuevo.mp4';
	corre('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, ...(audio ? ['-i', audio, '-map', '0:v', '-map', '1:a'] : []), '-c', 'copy', '-movflags', '+faststart', junto]);
	const n = +corre('ffprobe', ['-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', junto]);
	if (n !== total) throw new Error(`al unir quedaron ${n} cuadros y tenían que ser ${total}; el video de antes no se tocó`);
	fs.renameSync(junto, video);
}

async function principal() {
	const [dir, seg, salida, navegadores = '3', extra = '', cuadros = ''] = process.argv.slice(2);
	if (!dir || !seg || !salida) {
		console.log('uso: node personajes/estudio/exportar.js <carpeta del video> <segundos> <salida.mp4> [navegadores] [parámetros]');
		process.exit(1);
	}
	const raiz = path.resolve(dir);
	const total = Math.round(parseFloat(seg) * FPS);
	const [ini, tope] = cuadros ? zona(path.resolve(salida), cuadros, total) : [0, total];
	const por = cuadros ? Math.min(POR_PEDAZO, Math.ceil((tope - ini) / navegadores)) : POR_PEDAZO;
	const carpeta = path.resolve(salida) + '.pedazos';
	fs.mkdirSync(carpeta, {recursive: true});
	// se sirve el repositorio entero, porque los episodios nuevos usan los personajes de personajes/v2
	const repo = path.resolve(__dirname, '..', '..');
	const dentro = raiz.startsWith(repo + path.sep);
	const s = await servidor(dentro ? repo : raiz);
	const ruta = dentro ? path.relative(repo, raiz).split(path.sep).map(encodeURIComponent).join('/') + '/' : '';
	const url = `http://127.0.0.1:${s.address().port}/${ruta}index.html?cap${extra ? '&' + extra : ''}`;
	console.log(`Exportando ${tope - ini} cuadros${cuadros ? ` (del ${ini} al ${tope - 1})` : ''} con ${navegadores} navegadores…`);
	const fin = await Promise.all([...Array(+navegadores).keys()].map((i) => new Promise((r) =>
		spawn(process.execPath, [__filename, '--trabajador', url, carpeta, String(i), navegadores, String(tope), String(ini), String(por)], {stdio: 'inherit'}).on('close', r))));
	s.close();
	if (fin.some((c) => c !== 0)) throw new Error('un navegador falló; vuelve a correr el mismo comando para seguir donde iba');
	const lista = path.join(carpeta, 'lista.txt');
	fs.writeFileSync(lista, Array.from({length: Math.ceil((tope - ini) / por)}, (_, k) => `file '${pedazo(carpeta, k)}'`).join('\n'));
	const audio = path.join(raiz, 'assets', 'audio.m4a');
	const conAudio = fs.existsSync(audio);
	const nuevo = cuadros ? path.join(carpeta, 'nuevo.mp4') : path.resolve(salida);
	console.log('Uniendo y comprimiendo…');
	const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, ...(conAudio && !cuadros ? ['-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'copy'] : []),
		'-vf', 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p',
		'-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '8M', '-bufsize', '16M', '-profile:v', 'high', '-level', '4.2',
		'-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
		'-r', String(FPS), '-t', String((tope - ini) / FPS), '-movflags', '+faststart', nuevo], {stdio: 'inherit'});
	if (r.status !== 0) throw new Error('ffmpeg no pudo unir los pedazos');
	if (cuadros) parchar(path.resolve(salida), nuevo, carpeta, ini, tope, total, conAudio && audio);
	fs.rmSync(carpeta, {recursive: true, force: true});
	console.log(`✔ ${salida}`);
}

const a = process.argv;
(a[2] === '--trabajador' ? trabajador(a[3], a[4], +a[5], +a[6], +a[7], +a[8], +a[9]) : principal()).catch((e) => {
	console.error('✖', e.message);
	process.exit(1);
});
