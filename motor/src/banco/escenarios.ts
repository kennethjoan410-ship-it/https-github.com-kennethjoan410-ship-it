import * as THREE from 'three';
import {azar, clamp, easeOutBack, lerp} from '../util';
import {bas, bola, Copias, lam, malla as solida, TAU, type V3} from '../coco/base';
import {haz, letra, letrero, letreroBanco, Obra, ORO, redondo} from './lobby';
import {suaveRedonda} from './monito';

/* Los demás lugares del video: cuarto de monitores, comisaría, calle, callejón, campo y el "edificio" de la llamada.
   Cada uno trae sus luces y su niebla; solo se prende el que toca. */

export type Lugar = {raiz: THREE.Group; niebla: THREE.Fog};
const TINTA = '#1A1512';

/** cielo pintado de arriba a abajo */
export function cielo(colores: [number, string][], w = 70, h = 40, z = -30, y = 9) {
	const m = letrero(1, 1, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		colores.forEach(([k, q]) => g.addColorStop(k, q));
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
	}, 512);
	m.geometry.dispose();
	m.geometry = new THREE.PlaneGeometry(w, h);
	const t = m.material as THREE.MeshBasicMaterial;
	t.fog = false;
	t.transparent = false;
	m.position.set(0, y, z);
	return m;
}

/** luces parejas: cielo y sol con sombra */
export function luces(raiz: THREE.Group, arriba: string, abajo: string, k: number, sol: string, ks: number, pos: V3, mira: V3 = [0, 0.5, 0], r = 5) {
	const h = new THREE.HemisphereLight(arriba, abajo, k);
	const s = new THREE.DirectionalLight(sol, ks);
	s.position.set(...pos);
	s.target.position.set(...mira);
	s.castShadow = true;
	s.shadow.mapSize.set(2048, 2048);
	s.shadow.bias = -0.0006;
	s.shadow.normalBias = 0.02;
	const c = s.shadow.camera;
	c.left = c.bottom = -r;
	c.right = c.top = r;
	c.near = 0.5;
	c.far = 30;
	raiz.add(h, s, s.target);
	return s;
}

/** resplandor redondo que se suma a lo que hay detrás */
export function brillo(color: string, tam: number, fuerza = 1) {
	const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({map: suaveRedonda(), color, transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
	m.renderOrder = 5;
	return m;
}

/** la cara de Memo en dibujo chiquito: pantallas, cartel y globos */
export function caraMemo(c: CanvasRenderingContext2D, x: number, y: number, r: number, gesto: 'susto' | 'malo' | 'feliz' = 'malo') {
	c.save();
	c.translate(x, y);
	c.scale(r / 100, r / 100);
	c.lineJoin = c.lineCap = 'round';
	c.strokeStyle = TINTA;
	c.lineWidth = 15;
	const elipse = (a: number, b: number, rx: number, ry: number) => {
		c.beginPath();
		c.ellipse(a, b, rx, ry, 0, 0, TAU);
	};
	const pinta = (color: string) => {
		c.fillStyle = color;
		c.fill();
		c.stroke();
	};
	for (const l of [-1, 1]) {
		elipse(l * 92, 14, 18, 22);
		pinta('#F8D4A8');
	}
	elipse(0, 8, 90, 90);
	pinta('#F8D4A8');
	c.save();
	elipse(0, 8, 83, 83);
	c.clip();
	c.fillStyle = '#2A2230';
	c.fillRect(-100, -34, 200, 66);
	c.restore();
	for (const l of [-1, 1]) {
		c.fillStyle = '#FFFFFF';
		if (gesto === 'malo') {
			c.save();
			c.beginPath();
			c.moveTo(l * 4, 6);
			c.lineTo(l * 66, -24);
			c.lineTo(l * 66, 40);
			c.lineTo(l * 4, 40);
			c.clip();
		}
		elipse(l * 35, 2, 22, gesto === 'susto' ? 27 : 23);
		c.fill();
		if (gesto === 'malo') c.restore();
		c.fillStyle = TINTA;
		elipse(l * 33, gesto === 'malo' ? 8 : 3, gesto === 'susto' ? 7 : 9, gesto === 'susto' ? 9 : 11);
		c.fill();
	}
	c.lineWidth = 9;
	if (gesto === 'susto') {
		elipse(0, 62, 15, 17);
		pinta('#7A1F2B');
	} else {
		c.beginPath();
		c.arc(0, 38, 28, 0.35, Math.PI - 0.35);
		c.stroke();
	}
	c.lineWidth = 15;
	elipse(4, -142, 25, 24);
	pinta('#FFC93C');
	c.beginPath();
	c.moveTo(-96, -38);
	c.bezierCurveTo(-98, -152, 98, -152, 96, -38);
	c.closePath();
	pinta('#7D52CC');
	redondo(c, -106, -66, 212, 48, 22);
	pinta('#9A70E3');
	c.restore();
}

/** pared de ladrillos con luz de verdad */
export function ladrillos(w: number, h: number, colores: string[], junta: string, semilla: number, fila = 0.16) {
	const t = letrero(w, h, (c, W, H) => {
		const r = azar(semilla);
		c.fillStyle = junta;
		c.fillRect(0, 0, W, H);
		const a = (fila * W) / w;
		const b = a * 2.2;
		for (let j = 0; j * a < H; j++)
			for (let i = -1; i * b < W; i++) {
				c.fillStyle = colores[Math.floor(r() * colores.length)];
				redondo(c, i * b + (j % 2 ? b / 2 : 0) + 2, j * a + 2, b - 4, a - 4, 4);
				c.fill();
			}
	}, 150);
	const map = (t.material as THREE.MeshBasicMaterial).map!;
	const m = new THREE.Mesh(t.geometry, new THREE.MeshLambertMaterial({map}));
	m.receiveShadow = true;
	return m;
}

/* ---------------------------------------------------------------- cuarto de monitores */

export class Monitores implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#0F1B2A', 16, 60);
	private vivas: Copias;
	private apagadas: Copias;
	private rango: number[];
	private malas = [37, 61, 84];
	static centro: V3 = [0, 3.35, -2];
	constructor() {
		const o = new Obra();
		const [cx, cy, cz] = Monitores.centro;
		o.caja('#2A4560', 12, 7.4, 0.3, 0, 3.2, cz - 0.4).caja('#1B2F45', 12, 1.3, 0.1, 0, 0.6, cz - 0.2).caja('#3E6486', 12, 0.08, 0.14, 0, 1.27, cz - 0.2);
		o.caja('#1A2A3D', 14, 0.1, 12, 0, -0.05, 2);
		for (let i = -5; i <= 5; i++) o.caja('#22374F', 0.05, 0.02, 12, i * 0.9, 0.005, 2);
		// marco grande con luces
		o.caja('#0C141F', 2.86, 2.86, 0.16, cx, cy, cz - 0.12).caja('#51708F', 3.02, 0.09, 0.2, cx, cy + 1.46, cz - 0.1).caja('#51708F', 3.02, 0.09, 0.2, cx, cy - 1.46, cz - 0.1).caja('#51708F', 0.09, 3.0, 0.2, cx - 1.47, cy, cz - 0.1).caja('#51708F', 0.09, 3.0, 0.2, cx + 1.47, cy, cz - 0.1);
		for (const x of [-1.9, 1.9]) o.caja('#35536F', 0.34, 1.8, 0.3, x, 3.3, cz - 0.1).cil('#0C141F', 0.1, 0.1, 0.04, x, 3.8, cz + 0.06, 14, [Math.PI / 2, 0, 0]).cil('#0C141F', 0.1, 0.1, 0.04, x, 3.45, cz + 0.06, 14, [Math.PI / 2, 0, 0]);
		// mesa con botones
		o.caja('#35536F', 4.6, 0.72, 0.7, 0, 0.36, -0.75).caja('#C9D6E4', 4.8, 0.07, 0.95, 0, 0.75, -0.7);
		const r = azar(4);
		const cs = ['#FF5D5D', '#FFC93C', '#3EE07B', '#4FC6FF', '#FFFFFF'];
		for (let i = 0; i < 26; i++) o.cil(cs[Math.floor(r() * 5)], 0.035, 0.03, 0.04, -2.1 + (i % 13) * 0.35, 0.8, -0.86 + Math.floor(i / 13) * 0.2, 10);
		this.raiz.add(o.fin());
		// 100 pantallitas: apagada enseña un banco, prendida enseña a Memo
		const P = 0.262;
		const pant = (dibuja: (c: CanvasRenderingContext2D, W: number) => void) => (letrero(1, 1, (c, W) => {
			redondo(c, 2, 2, W - 4, W - 4, 20);
			c.clip();
			dibuja(c, W);
		}, 160).material as THREE.MeshBasicMaterial).map!;
		const banco = pant((c, W) => {
			c.fillStyle = '#31465C';
			c.fillRect(0, 0, W, W);
			c.fillStyle = '#9FB6CC';
			c.beginPath();
			c.moveTo(W / 2, 24);
			c.lineTo(W - 26, 64);
			c.lineTo(26, 64);
			c.closePath();
			c.fill();
			for (let i = 0; i < 4; i++) c.fillRect(36 + i * 25, 72, 14, 40);
			c.fillRect(26, 118, W - 52, 14);
		});
		const memo = pant((c, W) => {
			c.fillStyle = '#8FE3F5';
			c.fillRect(0, 0, W, W);
			c.fillStyle = 'rgba(255,255,255,0.35)';
			for (let y = 0; y < W; y += 12) c.fillRect(0, y, W, 3);
			caraMemo(c, W * 0.52, W * 0.66, W * 0.33, 'susto');
			c.fillStyle = '#FF2E3E';
			c.beginPath();
			c.arc(24, 24, 11, 0, 7);
			c.fill();
		});
		const g = new THREE.PlaneGeometry(P * 0.94, P * 0.94);
		this.apagadas = new Copias(g, bas('#ffffff', {map: banco, transparent: true, fog: false}), 100);
		this.vivas = new Copias(g, bas('#ffffff', {map: memo, transparent: true, fog: false}), 100, ['#FFFFFF', '#E8FFF4', '#FFF6E0', '#E6F2FF'], 7);
		this.raiz.add(this.apagadas.mesh, this.vivas.mesh);
		// se prenden en ola, de la orilla izquierda a la derecha, con tantito desorden
		const q = azar(11);
		const lista = Array.from({length: 100}, (_, i) => ({i, k: (i % 10) * 1.0 + Math.floor(i / 10) * 0.35 + q() * 2.4})).filter((x) => !this.malas.includes(x.i)).sort((a, b) => a.k - b.k);
		this.rango = Array.from({length: 100}, () => 999);
		lista.forEach((x, k) => (this.rango[x.i] = k));
		luces(this.raiz, '#BFE0FF', '#2A3A55', 1.9, '#DFF0FF', 1.5, [-2.5, 6, 8], [0, 1, 0], 4.5);
		const luz = brillo('#5FD8FF', 5.4, 0.16);
		luz.position.set(cx, cy, cz + 0.2);
		this.raiz.add(luz);
		this.poner(0);
	}
	/** cuántas cámaras prendidas (0 a 97); acepta fracciones */
	poner(n: number, asoma = 1) {
		const [cx, cy, cz] = Monitores.centro;
		const P = 0.262;
		const lugar = (i: number): V3 => [cx + ((i % 10) - 4.5) * P, cy + (4.5 - Math.floor(i / 10)) * P, cz + 0.02];
		this.apagadas.poner((i, o) => {
			const k = n - this.rango[i];
			if (k > 0.9) return false;
			o.position.set(...lugar(i));
			const e = clamp(asoma * 1.9 - ((i % 10) + Math.floor(i / 10)) * 0.05);
			o.scale.setScalar(Math.max(0.001, easeOutBack(e, 1.4)));
		});
		this.vivas.poner((i, o) => {
			const k = clamp((n - this.rango[i]) / 7);
			if (k <= 0) return false;
			const p = lugar(i);
			o.position.set(p[0], p[1], p[2] + 0.012 + 0.05 * (1 - k));
			o.scale.setScalar(0.35 + 0.65 * easeOutBack(k, 2.6));
		});
	}
}

/* ---------------------------------------------------------------- comisaría */

export class Comisaria implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#CFE4F7', 14, 60);
	private sirena = new THREE.Group();
	private focos: THREE.Mesh[] = [];
	static sirenaEn: V3 = [0.95, 2.62, -1.5];
	constructor() {
		const o = new Obra();
		o.caja('#BBD7EE', 10, 5, 0.2, 0, 2.5, -1.8).caja('#2F57B8', 10, 1.05, 0.06, 0, 0.52, -1.68).caja('#FFFFFF', 10, 0.07, 0.1, 0, 1.08, -1.67).caja('#22408C', 10, 0.18, 0.1, 0, 0.09, -1.65);
		o.caja('#D9C7A6', 10, 0.1, 9, 0, -0.05, 2.5);
		for (let i = -4; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) o.caja('#CDB78F', 0.96, 0.012, 0.96, i, 0.003, -1 + j);
		// corcho con mapa y chinches
		o.caja('#8E5431', 1.5, 1.12, 0.06, -0.95, 2.35, -1.66).caja('#D9A56B', 1.38, 1.0, 0.04, -0.95, 2.35, -1.63).caja('#F4F1E4', 0.78, 0.72, 0.02, -1.12, 2.36, -1.6).caja('#9BD0A8', 0.3, 0.26, 0.02, -1.26, 2.5, -1.585).caja('#9BC8E8', 0.26, 0.4, 0.02, -0.9, 2.3, -1.585).caja('#F0C36B', 0.5, 0.05, 0.02, -1.12, 2.22, -1.58).caja('#F0C36B', 0.05, 0.66, 0.02, -1.08, 2.36, -1.58);
		for (const [x, y, c] of [[-1.3, 2.58, '#E8384F'], [-0.98, 2.4, '#E8384F'], [-0.5, 2.62, '#FFC93C'], [-0.48, 2.2, '#3EC9A7']] as [number, number, string][]) o.mas(new THREE.IcosahedronGeometry(0.034, 1), c, [x, y, -1.55]);
		o.caja('#FFFFFF', 0.24, 0.3, 0.015, -0.5, 2.4, -1.6).caja('#FFF3A8', 0.2, 0.2, 0.015, -0.5, 2.06, -1.6);
		// escritorio
		o.caja('#8E5431', 2.5, 0.78, 0.7, 0.1, 0.39, 0.32).caja('#A8683D', 2.2, 0.5, 0.03, 0.1, 0.42, 0.69).caja('#C98E55', 2.66, 0.07, 0.84, 0.1, 0.81, 0.32);
		// papeles, lámpara, taza y radio
		o.caja('#FFFFFF', 0.36, 0.03, 0.26, 0.86, 0.86, 0.42, [0, 0.2, 0]).caja('#FFFDF0', 0.34, 0.03, 0.26, 0.88, 0.885, 0.42, [0, -0.1, 0]).cil('#E8384F', 0.055, 0.055, 0.12, -0.62, 0.9, 0.5, 14);
		o.caja('#2B3140', 0.42, 0.24, 0.2, -0.98, 0.96, 0.26).cil('#8C99B0', 0.07, 0.07, 0.03, -1.08, 0.98, 0.37, 16, [Math.PI / 2, 0, 0]).caja('#7CF29B', 0.12, 0.06, 0.02, -0.9, 1.0, 0.365).cil('#8C99B0', 0.008, 0.006, 0.4, -0.82, 1.24, 0.24, 6);
		this.raiz.add(o.fin());
		const l = letrero(1.7, 0.42, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 26);
			c.fillStyle = TINTA;
			c.fill();
			redondo(c, 12, 12, W - 24, H - 24, 20);
			c.fillStyle = '#2F57B8';
			c.fill();
			letra(c, 'POLICÍA', W / 2, H * 0.54, H * 0.62, '#FFFFFF');
		});
		l.position.set(0, 3.42, -1.64);
		this.raiz.add(l);
		// foco azul de aviso: prende sin ruido
		const s = new Obra();
		s.caja('#5B6780', 0.34, 0.08, 0.24, 0, -0.16, 0).cil('#8C99B0', 0.15, 0.15, 0.06, 0, -0.1, 0, 18);
		this.sirena.add(s.fin());
		const foco = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), bas('#3F8CFF', {fog: false}));
		foco.scale.y = 1.15;
		foco.position.y = 0.02;
		const h1 = brillo('#4C9BFF', 1.9, 0.9);
		const h2 = brillo('#FFFFFF', 0.5, 0.9);
		h1.position.z = h2.position.z = 0.2;
		this.focos = [foco, h1, h2];
		this.sirena.add(foco, h1, h2);
		this.sirena.position.set(...Comisaria.sirenaEn);
		this.raiz.add(this.sirena);
		luces(this.raiz, '#FFFFFF', '#C9B48C', 2.3, '#FFF3DC', 2.0, [-3, 6, 8], [0, 0.8, 0], 4);
		this.prender(0);
	}
	prender(k: number) {
		(this.focos[0].material as THREE.MeshBasicMaterial).color.set('#1E3F86').lerp(new THREE.Color('#7FC0FF'), k);
		(this.focos[1].material as THREE.MeshBasicMaterial).opacity = 0.85 * k;
		(this.focos[2].material as THREE.MeshBasicMaterial).opacity = 0.9 * k;
	}
}

/* ---------------------------------------------------------------- calle */

export const nube = (x: number, y: number, z: number, s: number, semilla: number, color = '#FFFFFF') => {
	const g = new THREE.Group();
	const r = azar(semilla);
	const m = lam(color, {emissive: color, emissiveIntensity: 0.35, fog: false});
	for (let i = 0; i < 5; i++) {
		const b = new THREE.Mesh(bola(1, 1, 0.05, semilla + i), m);
		b.position.set((i - 2) * 0.62 * s, (i % 2 ? 0.28 : 0) * s + r() * 0.12 * s, r() * 0.3);
		b.scale.set((0.62 + r() * 0.3) * s, (0.42 + (i === 2 ? 0.32 : r() * 0.14)) * s, 0.4 * s);
		g.add(b);
	}
	g.position.set(x, y, z);
	return g;
};

export class Calle implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#CDE9F4', 18, 90);
	private hojas: [THREE.Group, THREE.Group];
	nubes: THREE.Group[];
	static puerta: V3 = [-1.3, 0, -1.5];
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#2F9FE4'], [0.5, '#6FC6EF'], [0.72, '#CDEBF3'], [1, '#FFF3D6']]));
		this.nubes = [nube(-3.4, 7.0, -18, 1.5, 3), nube(4.4, 8.4, -20, 1.9, 8), nube(9, 6.2, -19, 1.2, 14)];
		raiz.add(...this.nubes);
		const f = new Obra();
		f.mas(new THREE.ConeGeometry(6.4, 7.4, 9), '#6C93B8', [5.4, 1.6, -22]).mas(new THREE.ConeGeometry(1.25, 1.45, 9), '#DDE8F2', [5.4, 4.6, -21.9]).mas(new THREE.ConeGeometry(7, 4.6, 8), '#7FB08A', [-6, 0.4, -20]);
		raiz.add(f.fin(false));
		// banqueta y calle
		const s = new Obra();
		s.caja('#B9AA90', 20, 0.16, 3.3, 0, -0.08, -0.05);
		const r = azar(9);
		for (let i = -11; i < 12; i++) for (let j = 0; j < 3; j++) s.caja(['#E4D8C0', '#DCCFB4', '#E9DEC8'][Math.floor(r() * 3)], 0.96, 0.02, 1.02, i + (j % 2) * 0.5, 0.0, -1.1 + j * 1.06);
		s.caja('#F4ECD8', 20, 0.2, 0.18, 0, -0.08, 1.68).caja('#555B70', 24, 0.1, 9, 0, -0.2, 6.2);
		for (let i = -5; i < 6; i++) s.caja('#FFE9A8', 0.95, 0.012, 0.13, i * 1.9, -0.145, 4.1);
		raiz.add(s.fin());
		// el banco por fuera
		const b = new Obra();
		const X = -1.3;
		b.caja('#FBE3B6', 5.2, 4.3, 0.6, X, 2.15, -2.0).caja('#2E7D7B', 5.26, 0.86, 0.66, X, 0.43, -2.0).caja(ORO, 5.3, 0.07, 0.72, X, 0.88, -2.0);
		b.caja('#FFF6E2', 5.6, 0.34, 1.0, X, 4.28, -1.9).caja(ORO, 5.64, 0.06, 1.04, X, 4.1, -1.9);
		const tri = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(0, 0.95)]);
		b.mas(new THREE.ExtrudeGeometry(tri, {depth: 0.5, bevelEnabled: false}), '#FFF6E2', [X, 4.44, -2.2]);
		const tri2 = new THREE.Shape([new THREE.Vector2(-2.0, 0.1), new THREE.Vector2(2.0, 0.1), new THREE.Vector2(0, 0.8)]);
		b.mas(new THREE.ExtrudeGeometry(tri2, {depth: 0.05, bevelEnabled: false}), '#EBCF9C', [X, 4.44, -1.71]).cil(ORO, 0.2, 0.2, 0.08, X, 4.76, -1.64, 24, [Math.PI / 2, 0, 0]);
		for (const x of [-2.3, -1.18, 1.18, 2.3]) b.cil('#FFF6E2', 0.19, 0.17, 3.0, X + x, 1.6, -1.52, 16).caja('#E8D3A6', 0.5, 0.2, 0.5, X + x, 0.1, -1.52).caja(ORO, 0.44, 0.06, 0.44, X + x, 0.23, -1.52).caja('#FFF6E2', 0.5, 0.18, 0.5, X + x, 3.1, -1.52);
		b.caja('#EBCF9C', 5.0, 0.8, 0.12, X, 3.58, -1.66);
		// ventanas con rejas doradas
		for (const x of [-1.74, 1.74]) {
			b.caja('#1F5E5F', 0.8, 1.6, 0.08, X + x, 1.95, -1.69).caja('#A6E1EA', 0.66, 1.46, 0.05, X + x, 1.95, -1.65);
			for (const d of [-0.17, 0, 0.17]) b.caja(ORO, 0.035, 1.5, 0.03, X + x + d, 1.95, -1.61);
		}
		// hueco de la puerta y alfombra
		b.caja('#0F2A2B', 1.7, 2.5, 0.06, X, 1.25, -1.69).caja(ORO, 1.86, 0.1, 0.16, X, 2.54, -1.64).caja(ORO, 0.09, 2.5, 0.16, X - 0.88, 1.25, -1.64).caja(ORO, 0.09, 2.5, 0.16, X + 0.88, 1.25, -1.64);
		b.caja('#C23B4E', 1.3, 0.016, 2.6, X, 0.008, -0.32).caja(ORO, 1.46, 0.013, 2.62, X, 0.0065, -0.32);
		raiz.add(b.fin());
		const hoja = (l: 1 | -1) => {
			const o = new Obra();
			o.caja('#2E7D7B', 0.8, 2.42, 0.07, l * 0.4, 1.21, 0).caja('#9FE0EA', 0.56, 1.5, 0.09, l * 0.4, 1.5, 0).caja('#3B9390', 0.56, 0.5, 0.09, l * 0.4, 0.4, 0).caja(ORO, 0.05, 0.5, 0.16, l * 0.7, 1.25, 0);
			const g = new THREE.Group();
			g.add(o.fin());
			g.position.set(X - l * 0.8, 0, -1.6);
			return g;
		};
		this.hojas = [hoja(1), hoja(-1)];
		raiz.add(...this.hojas);
		const n = letreroBanco();
		n.scale.setScalar(0.86);
		n.position.set(X, 3.58, -1.48);
		raiz.add(n);
		// panadería a la derecha y casa a la izquierda
		const v = new Obra();
		v.caja('#F0906C', 4.2, 3.2, 0.6, 3.5, 1.6, -2.0).caja('#C9604A', 4.26, 0.7, 0.64, 3.5, 0.35, -2.0).caja('#FFF6E2', 4.4, 0.2, 0.8, 3.5, 3.25, -1.95);
		v.caja('#7A3B2E', 1.72, 1.4, 0.08, 2.7, 1.55, -1.68).caja('#FFE2A6', 1.58, 1.26, 0.05, 2.7, 1.55, -1.64).caja('#C98E55', 1.6, 0.07, 0.16, 2.7, 1.12, -1.6).caja('#C98E55', 1.6, 0.05, 0.14, 2.7, 1.62, -1.6);
		for (let i = 0; i < 6; i++) v.mas(new THREE.IcosahedronGeometry(0.1, 1).scale(1.15, 0.75, 0.7), i % 2 ? '#B9702F' : '#D98F45', [2.08 + i * 0.25, 1.21, -1.56]).mas(new THREE.IcosahedronGeometry(0.095, 1).scale(1, 0.85, 0.7), i % 2 ? '#E3A65B' : '#C27A35', [2.08 + i * 0.25, 1.72, -1.56]);
		for (let i = 0; i < 8; i++) v.caja(i % 2 ? '#FFFFFF' : '#E8384F', 0.24, 0.05, 0.86, 1.86 + i * 0.24, 2.42, -1.3, [0.42, 0, 0]);
		v.caja('#7A3B2E', 0.86, 2.0, 0.08, 4.4, 1.0, -1.68).caja('#FFE2A6', 0.6, 0.9, 0.06, 4.4, 1.4, -1.64);
		v.caja('#8CC4DE', 4.4, 3.6, 0.6, -6.2, 1.8, -2.0).caja('#5E9CBC', 4.46, 0.7, 0.64, -6.2, 0.35, -2.0).caja('#FFFFFF', 4.6, 0.18, 0.8, -6.2, 3.66, -1.95);
		for (const x of [-7.3, -5.2]) v.caja('#FFFFFF', 0.94, 1.24, 0.08, x, 2.1, -1.68).caja('#345A73', 0.78, 1.08, 0.06, x, 2.1, -1.64).caja('#E8384F', 0.9, 0.14, 0.2, x, 1.46, -1.55);
		raiz.add(v.fin());
		const pan = letrero(1.9, 0.4, (c, W, H) => {
			redondo(c, 3, 3, W - 6, H - 6, 22);
			c.fillStyle = '#7A3B2E';
			c.fill();
			letra(c, 'PANADERÍA', W / 2, H * 0.55, H * 0.6, '#FFE9B8');
		}, 220);
		pan.position.set(2.75, 2.92, -1.68);
		raiz.add(pan);
		// hidrante, bote, árbol
		const h = new Obra();
		h.cil('#E8384F', 0.11, 0.1, 0.42, 0, 0.23, 0, 12).cil('#C22A3E', 0.14, 0.14, 0.06, 0, 0.03, 0, 12).mas(new THREE.SphereGeometry(0.11, 12, 8), '#E8384F', [0, 0.45, 0]).cil('#FFC93C', 0.05, 0.05, 0.32, 0, 0.29, 0, 10, [0, 0, Math.PI / 2]);
		const hid = h.fin();
		hid.position.set(0.85, 0, 1.25);
		const a = new Obra();
		a.cil('#7A4A2C', 0.13, 0.09, 1.7, 0, 0.85, 0, 8).caja('#C9B48C', 0.7, 0.06, 0.7, 0, 0.03, 0);
		for (const [x, y, z, q] of [[0, 2.2, 0, 0.75], [-0.45, 1.9, 0.1, 0.5], [0.5, 1.95, 0, 0.52], [0.1, 2.75, -0.05, 0.5]]) a.mas(bola(q, 1, 0.12, q * 7), ['#4DB36A', '#3C9A5B', '#5DC57A', '#6FD088'][Math.floor(q * 10) % 4], [x, y, z]);
		const arb = a.fin();
		arb.position.set(5.3, 0, 0.9);
		raiz.add(hid, arb);
		luces(raiz, '#FFFFFF', '#D9C7A0', 2.2, '#FFF1D2', 2.5, [-4, 8, 8], [0.6, 0.5, -0.4], 6.5);
		this.abrir(0);
	}
	abrir(k: number) {
		this.hojas[0].rotation.y = -1.9 * k;
		this.hojas[1].rotation.y = 1.9 * k;
	}
}

/* ---------------------------------------------------------------- callejón */

export class Callejon implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#2B2F63', 12, 50);
	tapa = new THREE.Group();
	bote = new THREE.Group();
	static ALTO = 0.94;
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#141B45'], [0.45, '#2D3478'], [0.75, '#5A4C9A'], [1, '#8E6BB0']], 60, 36, -26, 8));
		const luna = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), bas('#FFF4CC', {fog: false}));
		luna.position.set(-0.9, 7.6, -16);
		const hl = brillo('#FFE9A8', 5.4, 0.5);
		hl.position.set(-0.9, 7.6, -15.9);
		raiz.add(luna, hl);
		const est = new Copias(new THREE.PlaneGeometry(1, 1), bas('#FFFFFF', {map: suaveRedonda(), transparent: true, fog: false, depthWrite: false}), 40);
		const r = azar(21);
		const pe = Array.from({length: 40}, () => [(r() - 0.5) * 16, 5.5 + r() * 8, 0.05 + r() * 0.09]);
		est.poner((i, o) => {
			o.position.set(pe[i][0], pe[i][1], -17);
			o.scale.setScalar(pe[i][2] * 2);
		});
		raiz.add(est.mesh);
		// paredes
		const fondo = ladrillos(5.2, 4.2, ['#7C5A86', '#86618C', '#735380', '#8E6A94'], '#57416A', 3);
		fondo.position.set(0, 2.1, -3);
		const izq = ladrillos(7, 5.4, ['#6D5B8E', '#756396', '#655487'], '#4C3F6B', 5);
		izq.position.set(-2.1, 2.7, 0.4);
		izq.rotation.y = Math.PI / 2;
		const der = ladrillos(7, 5.0, ['#6F5F93', '#78679B', '#66568A'], '#4C3F6B', 8);
		der.position.set(2.1, 2.5, 0.4);
		der.rotation.y = -Math.PI / 2;
		raiz.add(fondo, izq, der);
		const o = new Obra();
		o.caja('#4B4F78', 12, 0.1, 14, 0, -0.05, 2).caja('#CFC4E0', 5.4, 0.14, 0.3, 0, 4.25, -3);
		for (const [x, z, w, d] of [[-1.1, 0.4, 0.8, 0.04], [0.9, 1.5, 1.1, 0.04], [0.3, -1.4, 0.7, 0.04], [-0.9, 2.3, 0.9, 0.04]]) o.caja('#3D4168', w, 0.012, d, x, 0.004, z, [0, 0.3 * x, 0]);
		// contenedor, cajas y bolsas
		o.caja('#2F8F7D', 1.35, 0.95, 0.8, 1.32, 0.52, -2.3).caja('#3BA592', 1.45, 0.1, 0.9, 1.32, 1.03, -2.3).caja('#267566', 1.2, 0.08, 0.05, 1.32, 0.62, -1.88).caja('#267566', 1.2, 0.08, 0.05, 1.32, 0.36, -1.88);
		o.caja('#C99A5E', 0.6, 0.5, 0.55, -1.55, 0.25, -2.2, [0, 0.2, 0]).caja('#D9AC70', 0.5, 0.4, 0.46, -1.5, 0.7, -2.25, [0, -0.25, 0]).caja('#8A6236', 0.1, 0.41, 0.47, -1.5, 0.7, -2.25, [0, -0.25, 0]);
		// farol
		o.caja('#2B2F4A', 0.1, 0.1, 0.5, -1.86, 3.3, -1.5).cil('#2B2F4A', 0.24, 0.1, 0.2, -1.6, 3.2, -1.4, 14);
		raiz.add(o.fin());
		const bol = new Obra();
		for (const [x, z, s] of [[-1.05, -2.3, 0.3], [-0.75, -2.45, 0.26]]) bol.mas(bola(s, 2, 0.12, s * 9).scale(1, 0.86, 1), '#3A3D5E', [x, s * 0.8, z]).cil('#3A3D5E', 0.04, 0.09, 0.14, x, s * 1.62, z, 8);
		raiz.add(bol.fin());
		const foco = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), bas('#FFE7A0', {fog: false}));
		foco.position.set(-1.6, 3.08, -1.4);
		const hf = brillo('#FFC860', 1.7, 0.75);
		hf.position.set(-1.6, 3.05, -1.2);
		const cono = haz(0.1, 1.05, 3.0, '#FFD070', 0.2);
		cono.position.set(-1.5, 1.55, -1.3);
		const pl = new THREE.PointLight('#FFC466', 7, 6, 1.6);
		pl.position.set(-1.4, 2.8, -1.0);
		raiz.add(foco, hf, cono, pl);
		// ropa tendida
		const cu = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.1, 4.0, -1.8), new THREE.Vector3(0, 3.72, -1.8), new THREE.Vector3(2.1, 4.05, -1.8)]);
		raiz.add(solida(new THREE.TubeGeometry(cu, 20, 0.012, 5), lam('#D9D3EC')));
		const ropa = letrero(2.6, 0.72, (c, W, H) => {
			c.lineWidth = 9;
			c.strokeStyle = TINTA;
			c.lineJoin = 'round';
			const p = (ps: number[][], color: string) => {
				c.beginPath();
				ps.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
				c.closePath();
				c.fillStyle = color;
				c.fill();
				c.stroke();
			};
			const y = H * 0.1;
			p([[60, y], [120, y + 10], [180, y], [225, y + 45], [195, y + 70], [175, y + 52], [175, y + 150], [65, y + 150], [65, y + 52], [45, y + 70], [15, y + 45]], '#FF8FA8');
			p([[300, y + 8], [420, y + 8], [432, y + 155], [380, y + 155], [360, y + 65], [340, y + 155], [288, y + 155]], '#5FB4E8');
			p([[505, y + 6], [560, y + 6], [556, y + 85], [600, y + 118], [580, y + 140], [508, y + 110]], '#FFE27A');
			p([[640, y + 4], [760, y + 4], [760, y + 120], [640, y + 120]], '#8FE0B8');
		}, 300);
		ropa.position.set(0.05, 3.46, -1.78);
		raiz.add(ropa);
		// cartel de se busca
		const car = letrero(0.86, 1.14, (c, W, H) => {
			c.fillStyle = '#2A2230';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#F7E2B4';
			c.fillRect(8, 8, W - 16, H - 16);
			letra(c, 'SE BUSCA', W / 2, H * 0.13, W * 0.17, '#A32A2A');
			caraMemo(c, W / 2, H * 0.56, W * 0.26, 'malo');
			letra(c, 'MEMO', W / 2, H * 0.89, W * 0.17, '#2A2230');
		}, 260);
		car.position.set(-0.92, 2.0, -2.97);
		car.rotation.z = -0.05;
		raiz.add(car);
		// bote de basura con tapa suelta
		const b = new Obra();
		b.mas(new THREE.CylinderGeometry(0.44, 0.38, Callejon.ALTO, 22, 1, true), '#A9B4CC', [0, Callejon.ALTO / 2, 0]);
		for (const y of [0.16, 0.48, 0.8]) b.mas(new THREE.TorusGeometry(0.385 + y * 0.064, 0.022, 6, 26).rotateX(Math.PI / 2), '#8592AE', [0, y, 0]);
		b.mas(new THREE.TorusGeometry(0.445, 0.03, 8, 28).rotateX(Math.PI / 2), '#CBD5E6', [0, Callejon.ALTO, 0]);
		for (const l of [-1, 1]) b.mas(new THREE.TorusGeometry(0.09, 0.02, 6, 14, Math.PI), '#6F7B96', [l * 0.45, 0.66, 0], [Math.PI, 0, 0]);
		const bm = b.fin();
		(bm.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
		const hoy = new THREE.Mesh(new THREE.CircleGeometry(0.42, 22).rotateX(-Math.PI / 2), bas('#1B1D33'));
		hoy.position.y = 0.3;
		this.bote.add(bm, hoy);
		const t = new Obra();
		t.cil('#BFC9DC', 0.49, 0.47, 0.07, 0, 0.035, 0, 26).cil('#A9B4CC', 0.42, 0.3, 0.09, 0, 0.11, 0, 26).mas(new THREE.TorusGeometry(0.1, 0.024, 6, 14, Math.PI), '#6F7B96', [0, 0.14, 0]);
		this.tapa.add(t.fin());
		this.tapa.position.y = Callejon.ALTO;
		this.bote.add(this.tapa);
		raiz.add(this.bote);
		luces(raiz, '#A9B6FF', '#4A3A6B', 1.75, '#C9D4FF', 1.7, [2.6, 6, 7], [0, 0.6, -0.6], 4.5);
	}
}

/* ---------------------------------------------------------------- campo: los globos y el cero */

export class Campo implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#D6F0F4', 26, 120);
	cero = new THREE.Group();
	nubes: THREE.Group[] = [];
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#1E8FE0'], [0.42, '#58BCF0'], [0.7, '#BDE8F5'], [1, '#F9F3D8']], 90, 60, -34, 14));
		this.nubes = [nube(-3.6, 4.2, -14, 1.2, 2), nube(3.9, 6.4, -16, 1.6, 5), nube(-3.2, 9.0, -17, 1.7, 9), nube(3.2, 11.4, -18, 1.5, 12), nube(0.4, 2.4, -20, 1.4, 17)];
		raiz.add(...this.nubes);
		const o = new Obra();
		o.mas(new THREE.SphereGeometry(16, 48, 24), '#7CCB6B', [0, -16, -2]).mas(new THREE.SphereGeometry(12, 32, 16), '#63B65C', [-11, -11.2, -12]).mas(new THREE.SphereGeometry(13, 32, 16), '#6FC065', [11, -12.2, -13]);
		raiz.add(o.fin());
		const r = azar(31);
		const fl = new Copias(new THREE.OctahedronGeometry(1, 0), lam('#ffffff'), 90, ['#FFFFFF', '#FFE27A', '#FF8FB0', '#B79BFF'], 4);
		const pf = Array.from({length: 90}, () => [(r() - 0.5) * 9, (r() - 0.35) * 5, 0.022 + r() * 0.025]);
		fl.poner((i, x) => {
			const [a, b, s] = pf[i];
			x.position.set(a, -16 + Math.sqrt(Math.max(0, 256 - a * a - (b + 2) * (b + 2))) + 0.02, b);
			x.scale.setScalar(s);
		});
		raiz.add(fl.mesh);
		// cero gigante de oro
		const s = new THREE.Shape();
		s.absellipse(0, 0, 0.86, 1.16, 0, TAU, false, 0);
		const h = new THREE.Path();
		h.absellipse(0, 0, 0.42, 0.7, 0, TAU, true, 0);
		s.holes.push(h);
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.34, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 48});
		g.translate(0, 0, -0.17);
		const c1 = solida(g, new THREE.MeshLambertMaterial({color: '#FFC93C', emissive: '#B8720A', emissiveIntensity: 0.25}));
		const s2 = new THREE.Shape();
		s2.absellipse(0, 0, 0.955, 1.255, 0, TAU, false, 0);
		const h2 = new THREE.Path();
		h2.absellipse(0, 0, 0.33, 0.61, 0, TAU, true, 0);
		s2.holes.push(h2);
		const c2 = new THREE.Mesh(new THREE.ShapeGeometry(s2, 48), bas(TINTA));
		c2.position.z = -0.235;
		this.cero.add(c1, c2);
		raiz.add(this.cero);
		luces(raiz, '#FFFFFF', '#A9D18F', 2.2, '#FFF4DA', 2.4, [-4, 9, 8], [0, 1, 0], 5);
	}
}

/* ---------------------------------------------------------------- la llamada: arriba el estafador, abajo la celda */

export const PISO2 = 2.95;
export const TELEFONO: V3 = [-1.0, 1.28, -1.32];
export const PANTALLA: V3 = [0.62, PISO2 + 1.62, -1.62];

export class Edificio implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#141226', 18, 60);
	/** bocina que se levanta del teléfono */
	bocina = new THREE.Group();
	aparato = new THREE.Group();
	pantalla: THREE.Mesh;
	private lienzo: CanvasRenderingContext2D;
	private tex: THREE.CanvasTexture;
	private clave = '';
	camino: THREE.CatmullRomCurve3;
	private brilloPantalla: THREE.Mesh;
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#0F1230'], [1, '#2A2450']], 60, 40, -14, 4));
		const o = new Obra();
		const W = 3.0;
		// losas y muros cortados, como casita de muñecas
		const LOSA = '#F1E6CF';
		o.caja(LOSA, W + 0.5, 0.2, 2.2, 0, -0.1, -0.7).caja(LOSA, W + 0.5, 0.24, 2.2, 0, PISO2 - 0.12, -0.7).caja(LOSA, W + 0.5, 0.2, 2.2, 0, PISO2 * 2 - 0.05, -0.7);
		for (const l of [-1, 1]) o.caja(LOSA, 0.2, PISO2 * 2 + 0.1, 2.2, l * (W / 2 + 0.15), PISO2, -0.7);
		// celda (el piso queda más abajo que la sombra de los pies; si están a la misma altura, la sombra parpadea)
		o.caja('#7F8CA6', W + 0.1, 0.02, 2.1, 0, 0.002, -0.7);
		for (const l of [-1, 1]) o.caja(l < 0 ? '#9DAAC2' : '#8D9AB3', 0.04, PISO2 - 0.24, 2.1, l * (W / 2 + 0.03), PISO2 / 2 - 0.1, -0.7);
		// pasillo detrás de las rejas
		o.caja('#5F7FA0', 2.4, PISO2, 0.05, 0.5, PISO2 / 2, -2.9).caja('#4A6582', 2.4, 0.9, 0.06, 0.5, 0.45, -2.88).caja('#55606F', 2.4, 0.02, 1.4, 0.5, 0.0, -2.3);
		// catre
		o.caja('#5B6780', 1.0, 0.06, 0.66, 0.96, 0.42, -1.25).caja('#EDE3CF', 0.96, 0.12, 0.62, 0.96, 0.5, -1.25).caja('#C9604A', 0.6, 0.135, 0.64, 1.14, 0.5, -1.25).caja('#FFFFFF', 0.26, 0.1, 0.46, 0.64, 0.6, -1.25);
		for (const [x, z] of [[0.5, -0.97], [1.42, -0.97], [0.5, -1.54], [1.42, -1.54]]) o.cil('#5B6780', 0.025, 0.025, 0.42, x, 0.21, z, 8);
		// cuarto oscuro de arriba
		o.caja('#241F3D', W + 0.1, PISO2 - 0.3, 0.05, 0, PISO2 * 1.5 - 0.02, -1.74).caja('#1A162E', W + 0.1, 0.02, 2.1, 0, PISO2 + 0.002, -0.7);
		for (const l of [-1, 1]) o.caja(l < 0 ? '#2B254A' : '#1F1A36', 0.04, PISO2 - 0.3, 2.1, l * (W / 2 + 0.03), PISO2 * 1.5 - 0.02, -0.7);
		// escritorio con teclado, tazas y teléfonos
		o.caja('#4A3A5E', 1.7, 0.06, 0.6, 0.6, PISO2 + 0.78, -1.1).caja('#3A2D4C', 0.08, 0.76, 0.5, -0.16, PISO2 + 0.38, -1.1).caja('#3A2D4C', 0.08, 0.76, 0.5, 1.36, PISO2 + 0.38, -1.1);
		o.caja('#15131A', 0.62, 0.03, 0.2, 0.45, PISO2 + 0.825, -0.95).cil('#E8384F', 0.05, 0.05, 0.11, 1.12, PISO2 + 0.86, -1.0, 12);
		for (let i = 0; i < 3; i++) o.caja(['#3EC9A7', '#FFC93C', '#FF7A8C'][i], 0.09, 0.02, 0.17, 0.92 + i * 0.13, PISO2 + 0.82, -1.18, [0, 0.2 * (i - 1), 0]);
		o.caja('#0D0B16', 1.52, 1.04, 0.08, PANTALLA[0], PANTALLA[1], PANTALLA[2] - 0.06).caja('#3B3558', 0.1, 0.4, 0.06, PANTALLA[0], PISO2 + 0.98, PANTALLA[2] - 0.02);
		// notas pegadas
		for (const [x, y, c] of [[-1.22, 1.95, '#FFE27A'], [-0.95, 2.1, '#FF9DB5'], [-1.1, 1.62, '#8FE0B8'], [-0.72, 1.86, '#FFE27A']] as [number, number, string][]) o.caja(c, 0.19, 0.19, 0.012, x, PISO2 + y - 0.02, -1.7, [0, 0, (x + y) * 0.2 - 0.1]);
		raiz.add(o.fin());
		// muro de ladrillo y rejas de la celda
		const br = ladrillos(1.15, PISO2 - 0.24, ['#93A0B8', '#9AA7BF', '#8A97AF'], '#74819A', 4, 0.17);
		br.position.set(-0.95, PISO2 / 2 - 0.1, -1.72);
		raiz.add(br);
		const rj = new Obra();
		for (let i = 0; i <= 9; i++) rj.cil('#3F4A60', 0.026, 0.026, PISO2 - 0.24, -0.34 + i * 0.205, PISO2 / 2 - 0.1, -1.72, 8);
		rj.caja('#3F4A60', 1.95, 0.07, 0.06, 0.58, 1.18, -1.72).caja('#3F4A60', 1.95, 0.07, 0.06, 0.58, 0.12, -1.72).caja('#3F4A60', 1.95, 0.07, 0.06, 0.58, 2.5, -1.72).caja('#C9A23C', 0.16, 0.22, 0.1, 0.38, 1.18, -1.68);
		raiz.add(rj.fin());
		// rayitas de los días
		const ry = letrero(0.62, 0.36, (c, w, h) => {
			c.strokeStyle = '#F4F7FF';
			c.lineWidth = 7;
			c.lineCap = 'round';
			for (let q = 0; q < 2; q++) {
				for (let i = 0; i < 4; i++) {
					c.beginPath();
					c.moveTo(w * (0.08 + q * 0.5 + i * 0.09), h * 0.2);
					c.lineTo(w * (0.07 + q * 0.5 + i * 0.09), h * 0.8);
					c.stroke();
				}
				if (q === 0) {
					c.beginPath();
					c.moveTo(w * 0.02, h * 0.72);
					c.lineTo(w * 0.42, h * 0.3);
					c.stroke();
				}
			}
		});
		ry.position.set(-0.92, 2.2, -1.7);
		raiz.add(ry);
		// teléfono rojo de pared
		const te = new Obra();
		te.caja('#C22A3E', 0.36, 0.5, 0.12, 0, 0, 0).caja('#E8384F', 0.32, 0.46, 0.14, 0, 0, 0.012).cil('#FFFFFF', 0.115, 0.115, 0.02, 0, -0.06, 0.088, 22, [Math.PI / 2, 0, 0]).cil('#1D2030', 0.05, 0.05, 0.026, 0, -0.06, 0.092, 16, [Math.PI / 2, 0, 0]);
		for (let i = 0; i < 8; i++) te.cil('#1D2030', 0.014, 0.014, 0.024, Math.cos((i / 8) * TAU) * 0.083, -0.06 + Math.sin((i / 8) * TAU) * 0.083, 0.09, 8, [Math.PI / 2, 0, 0]);
		te.caja('#1D2030', 0.05, 0.05, 0.08, -0.09, 0.17, 0.1).caja('#1D2030', 0.05, 0.05, 0.08, 0.09, 0.17, 0.1);
		this.aparato.add(te.fin());
		const bo = new Obra();
		bo.caja('#1D2030', 0.3, 0.06, 0.06, 0, 0, 0).cil('#1D2030', 0.055, 0.055, 0.07, -0.13, -0.035, 0, 14).cil('#1D2030', 0.055, 0.055, 0.07, 0.13, -0.035, 0, 14);
		this.bocina.add(bo.fin());
		this.bocina.position.set(0, 0.22, 0.15);
		this.aparato.add(this.bocina);
		this.aparato.position.set(...TELEFONO);
		raiz.add(this.aparato);
		// cable enroscado que sube hasta el escritorio
		const ps = [new THREE.Vector3(-1.0, 1.55, -1.34), new THREE.Vector3(-1.2, 1.9, -1.4), new THREE.Vector3(-1.32, 2.4, -1.3), new THREE.Vector3(-1.3, PISO2 + 0.3, -1.3), new THREE.Vector3(-1.05, PISO2 + 0.75, -1.35), new THREE.Vector3(-0.55, PISO2 + 0.62, -1.4), new THREE.Vector3(-0.2, PISO2 + 1.0, -1.5), new THREE.Vector3(PANTALLA[0] - 0.66, PANTALLA[1] - 0.2, PANTALLA[2] + 0.05)];
		this.camino = new THREE.CatmullRomCurve3(ps, false, 'catmullrom', 0.5);
		const gu = this.camino;
		class Resorte extends THREE.Curve<THREE.Vector3> {
			getPoint(k: number, v = new THREE.Vector3()) {
				const p = gu.getPointAt(k);
				const a = k * TAU * 34;
				const q = 0.036 * Math.min(1, k * 20, (1 - k) * 20);
				return v.set(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q * 0.7, p.z + Math.sin(a) * q);
			}
		}
		raiz.add(solida(new THREE.TubeGeometry(new Resorte(), 680, 0.0125, 5), lam('#FF7A8C', {emissive: '#5A1420', flatShading: false})));
		// pantalla del estafador
		const cv = document.createElement('canvas');
		cv.width = 720;
		cv.height = 480;
		this.lienzo = cv.getContext('2d')!;
		this.tex = new THREE.CanvasTexture(cv);
		this.tex.colorSpace = THREE.SRGBColorSpace;
		this.tex.anisotropy = 8;
		this.pantalla = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.96), new THREE.MeshBasicMaterial({map: this.tex, fog: false}));
		this.pantalla.position.set(...PANTALLA);
		this.brilloPantalla = brillo('#57FFA0', 3.4, 0.2);
		this.brilloPantalla.position.set(PANTALLA[0], PANTALLA[1], PANTALLA[2] + 0.1);
		raiz.add(this.pantalla, this.brilloPantalla);
		luces(raiz, '#EAF0FF', '#6A6480', 2.1, '#FFF3DC', 1.7, [-2, 7, 9], [0, 2.6, -0.8], 5);
		this.pintar(0, 1, 0);
	}
	/** números escritos (0 a 4), saldo de 1 a 0 y si ya entró a la cuenta */
	pintar(n: number, saldo: number, entro: number) {
		const v = `${n}|${Math.round(saldo * 200)}|${entro.toFixed(2)}`;
		if (v === this.clave) return;
		this.clave = v;
		const c = this.lienzo;
		c.fillStyle = '#0C2A1D';
		c.fillRect(0, 0, 720, 480);
		c.fillStyle = 'rgba(120,255,180,0.07)';
		for (let y = 0; y < 480; y += 12) c.fillRect(0, y, 720, 5);
		if (entro <= 0) {
			letra(c, 'CLAVE DE MEMO', 360, 96, 66, '#8DFFB4');
			for (let i = 0; i < 4; i++) {
				redondo(c, 72 + i * 150, 176, 126, 168, 24);
				c.fillStyle = i < n ? '#8DFFB4' : '#123C2A';
				c.fill();
				c.lineWidth = 8;
				c.strokeStyle = '#8DFFB4';
				c.stroke();
				if (i < n) letra(c, String(i + 1), 135 + i * 150, 268, 138, '#0C2A1D');
			}
			letra(c, n < 4 ? 'esperando…' : '¡LISTO!', 360, 412, 52, n < 4 ? '#4FBF80' : '#FFE27A');
		} else {
			letra(c, 'CUENTA DE MEMO', 360, 92, 62, '#8DFFB4');
			const q = Math.round(500 * saldo);
			letra(c, `$${q}`, 360, 250, 190, q ? '#FFE27A' : '#FF5D6E');
			redondo(c, 80, 368, 560, 44, 22);
			c.fillStyle = '#123C2A';
			c.fill();
			if (saldo > 0.02) {
				redondo(c, 80, 368, 560 * saldo, 44, 22);
				c.fillStyle = '#FFE27A';
				c.fill();
			}
		}
		this.tex.needsUpdate = true;
	}
	luz(k: number) {
		(this.brilloPantalla.material as THREE.MeshBasicMaterial).opacity = 0.2 * k;
	}
	/** punto del cable: 0 en el teléfono, 1 en la pantalla */
	enCable(k: number): V3 {
		const p = this.camino.getPointAt(clamp(k));
		return [p.x, p.y, p.z + 0.1];
	}
}
void lerp;
