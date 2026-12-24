import * as THREE from 'three';
import {Memo, sEstrella} from '../banco/elenco';
import {arco, CAPA, geo, type P2, Palito, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../banco/figuras';
import {malla, MANCHA, Monito, pieza, Pinturas, PISA, suaveRedonda} from '../banco/monito';

/* El elenco de "El escape imposible": Memo ya está preso y todos los demás son nuevos. */

const DORADO = '#FFC93C';
export const ARCOIRIS = ['#FF5D6E', '#FFA23C', '#FFD84A', '#4CC38A', '#4F9DF0', '#A477E8'];

const vuelta = (rx: number, ry: number, cx = 0, cy = 0, n = 24): P2[] => Array.from({length: n + 1}, (_, i): P2 => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry]);
/** línea con contorno negro */
const linea = (p: Pinturas, ps: P2[], w: number, color: string, z = 0, borde = 0.02) => {
	const g = new THREE.Group();
	g.add(malla(trazo(ps, w + borde), p.de(TINTA)), malla(trazo(ps, w), p.de(color), 0.4));
	g.position.z = z * CAPA;
	return g;
};
/** corazón parado sobre su punta; r es más o menos medio ancho */
export const sCorazon = (r: number, cx = 0, cy = 0) =>
	sPuntos(
		Array.from({length: 44}, (_, i): P2 => {
			const a = (i / 44) * Math.PI * 2;
			return [cx + (r * 16 * Math.sin(a) ** 3) / 16, cy + (r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16 + r * 0.12];
		}),
	);
/** bolitas pegadas que se ven como una sola nube: pelo rizado */
const nube = (p: Pinturas, bs: [number, number, number][], color: string, z: number, e = 0.026) => {
	const g = new THREE.Group();
	for (const [x, y, r] of bs) g.add(malla(geo(sElipse(r + e, r + e, x, y)), p.de(TINTA)), malla(geo(sElipse(r, r, x, y)), p.de(color), 0.5));
	g.position.z = z * CAPA;
	return g;
};

/** la cuchara: con ella piensa hacer un túnel */
export function cuchara(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const mango: P2[] = [[0, -0.09], [0, 0.17]];
	g.add(malla(trazo(mango, 0.052), p.de(TINTA)), malla(trazo(mango, 0.024), p.de('#D9DDE8'), 0.4));
	g.add(pieza(p, sElipse(0.052, 0.076, 0, 0.235), '#D9DDE8', 0.6, 0.016), malla(geo(sElipse(0.034, 0.054, 0.004, 0.232)), p.de('#AEB6C9'), 1.6), malla(geo(sElipse(0.009, 0.02, -0.017, 0.255)), p.de('#FFFFFF'), 2));
	g.scale.set(k, k, 1);
	return g;
}

/** Memo con uniforme completo y su número: tres ceros */
export class MemoPreso extends Memo {
	constructor() {
		super(false, true);
		const p = this.p;
		const n = pieza(p, sCaja(0.15, 0.078, 0.01), '#FF8A3C', 2, 0.013);
		n.position.x = 0.006;
		n.position.y = 0.262;
		n.rotation.z = -0.05;
		for (const x of [-0.045, 0, 0.045]) n.add(malla(trazo(vuelta(0.0115, 0.0185, x, 0, 16), 0.0115), p.de(TINTA), 1));
		this.ropa.add(n);
		// calcetín con el dedo de fuera, para cuando le roban el zapato
		const c = new THREE.Group();
		const k = pieza(p, sSuave([[-0.052, 0.075], [0.03, 0.075], [0.045, 0.03], [0.12, 0.012], [0.142, -0.022], [0.12, -0.056], [0.02, -0.06], [-0.045, -0.052], [-0.062, -0.01]], 40, 0.4), '#FF8FA8', 0, 0.02, TINTA, true);
		k.add(malla(geo(sSuave([[0.105, 0.012], [0.142, -0.006], [0.146, -0.034], [0.12, -0.054], [0.098, -0.05]], 20, 0.4)), p.de('#F8D4A8'), 1), malla(geo(sCaja(0.088, 0.022, 0.002, -0.011, 0.058)), p.de('#FFFFFF'), 1), malla(trazo([[0.098, 0.012], [0.09, -0.05]], 0.009), p.de(TINTA), 1.4));
		c.add(k);
		this.medias = c;
		this.zapatos[1].add(c);
		this.descalzo(false);
	}
	private medias: THREE.Group;
	/** sin el zapato derecho */
	descalzo(si: boolean) {
		this.zapatos[1].children[0].visible = !si;
		this.medias.visible = si;
	}
	/** copia suelta del zapato */
	zapatoSuelto() {
		const z = this.zapatos[0].children[0].clone();
		z.position.set(-0.03, -0.045, 0);
		z.visible = true;
		const g = new THREE.Group();
		g.add(z);
		return g;
	}
}

/** Don Chucho: el compañero de celda. Teje una bufanda que ya no cabe en la cárcel */
export class Chucho extends Monito {
	constructor() {
		super({pierna: 0.37, torso: 0.42, hombro: 0.148, cintura: 0.165, panza: 0.02, cabeza: 0.29, brazo: 0.43, anchoBrazo: [0.043, 0.036, 0.029], piel: '#F0BE95', ropa: '#F1F5F8', manga: '#F1F5F8', rayaManga: '#84A4C0', pantalon: '#F1F5F8', rayaPantalon: '#84A4C0', zapato: '#A8683E', suela: '#F3E3C4', colorCejas: '#D5D8E4', bocaY: -0.152, bocaAlto: 0.085});
		const p = this.p;
		for (const [a, b] of [[0.04, 0.095], [0.15, 0.205], [0.26, 0.315]]) this.vestir(this.formaTorso(a, b), '#84A4C0');
		for (const l of [-1, 1]) {
			const o = pieza(p, sElipse(0.056, 0.068), '#F0BE95', -1.5);
			o.position.x = l * 0.296;
			o.position.y = -0.02;
			o.add(malla(trazo(arco([l * -0.004, 0.03], [l * 0.032, 0.0], [l * -0.004, -0.03]), 0.014), p.de('#C98E62'), 1));
			this.cabeza.add(o);
			// pelitos de los lados
			this.pelo.add(pieza(p, sSuave([[l * 0.232, 0.19], [l * 0.3, 0.185], [l * 0.352, 0.115], [l * 0.355, 0.035], [l * 0.318, 0.045], [l * 0.3, -0.02], [l * 0.27, 0.05], [l * 0.262, 0.12]], 40, 0.4), '#F7F8FC', 0, 0.02));
			this.raya(this.pelo, arco([l * 0.27, 0.15], [l * 0.312, 0.14], [l * 0.325, 0.09], 6), 0.011, 1.4, '#B9BDCB');
		}
		// tres pelos parados, brillo y arrugas de la frente
		for (const [x, a, l] of [[-0.035, -0.32, 0.085], [0, 0.04, 0.11], [0.035, 0.42, 0.08]]) this.raya(this.pelo, arco([x, 0.285], [x + a * 0.04, 0.32], [x + a * l, 0.285 + l], 6), 0.016, 0);
		this.cabeza.add(malla(trazo(arco([-0.165, 0.185], [-0.115, 0.235], [-0.045, 0.255], 8), 0.024), p.de('#FFFFFF', 0.6), 1.2));
		this.raya(this.cara, arco([-0.085, 0.178], [0, 0.198], [0.085, 0.178], 8), 0.011, 1.4, '#C98E62');
		this.raya(this.cara, arco([-0.06, 0.212], [0, 0.228], [0.06, 0.212], 8), 0.011, 1.4, '#C98E62');
		// barbota, bigote, nariz
		const barba = sSuave([[-0.292, 0.0], [-0.25, -0.052], [-0.17, -0.092], [0, -0.09], [0.17, -0.092], [0.25, -0.052], [0.292, 0.0], [0.312, -0.13], [0.262, -0.28], [0.185, -0.37], [0.125, -0.47], [0.04, -0.6], [-0.02, -0.49], [-0.115, -0.445], [-0.19, -0.365], [-0.262, -0.28], [-0.312, -0.13]], 110, 0.45);
		this.cara.add(pieza(p, barba, '#F7F8FC', 1.7, 0.026));
		for (const [x, y, h] of [[-0.16, -0.2, 0.09], [-0.07, -0.27, 0.12], [0.03, -0.3, 0.15], [0.12, -0.25, 0.1], [0.205, -0.17, 0.08]]) this.raya(this.cara, arco([x, y], [x + 0.022, y - h * 0.5], [x - 0.006, y - h], 6), 0.012, 2.6, '#B9BDCB');
		const big = sSuave([[0, -0.066], [0.075, -0.052], [0.155, -0.078], [0.222, -0.142], [0.14, -0.136], [0.06, -0.128], [0, -0.108], [-0.06, -0.128], [-0.14, -0.136], [-0.222, -0.142], [-0.155, -0.078], [-0.075, -0.052]], 70);
		this.cara.add(pieza(p, big, '#FFFFFF', 6, 0.016));
		const nar = pieza(p, sElipse(0.06, 0.048), '#F5A98C', 7.6, 0.016);
		nar.position.y = -0.052;
		nar.add(malla(geo(sElipse(0.014, 0.01, -0.018, 0.018)), p.de('#FFFFFF', 0.75), 1));
		this.cara.add(nar);
		// lentecitos redondos
		for (const l of [-1, 1]) {
			const g = new THREE.Group();
			const o = vuelta(0.079, 0.073, 0, 0, 30);
			g.add(malla(geo(sElipse(0.076, 0.07)), p.de('#D8F1FF', 0.3)), malla(trazo(o, 0.029), p.de(TINTA), 0.4), malla(trazo(o, 0.0115), p.de(DORADO), 0.7), malla(trazo(arco([-0.05, 0.026], [-0.034, 0.048], [-0.008, 0.055], 6), 0.011), p.de('#FFFFFF', 0.85), 1));
			g.position.set(l * 0.109, 0.026, 8.6 * CAPA);
			this.cara.add(g);
		}
		this.raya(this.cara, arco([-0.032, 0.03], [0, 0.046], [0.032, 0.03], 6), 0.016, 9.4);
	}
}
/** agujas con la bufanda colgando; el origen es donde se cruzan las agujas */
export function tejido(p: Pinturas, largo = 0.55, ancho = 0.17) {
	const g = new THREE.Group();
	const n = Math.max(3, Math.round(largo / 0.072));
	const onda = (y: number) => 0.012 * Math.sin((y / 0.072) * 1.1);
	const orilla: P2[] = [];
	for (let i = 0; i <= n * 3; i++) orilla.push([ancho / 2 + onda((-largo * i) / (n * 3)), (-largo * i) / (n * 3)]);
	for (let i = n * 3; i >= 0; i--) orilla.push([-ancho / 2 + onda((-largo * i) / (n * 3)), (-largo * i) / (n * 3)]);
	const t = pieza(p, sPuntos(orilla), ARCOIRIS[0], 0, 0.02);
	for (let i = 0; i < n; i++) {
		const y0 = (-largo * i) / n;
		const y1 = (-largo * (i + 1)) / n;
		t.add(malla(geo(sPuntos([[-ancho / 2 + onda(y0), y0], [ancho / 2 + onda(y0), y0], [ancho / 2 + onda(y1), y1], [-ancho / 2 + onda(y1), y1]])), p.de(ARCOIRIS[i % 6]), 0.7));
		// puntadas
		for (let k = -2; k <= 2; k++) t.add(malla(trazo([[k * ancho * 0.19 - 0.007 + onda(y0), y0 - 0.022], [k * ancho * 0.19 + onda(y0), y0 - 0.034], [k * ancho * 0.19 + 0.007 + onda(y0), y0 - 0.022]], 0.006), p.de('#FFFFFF', 0.55), 1));
	}
	for (let k = -3; k <= 3; k++) g.add(linea(p, [[k * ancho * 0.145 + onda(-largo), -largo], [k * ancho * 0.16 + onda(-largo), -largo - 0.045]], 0.011, ARCOIRIS[(n - 1) % 6], -0.6, 0.014));
	g.add(t, agujas(p));
	return g;
}
/** agujas de tejer cruzadas, con bolita roja */
export function agujas(p: Pinturas) {
	const g = new THREE.Group();
	for (const l of [-1, 1]) {
		const a = linea(p, [[-l * 0.075, -0.04], [l * 0.15, 0.125]], 0.015, '#F7E2B0', l > 0 ? 1.6 : 2.4, 0.018);
		a.add(pieza(p, sElipse(0.021, 0.021, l * 0.155, 0.129), '#E8384F', 0.6, 0.011));
		g.add(a);
	}
	return g;
}

/** manojo de llaves gigante */
export function manojo(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const aro = vuelta(0.074, 0.074, 0, -0.074);
	g.add(malla(trazo(aro, 0.036), p.de(TINTA)), malla(trazo(aro, 0.015), p.de('#E6E9F2'), 0.4));
	['#FFC93C', '#D9DDE8', '#F0A15A', '#FFC93C'].forEach((c, i) => {
		const q = new THREE.Group();
		const palo: P2[] = [[0, -0.05], [0, -0.2]];
		const d1: P2[] = [[0, -0.2], [0.036, -0.2]];
		const d2: P2[] = [[0, -0.162], [0.03, -0.162]];
		for (const s of [palo, d1, d2]) q.add(malla(trazo(s, 0.036), p.de(TINTA)));
		q.add(malla(trazo(vuelta(0.03, 0.03, 0, -0.03, 16), 0.04), p.de(TINTA), 0.05));
		for (const s of [palo, d1, d2]) q.add(malla(trazo(s, 0.016), p.de(c), 0.4));
		q.add(malla(trazo(vuelta(0.03, 0.03, 0, -0.03, 16), 0.018), p.de(c), 0.45));
		q.position.set((i - 1.5) * 0.03, -0.128, (0.8 + i * 0.8) * CAPA);
		q.rotation.z = (i - 1.5) * 0.34;
		g.add(q);
	});
	g.scale.set(k, k, 1);
	return g;
}

/** Directora Rejas: la que manda. Aretes de llave, mechón de plata y cero paciencia */
export class Rejas extends Monito {
	constructor() {
		super({pierna: 0.72, torso: 0.5, hombro: 0.16, cintura: 0.112, cabeza: 0.262, cabezaY: 0.288, cuello: 0.05, brazo: 0.6, anchoBrazo: [0.041, 0.034, 0.027], puno: '#FFFFFF', piel: '#CC8F63', ropa: '#B02A50', pantalon: '#2B2338', zapato: '#15131A', colorCejas: '#221A2B', bocaY: -0.155});
		const p = this.p;
		const H = this.m.torso;
		const cuello = pieza(p, sCaja(0.09, 0.15, 0.02), '#CC8F63', 7);
		cuello.position.y = H + 0.01;
		this.tronco.add(cuello);
		// camisa, corbatín, solapas
		this.vestir(sPuntos([[-0.08, H - 0.008], [0.08, H - 0.008], [0.006, 0.27], [-0.006, 0.27]]), '#FFFFFF');
		this.ropa.add(pieza(p, sPuntos([[-0.018, H - 0.03], [0.018, H - 0.03], [0.02, 0.37], [0, 0.325], [-0.02, 0.37]]), '#2B2338', 1, 0.01));
		for (const l of [-1, 1]) {
			this.ropa.add(pieza(p, sPuntos([[l * 0.082, H - 0.004], [l * 0.118, H - 0.03], [l * 0.106, 0.37], [l * 0.078, 0.36], [l * 0.004, 0.255]]), '#8C1D3E', 1.4, 0.012));
			// charreteras
			const ch = pieza(p, sCaja(0.085, 0.032, 0.012), DORADO, 2.4, 0.012);
			ch.position.x = l * 0.128;
			ch.position.y = H - 0.036;
			ch.rotation.z = -l * 0.42;
			for (let k = -2; k <= 2; k++) ch.add(malla(trazo([[k * 0.017, -0.016], [k * 0.017, -0.034]], 0.007), p.de('#C98F1D'), -0.4));
			this.ropa.add(ch);
			for (const y of [0.215, 0.155]) this.raya(this.ropa, [[l * 0.036, y], [l * 0.0365, y]], 0.026, 2, DORADO);
		}
		this.raya(this.ropa, [[0, 0.255], [0, 0.085]], 0.015, 1.2);
		// cinturón y placa
		this.vestir(this.formaTorso(0.03, 0.082), '#2B2338', 1);
		const heb = pieza(p, sCaja(0.058, 0.048, 0.01), DORADO, 2, 0.011);
		heb.position.y = 0.056;
		this.ropa.add(heb);
		const pl = pieza(p, sEstrella(5, 0.04, 0.02), DORADO, 3, 0.011);
		pl.position.x = 0.1;
		pl.position.y = 0.3;
		this.ropa.add(pl);
		// melena recta con mechón de plata
		const PELO = '#2E2140';
		const melena = sSuave([[-0.292, -0.235], [-0.345, 0.03], [-0.285, 0.24], [0, 0.345], [0.285, 0.24], [0.345, 0.03], [0.292, -0.235], [0.16, -0.2], [0, -0.21], [-0.16, -0.2]], 90, 0.4);
		this.peloAtras.add(pieza(p, melena, '#231833', 0, undefined, TINTA, true));
		const frente = sSuave([[-0.298, -0.245], [-0.352, 0.03], [-0.29, 0.235], [-0.1, 0.345], [0.12, 0.34], [0.295, 0.225], [0.352, 0.03], [0.298, -0.245], [0.236, -0.12], [0.246, 0.035], [0.175, 0.13], [0.03, 0.178], [-0.115, 0.232], [-0.196, 0.135], [-0.24, 0.035], [-0.236, -0.12]], 120, 0.42);
		this.pelo.add(pieza(p, frente, PELO, 0));
		const plata = sSuave([[-0.105, 0.24], [-0.06, 0.305], [0.06, 0.312], [0.19, 0.245], [0.262, 0.12], [0.286, -0.03], [0.256, -0.05], [0.232, 0.08], [0.15, 0.175], [0.02, 0.225]], 60, 0.45);
		this.pelo.add(malla(geo(plata), p.de('#DDE0EC'), 1.4));
		this.raya(this.pelo, arco([-0.13, 0.25], [-0.235, 0.2], [-0.285, 0.05], 10), 0.013, 1.4, '#5B4A78');
		this.raya(this.pelo, arco([-0.3, -0.02], [-0.3, -0.1], [-0.275, -0.17], 8), 0.013, 1.4, '#5B4A78');
		// aretes de llave
		for (const l of [-1, 1]) {
			const a = new THREE.Group();
			const palo: P2[] = [[0, -0.028], [0, -0.086]];
			const d: P2[] = [[0, -0.084], [l * 0.018, -0.084]];
			a.add(malla(trazo(vuelta(0.02, 0.02, 0, -0.012, 14), 0.03), p.de(TINTA)), malla(trazo(palo, 0.028), p.de(TINTA)), malla(trazo(d, 0.028), p.de(TINTA)), malla(trazo(vuelta(0.02, 0.02, 0, -0.012, 14), 0.012), p.de(DORADO), 0.4), malla(trazo(palo, 0.012), p.de(DORADO), 0.4), malla(trazo(d, 0.012), p.de(DORADO), 0.4));
			a.position.set(l * 0.268, -0.165, 3 * CAPA);
			this.pelo.add(a);
			this.raya(this.cara, [[l * 0.135, 0.046], [l * 0.176, 0.072]], 0.014, 4);
			this.raya(this.cara, [[l * 0.14, 0.024], [l * 0.184, 0.036]], 0.014, 4);
			// sombra de ojos
			this.cara.add(malla(geo(sSuave([[l * 0.06, 0.05], [l * 0.108, 0.082], [l * 0.165, 0.06], [l * 0.15, 0.03], [l * 0.07, 0.03]], 24)), p.de('#8E63DB', 0.4), 1.6));
		}
		this.raya(this.cara, [[0.112, -0.142], [0.1125, -0.142]], 0.016, 4);
		this.cara.add(malla(trazo(arco([-0.018, -0.052], [0, -0.076], [0.018, -0.052]), 0.013), p.de('#9A6440'), 4));
	}
}

/** pantallita que dibuja el latido; se agarra del mango (el origen) */
export function aparato(p: Pinturas) {
	const g = new THREE.Group();
	const c = new THREE.Group();
	g.add(linea(p, [[0, -0.05], [0, 0.08]], 0.036, '#3E63D8', -0.6, 0.026));
	c.add(linea(p, [[0.075, 0.09], [0.1, 0.2]], 0.014, '#D9DDE8', -0.5), pieza(p, sElipse(0.02, 0.02, 0.102, 0.205), '#FF5D6E', 0, 0.012));
	c.add(pieza(p, sCaja(0.29, 0.215, 0.036), '#FFC93C', 0, 0.022), pieza(p, sCaja(0.226, 0.13, 0.016, 0, 0.022), '#10321F', 1, 0.012));
	c.add(malla(trazo([[-0.098, 0.012], [-0.056, 0.012], [-0.042, 0.032], [-0.028, 0.012], [-0.014, 0.012], [0.0, 0.068], [0.016, -0.03], [0.028, 0.012], [0.098, 0.012]], 0.0115), p.de('#7CF29B'), 2.4));
	const k = malla(geo(sCorazon(0.024)), p.de('#FF5D8F'), 2.8);
	k.position.x = 0.074;
	k.position.y = 0.054;
	c.add(k);
	for (const [x, q] of [[-0.075, '#FF5D6E'], [-0.025, '#4CC38A'], [0.025, '#4F9DF0'], [0.075, '#FFFFFF']] as [number, string][]) c.add(pieza(p, sElipse(0.0135, 0.0135, x, -0.073), q, 1, 0.009));
	c.position.set(0, 0.165, CAPA);
	g.add(c);
	return g;
}
/** ventosa que se pega al camión para sentir los latidos */
export function ventosa(p: Pinturas) {
	const g = new THREE.Group();
	g.add(pieza(p, sCaja(0.05, 0.055, 0.012, 0, 0.02), '#D9DDE8', 0, 0.016), pieza(p, sSuave([[-0.075, 0.105], [-0.045, 0.05], [0.045, 0.05], [0.075, 0.105], [0, 0.118]], 30, 0.35), '#FF5D8F', 0.8, 0.016), malla(trazo(arco([-0.045, 0.094], [0, 0.104], [0.045, 0.094], 6), 0.01), p.de('#FFFFFF', 0.7), 2));
	return g;
}

/** Inge Latido: con su aparato oye el corazón de quien va escondido */
export class Latido extends Monito {
	constructor() {
		super({pierna: 0.47, torso: 0.41, hombro: 0.14, cintura: 0.146, cabeza: 0.29, brazo: 0.47, anchoBrazo: [0.041, 0.034, 0.027], mangaHasta: 0.38, piel: '#F8CBA2', ropa: '#FFF3DA', pantalon: '#169CA6', zapato: '#FF8A3C', suela: '#FFFFFF', anchoPierna: [0.046, 0.038, 0.034], colorCejas: '#B5401E'});
		const p = this.p;
		const H = this.m.torso;
		const TELA = '#169CA6';
		for (const y of [0.33, 0.27, 0.21]) this.vestir(this.formaTorso(y, y + 0.026), '#FF8A3C', 0, 1);
		this.vestir(this.formaTorso(0.0, 0.15), TELA, 0.6);
		for (const l of [-1, 1]) this.ropa.add(linea(p, [[l * 0.078, 0.27], [l * 0.1, H - 0.02]], 0.034, TELA, 1.2, 0.024));
		this.ropa.add(pieza(p, sPuntos([[-0.112, 0.1], [0.112, 0.1], [0.095, 0.292], [-0.095, 0.292]]), TELA, 2, 0.013));
		this.ropa.add(malla(geo(sPuntos([[-0.125, 0.085], [0.125, 0.085], [0.116, 0.14], [-0.116, 0.14]])), p.de(TELA), 2.8));
		for (const l of [-1, 1]) this.raya(this.ropa, [[l * 0.076, 0.268], [l * 0.0765, 0.268]], 0.03, 3.2, DORADO);
		this.ropa.add(pieza(p, sCorazon(0.046, 0, 0.19), '#FF5D8F', 3, 0.012));
		this.raya(this.ropa, [[0, 0.075], [0, 0.0]], 0.012, 1.2, '#0E6E76');
		// melena de rizos
		const R = '#F2672E';
		const bs: [number, number, number][] = [[0, 0.02, 0.3]];
		for (let i = 0; i < 13; i++) {
			const a = -0.62 + (i / 12) * (Math.PI + 1.24);
			bs.push([Math.cos(a) * 0.325, 0.045 + Math.sin(a) * 0.325, 0.092 + 0.012 * Math.sin(i * 2.4)]);
		}
		this.peloAtras.add(nube(p, bs, R, 0));
		for (const [x, y, r] of [[-0.31, 0.14, 0.05], [-0.18, 0.33, 0.05], [0.06, 0.39, 0.05], [0.27, 0.25, 0.05], [0.36, 0.0, 0.045], [-0.37, -0.08, 0.04]]) this.peloAtras.add(malla(trazo(arco([x - r, y], [x, y + r * 1.3], [x + r, y - r * 0.2], 8), 0.013), p.de('#B5401E'), 1));
		this.pelo.add(nube(p, [[-0.215, 0.17, 0.07], [-0.125, 0.225, 0.078], [-0.01, 0.245, 0.08], [0.108, 0.225, 0.078], [0.205, 0.165, 0.07], [-0.262, 0.09, 0.05], [0.256, 0.085, 0.05]], R, 0, 0.022));
		for (const [x, y] of [[-0.13, 0.215], [0, 0.238], [0.12, 0.215]]) this.raya(this.pelo, arco([x - 0.034, y], [x, y + 0.045], [x + 0.034, y - 0.008], 8), 0.012, 1.4, '#B5401E');
		// audífonos
		const ban = Array.from({length: 25}, (_, i): P2 => {
			const a = Math.PI * 0.03 + (i / 24) * Math.PI * 0.94;
			return [Math.cos(a) * 0.335, 0.02 + Math.sin(a) * 0.38];
		});
		this.pelo.add(malla(trazo(ban, 0.066), p.de(TINTA), 2.4), malla(trazo(ban, 0.028), p.de('#3E63D8'), 2.8));
		for (const l of [-1, 1]) {
			const o = pieza(p, sCaja(0.1, 0.17, 0.042), '#3E63D8', 3.4, 0.02);
			o.add(malla(geo(sCorazon(0.024)), p.de('#FFFFFF'), 1));
			o.position.x = l * 0.33;
			o.position.y = -0.01;
			this.pelo.add(o);
			for (const [x, y] of [[0.16, -0.048], [0.196, -0.06], [0.178, -0.03]] as P2[]) this.raya(this.cara, [[l * x, y], [l * x + 0.0005, y]], 0.0135, 2, '#D9793F');
		}
	}
}

/** el doble de Memo: palo de trapeador, almohada con cara pintada y gorro barato */
export class Doble {
	p = new Pinturas();
	g = new THREE.Group();
	cabeza = new THREE.Group();
	private cuerpo = new THREE.Group();
	sombra: THREE.Mesh;
	constructor() {
		const p = this.p;
		const c = this.cuerpo;
		// cubeta, palo y travesaño
		c.add(linea(p, [[0, 0.12], [0, 1.02]], 0.03, '#D9A15E', 0, 0.026));
		const cub = pieza(p, sPuntos([[-0.13, 0.0], [0.13, 0.0], [0.165, 0.235], [-0.165, 0.235]]), '#5AA9E6', 3, 0.024, TINTA, true);
		cub.add(malla(geo(sPuntos([[0.05, 0.0], [0.13, 0.0], [0.165, 0.235], [0.075, 0.235]])), p.de('#2F7FC2'), 0.8), pieza(p, sCaja(0.36, 0.038, 0.018, 0, 0.236), '#8CCBF5', 1.2, 0.016));
		c.add(cub);
		// guantes rellenos en las puntas
		c.add(linea(p, [[-0.36, 0.79], [0.36, 0.87]], 0.026, '#D9A15E', 0.6, 0.026));
		for (const l of [-1, 1]) {
			const q = pieza(p, sSuave([[-0.045, 0.055], [0.045, 0.055], [0.06, -0.02], [0.04, -0.085], [0.0, -0.095], [-0.04, -0.085], [-0.06, -0.02]], 30, 0.45), '#A78BD8', 1.2, 0.02);
			q.position.x = l * 0.375;
			q.position.y = 0.83 + l * 0.04 - 0.02;
			q.rotation.z = l * 0.16;
			for (const x of [-0.02, 0.02]) q.add(malla(trazo([[x, -0.045], [x, -0.085]], 0.01), p.de(TINTA), 1));
			c.add(q);
			// mangas aguadas
			const m = pieza(p, sPuntos([[l * 0.1, 0.92], [l * 0.13, 0.76], [l * 0.31, 0.775 + l * 0.035], [l * 0.325, 0.88 + l * 0.035]]), '#FFF8EA', 2, 0.022);
			m.add(malla(geo(sPuntos([[l * 0.178, 0.908 + l * 0.012], [l * 0.19, 0.764 + l * 0.012], [l * 0.228, 0.768 + l * 0.018], [l * 0.22, 0.9 + l * 0.018]])), p.de('#2A2633'), 0.8));
			c.add(m);
		}
		// camisa a rayas colgada
		const medio = (y: number) => 0.15 + 0.045 * ((0.95 - y) / 0.5);
		const banda = (a: number, b: number) => sPuntos([[-medio(b), b], [medio(b), b], [medio(a), a], [-medio(a), a]]);
		const cam = pieza(p, sPuntos([[-0.1, 0.965], [0.1, 0.965], [0.152, 0.93], [medio(0.45), 0.45], [0.12, 0.425], [0.07, 0.452], [0.0, 0.42], [-0.08, 0.455], [-0.14, 0.43], [-medio(0.45), 0.45], [-0.152, 0.93]]), '#FFF8EA', 3, 0.024, TINTA, true);
		for (const [a, b] of [[0.5, 0.565], [0.63, 0.695], [0.76, 0.825]]) cam.add(malla(geo(banda(a, b)), p.de('#2A2633'), 0.8));
		cam.add(malla(trazo([[-0.055, 0.96], [0, 0.915], [0.055, 0.96]], 0.016), p.de(TINTA), 1));
		c.add(cam);
		const n = pieza(p, sCaja(0.13, 0.066, 0.008), '#FF8A3C', 5, 0.012);
		n.position.x = 0.01;
		n.position.y = 0.73;
		n.rotation.z = 0.12;
		for (const [x, y, r] of [[-0.037, 0.003, 1.05], [0.002, -0.004, 0.8], [0.037, 0.002, 1.2]]) n.add(malla(trazo(vuelta(0.0115 * r, 0.0165 * r, x, y, 12), 0.0095), p.de(TINTA), 1));
		c.add(n);
		// cabeza de almohada
		const k = this.cabeza;
		const alm = sSuave([[-0.3, 0.27], [-0.15, 0.225], [0, 0.232], [0.15, 0.225], [0.3, 0.27], [0.268, 0.13], [0.262, 0], [0.268, -0.13], [0.3, -0.27], [0.15, -0.225], [0, -0.232], [-0.15, -0.225], [-0.3, -0.27], [-0.268, -0.13], [-0.262, 0], [-0.268, 0.13]], 120, 0.5);
		k.add(pieza(p, alm, '#FFF3DA', 0, 0.026, TINTA, true));
		for (const x of [-0.17, 0, 0.17]) k.add(malla(trazo([[x, -0.215], [x, 0.215]], 0.022), p.de('#BFDDF2', 0.75), 0.9));
		for (const l of [-1, 1]) for (const j of [-1, 1]) k.add(malla(trazo([[l * 0.225, j * 0.175], [l * 0.262, j * 0.215]], 0.012), p.de('#C9A98A'), 1.2));
		// cara pintada con marcador: antifaz chueco, un botón, una equis y sonrisa
		k.add(malla(geo(sSuave([[-0.222, 0.075], [0, 0.098], [0.222, 0.06], [0.215, -0.045], [0, -0.03], [-0.215, -0.04]], 44, 0.35)), p.de('#2A2633'), 1.4));
		for (const [x, y, r, q] of [[-0.098, 0.026, 0.055, '#FFFFFF'], [0.1, 0.016, 0.043, '#FFC93C']] as [number, number, number, string][]) {
			const bot = pieza(p, sElipse(r, r, x, y), q, 2, 0.013);
			for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) bot.add(malla(geo(sElipse(0.0085, 0.0085, x + a * r * 0.32, y + b * r * 0.32)), p.de(TINTA), 1));
			k.add(bot);
		}
		// chapitas de crayón y sonrisa chueca
		for (const l of [-1, 1]) k.add(malla(trazo([[l * 0.17 - 0.03, -0.085], [l * 0.17 - 0.012, -0.06], [l * 0.17 - 0.008, -0.1], [l * 0.17 + 0.012, -0.068], [l * 0.17 + 0.016, -0.102], [l * 0.17 + 0.032, -0.076]], 0.013), p.de('#FF7A8C'), 2));
		k.add(pieza(p, sSuave([[0.03, -0.142], [0.072, -0.134], [0.078, -0.172], [0.052, -0.19], [0.028, -0.172]], 24), '#FF7A8C', 1.8, 0.012));
		k.add(malla(trazo(arco([-0.1, -0.098], [0.0, -0.176], [0.112, -0.092], 14), 0.022), p.de(TINTA), 3));
		// pelo de trapeador
		const mechas: P2[][] = [];
		for (let i = 0; i < 9; i++) {
			const x = -0.2 + i * 0.05;
			mechas.push(arco([x * 0.5, 0.27], [x * 1.05, 0.25], [x * 1.12, 0.125 - 0.03 * ((i * 7) % 3)], 7));
		}
		for (const m of mechas) k.add(malla(trazo(m, 0.058), p.de(TINTA), 2.6));
		mechas.forEach((m, i) => k.add(malla(trazo(m, 0.032), p.de(i % 2 ? '#E7EBF3' : '#CDD5E4'), 3)));
		// gorro barato, de lado
		const go = new THREE.Group();
		go.add(pieza(p, sElipse(0.055, 0.055, 0.0, 0.245), '#FFE48A', 0, 0.02), pieza(p, sSuave([[-0.235, 0.0], [-0.22, 0.12], [-0.12, 0.205], [0, 0.225], [0.12, 0.205], [0.22, 0.12], [0.235, 0.0], [0, 0.02]], 50), '#A78BD8', 1, 0.024), pieza(p, sCaja(0.5, 0.075, 0.034, 0, 0.0), '#C4AEEA', 2.2, 0.022));
		go.position.set(-0.03, 0.262, 4.4 * CAPA);
		go.rotation.z = 0.13;
		k.add(go);
		k.position.set(0, 1.2, 6 * CAPA);
		c.add(k);
		c.position.y = PISA;
		this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#120A18', transparent: true, opacity: 0.5, depthWrite: false}));
		this.sombra.rotation.x = -Math.PI / 2;
		this.sombra.position.y = MANCHA;
		this.sombra.scale.set(0.75, 0.45, 1);
		this.g.add(c, this.sombra);
	}
	poner(q: {x?: number; y?: number; z?: number; escala?: number; giro?: number; cabeza?: number; tono?: THREE.Color; visible?: boolean}, cam: THREE.Vector3) {
		this.g.visible = q.visible ?? true;
		this.g.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0);
		this.g.rotation.y = Math.atan2(cam.x - (q.x ?? 0), cam.z - (q.z ?? 0));
		this.g.scale.setScalar(q.escala ?? 1);
		this.cuerpo.rotation.z = -(q.giro ?? 0);
		this.cabeza.rotation.z = -(q.cabeza ?? 0);
		this.p.tono(q.tono ?? new THREE.Color(1, 1, 1));
	}
}

export type PosturaGanso = {
	x?: number;
	y?: number;
	z?: number;
	escala?: number;
	/** hacia dónde mira */
	mira?: number;
	/** cuánto estira el cuello hacia adelante y hacia arriba (metros) */
	estira?: P2;
	/** pico abierto, 0 a 1 */
	pico?: number;
	/** alas levantadas, 0 a 1 */
	alas?: number;
	/** ciclo de caminar */
	paso?: number;
	/** ceja: 1 bravo, 0 tranquilo */
	bravo?: number;
	/** inclina la cabeza y el cuerpo (radianes) */
	cabeza?: number;
	cuerpo?: number;
	feliz?: boolean;
	tono?: THREE.Color;
	visible?: boolean;
};
/** Sargento Graznido: el ganso guardia, con su gorra y sus galones */
export class Ganso {
	p = new Pinturas();
	g = new THREE.Group();
	private voltea = new THREE.Group();
	private cuerpo = new THREE.Group();
	cabeza = new THREE.Group();
	/** lo que lleva en el pico */
	enPico = new THREE.Group();
	private cuello: Palito;
	private patas: Palito[] = [];
	private pies: THREE.Group[] = [];
	private ala: THREE.Group;
	private alaAtras: THREE.Group;
	private abajo: THREE.Group;
	private ceja: THREE.Mesh;
	private ojo = new THREE.Group();
	private ojoFeliz: THREE.Mesh;
	sombra: THREE.Mesh;
	/** sargento: gorra y galones; sin eso es de la tropa */
	constructor(sargento = true) {
		const p = this.p;
		const PLUMA = '#FFFFFF';
		const GRIS = '#C9D2E3';
		const PICO = '#FF9A2E';
		const ala = () => sSuave([[0.085, 0.05], [-0.03, 0.085], [-0.2, 0.06], [-0.37, 0.05], [-0.31, 0.005], [-0.345, -0.03], [-0.26, -0.045], [-0.272, -0.085], [-0.175, -0.085], [-0.165, -0.12], [-0.03, -0.112], [0.075, -0.05]], 90, 0.42);
		// ala de atrás, patas, cuerpo
		this.alaAtras = new THREE.Group();
		this.alaAtras.add(pieza(p, ala(), GRIS, 0));
		this.alaAtras.position.set(0.12, 0.075, -4 * CAPA);
		this.cuerpo.add(this.alaAtras);
		for (let i = 0; i < 2; i++) {
			const q = new Palito(p.de(TINTA), p.de(i ? PICO : '#E07F1C'), 0.036, 0.02);
			q.g.position.z = (i ? 5 : -2) * CAPA;
			const f = pieza(p, sPuntos([[-0.045, 0.0], [0.12, 0.0], [0.135, 0.012], [0.08, 0.026], [0.018, 0.052], [-0.018, 0.05]]), i ? PICO : '#E07F1C', 0, 0.018, TINTA, true);
			f.add(malla(trazo([[0.028, 0.03], [0.07, 0.006]], 0.008), p.de(TINTA, 0.6), 1));
			f.position.z = (i ? 6 : -1.4) * CAPA;
			this.patas.push(q);
			this.pies.push(f);
			this.voltea.add(q.g, f);
		}
		const lomo = sSuave([[-0.455, 0.185], [-0.335, 0.118], [-0.17, 0.122], [0.0, 0.15], [0.17, 0.155], [0.275, 0.075], [0.288, -0.045], [0.2, -0.155], [0.03, -0.195], [-0.15, -0.175], [-0.295, -0.075], [-0.4, 0.05]], 100, 0.45);
		this.cuerpo.add(pieza(p, lomo, PLUMA, 0, undefined, TINTA, true));
		this.cuerpo.add(malla(geo(sSuave([[-0.29, -0.07], [-0.15, -0.172], [0.03, -0.192], [0.195, -0.153], [0.28, -0.05], [0.16, -0.1], [0.0, -0.13], [-0.16, -0.108]], 60)), p.de(GRIS, 0.9), 1.2));
		// cuello y su cuello de uniforme
		this.cuello = new Palito(p.de(TINTA), p.de(PLUMA), 0.112);
		this.cuello.g.position.z = 1.6 * CAPA;
		this.cuerpo.add(this.cuello.g);
		// junta del cuello con el pecho, sin línea en medio
		this.cuerpo.add(malla(geo(sSuave([[0.07, 0.12], [0.15, 0.15], [0.205, 0.138], [0.248, 0.104], [0.272, 0.06], [0.274, -0.03], [0.14, -0.08], [0.02, 0.02]], 60)), p.de(PLUMA), 3));
		if (sargento) {
			const pl = pieza(p, sEstrella(6, 0.05, 0.032), DORADO, 4, 0.013);
			pl.position.x = 0.205;
			pl.position.y = 0.005;
			this.cuerpo.add(pl);
		}
		// ala de adelante con galones
		this.ala = new THREE.Group();
		this.ala.add(pieza(p, ala(), PLUMA, 0, 0.022));
		for (const [a, b] of [[[-0.17, -0.02], [-0.25, -0.038]], [[-0.12, -0.062], [-0.2, -0.078]], [[-0.2, 0.022], [-0.29, 0.012]]] as [P2, P2][]) this.ala.add(malla(trazo([a, b], 0.013), p.de(GRIS), 1));
		if (sargento) for (let i = 0; i < 3; i++) this.ala.add(linea(p, [[-0.082 + i * 0.044, 0.046], [-0.048 + i * 0.044, 0.004], [-0.082 + i * 0.044, -0.038]], 0.014, DORADO, 1.2 + i * 0.5, 0.013));
		this.ala.position.set(0.1, 0.04, 8 * CAPA);
		this.cuerpo.add(this.ala);
		// cabeza
		const c = this.cabeza;
		this.abajo = new THREE.Group();
		this.abajo.add(pieza(p, sSuave([[0.0, 0.01], [0.09, 0.012], [0.172, -0.004], [0.13, -0.034], [0.03, -0.038]], 30), '#E07F1C', 0, 0.018));
		this.abajo.position.set(0.05, -0.024, 0.4 * CAPA);
		c.add(this.abajo);
		c.add(pieza(p, sElipse(0.112, 0.1), PLUMA, 1.6, 0.024, TINTA, true));
		// disimula la línea donde el cuello entra en la cabeza
		c.add(malla(geo(sElipse(0.05, 0.05, -0.018, -0.07)), p.de(PLUMA), 2.6));
		c.add(pieza(p, sSuave([[0.052, 0.058], [0.12, 0.05], [0.215, 0.008], [0.235, -0.014], [0.17, -0.022], [0.058, -0.028], [0.04, 0.012]], 50, 0.4), PICO, 3.2, 0.02));
		c.add(malla(trazo([[0.142, 0.022], [0.158, 0.016]], 0.011), p.de(TINTA), 4.4));
		this.ojo.add(malla(geo(sElipse(0.023, 0.032)), p.de(TINTA)), malla(geo(sElipse(0.0088, 0.0115, 0.007, 0.012)), p.de('#FFFFFF'), 0.4));
		this.ojo.position.set(0.004, 0.016, 4.4 * CAPA);
		this.ojoFeliz = malla(trazo(arco([-0.034, 0.002], [0.002, 0.048], [0.038, 0.002]), 0.019), p.de(TINTA), 4.4);
		this.ceja = malla(trazo([[-0.036, 0], [0.034, 0]], 0.021), p.de(TINTA), 5);
		c.add(this.ojo, this.ojoFeliz, this.ceja);
		c.add(malla(geo(sElipse(0.022, 0.015, -0.044, -0.03)), p.de('#F0605A', 0.35), 4));
		if (sargento) {
			const g = new THREE.Group();
			g.add(pieza(p, sSuave([[-0.115, 0.03], [-0.165, 0.1], [-0.115, 0.158], [0.01, 0.178], [0.135, 0.15], [0.155, 0.095], [0.108, 0.03], [0, 0.044]], 60, 0.42), '#2F3A63', 0, 0.022));
			g.add(pieza(p, sPuntos([[-0.118, 0.008], [0.0, 0.026], [0.112, 0.008], [0.116, 0.052], [0, 0.072], [-0.122, 0.052]]), '#1E2646', 1.2, 0.018));
			g.add(pieza(p, sSuave([[0.0, 0.016], [0.1, 0.014], [0.19, -0.012], [0.12, -0.014], [0.01, -0.004]], 30, 0.4), '#15131A', 2.4, 0.016));
			const e = pieza(p, sEstrella(6, 0.034, 0.021), DORADO, 2.6, 0.011);
			e.position.x = 0.03;
			e.position.y = 0.105;
			g.add(e);
			g.position.set(-0.02, 0.086, 6 * CAPA);
			g.rotation.z = 0.14;
			c.add(g);
		}
		this.enPico.position.set(0.175, -0.012, 5.6 * CAPA);
		c.add(this.enPico);
		this.cuerpo.add(c);
		this.voltea.add(this.cuerpo);
		this.voltea.position.y = PISA;
		this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#120A18', transparent: true, opacity: 0.5, depthWrite: false}));
		this.sombra.rotation.x = -Math.PI / 2;
		this.sombra.position.y = MANCHA;
		this.sombra.renderOrder = 1;
		this.sombra.scale.set(0.95, 0.5, 1);
		this.g.add(this.voltea, this.sombra);
		this.poner({}, new THREE.Vector3(0, 1, 9));
	}
	poner(q: PosturaGanso, cam: THREE.Vector3) {
		this.g.visible = q.visible ?? true;
		if (!this.g.visible) return;
		const x = q.x ?? 0;
		const y = q.y ?? 0;
		const z = q.z ?? 0;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(q.escala ?? 1);
		this.voltea.scale.x = q.mira ?? 1;
		const paso = q.paso;
		const rebota = paso === undefined ? 0 : 0.028 * Math.abs(Math.sin(paso * Math.PI * 2));
		const mece = paso === undefined ? 0 : 0.07 * Math.sin(paso * Math.PI * 2);
		const cy = 0.375 + rebota;
		this.cuerpo.position.set(0, cy, 0);
		const inc = (q.cuerpo ?? 0) + mece;
		this.cuerpo.rotation.z = inc;
		// cuello: sale del pecho, se curva hacia atrás y lleva la cabeza
		const e = q.estira ?? [0, 0];
		const h: P2 = [0.255 + e[0], 0.46 + e[1]];
		this.cuello.poner([0.165, 0.05], [0.12 + e[0] * 0.35, 0.29 + e[1] * 0.4], [h[0] - 0.02, h[1] - 0.05], 0.86);
		this.cabeza.position.set(h[0], h[1], 3 * CAPA);
		this.cabeza.rotation.z = (q.cabeza ?? 0) - inc * 0.6;
		// lo del pico no sale al revés aunque el ganso voltee
		this.enPico.scale.x = Math.sign(q.mira ?? 1) || 1;
		const pico = q.pico ?? 0;
		this.abajo.rotation.z = -0.62 * pico;
		const a = q.alas ?? 0;
		this.ala.rotation.z = -1.95 * a;
		this.alaAtras.rotation.z = -1.55 * a;
		this.alaAtras.visible = a > 0.03;
		const bravo = q.bravo ?? 0;
		this.ceja.visible = !q.feliz;
		this.ceja.position.set(0.004, 0.068 - 0.013 * bravo, 5 * CAPA);
		this.ceja.rotation.z = -0.5 * bravo + 0.12;
		this.ojo.visible = !q.feliz;
		this.ojoFeliz.visible = !!q.feliz;
		// patas
		for (let i = 0; i < 2; i++) {
			const w = paso === undefined ? 0 : paso * Math.PI * 2 + (i ? Math.PI : 0);
			const fx = (i ? 0.045 : -0.045) + (paso === undefined ? 0 : 0.105 * Math.sin(w));
			const fy = paso === undefined ? 0 : 0.075 * Math.max(0, Math.cos(w));
			this.patas[i].doblar([i ? 0.03 : -0.03, cy - 0.14], [fx - 0.008, fy + 0.05], 0.22, i ? -1 : -1);
			this.pies[i].position.x = fx;
			this.pies[i].position.y = fy;
			this.pies[i].rotation.z = paso === undefined ? 0 : -0.5 * Math.max(0, -Math.sin(w)) * Math.max(0, Math.cos(w));
		}
		this.sombra.position.y = MANCHA - y / (q.escala ?? 1);
		this.p.tono(q.tono ?? new THREE.Color(1, 1, 1));
	}
}
