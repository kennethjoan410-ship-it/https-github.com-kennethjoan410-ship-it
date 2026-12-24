import * as THREE from 'three';
import {bas, bola, Copias, TAU, type V3} from '../../coco/base';
import {cielo, type Lugar, luces, nube} from '../../banco/escenarios';
import {geo, sPuntos, TINTA, trazo, arco, type P2} from '../../banco/figuras';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {azar, lerp} from '../../util';
import {fig, Olas, PE} from './comun';

/* La playa donde Memo se cree libre: sol con lentes, palmera, sombrilla y un calendario que no perdona. */

const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** calendario de pared que va soltando hojas */
export class Calendario {
	g = new THREE.Group();
	private hojas: THREE.Mesh[] = [];
	private cae = new THREE.Group();
	constructor(w = 1.0, h = 1.05) {
		const tapa = letrero(w, 0.26, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H + 30, 24);
			c.fillStyle = TINTA;
			c.fill();
			redondo(c, 14, 14, W - 28, H + 30, 16);
			c.fillStyle = '#E0263C';
			c.fill();
			for (const x of [0.24, 0.76]) {
				c.beginPath();
				c.arc(W * x, H * 0.45, 15, 0, TAU);
				c.fillStyle = TINTA;
				c.fill();
			}
		}, 360);
		tapa.position.set(0, h / 2 + 0.1, 0.03);
		this.g.add(tapa);
		MESES.forEach((m, i) => {
			const q = letrero(w, h, (c, W, H) => {
				redondo(c, 4, -20, W - 8, H + 14, 22);
				c.fillStyle = TINTA;
				c.fill();
				redondo(c, 14, -20, W - 28, H + 4, 14);
				c.fillStyle = '#FFFDF5';
				c.fill();
				letra(c, m, W / 2, H * 0.36, H * 0.36, i === 11 ? '#E0263C' : TINTA);
				c.fillStyle = '#C9C4D6';
				for (let j = 0; j < 14; j++) {
					redondo(c, W * 0.13 + (j % 7) * W * 0.108, H * (0.64 + 0.14 * Math.floor(j / 7)), W * 0.078, H * 0.09, 6);
					c.fill();
				}
			}, 320);
			const mt = q.material as THREE.MeshBasicMaterial;
			const atras = new THREE.Mesh(q.geometry, new THREE.MeshBasicMaterial({color: '#E9E4D8', side: THREE.BackSide, fog: false}));
			mt.fog = false;
			q.geometry.translate(0, -h / 2, 0);
			q.position.y = h / 2;
			q.add(atras);
			this.g.add(q);
			this.hojas.push(q);
		});
		this.g.add(this.cae);
	}
	/** mes actual, de 0 a 11, con fracción: la hoja se arranca y sale volando */
	poner(k: number) {
		this.hojas.forEach((q, i) => {
			const d = k - i;
			q.visible = d > -1.02 && d < 1.6;
			q.position.z = 0.024 - i * 0.0018;
			if (d <= 0) {
				q.position.x = 0;
				q.position.y = 0.525;
				q.rotation.set(0, 0, 0);
				return;
			}
			const v = d / 1.6;
			q.rotation.set(-0.5 - 3.4 * v, 0.7 * v, (i % 2 ? 1 : -1) * 1.4 * v);
			q.position.set((i % 2 ? 1 : -1) * 0.9 * v, 0.525 + 1.1 * v - 2.0 * v * v, 0.05 + 0.75 * v);
		});
	}
}

export class Playa implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#D6F3F6', 26, 90);
	olas: Olas;
	calendario = new Calendario();
	sol = new THREE.Group();
	private rayos: THREE.Mesh;
	private hojas: THREE.Group[] = [];
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#1E9FE8'], [0.42, '#5CCBF4'], [0.7, '#BDF0F5'], [1, '#FFF3C9']], 100, 60, -36, 12));
		raiz.add(nube(-3.9, 7.0, -18, 1.3, 4), nube(-0.4, 11.3, -20, 1.6, 8));
		// sol con lentes oscuros
		const n = 16;
		const v: number[] = [];
		for (let i = 0; i < n; i++) {
			const a = (i / n) * TAU;
			const b = a + (TAU / n) * 0.5;
			v.push(0, 0, 0, Math.cos(a) * 9, Math.sin(a) * 9, 0, Math.cos(b) * 9, Math.sin(b) * 9, 0);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
		this.rayos = new THREE.Mesh(g, bas('#FFF6C8', {transparent: true, opacity: 0.2, depthWrite: false, fog: false}));
		this.sol.add(this.rayos);
		const s = new THREE.Group();
		const dis = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), bas(TINTA, {fog: false}));
		const dis2 = new THREE.Mesh(new THREE.CircleGeometry(1.37, 48), bas('#FFD23F', {fog: false}));
		dis.position.z = 0.02;
		dis2.position.z = 0.03;
		s.add(dis, dis2);
		const len = new THREE.Group();
		for (const l of [-1, 1]) {
			const q = new THREE.Mesh(geo(sPuntos([[l * 0.08, 0.26], [l * 0.92, 0.26], [l * 0.84, -0.18], [l * 0.6, -0.3], [l * 0.28, -0.24], [l * 0.1, 0.0]])), bas(TINTA, {fog: false}));
			const b = new THREE.Mesh(geo(sPuntos([[l * 0.5 - 0.2, 0.18], [l * 0.5 - 0.08, 0.18], [l * 0.5 - 0.22, -0.12], [l * 0.5 - 0.3, -0.05]])), bas('#FFFFFF', {fog: false}));
			b.position.z = 0.01;
			len.add(q, b);
		}
		len.position.set(0, 0.22, 0.05);
		const son = new THREE.Mesh(trazo(arco([-0.45, -0.38], [0, -0.78], [0.45, -0.38], 14), 0.11), bas(TINTA, {fog: false}));
		son.position.z = 0.05;
		s.add(len, son);
		this.sol.add(s);
		this.sol.position.set(4.0, 11.4, -21);
		raiz.add(this.sol);
		// mar y arena
		this.olas = new Olas([
			{z: -9.5, y: 1.5, h: 0.2, L: 1.6, v: 0.3, color: '#38B9DE', ancho: 30},
			{z: -7.4, y: 1.02, h: 0.2, L: 1.4, v: -0.36, color: '#4FCBE4', ancho: 24},
			{z: -5.6, y: 0.62, h: 0.18, L: 1.25, v: 0.42, color: '#7ADDEB', ancho: 20},
		]);
		raiz.add(this.olas.g);
		const o = new Obra();
		const ar = new THREE.PlaneGeometry(40, 16, 40, 12).rotateX(-Math.PI / 2);
		const pa = ar.attributes.position;
		for (let i = 0; i < pa.count; i++) {
			const z = pa.getZ(i);
			pa.setY(i, z < -5 ? -0.25 : z < -2.5 ? 0.05 * Math.sin(pa.getX(i) * 1.3 + z) : 0);
		}
		o.mas(ar, '#FBE3AE', [0, -0.004, 3.2]);
		o.mas(new THREE.SphereGeometry(1, 24, 10).scale(3.2, 0.42, 1.2), '#FFECC2', [-3.4, -0.06, -2.6]).mas(new THREE.SphereGeometry(1, 24, 10).scale(3.4, 0.36, 1.1), '#FFECC2', [3.6, -0.06, -3.0]);
		// palmera
		const tronco: V3[] = [];
		for (let i = 0; i <= 9; i++) tronco.push([-1.75 + 0.075 * i + 0.012 * i * i, i * 0.36, -1.7]);
		tronco.slice(0, -1).forEach((p, i) => {
			const q = tronco[i + 1];
			o.cil(i % 2 ? '#B97F4B' : '#CC9560', 0.15 - i * 0.007, 0.125 - i * 0.007, 0.4, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2], 10, [0, 0, -Math.atan2(q[0] - p[0], q[1] - p[1])]);
		});
		const [tx, ty, tz] = tronco[9];
		for (const [a, b, c] of [[-0.12, -0.12, 0.1], [0.12, -0.15, 0.12], [0.0, -0.2, 0.02]]) o.mas(bola(0.12, 2, 0, 1), '#8A5A3A', [tx + a, ty + b, tz + c]);
		// sombrilla clavada
		o.cil('#FFF6E2', 0.03, 0.03, 2.3, 1.68, 1.1, -1.5, 8, [0, 0, -0.16]);
		raiz.add(o.fin());
		for (let i = 0; i < 8; i++) {
			const h = new THREE.Group();
			const l = 1.25 + 0.14 * (i % 3);
			const f = fig(sPuntos(hojaPalma(l)), ['#3FB36A', '#58C67E', '#35A25D'][i % 3], 0, 0.024, true);
			f.add(malla(trazo(arco([0.05, 0.01], [l * 0.5, 0.1 * l], [l * 0.95, -0.12 * l], 10), 0.014), PE.de('#1F7F48', 0.8), 1));
			h.add(f);
			h.position.set(tx, ty, tz + 0.03 + i * 0.012);
			raiz.add(h);
			this.hojas.push(h);
		}
		const cs = ['#FF5D6E', '#FFFFFF', '#FF5D6E', '#FFFFFF', '#FF5D6E', '#FFFFFF', '#FF5D6E', '#FFFFFF'];
		const so = new THREE.Group();
		cs.forEach((q, i) => {
			const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 5, 8, (i / 8) * TAU, TAU / 8, 0, 1.15), new THREE.MeshLambertMaterial({color: q, side: THREE.DoubleSide, flatShading: true}));
			m.castShadow = true;
			so.add(m);
		});
		so.scale.set(1.05, 0.72, 1.05);
		so.position.set(1.86, 1.72, -1.5);
		so.rotation.z = -0.16;
		raiz.add(so);
		// pelota, cubeta, estrella
		const pe = new THREE.Group();
		cs.slice(0, 6).forEach((_, i) => pe.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 10, (i / 6) * TAU, TAU / 6), new THREE.MeshLambertMaterial({color: ['#FF5D6E', '#FFFFFF', '#4F9DF0', '#FFFFFF', '#FFD23F', '#FFFFFF'][i]}))));
		pe.position.set(-1.35, 0.2, 0.55);
		pe.rotation.set(0.5, 0.4, 0.6);
		raiz.add(pe);
		const r = azar(8);
		const pi = new Copias(new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2), bas('#ffffff'), 60, ['#F2CF8C', '#FFF3D6', '#E9BE78'], 5);
		const pp = Array.from({length: 60}, () => [r() * 7 - 3.5, r() * 5 - 2, 0.012 + r() * 0.02]);
		pi.poner((i, x) => {
			x.position.set(pp[i][0], 0.004, pp[i][1]);
			x.scale.set(pp[i][2] * 1.6, 1, pp[i][2]);
		});
		raiz.add(pi.mesh);
		this.calendario.g.position.set(0, 3.2, -1.2);
		this.calendario.g.visible = false;
		raiz.add(this.calendario.g);
		luces(raiz, '#FFFFFF', '#FFE0A8', 2.1, '#FFF3D0', 2.1, [4, 8, 7], [0, 0.8, 0], 5);
	}
	poner(t: number) {
		this.olas.poner(t);
		this.rayos.rotation.z = t * 0.22;
		this.sol.children[1].rotation.z = 0.05 * Math.sin(t * 2);
		this.hojas.forEach((h, i) => {
			const a = lerp(-0.55, Math.PI + 0.55, i / 7);
			const izq = a > Math.PI / 2;
			h.scale.x = izq ? -1 : 1;
			h.rotation.z = (izq ? a - Math.PI : a) + 0.05 * Math.sin(t * 1.7 + i);
		});
	}
}
/** hoja de palma dentada que se dobla hacia abajo */
function hojaPalma(l: number): P2[] {
	const arriba: P2[] = [];
	const abajo: P2[] = [];
	const n = 9;
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		const x = l * k;
		const y = 0.34 * l * (k - k * k * 1.35);
		const w = 0.15 * l * Math.sin(Math.PI * (0.12 + 0.88 * k)) ** 0.8;
		arriba.push([x, y + w * 0.8]);
		if (i < n) arriba.push([x + (l / n) * 0.72, y + w * 0.42]);
		abajo.push([x, y - w]);
		if (i < n) abajo.push([x + (l / n) * 0.3, y - w * 0.4]);
	}
	return [...arriba, ...abajo.reverse()];
}
