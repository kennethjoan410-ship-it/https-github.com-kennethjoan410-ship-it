// Dice en qué segundo pasa cada cosa del video, para que la música y los efectos caigan ahí:  node eventos.mjs <tiempos.json> <mundo.json>
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const esbuild = createRequire(M + '/package.json')('esbuild');
const [tiempos, mundo] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const r = await esbuild.build({stdin: {contents: `import {partes} from './src/celular/obra.ts'; import {saltos} from './src/celular/ciudad.ts'; import {jalones} from './src/celular/desliz.ts'; import {Tiempos} from './src/celular/base.ts'; globalThis.R = {partes, saltos, jalones, Tiempos};`, resolveDir: M, loader: 'ts'}, bundle: true, write: false, format: 'iife'});
// aquí no se dibuja nada: el lienzo es de mentiras
const nada = new Proxy(function () {}, {get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, construct: () => nada, set: () => true});
Object.assign(globalThis, {document: {createElement: () => nada}, Path2D: function () { return nada; }, OffscreenCanvas: function () { return nada; }});
(0, eval)(r.outputFiles[0].text);
const T = new R.Tiempos(tiempos);
const s = R.saltos(T);
const n = (v) => Math.round(v * 1000) / 1000;
console.log(JSON.stringify({partes: Object.fromEntries(R.partes(T, mundo).map((q) => [q.n, [n(q.a), n(q.b)]])), saltos: s.s.map((q) => [n(q.t), n(q.h)]), ays: s.ays.map(n), traga: n(s.fin), jalones: Object.fromEntries(Object.entries(R.jalones(T)).map(([k, v]) => [k, n(v)]))}));
