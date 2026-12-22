import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {azar, clamp, lerp} from '../util';

/* Piezas chicas que usan todos los modelos del video del coco. */

export type V3 = [number, number, number];
export const TAU = Math.PI * 2;
export const suavePaso = (a: number, b: number, x: number) => {
	const k = clamp((x - a) / (b - a));
	return k * k * (3 - 2 * k);
};
/** sube de 0 a 1 entre a y b, se queda, y baja de 1 a 0 entre c y d */
export const meseta = (t: number, a: number, b: number, c: number, d: number) => suavePaso(a, b, t) * (1 - suavePaso(c, d, t));

export const lam = (color: THREE.ColorRepresentation, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({color, flatShading: true, ...extra});
export const bas = (color: THREE.ColorRepresentation, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({color, ...extra});
export const col = (c: string) => new THREE.Color(c);
export const mezcla = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));

/** quita los índices (cada triángulo con sus propios puntos) sin quejarse si ya no tiene */
export const suelta = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);

const hash = (a: number, b: number) => {
	const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return n - Math.floor(n);
};
/** ruido suave de 0 a 1 */
export function ruido(x: number, y: number) {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const xf = x - xi;
	const yf = y - yi;
	const u = xf * xf * (3 - 2 * xf);
	const v = yf * yf * (3 - 2 * yf);
	return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

/** pinta cada punto (o cada triángulo si porCara) con el color que diga la función */
export function pintar(g: THREE.BufferGeometry, fn: (x: number, y: number, z: number, i: number) => THREE.Color, porCara = false) {
	const p = g.attributes.position;
	const c = new Float32Array(p.count * 3);
	for (let i = 0; i < p.count; i++) {
		let k: THREE.Color;
		if (porCara) {
			const b = i - (i % 3);
			k = fn((p.getX(b) + p.getX(b + 1) + p.getX(b + 2)) / 3, (p.getY(b) + p.getY(b + 1) + p.getY(b + 2)) / 3, (p.getZ(b) + p.getZ(b + 1) + p.getZ(b + 2)) / 3, b / 3);
		} else k = fn(p.getX(i), p.getY(i), p.getZ(i), i);
		c[i * 3] = k.r;
		c[i * 3 + 1] = k.g;
		c[i * 3 + 2] = k.b;
	}
	g.setAttribute('color', new THREE.BufferAttribute(c, 3));
	return g;
}

/** une varias figuras en una sola (más rápido de dibujar) */
export function unir(gs: THREE.BufferGeometry[]) {
	const limpias = gs.map((g) => {
		const n = g.index ? g.toNonIndexed() : g.clone();
		for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'color') n.deleteAttribute(k);
		if (!n.attributes.color) pintar(n, () => new THREE.Color('#ffffff'));
		return n;
	});
	const r = mergeGeometries(limpias, false)!;
	r.computeVertexNormals();
	return r;
}

/** figura hecha a mano con una lista de triángulos y un color por triángulo */
export function triangulos(tris: V3[][], colores?: THREE.Color[]) {
	const pos: number[] = [];
	const c: number[] = [];
	tris.forEach((t, i) => {
		t.forEach((v) => {
			pos.push(...v);
			if (colores) c.push(colores[i].r, colores[i].g, colores[i].b);
		});
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	if (colores) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
	g.computeVertexNormals();
	return g;
}

/** piedra o mancha: una bola de caras planas deformada */
export function bola(r: number, detalle: number, deforma: number, semilla: number) {
	const g = new THREE.IcosahedronGeometry(r, detalle);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i);
		const y = p.getY(i);
		const z = p.getZ(i);
		const k = 1 + deforma * (ruido(x * 2.3 / r + semilla, y * 2.3 / r + z * 1.7 / r + semilla * 3) - 0.5) * 2;
		p.setXYZ(i, x * k, y * k, z * k);
	}
	g.computeVertexNormals();
	return g;
}

export const malla = (g: THREE.BufferGeometry, m: THREE.Material, sombra = true) => {
	const x = new THREE.Mesh(g, m);
	x.castShadow = sombra;
	x.receiveShadow = sombra;
	return x;
};

export const grupo = (...hijos: THREE.Object3D[]) => {
	const g = new THREE.Group();
	if (hijos.length) g.add(...hijos);
	return g;
};

/** copias de la misma figura; cada cuadro se dice dónde va cada una */
export class Copias {
	mesh: THREE.InstancedMesh;
	private o = new THREE.Object3D();
	constructor(g: THREE.BufferGeometry, m: THREE.Material, public n: number, colores?: string[], semilla = 1) {
		this.mesh = new THREE.InstancedMesh(g, m, n);
		this.mesh.frustumCulled = false;
		if (colores) {
			const r = azar(semilla);
			const c = new THREE.Color();
			for (let i = 0; i < n; i++) this.mesh.setColorAt(i, c.set(colores[Math.floor(r() * colores.length)]));
			if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
		}
	}
	poner(fn: (i: number, o: THREE.Object3D) => boolean | void) {
		let vivos = 0;
		for (let i = 0; i < this.n; i++) {
			this.o.position.set(0, 0, 0);
			this.o.rotation.set(0, 0, 0);
			this.o.scale.set(1, 1, 1);
			const si = fn(i, this.o);
			if (si === false) this.o.scale.set(0, 0, 0);
			else vivos++;
			this.o.updateMatrix();
			this.mesh.setMatrixAt(i, this.o.matrix);
		}
		this.mesh.visible = vivos > 0;
		this.mesh.instanceMatrix.needsUpdate = true;
	}
}

/** estrella o destello plano */
export function estrella(puntas: number, r1: number, r2: number) {
	const s = new THREE.Shape();
	for (let i = 0; i < puntas * 2; i++) {
		const a = (i / (puntas * 2)) * TAU + Math.PI / 2;
		const r = i % 2 ? r2 : r1;
		if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	s.closePath();
	return new THREE.ShapeGeometry(s);
}
