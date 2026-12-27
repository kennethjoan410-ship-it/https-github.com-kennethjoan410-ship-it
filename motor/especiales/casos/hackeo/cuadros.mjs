// Pinta una escena de canvas sin Remotion, con varias ventanas a la vez:
//   node cuadros.mjs <modulo.ts> <funcion> <datos.json> <salida.mp4|.jpg> [--segundos 10] [--hilos 3] [--tiempos 0,1.5,3] [--ancho 1080] [--columnas 6]
// Con .jpg hace una tira con los segundos pedidos; con .mp4 hace el video sin sonido a 30 cuadros por segundo.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const esbuild = createRequire(M + '/package.json')('esbuild');
const {chromium} = createRequire('/')('playwright');
const [modulo, funcion, datos, salida, ...resto] = process.argv.slice(2);
const op = (n, d) => (resto.includes('--' + n) ? resto[resto.indexOf('--' + n) + 1] : d);
const HILOS = Number(op('hilos', 3));
const ancho = Number(op('ancho', salida.endsWith('.jpg') ? 300 : 1080));
const tiempos = op('tiempos') ? op('tiempos').split(',').map(Number) : Array.from({length: Math.round(Number(op('segundos', 5)) * 30)}, (_, i) => i / 30);
const r = await esbuild.build({stdin: {contents: `import {${funcion}} from ${JSON.stringify(path.resolve(modulo))};window.PINTA=${funcion};`, resolveDir: M, loader: 'ts'}, bundle: true, write: false, format: 'iife', logLevel: 'error'});
const b64 = (p) => fs.readFileSync(p).toString('base64');
const css = Object.entries({'League Gothic': 'LeagueGothic', 'Special Elite': 'SpecialElite'}).map(([n, p]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${b64(`${M}/public/fuentes/${p}.woff2`)})}`).join('');
const D = JSON.parse(fs.readFileSync(datos, 'utf8'));
const listos = new Map();
let sigue = 0;
let falla = null;
// cada hilo lleva su propio navegador: las ventanas de un mismo navegador comparten procesador
async function ventana() {
	const nav = await chromium.launch();
	const pag = await nav.newPage({viewport: {width: 1080, height: 1920}});
	pag.on('pageerror', (e) => (falla ??= String(e.stack ?? e).slice(0, 900)));
	await pag.setContent(`<style>${css}body{margin:0;background:#000}</style>`);
	await pag.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
	await pag.addScriptTag({content: r.outputFiles[0].text});
	await pag.evaluate(([D, an]) => {
		window.D = D;
		const c = (window.C = document.createElement('canvas'));
		c.width = 1080; c.height = 1920;
		const o = (window.O = document.createElement('canvas'));
		o.width = an; o.height = Math.round((an * 16) / 9);
	}, [D, ancho]);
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
const a = Date.now();
const tira = salida.endsWith('.jpg');
const col = Number(op('columnas', Math.min(6, tiempos.length)));
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', ...(tira ? ['-frames:v', '1', '-vf', `tile=${col}x${Math.ceil(tiempos.length / col)}`, '-q:v', '3'] : ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']), salida], {stdio: ['pipe', 'inherit', 'inherit']});
const trabajo = Promise.all(Array.from({length: Math.min(HILOS, tiempos.length)}, ventana)).catch((e) => (falla ??= String(e).slice(0, 900)));
for (let i = 0; i < tiempos.length && !falla; ) {
	const c = listos.get(i);
	if (!c) { await new Promise((s) => setTimeout(s, 15)); continue; }
	if (!ff.stdin.write(c)) await new Promise((s) => ff.stdin.once('drain', s));
	listos.delete(i++);
}
await trabajo;
ff.stdin.end();
await new Promise((s) => ff.on('close', s));
if (falla) { console.log('ERROR', falla); process.exit(1); }
console.log(`${tiempos.length} cuadros en ${((Date.now() - a) / 1000).toFixed(1)} s`);
