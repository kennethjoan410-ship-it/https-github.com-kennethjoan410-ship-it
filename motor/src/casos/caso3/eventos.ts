import type {Tiempos} from '../../banco/eventos';
import {easeInOutSine, prog} from '../../util';

/* Momentos del caso 3, sacados de la voz: cada cosa pasa justo cuando se dice. */

export type {Tiempos};

export function sacarEventos(T: Tiempos) {
	const n = (id: string) => T.lineas.findIndex((l) => l.id === id);
	const L = (id: string) => T.lineas[n(id)];
	/** cuándo empieza la palabra k de una frase */
	const w = (id: string, k: number) => T.palabras.filter((p) => p.linea === n(id))[k].inicio;
	return {
		fin: T.duracion,
		// 1. el grito
		este: w('feo', 0),
		falso: w('feo', 3),
		yEsta: w('feo', 4),
		feisimo: w('feo', 6),
		// 2. Nueva York, la ventana misteriosa y el billete que se estampa
		c2: L('caso').inicio - 0.05,
		york: w('caso', 1),
		ano: w('caso', 2),
		c2b: w('caso', 3) - 0.05,
		imprime: w('caso', 4),
		falsos: w('caso', 6),
		un: w('caso', 8),
		dolar: w('caso', 9),
		// 3. Memo y su helado
		c3: L('yo').inicio - 0.05,
		ven: w('yo', 4),
		ami: w('yo', 6),
		// 4. título
		c4: L('fue').inicio - 0.05,
		memo: w('fue', 1),
		// 5. pista uno: papel corriente
		c5: L('pista1').inicio - 0.05,
		papel: w('pista1', 2),
		corriente: w('pista1', 3),
		// 6. pista dos: WAHSINGTON
		c6: L('pista2').inicio - 0.05,
		escribio: w('pista2', 2),
		mal: w('pista2', 3),
		washington: w('pista2', 4),
		// 7. pista tres: una tienda distinta cada vez
		c7: L('pista3').inicio - 0.05,
		nunca: w('pista3', 2),
		dos: w('pista3', 4),
		misma: w('pista3', 8),
		tienda: w('pista3', 9),
		// 8. diez años
		c8: L('diez').inicio - 0.05,
		servicio: w('diez', 1),
		busco: w('diez', 4),
		diez: w('diez', 5),
		anos: w('diez', 6),
		// 9. la pregunta
		c9: L('sospechas').inicio - 0.05,
		tu: w('sospechas', 1),
		quien: w('sospechas', 3),
		sospechas: w('sospechas', 4),
		// 10. los niños
		c10: L('ninos').inicio - 0.05,
		ninos: w('ninos', 3),
		hallan: w('ninos', 4),
		billetes: w('ninos', 6),
		// 11. póker
		c11: L('poker').inicio - 0.05,
		jugando: w('poker', 1),
		poker: w('poker', 2),
		// 12. el abuelito
		c12: L('abuelito').inicio - 0.05,
		era: w('abuelito', 0),
		abuelito: w('abuelito', 2),
		deMas: w('abuelito', 3),
		setenta: w('abuelito', 6),
		// 13. solo uno
		c13: L('uno').inicio - 0.05,
		daba: w('uno', 1),
		uno: w('uno', 2),
		asi: w('uno', 3),
		perdia: w('uno', 5),
		unDolar: w('uno', 8),
		// 14. la multa
		c14: L('multa').inicio - 0.05,
		ano1: w('multa', 3),
		dia: w('multa', 6),
		yUna: w('multa', 7),
		multa: w('multa', 9),
		multaUn: w('multa', 11),
		multaDolar: w('multa', 12),
		// 15. el pago
		c15: L('pago').inicio - 0.05,
		pago: w('pago', 2),
		conUno: w('pago', 3),
		estos: w('pago', 6),
		// 16. la película
		c16: L('pelicula').inicio - 0.05,
		pelicula: w('pelicula', 3),
		caso: w('pelicula', 6),
		gano: w('pelicula', 7),
		mas: w('pelicula', 8),
		susBilletes: w('pelicula', 11),
		// 17. caso cerrado
		c17: L('cerrado').inicio - 0.05,
		cerrado: w('cerrado', 1),
		// 18. yo no fui
		c18: L('ven').inicio - 0.05,
		yoNo: w('ven', 1),
		// 19. el helado
		c19: L('helado').inicio - 0.05,
		conQue: w('helado', 1),
		pagaste: w('helado', 3),
		helado: w('helado', 5),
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

/** el billete pega contra el mostrador */
export const AZOTA = (E: Ev) => E.este + 0.06;
/** el sello de FALSO le cae encima */
export const SELLA = (E: Ev) => E.falso + 0.02;
/** el taxi pasa frente a la cámara; la tapa de la alcantarilla se cae del sombrero */
export const TAXI = (E: Ev) => [E.c2 - 0.04, E.c2 + 0.56] as const;
export const SUBE = (E: Ev) => E.c2 + 0.34;
export const TAPA = (E: Ev) => E.ano + 1.0;
/** la imprenta escupe billetes */
export const ESCUPE = (E: Ev) => [E.imprime - 0.02, E.imprime + 0.36, E.falsos - 0.06, E.falsos + 0.32];
/** el billete se estampa contra la pantalla */
export const PLAF = (E: Ev) => E.un - 0.02;
/** la bola de helado se cae y pega en el piso */
export const CAE = (E: Ev) => [E.ami - 0.02, E.ami + 0.34] as const;
/** el avioncito: cuándo se dobla y cuándo le pega en la nariz */
export const AVION = (E: Ev) => [E.papel + 0.04, E.corriente + 0.42] as const;
/** las letras: se ponen rojas y luego brincan a su lugar */
export const LETRAS = (E: Ev) => [E.mal - 0.02, E.washington + 0.06] as const;
/** en qué momento paga en cada tienda, y el porrazo del Inspector contra el farol */
export const COMPRAS = (E: Ev) => [E.nunca - 0.34, E.dos - 0.1, E.misma - 0.5, E.tienda - 0.16];
export const TONG = (E: Ev) => E.tienda + 0.12;
/** años que han pasado en la oficina, de 0 a 10 */
export const CORRE = (E: Ev) => [E.busco + 0.3, E.anos + 0.26] as const;
export const aniosEn = (t: number, E: Ev) => 10 * easeInOutSine(prog(t, ...CORRE(E)));
/** cuándo se prende la luz de cada sospechoso */
export const PRENDE = (E: Ev) => [E.quien - 0.08, E.sospechas - 0.06, E.sospechas + 0.18, E.sospechas + 0.42];
/** los niños escarban, hallan los billetes y todos brincan */
export const ESCARBA = (E: Ev) => [E.ninos + 0.16, E.ninos + 0.42, E.ninos + 0.66];
export const HALLAN = (E: Ev) => E.hallan + 0.06;
/** el agente se asoma por la barda */
export const ASOMA = (E: Ev) => E.poker - 0.06;
/** toca la puerta, y la puerta se abre */
export const TOCA = (E: Ev) => [E.c12 + 0.08, E.c12 + 0.24];
export const ABRE = (E: Ev) => E.abuelito - 0.2;
/** da un billete, suena la caja; luego sale la aureola */
export const CLIN = (E: Ev) => E.uno + 0.06;
export const AUREOLA = (E: Ev) => E.asi + 0.1;
/** golpes del mazo */
export const MAZO = (E: Ev) => [E.ano1 - 0.02, E.dia - 0.02, E.multaUn - 0.02];
/** saca el billete feo; se le caen los lentes al juez y se desmaya el agente */
export const SACA = (E: Ev) => E.conUno - 0.06;
export const DESMAYO = (E: Ev) => [E.estos + 0.1, E.estos + 0.46] as const;
/** fotógrafos en el estreno, y la balanza que se vence */
export const FLASHES = (E: Ev) => [E.c16 + 0.2, E.c16 + 0.62, E.c16 + 1.06, E.c16 + 1.48];
export const GANA = (E: Ev) => E.mas - 0.02;
/** tijerazo a la barba y sello del caso */
export const TIJERA = (E: Ev) => E.c17 + 0.12;
/** el heladero enseña con qué le pagaron */
export const ENSENA = (E: Ev) => E.pagaste + 0.16;
