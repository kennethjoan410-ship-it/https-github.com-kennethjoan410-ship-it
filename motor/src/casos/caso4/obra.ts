import {type Palabra, bloques, subtitulos} from '../../cine/letras';
import {H, W} from '../../cine/luz';
import {azar, grano, type Hoja, type X} from '../../cine/pincel';
import {type Ev, type Tiempos, VUELVE} from './eventos';
import {Kit} from './kit';
import {toma1, toma2a, toma2b, toma3, toma4} from './tomas1';
import {toma5, toma6, toma7, toma8, toma9} from './tomas2';
import {toma10, toma11, toma12, toma13, toma14} from './tomas3';
import {regresaLuz, toma15a, toma15b, toma16, toma17, toma18a, toma18b, toma19, toma20, toma21} from './tomas4';

/* Junta todas las tomas del Caso 4: decide cuál toca, la pinta, pone los subtítulos y el grano de película. */

/** desde qué segundo, quién la pinta, altura de los subtítulos y cuánta luz de más lleva (las de noche) */
type Toma = [desde: (E: Ev) => number, pinta: (x: X, t: number, k: Kit) => void, ySub?: number, luz?: number];
const TOMAS: Toma[] = [
	[() => -9, toma1],
	[(E) => E.c2, toma2a, 1500, 0.6],
	[(E) => E.falta - 0.04, toma2b],
	[(E) => E.c3, toma3, 1500, 0.5],
	[(E) => E.c4, toma4, 1500, 0.3],
	[(E) => E.c5, toma5],
	[(E) => E.c6, toma6],
	[(E) => E.c7, toma7, 1606],
	[(E) => E.c8, toma8, 1500, 0.35],
	[(E) => E.c9, toma9, 1520],
	[(E) => E.c10, toma10, 1610],
	[(E) => E.c11, toma11, 1610],
	[(E) => E.c12, toma12, 1600],
	[(E) => E.c13, toma13],
	[(E) => E.c14, toma14, 1600, 0.3],
	[(E) => E.c15, toma15a, 1610, 0.6],
	[(E) => E.c15b, toma15b, 1560],
	[(E) => E.c16, toma16, 1560],
	[(E) => E.c17, toma17, 1500, 0.35],
	[(E) => E.c18, toma18a, 1560, 0.5],
	[(E) => E.c18b, toma18b, 1610],
	[(E) => E.c19, toma19, 1560, 0.4],
	[(E) => E.c20, toma20, 1560, 0.3],
	[(E) => E.c21, toma21, 1560],
];
/** palabras que ya se ven en letras grandes: no se repiten como subtítulo */
const SIN = (p: Palabra) => p.linea === 0 || p.linea === 3 || (p.linea === 1 && p.inicio < 4) || p.texto === '¿¡YO!?' || p.texto === '¡ABIERTO!' || (p.linea === 13 && p.inicio > 39.2) || (p.linea === 15 && p.inicio > 45.6);

let kit: Kit | null = null;
let pelicula: Hoja | null = null;
let bs: ReturnType<typeof bloques> = [];
let cortes: number[] = [];
export function prepara(T: Tiempos) {
	if (kit) return kit;
	kit = new Kit(T);
	pelicula = grano(320, 9, 0.6);
	cortes = TOMAS.map(([d]) => d(kit!.E));
	bs = bloques(T.palabras.filter((p) => !SIN(p)), cortes);
	return kit;
}
export function pintaCuadro(x: X, t0: number, T: Tiempos) {
	const k = prepara(T);
	const t = t0 > k.E.fin - VUELVE ? t0 - k.E.fin : t0;
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.globalCompositeOperation = 'source-over';
	x.filter = 'none';
	x.imageSmoothingQuality = 'high';
	x.fillStyle = '#05080f';
	x.fillRect(0, 0, W, H);
	let i = 0;
	while (i + 1 < TOMAS.length && t >= cortes[i + 1]) i++;
	x.save();
	TOMAS[i][1](x, t, k);
	x.restore();
	const luz = TOMAS[i][3];
	if (luz) {
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalCompositeOperation = 'soft-light';
		x.fillStyle = `rgba(255,246,228,${luz})`;
		x.fillRect(0, 0, W, H);
		x.restore();
	}
	regresaLuz(x, t, VUELVE);
	// un subtítulo nunca se adelanta a su toma
	const corte = cortes[i + 1] ?? 99;
	subtitulos(x, t, bs.filter((b) => b.inicio < corte), TOMAS[i][2] ?? 1500);
	// grano de película
	const r = azar(Math.floor(t0 * 24) + 11);
	const dx = Math.floor(r() * 320);
	const dy = Math.floor(r() * 320);
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.save();
	x.globalCompositeOperation = 'overlay';
	x.globalAlpha = 0.075;
	for (let b = -dy; b < H; b += 320) for (let a = -dx; a < W; a += 320) x.drawImage(pelicula!.c, a, b);
	x.restore();
}
