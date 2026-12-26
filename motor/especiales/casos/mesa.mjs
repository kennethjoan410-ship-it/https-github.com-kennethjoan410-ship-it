// Mesa de dibujo rápida para el estilo cine (1 segundo por foto):
//   node mesa.mjs <entrada.ts> <salida.png> [ancho] [x,y,w,h] [t]
// La entrada pinta en un canvas de 1080x1920, lo agrega a document.body y puede leer window.T (segundos).
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const req = createRequire(M + '/package.json');
const esbuild = req('esbuild');
const {chromium} = createRequire('/')('playwright');
const [entrada, salida, ancho = '540', caja = '', t = '0'] = process.argv.slice(2);
const a = Date.now();
const r = await esbuild.build({entryPoints: [entrada], bundle: true, write: false, format: 'iife', nodePaths: [M + '/node_modules'], logLevel: 'error'});
const b64 = (p) => fs.readFileSync(p).toString('base64');
const fu = {'League Gothic': 'LeagueGothic', 'Special Elite': 'SpecialElite'};
const css = Object.entries(fu).map(([n, p]) => `@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${b64(`${M}/public/fuentes/${p}.woff2`)})}`).join('');
const nav = await chromium.launch();
const pag = await nav.newPage({viewport: {width: 1080, height: 1920}});
pag.on('console', (m) => console.log('pagina:', m.text().slice(0, 400)));
pag.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 700)));
await pag.setContent(`<style>${css}body{margin:0;background:#000}</style><div id=z></div>`);
await pag.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
await pag.evaluate((q) => { window.T = q; }, Number(t));
await pag.addScriptTag({content: r.outputFiles[0].text});
const [x, y, w, h] = caja ? caja.split(',').map(Number) : [0, 0, 1080, 1920];
const d = await pag.evaluate(([x, y, w, h, an]) => {
	const c = document.querySelector('canvas');
	const o = document.createElement('canvas');
	o.width = an; o.height = Math.round((an * h) / w);
	const k = o.getContext('2d'); k.imageSmoothingQuality = 'high';
	k.fillStyle = '#777'; k.fillRect(0, 0, o.width, o.height);
	k.drawImage(c, x, y, w, h, 0, 0, o.width, o.height);
	return o.toDataURL('image/png');
}, [x, y, w, h, Number(ancho)]);
fs.writeFileSync(salida, Buffer.from(d.split(',')[1], 'base64'));
console.log('ms pintar', await pag.evaluate(() => window.MS ?? null), 'total', Date.now() - a);
await nav.close();
