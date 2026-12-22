// Cuentas de apoyo para el dibujo 2D: curvas de tiempo, ruido, vectores y brazos con codo.

export const TAU = Math.PI * 2;
export const rad = (g) => (g * Math.PI) / 180;
export const lerp = (a, b, t) => a + (b - a) * t;
export const limita = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
/** pasa x del tramo [a,b] a 0..1, sin salirse */
export const tramo = (x, a, b) => limita((x - a) / (b - a || 1e-6));
export const mapa = (x, a, b, c, d) => lerp(c, d, tramo(x, a, b));

// ---- curvas de tiempo ----
export const suave = (t) => t * t * (3 - 2 * t);
export const entra = (t, p = 3) => Math.pow(t, p);
export const sale = (t, p = 3) => 1 - Math.pow(1 - t, p);
export const entraSale = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** se pasa un poco y regresa */
export const atras = (t, s = 1.9) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export const elastico = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 8 - 0.75) * (TAU / 3)) + 1);
export const rebote = (t) => {
	const n = 7.5625, d = 2.75;
	if (t < 1 / d) return n * t * t;
	if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
	if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
	return n * (t -= 2.625 / d) * t + 0.984375;
};
export const CURVAS = {recta: (t) => t, suave, entra, sale, entraSale, atras, elastico, rebote, corte: (t) => (t >= 1 ? 1 : 0)};

// ---- azar que siempre sale igual ----
export const azar = (semilla) => {
	let a = (semilla * 2654435761) >>> 0 || 1;
	return () => {
		a |= 0; a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};
const pica = (x, y, s) => {
	let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return (((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1;
};
/** ruido suave de -1 a 1 */
export const ruido = (x, y = 0, s = 0) => {
	const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi);
	return lerp(lerp(pica(xi, yi, s), pica(xi + 1, yi, s), fx), lerp(pica(xi, yi + 1, s), pica(xi + 1, yi + 1, s), fx), fy);
};
export const nube = (x, y, s = 0, n = 4) => {
	let v = 0, a = 0.5, f = 1;
	for (let i = 0; i < n; i++) { v += a * ruido(x * f, y * f, s + i * 17); a *= 0.5; f *= 2.03; }
	return v;
};

// ---- vectores [x, y] ----
export const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const por = (a, k) => [a[0] * k, a[1] * k];
export const largo = (a) => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const unidad = (a) => { const l = largo(a) || 1; return [a[0] / l, a[1] / l]; };
export const gira = ([x, y], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
export const entre = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const angulo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

/**
 * Codo o rodilla: de `a` (hombro) a `b` (mano) con huesos l1 y l2.
 * dir = 1 o -1 dice hacia qué lado se dobla. Si no alcanza, el brazo se estira un poco (caricatura).
 */
export const codo = (a, b, l1, l2, dir = 1, estira = 1.18) => {
	let d = dist(a, b);
	const max = (l1 + l2) * 0.985;
	let mano = b;
	if (d > max * estira) { mano = suma(a, por(unidad(resta(b, a)), max * estira)); d = max * estira; }
	if (d > max) { const k = d / max; l1 *= k; l2 *= k; }
	d = Math.max(d, Math.abs(l1 - l2) + 1);
	const c = limita((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
	const ang = angulo(a, mano) + dir * Math.acos(c);
	return {codo: [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], mano};
};

/** mezcla dos poses (números, listas y objetos); lo que no es número salta a la mitad */
export const mezcla = (a, b, t) => {
	if (a === undefined) return b;
	if (b === undefined) return a;
	if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
	if (Array.isArray(a) && Array.isArray(b)) return b.map((v, i) => mezcla(a[i], v, t));
	if (a && b && typeof a === 'object' && typeof b === 'object') {
		const o = {};
		for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mezcla(a[k], b[k], t);
		return o;
	}
	return t < 0.5 ? a : b;
};

/** color '#rrggbb' mezclado */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tinte = (a, b, t) => {
	const A = hex(a), B = hex(b);
	return '#' + A.map((v, i) => Math.round(lerp(v, B[i], limita(t))).toString(16).padStart(2, '0')).join('');
};
export const alfa = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
