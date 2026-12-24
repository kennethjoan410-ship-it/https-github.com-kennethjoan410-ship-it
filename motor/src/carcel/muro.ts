import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bas, bola, Copias, lam, TAU, type V3} from '../coco/base';
import {brillo, cielo, ladrillos, type Lugar, luces} from '../banco/escenarios';
import {letra, letrero, Obra, redondo} from '../banco/lobby';
import {azar} from '../util';

/* El muro de la cárcel por fuera, de noche pero con colores alegres: ventana con barrotes, torre con reflector y jardín para los gansos. */

export const VENTANA: V3 = [0.02, 4.0, -1.5];
export const LAMPARA: V3 = [1.56, 4.95, -0.85];
/** alto del muro y profundidad de su cara */
export const ALTOM = 4.76;
export const ZM = -1.5;
/** medio ancho y medio alto del hueco de la ventana */
const HX = 0.53;
const HY = 0.55;

/** reflector: haz de caricatura (plano, pegado a la pared) y su círculo de luz */
export class Reflector {
	g = new THREE.Group();
	private rayo: THREE.Mesh;
	private disco = new THREE.Mesh(new THREE.CircleGeometry(1, 56), new THREE.MeshBasicMaterial({color: '#FFDF8A', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
	private orilla = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 56), new THREE.MeshBasicMaterial({color: '#FFF3C4', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
	cabeza = new THREE.Group();
	private vidrio: THREE.Mesh;
	private halo = brillo('#FFE58A', 1.6, 0.9);
	constructor() {
		const o = new Obra();
		o.cil('#2F3A63', 0.17, 0.24, 0.34, 0, 0, -0.1, 18, [Math.PI / 2, 0, 0]).cil('#FFC93C', 0.255, 0.255, 0.06, 0, 0, 0.09, 20, [Math.PI / 2, 0, 0]).cil('#1D2030', 0.1, 0.17, 0.1, 0, 0, -0.3, 16, [Math.PI / 2, 0, 0]);
		this.cabeza.add(o.fin());
		this.vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), bas('#FFF7CF'));
		this.vidrio.position.z = 0.125;
		this.halo.position.z = 0.16;
		this.cabeza.add(this.vidrio, this.halo);
		this.cabeza.position.set(...LAMPARA);
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3));
		const c = new THREE.Color('#FFE58A');
		const f = [0.6, 0.6, 0.12, 0.6, 0.12, 0.12];
		g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(f.flatMap((k) => [c.r * k, c.g * k, c.b * k])), 3));
		this.rayo = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
		this.rayo.frustumCulled = false;
		this.rayo.renderOrder = 3;
		this.disco.renderOrder = 2;
		this.orilla.renderOrder = 2;
		this.g.add(this.cabeza, this.rayo, this.disco, this.orilla);
	}
	/** a dónde apunta en la pared (x, y), radio del círculo y qué tan prendido está */
	poner(x: number, y: number, r = 1, k = 1) {
		const z = ZM + 0.045;
		this.cabeza.lookAt(x, y, ZM + 0.6);
		// los dos lados del haz tocan el círculo sin cruzarlo
		const [ax, ay] = LAMPARA;
		const dx = x - ax;
		const dy = y - ay;
		const d = Math.hypot(dx, dy);
		const u = [dx / d, dy / d];
		const n = [-u[1], u[0]];
		const q = Math.asin(Math.min(0.98, (r - 0.18) / d));
		const lado = (s: number, w: number, corre: number) => [n[0] * s * w + u[0] * corre, n[1] * s * w + u[1] * corre];
		const p = this.rayo.geometry.attributes.position as THREE.BufferAttribute;
		const a = [-1, 1].map((s) => lado(s, 0.2, 0.05));
		const b = [-1, 1].map((s) => lado(s, r * Math.cos(q), -r * Math.sin(q)));
		const A = a.map((v) => [ax + v[0], ay + v[1]]);
		const B = b.map((v) => [x + v[0], y + v[1]]);
		[A[0], A[1], B[0], A[1], B[1], B[0]].forEach((v, i) => p.setXYZ(i, v[0], v[1], z + 0.02));
		p.needsUpdate = true;
		this.disco.position.set(x, y, z);
		this.orilla.position.set(x, y, z + 0.004);
		this.disco.scale.setScalar(r);
		this.orilla.scale.setScalar(r);
		for (const m of [this.rayo, this.disco, this.orilla, this.halo]) m.visible = k > 0.01;
		(this.disco.material as THREE.MeshBasicMaterial).opacity = 0.4 * k;
		(this.orilla.material as THREE.MeshBasicMaterial).opacity = 0.6 * k;
		(this.rayo.material as THREE.MeshBasicMaterial).opacity = k;
		(this.halo.material as THREE.MeshBasicMaterial).opacity = 0.9 * k;
		(this.vidrio.material as THREE.MeshBasicMaterial).color.set(k > 0.3 ? '#FFF7CF' : '#8A93B8');
	}
}

/** flor plana de cinco pétalos y mata de pasto, para regar por el jardín */
const petalos = () => mergeGeometries(Array.from({length: 5}, (_, i) => new THREE.CircleGeometry(0.44, 12).translate(Math.cos((i / 5) * TAU + 0.3) * 0.52, Math.sin((i / 5) * TAU + 0.3) * 0.52, 0)))!;
const mata = () => {
	const s = [[-0.42, 0.62, -0.2], [0, 1, 0.02], [0.42, 0.7, 0.24]].map(([a, h, x]) => new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(x - 0.15, 0), new THREE.Vector2(x + 0.15, 0), new THREE.Vector2(x + a * 0.7, h)])));
	return mergeGeometries(s)!;
};

export class Muro implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#5A4AA8', 22, 90);
	reflector = new Reflector();
	luna = new THREE.Group();
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#1C1A5A'], [0.34, '#37349A'], [0.56, '#7A4FC4'], [0.7, '#D672C0'], [0.82, '#FFA58F'], [1, '#FFD39A']], 80, 50, -30, 9));
		// estrellas y luna
		const r = azar(12);
		const es = new Copias(new THREE.OctahedronGeometry(1, 0), bas('#FFF6D8', {fog: false}), 70);
		const pe = Array.from({length: 70}, () => [(r() - 0.5) * 26, 5.5 + r() * 15, 0.03 + r() * 0.06]);
		es.poner((i, x) => {
			x.position.set(pe[i][0], pe[i][1], -26);
			x.scale.set(pe[i][2], pe[i][2] * 1.5, pe[i][2]);
		});
		raiz.add(es.mesh);
		const cara = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), bas('#FFF1C4', {fog: false}));
		this.luna.add(brillo('#FFE9B0', 7.5, 0.55), cara);
		for (const [x, y, q] of [[-0.45, 0.35, 0.26], [0.4, -0.3, 0.34], [0.25, 0.55, 0.15], [-0.35, -0.55, 0.18]]) {
			const c = new THREE.Mesh(new THREE.CircleGeometry(q, 24), bas('#F3DC9E', {fog: false}));
			c.position.set(x, y, 0.02);
			this.luna.add(c);
		}
		this.luna.position.set(-5.35, 12.25, -24);
		raiz.add(this.luna);
		// pared de ladrillo con el hueco de la ventana, remate y zócalo
		const [vx, vy] = VENTANA;
		const br = ladrillos(12, ALTOM, ['#E0938A', '#E8A193', '#D68684', '#E29A88'], '#A9626E', 8, 0.2);
		const sh = new THREE.Shape([new THREE.Vector2(-6, 0), new THREE.Vector2(6, 0), new THREE.Vector2(6, ALTOM), new THREE.Vector2(-6, ALTOM)]);
		sh.holes.push(new THREE.Path([new THREE.Vector2(vx - HX, vy - HY), new THREE.Vector2(vx - HX, vy + HY), new THREE.Vector2(vx + HX, vy + HY), new THREE.Vector2(vx + HX, vy - HY)]));
		const gm = new THREE.ShapeGeometry(sh);
		const pm = gm.attributes.position;
		const um = gm.attributes.uv;
		for (let i = 0; i < pm.count; i++) um.setXY(i, pm.getX(i) / 12 + 0.5, pm.getY(i) / ALTOM);
		br.geometry.dispose();
		br.geometry = gm;
		br.position.z = ZM;
		raiz.add(br);
		const o = new Obra();
		o.caja('#FBE6C6', 12, 0.2, 0.6, 0, ALTOM + 0.06, ZM - 0.1).caja('#D9B893', 12, 0.1, 0.5, 0, ALTOM - 0.09, ZM - 0.08).caja('#9C5E74', 12, 0.5, 0.16, 0, 0.25, ZM + 0.05).caja('#BC7788', 12, 0.07, 0.22, 0, 0.53, ZM + 0.05);
		for (let i = -9; i <= 9; i++) o.caja('#FBE6C6', 0.34, 0.26, 0.5, i * 0.62 + 0.1, ALTOM + 0.28, ZM - 0.1);
		// marco de piedra y cuartito iluminado por dentro
		o.caja('#FBE6C6', HX * 2 + 0.36, 0.15, 0.4, vx, vy - HY - 0.05, ZM + 0.14).caja('#EBCFA6', 0.15, HY * 2 + 0.1, 0.16, vx - HX - 0.06, vy, ZM + 0.04).caja('#EBCFA6', 0.15, HY * 2 + 0.1, 0.16, vx + HX + 0.06, vy, ZM + 0.04).caja('#FBE6C6', HX * 2 + 0.36, 0.16, 0.2, vx, vy + HY + 0.06, ZM + 0.06);
		// barrotes de las orillas; los de en medio están doblados
		for (const l of [-1, 1]) o.cil('#4A5670', 0.028, 0.028, HY * 2, vx + l * 0.41, vy, ZM - 0.02, 8);
		// torre con su techo
		const T = LAMPARA;
		o.caja('#EBCFA6', 1.7, 0.16, 1.0, T[0] + 0.5, ALTOM + 0.5, ZM + 0.2).caja('#E0938A', 1.4, 1.5, 0.8, T[0] + 0.55, ALTOM + 1.3, ZM - 0.05).caja('#8D4A72', 1.76, 0.12, 1.2, T[0] + 0.55, ALTOM + 2.08, ZM + 0.1);
		o.mas(new THREE.ConeGeometry(1.2, 0.8, 4).rotateY(Math.PI / 4), '#A2568A', [T[0] + 0.55, ALTOM + 2.52, ZM + 0.05]);
		o.cil('#3F4A60', 0.035, 0.035, 0.5, T[0], T[1] + 0.2, ZM + 0.62, 10).caja('#3F4A60', 0.08, 0.08, 0.7, T[0], ALTOM + 0.44, ZM + 0.4);
		raiz.add(o.fin());
		const cuarto = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), bas('#FFD27A', {fog: false}));
		cuarto.position.set(vx, vy, ZM - 1.1);
		const foco = brillo('#FFF3C0', 1.9, 0.75);
		foco.position.set(vx, vy + 0.35, ZM - 1.05);
		const luzT = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.62), bas('#FFD983', {fog: false}));
		luzT.position.set(T[0] + 0.55, ALTOM + 1.45, ZM + 0.36);
		// tapa invisible en el hueco: el haz de luz no lava la cara de quien se asoma
		const tapa = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2, HY * 2), new THREE.MeshBasicMaterial({colorWrite: false, transparent: true}));
		tapa.position.set(vx, vy, ZM + 0.08);
		tapa.renderOrder = 1;
		raiz.add(cuarto, foco, luzT, tapa);
		for (const l of [-1, 1]) {
			const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(vx + l * 0.15, vy - HY, ZM - 0.02), new THREE.Vector3(vx + l * 0.5, vy + 0.04, ZM + 0.03), new THREE.Vector3(vx + l * 0.15, vy + HY, ZM - 0.02));
			const m = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.028, 8), lam('#4A5670'));
			m.castShadow = true;
			raiz.add(m);
		}
		// letrero
		const le = letrero(1.24, 0.4, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 24);
			c.fillStyle = '#1D2030';
			c.fill();
			redondo(c, 13, 13, W - 26, H - 26, 17);
			c.fillStyle = '#2F3A63';
			c.fill();
			letra(c, 'CÁRCEL', W / 2, H * 0.54, H * 0.56, '#FFC93C');
		});
		le.position.set(1.4, 1.5, ZM + 0.03);
		raiz.add(le);
		// pasto, camino, arbustos y flores
		const p = new Obra();
		p.caja('#5FB56A', 16, 0.1, 14, 0, -0.05, 4).caja('#8FD07A', 16, 0.012, 0.35, 0, 0.004, ZM + 0.35);
		const verdes = ['#3E9A5C', '#48A866', '#368A54', '#56B672'];
		for (const [x, z, s, k] of [[-2.2, -0.95, 0.5, 1], [-2.75, -0.75, 0.62, 2], [-1.72, -1.08, 0.36, 3], [2.15, -0.95, 0.52, 4], [2.75, -0.7, 0.66, 5], [1.66, -1.1, 0.34, 6]]) p.mas(bola(s, 2, 0.16, k), verdes[k % 4], [x, s * 0.62, z]);
		raiz.add(p.fin());
		const q = azar(5);
		const hojas = new Copias(mata(), bas('#ffffff', {side: THREE.DoubleSide}), 150, ['#7DD184', '#5FBE6E', '#96DE98', '#4FAF63'], 3);
		const ph = Array.from({length: 150}, () => [(q() - 0.5) * 9, ZM + 0.5 + q() ** 0.9 * 6.6, 0.07 + q() * 0.07]);
		hojas.poner((i, x) => {
			x.position.set(ph[i][0], 0, ph[i][1]);
			x.scale.set(ph[i][2] * (i % 2 ? 1 : -1), ph[i][2] * 1.15, 1);
		});
		const pf = Array.from({length: 44}, () => [(q() - 0.5) * 8.4, ZM + 0.6 + q() * 6, 0.036 + q() * 0.02, q() * TAU]);
		const flor = new Copias(petalos(), bas('#ffffff'), 44, ['#FFFFFF', '#FFE27A', '#FF9DC0', '#A7E3FF', '#D3B5FF'], 7);
		const centro = new Copias(new THREE.CircleGeometry(0.34, 12), bas('#FFB02E'), 44);
		for (const [m, dz] of [[flor, 0], [centro, 0.004]] as [Copias, number][])
			m.poner((i, x) => {
				x.position.set(pf[i][0], 0.03 + pf[i][2] * 1.5, pf[i][1] + dz);
				x.rotation.z = pf[i][3];
				x.scale.setScalar(pf[i][2]);
			});
		raiz.add(hojas.mesh, flor.mesh, centro.mesh, this.reflector.g);
		luces(raiz, '#D8D2FF', '#7F8AC8', 2.35, '#FFE9D0', 1.7, [-4, 9, 8], [0, 1.6, -0.5], 6);
	}
}
