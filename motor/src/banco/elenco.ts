import * as THREE from 'three';
import {azar} from '../util';
import {arco, CAPA, forma, geo, type P2, Palito, sCaja, sElipse, sFranja, sPuntos, sSuave, TINTA, trazo} from './figuras';
import {malla, MANCHA, Monito, pieza, Pinturas, PISA, suaveRedonda} from './monito';

/* El elenco del video del banco: todos nuevos. */

const NEGRO = '#2A2633';
const DORADO = '#FFC93C';

/** estrella de placa */
export const sEstrella = (n: number, r1: number, r2: number, cx = 0, cy = 0) =>
	sPuntos(
		Array.from({length: n * 2}, (_, i): P2 => {
			const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
			const r = i % 2 ? r2 : r1;
			return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
		}),
	);
/** signo de dinero dibujado a mano */
export const signoDinero = (k: number): THREE.BufferGeometry[] => {
	const s: P2[] = [
		...arco([0.05 * k, 0.045 * k], [0.02 * k, 0.085 * k], [-0.02 * k, 0.066 * k], 6),
		...arco([-0.02 * k, 0.066 * k], [-0.075 * k, 0.035 * k], [-0.012 * k, 0.003 * k], 6),
		...arco([-0.012 * k, 0.003 * k], [0.082 * k, -0.026 * k], [0.022 * k, -0.066 * k], 6),
		...arco([0.022 * k, -0.066 * k], [-0.022 * k, -0.088 * k], [-0.052 * k, -0.045 * k], 6),
	];
	return [trazo(s, 0.026 * k), trazo([[0, 0.105 * k], [0, -0.105 * k]], 0.022 * k)];
};

/** mancha de tinta con gotas alrededor */
export function sMancha(r: number, semilla = 1, n = 11) {
	const q = azar(Math.abs(Math.round(semilla * 97)) + 5);
	const ps: P2[] = [];
	for (let i = 0; i < n * 2; i++) {
		const a = (i / (n * 2)) * Math.PI * 2;
		const k = i % 2 ? 0.62 + q() * 0.12 : 0.85 + q() * 0.5;
		ps.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
	}
	return sSuave(ps, 90, 0.6);
}

/** el costal remendado de Memo */
export class Costal {
	g = new THREE.Group();
	constructor(p: Pinturas) {
		const cuerpo = sSuave([[-0.05, 0], [-0.075, -0.05], [-0.2, -0.17], [-0.235, -0.36], [-0.13, -0.47], [0.08, -0.48], [0.215, -0.4], [0.225, -0.22], [0.1, -0.06], [0.055, 0]], 60);
		const boca = sSuave([[-0.045, -0.02], [-0.11, 0.08], [-0.03, 0.065], [0.0, 0.095], [0.045, 0.06], [0.115, 0.075], [0.05, -0.02]], 40);
		this.g.add(pieza(p, boca, '#E9BC5E', -2), pieza(p, cuerpo, '#DDA63F', 0, undefined, TINTA, true));
		// sombra de abajo, lazo, remiendo y signo
		this.g.add(malla(geo(sSuave([[-0.225, -0.3], [-0.232, -0.38], [-0.13, -0.468], [0.08, -0.478], [0.213, -0.4], [0.2, -0.35], [0.05, -0.43], [-0.12, -0.41]], 40)), p.de('#B97F2B'), 1.2));
		this.g.add(malla(trazo([[-0.06, -0.012], [0.062, -0.012]], 0.036), p.de(TINTA), 2), malla(trazo([[-0.055, -0.012], [0.057, -0.012]], 0.016), p.de('#C2442F'), 2.4));
		const r = pieza(p, sCaja(0.1, 0.095, 0.012), '#6FBF73', 2, 0.012);
		r.position.x = 0.115;
		r.position.y = -0.36;
		r.rotation.z = 0.22;
		for (const [a, b] of [[-0.06, 0.03], [-0.06, -0.02], [0.06, 0.02], [0.06, -0.03]] as P2[]) r.add(malla(trazo([[a - 0.014, b], [a + 0.014, b]], 0.009), p.de(TINTA), 1.2));
		this.g.add(r);
		for (const x of signoDinero(1.25)) {
			const q = malla(x, p.de(TINTA), 2);
			q.position.x = -0.045;
			q.position.y = -0.24;
			this.g.add(q);
		}
	}
}

export class Memo extends Monito {
	costal: Costal;
	private pompon: THREE.Group;
	/** tinta: ya le reventó el fajo y quedó rojo; preso: pantalón a rayas como la camisa */
	constructor(tinta = false, preso = false) {
		const r = tinta ? (c: string) => '#' + new THREE.Color(c).lerp(new THREE.Color('#E3173A'), c === '#F8D4A8' ? 0.5 : 0.74).getHexString() : (c: string) => c;
		super({pierna: 0.55, torso: 0.45, hombro: 0.15, cintura: 0.128, cabeza: 0.3, brazo: 0.545, anchoBrazo: [0.043, 0.036, 0.028], mano: 1.16, guante: r('#7D52CC'), orillaGuante: r('#A681EA'), piel: r('#F8D4A8'), ropa: r('#FFF8EA'), manga: r('#FFF8EA'), rayaManga: NEGRO, pantalon: preso ? '#FFF8EA' : tinta ? '#5B2A50' : '#3A3F66', rayaPantalon: preso ? NEGRO : undefined, zapato: r(DORADO), suela: r('#FFFFFF'), antifaz: NEGRO});
		const p = this.p;
		for (const [a, b] of [[0.045, 0.105], [0.165, 0.225], [0.285, 0.345]]) this.vestir(this.formaTorso(a, b), NEGRO);
		// orejas
		for (const l of [-1, 1]) {
			const o = pieza(p, sElipse(0.056, 0.066), r('#F8D4A8'), -1.5);
			o.position.x = l * 0.306;
			o.position.y = -0.04;
			o.add(malla(trazo(arco([l * -0.004, 0.03], [l * 0.032, 0.0], [l * -0.004, -0.03]), 0.014), p.de(r('#C98E62')), 1));
			this.cabeza.add(o);
		}
		// antifaz con nudo
		const a = malla(geo(sFranja(0.306, -0.06, 0.16, 0.012, 16, 0.3)), p.de(NEGRO), 1.2);
		this.cabeza.add(a);
		for (const [y, r] of [[0.045, 0.35], [-0.01, -0.12]]) {
			const c = pieza(p, sSuave([[0, 0.026], [-0.12, 0.05], [-0.175, 0.012], [-0.11, -0.022], [0, -0.024]], 24), NEGRO, y > 0 ? -2.4 : -3.4, 0.014);
			c.position.x = -0.29;
			c.position.y = y;
			c.rotation.z = r;
			this.cabeza.add(c);
		}
		// gorro con pompón y mechón
		const mechon = pieza(p, sPuntos([[-0.12, 0.2], [-0.095, 0.105], [-0.055, 0.155], [-0.02, 0.075], [0.022, 0.15], [0.07, 0.098], [0.085, 0.2]]), '#5A3A26', 0, 0.018);
		const domo = sSuave([[-0.31, 0.17], [-0.3, 0.3], [-0.19, 0.415], [-0.02, 0.45], [0.17, 0.415], [0.29, 0.3], [0.31, 0.17], [0, 0.2]], 60);
		const vuelta = forma((s) => {
			s.moveTo(-0.325, 0.145);
			s.quadraticCurveTo(0, 0.205, 0.325, 0.145);
			s.quadraticCurveTo(0.36, 0.2, 0.322, 0.258);
			s.quadraticCurveTo(0, 0.32, -0.322, 0.258);
			s.quadraticCurveTo(-0.36, 0.2, -0.325, 0.145);
		});
		this.pompon = pieza(p, sPuntos(Array.from({length: 48}, (_, i): P2 => {
			const q = (i / 48) * Math.PI * 2;
			const r = 0.082 * (1 + 0.11 * Math.sin(q * 9));
			return [Math.cos(q) * r, Math.sin(q) * r];
		})), r(DORADO), -1);
		this.pompon.position.set(0.02, 0.49, -1 * CAPA);
		this.pelo.add(mechon, this.pompon, pieza(p, domo, r('#7D52CC'), 1), pieza(p, vuelta, r('#9A70E3'), 2.4));
		for (let i = -3; i <= 3; i++) this.raya(this.pelo, [[i * 0.085, 0.192 - Math.abs(i) * 0.008], [i * 0.087, 0.268 - Math.abs(i) * 0.008]], 0.012, 3.4, r('#6A41B5'));
		// curita y barba de tres días
		const c = pieza(p, sCaja(0.105, 0.046, 0.02), r('#F0AE7C'), 2, 0.011);
		c.position.x = 0.172;
		c.position.y = -0.135;
		c.rotation.z = 0.5;
		c.add(malla(geo(sCaja(0.034, 0.03, 0.004)), p.de(r('#FBE3CC')), 1));
		this.cara.add(c);
		for (const [x, y] of [[-0.1, -0.205], [-0.055, -0.228], [0, -0.236], [0.055, -0.228], [0.1, -0.205], [-0.028, -0.206], [0.03, -0.206]] as P2[]) this.raya(this.cara, [[x, y + 0.006], [x, y - 0.006]], 0.009, 1, r('#9C6B4A'));
		if (tinta) {
			// goterones: en la cara, el gorro y la camisa
			const g = (a: THREE.Object3D, x: number, y: number, k: number, z: number, giro = 0) => {
				const q = malla(geo(sMancha(k, x * 31 + y * 17)), p.de('#C40F30'), z);
				q.position.x = x;
				q.position.y = y;
				q.rotation.z = giro;
				a.add(q);
			};
			g(this.cara, -0.17, -0.12, 0.075, 1.4, 0.4);
			g(this.pelo, 0.12, 0.33, 0.1, 3.6, 1);
			g(this.pelo, -0.2, 0.24, 0.07, 3.6, 2);
			g(this.ropa, -0.05, 0.25, 0.1, 0.8, 0.3);
			g(this.ropa, 0.07, 0.1, 0.075, 0.8, 2);
		}
		this.costal = new Costal(p);
	}
	moverPompon(x: number, y: number) {
		this.pompon.position.x = 0.02 + x;
		this.pompon.position.y = 0.49 + y;
	}
}

/** taza de café con vapor */
export function taza(p: Pinturas) {
	const g = new THREE.Group();
	g.add(malla(trazo(arco([0.05, 0.03], [0.125, 0.0], [0.05, -0.035]), 0.044), p.de(TINTA)), malla(trazo(arco([0.05, 0.03], [0.125, 0.0], [0.05, -0.035]), 0.018), p.de('#FFFFFF'), 0.3));
	g.add(pieza(p, sCaja(0.125, 0.135, 0.022), '#FFFFFF', 0.6, 0.016), malla(geo(sSuave([[0, -0.03], [-0.03, 0], [-0.018, 0.02], [0, 0.008], [0.018, 0.02], [0.03, 0]], 24)), p.de('#E8505B'), 2));
	return g;
}

export class Chelo extends Monito {
	constructor() {
		super({pierna: 0.42, torso: 0.47, hombro: 0.165, cintura: 0.195, panza: 0.02, cabeza: 0.3, brazo: 0.46, anchoBrazo: [0.047, 0.04, 0.032], puno: '#FFF3DA', piel: '#EFC199', ropa: '#1DA69B', pantalon: '#C98E62', zapato: '#7A3656', colorCejas: '#8A8D9C'});
		const p = this.p;
		const H = this.m.torso;
		this.falda.add(pieza(p, sPuntos([[-0.2, 0.05], [0.2, 0.05], [0.245, -0.2], [-0.245, -0.2]]), '#74407A', 0));
		// blusa, orillas del suéter, botones, perlas y gafete
		this.vestir(sPuntos([[-0.095, H - 0.012], [0.095, H - 0.012], [0.032, 0.2], [0.028, 0.004], [-0.028, 0.004], [-0.032, 0.2]]), '#FFF3DA');
		this.raya(this.ropa, [[-0.095, H - 0.012], [-0.032, 0.2], [-0.028, 0.012]], 0.017, 1);
		this.raya(this.ropa, [[0.095, H - 0.012], [0.032, 0.2], [0.028, 0.012]], 0.017, 1);
		for (const y of [0.16, 0.09, 0.03]) this.raya(this.ropa, [[0.066, y], [0.0665, y]], 0.026, 1, DORADO);
		for (let i = -3; i <= 3; i++) {
			const b = pieza(p, sElipse(0.0165, 0.0165), '#FFFFFF', 2, 0.008);
			b.position.x = i * 0.036;
			b.position.y = H - 0.066 - 0.028 * (1 - (i / 3) ** 2);
			this.ropa.add(b);
		}
		const gaf = pieza(p, sCaja(0.088, 0.05, 0.008), '#FFFFFF', 2, 0.011);
		gaf.position.x = -0.105;
		gaf.position.y = 0.245;
		gaf.add(malla(geo(sCaja(0.088, 0.016, 0.003, 0, 0.017)), p.de('#E8505B'), 1), malla(trazo([[-0.026, -0.01], [0.026, -0.01]], 0.01), p.de(TINTA), 1));
		this.ropa.add(gaf);
		// moño, lápiz, pelo
		const lapiz = pieza(p, sCaja(0.34, 0.03, 0.004), '#FFC93C', 0, 0.012);
		lapiz.add(malla(geo(sPuntos([[0.17, 0.015], [0.21, 0], [0.17, -0.015]])), p.de('#F3D9AE'), 0.6), malla(geo(sCaja(0.045, 0.03, 0.004, -0.15, 0)), p.de('#F0707A'), 0.8));
		lapiz.position.set(0.0, 0.405, -4 * CAPA);
		lapiz.rotation.z = 0.32;
		const mono = pieza(p, sElipse(0.128, 0.115), '#C4C7D4', -3);
		mono.position.y = 0.385;
		mono.add(malla(trazo(arco([-0.07, 0.03], [0, 0.085], [0.07, 0.03]), 0.012), p.de('#9A9DAE'), 1), malla(trazo(arco([-0.05, -0.02], [0.01, 0.04], [0.06, -0.01]), 0.012), p.de('#9A9DAE'), 1));
		this.peloAtras.add(lapiz, mono);
		const pelo = sSuave([[-0.315, -0.09], [-0.335, 0.06], [-0.26, 0.225], [-0.12, 0.315], [0.06, 0.325], [0.24, 0.24], [0.335, 0.06], [0.315, -0.09], [0.268, -0.02], [0.225, 0.115], [0.09, 0.17], [-0.06, 0.205], [-0.2, 0.13], [-0.268, -0.02]], 80, 0.5);
		this.pelo.add(pieza(p, pelo, '#D3D6E1', 0));
		this.raya(this.pelo, arco([-0.06, 0.215], [-0.03, 0.27], [0.03, 0.295]), 0.013, 1.4, '#9A9DAE');
		this.raya(this.pelo, arco([0.07, 0.2], [0.15, 0.2], [0.22, 0.17]), 0.013, 1.4, '#9A9DAE');
		this.raya(this.pelo, arco([-0.12, 0.215], [-0.2, 0.19], [-0.25, 0.12]), 0.013, 1.4, '#9A9DAE');
		// lentes de gatita con cadena
		for (const l of [-1, 1]) {
			const pts: P2[] = [[l * 0.012, 0.05], [l * 0.09, 0.077], [l * 0.17, 0.088], [l * 0.232, 0.122], [l * 0.212, 0.03], [l * 0.17, -0.045], [l * 0.095, -0.062], [l * 0.028, -0.03]];
			const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], 0)), true, 'catmullrom', 0.4).getPoints(40).map((v): P2 => [v.x, v.y]);
			this.cara.add(malla(geo(sPuntos(c.slice(0, -1))), p.de('#FFFFFF', 0.2), 8.8), malla(trazo(c, 0.042), p.de(TINTA), 9.2), malla(trazo(c, 0.018), p.de('#E8384F'), 9.6));
			const ar = pieza(p, sElipse(0.026, 0.026), '#FFFFFF', 1.2, 0.012);
			ar.position.x = l * 0.302;
			ar.position.y = -0.135;
			this.cabeza.add(ar);
		}
		this.raya(this.cara, [[-0.02, 0.045], [0.02, 0.045]], 0.02, 9.6, '#E8384F');
		for (const l of [-1, 1]) this.raya(this.cara, arco([l * 0.195, -0.05], [l * 0.21, -0.07], [l * 0.205, -0.095], 4), 0.01, 1, '#B57F58');
	}
}

export class Candado extends Monito {
	constructor() {
		super({pierna: 0.76, torso: 0.52, hombro: 0.152, cintura: 0.122, cabeza: 0.248, cabezaY: 0.302, cuello: 0.075, brazo: 0.63, anchoBrazo: [0.039, 0.033, 0.027], puno: '#FFFFFF', piel: '#F6DABD', ropa: '#2B3F7A', pantalon: '#2B3F7A', zapato: '#1D1A22', bocaY: -0.168});
		const p = this.p;
		const H = this.m.torso;
		const cuello = pieza(p, sCaja(0.1, 0.17, 0.02), '#F6DABD', 7);
		cuello.position.y = H + 0.02;
		this.tronco.add(cuello);
		// camisa, corbata con candadito, solapas, pañuelo
		this.vestir(sPuntos([[-0.088, H - 0.008], [0.088, H - 0.008], [0.008, 0.16], [-0.008, 0.16]]), '#FFFFFF');
		this.vestir(sPuntos([[-0.026, H - 0.022], [0.026, H - 0.022], [0.017, H - 0.066], [0.034, 0.235], [0, 0.178], [-0.034, 0.235], [-0.017, H - 0.066]]), '#E8384F', 1);
		this.raya(this.ropa, [[-0.088, H - 0.01], [-0.004, 0.16], [0, 0.01]], 0.017, 2);
		this.raya(this.ropa, [[0.088, H - 0.01], [0.004, 0.16]], 0.017, 2);
		this.raya(this.ropa, [[-0.05, 0.31], [-0.098, 0.335], [-0.092, 0.42]], 0.013, 2, '#16224A');
		this.raya(this.ropa, [[0.05, 0.31], [0.098, 0.335], [0.092, 0.42]], 0.013, 2, '#16224A');
		this.raya(this.ropa, [[0, 0.1], [0.0005, 0.1]], 0.026, 3, DORADO);
		const pan = pieza(p, sPuntos([[-0.03, 0], [-0.018, 0.034], [0.002, 0.012], [0.02, 0.038], [0.03, 0]]), DORADO, 3, 0.009);
		pan.position.x = 0.085;
		pan.position.y = 0.3;
		this.ropa.add(pan);
		const cand = new THREE.Group();
		cand.add(malla(trazo(arco([-0.013, 0.006], [0, 0.05], [0.013, 0.006]), 0.018), p.de(TINTA)), malla(trazo(arco([-0.013, 0.006], [0, 0.05], [0.013, 0.006]), 0.007), p.de('#D9DDE8'), 0.3), pieza(p, sCaja(0.044, 0.036, 0.006, 0, -0.012), DORADO, 0.6, 0.008));
		cand.position.set(0, 0.335, 4 * CAPA);
		this.ropa.add(cand);
		// llavero en la cintura
		const lla = new THREE.Group();
		const aro = (r: number, w: number) => trazo(Array.from({length: 17}, (_, i): P2 => [Math.cos((i / 16) * Math.PI * 2) * r, Math.sin((i / 16) * Math.PI * 2) * r]), w);
		lla.add(malla(aro(0.04, 0.028), p.de(TINTA)), malla(aro(0.04, 0.011), p.de('#E6E9F2'), 0.4));
		for (const [i, c] of (['#FFC93C', '#D9DDE8', '#F0A15A'] as string[]).entries()) {
			const k = new THREE.Group();
			k.add(malla(trazo([[0, -0.03], [0, -0.125], [0.022, -0.125]], 0.032), p.de(TINTA)), malla(geo(sElipse(0.028, 0.028, 0, -0.045)), p.de(TINTA), 0.1), malla(trazo([[0, -0.03], [0, -0.125], [0.022, -0.125]], 0.014), p.de(c), 0.4), malla(geo(sElipse(0.019, 0.019, 0, -0.045)), p.de(c), 0.5));
			k.rotation.z = (i - 1) * 0.42;
			k.position.z = i * 0.8 * CAPA;
			lla.add(k);
		}
		lla.position.set(-0.062, 0.03, 4 * CAPA);
		this.ropa.add(lla);
		// peinado de lado, con brillo
		const pelo = sSuave([[-0.262, -0.02], [-0.285, 0.12], [-0.22, 0.27], [-0.06, 0.345], [0.13, 0.33], [0.245, 0.225], [0.278, 0.08], [0.258, -0.02], [0.228, 0.09], [0.185, 0.17], [0.02, 0.168], [-0.13, 0.215], [-0.215, 0.1]], 70);
		this.pelo.add(pieza(p, pelo, '#25202B', 0));
		this.raya(this.pelo, arco([-0.13, 0.222], [-0.02, 0.215], [0.06, 0.305]), 0.012, 1.4, '#6B6480');
		this.raya(this.pelo, arco([0.05, 0.205], [0.13, 0.225], [0.17, 0.27]), 0.02, 1.4, '#6B6480');
		// bigote fino con puntas
		for (const l of [-1, 1]) this.raya(this.cara, arco([l * 0.008, -0.098], [l * 0.085, -0.142], [l * 0.142, -0.064]), 0.024, 5, '#25202B');
		this.cara.add(malla(trazo(arco([-0.018, -0.052], [0, -0.078], [0.018, -0.052]), 0.013), p.de('#B98A63'), 4));
	}
}

export class Goyo extends Monito {
	burbuja = new THREE.Group();
	constructor() {
		super({pierna: 0.45, torso: 0.55, hombro: 0.205, cintura: 0.235, panza: 0.07, cabeza: 0.3, brazo: 0.53, anchoBrazo: [0.05, 0.043, 0.034], mangaHasta: 0.35, mano: 1.28, piel: '#CD9464', ropa: '#9CC6E6', pantalon: '#2F3A63', zapato: '#1D1A22', anchoPierna: [0.046, 0.037, 0.031], bocaY: -0.172, bocaAlto: 0.075, colorCejas: '#4B3D37'});
		const p = this.p;
		const H = this.m.torso;
		this.vestir(this.formaTorso(0.002, 0.085), NEGRO);
		const heb = pieza(p, sCaja(0.085, 0.07, 0.012), DORADO, 1, 0.012);
		heb.position.y = 0.044;
		heb.add(malla(geo(sCaja(0.045, 0.03, 0.004)), p.de(NEGRO), 1));
		this.ropa.add(heb);
		// cuello, corbata, botones, placa
		this.vestir(sPuntos([[-0.024, H - 0.03], [0.024, H - 0.03], [0.036, 0.25], [0, 0.195], [-0.036, 0.25]]), '#2F3A63', 1);
		this.raya(this.ropa, [[-0.024, H - 0.03], [-0.036, 0.25], [0, 0.195], [0.036, 0.25], [0.024, H - 0.03]], 0.013, 1.4);
		this.raya(this.ropa, [[-0.11, H - 0.022], [-0.045, H - 0.09], [0, H - 0.035], [0.045, H - 0.09], [0.11, H - 0.022]], 0.016, 2);
		const pl = pieza(p, sEstrella(6, 0.055, 0.034), DORADO, 2, 0.013);
		pl.position.x = 0.125;
		pl.position.y = 0.315;
		pl.add(malla(geo(sElipse(0.016, 0.016)), p.de('#FFF1BF'), 1));
		this.ropa.add(pl);
		this.raya(this.ropa, [[-0.165, 0.33], [-0.075, 0.33]], 0.013, 2, '#5F8FB5');
		this.raya(this.ropa, [[-0.165, 0.33], [-0.16, 0.235], [-0.08, 0.235], [-0.075, 0.33]], 0.011, 2, '#5F8FB5');
		// linterna en el cincho
		const lin = pieza(p, sCaja(0.05, 0.15, 0.012), '#4A4F63', 3, 0.012);
		lin.add(malla(geo(sCaja(0.066, 0.035, 0.006, 0, 0.07)), p.de('#D9DDE8'), 1));
		lin.position.x = -0.225;
		lin.position.y = 0.0;
		lin.rotation.z = 0.08;
		this.ropa.add(lin);
		// canas a los lados, gorra
		for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[l * 0.255, 0.12], [l * 0.318, 0.1], [l * 0.32, -0.06], [l * 0.285, -0.1], [l * 0.268, -0.02]], 24), '#6B5B54', 0));
		const copa = sSuave([[-0.295, 0.15], [-0.36, 0.3], [-0.28, 0.41], [0, 0.455], [0.28, 0.41], [0.36, 0.3], [0.295, 0.15], [0, 0.185]], 60, 0.42);
		const banda = forma((s) => {
			s.moveTo(-0.305, 0.115);
			s.quadraticCurveTo(0, 0.165, 0.305, 0.115);
			s.lineTo(0.312, 0.21);
			s.quadraticCurveTo(0, 0.265, -0.312, 0.21);
			s.closePath();
		});
		const visera = sSuave([[-0.245, 0.125], [0, 0.17], [0.245, 0.125], [0.21, 0.075], [0, 0.098], [-0.21, 0.075]], 44);
		const gorra = new THREE.Group();
		gorra.position.y = 0.042;
		gorra.add(pieza(p, copa, '#2F3A63', 1), pieza(p, banda, '#1E2646', 2.2), pieza(p, visera, '#15131A', 3.4));
		const ins = pieza(p, sEstrella(6, 0.062, 0.04), DORADO, 4.6, 0.013);
		ins.position.y = 0.3;
		gorra.add(ins);
		this.pelo.add(gorra);
		// nariz y bigotón
		const big = sSuave([[0, -0.052], [0.075, -0.05], [0.16, -0.088], [0.205, -0.158], [0.13, -0.148], [0.06, -0.142], [0, -0.122], [-0.06, -0.142], [-0.13, -0.148], [-0.205, -0.158], [-0.16, -0.088], [-0.075, -0.05]], 70);
		this.cara.add(pieza(p, big, '#4B3D37', 6, 0.016));
		for (const x of [-0.11, -0.06, 0.06, 0.11]) this.raya(this.cara, arco([x * 0.75, -0.08], [x * 0.95, -0.1], [x * 1.15, -0.13], 5), 0.01, 7.2, '#7A665C');
		const nar = pieza(p, sElipse(0.056, 0.044), '#D9A273', 7.6, 0.016);
		nar.position.y = -0.046;
		this.cara.add(nar);
		// burbuja de sueño
		this.burbuja.add(malla(geo(sElipse(0.1, 0.1)), p.de('#E4F8FF', 0.72), 0), malla(trazo(Array.from({length: 25}, (_, i): P2 => [Math.cos((i / 24) * Math.PI * 2) * 0.1, Math.sin((i / 24) * Math.PI * 2) * 0.1]), 0.014), p.de('#3E7FA3'), 0.4), malla(geo(sElipse(0.022, 0.03, -0.038, 0.04)), p.de('#FFFFFF'), 0.6));
		this.burbuja.position.set(0.12, -0.03, 9 * CAPA);
		this.burbuja.visible = false;
		this.cara.add(this.burbuja);
	}
	/** 0 sin burbuja; 1 inflada */
	dormir(k: number) {
		this.burbuja.visible = k > 0.02;
		this.burbuja.scale.setScalar(Math.max(0.01, k));
		this.burbuja.position.x = -0.045 - 0.085 * k;
		this.burbuja.position.y = -0.05 + 0.012 * k;
	}
}

export class Paz extends Monito {
	private cola: Palito;
	constructor() {
		super({pierna: 0.58, torso: 0.46, hombro: 0.162, cintura: 0.132, cabeza: 0.288, brazo: 0.52, anchoBrazo: [0.041, 0.034, 0.027], mangaHasta: 0.35, piel: '#A86C46', ropa: '#2F57B8', pantalon: '#21306A', zapato: '#1D1A22', colorCejas: '#2B1A18'});
		const p = this.p;
		const H = this.m.torso;
		this.vestir(this.formaTorso(0.002, 0.07), '#15131A');
		const heb = pieza(p, sCaja(0.06, 0.055, 0.01), '#D9DDE8', 1, 0.011);
		heb.position.y = 0.036;
		this.ropa.add(heb);
		this.raya(this.ropa, [[-0.085, H - 0.02], [-0.04, H - 0.085], [0, H - 0.04], [0.04, H - 0.085], [0.085, H - 0.02]], 0.016, 2);
		this.raya(this.ropa, [[0, H - 0.05], [0, 0.08]], 0.013, 1);
		for (const y of [0.31, 0.23, 0.15]) this.raya(this.ropa, [[0.02, y], [0.0205, y]], 0.02, 2, '#D9DDE8');
		const pl = pieza(p, sEstrella(7, 0.05, 0.034), DORADO, 2, 0.012);
		pl.position.x = 0.088;
		pl.position.y = 0.29;
		pl.add(malla(geo(sElipse(0.015, 0.015)), p.de('#FFF1BF'), 1));
		this.ropa.add(pl);
		const rad = pieza(p, sCaja(0.052, 0.085, 0.01), '#3A3F52', 3, 0.011);
		rad.add(malla(trazo([[-0.014, 0.04], [-0.014, 0.085]], 0.012), p.de(TINTA), 1), malla(geo(sCaja(0.028, 0.02, 0.003, 0, 0.018)), p.de('#7CF29B'), 1));
		rad.position.x = -0.098;
		rad.position.y = 0.275;
		this.ropa.add(rad);
		// cola de caballo que se mueve
		this.cola = new Palito(p.de(TINTA), p.de('#38211D'), 0.115);
		this.cola.g.position.z = -2 * CAPA;
		this.peloAtras.add(this.cola.g);
		this.ondear(0);
		const pelo = sSuave([[-0.3, -0.12], [-0.325, 0.05], [-0.27, 0.2], [0, 0.29], [0.27, 0.2], [0.325, 0.05], [0.3, -0.12], [0.262, -0.02], [0.225, 0.11], [0.06, 0.145], [-0.11, 0.17], [-0.225, 0.1], [-0.262, -0.02]], 70);
		this.pelo.add(pieza(p, pelo, '#38211D', 0));
		// gorra de plato con cuadritos
		const copa = sSuave([[-0.29, 0.2], [-0.385, 0.335], [-0.31, 0.43], [0, 0.475], [0.31, 0.43], [0.385, 0.335], [0.29, 0.2], [0, 0.23]], 60, 0.4);
		const banda = forma((s) => {
			s.moveTo(-0.298, 0.148);
			s.quadraticCurveTo(0, 0.196, 0.298, 0.148);
			s.lineTo(0.302, 0.25);
			s.quadraticCurveTo(0, 0.3, -0.302, 0.25);
			s.closePath();
		});
		const gorra = new THREE.Group();
		gorra.position.y = 0.034;
		this.pelo.add(gorra);
		gorra.add(pieza(p, copa, '#2F57B8', 1), pieza(p, banda, '#FFFFFF', 2.2));
		for (let i = -6; i < 6; i++)
			for (let j = 0; j < 2; j++) {
				if ((i + j) % 2) continue;
				const x0 = i * 0.0495;
				const x1 = x0 + 0.0495;
				const y = (x: number, k: number) => 0.153 + 0.0465 * k + 0.024 * (1 - (x / 0.3) ** 2);
				gorra.add(malla(geo(sPuntos([[x0, y(x0, j)], [x1, y(x1, j)], [x1, y(x1, j + 1)], [x0, y(x0, j + 1)]])), p.de('#1A2348'), 3));
			}
		gorra.add(pieza(p, sSuave([[-0.235, 0.155], [0, 0.202], [0.235, 0.155], [0.2, 0.108], [0, 0.134], [-0.2, 0.108]], 44), '#15131A', 3.6));
		const ins = pieza(p, sEstrella(7, 0.058, 0.04), DORADO, 4.8, 0.013);
		ins.position.y = 0.352;
		gorra.add(ins);
		// pestañas y aretes
		for (const l of [-1, 1]) {
			this.raya(this.cara, [[l * 0.135, 0.045], [l * 0.17, 0.066]], 0.013, 4);
			this.raya(this.cara, [[l * 0.138, 0.024], [l * 0.176, 0.034]], 0.013, 4);
			const ar = pieza(p, sElipse(0.018, 0.018), DORADO, 1.2, 0.01);
			ar.position.x = l * 0.292;
			ar.position.y = -0.14;
			this.cabeza.add(ar);
		}
	}
	ondear(k: number) {
		this.cola.poner([0.2, 0.12], [0.47 + 0.05 * k, 0.14 + 0.05 * k], [0.43 + 0.13 * k, -0.27 + 0.12 * Math.abs(k)], 0.35);
	}
}

/** Galleta: perrita color galleta, con chispas de chocolate */
export class Galleta {
	p = new Pinturas();
	g = new THREE.Group();
	private voltea = new THREE.Group();
	private cuerpo = new THREE.Group();
	private cabeza = new THREE.Group();
	private cola: Palito;
	private patas: Palito[] = [];
	private pies: THREE.Group[] = [];
	private oreja: THREE.Group;
	private lengua: THREE.Group;
	private boca: THREE.Group;
	private ojo: THREE.Group;
	private ojoFeliz: THREE.Mesh;
	sombra: THREE.Mesh;
	constructor() {
		const p = this.p;
		const PELO = '#E3A24B';
		const OSC = '#8A5230';
		this.cola = new Palito(p.de(TINTA), p.de(PELO), 0.055);
		this.cola.g.position.z = -4 * CAPA;
		this.cuerpo.add(this.cola.g);
		for (let i = 0; i < 4; i++) {
			const q = new Palito(p.de(TINTA), p.de(i < 2 ? '#C5873A' : PELO), 0.062);
			q.g.position.z = (i < 2 ? -3 : 6 + i) * CAPA;
			this.patas.push(q);
			const f = pieza(p, sSuave([[-0.05, 0], [0.075, 0], [0.088, 0.03], [0.03, 0.062], [-0.045, 0.055]], 24), '#FFF3DA', 0, 0.02, TINTA, true);
			f.position.z = (i < 2 ? -2.4 : 7 + i) * CAPA;
			this.pies.push(f);
			this.voltea.add(q.g, f);
		}
		const lomo = sSuave([[-0.27, 0.02], [-0.25, 0.12], [-0.1, 0.13], [0.12, 0.14], [0.26, 0.17], [0.3, 0.03], [0.24, -0.1], [0.05, -0.09], [-0.13, -0.07], [-0.24, -0.09]], 60);
		this.cuerpo.add(pieza(p, lomo, PELO, 0, undefined, TINTA, true));
		for (const [x, y, r] of [[-0.215, 0.05, 0.024], [-0.17, -0.03, 0.018]] as [number, number, number][]) this.cuerpo.add(malla(geo(sElipse(r, r * 0.8, x, y)), p.de(OSC), 1.2));
		// chaleco de policía
		const chal = sSuave([[-0.115, 0.137], [0.05, 0.142], [0.175, 0.152], [0.19, 0.03], [0.165, -0.1], [0.04, -0.098], [-0.1, -0.082], [-0.125, 0.03]], 60, 0.32);
		this.cuerpo.add(pieza(p, chal, '#2F57B8', 1.6, 0.016));
		const pl = pieza(p, sEstrella(6, 0.052, 0.033), DORADO, 3, 0.012);
		pl.position.x = 0.03;
		pl.position.y = 0.03;
		this.cuerpo.add(pl);
		// cabeza
		const cab = this.cabeza;
		cab.position.set(0.31, 0.25, 9 * CAPA);
		cab.add(pieza(p, sElipse(0.175, 0.165), PELO, 0, undefined, TINTA, true));
		this.boca = pieza(p, sSuave([[0.03, -0.075], [0.18, -0.07], [0.2, -0.105], [0.12, -0.155], [0.03, -0.14]], 30), '#7A1F2B', 0.6, 0.018);
		this.lengua = pieza(p, sSuave([[0.08, -0.095], [0.14, -0.092], [0.158, -0.175], [0.12, -0.215], [0.085, -0.175]], 28), '#F0707A', 1.4, 0.013);
		cab.add(this.boca, this.lengua);
		cab.add(pieza(p, sSuave([[0.0, 0.0], [0.13, 0.02], [0.235, 0.012], [0.262, -0.035], [0.215, -0.088], [0.09, -0.098], [0.0, -0.08]], 44), '#FFF3DA', 2.4, 0.02));
		cab.add(pieza(p, sElipse(0.04, 0.032, 0.243, 0.008), '#2A2026', 3.6, 0.012), malla(geo(sElipse(0.011, 0.008, 0.234, 0.018)), p.de('#FFFFFF'), 5));
		cab.add(malla(geo(sElipse(0.02, 0.016, -0.045, 0.1)), p.de(OSC), 1.4), malla(geo(sElipse(0.015, 0.012, 0.0, 0.128)), p.de(OSC), 1.4), malla(geo(sElipse(0.013, 0.01, 0.045, 0.105)), p.de(OSC), 1.4));
		this.ojo = new THREE.Group();
		this.ojo.add(malla(geo(sElipse(0.025, 0.034)), p.de(TINTA)), malla(geo(sElipse(0.009, 0.011, 0.007, 0.012)), p.de('#FFFFFF'), 0.4));
		this.ojo.position.set(0.075, 0.048, 4 * CAPA);
		this.ojoFeliz = malla(trazo(arco([0.04, 0.036], [0.075, 0.09], [0.11, 0.036]), 0.02), p.de(TINTA), 4);
		cab.add(this.ojo, this.ojoFeliz);
		this.oreja = pieza(p, sSuave([[0.02, 0.02], [0.05, -0.07], [0.02, -0.19], [-0.055, -0.21], [-0.085, -0.1], [-0.045, 0.02]], 36), OSC, 5, 0.02);
		this.oreja.position.x = -0.085;
		this.oreja.position.y = 0.105;
		cab.add(this.oreja);
		this.cuerpo.add(cab);
		this.cuerpo.position.y = 0.36;
		this.voltea.add(this.cuerpo);
		this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#120A18', transparent: true, opacity: 0.5, depthWrite: false}));
		this.sombra.rotation.x = -Math.PI / 2;
		this.sombra.position.y = MANCHA;
		this.voltea.position.y = PISA;
		this.sombra.renderOrder = 1;
		this.sombra.scale.set(0.95, 0.5, 1);
		this.g.add(this.voltea, this.sombra);
		this.poner({}, new THREE.Vector3(0, 1, 9));
	}
	poner(q: {x?: number; y?: number; z?: number; escala?: number; mira?: 1 | -1; cola?: number; paso?: number; boca?: number; feliz?: boolean; cabeza?: number; oreja?: number; visible?: boolean; tono?: THREE.Color}, cam: THREE.Vector3) {
		this.g.visible = q.visible ?? true;
		const x = q.x ?? 0;
		const z = q.z ?? 0;
		const y = q.y ?? 0;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(q.escala ?? 1);
		this.voltea.scale.x = q.mira ?? 1;
		const c = q.cola ?? 0;
		this.cola.poner([-0.23, 0.07], [-0.36 - 0.03 * c, 0.1], [-0.36 + 0.1 * c, 0.33 - 0.04 * Math.abs(c)], 0.7);
		const paso = q.paso;
		const base = [-0.15, 0.2, -0.21, 0.14];
		this.patas.forEach((pt, i) => {
			const f = paso === undefined ? 0 : Math.sin(paso * Math.PI * 2 + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.7 : 0));
			const s = paso === undefined ? 0 : Math.max(0, Math.cos(paso * Math.PI * 2 + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.7 : 0)));
			const px = base[i] + f * 0.12;
			const py = s * 0.09;
			pt.doblar([base[i], 0.32], [px, py + 0.05], 0.29, i % 2 ? 1 : -1);
			this.pies[i].position.x = px;
			this.pies[i].position.y = py;
		});
		this.cuerpo.position.y = 0.36 + (paso === undefined ? 0 : 0.025 * Math.abs(Math.sin(paso * Math.PI * 2)));
		const b = q.boca ?? 0;
		this.boca.visible = b > 0.05;
		this.boca.scale.y = 0.5 + 0.7 * b;
		this.lengua.visible = b > 0.3;
		this.lengua.scale.y = 0.75 + 0.25 * b;
		this.ojo.visible = !q.feliz;
		this.ojoFeliz.visible = !!q.feliz;
		this.cabeza.rotation.z = q.cabeza ?? 0;
		this.oreja.rotation.z = q.oreja ?? 0;
		this.p.tono(q.tono ?? new THREE.Color(1, 1, 1));
	}
}

export class Tencha extends Monito {
	baston: THREE.Group;
	bolsa: THREE.Group;
	constructor() {
		super({pierna: 0.3, torso: 0.43, hombro: 0.15, cintura: 0.19, cabeza: 0.285, brazo: 0.4, anchoBrazo: [0.045, 0.037, 0.028], mangaHasta: 0.76, piel: '#DDA277', ropa: '#F4F0E6', manga: '#E2557F', pantalon: '#C98E62', zapato: '#6B3E2E', colorCejas: '#C9CBD6'});
		const p = this.p;
		const H = this.m.torso;
		// falda larga con franja de tejido
		const fal = pieza(p, sPuntos([[-0.19, 0.06], [0.19, 0.06], [0.25, -0.205], [-0.25, -0.205]]), '#3F56B5', 0, undefined, TINTA, true);
		fal.add(malla(geo(sPuntos([[-0.226, -0.1], [0.226, -0.1], [0.243, -0.172], [-0.243, -0.172]])), p.de('#E8384F'), 1));
		for (let i = -4; i <= 4; i++) fal.add(malla(geo(sPuntos([[i * 0.05 - 0.021, -0.136], [i * 0.05, -0.112], [i * 0.05 + 0.021, -0.136], [i * 0.05, -0.16]])), p.de(i % 2 ? DORADO : '#3EC9A7'), 1.6));
		this.falda.add(fal);
		// chal con flecos
		const chal = sPuntos([[-0.12, H - 0.004], [0.12, H - 0.004], [0.178, 0.28], [0.185, 0.17], [0, 0.045], [-0.185, 0.17], [-0.178, 0.28]]);
		this.ropa.add(pieza(p, chal, '#E2557F', 1, 0.016));
		this.raya(this.ropa, [[-0.165, 0.2], [0, 0.092], [0.165, 0.2]], 0.017, 2.4, '#FFB3C8');
		for (let i = -5; i <= 5; i++) {
			const x = i * 0.032;
			const y = 0.05 + Math.abs(i) * 0.0215;
			this.raya(this.ropa, [[x, y], [x, y - 0.04]], 0.012, 0.6, '#B23A60');
		}
		const bro = pieza(p, sElipse(0.026, 0.026), '#3EC9A7', 3, 0.011);
		bro.position.y = H - 0.085;
		this.ropa.add(bro);
		// pelo blanco con trenza-moño y flor
		const mono = pieza(p, sElipse(0.1, 0.09), '#E9EAF1', -3);
		mono.position.x = -0.2;
		mono.position.y = 0.245;
		mono.add(malla(trazo(arco([-0.05, 0.02], [0, 0.06], [0.05, 0.015]), 0.011), p.de('#B5B8C8'), 1));
		this.peloAtras.add(mono);
		const pelo = sSuave([[-0.302, -0.07], [-0.32, 0.07], [-0.24, 0.23], [-0.02, 0.305], [0.2, 0.25], [0.315, 0.08], [0.302, -0.07], [0.255, 0.02], [0.2, 0.135], [0, 0.16], [-0.2, 0.135], [-0.255, 0.02]], 70);
		this.pelo.add(pieza(p, pelo, '#F4F5FA', 0));
		this.raya(this.pelo, [[0, 0.165], [0.004, 0.292]], 0.012, 1.4, '#B5B8C8');
		this.raya(this.pelo, arco([-0.04, 0.18], [-0.14, 0.19], [-0.22, 0.12]), 0.011, 1.4, '#B5B8C8');
		this.raya(this.pelo, arco([0.05, 0.18], [0.14, 0.19], [0.22, 0.12]), 0.011, 1.4, '#B5B8C8');
		const flor = new THREE.Group();
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * Math.PI * 2 + 0.3;
			const pt = pieza(p, sElipse(0.029, 0.029), '#FF6B8B', 0, 0.011);
			pt.position.x = Math.cos(a) * 0.035;
			pt.position.y = Math.sin(a) * 0.035;
			flor.add(pt);
		}
		flor.add(malla(geo(sElipse(0.022, 0.022)), p.de(DORADO), 1.4));
		flor.position.set(0.215, 0.2, 2 * CAPA);
		this.pelo.add(flor);
		// lentes redondos y arrugas
		const aro = (w: number) => trazo(Array.from({length: 25}, (_, i): P2 => [Math.cos((i / 24) * Math.PI * 2) * 0.082, Math.sin((i / 24) * Math.PI * 2) * 0.078]), w);
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			g.add(malla(geo(sElipse(0.08, 0.076)), p.de('#FFFFFF', 0.28)), malla(aro(0.03), p.de(TINTA), 0.4), malla(aro(0.01), p.de('#D9B45A'), 0.7));
			g.position.set(l * 0.108, 0.018, 6 * CAPA);
			this.cara.add(g);
			this.raya(this.cara, arco([l * 0.145, -0.115], [l * 0.17, -0.14], [l * 0.158, -0.17], 5), 0.011, 1, '#A86F4B');
			this.raya(this.cara, arco([l * 0.05, 0.135], [l * 0.1, 0.15], [l * 0.15, 0.132], 5), 0.009, 1, '#B87C55');
		}
		this.raya(this.cara, [[-0.026, 0.024], [0.026, 0.024]], 0.016, 6.4);
		// bastón y bolsa
		this.baston = new THREE.Group();
		const bs: P2[] = [[0, -0.49], [0, 0.03], ...arco([0, 0.03], [0.0, 0.115], [0.065, 0.1], 6), [0.098, 0.05]];
		this.baston.add(malla(trazo(bs, 0.066), p.de(TINTA)), malla(trazo(bs, 0.028), p.de('#A5622A'), 0.4));
		this.bolsa = new THREE.Group();
		this.bolsa.add(malla(trazo(arco([-0.06, -0.08], [0, 0.09], [0.06, -0.08]), 0.036), p.de(TINTA)), malla(trazo(arco([-0.06, -0.08], [0, 0.09], [0.06, -0.08]), 0.014), p.de('#8E3B2A'), 0.3), pieza(p, sSuave([[-0.1, -0.08], [0.1, -0.08], [0.128, -0.2], [0.09, -0.245], [-0.09, -0.245], [-0.128, -0.2]], 40, 0.35), '#C2542F', 0.6, 0.018), malla(geo(sCaja(0.045, 0.03, 0.006, 0, -0.095)), p.de(DORADO), 2));
	}
}

export class Pipo extends Monito {
	paleta: THREE.Group;
	constructor() {
		super({pierna: 0.26, torso: 0.3, hombro: 0.112, cintura: 0.118, cabeza: 0.275, brazo: 0.29, anchoBrazo: [0.036, 0.029, 0.024], mangaHasta: 0.37, mano: 0.98, piel: '#F3C08F', ropa: '#FF7A45', pantalon: '#3C6FD1', zapato: '#F4F4F8', suela: '#E8384F', anchoPierna: [0.032, 0.028, 0.025], colorCejas: '#6B3E1F'});
		const p = this.p;
		this.vestir(this.formaTorso(0.11, 0.165), '#FFE066');
		this.raya(this.ropa, [[-0.045, 0.285], [0, 0.262], [0.045, 0.285]], 0.013, 1);
		for (const l of [-1, 1]) {
			const o = pieza(p, sElipse(0.05, 0.058), '#F3C08F', -1.5);
			o.position.x = l * 0.28;
			o.position.y = -0.045;
			this.cabeza.add(o);
			for (const [x, y] of [[0.165, -0.045], [0.198, -0.058], [0.182, -0.028]] as P2[]) this.raya(this.cara, [[l * x, y], [l * x + 0.0005, y]], 0.013, 2, '#C77F4E');
		}
		// gorra al revés, con mechón
		this.pelo.add(pieza(p, sPuntos([[-0.13, 0.17], [-0.1, 0.075], [-0.05, 0.135], [-0.005, 0.06], [0.04, 0.13], [0.09, 0.08], [0.12, 0.17]]), '#6B3E1F', 0, 0.016));
		const gorra = sSuave([[-0.29, 0.1], [-0.285, 0.22], [-0.17, 0.325], [0, 0.35], [0.17, 0.325], [0.285, 0.22], [0.29, 0.1], [0, 0.155]], 60);
		this.pelo.add(pieza(p, gorra, '#2DB67C', 1));
		this.pelo.add(pieza(p, sSuave([[-0.075, 0.145], [0.075, 0.145], [0.065, 0.2], [0, 0.222], [-0.065, 0.2]], 24), '#F3C08F', 2.2, 0.014));
		this.raya(this.pelo, arco([-0.17, 0.32], [-0.15, 0.22], [-0.13, 0.145]), 0.012, 2.2, '#1C8358');
		this.raya(this.pelo, arco([0.17, 0.32], [0.15, 0.22], [0.13, 0.145]), 0.012, 2.2, '#1C8358');
		const bot = pieza(p, sElipse(0.028, 0.02), '#FFE066', 2.4, 0.012);
		bot.position.y = 0.352;
		this.pelo.add(bot);
		// paleta de caramelo en espiral
		this.paleta = new THREE.Group();
		this.paleta.add(malla(trazo([[0, 0.0], [0, 0.17]], 0.04), p.de(TINTA)), malla(trazo([[0, 0.0], [0, 0.17]], 0.016), p.de('#FFFFFF'), 0.3), pieza(p, sElipse(0.088, 0.088, 0, 0.235), '#FF5D8F', 0.6, 0.018));
		const esp: P2[] = Array.from({length: 40}, (_, i) => {
			const a = (i / 39) * Math.PI * 4.4;
			const r = 0.004 + (i / 39) * 0.07;
			return [Math.cos(a) * r, 0.235 + Math.sin(a) * r];
		});
		this.paleta.add(malla(trazo(esp, 0.016), p.de('#FFFFFF'), 2));
	}
}

/** el que llama por teléfono: capucha, cara en sombra y audífonos */
export class Desconocido extends Monito {
	celular: THREE.Group;
	constructor() {
		super({pierna: 0.5, torso: 0.5, hombro: 0.185, cintura: 0.168, cabeza: 0.26, brazo: 0.545, anchoBrazo: [0.048, 0.041, 0.034], puno: '#3A4356', guante: '#6D5FA8', piel: '#2B2540', ropa: '#4A5468', pantalon: '#2C3040', zapato: '#15131A', antifaz: '#2B2540', tintaBoca: '#8DFFB4', sinRubor: true});
		const p = this.p;
		const H = this.m.torso;
		// capucha: por detrás y con orilla por delante
		const cap = sSuave([[-0.21, -0.29], [-0.345, -0.06], [-0.315, 0.2], [-0.13, 0.37], [0.03, 0.41], [0.2, 0.335], [0.335, 0.15], [0.345, -0.08], [0.21, -0.29]], 70);
		this.peloAtras.add(pieza(p, cap, '#4A5468', 0, undefined, TINTA, true));
		const orilla = Array.from({length: 41}, (_, i): P2 => {
			const a = -Math.PI * 0.42 + (i / 40) * Math.PI * 1.84;
			return [Math.cos(a) * 0.262, Math.sin(a) * 0.268];
		});
		this.pelo.add(malla(trazo(orilla, 0.076), p.de(TINTA), 0), malla(trazo(orilla, 0.034), p.de('#5F6B84'), 0.6));
		// bolsa del frente, cordones
		this.ropa.add(pieza(p, sPuntos([[-0.09, 0.17], [0.09, 0.17], [0.135, 0.045], [-0.135, 0.045]]), '#414A5D', 1, 0.014));
		for (const l of [-1, 1]) {
			this.raya(this.ropa, arco([l * 0.05, H - 0.03], [l * 0.062, H - 0.1], [l * 0.05, H - 0.17], 6), 0.03, 1);
			this.raya(this.ropa, arco([l * 0.05, H - 0.03], [l * 0.062, H - 0.1], [l * 0.05, H - 0.17], 6), 0.012, 1.4, '#8DFFB4');
		}
		// audífonos con micrófono
		const ban = Array.from({length: 25}, (_, i): P2 => {
			const a = Math.PI * 0.03 + (i / 24) * Math.PI * 0.94;
			return [Math.cos(a) * 0.345, 0.02 + Math.sin(a) * 0.405];
		});
		this.pelo.add(malla(trazo(ban, 0.066), p.de(TINTA), 2), malla(trazo(ban, 0.028), p.de('#E8384F'), 2.4));
		for (const l of [-1, 1]) {
			const o = pieza(p, sCaja(0.088, 0.155, 0.036), '#E8384F', 3, 0.02);
			o.position.x = l * 0.338;
			o.position.y = -0.0;
			this.pelo.add(o);
		}
		const mic = arco([-0.34, -0.06], [-0.32, -0.23], [-0.11, -0.2], 12);
		this.pelo.add(malla(trazo(mic, 0.044), p.de(TINTA), 4), malla(trazo(mic, 0.014), p.de('#9AA3B8'), 4.4), pieza(p, sElipse(0.034, 0.026, -0.1, -0.198), '#15131A', 4.6, 0.012));
		// celular con luz verde
		this.celular = new THREE.Group();
		this.celular.add(pieza(p, sCaja(0.115, 0.2, 0.02), '#15131A', 0, 0.014), malla(geo(sCaja(0.092, 0.16, 0.008)), p.de('#8DFFB4'), 1), malla(geo(sElipse(0.028, 0.028, 0, 0.012)), p.de('#1F9E55'), 1.6));
	}
}
