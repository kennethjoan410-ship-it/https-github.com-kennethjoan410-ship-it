import * as THREE from 'three';
import {ALTO, ANCHO, easeInOutCubic, easeInOutQuint, easeOutBack, easeOutCubic, lerp, prog, suave} from '../util';
import type {V3} from './base';
import {delFruto, FRENTE, GANCHO, P1, P2, puntaNueva, type Ev} from './lugares';
import {ALTA, frutoEn, frutoEnCaida, type Tiempos} from './obra';

/* La cámara: siempre en movimiento. Cada toma dice desde dónde se ve y cuánto tarda en llegar a ella. */

export type Pose = {pos: V3; mira: V3; fov: number; /** píxeles que se sube el centro de interés */ sube: number; rueda: number};
type Toma = {t: number; dur: number; ease?: (k: number) => number; f: (t: number) => Pose};

const SUBE = 285;
const p = (pos: V3, mira: V3, fov: number, sube = SUBE, rueda = 0): Pose => ({pos, mira, fov, sube, rueda});
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const l3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mezclar = (a: Pose, b: Pose, k: number): Pose => p(l3(a.pos, b.pos, k), l3(a.mira, b.mira, k), lerp(a.fov, b.fov, k), lerp(a.sube, b.sube, k), lerp(a.rueda, b.rueda, k));
/** alrededor de un punto de la playa 2: ángulo, alto y distancia */
const giro2 = (a: number, y: number, d: number): V3 => P2.a(Math.sin(a) * d, y, Math.cos(a) * d);

let guardadas: {E: Ev; tomas: Toma[]} | null = null;

function armarTomas(E: Ev, T: Tiempos): Toma[] {
	const c = (t: number): V3 => {
		const s = lerp(0.17, 0.27, suave(prog(t, E.crece1, E.crece1 + 0.4))) + 0.13 * suave(prog(t, E.crece2, E.crece2 + 0.4)) + 0.16 * suave(prog(t, E.crece3, E.crece3 + 0.45));
		return [GANCHO[0], GANCHO[1] - 0.62 * s, GANCHO[2]];
	};
	const tamS = (t: number) => (GANCHO[1] - c(t)[1]) / 0.62;

	const inicio = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const d = lerp(4.75, 4.05, easeOutCubic(prog(u, 0, 2.8)));
		return p(P1.a(0.1 - 0.12 * prog(u, 0, 3), 0.92, d), P1.a(0, 0.53, 0), 34);
	};
	const ojoN = P1.a(0, 0.8, 0.42);
	const crece = (t: number, d: number, a: number, y = 0.02, fov = 32) => p(mas(c(t), [Math.sin(a) * d, y, Math.cos(a) * d]), c(t), fov);
	const cresta = (t: number): V3 => {
		const f = frutoEn(Math.min(t, E.s8 - 0.02), E, T)!;
		return delFruto({...f, esc: [1, 1, 1]}, FRENTE);
	};
	const alta = ALTA;
	const copaN = (t: number) => puntaNueva(lerp(0.16, 1, easeInOutCubic(prog(t, E.sube, E.arriba + 0.1))));
	const frente2 = (v: V3, d: number, y: number, x = 0): V3 => {
		const o = P2.a(x, 0, d);
		return [v[0] + o[0] - P2.o[0], v[1] + y, v[2] + o[2] - P2.o[2]];
	};
	return [
		{t: -99, dur: 0, f: inicio},
		{t: E.uno - 0.14, dur: 0.34, ease: easeOutCubic, f: (t) => p(P1.a(0.02, 1.02, lerp(2.0, 1.8, prog(t, E.uno, E.susto))), ojoN, 32)},
		{t: E.susto - 0.03, dur: 0.2, ease: (k) => easeOutBack(k, 1.6), f: (t) => p(P1.a(-0.06, 0.9, lerp(4.5, 4.85, prog(t, E.susto, E.s2))), P1.a(0, 0.55, 0), 34, 225)},
		// sube volando por el tronco
		{t: E.s2 - 0.02, dur: 1.12, ease: easeInOutCubic, f: (t) => p([GANCHO[0] + 0.55 - 0.1 * (t - E.s2), GANCHO[1] - 0.35, GANCHO[2] + 5.0 - 0.35 * (t - E.s2)], [GANCHO[0] - 0.12, GANCHO[1] - 0.02, 0.6], 40)},
		{t: E.flor - 0.45, dur: 0.6, ease: easeInOutCubic, f: (t) => p([GANCHO[0] - 0.12, GANCHO[1] - 0.12, GANCHO[2] + 2.35 - 0.2 * (t - E.flor)], [GANCHO[0], GANCHO[1] - 0.12, GANCHO[2] - 0.2], 36)},
		{t: E.boton - 0.52, dur: 0.6, ease: easeInOutCubic, f: (t) => crece(t, 0.6 + 4.5 * tamS(t), lerp(-0.1, 0.14, prog(t, E.boton, E.abre1)))},
		// adentro: agua y carne
		{t: E.abre1 - 0.05, dur: 0.5, ease: easeInOutCubic, f: (t) => crece(t, lerp(3.15, 2.92, prog(t, E.abre1, E.agua1 + 0.6)), lerp(0.1, -0.12, prog(t, E.abre1, E.siete)), 0.08)},
		{t: E.siete - 0.1, dur: 0.6, ease: easeInOutCubic, f: (t) => crece(t, lerp(2.88, 2.68, prog(t, E.siete, E.cierra1)), lerp(-0.14, 0.12, prog(t, E.siete, E.cierra1)), 0.1)},
		{t: E.cierra1 - 0.02, dur: 0.35, ease: easeOutCubic, f: (t) => crece(t, lerp(3.45, 3.2, prog(t, E.cierra1, E.ayno)), lerp(0.06, -0.12, prog(t, E.cierra1, E.ayno)), 0.02, 34)},
		// ¡qué alto!
		{t: E.ayno + 0.28, dur: 0.6, ease: easeInOutCubic, f: () => p(alta, [GANCHO[0], GANCHO[1] - 0.45, GANCHO[2]], 50, 210)},
		{
			t: E.cae + 0.02,
			dur: 0.12,
			f: (t) => {
				const u = prog(t, E.cae, E.pum);
				return p([alta[0] - 0.2 * u, alta[1] - 0.9 * u * u, alta[2] - 0.55 * u], frutoEnCaida(t, E), lerp(50, 44, u), 190, 0.1 * u);
			},
		},
		{t: E.pum - 0.5, dur: 0, f: (t) => p(P1.a(-0.12, 0.55, lerp(4.6, 4.85, prog(t, E.pum - 0.5, E.pum))), P1.a(0.12, lerp(2.2, 0.66, easeInOutCubic(prog(t, E.pum - 0.42, E.pum + 0.02))), -0.35), 40, 260)},
		{t: E.rebote - 0.05, dur: 0.8, ease: easeInOutCubic, f: (t) => p(P1.a(lerp(0.2, -0.15, prog(t, E.rebote, E.ola1)), 0.95, lerp(5.0, 4.65, prog(t, E.rebote, E.micoco))), P1.a(0, 0.62, 0), 36, 230)},
		{t: E.micoco - 0.16, dur: 0.22, ease: (k) => easeOutBack(k, 1.5), f: (t) => p(P1.a(-0.15, 0.95, lerp(4.4, 4.2, prog(t, E.micoco, E.ola1))), P1.a(0, 0.63, 0), 35, 215)},
		// el mar
		{
			t: E.ola1 + 0.12,
			dur: 0,
			f: (t) => {
				const a = lerp(-0.24, 0.2, easeInOutCubic(prog(t, E.flota, E.viaje1 + 0.4)));
				const d = lerp(5.6, 5.2, prog(t, E.ola1, E.viaje1));
				return p([Math.sin(a) * d, 1.05, Math.cos(a) * d], [-0.04, 0.52, 0], 38, 255);
			},
		},
		{t: E.viaje1 + 0.05, dur: 0.75, ease: easeInOutCubic, f: (t) => p([0.5, 0.92, lerp(5.0, 4.75, prog(t, E.viaje1, E.ola2))], [-0.1, 0.56, 0], 37, 250)},
		// la otra playa
		{t: E.ola2 + 0.12, dur: 0, f: (t) => p(giro2(lerp(-0.12, 0.05, prog(t, E.ola2, E.ojo)), 1.2, lerp(4.75, 4.3, prog(t, E.ola2, E.ojo))), P2.a(0, 0.56, 0), 37)},
		{t: E.ojo - 0.3, dur: 0.75, ease: easeInOutCubic, f: () => p(giro2(0.02, 1.12, 2.9), P2.a(0, 0.7, 0.1), 34)},
		{t: E.suave - 0.08, dur: 0.85, ease: easeInOutCubic, f: (t) => p(giro2(0.03, 1.32, lerp(2.15, 1.95, prog(t, E.suave, E.asoma))), cresta(E.suave), 31)},
		{t: E.s8 - 0.2, dur: 0.2, ease: (k) => k * k, f: () => p(giro2(0, 1.05, 0.95), cresta(E.s8), 28)},
		// por dentro
		{
			t: E.s8,
			dur: 0,
			f: (t) => {
				const k = easeOutCubic(prog(t, E.s8, E.s8 + 0.75));
				const a = lerp(0.1, -0.1, prog(t, E.s8, E.rico));
				return p(giro2(a, 0.72, lerp(1.4, 4.4, k) - 0.3 * prog(t, E.esponja, E.rico)), P2.a(-0.02, 0.56, 0), 32, 265);
			},
		},
		{t: E.rico - 0.1, dur: 0.3, ease: (k) => easeOutBack(k, 1.3), f: (t) => p(giro2(-0.06, 0.66, lerp(3.75, 3.55, prog(t, E.rico, E.cierra2))), P2.a(-0.03, 0.54, 0), 32, 290)},
		// ¡rompe!
		{t: E.cierra2 - 0.06, dur: 0.4, ease: easeOutCubic, f: (t) => p(giro2(lerp(0.1, 0, prog(t, E.cierra2, E.rompe)), 1.0, lerp(4.75, 4.1, easeInOutCubic(prog(t, E.cierra2, E.rompe)))), P2.a(0, 0.68, 0), 36, 265)},
		{t: E.rompe, dur: 0.16, ease: easeOutCubic, f: (t) => p(giro2(0.02, 1.0, lerp(4.9, 5.1, prog(t, E.rompe, E.tarda))), P2.a(0, 0.9, 0), 38, 240)},
		{t: E.tarda - 0.12, dur: 0.6, ease: easeInOutCubic, f: (t) => p(giro2(lerp(0.08, 0.46, suave(prog(t, E.tarda, E.naci))), 1.15, 5.2), P2.a(0, 0.95, 0), 38, 240)},
		{t: E.naci - 0.12, dur: 0.34, ease: easeOutCubic, f: (t) => p(giro2(lerp(0.1, -0.14, prog(t, E.naci, E.s10)), 1.05, lerp(5.25, 4.95, prog(t, E.naci, E.s10))), P2.a(0, 1.02, 0), 38, 292)},
		// crece la palmera nueva
		{t: E.s10 - 0.02, dur: 0.4, ease: easeInOutCubic, f: (t) => p(giro2(lerp(-0.14, 0.1, prog(t, E.s10, E.arriba)), 1.25, 5.3), P2.a(0.05, 0.95, -0.2), 40)},
		{t: E.sube + 0.12, dur: 1.55, ease: easeInOutQuint, f: (t) => p(frente2(copaN(t), 6.1, -0.35, 0.5), frente2(copaN(t), 0.5, -0.5, 0.0), 42)},
		{t: E.mas - 0.05, dur: 0.6, ease: easeInOutCubic, f: (t) => p(frente2(puntaNueva(1), lerp(6.35, 6.0, prog(t, E.mas, E.s11)), -0.5, lerp(0.3, -0.05, prog(t, E.mas, E.s11))), frente2(puntaNueva(1), 1.1, -0.72, 0.03), 38, 270)},
		// la pregunta
		{t: E.s11, dur: 0, f: (t) => p(P1.a(lerp(0.25, 0, prog(t, E.s11, E.agua3)), 1.2, lerp(5.6, 5.25, prog(t, E.s11, E.agua3))), P1.a(0, 0.52, 0.1), 38)},
		{t: E.agua3 - 0.14, dur: 0.24, ease: easeOutCubic, f: () => p(P1.a(-0.42, 1.15, 4.95), P1.a(-0.38, 0.52, 0.2), 38)},
		{t: E.carne3 - 0.14, dur: 0.24, ease: easeOutCubic, f: () => p(P1.a(0.42, 1.15, 4.95), P1.a(0.38, 0.52, 0.2), 38)},
		{t: E.oigan - 0.04, dur: 0.22, ease: (k) => easeOutBack(k, 1.5), f: (t) => p(P1.a(0, 1.0, lerp(4.95, 4.7, prog(t, E.oigan, E.comenta))), P1.a(0, 0.56, 0), 36, 215)},
		{t: E.comenta - 0.08, dur: 0.3, ease: easeOutCubic, f: (t) => p(P1.a(lerp(0, 0.12, prog(t, E.comenta, E.huye + 0.4)), 1.12, 5.2), P1.a(0, 0.62, 0), 38)},
		{t: E.huye + 0.38, dur: E.fin - 0.12 - (E.huye + 0.38), ease: easeInOutCubic, f: inicio},
	];
}

/** lisa: sin el pulso de la mano ni los golpes */
export function poseEn(t: number, E: Ev, T: Tiempos, lisa = false): Pose {
	if (!guardadas || guardadas.E !== E) guardadas = {E, tomas: armarTomas(E, T)};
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
			// si la toma anterior todavía venía llegando, se respeta
			if (i > 1 && b.dur > 0 && t < b.t + b.dur) antes = mezclar(tomas[i - 2].f(t), antes, (b.ease ?? suave)(prog(t, b.t, b.t + b.dur)));
			r = mezclar(antes, r, (a.ease ?? suave)(k));
		}
	}
	if (lisa) return r;
	// pulso de mano (se apaga en los extremos para que el video dé la vuelta sin brincar)
	const orilla = Math.min(1, prog(t, 0, 0.4), 1 - prog(t, E.fin - 0.4, E.fin));
	const m = 0.012 * orilla;
	r.pos = mas(r.pos, [m * Math.sin(t * 2.1) + m * 0.6 * Math.sin(t * 3.7 + 1), m * Math.sin(t * 2.6 + 2), 0]);
	// golpes
	const g: [number, number, number][] = [[E.pum, 0.17, 7], [E.rebote + 0.1, 0.05, 9], [E.rompe, 0.09, 7], [E.trueno, 0.035, 5], [E.cierra1 + 0.24, 0.02, 12], [E.cierra2 + 0.2, 0.03, 12], [E.truena, 0.02, 12], [E.frena, 0.02, 10]];
	for (const [e, amp, k] of g)
		if (t >= e && t < e + 1) {
			const x = amp * Math.exp(-(t - e) * k);
			r.pos = mas(r.pos, [x * Math.sin((t - e) * 61), x * Math.cos((t - e) * 73), 0]);
			r.mira = mas(r.mira, [x * 0.6 * Math.sin((t - e) * 67 + 1), x * 0.8 * Math.cos((t - e) * 59), 0]);
		}
	return r;
}

export function armarCamara(q: Pose): THREE.PerspectiveCamera {
	const cam = new THREE.PerspectiveCamera(q.fov, ANCHO / ALTO, 0.05, 1500);
	cam.position.set(...q.pos);
	cam.lookAt(...q.mira);
	if (q.rueda) cam.rotateZ(q.rueda);
	cam.setViewOffset(ANCHO, ALTO, 0, q.sube, ANCHO, ALTO);
	cam.updateProjectionMatrix();
	cam.updateMatrixWorld(true);
	return cam;
}

/** de un punto del mundo a píxeles de la pantalla */
export function aPantalla(cam: THREE.PerspectiveCamera, v: V3): [number, number] {
	const q = new THREE.Vector3(...v).project(cam);
	return [((q.x + 1) / 2) * ANCHO, ((1 - q.y) / 2) * ALTO];
}
/** al revés: de un píxel a un punto a cierta distancia de la cámara */
export function dePantalla(cam: THREE.PerspectiveCamera, px: number, py: number, d: number): V3 {
	const q = new THREE.Vector3((px / ANCHO) * 2 - 1, 1 - (py / ALTO) * 2, 0.5).unproject(cam).sub(cam.position);
	const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
	q.multiplyScalar(d / q.dot(f)).add(cam.position);
	return [q.x, q.y, q.z];
}
/** qué tan grande hay que dibujar algo de 1 de alto para que mida `alto` píxeles a esa distancia */
export const escalaPara = (cam: THREE.PerspectiveCamera, alto: number, d: number) => (alto * 2 * d * Math.tan((cam.fov * Math.PI) / 360)) / ALTO;
