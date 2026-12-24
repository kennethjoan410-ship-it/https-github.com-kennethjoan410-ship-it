import {crearPolvo, crearPuf} from '../../coco/efectos';
import {CAPA} from '../../banco/figuras';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {Patio, SETO} from '../lugares/patio';
import {hueso, picoFalso} from '../utileria';
import {A, entra, type Escena, type Mesa, PU, RE, SE, vibra} from './base';

/* 4. No hay perros… hay gansos. Memo se disfraza, lo descubren y pierde el zapato. */

/** de dónde brinca cada ganso y dónde cae, alrededor de Memo */
const SALTOS = [{x0: 0.72, x1: 0.93, z1: 1.05}, {x0: -0.72, x1: -0.93, z1: 0.95}, {x0: 1.5, x1: 1.34, z1: 0.15}, {x0: -1.5, x1: -1.36, z1: 0.1}, {x0: 0.5, x1: 0.66, z1: -0.55}, {x0: -0.4, x1: -0.62, z1: -0.55}];

/** por dónde va corriendo Memo en la persecución (hacia la izquierda) */
export const HUYE = {de: 3.1, a: -0.7};

export function escenaPatio(o: Mesa): Escena {
	const {E, act, memo, jefe, tropa, X} = o;
	const lugar = new Patio();
	const suelto = hueso(memo.p, 1.15);
	const polvo = crearPolvo(5, ['#FFFFFF', '#F2E3C4', '#E9D8A8']);
	const plumas = crearPuf(9);
	const aterriza = SALTOS.map((_, i) => crearPolvo(30 + i, ['#FFFFFF', '#F2E3C4', '#E9D8A8']));
	lugar.raiz.add(suelto, polvo.mesh, plumas.mesh, ...aterriza.map((x) => x.mesh));
	const pico = picoFalso(memo.p);
	pico.position.z = 9 * CAPA;
	memo.cara.add(o.cosa(pico));
	const zapato = memo.zapatoSuelto();
	zapato.scale.setScalar(1.12);
	jefe.enPico.add(o.cosa(zapato));

	const marcha = E.brasil - 0.1;
	const huye = E.ay1 - 0.12;
	const tira = E.zapato - 0.06;
	const lanza = E.perros + 0.3;
	const rama0 = lugar.rama.position.clone();

	const a = {
		memo: act(memo, E.c4 - 0.2, marcha + 0.02, [
			{t: E.c4 - 0.2, corte: true, q: {manoI: [-0.13, 0.09], formaI: SE, giroI: 0.75, codoI: [-1, -0.6], brazoIFrente: true, manoD: [0.3, 0.08], formaD: PU, objD: 0.2, gesto: 0.9, cejas: -0.6, mira: 0.4, curva: 0.1}},
			{t: E.nohay - 0.12, q: {brazoIFrente: false, codoI: [-1, -0.35], giroI: 0, mira: 0.7, pupila: [0.8, -0.4], manoI: [-0.09, -0.46], formaI: RE, manoD: [0.4, 0.02], objD: -0.3, curva: 0.1, cabeza: 0.06}},
			{t: E.perros - 0.08, d: 0.07, v: 1.3, q: {mira: 0, pupila: [0, 0], manoI: [-0.4, 0.2], formaI: A, manoD: [0.4, 0.24], objD: 0.3, curva: -0.12, cabeza: -0.08, ojos: 'feliz', gesto: 1, y: 0.07}},
			{t: E.perros + 0.12, q: {y: 0}},
			{t: lanza - 0.1, d: 0.06, q: {manoD: [0.34, 0.42], objD: 1.2, curva: -0.2, tronco: -0.08}},
			{t: lanza + 0.06, d: 0.05, q: {manoD: [0.2, 0.3], formaD: A, tronco: 0, curva: 0.02}},
			// ¡honk!
			{t: E.honk + 0.05, d: 0.03, seco: true, v: 1.6, q: {ojos: 'susto', cejas: 1, gesto: -0.6, boca: 0.3, manoI: [-0.24, 0.2], manoD: [0.24, 0.2], formaD: A, curva: 0, cabeza: 0, y: 0.08, hombros: 0.06}},
			{t: E.honk + 0.2, q: {y: 0, boca: 0, tiembla: 0.6}},
			{t: E.no - 0.05, q: {mira: -0.5, pupila: [-0.9, 0.3]}},
			{t: E.no + 0.32, q: {mira: 0.5, pupila: [0.9, 0.3]}},
			{t: E.gansos - 0.02, d: 0.03, seco: true, v: 1.6, q: {mira: 0, pupila: [0, 0], manoI: [-0.34, 0.4], manoD: [0.34, 0.4], boca: 0.7, y: 0.14, tiembla: 1, pieI: [-0.24, 0.02], pieD: [0.24, 0.02]}},
			{t: E.gansos + 0.2, q: {y: 0, boca: 0.4}},
			{t: E.gansos + 0.5, q: {manoI: [-0.2, 0.28], manoD: [0.2, 0.28], boca: 0.1}},
		], 'M', [{t0: E.c4 - 0.1, t1: E.nohay - 0.16, de: [-2.05, 0.75], a: [0.02, 0.7], puntillas: 1, alto: 0.12, paso: 0.32, suave: 0.1}]),
		/** en la fila, disfrazado */
		fila: act(memo, marcha - 0.1, huye + 0.05, [
			{t: marcha - 0.1, corte: true, q: {manoI: [-0.34, -0.12], manoD: [0.34, -0.12], formaI: A, formaD: A, giroI: 0.6, giroD: -0.6, mira: 0.35, gesto: 0.6, ojos: 'normal', cejas: 0.4, curva: 0.12, baja: 0.08}},
			{t: marcha + 0.3, q: {manoI: [-0.38, 0.02], manoD: [0.38, 0.02]}},
			{t: marcha + 0.6, q: {manoI: [-0.33, -0.14], manoD: [0.33, -0.14]}},
			{t: marcha + 0.9, q: {manoI: [-0.38, 0.02], manoD: [0.38, 0.02], mira: 0, pupila: [0, 0], cejas: -0.6, gesto: 1}},
			{t: marcha + 1.2, q: {manoI: [-0.33, -0.14], manoD: [0.33, -0.14]}},
			{t: marcha + 1.5, q: {manoI: [-0.38, 0.02], manoD: [0.38, 0.02], mira: 0.4}},
			{t: E.verdad - 0.12, d: 0.04, seco: true, v: 1.5, q: {ojos: 'susto', cejas: 0.9, manoI: [-0.24, 0.12], manoD: [0.24, 0.12], giroI: 0, giroD: 0, mira: 0.8, pupila: [0.9, 0], curva: -0.06, baja: 0}},
			{t: E.verdad + 0.2, q: {gesto: 1, manoI: [-0.09, -0.4], manoD: [0.26, 0.28], formaD: A, giroD: 0.4}},
		]),
		corre: act(memo, huye - 0.1, E.c5 + 0.3, [
			{t: huye - 0.1, corte: true, q: {manoI: [-0.32, 0.3], manoD: [0.32, 0.3], formaI: A, formaD: A, ojos: 'susto', mira: -0.6, cejas: 0.9, gesto: -0.2, tronco: -0.12}},
			{t: E.ay1 + 0.12, q: {manoI: [-0.36, 0.14], manoD: [0.28, 0.42], cabeza: -0.08}},
			{t: E.ay2, q: {manoI: [-0.28, 0.42], manoD: [0.36, 0.14], cabeza: 0.08}},
			{t: E.ay3, q: {manoI: [-0.36, 0.14], manoD: [0.28, 0.42], cabeza: -0.08}},
			{t: tira - 0.1, d: 0.05, v: 1.4, q: {mira: 0.6, pupila: [0.9, -0.8], manoI: [-0.38, 0.24], manoD: [0.34, 0.02], tronco: -0.2, cabeza: 0.1}},
			{t: tira + 0.1, d: 0.05, v: 1.3, q: {boca: 0.5, manoD: [0.44, 0.04], formaD: A, mira: 0.8, tronco: -0.06}},
			{t: E.zapato + 0.42, q: {mira: -0.5, manoI: [-0.3, 0.36], manoD: [0.36, 0.3], tronco: -0.14, pupila: [0, 0]}},
		], 'M', [{t0: huye, t1: E.c5 + 0.12, de: [HUYE.de, 0.75], a: [HUYE.a, 0.9], corre: 1, paso: 0.375, suave: 0.06}]),
	};

	return {
		lugar,
		poner(t, c) {
			// la rama brinca y deja ver la palabra
			const s = entra(t, E.honk + 0.1, 0.26, 1.3);
			lugar.rama.rotation.z = 0.02 * Math.sin(t * 2.2) - 1.15 * s + 0.1 * vibra(t, E.honk + 0.3, 5, 20);
			lugar.rama.position.set(rama0.x - 0.42 * s, rama0.y - 0.3 * s, rama0.z);
			lugar.alambre.opacity = lerp(1, 0.4, prog(t, huye, huye + 0.1));
			lugar.alquila.rotation.z = 0.03 * Math.sin(t * 2.6) + 0.12 * vibra(t, E.gansos, 5, 20);

			suelto.visible = false;
			polvo.apagar();
			plumas.apagar();
			aterriza.forEach((x) => x.apagar());
			const tropas = [jefe, ...tropa];
			if (t < marcha) {
				// ---------------------------------------- solo en el jardín… o eso cree
				const q = a.memo.en(t);
				memo.poner(q, c);
				memo.moverPompon(0.02 * Math.sin(t * 9), 0.012 * Math.sin(t * 11));
				X.hueso.visible = t < lanza;
				if (t >= lanza) {
					const k = prog(t, lanza, E.honk + 0.02);
					suelto.visible = k < 1;
					suelto.position.set(lerp(0.42, 0.62, k), lerp(1.72, 1.0, k) + 1.15 * Math.sin(Math.PI * k), lerp(0.7, -1.75, k));
					suelto.rotation.z = 11 * k;
				}
				// brincan el arbusto de uno en uno y lo rodean, el sargento primero
				const gz = SETO.z - 0.5;
				tropas.forEach((g, i) => {
					const s = SALTOS[i];
					const e = i === 0 ? E.hay - 0.04 : E.gansos - 0.2 + (i - 1) * 0.08;
					const k = prog(t, e, e + 0.36);
					if (k <= 0) return;
					const honk = Math.max(0, Math.sin((t - e) * (10 + i * 0.7) + i));
					const calma = i === 0 ? 1 : 0.9;
					const vuela = Math.sin(Math.PI * k);
					g.poner({x: lerp(s.x0, s.x1, k), y: lerp(-0.7, 0, k) + 1.55 * vuela + 0.05 * Math.abs(vibra(t, e + 0.36, 9, 26)), z: lerp(gz, s.z1, k), escala: i === 0 ? 1.22 : 1.04, mira: s.x1 > 0 ? -1 : 1, pico: k < 1 ? 0.8 : honk * calma, bravo: 1, alas: k < 1 ? 0.6 + 0.4 * Math.sin(t * 46) : 0.35 + 0.45 * honk, estira: [0.05 * honk, 0.05 + 0.05 * honk], cabeza: 0.04 + 0.1 * honk}, c);
					aterriza[i].poner(t - e - 0.35, [s.x1, 0.05, s.z1 + 0.1], 0.3, 0.02);
				});
				return;
			}
			if (t < huye) {
				// ---------------------------------------- la fila marcha y Memo se cuela al final
				const v = 0.62;
				const x0 = 3.95 + v * (t - marcha);
				const alto = E.verdad - 0.12;
				const parado = t > alto;
				const base = parado ? 3.95 + v * (alto - marcha) : x0;
				const paso = (t - marcha) * 1.55;
				const orden = [jefe, tropa[0], tropa[1], tropa[2]];
				orden.forEach((g, i) => {
					const x = base + [1.2, 0.5, -0.08, -0.66][i];
					const voltea = i === 0 && parado ? lerp(1, -1, clamp((t - alto) / 0.1)) : 1;
					const grita = i === 0 && t > alto + 0.1 ? Math.max(0, Math.sin((t - alto) * 13)) : 0;
					const saluda = i === 0 && !parado ? 0.2 + 0.16 * Math.sin(t * 9.7) : 0;
					g.poner({x, z: 0.55 - i * 0.02, escala: i === 0 ? 1.2 : 1.0, mira: Math.abs(voltea) < 0.12 ? 0.12 : voltea, paso: parado ? undefined : paso + i * 0.5, bravo: i === 0 ? 1 : 0.5, pico: grita, alas: saluda + 0.7 * grita, estira: [0, 0.07 + 0.03 * Math.sin(paso * Math.PI * 4)], cabeza: 0.02}, c);
				});
				const m = a.fila.en(t);
				const sube = parado ? 0 : Math.abs(Math.sin(paso * Math.PI * 2));
				m.x = base - 1.34;
				m.z = 0.5;
				m.y = 0.03 * sube;
				const w = paso * Math.PI * 2;
				if (!parado) {
					m.pieI = [-0.09, 0.14 * Math.max(0, Math.sin(w))];
					m.pieD = [0.09, 0.14 * Math.max(0, -Math.sin(w))];
					m.giro = 0.05 * Math.sin(w);
				}
				memo.poner(m, c);
				pico.visible = true;
				return;
			}
			// ---------------------------------------- ¡a correr!
			const q = a.corre.en(t);
			const mx = q.x ?? 0;
			const sin = t > tira;
			if (t > tira - 0.1 && t < tira + 0.14) q.y = 0.12 * Math.sin((Math.PI * (t - tira + 0.1)) / 0.24);
			memo.poner(q, c);
			memo.descalzo(sin);
			memo.moverPompon(0.07, 0.03 * Math.sin(t * 23));
			polvo.poner((t - huye) % 0.34, [mx + 0.35, 0.05, 0.8], 0.28, 0.02);
			// el sargento le pisa los talones; en "zapato" se lo arranca y se queda con él
			const cerca = lerp(1.02, 0.74, easeInOutSine(prog(t, huye, tira)));
			const muerde = clamp(1 - Math.abs(t - tira) / 0.09);
			const trae = t > tira;
			const jx = trae ? mx + 0.5 + 0.55 * easeOutCubic(prog(t, tira, tira + 0.6)) : mx + cerca;
			jefe.poner({x: jx, z: 0.98, y: 0.03 * Math.abs(Math.sin(t * 17)), escala: 1.2, mira: -1, paso: t * 3.4, bravo: trae ? 0.2 : 1, pico: trae ? 0.12 : 0.5 + 0.5 * Math.sin(t * 21), alas: 0.35 + 0.35 * Math.sin(t * 19), estira: [0.12 * muerde + (trae ? -0.02 : 0.03), lerp(0, -0.34, muerde) + (trae ? 0.12 : 0)], cabeza: trae ? 0.24 : -0.3 * muerde, feliz: trae && t > tira + 0.2}, c);
			zapato.visible = trae;
			plumas.poner(t - tira, [mx + 0.34, 0.35, 0.95], 0.42, 0.02);
			zapato.rotation.z = -0.5 + 0.3 * Math.sin(t * 15);
			tropa.slice(0, 3).forEach((g, i) => {
				// al morder, los demás se quedan atrás para que se vea el zapato
				const x = mx + 1.95 + i * 0.86 - 0.2 * prog(t, huye, tira) + 2.2 * prog(t, tira - 0.12, tira + 0.34) ** 2;
				g.poner({x, z: 0.5 + 0.42 * (i % 2), y: 0.04 * Math.abs(Math.sin(t * 16 + i)), escala: 1.02, mira: -1, paso: t * 3.2 + i * 0.3, bravo: 1, pico: i === 0 ? 0.12 : Math.max(0, Math.sin(t * 13 + i * 2)), alas: 0.3 + 0.4 * Math.abs(Math.sin(t * 9 + i * 2)), estira: [0.04, 0.06]}, c);
			});
			X.pico2.visible = true;
			X.pico2.rotation.z = 0.08 * Math.sin(t * 15);
		},
	};
}
