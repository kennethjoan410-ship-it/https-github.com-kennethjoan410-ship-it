import * as THREE from 'three';
import {Memo, sEstrella} from '../banco/elenco';
import {arco, CAPA, forma, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../banco/figuras';
import {malla, Monito, pieza, type Pinturas} from '../banco/monito';

/* El elenco de la serie «¿Fue Memo?». El Inspector y Memo salen en todos los casos; los demás son del caso 1 (Bruselas, 1829). */

export const DORADO = '#FFC93C';
export const MARINO = '#2B4C86';
export const VINO = '#C2385A';
const COBRE = '#A9532C';

export const vuelta = (rx: number, ry: number, cx = 0, cy = 0, n = 24): P2[] => Array.from({length: n + 1}, (_, i): P2 => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry]);
/** línea con contorno negro */
export const linea = (p: Pinturas, ps: P2[], w: number, color: string, z = 0, borde = 0.02) => {
	const g = new THREE.Group();
	g.add(malla(trazo(ps, w + borde), p.de(TINTA)), malla(trazo(ps, w), p.de(color), 0.4));
	g.position.z = z * CAPA;
	return g;
};
/** bolitas pegadas que se ven como una sola nube: pelo rizado, barbas */
export const nube = (p: Pinturas, bs: [number, number, number][], color: string, z = 0, e = 0.022) => {
	const g = new THREE.Group();
	for (const [x, y, r] of bs) g.add(malla(geo(sElipse(r + e, r + e, x, y)), p.de(TINTA)), malla(geo(sElipse(r, r, x, y)), p.de(color), 0.5));
	g.position.z = z * CAPA;
	return g;
};
/** corona dorada con piedras; el origen queda en la orilla de abajo */
export function corona(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const s = sPuntos([[-0.19, 0], [-0.225, 0.19], [-0.125, 0.105], [0, 0.235], [0.125, 0.105], [0.225, 0.19], [0.19, 0], [0, -0.025]]);
	g.add(pieza(p, s, DORADO, 0, 0.022));
	g.add(malla(geo(sPuntos([[-0.19, 0], [-0.197, 0.045], [0, 0.022], [0.197, 0.045], [0.19, 0], [0, -0.025]])), p.de('#E39A22'), 1));
	for (const [x, y, c, r] of [[0, 0.24, '#FF5D8F', 0.026], [-0.225, 0.196, '#6FE0F5', 0.02], [0.225, 0.196, '#6FE0F5', 0.02]] as [number, number, string, number][]) {
		const b = pieza(p, sElipse(r, r), c, 1, 0.012);
		b.position.x = x;
		b.position.y = y;
		g.add(b);
	}
	for (const [x, y, c] of [[-0.105, 0.02, '#4CC38A'], [0, 0.008, '#FF4D6D'], [0.105, 0.02, '#4F9DF0']] as [number, number, string][]) {
		const b = pieza(p, sElipse(0.021, 0.018), c, 2, 0.009);
		b.position.x = x;
		b.position.y = y;
		b.add(malla(geo(sElipse(0.006, 0.005, -0.006, 0.006)), p.de('#FFFFFF'), 1));
		g.add(b);
	}
	g.scale.set(k, k, 1);
	return g;
}

/** Inspector Niebla: alto, con capa, sombrero de copa, monóculo y un bigote que habla solo */
export class Niebla extends Monito {
	private bigote = new THREE.Group();
	sombrero = new THREE.Group();
	/** la capa de atrás: se abre y ondea */
	capa = new THREE.Group();
	private vuelo: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.74, torso: 0.5, hombro: 0.152, cintura: 0.112, cabeza: 0.252, cabezaY: 0.288, cuello: 0.05, brazo: 0.62, anchoBrazo: [0.043, 0.037, 0.03], puno: '#FFFFFF', piel: '#F6D2AC', ropa: MARINO, pantalon: '#453C63', zapato: '#1E1A28', suela: '#EDE6F2', colorCejas: COBRE, guante: '#FFFFFF', orillaGuante: '#DCE3F2', bocaY: -0.182, bocaAlto: 0.1});
		const p = this.p;
		const H = this.m.torso;
		const cuello = pieza(p, sCaja(0.085, 0.15, 0.02), '#F6D2AC', 7);
		cuello.position.y = H + 0.01;
		this.tronco.add(cuello);
		// camisa, chaleco, pañuelo al cuello y botones
		this.vestir(sPuntos([[-0.075, H - 0.008], [0.075, H - 0.008], [0.03, 0.3], [-0.03, 0.3]]), '#FFFFFF');
		this.vestir(sPuntos([[-0.05, 0.37], [0, 0.3], [0.05, 0.37], [0.062, 0.2], [0.052, 0.028], [0, 0.002], [-0.052, 0.028], [-0.062, 0.2]]), '#F2B33D', 0.5);
		for (const y of [0.245, 0.175, 0.105]) this.raya(this.ropa, [[0, y], [0.0004, y]], 0.024, 1.6, '#A8641A');
		this.raya(this.ropa, [[-0.05, 0.372], [0, 0.3], [0.05, 0.372]], 0.013, 1.3);
		this.raya(this.ropa, [[-0.052, 0.36], [-0.063, 0.2], [-0.053, 0.02]], 0.016, 1.6);
		this.raya(this.ropa, [[0.052, 0.36], [0.063, 0.2], [0.053, 0.02]], 0.016, 1.6);
		// cadenita del reloj
		this.raya(this.ropa, arco([0.01, 0.17], [0.03, 0.11], [0.06, 0.16], 8), 0.01, 2, DORADO);
		// ---- capa de atrás: se ve el forro color vino
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			const s = sSuave([[0, 0], [l * 0.13, -0.02], [l * 0.205, -0.3], [l * 0.27, -0.72], [l * 0.295, -1.0], [l * 0.2, -1.05], [l * 0.11, -1.0], [l * 0.02, -1.045], [l * -0.05, -1.0], [l * -0.03, -0.4]], 70, 0.35);
			g.add(pieza(p, s, VINO, 0, undefined, TINTA, true));
			g.add(malla(trazo([[l * 0.128, -0.03], [l * 0.2, -0.3], [l * 0.262, -0.72], [l * 0.284, -0.985]], 0.036), p.de(MARINO), 1));
			g.add(malla(trazo(arco([l * 0.09, -0.5], [l * 0.125, -0.75], [l * 0.14, -0.97], 8), 0.014), p.de('#8E2440'), 1));
			g.position.set(l * 0.05, 0, l > 0 ? 0 : 0.6 * CAPA);
			this.vuelo.push(g);
			this.capa.add(g);
		}
		this.capa.position.y = H - 0.02;
		this.atras.add(this.capa);
		// ---- esclavina sobre los hombros y cuello alto
		const alta = new THREE.Group();
		for (const l of [-1, 1]) {
			const c = pieza(p, sSuave([[l * 0.05, H - 0.05], [l * 0.115, H + 0.0], [l * 0.21, H + 0.2], [l * 0.265, H + 0.19], [l * 0.235, H + 0.03], [l * 0.17, H - 0.075]], 40, 0.25), MARINO, 0, 0.022);
			c.add(malla(geo(sSuave([[l * 0.115, H + 0.0], [l * 0.206, H + 0.182], [l * 0.228, H + 0.17], [l * 0.19, H + 0.02]], 24, 0.25)), p.de(VINO), 1));
			alta.add(c);
		}
		const esc = sSuave([[-0.06, H - 0.02], [-0.165, H - 0.045], [-0.232, H - 0.13], [-0.25, H - 0.225], [-0.17, H - 0.2], [-0.085, H - 0.225], [-0.045, H - 0.13], [0, H - 0.075], [0.045, H - 0.13], [0.085, H - 0.225], [0.17, H - 0.2], [0.25, H - 0.225], [0.232, H - 0.13], [0.165, H - 0.045], [0.06, H - 0.02], [0, H - 0.045]], 110, 0.35);
		const e = pieza(p, esc, MARINO, 1, 0.022);
		e.add(malla(geo(sSuave([[0.12, H - 0.04], [0.2, H - 0.1], [0.24, H - 0.215], [0.18, H - 0.195], [0.15, H - 0.12]], 24, 0.4)), p.de('#1B1030', 0.16), 1));
		alta.add(e);
		// broche
		const br = pieza(p, sElipse(0.026, 0.026), DORADO, 3, 0.012);
		br.position.y = H - 0.062;
		br.add(malla(geo(sElipse(0.01, 0.01)), p.de(VINO), 1));
		alta.add(br);
		alta.position.z = 15 * CAPA;
		this.tronco.add(alta);
		// ---- patillas y pelo
		for (const l of [-1, 1]) {
			const s = sSuave([[l * 0.17, 0.2], [l * 0.265, 0.17], [l * 0.282, 0.02], [l * 0.262, -0.09], [l * 0.215, -0.13], [l * 0.21, -0.02], [l * 0.19, 0.1]], 40, 0.45);
			this.pelo.add(pieza(p, s, COBRE, 0, 0.02));
			this.raya(this.pelo, arco([l * 0.235, 0.09], [l * 0.25, 0.0], [l * 0.235, -0.07], 6), 0.011, 1.4, '#7C3717');
		}
		// ---- sombrero de copa
		const copa = sSuave([[-0.21, 0.0], [-0.212, 0.1], [-0.25, 0.33], [-0.15, 0.365], [0, 0.375], [0.15, 0.365], [0.25, 0.33], [0.212, 0.1], [0.21, 0.0], [0, -0.03]], 80, 0.3);
		this.sombrero.add(pieza(p, copa, MARINO, 0, undefined, TINTA, true));
		this.sombrero.add(malla(geo(sSuave([[0.1, 0.02], [0.13, 0.2], [0.13, 0.35], [0.245, 0.32], [0.208, 0.1], [0.2, 0.02]], 40, 0.3)), p.de('#1B1030', 0.18), 1));
		this.sombrero.add(malla(geo(sPuntos([[-0.208, 0.012], [-0.216, 0.1], [0, 0.075], [0.216, 0.1], [0.208, 0.012], [0, -0.018]])), p.de(VINO), 1.4));
		this.sombrero.add(malla(trazo([[-0.216, 0.1], [0, 0.075], [0.216, 0.1]], 0.012), p.de(TINTA), 1.8));
		const ala = forma((s) => {
			s.moveTo(-0.355, 0.035);
			s.quadraticCurveTo(-0.33, -0.028, 0, -0.034);
			s.quadraticCurveTo(0.33, -0.028, 0.355, 0.035);
			s.quadraticCurveTo(0.2, 0.018, 0, 0.016);
			s.quadraticCurveTo(-0.2, 0.018, -0.355, 0.035);
		});
		this.sombrero.add(pieza(p, ala, MARINO, 2.4, 0.022));
		// ojito de lupa en el listón
		const pin = pieza(p, sElipse(0.036, 0.036), DORADO, 2.6, 0.012);
		pin.position.set(-0.105, 0.055, 2.6 * CAPA);
		pin.add(malla(geo(sElipse(0.022, 0.022)), p.de('#BFEFFF'), 1), malla(trazo([[0.026, -0.026], [0.05, -0.05]], 0.018), p.de(DORADO), 0.4));
		this.sombrero.add(pin);
		this.saluda(0);
		this.pelo.add(this.sombrero);
		// ---- monóculo con cadena
		const aro = vuelta(0.083, 0.088, 0.108, 0.02, 30);
		this.cara.add(malla(geo(sElipse(0.08, 0.085, 0.108, 0.02)), p.de('#DFF6FF', 0.28), 7), malla(trazo(aro, 0.04), p.de(TINTA), 7.4), malla(trazo(aro, 0.018), p.de(DORADO), 7.8), malla(trazo([[0.07, 0.055], [0.092, 0.08]], 0.014), p.de('#FFFFFF', 0.9), 8));
		this.cara.add(malla(trazo(arco([0.178, -0.03], [0.245, -0.12], [0.2, -0.27], 10), 0.012), p.de(DORADO), 7));
		// ---- bigote
		for (const l of [-1, 1]) {
			const s = sSuave([[l * -0.012, -0.066], [l * 0.05, -0.052], [l * 0.11, -0.075], [l * 0.165, -0.07], [l * 0.2, -0.045], [l * 0.2, -0.088], [l * 0.155, -0.135], [l * 0.09, -0.148], [l * 0.035, -0.128], [l * -0.006, -0.108]], 60, 0.5);
			const g = new THREE.Group();
			const rizo = [...arco([l * 0.188, -0.07], [l * 0.262, -0.055], [l * 0.258, 0.0], 8), ...arco([l * 0.258, 0.0], [l * 0.245, 0.042], [l * 0.208, 0.026], 6).slice(1), ...arco([l * 0.208, 0.026], [l * 0.19, 0.008], [l * 0.212, -0.006], 5).slice(1)];
			g.add(malla(trazo(rizo, 0.046), p.de(TINTA), 0), pieza(p, s, COBRE, 0.2, 0.018), malla(trazo(rizo, 0.02), p.de(COBRE), 1));
			g.add(malla(trazo(arco([l * 0.03, -0.09], [l * 0.09, -0.098], [l * 0.15, -0.098], 8), 0.011), p.de('#7C3717'), 1.4));
			this.bigote.add(g);
		}
		this.bigote.position.z = 9 * CAPA;
		this.cara.add(this.bigote);
	}
	/** el bigote brinca con la voz; la capa se abre (0 a 1) y ondea */
	vida(t: number, voz = 0, abre = 0) {
		this.bigote.position.y = 0.012 * voz;
		this.bigote.children.forEach((g, i) => {
			g.rotation.z = (i ? -1 : 1) * (0.1 * voz + 0.03 * Math.sin(t * 2.3)) * -1;
		});
		this.vuelo.forEach((g, i) => {
			const l = i ? 1 : -1;
			g.rotation.z = l * (0.05 + 0.75 * abre) + 0.03 * Math.sin(t * 2.1 + i * 1.3) + 0.09 * abre * Math.sin(t * 13 + i * 2);
			g.scale.set(1 + 0.45 * abre, 1 - 0.12 * abre, 1);
		});
	}
	/** saluda levantando el sombrero: 0 puesto, 1 arriba */
	saluda(k: number) {
		this.sombrero.position.set(0.012, 0.175 + 0.16 * k, 2 * CAPA);
		this.sombrero.rotation.z = -0.07 + 0.24 * k;
	}
}

/** la princesa: peinado y mangas gigantes, como se usaban en 1829 */
export class Princesa extends Monito {
	private mono = new THREE.Group();
	private rizos: THREE.Group[] = [];
	corona: THREE.Group;
	constructor() {
		super({pierna: 0.6, torso: 0.42, hombro: 0.13, cintura: 0.088, cabeza: 0.272, cabezaY: 0.27, cuello: 0.045, brazo: 0.52, anchoBrazo: [0.036, 0.031, 0.026], mangaHasta: 0.3, piel: '#FBDCC4', ropa: '#F0719C', pantalon: '#FBDCC4', zapato: '#7A5BD0', colorCejas: '#7A3E22', bocaY: -0.128, bocaAlto: 0.17});
		const p = this.p;
		const H = this.m.torso;
		const PELO = '#8C4A28';
		const cuello = pieza(p, sCaja(0.075, 0.13, 0.02), '#FBDCC4', 7);
		cuello.position.y = H + 0.01;
		this.tronco.add(cuello);
		// falda de campana con olanes
		const f = sSuave([[-0.085, 0.05], [0.085, 0.05], [0.2, -0.12], [0.36, -0.4], [0.43, -0.585], [0.29, -0.6], [0.145, -0.58], [0, -0.6], [-0.145, -0.58], [-0.29, -0.6], [-0.43, -0.585], [-0.36, -0.4], [-0.2, -0.12]], 100, 0.35);
		this.falda.add(pieza(p, f, '#F0719C', 0, undefined, TINTA, true));
		this.falda.add(malla(geo(sPuntos([[-0.382, -0.455], [-0.43, -0.58], [-0.29, -0.596], [-0.145, -0.576], [0, -0.596], [0.145, -0.576], [0.29, -0.596], [0.43, -0.58], [0.382, -0.455], [0.24, -0.485], [0.08, -0.47], [-0.08, -0.485], [-0.24, -0.47]])), p.de('#FFC2D6'), 1));
		for (const x of [-0.2, 0, 0.2]) this.raya(this.falda, arco([x * 0.36, -0.03], [x * 0.9, -0.2], [x * 1.18, -0.43], 8), 0.013, 1.4, '#C94A78');
		this.falda.add(malla(geo(sSuave([[0.06, 0.02], [0.18, -0.12], [0.34, -0.4], [0.41, -0.58], [0.27, -0.585], [0.2, -0.3]], 40, 0.3)), p.de('#1B1030', 0.12), 1.6));
		// escote con encaje, cinturón y moño
		this.vestir(sSuave([[-0.1, H - 0.006], [0, H - 0.085], [0.1, H - 0.006]], 30, 0.4), '#FBDCC4');
		for (let i = -3; i <= 3; i++) {
			const b = pieza(p, sElipse(0.02, 0.02), '#FFFFFF', 1, 0.009);
			b.position.x = i * 0.032;
			b.position.y = H - 0.082 + 0.0064 * i * i;
			this.ropa.add(b);
		}
		this.vestir(this.formaTorso(0.0, 0.05), '#7A5BD0', 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, 0.025], [l * 0.07, 0.06], [l * 0.075, 0.0], [0, 0.02]], 20, 0.4), '#9B7CEB', 2, 0.012));
		// mangas de globo: por encima de los brazos
		for (const l of [-1, 1]) {
			const s = sSuave([[l * 0.09, H - 0.03], [l * 0.17, H + 0.012], [l * 0.27, H - 0.03], [l * 0.3, H - 0.12], [l * 0.245, H - 0.2], [l * 0.16, H - 0.19], [l * 0.105, H - 0.12]], 50, 0.5);
			const m = pieza(p, s, '#F58DB0', 14.6, 0.022);
			m.add(malla(trazo(arco([l * 0.14, H - 0.02], [l * 0.17, H - 0.1], [l * 0.165, H - 0.17], 6), 0.012), p.de('#C94A78'), 1), malla(trazo(arco([l * 0.2, H - 0.01], [l * 0.235, H - 0.1], [l * 0.21, H - 0.17], 6), 0.012), p.de('#C94A78'), 1));
			this.tronco.add(m);
		}
		// ---- pelo: raya en medio, rizos a los lados y el moño de lazos altísimo
		const lazo = (x: number, y: number, r: number, giro: number, z: number) => {
			const g = new THREE.Group();
			const s = sSuave([[0, 0], [-0.085, 0.06], [-0.1, 0.18], [0, 0.235], [0.1, 0.18], [0.085, 0.06]], 40, 0.5);
			g.add(pieza(p, s, PELO, 0, 0.022), malla(geo(sSuave([[0, 0.07], [-0.036, 0.11], [-0.03, 0.165], [0, 0.18], [0.03, 0.165], [0.036, 0.11]], 24, 0.5)), p.de('#5E2E17'), 1), malla(trazo(arco([-0.07, 0.09], [-0.075, 0.16], [-0.02, 0.21], 6), 0.012), p.de('#B06A40'), 1.2));
			g.position.set(x, y, z * CAPA);
			g.rotation.z = giro;
			g.scale.set(r, r, 1);
			return g;
		};
		this.mono.add(lazo(-0.02, 0.02, 1.02, 0.75, -1), lazo(0.02, 0.02, 1.02, -0.75, -1), lazo(0, 0.03, 1.2, 0, 0));
		const cinta = pieza(p, sCaja(0.13, 0.055, 0.02, 0, 0.025), '#7A5BD0', 1.6, 0.014);
		this.mono.add(cinta);
		this.mono.position.set(0, 0.24, -1 * CAPA);
		this.peloAtras.add(this.mono);
		const lado = (l: number) => sSuave([[0, 0.292], [l * 0.13, 0.285], [l * 0.25, 0.2], [l * 0.305, 0.04], [l * 0.285, -0.03], [l * 0.24, 0.04], [l * 0.15, 0.145], [l * 0.012, 0.2]], 60, 0.45);
		for (const l of [-1, 1]) {
			this.pelo.add(pieza(p, lado(l), PELO, 0, 0.022));
			this.raya(this.pelo, arco([l * 0.05, 0.25], [l * 0.16, 0.225], [l * 0.235, 0.11], 8), 0.012, 1.4, '#B06A40');
			const r = nube(p, [[l * 0.275, 0.015, 0.05], [l * 0.302, -0.055, 0.052], [l * 0.285, -0.128, 0.048], [l * 0.302, -0.19, 0.036]], PELO, 2, 0.018);
			this.rizos.push(r);
			this.pelo.add(r);
			const ar = pieza(p, sElipse(0.017, 0.024), '#6FE0F5', 3.4, 0.01);
			ar.position.x = l * 0.24;
			ar.position.y = -0.175;
			this.pelo.add(ar);
			// pestañas
			this.raya(this.cara, [[l * 0.138, 0.05], [l * 0.178, 0.078]], 0.014, 4);
			this.raya(this.cara, [[l * 0.142, 0.028], [l * 0.188, 0.042]], 0.014, 4);
		}
		this.raya(this.cara, [[-0.105, -0.145], [-0.1046, -0.145]], 0.018, 4, '#7A3E22');
		this.corona = corona(p, 0.78);
		this.corona.position.set(0, 0.235, 4 * CAPA);
		this.corona.visible = false;
		this.pelo.add(this.corona);
	}
	/** el peinado brinca: k estira hacia arriba (el susto) y v tiembla */
	peinado(k: number, giro = 0) {
		this.mono.scale.set(1 - 0.18 * k, 1 + 0.5 * k, 1);
		this.mono.rotation.z = giro;
		this.rizos.forEach((r, i) => {
			r.rotation.z = (i ? 1 : -1) * 0.5 * k;
		});
	}
}

/** el príncipe: uniforme con flecos dorados, banda naranja y los bolsillos vacíos */
export class Principe extends Monito {
	private bolsas: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.68, torso: 0.5, hombro: 0.168, cintura: 0.12, cabeza: 0.268, cabezaY: 0.272, cuello: 0.05, brazo: 0.58, anchoBrazo: [0.045, 0.038, 0.031], puno: DORADO, piel: '#F9D6B4', ropa: '#3557B8', pantalon: '#FFFDF6', zapato: '#231D2C', colorCejas: '#B07A2E', guante: '#FFFFFF', orillaGuante: DORADO, anchoPierna: [0.042, 0.033, 0.028]});
		const p = this.p;
		const H = this.m.torso;
		const cu = pieza(p, sCaja(0.13, 0.08, 0.02), VINO, 13, 0.018);
		cu.position.y = H + 0.005;
		cu.add(malla(trazo([[-0.06, 0.03], [0.06, 0.03]], 0.014), p.de(DORADO), 1));
		this.tronco.add(cu);
		// cordones del pecho
		for (const y of [0.4, 0.335, 0.27, 0.205]) {
			this.raya(this.ropa, arco([-0.1, y], [0, y - 0.022], [0.1, y], 8), 0.03, 0.4);
			this.raya(this.ropa, arco([-0.1, y], [0, y - 0.022], [0.1, y], 8), 0.014, 0.8, DORADO);
			for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.1, y], [l * 0.1004, y]], 0.03, 1, DORADO);
		}
		this.raya(this.ropa, [[0, H - 0.04], [0, 0.02]], 0.013, 1.2);
		// banda naranja atravesada
		this.vestir(sPuntos([[-0.12, H - 0.02], [-0.06, H - 0.005], [0.125, 0.09], [0.12, 0.012]]), '#FF8A2B', 1.6);
		this.raya(this.ropa, [[-0.06, H - 0.008], [0.125, 0.092]], 0.012, 2);
		this.raya(this.ropa, [[-0.12, H - 0.03], [0.12, 0.014]], 0.012, 2);
		this.vestir(this.formaTorso(0, 0.05), '#231D2C', 2.2);
		const h = pieza(p, sCaja(0.06, 0.05, 0.01), DORADO, 3, 0.011);
		h.position.y = 0.025;
		this.ropa.add(h);
		const es = pieza(p, sEstrella(6, 0.042, 0.02), '#FFFFFF', 3, 0.012);
		es.position.x = 0.1;
		es.position.y = 0.37;
		this.ropa.add(es);
		// flecos en los hombros
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			g.add(pieza(p, sSuave([[l * -0.05, 0.02], [l * 0.05, 0.03], [l * 0.09, -0.005], [l * 0.06, -0.03], [l * -0.05, -0.02]], 30, 0.4), DORADO, 1, 0.014));
			for (let i = 0; i < 5; i++) g.add(linea(p, [[l * (0.0 + i * 0.02), -0.02], [l * (0.006 + i * 0.022), -0.062]], 0.011, DORADO, 0, 0.014));
			g.position.set(l * 0.14, H - 0.035, 15 * CAPA);
			this.tronco.add(g);
			// bolsillos de fuera: vacíos
			const b = pieza(p, sSuave([[-0.03, 0.02], [0.03, 0.02], [0.042, -0.07], [0, -0.095], [-0.042, -0.07]], 30, 0.4), '#FFFFFF', 3, 0.016);
			b.add(malla(trazo([[-0.018, -0.03], [0.012, -0.05]], 0.01), p.de('#C9C4D6'), 1));
			b.position.x = l * 0.145;
			b.position.y = -0.035;
			b.rotation.z = l * 0.5;
			this.bolsas.push(b);
			this.falda.add(b);
		}
		// ---- pelo con copete y patillas
		const RUBIO = '#E2A443';
		this.pelo.add(pieza(p, sSuave([[-0.275, -0.07], [-0.31, 0.07], [-0.27, 0.225], [-0.13, 0.3], [0.03, 0.29], [0.02, 0.35], [0.13, 0.375], [0.24, 0.3], [0.285, 0.18], [0.305, 0.06], [0.272, -0.07], [0.24, 0.02], [0.21, 0.13], [0.09, 0.185], [-0.05, 0.16], [-0.17, 0.15], [-0.235, 0.05]], 110, 0.5), RUBIO, 0, 0.022));
		this.raya(this.pelo, arco([0.04, 0.27], [0.12, 0.32], [0.2, 0.27], 8), 0.013, 1.4, '#A8701F');
		this.raya(this.pelo, arco([-0.2, 0.19], [-0.1, 0.255], [0.02, 0.24], 8), 0.013, 1.4, '#A8701F');
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.268, -0.03, 0.042], [l * 0.272, -0.09, 0.042], [l * 0.25, -0.145, 0.034]], RUBIO, 0.6, 0.016));
		// bigotito
		this.cara.add(malla(trazo([...arco([-0.075, -0.07], [-0.04, -0.092], [0, -0.075], 6), ...arco([0, -0.075], [0.04, -0.092], [0.075, -0.07], 6).slice(1)], 0.022), p.de('#A8701F'), 5));
	}
	/** saca los bolsillos (0 escondidos, 1 afuera) */
	sinDinero(k: number) {
		for (const b of this.bolsas) {
			b.visible = k > 0.02;
			b.scale.set(0.6 + 0.4 * k, Math.max(0.01, k), 1);
		}
	}
}

/** Natalia, la camarera de la única llave */
export class Natalia extends Monito {
	constructor() {
		super({pierna: 0.44, torso: 0.42, hombro: 0.138, cintura: 0.128, cabeza: 0.285, brazo: 0.46, anchoBrazo: [0.043, 0.036, 0.029], puno: '#FFFFFF', piel: '#F2BE93', ropa: '#2FA38C', pantalon: '#F2BE93', zapato: '#5A3550', colorCejas: '#5A3320', bocaAlto: 0.12});
		const p = this.p;
		const H = this.m.torso;
		this.falda.add(pieza(p, sSuave([[-0.125, 0.05], [0.125, 0.05], [0.2, -0.13], [0.275, -0.375], [0.12, -0.395], [0, -0.38], [-0.12, -0.395], [-0.275, -0.375], [-0.2, -0.13]], 90, 0.3), '#2FA38C', 0, undefined, TINTA, true));
		this.falda.add(malla(geo(sSuave([[0.08, 0.03], [0.19, -0.13], [0.262, -0.37], [0.15, -0.38], [0.14, -0.15]], 40, 0.3)), p.de('#1B1030', 0.14), 1));
		// mandil con olán
		const d = pieza(p, sSuave([[-0.085, 0.04], [0.085, 0.04], [0.15, -0.16], [0.155, -0.29], [0.08, -0.31], [0, -0.295], [-0.08, -0.31], [-0.155, -0.29], [-0.15, -0.16]], 80, 0.35), '#FFFFFF', 2, 0.018);
		d.add(malla(trazo([[-0.145, -0.235], [-0.07, -0.252], [0, -0.238], [0.07, -0.252], [0.145, -0.235]], 0.012), p.de('#BFD9E8'), 1));
		const bol = pieza(p, sSuave([[-0.045, -0.07], [0.045, -0.07], [0.04, -0.15], [0, -0.165], [-0.04, -0.15]], 30, 0.3), '#EAF4FA', 1, 0.01);
		bol.position.x = 0.055;
		d.add(bol);
		this.falda.add(d);
		this.vestir(sPuntos([[-0.07, 0.0], [0.07, 0.0], [0.085, 0.3], [0.055, H - 0.012], [0.03, H - 0.012], [0.045, 0.28], [-0.045, 0.28], [-0.03, H - 0.012], [-0.055, H - 0.012], [-0.085, 0.3]]), '#FFFFFF', 0.5);
		this.raya(this.ropa, [[-0.07, 0.01], [-0.085, 0.3], [-0.056, H - 0.02]], 0.013, 1);
		this.raya(this.ropa, [[0.07, 0.01], [0.085, 0.3], [0.056, H - 0.02]], 0.013, 1);
		// cuello blanco
		this.vestir(sSuave([[-0.1, H - 0.004], [-0.06, H - 0.06], [0, H - 0.03], [0.06, H - 0.06], [0.1, H - 0.004]], 30, 0.3), '#FFFFFF', 1.4);
		// trenzas
		for (const l of [-1, 1]) {
			const t = nube(p, [[l * 0.285, -0.12, 0.05], [l * 0.305, -0.2, 0.048], [l * 0.31, -0.278, 0.044], [l * 0.302, -0.345, 0.034]], '#7B4526', 0, 0.018);
			this.pelo.add(t);
			const m = pieza(p, sElipse(0.03, 0.02), '#FF8FA8', 2, 0.012);
			m.position.x = l * 0.306;
			m.position.y = -0.318;
			this.pelo.add(m);
			for (const [a, b] of [[0.15, -0.045], [0.19, -0.03], [0.225, -0.05]] as P2[]) this.raya(this.cara, [[l * a, b], [l * a + 0.0004, b]], 0.013, 1.6, '#C07A4E');
			this.raya(this.cara, [[l * 0.138, 0.05], [l * 0.172, 0.072]], 0.013, 4);
		}
		// fleco y cofia de olanes
		this.pelo.add(pieza(p, sSuave([[-0.285, 0.02], [-0.27, 0.16], [0, 0.23], [0.27, 0.16], [0.285, 0.02], [0.2, 0.1], [0.06, 0.075], [-0.07, 0.135], [-0.2, 0.09]], 70, 0.45), '#7B4526', 0.6, 0.02));
		this.pelo.add(pieza(p, sSuave([[-0.29, 0.16], [-0.32, 0.27], [-0.2, 0.4], [0, 0.44], [0.2, 0.4], [0.32, 0.27], [0.29, 0.16], [0, 0.22]], 70, 0.5), '#FFFFFF', 1.4, 0.022));
		const olan = new THREE.Group();
		for (let i = -5; i <= 5; i++) {
			const x = i * 0.058;
			const y = 0.198 - 0.0011 * i * i * 1.6;
			olan.add(malla(geo(sElipse(0.052, 0.052, x, y)), p.de(TINTA)), malla(geo(sElipse(0.036, 0.036, x, y)), p.de('#FFFFFF'), 0.5));
		}
		olan.position.z = 2.6 * CAPA;
		this.pelo.add(olan);
		this.raya(this.pelo, arco([-0.27, 0.225], [0, 0.29], [0.27, 0.225], 12), 0.03, 3.6, '#FF8FA8');
	}
}

/** Jean, el vecino: gorro de dormir, bata a rayas y ganas de contarlo todo */
export class Jean extends Monito {
	private punta = new THREE.Group();
	private brillos: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.4, torso: 0.52, hombro: 0.15, cintura: 0.175, cabeza: 0.278, cabezaY: 0.262, cuello: 0.02, brazo: 0.5, anchoBrazo: [0.05, 0.045, 0.045], piel: '#F7C7A0', ropa: '#FFF4D6', manga: '#FFF4D6', rayaManga: '#7FB6F0', pantalon: '#F7C7A0', zapato: '#E8505B', suela: '#FFFFFF', colorCejas: '#5C5470', bocaY: -0.15, perfil: false});
		const p = this.p;
		// camisón hasta media pierna con rayas
		this.falda.add(pieza(p, sSuave([[-0.17, 0.05], [0.17, 0.05], [0.23, -0.2], [0.11, -0.225], [0, -0.21], [-0.11, -0.225], [-0.23, -0.2]], 60, 0.3), '#FFF4D6', 0, undefined, TINTA, true));
		for (const x of [-0.12, -0.04, 0.04, 0.12]) {
			this.raya(this.falda, [[x * 1.0, 0.04], [x * 1.3, -0.2]], 0.026, 1, '#7FB6F0');
			this.raya(this.ropa, [[x, 0.01], [x * 0.92, 0.47 - Math.abs(x) * 0.4]], 0.026, 0.4, '#7FB6F0');
		}
		this.raya(this.ropa, [[0, 0.5], [0, 0.3]], 0.013, 1);
		for (const y of [0.42, 0.35]) this.raya(this.ropa, [[0.0, y], [0.0004, y]], 0.03, 1.4, '#E8505B');
		// ojeras, narizota y bigotito
		for (const l of [-1, 1]) this.raya(this.cara, arco([l * 0.07, -0.035], [l * 0.11, -0.062], [l * 0.15, -0.035], 6), 0.013, 2, '#C98E9E');
		this.cara.add(pieza(p, sElipse(0.052, 0.045, 0, -0.06), '#F2A582', 6, 0.016));
		for (const l of [-1, 1]) this.cara.add(malla(trazo(arco([l * 0.012, -0.112], [l * 0.05, -0.13], [l * 0.1, -0.108], 6), 0.022), p.de('#5C5470'), 7));
		// pelitos y gorro de dormir largo
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.27, -0.02, 0.032], [l * 0.285, 0.04, 0.034], [l * 0.262, -0.075, 0.026]], '#5C5470', 0, 0.015));
		this.pelo.add(pieza(p, sSuave([[-0.29, 0.1], [-0.26, 0.24], [-0.1, 0.36], [0.1, 0.4], [0.24, 0.36], [0.3, 0.24], [0.29, 0.1], [0, 0.165]], 70, 0.45), '#7FB6F0', 1, 0.022));
		this.pelo.add(pieza(p, sSuave([[-0.305, 0.085], [-0.29, 0.165], [0, 0.225], [0.29, 0.165], [0.305, 0.085], [0, 0.135]], 50, 0.4), '#FFFFFF', 2, 0.02));
		this.punta.add(pieza(p, sSuave([[-0.12, 0.04], [0.0, 0.09], [0.13, 0.03], [0.2, -0.12], [0.205, -0.27], [0.165, -0.265], [0.1, -0.13], [0, -0.07]], 60, 0.45), '#7FB6F0', 0, 0.022));
		this.punta.add(malla(geo(sPuntos([[0.02, 0.078], [0.09, 0.048], [0.05, -0.08], [0.0, -0.065]])), p.de('#FFFFFF'), 1), malla(geo(sPuntos([[0.165, -0.03], [0.196, -0.11], [0.12, -0.155], [0.095, -0.12]])), p.de('#FFFFFF'), 1));
		const b = pieza(p, sElipse(0.052, 0.052, 0.187, -0.305), '#FFFFFF', 1.4, 0.018);
		this.punta.add(b);
		this.punta.position.set(0.17, 0.36, 0.4 * CAPA);
		this.pelo.add(this.punta);
		// diamantes en los ojos
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			g.add(pieza(p, sPuntos([[-0.062, 0.022], [-0.034, 0.055], [0.034, 0.055], [0.062, 0.022], [0, -0.062]]), '#8FEBFF', 0, 0.016), malla(geo(sPuntos([[-0.022, 0.022], [0.022, 0.022], [0, -0.05]])), p.de('#FFFFFF'), 1), malla(trazo([[-0.058, 0.022], [0.058, 0.022]], 0.009), p.de('#3FA9C9'), 1.2));
			g.position.set(l * 0.108, 0.025, 8.6 * CAPA);
			g.visible = false;
			this.brillos.push(g);
			this.cara.add(g);
		}
	}
	/** la punta del gorro se mece */
	gorro(giro: number) {
		this.punta.rotation.z = giro;
	}
	/** ojos de diamante (0 a 1) */
	codicia(k: number, t: number) {
		for (const g of this.brillos) {
			g.visible = k > 0.02;
			const s = Math.max(0.001, k) * (1.12 + 0.06 * Math.sin(t * 16));
			g.scale.set(s, s, 1);
		}
	}
}

/** Constant Polari: fuerte, de barba negra… y muy sentimental */
export class Polari extends Monito {
	constructor() {
		super({pierna: 0.58, torso: 0.52, hombro: 0.205, cintura: 0.15, panza: 0.012, cabeza: 0.278, cabezaY: 0.268, cuello: 0.0, brazo: 0.58, anchoBrazo: [0.06, 0.05, 0.042], puno: '#D9B25A', mano: 1.24, piel: '#E9B084', ropa: '#5B3A8C', pantalon: '#4A4152', zapato: '#2A2028', suela: '#C9A36B', colorCejas: '#1E1822', bocaY: -0.135, bocaAlto: 0.13, anchoPierna: [0.05, 0.04, 0.034]});
		const p = this.p;
		const H = this.m.torso;
		// saco abierto, chaleco y pañuelo
		this.vestir(sPuntos([[-0.1, H - 0.01], [0.1, H - 0.01], [0.075, 0.2], [0.06, 0.004], [-0.06, 0.004], [-0.075, 0.2]]), '#E8C48A');
		for (const x of [-0.045, 0, 0.045]) this.raya(this.ropa, [[x, 0.01], [x * 1.2, 0.36]], 0.012, 0.4, '#C08D4C');
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.1, H - 0.02], [l * 0.075, 0.2], [l * 0.06, 0.01]], 0.017, 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sPuntos([[l * 0.1, H - 0.01], [l * 0.15, H - 0.06], [l * 0.125, 0.26], [l * 0.082, 0.24]]), '#74509E', 1.2, 0.014));
		const pan = pieza(p, sSuave([[-0.125, H - 0.0], [0, H - 0.035], [0.125, H - 0.0], [0.09, H - 0.08], [0, H - 0.125], [-0.09, H - 0.08]], 40, 0.4), '#E8505B', 3, 0.016);
		for (const [x, y] of [[-0.05, H - 0.055], [0.0, H - 0.08], [0.05, H - 0.055]] as P2[]) pan.add(malla(geo(sElipse(0.009, 0.009, x, y)), p.de('#FFFFFF'), 1));
		this.ropa.add(pan);
		// ---- barba y pelo rizados
		const N = '#2B2230';
		const barba = new THREE.Group();
		const bs: [number, number, number][] = [[-0.25, -0.03, 0.05], [-0.255, -0.105, 0.055], [-0.215, -0.18, 0.062], [-0.145, -0.24, 0.066], [-0.055, -0.275, 0.07], [0.055, -0.275, 0.07], [0.145, -0.24, 0.066], [0.215, -0.18, 0.062], [0.255, -0.105, 0.055], [0.25, -0.03, 0.05]];
		barba.add(nube(p, bs, N, 0, 0.02));
		// relleno alrededor de la boca
		barba.add(malla(geo(sSuave([[-0.235, -0.06], [-0.15, -0.105], [-0.07, -0.075], [0, -0.088], [0.07, -0.075], [0.15, -0.105], [0.235, -0.06], [0.2, -0.2], [0.09, -0.275], [-0.09, -0.275], [-0.2, -0.2]], 60, 0.45)), p.de(N), 1));
		for (const [x, y] of [[-0.19, -0.16], [-0.1, -0.23], [0.0, -0.255], [0.1, -0.23], [0.19, -0.16]] as P2[]) barba.add(malla(trazo(arco([x - 0.026, y], [x, y - 0.03], [x + 0.026, y], 6), 0.011), p.de('#57485F'), 1.6));
		barba.position.z = 1.4 * CAPA;
		this.cara.add(barba);
		// bigotazo por encima de la boca
		const big = pieza(p, sSuave([[0, -0.062], [-0.06, -0.045], [-0.13, -0.078], [-0.15, -0.115], [-0.07, -0.108], [0, -0.092], [0.07, -0.108], [0.15, -0.115], [0.13, -0.078], [0.06, -0.045]], 60, 0.5), N, 6, 0.012);
		this.cara.add(big);
		this.cara.add(pieza(p, sElipse(0.042, 0.034, 0, -0.035), '#DE9870', 7, 0.014));
		this.pelo.add(nube(p, [[-0.262, 0.07, 0.05], [-0.245, 0.15, 0.056], [-0.185, 0.22, 0.062], [-0.1, 0.265, 0.066], [0.0, 0.28, 0.07], [0.1, 0.265, 0.066], [0.185, 0.22, 0.062], [0.245, 0.15, 0.056], [0.262, 0.07, 0.05]], N, 0, 0.02));
		this.pelo.add(malla(geo(sSuave([[-0.235, 0.13], [0, 0.17], [0.235, 0.13], [0.18, 0.22], [0, 0.27], [-0.18, 0.22]], 50, 0.4)), p.de(N), 1));
		// gorra de viaje
		const g = new THREE.Group();
		g.add(pieza(p, sSuave([[-0.24, 0], [-0.31, 0.07], [-0.27, 0.165], [-0.05, 0.215], [0.2, 0.185], [0.3, 0.1], [0.24, 0]], 60, 0.5), '#C98A4B', 0, 0.022), pieza(p, sSuave([[-0.23, 0.01], [0, 0.035], [0.23, 0.01], [0.26, -0.035], [0, -0.03], [-0.26, -0.035]], 50, 0.35), '#8E5A2B', 1, 0.02));
		g.add(malla(trazo([[-0.05, 0.05], [-0.06, 0.2]], 0.012), p.de('#8E5A2B'), 1), malla(trazo([[0.11, 0.045], [0.14, 0.18]], 0.012), p.de('#8E5A2B'), 1));
		g.position.set(0.01, 0.235, 3 * CAPA);
		g.rotation.z = 0.06;
		this.pelo.add(g);
	}
}

/** el guardia del palacio: gorro altísimo con pompón */
export class Guardia extends Monito {
	constructor() {
		super({pierna: 0.62, torso: 0.48, hombro: 0.16, cintura: 0.13, cabeza: 0.25, brazo: 0.55, puno: '#FFFFFF', piel: '#E3A77B', ropa: '#E0483F', pantalon: '#FFFDF6', zapato: '#231D2C', colorCejas: '#3A2A22', guante: '#FFFFFF'});
		const p = this.p;
		const H = this.m.torso;
		this.vestir(sPuntos([[-0.03, H - 0.02], [0.03, H - 0.02], [0.03, 0.05], [-0.03, 0.05]]), '#FFFFFF');
		for (const y of [0.4, 0.31, 0.22, 0.13]) for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.06, y], [l * 0.0604, y]], 0.024, 1, DORADO);
		this.raya(this.ropa, [[-0.12, H - 0.04], [0.1, 0.06]], 0.034, 1.4, '#FFFFFF');
		this.raya(this.ropa, [[0.12, H - 0.04], [-0.1, 0.06]], 0.034, 1.5, '#FFFFFF');
		this.vestir(this.formaTorso(0, 0.05), '#231D2C', 2);
		const s = pieza(p, sSuave([[-0.2, 0.1], [-0.215, 0.35], [-0.2, 0.47], [0.2, 0.47], [0.215, 0.35], [0.2, 0.1], [0, 0.14]], 60, 0.2), '#2A2633', 1, 0.022);
		s.add(malla(geo(sPuntos([[-0.2, 0.42], [0.2, 0.42], [0.2, 0.47], [-0.2, 0.47]])), p.de(DORADO), 1));
		const e = pieza(p, sEstrella(6, 0.062, 0.03), DORADO, 2, 0.014);
		e.position.y = 0.28;
		s.add(e, pieza(p, sSuave([[-0.21, 0.105], [0, 0.145], [0.21, 0.105], [0.2, 0.055], [0, 0.085], [-0.2, 0.055]], 40, 0.3), '#2A2633', 2.4, 0.018));
		const po = pieza(p, sElipse(0.05, 0.075, 0, 0.555), '#E0483F', -1, 0.018);
		this.pelo.add(po, s);
		this.cara.add(malla(trazo([...arco([-0.12, -0.075], [-0.06, -0.12], [0, -0.075], 6), ...arco([0, -0.075], [0.06, -0.12], [0.12, -0.075], 6).slice(1)], 0.034), p.de('#3A2A22'), 5));
	}
}

/** la cocinera del palacio */
export class Cocinera extends Monito {
	constructor() {
		super({pierna: 0.4, torso: 0.46, hombro: 0.17, cintura: 0.2, panza: 0.03, cabeza: 0.28, brazo: 0.46, anchoBrazo: [0.05, 0.043, 0.035], piel: '#B9764A', ropa: '#FFFFFF', pantalon: '#6C8BD9', zapato: '#E8505B', colorCejas: '#2B2230'});
		const p = this.p;
		const H = this.m.torso;
		this.falda.add(pieza(p, sSuave([[-0.2, 0.06], [0.2, 0.06], [0.245, -0.22], [0, -0.245], [-0.245, -0.22]], 60, 0.3), '#FFB347', 0, undefined, TINTA, true));
		for (const y of [0.34, 0.24, 0.14]) for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.05, y], [l * 0.0504, y]], 0.028, 1, '#C9C4D6');
		this.ropa.add(pieza(p, sSuave([[-0.13, H - 0.0], [0, H - 0.05], [0.13, H - 0.0], [0.03, H - 0.1], [-0.03, H - 0.1]], 30, 0.3), '#E8505B', 1.4, 0.014));
		this.pelo.add(nube(p, [[-0.27, 0.02, 0.05], [-0.262, 0.1, 0.05], [0.27, 0.02, 0.05], [0.262, 0.1, 0.05]], '#2B2230', 0, 0.018));
		this.pelo.add(nube(p, [[-0.17, 0.36, 0.1], [0.17, 0.36, 0.1], [0, 0.42, 0.13]], '#FFFFFF', 1, 0.022));
		this.pelo.add(pieza(p, sSuave([[-0.24, 0.14], [-0.235, 0.3], [0, 0.34], [0.235, 0.3], [0.24, 0.14], [0, 0.2]], 50, 0.25), '#FFFFFF', 2, 0.022), malla(geo(sSuave([[-0.16, 0.3], [0, 0.4], [0.16, 0.3], [0.1, 0.27], [-0.1, 0.27]], 30, 0.3)), p.de('#FFFFFF'), 3));
	}
}

/** Memo con la corona escondida debajo del gorro */
export class MemoCaso extends Memo {
	corona: THREE.Group;
	constructor() {
		super();
		this.corona = corona(this.p, 1.02);
		this.corona.position.set(0, 0.235, 5 * CAPA);
		this.corona.visible = false;
		this.pelo.add(this.corona);
	}
	/** 0: corona escondida; 1: el gorro se fue y se ve la corona */
	descubre(k: number) {
		this.corona.visible = k > 0.02;
		const s = Math.max(0.001, k);
		this.corona.scale.set(1.02 * s, 1.02 * s, 1);
	}
}
