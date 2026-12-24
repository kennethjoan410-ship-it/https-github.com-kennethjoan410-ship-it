import * as THREE from 'three';
import {bas, bola, Copias, TAU, type V3} from '../../coco/base';
import {brillo, caraMemo, cielo, type Lugar, luces, nube} from '../../banco/escenarios';
import {letrero, Obra} from '../../banco/lobby';
import {azar, lerp} from '../../util';
import {Olas} from './comun';

/* El mar helado y la isla de Alcatraz al fondo: olas de teatro, faro, muelle y treinta y seis cabecitas con flotador. */

/** nivel del agua donde flota Memo, orilla del muelle */
export const AGUA = 0.55;
export const MUELLE: V3 = [-1.35, 1.32, 0.1];
export const ISLA: V3 = [0.75, 0.4, -13];

export class Mar implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#CFEAF6', 22, 70);
	olas: Olas;
	private luzFaro: THREE.Mesh;
	private halo: THREE.Mesh;
	muelle = new THREE.Group();
	/** cabecitas que lo intentaron */
	static N = 36;
	private nada: Copias;
	private sitio: {x: number; z: number; f: number; s: number}[] = [];
	/** ola gigante que los regresa */
	private grande = new THREE.Group();
	private copos: Copias;
	private pc: number[][];
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#3E8FD8'], [0.4, '#86C9EC'], [0.7, '#D9EEF4'], [1, '#FFE6CF']], 110, 60, -40, 12));
		raiz.add(nube(-4.6, 7.4, -22, 1.7, 3, '#F4FAFF'), nube(4.9, 9.0, -24, 2.0, 6, '#F4FAFF'), nube(-1.8, 12.4, -25, 2.0, 11, '#F4FAFF'));
		this.isla();
		this.olas = new Olas([
			{z: -11.6, y: 0.25, h: 0.3, L: 1.9, v: 0.25, color: '#7FC9E8', ancho: 26},
			{z: -8.6, y: 0.28, h: 0.3, L: 1.7, v: -0.3, color: '#64B9E2', ancho: 22},
			{z: -5.8, y: 0.3, h: 0.28, L: 1.5, v: 0.36, color: '#4DA8DA'},
			{z: -3.4, y: 0.32, h: 0.26, L: 1.35, v: -0.42, color: '#3B97D0'},
			{z: -1.4, y: 0.36, h: 0.24, L: 1.2, v: 0.5, color: '#2E86C4', ancho: 12},
			{z: 0.32, y: 0.36, h: 0.2, L: 1.1, v: -0.55, color: '#2576B4', ancho: 10},
			{z: 1.5, y: -0.1, h: 0.18, L: 0.95, v: 0.62, color: '#1C66A3', ancho: 8},
		]);
		raiz.add(this.olas.g);
		// muelle de tablas
		const o = new Obra();
		const [mx, my, mz] = MUELLE;
		for (let i = 0; i < 9; i++) o.caja(i % 2 ? '#D9A15E' : '#E5B272', 0.24, 0.1, 1.3, mx + 0.32 - i * 0.255, my - 0.05, mz - 0.05);
		o.caja('#A8703A', 2.4, 0.12, 0.1, mx - 0.75, my - 0.15, mz + 0.5).caja('#A8703A', 2.4, 0.12, 0.1, mx - 0.75, my - 0.15, mz - 0.6);
		for (const x of [mx + 0.3, mx - 0.8]) for (const z of [mz + 0.5, mz - 0.6]) o.cil('#8A5A3A', 0.075, 0.075, 3.4, x, my - 1.35, z, 10).cil('#FFF6E2', 0.085, 0.085, 0.1, x, my + 0.33, z, 10);
		// salvavidas en el poste
		o.mas(new THREE.TorusGeometry(0.17, 0.055, 9, 24), '#FF5D5D', [mx + 0.3, my + 0.02, mz + 0.62]);
		this.muelle.add(o.fin());
		raiz.add(this.muelle);
		// los treinta y seis: cabecita con flotador
		const t = letrero(1, 1, (c, W) => {
			caraMemo(c, W / 2, W * 0.44, W * 0.235, 'feliz');
			c.lineWidth = 7;
			c.strokeStyle = '#1A1512';
			c.beginPath();
			c.ellipse(W / 2, W * 0.78, W * 0.33, W * 0.12, 0, 0, TAU);
			c.fillStyle = '#FFD23F';
			c.fill();
			c.stroke();
			c.save();
			c.clip();
			c.fillStyle = '#FF5D6E';
			for (const x of [0.17, 0.42, 0.67]) c.fillRect(W * (x + 0.02), W * 0.62, W * 0.12, W * 0.3);
			c.restore();
			c.beginPath();
			c.ellipse(W / 2, W * 0.78, W * 0.33, W * 0.12, 0, 0, TAU);
			c.stroke();
		}, 256);
		const m = t.material as THREE.MeshBasicMaterial;
		m.alphaTest = 0.4;
		m.transparent = false;
		m.fog = false;
		t.geometry.translate(0, 0.16, 0);
		this.nada = new Copias(t.geometry, m, Mar.N);
		this.nada.mesh.castShadow = false;
		raiz.add(this.nada.mesh);
		// 36 en cuatro filas, entre una tira de olas y la otra
		const r = azar(5);
		const filas: [number, number, number, number][] = [[-7.2, 11, 5.6, 0.92], [-4.7, 10, 4.3, 0.8], [-2.5, 8, 3.05, 0.66], [-0.7, 7, 2.2, 0.55]];
		for (const [z, n, w, s] of filas) for (let i = 0; i < n; i++) this.sitio.push({x: lerp(-w / 2, w / 2, (i + 0.5) / n) + (r() - 0.5) * 0.12, z: z + (r() - 0.5) * 0.3, f: r(), s});
		// ola gigante de caricatura
		this.hacerGrande();
		raiz.add(this.grande);
		// brisa helada: copitos
		this.copos = new Copias(new THREE.OctahedronGeometry(1, 0), bas('#FFFFFF', {fog: false}), 60);
		this.pc = Array.from({length: 60}, () => [r() * 6 - 3, r() * 5.5, r() * 5 - 3.4, 0.012 + r() * 0.016, r() * TAU]);
		raiz.add(this.copos.mesh);
		this.luzFaro = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({color: '#FFF3B0', transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
		this.luzFaro.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 7, 1.1, 0, 7, -1.1, 0, 0, 0, 0, -7, -1.1, 0, -7, 1.1, 0], 3));
		this.halo = brillo('#FFF3B0', 2.6, 0.9);
		const [ix, iy, iz] = ISLA;
		this.luzFaro.position.set(ix - 1.35, iy + 5.1, iz + 0.75);
		this.halo.position.set(ix - 1.35, iy + 5.1, iz + 0.8);
		raiz.add(this.luzFaro, this.halo);
		luces(raiz, '#FFFFFF', '#9CCBE4', 2.1, '#FFF0DC', 1.9, [-4, 9, 8], [0, 1, 0], 5);
		this.poner(0, 0, 9, 0);
	}
	private isla() {
		const [x, y, z] = ISLA;
		const o = new Obra();
		const roca = ['#C9A98C', '#B89678', '#D6B99C', '#A98668'];
		const r = azar(9);
		for (let i = 0; i < 15; i++) {
			const k = (i / 14 - 0.5) * 2;
			const s = 1.25 - 0.55 * k * k + r() * 0.3;
			o.mas(bola(s, 1, 0.16, i + 3).scale(1.15, 0.85, 0.8), roca[i % 4], [x + k * 3.9, y + 0.05 + 0.5 * (1 - k * k), z + (r() - 0.5) * 1.2]);
		}
		// pasto encima, edificio largo con ventanitas, tanque de agua
		o.mas(new THREE.SphereGeometry(1, 28, 12).scale(3.4, 0.55, 1.1), '#8FCB7C', [x, y + 1.45, z + 0.1]);
		o.caja('#FBE9CC', 3.5, 1.35, 0.9, x + 0.5, y + 2.5, z + 0.1).caja('#E9D0A6', 3.7, 0.16, 1.05, x + 0.5, y + 3.22, z + 0.1).caja('#FBE9CC', 1.5, 0.8, 0.8, x + 0.2, y + 3.6, z + 0.1).caja('#E0607E', 1.7, 0.14, 0.95, x + 0.2, y + 4.05, z + 0.1);
		for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) o.caja('#5E7FB0', 0.2, 0.3, 0.05, x - 0.95 + i * 0.41, y + 2.2 + j * 0.55, z + 0.57);
		for (let i = 0; i < 3; i++) o.caja('#5E7FB0', 0.2, 0.3, 0.05, x - 0.2 + i * 0.4, y + 3.62, z + 0.52);
		// faro
		o.cil('#FFFFFF', 0.36, 0.25, 2.7, x - 1.35, y + 3.4, z + 0.5, 16).cil('#FF5D5D', 0.345, 0.32, 0.42, x - 1.35, y + 2.75, z + 0.5, 16).cil('#FF5D5D', 0.3, 0.275, 0.42, x - 1.35, y + 3.75, z + 0.5, 16).cil('#3C4468', 0.38, 0.38, 0.1, x - 1.35, y + 4.78, z + 0.5, 16).cil('#FFF3B0', 0.2, 0.2, 0.42, x - 1.35, y + 5.05, z + 0.5, 12).mas(new THREE.ConeGeometry(0.36, 0.38, 16), '#FF5D5D', [x - 1.35, y + 5.45, z + 0.5]);
		// tanque de agua
		for (const [a, b] of [[-0.3, 0.2], [0.3, 0.2], [-0.3, -0.2], [0.3, -0.2]]) o.cil('#8C94B8', 0.045, 0.045, 1.9, x + 2.75 + a, y + 2.2, z + b, 7);
		o.cil('#F2A65A', 0.5, 0.5, 0.75, x + 2.75, y + 3.45, z, 16).mas(new THREE.ConeGeometry(0.58, 0.4, 16), '#D98B3E', [x + 2.75, y + 4.02, z]);
		this.raiz.add(o.fin(false));
	}
	private hacerGrande() {
		// cresta enroscada: figura plana con espuma
		const s = new THREE.Shape();
		s.moveTo(9, -4);
		s.lineTo(9, 2.4);
		s.quadraticCurveTo(5, 3.5, 2.2, 3.55);
		s.quadraticCurveTo(-0.3, 3.5, -1.0, 2.1);
		s.quadraticCurveTo(-1.15, 1.5, -0.5, 1.45);
		s.quadraticCurveTo(-0.1, 1.55, 0.1, 1.85);
		s.quadraticCurveTo(0.45, 2.3, 0.95, 2.05);
		s.quadraticCurveTo(0.6, 0.6, -1.7, -0.4);
		s.lineTo(-2.2, -4);
		s.closePath();
		const e = new THREE.Shape();
		e.moveTo(9, 2.4);
		e.quadraticCurveTo(5, 3.5, 2.2, 3.55);
		e.quadraticCurveTo(-0.3, 3.5, -1.0, 2.1);
		e.quadraticCurveTo(-1.15, 1.5, -0.5, 1.45);
		e.quadraticCurveTo(-0.62, 1.95, -0.25, 2.15);
		e.quadraticCurveTo(-0.05, 2.75, 0.55, 2.7);
		e.quadraticCurveTo(1.0, 3.2, 1.75, 2.95);
		e.quadraticCurveTo(2.7, 3.3, 3.5, 2.9);
		e.quadraticCurveTo(5.6, 2.9, 9, 1.95);
		e.closePath();
		const a = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), bas('#2E86C4'));
		const b = new THREE.Mesh(new THREE.ShapeGeometry(e, 20), bas('#FFFFFF'));
		b.position.z = 0.01;
		const l = new THREE.Shape();
		l.moveTo(2.0, 2.2);
		l.quadraticCurveTo(1.7, 0.9, 0.5, -0.1);
		l.lineTo(0.75, -0.1);
		l.quadraticCurveTo(2.0, 0.85, 2.3, 2.2);
		l.closePath();
		const d = new THREE.Mesh(new THREE.ShapeGeometry(l, 16), bas('#6FC0EA'));
		d.position.z = 0.012;
		this.grande.add(a, b, d);
		this.grande.position.z = -0.35;
	}
	/** segundos, cuántas cabecitas salieron (con fracción), por dónde va la ola grande (x de su cresta) y brisa */
	poner(t: number, cuantos: number, ola: number, frio = 1, copete = 0.95) {
		this.olas.poner(t);
		const luz = t * 0.9;
		this.luzFaro.scale.set(Math.cos(luz), 1, 1);
		(this.luzFaro.material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.18 * Math.abs(Math.cos(luz));
		this.nada.poner((i, o) => {
			// salen salteados
			const s = this.sitio[i];
			const orden = (i * 13) % Mar.N;
			const k = Math.min(1, Math.max(0, (cuantos - orden) * 1.4));
			if (k <= 0) return false;
			const b = k < 1 ? 1 + 0.9 * (1 - k) * k : 1;
			let x = s.x;
			let y = 0.42 + 0.05 * Math.sin(t * 2.4 + s.f * TAU);
			let g = 0.14 * Math.sin(t * 2 + s.f * 9);
			// la ola los levanta y se los lleva dando vueltas
			const d = ola - 0.6 - x;
			if (d < 0) {
				const q = -d;
				x += -q * 1.15;
				y += 0.95 * Math.sin(Math.min(1, q / 1.1) * Math.PI) + 0.5 * Math.min(1, q);
				g += q * 3.2;
				if (q > 5) return false;
			}
			o.position.set(x, y - 0.45 * (1 - k), s.z);
			o.rotation.set(0, 0, g);
			o.scale.setScalar(s.s * k * b);
		});
		this.nada.mesh.visible = cuantos > 0;
		this.grande.visible = ola < 6;
		this.grande.position.x = ola;
		this.grande.position.y = 0.35 + 0.06 * Math.sin(t * 9);
		this.grande.scale.setScalar(copete);
		this.copos.mesh.visible = frio > 0;
		this.copos.poner((i, o) => {
			const p = this.pc[i];
			o.position.set(((((p[0] - t * 1.5 + 0.2 * Math.sin(t * 2 + p[4])) % 6) + 6) % 6) - 3, (((p[1] - t * 0.6) % 5.5) + 5.5) % 5.5, p[2]);
			o.scale.setScalar(p[3] * frio);
		});
	}
}
