import * as THREE from 'three';
import {clamp, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, easeOutElastic, lerp, prog, suave} from '../util';
import {eventos} from '../../especiales/coco/eventos.mjs';
import {grupo, lam, malla, meseta, suavePaso, type V3} from './base';
import {CARA_NORMAL, type EstadoCara} from './cara';
import {crearArtificios} from './artificios';
import {crearCoquito, crearFruto, FRUTO_NORMAL, type EstadoFruto} from './fruto';
import {aMundo, ATRAS_P2, BASE, GANCHO, MAR_OLAS, OJO_P2, P1, P2, type Cuerpo, type Ev} from './lugares';
import {crearNuez, R_NUEZ} from './nuez';
import {COPA, crearPalmera} from './palmera';
import {alturaMar, crearLugar, mezclarHoras, type Ambiente, type Hora} from './playa';

/* Lo que pasa en cada segundo del video: dónde está el coco, qué cara pone, cómo está el cielo. */

export type Linea = {id: string; q: 'L' | 'C'; inicio: number; fin: number; texto: string};
export type PalabraCoco = {texto: string; inicio: number; fin: number; linea: number; enfasis: boolean; q: 'L' | 'C'};
export type Tiempos = {duracion: number; lineas: Linea[]; palabras: PalabraCoco[]; bocaL: number[]; bocaC: number[]};
export const sacarEventos = (T: Tiempos): Ev => eventos(T) as Ev;

export const enCuadro = (xs: number[], t: number) => xs[Math.max(0, Math.min(xs.length - 1, Math.round(t * 30)))] ?? 0;

const golpe = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const salto = (t: number, a: number, d: number, h: number) => {
	const u = (t - a) / d;
	return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const amort = (t: number, a: number, amp: number, k: number, w: number) => (t < a ? 0 : amp * Math.exp(-(t - a) * k) * Math.sin((t - a) * w));
const elastico = (t: number, a: number, d: number) => easeOutElastic(prog(t, a, a + d));
export const parpadea = (t: number, s: number) => {
	const c = 2.7 + s * 0.43;
	const u = (t + s * 1.7) % c;
	return u < 0.14 ? Math.sin((Math.PI * u) / 0.14) : 0;
};
const v2 = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** mirada por puntos: [segundo, x, y] */
const mirada = (t: number, xs: [number, number, number][]): [number, number] => {
	let i = 0;
	for (let k = 0; k < xs.length; k++) if (t >= xs[k][0]) i = k;
	const a = xs[Math.max(0, i - 1)];
	const b = xs[i];
	return v2([a[1], a[2]], [b[1], b[2]], suave(prog(t, b[0], b[0] + 0.11)));
};

// ------------------------------------------------------------------ el coco café (gancho y final)
export function nuezEn(t: number, E: Ev, T: Tiempos): (Cuerpo & {cara: EstadoCara}) | null {
	const boca = enCuadro(T.bocaC, t);
	const rueda = (u: number): Cuerpo => {
		const k = prog(u, -1.12, E.frena);
		const x = lerp(-3.3, 0, 1 - Math.pow(1 - k, 2.6));
		const bote = u < -0.35 ? 0.3 * Math.abs(Math.sin(((u + 1.12) / 0.77) * Math.PI * 1.5)) * (1 - (u + 1.12) / 0.9) : 0;
		return {pos: P1.a(x, R_NUEZ - 0.02 + bote, 0), rot: [0, 0, -x / R_NUEZ + amort(u, E.frena - 0.05, -0.2, 5, 15)], esc: [1, 1, 1]};
	};
	const cerrada: EstadoCara = {...CARA_NORMAL, ojos: [0, 0, 0], boca: 0, cejasVer: 0, cachetes: 0};
	if (t < E.s2 + 1.1) {
		const c = rueda(t);
		const s = E.susto;
		c.pos[1] += salto(t, s, 0.42, 0.24) + salto(t, s + 0.62, 0.2, 0.05);
		const ap = golpe(t, s - 0.1, 0.12) * 0.1 + golpe(t, s + 0.42, 0.16) * 0.12 - golpe(t, s + 0.02, 0.2) * 0.1;
		c.esc = [1 + ap * 0.7, 1 - ap, 1 + ap * 0.7];
		const ve = easeOutBack(prog(t, E.ojo3 + 0.08, E.ojo3 + 0.34), 2);
		const asusta = prog(t, s, s + 0.08);
		c.rot[1] = 0.16 * Math.sin((t - 1.4) * 2.2) * meseta(t, 1.4, 1.7, 2.5, 2.9);
		return {
			...c,
			cara: {
				...cerrada,
				ojos: [elastico(t, E.ojo1, 0.55), elastico(t, E.ojo2, 0.55), elastico(t, E.ojo3, 0.6)],
				parpado: [parpadea(t, 1), parpadea(t, 1), parpadea(t, 2)],
				mira: mirada(t, [[0, 0, 0], [1.5, -0.95, 0.1], [1.95, 0.95, 0.1], [2.4, 0, 0], [E.uno - 0.18, 0, 1], [s, 0, 0.1], [s + 0.85, 0, 0.95], [s + 1.15, 0, 0]]),
				mira3: mirada(t, [[0, 0, 0], [1.62, 0.9, -0.2], [2.05, -0.9, 0], [2.4, 0, 0.2], [E.uno, 0, -0.95], [s, 0, 0]]),
				pupila: lerp(1, 0.62, asusta),
				abre: Math.max(boca, asusta * 0.75 * (1 - prog(t, s + 0.4, s + 0.6))),
				sonrisa: lerp(0.85, -0.35, asusta),
				boca: ve,
				cejas: -0.55 * asusta,
				cejasAlto: 0.6 * golpe(t, 2.1, 0.8) + 1.1 * asusta,
				cejasVer: ve,
				cachetes: ve > 0.5 ? 1 : 0,
				brilla3: 0.95 * meseta(t, E.uno - 0.12, E.uno, s + 0.15, s + 0.35),
			},
		};
	}
	if (t < E.s11 - 0.05) return null;
	if (t >= E.regresa) return {...rueda(t - E.fin), cara: cerrada};
	const h = E.huye;
	const kh = prog(t, h, h + 0.62);
	if (kh >= 1) return null;
	const o = E.oigan;
	const niega = meseta(t, o + 0.55, o + 0.65, o + 1.75, o + 1.95);
	const x = lerp(0, 3.4, kh * kh * 0.5 + kh * 0.5);
	const brinco = salto(t, o, 0.34, 0.3) + salto(t, h - 0.12, 0.42, 0.5) + salto(t, h + 0.3, 0.32, 0.35) + 0.06 * Math.abs(Math.sin(t * 13)) * niega;
	const alarma = prog(t, o - 0.05, o + 0.05);
	const duda = prog(t, E.carne3 + 0.12, E.carne3 + 0.2);
	return {
		pos: P1.a(x + 0.02 * Math.sin(t * 46) * alarma * (1 - kh), R_NUEZ - 0.02 + brinco, 0),
		rot: [0, 0.42 * Math.sin((t - o) * 19) * niega, -kh * 3.5],
		esc: [1, 1 + 0.05 * Math.sin(t * 6), 1],
		cara: {
			...CARA_NORMAL,
			parpado: [parpadea(t, 1), parpadea(t, 1), parpadea(t, 2)],
			mira: mirada(t, [[0, 0, 0], [E.agua3 - 0.05, -0.95, -0.35], [E.carne3 - 0.02, 0.95, -0.35], [E.carne3 + 0.28, 0, 0], [o + 0.4, 0, -0.1], [h, 0.9, 0]]),
			pupila: lerp(1, 0.6, duda),
			abre: boca,
			sonrisa: lerp(0.8, -0.5, duda),
			cejas: lerp(0, -0.7, duda) + 1.1 * niega,
			cejasAlto: 0.9 * duda,
		},
	};
}

// ------------------------------------------------------------------ el fruto (verde, seco, abierto, con brote)
export type FrutoEn = Cuerpo & {e: EstadoFruto; barba: number; barbaAgua: number};

/** desde dónde ve la cámara la caída */
export const ALTA: V3 = [GANCHO[0] + 0.55, GANCHO[1] + 0.75, GANCHO[2] + 2.0];

export const TAM = (t: number, E: Ev) => 0.17 + 0.1 * elastico(t, E.crece1, 0.5) + 0.13 * elastico(t, E.crece2, 0.5) + 0.16 * elastico(t, E.crece3, 0.6);

export function frutoEnCaida(t: number, E: Ev): V3 {
	const u = prog(t, E.cae, E.pum);
	const a: V3 = [GANCHO[0], GANCHO[1] - 0.62 * 0.56, GANCHO[2]];
	const b = P1.a(0.3, 0.56, -0.5);
	return [lerp(a[0], b[0], u), lerp(a[1], b[1], Math.pow(u, 1.75)), lerp(a[2], b[2], u)];
}

export const faseViaje = (t: number, E: Ev) => 0.12 + 2.27 * easeInOutSine(prog(t, E.viaje0 - 0.15, E.viaje1 + 0.2)) + 0.03 * prog(t, E.viaje1, E.ola2);

export function frutoEn(t: number, E: Ev, T: Tiempos): FrutoEn | null {
	const boca = enCuadro(T.bocaC, t);
	const ojitos: V3 = [parpadea(t, 3), parpadea(t, 3), parpadea(t, 1)];
	const base = {barba: 0, barbaAgua: -9};
	const cara = (x: Partial<EstadoCara>): EstadoCara => ({...CARA_NORMAL, parpado: ojitos, abre: boca, ...x});

	// ---- colgado en la palmera ----
	if (t < E.cae) {
		if (t < E.s2) return null;
		const tam = TAM(t, E);
		const suelto = t >= E.truena;
		const tiembla = 0.045 * Math.sin(t * 47) * meseta(t, E.maduro - 0.1, E.maduro + 0.1, E.truena, E.truena + 0.05);
		const mece = 0.05 * Math.sin(t * 1.7) * (1 - prog(t, E.maduro - 0.3, E.maduro));
		const caida = suelto ? 0.06 * easeOutBack(prog(t, E.truena, E.truena + 0.12), 3) : 0;
		const pum = golpe(t, E.cierra1 + 0.22, 0.2) * 0.1;
		const c: Cuerpo = {
			pos: [GANCHO[0], GANCHO[1] - 0.62 * tam - caida, GANCHO[2]],
			rot: [0, 0.1 * Math.sin(t * 1.1) * (1 - prog(t, E.abre1 - 0.2, E.abre1)) * (t < E.cierra1 ? 1 : 0), mece + tiembla],
			esc: [tam * (1 + pum), tam * (1 - pum * 0.8), tam * (1 + pum)],
		};
		const corte = clamp(prog(t, E.abre1, E.abre1 + 0.34) - prog(t, E.cierra1, E.cierra1 + 0.24));
		const llena = easeInOutCubic(prog(t, E.llena - 0.1, E.agua1 + 0.25));
		const carne = prog(t, E.carne0 - 0.05, E.blanca + 0.5);
		const despierta = prog(t, E.boton - 0.12, E.boton + 0.1);
		const dormido = 1 - despierta;
		const e: EstadoFruto = {
			...FRUTO_NORMAL,
			madurez: 0.98 * suave(prog(t, E.madura0, E.maduro + 0.05)) + 0.1 * prog(t, E.siete, E.blanca) * (t < E.cierra1 ? 1 : 1 - prog(t, E.cierra1, E.madura0)),
			tierno: 1 - prog(t, E.crece1, E.crece3 + 0.3),
			corte: corte <= 0 ? 0 : suave(corte),
			agua: lerp(0.93, 0.74, carne) * llena,
			carne,
			ladeo: c.rot[2],
			burbujas: meseta(t, E.llena, E.llena + 0.3, E.agua1 + 1.2, E.agua1 + 2.4),
			agitar: 0.1 + 0.9 * meseta(t, E.llena, E.llena + 0.2, E.agua1 + 0.1, E.agua1 + 0.9),
			cara: cara({
				parpado: dormido > 0 ? [Math.max(dormido, ojitos[0]), Math.max(dormido, ojitos[1]), Math.max(dormido, ojitos[2])] : ojitos,
				mira:
					t < E.abre1
						? mirada(t, [[0, 0, 0], [E.crece1, 0, -0.6], [E.crece1 + 0.4, 0, 0.1], [E.crece3 + 0.25, 0, -0.9]])
						: t < E.cierra1
							? mirada(t, [[0, 0, -0.9], [E.abre1, 0, -0.9], [E.agua1 + 0.1, 0, 0], [E.siete - 0.1, 0, 0], [E.carne0, 0, -0.95], [E.carne1 - 0.1, -0.8, -0.6], [E.blanca, 0.8, -0.6], [E.blanca + 0.3, 0, -0.9]])
							: mirada(t, [[0, 0, 0], [E.madura0 + 0.2, -0.7, -0.6], [E.madura0 + 0.65, 0.7, -0.6], [E.maduro - 0.1, 0, 0], [E.ayno - 0.1, 0, 1], [E.ayno + 0.42, 0, -1], [E.truena, 0, 0.9], [E.truena + 0.17, 0, 0]]),
				pupila: lerp(1, 0.6, prog(t, E.ayno, E.ayno + 0.1)) + 0.15 * golpe(t, E.crece1, 1.6),
				sonrisa: t > E.ayno - 0.2 ? -0.55 : t > E.maduro ? 0.1 : 0.8,
				boca: lerp(0.6, 1, despierta),
				abre: Math.max(boca, 0.55 * golpe(t, E.boton, 0.4), 0.4 * golpe(t, E.crece1, 0.35), 0.5 * golpe(t, E.crece2, 0.35), 0.7 * golpe(t, E.crece3, 0.4), 0.25 * prog(t, E.truena, E.truena + 0.05)),
				cejas: -0.7 * prog(t, E.maduro, E.maduro + 0.2) * (t < E.pum ? 1 : 0),
				cejasAlto: 0.8 * meseta(t, E.abre1, E.abre1 + 0.2, E.agua1, E.agua1 + 0.4) + 0.9 * prog(t, E.ayno, E.ayno + 0.1),
				cejasVer: despierta,
				cachetes: despierta > 0.5 ? 1 : 0,
			}),
		};
		return {...c, ...base, e};
	}
	// ---- cae, ¡pum!, se queja ----
	if (t < E.ola1 + 0.12) {
		const seco: EstadoFruto = {...FRUTO_NORMAL, madurez: 0.98, tallito: false, cara: cara({})};
		if (t < E.pum) {
			const u = prog(t, E.cae, E.pum);
			const tam = lerp(0.56, 1, u);
			const estira = 0.16 * suavePaso(0.1, 0.5, u);
			const pos = frutoEnCaida(t, E);
			const abajo = t >= E.pum - 0.5;
			// arriba cae de espaldas, mirando a la cámara; abajo ya va derechito al suelo
			const atras = abajo ? -0.16 : -0.9 * Math.atan2(ALTA[1] - 0.9 * u * u - pos[1], ALTA[2] - 0.55 * u - pos[2]);
			return {
				pos,
				rot: [atras + 0.08 * Math.sin(t * 17), (abajo ? -0.1 : 0.12) + 0.12 * Math.sin(t * 13), 0.2 * Math.sin(t * 21)],
				esc: [tam * (1 - estira * 0.5), tam * (1 + estira), tam * (1 - estira * 0.5)],
				...base,
				e: {...seco, cara: cara({parpado: [0, 0, 0], pupila: 0.45, sonrisa: -0.7, abre: Math.max(boca, 0.8), ancho: 1.1, cejas: -0.9, cejasAlto: 1.3, mira: [0, -0.3]})},
			};
		}
		const a = P1.a(0.3, 0.56, -0.5);
		const b = P1.a(0, 0.56, 0);
		const k = prog(t, E.pum + 0.09, E.rebote + 0.1);
		const ap = 0.34 * Math.exp(-(t - E.pum) * 9) * Math.cos((t - E.pum) * 22) + 0.16 * (t > E.rebote + 0.1 ? Math.exp(-(t - E.rebote - 0.1) * 9) * Math.cos((t - E.rebote - 0.1) * 24) : 0);
		const mareo = t < E.micoco - 0.25 ? 1 : 0;
		return {
			pos: [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 0.42 * 4 * k * (1 - k) - ap * 0.3, lerp(a[2], b[2], k)],
			rot: [0, 0.1 * Math.sin(t * 2), 0.6 * Math.sin(k * Math.PI) + amort(t, E.rebote + 0.1, 0.34, 1.9, 7.5)],
			esc: [1 + ap * 0.6, 1 - ap, 1 + ap * 0.6],
			...base,
			e: {
				...seco,
				cara: cara({
					mareo,
					parpado: mareo ? [0, 0, 0] : ojitos,
					mira: mirada(t, [[0, 0, 0], [E.micoco - 0.2, 0, 1], [E.micoco + 0.35, 0, 0.1]]),
					mira3: [0, 0],
					pupila: 0.9,
					sonrisa: -0.65,
					abre: Math.max(boca, 0.35 * mareo * (0.6 + 0.4 * Math.sin(t * 5))),
					cejas: -0.8,
					cejasAlto: 0.5,
				}),
			},
		};
	}
	// ---- el viaje en el mar ----
	if (t < E.ola2 + 0.12) {
		const q = E.flota - 0.06;
		if (t < q) return null;
		const agua = alturaMar(0, 0, t, MAR_OLAS);
		const sale = lerp(-1.5, 0, prog(t, q, q + 0.12)) + 0.95 * Math.exp(-(t - q) * 3) * Math.sin(Math.max(0, t - q - 0.04) * 9.5);
		const y = agua + 0.33 + sale;
		const px = (alturaMar(0.4, 0, t, MAR_OLAS) - alturaMar(-0.4, 0, t, MAR_OLAS)) / 0.8;
		const pz = (alturaMar(0, 0.4, t, MAR_OLAS) - alturaMar(0, -0.4, t, MAR_OLAS)) / 0.8;
		const k = easeInOutCubic(prog(t, E.viaje0 + 0.1, E.viaje1 + 0.2));
		const aburrido = prog(t, E.viaje1 - 0.2, E.viaje1 + 0.15);
		return {
			pos: [0, y, 0],
			rot: [-pz * 0.45 - 0.05, 0.12 * Math.sin(t * 0.9), px * 0.6 + amort(t, q, 0.35, 2, 8)],
			esc: [1, 1, 1],
			barba: k,
			barbaAgua: agua - y + 0.035,
			e: {
				...FRUTO_NORMAL,
				madurez: 1,
				tallito: false,
				cara: cara({
					parpado: [Math.max(ojitos[0], 0.46 * aburrido), Math.max(ojitos[1], 0.46 * aburrido), Math.max(ojitos[2], 0.4 * aburrido)],
					mira: mirada(t, [[0, 0, 0], [E.viaje0, -0.8, 0.2], [E.viaje0 + 0.5, 0.8, 0.1], [E.viaje0 + 1.0, 0, 0.3], [E.gaviota - 0.35, 0.7, 0.9], [E.gaviota + 0.1, 0, 1], [E.viaje1 - 0.05, 0, 0], [E.llegamos + 0.5, 0.75, 0]]),
					sonrisa: lerp(0.85, -0.12, aburrido),
					abre: Math.max(boca, 0.8 * meseta(t, q, q + 0.1, q + 0.35, q + 0.55)),
					cejas: -0.25 * aburrido,
					cejasAlto: 0.9 * meseta(t, q, q + 0.1, q + 0.6, q + 0.8),
				}),
			},
		};
	}
	// ---- la otra playa: lluvia, esponja, brote ----
	if (t < E.s8) {
		const k = easeOutCubic(prog(t, E.ola2 + 0.1, E.playa + 0.08));
		const x = P2.a(lerp(0.3, 0, k), 0.55, lerp(1.7, 0, k));
		const af = E.afeita;
		const tos = golpe(t, af - 0.14, 0.3);
		const toma = meseta(t, E.llueve + 0.22, E.llueve + 0.4, E.ojo - 0.12, E.ojo + 0.02);
		const cosq = meseta(t, E.asoma - 0.42, E.asoma - 0.25, E.asoma, E.asoma + 0.04);
		const brote = t < E.asoma ? 0 : 0.21 * easeOutElastic(prog(t, E.asoma, E.asoma + 0.5));
		return {
			pos: [x[0], x[1] + 0.12 * Math.sin(Math.PI * k), x[2]],
			rot: [-0.1 * prog(t, E.ojo - 0.2, E.ojo + 0.2) + 0.02 * cosq * Math.sin(t * 45), P2.az + 0.35 * Math.sin((t - af) * 34) * tos, lerp(1.3, 0.1, k) + amort(t, E.playa, 0.22, 4, 11)],
			esc: [1, 1 + 0.02 * Math.sin(t * 5), 1],
			barba: t < af ? 1 : 0,
			barbaAgua: -0.5,
			e: {
				...FRUTO_NORMAL,
				madurez: 1,
				tallito: false,
				brote,
				cara: cara({
					ojos: [1, 1, brote > 0.02 ? 0 : 1],
					parpado: [Math.max(ojitos[0], tos), Math.max(ojitos[1], tos), t > E.asoma - 0.45 ? 0.55 + 0.4 * Math.pow(Math.sin((t - E.asoma + 0.42) * 15), 2) * cosq : Math.max(ojitos[2], tos)],
					mira: mirada(t, [[0, 0, 0], [E.llueve + 0.05, 0, 1], [E.ojo - 0.05, 0, 0.2], [E.ojo + 0.12, 0, 1], [E.asoma - 0.5, 0, 0.7], [E.asoma + 0.02, 0, 1]]),
					mira3: mirada(t, [[0, 0, 0], [E.llueve + 0.05, 0, 1], [E.ojo, 0, 0], [E.suave, 0, -0.4], [E.suave + 0.35, 0, 0.5]]),
					pupila: 1 - 0.3 * prog(t, E.asoma, E.asoma + 0.05),
					sonrisa: t > E.asoma ? 0.1 : 0.9,
					abre: Math.max(boca, 0.85 * toma, 0.6 * prog(t, E.asoma, E.asoma + 0.06)),
					cejasAlto: 0.8 * toma + 0.7 * prog(t, E.ojo, E.ojo + 0.2),
					brilla3: 0.95 * meseta(t, E.ojo - 0.02, E.ojo + 0.12, E.asoma - 0.3, E.asoma - 0.1),
				}),
			},
		};
	}
	if (t < E.cierra2 + 0.24) {
		const corte = clamp(1 - prog(t, E.cierra2, E.cierra2 + 0.22));
		const lado = 0.34;
		const s = 0.07 + 0.3 * elastico(t, E.esponja - 0.12, 0.6) + 0.22 * easeInOutCubic(prog(t, E.toma - 0.05, E.come - 0.1)) + 0.33 * easeInOutCubic(prog(t, E.come, E.rico + 0.25));
		const masca = meseta(t, E.come + 0.02, E.come + 0.14, E.rico - 0.15, E.rico - 0.02);
		const sorbe = meseta(t, E.toma - 0.02, E.toma + 0.1, E.come - 0.12, E.come);
		const rico = meseta(t, E.rico + 0.06, E.rico + 0.14, E.rico + 0.95, E.rico + 1.02);
		return {
			pos: P2.a(0, 0.56, 0),
			rot: [0, P2.az, lado + 0.02 * Math.sin(t * 2) + 0.05 * masca * Math.sin(t * 25)],
			esc: [1, 1, 1],
			...base,
			e: {
				...FRUTO_NORMAL,
				madurez: 1,
				tallito: false,
				corte: suave(corte),
				agua: lerp(0.64, 0.07, easeInOutCubic(prog(t, E.toma, E.come + 0.35))),
				carne: 1,
				comida: 0.83 * easeInOutCubic(prog(t, E.come, E.rico + 0.3)),
				esponja: s,
				esponjaBoca: Math.max(boca, masca * (0.5 + 0.5 * Math.sin(t * 25)), sorbe * 0.32, 0.5 * golpe(t, E.esponja, 0.5)),
				esponjaFeliz: rico > 0.5 || (masca > 0.5 && t > E.come + 0.35) ? 1 : 0,
				tallo: lerp(0.12, 0.85, prog(t, E.s8, E.cierra2)),
				ladeo: lado,
				burbujas: 0.35 + 0.5 * sorbe,
				agitar: 0.12 + 0.7 * sorbe,
				cara: cara({
					mira: mirada(t, [[0, 0, 0.3], [E.s8 + 0.25, -0.35, -0.95], [E.rico + 0.3, 0, -0.95], [E.rico + 1.1, 0, 0]]),
					cejasAlto: 0.9 * golpe(t, E.esponja - 0.1, 1),
					feliz: t > E.rico + 0.75 && t < E.rico + 1.45 ? 1 : 0,
					brilla3: 0,
				}),
			},
		};
	}
	if (t < E.s11) {
		const f = E.fuerza;
		const r = E.rompe;
		const esf = suavePaso(f - 0.15, r - 0.05, t) * (t < r ? 1 : 0);
		const vib = esf * (0.035 * Math.sin(t * 50) + 0.025 * Math.sin(t * 37));
		const rajas = 0.34 * prog(t, E.raja1, E.raja1 + 0.12) + 0.33 * prog(t, E.raja2, E.raja2 + 0.12) + 0.33 * prog(t, r - 0.04, r + 0.08);
		const brote = 0.21 + 0.4 * elastico(t, r, 0.7) + 0.24 * easeInOutSine(prog(t, E.tarda - 0.1, E.dosmeses + 0.4)) + 0.15 * elastico(t, E.naci, 0.6);
		const n = E.naci;
		const fiesta = t < E.s10 ? salto(t, n, 0.36, 0.42) + salto(t, n + 0.46, 0.3, 0.22) + salto(t, E.yanaci - 0.28, 0.3, 0.25) + salto(t, E.yanaci + 0.04, 0.4, 0.5) : 0;
		const ap = 0.16 * golpe(t, r - 0.12, 0.14) - 0.2 * golpe(t, r + 0.01, 0.22) + 0.12 * golpe(t, n + 0.36, 0.12) + 0.13 * golpe(t, E.yanaci + 0.44, 0.13);
		const entierra = easeInOutCubic(prog(t, E.sube - 0.1, E.sube + 0.45));
		const despues = t >= r;
		const alegre = t > n ? 1 : 0;
		return {
			pos: P2.a(vib, 0.56 + fiesta - ap * 0.4 - 0.22 * entierra, 0.02),
			rot: [-0.1 * (1 - entierra) - 0.1 * entierra, P2.az + (alegre && t < E.s10 ? 0.5 * Math.sin((t - n) * 7.5) * (1 - prog(t, E.s10 - 0.3, E.s10)) : 0), lerp(0.1, 0, prog(t, r, r + 0.3)) + vib * 1.4 + 0.07 * Math.sin(t * 9) * alegre * (1 - entierra)],
			esc: [1 + ap * 0.6, 1 - ap, 1 + ap * 0.6],
			...base,
			e: {
				...FRUTO_NORMAL,
				madurez: 1,
				tallito: false,
				caliz: t < r,
				brote: brote * (1 - 0.999 * prog(t, E.sube + 0.42, E.sube + 0.78)),
				rajas,
				raices: easeOutCubic(prog(t, E.sube - 0.3, E.sube + 0.3)),
				cara: cara({
					ojos: [1, 1, 0],
					parpado: despues ? ojitos : [Math.max(0.62 * esf, ojitos[0]), Math.max(0.62 * esf, ojitos[1]), 1],
					mira: despues ? mirada(t, [[0, 0, 1], [r + 0.7, 0, 1], [E.tarda, 0, 0], [E.tarda + 0.4, 0, 1], [n - 0.05, 0, 0], [E.sube, 0, 1]]) : mirada(t, [[0, 0, 0], [f - 0.35, 0, 1], [E.raja1 - 0.02, 0, -0.45]]),
					pupila: despues ? 1 : 1 - 0.35 * esf,
					sonrisa: despues ? 0.95 : -0.35 * esf + 0.3 * (1 - esf),
					abre: Math.max(boca, 0.3 * esf, 0.85 * meseta(t, r, r + 0.05, r + 0.45, r + 0.7), alegre && t < E.s10 ? 0.35 : 0, 0.4 * meseta(t, E.sube, E.sube + 0.1, E.arriba, E.hola)),
					cejas: 0.8 * esf * (despues ? 0 : 1),
					cejasAlto: despues ? 0.9 * meseta(t, r, r + 0.05, r + 0.6, r + 0.9) + 0.5 * alegre : -0.4 * esf,
					feliz: alegre && boca > 0.12 && t < E.s10 ? 1 : 0,
				}),
			},
		};
	}
	return null;
}

// ------------------------------------------------------------------ cielo, luz y mar de cada momento
export type Clima = {amb: Ambiente; centro: V3; conIsla: boolean; olas: number; sombraRadio: number; ola: number; deriva: number; lluvia: number};

/** fase del día: 0 media mañana, 0.38 atardecer, 0.5–0.85 noche, 0.92 amanecer */
function horaDe(f: number, dir: (p: number, noche: boolean) => V3): Ambiente {
	const p = ((f % 1) + 1) % 1;
	const pasos: [number, Hora][] = [[0, 'dia'], [0.26, 'dia'], [0.4, 'tarde'], [0.52, 'noche'], [0.8, 'noche'], [0.92, 'manana'], [1, 'dia']];
	let i = 0;
	while (i < pasos.length - 2 && p >= pasos[i + 1][0]) i++;
	const noche = p > 0.47 && p < 0.86;
	const k = prog(p, pasos[i][0], pasos[i + 1][0]);
	const u = noche ? (p - 0.47) / 0.39 : p >= 0.86 ? ((p - 0.86) / 0.14) * 0.3 : 0.3 + (p / 0.47) * 0.7;
	const a = mezclarHoras(pasos[i][1], pasos[i + 1][1], k, dir(u, noche));
	a.arcoiris = 0;
	return a;
}

export function climaEn(t: number, E: Ev): Clima {
	const c: Clima = {amb: null as unknown as Ambiente, centro: [0, 1, 1], conIsla: true, olas: 0.12, sombraRadio: 4, ola: 0, deriva: 0, lluvia: 0};
	if (t < E.ola1 + 0.12) {
		const k = prog(t, E.crece1, E.cierra1);
		const arriba = t > E.s2 + 0.35 && t < E.cae + 0.5;
		c.amb = mezclarHoras('dia', 'tarde', 0.34 * prog(t, E.madura0, E.maduro) * (1 - prog(t, E.pum, E.pum + 0.6)), [lerp(-0.55, 0.45, k * (1 - prog(t, E.cierra1, E.maduro))), 0.8, 0.72]);
		c.centro = arriba ? [GANCHO[0], GANCHO[1] - 0.3, GANCHO[2]] : P1.a(0, 0.6, 0);
		c.sombraRadio = arriba ? 2.6 : 3.6;
		c.deriva = 40 * k;
	} else if (t < E.ola2 + 0.12) {
		const f = faseViaje(t, E);
		c.amb = horaDe(f, (u, n) => (n ? [lerp(-0.7, 0.7, u), 0.55 + 0.35 * Math.sin(u * Math.PI), 0.35] : [lerp(-0.85, 0.85, u), 0.12 + 0.85 * Math.sin(Math.min(1, u) * Math.PI * 0.94), lerp(0.7, -0.25, suavePaso(0.55, 1, u))]));
		c.centro = [0, 0.3, 0];
		c.conIsla = false;
		c.olas = MAR_OLAS;
		c.sombraRadio = 2.8;
		c.deriva = f * 70;
	} else if (t < E.s11) {
		const ll = suavePaso(E.llueve - 0.15, E.llueve + 0.25, t) * (t < E.s8 ? 1 : 0);
		const dir = (d: V3) => aMundo(P2.az, d);
		if (t < E.s8) c.amb = mezclarHoras('dia', 'lluvia', ll, dir([-0.5, 0.8, 0.7]));
		else if (t < E.tarda - 0.15) c.amb = mezclarHoras('manana', 'dia', prog(t, E.cierra2 - 0.6, E.cierra2 + 0.4), dir([-0.5, 0.8, 0.75]));
		else {
			// dos meses: los días pasan volando
			const f = 2 * easeInOutSine(prog(t, E.tarda - 0.15, E.dosmeses + 0.5));
			c.amb = horaDe(f, (u) => dir([lerp(-1.036, 0.75, u), 0.8, 0.75]));
			if (t > E.s10) c.amb = mezclarHoras('dia', 'manana', prog(t, E.sube, E.arriba), dir([lerp(-0.5, 0.35, prog(t, E.sube, E.arriba)), 0.8, 0.75]));
			c.amb.arcoiris = t > E.s10 ? 0.85 * prog(t, E.sube + 0.5, E.arriba) : 0;
		}
		c.amb.arcoDir = aMundo(P2.az, [-0.12, t > E.s10 ? 0.02 : -0.16, -1]);
		if (t >= E.s8 && t < E.s10) c.amb.arcoiris = 0.9 * (1 - prog(t, E.cierra2 + 0.6, E.cierra2 + 1.4)) * (t < E.tarda ? 1 : 0);
		const alto = t > E.sube + 0.5;
		c.centro = alto ? [ATRAS_P2[0], ATRAS_P2[1] + 3.4, ATRAS_P2[2]] : P2.a(0, 0.6, 0);
		c.sombraRadio = alto ? 5.6 : 3;
		c.lluvia = ll;
		c.ola = 1.2 * (1 - easeOutCubic(prog(t, E.ola2, E.playa + 0.7)));
		c.deriva = 60 * prog(t, E.tarda, E.dosmeses + 0.4) + 80 * prog(t, E.sube, E.arriba + 0.6);
	} else {
		c.amb = mezclarHoras('dia', 'dia', 0, [-0.55, 0.8, 0.72]);
		c.centro = P1.a(0, 0.6, 0);
		c.sombraRadio = 3.6;
	}
	return c;
}

// ------------------------------------------------------------------ todo junto
export function crearObra() {
	const lugar = crearLugar();
	const palmera = crearPalmera();
	const nuez = crearNuez();
	const fruto = crearFruto();
	const coquitos = ['#6FC23F', '#5DB23A', '#84CE4C'].map(crearCoquito);
	const cg = new THREE.CatmullRomCurve3([new THREE.Vector3(COPA[0], BASE[1] + COPA[1] + 0.05, COPA[2] + 0.1), new THREE.Vector3(COPA[0] - 0.03, BASE[1] + COPA[1] + 0.02, COPA[2] + 0.55), new THREE.Vector3(GANCHO[0], GANCHO[1] + 0.22, GANCHO[2] - 0.05), new THREE.Vector3(...GANCHO)]);
	const pedunculo = malla(new THREE.TubeGeometry(cg, 18, 0.028, 7), lam('#B9B35A'));
	const extra = crearArtificios();
	const raiz = grupo(lugar.raiz, palmera.raiz, nuez.raiz, fruto.raiz, pedunculo, extra.raiz, ...coquitos.map((c) => c.raiz));
	nuez.raiz.rotation.order = fruto.raiz.rotation.order = 'YXZ';
	coquitos.forEach((c) => (c.raiz.rotation.order = 'YXZ'));
	const poner = (o: THREE.Object3D, c: Cuerpo) => {
		o.position.set(...c.pos);
		o.rotation.set(...c.rot);
		o.scale.set(...c.esc);
	};
	return {
		raiz,
		niebla: lugar.niebla,
		actualizar(t: number, E: Ev, T: Tiempos, cam: THREE.PerspectiveCamera, lisa: THREE.PerspectiveCamera) {
			const clima = climaEn(t, E);
			// al final el reloj del paisaje sigue de largo hasta el segundo 0: así el video da la vuelta sin brincar
			const tp = t > E.s11 ? t - E.fin : t;
			lugar.actualizar(tp, clima);
			lugar.islas.visible = clima.conIsla;
			// ---- palmera ----
			const nueva = t > E.ola2 && t < E.s11;
			const enMar = !clima.conIsla;
			pedunculo.visible = !nueva && !enMar && t > E.s2 && t < E.ola1 + 0.2;
			if (nueva) {
				// sale del mismo brote: el pie empieza adentro del coco y, ya alta, queda atrás de él
				const g = t < E.sube - 0.06 ? 0 : lerp(0.17 * easeOutCubic(prog(t, E.sube - 0.06, E.sube + 0.3)), 1, easeInOutCubic(prog(t, E.sube, E.arriba + 0.12))) + amort(t, E.arriba + 0.1, 0.03, 4, 12);
				const pie = easeInOutSine(prog(t, E.sube + 0.3, E.sube + 0.95));
				palmera.raiz.position.set(lerp(OJO_P2[0], ATRAS_P2[0], pie), lerp(OJO_P2[1], ATRAS_P2[1], pie), lerp(OJO_P2[2], ATRAS_P2[2], pie));
				palmera.raiz.rotation.y = P2.az;
				palmera.actualizar(t, {g, flores: 0, cocos: 0, viento: 1 + 2.2 * meseta(t, E.sube, E.sube + 0.3, E.arriba, E.arriba + 0.5), claro: true});
			} else {
				palmera.raiz.position.set(...BASE);
				palmera.raiz.rotation.y = 0;
				const enFlor = t < E.pum || t > E.s11;
				palmera.actualizar(tp, {
					g: enMar ? 0 : 1,
					flores: enFlor ? lerp(1.12, 0.45, easeInOutCubic(prog(t, E.crece1, E.crece3 + 0.2))) : 0.45,
					cocos: 1,
					ramoPos: [COPA[0] - 0.1, COPA[1] - 0.3, COPA[2] + 0.66],
					viento: 1 + 3 * golpe(t, E.truena, 0.7),
					claro: true,
				});
				palmera.botones.forEach((b) => (b.visible = true));
			}
			// ---- coco café y fruto ----
			const n = nuezEn(t, E, T);
			nuez.raiz.visible = !!n;
			if (n) {
				poner(nuez.raiz, n);
				nuez.actualizar(n.cara, t);
			}
			const f = frutoEn(t, E, T);
			fruto.raiz.visible = !!f;
			if (f) {
				poner(fruto.raiz, f);
				fruto.actualizar(f.e, t);
			}
			// ---- los hijos ----
			coquitos.forEach((c, i) => {
				const s = t > E.arriba - 0.05 && t < E.s11 ? easeOutElastic(prog(t, E.mas - 0.05 + i * 0.13, E.mas + 0.55 + i * 0.13)) : 0;
				c.raiz.visible = s > 0.001;
				if (!c.raiz.visible) return;
				const q = COQUITOS[i];
				const m = coquitoEn(i, t);
				const b = Math.max(enCuadro(T.bocaC, t - i * 0.02), 0);
				c.raiz.position.set(m[0], m[1] - 0.6 * q.s * (s - 1) + 0.12 * golpe(t, E.hola + i * 0.05, 0.3), m[2]);
				c.raiz.rotation.set(0.05, P2.az + q.g, 0.1 * Math.sin(t * 3 + i * 2) + 0.2 * Math.sin(t * 17 + i) * meseta(t, E.hola, E.hola + 0.08, E.hola + 0.45, E.hola + 0.6));
				c.raiz.scale.setScalar(q.s * s);
				c.actualizar({...CARA_NORMAL, parpado: [parpadea(t, i), parpadea(t, i), parpadea(t, i + 1)], mira: mirada(t, [[0, 0, 0], [E.cocos, (i - 1) * -0.7, 0.2], [E.hola - 0.12, 0, 0]]), abre: b, sonrisa: 0.95, cejasAlto: 0.7 * golpe(t, E.hola - 0.05, 0.6)}, t);
			});
			extra.actualizar(t, E, {f, n, clima, cam, lisa});
		},
	};
}

const COQUITOS = [
	{x: -0.62, y: -0.62, z: 1.0, s: 0.5, g: 0.16},
	{x: 0.05, y: -0.98, z: 1.2, s: 0.56, g: 0},
	{x: 0.67, y: -0.58, z: 0.95, s: 0.48, g: -0.18},
];
/** de qué tamaño es cada coquito */
export const tamCoquito = (i: number) => COQUITOS[i].s;
/** dónde cuelga cada coquito de la palmera nueva */
export function coquitoEn(i: number, t: number): V3 {
	const q = COQUITOS[i];
	const l: V3 = [COPA[0] + q.x + 0.03 * Math.sin(t * 1.3 + i), COPA[1] + q.y, COPA[2] + q.z];
	const w = aMundo(P2.az, l);
	return [ATRAS_P2[0] + w[0], ATRAS_P2[1] + w[1], ATRAS_P2[2] + w[2]];
}
