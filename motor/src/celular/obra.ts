import {bloques, COLOR, subtitulos} from '../cine/letras';
import type {X} from '../cine/pincel';
import {Plato} from '../plato/plato';
import {placa} from '../plato/suelo';
import {type Cuadro, type Datos, Tiempos} from './base';
import {desliza} from './desliz';
import {bocina, chip, inclina, oro, pobre, saltos, veOro} from './ciudad';
import {caida, orilla} from './orilla';
import {azotea, lente, onda, otro} from './salida';

/* «No deslices»: Wilfi está colgado adentro de tu celular. La historia completa, cuadro por cuadro. */

COLOR.W = '#ffc27a';
COLOR.T = '#8fe6ff';
let P: Plato;
export async function prepara(dir: string, muestras = 4) {
	P = new Plato(1080, 1920, muestras);
	await P.carga(dir);
	P.pintaPiso(placa());
}
let T: Tiempos | null = null;
type Toma = {n: string; a: number; b: number; fn: (t: number) => Cuadro; espejo?: Cuadro['e']};
let tomas: Toma[] = [];
let subs: ReturnType<typeof bloques> = [];
/** en qué segundo empieza cada parte: todo sale de los tiempos de la voz */
export function partes(k: Tiempos, D: any): Toma[] {
	const g = k.ini('grito');
	const imp = k.ini('bocina') - 0.14;
	const ch = saltos(k).fin;
	const or = k.ini('oro') - 0.26;
	const re = k.pals('oro')[3].inicio - 0.14;
	const po = k.fin('oro') + 0.12;
	const inc = k.ini('inclina') - 0.36;
	const len = k.fin('inclina') + 0.1;
	const az = k.ini('salir') - 0.26;
	const on = k.fin('salir') + 0.5;
	const ot = k.ini('otro') - 0.3;
	const l: [string, number, (t: number, a: number, b: number) => Cuadro][] = [
		['orilla', 0, (t) => orilla(t, k, D)], ['caida', g + 0.2, (t) => caida(t, k, D, g + 0.1, imp)], ['bocina', imp, (t) => bocina(t, k, D)], ['chip', ch, (t, a) => chip(t, k, D, a)],
		['veOro', or, (t, a, b) => veOro(t, k, D, a, b)], ['oro', re, (t, a, b) => oro(t, k, D, a, b)], ['pobre', po, (t, a) => pobre(t, k, D, a)], ['inclina', inc, (t, a, b) => inclina(t, k, D, a, b)],
		['lente', len, (t, a, b) => lente(t, k, a, b)], ['azotea', az, (t, a, b) => azotea(t, k, D, a, b)], ['onda', on, (t, a, b) => onda(t, D, a, b)], ['otro', ot, (t, a) => otro(t, k, D, a)],
	];
	return l.map(([n, a, fn], i) => {
		const b = l[i + 1]?.[1] ?? k.d.duracion + 1;
		return {n, a, b, fn: (t) => fn(t, a, b)};
	});
}
function arma(d: Datos) {
	T = new Tiempos(d);
	tomas = partes(T, P.datos);
	// los cuatro «no» del acercamiento salen gritados, no como subtítulo
	const nos = new Set(T.pals('ex', 'no').slice(1).map((p) => p.inicio));
	subs = bloques(d.palabras.filter((p) => !nos.has(p.inicio)) as never, [...tomas.map((q) => q.a), Math.min(...nos) - 0.14].sort((a, b) => a - b));
}
export function pinta(x: X, t: number, d: Datos) {
	if (!T || T.d !== d) arma(d);
	const q = tomas.find((k) => t >= k.a && t < k.b) ?? tomas[tomas.length - 1];
	// el fondo se barre según lo que se mueve la cámara mientras el obturador está abierto; el dibujo queda nítido
	q.espejo ??= q.fn(q.a + 1e-3).e;
	const hacia = q.fn(Math.min(t + (q.fn(t).abre ?? 0.018), q.b - 1e-4)).e.ojo;
	const c = q.fn(t);
	P.pinta({...c.e, hacia, espejo: q.espejo});
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.drawImage(P.c, 0, 0);
	c.sobre?.(x);
	subtitulos(x, t, subs, 1520);
	c.encima?.(x);
	desliza(x, t, T!);
}
