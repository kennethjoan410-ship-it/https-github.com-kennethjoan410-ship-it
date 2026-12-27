import type {Palabra} from '../../cine/letras';
import {clamp} from '../../cine/pincel';

/* Segundos importantes del hackeo, sacados de los tiempos de la voz. */

export type Tiempos = {
	duracion: number;
	lineas: {id: string; q: string; inicio: number; fin: number; texto: string}[];
	palabras: Palabra[];
	bocaT: number[];
	bocaI: number[];
	bocaM: number[];
};
export const FPS = 30;

export function sacarEventos(T: Tiempos) {
	const L = Object.fromEntries(T.lineas.map((l, i) => [l.id, {...l, ps: T.palabras.filter((p) => p.linea === i)}]));
	/** segundo en que empieza la palabra n de una frase */
	const w = (id: string, n = 0) => L[id].ps[n].inicio;
	const z = (id: string, n = 0) => L[id].ps[n].fin;
	const ini = (id: string) => L[id].inicio;
	const sale = (id: string) => L[id].fin;
	return {
		fin: T.duracion,
		// 1 y 2: el grito y los mil millones
		descompuse: w('hack', 3), me: w('hack', 4), hack: w('hack', 5), para: w('mil', 0), robarse: w('mil', 1), mil: w('mil', 3), millones: w('mil', 4), finMil: sale('mil'),
		// 3 Memo, 4 el título
		c3: ini('porque') - 0.05, porque: w('porque', 1), mi: w('porque', 6), c4: ini('fue') - 0.05, fue: w('fue', 0), memo: w('fue', 1),
		// 5 cómo la callaron
		c5: ini('callaron') - 0.05, imprimo: w('callaron', 1), pago: w('callaron', 3), banco: w('callaron', 6), por: w('callaron', 7), callaron: w('callaron', 10), finCallaron: sale('callaron'),
		// 6 el correo
		c6: ini('pista1') - 0.05, uno: w('pista1', 1), todo: w('correo', 0), unCorreo: w('correo', 4), busco: w('correo', 5), aqui: w('correo', 7), cv: w('correo', 10), alguien: w('correo', 11), abrio: w('correo', 13), adentro: w('correo', 15), virus: w('correo', 18), finVirus: sale('correo'),
		// 7 un año escondidos
		c7: ini('pista2') - 0.05, dos: w('pista2', 1), escondieron: w('ano', 1), un: w('ano', 2), ano: w('ano', 3), entero: w('ano', 4), yYo: w('ano', 5), cuenta: w('ano', 8), finAno: sale('ano'),
		// 8 los treinta y cinco pagos
		c8: ini('pista3') - 0.05, tres: w('pista3', 1), jueves: w('jueves', 1), noche: w('jueves', 4), mandan: w('jueves', 5), n35: w('jueves', 6), pagos: w('jueves', 7), finPagos: sale('jueves'),
		// 9 todo cerrado
		c9: ini('cerrado') - 0.05, viernes: w('cerrado', 1), cerrado1: w('cerrado', 4), sabado: w('cerrado', 6), cerrado2: w('cerrado', 7), york: w('cerrado', 10), lunes: w('cerrado', 13), feriado: w('cerrado', 14), filipinas: w('cerrado', 16), nadie: w('cerrado', 17), finNadie: sale('cerrado'),
		// 10 la calle Júpiter
		c10: ini('jupiter') - 0.05, calle: w('jupiter', 6), jupiter: w('jupiter', 7), asi: w('jupiter', 9), barco: w('jupiter', 13), prohibido: w('jupiter', 14), alarma: w('jupiter', 15), finAlarma: sale('jupiter'),
		// 11 Memo no sabe nadar
		c11: ini('nadar') - 0.05, nadar: w('nadar', 3), finNadar: sale('nadar'),
		// 12 la palabra mal escrita
		c12: ini('fundacion') - 0.05, otro: w('fundacion', 2), escribieron: w('fundacion', 4), mal: w('fundacion', 5), fundacion: w('fundacion', 6), devuelto: w('fundacion', 7), finDevuelto: sale('fundacion'),
		// 13 lo que sí volaron
		c13: ini('volaron') - 0.05, volaron: w('volaron', 2), ochenta: w('volaron', 3), finVolaron: sale('volaron'),
		// 14 lo que dice cada quien
		c14: ini('fbi') - 0.05, fbi: w('fbi', 1), corea: w('fbi', 4), norte: w('fbi', 6), ellos: w('fbi', 8), niegan: w('fbi', 10), finFbi: sale('fbi'),
		// 15 el sello
		c15: ini('abierto') - 0.05, caso: w('abierto', 0), abierto: w('abierto', 1), finAbierto: sale('abierto'),
		// 16 a 20 la contraseña de Memo
		c16: ini('ven') - 0.05, yo: w('ven', 1), fui: w('ven', 3), c17: ini('clave') - 0.05, cual: w('clave', 1), clave: w('clave', 4), finClave: z('clave', 4),
		c18: ini('cuenta') - 0.05, n1: w('cuenta', 0), n2: w('cuenta', 1), n3: w('cuenta', 2), n4: w('cuenta', 3), finCuenta: sale('cuenta'),
		c19: ini('ay') - 0.05, ay: w('ay', 0), finAy: sale('ay'), c20: ini('eh') - 0.05, suscri: w('eh', 1), finEh: sale('eh'),
	};
}
export type Ev = ReturnType<typeof sacarEventos>;
/** lo que suena además de las palabras: los mismos números que usan las tomas. Lo leen la música y la mezcla (ver_eventos.mjs) */
export function momentos(E: Ev) {
	const serie = (n: number, f: (i: number) => number) => Array.from({length: n}, (_, i) => f(i));
	const hojas: number[] = [];
	for (let i = 0; E.c5 - 0.3 + i * 0.46 < E.por - 0.05; i++) hojas.push(E.c5 - 0.3 + i * 0.46);
	return {
		tirones1: serie(3, (i) => E.hack + 0.3 + i * 0.17),
		cuenta1: [E.mil - 0.05, E.mil + 0.75],
		titulo: [E.c4 - 0.05, ...serie(3, (i) => E.fue - 0.08 + i * 0.07), ...serie(3, (i) => E.memo - 0.14 + i * 0.07), ...serie(4, (i) => E.memo + 0.3 + i * 0.08)],
		hojas,
		cinta: E.callaron + 0.06,
		apaga: E.callaron + 0.48,
		llega: E.unCorreo - 0.12,
		clic: E.abrio + 0.06,
		sale: E.virus - 0.05,
		rebotes: [0.36, 0.62, 0.86].map((d) => E.virus - 0.05 + d + 0.24),
		calendario: E.escondieron - 0.1,
		meses: serie(12, (i) => E.un - 0.1 + ((E.entero + 0.25 - E.un + 0.1) * i) / 12),
		vigila: [E.entero - 0.35, E.yYo + 0.1],
		ojitos: [0, 0.07, 0.03, 0.1, 0.12, 0.2, 0.22, 0.26].map((d) => E.yYo + 0.07 + 2 * d).sort((a, b) => a - b),
		vuelos: serie(35, (i) => E.mandan - 0.05 + i * 0.036),
		cuenta8: [E.mandan + 0.05, E.pagos + 0.12],
		ventanas: [E.viernes, E.sabado, E.lunes].map((t) => t - 0.08),
		letreros: [E.cerrado1 - 0.06, E.cerrado2 - 0.02, E.feriado + 0.02].map((t) => t + 0.09),
		timbres: [E.nadie - 0.12, E.c10],
		zarpa: E.asi - 0.05,
		prohibe: E.prohibido + 0.05,
		cuenta10: [E.alarma + 0.08, E.finAlarma + 0.05],
		lapiz: [E.escribieron - 0.02, E.fundacion + 0.42],
		devuelve: E.devuelto - 0.02,
		cuenta12: [E.devuelto, E.devuelto + 0.43],
		diarios: [E.fbi + 0.01, E.ellos + 0.03],
		sella: E.abierto - 0.02,
		aureola: E.yo - 0.08,
		espia: E.cual - 0.12,
		teclas: [E.n1, E.n2, E.n3, E.n4].map((t) => t - 0.04),
		palmada: E.c19 + 0.03,
		papel19: [E.c19 + 0.1, E.c19 + 0.22],
		ojos20: [E.c20 + 0.1, E.c20 + 0.32],
		cuelga: E.suscri - 0.12,
		pica: E.suscri + 0.42,
		oscuro: E.finEh + 0.02,
		vuelve: E.fin - 0.2,
	};
}
/** qué tan abierta va la boca de cada quien en el segundo t, un poco suavizada */
export function bocas(T: Tiempos) {
	const de = (a: number[], ancho = 1) => (t: number) => {
		const f = t * FPS;
		const v = (i: number) => a[clamp(Math.round(i), 0, a.length - 1)] ?? 0;
		return ancho > 1 ? clamp(0.14 * v(f - 2) + 0.22 * v(f - 1) + 0.28 * v(f) + 0.22 * v(f + 1) + 0.14 * v(f + 2)) : clamp(0.25 * v(f - 1) + 0.5 * v(f) + 0.25 * v(f + 1));
	};
	return {T: de(T.bocaT, 2), I: de(T.bocaI), M: de(T.bocaM)};
}
