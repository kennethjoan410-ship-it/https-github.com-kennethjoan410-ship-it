import {azar, clamp, lerp, suave} from './pincel';

/* Cómo se mueven las cosas: resortes, claves, parpadeos y sacudidas. Todo sale solo del segundo t. */

/** de 0 a 1 entre los segundos a y b, suave al empezar y al terminar */
export const paso = (t: number, a: number, b: number) => suave((t - a) / Math.max(1e-6, b - a));
/** llega a 1 con un rebote que se apaga */
export const resorte = (t: number, veces = 2.4, freno = 8) => (t <= 0 ? 0 : 1 - Math.exp(-freno * t) * Math.cos(Math.PI * 2 * veces * t));
type Valor = number | number[];
const suma = <T extends Valor>(a: T, b: T, c: T, k: number): T => (typeof a === 'number' ? ((a as number) + ((c as number) - (b as number)) * k) : (a as number[]).map((v, i) => v + ((c as number[])[i] - (b as number[])[i]) * k)) as T;
/** poses con resorte: [segundo en que arranca, valor]. Antes de la segunda clave vale lo de la primera */
export function pose<T extends Valor>(t: number, ks: [number, T][], veces = 2.4, freno = 8): T {
	let v = ks[0][1];
	for (let i = 1; i < ks.length; i++) if (t > ks[i][0]) v = suma(v, ks[i - 1][1], ks[i][1], resorte(t - ks[i][0], veces, freno));
	return v;
}
/** movimiento suave de clave en clave: [segundo en que llega, valor] */
export function mueve<T extends Valor>(t: number, ks: [number, T][]): T {
	if (t <= ks[0][0]) return ks[0][1];
	for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return suma(ks[i - 1][1], ks[i - 1][1], ks[i][1], paso(t, ks[i - 1][0], ks[i][0]));
	return ks[ks.length - 1][1];
}
/** 0 antes de t0; ahí pega en 1 y se apaga en unos `dura` segundos */
export const golpe = (t: number, t0: number, dura = 0.2) => (t < t0 ? 0 : Math.exp(-(t - t0) / dura));
/** parpadeo de vez en cuando: 1 abierto, 0 cerrado */
export function parpado(t: number, semilla: number, cada = 2.3) {
	let v = 1;
	const k = Math.floor(t / cada);
	for (const j of [k - 1, k, k + 1]) {
		const r = azar(semilla * 101 + j * 37 + 900);
		const c = (j + 0.15 + r() * 0.7) * cada;
		v = Math.min(v, clamp(Math.abs(t - c) / 0.075));
	}
	return v;
}
/** ruido suave de -1 a 1 */
export function tiembla(t: number, vel: number, semilla: number) {
	const u = t * vel;
	const i = Math.floor(u);
	const f = suave(u - i);
	const n = (j: number) => azar(semilla * 131 + j * 17 + 5000)() * 2 - 1;
	return lerp(n(i), n(i + 1), f);
}
/** sacudida de cámara por golpes [segundo, fuerza en pixeles] */
export function sacude(t: number, golpes: [number, number][], semilla = 3): [number, number, number] {
	let a = 0;
	for (const [t0, f] of golpes) a += f * golpe(t, t0, 0.13);
	if (a < 0.05) return [0, 0, 0];
	return [a * tiembla(t, 26, semilla), a * tiembla(t, 26, semilla + 1), a * 0.0006 * tiembla(t, 22, semilla + 2)];
}
/** cámara en mano: se mueve poquito todo el tiempo */
export const enMano = (t: number, f = 1, semilla = 7): [number, number, number] => [7 * f * tiembla(t, 0.9, semilla), 6 * f * tiembla(t, 0.8, semilla + 1), 0.0035 * f * tiembla(t, 0.7, semilla + 2)];
