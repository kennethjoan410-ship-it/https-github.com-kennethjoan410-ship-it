import * as THREE from 'three';
import {Destellos} from '../../carcel/utileria';
import {clamp, easeInOutSine, prog} from '../../util';
import {barcoEn} from '../eventos';
import {Barquito, rutaEn} from '../lugares';
import {crearGemas} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, VELAS, vibra} from './base';

/* Dos años después: el barquito cruza el mapa y, en Nueva York, el vecino cuenta lo que vio. */

export function escenaMapa(o: Mesa): Escena {
	const {E, act, niebla, X} = o;
	const lugar = o.lugares.mapa();
	const extra = new THREE.Group();
	const barco = new Barquito();
	extra.add(barco.g);
	const a = act(niebla, E.c10 - 0.4, E.c11 + 0.2, [
		{t: E.c10 - 0.4, corte: true, q: {manoD: [0.26, 0.0], formaD: PU, manoI: [-0.4, 0.14], formaI: SE, mira: -0.6, pupila: [-1, 0], cejas: -0.5, gesto: 0.6, cabeza: -0.05, curva: -0.06}},
		{t: E.despues, d: 0.08, q: {manoI: [-0.3, 0.3], formaI: A, mira: -0.2, cejasSuben: 1, curva: 0.06, cabeza: 0.06}},
		{t: E.en - 0.05, d: 0.06, v: 1.4, q: {manoI: [-0.5, 0.2], formaI: SE, mira: -0.8, pupila: [-1, 0.1], curva: -0.12, tronco: -0.08}},
	], 'I');
	return {
		lugar,
		extra,
		poner(t, c) {
			const k = barcoEn(t, E);
			const [x, z] = rutaEn(k);
			lugar.poner(t, k, easeInOutSine(prog(t, E.despues - 0.55, E.despues - 0.25)) * (1 - prog(t, E.en + 0.1, E.en + 0.4)));
			const mece = 0.09 * Math.sin(t * 6.2);
			const y = 0.05 + 0.05 * Math.abs(Math.sin(t * 6.2));
			const giro = Math.atan2(c.x - x, c.z - z);
			barco.g.position.set(x, y, z);
			barco.g.rotation.set(0, giro, mece);
			barco.g.scale.setScalar(0.92);
			X.lupa.visible = false;
			o.inspector({...a.en(t), x: x - 0.12, y: y - 0.12, z: z - 0.06, escala: 0.78, giro: -mece}, c, t, 0.5 + 0.12 * Math.sin(t * 7));
			niebla.sombra.visible = false;
		},
	};
}

export const JEAN = {x: 0.36, z: 0.2};
export function escenaVecino(o: Mesa): Escena {
	const {E, act, jean, vela, niebla, X} = o;
	const lugar = o.lugares.pension();
	const extra = new THREE.Group();
	const brillos = new Destellos(16, 71, 0.9, 0.7);
	const gemas = crearGemas(31, 34, [1.2, 3.0], [0.3, 1.4], 0.25, [0.07, 0.13]);
	extra.add(brillos.c.mesh, gemas.mesh);
	const a = {
		j: act(jean, E.c11 - 0.3, E.c12 + 0.2, [
			{t: E.c11 - 0.3, corte: true, q: {z: -1.0, manoI: [-0.24, 0.04], formaI: PU, manoD: [0.02, 0.14], formaD: G, brazoDFrente: true, tronco: -0.24, curva: -0.12, cabeza: -0.1, mira: -0.2, gesto: 0.3, cejasSuben: 1, hombros: 0.04}},
			{t: E.psst + 0.32, d: 0.08, q: {tronco: 0, mira: 0.8, pupila: [1, 0], manoD: [0.2, 0.0], formaD: A, brazoDFrente: false}},
			{t: E.novia - 0.16, d: 0.08, v: 1.2, q: {mira: 0, pupila: [0, 0], manoD: [-0.03, 0.19], formaD: G, brazoDFrente: true, tronco: 0.05, curva: 0.08, cabeza: 0.08, gesto: 0.7}},
			{t: E.vecino - 0.08, d: 0.06, v: 1.3, q: {brazoDFrente: false, manoD: [0.2, 0.18], formaD: 'pulgar', giroD: 1.3, mira: -0.6, pupila: [-1, 0], cejas: -0.4, cabeza: -0.08}},
			{t: E.enseno - 0.06, d: 0.07, q: {giroD: 0, manoD: [0.0, 0.24], formaD: A, brazoDFrente: true, mira: 0, pupila: [0, 0], curva: 0.1, cejas: 0, hombros: 0.05}},
			{t: E.diamantes - 0.06, d: 0.05, v: 1.6, q: {brazoDFrente: false, manoD: [0.34, 0.3], formaD: A, manoI: [-0.36, 0.14], curva: -0.12, cabeza: -0.08, hombros: 0, gesto: 1, cejasSuben: 1, anchoBoca: 0.11}},
			{t: E.diamantes + 0.44, q: {cabeza: 0.1, manoD: [0.28, 0.38], tiembla: 0.6}},
		], 'J', [{t0: E.psst + 0.24, t1: E.novia - 0.08, de: [0.74, -1.0], a: [JEAN.x, JEAN.z], puntillas: 1, paso: 0.24}]),
		i: act(niebla, E.c11 - 0.3, E.c12 + 0.2, [
			{t: E.c11 - 0.3, corte: true, q: {x: -1.9, z: 0.35, mira: 0.7, manoD: [0.17, 0.27], formaD: A, codoD: [1, -0.1], manoI: [-0.2, -0.1], formaI: PU, cejas: -0.6, gesto: 0, tronco: -0.12, curva: -0.08}},
			{t: E.novia, d: 0.16, q: {x: -0.76, cejasSuben: 0.6}},
			{t: E.vecino + 0.04, d: 0.06, q: {mira: -0.6, pupila: [-1, 0], cabeza: -0.06}},
			{t: E.enseno + 0.04, d: 0.06, q: {mira: 0.7, pupila: [1, 0.2], tronco: -0.17}},
			{t: E.diamantes + 0.1, d: 0.05, v: 1.6, q: {ojos: 'susto', tronco: -0.04, curva: -0.12, manoI: [-0.32, 0.26], formaI: A, manoD: [0.3, 0.24], gesto: 0.5, boca: 0.5, cejasSuben: 1}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, clamp(entra(t, E.c11 - 0.02, 0.3, 1.2)));
			X.vela.visible = true;
			vela.llama.poner(t);
			jean.poner({...a.j.en(t), y: 0.1 * brinco(t, E.diamantes, E.diamantes + 0.26), tono: VELAS}, c);
			jean.gorro(0.16 * vibra(t, E.diamantes, 4, 16) + 0.05 * Math.sin(t * 3));
			jean.codicia(prog(t, E.diamantes - 0.02, E.diamantes + 0.08), t);
			if (t > E.novia - 0.3) o.inspector({...a.i.en(t), tono: VELAS}, c, t, 0.05);
			const m = o.donde(jean.cabeza);
			brillos.poner(t, [m[0], m[1] + 0.1, m[2] + 0.2], prog(t, E.diamantes - 0.02, E.diamantes + 0.1));
			if (t > E.diamantes) gemas.poner(t - E.diamantes, [m[0], m[1] + 0.2, m[2] - 0.05], 0.95, 0.04);
			else gemas.apagar();
		},
	};
}
