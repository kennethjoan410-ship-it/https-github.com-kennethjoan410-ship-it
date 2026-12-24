import {montarObra, VUELVE} from '../comun';
import {escenaAmenaza, escenaPregunta, escenaTitulo} from './escenas/fila';
import {escenaFoto, escenaParis} from './escenas/foto';
import {escenaBaul, escenaCasa, escenaCulpable, escenaTren, escenaVenta} from './escenas/italia';
import {escenaCamisa, escenaCerrado, escenaGrito, escenaGuardia, escenaPose, escenaTiempo, escenaVidrio, escenaYoNo} from './escenas/museo';
import {escenaEscalera, escenaPlomero, escenaPuerta} from './escenas/pistas';
import {escenaFamoso, escenaInocente, escenaPinto} from './escenas/taller';
import type {Ev, Tiempos} from './eventos';
import {crearMesa, type Escena} from './mesa';

/* Junta las escenas del caso 2 en orden y prende solo la que toca. */

export {VUELVE};
export function crearObra(T: Tiempos, E: Ev) {
	const mesa = crearMesa(T, E);
	const fabrica: [number, () => Escena][] = [
		[-9, () => escenaGrito(mesa)],
		[E.c2, () => escenaGuardia(mesa)],
		[E.foto, () => escenaFoto(mesa)],
		[E.c3, () => escenaParis(mesa)],
		[E.c3b, () => escenaTiempo(mesa)],
		[E.c4, () => escenaPose(mesa)],
		[E.c5, () => escenaTitulo(mesa)],
		[E.c6, () => escenaEscalera(mesa)],
		[E.c7, () => escenaPuerta(mesa)],
		[E.c8, () => escenaPlomero(mesa)],
		[E.c9, () => escenaFamoso(mesa)],
		[E.c10, () => escenaPinto(mesa)],
		[E.c11, () => escenaInocente(mesa)],
		[E.c12, () => escenaPregunta(mesa)],
		[E.c13, () => escenaTren(mesa)],
		[E.c13b, () => escenaVenta(mesa)],
		[E.c14, () => escenaCulpable(mesa)],
		[E.c14b, () => escenaVidrio(mesa)],
		[E.c15, () => escenaCasa(mesa)],
		[E.c16, () => escenaBaul(mesa)],
		[E.c17, () => escenaCerrado(mesa)],
		[E.c18, () => escenaYoNo(mesa)],
		[E.c19, () => escenaCamisa(mesa)],
		[E.c21, () => escenaAmenaza(mesa)],
	];
	return montarObra(mesa, fabrica, E.fin);
}
