import * as THREE from 'three';
import {crearPuf} from '../../coco/efectos';
import {clamp, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog} from '../../util';
import {Rejas} from '../elenco';
import {CAMA, Celda, PUERTA} from '../lugares/celda';
import {Destellos, placa} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, PU, RE, SE, vibra} from './base';

/* 2. El muñeco en la cama: la Directora cuenta a todos, y la cabeza de almohada se cae. */

const YB = CAMA.bajo + 0.2;
/** Don Chucho sentado en la cama de arriba, tejiendo */
export const SENTADO = {x: -0.75, y: CAMA.alto, z: CAMA.z, baja: 0.27, pieI: [0.12, 0.02] as [number, number], pieD: [-0.12, 0.02] as [number, number]};

export function escenaCelda(o: Mesa): Escena & {lugar: Celda} {
	const {E, act, memo, chucho, rejas, doble, X} = o;
	const lugar = new Celda();
	const brillos = new Destellos(16, 5, 2.3, 1.15);
	const puf = crearPuf(4);
	const pufs = Array.from({length: 5}, (_, i) => crearPuf(20 + i));
	/** lo que solo sale de día: se apaga cuando la celda vuelve a salir de noche */
	const extra = new THREE.Group();
	lugar.raiz.add(extra);
	extra.add(brillos.c.mesh, puf.mesh, ...pufs.map((p) => p.mesh));
	// las otras cuatro veces que se asoma la Directora
	const copias = Array.from({length: 4}, () => new Rejas());
	const placas = ['1', '2', '3', '4', '5'].map((n) => placa(n));
	extra.add(...copias.map((r) => r.g), ...placas);

	const cae = E.dos + 0.66;
	const agarra = E.una - 0.06;
	const veces = E.cuenta;

	const a = {
		memo: act(memo, E.c2 - 0.1, E.todos - 0.05, [
			{t: E.c2 - 0.1, corte: true, q: {x: 0.46, z: 0.75, mira: -0.2, manoI: [0.1, -0.24], formaI: G, manoD: [-0.1, -0.22], formaD: G, gesto: 1, cejas: -0.7, cabeza: 0.06}},
			{t: E.paso1 + 0.3, q: {manoI: [-0.09, -0.4], formaI: PU, manoD: [0.24, 0.3], formaD: SE, cabeza: -0.04, curva: -0.06}},
			{t: E.muneco - 0.14, d: 0.08, v: 1.3, q: {manoI: [-0.46, 0.06], formaI: A, giroI: 0.2, manoD: [0.34, 0.32], formaD: A, curva: -0.16, cabeza: -0.08, mira: -0.55, ojos: 'feliz', baja: 0.03}},
			{t: E.muneco + 0.3, q: {manoI: [-0.44, -0.06], manoD: [0.3, 0.2], curva: -0.08}},
			{t: E.cama - 0.06, q: {ojos: 'normal', manoI: [-0.47, -0.12], formaI: SE, giroI: 0, manoD: [0.12, -0.24], formaD: PU, mira: -0.6, curva: -0.12}},
			{t: E.jiji - 0.08, q: {manoI: [0.12, 0.12], formaI: G, brazoIFrente: true, manoD: [0.09, -0.2], ojos: 'feliz', hombros: 0.06, mira: -0.1, curva: 0.1, cabeza: 0.1}},
			{t: E.jiji + 0.1, q: {hombros: 0.0}},
			{t: E.jiji + 0.2, d: 0.05, q: {hombros: 0.05, tronco: 0.1, manoD: [0.3, 0.02], mira: -0.6}},
			// se esconde a la izquierda y se asoma en grande
			{t: E.dos - 0.1, corte: true, q: {x: -2.1, z: 1.25, giro: 0.1, mira: 0.4, manoD: [0.2, 0.2], formaD: G, manoI: [-0.09, -0.4], gesto: 0.9, cejas: -0.6, pupila: [0.8, 0.1]}},
			{t: E.dos + 0.16, d: 0.14, q: {x: -1.56}},
			{t: cae + 0.02, d: 0.03, seco: true, v: 1.5, q: {ojos: 'susto', cejas: 1, gesto: -0.5, boca: 0.4, manoD: [0.12, 0.24], y: 0.05}},
			{t: cae + 0.2, q: {y: 0, boca: 0.1, tiembla: 0.7}},
			{t: E.almohada, q: {x: -1.42, manoD: [0.05, 0.12], formaD: G, brazoDFrente: true, gesto: -0.7}},
			{t: E.tarde - 0.1, q: {x: -1.36, ojos: 'normal', gesto: 1, boca: 0, manoD: [0.24, 0.34], formaD: A, brazoDFrente: false, cejas: 0.9, tiembla: 0, pupila: [0.6, 0], cabeza: 0.12}},
			{t: E.tarde + 0.24, q: {giroD: 0.5}},
			{t: E.tarde + 0.42, q: {giroD: -0.4}},
			{t: E.tarde + 0.6, q: {giroD: 0.4}},
		], 'M', [{t0: E.jiji + 0.2, t1: E.jiji + 0.66, de: [0.46, 0.75], a: [-2.3, 1.5], corre: 1, paso: 0.55, suave: 0.12}]),
		/** ya rodeado, en medio de la celda */
		memo2: act(memo, E.todos - 0.2, E.c3 + 0.3, [
			{t: E.todos - 0.2, corte: true, q: {x: 0, z: 1.0, manoI: [-0.24, 0.1], manoD: [0.24, 0.1], formaI: A, formaD: A, ojos: 'susto', gesto: -0.5, cejas: 0.9, boca: 0.2, pieI: [-0.15, 0], pieD: [0.15, 0]}},
			{t: veces[0] + 0.02, d: 0.03, seco: true, v: 1.4, q: {mira: 0.8, pupila: [0.8, 0], manoI: [-0.34, 0.1], manoD: [0.12, 0.3], tronco: -0.1, y: 0.05}},
			{t: veces[0] + 0.16, q: {y: 0}},
			{t: veces[1] + 0.02, d: 0.03, seco: true, v: 1.4, q: {mira: -0.8, pupila: [-0.8, 0], manoI: [-0.12, 0.3], manoD: [0.34, 0.1], tronco: 0.1, y: 0.05}},
			{t: veces[1] + 0.16, q: {y: 0}},
			{t: veces[2] + 0.02, d: 0.03, seco: true, v: 1.4, q: {mira: 0.2, pupila: [0.3, 1], manoI: [-0.3, 0.36], manoD: [0.3, 0.36], tronco: 0, cabeza: -0.12, y: 0.06}},
			{t: veces[2] + 0.16, q: {y: 0}},
			{t: veces[3] + 0.02, d: 0.03, seco: true, v: 1.4, q: {mira: -0.6, pupila: [-0.8, -0.8], manoI: [-0.36, 0.0], manoD: [0.2, 0.3], cabeza: 0.1, y: 0.05}},
			{t: veces[3] + 0.16, q: {y: 0}},
			{t: veces[4] + 0.02, d: 0.03, seco: true, v: 1.4, q: {mira: 0.5, pupila: [0.8, 0.9], manoI: [-0.2, 0.3], manoD: [0.36, 0.06], cabeza: -0.08, y: 0.05}},
			{t: veces[4] + 0.16, q: {y: 0}},
			// se rinde: brazos caídos
			{t: E.dia - 0.05, q: {ojos: 'medio', mira: 0, pupila: [0, 0], cejas: 0.9, gesto: -0.8, boca: 0, manoI: [-0.1, -0.52], manoD: [0.1, -0.52], formaI: RE, formaD: RE, curva: 0.22, cabeza: 0.16, hombros: -0.02, baja: 0.05}},
		], undefined),
		chucho: act(chucho, E.c2 - 0.1, E.c3 + 0.3, [
			{t: E.c2 - 0.1, corte: true, q: {...SENTADO, manoI: [0.12, -0.2], manoD: [-0.1, -0.2], formaI: PU, formaD: PU, mira: 0.15, pupila: [0.2, -0.8], gesto: 0.6, cejasSuben: 0.6}},
			{t: E.muneco, q: {mira: 0.35, cabeza: 0.1, cejasSuben: 1.1, pupila: [0.6, -1]}},
			{t: E.jiji, q: {ojos: 'medio', cabeza: -0.05, gesto: 0.1, cejasSuben: 0}},
			{t: E.uno - 0.08, d: 0.06, q: {ojos: 'normal', mira: 0.6, pupila: [0.8, -0.4], manoI: [-0.26, 0.34], formaI: A, manoD: [-0.06, -0.22], gesto: 1, cejasSuben: 0.9, cabeza: 0.06}},
			{t: E.uno + 0.18, q: {giroI: 0.5}},
			{t: E.uno + 0.34, q: {giroI: -0.4}},
			{t: E.uno + 0.5, q: {giroI: 0.3}},
			{t: E.dos + 0.2, q: {giroI: 0, manoI: [0.12, -0.2], formaI: PU, manoD: [-0.1, -0.2], mira: 0.1, pupila: [-0.4, -1]}},
			{t: cae + 0.05, d: 0.04, q: {ojos: 'susto', cejasSuben: 1.2, cabeza: 0.12, boca: 0.2}},
			{t: E.tarde, q: {ojos: 'normal', boca: 0, gesto: 0.2, cabeza: 0}},
		]),
		rejas: act(rejas, E.uno - 0.4, E.todos + 0.02, [
			{t: E.uno - 0.4, corte: true, q: {x: PUERTA.x, z: -2.0, mira: -0.4, manoI: [-0.16, 0.1], formaI: SE, manoD: [0.13, -0.3], formaD: PU, cejas: -0.5, gesto: 0.1}},
			{t: E.uno - 0.04, d: 0.08, v: 1.2, q: {mira: -0.75, manoI: [-0.36, 0.34], formaI: SE, curva: -0.08, cabeza: -0.05}},
			{t: E.uno + 0.3, q: {manoI: [-0.32, 0.24]}},
			{t: E.dos - 0.06, d: 0.08, v: 1.2, q: {manoI: [-0.42, -0.02], formaI: SE, curva: 0.08, cabeza: 0.06, mira: -0.8}},
			{t: E.dos + 0.34, q: {ojos: 'medio', cejas: -0.9, cabeza: 0.12, curva: 0.16, manoI: [-0.4, -0.1]}},
			// un toquecito… y se cae la cabeza
			{t: cae - 0.06, d: 0.05, q: {manoI: [-0.47, -0.08], tronco: -0.08}},
			{t: cae + 0.06, d: 0.03, seco: true, v: 1.5, q: {ojos: 'susto', cejas: 0.7, cejasSuben: 1.1, manoI: [-0.22, 0.24], formaI: A, tronco: 0.06, curva: -0.05, cabeza: -0.08, boca: 0.4}},
			{t: agarra, d: 0.1, q: {ojos: 'normal', boca: 0, manoI: [-0.28, 0.34], formaI: PU, objI: 0.1, mira: -0.55, pupila: [-0.8, 0.4], cejasSuben: 0.4, curva: 0}},
			{t: E.almohada, d: 0.05, v: 1.3, q: {cejas: -0.9, cabeza: 0.08, manoI: [-0.33, 0.4], objI: -0.18, manoD: [0.34, 0.06], formaD: A, tronco: 0.03}},
			{t: E.almohada + 0.3, q: {objI: 0.16, cabeza: -0.06, manoI: [-0.28, 0.36]}},
			{t: E.tarde - 0.16, d: 0.2, q: {ojos: 'medio', mira: -0.1, pupila: [-0.9, 0], cejas: -1, gesto: -0.3, boca: 0, manoI: [-0.24, 0.02], manoD: [0.16, -0.2], formaD: PU, objI: 0, cabeza: 0.04}},
			{t: E.tarde + 0.4, q: {mira: -0.5, pupila: [-1, -0.1]}},
		], 'R', [{t0: E.uno - 0.34, t1: E.uno - 0.02, de: [PUERTA.x, -2.0], a: [0.92, -0.42], paso: 0.42, suave: 0.12}, {t0: E.dos + 0.02, t1: E.dos + 0.5, de: [0.92, -0.42], a: [-0.28, 0.02], paso: 0.42}]),
	};
	/** cada asomada: de dónde sale y a dónde llega (x, y, giro), qué tan cerca y dónde va su número */
	const sale = [
		{x: [2.0, 1.12], y: [0, 0], z: -0.35, giro: [0.1, 0.12], e: 1, num: [-0.44, 2.02]},
		{x: [-2.7, -1.2], y: [0, 0], z: 0.7, giro: [0.0, 0.14], e: 0.98, num: [0.42, 1.98]},
		{x: [0.36, 0.36], y: [5.6, 3.72], z: 0.35, giro: [Math.PI, Math.PI], e: 0.98, num: [-0.52, -1.3]},
		{x: [-2.6, -1.86], y: [0.27, 0.27], z: 0.15, giro: [Math.PI / 2, Math.PI / 2], e: 0.78, num: [1.3, 0.5]},
		{x: [0.52, 0.52], y: [-2.2, -0.62], z: 3.1, giro: [-0.12, 0.08], e: 1, num: [-0.4, 1.86]},
	];
	const poses = [
		{manoI: [-0.42, 0.16], formaI: SE, manoD: [0.14, -0.26], formaD: PU, cejas: -0.8, mira: -0.5, boca: 0.3},
		{manoD: [0.42, 0.16], formaD: SE, manoI: [-0.14, -0.26], formaI: PU, cejas: -0.8, mira: 0.5, boca: 0.3},
		{manoI: [-0.36, 0.3], formaI: SE, manoD: [0.3, 0.3], formaD: A, cejas: -0.6, mira: -0.2, boca: 0.5},
		{manoI: [-0.3, 0.42], formaI: A, manoD: [0.2, 0.4], formaD: SE, cejas: -0.6, mira: 0.2, boca: 0.3},
		{manoI: [-0.24, 0.2], formaI: G, manoD: [0.24, 0.2], formaD: G, cejas: -0.7, mira: -0.4, boca: 0.4},
	] as const;
	const w = new THREE.Vector3();

	return {
		lugar,
		extra,
		poner(t, c) {
			const reloj = easeInOutSine(prog(t, E.todos + 0.05, E.dia + 0.1));
			lugar.hora(9 + 24 * reloj, 20 * prog(t, E.c2, E.todos));
			// el día da una vuelta completa, sin parpadeos
			const oscuro = t > E.todos ? 0.5 - 0.5 * Math.cos(reloj * Math.PI * 2) : 0;
			lugar.luz(oscuro * 0.95);
			const tono = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#B9BDF0'), oscuro);
			lugar.puerta(t < E.uno ? entra(t, E.uno - 0.5, 0.24, 1.2) : 1);

			// ---- El Doble en la cama, con su cobija
			const mece = 0.012 * Math.sin(t * 2.2);
			doble.poner({x: -0.02, y: YB, z: CAMA.z, giro: -Math.PI / 2, cabeza: mece + 0.03 * vibra(t, E.muneco, 5, 22), tono}, c);
			doble.sombra.visible = false;
			// la cabeza rueda de la almohada al piso; la Directora la levanta del gorro
			const kc = prog(t, cae, cae + 0.3);
			doble.cabeza.visible = t < agarra;
			if (kc > 0) {
				const dx = 0.62 * easeOutCubic(kc);
				const dy = -0.62 * kc * kc + 0.12 * Math.sin(Math.PI * kc) + 0.09 * brinco(t, cae + 0.3, cae + 0.46);
				doble.cabeza.position.set(dy, 1.2 - dx, 6 * 0.004 + 0.62 * easeOutCubic(kc));
				doble.cabeza.rotation.z = -2.1 * easeOutCubic(kc) + mece;
			} else doble.cabeza.position.set(0, 1.2, 6 * 0.004);
			X.cabeza.visible = t >= agarra && t < E.todos;
			puf.poner(t - cae - 0.28, [-0.55, 0.18, 0.05], 0.42, 0.02);
			brillos.poner(t, [-0.75, 1.0, -0.3], clamp(entra(t, E.muneco - 0.05, 0.2)) * (1 - prog(t, E.jiji - 0.1, E.jiji + 0.3)));

			// ---- Don Chucho teje arriba
			const q = {...a.chucho.en(t), tono};
			if (t < E.todos) {
				const saluda = t > E.uno - 0.1 && t < E.dos + 0.16;
				if (!saluda) {
					const h = 0.03 * Math.sin(t * 15);
					q.manoI = [(q.manoI?.[0] ?? 0) + h, (q.manoI?.[1] ?? 0) + 0.6 * h];
					q.manoD = [(q.manoD?.[0] ?? 0) - h, (q.manoD?.[1] ?? 0) + 0.5 * h];
				}
			}
			chucho.poner(q, c);
			chucho.sombra.visible = false;
			X.tejido.visible = true;

			// ---- Memo
			if (t < E.todos - 0.05) {
				const sale1 = t > E.jiji + 0.68 && t < E.dos - 0.08;
				if (!sale1) memo.poner({...a.memo.en(t), tono}, c);
				memo.moverPompon(0.02 * Math.sin(t * 9), 0.012 * Math.sin(t * 11));
			} else memo.poner({...a.memo2.en(t), tono}, c);

			// ---- la Directora
			if (t > E.uno - 0.36 && t < E.todos - 0.05) {
				rejas.poner(a.rejas.en(t), c);
				X.llaves.visible = true;
			}
			// ---- cinco conteos: sale de todos lados
			sale.forEach((s, i) => {
				const r = i ? copias[i - 1] : rejas;
				const e = veces[i] - 0.05;
				const k = t < e ? 0 : easeOutBack(clamp((t - e) / 0.2), 1.5);
				const pl = placas[i];
				pl.visible = t > e + 0.05;
				pufs[i].apagar();
				if (i) r.g.visible = t > e;
				if (t <= e) return;
				const p = poses[i];
				const x = lerp(s.x[0], s.x[1], k);
				const y = lerp(s.y[0], s.y[1], k);
				const giro = lerp(s.giro[0], s.giro[1], k) + 0.03 * Math.sin(t * 5 + i * 2);
				const punza = 0.03 * Math.sin((t - e) * 11);
				r.poner({x, y, z: s.z, giro, escala: s.e, ...p, manoI: [p.manoI[0] + punza, p.manoI[1]], manoD: [p.manoD[0] + punza, p.manoD[1]], cabeza: 0.06 * Math.sin(t * 6 + i), tono}, c);
				r.sombra.visible = i < 2;
				const kp = entra(t, e + 0.06, 0.2, 2.2);
				w.set(x + s.num[0], y + s.num[1], s.z + 0.3);
				pl.position.copy(w);
				pl.scale.setScalar(Math.max(0.001, kp * (i === 4 ? 0.6 : 0.92) * (1 + 0.06 * vibra(t, E.dia, 6, 22))));
				pl.quaternion.identity();
				pl.rotation.z = 0.12 * Math.sin(t * 5 + i);
			});
			for (const r of copias) if (t < veces[0]) r.g.visible = false;
		},
	};
}
