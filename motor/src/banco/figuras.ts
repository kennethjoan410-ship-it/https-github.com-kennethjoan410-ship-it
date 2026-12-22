import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lerp} from '../util';

/* Figuras planas con contorno: con esto se dibujan los monitos y su ropa. */

export type P2 = [number, number];
export const TINTA = '#1A1512';
export const BLANCO = '#FFFAF0';
/** separación entre una capa y la siguiente (en metros) */
export const CAPA = 0.004;
/** grosor del contorno negro */
export const BORDE = 0.026;

export function forma(fn: (s: THREE.Shape) => void) {
	const s = new THREE.Shape();
	fn(s);
	return s;
}
export const sElipse = (rx: number, ry: number, cx = 0, cy = 0) => forma((s) => s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0));
export const sCaja = (w: number, h: number, r: number, cx = 0, cy = 0) =>
	forma((s) => {
		const x0 = cx - w / 2;
		const x1 = cx + w / 2;
		const y0 = cy - h / 2;
		const y1 = cy + h / 2;
		const q = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
		s.moveTo(x0 + q, y0);
		s.lineTo(x1 - q, y0);
		s.absarc(x1 - q, y0 + q, q, -Math.PI / 2, 0, false);
		s.lineTo(x1, y1 - q);
		s.absarc(x1 - q, y1 - q, q, 0, Math.PI / 2, false);
		s.lineTo(x0 + q, y1);
		s.absarc(x0 + q, y1 - q, q, Math.PI / 2, Math.PI, false);
		s.lineTo(x0, y0 + q);
		s.absarc(x0 + q, y0 + q, q, Math.PI, Math.PI * 1.5, false);
	});
export const sPuntos = (ps: P2[]) => new THREE.Shape(ps.map((p) => new THREE.Vector2(p[0], p[1])));
/** figura redondeada que pasa por los puntos (pelo, gorros, bolsas) */
export function sSuave(ps: P2[], n = 48, tension = 0.5) {
	const c = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(p[0], p[1], 0)), true, 'catmullrom', tension);
	return new THREE.Shape(c.getPoints(n).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y)));
}
/** pedazo de círculo entre dos alturas (antifaz, vinchas, franjas) */
export function sFranja(r: number, y0: number, y1: number, curva = 0, n = 14, rx = r) {
	const ps: P2[] = [];
	const mitad = (y: number) => rx * Math.sqrt(Math.max(0, 1 - (y / r) ** 2));
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		const x = lerp(-mitad(y0), mitad(y0), k);
		ps.push([x, y0 - curva * Math.sin(Math.PI * k)]);
	}
	for (let i = 1; i < 6; i++) {
		const y = lerp(y0, y1, i / 6);
		ps.push([mitad(y), y]);
	}
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		const x = lerp(mitad(y1), -mitad(y1), k);
		ps.push([x, y1 - curva * Math.sin(Math.PI * k)]);
	}
	for (let i = 1; i < 6; i++) {
		const y = lerp(y1, y0, i / 6);
		ps.push([-mitad(y), y]);
	}
	return sPuntos(ps);
}

/** agranda una figura por parejo, con esquinas redondas: es el contorno */
export function engordar(entrada: THREE.Vector2[], e: number) {
	let ps = entrada.filter((p, i) => p.distanceToSquared(entrada[(i + entrada.length - 1) % entrada.length]) > 1e-10);
	if (THREE.ShapeUtils.isClockWise(ps)) ps = ps.slice().reverse();
	const n = ps.length;
	const sale: THREE.Vector2[] = [];
	for (let i = 0; i < n; i++) {
		const a = ps[(i + n - 1) % n];
		const b = ps[i];
		const c = ps[(i + 1) % n];
		const d1 = b.clone().sub(a).normalize();
		const d2 = c.clone().sub(b).normalize();
		const n1 = new THREE.Vector2(d1.y, -d1.x);
		const n2 = new THREE.Vector2(d2.y, -d2.x);
		const cruz = d1.x * d2.y - d1.y * d2.x;
		const ang = Math.acos(Math.min(1, Math.max(-1, n1.dot(n2))));
		if (cruz >= 0) {
			const pasos = Math.max(1, Math.ceil(ang / 0.4));
			const a0 = Math.atan2(n1.y, n1.x);
			for (let s = 0; s <= pasos; s++) {
				const q = a0 + (ang * s) / pasos;
				sale.push(new THREE.Vector2(b.x + Math.cos(q) * e, b.y + Math.sin(q) * e));
				if (ang < 0.02) break;
			}
		} else {
			const m = n1.clone().add(n2);
			if (m.lengthSq() < 1e-6) sale.push(b.clone());
			else {
				m.normalize();
				sale.push(b.clone().addScaledVector(m, e / Math.max(0.5, m.dot(n1))));
			}
		}
	}
	return sale;
}

export const geo = (s: THREE.Shape, seg = 24) => new THREE.ShapeGeometry(s, seg);
export const geoBorde = (s: THREE.Shape, e = BORDE, seg = 24) => new THREE.ShapeGeometry(new THREE.Shape(engordar(s.getPoints(seg), e)));

/** línea gruesa de puntas redondas que pasa por varios puntos */
export function trazo(ps: P2[], w: number) {
	const gs: THREE.BufferGeometry[] = [];
	ps.forEach((p, i) => {
		const c = new THREE.CircleGeometry(w / 2, 14);
		c.translate(p[0], p[1], 0);
		gs.push(c);
		if (!i) return;
		const a = ps[i - 1];
		const dx = p[0] - a[0];
		const dy = p[1] - a[1];
		const l = Math.hypot(dx, dy);
		if (l < 1e-6) return;
		const q = new THREE.PlaneGeometry(l, w);
		q.rotateZ(Math.atan2(dy, dx));
		q.translate((p[0] + a[0]) / 2, (p[1] + a[1]) / 2, 0);
		gs.push(q);
	});
	return mergeGeometries(gs, false)!;
}
/** curva de tres puntos convertida en lista (para trazo) */
export const arco = (a: P2, c: P2, b: P2, n = 12): P2[] =>
	Array.from({length: n + 1}, (_, i) => {
		const k = i / n;
		const q = 1 - k;
		return [q * q * a[0] + 2 * q * k * c[0] + k * k * b[0], q * q * a[1] + 2 * q * k * c[1] + k * k * b[1]];
	});

const N = 14; // tramos de cada palito
const M = 8; // puntos de cada punta redonda

/** geometría de un palito que se dobla: se vuelve a calcular en cada cuadro */
class Tira {
	g = new THREE.BufferGeometry();
	private p: Float32Array;
	constructor() {
		const nv = 2 * (N + 1) + 2 * (M + 2);
		this.p = new Float32Array(nv * 3);
		const idx: number[] = [];
		for (let i = 0; i < N; i++) {
			const a = i * 2;
			idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
		}
		for (let e = 0; e < 2; e++) {
			const c = 2 * (N + 1) + e * (M + 2);
			for (let i = 0; i < M; i++) idx.push(c, c + 1 + i, c + 2 + i);
		}
		this.g.setIndex(idx);
		this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
	}
	poner(a: P2, c: P2, b: P2, r0: number, r1: number) {
		const p = this.p;
		const pt = (k: number): P2 => {
			const q = 1 - k;
			return [q * q * a[0] + 2 * q * k * c[0] + k * k * b[0], q * q * a[1] + 2 * q * k * c[1] + k * k * b[1]];
		};
		const tg = (k: number): P2 => {
			let x = 2 * (1 - k) * (c[0] - a[0]) + 2 * k * (b[0] - c[0]);
			let y = 2 * (1 - k) * (c[1] - a[1]) + 2 * k * (b[1] - c[1]);
			const l = Math.hypot(x, y);
			if (l < 1e-6) {
				x = b[0] - a[0];
				y = b[1] - a[1] || 1e-6;
			}
			const m = Math.hypot(x, y) || 1;
			return [x / m, y / m];
		};
		for (let i = 0; i <= N; i++) {
			const k = i / N;
			const [x, y] = pt(k);
			const [tx, ty] = tg(k);
			const r = lerp(r0, r1, k);
			p[i * 6] = x - ty * r;
			p[i * 6 + 1] = y + tx * r;
			p[i * 6 + 3] = x + ty * r;
			p[i * 6 + 4] = y - tx * r;
		}
		for (let e = 0; e < 2; e++) {
			const base = (2 * (N + 1) + e * (M + 2)) * 3;
			const [x, y] = pt(e);
			const [tx, ty] = tg(e);
			const r = e ? r1 : r0;
			const a0 = Math.atan2(ty, tx) + (e ? -Math.PI / 2 : Math.PI / 2);
			p[base] = x;
			p[base + 1] = y;
			for (let i = 0; i <= M; i++) {
				const q = a0 + (Math.PI * i) / M;
				p[base + 3 + i * 3] = x + Math.cos(q) * r;
				p[base + 4 + i * 3] = y + Math.sin(q) * r;
			}
		}
		this.g.attributes.position.needsUpdate = true;
	}
}

/** rayas atravesadas sobre un palito (mangas de ladrón, calcetines) */
class Rayas {
	g = new THREE.BufferGeometry();
	private p: Float32Array;
	private static S = 3;
	constructor(private tramos: [number, number][]) {
		const S = Rayas.S;
		this.p = new Float32Array(tramos.length * (S + 1) * 2 * 3);
		const idx: number[] = [];
		tramos.forEach((_, q) => {
			for (let i = 0; i < S; i++) {
				const a = q * (S + 1) * 2 + i * 2;
				idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
			}
		});
		this.g.setIndex(idx);
		this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
	}
	poner(a: P2, c: P2, b: P2, r0: number, r1: number) {
		const S = Rayas.S;
		this.tramos.forEach(([k0, k1], q) => {
			for (let i = 0; i <= S; i++) {
				const k = lerp(k0, k1, i / S);
				const w = 1 - k;
				const x = w * w * a[0] + 2 * w * k * c[0] + k * k * b[0];
				const y = w * w * a[1] + 2 * w * k * c[1] + k * k * b[1];
				let tx = 2 * w * (c[0] - a[0]) + 2 * k * (b[0] - c[0]);
				let ty = 2 * w * (c[1] - a[1]) + 2 * k * (b[1] - c[1]);
				const l = Math.hypot(tx, ty) || 1;
				tx /= l;
				ty /= l;
				const r = lerp(r0, r1, k);
				const o = (q * (S + 1) * 2 + i * 2) * 3;
				this.p[o] = x - ty * r;
				this.p[o + 1] = y + tx * r;
				this.p[o + 3] = x + ty * r;
				this.p[o + 4] = y - tx * r;
			}
		});
		this.g.attributes.position.needsUpdate = true;
	}
}

/** palito con contorno: brazos, piernas, colas, coletas */
export class Palito {
	g = new THREE.Group();
	private b = new Tira();
	private r = new Tira();
	private y: Rayas | null = null;
	constructor(mb: THREE.Material, mr: THREE.Material, public ancho: number, public borde = BORDE, rayas?: {m: THREE.Material; tramos: [number, number][]}) {
		const x = new THREE.Mesh(this.b.g, mb);
		const y = new THREE.Mesh(this.r.g, mr);
		x.frustumCulled = false;
		y.frustumCulled = false;
		x.castShadow = true;
		y.position.z = CAPA * 0.5;
		this.g.add(x, y);
		if (rayas) {
			this.y = new Rayas(rayas.tramos);
			const z = new THREE.Mesh(this.y.g, rayas.m);
			z.frustumCulled = false;
			z.position.z = CAPA * 0.8;
			this.g.add(z);
		}
	}
	poner(a: P2, c: P2, b: P2, punta = 1) {
		const r = this.ancho / 2;
		this.b.poner(a, c, b, r + this.borde, r * punta + this.borde);
		this.r.poner(a, c, b, r, r * punta);
		this.y?.poner(a, c, b, r, r * punta);
	}
	/** de a hasta b con largo L; dobla dice para qué lado va el codo o la rodilla */
	doblar(a: P2, b: P2, L: number, dobla: number) {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const d = Math.hypot(dx, dy) || 1e-4;
		const h = Math.sqrt(Math.max(0, L * L - d * d)) * 0.5;
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		// el punto de control va al doble de la altura del codo
		this.poner(a, [mx - (dy / d) * h * dobla * 1.7, my + (dx / d) * h * dobla * 1.7], b);
	}
}

const B = 18;
/** boca que se abre al hablar: se dibuja de nuevo en cada cuadro */
export class Boca {
	g = new THREE.Group();
	private mallas: THREE.Mesh[] = [];
	private pos: Float32Array[] = [];
	private linea: Palito;
	private abierta = new THREE.Group();
	constructor(tinta: THREE.Material, dentro: THREE.Material, lengua: THREE.Material, diente: THREE.Material, private alto = 0.128) {
		for (const [i, m] of [tinta, dentro, lengua, diente].entries()) {
			const g = new THREE.BufferGeometry();
			const p = new Float32Array((B + 1) * 2 * 3);
			const idx: number[] = [];
			for (let k = 0; k < B; k++) {
				const a = k * 2;
				idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
			}
			g.setIndex(idx);
			g.setAttribute('position', new THREE.BufferAttribute(p, 3));
			const x = new THREE.Mesh(g, m);
			x.frustumCulled = false;
			x.position.z = i * CAPA * 0.4;
			this.mallas.push(x);
			this.pos.push(p);
			this.abierta.add(x);
		}
		this.linea = new Palito(tinta, tinta, 0.024, 0);
		this.g.add(this.abierta, this.linea.g);
	}
	/** abre 0 a 1; gesto -1 triste, 0 plano, 1 feliz; ancho en metros */
	poner(abre: number, gesto: number, ancho = 0.11, corre = 0) {
		const cerrada = abre < 0.07;
		this.linea.g.visible = cerrada;
		this.abierta.visible = !cerrada;
		if (cerrada) {
			this.linea.poner([-ancho, gesto * 0.028 + corre], [0, -gesto * 0.075], [ancho, gesto * 0.028 - corre]);
			return;
		}
		// si no sonríe, al abrirse mucho queda redonda como una O
		const w = ancho * lerp(1, gesto > 0.2 ? 1.05 : 0.66, abre);
		const alto = 0.036 + this.alto * abre;
		const arriba = (u: number) => gesto * 0.045 * (u * u - 0.55) + (gesto > 0.2 ? 0 : alto * 0.42 * Math.sqrt(1 - u * u));
		const abajo = (u: number) => arriba(u) * (gesto > 0.2 ? 1 : 0) - alto * (gesto > 0.2 ? 1 : 0.58) * Math.pow(1 - u * u, 0.55) + (gesto < -0.2 ? -gesto * 0.03 * (1 - u * u) : 0);
		const e = 0.022;
		const fila = (q: number, wq: number, a: (u: number) => number, b: (u: number) => number) => {
			const p = this.pos[q];
			for (let k = 0; k <= B; k++) {
				const u = -Math.cos((Math.PI * k) / B);
				p[k * 6] = u * wq;
				p[k * 6 + 1] = a(u);
				p[k * 6 + 3] = u * wq;
				p[k * 6 + 4] = b(u);
			}
			this.mallas[q].geometry.attributes.position.needsUpdate = true;
		};
		fila(0, w + e, (u) => arriba(u) + e, (u) => abajo(u) - e);
		fila(1, w, arriba, abajo);
		const dentro = (u: number) => Math.sqrt(Math.max(0, 1 - u * u));
		fila(2, w * 0.72, (u) => abajo(u * 0.72) + alto * 0.34 * dentro(u) + 0.004, (u) => abajo(u * 0.72) + 0.004);
		fila(3, w * 0.86, (u) => arriba(u * 0.86) - 0.001, (u) => Math.max(abajo(u * 0.86), arriba(u * 0.86) - 0.034 * Math.min(1, abre * 2.4)));
		this.mallas[2].visible = abre > 0.25;
		this.mallas[3].visible = gesto > 0.2 && abre > 0.18;
	}
}
