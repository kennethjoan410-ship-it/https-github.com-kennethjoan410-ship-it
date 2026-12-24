import {montarObra, VUELVE} from './comun';
import {crearMesa, type Escena} from './escenas/base';
import {escenaAmenaza, escenaPregunta, escenaTitulo} from './escenas/fila';
import {escenaBrinco, escenaCorona, escenaHuella, escenaLlegada} from './escenas/jardin';
import {escenaNovia, escenaParaguas} from './escenas/muelle';
import {escenaGrito, escenaJoyas, escenaNatalia, escenaOtraVez, escenaPista1} from './escenas/recamara';
import {escenaCartel, escenaPrincipe, escenaZapato} from './escenas/salon';
import {escenaMapa, escenaVecino} from './escenas/viaje';
import type {Ev, Tiempos} from './eventos';

/* Junta las escenas en orden y prende solo la que toca. */

export {VUELVE};
export function crearObra(T: Tiempos, E: Ev) {
	const mesa = crearMesa(T, E);
	const fabrica: [number, () => Escena][] = [
		[-9, () => escenaGrito(mesa)],
		[E.c2, () => escenaLlegada(mesa)],
		[E.c2b, () => escenaJoyas(mesa)],
		[E.c2c, () => escenaCartel(mesa)],
		[E.c3, () => escenaTitulo(mesa)],
		[E.c4, () => escenaPista1(mesa)],
		[E.c5, () => escenaHuella(mesa)],
		[E.c5b, () => escenaZapato(mesa)],
		[E.c7, () => escenaNatalia(mesa)],
		[E.c8, () => escenaPrincipe(mesa)],
		[E.c9, () => escenaPregunta(mesa)],
		[E.c10, () => escenaMapa(mesa)],
		[E.c11, () => escenaVecino(mesa)],
		[E.c12, () => escenaParaguas(mesa)],
		[E.c13b, () => escenaBrinco(mesa)],
		[E.c14, () => escenaNovia(mesa)],
		[E.c16, () => escenaCorona(mesa)],
		[E.c17, () => escenaAmenaza(mesa)],
		[E.c18, () => escenaOtraVez(mesa)],
	];
	return montarObra(mesa, fabrica, E.fin);
}
