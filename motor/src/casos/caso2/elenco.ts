import * as THREE from 'three';
import {Memo, sEstrella, sMancha} from '../../banco/elenco';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {malla, Monito, pieza, type Pinturas} from '../../banco/monito';
import {DORADO, linea, nube, vuelta} from '../elenco';
import {Gioconda} from './gioconda';

/* El elenco del caso 2, «La Mona Lisa» (París, 1911): todos nuevos menos el Inspector y Memo. */

const NEGRO = '#2A2633';
const boton = (m: Monito, x: number, y: number, color: string, r = 0.026, z = 1.6) => {
	m.raya(m.ropa, [[x, y], [x + 0.0004, y]], r + 0.014, z);
	m.raya(m.ropa, [[x, y], [x + 0.0004, y]], r, z + 0.3, color);
};
/** orejas a los lados de la cabeza */
const orejas = (m: Monito, x: number, y: number, piel: string, sombra: string, k = 1) => {
	for (const l of [-1, 1]) {
		const o = pieza(m.p, sElipse(0.05 * k, 0.062 * k), piel, -1.5, 0.022);
		o.position.x = l * x;
		o.position.y = y;
		o.add(malla(trazo(arco([l * -0.004, 0.028 * k], [l * 0.028 * k, 0], [l * -0.004, -0.028 * k]), 0.013), m.p.de(sombra), 1));
		m.cabeza.add(o);
	}
};

/** el pintor que venía a copiarla: boina, blusa manchada y barbita de chivo */
export class Pintor extends Monito {
	boina = new THREE.Group();
	private barba = new THREE.Group();
	constructor() {
		super({pierna: 0.5, torso: 0.46, hombro: 0.155, cintura: 0.162, panza: 0.014, cabeza: 0.286, cabezaY: 0.28, cuello: 0.02, brazo: 0.53, anchoBrazo: [0.052, 0.046, 0.038], puno: '#FFFFFF', piel: '#FAD7B8', ropa: '#86C5F7', pantalon: '#7A62A8', zapato: '#8A4B2A', suela: '#F3E3C3', colorCejas: '#A4552A', bocaY: -0.155, bocaAlto: 0.17});
		const p = this.p;
		const H = this.m.torso;
		// blusa ancha con manchas de pintura
		this.falda.add(pieza(p, sSuave([[-0.165, 0.05], [0.165, 0.05], [0.245, -0.2], [0.125, -0.23], [0, -0.212], [-0.125, -0.23], [-0.245, -0.2]], 60, 0.3), '#86C5F7', 0, undefined, TINTA, true));
		for (const x of [-0.13, 0, 0.13]) this.raya(this.falda, arco([x * 0.8, 0.01], [x * 1.05, -0.09], [x * 1.25, -0.18], 6), 0.012, 1, '#5B9BD6');
		this.raya(this.ropa, [[0, H - 0.05], [0, 0.0]], 0.012, 0.6, '#5B9BD6');
		for (const [x, y, r, c, s] of [[-0.085, 0.13, 0.035, '#FF5D6E', 3], [0.075, 0.21, 0.03, '#FFC93C', 5], [0.04, 0.075, 0.026, '#4CC38A', 7], [-0.05, 0.265, 0.022, '#7D52CC', 9]] as [number, number, number, string, number][]) {
			const m = malla(geo(sMancha(r, s)), p.de(c), 1);
			m.position.x = x;
			m.position.y = y;
			this.ropa.add(m);
		}
		for (const [x, y, r, c, s] of [[0.13, -0.11, 0.036, '#FF5D6E', 11], [-0.12, -0.13, 0.03, '#FFC93C', 13], [-0.02, -0.08, 0.024, '#4CC38A', 15]] as [number, number, number, string, number][]) {
			const m = malla(geo(sMancha(r, s)), p.de(c), 1.4);
			m.position.x = x;
			m.position.y = y;
			this.falda.add(m);
		}
		// moño grande
		const mo = new THREE.Group();
		for (const l of [-1, 1]) {
			mo.add(pieza(p, sSuave([[0, 0.0], [l * 0.06, 0.05], [l * 0.125, 0.045], [l * 0.12, -0.03], [l * 0.06, -0.035]], 30, 0.45), '#E8505B', 0.4, 0.015));
			mo.add(pieza(p, sPuntos([[l * 0.004, -0.01], [l * 0.05, -0.115], [l * 0.012, -0.1]]), '#E8505B', -0.6, 0.014));
			mo.add(malla(geo(sElipse(0.009, 0.009, l * 0.075, 0.012)), p.de('#FFFFFF'), 1.6), malla(geo(sElipse(0.008, 0.008, l * 0.1, -0.008)), p.de('#FFFFFF'), 1.6));
		}
		mo.add(pieza(p, sElipse(0.025, 0.023), '#C2385A', 2, 0.013));
		mo.position.set(0, H - 0.055, 3 * CAPA);
		this.ropa.add(mo);
		// ---- pelo rizado, nariz, bigote y barbita
		const PELO = '#C4622D';
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.272, 0.05, 0.05], [l * 0.292, -0.025, 0.05], [l * 0.272, -0.1, 0.044], [l * 0.245, 0.12, 0.05]], PELO, 0, 0.018));
		this.cara.add(pieza(p, sElipse(0.045, 0.039, 0, -0.052), '#F4A98C', 6.4, 0.015));
		for (const l of [-1, 1]) this.cara.add(pieza(p, sSuave([[0, -0.088], [l * 0.05, -0.083], [l * 0.115, -0.098], [l * 0.178, -0.055], [l * 0.19, -0.03], [l * 0.16, -0.112], [l * 0.09, -0.137], [l * 0.02, -0.118]], 44, 0.45), PELO, 6, 0.013));
		this.barba.add(pieza(p, sSuave([[-0.055, -0.262], [0, -0.247], [0.055, -0.262], [0.04, -0.33], [0.0, -0.395], [-0.04, -0.33]], 30, 0.4), PELO, 0, 0.018), malla(trazo(arco([0, -0.28], [0.012, -0.32], [0, -0.36], 6), 0.01), p.de('#8E3F17'), 1.4));
		this.barba.position.z = -0.6 * CAPA;
		this.cara.add(this.barba);
		// ---- boina con rabito
		const b = this.boina;
		b.add(pieza(p, sSuave([[-0.255, -0.035], [-0.355, 0.06], [-0.3, 0.17], [-0.08, 0.215], [0.17, 0.19], [0.34, 0.09], [0.36, -0.005], [0.255, -0.045], [0, 0.0]], 70, 0.45), '#C2385A', 0, 0.024, TINTA, true));
		b.add(malla(geo(sSuave([[0.1, 0.02], [0.3, 0.02], [0.335, 0.04], [0.28, 0.12], [0.16, 0.17], [0.2, 0.09]], 30, 0.4)), p.de('#1B1030', 0.16), 1), malla(trazo(arco([-0.27, 0.06], [-0.23, 0.135], [-0.1, 0.165], 8), 0.018), p.de('#F0719C'), 1));
		b.add(pieza(p, sSuave([[-0.262, -0.03], [0, 0.018], [0.262, -0.036], [0.255, -0.085], [0, -0.035], [-0.255, -0.08]], 40, 0.35), '#8E2440', 1.2, 0.018), linea(p, [[-0.01, 0.2], [0.015, 0.265]], 0.024, '#8E2440', -0.4));
		this.vuela(0);
		this.pelo.add(b);
	}
	/** la boina: 0 puesta; con el grito sube y da vueltas */
	vuela(y: number, giro = 0, x = 0) {
		this.boina.position.set(x, 0.198 + y, 2 * CAPA);
		this.boina.rotation.z = 0.08 + giro;
	}
	habla(voz: number) {
		this.barba.position.y = -0.03 * voz;
	}
}

/** el guardia del museo: bigote de morsa, panza feliz y mucho sueño */
export class GuardiaMuseo extends Monito {
	private bigote = new THREE.Group();
	gorra = new THREE.Group();
	constructor() {
		super({pierna: 0.42, torso: 0.5, hombro: 0.176, cintura: 0.19, panza: 0.045, cabeza: 0.292, cabezaY: 0.282, brazo: 0.51, anchoBrazo: [0.054, 0.047, 0.039], puno: '#E8505B', piel: '#F5BE98', ropa: '#3D5BC2', pantalon: '#2C3E86', zapato: '#231D2C', suela: '#EDE6F2', colorCejas: '#8E87A6', bocaY: -0.205, bocaAlto: 0.085, anchoPierna: [0.046, 0.038, 0.032]});
		const p = this.p;
		const H = this.m.torso;
		// uniforme con doble fila de botones, cuello rojo, cinturón y llavero
		this.raya(this.ropa, [[0, H - 0.03], [0, 0.04]], 0.013, 0.6, '#253B8C');
		for (const y of [0.4, 0.315, 0.23, 0.145]) for (const l of [-1, 1]) boton(this, l * (0.066 + 0.02 * Math.sin((1 - y / 0.5) * 3)), y, DORADO);
		this.vestir(sPuntos([[-0.11, H - 0.004], [0.11, H - 0.004], [0.075, H - 0.05], [0, H - 0.066], [-0.075, H - 0.05]]), '#E8505B', 1.2);
		this.raya(this.ropa, [[-0.075, H - 0.05], [0, H - 0.066], [0.075, H - 0.05]], 0.012, 1.5);
		this.vestir(this.formaTorso(0.0, 0.055), NEGRO, 2);
		const h = pieza(p, sCaja(0.075, 0.06, 0.012), DORADO, 3, 0.013);
		h.position.y = 0.028;
		h.add(malla(geo(sCaja(0.04, 0.026, 0.004)), p.de(NEGRO), 1));
		this.ropa.add(h);
		const ll = new THREE.Group();
		ll.add(malla(trazo(vuelta(0.03, 0.03, 0, 0, 16), 0.024), p.de(TINTA)), malla(trazo(vuelta(0.03, 0.03, 0, 0, 16), 0.01), p.de(DORADO), 0.4));
		for (const [a, c] of [[-0.35, '#C9D3E6'], [0.1, DORADO], [0.5, '#C9D3E6']] as [number, string][]) {
			const k = linea(p, [[0, -0.03], [0, -0.1]], 0.016, c, 0.8, 0.014);
			k.add(malla(trazo([[0, -0.095], [0.022, -0.095]], 0.012), p.de(c), 0.6));
			k.rotation.z = a;
			ll.add(k);
		}
		ll.position.set(0.155, 0.0, 5 * CAPA);
		this.falda.add(ll);
		for (const l of [-1, 1]) {
			const c = pieza(p, sSuave([[l * -0.05, 0.016], [l * 0.05, 0.026], [l * 0.082, 0.0], [l * 0.05, -0.024], [l * -0.05, -0.016]], 30, 0.4), DORADO, 15, 0.014);
			c.position.x = l * 0.145;
			c.position.y = H - 0.036;
			this.tronco.add(c);
		}
		// ---- cara de sueño: ojeras, narizota roja y bigotazo blanco
		orejas(this, 0.296, -0.03, '#F5BE98', '#C98E62');
		for (const l of [-1, 1]) this.raya(this.cara, arco([l * 0.068, -0.04], [l * 0.11, -0.066], [l * 0.152, -0.04], 6), 0.013, 2, '#D48F86');
		for (const l of [-1, 1]) {
			const s = sSuave([[l * -0.01, -0.075], [l * 0.07, -0.066], [l * 0.16, -0.095], [l * 0.222, -0.165], [l * 0.225, -0.25], [l * 0.17, -0.225], [l * 0.105, -0.165], [l * 0.045, -0.148], [l * -0.008, -0.15]], 60, 0.5);
			const g = new THREE.Group();
			g.add(pieza(p, s, '#FFFFFF', 0, 0.018), malla(trazo(arco([l * 0.04, -0.105], [l * 0.12, -0.11], [l * 0.185, -0.185], 8), 0.011), p.de('#C9C4DC'), 1.4), malla(trazo(arco([l * 0.03, -0.13], [l * 0.1, -0.135], [l * 0.155, -0.19], 8), 0.011), p.de('#C9C4DC'), 1.4));
			this.bigote.add(g);
		}
		this.bigote.position.z = 6 * CAPA;
		this.cara.add(this.bigote, pieza(p, sElipse(0.06, 0.05, 0, -0.052), '#EF8F7C', 8, 0.016));
		this.cara.add(malla(geo(sElipse(0.014, 0.01, 0.018, -0.034)), p.de('#FFFFFF', 0.7), 9.4));
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.262, 0.1, 0.036], [l * 0.284, 0.045, 0.034]], '#FFFFFF', 0, 0.016));
		// ---- quepis azul con franja roja y placa
		const g = this.gorra;
		g.add(pieza(p, sSuave([[-0.238, -0.03], [-0.222, 0.165], [-0.1, 0.205], [0.1, 0.205], [0.222, 0.165], [0.238, -0.03], [0, 0.005]], 70, 0.28), '#3D5BC2', 0, 0.024, TINTA, true));
		g.add(malla(geo(sSuave([[0.09, 0.02], [0.12, 0.18], [0.21, 0.155], [0.226, -0.02]], 24, 0.25)), p.de('#1B1030', 0.17), 1));
		g.add(malla(geo(sPuntos([[-0.234, -0.022], [-0.23, 0.045], [0, 0.075], [0.23, 0.045], [0.234, -0.022], [0, 0.01]])), p.de('#E8505B'), 1.2), malla(trazo([[-0.231, 0.046], [0, 0.076], [0.231, 0.046]], 0.012), p.de(TINTA), 1.5));
		g.add(pieza(p, sSuave([[-0.25, -0.022], [0, 0.018], [0.25, -0.022], [0.262, -0.075], [0, -0.052], [-0.262, -0.075]], 50, 0.35), NEGRO, 2.2, 0.018), malla(trazo(arco([-0.2, -0.04], [0, -0.012], [0.2, -0.04], 12), 0.012), p.de('#6C6880'), 3.4));
		const e = pieza(p, sEstrella(8, 0.05, 0.034), DORADO, 2, 0.013);
		e.position.y = 0.105;
		e.add(malla(geo(sElipse(0.018, 0.018)), p.de('#E8505B'), 1));
		g.add(e);
		this.vuela(0);
		this.pelo.add(g);
	}
	/** el quepis: 0 puesto; con el susto sale volando */
	vuela(y: number, giro = 0, x = 0) {
		this.gorra.position.set(x, 0.185 + y, 2 * CAPA);
		this.gorra.rotation.z = giro;
	}
	/** el bigote se infla con la voz (o con el ronquido) */
	habla(voz: number, t = 0) {
		this.bigote.position.y = -0.012 * voz;
		this.bigote.scale.set(1 + 0.08 * voz, 1 + 0.1 * voz, 1);
		this.bigote.children.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (0.1 * voz + 0.02 * Math.sin(t * 2.2))));
	}
}

/** el plomero servicial: overol amarillo, pecas y sonrisa con ventanita */
export class Plomero extends Monito {
	constructor() {
		super({pierna: 0.64, torso: 0.45, hombro: 0.145, cintura: 0.125, cabeza: 0.274, cabezaY: 0.29, cuello: 0.05, brazo: 0.61, anchoBrazo: [0.044, 0.037, 0.031], mangaHasta: 0.38, piel: '#F2C193', ropa: '#4DB6A6', pantalon: '#F6B93B', zapato: '#7A4A2B', suela: '#3A2A22', colorCejas: '#C64A22', mano: 1.24, anchoPierna: [0.05, 0.043, 0.04], bocaY: -0.13, bocaAlto: 0.13});
		const p = this.p;
		const H = this.m.torso;
		const cu = pieza(p, sCaja(0.085, 0.15, 0.02), '#F2C193', 7);
		cu.position.y = H + 0.01;
		this.tronco.add(cu);
		for (let i = 0; i < 5; i++) this.vestir(this.formaTorso(0.05 + i * 0.085, 0.075 + i * 0.085), '#7FD6C8', 0.1);
		// overol: peto, tirantes, botones, bolsa y remiendo
		this.vestir(sPuntos([[-0.122, 0], [0.122, 0], [0.104, 0.12], [0.098, 0.292], [-0.098, 0.292], [-0.104, 0.12]]), '#F6B93B', 0.8);
		this.raya(this.ropa, [[-0.122, 0.02], [-0.104, 0.12], [-0.098, 0.292], [0.098, 0.292], [0.104, 0.12], [0.122, 0.02]], 0.017, 1.1);
		for (const l of [-1, 1]) {
			this.raya(this.ropa, [[l * 0.078, 0.27], [l * 0.092, H - 0.01]], 0.056, 1.3);
			this.raya(this.ropa, [[l * 0.078, 0.27], [l * 0.092, H - 0.004]], 0.034, 1.6, '#F6B93B');
			boton(this, l * 0.078, 0.262, '#FFFFFF', 0.024, 2);
		}
		const bo = pieza(p, sCaja(0.11, 0.085, 0.014), '#E39A22', 2, 0.012);
		bo.position.y = 0.16;
		this.ropa.add(bo);
		const la = linea(p, [[0.022, 0.2], [0.03, 0.262]], 0.018, '#E8505B', 1.8, 0.013);
		this.ropa.add(la, linea(p, [[-0.02, 0.2], [-0.024, 0.248]], 0.026, '#C9D3E6', 1.7, 0.013));
		this.falda.add(pieza(p, sPuntos([[-0.128, 0.05], [0.128, 0.05], [0.142, -0.12], [0.03, -0.12], [0, -0.07], [-0.03, -0.12], [-0.142, -0.12]]), '#F6B93B', 0, 0.022));
		const re = pieza(p, sCaja(0.07, 0.066, 0.01), '#4DB6A6', 2, 0.011);
		re.position.x = 0.08;
		re.position.y = -0.07;
		re.rotation.z = 0.2;
		this.falda.add(re);
		// ---- pelo alborotado, orejas, pecas, dientes y gorra de lado
		orejas(this, 0.282, -0.035, '#F2C193', '#C98457', 1.12);
		const ROJO = '#E2622A';
		this.pelo.add(pieza(p, sPuntos([[-0.27, 0.12], [-0.335, 0.075], [-0.285, 0.05], [-0.33, -0.005], [-0.262, -0.01], [-0.232, 0.06], [-0.15, 0.13], [-0.1, 0.085], [-0.045, 0.145], [0.01, 0.09], [0.06, 0.15], [0.12, 0.1], [0.165, 0.14], [0.235, 0.06], [0.262, -0.01], [0.33, 0.0], [0.285, 0.05], [0.335, 0.08], [0.27, 0.13], [0.2, 0.26], [-0.2, 0.26]]), ROJO, 0, 0.02));
		for (const l of [-1, 1]) for (const [a, b] of [[0.14, -0.05], [0.18, -0.035], [0.215, -0.055], [0.165, -0.08]] as P2[]) this.raya(this.cara, [[l * a, b], [l * a + 0.0004, b]], 0.014, 1.6, '#D07B4A');
		this.cara.add(pieza(p, sSuave([[-0.02, -0.02], [0.03, -0.022], [0.052, -0.058], [0.0, -0.082], [-0.046, -0.06]], 24, 0.5), '#F0AC7C', 6, 0.014));
		const g = new THREE.Group();
		g.add(pieza(p, sSuave([[-0.25, -0.02], [-0.335, 0.06], [-0.27, 0.165], [-0.04, 0.215], [0.2, 0.18], [0.315, 0.08], [0.25, -0.025], [0, 0.015]], 70, 0.45), '#7D6BD0', 0, 0.024, TINTA, true));
		for (const [a, b] of [[-0.12, -0.17], [0.0, 0.02], [0.13, 0.18]] as P2[]) g.add(malla(trazo(arco([a, 0.03], [(a + b) / 2, 0.12], [b * 0.9, 0.195], 6), 0.012), p.de('#5747A6'), 1));
		g.add(pieza(p, sElipse(0.026, 0.02, 0.01, 0.215), '#5747A6', 1.6, 0.013));
		g.add(pieza(p, sSuave([[-0.3, 0.0], [-0.1, 0.035], [0.12, 0.012], [0.14, -0.03], [-0.1, -0.012], [-0.33, -0.055]], 50, 0.4), '#5747A6', 2, 0.018));
		g.position.set(-0.01, 0.235, 2 * CAPA);
		g.rotation.z = 0.1;
		this.pelo.add(g);
		// el diente que falta
		this.ventanita = malla(geo(sCaja(0.026, 0.034, 0.006)), p.de('#7A1F2B'), 5.4);
		this.ventanita.position.x = 0.02;
		this.ventanita.position.y = -0.146;
		this.cara.add(this.ventanita);
	}
	private ventanita: THREE.Mesh;
	/** el huequito de los dientes solo se ve con la boca abierta */
	habla(voz: number, gesto = 1) {
		this.ventanita.visible = voz > 0.2 && gesto > 0.25;
		this.ventanita.position.y = -0.128 - 0.012 * gesto;
	}
}

/** Pablo Picasso, de joven: mechón negro, ojos enormes y camiseta de rayas */
export class Picasso extends Monito {
	constructor() {
		super({pierna: 0.48, torso: 0.47, hombro: 0.172, cintura: 0.145, cabeza: 0.29, cabezaY: 0.28, brazo: 0.53, anchoBrazo: [0.05, 0.043, 0.035], piel: '#F3C69D', ropa: '#FFFDF6', manga: '#FFFDF6', rayaManga: '#2F6FD0', pantalon: '#8A5A3A', zapato: '#4A2F22', suela: '#E9D3AE', colorCejas: '#1C171F', bocaY: -0.135, bocaAlto: 0.15});
		const p = this.p;
		const H = this.m.torso;
		for (let i = 0; i < 5; i++) this.vestir(this.formaTorso(0.05 + i * 0.075, 0.084 + i * 0.075), '#2F6FD0', 0.1);
		// pañuelo mostaza al cuello, cinturón de lazo y manchas
		const pa = pieza(p, sSuave([[-0.13, H + 0.004], [0, H - 0.03], [0.13, H + 0.004], [0.1, H - 0.055], [0.03, H - 0.085], [0.06, H - 0.17], [0.0, H - 0.15], [-0.03, H - 0.088], [-0.1, H - 0.055]], 60, 0.4), '#FFB02E', 3, 0.017);
		pa.add(malla(trazo(arco([-0.09, H - 0.025], [0, H - 0.062], [0.09, H - 0.025], 10), 0.011), p.de('#D07F12'), 1));
		this.ropa.add(pa);
		this.vestir(this.formaTorso(0, 0.036), '#5B3820', 2);
		for (const [x, y, r, c, s] of [[0.06, 0.17, 0.03, '#FF5D8F', 21], [-0.075, 0.1, 0.026, '#4CC38A', 23]] as [number, number, number, string, number][]) {
			const m = malla(geo(sMancha(r, s)), p.de(c), 1.4);
			m.position.x = x;
			m.position.y = y;
			this.ropa.add(m);
		}
		orejas(this, 0.292, -0.03, '#F3C69D', '#C98457', 0.92);
		// ---- pelo negro con el mechón cruzando la frente
		const N = '#26202E';
		this.pelo.add(pieza(p, sSuave([[-0.292, -0.045], [-0.322, 0.09], [-0.27, 0.25], [-0.1, 0.335], [0.1, 0.33], [0.265, 0.25], [0.322, 0.09], [0.292, -0.045], [0.258, 0.02], [0.236, 0.13], [0.12, 0.18], [0.02, 0.175], [-0.08, 0.13], [-0.165, 0.045], [-0.2, 0.085], [-0.236, 0.14], [-0.258, 0.02]], 110, 0.42), N, 0, 0.022));
		this.pelo.add(pieza(p, sSuave([[0.215, 0.235], [0.05, 0.225], [-0.1, 0.15], [-0.175, 0.03], [-0.142, 0.04], [-0.02, 0.118], [0.12, 0.14], [0.23, 0.13]], 60, 0.45), N, 1.2, 0.014));
		for (const [a, c, b] of [[[0.18, 0.215], [0.0, 0.2], [-0.135, 0.075]], [[-0.22, 0.24], [-0.05, 0.315], [0.15, 0.285]]] as [P2, P2, P2][]) this.pelo.add(malla(trazo(arco(a, c, b, 10), 0.013), p.de('#5C5470'), 2.6));
		// pestañas fuertes y manchita en el cachete
		for (const l of [-1, 1]) this.raya(this.cara, arco([l * 0.058, 0.066], [l * 0.108, 0.094], [l * 0.158, 0.058], 8), 0.016, 2);
		this.cara.add(pieza(p, sSuave([[-0.018, 0.0], [0.03, -0.03], [0.036, -0.062], [0, -0.076], [-0.034, -0.06]], 24, 0.5), '#EDB283', 6, 0.013));
		const m = malla(geo(sMancha(0.026, 27)), p.de('#4F9DF0'), 5);
		m.position.x = -0.175;
		m.position.y = -0.1;
		this.cara.add(m);
	}
}

/** Vincenzo Peruggia: chiquito, bigote de rizo y bata blanca de trabajador del museo */
export class Peruggia extends Monito {
	private bigote = new THREE.Group();
	/** lo cuadrado que lleva debajo de la bata */
	private bulto: THREE.Group;
	/** la cara tapada con un signo de pregunta */
	misterio = new THREE.Group();
	/** ella, escondida adentro de la bata */
	ella = new Gioconda();
	private solapas: THREE.Group[] = [];
	constructor() {
		super({pierna: 0.42, torso: 0.47, hombro: 0.155, cintura: 0.16, panza: 0.01, cabeza: 0.282, cabezaY: 0.274, brazo: 0.5, anchoBrazo: [0.05, 0.045, 0.038], piel: '#F0BD92', ropa: '#FFFFFF', manga: '#FFFFFF', pantalon: '#5C6BB5', zapato: '#3A2A3E', suela: '#D8C9E8', colorCejas: '#2B2230', bocaY: -0.17, bocaAlto: 0.12});
		const p = this.p;
		const H = this.m.torso;
		const B = '#FFFFFF';
		this.falda.add(pieza(p, sSuave([[-0.165, 0.05], [0.165, 0.05], [0.222, -0.225], [0.11, -0.245], [0, -0.232], [-0.11, -0.245], [-0.222, -0.225]], 60, 0.28), B, 0, undefined, TINTA, true));
		this.falda.add(malla(geo(sSuave([[0.09, 0.03], [0.165, 0.03], [0.212, -0.22], [0.12, -0.232]], 24, 0.28)), p.de('#8FA3D6', 0.35), 1));
		for (const x of [-0.1, 0.1]) this.raya(this.falda, arco([x * 0.9, 0.0], [x * 1.1, -0.1], [x * 1.2, -0.2], 6), 0.011, 1.2, '#B9C4E4');
		this.raya(this.falda, [[0, 0.05], [0, -0.22]], 0.012, 1.3, '#8E9AC4');
		this.raya(this.ropa, [[0, H - 0.05], [0, 0.0]], 0.012, 0.6, '#8E9AC4');
		for (const y of [0.33, 0.235, 0.14, 0.045]) boton(this, 0.03, y, '#5C6BB5', 0.016, 0.8);
		const bo = pieza(p, sCaja(0.085, 0.075, 0.012), '#EDF2FF', 0.8, 0.011);
		bo.position.x = 0.09;
		bo.position.y = 0.27;
		this.ropa.add(bo);
		// pañuelo verde
		this.ropa.add(pieza(p, sSuave([[-0.12, H + 0.0], [0, H - 0.035], [0.12, H + 0.0], [0.085, H - 0.07], [0, H - 0.13], [-0.085, H - 0.07]], 44, 0.4), '#3FAE6B', 2.4, 0.016));
		// ---- el bulto cuadrado: tela estirada, esquinas y arrugas
		const w = 0.21;
		this.bulto = pieza(p, sSuave([[-w, -0.1], [-w - 0.008, 0.12], [-w + 0.004, 0.345], [0, 0.362], [w - 0.004, 0.345], [w + 0.008, 0.12], [w, -0.1], [0, -0.115]], 60, 0.16), B, 0, 0.024);
		for (const [a, b, c, d] of [[-0.19, 0.33, -0.12, 0.27], [0.19, 0.33, 0.12, 0.27], [-0.19, -0.08, -0.13, -0.03], [0.19, -0.08, 0.13, -0.03]]) this.bulto.add(malla(trazo([[a, b], [c, d]], 0.012), p.de('#8E9AC4'), 1));
		this.bulto.add(malla(trazo([[0, 0.35], [0, -0.1]], 0.012), p.de('#8E9AC4'), 1));
		for (const y of [0.28, 0.16, 0.04]) this.bulto.add(malla(geo(sElipse(0.017, 0.017, 0.03, y)), p.de(TINTA), 1.1), malla(geo(sElipse(0.009, 0.009, 0.03, y)), p.de('#8FA3D6'), 1.4));
		this.bulto.position.z = 13.8 * CAPA;
		this.tronco.add(this.bulto);
		this.carga(false);
		// las dos mitades de la bata, para abrirla de par en par
		this.ella.g.scale.setScalar(0.5);
		this.ella.g.position.set(0, 0.19, 13.6 * CAPA);
		this.tronco.add(this.ella.g);
		for (const l of [-1, 1]) {
			const f = pieza(p, sSuave([[0, H - 0.05], [l * 0.2, H - 0.1], [l * 0.235, 0.16], [l * 0.215, -0.12], [l * 0.02, -0.15], [0, 0.1]], 50, 0.25), B, 0, 0.022);
			f.add(malla(geo(sSuave([[l * 0.02, H - 0.075], [l * 0.18, H - 0.12], [l * 0.212, 0.15], [l * 0.195, -0.095], [l * 0.035, -0.125], [l * 0.02, 0.1]], 44, 0.25)), p.de('#C9D3F0'), 1));
			f.position.x = l * 0.13;
			f.position.z = 15.2 * CAPA;
			this.solapas.push(f);
			this.tronco.add(f);
		}
		// ---- pelo de raya en medio, cejas gruesas y bigotazo enroscado
		orejas(this, 0.284, -0.035, '#F0BD92', '#C27E50', 0.95);
		const N = '#33283A';
		for (const l of [-1, 1]) {
			this.pelo.add(pieza(p, sSuave([[0, 0.272], [l * 0.13, 0.298], [l * 0.262, 0.215], [l * 0.305, 0.07], [l * 0.284, -0.02], [l * 0.248, 0.06], [l * 0.2, 0.145], [l * 0.1, 0.165], [l * 0.012, 0.21]], 60, 0.45), N, 0, 0.02));
			this.pelo.add(malla(trazo(arco([l * 0.04, 0.245], [l * 0.15, 0.255], [l * 0.235, 0.15], 8), 0.012), p.de('#6B5A78'), 1.4));
			const s = sSuave([[l * -0.008, -0.075], [l * 0.06, -0.062], [l * 0.13, -0.09], [l * 0.19, -0.075], [l * 0.19, -0.105], [l * 0.13, -0.14], [l * 0.06, -0.135], [l * -0.004, -0.118]], 50, 0.5);
			const g = new THREE.Group();
			const rizo = [...arco([l * 0.18, -0.09], [l * 0.262, -0.08], [l * 0.265, -0.02], 8), ...arco([l * 0.265, -0.02], [l * 0.255, 0.032], [l * 0.21, 0.02], 6).slice(1), ...arco([l * 0.21, 0.02], [l * 0.184, 0.0], [l * 0.216, -0.022], 5).slice(1)];
			g.add(malla(trazo(rizo, 0.044), p.de(TINTA), 0), pieza(p, s, N, 0.2, 0.014), malla(trazo(rizo, 0.022), p.de(N), 1), malla(trazo(arco([l * 0.03, -0.092], [l * 0.09, -0.095], [l * 0.15, -0.1], 8), 0.01), p.de('#6B5A78'), 1.4));
			this.bigote.add(g);
		}
		this.bigote.position.z = 6.4 * CAPA;
		this.cara.add(this.bigote, pieza(p, sElipse(0.042, 0.036, 0, -0.045), '#E59C74', 7.4, 0.014));
		// ---- máscara de misterio
		this.misterio.add(malla(geo(sElipse(0.288, 0.292, 0, 0)), p.de('#5B4A9E'), 0));
		const q = [...arco([-0.085, 0.07], [-0.08, 0.165], [0.01, 0.16], 8), ...arco([0.01, 0.16], [0.105, 0.15], [0.085, 0.06], 8).slice(1), ...arco([0.085, 0.06], [0.07, 0.01], [0.0, -0.02], 8).slice(1), [0, -0.06] as P2];
		this.misterio.add(malla(trazo(q, 0.092), p.de(TINTA), 1), malla(trazo(q, 0.056), p.de('#FFE07A'), 1.6), malla(geo(sElipse(0.052, 0.052, 0, -0.145)), p.de(TINTA), 1), malla(geo(sElipse(0.034, 0.034, 0, -0.145)), p.de('#FFE07A'), 1.6));
		this.misterio.position.z = 20 * CAPA;
		this.misterio.visible = false;
		this.cabeza.add(this.misterio);
	}
	/** lleva el cuadro escondido debajo de la bata */
	carga(si: boolean) {
		this.bulto.visible = si;
	}
	/** abre la bata (0 a 1) y ahí está ella */
	muestra(k: number) {
		this.ella.g.visible = k > 0.02;
		this.solapas.forEach((f, i) => {
			f.visible = k > 0.02;
			f.scale.x = Math.max(0.01, 1.15 * k);
			f.rotation.z = (i ? 1 : -1) * 0.12 * k;
		});
	}
	habla(voz: number, t = 0) {
		this.bigote.position.y = 0.01 * voz;
		this.bigote.children.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (0.13 * voz + 0.03 * Math.sin(t * 2.6))));
	}
}

/** el anticuario de Florencia: calvo, lentes de pinza y chaleco de terciopelo */
export class Anticuario extends Monito {
	lentes = new THREE.Group();
	constructor() {
		super({pierna: 0.4, torso: 0.48, hombro: 0.16, cintura: 0.182, panza: 0.035, cabeza: 0.288, cabezaY: 0.3, brazo: 0.49, anchoBrazo: [0.05, 0.043, 0.035], puno: '#FFFFFF', piel: '#FBD3B0', ropa: '#6A9A4A', pantalon: '#6B4A3A', zapato: '#2E2430', colorCejas: '#B9B2C9', bocaY: -0.16, bocaAlto: 0.12});
		const p = this.p;
		const H = this.m.torso;
		this.vestir(sPuntos([[-0.085, H - 0.006], [0.085, H - 0.006], [0.05, 0.26], [-0.05, 0.26]]), '#FFFFFF');
		this.vestir(sSuave([[-0.075, 0.3], [0, 0.235], [0.075, 0.3], [0.11, 0.15], [0.1, 0.01], [0, -0.005], [-0.1, 0.01], [-0.11, 0.15]], 50, 0.25), '#E8A33A', 0.5);
		for (const y of [0.2, 0.13, 0.06]) boton(this, 0, y, '#8A5A12', 0.018, 1);
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.085, H - 0.02], [l * 0.11, 0.2], [l * 0.1, 0.02]], 0.016, 1);
		for (const l of [-1, 1]) this.ropa.add(pieza(p, sSuave([[0, H - 0.055], [l * 0.07, H - 0.015], [l * 0.078, H - 0.1], [0, H - 0.06]], 24, 0.4), '#C2385A', 2, 0.013));
		this.raya(this.ropa, arco([0, 0.13], [0.05, 0.07], [0.1, 0.13], 8), 0.011, 1.8, DORADO);
		orejas(this, 0.29, -0.03, '#FBD3B0', '#D9966C');
		for (const l of [-1, 1]) this.pelo.add(nube(p, [[l * 0.282, 0.055, 0.05], [l * 0.312, -0.005, 0.048], [l * 0.3, 0.11, 0.042], [l * 0.31, -0.07, 0.036]], '#FFFFFF', 0, 0.018));
		this.pelo.add(malla(trazo(arco([0.0, 0.3], [0.03, 0.37], [0.1, 0.36], 6), 0.026), p.de(TINTA)), malla(trazo(arco([0.0, 0.3], [0.03, 0.37], [0.1, 0.36], 6), 0.01), p.de('#FFFFFF'), 0.5), malla(trazo(arco([-0.15, 0.2], [-0.1, 0.245], [-0.03, 0.25], 6), 0.02), p.de('#FFFFFF', 0.75), 0.4));
		this.cara.add(pieza(p, sSuave([[0, -0.1], [-0.06, -0.09], [-0.13, -0.112], [-0.15, -0.14], [-0.07, -0.135], [0, -0.122], [0.07, -0.135], [0.15, -0.14], [0.13, -0.112], [0.06, -0.09]], 50, 0.5), '#FFFFFF', 6, 0.013), pieza(p, sElipse(0.046, 0.042, 0, -0.058), '#F2A183', 7, 0.015));
		for (const l of [-1, 1]) this.lentes.add(malla(geo(sElipse(0.07, 0.07, l * 0.106, 0.018)), p.de('#DFF6FF', 0.35), 0), malla(trazo(vuelta(0.075, 0.075, l * 0.106, 0.018, 28), 0.034), p.de(TINTA), 0.4), malla(trazo(vuelta(0.075, 0.075, l * 0.106, 0.018, 28), 0.014), p.de(DORADO), 0.8));
		this.lentes.add(malla(trazo(arco([-0.032, 0.02], [0, 0.045], [0.032, 0.02], 6), 0.02), p.de(TINTA), 0.6));
		this.lentes.position.z = 8.4 * CAPA;
		this.cara.add(this.lentes);
	}
	/** los lentes brincan del susto */
	susto(k: number, giro = 0) {
		this.lentes.position.y = 0.13 * k;
		this.lentes.rotation.z = giro;
	}
}

/** policía: de París (quepis y capa) o de Florencia (sombrero de dos picos con penacho) */
export class Policia extends Monito {
	constructor(italiano = false) {
		super({pierna: 0.6, torso: 0.48, hombro: 0.165, cintura: 0.14, cabeza: 0.262, cabezaY: 0.27, cuello: 0.02, brazo: 0.56, puno: italiano ? '#E8505B' : undefined, piel: italiano ? '#E9B083' : '#F8D2B0', ropa: italiano ? '#2B3F86' : '#4157A8', pantalon: italiano ? '#2B3F86' : '#33417E', zapato: '#1E1A28', colorCejas: '#3A2A22', guante: '#FFFFFF', bocaY: -0.17, bocaAlto: 0.1});
		const p = this.p;
		const H = this.m.torso;
		for (const y of [0.4, 0.31, 0.22, 0.13]) boton(this, 0, y, DORADO, 0.022, 1);
		this.vestir(this.formaTorso(0, 0.05), NEGRO, 2);
		const h = pieza(p, sCaja(0.06, 0.05, 0.01), DORADO, 3, 0.012);
		h.position.y = 0.025;
		this.ropa.add(h);
		if (italiano) {
			this.raya(this.ropa, [[-0.125, H - 0.05], [0.11, 0.07]], 0.046, 1.4);
			this.raya(this.ropa, [[-0.125, H - 0.05], [0.11, 0.07]], 0.028, 1.7, '#FFFFFF');
			for (const l of [-1, 1]) this.raya(this.falda, [[l * 0.1, 0.0], [l * 0.1, -0.3]], 0.02, -0.4, '#E8505B');
			for (const l of [-1, 1]) {
				const c = pieza(p, sElipse(0.052, 0.024), DORADO, 15, 0.013);
				c.position.x = l * 0.15;
				c.position.y = H - 0.036;
				this.tronco.add(c);
			}
			// sombrero de dos picos con penacho rojo y azul
			const s = new THREE.Group();
			s.add(pieza(p, sSuave([[0.0, 0.2], [-0.045, 0.3], [-0.03, 0.4], [0.0, 0.43], [0.03, 0.4], [0.045, 0.3]], 30, 0.5), '#E8505B', -1, 0.017), malla(geo(sSuave([[-0.03, 0.26], [0, 0.3], [0.03, 0.26], [0.022, 0.2], [-0.022, 0.2]], 20, 0.4)), p.de('#4F7BE0'), 0));
			s.add(pieza(p, sSuave([[-0.37, 0.02], [-0.33, 0.1], [-0.17, 0.2], [0, 0.245], [0.17, 0.2], [0.33, 0.1], [0.37, 0.02], [0.2, 0.0], [0, 0.03], [-0.2, 0.0]], 80, 0.42), NEGRO, 0, 0.022, TINTA, true), malla(trazo([...arco([-0.33, 0.05], [-0.16, 0.16], [0, 0.2], 10), ...arco([0, 0.2], [0.16, 0.16], [0.33, 0.05], 10).slice(1)], 0.018), p.de('#DCE3F2'), 1.2));
			const e = pieza(p, sElipse(0.04, 0.04, 0, 0.12), '#E8505B', 1.4, 0.012);
			e.add(malla(geo(sElipse(0.026, 0.026, 0, 0.12)), p.de('#FFFFFF'), 1), malla(geo(sElipse(0.013, 0.013, 0, 0.12)), p.de('#3FAE6B'), 1.4));
			s.add(e);
			s.position.set(0, 0.145, 2 * CAPA);
			this.pelo.add(s);
		} else {
			// capa corta y quepis
			for (const l of [-1, 1]) {
				const c = pieza(p, sSuave([[l * 0.03, H - 0.01], [l * 0.15, H - 0.02], [l * 0.24, H - 0.14], [l * 0.265, 0.1], [l * 0.15, 0.075], [l * 0.075, 0.09], [l * 0.05, H - 0.16]], 50, 0.35), '#2B3F86', 14.4, 0.022);
				c.add(malla(trazo(arco([l * 0.15, H - 0.09], [l * 0.18, 0.25], [l * 0.16, 0.12], 8), 0.012), p.de('#1D2C66'), 1));
				this.capita.push(c);
				this.tronco.add(c);
			}
			const b = pieza(p, sElipse(0.024, 0.024), DORADO, 17, 0.012);
			b.position.y = H - 0.045;
			this.tronco.add(b);
			const s = new THREE.Group();
			s.add(pieza(p, sSuave([[-0.218, -0.01], [-0.2, 0.16], [0, 0.2], [0.2, 0.16], [0.218, -0.01], [0, 0.02]], 60, 0.26), '#4157A8', 0, 0.022, TINTA, true), malla(geo(sPuntos([[-0.214, 0.0], [-0.21, 0.05], [0, 0.08], [0.21, 0.05], [0.214, 0.0], [0, 0.028]])), p.de('#E8505B'), 1.2), pieza(p, sSuave([[-0.225, -0.005], [0, 0.03], [0.225, -0.005], [0.235, -0.055], [0, -0.03], [-0.235, -0.055]], 40, 0.35), NEGRO, 2, 0.017));
			const e = pieza(p, sEstrella(5, 0.044, 0.02, 0, 0.115), DORADO, 1.6, 0.012);
			s.add(e);
			s.position.set(0, 0.185, 2 * CAPA);
			this.pelo.add(s);
		}
		for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[l * 0.2, 0.16], [l * 0.272, 0.13], [l * 0.28, 0.0], [l * 0.25, -0.06], [l * 0.235, 0.05]], 24, 0.4), '#3A2A22', -0.4, 0.016));
		this.cara.add(malla(trazo([...arco([-0.13, -0.075], [-0.06, -0.135], [0, -0.095], 8), ...arco([0, -0.095], [0.06, -0.135], [0.13, -0.075], 8).slice(1)], 0.052), p.de(TINTA), 5), malla(trazo([...arco([-0.13, -0.075], [-0.06, -0.135], [0, -0.095], 8), ...arco([0, -0.095], [0.06, -0.135], [0.13, -0.075], 8).slice(1)], 0.03), p.de('#5A3A26'), 5.6), pieza(p, sElipse(0.036, 0.032, 0, -0.05), italiano ? '#D98E68' : '#EDAA8C', 7, 0.013));
	}
	private capita: THREE.Group[] = [];
}

/** la señora de la limpieza: pañoleta, chongo y muchas ganas de sacudir */
export class Limpiadora extends Monito {
	constructor() {
		super({pierna: 0.42, torso: 0.44, hombro: 0.145, cintura: 0.15, panza: 0.01, cabeza: 0.28, brazo: 0.48, anchoBrazo: [0.046, 0.04, 0.033], mangaHasta: 0.5, piel: '#C98A5E', ropa: '#B57BE0', pantalon: '#C98A5E', zapato: '#4A3A6A', colorCejas: '#4A2E22', bocaAlto: 0.12});
		const p = this.p;
		const H = this.m.torso;
		this.falda.add(pieza(p, sSuave([[-0.15, 0.05], [0.15, 0.05], [0.24, -0.16], [0.29, -0.345], [0.12, -0.365], [0, -0.35], [-0.12, -0.365], [-0.29, -0.345], [-0.24, -0.16]], 80, 0.3), '#B57BE0', 0, undefined, TINTA, true));
		this.falda.add(pieza(p, sSuave([[-0.1, 0.04], [0.1, 0.04], [0.17, -0.15], [0.17, -0.27], [0, -0.285], [-0.17, -0.27], [-0.17, -0.15]], 60, 0.32), '#FFF3D0', 1.6, 0.016));
		this.vestir(sPuntos([[-0.08, 0], [0.08, 0], [0.085, 0.27], [-0.085, 0.27]]), '#FFF3D0', 0.5);
		this.raya(this.ropa, [[-0.08, 0.01], [-0.085, 0.27], [0.085, 0.27], [0.08, 0.01]], 0.013, 0.9);
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.075, 0.27], [l * 0.09, H - 0.01]], 0.026, 0.8, '#FFF3D0');
		for (const l of [-1, 1]) {
			this.raya(this.cara, [[l * 0.138, 0.05], [l * 0.175, 0.074]], 0.013, 4);
			const ar = pieza(p, sElipse(0.02, 0.02, l * 0.27, -0.11), DORADO, 3, 0.011);
			this.pelo.add(ar);
		}
		const N = '#5A3A2A';
		this.peloAtras.add(nube(p, [[0, 0.36, 0.095]], N, 0, 0.022));
		this.pelo.add(pieza(p, sSuave([[-0.285, 0.0], [-0.27, 0.17], [0, 0.25], [0.27, 0.17], [0.285, 0.0], [0.2, 0.11], [0.0, 0.165], [-0.2, 0.11]], 60, 0.45), N, 0, 0.02));
		const v = pieza(p, sSuave([[-0.292, 0.09], [-0.27, 0.22], [-0.11, 0.315], [0.11, 0.315], [0.27, 0.22], [0.292, 0.09], [0.16, 0.185], [0, 0.21], [-0.16, 0.185]], 70, 0.42), '#FF7A6B', 1, 0.02);
		for (const [x, y] of [[-0.2, 0.19], [-0.08, 0.25], [0.06, 0.26], [0.18, 0.215]] as P2[]) v.add(malla(geo(sElipse(0.017, 0.017, x, y)), p.de('#FFFFFF'), 1));
		this.pelo.add(v);
		for (const l of [-1, 1]) this.pelo.add(pieza(p, sSuave([[0.03, 0.31], [0.03 + l * 0.08, 0.37], [0.03 + l * 0.095, 0.3]], 20, 0.45), '#FF7A6B', 2, 0.014));
	}
}

/** Memo en el caso 2: se disfraza de Mona Lisa y luego esconde el cuadro bajo la camisa */
export class MemoArte extends Memo {
	private peluca = new THREE.Group();
	private pelucaAtras = new THREE.Group();
	private bulto = new THREE.Group();
	/** ella, asomada por el cuello de la camisa */
	ella = new Gioconda();
	private colgada = new THREE.Group();
	constructor() {
		super();
		const p = this.p;
		const PELO = '#4B2A1D';
		// ---- peluca partida en medio con velo
		this.pelucaAtras.add(pieza(p, sSuave([[0, 0.38], [-0.24, 0.32], [-0.36, 0.08], [-0.37, -0.22], [-0.4, -0.44], [-0.24, -0.42], [0, -0.3], [0.24, -0.42], [0.4, -0.44], [0.37, -0.22], [0.36, 0.08], [0.24, 0.32]], 90, 0.45), PELO, -3, 0.024, TINTA, true));
		for (const l of [-1, 1]) {
			for (const k of [0, 1]) this.pelucaAtras.add(malla(trazo(arco([l * (0.33 - k * 0.03), -0.05], [l * (0.35 - k * 0.04), -0.25], [l * (0.34 - k * 0.05), -0.38], 8), 0.013), p.de('#7A4A2E'), -1.8));
			this.peluca.add(pieza(p, sSuave([[0, 0.345], [l * 0.2, 0.325], [l * 0.335, 0.13], [l * 0.345, -0.13], [l * 0.295, -0.11], [l * 0.265, 0.07], [l * 0.17, 0.2], [0, 0.268]], 60, 0.42), PELO, 9, 0.02));
			this.peluca.add(malla(trazo(arco([l * 0.05, 0.305], [l * 0.24, 0.26], [l * 0.306, 0.04], 10), 0.012), p.de('#7A4A2E'), 10.6));
		}
		this.peluca.add(malla(trazo(arco([-0.25, 0.2], [0, 0.4], [0.25, 0.2], 14), 0.012), p.de('#F3D9A0'), 11));
		this.cabeza.add(this.peluca, this.pelucaAtras);
		// ---- lo cuadrado bajo la camisa de rayas
		const w = 0.215;
		const s = sSuave([[-w, -0.075], [-w - 0.01, 0.15], [-w + 0.004, 0.405], [0, 0.42], [w - 0.004, 0.405], [w + 0.01, 0.15], [w, -0.075], [0, -0.088]], 60, 0.15);
		this.bulto.add(pieza(p, s, '#FFF8EA', 0, 0.024, TINTA, true));
		for (const y of [-0.02, 0.1, 0.22, 0.34]) this.bulto.add(malla(geo(sPuntos([[-w - 0.004, y], [0, y - 0.012], [w + 0.004, y], [w + 0.004, y + 0.058], [0, y + 0.046], [-w - 0.004, y + 0.058]])), p.de(NEGRO), 1));
		for (const [a, b, c, d] of [[-0.19, 0.39, -0.12, 0.33], [0.19, 0.39, 0.12, 0.33], [-0.19, -0.055, -0.13, -0.0], [0.19, -0.055, 0.13, -0.0]]) this.bulto.add(malla(trazo([[a, b], [c, d]], 0.013), p.de('#8E87A6'), 1.4));
		// cuelga de los hombros: al enrollarse se recoge hacia arriba
		for (const o of this.bulto.children) o.position.y -= 0.42;
		this.bulto.position.set(0, 0.42, 15.6 * CAPA);
		this.tronco.add(this.bulto);
		this.ella.g.scale.setScalar(0.52);
		this.colgada.position.set(0, 0.17, 13.8 * CAPA);
		this.colgada.add(this.ella.g);
		this.tronco.add(this.colgada);
		this.posa(false);
		this.esconde(0);
	}
	/** peluca de Mona Lisa en vez del gorro */
	posa(si: boolean) {
		this.peluca.visible = this.pelucaAtras.visible = si;
		this.pelo.visible = !si;
	}
	/** la peluca se le resbala de lado */
	chueca(k: number) {
		for (const g of [this.peluca, this.pelucaAtras]) {
			g.rotation.z = -0.42 * k;
			g.position.x = 0.07 * k;
			g.position.y = -0.03 * k;
		}
	}
	/** k: qué tan cuadrada se ve la camisa; abre: la camisa se enrolla para arriba como persiana y ahí está ella */
	esconde(k: number, abre = 0) {
		this.bulto.visible = k > 0.02;
		this.bulto.scale.set(0.7 + 0.3 * k, (0.8 + 0.2 * k) * (1 - 0.86 * abre), 1);
		this.colgada.visible = this.ella.g.visible = abre > 0.01;
	}
}

/** cosas que cuelgan del estilo de siempre */
export const papelCaja = (p: Pinturas, w: number, h: number, color: string, r = 0.02, e = 0.022) => pieza(p, sCaja(w, h, r), color, 0, e);
