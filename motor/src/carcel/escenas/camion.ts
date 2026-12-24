import * as THREE from 'three';
import {Cable} from '../../banco/utileria';
import {CAPA} from '../../banco/figuras';
import {crearPolvo} from '../../coco/efectos';
import {clamp, easeInOutCubic, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {ventosa} from '../elenco';
import {Camion, TINA, VENTOSA} from '../lugares/camion';
import {calcetin, calzon} from '../lugares/comun';
import {Ondas} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, OK, PU, RE, SE, SO, vibra} from './base';

/* 3. La ropa sucia: Memo va en la tina, pero la Inge Latido le oye el corazón a través del camión. */

const V0 = 5.2;
/** parado sobre la ropa, para que se le vea la cara */
const ALTURA = 0.93;
/** un latido cada tanto: 0 a 1, con el doble golpe (tum tum) */
export const latidoEn = (t: number, desde: number, ritmo = 0.62) => {
	if (t < desde) return 0;
	const p = ((t - desde) % ritmo) / ritmo;
	return Math.exp(-p * 9) + 0.75 * (p > 0.26 ? Math.exp(-(p - 0.26) * 10) : 0);
};
/** cada cuánto late: cada vez más rápido por los nervios */
export const RITMO = 0.6;

export function escenaCamion(o: Mesa): Escena {
	const {E, act, memo, latido, corazon, peste, X} = o;
	const lugar = new Camion();
	const cable = new Cable(60);
	const pegada = ventosa(latido.p);
	pegada.position.set(VENTOSA[0], VENTOSA[1], VENTOSA[2] + 0.05);
	pegada.scale.setScalar(1.9);
	const ondas = new Ondas(5, '#FF5D8F', 0.09);
	const ondas2 = new Ondas(3, '#FFE27A', 0.12);
	const polvo = crearPolvo(6, ['#FFFFFF', '#F2E3C4', '#E4ECF2']);
	lugar.raiz.add(cable.c.mesh, pegada, ondas.g, ondas2.g, polvo.mesh);
	const media = calcetin('#FF8FB1', '#FFE27A');
	media.position.set(0.12, 0.47, 8 * CAPA);
	media.rotation.z = -0.5;
	media.scale.setScalar(1.25);
	memo.pelo.add(o.cosa(media));
	const calzones = calzon('#FFFFFF');
	calzones.position.set(0, -0.1, 0);
	calzones.scale.setScalar(1.15);
	memo.enI.add(o.cosa(calzones));
	const tapa0 = lugar.tapa.position.clone();

	const frena = E.paso2 + 2.02;
	const para = frena + 0.46;
	const recorre = (t: number) => {
		const q = clamp(t - frena, 0, para - frena);
		return V0 * (Math.min(t, frena) - E.c3) + V0 * (q - (q * q) / (2 * (para - frena)));
	};
	const total = recorre(99);
	const pega = E.shh - 0.04;
	const salta = E.callate + 0.02;
	const atrapa = E.corazon2 + 0.34;

	const a = {
		memo: act(memo, E.c3 - 0.3, E.c4 + 0.3, [
			{t: E.c3 - 0.3, corte: true, q: {y: -0.12, baja: 0.5, manoI: [-0.2, 0.2], manoD: [0.2, 0.2], formaI: G, formaD: G, gesto: 1, cejas: -0.6}},
			{t: E.paso2 - 0.02, d: 0.08, v: 1.5, q: {y: 0, baja: 0, manoI: [-0.36, 0.34], manoD: [0.36, 0.34], formaI: A, formaD: A, curva: -0.08, cabeza: -0.05}},
			{t: E.paso2 + 0.44, q: {manoI: [-0.3, 0.1], manoD: [0.2, 0.02], formaI: PU, formaD: OK, giroD: -0.6, curva: 0.05, cabeza: 0.06, mira: 0.2}},
			{t: E.voy - 0.06, q: {manoD: [0.4, 0.12], formaD: OK, giroD: -0.9, curva: -0.12, mira: 0.6, cabeza: -0.05}},
			{t: E.voy + 0.38, q: {manoD: [0.3, 0.26], giroD: 0, mira: 0}},
			{t: E.ropa - 0.12, d: 0.07, q: {manoI: [-0.2, 0.36], formaI: PU, manoD: [0.16, 0.0], formaD: A, mira: -0.4, pupila: [-0.8, 0.8], cabeza: 0.04}},
			{t: E.sucia - 0.02, d: 0.05, v: 1.3, q: {manoI: [-0.38, 0.26], manoD: [-0.1, 0.13], formaD: G, brazoDFrente: true, ojos: 'medio', cejas: 0.7, gesto: -0.5, cabeza: 0.12, curva: 0.14, mira: 0.3, tronco: 0.05}},
			{t: E.sucia + 0.3, q: {cabeza: 0.04, manoI: [-0.42, 0.16]}},
			// frenón
			{t: frena + 0.05, d: 0.05, seco: true, v: 1.3, q: {brazoDFrente: false, ojos: 'susto', gesto: -0.3, boca: 0.4, cejas: 0.8, manoI: [-0.34, 0.3], manoD: [0.36, 0.3], formaD: A, giro: 0.2, tronco: 0.1, curva: 0.1, mira: 0.6}},
			{t: para + 0.02, d: 0.05, seco: true, v: 1.4, q: {giro: -0.08, tronco: -0.06, manoI: [-0.2, 0.2], manoD: [0.2, 0.2], boca: 0.1}},
			{t: E.shh + 0.12, q: {giro: 0, tronco: 0, curva: 0, manoI: [0.1, 0.12], formaI: G, manoD: [-0.1, 0.1], formaD: G, brazoIFrente: true, brazoDFrente: true, boca: 0, mira: 0.7, pupila: [0.9, 0], hombros: 0.05, baja: 0.06, gesto: -0.3}},
			{t: E.oigo, q: {tiembla: 0.6}},
			{t: E.corazon - 0.04, d: 0.05, v: 1.3, q: {brazoIFrente: false, brazoDFrente: false, manoI: [-0.26, 0.22], manoD: [0.26, 0.22], formaI: A, formaD: A, mira: 0, pupila: [0, -1], cabeza: 0.16, cejas: 1, boca: 0.3}},
			{t: salta - 0.02, d: 0.04, seco: true, v: 1.5, q: {tiembla: 0, curva: -0.24, cabeza: -0.1, manoI: [-0.4, 0.3], manoD: [0.1, -0.2], pupila: [0.8, 0], mira: 0.55, gesto: 0}},
			{t: salta + 0.26, d: 0.08, q: {ojos: 'normal', cejas: -1, curva: 0.1, tronco: 0.04, manoD: [0.06, 0.06], formaD: PU, manoI: [-0.14, 0.3], formaI: SE, giroI: -0.8, cabeza: 0.1}},
			{t: salta + 0.52, q: {giroI: -0.2, cabeza: 0.03}},
			{t: E.corazon2 - 0.04, d: 0.05, v: 1.3, q: {giroI: -1, cabeza: 0.12, manoI: [-0.06, 0.34], curva: 0.16}},
			{t: atrapa - 0.04, d: 0.06, v: 1.3, q: {ojos: 'susto', giroI: 0, manoI: [0.2, 0.1], formaI: A, manoD: [0.02, -0.02], formaD: A, brazoIFrente: true, curva: 0.12, tronco: 0, mira: 0.2, cejas: 0.9, gesto: -0.6, pupila: [0.5, -0.5]}},
			{t: E.aparato + 0.1, q: {mira: 0.7, pupila: [1, 0], hombros: 0.06, baja: 0.08, tiembla: 0.5}},
			{t: E.latidos + 0.2, q: {pupila: [0.4, -0.9], cabeza: 0.12}},
			{t: E.traves - 0.05, d: 0.06, q: {pupila: [1, 0.2], cabeza: -0.05, boca: 0.3}},
			{t: E.camion + 0.12, d: 0.05, v: 1.4, q: {tiembla: 0, brazoIFrente: false, manoI: [-0.36, 0.4], manoD: [0.36, 0.4], formaI: A, formaD: A, gesto: -0.9, ojos: 'normal', cejas: 1, mira: 0, baja: 0, hombros: 0.03, pupila: [0, 0], boca: 0}},
		], 'M'),
		latido: act(latido, frena - 0.2, E.c4 + 0.3, [
			{t: frena - 0.2, corte: true, q: {mira: -0.5, manoD: [0.2, -0.08], formaD: SO, manoI: [-0.24, 0.1], formaI: PU, gesto: 0.7, cejas: -0.2}},
			{t: pega - 0.08, d: 0.06, v: 1.4, q: {manoI: [-0.46, 0.18], curva: -0.14, mira: -0.8}},
			{t: pega + 0.1, d: 0.08, q: {manoI: [0.12, 0.1], formaI: SE, giroI: 0.75, codoI: [-1, -0.6], brazoIFrente: true, mira: 0, ojos: 'normal', ojoI: 'feliz', cabeza: 0.07, curva: 0.04, hombros: 0.03}},
			{t: E.oigo - 0.1, d: 0.1, q: {ojoI: 'normal', brazoIFrente: false, codoI: [-1, -0.35], giroI: 0, manoI: [-0.28, 0.32], formaI: A, mira: -0.6, pupila: [-0.8, 0.3], tronco: -0.09, cabeza: -0.12, cejasSuben: 0.8, hombros: 0}},
			{t: E.corazon - 0.02, d: 0.05, v: 1.3, q: {manoD: [0.3, 0.26], objD: 0.1, tronco: 0, cabeza: 0.05, ojos: 'feliz', mira: -0.1, manoI: [-0.32, 0.18], cejasSuben: 1}},
			{t: E.corazon + 0.4, q: {objD: -0.1, cabeza: -0.04}},
			{t: E.aparato, q: {ojos: 'normal', manoD: [0.24, 0.16], objD: 0, manoI: [-0.12, -0.26], formaI: PU, mira: 0.25, pupila: [0.7, 0.2], cabeza: 0.06}},
			{t: E.latidos, q: {cejas: -0.4, cabeza: 0.1, manoI: [0.06, 0.12], formaI: G}},
			{t: E.traves - 0.04, d: 0.06, q: {manoD: [0.32, 0.3], manoI: [-0.24, 0.02], formaI: PU, mira: -0.4, curva: -0.06, cejas: 0, cejasSuben: 1}},
			{t: E.camion + 0.04, d: 0.05, v: 1.4, q: {manoI: [-0.46, 0.16], formaI: SE, ojos: 'feliz', gesto: 1, boca: 0.5, curva: -0.12, y: 0.06}},
			{t: E.camion + 0.2, q: {y: 0}},
		], 'L', [{t0: frena + 0.02, t1: pega - 0.02, de: [2.8, 0.95], a: [0.98, 0.85], corre: 0.8, paso: 0.46, suave: 0.16}]),
	};

	return {
		lugar,
		poner(t, c) {
			const d = recorre(t);
			const corre = clamp(1 - prog(t, frena, para));
			lugar.poner(d, 1.05 + (total - d), t, 0.35 + 0.65 * corre);
			// se clava de trompa y se mece
			lugar.camion.rotation.z -= 0.022 * brinco(t, frena, para + 0.12) - 0.012 * vibra(t, para, 6, 20);
			polvo.poner(t - frena - 0.1, [0.9, 0.05, 0.5], 0.5, 0.02);

			// ---- la montaña de ropa sale volando cuando se asoma
			const dt = Math.max(0, t - E.paso2 + 0.1);
			lugar.tapa.visible = dt < 0.62;
			lugar.tapa.position.set(tapa0.x - 1.5 * dt, tapa0.y + 3.9 * dt - 6.2 * dt * dt, tapa0.z + 0.12);
			lugar.tapa.rotation.z = 2.6 * dt;

			// ---- Memo en la tina
			const q = a.memo.en(t);
			const zar = 0.02 * corre * Math.sin(t * 13);
			q.x = TINA.x + 0.02 + 0.16 * brinco(t, frena, para + 0.05);
			q.y = ALTURA + (q.y ?? 0) + Math.abs(zar);
			q.z = TINA.z;
			q.escala = 0.94;
			const late = t > E.oigo - 0.05 && t < E.camion + 0.1 ? latidoEn(t, E.oigo, RITMO) : 0;
			q.estira = (q.estira ?? 1) * (1 + 0.025 * late * (t < salta ? 1 : 0.4));
			memo.poner(q, c);
			memo.sombra.visible = false;
			memo.moverPompon(0.03 * Math.sin(t * 13) * corre + 0.05 * vibra(t, frena, 5, 18), 0.02 * corre * Math.sin(t * 17));
			media.visible = t > E.paso2 - 0.1;
			media.rotation.z = -0.5 + 0.1 * Math.sin(t * 8) * corre + 0.3 * vibra(t, frena, 5, 16);
			calzones.visible = t > E.ropa - 0.14 && t < frena + 0.06;
			X.peste.visible = t > E.sucia - 0.12 && t < E.shh;
			peste.poner(t, clamp(entra(t, E.sucia - 0.1, 0.2)) * (1 - prog(t, frena + 0.1, frena + 0.3)));

			// ---- la Inge Latido con su aparato
			if (t > frena) {
				latido.poner(a.latido.en(t), c);
				X.aparato.visible = true;
				X.ventosa.visible = t < pega;
			}
			pegada.visible = t >= pega;
			pegada.scale.setScalar(1.9 * (1 + 0.35 * Math.max(0, vibra(t, pega, 9, 34)) + 0.12 * late));
			pegada.rotation.z = -Math.PI / 2 + 0.05 * vibra(t, pega, 7, 30);
			cable.c.mesh.visible = t > frena;
			if (t > frena) {
				const h = o.donde(latido.enD);
				const v = t < pega ? o.donde(latido.enI) : ([VENTOSA[0] - 0.02, VENTOSA[1], VENTOSA[2] + 0.12] as [number, number, number]);
				cable.poner([v[0], v[1], v[2]], [h[0] - 0.02, h[1] + 0.02, h[2] - 0.03], 0.34);
			}

			// ---- el corazón
			const pecho: [number, number, number] = [(q.x ?? 0) + 0.02, (q.y ?? ALTURA) + 0.84 - 0.8 * (q.baja ?? 0), TINA.z + 0.56];
			const brilla = clamp(entra(t, E.oigo - 0.04, 0.2));
			X.corazon.visible = brilla > 0;
			if (t < salta) corazon.poner(pecho, [0, 0], brilla * 0.52, late);
			else {
				const k = entra(t, salta, 0.3, 2.4);
				const vuelve = easeInOutCubic(prog(t, atrapa, atrapa + 0.2));
				const px = lerp(0.5, 0.2, vuelve) * k + 0.03 * Math.sin(t * 9) * (1 - vuelve);
				const py = lerp(0.34, 0.06, vuelve) * k + 0.05 * Math.sin(t * 7) * (1 - vuelve);
				corazon.poner(pecho, [px, py], lerp(lerp(0.52, 1.18, clamp(k)), 0.8, vuelve), late, t > E.corazon2 - 0.02 && t < E.aparato);
			}
			// ondas que cruzan la pared hasta la ventosa
			const f = clamp(entra(t, E.oigo, 0.3)) * (t > salta - 0.05 && t < E.aparato ? 0.55 : 1) * (1 - prog(t, E.camion + 0.3, E.camion + 0.5));
			const fuerte = easeInOutSine(prog(t, E.aparato, E.traves));
			ondas.poner(t - E.oigo, [pecho[0], pecho[1], 0.26], 0.2, lerp(1.5, 1.75, fuerte), 2 / RITMO, 0.85 * f);
			ondas2.poner(t - E.traves, [VENTOSA[0], VENTOSA[1], VENTOSA[2] + 0.1], 0.1, 0.6, 5, t > E.traves - 0.02 ? 0.9 * (1 - prog(t, E.camion + 0.3, E.camion + 0.5)) : 0);
			void easeOutCubic;
			void RE;
			void THREE;
		},
	};
}
