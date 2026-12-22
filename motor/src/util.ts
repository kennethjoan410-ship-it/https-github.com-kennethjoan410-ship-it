import type {Escena, PropsReel} from './tipos';

export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;

// Distribución del mundo (en metros del mundo 3D)
export const R_PANTALLA = 5.4; // donde salen las pantallas
export const R_GALERIA = 11; // donde se quedan las pantallas que ya pasaron
export const R_CAMARA = 7.6;
export const ALTO_ESCENARIO = 0.9; // pedestal donde está Chispa

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const suave = (k: number) => k * k * (3 - 2 * k);
export const easeInOutCubic = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** la más pareja: sirve para que los días pasen sin parecer destellos */
export const easeInOutSine = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * k);
export const easeInOutQuint = (k: number) => (k < 0.5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2);
export const easeOutCubic = (k: number) => 1 - Math.pow(1 - k, 3);
export const easeOutBack = (k: number, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const easeOutElastic = (k: number) =>
	k === 0 ? 0 : k === 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;

/** Generador de números al azar que siempre da la misma secuencia (para que cada cuadro salga igual). */
export function azar(semilla: number) {
	let a = semilla >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const escenaEn = (t: number, escenas: Escena[]) => {
	let i = 0;
	for (let k = 0; k < escenas.length; k++) if (t >= escenas[k].inicio) i = k;
	return i;
};

/** Ángulo (radianes) donde sale la pantalla de la escena i. Todas reparten la vuelta completa. */
export function anguloEscena(i: number, n: number) {
	const paso = Math.max((32 * Math.PI) / 180, Math.min((72 * Math.PI) / 180, (2 * Math.PI) / Math.max(1, n)));
	return 0.35 + i * paso;
}

export const polar = (r: number, ang: number): [number, number] => [r * Math.sin(ang), r * Math.cos(ang)];

export type Pose = {pos: [number, number, number]; mira: [number, number, number]; fov: number};

/** Dónde está la cámara en el segundo t: se mueve siempre, y gira rápido (látigo) entre escenas. */
export function poseCamara(t: number, props: PropsReel): Pose {
	const {escenas, duracion} = props;
	const n = escenas.length;
	const LATIGO = 0.42;
	const DERIVA = (9 * Math.PI) / 180;
	const i = escenaEn(t, escenas);
	const e = escenas[i];
	const base = (k: number) => anguloEscena(k, n) + Math.PI;
	// dentro de la escena: avanza despacio en la misma dirección del giro
	const kEsc = prog(t, e.inicio, e.fin);
	let ang = base(i) - DERIVA / 2 + DERIVA * kEsc;
	let radio = lerp(8.2, 7.2, easeOutCubic(kEsc));
	let fov = 40;
	// látigo: en los primeros LATIGO segundos de la escena venimos girando desde la anterior
	if (i > 0) {
		const kl = prog(t, e.inicio - LATIGO * 0.45, e.inicio + LATIGO * 0.55);
		if (kl < 1) {
			const desde = base(i - 1) + DERIVA / 2;
			const hasta = base(i) - DERIVA / 2;
			const q = easeInOutQuint(kl);
			ang = lerp(desde, hasta, q);
			radio = lerp(7.2, 8.2, q) + Math.sin(Math.PI * kl) * 0.8;
			fov = 40 + Math.sin(Math.PI * kl) * 7;
		}
	}
	// el final: la cámara sube y da una vuelta más rápida para cerrar
	const ultima = escenas[n - 1];
	const kFin = prog(t, ultima.vozFin - 0.2, duracion);
	const alto = lerp(1.5, 3.2, easeInOutCubic(kFin)) + 0.06 * Math.sin(t * 1.3);
	ang += easeInOutCubic(kFin) * 0.9;
	radio += easeInOutCubic(kFin) * 0.9;
	// golpe de zoom al arrancar (gancho)
	fov += lerp(-9, 0, easeOutCubic(prog(t, 0, 0.7)));
	// pulso de mano: casi imperceptible, para que nunca esté quieta
	const sx = 0.035 * Math.sin(t * 2.1) + 0.02 * Math.sin(t * 3.7 + 1);
	const sy = 0.025 * Math.sin(t * 2.6 + 2) + 0.015 * Math.sin(t * 4.3);
	const [x, z] = polar(radio, ang);
	const [mx, mz] = polar(0.9, ang + Math.PI);
	return {
		pos: [x + sx, alto + sy, z],
		mira: [mx * (1 - kFin), lerp(2.43, 2.1, kFin) + sy * 0.5, mz * (1 - kFin)],
		fov,
	};
}
