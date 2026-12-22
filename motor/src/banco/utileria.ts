import * as THREE from 'three';
import {azar, clamp, easeOutBack, lerp} from '../util';
import {bas, Copias, TAU, type V3} from '../coco/base';
import {Estallido} from '../coco/efectos';
import {sEstrella, signoDinero, sMancha} from './elenco';
import {brillo, caraMemo} from './escenarios';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from './figuras';
import {letra, letrero, Obra, ORO, redondo} from './lobby';
import {malla, pieza, Pinturas} from './monito';

/* Cosas que se usan en las escenas: el fajo, el billete manchado, la linterna, el pin del rastreador, los globos... */

/** fajo de billetes con foquito que avisa */
export class Fajo {
	g = new THREE.Group();
	private led: THREE.Mesh;
	private halo: THREE.Mesh;
	constructor(p: Pinturas, rojo = false) {
		const v = rojo ? '#D92B45' : '#5FC284';
		const o = rojo ? '#A8142E' : '#3B8F5E';
		const c = new THREE.Group();
		c.add(pieza(p, sCaja(0.3, 0.185, 0.02, 0, -0.01), o, 0, 0.02));
		for (const y of [-0.085, -0.068]) c.add(malla(trazo([[-0.14, y], [0.14, y]], 0.006), p.de(TINTA, 0.55), 0.65));
		c.add(malla(geo(sCaja(0.29, 0.142, 0.016, 0, 0.014)), p.de(v), 0.8), malla(geo(sCaja(0.255, 0.108, 0.01, 0, 0.014)), p.de(rojo ? '#EE5A6E' : '#8ADBA6'), 1));
		c.add(malla(geo(sElipse(0.03, 0.036, -0.09, 0.014)), p.de(v), 1.2), malla(geo(sElipse(0.03, 0.036, 0.09, 0.014)), p.de(v), 1.2));
		c.add(malla(geo(sCaja(0.088, 0.2, 0.006, 0, -0.005)), p.de(TINTA), 1.3), malla(geo(sCaja(0.074, 0.186, 0.004, 0, -0.005)), p.de(rojo ? '#F6A9B2' : '#FFF6E2'), 1.5));
		for (const s of signoDinero(0.55)) {
			const x = malla(s, p.de(rojo ? '#A8142E' : '#2E7D4F'), 1.8);
			x.position.y = 0.026;
			c.add(x);
		}
		this.led = malla(geo(sElipse(0.017, 0.017)), p.de('#FF2E3E'), 2.2);
		this.led.position.y = -0.062;
		const aro = malla(geo(sElipse(0.024, 0.024)), p.de(TINTA), 2);
		aro.position.y = -0.062;
		this.halo = brillo('#FF3040', 0.5, 0.9);
		this.halo.position.set(0, -0.062, 3.4 * CAPA);
		if (!rojo) c.add(aro, this.led);
		c.add(this.halo);
		this.halo.visible = false;
		c.position.y = 0.05;
		this.g.add(c);
	}
	avisar(k: number) {
		this.halo.visible = k > 0.02;
		(this.halo.material as THREE.MeshBasicMaterial).opacity = k;
	}
}

/** billete grande manchado */
export function billeteManchado(p: Pinturas) {
	const g = new THREE.Group();
	g.add(pieza(p, sCaja(0.56, 0.3, 0.02), '#5FC284', 0, 0.022), malla(geo(sCaja(0.5, 0.24, 0.012)), p.de('#8ADBA6'), 0.8), malla(geo(sElipse(0.085, 0.1)), p.de('#5FC284'), 1));
	for (const s of signoDinero(0.9)) g.add(malla(s, p.de('#2E7D4F'), 1.2));
	for (const [x, y] of [[-0.205, 0.075], [0.205, -0.075]] as P2[])
		for (const s of signoDinero(0.36)) {
			const q = malla(s, p.de('#2E7D4F'), 1.2);
			q.position.x = x;
			q.position.y = y;
			g.add(q);
		}
	for (const [x, y, r, s] of [[-0.13, 0.03, 0.12, 2], [0.16, 0.05, 0.095, 5], [0.05, -0.09, 0.07, 9]]) {
		const q = malla(geo(sMancha(r, s)), p.de('#D3132F'), 1.6);
		q.position.x = x;
		q.position.y = y;
		g.add(q);
	}
	return g;
}

/** linterna con su chorro de luz (apunta hacia +x) */
export class Linterna {
	g = new THREE.Group();
	luz: THREE.Mesh;
	constructor(p: Pinturas) {
		this.g.add(pieza(p, sCaja(0.17, 0.06, 0.016, 0.0, 0), '#2B3140', 0, 0.016), pieza(p, sPuntos([[0.075, -0.035], [0.14, -0.055], [0.14, 0.055], [0.075, 0.035]]), '#5B6780', 0.6, 0.016), malla(geo(sElipse(0.016, 0.052, 0.143, 0)), p.de('#FFF6C9'), 1.4));
		const g = new THREE.BufferGeometry();
		const L = 2.3;
		const A = 0.5;
		g.setAttribute('position', new THREE.Float32BufferAttribute([0.15, 0.05, 0, 0.15, -0.05, 0, L, -A, 0, L, A, 0], 3));
		g.setAttribute('color', new THREE.Float32BufferAttribute([1, 0.95, 0.7, 1, 0.95, 0.7, 0, 0, 0, 0, 0, 0], 3));
		g.setIndex([0, 1, 2, 0, 2, 3]);
		this.luz = new THREE.Mesh(g, bas('#ffffff', {vertexColors: true, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide}));
		this.luz.position.z = 3 * CAPA;
		this.luz.renderOrder = 6;
		this.g.add(this.luz);
	}
}

/** pin rojo de mapa: marca dónde está escondido */
export class Pin {
	g = new THREE.Group();
	constructor(p: Pinturas) {
		const ps: P2[] = [];
		for (let i = 0; i <= 30; i++) {
			const a = lerp(-0.62, Math.PI + 0.62, i / 30);
			ps.push([Math.cos(a) * 0.3, 0.72 + Math.sin(a) * 0.3]);
		}
		ps.push([0, 0]);
		this.g.add(pieza(p, sPuntos(ps), '#FF3B4E', 0, 0.034), malla(geo(sElipse(0.135, 0.135, 0, 0.72)), p.de(TINTA), 1), malla(geo(sElipse(0.105, 0.105, 0, 0.72)), p.de('#FFFFFF'), 1.3), malla(trazo(arco([-0.2, 0.78], [-0.17, 0.9], [-0.07, 0.95], 8), 0.036), p.de('#FF9AA5'), 1));
	}
	mirar(cam: THREE.Vector3) {
		this.g.rotation.y = Math.atan2(cam.x - this.g.position.x, cam.z - this.g.position.z);
	}
}

/** cáscara de banano para el gorro */
export function cascara(p: Pinturas) {
	const g = new THREE.Group();
	for (const [a, l] of [[-1.25, 0.2], [1.2, 0.2], [0.1, 0.17]]) {
		const s = pieza(p, sSuave([[-0.04, 0.02], [0.04, 0.02], [0.055, -0.08], [0.03, -l], [-0.01, -l], [-0.035, -0.09]], 30), '#FFDD4A', a === 0.1 ? 1 : 0, 0.016);
		s.rotation.z = a;
		g.add(s);
	}
	g.add(pieza(p, sCaja(0.03, 0.06, 0.008, 0, 0.045), '#8A6A2A', 1.6, 0.014));
	return g;
}

/** barba de tanto esperar */
export function barba(p: Pinturas) {
	const g = new THREE.Group();
	const s = sSuave([[-0.235, -0.045], [-0.13, -0.075], [0, -0.055], [0.13, -0.075], [0.235, -0.045], [0.22, -0.24], [0.13, -0.38], [0.07, -0.34], [0, -0.47], [-0.07, -0.34], [-0.13, -0.38], [-0.22, -0.24]], 80, 0.4);
	g.add(pieza(p, s, '#E9E6EF', 2, 0.02));
	for (const x of [-0.12, -0.04, 0.05, 0.13]) g.add(malla(trazo(arco([x, -0.17], [x * 1.08, -0.24], [x * 0.95, -0.31], 6), 0.012), p.de('#B9B4C6'), 3));
	const b = pieza(p, sSuave([[-0.12, -0.075], [0, -0.06], [0.12, -0.075], [0.15, -0.115], [0.05, -0.108], [0, -0.095], [-0.05, -0.108], [-0.15, -0.115]], 40), '#F7F5FB', 4, 0.014);
	g.add(b);
	return g;
}

/** cartelito de punto para el banco */
export function cartelPunto() {
	const g = new THREE.Group();
	const p = new Pinturas();
	g.add(malla(trazo([[0, -0.16], [0, 0.3]], 0.05), p.de(TINTA)), malla(trazo([[0, -0.16], [0, 0.3]], 0.024), p.de('#D9A15E'), 0.4));
	const m = letrero(0.62, 0.44, (c, W, H) => {
		redondo(c, 5, 5, W - 10, H - 10, 40);
		c.fillStyle = TINTA;
		c.fill();
		redondo(c, 20, 20, W - 40, H - 40, 28);
		c.fillStyle = '#1F7F7C';
		c.fill();
		letra(c, 'BANCO', W / 2, H * 0.25, H * 0.24, '#FFE9B0');
		letra(c, '+1', W / 2, H * 0.62, H * 0.58, '#FFFFFF');
	}, 420);
	m.position.set(0, 0.42, 1.2 * CAPA);
	g.add(m);
	return g;
}

/** carrito con fajos, junto a la bóveda */
export function carrito() {
	const o = new Obra();
	o.caja('#7C8AA6', 0.86, 0.06, 0.5, 0, 0.2, 0).caja('#8C9AB6', 0.86, 0.06, 0.5, 0, 0.56, 0);
	for (const x of [-0.4, 0.4]) for (const z of [-0.22, 0.22]) o.cil('#5B6780', 0.022, 0.022, 0.62, x, 0.34, z, 8).cil('#1D2030', 0.055, 0.055, 0.04, x, 0.055, z, 12, [Math.PI / 2, 0, 0]);
	const r = azar(6);
	const fila = (y: number, n: number, m: number, k: number) => {
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const x = (i - (n - 1) / 2) * 0.25;
				const z = (j - (m - 1) / 2) * 0.17;
				const g = (r() - 0.5) * k;
				o.caja(r() > 0.5 ? '#5FC284' : '#6CCB90', 0.22, 0.09, 0.14, x, y, z, [0, g, 0]).caja('#FFF6E2', 0.06, 0.094, 0.145, x, y, z, [0, g, 0]);
			}
	};
	fila(0.28, 3, 2, 0.1);
	fila(0.635, 3, 2, 0.12);
	fila(0.727, 2, 2, 0.2);
	fila(0.818, 1, 1, 0.5);
	o.caja(ORO, 0.9, 0.03, 0.54, 0, 0.595, 0);
	return o.fin();
}

/** racimo de globos con la cara de Memo: cada uno son 100 asaltos */
export class Globos {
	raiz = new THREE.Group();
	static N = 94;
	private g: Copias;
	private hilos: Copias;
	private pos: V3[] = [];
	private orden: number[];
	pops: Estallido[] = [];
	constructor() {
		const t = letrero(1, 1.24, (c, W) => {
			c.strokeStyle = TINTA;
			c.lineWidth = 9;
			c.beginPath();
			c.moveTo(W / 2 - 14, W * 1.21);
			c.lineTo(W / 2, W * 1.13);
			c.lineTo(W / 2 + 14, W * 1.21);
			c.closePath();
			c.fillStyle = '#9A70E3';
			c.fill();
			c.stroke();
			caraMemo(c, W / 2, W * 0.7, W * 0.4, 'malo');
		}, 256);
		const m = t.material as THREE.MeshBasicMaterial;
		m.alphaTest = 0.4;
		m.fog = false;
		this.g = new Copias(t.geometry, m, Globos.N);
		this.g.mesh.castShadow = false;
		const h = new THREE.CylinderGeometry(0.006, 0.006, 1, 4);
		h.translate(0, 0.5, 0);
		this.hilos = new Copias(h, bas('#FFFFFF'), Globos.N);
		// bola de globos: puntos bien repartidos
		const r = azar(12);
		for (let i = 0; i < Globos.N; i++) {
			const k = (i + 0.5) / Globos.N;
			// dos números que no se parecen: así el racimo sale redondo y no en espiral
			const a = ((i * 0.7548777) % 1) * 2 * Math.PI;
			const rad = Math.cbrt(k) * 1.36;
			const cy = 1 - 2 * ((i * 0.5698403 + 0.21) % 1);
			const s = Math.sqrt(Math.max(0, 1 - cy * cy));
			this.pos.push([Math.cos(a) * s * rad, cy * rad * 0.92 + 0.1 * r(), Math.sin(a) * s * rad * 0.62]);
		}
		// primero revientan los de afuera
		const ord = this.pos.map((p, i) => ({i, k: Math.hypot(...p) + r() * 0.35})).sort((a, b) => a.k - b.k);
		this.orden = Array.from({length: Globos.N}, () => 0);
		ord.forEach((x, k) => (this.orden[x.i] = k));
		this.raiz.add(this.g.mesh, this.hilos.mesh);
	}
	/** n: cuántos quedan (con fracción); mano: de dónde salen los hilos */
	poner(n: number, mano: V3, t: number, cam: THREE.Vector3) {
		const alto = lerp(1.35, 1.95, clamp((n - 13) / 80));
		const junta = lerp(0.72, 1, clamp((n - 13) / 80));
		const giro = Math.atan2(cam.x - mano[0], cam.z - mano[2]);
		const lugar = (i: number): V3 => {
			const p = this.pos[i];
			const b = 0.035 * Math.sin(t * 2.2 + i * 1.7);
			return [mano[0] + p[0] * junta - 0.62 * clamp((n - 13) / 80) + 0.05 * Math.sin(t * 1.3) + b, mano[1] + alto + p[1] * junta + 0.04 * Math.sin(t * 1.9 + i), mano[2] - 0.25 + p[2]];
		};
		const vive = (i: number) => clamp((n - this.orden[i]) * 0.9);
		this.g.poner((i, o) => {
			const k = vive(i);
			if (k <= 0) return false;
			o.position.set(...lugar(i));
			o.rotation.set(0, giro, 0.12 * Math.sin(t * 2.1 + i * 2.3));
			// se infla tantito antes de reventar
			o.scale.setScalar(0.5 * (k < 1 ? 1 + 0.35 * (1 - k) : 1));
		});
		const u = new THREE.Vector3();
		const arriba = new THREE.Vector3(0, 1, 0);
		this.hilos.poner((i, o) => {
			if (vive(i) <= 0) return false;
			const p = lugar(i);
			u.set(p[0] - mano[0], p[1] - 0.31 - mano[1], p[2] - mano[2]);
			const l = u.length();
			o.position.set(...mano);
			o.quaternion.setFromUnitVectors(arriba, u.normalize());
			o.scale.set(1, l, 1);
		});
	}
	/** dónde estaba el globo que revienta de número k */
	donde(k: number, mano: V3): V3 {
		const i = Math.max(0, this.orden.indexOf(k));
		const p = this.pos[i];
		const alto = lerp(1.35, 1.95, clamp((k - 13) / 80));
		return [mano[0] + p[0] - 0.62 * clamp((k - 13) / 80), mano[1] + alto + p[1], mano[2] - 0.1 + p[2]];
	}
}

/** celular gigante del final */
export class Celular {
	g = new THREE.Group();
	private pant: [THREE.Mesh, THREE.Mesh];
	constructor() {
		const W = 0.78;
		const H = 1.5;
		const caja = sCaja(W, H, 0.1);
		const g = new THREE.ExtrudeGeometry(caja, {depth: 0.09, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 10});
		g.translate(0, 0, -0.09);
		const m = new THREE.Mesh(g, bas('#2B3140'));
		m.castShadow = true;
		const tinta = new THREE.Mesh(geo(sCaja(W + 0.1, H + 0.1, 0.14)), bas(TINTA));
		tinta.position.z = -0.115;
		this.g.add(tinta, m);
		const pant = (dibuja: (c: CanvasRenderingContext2D, W: number, H: number) => void) => {
			const x = letrero(W - 0.07, H - 0.07, (c, w, h) => {
				redondo(c, 0, 0, w, h, w * 0.1);
				c.clip();
				dibuja(c, w, h);
			}, 620);
			x.position.z = 0.02;
			this.g.add(x);
			return x;
		};
		const llama = pant((c, w, h) => {
			const f = c.createLinearGradient(0, 0, 0, h);
			f.addColorStop(0, '#22305A');
			f.addColorStop(1, '#0F1530');
			c.fillStyle = f;
			c.fillRect(0, 0, w, h);
			letra(c, 'NÚMERO', w / 2, h * 0.115, w * 0.165, '#FFFFFF');
			letra(c, 'DESCONOCIDO', w / 2, h * 0.2, w * 0.128, '#FFFFFF');
			letra(c, 'llamando…', w / 2, h * 0.275, w * 0.092, '#8FB4FF');
			// encapuchado
			const x = w / 2;
			const y = h * 0.5;
			const r = w * 0.25;
			c.lineWidth = 14;
			c.strokeStyle = TINTA;
			c.beginPath();
			c.arc(x, y, r * 1.28, 0, 7);
			c.fillStyle = '#FFC93C';
			c.fill();
			c.save();
			c.beginPath();
			c.arc(x, y, r * 1.28, 0, 7);
			c.clip();
			c.beginPath();
			c.ellipse(x, y + r * 1.4, r * 1.25, r * 0.95, 0, 0, 7);
			c.fillStyle = '#4A5468';
			c.fill();
			c.stroke();
			c.beginPath();
			c.ellipse(x, y, r * 0.95, r * 1.02, 0, 0, 7);
			c.fill();
			c.stroke();
			c.beginPath();
			c.ellipse(x, y + r * 0.06, r * 0.7, r * 0.76, 0, 0, 7);
			c.fillStyle = '#2B2540';
			c.fill();
			c.stroke();
			c.fillStyle = '#8DFFB4';
			for (const l of [-1, 1]) {
				c.beginPath();
				c.ellipse(x + l * r * 0.27, y, r * 0.11, r * 0.14, 0, 0, 7);
				c.fill();
			}
			c.lineWidth = 11;
			c.lineCap = 'round';
			c.strokeStyle = '#8DFFB4';
			c.beginPath();
			c.arc(x, y + r * 0.2, r * 0.3, 0.3, Math.PI - 0.3);
			c.stroke();
			c.restore();
			for (const [l, q] of [[-1, '#FF4D5E'], [1, '#3EE07B']] as [number, string][]) {
				const bx = w / 2 + l * w * 0.25;
				const by = h * 0.86;
				c.beginPath();
				c.arc(bx, by, w * 0.125, 0, 7);
				c.fillStyle = q;
				c.fill();
				c.save();
				c.translate(bx, by);
				c.rotate(l < 0 ? 2.36 : 0);
				c.lineWidth = w * 0.045;
				c.strokeStyle = '#FFFFFF';
				c.beginPath();
				c.moveTo(-w * 0.05, -w * 0.045);
				c.quadraticCurveTo(-w * 0.045, w * 0.045, w * 0.045, w * 0.05);
				c.stroke();
				c.lineWidth = w * 0.06;
				c.beginPath();
				c.moveTo(-w * 0.052, -w * 0.05);
				c.lineTo(-w * 0.03, -w * 0.05);
				c.moveTo(w * 0.05, w * 0.03);
				c.lineTo(w * 0.05, w * 0.052);
				c.stroke();
				c.restore();
			}
		});
		const candado = pant((c, w, h) => {
			c.fillStyle = '#C81E3A';
			c.fillRect(0, 0, w, h);
			c.fillStyle = 'rgba(255,255,255,0.08)';
			for (let i = -6; i < 12; i += 2) {
				c.beginPath();
				c.moveTo(i * w * 0.12, 0);
				c.lineTo((i + 1) * w * 0.12, 0);
				c.lineTo((i + 1) * w * 0.12 + h * 0.3, h);
				c.lineTo(i * w * 0.12 + h * 0.3, h);
				c.fill();
			}
			letra(c, 'TU CLAVE', w / 2, h * 0.13, w * 0.18, '#FFFFFF');
			const x = w / 2;
			const y = h * 0.47;
			const s = w * 0.27;
			c.lineCap = 'round';
			c.strokeStyle = TINTA;
			c.lineWidth = s * 0.52;
			c.beginPath();
			c.arc(x, y - s * 0.55, s * 0.62, Math.PI, 0);
			c.lineTo(x + s * 0.62, y);
			c.moveTo(x - s * 0.62, y - s * 0.55);
			c.lineTo(x - s * 0.62, y);
			c.stroke();
			c.strokeStyle = '#E6ECF6';
			c.lineWidth = s * 0.27;
			c.stroke();
			redondo(c, x - s * 1.1, y - s * 0.2, s * 2.2, s * 1.65, s * 0.3);
			c.fillStyle = '#FFC93C';
			c.fill();
			c.lineWidth = s * 0.14;
			c.strokeStyle = TINTA;
			c.stroke();
			c.fillStyle = TINTA;
			c.beginPath();
			c.arc(x, y + s * 0.5, s * 0.22, 0, 7);
			c.fill();
			c.fillRect(x - s * 0.09, y + s * 0.5, s * 0.18, s * 0.5);
			redondo(c, w * 0.12, h * 0.78, w * 0.76, h * 0.12, w * 0.06);
			c.fillStyle = '#FFFFFF';
			c.fill();
			letra(c, '• • • •', w / 2, h * 0.842, w * 0.2, TINTA);
		});
		this.pant = [llama, candado];
		this.cual(0);
	}
	cual(i: 0 | 1) {
		this.pant[0].visible = i === 0;
		this.pant[1].visible = i === 1;
	}
}

/** cable enroscado entre dos puntos, hecho de cuentitas */
export class Cable {
	c: Copias;
	constructor(private n = 46) {
		this.c = new Copias(new THREE.TorusGeometry(0.022, 0.0085, 5, 10), bas('#1D2030'), n);
	}
	poner(a: V3, b: V3, cuelga = 0.25) {
		const m: V3 = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - cuelga, (a[2] + b[2]) / 2 + 0.05];
		this.c.poner((i, o) => {
			const k = i / (this.n - 1);
			const q = 1 - k;
			o.position.set(q * q * a[0] + 2 * q * k * m[0] + k * k * b[0], q * q * a[1] + 2 * q * k * m[1] + k * k * b[1], q * q * a[2] + 2 * q * k * m[2] + k * k * b[2]);
			o.rotation.set(0.5, 1.1, k * 9);
		});
	}
}

/** manchas de tinta sobre el piso y la pared */
export class Manchas {
	g = new THREE.Group();
	private ms: {m: THREE.Mesh; r: number}[] = [];
	constructor(lista: {p: V3; r: number; piso?: boolean; s: number; espera: number}[]) {
		for (const l of lista) {
			const m = new THREE.Mesh(geo(sMancha(1, l.s, 12), 40), bas(l.s % 2 ? '#C8102E' : '#DB1F3D', {polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
			m.position.set(...l.p);
			if (l.piso) m.rotation.set(-Math.PI / 2, 0, l.s);
			else m.rotation.z = l.s;
			this.g.add(m);
			this.ms.push({m, r: l.r});
			m.userData.espera = l.espera;
		}
	}
	poner(dt: number) {
		for (const {m, r} of this.ms) {
			const k = clamp((dt - m.userData.espera) / 0.14);
			m.visible = k > 0;
			m.scale.set(r * easeOutBack(k, 2), r * easeOutBack(k, 2), 1);
		}
	}
}

/** humo rojo de historieta: nubecitas con contorno que se inflan y se deshacen */
export class HumoRojo {
	g = new THREE.Group();
	private d: {m: THREE.Mesh; a: number; f: number; s: number; v: number; q: number; w: number}[] = [];
	constructor(semilla = 3, n = 15) {
		const r = azar(semilla);
		// cada nube es una flor de bolitas: contorno, color y un brillo arriba
		const nube = (color: string, luz: string, k: number) =>
			letrero(1, 1, (c, W) => {
				const q = azar(k * 31 + 7);
				const b = Array.from({length: 9}, (_, i) => {
					const a = (i / 9) * TAU + q() * 0.3;
					return [W / 2 + Math.cos(a) * W * 0.24, W / 2 + Math.sin(a) * W * 0.22, W * (0.125 + q() * 0.045)];
				});
				b.push([W / 2, W / 2, W * 0.26]);
				for (const [extra, tinta] of [[W * 0.035, TINTA], [0, color]] as [number, string][]) {
					c.fillStyle = tinta;
					for (const [x, y, z] of b) {
						c.beginPath();
						c.arc(x, y, z + extra, 0, TAU);
						c.fill();
					}
				}
				c.fillStyle = luz;
				for (const [x, y, z] of b.filter((e) => e[1] < W * 0.42)) {
					c.beginPath();
					c.arc(x - z * 0.12, y - z * 0.12, z * 0.62, 0, TAU);
					c.fill();
				}
			}, 256).material as THREE.MeshBasicMaterial;
		const mats = [nube('#E3213F', '#FF6577', 1), nube('#FF4A60', '#FF95A0', 2), nube('#C8102E', '#F0405A', 3)];
		mats.forEach((m) => {
			m.transparent = true;
			m.alphaTest = 0.4;
			m.fog = false;
		});
		const g = new THREE.PlaneGeometry(1, 1);
		for (let i = 0; i < n; i++) {
			const m = new THREE.Mesh(g, mats[i % 3]);
			this.g.add(m);
			this.d.push({m, a: (i / n) * TAU + (r() - 0.5) * 0.5, f: 0.35 + 0.75 * r(), s: 0.42 + 0.4 * r(), v: 0.75 + 0.75 * r(), q: 0.05 * r(), w: (r() - 0.5) * 1.6});
		}
	}
	poner(dt: number, c: V3) {
		this.g.visible = dt > 0 && dt < 1.7;
		if (!this.g.visible) return;
		this.d.forEach((d, i) => {
			const k = (dt - d.q) / d.v;
			d.m.visible = k > 0 && k < 1;
			if (!d.m.visible) return;
			const sale = 1 - Math.exp(-4.6 * k);
			d.m.position.set(c[0] + Math.cos(d.a) * d.f * sale, c[1] + Math.sin(d.a) * d.f * 0.8 * sale + 0.42 * k * k, c[2] + i * 0.004);
			d.m.rotation.z = d.a + d.w * k;
			d.m.scale.setScalar(Math.max(0.001, d.s * easeOutBack(clamp(k / 0.2), 1.6) * (1 - clamp((k - 0.5) / 0.5) ** 1.6)));
		});
	}
}
/** gotas de tinta */
export const crearGotas = (semilla = 5) =>
	new Estallido({g: new THREE.IcosahedronGeometry(1, 1), m: bas('#ffffff'), n: 80, colores: ['#E3213F', '#C8102E', '#FF4A60'], semilla, fuera: [0.8, 4.4], arriba: [0.5, 5.2], grav: 8.5, roce: 0.6, vida: [0.6, 1.5], tam: [0.02, 0.075], giro: 1});
/** billetes que caen dando vueltas; rojo: ya manchados */
export function crearBilletes(rojo: boolean, semilla: number, n = 26) {
	const t = letrero(1, 0.54, (c, W, H) => {
		redondo(c, 3, 3, W - 6, H - 6, 12);
		c.fillStyle = TINTA;
		c.fill();
		redondo(c, 12, 12, W - 24, H - 24, 8);
		c.fillStyle = '#5FC284';
		c.fill();
		c.fillStyle = '#8ADBA6';
		c.fillRect(24, 24, W - 48, H - 48);
		letra(c, '$', W / 2, H * 0.54, H * 0.62, '#2E7D4F');
		if (rojo) {
			c.fillStyle = '#D3132F';
			for (const [x, y, r] of [[0.28, 0.4, 0.17], [0.7, 0.62, 0.2], [0.55, 0.25, 0.1], [0.15, 0.75, 0.08]]) {
				c.beginPath();
				for (let i = 0; i < 22; i++) {
					const a = (i / 22) * TAU;
					const q = r * W * (i % 2 ? 0.7 : 1);
					c.lineTo(x * W + Math.cos(a) * q, y * H + Math.sin(a) * q * 0.8);
				}
				c.fill();
			}
		}
	}, 240);
	const m = t.material as THREE.MeshBasicMaterial;
	m.side = THREE.DoubleSide;
	m.alphaTest = 0.4;
	return new Estallido({g: t.geometry, m, n, semilla, fuera: [0.5, 2.6], arriba: [1.4, 4.4], grav: 2.2, roce: 1.3, vida: [2.0, 3.8], tam: [0.24, 0.32], giro: 5, aleteo: 0.12});
}
/** chispitas de globo reventado */
export const crearPops = (semilla: number) =>
	new Estallido({g: new THREE.PlaneGeometry(1, 0.6), m: bas('#ffffff', {side: THREE.DoubleSide, fog: false}), n: 9, colores: ['#7D52CC', '#9A70E3', '#F8D4A8', '#FFC93C'], semilla, fuera: [0.6, 1.9], arriba: [-0.4, 1.7], grav: 4, roce: 1.5, vida: [0.25, 0.5], tam: [0.05, 0.11], giro: 9});
/** placa dorada por si hace falta */
export const placa = (p: Pinturas) => pieza(p, sEstrella(7, 0.09, 0.06), '#FFC93C', 0, 0.02);
