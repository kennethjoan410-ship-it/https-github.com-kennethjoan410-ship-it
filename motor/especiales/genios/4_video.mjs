// Dibuja el video cuadro por cuadro en varios procesos a la vez y le pega el sonido.
//   node 4_video.mjs <escena.mjs> <salida.mp4> [sonido.wav] [--crf 19] [--de 0] [--a 10]
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createCanvas} from '@napi-rs/canvas';
import {cargaFondos, W, H, FPS} from './base.mjs';

const yo = fileURLToPath(import.meta.url), arg = process.argv.slice(2), op = (n, d) => { const i = arg.indexOf('--' + n); return i < 0 ? d : +arg[i + 1]; };
const sueltos = arg.filter((q, i) => !q.startsWith('--') && !(arg[i - 1] || '').startsWith('--')), [escena, salida, sonido] = sueltos;
const codifica = (crf) => ['-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-maxrate', '16M', '-bufsize', '32M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

if (process.env.TROZO) {
	// un trozo del video
	const [a, z, f] = JSON.parse(process.env.TROZO), {cuadro} = await import(path.resolve(escena)), F = await cargaFondos();
	const c = createCanvas(W, H), x = c.getContext('2d');
	const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int', ...codifica(op('crf', 19)), '-threads', '2', '-bf', '2', f], {stdio: ['pipe', 'inherit', 'inherit']});
	for (let i = a; i < z; i++) { cuadro(x, i / FPS, F); const d = Buffer.from(c.data()); if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); }
	ff.stdin.end(); const [k] = await once(ff, 'close'); process.exit(k);
}

const t0 = Date.now(), {DURA} = await import(path.resolve(escena)), ini = Math.round(op('de', 0) * FPS), fin = Math.round(op('a', DURA) * FPS);
await cargaFondos();
const manos = Math.min(4, os.cpus().length), dir = fs.mkdtempSync(path.join(path.dirname(path.resolve(salida)), '.trozos-')), partes = [];
const n = Math.max(manos, Math.ceil((fin - ini) / 75));
for (let i = 0; i < n; i++) partes.push([ini + Math.round(((fin - ini) * i) / n), ini + Math.round(((fin - ini) * (i + 1)) / n), path.join(dir, `p${String(i).padStart(3, '0')}.mp4`)]);
const cola = [...partes];
await Promise.all(Array.from({length: manos}, async () => { while (cola.length) { const p = cola.shift(), h = spawn(process.execPath, [yo, ...arg], {env: {...process.env, TROZO: JSON.stringify(p)}, stdio: 'inherit'}), [k] = await once(h, 'close'); if (k) { console.error('falló el trozo', p); process.exit(1); } } }));
const lista = path.join(dir, 'lista.txt'); fs.writeFileSync(lista, partes.map((p) => `file '${p[2]}'`).join('\n'));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, ...(sonido ? ['-i', sonido, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), '-c:v', 'copy', '-movflags', '+faststart', salida], {stdio: 'inherit'});
fs.rmSync(dir, {recursive: true, force: true});
console.log(r.status ? 'falló' : 'listo', salida, (fs.statSync(salida).size / 1e6).toFixed(1) + ' MB', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
process.exit(r.status || 0);
