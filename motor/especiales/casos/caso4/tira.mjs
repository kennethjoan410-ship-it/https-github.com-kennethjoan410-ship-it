// Tira de prueba del Caso 4, sin Remotion (rápida):
//   node tira.mjs <salida.jpg> <ancho de cada cuadro> <columnas> <segundo> [segundo...]   (o a:b:paso)
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const esbuild = createRequire(M + '/package.json')('esbuild');
const {chromium} = createRequire('/')('playwright');
const [salida, ancho, col, ...ts] = process.argv.slice(2);
const tiempos = ts.flatMap((q) => {
	if (!q.includes(':')) return [Number(q)];
	const [a, b, p] = q.split(':').map(Number);
	return Array.from({length: Math.floor((b - a) / p + 1e-6) + 1}, (_, i) => a + i * p);
});
const r = await esbuild.build({stdin: {contents: `import {pintaCuadro} from './src/casos/caso4/obra';window.PINTA=pintaCuadro;`, resolveDir: M, loader: 'ts'}, bundle: true, write: false, format: 'iife', logLevel: 'error'});
const b64 = (p) => fs.readFileSync(p).toString('base64');
const css = Object.entries({'League Gothic': 'LeagueGothic', 'Special Elite': 'SpecialElite'}).map(([n, p]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${b64(`${M}/public/fuentes/${p}.woff2`)})}`).join('');
const nav = await chromium.launch();
const pag = await nav.newPage({viewport: {width: 1080, height: 1920}});
pag.on('console', (m) => console.log('pagina:', m.text().slice(0, 400)));
pag.on('pageerror', (e) => console.log('ERROR', String(e.stack ?? e).slice(0, 900)));
await pag.setContent(`<style>${css}body{margin:0;background:#000}</style>`);
await pag.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
await pag.addScriptTag({content: r.outputFiles[0].text});
const T = JSON.parse(fs.readFileSync(M + '/public/reel/casos/caso4/tiempos.json', 'utf8'));
const res = await pag.evaluate(([T, ts, an, col]) => {
	const c = document.createElement('canvas');
	c.width = 1080; c.height = 1920;
	const x = c.getContext('2d');
	const al = Math.round((an * 16) / 9);
	const o = document.createElement('canvas');
	o.width = an * col; o.height = al * Math.ceil(ts.length / col);
	const k = o.getContext('2d'); k.imageSmoothingQuality = 'high';
	const ms = [];
	ts.forEach((t, i) => {
		const a = performance.now();
		window.PINTA(x, t, T);
		x.getImageData(0, 0, 1, 1);
		ms.push(Math.round(performance.now() - a));
		k.drawImage(c, (i % col) * an, Math.floor(i / col) * al, an, al);
		if (ts.length > 1) { k.fillStyle = '#000a'; k.fillRect((i % col) * an, Math.floor(i / col) * al, 74, 24); k.fillStyle = '#fff'; k.font = '18px sans-serif'; k.fillText(t.toFixed(2), (i % col) * an + 6, Math.floor(i / col) * al + 18); }
	});
	return {d: o.toDataURL('image/jpeg', 0.9), ms};
}, [T, tiempos, Number(ancho), Number(col)]);
fs.writeFileSync(salida, Buffer.from(res.d.split(',')[1], 'base64'));
console.log('ms por cuadro', res.ms.join(' '));
await nav.close();
