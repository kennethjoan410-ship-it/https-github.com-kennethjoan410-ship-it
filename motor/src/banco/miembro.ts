import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {clamp, lerp} from '../util';
import {BORDE, CAPA, geo, type P2, sElipse, TINTA, trazo} from './figuras';

/* Brazos, piernas y manos: con codo de verdad, manga que se funde con el hombro y dedos. */

const TAPA = 7; // puntos de cada punta redonda
const PASO = 40; // tramos de un miembro completo: todas las capas se parten en los mismos lugares para que no se crucen
const corte = (s: number) => Math.round(s * PASO) / PASO;
/** la muñeca va un poco delante del codo: así el antebrazo tapa bien al brazo cuando se dobla */
export const AVANZA = 3.6;
/** espacio que ocupan todas las capas de un brazo (en CAPAs) */
export const GRUESO = 3.2;

type Tramo = {
	m: THREE.Material;
	/** de qué parte a qué parte del miembro (0 hombro, 1 muñeca) */
	s0: number;
	s1: number;
	/** cuánto sobresale del ancho del miembro */
	extra: number;
	z: number;
	tapaA?: boolean;
	tapaB?: boolean;
	/** el sobrante crece de cero a completo entre estos dos puntos: la línea "nace" del hombro */
	nace?: [number, number];
	sombra?: boolean;
};

/** Una capa (línea o relleno) del brazo. Todas comparten los mismos cortes a lo largo y a lo ancho:
    así sus superficies son iguales y una nunca se asoma por encima de otra. */
class Capa {
	malla: THREE.Mesh;
	private p: Float32Array;
	private n: number;
	private ss: number[];
	private rs: number[];
	private f: number; // puntos por corte
	constructor(public t: Tramo, extras: number[]) {
		t.s0 = corte(t.s0);
		t.s1 = corte(t.s1);
		const i0 = Math.round(t.s0 * PASO);
		const i1 = Math.round(t.s1 * PASO);
		this.ss = [];
		for (let i = i0; i <= i1; i++) this.ss.push(i / PASO);
		this.n = this.ss.length - 1;
		this.rs = [...extras.filter((e) => e < t.extra - 1e-6), t.extra];
		const K = this.rs.length;
		this.f = 1 + 2 * K;
		const nv = this.f * (this.n + 1) + 2 * (TAPA + 2);
		this.p = new Float32Array(nv * 3);
		const idx: number[] = [];
		for (let i = 0; i < this.n; i++) {
			const a = i * this.f;
			const b = a + this.f;
			for (let l = 0; l < 2; l++)
				for (let k = 0; k < K; k++) {
					const d = k ? 1 + l + 2 * (k - 1) : 0; // de adentro
					const e = 1 + l + 2 * k; // de afuera
					idx.push(a + d, a + e, b + d, a + e, b + e, b + d);
				}
		}
		for (let e = 0; e < 2; e++) {
			if (!(e ? t.tapaB : t.tapaA)) continue;
			const c = this.f * (this.n + 1) + e * (TAPA + 2);
			for (let i = 0; i < TAPA; i++) idx.push(c, c + 1 + i, c + 2 + i);
		}
		const g = new THREE.BufferGeometry();
		g.setIndex(idx);
		g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
		this.malla = new THREE.Mesh(g, t.m);
		this.malla.frustumCulled = false;
		this.malla.castShadow = !!t.sombra;
		this.malla.position.z = t.z * CAPA;
	}
	poner(en: (s: number, o: Float64Array) => void, hondo: (s: number) => number) {
		const {p, n, t, f, rs} = this;
		const o = TMP;
		const sobra = (s: number) => t.extra * (t.nace ? paso(t.nace[0], t.nace[1], s) : 1);
		const punto = (i: number, x: number, y: number, z: number) => {
			p[i * 3] = x;
			p[i * 3 + 1] = y;
			p[i * 3 + 2] = z;
		};
		for (let i = 0; i <= n; i++) {
			const s = this.ss[i];
			en(s, o);
			const z = hondo(s) * CAPA;
			const e = sobra(s);
			const b = i * f;
			punto(b, o[0], o[1], z);
			for (let k = 0; k < rs.length; k++) {
				const r = o[4] + (t.nace ? Math.min(rs[k], e) : rs[k]);
				punto(b + 1 + 2 * k, o[0] - o[3] * r, o[1] + o[2] * r, z);
				punto(b + 2 + 2 * k, o[0] + o[3] * r, o[1] - o[2] * r, z);
			}
		}
		for (let e = 0; e < 2; e++) {
			const base = f * (n + 1) + e * (TAPA + 2);
			const s = e ? t.s1 : t.s0;
			en(s, o);
			const r = o[4] + sobra(s);
			const z = hondo(s) * CAPA;
			const a0 = Math.atan2(o[3], o[2]) + (e ? -Math.PI / 2 : Math.PI / 2);
			punto(base, o[0], o[1], z);
			for (let i = 0; i <= TAPA; i++) {
				const q = a0 + (Math.PI * i) / TAPA;
				punto(base + 1 + i, o[0] + Math.cos(q) * r, o[1] + Math.sin(q) * r, z);
			}
		}
		this.malla.geometry.attributes.position.needsUpdate = true;
	}
}
const TMP = new Float64Array(5);
const paso = (a: number, b: number, x: number) => {
	const k = clamp((x - a) / (b - a));
	return k * k * (3 - 2 * k);
};

export type EstiloMiembro = {
	/** medio ancho en el hombro, el codo y la muñeca */
	r: [number, number, number];
	tela: string;
	/** hasta dónde llega la manga; de ahí en adelante se ve la piel */
	hasta?: number;
	piel?: string;
	/** orilla de la manga al final (puño de camisa, resorte) */
	puno?: string;
	rayas?: {color: string; tramos: P2[]};
	borde?: number;
	/** en las piernas la línea no se funde con el cuerpo */
	fundido?: boolean;
};
type Tintas = {de: (c: string, o?: number) => THREE.Material};

/** brazo o pierna de dos huesos */
export class Miembro {
	/** contorno completo: va detrás del cuerpo y hace la silueta */
	atras = new THREE.Group();
	/** relleno y línea interior: va delante */
	frente = new THREE.Group();
	private capas: {c: Capa; detras: boolean}[] = [];
	private lineas: Capa[] = [];
	/** dónde quedó el codo y hacia dónde apunta la muñeca */
	codo: P2 = [0, 0];
	rumbo = 0;
	constructor(p: Tintas, public e: EstiloMiembro) {
		const b = e.borde ?? BORDE;
		const tinta = p.de(TINTA);
		const suelto = e.fundido === false;
		const w = 0.011; // la manga corta es un poquito más ancha que el brazo
		const extras = [...new Set([0, 0.005, w, b * 0.85 + 0.005, b, b + w])].sort((x, y) => x - y);
		const mete = (g: THREE.Group, t: Tramo) => {
			const c = new Capa(t, extras);
			this.capas.push({c, detras: g === this.atras});
			g.add(c.malla);
			return c;
		};
		const nace: [number, number] | undefined = suelto ? undefined : [0.12, 0.4];
		const hasta = corte(e.hasta ?? 1);
		if (hasta < 1) {
			const orilla = Math.min(1, hasta + 0.05);
			mete(this.atras, {m: tinta, s0: hasta - 0.1, s1: 1, extra: b, z: 0, tapaB: true, sombra: true});
			mete(this.atras, {m: tinta, s0: 0, s1: orilla, extra: b + w, z: 0.1, tapaA: true, sombra: true});
			mete(this.frente, {m: tinta, s0: hasta - 0.1, s1: 1, extra: b, z: 0, tapaB: true});
			mete(this.frente, {m: p.de(e.piel ?? e.tela), s0: hasta - 0.1, s1: 1, extra: 0, z: 0.7, tapaB: true});
			this.lineas.push(mete(this.frente, {m: tinta, s0: 0, s1: orilla, extra: b + w, z: 1.4, nace}));
			mete(this.frente, {m: p.de(e.tela), s0: 0, s1: hasta, extra: w, z: 2.1, tapaA: true});
		} else {
			mete(this.atras, {m: tinta, s0: 0, s1: 1, extra: b, z: 0, tapaA: true, tapaB: true, sombra: true});
			this.lineas.push(mete(this.frente, {m: tinta, s0: 0, s1: 1, extra: b, z: 0, tapaA: suelto, tapaB: true, nace}));
			mete(this.frente, {m: p.de(e.tela), s0: 0, s1: 1, extra: 0, z: 0.8, tapaA: true, tapaB: true});
		}
		for (const [a, c] of e.rayas?.tramos ?? []) mete(this.frente, {m: p.de(e.rayas!.color), s0: a, s1: c, extra: 0, z: 1.5});
		if (e.puno) {
			mete(this.frente, {m: tinta, s0: 0.85, s1: 1, extra: 0.005 + b * 0.85, z: 2.2, tapaB: true});
			mete(this.frente, {m: p.de(e.puno), s0: 0.875, s1: 1, extra: 0.005, z: 2.8, tapaB: true});
		}
	}
	/** cuando el brazo va detrás del cuerpo no hace falta fundir el hombro */
	fundir(si: boolean) {
		for (const l of this.lineas) l.malla.visible = si || this.e.fundido === false;
	}
	/** entre qué partes del brazo aparece la línea interior */
	nacer(a: number, b: number) {
		for (const l of this.lineas) if (l.t.nace) l.t.nace = [a, b];
	}
	/** capas donde empieza (hombro) y donde termina (muñeca) el frente; y la silueta de atrás */
	hondo: [number, number, number] = [0, 0, 0];
	/** a: hombro, e: codo, b: muñeca; blando 0 = codo en pico, 1 = manguera */
	poner(a: P2, e: P2, b: P2, blando = 0.62, grueso = 1) {
		const [r0, r1, r2] = this.e.r;
		const d1 = Math.hypot(a[0] - e[0], a[1] - e[1]) || 1e-5;
		const d2 = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1e-5;
		const q = blando * Math.min(d1, d2);
		const u1: P2 = [(a[0] - e[0]) / d1, (a[1] - e[1]) / d1];
		const u2: P2 = [(b[0] - e[0]) / d2, (b[1] - e[1]) / d2];
		const p1: P2 = [e[0] + u1[0] * q, e[1] + u1[1] * q];
		const p2: P2 = [e[0] + u2[0] * q, e[1] + u2[1] * q];
		const cuerda = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
		const lc = (cuerda + 2 * q * 2) / 3 + 1e-6;
		const l1 = d1 - q;
		const l3 = d2 - q;
		const total = l1 + lc + l3;
		const sc = (l1 + lc / 2) / total;
		const en = (s: number, o: Float64Array) => {
			const d = s * total;
			let x: number;
			let y: number;
			let tx: number;
			let ty: number;
			if (d < l1 && l1 > 1e-6) {
				const k = d / l1;
				x = lerp(a[0], p1[0], k);
				y = lerp(a[1], p1[1], k);
				tx = -u1[0];
				ty = -u1[1];
			} else if (d <= l1 + lc) {
				const k = (d - l1) / lc;
				const w = 1 - k;
				x = w * w * p1[0] + 2 * w * k * e[0] + k * k * p2[0];
				y = w * w * p1[1] + 2 * w * k * e[1] + k * k * p2[1];
				tx = w * (e[0] - p1[0]) + k * (p2[0] - e[0]);
				ty = w * (e[1] - p1[1]) + k * (p2[1] - e[1]);
			} else {
				const k = l3 > 1e-6 ? (d - l1 - lc) / l3 : 1;
				x = lerp(p2[0], b[0], k);
				y = lerp(p2[1], b[1], k);
				tx = u2[0];
				ty = u2[1];
			}
			const l = Math.hypot(tx, ty) || 1;
			o[0] = x;
			o[1] = y;
			o[2] = tx / l;
			o[3] = ty / l;
			o[4] = grueso * (s < sc ? lerp(r0, r1, s / sc) : lerp(r1, r2, (s - sc) / (1 - sc)));
		};
		const [z0, z1, zs] = this.hondo;
		const curva = (s: number) => lerp(z0, z1, paso(0.06, 0.32, s)) + (z0 === z1 ? 0 : AVANZA * s);
		const sale = curva;
		const queda = (s: number) => zs + AVANZA * s;
		for (const x of this.capas) x.c.poner(en, x.detras ? queda : sale);
		this.codo = e;
		this.rumbo = Math.atan2(b[1] - e[1], b[0] - e[0]);
	}
	/** encuentra el codo. lado: hacia dónde se abre (vector); aplana: 1 dobla en el plano, 0 brazo derecho */
	alcanzar(a: P2, b: P2, largo: number, lado: P2, aplana = 0.92, blando = 0.4, reparto = 0.5): P2 {
		let dx = b[0] - a[0];
		let dy = b[1] - a[1];
		let d = Math.hypot(dx, dy) || 1e-5;
		// se puede estirar, como caricatura (y se pone más delgado); de ahí no pasa
		const tope = largo * 1.24;
		let fin = b;
		if (d > tope) {
			fin = [a[0] + (dx / d) * tope, a[1] + (dy / d) * tope];
			dx = fin[0] - a[0];
			dy = fin[1] - a[1];
			d = tope;
		}
		const L1 = largo * reparto;
		const L2 = largo - L1;
		let q = 0.5;
		let h = 0;
		if (d < largo) {
			const x = clamp((d * d + L1 * L1 - L2 * L2) / (2 * d), -L1, L1);
			h = Math.sqrt(Math.max(0, L1 * L1 - x * x)) * aplana;
			q = clamp(x / d, 0.12, 0.88);
		} else q = reparto;
		let nx = -dy / d;
		let ny = dx / d;
		if (nx * lado[0] + ny * lado[1] < 0) {
			nx = -nx;
			ny = -ny;
		}
		this.poner(a, [a[0] + dx * q + nx * h, a[1] + dy * q + ny * h], fin, blando, d > largo ? Math.pow(largo / d, 0.6) : 1);
		return fin;
	}
}

// ---------------------------------------------------------------- manos

export type Forma = 'relajada' | 'abierta' | 'puno' | 'senala' | 'pulgar' | 'junta' | 'sostiene' | 'paz';
type Dedo = {p: P2[]; w: number};
type Dibujo = {palma: [number, number, number, number]; dedos: Dedo[]; pliegues?: P2[][]; encima?: Dedo[]; /** el pulgar va por delante de lo que sostiene */ sobre?: Dedo[]};

/* La mano apunta hacia +y desde la muñeca (0,0); el pulgar sale hacia +x. */
const DIBUJOS: Record<Forma, Dibujo> = {
	relajada: {
		palma: [0.044, 0.046, 0, 0.041],
		dedos: [
			{p: [[-0.026, 0.062], [-0.031, 0.09], [-0.027, 0.103]], w: 0.03},
			{p: [[-0.001, 0.068], [-0.002, 0.101], [0.003, 0.116]], w: 0.031},
			{p: [[0.024, 0.062], [0.028, 0.092], [0.031, 0.103]], w: 0.03},
			{p: [[0.026, 0.02], [0.053, 0.046], [0.056, 0.066]], w: 0.029},
		],
		pliegues: [[[-0.0145, 0.082], [-0.015, 0.108]], [[0.0125, 0.082], [0.016, 0.108]]],
	},
	abierta: {
		palma: [0.045, 0.044, 0, 0.042],
		dedos: [
			{p: [[-0.022, 0.06], [-0.045, 0.094], [-0.061, 0.115]], w: 0.03},
			{p: [[-0.004, 0.066], [-0.013, 0.11], [-0.019, 0.139]], w: 0.031},
			{p: [[0.018, 0.064], [0.03, 0.104], [0.038, 0.129]], w: 0.03},
			{p: [[0.024, 0.026], [0.063, 0.052], [0.084, 0.076]], w: 0.031},
		],
	},
	puno: {
		palma: [0.049, 0.043, 0, 0.041],
		dedos: [
			{p: [[-0.029, 0.058], [-0.0285, 0.064]], w: 0.034},
			{p: [[0, 0.064], [0.0005, 0.07]], w: 0.036},
			{p: [[0.029, 0.058], [0.0285, 0.064]], w: 0.034},
		],
		pliegues: [[[-0.0145, 0.06], [-0.0145, 0.081]], [[0.0145, 0.06], [0.0145, 0.081]]],
		encima: [{p: [[0.04, 0.026], [0.018, 0.034], [-0.006, 0.03]], w: 0.028}],
	},
	senala: {
		palma: [0.048, 0.043, 0, 0.041],
		dedos: [
			{p: [[-0.029, 0.056], [-0.0285, 0.06]], w: 0.034},
			{p: [[-0.003, 0.062], [-0.0025, 0.066]], w: 0.035},
			{p: [[0.024, 0.055], [0.026, 0.11], [0.026, 0.152]], w: 0.033},
		],
		pliegues: [[[-0.0165, 0.058], [-0.0165, 0.078]]],
		encima: [{p: [[0.04, 0.024], [0.016, 0.034], [-0.006, 0.032]], w: 0.027}],
	},
	pulgar: {
		palma: [0.045, 0.046, 0, 0.042],
		dedos: [
			{p: [[-0.016, 0.07], [0.012, 0.072]], w: 0.033},
			{p: [[0.02, 0.036], [0.06, 0.044], [0.1, 0.037]], w: 0.036},
		],
		pliegues: [[[-0.034, 0.03], [-0.006, 0.032]], [[-0.036, 0.048], [-0.004, 0.051]], [[-0.028, 0.066], [0.002, 0.069]]],
	},
	junta: {
		palma: [0.04, 0.044, 0, 0.041],
		dedos: [
			{p: [[-0.025, 0.06], [-0.025, 0.122]], w: 0.028},
			{p: [[0, 0.066], [0, 0.136]], w: 0.029},
			{p: [[0.025, 0.06], [0.024, 0.124]], w: 0.028},
			{p: [[0.026, 0.024], [0.05, 0.052], [0.049, 0.078]], w: 0.027},
		],
		pliegues: [[[-0.0125, 0.078], [-0.0125, 0.122]], [[0.0125, 0.078], [0.012, 0.122]]],
	},
	sostiene: {
		palma: [0.048, 0.042, 0, 0.041],
		dedos: [
			{p: [[-0.034, 0.05], [-0.05, 0.072], [-0.046, 0.09]], w: 0.029},
			{p: [[-0.02, 0.06], [-0.036, 0.09], [-0.03, 0.107]], w: 0.029},
		],
		sobre: [{p: [[0.034, 0.024], [0.042, 0.056], [0.016, 0.082]], w: 0.029}],
	},
	paz: {
		palma: [0.047, 0.043, 0, 0.041],
		dedos: [
			{p: [[-0.032, 0.054], [-0.0315, 0.058]], w: 0.033},
			{p: [[-0.01, 0.06], [-0.026, 0.108], [-0.036, 0.145]], w: 0.031},
			{p: [[0.022, 0.056], [0.034, 0.108], [0.042, 0.146]], w: 0.031},
		],
		encima: [{p: [[0.04, 0.022], [0.012, 0.034], [-0.014, 0.034]], w: 0.027}],
	},
};

/** mano con dedos: cambia de forma según lo que esté haciendo */
export class Mano {
	g = new THREE.Group();
	private formas = new Map<Forma, THREE.Group>();
	private hecha: Forma | null = null;
	constructor(private p: Tintas, private piel: string, private tam = 1, private guante?: string) {
		this.poner('relajada');
	}
	private dibujar(f: Forma) {
		const d = DIBUJOS[f];
		const p = this.p;
		const e = 0.0215 / this.tam;
		const g = new THREE.Group();
		const pieza = (ds: Dedo[], palma: boolean, z: number) => {
			const de = (x: number) => {
				const gs = ds.map((q) => trazo(q.p, q.w + 2 * x));
				if (palma) {
					const [rx, ry, cx, cy] = d.palma;
					gs.push(geo(sElipse(rx + x, ry + x, cx, cy), 20));
				}
				return mergeGeometries(gs, false)!;
			};
			const a = new THREE.Mesh(de(e), p.de(TINTA));
			const b = new THREE.Mesh(de(0), p.de(this.piel));
			a.position.z = z * CAPA;
			b.position.z = (z + 0.4) * CAPA;
			g.add(a, b);
		};
		pieza(d.dedos, true, 0);
		const linea = (ps: P2[], w: number, z: number) => {
			const m = new THREE.Mesh(trazo(ps, w), p.de(TINTA));
			m.position.z = z * CAPA;
			g.add(m);
		};
		for (const q of d.pliegues ?? []) linea(q, 0.0085, 0.6);
		if (d.encima) {
			const gs = (x: number) => mergeGeometries(d.encima!.map((q) => trazo(q.p, q.w + 2 * x)), false)!;
			const a = new THREE.Mesh(gs(0.0085), p.de(TINTA));
			const b = new THREE.Mesh(gs(0), p.de(this.piel));
			a.position.z = 0.8 * CAPA;
			b.position.z = 1.0 * CAPA;
			g.add(a, b);
		}
		if (d.sobre) pieza(d.sobre, false, 6);
		if (this.guante) {
			const a = new THREE.Mesh(trazo([[-0.026, 0.004], [0.026, 0.004]], 0.026 + 2 * e), p.de(TINTA));
			const b = new THREE.Mesh(trazo([[-0.026, 0.004], [0.026, 0.004]], 0.026), p.de(this.guante));
			a.position.z = 1.1 * CAPA;
			b.position.z = 1.4 * CAPA;
			g.add(a, b);
		}
		g.scale.set(this.tam, this.tam, 1);
		this.formas.set(f, g);
		this.g.add(g);
		return g;
	}
	poner(f: Forma) {
		if (f === this.hecha) return;
		const g = this.formas.get(f) ?? this.dibujar(f);
		for (const x of this.formas.values()) x.visible = x === g;
		this.hecha = f;
	}
}
