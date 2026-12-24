import * as THREE from 'three';
import {bas, bola, lam, TAU} from '../../coco/base';
import {arco, geo, type P2, sElipse, sPuntos, TINTA, trazo} from '../../banco/figuras';
import {brillo, ladrillos, type Lugar} from '../../banco/escenarios';
import {haz, letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {azar} from '../../util';
import {ARCOIRIS} from '../elenco';
import {fig, hueco, muroCon, PE} from './comun';

/* La celda de Memo y Don Chucho: litera, ventanita, puerta de rejas y mucho tejido. */

/** altura de los colchones y profundidad donde se acuestan */
export const CAMA = {bajo: 0.6, alto: 2.08, z: -0.95, x0: -1.86, x1: 0.44};
/** centro de la puerta */
export const PUERTA = {x: 1.24, medio: 0.52, alto: 2.42, z: -1.5};
export const VENTANA_C = {x: 1.2, y: 3.52, w: 0.84, h: 0.78};

export class Celda implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#BFE3E0', 30, 90);
	private hoja = new THREE.Group();
	/** cobija que tapa al doble */
	cobija = new THREE.Group();
	private cieloDia: THREE.Mesh;
	private cieloNoche: THREE.Group;
	private hemi = new THREE.HemisphereLight('#FFFFFF', '#A8D8D2', 2.1);
	private sol = new THREE.DirectionalLight('#FFF0D8', 1.9);
	private foco: THREE.Mesh;
	private luna: THREE.Mesh;
	private rayoLuna: THREE.Mesh;
	private estambres: THREE.Group[] = [];
	private manecillas: [THREE.Group, THREE.Group];
	constructor() {
		const raiz = this.raiz;
		const {x: px, medio, alto, z} = PUERTA;
		const V = VENTANA_C;
		const pared = muroCon(6, 6.2, ['#9ADBD2', '#8FD3CB', '#A5E1D8', '#86CBC4'], '#6DB5AE', 3, 0.23, [hueco(px - medio, 0, px + medio, alto), hueco(V.x - V.w / 2, V.y - V.h / 2, V.x + V.w / 2, V.y + V.h / 2)]);
		pared.position.z = z;
		raiz.add(pared);
		const piso = ladrillos(6.4, 6, ['#F9E7C6', '#F3DAB2', '#F6E0BC'], '#D8B98B', 5, 0.34);
		piso.rotation.x = -Math.PI / 2;
		piso.position.set(0, 0, 1.5);
		raiz.add(piso);
		const o = new Obra();
		// zócalo, moldura y paredes de los lados
		o.caja('#4F9F9B', 2.6, 0.26, 0.08, -0.6, 0.13, z + 0.04).caja('#4F9F9B', 0.6, 0.26, 0.08, 2.08, 0.13, z + 0.04);
		o.caja('#FFF1D0', 6, 0.1, 0.06, 0, 2.86, z + 0.03);
		for (const l of [-1, 1]) o.caja(l < 0 ? '#7CC9C1' : '#74BFB8', 0.12, 6.2, 3.0, l * 2.16, 3.1, 0).caja('#4F9F9B', 0.16, 0.26, 3.0, l * 2.12, 0.13, 0).caja('#FFF1D0', 0.15, 0.1, 3.0, l * 2.12, 2.86, 0);
		// tubería del techo
		o.cil('#F2A65A', 0.05, 0.05, 6, 0, 4.86, z + 0.16, 10, [0, 0, Math.PI / 2]).cil('#D98B3E', 0.07, 0.07, 0.1, -1.2, 4.86, z + 0.16, 10, [0, 0, Math.PI / 2]).cil('#D98B3E', 0.07, 0.07, 0.1, 0.9, 4.86, z + 0.16, 10, [0, 0, Math.PI / 2]);
		// pasillo detrás de la puerta
		o.caja('#FFD98F', 3.2, 3.4, 0.06, px, 1.7, -3.5).caja('#E8A95A', 3.2, 0.9, 0.08, px, 0.45, -3.47).caja('#C98A5A', 3.2, 0.02, 2.0, px, -0.005, -2.5);
		// marco de la puerta y de la ventana
		for (const l of [-1, 1]) o.caja('#4A5A8C', 0.1, alto + 0.1, 0.14, px + l * (medio + 0.05), alto / 2, z + 0.02);
		o.caja('#4A5A8C', medio * 2 + 0.2, 0.12, 0.16, px, alto + 0.06, z + 0.02);
		o.caja('#FFF1D0', V.w + 0.24, 0.12, 0.2, V.x, V.y - V.h / 2 - 0.06, z + 0.08).caja('#FFF1D0', V.w + 0.24, 0.12, 0.14, V.x, V.y + V.h / 2 + 0.06, z + 0.05);
		for (const l of [-1, 1]) o.caja('#F2DDB4', 0.12, V.h, 0.14, V.x + l * (V.w / 2 + 0.06), V.y, z + 0.05);
		for (const k of [-0.27, 0, 0.27]) o.cil('#4A5670', 0.026, 0.026, V.h, V.x + k, V.y, z - 0.02, 8);
		// litera
		const {bajo, alto: arriba, z: zc, x0, x1} = CAMA;
		const FIERRO = '#F2785C';
		const OSC = '#D65E45';
		for (const x of [x0, x1]) for (const d of [-0.46, 0.46]) o.cil(FIERRO, 0.045, 0.045, arriba + 0.52, x, (arriba + 0.52) / 2, zc + d, 10).mas(bola(0.065, 2, 0, 1), '#FFC93C', [x, arriba + 0.55, zc + d]);
		const mx = (x0 + x1) / 2;
		const L = x1 - x0;
		for (const [y, c] of [[bajo, '#FFF6E2'], [arriba, '#FFF6E2']] as [number, string][]) {
			o.caja(OSC, L, 0.09, 0.07, mx, y - 0.23, zc + 0.46).caja(OSC, L, 0.09, 0.07, mx, y - 0.23, zc - 0.46).caja(c, L - 0.1, 0.17, 0.9, mx, y - 0.1, zc);
			for (let i = 0; i < 7; i++) o.caja('#8CC4F0', 0.07, 0.172, 0.904, x0 + 0.25 + i * 0.31, y - 0.1, zc);
		}
		o.caja(FIERRO, 0.05, 0.05, 0.92, x0, arriba + 0.3, zc).caja(FIERRO, 0.05, 0.05, 0.92, x1, arriba + 0.3, zc);
		// baranda de adelante y escalera
		o.caja(FIERRO, L, 0.055, 0.05, mx, arriba + 0.24, zc + 0.46);
		for (const x of [x0 + 0.6, mx, x1 - 0.6]) o.caja(FIERRO, 0.04, 0.3, 0.04, x, arriba + 0.1, zc + 0.46);
		for (let i = 0; i < 5; i++) o.caja('#FFC93C', 0.05, 0.05, 0.36, x1 + 0.02, 0.38 + i * 0.36, zc + 0.02);
		// almohada de arriba y repisa con estambres
		o.caja('#FFFFFF', 0.36, 0.14, 0.5, x0 + 0.26, arriba + 0.05, zc - 0.1);
		o.caja('#C98A4B', 0.95, 0.05, 0.24, -1.32, 3.78, z + 0.14);
		raiz.add(o.fin());
		// ventana: de día y de noche
		const pinta = (dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
			const m = letrero(V.w + 0.2, V.h + 0.2, dibuja, 300);
			const k = m.material as THREE.MeshBasicMaterial;
			k.transparent = false;
			k.fog = false;
			m.position.set(V.x, V.y, z - 0.25);
			return m;
		};
		this.cieloDia = pinta((c, W, H) => {
			const f = c.createLinearGradient(0, 0, 0, H);
			f.addColorStop(0, '#46B4F2');
			f.addColorStop(1, '#C9F0F7');
			c.fillStyle = f;
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#FFFFFF';
			for (const [x, y, r] of [[0.3, 0.72, 0.1], [0.42, 0.66, 0.13], [0.56, 0.72, 0.1]]) {
				c.beginPath();
				c.arc(x * W, y * H, r * W, 0, TAU);
				c.fill();
			}
			c.fillStyle = '#FFD84A';
			c.beginPath();
			c.arc(W * 0.7, H * 0.32, W * 0.14, 0, TAU);
			c.fill();
		});
		this.cieloNoche = new THREE.Group();
		this.cieloNoche.add(pinta((c, W, H) => {
			const f = c.createLinearGradient(0, 0, 0, H);
			f.addColorStop(0, '#1C1A5A');
			f.addColorStop(1, '#6A48BE');
			c.fillStyle = f;
			c.fillRect(0, 0, W, H);
			c.fillStyle = '#FFF6D8';
			for (const [x, y, r] of [[0.22, 0.3, 4], [0.35, 0.72, 3], [0.82, 0.7, 4], [0.5, 0.2, 3], [0.18, 0.6, 2.5]]) {
				c.beginPath();
				c.arc(x * W, y * H, r, 0, TAU);
				c.fill();
			}
		}));
		this.luna = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), bas('#FFF1C4', {fog: false}));
		this.luna.position.set(V.x + 0.14, V.y + 0.06, z - 0.24);
		const hl = brillo('#FFE9B0', 1.0, 0.6);
		hl.position.set(V.x + 0.14, V.y + 0.06, z - 0.235);
		this.cieloNoche.add(this.luna, hl);
		raiz.add(this.cieloDia, this.cieloNoche);
		// chorro de luna que entra por la ventana
		this.rayoLuna = haz(0.35, 1.0, 4.2, '#8FA6FF', 0.075);
		this.rayoLuna.position.set(0.72, 1.75, -0.75);
		this.rayoLuna.rotation.set(-0.42, 0, -0.3);
		raiz.add(this.rayoLuna);
		// puerta de rejas que corre
		const p = new Obra();
		for (let i = 0; i < 6; i++) p.cil('#56669C', 0.026, 0.026, alto - 0.06, -medio + 0.08 + i * 0.176, alto / 2, 0, 9);
		for (const y of [0.12, 1.2, alto - 0.1]) p.caja('#4A5A8C', medio * 2, 0.07, 0.06, 0, y, 0);
		p.caja('#FFC93C', 0.17, 0.24, 0.09, -medio + 0.14, 1.2, 0.03).caja(TINTA, 0.035, 0.08, 0.02, -medio + 0.14, 1.18, 0.08);
		this.hoja.add(p.fin());
		this.hoja.position.set(px, 0, z - 0.07);
		raiz.add(this.hoja);
		// lámpara
		const la = new Obra();
		la.cil('#4A5670', 0.012, 0.012, 1.4, 0, 0.82, 0, 6).mas(new THREE.ConeGeometry(0.3, 0.24, 22, 1, true), '#FF8FA8', [0, 0.1, 0]);
		const lamp = la.fin();
		lamp.position.set(-0.15, 4.12, -0.55);
		(lamp.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
		const bom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), bas('#FFF6D0'));
		bom.position.set(-0.15, 4.08, -0.55);
		this.foco = brillo('#FFE9A8', 0.95, 0.4);
		this.foco.position.set(-0.15, 4.05, -0.4);
		raiz.add(lamp, bom, this.foco);
		// cuadrito bordado: hogar dulce hogar
		const cu = letrero(0.98, 0.72, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 26);
			c.fillStyle = TINTA;
			c.fill();
			ARCOIRIS.forEach((q, i) => {
				redondo(c, 13 + i * 5, 13 + i * 5, W - 26 - i * 10, H - 26 - i * 10, 22 - i * 2);
				c.fillStyle = q;
				c.fill();
			});
			redondo(c, 44, 44, W - 88, H - 88, 12);
			c.fillStyle = '#FFF9EC';
			c.fill();
			letra(c, 'HOGAR,', W / 2, H * 0.32, H * 0.17, '#D1477A');
			letra(c, 'DULCE', W / 2, H * 0.51, H * 0.17, '#D1477A');
			letra(c, 'HOGAR', W / 2, H * 0.7, H * 0.17, '#D1477A');
		}, 340);
		cu.position.set(-0.46, 3.4, z + 0.02);
		cu.rotation.z = -0.05;
		raiz.add(cu);
		// rayitas de los días
		const ra = letrero(0.9, 0.62, (c, W) => {
			const r = azar(4);
			c.strokeStyle = 'rgba(255,255,255,0.95)';
			c.lineWidth = 9;
			c.lineCap = 'round';
			for (let j = 0; j < 2; j++)
				for (let i = 0; i < 3 - j; i++) {
					const x = 26 + i * W * 0.32;
					const y = 24 + j * 92;
					for (let k = 0; k < 4; k++) {
						c.beginPath();
						c.moveTo(x + k * 16 + r() * 4, y + r() * 6);
						c.lineTo(x + k * 16 + r() * 4, y + 58 + r() * 6);
						c.stroke();
					}
					c.beginPath();
					c.moveTo(x - 10, y + 50);
					c.lineTo(x + 60, y + 10);
					c.stroke();
				}
		}, 300);
		ra.position.set(-1.3, 4.36, z + 0.02);
		raiz.add(ra);
		// reloj sobre la puerta
		const re = letrero(0.5, 0.5, (c, W) => {
			c.beginPath();
			c.arc(W / 2, W / 2, W * 0.48, 0, TAU);
			c.fillStyle = TINTA;
			c.fill();
			c.beginPath();
			c.arc(W / 2, W / 2, W * 0.43, 0, TAU);
			c.fillStyle = '#FFC93C';
			c.fill();
			c.beginPath();
			c.arc(W / 2, W / 2, W * 0.35, 0, TAU);
			c.fillStyle = '#FFFDF5';
			c.fill();
			c.strokeStyle = TINTA;
			c.lineWidth = 7;
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * TAU;
				c.beginPath();
				c.moveTo(W / 2 + Math.cos(a) * W * 0.3, W / 2 + Math.sin(a) * W * 0.3);
				c.lineTo(W / 2 + Math.cos(a) * W * 0.25, W / 2 + Math.sin(a) * W * 0.25);
				c.stroke();
			}
		}, 360);
		re.position.set(0.36, 3.42, z + 0.03);
		raiz.add(re);
		this.manecillas = [new THREE.Group(), new THREE.Group()];
		this.manecillas.forEach((m, i) => {
			m.add(malla(trazo([[0, -0.02], [0, i ? 0.14 : 0.095]], i ? 0.018 : 0.026), PE.de(i ? '#E0263C' : TINTA), 0));
			m.position.set(0.36, 3.42, z + 0.036 + i * 0.003);
			raiz.add(m);
		});
		// estambres en la repisa y canasta con la bufanda que no se acaba
		ARCOIRIS.forEach((q, i) => {
			const g = new THREE.Group();
			g.add(fig(sElipse(0.095, 0.095), q, 0, 0.018));
			for (const s of [-0.05, 0, 0.05]) g.add(malla(trazo(arco([-0.075, s], [0, s + 0.035], [0.075, s], 8), 0.01), PE.de('#FFFFFF', 0.6), 1));
			g.position.set(-1.7 + i * 0.155, 3.9 + (i % 2) * 0.012, z + 0.2 + i * 0.012);
			raiz.add(g);
			this.estambres.push(g);
		});
		// cobija de parches
		this.hacerCobija();
		raiz.add(this.cobija);
		// tapete tejido
		const ta = new THREE.Group();
		ARCOIRIS.forEach((q, i) => {
			const m = new THREE.Mesh(new THREE.CircleGeometry(0.92 - i * 0.135, 40), lam(q));
			m.rotation.x = -Math.PI / 2;
			m.scale.y = 0.62;
			m.position.y = 0.004 + i * 0.0014;
			m.receiveShadow = true;
			ta.add(m);
		});
		ta.position.set(0.55, 0, 0.75);
		raiz.add(ta);
		// luces
		this.sol.position.set(-3, 7, 7);
		this.sol.target.position.set(0, 1, -0.5);
		this.sol.castShadow = true;
		this.sol.shadow.mapSize.set(2048, 2048);
		this.sol.shadow.bias = -0.0006;
		this.sol.shadow.normalBias = 0.02;
		const c = this.sol.shadow.camera;
		c.left = c.bottom = -4;
		c.right = c.top = 4;
		c.near = 0.5;
		c.far = 30;
		raiz.add(this.hemi, this.sol, this.sol.target);
		this.luz(0);
		this.puerta(0);
		this.hora(10, 8);
	}
	private hacerCobija() {
		const W = 1.36;
		const ps: P2[] = [[-W / 2, -0.34]];
		for (let i = 0; i <= 10; i++) {
			const k = i / 10;
			ps.push([-W / 2 + W * k, 0.2 + 0.09 * Math.sin(k * Math.PI) + 0.025 * Math.sin(i * 2.3)]);
		}
		ps.push([W / 2, -0.34]);
		for (let i = 7; i > 0; i--) ps.push([-W / 2 + (W * i) / 8, -0.34 - (i % 2 ? 0.035 : 0)]);
		const s = sPuntos(ps);
		const g = fig(s, '#FFF1D0', 0, 0.026, true);
		const r = azar(7);
		for (let i = 0; i < 5; i++)
			for (let j = 0; j < 2; j++) {
				const x = -W / 2 + 0.145 + i * 0.268;
				const y = -0.18 + j * 0.245;
				g.add(malla(geo(sPuntos([[x - 0.12, y - 0.11], [x + 0.12, y - 0.11], [x + 0.12, y + 0.11], [x - 0.12, y + 0.11]])), PE.de(ARCOIRIS[(i * 2 + j * 3 + Math.floor(r() * 2)) % 6]), 1), malla(trazo([[x - 0.06, y - 0.05], [x + 0.06, y + 0.05]], 0.012), PE.de('#FFFFFF', 0.7), 1.3), malla(trazo([[x - 0.06, y + 0.05], [x + 0.06, y - 0.05]], 0.012), PE.de('#FFFFFF', 0.7), 1.3));
			}
		this.cobija.add(g);
		this.cobija.position.set(-0.28, CAMA.bajo + 0.12, CAMA.z + 0.53);
	}
	/** 0 cerrada, 1 abierta */
	puerta(k: number) {
		this.hoja.position.x = PUERTA.x + k * (PUERTA.medio * 2 + 0.06);
	}
	/** hora del reloj, en horas y minutos */
	hora(h: number, m: number) {
		this.manecillas[0].rotation.z = -((h + m / 60) / 12) * TAU;
		this.manecillas[1].rotation.z = -(m / 60) * TAU;
	}
	/** 0 de día, 1 de noche */
	luz(k: number) {
		const de = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), k);
		this.hemi.color.copy(de('#FFFFFF', '#9FA8F2'));
		this.hemi.groundColor.copy(de('#A8D8D2', '#4F5FA8'));
		this.hemi.intensity = 2.1 - 0.75 * k;
		this.sol.color.copy(de('#FFF0D8', '#C4CCFF'));
		this.sol.intensity = 1.9 - 0.95 * k;
		this.cieloDia.visible = k < 0.5;
		this.cieloNoche.visible = !this.cieloDia.visible;
		this.rayoLuna.visible = k > 0.5;
		(this.foco.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - 0.75 * k);
	}
}
