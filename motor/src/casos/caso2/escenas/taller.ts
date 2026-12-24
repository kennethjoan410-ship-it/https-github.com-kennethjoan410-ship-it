import * as THREE from 'three';
import {Destellos, gotasLlanto} from '../../../carcel/utileria';
import {crearConfeti} from '../../../coco/efectos';
import {easeOutBack, easeOutCubic, prog} from '../../../util';
import {A, brinco, type Escena, type Mesa, OK, PU, SE, SO, TINTAS, vibra} from '../mesa';
import {banqueta, Caballete} from '../utileria';

/* El sospechoso famoso: Picasso sale como estrella, enseña lo que pinta y lo interrogan debajo de una lámpara. */

/** 9. «Un sospechoso famoso: Pablo Picasso.» */
export function escenaFamoso(o: Mesa): Escena {
	const {E, act, picasso, niebla, X} = o;
	const lugar = o.lugares.taller();
	const extra = new THREE.Group();
	const conf = [crearConfeti(71), crearConfeti(83)];
	const brillos = new Destellos(26, 15, 2.0, 2.0);
	extra.add(brillos.c.mesh, ...conf.map((x) => x.mesh));
	const abre = E.pablo - 0.1;
	const a = {
		i: act(niebla, E.c9 - 0.3, E.c10 + 0.2, [
			{t: E.c9 - 0.3, corte: true, q: {x: -0.3, z: 1.7, manoI: [-0.2, -0.1], formaI: PU, codoI: [-1, 0.1], manoD: [0.33, 0.2], formaD: SE, cejas: -0.6, gesto: 0.4, curva: 0.04, cabeza: -0.06}},
			{t: E.c9 + 0.34, d: 0.08, q: {manoD: [0.3, 0.28], cabeza: 0.05}},
			{t: E.famoso - 0.08, d: 0.08, v: 1.5, q: {manoD: [0.5, 0.2], formaD: A, tronco: -0.06, cabeza: -0.08, mira: 0.7, cejasSuben: 1, cejas: 0, gesto: 0.8}},
			{t: abre - 0.16, d: 0.12, v: 1.6, seco: true, q: {x: -2.7}},
		], 'I'),
		p: act(picasso, E.c9 - 0.3, E.c10 + 0.2, [
			{t: E.c9 - 0.3, corte: true, q: {x: 0.02, z: 0.1, manoI: [-0.2, -0.12], formaI: SO, codoI: [-1, 0.1], manoD: [0.24, 0.02], formaD: SO, ojos: 'medio', gesto: 0.8, tronco: 0.08}},
			{t: E.pablo + 0.06, d: 0.06, v: 1.6, q: {manoI: [-0.42, 0.14], codoI: [-1, -0.35], manoD: [0.34, 0.36], objD: -0.2, ojos: 'normal', gesto: 1, boca: 0.4, tronco: -0.04, curva: -0.08, cejasSuben: 0.8}},
			{t: E.picasso - 0.05, d: 0.06, v: 1.6, q: {manoI: [-0.22, -0.13], codoI: [-1, 0.1], manoD: [0.36, 0.2], objD: -0.35, ojoD: 'feliz', boca: 0, gesto: 1, tronco: 0.1, cadera: 0.03, cabeza: 0.12, curva: 0}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(0.985 * easeOutCubic(prog(t, abre, abre + 0.36)) + 0.012 * Math.sin(t * 13) * (t < abre ? prog(t, E.famoso, abre) : 0), 0);
			if (t < abre + 0.2) o.inspector(a.i.en(t), c, t, 0.15);
			if (t > abre - 0.05) {
				X.paletaZ.visible = X.pincelZ.visible = true;
				picasso.poner({...a.p.en(t), y: 0.16 * brinco(t, abre + 0.06, abre + 0.34) + 0.07 * brinco(t, E.picasso - 0.05, E.picasso + 0.16)}, c);
			}
			brillos.poner(t, [0, 1.35, 0.5], prog(t, abre + 0.1, abre + 0.2));
			conf.forEach((x, i) => (t > abre ? x.poner(t - abre - 0.08, [i ? 1.1 : -1.1, 0.5, 0.0], 0.85) : x.apagar()));
		},
	};
}

/** 10. «¿¡YO!? ¡Si yo solo pinto!»: voltea el lienzo y ahí está el Inspector, hecho pedacitos */
export function escenaPinto(o: Mesa): Escena {
	const {E, act, picasso, niebla, X} = o;
	const lugar = o.lugares.taller();
	const extra = new THREE.Group();
	const cab = new Caballete(TINTAS);
	cab.g.position.set(0.46, 0, -0.2);
	cab.g.scale.setScalar(1.12);
	extra.add(cab.g);
	const a = {
		p: act(picasso, E.c10 - 0.3, E.c11 + 0.2, [
			{t: E.c10 - 0.3, corte: true, q: {x: -0.5, z: 0.2, manoI: [-0.3, 0.12], formaI: SO, manoD: [0.32, 0.14], formaD: SO, objD: -0.2, ojos: 'susto', gesto: -0.6, cejas: 0.9, cejasSuben: 1, tronco: -0.08, hombros: 0.05}},
			{t: E.si - 0.06, d: 0.08, v: 1.3, q: {ojos: 'normal', manoI: [-0.34, 0.04], manoD: [0.28, 0.16], objD: -0.4, tronco: 0.04, hombros: 0.03, cabeza: -0.08, cejas: 0.5}},
			{t: E.pinto - 0.1, d: 0.07, v: 1.6, q: {manoD: [0.44, 0.12], objD: -0.9, mira: 0.6, pupila: [1, 0], tronco: 0.1, cejas: 0, gesto: 0.8}},
			{t: E.pinto + 0.24, d: 0.1, v: 1.4, q: {manoD: [0.32, 0.26], objD: -0.3, manoI: [-0.24, -0.08], mira: 0, pupila: [0, 0], ojos: 'feliz', gesto: 1, tronco: -0.04, cabeza: 0.1}},
		], 'Z'),
		i: act(niebla, E.pinto - 0.3, E.c11 + 0.2, [
			{t: E.pinto - 0.3, corte: true, q: {x: 2.3, z: -0.55, manoI: [-0.2, 0.0], formaI: A, manoD: [0.2, 0.0], formaD: A, ojos: 'susto', gesto: -0.5, cejas: 0.6, cejasSuben: 1, mira: -0.8, pupila: [-1, -0.2], tronco: -0.1}},
			{t: E.pinto + 0.1, d: 0.1, v: 1.5, seco: true, q: {x: 1.22}},
			{t: E.pinto + 0.36, d: 0.08, q: {mira: 0, pupila: [0, 0], cabeza: 0.12, manoI: [-0.12, 0.16], formaI: SE, giroI: -0.5}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(1, 0);
			X.paletaZ.visible = X.pincelZ.visible = true;
			cab.gira(easeOutBack(prog(t, E.pinto - 0.06, E.pinto + 0.14), 1.2));
			cab.g.rotation.z = 0.04 * vibra(t, E.pinto + 0.04, 6, 26);
			picasso.poner({...a.p.en(t), y: 0.08 * brinco(t, E.c10, E.c10 + 0.2)}, c);
			if (t > E.pinto) o.inspector(a.i.en(t), c, t, 0);
		},
	};
}

/** 11. «Lo interrogaron… y era inocente.» */
export const LAMPARA = [0, 1.25, 0.1] as [number, number, number];
export function escenaInocente(o: Mesa): Escena {
	const {E, act, picasso, frances, X} = o;
	const lugar = o.lugares.taller();
	const extra = new THREE.Group();
	const banco = banqueta(TINTAS, 0.36, 0.5, '#7D52CC');
	banco.position.set(-0.3, 0, 0.1);
	const gotas = gotasLlanto();
	const brillos = new Destellos(18, 61, 1.8, 1.4);
	extra.add(banco, gotas.c.mesh, brillos.c.mesh);
	const ya = E.inocente - 0.04;
	const a = {
		p: act(picasso, E.c11 - 0.3, E.c12 + 0.2, [
			{t: E.c11 - 0.3, corte: true, q: {x: -0.3, z: 0.18, baja: 0.07, pieI: [-0.2, 0], pieD: [0.18, 0], manoI: [0.1, -0.24], manoD: [-0.08, -0.2], formaI: 'junta', formaD: 'junta', codoI: [-1, -0.1], codoD: [1, -0.1], ojos: 'susto', gesto: -0.4, cejas: 0.9, hombros: 0.05, mira: 0.3, pupila: [0.8, 0.1], tiembla: 1}},
			{t: E.interrogaron + 0.34, d: 0.08, v: 1.4, q: {manoI: [-0.32, 0.08], manoD: [0.3, 0.1], formaI: A, formaD: A, codoI: [-1, -0.35], codoD: [1, -0.35], cabeza: -0.1, boca: 0.3}},
			{t: E.interrogaron + 0.7, d: 0.1, q: {manoI: [-0.24, -0.02], manoD: [0.02, 0.0], formaD: SE, giroD: -0.5, cabeza: 0.1, boca: 0.1, ojos: 'normal'}},
			{t: ya, d: 0.05, v: 1.8, q: {baja: 0, pieI: [-0.09, 0], pieD: [0.09, 0], manoI: [-0.36, 0.34], manoD: [0.36, 0.34], formaI: A, formaD: A, ojos: 'feliz', gesto: 1, boca: 0.5, hombros: 0, mira: 0, pupila: [0, 0], cejas: 0.2, cabeza: 0, tiembla: 0}},
			{t: ya + 0.5, d: 0.12, q: {manoI: [-0.2, -0.13], formaI: PU, codoI: [-1, 0.1], manoD: [0.26, 0.24], ojos: 'normal', boca: 0.1}},
		]),
		f: act(frances, E.c11 - 0.3, E.c12 + 0.2, [
			{t: E.c11 - 0.3, corte: true, q: {x: 0.66, z: 0.25, manoI: [-0.26, 0.0], formaI: SO, objI: 0.15, manoD: [0.1, 0.0], formaD: SO, objD: 0.7, tronco: -0.1, mira: -0.6, pupila: [-1, 0], cejas: -0.8, gesto: -0.5}},
			{t: E.interrogaron, d: 0.07, v: 1.4, q: {tronco: -0.22, manoD: [-0.16, 0.16], objD: 0.9, boca: 0.5}},
			{t: E.interrogaron + 0.36, d: 0.07, v: 1.3, q: {tronco: -0.12, manoD: [0.04, 0.02], boca: 0.1}},
			{t: E.interrogaron + 0.58, d: 0.07, v: 1.3, q: {tronco: -0.24, manoD: [-0.18, 0.18], boca: 0.5}},
			{t: E.yEra - 0.06, d: 0.1, q: {tronco: -0.02, manoI: [-0.2, -0.02], manoD: [-0.08, 0.0], objD: 0.5, mira: -0.2, pupila: [-0.6, -0.8], boca: 0, cejas: 0.2, cejasSuben: 0.6}},
			{t: ya, d: 0.06, v: 1.5, q: {mira: 0, pupila: [0, 0], gesto: 1, ojos: 'feliz', manoD: [0.24, 0.2], formaD: OK, manoI: [-0.24, 0.0], tronco: 0.03}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const baja = easeOutBack(prog(t, E.c11 - 0.02, E.c11 + 0.26), 1.5) * (1 - easeOutCubic(prog(t, ya, ya + 0.3)));
			lugar.poner(1, baja, 0.09 * Math.sin((t - E.c11) * 6.5) * Math.exp(-(t - E.c11) * 0.9));
			X.libreta.visible = true;
			X.lapiz.visible = t < ya;
			const w = a.f.en(t);
			const escribe = t > E.yEra && t < ya ? 0.025 * Math.sin(t * 44) : 0;
			frances.poner({...w, manoD: w.manoD ? [w.manoD[0] + escribe, w.manoD[1]] : undefined}, c);
			const q = a.p.en(t);
			picasso.poner({...q, y: 0.17 * brinco(t, ya, ya + 0.26) + 0.08 * brinco(t, ya + 0.28, ya + 0.46)}, c);
			gotas.poner(t - E.interrogaron, o.donde(picasso.cabeza), t < ya ? 0.8 : 0);
			brillos.poner(t, [-0.2, 1.4, 0.4], prog(t, ya, ya + 0.1));
		},
	};
}
