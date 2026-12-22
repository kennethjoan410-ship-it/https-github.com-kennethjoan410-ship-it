import * as THREE from 'three';
import type {V3} from '../coco/base';
import {ALTO, ANCHO, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog, suave} from '../util';
import {altoPipo, correCalle} from './escenas';
import {PANTALLA, PISO2} from './escenarios';
import type {Ev} from './eventos';

/* La cámara siempre se mueve: cada toma dice desde dónde se ve y cuánto tarda en llegar. dur 0 es corte seco. */

export type Pose = {pos: V3; mira: V3; fov: number; sube: number; rueda: number};
type Toma = {t: number; dur: number; ease?: (k: number) => number; f: (t: number) => Pose};

const p = (pos: V3, mira: V3, fov: number, sube = 150, rueda = 0): Pose => ({pos, mira, fov, sube, rueda});
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const l3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mezclar = (a: Pose, b: Pose, k: number): Pose => p(l3(a.pos, b.pos, k), l3(a.mira, b.mira, k), lerp(a.fov, b.fov, k), lerp(a.sube, b.sube, k), lerp(a.rueda, b.rueda, k));
const golpe = (k: number) => easeOutBack(k, 1.5);

let guardadas: {E: Ev; tomas: Toma[]} | null = null;

function armarTomas(E: Ev): Toma[] {
	const inicio = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const k = easeOutCubic(prog(u, 0, 1.6));
		return p([-0.25, lerp(1.84, 1.9, k), lerp(8.0, 7.55, k)], [0.16, 1.4, -0.6], 48);
	};
	const seis = (t: number) => prog(t, E.c6, E.c7);
	return [
		{t: -99, dur: 0, f: inicio},
		// 1. gancho
		{t: E.grito - 0.05, dur: 0.16, ease: golpe, f: (t) => p([-0.22, 1.86, lerp(7.0, 6.8, prog(t, E.grito, E.cola))], [0.1, 1.42, -0.2], 47)},
		{t: E.cola - 0.06, dur: 0.26, ease: easeOutCubic, f: (t) => p([-0.3, 0.92, lerp(7.15, 6.9, prog(t, E.cola, E.hoy))], [-0.33, 1.2, 2.3], 45.5)},
		{t: E.hoy - 0.2, dur: 0.34, ease: easeInOutCubic, f: (t) => p([1.15, 1.5, lerp(5.75, 5.4, prog(t, E.hoy, E.imposible))], [1.3, 1.28, 1.2], 39)},
		{t: E.imposible - 0.05, dur: 0.14, ease: golpe, f: (t) => p([1.16, 1.5, lerp(4.62, 4.5, prog(t, E.imposible, E.mira))], [1.27, 1.32, 1.4], 39.5)},
		{t: E.mira - 0.02, dur: 0.5, ease: easeInOutCubic, f: (t) => p([0.55, 3.35, lerp(3.4, 3.1, prog(t, E.mira, E.c2))], [0.08, 4.12, -0.6], 40, 60)},
		// 2. cámaras
		{t: E.c2, dur: 0, f: (t) => p([lerp(0.35, 0.0, prog(t, E.c2, E.vea)), 1.45, lerp(7.35, 7.15, prog(t, E.c2, E.vea))], [lerp(0.2, -0.02, prog(t, E.c2, E.vea)), 2.12, 0], 50)},
		{t: E.tarde - 0.04, dur: 0.14, ease: golpe, f: (t) => p([-0.1, 1.3, lerp(7.0, 6.8, prog(t, E.tarde, E.cada))], [0.08, 1.95, 0], 47, 130, -0.03)},
		{t: E.cada - 0.08, dur: 0, f: (t) => p([lerp(-0.16, 0.12, prog(t, E.cada, E.c3)), 1.95, lerp(8.75, 8.3, easeInOutSine(prog(t, E.cada, E.noventa)))], [0.02, 2.32, -1], 38.5, -58)},
		{t: E.camaras - 0.08, dur: 0.18, ease: golpe, f: (t) => p([0.1, 1.95, lerp(8.05, 7.95, prog(t, E.camaras, E.c3))], [0.02, 2.36, -1], 38.5, -40)},
		// 3. el botón
		{t: E.c3, dur: 0, f: (t) => p([lerp(-2.2, -2.02, prog(t, E.c3, E.billetes)), 1.55, lerp(3.75, 3.45, prog(t, E.c3, E.billetes))], [-1.98, 1.4, -1.7], 40)},
		{t: E.billetes - 0.1, dur: 0.34, ease: easeInOutCubic, f: (t) => p([-1.92, 1.6, lerp(2.25, 2.0, prog(t, E.billetes, E.aviso))], [-1.8, 1.5, -2.4], 35)},
		{t: E.aviso - 0.12, dur: 0.5, ease: easeInOutCubic, f: (t) => p([lerp(-1.5, -1.4, prog(t, E.aviso, E.policia)), 1.2, lerp(3.45, 3.25, prog(t, E.aviso, E.policia))], [-1.43, 1.02, -1.7], 37)},
		{t: E.policia - 0.06, dur: 0, f: (t) => p([lerp(0.22, 0.02, prog(t, E.policia, E.c4)), 1.62, lerp(5.95, 5.75, prog(t, E.policia, E.nosuena))], [0.08, 1.55, -0.5], 40, 190)},
		{t: E.nosuena - 0.05, dur: 0.2, ease: golpe, f: (t) => p([0.02, 1.58, lerp(4.9, 4.7, prog(t, E.nosuena, E.c4))], [0.02, 1.5, -0.4], 38, 170)},
		// 4. la bóveda
		{t: E.c4, dur: 0, f: (t) => p([lerp(2.5, 2.7, easeOutCubic(prog(t, E.c4, E.abra + 0.3))), 1.55, lerp(1.7, 1.35, prog(t, E.c4, E.nopuedo))], [2.72, 1.5, -4], 42)},
		{t: E.nopuedo - 0.1, dur: 0.3, ease: easeInOutCubic, f: (t) => p([3.33, 1.62, lerp(0.5, 0.3, prog(t, E.nopuedo, E.tiene))], [3.33, 1.55, -4.1], 40.5)},
		{t: E.reloj - 0.08, dur: 0.3, ease: easeInOutCubic, f: (t) => p([2.76, 1.6, lerp(1.35, 1.6, prog(t, E.reloj, E.finEsperar))], [2.72, 1.5, -4.2], 42)},
		{t: E.esto - 0.06, dur: 0.2, ease: golpe, f: (t) => p([lerp(2.5, 2.3, prog(t, E.esto, E.c5)), 1.45, lerp(0.35, 0.25, prog(t, E.esto, E.agarra))], [lerp(2.4, 2.1, prog(t, E.agarra + 0.1, E.c5)), 1.35, -3.9], 41)},
		// 5. la tinta
		{t: E.c5, dur: 0, f: (t) => p([correCalle(t, E) + 0.55, 1.5, lerp(7.6, 6.4, easeOutCubic(prog(t, E.c5, E.c5 + 1.2)))], [correCalle(t, E) + 0.3, 1.42, 0], 40, lerp(-190, 150, easeInOutCubic(prog(t, E.c5 + 0.3, E.c5 + 1.25))))},
		{t: E.fajo + 0.5, dur: 0.6, ease: easeInOutCubic, f: (t) => p([1.72, 1.45, lerp(4.75, 4.15, prog(t, E.fajo, E.pum))], [1.62, 1.34, 0.3], 38)},
		{t: E.pum - 0.01, dur: 0.12, ease: easeOutCubic, f: (t) => p([1.42, 1.55, lerp(6.6, 6.2, prog(t, E.pum, E.ay))], [1.46, 1.42, 0.2], 42)},
		{t: E.camisa - 0.3, dur: 0.34, ease: easeInOutCubic, f: (t) => p([1.45, 1.42, lerp(5.0, 4.75, prog(t, E.camisa, E.dinero))], [1.46, 1.28, 0.3], 38)},
		{t: E.dinero - 0.14, dur: 0.42, ease: easeInOutCubic, f: (t) => p([0.92, 1.5, lerp(5.6, 5.35, prog(t, E.dinero, E.c6))], [0.88, 1.28, 0.3], 41)},
		// 6. el callejón
		{t: E.c6, dur: 0, f: (t) => p([lerp(-0.25, 0.1, seis(t)), 1.72, lerp(5.6, 4.9, easeOutCubic(prog(t, E.c6, E.escondo + 1.2)))], [0.0, 1.32, -0.3], 42)},
		{t: E.otro - 0.1, dur: 0.4, ease: easeInOutCubic, f: (t) => p([0.34, 1.62, lerp(4.95, 4.75, prog(t, E.otro, E.rastreador))], [0.36, 1.32, -0.7], 41)},
		{t: E.rastreador - 0.12, dur: 0.26, ease: golpe, f: () => p([0.12, 1.85, 5.9], [0.16, 1.55, -0.3], 42)},
		{t: E.ladra - 0.16, dur: 0.4, ease: easeInOutCubic, f: (t) => p([0.77, 1.55, lerp(5.5, 5.3, prog(t, E.ladra, E.c7))], [0.77, 1.32, -0.1], 43.5)},
		// 7. los números
		{t: E.c7, dur: 0, f: (t) => p([lerp(-0.3, 0.05, prog(t, E.c7, E.nuevemil)), 2.55, lerp(9.9, 9.6, prog(t, E.c7, E.nuevemil))], [0.02, 3.0, 0], 46, 60)},
		{t: E.nuevemil + 0.35, dur: 1.7, ease: easeInOutSine, f: (t) => p([0.0, lerp(1.7, 1.6, prog(t, E.poco, E.dinamarca)), 8.0], [0.0, 1.95 + 0.12 * altoPipo(t, E), 0], 42, 80)},
		{t: E.dinamarca - 0.08, dur: 0.3, ease: easeInOutCubic, f: (t) => p([lerp(0.02, -0.12, prog(t, E.dinamarca, E.cero)), 1.5, lerp(6.9, 6.5, prog(t, E.dinamarca, E.cero))], [-0.1, 1.62, 0], 42, 60)},
		{t: E.cero - 0.02, dur: 0.12, ease: easeOutCubic, f: (t) => p([-0.05, 1.45, lerp(7.3, 6.9, prog(t, E.cero, E.c8))], [0.0, 1.7, 0], 42, 80)},
		// 8. la llamada
		{t: E.c8, dur: 0, f: (t) => p([-0.42, 1.45, lerp(4.4, 4.1, prog(t, E.c8, E.llamada))], [-0.42, 1.28, -0.9], 38)},
		{t: E.llamada + 0.02, dur: 0.6, ease: easeInOutCubic, f: (t) => p([0.02, PISO2 + 1.42, lerp(5.2, 4.95, prog(t, E.llamada, E.finLlamada))], [0.04, PISO2 + 1.36, -0.9], 39, 60)},
		{t: E.finLlamada - 0.02, dur: 0.5, ease: easeInOutCubic, f: (t) => {
			// un empujoncito por cada número que regala
			const k = [E.uno, E.dos, E.tres, E.cuatro].reduce((a, x) => a + easeOutCubic(prog(t, x - 0.04, x + 0.16)), 0);
			return p([-0.03 * k, 2.95, lerp(9.7, 9.5, prog(t, E.delbanco, E.uno)) - 0.21 * k], [-0.03 * k, 2.92 + 0.01 * k, -0.7], 38, 45);
		}},
		{t: E.robaron - 0.1, dur: 0.2, ease: golpe, f: (t) => p([-0.2, 1.4, lerp(3.55, 3.35, prog(t, E.robaron, E.c9))], [-0.38, 1.28, -0.8], 38, 130)},
		// 9. cierre
		{t: E.c9, dur: 0, f: (t) => p([0.12, 1.45, lerp(6.75, 6.4, prog(t, E.c9, E.tellama))], [0.04, 1.32, 2.7], 40)},
		{t: E.tellama - 0.12, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.05, 1.4, lerp(6.65, 6.5, prog(t, E.tellama, E.nunca))], [0.04, 1.27, 2.7], 41.5)},
		{t: E.nunca - 0.06, dur: 0.18, ease: golpe, f: (t) => p([0.03, 1.38, lerp(6.4, 6.25, prog(t, E.nunca, E.yate))], [0.03, 1.26, 2.7], 42.5)},
		{t: E.yate - 0.06, dur: 0.3, ease: easeInOutCubic, f: (t) => p([lerp(0.09, -0.01, prog(t, E.yate, E.fin)), 1.42, 6.6], [0.03, 1.28, 2.7], 42)},
		// látigo de regreso al principio
		{t: E.fin - 0.44, dur: 0.4, ease: (k) => easeInOutCubic(k), f: inicio},
	];
}
void PANTALLA;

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
	const g: [number, number, number][] = [[E.cae, 0.08, 8], [E.grito, 0.03, 8], [E.cola + 0.05, 0.02, 12], [E.imposible, 0.035, 9], [E.tarde, 0.035, 9], [E.agarra, 0.012, 10], [E.pum, 0.16, 6], [E.nosirve, 0.03, 10], [E.c6 + 0.3, 0.05, 9], [E.rastreador + 0.1, 0.05, 9], [E.cero + 0.02, 0.13, 6.5], [E.grito2, 0.03, 7], [E.nunca, 0.015, 10]];
	for (const [e, amp, k] of g)
		if (t >= e && t < e + 1) {
			const x = amp * Math.exp(-(t - e) * k);
			r.pos = mas(r.pos, [x * Math.sin((t - e) * 61), x * Math.cos((t - e) * 73), 0]);
			r.mira = mas(r.mira, [x * 0.6 * Math.sin((t - e) * 67 + 1), x * 0.8 * Math.cos((t - e) * 59), 0]);
		}
	return r;
}

export function armarCamara(q: Pose): THREE.PerspectiveCamera {
	const cam = new THREE.PerspectiveCamera(q.fov, ANCHO / ALTO, 0.05, 400);
	cam.position.set(...q.pos);
	cam.lookAt(...q.mira);
	if (q.rueda) cam.rotateZ(q.rueda);
	cam.setViewOffset(ANCHO, ALTO, 0, q.sube, ANCHO, ALTO);
	cam.updateProjectionMatrix();
	cam.updateMatrixWorld(true);
	return cam;
}
