// Lo que comparten todas las escenas: los fondos ya pintados, la luz de cada mundo y el armado del cuadro.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadImage, Path2D} from '@napi-rs/canvas';
import {mundoNewton, mundoEinstein, arena, ANCHO, ALTO, PISO} from '../../src/dibujo/fondos.mjs';
import {pincel, camino, trazo, lienzo} from '../../src/dibujo/tinta.mjs';
import {azar, lerp, limita, ruido, tramo, TAU} from '../../src/dibujo/mate.mjs';

export const W = 1080, H = 1920, FPS = 30;
const aqui = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(aqui, '..', '..', '.cache', 'genios');

/** pinta los fondos una sola vez y los guarda */
export const cargaFondos = async () => {
	fs.mkdirSync(cache, {recursive: true});
	const f = (n) => path.join(cache, n + '.png');
	const hazlo = async (n, h) => { if (!fs.existsSync(f(n))) { const c = await h(); fs.writeFileSync(f(n) + '.tmp', c.toBuffer('image/png')); fs.renameSync(f(n) + '.tmp', f(n)); } return loadImage(f(n)); };
	const n = await hazlo('newton', mundoNewton), e = await hazlo('einstein', mundoEinstein);
	return {newton: n, einstein: e, arena: await hazlo('arena', () => arena(n, e))};
};

/** pone un fondo en el mundo: el piso queda en y = 0. k = cuánto lo mueve la cámara (menos = más lejos) */
export const ponFondo = (x, img, cam, t, k = 0.9, corrida = 0) => {
	x.save();
	const c = cam.en(t);
	x.translate(W / 2, H / 2); x.rotate(c.r); x.scale(c.z, c.z); x.translate(-c.x * k, -c.y);
	x.imageSmoothingQuality = 'high';
	x.drawImage(img, -ANCHO / 2 + corrida, -PISO);
	x.restore();
};

/** pinceladas de luz que corren por el cielo siguiendo los remolinos */
export const corriente = (x, centros, t, o = {}) => {
	const {n = 90, color = ['#e9fbff', '#9fdcf0', '#fff2b0'], sem = 3, vel = 0.22, a = 0.75, ancho = 9} = o, al = azar(sem);
	x.save(); x.lineCap = 'round';
	for (let i = 0; i < n; i++) {
		const [cx, cy, r, s] = centros[Math.floor(al() * centros.length)], q = r * (0.18 + 0.85 * al()), a0 = al() * TAU, f = al(), v = vel * (0.7 + 0.6 * al()) * (260 / (q + 90));
		const g = a0 + s * t * v * 4, l = 0.16 + 0.2 * al(), k = Math.sin(Math.PI * ((t * 0.5 + f) % 1));
		x.globalAlpha = a * k; x.strokeStyle = color[i % color.length]; x.lineWidth = ancho * (0.5 + al() * 0.9);
		x.beginPath(); x.ellipse(cx, cy, q, q * 0.82, 0, g, g + l); x.stroke();
	}
	x.restore();
};
export const REMOLINOS = [[1560, 720, 440, 1], [2120, 1180, 240, -1], [2190, 330, 230, 1]].map(([a, b, r, s]) => [a - ANCHO / 2, b - PISO, r, s]);

/** luz que brota de la grieta donde chocan los dos mundos */
export const grietaViva = (x, t, borde, fuerza = 1) => {
	const p = [];
	for (let Y = -PISO; Y <= 720; Y += 24) p.push([borde(Y + PISO) + 7 * ruido(Y * 0.02, t * 5, 3), Y]);
	x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
	for (const [w, c, a] of [[64, '#ffd98a', 0.16], [36, '#fff0c0', 0.3], [17, '#ffffff', 0.85], [7, '#ffffff', 1]]) { x.globalAlpha = a * fuerza * (0.85 + 0.15 * Math.sin(t * 21 + w)); x.strokeStyle = c; x.lineWidth = w; x.stroke(camino(p, false)); }
	x.restore();
};

/** hojas que vuelan en el mundo de Newton y polvo de estrellas que sube en el de Einstein */
export const aire = (x, t, o = {}) => {
	const {n = 16, sem = 5, x0 = -1050, x1 = 1050, medio = 0, a = 1} = o, al = azar(sem);
	x.save(); x.globalAlpha *= a;
	for (let i = 0; i < n; i++) {
		const v = 150 + 190 * al(), an = medio - x0, f = al() * an, X = x0 + ((f + v * t) % an), Y = -160 - 1300 * al() + 46 * Math.sin(t * (1.6 + al()) + i) + 90 * (((f + v * t) % an) / an), g = t * (2 + 3 * al()) + i, r = 13 + 12 * al(), borde = limita((medio - X) / 130) * limita((X - x0) / 90);
		if (borde <= 0.02) continue;
		x.save(); x.translate(X, Y); x.rotate(g); x.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(g * 0.9 + i))); x.globalAlpha *= borde;
		const h = new Path2D(); h.moveTo(-r, 0); h.quadraticCurveTo(0, -r * 0.95, r * 1.1, 0); h.quadraticCurveTo(0, r * 0.95, -r, 0);
		x.lineWidth = 6; x.strokeStyle = '#2a1a20'; x.lineJoin = 'round'; x.stroke(h); x.fillStyle = ['#e9892f', '#c8482c', '#8fae3f', '#f3c14b'][i % 4]; x.fill(h); x.restore();
	}
	for (let i = 0; i < n * 1.6; i++) {
		const X = medio + 40 + al() * (x1 - medio), v = 40 + 90 * al(), Y = -(((al() * 1700 + v * t) % 1700)) + 60, r = (5 + 9 * al()) * (0.55 + 0.45 * Math.sin(t * (4 + 5 * al()) + i * 2.1));
		if (r < 2) continue;
		x.fillStyle = i % 3 ? '#e9fbff' : '#ffeaa0'; x.beginPath();
		for (let j = 0; j < 8; j++) { const b = (j / 8) * TAU, q = j % 2 ? r * 0.3 : r * 1.5; x.lineTo(X + Math.cos(b) * q, Y + Math.sin(b) * q); }
		x.fill();
	}
	x.restore();
};

/** oscurece las orillas para que los ojos se vayan al centro */
export const orillas = (x, a = 0.42) => {
	const g = x.createRadialGradient(W / 2, H * 0.46, H * 0.32, W / 2, H * 0.46, H * 0.72);
	g.addColorStop(0, 'rgba(14,6,30,0)'); g.addColorStop(1, `rgba(14,6,30,${a})`);
	x.fillStyle = g; x.fillRect(0, 0, W, H);
};
