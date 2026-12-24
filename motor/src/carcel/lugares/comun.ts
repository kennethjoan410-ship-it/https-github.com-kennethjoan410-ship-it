import * as THREE from 'three';
import {bas, bola, Copias, lam, TAU, type V3} from '../../coco/base';
import {letrero, Obra} from '../../banco/lobby';
import {ladrillos} from '../../banco/escenarios';
import {geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {malla, pieza, Pinturas} from '../../banco/monito';
import {sCorazon} from '../elenco';
import {azar, lerp} from '../../util';

/* Piezas que se repiten en los lugares de la cárcel: paredes con huecos, matas, flores, ropa sucia, olas de teatro. */

/** pinturas planas de la escenografía (sin luz) */
export const PE = new Pinturas();
export const fig = (s: THREE.Shape, color: string, z = 0, borde = 0.026, sombra = false) => pieza(PE, s, color, z, borde, TINTA, sombra);

/** pared de ladrillo con huecos; el origen queda al centro de abajo */
export function muroCon(w: number, h: number, colores: string[], junta: string, semilla: number, fila: number, huecos: THREE.Path[]) {
	const m = ladrillos(w, h, colores, junta, semilla, fila);
	const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)]);
	s.holes.push(...huecos);
	const g = new THREE.ShapeGeometry(s, 24);
	const p = g.attributes.position;
	const u = g.attributes.uv;
	for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
	m.geometry.dispose();
	m.geometry = g;
	return m;
}
export const hueco = (x0: number, y0: number, x1: number, y1: number) => new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x0, y1), new THREE.Vector2(x1, y1), new THREE.Vector2(x1, y0)]);
/** hueco con la parte de arriba redonda */
export function arcoPuerta(cx: number, medio: number, recto: number) {
	const p = new THREE.Path();
	p.moveTo(cx - medio, 0);
	p.lineTo(cx - medio, recto);
	p.absarc(cx, recto, medio, Math.PI, 0, true);
	p.lineTo(cx + medio, 0);
	p.closePath();
	return p;
}

const mata = () => {
	const g = new THREE.BufferGeometry();
	const v: number[] = [];
	for (const [a, h, x] of [[-0.42, 0.62, -0.2], [0, 1, 0.02], [0.42, 0.7, 0.24]]) v.push(x - 0.15, 0, 0, x + 0.15, 0, 0, x + a * 0.7, h, 0);
	g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
	return g;
};
const petalos = () => {
	const g = new THREE.BufferGeometry();
	const v: number[] = [];
	for (let i = 0; i < 5; i++) {
		const a = (i / 5) * TAU + 0.3;
		const cx = Math.cos(a) * 0.52;
		const cy = Math.sin(a) * 0.52;
		for (let j = 0; j < 9; j++) v.push(cx, cy, 0, cx + Math.cos((j / 9) * TAU) * 0.44, cy + Math.sin((j / 9) * TAU) * 0.44, 0, cx + Math.cos(((j + 1) / 9) * TAU) * 0.44, cy + Math.sin(((j + 1) / 9) * TAU) * 0.44, 0);
	}
	g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
	return g;
};
/** pasto y flores regados en un rectángulo del piso */
export function jardin(raiz: THREE.Group, x0: number, x1: number, z0: number, z1: number, n: number, semilla: number, verdes = ['#7DD184', '#5FBE6E', '#96DE98', '#4FAF63']) {
	const q = azar(semilla);
	const hojas = new Copias(mata(), bas('#ffffff', {side: THREE.DoubleSide}), n, verdes, semilla);
	const ph = Array.from({length: n}, () => [lerp(x0, x1, q()), lerp(z0, z1, q()), 0.07 + q() * 0.07]);
	hojas.poner((i, x) => {
		x.position.set(ph[i][0], 0, ph[i][1]);
		x.scale.set(ph[i][2] * (i % 2 ? 1 : -1), ph[i][2] * 1.15, 1);
	});
	const nf = Math.round(n * 0.3);
	const pf = Array.from({length: nf}, () => [lerp(x0, x1, q()), lerp(z0, z1, q()), 0.034 + q() * 0.022, q() * TAU]);
	const flor = new Copias(petalos(), bas('#ffffff'), nf, ['#FFFFFF', '#FFE27A', '#FF9DC0', '#A7E3FF', '#D3B5FF'], semilla + 4);
	const centro = new Copias(new THREE.CircleGeometry(0.34, 12), bas('#FFB02E'), nf);
	for (const [m, dz] of [[flor, 0], [centro, 0.004]] as [Copias, number][])
		m.poner((i, x) => {
			x.position.set(pf[i][0], 0.03 + pf[i][2] * 1.5, pf[i][1] + dz);
			x.rotation.z = pf[i][3];
			x.scale.setScalar(pf[i][2]);
		});
	raiz.add(hojas.mesh, flor.mesh, centro.mesh);
}

/** arbolito redondo */
export function arbol(o: Obra, x: number, z: number, s: number, k: number, verdes = ['#4FAF63', '#65C376', '#3F9D5A']) {
	o.cil('#8A5A3A', 0.09 * s, 0.07 * s, 0.9 * s, x, 0.45 * s, z, 8);
	o.mas(bola(0.62 * s, 2, 0.14, k), verdes[k % 3], [x, 1.25 * s, z]).mas(bola(0.42 * s, 2, 0.14, k + 3), verdes[(k + 1) % 3], [x + 0.36 * s, 0.98 * s, z + 0.12]);
}

/* ---------------------------------------------------------------- ropa sucia */
const sCamisa = () => sPuntos([[-0.07, 0.17], [-0.035, 0.145], [0.035, 0.145], [0.07, 0.17], [0.2, 0.11], [0.165, 0.02], [0.112, 0.045], [0.12, -0.17], [-0.12, -0.17], [-0.112, 0.045], [-0.165, 0.02], [-0.2, 0.11]]);
const sCalcetin = () => sSuave([[-0.05, 0.16], [0.05, 0.16], [0.052, 0.02], [0.13, -0.03], [0.15, -0.085], [0.1, -0.115], [0.0, -0.11], [-0.052, -0.05]], 40, 0.35);
const sCalzon = () => sPuntos([[-0.15, 0.1], [0.15, 0.1], [0.175, -0.1], [0.03, -0.1], [0, -0.025], [-0.03, -0.1], [-0.175, -0.1]]);
export function camisa(color: string, franja: string) {
	const g = fig(sCamisa(), color, 0, 0.022);
	g.add(malla(geo(sCaja(0.235, 0.035, 0.002, 0, -0.03)), PE.de(franja), 1), malla(geo(sCaja(0.235, 0.035, 0.002, 0, -0.105)), PE.de(franja), 1));
	return g;
}
export function calcetin(color: string, punta: string) {
	const g = fig(sCalcetin(), color, 0, 0.022);
	g.add(malla(geo(sSuave([[0.07, 0.0], [0.13, -0.032], [0.148, -0.085], [0.1, -0.113], [0.055, -0.112]], 24, 0.35)), PE.de(punta), 1), malla(geo(sCaja(0.098, 0.035, 0.002, 0, 0.14)), PE.de(punta), 1));
	return g;
}
export function calzon(color = '#FFFFFF') {
	const g = fig(sCalzon(), color, 0, 0.022);
	g.add(malla(geo(sCaja(0.3, 0.032, 0.002, 0, 0.082)), PE.de('#FF8FA8'), 1));
	for (const [x, y] of [[-0.09, 0.005], [0.085, 0.015], [-0.115, -0.062], [0.12, -0.055], [0.0, 0.035]] as P2[]) g.add(malla(geo(sCorazon(0.02, x, y)), PE.de('#FF4D6D'), 1.2));
	return g;
}
/** montón de ropa: bultos de colores y prendas encima; mide w de ancho y h de alto en el centro */
export function monton(w: number, h: number, semilla: number, prendas = 7) {
	const g = new THREE.Group();
	const r = azar(semilla);
	const cs = ['#7FB6F0', '#FFB3C4', '#FFE08A', '#A5E3B8', '#C9B2F2', '#FFC79A', '#F4F4F8'];
	const n = Math.max(5, Math.round(w / 0.2));
	for (let f = 0; f < 2; f++)
		for (let i = 0; i < n; i++) {
			const k = (i + 0.5) / n;
			const x = (k - 0.5) * w;
			const y = h * Math.sin(Math.PI * k) ** 0.6 * (f ? 0.52 : 0.86);
			const b = fig(sElipse(0.17 + r() * 0.06, 0.13 + r() * 0.04), cs[Math.floor(r() * cs.length)], f * 3 + (i % 3) * 0.8, 0.02);
			b.position.x = x;
			b.position.y = y;
			b.rotation.z = (r() - 0.5) * 0.8;
			b.add(malla(trazo([[-0.07, 0.0], [0.0, 0.035], [0.08, 0.01]], 0.012), PE.de(TINTA, 0.35), 1));
			g.add(b);
		}
	const hacer = [() => camisa('#6FA8F5', '#FFFFFF'), () => calcetin('#FF8FA8', '#FFFFFF'), () => calzon(), () => camisa('#FFD84A', '#FF8A3C'), () => calcetin('#4CC38A', '#FFE27A'), () => calcetin('#A477E8', '#FFFFFF'), () => camisa('#FF9DC0', '#FFFFFF')];
	for (let i = 0; i < prendas; i++) {
		const k = (i + 0.5) / prendas;
		const p = hacer[(i * 3 + semilla) % hacer.length]();
		p.position.set((k - 0.5) * w * 0.86, h * Math.sin(Math.PI * k) ** 0.6 * (0.55 + 0.35 * r()), (7 + i * 2.4) * 0.004);
		p.rotation.z = (r() - 0.5) * 1.9;
		p.scale.setScalar(0.85 + r() * 0.3);
		g.add(p);
	}
	return g;
}

/* ---------------------------------------------------------------- olas de teatro: tiras recortadas que corren de lado */
export class Olas {
	g = new THREE.Group();
	private tiras: {m: THREE.Group; L: number; v: number; f: number; y: number; b: number}[] = [];
	/** cada tira: profundidad, altura de la orilla, alto de la cresta, largo de la ola, velocidad y colores */
	constructor(tiras: {z: number; y: number; h: number; L: number; v: number; color: string; fondo?: string; ancho?: number}[]) {
		tiras.forEach((q, i) => {
			const W = q.ancho ?? 16;
			const alto = (x: number) => q.h * (1 - Math.abs(Math.sin((Math.PI * x) / q.L)) ** 0.85);
			const n = Math.round((W / q.L) * 14);
			const orilla: P2[] = Array.from({length: n + 1}, (_, k) => {
				const x = lerp(-W / 2, W / 2, k / n);
				return [x, alto(x)];
			});
			const g = new THREE.Group();
			const cuerpo = new THREE.Mesh(geo(sPuntos([[-W / 2, -6], ...orilla, [W / 2, -6]])), bas(q.color));
			const espuma = new THREE.Mesh(geo(sPuntos([...orilla, ...orilla.map(([x, y]): P2 => [x, y - 0.06 - 0.09 * q.h * (y / q.h)]).reverse()])), bas('#FFFFFF'));
			const linea = new THREE.Mesh(geo(sPuntos([...orilla.map(([x, y]): P2 => [x, y - 0.17 - 0.1 * q.h]), ...orilla.map(([x, y]): P2 => [x, y - 0.2 - 0.1 * q.h]).reverse()])), bas('#FFFFFF', {transparent: true, opacity: 0.35}));
			espuma.position.z = 0.003;
			linea.position.z = 0.003;
			g.add(cuerpo, espuma, linea);
			g.position.set(0, q.y, q.z);
			this.g.add(g);
			this.tiras.push({m: g, L: q.L, v: q.v, f: i * 1.7, y: q.y, b: q.h * 0.28});
		});
	}
	poner(t: number, bravo = 1) {
		for (const s of this.tiras) {
			s.m.position.x = (((t * s.v) % s.L) + s.L) % s.L - s.L / 2;
			s.m.position.y = s.y + s.b * bravo * Math.sin(t * 2.1 + s.f);
		}
	}
	/** cuánto sube el agua en la tira i */
	sube(t: number, i: number, bravo = 1) {
		const s = this.tiras[i];
		return s.b * bravo * Math.sin(t * 2.1 + s.f);
	}
}

/** letrero parado en su palo */
export function rotulo(w: number, h: number, alto: number, dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void, px = 420, palo = '#C98A4B') {
	const g = new THREE.Group();
	const o = new Obra();
	o.cil(palo, 0.045, 0.045, alto, 0, alto / 2, -0.05, 9);
	g.add(o.fin());
	const m = letrero(w, h, dibuja, px);
	(m.material as THREE.MeshBasicMaterial).fog = false;
	m.position.set(0, alto, 0);
	g.add(m);
	return g;
}
export {lam};
export type {V3};
