import * as THREE from 'three';
import {clamp, lerp, prog} from '../../../util';
import {FILA} from '../../lugares';
import {silueta, tarjeta} from '../../utileria';
import {PRENDE} from '../eventos';
import {marcoDorado} from '../gioconda';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, TINTAS, vibra} from '../mesa';

/* La fila de sospechosos: el título, la pregunta para quien mira y la amenaza del final. */

const Y = 0.225;
const Z = -0.3;
const APAGADO = new THREE.Color('#7A78B8');
const PRENDIDO = new THREE.Color('#FFFFFF');
const tono = (k: number) => APAGADO.clone().lerp(PRENDIDO, k);
const FORMADO = {z: Z, y: Y, manoI: [-0.15, -0.16] as [number, number], manoD: [0.15, -0.16] as [number, number], formaI: G, formaD: G, codoI: [-1, 0] as [number, number], codoD: [1, 0] as [number, number]};

/** 5. el título: el ojo gigante busca… y encuentra a Memo con el marco de collar */
export function escenaTitulo(o: Mesa): Escena {
	const {E, act, memo, niebla, lupa, X} = o;
	const lugar = o.lugares.fila();
	const a = {
		m: act(memo, E.c5 - 0.3, E.c6 + 0.2, [
			{t: E.c5 - 0.3, corte: true, q: {x: FILA[2], z: Z, y: Y, manoI: [-0.02, 0.16], formaI: G, manoD: [0.04, 0.12], formaD: G, mira: -0.5, pupila: [-1, 0], hombros: 0.05, tiembla: 0.6, gesto: -0.2, cejas: 0.8}},
			{t: E.memo - 0.04, d: 0.04, v: 1.7, q: {manoI: [-0.36, 0.36], manoD: [0.36, 0.36], formaI: A, formaD: A, ojos: 'susto', mira: 0, pupila: [0, 0], gesto: -0.7, boca: 0.6, cejasSuben: 1, curva: -0.1, hombros: 0.02}},
			{t: E.memo + 0.4, d: 0.08, q: {manoI: [-0.27, -0.02], formaI: SE, giroI: -0.6, manoD: [0.32, 0.14], pupila: [0, -1], boca: 0.1, gesto: -0.3, cabeza: 0.1}},
		]),
		i: act(niebla, E.c5 - 0.3, E.c6 + 0.2, [
			{t: E.c5 - 0.3, corte: true, q: {x: 0.18, z: 3.2, manoD: [-0.04, -0.05], formaD: PU, objD: -0.05, manoI: [-0.3, 0.0], formaI: PU, cejas: -0.7, gesto: 0.3, curva: 0.05}},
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
			X.collar.visible = true;
			X.collar.rotation.z = 0.06 + 0.12 * vibra(t, E.memo, 4, 20);
			memo.poner({...a.m.en(t), y: Y + 0.16 * brinco(t, E.memo - 0.02, E.memo + 0.26), tono: tono(luz)}, c);
			if (t < E.memo + 0.3) {
				X.lupa.visible = true;
				lupa.g.scale.setScalar(1.12);
				lupa.ve(1, 0.75 * Math.sin((t - E.c5) * 9), 0.1, brinco(t, E.c5 + 0.18, E.c5 + 0.32));
				o.inspector(a.i.en(t), c, t, 0.05);
			}
		},
	};
}

/** 12. «¿Y tú… de quién sospechas?» */
export function escenaPregunta(o: Mesa): Escena {
	const {E, act, memo, guardia, plomero, peruggia, niebla, X} = o;
	const lugar = o.lugares.fila();
	const ps = PRENDE(E);
	const fijo = (x: number, p: number, q = {}, r = {}) => [
		{t: E.c12 - 0.3, corte: true, q: {...FORMADO, x, gesto: 0, ...q}},
		{t: p - 0.02, d: 0.05, v: 1.5, q: {cejasSuben: 1, ...r}},
	];
	const t0 = E.c12 - 0.3;
	const t1 = E.c13 + 0.2;
	const a = {
		g: act(guardia, t0, t1, [...fijo(FILA[0], ps[0], {ojos: 'dormido', cabeza: 0.16}, {ojos: 'susto', gesto: -0.2, cabeza: 0}), {t: ps[1], q: {ojos: 'normal', mira: 0.6, pupila: [1, 0], cejas: -0.4}}]),
		p: act(plomero, t0, t1, [...fijo(FILA[1], ps[1], {ojos: 'normal', gesto: 0.4}, {gesto: 1, cejas: 0.5, cabeza: -0.1, hombros: 0.05}), {t: ps[2] + 0.1, q: {mira: 0.6, pupila: [1, 0], hombros: 0}}]),
		m: act(memo, t0, t1, [...fijo(FILA[2], ps[2], {pupila: [0, 0.2]}, {gesto: -0.4, cejas: 0.9, cabeza: 0.1}), {t: ps[3] + 0.05, q: {mira: 0.7, pupila: [1, 0], gesto: 0.7, cejas: -0.4, cabeza: 0.04}}, {t: ps[3] + 0.42, q: {mira: 0, pupila: [0, 0], gesto: 1, ojos: 'feliz'}}]),
		d: act(peruggia, t0, t1, [...fijo(FILA[3], ps[3], {}, {cabeza: 0.1}), {t: ps[3] + 0.3, q: {cabeza: -0.1, mira: -0.6}}]),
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
			for (const m of [guardia, plomero, memo, peruggia]) m.suelo = Y;
			const y = (i: number) => Y + 0.05 * brinco(t, ps[i], ps[i] + 0.2);
			guardia.poner({...a.g.en(t), y: y(0), tono: tono(luz[0])}, c);
			guardia.vuela(0.12 * brinco(t, ps[0], ps[0] + 0.24));
			plomero.poner({...a.p.en(t), y: y(1), tono: tono(luz[1])}, c);
			memo.poner({...a.m.en(t), y: y(2), tono: tono(luz[2])}, c);
			peruggia.misterio.visible = true;
			peruggia.misterio.rotation.z = 0.12 * vibra(t, ps[3], 4, 20);
			peruggia.carga(true);
			peruggia.poner({...a.d.en(t), y: y(3), tono: tono(luz[3])}, c);
			TINTAS.tono(PRENDIDO);
			if (t < E.quien + 0.2) o.inspector(a.i.en(t), c, t, 0.05);
		},
	};
}

/** 21. «Suscríbete… o quedas como SOSPECHOSO»: el marco vacío es para quien mira */
export function escenaAmenaza(o: Mesa): Escena {
	const {E, act, memo, guardia, plomero, niebla, X} = o;
	const lugar = o.lugares.fila();
	const extra = new THREE.Group();
	const tuyo = new THREE.Group();
	const marco = marcoDorado(TINTAS, 0.68, 1.16, 0.095);
	marco.position.set(0, 0.74, 0.06);
	const t4 = tarjeta('TÚ', '');
	t4.position.set(0, 0.62, 0.05);
	t4.scale.setScalar(1.12);
	tuyo.add(silueta(TINTAS), t4, marco);
	tuyo.position.set(FILA[3], Y, Z);
	extra.add(tuyo);
	const t0 = E.c21 - 0.3;
	const t1 = E.fin + 0.2;
	const a = {
		g: act(guardia, t0, t1, [{t: t0, corte: true, q: {...FORMADO, x: FILA[0], ojos: 'medio', mira: 0.7, pupila: [1, 0], gesto: 0.2}}]),
		p: act(plomero, t0, t1, [{t: t0, corte: true, q: {...FORMADO, x: FILA[1], mira: 0.7, pupila: [1, 0], gesto: 0.8, cejas: 0.4}}]),
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {...FORMADO, x: FILA[2], mira: 0.6, pupila: [1, 0], gesto: 0.8, cejas: -0.3}},
			{t: E.sospechoso - 0.04, d: 0.05, v: 1.5, q: {manoD: [0.4, 0.1], formaD: SE, codoD: [1, -0.35], ojos: 'feliz', gesto: 1, cabeza: -0.08}},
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
			for (const m of [guardia, plomero, memo]) m.suelo = Y;
			X.tA.visible = X.tB.visible = X.tC.visible = true;
			guardia.poner({...a.g.en(t), tono: tono(0.55)}, c);
			plomero.poner({...a.p.en(t), tono: tono(0.55)}, c);
			memo.poner({...a.m.en(t), tono: tono(0.6)}, c);
			TINTAS.tono(PRENDIDO);
			const k = entra(t, E.oQuedas, 0.22, 2);
			tuyo.scale.setScalar(lerp(0.9, 1, k) + 0.07 * Math.max(0, vibra(t, E.sospechoso, 6, 22)));
			tuyo.rotation.z = 0.05 * vibra(t, E.sospechoso, 5, 24);
			o.inspector(a.i.en(t), c, t, 0.06);
		},
	};
}
