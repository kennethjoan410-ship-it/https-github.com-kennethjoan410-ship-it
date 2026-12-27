import type {X} from '../cine/pincel';
import {Plato} from '../plato/plato';
import {placa} from '../plato/suelo';
import {type V3, vista} from '../plato/vista';
import {actor, ejes, LuzW} from './actor';
import {anuncios, paquetes, polvo} from './mundo';
import {aviso, BOC, cuelga, LUZ_NOCHE, manosDe, NOCHE, PISO} from './orilla';
import type {PoseW} from './wilfi';

/* Fondo de pantalla (1080 × 2400): Wilfi colgado de la orilla de arriba, con la ciudad abajo. La cara queda debajo del reloj. */

const ALTO = 2400;
let P: Plato;
export async function prepara(dir: string, muestras = 4) {
	P = new Plato(1080, ALTO, muestras);
	await P.carga(dir);
	P.pintaPiso(placa());
}
export function pinta(x: X, t: number, _d: unknown) {
	const T0 = 6.2;
	const ojo = {de: [0.012, -1.06, 59.86] as V3, a: [-0.004, 0.6, 59.05] as V3, fov: 82, giro: 0.02};
	const v = vista(ojo, 1080, ALTO);
	const q: PoseW = {
		...cuelga, labios: 'habla', abre: 0, animo: 0.55, ojos: 1.2, pupila: 0.8, ceja: [2.6, 0.6], cabeza: -0.07, cuello: [0, 0], antena: '#6fe9ff', senal: 1,
		pieI: [-17, -6, 0.6], pieD: [17, -12, -0.7], pelo: [2, -1], cordon: [4, 0], sudor: 0.5, rubor: 0.7, mira: [0, 0.05],
	};
	const p: V3 = [PISO[0], PISO[1], PISO[2]];
	const ej = ejes(v, p, 0.55);
	const w = actor('w1', v, q, p, ej, {...LUZ_NOCHE, arriba: '#bfe4ff', kArriba: 0.3, abajo: '#7a3af0', kAbajo: 0.34} as LuzW, {hondo: 0.03});
	P.pinta({
		ojo, t: T0, grupos: ['ciudad', 'borde'], niebla: NOCHE, reflejo: [0, -1, 59.6], cartas: [w, manosDe(v, p, ej, 1)], bocina: BOC({fase: T0 * 4, anillo: 0.4}),
		enciende: {c: [0, 30], r: 340, ancho: 60, minimo: 0.2, frente: 0}, foco: [1.1, 0.26], expone: 1.12, brillo: 1.0, tono: [1.12, 1.08, 0.004, 0.36],
		lucecitas: [...paquetes(T0, v, (P.datos as any).pistas, 130, 1.3), ...polvo(T0, v, 80, 3, 0.007, 0.8)], carteles: [...anuncios(T0), aviso()],
	});
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.drawImage(P.c, 0, 0);
}
