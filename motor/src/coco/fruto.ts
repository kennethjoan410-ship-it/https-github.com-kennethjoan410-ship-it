import * as THREE from 'three';
import {azar, clamp, easeOutBack, lerp, prog} from '../util';
import {bas, bola, col, Copias, grupo, lam, malla, mezcla, pintar, ruido, suavePaso, suelta, TAU, triangulos, type V3} from './base';
import {CARA_NORMAL, crearCara, Tira, type EstadoCara} from './cara';

/*
  El fruto completo del coco: verde o seco por fuera y, cuando se abre, sus capas de verdad:
  piel, estopa (fibra), cáscara dura, carne blanca y agua. También la esponja que crece adentro y el brote.
*/

const A = 0.5;
const B = 0.6;
export const ALTO_FRUTO = B;
export const CENTRO: V3 = [0, -0.035, 0]; // centro de la semilla
const RN = 0.372; // semilla con todo y cáscara dura
const GC = 0.026;
const RS = RN - GC; // hueco sin carne
const CARNE = 0.082;
const NT = 30;
const NP = 16;

const radioEn = (f: number) => A * Math.sin(f) * (1 - 0.08 * Math.pow(Math.max(0, -Math.cos(f)), 1.6));
const forma = (th: number, f: number): V3 => {
	const r = radioEn(f) * (1 + 0.02 * Math.cos(3 * th));
	const c = Math.cos(f);
	return [r * Math.cos(th), B * c * (c > 0 ? 0.97 : 1), r * Math.sin(th)];
};
export const zFruto = (x: number, y: number) => {
	const c = clamp(y / (y > 0 ? B * 0.97 : B), -0.999, 0.999);
	const r = radioEn(Math.acos(c));
	return Math.sqrt(Math.max(0.0004, r * r - x * x));
};

export const SITIOS_FRUTO = [
	{p: [-0.168, 0.085] as [number, number], r: 0.124},
	{p: [0.168, 0.085] as [number, number], r: 0.124},
	{p: [0, 0.335] as [number, number], r: 0.1},
];
export const SITIOS_CORTE = [
	{p: [-0.165, 0.405] as [number, number], z: 0.02, r: 0.112},
	{p: [0.165, 0.405] as [number, number], z: 0.02, r: 0.112},
	{p: [0, 0.335] as [number, number], z: 0.02, r: 0.0001},
];

function piel(j0: number, j1: number) {
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let j = j0; j < j1; j++)
		for (let i = 0; i < NP; i++) {
			const t0 = (j / NT) * TAU;
			const t1 = ((j + 1) / NT) * TAU;
			const f0 = (i / NP) * Math.PI;
			const f1 = ((i + 1) / NP) * Math.PI;
			const a = forma(t0, f0);
			const b = forma(t1, f0);
			const c = forma(t0, f1);
			const d = forma(t1, f1);
			const v = 0.93 + 0.13 * ruido(j * 0.55 + 3, i * 0.35) + 0.03 * ((i * 7 + j * 13) % 5) / 5;
			const k = new THREE.Color(v, v, v);
			if (i > 0) {
				tris.push([a, b, c]);
				cs.push(k);
			}
			if (i < NP - 1) {
				tris.push([b, d, c]);
				cs.push(k.clone().multiplyScalar(0.985));
			}
		}
	return triangulos(tris, cs);
}

// ---- la cara del corte: contorno del fruto y anillos hacia adentro ----
const SUB = 5;
const contorno: [number, number][] = (() => {
	const der: V3[] = [];
	const izq: V3[] = [];
	for (let i = 0; i <= NP; i++) {
		der.push(forma(0, (i / NP) * Math.PI));
		izq.push(forma(Math.PI, (i / NP) * Math.PI));
	}
	const lazo = [...der, ...izq.reverse().slice(1, -1)];
	const r: [number, number][] = [];
	lazo.forEach((p, k) => {
		const q = lazo[(k + 1) % lazo.length];
		for (let s = 0; s < SUB; s++) r.push([lerp(p[0], q[0], s / SUB), lerp(p[1], q[1], s / SUB)]);
	});
	return r;
})();
const M = contorno.length;
const angulos = contorno.map((p) => Math.atan2(p[1] - CENTRO[1], p[0]));
const enCirculo = (k: number, r: number): [number, number] => [Math.cos(angulos[k % M]) * r, CENTRO[1] + Math.sin(angulos[k % M]) * r];
/** entre la piel (w = 0) y la cáscara dura (w = 1) */
const enEstopa = (k: number, w: number): [number, number] => {
	const q = k % M;
	const c = enCirculo(q, RN);
	return [lerp(contorno[q][0], c[0], w), lerp(contorno[q][1], c[1], w)];
};

function anillo(fa: (k: number) => [number, number], fb: (k: number) => [number, number], z: number, color: (k: number) => THREE.Color) {
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let k = 0; k < M; k++) {
		const a = fa(k);
		const b = fb(k);
		const c = fa(k + 1);
		const d = fb(k + 1);
		tris.push([[a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z]], [[c[0], c[1], z], [b[0], b[1], z], [d[0], d[1], z]]);
		const q = color(k);
		cs.push(q, q);
	}
	return triangulos(tris, cs);
}

/** rayitas de fibra dibujadas sobre la estopa */
function fibras(n: number, z: number) {
	const rnd = azar(61);
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let i = 0; i < n; i++) {
		const k0 = Math.floor(rnd() * M);
		const largo = 5 + Math.floor(rnd() * 14);
		const w = 0.13 + rnd() * 0.82;
		const g = 0.008 + rnd() * 0.012;
		const v = rnd() < 0.55 ? 0.72 + rnd() * 0.14 : 1.08 + rnd() * 0.12;
		const c = new THREE.Color(v, v, v);
		for (let j = 0; j < largo; j++) {
			const e = Math.sin((Math.PI * (j + 0.5)) / largo);
			const p = enEstopa(k0 + j, w - g * e);
			const q = enEstopa(k0 + j, w + g * e);
			const r = enEstopa(k0 + j + 1, w - g * e);
			const s = enEstopa(k0 + j + 1, w + g * e);
			tris.push([[p[0], p[1], z], [q[0], q[1], z], [r[0], r[1], z]], [[r[0], r[1], z], [q[0], q[1], z], [s[0], s[1], z]]);
			cs.push(c, c);
		}
	}
	return triangulos(tris, cs);
}

/** los pétalos secos donde se agarra al ramo */
function caliz() {
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	const rnd = azar(9);
	for (let k = 0; k < 6; k++) {
		const a = (k / 6) * TAU + 0.2;
		const alto = 0.02 + (k % 2) * 0.014;
		const p = (f: number, d: number): V3 => {
			const q = forma(a + d, f);
			const n = new THREE.Vector3(q[0] / (A * A), q[1] / (B * B), q[2] / (A * A)).normalize().multiplyScalar(alto + f * 0.03);
			return [q[0] + n.x, q[1] + n.y, q[2] + n.z];
		};
		const largo = 0.5 + rnd() * 0.1;
		const c = mezcla('#ffffff', '#d8d0c0', rnd());
		const N = 5;
		for (let j = 0; j < N; j++) {
			const f0 = 0.02 + (j / N) * largo;
			const f1 = 0.02 + ((j + 1) / N) * largo;
			const w = (x: number) => 0.62 * Math.sqrt(Math.max(0, 1 - Math.pow(x, 2.6)));
			const w0 = w(j / N);
			const w1 = w((j + 1) / N);
			tris.push([p(f0, -w0), p(f0, w0), p(f1, -w1)], [p(f0, w0), p(f1, w1), p(f1, -w1)]);
			cs.push(c, c.clone().multiplyScalar(0.94));
		}
	}
	return triangulos(tris, cs);
}

/** vetas oscuras del coco seco */
function vetas(mitad: 1 | -1) {
	const rnd = azar(mitad > 0 ? 15 : 16);
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let i = 0; i < 58; i++) {
		const th = mitad > 0 ? 0.06 + rnd() * (Math.PI - 0.12) : Math.PI + 0.06 + rnd() * (Math.PI - 0.12);
		const f0 = 0.35 + rnd() * 1.9;
		const largo = 0.18 + rnd() * 0.5;
		const w = 0.012 + rnd() * 0.012;
		const s = 1.006;
		const N = 4;
		const v = rnd() < 0.7 ? mezcla('#7B4E28', '#90602F', rnd()) : mezcla('#CFA067', '#DDB57F', rnd());
		for (let j = 0; j < N; j++) {
			const e0 = Math.sin((Math.PI * j) / N);
			const e1 = Math.sin((Math.PI * (j + 1)) / N);
			const p = (f: number, d: number): V3 => {
				const q = forma(th + d, f);
				return [q[0] * s, q[1] * s, q[2] * s];
			};
			const a0 = f0 + (j / N) * largo;
			const a1 = f0 + ((j + 1) / N) * largo;
			if (a1 > 3) break;
			tris.push([p(a0, -w * e0), p(a0, w * e0), p(a1, -w * e1)], [p(a0, w * e0), p(a1, w * e1), p(a1, -w * e1)]);
			cs.push(v, v);
		}
	}
	return triangulos(tris, cs);
}

export type EstadoFruto = {
	/** 0 verde, 1 seco */
	madurez: number;
	/** 1 cuando todavía es un botón pálido */
	tierno?: number;
	/** el palito donde cuelga */
	tallito?: boolean;
	/** 0 cerrado, 1 abierto por la mitad */
	corte: number;
	/** cuánta agua (0 a 1) y cuánta carne (0 a 1) tiene */
	agua: number;
	carne: number;
	/** cuánta carne ya se comió la esponja */
	comida: number;
	esponja: number;
	/** cara de la esponja */
	esponjaBoca?: number;
	esponjaFeliz?: number;
	/** tallo que cruza la estopa cuando está abierto (0 a 1) */
	tallo: number;
	/** brote que sale por el ojo (0 a 1; más de 0.55 abre hojas) */
	brote: number;
	/** rajaduras en la frente */
	rajas: number;
	raices: number;
	caliz: boolean;
	/** cuánto está ladeado en el mundo, para que el agua quede nivelada */
	ladeo: number;
	cara: EstadoCara;
	burbujas?: number;
	agitar?: number;
};
export const FRUTO_NORMAL: EstadoFruto = {madurez: 0, corte: 0, agua: 0, carne: 0, comida: 0, esponja: 0, tallo: 0, brote: 0, rajas: 0, raices: 0, caliz: true, ladeo: 0, cara: CARA_NORMAL};

function crearEsponja() {
	const g = suelta(bola(1, 6, 0, 1));
	const p = g.attributes.position;
	const rnd = azar(33);
	const huecos = Array.from({length: 46}, (_, i) => {
		const y = 1 - (2 * (i + 0.5)) / 46;
		const a = i * 2.39996;
		return {d: new THREE.Vector3(Math.sqrt(1 - y * y) * Math.sin(a), y, Math.sqrt(1 - y * y) * Math.cos(a)), r: 0.11 + rnd() * 0.09};
	}).filter((h) => !(h.d.z > 0.62 && Math.abs(h.d.x) < 0.5 && h.d.y < 0.22 && h.d.y > -0.62));
	const v = new THREE.Vector3();
	const hondo: number[] = [];
	for (let i = 0; i < p.count; i++) {
		v.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
		let h = 0;
		for (const q of huecos) {
			const d = v.distanceTo(q.d);
			if (d < q.r) h = Math.max(h, suavePaso(q.r, q.r * 0.45, d));
		}
		hondo.push(h);
		const y = v.y;
		// pera: angosta arriba (por donde nace) y gordita abajo
		const cuello = lerp(0.4, 1.06, suavePaso(1, -0.15, y));
		const r = 1 - 0.09 * h + 0.05 * (ruido(v.x * 3 + 5, v.y * 3 + v.z * 2) - 0.5);
		p.setXYZ(i, v.x * r * cuello, y * r, v.z * r * cuello);
	}
	g.computeVertexNormals();
	pintar(g, (_x, y, _z, i) => mezcla('#FFF3B8', '#E2B95E', hondo[i]).multiplyScalar(0.96 + 0.05 * clamp(y * 0.5 + 0.5)));
	const cuerpo = malla(g, new THREE.MeshLambertMaterial({color: '#ffffff', vertexColors: true}));
	const borde = new THREE.Mesh(g.clone(), bas('#8A5A22', {side: THREE.BackSide}));
	borde.scale.setScalar(1.055);
	// carita
	const tinta = bas('#3A2210');
	const blanco = bas('#ffffff');
	const ojos = [-0.27, 0.27].map((x) => {
		const o = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), tinta);
		o.scale.set(0.85, 1.15, 0.35);
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), blanco);
		b.position.set(0.03, 0.045, 0.1);
		o.add(b);
		const f = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.13, 20, 1, 0.25, Math.PI - 0.5), tinta);
		const z = 1.05 * Math.sqrt(1.04 - x * x - 0.0144);
		const todo = grupo(o, f);
		todo.position.set(x * 1.03, -0.12, z);
		todo.rotation.y = Math.asin(x) * 0.9;
		f.position.z = 0.03;
		return {o, f, todo};
	});
	const m = bas('#8E2430', {side: THREE.DoubleSide});
	const mb = bas('#3A2210', {side: THREE.DoubleSide});
	const ml = bas('#FF7F8C', {side: THREE.DoubleSide});
	const borde2 = new Tira(mb, 0);
	const dentro = new Tira(m, 0);
	const lengua = new Tira(ml, 0);
	const cach = [-0.47, 0.47].map((x) => {
		const c = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), bas('#FF9A8A', {transparent: true, opacity: 0.75, depthWrite: false}));
		c.scale.y = 0.65;
		c.position.set(x * 1.02, -0.3, 1.05 * Math.sqrt(1.04 - x * x - 0.09) + 0.012);
		c.rotation.y = Math.asin(x) * 0.9;
		return c;
	});
	const caraG = grupo(ojos[0].todo, ojos[1].todo, borde2.mesh, dentro.mesh, lengua.mesh, ...cach);
	const raiz = grupo(cuerpo, borde, caraG);
	const zE = (x: number, y: number) => 1.045 * Math.sqrt(Math.max(0.01, 1.04 - x * x - y * y));
	return {
		raiz,
		cara(boca: number, feliz: number, t: number) {
			const cierra = feliz > 0.5 || t % 2.7 < 0.1;
			ojos.forEach((o) => {
				o.o.visible = !cierra;
				o.f.visible = cierra;
			});
			const a = clamp(boca);
			const W = 0.2 + 0.05 * a;
			const H = 0.03 + 0.3 * a;
			const red = (u: number) => Math.sqrt(Math.max(0, 1 - u * u));
			const y0 = -0.33;
			const sup = (u: number) => y0 + 0.08 * u * u + 0.12 * H * red(u);
			const inf = (u: number) => y0 + 0.08 * u * u - 0.88 * H * red(u);
			borde2.poner((u) => [u * (W + 0.03), sup(u) + 0.028, inf(u) - 0.028], (x, y) => zE(x, y) + 0.01);
			dentro.poner((u) => [u * W, sup(u), inf(u)], (x, y) => zE(x, y) + 0.018);
			lengua.poner((u) => [u * 0.7 * W, inf(u * 0.7) + 0.005 + (sup(u * 0.7) - inf(u * 0.7)) * 0.45 * red(u), inf(u * 0.7) + 0.005], (x, y) => zE(x, y) + 0.026);
			lengua.mesh.visible = a > 0.15;
		},
	};
}

/** hoja tierna del brote: larga, doblada por el centro */
function hojaBrote() {
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	const N = 9;
	const eje = (s: number): V3 => [0, s * 0.93 - 0.42 * s * s * s, 0.62 * s * s];
	const ancho = (s: number) => 0.155 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + s * 0.94)), 0.72);
	for (let i = 0; i < N; i++) {
		const s0 = i / N;
		const s1 = (i + 1) / N;
		const a = eje(s0);
		const b = eje(s1);
		const w0 = ancho(s0);
		const w1 = i === N - 1 ? 0 : ancho(s1);
		for (const l of [1, -1]) {
			const p: V3 = [a[0] + w0 * l, a[1] + w0 * 0.12, a[2] - w0 * 0.38];
			const q: V3 = [b[0] + w1 * l, b[1] + w1 * 0.12, b[2] - w1 * 0.38];
			const c = mezcla('#4FA83D', '#A8DB5A', s0 * 0.8 + (l > 0 ? 0.12 : 0));
			tris.push([a, p, b], [p, q, b]);
			cs.push(c, c.clone().multiplyScalar(0.95));
		}
	}
	return triangulos(tris, cs);
}

/** el brote: una punta que sale, se estira y abre hojas */
function crearBrote() {
	const SEG = 12;
	const LAD = 7;
	const g = new THREE.BufferGeometry();
	const pos = new THREE.BufferAttribute(new Float32Array((SEG + 1) * (LAD + 1) * 3), 3);
	const cc = new Float32Array((SEG + 1) * (LAD + 1) * 3);
	g.setAttribute('position', pos);
	const ix: number[] = [];
	for (let i = 0; i < SEG; i++)
		for (let j = 0; j < LAD; j++) {
			const a = i * (LAD + 1) + j;
			ix.push(a, a + LAD + 1, a + 1, a + 1, a + LAD + 1, a + LAD + 2);
		}
	g.setIndex(ix);
	for (let i = 0; i <= SEG; i++) {
		const c = mezcla('#FBF7DC', '#7CC64A', suavePaso(0.12, 0.6, i / SEG));
		for (let j = 0; j <= LAD; j++) {
			const k = (i * (LAD + 1) + j) * 3;
			cc[k] = c.r;
			cc[k + 1] = c.g;
			cc[k + 2] = c.b;
		}
	}
	g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
	const lanza = malla(g, lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide}));
	lanza.frustumCulled = false;
	const gh = hojaBrote();
	const mh = lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide});
	const hojas = [0, 1, 2, 3, 4].map((i) => {
		const h = malla(gh, mh);
		return {h, i, g: grupo(h)};
	});
	const raiz = grupo(lanza, ...hojas.map((h) => h.g));
	return {
		raiz,
		actualizar(b: number, t: number, viento: number) {
			raiz.visible = b > 0.002;
			if (!raiz.visible) return;
			const L = lerp(0.02, 0.2, prog(b, 0, 0.2)) + lerp(0, 0.42, prog(b, 0.2, 0.75));
			const grueso = lerp(0.03, 0.062, prog(b, 0, 0.35));
			const eje = (s: number): V3 => {
				const x = 0.03 * Math.sin(t * 2.3 + s * 2) * viento * s;
				return [x, L * (0.55 * s + 0.45 * s * s), L * (0.62 * s - 0.42 * s * s)];
			};
			for (let i = 0; i <= SEG; i++) {
				const s = i / SEG;
				const p = eje(s);
				const q = eje(Math.min(1, s + 0.02));
				const r0 = eje(Math.max(0, s - 0.02));
				const ta = new THREE.Vector3(q[0] - r0[0], q[1] - r0[1], q[2] - r0[2]).normalize();
				const u = new THREE.Vector3(1, 0, 0);
				const v = new THREE.Vector3().crossVectors(ta, u).normalize();
				const r = grueso * Math.pow(Math.max(0, 1 - Math.pow(s, 2.2)), 0.8) * (1 + 0.35 * Math.exp(-s * 14));
				for (let j = 0; j <= LAD; j++) {
					const a = (j / LAD) * TAU;
					pos.setXYZ(i * (LAD + 1) + j, p[0] + (u.x * Math.cos(a) + v.x * Math.sin(a)) * r, p[1] + (u.y * Math.cos(a) + v.y * Math.sin(a)) * r, p[2] + (u.z * Math.cos(a) + v.z * Math.sin(a)) * r);
				}
			}
			pos.needsUpdate = true;
			g.computeVertexNormals();
			hojas.forEach(({g: q, h, i}) => {
				const k = easeOutBack(prog(b, 0.5 + i * 0.07, 0.78 + i * 0.055), 1.4);
				q.visible = b > 0.5 + i * 0.07;
				const p = eje(0.42 + i * 0.13);
				q.position.set(...p);
				q.rotation.set(0, i * 2.4 + 0.5, 0);
				h.rotation.x = lerp(0, 0.5 - i * 0.09, clamp(k)) + 0.06 * Math.sin(t * 2.6 + i * 1.7) * viento;
				h.scale.setScalar(Math.max(0.001, k * (0.66 - i * 0.045)));
			});
		},
	};
}

/** rajaduras que salen del ojo de la frente */
function crearRajas() {
	const rnd = azar(47);
	const m = bas('#3B1F0E', {side: THREE.DoubleSide});
	const o = SITIOS_FRUTO[2].p;
	const lineas = [0.35, 1.15, 2.0, 2.85, 3.75, 4.6, 5.5].map((a, n) => {
		const N = 6;
		const pts: [number, number][] = [];
		const largo = 0.17 + rnd() * 0.13;
		for (let i = 0; i <= N; i++) {
			const r = 0.05 + (i / N) * largo;
			const lado = (i % 2 ? 1 : -1) * (0.008 + rnd() * 0.02) * (i > 0 && i < N ? 1 : 0);
			const giro = a + 0.25 * Math.sin(n * 2.1) * (i / N);
			pts.push([o[0] + Math.cos(giro) * r * 1.15 - Math.sin(giro) * lado, o[1] + Math.sin(giro) * r + Math.cos(giro) * lado]);
		}
		const pos: number[] = [];
		const z = (x: number, y: number) => zFruto(x, Math.min(y, B * 0.955)) * 1.012 + 0.006;
		for (let i = 0; i < N; i++) {
			const [x0, y0] = pts[i];
			const [x1, y1] = pts[i + 1];
			const dx = x1 - x0;
			const dy = y1 - y0;
			const q = Math.hypot(dx, dy) || 1;
			const w0 = 0.017 * (1 - i / N);
			const w1 = 0.017 * (1 - (i + 1) / N);
			const A1 = [x0 - (dy / q) * w0, y0 + (dx / q) * w0];
			const B1 = [x0 + (dy / q) * w0, y0 - (dx / q) * w0];
			const C1 = [x1 - (dy / q) * w1, y1 + (dx / q) * w1];
			const D1 = [x1 + (dy / q) * w1, y1 - (dx / q) * w1];
			for (const v of [A1, B1, C1, B1, D1, C1]) pos.push(v[0], v[1], z(v[0], v[1]));
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		return {mesh: new THREE.Mesh(g, m), n, total: N * 6};
	});
	return {
		raiz: grupo(...lineas.map((l) => l.mesh)),
		actualizar(k: number) {
			lineas.forEach((l) => {
				const q = prog(k, (l.n % 4) * 0.1, 0.65 + (l.n % 4) * 0.1);
				l.mesh.visible = q > 0.02;
				l.mesh.geometry.setDrawRange(0, Math.round((l.total / 6) * q) * 6);
			});
		},
	};
}

export function crearFruto() {
	const mPiel = lam('#6CBF3F', {vertexColors: true});
	const mCaliz = lam('#A9A252', {vertexColors: true, side: THREE.DoubleSide});
	const mVetas = lam('#ffffff', {vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false});
	const mEstopa = lam('#F3E7BE', {vertexColors: true, side: THREE.DoubleSide});
	const mFibra = lam('#F3E7BE', {vertexColors: true, side: THREE.DoubleSide});
	const mOrilla = lam('#5AA535', {vertexColors: true, side: THREE.DoubleSide});
	const mDura = lam('#D9C08A', {vertexColors: true, side: THREE.DoubleSide});
	const mCarne = lam('#FFFFFF', {side: THREE.DoubleSide, flatShading: false, emissive: '#6E6A62', emissiveIntensity: 0.5});

	const entero = malla(piel(0, NT), mPiel);
	const atras = malla(piel(NT / 2, NT), mPiel);
	const frente = malla(piel(0, NT / 2), mPiel);
	const contornoNegro = new THREE.Mesh(piel(0, NT), bas('#2A1A12', {side: THREE.BackSide}));
	contornoNegro.scale.set(1.05, 1.042, 1.05);
	const calizM = malla(caliz(), mCaliz);
	const tallito = malla(new THREE.CylinderGeometry(0.036, 0.055, 0.13, 7).translate(0, B * 0.97 + 0.05, 0), mCaliz);
	pintar(tallito.geometry as THREE.BufferGeometry, () => col('#ffffff'));
	const vetasF = malla(vetas(1), mVetas, false);
	const vetasA = malla(vetas(-1), mVetas, false);

	// ---- cara del corte ----
	const orillaG = anillo((k) => contorno[k % M], (k) => enEstopa(k, 0.075), 0.0, () => col('#ffffff'));
	const estopaG = anillo((k) => enEstopa(k, 0.07), (k) => enCirculo(k, RN), -0.0006, (k) => {
		const v = 0.95 + 0.07 * ruido(k * 0.6, 3);
		return new THREE.Color(v, v, v);
	});
	const fibrasG = fibras(240, 0.0012);
	const duraG = anillo((k) => enCirculo(k, RN), (k) => enCirculo(k, RS - 0.002), 0.002, () => col('#ffffff'));
	const corteFijo = () => grupo(malla(orillaG, mOrilla), malla(estopaG, mEstopa), malla(fibrasG, mFibra, false), malla(duraG, mDura, false));
	const caraCorte = corteFijo();
	caraCorte.traverse((o) => (o.receiveShadow = false));
	// anillo de carne (cambia de grueso)
	const carneG = new THREE.BufferGeometry();
	const carneP = new THREE.BufferAttribute(new Float32Array((M + 1) * 2 * 3), 3);
	carneG.setAttribute('position', carneP);
	{
		const n = new Float32Array((M + 1) * 2 * 3);
		for (let i = 0; i < (M + 1) * 2; i++) n[i * 3 + 2] = 1;
		carneG.setAttribute('normal', new THREE.BufferAttribute(n, 3));
		const ix: number[] = [];
		for (let k = 0; k < M; k++) ix.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 2, k * 2 + 1, k * 2 + 3);
		carneG.setIndex(ix);
	}
	const carneAnillo = malla(carneG, mCarne, false);
	carneAnillo.frustumCulled = false;
	// hueco de atrás (media esfera hundida)
	const NF = 22;
	const NH = 22;
	const huecoG = new THREE.BufferGeometry();
	const huecoP = new THREE.BufferAttribute(new Float32Array((NF + 1) * (NH + 1) * 3), 3);
	const huecoC = new THREE.BufferAttribute(new Float32Array((NF + 1) * (NH + 1) * 3), 3);
	huecoG.setAttribute('position', huecoP);
	huecoG.setAttribute('color', huecoC);
	{
		const ix: number[] = [];
		for (let i = 0; i < NF; i++)
			for (let j = 0; j < NH; j++) {
				const a = i * (NH + 1) + j;
				ix.push(a, a + 1, a + NH + 1, a + 1, a + NH + 2, a + NH + 1);
			}
		huecoG.setIndex(ix);
	}
	const hueco = malla(huecoG, new THREE.MeshLambertMaterial({color: '#ffffff', vertexColors: true, side: THREE.DoubleSide, emissive: '#4A3A2E', emissiveIntensity: 0.55}));
	hueco.castShadow = hueco.receiveShadow = false;
	hueco.frustumCulled = false;

	// ---- agua ----
	const NA = 40;
	const mAgua = bas('#5CCBF2', {transparent: true, opacity: 0.66, depthWrite: false, side: THREE.DoubleSide});
	const mAguaArriba = bas('#C6F4FF', {transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide});
	const mBrillo = bas('#FFFFFF', {transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide});
	const plano = (n: number) => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * 3), 3));
		const ix: number[] = [];
		for (let i = 0; i < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
		g.setIndex(ix);
		return g;
	};
	const aguaF = new THREE.Mesh(plano(NA), mAgua);
	const aguaA = new THREE.Mesh(plano(NA), mAguaArriba);
	const aguaL = new THREE.Mesh(plano(NA), mBrillo);
	[aguaF, aguaA, aguaL].forEach((m, i) => {
		m.frustumCulled = false;
		m.renderOrder = 3 + i;
	});
	const burb = new Copias(new THREE.SphereGeometry(1, 10, 8), bas('#FFFFFF', {transparent: true, opacity: 0.72, depthWrite: false}), 26);
	burb.mesh.renderOrder = 7;
	const rb = azar(71);
	const db = Array.from({length: 26}, () => ({x: (rb() * 2 - 1) * 0.8, v: 0.35 + rb() * 0.5, f: rb(), r: 0.007 + rb() * 0.012, z: rb()}));
	const aguaG = grupo(aguaF, aguaA, aguaL, burb.mesh);
	aguaG.position.set(...CENTRO);

	// ---- esponja, embrión y tallo ----
	const esponja = crearEsponja();
	const poro = malla(new THREE.CapsuleGeometry(0.03, 0.05, 4, 10).translate(0, CENTRO[1] + RS + 0.004, 0.004), lam('#FFF3C4', {emissive: '#6A5A30'}), false);
	poro.scale.z = 0.4;
	const talloG = malla(new THREE.CylinderGeometry(0.55, 1, 1, 9, 1).translate(0, 0.5, 0), lam('#EAF3B4', {emissive: '#55602A', emissiveIntensity: 0.6}));
	const talloP = malla(new THREE.ConeGeometry(0.55, 1, 9).translate(0, 0.5, 0), lam('#9CD460', {emissive: '#3C5A22', emissiveIntensity: 0.6}));

	const interior = grupo(atras, caraCorte, carneAnillo, hueco, aguaG, esponja.raiz, poro, talloG, talloP);
	const tapa = grupo(frente, corteFijo());
	const tapaDisco = new THREE.Mesh(new THREE.CircleGeometry(RS, 40), bas('#7A4A2A', {side: THREE.DoubleSide}));
	tapaDisco.position.set(CENTRO[0], CENTRO[1], 0.001);
	tapa.add(tapaDisco);
	const cara = crearCara(zFruto, '#5BA835');
	const brote = crearBrote();
	brote.raiz.position.set(0, SITIOS_FRUTO[2].p[1] + 0.005, zFruto(0, SITIOS_FRUTO[2].p[1]) - 0.015);
	const rajas = crearRajas();
	const agujero = new THREE.Mesh(new THREE.CircleGeometry(0.078, 9), bas('#2B160C'));
	agujero.position.set(0, SITIOS_FRUTO[2].p[1], zFruto(0, SITIOS_FRUTO[2].p[1]) + 0.012);
	agujero.rotation.x = -0.42;
	const raicesM = grupo();
	const rr = azar(3);
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * TAU + rr() * 0.4;
		const l = 0.3 + rr() * 0.2;
		const pts = [0, 0.33, 0.66, 1].map((s) => new THREE.Vector3(Math.cos(a) * (0.2 + l * s * 0.9), -B * 0.86 - 0.1 * s - l * 0.6 * s * s, Math.sin(a) * (0.2 + l * s * 0.9)));
		const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.018, 5);
		const pp = tubo.attributes.position;
		for (let k = 0; k < pp.count; k++) {
			const s = Math.floor(k / 6) / 8;
			const c = pts[0].clone().lerp(pts[3], s);
			pp.setXYZ(k, lerp(pp.getX(k), c.x, s * 0.3), pp.getY(k), lerp(pp.getZ(k), c.z, s * 0.3));
		}
		raicesM.add(malla(tubo, lam('#F4E3B8')));
	}

	const cascaron = grupo(entero, contornoNegro, calizM, tallito, vetasF, vetasA);
	const raiz = grupo(cascaron, interior, tapa, cara.raiz, brote.raiz, rajas.raiz, agujero, raicesM);

	const grosor = (psi: number, carne: number, comida: number) => {
		const fr = carne * 1.32 * Math.PI;
		let e = CARNE * suavePaso(fr, fr - 1.05, psi) * lerp(0.4, 1, carne);
		if (comida > 0) e *= clamp(1 - comida * (0.86 + 0.14 * Math.sin(psi * 11)));
		return e;
	};
	let huella = '';

	return {
		raiz,
		cara,
		interior,
		actualizar(e: EstadoFruto, t: number) {
			const m = clamp(e.madurez);
			mPiel.color.copy(m < 0.5 ? mezcla('#6FC23F', '#C2A93E', m * 2) : mezcla('#C2A93E', '#B07A42', m * 2 - 1));
			if (e.tierno) mPiel.color.lerp(col('#E6EDB0'), clamp(e.tierno) * 0.85);
			mCaliz.color.copy(mezcla('#B7B45C', '#8E6A3C', m));
			mEstopa.color.copy(mezcla('#F7EFCF', '#C9934F', m));
			mFibra.color.copy(mezcla('#EADDAE', '#A8733A', m));
			mOrilla.color.copy(mezcla('#5AA535', '#7C5228', m));
			mDura.color.copy(mezcla('#E3CE96', '#5E3417', clamp(m * 1.2 + e.carne * 0.75)));
			mVetas.opacity = suavePaso(0.35, 1, m);
			vetasA.visible = m > 0.36;
			cara.mParpado.color.copy(m < 0.5 ? mezcla('#58A433', '#A08A30', m * 2) : mezcla('#A08A30', '#8C5E30', m * 2 - 1));
			const abierto = e.corte > 0.001;
			vetasF.visible = m > 0.36 && !abierto;
			entero.visible = !abierto;
			interior.visible = abierto;
			tapa.visible = abierto && e.corte < 0.999;
			calizM.visible = e.caliz;
			tallito.visible = e.caliz && (e.tallito ?? true);
			if (tapa.visible) {
				const k = e.corte;
				tapa.position.set(-0.95 * k * k - 0.15 * k, -0.5 * k * k * 1.6, 0.6 * k);
				tapa.rotation.set(0.6 * k, -1.5 * k, 0.9 * k * k);
				tapa.scale.setScalar(Math.max(0.001, 1 - 0.9 * suavePaso(0.45, 1, k)));
			}
			if (abierto) {
				const h = `${e.carne.toFixed(3)}|${e.comida.toFixed(3)}|${m.toFixed(2)}`;
				if (h !== huella) {
					huella = h;
					for (let k = 0; k <= M; k++) {
						const a = angulos[k % M];
						const psi = Math.acos(clamp(-Math.sin(a), -1, 1));
						const r = RS - grosor(psi, e.carne, e.comida);
						carneP.setXYZ(k * 2, Math.cos(a) * RS, CENTRO[1] + Math.sin(a) * RS, 0.0015);
						carneP.setXYZ(k * 2 + 1, Math.cos(a) * r, CENTRO[1] + Math.sin(a) * r, 0.0015);
					}
					carneP.needsUpdate = true;
					const cc = new THREE.Color();
					const cafe = mezcla('#D8BE86', '#6B4022', clamp(m * 1.2 + e.carne * 0.75));
					const blanco = col('#FFFDF6');
					for (let i = 0; i <= NF; i++)
						for (let j = 0; j <= NH; j++) {
							const psi = (i / NF) * Math.PI;
							const th = (j / NH) * Math.PI;
							const g = grosor(psi, e.carne, e.comida);
							const r = RS - g;
							const k = i * (NH + 1) + j;
							huecoP.setXYZ(k, Math.sin(psi) * Math.cos(th) * r, CENTRO[1] - Math.cos(psi) * r, -Math.sin(psi) * Math.sin(th) * r - 0.0005);
							cc.copy(cafe).lerp(blanco, suavePaso(0.001, 0.016, g));
							huecoC.setXYZ(k, cc.r, cc.g, cc.b);
						}
					huecoP.needsUpdate = huecoC.needsUpdate = true;
					huecoG.computeVertexNormals();
				}
				// ---- agua: siempre nivelada con el mundo ----
				aguaG.visible = e.agua > 0.005;
				aguaG.rotation.z = -e.ladeo;
				const R = RS - 0.004;
				const nivel = lerp(-R * 0.985, R * 0.9, e.agua);
				const ag = 0.006 + 0.03 * (e.agitar ?? 0);
				const onda = (x: number) => ag * (Math.sin(x * 15 + t * 7) + 0.6 * Math.sin(x * 27 - t * 9.5));
				const X = nivel >= 0 ? R : Math.sqrt(Math.max(0, R * R - nivel * nivel));
				const pf = aguaF.geometry.attributes.position as THREE.BufferAttribute;
				const pa = aguaA.geometry.attributes.position as THREE.BufferAttribute;
				const pl = aguaL.geometry.attributes.position as THREE.BufferAttribute;
				const Xs = Math.sqrt(Math.max(0, R * R - nivel * nivel));
				for (let i = 0; i <= NA; i++) {
					const u = Math.sin(((i / NA) * 2 - 1) * (Math.PI / 2));
					const x = u * X;
					const c = Math.sqrt(Math.max(0, R * R - x * x));
					const alto = Math.min(nivel + onda(x), c);
					pf.setXYZ(i * 2, x, Math.max(-c, alto), -0.002);
					pf.setXYZ(i * 2 + 1, x, -c, -0.002);
					const xs = u * Xs;
					const y = nivel + onda(xs);
					pa.setXYZ(i * 2, xs, y, -0.003);
					pa.setXYZ(i * 2 + 1, xs, y, -Math.sqrt(Math.max(0, Xs * Xs - xs * xs)));
					pl.setXYZ(i * 2, xs, y + 0.004, 0);
					pl.setXYZ(i * 2 + 1, xs, y - 0.006, 0);
				}
				pf.needsUpdate = pa.needsUpdate = pl.needsUpdate = true;
				const nb = e.burbujas ?? 0;
				burb.poner((i, o) => {
					if (nb <= 0.01 || i > 26 * nb) return false;
					const d = db[i];
					const k = (d.f + t * d.v) % 1;
					const x = d.x * Xs + 0.02 * Math.sin(t * 5 + i);
					const y0 = -Math.sqrt(Math.max(0, R * R - x * x)) * 0.92;
					const y = lerp(y0, nivel - 0.01, k);
					if (y0 > nivel) return false;
					o.position.set(x, y, -0.02 - d.z * 0.08);
					o.scale.setScalar(d.r * (0.7 + 0.6 * k) * (1 - suavePaso(0.94, 1, k)));
				});
				// ---- esponja ----
				const s = e.esponja;
				esponja.raiz.visible = s > 0.01;
				if (s > 0.01) {
					const alto = 0.03 + 0.27 * s;
					const ancho = 0.026 + 0.262 * s;
					const lat = 1 + 0.02 * Math.sin(t * 5.2);
					esponja.raiz.scale.set(ancho * lat, alto / lat, ancho * 0.62);
					esponja.raiz.position.set(0, CENTRO[1] + RS - alto * 0.97, 0.012);
					esponja.cara(e.esponjaBoca ?? 0, e.esponjaFeliz ?? 0, t);
				}
				poro.visible = e.carne > 0.35;
				const y0 = CENTRO[1] + RS + 0.012;
				const largo = (B * 0.97 - y0 + 0.1) * e.tallo;
				talloG.visible = talloP.visible = e.tallo > 0.02;
				talloG.position.set(0, y0, 0.004);
				talloG.scale.set(0.04, Math.max(0.001, largo * 0.72), 0.03);
				talloP.position.set(0, y0 + largo * 0.72, 0.004);
				talloP.scale.set(0.04, Math.max(0.001, largo * 0.34), 0.03);
			}
			cara.actualizar({...e.cara, sitios: e.cara.sitios ?? (abierto ? SITIOS_CORTE : SITIOS_FRUTO), boca: abierto ? 0 : e.cara.boca, cachetes: abierto ? 0 : e.cara.cachetes}, t);
			brote.actualizar(abierto ? 0 : e.brote, t, 1);
			agujero.visible = !abierto && e.brote > 0.24;
			rajas.raiz.visible = !abierto;
			rajas.actualizar(e.rajas);
			raicesM.visible = e.raices > 0.01;
			raicesM.scale.setScalar(Math.max(0.001, 0.55 + 0.45 * e.raices));
		},
	};
}

/** coco verde chiquito con cara (los hijos de la palmera nueva) */
export function crearCoquito(color: string) {
	const cuerpo = malla(piel(0, NT), lam(color, {vertexColors: true}));
	const borde = new THREE.Mesh(piel(0, NT), bas('#2A1A12', {side: THREE.BackSide}));
	borde.scale.set(1.06, 1.05, 1.06);
	const c = malla(caliz(), lam('#B7B45C', {vertexColors: true, side: THREE.DoubleSide}));
	const cara = crearCara(zFruto, '#4E9A30');
	return {
		raiz: grupo(cuerpo, borde, c, cara.raiz),
		actualizar(e: EstadoCara, t: number) {
			cara.actualizar({...e, sitios: SITIOS_FRUTO}, t);
		},
	};
}
