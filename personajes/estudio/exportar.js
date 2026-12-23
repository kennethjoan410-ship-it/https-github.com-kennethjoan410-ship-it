#!/usr/bin/env node
/*
  Exporta la página de un episodio a MP4 (1080x1920, 30 cuadros por segundo), cuadro por cuadro.

  uso:  node personajes/estudio/exportar.js <carpeta del video> <segundos> <salida.mp4> [navegadores] [parámetros]
        node personajes/estudio/exportar.js videos/chicas-goticas-por-dentro 55 episodio.mp4
        node personajes/estudio/exportar.js videos/bostezo-por-dentro 11.6 prueba.mp4 4 "esc=0.5"   (prueba rápida a la mitad de tamaño)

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

// un navegador: dibuja los pedazos que le tocan
async function trabajador(url, carpeta, yo, cuantos, total) {
	const {chromium} = require('playwright');
	const mios = [];
	for (let k = yo; k * POR_PEDAZO < total; k += cuantos) if (!fs.existsSync(pedazo(carpeta, k))) mios.push(k);
	if (!mios.length) return;
	const nav = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']});
	const pag = await nav.newPage({viewport: {width: 540, height: 960}});
	pag.on('pageerror', (e) => console.error('  error en la página:', e.message));
	await pag.goto(url);
	await pag.waitForFunction('window.ready===true', null, {timeout: 180000});
	for (const k of mios) {
		const desde = k * POR_PEDAZO;
		const hasta = Math.min(total, desde + POR_PEDAZO);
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

async function principal() {
	const [dir, seg, salida, navegadores = '3', extra = ''] = process.argv.slice(2);
	if (!dir || !seg || !salida) {
		console.log('uso: node personajes/estudio/exportar.js <carpeta del video> <segundos> <salida.mp4> [navegadores] [parámetros]');
		process.exit(1);
	}
	const raiz = path.resolve(dir);
	const total = Math.round(parseFloat(seg) * FPS);
	const carpeta = path.resolve(salida) + '.pedazos';
	fs.mkdirSync(carpeta, {recursive: true});
	// se sirve el repositorio entero, porque los episodios nuevos usan los personajes de personajes/v2
	const repo = path.resolve(__dirname, '..', '..');
	const dentro = raiz.startsWith(repo + path.sep);
	const s = await servidor(dentro ? repo : raiz);
	const ruta = dentro ? path.relative(repo, raiz).split(path.sep).map(encodeURIComponent).join('/') + '/' : '';
	const url = `http://127.0.0.1:${s.address().port}/${ruta}index.html?cap${extra ? '&' + extra : ''}`;
	console.log(`Exportando ${total} cuadros con ${navegadores} navegadores…`);
	const fin = await Promise.all([...Array(+navegadores).keys()].map((i) => new Promise((r) =>
		spawn(process.execPath, [__filename, '--trabajador', url, carpeta, String(i), navegadores, String(total)], {stdio: 'inherit'}).on('close', r))));
	s.close();
	if (fin.some((c) => c !== 0)) throw new Error('un navegador falló; vuelve a correr el mismo comando para seguir donde iba');
	const lista = path.join(carpeta, 'lista.txt');
	fs.writeFileSync(lista, Array.from({length: Math.ceil(total / POR_PEDAZO)}, (_, k) => `file '${pedazo(carpeta, k)}'`).join('\n'));
	const audio = path.join(raiz, 'assets', 'audio.m4a');
	const conAudio = fs.existsSync(audio);
	console.log('Uniendo y comprimiendo…');
	const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, ...(conAudio ? ['-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'copy'] : []),
		'-vf', 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p',
		'-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '8M', '-bufsize', '16M', '-profile:v', 'high', '-level', '4.2',
		'-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
		'-r', String(FPS), '-t', String(total / FPS), '-movflags', '+faststart', path.resolve(salida)], {stdio: 'inherit'});
	if (r.status !== 0) throw new Error('ffmpeg no pudo unir los pedazos');
	fs.rmSync(carpeta, {recursive: true, force: true});
	console.log(`✔ ${salida}`);
}

const a = process.argv;
(a[2] === '--trabajador' ? trabajador(a[3], a[4], +a[5], +a[6], +a[7]) : principal()).catch((e) => {
	console.error('✖', e.message);
	process.exit(1);
});
