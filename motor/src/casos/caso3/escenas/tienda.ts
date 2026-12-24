import * as THREE from 'three';
import type {P2} from '../../../banco/figuras';
import {Destellos} from '../../../carcel/utileria';
import {crearPuf} from '../../../coco/efectos';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../../util';
import type {PoseB} from '../billete';
import {AUREOLA, AVION, AZOTA, CLIN, SELLA} from '../eventos';
import {MOSTRADOR} from '../lugares';
import {A, brinco, entra, type Escena, G, type Mesa, PU, RE, SE, SO, TINTAS, vibra} from '../mesa';
import {avion} from '../utileria';

/* La tienda de la esquina: el grito, la prueba del papel corriente y el recuerdo de cómo pagaba. */

/** altura del centro del billete cuando está parado en el mostrador */
const PARADO = MOSTRADOR + 0.235;

/** 1. «¡Este billete es FALSO! ¡Y está feísimo!» */
export function escenaGrito(o: Mesa): Escena {
	const {E, act, tendera, billete, papel} = o;
	const lugar = o.lugares.tienda();
	lugar.fia.visible = false;
	const t0 = -0.8;
	const t1 = E.c2 + 0.2;
	const pega = AZOTA(E);
	const sella = SELLA(E);
	const a = {
		t: act(tendera, t0, t1, [
			{t: t0, corte: true, q: {x: -0.04, z: -0.3, y: 0.2, manoD: [0.17, 0.4], formaD: SO, manoI: [-0.3, 0.02], formaI: PU, codoI: [-1, 0.2], ojos: 'medio', cejas: -0.5, gesto: -0.5, mira: 0.4, pupila: [1, 0.6], cabeza: 0.08}},
			{t: pega - 0.1, d: 0.06, v: 2, seco: true, q: {manoD: [0.16, 0.0], formaD: A, manoI: [-0.2, 0.0], formaI: A, ojos: 'normal', mira: 0, pupila: [0, -0.8], tronco: 0, curva: 0.12, cejas: -0.8, cabeza: 0}},
			{t: sella - 0.16, d: 0.06, v: 1.9, q: {manoI: [-0.36, 0.32], manoD: [0.36, 0.32], formaI: A, formaD: A, ojos: 'susto', pupila: [0, 0], cejas: 0.9, cejasSuben: 1, anchoBoca: 0.125, curva: -0.1, hombros: 0.03, tiembla: 0.7}},
			{t: E.yEsta - 0.02, d: 0.08, q: {manoI: [-0.28, 0.02], formaI: A, manoD: [0.24, 0.1], formaD: SE, giroD: -0.9, ojos: 'medio', cejas: -0.4, cejasSuben: 0, pupila: [0.3, -0.9], anchoBoca: 0.1, tiembla: 0, hombros: 0, curva: 0.05, cabeza: 0.1}},
			{t: E.feisimo + 0.04, d: 0.07, v: 1.6, q: {manoI: [-0.33, 0.12], manoD: [0.3, 0.16], formaD: A, giroD: 0, ojos: 'dormido', gesto: -1, cejas: -0.8, cabeza: -0.16, tronco: -0.1, curva: -0.08, cejasSuben: 0.3}},
		], 'E'),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {ojos: 'susto', gesto: -0.4, boca: 0.8, cejas: 0.9, manoI: [-0.13, 0.13], formaI: A, manoD: [0.13, 0.13], formaD: A, giro: -0.22}},
			{t: pega + 0.04, d: 0.06, v: 1.6, q: {giro: 0, boca: 0.05, gesto: 0.5, ojos: 'normal', mira: 0.7, pupila: [0.9, 0.2], cejas: 0.6, manoI: [-0.09, -0.13], formaI: PU, manoD: [0.09, -0.13], formaD: PU}},
			{t: pega + 0.4, d: 0.07, q: {mira: -0.7, pupila: [-0.9, 0.2]}},
			{t: sella - 0.02, d: 0.04, v: 1.9, q: {mira: 0, pupila: [0, 0], ojos: 'susto', gesto: -0.8, boca: 0.5, cejas: 1, cejasSuben: 1, manoI: [-0.02, 0.16], manoD: [0.02, 0.16], formaI: A, formaD: A, tiembla: 1}},
			// se arregla para la foto… y no le sale
			{t: sella + 0.42, d: 0.08, q: {ojos: 'medio', gesto: 1, boca: 0.2, cejas: -0.3, cejasSuben: 0.6, manoI: [-0.09, -0.12], formaI: PU, manoD: [-0.14, 0.05], formaD: SE, giroD: 0.5, tiembla: 0, giro: 0.1}},
			{t: E.feisimo + 0.06, d: 0.05, v: 1.8, q: {ojos: 'susto', gesto: -0.9, boca: 0.6, cejas: 1, cejasSuben: 1, giro: -0.06, manoI: [-0.06, 0.12], manoD: [0.06, 0.12], formaI: A, formaD: A, giroD: 0}},
			{t: E.feisimo + 0.34, d: 0.08, q: {ojos: 'dormido', boca: 0.85, gesto: -1, manoI: [0.16, -0.02], manoD: [-0.16, -0.02], formaI: PU, formaD: PU, tiembla: 0.8}},
		]),
	};
	const puf = crearPuf(3);
	const extra = new THREE.Group();
	extra.add(puf.mesh);
	return {
		lugar,
		extra,
		poner(t, c) {
			const golpe = Math.max(vibra(t, pega, 7, 26), 0.7 * vibra(t, sella, 6, 24));
			const susto = Math.max(1 - prog(t, pega, pega + 0.4), prog(t, sella - 0.05, sella) * (1 - prog(t, sella + 0.3, sella + 0.7)));
			lugar.poner(t, t < pega ? 0 : susto, 0);
			tendera.brinca(prog(t, sella - 0.06, sella + 0.02) * (1 - prog(t, sella + 0.35, sella + 0.6)), t);
			tendera.suelo = 0.2;
			tendera.poner({...a.t.en(t), y: 0.2 + 0.07 * brinco(t, sella - 0.08, sella + 0.2)}, c);
			// el billete baja de golpe, se aplasta y rebota
			const cae = prog(t, pega - 0.14, pega) ** 3;
			const llora = prog(t, E.feisimo + 0.24, E.feisimo + 0.4);
			const est = t < pega ? 1 : 1 - 0.42 * Math.exp(-(t - pega) * 13) * Math.cos((t - pega) * 30) + 0.1 * golpe;
			const q: PoseB = {...a.b.en(t), x: lerp(0.2, 0.03, cae), y: lerp(1.5, PARADO, cae) - 0.235 * 0.92 * (1 - est) + 0.12 * brinco(t, sella - 0.02, sella + 0.24), z: lerp(0.2, 0.6, cae), escala: 0.94, estira: est, onda: t < pega ? 1.2 : 0.25 + 1.4 * Math.abs(golpe), fase: t * 9, llora, rubor: 0.6 + 0.8 * llora};
			if (t < pega) q.manoI = q.manoD = undefined;
			billete.poner(q, c);
			puf.poner(t - pega, [0.03, MOSTRADOR + 0.06, 0.36], 0.62);
		},
	};
}

/** curva de cuatro puntos y hacia dónde va */
const curva = (ps: P2[], k: number): [P2, number] => {
	const b = (u: number): P2 => {
		const v = 1 - u;
		return [0, 1].map((i) => v * v * v * ps[0][i] + 3 * v * v * u * ps[1][i] + 3 * v * u * u * ps[2][i] + u * u * u * ps[3][i]) as P2;
	};
	const a = b(clamp(k));
	const d = b(clamp(k + 0.02));
	const e = k > 0.97 ? b(clamp(k - 0.02)) : a;
	return [a, k > 0.97 ? Math.atan2(a[1] - e[1], a[0] - e[0]) : Math.atan2(d[1] - a[1], d[0] - a[0])];
};
export const NARIZ: [number, number, number] = [-0.42, 1.56, 1.34];
/** 5. «Pista uno: papel corriente»: el billete se dobla solo en avioncito… y va directo a la nariz */
export function escenaPapel(o: Mesa): Escena {
	const {E, act, niebla, billete, papel, lupa, X} = o;
	const lugar = o.lugares.tienda();
	lugar.fia.visible = false;
	const extra = new THREE.Group();
	const av = avion(TINTAS);
	const puf = crearPuf(5);
	const estela = new Destellos(12, 4, 0.5, 0.4, '#FFFFFF');
	extra.add(av, puf.mesh, estela.c.mesh);
	const [dobla, pega] = AVION(E);
	const t0 = E.c5 - 0.3;
	const t1 = E.c6 + 0.2;
	const a = {
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: -0.55, z: 1.15, manoD: [0.3, 0.02], formaD: PU, objD: -0.35, brazoDFrente: true, manoI: [-0.24, -0.16], formaI: PU, mira: 0.8, pupila: [0.9, -0.5], cejas: -0.6, tronco: 0.08, cabeza: 0.06}},
			{t: dobla + 0.04, d: 0.07, v: 1.6, q: {manoD: [0.32, -0.14], ojos: 'susto', cejas: 0.6, cejasSuben: 1, tronco: -0.04, cabeza: -0.08, pupila: [0.8, 0.8]}},
			{t: dobla + 0.3, d: 0.08, q: {pupila: [-0.4, 1], mira: 0, manoI: [-0.28, 0.08], formaI: A}},
			{t: pega - 0.03, d: 0.03, v: 2, seco: true, q: {mira: 0, cabeza: -0.24, tronco: -0.12, curva: -0.12, ojos: 'dormido', cejas: -0.6, cejasSuben: 0, manoI: [-0.38, 0.2], manoD: [0.4, 0.1]}},
			{t: pega + 0.17, d: 0.08, q: {cabeza: 0, tronco: 0, curva: 0, ojos: 'medio', pupila: [0.1, -0.5], cejas: -0.3, gesto: -0.7, manoI: [-0.2, -0.2], formaI: RE, manoD: [0.24, -0.24]}},
		], 'I'),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 0.8, ojos: 'medio', cejasSuben: 0.6, manoI: [-0.09, -0.12], formaI: PU, manoD: [0.09, -0.12], formaD: PU, mira: -0.6, pupila: [-0.8, 0.3]}},
			{t: E.papel - 0.12, d: 0.08, v: 1.6, q: {gesto: 1, ojos: 'feliz', boca: 0.6, manoI: [-0.03, 0.18], manoD: [0.03, 0.18], formaI: A, formaD: A}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			X.lupa.visible = true;
			lupa.g.scale.setScalar(0.95);
			lupa.ve(1, 0.9, -0.3, brinco(t, E.c5 + 0.3, E.c5 + 0.44));
			o.inspector(a.i.en(t), c, t, 0.04 + 0.3 * brinco(t, pega, pega + 0.4));
			const x0 = 0.46;
			const y0 = PARADO;
			if (t < dobla) {
				const g = prog(t, dobla - 0.14, dobla);
				billete.poner({...a.b.en(t), x: x0, y: y0 + 0.16 * g, z: 0.8, escala: 0.92 * (1 - 0.25 * g), giro: g * 1.6, onda: 0.2 + g, fase: t * 9}, c);
			}
			puf.poner(t - dobla + 0.03, [x0, y0 + 0.12, 0.84], 0.5);
			av.visible = t >= dobla;
			const k = easeInOutSine(prog(t, dobla, pega)) * 0.35 + 0.65 * prog(t, dobla, pega);
			const [ps, ang] = curva([[x0, y0 + 0.16], [1.5, 2.3], [0.1, 3.0], [NARIZ[0] + 0.3, NARIZ[1]]], k);
			if (t < pega) {
				av.position.set(ps[0], ps[1], lerp(0.84, NARIZ[2], k));
				av.rotation.z = ang;
				av.scale.set(0.82, 0.82 * (Math.cos(ang) < 0 ? -1 : 1), 1);
			} else {
				// clavado en la nariz: tiembla como dardo
				const g = -0.24 * Math.exp(-(t - pega) * 7);
				av.position.set(NARIZ[0] + 0.3 + g * 0.3, NARIZ[1] + 0.03 * vibra(t, pega, 5, 40), NARIZ[2]);
				av.rotation.z = Math.PI + 0.16 * vibra(t, pega, 4.5, 46);
				av.scale.set(0.82, -0.82, 1);
			}
			estela.poner(t, [av.position.x + 0.2, av.position.y, av.position.z - 0.02], t > dobla && t < pega ? 0.7 : 0);
		},
	};
}

/** 13. «Solo daba UNO… así nadie perdía más de un dólar» */
const CAJA = 0.84;
export function escenaUno(o: Mesa): Escena {
	const {E, act, abuelito, tendera, billete, papel, X} = o;
	const lugar = o.lugares.tienda();
	lugar.cajaDerecha(CAJA);
	const extra = new THREE.Group();
	const brilla = new Destellos(16, 9, 1.1, 0.9);
	extra.add(brilla.c.mesh);
	const clin = CLIN(E);
	const au = AUREOLA(E);
	const t0 = E.c13 - 0.3;
	const t1 = E.c14 + 0.2;
	const a = {
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: -0.36, z: 1.25, manoI: [-0.16, -0.1], formaI: RE, manoD: [0.12, 0.06], formaD: SO, objD: -0.2, mira: 0.3, gesto: 0.9}},
			{t: E.daba - 0.04, d: 0.08, v: 1.5, q: {manoD: [0.17, 0.33], objD: 0.1, mira: 0.6, pupila: [0.8, 0.8], tronco: -0.06, puntaI: -1}},
			{t: clin + 0.1, d: 0.08, v: 1.5, q: {manoD: [0.2, 0.16], formaD: SE, giroD: 0.5, manoI: [-0.2, -0.04], formaI: PU, mira: 0, pupila: [0, 0], cejasSuben: 0.8, tronco: 0, gesto: 1}},
			{t: au - 0.04, d: 0.1, q: {manoI: [0.1, -0.02], formaI: G, manoD: [-0.1, -0.02], formaD: G, codoI: [-1, -0.4], codoD: [1, -0.4], giroD: 0, ojos: 'feliz', cabeza: 0.12, cejas: 0.8, cejasSuben: 0.4}},
			{t: E.perdia - 0.05, d: 0.12, q: {cabeza: -0.12, ojos: 'normal', pupila: [0, 1], tronco: 0.04}},
			{t: E.unDolar - 0.1, d: 0.1, v: 1.3, q: {cabeza: 0.06, pupila: [0, 0], ojoI: 'normal', ojoD: 'dormido', manoI: [-0.24, 0.12], formaI: A, manoD: [0.24, 0.12], formaD: A, codoI: [-1, -0.2], codoD: [1, -0.2], hombros: 0.05, gesto: 1}},
		], 'H'),
		t: act(tendera, t0, t1, [
			{t: t0, corte: true, q: {x: 0.2, z: -0.3, y: 0.2, manoI: [-0.2, 0.0], formaI: RE, manoD: [0.2, -0.04], formaD: RE, mira: -0.6, pupila: [-0.9, -0.7], gesto: 0.7}},
			{t: clin - 0.3, d: 0.07, v: 1.5, q: {manoI: [-0.32, 0.04], formaI: A, tronco: -0.08, curva: 0.05}},
			{t: clin - 0.08, d: 0.06, v: 1.6, q: {manoI: [-0.14, -0.08], formaI: PU, manoD: [0.34, 0.08], formaD: A, tronco: 0.08, curva: 0, mira: 0.7, pupila: [0.9, -0.3]}},
			{t: clin + 0.3, d: 0.09, q: {manoD: [0.22, 0.0], formaD: PU, tronco: 0, ojos: 'feliz', gesto: 1}},
			{t: au + 0.1, d: 0.1, q: {manoI: [0.12, 0.08], formaI: G, manoD: [-0.12, 0.08], formaD: G, cabeza: 0.16, ojos: 'feliz', cejas: 0.8}},
			{t: E.unDolar - 0.02, d: 0.07, v: 1.5, q: {ojos: 'susto', gesto: -0.6, cabeza: -0.04, mira: 0.6, pupila: [0.9, -0.8], manoI: [-0.2, 0.06], formaI: A, manoD: [0.3, 0.1], formaD: A, cejasSuben: 1}},
		]),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 0.9, ojos: 'normal', manoI: [-0.09, -0.12], formaI: PU, manoD: [0.05, 0.22], formaD: A, mira: -0.4}},
			{t: E.unDolar - 0.04, d: 0.06, v: 1.6, q: {ojoI: 'dormido', ojoD: 'normal', gesto: 1, boca: 0.5, manoD: [0.02, 0.3], giro: -0.08}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const k = entra(t, clin, 0.16, 2) * (1 - prog(t, clin + 0.62, clin + 0.8));
			lugar.poner(t, 0.35 * Math.max(0, vibra(t, clin, 6, 20)), k);
			tendera.suelo = 0.2;
			tendera.poner(a.t.en(t), c);
			abuelito.vida(t);
			const s = entra(t, au, 0.24, 2.2);
			abuelito.aureola.visible = s > 0.01;
			abuelito.aureola.scale.setScalar(Math.max(0.01, s));
			abuelito.aureola.position.y = 0.44 + 0.02 * Math.sin(t * 5);
			X.billeteA.visible = t < clin - 0.2;
			abuelito.poner({...a.h.en(t), y: 0.05 * easeOutCubic(prog(t, au, au + 0.3)) + 0.02 * s * Math.sin(t * 4)}, c);
			brilla.poner(t, [-0.36, 1.25, 1.2], 0.9 * s);
			// el billete vuela de mano en mano, cae en la caja y ¡clin!, brinca encima muy orondo
			const v = prog(t, clin - 0.2, clin);
			const e = entra(t, clin + 0.03, 0.24, 1.9);
			if (v > 0 && t < clin) billete.poner({...a.b.en(t), manoI: undefined, manoD: undefined, x: lerp(-0.08, CAJA, v), y: lerp(1.12, 1.0, v) + 1.5 * v * (1 - v), z: 0.62, escala: 0.42, giro: -6.28 * v, onda: 0.8, fase: t * 20}, c);
			else if (e > 0.01) billete.poner({...a.b.en(t), x: CAJA, y: lerp(0.95, 1.4, e) + 0.05 * brinco(t, E.unDolar - 0.04, E.unDolar + 0.2), z: 0.5, escala: 0.62 * Math.max(0.3, e), onda: 0.2, fase: t * 6}, c);
		},
	};
}
