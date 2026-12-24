import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {crearAterrizaje} from '../../../coco/efectos';
import {easeInOutSine, prog} from '../../../util';
import {FLASHES} from '../eventos';
import {PEDESTAL} from '../lugares';
import {A, brinco, entra, type Escena, type Mesa, PAZ, PU, SE, TINTAS, vibra} from '../mesa';
import {Fotografo, Humo} from '../utileria';

/* Lo que se imagina el guardia (ella posando como modelo) y la llegada del Inspector a París. */

/** cuánto queda del flash en cada momento: lo usan el fotógrafo y el brillo de la pantalla */
export const destello = (t: number, fs: number[]) => fs.reduce((s, e) => Math.max(s, t >= e ? Math.exp(-(t - e) * 11) : 0), 0);

/** 3. «le están tomando fotos» */
export function escenaFoto(o: Mesa): Escena {
	const {E, act, lisa} = o;
	const lugar = o.lugares.foto();
	const extra = new THREE.Group();
	const fo = new Fotografo(TINTAS);
	fo.g.position.set(0.7, 0, 0.35);
	const fs = FLASHES(E);
	const humos = fs.map((_, i) => new Humo(TINTAS, '#FFFFFF', 7, 5 + i));
	const brillos = new Destellos(18, 21, 1.1, 1.2);
	extra.add(fo.g, brillos.c.mesh, ...humos.map((h) => h.g));
	const cambia = 0.1;
	const a = {
		l: act(lisa, E.foto - 0.3, E.c3 + 0.2, [
			{t: E.foto - 0.3, corte: true, q: {manoD: [0.2, 0.3], formaD: PAZ, gesto: 1, boca: 0.35, cabeza: 0.1, giro: 0.05}},
			{t: fs[0] + cambia, d: 0.06, v: 1.6, q: {manoD: [0.1, 0.12], formaD: A, codoD: [1, -0.8], ojoD: 'feliz', boca: 0.32, anchoBoca: 0.032, gesto: 0.1, cabeza: -0.16, giro: -0.07}},
			{t: fs[1] + cambia, d: 0.06, v: 1.6, q: {manoD: [-0.02, 0.4], codoD: [1, 0.2], ojoD: 'dormido', ojoI: 'dormido', anchoBoca: 0.07, boca: 0.35, gesto: -0.5, cabeza: 0.2, giro: 0.12}},
			{t: fs[2] + cambia, d: 0.06, v: 1.6, q: {manoD: [0.26, 0.26], codoD: [1, -0.4], ojoD: 'feliz', ojoI: 'feliz', anchoBoca: 0.1, boca: 0.75, gesto: 1, cabeza: -0.05, giro: -0.05}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const f = destello(t, fs);
			fo.poner(t, f);
			lisa.lentes.visible = t < fs[0] + cambia;
			lisa.flor.visible = t >= fs[0] + cambia && t < fs[1] + cambia;
			const q = a.l.en(t);
			const salta = fs.reduce((s, e) => s + brinco(t, e + 0.06, e + 0.26), 0);
			const saluda = t > fs[2] + cambia ? 0.05 * Math.sin(t * 20) : 0;
			lisa.poner({...q, x: PEDESTAL.x, y: PEDESTAL.y + 0.62 + 0.07 * salta, z: PEDESTAL.z, escala: 1.13, manoD: q.manoD ? [q.manoD[0] + saluda, q.manoD[1]] : undefined, estira: 1 + 0.05 * salta}, c);
			const h = o.donde(fo.charola);
			humos.forEach((x, i) => {
				const k = (t - fs[i]) / 0.75;
				x.poner(k > 0 ? Math.min(1, k) : 0, 1.25);
				x.g.position.set(h[0], h[1] + 0.03, h[2] + 0.03);
			});
			brillos.poner(t, [PEDESTAL.x, 1.25, 0.1], 0.35 + 0.65 * f);
		},
	};
}

/** 4. «París, 1911»: el Inspector baja del cielo con la capa de paracaídas */
export const ATERRIZA = (E: Mesa['E']) => E.paris + 0.38;
export function escenaParis(o: Mesa): Escena {
	const {E, act, niebla} = o;
	const lugar = o.lugares.paris();
	const extra = new THREE.Group();
	const polvito = crearAterrizaje(12);
	extra.add(polvito.g);
	const baja = ATERRIZA(E);
	const X0 = -0.3;
	const a = {
		i: act(niebla, E.c3 - 0.3, E.c3b + 0.2, [
			{t: E.c3 - 0.3, corte: true, q: {x: X0, z: 0.5, manoI: [-0.44, 0.34], manoD: [0.44, 0.34], formaI: PU, formaD: PU, codoI: [-1, 0.1], codoD: [1, 0.1], gesto: 0.8, ojos: 'normal', pupila: [0.2, -0.8], cejasSuben: 0.6, pieI: [-0.16, 0.06], pieD: [0.13, 0.12], puntaI: -0.5, puntaD: -0.5}},
			{t: baja - 0.03, d: 0.05, v: 1.5, q: {baja: 0.22, manoI: [-0.34, 0.02], manoD: [0.34, 0.02], pieI: [-0.2, 0], pieD: [0.2, 0], puntaI: -1, puntaD: 1, pupila: [0, 0], cejasSuben: 0}},
			{t: baja + 0.16, d: 0.08, v: 1.4, q: {baja: 0, pieI: [-0.1, 0], pieD: [0.1, 0], manoI: [-0.2, -0.1], formaI: PU, codoI: [-1, 0.1], manoD: [0.2, 0.02], formaD: A, cejas: -0.5, gesto: 0.5}},
			{t: Math.max(E.ano + 0.06, baja + 0.3), d: 0.08, v: 1.5, q: {manoD: [0.48, 0.2], formaD: SE, mira: 0.5, pupila: [0.8, 0.4], cejasSuben: 0.8, tronco: -0.05, cabeza: -0.06}},
			{t: E.ano + 0.75, d: 0.1, q: {mira: 0, pupila: [0, 0], cabeza: 0.06, tronco: 0.03}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			const k = prog(t, E.c3 - 0.35, baja);
			const alto = 2.5 * (1 - k) * (1 - 0.25 * k);
			const q = a.i.en(t);
			const mece = (1 - k) * Math.sin((t - E.c3) * 7);
			o.inspector({...q, x: (q.x ?? X0) + 0.14 * mece, y: alto, giro: 0.1 * mece}, c, t, 1 - 0.75 * easeInOutSine(prog(t, baja - 0.05, baja + 0.3)));
			niebla.saluda(0.8 * brinco(t, baja + 0.1, baja + 0.52) + 0.35 * (1 - k));
			polvito.poner(t - baja, [X0, 0.05, 0.56], 1.1);
			lugar.letrero.rotation.z = 0.03 * Math.sin(t * 2.4) + 0.1 * vibra(t, E.ano + 0.04, 4, 16);
			lugar.letrero.scale.setScalar(1 + 0.1 * entra(t, E.ano, 0.18) * (1 - prog(t, E.ano + 0.5, E.ano + 0.8)));
		},
	};
}
