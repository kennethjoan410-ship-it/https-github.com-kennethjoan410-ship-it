import * as THREE from 'three';
import {Destellos, gotasLlanto} from '../../carcel/utileria';
import {crearPolvo, crearPuf} from '../../coco/efectos';
import {clamp, easeOutCubic, lerp, prog} from '../../util';
import {rejas} from '../lugares';
import {CorazonRoto, crearGemas, maleta, piedras, PU as TINTAS, riega} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, MUELLE, PU, SE} from './base';

/* En el muelle: el paraguas hueco, el culpable, su pleito de amor y las rejas. */

export const PX = 0.42;
const ASIENTO = 0.4;
/** quién está sentado en la maleta: la cadera baja hasta ella */
const sentado = (m: {m: {pierna: number}}) => m.m.pierna - ASIENTO;

export function escenaParaguas(o: Mesa): Escena {
	const {E, act, polari, niebla, paraguas, X} = o;
	const lugar = o.lugares.muelle();
	const extra = new THREE.Group();
	const m = maleta(TINTAS, '#C0703A', 1.12);
	m.position.set(PX + 0.02, 0.43, 0.02);
	// caen atrás y a los lados: la cara del ladrón se tiene que ver
	const lluvia = crearGemas(19, 130, [-0.6, 0.6], [0.5, 1.3], 1.0, [0.07, 0.16], [Math.PI * 0.44, Math.PI * 1.56]);
	const lluvia2 = crearGemas(37, 60, [0.6, 2.2], [0.3, 1.6], 0.12, [0.08, 0.17]);
	const brillos = new Destellos(22, 81, 1.6, 1.4);
	const puf = crearPuf(83);
	const suelo = piedras(46, 5);
	extra.add(m, lluvia.mesh, lluvia2.mesh, brillos.c.mesh, puf.mesh, suelo.mesh);
	const toca = E.enUn + 0.02;
	const abre = E.paraguas - 0.02;
	const cae = E.hueco - 0.08;
	const s = sentado(polari);
	const a = {
		k: act(polari, E.c12 - 0.3, E.c13b + 0.2, [
			{t: E.c12 - 0.3, corte: true, q: {x: PX, z: 0.22, baja: s, manoI: [-0.22, 0.0], formaI: PU, objI: -2.98, manoD: [0.18, -0.2], formaD: PU, codoD: [1, 0], mira: 0.5, pupila: [0.8, 0.6], gesto: -0.1, boca: 0.16, anchoBoca: 0.035, cabeza: 0.06, cejasSuben: 0.6}},
			{t: E.escondia + 0.3, q: {cabeza: -0.08, mira: 0.3}},
			{t: toca - 0.02, d: 0.05, v: 1.4, q: {mira: -0.6, pupila: [-1, 0], ojos: 'susto', boca: 0, anchoBoca: 0.085, gesto: -0.2, cejas: 0.7, manoD: [0.02, 0.02], formaD: G}},
			{t: abre - 0.04, d: 0.05, v: 1.6, seco: true, q: {manoI: [-0.1, 0.32], objI: -0.24, manoD: [0.32, 0.14], formaD: A, pupila: [0, 1], mira: 0.1, curva: -0.06, boca: 0.4, cejasSuben: 1}},
			{t: cae + 0.1, d: 0.06, q: {pupila: [-0.4, 0], boca: 0.05, gesto: 0.9, anchoBoca: 0.12, cejas: 0.8, hombros: 0.05, cabeza: 0.06}},
			{t: E.c13 + 0.1, d: 0.05, v: 1.4, q: {mira: 0, pupila: [0, 0], ojos: 'susto', gesto: -0.4, boca: 0.3, curva: 0}},
		]),
		i: act(niebla, E.c12 - 0.3, E.c13b + 0.2, [
			{t: E.c12 - 0.3, corte: true, q: {z: 0.5, mira: 0.6, pupila: [1, 0], manoD: [0.3, 0.02], formaD: PU, objD: -0.2, manoI: [-0.1, 0.1], formaI: G, cejas: -0.7, gesto: 0.4, tronco: 0.12, curva: 0.08, hombros: 0.03}},
			{t: toca - 0.16, d: 0.06, v: 1.3, q: {manoD: [0.06, -0.12], objD: -2.1, tronco: 0.14, pupila: [1, -0.8]}},
			{t: toca + 0.06, d: 0.04, v: 1.6, q: {manoD: [0.16, -0.16], objD: -2.3}},
			{t: abre, d: 0.05, v: 1.5, q: {manoD: [0.26, -0.24], objD: -2.55, tronco: -0.08, curva: -0.1, ojos: 'susto', cejasSuben: 1, cejas: 0.3, manoI: [-0.36, 0.18], formaI: A}},
			{t: cae + 0.16, d: 0.06, q: {ojos: 'normal', gesto: 1, cejas: -0.5, manoI: [-0.24, 0.3], formaI: SE, mira: 0.4, curva: 0.02, tronco: 0.02}},
			{t: E.polari - 0.06, d: 0.05, v: 1.5, q: {manoI: [0.36, 0.2], formaI: SE, brazoIFrente: true, mira: 0.7}},
		], 'I', [{t0: E.c12 - 0.1, t1: E.escondia + 0.62, de: [-1.9, 0.5], a: [-0.6, 0.5], puntillas: 1, paso: 0.3}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			X.paraguas.visible = X.lupa.visible = true;
			const k = entra(t, abre, 0.2, 2.2);
			paraguas.abre(k);
			polari.poner({...a.k.en(t), y: 0.06 * brinco(t, abre, abre + 0.2), tono: MUELLE}, c);
			o.inspector({...a.i.en(t), tono: MUELLE}, c, t, 0.05 + 0.5 * brinco(t, abre, abre + 0.5));
			const p = o.donde(X.paraguas);
			puf.poner(t - abre, [p[0] + 0.2, p[1] + 0.8, p[2] - 0.2], 0.6, -9, 1);
			if (t > cae) {
				lluvia.poner(t - cae, [p[0] + 0.14, p[1] + 0.62, p[2] - 0.12], 1, 0.05);
				lluvia2.poner(t - cae, [p[0] + 0.24, p[1] + 1.0, p[2] - 0.1], 1, 0.05);
			} else {
				lluvia.apagar();
				lluvia2.apagar();
			}
			brillos.poner(t, [PX, 1.5, 0.6], prog(t, cae, cae + 0.2));
			suelo.poner((i, x) => {
				const [q, r] = riega(i);
				const e = entra(t, cae + 0.45 + 0.8 * q, 0.12, 1.4);
				if (e < 0.02) return false;
				x.position.set(PX + (r - 0.5) * 2.3, 0.07, 0.3 + 0.75 * q);
				x.rotation.set(-0.35, 0, i * 1.3);
				x.scale.setScalar(0.14 * e);
			});
		},
	};
}

export function escenaNovia(o: Mesa): Escena {
	const {E, act, polari, niebla, X} = o;
	const lugar = o.lugares.muelle();
	const extra = new THREE.Group();
	const m = maleta(TINTAS, '#C0703A', 1.12);
	m.position.set(PX + 0.02, 0.43, 0.02);
	const lagrimas = gotasLlanto();
	const roto = new CorazonRoto();
	const suelo = piedras(46, 5);
	const barras = rejas(1.62, 2.5);
	const polvo = crearPolvo(91, ['#FFFFFF', '#E9DCC4', '#D8CBE8']);
	extra.add(m, lagrimas.c.mesh, roto.g, suelo.mesh, barras, polvo.mesh);
	const s = sentado(polari);
	const a = {
		k: act(polari, E.c14 - 0.3, E.c16 + 0.2, [
			{t: E.c14 - 0.3, corte: true, q: {x: PX, z: 0.22, baja: s, manoI: [-0.3, 0.3], manoD: [0.3, 0.3], formaI: A, formaD: A, ojos: 'normal', cejas: 1, gesto: -0.9, cabeza: -0.1, curva: -0.1, anchoBoca: 0.12, pupila: [0, 1]}},
			{t: E.pelear - 0.04, d: 0.06, v: 1.3, q: {manoI: [-0.02, 0.02], formaI: PU, manoD: [0.02, 0.0], formaD: PU, curva: 0.12, cabeza: 0.12, pupila: [0, 0]}},
			{t: E.novia2 - 0.04, d: 0.05, v: 1.5, q: {manoI: [-0.36, 0.24], formaI: A, manoD: [0.34, 0.3], formaD: A, curva: -0.16, cabeza: -0.12, ojos: 'normal', pupila: [0, 1], hombros: 0.04}},
			{t: E.c15 + 0.02, d: 0.08, q: {manoI: [-0.06, 0.2], formaI: PU, manoD: [0.08, 0.2], formaD: PU, curva: 0.1, cabeza: 0.1, gesto: -0.8, boca: 0.2, pupila: [0, 0]}},
			{t: E.carcel + 0.04, d: 0.05, v: 1.5, q: {ojos: 'susto', manoI: [-0.2, 0.16], manoD: [0.2, 0.16], curva: 0, cabeza: 0, boca: 0.4, cejas: 0.8}},
			{t: E.caso, d: 0.08, q: {ojos: 'normal', gesto: -0.7, boca: 0, cejas: 1, cabeza: 0.1}},
		], 'K'),
		i: act(niebla, E.c14 - 0.3, E.c16 + 0.2, [
			{t: E.c14 - 0.3, corte: true, q: {x: -0.72, z: 0.45, mira: 0.6, manoI: [-0.2, 0.05], formaI: PU, manoD: [0.2, -0.26], formaD: PU, objD: -2.6, cejas: 0.4, gesto: -0.3, pupila: [1, -0.2]}},
			{t: E.novia2 + 0.04, d: 0.08, v: 1.3, q: {manoI: [0.3, 0.1], formaI: G, brazoIFrente: true, tronco: 0.1, curva: 0.06, cejas: 0.6}},
			{t: E.c15 + 0.06, d: 0.08, q: {brazoIFrente: false, manoI: [-0.3, 0.24], formaI: SE, tronco: 0, mira: 0.2, cejas: -0.6, gesto: 0.5, cejasSuben: 0.6, pupila: [0.3, 0]}},
			{t: E.carcel - 0.12, d: 0.06, v: 1.3, q: {manoI: [-0.24, 0.42]}},
			{t: E.carcel, d: 0.04, v: 1.7, seco: true, q: {manoI: [-0.34, 0.0], formaI: A, curva: 0.08}},
			{t: E.caso, d: 0.08, q: {manoI: [-0.02, 0.44], formaI: G, brazoIFrente: true, mira: 0, gesto: 0.9, cabeza: 0.1, pupila: [0, 0], cejas: -0.3}},
			{t: E.cerrado + 0.04, d: 0.06, v: 1.3, q: {manoI: [-0.34, 0.36], formaI: A, brazoIFrente: false, ojoD: 'feliz', cabeza: -0.05, curva: -0.06}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			X.lupa.visible = true;
			X.panuelo.visible = t > E.novia2 - 0.1 && t < E.c15 + 0.1;
			polari.poner({...a.k.en(t), tono: MUELLE}, c);
			o.inspector({...a.i.en(t), tono: MUELLE}, c, t, 0.05);
			// el sombrero saluda cuando cierra el caso
			niebla.saluda(brinco(t, E.caso + 0.06, E.cerrado + 0.42));
			const q = o.donde(polari.cara);
			lagrimas.poner(t - E.c14 + 0.7, [q[0], q[1] + 0.02, q[2] + 0.08], 1.15 * (1 - prog(t, E.carcel - 0.1, E.carcel + 0.1)));
			roto.g.position.set(q[0], q[1] + 0.72, q[2] - 0.05);
			roto.g.position.y += 0.03 * Math.sin(t * 5);
			roto.poner(1.35 * entra(t, E.pelear - 0.1, 0.2, 2) * (1 - prog(t, E.c15 + 0.3, E.c15 + 0.44)), easeOutCubic(prog(t, E.novia2, E.novia2 + 0.16)));
			suelo.poner((i, x) => {
				const [u, r] = riega(i);
				x.position.set(PX + (r - 0.5) * 2.3, 0.07, 0.3 + 0.75 * u);
				x.rotation.set(-0.35, 0, i * 1.3);
				x.scale.setScalar(0.14);
			});
			// las rejas caen de golpe
			const k = clamp((t - E.carcel + 0.16) / 0.16);
			barras.visible = k > 0;
			barras.position.set(PX, lerp(5, 0, k * k) + 0.1 * brinco(t, E.carcel, E.carcel + 0.14), 0.62);
			if (t > E.carcel) polvo.poner(t - E.carcel, [PX, 0.08, 0.7], 0.5, 0.02);
			else polvo.apagar();
		},
	};
}
