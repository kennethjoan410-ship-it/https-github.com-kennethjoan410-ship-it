import {golpe, paso, resorte, tiembla} from '../cine/actua';
import {ALTA} from '../cine/letras';
import {clamp, lerp, ruta, type X} from '../cine/pincel';
import type {Cartel, Escena} from '../plato/plato';
import {aPantalla, mas, rayo, type V3, vista, type Vista} from '../plato/vista';
import {actor, actua, calca, ejes, vivo} from './actor';
import {acelera, type Cuadro, lleva, pulso, type Tiempos, viaja} from './base';
import {anuncios, aro, CIAN, limpio, mensaje, paquetes, polvo, rayas, ROSA, vidrio, vozTel} from './mundo';
import {dedos, type PoseW} from './wilfi';

/* Parte 1: colgado de la orilla de la pantalla. Parte 2: la caída. Y el final, que se une con el principio. */

export const NOCHE: Escena['niebla'] = {abajo: [0.15, 0.055, 0.33], arriba: [0.012, 0.016, 0.06], densidad: 0.0042, base: 0, alto: 26, tope: 0.93};
export const BOC = (o: Partial<NonNullable<Escena['bocina']>> = {}) => ({c: [0, 30] as [number, number], r: 9.2, empuje: 0, onda: 0.02, ondas: 14, fase: 0, anillo: 0.4, color: [0.1, 0.8, 1.4] as [number, number, number], ...o});
export const LUZ_NOCHE = {tinta: '#8f7cf0', k: 0.24, izq: '#46d8ff', der: '#ff4fb8', orillas: 0.62};

const ZB = 60;
const MANO = 0.24; // de la mitad a cada mano, en metros
export const PISO: V3 = [0, 0.16, ZB - 1.52]; // donde estarían los pies si se parara
const H = -150; // altura de las muñecas en el dibujo

type Ks = [number, PoseW][];
type Suelta = [number, number, number, number];
/** los dedos se dibujan aparte porque van por delante de la barra; quedan justo arriba de cada muñeca aunque la cámara se mueva */
function manos(v: Vista, munecas: [V3, V3], sueltaI: Suelta | null, sueltaD: Suelta | null, aprieta: number, sube = 0) {
	const y = -0.085;
	const p: V3 = [0, y, ZB + 0.06 + sube];
	const en = munecas.map((m) => {
		const [sx, sy] = aPantalla(v, m);
		const r = rayo(v, sx, sy);
		return v.de[0] + (r[0] * (y - v.de[1])) / r[1];
	});
	return calca('dedos', v, p, ejes(v, p, 0.35), [-44, -14, 44, 16], (x) => {
		for (const [l, s, cx] of [[-1, sueltaI, en[0]], [1, sueltaD, en[1]]] as const) {
			if (!s || s.every((q) => q >= 1)) continue;
			x.save();
			x.translate(cx * 100, 0);
			dedos(x, l, s, aprieta, 1.12);
			x.restore();
		}
	}, {hondo: 0.05});
}
/** las dos manos agarradas, para el final */
export function manosDe(v: Vista, p: V3, ej: {u: V3; v: V3}, llega: number, soloIzq = false) {
	const m = (l: 1 | -1): V3 => mas(mas(p, ej.u, l * MANO), ej.v, -(H / 100) + 0.02);
	const s = 1 - clamp(llega);
	return manos(v, [m(-1), m(1)], [s, s, s, s], soloIzq ? null : [s, s, s, s], 0.6);
}
let calcomania: HTMLCanvasElement | null = null;
/** calcomanía de seguridad pegada en la orilla */
export function aviso(): Cartel {
	if (!calcomania) {
		calcomania = document.createElement('canvas');
		calcomania.width = 900;
		calcomania.height = 380;
		const x = calcomania.getContext('2d')!;
		x.fillStyle = '#ffc928';
		x.fill(ruta([[8, 8, 0.86], [892, 8, 0.86], [892, 300, 0.7], [820, 372, 0.7], [8, 372, 0.86]]));
		x.save();
		x.clip(ruta([[8, 8, 1], [892, 8, 1], [892, 66, 1], [8, 66, 1]]));
		x.fillStyle = '#1b1430';
		for (let i = -2; i < 18; i++) x.fill(ruta([[i * 60, 70, 1], [i * 60 + 30, 70, 1], [i * 60 + 88, 0, 1], [i * 60 + 58, 0, 1]]));
		x.restore();
		x.fillStyle = '#1b1430';
		x.textAlign = 'center';
		x.textBaseline = 'alphabetic';
		x.font = `400 128px ${ALTA}`;
		x.fillText('EN CASO DE CAÍDA:', 448, 194);
		x.font = `400 172px ${ALTA}`;
		x.fillText('GRITE', 448, 346);
		// esquina despegada
		x.fillStyle = '#fff1b4';
		x.fill(ruta([[892, 300, 1], [820, 372, 1], [812, 292, 0.8]]));
	}
	return {c: calcomania, p: [0.012, -0.079, ZB - 0.004], a: [1, 0, 0.02], b: [0, 0, 1], caja: [-0.1, -0.042, 0.2, 0.084], brilla: 0.62, fijo: true};
}

export const cuelga: PoseW = {manoI: [-MANO * 100, H], manoD: [MANO * 100, H], formaI: 'ninguna', formaD: 'ninguna', encoge: 7, cuello: [0, 5], pieI: [-9, 1, 0.45], pieD: [11, -3, -0.4], sudor: 0.8, senal: 0.67};
/** así empieza y así termina el video: es la misma pose para que dé la vuelta */
export const INICIO: PoseW = {...cuelga, labios: 'grito', ojos: 1.2, pupila: 0.6, ceja: [2.6, -0.9], cabeza: 0.02, antena: '#ff5a6a', senal: 0.34};
export const CAM0: [V3, V3, number, number] = [[0.1, -1.0, 59.81], [0.075, 0.6, 59.2], 73, 0.035];

export function orilla(t: number, T: Tiempos, D: any): Cuadro {
	const [tL2, tAb, tCi, tM, tEx, tNc, tG] = [T.ini('colgado'), T.pal('colgado', 'mira'), T.pal('colgado', 'esa'), T.ini('mensaje'), T.ini('ex'), T.pal('ex', 'no'), T.ini('grito')];
	const nos = T.pals('ex', 'no').slice(1).map((p) => p.inicio); // los cuatro «no»
	const tMac = nos[0] - 0.14;
	const tVe = nos[Math.min(3, nos.length - 1)] + 0.12;
	const macro = t >= tMac && t < tVe;
	const vib = Math.max(golpe(t, tM - 0.3, 0.3) * (t < tM + 0.35 ? 1 : 0), t > tNc - 0.05 && t < tG ? 0.8 + 0.2 * Math.sin(t * 9) : 0, t > tEx - 0.28 && t < tEx + 0.1 ? 0.7 : 0);
	const zum = vib * Math.sin(t * 150) * 0.011;
	// ---- cámara
	let ojo = macro
		? viaja(t, [[tMac, [0.085, -0.66, 60.0], [0.085, 0, 59.885], 53, 0.03], [tVe, [0.115, -0.56, 60.0], [0.105, 0, 59.895], 50, -0.05]])
		: viaja(t, [
			[0, ...CAM0],
			[tL2 - 0.1, [-0.02, -1.05, 59.83], [0.02, 0.6, 59.2], 72, -0.02],
			[tAb - 0.1, [-0.28, -1.3, 59.92], [0, 0.6, 58.86], 74, -0.03],
			[tCi - 0.1, [0.1, -1.7, 60.04], [0, 2.4, 57.0], 84, 0],
			[tCi + 0.75, [0.45, -2.25, 60.2], [0, 6.2, 50.6], 98, 0.05],
			[tM - 0.35, [0.62, -2.4, 60.22], [0, 6.4, 50.4], 96, 0.06],
			[tM + 0.15, [0.06, -1.06, 59.86], [0, 0.6, 58.98], 72, 0],
			[tNc + 0.35, [-0.04, -0.94, 59.84], [0, 0.6, 59.02], 70, -0.03],
			[tMac, [-0.04, -0.9, 59.84], [0, 0.6, 59.04], 68, -0.03],
			[tVe, [0.02, -1.0, 59.9], [0, 0.6, 59.1], 74, 0.05],
			[tG + 0.4, [0.04, -1.02, 60.0], [0, 0.7, 58.85], 80, 0.05],
		]);
	ojo = pulso(ojo, t, macro ? 0.5 : 1, [[0.07, 0.06], [T.pal('desliza', 'caigo'), 0.03], ...(macro ? nos.map((n) => [n, 0.012] as [number, number]) : []), [tG - 0.02, 0.05]]);
	ojo = {...ojo, de: [ojo.de[0] + zum, ojo.de[1], ojo.de[2] + zum * 0.4], a: [ojo.a[0] + zum, ojo.a[1], ojo.a[2]]};
	const v = vista(ojo, 1080, 1920);
	// ---- actuación
	const tD2 = T.pal('desliza', 'si');
	const tCae = T.pal('desliza', 'caigo');
	const palma: PoseW = {...cuelga, manoD: [35, -113], formaD: 'palma', frenteD: true, kManos: 1.34, giroD: 0.06, codoD: [46, -84]};
	// en el acercamiento el cuerpo se jala para arriba, a ver qué hacen sus dedos
	const alza = macro ? 0.3 : 0;
	const corre = macro ? 0.075 : 0;
	const ks: Ks = macro
		? [
			[tMac - 1, {...cuelga, manoI: [-MANO * 100 - corre * 100, H + alza * 100], manoD: [MANO * 100 - corre * 100, H + alza * 100], encoge: 2, labios: 'mueca', ojos: 1.2, pupila: 0.6, ceja: [2.4, -0.9], cabeza: 0.05, mira: [0.6, -0.7], antena: '#ff5a6a', senal: 0.34}],
			...nos.map((n, i): [number, PoseW] => [n - 0.02, {...cuelga, manoI: [-MANO * 100 - corre * 100, H + alza * 100], manoD: [MANO * 100 - corre * 100, H + alza * 100], encoge: 2, labios: 'grito', ojos: 1.2 + 0.06 * i, pupila: 0.6 - 0.05 * i, ceja: [2.4 + 0.3 * i, -0.9], cabeza: i % 2 ? -0.05 : 0.09, mira: [0.62 + 0.1 * i, -0.72], antena: '#ff5a6a', senal: 0.34}]),
		]
		: [
			[-1, INICIO],
			[-0.015, {...palma, labios: 'grito', ojos: 1.22, pupila: 0.6, ceja: [2.6, -0.9], kCabeza: 1.05, cabeza: -0.09, antena: '#ff5a6a', senal: 0.34}],
			[tD2 - 0.05, {...palma, manoD: [37, -110], labios: 'grito', ojos: 1.1, pupila: 0.7, ceja: [2, -1], kCabeza: 1.04, cabeza: -0.15, mira: [0.1, 0.1], antena: '#ff5a6a', senal: 0.34}],
			[T.pal('desliza', 'deslizas') + 0.02, {...palma, manoD: [36, -112], labios: 'grito', ojos: 1.3, pupila: 0.5, ceja: [3, -1], kCabeza: 1.04, cabeza: 0.1, mira: [0.15, 1], antena: '#ff5a6a', senal: 0.34, pieI: [-15, 8, 0.8], pieD: [16, 5, -0.8], encoge: 9}],
			[tCae - 0.04, {...cuelga, labios: 'grito', ojos: 1.22, pupila: 0.5, ceja: [3, -1], cabeza: 0.08, mira: [0, 0.8], antena: '#ff5a6a', senal: 0.34, pieI: [-16, -3, 0.7], pieD: [17, -9, -0.8]}],
			[tL2 - 0.05, {...cuelga, labios: 'habla', animo: 0, ojos: 1.02, pupila: 0.9, ceja: [1.4, -0.6], cabeza: -0.07, mira: [0, 0]}],
			[tAb - 0.08, {...cuelga, labios: 'habla', animo: -0.2, ojos: 0.92, pupila: 0.9, ceja: [0.6, -0.8], cabeza: 0.14, cuello: [2, 7], mira: [0.35, 1], pieI: [-13, -4, 0.7], pieD: [9, 1, -0.3]}],
			[tCi - 0.1, {...cuelga, labios: 'habla', animo: 0.6, ojos: 1.2, pupila: 0.62, ceja: [2.6, -0.4], cabeza: -0.05, mira: [0.1, 0.9], pieI: [-8, 2, 0.4], pieD: [15, -7, -0.7]}],
			[tM - 0.28, {...cuelga, labios: 'mueca', ojos: 1.15, pupila: 0.6, ceja: [2.4, -0.8], cabeza: 0, mira: [0, -0.9], antena: '#ff5a6a', senal: 0.34}],
			[tEx - 0.06, {...cuelga, labios: 'habla', animo: 0.3, ojos: 0.82, pupila: 1, ceja: [1.6, 0.9], cabeza: 0.16, mira: [0, 0], antena: '#ff5a6a', senal: 0.67}],
			[tNc - 0.06, {...cuelga, labios: 'grito', ojos: 1.2, pupila: 0.55, ceja: [2.6, -1], cabeza: -0.08, mira: [0, 0.1], antena: '#ff5a6a', senal: 0.34, pieI: [-17, -4, 0.8], pieD: [16, -9, -0.9]}],
			[tVe - 0.1, {...cuelga, manoD: [40, -118], formaD: 'abierta', frenteD: true, labios: 'mueca', ojos: 1.28, pupila: 0.42, ceja: [3.2, -1], cabeza: -0.16, tronco: 0.06, mira: [-0.5, -0.9], antena: '#ff5a6a', senal: 0.34, pieI: [-18, -5, 0.9], pieD: [18, -10, -1]}],
			[tG - 0.03, {...cuelga, manoI: [-38, -138], manoD: [38, -136], formaI: 'abierta', formaD: 'abierta', labios: 'grito', ojos: 1.35, pupila: 0.42, ceja: [3.4, -1], mira: [0, 0], antena: '#ff5a6a', senal: 0, kManos: 1.3}],
		];
	let q = vivo(actua(t, ks), t, {semilla: 5, parpadea: !macro && t > tCae + 0.2 && t < tNc - 0.2});
	// patalea todo el tiempo
	const pat = Math.sin(t * 7.4) * (t > tNc ? 1.6 : 1);
	q = {...q, abre: T.boca('W', t), pieI: [q.pieI![0] + pat * 2.2, q.pieI![1] + pat * 2.6, q.pieI![2] + pat * 0.12], pieD: [q.pieD![0] + pat * 2.0, q.pieD![1] - pat * 3.0, q.pieD![2] + pat * 0.14], cadera: [pat * 0.8 + tiembla(t, 2, 9), 0], pelo: [(q.pelo?.[0] ?? 0) + zum * 260, (q.pelo?.[1] ?? 0)], cordon: [(q.cordon?.[0] ?? 0) - pat * 0.6, 0]};
	const cae = t > tG ? 4.6 * (t - tG) ** 2 + 0.5 * (t - tG) : 0;
	const p: V3 = [PISO[0] + corre + zum, PISO[1], PISO[2] + alza - cae];
	const ej = ejes(v, p, macro ? 0.3 : 0.55);
	const w = actor('w1', v, q, p, ej, {...LUZ_NOCHE, arriba: '#bfe4ff', kArriba: 0.3, abajo: '#5a2ad0', kAbajo: 0.3}, {hondo: 0.03, ...(macro ? {caja: [-52, -172, 52, -52] as [number, number, number, number]} : {})});
	const muneca = (l: 1 | -1): V3 => mas(mas(p, ej.u, l * MANO - corre), ej.v, -(H / 100) - alza + 0.02);
	// ---- los dedos se van soltando, uno por cada «no»
	const su = (n: number) => (nos[n] === undefined ? 0 : paso(t, nos[n] - 0.01, nos[n] + 0.08));
	const palmaAfuera = t < tCae - 0.02;
	const sI: Suelta = [paso(t, tG - 0.12, tG - 0.02), paso(t, tG - 0.3, tG - 0.2), paso(t, tG - 0.22, tG - 0.12), paso(t, tG - 0.42, tG - 0.32)];
	const sD: Suelta = [su(3), su(2), su(1), su(0)];
	const cartas = [w];
	if (t < tG + 0.02) cartas.push(manos(v, [muneca(-1), muneca(1)], sI, palmaAfuera && t > 0.02 ? null : sD, clamp(0.55 + vib * 0.6), zum * 0.4));
	const pr = lleva(t, tCi - 0.15, tCi + 1.5);
	const e: Escena = {
		ojo, t, grupos: ['ciudad', 'borde'], niebla: NOCHE, reflejo: [0, -1, 59.6], cartas, bocina: BOC({fase: t * 4, anillo: (t * 0.5) % 1}),
		enciende: {c: [0, 30], r: lerp(34, 300, acelera(pr, 1.7)), ancho: lerp(34, 60, pr), minimo: 0.2, frente: pr > 0 && pr < 1 ? 2.2 : 0},
		foco: [macro ? 0.58 : Math.hypot(ojo.de[1] - 0.16, 1), 0.34], expone: 1.12, brillo: 1.0, tono: [1.1, 1.05, 0.004, 0.42],
		lucecitas: [...paquetes(t, v, D.pistas, 130, 0.6 + pr), ...polvo(t, v, 80, 3, 0.007, macro ? 0 : 0.8)], carteles: [...anuncios(t), aviso()],
	};
	const [px, py] = aPantalla(v, [0, 0.1, 59.4]);
	const [hx, hy] = aPantalla(v, mas(mas(p, ej.u, 0.37), ej.v, 1.2));
	const pega = 0.07;
	return {e, abre: 0.02, sobre: (x) => {
		vidrio(x, t, {fuerza: macro ? 0 : 1, vaho: [px, py + 70, macro ? 0 : clamp(0.25 + 0.75 * T.boca('W', t)) * (t < tAb ? 1 : 0) * (0.7 + 0.3 * Math.sin(t * 5))], huella: [hx, hy, 1.5, t > tCae && t < tCi ? clamp(1 - (t - tCae) / 2.4) : 0], golpes: [[pega, hx, hy], [tD2, hx, hy]]});
		mensaje(x, t, tM - 0.3, tMac + 0.02, zum * 1500);
		vozTel(x, t, T, 306, t > tM - 0.05 && t < T.fin('mensaje') + 0.12, {px: 906, k: 0.46, claro: true});
		if (macro) nos.forEach((n, i) => grita(x, t, n, nos[i + 1] ?? tVe, 'NO', [800, 420, 700, 540][i % 4], [250, 230, 300, 270][i % 4], 190 + i * 52, [0.1, -0.12, 0.07, -0.05][i % 4]));
	}};
}

/** palabra gritada: sale de golpe, grande, y se va */
export function grita(x: X, t: number, a: number, b: number, s: string, px: number, py: number, tam: number, giro: number, col = '#ffd23f') {
	if (t < a - 0.02 || t >= b - 0.02) return;
	limpio(x);
	const k = resorte(t - a + 0.02, 3, 12);
	x.translate(px + 6 * tiembla(t, 30, 3), py + 6 * tiembla(t, 30, 4));
	x.rotate(giro);
	x.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.font = `400 ${tam}px ${ALTA}`;
	x.lineJoin = 'round';
	x.strokeStyle = '#120a34';
	x.lineWidth = tam * 0.17;
	x.shadowColor = 'rgba(2,0,20,.7)';
	x.shadowBlur = 30;
	x.strokeText(s, 0, 0);
	x.shadowColor = 'transparent';
	x.fillStyle = col;
	x.fillText(s, 0, 0);
	limpio(x);
}
/** por dónde va cayendo: de la orilla a la bocina */
export function caidaEn(u: number): V3 {
	const k = clamp(u);
	return [Math.sin(k * 5) * 0.6 * (1 - k), 0.2 + 29.2 * k ** 1.25, lerp(58.4, 2.6, k ** 1.55)];
}
export function caida(t: number, T: Tiempos, D: any, tA: number, tB: number): Cuadro {
	const u = clamp((t - tA) / (tB - tA));
	const p = caidaEn(u);
	const baja = lleva(u, 0.02, 0.4);
	const lejos = lerp(1.35, 1.75, lleva(u, 0.5, 1));
	const cam: V3 = [p[0] + 0.12 + 0.35 * Math.sin(u * 6), p[1] - lerp(0.95, 0.72, baja) * lejos * 0.62, p[2] + lerp(0.95, 1.0, baja) * lejos];
	let ojo = {de: cam, a: [p[0] + 0.05, p[1] + lerp(0.05, 0.12, baja), p[2] + 0.02] as V3, fov: lerp(84, 92, baja), giro: 0.36 * Math.sin(u * 7) * (1 - u * 0.5)};
	ojo = pulso(ojo, t, 1.4, [[tA, 0.05]]) as typeof ojo;
	const v = vista(ojo, 1080, 1920);
	const a = t * 13;
	const q = vivo({
		labios: 'grito', abre: clamp(0.72 + 0.4 * T.boca('W', t)), ojos: 1.35, pupila: 0.42, ceja: [3.4, -1], sudor: 1, senal: 0, antena: '#ff5a6a', kManos: 1.7, kPies: 0.72, kCabeza: 1.12, encoge: 5,
		manoI: [-37 + 6 * Math.sin(a), -123 + 8 * Math.cos(a)], manoD: [38 + 6 * Math.sin(a + 1.3), -121 - 8 * Math.cos(a + 0.6)], formaI: 'abierta', formaD: 'abierta', frenteI: true, frenteD: true,
		pieI: [-14 + 6 * Math.sin(a * 0.8), -8 + 5 * Math.cos(a * 0.8), 0.6], pieD: [15 + 6 * Math.sin(a * 0.8 + 2), -11 + 5 * Math.cos(a * 0.8 + 2), -0.7], pelo: [tiembla(t, 12, 3) * 2.5, -9 + tiembla(t, 14, 4) * 2], cordon: [tiembla(t, 10, 8) * 3, -13],
	}, t, {parpadea: false});
	const giro = 0.3 * Math.sin(u * 8.5);
	const ej = ejes(v, p, 0.95, giro);
	const base: V3 = mas(p, ej.v, -0.78);
	const w = actor('w2', v, q, base, ej, {...LUZ_NOCHE, abajo: '#1fb6ff', kAbajo: 0.2 + 0.4 * u}, {hondo: 0.6});
	// aros de luz por los que va pasando
	const aros = [0.26, 0.5, 0.72].flatMap((k, i) => {
		const c = caidaEn(k);
		const n = caidaEn(k + 0.02);
		const pas = u > k ? Math.exp(-(u - k) * 16) : 0;
		return aro([c[0], c[1], c[2] - 0.4], [n[0] - c[0], n[1] - c[1], n[2] - c[2]], 3.6 + pas * 3, 0.05, i % 2 ? ROSA : CIAN, 2.0 * (1 - 0.6 * pas), 72);
	});
	const e: Escena = {
		ojo, t, grupos: ['ciudad', 'borde'], niebla: NOCHE, reflejo: [0, 26, 8], cartas: [w], bocina: BOC({fase: t * 4, anillo: (t * 0.8) % 1, color: ([0.1, 0.8, 1.4] as V3).map((k) => k * clamp(1.15 - u / 0.5)) as V3}),
		foco: [lejos, 0.1], expone: 1.02, brillo: 0.9, tono: [1.06, 1.06, 0, 0.45], croma: 0.002 + 0.004 * u, zum: 0.05 * u,
		lucecitas: [...paquetes(t, v, D.pistas, 120, 1.3), ...rayas(t, v, [0, 0.5, -1], 90, 70, 5, [0.55, 0.8, 1], 1.1 * baja), ...aros], carteles: anuncios(t),
	};
	return {e, abre: 0.034};
}
