import type {Tiempos} from '../../banco/eventos';
import {easeInOutSine, lerp, prog} from '../../util';

/* Momentos del caso 2, sacados de la voz: cada cosa pasa justo cuando se dice. */

export type {Tiempos};

export function sacarEventos(T: Tiempos) {
	const n = (id: string) => T.lineas.findIndex((l) => l.id === id);
	const L = (id: string) => T.lineas[n(id)];
	/** cuándo empieza la palabra k de una frase */
	const w = (id: string, k: number) => T.palabras.filter((p) => p.linea === n(id))[k].inicio;
	const foto = w('fotos', 1) - 0.08;
	return {
		fin: T.duracion,
		// 1. el grito
		mona: w('noesta', 1),
		no: w('noesta', 3),
		// 2. el guardia y su sueño
		c2: L('fotos').inicio - 0.04,
		tranquilo: L('fotos').inicio,
		foto,
		tomando: w('fotos', 3),
		fotos: w('fotos', 4),
		// 3. París y el día que nadie se dio cuenta
		c3: L('caso').inicio - 0.05,
		paris: L('caso').inicio,
		ano: w('caso', 1),
		c3b: w('caso', 2) - 0.14,
		museo: w('caso', 3),
		tardo: w('caso', 4),
		mas: w('caso', 5),
		dia: w('caso', 8),
		cuenta: w('caso', 11),
		robo: w('caso', 13),
		// 4. ¿por qué me ven a mí?
		c4: L('yo').inicio - 0.05,
		ven: w('yo', 4),
		ami: w('yo', 6),
		// 5. título
		c5: L('fue').inicio - 0.05,
		memo: w('fue', 1),
		// 6. pista uno
		c6: L('pista1').inicio - 0.05,
		vidrio: w('pista1', 3),
		tirado: w('pista1', 4),
		escalera: w('pista1', 7),
		conUna: w('pista1', 8),
		huella: w('pista1', 10),
		// 7. pista dos
		c7: L('pista2').inicio - 0.05,
		puerta: w('pista2', 3),
		cerrada: w('pista2', 4),
		yUn: w('pista2', 5),
		plomero: w('pista2', 7),
		abrio: w('pista2', 10),
		// 8. pensé que trabajaba aquí
		c8: L('plomero').inicio - 0.04,
		trabajaba: w('plomero', 2),
		aqui: w('plomero', 3),
		// 9. el sospechoso famoso
		c9: L('famoso').inicio - 0.05,
		famoso: w('famoso', 2),
		pablo: w('famoso', 3),
		picasso: w('famoso', 4),
		// 10. solo pinto
		c10: L('picasso').inicio - 0.05,
		si: w('picasso', 1),
		solo: w('picasso', 3),
		pinto: w('picasso', 4),
		// 11. inocente
		c11: L('inocente').inicio - 0.05,
		interrogaron: w('inocente', 1),
		yEra: w('inocente', 2),
		inocente: w('inocente', 4),
		// 12. ¿de quién sospechas?
		c12: L('sospechas').inicio - 0.05,
		tu: w('sospechas', 1),
		quien: w('sospechas', 3),
		sospechas: w('sospechas', 4),
		// 13. el tren y la venta
		c13: L('italia').inicio - 0.05,
		anos2: w('italia', 1),
		despues: w('italia', 2),
		italia: w('italia', 4),
		c13b: w('italia', 5) - 0.06,
		hombre: w('italia', 6),
		vender: w('italia', 8),
		cuadro: w('italia', 10),
		// 14. el culpable
		c14: L('peruggia').inicio - 0.05,
		peruggia: w('peruggia', 1),
		c14b: w('peruggia', 2) - 0.06,
		ayudo: w('peruggia', 3),
		vidrio2: w('peruggia', 7),
		protegia: w('peruggia', 10),
		// 15. a su casa
		c15: L('casa').inicio - 0.05,
		lleve: w('casa', 3),
		casa: w('casa', 6),
		// 16. el baúl
		c16: L('baul').inicio - 0.05,
		interrogo: w('baul', 3),
		dos: w('baul', 4),
		veces: w('baul', 5),
		yLa: w('baul', 6),
		tenia: w('baul', 8),
		baul: w('baul', 11),
		// 17. cerrado
		c17: L('cerrado').inicio - 0.05,
		cerrado: w('cerrado', 1),
		// 18. yo no fui
		c18: L('ven').inicio - 0.05,
		yoNo: w('ven', 1),
		noFui: w('ven', 2),
		// 19. la camisa
		c19: L('camisa').inicio - 0.05,
		llevas: w('camisa', 2),
		camisa: w('camisa', 5),
		// 20. suscríbanse
		eh: L('eh').inicio,
		sus1: w('eh', 1),
		sus2: w('eh', 2),
		// 21. la amenaza
		c21: L('final').inicio - 0.05,
		oQuedas: w('final', 1),
		sospechoso: w('final', 4),
	};
}
export type Ev = ReturnType<typeof sacarEventos>;

/* ---- lo que se ve y también suena: de aquí toman la hora el dibujo y la mezcla */

/** los tres disparos del flash en el sueño del guardia */
export const FLASHES = (E: Ev) => [E.tomando - 0.1, E.fotos, E.fotos + 0.4];
/** hora del museo: cuántos días han pasado (arranca al mediodía) */
export const horaEn = (t: number, E: Ev) => 1.08 * easeInOutSine(prog(t, E.tardo - 0.1, E.cuenta - 0.16));
/** x de cada quien que cruza la sala mientras pasa el tiempo */
export const LADRON = (E: Ev) => [E.c3b + 0.02, E.c3b + 0.82] as const;
export const LIMPIA = (E: Ev) => [E.mas - 0.1, E.dia + 0.42] as const;
/** el vidrio baja brincando por los escalones: cuándo pega en cada uno */
export const SALTOS = (E: Ev) => [E.vidrio - 0.2, E.vidrio + 0.16, E.tirado, E.tirado + 0.37];
/** jalones a la puerta trabada, y cuándo se queda con la perilla en la mano */
export const JALA = (E: Ev) => [E.c7 + 0.26, E.c7 + 0.58, E.puerta - 0.02];
export const TRUENA = (E: Ev) => E.cerrada + 0.08;
/** cuándo se prende la luz de cada sospechoso */
export const PRENDE = (E: Ev) => [E.quien - 0.08, E.sospechas - 0.06, E.sospechas + 0.18, E.sospechas + 0.42];
/** cuándo se asoma ella por la tapa del baúl mientras el policía pregunta */
export const ASOMA = (E: Ev) => [E.interrogo - 0.12, E.veces - 0.02];
/** el tren avanza y al final frena en Florencia */
export const trenEn = (t: number, E: Ev) => {
	const f = prog(t, E.c13, E.c13b);
	return lerp(0, 1.55, f - 0.18 * f * f);
};
