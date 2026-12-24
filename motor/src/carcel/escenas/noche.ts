import * as THREE from 'three';
import {bas, estrella} from '../../coco/base';
import {clamp, easeOutBack, lerp} from '../../util';
import {CAMA, type Celda} from '../lugares/celda';
import {Destellos} from '../utileria';
import {A, entra, type Escena, G, type Mesa, NOCHE, PU, RE, SO, vibra} from './base';

/* 8b. De noche: Don Chucho se asoma de cabeza y le pasa una cuchara. Y todo vuelve a empezar. */

export const BARANDA = CAMA.alto + 0.27;

export function escenaNoche(o: Mesa, lugar: Celda): Escena {
	const {E, act, memo, chucho, X} = o;
	const extra = new THREE.Group();
	const brillos = new Destellos(12, 14, 0.62, 0.62);
	// resplandor detrás de la cuchara, como si fuera un tesoro
	const rayos = new THREE.Mesh(estrella(12, 1, 0.52), bas('#FFE28A', {transparent: true, opacity: 0.42, depthWrite: false, fog: false}));
	const aura = new THREE.Mesh(new THREE.CircleGeometry(1, 40), bas('#FFF6D0', {transparent: true, opacity: 0.5, depthWrite: false, fog: false}));
	rayos.renderOrder = 1;
	aura.renderOrder = 2;
	const punta = new THREE.Object3D();
	punta.position.set(0, 0.2, 0);
	X.cucharaU.add(punta);
	extra.add(brillos.c.mesh, rayos, aura);
	lugar.raiz.add(extra);
	const a = {
		memo: act(memo, E.c9 - 0.1, E.fin + 0.2, [
			{t: E.c9 - 0.1, corte: true, q: {x: -1.06, y: CAMA.bajo - 0.01, z: CAMA.z + 0.53, baja: 0.36, pieI: [0.17, 0.02], pieD: [-0.17, 0.02], ojos: 'medio', cejas: 1, gesto: -0.8, cabeza: 0.12, curva: 0.16, manoI: [0.0, -0.3], formaI: G, manoD: [-0.02, -0.28], formaD: G, mira: -0.2, pupila: [-0.4, -0.8]}},
			{t: E.psst + 0.08, d: 0.06, q: {ojos: 'normal', mira: -0.5, pupila: [-0.8, 0.5], cabeza: -0.04, curva: 0, gesto: -0.2}},
			{t: E.mijo + 0.05, d: 0.08, v: 1.3, q: {mira: 0.6, pupila: [0.8, 0.1], cabeza: 0.06, ojos: 'susto', manoI: [-0.22, -0.1], formaI: A, manoD: [0.14, -0.22], formaD: RE, cejas: 0.5}},
			{t: E.toma + 0.1, q: {ojos: 'normal', pupila: [0.9, -0.3], cejas: 0.6, gesto: 0.2, boca: 0.2}},
			{t: E.cuchara - 0.06, d: 0.06, v: 1.4, q: {ojos: 'susto', gesto: 1, boca: 0.75, cejas: 0.8, cejasSuben: 0.8, manoI: [-0.32, 0.24], formaI: A, manoD: [0.03, 0.04], formaD: G, curva: -0.08, cabeza: -0.08, cabezaSube: 0.03, pupila: [0.9, 0.7]}},
			{t: E.cuchara + 0.34, q: {manoI: [-0.06, 0.05], formaI: G, cabeza: 0.05}},
		]),
		chucho: act(chucho, E.c9 - 0.1, E.fin + 0.2, [
			{t: E.c9 - 0.1, corte: true, q: {manoI: [-0.06, 0.2], manoD: [0.1, 0.18], formaI: RE, formaD: SO, pieI: [-0.13, 0], pieD: [0.13, 0], mira: 0.5, pupila: [0.8, 0], cejasSuben: 0.6, gesto: 0.6}},
			// se fija que nadie lo oiga
			{t: E.psst - 0.02, d: 0.08, q: {manoI: [0.06, 0.2], formaI: A, giroI: -0.4, brazoIFrente: true, mira: -0.5, pupila: [-0.8, 0]}},
			{t: E.mijo - 0.04, q: {mira: 0.6, pupila: [0.9, 0.1], cabeza: 0.05}},
			{t: E.toma - 0.08, d: 0.08, v: 1.2, q: {manoI: [-0.1, 0.28], formaI: PU, brazoIFrente: false, giroI: 0, manoD: [0.4, 0.06], formaD: SO, objD: 2.9, gesto: 0.9, cabeza: -0.03}},
			{t: E.cuchara - 0.04, d: 0.06, q: {manoD: [0.4, 0.02], objD: 3.15, cejasSuben: 1.1, gesto: 1}},
		], 'U'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.hora(23, 40 + (t - E.c9) * 2);
			lugar.luz(1);
			lugar.puerta(0);
			memo.poner({...a.memo.en(t), tono: NOCHE}, c);
			memo.sombra.visible = false;
			memo.moverPompon(0.02 * Math.sin(t * 5), 0);
			// cuelga de la baranda como murciélago
			const k = easeOutBack(clamp((t - E.psst + 0.14) / 0.3), 1.6);
			const q = a.chucho.en(t);
			q.x = 0.12;
			q.y = BARANDA + 1.7 * (1 - k);
			q.z = CAMA.z + 0.55;
			q.giro = Math.PI + 0.07 * Math.sin(t * 2.7) + 0.16 * vibra(t, E.psst + 0.1, 3.2, 9);
			q.tono = NOCHE;
			chucho.g.visible = k > 0;
			if (k > 0) chucho.poner(q, c);
			chucho.sombra.visible = false;
			X.cucharaU.visible = t > E.mijo;
			const saca = entra(t, E.cuchara - 0.1, 0.22, 2);
			X.cucharaU.scale.set(lerp(1.2, 1.85, saca), lerp(1.2, 1.85, saca), 1);
			const s = o.donde(punta);
			brillos.poner(t, [s[0], s[1], s[2] + 0.12], saca);
			for (const [m, r, giro] of [[rayos, 0.6, 0.5], [aura, 0.27, 0]] as const) {
				m.visible = saca > 0.01;
				m.position.set(s[0], s[1], CAMA.z + 0.36);
				m.rotation.z = t * giro;
				m.scale.setScalar(Math.max(0.001, r * saca * (1 + 0.05 * Math.sin(t * 9))));
			}
		},
	};
}
