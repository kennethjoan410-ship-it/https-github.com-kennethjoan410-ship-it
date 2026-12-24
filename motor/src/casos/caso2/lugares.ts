import * as THREE from 'three';
import {brillo, cielo, type Lugar, luces} from '../../banco/escenarios';
import {arco, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {haz, letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {arcoPuerta, fig, PE} from '../../carcel/lugares/comun';
import {bas, bola, TAU} from '../../coco/base';
import {azar, clamp, lerp} from '../../util';
import {DORADO, linea, nube} from '../elenco';
import {arbotante, conMapa, cuadro, type Dibujo, duela, flor, pared, piso, tapiz} from '../lugares';
import {TABLA} from './gioconda';
import {banqueta, placa, Retrato} from './utileria';

/* Los lugares del caso 2: la sala del museo, el estudio de fotos, París en 1911, la escalera de servicio con la puerta
   trabada, el taller de Picasso, el tren a Italia, el hotel de Florencia y la buhardilla del baúl. */

const ORO = '#E9B949';
const CREMA = '#FFF6E6';

/* ================================================================ la sala del museo */
/** el lugar vacío en la pared: centro del cuadro */
export const HUECO = {x: 0, y: 1.8, z: -1.6};
export const RELOJ_SOL = {x: 2.02, y: 1.72, z: -1.6, w: 1.0};
export class Galeria implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#BFE3CC', 30, 90);
	retratos: Retrato[] = [];
	/** ganchos, sombra clara y rayitas de donde faltaba el cuadro */
	hueco = new THREE.Group();
	private rayitas = new THREE.Group();
	cuerda = new THREE.Group();
	banqueta: THREE.Group;
	private astros = new THREE.Group();
	private cieloNoche: THREE.MeshBasicMaterial;
	constructor() {
		const {raiz} = this;
		const z = HUECO.z;
		const V = RELOJ_SOL;
		const damasco: Dibujo = (c, W, H) => {
			tapiz('#4FA07B', '#5DB08A', 180, 0.5)(c, W, H);
			const k = W / 10;
			c.fillStyle = CREMA;
			c.fillRect(0, H - 0.78 * k, W, 0.78 * k);
			c.fillStyle = ORO;
			c.fillRect(0, H - 0.84 * k, W, 0.075 * k);
			c.fillRect(0, H - 0.18 * k, W, 0.03 * k);
			c.strokeStyle = '#E3C587';
			c.lineWidth = 5;
			for (let i = 0; i < 10; i++) {
				redondo(c, (i + 0.1) * k, H - 0.68 * k, 0.8 * k, 0.42 * k, 10);
				c.stroke();
			}
		};
		const hu = arcoPuerta(V.x, V.w / 2, 1.62);
		// la ventana empieza arriba del zócalo
		const h2 = new THREE.Path(hu.getPoints(20).map((q) => new THREE.Vector2(q.x, q.y + 1.02)));
		const p = pared(10, 6.2, damasco, 180, [h2]);
		p.position.z = z;
		raiz.add(p, piso(10, 12, duela(['#E0A25E', '#D6964F', '#EAB171'], '#B5783C', 100), z, 100));
		// alfombra larga
		const a = letrero(5.4, 1.5, (c, W, H) => {
			c.fillStyle = '#C2385A';
			redondo(c, 0, 0, W, H, 18);
			c.fill();
			c.strokeStyle = ORO;
			c.lineWidth = 10;
			redondo(c, 22, 22, W - 44, H - 44, 12);
			c.stroke();
			for (let i = 0; i < 9; i++) flor(c, W * (0.1 + i * 0.1), H * 0.55, 46, '#DC6A82');
		}, 130);
		const al = conMapa(a.geometry, a);
		al.rotation.x = -Math.PI / 2;
		al.position.set(0, 0.012, 0.25);
		raiz.add(al);
		const o = new Obra();
		o.caja(CREMA, 10, 0.16, 0.08, 0, 0.08, z + 0.04).caja(ORO, 10, 0.1, 0.14, 0, 4.62, z + 0.06).caja(CREMA, 10, 1.2, 0.1, 0, 5.3, z + 0.05);
		// ventana de medio punto
		for (const l of [-1, 1]) o.caja(CREMA, 0.1, 1.72, 0.16, V.x + l * (V.w / 2 + 0.05), 1.8, z + 0.05);
		o.caja(CREMA, V.w + 0.4, 0.1, 0.26, V.x, 0.99, z + 0.1);
		for (let i = 0; i < 16; i++) {
			const an = ((i + 0.5) / 16) * Math.PI;
			o.caja(CREMA, 0.13, 0.1, 0.16, V.x + Math.cos(an) * (V.w / 2 + 0.05), 2.64 + Math.sin(an) * (V.w / 2 + 0.05), z + 0.05, [0, 0, an + Math.PI / 2]);
		}
		o.caja(CREMA, 0.05, 2.1, 0.06, V.x, 2.08, z + 0.02).caja(CREMA, V.w, 0.05, 0.06, V.x, 1.82, z + 0.02).caja(CREMA, V.w, 0.05, 0.06, V.x, 2.62, z + 0.02);
		raiz.add(o.fin());
		// cielo que da vueltas: sol de un lado y luna del otro
		const ci = (color: [number, string][]) => {
			const m = cielo(color, 2.6, 3.4, z - 1.2, 2.2);
			m.position.x = V.x;
			raiz.add(m);
			return m.material as THREE.MeshBasicMaterial;
		};
		ci([[0, '#6FC4FF'], [0.6, '#BDE9FF'], [1, '#FFF1CF']]);
		this.cieloNoche = ci([[0, '#1B1C5E'], [0.7, '#4A46B8'], [1, '#8C6FD0']]);
		this.cieloNoche.transparent = true;
		const sol = new THREE.Mesh(new THREE.CircleGeometry(0.2, 30), bas('#FFD84A', {fog: false}));
		const lu = new THREE.Mesh(new THREE.CircleGeometry(0.19, 30), bas('#FFF6D2', {fog: false}));
		const cr = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), bas('#F2E0A4', {fog: false}));
		cr.position.set(0.06, 0.05, 0.01);
		lu.add(cr);
		sol.position.set(0, 0.75, 0);
		lu.position.set(0, -0.75, 0);
		sol.add(brillo('#FFE58A', 1.1, 0.7));
		this.astros.add(sol, lu);
		this.astros.position.set(V.x, 1.95, z - 1.1);
		raiz.add(this.astros);
		// ---- los demás cuadros, que miran todo
		const cuelga = (q: 'ganso' | 'gata' | 'dama' | 'frutero' | 'bigotes', x: number, y: number, k = 1) => {
			const r = new Retrato(q);
			r.g.position.set(x, y, z + 0.03);
			r.g.scale.setScalar(k);
			this.retratos.push(r);
			raiz.add(r.g);
		};
		cuelga('ganso', -1.05, 1.92);
		cuelga('dama', 1.02, 1.92);
		cuelga('gata', -0.56, 3.12, 1.05);
		cuelga('bigotes', 0.56, 3.12, 1.05);
		cuelga('frutero', -2.05, 1.9, 1.05);
		cuelga('dama', -1.75, 3.1, 1);
		cuelga('frutero', 1.72, 4.0, 0.95);
		// ---- lugar vacío
		const w = TABLA.w + 0.21;
		const h = TABLA.h + 0.21;
		const hg = this.hueco;
		hg.position.set(HUECO.x, HUECO.y, z + 0.012);
		hg.add(malla(geo(sCaja(w, h, 0.02)), PE.de('#8FD6AE'), 0), malla(geo(sElipse(w * 0.36, h * 0.38)), PE.de('#A5E3BF', 0.8), 0.5));
		const lados: P2[] = [[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]];
		for (let i = 0; i < 4; i++) {
			const n = i % 2 ? 6 : 8;
			for (let j = 0; j < n; j++) {
				const q = (u: number): P2 => [lerp(lados[i][0], lados[i + 1][0], u), lerp(lados[i][1], lados[i + 1][1], u)];
				this.rayitas.add(malla(trazo([q((j + 0.12) / n), q((j + 0.78) / n)], 0.03), PE.de('#FFFFFF'), 1));
			}
		}
		hg.add(this.rayitas);
		for (const l of [-1, 1]) for (const v of [-1, 1]) {
			const g = new THREE.Group();
			g.add(fig(sElipse(0.034, 0.034), '#8F98B0', 0, 0.013), malla(trazo(arco([0, -0.015], [0.0, -0.09], [0.055, -0.052], 8), 0.05), PE.de(TINTA), 0.6), malla(trazo(arco([0, -0.015], [0.0, -0.09], [0.055, -0.052], 8), 0.024), PE.de('#C9D3E6'), 1));
			g.position.set(l * (w / 2 - 0.13), v * (h / 2 - 0.14), 3 * 0.004);
			hg.add(g);
		}
		raiz.add(hg);
		const pl = placa('MONA LISA', 0.7, 0.16);
		pl.position.set(HUECO.x, 1.1, z + 0.06);
		raiz.add(pl);
		// ---- cordón de terciopelo
		const cu = this.cuerda;
		for (const x of [-0.72, 0.72]) {
			const q = new Obra();
			q.cil(ORO, 0.13, 0.13, 0.04, x, 0.02, 0, 18).cil(ORO, 0.028, 0.028, 0.72, x, 0.38, 0, 10).mas(bola(0.06, 2, 0, 1), ORO, [x, 0.78, 0]);
			cu.add(q.fin());
		}
		const so = arco([-0.72, 0.68], [0, 0.28], [0.72, 0.68], 18);
		cu.add(malla(trazo(so, 0.082), PE.de(TINTA), 0), malla(trazo(so, 0.05), PE.de('#E8505B'), 1));
		cu.position.set(0, 0, -0.98);
		raiz.add(cu);
		// banquito del guardia
		this.banqueta = banqueta(PE, 0.3, 0.56, '#7D52CC');
		this.banqueta.position.set(-1.12, 0, -0.42);
		raiz.add(this.banqueta);
		luces(raiz, '#FFFFFF', '#E3C79A', 2.15, '#FFF0D2', 1.65, [-2.4, 6.5, 7], [0, 0.9, -0.4], 5);
		this.cielo(0);
	}
	/** hora: 0 mediodía, 0.5 medianoche, 1 otra vez mediodía. Regresa qué tan de noche está */
	cielo(hora: number) {
		const noche = clamp(0.5 - 0.95 * Math.cos(hora * TAU));
		this.cieloNoche.opacity = noche;
		this.astros.rotation.z = -hora * TAU;
		return noche;
	}
	/** todos los retratos miran al mismo punto */
	miran(x: number, y: number, susto = 0, t = 0) {
		this.retratos.forEach((r, i) => {
			const f = (t * 0.31 + i * 0.37) % 1;
			r.poner((x - r.g.position.x) * 0.9, (y - r.g.position.y) * 0.9, susto, susto < 0.1 && f < 0.035 ? 1 : 0);
		});
	}
}

/* ================================================================ el estudio de fotos */
export const PEDESTAL = {x: -0.42, z: -0.5, y: 0.62};
export class EstudioFoto implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFC1D8', 30, 90);
	constructor() {
		const {raiz} = this;
		const p = pared(9, 6, (c, W, H) => {
			c.fillStyle = '#FF93BA';
			c.fillRect(0, 0, W, H);
			c.translate(W * 0.455, H * 0.72);
			for (let i = 0; i < 24; i++) {
				c.fillStyle = i % 2 ? '#FFA6C7' : '#FF93BA';
				c.beginPath();
				c.moveTo(0, 0);
				c.arc(0, 0, W, (i / 24) * TAU, ((i + 1) / 24) * TAU);
				c.closePath();
				c.fill();
			}
			c.fillStyle = '#FFD3E4';
			c.beginPath();
			c.arc(0, 0, W * 0.155, 0, TAU);
			c.fill();
			const r = azar(8);
			for (let i = 0; i < 34; i++) {
				c.fillStyle = ['#FFF3A8', '#FFFFFF', '#B9F0FF'][i % 3];
				c.save();
				c.translate((r() - 0.46) * W, (r() - 0.86) * H);
				c.rotate(r() * 3);
				c.fillRect(-7, -7, 14 + r() * 8, 14);
				c.restore();
			}
		}, 150);
		p.position.z = -1.4;
		raiz.add(p, piso(9, 12, (c, W, H) => {
			c.fillStyle = '#FF7FAC';
			c.fillRect(0, 0, W, H);
		}, -1.4, 40));
		const o = new Obra();
		// columna con cojín
		const {x, y, z} = PEDESTAL;
		o.cil(CREMA, 0.3, 0.3, 0.08, x, 0.04, z, 22).cil('#FFFFFF', 0.23, 0.21, y - 0.16, x, y / 2, z, 16).cil(CREMA, 0.27, 0.32, 0.09, x, y - 0.045, z, 22);
		for (let i = 0; i < 9; i++) {
			const a = Math.PI * (i / 8);
			o.caja('#E8DCC8', 0.018, y - 0.18, 0.018, x + Math.cos(a) * 0.222, y / 2, z + Math.sin(a) * 0.222);
		}
		// sombrillas de luz
		for (const l of [-1, 1]) o.cil(TINTA, 0.016, 0.016, 1.9, l * 1.5 - 0.1, 0.95, -0.95, 8);
		raiz.add(o.fin());
		for (const l of [-1, 1]) {
			const g = fig(sSuave([...arco([-0.4, 0], [0, 0.62], [0.4, 0], 12), [0.27, 0.05], [0.13, 0.0], [0, 0.05], [-0.13, 0.0], [-0.27, 0.05]], 60, 0.4), '#FFFFFF', 0, 0.024);
			for (const q of [-0.13, 0.13]) g.add(malla(trazo(arco([q, 0.02], [q * 0.9, 0.2], [0, 0.31], 8), 0.013), PE.de('#C9C4DC'), 1));
			g.position.set(l * 1.5 - 0.1, 1.86, -0.9);
			g.rotation.z = l * 0.55;
			raiz.add(g);
		}
		luces(raiz, '#FFFFFF', '#FFB3CF', 2.3, '#FFF6E0', 1.5, [-2, 6, 7], [0, 1, 0], 4);
	}
}

/* ================================================================ París, 1911 */
const fachada = (pisos: number, color: string, techo: string, semilla: number, ancho = 5): Dibujo => (c, W, H) => {
	const r = azar(semilla);
	c.fillStyle = color;
	c.fillRect(0, 0, W, H);
	const hT = H * 0.17;
	c.fillStyle = techo;
	c.fillRect(0, 0, W, hT);
	c.fillStyle = 'rgba(255,255,255,0.14)';
	for (let i = 0; i < 9; i++) c.fillRect(0, (i * hT) / 9, W, 3);
	const u = W / ancho;
	for (let i = 0; i < ancho; i++) {
		c.fillStyle = TINTA;
		redondo(c, (i + 0.27) * u, hT * 0.24, u * 0.46, hT * 0.74, 14);
		c.fill();
		c.fillStyle = '#FFE9A8';
		redondo(c, (i + 0.33) * u, hT * 0.36, u * 0.34, hT * 0.56, 9);
		c.fill();
	}
	const hp = (H - hT) / pisos;
	for (let j = 0; j < pisos; j++) {
		const y = hT + j * hp;
		c.fillStyle = 'rgba(90,60,40,0.22)';
		c.fillRect(0, y, W, 7);
		if (j === pisos - 1) {
			// tienditas de abajo con toldo
			for (let i = 0; i < ancho; i += 2.5) {
				c.fillStyle = ['#C2385A', '#2F7FC4', '#2F9E57', '#E08A2B'][Math.floor(r() * 4)];
				c.fillRect((i + 0.15) * u, y + hp * 0.16, u * 2.1, hp * 0.84);
				c.fillStyle = '#FFF3C4';
				c.fillRect((i + 0.3) * u, y + hp * 0.42, u * 1.1, hp * 0.46);
				c.fillStyle = '#7A4A2B';
				c.fillRect((i + 1.55) * u, y + hp * 0.42, u * 0.55, hp * 0.58);
				for (let q = 0; q < 7; q++) {
					c.fillStyle = q % 2 ? '#FFFFFF' : '#E8505B';
					c.fillRect((i + 0.1 + q * 0.314) * u, y + hp * 0.14, u * 0.314 + 1, hp * 0.22);
				}
			}
			continue;
		}
		for (let i = 0; i < ancho; i++) {
			const x = (i + 0.24) * u;
			c.fillStyle = '#FFFFFF';
			c.fillRect(x - u * 0.05, y + hp * 0.14, u * 0.62, hp * 0.78);
			c.fillStyle = r() > 0.4 ? '#7FB3D8' : '#FFE08A';
			c.fillRect(x, y + hp * 0.2, u * 0.52, hp * 0.7);
			c.fillStyle = '#FFFFFF';
			c.fillRect(x + u * 0.245, y + hp * 0.2, u * 0.03, hp * 0.7);
			c.fillRect(x, y + hp * 0.46, u * 0.52, u * 0.03);
			c.strokeStyle = '#3A3560';
			c.lineWidth = 4;
			for (let q = 0; q <= 8; q++) {
				c.beginPath();
				c.moveTo(x - u * 0.06 + (q * u * 0.64) / 8, y + hp * 0.7);
				c.lineTo(x - u * 0.06 + (q * u * 0.64) / 8, y + hp * 0.93);
				c.stroke();
			}
			c.fillStyle = '#3A3560';
			c.fillRect(x - u * 0.08, y + hp * 0.68, u * 0.68, 7);
			c.fillRect(x - u * 0.08, y + hp * 0.92, u * 0.68, 7);
		}
	}
};
/** torre de fierro dibujada con sus cruces */
export function torre(alto: number, color = '#8E5FA8', luz = '#B583CC') {
	return letrero(alto * 0.52, alto, (c, W, H) => {
		const m = W / 2;
		const an = (y: number) => {
			const k = 1 - y / H;
			return W * (0.012 + 0.46 * Math.pow(1 - k, 2.5) + 0.045 * (1 - k));
		};
		c.strokeStyle = color;
		c.fillStyle = color;
		c.lineCap = 'round';
		// orillas
		for (const l of [-1, 1]) {
			c.beginPath();
			c.moveTo(m + l * an(H * 0.05), H * 0.05);
			for (let y = 0.05; y <= 1; y += 0.02) c.lineTo(m + l * an(H * y), H * y);
			for (let y = 1; y >= 0.05; y -= 0.02) c.lineTo(m + l * an(H * y) * (y > 0.52 ? 0.58 : 0.0), H * y);
			c.closePath();
			c.fill();
		}
		c.strokeStyle = luz;
		c.lineWidth = W * 0.008;
		for (let y = 0.12; y < 0.99; y += 0.034) {
			const y1 = Math.min(1, y + 0.034);
			for (const l of [-1, 1]) {
				const a = (v: number) => an(H * v) * (v > 0.52 ? 0.6 : 0.0);
				c.beginPath();
				c.moveTo(m + l * an(H * y) * 0.97, H * y);
				c.lineTo(m + l * a(y1), H * y1);
				c.moveTo(m + l * a(y), H * y);
				c.lineTo(m + l * an(H * y1) * 0.97, H * y1);
				c.stroke();
			}
		}
		c.fillStyle = color;
		// plataformas, arco y antena
		c.fillRect(m - an(H * 0.52) * 1.35, H * 0.5, an(H * 0.52) * 2.7, H * 0.022);
		c.fillRect(m - an(H * 0.76) * 1.14, H * 0.735, an(H * 0.76) * 2.28, H * 0.028);
		c.fillRect(m - W * 0.03, H * 0.045, W * 0.06, H * 0.02);
		c.fillRect(m - W * 0.006, 0, W * 0.012, H * 0.06);
		c.lineWidth = W * 0.03;
		c.strokeStyle = color;
		c.beginPath();
		c.ellipse(m, H * 0.965, an(H * 0.95) * 0.6, H * 0.18, 0, Math.PI, TAU);
		c.stroke();
	}, 130);
}
/** globo aerostático de rayas */
export function globoRayas(k = 1) {
	const g = new THREE.Group();
	const cs = ['#FF6B6B', '#FFF3D0', '#FFC93C', '#FFF3D0', '#4FB6C9'];
	g.add(malla(geo(sSuave([[0, 0.62], [-0.44, 0.44], [-0.54, 0.05], [-0.34, -0.34], [-0.12, -0.6], [0.12, -0.6], [0.34, -0.34], [0.54, 0.05], [0.44, 0.44]], 70, 0.5)), PE.de(TINTA), 0));
	for (let i = 0; i < 5; i++) {
		const f = (u: number): P2[] => Array.from({length: 13}, (_, j): P2 => {
			const v = j / 12;
			const an = v < 0.62 ? Math.sin(Math.acos(clamp(1 - v / 0.52, -1, 1))) : lerp(0.985, 0.2, (v - 0.62) / 0.38);
			return [(u * 2 - 1) * 0.51 * an, 0.59 - v * 1.17];
		});
		g.add(malla(geo(sPuntos([...f(i / 5), ...f((i + 1) / 5).reverse()])), PE.de(cs[i]), 1));
	}
	for (const l of [-1, 1]) g.add(malla(trazo([[l * 0.12, -0.58], [l * 0.08, -0.84]], 0.016), PE.de(TINTA), 0));
	g.add(fig(sCaja(0.2, 0.16, 0.03, 0, -0.92), '#B8703F', 1, 0.022));
	g.scale.setScalar(k);
	return g;
}
export class Paris implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFD9C2', 14, 60);
	globo: THREE.Group;
	/** la flecha «MUSEO» que cuelga del farol */
	letrero = new THREE.Group();
	private nubes: {n: THREE.Group; x: number}[] = [];
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#7FC0FF'], [0.45, '#BFE3FF'], [0.72, '#FFE3C9'], [1, '#FFC9A8']], 60, 34, -26, 9));
		const to = torre(10.4);
		to.position.set(0.35, 5.0, -15);
		(to.material as THREE.MeshBasicMaterial).fog = false;
		raiz.add(to);
		// fila de casas al fondo y a los lados
		const casa = (w: number, h: number, d: Dibujo, x: number, z: number, ry = 0) => {
			const m = letrero(w, h, d, 120);
			const q = conMapa(m.geometry, m);
			q.position.set(x, h / 2, z);
			q.rotation.y = ry;
			raiz.add(q);
		};
		casa(6.4, 4.6, fachada(4, '#F6DDB4', '#6F7FB8', 5), -6.0, -9);
		casa(6.4, 5.2, fachada(4, '#FBE9CC', '#7E8FC8', 7), 6.6, -9.4);
		casa(9, 6.2, fachada(4, '#F9E0C0', '#6474B4', 9, 6), -3.35, -2.6, Math.PI / 2 - 0.32);
		casa(9, 6.4, fachada(4, '#F3D3A8', '#7484C0', 13, 6), 3.55, -2.9, -Math.PI / 2 + 0.32);
		// calle de piedra y banquetas
		raiz.add(piso(16, 26, (c, W, H) => {
			c.fillStyle = '#C9B6C6';
			c.fillRect(0, 0, W, H);
			const r = azar(3);
			for (let j = 0; j < 90; j++)
				for (let i = 0; i < 50; i++) {
					c.fillStyle = ['#D6C5D3', '#CDBACB', '#DFCFDB', '#C2AEC0'][Math.floor(r() * 4)];
					redondo(c, ((i + (j % 2) * 0.5) * W) / 50 + 1.5, (j * H) / 90 + 1.5, W / 50 - 3, H / 90 - 3, 5);
					c.fill();
				}
		}, -4, 60));
		const o = new Obra();
		for (const l of [-1, 1]) {
			o.caja('#E9DDD0', 1.5, 0.12, 16, l * 2.75, 0.06, -4.5).caja('#BFAFA6', 0.1, 0.13, 16, l * 2.0, 0.065, -4.5);
			for (const z of [-0.9, -5.2]) {
				const x = l * 1.86;
				o.cil('#3A3560', 0.13, 0.09, 0.3, x, 0.2, z, 12).cil('#3A3560', 0.045, 0.036, 2.5, x, 1.5, z, 10).cil('#3A3560', 0.09, 0.09, 0.05, x, 2.72, z, 12).cil('#FFE9A8', 0.09, 0.15, 0.32, x, 2.92, z, 8).cil('#3A3560', 0.19, 0.03, 0.14, x, 3.14, z, 8).mas(bola(0.05, 1, 0, 1), ORO, [x, 3.25, z]);
			}
		}
		raiz.add(o.fin());
		// letrero de la calle: por aquí se va al museo
		const l = letrero(1.02, 0.34, (c, W, H) => {
			c.fillStyle = TINTA;
			c.beginPath();
			c.moveTo(0, 0);
			c.lineTo(W * 0.84, 0);
			c.lineTo(W, H / 2);
			c.lineTo(W * 0.84, H);
			c.lineTo(0, H);
			c.fill();
			c.fillStyle = '#2F6FD0';
			c.beginPath();
			c.moveTo(9, 9);
			c.lineTo(W * 0.825, 9);
			c.lineTo(W - 14, H / 2);
			c.lineTo(W * 0.825, H - 9);
			c.lineTo(9, H - 9);
			c.fill();
			letra(c, 'MUSEO', W * 0.44, H * 0.55, H * 0.56, '#FFFFFF');
		}, 420);
		l.position.set(0, -0.3, 0.02);
		this.letrero.add(l);
		for (const x of [-0.34, 0.24]) this.letrero.add(malla(trazo([[x, 0], [x, -0.16]], 0.022), PE.de('#3A3560'), 1));
		this.letrero.position.set(0.98, 2.24, -0.72);
		raiz.add(this.letrero, fig(sCaja(1.5, 0.05, 0.02, 1.32, 2.25), '#3A3560', 0, 0.012));
		this.globo = globoRayas(1.5);
		this.globo.position.set(-2.7, 7.0, -13);
		raiz.add(this.globo);
		for (const [x, y, s] of [[-5.5, 9.2, 1.5], [4.4, 10.4, 1.7], [0.6, 11.6, 1.1]]) {
			const n = nube(PE, [[0, 0, 0.5], [0.55, 0.05, 0.38], [-0.55, 0.02, 0.36], [0.1, 0.3, 0.38]], '#FFFFFF', 0, 0.0);
			n.position.set(x, y, -22);
			n.scale.setScalar(s);
			this.nubes.push({n, x});
			raiz.add(n);
		}
		luces(raiz, '#FFFFFF', '#E9C3B4', 2.1, '#FFE6BE', 1.7, [-3, 7, 6], [0, 0.8, -0.6], 5);
	}
	poner(t: number) {
		this.globo.position.y = 7.0 + 0.16 * Math.sin(t * 1.1);
		this.globo.position.x = -2.9 + 0.22 * ((t * 0.4) % 6);
		this.nubes.forEach(({n, x}, i) => (n.position.x = x + 0.12 * (1 + 0.4 * i) * (t - 5)));
	}
}

/* ================================================================ la escalera de servicio y la puerta trabada */
export const PUERTA = {x: 3.6, z: -1.3, w: 1.08, h: 2.24};
/** escalones: dónde queda recargado el vidrio */
export const ESCALON = {x: -0.05, y: 0.36, z: -0.62};
export class Servicio implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#C9D8F2', 30, 90);
	private hoja = new THREE.Group();
	private afuera = brillo('#FFF6C8', 3.4, 0.9);
	/** el letrero de arriba de la puerta (se quita cuando ahí va la ficha de la pista) */
	salida = new THREE.Group();
	constructor() {
		const {raiz} = this;
		const {x, z, w, h} = PUERTA;
		const p = pared(11, 5.6, (c, W, H) => {
			c.fillStyle = '#A9BEE8';
			c.fillRect(0, 0, W, H);
			const k = W / 11;
			const r = azar(6);
			for (let j = 0; j * 0.36 < 5.6; j++)
				for (let i = -1; i * 0.74 < 11; i++) {
					c.fillStyle = ['#B4C7EE', '#ABBFE9', '#BDCFF3'][Math.floor(r() * 3)];
					redondo(c, (i * 0.74 + (j % 2 ? 0.37 : 0)) * k + 2, H - (j + 1) * 0.36 * k + 2, 0.74 * k - 4, 0.36 * k - 4, 6);
					c.fill();
				}
			c.fillStyle = '#6E86C8';
			c.fillRect(0, H - 0.16 * k, W, 0.16 * k);
		}, 150, [cuadro(x - 1.9 - w / 2, 0, x - 1.9 + w / 2, h)]);
		p.position.set(1.9, 0, z);
		raiz.add(p);
		const pi = piso(11, 12, (c, W, H) => {
			const r = azar(12);
			c.fillStyle = '#8294C6';
			c.fillRect(0, 0, W, H);
			const q = 0.66 * 90;
			for (let j = 0; j * q < H; j++)
				for (let i = 0; i * q < W; i++) {
					c.fillStyle = ['#97A8D8', '#90A1D2', '#A0B1DF'][Math.floor(r() * 3)];
					redondo(c, i * q + 2, j * q + 2, q - 4, q - 4, 6);
					c.fill();
				}
		}, z, 90);
		pi.position.x = 1.9;
		raiz.add(pi);
		const o = new Obra();
		// escalones que suben hacia la izquierda
		for (let i = 0; i < 9; i++) o.caja(i % 2 ? '#D9E2F6' : '#CBD6F0', 0.42, 0.18 * (i + 1), 1.12, 0.32 - i * 0.42, 0.09 * (i + 1), -0.74).caja('#F2F6FF', 0.44, 0.03, 1.16, 0.32 - i * 0.42, 0.18 * (i + 1) - 0.012, -0.74);
		// barandal de fierro al fondo
		for (let i = 0; i < 9; i++) o.cil('#3A3560', 0.016, 0.016, 0.86, 0.32 - i * 0.42, 0.18 * (i + 1) + 0.42, -1.18, 6);
		o.caja('#C98A4B', 4.05, 0.07, 0.09, -1.36, 1.83 - 0.0, -1.18, [0, 0, -Math.atan2(0.18, 0.42)]);
		// marco de la puerta y lo de afuera
		o.caja('#5B73B8', 0.14, h + 0.12, 0.18, x - w / 2 - 0.07, h / 2, z + 0.04).caja('#5B73B8', 0.14, h + 0.12, 0.18, x + w / 2 + 0.07, h / 2, z + 0.04).caja('#5B73B8', w + 0.42, 0.16, 0.2, x, h + 0.08, z + 0.04);
		o.caja('#BFE9FF', 3.4, 3.4, 0.05, x, 1.7, z - 2.2).caja('#8FDDA0', 3.4, 0.5, 0.05, x, 0.25, z - 2.1).caja('#FFE9C9', 2.4, 0.02, 2, x, -0.004, z - 1);
		raiz.add(o.fin());
		const le = placa('SALIDA', 0.8, 0.22, '#3FAE6B', '#FFFFFF', 420);
		le.position.set(x, h + 0.38, z + 0.06);
		this.salida.add(le);
		raiz.add(this.salida);
		const ls = placa('SERVICIO', 0.62, 0.19, '#FFF3D0', '#2B3F86', 420);
		ls.position.set(0.52, 2.2, z + 0.05);
		raiz.add(ls);
		this.afuera.position.set(x, 1.2, z - 0.4);
		raiz.add(this.afuera);
		// ventanita alta con rayo de luz
		const v = letrero(0.86, 0.62, (c, W, H) => {
			c.fillStyle = '#4F66A8';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#FFF3BF';
			for (const a of [0, 1]) for (const b of [0, 1]) c.fillRect(12 + a * (W / 2 - 4), 12 + b * (H / 2 - 4), W / 2 - 20, H / 2 - 20);
		}, 240);
		v.position.set(-0.55, 3.05, z + 0.02);
		raiz.add(v);
		const ra = haz(0.3, 0.8, 3.1, '#FFF2B8', 0.01);
		ra.position.set(-0.2, 1.75, z + 0.35);
		ra.rotation.z = 0.24;
		ra.scale.z = 0.25;
		raiz.add(ra);
		// hoja de madera sin perilla
		const q = new Obra();
		q.caja('#C98A4B', w, h, 0.08, w / 2, h / 2, 0);
		for (let i = 1; i < 5; i++) q.caja('#A9683C', 0.014, h - 0.04, 0.085, (i * w) / 5, h / 2, 0);
		for (const y of [0.42, 1.12, 1.86]) q.caja('#4F5B8E', w - 0.02, 0.12, 0.1, w / 2, y, 0);
		q.caja('#E9B949', 0.15, 0.3, 0.11, w - 0.15, 1.12, 0).cil(NEGRO, 0.036, 0.036, 0.03, w - 0.15, 1.16, 0.05, 14, [Math.PI / 2, 0, 0]);
		this.hoja.add(q.fin());
		this.hoja.position.set(x - w / 2, 0, z + 0.02);
		raiz.add(this.hoja);
		luces(raiz, '#F6F8FF', '#8FA0D6', 2.15, '#FFF0CF', 1.7, [-1.5, 6.5, 7], [1.4, 0.8, -0.5], 5);
	}
	/** abre: 0 trabada a 1 abierta; tiembla cuando la jalan */
	poner(abre: number, tiembla = 0) {
		this.hoja.rotation.y = 1.75 * abre + tiembla;
		this.afuera.visible = abre > 0.03;
		(this.afuera.material as THREE.MeshBasicMaterial).opacity = 0.85 * clamp(abre * 1.4);
	}
}
const NEGRO = '#2A2438';

/* ================================================================ el taller de Picasso */
export class Taller implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFE2A8', 30, 90);
	private telon: THREE.Group[] = [];
	foco: THREE.Mesh;
	/** lámpara del interrogatorio: baja del techo */
	lampara = new THREE.Group();
	private cono: THREE.Mesh;
	constructor() {
		const {raiz} = this;
		const z = -1.5;
		const p = pared(9, 6, (c, W, H) => {
			c.fillStyle = '#F7CE7C';
			c.fillRect(0, 0, W, H);
			const r = azar(21);
			const cs = ['#FF8FA8', '#8FD8E8', '#9BE0A6', '#FFFFFF', '#C9A8F0', '#FFB347'];
			for (let i = 0; i < 26; i++) {
				const x = r() * W;
				const y = r() * H;
				const s = 10 + r() * 32;
				c.fillStyle = cs[i % 6];
				c.beginPath();
				for (let a = 0; a <= 18; a++) {
					const q = s * (0.75 + 0.45 * r());
					c.lineTo(x + Math.cos((a / 18) * TAU) * q, y + Math.sin((a / 18) * TAU) * q);
				}
				c.fill();
				c.fillRect(x - 3, y, 7, s * (1 + r() * 2));
			}
			const k = W / 9;
			c.fillStyle = '#B8703F';
			c.fillRect(0, H - 0.2 * k, W, 0.2 * k);
		}, 150, [cuadro(-0.4, 1.7, 1.5, 3.9)]);
		p.position.z = z;
		raiz.add(p, piso(9, 12, duela(['#C98652', '#BF7B48', '#D3925E'], '#9A5C34', 100), z, 100));
		const o = new Obra();
		// ventanal de techos
		o.caja('#7A4A2B', 2.06, 0.09, 0.12, 0.55, 1.68, z + 0.03).caja('#7A4A2B', 2.06, 0.09, 0.12, 0.55, 3.94, z + 0.03);
		for (let i = 0; i < 5; i++) o.caja('#7A4A2B', i % 4 ? 0.045 : 0.09, 2.3, 0.1, -0.42 + i * 0.485, 2.8, z + 0.03);
		for (const y of [2.42, 3.18]) o.caja('#7A4A2B', 1.98, 0.045, 0.08, 0.55, y, z + 0.03);
		raiz.add(o.fin());
		const ci = cielo([[0, '#7CC8FF'], [1, '#FFE6C4']], 5, 4, z - 2.4, 2.9);
		ci.position.x = 0.55;
		raiz.add(ci);
		const te = letrero(3.6, 1.2, (c, W, H) => {
			c.fillStyle = '#8B7BC8';
			for (const [x, y, w] of [[0, 0.5, 0.24], [0.2, 0.34, 0.2], [0.38, 0.56, 0.22], [0.58, 0.4, 0.2], [0.76, 0.52, 0.26]]) {
				c.fillRect(x * W, y * H, w * W, H);
				c.fillRect((x + w * 0.62) * W, (y - 0.16) * H, w * 0.13 * W, H * 0.3);
				c.beginPath();
				c.moveTo(x * W, y * H);
				c.lineTo((x + w / 2) * W, (y - 0.16) * H);
				c.lineTo((x + w) * W, y * H);
				c.fill();
			}
		}, 130);
		te.position.set(0.55, 2.02, z - 1.6);
		raiz.add(te);
		// lienzos recargados con formas alegres
		const lienzo = (x: number, y: number, w: number, h: number, r: number, i: number) => {
			const g = new THREE.Group();
			const m = letrero(w, h, (c, W, H) => {
				const cs = [['#FF8FA8', '#FFD26B', '#4F9DF0', '#FFFFFF'], ['#9BE0A6', '#FF8A5B', '#7D52CC', '#FFF3D6'], ['#8FD8E8', '#E8505B', '#FFC93C', '#2B4C86']][i % 3];
				c.fillStyle = cs[3];
				c.fillRect(0, 0, W, H);
				const q = azar(40 + i);
				for (let n = 0; n < 9; n++) {
					c.fillStyle = cs[n % 3];
					c.beginPath();
					const cx = q() * W;
					const cy = q() * H;
					for (let a = 0; a < 4; a++) c.lineTo(cx + (q() - 0.5) * W * 0.8, cy + (q() - 0.5) * H * 0.7);
					c.closePath();
					c.fill();
					c.strokeStyle = TINTA;
					c.lineWidth = 6;
					c.lineJoin = 'round';
					c.stroke();
				}
				c.lineWidth = 14;
				c.strokeRect(5, 5, W - 10, H - 10);
			}, 260);
			g.add(m);
			g.position.set(x, y, z + 0.16);
			g.rotation.z = r;
			raiz.add(g);
		};
		lienzo(-1.32, 0.62, 0.86, 1.08, 0.06, 0);
		lienzo(-1.02, 2.62, 0.66, 0.84, -0.03, 1);
		lienzo(1.98, 0.6, 0.8, 1.0, -0.07, 2);
		lienzo(-1.98, 2.7, 0.7, 0.7, 0.05, 2);
		// botes con pinceles
		for (const [x, c] of [[0.62, '#4F9DF0'], [0.86, '#E8505B'], [1.08, '#4CC38A']] as [number, string][]) {
			const g = new THREE.Group();
			for (const q of [-0.05, 0.02, 0.07]) g.add(linea(PE, [[q * 0.5, 0.14], [q * 1.6, 0.4]], 0.02, '#E9B949', -1, 0.014), malla(geo(sElipse(0.022, 0.04, q * 1.75, 0.43)), PE.de(q > 0.05 ? '#FF8FA8' : '#FFFFFF'), -0.4));
			g.add(fig(sCaja(0.17, 0.19, 0.02, 0, 0.095), '#D9E2F6', 0, 0.02), malla(geo(sPuntos([[-0.085, 0.19], [0.085, 0.19], [0.085, 0.13], [0.03, 0.09], [-0.02, 0.14], [-0.085, 0.11]])), PE.de(c), 1));
			g.position.set(x, 0, z + 0.3);
			raiz.add(g);
		}
		// ---- telón de estrella que se abre
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			const x0 = l * -0.12;
			const x1 = l * 2.6;
			g.add(fig(sSuave([[x0, 4.7], [x1, 4.7], [x1, 0.02], [x0 + l * 0.0, 0.02]], 60, 0.05), '#C2385A', 0, 0.026, true));
			for (let i = 0; i < 8; i++) {
				const x = x0 + l * (0.18 + i * 0.32);
				g.add(malla(geo(sPuntos([[x, 4.68], [x + l * 0.11, 4.68], [x + l * 0.13, 0.05], [x - l * 0.02, 0.05]])), PE.de(i % 2 ? '#A62C4C' : '#D9486C'), 1));
			}
			g.add(malla(trazo([[x0, 0.16], [x1, 0.16]], 0.07), PE.de(DORADO), 2));
			g.position.z = 0.95;
			this.telon.push(g);
			raiz.add(g);
		}
		this.foco = haz(0.22, 0.95, 4.2, '#FFF2B8', 0.16);
		this.foco.position.set(0, 2.1, -0.35);
		this.foco.scale.z = 0.2;
		raiz.add(this.foco);
		// ---- lámpara
		const la = this.lampara;
		la.add(malla(trazo([[0, 0.2], [0, 3]], 0.03), PE.de(TINTA), -1), fig(sPuntos([[-0.06, 0.24], [0.06, 0.24], [0.3, 0.0], [-0.3, 0.0]]), '#3FAE6B', 1, 0.024), fig(sElipse(0.075, 0.055, 0, -0.03), '#FFF3BF', 0, 0.018));
		this.cono = haz(0.2, 0.85, 2.1, '#FFF2B8', 0.18);
		this.cono.position.set(0, -1.1, -0.12);
		this.cono.scale.z = 0.2;
		la.add(this.cono);
		raiz.add(la);
		luces(raiz, '#FFFFFF', '#E9B98A', 2.15, '#FFF0D2', 1.65, [-2.4, 6.5, 7], [0, 0.9, -0.4], 4);
		this.poner(1, 0);
	}
	/** telón abierto (0 a 1) y lámpara del interrogatorio abajo (0 a 1) */
	poner(abre: number, lampara: number, mece = 0) {
		this.telon.forEach((g, i) => {
			g.position.x = (i ? 1 : -1) * 2.7 * abre;
			g.scale.x = 1 - 0.35 * abre;
			g.visible = abre < 0.99;
		});
		this.foco.visible = abre < 0.99 && lampara < 0.02;
		this.lampara.visible = lampara > 0.01;
		this.lampara.position.set(0, lerp(5.2, 2.42, lampara), 0.1);
		this.lampara.rotation.z = mece;
	}
}

/* ================================================================ el tren a Italia */
/** vagón visto de lado; las ventanas son huecos de verdad. Origen al centro de las vías */
export const VAGON = {alto: 2.0, ventanas: [-1.32, 0, 1.32], y: 1.42, w: 0.92, h: 0.86};
export class Italia implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFE9C4', 40, 120);
	private capas: {g: THREE.Group; v: number}[] = [];
	vagon = new THREE.Group();
	private ruedas: THREE.Group[] = [];
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#6FC4FF'], [0.6, '#CDEEFF'], [1, '#FFF1CF']], 60, 34, -24, 8));
		const sol = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), bas('#FFE27A', {fog: false}));
		sol.position.set(3.0, 11.2, -23);
		sol.add(brillo('#FFE9A0', 4.6, 0.3));
		raiz.add(sol);
		const loma = (z: number, v: number, color: string, alto: number, n: number, semilla: number, y0: number) => {
			const g = new THREE.Group();
			const r = azar(semilla);
			const L = 34;
			const ps: P2[] = [[-L, -9]];
			const hs = Array.from({length: n + 1}, () => alto * (0.55 + 0.6 * r()));
			for (let i = 0; i <= n; i++) ps.push([lerp(-L, L, i / n), hs[i]]);
			ps.push([L, -9]);
			g.add(malla(geo(sSuave(ps, 260, 0.4)), PE.de(color), 0));
			// cipreses y casitas
			for (let i = 0; i < n * 2.4; i++) {
				const x = lerp(-L * 0.8, L * 0.8, r());
				const f = ((x + L) / (2 * L)) * n;
				const j = Math.floor(f);
				const y = lerp(hs[j], hs[Math.min(n, j + 1)], f - j) - 0.12;
				if (r() < 0.78) for (let q = 0; q < 3; q++) {
					const h = 0.95 + r() * 0.55;
					const cx = x + q * 0.42;
					g.add(fig(sSuave([[cx - 0.13, y - 0.12], [cx - 0.16, y + h * 0.4], [cx, y + h], [cx + 0.16, y + h * 0.4], [cx + 0.13, y - 0.12]], 24, 0.45), '#2F8A5B', 1, 0.022));
				}
				else {
					g.add(fig(sCaja(0.8, 0.5, 0.01, x, y + 0.22), '#FFE0B8', 1, 0.022), fig(sPuntos([[x - 0.48, y + 0.46], [x + 0.48, y + 0.46], [x, y + 0.76]]), '#E8704A', 1.4, 0.022));
					for (const q of [-0.2, 0.2]) g.add(malla(geo(sCaja(0.13, 0.17, 0.01, x + q, y + 0.24)), PE.de('#7A4A2B'), 2));
				}
			}
			g.position.set(0, y0, z);
			this.capas.push({g, v});
			raiz.add(g);
		};
		loma(-18, 0.16, '#A6D88C', 3.2, 9, 4, 4.6);
		loma(-12, 0.34, '#8BCB74', 1.7, 9, 9, 3.7);
		loma(-7.5, 0.7, '#74BC62', 0.8, 10, 14, 3.0);
		// campo y vías
		const pa = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), bas('#93D67A', {fog: false}));
		pa.rotation.x = -Math.PI / 2;
		pa.position.set(0, -0.02, -1.2);
		raiz.add(pa);
		const via = new THREE.Group();
		const ov = new Obra();
		for (let i = -30; i <= 30; i++) ov.caja('#8E5F3C', 0.22, 0.05, 1.5, i * 0.52, 0.02, 0.1);
		via.add(ov.fin(false));
		this.capas.push({g: via, v: 5});
		raiz.add(via);
		const or = new Obra();
		for (const z of [-0.35, 0.62]) or.caja('#7E86A8', 60, 0.07, 0.06, 0, 0.08, z);
		raiz.add(or.fin(false));
		// ---- vagón
		const va = this.vagon;
		const {alto, ventanas, y, w, h} = VAGON;
		const L = 4.7;
		const lado = sCaja(L, alto, 0.09, 0, 0.42 + alto / 2);
		const borde = sCaja(L + 0.05, alto + 0.05, 0.11, 0, 0.42 + alto / 2);
		const agujero = (x: number, e: number) => new THREE.Path([[x - w / 2 + e, y - h / 2 + e], [x - w / 2 + e, y + h / 2 - e], [x + w / 2 - e, y + h / 2 - e], [x + w / 2 - e, y - h / 2 + e]].map(([a, b]) => new THREE.Vector2(a, b)));
		for (const x of ventanas) {
			lado.holes.push(agujero(x, 0));
			borde.holes.push(agujero(x, 0.026));
		}
		va.add(malla(geo(borde), PE.de(TINTA), 0), malla(geo(lado), PE.de('#D9486C'), 0.6));
		const franja = sCaja(L, 0.36, 0.02, 0, 0.66);
		va.add(malla(geo(franja), PE.de('#A62C4C'), 1), malla(trazo([[-L / 2, 0.85], [L / 2, 0.85]], 0.03), PE.de(DORADO), 1.4), malla(trazo([[-L / 2, 2.1], [L / 2, 2.1]], 0.03), PE.de(DORADO), 1.4));
		for (const x of ventanas) va.add(malla(trazo([[x - w / 2 - 0.02, y - h / 2 - 0.02], [x - w / 2 - 0.02, y + h / 2 + 0.02], [x + w / 2 + 0.02, y + h / 2 + 0.02], [x + w / 2 + 0.02, y - h / 2 - 0.02], [x - w / 2 - 0.02, y - h / 2 - 0.02]], 0.045), PE.de('#FFE7A3'), 1.6));
		va.add(fig(sSuave([[-L / 2 - 0.1, 2.38], [-L / 2 + 0.2, 2.66], [L / 2 - 0.2, 2.66], [L / 2 + 0.1, 2.38]], 50, 0.14), '#5B73B8', 2, 0.026));
		const pl = placa('PARÍS → FLORENCIA', 1.9, 0.26, '#FFF3D0', '#A62C4C', 360);
		pl.position.set(0, 2.25, 0.02);
		va.add(pl);
		// adentro: respaldo y luz tibia
		const ad = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.1, alto - 0.1), bas('#FFD99A'));
		ad.position.set(0, 1.42, -0.62);
		va.add(ad);
		for (const x of ventanas) {
			const b = fig(sCaja(0.66, 0.6, 0.1, x, 1.02), '#4F9F9B', 0, 0.02);
			b.position.z = -0.55;
			va.add(b);
		}
		for (const x of [-1.7, -1.05, 1.05, 1.7]) {
			const g = new THREE.Group();
			g.add(fig(sElipse(0.25, 0.25), '#3A3560', 0, 0.022), malla(geo(sElipse(0.16, 0.16)), PE.de('#7E86A8'), 1), malla(geo(sElipse(0.05, 0.05)), PE.de(DORADO), 2));
			for (let i = 0; i < 3; i++) g.add(malla(trazo([[Math.cos((i / 3) * Math.PI) * 0.16, Math.sin((i / 3) * Math.PI) * 0.16], [-Math.cos((i / 3) * Math.PI) * 0.16, -Math.sin((i / 3) * Math.PI) * 0.16]], 0.03), PE.de('#3A3560'), 1.4));
			g.position.set(x, 0.3, 0.06);
			this.ruedas.push(g);
			va.add(g);
		}
		va.position.z = 0.35;
		raiz.add(va);
		luces(raiz, '#FFFFFF', '#C9E3A8', 2.2, '#FFF0D2', 1.5, [-3, 7, 6], [0, 0.8, 0], 5);
	}
	/** el tren no se mueve: el campo pasa corriendo */
	poner(t: number, vel = 1) {
		for (const {g, v} of this.capas) {
			const paso = v === 5 ? 0.52 : 34;
			g.position.x = v === 5 ? -((t * v * vel) % paso) : -t * v * vel * 1.4 + 3;
		}
		this.vagon.position.y = 0.012 * Math.sin(t * 21) + 0.01 * Math.sin(t * 13);
		this.ruedas.forEach((r) => (r.rotation.z = -t * 14 * vel));
	}
}

/* ================================================================ el hotel de Florencia */
export class Hotel implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFD9C0', 30, 90);
	constructor() {
		const {raiz} = this;
		const z = -1.4;
		const p = pared(9, 5.8, (c, W, H) => {
			const k = W / 9;
			for (let i = 0; i * 0.3 < 9; i++) {
				c.fillStyle = i % 2 ? '#F5A06E' : '#F8AE80';
				c.fillRect(i * 0.3 * k, 0, 0.3 * k + 1, H);
			}
			c.fillStyle = '#FFE9CF';
			c.fillRect(0, H - 0.72 * k, W, 0.72 * k);
			c.fillStyle = '#C96A3A';
			c.fillRect(0, H - 0.78 * k, W, 0.07 * k);
			c.fillRect(0, H - 0.14 * k, W, 0.14 * k);
		}, 160, [cuadro(-0.62, 1.2, 0.62, 2.95)]);
		p.position.z = z;
		raiz.add(p, piso(9, 12, (c, W, H) => {
			const q = 0.5 * 100;
			for (let j = 0; j * q < H; j++)
				for (let i = 0; i * q < W; i++) {
					c.fillStyle = (i + j) % 2 ? '#E98A5E' : '#F0A070';
					c.fillRect(i * q, j * q, q + 1, q + 1);
					c.strokeStyle = '#C96A3A';
					c.lineWidth = 2;
					c.strokeRect(i * q, j * q, q, q);
				}
		}, z, 100));
		// vista de la cúpula
		const vi = letrero(2.6, 2.6, (c, W, H) => {
			const g = c.createLinearGradient(0, 0, 0, H);
			g.addColorStop(0, '#6FC4FF');
			g.addColorStop(1, '#FFF1CF');
			c.fillStyle = g;
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#9ED48A';
			c.beginPath();
			c.ellipse(W * 0.2, H * 0.72, W * 0.5, H * 0.16, 0, 0, TAU);
			c.ellipse(W * 0.85, H * 0.74, W * 0.45, H * 0.15, 0, 0, TAU);
			c.fill();
			c.strokeStyle = TINTA;
			c.lineWidth = 6;
			c.lineJoin = 'round';
			const f = (color: string) => {
				c.fillStyle = color;
				c.fill();
				c.stroke();
			};
			c.beginPath();
			c.rect(W * 0.36, H * 0.52, W * 0.34, H * 0.3);
			f('#FFF6E6');
			c.beginPath();
			c.moveTo(W * 0.35, H * 0.53);
			c.bezierCurveTo(W * 0.37, H * 0.36, W * 0.47, H * 0.3, W * 0.53, H * 0.285);
			c.bezierCurveTo(W * 0.59, H * 0.3, W * 0.69, H * 0.36, W * 0.71, H * 0.53);
			c.closePath();
			f('#E8704A');
			c.strokeStyle = '#FFF6E6';
			c.lineWidth = 5;
			for (const q of [-0.09, 0, 0.09]) {
				c.beginPath();
				c.moveTo(W * (0.53 + q * 1.15), H * 0.525);
				c.quadraticCurveTo(W * (0.53 + q), H * 0.38, W * 0.53, H * 0.295);
				c.stroke();
			}
			c.strokeStyle = TINTA;
			c.lineWidth = 6;
			c.beginPath();
			c.rect(W * 0.505, H * 0.225, W * 0.05, H * 0.065);
			f('#FFF6E6');
			c.beginPath();
			c.rect(W * 0.24, H * 0.36, W * 0.09, H * 0.46);
			f('#FFE0C0');
			c.beginPath();
			c.moveTo(W * 0.23, H * 0.36);
			c.lineTo(W * 0.285, H * 0.27);
			c.lineTo(W * 0.34, H * 0.36);
			c.closePath();
			f('#E8704A');
			for (let i = 0; i < 9; i++) {
				const x = (i / 8) * W * 1.1 - W * 0.05;
				const h = H * (0.13 + 0.05 * Math.sin(i * 2.1));
				c.beginPath();
				c.rect(x - W * 0.07, H * 0.94 - h, W * 0.14, h + H * 0.1);
				f(i % 2 ? '#FFD9A8' : '#FFC98F');
				c.beginPath();
				c.moveTo(x - W * 0.085, H * 0.94 - h);
				c.lineTo(x, H * 0.88 - h);
				c.lineTo(x + W * 0.085, H * 0.94 - h);
				c.closePath();
				f('#D95F3C');
			}
		}, 220);
		(vi.material as THREE.MeshBasicMaterial).fog = false;
		vi.position.set(0, 2.2, z - 0.9);
		raiz.add(vi);
		const o = new Obra();
		for (const l of [-1, 1]) {
			o.caja('#FFFFFF', 0.1, 1.86, 0.14, l * 0.67, 2.08, z + 0.03);
			// contraventanas verdes
			o.caja('#3FAE8B', 0.5, 1.8, 0.06, l * 1.0, 2.08, z + 0.05);
			for (let i = 0; i < 9; i++) o.caja('#2F8A6E', 0.38, 0.07, 0.08, l * 1.0, 1.34 + i * 0.185, z + 0.055);
		}
		o.caja('#FFFFFF', 1.44, 0.1, 0.14, 0, 2.99, z + 0.03).caja('#FFFFFF', 1.5, 0.1, 0.26, 0, 1.15, z + 0.08).caja('#C96A3A', 0.9, 0.18, 0.2, 0, 1.28, z + 0.1);
		// cama de fierro
		const cx = 1.72;
		for (const x of [-0.56, 0.56]) o.cil(ORO, 0.035, 0.035, 1.3, cx + x, 0.65, z + 0.2, 10).mas(bola(0.06, 2, 0, 1), ORO, [cx + x, 1.34, z + 0.2]);
		for (const y of [0.72, 1.1]) o.caja(ORO, 1.12, 0.045, 0.045, cx, y, z + 0.2);
		for (let i = 1; i < 6; i++) o.cil(ORO, 0.016, 0.016, 0.4, cx - 0.56 + i * 0.187, 0.92, z + 0.2, 6);
		o.caja('#FFFFFF', 1.14, 0.3, 1.7, cx, 0.42, z + 1.0).caja('#4F9DF0', 1.2, 0.12, 1.2, cx, 0.58, z + 1.28).caja('#FFFFFF', 0.8, 0.14, 0.34, cx, 0.66, z + 0.42);
		raiz.add(o.fin());
		// maceta con flores en la ventana
		for (const [x, c] of [[-0.3, '#FF5D8F'], [-0.1, '#FFC93C'], [0.1, '#FF5D8F'], [0.3, '#FFFFFF']] as [number, string][]) {
			const g = new THREE.Group();
			g.add(linea(PE, [[0, 0], [0.01, 0.13]], 0.016, '#3FAE6B', -1, 0.012), fig(sElipse(0.06, 0.055, 0.01, 0.17), c, 0, 0.014), malla(geo(sElipse(0.02, 0.02, 0.01, 0.17)), PE.de('#FF9A2E'), 1));
			g.position.set(x, 1.36, z + 0.14);
			raiz.add(g);
		}
		const l = letrero(2.2, 0.42, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 24);
			c.fill();
			c.fillStyle = '#2F7F6A';
			redondo(c, 9, 9, W - 18, H - 18, 17);
			c.fill();
			letra(c, 'HOTEL · FLORENCIA', W / 2, H * 0.55, H * 0.42, '#FFE7A3');
		}, 330);
		l.position.set(0, 3.42, z + 0.05);
		raiz.add(l, arbotante(-1.62, 2.0, z + 0.03, 1.4));
		luces(raiz, '#FFFFFF', '#E9A98A', 2.15, '#FFE9C4', 1.7, [-2.4, 6.5, 7], [0, 0.9, -0.4], 4);
	}
}

/* ================================================================ la buhardilla */
export class Buhardilla implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#C9C0F0', 30, 90);
	constructor() {
		const {raiz} = this;
		const z = -1.5;
		const p = pared(9, 6, (c, W, H) => {
			const k = W / 9;
			for (let i = 0; i * 0.24 < 9; i++) {
				c.fillStyle = i % 2 ? '#8E7FD6' : '#9A8CE0';
				c.fillRect(i * 0.24 * k, 0, 0.24 * k + 1, H);
			}
			for (let j = 0; j < 12; j++) for (let i = 0; i < 19; i++) flor(c, (i * 0.48 + (j % 2) * 0.24) * k, j * 0.5 * k, 0.15 * k, '#B3A6EE');
			c.fillStyle = '#7A5AA8';
			c.fillRect(0, H - 0.2 * k, W, 0.2 * k);
		}, 150, [cuadro(-1.35, 2.0, -0.35, 3.1)]);
		p.position.z = z;
		raiz.add(p, piso(9, 12, duela(['#C08A6A', '#B67E5E', '#CB9676'], '#8E5A40', 100), z, 100));
		const ci = cielo([[0, '#27297C'], [0.7, '#5A56C8'], [1, '#C79AE8']], 4, 3.6, z - 1.6, 2.6);
		ci.position.x = -0.85;
		raiz.add(ci);
		const to = torre(1.5, '#3A3480', '#5A54A8');
		to.position.set(-0.72, 2.45, z - 1.2);
		(to.material as THREE.MeshBasicMaterial).fog = false;
		const lu = new THREE.Mesh(new THREE.CircleGeometry(0.17, 30), bas('#FFF6D2', {fog: false}));
		lu.position.set(-1.16, 3.0, z - 1.3);
		lu.add(brillo('#BFD0FF', 0.7, 0.3));
		raiz.add(to, lu);
		const o = new Obra();
		for (const x of [-1.38, -0.85, -0.32]) o.caja('#7A4A2B', x === -0.85 ? 0.04 : 0.08, 1.16, 0.1, x, 2.55, z + 0.03);
		for (const y of [1.98, 2.55, 3.12]) o.caja('#7A4A2B', 1.14, y === 2.55 ? 0.04 : 0.08, 0.1, -0.85, y, z + 0.03);
		// vigas del techo inclinado
		o.caja('#8E5F3C', 6.5, 0.2, 0.2, 0, 4.1, z + 0.12);
		for (const x of [-2.2, 0.35, 2.4]) o.caja('#8E5F3C', 0.18, 0.18, 3.4, x, 4.35, z + 1.4, [0.5, 0, 0]);
		// estufa y cama
		o.cil('#4A4568', 0.26, 0.24, 0.62, 1.62, 0.46, z + 0.42, 18).cil('#4A4568', 0.29, 0.29, 0.06, 1.62, 0.8, z + 0.42, 18).cil('#4A4568', 0.07, 0.07, 3.0, 1.62, 2.3, z + 0.3, 12).caja('#FFB02E', 0.2, 0.16, 0.05, 1.62, 0.46, z + 0.67);
		for (const x of [-0.16, 0.16]) o.cil('#4A4568', 0.02, 0.03, 0.18, 1.62 + x, 0.09, z + 0.5, 6);
		o.cil('#E8505B', 0.11, 0.09, 0.16, 1.62, 0.91, z + 0.44, 14);
		raiz.add(o.fin());
		const b = brillo('#FFB347', 1.3, 0.55);
		b.position.set(1.62, 0.5, z + 0.75);
		raiz.add(b);
		// tendedero con calcetines
		raiz.add((() => {
			const g = new THREE.Group();
			g.add(malla(trazo(arco([-0.2, 3.35], [0.9, 3.0], [2.2, 3.35], 16), 0.016), PE.de(TINTA), 0));
			const cal = (x: number, y: number, c: string) => {
				const f = fig(sSuave([[-0.07, 0], [-0.07, -0.26], [-0.05, -0.36], [0.1, -0.37], [0.12, -0.28], [0.055, -0.24], [0.055, 0]], 30, 0.35), c, 1, 0.018);
				f.position.set(x, y, 0.01);
				g.add(f);
			};
			cal(0.42, 3.17, '#FF8FA8');
			cal(0.68, 3.14, '#FF8FA8');
			cal(1.2, 3.15, '#FFD26B');
			g.position.z = z + 0.5;
			return g;
		})());
		luces(raiz, '#F6F0FF', '#A88AC8', 2.1, '#FFE6C4', 1.6, [2.4, 6, 7], [0, 0.9, -0.4], 4);
	}
}
