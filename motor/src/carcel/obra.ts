import * as THREE from 'three';
import {clamp, easeInOutCubic, easeOutBack, lerp, prog} from '../util';
import {Ganso} from './elenco';
import {crearMesa, type Escena} from './escenas/base';
import {escenaCamion} from './escenas/camion';
import {escenaCelda} from './escenas/celda';
import {escenaMar} from './escenas/mar';
import {escenaMuro} from './escenas/muro';
import {escenaNoche} from './escenas/noche';
import {escenaPatio} from './escenas/patio';
import {escenaPlaya} from './escenas/playa';
import {escenaSalida} from './escenas/salida';
import type {Ev, Tiempos} from './eventos';
import type {Celda} from './lugares/celda';
import {cartelCarcel} from './utileria';

/* Junta las escenas en orden, prende solo la que toca y pone al ganso del marcador. */

/** en qué momento la cárcel gana cada punto */
export const PUNTOS = (E: Ev) => [E.dia, E.camion, E.zapato + 0.12, E.logro, E.ano];
/** cuánto antes del final ya se ve otra vez el principio */
export const VUELVE = 0.3;

export function crearObra(T: Tiempos, E: Ev) {
	const mesa = crearMesa(T, E);
	const raiz = new THREE.Group();
	raiz.add(mesa.raiz);
	// cada escena se arma hasta que se necesita
	const fabrica: [number, () => Escena][] = [
		[-9, () => escenaMuro(mesa)],
		[E.c2, () => escenaCelda(mesa)],
		[E.c3, () => escenaCamion(mesa)],
		[E.c4, () => escenaPatio(mesa)],
		[E.c5, () => escenaMar(mesa)],
		[E.c6, () => escenaPlaya(mesa)],
		[E.c7, () => escenaSalida(mesa)],
		[E.c9, () => escenaNoche(mesa, dame(1).lugar as Celda)],
	];
	const hechas: (Escena | undefined)[] = fabrica.map(() => undefined);
	const dame = (i: number): Escena => {
		let e = hechas[i];
		if (!e) {
			mesa.sembrar(10 + i * 40);
			e = fabrica[i][1]();
			hechas[i] = e;
			raiz.add(e.lugar.raiz);
		}
		return e;
	};

	// ganso del marcador, pegado a la cámara
	const marca = new Ganso(false);
	const letrero = cartelCarcel();
	marca.enPico.add(letrero);
	raiz.add(marca.g);
	const pts = PUNTOS(E);
	const sale = [E.c3 - 0.02, E.c4 - 0.02, E.c5 - 0.02, E.c6 - 0.02, E.grito - 0.02];
	const px = [130, 170, 890, 250, 150];
	const py = [1490, 1700, 1740, 1570, 1180];
	const u = new THREE.Vector3();
	const f = new THREE.Vector3();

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
		const c = cam.position;
		cual.poner(t, c, cam);

		marca.g.visible = false;
		pts.forEach((p, i) => {
			const fin = Math.min(p + 0.95, sale[i]);
			if (t < p - 0.14 || t > fin) return;
			const s = easeOutBack(prog(t, p - 0.14, p + 0.1), 1.6) * (1 - easeInOutCubic(prog(t, fin - 0.14, fin)));
			const d = 1.7;
			const alto = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
			f.set(0, 0, -1).applyQuaternion(cam.quaternion);
			// lugar en medidas de pantalla: sube desde abajo
			u.set((px[i] / 1080) * 2 - 1, 1 - (lerp(2500, py[i], s) / 1920) * 2, 0.5).unproject(cam).sub(c);
			u.multiplyScalar(d / u.dot(f)).add(c);
			const honk = clamp(Math.sin((t - p) * 24)) * (t < p + 0.5 ? 1 : 0);
			marca.g.visible = true;
			marca.poner({x: u.x, y: u.y + 0.012 * alto * Math.abs(Math.sin((t - p) * 11)), z: u.z, escala: alto * 0.235, mira: px[i] > 540 ? -1 : 1, bravo: 0.7, alas: 0.3 + 0.5 * honk, pico: 0.15, estira: [0, 0.05], cabeza: 0.05 * Math.sin(t * 12)}, c);
			marca.sombra.visible = false;
		});
		return cual.lugar.niebla;
	}
	return {raiz, actualizar};
}
export type ObraCarcel = ReturnType<typeof crearObra>;
