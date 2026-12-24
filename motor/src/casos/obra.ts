import * as THREE from 'three';
import {crearMesa, type Escena} from './escenas/base';
import {escenaAmenaza, escenaPregunta, escenaTitulo} from './escenas/fila';
import {escenaBrinco, escenaCorona, escenaHuella, escenaLlegada} from './escenas/jardin';
import {escenaNovia, escenaParaguas} from './escenas/muelle';
import {escenaGrito, escenaJoyas, escenaNatalia, escenaOtraVez, escenaPista1} from './escenas/recamara';
import {escenaCartel, escenaPrincipe, escenaZapato} from './escenas/salon';
import {escenaMapa, escenaVecino} from './escenas/viaje';
import type {Ev, Tiempos} from './eventos';

/* Junta las escenas en orden y prende solo la que toca. */

/** cuánto antes del final ya se ve otra vez el principio */
export const VUELVE = 0.3;

export function crearObra(T: Tiempos, E: Ev) {
	const mesa = crearMesa(T, E);
	const raiz = new THREE.Group();
	raiz.add(mesa.raiz);
	// cada escena se arma hasta que se necesita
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
	const hechas: (Escena | undefined)[] = fabrica.map(() => undefined);
	const dame = (i: number): Escena => {
		let e = hechas[i];
		if (!e) {
			mesa.sembrar(10 + i * 40);
			e = fabrica[i][1]();
			hechas[i] = e;
			raiz.add(e.lugar.raiz);
			if (e.extra) raiz.add(e.extra);
		}
		return e;
	};
	function actualizar(t0: number, cam: THREE.PerspectiveCamera): THREE.Fog | THREE.FogExp2 | null {
		const t = t0 > E.fin - VUELVE ? t0 - E.fin : t0;
		mesa.limpiar();
		let i = 0;
		fabrica.forEach(([desde], k) => {
			if (t >= desde) i = k;
		});
		const cual = dame(i);
		for (const e of hechas) {
			if (!e) continue;
			e.lugar.raiz.visible = e.lugar === cual.lugar;
			if (e.extra) e.extra.visible = e === cual;
		}
		cual.poner(t, cam.position, cam);
		return cual.lugar.niebla;
	}
	return {raiz, actualizar};
}
