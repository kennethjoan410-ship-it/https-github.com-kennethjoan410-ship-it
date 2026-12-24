import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {crearAterrizaje} from '../../../coco/efectos';
import {easeOutBack, clamp, lerp, prog} from '../../../util';
import {barbota} from '../elenco';
import {aniosEn, CORRE, TIJERA} from '../eventos';
import {A, brinco, entra, type Escena, type Mesa, OK, PU, RE, SE, SO, TINTAS, vibra} from '../mesa';

/* La oficina del Servicio Secreto: diez años de búsqueda, y el día que por fin se rasuró. */

/** 8. «El Servicio Secreto lo buscó ¡DIEZ años!» */
export function escenaDiez(o: Mesa): Escena {
	const {E, act, agente, billete, papel, X} = o;
	const lugar = o.lugares.oficina();
	const [corre, para] = CORRE(E);
	const t0 = E.c8 - 0.3;
	const t1 = E.c9 + 0.2;
	const a = {
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: -0.3, z: 0.02, y: 0.16, manoI: [-0.24, 0.02], formaI: SO, manoD: [0.24, -0.08], formaD: PU, cejas: -0.4, gesto: 0}},
			// «Secreto»: ¡shhh!
			{t: E.servicio + 0.4, d: 0.07, v: 1.5, q: {manoD: [-0.13, 0.22], formaD: SE, codoD: [1, -0.6], brazoDFrente: true, mira: -0.5, cabeza: 0.08, cejasSuben: 0.6}},
			{t: E.busco - 0.04, d: 0.08, v: 1.4, q: {manoD: [0.3, 0.2], formaD: A, giroD: -0.6, mira: 0.8, cabeza: -0.08, tronco: 0.08, brazoDFrente: false}},
			{t: corre + 0.1, d: 0.12, q: {mira: -0.8, tronco: -0.06, manoD: [0.24, 0.0], formaD: PU, giroD: 0}},
			{t: lerp(corre, para, 0.55), d: 0.12, q: {mira: 0.3, tronco: 0, cabeza: 0.1, manoD: [0.02, -0.14], formaD: RE, manoI: [-0.02, -0.14], formaI: RE}},
			{t: para - 0.12, d: 0.14, q: {mira: 0, cabeza: 0.26, curva: 0.16, hombros: -0.03}},
		]),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 1, ojos: 'normal', mira: -0.8, pupila: [-1, 0], manoI: [-0.08, -0.12], formaI: PU, manoD: [0.04, 0.12], formaD: A}},
			{t: para + 0.02, d: 0.06, v: 1.5, q: {manoD: [0.05, 0.28], ojos: 'feliz', boca: 0.7, giroD: 0.3}},
			{t: para + 0.16, d: 0.06, v: 1.5, q: {manoD: [0.05, 0.28], giroD: -0.4}},
		]),
	};
	return {
		lugar,
		poner(t, c) {
			const n = aniosEn(t, E);
			lugar.poner(n);
			const k = clamp(n / 9.4);
			agente.barba(k, 0.05 * Math.sin(t * 13) * brinco(t, corre, para) + 0.04 * vibra(t, para, 5, 16));
			agente.pon(0.05 * brinco(t, corre, corre + 0.2), 0.06 * Math.sin(t * 21) * brinco(t, corre, para));
			agente.baja(0.7 * prog(t, para - 0.1, para + 0.08));
			X.exp.visible = n < 4;
			// tiembla rapidito mientras pasan los años
			const v = brinco(t, corre, para);
			agente.poner({...a.a.en(t), x: -0.3 + 0.012 * v * Math.sin(t * 61), y: 0.16}, c);
			// ¿a quién buscaban? al que se asoma atrás de los papeles
			const s = easeOutBack(clamp((t - para + 0.1) / 0.22), 1.7);
			if (s > 0.01) billete.poner({...a.b.en(t), x: 0.62, y: lerp(0.9, 1.62, s), z: 0.42, escala: 0.62, onda: 0.2, fase: t * 7}, c);
		},
	};
}

/** 17. «Caso cerrado»: ¡tras!, la barba al suelo */
export function escenaCerrado(o: Mesa): Escena {
	const {E, act, agente, niebla, tijeras, X} = o;
	const lugar = o.lugares.oficina();
	const extra = new THREE.Group();
	const barba = barbota(TINTAS);
	const polvo = crearAterrizaje(5);
	const brilla = new Destellos(18, 5, 1.1, 0.8);
	extra.add(barba, polvo.g, brilla.c.mesh);
	const corta = TIJERA(E);
	const t0 = E.c17 - 0.3;
	const t1 = E.c18 + 0.2;
	const a = {
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: -0.42, z: 1.15, manoI: [-0.14, -0.1], formaI: PU, manoD: [0.14, -0.3], formaD: RE, ojos: 'normal', cejas: 0.7, mira: 0.4, gesto: -0.2}},
			{t: corta + 0.08, d: 0.06, v: 1.6, q: {manoI: [-0.34, 0.26], formaI: A, manoD: [0.3, 0.26], formaD: A, gesto: 1, boca: 0.5, curva: -0.08, cejasSuben: 1}},
			{t: E.cerrado + 0.12, d: 0.08, q: {manoI: [-0.32, 0.2], formaI: A, manoD: [0.24, 0.0], formaD: OK, boca: 0.4, ojos: 'feliz', cabeza: 0.1, cejas: 0.4}},
		]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: 0.46, z: 1.35, manoD: [-0.2, 0.0], formaD: PU, brazoDFrente: true, codoD: [0.6, -1], objD: 1.2, manoI: [-0.3, -0.1], formaI: RE, mira: -0.6, pupila: [-0.8, -0.3], cejas: -0.4}},
			{t: corta - 0.02, d: 0.05, v: 1.7, q: {manoD: [-0.3, 0.02]}},
			{t: E.cerrado - 0.04, d: 0.07, v: 1.5, q: {manoD: [0.27, 0.2], objD: 0.1, codoD: [1, -0.3], cejasSuben: 1, mira: 0, pupila: [0, 0], gesto: 1, brazoDFrente: false}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(9.99);
			X.tijeras.visible = true;
			tijeras.abre(t < corta - 0.06 ? 1 : t < corta ? 1 - prog(t, corta - 0.06, corta) : 0.5 * prog(t, corta + 0.1, corta + 0.2));
			agente.barba(t < corta ? 1 : 0);
			agente.pon(0.12 * brinco(t, corta, corta + 0.24));
			agente.baja(0.55);
			agente.poner({...a.a.en(t), y: 0.05 * brinco(t, corta + 0.04, corta + 0.24)}, c);
			o.inspector(a.i.en(t), c, t, 0.06);
			const u = t - corta;
			barba.visible = u >= 0;
			const cae = 0.34;
			const k = clamp(u / cae);
			barba.position.set(-0.42 + 0.02 * k, lerp(1.38, 0.62, k * k), 1.32);
			barba.rotation.z = 0.12 * Math.sin(u * 9) * (1 - 0.5 * k);
			const pl = Math.exp(-Math.max(0, u - cae) * 9);
			barba.scale.set(1.06 + (u > cae ? 0.3 + 0.2 * pl : 0), u > cae ? 0.62 - 0.12 * pl : 1.08, 1);
			polvo.poner(u - cae, [-0.42, 0.02, 1.4], 0.6, 0.2);
			brilla.poner(t, [-0.42, 1.6, 0.8], 0.9 * entra(t, corta + 0.2, 0.2) * (t < t1 ? 1 : 0));
		},
	};
}
