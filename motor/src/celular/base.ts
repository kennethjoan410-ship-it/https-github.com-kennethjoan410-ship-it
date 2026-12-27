import {tiembla} from '../cine/actua';
import {clamp, suave} from '../cine/pincel';
import type {Escena} from '../plato/plato';
import type {Ojo, V3} from '../plato/vista';

/* Lo que comparten todas las partes: los tiempos de la voz, la cámara y la forma de cada cuadro. */

export type Palabra = {texto: string; inicio: number; fin: number; linea: number; enfasis: boolean; q: string};
export type Datos = {duracion: number; lineas: {id: string; q: string; inicio: number; fin: number; texto: string}[]; palabras: Palabra[]; bocaW: number[]; bocaT: number[]};
export type Cuadro = {e: Escena; /** lo que va encima, ya en la pantalla */ sobre?: (x: CanvasRenderingContext2D) => void; /** destellos: tapan hasta los subtítulos */ encima?: (x: CanvasRenderingContext2D) => void; /** segundos que dura abierto el obturador */ abre?: number};

export class Tiempos {
	constructor(public d: Datos) {}
	linea(id: string) {
		const l = this.d.lineas.find((q) => q.id === id);
		if (!l) throw new Error('no existe la línea ' + id);
		return l;
	}
	ini = (id: string) => this.linea(id).inicio;
	fin = (id: string) => this.linea(id).fin;
	/** las palabras de una línea que empiezan así (sin signos ni acentos); si no se dice cuál, todas */
	pals(id: string, que = ''): Palabra[] {
		const i = this.d.lineas.indexOf(this.linea(id));
		const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
		return this.d.palabras.filter((p) => p.linea === i && n(p.texto).startsWith(n(que)));
	}
	/** cuándo empieza una palabra */
	pal(id: string, que: string, cual = 0) {
		const p = this.pals(id, que)[cual];
		if (!p) throw new Error(`no se dice «${que}» en ${id}`);
		return p.inicio;
	}
	palFin(id: string, que: string, cual = 0) {
		return this.pals(id, que)[cual].fin;
	}
	boca(q: 'W' | 'T', t: number) {
		const b = q === 'W' ? this.d.bocaW : this.d.bocaT;
		const f = clamp(t * 30, 0, b.length - 1.001);
		const i = Math.floor(f);
		return b[i] + (b[i + 1] - b[i]) * (f - i);
	}
}

type Clave = [number, V3, V3, number, number?];
/** cámara que viaja sin frenarse en cada parada: [segundo, dónde está, a dónde mira, ángulo, ladeo] */
export function viaja(t: number, ks: Clave[]): Ojo {
	const n = ks.length;
	const v = (i: number) => {
		const k = ks[i];
		return [...k[1], ...k[2], k[3], k[4] ?? 0];
	};
	const arma = (q: number[]): Ojo => ({de: [q[0], q[1], q[2]], a: [q[3], q[4], q[5]], fov: q[6], giro: q[7]});
	if (n === 1 || t <= ks[0][0]) return arma(v(0));
	if (t >= ks[n - 1][0]) return arma(v(n - 1));
	let i = 0;
	while (ks[i + 1][0] < t) i++;
	const [t0, t1] = [ks[i][0], ks[i + 1][0]];
	const h = t1 - t0;
	const u = (t - t0) / h;
	const [a, b] = [v(i), v(i + 1)];
	const m = (j: number, k: number) => {
		if (j === 0 || j === n - 1) return 0;
		const [p, q, r] = [v(j - 1)[k], v(j)[k], v(j + 1)[k]];
		const [d0, d1] = [(q - p) / (ks[j][0] - ks[j - 1][0]), (r - q) / (ks[j + 1][0] - ks[j][0])];
		// si cambia de dirección se frena ahí; así nunca se pasa de la marca
		return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
	};
	const [u2, u3] = [u * u, u * u * u];
	return arma(a.map((_, k) => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * m(i, k) + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * m(i + 1, k)));
}
/** cámara en mano más sacudidas: golpes [segundo, metros] */
export function pulso(o: Ojo, t: number, f = 1, golpes: [number, number, number?][] = []): Ojo {
	let [x, y, z] = [tiembla(t, 0.9, 21) * 0.012 * f, tiembla(t, 0.8, 22) * 0.012 * f, tiembla(t, 0.7, 23) * 0.003 * f];
	for (const [t0, g, d] of golpes) {
		if (t < t0) continue;
		const a = g * Math.exp(-(t - t0) / (d ?? 0.13));
		if (a < 1e-4) continue;
		x += a * tiembla(t, 24, 31);
		y += a * tiembla(t, 24, 32);
		z += a * 0.35 * tiembla(t, 20, 33);
	}
	return {...o, a: [o.a[0] + x * 1.6, o.a[1], o.a[2] + y * 1.6], de: [o.de[0] + x, o.de[1], o.de[2] + y], giro: (o.giro ?? 0) + z};
}
export const lleva = (t: number, a: number, b: number) => suave((t - a) / Math.max(1e-6, b - a));
/** arranca suave y sale disparado */
export const acelera = (u: number, n = 2) => clamp(u) ** n;
export const frena = (u: number, n = 2) => 1 - (1 - clamp(u)) ** n;
export const v3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
