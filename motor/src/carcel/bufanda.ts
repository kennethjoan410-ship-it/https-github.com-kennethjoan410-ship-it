import * as THREE from 'three';
import {BLANCO, type P2, TINTA} from '../banco/figuras';
import {ARCOIRIS} from './elenco';

/* La bufanda de Don Chucho cuando sirve de cuerda: una cinta de colores que sigue cualquier curva. */

const BANDA = 0.17;
const POR_BANDA = 3;
const MAX = 260;

export class Bufanda {
	g = new THREE.Group();
	private orilla: THREE.Mesh;
	private tela: THREE.Mesh;
	private puntos: THREE.Mesh;
	private mats: THREE.MeshBasicMaterial[] = [];
	constructor(public ancho = 0.17, private borde = 0.024) {
		const malla = (nv: number, color: string, z: number, colores = false) => {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
			if (colores) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
			const m = new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide, vertexColors: colores});
			m.userData.base = new THREE.Color(color);
			this.mats.push(m);
			const x = new THREE.Mesh(g, m);
			x.frustumCulled = false;
			x.position.z = z;
			this.g.add(x);
			return x;
		};
		this.orilla = malla((MAX + 12) * 6, TINTA, 0);
		this.tela = malla(MAX * 6, '#FFFFFF', 0.0022, true);
		this.puntos = malla(MAX * 12, BLANCO, 0.0036);
		this.orilla.castShadow = true;
	}
	/** curva por la que pasa (metros, en el plano de la cinta); la punta de abajo lleva flecos */
	poner(curva: P2[], flecos = true) {
		const L = [0];
		for (let i = 1; i < curva.length; i++) L.push(L[i - 1] + Math.hypot(curva[i][0] - curva[i - 1][0], curva[i][1] - curva[i - 1][1]));
		const total = L[L.length - 1];
		const n = Math.min(MAX, Math.max(2, Math.round((total / BANDA) * POR_BANDA)));
		const en = (s: number): P2 => {
			let i = 1;
			while (i < L.length - 1 && L[i] < s) i++;
			const k = L[i] === L[i - 1] ? 0 : (s - L[i - 1]) / (L[i] - L[i - 1]);
			return [curva[i - 1][0] + (curva[i][0] - curva[i - 1][0]) * k, curva[i - 1][1] + (curva[i][1] - curva[i - 1][1]) * k];
		};
		const ps = Array.from({length: n + 1}, (_, i) => en((total * i) / n));
		const nor = ps.map((_, i): P2 => {
			const a = ps[Math.max(0, i - 1)];
			const b = ps[Math.min(n, i + 1)];
			const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
		});
		const lado = (i: number, w: number, corre = 0): P2 => {
			// orilla con ondita de tejido
			const o = w + 0.005 * Math.sin(i * 1.9);
			return [ps[i][0] + nor[i][0] * o + nor[i][1] * corre, ps[i][1] + nor[i][1] * o - nor[i][0] * corre];
		};
		const quad = (at: THREE.BufferAttribute, k: number, a: P2, b: P2, c: P2, d: P2) => {
			[a, b, c, b, d, c].forEach((v, j) => at.setXYZ(k + j, v[0], v[1], 0));
			return k + 6;
		};
		const po = this.orilla.geometry.attributes.position as THREE.BufferAttribute;
		const pt = this.tela.geometry.attributes.position as THREE.BufferAttribute;
		const ct = this.tela.geometry.attributes.color as THREE.BufferAttribute;
		const pp = this.puntos.geometry.attributes.position as THREE.BufferAttribute;
		const W = this.ancho / 2;
		const B = W + this.borde;
		let ko = 0;
		let kt = 0;
		let kp = 0;
		const c = new THREE.Color();
		for (let i = 0; i < n; i++) {
			const e0 = i === 0 ? this.borde : 0;
			const e1 = i === n - 1 ? -this.borde : 0;
			ko = quad(po, ko, lado(i, B, e0), lado(i, -B, e0), lado(i + 1, B, e1), lado(i + 1, -B, e1));
			c.set(ARCOIRIS[Math.floor(i / POR_BANDA) % 6]);
			for (let j = 0; j < 6; j++) ct.setXYZ(kt + j, c.r, c.g, c.b);
			kt = quad(pt, kt, lado(i, W), lado(i, -W), lado(i + 1, W), lado(i + 1, -W));
			if (i % POR_BANDA === 1) {
				// puntadas en forma de v
				const [x, y] = ps[i];
				const [nx, ny] = nor[i];
				const t: P2 = [ny, -nx];
				for (const q of [-0.62, 0, 0.62]) {
					const o: P2 = [x + nx * W * q, y + ny * W * q];
					for (const l of [-1, 1]) {
						const s: P2 = [o[0] + nx * l * W * 0.17 - t[0] * 0.016, o[1] + ny * l * W * 0.17 - t[1] * 0.016];
						const f: P2 = [o[0] + t[0] * 0.014, o[1] + t[1] * 0.014];
						const h = 0.0042;
						kp = quad(pp, kp, [s[0] + nx * h, s[1] + ny * h], [s[0] - nx * h, s[1] - ny * h], [f[0] + nx * h, f[1] + ny * h], [f[0] - nx * h, f[1] - ny * h]);
					}
				}
			}
		}
		if (flecos)
			for (let j = -3; j <= 3; j++) {
				const q = (j / 3) * W * 0.9;
				const [nx, ny] = nor[n];
				const t: P2 = [ny, -nx];
				const a: P2 = [ps[n][0] + nx * q, ps[n][1] + ny * q];
				const b: P2 = [a[0] + t[0] * 0.075 + nx * q * 0.1, a[1] + t[1] * 0.075 + ny * q * 0.1];
				const h = 0.0085;
				ko = quad(po, ko, [a[0] + nx * h, a[1] + ny * h], [a[0] - nx * h, a[1] - ny * h], [b[0] + nx * h, b[1] + ny * h], [b[0] - nx * h, b[1] - ny * h]);
			}
		for (const [m, k] of [[this.orilla, ko], [this.tela, kt], [this.puntos, kp]] as [THREE.Mesh, number][]) {
			m.geometry.setDrawRange(0, k);
			(m.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
		}
		ct.needsUpdate = true;
	}
	tono(t: THREE.Color) {
		for (const m of this.mats) m.color.copy(m.userData.base).multiply(t);
	}
}
