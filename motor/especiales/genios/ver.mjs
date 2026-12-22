// Saca cuadros sueltos en una sola hoja: node ver.mjs <escena.mjs> <salida.jpg> <columnas> <ancho> t1 t2 t3 …
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas} from '@napi-rs/canvas';
import {cargaFondos, W, H} from './base.mjs';
const [, , esc, sal, col, an, ...ts] = process.argv, {cuadro} = await import(path.resolve(esc)), F = await cargaFondos();
const T = ts.flatMap((q) => { const m = q.split(':').map(Number); if (m.length < 3) return m; const r = []; for (let t = m[0]; t < m[1] - 1e-6; t += m[2]) r.push(t); return r; });
const c = createCanvas(W, H), x = c.getContext('2d'), w = +an, h = Math.round((w * H) / W), n = Math.min(+col, T.length), o = createCanvas(w * n, h * Math.ceil(T.length / n)), y = o.getContext('2d');
let ms = 0;
T.forEach((t, i) => { const a = performance.now(); cuadro(x, t, F); ms += performance.now() - a; y.drawImage(c, (i % n) * w, Math.floor(i / n) * h, w, h); y.fillStyle = '#000'; y.fillRect((i % n) * w, Math.floor(i / n) * h, 58, 20); y.fillStyle = '#fff'; y.font = '15px sans-serif'; y.fillText(t.toFixed(2), (i % n) * w + 5, Math.floor(i / n) * h + 15); });
fs.writeFileSync(sal, o.toBuffer('image/jpeg', 90)); console.log('ms por cuadro', (ms / T.length).toFixed(0));
