import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {clamp, easeInOutSine, easeOutBack, lerp, prog} from '../../../util';
import {JALA, SALTOS, TRUENA} from '../eventos';
import {PUERTA} from '../lugares';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, SO, TINTAS, vibra} from '../mesa';
import {huellaDedo, perilla, Vidrio} from '../utileria';

/* Las dos pistas: el vidrio que baja por la escalera con una huella, y la puerta que abrió un plomero muy amable. */

const CAPA = 0.004;
/** en qué escalón cae el vidrio en cada brinco */
const PASOS: [number, number][] = [[-2.2, 1.26], [-1.36, 0.9], [-0.52, 0.54], [0.32, 0.18]];

/** 6. pista uno */
export function escenaEscalera(o: Mesa): Escena {
	const {E, act, niebla, lupa, X} = o;
	const lugar = o.lugares.servicio();
	const extra = new THREE.Group();
	const v = new Vidrio(TINTAS);
	const brillos = new Destellos(14, 27, 0.5, 0.5);
	extra.add(v.g, brillos.c.mesh);
	const s = SALTOS(E);
	/** la huella crecida adentro de la lupa */
	const grande = huellaDedo(niebla.p, 0.15, '#2A2438', 0.019);
	grande.position.set(lupa.centro[0], lupa.centro[1], 2.4 * CAPA);
	lupa.g.add(grande);
	const a = {
		i: act(niebla, E.c6 - 0.3, E.c7 + 0.2, [
			{t: E.c6 - 0.3, corte: true, q: {x: -0.62, z: 0.5, manoD: [0.17, 0.16], formaD: SO, objD: 0.1, manoI: [-0.27, 0.02], formaI: SE, codoI: [-1, -0.3], cejas: -0.5, gesto: 0.4, mira: 0.2, cabeza: -0.05}},
			{t: E.c6 + 0.3, d: 0.08, q: {manoI: [-0.24, 0.16], cabeza: 0.06}},
			{t: s[1], d: 0.06, v: 1.4, q: {mira: -0.8, pupila: [-1, 0.2], cejasSuben: 0.9, cejas: 0.2, manoI: [-0.24, -0.04], formaI: A}},
			{t: s[2], d: 0.07, v: 1.3, q: {mira: 0, pupila: [0, 0], ojos: 'susto', gesto: -0.2, hombros: 0.05}},
			{t: s[3], d: 0.07, v: 1.4, q: {mira: 0.8, pupila: [1, -0.6], ojos: 'normal', manoD: [0.36, 0.1], manoI: [-0.28, 0.1]}},
			{t: E.escalera + 0.24, d: 0.12, q: {manoI: [-0.2, -0.12], formaI: PU, codoI: [-1, 0.1], hombros: 0, gesto: 0.4, cejas: -0.5}},
			{t: E.conUna - 0.12, d: 0.1, v: 1.2, q: {x: -0.38, z: 0.0, tronco: 0.1, manoD: [0.13, -0.47], objD: -1.15, codoD: [1, -0.2], cabeza: 0.16, pupila: [0.8, -0.8]}},
			{t: E.huella + 0.02, d: 0.06, v: 1.4, q: {cejasSuben: 1, cejas: 0, gesto: 0.9}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(0);
			// baja a brincos: clac, clac, clac
			let x = PASOS[0][0];
			let y = PASOS[0][1];
			let r = 0.1;
			for (let i = 0; i < 3; i++) {
				const k = prog(t, s[i], s[i + 1]);
				if (k <= 0) continue;
				x = lerp(PASOS[i][0], PASOS[i + 1][0], k);
				y = lerp(PASOS[i][1], PASOS[i + 1][1], k) + 0.7 * k * (1 - k);
				r = lerp(i % 2 ? -0.12 : 0.12, i % 2 ? 0.12 : -0.12, k);
			}
			v.g.position.set(x, y + 0.53, -0.6);
			v.g.rotation.z = (t > s[3] ? -0.13 : r) + 0.12 * vibra(t, s[3], 5, 19);
			const h = prog(t, E.huella - 0.08, E.huella + 0.08);
			v.brilla(0.5 * prog(t, s[3] + 0.1, s[3] + 0.4) + 0.5 * h);
			X.lupa.visible = true;
			const cerca = prog(t, E.conUna - 0.1, E.conUna + 0.1);
			lupa.g.scale.setScalar(lerp(1.05, 1.56, cerca) + 0.08 * brinco(t, E.huella - 0.03, E.huella + 0.2));
			// al llegar encima de la huella se ve enorme
			const en = clamp(prog(t, E.conUna + 0.1, E.conUna + 0.2));
			grande.visible = en > 0;
			grande.scale.setScalar(Math.max(0.01, 0.55 * en + 0.6 * easeOutBack(prog(t, E.huella - 0.06, E.huella + 0.12), 2.2)));
			grande.rotation.z = 1.15 - 0.25;
			lupa.ve(t < s[1] ? easeOutBack(prog(t, E.c6 - 0.02, E.c6 + 0.14)) * (1 - prog(t, s[1] - 0.1, s[1])) : 0, 0.4 * Math.sin(t * 6), 0, brinco(t, E.c6 + 0.4, E.c6 + 0.54));
			o.inspector(a.i.en(t), c, t, 0.12);
			brillos.poner(t, [0.44, 0.84, 0.2], 0.8 * prog(t, E.huella, E.huella + 0.1));
		},
	};
}

/** 7. pista dos */
export function escenaPuerta(o: Mesa): Escena {
	const {E, act, peruggia, plomero, X} = o;
	const lugar = o.lugares.servicio();
	const extra = new THREE.Group();
	const suelta = perilla(TINTAS, 1.15);
	const chispas = new Destellos(12, 33, 0.7, 1.1, '#FFF6C8');
	extra.add(suelta, chispas.c.mesh);
	const j = JALA(E);
	const pum = TRUENA(E);
	const X0 = 3.6;
	const HOYO: [number, number] = [PUERTA.x - PUERTA.w / 2 + 0.93, 1.16];
	const a = {
		l: act(peruggia, E.c7 - 0.3, E.c8 + 0.2, [
			{t: E.c7 - 0.3, corte: true, q: {x: X0, z: -0.75, manoD: [0.24, 0.3], formaD: PU, manoI: [0.16, -0.22], formaI: A, codoI: [-1, 0], tronco: 0.05, cabeza: 0.05, mira: 0.6}},
			...j.flatMap((e, i) => [
				{t: e - 0.05, d: 0.06, v: 1.7, q: {x: X0 - 0.03 - 0.015 * i, tronco: -0.2 - 0.03 * i, manoD: [0.4, 0.31] as [number, number], cabeza: -0.12, pieD: [0.2, 0.02 + 0.07 * i] as [number, number], pieI: [-0.14, 0] as [number, number]}},
				{t: e + 0.14, d: 0.08, q: {x: X0, tronco: 0.04, manoD: [0.24, 0.3] as [number, number], cabeza: 0.06, pieD: [0.1, 0] as [number, number]}},
			]),
			{t: pum - 0.02, d: 0.04, v: 1.9, q: {x: X0 - 0.4, tronco: -0.3, manoD: [0.34, 0.26], formaD: SO, manoI: [-0.38, 0.18], formaI: A, codoI: [-1, -0.35], cabeza: -0.2, pieD: [0.24, 0.12], pieI: [-0.12, 0], hombros: 0.05}},
			{t: pum + 0.24, d: 0.1, q: {tronco: 0, pieD: [0.1, 0], manoD: [0.16, 0.2], cabeza: 0.16, manoI: [-0.2, 0.0], mira: 0.3}},
			{t: E.yUn - 0.02, d: 0.1, q: {cabeza: -0.05, mira: 0.8, manoD: [0.26, 0.02], hombros: 0.03}},
			{t: E.plomero + 0.1, d: 0.1, q: {manoD: [0.3, 0.12], manoI: [0.12, -0.2], codoI: [-1, 0]}},
			{t: E.abrio + 0.02, d: 0.05, v: 1.6, q: {manoI: [-0.32, 0.3], manoD: [0.3, 0.32], tronco: 0, cabeza: 0.05, mira: 0.2}},
		]),
		f: act(plomero, E.yUn - 0.4, E.c8 + 0.2, [
			{t: E.yUn - 0.4, corte: true, q: {manoD: [0.2, 0.06], formaD: SO, objD: -0.35, manoI: [-0.24, 0.02], formaI: SO, objI: 0.4, mira: -0.5, gesto: 1, ojos: 'normal', cejasSuben: 0.4}},
			{t: E.plomero, d: 0.08, v: 1.3, q: {mira: -0.7, pupila: [-1, 0], cabeza: -0.08}},
			{t: E.plomero + 0.34, d: 0.1, q: {tronco: -0.2, manoI: [-0.3, -0.02], objI: 0.9, codoI: [-1, 0.2], pupila: [-1, -0.3], cejas: -0.4, gesto: 0.5}},
			{t: E.abrio + 0.04, d: 0.06, v: 1.5, q: {tronco: 0.06, manoI: [-0.42, 0.06], objI: 1.1, codoI: [-1, -0.35], cejas: 0.1, ojos: 'feliz', gesto: 1, cabeza: 0.1}},
		], undefined, [{t0: E.yUn - 0.12, t1: E.plomero - 0.02, de: [5.6, -0.4], a: [4.5, -0.4], paso: 0.4}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const tiembla = j.reduce((s, e) => s + 0.035 * Math.abs(vibra(t, e - 0.04, 9, 44)), 0) + 0.05 * vibra(t, pum, 6, 40);
			const gira = t > E.plomero + 0.36 && t < E.abrio ? 0.012 * Math.sin(t * 50) : 0;
			lugar.salida.visible = false;
			lugar.poner(easeOutBack(prog(t, E.abrio - 0.02, E.abrio + 0.26), 1.4), t < E.abrio ? -Math.abs(tiembla) + gira : 0);
			suelta.visible = t < pum;
			suelta.position.set(HOYO[0] + 0.02, HOYO[1], PUERTA.z + 0.12);
			peruggia.misterio.visible = true;
			peruggia.misterio.rotation.z = 0.1 * vibra(t, pum, 4, 22);
			peruggia.carga(true);
			X.perilla.visible = t >= pum;
			const q = a.l.en(t);
			peruggia.poner({...q, y: 0.12 * brinco(t, E.abrio, E.abrio + 0.22) + 0.06 * brinco(t, E.abrio + 0.22, E.abrio + 0.38)}, c);
			if (t > E.yUn - 0.3) {
				X.pinzas.visible = X.destapador.visible = X.caja.visible = true;
				const f = a.f.en(t);
				// la caja va en el piso, a su lado, y brinca cuando la suelta
				const px = (f.x ?? 4.5) + 0.46;
				X.caja.position.set(px, 0.1 * (1 - prog(t, E.plomero - 0.06, E.plomero + 0.06)), -0.3);
				X.caja.rotation.z = 0.12 * vibra(t, E.plomero + 0.06, 7, 26);
				const tuerce = t > E.plomero + 0.4 && t < E.abrio ? 0.35 * Math.sin(t * 40) : 0;
				plomero.poner({...f, objI: (f.objI ?? 0) + tuerce}, c);
				plomero.habla(0, f.gesto);
			}
			chispas.poner(t, [PUERTA.x, 1.2, -0.9], entra(t, E.abrio, 0.12));
		},
	};
}

/** 8. «¡Pensé que trabajaba aquí!»: atrás se van caminando de puntitas */
export function escenaPlomero(o: Mesa): Escena {
	const {E, act, peruggia, plomero, lisa, X} = o;
	const lugar = o.lugares.servicio();
	const sale = E.trabajaba + 0.1;
	const a = {
		f: act(plomero, E.c8 - 0.3, E.c9 + 0.2, [
			{t: E.c8 - 0.3, corte: true, q: {x: 4.24, z: 0.35, manoI: [-0.2, -0.18], manoD: [0.3, 0.12], formaI: SO, formaD: SO, objI: 0.4, objD: -0.5, hombros: 0.08, cabeza: 0.12, cejas: 0.8, cejasSuben: 0.9, gesto: 0.7}},
			{t: E.trabajaba - 0.06, d: 0.07, v: 1.3, q: {manoI: [-0.22, -0.2], manoD: [0.34, 0.22], cabeza: -0.08, hombros: 0.03, mira: -0.3}},
			{t: E.aqui - 0.05, d: 0.06, v: 1.5, q: {manoI: [-0.3, -0.06], manoD: [0.36, 0.08], hombros: 0.09, cabeza: 0.08, mira: 0, ojos: 'feliz', gesto: 1}},
		], 'F'),
		l: act(peruggia, E.c8 - 0.3, E.c9 + 0.2, [
			{t: E.c8 - 0.3, corte: true, q: {x: 3.32, z: -1.6, manoI: [-0.24, 0.2], formaI: A, manoD: [0.26, -0.1], formaD: G, mira: 0.2, cabeza: 0.06}},
			{t: sale - 0.06, d: 0.08, q: {manoI: [-0.2, 0.05], manoD: [0.2, 0.0], hombros: 0.05, mira: -0.6}},
		], undefined, [{t0: sale, t1: E.c9 + 0.1, de: [3.32, -1.6], a: [2.05, -1.6], puntillas: 1, paso: 0.3, alto: 0.1}]),
		g: act(lisa, E.c8 - 0.3, E.c9 + 0.2, [
			{t: E.c8 - 0.3, corte: true, q: {gesto: 1, ojos: 'normal', manoD: [0.2, 0.26], formaD: A}},
			{t: E.trabajaba - 0.1, d: 0.08, q: {ojoD: 'feliz'}},
		]),
	};
	return {
		lugar,
		poner(t, c) {
			lugar.salida.visible = true;
			lugar.poner(1.0 + 0.02 * vibra(t, E.c8, 3, 12));
			X.pinzas.visible = X.destapador.visible = true;
			const f = a.f.en(t);
			plomero.poner({...f, y: 0.05 * brinco(t, E.aqui - 0.04, E.aqui + 0.18)}, c);
			plomero.habla(o.abreBoca('F', t), f.gesto);
			const q = a.l.en(t);
			peruggia.misterio.visible = true;
			const saluda = t < sale ? 0.08 * Math.sin(t * 17) : 0;
			peruggia.poner({...q, manoI: q.manoI ? [q.manoI[0] + saluda, q.manoI[1]] : undefined}, c);
			const g = a.g.en(t);
			const corre = easeInOutSine(prog(t, sale, sale + 0.2));
			lisa.poner({...g, x: (q.x ?? 3.3) + 0.4, y: 0.66 + 0.03 * corre * Math.abs(Math.sin(t * 16)), z: -1.56, escala: 0.62, giro: 0.08 + 0.05 * Math.sin(t * 8), manoD: g.manoD ? [g.manoD[0] + 0.06 * Math.sin(t * 18), g.manoD[1]] : undefined}, c, false);
		},
	};
}
