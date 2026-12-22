// Objetos de la pelea dibujados con la misma tinta: el prisma, el reloj y la malla del espacio que se dobla.
import {pincel, trazo, forma, camino, TINTA} from './tinta.mjs';
import {TAU, lerp, limita} from './mate.mjs';

export const ARCOIRIS = ['#f0483e', '#ff9a2e', '#ffe14d', '#6fcf5f', '#3fb4f2', '#8a5be0'];

/** franja que se abre: de a hasta b, con ancho wa y wb */
const franja = (a, b, wa, wb) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l]; return [[a[0] + n[0] * wa, a[1] + n[1] * wa], [b[0] + n[0] * wb, b[1] + n[1] * wb], [b[0] - n[0] * wb, b[1] - n[1] * wb], [a[0] - n[0] * wa, a[1] - n[1] * wa]]; };

/** prisma de vidrio que abre la luz blanca en colores. (cx, cy) = centro. rayo/abre: largo de la luz que entra y que sale */
export const prisma = (x, cx, cy, o = {}) => {
	const {esc = 1, giro = 0, rayo = 200, largo = 230, abre = 150, k = 1} = o;
	x.save(); x.translate(cx, cy); x.scale(esc, esc); x.rotate(giro);
	const lado = 88, T = [[0, -lado * 1.02, 1], [lado * 1.05, lado * 0.78, 1], [-lado * 1.05, lado * 0.78, 1]], ent = [-46, 0], sal = [46, 4];
	if (k > 0) {
		// luz que entra
		const a = [ent[0] - rayo, ent[1] + rayo * 0.34], b = [lerp(a[0], ent[0], limita(k * 2)), lerp(a[1], ent[1], limita(k * 2))];
		trazo(x, [a, b], {grosor: 26, puntas: [0.8, 1], tiemble: 0}); trazo(x, [a, b], {grosor: 15, color: '#ffffff', puntas: [0.8, 1], tiemble: 0});
		// luz que sale abierta en seis colores
		const u = limita(k * 2 - 1), n = ARCOIRIS.length;
		if (u > 0) {
			const fin = (j) => [sal[0] + largo * u, sal[1] + (largo * 0.2 + ((j / n) - 0.5) * abre) * u];
			x.fillStyle = TINTA; x.fill(camino([[sal[0], sal[1] - 17], [fin(0)[0] + 8, fin(0)[1] - 9], [fin(n)[0] + 8, fin(n)[1] + 9], [sal[0], sal[1] + 17]]));
			for (let j = 0; j < n; j++) { x.fillStyle = ARCOIRIS[j]; x.fill(camino([[sal[0], sal[1] + lerp(-12, 12, j / n)], fin(j), fin(j + 1), [sal[0], sal[1] + lerp(-12, 12, (j + 1) / n) + 0.6]])); }
		}
	}
	forma(x, T, {color: '#dff4ff', sombra: '#a9cdec', sombraD: 15, grosor: 8, semilla: 6, interior: () => {
		// luz por dentro y brillo del vidrio
		if (k > 0.35) { x.fillStyle = 'rgba(255,255,255,.95)'; x.fill(camino(franja(ent, sal, 6, 13))); }
		x.fillStyle = 'rgba(255,255,255,.75)'; x.fill(camino([[-8, -62], [2, -70], [-52, 44], [-66, 44]]));
		x.fillStyle = 'rgba(120,170,220,.35)'; x.fill(camino([[0, -92], [92, 70], [60, 70]]));
	}});
	x.restore();
};

/** reloj de bolsillo. hora: vueltas del minutero */
export const reloj = (x, cx, cy, o = {}) => {
	const {esc = 1, giro = 0, hora = 0.15, estira = 0} = o;
	x.save(); x.translate(cx, cy); x.rotate(giro); x.scale(esc, esc);
	const R = 92, ov = (r, n = 28) => Array.from({length: n}, (_, i) => { const a = (i / n) * TAU, y = Math.sin(a) * r; return [Math.cos(a) * r * (1 - estira * 0.12), y + (y > 0 ? estira * 0.45 * y : 0)]; });
	forma(x, [[-13, -R - 24, 1], [13, -R - 24, 1], [13, -R + 8, 1], [-13, -R + 8, 1]], {color: '#f3bf49', sombra: '#b97b22', sombraD: 6, grosor: 6, semilla: 2});
	x.save(); x.strokeStyle = TINTA; x.lineWidth = 19; x.beginPath(); x.arc(0, -R - 40, 21, 0, 7); x.stroke(); x.strokeStyle = '#f3bf49'; x.lineWidth = 9; x.stroke(); x.restore();
	forma(x, ov(R), {color: '#f3bf49', sombra: '#b97b22', sombraD: 13, grosor: 8, semilla: 3});
	forma(x, ov(R - 17), {color: '#fff8e2', sombra: '#e8d3a0', sombraD: 9, grosor: 5, semilla: 4});
	for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, f = (r) => { const y = -Math.cos(a) * r; return [Math.sin(a) * r * (1 - estira * 0.12), y + (y > 0 ? estira * 0.45 * y : 0)]; }; trazo(x, [f(i % 3 ? 60 : 53), f(68)], {grosor: i % 3 ? 5 : 9, puntas: [1, 1], tiemble: 0}); }
	const mano = (a, l, g, c) => trazo(x, [[-Math.sin(a) * 10, Math.cos(a) * 10], [Math.sin(a) * l, -Math.cos(a) * l]], {grosor: g, color: c, puntas: [1, 0.55], tiemble: 0});
	mano((hora / 12) * TAU + 5.2, 36, 11, TINTA); mano(hora * TAU, 56, 8, '#d8323c');
	x.fillStyle = TINTA; x.beginPath(); x.arc(0, 0, 8, 0, 7); x.fill();
	x.restore();
};

/** malla del espacio que se hunde donde hay mucha masa. hunde: 0 plana … 1 pozo */
export const malla = (x, cx, cy, o = {}) => {
	const {esc = 1, ancho = 210, fondo = 108, hunde = 1, n = 9, color = '#8ff0ff', bola = '#ffd23f', bolaS = '#e8862a', t = 0, luna = true} = o;
	x.save(); x.translate(cx, cy); x.scale(esc, esc);
	const P = (u, v) => { const r2 = u * u * 1.25 + v * v * 1.1; return [u * ancho * (1 + v * 0.16), v * fondo + (hunde * 104) / (1 + 13 * r2)]; };
	const linea = (f) => Array.from({length: 29}, (_, i) => f(-1 + (2 * i) / 28)), L = [];
	for (let i = 0; i < n; i++) { const q = -1 + (2 * i) / (n - 1); L.push(linea((w) => P(w, q))); L.push(linea((w) => P(q, w))); }
	const raya = (w, c) => { x.lineWidth = w; x.strokeStyle = c; x.lineJoin = 'round'; x.lineCap = 'round'; for (const l of L) x.stroke(camino(l, false)); };
	x.fillStyle = 'rgba(12,16,74,.6)'; x.fill(camino([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)])); raya(9, TINTA); raya(4, color);
	const c = P(0, 0), r = 36, ov = (X, Y, q, m = 22) => Array.from({length: m}, (_, i) => [X + Math.cos((i / m) * TAU) * q, Y + Math.sin((i / m) * TAU) * q]);
	forma(x, ov(c[0], c[1] - r * 0.72, r), {color: bola, sombra: bolaS, sombraD: 11, grosor: 7, semilla: 5, interior: () => { x.fillStyle = '#fff6c8'; x.beginPath(); x.ellipse(c[0] - 12, c[1] - r * 0.72 - 13, 9, 6, -0.6, 0, 7); x.fill(); }});
	if (luna) { const a = t * 2.2 + 0.7, q = P(Math.cos(a) * 0.52, Math.sin(a) * 0.52); forma(x, ov(q[0], q[1] - 12, 14, 14), {color: '#e6ecff', sombra: '#8d9bd8', sombraD: 5, grosor: 5.4, semilla: 6}); }
	x.restore();
};
