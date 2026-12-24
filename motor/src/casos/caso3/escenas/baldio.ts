import * as THREE from 'three';
import {sCaja} from '../../../banco/figuras';
import {pieza} from '../../../banco/monito';
import {crearPuf} from '../../../coco/efectos';
import {clamp, easeOutBack, lerp, prog} from '../../../util';
import {billetito, lluviaBilletes} from '../billete';
import {ASOMA, ESCARBA, HALLAN} from '../eventos';
import {A, brinco, entra, type Escena, type Mesa, PU, RE, SO, TINTAS, vibra} from '../mesa';

/* El terreno baldío con nieve: los niños hallan los billetes… y arman su partida. */

/** 10. «Hasta que unos niños encontraron los billetes» */
export function escenaNinos(o: Mesa): Escena {
	const {E, act, ninos, billete, papel} = o;
	const lugar = o.lugares.baldio();
	const extra = new THREE.Group();
	const nieve = ESCARBA(E).map((_, i) => crearPuf(3 + i));
	const lluvia = lluviaBilletes(31, 70, {fuera: [0.5, 2.6], arriba: [3.0, 6.0], grav: 3.4, vida: [1.6, 2.6], tam: [0.22, 0.34], riego: 0.22, roce: 1.3});
	extra.add(...nieve.map((x) => x.mesh), lluvia.mesh);
	const s = ESCARBA(E);
	const h = HALLAN(E);
	const t0 = E.c10 - 0.3;
	const t1 = E.c11 + 0.2;
	const X0 = 0.72;
	// llegan corriendo, escarban y… ¡sorpresa!
	const nino = (i: number, x: number, z: number, atraso: number, lado: 1 | -1) =>
		act(ninos[i], t0, t1, [
			{t: t0, corte: true, q: {x: x - 2.6, z: z + 0.3, manoI: [-0.2, 0.1], manoD: [0.2, 0.1], formaI: A, formaD: A, gesto: 1, boca: 0.5, mira: 0.6}},
			{t: s[0] - 0.12 + atraso, d: 0.06, v: 1.5, q: {x, z, mira: lado * 0.7, pupila: [lado * 0.9, -0.7], manoI: [-0.02 + lado * 0.1, -0.16], manoD: [0.02 + lado * 0.1, -0.12], tronco: lado * 0.2, baja: 0.05, boca: 0.2}},
			{t: s[1] + atraso, d: 0.05, v: 1.6, q: {manoI: [-0.2 + lado * 0.06, 0.04], manoD: [0.06, -0.18]}},
			{t: s[2] + atraso, d: 0.05, v: 1.6, q: {manoI: [-0.04 + lado * 0.1, -0.18], manoD: [0.2 + lado * 0.04, 0.06]}},
			{t: h - 0.02 + atraso * 0.5, d: 0.05, v: 1.9, q: {manoI: [-0.24, 0.24], manoD: [0.24, 0.24], ojos: 'susto', gesto: 0.8, boca: 1, tronco: -0.05 * lado, baja: 0, mira: 0, pupila: [0, 0.9], cejasSuben: 1}},
			{t: h + 0.42 + atraso, d: 0.08, q: {ojos: 'feliz', gesto: 1, boca: 0.7, manoI: [-0.26, 0.16], manoD: [0.2, 0.28], cabeza: 0.08 * lado}},
			{t: h + 0.86 + atraso, d: 0.08, q: {manoI: [-0.2, 0.28], manoD: [0.26, 0.14], cabeza: -0.08 * lado}},
		], undefined, [{t0: E.c10 - 0.1 + atraso, t1: s[0] - 0.14 + atraso, de: [x - 2.6, z + 0.3], a: [x, z], corre: 1}]);
	const a = {
		n: [nino(0, X0 - 0.72, 0.1, 0, 1), nino(1, X0 + 0.92, -0.05, 0.1, -1), nino(2, X0 - 0.2, 0.5, 0.18, 1)],
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {ojos: 'susto', gesto: -0.6, boca: 0.5, manoI: [0.12, -0.06], formaI: PU, manoD: [-0.12, -0.06], formaD: PU, tiembla: 2.4, hombros: 0.04}},
			{t: h + 0.62, d: 0.08, q: {ojos: 'medio', gesto: -0.4, cejas: 0.8, pupila: [0, -0.8]}},
			{t: E.billetes + 0.02, d: 0.07, v: 1.5, q: {manoI: [-0.08, 0.16], formaI: A, manoD: [0.08, 0.16], formaD: A, ojos: 'feliz', gesto: 1, boca: 0.6, tiembla: 0}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			a.n.forEach((n, i) => {
				const q = n.en(t);
				ninos[i].vida(t, 1);
				const at = [0, 0.1, 0.18][i];
				ninos[i].poner({...q, y: (q.y ?? 0) + 0.2 * brinco(t, h - 0.02 + at * 0.5, h + 0.28 + at * 0.5) + 0.12 * brinco(t, h + 0.42 + at, h + 0.68 + at) + 0.12 * brinco(t, h + 0.8 + at, h + 1.06 + at)}, c);
			});
			nieve.forEach((x, i) => x.poner(t - s[i], [X0 + (i - 1) * 0.3, 0.45, -0.5], 0.7));
			lluvia.poner(t - h, [X0 + 0.1, 0.5, -0.5], 1, 0.03);
			const k = easeOutBack(clamp((t - h) / 0.3), 1.6);
			if (t > h) billete.poner({...a.b.en(t), x: X0 + 0.12, y: lerp(0.4, 1.86, k) + 0.04 * Math.sin(t * 5), z: -0.42, escala: 0.98, onda: 0.4, fase: t * 9, giro: 0.12 * vibra(t, h, 4, 14), rubor: 1.2}, c);
		},
	};
}

/** 11. «¡Estamos jugando póker!» */
export function escenaPoker(o: Mesa): Escena {
	const {E, act, ninos, agente, billete, papel, X} = o;
	const lugar = o.lugares.baldio();
	const extra = new THREE.Group();
	// la mesa es un cajón de madera
	const caja = new THREE.Group();
	caja.add(pieza(TINTAS, sCaja(0.98, 0.46, 0.03, 0, 0.23), '#C98A4B', 0, 0.026, '#1A1512', true));
	for (const y of [0.12, 0.27]) caja.add(pieza(TINTAS, sCaja(0.94, 0.1, 0.01, 0, y), '#DDA05E', 1, 0.012));
	caja.add(pieza(TINTAS, sCaja(1.12, 0.075, 0.025, 0, 0.465), '#E8B06E', 2, 0.024));
	caja.position.set(0, 0, 0.62);
	extra.add(caja);
	// las apuestas: puros billetes feos
	const pila = Array.from({length: 7}, (_, i) => {
		const b = billetito('feo', undefined, 300);
		b.scale.setScalar(0.34);
		b.position.set(-0.17 + 0.055 * i, 0.55 + 0.022 * (i % 3), 0.66 + i * 0.006);
		b.rotation.z = (i % 2 ? 0.2 : -0.24) * (1 - 0.1 * i);
		extra.add(b);
		return b;
	});
	const sale = ASOMA(E);
	const t0 = E.c11 - 0.3;
	const t1 = E.c12 + 0.2;
	const a = {
		n: [
			act(ninos[0], t0, t1, [
				{t: t0, corte: true, q: {x: -0.74, z: 0.55, manoD: [0.1, 0.02], formaD: SO, manoI: [-0.2, -0.1], formaI: RE, gesto: 1, boca: 0.4, mira: 0.3, cadera: -0.04}},
				{t: E.jugando, d: 0.07, v: 1.5, q: {manoI: [-0.24, 0.22], formaI: A, mira: 0, cabeza: 0.1, ojos: 'feliz'}},
				{t: E.poker, d: 0.06, v: 1.6, q: {manoD: [0.14, 0.2], manoI: [-0.24, 0.26], boca: 0.8, cabeza: -0.08}},
			], 'B'),
			act(ninos[1], t0, t1, [
				{t: t0, corte: true, q: {x: 0.76, z: 0.55, manoI: [-0.1, 0.03], formaI: SO, manoD: [0.2, -0.06], formaD: RE, gesto: 1, boca: 0.3, mira: -0.3}},
				{t: E.jugando + 0.08, d: 0.07, v: 1.5, q: {manoD: [0.05, 0.14], formaD: PU, ojos: 'medio', cejas: -0.4, cabeza: -0.1, gesto: 0.8}},
				{t: E.poker + 0.02, d: 0.06, v: 1.6, q: {manoI: [-0.14, 0.2], manoD: [0.24, 0.26], formaD: A, ojos: 'feliz', boca: 0.8, cabeza: 0.08}},
			], 'B'),
			act(ninos[2], t0, t1, [
				{t: t0, corte: true, q: {x: 0.02, z: 0.3, y: 0.34, manoD: [0.06, 0.04], formaD: SO, manoI: [-0.14, 0.02], formaI: RE, gesto: 0.6, ojos: 'normal', pupila: [0.4, -0.6]}},
				{t: E.poker, d: 0.06, v: 1.6, q: {manoI: [-0.22, 0.26], formaI: A, manoD: [0.2, 0.24], ojos: 'feliz', gesto: 1, pupila: [0, 0]}},
			], 'B'),
		],
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: 0.86, z: -1.98, manoI: [-0.24, -0.08], formaI: PU, manoD: [0.24, -0.08], formaD: PU, ojos: 'susto', cejasSuben: 1, cejas: 0.8, gesto: -0.5, boca: 0.8, mira: -0.4, pupila: [-0.5, -0.8]}},
			{t: sale + 0.3, d: 0.07, q: {cabeza: 0.12, pupila: [0, 0], mira: 0}},
		]),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {manoI: [-0.02, 0.18], formaI: PU, manoD: [0.02, 0.18], formaD: PU, ojos: 'medio', gesto: 1, cejas: 0.3}},
			{t: E.poker - 0.02, d: 0.06, v: 1.6, q: {ojos: 'feliz', boca: 0.7, manoI: [-0.06, 0.24], manoD: [0.06, 0.24], formaI: A, formaD: A}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			X.naipes0.visible = X.naipes1.visible = X.naipes2.visible = true;
			const p = brinco(t, E.poker - 0.04, E.poker + 0.2);
			a.n.forEach((n, i) => {
				const q = n.en(t);
				ninos[i].vida(t, 1);
				if (i === 2) ninos[i].sombra.visible = false;
				ninos[i].poner({...q, y: (i === 2 ? 0.34 : 0) + 0.12 * p}, c);
			});
			caja.scale.y = 1 + 0.05 * vibra(t, E.poker, 6, 26);
			pila.forEach((b, i) => (b.position.y = 0.55 + 0.022 * (i % 3) + 0.1 * p * (0.5 + 0.5 * Math.sin(i * 2.1))));
			// apostado sobre los demás, muy cómodo
			const e = entra(t, E.c11 - 0.2, 0.2);
			billete.poner({...a.b.en(t), x: 0.0, y: 0.7 + 0.08 * p, z: 0.74, escala: 0.56 * Math.max(0.2, e), giro: -0.12, onda: 0.2, fase: t * 6}, c);
			const k = easeOutBack(clamp((t - sale) / 0.2), 1.8);
			agente.barba(0.5);
			agente.pon(0.16 * brinco(t, sale + 0.06, sale + 0.34), 0.2 * vibra(t, sale + 0.1, 5, 16));
			agente.baja(prog(t, sale + 0.16, sale + 0.26));
			if (t > sale) agente.poner({...a.a.en(t), y: lerp(-1.3, 0.04, k)}, c);
		},
	};
}
