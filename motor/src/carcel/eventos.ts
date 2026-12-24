import type {Tiempos} from '../banco/eventos';

/* Momentos del video, sacados de la voz: cada cosa pasa justo cuando se dice. */

export type {Tiempos};
export type Reaccion = {q: string; inicio: number; fin: number};

export function sacarEventos(T: Tiempos) {
	const n = (id: string) => T.lineas.findIndex((l) => l.id === id);
	const L = (id: string) => T.lineas[n(id)];
	const R = T.reacciones as Record<string, Reaccion>;
	/** cuándo empieza la palabra k de una frase */
	const w = (id: string, k: number) => T.palabras.filter((p) => p.linea === n(id))[k].inicio;
	const e = {
		fin: T.duracion,
		// 1. gancho
		ya: L('escape').inicio,
		escape: w('escape', 2),
		luz: L('escape').fin + 0.02,
		oiga: L('bufanda').inicio,
		esa: w('bufanda', 1),
		jala: w('bufanda', 4),
		hoy: L('hoy').inicio,
		carcel: w('hoy', 3),
		casi: w('hoy', 4),
		imposible: w('hoy', 7),
		mira: w('hoy', 8),
		// 2. la celda
		c2: L('hoy').fin + 0.05,
		paso1: L('paso1').inicio,
		muneco: w('paso1', 3),
		cama: w('paso1', 6),
		jiji: R.jiji.inicio,
		uno: w('almohada', 0),
		dos: w('almohada', 1),
		una: w('almohada', 2),
		almohada: w('almohada', 3),
		tarde: L('cuentan').inicio,
		todos: w('cuentan', 1),
		cuenta: [w('cuentan', 2), w('cuentan', 4), w('cuentan', 5), w('cuentan', 6), w('cuentan', 7)],
		minimo: w('cuentan', 5),
		cinco5: w('cuentan', 6),
		dia: w('cuentan', 9),
		// 3. la ropa sucia
		c3: L('cuentan').fin + 0.05,
		paso2: L('paso2').inicio,
		voy: w('paso2', 3),
		ropa: w('paso2', 6),
		sucia: w('paso2', 7),
		shh: L('oigo').inicio,
		oigo: w('oigo', 1),
		corazon: w('oigo', 3),
		callate: L('callate').inicio,
		corazon2: w('callate', 1),
		aparato: L('aparato').inicio,
		siente: w('aparato', 2),
		latidos: w('aparato', 4),
		traves: w('aparato', 6),
		camion: w('aparato', 8),
		// 4. los gansos
		c4: L('aparato').fin + 0.05,
		paso3: L('paso3').inicio,
		nohay: w('paso3', 2),
		perros: w('paso3', 4),
		honk: L('paso3').fin + 0.04,
		no: L('gansos').inicio,
		hay: w('gansos', 1),
		gansos: w('gansos', 2),
		brasil: w('gansos', 3),
		cuidan: w('gansos', 5),
		verdad: w('gansos', 9),
		ay1: w('zapato', 0),
		ay2: w('zapato', 1),
		ay3: w('zapato', 2),
		mi: w('zapato', 3),
		zapato: w('zapato', 4),
		// 5. el mar
		c5: L('zapato').fin + 0.08,
		paso4: L('paso4').inicio,
		nadando: w('paso4', 2),
		splash: L('paso4').fin + 0.12,
		frio: R.frio.inicio,
		alcatraz: L('alcatraz').inicio,
		intentaron: w('alcatraz', 3),
		treinta: w('alcatraz', 4),
		seis: w('alcatraz', 6),
		oficial: w('alcatraz', 7),
		nadie: w('alcatraz', 8),
		logro: w('alcatraz', 10),
		// 6. la playa
		c6: L('alcatraz').fin + 0.05,
		ahora: L('libre').inicio,
		soy: w('libre', 2),
		libre: w('libre', 3),
		c6b: L('libre').fin + 0.06,
		nueve: L('nueve').inicio,
		diez: w('nueve', 3),
		vuelven: w('nueve', 4),
		menos: w('nueve', 6),
		ano: w('nueve', 9),
		grito: R.grito.inicio,
		// 7. el portón
		c7: L('nueve').fin + 0.1,
		cae: L('salias').inicio - 0.12,
		memo: L('salias').inicio,
		hoyLibre: w('salias', 1),
		salias: w('salias', 2),
		que: L('que').inicio,
		pero: L('cinco').inicio,
		escaparte: w('cinco', 2),
		hasta: w('cinco', 3),
		cinco: w('cinco', 4),
		mas: w('cinco', 6),
		buaa: R.buaa.inicio,
		// 8. cierre
		c8: L('cinco').fin + 0.1,
		final: L('final').inicio,
		tres: w('final', 6),
		comenta: w('final', 7),
		suscribe: w('final', 9),
		pica: w('final', 12),
		ganso: w('final', 14),
		c9: L('final').fin + 0.06,
		psst: L('cuchara').inicio,
		mijo: w('cuchara', 1),
		toma: w('cuchara', 2),
		cuchara: w('cuchara', 4),
	};
	return {...e, L};
}
export type Ev = ReturnType<typeof sacarEventos>;
