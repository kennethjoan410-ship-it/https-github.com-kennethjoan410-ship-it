import * as THREE from 'three';
import {Memo, sEstrella, sMancha} from '../../banco/elenco';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {malla, Monito, pieza, type Pinturas} from '../../banco/monito';
import {clamp, lerp} from '../../util';
import {DORADO, linea, nube, vuelta} from '../elenco';

/* El elenco del caso 3, «El peor falsificador» (Nueva York, 1938): todos nuevos menos el Inspector y Memo. */

const NEGRO = '#2A2633';
const boton = (m: Monito, x: number, y: number, color: string, r = 0.026, z = 1.6) => {
	m.raya(m.ropa, [[x, y], [x + 0.0004, y]], r + 0.014, z);
	m.raya(m.ropa, [[x, y], [x + 0.0004, y]], r, z + 0.3, color);
};
const orejas = (m: Monito, x: number, y: number, piel: string, sombra: string, k = 1) => {
	for (const l of [-1, 1]) {
		const o = pieza(m.p, sElipse(0.05 * k, 0.062 * k), piel, -1.5, 0.022);
		o.position.x = l * x;
		o.position.y = y;
		o.add(malla(trazo(arco([l * -0.004, 0.028 * k], [l * 0.028 * k, 0], [l * -0.004, -0.028 * k]), 0.013), m.p.de(sombra), 1));
		m.cabeza.add(o);
	}
};
const lunares = (m: Monito, g: THREE.Object3D, ps: P2[], z: number, r = 0.016, color = '#FFFFFF') => {
	for (const [x, y] of ps) g.add(malla(geo(sElipse(r, r, x, y)), m.p.de(color), z));
};

/** la tendera: rulos de los años treinta, pañoleta con orejas y lápiz detrás de la oreja */
export class Tendera extends Monito {
	private rulos: THREE.Group[] = [];
	private lapiz: THREE.Group;
	private aretes: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.42, torso: 0.46, hombro: 0.15, cintura: 0.165, panza: 0.022, cabeza: 0.292, brazo: 0.51, anchoBrazo: [0.052, 0.044, 0.036], mangaHasta: 0.36, piel: '#F9CFA6', ropa: '#F2574F', pantalon: '#F9CFA6', zapato: '#2F6FB5', suela: '#FFFFFF', colorCejas: '#2E2233', bocaAlto: 0.15});
		const p = this.p;
		const H = this.m.torso;
		// vestido rojo de lunares y delantal con bolsas
		this.falda.add(pieza(p, sSuave([[-0.165, 0.05], [0.165, 0.05], [0.25, -0.14], [0.3, -0.31], [0.13, -0.335], [0, -0.318], [-0.13, -0.335], [-0.3, -0.31], [-0.25, -0.14]], 80, 0.3), '#F2574F', 0, undefined, TINTA, true));
		lunares(this, this.falda, [[-0.225, -0.13], [-0.255, -0.235], [0.225, -0.13], [0.255, -0.235], [-0.2, -0.04], [0.2, -0.04], [-0.215, -0.29], [0.215, -0.29]], 1);
		this.falda.add(pieza(p, sSuave([[-0.115, 0.04], [0.115, 0.04], [0.18, -0.13], [0.185, -0.235], [0, -0.262], [-0.185, -0.235], [-0.18, -0.13]], 60, 0.32), '#FFFDF4', 1.6, 0.016));
		this.falda.add(malla(trazo(arco([-0.178, -0.215], [0, -0.262], [0.178, -0.215], 14), 0.014), p.de(DORADO), 2.6));
		for (const l of [-1, 1]) this.falda.add(malla(trazo([[l * 0.05, -0.07], [l * 0.05, -0.15], [l * 0.12, -0.145], [l * 0.112, -0.065]], 0.011), p.de(DORADO), 2.6));
		this.vestir(sPuntos([[-0.095, 0], [0.095, 0], [0.09, 0.27], [-0.09, 0.27]]), '#FFFDF4', 0.5);
		this.raya(this.ropa, [[-0.095, 0.01], [-0.09, 0.27], [0.09, 0.27], [0.095, 0.01]], 0.013, 0.9);
		this.raya(this.ropa, [[-0.082, 0.245], [0.082, 0.245]], 0.013, 0.9, DORADO);
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.078, 0.27], [l * 0.09, H - 0.01]], 0.026, 0.8, '#FFFDF4');
		lunares(this, this.ropa, [[-0.13, 0.33], [0.13, 0.33], [-0.135, 0.2], [0.135, 0.2], [0, 0.36], [-0.14, 0.09], [0.14, 0.09]], 0.4, 0.015);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, H - 0.03], [l * 0.05, H - 0.004], [l * 0.12, H - 0.012], [l * 0.105, H - 0.075], [l * 0.045, H - 0.085]], 26, 0.4), '#FFFFFF', 1.4, 0.013));
		// ---- pelo negro azulado: melena corta, dos rulos grandes y pañoleta
		const N = '#33294F';
		this.peloAtras.add(pieza(p, sSuave([[0, 0.3], [-0.24, 0.24], [-0.335, 0.04], [-0.35, -0.16], [-0.28, -0.265], [-0.17, -0.25], [0, -0.2], [0.17, -0.25], [0.28, -0.265], [0.35, -0.16], [0.335, 0.04], [0.24, 0.24]], 90, 0.45), N, 0, 0.023, TINTA, true));
		for (const l of [-1, 1]) {
			const r = new THREE.Group();
			r.add(pieza(p, sElipse(0.128, 0.116), N, 0, 0.02), malla(trazo(Array.from({length: 26}, (_, i): P2 => {
				const a = l * i * 0.42 + 1.2;
				const q = 0.09 * (1 - i / 27);
				return [Math.cos(a) * q, Math.sin(a) * q * 0.92];
			}), 0.015), p.de('#6A5AA0'), 1.2));
			r.position.set(l * 0.142, 0.262, 1 * CAPA);
			this.rulos.push(r);
			this.pelo.add(r);
			this.pelo.add(pieza(p, sSuave([[l * 0.29, 0.13], [l * 0.31, 0.0], [l * 0.302, -0.12], [l * 0.262, -0.15], [l * 0.258, -0.02], [l * 0.238, 0.1]], 30, 0.45), N, 0, 0.018));
			const ar = new THREE.Group();
			ar.add(malla(trazo(vuelta(0.032, 0.036, 0, -0.036, 18), 0.026), p.de(TINTA)), malla(trazo(vuelta(0.032, 0.036, 0, -0.036, 18), 0.012), p.de(DORADO), 0.4));
			ar.position.set(l * 0.292, -0.15, 3 * CAPA);
			this.aretes.push(ar);
			this.pelo.add(ar);
		}
		const v = pieza(p, sSuave([[-0.302, 0.075], [-0.268, 0.188], [-0.12, 0.236], [0, 0.246], [0.12, 0.236], [0.268, 0.188], [0.302, 0.075], [0.16, 0.146], [0, 0.166], [-0.16, 0.146]], 70, 0.42), '#FFD23F', 4, 0.019);
		lunares(this, v, [[-0.22, 0.142], [-0.11, 0.192], [0, 0.206], [0.11, 0.192], [0.22, 0.142]], 1, 0.014, '#F2574F');
		this.pelo.add(v);
		for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[0.0, 0.225], [l * 0.05, 0.33], [l * 0.118, 0.37], [l * 0.098, 0.265]], 24, 0.45), '#FFD23F', 5, 0.016));
		this.pelo.add(pieza(p, sElipse(0.032, 0.028, 0, 0.236), '#FFD23F', 6.4, 0.014));
		// lápiz detrás de la oreja y pestañas
		this.lapiz = new THREE.Group();
		this.lapiz.add(linea(p, [[-0.02, -0.03], [0.11, 0.12]], 0.028, '#4FC07A', 0, 0.015), pieza(p, sPuntos([[0.1, 0.13], [0.12, 0.11], [0.145, 0.155]]), '#F6D2AC', 0.5, 0.011));
		this.lapiz.position.set(0.262, 0.0, 7 * CAPA);
		this.pelo.add(this.lapiz);
		for (const l of [-1, 1]) for (const [a, b] of [[0.03, 0.026], [0.012, 0.03]]) this.raya(this.cara, [[l * (0.148 + a * 0.3), 0.046 + a], [l * (0.148 + a * 0.3 + b), 0.066 + a * 1.5]], 0.013, 4);
	}
	/** rulos, aretes y lápiz brincan con el grito */
	brinca(k: number, t: number) {
		this.rulos.forEach((r, i) => {
			const l = i ? 1 : -1;
			r.position.y = 0.262 + 0.05 * k;
			r.rotation.z = l * 0.5 * k * Math.sin(t * 22);
			r.scale.setScalar(1 + 0.12 * k);
		});
		this.aretes.forEach((r, i) => (r.rotation.z = (i ? 1 : -1) * 0.9 * k * Math.sin(t * 26)));
		this.lapiz.position.y = 0.09 * k;
		this.lapiz.rotation.z = 0.5 * k;
	}
}

/** la barba de diez años: un metro de pelo */
export const barbota = (p: Pinturas) => {
	const g = pieza(p, sSuave([[-0.2, 0.0], [-0.232, -0.2], [-0.2, -0.45], [-0.215, -0.66], [-0.13, -0.82], [-0.085, -0.93], [-0.02, -0.88], [0.02, -1.0], [0.09, -0.9], [0.14, -0.8], [0.215, -0.64], [0.195, -0.42], [0.232, -0.2], [0.2, 0.0], [0, 0.05]], 110, 0.45), '#6B3E22', 0, 0.024, TINTA, true);
	for (const [x, y0, y1] of [[-0.13, -0.1, -0.6], [-0.05, -0.16, -0.8], [0.04, -0.14, -0.84], [0.12, -0.1, -0.62]]) g.add(malla(trazo(Array.from({length: 14}, (_, i): P2 => [x + 0.018 * Math.sin(i * 1.1 + x * 20), lerp(y0, y1, i / 13)]), 0.014), p.de('#94602F'), 1.4));
	return g;
};

/** agente del Servicio Secreto: sombrero, lentes oscuros… y una barba que crece diez años */
export class Agente extends Monito {
	private lentes = new THREE.Group();
	private barbas = new THREE.Group();
	private bigote = new THREE.Group();
	sombrero = new THREE.Group();
	constructor() {
		super({pierna: 0.62, torso: 0.5, hombro: 0.172, cintura: 0.138, cabeza: 0.264, cabezaY: 0.288, cuello: 0.015, brazo: 0.58, anchoBrazo: [0.047, 0.039, 0.032], puno: '#FFFFFF', piel: '#F3C29A', ropa: '#46507E', pantalon: '#39416A', zapato: '#16131D', colorCejas: '#6B3E22', bocaY: -0.165, bocaAlto: 0.11});
		const p = this.p;
		const H = this.m.torso;
		// camisa, corbata, solapas y placa
		this.vestir(sPuntos([[-0.085, H - 0.004], [0.085, H - 0.004], [0.02, 0.2], [-0.02, 0.2]]), '#FFFFFF', 0.4);
		this.vestir(sPuntos([[-0.026, H - 0.03], [0.026, H - 0.03], [0.018, H - 0.07], [0.038, 0.25], [0, 0.2], [-0.038, 0.25], [-0.018, H - 0.07]]), '#C2385A', 0.8);
		this.raya(this.ropa, [[-0.018, H - 0.07], [0.018, H - 0.07]], 0.011, 1.1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sPuntos([[l * 0.08, H - 0.002], [l * 0.13, H - 0.07], [l * 0.095, H - 0.1], [l * 0.115, H - 0.13], [l * 0.012, 0.18]]), '#56629A', 1.4, 0.013));
		boton(this, 0, 0.13, NEGRO, 0.02, 1.4);
		boton(this, 0, 0.06, NEGRO, 0.02, 1.4);
		const e = pieza(p, sEstrella(5, 0.036, 0.016, -0.098, 0.23), DORADO, 2.2, 0.012);
		this.ropa.add(e);
		// ---- cara: orejas, narizota, patillas y lentes oscuros
		orejas(this, 0.268, -0.03, '#F3C29A', '#C98A60', 0.94);
		const C = '#6B3E22';
		for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[l * 0.21, 0.16], [l * 0.272, 0.13], [l * 0.28, -0.02], [l * 0.252, -0.075], [l * 0.236, 0.04]], 24, 0.4), C, -0.4, 0.016));
		this.cara.add(pieza(p, sSuave([[0, 0.0], [-0.036, -0.05], [-0.034, -0.085], [0, -0.1], [0.034, -0.085], [0.036, -0.05]], 26, 0.5), '#EBAA82', 9.6, 0.015));
		for (const l of [-1, 1]) {
			this.lentes.add(pieza(p, sSuave([[l * 0.026, 0.062], [l * 0.196, 0.068], [l * 0.196, -0.012], [l * 0.115, -0.06], [l * 0.038, -0.028]], 34, 0.35), '#221C38', 0, 0.016), malla(trazo([[l * 0.07, 0.034], [l * 0.096, -0.014]], 0.014), p.de('#8FA0E8'), 1.6), malla(trazo([[l * 0.104, 0.036], [l * 0.12, 0.006]], 0.01), p.de('#8FA0E8'), 1.6));
			this.lentes.add(malla(trazo([[l * 0.19, 0.05], [l * 0.29, 0.06]], 0.02), p.de(TINTA), 0));
		}
		this.lentes.add(malla(trazo([[-0.03, 0.048], [0.03, 0.048]], 0.022), p.de(TINTA), 1.4));
		this.lentes.position.z = 8 * CAPA;
		this.cara.add(this.lentes);
		// ---- la barba: mide un metro y se encoge
		const b = this.barbas;
		b.add(barbota(p));
		b.position.set(0, -0.125, 6.5 * CAPA);
		this.cabeza.add(b);
		for (const l of [-1, 1]) this.bigote.add(pieza(p, sSuave([[0, -0.1], [l * 0.06, -0.085], [l * 0.14, -0.11], [l * 0.2, -0.17], [l * 0.13, -0.16], [l * 0.05, -0.146], [0, -0.138]], 40, 0.45), C, 7.4, 0.015));
		this.cara.add(this.bigote);
		// ---- sombrero de ala
		const g = this.sombrero;
		g.add(pieza(p, sSuave([[-0.21, 0.0], [-0.215, 0.13], [-0.16, 0.225], [-0.05, 0.215], [0, 0.19], [0.05, 0.215], [0.16, 0.225], [0.215, 0.13], [0.21, 0.0], [0, 0.03]], 70, 0.4), '#7C86B8', 0, 0.022, TINTA, true));
		g.add(malla(geo(sPuntos([[-0.212, 0.0], [-0.216, 0.066], [0, 0.092], [0.216, 0.066], [0.212, 0.0], [0, 0.03]])), p.de(NEGRO), 1.2), malla(trazo(arco([-0.06, 0.2], [0, 0.13], [0.06, 0.2], 8), 0.012), p.de('#56609A'), 1));
		g.add(pieza(p, sSuave([[-0.4, 0.04], [-0.3, -0.018], [0, 0.026], [0.3, -0.018], [0.4, 0.04], [0.33, -0.056], [0, -0.032], [-0.33, -0.056]], 70, 0.4), '#7C86B8', 2.2, 0.02, TINTA, true));
		this.pon(0);
		this.pelo.add(g);
		this.barba(0);
		this.baja(0);
	}
	/** el sombrero brinca */
	pon(y: number, giro = 0) {
		this.sombrero.position.set(0, 0.17 + y, 2 * CAPA);
		this.sombrero.rotation.z = giro;
	}
	/** 0 rasurado, 1 hasta el piso */
	barba(k: number, mece = 0) {
		const b = this.barbas;
		b.visible = k > 0.02;
		this.bigote.visible = k > 0.12;
		b.scale.set(lerp(0.82, 1.06, clamp(k * 1.6)), Math.max(0.03, 1.12 * k), 1);
		b.rotation.z = mece;
	}
	/** los lentes se resbalan y se le ven los ojos */
	baja(k: number, giro = 0) {
		this.lentes.position.y = 0.018 - 0.105 * k;
		this.lentes.rotation.z = giro + 0.06 * k;
	}
}

/** el impresor: manos negras de tinta, visera verde y bigote de manubrio. Se ve sospechosísimo */
export class Impresor extends Monito {
	constructor() {
		super({pierna: 0.46, torso: 0.47, hombro: 0.17, cintura: 0.178, panza: 0.03, cabeza: 0.288, brazo: 0.51, anchoBrazo: [0.054, 0.046, 0.038], mangaHasta: 0.5, piel: '#EDB98E', ropa: '#E4ECFF', manga: '#E4ECFF', rayaManga: '#8FA6E8', pantalon: '#5A5F96', zapato: '#8A4B2A', suela: '#F3E3C3', guante: '#352C52', colorCejas: '#4A2E22', bocaY: -0.182, bocaAlto: 0.1});
		const p = this.p;
		const H = this.m.torso;
		for (const x of [-0.14, -0.105, 0.105, 0.14]) this.raya(this.ropa, [[x, H - 0.05], [x * 1.05, 0.02]], 0.012, 0.3, '#8FA6E8');
		// delantal de cuero manchado
		this.falda.add(pieza(p, sSuave([[-0.14, 0.04], [0.14, 0.04], [0.19, -0.1], [0.185, -0.25], [0, -0.272], [-0.185, -0.25], [-0.19, -0.1]], 60, 0.3), '#C98A4B', 1.6, 0.02, TINTA, true));
		this.vestir(sPuntos([[-0.125, 0], [0.125, 0], [0.098, 0.31], [-0.098, 0.31]]), '#C98A4B', 0.6);
		this.raya(this.ropa, [[-0.125, 0.01], [-0.098, 0.31], [0.098, 0.31], [0.125, 0.01]], 0.014, 0.9);
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.088, 0.31], [l * 0.1, H - 0.01]], 0.028, 0.8, '#A56A33');
		for (const [g, x, y, r, c, s] of [[this.ropa, -0.05, 0.2, 0.042, '#352C52', 3], [this.ropa, 0.06, 0.1, 0.034, '#352C52', 5], [this.falda, 0.08, -0.1, 0.05, '#352C52', 9], [this.falda, -0.09, -0.17, 0.038, '#352C52', 12]] as [THREE.Group, number, number, number, string, number][]) {
			const m = malla(geo(sMancha(r, s)), p.de(c), 2.8);
			m.position.x = x;
			m.position.y = y;
			g.add(m);
		}
		orejas(this, 0.294, -0.03, '#EDB98E', '#C08455');
		// pelo castaño alborotado, bigote de manubrio y tinta en el cachete
		const C = '#7A4A2E';
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.268, 0.1, 0.052], [l * 0.292, 0.03, 0.046], [l * 0.24, 0.17, 0.054]], C, -0.4, 0.018));
		this.pelo.add(nube(p, [[-0.17, 0.262, 0.066], [-0.07, 0.308, 0.07], [0.05, 0.312, 0.07], [0.155, 0.27, 0.066]], C, -0.4, 0.019));
		for (const l of [-1, 1]) this.cara.add(pieza(p, sSuave([[0, -0.095], [l * 0.06, -0.085], [l * 0.13, -0.115], [l * 0.18, -0.1], [l * 0.196, -0.055], [l * 0.166, -0.058], [l * 0.215, -0.02], [l * 0.236, -0.085], [l * 0.2, -0.15], [l * 0.12, -0.16], [l * 0.04, -0.135]], 60, 0.45), C, 6, 0.014));
		this.cara.add(pieza(p, sElipse(0.048, 0.042, 0, -0.056), '#E38F6E', 7.4, 0.015));
		const m = malla(geo(sMancha(0.05, 21)), p.de('#352C52'), 1.6);
		m.position.x = -0.19;
		m.position.y = -0.1;
		this.cara.add(m);
		// visera verde transparente
		const v = new THREE.Group();
		v.add(malla(geo(sSuave([[-0.29, 0.0], [0, 0.045], [0.29, 0.0], [0.3, -0.05], [0.16, -0.098], [0, -0.108], [-0.16, -0.098], [-0.3, -0.05]], 60, 0.4)), p.de('#35C27A', 0.62), 0.6), malla(trazo([...arco([-0.29, 0.0], [-0.33, -0.05], [-0.16, -0.098], 10), ...arco([-0.16, -0.098], [0, -0.118], [0.16, -0.098], 10), ...arco([0.16, -0.098], [0.33, -0.05], [0.29, 0.0], 10)], 0.02), p.de(TINTA), 1), pieza(p, sSuave([[-0.292, -0.01], [0, 0.03], [0.292, -0.01], [0.286, 0.045], [0, 0.088], [-0.286, 0.045]], 50, 0.35), '#1F8F58', 2, 0.018));
		v.position.set(0, 0.15, 2 * CAPA);
		this.pelo.add(v);
	}
}

/** el abuelito: chiquito, con un solo diente, chaleco tejido y pantuflas. No rompe un plato */
export class Abuelito extends Monito {
	private mechones: THREE.Group[] = [];
	aureola = new THREE.Group();
	lentesCine = new THREE.Group();
	constructor() {
		super({pierna: 0.23, torso: 0.36, hombro: 0.118, cintura: 0.132, panza: 0.014, cabeza: 0.276, cabezaY: 0.262, cuello: -0.01, brazo: 0.375, anchoBrazo: [0.043, 0.037, 0.031], mano: 1.0, puno: '#FFFFFF', piel: '#FBD0B4', ropa: '#E8A33A', manga: '#BFE3FA', pantalon: '#8A7466', zapato: '#D9485F', suela: '#FFE3C4', colorCejas: '#FFFFFF', bocaY: -0.138, bocaAlto: 0.115});
		const p = this.p;
		const H = this.m.torso;
		// camisa con moño, chaleco de rombos
		this.vestir(sPuntos([[-0.07, H - 0.004], [0.07, H - 0.004], [0, H - 0.115]]), '#BFE3FA', 0.4);
		this.raya(this.ropa, [[-0.07, H - 0.004], [0, H - 0.115], [0.07, H - 0.004]], 0.014, 0.9);
		for (const x of [-0.062, 0.062]) this.vestir(sPuntos([[x, 0.2], [x + 0.036, 0.145], [x, 0.09], [x - 0.036, 0.145]]), '#C9583A', 0.7);
		for (const x of [-0.062, 0.062]) this.vestir(sPuntos([[x, 0.092], [x + 0.036, 0.04], [x, 0.0], [x - 0.036, 0.04]]), '#6AA7A0', 0.7);
		this.raya(this.ropa, [[0, H - 0.115], [0, 0.03]], 0.012, 0.9);
		for (const y of [0.2, 0.135, 0.07]) boton(this, 0, y, '#FFF3D0', 0.016, 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, H - 0.036], [l * 0.045, H - 0.006], [l * 0.09, H - 0.012], [l * 0.085, H - 0.075], [l * 0.045, H - 0.066]], 24, 0.45), '#E8505B', 2, 0.013));
		this.ropa.add(pieza(p, sElipse(0.017, 0.017, 0, H - 0.04), '#B92F45', 3, 0.011));
		// ---- orejotas, mechones de algodón y tres pelos
		orejas(this, 0.29, -0.035, '#FBD0B4', '#E39A7C', 1.3);
		for (const l of [-1, 1]) {
			const m = nube(p, [[l * 0.262, 0.085, 0.056], [l * 0.312, 0.05, 0.05], [l * 0.3, 0.125, 0.048], [l * 0.35, 0.095, 0.036]], '#FFFFFF', -0.4, 0.018);
			this.mechones.push(m);
			this.pelo.add(m);
		}
		for (const [x, a] of [[-0.03, -0.05], [0.005, 0.012], [0.04, 0.07]]) this.pelo.add(malla(trazo(arco([x, 0.25], [x + a * 0.2, 0.33], [x + a * 1.5, 0.355], 7), 0.026), p.de(TINTA), -1), malla(trazo(arco([x, 0.25], [x + a * 0.2, 0.33], [x + a * 1.5, 0.355], 7), 0.01), p.de('#FFFFFF'), -0.6));
		this.pelo.add(malla(trazo(arco([-0.16, 0.17], [-0.11, 0.215], [-0.04, 0.225], 6), 0.02), p.de('#FFFFFF', 0.75), 0.4));
		// lentes redondos, nariz de bolita, arruguitas y diente solito
		for (const l of [-1, 1]) {
			this.cara.add(malla(trazo(vuelta(0.088, 0.09, l * 0.108, 0.016, 30), 0.027), p.de(TINTA), 6.4), malla(trazo(vuelta(0.088, 0.09, l * 0.108, 0.016, 30), 0.012), p.de(DORADO), 6.8), malla(geo(sElipse(0.076, 0.078, l * 0.108, 0.016)), p.de('#DFF6FF', 0.2), 6.2));
			this.raya(this.cara, arco([l * 0.2, 0.0], [l * 0.228, -0.012], [l * 0.24, -0.036], 5), 0.01, 2, '#D98F70');
			this.raya(this.cara, arco([l * 0.2, 0.032], [l * 0.23, 0.036], [l * 0.25, 0.026], 5), 0.01, 2, '#D98F70');
		}
		this.cara.add(malla(trazo(arco([-0.024, 0.022], [0, 0.04], [0.024, 0.022], 6), 0.02), p.de(TINTA), 6.6), pieza(p, sElipse(0.04, 0.036, 0, -0.054), '#F59A8C', 7.6, 0.014), malla(geo(sElipse(0.011, 0.008, -0.013, -0.042)), p.de('#FFFFFF', 0.8), 8.8));
		this.cara.add(pieza(p, sCaja(0.026, 0.028, 0.006, 0.018, -0.162), '#FFFFFF', 5.6, 0.009));
		// cosas de cuento: aureola de angelito y lentes de estrella
		const a = this.aureola;
		a.add(malla(trazo(vuelta(0.17, 0.046, 0, 0, 34), 0.052), p.de(TINTA)), malla(trazo(vuelta(0.17, 0.046, 0, 0, 34), 0.028), p.de('#FFE35E'), 0.5), malla(trazo(arco([-0.13, 0.024], [0, 0.05], [0.13, 0.024], 8), 0.009), p.de('#FFFFFF'), 1));
		a.position.set(0, 0.44, 0);
		this.pelo.add(a);
		for (const l of [-1, 1]) this.lentesCine.add(pieza(p, sEstrella(5, 0.128, 0.07, l * 0.112, 0.012), '#FF5D8F', 0, 0.018), malla(geo(sElipse(0.056, 0.056, l * 0.112, 0.012)), p.de('#2A2148'), 1.6), malla(trazo([[l * 0.095, 0.034], [l * 0.115, 0.0]], 0.014), p.de('#FFFFFF', 0.9), 2.2));
		this.lentesCine.position.z = 9.4 * CAPA;
		this.cara.add(this.lentesCine);
		this.vida(0);
	}
	/** los mechones flotan */
	vida(t: number) {
		this.mechones.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * 0.05 * Math.sin(t * 5 + i)));
	}
}

/** los niños del terreno baldío: 0 gorro de orejeras, 1 trenzas y orejeras de peluche, 2 el chiquito de la bufandota */
export class Nino extends Monito {
	private punta: THREE.Group | null = null;
	private trenzas: THREE.Group[] = [];
	constructor(public tipo: 0 | 1 | 2) {
		super([
			{pierna: 0.24, torso: 0.31, hombro: 0.112, cintura: 0.13, panza: 0.012, cabeza: 0.256, brazo: 0.34, anchoBrazo: [0.05, 0.044, 0.037] as [number, number, number], mano: 0.98, guante: '#FFC93C', orillaGuante: '#FFFFFF', piel: '#F7C9A0', ropa: '#E8505B', pantalon: '#3F5FA8', zapato: '#5A3A26', suela: '#E9C89A', colorCejas: '#B5622D', bocaAlto: 0.15},
			{pierna: 0.22, torso: 0.31, hombro: 0.108, cintura: 0.13, panza: 0.01, cabeza: 0.254, brazo: 0.33, anchoBrazo: [0.05, 0.044, 0.037] as [number, number, number], mano: 0.98, guante: '#FF8FB8', orillaGuante: '#FFFFFF', piel: '#B97A4E', ropa: '#FFC93C', pantalon: '#C2486A', zapato: '#7D3F8E', suela: '#F3E3C3', colorCejas: '#33211A', bocaAlto: 0.15},
			{pierna: 0.16, torso: 0.27, hombro: 0.108, cintura: 0.132, panza: 0.014, cabeza: 0.25, brazo: 0.28, anchoBrazo: [0.05, 0.046, 0.04] as [number, number, number], mano: 0.94, guante: '#E8505B', orillaGuante: '#FFFFFF', piel: '#FBD7BE', ropa: '#3FAE8B', pantalon: '#4A4F8A', zapato: '#2A2633', colorCejas: '#D9A23C', bocaAlto: 0.13},
		][tipo]);
		const p = this.p;
		const H = this.m.torso;
		const abrigo = ['#E8505B', '#FFC93C', '#3FAE8B'][tipo];
		this.falda.add(pieza(p, sSuave([[-0.125, 0.05], [0.125, 0.05], [0.165, -0.07], [0.172, -0.13], [0, -0.14], [-0.172, -0.13], [-0.165, -0.07]], 50, 0.3), abrigo, 0, undefined, TINTA, true));
		this.raya(this.falda, [[0, 0.04], [0, -0.13]], 0.012, 1);
		this.raya(this.ropa, [[0, H - 0.05], [0, 0.01]], 0.012, 0.6);
		for (const y of [0.18, 0.1, 0.02]) boton(this, 0.026, y, tipo === 1 ? '#C2486A' : '#FFF3D0', 0.02, 1);
		if (tipo === 0) {
			// cuello de peluche, gorro de aviador, pecas y ventana en los dientes
			this.ropa.add(nube(p, [[-0.08, H - 0.02, 0.034], [-0.028, H - 0.034, 0.034], [0.028, H - 0.034, 0.034], [0.08, H - 0.02, 0.034]], '#FFF3D0', 2, 0.015));
			for (const l of [-1, 1]) for (const [x, y] of [[0.13, -0.055], [0.16, -0.075], [0.165, -0.045]]) this.cara.add(malla(geo(sElipse(0.0085, 0.0085, l * x, y)), p.de('#C9723E'), 1.6));
			this.pelo.add(pieza(p, sPuntos([[-0.13, 0.16], [-0.1, 0.075], [-0.05, 0.13], [-0.012, 0.055], [0.04, 0.128], [0.09, 0.08], [0.12, 0.16]]), '#C9723E', 0, 0.016));
			this.pelo.add(pieza(p, sSuave([[-0.275, 0.09], [-0.25, 0.24], [-0.12, 0.33], [0, 0.345], [0.12, 0.33], [0.25, 0.24], [0.275, 0.09], [0.14, 0.13], [0, 0.145], [-0.14, 0.13]], 70, 0.42), '#4F7BD0', 1, 0.021, TINTA, true));
			for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[l * 0.232, 0.13], [l * 0.285, 0.1], [l * 0.318, -0.06], [l * 0.3, -0.16], [l * 0.25, -0.165], [l * 0.232, -0.05]], 36, 0.42), '#4F7BD0', 2.4, 0.019), malla(trazo([[l * 0.272, -0.02], [l * 0.274, -0.1]], 0.036), p.de('#FFF3D0'), 3.6), malla(trazo([[l * 0.275, -0.16], [l * 0.268, -0.25]], 0.026), p.de(TINTA), 2), malla(trazo([[l * 0.275, -0.16], [l * 0.268, -0.25]], 0.01), p.de('#FFF3D0'), 2.3));
			this.pelo.add(nube(p, [[-0.17, 0.125, 0.04], [-0.1, 0.15, 0.042], [-0.02, 0.16, 0.042], [0.06, 0.157, 0.042], [0.14, 0.137, 0.04], [0.2, 0.11, 0.034], [-0.22, 0.105, 0.034]], '#FFF3D0', 3.4, 0.016));
			this.cara.add(malla(geo(sCaja(0.02, 0.022, 0.003, -0.012, -0.13)), p.de('#7A1F2B'), 5.6));
		} else if (tipo === 1) {
			// cuello redondo, trenzas con moños y orejeras rosas
			for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, H - 0.03], [l * 0.045, H - 0.004], [l * 0.1, H - 0.012], [l * 0.09, H - 0.07], [l * 0.035, H - 0.08]], 26, 0.4), '#C2486A', 1.4, 0.013));
			const N = '#3E2A22';
			this.pelo.add(pieza(p, sSuave([[-0.262, -0.02], [-0.262, 0.16], [-0.13, 0.275], [0, 0.288], [0.13, 0.275], [0.262, 0.16], [0.262, -0.02], [0.226, 0.075], [0.12, 0.15], [0.01, 0.2], [-0.12, 0.15], [-0.226, 0.075]], 80, 0.42), N, 0, 0.02, TINTA, true), malla(trazo(arco([0.005, 0.2], [0.012, 0.25], [0, 0.288], 5), 0.011), p.de('#7A5A48'), 1.4));
			for (const l of [-1, 1]) {
				const t = new THREE.Group();
				t.add(nube(p, [[0, 0, 0.05], [l * 0.02, -0.075, 0.046], [l * 0.022, -0.145, 0.042]], N, 0, 0.018), nube(p, [[l * 0.022, -0.235, 0.034], [l * 0.03, -0.262, 0.022]], N, -0.2, 0.016));
				for (const s of [-1, 1]) t.add(pieza(p, sSuave([[l * 0.022, -0.196], [l * 0.022 + s * 0.055, -0.168], [l * 0.022 + s * 0.058, -0.226]], 18, 0.45), '#FF5D8F', 1.6, 0.013));
				t.position.set(l * 0.275, -0.1, 1.4 * CAPA);
				this.trenzas.push(t);
				this.pelo.add(t);
				this.pelo.add(pieza(p, sElipse(0.068, 0.084, l * 0.272, -0.012), '#FF8FB8', 3.4, 0.018), malla(geo(sElipse(0.034, 0.046, l * 0.272, -0.012)), p.de('#FFC2D8'), 4.4));
			}
			this.pelo.add(malla(trazo([...arco([-0.27, 0.06], [-0.24, 0.3], [0, 0.306], 12), ...arco([0, 0.306], [0.24, 0.3], [0.27, 0.06], 12).slice(1)], 0.044), p.de(TINTA), 2), malla(trazo([...arco([-0.27, 0.06], [-0.24, 0.3], [0, 0.306], 12), ...arco([0, 0.306], [0.24, 0.3], [0.27, 0.06], 12).slice(1)], 0.02), p.de('#FF5D8F'), 2.4));
		} else {
			// gorro con pompón y bufanda que le tapa media cara
			this.pelo.add(nube(p, [[0.012, 0.36, 0.062]], '#FFFFFF', -1, 0.018));
			this.pelo.add(pieza(p, sPuntos([[-0.1, 0.12], [-0.06, 0.055], [-0.02, 0.11], [0.03, 0.05], [0.075, 0.12]]), '#E9B94A', 0, 0.015));
			this.pelo.add(pieza(p, sSuave([[-0.262, 0.1], [-0.235, 0.24], [-0.11, 0.32], [0, 0.335], [0.11, 0.32], [0.235, 0.24], [0.262, 0.1], [0, 0.14]], 60, 0.42), '#E8505B', 1, 0.02, TINTA, true));
			for (const [a, b] of [[-0.15, -0.115], [-0.02, 0.0], [0.115, 0.1]]) this.pelo.add(malla(trazo(arco([a, 0.17], [a * 0.95, 0.24], [b * 0.6, 0.31], 6), 0.026), p.de('#FFFFFF'), 2));
			this.pelo.add(pieza(p, sSuave([[-0.275, 0.075], [0, 0.118], [0.275, 0.075], [0.282, 0.15], [0, 0.198], [-0.282, 0.15]], 50, 0.35), '#FFFFFF', 3, 0.018));
			const b = pieza(p, sSuave([[-0.262, -0.075], [-0.12, -0.11], [0, -0.12], [0.12, -0.11], [0.262, -0.075], [0.29, -0.17], [0.23, -0.262], [0, -0.29], [-0.23, -0.262], [-0.29, -0.17]], 70, 0.4), '#FFC93C', 6, 0.021, TINTA, true);
			for (const x of [-0.19, -0.065, 0.06, 0.185]) b.add(malla(trazo(arco([x, -0.115 + 0.12 * x * x], [x * 1.06, -0.19], [x * 0.98, -0.268 + 0.6 * x * x], 6), 0.036), p.de('#F0713C'), 1));
			this.pelo.add(b);
			this.punta = new THREE.Group();
			this.punta.add(pieza(p, sPuntos([[-0.048, 0.02], [0.048, 0.02], [0.056, -0.25], [-0.05, -0.25]]), '#FFC93C', 0, 0.018));
			for (const y of [-0.05, -0.13, -0.21]) this.punta.add(malla(trazo([[-0.044, y], [0.05, y]], 0.034), p.de('#F0713C'), 1));
			for (const x of [-0.035, 0.0, 0.036]) this.punta.add(malla(trazo([[x, -0.25], [x, -0.285]], 0.018), p.de(TINTA), 0.6));
			this.punta.position.set(0.17, -0.25, 8 * CAPA);
			this.pelo.add(this.punta);
		}
	}
	vida(t: number, k = 1) {
		if (this.punta) this.punta.rotation.z = 0.14 + 0.12 * k * Math.sin(t * 8);
		this.trenzas.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * (0.1 + 0.16 * k * Math.sin(t * 9 + i))));
	}
}

/** el juez: toga, cachetes de bulldog y cejas que se mueven solas */
export class Juez extends Monito {
	private lentes = new THREE.Group();
	private cejota: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.4, torso: 0.56, hombro: 0.215, cintura: 0.225, panza: 0.03, cabeza: 0.302, cabezaY: 0.292, brazo: 0.52, anchoBrazo: [0.082, 0.078, 0.066], puno: '#FFFFFF', piel: '#F2B994', ropa: '#4A3F7A', pantalon: '#4A3F7A', zapato: '#231D2C', colorCejas: '#F2B994', bocaY: -0.19, bocaAlto: 0.11});
		const p = this.p;
		const H = this.m.torso;
		for (const x of [-0.11, 0.11]) this.raya(this.ropa, arco([x, H - 0.08], [x * 1.25, H * 0.5], [x * 1.2, 0.02], 8), 0.014, 0.5, '#362C60');
		this.vestir(sPuntos([[-0.1, H - 0.004], [0.1, H - 0.004], [0, H - 0.13]]), '#FFFFFF', 0.6);
		this.raya(this.ropa, [[-0.1, H - 0.004], [0, H - 0.13], [0.1, H - 0.004]], 0.015, 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sPuntos([[l * 0.004, H - 0.05], [l * 0.05, H - 0.05], [l * 0.068, H - 0.2], [l * 0.012, H - 0.2]]), '#FFFFFF', 2, 0.013));
		orejas(this, 0.306, -0.03, '#F2B994', '#C98062', 1.1);
		// cachetes, pelo gris de lado y lentes de media luna
		for (const l of [-1, 1]) this.cara.add(pieza(p, sSuave([[l * 0.055, -0.1], [l * 0.16, -0.09], [l * 0.235, -0.155], [l * 0.215, -0.262], [l * 0.12, -0.282], [l * 0.07, -0.215]], 40, 0.5), '#F2B994', 1.4, 0.014));
		for (const l of [-1, 1]) this.cara.add(malla(geo(sElipse(0.044, 0.028, l * 0.17, -0.17)), p.de('#F0605A', 0.3), 3));
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.29, 0.07, 0.054], [l * 0.318, 0.0, 0.05], [l * 0.31, -0.075, 0.046], [l * 0.262, 0.14, 0.052]], '#D9DCEB', -0.4, 0.019));
		this.pelo.add(pieza(p, sSuave([[-0.262, 0.13], [-0.2, 0.245], [-0.02, 0.325], [0.17, 0.275], [0.27, 0.13], [0.15, 0.2], [0, 0.235], [-0.16, 0.19]], 60, 0.42), '#D9DCEB', 0, 0.02), malla(trazo(arco([-0.17, 0.21], [-0.02, 0.285], [0.16, 0.24], 9), 0.011), p.de('#A9AFC9'), 1.4));
		this.cara.add(pieza(p, sElipse(0.062, 0.054, 0, -0.07), '#EA8E76', 7.4, 0.016));
		for (const l of [-1, 1]) {
			const c = nube(p, [[l * 0.06, 0, 0.032], [l * 0.108, 0.012, 0.036], [l * 0.158, 0.0, 0.032]], '#D9DCEB', 0, 0.015);
			c.position.y = 0.112;
			c.position.z = 8 * CAPA;
			this.cejota.push(c);
			this.cara.add(c);
			this.lentes.add(malla(geo(sSuave([[l * 0.03, 0.0], [l * 0.17, 0.0], [l * 0.15, -0.05], [l * 0.1, -0.066], [l * 0.05, -0.05]], 26, 0.4)), p.de('#DFF6FF', 0.4), 0), malla(trazo([[l * 0.026, 0.0], [l * 0.176, 0.0]], 0.024), p.de(TINTA), 0.5), malla(trazo(arco([l * 0.03, 0.0], [l * 0.1, -0.135], [l * 0.172, 0.0], 12), 0.02), p.de(TINTA), 0.5));
		}
		this.lentes.add(malla(trazo(arco([-0.03, 0], [0, 0.02], [0.03, 0], 5), 0.02), p.de(TINTA), 0.6));
		this.lentes.position.set(0, -0.03, 8.4 * CAPA);
		this.cara.add(this.lentes);
	}
	/** sube: cejas arriba; enoja: cejas en V; lentes: se le caen */
	gesto(sube: number, enoja = 0, lentes = 0) {
		this.cejota.forEach((c, i) => {
			const l = i ? 1 : -1;
			c.position.y = 0.112 + 0.075 * sube - 0.012 * enoja;
			c.rotation.z = l * 0.34 * enoja - l * 0.16 * sube;
		});
		this.lentes.position.y = -0.03 - 0.05 * lentes;
		this.lentes.rotation.z = 0.3 * lentes;
	}
}

/** el heladero: gorrito de papel, moño rosa y mucha paciencia */
export class Heladero extends Monito {
	constructor() {
		super({pierna: 0.52, torso: 0.46, hombro: 0.156, cintura: 0.152, panza: 0.012, cabeza: 0.284, brazo: 0.53, anchoBrazo: [0.05, 0.043, 0.035], puno: '#FF8FB8', piel: '#C98A5E', ropa: '#FFFFFF', pantalon: '#FFFFFF', zapato: '#FF6FA0', suela: '#FFFFFF', colorCejas: '#33211A', bocaY: -0.148, bocaAlto: 0.13});
		const p = this.p;
		const H = this.m.torso;
		for (const x of [-0.115, -0.07, 0.07, 0.115]) this.raya(this.ropa, [[x, H - 0.03], [x * 1.05, 0.0]], 0.024, 0.3, '#FFB3CF');
		for (const y of [0.33, 0.25, 0.17, 0.09]) boton(this, 0, y, '#FF6FA0', 0.02, 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, H - 0.05], [l * 0.05, H - 0.012], [l * 0.108, H - 0.018], [l * 0.104, H - 0.096], [l * 0.05, H - 0.086]], 26, 0.45), '#FF6FA0', 2, 0.014));
		this.ropa.add(pieza(p, sElipse(0.021, 0.021, 0, H - 0.053), '#D9447C', 3, 0.012));
		orejas(this, 0.29, -0.03, '#C98A5E', '#94592F');
		const N = '#33211A';
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.258, 0.13, 0.05], [l * 0.285, 0.06, 0.044], [l * 0.21, 0.19, 0.05]], N, -0.4, 0.018));
		this.pelo.add(nube(p, [[-0.13, 0.215, 0.05], [-0.05, 0.225, 0.048], [0.04, 0.228, 0.05], [0.125, 0.215, 0.05]], N, 0.4, 0.017));
		for (const l of [-1, 1]) this.cara.add(pieza(p, sSuave([[l * 0.004, -0.092], [l * 0.06, -0.086], [l * 0.112, -0.112], [l * 0.06, -0.112], [l * 0.006, -0.114]], 26, 0.45), N, 6, 0.011));
		this.cara.add(pieza(p, sElipse(0.04, 0.036, 0, -0.056), '#B06C42', 7, 0.014));
		// gorrito de papel
		const g = new THREE.Group();
		g.add(pieza(p, sSuave([[-0.2, 0.0], [-0.225, 0.12], [0, 0.175], [0.225, 0.12], [0.2, 0.0], [0, 0.03]], 50, 0.22), '#FFFFFF', 0, 0.02, TINTA, true), malla(geo(sPuntos([[-0.207, 0.036], [-0.215, 0.078], [0, 0.118], [0.215, 0.078], [0.207, 0.036], [0, 0.07]])), p.de('#FF6FA0'), 1), malla(trazo([[0, 0.034], [0.0, 0.172]], 0.011), p.de('#C9BFD6'), 1.2));
		g.rotation.z = -0.1;
		g.position.set(0.03, 0.225, 2 * CAPA);
		this.pelo.add(g);
	}
}

/** Memo con bigote de crema de tanto helado */
export class MemoDulce extends Memo {
	private crema: THREE.Group;
	constructor() {
		super();
		this.crema = nube(this.p, [[-0.082, -0.088, 0.026], [-0.04, -0.08, 0.03], [0.004, -0.086, 0.028], [0.048, -0.08, 0.03], [0.09, -0.09, 0.025]], '#FFFFFF', 6, 0.013);
		this.crema.visible = false;
		this.cara.add(this.crema);
	}
	embarra(k: boolean) {
		this.crema.visible = k;
	}
}

/** alguien muy chiquito escondido en un abrigote: solo se le ven los ojos… y las pantuflas */
export class Embozado extends Monito {
	signo = new THREE.Group();
	private cola: THREE.Group;
	constructor() {
		super({pierna: 0.23, torso: 0.38, hombro: 0.15, cintura: 0.185, cabeza: 0.262, cabezaY: 0.24, cuello: -0.03, brazo: 0.4, anchoBrazo: [0.062, 0.055, 0.046], piel: '#3B2F5C', guante: '#8E7FC0', ropa: '#A9794B', pantalon: '#4A3F5E', zapato: '#D9485F', suela: '#FFE3C4', sinRubor: true, colorCejas: '#3B2F5C', tintaBoca: '#3B2F5C'});
		const p = this.p;
		const H = this.m.torso;
		this.falda.add(pieza(p, sSuave([[-0.18, 0.06], [0.18, 0.06], [0.235, -0.08], [0.25, -0.165], [0, -0.18], [-0.25, -0.165], [-0.235, -0.08]], 60, 0.3), '#A9794B', 0, undefined, TINTA, true));
		this.raya(this.falda, [[0.02, 0.05], [0.03, -0.17]], 0.013, 1);
		this.raya(this.ropa, [[0.02, H - 0.1], [0.02, 0.0]], 0.013, 0.6);
		this.vestir(this.formaTorso(0.06, 0.115), '#7E5730', 0.8);
		for (const y of [0.24, 0.17]) for (const l of [-1, 1]) boton(this, 0.02 + l * 0.062, y, '#4A3426', 0.022, 1);
		// solapas paradas y bufanda
		for (const l of [-1, 1]) {
			const s = pieza(p, sSuave([[l * 0.02, H - 0.09], [l * 0.17, H - 0.06], [l * 0.25, H + 0.06], [l * 0.262, H + 0.16], [l * 0.12, H + 0.08]], 40, 0.35), '#8F6238', 46, 0.02, TINTA, true);
			this.tronco.add(s);
		}
		const b = pieza(p, sSuave([[-0.235, H + 0.115], [0, H + 0.085], [0.235, H + 0.115], [0.225, H - 0.02], [0, H - 0.055], [-0.225, H - 0.02]], 60, 0.36), '#C2486A', 47, 0.02);
		for (const x of [-0.14, -0.03, 0.08, 0.18]) b.add(malla(trazo([[x, H + 0.08], [x * 0.96, H - 0.03]], 0.026), p.de('#8E2C4C'), 1));
		this.tronco.add(b);
		this.cola = new THREE.Group();
		this.cola.add(pieza(p, sPuntos([[-0.045, 0.02], [0.045, 0.02], [0.06, -0.2], [-0.05, -0.2]]), '#C2486A', 0, 0.018), malla(trazo([[-0.046, -0.08], [0.05, -0.08]], 0.026), p.de('#8E2C4C'), 1), malla(trazo([[-0.048, -0.15], [0.055, -0.15]], 0.026), p.de('#8E2C4C'), 1));
		this.cola.position.set(-0.14, H - 0.02, 48.6 * CAPA);
		this.tronco.add(this.cola);
		// sombrero hasta los ojos
		const g = new THREE.Group();
		g.add(pieza(p, sSuave([[-0.215, 0.0], [-0.2, 0.17], [-0.1, 0.225], [0, 0.2], [0.1, 0.225], [0.2, 0.17], [0.215, 0.0], [0, 0.03]], 60, 0.4), '#6B5AA0', 0, 0.022, TINTA, true), malla(geo(sPuntos([[-0.215, 0.0], [-0.212, 0.07], [0, 0.098], [0.212, 0.07], [0.215, 0.0], [0, 0.03]])), p.de('#FFC93C'), 1.2), pieza(p, sSuave([[-0.38, 0.0], [-0.24, 0.0], [0, 0.03], [0.24, 0.0], [0.38, 0.0], [0.27, -0.066], [0, -0.05], [-0.27, -0.066]], 60, 0.42), '#6B5AA0', 2.2, 0.02, TINTA, true));
		g.position.set(0, 0.135, 2 * CAPA);
		this.pelo.add(g);
		// signo de pregunta en el pecho
		this.signo.add(malla(trazo([...arco([-0.052, 0.045], [-0.045, 0.115], [0.01, 0.105], 8), ...arco([0.01, 0.105], [0.075, 0.09], [0.04, 0.03], 8).slice(1), ...arco([0.04, 0.03], [0.005, 0.0], [0.004, -0.03], 6).slice(1)], 0.058), p.de(TINTA)), malla(trazo([...arco([-0.052, 0.045], [-0.045, 0.115], [0.01, 0.105], 8), ...arco([0.01, 0.105], [0.075, 0.09], [0.04, 0.03], 8).slice(1), ...arco([0.04, 0.03], [0.005, 0.0], [0.004, -0.03], 6).slice(1)], 0.032), p.de('#FFE35E'), 0.5), malla(geo(sElipse(0.029, 0.029, 0.004, -0.082)), p.de(TINTA)), malla(geo(sElipse(0.016, 0.016, 0.004, -0.082)), p.de('#FFE35E'), 0.5));
		this.signo.position.set(0, 0.17, 30 * CAPA);
		this.tronco.add(this.signo);
	}
	vida(t: number, k = 1) {
		this.cola.rotation.z = -0.25 - 0.3 * k * (0.5 + 0.5 * Math.sin(t * 13));
	}
}
