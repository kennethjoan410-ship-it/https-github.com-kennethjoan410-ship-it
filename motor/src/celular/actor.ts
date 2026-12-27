import {parpado, pose, tiembla} from '../cine/actua';
import {baña, clamp, con, Hoja, lerp, lineal, orilla, radial, type X} from '../cine/pincel';
import type {Carta} from '../plato/plato';
import {aPantalla, type V3, type Vista} from '../plato/vista';
import {type PoseW, wilfi} from './wilfi';

/* Pone a Wilfi adentro del lugar en 3D: lo dibuja del tamaño justo, le echa la luz que hay ahí y lo entrega como carta. */

type Num = number | number[];
const BASE: Record<string, Num> = {
	mira: [0, 0], ojos: 1, ceja: [0, 0], animo: 0.2, abre: 0, cabeza: 0, tronco: 0, cuello: [0, 0], cadera: [0, 0], manoI: [-25, -45], manoD: [25, -45], giroI: 0, giroD: 0,
	pieI: [-10.5, 0, 0], pieD: [10.5, 0, 0], encoge: 0, kCabeza: 1, kPies: 1, kManos: 1, pupila: 1, pelo: [0, 0], cordon: [0, 0], sudor: 0, rubor: 0.5, senal: 1,
};
/** cadena de poses con resorte: cada una arranca en su segundo. Lo que una pose no dice queda como en la pose natural */
export function actua(t: number, ks: [number, PoseW][], veces = 2.2, freno = 8): PoseW {
	const r: Record<string, unknown> = {};
	for (const k of Object.keys(BASE)) r[k] = pose(t, ks.map(([a, p]) => [a, (p as Record<string, Num>)[k] ?? BASE[k]] as [number, Num]), veces, freno);
	// lo que no son números cambia de golpe, un poquito después de arrancar
	const i = Math.max(0, ks.findLastIndex(([a]) => t >= a + 0.05));
	for (const k of ['formaI', 'formaD', 'labios', 'enOjos', 'antena', 'atrasI', 'atrasD', 'frenteI', 'frenteD', 'suela', 'codoI', 'codoD', 'rodillaI', 'rodillaD'] as const) {
		const v = ks[i][1][k];
		if (v !== undefined) r[k] = v;
	}
	return r as PoseW;
}
/** respira, parpadea y nunca se queda tieso */
export function vivo(q: PoseW, t: number, o: {quieto?: number; semilla?: number; parpadea?: boolean} = {}): PoseW {
	const k = 1 - (o.quieto ?? 0);
	const s = o.semilla ?? 11;
	const [cx, cy] = q.cuello ?? [0, 0];
	const [px, py] = q.pelo ?? [0, 0];
	const [dx, dy] = q.cordon ?? [0, 0];
	const re = Math.sin(t * 2.7) * k;
	return {
		...q, t,
		ojos: (q.ojos ?? 1) * (o.parpadea === false ? 1 : parpado(t, s, 2.1)),
		encoge: (q.encoge ?? 0) + re * 0.5,
		cuello: [cx + tiembla(t, 1.3, s) * 0.7 * k, cy + re * 0.35],
		cabeza: (q.cabeza ?? 0) + tiembla(t, 1.1, s + 1) * 0.035 * k,
		pelo: [px + tiembla(t, 2.2, s + 2) * 1.3 * k, py + tiembla(t, 2.6, s + 3) * 0.7 * k],
		cordon: [dx + tiembla(t, 1.7, s + 4) * 1.0 * k, dy],
		mira: [(q.mira?.[0] ?? 0) + tiembla(t, 1.9, s + 5) * 0.05, (q.mira?.[1] ?? 0) + tiembla(t, 1.6, s + 6) * 0.04],
	};
}

export type LuzW = {
	/** color que tiñe todo, y qué tanto */
	tinta?: string;
	k?: number;
	/** luz de las orillas */
	izq?: string;
	der?: string;
	orillas?: number;
	/** luz que le pega de abajo o de arriba */
	abajo?: string;
	kAbajo?: number;
	arriba?: string;
	kArriba?: number;
};
const MEDIDAS = [2, 3, 4.5, 6.5, 9, 12.5, 17, 23, 31, 40];
/** el tamaño de hoja que hace falta, sin pasarse de lo que aguanta la memoria */
const medida = (quiere: number, ancho: number, alto: number) => {
	const i = MEDIDAS.findIndex((m) => m >= quiere);
	let k = i < 0 ? MEDIDAS.length - 1 : i;
	while (k > 0 && ancho * alto * MEDIDAS[k] ** 2 > 13e6) k--;
	return MEDIDAS[k];
};
const hojas = new Map<string, Hoja>();
export type Opciones = {
	/** lo que cabe en la hoja, en cm: izquierda, arriba, derecha, abajo */
	caja?: [number, number, number, number];
	/** tamaño: 1 = mide metro y medio */
	escala?: number;
	alfa?: number;
	borroso?: number;
	hondo?: number;
	/** algo más que pintar con él, en cm: detrás y delante */
	detras?: (x: X) => void;
	delante?: (x: X) => void;
	/** se vuelve luz: de 0 a 1 */
	hechoLuz?: number;
	fina?: number;
};
export function actor(id: string, v: Vista, q: PoseW, p: V3, ejes: {u: V3; v: V3}, luz: LuzW, o: Opciones = {}): Carta {
	const [x0, y0, x1, y1] = o.caja ?? [-74, -182, 74, 22];
	const e = o.escala ?? 1;
	const medio: V3 = [p[0] + ejes.v[0] * 0.9 * e, p[1] + ejes.v[1] * 0.9 * e, p[2] + ejes.v[2] * 0.9 * e];
	const quiere = (aPantalla(v, medio)[3] / 100) * e * 1.12 * (o.fina ?? 1);
	const s = medida(quiere, x1 - x0, y1 - y0);
	const llave = `${id}:${s}:${x0},${y0},${x1},${y1}`;
	let h = hojas.get(llave);
	if (!h) hojas.set(llave, (h = new Hoja(Math.ceil((x1 - x0) * s), Math.ceil((y1 - y0) * s))));
	h.limpia();
	const x = h.x;
	const pon = () => x.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
	pon();
	wilfi(x, q);
	x.setTransform(1, 0, 0, 1, 0, 0);
	const kt = luz.k ?? 0.35;
	if (luz.tinta && kt > 0) baña(h, 'multiply', kt, (b) => { b.fillStyle = luz.tinta!; b.fillRect(0, 0, h.w, h.h); });
	if (luz.abajo) baña(h, 'screen', luz.kAbajo ?? 0.6, (b) => { b.fillStyle = lineal(b, 0, h.h, 0, h.h * 0.32, [0, luz.abajo!], [0.45, con(luz.abajo!, 0.42)], [1, con(luz.abajo!, 0)]); b.fillRect(0, 0, h.w, h.h); });
	if (luz.arriba) baña(h, 'screen', luz.kArriba ?? 0.5, (b) => { b.fillStyle = radial(b, h.w / 2, h.h * 0.12, h.h * 0.62, [0, con(luz.arriba!, 0.75)], [1, con(luz.arriba!, 0)]); b.fillRect(0, 0, h.w, h.h); });
	const w = 1.15 * s;
	const ko = luz.orillas ?? 0.62;
	if (luz.izq) orilla(h, -w, -w * 0.4, luz.izq, ko, w * 0.55);
	if (luz.der) orilla(h, w, -w * 0.3, luz.der, ko, w * 0.55);
	const hl = clamp(o.hechoLuz ?? 0);
	if (hl > 0) baña(h, 'source-over', hl, (b) => { b.fillStyle = lineal(b, 0, 0, 0, h.h, [0, '#ffffff'], [0.5, '#a8f3ff'], [1, '#4fd2ff']); b.fillRect(0, 0, h.w, h.h); });
	if (o.detras) {
		x.save();
		x.globalCompositeOperation = 'destination-over';
		pon();
		o.detras(x);
		x.restore();
	}
	if (o.delante) {
		x.save();
		pon();
		o.delante(x);
		x.restore();
	}
	x.setTransform(1, 0, 0, 1, 0, 0);
	return {c: h.c, p, u: ejes.u, v: ejes.v, caja: [(x0 / 100) * e, (-y1 / 100) * e, ((x1 - x0) / 100) * e, ((y1 - y0) / 100) * e], alfa: o.alfa, borroso: o.borroso, hondo: o.hondo};
}
/** ejes a medio camino entre pararse derecho y darle la cara a la cámara. k: 0 parado, 1 de frente; giro en radianes */
export function ejes(v: Vista, p: V3, k = 0.5, giro = 0): {u: V3; v: V3} {
	const n: V3 = [p[0] - v.de[0], p[1] - v.de[1], 0];
	const l = Math.hypot(n[0], n[1]) || 1;
	const u0: V3 = [n[1] / l, -n[0] / l, 0];
	const m = (a: V3, b: V3): V3 => {
		const c: V3 = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
		const q = Math.hypot(...c) || 1;
		return [c[0] / q, c[1] / q, c[2] / q];
	};
	const U = m(u0, v.r);
	const V = m([0, 0, 1], v.u);
	const [c, s] = [Math.cos(giro), Math.sin(giro)];
	return {u: [U[0] * c - V[0] * s, U[1] * c - V[1] * s, U[2] * c - V[2] * s], v: [V[0] * c + U[0] * s, V[1] * c + U[1] * s, V[2] * c + U[2] * s]};
}
/** una hoja suelta que se pega al lugar: dedos, luces, chispas */
export function calca(id: string, v: Vista, p: V3, ej: {u: V3; v: V3}, caja: [number, number, number, number], pinta: (x: X) => void, o: {escala?: number; alfa?: number; hondo?: number; borroso?: number} = {}): Carta {
	const [x0, y0, x1, y1] = caja;
	const e = o.escala ?? 1;
	const quiere = (aPantalla(v, p)[3] / 100) * e * 1.12;
	const s = medida(quiere, x1 - x0, y1 - y0);
	const llave = `${id}:${s}`;
	let h = hojas.get(llave);
	if (!h) hojas.set(llave, (h = new Hoja(Math.ceil((x1 - x0) * s), Math.ceil((y1 - y0) * s))));
	h.limpia();
	h.x.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
	pinta(h.x);
	h.x.setTransform(1, 0, 0, 1, 0, 0);
	return {c: h.c, p, u: ej.u, v: ej.v, caja: [(x0 / 100) * e, (-y1 / 100) * e, ((x1 - x0) / 100) * e, ((y1 - y0) / 100) * e], alfa: o.alfa, hondo: o.hondo, borroso: o.borroso};
}
