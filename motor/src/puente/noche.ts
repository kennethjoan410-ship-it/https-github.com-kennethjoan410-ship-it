import type {Escena, RGB} from './lente';
import type {V3} from '../plato/vista';
import {azar} from './nube';

export const TORRE = 64;
export const piso = (y: number) => (Math.abs(y) <= TORRE ? 7.95 - 0.62 * (Math.abs(y) / TORRE) ** 2 : 7.33 - (Math.abs(y) - TORRE) * 0.012);
export const cable = (y: number) => {
	const a = Math.abs(y);
	if (a <= TORRE) return 8.32 + (22.82 - 8.32) * (a / TORRE) ** 2;
	const u = (a - TORRE) / 34.3;
	return 22.82 + (7.35 - 22.82) * u - 1.35 * 4 * u * (1 - u) * 0.5;
};
/** la calle como espejo, con su inclinación en ese punto */
export const calle = (y: number) => ({de: 'calle' as const, y, z: piso(y), m: (piso(y + 0.5) - piso(y - 0.5))});
/** gotitas y polvo que flotan alrededor de la cámara y brillan con la luz */
export const flota = (de: V3, t: number, n = 260, o: {caja?: number; sem?: number; col?: RGB; fuerza?: number; r?: number; cae?: number} = {}): Float32Array => {
	const r = azar(o.sem ?? 5);
	const B = o.caja ?? 9;
	const d = new Float32Array(n * 8);
	const c = o.col ?? [0.75, 0.85, 1.2];
	const m = (x: number) => ((x % B) + B) % B;
	for (let i = 0; i < n; i++) {
		const [a, b, z, q, f] = [r() * B, r() * B, r() * B, r(), r()];
		const x = m(a + t * (0.12 + q * 0.2) - de[0] + B / 2) - B / 2 + de[0];
		const y = m(b - t * 0.1 * f - de[1] + B / 2) - B / 2 + de[1];
		const w = m(z - t * (o.cae ?? 0.08) * (0.5 + q) + Math.sin(t * 0.7 + i) * 0.05 - de[2] + B / 2) - B / 2 + de[2];
		const k = (o.fuerza ?? 1) * (0.25 + 2.2 * Math.pow(f, 5)) * (0.7 + 0.3 * Math.sin(t * 3 + i * 1.7));
		d.set([x, y, w, (o.r ?? 0.0035) * (0.6 + q), c[0] * k, c[1] * k, c[2] * k, 0], i * 8);
	}
	return d;
};
/** la noche del cartel: azul hondo, luna detrás de la niebla a la izquierda y luz dorada al fondo del portal */
export const noche = (t: number, e: Partial<Escena> & Pick<Escena, 'ojo'>): Escena => {
	const base: Escena = {
		piezas: [{n: 'puente'}],
		grupo: [1, 1, 1, 1],
		cRef: [1.25, 0.42, 0.13],
		cFar: [1, 0.56, 0.2],
		cCie: [0.016, 0.034, 0.105],
		cSue: [0.006, 0.007, 0.018],
		cFon: [1.35, 0.82, 0.36],
		sol: {d: [-0.70, 0.60, 0.30], c: [0.09, 0.22, 0.62]},
		niebla: {pareja: 0.0165, baja: 0.028, base: 6.5, grosor: 5, ruido: 0.75, viento: 0.03, ref: 0.34, fondo: 5.5, a: [0.010, 0.016, 0.050], b: [0.008, 0.016, 0.060]},
		cielo: {h: [0.012, 0.028, 0.10], z: [0.004, 0.007, 0.028], astro: [0.10, 0.22, 0.55], tam: 0.0001},
		espejo: calle(e.ojo.de[1] + 2.5),
		chispas: flota(e.ojo.de, t),
		t,
		...e,
	};
	return base;
};
