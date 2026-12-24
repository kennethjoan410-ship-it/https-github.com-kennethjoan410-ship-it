import {suavePaso} from '../../coco/base';
import type {P2} from '../../banco/figuras';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {Bufanda} from '../bufanda';
import {agujas} from '../elenco';
import {Muro, VENTANA, ZM} from '../muro';
import {A, brinco, claro, entra, type Escena, G, type Mesa, OK, PU, RE, SE, vibra} from './base';

/* 1. Gancho: Memo baja por la bufanda de Don Chucho, lo descubren y lo suben como yoyo. */

export const COLGADO = {x: -0.36, z: -0.72, y: 1.1};

export function escenaMuro(o: Mesa): Escena {
	const {E, act, memo, chucho, goyo, jefe, tropa} = o;
	const lugar = new Muro();
	const buf = new Bufanda(0.19);
	const agu = agujas(chucho.p);
	lugar.raiz.add(buf.g, agu);
	const [vx, vy] = VENTANA;

	/** altura de Memo: baja resbalando y luego lo suben y lo bajan como yoyo */
	const yo = (t: number) => {
		const baja = lerp(2.55, COLGADO.y, easeOutCubic(prog(t, -0.75, 0.5)));
		if (t < E.jala) return baja + 0.03 * Math.sin(t * 3.1) * prog(t, 0.4, 1) - 0.1 * brinco(t, E.luz, E.luz + 0.22);
		const c = (t - E.jala) / 0.86;
		const p = c % 1;
		const n = Math.floor(c);
		const alto = n === 0 ? 1.2 : 0.95 + 0.12 * Math.sin(n * 2.3);
		// tirón rápido hacia arriba y luego se desenrolla
		const k = p < 0.3 ? easeOutCubic(p / 0.3) : 1 - easeInOutSine((p - 0.3) / 0.7);
		return COLGADO.y + alto * k;
	};
	const vel = (t: number) => (yo(t + 0.02) - yo(t - 0.02)) / 0.04;

	const a = {
		memo: act(memo, -0.8, E.c2 + 0.4, [
			{t: -0.8, corte: true, q: {manoD: [0.2, 0.46], formaD: PU, manoI: [-0.34, 0.24], codoI: [-0.6, -0.6], formaI: A, curva: -0.1, cadera: -0.02, giro: 0.05, boca: 0.75, gesto: 1, cejas: -0.5, cabeza: -0.06, mira: 0.1, pieI: [-0.28, 0.2], pieGiroI: 0.5, pieD: [0.2, 0.08], pieGiroD: -0.45}},
			{t: 0.05, q: {boca: 0, manoI: [-0.4, 0.08], codoI: [-0.3, -1], curva: -0.14}},
			{t: E.escape - 0.03, d: 0.05, v: 1.3, q: {manoI: [-0.37, 0.06], codoI: [-0.3, -1], formaI: OK, giroI: 0.35, curva: -0.18, cabeza: -0.12, pieI: [-0.33, 0.24], pieD: [0.24, 0.02]}},
			{t: E.luz + 0.03, d: 0.03, seco: true, v: 1.5, q: {ojos: 'susto', cejas: 0.9, gesto: -0.4, boca: 0.35, manoI: [-0.3, 0.3], formaI: A, giroI: 0, codoI: [-1, -0.35], curva: 0, cabeza: 0, mira: 0, pieI: [-0.13, 0.06], pieD: [0.13, 0.06], pieGiroI: 0, pieGiroD: 0}},
			{t: E.oiga + 0.1, q: {boca: 0.1, mira: 0.35, pupila: [0.7, 1], cabeza: 0.06, gesto: -0.6}},
			{t: E.esa + 0.05, q: {ojos: 'normal', pupila: [0.5, 1], cejas: 0.8, gesto: 0.5, manoI: [-0.24, 0.02], formaI: A, giroI: 0.5}},
			{t: E.jala + 0.02, d: 0.03, seco: true, v: 1.6, q: {ojos: 'susto', pupila: [0, 0], cejas: 0.9, boca: 0.8, gesto: -0.3, mira: 0, manoI: [-0.38, 0.3], codoI: [-1, -0.2], giroI: 0, curva: 0.12, giro: -0.06}},
			{t: E.jala + 0.5, q: {boca: 0.4, manoI: [-0.42, 0.1], giro: 0.07, curva: -0.1}},
			{t: E.jala + 0.9, q: {boca: 0.8, manoI: [-0.36, 0.32], giro: -0.06, curva: 0.1}},
			{t: E.jala + 1.36, q: {boca: 0.3, manoI: [-0.42, 0.06], giro: 0.07, curva: -0.08}},
			{t: E.jala + 1.76, q: {boca: 0.8, manoI: [-0.35, 0.33], giro: -0.05, curva: 0.1}},
			{t: E.jala + 2.2, q: {boca: 0.3, manoI: [-0.42, 0.06], giro: 0.07, curva: -0.08}},
			{t: E.jala + 2.62, q: {boca: 0.8, manoI: [-0.35, 0.33], giro: -0.05, curva: 0.1}},
			{t: E.jala + 3.06, q: {boca: 0.3, manoI: [-0.42, 0.06], giro: 0.07, curva: -0.08}},
			{t: E.jala + 3.48, q: {boca: 0.8, manoI: [-0.35, 0.33], giro: -0.05, curva: 0.1}},
		], 'M'),
		chucho: act(chucho, E.oiga - 0.4, E.c2 + 0.4, [
			{t: E.oiga - 0.4, corte: true, q: {y: vy - 2.3, manoI: [0.2, -0.06], formaI: PU, manoD: [0.16, -0.02], formaD: PU, pupila: [-0.2, -1], cejasSuben: 1.2, cejas: 0.4, gesto: 0.4}},
			{t: E.oiga - 0.1, d: 0.08, v: 1.4, q: {y: vy - 1.06, cabeza: -0.08}},
			{t: E.esa, q: {cejas: -0.8, cejasSuben: 0.2, cabeza: 0.1, tronco: 0.06, manoI: [0.24, 0.02], manoD: [0.2, 0.06]}},
			{t: E.jala - 0.02, d: 0.05, seco: true, v: 1.4, q: {manoI: [0.1, -0.3], manoD: [0.06, -0.26], tronco: -0.12, cabeza: -0.1, cejas: -1, gesto: 0.1}},
			{t: E.jala + 0.42, q: {manoI: [0.24, 0.02], manoD: [0.2, 0.06], tronco: 0.05, cabeza: 0.06}},
			{t: E.jala + 0.86, d: 0.05, q: {manoI: [0.1, -0.3], manoD: [0.06, -0.26], tronco: -0.1, cabeza: -0.08}},
			{t: E.jala + 1.28, q: {manoI: [0.24, 0.02], manoD: [0.2, 0.06], tronco: 0.05, cabeza: 0.06}},
			{t: E.jala + 1.72, d: 0.05, q: {manoI: [0.1, -0.3], manoD: [0.06, -0.26], tronco: -0.1, cabeza: -0.08}},
			{t: E.jala + 2.14, q: {manoI: [0.24, 0.02], manoD: [0.2, 0.06], tronco: 0.05, cabeza: 0.06}},
			{t: E.jala + 2.58, d: 0.05, q: {manoI: [0.1, -0.3], manoD: [0.06, -0.26], tronco: -0.1, cabeza: -0.08}},
			{t: E.jala + 3.0, q: {manoI: [0.24, 0.02], manoD: [0.2, 0.06], tronco: 0.05, cabeza: 0.06}},
			{t: E.jala + 3.44, d: 0.05, q: {manoI: [0.1, -0.3], manoD: [0.06, -0.26], tronco: -0.1, cabeza: -0.08}},
		], 'U'),
		goyo: act(goyo, E.hoy - 0.5, E.c2 + 0.4, [
			{t: E.hoy - 0.5, corte: true, q: {x: 0.98, z: 2.5, mira: -0.5, manoI: [0.1, -0.3], manoD: [-0.1, -0.28], formaI: G, formaD: G, gesto: 0.6, ojos: 'medio', cejasSuben: 0.4}},
			{t: E.hoy + 0.12, q: {mira: 0, ojos: 'normal', manoI: [-0.28, 0.02], formaI: A, manoD: [0.09, -0.48], formaD: RE, curva: -0.07, cabeza: 0.05, cejasSuben: 1}},
			{t: E.carcel - 0.05, q: {manoI: [-0.36, 0.14], formaI: SE, mira: -0.5, curva: 0.08, cabeza: -0.05}},
			{t: E.casi - 0.42, q: {mira: 0, manoI: [-0.16, 0.04], manoD: [0.18, 0.06], formaI: SE, formaD: SE, curva: 0, cejas: -0.3, cejasSuben: 0.3}},
			{t: E.casi - 0.02, q: {manoI: [-0.22, 0.12], manoD: [0.24, 0.0], cabeza: 0.07}},
			{t: E.imposible - 0.02, d: 0.05, v: 1.2, q: {manoI: [-0.32, 0.12], manoD: [0.32, 0.12], formaI: A, formaD: A, giroI: 0.35, giroD: -0.35, baja: 0.05, cabeza: -0.07, cejas: -0.4, cejasSuben: 0.8}},
			{t: E.imposible + 0.28, q: {manoI: [-0.2, 0.15], manoD: [0.2, 0.15], giroI: -0.4, giroD: 0.4, cabeza: 0.06}},
			{t: E.imposible + 0.56, q: {manoI: [-0.33, 0.07], manoD: [0.33, 0.07], giroI: 0.4, giroD: -0.4, cabeza: -0.05}},
			{t: E.mira - 0.12, q: {baja: 0, giroI: 0, giroD: 0, manoI: [-0.26, 0.42], formaI: SE, manoD: [0.07, -0.36], formaD: PU, mira: -0.55, pupila: [-0.8, 1], curva: -0.12, cabeza: -0.08, cejas: 0, cejasSuben: 1.1}},
		], 'G'),
	};

	return {
		lugar,
		poner(t, c) {
			// ---- Memo
			const m = a.memo.en(t);
			const y = yo(t);
			const v = clamp(vel(t) / 6, -1, 1);
			// al subir se hace a un lado, para que se vea quién lo jala
			m.x = COLGADO.x + 0.05 * Math.sin(t * 2.2) * prog(t, 0.2, 1.2) - (t > E.jala ? 0.24 * clamp((y - COLGADO.y) / 1.1) : 0);
			m.z = COLGADO.z;
			m.y = y;
			m.giro = (m.giro ?? 0) + 0.05 * Math.sin(t * 2.2 + 0.6);
			m.tono = claro(0.75 * suavePaso(E.luz, E.luz + 0.05, t) + 0.25);
			if (t > E.jala) {
				// los pies se quedan atrás del tirón
				m.pieI = [(m.pieI?.[0] ?? -0.1) - 0.05 * v, 0.1 - 0.16 * v];
				m.pieD = [(m.pieD?.[0] ?? 0.1) + 0.05 * v, 0.1 - 0.2 * v];
				m.pieGiroI = -0.5 * v;
				m.pieGiroD = 0.5 * v;
			}
			memo.poner(m, c);
			memo.sombra.visible = false;
			memo.moverPompon(0.02 * Math.sin(t * 7), -0.09 * v);
			const mano = o.donde(memo.enD);

			// ---- Don Chucho en la ventana
			let puntaA: P2 = [vx + 0.3, vy - 0.24];
			if (t > E.oiga - 0.3) {
				const q = a.chucho.en(t);
				q.x = vx - 0.17;
				q.z = ZM - 0.4;
				chucho.poner(q, c);
				chucho.sombra.visible = false;
				const h = o.donde(chucho.enD);
				const k = entra(t, E.oiga - 0.1, 0.2, 1);
				puntaA = [lerp(puntaA[0], h[0] + 0.12, k), lerp(puntaA[1], h[1], k)];
			}

			// ---- la bufanda: de las agujas a la mano de Memo, y cuelga
			const zb = COLGADO.z - 0.03;
			const M: P2 = [mano[0], mano[1]];
			const ps: P2[] = [];
			const tira = 1 - clamp(Math.abs(v) * 1.5);
			for (let i = 0; i <= 16; i++) {
				const k = i / 16;
				ps.push([puntaA[0] + (M[0] - puntaA[0]) * k + 0.05 * Math.sin(k * Math.PI) * tira, puntaA[1] + (M[1] - puntaA[1]) * k]);
			}
			const cola = 1.95;
			for (let i = 1; i <= 24; i++) {
				const k = i / 24;
				ps.push([M[0] + (0.08 + 0.05 * Math.abs(v)) * Math.sin(k * 5.4 + t * 5) + 0.1 * k - 0.08 * Math.sin(t * 5), M[1] - cola * k * (1 - 0.12 * Math.max(0, -v))]);
			}
			buf.g.position.set(0, 0, zb);
			buf.poner(ps);
			agu.position.set(puntaA[0], puntaA[1], zb + 0.004);
			agu.scale.setScalar(1.15);

			// ---- reflector: anda buscando y se clava en él
			const k = entra(t, E.luz - 0.03, 0.12, 1.5);
			const busca: P2 = [2.0 - 0.7 * prog(t, -0.4, E.luz) + 0.25 * Math.sin(t * 3), 2.1 + 0.35 * Math.sin(t * 2.4)];
			const sigue = yo(t - 0.07);
			const cx = lerp(busca[0], (m.x ?? 0) + 0.06, clamp(k));
			const cy = lerp(busca[1], sigue + 1.12, clamp(k));
			lugar.reflector.poner(cx, cy, lerp(0.8, 1.2, k) * (1 + 0.1 * vibra(t, E.luz + 0.02, 9, 30)), lerp(0.7, 1, clamp(k)));
			lugar.luna.rotation.z = 0.03 * Math.sin(t * 0.7);

			// ---- los gansos: distraídos hasta que se prende la luz
			const gs = [
				{g: jefe, x: 1.04, z: 0.72, e: 1.12, fin: -1, e0: 0.02},
				{g: tropa[0], x: -1.42, z: 0.35, e: 0.98, fin: 1, e0: 0.1},
				{g: tropa[1], x: -0.62, z: -0.3, e: 0.9, fin: 1, e0: 0.16},
				{g: tropa[2], x: 0.28, z: -0.45, e: 0.88, fin: -1, e0: 0.07},
			];
			gs.forEach((q, i) => {
				const s = E.luz + q.e0;
				const alerta = clamp((t - s) / 0.1);
				// se voltean como hoja de papel
				const mira = lerp(-q.fin, q.fin, alerta);
				const honk = alerta > 0.9 ? Math.max(0, Math.sin((t - s) * (9 + i) + i)) : 0;
				const calma = 1 - 0.55 * prog(t, E.oiga + 0.3, E.oiga + 0.9);
				const come = alerta < 0.05 ? 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7) : 0;
				q.g.poner({
					x: q.x, z: q.z, y: 0.16 * brinco(t, s, s + 0.24), escala: q.e, mira: Math.abs(mira) < 0.12 ? 0.12 : mira,
					pico: honk * calma, bravo: alerta, alas: alerta * (0.35 + 0.5 * honk) * calma, estira: [-0.02 + 0.03 * honk - 0.06 * come, 0.1 * alerta - 0.16 * come],
					cabeza: alerta * 0.34 + 0.05 * honk - 0.3 * come, tono: claro(0.35 + 0.5 * alerta),
				}, c);
			});

			// ---- Goyo al frente
			if (t > E.hoy - 0.45) goyo.poner({...a.goyo.en(t), tono: claro(0.6)}, c);
		},
	};
}
