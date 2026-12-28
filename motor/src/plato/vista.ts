/* La cámara del plató, en metros: X a la derecha, Y hacia el fondo y Z hacia arriba. */
export type V3 = [number, number, number];
export type Ojo = {de: V3; a: V3; /** alto de lo que se ve, en grados */ fov: number; /** ladeo en radianes */ giro?: number; arriba?: V3; /** desde dónde se empieza a ver (para tomas muy de cerca) */ cerca?: number};

export const mas = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norma = (a: V3): V3 => {
	const l = largo(a) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
export const entre = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export type Vista = {de: V3; f: V3; r: V3; u: V3; tx: number; ty: number; pv: Float32Array; w: number; h: number; planos: [V3, number][]};
const CERCA = 0.06;
const LEJOS = 900;
export function vista(o: Ojo, w: number, h: number): Vista {
	const f = norma(resta(o.a, o.de));
	let r = norma(cruz(f, o.arriba ?? (Math.abs(f[2]) > 0.995 ? [0, 1, 0] : [0, 0, 1])));
	let u = cruz(r, f);
	if (o.giro) {
		const c = Math.cos(o.giro);
		const s = Math.sin(o.giro);
		[r, u] = [mas([r[0] * c, r[1] * c, r[2] * c], u, s), mas([u[0] * c, u[1] * c, u[2] * c], r, -s)];
	}
	const ty = Math.tan((o.fov * Math.PI) / 360);
	const tx = (ty * w) / h;
	const ce = o.cerca ?? CERCA;
	const A = (LEJOS + ce) / (LEJOS - ce);
	const B = (2 * LEJOS * ce) / (LEJOS - ce);
	const [dr, du, df] = [punto(r, o.de), punto(u, o.de), punto(f, o.de)];
	const pv = new Float32Array([
		r[0] / tx, u[0] / ty, f[0] * A, f[0],
		r[1] / tx, u[1] / ty, f[1] * A, f[1],
		r[2] / tx, u[2] / ty, f[2] * A, f[2],
		-dr / tx, -du / ty, -df * A - B, -df,
	]);
	// los cuatro lados de lo que se ve, para no pintar lo que queda afuera
	const lado = (n: V3): [V3, number] => {
		const m = norma(n);
		return [m, -punto(m, o.de)];
	};
	const planos: [V3, number][] = [lado(mas([f[0] * tx, f[1] * tx, f[2] * tx], r)), lado(mas([f[0] * tx, f[1] * tx, f[2] * tx], r, -1)), lado(mas([f[0] * ty, f[1] * ty, f[2] * ty], u)), lado(mas([f[0] * ty, f[1] * ty, f[2] * ty], u, -1)), [f, -df]];
	return {de: o.de, f, r, u, tx, ty, pv, w, h, planos};
}
/** de un punto del lugar a la pantalla: x, y, qué tan lejos está y cuántos pixeles mide un metro ahí */
export function aPantalla(v: Vista, p: V3): [number, number, number, number] {
	const q = resta(p, v.de);
	const z = Math.max(0.02, punto(q, v.f));
	return [v.w / 2 + (punto(q, v.r) / (z * v.tx)) * (v.w / 2), v.h / 2 - (punto(q, v.u) / (z * v.ty)) * (v.h / 2), z, v.h / 2 / (z * v.ty)];
}
/** de un punto de la pantalla a la dirección en que mira ese pixel */
export const rayo = (v: Vista, px: number, py: number): V3 => norma(mas(mas(v.f, v.r, ((px / v.w) * 2 - 1) * v.tx), v.u, (1 - (py / v.h) * 2) * v.ty));
/** el punto que se ve en (px, py) a d metros hacia el fondo */
export const enElAire = (v: Vista, px: number, py: number, d: number): V3 => mas(mas(mas(v.de, v.f, d), v.r, ((px / v.w) * 2 - 1) * v.tx * d), v.u, (1 - (py / v.h) * 2) * v.ty * d);
