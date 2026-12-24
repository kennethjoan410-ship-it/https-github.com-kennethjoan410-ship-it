import type {V3} from '../coco/base';
import {armarCamara, type Pose} from '../banco/camara';
import {easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog, suave} from '../util';
import {HUYE} from './escenas/patio';
import type {Ev} from './eventos';

/* La cámara siempre se mueve: cada toma dice desde dónde se ve y cuánto tarda en llegar. dur 0 es corte seco. */

export {armarCamara, type Pose};
type Toma = {t: number; dur: number; ease?: (k: number) => number; f: (t: number) => Pose};

const p = (pos: V3, mira: V3, fov: number, sube = 150, rueda = 0): Pose => ({pos, mira, fov, sube, rueda});
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const l3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mezclar = (a: Pose, b: Pose, k: number): Pose => p(l3(a.pos, b.pos, k), l3(a.mira, b.mira, k), lerp(a.fov, b.fov, k), lerp(a.sube, b.sube, k), lerp(a.rueda, b.rueda, k));
const golpe = (k: number) => easeOutBack(k, 1.5);

let guardadas: {E: Ev; tomas: Toma[]} | null = null;

/** x de la fila de gansos cuando marcha */
export const filaEn = (t: number, E: Ev) => 3.95 + 0.62 * (Math.min(t, E.verdad - 0.12) - (E.brasil - 0.1));
/** x de Memo cuando huye */
export const huyeEn = (t: number, E: Ev) => lerp(HUYE.de, HUYE.a, prog(t, E.ay1 - 0.12, E.c5 + 0.12));

function armarTomas(E: Ev): Toma[] {
	const inicio = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const k = easeOutCubic(prog(u, 0, 1.0));
		return p([0.25, 2.3, lerp(8.9, 8.45, k)], [0, 2.5, -0.8], 45, 290);
	};
	return [
		{t: -99, dur: 0, f: inicio},
		// 1. gancho
		{t: E.luz - 0.02, dur: 0.14, ease: golpe, f: () => p([0.1, 2.1, 7.9], [-0.1, 2.4, -0.8], 45, 270)},
		{t: E.oiga - 0.06, dur: 0.24, ease: easeOutCubic, f: (t) => p([0.2, 2.6, lerp(7.4, 7.25, prog(t, E.oiga, E.jala))], [0, 3.05, -1], 44, 200)},
		{t: E.jala - 0.02, dur: 0.16, ease: golpe, f: (t) => p([0.16, 2.6, lerp(7.0, 6.8, prog(t, E.jala, E.hoy))], [0.0, 3.0, -1], 44, 210)},
		{t: E.hoy - 0.2, dur: 0.36, ease: easeInOutCubic, f: (t) => p([0.85, 1.7, lerp(7.4, 7.0, prog(t, E.hoy, E.imposible))], [0.75, 1.75, 1.8], 42, 150)},
		{t: E.imposible - 0.05, dur: 0.14, ease: golpe, f: (t) => p([0.9, 1.65, lerp(6.35, 6.2, prog(t, E.imposible, E.mira))], [0.8, 1.7, 1.8], 41, 150)},
		{t: E.mira - 0.02, dur: 0.3, ease: easeInOutCubic, f: () => p([0.05, 3.9, 1.6], [0.02, 4.0, -1.5], 40, 0)},
		// 2. la celda
		{t: E.c2, dur: 0, f: (t) => p([lerp(-0.2, -0.36, prog(t, E.c2, E.muneco)), 1.65, lerp(6.5, 6.25, easeOutCubic(prog(t, E.c2, E.muneco)))], [-0.36, 1.5, -0.5], 45, 60)},
		{t: E.muneco - 0.08, dur: 0.24, ease: golpe, f: (t) => p([-0.44, 1.5, lerp(5.7, 5.45, prog(t, E.muneco, E.jiji))], [-0.44, 1.32, -0.7], 44, 330)},
		{t: E.uno - 0.2, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.3, 1.75, lerp(6.05, 5.9, prog(t, E.uno, E.dos))], [0.12, 1.62, -0.8], 45, 20)},
		{t: E.dos - 0.04, dur: 0.36, ease: easeInOutCubic, f: () => p([-0.62, 1.6, 5.45], [-0.66, 1.42, -0.6], 45, 300)},
		{t: E.una - 0.1, dur: 0.2, ease: golpe, f: (t) => p([-0.6, 1.5, lerp(5.05, 4.8, prog(t, E.una, E.tarde))], [-0.64, 1.42, -0.6], 44, 300)},
		{t: E.tarde - 0.05, dur: 0.3, ease: easeInOutCubic, f: (t) => p([-0.68, 1.6, lerp(5.6, 5.4, prog(t, E.tarde, E.todos))], [-0.66, 1.4, 0], 45, 290)},
		{t: E.todos - 0.1, dur: 0.2, ease: easeInOutCubic, f: (t) => p([0, 1.9, lerp(7.1, 6.8, prog(t, E.todos, E.dia))], [0, 2.0, -0.6], 47, 250)},
		{t: E.dia - 0.05, dur: 0.16, ease: golpe, f: () => p([0, 1.85, 6.6], [0, 1.98, -0.6], 46, 250)},
		// 3. la ropa sucia
		{t: E.c3, dur: 0, f: (t) => p([-0.5, 1.9, lerp(7.5, 7.2, prog(t, E.c3, E.voy))], [-0.55, 1.8, 0], 44)},
		{t: E.voy - 0.1, dur: 0.4, ease: easeInOutCubic, f: (t) => p([-0.8, 1.9, lerp(5.6, 5.0, prog(t, E.voy, E.sucia + 0.3))], [-0.82, 1.72, -0.2], 44, 60)},
		{t: E.paso2 + 2.2, dur: 0.36, ease: easeInOutCubic, f: (t) => p([0.12, 1.8, lerp(7.3, 7.05, prog(t, E.shh, E.callate))], [0.08, 1.74, 0], 44, 110)},
		{t: E.callate - 0.05, dur: 0.22, ease: golpe, f: (t) => p([-0.7, 1.95, lerp(4.6, 4.3, prog(t, E.callate, E.aparato))], [-0.7, 1.84, -0.4], 43, 60)},
		{t: E.aparato - 0.06, dur: 0.4, ease: easeInOutCubic, f: (t) => p([0.12, 1.85, lerp(7.5, 7.1, prog(t, E.aparato, E.traves))], [0.08, 1.98, 0], 44, 20)},
		{t: E.camion - 0.05, dur: 0.16, ease: golpe, f: () => p([0.12, 1.8, 6.8], [0.08, 1.96, 0], 44, 20)},
		// 4. los gansos
		{t: E.c4, dur: 0, f: (t) => p([lerp(-0.55, 0.05, easeInOutSine(prog(t, E.c4, E.nohay))), 1.6, lerp(6.7, 6.4, prog(t, E.c4, E.nohay))], [lerp(-0.55, 0.02, easeInOutSine(prog(t, E.c4, E.nohay))), 1.5, -0.3], 44)},
		{t: E.honk - 0.02, dur: 0.16, ease: golpe, f: (t) => p([0.02, 1.55, lerp(6.0, 5.85, prog(t, E.honk, E.gansos))], [0.0, 1.42, -0.4], 44)},
		{t: E.gansos - 0.05, dur: 0.18, ease: golpe, f: () => p([0.1, 1.6, 6.9], [0.1, 1.5, -0.6], 45)},
		{t: E.brasil - 0.1, dur: 0, f: (t) => p([filaEn(t, E) + 0.02, 1.45, lerp(8.4, 8.15, prog(t, E.brasil, E.verdad))], [filaEn(t, E), 1.72, 0], 44, 60)},
		{t: E.verdad - 0.14, dur: 0.2, ease: golpe, f: (t) => p([filaEn(t, E) + 0.02, 1.4, 7.85], [filaEn(t, E), 1.62, 0], 44, 60)},
		{t: E.ay1 - 0.14, dur: 0, f: (t) => p([huyeEn(t, E) + 0.72, 1.4, lerp(7.2, 6.4, prog(t, E.ay1, E.mi))], [huyeEn(t, E) + 0.62, 1.35, 0.4], 44)},
		{t: E.zapato - 0.08, dur: 0.14, ease: golpe, f: (t) => p([huyeEn(t, E) + 0.5, 1.25, 5.8], [huyeEn(t, E) + 0.5, 1.2, 0.4], 44)},
		// 5. el mar
		{t: E.c5, dur: 0, f: (t) => p([-0.75, 2.1, lerp(6.6, 6.3, prog(t, E.c5, E.nadando))], [-0.72, 1.95, -0.4], 45, 20)},
		{t: E.nadando - 0.05, dur: 0.5, ease: easeInOutCubic, f: () => p([-0.05, 1.9, 6.5], [-0.05, 1.7, -0.4], 45, 0)},
		{t: E.splash + 0.02, dur: 0.24, ease: golpe, f: (t) => p([0.25, 1.75, lerp(5.6, 5.4, prog(t, E.frio, E.alcatraz))], [0.25, 1.35, -0.4], 45)},
		{t: E.alcatraz - 0.02, dur: 0.5, ease: easeInOutCubic, f: (t) => p([0.42, 2.3, lerp(6.6, 6.3, prog(t, E.alcatraz, E.oficial))], [0.44, 1.75, -1.2], 45)},
		{t: E.oficial - 0.05, dur: 0.4, ease: easeInOutCubic, f: () => p([0.35, 2.2, 7.0], [0.35, 1.9, -1.2], 45)},
		// 6. la playa
		{t: E.c6, dur: 0, f: (t) => p([0.12, 1.55, lerp(6.4, 6.0, prog(t, E.c6, E.soy))], [0.02, 1.45, 0], 44)},
		{t: E.libre - 0.05, dur: 0.16, ease: golpe, f: () => p([0.05, 1.4, 5.4], [0.02, 1.42, 0], 44)},
		{t: E.c6b, dur: 0, f: (t) => p([0, 2.05, lerp(8.2, 7.7, prog(t, E.c6b, E.ano))], [0, 1.75, -0.2], 44, 195)},
		{t: E.ano + 0.05, dur: 0.3, ease: easeInOutCubic, f: () => p([0, 1.6, 5.75], [0, 1.45, 0], 44, 65)},
		// 7. el portón
		{t: E.c7, dur: 0, f: (t) => p([0.3, 1.9, lerp(7.7, 7.4, prog(t, E.c7, E.hoyLibre))], [0.24, 1.75, -0.6], 44)},
		{t: E.hoyLibre - 0.08, dur: 0.4, ease: easeInOutCubic, f: (t) => p([0.62, 1.65, lerp(5.5, 5.2, prog(t, E.hoyLibre, E.que))], [0.5, 1.5, -0.7], 43)},
		{t: E.que - 0.05, dur: 0.12, ease: golpe, f: (t) => p([-0.06, 1.5, lerp(3.1, 2.9, prog(t, E.que, E.pero))], [-0.08, 1.38, -1.7], 42, 130)},
		{t: E.pero - 0.05, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.62, 1.65, lerp(5.6, 5.1, prog(t, E.pero, E.cinco))], [0.52, 1.5, -0.7], 43)},
		{t: E.mas - 0.06, dur: 0.2, ease: golpe, f: () => p([0.25, 1.8, 7.0], [0.2, 1.62, -0.7], 44)},
		// 8. cierre
		{t: E.c8, dur: 0, f: (t) => p([0.12, 1.55, lerp(7.7, 7.35, prog(t, E.c8, E.comenta))], [0.02, 1.35, 1.4], 41)},
		{t: E.comenta - 0.08, dur: 0.2, ease: golpe, f: (t) => p([0.1, 1.5, lerp(7.0, 6.75, prog(t, E.comenta, E.pica))], [0.04, 1.3, 1.6], 41)},
		{t: E.c9, dur: 0, f: (t) => p([-0.42, 1.5, lerp(5.1, 4.55, easeInOutSine(prog(t, E.c9, E.cuchara)))], [-0.46, 1.42, -0.5], 42)},
		// se mete en la cuchara… y sale otra vez en el muro
		{t: E.fin - 0.42, dur: 0.12, ease: (k) => k * k, f: () => p([-0.49, 2.12, 0.5], [-0.49, 2.11, -0.4], 40, 0)},
		{t: E.fin - 0.3, dur: 0, f: () => p([-0.2, 2.6, 3.4], [-0.3, 2.7, -0.8], 45, 200)},
		{t: E.fin - 0.299, dur: 0.29, ease: easeOutCubic, f: inicio},
	];
}

/** lisa: sin el pulso de la mano ni los golpes */
export function poseEn(t: number, E: Ev, lisa = false): Pose {
	if (!guardadas || guardadas.E !== E) guardadas = {E, tomas: armarTomas(E)};
	const {tomas} = guardadas;
	let i = 0;
	for (let k = 0; k < tomas.length; k++) if (t >= tomas[k].t) i = k;
	const a = tomas[i];
	let r = a.f(t);
	if (i > 0 && a.dur > 0) {
		const k = prog(t, a.t, a.t + a.dur);
		if (k < 1) {
			const b = tomas[i - 1];
			let antes = b.f(t);
			if (i > 1 && b.dur > 0 && t < b.t + b.dur) antes = mezclar(tomas[i - 2].f(t), antes, (b.ease ?? suave)(prog(t, b.t, b.t + b.dur)));
			r = mezclar(antes, r, (a.ease ?? suave)(k));
		}
	}
	if (lisa) return r;
	const orilla = Math.min(1, prog(t, 0, 0.4), 1 - prog(t, E.fin - 0.4, E.fin));
	const m = 0.01 * orilla;
	r.pos = mas(r.pos, [m * Math.sin(t * 2.1) + m * 0.6 * Math.sin(t * 3.7 + 1), m * Math.sin(t * 2.6 + 2), 0]);
	// golpes: solo cuando algo pega
	const g: [number, number, number][] = [
		[E.luz, 0.05, 8], [E.jala, 0.06, 8], [E.imposible, 0.035, 9], [E.dos + 0.94, 0.03, 9], [E.almohada, 0.025, 10],
		...E.cuenta.map((x) => [x + 0.02, 0.035, 11] as [number, number, number]),
		[E.paso2 + 2.4, 0.09, 6], [E.callate, 0.03, 9], [E.camion, 0.05, 8], [E.honk, 0.04, 9], [E.gansos, 0.07, 8], [E.zapato, 0.05, 9],
		[E.splash, 0.09, 7], [E.nadie, 0.05, 5], [E.libre, 0.03, 9], [E.grito, 0.05, 8], [E.cae, 0.1, 7], [E.que, 0.035, 9], [E.cinco + 0.02, 0.07, 9], [E.mas + 0.04, 0.12, 7], [E.ganso, 0.07, 8],
	];
	for (const [e, amp, k] of g)
		if (t >= e && t < e + 1) {
			// pocas sacudidas y cortitas: se siente el golpe sin que parpadee la pantalla
			const x = amp * Math.exp(-(t - e) * k * 1.45);
			r.pos = mas(r.pos, [x * Math.sin((t - e) * 33), x * Math.cos((t - e) * 40), 0]);
			r.mira = mas(r.mira, [x * 0.6 * Math.sin((t - e) * 36 + 1), x * 0.8 * Math.cos((t - e) * 31), 0]);
		}
	return r;
}
