import * as THREE from 'three';
import {sEstrella} from '../../banco/elenco';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla, pieza, type Pinturas} from '../../banco/monito';
import {sCorazon} from '../../carcel/elenco';
import {TAU} from '../../coco/base';
import {clamp, lerp} from '../../util';
import {DORADO, linea, nube, vuelta} from '../elenco';
import {billetito, caraFea} from './billete';

/* Cosas del caso 3: el helado de Memo, el avioncito de papel, la caja registradora, los naipes, el mazo del juez,
   la imprenta de sombras, el carrito, el taxi y la balanza. */

const NEGRO = '#2A2633';

/** cono de tres bolas con cereza. El origen es donde se agarra */
export class Helado {
	g = new THREE.Group();
	private bolas: THREE.Group[] = [];
	private y = [0.185, 0.29, 0.383];
	constructor(p: Pinturas) {
		const cono = pieza(p, sPuntos([[-0.092, 0.135], [0.092, 0.135], [0.012, -0.125], [-0.012, -0.125]]), '#E8A95A', 0, 0.018, TINTA, true);
		for (const [a, b] of [[[-0.05, 0.13], [0.03, -0.06]], [[0.0, 0.13], [0.05, 0.015]], [[0.05, 0.13], [-0.03, -0.06]], [[0.0, 0.13], [-0.05, 0.015]]] as [P2, P2][]) cono.add(malla(trazo([a, b], 0.009), p.de('#B8763A'), 1));
		cono.add(pieza(p, sCaja(0.205, 0.045, 0.018, 0, 0.135), '#F2BE72', 1.4, 0.015));
		this.g.add(cono);
		for (const [i, c, l] of [[0, '#8FE3C0', '#C4F5E0'], [1, '#FFF1C9', '#FFFFFF'], [2, '#FF8FB8', '#FFC2D8']] as [number, string, string][]) {
			const k = 1 - i * 0.09;
			const b = pieza(p, sSuave(Array.from({length: 18}, (_, j): P2 => {
				const a = (j / 18) * TAU;
				const q = a > Math.PI ? 1 + 0.09 * Math.sin(a * 6) : 1;
				return [Math.cos(a) * 0.105 * k * q, Math.sin(a) * 0.088 * k * q];
			}), 80, 0.5), c, 3 + i * 1.4, 0.018, TINTA, true);
			b.add(malla(trazo(arco([-0.066 * k, 0.018], [-0.05 * k, 0.056], [-0.008, 0.062 * k], 7), 0.018), p.de(l), 1.4));
			if (i === 2) b.add(malla(trazo(arco([0.0, 0.1], [0.012, 0.15], [0.05, 0.165], 6), 0.014), p.de('#3F8F4A'), 0.4), pieza(p, sElipse(0.034, 0.033, 0, 0.096), '#E8304A', 1.6, 0.013), malla(geo(sElipse(0.009, 0.009, -0.011, 0.108)), p.de('#FFFFFF'), 2.6));
			if (i === 1) for (const [x, y] of [[-0.03, -0.01], [0.03, 0.02], [0.045, -0.03], [-0.055, 0.03]]) b.add(malla(geo(sElipse(0.009, 0.009, x, y)), p.de('#7A4A2E'), 1.4));
			this.bolas.push(b);
			this.g.add(b);
		}
		this.quedan(3);
	}
	/** cuántas bolas le quedan, y cuánto tiembla la de arriba */
	quedan(n: number, tiembla = 0) {
		this.bolas.forEach((b, i) => {
			b.visible = i < n;
			b.position.set(i === n - 1 ? tiembla * 0.05 : 0, this.y[i], (3 + i * 1.4) * CAPA);
			b.rotation.z = i === n - 1 ? -tiembla * 0.4 : 0;
			b.scale.setScalar(1);
		});
	}
}
/** una sola bola de helado, para cuando se cae */
export function bolaHelado(p: Pinturas, c = '#FF8FB8') {
	const g = new THREE.Group();
	g.add(pieza(p, sElipse(0.1, 0.085), c, 0, 0.018, TINTA, true), malla(trazo(arco([-0.06, 0.016], [-0.045, 0.052], [-0.006, 0.058], 7), 0.017), p.de('#FFFFFF', 0.7), 1), pieza(p, sElipse(0.034, 0.033, 0, 0.09), '#E8304A', 1.2, 0.013));
	return g;
}

/** el billete doblado en avioncito: se le sigue viendo la cara */
export function avion(p: Pinturas) {
	const g = new THREE.Group();
	g.add(pieza(p, sPuntos([[-0.4, 0.17], [0.42, -0.02], [-0.3, -0.1]]), '#9FD283', 0, 0.02, TINTA, true));
	g.add(pieza(p, sPuntos([[-0.4, 0.17], [0.42, -0.02], [-0.2, -0.03]]), '#C9EBAE', 1.4, 0.016), pieza(p, sPuntos([[-0.2, -0.03], [0.42, -0.02], [-0.16, -0.17]]), '#B4DE96', 1.2, 0.016));
	g.add(malla(trazo([[-0.33, 0.135], [0.3, -0.004]], 0.009), p.de('#2F7A4A'), 2.8), malla(trazo([[-0.2, -0.005], [0.2, -0.012]], 0.008), p.de('#2F7A4A'), 2.8));
	const c = letrero(0.34, 0.34, (x, W, H) => caraFea(x, W / 2, H / 2, W / 0.34), 700);
	c.scale.setScalar(0.86);
	c.position.set(-0.13, 0.07, 3.4 * CAPA);
	c.rotation.z = -0.16;
	g.add(c);
	return g;
}

/** caja registradora de manivela: salta la banderita y se abre el cajón */
export class Registradora {
	g = new THREE.Group();
	private bandera = new THREE.Group();
	private cajon = new THREE.Group();
	private palanca = new THREE.Group();
	constructor(p: Pinturas) {
		const M = '#D94A5C';
		const b = this.bandera;
		b.add(malla(trazo([[0, -0.06], [0, 0.03]], 0.03), p.de(TINTA)));
		const l = letrero(0.27, 0.13, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 14);
			c.fill();
			c.fillStyle = '#FFFDF4';
			redondo(c, 8, 8, W - 16, H - 16, 9);
			c.fill();
			letra(c, '1.00', W / 2, H * 0.55, H * 0.66, '#C2385A');
		}, 620);
		l.position.set(0, 0.075, CAPA);
		b.add(l);
		b.position.set(0, 0.42, -2 * CAPA);
		this.g.add(b);
		this.palanca.add(malla(trazo([[0, 0], [0.09, 0.02], [0.1, 0.14]], 0.05), p.de(TINTA)), malla(trazo([[0, 0], [0.09, 0.02], [0.1, 0.14]], 0.024), p.de('#C9D3E6'), 0.4), pieza(p, sElipse(0.03, 0.036, 0.1, 0.16), NEGRO, 1, 0.012));
		this.palanca.position.set(0.24, 0.2, -1 * CAPA);
		this.g.add(this.palanca);
		this.g.add(pieza(p, sSuave([[-0.27, 0.0], [-0.27, 0.2], [-0.2, 0.36], [-0.15, 0.47], [0.15, 0.47], [0.2, 0.36], [0.27, 0.2], [0.27, 0.0]], 60, 0.16), M, 0, 0.024, TINTA, true));
		this.g.add(malla(geo(sSuave([[0.13, 0.02], [0.13, 0.2], [0.09, 0.45], [0.145, 0.45], [0.195, 0.35], [0.255, 0.2], [0.255, 0.02]], 40, 0.16)), p.de('#8E1F3A', 0.4), 1));
		this.g.add(pieza(p, sCaja(0.27, 0.075, 0.016, 0, 0.405), '#FFE9A8', 1.4, 0.014));
		for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) this.g.add(pieza(p, sElipse(0.021, 0.019, -0.093 + i * 0.062 + (j - 1) * 0.0, 0.315 - j * 0.056), ['#FFFDF4', '#FFD23F', '#8FE3C0'][(i + j) % 3], 1.6, 0.0095));
		this.cajon.add(pieza(p, sCaja(0.6, 0.12, 0.018, 0, 0.06), '#B8344A', 2, 0.024, TINTA, true), pieza(p, sElipse(0.036, 0.018, 0, 0.055), DORADO, 3, 0.012));
		this.g.add(this.cajon);
	}
	/** 0 cerrada, 1 ¡clin!: abierta */
	poner(k: number) {
		this.bandera.position.y = 0.42 + 0.11 * k;
		this.cajon.position.y = -0.028 * k;
		this.cajon.scale.set(1 + 0.1 * k, 1 + 0.16 * k, 1);
		this.palanca.rotation.z = -0.7 * Math.sin(Math.PI * clamp(k)) * (k < 1 ? 1 : 0);
	}
}

/** frasco de dulces */
export function frasco(p: Pinturas, cs = ['#FF5D6E', '#FFD23F', '#4FC07A', '#4F9DF0', '#FF8FB8'], k = 1) {
	const g = new THREE.Group();
	g.add(pieza(p, sSuave([[-0.13, 0.0], [-0.145, 0.16], [-0.12, 0.26], [0.12, 0.26], [0.145, 0.16], [0.13, 0.0]], 40, 0.25), '#E4F6FF', 0, 0.02, TINTA, true));
	for (let i = 0; i < 17; i++) {
		const f = Math.floor(i / 5);
		g.add(pieza(p, sElipse(0.027, 0.025, -0.095 + (i % 5) * 0.047 + (f % 2) * 0.01, 0.033 + f * 0.043), cs[(i * 3 + f) % cs.length], 0.6 + 0.02 * i, 0.008));
	}
	g.add(malla(trazo([[-0.115, 0.05], [-0.122, 0.19]], 0.016), p.de('#FFFFFF', 0.9), 3), pieza(p, sCaja(0.26, 0.05, 0.02, 0, 0.275), '#E8505B', 3, 0.018), pieza(p, sElipse(0.03, 0.026, 0, 0.318), '#E8505B', 2.4, 0.015));
	g.scale.setScalar(k);
	return g;
}

/** abanico de naipes; el origen es donde se agarran */
export function naipes(p: Pinturas, n = 4, k = 1, volteados = false) {
	const g = new THREE.Group();
	for (let i = 0; i < n; i++) {
		const c = new THREE.Group();
		c.add(pieza(p, sCaja(0.135, 0.19, 0.016, 0, 0.115), volteados ? '#C2385A' : '#FFFFFF', 0, 0.013));
		if (volteados) c.add(malla(trazo([[-0.045, 0.045], [0.045, 0.045], [0.045, 0.185], [-0.045, 0.185], [-0.045, 0.045]], 0.008), p.de('#FFC2D0'), 1), malla(geo(sEstrella(5, 0.03, 0.013, 0, 0.115)), p.de('#FFC2D0'), 1));
		else if (i % 2) c.add(malla(geo(sCorazon(0.034, 0, 0.115)), p.de('#E8304A'), 1), malla(geo(sCorazon(0.012, -0.045, 0.185)), p.de('#E8304A'), 1));
		else c.add(malla(geo(sPuntos([[0, 0.16], [0.034, 0.115], [0, 0.07], [-0.034, 0.115]])), p.de(NEGRO), 1), malla(geo(sPuntos([[-0.045, 0.2], [-0.034, 0.185], [-0.045, 0.17], [-0.056, 0.185]])), p.de(NEGRO), 1));
		c.rotation.z = -(i - (n - 1) / 2) * 0.32;
		c.position.z = i * 1.4 * CAPA;
		g.add(c);
	}
	g.scale.setScalar(k);
	return g;
}

/** mazo de juez */
export function mazo(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, -0.06], [0, 0.3]], 0.034, '#C98A4B', 0, 0.018));
	g.add(pieza(p, sCaja(0.27, 0.13, 0.03, 0, 0.36), '#A5643A', 1, 0.02, TINTA, true));
	for (const x of [-0.105, 0.105]) g.add(pieza(p, sCaja(0.045, 0.155, 0.014, x, 0.36), '#C98A4B', 2, 0.014));
	g.add(malla(trazo([[-0.06, 0.39], [0.05, 0.39]], 0.014), p.de('#D9A066'), 2.4));
	g.scale.setScalar(k);
	return g;
}

/** plato con galletitas */
export function galletas(p: Pinturas) {
	const g = new THREE.Group();
	for (const [x, y, r] of [[-0.1, 0.055, 0.056], [0.105, 0.05, 0.054], [0.0, 0.066, 0.06], [-0.045, 0.125, 0.052], [0.055, 0.122, 0.054]]) {
		const c = pieza(p, sElipse(r, r * 0.86, x, y), '#D9964B', y * 10, 0.015);
		for (const [a, b] of [[-0.02, 0.01], [0.018, 0.018], [0.004, -0.018]]) c.add(malla(geo(sElipse(0.009, 0.008, x + a, y + b)), p.de('#5A2F1C'), 1));
		g.add(c);
	}
	g.add(pieza(p, sSuave([[-0.21, 0.03], [0, 0.012], [0.21, 0.03], [0.13, -0.03], [0, -0.038], [-0.13, -0.03]], 40, 0.4), '#FFFFFF', 3, 0.017), malla(trazo(arco([-0.16, 0.008], [0, -0.012], [0.16, 0.008], 10), 0.01), p.de('#4F9DF0'), 4));
	return g;
}

/** taxi redondito de los años treinta, de lado */
export class Taxi {
	g = new THREE.Group();
	private caja = new THREE.Group();
	private rines: THREE.Group[] = [];
	constructor(p: Pinturas) {
		const c = this.caja;
		c.add(pieza(p, sSuave([[-1.0, 0.3], [-1.03, 0.52], [-0.88, 0.66], [-0.62, 0.74], [-0.52, 1.08], [-0.3, 1.2], [0.14, 1.2], [0.34, 1.06], [0.44, 0.76], [0.86, 0.72], [1.02, 0.56], [1.03, 0.3]], 110, 0.24), '#FFC93C', 0, 0.034, TINTA, true));
		c.add(malla(geo(sSuave([[-1.0, 0.3], [-1.02, 0.44], [1.02, 0.44], [1.03, 0.3]], 40, 0.2)), p.de('#E09A1F'), 1));
		for (const [a, b] of [[-0.47, -0.08], [0.0, 0.34]] as P2[]) c.add(pieza(p, sPuntos(a < -0.1 ? [[a, 0.8], [a + 0.05, 1.03], [a + 0.12, 1.09], [b, 1.09], [b, 0.8]] : [[a, 0.8], [a, 1.09], [b - 0.17, 1.09], [b - 0.06, 1.0], [b + 0.01, 0.8]]), '#BDEBFF', 1.2, 0.02));
		for (let i = 0; i < 16; i++) c.add(malla(geo(sCaja(0.055, 0.045, 0.002, -0.86 + i * 0.112, 0.645 + (i % 2) * 0.045)), p.de(NEGRO), 1.4));
		c.add(malla(trazo([[-0.04, 0.38], [-0.04, 0.78]], 0.014), p.de(TINTA), 1.6), malla(trazo([[0.02, 0.6], [0.1, 0.6]], 0.026), p.de(TINTA), 1.7));
		const l = letrero(0.42, 0.16, (x, W, H) => {
			x.fillStyle = TINTA;
			redondo(x, 0, 0, W, H, 14);
			x.fill();
			x.fillStyle = '#FFFDF4';
			redondo(x, 8, 8, W - 16, H - 16, 8);
			x.fill();
			letra(x, 'TAXI', W / 2, H * 0.56, H * 0.72, '#C2385A');
		}, 420);
		l.position.set(-0.1, 1.31, 0);
		c.add(l, pieza(p, sElipse(0.07, 0.08, 1.0, 0.56), '#FFF6C8', 1.6, 0.02), pieza(p, sCaja(0.2, 0.06, 0.02, 1.03, 0.32), '#C9D3E6', 1.8, 0.018), pieza(p, sCaja(0.18, 0.06, 0.02, -1.02, 0.32), '#C9D3E6', 1.8, 0.018));
		for (const x of [-0.6, 0.62]) {
			c.add(pieza(p, sSuave([[x - 0.33, 0.28], [x - 0.26, 0.5], [x, 0.6], [x + 0.26, 0.5], [x + 0.33, 0.28]], 40, 0.45), '#F0A92C', 1.6, 0.024));
			const r = new THREE.Group();
			r.add(pieza(p, sElipse(0.215, 0.215), '#3A3448', 0, 0.026), pieza(p, sElipse(0.125, 0.125), '#FFFFFF', 1, 0.014), pieza(p, sElipse(0.06, 0.06), '#C9D3E6', 2, 0.012));
			for (let i = 0; i < 4; i++) r.add(malla(trazo([[Math.cos((i * TAU) / 4) * 0.065, Math.sin((i * TAU) / 4) * 0.065], [Math.cos((i * TAU) / 4) * 0.115, Math.sin((i * TAU) / 4) * 0.115]], 0.016), p.de('#8F98B0'), 1.9));
			r.position.set(x, 0.23, 3 * CAPA);
			this.rines.push(r);
			this.g.add(r);
		}
		this.g.add(c);
	}
	poner(x: number, z: number, t: number, k = 1) {
		this.g.position.set(x, 0, z);
		this.g.scale.setScalar(k);
		this.caja.position.y = 0.02 * Math.abs(Math.sin(t * 15));
		for (const r of this.rines) r.rotation.z = -x / 0.22;
	}
}

/** carrito de helados con sombrilla de gajos */
export class Carrito {
	g = new THREE.Group();
	private som = new THREE.Group();
	constructor(p: Pinturas) {
		const s = this.som;
		const cs = ['#FF8FB8', '#FFFFFF', '#FF8FB8', '#FFFFFF', '#FF8FB8', '#FFFFFF'];
		const borde: P2[] = [];
		for (let i = 0; i <= 6; i++) {
			borde.push([lerp(-0.82, 0.82, i / 6), 0]);
			if (i < 6) borde.push([lerp(-0.82, 0.82, (i + 0.5) / 6), 0.05]);
		}
		s.add(pieza(p, sSuave([[-0.82, 0.0], [-0.68, 0.22], [-0.36, 0.38], [0, 0.43], [0.36, 0.38], [0.68, 0.22], [0.82, 0.0], [0.4, 0.045], [0, 0.03], [-0.4, 0.045]], 80, 0.42), '#FF8FB8', 0, 0.028, TINTA, true));
		for (let i = 1; i < 6; i += 2) {
			const a = lerp(-0.82, 0.82, i / 6);
			const b = lerp(-0.82, 0.82, (i + 1) / 6);
			const f = (x: number, u: number): P2 => [x * (1 - 0.96 * u) * Math.sqrt(1 - 0.0 * u), 0.025 + 0.4 * Math.sin((u * Math.PI) / 2)];
			const l1 = Array.from({length: 9}, (_, j) => f(a, j / 8));
			const l2 = Array.from({length: 9}, (_, j) => f(b, j / 8)).reverse();
			// curva la orilla para que siga la panza de la sombrilla
			const curva = ([x, y]: P2): P2 => [x * (1 + 0.42 * (y / 0.43) * (1 - y / 0.43) * 1.6), y];
			s.add(malla(geo(sPuntos([...l1, ...l2].map(curva))), p.de(cs[i]), 1));
		}
		s.add(pieza(p, sElipse(0.035, 0.035, 0, 0.455), DORADO, 1, 0.014));
		s.position.set(0.0, 1.78, -5 * CAPA);
		const palo = linea(p, [[0, 0.7], [0, 1.95]], 0.045, '#FFFFFF', -7, 0.02);
		this.g.add(palo, s);
		for (const x of [-0.4, 0.42]) {
			const r = new THREE.Group();
			r.add(malla(trazo(vuelta(0.2, 0.2, 0, 0, 30), 0.07), p.de(TINTA)), malla(trazo(vuelta(0.2, 0.2, 0, 0, 30), 0.034), p.de('#FF6FA0'), 0.4), pieza(p, sElipse(0.045, 0.045), DORADO, 1, 0.013));
			for (let i = 0; i < 6; i++) r.add(malla(trazo([[0, 0], [Math.cos((i * TAU) / 6) * 0.18, Math.sin((i * TAU) / 6) * 0.18]], 0.018), p.de(TINTA), 0.2));
			r.position.set(x, 0.22, 4 * CAPA);
			this.g.add(r);
		}
		this.g.add(pieza(p, sCaja(1.24, 0.6, 0.06, 0, 0.62), '#FFFDF4', 0, 0.03, TINTA, true));
		for (const x of [-0.48, -0.24, 0, 0.24, 0.48]) this.g.add(malla(geo(sCaja(0.12, 0.585, 0.004, x, 0.62)), p.de('#B5F0E0'), 1));
		this.g.add(pieza(p, sCaja(1.34, 0.09, 0.03, 0, 0.94), '#4FC0AE', 2, 0.022, TINTA, true));
		const l = letrero(0.94, 0.3, (c, W, H) => {
			c.fillStyle = TINTA;
			redondo(c, 0, 0, W, H, 34);
			c.fill();
			c.fillStyle = '#FF6FA0';
			redondo(c, 10, 10, W - 20, H - 20, 25);
			c.fill();
			letra(c, 'HELADOS', W / 2, H * 0.55, H * 0.6, '#FFFFFF');
		}, 420);
		l.position.set(0, 0.62, 3 * CAPA);
		this.g.add(l);
		for (const [x, c] of [[-0.42, '#FF8FB8'], [-0.18, '#FFF1C9'], [0.08, '#8FE3C0'], [0.34, '#B98A5E']] as [number, string][]) this.g.add(pieza(p, sElipse(0.09, 0.066, x, 1.0), c, 1, 0.018));
	}
	poner(t: number, brinca = 0) {
		this.som.rotation.z = 0.02 * Math.sin(t * 2.2) + 0.08 * brinca * Math.sin(t * 24);
	}
}

/** sombra de la imprenta secreta detrás de la cortina: puro engranaje de caricatura */
export class Imprenta {
	g = new THREE.Group();
	private rueda = new THREE.Group();
	private chica = new THREE.Group();
	private brazo = new THREE.Group();
	private caja = new THREE.Group();
	constructor(p: Pinturas, color = '#3B2A66') {
		const m = p.de(color);
		const engrane = (r: number, n: number) => {
			const ps: P2[] = [];
			for (let i = 0; i < n * 4; i++) {
				const a = (i / (n * 4)) * TAU;
				const q = i % 4 < 2 ? r * 1.2 : r;
				ps.push([Math.cos(a) * q, Math.sin(a) * q]);
			}
			const s = sPuntos(ps);
			for (let j = 0; j < 4; j++) s.holes.push(new THREE.Path(vuelta(r * 0.22, r * 0.22, Math.cos((j * TAU) / 4) * r * 0.52, Math.sin((j * TAU) / 4) * r * 0.52, 12).map(([x, y]) => new THREE.Vector2(x, y))));
			return malla(geo(s), m);
		};
		this.caja.add(malla(geo(sCaja(0.9, 0.34, 0.04, 0, 0.17)), m), malla(geo(sCaja(0.62, 0.36, 0.04, -0.06, 0.48)), m), malla(geo(sCaja(0.12, 0.3, 0.02, -0.26, 0.76)), m));
		this.g.add(this.caja);
		this.rueda.add(engrane(0.2, 10));
		this.rueda.position.set(0.36, 0.56, 0.001);
		this.chica.add(engrane(0.12, 7));
		this.chica.position.set(0.1, 0.8, 0.001);
		this.brazo.add(malla(trazo([[0, 0], [0.34, 0.16]], 0.06), m), malla(geo(sElipse(0.06, 0.06, 0.36, 0.17)), m));
		this.brazo.position.set(-0.24, 0.62, 0.001);
		this.g.add(this.rueda, this.chica, this.brazo);
	}
	poner(t: number) {
		this.rueda.rotation.z = -t * 5;
		this.chica.rotation.z = t * 8;
		this.brazo.rotation.z = 0.5 + 0.4 * Math.sin(t * 15);
		this.caja.scale.y = 1 + 0.05 * Math.sin(t * 30);
	}
}

/** cámara de prensa con foco: para la noche de estreno */
export class Camarita {
	g = new THREE.Group();
	private luz: THREE.Group;
	constructor(p: Pinturas, l = 1) {
		// manos que asoman desde abajo
		this.g.add(linea(p, [[-0.1 * l, -0.5], [-0.08 * l, -0.1]], 0.1, '#5A5F96', -2, 0.024), linea(p, [[0.16 * l, -0.5], [0.12 * l, -0.12]], 0.1, '#5A5F96', -2, 0.024), pieza(p, sElipse(0.06, 0.055, -0.08 * l, -0.06), '#F3C29A', 4, 0.018), pieza(p, sElipse(0.06, 0.055, 0.12 * l, -0.07), '#F3C29A', 4, 0.018));
		this.g.add(pieza(p, sCaja(0.36, 0.26, 0.03, 0, 0.05), '#3A3448', 0, 0.022), pieza(p, sElipse(0.095, 0.095, 0, 0.05), '#C9D3E6', 1, 0.018), pieza(p, sElipse(0.06, 0.06, 0, 0.05), '#241E3A', 2, 0.012), malla(geo(sElipse(0.018, 0.02, -0.02, 0.07)), p.de('#FFFFFF', 0.9), 3), linea(p, [[0.21 * l, 0.0], [0.21 * l, 0.24]], 0.03, '#C9D3E6', 0.4, 0.016), pieza(p, sElipse(0.11, 0.11, 0.21 * l, 0.31), '#DCE3F2', 1, 0.02));
		this.luz = new THREE.Group();
		this.luz.add(malla(geo(sEstrella(9, 0.34, 0.12, 0.21 * l, 0.31)), p.de('#FFFFFF'), 4), malla(geo(sEstrella(9, 0.24, 0.09, 0.21 * l, 0.31)), p.de('#FFF3A8'), 5));
		this.g.add(this.luz);
	}
	poner(flash: number) {
		this.luz.visible = flash > 0.03;
		this.luz.scale.setScalar(1);
		for (const m of this.luz.children) (m as THREE.Mesh).scale.setScalar(Math.max(0.01, flash));
	}
}

/** balanza: de un lado los billetes feos, del otro lo que ganó con la película */
export class Balanza {
	g = new THREE.Group();
	private viga = new THREE.Group();
	private platos: THREE.Group[] = [];
	/** lo que va en cada plato */
	izq = new THREE.Group();
	der = new THREE.Group();
	static readonly BRAZO = 0.56;
	constructor(p: Pinturas) {
		this.g.add(pieza(p, sSuave([[-0.3, 0.0], [-0.24, 0.09], [0.24, 0.09], [0.3, 0.0]], 30, 0.2), '#C98F2B', 0, 0.024, TINTA, true), linea(p, [[0, 0.06], [0, 1.22]], 0.06, DORADO, -1, 0.024), pieza(p, sElipse(0.06, 0.06, 0, 1.27), '#E8505B', 4, 0.018));
		this.viga.add(linea(p, [[-Balanza.BRAZO, 0], [Balanza.BRAZO, 0]], 0.045, DORADO, 2, 0.022));
		this.viga.position.set(0, 1.2, 0);
		this.g.add(this.viga);
		for (const l of [-1, 1]) {
			const q = new THREE.Group();
			for (const x of [-0.27, 0.27]) q.add(malla(trazo([[0, 0], [x, -0.52]], 0.013), p.de(TINTA), 1));
			q.add(pieza(p, sSuave([[-0.31, -0.51], [0, -0.52], [0.31, -0.51], [0.2, -0.6], [0, -0.625], [-0.2, -0.6]], 40, 0.4), DORADO, 5, 0.02, TINTA, true));
			const c = l < 0 ? this.izq : this.der;
			c.position.set(0, -0.5, 3 * CAPA);
			q.add(c);
			this.platos.push(q);
			this.g.add(q);
		}
		// billetes feos a la izquierda
		for (const [x, y, r] of [[-0.08, 0.05, 0.12], [0.08, 0.06, -0.2], [0.0, 0.12, 0.05]]) {
			const b = billetito('feo', undefined, 260);
			b.scale.setScalar(0.34);
			b.position.set(x, y, y * 0.05);
			b.rotation.z = r;
			this.izq.add(b);
		}
		// carrete de película y monedas buenas a la derecha
		const m = (x: number, y: number, z: number) => {
			const c = pieza(p, sElipse(0.058, 0.046, x, y), DORADO, z, 0.013);
			c.add(malla(trazo(vuelta(0.036, 0.027, x, y, 18), 0.008), p.de('#B9801F'), 1));
			this.der.add(c);
		};
		let z = 1;
		for (const [y, n] of [[0.03, 6], [0.085, 5], [0.14, 4], [0.195, 3]]) for (let i = 0; i < n; i++) m((i - (n - 1) / 2) * 0.095, y, (z += 0.3));
		const car = new THREE.Group();
		const s = sElipse(0.15, 0.15);
		for (let i = 0; i < 5; i++) s.holes.push(new THREE.Path(vuelta(0.036, 0.036, Math.cos((i * TAU) / 5) * 0.085, Math.sin((i * TAU) / 5) * 0.085, 14).map(([a, b]) => new THREE.Vector2(a, b))));
		car.add(malla(geo(sElipse(0.17, 0.17)), p.de(TINTA)), malla(geo(s), p.de('#C9D3E6'), 0.6), malla(geo(sElipse(0.024, 0.024)), p.de(TINTA), 1));
		car.position.set(0.02, 0.37, 0.2 * CAPA);
		this.der.add(car);
		this.poner(0);
	}
	/** inclinación: 1 gana la película, -1 ganan los billetes */
	poner(k: number, mece = 0) {
		const a = -0.42 * k;
		this.viga.rotation.z = a;
		this.platos.forEach((q, i) => {
			const l = i ? 1 : -1;
			q.position.set(l * Balanza.BRAZO * Math.cos(a), 1.2 + l * Balanza.BRAZO * Math.sin(a), CAPA);
			q.rotation.z = mece * (i ? 1 : -1);
		});
	}
}

/** el expediente 880 */
export function expediente(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(pieza(p, sPuntos([[-0.21, 0.17], [-0.05, 0.17], [-0.02, 0.13], [0.21, 0.13], [0.21, -0.15], [-0.21, -0.15]]), '#E8B45A', -1, 0.018), pieza(p, sCaja(0.37, 0.25, 0.006, 0.0, 0.01), '#FFFDF4', 0, 0.012), pieza(p, sCaja(0.42, 0.26, 0.012, 0, -0.03), '#FFD27A', 1, 0.018));
	const l = letrero(0.36, 0.2, (c, W, H) => letra(c, '880', W / 2, H * 0.54, H * 0.86, '#C2385A'), 420);
	l.position.set(0, -0.03, 3 * CAPA);
	g.add(l);
	g.scale.setScalar(k);
	return g;
}

/** tijeras para la barba */
export class Tijeras {
	g = new THREE.Group();
	private a = new THREE.Group();
	private b = new THREE.Group();
	constructor(p: Pinturas) {
		for (const [q, l] of [[this.a, 1], [this.b, -1]] as [THREE.Group, number][]) {
			q.add(pieza(p, sPuntos([[-0.018, 0], [0.018, 0], [l * 0.008, 0.25]]), '#DCE3F2', l, 0.013), malla(trazo(vuelta(0.045, 0.055, l * -0.05, -0.1, 18), 0.042), p.de(TINTA), l), malla(trazo(vuelta(0.045, 0.055, l * -0.05, -0.1, 18), 0.019), p.de('#E8505B'), l + 0.4), malla(trazo([[0, 0.0], [l * -0.03, -0.05]], 0.03), p.de(TINTA), l - 0.2));
			this.g.add(q);
		}
		this.g.add(pieza(p, sElipse(0.013, 0.013), DORADO, 3, 0.009));
	}
	/** 0 cerradas, 1 abiertas */
	abre(k: number) {
		this.a.rotation.z = -0.4 * k;
		this.b.rotation.z = 0.4 * k;
	}
}

/** barajas, sombras y demás se hacen con las mismas tintas; esto es una nubecita de vapor de alcantarilla */
export const vapor = (p: Pinturas) => nube(p, [[0, 0, 0.12], [0.11, 0.03, 0.09], [-0.1, 0.04, 0.09], [0.02, 0.1, 0.09]], '#FFFFFF', 0, 0.022);

/** tapa redonda de alcantarilla */
export function tapaCalle() {
	const g = new THREE.Group();
	const o = new Obra();
	o.cil('#4A4468', 0.37, 0.37, 0.05, 0, 0, 0, 34).cil('#6E6894', 0.33, 0.33, 0.012, 0, 0.03, 0, 34).cil('#4A4468', 0.27, 0.27, 0.014, 0, 0.032, 0, 30);
	for (let i = 0; i < 8; i++) o.cil('#8A84B0', 0.032, 0.032, 0.012, Math.cos((i * TAU) / 8) * 0.18, 0.042, Math.sin((i * TAU) / 8) * 0.18, 10);
	o.cil('#8A84B0', 0.06, 0.06, 0.014, 0, 0.042, 0, 14);
	g.add(o.fin());
	return g;
}
