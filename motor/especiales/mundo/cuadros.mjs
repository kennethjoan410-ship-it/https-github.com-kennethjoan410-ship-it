// Saca los cuadros de una obra que pasa en el plató 3D (WebGL + dibujo 2D), con varias ventanas a la vez:
//   node cuadros.mjs <obra.ts> <datos.json|-> <carpeta del mundo> <salida.mp4|.jpg> [--segundos 10] [--desde 0] [--hilos 4] [--tiempos 0,1.5,3] [--ancho 1080] [--alto 1920] [--columnas 6] [--muestras 4] [--cada 1]
// La obra exporta  prepara(dir, muestras) → Promise  y  pinta(ctx, t, datos).
// Con .jpg hace una tira con los segundos pedidos; con .mp4 hace el video sin sonido a 30 cuadros por segundo.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const esbuild = createRequire(M + '/package.json')('esbuild');
const {chromium} = createRequire('/')('playwright');
const [obra, datos, mundo, salida, ...resto] = process.argv.slice(2);
const op = (n, d) => (resto.includes('--' + n) ? resto[resto.indexOf('--' + n) + 1] : d);
const HILOS = Number(op('hilos', 4));
const tira = salida.endsWith('.jpg');
const ancho = Number(op('ancho', tira ? 300 : 1080));
const desde = Number(op('desde', 0));
const CADA = Number(op('cada', 1)); // 2 = borrador: un cuadro sí y uno no
const tiempos = op('tiempos') ? op('tiempos').split(',').map(Number) : Array.from({length: Math.round((Number(op('segundos', 5)) * 30) / CADA)}, (_, i) => desde + (i * CADA) / 30);
const r = await esbuild.build({stdin: {contents: `import {prepara,pinta} from ${JSON.stringify(path.resolve(obra))};window.PREPARA=prepara;window.PINTA=pinta;`, resolveDir: M, loader: 'ts'}, bundle: true, write: false, format: 'iife', logLevel: 'error'});
const b64 = (p) => fs.readFileSync(p).toString('base64');
const css = Object.entries({'League Gothic': 'LeagueGothic', 'Special Elite': 'SpecialElite'}).map(([n, p]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${b64(`${M}/public/fuentes/${p}.woff2`)})}`).join('');
const css2 = [['Bold', 700], ['Black', 900]].map(([n, w]) => `@font-face{font-family:'Inter Display';font-weight:${w};src:url(data:font/otf;base64,${b64(`${M}/public/fuentes/InterDisplay-${n}.otf`)})}`).join('');
const D = datos === '-' ? {} : JSON.parse(fs.readFileSync(datos, 'utf8'));
const html = `<!doctype html><meta charset="utf-8"><style>${css}${css2}body{margin:0;background:#000}</style>`;
const listos = new Map();
let sigue = 0;
let falla = null;
const a = Date.now();
let arranque = 0;
async function ventana(n) {
	const nav = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']});
	const pag = await nav.newPage({viewport: {width: 400, height: 400}});
	pag.on('pageerror', (e) => (falla ??= String(e.stack ?? e).slice(0, 1200)));
	pag.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('!')) console.log('  ', m.text().slice(0, 400)); });
	// los archivos del mundo salen del disco, no de internet
	await pag.route('http://plato.local/**', (ruta) => {
		const u = new URL(ruta.request().url()).pathname;
		if (u === '/') return ruta.fulfill({contentType: 'text/html', body: html});
		const f = path.join(path.resolve(mundo), path.basename(u));
		return fs.existsSync(f) ? ruta.fulfill({path: f, contentType: f.endsWith('.json') ? 'application/json' : 'application/octet-stream'}) : ruta.fulfill({status: 404, body: ''});
	});
	await pag.goto('http://plato.local/');
	await pag.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
	await pag.addScriptTag({content: r.outputFiles[0].text});
	await pag.evaluate(async ([D, an, mu, al]) => {
		window.D = D;
		const c = (window.C = document.createElement('canvas'));
		c.width = 1080; c.height = al;
		const o = (window.O = document.createElement('canvas'));
		o.width = an; o.height = Math.round((an * al) / 1080);
		await window.PREPARA('http://plato.local', mu);
	}, [D, ancho, Number(op('muestras', 4)), Number(op('alto', 1920))]);
	if (!arranque) arranque = Date.now() - a;
	while (sigue < tiempos.length && !falla) {
		// que nadie se adelante demasiado: los cuadros se guardan hasta que les toca
		if (listos.size > 40) { await new Promise((s) => setTimeout(s, 60)); continue; }
		const i = sigue++;
		listos.set(i, null);
		listos.set(i, Buffer.from(await pag.evaluate((t) => {
			window.PINTA(window.C.getContext('2d'), t, window.D);
			const k = window.O.getContext('2d');
			k.imageSmoothingQuality = 'high';
			k.drawImage(window.C, 0, 0, window.O.width, window.O.height);
			return window.O.toDataURL('image/jpeg', 0.96).split(',')[1];
		}, tiempos[i]), 'base64'));
	}
	await nav.close();
}
const col = Number(op('columnas', Math.min(6, tiempos.length)));
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(30 / CADA), '-c:v', 'mjpeg', '-i', '-', ...(tira ? ['-frames:v', '1', '-vf', `tile=${col}x${Math.ceil(tiempos.length / col)}`, '-q:v', '3'] : ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', op('preset', 'medium'), '-crf', op('crf', '16'), '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']), salida], {stdio: ['pipe', 'inherit', 'inherit']});
const trabajo = Promise.all(Array.from({length: Math.min(HILOS, tiempos.length)}, (_, i) => ventana(i))).catch((e) => (falla ??= String(e).slice(0, 1200)));
let dicho = Date.now();
for (let i = 0; i < tiempos.length && !falla; ) {
	const c = listos.get(i);
	if (!c) { await new Promise((s) => setTimeout(s, 15)); continue; }
	if (!ff.stdin.write(c)) await new Promise((s) => ff.stdin.once('drain', s));
	listos.delete(i++);
	if (Date.now() - dicho > 60000) { dicho = Date.now(); console.log(`${i}/${tiempos.length} · ${((Date.now() - a) / 1000).toFixed(0)} s`); }
}
await trabajo;
ff.stdin.end();
await new Promise((s) => ff.on('close', s));
if (falla) { console.log('ERROR', falla); process.exit(1); }
const T = (Date.now() - a) / 1000;
console.log(`${tiempos.length} cuadros en ${T.toFixed(1)} s (arranque ${(arranque / 1000).toFixed(1)} s, ${((T - arranque / 1000) / tiempos.length).toFixed(2)} s por cuadro)`);
