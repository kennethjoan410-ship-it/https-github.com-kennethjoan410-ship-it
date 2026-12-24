import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {crearAstillas, crearAterrizaje, crearMareo} from '../../../coco/efectos';
import {clamp, easeOutBack, lerp, prog} from '../../../util';
import {DESMAYO, MAZO, SACA} from '../eventos';
import {ESTRADO} from '../lugares';
import {A, brinco, type Escena, G, type Mesa, PU, RE, SE, SO, vibra} from '../mesa';

/* El juzgado: la multa más chiquita del mundo… y con qué la paga. */

/** 14. «Le dieron un año y un día… y una multa de UN dólar» */
export function escenaMulta(o: Mesa): Escena {
	const {E, act, juez, abuelito, agente, X} = o;
	const lugar = o.lugares.juzgado();
	const extra = new THREE.Group();
	const golpes = MAZO(E);
	const chispas = golpes.map((_, i) => crearAstillas(3 + i));
	extra.add(...chispas.map((x) => x.mesh));
	const t0 = E.c14 - 0.3;
	const t1 = E.c15 + 0.2;
	const a = {
		j: act(juez, t0, t1, [
			{t: t0, corte: true, q: {x: 0, z: ESTRADO.z, manoI: [-0.3, -0.08], formaI: PU, manoD: [0.34, 0.24], formaD: SO, objD: 0.4, gesto: -0.6, cejas: -0.4, habla: 0}},
			...golpes.flatMap((e) => [
				{t: e - 0.16, d: 0.07, v: 1.6, q: {manoD: [0.3, 0.42] as [number, number], objD: 0.7, tronco: -0.06, curva: -0.06}},
				{t: e - 0.05, d: 0.05, v: 2.4, seco: true, q: {manoD: [0.36, -0.12] as [number, number], objD: -1.35, tronco: 0.05, curva: 0.08}},
				{t: e + 0.2, d: 0.1, q: {manoD: [0.36, -0.02] as [number, number], objD: -0.7, tronco: 0, curva: 0}},
			]),
			{t: E.multaDolar, d: 0.08, v: 1.4, q: {manoI: [-0.24, 0.26], formaI: SE, gesto: -0.3}},
		]),
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: 0.62, z: 0.6, manoI: [0.08, -0.06], formaI: G, manoD: [-0.08, -0.06], formaD: G, codoI: [-1, -0.3], codoD: [1, -0.3], gesto: 0.2, cejas: 0.9, mira: -0.3, pupila: [-0.5, 0.8]}},
			{t: golpes[0] + 0.03, d: 0.05, v: 1.6, q: {ojos: 'susto', cejasSuben: 1, hombros: 0.05, curva: -0.06}},
			{t: golpes[1] + 0.03, d: 0.05, v: 1.6, q: {curva: 0.05, cabeza: 0.1}},
			{t: E.yUna, d: 0.1, q: {ojos: 'normal', hombros: 0, cejas: 0.6, pupila: [-0.4, 0.9], cabeza: -0.08}},
			{t: golpes[2] + 0.12, d: 0.08, v: 1.4, q: {mira: 0, pupila: [0, 0], gesto: 1, ojos: 'feliz', manoI: [-0.2, 0.02], formaI: A, manoD: [0.2, 0.02], formaD: A, cejasSuben: 0.6}},
		]),
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: -0.78, z: 0.35, manoI: [-0.22, -0.08], formaI: PU, codoI: [-1, 0.2], manoD: [0.22, -0.08], formaD: PU, codoD: [1, 0.2], gesto: 0.8, cejas: -0.3, mira: 0.4}},
			{t: golpes[2] + 0.06, d: 0.07, v: 1.5, q: {manoI: [-0.28, 0.16], formaI: A, manoD: [0.28, 0.16], formaD: A, ojos: 'susto', gesto: -0.6, boca: 0.6, cejasSuben: 1, cejas: 0.7}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const ultimo = golpes[2];
			X.mazo.visible = true;
			juez.gesto(0.4 * prog(t, E.multaDolar, E.multaDolar + 0.1), 0.9);
			const g = golpes.reduce((k, e) => k + vibra(t, e, 7, 26), 0);
			juez.poner({...a.j.en(t), y: ESTRADO.y}, c);
			chispas.forEach((x, i) => x.poner(t - golpes[i], [0.66, 1.12, -0.36], 0.32, 1.09));
			abuelito.vida(t);
			abuelito.poner({...a.h.en(t), y: 0.05 * golpes.reduce((k, e) => k + brinco(t, e, e + 0.18), 0)}, c);
			agente.barba(0.5, 0.05 * g);
			agente.pon(0.06 * golpes.reduce((k, e) => k + brinco(t, e, e + 0.2), 0));
			agente.baja(prog(t, ultimo + 0.1, ultimo + 0.2));
			agente.poner(a.a.en(t), c);
		},
	};
}

/** 15. «Y la pago con uno de estos»: ¡es otro billete feo! */
export function escenaPago(o: Mesa): Escena {
	const {E, act, juez, abuelito, agente, billete, papel} = o;
	const lugar = o.lugares.juzgado();
	const extra = new THREE.Group();
	const brilla = new Destellos(18, 4, 1.1, 0.8);
	const polvo = crearAterrizaje(7);
	const mareo = crearMareo();
	extra.add(brilla.c.mesh, polvo.g, mareo.raiz);
	const saca = SACA(E);
	const [cae, pega] = DESMAYO(E);
	const t0 = E.c15 - 0.3;
	const t1 = E.c16 + 0.2;
	const HX = 0.44;
	const BX = -0.16;
	const AX = -0.74;
	const a = {
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: HX, z: 0.75, manoD: [0.2, 0.02], formaD: RE, manoI: [-0.04, -0.12], formaI: PU, gesto: 0.8, mira: -0.2, cejas: 0.5}},
			{t: E.pago - 0.04, d: 0.08, v: 1.3, q: {manoD: [0.18, 0.18], formaD: SE, cabeza: -0.1, cejasSuben: 1}},
			{t: saca - 0.06, d: 0.06, v: 1.9, q: {manoI: [-0.25, 0.1], formaI: A, giroI: 0.7, manoD: [0.2, -0.06], formaD: PU, tronco: 0.08, cabeza: 0.08, gesto: 1}},
			{t: E.estos, d: 0.08, q: {ojos: 'feliz', cabeza: -0.1, boca: 0.5}},
		], 'H'),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 1, ojos: 'normal', manoI: [-0.09, -0.12], formaI: PU, manoD: [0.05, 0.1], formaD: A}},
			{t: saca + 0.1, d: 0.06, v: 1.7, q: {manoI: [-0.08, 0.22], formaI: A, manoD: [0.08, 0.22], formaD: A, ojos: 'feliz', boca: 0.7}},
			{t: E.estos - 0.04, d: 0.07, v: 1.5, q: {manoI: [-0.09, -0.12], formaI: PU, manoD: [0.05, 0.28], ojos: 'normal', giroD: 0.4, boca: 0.4}},
			{t: E.estos + 0.16, d: 0.07, v: 1.5, q: {giroD: -0.4}},
			{t: E.estos + 0.32, d: 0.07, v: 1.5, q: {giroD: 0.4}},
		]),
		j: act(juez, t0, t1, [
			{t: t0, corte: true, q: {x: 0, z: ESTRADO.z, manoI: [-0.26, -0.06], formaI: PU, manoD: [0.26, -0.06], formaD: PU, gesto: -0.4, pupila: [-0.4, -0.9]}},
			{t: saca + 0.12, d: 0.07, v: 1.6, q: {ojos: 'susto', gesto: -0.6, boca: 0.8, manoI: [-0.34, 0.14], formaI: A, manoD: [0.34, 0.14], formaD: A, curva: -0.08}},
			{t: E.estos + 0.12, d: 0.08, v: 1.5, q: {manoI: [0.12, 0.2], formaI: A, manoD: [0.3, -0.04], formaD: RE, codoI: [-1, -0.5], ojos: 'dormido', boca: 0.1, cabeza: 0.16, curva: 0.06}},
		]),
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: AX, z: 0.35, manoI: [-0.2, -0.12], formaI: RE, manoD: [0.2, -0.12], formaD: RE, mira: 0.6, pupila: [0.8, -0.5], gesto: 0}},
			{t: saca + 0.1, d: 0.06, v: 1.6, q: {ojos: 'susto', gesto: -0.6, boca: 0.9, manoI: [-0.3, 0.2], formaI: A, manoD: [0.3, 0.2], formaD: A, cejasSuben: 1}},
			{t: cae, d: 0.06, q: {ojos: 'dormido', manoI: [-0.3, 0.34], manoD: [0.3, 0.34], boca: 0.3, pupila: [0, 0]}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const k = easeOutBack(clamp((t - saca) / 0.22), 1.7);
			juez.gesto(prog(t, saca + 0.1, saca + 0.18), 0, prog(t, saca + 0.24, saca + 0.36));
			juez.poner({...a.j.en(t), y: ESTRADO.y}, c);
			abuelito.vida(t);
			abuelito.poner(a.h.en(t), c);
			// el agente se va de espaldas, tieso como tabla
			const d = prog(t, cae, pega);
			const f = d * d;
			agente.barba(0.5, 0.3 * d);
			agente.baja(1);
			agente.pon(0.5 * brinco(t, cae, pega + 0.1) + 0.02, -0.7 * d);
			agente.poner({...a.a.en(t), giro: 1.46 * f + 0.05 * vibra(t, pega, 6, 26), y: 0.12 * f, x: AX + 0.02 * d, z: 0.35 + 0.8 * d}, c);
			polvo.poner(t - pega, [AX + 0.75, 0.04, 0.9], 0.6, 0.9);
			mareo.actualizar(t, prog(t, pega, pega + 0.12), [AX + 1.42, 0.52, 1.25], c);
			if (t > saca - 0.02) billete.poner({...a.b.en(t), x: lerp(HX - 0.2, BX, k), y: lerp(0.66, 0.9, k) + 0.02 * Math.sin(t * 7), z: 0.95, escala: 0.66 * Math.max(0.15, k), giro: 0.07 * Math.sin(t * 6), onda: 0.35, fase: t * 9}, c);
			brilla.poner(t, [BX, 0.95, 0.8], brinco(t, saca, saca + 1.0));
		},
	};
}
