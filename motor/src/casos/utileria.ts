import * as THREE from 'three';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../banco/figuras';
import {letra, letrero, redondo} from '../banco/lobby';
import {malla, pieza, Pinturas, suaveRedonda} from '../banco/monito';
import {Copias, TAU, type V3} from '../coco/base';
import {Estallido} from '../coco/efectos';
import {azar, clamp, lerp} from '../util';
import {DORADO, linea, vuelta} from './elenco';

/* Cosas de la serie: lupa gigante, máquina de niebla, joyas, paraguas, huella, cartel de «se busca»… */

export const PU = new Pinturas();
const ACERO = '#D9DDE8';

/** lupa gigante; adentro puede verse un ojo enorme. Se agarra del mango (el origen) */
export class Lupa {
	g = new THREE.Group();
	private ojo = new THREE.Group();
	private iris = new THREE.Group();
	private parpado: THREE.Mesh;
	centro: P2;
	constructor(p: Pinturas, public r = 0.21) {
		const cy = 0.2 + r;
		this.centro = [0, cy];
		this.g.add(linea(p, [[0, -0.1], [0, 0.1]], 0.062, '#8E5A2B', 0, 0.026), linea(p, [[0, 0.1], [0, 0.2]], 0.034, DORADO, 0.4, 0.022));
		this.g.add(malla(trazo([[-0.014, -0.08], [-0.014, 0.08]], 0.012), p.de('#C98A4B'), 0.8));
		this.g.add(malla(geo(sElipse(r, r, 0, cy)), p.de('#CDEFFF', 0.3), 1));
		const o = this.ojo;
		o.add(malla(geo(sElipse(r * 0.8, r * 0.86)), p.de(TINTA), 0), malla(geo(sElipse(r * 0.72, r * 0.78)), p.de('#FFFFFF'), 0.4));
		this.iris.add(malla(geo(sElipse(r * 0.42, r * 0.45)), p.de('#3FA36B'), 0), malla(geo(sElipse(r * 0.25, r * 0.27)), p.de(TINTA), 0.4), malla(geo(sElipse(r * 0.1, r * 0.11, r * 0.13, r * 0.15)), p.de('#FFFFFF'), 0.8), malla(geo(sElipse(r * 0.05, r * 0.05, -r * 0.1, -r * 0.12)), p.de('#FFFFFF'), 0.8));
		this.iris.position.z = 0.8 * CAPA;
		this.parpado = malla(geo(sSuave([[-r * 0.8, 0], [-r * 0.6, r * 0.66], [0, r * 0.92], [r * 0.6, r * 0.66], [r * 0.8, 0], [0, r * 0.2]], 40, 0.5)), p.de('#F6D2AC'), 1.8);
		o.add(this.iris, this.parpado);
		o.position.set(0, cy, 1.2 * CAPA);
		o.visible = false;
		this.g.add(o);
		const a = vuelta(r, r, 0, cy, 40);
		this.g.add(malla(trazo(a, 0.066), p.de(TINTA), 3.6), malla(trazo(a, 0.036), p.de(DORADO), 4), malla(trazo(arco([-r * 0.62, cy + r * 0.3], [-r * 0.45, cy + r * 0.62], [-r * 0.12, cy + r * 0.7], 8), 0.024), p.de('#FFFFFF', 0.85), 3.4), malla(geo(sElipse(0.016, 0.012, r * 0.1, cy + r * 0.68)), p.de('#FFFFFF', 0.85), 3.4));
	}
	/** ojo enorme (0 a 1); hacia dónde mira y cuánto lo cierra */
	ve(k: number, x = 0, y = 0, cierra = 0) {
		this.ojo.visible = k > 0.02;
		if (!this.ojo.visible) return;
		this.ojo.scale.set(k, k, 1);
		this.iris.position.x = x * this.r * 0.26;
		this.iris.position.y = y * this.r * 0.24;
		this.parpado.visible = cierra > 0.02;
		this.parpado.scale.y = Math.max(0.01, cierra);
		this.parpado.position.y = this.r * 0.5 * (1 - cierra);
	}
}

/** llave antigua con cabeza de corazón */
export function llave(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const cz = [...arco([0, 0.02], [-0.11, 0.09], [-0.055, 0.15], 8), ...arco([-0.055, 0.15], [-0.01, 0.17], [0, 0.125], 6).slice(1), ...arco([0, 0.125], [0.01, 0.17], [0.055, 0.15], 6).slice(1), ...arco([0.055, 0.15], [0.11, 0.09], [0, 0.02], 8).slice(1)];
	const palo: P2[] = [[0, 0.02], [0, -0.24]];
	const d1: P2[] = [[0, -0.225], [0.075, -0.225]];
	const d2: P2[] = [[0, -0.165], [0.055, -0.165]];
	for (const [w, c, z] of [[0.052, TINTA, 0], [0.027, DORADO, 0.4]] as [number, string, number][]) for (const s of [cz, palo, d1, d2]) g.add(malla(trazo(s, w), p.de(c), z));
	g.add(pieza(p, sElipse(0.027, 0.02, 0, 0.0), DORADO, 0.6, 0.012), malla(trazo([[-0.006, -0.05], [-0.006, -0.13]], 0.008), p.de('#FFF1BF'), 1.4));
	g.scale.set(k, k, 1);
	return g;
}

/** plumero de colores */
export function plumero(p: Pinturas) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, -0.1], [0, 0.16]], 0.03, '#C98A4B', 0));
	const cs = ['#FF8FA8', '#FFC93C', '#7FE0F0', '#C7A5FF', '#8DE3A0'];
	for (let i = 0; i < 5; i++) {
		const a = (i - 2) * 0.34;
		const s = pieza(p, sSuave([[-0.02, 0], [-0.065, 0.13], [-0.03, 0.25], [0.03, 0.25], [0.065, 0.13], [0.02, 0]], 30, 0.5), cs[i], 1 + (2 - Math.abs(i - 2)) * 1.4, 0.016);
		s.position.y = 0.15;
		s.rotation.z = -a;
		s.add(malla(trazo([[0, 0.05], [0, 0.2]], 0.01), p.de('#FFFFFF', 0.7), 1));
		g.add(s);
	}
	return g;
}

/** llama de vela o cerillo: baila sola */
export class Llama {
	g = new THREE.Group();
	private f = new THREE.Group();
	private luz: THREE.Mesh;
	constructor(p: Pinturas, k = 1, private halo = 1.1) {
		this.f.add(pieza(p, sSuave([[0, 0], [-0.045, 0.045], [-0.035, 0.1], [0, 0.17], [0.035, 0.1], [0.045, 0.045]], 30, 0.5), '#FF9A2E', 0, 0.012), malla(geo(sSuave([[0, 0.014], [-0.024, 0.04], [0, 0.1], [0.024, 0.04]], 24, 0.5)), p.de('#FFF3A8'), 1));
		this.luz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#FFB347', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
		this.luz.position.set(0, 0.07, -0.004);
		this.luz.renderOrder = 5;
		this.f.scale.set(k, k, 1);
		this.g.add(this.f, this.luz);
	}
	poner(t: number, k = 1) {
		const b = 1 + 0.09 * Math.sin(t * 17) + 0.06 * Math.sin(t * 29 + 1);
		this.f.visible = k > 0.02;
		this.f.scale.y = b * k * Math.abs(this.f.scale.x);
		this.f.rotation.z = 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 21);
		this.luz.scale.setScalar(this.halo * (0.93 + 0.07 * b) * Math.max(0.001, k));
		(this.luz.material as THREE.MeshBasicMaterial).opacity = 0.62 * k;
	}
}

/** candelero con su vela */
export class Vela {
	g = new THREE.Group();
	llama: Llama;
	constructor(p: Pinturas) {
		this.g.add(malla(trazo(arco([0.05, 0.0], [0.15, 0.03], [0.07, -0.05], 8), 0.04), p.de(TINTA)), malla(trazo(arco([0.05, 0.0], [0.15, 0.03], [0.07, -0.05], 8), 0.018), p.de(DORADO), 0.4));
		this.g.add(pieza(p, sSuave([[-0.12, 0.02], [0, 0.0], [0.12, 0.02], [0.08, -0.035], [0, -0.045], [-0.08, -0.035]], 30, 0.4), DORADO, 0.6, 0.016), pieza(p, sCaja(0.056, 0.17, 0.012, 0, 0.09), '#FFF8E7', 1.4, 0.014));
		this.g.add(malla(geo(sSuave([[-0.028, 0.17], [0.028, 0.17], [0.028, 0.12], [0.012, 0.105], [0.0, 0.13], [-0.014, 0.115], [-0.028, 0.14]], 30, 0.4)), p.de('#FFE6A8'), 2.2));
		this.llama = new Llama(p, 1, 1.5);
		this.llama.g.position.set(0, 0.18, 2 * CAPA);
		this.g.add(this.llama.g);
	}
}

/** paraguas de colores: cerrado parece bastón; al abrirse, sorpresa. Se agarra del puño (el origen) */
export class Paraguas {
	g = new THREE.Group();
	private tela = new THREE.Group();
	private plegado = new THREE.Group();
	constructor(p: Pinturas) {
		const gancho = [...arco([0.0, 0.0], [0.0, -0.13], [0.06, -0.13], 8), ...arco([0.06, -0.13], [0.115, -0.13], [0.115, -0.06], 6).slice(1)];
		this.g.add(malla(trazo(gancho, 0.056), p.de(TINTA)), malla(trazo(gancho, 0.03), p.de('#C98A4B'), 0.4), linea(p, [[0, 0], [0, 0.86]], 0.02, ACERO, 0.2));
		this.plegado.add(pieza(p, sSuave([[-0.05, 0.16], [-0.075, 0.24], [-0.045, 0.55], [0, 0.82], [0.045, 0.55], [0.075, 0.24], [0.05, 0.16], [0, 0.2]], 50, 0.4), '#E8505B', 1, 0.018), malla(trazo([[-0.02, 0.24], [-0.004, 0.74]], 0.014), p.de('#FFC93C'), 2), malla(trazo([[0.03, 0.24], [0.012, 0.7]], 0.014), p.de('#FFC93C'), 2), malla(trazo([[-0.066, 0.32], [0.066, 0.3]], 0.024), p.de(TINTA), 2.4));
		this.g.add(this.plegado);
		// abierto: cinco gajos con orilla ondeada
		const R = 0.66;
		const domo = (x: number) => 0.44 * Math.sqrt(Math.max(0, 1 - (x / R) ** 2));
		const cs = ['#E8505B', '#FFC93C', '#E8505B', '#FFC93C', '#E8505B'];
		const cortes = [-R, -0.43, -0.15, 0.15, 0.43, R];
		const todo: P2[] = [];
		for (let i = 0; i <= 40; i++) todo.push([lerp(-R, R, i / 40), domo(lerp(-R, R, i / 40))]);
		for (let k = 4; k >= 0; k--) todo.push(...arco([cortes[k + 1], 0], [(cortes[k] + cortes[k + 1]) / 2, 0.09], [cortes[k], 0], 6).slice(1));
		this.tela.add(pieza(p, sPuntos(todo.slice(0, -1)), '#E8505B', 0, 0.024));
		cs.forEach((c, k) => {
			const a = cortes[k];
			const b = cortes[k + 1];
			const f = (x: number, q: number): P2 => [x * Math.sqrt(1 - q * q * 0.98), 0.44 * q];
			const ps: P2[] = [];
			for (let i = 0; i <= 14; i++) ps.push(f(a, i / 14));
			for (let i = 14; i >= 0; i--) ps.push(f(b, i / 14));
			ps.push(...arco([b, 0], [(a + b) / 2, 0.09], [a, 0], 6).slice(1, -1));
			this.tela.add(malla(geo(sPuntos(ps)), p.de(c), 1));
			if (k) this.tela.add(malla(trazo(Array.from({length: 13}, (_, i) => f(a, i / 12)), 0.014), p.de(TINTA), 1.4));
		});
		this.tela.add(malla(trazo([[0, 0.43], [0, 0.52]], 0.036), p.de(TINTA), 1), malla(trazo([[0, 0.43], [0, 0.51]], 0.016), p.de(DORADO), 1.4));
		this.tela.position.set(0, 0.52, 3 * CAPA);
		this.g.add(this.tela);
		this.abre(0);
	}
	/** 0 cerrado, 1 abierto */
	abre(k: number) {
		this.plegado.visible = k < 0.12;
		this.tela.visible = !this.plegado.visible;
		this.tela.scale.set(Math.max(0.12, k), lerp(1.5, 1, clamp(k)), 1);
	}
}

/** piedra preciosa plana con caras claras y oscuras */
function gema() {
	const g = new THREE.BufferGeometry();
	const A: P2 = [-0.5, 0.18];
	const B: P2 = [-0.28, 0.46];
	const C: P2 = [0.28, 0.46];
	const D: P2 = [0.5, 0.18];
	const E: P2 = [0, -0.52];
	const a: P2 = [-0.2, 0.18];
	const b: P2 = [0.2, 0.18];
	const e = 1.24;
	const f = ([x, y]: P2): P2 => [x * e, y * e];
	const tri: [P2, P2, P2, number, number][] = [
		[f(A), f(B), f(E), 0.09, 0], [f(B), f(C), f(E), 0.09, 0], [f(C), f(D), f(E), 0.09, 0],
		[A, B, a, 0.8, 1], [B, C, a, 1, 1], [C, b, a, 1, 1], [C, D, b, 0.72, 1], [A, a, E, 0.62, 1], [a, b, E, 0.88, 1], [b, D, E, 0.5, 1],
	];
	const v: number[] = [];
	const c: number[] = [];
	// por los dos lados: así brilla aunque dé vueltas en el aire
	for (const l of [1, -1])
		for (const [p, q, r, k, z] of tri)
			for (const s of [p, q, r]) {
				v.push(s[0], s[1], l * z * 0.05);
				c.push(k, k, k);
			}
	g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
	return g;
}
export const GEMAS = ['#9CF0FF', '#DDFBFF', '#FF7FA3', '#8DF0B0', '#B99CFF', '#FFE07A', '#7FC9FF', '#FFFFFF'];
/** chorro de diamantes que cae y rebota */
export const crearGemas = (semilla: number, n = 90, arriba: [number, number] = [0.4, 2.6], fuera: [number, number] = [0.1, 1.7], riego = 0.7, tam: [number, number] = [0.07, 0.17], rumbo: [number, number] = [0, TAU]) =>
	new Estallido({g: gema(), m: new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), n, colores: GEMAS, semilla, fuera, arriba, grav: 7.5, roce: 0.5, vida: [1.5, 2.6], tam, giro: 5, riego, desde: rumbo[0], hasta: rumbo[1]});
/** piedras sueltas para acomodar a mano */
export const piedras = (n: number, semilla = 3) => new Copias(gema(), new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), n, GEMAS, semilla);

/** hojas de papel que vuelan: pagarés */
export const crearPagares = (semilla: number, n = 60) => {
	const t = letrero(0.6, 0.8, (c, W, H) => {
		c.fillStyle = TINTA;
		redondo(c, 0, 0, W, H, 10);
		c.fill();
		c.fillStyle = '#FFF8E7';
		redondo(c, 9, 9, W - 18, H - 18, 6);
		c.fill();
		letra(c, 'DEBO', W / 2, H * 0.24, 46, '#C2385A');
		c.fillStyle = '#B9AFA0';
		for (let i = 0; i < 4; i++) c.fillRect(W * 0.18, H * (0.42 + i * 0.11), W * (i === 3 ? 0.4 : 0.64), 7);
		c.fillStyle = '#E8505B';
		c.beginPath();
		c.arc(W * 0.74, H * 0.8, 13, 0, TAU);
		c.fill();
	}, 260);
	const m = t.material as THREE.MeshBasicMaterial;
	m.side = THREE.DoubleSide;
	m.alphaTest = 0.4;
	return new Estallido({g: new THREE.PlaneGeometry(0.75, 1), m, n, semilla, fuera: [0.1, 1.5], arriba: [-0.6, 1.0], grav: 3.2, roce: 1.1, vida: [1.6, 2.8], tam: [0.26, 0.38], giro: 2.4, riego: 0.8, aleteo: 0.08});
};

/** niebla de caricatura: manchas suaves que corren de lado */
export class Neblina {
	c: Copias;
	private d: number[][];
	private m: THREE.MeshBasicMaterial;
	constructor(n: number, semilla: number, color = '#EDE8FF') {
		const r = azar(semilla);
		this.d = Array.from({length: n}, () => [r(), r(), r(), r(), r()]);
		this.m = new THREE.MeshBasicMaterial({map: suaveRedonda(), color, transparent: true, opacity: 0.5, depthWrite: false, fog: false});
		this.c = new Copias(new THREE.PlaneGeometry(1, 1), this.m, n);
		this.c.mesh.renderOrder = 6;
	}
	poner(t: number, a: V3, b: V3, tam = 1.4, v = 0.3, op = 0.5) {
		this.c.mesh.visible = op > 0.01;
		if (op <= 0.01) return;
		this.m.opacity = op;
		const W = b[0] - a[0];
		this.c.poner((i, x) => {
			const [p, q, s, f, g] = this.d[i];
			const u = (((p + (t * v * (0.6 + 0.8 * f)) / W) % 1) + 1) % 1;
			const orilla = Math.min(1, u * 6, (1 - u) * 6);
			const k = tam * (0.65 + 0.7 * g) * (1 + 0.1 * Math.sin(t * 1.3 + p * 9)) * orilla;
			x.position.set(a[0] + u * W, lerp(a[1], b[1], q) + 0.06 * Math.sin(t * 0.9 + f * 9), lerp(a[2], b[2], s));
			x.scale.set(k * 1.5, k, 1);
		});
	}
}

/** la máquina de niebla del Inspector: olla de cobre con bocina y pedal */
export class MaquinaNiebla {
	g = new THREE.Group();
	private olla = new THREE.Group();
	private pedal: THREE.Group;
	boca: P2 = [0.36, 0.44];
	constructor(p: Pinturas) {
		for (const x of [-0.14, 0.14]) this.g.add(linea(p, [[x, 0.09], [x * 1.25, 0.0]], 0.03, '#8E5A2B', -1));
		this.olla.add(pieza(p, sSuave([[-0.2, 0.08], [-0.235, 0.2], [-0.17, 0.35], [0, 0.4], [0.17, 0.35], [0.235, 0.2], [0.2, 0.08], [0, 0.045]], 60, 0.5), '#E07B3C', 0, 0.022));
		this.olla.add(malla(geo(sSuave([[0.08, 0.06], [0.2, 0.09], [0.222, 0.2], [0.16, 0.34], [0.13, 0.2]], 40, 0.5)), p.de('#1B1030', 0.16), 1), malla(trazo(arco([-0.15, 0.27], [-0.1, 0.345], [-0.02, 0.36], 8), 0.022), p.de('#FFD9A8'), 1));
		// bocina
		this.olla.add(pieza(p, sSuave([[0.13, 0.27], [0.24, 0.36], [0.28, 0.5], [0.42, 0.42], [0.44, 0.3], [0.3, 0.28], [0.18, 0.2]], 40, 0.3), DORADO, 1, 0.02), malla(geo(sSuave([[0.27, 0.49], [0.42, 0.42], [0.445, 0.31], [0.35, 0.37]], 24, 0.5)), p.de('#8A5A12'), 2.4));
		// reloj de presión y letrero
		this.olla.add(pieza(p, sElipse(0.062, 0.062, -0.09, 0.23), '#FFFFFF', 1, 0.016), malla(trazo([[-0.09, 0.23], [-0.06, 0.262]], 0.012), p.de('#E8505B'), 2.2));
		const l = letrero(0.21, 0.07, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 14);
			c.fill();
			letra(c, 'NIEBLA', W / 2, H * 0.54, 44, '#FFE7A3');
		}, 1000);
		l.position.set(0.03, 0.125, 2 * CAPA);
		this.olla.add(l);
		this.pedal = linea(p, [[-0.24, 0.07], [-0.46, 0.13]], 0.034, '#6C5A8C', 0.6);
		this.g.add(this.pedal, this.olla);
	}
	/** cada pisada (0 a 1) aplasta el pedal y la olla brinca */
	pisa(k: number, t: number) {
		this.pedal.rotation.z = 0.22 * k;
		this.olla.scale.set(1 + 0.08 * k, 1 - 0.07 * k, 1);
		this.olla.rotation.z = 0.03 * Math.sin(t * 24) * k;
	}
}

/** forma de la suela: planta y tacón */
export const sPlanta = (k = 1) => sSuave([[-0.075, -0.02], [-0.1, 0.1], [-0.085, 0.21], [-0.01, 0.265], [0.07, 0.225], [0.088, 0.11], [0.062, -0.02], [0, -0.04]].map(([x, y]): P2 => [x * k, y * k]), 50, 0.5);
export const sTacon = (k = 1) => sSuave([[-0.062, -0.09], [0.058, -0.09], [0.062, -0.165], [0.03, -0.215], [-0.03, -0.215], [-0.064, -0.165]].map(([x, y]): P2 => [x * k, y * k]), 40, 0.45);
/** la huella dibujada en un papel, para comparar zapatos */
export function papelHuella(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const hoja = pieza(p, sPuntos([[-0.17, -0.27], [0.165, -0.28], [0.175, 0.3], [0.06, 0.312], [-0.175, 0.3]]), '#FFF3D0', 0, 0.02);
	hoja.add(malla(geo(sPuntos([[0.175, 0.3], [0.06, 0.312], [0.105, 0.215]])), p.de('#E3C98A'), 1));
	g.add(hoja, malla(geo(sPlanta(0.94)), p.de('#4B3A66'), 2), malla(geo(sTacon(0.94)), p.de('#4B3A66'), 2));
	for (const y of [0.03, 0.09, 0.15]) g.add(malla(trazo([[-0.055, y], [0.05, y]], 0.013), p.de('#8E78B8'), 2.6));
	g.scale.set(k, k, 1);
	return g;
}

/** cerillo; si está quemado, la cabeza es negra y el palito se dobla */
export function cerillo(p: Pinturas, quemado = true) {
	const g = new THREE.Group();
	const palo: P2[] = quemado ? arco([0, 0], [0.012, 0.12], [-0.03, 0.2], 8) : [[0, 0], [0, 0.22]];
	const fin = palo[palo.length - 1];
	g.add(malla(trazo(palo, 0.042), p.de(TINTA)), malla(trazo(palo, 0.02), p.de('#F0D3A0'), 0.4));
	if (quemado) g.add(malla(trazo(palo.slice(5), 0.021), p.de('#5A4550'), 0.6));
	g.add(pieza(p, sElipse(0.024, 0.03, fin[0], fin[1]), quemado ? '#3A2E3A' : '#E8505B', 0.8, 0.012));
	return g;
}

/** polilla que sale de donde ya no hay nada */
export class Polilla {
	g = new THREE.Group();
	private alas: THREE.Group[] = [];
	constructor(p = PU, color = '#C9B7E8') {
		for (const l of [-1, 1]) {
			const a = new THREE.Group();
			a.add(pieza(p, sSuave([[0, 0.01], [l * 0.05, 0.095], [l * 0.13, 0.1], [l * 0.12, 0.02], [l * 0.075, -0.005], [l * 0.09, -0.06], [l * 0.04, -0.075]], 40, 0.5), color, 0, 0.014), malla(geo(sElipse(0.018, 0.018, l * 0.082, 0.056)), p.de('#8E78B8'), 1));
			this.alas.push(a);
			this.g.add(a);
		}
		this.g.add(pieza(p, sElipse(0.018, 0.05), '#6C5A8C', 1.6, 0.011));
		for (const l of [-1, 1]) {
			this.g.add(malla(trazo(arco([0, 0.045], [l * 0.012, 0.09], [l * 0.04, 0.1], 5), 0.009), p.de(TINTA), 1), malla(geo(sElipse(0.008, 0.01, l * 0.009, 0.03)), p.de('#FFFFFF'), 3));
		}
	}
	poner(t: number, x: number, y: number, z: number, k = 1) {
		this.g.visible = k > 0.02;
		this.g.position.set(x + 0.05 * Math.sin(t * 5.3), y + 0.05 * Math.sin(t * 7.1 + 1), z);
		this.g.rotation.z = 0.25 * Math.sin(t * 4.1);
		this.g.scale.setScalar(Math.max(0.001, k));
		for (const a of this.alas) a.scale.x = 0.35 + 0.65 * Math.abs(Math.sin(t * 21));
	}
}

/** maleta de viaje */
export function maleta(p: Pinturas, color = '#C0703A', k = 1) {
	const g = new THREE.Group();
	g.add(malla(trazo(arco([-0.08, 0.0], [0, 0.085], [0.08, 0.0], 8), 0.048), p.de(TINTA), 0), malla(trazo(arco([-0.08, 0.0], [0, 0.085], [0.08, 0.0], 8), 0.022), p.de('#6B4022'), 0.4));
	const c = pieza(p, sCaja(0.56, 0.38, 0.04, 0, -0.2), color, 0.6, 0.022);
	for (const x of [-0.17, 0.17]) c.add(malla(geo(sCaja(0.045, 0.38, 0.004, x, -0.2)), p.de('#6B4022'), 1), pieza(p, sCaja(0.06, 0.05, 0.008, x, -0.13), DORADO, 1.4, 0.01));
	c.add(malla(geo(sCaja(0.12, 0.085, 0.01, 0.0, -0.27)), p.de('#7FE0F0'), 1), malla(geo(sElipse(0.028, 0.028, 0, -0.27)), p.de('#E8505B'), 1.4));
	g.add(c);
	g.scale.set(k, k, 1);
	return g;
}

/** cartel de «se busca» con un hueco en lugar de la cara */
export const CARTEL = {w: 1.34, h: 2.18, cara: 1.52, rx: 0.335, ry: 0.35};
export function cartelBusca() {
	const {w, h, cara, rx, ry} = CARTEL;
	const m = letrero(w, h, (c, W, H) => {
		const k = W / w;
		const Y = (y: number) => H - y * k;
		c.fillStyle = TINTA;
		redondo(c, 0, 0, W, H, 16);
		c.fill();
		c.fillStyle = '#F7E2B0';
		redondo(c, 9, 9, W - 18, H - 18, 10);
		c.fill();
		c.strokeStyle = '#C9964A';
		c.lineWidth = 5;
		redondo(c, 24, 24, W - 48, H - 48, 8);
		c.stroke();
		letra(c, 'SE BUSCA', W / 2, Y(2.0), 0.235 * k, '#C2385A');
		// cuerpo del ladrón dibujado
		c.save();
		c.lineJoin = 'round';
		c.strokeStyle = TINTA;
		c.lineWidth = 0.03 * k;
		c.fillStyle = '#FFF8EA';
		c.beginPath();
		c.moveTo(W / 2 - 0.3 * k, Y(0.52));
		c.quadraticCurveTo(W / 2 - 0.36 * k, Y(1.1), W / 2 - 0.12 * k, Y(1.18));
		c.lineTo(W / 2 + 0.12 * k, Y(1.18));
		c.quadraticCurveTo(W / 2 + 0.36 * k, Y(1.1), W / 2 + 0.3 * k, Y(0.52));
		c.closePath();
		c.fill();
		c.save();
		c.clip();
		c.fillStyle = '#2A2633';
		for (const y of [0.6, 0.76, 0.92, 1.08]) c.fillRect(0, Y(y + 0.07), W, 0.07 * k);
		c.restore();
		c.stroke();
		c.restore();
		// recompensa
		c.fillStyle = '#C2385A';
		redondo(c, 0.1 * k, Y(0.47), W - 0.2 * k, 0.37 * k, 0.04 * k);
		c.fill();
		letra(c, 'RECOMPENSA', W / 2, Y(0.385), 0.115 * k, '#FFE7A3');
		letra(c, '25,000 florines', W / 2, Y(0.215), 0.142 * k, '#FFFFFF');
		// hueco de la cara
		c.globalCompositeOperation = 'destination-out';
		c.beginPath();
		c.ellipse(W / 2, Y(cara), rx * k, ry * k, 0, 0, TAU);
		c.fill();
		c.globalCompositeOperation = 'source-over';
		c.strokeStyle = TINTA;
		c.lineWidth = 0.034 * k;
		c.beginPath();
		c.ellipse(W / 2, Y(cara), rx * k, ry * k, 0, 0, TAU);
		c.stroke();
	}, 420);
	const mm = m.material as THREE.MeshBasicMaterial;
	mm.alphaTest = 0.5;
	mm.fog = false;
	m.position.y = h / 2;
	const g = new THREE.Group();
	g.add(m);
	return g;
}
/** la cara que falta: un signo de pregunta */
export function caraVacia() {
	const m = letrero(0.8, 0.8, (c, W, H) => {
		c.fillStyle = '#4B3A66';
		c.fillRect(0, 0, W, H);
		letra(c, '?', W / 2, H * 0.54, W * 0.74, '#C7A5FF');
	}, 300);
	(m.material as THREE.MeshBasicMaterial).fog = false;
	return m;
}

/** tapa la cara con un signo de pregunta: todavía no se sabe quién es */
export function caraMisterio(p = PU) {
	const g = new THREE.Group();
	g.add(malla(geo(sElipse(0.268, 0.285, 0, 0.0)), p.de('#6A57B4'), 0));
	const q = letrero(0.4, 0.46, (x, W, H) => letra(x, '?', W / 2, H * 0.54, H * 0.95, '#FFE07A'), 400);
	(q.material as THREE.MeshBasicMaterial).fog = false;
	q.position.set(0, -0.01, 2 * CAPA);
	g.add(q);
	return g;
}
/** puntos bien repartidos en el piso, sin que se formen filas */
export const riega = (i: number): [number, number] => [(0.5 + i * 0.7548776662) % 1, (0.5 + i * 0.569840291) % 1];

/** joyas del mueble: collar, tiara, anillo, broche y aretes */
export function joya(tipo: number, p = PU) {
	const g = new THREE.Group();
	const c = ['#6FE0F5', '#FF5D8F', '#4CC38A', '#B57BFF', '#FF8A3D'][tipo % 5];
	const rombo = (x: number, y: number, r: number, col = c) => {
		const q = pieza(p, sPuntos([[-r, r * 0.35], [-r * 0.55, r * 0.9], [r * 0.55, r * 0.9], [r, r * 0.35], [0, -r]]), col, 1.4, 0.011);
		q.add(malla(geo(sPuntos([[-r * 0.4, r * 0.35], [r * 0.4, r * 0.35], [0, -r * 0.8]])), p.de('#FFFFFF', 0.75), 1));
		q.position.x = x;
		q.position.y = y;
		g.add(q);
	};
	if (tipo % 5 === 0) {
		for (let i = 0; i <= 10; i++) {
			const a = Math.PI * (1.08 + (0.84 * i) / 10);
			g.add(malla(geo(sElipse(0.027, 0.027, Math.cos(a) * 0.13, 0.07 + Math.sin(a) * 0.16)), p.de(TINTA)), malla(geo(sElipse(0.018, 0.018, Math.cos(a) * 0.13, 0.07 + Math.sin(a) * 0.16)), p.de('#FFFFFF'), 0.5));
		}
		rombo(0, -0.13, 0.05);
	} else if (tipo % 5 === 1) {
		g.add(pieza(p, sPuntos([[-0.15, -0.06], [-0.165, 0.04], [-0.085, 0.0], [0, 0.11], [0.085, 0.0], [0.165, 0.04], [0.15, -0.06]]), DORADO, 0, 0.014));
		rombo(0, 0.02, 0.035);
		rombo(-0.09, -0.028, 0.022, '#6FE0F5');
		rombo(0.09, -0.028, 0.022, '#6FE0F5');
	} else if (tipo % 5 === 2) {
		const a = vuelta(0.075, 0.075, 0, -0.03, 22);
		g.add(malla(trazo(a, 0.046), p.de(TINTA)), malla(trazo(a, 0.024), p.de(DORADO), 0.5));
		rombo(0, 0.075, 0.062);
	} else if (tipo % 5 === 3) {
		for (let i = 0; i < 6; i++) {
			const q = pieza(p, sElipse(0.036, 0.036, Math.cos((i / 6) * TAU) * 0.066, Math.sin((i / 6) * TAU) * 0.066), i % 2 ? '#FFC2D6' : c, 0.2, 0.012);
			g.add(q);
		}
		g.add(pieza(p, sElipse(0.04, 0.04), DORADO, 1.4, 0.012));
	} else
		for (const l of [-1, 1]) {
			g.add(malla(trazo([[l * 0.07, 0.09], [l * 0.07, 0.02]], 0.03), p.de(TINTA)), malla(trazo([[l * 0.07, 0.09], [l * 0.07, 0.02]], 0.012), p.de(DORADO), 0.5));
			rombo(l * 0.07, -0.02, 0.05);
		}
	return g;
}

/** rayos de luz que giran detrás de algo importante */
export class Resplandor {
	g = new THREE.Group();
	private m: THREE.MeshBasicMaterial;
	constructor(color: string, r = 1.2, n = 12) {
		this.m = new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false});
		const v: number[] = [];
		for (let i = 0; i < n; i++) {
			const a = (i / n) * TAU;
			const d = TAU / n / 4;
			v.push(0, 0, 0, Math.cos(a - d) * r, Math.sin(a - d) * r, 0, Math.cos(a + d) * r, Math.sin(a + d) * r, 0);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
		const x = new THREE.Mesh(g, this.m);
		x.renderOrder = 3;
		this.g.add(x);
	}
	poner(t: number, k: number) {
		this.g.visible = k > 0.01;
		this.m.opacity = 0.5 * clamp(k);
		this.g.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * k));
		this.g.rotation.z = t * 0.7;
	}
}

/** tarjeta de la fila de sospechosos: letra grande y nombre */
export function tarjeta(l: string, nombre: string, color = '#C2385A') {
	const m = letrero(0.62, 0.42, (c, W, H) => {
		c.fillStyle = TINTA;
		redondo(c, 0, 0, W, H, 18);
		c.fill();
		c.fillStyle = '#FFFDF4';
		redondo(c, 9, 9, W - 18, H - 18, 12);
		c.fill();
		letra(c, l, W / 2, H * (nombre ? 0.38 : 0.55), H * (nombre ? 0.54 : 0.62), color);
		if (nombre) letra(c, nombre, W / 2, H * 0.8, H * 0.2, TINTA);
	}, 520);
	(m.material as THREE.MeshBasicMaterial).fog = false;
	return m;
}
/** silueta sin cara: el lugar que falta en la fila */
export function silueta(p: Pinturas) {
	const g = new THREE.Group();
	const c = '#5B4A9E';
	const cuerpo = sSuave([[-0.2, 0], [-0.19, 0.5], [-0.3, 0.62], [-0.29, 0.86], [-0.12, 0.98], [0.12, 0.98], [0.29, 0.86], [0.3, 0.62], [0.19, 0.5], [0.2, 0], [0, 0.03]], 70, 0.45);
	const cabeza = sElipse(0.29, 0.31, 0, 1.24);
	for (const s of [cuerpo, cabeza]) g.add(malla(geo(s), p.de(c), 0));
	const punteado = (ps: P2[], n: number) => {
		for (let i = 0; i < n; i++) {
			const a = Math.floor((i / n) * ps.length);
			const b = Math.floor(((i + 0.55) / n) * ps.length);
			if (b > a + 1) g.add(malla(trazo(ps.slice(a, b), 0.026), p.de('#FFFFFF'), 1));
		}
	};
	punteado(vuelta(0.29, 0.31, 0, 1.24, 80), 14);
	punteado(cuerpo.getPoints(1).filter((q) => q.y < 0.95 || Math.abs(q.x) > 0.13).map((q): P2 => [q.x, q.y]), 24);
	const q = letrero(0.4, 0.44, (x, W, H) => letra(x, '?', W / 2, H * 0.54, H * 0.95, '#FFE07A'), 400);
	q.position.set(0, 1.24, 2 * CAPA);
	g.add(q);
	return g;
}
/** pañuelo */
export const panuelo = (p: Pinturas) => pieza(p, sSuave([[-0.02, 0.02], [-0.13, -0.05], [-0.1, -0.18], [-0.03, -0.13], [0.03, -0.2], [0.09, -0.12], [0.14, -0.15], [0.12, -0.02], [0.02, 0.03]], 50, 0.4), '#FFFFFF', 0, 0.018);
/** corazón que se parte en dos */
export class CorazonRoto {
	g = new THREE.Group();
	private l: THREE.Group[] = [];
	constructor(p = PU) {
		const pico: P2[] = [[0, 0.1], [0.045, 0.04], [-0.04, -0.02], [0.035, -0.08], [0, -0.21]];
		for (const s of [-1, 1]) {
			const ps: P2[] = [...arco([0, 0.1], [s * 0.06, 0.19], [s * 0.15, 0.17], 8), ...arco([s * 0.15, 0.17], [s * 0.24, 0.12], [s * 0.2, 0.0], 8).slice(1), ...arco([s * 0.2, 0.0], [s * 0.12, -0.12], [0, -0.21], 8).slice(1, -1), ...[...pico].reverse().slice(0, -1)];
			const g = new THREE.Group();
			g.add(pieza(p, sPuntos(ps), '#FF3F5E', 0, 0.026), malla(geo(sElipse(0.03, 0.022, s * 0.12, 0.11)), p.de('#FFFFFF', 0.7), 1));
			this.l.push(g);
			this.g.add(g);
		}
	}
	/** k: tamaño; parte: 0 entero, 1 separado */
	poner(k: number, parte: number) {
		this.g.visible = k > 0.02;
		this.g.scale.setScalar(Math.max(0.001, k));
		this.l.forEach((g, i) => {
			const s = i ? 1 : -1;
			g.position.set(s * 0.07 * parte, -0.05 * parte, 0);
			g.rotation.z = -s * 0.32 * parte;
		});
	}
}
/** ✗ o ✓ que sale encima de cada quien */
export const tacha = (p = PU) => {
	const g = new THREE.Group();
	for (const [w, c, z] of [[0.105, TINTA, 0], [0.06, '#FF4D5E', 1]] as [number, string, number][]) for (const s of [-1, 1]) g.add(malla(trazo([[-0.12, -0.12 * s], [0.12, 0.12 * s]], w), p.de(c), z));
	return g;
};
