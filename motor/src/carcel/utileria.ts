import * as THREE from 'three';
import {bas, Copias, estrella, TAU, type V3} from '../coco/base';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../banco/figuras';
import {letra, letrero, redondo} from '../banco/lobby';
import {malla, pieza, Pinturas} from '../banco/monito';
import {azar, clamp, lerp} from '../util';
import {ARCOIRIS, sCorazon} from './elenco';

/* Cosas sueltas del escape: carteles, hueso, corazón con resorte, flotador de pato, lentes, papel de salida. */

const DORADO = '#FFC93C';
const doble = (p: Pinturas, ps: P2[], w: number, color: string, z = 0, borde = 0.024) => {
	const g = new THREE.Group();
	g.add(malla(trazo(ps, w + borde), p.de(TINTA)), malla(trazo(ps, w), p.de(color), 0.4));
	g.position.z = z * CAPA;
	return g;
};

/** tabla con palo; el origen es donde se agarra */
function cartel(w: number, h: number, sube: number, dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
	const g = new THREE.Group();
	const p = new Pinturas();
	g.add(doble(p, [[0, -0.16], [0, sube]], 0.026, '#D9A15E'));
	const m = letrero(w, h, dibuja, 440);
	(m.material as THREE.MeshBasicMaterial).fog = false;
	m.position.set(0, sube + h * 0.38, 1.4 * CAPA);
	g.add(m);
	return g;
}
const marco = (c: CanvasRenderingContext2D, W: number, H: number, color: string) => {
	redondo(c, 5, 5, W - 10, H - 10, 38);
	c.fillStyle = TINTA;
	c.fill();
	redondo(c, 20, 20, W - 40, H - 40, 26);
	c.fillStyle = color;
	c.fill();
};
export const cartelCarcel = () =>
	cartel(0.66, 0.44, 0.26, (c, W, H) => {
		marco(c, W, H, '#2F57B8');
		letra(c, 'CÁRCEL', W / 2, H * 0.25, H * 0.22, '#FFE9B0');
		letra(c, '+1', W / 2, H * 0.62, H * 0.58, '#FFFFFF');
	});
/** el letrero del ganso: suscríbete o te pico */
export const cartelPico = () =>
	cartel(0.98, 0.56, 0.24, (c, W, H) => {
		marco(c, W, H, '#FFF6E2');
		redondo(c, W * 0.07, H * 0.13, W * 0.86, H * 0.36, 22);
		c.fillStyle = '#E0263C';
		c.fill();
		letra(c, 'SUSCRÍBETE', W / 2, H * 0.325, H * 0.245, '#FFFFFF');
		letra(c, 'O TE PICO', W / 2, H * 0.69, H * 0.3, TINTA);
	});

export function hueso(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const cs: P2[] = [[-0.125, 0.036], [-0.125, -0.036], [0.125, 0.036], [0.125, -0.036]];
	for (const [e, color, z] of [[0.018, TINTA, 0], [0, '#FFF6E2', 0.5]] as [number, string, number][]) {
		for (const [x, y] of cs) g.add(malla(geo(sElipse(0.046 + e, 0.043 + e, x, y)), p.de(color), z));
		g.add(malla(trazo([[-0.11, 0], [0.11, 0]], 0.052 + e * 2), p.de(color), z));
	}
	g.add(malla(trazo([[-0.07, 0.012], [0.05, 0.012]], 0.01), p.de('#FFFFFF'), 1));
	g.scale.set(k, k, 1);
	return g;
}

/** rayitas verdes de mal olor y dos moscas */
export class Peste {
	g = new THREE.Group();
	private l: THREE.Group[] = [];
	private m: THREE.Mesh[] = [];
	constructor(p: Pinturas) {
		for (let i = 0; i < 4; i++) {
			const ps = Array.from({length: 13}, (_, k): P2 => [0.035 * Math.sin((k / 12) * TAU * 1.1), (k / 12) * 0.3]);
			const q = doble(p, ps, 0.026, '#9BD93A', i, 0.022);
			this.l.push(q);
			this.g.add(q);
		}
		for (let i = 0; i < 2; i++) {
			const q = malla(geo(sElipse(0.016, 0.013)), p.de(TINTA), 6);
			this.m.push(q);
			this.g.add(q);
		}
	}
	/** k: qué tan apestoso */
	poner(t: number, k: number) {
		this.g.visible = k > 0.01;
		this.l.forEach((q, i) => {
			const u = (t * 0.75 + i * 0.27) % 1;
			q.position.x = [-0.56, -0.4, 0.4, 0.57][i] + 0.02 * Math.sin(t * 5 + i);
			q.position.y = lerp(0, 0.3, u) + (i === 1 || i === 2 ? 0.16 : 0);
			const s = k * Math.sin(Math.PI * u) ** 0.5;
			q.scale.set((i % 2 ? 1 : -1) * s, s, 1);
		});
		this.m.forEach((q, i) => {
			const a = t * (7 + i * 2) + i * 3;
			q.position.x = 0.34 * Math.sin(a);
			q.position.y = 0.1 + 0.12 * Math.sin(a * 1.7 + i);
			q.scale.setScalar(k);
		});
	}
}

/** el corazón de Memo, que se sale del pecho con todo y resorte */
export class Corazon {
	p = new Pinturas();
	g = new THREE.Group();
	private bola = new THREE.Group();
	private resorte = new THREE.Group();
	private abierta: THREE.Group;
	private callada: THREE.Mesh;
	constructor() {
		const p = this.p;
		const ps = Array.from({length: 61}, (_, i): P2 => [0.062 * Math.sin((i / 60) * TAU * 5), i / 60]);
		this.resorte.add(malla(trazo(ps, 0.052), p.de(TINTA)), malla(trazo(ps, 0.024), p.de('#D9DDE8'), 0.4));
		const b = this.bola;
		b.add(pieza(p, sCorazon(0.2), '#FF3F5E', 1, 0.028), malla(geo(sSuave([[-0.13, 0.12], [-0.085, 0.155], [-0.04, 0.13], [-0.075, 0.1], [-0.12, 0.06], [-0.15, 0.08]], 24)), p.de('#FFFFFF', 0.75), 2.2));
		for (const l of [-1, 1]) {
			const o = new THREE.Group();
			o.add(malla(geo(sElipse(0.023, 0.034)), p.de(TINTA)), malla(geo(sElipse(0.009, 0.012, 0.006, 0.013)), p.de('#FFFFFF'), 0.4));
			o.position.set(l * 0.062, 0.03, 2.6 * CAPA);
			b.add(o, malla(geo(sElipse(0.026, 0.017, l * 0.115, -0.012)), p.de('#FFB3C4', 0.9), 2.4));
		}
		this.abierta = new THREE.Group();
		this.abierta.add(malla(geo(sSuave([[-0.042, -0.012], [0, -0.008], [0.042, -0.012], [0.03, -0.062], [0, -0.075], [-0.03, -0.062]], 24)), p.de('#7A1F2B')), malla(geo(sElipse(0.022, 0.013, 0, -0.058)), p.de('#FF9DB0'), 0.4));
		this.abierta.position.z = 2.6 * CAPA;
		this.callada = malla(trazo(arco([-0.026, -0.032], [0, -0.022], [0.026, -0.032]), 0.013), p.de(TINTA), 2.6);
		b.add(this.abierta, this.callada);
		this.g.add(this.resorte, b);
	}
	/** de dónde sale, a dónde llega, tamaño, cuánto late (0 a 1) y si ya se calló */
	poner(a: V3, b: P2, k: number, late: number, callado = false) {
		this.g.visible = k > 0.01;
		this.g.position.set(...a);
		const d = Math.hypot(b[0], b[1]);
		this.resorte.visible = d > 0.05;
		this.resorte.scale.set(1, Math.max(0.01, d), 1);
		this.resorte.rotation.z = -Math.atan2(b[0], b[1]);
		this.bola.position.set(b[0], b[1], 2 * CAPA);
		this.bola.rotation.z = -Math.atan2(b[0], b[1]) * 0.5;
		this.bola.scale.set(k * (1 + 0.16 * late), k * (1 + 0.1 * late), 1);
		this.abierta.visible = !callado;
		this.callada.visible = callado;
	}
}

/** ondas redondas que ve la cámara de frente (latidos, graznidos) */
export class Ondas {
	g = new THREE.Group();
	private r: THREE.Mesh[] = [];
	constructor(public n: number, color: string, grueso = 0.1) {
		for (let i = 0; i < n; i++) {
			const m = new THREE.Mesh(new THREE.RingGeometry(1 - grueso, 1, 56), new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0, depthWrite: false, fog: false}));
			m.renderOrder = 6;
			this.r.push(m);
			this.g.add(m);
		}
	}
	/** t: segundos; ritmo: ondas por segundo; radio máximo; fuerza */
	poner(t: number, c: V3, r0: number, r1: number, ritmo: number, fuerza: number) {
		this.g.visible = fuerza > 0.01;
		this.g.position.set(...c);
		this.r.forEach((m, i) => {
			const k = (((t * ritmo) / this.n + i / this.n) % 1 + 1) % 1;
			m.scale.setScalar(lerp(r0, r1, k));
			(m.material as THREE.MeshBasicMaterial).opacity = fuerza * Math.min(1, k * 8) * (1 - k);
		});
	}
}

/** brillitos de cuatro puntas que prenden y apagan */
export class Destellos {
	c: Copias;
	private d: {x: number; y: number; s: number; f: number}[];
	constructor(n: number, semilla: number, ancho: number, alto: number, color = '#FFF3B0') {
		this.c = new Copias(estrella(4, 1, 0.26), bas(color, {fog: false, depthWrite: false}), n);
		this.c.mesh.renderOrder = 7;
		this.c.mesh.castShadow = false;
		const r = azar(semilla);
		this.d = Array.from({length: n}, () => ({x: (r() - 0.5) * ancho, y: (r() - 0.5) * alto, s: 0.05 + r() * 0.07, f: r()}));
	}
	poner(t: number, centro: V3, k: number) {
		this.c.poner((i, o) => {
			const q = this.d[i];
			const u = (t * 1.1 + q.f) % 1;
			if (k <= 0.01) return false;
			o.position.set(centro[0] + q.x, centro[1] + q.y, centro[2]);
			o.rotation.z = 0.4 * Math.sin(t * 2 + i);
			o.scale.setScalar(Math.max(0.0001, q.s * k * Math.sin(Math.PI * u) ** 1.5 * 1.5));
		});
	}
}

/** flotador de pato: la parte de adelante va en el tronco y la de atrás detrás del cuerpo */
export function pato(p: Pinturas) {
	const Y = '#FFD23F';
	const atras = doble(p, arco([-0.27, 0.0], [0, 0.13], [0.27, 0.0], 14), 0.12, '#E9B21F', 0, 0.05);
	const f = new THREE.Group();
	// colita, aro, cabeza
	f.add(pieza(p, sPuntos([[-0.27, 0.05], [-0.42, 0.17], [-0.4, 0.03], [-0.29, -0.06]]), Y, 0, 0.024));
	f.add(doble(p, arco([-0.28, 0.005], [0, -0.17], [0.28, 0.005], 16), 0.145, Y, 1, 0.05));
	f.add(malla(trazo(arco([-0.24, 0.02], [0, -0.115], [0.24, 0.02], 14), 0.026), p.de('#FFF1B0'), 2));
	const c = new THREE.Group();
	c.add(pieza(p, sSuave([[-0.07, -0.13], [-0.085, 0.0], [-0.1, 0.09], [-0.03, 0.17], [0.06, 0.16], [0.105, 0.085], [0.08, 0.01], [0.075, -0.13]], 40, 0.45), Y, 0, 0.024));
	c.add(pieza(p, sSuave([[0.085, 0.105], [0.19, 0.095], [0.2, 0.065], [0.13, 0.045], [0.085, 0.05]], 24, 0.4), '#FF8A3C', 1, 0.018));
	c.add(malla(geo(sElipse(0.02, 0.027, 0.035, 0.1)), p.de(TINTA), 2), malla(geo(sElipse(0.008, 0.01, 0.041, 0.111)), p.de('#FFFFFF'), 2.4), malla(geo(sElipse(0.02, 0.013, 0.0, 0.055)), p.de('#FF9D5C', 0.7), 2));
	c.position.set(0.31, 0.12, 2.4 * CAPA);
	f.add(c);
	return {atras, frente: f};
}

/** gogles de natación */
export function gogles(p: Pinturas) {
	const g = new THREE.Group();
	for (const l of [-1, 1]) {
		const o = arco([l * 0.19, 0.02], [l * 0.25, 0.03], [l * 0.31, 0.045], 6);
		g.add(malla(trazo(o, 0.05), p.de(TINTA), -0.6), malla(trazo(o, 0.026), p.de('#FF5D6E'), -0.4));
		const v = Array.from({length: 31}, (_, i): P2 => [l * 0.108 + Math.cos((i / 30) * TAU) * 0.092, 0.02 + Math.sin((i / 30) * TAU) * 0.083]);
		g.add(malla(geo(sElipse(0.088, 0.08, l * 0.108, 0.02)), p.de('#8FE3FF', 0.32)), malla(trazo(v, 0.042), p.de(TINTA), 0.4), malla(trazo(v, 0.02), p.de('#FF5D6E'), 0.7), malla(trazo(arco([l * 0.108 - 0.055, 0.04], [l * 0.108 - 0.036, 0.068], [l * 0.108 - 0.004, 0.077], 6), 0.013), p.de('#FFFFFF', 0.9), 1));
	}
	g.add(malla(trazo([[-0.022, 0.03], [0.022, 0.03]], 0.028), p.de(TINTA), 0.8));
	return g;
}

/** lentes oscuros de playa */
export function lentesSol(p: Pinturas) {
	const g = new THREE.Group();
	for (const l of [-1, 1]) {
		g.add(pieza(p, sSuave([[l * 0.018, 0.085], [l * 0.11, 0.1], [l * 0.212, 0.085], [l * 0.2, -0.02], [l * 0.125, -0.066], [l * 0.045, -0.035]], 40, 0.4), '#2A2230', 0, 0.02));
		g.add(malla(trazo([[l * 0.115 - 0.05, 0.05], [l * 0.115 - 0.015, -0.015]], 0.02), p.de('#FFFFFF', 0.85), 1), malla(trazo([[l * 0.115 - 0.008, 0.055], [l * 0.115 + 0.012, 0.015]], 0.011), p.de('#FFFFFF', 0.85), 1), malla(trazo([[l * 0.2, 0.06], [l * 0.31, 0.055]], 0.034), p.de(TINTA), -0.5));
	}
	g.add(malla(trazo(arco([-0.03, 0.062], [0, 0.074], [0.03, 0.062], 6), 0.03), p.de(TINTA), 0.6));
	return g;
}

/** gorrito de fiesta; el origen es la base */
export function gorroFiesta(p: Pinturas, color: string, otro: string) {
	const g = new THREE.Group();
	const c = pieza(p, sPuntos([[-0.13, 0], [0, -0.02], [0.13, 0], [0, 0.34]]), color, 0, 0.022);
	for (const [a, b] of [[0.05, 0.11], [0.18, 0.235]]) {
		const m = (y: number) => 0.13 * (1 - y / 0.34);
		c.add(malla(geo(sPuntos([[-m(a), a], [m(a), a], [m(b), b], [-m(b), b]])), p.de(otro), 0.8));
	}
	g.add(c, pieza(p, sElipse(0.045, 0.045, 0, 0.345), DORADO, 1.4, 0.018));
	return g;
}

/** papel de salida: primero dice LIBRE HOY; ya sellado, +5 AÑOS */
export function papel(p: Pinturas) {
	const g = new THREE.Group();
	const hoja = (dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
		const m = letrero(0.44, 0.54, (c, W, H) => {
			redondo(c, 3, 3, W - 6, H - 6, 18);
			c.fillStyle = TINTA;
			c.fill();
			redondo(c, 13, 13, W - 26, H - 26, 10);
			c.fillStyle = '#FFFDF5';
			c.fill();
			dibuja(c, W, H);
		}, 520);
		m.position.set(0, 0.16, 2 * CAPA);
		g.add(m);
		return m;
	};
	const base = (c: CanvasRenderingContext2D, W: number, H: number) => {
		letra(c, 'SALIDA', W / 2, H * 0.14, H * 0.11, '#5C6BA8');
		letra(c, 'LIBRE', W / 2, H * 0.36, H * 0.24, '#1FA35A');
		letra(c, 'HOY', W / 2, H * 0.61, H * 0.24, '#1FA35A');
		c.strokeStyle = '#C9C4D6';
		c.lineWidth = 6;
		for (const y of [0.8, 0.88]) {
			c.beginPath();
			c.moveTo(W * 0.16, H * y);
			c.lineTo(W * (y < 0.85 ? 0.84 : 0.6), H * y);
			c.stroke();
		}
	};
	const libre = hoja(base);
	const sellado = hoja((c, W, H) => {
		base(c, W, H);
		c.save();
		c.translate(W / 2, H * 0.5);
		c.rotate(-0.24);
		redondo(c, -W * 0.44, -H * 0.17, W * 0.88, H * 0.34, 20);
		c.fillStyle = 'rgba(255,255,255,0.92)';
		c.fill();
		c.strokeStyle = '#E0263C';
		c.lineWidth = 13;
		c.stroke();
		letra(c, '+5 AÑOS', 0, 4, H * 0.19, '#E0263C');
		c.restore();
	});
	void p;
	return {
		g,
		sellar(si: boolean) {
			libre.visible = !si;
			sellado.visible = si;
		},
	};
}

/** sello de oficina; se agarra de arriba */
export function tampon(p: Pinturas) {
	const g = new THREE.Group();
	g.add(doble(p, [[0, 0], [0, -0.13]], 0.05, '#C98A4B', 0), pieza(p, sElipse(0.062, 0.055, 0, 0.02), '#E8A860', 1, 0.02), pieza(p, sCaja(0.2, 0.07, 0.02, 0, -0.165), '#8A4B2B', 1, 0.022), pieza(p, sCaja(0.18, 0.03, 0.006, 0, -0.212), '#E0263C', 0.4, 0.016));
	return g;
}

/** foca de cachetes gordos con gorra: también le ganó a Memo */
export class Foca {
	p = new Pinturas();
	g = new THREE.Group();
	private cab = new THREE.Group();
	private boca: THREE.Group;
	constructor() {
		const p = this.p;
		const GR = '#8FA3C4';
		this.g.add(pieza(p, sSuave([[-0.3, -0.35], [-0.27, 0.02], [-0.16, 0.24], [0.16, 0.24], [0.27, 0.02], [0.3, -0.35]], 50, 0.4), GR, 0, 0.026));
		this.g.add(malla(geo(sSuave([[-0.15, -0.33], [-0.14, 0.0], [0, 0.1], [0.14, 0.0], [0.15, -0.33]], 40, 0.4)), p.de('#D5DEEE'), 1));
		const c = this.cab;
		c.add(pieza(p, sElipse(0.235, 0.21), GR, 2, 0.026));
		c.add(malla(geo(sElipse(0.03, 0.036, -0.1, 0.03)), p.de(TINTA), 3.4), malla(geo(sElipse(0.03, 0.036, 0.1, 0.03)), p.de(TINTA), 3.4), malla(geo(sElipse(0.011, 0.013, -0.09, 0.044)), p.de('#FFFFFF'), 3.8), malla(geo(sElipse(0.011, 0.013, 0.11, 0.044)), p.de('#FFFFFF'), 3.8));
		this.boca = new THREE.Group();
		this.boca.add(malla(geo(sElipse(0.05, 0.05, 0, -0.115)), p.de(TINTA), 3), malla(geo(sElipse(0.034, 0.032, 0, -0.118)), p.de('#F0707A'), 3.3));
		c.add(this.boca);
		for (const l of [-1, 1]) {
			c.add(pieza(p, sElipse(0.072, 0.056, l * 0.055, -0.058), '#E9EEF7', 3.8, 0.018));
			for (const k of [-1, 0, 1]) c.add(malla(trazo([[l * 0.09, -0.06 + k * 0.018], [l * 0.21, -0.055 + k * 0.045]], 0.008), p.de(TINTA), 5));
		}
		c.add(pieza(p, sSuave([[-0.034, -0.008], [0.034, -0.008], [0.02, -0.036], [0, -0.044], [-0.02, -0.036]], 20), TINTA, 5.4, 0.006));
		const go = new THREE.Group();
		go.add(pieza(p, sSuave([[-0.19, 0.04], [-0.225, 0.12], [-0.16, 0.19], [0, 0.215], [0.16, 0.19], [0.225, 0.12], [0.19, 0.04], [0, 0.06]], 50, 0.42), '#2F3A63', 0, 0.022), pieza(p, sSuave([[-0.16, 0.05], [0, 0.075], [0.16, 0.05], [0.13, 0.015], [0, 0.03], [-0.13, 0.015]], 36), '#15131A', 1.6, 0.016), pieza(p, sElipse(0.03, 0.03, 0, 0.125), DORADO, 1.4, 0.012));
		go.position.set(0.02, 0.12, 4.6 * CAPA);
		go.rotation.z = -0.12;
		c.add(go);
		c.position.set(0, 0.36, CAPA);
		this.g.add(c);
	}
	poner(x: number, y: number, z: number, k: number, cabeza: number, boca: number, cam: THREE.Vector3) {
		this.g.visible = k > 0.01;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(k);
		this.cab.rotation.z = -cabeza;
		this.boca.visible = boca > 0.15;
		this.boca.scale.set(1, clamp(boca, 0.3, 1), 1);
	}
}

/** número en una placa redonda */
export function placa(n: string, color = DORADO) {
	const m = letrero(0.42, 0.42, (c, W) => {
		c.beginPath();
		c.arc(W / 2, W / 2, W * 0.48, 0, TAU);
		c.fillStyle = TINTA;
		c.fill();
		c.beginPath();
		c.arc(W / 2, W / 2, W * 0.415, 0, TAU);
		c.fillStyle = color;
		c.fill();
		letra(c, n, W / 2, W * 0.53, W * 0.62, TINTA);
	}, 420);
	const mt = m.material as THREE.MeshBasicMaterial;
	mt.fog = false;
	mt.depthTest = false;
	m.renderOrder = 20;
	return m;
}
export {ARCOIRIS};

/** pico de cartón con liga: el disfraz de ganso de Memo */
export function picoFalso(p: Pinturas) {
	const g = new THREE.Group();
	for (const l of [-1, 1]) g.add(malla(trazo(arco([l * 0.05, -0.075], [l * 0.18, -0.06], [l * 0.3, -0.02], 8), 0.012), p.de(TINTA), 0));
	g.add(pieza(p, sSuave([[-0.085, -0.05], [0, -0.018], [0.085, -0.05], [0.125, -0.105], [0, -0.15], [-0.125, -0.105]], 40, 0.42), '#FF9A2E', 0.6, 0.02));
	g.add(malla(trazo(arco([-0.112, -0.1], [0, -0.118], [0.112, -0.1], 8), 0.014), p.de(TINTA), 1.8));
	for (const l of [-1, 1]) g.add(malla(geo(sElipse(0.009, 0.007, l * 0.024, -0.062)), p.de(TINTA), 1.8));
	return g;
}

/** lágrimas de caricatura: dos chorritos que salen de los ojos y caen en arco */
export function gotasLlanto() {
	const N = 44;
	const forma = new THREE.ShapeGeometry(sSuave([[0, 1], [0.42, 0.15], [0.5, -0.32], [0.26, -0.72], [0, -0.82], [-0.26, -0.72], [-0.5, -0.32], [-0.42, 0.15]], 30, 0.4));
	const c = new Copias(forma, bas('#ffffff', {fog: false}), N, ['#7FD4FF', '#A9E5FF', '#5FC1F5'], 5);
	c.mesh.castShadow = false;
	return {
		c,
		poner(dt: number, centro: V3, k: number) {
			c.mesh.visible = k > 0.01 && dt > 0;
			if (!c.mesh.visible) return;
			c.poner((i, o) => {
				const l = i % 2 ? 1 : -1;
				const vida = 0.62;
				const f = (i * 0.618) % 1;
				const u = (((dt / vida + f) % 1) + 1) % 1;
				if (dt < u * vida) return false;
				const s = u * vida;
				const vx = 0.75 + 0.35 * ((i * 0.37) % 1);
				o.position.set(centro[0] + l * (0.12 + vx * s), centro[1] + 1.0 * s - 4.4 * s * s, centro[2] + 0.004 * (i % 5));
				o.rotation.z = -l * (0.7 + 1.7 * u);
				o.scale.setScalar(0.05 * k * Math.min(1, u * 6) * (1 - 0.3 * u));
			});
		},
	};
}
