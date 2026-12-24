import {CAPA, type P2} from '../../banco/figuras';
import type {Postura} from '../../banco/monito';
import {crearConfeti, crearPolvo} from '../../coco/efectos';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {Bufanda} from '../bufanda';
import {MemoPreso} from '../elenco';
import {Playa} from '../lugares/playa';
import {lentesSol} from '../utileria';
import {A, entra, type Escena, G, type Mesa, PU, RE} from './base';

/* 6. La playa: diez Memos festejan y una bufanda jala a nueve, uno por uno… y al décimo también. */

/** cuándo jalan a cada uno (nueve entre "vuelven" y "año"); el último es el del grito */
export const jalones = (E: Mesa['E']) => Array.from({length: 9}, (_, i) => lerp(E.vuelven + 0.04, E.ano + 0.12, i / 8));
/** sitio de cada Memo: dos filas de cinco; el décimo va al frente en medio */
const SITIOS: [number, number][] = [[-1.12, -0.75], [0.62, 0.45], [-0.57, -0.75], [1.12, 0.45], [0.0, -0.75], [-0.62, 0.45], [0.57, -0.75], [-1.12, 0.45], [1.12, -0.75], [0, 0.55]];

export function escenaPlaya(o: Mesa): Escena {
	const {E, act, memo, X} = o;
	const lugar = new Playa();
	const confeti = [crearConfeti(3), crearConfeti(11)];
	const polvo = crearPolvo(7, ['#FFF2CF', '#F7E3B4', '#EBCB8E']);
	lugar.raiz.add(...confeti.map((x) => x.mesh), polvo.mesh);
	const otros = Array.from({length: 9}, () => {
		const m = new MemoPreso();
		const l = lentesSol(m.p);
		l.position.z = 9 * CAPA;
		m.cara.add(l);
		lugar.raiz.add(m.g);
		return m;
	});
	const lazos = Array.from({length: 4}, () => new Bufanda(0.13, 0.02));
	lugar.raiz.add(...lazos.map((b) => b.g));
	const js = jalones(E);
	const cae = E.c6 + 0.1;

	const a = {
		solo: act(memo, E.c6 - 0.2, E.c6b + 0.1, [
			{t: E.c6 - 0.2, corte: true, q: {manoI: [-0.36, 0.36], manoD: [0.36, 0.36], formaI: A, formaD: A, ojos: 'susto', gesto: 0.4, boca: 0.5}},
			{t: cae, d: 0.05, seco: true, v: 1.3, q: {baja: 0.2, manoI: [-0.42, 0.02], manoD: [0.42, 0.02], ojos: 'normal', gesto: 0.9, boca: 0, pieI: [-0.2, 0], pieD: [0.2, 0]}},
			{t: cae + 0.2, q: {baja: 0, manoI: [-0.3, 0.24], formaI: PU, manoD: [0.16, 0.0], formaD: PU, mira: 0.2, curva: -0.06}},
			// se pone los lentes con estilo
			{t: E.ahora + 0.3, d: 0.08, q: {manoD: [0.14, 0.34], formaD: G, brazoDFrente: true, cabeza: -0.06, mira: 0, gesto: 1}},
			{t: E.soy - 0.1, d: 0.08, q: {brazoDFrente: false, manoI: [-0.2, 0.06], manoD: [0.2, 0.06], formaI: PU, formaD: PU, baja: 0.1, curva: 0.12, cabeza: 0.08}},
			{t: E.libre - 0.04, d: 0.06, v: 1.4, q: {baja: 0, manoI: [-0.34, 0.42], manoD: [0.34, 0.42], formaI: A, formaD: A, curva: -0.2, cabeza: -0.12, boca: 0.7, y: 0.22, pieI: [-0.26, 0.12], pieD: [0.26, 0.12]}},
			{t: E.libre + 0.26, d: 0.08, q: {y: 0, pieI: [-0.16, 0], pieD: [0.16, 0], cadera: 0.05, manoI: [-0.44, 0.22], manoD: [0.3, 0.44]}},
			{t: E.libre + 0.48, q: {cadera: -0.05, manoI: [-0.3, 0.44], manoD: [0.44, 0.22], curva: -0.08}},
		], 'M'),
		decimo: act(memo, E.c6b - 0.1, E.c7 + 0.2, [
			{t: E.c6b - 0.1, corte: true, q: {x: SITIOS[9][0], z: SITIOS[9][1], manoI: [-0.4, 0.3], manoD: [0.24, 0.42], formaI: A, formaD: A, gesto: 1, boca: 0.5, cadera: 0.05}},
			{t: E.nueve + 0.2, q: {manoI: [-0.24, 0.42], manoD: [0.4, 0.3], cadera: -0.05}},
			{t: E.nueve + 0.56, q: {manoI: [-0.4, 0.3], manoD: [0.24, 0.42], cadera: 0.05}},
			{t: js[0] + 0.1, d: 0.04, seco: true, v: 1.4, q: {cadera: 0, boca: 0.1, gesto: -0.3, cejas: 0.6, mira: -0.7, manoI: [-0.24, 0.14], manoD: [0.24, 0.14], y: 0.05}},
			{t: js[0] + 0.26, q: {y: 0}},
			{t: js[2], q: {mira: 0.6, manoI: [-0.2, 0.3], manoD: [0.2, 0.3]}},
			{t: js[4], q: {mira: -0.6, tiembla: 0.8, hombros: 0.06, manoI: [0.1, 0.1], manoD: [-0.1, 0.1], formaI: G, formaD: G}},
			{t: js[7], q: {mira: 0.5, baja: 0.08}},
			// uf… se salvó
			{t: E.ano + 0.12, d: 0.08, q: {mira: 0, tiembla: 0, hombros: -0.02, baja: 0, manoI: [-0.1, -0.5], formaI: RE, manoD: [0.06, 0.52], formaD: G, brazoDFrente: true, gesto: 0.8, cabeza: 0.1, boca: 0.2}},
			{t: E.grito - 0.02, d: 0.03, seco: true, v: 1.5, q: {brazoDFrente: false, ojos: 'susto', manoI: [0.4, 0.2], manoD: [0.46, 0.06], formaI: A, formaD: A, boca: 0.9, gesto: -0.4, cabeza: 0.2, cejas: 1}},
		], 'M'),
	};
	/** cómo sale volando alguien jalado de la cintura hacia la izquierda; dt desde el jalón */
	const jalado = (q: Postura, dt: number, k: number): Postura => {
		if (dt <= 0) return q;
		const v = clamp(dt / 0.12);
		const g = 1.15 * easeOutCubic(clamp(dt / 0.2));
		return {
			...q,
			x: (q.x ?? 0) - 2.2 * dt - 26 * dt * dt,
			y: (q.y ?? 0) + 0.5 * easeOutCubic(clamp(dt / 0.25)) + 0.1 * Math.sin(k),
			giro: 0.45 * g,
			curva: -0.7 * v,
			manoI: [lerp(q.manoI?.[0] ?? -0.1, 0.44, v), lerp(q.manoI?.[1] ?? 0, 0.24, v)],
			manoD: [lerp(q.manoD?.[0] ?? 0.1, 0.5, v), lerp(q.manoD?.[1] ?? 0, -0.02, v)],
			formaI: A,
			formaD: A,
			pieI: [lerp(-0.1, 0.36, v), 0.16 * v],
			pieD: [lerp(0.1, 0.5, v), 0.28 * v],
			pieGiroI: 0.5 * v,
			pieGiroD: 0.7 * v,
			boca: 0.9,
			gesto: -0.3,
			mira: 0.4,
			cabeza: 0.3 * v,
		};
	};

	return {
		lugar,
		poner(t, c) {
			lugar.poner(t);
			const solo = t < E.c6b;
			lugar.calendario.g.visible = !solo;
			const mes = 11 * easeInOutSine(prog(t, E.vuelven - 0.1, E.ano + 0.36));
			lugar.calendario.poner(mes);
			lugar.calendario.g.scale.setScalar(1.12 * (0.001 + entra(t, E.c6b + 0.06, 0.3)));
			lugar.calendario.g.position.set(0, 2.76, -1.0);
			lugar.calendario.g.rotation.z = 0.02 * Math.sin(t * 17) * prog(t, E.vuelven, E.vuelven + 0.2);
			confeti.forEach((x, i) => (solo ? x.poner(t - E.libre + 0.02, [i ? 1.25 : -1.25, 0.6, 0.1], 0.95, 0.01) : x.apagar()));
			polvo.poner(solo ? t - cae : -1, [0, 0.04, 0.4], 0.5, 0.01);
			otros.forEach((m) => (m.g.visible = false));
			lazos.forEach((b) => (b.g.visible = false));
			let nl = 0;
			const lazo = (x: number, y: number, z: number, llega: number, tenso: number) => {
				if (nl >= lazos.length || llega <= 0) return;
				const b = lazos[nl++];
				b.g.visible = true;
				b.g.position.set(0, 0, z + 0.1);
				const x0 = -4.2;
				const x1 = lerp(x0 + 0.4, x, easeOutCubic(clamp(llega)));
				const ps: P2[] = Array.from({length: 22}, (_, i) => {
					const k = i / 21;
					return [lerp(x0, x1, k), y + (1 - tenso) * 0.14 * Math.sin(k * 11 + t * 22) + 0.2 * (1 - k)];
				});
				b.poner(ps, false);
			};
			if (solo) {
				const q = a.solo.en(t);
				q.x = lerp(-0.7, 0, easeOutCubic(prog(t, E.c6 - 0.15, cae)));
				q.z = 0.4;
				q.y = (q.y ?? 0) + (t < cae ? 1.1 * (1 - prog(t, E.c6 - 0.2, cae) ** 2) : 0);
				memo.poner(q, c);
				memo.moverPompon(0.02 * Math.sin(t * 8), t < cae ? 0.05 : -0.05 * Math.exp(-(t - cae) * 5));
				X.patoA.visible = X.patoB.visible = true;
				X.gogles.visible = t < E.ahora + 0.36;
				X.lentes.visible = !X.gogles.visible;
				X.lentes.position.y = 0.42 * (1 - entra(t, E.ahora + 0.36, 0.2, 1.2));
				return;
			}
			// ---------------------------------------- los diez
			otros.forEach((m, i) => {
				const [x, z] = SITIOS[i];
				const dt = t - js[i];
				if (dt > 0.6) return;
				const f = (t - E.c6b) * 2.7 + i * 0.5;
				const s = Math.sin(f * Math.PI);
				const susto = t > js[0] + 0.12 ? 1 : 0;
				const q: Postura = susto
					? {x, z, manoI: [-0.24 + 0.012 * Math.sin(t * 60 + i), 0.24], manoD: [0.24, 0.24 + 0.012 * Math.sin(t * 57 + i)], formaI: A, formaD: A, mira: i % 2 ? -0.5 : 0.5, gesto: -0.5, boca: 0.2, cabeza: 0.05 * Math.sin(t * 6 + i)}
					: {x, z, y: 0.09 * Math.abs(s), manoI: [-0.34 - 0.07 * s, 0.34 + 0.1 * s], manoD: [0.34 - 0.07 * s, 0.34 - 0.1 * s], formaI: i % 3 ? A : PU, formaD: i % 2 ? A : PU, cadera: 0.05 * s, cabeza: 0.1 * s, gesto: 1, boca: 0.45, curva: -0.06};
				m.poner(jalado({...q, escala: entra(t, E.c6b - 0.12 + i * 0.012, 0.16, 1.2)}, dt, i), c);
				const wx = m.g.position.x + 0.1;
				lazo(wx, m.g.position.y + 0.62, z, clamp((dt + 0.2) / 0.17), dt > 0 ? 1 : 0.2);
			});
			const dt = t - E.grito;
			memo.poner(jalado(a.decimo.en(t), dt, 3), c);
			X.lentes.visible = t < E.grito;
			X.lentes.position.y = 0;
			lazo(memo.g.position.x + 0.1, memo.g.position.y + 0.62, SITIOS[9][1], clamp((dt + 0.16) / 0.13), dt > 0 ? 1 : 0.2);
		},
	};
}
