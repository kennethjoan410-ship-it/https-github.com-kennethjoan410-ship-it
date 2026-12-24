import {montarObra, VUELVE} from '../comun';
import {escenaNinos, escenaPoker} from './escenas/baldio';
import {escenaBalanza, escenaEstreno} from './escenas/cine';
import {escenaHelado, escenaMal, escenaNuevaYork, escenaTiendas, escenaYo, escenaYoNo} from './escenas/ciudad';
import {escenaMulta, escenaPago} from './escenas/corte';
import {escenaAbuelito} from './escenas/depto';
import {escenaAmenaza, escenaPregunta, escenaTitulo} from './escenas/fila';
import {escenaCerrado, escenaDiez} from './escenas/oficina';
import {escenaGrito, escenaPapel, escenaUno} from './escenas/tienda';
import {escenaVentana} from './escenas/ventana';
import type {Ev, Tiempos} from './eventos';
import {crearMesa, type Escena} from './mesa';

/* Junta las escenas del caso 3 en orden y prende solo la que toca. */

export {VUELVE};
export function crearObra(T: Tiempos, E: Ev) {
	const mesa = crearMesa(T, E);
	const fabrica: [number, () => Escena][] = [
		[-9, () => escenaGrito(mesa)],
		[E.c2, () => escenaNuevaYork(mesa)],
		[E.c2b, () => escenaVentana(mesa)],
		[E.c3, () => escenaYo(mesa)],
		[E.c4, () => escenaTitulo(mesa)],
		[E.c5, () => escenaPapel(mesa)],
		[E.c6, () => escenaMal(mesa)],
		[E.c7, () => escenaTiendas(mesa)],
		[E.c8, () => escenaDiez(mesa)],
		[E.c9, () => escenaPregunta(mesa)],
		[E.c10, () => escenaNinos(mesa)],
		[E.c11, () => escenaPoker(mesa)],
		[E.c12, () => escenaAbuelito(mesa)],
		[E.c13, () => escenaUno(mesa)],
		[E.c14, () => escenaMulta(mesa)],
		[E.c15, () => escenaPago(mesa)],
		[E.c16, () => escenaEstreno(mesa)],
		[E.gano, () => escenaBalanza(mesa)],
		[E.c17, () => escenaCerrado(mesa)],
		[E.c18, () => escenaYoNo(mesa)],
		[E.c19, () => escenaHelado(mesa)],
		[E.c21, () => escenaAmenaza(mesa)],
	];
	return montarObra(mesa, fabrica, E.fin);
}
