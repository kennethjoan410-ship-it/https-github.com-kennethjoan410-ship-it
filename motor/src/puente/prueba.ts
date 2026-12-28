import {Lente, pon, type Escena} from './lente';
import type {V3} from '../plato/vista';
let L: Lente;
const TORRE = 64;
export const piso = (y: number) => (Math.abs(y) <= TORRE ? 7.95 - 0.62 * (Math.abs(y) / TORRE) ** 2 : 7.33 - (Math.abs(y) - TORRE) * 0.012);
export async function prepara(dir: string, muestras: number) {
	L = new Lente(1080, 1920, muestras);
	await L.carga(dir);
}
export function pinta(k: CanvasRenderingContext2D, t: number) {
	const a = performance.now();
	const yc = 51.4;
	const base: Escena = {
		ojo: {de: [0, yc, piso(yc) + 0.16], a: [0, 64, piso(64) + 6.3], fov: 82}, piezas: [{n: 'puente'}, {n: 'persona', m: pon([0, yc + 1.02, piso(yc + 1.02)])}], grupo: [1, 1, 1, 1],
		cCie: [0.05, 0.085, 0.24], cSue: [0.02, 0.02, 0.05], niebla: {pareja: 0.02, baja: 0.03, base: 6, grosor: 5, ruido: 0.7, viento: 0.03, ref: 0.5, fondo: 2.2, a: [0.035, 0.05, 0.14], b: [0.06, 0.12, 0.42]},
		cielo: {h: [0.05, 0.1, 0.35], z: [0.02, 0.03, 0.12]}, espejo: {de: 'calle', z: piso(yc + 3)}, t,
	};
	let e = base;
	if (t >= 1 && t < 2) e = {...base, ojo: {de: [26, 14, 1.2], a: [0, 66, 13], fov: 58}, espejo: {de: 'agua', z: 0}, agua: 0.5, piezas: [{n: 'puente'}, {n: 'cerros'}, {n: 'puente_letras', m: pon([9, 40, 0], 0.42, [1, 1, 1.45])}]};
	if (t >= 2 && t < 3) e = {...base, ojo: {de: [0.02, -85.2, piso(-85) + 0.2], a: [0, -64, piso(-64) + 2.6], fov: 70}, piezas: [{n: 'puente'}, {n: 'peaje'}, {n: 'brazo', m: pon([0.29, -82.1, piso(-82) + 0.12], Math.PI)}, {n: 'carro', m: pon([0, -83.9, piso(-84)])}, ...(L.datos.ruedas as V3[]).map((r) => ({n: 'rueda', m: pon([r[0], -83.9 + r[1], piso(-84) + r[2]])}))], letra: 6, espejo: {de: 'calle', z: piso(-83)}} as any;
	if (t >= 3 && t < 4) e = {...base, ojo: {de: [0, 60, 24], a: [0, 120, 6], fov: 62}, piezas: [{n: 'puente'}, {n: 'ciudad'}, {n: 'cerros'}], espejo: undefined};
	for (const p of e.piezas) if (p.n === 'peaje') p.letra = 5;
	const v = L.pinta(e);
	L.revela(v, {t});
	const px = new Uint8Array(4);
	L.g.readPixels(0, 0, 1, 1, L.g.RGBA, L.g.UNSIGNED_BYTE, px);
	console.log(`! ${t}: ${(performance.now() - a).toFixed(0)} ms`);
	k.drawImage(L.c, 0, 0);
}
