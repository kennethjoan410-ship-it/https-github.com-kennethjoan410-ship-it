import * as THREE from 'three';
import {clamp, lerp, prog} from '../../../util';
import {FILA} from '../../lugares';
import {silueta} from '../../utileria';
import {billetito} from '../billete';
import {PRENDE} from '../eventos';
import {A, brinco, entra, type Escena, G, type Mesa, OK, PU, SE, SO, TINTAS, vibra} from '../mesa';

/* La fila de sospechosos: el título, la pregunta para quien mira y la amenaza del final. */

const Y = 0.225;
const Z = -0.3;
const APAGADO = new THREE.Color('#7A78B8');
const PRENDIDO = new THREE.Color('#FFFFFF');
const tono = (k: number) => APAGADO.clone().lerp(PRENDIDO, k);
const FORMADO = {z: Z, y: Y, manoI: [-0.15, -0.16] as [number, number], manoD: [0.15, -0.16] as [number, number], formaI: G, formaD: G, codoI: [-1, 0] as [number, number], codoD: [1, 0] as [number, number]};
/** el abuelito es chiquito: sus manos llegan menos lejos */
const CHIQUITO = {...FORMADO, manoI: [-0.11, -0.13] as [number, number], manoD: [0.11, -0.13] as [number, number]};

/** 4. el título: el ojo gigante busca… y encuentra a Memo con el helado en la boca */
export function escenaTitulo(o: Mesa): Escena {
	const {E, act, memo, niebla, lupa, helado, X} = o;
	const lugar = o.lugares.fila();
	const t0 = E.c4 - 0.3;
	const t1 = E.c5 + 0.2;
	const a = {
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {x: FILA[2], z: Z, y: Y, manoI: [-0.02, 0.12], formaI: G, manoD: [0.02, 0.1], formaD: SO, mira: -0.5, pupila: [-1, 0], hombros: 0.05, tiembla: 0.6, gesto: -0.2, cejas: 0.8}},
			{t: E.memo - 0.04, d: 0.04, v: 1.7, q: {manoI: [-0.36, 0.36], manoD: [0.36, 0.3], formaI: A, ojos: 'susto', mira: 0, pupila: [0, 0], gesto: -0.7, boca: 0.6, cejasSuben: 1, curva: -0.1, hombros: 0.02}},
			{t: E.memo + 0.4, d: 0.08, q: {manoI: [-0.27, -0.02], formaI: SE, giroI: -0.6, manoD: [0.3, 0.1], pupila: [0, -1], boca: 0.1, gesto: -0.3, cabeza: 0.1}},
		]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: 0.18, z: 3.2, manoD: [-0.04, -0.05], formaD: PU, objD: -0.05, manoI: [-0.3, 0.0], formaI: PU, cejas: -0.7, gesto: 0.3, curva: 0.05}},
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
			memo.embarra(true);
			X.helado.visible = true;
			helado.quedan(2);
			memo.moverPompon(0.2 * vibra(t, E.memo, 4, 20), 0);
			memo.poner({...a.m.en(t), y: Y + 0.16 * brinco(t, E.memo - 0.02, E.memo + 0.26), tono: tono(luz)}, c);
			if (t < E.memo + 0.3) {
				X.lupa.visible = true;
				lupa.g.scale.setScalar(1.12);
				lupa.ve(1, 0.75 * Math.sin((t - E.c4) * 9), 0.1, brinco(t, E.c4 + 0.18, E.c4 + 0.32));
				o.inspector(a.i.en(t), c, t, 0.05);
			}
		},
	};
}

/** 9. «¿Y tú… de quién sospechas?» */
export function escenaPregunta(o: Mesa): Escena {
	const {E, act, memo, impresor, abuelito, tendera, niebla, X} = o;
	const lugar = o.lugares.fila();
	const ps = PRENDE(E);
	const t0 = E.c9 - 0.3;
	const t1 = E.c10 + 0.2;
	const fijo = (x: number, p: number, q = {}, r = {}, base: object = FORMADO) => [
		{t: t0, corte: true, q: {...base, x, gesto: 0, ...q}},
		{t: p - 0.02, d: 0.05, v: 1.5, q: {cejasSuben: 1, ...r}},
	];
	const a = {
		p: act(impresor, t0, t1, [...fijo(FILA[0], ps[0], {mira: 0.3}, {gesto: -0.3, manoI: [-0.3, 0.14], formaI: A, manoD: [0.3, 0.14], formaD: A, cejas: 0.8, hombros: 0.05}), {t: ps[2], q: {...FORMADO, mira: 0.6, pupila: [1, 0], hombros: 0, cejas: -0.3}}]),
		h: act(abuelito, t0, t1, [...fijo(FILA[1], ps[1], {gesto: 0.6}, {gesto: 1, ojos: 'feliz', cabeza: 0.12}, CHIQUITO), {t: ps[1] + 0.26, d: 0.08, q: {manoD: [0.18, 0.18], formaD: A, codoD: [1, -0.4]}}, {t: ps[3] + 0.3, d: 0.1, q: {cabeza: -0.08}}]),
		m: act(memo, t0, t1, [...fijo(FILA[2], ps[2], {pupila: [0, 0.2]}, {gesto: -0.4, cejas: 0.9, cabeza: 0.1}), {t: ps[3] + 0.05, q: {mira: 0.7, pupila: [1, 0], gesto: 0.7, cejas: -0.4, cabeza: 0.04}}, {t: ps[3] + 0.42, q: {mira: 0, pupila: [0, 0], gesto: 1, ojos: 'feliz'}}]),
		t: act(tendera, t0, t1, [...fijo(FILA[3], ps[3], {}, {ojos: 'susto', gesto: -0.4, boca: 0.5, manoI: [0.02, 0.02], formaI: SE, giroI: -0.4}), {t: ps[3] + 0.4, q: {...FORMADO, ojos: 'medio', cejas: -0.7, boca: 0, gesto: -0.6, mira: -0.6, pupila: [-1, 0], giroI: 0}}]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: -0.1, z: 3.0, manoD: [0.14, 0.02], formaD: SE, giroD: 0.25, brazoDFrente: true, manoI: [-0.22, -0.1], formaI: PU, cejas: -0.7, gesto: 0.2, curva: 0.04, cabeza: 0.08}},
			{t: E.tu - 0.05, d: 0.05, v: 1.6, q: {manoD: [0.2, 0.06], formaD: SE, cabeza: -0.06, tronco: 0.05, cejasSuben: 0.8, cejas: -0.3, giroD: 0.5}},
			{t: E.quien - 0.16, d: 0.1, v: 1.6, seco: true, q: {x: -2.6}},
		], 'I'),
	};
	return {
		lugar,
		poner(t, c) {
			const luz = ps.map((p) => clamp(prog(t, p, p + 0.04) * (t < p + 0.1 && t > p + 0.05 ? 0.4 : 1)));
			lugar.poner(luz);
			X.tA.visible = X.tB.visible = X.tC.visible = X.tD.visible = true;
			const y = (i: number) => Y + 0.05 * brinco(t, ps[i], ps[i] + 0.2);
			for (const m of [impresor, abuelito, memo, tendera]) m.suelo = Y;
			impresor.poner({...a.p.en(t), y: y(0), tono: tono(luz[0])}, c);
			abuelito.vida(t);
			abuelito.poner({...a.h.en(t), y: y(1), tono: tono(luz[1])}, c);
			memo.embarra(true);
			memo.poner({...a.m.en(t), y: y(2), tono: tono(luz[2])}, c);
			tendera.brinca(0.5 * brinco(t, ps[3], ps[3] + 0.3), t);
			tendera.poner({...a.t.en(t), y: y(3), tono: tono(luz[3])}, c);
			TINTAS.tono(PRENDIDO);
			if (t < E.quien + 0.2) o.inspector(a.i.en(t), c, t, 0.05);
		},
	};
}

/** 21. «Suscríbete… o quedas como SOSPECHOSO»: el billete con hoyo es para quien mira */
export function escenaAmenaza(o: Mesa): Escena {
	const {E, act, memo, impresor, abuelito, niebla, X} = o;
	const lugar = o.lugares.fila();
	const extra = new THREE.Group();
	const tuyo = new THREE.Group();
	const quien = silueta(TINTAS);
	const cartel = billetito('tu', '¿ERES TÚ?', 900);
	cartel.scale.setScalar(1.06);
	cartel.position.set(0.03, 1.22, 0.09);
	tuyo.add(quien, cartel);
	tuyo.position.set(FILA[3], Y, Z);
	extra.add(tuyo);
	const t0 = E.c21 - 0.3;
	const t1 = E.fin + 0.2;
	const a = {
		p: act(impresor, t0, t1, [{t: t0, corte: true, q: {...FORMADO, x: FILA[0], mira: 0.7, pupila: [1, 0], gesto: 0.4}}]),
		h: act(abuelito, t0, t1, [{t: t0, corte: true, q: {...CHIQUITO, x: FILA[1], mira: 0.7, pupila: [1, 0], gesto: 0.9, cejas: 0.4}}]),
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {...FORMADO, x: FILA[2], mira: 0.6, pupila: [1, 0], gesto: 0.8, cejas: -0.3}},
			{t: E.sospechoso - 0.04, d: 0.05, v: 1.5, q: {manoI: [-0.28, 0.2], formaI: OK, manoD: [0.02, 0.02], formaD: PU, ojos: 'feliz', gesto: 1, cabeza: -0.08}},
		]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: 0.62, z: 2.7, manoD: [0.32, 0.16], formaD: SE, giroD: 0, brazoDFrente: true, manoI: [-0.2, -0.1], formaI: PU, cejas: -0.8, gesto: 0.3, curva: 0.06, cabeza: 0.06}},
			{t: E.c21 + 0.3, d: 0.08, q: {manoD: [0.3, 0.27], cabeza: -0.05, tronco: 0.06}},
			{t: E.c21 + 0.56, d: 0.08, q: {manoD: [0.33, 0.18], cabeza: 0.04}},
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
			for (const m of [impresor, abuelito, memo]) m.suelo = Y;
			X.tA.visible = X.tB.visible = X.tC.visible = true;
			impresor.poner({...a.p.en(t), tono: tono(0.55)}, c);
			abuelito.poner({...a.h.en(t), tono: tono(0.55)}, c);
			memo.poner({...a.m.en(t), tono: tono(0.6)}, c);
			TINTAS.tono(PRENDIDO);
			const k = entra(t, E.oQuedas, 0.22, 2);
			tuyo.scale.setScalar(lerp(0.9, 1, k) + 0.07 * Math.max(0, vibra(t, E.sospechoso, 6, 22)));
			tuyo.rotation.z = 0.05 * vibra(t, E.sospechoso, 5, 24);
			cartel.rotation.z = 0.05 + 0.1 * vibra(t, E.oQuedas + 0.1, 5, 20);
			o.inspector(a.i.en(t), c, t, 0.06);
		},
	};
}
