import * as THREE from 'three';
import {brillo, cielo, type Lugar, luces} from '../banco/escenarios';
import {arco, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../banco/figuras';
import {haz, letra, letrero, Obra, redondo} from '../banco/lobby';
import {malla} from '../banco/monito';
import {arbol, fig, jardin, Olas, PE} from '../carcel/lugares/comun';
import {bas, bola, Copias, TAU, type V3} from '../coco/base';
import {azar, lerp} from '../util';

/* Los lugares del caso 1: la recámara del palacio, el jardín de noche, el salón de la banca, la fila de sospechosos,
   la casa de huéspedes de Nueva York y el muelle. */

const ORO = '#E9B949';
const CREMA = '#FFF6E6';
export type Dibujo = (c: CanvasRenderingContext2D, W: number, H: number) => void;
export const conMapa = (g: THREE.BufferGeometry, m: THREE.Mesh) => {
	const x = new THREE.Mesh(g, new THREE.MeshLambertMaterial({map: (m.material as THREE.MeshBasicMaterial).map!}));
	x.receiveShadow = true;
	return x;
};
/** pared o piso dibujado que sí recibe sombras; puede llevar huecos. El origen queda al centro de abajo */
export function pared(w: number, h: number, dibuja: Dibujo, px = 190, huecos: THREE.Path[] = []) {
	const m = letrero(w, h, dibuja, px);
	const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)]);
	s.holes.push(...huecos);
	const g = new THREE.ShapeGeometry(s, 24);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
	m.geometry.dispose();
	return conMapa(g, m);
}
export const cuadro = (x0: number, y0: number, x1: number, y1: number) => new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x0, y1), new THREE.Vector2(x1, y1), new THREE.Vector2(x1, y0)]);
export const piso = (w: number, d: number, dibuja: Dibujo, z: number, px = 130) => {
	const m = pared(w, d, dibuja, px);
	m.rotation.x = -Math.PI / 2;
	m.position.set(0, 0, z + d / 2);
	return m;
};
/** flor de papel tapiz */
export const flor = (c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => {
	c.fillStyle = color;
	for (const [a, l] of [[-0.95, 0.42], [0, 0.55], [0.95, 0.42]]) {
		c.save();
		c.translate(x, y);
		c.rotate(a);
		c.beginPath();
		c.ellipse(0, -s * l, s * 0.17, s * l * 0.86, 0, 0, TAU);
		c.fill();
		c.restore();
	}
	c.beginPath();
	c.arc(x, y + s * 0.16, s * 0.16, 0, TAU);
	c.fill();
	c.beginPath();
	c.ellipse(x, y + s * 0.5, s * 0.07, s * 0.26, 0, 0, TAU);
	c.fill();
};
export const tapiz = (base: string, color: string, k = 190, paso = 0.42): Dibujo => (c, W, H) => {
	c.fillStyle = base;
	c.fillRect(0, 0, W, H);
	const p = paso * k;
	for (let j = 0; j * p < H + p; j++) for (let i = -1; i * p * 0.9 < W + p; i++) flor(c, (i + (j % 2 ? 0.5 : 0)) * p * 0.9, j * p, p * 0.62, color);
};
export const duela = (cs: string[], raya: string, k = 130): Dibujo => (c, W, H) => {
	const r = azar(4);
	const b = 0.24 * k;
	for (let i = 0; i * b < W; i++) {
		let y = -r() * k;
		while (y < H) {
			const l = (0.9 + r() * 0.9) * k;
			c.fillStyle = cs[Math.floor(r() * cs.length)];
			c.fillRect(i * b, y, b, l);
			c.fillStyle = raya;
			c.fillRect(i * b, y, b, 2.5);
			y += l;
		}
		c.fillStyle = raya;
		c.fillRect(i * b, 0, 2.5, H);
	}
};
export const ajedrez = (a: string, b: string, k = 130, t = 0.5): Dibujo => (c, W, H) => {
	const q = t * k;
	for (let j = 0; j * q < H; j++)
		for (let i = 0; i * q < W; i++) {
			c.fillStyle = (i + j) % 2 ? a : b;
			c.fillRect(i * q, j * q, q + 1, q + 1);
		}
};
/** puntitos de estrellas sobre el cielo */
export function estrellas(raiz: THREE.Group, n: number, semilla: number, x: number, y0: number, y1: number, z: number) {
	const r = azar(semilla);
	const m = new Copias(new THREE.CircleGeometry(1, 8), bas('#FFFFFF', {fog: false}), n);
	const d = Array.from({length: n}, () => [(r() - 0.5) * 2 * x, lerp(y0, y1, r()), 0.02 + r() * 0.045]);
	m.poner((i, o) => {
		o.position.set(d[i][0], d[i][1], z);
		o.scale.setScalar(d[i][2]);
	});
	raiz.add(m.mesh);
}
/** luna con cráteres y resplandor */
export function luna(r: number, x: number, y: number, z: number) {
	const g = new THREE.Group();
	const b = brillo('#BFD0FF', r * 6.5, 0.55);
	const a = new THREE.Mesh(new THREE.CircleGeometry(r, 48), bas('#FFF6D2', {fog: false}));
	g.add(b, a);
	for (const [u, v, k] of [[-0.35, 0.25, 0.2], [0.28, -0.3, 0.26], [0.35, 0.36, 0.13], [-0.2, -0.45, 0.13]]) {
		const c = new THREE.Mesh(new THREE.CircleGeometry(r * k, 24), bas('#F2E0A4', {fog: false}));
		c.position.set(u * r, v * r, 0.02);
		g.add(c);
	}
	g.position.set(x, y, z);
	return g;
}
/** cuadro colgado con marco dorado */
export function retrato(w: number, h: number, dibuja: Dibujo) {
	const g = new THREE.Group();
	const o = new Obra();
	o.caja(ORO, w + 0.16, h + 0.16, 0.05, 0, 0, 0).caja('#B98624', w + 0.05, h + 0.05, 0.06, 0, 0, 0.004);
	const m = letrero(w, h, dibuja, 260);
	m.position.z = 0.04;
	g.add(o.fin(), m);
	return g;
}
/** arbotante con dos velas */
export function arbotante(x: number, y: number, z: number, luz = 1.5) {
	const g = new THREE.Group();
	const o = new Obra();
	o.cil(ORO, 0.07, 0.07, 0.05, 0, 0, 0.03, 14, [Math.PI / 2, 0, 0]);
	for (const l of [-1, 1]) o.caja(ORO, 0.16, 0.03, 0.03, l * 0.09, -0.02, 0.08).cil(ORO, 0.05, 0.035, 0.03, l * 0.17, 0.0, 0.08, 10).cil('#FFFDF2', 0.024, 0.024, 0.15, l * 0.17, 0.09, 0.08, 8);
	g.add(o.fin());
	for (const l of [-1, 1]) {
		const f = fig(sSuave([[0, 0], [-0.03, 0.04], [0, 0.12], [0.03, 0.04]], 20, 0.5), '#FFB02E', 0, 0.01);
		f.position.set(l * 0.17, 0.165, 0.09);
		g.add(f);
	}
	const b = brillo('#FFC46B', luz, 0.55);
	b.position.set(0, 0.2, 0.12);
	g.add(b);
	g.position.set(x, y, z);
	return g;
}

/* ================================================================ la recámara del palacio */
export const MUEBLE = {x: -1.12, z: -1.24, y0: 0.5, w: 1.3, h: 1.78};
export const VENTANAL = {x: 1.32, z: -1.7, w: 1.6, h: 3.2, vidrio: [1.12, 1.23, -1.66] as V3};
/** lugar de cada joya dentro del mueble (cinco por repisa) */
export const REPISAS = Array.from({length: 15}, (_, i): V3 => [MUEBLE.x + ((i % 5) - 2) * 0.235, MUEBLE.y0 + 1.47 - Math.floor(i / 5) * 0.56, MUEBLE.z + 0.26]);
export class Recamara implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#F9E2B8', 30, 90);
	private hojas: THREE.Group[] = [];
	private cortinas: THREE.Group[] = [];
	vidrios = new THREE.Group();
	private candil = new THREE.Group();
	constructor() {
		const {raiz} = this;
		const V = VENTANAL;
		const M = MUEBLE;
		const w0 = V.x - V.w / 2;
		const w1 = V.x + V.w / 2;
		const p = pared(9, 6.4, (c, W, H) => {
			tapiz('#F6D48A', '#EDC26A')(c, W, H);
			const k = W / 9;
			const y = H - 1.12 * k;
			c.fillStyle = CREMA;
			c.fillRect(0, y, W, H - y);
			c.fillStyle = ORO;
			c.fillRect(0, y - 0.05 * k, W, 0.075 * k);
			c.fillRect(0, H - 0.2 * k, W, 0.03 * k);
			c.strokeStyle = '#E3C587';
			c.lineWidth = 5;
			for (let i = 0; i < 9; i++) {
				redondo(c, (i + 0.12) * k, y + 0.16 * k, 0.76 * k, 0.6 * k, 10);
				c.stroke();
			}
		}, 190, [cuadro(w0, 0.02, w1, V.h)]);
		p.position.z = V.z;
		raiz.add(p);
		raiz.add(piso(9, 12, duela(['#C98652', '#BF7B48', '#D3925E'], '#A5643A', 100), V.z, 100));
		// alfombra vino con cenefa dorada
		const a = letrero(4.6, 3.3, (c, W, H) => {
			c.fillStyle = '#B93254';
			redondo(c, 0, 0, W, H, 26);
			c.fill();
			c.strokeStyle = ORO;
			c.lineWidth = 12;
			redondo(c, 30, 30, W - 60, H - 60, 18);
			c.stroke();
			c.lineWidth = 4;
			redondo(c, 56, 56, W - 112, H - 112, 12);
			c.stroke();
			for (const [x, y] of [[0.5, 0.56], [0.22, 0.56], [0.78, 0.56]]) flor(c, W * x, H * y, 64, '#D9566F');
		}, 150);
		const al = conMapa(a.geometry, a);
		al.rotation.x = -Math.PI / 2;
		al.position.set(0, 0.012, 1.0);
		raiz.add(al);
		const o = new Obra();
		o.caja(CREMA, 9, 0.2, 0.08, 0, 0.1, V.z + 0.04).caja(ORO, 9, 0.12, 0.14, 0, 5.4, V.z + 0.06).caja(CREMA, 9, 0.9, 0.1, 0, 5.9, V.z + 0.05);
		// ---- ventanal: marco y cuadros de vidrio
		o.caja(CREMA, 0.14, V.h + 0.1, 0.2, w0 - 0.07, V.h / 2, V.z + 0.05).caja(CREMA, 0.14, V.h + 0.1, 0.2, w1 + 0.07, V.h / 2, V.z + 0.05).caja(CREMA, V.w + 0.4, 0.2, 0.24, V.x, V.h + 0.1, V.z + 0.05).caja(ORO, V.w + 0.5, 0.06, 0.28, V.x, V.h + 0.22, V.z + 0.05);
		o.caja(CREMA, 0.12, V.h, 0.09, V.x, V.h / 2, V.z + 0.02);
		for (const l of [-1, 1]) o.caja(CREMA, 0.05, V.h, 0.07, V.x + l * 0.42, V.h / 2, V.z + 0.01).caja(CREMA, 0.08, V.h, 0.08, V.x + l * 0.76, V.h / 2, V.z + 0.01);
		for (const y of [0.1, 0.82, 1.62, 2.42, 3.14]) o.caja(CREMA, V.w, y < 0.5 ? 0.22 : 0.06, 0.075, V.x, y, V.z + 0.01);
		o.mas(bola(0.045, 2, 0, 1), ORO, [V.x - 0.0, 1.22, V.z + 0.12]);
		// balcón
		o.caja('#C9CCE8', 5, 0.14, 0.2, V.x, 0.92, -3.0);
		for (let i = -6; i <= 6; i++) o.cil('#DDE0F4', 0.075, 0.075, 0.86, V.x + i * 0.3, 0.44, -3.0, 8);
		o.caja('#AEB2D8', 5, 0.1, 1.5, V.x, -0.04, -2.5);
		// ---- mueble de las joyas
		const {x: mx, z: mz, y0, w, h} = M;
		for (const l of [-1, 1]) for (const d of [-0.14, 0.14]) o.cil(ORO, 0.035, 0.06, y0, mx + l * (w / 2 - 0.06), y0 / 2, mz + d, 8);
		o.caja(CREMA, w + 0.12, h + 0.12, 0.4, mx, y0 + h / 2, mz).caja(ORO, w + 0.24, 0.07, 0.5, mx, y0 + h + 0.09, mz).caja(ORO, w + 0.24, 0.06, 0.5, mx, y0 - 0.08, mz);
		o.mas(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 24, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), CREMA, [mx, y0 + h + 0.12, mz]).mas(bola(0.075, 2, 0, 1), ORO, [mx, y0 + h + 0.58, mz]);
		raiz.add(o.fin());
		// terciopelo con la silueta de lo que ya no está
		const t = pared(w - 0.06, h - 0.04, (c, W, H) => {
			c.fillStyle = '#6A3AA6';
			c.fillRect(0, 0, W, H);
			const k = W / (w - 0.06);
			REPISAS.forEach(([x, y], i) => {
				const X = W / 2 + (x - mx) * k;
				const Y = H - (y - y0 - 0.02) * k;
				c.fillStyle = '#7E50BC';
				c.strokeStyle = '#B08BE6';
				c.lineWidth = 4;
				c.setLineDash([9, 7]);
				c.beginPath();
				if (i % 5 === 0) c.arc(X, Y - 0.01 * k, 0.085 * k, 0, TAU);
				else if (i % 5 === 1) {
					c.moveTo(X - 0.1 * k, Y + 0.05 * k);
					c.lineTo(X - 0.105 * k, Y - 0.03 * k);
					c.lineTo(X, Y - 0.09 * k);
					c.lineTo(X + 0.105 * k, Y - 0.03 * k);
					c.lineTo(X + 0.1 * k, Y + 0.05 * k);
					c.closePath();
				} else if (i % 5 === 2) c.ellipse(X, Y, 0.065 * k, 0.085 * k, 0, 0, TAU);
				else if (i % 5 === 3) c.arc(X, Y, 0.075 * k, 0, TAU);
				else {
					c.ellipse(X - 0.045 * k, Y, 0.035 * k, 0.07 * k, 0, 0, TAU);
					c.moveTo(X + 0.08 * k, Y);
					c.ellipse(X + 0.045 * k, Y, 0.035 * k, 0.07 * k, 0, 0, TAU);
				}
				c.fill();
				c.stroke();
			});
			c.setLineDash([]);
			c.fillStyle = ORO;
			for (const y of [0.52, 1.08]) c.fillRect(0, H - y * k, W, 0.028 * k);
		}, 300);
		t.position.set(mx, y0 + 0.02, mz + 0.206);
		raiz.add(t);
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			const q = new Obra();
			q.caja(CREMA, w / 2, h, 0.05, (l * -w) / 4, h / 2, 0).caja('#EBD9B2', w / 2 - 0.16, h - 0.2, 0.056, (l * -w) / 4, h / 2, 0).caja(ORO, 0.03, 0.2, 0.09, l * -(w / 2 - 0.06), h / 2, 0.02);
			g.add(q.fin());
			g.position.set(mx + l * (w / 2 + 0.03), y0, mz + 0.22);
			this.hojas.push(g);
			raiz.add(g);
		}
		// ---- noche detrás del ventanal
		const ci = cielo([[0, '#1F2272'], [0.55, '#4A46B8'], [1, '#A77BD6']], 9, 8, -7, 2.6);
		ci.position.x = V.x;
		raiz.add(ci, luna(0.42, V.x + 0.42, 2.62, -6.6));
		const es = new THREE.Group();
		estrellas(es, 26, 5, 2.2, 1.6, 4.4, -6.5);
		es.position.x = V.x;
		raiz.add(es);
		const ar = new Obra();
		for (const [x, s, k] of [[-0.9, 0.75, 1], [0.2, 0.55, 2], [1.0, 0.85, 3]]) ar.mas(bola(s, 2, 0.12, k), ['#3A3F9C', '#434AAE', '#343888'][k % 3], [V.x + x, 0.75, -4.6]);
		raiz.add(ar.fin(false));
		// vidrio roto: hoyo con picos y rajaduras
		const [vx, vy, vz] = V.vidrio;
		const pico: P2[] = Array.from({length: 14}, (_, i): P2 => {
			const an = (i / 14) * TAU;
			const r = i % 2 ? 0.1 : 0.2 + 0.05 * Math.sin(i * 3.1);
			return [Math.cos(an) * r * 0.8, Math.sin(an) * r * 1.3];
		});
		const g = new THREE.Group();
		g.add(malla(geo(sCaja(0.36, 0.74, 0.004)), PE.de('#BFE6FF', 0.55), 0), malla(geo(sPuntos(pico)), PE.de('#23245F'), 1), malla(trazo([...pico, pico[0]], 0.016), PE.de('#FFFFFF'), 2));
		for (const [x, y, x1, y1] of [[0.12, 0.2, 0.17, 0.34], [-0.13, 0.16, -0.17, 0.3], [0.14, -0.14, 0.17, -0.3], [-0.1, -0.22, -0.16, -0.35]]) g.add(malla(trazo([[x, y], [(x + x1) / 2 + 0.02, (y + y1) / 2], [x1, y1]], 0.012), PE.de('#FFFFFF'), 2));
		g.position.set(vx, vy, vz);
		raiz.add(g);
		// pedacitos en el piso
		const r = azar(9);
		for (let i = 0; i < 13; i++) {
			const s = 0.05 + r() * 0.07;
			const f = fig(sPuntos([[-s, -s * 0.4], [s * 0.9, -s * 0.6], [s * 0.1, s]]), i % 3 ? '#CFEFFF' : '#FFFFFF', 0, 0.011);
			f.rotation.set(-Math.PI / 2, 0, r() * 6);
			f.position.set(vx - 0.35 + r() * 0.85, 0.022 + i * 0.0006, -1.42 + r() * 0.62);
			this.vidrios.add(f);
		}
		raiz.add(this.vidrios);
		// cortinas
		for (const l of [-1, 1]) {
			const q = new THREE.Group();
			const s = sSuave([[0, 3.42], [l * -0.46, 3.42], [l * -0.36, 2.5], [l * -0.12, 1.5], [l * -0.02, 1.36], [l * -0.12, 1.2], [l * -0.22, 0.6], [l * -0.26, 0.04], [l * 0.18, 0.04], [l * 0.2, 1.4]], 90, 0.35);
			q.add(fig(s, '#C2385A', 0, 0.026, true));
			for (const [a0, a1, b0, b1] of [[-0.12, 3.35, -0.02, 1.6], [-0.28, 3.35, -0.05, 1.7], [0.04, 3.3, 0.06, 1.6], [-0.1, 1.1, -0.16, 0.1], [0.05, 1.15, 0.04, 0.1]]) q.add(malla(trazo(arco([l * a0, a1], [l * (a0 + b0) * 0.5 - l * 0.02, (a1 + b1) / 2], [l * b0, b1], 8), 0.016), PE.de('#94223F'), 1));
			q.add(malla(trazo(arco([l * -0.14, 1.42], [l * 0.02, 1.28], [l * 0.18, 1.42], 8), 0.07), PE.de(TINTA), 2), malla(trazo(arco([l * -0.14, 1.42], [l * 0.02, 1.28], [l * 0.18, 1.42], 8), 0.036), PE.de(ORO), 2.4));
			q.position.set(V.x + l * (V.w / 2 + 0.12), 0, V.z + 0.22);
			this.cortinas.push(q);
			raiz.add(q);
		}
		const cen = fig(sPuntos([...[[-1.35, 3.72], [1.35, 3.72]] as P2[], ...[1.35, 0.9, 0.45, 0, -0.45, -0.9].flatMap((x): P2[] => arco([x, 3.42], [x - 0.225, 3.18], [x - 0.45, 3.42], 8))]), '#C2385A', 0, 0.026);
		cen.position.set(V.x, 0, V.z + 0.3);
		cen.add(malla(trazo([[-1.35, 3.66], [1.35, 3.66]], 0.05), PE.de(ORO), 1));
		raiz.add(cen);
		// ---- cuadro de la princesa, velas y candil
		const re = retrato(0.62, 0.8, (c, W, H) => {
			c.fillStyle = '#4FA3B8';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#F0719C';
			c.beginPath();
			c.ellipse(W / 2, H * 1.02, W * 0.4, H * 0.32, 0, 0, TAU);
			c.fill();
			c.fillStyle = '#8C4A28';
			c.beginPath();
			c.ellipse(W / 2, H * 0.42, W * 0.31, H * 0.27, 0, 0, TAU);
			c.ellipse(W / 2, H * 0.14, W * 0.14, H * 0.11, 0, 0, TAU);
			c.fill();
			c.fillStyle = '#FBDCC4';
			c.beginPath();
			c.ellipse(W / 2, H * 0.48, W * 0.23, H * 0.21, 0, 0, TAU);
			c.fill();
			c.fillStyle = TINTA;
			for (const l of [-1, 1]) {
				c.beginPath();
				c.ellipse(W / 2 + l * W * 0.085, H * 0.47, W * 0.026, H * 0.03, 0, 0, TAU);
				c.fill();
			}
			c.strokeStyle = TINTA;
			c.lineWidth = 5;
			c.beginPath();
			c.arc(W / 2, H * 0.53, W * 0.075, 0.3, Math.PI - 0.3);
			c.stroke();
		});
		re.position.set(-0.2, 2.72, V.z + 0.04);
		raiz.add(re, arbotante(-0.16, 1.8, V.z + 0.03), arbotante(-2.3, 2.3, V.z + 0.03));
		const cd = new Obra();
		cd.cil(ORO, 0.03, 0.03, 1.2, 0, 0.6, 0, 8).mas(bola(0.11, 2, 0, 1), ORO, [0, 0, 0]).mas(new THREE.TorusGeometry(0.55, 0.03, 8, 26).rotateX(Math.PI / 2), ORO, [0, 0.05, 0]);
		for (let i = 0; i < 8; i++) {
			const an = (i / 8) * TAU;
			cd.cil('#FFFDF2', 0.026, 0.026, 0.16, Math.cos(an) * 0.55, 0.14, Math.sin(an) * 0.55, 8).mas(new THREE.ConeGeometry(0.03, 0.1, 8), '#FFB02E', [Math.cos(an) * 0.55, 0.28, Math.sin(an) * 0.55]).mas(new THREE.OctahedronGeometry(0.05), '#CFF2FF', [Math.cos(an) * 0.55, -0.08, Math.sin(an) * 0.55]);
		}
		this.candil.add(cd.fin(false));
		const b = brillo('#FFC46B', 3.2, 0.5);
		b.position.z = 0.6;
		this.candil.add(b);
		this.candil.position.set(-0.1, 4.2, 0.1);
		raiz.add(this.candil);
		luces(raiz, '#FFF7E6', '#D9A27E', 2.2, '#FFE6BE', 1.75, [-2.6, 6.5, 7], [0, 1, -0.8], 4.5);
	}
	/** puertas del mueble (0 cerradas, 1 abiertas) */
	poner(t: number, abre = 1, viento = 0.3) {
		this.hojas.forEach((h, i) => (h.rotation.y = (i ? 1 : -1) * abre * (1.95 + 0.03 * Math.sin(t * 2 + i)) * (i ? 1 : 1)));
		this.cortinas.forEach((c, i) => {
			c.rotation.z = 0.012 * Math.sin(t * 1.7 + i * 2) * (1 + viento);
			c.scale.x = 1 + 0.05 * viento * Math.sin(t * 2.6 + i);
		});
		this.candil.rotation.z = 0.02 * Math.sin(t * 1.4);
	}
}

/* ================================================================ el jardín y el palacio de noche */
export const MURO = {z: -0.7, alto: 2.02};
export const ESCALERA = {x: 0.62, z: -0.36, alto: 2.35};
export class Jardin implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#7E6BD0', 14, 48);
	escalera = new THREE.Group();
	private ventanas: THREE.Mesh[] = [];
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#20226E'], [0.42, '#4B45B4'], [0.68, '#9A6FD0'], [0.86, '#F09AB8'], [1, '#FFC9A0']], 90, 50, -30, 11));
		estrellas(raiz, 90, 3, 14, 6, 26, -29);
		raiz.add(luna(1.7, 5.6, 15.4, -28));
		// palacio
		const o = new Obra();
		const P = '#F6DDBC';
		const T = '#4C64C8';
		o.caja(P, 11, 5.6, 1, 0, 2.8, -8).caja('#E9C79E', 11.3, 0.22, 1.2, 0, 5.6, -8).caja('#E9C79E', 11.2, 0.12, 1.1, 0, 3.6, -7.96);
		o.mas(new THREE.CylinderGeometry(0.1, 5.2, 1.5, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.16), T, [0, 6.4, -8]);
		for (const x of [-4.7, 0, 4.7]) {
			const w = x ? 1.9 : 2.7;
			o.caja('#FFE9CB', w, x ? 6.6 : 6.4, 1.2, x, x ? 3.3 : 3.2, -7.8).caja('#E9C79E', w + 0.24, 0.2, 1.4, x, x ? 6.6 : 6.4, -7.8);
			o.mas(new THREE.ConeGeometry(w * 0.78, x ? 2.1 : 1.7, 4).rotateY(Math.PI / 4), T, [x, x ? 7.7 : 7.3, -7.8]).mas(bola(0.13, 1, 0, 1), ORO, [x, x ? 8.8 : 8.2, -7.8]);
		}
		raiz.add(o.fin(false));
		const vent = (x: number, y: number, w: number, h: number, z: number, prendida: boolean) => {
			const m = new THREE.Mesh(geo(sSuave([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h * 0.2], [w * 0.3, h * 0.46], [0, h / 2], [-w * 0.3, h * 0.46], [-w / 2, h * 0.2]], 30, 0.2)), bas(prendida ? '#FFE07A' : '#6C7FD8'));
			m.position.set(x, y, z);
			raiz.add(m);
			for (const s of [trazo([[0, -h / 2], [0, h / 2]], 0.05), trazo([[-w / 2, 0], [w / 2, 0]], 0.05)]) {
				const q = new THREE.Mesh(s, bas('#C98A4B'));
				q.position.set(x, y, z + 0.01);
				raiz.add(q);
			}
			if (prendida) this.ventanas.push(m);
		};
		for (const x of [-3.2, -2.3, 2.3, 3.2]) for (const y of [2.6, 4.5]) vent(x, y, 0.52, 0.98, -7.48, (x * 10 + y * 7) % 3 > 0.8);
		for (const x of [-4.7, 4.7]) for (const y of [2.6, 4.5, 5.9]) vent(x, y, 0.6, 0.95, -7.18, y !== 4.5);
		for (const x of [-0.75, 0, 0.75]) for (const y of [2.6, 4.7]) vent(x, y, 0.52, 1.05, -7.18, !(x === 0 && y === 2.6));
		// muro de piedra
		const m = pared(14, MURO.alto, (c, W, H) => {
			c.fillStyle = '#6E62A8';
			c.fillRect(0, 0, W, H);
			const r = azar(6);
			const k = W / 14;
			const f = 0.29 * k;
			for (let j = 0; j * f < H; j++) {
				let x = -r() * 0.4 * k;
				while (x < W) {
					const w = (0.4 + r() * 0.35) * k;
					c.fillStyle = ['#B3A6E0', '#A598D6', '#C2B6EA', '#9C8FCE'][Math.floor(r() * 4)];
					redondo(c, x + 3, j * f + 3, w - 6, f - 6, 9);
					c.fill();
					x += w;
				}
			}
		}, 150);
		m.position.z = MURO.z;
		raiz.add(m);
		const q = new Obra();
		q.caja('#D6CCF4', 14, 0.13, 0.5, 0, MURO.alto + 0.05, MURO.z - 0.14).caja('#8E80C4', 14, MURO.alto, 0.36, 0, MURO.alto / 2, MURO.z - 0.2);
		// pasto, camino y matas
		q.caja('#4F9E78', 44, 0.1, 30, 0, -0.056, 6).caja('#D9C6E8', 12, 0.012, 1.7, 0, 0.0, 1.0);
		for (const [x, s, k] of [[-2.35, 0.44, 1], [-1.85, 0.32, 2], [2.3, 0.46, 3], [1.92, 0.3, 4], [-3.1, 0.5, 5], [3.1, 0.5, 6]]) q.mas(bola(s, 2, 0.16, k), ['#3E9A6A', '#4CB07C', '#348A60'][k % 3], [x, s * 0.62, MURO.z + 0.36]);
		arbol(q, -3.4, -2.6, 2.6, 1, ['#3E8F78', '#4BA388', '#357F6C']);
		arbol(q, 3.7, -2.9, 2.9, 2, ['#3E8F78', '#4BA388', '#357F6C']);
		raiz.add(q.fin());
		jardin(raiz, -3.4, 3.4, -0.25, 0.1, 46, 8, ['#5BB884', '#469E70', '#74CC98', '#3E8F66']);
		jardin(raiz, -3.4, 3.4, 1.95, 3.6, 60, 14, ['#5BB884', '#469E70', '#74CC98', '#3E8F66']);
		// farol
		const fa = new Obra();
		fa.cil('#3A3468', 0.05, 0.04, 2.5, -1.62, 1.25, 0.0, 9).cil('#3A3468', 0.12, 0.09, 0.12, -1.62, 0.06, 0.0, 9).cil('#FFE79A', 0.11, 0.16, 0.34, -1.62, 2.7, 0.0, 6).mas(new THREE.ConeGeometry(0.22, 0.2, 6), '#3A3468', [-1.62, 2.98, 0.0]);
		raiz.add(fa.fin());
		const b = brillo('#FFD27A', 2.6, 0.75);
		b.position.set(-1.62, 2.7, 0.2);
		raiz.add(b);
		// escalera recargada
		const e = new Obra();
		for (const l of [-1, 1]) e.caja('#E0A45A', 0.075, ESCALERA.alto, 0.06, l * 0.24, ESCALERA.alto / 2, 0);
		for (let i = 0; i < 7; i++) e.cil('#C98A4B', 0.032, 0.032, 0.5, 0, 0.25 + i * 0.31, 0, 8, [0, 0, Math.PI / 2]);
		this.escalera.add(e.fin());
		this.escalera.position.set(ESCALERA.x, 0, ESCALERA.z);
		this.escalera.rotation.x = -0.13;
		raiz.add(this.escalera);
		luces(raiz, '#DCD6FF', '#6E8FB8', 2.3, '#FFE2B8', 1.35, [-3, 6, 7], [0, 1, 0], 5);
	}
	poner(t: number, escalera = true) {
		this.escalera.visible = escalera;
		this.ventanas.forEach((v, i) => ((v.material as THREE.MeshBasicMaterial).color.set('#FFE07A').multiplyScalar(0.95 + 0.05 * Math.sin(t * 3 + i * 1.7))));
	}
}

/* ================================================================ el salón: todos en la banca */
export const BANCA = {y: 0.52, z: -0.42, x0: -4.6, x1: 3.0};
export class Salon implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FCE3E0', 30, 90);
	constructor() {
		const {raiz} = this;
		const p = pared(12, 6, (c, W, H) => {
			c.fillStyle = '#7CC4C9';
			c.fillRect(0, 0, W, H);
			const k = W / 12;
			for (let i = 0; i < 6; i++) {
				const x = (i * 2 + 0.28) * k;
				c.fillStyle = '#8FD2D6';
				redondo(c, x, H - 4.7 * k, 1.44 * k, 3.4 * k, 22);
				c.fill();
				c.strokeStyle = ORO;
				c.lineWidth = 9;
				c.stroke();
				flor(c, x + 0.72 * k, H - 1.72 * k, 0.24 * k, '#7CC4C9');
			}
			c.fillStyle = CREMA;
			c.fillRect(0, H - 1.05 * k, W, 1.05 * k);
			c.fillStyle = ORO;
			c.fillRect(0, H - 1.1 * k, W, 0.07 * k);
		}, 150);
		p.position.set(-0.8, 0, -1.4);
		raiz.add(p);
		const f = piso(12, 12, ajedrez('#FFF3E0', '#E9A7A0', 100, 0.62), -1.4, 100);
		f.position.x = -0.8;
		raiz.add(f);
		const o = new Obra();
		o.caja(CREMA, 12, 0.2, 0.07, -0.8, 0.1, -1.36).caja(ORO, 12, 0.13, 0.16, -0.8, 5.0, -1.32);
		for (let i = -3; i <= 2; i++) {
			const x = i * 2 + 0.2;
			o.cil('#FFFDF6', 0.17, 0.15, 4.6, x, 2.5, -1.14, 16).cil(ORO, 0.23, 0.23, 0.12, x, 0.24, -1.14, 16).cil('#FFFDF6', 0.26, 0.26, 0.2, x, 0.1, -1.14, 16).cil(ORO, 0.2, 0.26, 0.2, x, 4.76, -1.14, 16);
		}
		// banca larguísima
		const L = BANCA.x1 - BANCA.x0;
		const c = (BANCA.x0 + BANCA.x1) / 2;
		o.caja('#C2385A', L, 0.14, 0.62, c, BANCA.y - 0.07, BANCA.z - 0.1).caja(ORO, L + 0.04, 0.05, 0.64, c, BANCA.y - 0.16, BANCA.z - 0.1);
		for (let i = 0; i <= 8; i++) for (const d of [-0.3, 0.14]) o.cil(ORO, 0.03, 0.045, BANCA.y - 0.16, lerp(BANCA.x0 + 0.1, BANCA.x1 - 0.1, i / 8), (BANCA.y - 0.16) / 2, BANCA.z + d, 8);
		raiz.add(o.fin());
		for (const x of [-4.8, -2.8, -0.8, 1.2]) raiz.add(arbotante(x + 0.0, 2.75, -1.36, 1.7));
		luces(raiz, '#FFFFFF', '#E8B9A8', 2.15, '#FFF0D2', 1.7, [-2.5, 7, 7], [-0.8, 0.8, 0], 6);
	}
}

/* ================================================================ la fila de sospechosos */
/** lugar de cada quien en la fila: A, B, C, D */
export const FILA = [-1.29, -0.43, 0.43, 1.29];
export class Fila implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#CFE0F6', 30, 90);
	private focos: THREE.Mesh[] = [];
	private charcos: THREE.Mesh[] = [];
	constructor() {
		const {raiz} = this;
		const p = pared(8, 5.6, (c, W, H) => {
			c.fillStyle = '#D9E8FA';
			c.fillRect(0, 0, W, H);
			const k = W / 8;
			for (let y = 0.2; y < 3.2; y += 0.2) {
				const e = Math.round(y * 10) % 10 === 0;
				c.fillStyle = e ? '#6E8FD0' : '#A9C2EC';
				c.fillRect(0, H - y * k, W, e ? 7 : 4);
			}
			for (const y of [1, 2]) for (const x of [2.22, 5.78]) letra(c, `${y}.00 m`, x * k, H - (y + 0.09) * k, 0.13 * k, '#4F6FB8');
		}, 170);
		p.position.z = -0.95;
		raiz.add(p, piso(8, 12, duela(['#8FA3D6', '#8498CC', '#9AAEDE'], '#6E82B8', 100), -0.95, 100));
		const o = new Obra();
		o.caja('#5B73B8', 8, 0.24, 0.08, 0, 0.12, -0.9).caja('#6E86C8', 4.3, 0.2, 1.0, 0, 0.1, -0.38).caja('#4F66A8', 4.34, 0.05, 1.02, 0, 0.2, -0.38);
		o.caja('#3A3468', 4.4, 0.09, 0.12, 0, 3.72, 0.4);
		for (const x of FILA) o.mas(new THREE.CylinderGeometry(0.09, 0.2, 0.26, 14).rotateX(-0.35), '#3A3468', [x, 3.58, 0.42]);
		raiz.add(o.fin());
		const l = letrero(2.7, 0.5, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 30);
			c.fill();
			c.fillStyle = '#C2385A';
			redondo(c, 10, 10, W - 20, H - 20, 22);
			c.fill();
			letra(c, 'SOSPECHOSOS', W / 2, H * 0.54, H * 0.55, '#FFE7A3');
		}, 330);
		l.position.set(0, 4.12, 0.36);
		raiz.add(l);
		for (const x of FILA) {
			// el cono va detrás de cada quien: alumbra la pared y no le cambia el color a la cara
			const h = haz(0.5, 0.14, 3.35, '#FFF2B8', 0.42);
			h.position.set(x, 1.9, -0.68);
			h.scale.z = 0.3;
			this.focos.push(h);
			const c = new THREE.Mesh(new THREE.CircleGeometry(0.42, 30).rotateX(-Math.PI / 2), bas('#FFF6C8', {transparent: true, opacity: 0.55, depthWrite: false}));
			c.position.set(x, 0.235, -0.3);
			c.scale.z = 0.8;
			c.renderOrder = 1;
			this.charcos.push(c);
			raiz.add(h, c);
		}
		luces(raiz, '#F2F6FF', '#93A8DC', 2.0, '#FFF3D8', 1.6, [-2, 6, 7], [0, 1, 0], 4);
	}
	/** luz de cada foco, 0 a 1 */
	poner(luz: number[]) {
		luz.forEach((k, i) => {
			this.focos[i].visible = this.charcos[i].visible = k > 0.02;
			(this.focos[i].material as THREE.MeshBasicMaterial).color.set('#FFF2B8').multiplyScalar(0.26 * k);
			(this.charcos[i].material as THREE.MeshBasicMaterial).opacity = 0.5 * k;
		});
	}
}

/* ================================================================ la casa de huéspedes en Nueva York */
export const PUERTA_J = {x: 0.72, z: -1.3, w: 0.98, h: 2.2};
export class Pension implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#CDE6CF', 30, 90);
	private hoja = new THREE.Group();
	private rendija: THREE.Mesh;
	constructor() {
		const {raiz} = this;
		const {x, z, w, h} = PUERTA_J;
		const p = pared(8, 5.6, (c, W, H) => {
			const k = W / 8;
			for (let i = 0; i * 0.22 < 8; i++) {
				c.fillStyle = i % 2 ? '#8CCBA6' : '#9AD6B2';
				c.fillRect(i * 0.22 * k, 0, 0.22 * k + 1, H);
			}
			c.fillStyle = '#A9683C';
			c.fillRect(0, H - 1.0 * k, W, k);
			c.fillStyle = '#8E5430';
			c.fillRect(0, H - 1.02 * k, W, 0.07 * k);
			for (let i = 0; i < 27; i++) c.fillRect(i * 0.3 * k, H - 0.95 * k, 4, 0.95 * k);
		}, 180, [cuadro(x - w / 2, 0, x + w / 2, h)]);
		p.position.z = z;
		raiz.add(p, piso(8, 12, duela(['#D9A066', '#CF9358', '#E0AA72'], '#B07A42', 100), z, 100));
		const o = new Obra();
		o.caja('#6B3F22', 0.12, h + 0.12, 0.16, x - w / 2 - 0.06, h / 2, z + 0.04).caja('#6B3F22', 0.12, h + 0.12, 0.16, x + w / 2 + 0.06, h / 2, z + 0.04).caja('#6B3F22', w + 0.36, 0.14, 0.18, x, h + 0.07, z + 0.04);
		// cuarto de Jean por dentro: luz de vela
		o.caja('#FFD08A', 2.4, 3, 0.05, x, 1.5, z - 1.5).caja('#C98A5A', 2.4, 0.02, 1.6, x, -0.004, z - 0.75).caja('#F2B765', 0.05, 3, 1.3, x + 0.8, 1.5, z - 0.85);
		// la puerta del vecino, cerrada y con luz por debajo
		const v = -1.22;
		o.caja('#6B3F22', 1.2, h + 0.12, 0.08, v, h / 2, z + 0.02).caja('#4F9F9B', 0.98, h, 0.1, v, h / 2, z + 0.03);
		for (const [dx, y, q] of [[-0.22, 1.55, 0.78], [0.22, 1.55, 0.78], [-0.22, 0.55, 0.62], [0.22, 0.55, 0.62]]) o.caja('#5FB3AE', 0.32, q, 0.12, v + dx, y, z + 0.03);
		o.mas(bola(0.045, 2, 0, 1), ORO, [v + 0.4, 1.06, z + 0.13]);
		// mesita con florero
		raiz.add(o.fin());
		const r = brillo('#FFD27A', 1.6, 0.8);
		r.scale.set(1, 0.3, 1);
		r.position.set(v, 0.05, z + 0.2);
		this.rendija = r;
		raiz.add(r);
		const num = (n: string, nx: number, y: number) => {
			const m = letrero(0.26, 0.26, (c, W, H) => {
				c.fillStyle = TINTA;
				c.beginPath();
				c.arc(W / 2, H / 2, W / 2, 0, TAU);
				c.fill();
				c.fillStyle = ORO;
				c.beginPath();
				c.arc(W / 2, H / 2, W / 2 - 9, 0, TAU);
				c.fill();
				letra(c, n, W / 2, H * 0.54, H * 0.58, TINTA);
			}, 500);
			m.position.set(nx, y, z + 0.1);
			return m;
		};
		raiz.add(num('7', v, 1.98), num('8', x, h + 0.36));
		// letrero de la casa
		const l = letrero(2.5, 0.62, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 26);
			c.fill();
			c.fillStyle = '#FFF3D0';
			redondo(c, 9, 9, W - 18, H - 18, 19);
			c.fill();
			letra(c, 'CASA DE HUÉSPEDES', W / 2, H * 0.36, H * 0.29, '#8E3B22');
			letra(c, 'NUEVA YORK · 1831', W / 2, H * 0.72, H * 0.23, '#2F6E9E');
		}, 330);
		l.position.set(-0.3, 3.22, z + 0.05);
		raiz.add(l, arbotante(-0.26, 1.9, z + 0.03, 1.7));
		// puerta que se abre
		const q = new Obra();
		q.caja('#E07B5A', w, h, 0.07, w / 2, h / 2, 0);
		for (const [dx, y, a] of [[0.28, 1.55, 0.78], [0.7, 1.55, 0.78], [0.28, 0.55, 0.62], [0.7, 0.55, 0.62]]) q.caja('#EE9374', 0.3, a, 0.09, dx, y, 0);
		q.mas(bola(0.045, 2, 0, 1), ORO, [w - 0.1, 1.06, 0.07]);
		this.hoja.add(q.fin());
		this.hoja.position.set(x - w / 2, 0, z + 0.03);
		raiz.add(this.hoja);
		luces(raiz, '#FFF6E4', '#C99A74', 2.1, '#FFE3B4', 1.7, [-2.5, 6, 7], [0, 1, -0.6], 4);
	}
	poner(t: number, abre: number) {
		this.hoja.rotation.y = 1.9 * abre;
		(this.rendija.material as THREE.MeshBasicMaterial).opacity = 0.7 + 0.2 * Math.sin(t * 5);
	}
}

/* ================================================================ el muelle */
export class Muelle implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#8C86D8', 16, 60);
	olas: Olas;
	private barco = new THREE.Group();
	private brillos: Copias;
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#1C2A78'], [0.5, '#3F5EC0'], [0.76, '#7FA5E8'], [0.9, '#FFC3A6'], [1, '#FFE0B0']], 90, 46, -30, 12));
		estrellas(raiz, 80, 8, 14, 7, 26, -29);
		raiz.add(luna(1.5, -3.6, 12.6, -28));
		// ciudad y mástiles a lo lejos
		const o = new Obra();
		const r = azar(12);
		for (let i = 0; i < 13; i++) {
			const x = -9 + i * 1.5;
			const h = 1.4 + r() * 1.9;
			o.caja(['#5262B4', '#5B6CC0', '#4A59A6'][i % 3], 1.3, h, 1, x, h / 2, -14);
			if (i % 2) o.mas(new THREE.ConeGeometry(0.95, 0.7, 4).rotateY(Math.PI / 4), '#3E4A94', [x, h + 0.34, -14]);
		}
		o.caja('#5B6CC0', 0.8, 3.6, 0.8, 3.7, 1.8, -13.6).mas(new THREE.ConeGeometry(0.5, 2.2, 6), '#3E4A94', [3.7, 4.7, -13.6]);
		raiz.add(o.fin(false));
		for (let i = 0; i < 26; i++) {
			const w = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.22), bas('#FFE07A', {fog: false}));
			w.position.set(-9.2 + Math.floor(i / 2) * 1.5 + (i % 2 ? 0.3 : -0.2), 0.75 + (i % 3) * 0.35, -13.4);
			raiz.add(w);
		}
		this.olas = new Olas([
			{z: -9, y: 0.02, h: 0.1, L: 1.3, v: 0.25, color: '#4F7FD0', ancho: 30},
			{z: -6, y: -0.16, h: 0.13, L: 1.5, v: -0.32, color: '#4472C6', ancho: 24},
			{z: -3.4, y: -0.34, h: 0.16, L: 1.7, v: 0.4, color: '#3A64B8', ancho: 20},
		]);
		raiz.add(this.olas.g);
		// barquito que nunca llegó: se aleja al fondo
		const b = new Obra();
		b.mas(new THREE.CylinderGeometry(0.95, 0.62, 0.42, 14, 1).scale(1, 1, 0.35), '#A5532E', [0, 0.2, 0]).caja('#F2C97A', 1.9, 0.06, 0.6, 0, 0.42, 0).cil('#6B4022', 0.035, 0.03, 1.7, 0, 1.2, 0, 8);
		this.barco.add(b.fin(false));
		const vela = fig(sSuave([[0.05, 0.55], [0.72, 0.62], [0.55, 1.2], [0.05, 1.95]], 40, 0.25), '#FFF6E2', 0, 0.03);
		const vela2 = fig(sSuave([[-0.05, 0.6], [-0.55, 0.64], [-0.05, 1.75]], 30, 0.2), '#FFD9B0', 0, 0.03);
		this.barco.add(vela, vela2);
		this.barco.position.set(1.3, -0.1, -7);
		raiz.add(this.barco);
		// tablas del muelle
		const p = piso(9, 12, duela(['#C08A5C', '#B47E50', '#CC966A'], '#8A5C38', 100), -1.7, 100);
		p.position.y = 0;
		raiz.add(p);
		const q = new Obra();
		q.caja('#8A5C38', 9, 0.34, 0.12, 0, -0.18, -1.7);
		for (const x of [-2.2, -0.75, 0.75, 2.2]) q.cil('#9A6A42', 0.13, 0.13, 1.5, x, 0.1, -1.62, 12).cil('#7A4E2E', 0.145, 0.145, 0.07, x, 0.84, -1.62, 12);
		for (const x of [-2.2, 0.75]) q.mas(new THREE.TorusGeometry(0.16, 0.035, 8, 20).rotateX(Math.PI / 2), '#F0D3A0', [x, 0.6, -1.62]);
		// farol y cajas
		q.cil('#2F3A6E', 0.055, 0.045, 2.75, -1.42, 1.37, -0.95, 9).cil('#2F3A6E', 0.13, 0.1, 0.12, -1.42, 0.06, -0.95, 9).cil('#FFE79A', 0.12, 0.17, 0.36, -1.42, 2.95, -0.95, 6).mas(new THREE.ConeGeometry(0.24, 0.22, 6), '#2F3A6E', [-1.42, 3.25, -0.95]);
		q.caja('#D9A066', 0.62, 0.5, 0.5, 1.72, 0.25, -1.05).caja('#B47E50', 0.64, 0.06, 0.52, 1.72, 0.25, -1.05).caja('#E0AA72', 0.46, 0.38, 0.4, 1.66, 0.69, -1.05, [0, 0.2, 0]);
		raiz.add(q.fin());
		const l = brillo('#FFD27A', 1.7, 0.6);
		l.position.set(-1.42, 2.95, -0.75);
		raiz.add(l);
		// letrero del barco
		const g = new THREE.Group();
		const s = new Obra();
		s.cil('#8A5C38', 0.045, 0.045, 1.9, 0, 0.95, -0.04, 9);
		g.add(s.fin());
		const t = letrero(1.02, 0.6, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 20);
			c.fill();
			c.fillStyle = '#FFF3D0';
			redondo(c, 8, 8, W - 16, H - 16, 14);
			c.fill();
			letra(c, 'BARCO', W / 2, H * 0.34, H * 0.36, '#2F6E9E');
			letra(c, 'nunca llegó', W / 2, H * 0.72, H * 0.23, '#C2385A');
		}, 380);
		t.position.y = 1.85;
		g.add(t);
		g.position.set(1.62, 0, -1.3);
		g.rotation.z = -0.04;
		raiz.add(g);
		this.brillos = new Copias(new THREE.PlaneGeometry(1, 0.05), bas('#FFE9B0', {transparent: true, opacity: 0.75, depthWrite: false}), 16);
		raiz.add(this.brillos.mesh);
		luces(raiz, '#E6ECFF', '#8C9CD0', 2.25, '#FFE4BC', 1.4, [-3, 6, 7], [0, 1, 0], 5);
	}
	poner(t: number) {
		this.olas.poner(t, 0.7);
		this.barco.position.set(1.3 + 0.05 * t, -0.12 + 0.05 * Math.sin(t * 1.6), -7);
		this.barco.rotation.z = 0.05 * Math.sin(t * 1.3);
		this.brillos.poner((i, o) => {
			const k = (i * 0.618) % 1;
			o.position.set(-2.6 + 0.5 * Math.sin(i * 2.4) + 0.05 * Math.sin(t * 2 + i), 0.0 - k * 0.3, -8.6 + k * 4.4);
			o.scale.set(0.25 + 0.5 * k + 0.12 * Math.sin(t * 3 + i * 2), 1, 1);
		});
	}
}

/* ================================================================ rejas que caen del cielo */
export function rejas(w = 1.5, h = 2.5) {
	const g = new THREE.Group();
	const o = new Obra();
	const n = Math.round(w / 0.23);
	for (let i = 0; i <= n; i++) o.cil('#5C6BA8', 0.036, 0.036, h, -w / 2 + (i / n) * w, h / 2, 0, 10);
	for (const y of [0.12, h * 0.55, h - 0.1]) o.caja('#46548C', w + 0.12, 0.09, 0.09, 0, y, 0);
	g.add(o.fin());
	return g;
}

/* ================================================================ el mapa de papel: de Bruselas a Nueva York */
/** por dónde va el barquito: k de 0 (Bruselas) a 1 (Nueva York) */
export const rutaEn = (k: number): [number, number] => [lerp(2.15, -2.05, k), 0.25 + 0.34 * Math.sin(k * Math.PI * 1.5 + 0.4)];
export class Mapa implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#C98652', 30, 90);
	private puntos: Copias;
	private ballena = new THREE.Group();
	private chorro: THREE.Group;
	private olas: Copias;
	constructor() {
		const {raiz} = this;
		const W0 = 10;
		const D0 = 6.4;
		const m = piso(W0, D0, (c, W, H) => {
			const k = W / W0;
			const X = (x: number) => (x + W0 / 2) * k;
			const Y = (z: number) => (z + D0 / 2) * k;
			c.fillStyle = '#F3DBA2';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#8FDCE8';
			redondo(c, 16, 16, W - 32, H - 32, 12);
			c.fill();
			// olitas
			c.strokeStyle = '#C4F1F6';
			c.lineWidth = 5;
			c.lineCap = 'round';
			const r = azar(21);
			for (let i = 0; i < 90; i++) {
				const x = r() * W;
				const y = r() * H;
				c.beginPath();
				c.moveTo(x, y);
				c.quadraticCurveTo(x + 10, y - 10, x + 20, y);
				c.quadraticCurveTo(x + 30, y - 10, x + 40, y);
				c.stroke();
			}
			const tierra = (ps: P2[], color: string) => {
				const s = sSuave(ps, 90, 0.5).getPoints(1);
				c.beginPath();
				s.forEach((q, i) => (i ? c.lineTo(X(q.x), Y(q.y)) : c.moveTo(X(q.x), Y(q.y))));
				c.closePath();
				c.lineJoin = 'round';
				c.strokeStyle = '#FFF3CF';
				c.lineWidth = 34;
				c.stroke();
				c.fillStyle = color;
				c.fill();
				c.strokeStyle = '#7A5A30';
				c.lineWidth = 8;
				c.stroke();
			};
			tierra([[-5.4, -3.6], [-1.7, -3.6], [-1.5, -2.6], [-2.2, -1.9], [-1.95, -1.2], [-2.5, -0.55], [-2.25, 0.1], [-2.6, 0.75], [-3.1, 1.5], [-3.0, 2.3], [-3.5, 3.6], [-5.4, 3.6]], '#BFE39A');
			tierra([[5.4, -3.6], [3.2, -3.6], [2.7, -2.7], [3.0, -1.9], [2.45, -1.3], [2.3, -0.6], [2.5, 0.1], [2.1, 0.8], [2.3, 1.5], [1.7, 2.1], [2.0, 3.0], [2.9, 3.6], [5.4, 3.6]], '#F2D98A');
			tierra([[1.25, -2.4], [1.65, -2.1], [1.55, -1.6], [1.85, -1.1], [1.35, -0.85], [1.1, -1.4], [1.3, -1.8]], '#F2D98A');
			// rosa de los vientos
			c.save();
			c.translate(X(0.1), Y(2.2));
			for (let i = 0; i < 8; i++) {
				c.rotate(Math.PI / 4);
				const l = (i % 2 ? 0.55 : 0.36) * k;
				c.fillStyle = i % 2 ? '#C2385A' : '#F3DBA2';
				c.beginPath();
				c.moveTo(0, -l);
				c.lineTo(0.09 * k, -0.09 * k);
				c.lineTo(-0.09 * k, -0.09 * k);
				c.closePath();
				c.fill();
			}
			c.restore();
			letra(c, 'BRUSELAS', X(3.05), Y(0.95), 0.3 * k, '#8E3B22');
			letra(c, 'NUEVA YORK', X(-3.3), Y(1.12), 0.3 * k, '#1F5F8E');
			for (const [x, z] of [[2.75, 0.45], [-2.72, 0.55]]) {
				c.fillStyle = TINTA;
				c.beginPath();
				c.arc(X(x), Y(z), 0.1 * k, 0, TAU);
				c.fill();
				c.fillStyle = '#E8505B';
				c.beginPath();
				c.arc(X(x), Y(z), 0.065 * k, 0, TAU);
				c.fill();
			}
		}, 0, 170);
		m.position.y = 0.02;
		raiz.add(m);
		const mesa = piso(26, 28, duela(['#A9683C', '#9C5F36', '#B57344'], '#7E4A28', 60), 0, 60);
		raiz.add(mesa);
		// al fondo, los libros del Inspector
		const libros = pared(30, 11, (c, W, H) => {
			const k = W / 30;
			c.fillStyle = '#6B3F3A';
			c.fillRect(0, 0, W, H);
			const r = azar(17);
			for (let y = 0.35; y < 11; y += 2.1) {
				c.fillStyle = '#4A2A3A';
				c.fillRect(0, H - (y + 1.75) * k, W, 1.75 * k);
				let x = 0.1;
				while (x < 30) {
					const w = 0.24 + r() * 0.34;
					const h = 1.1 + r() * 0.5;
					c.fillStyle = ['#C2545E', '#4F78C4', '#5BA88A', '#E0A94A', '#8A66C0', '#D98A5A'][Math.floor(r() * 6)];
					c.fillRect(x * k, H - (y + h) * k, w * k, h * k);
					c.fillStyle = 'rgba(255,240,200,0.55)';
					c.fillRect(x * k, H - (y + h * 0.78) * k, w * k, 0.09 * k);
					x += w + (r() < 0.1 ? 0.5 : 0.03);
				}
				c.fillStyle = '#8E5A44';
				c.fillRect(0, H - y * k, W, 0.3 * k);
			}
			c.fillStyle = 'rgba(60,24,60,0.28)';
			c.fillRect(0, 0, W, H);
		}, 60);
		libros.position.z = -13.4;
		raiz.add(libros);
		// ruta punteada que aparece al pasar
		this.puntos = new Copias(new THREE.CircleGeometry(0.045, 14).rotateX(-Math.PI / 2), bas('#C2385A'), 30);
		raiz.add(this.puntos.mesh);
		// ciudades de cartón que se levantan del mapa
		const casa = (x: number, z: number, w: number, h: number, c: string, t: string) => {
			const g = fig(sPuntos([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]), c, 0, 0.026, true);
			g.add(fig(sPuntos([[-w / 2 - 0.05, h], [w / 2 + 0.05, h], [0, h + w * 0.5]]), t, 1, 0.022));
			for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 0.28); j++) g.add(malla(geo(sCaja(w * 0.17, 0.13, 0.01, (i - 0.5) * w * 0.44, 0.2 + j * 0.27)), PE.de('#FFE07A'), 2));
			g.position.set(x, 0.03, z);
			raiz.add(g);
		};
		casa(3.5, -0.6, 0.62, 0.8, '#FFE9CB', '#4C64C8');
		casa(2.98, -0.48, 0.5, 1.2, '#F7C9A0', '#C2385A');
		casa(4.05, -0.45, 0.5, 0.95, '#FFD9E2', '#4C64C8');
		casa(-3.0, -0.35, 0.46, 1.05, '#E8937A', '#5B3A6E');
		casa(-3.5, -0.5, 0.5, 1.4, '#F2C97A', '#2F6E9E');
		casa(-4.0, -0.4, 0.46, 0.9, '#9FD9C0', '#5B3A6E');
		// ballena que saluda
		const b = this.ballena;
		b.add(fig(sSuave([[-0.44, 0], [-0.4, 0.26], [-0.12, 0.42], [0.2, 0.34], [0.44, 0.14], [0.56, 0.2], [0.62, 0]], 60, 0.45), '#4F8FE0', 0, 0.026), malla(geo(sSuave([[-0.42, 0], [-0.38, 0.12], [-0.1, 0.1], [0.2, 0.08], [0.3, 0]], 40, 0.5)), PE.de('#DDF3FF'), 1));
		b.add(malla(geo(sElipse(0.026, 0.034, -0.24, 0.21)), PE.de(TINTA), 2), malla(geo(sElipse(0.009, 0.011, -0.233, 0.224)), PE.de('#FFFFFF'), 2.4), malla(trazo(arco([-0.38, 0.14], [-0.31, 0.1], [-0.22, 0.13], 6), 0.016), PE.de(TINTA), 2), malla(geo(sElipse(0.03, 0.02, -0.16, 0.155)), PE.de('#FF9DB0', 0.9), 2));
		this.chorro = new THREE.Group();
		for (const l of [-1, 1]) this.chorro.add(malla(trazo(arco([0, 0], [l * 0.05, 0.2], [l * 0.2, 0.16], 8), 0.07), PE.de(TINTA)), malla(trazo(arco([0, 0], [l * 0.05, 0.2], [l * 0.2, 0.16], 8), 0.036), PE.de('#BDEBFF'), 0.5));
		this.chorro.position.set(-0.1, 0.42, 0.002);
		b.add(this.chorro);
		raiz.add(b);
		this.olas = new Copias(new THREE.ShapeGeometry(sSuave([[-0.3, 0], [-0.15, 0.09], [0, 0.0], [0.15, 0.09], [0.3, 0], [0, -0.05]], 30, 0.5)), bas('#FFFFFF', {side: THREE.DoubleSide}), 14);
		raiz.add(this.olas.mesh);
		luces(raiz, '#FFFFFF', '#D9B27E', 2.1, '#FFF0D2', 1.8, [-3, 8, 6], [0, 0, 0], 6);
	}
	/** t: segundos; k: por dónde va el barco; ballena: 0 escondida, 1 afuera */
	poner(t: number, k: number, ballena: number) {
		this.puntos.poner((i, o) => {
			const u = (i + 0.5) / 30;
			if (u > k) return false;
			const [x, z] = rutaEn(u);
			o.position.set(x, 0.034, z + 0.12);
		});
		this.ballena.visible = ballena > 0.02;
		this.ballena.position.set(0.05, 0.03 - 0.5 * (1 - ballena), -0.75);
		this.ballena.rotation.z = 0.06 * Math.sin(t * 5);
		this.chorro.scale.set(1, Math.max(0.01, ballena * (0.85 + 0.25 * Math.sin(t * 16))), 1);
		this.olas.poner((i, o) => {
			const r = (i * 0.618) % 1;
			o.position.set(-1.7 + (i / 13) * 3.4 + 0.06 * Math.sin(t * 2 + i), 0.05 + 0.02 * Math.sin(t * 4 + i * 2), -1.7 + r * 3.0);
			o.scale.setScalar(0.5 + 0.25 * r);
		});
	}
}
/** barquito de papel para cruzar el mapa: el casco va delante de quien viaja */
export class Barquito {
	g = new THREE.Group();
	constructor() {
		const c = fig(sSuave([[-0.62, 0.36], [-0.5, 0.08], [-0.3, 0], [0.32, 0], [0.52, 0.1], [0.68, 0.42], [0.4, 0.33], [0, 0.31], [-0.4, 0.33]], 70, 0.3), '#C2703A', 0, 0.028, true);
		c.add(malla(geo(sSuave([[-0.55, 0.22], [-0.47, 0.08], [-0.3, 0], [0.32, 0], [0.5, 0.1], [0.58, 0.2], [0, 0.14]], 50, 0.3)), PE.de('#8E4A24'), 1), malla(trazo([[-0.58, 0.3], [-0.38, 0.265], [0, 0.245], [0.4, 0.27], [0.62, 0.34]], 0.03), PE.de('#FFE07A'), 1.4));
		c.position.z = 0.24;
		const palo = fig(sCaja(0.045, 1.25, 0.01, 0.34, 0.85), '#8E5A2B', 0, 0.02);
		const vela = fig(sSuave([[0.4, 0.5], [1.02, 0.58], [0.86, 1.0], [0.4, 1.42]], 50, 0.25), '#FFF6E2', 0, 0.026, true);
		const f = fig(sPuntos([[0.34, 1.46], [0.34, 1.62], [0.62, 1.54]]), '#E8505B', 0, 0.02);
		this.g.add(c, palo, vela, f);
	}
}
