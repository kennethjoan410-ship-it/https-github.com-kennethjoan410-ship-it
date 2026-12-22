// La tinta: convierte puntos en formas dibujadas a mano.
// - la línea engorda del lado de la sombra y adelgaza del lado de la luz
// - tiembla poquito de un dibujo a otro, como cuando se dibuja cuadro por cuadro
// - la sombra es plana, de caricatura
import {createCanvas, Path2D} from '@napi-rs/canvas';
import {TAU, ruido, lerp, limita, dist} from './mate.mjs';

export const TINTA = '#1d1420';

/** estado del pincel mientras se dibuja un cuadro */
export const pincel = {
	toma: 0, // número de dibujo: cambia unas 10 veces por segundo y hace temblar la línea
	tiembla: 1.1, // cuánto tiembla
	grosor: 1, // para que la línea no se vea ni muy flaca ni muy gorda cuando la cámara se acerca
	luz: [-0.55, -0.83], // de dónde viene la luz, en el espacio del dibujo
	tinta: TINTA,
};

// ---------------------------------------------------------------- curvas
const catmull = (p0, p1, p2, p3, n, out) => {
	// centrípeta: no hace nudos en las puntas
	const a = Math.sqrt(dist(p0, p1)) || 1e-3, b = Math.sqrt(dist(p1, p2)) || 1e-3, c = Math.sqrt(dist(p2, p3)) || 1e-3;
	const t0 = 0, t1 = t0 + a, t2 = t1 + b, t3 = t2 + c;
	for (let i = 0; i < n; i++) {
		const t = t1 + ((t2 - t1) * i) / n;
		const q = [0, 1].map((k) => {
			const A1 = ((t1 - t) * p0[k] + (t - t0) * p1[k]) / (t1 - t0);
			const A2 = ((t2 - t) * p1[k] + (t - t1) * p2[k]) / (t2 - t1);
			const A3 = ((t3 - t) * p2[k] + (t - t2) * p3[k]) / (t3 - t2);
			const B1 = ((t2 - t) * A1 + (t - t0) * A2) / (t2 - t0);
			const B2 = ((t3 - t) * A2 + (t - t1) * A3) / (t3 - t1);
			return ((t2 - t) * B1 + (t - t1) * B2) / (t2 - t1);
		});
		out.push(q);
	}
};

/** Curva que pasa por los puntos. Un punto [x, y, 1] es una esquina. `paso` = distancia entre muestras. */
export const curva = (pts, cerrada = false, paso = 7) => {
	const n = pts.length;
	if (n < 2) return pts.map((p) => [p[0], p[1]]);
	const out = [];
	const tramos = cerrada ? n : n - 1;
	const idx = (i) => (cerrada ? (i + n) % n : limita(i, 0, n - 1));
	for (let i = 0; i < tramos; i++) {
		const p1 = pts[idx(i)], p2 = pts[idx(i + 1)];
		let p0 = pts[idx(i - 1)], p3 = pts[idx(i + 2)];
		if (p1[2] || (!cerrada && i === 0)) p0 = [p1[0] * 2 - p2[0], p1[1] * 2 - p2[1]];
		if (p2[2] || (!cerrada && i === n - 2)) p3 = [p2[0] * 2 - p1[0], p2[1] * 2 - p1[1]];
		const m = Math.max(2, Math.ceil(dist(p1, p2) / paso));
		catmull(p0, p1, p2, p3, m, out);
	}
	if (!cerrada) out.push([pts[n - 1][0], pts[n - 1][1]]);
	return out;
};

/** hace temblar los puntos como mano humana */
export const tiembla = (poli, amp = pincel.tiembla, semilla = 0) => {
	if (!amp) return poli;
	const s = semilla * 31 + (pincel.toma % 4) * 101;
	const f = 0.021;
	return poli.map(([x, y]) => [x + ruido(x * f, y * f, s) * amp, y + ruido(x * f + 40, y * f + 9, s + 7) * amp]);
};

const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a; };

/** normales hacia afuera de una figura cerrada (suavizadas) */
const normales = (p, cerrada = true) => {
	const n = p.length, s = cerrada ? (area(p) > 0 ? 1 : -1) : 1;
	return p.map((_, i) => {
		const a = cerrada ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], b = cerrada ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)];
		const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
		return [(-dy / l) * -s, (dx / l) * -s];
	});
};

export const camino = (p, cerrada = true) => {
	const c = new Path2D();
	if (!p.length) return c;
	c.moveTo(p[0][0], p[0][1]);
	for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
	if (cerrada) c.closePath();
	return c;
};

// ---------------------------------------------------------------- formas
/**
 * Prepara una figura cerrada: devuelve su camino por fuera (tinta) y por dentro (color).
 * pts: puntos de control, o una lista ya curvada con {lista: true}
 */
export const figura = (pts, o = {}) => {
	const {grosor = 6, semilla = 1, tiemble = pincel.tiembla, lista = false, paso = 7, minimo = 0.42} = o;
	const p = tiembla(lista ? pts : curva(pts, true, paso), tiemble, semilla);
	const n = normales(p), g = grosor * pincel.grosor, [lx, ly] = pincel.luz;
	const fuera = [], dentro = [];
	for (let i = 0; i < p.length; i++) {
		const lado = (1 - (n[i][0] * lx + n[i][1] * ly)) / 2; // 0 = da la luz, 1 = sombra
		const w = g * lerp(minimo, 1, lado) * (1 + 0.16 * ruido(i * 0.09, semilla, pincel.toma % 4));
		fuera.push([p[i][0] + n[i][0] * w * 0.62, p[i][1] + n[i][1] * w * 0.62]);
		dentro.push([p[i][0] - n[i][0] * w * 0.38, p[i][1] - n[i][1] * w * 0.38]);
	}
	return {p, n, fuera: camino(fuera), dentro: camino(dentro), puntosDentro: dentro};
};

/** pinta la sombra plana (y un brillo opcional) dentro de una figura */
const sombrea = (x, f, o) => {
	const {sombra, sombraD = 14, brillo, brilloD = 7, interior} = o;
	if (!sombra && !brillo && !interior) return;
	x.save();
	x.clip(f.dentro);
	const [lx, ly] = pincel.luz;
	if (sombra) {
		const c = new Path2D();
		c.addPath(camino(f.puntosDentro));
		c.addPath(camino(f.puntosDentro.map(([a, b]) => [a + lx * sombraD, b + ly * sombraD])));
		x.fillStyle = sombra;
		x.fill(c, 'evenodd');
	}
	if (brillo) {
		const c = new Path2D();
		c.addPath(camino(f.puntosDentro));
		c.addPath(camino(f.puntosDentro.map(([a, b]) => [a - lx * brilloD, b - ly * brilloD])));
		x.fillStyle = brillo;
		x.fill(c, 'evenodd');
	}
	if (interior) interior(x, f);
	x.restore();
};

/** dibuja una figura cerrada con tinta, color, sombra y lo que vaya adentro */
export const forma = (x, pts, o = {}) => {
	const f = figura(pts, o);
	if (o.grosor !== 0) { x.fillStyle = o.tinta || pincel.tinta; x.fill(f.fuera); }
	if (o.color) { x.fillStyle = o.color; x.fill(f.dentro); }
	sombrea(x, f, o);
	return f;
};

/** varias figuras que comparten un solo contorno (dedos + palma, mechones de pelo…) */
export const grupo = (x, piezas, comun = {}) => {
	const fs = piezas.map((q, i) => ({f: figura(q.pts, {semilla: i + 1, ...comun, ...q}), o: {...comun, ...q}}));
	x.fillStyle = comun.tinta || pincel.tinta;
	for (const {f} of fs) x.fill(f.fuera);
	for (const {f, o} of fs) { if (o.color) { x.fillStyle = o.color; x.fill(f.dentro); } }
	for (const {f, o} of fs) sombrea(x, f, o);
	return fs.map((q) => q.f);
};

/** trazo suelto de pincel: puntas finas y panza gruesa. perfil(t) de 0 a 1 */
export const trazo = (x, pts, o = {}) => {
	const {grosor = 5, color = pincel.tinta, puntas = [0, 0], perfil, semilla = 3, lista = false, paso = 6, tiemble = pincel.tiembla * 0.8} = o;
	const p = tiembla(lista ? pts : curva(pts, false, paso), tiemble, semilla);
	if (p.length < 2) return;
	const n = normales(p, false), g = grosor * pincel.grosor, m = p.length - 1, a = [], b = [];
	for (let i = 0; i <= m; i++) {
		const t = i / m;
		const w = 0.5 * g * (perfil ? perfil(t) : lerp(lerp(puntas[0], puntas[1], t), 1, Math.pow(Math.sin(Math.PI * t), 0.55)));
		a.push([p[i][0] + n[i][0] * w, p[i][1] + n[i][1] * w]);
		b.push([p[i][0] - n[i][0] * w, p[i][1] - n[i][1] * w]);
	}
	x.fillStyle = color;
	x.fill(camino([...a, ...b.reverse()]));
};

/** quita los nudos de una línea que se cruza a sí misma (el lado de adentro de un codo muy doblado) */
export const sinNudos = (p, maxVuelta = 80) => {
	const q = p.slice();
	for (let i = 0; i < q.length - 3; i++) {
		for (let j = Math.min(q.length - 2, i + maxVuelta); j > i + 1; j--) {
			const [ax, ay] = q[i], [bx, by] = q[i + 1], [cx, cy] = q[j], [dx, dy] = q[j + 1];
			const den = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
			if (Math.abs(den) < 1e-9) continue;
			const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / den, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / den;
			if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { q.splice(i + 1, j - i, [ax + t * (bx - ax), ay + t * (by - ay)]); break; }
		}
	}
	return q;
};

/** tubo que sigue una línea con radio variable: brazos, piernas, dedos, mechones */
export const tubo = (eje, radio, {puntaA = 0.9, puntaB = 0.9, paso = 7, lista = false} = {}) => {
	const e = lista ? eje : curva(eje, false, paso);
	const n = normales(e, false), m = e.length - 1, a = [], b = [];
	const R = typeof radio === 'function' ? radio : (t) => lerp(radio[0], radio[1], t);
	for (let i = 0; i <= m; i++) {
		const r = R(i / m);
		a.push([e[i][0] + n[i][0] * r, e[i][1] + n[i][1] * r]);
		b.push([e[i][0] - n[i][0] * r, e[i][1] - n[i][1] * r]);
	}
	const tapa = (c, desde, hacia, r, k) => {
		// media vuelta redonda en la punta
		const q = [], a0 = Math.atan2(desde[1] - c[1], desde[0] - c[0]);
		for (let i = 1; i < 6; i++) { const t = a0 + hacia * Math.PI * (i / 6); q.push([c[0] + Math.cos(t) * r * (1 - (1 - k) * Math.sin(Math.PI * i / 6)), c[1] + Math.sin(t) * r * (1 - (1 - k) * Math.sin(Math.PI * i / 6))]); }
		return q;
	};
	const fin = puntaB ? tapa(e[m], a[m], 1, R(1), puntaB) : [];
	const ini = puntaA ? tapa(e[0], b[0], 1, R(0), puntaA) : [];
	return {poli: [...a, ...fin, ...b.reverse(), ...ini], eje: e};
};

/** óvalo (con giro) como lista de puntos */
export const ovalo = (cx, cy, rx, ry, giro = 0, n = 28) => {
	const c = Math.cos(giro), s = Math.sin(giro);
	return Array.from({length: n}, (_, i) => { const t = (i / n) * TAU, a = Math.cos(t) * rx, b = Math.sin(t) * ry; return [cx + a * c - b * s, cy + a * s + b * c]; });
};

/** rayitas de sombreado a mano */
export const rayado = (x, puntos, o = {}) => {
	for (const [i, l] of puntos.entries()) trazo(x, l, {grosor: 2.6, semilla: 40 + i, ...o});
};

export const lienzo = (w, h) => createCanvas(Math.ceil(w), Math.ceil(h));
