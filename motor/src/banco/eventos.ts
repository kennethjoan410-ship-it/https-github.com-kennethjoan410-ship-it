/* Momentos del video, sacados de la voz: cada cosa pasa justo cuando se dice. */

export type Linea = {id: string; q: string; inicio: number; fin: number; texto: string};
export type PalabraT = {texto: string; inicio: number; fin: number; linea: number; enfasis: boolean; q: string};
export type Tiempos = {duracion: number; lineas: Linea[]; palabras: PalabraT[]} & Record<string, unknown>;

export function sacarEventos(T: Tiempos) {
	const n = (id: string) => T.lineas.findIndex((l) => l.id === id);
	const L = (id: string) => T.lineas[n(id)];
	/** cuándo empieza la palabra k de una frase */
	const w = (id: string, k: number) => T.palabras.filter((p) => p.linea === n(id))[k].inicio;
	const e = {
		fin: T.duracion,
		// 1. gancho
		asalto: L('asalto').inicio,
		grito: w('asalto', 3),
		cae: 0.3,
		cola: L('cola').inicio,
		haga: w('cola', 1),
		joven: w('cola', 3),
		hoy: L('hoy').inicio,
		casi: w('hoy', 5),
		imposible: w('hoy', 6),
		mira: w('hoy', 7),
		// 2. cámaras
		c2: L('hoy').fin + 0.05,
		paso1: L('paso1').inicio,
		vea: w('paso1', 5),
		tarde: L('tarde').inicio,
		cada: w('tarde', 1),
		noventa: w('tarde', 6),
		camaras: w('tarde', 10),
		// 3. botón
		c3: L('tarde').fin + 0.05,
		paso2: L('paso2').inicio,
		avise: w('paso2', 4),
		billetes: L('billetes').inicio,
		grandes: w('billetes', 1),
		chiquitos: w('billetes', 3),
		mijo: w('billetes', 4),
		aviso: L('aviso').inicio,
		boton: w('aviso', 2),
		llama: w('aviso', 4),
		policia: w('aviso', 7),
		nosuena: w('aviso', 8),
		// 4. bóveda
		c4: L('aviso').fin + 0.05,
		paso3: L('paso3').inicio,
		abra: w('paso3', 2),
		nopuedo: L('reloj').inicio,
		tiene: w('reloj', 4),
		reloj: w('reloj', 5),
		esperar: w('reloj', 6),
		finEsperar: L('reloj').fin,
		esto: L('esto').inicio,
		agarra: w('esto', 3),
		// 5. tinta
		c5: L('esto').fin + 0.02,
		uy: L('sorpresa').inicio,
		fajo: w('sorpresa', 1),
		sorpresa: w('sorpresa', 4),
		pum: L('sorpresa').fin + 0.07,
		ay: L('camisa').inicio,
		camisa: w('camisa', 2),
		dinero: L('nosirve').inicio,
		nosirve: w('nosirve', 3),
		// 6. rastreador
		c6: L('nosirve').fin + 0.08,
		escondo: L('escondo').inicio,
		otro: L('rastreador').inicio,
		trae: w('rastreador', 3),
		rastreador: w('rastreador', 4),
		ladra: L('rastreador').fin + 0.02,
		hola: L('hola').inicio,
		memo: w('hola', 1),
		// 7. datos
		c7: L('hola').fin + 0.06,
		eeuu: L('datos').inicio,
		bajaron: w('datos', 3),
		nuevemil: w('datos', 7),
		poco: w('datos', 12),
		mil: w('datos', 16),
		dinamarca: w('datos', 17),
		dosmil: w('datos', 20),
		cero: w('datos', 24),
		// 8. llamada
		c8: L('datos').fin + 0.04,
		llamada: L('llamada').inicio,
		finLlamada: L('llamada').fin,
		delbanco: L('clave').inicio,
		miclave: w('clave', 2),
		uno: w('clave', 4),
		dos: w('clave', 5),
		tres: w('clave', 6),
		cuatro: w('clave', 7),
		finClave: L('clave').fin,
		claveLista: w('clave', 7) + 0.34, // ya llegaron los cuatro números
		entraCuenta: w('clave', 7) + 0.57, // el estafador abre la cuenta y la vacía
		aMemo: w('robaron', 1) - 0.12, // la cámara corre a la cara de Memo
		robaron: L('robaron').inicio,
		grito2: w('robaron', 1),
		// 9. cierre
		c9: L('robaron').fin + 0.06,
		ladron: L('final').inicio,
		yano: w('final', 4),
		tellama: w('final', 9),
		ti: w('final', 12),
		nunca: w('final', 13),
		tuclave: w('final', 15),
		yate: w('final', 17),
		comenta: w('final', 20),
		finVoz: L('final').fin,
	};
	return {...e, L};
}
export type Ev = ReturnType<typeof sacarEventos>;
