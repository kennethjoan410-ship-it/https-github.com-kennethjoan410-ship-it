import {clamp} from '../../cine/pincel';
import type {Palabra} from '../../cine/letras';

/* Segundos importantes del Caso 4, sacados de los tiempos de la voz. */

export type Tiempos = {
	duracion: number;
	lineas: {id: string; q: string; inicio: number; fin: number; texto: string}[];
	palabras: Palabra[];
	bocaI: number[];
	bocaM: number[];
	bocaA: number[];
	bocaD: number[];
};
export const FPS = 30;
/** cuánto antes del final se ve otra vez el principio */
export const VUELVE = 0.24;

export function sacarEventos(T: Tiempos) {
	const L = Object.fromEntries(T.lineas.map((l, i) => [l.id, {...l, ps: T.palabras.filter((p) => p.linea === i)}]));
	/** segundo en que empieza la palabra n de una línea */
	const w = (id: string, n = 0) => L[id].ps[n].inicio;
	const ini = (id: string) => L[id].inicio;
	return {
		fin: T.duracion,
		// 1 el grito
		robaron: w('robaron', 1), copa: w('robaron', 3), mundo: w('robaron', 5),
		// 2 la calle y el cartel
		c2: ini('caso') - 0.03, anio: w('caso', 1), falta: w('caso', 2), mundial: w('caso', 6), laCopa: w('caso', 9), desaparece: w('caso', 10),
		// 3 Memo, y 4 el título
		c3: ini('yo') - 0.05, porque: w('yo', 2), mi: w('yo', 6), c4: ini('fue') - 0.06, fue: w('fue', 0), memo: w('fue', 1),
		// 5 las estampillas
		c5: ini('pista1') - 0.03, estampillas: w('pista1', 5), tres: w('pista1', 8), millones: w('pista1', 9), noToco: w('pista1', 11), una: w('pista1', 14),
		// 6 el vigilante
		c6: ini('falla') - 0.05, fallo: w('falla', 3), solo: w('falla', 4), laCopa2: w('falla', 8),
		// 7 la carta
		c7: ini('pista2') - 0.04, llega: w('pista2', 2), carta: w('pista2', 4), piden: w('pista2', 5), quince: w('pista2', 6), libras: w('pista2', 8), devolver: w('pista2', 10),
		// 8 el de la carta, 9 el tablero
		c8: ini('cae') - 0.04, pero: w('cae', 5), no: w('cae', 7), c9: ini('sospechas') - 0.04, quien: w('sospechas', 3),
		// 10 el perrito, 11 el dueño
		c10: ini('perrito') - 0.04, perrito: w('perrito', 3), pasear: w('perrito', 7), huele: w('perrito', 9), paquete: w('perrito', 11), c11: ini('encontre') - 0.05, copa2: w('encontre', 2),
		// 12 y 13 el primer sospechoso
		c12: ini('primero') - 0.05, duenoP: w('primero', 5), c13: ini('dueno') - 0.05, siYo: w('dueno', 1),
		// 14 el premio
		c14: ini('pickles') - 0.05, medalla: w('pickles', 4), comida: w('pickles', 6), gratis: w('pickles', 7), anio2: w('pickles', 10),
		// 15 el caso abierto
		c15: ini('abierto') - 0.05, nunca: w('abierto', 3), caso: w('abierto', 5), c15b: w('abierto', 5) - 0.07, abierto: w('abierto', 6),
		// 16 Río
		c16: ini('otra') - 0.04, robaron2: w('otra', 4), otra: w('otra', 5), vez: w('otra', 6),
		// 17 a 21 la taza
		c17: ini('ven') - 0.05, yo: w('ven', 1), c18: ini('taza') - 0.05, taza: w('taza', 3), c18b: w('taza', 1) + 0.12, oro: w('taza', 5),
		c19: ini('cafe') - 0.05, es: w('cafe', 0), cafe: w('cafe', 3), c20: ini('eh') - 0.05, suscri: w('eh', 1),
		c21: ini('final') - 0.05, quedas: w('final', 2), sospechoso: w('final', 4),
	};
}
export type Ev = ReturnType<typeof sacarEventos>;
/** qué tan abierta va la boca de cada quien en el segundo t, un poco suavizada */
export function bocas(T: Tiempos) {
	const de = (a: number[]) => (t: number) => {
		const f = t * FPS;
		const v = (i: number) => a[clamp(Math.round(i), 0, a.length - 1)] ?? 0;
		return clamp(0.25 * v(f - 1) + 0.5 * v(f) + 0.25 * v(f + 1));
	};
	return {I: de(T.bocaI), M: de(T.bocaM), A: de(T.bocaA), D: de(T.bocaD)};
}
