import * as THREE from 'three';
import {clamp, lerp} from '../util';
import {bas, grupo, TAU, type V3} from './base';

/* La cara del coco: TRES ojos (los tres poros de verdad) y una boquita que habla. */

const TINTA = '#2A1A12';

export type EstadoCara = {
	/** 0 = todavía es un poro cerrado, 1 = ojo abierto */
	ojos: V3;
	/** 0 = párpado arriba, 1 = cerrado */
	parpado: V3;
	mira: [number, number];
	mira3?: [number, number];
	pupila: number;
	abre: number;
	sonrisa: number;
	ancho: number;
	/** tamaño de la boca (0 = no se ve) */
	boca: number;
	cejas: number;
	cejasAlto: number;
	/** tamaño de las cejas (0 = no se ven) */
	cejasVer: number;
	mareo: number;
	feliz: number;
	cachetes: number;
	/** lugar de cada ojo (x, y) y su tamaño, si no van en su sitio normal */
	sitios?: {p: [number, number]; z?: number; r: number}[];
	brilla3?: number;
};

export const CARA_NORMAL: EstadoCara = {ojos: [1, 1, 1], parpado: [0, 0, 0], mira: [0, 0], pupila: 1, abre: 0, sonrisa: 0.7, ancho: 1, boca: 1, cejas: 0, cejasAlto: 0, cejasVer: 1, mareo: 0, feliz: 0, cachetes: 1};

export const SITIOS: {p: [number, number]; r: number}[] = [
	{p: [-0.172, 0.085], r: 0.128},
	{p: [0.172, 0.085], r: 0.128},
	{p: [0, 0.315], r: 0.108},
];

const M = 18;
/** boca: una tira de triángulos que se deforma */
export class Tira {
	mesh: THREE.Mesh;
	private p: THREE.BufferAttribute;
	constructor(m: THREE.Material, orden: number) {
		const g = new THREE.BufferGeometry();
		this.p = new THREE.BufferAttribute(new Float32Array((M + 1) * 2 * 3), 3);
		g.setAttribute('position', this.p);
		const ix: number[] = [];
		for (let i = 0; i < M; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
		g.setIndex(ix);
		this.mesh = new THREE.Mesh(g, m);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = orden;
	}
	poner(fn: (u: number) => [number, number, number], z: (x: number, y: number) => number) {
		for (let i = 0; i <= M; i++) {
			const [x, a, b] = fn((i / M) * 2 - 1);
			this.p.setXYZ(i * 2, x, a, z(x, a));
			this.p.setXYZ(i * 2 + 1, x, b, z(x, b));
		}
		this.p.needsUpdate = true;
	}
}

function espiral(r: number) {
	const g = new THREE.BufferGeometry();
	const pos: number[] = [];
	const n = 60;
	const pt = (k: number, w: number) => {
		const a = k * TAU * 2.6;
		const q = r * (0.06 + 0.86 * k) + w;
		return [Math.cos(a) * q, Math.sin(a) * q, 0];
	};
	for (let i = 0; i < n; i++) {
		const w = r * 0.085;
		const a = pt(i / n, -w);
		const b = pt(i / n, w);
		const c = pt((i + 1) / n, -w);
		const d = pt((i + 1) / n, w);
		pos.push(...a, ...b, ...c, ...b, ...d, ...c);
	}
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	return g;
}

/** zEn(x, y): qué tan al frente está la superficie del cuerpo en ese punto */
export function crearCara(zEn: (x: number, y: number) => number, colorParpado: string) {
	const raiz = grupo();
	const mTinta = bas(TINTA, {side: THREE.DoubleSide});
	const mBlanco = bas('#FFFFFF');
	const mParpado = bas(colorParpado);
	const mPoro = bas('#2B160C');
	const mPoroAro = bas('#5A3820');
	const mVerde = bas('#3EE07B', {transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false});
	const R = 0.12; // tamaño de fábrica de cada ojo; después se escala
	const gAro = new THREE.SphereGeometry(R * 1.14, 28, 16);
	const gBlanco = new THREE.SphereGeometry(R, 28, 16);
	const gPupila = new THREE.SphereGeometry(R * 0.57, 24, 12);
	const gBrillo = new THREE.SphereGeometry(R * 0.2, 12, 8);
	const gParpado = new THREE.SphereGeometry(R * 1.1, 28, 10, 0, TAU, 0, Math.PI / 2);
	const gFilo = new THREE.TorusGeometry(R * 1.1, R * 0.075, 6, 36).rotateX(Math.PI / 2);
	const gFeliz = new THREE.RingGeometry(R * 0.62, R * 0.92, 24, 1, Math.PI * 0.1, Math.PI * 0.8);
	const gEspiral = espiral(R * 0.92);
	const gPoro = new THREE.SphereGeometry(R * 0.5, 16, 10);
	const gPoroAro = new THREE.SphereGeometry(R * 0.68, 16, 10);
	const gHalo = new THREE.RingGeometry(R * 1.28, R * 1.62, 36);
	const ojos = [0, 1, 2].map(() => {
		const aro = new THREE.Mesh(gAro, mTinta);
		const blanco = new THREE.Mesh(gBlanco, mBlanco);
		const pupila = grupo(new THREE.Mesh(gPupila, mTinta));
		const b1 = new THREE.Mesh(gBrillo, mBlanco);
		b1.position.set(R * 0.2, R * 0.24, R * 0.46);
		const b2 = new THREE.Mesh(gBrillo, mBlanco);
		b2.scale.setScalar(0.5);
		b2.position.set(-R * 0.2, -R * 0.2, R * 0.48);
		pupila.add(b1, b2);
		pupila.scale.z = 0.34;
		const parpado = grupo(new THREE.Mesh(gParpado, mParpado), new THREE.Mesh(gFilo, mTinta));
		const parG = grupo(parpado);
		const feliz = new THREE.Mesh(gFeliz, mTinta);
		const esp = new THREE.Mesh(gEspiral, mTinta);
		const poro = grupo(new THREE.Mesh(gPoroAro, mPoroAro), new THREE.Mesh(gPoro, mPoro));
		poro.children[1].position.z = R * 0.34;
		poro.scale.z = 0.4;
		const halo = new THREE.Mesh(gHalo, mVerde);
		aro.scale.z = 0.42;
		blanco.scale.z = 0.56;
		blanco.position.z = R * 0.08;
		parG.scale.z = 0.84;
		parG.position.z = R * 0.09;
		feliz.position.z = R * 0.4;
		esp.position.z = R * 0.72;
		halo.position.z = R * 0.5;
		const ojo = grupo(aro, blanco, pupila, parG, esp);
		const todo = grupo(ojo, feliz, poro, halo);
		raiz.add(todo);
		return {todo, ojo, blanco, pupila, parpado, parG, feliz, esp, poro, halo, aro};
	});
	const bocaG = grupo();
	const borde = new Tira(mTinta, 0);
	const dentro = new Tira(bas('#6B1A24', {side: THREE.DoubleSide}), 0);
	const lengua = new Tira(bas('#FF6F7D', {side: THREE.DoubleSide}), 0);
	const dientes = new Tira(bas('#FFFFFF', {side: THREE.DoubleSide}), 0);
	bocaG.add(borde.mesh, dentro.mesh, lengua.mesh, dientes.mesh);
	raiz.add(bocaG);
	const gCeja = new THREE.CapsuleGeometry(0.021, 0.1, 4, 8).rotateZ(Math.PI / 2);
	const cejas = [-1, 1].map(() => {
		const c = new THREE.Mesh(gCeja, mTinta);
		raiz.add(c);
		return c;
	});
	const mCachete = bas('#FF7E8A', {transparent: true, opacity: 0.62, depthWrite: false});
	const cachetes = [-1, 1].map((l) => {
		const c = new THREE.Mesh(new THREE.CircleGeometry(0.062, 24), mCachete);
		const x = 0.305 * l;
		const y = -0.075;
		c.position.set(x, y, zEn(x, y) + 0.012);
		c.scale.set(1, 0.68, 1);
		c.rotation.set(0.1, Math.atan2(x, zEn(x, y)), 0);
		raiz.add(c);
		return c;
	});
	return {
		raiz,
		mParpado,
		actualizar(e: EstadoCara, t: number) {
			const sit = e.sitios ?? SITIOS;
			ojos.forEach((o, k) => {
				const s = sit[k] as {p: [number, number]; z?: number; r: number};
				const [x, y] = s.p;
				const z = s.z ?? zEn(x, y);
				o.todo.position.set(x, y, z - 0.004);
				o.todo.rotation.set(s.z === undefined ? -Math.atan2(y, z) * 0.55 : 0, s.z === undefined ? Math.atan2(x, z) * 0.6 : 0, 0);
				const abierto = e.ojos[k];
				const q = s.r / R;
				o.todo.scale.setScalar(q);
				o.poro.visible = abierto < 0.6;
				o.poro.scale.set(1 - 0.5 * clamp(abierto), 1 - 0.5 * clamp(abierto), 0.4);
				const fel = e.feliz > 0.5;
				const mar = e.mareo > 0.5;
				o.ojo.visible = abierto > 0.02 && !fel;
				o.ojo.scale.setScalar(Math.max(0.01, abierto));
				o.feliz.visible = fel;
				o.esp.visible = mar;
				o.esp.rotation.z = -t * 7 * (k === 1 ? -1 : 1);
				o.pupila.visible = !mar;
				const [gx, gy] = k === 2 && e.mira3 ? e.mira3 : e.mira;
				const px = clamp(gx, -1, 1) * R * 0.4;
				const py = clamp(gy, -1, 1) * R * 0.4;
				o.pupila.position.set(px, py, 0.56 * Math.sqrt(Math.max(0, R * R - px * px - py * py)) + R * 0.08);
				o.pupila.scale.set(e.pupila, e.pupila, 0.34);
				o.parG.visible = e.parpado[k] > 0.01;
				o.parpado.rotation.x = lerp(-1.15, 1.12, clamp(e.parpado[k]));
				o.halo.visible = k === 2 && (e.brilla3 ?? 0) > 0.01;
				if (k === 2 && e.brilla3) {
					o.halo.scale.setScalar(1 + 0.12 * Math.sin(t * 16));
					mVerde.opacity = e.brilla3;
				}
			});
			// ---- boca ----
			bocaG.visible = e.boca > 0.02;
			if (bocaG.visible) {
				const a = clamp(e.abre);
				const W = 0.15 * e.ancho * (1 - 0.2 * a) * e.boca;
				const H = (0.012 + a * 0.215) * e.boca;
				const s = e.sonrisa;
				const y0 = -0.158 + 0.02 * a;
				const arriba = lerp(0.42, 0.14, clamp(s));
				const yc = (u: number) => s * 0.07 * e.boca * (u * u - 0.4);
				const red = (u: number) => Math.pow(Math.max(0, 1 - u * u), 0.5);
				const sup = (u: number) => y0 + yc(u) + arriba * H * red(u);
				const inf = (u: number) => y0 + yc(u) - (1 - arriba) * H * red(u);
				const g = 0.017;
				borde.poner((u) => [u * (W + g), sup(u) + g * (0.55 + 0.45 * red(u)), inf(u) - g * (0.55 + 0.45 * red(u))], (x, y) => zEn(x, y) + 0.008);
				dentro.poner((u) => [u * W, sup(u), inf(u)], (x, y) => zEn(x, y) + 0.013);
				lengua.poner((u) => {
					const v = u * 0.72;
					const alto = (sup(v) - inf(v)) * 0.46 * red(u);
					return [v * W, inf(v) + 0.003 + alto, inf(v) + 0.003];
				}, (x, y) => zEn(x, y) + 0.017);
				dientes.poner((u) => {
					const v = u * 0.8;
					return [v * W, sup(v) - 0.002, sup(v) - 0.002 - (sup(v) - inf(v)) * 0.24];
				}, (x, y) => zEn(x, y) + 0.018);
				lengua.mesh.visible = a > 0.12;
				dientes.mesh.visible = a > 0.28;
			}
			cejas.forEach((c, i) => {
				const l = i ? 1 : -1;
				const s = sit[i] as {p: [number, number]; z?: number; r: number};
				c.visible = e.cejasVer > 0.02;
				// se apartan un poco cuando se enciende el aro verde, para que no se asomen adentro
				const x = s.p[0] * 1.12 + l * 0.05 * (e.brilla3 ?? 0);
				const y = s.p[1] + s.r * 1.28 + e.cejasAlto * 0.05;
				c.position.set(x, y, (s.z ?? zEn(x, y)) + s.r * 0.34);
				c.rotation.set(0, (s.z === undefined ? Math.atan2(x, zEn(x, y)) : 0) * 0.7, l * (0.1 * -1 + e.cejas * 0.42));
				c.scale.setScalar(Math.max(0.01, e.cejasVer * (s.r / 0.128)));
			});
			cachetes.forEach((c) => (c.visible = e.cachetes > 0.5));
		},
	};
}
