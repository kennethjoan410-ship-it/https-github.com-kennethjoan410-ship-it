// Pinta fondos al óleo: primero se arma la escena con formas sencillas y luego se repasa con miles
// de pinceladas que siguen la corriente del dibujo (remolinos en el cielo, pasto para arriba, etc.).
import {createCanvas} from '@napi-rs/canvas';
import {azar, lerp, limita, nube, ruido, TAU} from './mate.mjs';

/** campo de remolinos: centros [x, y, fuerza, radio] más una corriente de base */
export const remolinos = (centros, base = [1, 0], onda = 0.6, escala = 0.0022, sem = 3) => (x, y) => {
	const a0 = nube(x * escala, y * escala, sem, 3) * onda * Math.PI;
	let vx = base[0] * Math.cos(a0) - base[1] * Math.sin(a0), vy = base[0] * Math.sin(a0) + base[1] * Math.cos(a0);
	for (const [cx, cy, f, r] of centros) {
		const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = f * Math.exp(-(d * d) / (2 * r * r)) * 3;
		vx += (-dy / d) * k; vy += (dx / d) * k;
	}
	return Math.atan2(vy, vx);
};

/**
 * Repasa un lienzo con pinceladas.
 * capas: [{ancho, largo, densidad, alfa, vibra, cerdas}] de grande a chica
 */
export const alOleo = (origen, corriente, o = {}) => {
	const {capas = [{ancho: 46, largo: 130, densidad: 1.5}, {ancho: 22, largo: 74, densidad: 1.7}, {ancho: 9, largo: 36, densidad: 1.1}], semilla = 5, mascara} = o;
	const W = origen.width, H = origen.height, d = origen.getContext('2d').getImageData(0, 0, W, H).data;
	const c = createCanvas(W, H), x = c.getContext('2d'), al = azar(semilla);
	x.drawImage(origen, 0, 0);
	x.lineCap = 'round'; x.lineJoin = 'round';
	for (const [ci, cp] of capas.entries()) {
		const n = Math.round((W * H * cp.densidad) / (cp.ancho * cp.largo * 0.55)), vib = cp.vibra ?? 16, pasos = 5;
		for (let i = 0; i < n; i++) {
			const px = al() * W, py = al() * H, xi = Math.floor(px), yi = Math.floor(py), j = (yi * W + xi) * 4;
			if (d[j + 3] < 30) { al(); al(); al(); continue; }
			const q = mascara ? mascara(px, py, ci) : 1;
			if (q <= 0) continue;
			const v = (al() - 0.5) * 2 * vib, m = (al() - 0.5) * vib * 0.8, r = limita(d[j] + v + m, 0, 255), g = limita(d[j + 1] + v, 0, 255), b = limita(d[j + 2] + v - m, 0, 255);
			const l = cp.largo * (0.6 + al() * 0.8) * q, w = cp.ancho * (0.6 + al() * 0.7) * (0.55 + 0.45 * q);
			const pts = [[px, py]];
			let ax = px, ay = py;
			for (let k = 0; k < pasos; k++) { const an = corriente(ax, ay); ax += Math.cos(an) * l / pasos; ay += Math.sin(an) * l / pasos; pts.push([ax, ay]); }
			const raya = (dx, ancho, col) => {
				const an = corriente(px, py), ox = -Math.sin(an) * dx, oy = Math.cos(an) * dx;
				x.strokeStyle = col; x.lineWidth = ancho; x.beginPath(); x.moveTo(pts[0][0] + ox, pts[0][1] + oy);
				for (let k = 1; k < pts.length; k++) x.lineTo(pts[k][0] + ox, pts[k][1] + oy);
				x.stroke();
			};
			const A = cp.alfa ?? 0.9, C = (k) => `rgba(${limita(r + k, 0, 255) | 0},${limita(g + k, 0, 255) | 0},${limita(b + k, 0, 255) | 0},${A})`;
			raya(0, w, C(0));
			if (w > 7) { raya(w * 0.34, w * 0.16, C(-22)); raya(-w * 0.26, w * 0.14, C(26)); } // relieve del óleo
		}
	}
	return c;
};

/** degradado vertical rápido */
export const cielo = (x, W, H, paradas) => {
	const g = x.createLinearGradient(0, 0, 0, H);
	for (const [t, c] of paradas) g.addColorStop(t, c);
	x.fillStyle = g; x.fillRect(0, 0, W, H);
};
/** mancha suave de luz */
export const luz = (x, cx, cy, r, c0, c1 = 'rgba(0,0,0,0)') => {
	const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
	g.addColorStop(0, c0); g.addColorStop(1, c1);
	x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
};
/** montón de bolitas: copas de árbol, nubes, arbustos */
export const montones = (x, cx, cy, rx, ry, n, r0, r1, colores, sem) => {
	const al = azar(sem);
	for (let i = 0; i < n; i++) {
		const a = al() * TAU, k = Math.sqrt(al()), px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k;
		const t = limita(0.5 + (py - cy) / (2 * ry) + (al() - 0.5) * 0.4 + (px - cx) / (4 * rx)), c = colores[Math.min(colores.length - 1, Math.floor(t * colores.length))];
		x.fillStyle = c; x.beginPath(); x.arc(px, py, lerp(r0, r1, al()), 0, 7); x.fill();
	}
};
