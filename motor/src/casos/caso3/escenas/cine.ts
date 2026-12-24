import * as THREE from 'three';
import {crearConfeti} from '../../../coco/efectos';
import {easeInOutSine, lerp, prog} from '../../../util';
import {Billete} from '../billete';
import {FLASHES, GANA} from '../eventos';
import {A, brinco, type Escena, type Mesa, PAZ, PU, SE, TINTAS, vibra} from '../mesa';
import {Balanza, Camarita} from '../utileria';

/* La noche de estreno: el abuelito estrella de cine, y la balanza de lo que ganó. */

export const destello = (t: number, fl: number[]) => fl.reduce((k, e) => Math.max(k, t < e ? 0 : Math.exp(-(t - e) * 11)), 0);

/** 16. «Y con la película de su caso…» */
export function escenaEstreno(o: Mesa): Escena {
	const {E, act, abuelito, billete, papel} = o;
	const lugar = o.lugares.cine();
	const extra = new THREE.Group();
	const fl = FLASHES(E);
	const cams = [[-1.12, 0.62, 1.55, 1], [1.12, 0.58, 1.6, -1], [-0.98, 0.44, 2.25, 1], [1.0, 0.42, 2.3, -1]].map(([x, y, z, l], i) => {
		const k = new Camarita(TINTAS, l);
		k.g.position.set(x, y, z);
		extra.add(k.g);
		return {k, x, y, i};
	});
	const t0 = E.c16 - 0.3;
	const t1 = E.gano + 0.2;
	const llega = E.pelicula + 0.1;
	const a = {
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: -0.36, z: -0.9, manoI: [-0.24, 0.16], formaI: A, manoD: [0.2, -0.04], formaD: PU, gesto: 1, boca: 0.2}},
			{t: E.c16 + 0.3, d: 0.08, q: {manoI: [-0.26, 0.22], giroI: 0.4}},
			{t: E.c16 + 0.55, d: 0.08, q: {giroI: -0.4}},
			{t: llega, d: 0.07, v: 1.6, q: {giroI: 0, manoI: [-0.2, -0.04], formaI: PU, codoI: [-1, 0.2], manoD: [0.2, 0.22], formaD: PAZ, cabeza: -0.1, cadera: 0.05, boca: 0.4}},
			{t: E.caso, d: 0.07, v: 1.5, q: {manoI: [-0.24, 0.24], formaI: SE, manoD: [0.2, -0.04], formaD: PU, codoD: [1, 0.2], cabeza: 0.12, cadera: -0.05}},
		], 'H', [{t0: E.c16 - 0.4, t1: llega - 0.02, de: [-0.36, -0.9], a: [-0.36, 0.55], paso: 0.24}]),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 1, manoI: [-0.08, -0.12], formaI: PU, manoD: [0.05, 0.24], formaD: A}},
			{t: llega + 0.04, d: 0.07, v: 1.6, q: {manoD: [-0.02, 0.24], formaD: PAZ, manoI: [-0.08, -0.12], boca: 0.5}},
			{t: E.caso + 0.02, d: 0.07, v: 1.5, q: {manoI: [-0.02, 0.24], formaI: A, manoD: [0.04, 0.26], formaD: A}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			for (const {k, x, y, i} of cams) {
				k.poner(destello(t, [fl[i % fl.length], fl[(i + 2) % fl.length] + 0.06]));
				k.g.position.set(x, y + 0.02 * Math.sin(t * 6 + i * 2), k.g.position.z);
				k.g.rotation.z = (x < 0 ? -1 : 1) * 0.06 + 0.02 * Math.sin(t * 5 + i);
			}
			abuelito.vida(t);
			abuelito.lentesCine.visible = true;
			const q = a.h.en(t);
			abuelito.poner(q, c);
			billete.g.visible = true;
			const k = easeInOutSine(prog(t, E.c16 - 0.4, llega));
			const anda = t < llega ? Math.sin(t * 15) : 0.25;
			billete.poner({...a.b.en(t), x: lerp(0.4, 0.48, k), z: lerp(-0.8, 0.62, k), y: Billete.PIES * 0.78 + (t < llega ? 0.03 * Math.abs(Math.cos(t * 15)) : 0), escala: 0.78, anda, onda: 0.3, fase: t * 8, giro: 0.05 * Math.sin(t * 7)}, c);
			billete.lentes.visible = true;
		},
	};
}

/** 16b. «…ganó MÁS que con sus billetes» */
export function escenaBalanza(o: Mesa): Escena {
	const {E, act, billete, papel, abuelito} = o;
	const lugar = o.lugares.cine();
	const extra = new THREE.Group();
	const bal = new Balanza(TINTAS);
	const conf = crearConfeti(8);
	extra.add(bal.g, conf.mesh);
	const BX = 0.1;
	const BZ = 1.1;
	const K = 1.12;
	bal.g.position.set(BX, 0, BZ);
	bal.g.scale.setScalar(K);
	const gana = GANA(E);
	const t0 = E.gano - 0.3;
	const t1 = E.c17 + 0.2;
	const a = {
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 1, ojos: 'medio', cejasSuben: 0.6, manoI: [-0.08, -0.12], formaI: PU, manoD: [0.08, -0.12], formaD: PU}},
			{t: gana - 0.02, d: 0.04, v: 2, q: {ojos: 'susto', gesto: -0.8, boca: 0.9, cejas: 1, cejasSuben: 1, manoI: [-0.06, 0.24], manoD: [0.06, 0.24], formaI: A, formaD: A}},
		]),
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: BX, z: 1.72, manoI: [-0.2, -0.04], formaI: PU, codoI: [-1, 0.2], manoD: [0.2, -0.04], formaD: PU, codoD: [1, 0.2], gesto: 1, mira: -0.5}},
			{t: gana + 0.12, d: 0.07, v: 1.6, q: {manoI: [-0.24, 0.24], manoD: [0.24, 0.24], formaD: A, boca: 0.7, mira: 0}},
			{t: E.susBilletes, d: 0.09, q: {manoI: [-0.26, 0.14], manoD: [0.2, 0.28], cabeza: 0.1}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			// el carrete y las monedas caen en el plato vacío
			const cae = prog(t, gana - 0.2, gana);
			bal.der.visible = t > gana - 0.2;
			bal.der.position.y = -0.5 + 1.5 * (1 - cae * cae);
			const u = t - gana;
			const inc = u < 0 ? -0.75 : 1 - 1.75 * Math.exp(-u * 9) * Math.cos(u * 15);
			bal.poner(inc, 0.05 * vibra(t, gana, 4, 16));
			// el billete iba muy sentado… y sale disparado
			const ang = 0.42 * 0.75;
			const px = BX - K * Balanza.BRAZO * Math.cos(ang);
			const py = K * (1.2 - Balanza.BRAZO * Math.sin(ang) - 0.5);
			const q = a.b.en(t);
			const v = Math.max(0, u - 0.03);
			billete.poner({...q, x: px - 0.5 * v, y: py + 0.36 + (u > 0 ? 4.6 * v - 3.2 * v * v : 0), z: BZ + 0.12, escala: 0.62, giro: -5.5 * v, onda: 0.2 + (u > 0 ? 1 : 0), fase: t * 12}, c);
			conf.poner(u - 0.05, [BX + 0.6, 1.0, BZ - 0.2], 0.5);
			abuelito.vida(t);
			abuelito.lentesCine.visible = true;
			abuelito.poner({...a.h.en(t), y: 0.12 * brinco(t, gana + 0.1, gana + 0.36) + 0.1 * brinco(t, E.susBilletes, E.susBilletes + 0.26)}, c);
		},
	};
}
