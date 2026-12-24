import * as THREE from 'three';
import {clamp, lerp, prog} from '../../util';
import {PRENDE} from '../eventos';
import {FILA} from '../lugares';
import {PU as TINTAS, silueta, tarjeta} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, vibra} from './base';

/* La fila de sospechosos: el título, la pregunta para quien mira y la amenaza del final. */

const Y = 0.225;
const Z = -0.3;
const APAGADO = new THREE.Color('#7A78B8');
const PRENDIDO = new THREE.Color('#FFFFFF');
const tono = (k: number) => APAGADO.clone().lerp(PRENDIDO, k);

/** el título: un ojo gigante busca… y encuentra a Memo */
export function escenaTitulo(o: Mesa): Escena {
	const {E, act, memo, niebla, lupa, X} = o;
	const lugar = o.lugares.fila();
	const a = {
		m: act(memo, E.c3 - 0.3, E.c4 + 0.2, [
			{t: E.c3 - 0.3, corte: true, q: {x: FILA[2], z: Z, y: Y, manoI: [-0.02, 0.16], formaI: G, manoD: [0.04, 0.12], formaD: G, mira: -0.5, pupila: [-1, 0], hombros: 0.05, tiembla: 0.6, gesto: -0.2, cejas: 0.8}},
			{t: E.memo - 0.04, d: 0.04, v: 1.7, q: {manoI: [-0.36, 0.38], manoD: [0.36, 0.38], formaI: A, formaD: A, ojos: 'susto', mira: 0, pupila: [0, 0], gesto: -0.7, boca: 0.6, cejasSuben: 1, curva: -0.1, hombros: 0.02}},
			{t: E.memo + 0.44, d: 0.08, q: {manoI: [0.0, 0.1], formaI: SE, giroI: 1.2, manoD: [0.32, 0.12], boca: 0.1, gesto: -0.3, cabeza: 0.1}},
		]),
		i: act(niebla, E.c3 - 0.3, E.c4 + 0.2, [
			{t: E.c3 - 0.3, corte: true, q: {x: 0.18, z: 3.2, manoD: [-0.04, -0.05], formaD: PU, objD: -0.05, manoI: [-0.3, 0.0], formaI: PU, cejas: -0.7, gesto: 0.3, curva: 0.05}},
			{t: E.memo - 0.2, d: 0.06, q: {tronco: -0.08, curva: -0.06}},
			{t: E.memo - 0.12, d: 0.09, v: 1.8, seco: true, q: {x: -2.4}},
		], 'I'),
	};
	return {
		lugar,
		poner(t, c) {
			const luz = prog(t, E.memo - 0.06, E.memo + 0.02);
			lugar.poner([0, 0, luz, 0]);
			memo.suelo = Y;
			memo.poner({...a.m.en(t), y: Y + 0.16 * brinco(t, E.memo - 0.02, E.memo + 0.26), tono: tono(luz)}, c);
			if (t < E.memo + 0.3) {
				X.lupa.visible = true;
				lupa.g.scale.setScalar(1.12);
				lupa.ve(1, 0.75 * Math.sin((t - E.c3) * 9), 0.1, brinco(t, E.c3 + 0.18, E.c3 + 0.32));
				o.inspector(a.i.en(t), c, t, 0.05);
			}
		},
	};
}

export function escenaPregunta(o: Mesa): Escena {
	const {E, act, memo, natalia, principe, niebla, X} = o;
	const lugar = o.lugares.fila();
	const extra = new THREE.Group();
	const otra = new THREE.Group();
	const s = silueta(TINTAS);
	const t4 = tarjeta('D', 'Otra persona');
	t4.position.set(0, 0.72, 0.02);
	otra.add(s, t4);
	otra.position.set(FILA[3], Y, Z);
	extra.add(otra);
	const ps = PRENDE(E);
	const fijo = (x: number, p: number, q = {}, r = {}) => [
		{t: E.c9 - 0.3, corte: true, q: {x, z: Z, y: Y, manoI: [-0.15, -0.16] as [number, number], manoD: [0.15, -0.16] as [number, number], formaI: G, formaD: G, codoI: [-1, 0] as [number, number], codoD: [1, 0] as [number, number], gesto: 0, ...q}},
		{t: p - 0.02, d: 0.05, v: 1.5, q: {cejasSuben: 1, ...r}},
	];
	const a = {
		n: act(natalia, E.c9 - 0.3, E.c10 + 0.2, [...fijo(FILA[0], ps[0], {ojos: 'medio'}, {ojos: 'normal', gesto: 0.8, cabeza: 0.12, mira: 0.2}), {t: ps[1], q: {mira: 0.6, pupila: [1, 0], cejas: -0.5}}]),
		w: act(principe, E.c9 - 0.3, E.c10 + 0.2, [...fijo(FILA[1], ps[1], {ojos: 'medio'}, {ojos: 'normal', gesto: 0.6, cejas: 0.6, cabeza: -0.1}), {t: ps[2] + 0.1, q: {mira: 0.6, pupila: [1, 0]}}]),
		m: act(memo, E.c9 - 0.3, E.c10 + 0.2, [...fijo(FILA[2], ps[2], {pupila: [0, 0.2]}, {gesto: -0.4, cejas: 0.9, cabeza: 0.1}), {t: ps[3] + 0.05, q: {mira: 0.7, pupila: [1, 0], gesto: 0.7, cejas: -0.4, cabeza: 0.04}}, {t: ps[3] + 0.42, q: {mira: 0, pupila: [0, 0], gesto: 1, ojos: 'feliz'}}]),
		i: act(niebla, E.c9 - 0.3, E.c10 + 0.2, [
			{t: E.c9 - 0.3, corte: true, q: {x: -0.1, z: 3.0, manoD: [0.05, 0.14], formaD: SE, giroD: 0.25, brazoDFrente: true, manoI: [-0.22, -0.1], formaI: PU, cejas: -0.7, gesto: 0.2, curva: 0.04, cabeza: 0.08}},
			{t: E.tu - 0.05, d: 0.05, v: 1.6, q: {manoD: [0.2, 0.06], formaD: SE, cabeza: -0.06, tronco: 0.05, cejasSuben: 0.8, cejas: -0.3, giroD: 0.5}},
			{t: E.quien - 0.16, d: 0.1, v: 1.6, seco: true, q: {x: -2.6}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const luz = ps.map((p) => clamp(prog(t, p, p + 0.04) * (t < p + 0.1 && t > p + 0.05 ? 0.4 : 1)));
			lugar.poner(luz);
			X.tN.visible = X.tW.visible = X.tM.visible = true;
			for (const m of [natalia, principe, memo]) m.suelo = Y;
			natalia.poner({...a.n.en(t), y: Y + 0.05 * brinco(t, ps[0], ps[0] + 0.2), tono: tono(luz[0])}, c);
			principe.poner({...a.w.en(t), y: Y + 0.05 * brinco(t, ps[1], ps[1] + 0.2), tono: tono(luz[1])}, c);
			memo.poner({...a.m.en(t), y: Y + 0.05 * brinco(t, ps[2], ps[2] + 0.2), tono: tono(luz[2])}, c);
			TINTAS.tono(PRENDIDO);
			otra.rotation.z = 0.05 * vibra(t, ps[3], 5, 20);
			otra.scale.setScalar(lerp(1, 1.05, brinco(t, ps[3], ps[3] + 0.24)));
			if (t < E.quien + 0.2) o.inspector(a.i.en(t), c, t, 0.05);
		},
	};
}

/** «Suscríbete… o quedas como sospechoso»: el lugar vacío es para quien mira */
export function escenaAmenaza(o: Mesa): Escena {
	const {E, act, memo, natalia, principe, niebla, X} = o;
	const lugar = o.lugares.fila();
	const extra = new THREE.Group();
	const tuyo = new THREE.Group();
	const s = silueta(TINTAS);
	const t4 = tarjeta('TÚ', '');
	t4.position.set(0, 0.7, 0.02);
	t4.scale.setScalar(1.15);
	tuyo.add(s, t4);
	tuyo.position.set(FILA[3], Y, Z);
	extra.add(tuyo);
	const pz = {z: Z, y: Y, manoI: [-0.15, -0.16] as [number, number], manoD: [0.15, -0.16] as [number, number], formaI: G, formaD: G, codoI: [-1, 0] as [number, number], codoD: [1, 0] as [number, number]};
	const a = {
		n: act(natalia, E.c17 - 0.3, E.c18 + 0.2, [{t: E.c17 - 0.3, corte: true, q: {...pz, x: FILA[0], mira: 0.7, pupila: [1, 0], gesto: 0.6}}]),
		w: act(principe, E.c17 - 0.3, E.c18 + 0.2, [{t: E.c17 - 0.3, corte: true, q: {...pz, x: FILA[1], mira: 0.7, pupila: [1, 0], gesto: 0.5, cejas: 0.4}}]),
		m: act(memo, E.c17 - 0.3, E.c18 + 0.2, [
			{t: E.c17 - 0.3, corte: true, q: {...pz, x: FILA[2], mira: 0.6, pupila: [1, 0], gesto: 0.8, cejas: -0.3}},
			{t: E.sospechoso - 0.04, d: 0.05, v: 1.5, q: {manoD: [0.4, 0.1], formaD: SE, codoD: [1, -0.35], ojos: 'feliz', gesto: 1, cabeza: -0.08}},
		]),
		i: act(niebla, E.c17 - 0.3, E.c18 + 0.2, [
			{t: E.c17 - 0.3, corte: true, q: {x: 0.62, z: 2.7, manoD: [0.08, 0.16], formaD: SE, giroD: 0.2, brazoDFrente: true, manoI: [-0.2, -0.1], formaI: PU, cejas: -0.8, gesto: 0.3, curva: 0.06, cabeza: 0.06}},
			{t: E.c17 + 0.3, d: 0.08, q: {manoD: [0.16, 0.08], cabeza: -0.05, tronco: 0.06}},
			{t: E.oQuedas - 0.12, d: 0.08, v: 1.4, q: {brazoDFrente: false, manoD: [0.5, 0.14], formaD: SE, giroD: 0, mira: 0.7, pupila: [1, 0], cejasSuben: 1, tronco: -0.05}},
			{t: E.oQuedas + 0.16, d: 0.2, v: 1.3, q: {x: -0.35}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const l = prog(t, E.oQuedas + 0.02, E.oQuedas + 0.1);
			lugar.poner([0.35, 0.35, 0.35, l]);
			for (const m of [natalia, principe, memo]) m.suelo = Y;
			X.tN.visible = X.tW.visible = X.tM.visible = true;
			natalia.poner({...a.n.en(t), tono: tono(0.55)}, c);
			principe.poner({...a.w.en(t), tono: tono(0.55)}, c);
			const q = a.m.en(t);
			// Memo sigue con la corona puesta
			memo.poner({...q, tono: tono(0.6)}, c);
			memo.descubre(1);
			TINTAS.tono(PRENDIDO);
			const k = entra(t, E.oQuedas, 0.22, 2);
			tuyo.scale.setScalar(0.9 + 0.1 * k + 0.08 * Math.max(0, vibra(t, E.sospechoso, 6, 22)));
			tuyo.rotation.z = 0.05 * vibra(t, E.sospechoso, 5, 24);
			o.inspector(a.i.en(t), c, t, 0.06);
		},
	};
}
