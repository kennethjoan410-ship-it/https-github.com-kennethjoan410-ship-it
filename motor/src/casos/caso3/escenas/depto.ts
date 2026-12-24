import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {clamp, easeOutBack, easeOutCubic, prog} from '../../../util';
import {Resplandor} from '../../utileria';
import {ABRE, TOCA} from '../eventos';
import {A, brinco, entra, type Escena, G, type Mesa, PU, RE, SE, vibra} from '../mesa';

/** 12. «Era un abuelito… de más de setenta años»: tocan la puerta listos para lo peor */
export function escenaAbuelito(o: Mesa): Escena {
	const {E, act, agente, niebla, abuelito, X} = o;
	const lugar = o.lugares.depto();
	const extra = new THREE.Group();
	const res = new Resplandor('#FFE9A0', 1.5, 14);
	const brilla = new Destellos(20, 7, 1.3, 1.1);
	extra.add(res.g, brilla.c.mesh);
	const toca = TOCA(E);
	const abre = ABRE(E);
	const t0 = E.c12 - 0.3;
	const t1 = E.c13 + 0.2;
	const a = {
		a: act(agente, t0, t1, [
			{t: t0, corte: true, q: {x: -0.86, z: 0.35, manoD: [0.32, 0.2], formaD: PU, manoI: [-0.2, -0.08], formaI: PU, codoI: [-1, 0.2], mira: 0.5, cejas: -0.8, gesto: -0.3, tronco: 0.05}},
			...toca.flatMap((e) => [
				{t: e - 0.05, d: 0.03, v: 2, seco: true, q: {manoD: [0.42, 0.22] as [number, number]}},
				{t: e + 0.03, d: 0.04, v: 1.8, seco: true, q: {manoD: [0.32, 0.2] as [number, number]}},
			]),
			{t: abre - 0.02, d: 0.06, v: 1.6, q: {manoD: [0.26, 0.24], formaD: A, manoI: [-0.3, 0.22], formaI: A, tronco: -0.12, curva: -0.1, cejas: 0.6, cejasSuben: 1, hombros: 0.05, mira: 0.7}},
			{t: abre + 0.62, d: 0.09, q: {manoD: [0.2, -0.16], formaD: RE, manoI: [-0.2, -0.1], formaI: RE, tronco: 0.02, curva: 0, hombros: 0, ojos: 'susto', gesto: -0.2, boca: 0.8, pupila: [0.7, -1], cabeza: 0.1}},
			{t: E.setenta, d: 0.09, q: {boca: 0.15, ojos: 'normal', gesto: -0.4, cejas: 1, cabeza: 0.18}},
		]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: 0.98, z: 0.35, manoI: [-0.26, 0.06], formaI: SE, manoD: [0.2, -0.14], formaD: PU, mira: -0.5, pupila: [-0.8, 0], cejas: -0.8, tronco: -0.05}},
			{t: abre - 0.02, d: 0.06, v: 1.6, q: {manoI: [-0.24, 0.22], formaI: A, manoD: [0.3, 0.16], formaD: A, tronco: 0.05, curva: -0.1, cejas: 0.6, cejasSuben: 1, hombros: 0.05, ojos: 'susto', mira: -0.7, pupila: [-1, 0]}},
			{t: abre + 0.66, d: 0.09, q: {manoI: [-0.1, 0.14], formaI: A, manoD: [0.2, -0.12], formaD: RE, tronco: -0.03, curva: 0, hombros: 0, ojos: 'normal', pupila: [-0.7, -1], cabeza: -0.12, cejas: 0.9}},
			{t: E.deMas + 0.3, d: 0.09, q: {manoI: [-0.24, 0.04], formaI: SE, giroI: 0.3, pupila: [-0.6, -0.8]}},
		], 'I'),
		h: act(abuelito, t0, t1, [
			{t: t0, corte: true, q: {x: 0, z: -1.95, manoI: [0.03, -0.1], formaI: G, manoD: [-0.03, -0.1], formaD: G, codoI: [-1, -0.2], codoD: [1, -0.2], ojos: 'feliz', gesto: 1, cabeza: 0}},
			{t: abre + 0.62, d: 0.16, q: {x: 0, z: -0.1, cabeza: 0.1}},
			{t: E.deMas - 0.04, d: 0.1, q: {manoI: [0.0, 0.0], manoD: [0.0, 0.0], ojos: 'normal', cejasSuben: 1, cejas: 0.6, cabeza: -0.08}},
			{t: E.setenta - 0.04, d: 0.1, v: 1.3, q: {ojos: 'feliz', cabeza: 0.12, boca: 0.5}},
			{t: E.setenta + 0.36, d: 0.1, q: {cabeza: -0.1, boca: 0.2}},
		], undefined, [{t0: abre + 0.12, t1: abre + 0.62, de: [0, -1.95], a: [0, -0.1], paso: 0.3}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const k = easeOutBack(clamp((t - abre) / 0.3), 1.2);
			lugar.poner(t, k);
			agente.barba(0.5, 0.04 * vibra(t, abre, 5, 14));
			agente.pon(0.1 * brinco(t, abre + 0.04, abre + 0.3), 0);
			agente.baja(prog(t, abre + 0.6, abre + 0.8));
			agente.poner(a.a.en(t), c);
			o.inspector(a.i.en(t), c, t, 0.05 + 0.14 * brinco(t, abre, abre + 0.5));
			abuelito.vida(t);
			X.galletas.visible = true;
			const q = a.h.en(t);
			X.galletas.position.set(0, 0.17 + 0.8 * ((q.manoI?.[1] ?? 0) + 0.02), 17 * 0.004);
			if (t > abre - 0.05) abuelito.poner({...q, y: 0.04 * Math.abs(Math.sin(t * 11)) * brinco(t, abre + 0.1, abre + 0.9)}, c);
			const s = entra(t, abre + 0.5, 0.3, 1.4);
			res.g.position.set(0, 0.62, -0.45);
			res.poner(t, 0.85 * clamp(s));
			brilla.poner(t, [0, 0.75, 0.05], 0.9 * clamp(s));
			lugar.luz.visible = false;
			niebla.saluda(0.7 * easeOutCubic(prog(t, abre, abre + 0.08)) * (1 - prog(t, abre + 0.2, abre + 0.4)));
		},
	};
}
