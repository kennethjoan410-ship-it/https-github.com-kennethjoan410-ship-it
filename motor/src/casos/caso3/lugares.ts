import * as THREE from 'three';
import {brillo, cielo, ladrillos, type Lugar, luces} from '../../banco/escenarios';
import {arco, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {haz, letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {fig, PE} from '../../carcel/lugares/comun';
import {bas, bola, Copias, lam, TAU, type V3} from '../../coco/base';
import {azar, clamp, lerp} from '../../util';
import {DORADO, linea, nube, vuelta} from '../elenco';
import {conMapa, cuadro, type Dibujo, duela, flor, pared, piso, tapiz} from '../lugares';
import {billetito, dibujaBillete} from './billete';
import {frasco, Imprenta, Registradora} from './utileria';

/* Los lugares del caso 3: la tienda, Nueva York en 1938, la ventana misteriosa, la oficina del Servicio Secreto,
   el terreno baldío con nieve, el departamento del último piso, el juzgado y la noche de estreno. */

const MADERA = '#C98A4B';
const cartel = (w: number, h: number, fondo: string, dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void, px = 330, r = 0.07) =>
	letrero(w, h, (c, W, H) => {
		const e = 0.028 * px;
		c.fillStyle = TINTA;
		redondo(c, 0, 0, W, H, r * px);
		c.fill();
		c.fillStyle = fondo;
		redondo(c, e, e, W - 2 * e, H - 2 * e, Math.max(2, r * px - e));
		c.fill();
		dibuja(c, W, H);
	}, px);
/** letrero que siempre cabe a lo ancho */
const cabe = (c: CanvasRenderingContext2D, s: string, x: number, y: number, alto: number, ancho: number, color: string) => {
	c.font = `900 ${alto}px InterDisplay`;
	const an = c.measureText(s).width;
	letra(c, s, x, y, alto * Math.min(1, ancho / an), color);
};

/* ================================================================ la tienda de la esquina */
export const MOSTRADOR = 0.66;
export class Tienda implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFF0D0', 30, 90);
	caja = new Registradora(PE);
	private frascos: THREE.Group[] = [];
	private lamparas: THREE.Group[] = [];
	/** el letrero de «Hoy no se fía» */
	fia: THREE.Object3D;
	/** pasa la caja al lado derecho y quita los frascos de dulces */
	cajaDerecha(x: number) {
		this.caja.g.position.x = x;
		for (const f of this.frascos) f.visible = false;
	}
	constructor() {
		const {raiz} = this;
		const z = -1.5;
		const p = pared(8, 5.4, (c, W, H) => {
			const k = W / 8;
			for (let i = 0; i * 0.32 < 8; i++) {
				c.fillStyle = i % 2 ? '#FFE3A0' : '#FFEDBE';
				c.fillRect(i * 0.32 * k, 0, 0.32 * k + 1, H);
			}
			c.fillStyle = '#4FB8AC';
			c.fillRect(0, H - 1.0 * k, W, 1.0 * k);
			c.fillStyle = '#3A9A90';
			for (let i = 0; i * 0.5 < 8; i++) {
				redondo(c, (i * 0.5 + 0.06) * k, H - 0.86 * k, 0.38 * k, 0.64 * k, 8);
				c.fill();
			}
			c.fillStyle = '#FFFDF4';
			c.fillRect(0, H - 1.06 * k, W, 0.08 * k);
		}, 150);
		p.position.z = z;
		raiz.add(p, piso(8, 12, (c, W, H) => {
			const q = 0.5 * 100;
			for (let j = 0; j * q < H; j++)
				for (let i = 0; i * q < W; i++) {
					c.fillStyle = (i + j) % 2 ? '#F7F0E2' : '#E8776A';
					c.fillRect(i * q, j * q, q + 1, q + 1);
				}
		}, z, 100));
		// repisas llenas de latas, cajas y botellas
		const o = new Obra();
		const r = azar(8);
		const cs = ['#E8505B', '#3F8FD0', '#4FC07A', '#F2A33A', '#8E6FD0', '#F6F0DC', '#2FA39A', '#FF8FB8'];
		for (const y of [1.3, 1.82, 2.34]) {
			o.caja('#B8763A', 4.6, 0.06, 0.34, 0, y, z + 0.18).caja('#8E5430', 4.6, 0.05, 0.03, 0, y - 0.03, z + 0.35);
			for (let x = -2.15; x < 2.2; ) {
				const c = cs[Math.floor(r() * cs.length)];
				const q = r();
				if (q < 0.45) {
					o.cil(c, 0.085, 0.085, 0.24, x, y + 0.15, z + 0.2, 14).cil('#F6F0DC', 0.088, 0.088, 0.09, x, y + 0.15, z + 0.2, 14).cil('#C9D3E6', 0.087, 0.087, 0.02, x, y + 0.275, z + 0.2, 14);
					x += 0.21;
				} else if (q < 0.75) {
					const h = 0.24 + 0.1 * r();
					o.caja(c, 0.2, h, 0.16, x + 0.02, y + 0.03 + h / 2, z + 0.2).caja('#F6F0DC', 0.13, h * 0.4, 0.17, x + 0.02, y + 0.03 + h * 0.52, z + 0.2);
					x += 0.26;
				} else {
					o.cil(c, 0.065, 0.065, 0.2, x, y + 0.13, z + 0.2, 12).cil(c, 0.06, 0.022, 0.08, x, y + 0.27, z + 0.2, 12).cil('#F6F0DC', 0.026, 0.026, 0.05, x, y + 0.33, z + 0.2, 10);
					x += 0.17;
				}
			}
		}
		// mostrador
		const m = MOSTRADOR;
		o.caja('#E8505B', 3.7, m - 0.06, 0.5, 0, (m - 0.06) / 2, 0.46).caja(MADERA, 3.86, 0.07, 0.62, 0, m - 0.02, 0.46).caja('#8E2440', 3.72, 0.1, 0.52, 0, 0.05, 0.47);
		for (let i = 0; i < 9; i++) o.caja('#FFF3D0', 0.17, m - 0.2, 0.02, -1.62 + i * 0.405, m / 2 - 0.0, 0.715);
		raiz.add(o.fin());
		const f = cartel(2.5, 0.42, '#FFFDF4', (c, W, H) => cabe(c, 'HOY NO SE FÍA, MAÑANA SÍ', W / 2, H * 0.55, H * 0.5, W * 0.9, '#C2385A'), 330);
		f.position.set(0, 2.98, z + 0.06);
		this.fia = f;
		raiz.add(f);
		this.caja.g.position.set(-1.08, m + 0.02, 0.4);
		raiz.add(this.caja.g);
		for (const [x, k] of [[0.98, 1], [1.32, 0.82]]) {
			const j = frasco(PE, undefined, k);
			j.position.set(x, m + 0.02, 0.4 + 0.02 * k);
			this.frascos.push(j);
			raiz.add(j);
		}
		for (const x of [-1.25, 1.25]) {
			const g = new THREE.Group();
			const q = new Obra();
			q.cil(TINTA, 0.012, 0.012, 1.6, 0, 0.8, 0, 6).mas(new THREE.CylinderGeometry(0.06, 0.26, 0.2, 18), '#3FA98B', [0, -0.05, 0]).mas(bola(0.085, 2, 0, 1), '#FFF6C8', [0, -0.15, 0]);
			g.add(q.fin(false));
			const b = brillo('#FFE9A0', 1.0, 0.5);
			b.position.set(0, -0.14, 0.1);
			g.add(b);
			g.position.set(x, 3.0, 0.1);
			this.lamparas.push(g);
			raiz.add(g);
		}
		luces(raiz, '#FFFFFF', '#E9C9A0', 2.15, '#FFEFCB', 1.6, [-2.6, 6.2, 6.5], [0, 0.9, -0.3], 4);
	}
	/** brinca: 0 a 1, todo tiembla con el grito. clin: se abre la registradora */
	poner(t: number, brinca = 0, clin = 0) {
		this.caja.poner(clin);
		this.caja.g.position.y = MOSTRADOR + 0.02 + 0.05 * brinca * Math.abs(Math.sin(t * 21));
		this.frascos.forEach((g, i) => {
			g.position.y = MOSTRADOR + 0.02 + 0.09 * brinca * Math.abs(Math.sin(t * 24 + i));
			g.rotation.z = 0.12 * brinca * Math.sin(t * 27 + i * 2);
		});
		this.lamparas.forEach((g, i) => (g.rotation.z = 0.03 * Math.sin(t * 1.7 + i) + 0.2 * brinca * Math.sin(t * 13 + i)));
	}
}

/* ================================================================ Nueva York, 1938 */
/** rascacielos de fondo en una sola pintura */
const rascacielos: Dibujo = (c, W, H) => {
	const r = azar(21);
	const torre = (x: number, w: number, h: number, color: string, luz: string, tipo = 0) => {
		const X = x * W;
		const w2 = w * W;
		const y = H * (1 - h);
		const bloque = (k: number, y0: number, y1: number) => {
			c.fillStyle = color;
			c.fillRect(X - (w2 * k) / 2, y0, w2 * k, y1 - y0);
			c.fillStyle = 'rgba(30,20,80,0.13)';
			c.fillRect(X + (w2 * k) / 2 - w2 * k * 0.26, y0, w2 * k * 0.26, y1 - y0);
		};
		const alto = H - y;
		if (tipo === 1) {
			// la de los escalones y la antena
			bloque(1, y + alto * 0.4, H);
			bloque(0.78, y + alto * 0.22, H);
			bloque(0.5, y + alto * 0.11, H);
			bloque(0.22, y + alto * 0.03, H);
			c.fillStyle = color;
			c.fillRect(X - 3, y - alto * 0.09, 6, alto * 0.14);
		} else if (tipo === 2) {
			// la de los arcos
			bloque(1, y + alto * 0.34, H);
			for (let i = 0; i < 4; i++) {
				const q = 1 - i * 0.2;
				const yy = y + alto * (0.34 - i * 0.075);
				c.fillStyle = i % 2 ? luz : color;
				c.beginPath();
				c.ellipse(X, yy, (w2 * q) / 2, alto * 0.1, 0, Math.PI, TAU);
				c.fill();
			}
			c.fillStyle = color;
			c.beginPath();
			c.moveTo(X - w2 * 0.1, y + alto * 0.06);
			c.lineTo(X, y - alto * 0.14);
			c.lineTo(X + w2 * 0.1, y + alto * 0.06);
			c.fill();
		} else bloque(1, y, H);
		c.fillStyle = luz;
		const n = Math.max(3, Math.round(w2 / 26));
		for (let j = 0; j < 40; j++)
			for (let i = 0; i < n; i++) {
				const yy = y + alto * (tipo ? 0.45 : 0.04) + j * 30;
				if (yy > H - 20 || r() < 0.24) continue;
				c.fillRect(X - w2 / 2 + ((i + 0.28) * w2) / n, yy, (w2 / n) * 0.44, 15);
			}
	};
	for (const [x, w, h] of [[0.04, 0.09, 0.44], [0.13, 0.07, 0.58], [0.24, 0.08, 0.4], [0.47, 0.07, 0.5], [0.58, 0.09, 0.42], [0.72, 0.07, 0.55], [0.86, 0.08, 0.46], [0.96, 0.08, 0.6]]) torre(x, w, h, '#C9B3EE', '#E6D8FF');
	torre(0.36, 0.13, 0.88, '#9C8FE0', '#FFE9A8', 1);
	torre(0.655, 0.1, 0.74, '#8E9CE6', '#FFE9A8', 2);
	for (const [x, w, h] of [[0.09, 0.1, 0.34], [0.2, 0.09, 0.28], [0.28, 0.06, 0.36], [0.5, 0.1, 0.3], [0.76, 0.1, 0.35], [0.92, 0.1, 0.3]]) torre(x, w, h, '#8C86D8', '#FFF0B8');
	// tinacos de madera
	for (const [x, h] of [[0.2, 0.28], [0.5, 0.3], [0.92, 0.3]]) {
		const X = x * W;
		const y = H * (1 - h);
		c.fillStyle = '#6A5CB8';
		c.fillRect(X - 26, y - 22, 5, 24);
		c.fillRect(X + 21, y - 22, 5, 24);
		c.fillStyle = '#B9785A';
		c.fillRect(X - 32, y - 74, 64, 54);
		c.fillStyle = '#6A5CB8';
		c.beginPath();
		c.moveTo(X - 38, y - 74);
		c.lineTo(X, y - 106);
		c.lineTo(X + 38, y - 74);
		c.fill();
	}
};
export const TIENDAS = [1.1, 3.1, 5.1, 7.1];
export const ALCANTARILLA: V3 = [-2.7, 0.012, 0.5];
export class Ciudad implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFDCCB', 16, 70);
	private nubes: {n: THREE.Group; x: number}[] = [];
	/** el farol del final de la calle (x 8.6) */
	farol = new THREE.Group();
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#6FB8FF'], [0.42, '#B5DCFF'], [0.7, '#FFE6C4'], [1, '#FFC3A6']], 80, 38, -30, 10));
		const s = letrero(25, 13, rascacielos, 62);
		(s.material as THREE.MeshBasicMaterial).fog = false;
		s.position.set(0.6, 6.1, -20);
		raiz.add(s);
		// banqueta y calle
		raiz.add(piso(30, 18, (c, W, H) => {
			const k = W / 30;
			c.fillStyle = '#7F88B4';
			c.fillRect(0, 0, W, H);
			const b = 6.2 * k;
			c.fillStyle = '#EBDDE0';
			c.fillRect(0, 0, W, b);
			c.fillStyle = '#D3C0C9';
			for (let i = 0; i < 30; i++) c.fillRect(i * k, 0, 3, b);
			for (let j = 0; j < 7; j++) c.fillRect(0, j * k + 0.2 * k, W, 3);
			c.fillStyle = '#A9A0BE';
			c.fillRect(0, b - 0.16 * k, W, 0.16 * k);
			c.fillStyle = '#FFD86B';
			for (let i = 0; i < 16; i++) c.fillRect(i * 2 * k, b + 3.2 * k, 1.2 * k, 0.16 * k);
		}, 4, 58));
		// arboleda del parque, para que no se vea el borde de la calle
		const seto = letrero(26, 1.5, (c, W, H) => {
			const r = azar(17);
			for (const [col, y, q] of [['#4FA873', 0.36, 0.34], ['#6CC488', 0.58, 0.3]] as [string, number, number][]) {
				c.fillStyle = col;
				for (let x = 0; x < W; x += H * 0.34) {
					c.beginPath();
					c.arc(x + r() * 20, H * (y + 0.1 * r()), H * (q + 0.06 * r()), 0, TAU);
					c.fill();
				}
				c.fillRect(0, H * (y + 0.1), W, H);
			}
		}, 70);
		seto.position.set(0, 0.7, -4.9);
		raiz.add(seto);
		// calle entre edificios: el de la izquierda y las tiendas
		const viejo = (x: number, w: number, h: number, zz: number, base: string, claro: string, se: number) => {
			const m = letrero(w, h, (c, W, H) => {
				c.fillStyle = base;
				c.fillRect(0, 0, W, H);
				const k = W / w;
				const r = azar(se);
				c.fillStyle = claro;
				for (let j = 0; j * 0.1 < h; j++) for (let i = 0; i * 0.24 < w; i++) if (r() < 0.3) c.fillRect((i * 0.24 + (j % 2) * 0.12) * k, j * 0.1 * k, 0.22 * k, 0.085 * k);
				for (let y = 0.5; y < h - 0.9; y += 1.05)
					for (let x0 = 0.32; x0 < w - 0.4; x0 += 0.74) {
						c.fillStyle = '#FFF3DC';
						c.fillRect((x0 - 0.05) * k, (y - 0.05) * k, 0.52 * k, 0.78 * k);
						c.fillStyle = r() < 0.4 ? '#FFE28A' : '#8FC4F0';
						c.fillRect(x0 * k, y * k, 0.42 * k, 0.66 * k);
						c.fillStyle = '#FFF3DC';
						c.fillRect((x0 + 0.19) * k, y * k, 0.035 * k, 0.66 * k);
						c.fillRect(x0 * k, (y + 0.32) * k, 0.42 * k, 0.035 * k);
					}
				c.fillStyle = '#FFF3DC';
				c.fillRect(0, 0, W, 0.2 * k);
			}, 74);
			const q = conMapa(m.geometry, m);
			q.position.set(x, h / 2, zz);
			raiz.add(q);
		};
		viejo(-6.4, 3.4, 6.6, -2.6, '#D9786A', '#C9675C', 3);
		viejo(-0.55, 1.3, 7.0, -3.4, '#C98AA0', '#B97890', 5);
		// las cuatro tiendas
		const o = new Obra();
		const datos: [string, string, string, string][] = [['PAN', '#F2A33A', '#FFF3D0', '🥖'], ['DULCES', '#FF6FA0', '#FFFFFF', '🍬'], ['FLORES', '#4FB87A', '#FFF3D0', '💐'], ['FRUTAS', '#5C8FE0', '#FFFFFF', '🍎']];
		datos.forEach(([n, c1, c2], i) => {
			const x = TIENDAS[i];
			const w = 1.96;
			const h = 5.6;
			const m = letrero(w, h, (c, W, H) => {
				const k = W / w;
				const Y = (y: number) => H - y * k;
				c.fillStyle = ['#E8A07A', '#B9A3E6', '#F0C27A', '#E88F8F'][i];
				c.fillRect(0, 0, W, H);
				const r = azar(30 + i);
				c.fillStyle = 'rgba(120,40,40,0.13)';
				for (let j = 0; j * 0.1 < h - 2.5; j++) for (let q = 0; q * 0.24 < w; q++) if (r() < 0.34) c.fillRect((q * 0.24 + (j % 2) * 0.12) * k, j * 0.1 * k, 0.22 * k, 0.085 * k);
				// ventanas de arriba
				for (const y of [3.15, 4.3]) for (const x0 of [0.28, 1.16]) {
					c.fillStyle = '#FFF6E6';
					c.fillRect((x0 - 0.06) * k, Y(y + 0.84), 0.64 * k, 0.92 * k);
					c.fillStyle = r() < 0.5 ? '#FFE28A' : '#9CCBF2';
					c.fillRect(x0 * k, Y(y + 0.78), 0.52 * k, 0.76 * k);
					c.fillStyle = '#FFF6E6';
					c.fillRect((x0 + 0.24) * k, Y(y + 0.78), 0.04 * k, 0.76 * k);
				}
				// frente de la tienda
				c.fillStyle = c1;
				c.fillRect(0, Y(2.5), W, 2.5 * k);
				c.fillStyle = '#3A2F5E';
				redondo(c, 0.16 * k, Y(1.72), 0.72 * k, 1.72 * k, 6);
				c.fill();
				c.fillStyle = '#FFF6D0';
				redondo(c, 1.02 * k, Y(1.6), 0.8 * k, 1.05 * k, 8);
				c.fill();
				// lo que se vende
				for (let q = 0; q < 12; q++) {
					const a = (1.12 + (q % 4) * 0.2) * k;
					const b = Y(0.66 + Math.floor(q / 4) * 0.27);
					c.fillStyle = [['#D9964B', '#E8B060'], ['#FF5D8F', '#7DD3F0'], ['#FF6B8A', '#FFC93C'], ['#E8404F', '#F2A33A']][i][q % 2];
					c.beginPath();
					if (i === 0) c.ellipse(a, b, 0.085 * k, 0.055 * k, 0, 0, TAU);
					else c.arc(a, b, 0.066 * k, 0, TAU);
					c.fill();
					if (i === 2) {
						c.fillStyle = '#FFF6D0';
						c.beginPath();
						c.arc(a, b, 0.024 * k, 0, TAU);
						c.fill();
					}
				}
				c.strokeStyle = TINTA;
				c.lineWidth = 0.022 * k;
				redondo(c, 0.16 * k, Y(1.72), 0.72 * k, 1.8 * k, 6);
				c.stroke();
				redondo(c, 1.02 * k, Y(1.6), 0.8 * k, 1.05 * k, 8);
				c.stroke();
			}, 150);
			const q = conMapa(m.geometry, m);
			q.position.set(x, h / 2, -1.3);
			raiz.add(q);
			// toldo de rayas y letrero
			const tol = letrero(1.9, 0.62, (c, W, H) => {
				for (let j = 0; j < 9; j++) {
					c.fillStyle = j % 2 ? c2 : c1;
					c.fillRect((j * W) / 9, 0, W / 9 + 1, H * 0.76);
					c.beginPath();
					c.arc(((j + 0.5) * W) / 9, H * 0.76, W / 18, 0, Math.PI);
					c.fill();
				}
				c.fillStyle = 'rgba(30,15,60,0.12)';
				c.fillRect(0, H * 0.7, W, H * 0.06);
			}, 170);
			tol.rotation.x = -0.62;
			tol.position.set(x, 1.98, -1.02);
			raiz.add(tol);
			const le = cartel(1.5, 0.4, '#FFFDF4', (c, W, H) => cabe(c, n, W / 2, H * 0.55, H * 0.68, W * 0.82, c1 === '#F2A33A' ? '#C9641F' : c1), 240);
			le.position.set(x, 2.5, -1.24);
			raiz.add(le);
		});
		// farol, hidrante y tapa de alcantarilla
		for (const x of [-1.28, 8.6]) {
			const f = new Obra();
			f.cil('#3A3560', 0.12, 0.08, 0.26, 0, 0.13, 0, 12).cil('#3A3560', 0.04, 0.032, 2.5, 0, 1.45, 0, 10).cil('#FFE9A8', 0.09, 0.15, 0.32, 0, 2.84, 0, 8).cil('#3A3560', 0.19, 0.03, 0.12, 0, 3.05, 0, 8);
			const g = new THREE.Group();
			g.add(f.fin());
			g.position.set(x, 0, -0.6);
			raiz.add(g);
			this.farol = g;
		}
		o.cil('#E8404F', 0.13, 0.12, 0.36, -3.9, 0.18, 0.35, 14).mas(bola(0.12, 2, 0, 1), '#E8404F', [-3.9, 0.38, 0.35]).cil('#B92F45', 0.15, 0.15, 0.05, -3.9, 0.34, 0.35, 14).cil('#FFC93C', 0.05, 0.05, 0.36, -3.9, 0.24, 0.35, 10, [0, 0, Math.PI / 2]).cil('#B92F45', 0.16, 0.16, 0.05, -3.9, 0.025, 0.35, 14);
		raiz.add(o.fin());
		const [ax, , az] = ALCANTARILLA;
		const h = new THREE.Mesh(new THREE.CircleGeometry(0.36, 36), bas('#3A3254'));
		h.rotation.x = -Math.PI / 2;
		h.position.set(ax, 0.008, az);
		raiz.add(h);
		for (const [x, y, k] of [[-5.5, 9.6, 1.5], [3.4, 11.4, 1.6], [8, 9.4, 1.3]]) {
			const n = nube(PE, [[0, 0, 0.5], [0.55, 0.05, 0.38], [-0.55, 0.02, 0.36], [0.1, 0.3, 0.38]], '#FFFFFF', 0, 0.0);
			n.position.set(x, y, -26);
			n.scale.setScalar(k);
			this.nubes.push({n, x});
			raiz.add(n);
		}
		luces(raiz, '#FFFFFF', '#E9C3C4', 2.1, '#FFE6BE', 1.6, [-3, 7, 6], [1, 0.8, -0.4], 7);
	}
	poner(t: number) {
		this.nubes.forEach(({n, x}, i) => (n.position.x = x + 0.12 * (1 + 0.4 * i) * (t % 60)));
	}
}

/* ================================================================ la ventana misteriosa */
export class Ventana implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#4A3F9E', 14, 60);
	imprenta = new Imprenta(PE);
	quien = new THREE.Group();
	private luz: THREE.Mesh;
	constructor() {
		const {raiz} = this;
		const b = ladrillos(7, 6.4, ['#8E5FB8', '#8455AE', '#9A6AC4', '#7C4FA6'], '#5F3C8C', 4, 0.17);
		b.position.set(0, 2.2, -0.12);
		raiz.add(b);
		const v = letrero(2.1, 2.1, (c, W, H) => {
			const g = c.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, W * 0.75);
			g.addColorStop(0, '#FFF3A8');
			g.addColorStop(0.6, '#FFD75E');
			g.addColorStop(1, '#F2A33A');
			c.fillStyle = g;
			c.fillRect(0, 0, W, H);
		}, 160);
		v.position.set(0, 1.55, -0.1);
		this.luz = v;
		raiz.add(v);
		// marco, repisa y cortinas
		const o = new Obra();
		o.caja('#FFF3DC', 2.4, 0.15, 0.18, 0, 2.66, 0).caja('#FFF3DC', 0.15, 2.2, 0.16, -1.1, 1.56, 0).caja('#FFF3DC', 0.15, 2.2, 0.16, 1.1, 1.56, 0).caja('#FFF3DC', 2.66, 0.13, 0.4, 0, 0.46, 0.1).caja('#C9B3A6', 2.6, 0.05, 0.36, 0, 0.38, 0.1);
		raiz.add(o.fin(false));
		for (const l of [-1, 1]) {
			const c = fig(sSuave([[l * 1.08, 2.62], [l * 0.42, 2.62], [l * 0.5, 2.1], [l * 0.8, 1.6], [l * 0.92, 1.1], [l * 0.86, 0.54], [l * 1.08, 0.54]], 60, 0.3), '#C2385A', 1, 0.022);
			for (const x of [0.62, 0.8, 0.95]) c.add(malla(trazo(arco([l * x, 2.56], [l * (x + 0.02), 2.0], [l * Math.min(1.04, x + 0.16), 1.5], 8), 0.014), PE.de('#8E2440'), 1.4));
			c.position.z = 0.02;
			raiz.add(c);
		}
		this.imprenta.g.position.set(-0.34, 0.56, -0.07);
		raiz.add(this.imprenta.g);
		// alguien de sombrero y abrigo, solo su sombra
		const m = PE.de('#3B2A66');
		this.quien.add(malla(geo(sSuave([[-0.25, 0], [-0.24, 0.3], [-0.16, 0.5], [0.16, 0.5], [0.24, 0.3], [0.25, 0]], 40, 0.35)), m), malla(geo(sElipse(0.2, 0.19, 0, 0.62)), m), malla(geo(sSuave([[-0.32, 0.72], [0, 0.69], [0.32, 0.72], [0.2, 0.77], [0.16, 0.93], [0, 0.9], [-0.16, 0.93], [-0.2, 0.77]], 50, 0.3)), m), malla(trazo(arco([-0.2, 0.36], [-0.4, 0.4], [-0.46, 0.56], 8), 0.09), m));
		this.quien.position.set(0.44, 0.52, -0.06);
		raiz.add(this.quien);
		// maceta en la repisa
		raiz.add((() => {
			const g = new THREE.Group();
			g.add(fig(sPuntos([[-0.1, 0], [0.1, 0], [0.13, 0.17], [-0.13, 0.17]]), '#E8776A', 1, 0.018));
			for (const [x, y, c] of [[-0.09, 0.3, '#FF8FB8'], [0.0, 0.37, '#FFD23F'], [0.1, 0.29, '#FF8FB8']] as [number, number, string][]) g.add(linea(PE, [[x * 0.3, 0.16], [x, y]], 0.018, '#4FB87A', -1, 0.012), fig(sElipse(0.055, 0.052, x, y), c, 0.6, 0.013), malla(geo(sElipse(0.018, 0.018, x, y)), PE.de('#FFFFFF'), 2));
			g.position.set(-0.96, 0.53, 0.24);
			return g;
		})());
		luces(raiz, '#C9C4FF', '#7A5FB0', 2.0, '#FFE9B0', 0.9, [-2, 5, 6], [0, 1, 0], 4);
	}
	poner(t: number, prisa = 1) {
		this.imprenta.poner(t * prisa);
		(this.luz.material as THREE.MeshBasicMaterial).color.setScalar(0.94 + 0.06 * Math.sin(t * 23));
		this.quien.position.y = 0.52 + 0.025 * Math.abs(Math.sin(t * 15));
		this.quien.rotation.z = 0.05 * Math.sin(t * 15);
	}
}

/* ================================================================ la oficina del Servicio Secreto */
export class Oficina implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFF0D0', 30, 90);
	private estaciones: THREE.Mesh[] = [];
	private agujas: THREE.Mesh[] = [];
	private pila: THREE.Group[] = [];
	private telarana = new THREE.Group();
	private fichas: THREE.Group[] = [];
	constructor() {
		const {raiz} = this;
		const z = -1.3;
		const p = pared(8, 5.4, (c, W, H) => {
			const k = W / 8;
			c.fillStyle = '#F6DFA6';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#5C7FB8';
			c.fillRect(0, H - 1.05 * k, W, 1.05 * k);
			c.fillStyle = '#4A6AA0';
			for (let i = 0; i * 0.62 < 8; i++) {
				redondo(c, (i * 0.62 + 0.06) * k, H - 0.9 * k, 0.5 * k, 0.66 * k, 6);
				c.fill();
			}
			c.fillStyle = '#FFFDF4';
			c.fillRect(0, H - 1.12 * k, W, 0.08 * k);
		}, 130);
		p.position.z = z;
		raiz.add(p, piso(8, 12, duela(['#B98A5E', '#C4946A', '#AE7F54'], '#8E6440', 100), z, 100));
		// pizarrón de corcho con hilos, fotos y billetes clavados
		const co = letrero(2.5, 1.62, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 16);
			c.fill();
			c.fillStyle = '#8E5430';
			redondo(c, 8, 8, W - 16, H - 16, 12);
			c.fill();
			c.fillStyle = '#E0A868';
			c.fillRect(30, 30, W - 60, H - 60);
			const r = azar(3);
			c.fillStyle = '#CF9452';
			for (let i = 0; i < 420; i++) c.fillRect(30 + r() * (W - 66), 30 + r() * (H - 66), 5, 4);
			const hoja = (x: number, y: number, w: number, h: number, a: number, d: () => void) => {
				c.save();
				c.translate(x * W, y * H);
				c.rotate(a);
				c.fillStyle = '#FFFDF4';
				c.fillRect(-w / 2, -h / 2, w, h);
				c.strokeStyle = '#B9A98A';
				c.lineWidth = 3;
				c.strokeRect(-w / 2, -h / 2, w, h);
				d();
				c.restore();
			};
			hoja(0.5, 0.5, 150, 180, 0.03, () => {
				c.fillStyle = '#5B4A9E';
				c.beginPath();
				c.arc(0, -22, 38, 0, TAU);
				c.fill();
				c.beginPath();
				c.ellipse(0, 62, 60, 42, 0, Math.PI, TAU);
				c.fill();
				letra(c, '?', 0, -18, 66, '#FFE07A');
			});
			hoja(0.17, 0.72, 120, 84, -0.08, () => letra(c, '$1', 0, 4, 58, '#2F8F56'));
			hoja(0.84, 0.76, 128, 80, 0.07, () => letra(c, '880', 0, 4, 54, '#C2385A'));
			c.strokeStyle = '#E8304A';
			c.lineWidth = 6;
			c.beginPath();
			c.moveTo(W * 0.17, H * 0.26);
			c.lineTo(W * 0.5, H * 0.3);
			c.lineTo(W * 0.84, H * 0.24);
			c.moveTo(W * 0.5, H * 0.3);
			c.lineTo(W * 0.17, H * 0.64);
			c.moveTo(W * 0.5, H * 0.3);
			c.lineTo(W * 0.84, H * 0.68);
			c.stroke();
			for (const [x, y] of [[0.17, 0.26], [0.5, 0.3], [0.84, 0.24], [0.17, 0.64], [0.84, 0.68]]) {
				c.fillStyle = '#E8304A';
				c.beginPath();
				c.arc(W * x, H * y, 11, 0, TAU);
				c.fill();
				c.fillStyle = '#FFFFFF';
				c.beginPath();
				c.arc(W * x - 3, H * y - 4, 3.4, 0, TAU);
				c.fill();
			}
		}, 300);
		co.position.set(-0.42, 2.0, z + 0.05);
		raiz.add(co);
		// ventana: por ahí pasan las estaciones
		const vx = 1.52;
		const est: [string, string, string][] = [['#8FD0FF', '#FFF3C4', '#7DD184'], ['#5FBBFF', '#BFE9FF', '#5FBE6E'], ['#FFC98F', '#FFE9C4', '#E8893A'], ['#BFD4F2', '#F2F6FF', '#FFFFFF']];
		est.forEach(([a, b, c0], i) => {
			const v = letrero(0.92, 1.3, (c, W, H) => {
				const g = c.createLinearGradient(0, 0, 0, H);
				g.addColorStop(0, a);
				g.addColorStop(1, b);
				c.fillStyle = g;
				c.fillRect(0, 0, W, H);
				c.fillStyle = '#A98AC9';
				for (const [x, w, h] of [[0.0, 0.3, 0.42], [0.36, 0.26, 0.58], [0.72, 0.3, 0.36]]) c.fillRect(x * W, H * (1 - h), w * W, h * H);
				c.fillStyle = '#7A4A2E';
				c.fillRect(W * 0.28, H * 0.6, 16, H * 0.4);
				c.fillStyle = c0;
				for (const [x, y, r] of [[0.3, 0.52, 0.2], [0.18, 0.62, 0.14], [0.44, 0.62, 0.15]]) {
					c.beginPath();
					c.arc(W * x, H * y, W * r, 0, TAU);
					c.fill();
				}
				const q = azar(i + 5);
				if (i === 3) {
					c.fillStyle = '#FFFFFF';
					for (let j = 0; j < 44; j++) {
						c.beginPath();
						c.arc(q() * W, q() * H, 3 + 4 * q(), 0, TAU);
						c.fill();
					}
				} else if (i === 1) {
					c.fillStyle = '#FFE35E';
					c.beginPath();
					c.arc(W * 0.78, H * 0.16, W * 0.13, 0, TAU);
					c.fill();
				} else if (i === 2) {
					for (let j = 0; j < 12; j++) {
						c.fillStyle = j % 2 ? '#E8893A' : '#D9552F';
						c.beginPath();
						c.ellipse(q() * W, q() * H, 9, 5, q() * 3, 0, TAU);
						c.fill();
					}
				}
			}, 200);
			v.position.set(vx, 1.95, z + 0.03);
			this.estaciones.push(v);
			raiz.add(v);
		});
		const o = new Obra();
		o.caja('#FFFDF4', 1.08, 0.1, 0.1, vx, 2.64, z + 0.06).caja('#FFFDF4', 1.14, 0.1, 0.2, vx, 1.27, z + 0.1).caja('#FFFDF4', 0.05, 1.3, 0.07, vx, 1.95, z + 0.06).caja('#FFFDF4', 0.92, 0.05, 0.07, vx, 1.95, z + 0.06);
		for (const l of [-1, 1]) o.caja('#FFFDF4', 0.1, 1.4, 0.1, vx + l * 0.49, 1.95, z + 0.06);
		// archivero 880
		o.caja('#6A9A8A', 0.72, 1.12, 0.5, 1.5, 0.56, -0.72);
		for (const y of [0.24, 0.6, 0.94]) o.caja('#82B5A3', 0.62, 0.3, 0.03, 1.5, y, -0.46).caja('#E9B949', 0.2, 0.05, 0.05, 1.5, y - 0.06, -0.43);
		raiz.add(o.fin());
		const e8 = cartel(0.36, 0.17, '#FFFDF4', (c, W, H) => letra(c, '880', W / 2, H * 0.55, H * 0.74, '#C2385A'), 420, 0.03);
		e8.position.set(1.5, 0.99, -0.42);
		raiz.add(e8);
		// reloj de pared que corre como loco
		const rl = letrero(0.5, 0.5, (c, W) => {
			c.fillStyle = TINTA;
			c.beginPath();
			c.arc(W / 2, W / 2, W / 2, 0, TAU);
			c.fill();
			c.fillStyle = '#FFFDF4';
			c.beginPath();
			c.arc(W / 2, W / 2, W * 0.43, 0, TAU);
			c.fill();
			c.fillStyle = TINTA;
			for (let i = 0; i < 12; i++) {
				c.beginPath();
				c.arc(W / 2 + Math.cos((i * TAU) / 12) * W * 0.35, W / 2 + Math.sin((i * TAU) / 12) * W * 0.35, i % 3 ? 4 : 7, 0, TAU);
				c.fill();
			}
		}, 320);
		rl.position.set(-1.22, 3.1, z + 0.05);
		raiz.add(rl);
		for (const [l, w] of [[0.17, 0.024], [0.12, 0.034]]) {
			const a = malla(trazo([[0, -0.02], [0, l]], w), PE.de(TINTA), 1);
			a.position.set(-1.22, 3.1, z + 0.07);
			this.agujas.push(a);
			raiz.add(a);
		}
		// escritorio, teléfono de candelero y torres de expedientes que crecen
		const d = new Obra();
		d.caja('#A5643A', 2.5, 0.07, 0.7, -0.3, 0.62, 0.55).caja('#8E5430', 2.36, 0.56, 0.6, -0.3, 0.3, 0.55);
		for (const x of [-1.2, 0.6]) d.caja('#B8763A', 0.5, 0.38, 0.03, x, 0.33, 0.865).caja('#E9B949', 0.14, 0.035, 0.03, x, 0.36, 0.885);
		d.caja('#B8763A', 1.1, 0.38, 0.03, -0.3, 0.33, 0.865);
		raiz.add(d.fin());
		for (const [x, s] of [[-1.24, 3], [0.62, 8]]) {
			const g = new THREE.Group();
			const r = azar(s);
			for (let i = 0; i < 11; i++) {
				const f = fig(sCaja(0.46, 0.062, 0.01, 0.05 * (r() - 0.5), 0.034 + i * 0.066), ['#FFD27A', '#F2B45A', '#FFE3A8', '#8FC4F0', '#F59A8C'][Math.floor(r() * 5)], i * 0.2, 0.014);
				f.add(malla(trazo([[-0.17, 0.034 + i * 0.066], [0.1, 0.034 + i * 0.066]], 0.012), PE.de('#FFFFFF'), 1));
				g.add(f);
			}
			g.position.set(x, 0.655, 0.6);
			this.pila.push(g);
			this.fichas.push(g);
			raiz.add(g);
		}
		// telaraña en la esquina
		const w = this.telarana;
		for (let i = 0; i < 6; i++) {
			const a = Math.PI + (i / 5) * (Math.PI / 2);
			w.add(malla(trazo([[0, 0], [Math.cos(a) * 0.74, Math.sin(a) * 0.74]], 0.01), PE.de('#FFFFFF')));
		}
		for (const q of [0.24, 0.42, 0.6]) for (let i = 0; i < 5; i++) {
			const a = Math.PI + (i / 5) * (Math.PI / 2);
			const b = Math.PI + ((i + 1) / 5) * (Math.PI / 2);
			w.add(malla(trazo(arco([Math.cos(a) * q, Math.sin(a) * q], [Math.cos((a + b) / 2) * q * 0.86, Math.sin((a + b) / 2) * q * 0.86], [Math.cos(b) * q, Math.sin(b) * q], 5), 0.009), PE.de('#FFFFFF')));
		}
		w.position.set(0.82, 2.78, z + 0.12);
		raiz.add(w);
		luces(raiz, '#FFFFFF', '#E0B890', 2.1, '#FFEFCB', 1.55, [-2.6, 6.2, 6.5], [0, 0.9, -0.3], 4);
	}
	/** anios: 0 a 10, cuánto ha pasado */
	poner(anios: number) {
		const e = Math.floor(anios * 4) % 4;
		this.estaciones.forEach((m, i) => (m.visible = i === e));
		this.agujas[0].rotation.z = -anios * TAU * 3 - 1.2;
		this.agujas[1].rotation.z = -anios * TAU * 0.6 - 4.2;
		this.pila.forEach((g, i) => g.children.forEach((f, j) => (f.visible = j < 2 + anios * (0.8 + 0.1 * i))));
		const k = clamp((anios - 4) / 6);
		this.telarana.visible = k > 0.02;
		this.telarana.scale.setScalar(Math.max(0.01, k));
	}
}

/* ================================================================ el terreno baldío */
export class Baldio implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#DCEBFF', 14, 60);
	private nieve: Copias;
	private d: number[][];
	muneco = new THREE.Group();
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#7FB8F2'], [0.5, '#C4E2FF'], [1, '#FFE9F2']], 60, 30, -24, 8));
		// edificios de ladrillo con escaleras de incendio y ropa tendida
		const casa = (x: number, w: number, h: number, z: number, cs: string[], junta: string, s: number) => {
			const b = ladrillos(w, h, cs, junta, s, 0.16);
			b.position.set(x, h / 2, z);
			raiz.add(b);
			const o = new Obra();
			for (let y = 1.7; y < h - 0.7; y += 1.35)
				for (let i = 0; i < Math.floor(w / 1.1); i++) {
					const xx = x - w / 2 + 0.75 + i * 1.1;
					o.caja('#FFF6E6', 0.66, 0.9, 0.06, xx, y, z + 0.03).caja((i + Math.round(y)) % 3 ? '#7FB0E0' : '#FFE28A', 0.52, 0.76, 0.07, xx, y, z + 0.035).caja('#FFF6E6', 0.52, 0.04, 0.09, xx, y, z + 0.035).caja('#FFFFFF', 0.76, 0.09, 0.2, xx, y - 0.48, z + 0.1);
				}
			o.caja('#FFFFFF', w + 0.1, 0.16, 0.3, x, h + 0.04, z + 0.08);
			raiz.add(o.fin());
		};
		casa(-2.5, 3.6, 6.0, -4.4, ['#C9685A', '#BE5F52', '#D67466', '#B85A4E'], '#E9B8A8', 6);
		casa(2.35, 4.2, 7.0, -4.8, ['#D98F6A', '#CF845F', '#E39C78', '#C87C58'], '#F2CDB4', 9);
		const e = new Obra();
		for (const y of [1.95, 3.3, 4.65]) {
			e.caja('#4A4F7A', 1.5, 0.05, 0.4, 2.0, y, -4.55);
			for (const x of [1.3, 1.65, 2.0, 2.35, 2.7]) e.caja('#4A4F7A', 0.03, 0.4, 0.03, x, y + 0.2, -4.36);
			e.caja('#4A4F7A', 1.5, 0.035, 0.035, 2.0, y + 0.4, -4.36).caja('#4A4F7A', 0.05, 1.5, 0.05, 1.5, y + 0.66, -4.5, [0, 0, 0.5]).caja('#FFFFFF', 1.5, 0.05, 0.38, 2.0, y + 0.045, -4.55);
		}
		// barda de tablas con nieve encima
		for (let i = 0; i < 23; i++) {
			const x = -3.3 + i * 0.3;
			const h = 1.05 + 0.12 * Math.sin(i * 2.3);
			e.caja(['#B8855A', '#C4926A', '#AC7A50'][i % 3], 0.27, h, 0.05, x, h / 2, -1.7, [0, 0, 0.03 * Math.sin(i * 1.7)]).caja('#FFFFFF', 0.29, 0.07, 0.12, x, h + 0.02, -1.7);
		}
		e.caja('#8E5F3C', 6.8, 0.08, 0.04, 0, 0.78, -1.66).caja('#8E5F3C', 6.8, 0.08, 0.04, 0, 0.3, -1.66);
		raiz.add(e.fin());
		// piso de nieve con lomitas
		raiz.add(piso(24, 22, (c, W, H) => {
			c.fillStyle = '#F6FAFF';
			c.fillRect(0, 0, W, H);
			const r = azar(12);
			for (let i = 0; i < 130; i++) {
				c.fillStyle = i % 3 ? '#E3EEFF' : '#FFFFFF';
				c.beginPath();
				c.ellipse(r() * W, r() * H, 20 + 46 * r(), 7 + 12 * r(), 0, 0, TAU);
				c.fill();
			}
		}, -5, 44));
		const n = new Obra();
		for (const [x, z, s] of [[-1.75, -1.1, 0.62], [1.9, -1.15, 0.7], [-2.5, 0.3, 0.5], [2.6, 0.2, 0.5], [0.15, -1.3, 0.46]]) n.mas(bola(s, 3, 0, 1).scale(1.5, 0.52, 1), '#F4F9FF', [x, 0, z]);
		raiz.add(n.fin());
		// cachivaches que cayeron de la ventana
		const j = new THREE.Group();
		j.add(fig(sSuave([[-0.62, 0.0], [-0.7, 0.5], [-0.48, 0.74], [0.0, 0.7], [0.12, 0.3], [0.1, 0.0]], 50, 0.35), '#8FB5E8', 0, 0.026, true));
		for (const [a, b] of [[[-0.6, 0.2], [0.08, 0.14]], [[-0.62, 0.42], [0.06, 0.38]]] as [P2, P2][]) j.add(malla(trazo([a, b], 0.016), PE.de('#5F8AC4'), 1));
		for (const [x, y] of [[-0.42, 0.3], [-0.16, 0.27], [-0.36, 0.56], [-0.12, 0.52]]) j.add(malla(geo(sElipse(0.022, 0.022, x, y)), PE.de('#5F8AC4'), 1));
		j.add(fig(sCaja(0.5, 0.36, 0.06, 0.34, 0.18), '#B8703F', 3, 0.024, true), malla(geo(sElipse(0.1, 0.1, 0.24, 0.2)), PE.de('#FFE3A8'), 4.4), malla(trazo([[0.42, 0.27], [0.53, 0.27]], 0.02), PE.de('#FFE3A8'), 4.4), malla(trazo([[0.42, 0.2], [0.53, 0.2]], 0.02), PE.de('#FFE3A8'), 4.4), fig(sElipse(0.028, 0.028, 0.475, 0.1), DORADO, 4.4, 0.012));
		j.add(malla(trazo([[0.2, 0.36], [0.05, 0.72]], 0.036), PE.de(TINTA), 2), malla(trazo([[0.2, 0.36], [0.05, 0.72]], 0.014), PE.de('#C9D3E6'), 2.4));
		j.add(malla(trazo(vuelta(0.2, 0.2, 0.78, 0.2, 28), 0.15), PE.de(TINTA), 5), malla(trazo(vuelta(0.2, 0.2, 0.78, 0.2, 28), 0.1), PE.de('#4A4460'), 5.4), malla(trazo(arco([0.62, 0.3], [0.78, 0.44], [0.92, 0.3], 8), 0.018), PE.de('#8F88B0'), 5.8));
		j.position.set(0.95, 0.0, -0.75);
		raiz.add(j);
		// muñeco de nieve
		const m = this.muneco;
		m.add(fig(sElipse(0.32, 0.29, 0, 0.27), '#FFFFFF', 0, 0.026, true), fig(sElipse(0.225, 0.21, 0, 0.7), '#FFFFFF', 1, 0.024, true));
		for (const l of [-1, 1]) m.add(malla(geo(sElipse(0.022, 0.026, l * 0.075, 0.75)), PE.de(TINTA), 3), malla(trazo([[l * 0.28, 0.4], [l * 0.52, 0.56], [l * 0.6, 0.54]], 0.026), PE.de('#7A4A2E'), -1));
		m.add(fig(sPuntos([[0, 0.72], [0.17, 0.69], [0, 0.665]]), '#FF8A2E', 3, 0.013), malla(trazo(arco([-0.08, 0.63], [0.0, 0.575], [0.09, 0.64], 8), 0.018), PE.de(TINTA), 3));
		for (const y of [0.36, 0.24]) m.add(malla(geo(sElipse(0.02, 0.02, 0, y)), PE.de(TINTA), 2));
		m.add(fig(sSuave([[-0.21, 0.52], [0, 0.48], [0.21, 0.52], [0.2, 0.44], [0, 0.4], [-0.2, 0.44]], 40, 0.4), '#E8505B', 3.4, 0.017), fig(sCaja(0.36, 0.05, 0.02, 0, 0.9), '#3A3560', 3.4, 0.018), fig(sCaja(0.24, 0.18, 0.02, 0, 0.99), '#3A3560', 3, 0.018));
		m.position.set(-1.36, 0, -0.85);
		raiz.add(m);
		// nieve que cae
		const r = azar(33);
		this.d = Array.from({length: 110}, () => [r(), r(), r(), r()]);
		this.nieve = new Copias(new THREE.CircleGeometry(0.03, 10), bas('#FFFFFF', {fog: false}), 110);
		this.nieve.mesh.castShadow = false;
		raiz.add(this.nieve.mesh);
		luces(raiz, '#FFFFFF', '#C9D9F2', 2.2, '#FFF3E0', 1.5, [-3, 6.4, 6], [0, 0.6, -0.4], 5);
	}
	poner(t: number, k = 1) {
		this.nieve.poner((i, o) => {
			const [a, b, c, s] = this.d[i];
			if (i > 110 * k) return false;
			const u = (((b - t * (0.12 + 0.08 * s)) % 1) + 1) % 1;
			o.position.set(-3 + 6 * a + 0.14 * Math.sin(t * 1.4 + s * 9), 0.05 + u * 4.2, -2.5 + c * 4.2);
			o.scale.setScalar(0.6 + 0.8 * s);
		});
	}
}

/* ================================================================ el último piso */
export const PUERTA = {x: 0, w: 1.12, h: 2.05, z: -0.55};
export class Depto implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFE3C0', 30, 90);
	private hoja = new THREE.Group();
	private tendidos: THREE.Object3D[] = [];
	luz: THREE.Mesh;
	constructor() {
		const {raiz} = this;
		const {w, h, z} = PUERTA;
		// pasillo
		const p = pared(8, 5.4, (c, W, H) => {
			const k = W / 8;
			c.fillStyle = '#8FC0D9';
			c.fillRect(0, 0, W, H);
			for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) flor(c, (i * 0.56 + (j % 2) * 0.28) * k, (0.2 + j * 0.46) * k, 0.13 * k, '#A9D3E8');
			c.fillStyle = '#4F7FA8';
			c.fillRect(0, H - 0.95 * k, W, 0.95 * k);
			c.fillStyle = '#FFFDF4';
			c.fillRect(0, H - 1.0 * k, W, 0.07 * k);
		}, 140, [cuadro(-w / 2, 0.002, w / 2, h)]);
		p.position.z = z;
		raiz.add(p, piso(8, 14, (c, W, H) => {
			const k = 100;
			for (let j = 0; j * 40 < H; j++)
				for (let i = 0; i * 40 < W; i++) {
					c.fillStyle = (i + j) % 2 ? '#F2E9DC' : '#C9B9D9';
					c.fillRect(i * 40, j * 40, 41, 41);
				}
			c.fillStyle = '#C98A5E';
			c.fillRect(0, 0, W, 3.05 * k);
			c.fillStyle = '#B5764A';
			for (let i = 0; i < 34; i++) c.fillRect(i * 24, 0, 2, 3.05 * k);
		}, z - 3.05 + 7, 100));
		// cuarto calientito
		const f = pared(6, 3.6, (c, W, H) => {
			tapiz('#FFD79A', '#F5B96A', 130)(c, W, H);
		}, 130);
		f.position.set(0, 0, z - 2.6);
		raiz.add(f);
		const o = new Obra();
		o.caja('#FFFDF4', 0.14, h + 0.12, 0.16, -w / 2 - 0.06, (h + 0.12) / 2, z + 0.02).caja('#FFFDF4', 0.14, h + 0.12, 0.16, w / 2 + 0.06, (h + 0.12) / 2, z + 0.02).caja('#FFFDF4', w + 0.36, 0.15, 0.18, 0, h + 0.07, z + 0.02);
		// sillón, tapete y lámpara
		o.caja('#C2486A', 0.72, 0.34, 0.6, -0.42, 0.24, z - 1.75).caja('#D95F80', 0.72, 0.74, 0.18, -0.42, 0.6, z - 2.06).caja('#D95F80', 0.16, 0.54, 0.62, -0.82, 0.32, z - 1.75).caja('#D95F80', 0.16, 0.54, 0.62, -0.02, 0.32, z - 1.75);
		o.cil('#8E5430', 0.13, 0.13, 0.04, -1.1, 0.02, z - 2.1, 14).cil('#8E5430', 0.02, 0.02, 1.3, -1.1, 0.66, z - 2.1, 8).cil('#FFE9A8', 0.22, 0.12, 0.28, -1.1, 1.4, z - 2.1, 16);
		raiz.add(o.fin());
		const ta = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), lam('#7FB5A6'));
		ta.rotation.x = -Math.PI / 2;
		ta.scale.set(1.3, 0.8, 1);
		ta.position.set(0.1, 0.012, z - 1.5);
		raiz.add(ta);
		const bl = brillo('#FFE3A0', 2.2, 0.55);
		bl.position.set(-0.9, 1.4, z - 2.0);
		raiz.add(bl);
		// lo que esconde debajo de la sábana
		const s = new THREE.Group();
		s.add(fig(sSuave([[-0.44, 0.0], [-0.42, 0.42], [-0.3, 0.72], [-0.12, 0.76], [0.06, 0.92], [0.26, 0.88], [0.32, 0.6], [0.44, 0.4], [0.46, 0.0], [0.3, 0.04], [0.15, 0.0], [0.0, 0.04], [-0.15, 0.0], [-0.3, 0.04]], 90, 0.42), '#FFFFFF', 0, 0.026, true));
		for (const [a, m, b] of [[[-0.2, 0.68], [-0.26, 0.36], [-0.24, 0.08]], [[0.1, 0.82], [0.06, 0.44], [0.1, 0.08]], [[0.28, 0.66], [0.32, 0.36], [0.3, 0.08]]] as [P2, P2, P2][]) s.add(malla(trazo(arco(a, m, b, 8), 0.014), PE.de('#C9CDE6'), 1));
		const no = cartel(0.62, 0.26, '#FFE07A', (c, W, H) => {
			cabe(c, 'AQUÍ NO', W / 2, H * 0.32, H * 0.36, W * 0.84, TINTA);
			cabe(c, 'HAY NADA', W / 2, H * 0.7, H * 0.36, W * 0.84, TINTA);
		}, 420, 0.04);
		no.position.set(0.02, 0.38, 3 * 0.004);
		no.rotation.z = -0.07;
		s.add(no);
		s.position.set(0.5, 0.02, z - 1.9);
		s.scale.setScalar(0.82);
		raiz.add(s);
		// billetes tendidos como calcetines
		raiz.add(malla(trazo(arco([-1.6, 1.86], [0, 1.66], [1.6, 1.86], 16), 0.02), PE.de('#FFFFFF'), 0).translateZ(z - 1.35));
		for (const [i, x] of [-0.62, -0.02, 0.58].entries()) {
			const g = new THREE.Group();
			const b = billetito('feo', undefined, 300);
			b.scale.setScalar(0.5);
			b.position.y = -0.13;
			g.add(b);
			for (const l of [-0.16, 0.16]) g.add(malla(trazo([[l, 0.03], [l, -0.05]], 0.034), PE.de(TINTA), 2), malla(trazo([[l, 0.03], [l, -0.05]], 0.016), PE.de(['#FF5D8F', '#FFD23F', '#4FC0AE'][i]), 2.4));
			g.position.set(x, 1.77 - 0.0 * x + 0.1 * x * x - 0.0, z - 1.33 + i * 0.01);
			this.tendidos.push(g);
			raiz.add(g);
		}
		// hoja de la puerta: se abre hacia adentro
		const hd = letrero(w, h, (c, W, H) => {
			c.fillStyle = '#C2385A';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#A52A4A';
			for (const [y0, y1] of [[0.07, 0.45], [0.53, 0.93]]) for (const x0 of [0.12, 0.54]) {
				redondo(c, W * x0, H * y0, W * 0.34, H * (y1 - y0), 12);
				c.fill();
			}
			c.strokeStyle = TINTA;
			c.lineWidth = 10;
			c.strokeRect(5, 5, W - 10, H - 10);
		}, 240);
		(hd.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
		hd.position.set(w / 2, h / 2, 0);
		this.hoja.add(hd);
		const pe = new Obra();
		pe.mas(bola(0.055, 2, 0, 1), '#FFC93C', [w - 0.13, 0.98, 0.05]).caja('#E9B949', 0.12, 0.05, 0.04, w / 2, 1.62, 0.02);
		this.hoja.add(pe.fin(false));
		const nu = cartel(0.3, 0.24, DORADO, (c, W, H) => letra(c, '5', W / 2, H * 0.55, H * 0.8, '#7A4A0D'), 420, 0.04);
		nu.position.set(w / 2, 1.42, 0.02);
		this.hoja.add(nu);
		this.hoja.position.set(-w / 2, 0, z - 0.03);
		raiz.add(this.hoja);
		// la luz que sale cuando se abre
		this.luz = haz(1.5, 0.5, 2.6, '#FFF0B0', 0.02);
		this.luz.visible = false;
		raiz.add(this.luz);
		luces(raiz, '#FFFFFF', '#D9B8A8', 2.1, '#FFEFCB', 1.45, [-2.2, 5.6, 7], [0, 0.8, -1.0], 4.4);
	}
	/** 0 cerrada, 1 abierta de par en par */
	poner(t: number, abre: number) {
		this.hoja.rotation.y = 1.92 * abre;
		this.tendidos.forEach((g, i) => (g.rotation.z = 0.06 * Math.sin(t * 2.6 + i * 1.4)));
	}
}

/* ================================================================ el juzgado */
export const ESTRADO = {y: 0.46, z: -0.95};
export class Juzgado implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#FFE9CF', 30, 90);
	constructor() {
		const {raiz} = this;
		const z = -1.7;
		const p = pared(8, 5.6, (c, W, H) => {
			const k = W / 8;
			c.fillStyle = '#D9975A';
			c.fillRect(0, 0, W, H);
			for (let i = 0; i * 0.8 < 8; i++) {
				c.fillStyle = '#C9854A';
				redondo(c, (i * 0.8 + 0.08) * k, H - 3.5 * k, 0.64 * k, 2.2 * k, 10);
				c.fill();
				redondo(c, (i * 0.8 + 0.08) * k, H - 1.16 * k, 0.64 * k, 0.94 * k, 10);
				c.fill();
				c.strokeStyle = '#E8B07A';
				c.lineWidth = 5;
				redondo(c, (i * 0.8 + 0.13) * k, H - 3.45 * k, 0.54 * k, 2.1 * k, 8);
				c.stroke();
			}
			c.fillStyle = '#F6E3C4';
			c.fillRect(0, 0, W, H - 3.72 * k);
			c.fillStyle = '#A5643A';
			c.fillRect(0, H - 3.76 * k, W, 0.14 * k);
		}, 120);
		p.position.z = z;
		raiz.add(p, piso(8, 12, duela(['#8E5FA0', '#9A6AAC', '#845696'], '#6E4482', 100), z, 100));
		const o = new Obra();
		for (const x of [-1.72, 1.72]) o.cil('#FFF6E6', 0.17, 0.15, 3.3, x, 1.75, z + 0.3, 18).cil('#FFF6E6', 0.24, 0.24, 0.12, x, 0.1, z + 0.3, 18).cil('#FFF6E6', 0.19, 0.25, 0.14, x, 3.44, z + 0.3, 18);
		// estrado alto
		o.caja('#A5643A', 2.5, 1.02, 0.42, 0, 0.51, -0.62).caja('#C98A4B', 2.66, 0.08, 0.56, 0, 1.05, -0.62).caja('#8E5430', 2.6, 0.12, 0.5, 0, 0.06, -0.6);
		for (const x of [-0.84, 0, 0.84]) o.caja('#B8763A', 0.66, 0.66, 0.03, x, 0.55, -0.4).caja('#D9A066', 0.5, 0.5, 0.03, x, 0.55, -0.385);
		o.caja('#6E3F9A', 2.4, 0.4, 1.0, 0, 0.2, -1.2);
		raiz.add(o.fin());
		// balanza tallada en la madera
		const e = letrero(1.16, 1.16, (c, W) => {
			const m = W / 2;
			c.fillStyle = '#A65A2C';
			c.beginPath();
			c.arc(m, m, m, 0, TAU);
			c.fill();
			c.fillStyle = '#D98A4E';
			c.beginPath();
			c.arc(m, m, m * 0.94, 0, TAU);
			c.fill();
			c.fillStyle = '#B9693A';
			c.beginPath();
			c.arc(m, m, m * 0.78, 0, TAU);
			c.fill();
			c.strokeStyle = c.fillStyle = '#E8A468';
			c.lineWidth = W * 0.032;
			c.lineCap = 'round';
			c.beginPath();
			c.moveTo(m, W * 0.24);
			c.lineTo(m, W * 0.74);
			c.moveTo(W * 0.27, W * 0.34);
			c.lineTo(W * 0.73, W * 0.34);
			c.moveTo(W * 0.38, W * 0.76);
			c.lineTo(W * 0.62, W * 0.76);
			c.stroke();
			for (const x of [0.27, 0.73]) {
				c.lineWidth = W * 0.012;
				c.beginPath();
				c.moveTo(W * x, W * 0.34);
				c.lineTo(W * (x - 0.09), W * 0.53);
				c.moveTo(W * x, W * 0.34);
				c.lineTo(W * (x + 0.09), W * 0.53);
				c.stroke();
				c.beginPath();
				c.arc(W * x, W * 0.53, W * 0.1, 0, Math.PI);
				c.fill();
			}
		}, 300);
		e.position.set(0, 2.72, z + 0.06);
		raiz.add(e);
		const l = cartel(1.3, 0.3, '#5C3F9A', (c, W, H) => cabe(c, 'JUZGADO', W / 2, H * 0.55, H * 0.62, W * 0.84, '#FFE7A3'), 330);
		l.position.set(0, 0.56, -0.36);
		raiz.add(l);
		luces(raiz, '#FFFFFF', '#D9A890', 2.1, '#FFEFCB', 1.5, [-2.4, 6.2, 7], [0, 0.9, -0.5], 4);
	}
}

/* ================================================================ la noche de estreno */
export class Cine implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#3A2A7A', 16, 60);
	private focos: Copias;
	private pos: V3[] = [];
	private rayos: THREE.Mesh[] = [];
	private claro = new THREE.Color('#FFF6C8');
	private oscuro = new THREE.Color('#E8893A');
	constructor() {
		const {raiz} = this;
		raiz.add(cielo([[0, '#1E1A5C'], [0.5, '#4A3A9E'], [1, '#C25FA8']], 60, 30, -24, 8));
		const z = -1.7;
		const m = letrero(6.4, 6.0, (c, W, H) => {
			const k = W / 6.4;
			c.fillStyle = '#7A3FA8';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#8E4FBE';
			for (let i = 0; i < 16; i++) c.fillRect((i * 0.4 + 0.05) * k, 0, 0.2 * k, H - 2.4 * k);
			c.fillStyle = '#FFC93C';
			c.fillRect(0, H - 2.36 * k, W, 0.1 * k);
			// puertas de cristal
			for (const x of [2.3, 3.26]) {
				c.fillStyle = '#FFC93C';
				c.fillRect(x * k, H - 1.96 * k, 0.86 * k, 1.96 * k);
				c.fillStyle = '#FFE9B0';
				c.fillRect((x + 0.08) * k, H - 1.86 * k, 0.7 * k, 1.78 * k);
				c.fillStyle = '#FFD27A';
				c.fillRect((x + 0.08) * k, H - 0.9 * k, 0.7 * k, 0.08 * k);
			}
		}, 110);
		const q = conMapa(m.geometry, m);
		q.position.set(0, 3.0, z);
		raiz.add(q);
		// carteles de la película
		for (const x of [-1.52, 1.52]) {
			const c1 = letrero(0.92, 1.36, (c, W, H) => {
				c.fillStyle = TINTA;
				redondo(c, 0, 0, W, H, 14);
				c.fill();
				c.fillStyle = '#FFC93C';
				redondo(c, 7, 7, W - 14, H - 14, 10);
				c.fill();
				const g = c.createLinearGradient(0, 0, 0, H);
				g.addColorStop(0, '#FF7A9C');
				g.addColorStop(1, '#5C3FB8');
				c.fillStyle = g;
				c.fillRect(20, 20, W - 40, H - 40);
				c.save();
				c.translate(W * 0.5, H * 0.45);
				c.rotate(-0.12);
				c.translate(-W * 0.44, -W * 0.22);
				const sub = document.createElement('canvas');
				sub.width = 520;
				sub.height = 260;
				dibujaBillete(sub.getContext('2d')!, 520, 260, 'feo');
				c.drawImage(sub, 0, 0, W * 0.88, W * 0.44);
				c.restore();
				cabe(c, 'EL SEÑOR', W / 2, H * 0.14, H * 0.09, W * 0.76, '#FFFFFF');
				cabe(c, '880', W / 2, H * 0.79, H * 0.23, W * 0.76, '#FFE35E');
			}, 300);
			c1.position.set(x, 1.2, z + 0.06);
			raiz.add(c1);
		}
		// marquesina
		const o = new Obra();
		o.caja('#C2385A', 3.7, 0.86, 0.6, 0, 2.62, z + 0.5).caja('#FFC93C', 3.8, 0.07, 0.68, 0, 2.17, z + 0.52).caja('#FFC93C', 3.8, 0.07, 0.68, 0, 3.07, z + 0.52).caja('#C2385A', 0.62, 2.2, 0.3, 0, 4.2, z + 0.3).caja('#FFC93C', 0.7, 0.07, 0.36, 0, 5.32, z + 0.3);
		// postes y cuerdas
		for (const x of [-0.98, 0.98]) for (const zz of [0.55, -0.55]) o.cil('#E9B949', 0.09, 0.07, 0.05, x, 0.025, zz, 14).cil('#E9B949', 0.025, 0.025, 0.72, x, 0.38, zz, 10).mas(bola(0.05, 2, 0, 1), '#E9B949', [x, 0.77, zz]);
		raiz.add(o.fin());
		for (const x of [-0.98, 0.98]) {
			const cu = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.7, 0.55), new THREE.Vector3(x, 0.38, 0), new THREE.Vector3(x, 0.7, -0.55)), 16, 0.026, 8), lam('#E8505B'));
			raiz.add(cu);
		}
		const t = letrero(3.4, 0.66, (c, W, H) => {
			c.fillStyle = '#FFFDF4';
			redondo(c, 0, 0, W, H, 14);
			c.fill();
			cabe(c, 'ESTRENO', W / 2, H * 0.2, H * 0.24, W * 0.9, '#C2385A');
			cabe(c, 'EL SEÑOR 880', W / 2, H * 0.68, H * 0.5, W * 0.92, TINTA);
		}, 260);
		t.position.set(0, 2.62, z + 0.815);
		raiz.add(t);
		const ci = letrero(0.5, 1.86, (c, W, H) => ['C', 'I', 'N', 'E'].forEach((l, i) => letra(c, l, W / 2, H * (0.135 + i * 0.245), H * 0.24, '#FFF3B0')), 220);
		ci.position.set(0, 4.2, z + 0.47);
		raiz.add(ci);
		// focos que corren alrededor
		const y0 = 2.24;
		const y1 = 3.0;
		for (let i = 0; i <= 22; i++) this.pos.push([lerp(-1.78, 1.78, i / 22), y1, z + 0.84]);
		for (let i = 1; i < 5; i++) this.pos.push([1.78, lerp(y1, y0, i / 5), z + 0.84]);
		for (let i = 22; i >= 0; i--) this.pos.push([lerp(-1.78, 1.78, i / 22), y0, z + 0.84]);
		for (let i = 4; i > 0; i--) this.pos.push([-1.78, lerp(y1, y0, i / 5), z + 0.84]);
		this.focos = new Copias(new THREE.CircleGeometry(0.036, 14), new THREE.MeshBasicMaterial({fog: false}), this.pos.length);
		this.focos.mesh.castShadow = false;
		raiz.add(this.focos.mesh);
		// alfombra roja y banqueta
		raiz.add(piso(16, 16, (c, W, H) => {
			c.fillStyle = '#6A5AA8';
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#7A6AB8';
			for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if ((i + j) % 2) c.fillRect((i * W) / 16, (j * H) / 16, W / 16, H / 16);
			c.fillStyle = '#FFC93C';
			c.fillRect(W / 2 - 0.9 * 60, 0, 1.8 * 60, H);
			c.fillStyle = '#E8404F';
			c.fillRect(W / 2 - 0.84 * 60, 0, 1.68 * 60, H);
		}, z, 60));
		for (const l of [-1, 1]) {
			const h = haz(0.9, 0.06, 9, '#C9D0FF', 0.3);
			h.position.set(l * 3.0, 4.6, -7);
			this.rayos.push(h);
			raiz.add(h);
		}
		luces(raiz, '#E9E0FF', '#8E5FB0', 2.0, '#FFE9C4', 1.4, [-2, 5.6, 7], [0, 0.9, -0.3], 4);
	}
	poner(t: number) {
		this.focos.poner((i, o) => {
			o.position.set(...this.pos[i]);
			o.scale.setScalar((i + Math.floor(t * 9)) % 3 ? 0.9 : 1.25);
		});
		for (let i = 0; i < this.pos.length; i++) this.focos.mesh.setColorAt(i, (i + Math.floor(t * 9)) % 3 ? this.oscuro : this.claro);
		if (this.focos.mesh.instanceColor) this.focos.mesh.instanceColor.needsUpdate = true;
		this.rayos.forEach((h, i) => (h.rotation.z = (i ? 1 : -1) * (0.3 + 0.22 * Math.sin(t * 1.1 + i * 2))));
	}
}
