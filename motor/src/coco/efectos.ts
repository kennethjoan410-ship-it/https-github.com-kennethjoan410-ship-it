import * as THREE from 'three';
import {azar, clamp, lerp} from '../util';
import {bas, bola, Copias, estrella, grupo, lam, mezcla, suavePaso, TAU, triangulos, type V3} from './base';

/* Efectos: polvo, salpicaduras, lluvia, estrellas de mareo, fibras que vuelan, confeti. */

type OpEstallido = {
	g: THREE.BufferGeometry;
	m: THREE.Material;
	n: number;
	colores?: string[];
	semilla: number;
	/** velocidad hacia afuera y hacia arriba */
	fuera: [number, number];
	arriba: [number, number];
	grav: number;
	roce: number;
	vida: [number, number];
	tam: [number, number];
	giro: number;
	/** abanico: vuelta completa o solo hacia un lado */
	desde?: number;
	hasta?: number;
	/** retraso al azar de cada pedacito */
	riego?: number;
	aleteo?: number;
};

export class Estallido {
	copias: Copias;
	private d: {a: number; f: number; u: number; v: number; s: number; r: V3; w: V3; q: number; e: number}[];
	constructor(private o: OpEstallido) {
		this.copias = new Copias(o.g, o.m, o.n, o.colores, o.semilla);
		const r = azar(o.semilla + 5);
		const en = (x: [number, number]) => lerp(x[0], x[1], r());
		this.d = Array.from({length: o.n}, () => ({
			a: lerp(o.desde ?? 0, o.hasta ?? TAU, r()),
			f: en(o.fuera),
			u: en(o.arriba),
			v: en(o.vida),
			s: en(o.tam),
			r: [r() * TAU, r() * TAU, r() * TAU],
			w: [(r() - 0.5) * 2 * o.giro, (r() - 0.5) * 2 * o.giro, (r() - 0.5) * 2 * o.giro],
			q: r() * (o.riego ?? 0),
			e: r(),
		}));
	}
	get mesh() {
		return this.copias.mesh;
	}
	/** dt: segundos desde que reventó; c: centro; esc: tamaño general; suelo: altura donde se detienen */
	poner(dt: number, c: V3, esc = 1, suelo = -99, cuantos = 1) {
		const {o} = this;
		this.copias.poner((i, x) => {
			const d = this.d[i];
			const s = dt - d.q;
			if (s < 0 || s > d.v || i >= o.n * cuantos) return false;
			const k = o.roce > 0 ? (1 - Math.exp(-o.roce * s)) / o.roce : s;
			const y = c[1] + (d.u * k - 0.5 * o.grav * s * s) * esc;
			const al = o.aleteo ? o.aleteo * Math.sin(s * 5 + d.e * 9) : 0;
			x.position.set(c[0] + (Math.sin(d.a) * d.f * k + al) * esc, Math.max(suelo, y), c[2] + Math.cos(d.a) * d.f * k * esc);
			const pegado = y <= suelo;
			x.rotation.set(d.r[0] + (pegado ? 0 : d.w[0] * s), d.r[1] + (pegado ? 0 : d.w[1] * s), d.r[2] + (pegado ? 0 : d.w[2] * s));
			const vida = s / d.v;
			x.scale.setScalar(Math.max(0.0001, d.s * esc * suavePaso(0, 0.12, vida) * (1 - suavePaso(0.55, 1, vida))));
		});
	}
	apagar() {
		this.copias.mesh.visible = false;
	}
}

export const crearPolvo = (semilla = 1, colores = ['#F7E3B4', '#EBCB8E', '#FFF2CF', '#D9B276']) =>
	new Estallido({g: bola(1, 1, 0.1, 2), m: lam('#ffffff'), n: 54, colores, semilla, fuera: [0.9, 4.2], arriba: [0.4, 2.6], grav: 0.7, roce: 2.6, vida: [0.6, 1.35], tam: [0.09, 0.3], giro: 2});

export const crearSalpicon = (semilla = 2, n = 90) =>
	new Estallido({g: new THREE.IcosahedronGeometry(1, 1), m: bas('#ffffff'), n, colores: ['#FFFFFF', '#CFF7FF', '#8FE6F2', '#5FD0E6'], semilla, fuera: [0.4, 2.7], arriba: [2.2, 5.8], grav: 9.5, roce: 0.4, vida: [0.6, 1.2], tam: [0.025, 0.085], giro: 1});

export const crearAstillas = (semilla = 3) =>
	new Estallido({g: triangulos([[[-0.18, 0, 0], [0.18, 0.02, 0], [0, 1, 0.1]], [[0.18, 0.02, 0], [-0.18, 0, 0], [0, 0.9, -0.12]]]), m: lam('#ffffff', {side: THREE.DoubleSide}), n: 80, colores: ['#8B5A2B', '#C08A4E', '#E3B878', '#6B4022', '#F0D3A0'], semilla, fuera: [0.7, 4.4], arriba: [1.6, 5.6], grav: 8, roce: 0.8, vida: [0.7, 1.7], tam: [0.09, 0.26], giro: 11});

export const crearConfeti = (semilla = 4) =>
	new Estallido({g: new THREE.PlaneGeometry(0.62, 1), m: bas('#ffffff', {side: THREE.DoubleSide}), n: 130, colores: ['#FFD23F', '#3EE07B', '#FF5D8F', '#4FC6FF', '#B57BFF', '#FF8A3D', '#FFFFFF'], semilla, fuera: [0.4, 3.2], arriba: [3.6, 8.2], grav: 1.5, roce: 1.7, vida: [1.6, 3.4], tam: [0.07, 0.13], giro: 9, riego: 0.22, aleteo: 0.05});

export const crearFlores = (semilla = 6) =>
	new Estallido({g: new THREE.OctahedronGeometry(1, 0), m: lam('#ffffff'), n: 46, colores: ['#FFF6CF', '#F6D977', '#FFFFFF', '#FBE9A6'], semilla, fuera: [0.1, 0.9], arriba: [-0.2, 0.9], grav: 1.6, roce: 1.6, vida: [0.8, 1.9], tam: [0.018, 0.036], giro: 6, riego: 0.5, aleteo: 0.03});

/** humo blanco de caricatura: ¡puf! */
export const crearPuf = (semilla = 7) =>
	new Estallido({g: bola(1, 2, 0.06, 3), m: lam('#ffffff', {emissive: '#777777'}), n: 26, colores: ['#FFFFFF', '#F2F6FA', '#E4ECF2'], semilla, fuera: [0.5, 1.9], arriba: [-0.6, 1.9], grav: -0.6, roce: 4.2, vida: [0.35, 0.75], tam: [0.1, 0.24], giro: 1});

/** polvito de un aterrizaje: sale a los dos lados, pegado al suelo, y deja ver los pies */
export function crearAterrizaje(semilla = 11) {
	const lados = [-1, 1].map(
		(l) =>
			new Estallido({g: bola(1, 2, 0.06, 3), m: lam('#ffffff', {emissive: '#777777'}), n: 15, colores: ['#FFFFFF', '#F4EEF6', '#E7DFEC'], semilla: semilla + l, desde: (l * Math.PI) / 2 - 0.55, hasta: (l * Math.PI) / 2 + 0.55, fuera: [1.4, 4.8], arriba: [0, 1.5], grav: 0.3, roce: 4.8, vida: [0.3, 0.62], tam: [0.05, 0.14], giro: 1}),
	);
	const g = new THREE.Group();
	g.add(...lados.map((x) => x.mesh));
	/** c: el punto entre los dos pies; abre: qué tan separados están */
	const poner = (dt: number, c: V3, esc = 1, abre = 0.2) => lados.forEach((x, i) => x.poner(dt, [c[0] + (i ? abre : -abre), c[1], c[2]], esc, c[1]));
	return {g, poner};
}

/** aro que se abre en el suelo o en el agua */
export function crearAro(color: string) {
	const m = bas(color, {transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide});
	const o = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 60).rotateX(-Math.PI / 2), m);
	o.renderOrder = 4;
	return {
		o,
		poner(k: number, c: V3, radio: number, fuerza = 0.9) {
			o.visible = k > 0 && k < 1;
			if (!o.visible) return;
			o.position.set(...c);
			const r = radio * (1 - Math.pow(1 - k, 2.6));
			o.scale.set(r, 1, r);
			m.opacity = fuerza * (1 - k);
		},
	};
}

export function crearLluvia() {
	const N = 620;
	const r = azar(90);
	const gotas = new Copias(new THREE.BoxGeometry(0.011, 0.34, 0.011), bas('#D9F0FF', {transparent: true, opacity: 0.62, depthWrite: false}), N);
	gotas.mesh.renderOrder = 6;
	const d = Array.from({length: N}, () => ({x: (r() - 0.5) * 9, z: (r() - 0.5) * 9, f: r(), v: 11 + r() * 5, s: 0.7 + r() * 0.8}));
	const NA = 90;
	const aros = new Copias(new THREE.RingGeometry(0.72, 1, 14).rotateX(-Math.PI / 2), bas('#F2FBFF', {transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide}), NA);
	aros.mesh.renderOrder = 6;
	const da = Array.from({length: NA}, () => ({a: r(), b: r(), f: r(), s: r()}));
	const raiz = grupo(gotas.mesh, aros.mesh);
	return {
		raiz,
		actualizar(t: number, fuerza: number, c: V3, suelo: (x: number, z: number) => number) {
			raiz.visible = fuerza > 0.01;
			if (!raiz.visible) return;
			const H = 7;
			gotas.poner((i, o) => {
				if (i > N * fuerza) return false;
				const q = d[i];
				const y = H - ((q.f * H + t * q.v) % H);
				o.position.set(c[0] + q.x + y * 0.09, c[1] - 1 + y, c[2] + q.z);
				o.rotation.z = -0.09;
				o.scale.set(1, q.s, 1);
			});
			aros.poner((i, o) => {
				if (i > NA * fuerza) return false;
				const q = da[i];
				const n = Math.floor(t * 2.6 + q.f);
				const k = (t * 2.6 + q.f) % 1;
				const x = c[0] + (((q.a + n * 0.377) % 1) - 0.5) * 6;
				const z = c[2] + (((q.b + n * 0.613) % 1) - 0.5) * 6;
				o.position.set(x, suelo(x, z) + 0.03, z);
				o.scale.setScalar((0.03 + 0.12 * k) * (1 - suavePaso(0.6, 1, k)) + 0.0001);
			});
		},
	};
}

/** estrellitas que dan vueltas en la cabeza */
export function crearMareo() {
	const g = estrella(5, 0.1, 0.045);
	const gb = estrella(5, 0.142, 0.068);
	const m = bas('#FFD23F', {side: THREE.DoubleSide});
	const mb = bas('#2A1A12', {side: THREE.DoubleSide});
	const es = Array.from({length: 5}, () => {
		const a = new THREE.Mesh(gb, mb);
		const b = new THREE.Mesh(g, m);
		b.position.z = 0.006;
		return grupo(a, b);
	});
	const raiz = grupo(...es);
	return {
		raiz,
		actualizar(t: number, k: number, c: V3, cam: THREE.Vector3) {
			raiz.visible = k > 0.01;
			if (!raiz.visible) return;
			es.forEach((e, i) => {
				const a = t * 4.4 + (i / 5) * TAU;
				e.position.set(c[0] + Math.sin(a) * 0.52, c[1] + 0.07 * Math.sin(a * 2 + 1), c[2] + Math.cos(a) * 0.52);
				e.lookAt(cam);
				e.rotateZ(t * 3 + i);
				e.scale.setScalar(k * (0.85 + 0.25 * Math.cos(a)));
			});
		},
	};
}

/** gotas que la esponja se va chupando */
export function crearSorbos() {
	const N = 34;
	const r = azar(14);
	const c = new Copias(new THREE.SphereGeometry(1, 10, 8), bas('#7FDCF8'), N, ['#7FDCF8', '#B8EEFF', '#4FC3EE'], 3);
	const d = Array.from({length: N}, () => ({x: (r() * 2 - 1) * 0.16, f: r(), v: 1.3 + r() * 0.9, s: 0.008 + r() * 0.012, z: r()}));
	return {
		mesh: c.mesh,
		/** nivel: altura del agua; boca: a dónde van */
		actualizar(t: number, k: number, nivel: number, boca: V3) {
			c.poner((i, o) => {
				if (i > N * k) return false;
				const q = d[i];
				const u = (q.f + t * q.v) % 1;
				const e = u * u;
				const lado = 0.05 * Math.sin(u * Math.PI) * (q.x > 0 ? 1 : -1);
				o.position.set(lerp(q.x, boca[0], e) + lado, lerp(nivel, boca[1], u), lerp(0.05 + q.z * 0.05, boca[2], e));
				o.scale.setScalar(q.s * (1 - suavePaso(0.85, 1, u)) + 0.0001);
			});
		},
	};
}

/** barba de náufrago: crece con k de 0 a 1 */
export function crearBarba(zEn: (x: number, y: number) => number) {
	const N = 34;
	const S = 7;
	const r = azar(52);
	const hacer = (color: string, colores: boolean) => {
		const g = new THREE.BufferGeometry();
		const p = new THREE.BufferAttribute(new Float32Array(N * (S + 1) * 2 * 3), 3);
		const c = new Float32Array(N * (S + 1) * 2 * 3);
		const ix: number[] = [];
		for (let i = 0; i < N; i++) {
			const cc = mezcla('#FFFFFF', '#CFC6B8', r());
			for (let j = 0; j <= S; j++) {
				const b = (i * (S + 1) + j) * 2;
				for (const q of [b, b + 1]) {
					c[q * 3] = colores ? cc.r : 1;
					c[q * 3 + 1] = colores ? cc.g : 1;
					c[q * 3 + 2] = colores ? cc.b : 1;
				}
				if (j < S) ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
			}
		}
		g.setAttribute('position', p);
		g.setAttribute('color', new THREE.BufferAttribute(c, 3));
		g.setIndex(ix);
		const m = new THREE.Mesh(g, bas(color, {vertexColors: true, side: THREE.DoubleSide}));
		m.frustumCulled = false;
		return {m, p};
	};
	const orilla = hacer('#2A1A12', false);
	const pelo = hacer('#ffffff', true);
	const d = Array.from({length: N}, (_, i) => {
		const u = ((i + 0.5) / N) * 2 - 1;
		return {u: clamp(u + (r() - 0.5) * 0.05, -1, 1), l: 0.62 + 0.3 * r(), f: r() * 6, capa: i % 2, w: 0.032 + r() * 0.016};
	});
	const raiz = grupo(orilla.m, pelo.m);
	return {
		raiz,
		/** yPiso: altura (en medidas del coco) donde la barba se acuesta: el agua o la arena */
		actualizar(k: number, t: number, yPiso = -9) {
			raiz.visible = k > 0.02;
			if (!raiz.visible) return;
			for (let i = 0; i < N; i++) {
				const q = d[i];
				const x0 = 0.37 * Math.sin(q.u * 1.45);
				const y0 = -0.27 + 0.27 * Math.pow(Math.abs(q.u), 2.2) - q.capa * 0.02;
				const z0 = zEn(clamp(x0, -0.46, 0.46), y0) + 0.012 + q.capa * 0.012;
				const l = q.l * (1 - 0.42 * Math.abs(q.u)) * k;
				for (let j = 0; j <= S; j++) {
					const s = j / S;
					const o = 0.045 * Math.sin(t * 2.6 + q.f + s * 3.4) * s;
					const x = x0 + (q.u * 0.1 - x0 * 0.35) * s * k + o + q.u * 0.55 * Math.max(0, yPiso - (y0 - l * s));
					const yl = y0 - l * s;
					const sobra = Math.max(0, yPiso - yl);
					const y = sobra > 0 ? yPiso + 0.012 * Math.sin(t * 3 + q.f + s * 5) + q.capa * 0.006 : yl;
					const z = z0 + (0.1 * Math.sin(s * 2) + 0.02 * q.capa) * k + sobra * 0.95;
					const w = q.w * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, s * 0.85 + 0.1))) * (1 - Math.pow(s, 4)) * Math.min(1, k * 2.5);
					const b = (i * (S + 1) + j) * 2;
					pelo.p.setXYZ(b, x - w, y, z);
					pelo.p.setXYZ(b + 1, x + w, y, z);
					const e = 0.02;
					orilla.p.setXYZ(b, x - w - e, y - e * s * 1.2, z - 0.03);
					orilla.p.setXYZ(b + 1, x + w + e, y - e * s * 1.2, z - 0.03);
				}
			}
			pelo.p.needsUpdate = orilla.p.needsUpdate = true;
		},
	};
}


