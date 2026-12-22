import * as THREE from 'three';
import {azar, clamp} from '../util';
import {bas, bola, grupo, lam, malla, mezcla, pintar, ruido, suelta, triangulos, type V3} from './base';
import {crearCara, type EstadoCara} from './cara';

/* El coco como lo venden: café, peludo y con sus tres ojos. */

export const R_NUEZ = 0.5;

export function crearNuez() {
	const cuerpoG = suelta(bola(R_NUEZ, 5, 0.012, 4));
	pintar(
		cuerpoG,
		(x, y, z, i) => {
			const a = Math.atan2(x, z);
			const v = ruido(a * 9 + 40, y * 3) * 0.62 + ruido(a * 23, y * 9 + 5) * 0.38;
			return mezcla('#6E4022', '#B47C46', clamp((v - 0.2) * 1.5)).multiplyScalar(0.95 + 0.1 * ((i * 31) % 7) / 7);
		},
		true,
	);
	const cuerpo = malla(cuerpoG, lam('#ffffff', {vertexColors: true}));
	const borde = new THREE.Mesh(new THREE.IcosahedronGeometry(R_NUEZ * 1.045, 6), bas('#2A1A12', {side: THREE.BackSide}));
	// pelitos
	const rnd = azar(88);
	const tris: V3[][] = [];
	const cs: THREE.Color[] = [];
	for (let i = 0; i < 430; i++) {
		const u = rnd() * 2 - 1;
		const a = rnd() * Math.PI * 2;
		const d = new THREE.Vector3(Math.sqrt(1 - u * u) * Math.sin(a), u, Math.sqrt(1 - u * u) * Math.cos(a));
		if (d.z > 0.35 && Math.abs(d.x) < 0.78 && d.y > -0.72 && d.y < 0.94) continue; // la cara queda limpia
		const abajo = new THREE.Vector3(0, -1, 0).addScaledVector(d, d.y).normalize();
		const lado = new THREE.Vector3().crossVectors(d, abajo).normalize();
		const l = 0.07 + rnd() * 0.12;
		const p = d.clone().multiplyScalar(R_NUEZ * 0.985);
		const q = p.clone().addScaledVector(abajo, l * 0.8).addScaledVector(d, l * (0.22 + rnd() * 0.5)).addScaledVector(lado, (rnd() - 0.5) * l * 0.7);
		const w = 0.009 + rnd() * 0.006;
		const A = p.clone().addScaledVector(lado, w);
		const B = p.clone().addScaledVector(lado, -w);
		tris.push([[A.x, A.y, A.z], [B.x, B.y, B.z], [q.x, q.y, q.z]]);
		cs.push(mezcla('#5C3519', '#D2A268', rnd()));
	}
	// copete
	for (let i = 0; i < 26; i++) {
		const a = rnd() * Math.PI * 2;
		const r = rnd() * 0.05;
		const x = Math.cos(a) * r;
		const z = Math.sin(a) * r - 0.02;
		const l = 0.09 + rnd() * 0.12;
		const w = 0.011;
		tris.push([[x - w, 0.485, z], [x + w, 0.485, z], [x + Math.cos(a) * l * 0.75, 0.49 + l, z + Math.sin(a) * l * 0.4]]);
		cs.push(mezcla('#7A4A24', '#D9AA6E', rnd()));
	}
	const pelos = malla(triangulos(tris, cs), lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide}));
	const zEn = (x: number, y: number) => Math.sqrt(Math.max(0.0004, R_NUEZ * R_NUEZ - x * x - y * y));
	const cara = crearCara(zEn, '#8A5630');
	const raiz = grupo(cuerpo, borde, pelos, cara.raiz);
	return {
		raiz,
		actualizar(e: EstadoCara, t: number) {
			cara.actualizar(e, t);
		},
	};
}
