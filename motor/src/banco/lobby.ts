import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {azar} from '../util';
import {bas, lam, malla, pintar, unir, type V3} from '../coco/base';
import {suaveRedonda} from './monito';

/* El banco por dentro: piso, paredes, mostrador, bóveda, cámaras y luces. El frente mira hacia +z. */

export const ORO = '#E9B949';
const PINTADO = () => lam('#ffffff', {vertexColors: true});

/** junta muchas piezas de color en una sola figura */
export class Obra {
	private gs: THREE.BufferGeometry[] = [];
	mas(g: THREE.BufferGeometry, color: string, pos: V3 = [0, 0, 0], giro: V3 = [0, 0, 0]) {
		const x = g.index ? g.toNonIndexed() : g;
		if (giro[0] || giro[1] || giro[2]) x.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...giro)));
		x.translate(...pos);
		const c = new THREE.Color(color);
		pintar(x, () => c);
		this.gs.push(x);
		return this;
	}
	caja(color: string, w: number, h: number, d: number, x: number, y: number, z: number, giro: V3 = [0, 0, 0]) {
		return this.mas(new THREE.BoxGeometry(w, h, d), color, [x, y, z], giro);
	}
	cil(color: string, r0: number, r1: number, h: number, x: number, y: number, z: number, n = 14, giro: V3 = [0, 0, 0]) {
		return this.mas(new THREE.CylinderGeometry(r1, r0, h, n), color, [x, y, z], giro);
	}
	fin(sombra = true) {
		const m = malla(unir(this.gs), PINTADO(), sombra);
		this.gs = [];
		return m;
	}
}

/** letrero dibujado en un lienzo (hay que crearlo cuando ya cargaron las letras) */
export function letrero(w: number, h: number, dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void, px = 300) {
	const cv = document.createElement('canvas');
	cv.width = Math.round(w * px);
	cv.height = Math.round(h * px);
	const c = cv.getContext('2d')!;
	dibuja(c, cv.width, cv.height);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: t, transparent: true}));
}
export const redondo = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
	c.beginPath();
	c.roundRect(x, y, w, h, r);
};
export const letra = (c: CanvasRenderingContext2D, t: string, x: number, y: number, tam: number, color: string, peso = 900) => {
	c.font = `${peso} ${tam}px InterDisplay`;
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.fillStyle = color;
	c.fillText(t, x, y);
};

/** cámara de vigilancia con cara de curiosa: gira para seguir a Memo */
export class Vigilante {
	g = new THREE.Group();
	cabeza = new THREE.Group();
	private foco: THREE.Mesh;
	private brillo: THREE.Mesh;
	constructor(pos: V3, public lado = 0) {
		this.g.position.set(...pos);
		const b = new Obra();
		b.caja('#8B97AB', 0.16, 0.2, 0.06, 0, 0.02, -0.2).caja('#A9B4C6', 0.05, 0.05, 0.24, 0, 0, -0.09);
		this.g.add(b.fin());
		const c = new Obra();
		c.caja('#F7F9FC', 0.23, 0.2, 0.42, 0, 0, 0.05).caja('#DDE4EF', 0.27, 0.035, 0.5, 0, 0.117, 0.08).caja('#2F3A63', 0.235, 0.045, 0.425, 0, -0.06, 0.05);
		c.cil('#1D2030', 0.085, 0.092, 0.1, 0, 0, 0.3, 18, [Math.PI / 2, 0, 0]);
		this.cabeza.add(c.fin());
		const lente = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20), bas('#3E7FD6'));
		lente.position.z = 0.352;
		const punto = new THREE.Mesh(new THREE.CircleGeometry(0.034, 16), bas('#0E1730'));
		punto.position.z = 0.354;
		const luz = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), bas('#FFFFFF'));
		luz.position.set(0.02, 0.022, 0.356);
		this.foco = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), bas('#FF3B3B'));
		this.foco.position.set(0.082, 0.062, 0.262);
		this.brillo = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#FF4040', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}));
		this.brillo.position.set(0.082, 0.062, 0.266);
		this.cabeza.add(lente, punto, luz, this.foco, this.brillo);
		this.cabeza.position.z = 0.04;
		this.g.add(this.cabeza);
	}
	mirar(p: V3, prende = 1) {
		this.cabeza.lookAt(new THREE.Vector3(...p));
		this.foco.visible = prende > 0.5;
		(this.brillo.material as THREE.MeshBasicMaterial).opacity = 0.75 * prende;
	}
}

/** maceta de hojas grandes */
export function planta(s: number, x: number, z: number, semilla: number) {
	const o = new Obra();
	o.cil('#C75F3A', 0.17 * s, 0.24 * s, 0.4 * s, x, 0.2 * s, z, 9).cil('#DE7A4F', 0.25 * s, 0.26 * s, 0.07 * s, x, 0.41 * s, z, 9).cil('#5A3826', 0.21 * s, 0.21 * s, 0.02, x, 0.44 * s, z, 9);
	const r = azar(semilla);
	const verdes = ['#3C9A5B', '#2F8150', '#57B86B', '#46A860'];
	for (let i = 0; i < 13; i++) {
		const a = (i / 13) * Math.PI * 2 + r() * 0.5;
		const inc = 0.25 + r() * 0.75;
		const l = (0.75 + r() * 0.45) * s;
		const g = new THREE.ConeGeometry(0.105 * s, l, 4);
		g.scale(1, 1, 0.32);
		g.translate(0, l / 2, 0);
		const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(inc, a, 0, 'YXZ'));
		g.applyMatrix4(m);
		o.mas(g, verdes[i % 4], [x, 0.43 * s, z]);
	}
	return o.fin();
}

/** haz de luz: más claro arriba, se apaga abajo */
export function haz(r0: number, r1: number, h: number, color: string, fuerza = 0.35) {
	const g = new THREE.CylinderGeometry(r0, r1, h, 28, 6, true);
	const p = g.attributes.position;
	const c = new Float32Array(p.count * 3);
	const k = new THREE.Color(color);
	for (let i = 0; i < p.count; i++) {
		const q = Math.pow((p.getY(i) + h / 2) / h, 1.5) * fuerza;
		c[i * 3] = k.r * q;
		c[i * 3 + 1] = k.g * q;
		c[i * 3 + 2] = k.b * q;
	}
	g.setAttribute('color', new THREE.BufferAttribute(c, 3));
	const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
	m.renderOrder = 4;
	return m;
}

export const curva = (a: V3, b: V3, cae: number, r: number, color: string) => {
	const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - cae * 2, (a[2] + b[2]) / 2), new THREE.Vector3(...b));
	return malla(new THREE.TubeGeometry(c, 14, r, 7), lam(color));
};

/** letrero verde con el cochinito */
export const letreroBanco = () =>
	letrero(3.9, 0.98, (c, W, H) => {
		redondo(c, 6, 6, W - 12, H - 12, 46);
		c.fillStyle = '#1D2030';
		c.fill();
		redondo(c, 14, 14, W - 28, H - 28, 40);
		c.fillStyle = '#E9B949';
		c.fill();
		redondo(c, 28, 28, W - 56, H - 56, 30);
		c.fillStyle = '#1F5E5F';
		c.fill();
		// cochinito
		const x = H * 0.62;
		const y = H * 0.52;
		c.lineWidth = 9;
		c.strokeStyle = '#1D2030';
		c.fillStyle = '#FF9DB5';
		const f = () => {
			c.fill();
			c.stroke();
		};
		for (const dx of [-42, 34]) {
			redondo(c, x + dx - 12, y + 34, 26, 42, 8);
			f();
		}
		c.beginPath();
		c.moveTo(x - 50, y - 44);
		c.lineTo(x - 60, y - 84);
		c.lineTo(x - 18, y - 60);
		c.closePath();
		f();
		c.beginPath();
		c.ellipse(x, y, 88, 62, 0, 0, 7);
		f();
		c.beginPath();
		c.ellipse(x - 82, y + 6, 24, 27, 0, 0, 7);
		f();
		c.fillStyle = '#1D2030';
		for (const q of [-90, -76]) {
			c.beginPath();
			c.ellipse(x + q, y + 6, 4, 8, 0, 0, 7);
			c.fill();
		}
		c.beginPath();
		c.arc(x - 42, y - 14, 8, 0, 7);
		c.fill();
		redondo(c, x - 8, y - 57, 46, 11, 5);
		c.fill();
		letra(c, 'BANCO', W * 0.585, H * 0.32, H * 0.26, '#FFE9A8', 700);
		letra(c, 'SEGURITO', W * 0.6, H * 0.63, H * 0.42, '#FFFFFF');
	}, 260);

export const BOVEDA: V3 = [2.75, 1.62, -5.3];
export const MOSTRADOR = {z: -1.75, alto: 0.88};

export class Lobby {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#F6D9A8', 12, 60);
	camaras: Vigilante[] = [];
	volante = new THREE.Group();
	puerta = new THREE.Group();
	cordones = new THREE.Group();
	agujas: [THREE.Object3D, THREE.Object3D];
	sol = new THREE.DirectionalLight('#FFEFD0', 2.5);
	constructor() {
		const raiz = this.raiz;
		// piso de cuadros, con alfombra
		const r = azar(5);
		const losas: THREE.BufferGeometry[] = [];
		for (let i = -6; i < 6; i++)
			for (let j = -6; j < 10; j++) {
				const g = new THREE.PlaneGeometry(0.985, 0.985).toNonIndexed();
				g.rotateX(-Math.PI / 2);
				g.translate(i + 0.5, 0, j + 0.5);
				const c = new THREE.Color((i + j) % 2 ? '#F6E9CE' : '#9CC9BE').multiplyScalar(0.96 + r() * 0.07);
				losas.push(pintar(g, () => c));
			}
		const piso = new THREE.Mesh(mergeGeometries(losas, false)!, PINTADO());
		piso.receiveShadow = true;
		const fondo = new THREE.Mesh(new THREE.PlaneGeometry(12, 16), lam('#C9B48C'));
		fondo.rotation.x = -Math.PI / 2;
		fondo.position.set(0, -0.012, 2);
		fondo.receiveShadow = true;
		const alf = new Obra();
		alf.caja('#E9B949', 1.96, 0.006, 11, -0.2, 0.003, 4.5).caja('#C23B4E', 1.76, 0.01, 11, -0.2, 0.005, 4.5);
		raiz.add(piso, fondo, alf.fin(false));

		// paredes
		const p = new Obra();
		const pared = (w: number, giro: number, x: number, z: number) => {
			const q = (color: string, a: number, h: number, d: number, dx: number, y: number, dz: number) => {
				const g = new THREE.BoxGeometry(a, h, d);
				g.translate(dx, y, dz);
				p.mas(g, color, [x, 0, z], [0, giro, 0]);
			};
			q('#FBE3B6', w, 4.8, 0.2, 0, 2.4, -0.1);
			q('#2E7D7B', w, 1.15, 0.06, 0, 0.575, 0.03);
			q('#1F5E5F', w, 0.2, 0.1, 0, 0.1, 0.05);
			q(ORO, w, 0.07, 0.12, 0, 1.18, 0.05);
			q('#FFF6E2', w, 0.3, 0.2, 0, 4.42, 0.09);
			q(ORO, w, 0.06, 0.22, 0, 4.24, 0.1);
			for (let i = 0; i < Math.floor(w / 0.8); i++) q('#3B9390', 0.62, 0.72, 0.03, -w / 2 + 0.4 + i * 0.8, 0.66, 0.07);
		};
		pared(12, 0, 0, -5.6);
		pared(16, Math.PI / 2, -5.4, 2);
		pared(16, -Math.PI / 2, 5.4, 2);
		const col = (x: number, z: number) => {
			p.caja('#FFF6E2', 0.5, 4.3, 0.5, x, 2.15, z).caja('#E8D3A6', 0.64, 0.3, 0.64, x, 0.15, z).caja(ORO, 0.58, 0.07, 0.58, x, 0.34, z).caja(ORO, 0.58, 0.07, 0.58, x, 3.98, z).caja('#FFF6E2', 0.68, 0.24, 0.68, x, 4.14, z);
			for (const d of [-0.14, 0, 0.14]) p.caja('#EAD9B4', 0.05, 3.4, 0.02, x + d, 2.1, z + 0.255);
		};
		col(-5.1, -5.2);
		col(-2.05, -5.25);
		col(1.0, -5.25);
		col(4.55, -5.2);
		col(-3.6, 1.7);
		col(3.75, 1.7);
		// techo con vigas y lámparas
		p.caja('#F7E3BC', 12, 0.1, 16, 0, 4.68, 2);
		for (const z of [-3.4, -0.6, 2.2, 5]) p.caja('#EBCF9C', 12, 0.22, 0.32, 0, 4.55, z);
		raiz.add(p.fin());
		const lamparas: V3[] = [[-1.9, 4.6, -2.0], [1.7, 4.6, -2.0], [-1.9, 4.6, 0.8], [1.7, 4.6, 0.8], [0, 4.6, 3.6]];
		for (const [x, y, z] of lamparas) {
			const m = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.06, 0.7), bas('#FFFBEA', {fog: false}));
			m.position.set(x, y, z);
			raiz.add(m);
			if (z < 0.5) {
				const h = haz(0.42, 1.25, 4.5, '#FFD890', 0.026);
				h.position.set(x, 2.3, z);
				raiz.add(h);
			}
		}

		// mostrador con vidrios
		const M = MOSTRADOR;
		const o = new Obra();
		const x0 = -4.7;
		const x1 = 1.25;
		const w = x1 - x0;
		const mx = (x0 + x1) / 2;
		o.caja('#8E5431', w, M.alto, 0.62, mx, M.alto / 2, M.z - 0.31).caja('#5F3522', w + 0.06, 0.14, 0.7, mx, 0.07, M.z - 0.3).caja('#FFFDF6', w + 0.16, 0.075, 0.84, mx, M.alto + 0.035, M.z - 0.3).caja(ORO, w + 0.1, 0.03, 0.76, mx, M.alto - 0.012, M.z - 0.3);
		for (let i = 0; i < 7; i++) {
			const x = x0 + 0.43 + i * 0.85;
			o.caja('#A8683D', 0.7, 0.52, 0.03, x, 0.47, M.z + 0.008).caja('#BD7C4B', 0.52, 0.34, 0.03, x, 0.47, M.z + 0.02);
		}
		o.caja('#8E5431', 0.62, M.alto, 1.7, x1 - 0.31, M.alto / 2, M.z - 1.4).caja('#FFFDF6', 0.74, 0.075, 1.8, x1 - 0.31, M.alto + 0.035, M.z - 1.4);
		// postes, cenefa y números de cada caja
		const pos = [x0 + 0.1, -2.75, -0.75, x1 - 0.06];
		for (const x of pos) o.caja(ORO, 0.07, 1.25, 0.07, x, M.alto + 0.68, M.z - 0.3);
		o.caja('#2E7D7B', w, 0.3, 0.16, mx, M.alto + 1.4, M.z - 0.3).caja(ORO, w + 0.04, 0.045, 0.2, mx, M.alto + 1.56, M.z - 0.3).caja(ORO, w + 0.04, 0.045, 0.2, mx, M.alto + 1.24, M.z - 0.3);
		// bandeja y campanita
		o.caja('#B9C3D3', 0.5, 0.03, 0.24, -1.75, M.alto + 0.085, M.z - 0.12).cil(ORO, 0.075, 0.03, 0.055, -1.06, M.alto + 0.1, M.z - 0.08, 12).cil('#5F3522', 0.085, 0.085, 0.02, -1.06, M.alto + 0.08, M.z - 0.08, 12);
		raiz.add(o.fin());
		for (let i = 0; i < 3; i++) {
			const a = pos[i];
			const b = pos[i + 1];
			const v = new THREE.Mesh(new THREE.PlaneGeometry(b - a - 0.07, 0.82), new THREE.MeshBasicMaterial({color: '#CDF3FF', transparent: true, opacity: 0.13, depthWrite: false}));
			v.position.set((a + b) / 2, M.alto + 0.83, M.z - 0.3);
			v.renderOrder = 3;
			raiz.add(v);
			for (const [dx, an] of [[-0.35, 0.13], [-0.12, 0.05]]) {
				const l = new THREE.Mesh(new THREE.PlaneGeometry(an, 0.8), new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.17, depthWrite: false}));
				l.geometry.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0.45, 0, 0, 0));
				l.position.set((a + b) / 2 + dx, M.alto + 0.83, M.z - 0.295);
				l.renderOrder = 3;
				raiz.add(l);
			}
			const n = letrero(0.96, 0.24, (c, W, H) => letra(c, `CAJA ${i + 1}`, W / 2, H * 0.54, H * 0.82, '#FFF3C9'), 260);
			n.position.set((a + b) / 2, M.alto + 1.4, M.z - 0.215);
			raiz.add(n);
		}

		// bóveda redonda
		const [bx, by, bz] = BOVEDA;
		const bv = new Obra();
		bv.caja('#6C7890', 3.3, 3.5, 0.2, bx, 1.75, bz - 0.16).caja('#56627A', 3.5, 0.18, 0.34, bx, 3.5, bz - 0.08).caja('#56627A', 3.5, 0.14, 0.9, bx, 0.07, bz + 0.2);
		bv.mas(new THREE.TorusGeometry(1.36, 0.15, 8, 40), '#8C99B0', [bx, by, bz]);
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * Math.PI * 2;
			bv.cil('#5B6780', 0.055, 0.055, 0.1, bx + Math.cos(a) * 1.36, by + Math.sin(a) * 1.36, bz + 0.15, 8, [Math.PI / 2, 0, 0]);
		}
		for (let i = -4; i <= 4; i++) bv.caja(i % 2 ? '#2A2E3B' : '#FFC93C', 0.36, 0.012, 0.3, bx + i * 0.36, 0.147, bz + 0.5);
		raiz.add(bv.fin());
		const d = new Obra();
		d.cil('#C9D2E0', 1.26, 1.26, 0.3, 0, 0, 0, 40, [Math.PI / 2, 0, 0]).cil('#A7B3C7', 1.08, 1.08, 0.06, 0, 0, 0.17, 40, [Math.PI / 2, 0, 0]).cil('#D9E0EB', 0.92, 0.92, 0.06, 0, 0, 0.21, 40, [Math.PI / 2, 0, 0]);
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2 + 0.13;
			d.cil(ORO, 0.04, 0.04, 0.05, Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.22, 8, [Math.PI / 2, 0, 0]);
		}
		this.puerta.add(d.fin());
		const v = new Obra();
		v.mas(new THREE.TorusGeometry(0.4, 0.042, 8, 28), ORO, [0, 0, 0.12]);
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * Math.PI * 2;
			v.cil(ORO, 0.026, 0.026, 0.42, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.12, 8, [0, 0, a - Math.PI / 2]).cil('#C23B4E', 0.055, 0.055, 0.09, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.12, 8, [0, 0, a - Math.PI / 2]);
		}
		v.cil('#8C99B0', 0.11, 0.09, 0.16, 0, 0, 0.1, 14, [Math.PI / 2, 0, 0]);
		this.volante.add(v.fin());
		this.volante.position.set(0, -0.3, 0.22);
		this.puerta.add(this.volante);
		// reloj de la bóveda
		const rel = new THREE.Group();
		const cara = letrero(0.62, 0.62, (c, W) => {
			const R = W / 2;
			c.beginPath();
			c.arc(R, R, R - 3, 0, 7);
			c.fillStyle = '#1D2030';
			c.fill();
			c.beginPath();
			c.arc(R, R, R - 15, 0, 7);
			c.fillStyle = '#FFFDF4';
			c.fill();
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * Math.PI * 2;
				c.beginPath();
				c.arc(R + Math.cos(a) * (R - 32), R + Math.sin(a) * (R - 32), i % 3 ? 4 : 7, 0, 7);
				c.fillStyle = '#1D2030';
				c.fill();
			}
		});
		const aguja = (l: number, an: number, color: string, z: number) => {
			const g = new THREE.PlaneGeometry(an, l);
			g.translate(0, l / 2 - 0.02, 0);
			const m = new THREE.Mesh(g, bas(color));
			m.position.z = z;
			return m;
		};
		this.agujas = [aguja(0.15, 0.034, '#1D2030', 0.006), aguja(0.23, 0.022, '#E8384F', 0.01)];
		rel.add(cara, ...this.agujas);
		rel.position.set(0, 0.52, 0.25);
		this.puerta.add(rel);
		this.puerta.position.set(bx, by, bz + 0.08);
		raiz.add(this.puerta);

		// letrero grande
		const nom = letreroBanco();
		nom.position.set(-0.92, 3.12, -4.96);
		const nb = new Obra();
		nb.caja('#1D2030', 3.8, 0.88, 0.1, -0.92, 3.12, -5.03);
		raiz.add(nom, nb.fin());
		// aviso de sonreír
		const av = letrero(0.92, 1.22, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 24);
			c.fillStyle = '#1D2030';
			c.fill();
			redondo(c, 13, 13, W - 26, H - 26, 17);
			c.fillStyle = '#FFC93C';
			c.fill();
			c.fillStyle = '#1D2030';
			c.beginPath();
			c.arc(W / 2, H * 0.34, W * 0.27, 0, 7);
			c.fill();
			c.fillStyle = '#FFF';
			c.beginPath();
			c.arc(W / 2, H * 0.34, W * 0.2, 0, 7);
			c.fill();
			c.fillStyle = '#1D2030';
			for (const q of [-1, 1]) {
				c.beginPath();
				c.ellipse(W / 2 + q * 20, H * 0.32, 7, 11, 0, 0, 7);
				c.fill();
			}
			c.lineWidth = 8;
			c.lineCap = 'round';
			c.strokeStyle = '#1D2030';
			c.beginPath();
			c.arc(W / 2, H * 0.34, 28, 0.5, Math.PI - 0.5);
			c.stroke();
			letra(c, 'SONRÍA', W / 2, H * 0.68, 60, '#1D2030');
			letra(c, 'lo estamos', W / 2, H * 0.8, 34, '#1D2030', 700);
			letra(c, 'grabando', W / 2, H * 0.89, 34, '#1D2030', 700);
		}, 260);
		av.position.set(-3.6, 1.95, 1.98);
		raiz.add(av);

		// fila de cordones
		const cc = new Obra();
		const postes: V3[] = [[-2.3, 0, 0.15], [-1.35, 0, 0.15], [0.95, 0, 0.15], [1.9, 0, 0.15]];
		for (const [x, , z] of postes) cc.cil(ORO, 0.17, 0.13, 0.05, x, 0.025, z, 16).cil(ORO, 0.032, 0.032, 0.86, x, 0.47, z, 10).mas(new THREE.IcosahedronGeometry(0.068, 1), ORO, [x, 0.94, z]);
		this.cordones.add(cc.fin(), curva([-2.3, 0.82, 0.15], [-1.35, 0.82, 0.15], 0.16, 0.036, '#C23B4E'), curva([0.95, 0.82, 0.15], [1.9, 0.82, 0.15], 0.16, 0.036, '#C23B4E'));
		raiz.add(this.cordones);
		raiz.add(planta(1.25, -4.55, 0.35, 3), planta(1.15, 4.75, -4.3, 8), planta(1.1, 0.55, -4.75, 12));

		// cámaras de vigilancia
		const cam: V3[] = [[-3.32, 3.1, 1.9], [-2.05, 3.85, -4.93], [1.0, 3.85, -4.93], [3.5, 3.15, 1.9], [0.0, 4.2, -0.6], [-2.42, 2.74, -1.86], [1.12, 2.74, -1.86]];
		for (const c of cam) {
			const x = new Vigilante(c);
			this.camaras.push(x);
			raiz.add(x.g);
		}
		// silla del guardia
		const s = new Obra();
		const sx = 0;
		s.caja('#8E5431', 0.62, 0.07, 0.5, sx, 0.43, 0).caja('#A8683D', 0.62, 0.62, 0.06, sx, 0.82, -0.24);
		for (const [a, b] of [[-0.27, -0.21], [0.27, -0.21], [-0.27, 0.21], [0.27, 0.21]]) s.caja('#5F3522', 0.06, 0.43, 0.06, sx + a, 0.215, b);
		const silla = s.fin();
		silla.position.set(1.42, 0, 0.8);
		silla.rotation.y = -0.18;
		raiz.add(silla);

		// luces
		const hemi = new THREE.HemisphereLight('#FFF6E6', '#E3BE94', 2.25);
		const sol = this.sol;
		sol.position.set(-3.4, 7.5, 9.5);
		sol.target.position.set(0, 0.4, -0.6);
		sol.castShadow = true;
		sol.shadow.mapSize.set(2048, 2048);
		sol.shadow.bias = -0.0006;
		sol.shadow.normalBias = 0.02;
		const sc = sol.shadow.camera;
		sc.left = -6.5;
		sc.right = 6.5;
		sc.top = 6.5;
		sc.bottom = -6;
		sc.near = 1;
		sc.far = 26;
		raiz.add(hemi, sol, sol.target);
	}
	mirarTodas(p: V3, t = 0) {
		this.camaras.forEach((c, i) => c.mirar(p, 0.55 + 0.45 * Math.cos(t * 6 + i)));
	}
	hora(h: number) {
		this.agujas[1].rotation.z = -h * Math.PI * 2;
		this.agujas[0].rotation.z = -(h / 12) * Math.PI * 2 - 1.1;
	}
}
