import type {Tiempos} from '../banco/eventos';
import {easeInOutSine, lerp, prog} from '../util';

/* Momentos del caso 1, sacados de la voz: cada cosa pasa justo cuando se dice. */

export type {Tiempos};
export type Reaccion = {q: string; inicio: number; fin: number};

export function sacarEventos(T: Tiempos) {
	const n = (id: string) => T.lineas.findIndex((l) => l.id === id);
	const L = (id: string) => T.lineas[n(id)];
	/** cuándo empieza la palabra k de una frase */
	const w = (id: string, k: number) => T.palabras.filter((p) => p.linea === n(id))[k].inicio;
	const e = {
		fin: T.duracion,
		// 1. el grito
		grito: L('grito').inicio,
		mis: w('grito', 1),
		joyas: w('grito', 2),
		// 2. el caso
		c2: L('caso').inicio - 0.03,
		ano: w('caso', 1),
		setenta: w('caso', 2),
		c2b: w('caso', 2) - 0.05,
		joyas75: w('caso', 5),
		c2c: w('caso', 6) - 0.03,
		sin: w('caso', 9),
		rostro: w('caso', 10),
		yo: L('yo').inicio,
		ven: w('yo', 4),
		ami: w('yo', 6),
		// 3. título
		c3: L('fue').inicio - 0.05,
		memo: w('fue', 1),
		// 4. pista uno
		c4: L('pista1').inicio - 0.05,
		vidrio: w('pista1', 3),
		roto: w('pista1', 4),
		cerillos: w('pista1', 6),
		quemados: w('pista1', 7),
		c4b: w('pista1', 8) - 0.05,
		traia: w('pista1', 10),
		propia: w('pista1', 12),
		luz: w('pista1', 13),
		// 5. pista dos
		c5: L('pista2').inicio - 0.05,
		huella: w('pista2', 3),
		zapato: w('pista2', 5),
		c5b: w('pista2', 6) - 0.05,
		prueban: w('pista2', 8),
		todo: w('pista2', 10),
		palacio: w('pista2', 12),
		// 6. no le queda
		c6: L('queda').inicio - 0.05,
		queda: w('queda', 2),
		soy: w('queda', 3),
		inocente: w('queda', 4),
		// 7. Natalia
		c7: L('llave').inicio - 0.05,
		unica: w('llave', 3),
		llave: w('llave', 4),
		yoNo: w('llave', 5),
		fuiN: w('llave', 8),
		dicen: L('esposo').inicio,
		su: w('esposo', 3),
		esposo: w('esposo', 4),
		// 8. el príncipe
		c8: L('principe').inicio - 0.08,
		yoP: L('principe').inicio,
		tenia: L('deudas').inicio,
		deudas: w('deudas', 1),
		pero: w('deudas', 2),
		pudo: w('deudas', 4),
		probarlo: w('deudas', 5),
		// 9. la fila
		c9: L('sospechas').inicio - 0.07,
		tu: w('sospechas', 1),
		quien: w('sospechas', 3),
		sospechas: w('sospechas', 4),
		// 10. el viaje
		c10: L('nueva').inicio - 0.12,
		despues: w('nueva', 3),
		en: w('nueva', 4),
		york: w('nueva', 6),
		// 11. el vecino
		c11: L('psst').inicio - 0.06,
		psst: L('psst').inicio,
		novia: w('psst', 2),
		vecino: w('psst', 4),
		enseno: w('psst', 6),
		diamantes: w('psst', 7),
		// 12. el paraguas
		c12: L('paraguas').inicio - 0.06,
		escondia: w('paraguas', 1),
		enUn: w('paraguas', 2),
		paraguas: w('paraguas', 4),
		hueco: w('paraguas', 5),
		// 13. el culpable
		c13: L('polari').inicio - 0.06,
		polari: w('polari', 1),
		c13b: w('polari', 2) - 0.05,
		escalera: w('polari', 4),
		cuidar: w('polari', 6),
		brinco: w('polari', 8),
		muro: w('polari', 10),
		// 14. la novia
		c14: L('novia').inicio - 0.06,
		pelear: w('novia', 2),
		novia2: w('novia', 5),
		// 15. cerrado
		c15: L('quince').inicio - 0.05,
		anos: w('quince', 1),
		carcel: w('quince', 3),
		caso: w('quince', 4),
		cerrado: w('quince', 5),
		// 16. la corona
		c16: L('ven').inicio - 0.06,
		yoNo2: w('ven', 1),
		fui2: w('ven', 3),
		memo2: L('corona').inicio,
		yEsa: w('corona', 1),
		corona: w('corona', 3),
		eh: L('eh').inicio,
		suscribanse: w('eh', 1),
		// 17. la amenaza
		c17: L('final').inicio - 0.05,
		oQuedas: w('final', 1),
		sospechoso: w('final', 4),
		// 18. otra vez el grito
		c18: L('mi').inicio - 0.05,
		mi: L('mi').inicio,
		coronaP: w('mi', 1),
	};
	return e;
}
export type Ev = ReturnType<typeof sacarEventos>;

/* ---- lo que se ve y también suena: de aquí toman la hora el dibujo y la mezcla */

/** en qué segundo se va cada una de las quince joyas del armario */
export const seVan = (E: Ev) => [7, 2, 11, 5, 13, 0, 8, 4, 10, 14, 1, 6, 12, 3, 9].map((_, i, v) => E.setenta + 0.06 + v.indexOf(i) * 0.098);
/** pisadas a la máquina de niebla */
export const PISADAS = (E: Ev) => [E.ano + 0.62, E.ano + 0.92, E.ano + 1.2];
/** quién está en la banca del salón y en qué lugar */
export const BANCADOS = {cocinera: -3.62, guardia: -2.74, natalia: -1.9, ganso: -1.16, principe: -0.36, princesa: 0.56, memo: 1.62};
/** x del Inspector sobre su banquito con ruedas */
export const pruebaEn = (t: number, E: Ev) => lerp(-5.15, 0.14, easeInOutSine(prog(t, E.c5b - 0.12, E.c6 + 0.06)));
/** cuándo pasa el papel de la huella frente a cada quien */
export const pasaEn = (E: Ev) =>
	Object.values(BANCADOS).map((x) => {
		for (let t = E.c5b - 0.1; t < E.c7; t += 1 / 60) if (pruebaEn(t, E) + 1.46 > x) return t;
		return E.c6;
	});
/** cuándo se prende la luz de cada sospechoso */
export const PRENDE = (E: Ev) => [E.quien - 0.06, E.sospechas - 0.04, E.sospechas + 0.24, E.sospechas + 0.52];
/** cuánto lleva recorrido el barquito (0 a 1) */
export const barcoEn = (t: number, E: Ev) => easeInOutSine(prog(t, E.c10 - 0.35, E.york + 0.12));
