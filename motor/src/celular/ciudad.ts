import {golpe, paso, pose, resorte, tiembla} from '../cine/actua';
import {ALTA} from '../cine/letras';
import {azar, clamp, lerp, lineal, type X} from '../cine/pincel';
import type {Escena, Lucecita} from '../plato/plato';
import {cruz, largo, mas, norma, resta, type V3, vista} from '../plato/vista';
import {actor, actua, ejes, vivo} from './actor';
import {acelera, type Cuadro, frena, lleva, pulso, type Tiempos, v3, viaja} from './base';
import {AMBAR, anuncios, aro, chispas, CIAN, FUENTE, limpio, paquetes, polvo, rayas, ROSA, rotulo, tapa, vozTel} from './mundo';
import {BOC, LUZ_NOCHE, NOCHE} from './orilla';
import type {PoseW} from './wilfi';

/* El paseo por adentro: la bocina que lo avienta cuando habla, el chip, el oro y el sensor que siente cuando giras el celular. */

type Ks = [number, PoseW][];
const base = (t: number, o: Partial<Escena> & Pick<Escena, 'ojo' | 'reflejo'>): Escena => ({t, grupos: ['ciudad', 'borde'], niebla: NOCHE, expone: 1.12, brillo: 1.0, tono: [1.1, 1.05, 0.002, 0.42], techo: 80, bocina: BOC({fase: t * 4, anillo: (t * 0.5) % 1}), carteles: anuncios(t), ...o});

// ------------------------------------------------------------------ la bocina
/** f: qué tan fuerte brilla el tambor en ese brinco */
type Salto = {t: number; h: number; f: number};
let guardado: {de: unknown; s: Salto[]; ays: number[]; fin: number} | null = null;
/** cada palabra que dice mueve el tambor y lo avienta */
export function saltos(T: Tiempos) {
	if (guardado?.de === T.d) return guardado;
	const ps = T.pals('bocina');
	const ays = ps.filter((p) => /^¡?a+y/i.test(p.texto)).map((p) => p.inicio);
	const ts = [T.ini('bocina') - 0.14];
	for (const p of ps) if (p.inicio > ts[0] + 0.5 && p.inicio - ts[ts.length - 1] >= (ays.includes(p.inicio) ? 0.3 : 0.21)) ts.push(p.inicio + 0.02);
	const s = ts.map((t, i) => ({t, h: Math.min(2.5, 5.4 * ((ts[i + 1] ?? t + 1) - t) ** 2), f: 0.14}));
	// cuida la vista: aunque hable rápido, el tambor solo da destellos fuertes en los brincos más altos, y nunca a menos de 0.45 s uno de otro
	for (const q of [...s].sort((a, b) => b.h - a.h)) if (!s.some((o) => o.f === 1 && Math.abs(o.t - q.t) < 0.45)) q.f = 1;
	// el último «ay» lo manda volando hasta la cámara; ahí se corta
	guardado = {de: T.d, s, ays, fin: Math.min(ays[ays.length - 1] + 0.74, T.ini('chip') - 0.3)};
	return guardado;
}
export function bocina(t: number, T: Tiempos, D: any): Cuadro {
	const {s: S, ays, fin} = saltos(T);
	const tI = S[0].t;
	const [tE, tV, tH] = [T.pal('bocina', 'este'), T.pal('bocina', 'voz'), T.pal('bocina', 'cada')];
	const [y0, y1, yL] = [ays[0], ays[1] ?? ays[0] + 0.4, ays[ays.length - 1]];
	const i = Math.max(0, S.findLastIndex((q) => t >= q.t));
	const a = S[i];
	const sig = S[i + 1]?.t ?? a.t + 9;
	const ult = i === S.length - 1;
	const w = t - a.t;
	const u = w / (sig - a.t);
	const z = ult ? 13 * w - 3 * w * w : 4 * a.h * u * (1 - u);
	const vz = ult ? 13 : (4 * a.h * (1 - 2 * u)) / (sig - a.t);
	const fz = (q: Salto) => 0.14 + 0.3 * Math.sqrt(q.h);
	const empuje = fz(a) * Math.sin(w * 44) * Math.exp(-w / 0.1) * (i === 0 ? 1.8 : 1.25) - (S[i + 1] ? fz(S[i + 1]) * 1.1 * Math.exp(-(((sig - t) / 0.05) ** 2)) : 0) - (i === 0 ? 1.0 * Math.exp(-((w / 0.05) ** 2)) : 0);
	const toca = Math.max(Math.exp(-w / 0.05), ult ? 0 : Math.exp(-(sig - t) / 0.05));
	// el último «ay» lo avienta directo a la cámara: se nos mete por la boca
	const va = ult ? clamp(w / (fin - a.t)) : 0;
	const kv = (1 - 0.036 ** (va ** 1.15)) / (1 - 0.036);
	let p: V3 = [0.02 * Math.sin(i * 4), 29.4, 2.18 + z + empuje * Math.exp(-z / 0.15)];
	let ojo = viaja(t, [
		[tI, [-2.9, 21.0, 4.5], [0, 30, 2.8], 62, 0.09],
		[tI + 0.32, [-1.9, 23.4, 3.9], [0, 29.5, 3.7], 57, 0],
		[tE - 0.3, [-1.25, 24.9, 3.75], [0, 29.4, 3.28], 52, -0.02],
		[tV, [-0.45, 25.7, 3.35], [0, 29.4, 3.12], 50, -0.03],
		[tH, [1.1, 25.4, 2.95], [0, 29.4, 3.3], 54, 0.03],
		[y0 - 0.1, [1.45, 25.7, 2.9], [0, 29.4, 3.5], 55, 0.05],
		[y1, [1.85, 24.9, 2.85], [0, 29.4, 3.65], 58, 0.02],
		[yL + 0.02, [2.15, 24.1, 2.85], [0, 29.4, 3.75], 61, -0.03],
	]);
	// la cámara lo sigue a medias en los brincos chicos y más en los grandes, para que nunca se meta detrás del rótulo
	if (!ult) ojo = {...ojo, a: mas(ojo.a, [0, 0, 1], (z - 0.62 * (1 - Math.exp(-z / 1.05))) * lleva(t, tI + 0.3, tI + 0.5))};
	ojo = pulso(ojo, t, 1, [[tI, 0.2, 0.13], ...S.slice(1).map((q) => [q.t, 0.014 + 0.022 * q.h] as [number, number])]);
	const kE = lerp(0.45, 1, lleva(va, 0, 0.5));
	let B: V3 | null = null;
	if (ult) {
		const B0: V3 = [0, 29.4, 3.08];
		const d = resta(B0, ojo.de);
		B = mas(v3(B0, mas(ojo.de, d, 0.2 / largo(d)), kv), [0, 0, 1], 2.4 * va * (1 - va) ** 2);
		ojo = {...ojo, a: v3(ojo.a, B, lleva(va, 0, 0.42)), giro: (ojo.giro ?? 0) + 0.32 * va * va};
	}
	const v = vista(ojo, 1080, 1920);
	// la boca siempre queda al centro, aunque la cámara se ladee
	if (B) p = mas(B, ejes(v, p, kE).v, -0.88);
	const AY: PoseW = {labios: 'grito', ojos: 1.28, pupila: 0.45, ceja: [3, -1], kManos: 1.15};
	const ks: Ks = [
		[tI - 1, {labios: 'grito', ojos: 1.3, pupila: 0.45, ceja: [3, -1], manoI: [-42, -96], manoD: [42, -96], formaI: 'abierta', formaD: 'abierta', senal: 0.34}],
		[tI + 0.18, {labios: 'habla', animo: -0.3, ojos: 0.9, pupila: 0.8, ceja: [1, -0.8], manoI: [-34, -58], manoD: [32, -62], formaI: 'abierta', formaD: 'abierta', cabeza: 0.12, senal: 0.67, mira: [0, 0.6]}],
		[tE - 0.08, {labios: 'habla', animo: 0.5, ojos: 1.05, ceja: [1.6, 0], manoI: [-33, -60], manoD: [36, -30], formaI: 'abierta', formaD: 'senala', giroD: 1.5, cabeza: -0.08, mira: [0.15, 0.7]}],
		[tV - 0.05, {labios: 'habla', animo: 0.7, ojos: 1.08, ceja: [1.8, 0], manoI: [-35, -64], manoD: [13, -62], formaI: 'abierta', formaD: 'abierta', frenteD: true, cabeza: 0.06, mira: [0, 0]}],
		[tH - 0.12, {labios: 'habla', animo: 0.2, ojos: 1.16, pupila: 0.7, ceja: [2.2, -0.5], manoI: [-39, -86], manoD: [39, -84], formaI: 'abierta', formaD: 'abierta', cabeza: -0.05, mira: [0, 0.35]}],
		[y0 - 0.05, {...AY, manoI: [-41, -112], manoD: [42, -108], formaI: 'abierta', formaD: 'abierta', cabeza: 0.1}],
		[y1 - 0.05, {...AY, manoI: [-43, -92], manoD: [40, -120], formaI: 'abierta', formaD: 'abierta', cabeza: -0.13}],
		[yL - 0.05, {...AY, manoI: [-32, -138], manoD: [33, -136], formaI: 'abierta', formaD: 'abierta', cabeza: 0.05}],
	];
	let q = vivo(actua(t, ks, 2.6, 9), t, {semilla: 8, parpadea: t < y0 - 0.15 && t > tI + 0.5});
	const vv = clamp(vz / 9, -1, 1);
	const sale = clamp(z / 0.35);
	q = {
		...q, abre: T.boca('W', t),
		cadera: [0, 13 * toca * (i === 0 && w < 0.2 ? 1.5 : 1)], encoge: (q.encoge ?? 0) - 3 * toca,
		pieI: [-12 - 5 * toca, -5 * sale * (1 + 0.5 * Math.sin(t * 17)), 0.35 * sale], pieD: [12 + 5 * toca, -7 * sale * (1 + 0.5 * Math.cos(t * 15)), -0.4 * sale],
		manoI: [q.manoI![0] + 3 * Math.sin(t * 19) * sale, q.manoI![1] - vv * 14], manoD: [q.manoD![0] + 3 * Math.cos(t * 18) * sale, q.manoD![1] - vv * 14],
		pelo: [(q.pelo?.[0] ?? 0), (q.pelo?.[1] ?? 0) + vv * 8], cordon: [(q.cordon?.[0] ?? 0), vv * 11], cuello: [(q.cuello?.[0] ?? 0), (q.cuello?.[1] ?? 0) + 5 * toca],
	};
	const late = Math.exp(-w / 0.16) * lerp(0.5, 1, a.f);
	if (ult) q = {...q, abre: Math.max(q.abre ?? 0, lleva(va, 0.2, 0.6)), kCabeza: 1 + 0.25 * va, cabeza: 0};
	const c = actor('w1', v, q, p, ejes(v, p, kE), {...LUZ_NOCHE, abajo: '#22c8ff', kAbajo: 0.34 + 0.4 * late}, {hondo: 0.25, ...(va > 0.8 ? {caja: [-52, -172, 52, -52] as [number, number, number, number]} : {})});
	const ondas = S.slice(0, i + 1).flatMap((q2, j) => {
		const k = t - q2.t;
		if (k > 0.75) return [];
		return aro([0, 30, 2.45 + k * 1.4], [0, 0, 1], 2.9 + k * (12 + 3 * q2.h), 0.03 + 0.016 * q2.h, j % 2 ? ROSA : CIAN, (1.3 + 0.5 * q2.h) * lerp(0.4, 1, q2.f) * Math.exp(-k * 6) * clamp(k / 0.05), 84);
	});
	const e = base(t, {
		ojo, reflejo: [0, 27, 4], cartas: [c], suelo: [p[0], p[1], 2.2, 1.0],
		bocina: BOC({empuje, aro: 0.34, onda: 0.02 + 0.06 * late, ondas: 20, fase: t * 46, anillo: clamp(w * 2.6), color: [0.1, 0.7 + 0.5 * late, 1.2 + 0.6 * late].map((k) => k * a.f * lerp(0.5, 0.05, clamp((w * 2.6) / 0.3))) as [number, number, number]}),
		foco: [largo(resta(p, ojo.de)), 0.3], croma: 0.004 * golpe(t, tI, 0.2),
		lucecitas: [...paquetes(t, v, D.pistas, 110, 1), ...ondas, ...polvo(t, v, 80, 6, 0.012, 0.8), ...chispas(t, tI + 0.03, [0, 29.4, 2.4], 46, 12, CIAN, {dura: 0.62, tam: 0.03, sube: 4}), ...S.slice(1).flatMap((q2) => chispas(t, q2.t, [0, 29.4, 2.3], q2.f === 1 ? 10 : 5, 3 + q2.h * 3, CIAN, {dura: 0.45, tam: q2.f === 1 ? 0.026 : 0.016, sube: 2}))],
	});
	return {e, abre: ult ? 0.026 : 0.02, sobre: (x) => rotulo(x, t, tE + 0.12, tH - 0.06, 'BOCINA', 'vibra y empuja el aire', 540, 300), encima: (x) => tapa(x, lleva(va, 0.86, 1))};
}

// ------------------------------------------------------------------ el chip
const PIE: V3 = [0, 82.4, 4.28];
const RED = (ola: [number, number, number, number], prendidos: number) => ({n: [42, 30] as [number, number], esquina: [-19, 73] as [number, number], paso: [0.92, 1.3] as [number, number], z: 3.8, ola, prendidos});
export function chip(t: number, T: Tiempos, D: any, tA: number): Cuadro {
	const [t0, tCh, tTa, tUn, tY, tF] = [T.ini('chip'), T.pal('chip', 'chip'), T.pals('chip', 'es')[2]?.inicio ?? T.pal('chip', 'tamano') - 0.3, T.pal('chip', 'una'), T.pal('chip', 'tiene') - 0.12, T.fin('chip')];
	const cae0 = t0 - 0.08;
	const k = clamp((t - tA) / (cae0 - tA));
	const z = 7.5 * (1 - k ** 2);
	const p: V3 = [PIE[0], PIE[1], PIE[2] + z];
	let ojo = viaja(t, [
		[tA, [0.7, 77.0, 7.4], [0, 82.4, 7.6], 62, 0.12],
		[cae0, [0.9, 77.9, 6.2], [0, 82.4, 5.35], 56, -0.05],
		[tCh, [0.35, 78.5, 5.9], [0, 82.4, 5.12], 50, -0.02],
		[tTa - 0.05, [-0.45, 79.5, 5.62], [0, 82.4, 5.34], 46, 0.02],
		[tY - 0.16, [-0.3, 79.8, 5.56], [0, 82.4, 5.38], 45, 0.03],
		[tY + 0.75, [0.2, 73.6, 18.5], [0, 86.5, 4.2], 62, 0.02],
		[tF + 0.4, [0.4, 69.6, 27.5], [0, 89.5, 3.8], 64, -0.05],
	]);
	ojo = pulso(ojo, t, 0.8, [[cae0, 0.16, 0.14]]);
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {labios: 'grito', ojos: 1.3, pupila: 0.45, ceja: [3, -1], manoI: [-38, -128], manoD: [38, -130], formaI: 'abierta', formaD: 'abierta', pieI: [-14, -10, 0.6], pieD: [15, -14, -0.6]}],
		[cae0, {labios: 'habla', animo: 0.6, ojos: 1.3, pupila: 0.6, ceja: [3, -0.2], manoI: [-32, -98], manoD: [32, -98], formaI: 'abierta', formaD: 'abierta', cabeza: 0.06, mira: [0.3, -0.2], antena: '#ff7cc4'}],
		[tCh - 0.32, {labios: 'habla', animo: 0.6, ojos: 1.12, ceja: [2, 0], manoI: [-33, -62], manoD: [37, -32], formaI: 'abierta', formaD: 'senala', giroD: 1.45, cabeza: -0.09, mira: [0.3, 0.8], antena: '#ff7cc4'}],
		[tTa - 0.06, {labios: 'habla', animo: 0.4, ojos: 0.86, ceja: [0.5, 0.8], manoI: [-26, -50], manoD: [35, -92], formaI: 'relajada', formaD: 'senala', giroD: 0.04, kManos: 1.2, cabeza: 0.12, mira: [0.8, -0.35], antena: '#ff7cc4'}],
		[tUn + 0.2, {labios: 'habla', animo: 0.5, ojos: 0.94, ceja: [1.6, 0.9], manoI: [-26, -50], manoD: [35, -93], formaI: 'relajada', formaD: 'senala', giroD: 0.04, kManos: 1.2, cabeza: 0.1, mira: [0, 0], antena: '#ff7cc4'}],
		[tY - 0.1, {labios: 'habla', animo: 0.8, ojos: 1.25, pupila: 0.7, ceja: [3, 0], manoI: [-42, -92], manoD: [42, -92], formaI: 'abierta', formaD: 'abierta', cabeza: -0.05, mira: [0, -0.5], antena: '#ff7cc4'}],
	];
	const toca = golpe(t, cae0, 0.1);
	let q = vivo(actua(t, ks), t, {semilla: 14});
	q = {...q, abre: T.boca('W', t), cadera: [0, 15 * toca], cuello: [q.cuello![0], q.cuello![1] + 6 * toca], pelo: [q.pelo![0], q.pelo![1] + (k < 1 ? -9 : 7 * toca)], cordon: [q.cordon![0], k < 1 ? -11 : 0]};
	const r1 = (t - cae0) * 15;
	const r2 = (t - tY - 0.1) * 17;
	const ola: [number, number, number, number] = t < tY + 0.1 ? [PIE[0], PIE[1], Math.max(0, r1), k < 1 ? 0.001 : 2.6] : [PIE[0], PIE[1], r2 % 34, 3.4];
	const c = actor('w1', v, q, p, ejes(v, p, lerp(0.45, 0.75, lleva(t, tY, tY + 0.8))), {...LUZ_NOCHE, abajo: ['#22c8ff', '#ff4fb8', '#ffb43c'][Math.floor(t * 1.4) % 3], kAbajo: 0.4}, {hondo: 0.25, delante: (x) => chipito(x, 38.4 + (q.manoD![0] - 35), -127 + (q.manoD![1] + 93) + Math.sin(t * 6) * 0.7, 5.2 * resorte(t - tTa - 0.12, 2.4, 9) * (t < tY - 0.08 ? 1 : 0), t)});
	const e = base(t, {
		ojo, reflejo: [0, 80, 8], cartas: [c], suelo: [p[0], p[1], 4.2, 0.8], interruptores: RED(ola, k < 1 ? 0.06 : lerp(0.2, 0.62, lleva(t, tY, tF))),
		foco: [largo(resta(p, ojo.de)), lerp(0.34, 0.1, lleva(t, tY, tY + 0.7))], expone: lerp(0.12, 1.12, lleva(t, tA + 0.03, cae0 + 0.12)),
		lucecitas: [...paquetes(t, v, D.pistas, 120, 1), ...polvo(t, v, 80, 6, 0.012, 0.8), ...chispas(t, cae0, [p[0], p[1], 4.4], 60, 8, ROSA, {dura: 0.7, tam: 0.05, sube: 3})],
	});
	return {e, abre: k < 1 ? 0.024 : 0.018, sobre: (x) => {
		rotulo(x, t, tCh - 0.04, tTa - 0.1, 'EL CHIP', 'el cerebro del teléfono', 540, 372, {col: '#ff7cc4'});
		rotulo(x, t, tTa + 0.12, tY - 0.02, 'TAMAÑO REAL', 'como la uña de tu dedo', 540, 372, {col: '#ff7cc4'});
		cuenta(x, t, tY + 0.12, tF + 0.35, tF - 0.25);
	}};
}
/** un chip del tamaño de la uña, flotando arriba del dedo */
function chipito(x: X, px: number, py: number, r: number, t: number) {
	if (r < 0.05) return;
	x.save();
	x.translate(px, py);
	x.rotate(0.09 * Math.sin(t * 3));
	x.scale(r / 5, r / 5);
	x.fillStyle = 'rgba(255,124,196,.22)';
	x.beginPath();
	x.arc(0, 0, 11 + Math.sin(t * 8) * 0.6, 0, 7);
	x.fill();
	x.fillStyle = '#ffcf5a';
	for (let i = 0; i < 5; i++) for (const [a, b, w, h] of [[-4 + i * 2, -6.2, 1, 1.6], [-4 + i * 2, 6.2, 1, 1.6], [-6.2, -4 + i * 2, 1.6, 1], [6.2, -4 + i * 2, 1.6, 1]] as const) x.fillRect(a - w / 2, b - h / 2, w, h);
	x.fillStyle = '#1a1746';
	x.beginPath();
	x.roundRect(-5.5, -5.5, 11, 11, 1.2);
	x.fill();
	x.fillStyle = '#3d38a0';
	x.beginPath();
	x.roundRect(-3.7, -3.7, 7.4, 7.4, 0.7);
	x.fill();
	for (let i = 0; i < 16; i++) {
		x.fillStyle = ['#49e0ff', '#ff7cc4', '#ffd45a'][(i * 7 + Math.floor(t * 7 + i)) % 3];
		x.globalAlpha = (i * 5 + Math.floor(t * 9)) % 4 ? 0.95 : 0.25;
		x.fillRect(-3.1 + (i % 4) * 1.62, -3.1 + Math.floor(i / 4) * 1.62, 1.1, 1.1);
	}
	x.restore();
}
/** los números van subiendo hasta el dato real */
function cuenta(x: X, t: number, a: number, b: number, llega: number) {
	if (t < a || t > b) return;
	limpio(x);
	const k = clamp((t - a) / (llega - a));
	const n = Math.round(19e9 ** Math.pow(k, 0.62));
	const s = (k >= 1 ? 19e9 : n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
	x.globalAlpha = clamp((t - a) / 0.08) * clamp((b - t) / 0.1);
	const golpea = 1 + 0.12 * golpe(t, llega, 0.12);
	x.translate(540, 380);
	x.scale(golpea, golpea);
	x.textAlign = 'center';
	x.textBaseline = 'alphabetic';
	x.font = `400 214px ${ALTA}`;
	x.letterSpacing = '2px';
	const an = x.measureText(s).width;
	const q = Math.min(1, 960 / an);
	x.save();
	x.scale(q, 1);
	x.lineJoin = 'round';
	x.shadowColor = 'rgba(2,0,20,.8)';
	x.shadowBlur = 40;
	x.strokeStyle = '#120a34';
	x.lineWidth = 26;
	x.strokeText(s, 0, 0);
	x.shadowColor = 'transparent';
	x.fillStyle = lineal(x, 0, -170, 0, 10, [0, '#ffffff'], [0.45, '#bff4ff'], [1, '#3fd3ff']);
	x.fillText(s, 0, 0);
	x.restore();
	x.letterSpacing = '0px';
	x.font = `900 52px ${FUENTE}`;
	x.strokeStyle = '#120a34';
	x.lineWidth = 16;
	x.strokeText('interruptores en un solo chip', 0, 86);
	x.fillStyle = '#ff9ad2';
	x.fillText('interruptores en un solo chip', 0, 86);
	limpio(x);
}

// ------------------------------------------------------------------ el oro
let medida: {p: V3[]; l: number[]} | null = null;
/** el punto del resbaladero que está a s metros del principio */
function resbala(D: any, s: number): V3 {
	if (!medida) {
		const p = D.resbala as V3[];
		const l = [0];
		for (let i = 1; i < p.length; i++) l.push(l[i - 1] + largo(resta(p[i], p[i - 1])));
		medida = {p, l};
	}
	const {p, l} = medida;
	const q = clamp(s, 0, l[l.length - 1] - 0.001);
	let i = 1;
	while (l[i] < q) i++;
	return v3(p[i - 1], p[i], (q - l[i - 1]) / (l[i] - l[i - 1]));
}
const largoOro = (D: any) => (resbala(D, 0), medida!.l[medida!.l.length - 1]);
const ORO = {tinta: '#ffb25a', k: 0.2, izq: '#ffe08a', der: '#ff9d2e', orillas: 0.7, abajo: '#ffc23a', kAbajo: 0.42};
export function veOro(t: number, T: Tiempos, D: any, tA: number, tB: number): Cuadro {
	const ps = T.pals('oro');
	const tOr = ps[2].inicio;
	const p: V3 = [17.2, 88.4, PIE[2]];
	const zz = acelera((t - (tB - 0.14)) / 0.14, 2);
	let ojo = viaja(t, [
		[tA, [15.7, 85.9, 5.75], [17.2, 88.4, 5.42], 47, 0.03],
		[tOr, [15.85, 86.3, 5.62], [17.2, 88.4, 5.42], 40, -0.02],
		[tB, [16.0, 86.6, 5.6], [17.25, 88.4, 5.46], 34, -0.04],
	]);
	ojo = pulso(ojo, t, 0.7, [[tOr, 0.02]]);
	ojo = {...ojo, a: v3(ojo.a, [30, 103, 13], zz * 0.6), fov: ojo.fov + 26 * zz};
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {labios: 'habla', animo: 0, ojos: 1.05, ceja: [1.8, 0.6], manoI: [-28, -52], manoD: [30, -58], formaD: 'abierta', cabeza: 0.1, mira: [0.95, -0.55], antena: '#ffd23f'}],
		[tOr - 0.08, {labios: 'habla', animo: 0.9, ojos: 1.32, pupila: 1.1, ceja: [3.2, 0], manoI: [-31, -92], manoD: [31, -92], formaI: 'abierta', formaD: 'abierta', cabeza: -0.05, mira: [0.3, -0.2], enOjos: 'oro', antena: '#ffd23f', kCabeza: 1.05}],
	];
	const q = {...vivo(actua(t, ks), t, {semilla: 19, parpadea: false}), abre: T.boca('W', t)};
	const kk = lleva(t, tA, tOr);
	const c = actor('w1', v, q, p, ejes(v, p, 0.5), {...ORO, k: 0.2 * kk, kAbajo: 0.12 + 0.3 * kk}, {hondo: 0.25});
	const e = base(t, {
		ojo, reflejo: [17, 86, 8], cartas: [c], suelo: [p[0], p[1], 4.2, 0.8], interruptores: RED([p[0], p[1], 0, 0.001], 0.2),
		foco: [largo(resta(p, ojo.de)), 0.45], luces: [{p: [27, 100, 17], r: 22, c: [3.2 * kk, 2.1 * kk, 0.7 * kk]}],
		lucecitas: [...paquetes(t, v, D.pistas, 100, 1), ...polvo(t, v, 110, 3, 0.012, 1).map((l): Lucecita => [l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8] + 1.2 * kk, l[9] + 0.7 * kk, l[10] * 0.4, l[11]])],
	});
	return {e, abre: 0.02 + 0.01 * zz};
}
/** chispas del roce: un chorro parejo a cada lado que se va quedando atrás (cada chispa sigue su propio camino, sin saltos) */
function roce(t: number, p: V3, atras: V3): Lucecita[] {
	const A = norma(atras);
	const L = norma(cruz(A, [0, 0, 1]));
	return [-1, 1].flatMap((l) => Array.from({length: 26}, (_, i) => {
		const r = azar(300 + i * 7 + (l > 0 ? 1000 : 0));
		const [f, k, h, m, g] = [r(), r(), r(), r(), r()];
		const dura = 0.26 + 0.2 * m;
		const u = (t / dura + f) % 1;
		const w = u * dura;
		const [va, vl, vz] = [9 + 8 * h, l * (0.4 + 2.6 * k), 1.2 + 3.4 * g];
		const q = mas(mas(mas(p, A, 0.1 + va * w), L, l * 0.62 + vl * w), [0, 0, 1], 0.06 + vz * w - 4.5 * w * w);
		const v = mas(mas([0, 0, 0], A, va), L, vl);
		const b = 3.2 * clamp(u / 0.1) * (1 - u) ** 1.3;
		return [...q, 0.013 + 0.01 * (1 - u), v[0], v[1], vz - 9 * w, 0.034, 0.75 * b, 0.42 * b, 0.1 * b, 0.4] as Lucecita;
	}));
}
export function oro(t: number, T: Tiempos, D: any, tA: number, tB: number): Cuadro {
	const L = largoOro(D);
	const u = clamp((t - tA) / (tB - tA));
	const s = lerp(4, L - 1.5, u ** 1.18);
	const p0 = resbala(D, s);
	const bote = Math.max(0, Math.sin(t * 15)) * 0.05;
	const p: V3 = [p0[0], p0[1], p0[2] + 0.02 + bote];
	const ds = lerp(2.2, 2.7, lleva(u, 0, 1));
	const ad = resbala(D, s + ds);
	const lado = Math.sin(t * 2.4) * 0.35;
	let ojo = {de: [ad[0] + lado, ad[1] + (s + ds > L ? -(s + ds - L) * 0.9 : 0), ad[2] + 1.62] as V3, a: [p[0], p[1], p[2] + 0.66] as V3, fov: lerp(66, 76, lleva(u, 0, 0.5)), giro: 0.16 * Math.sin(u * 9)};
	ojo = pulso(ojo, t, 2, [[tA, 0.08]]) as typeof ojo;
	const v = vista(ojo, 1080, 1920);
	const tS = T.pals('oro')[7]?.inicio ?? tB - 0.8;
	const a = t * 17;
	const ks: Ks = [
		[tA - 1, {labios: 'habla', animo: 1, enOjos: 'oro', ojos: 1.2, ceja: [2.8, 0], manoI: [-37, -118], manoD: [37, -116], formaI: 'abierta', formaD: 'abierta', antena: '#ffd23f', kManos: 1.12}],
		[tS - 0.05, {labios: 'habla', animo: 1, enOjos: 'oro', ojos: 1.28, ceja: [3.2, 0], manoI: [-30, -136], manoD: [31, -137], formaI: 'puno', formaD: 'puno', antena: '#ffd23f', kManos: 1.15, cabeza: 0.05}],
	];
	let q = vivo(actua(t, ks), t, {semilla: 21, parpadea: false});
	q = {
		...q, abre: Math.max(0.25, T.boca('W', t)), cadera: [Math.sin(a * 0.5) * 1.5, 25], suela: 1, kPies: 1.62, pieI: [-16 + Math.sin(a) * 1.2, -1 + Math.cos(a) * 1.5, -0.24], pieD: [16 + Math.cos(a) * 1.2, -1 + Math.sin(a) * 1.5, 0.24],
		manoI: [q.manoI![0] + 3 * Math.sin(a * 0.8), q.manoI![1] + 22 + 3 * Math.cos(a)], manoD: [q.manoD![0] + 3 * Math.cos(a * 0.7), q.manoD![1] + 22 + 3 * Math.sin(a)],
		pelo: [tiembla(t, 13, 3) * 2.5, -7 + tiembla(t, 15, 4) * 2], cordon: [tiembla(t, 12, 8) * 4, -9], tronco: 0.08 * Math.sin(u * 9),
	};
	const c = actor('w1', v, q, p, ejes(v, p, 0.6, -0.1 * Math.sin(u * 9)), ORO, {hondo: 0.35});
	const at = resta(p, ad);
	const e = base(t, {
		ojo, reflejo: [p[0], p[1], p[2] + 2.2], cartas: [c], suelo: [p[0], p[1], p[2], 0.9], interruptores: RED([0, 92, 0, 0.001], 0.25),
		foco: [largo(resta(p, ojo.de)), 0.16], croma: 0.002, zum: 0.022,
		luces: [0.4, -5, -13].map((d, i) => ({p: mas(resbala(D, s + d), [0, 0, 1], 2.4 + i * 0.8), r: 7 + i * 3, c: [0.2, 0.13, 0.045] as [number, number, number]})),
		lucecitas: [...paquetes(t, v, D.pistas, 100, 1), ...rayas(t, v, at, 80, 52, 5, [1, 0.72, 0.25], 1.5), ...roce(t, p, at)].filter((l) => largo(resta([l[0], l[1], l[2]], ojo.de)) > 1.9),
	});
	return {e, abre: 0.024};
}
export function pobre(t: number, T: Tiempos, D: any, tA: number): Cuadro {
	const [tMi, tTr, tMg, tPo, tPf] = [T.ini('miligramos'), T.pal('miligramos', 'treinta'), T.pal('miligramos', 'miligramos'), T.ini('pobre'), T.fin('pobre')];
	const p: V3 = [57.2, 53.3, 0.62];
	const cerca = t >= tPo - 0.16;
	let ojo = cerca
		? viaja(t, [[tPo - 0.16, [57.0, 51.05, 1.62], [57.2, 53.3, 1.56], 40, 0], [tPf + 0.6, [57.0, 51.35, 1.62], [57.2, 53.3, 1.56], 38, 0.05]])
		: viaja(t, [
			[tA, [58.6, 47.2, 2.1], [57.2, 53.3, 1.9], 62, 0.05],
			[tA + 0.5, [58.3, 48.1, 1.9], [57.2, 53.3, 1.75], 58, 0],
			[tMi, [58.0, 48.5, 1.85], [57.2, 53.3, 1.72], 56, 0],
			[tPo, [57.6, 49.4, 1.75], [57.2, 53.3, 1.62], 50, -0.02],
		]);
	ojo = pulso(ojo, t, 0.7, [[tA, 0.12], [tPo + 0.05, 0.012]]);
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {labios: 'habla', animo: 1, abre: 0.8, enOjos: 'oro', ojos: 1.24, ceja: [3, 0], manoI: [-40, -112], manoD: [40, -112], formaI: 'abierta', formaD: 'abierta', antena: '#ffd23f', mira: [0, 0]}],
		[tMi - 0.1, {labios: 'habla', animo: 1, abre: 0.3, ojos: 1.12, ceja: [2, 0.7], manoI: [-38, -96], manoD: [38, -96], formaI: 'abierta', formaD: 'abierta', antena: '#ffd23f', mira: [0.25, -0.9], cabeza: 0.08}],
		[tMg - 0.05, {labios: 'habla', animo: 0.1, ojos: 0.94, ceja: [0.8, 0], manoI: [-24, -40], manoD: [16, -68], formaI: 'relajada', formaD: 'abierta', giroD: -1.2, frenteD: true, antena: '#ffd23f', mira: [0.3, 0.9], cabeza: 0.1, senal: 0.67}],
		[tPo - 0.2, {labios: 'habla', animo: -1, ojos: 0.46, ceja: [-0.8, -1], manoI: [-19, -34], manoD: [19, -34], formaI: 'relajada', formaD: 'relajada', mira: [0, 0], cabeza: 0.05, encoge: -4, senal: 0, pelo: [1, 7], cordon: [0, 3]}],
	];
	let q = vivo(actua(t, ks, 1.8, 7), t, {semilla: 23, parpadea: t > tPf, quieto: cerca ? 0.8 : 0});
	const abre = t < tMi - 0.1 ? Math.max(0.55, T.boca('W', t)) : t < tPo - 0.1 ? 0 : T.boca('W', t) * 0.5;
	q = {...q, abre};
	const apaga = lleva(t, tPo - 0.3, tPo + 0.15);
	const c = actor('w1', v, q, p, ejes(v, p, 0.4), {...ORO, k: 0.16 + 0.1 * apaga, tinta: apaga > 0.5 ? '#6a5ad0' : ORO.tinta, kAbajo: 0.4 * (1 - apaga), orillas: lerp(0.7, 0.4, apaga)}, {hondo: 0.25});
	const e = base(t, {
		ojo, reflejo: [56, 51, 3], cartas: [c], suelo: [p[0], p[1], 0.6, 0.8], foco: [largo(resta(p, ojo.de)), 0.32], expone: lerp(1.14, 0.72, apaga), tono: [lerp(1.12, 0.62, apaga), 1.05, 0.002, 0.42 + 0.2 * apaga],
		luces: [{p: [57.2, 51.5, 5.5], r: 9, c: [0.7 * (1 - apaga), 0.46 * (1 - apaga), 0.2 * (1 - apaga)]}],
		lucecitas: [...paquetes(t, v, D.pistas, 100, 1 - 0.7 * apaga), ...chispas(t, tA + 0.02, [p[0], p[1] - 0.5, 0.8], 90, 7, AMBAR, {dura: 1.1, tam: 0.05, sube: 5}), ...polvo(t, v, 70, 3, 0.012, 1 - apaga).map((l): Lucecita => [l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8] + 0.8 * (1 - apaga), l[9] + 0.5 * (1 - apaga), l[10] * 0.4, l[11]])],
	});
	return {e, abre: 0.018, sobre: (x) => {
		vozTel(x, t, T, 560, t > tMi - 0.15 && t < T.fin('miligramos') + 0.15);
		rotulo(x, t, tTr + 0.1, tPo + 0.25, 'ORO: 0.034 GRAMOS', 'lo que lleva un celular, más o menos', 540, 372, {col: '#ffcf4a', tam: 112, tamD: 44});
	}};
}

// ------------------------------------------------------------------ el sensor de movimiento
export function inclina(t: number, T: Tiempos, D: any, tA: number, tB: number): Cuadro {
	const ps = T.pals('inclina');
	const [t0, t1, t2] = [ps[0].inicio, ps[1].inicio, ps.find((q) => /que/i.test(q.texto))!.inicio];
	const giro = pose(t, [[tA - 1, 0], [t0 - 0.22, 0.4], [t1 - 0.1, -0.52], [t2 - 0.08, 0.6], [tB - 0.3, 0.95]], 0.9, 4.6);
	const va = pose(t, [[tA - 1, 0], [t0 - 0.12, 0.8], [t1 + 0.02, -1.15], [t2 + 0.04, 1.3], [tB - 0.24, 2.6]], 0.75, 4.2);
	const placa = clamp(va, -1.15, 1.15) * 0.9;
	const p: V3 = [-34 + placa + va * 2.1, 136.4, 2.8];
	const cx = -34 + placa * 0.76 + va * 1.94;
	let ojo = {...viaja(t, [
		[tA, [cx, 130.4, 5.9], [cx, 136.4, 3.55], 54],
		[t1, [cx, 132.2, 5.1], [cx, 136.4, 3.66], 52],
		[t2, [cx, 132.6, 4.85], [cx, 136.4, 3.68], 53],
		[tB, [cx, 131.8, 5.0], [cx, 136.4, 3.6], 60],
	])};
	ojo = pulso(ojo, t, 1, [[t0 - 0.2, 0.05], [t1 - 0.05, 0.06], [t2, 0.07]]);
	ojo.giro = (ojo.giro ?? 0) + giro;
	const v = vista(ojo, 1080, 1920);
	const vel = (pose(t + 0.02, [[tA - 1, 0], [t0 - 0.12, 0.8], [t1 + 0.02, -1.15], [t2 + 0.04, 1.3], [tB - 0.24, 2.6]], 0.75, 4.2) - va) / 0.02;
	const a = t * 15;
	const m = clamp(Math.abs(vel) / 4 + 0.35);
	const ks: Ks = [
		[tA - 1, {labios: 'habla', animo: 0, ojos: 1.1, ceja: [1.6, 0]}],
		[t0 - 0.1, {labios: 'habla', animo: -0.5, ojos: 1.15, pupila: 0.7, ceja: [-0.4, 1], cabeza: 0.1}],
		[t1 - 0.1, {labios: 'grito', ojos: 1.25, pupila: 0.5, ceja: [2.6, -0.8], cabeza: -0.12, antena: '#ff5a6a', sudor: 0.8}],
		[t2 - 0.06, {labios: 'grito', ojos: 1.3, pupila: 0.45, ceja: [-1, 1], cabeza: 0.12, antena: '#ff5a6a', sudor: 1}],
	];
	let q = vivo(actua(t, ks), t, {semilla: 27, parpadea: false});
	const lad = clamp(vel / 6, -1, 1);
	q = {
		...q, abre: T.boca('W', t), formaI: 'abierta', formaD: 'abierta', tronco: -giro * 0.25, cabeza: (q.cabeza ?? 0) - lad * 0.12,
		manoI: [-40 + 9 * m * Math.sin(a), -80 + 26 * m * Math.cos(a)], manoD: [40 + 9 * m * Math.sin(a + 2.2), -80 + 26 * m * Math.cos(a + 2.2)],
		pieI: [-15 - 4 * Math.abs(giro), -3 * m * Math.max(0, Math.sin(a * 1.2)), 0.12 * Math.sin(a)], pieD: [15 + 4 * Math.abs(giro), -3 * m * Math.max(0, -Math.sin(a * 1.2)), 0.12 * Math.cos(a)],
		cadera: [-lad * 6, 5], pelo: [(q.pelo?.[0] ?? 0) - lad * 7, q.pelo?.[1] ?? 0], cordon: [-lad * 9, 0],
	};
	const c = actor('w1', v, q, p, ejes(v, p, 0.55), {...LUZ_NOCHE, abajo: '#ff5fc0', kAbajo: 0.3}, {hondo: 0.3});
	const e = base(t, {
		ojo, reflejo: [-34, 132, 6], cartas: [c], mueve: [placa, 0, 0], suelo: [p[0], p[1], 2.78, 0.9], foco: [largo(resta(p, ojo.de)), 0.26],
		lucecitas: [...paquetes(t, v, D.pistas, 100, 1), ...polvo(t, v, 80, 6, 0.012, 0.8), ...Array.from({length: 6}, (_, i) => chispas(t, Math.floor(t * 18 - i) / 18, [p[0], p[1] - 0.1, 2.86], Math.abs(vel) > 2 ? 6 : 0, 3.4, ROSA, {dura: 0.32, tam: 0.028, sube: 1.6, semilla: i})).flat()],
	});
	return {e, abre: 0.022, sobre: (x) => rotulo(x, t, t1 - 0.02, tB - 0.12, 'SENSOR DE MOVIMIENTO', 'por esto gira la pantalla', 540, 372, {tam: 100})};
}
export {frena, paso, resorte};
