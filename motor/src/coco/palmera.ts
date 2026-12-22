import * as THREE from 'three';
import {azar, clamp, easeOutBack, lerp, prog} from '../util';
import {bola, col, Copias, grupo, lam, malla, mezcla, pintar, ruido, suelta, triangulos, unir, type V3} from './base';

/* La palmera: crece con un número de 0 a 1. Arriba lleva hojas, el ramo de flores y cocos verdes. */

export const ALTO_PALMERA = 5.7;
const LADEO = 1.05;

/** punto del tronco (s de 0 abajo a 1 arriba) */
export function tronco(s: number, g = 1): V3 {
	const alto = ALTO_PALMERA * g;
	return [LADEO * g * Math.pow(s, 1.9) - 0.12 * Math.sin(s * Math.PI) * g, alto * s, 0.22 * g * Math.sin(s * 2.4)];
}
export const COPA: V3 = tronco(1);

function hoja(semilla: number, largo: number) {
	const rnd = azar(semilla);
	const n = 21;
	const eje = (s: number): THREE.Vector3 => new THREE.Vector3(largo * (s - 0.1 * s * s * s), largo * (0.34 * s - 0.86 * s * s + 0.02 * s * s * s), 0);
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	const v = (p: THREE.Vector3): V3 => [p.x, p.y, p.z];
	for (let j = 0; j < n; j++) {
		const s0 = 0.1 + (j / n) * 0.9;
		const s1 = 0.1 + ((j + 1) / n) * 0.9;
		const a = eje(s0);
		const b = eje(s1);
		const tang = b.clone().sub(a).normalize();
		const w = 0.035 * (1 - s0 * 0.8);
		// nervio del centro
		tris.push([[a.x, a.y + w, w], [a.x, a.y + w, -w], [b.x, b.y + w, 0]], [[a.x, a.y - w, 0], [a.x, a.y + w, w], [b.x, b.y, 0]]);
		cs.push(col('#C9D66B'), col('#8FAE4A'));
		const len = largo * 0.36 * Math.pow(Math.sin(Math.PI * (0.13 + 0.83 * s0)), 0.75) * (0.88 + 0.24 * rnd());
		for (const lado of [1, -1]) {
			const ang = lerp(0.95, 0.42, s0) + (rnd() - 0.5) * 0.14;
			const punta = a
				.clone()
				.addScaledVector(tang, Math.cos(ang) * len)
				.add(new THREE.Vector3(0, -len * (0.2 + 0.22 * rnd()), lado * Math.sin(ang) * len));
			const medio = a.clone().lerp(punta, 0.45).add(new THREE.Vector3(0, len * 0.07, 0));
			const c0 = mezcla('#1F7A3A', '#63B944', clamp(s0 * 0.75 + rnd() * 0.3));
			const c1 = mezcla('#37993F', '#A5D257', clamp(s0 * 0.7 + rnd() * 0.35));
			const b1 = a.clone().lerp(b, 1.02);
			tris.push([v(a), v(b1), v(medio)], [v(b1), v(punta), v(medio)], [v(a), v(medio), v(punta)]);
			cs.push(c0, c1, c0.clone().multiplyScalar(0.88));
		}
	}
	return triangulos(tris, cs);
}

/** ramo de flores: varias ramitas color crema con florecitas, y los botones redondos */
function ramo() {
	const partes: THREE.BufferGeometry[] = [];
	const rnd = azar(21);
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let k = 0; k < 13; k++) {
		const a = -1.25 + (k / 12) * 2.5 + (rnd() - 0.5) * 0.1;
		const l = 0.78 + rnd() * 0.3;
		const zz = (rnd() - 0.5) * 0.5 - 0.12;
		const pt = (s: number): V3 => [Math.sin(a) * l * s * 0.95, 0.3 * s * Math.cos(a) - 0.78 * s * s * l, zz * s + 0.03];
		for (let j = 0; j < 7; j++) {
			const p = pt(j / 7);
			const q = pt((j + 1) / 7);
			const w = 0.017 * (1 - j / 11);
			tris.push([[p[0] - w, p[1], p[2]], [p[0] + w, p[1], p[2]], q], [[p[0], p[1], p[2] - w], [p[0], p[1], p[2] + w], q]);
			cs.push(col('#E9DE9C'), col('#D8CB82'));
		}
		for (let j = 2; j < 15; j++) {
			const p = pt(j / 14.5);
			const f = new THREE.OctahedronGeometry(0.03 + rnd() * 0.014, 0);
			f.translate(p[0] + (rnd() - 0.5) * 0.05, p[1] + (rnd() - 0.5) * 0.03, p[2] + (rnd() - 0.5) * 0.05);
			const c = mezcla('#FFF6CF', '#F6D977', rnd());
			partes.push(pintar(suelta(f), () => c));
		}
	}
	partes.push(triangulos(tris, cs));
	return unir(partes);
}

export function crearPalmera() {
	const raiz = grupo();
	// ---- tronco ----
	const N = 30;
	const aro = suelta(new THREE.CylinderGeometry(1.1, 0.9, 1, 9, 1));
	pintar(aro, (x, y, z, i) => col(y > 0.2 ? '#C59A6A' : '#9C7148').multiplyScalar(0.9 + 0.2 * ruido(x * 5 + i, z * 5)), true);
	const aros = new Copias(aro, lam('#ffffff', {vertexColors: true}), N, ['#FFFFFF', '#EFE2D4', '#E3CFBB'], 4);
	aros.mesh.castShadow = aros.mesh.receiveShadow = true;
	raiz.add(aros.mesh);
	// ---- hojas ----
	const matHoja = lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide});
	const variantes = [hoja(1, 2.55), hoja(2, 2.4), hoja(3, 2.7)];
	const corona = grupo();
	raiz.add(corona);
	const hojas = Array.from({length: 14}, (_, i) => {
		const m = malla(variantes[i % 3], matHoja);
		const piso = i < 5 ? 0 : i < 10 ? 1 : 2; // las de arriba van más paradas
		const g = grupo(m);
		corona.add(g);
		return {g, giro: i * 2.39996 + 0.35, alza: [0.72, 0.28, -0.16][piso], piso, i};
	});
	const cogollo = malla(bola(0.24, 1, 0.12, 3).scale(1, 1.25, 1), lam('#7FA546'));
	corona.add(cogollo);
	// ---- ramo con botones ----
	const flores = malla(ramo(), lam('#ffffff', {vertexColors: true}));
	const ramoG = grupo(flores);
	raiz.add(ramoG);
	const botones = [
		[-0.34, -0.2, 0.14],
		[0.36, -0.22, 0.1],
		[0.16, -0.05, 0.02],
	].map((p, i) => {
		const o = malla(bola(0.085, 2, 0.02, i), lam('#CFE08A'));
		o.position.set(...(p as V3));
		ramoG.add(o);
		return o;
	});
	// ---- cocos verdes de adorno ----
	const cocoG = bola(0.25, 2, 0.05, 9).scale(0.92, 1.12, 0.92);
	const cocos = [
		[-0.5, -0.5, 0.1],
		[-0.22, -0.72, -0.28],
		[0.55, -0.55, -0.2],
		[0.2, -0.48, -0.5],
	].map((p, i) => {
		const o = malla(cocoG, lam(['#6FBF45', '#5FB03E', '#86C94F', '#64B443'][i]));
		o.position.set(...(p as V3));
		o.rotation.set(0.1 * i, i, 0.15 * (i - 1.5));
		corona.add(o);
		return o;
	});
	return {
		raiz,
		corona,
		ramo: ramoG,
		botones,
		cocos,
		/** g: tamaño de la palmera (0 a 1), viento, y qué lleva arriba */
		actualizar(t: number, o: {g: number; viento?: number; flores?: number; cocos?: number; ramoPos?: V3; claro?: boolean}) {
			const {g} = o;
			raiz.visible = g > 0.001;
			if (!raiz.visible) return;
			const v = o.viento ?? 1;
			const mec = 0.016 * Math.sin(t * 1.15) * v;
			const gt = Math.max(0.02, prog(g, 0.12, 1));
			const grueso = lerp(0.3, 1, Math.sqrt(g));
			aros.poner((i, x) => {
				const s = i / N;
				const p = tronco(s, gt);
				const q = tronco((i + 1.25) / N, gt);
				x.position.set((p[0] + q[0]) / 2 + mec * p[1] * s, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
				const r = (lerp(0.27, 0.15, s) + 0.2 * Math.exp(-s * 16)) * grueso;
				x.scale.set(r, Math.max(0.01, q[1] - p[1]), r);
				x.rotation.set(0, i * 0.7, -Math.atan2(q[0] - p[0], q[1] - p[1]));
			});
			const c = tronco(1, gt);
			corona.position.set(c[0] + mec * c[1], c[1], c[2]);
			corona.rotation.z = -mec * 1.5;
			const eh = lerp(0.16, 1, Math.pow(g, 0.7));
			hojas.forEach((h) => {
				const sale = prog(g, h.i * 0.035, h.i * 0.035 + 0.22);
				h.g.visible = sale > 0;
				const k = eh * (0.25 + 0.75 * easeOutBack(sale, 1.2)) * [0.86, 1, 0.95][h.piso];
				h.g.scale.setScalar(Math.max(0.001, k));
				h.g.position.y = 0.12 * eh;
				h.g.rotation.set(0, 0, 0);
				h.g.rotation.order = 'YZX';
				h.g.rotation.y = h.giro + 0.03 * Math.sin(t * 0.9 + h.i) * v;
				// las hojas que taparían la vista del frente se levantan
				const alFrente = o.claro ? Math.cos(h.giro + Math.PI / 2) : -1;
				const alza = alFrente > 0.45 ? Math.max(h.alza, lerp(h.alza, 1.12, clamp((alFrente - 0.45) * 3))) : h.alza;
				h.g.rotation.z = alza + 0.035 * Math.sin(t * 1.7 + h.i * 1.3) * v + (1 - sale) * 0.7;
				h.g.rotation.x = 0.07 * Math.sin(t * 2.1 + h.i * 0.9) * v;
			});
			cogollo.scale.setScalar(Math.max(0.05, eh));
			const f = o.flores ?? 0;
			ramoG.visible = f > 0.01;
			ramoG.scale.setScalar(Math.max(0.001, f));
			if (o.ramoPos) ramoG.position.set(...o.ramoPos);
			ramoG.rotation.z = 0.03 * Math.sin(t * 1.4) * v;
			const cc = o.cocos ?? 0;
			cocos.forEach((m, i) => {
				const k = easeOutBack(prog(cc, i * 0.15, i * 0.15 + 0.5), 1.6);
				m.visible = cc > i * 0.15;
				m.scale.setScalar(Math.max(0.001, k));
			});
		},
	};
}
