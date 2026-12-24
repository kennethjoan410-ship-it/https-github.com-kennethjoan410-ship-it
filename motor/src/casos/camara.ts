import {armarCamara, type Pose} from '../banco/camara';
import type {V3} from '../coco/base';
import {easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog, suave} from '../util';
import {barcoEn, type Ev, pruebaEn} from './eventos';
import {FILA, rutaEn} from './lugares';

/* La cámara siempre se mueve: cada toma dice desde dónde se ve y cuánto tarda en llegar. dur 0 es corte seco. */

export {armarCamara, type Pose};
export type Toma = {t: number; dur: number; ease?: (k: number) => number; f: (t: number) => Pose};

export const p = (pos: V3, mira: V3, fov = 44, sube = 150, rueda = 0): Pose => ({pos, mira, fov, sube, rueda});
const l3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mezclar = (a: Pose, b: Pose, k: number): Pose => p(l3(a.pos, b.pos, k), l3(a.mira, b.mira, k), lerp(a.fov, b.fov, k), lerp(a.sube, b.sube, k), lerp(a.rueda, b.rueda, k));
export const golpe = (k: number) => easeOutBack(k, 1.5);
let guardadas: {E: Ev; tomas: Toma[]} | null = null;

function armarTomas(E: Ev): Toma[] {
	/** la toma del grito: con ella abre y cierra el video */
	const grito = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const k = easeOutCubic(prog(u, -0.3, 0.3));
		return p([0.18, 1.5, lerp(4.75, 4.05, k)], [0.14, 1.36, 0], 44, 110);
	};
	return [
		{t: -99, dur: 0, f: grito},
		{t: E.joyas - 0.1, dur: 0.2, ease: golpe, f: (t) => p([-0.3, 1.6, lerp(5.6, 5.35, prog(t, E.joyas, E.c2))], [-0.36, 1.3, -0.4], 44, 130)},
		// 2. el caso
		{t: E.c2, dur: 0, f: (t) => p([lerp(0.5, 0.3, prog(t, E.c2, E.ano)), 0.95, lerp(8.2, 6.7, easeInOutSine(prog(t, E.c2, E.ano)))], [0.05, 1.85, 0], 44, 40)},
		{t: E.ano - 0.1, dur: 0.18, ease: golpe, f: (t) => p([0.28, 1.25, lerp(5.95, 5.7, prog(t, E.ano, E.c2b))], [0.22, 1.32, 1.0], 44, 90)},
		{t: E.c2b, dur: 0, f: (t) => p([-1.08, 1.62, lerp(3.35, 3.0, prog(t, E.c2b, E.joyas75))], [-1.06, 1.45, -1], 44, 60)},
		{t: E.joyas75, dur: 0.7, ease: easeInOutSine, f: () => p([-0.84, 1.66, 3.25], [-0.86, 1.5, -1], 44, 60)},
		{t: E.c2c, dur: 0, f: (t) => p([0.08, 1.6, lerp(6.6, 6.2, prog(t, E.c2c, E.yo))], [0.08, 1.38, 0], 44, 110)},
		{t: E.yo - 0.1, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0.1, 1.55, lerp(4.9, 4.55, prog(t, E.yo, E.ven))], [0.1, 1.42, 0], 44, 80)},
		{t: E.ven - 0.1, dur: 0.18, ease: golpe, f: () => p([0.1, 1.55, 5.7], [0.1, 1.4, 0], 44, 90)},
		{t: E.ami - 0.06, dur: 0.14, ease: golpe, f: (t) => p([0.1, 1.56, lerp(3.15, 3.0, prog(t, E.ami, E.c3))], [0.1, 1.5, 0], 44, 60)},
		// 3. título
		{t: E.c3, dur: 0, f: (t) => p([0.26, 1.56, lerp(5.75, 5.35, prog(t, E.c3, E.memo))], [0.26, 1.54, 3.2], 44, 40)},
		{t: E.memo - 0.14, dur: 0.18, ease: golpe, f: (t) => p([FILA[2], 1.45, lerp(5.3, 5.05, prog(t, E.memo, E.c4))], [FILA[2], 1.25, -0.3], 44, -200)},
		// 4. pista uno
		{t: E.c4, dur: 0, f: (t) => p([lerp(0.55, 0.78, prog(t, E.c4, E.vidrio)), 1.6, lerp(4.0, 3.7, prog(t, E.c4, E.vidrio))], [lerp(0.55, 0.78, prog(t, E.c4, E.vidrio)), 1.35, -0.8], 44, 60)},
		{t: E.vidrio - 0.08, dur: 0.24, ease: golpe, f: (t) => p([0.96, 1.52, lerp(2.75, 2.5, prog(t, E.vidrio, E.cerillos))], [0.94, 1.33, -1.0], 44, 40)},
		{t: E.cerillos - 0.26, dur: 0.3, ease: easeInOutCubic, f: () => p([0.54, 1.5, 3.0], [0.5, 0.86, -0.4], 44, 60)},
		{t: E.quemados - 0.1, dur: 0.22, ease: golpe, f: (t) => p([0.42, 1.5, lerp(3.2, 3.0, prog(t, E.quemados, E.c4b))], [0.4, 1.3, -0.5], 44, 60)},
		{t: E.c4b, dur: 0, f: (t) => p([0.05, 1.5, lerp(4.7, 4.3, prog(t, E.c4b, E.luz))], [0.03, 1.32, 0.25], 44, 60)},
		{t: E.luz - 0.03, dur: 0.16, ease: golpe, f: () => p([0.08, 1.5, 3.8], [0.06, 1.38, 0.25], 44, 60)},
		// 5. pista dos
		{t: E.c5, dur: 0, f: (t) => p([0.1, 2.25, lerp(4.8, 4.4, prog(t, E.c5, E.huella))], [0.06, 0.56, 0.95], 44, 40)},
		{t: E.huella - 0.08, dur: 0.2, ease: golpe, f: () => p([0.2, 1.95, 3.9], [0.16, 0.48, 1.02], 44, 60)},
		{t: E.zapato - 0.08, dur: 0.22, ease: golpe, f: () => p([-0.22, 1.6, 4.7], [-0.24, 1.2, 0.95], 44, 60)},
		{t: E.c5b, dur: 0, f: (t) => p([pruebaEn(t, E) + 0.84, 1.4, 5.0], [pruebaEn(t, E) + 0.82, 1.02, 0], 44, 90)},
		// 6. no le queda
		{t: E.c6 - 0.02, dur: 0.24, ease: easeInOutCubic, f: (t) => p([1.02, 1.4, lerp(4.85, 4.55, prog(t, E.c6, E.soy))], [1.02, 1.04, 0], 44, 90)},
		{t: E.inocente - 0.08, dur: 0.18, ease: golpe, f: (t) => p([1.18, 1.4, lerp(5.3, 5.1, prog(t, E.inocente, E.c7))], [1.18, 1.36, 0], 44, 90)},
		// 7. Natalia
		{t: E.c7, dur: 0, f: (t) => p([0.08, 1.4, lerp(4.5, 4.2, prog(t, E.c7, E.unica))], [0.08, 1.12, 0.3], 44, 90)},
		{t: E.unica - 0.1, dur: 0.2, ease: golpe, f: (t) => p([0.14, 1.45, lerp(3.75, 3.6, prog(t, E.unica, E.yoNo))], [0.14, 1.24, 0.3], 44, 60)},
		{t: E.yoNo - 0.06, dur: 0.16, ease: golpe, f: () => p([0.02, 1.4, 3.5], [0.02, 1.14, 0.3], 44, 90)},
		{t: E.dicen - 0.1, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.04, 1.35, lerp(4.05, 3.7, prog(t, E.dicen, E.su))], [0.04, 1.12, 0.3], 44, 80)},
		{t: E.esposo - 0.1, dur: 0.16, ease: golpe, f: (t) => p([lerp(0.02, 0.3, easeInOutSine(prog(t, E.esposo + 0.3, E.c8))), 1.5, 5.0], [lerp(0.02, 0.36, easeInOutSine(prog(t, E.esposo + 0.3, E.c8))), 1.22, 0.2], 44, 100)},
		// 8. el príncipe
		{t: E.c8, dur: 0, f: () => p([0, 1.5, 5.5], [0, 1.24, 0.2], 44, 90)},
		{t: E.yoP - 0.02, dur: 0.12, ease: golpe, f: (t) => p([0, 1.5, lerp(4.0, 3.85, prog(t, E.yoP, E.tenia))], [0, 1.3, 0.2], 44, 60)},
		{t: E.tenia - 0.06, dur: 0.3, ease: easeInOutCubic, f: () => p([0, 1.5, 4.9], [0, 1.16, 0.2], 44, 60)},
		{t: E.deudas + 0.12, dur: 0.24, ease: easeInOutCubic, f: () => p([0, 1.75, 5.9], [0, 1.45, 0.2], 44, 60)},
		{t: E.pero - 0.1, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.4, 1.5, lerp(5.3, 5.0, prog(t, E.pero, E.probarlo))], [0.4, 1.24, 0.2], 44, 60)},
		{t: E.probarlo - 0.02, dur: 0.16, ease: golpe, f: () => p([0.4, 1.5, 4.75], [0.4, 1.28, 0.2], 44, 30)},
		// 9. la fila
		{t: E.c9, dur: 0, f: () => p([-0.02, 1.55, 5.8], [-0.02, 1.42, 3.0], 44, 90)},
		{t: E.tu - 0.04, dur: 0.12, ease: golpe, f: () => p([0.0, 1.5, 5.4], [0.0, 1.4, 3.0], 44, 70)},
		{t: E.quien - 0.14, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0, 1.7, lerp(8.8, 8.25, easeInOutSine(prog(t, E.quien, E.c10)))], [0, 1.3, -0.3], 44, 30)},
		// 10. el viaje
		{
			t: E.c10,
			dur: 0,
			f: (t) => {
				const [x, z] = rutaEn(barcoEn(t - 0.04, E));
				return p([x + 0.2, 3.3, z + 6.0], [x + 0.02, 0.62, z - 0.3], 44, -30);
			},
		},
		{
			t: E.york - 0.04,
			dur: 0.3,
			ease: easeInOutCubic,
			f: (t) => {
				const [x, z] = rutaEn(barcoEn(t - 0.04, E));
				return p([x - 0.3, 2.5, z + 4.9], [x - 0.42, 0.72, z - 0.3], 44, -20);
			},
		},
		// 11. el vecino
		{t: E.c11, dur: 0, f: (t) => p([0.34, 1.45, lerp(4.2, 3.9, prog(t, E.c11, E.novia))], [0.36, 1.22, -0.8], 44, 60)},
		{t: E.novia - 0.24, dur: 0.36, ease: easeInOutCubic, f: (t) => p([-0.1, 1.45, lerp(5.0, 4.7, prog(t, E.novia, E.enseno))], [-0.14, 1.15, 0.1], 44, 60)},
		{t: E.enseno - 0.04, dur: 0.3, ease: easeInOutCubic, f: () => p([0.0, 1.4, 4.3], [0.0, 1.18, 0.2], 44, 60)},
		{t: E.diamantes - 0.04, dur: 0.14, ease: golpe, f: (t) => p([0.32, 1.4, lerp(3.4, 3.25, prog(t, E.diamantes, E.c12))], [0.32, 1.26, 0.2], 44, 40)},
		// 12. el paraguas
		{t: E.c12, dur: 0, f: (t) => p([-0.06, 1.55, lerp(6.1, 5.7, prog(t, E.c12, E.enUn))], [-0.06, 1.15, 0.2], 44, 60)},
		{t: E.enUn - 0.04, dur: 0.24, ease: easeInOutCubic, f: () => p([0.08, 1.45, 4.7], [0.06, 1.05, 0.2], 44, 60)},
		{t: E.paraguas - 0.04, dur: 0.16, ease: golpe, f: (t) => p([0.12, 1.6, lerp(5.8, 5.4, prog(t, E.paraguas, E.c13))], [0.12, 1.25, 0.2], 44, 60)},
		{t: E.polari - 0.06, dur: 0.12, ease: golpe, f: () => p([0.42, 1.25, 3.35], [0.42, 1.12, 0.3], 44, 40, 0.05)},
		{t: E.c13b, dur: 0, f: (t) => p([-0.12, 1.7, lerp(6.9, 6.5, prog(t, E.c13b, E.cuidar))], [-0.14, 1.4, 0], 44, 60)},
		{t: E.brinco - 0.2, dur: 0.3, ease: easeInOutCubic, f: () => p([0.12, 1.9, 6.3], [0.14, 1.85, -0.3], 44, 60)},
		// 14. la novia
		{t: E.c14, dur: 0, f: (t) => p([0.0, 1.3, lerp(4.9, 4.6, prog(t, E.c14, E.novia2))], [0.0, 1.2, 0.3], 44, 60)},
		{t: E.novia2 - 0.06, dur: 0.16, ease: golpe, f: () => p([0.06, 1.3, 4.4], [0.06, 1.26, 0.3], 44, 60)},
		{t: E.c15, dur: 0.24, ease: easeInOutCubic, f: () => p([0.02, 1.5, 5.6], [0.02, 1.3, 0.4], 44, 40)},
		{t: E.carcel, dur: 0.14, ease: golpe, f: (t) => p([0.02, 1.5, lerp(5.95, 5.6, prog(t, E.carcel, E.c16))], [0.02, 1.32, 0.4], 44, 20)},
		// 16. la corona
		{t: E.c16, dur: 0, f: (t) => p([-0.08, 1.4, lerp(6.1, 5.8, prog(t, E.c16, E.memo2))], [-0.08, 1.2, 1.0], 44, 80)},
		{t: E.memo2 - 0.06, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.04, 1.45, lerp(5.3, 5.1, prog(t, E.memo2, E.yEsa))], [0.02, 1.26, 1.0], 44, 60)},
		{t: E.corona - 0.06, dur: 0.14, ease: golpe, f: (t) => p([0.24, 1.5, lerp(4.15, 3.95, prog(t, E.corona, E.eh))], [0.22, 1.42, 1.0], 44, 60)},
		{t: E.suscribanse - 0.12, dur: 0.18, ease: golpe, f: (t) => p([0.04, 1.45, lerp(5.6, 5.35, prog(t, E.suscribanse, E.c17))], [0.04, 1.12, 1.4], 44, -50)},
		// 17. la amenaza
		{t: E.c17, dur: 0, f: (t) => p([0.64, 1.5, lerp(5.6, 5.3, prog(t, E.c17, E.oQuedas))], [0.66, 1.4, 2.7], 44, 80)},
		{t: E.oQuedas - 0.04, dur: 0.34, ease: easeInOutCubic, f: () => p([0.92, 1.5, 5.6], [0.92, 1.2, -0.3], 44, 40)},
		{t: E.sospechoso - 0.04, dur: 0.14, ease: golpe, f: () => p([1.08, 1.5, 4.7], [1.08, 1.26, -0.3], 44, 60)},
		// 18. otra vez el grito
		{t: E.c18, dur: 0, f: () => p([0.2, 1.5, 3.7], [0.2, 1.42, 0.1], 44, 110)},
		{t: E.coronaP - 0.04, dur: 0.2, ease: golpe, f: grito},
	];
}

const sacudidas = (E: Ev): [number, number, number][] => [
	[0.02, 0.024, 5], [E.joyas, 0.014, 8], [E.memo, 0.04, 6], [E.luz, 0.012, 9], [E.inocente + 0.36, 0.022, 9], [E.esposo, 0.016, 8], [E.deudas + 0.45, 0.016, 5], [E.probarlo, 0.03, 8], [E.diamantes, 0.014, 8],
	[E.paraguas, 0.024, 8], [E.polari, 0.02, 9], [E.muro, 0.034, 7], [E.novia2, 0.014, 8], [E.carcel, 0.045, 7], [E.cerrado, 0.035, 8], [E.corona, 0.02, 8], [E.suscribanse, 0.018, 8], [E.sospechoso, 0.035, 8], [E.coronaP, 0.02, 7],
];

/** en qué pose está la cámara: mezcla cada toma con la anterior, respira y se sacude con los golpes */
export function filmar(tomas: Toma[], golpes: [number, number, number][], t: number, fin: number): Pose {
	let i = 0;
	for (let k = 0; k < tomas.length; k++) if (t >= tomas[k].t) i = k;
	const a = tomas[i];
	let q = a.f(t);
	if (i > 0 && a.dur > 0) {
		const k = prog(t, a.t, a.t + a.dur);
		if (k < 1) {
			// viene de donde estaba la toma anterior, que también se sigue moviendo
			const b = tomas[i - 1];
			let antes = b.f(t);
			if (i > 1 && b.dur > 0 && t < b.t + b.dur) antes = mezclar(tomas[i - 2].f(t), antes, (b.ease ?? suave)(prog(t, b.t, b.t + b.dur)));
			q = mezclar(antes, q, (a.ease ?? suave)(k));
		}
	}
	// cámara en mano, quieta en las orillas para que el final pegue con el principio
	const m = 0.01 * Math.min(1, prog(t, 0, 0.4), 1 - prog(t, fin - 0.4, fin));
	const pos: V3 = [q.pos[0] + m * Math.sin(t * 2.1) + m * 0.6 * Math.sin(t * 3.7 + 1), q.pos[1] + m * Math.sin(t * 2.6 + 2), q.pos[2]];
	const mira: V3 = [...q.mira];
	for (const [e, amp, k] of golpes)
		if (t >= e && t < e + 1) {
			// pocas sacudidas y cortitas: se siente el golpe sin que parpadee la pantalla
			const x = amp * Math.exp(-(t - e) * k * 1.45);
			pos[0] += x * Math.sin((t - e) * 33);
			pos[1] += x * Math.cos((t - e) * 40);
			mira[0] += x * 0.6 * Math.sin((t - e) * 36 + 1);
			mira[1] += x * 0.8 * Math.cos((t - e) * 31);
		}
	return {...q, pos, mira};
}

export function poseEn(t: number, E: Ev): Pose {
	if (!guardadas || guardadas.E !== E) guardadas = {E, tomas: armarTomas(E)};
	return filmar(guardadas.tomas, sacudidas(E), t, E.fin);
}
