import {type Palabra, bloques, subtitulos} from '../../cine/letras';
import {H, W} from '../../cine/luz';
import {azar, type X} from '../../cine/pincel';
import {granito} from './cartel';
import type {Ev, Tiempos} from './eventos';
import {Kit} from './kit';
import {toma1, toma3, toma4, toma5} from './tomas1';
import {toma6, toma7, toma7b, toma8, toma9} from './tomas2';
import {toma10a, toma10b, toma11, toma12, toma13, toma14, toma15} from './tomas3';
import {toma16, toma17, toma18, toma19, toma20} from './tomas4';

/* Junta todas las tomas del hackeo: decide cuál toca, la pinta y pone los subtítulos y el grano de película. */

/** desde qué segundo, quién la pinta y a qué altura van los subtítulos */
type Toma = [desde: (E: Ev) => number, pinta: (x: X, t: number, k: Kit) => void, ySub?: number];
const TOMAS: Toma[] = [
	[() => -9, toma1, 1610],
	[(E) => E.c3, toma3, 1560],
	[(E) => E.c4, toma4],
	[(E) => E.c5, toma5, 1580],
	[(E) => E.c6, toma6, 1590],
	[(E) => E.c7, toma7, 1610],
	[(E) => E.yYo - 0.05, toma7b, 1610],
	[(E) => E.c8, toma8, 1610],
	[(E) => E.c9, toma9, 1600],
	[(E) => E.c10, toma10a, 1580],
	[(E) => E.asi - 0.05, toma10b, 1590],
	[(E) => E.c11, toma11, 1600],
	[(E) => E.c12, toma12, 1600],
	[(E) => E.c13, toma13, 1560],
	[(E) => E.c14, toma14, 1610],
	[(E) => E.c15, toma15, 1610],
	[(E) => E.c16, toma16, 1590],
	[(E) => E.c17, toma17, 1610],
	[(E) => E.c18, toma18],
	[(E) => E.c19, toma19, 1610],
	[(E) => E.c20, toma20, 1590],
];
/** palabras que ya se ven en letras grandes: no se repiten como subtítulo */
const SIN = new Set(['hack:4', 'hack:5', 'fue:0', 'fue:1', 'correo:17', 'correo:18', 'fundacion:7', 'abierto:1', 'cuenta:0', 'cuenta:1', 'cuenta:2', 'cuenta:3']);

/** lo último del video ya es el primer cuadro, para que dé la vuelta sin que se note */
const VUELVE = 0.2;

let kit: Kit | null = null;
let bs: ReturnType<typeof bloques> = [];
let cortes: number[] = [];
export function prepara(T: Tiempos) {
	if (kit) return kit;
	kit = new Kit(T);
	cortes = TOMAS.map(([d]) => d(kit!.E));
	const vistas = new Map<number, number>();
	const quedan = T.palabras.filter((p: Palabra) => {
		const n = vistas.get(p.linea) ?? 0;
		vistas.set(p.linea, n + 1);
		return !SIN.has(`${T.lineas[p.linea].id}:${n}`);
	});
	bs = bloques(quedan, cortes);
	return kit;
}
export function pintaCuadro(x: X, t0: number, T: Tiempos) {
	const k = prepara(T);
	// al final, la linterna se prende otra vez sobre Doña Tinta: es el segundo 0
	const t = t0 > T.duracion - VUELVE ? t0 - T.duracion : t0;
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.globalCompositeOperation = 'source-over';
	x.filter = 'none';
	x.imageSmoothingQuality = 'high';
	x.fillStyle = '#0a0820';
	x.fillRect(0, 0, W, H);
	let i = 0;
	while (i + 1 < TOMAS.length && t >= cortes[i + 1]) i++;
	x.save();
	TOMAS[i][1](x, t, k);
	x.restore();
	// un subtítulo nunca se adelanta a su toma
	const corte = cortes[i + 1] ?? 99;
	subtitulos(x, t, bs.filter((b) => b.inicio < corte), TOMAS[i][2] ?? 1560);
	const r = azar(Math.floor(t0 * 24) + 11);
	granito(x, Math.floor(r() * 320), Math.floor(r() * 320));
}
