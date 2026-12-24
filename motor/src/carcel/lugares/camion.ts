import * as THREE from 'three';
import {bola, lam, TAU, type V3} from '../../coco/base';
import {type P2, sCaja, sElipse, sPuntos, TINTA, trazo} from '../../banco/figuras';
import {cielo, type Lugar, luces, nube} from '../../banco/escenarios';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {arbol, fig, jardin, monton, PE} from './comun';

/* El camión de la lavandería: por un lado abierto se ve la ropa y a Memo escondido. El mundo corre; el camión se queda. */

/** piso de la caja, tina de ropa y pared donde se pega la ventosa */
export const CAJA = {piso: 0.86, x0: -2.02, x1: 0.62, alto: 3.12, z: 0.16};
export const TINA = {x: -0.86, z: -0.42, w: 1.3, alto: 0.74};
export const VENTOSA: V3 = [0.4, 1.72, 0.2];

export class Camion implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#D3EEF6', 28, 95);
	/** lo que corre: cerros, árboles, garita */
	private lejos = new THREE.Group();
	private cerca = new THREE.Group();
	private rayas = new THREE.Group();
	/** todo el camión: brinca con los baches */
	camion = new THREE.Group();
	private ruedas: THREE.Group[] = [];
	/** ropa que tapa a Memo cuando se esconde */
	tapa = new THREE.Group();
	private pluma = new THREE.Group();
	private humo: THREE.Mesh[] = [];
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#2E9BE6'], [0.45, '#6CC7F2'], [0.72, '#C6ECF6'], [1, '#FFF3D2']], 90, 56, -34, 12));
		raiz.add(nube(-3.0, 6.6, -16, 1.3, 2), nube(3.4, 8.2, -18, 1.5, 5), nube(-0.6, 10.6, -19, 1.7, 9));
		// cerros y árboles lejanos (dan la vuelta cada 12 m)
		const o = new Obra();
		for (let i = -2; i <= 2; i++) {
			o.mas(new THREE.SphereGeometry(5, 28, 14), '#8FD68A', [i * 6, -3.4, -10]).mas(new THREE.SphereGeometry(4, 24, 12), '#7CC97C', [i * 6 + 3, -2.7, -8.4]);
			arbol(o, i * 6 - 1.6, -6.4, 1.7, 1);
			arbol(o, i * 6 + 1.9, -6.0, 1.35, 2, ['#5FBE6E', '#7DD184', '#4FAF63']);
		}
		this.lejos.add(o.fin(false));
		raiz.add(this.lejos);
		// muro de la cárcel, pasto y flores de la orilla (cada 6 m)
		const c = new Obra();
		for (let i = -3; i <= 3; i++) {
			const x = i * 6;
			c.caja('#F2B8A0', 6, 1.5, 0.3, x, 0.75, -4.4).caja('#FBE6C6', 6, 0.14, 0.44, x, 1.55, -4.4).caja('#D98F7E', 6, 0.3, 0.36, x, 0.15, -4.4);
			for (let j = 0; j < 6; j++) c.caja('#FBE6C6', 0.36, 0.2, 0.34, x - 2.5 + j, 1.7, -4.4);
			c.caja('#E8A590', 0.7, 2.1, 0.5, x, 1.05, -4.38).caja('#FBE6C6', 0.86, 0.14, 0.62, x, 2.14, -4.38);
			c.mas(bola(0.42, 2, 0.16, i + 5), '#48A866', [x + 1.7, 0.28, -3.7]).mas(bola(0.32, 2, 0.16, i + 9), '#56B672', [x + 2.2, 0.2, -3.6]).mas(bola(0.36, 2, 0.16, i + 12), '#3E9A5C', [x - 1.9, 0.24, -3.7]);
		}
		this.cerca.add(c.fin(false));
		raiz.add(this.cerca);
		// suelo: pasto, banqueta y calle
		const s = new Obra();
		s.caja('#74C67C', 40, 0.1, 5, 0, -0.06, -4.6).caja('#EFE3CC', 40, 0.12, 0.5, 0, -0.02, -1.95).caja('#7F86A8', 40, 0.1, 3.7, 0, -0.06, 0.15).caja('#EFE3CC', 40, 0.12, 0.4, 0, -0.02, 2.1).caja('#74C67C', 40, 0.1, 5, 0, -0.06, 4.8);
		raiz.add(s.fin());
		const r = new Obra();
		for (let i = -8; i <= 8; i++) r.caja('#FFF6E2', 0.72, 0.012, 0.09, i * 1.5, -0.002, 1.35);
		this.rayas.add(r.fin(false));
		raiz.add(this.rayas);
		jardin(raiz, -3, 3, 2.35, 3.4, 26, 6);
		this.hacerCamion();
		raiz.add(this.camion);
		// garita con su pluma y letrero de alto (llega cuando el camión frena)
		const g = new Obra();
		g.cil('#4A5A8C', 0.07, 0.07, 1.15, 0, 0.57, 0, 12).mas(bola(0.12, 2, 0, 1), '#FF5D5D', [0, 1.2, 0]);
		const base = g.fin();
		this.pluma.add(base);
		const p = new Obra();
		for (let i = 0; i < 9; i++) p.caja(i % 2 ? '#FFFFFF' : '#FF4D5E', 0.1, 0.13, 0.27, 0, 0, 0.13 + i * 0.27);
		const brazo = p.fin();
		brazo.position.set(-0.02, 1.0, 0.05);
		brazo.rotation.y = -0.5;
		this.pluma.add(brazo);
		raiz.add(this.pluma);
		luces(raiz, '#FFFFFF', '#B9DDA8', 2.15, '#FFF1D6', 2.2, [-3.5, 8, 8], [-0.3, 1, 0], 4.2);
	}
	private hacerCamion() {
		const {piso, x0, x1, alto, z} = CAJA;
		const c = this.camion;
		const o = new Obra();
		const MENTA = '#57CDBF';
		const MO = '#36A99D';
		const xm = (x0 + x1) / 2;
		const L = x1 - x0;
		// caja por dentro
		o.caja('#FBE3B4', L, alto - piso, 0.06, xm, (alto + piso) / 2, -1.2).caja('#F0CF94', L, 0.08, 1.36, xm, piso - 0.04, -0.52).caja('#F5D9A2', 0.06, alto - piso, 1.36, x0 + 0.03, (alto + piso) / 2, -0.52).caja('#F5D9A2', 0.06, alto - piso, 1.36, x1 - 0.03, (alto + piso) / 2, -0.52);
		for (let i = 0; i < 5; i++) o.caja('#EBC884', 0.05, alto - piso, 0.03, x0 + 0.35 + i * 0.48, (alto + piso) / 2, -1.16);
		o.caja(MENTA, L + 0.1, 0.12, 1.5, xm, alto + 0.06, -0.52).caja('#FFFFFF', L + 0.14, 0.05, 1.54, xm, alto + 0.145, -0.52);
		// chasis, salpicaderas
		o.caja('#3C4468', L + 1.15, 0.16, 1.1, xm + 0.5, 0.66, -0.5).caja('#2B3152', 0.24, 0.12, 1.2, x0 - 0.05, 0.6, -0.5);
		// cabina
		const cx = x1 + 0.6;
		o.caja('#FF8A5C', 1.06, 1.02, 1.3, cx, 1.18, -0.5).caja('#FF8A5C', 0.78, 0.86, 1.24, cx - 0.12, 2.06, -0.5).caja('#FFFFFF', 0.86, 0.09, 1.32, cx - 0.12, 2.52, -0.5).caja('#FFFFFF', 1.08, 0.1, 1.33, cx, 1.02, -0.5);
		o.caja('#E9EDF5', 0.12, 0.2, 1.36, cx + 0.56, 0.72, -0.5).caja('#C96238', 0.03, 0.9, 0.01, cx - 0.36, 1.2, 0.152).caja('#FFF6E2', 0.16, 0.04, 0.04, cx - 0.2, 1.36, 0.17);
		c.add(o.fin());
		// ventana de la cabina con reflejo, faro que sonríe
		const v = fig(sPuntos([[-0.27, -0.27], [0.27, -0.27], [0.24, 0.27], [-0.27, 0.27]]), '#BDEBFA', 0, 0.03);
		v.add(malla(trazo([[-0.12, -0.18], [0.06, 0.18]], 0.05), PE.de('#FFFFFF', 0.8), 1), malla(trazo([[0.02, -0.18], [0.16, 0.1]], 0.025), PE.de('#FFFFFF', 0.8), 1));
		v.position.set(cx - 0.12, 2.1, 0.135);
		const fa = fig(sElipse(0.1, 0.12), '#FFF1A8', 0, 0.026);
		fa.position.set(cx + 0.4, 1.0, 0.18);
		c.add(v, fa);
		// ruedas
		for (const x of [x0 + 0.52, x1 - 0.42, cx + 0.12]) {
			const g = new THREE.Group();
			const w = new Obra();
			w.cil('#23263A', 0.36, 0.36, 0.26, 0, 0, 0, 26, [Math.PI / 2, 0, 0]).cil('#E9EDF5', 0.2, 0.2, 0.28, 0, 0, 0, 20, [Math.PI / 2, 0, 0]).cil('#FF8A5C', 0.075, 0.075, 0.3, 0, 0, 0, 12, [Math.PI / 2, 0, 0]);
			for (let i = 0; i < 5; i++) {
				const a = (i / 5) * TAU;
				w.cil('#8C94B8', 0.03, 0.03, 0.29, Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0, 8, [Math.PI / 2, 0, 0]);
			}
			g.add(w.fin());
			g.position.set(x, 0.36, 0.0);
			c.add(g);
			this.ruedas.push(g);
		}
		// costado con hueco redondeado: así se ve lo de adentro
		const h = new THREE.Path();
		const hx0 = x0 + 0.16;
		const hx1 = x1 - 0.46;
		const hy0 = piso + 0.06;
		const hy1 = alto - 0.52;
		const r = 0.24;
		h.moveTo(hx0 + r, hy0);
		h.lineTo(hx1 - r, hy0);
		h.quadraticCurveTo(hx1, hy0, hx1, hy0 + r);
		h.lineTo(hx1, hy1 - r);
		h.quadraticCurveTo(hx1, hy1, hx1 - r, hy1);
		h.lineTo(hx0 + r, hy1);
		h.quadraticCurveTo(hx0, hy1, hx0, hy1 - r);
		h.lineTo(hx0, hy0 + r);
		h.quadraticCurveTo(hx0, hy0, hx0 + r, hy0);
		const sh = new THREE.Shape([new THREE.Vector2(x0, piso - 0.16), new THREE.Vector2(x1, piso - 0.16), new THREE.Vector2(x1, alto), new THREE.Vector2(x0, alto)]);
		sh.holes.push(h);
		const panel = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), lam(MENTA));
		panel.position.z = z;
		panel.receiveShadow = true;
		// orilla del hueco
		const pts = h.getPoints(16).map((p): P2 => [p.x, p.y]);
		const orilla = malla(trazo([...pts, pts[0]], 0.075), PE.de(TINTA), 0);
		orilla.position.z = z + 0.003;
		const orilla2 = malla(trazo([...pts, pts[0]], 0.036), PE.de('#FFFFFF'), 0);
		orilla2.position.z = z + 0.006;
		c.add(panel, orilla, orilla2);
		const f = new Obra();
		f.caja(MO, L, 0.08, 0.03, xm, piso - 0.13, z + 0.005).caja('#FFFFFF', 0.05, alto - piso + 0.16, 0.03, x0 + 0.02, (alto + piso) / 2 - 0.08, z + 0.004).caja('#FFFFFF', 0.05, alto - piso + 0.16, 0.03, x1 - 0.02, (alto + piso) / 2 - 0.08, z + 0.004);
		c.add(f.fin(false));
		const le = letrero(L - 0.16, 0.46, (k, W, H) => {
			// burbujas y nombre
			for (const [x, y, q] of [[0.045, 0.42, 0.24], [0.1, 0.74, 0.15], [0.955, 0.55, 0.25], [0.9, 0.22, 0.13]]) {
				k.beginPath();
				k.arc(x * W, y * H, q * H, 0, TAU);
				k.fillStyle = 'rgba(255,255,255,0.85)';
				k.fill();
				k.beginPath();
				k.arc(x * W - q * H * 0.3, y * H - q * H * 0.3, q * H * 0.24, 0, TAU);
				k.fillStyle = '#FFFFFF';
				k.fill();
				k.strokeStyle = '#2C8F86';
				k.lineWidth = 5;
				k.beginPath();
				k.arc(x * W, y * H, q * H, 0, TAU);
				k.stroke();
			}
			k.lineJoin = 'round';
			k.font = `900 ${H * 0.66}px InterDisplay`;
			k.textAlign = 'center';
			k.textBaseline = 'middle';
			k.strokeStyle = '#1F6F68';
			k.lineWidth = 16;
			k.strokeText('LAVANDERÍA', W / 2, H * 0.54);
			letra(k, 'LAVANDERÍA', W / 2, H * 0.54, H * 0.66, '#FFFFFF');
		}, 330);
		le.position.set(xm, alto - 0.28, z + 0.012);
		c.add(le);
		// ropa por el piso y al fondo
		const m1 = monton(1.9, 0.62, 3, 8);
		m1.position.set(-0.95, piso + 0.02, -1.0);
		m1.scale.setScalar(1.25);
		const m2 = monton(0.8, 0.3, 11, 4);
		m2.position.set(-0.12, piso + 0.06, -0.3);
		c.add(m1, m2);
		// tendedero al fondo
		// tina: el frente tapa a Memo; el montón sale por arriba
		const T = TINA;
		const tina = new THREE.Group();
		const fr = fig(sPuntos([[-T.w / 2 + 0.07, 0], [T.w / 2 - 0.07, 0], [T.w / 2, T.alto], [-T.w / 2, T.alto]]), '#5AA9E6', 0, 0.03, true);
		for (const y of [0.16, 0.32, 0.48]) fr.add(malla(trazo([[-T.w / 2 + 0.09, y], [T.w / 2 - 0.09, y]], 0.018), PE.de('#3E8ACB'), 1));
		fr.add(fig(sCaja(T.w + 0.1, 0.1, 0.04, 0, T.alto), '#8CCBF5', 1.4, 0.026));
		const et = letrero(0.78, 0.24, (k, W, H) => {
			redondo(k, 4, 4, W - 8, H - 8, 18);
			k.fillStyle = TINTA;
			k.fill();
			redondo(k, 12, 12, W - 24, H - 24, 12);
			k.fillStyle = '#FFF6E2';
			k.fill();
			letra(k, 'ROPA SUCIA', W / 2, H * 0.54, H * 0.5, '#D1477A');
		}, 360);
		et.position.set(0, 0.36, 0.008);
		fr.add(et);
		tina.add(fr);
		for (const l of [-1, 1]) {
			const q = fig(sElipse(0.075, 0.075), '#3C4468', 2, 0.02);
			q.position.x = l * 0.46;
			q.position.y = -0.03;
			tina.add(q);
		}
		tina.position.set(T.x, piso + 0.09, T.z + 0.2);
		const orillaRopa = monton(1.12, 0.2, 5, 5);
		orillaRopa.position.set(T.x, piso + 0.06 + T.alto, T.z + 0.17);
		const atrasRopa = monton(1.1, 0.34, 8, 3);
		atrasRopa.position.set(T.x, piso + 0.02 + T.alto, T.z - 0.24);
		c.add(atrasRopa, orillaRopa, tina);
		// lo que lo tapa cuando se agacha
		const tp = monton(0.98, 0.42, 14, 6);
		this.tapa.add(tp);
		this.tapa.position.set(T.x, piso + T.alto + 0.02, T.z + 0.1);
		c.add(this.tapa);
	}
	/** cuánto lleva recorrido (metros), qué tan lejos queda la garita y si va brincando */
	poner(recorre: number, garita: number, t: number, brinca = 1) {
		const mod = (x: number, m: number) => ((x % m) + m) % m;
		this.lejos.position.x = -mod(recorre * 0.25, 6);
		this.cerca.position.x = -mod(recorre, 6);
		this.rayas.position.x = -mod(recorre, 1.5);
		for (const r of this.ruedas) r.rotation.z = -recorre / 0.36;
		this.camion.position.y = brinca * (0.022 * Math.abs(Math.sin(t * 13)) + 0.012 * Math.sin(t * 29));
		this.camion.rotation.z = brinca * 0.006 * Math.sin(t * 11);
		this.pluma.position.set(2.05 + garita, 0, -1.15);
		this.pluma.visible = garita < 6;
	}
}
