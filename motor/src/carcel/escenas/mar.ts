import * as THREE from 'three';
import {crearAro, crearSalpicon} from '../../coco/efectos';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {AGUA, Mar, MUELLE} from '../lugares/mar';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, vibra} from './base';

/* 5. Nadando: la historia de Alcatraz. Salen 36 cabecitas y la ola grande se las lleva de regreso. */

const LADO = 0.12;
export const cuantosEn = (t: number, E: Mesa['E']) => 36 * easeInOutSine(prog(t, E.intentaron + 0.1, E.seis + 0.22));
/** x de la cresta de la ola grande */
export const olaEn = (t: number, E: Mesa['E']) => (t < E.oficial + 0.05 ? 9 : lerp(5.6, -5.2, prog(t, E.oficial + 0.1, E.logro + 0.32)));

export function escenaMar(o: Mesa): Escena {
	const {E, act, memo, foca, X} = o;
	const lugar = new Mar();
	const gotas = crearSalpicon(3, 60);
	const gotas2 = crearSalpicon(8, 34);
	const aros = [crearAro('#FFFFFF'), crearAro('#FFFFFF')];
	lugar.raiz.add(gotas.mesh, gotas2.mesh, ...aros.map((r) => r.o));
	const brinca = E.nadando + 0.24;
	const cae = E.splash;

	const a = act(memo, E.c5 - 0.2, E.c6 + 0.3, [
		{t: E.c5 - 0.2, corte: true, q: {manoI: [-0.3, 0.36], formaI: A, manoD: [0.18, 0.1], formaD: PU, gesto: 0.9, cejas: -0.6, curva: 0.08}},
		{t: E.paso4 + 0.14, q: {manoI: [-0.4, 0.02], manoD: [0.3, 0.36], formaD: A, curva: -0.12, cabeza: -0.05}},
		{t: E.paso4 + 0.46, q: {manoI: [-0.3, 0.34], manoD: [0.42, 0.04], curva: 0.1, cabeza: 0.06, mira: 0.5}},
		{t: E.nadando - 0.06, d: 0.07, q: {baja: 0.24, manoI: [-0.32, -0.26], manoD: [0.02, -0.3], curva: 0.22, tronco: 0.05, mira: 0.7, pieI: [-0.16, 0], pieD: [0.16, 0]}},
		{t: brinca - 0.02, d: 0.05, v: 1.5, q: {baja: 0, manoI: [-0.3, 0.44], manoD: [0.3, 0.44], formaI: A, formaD: A, curva: -0.16, tronco: 0, ojos: 'feliz', gesto: 1, boca: 0.6, mira: 0.2, pieI: [-0.3, 0.26], pieD: [0.28, 0.34], pieGiroI: 0.5, pieGiroD: -0.4}},
		{t: cae - 0.08, d: 0.05, q: {ojos: 'susto', gesto: -0.2, pieI: [-0.14, 0], pieD: [0.14, 0], pieGiroI: 0, pieGiroD: 0}},
		// brrr
		{t: E.frio - 0.12, corte: true, q: {manoI: [0.16, -0.12], manoD: [-0.16, -0.1], formaI: G, formaD: G, ojos: 'normal', gesto: -0.6, cejas: 0.9, hombros: 0.07, tiembla: 2.4, curva: 0.1}},
		{t: E.alcatraz + 0.1, q: {tiembla: 1.2, mira: 0.3, pupila: [0.2, 1], cabeza: -0.08}},
		{t: E.treinta, q: {ojos: 'susto', cejas: 0.4, manoI: [-0.24, 0.1], formaI: A, tiembla: 0.6, cejasSuben: 0.6}},
		{t: E.seis + 0.3, q: {gesto: 0.8, ojos: 'normal', manoD: [0.3, 0.3], formaD: A, mira: 0, pupila: [0, 0]}},
		{t: E.oficial + 0.3, d: 0.04, seco: true, v: 1.5, q: {ojos: 'susto', cejas: 1, gesto: -0.7, boca: 0.5, mira: 0.8, pupila: [1, 0.6], manoI: [-0.32, 0.34], manoD: [0.2, 0.36], hombros: 0.02}},
		{t: E.nadie + 0.1, q: {mira: 0, pupila: [0, 0], boca: 0.8, manoI: [-0.36, 0.4], manoD: [0.36, 0.4], tiembla: 0.4}},
	], 'M');

	return {
		lugar,
		poner(t, c) {
			const ola = olaEn(t, E);
			lugar.poner(t, t > E.alcatraz ? cuantosEn(t, E) : 0, ola, clamp(prog(t, cae + 0.1, cae + 0.3)) * (1 - 0.65 * prog(t, E.alcatraz + 0.4, E.alcatraz + 1)), 1);

			// ---- Memo: del muelle al agua helada
			const q = a.en(t);
			let x = MUELLE[0];
			let y = MUELLE[1];
			let giro = 0;
			if (t >= brinca && t < cae) {
				const k = prog(t, brinca, cae);
				x = lerp(MUELLE[0], LADO, k);
				y = lerp(MUELLE[1], -0.35, k * k) + 0.8 * Math.sin(Math.PI * k) * (1 - 0.3 * k);
				giro = 0.28 * Math.sin(Math.PI * k);
			} else if (t >= cae) {
				const sale = entra(t, cae + 0.14, 0.26, 1.7);
				x = LADO;
				y = lerp(-1.6, -0.24, sale) + 0.045 * Math.sin(t * 2.6);
				giro = 0.05 * Math.sin(t * 2.1);
				// se lo lleva la ola
				const d = ola - 0.7 - x;
				if (d < 0) {
					x += d * 1.15;
					y += 0.62 * Math.sin(Math.min(1, -d / 1.3) * Math.PI) + 0.12;
					giro -= 0.5 * Math.min(1, -d);
				}
			}
			q.x = x;
			q.y = (q.y ?? 0) + y;
			q.z = t < cae ? MUELLE[2] : 0.02;
			q.giro = (q.giro ?? 0) + giro;
			const azul = clamp(prog(t, cae + 0.1, cae + 0.5));
			q.tono = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#DDEBFF'), azul);
			memo.poner(q, c);
			memo.sombra.visible = t < brinca;
			memo.moverPompon(0.02 * Math.sin(t * 8), t > brinca && t < cae ? 0.05 : 0.01 * Math.sin(t * 40) * azul);
			X.patoA.visible = X.patoB.visible = X.gogles.visible = true;

			// ---- chapuzón
			gotas.poner(t - cae, [LADO, AGUA, 0.35], 1.25, AGUA - 0.3);
			gotas2.poner(t - cae - 0.05, [LADO, AGUA, 0.1], 0.9, AGUA - 0.3);
			aros.forEach((r, i) => r.poner(prog(t, cae + i * 0.16, cae + 0.8 + i * 0.16), [LADO, AGUA + 0.02, 0.2], 1.5, 0.8));

			// ---- la foca guardia lo mira y le dice que no
			const k = entra(t, E.alcatraz + 0.42, 0.3, 1.5);
			if (k > 0) {
				const niega = t > E.nadie - 0.05 ? 0.2 * Math.sin((t - E.nadie) * 13) : 0.05 * Math.sin(t * 3);
				let fx = 1.12;
				let fy = lerp(-0.6, 0.62, k) + 0.04 * Math.sin(t * 2.4 + 1);
				const d = ola - 0.7 - fx;
				if (d < 0) fy += 0.34 * Math.sin(Math.min(1, -d / 1.6) * Math.PI);
				fx += 0.02 * Math.sin(t);
				foca.poner(fx, fy, 0.0, 1.0, niega, t > E.logro - 0.05 ? 0.6 + 0.4 * Math.sin(t * 16) : 0, c);
			}
			void SE;
			void PU;
			void brinco;
			void vibra;
			void easeOutCubic;
		},
	};
}
