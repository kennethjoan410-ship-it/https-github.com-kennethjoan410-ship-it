import * as THREE from 'three';
import type {V3} from './base';
import {SITIOS_FRUTO, zFruto} from './fruto';
import {COPA} from './palmera';
import {alturaIsla} from './playa';

/* Los lugares del video y cómo pasar de un lugar a las medidas del mundo. */

export type Ev = Record<string, number>;

export const aMundo = (az: number, d: V3): V3 => [d[0] * Math.cos(az) + d[2] * Math.sin(az), d[1], -d[0] * Math.sin(az) + d[2] * Math.cos(az)];

/** un pedazo de playa con su propio frente: x a la derecha, z hacia la cámara */
const marco = (az: number, r: number) => {
	const x = Math.sin(az) * r;
	const z = Math.cos(az) * r;
	const y = alturaIsla(x, z);
	return {
		az,
		o: [x, y, z] as V3,
		a: (lx: number, ly: number, lz: number): V3 => {
			const w = aMundo(az, [lx, ly, lz]);
			return [x + w[0], y + w[1], z + w[2]];
		},
	};
};
export const P1 = marco(0, 2.7);
export const P2 = marco(2.4, 3.0);
export const BASE: V3 = [0, alturaIsla(0, 0) - 0.05, 0];
/** de aquí cuelga el coco protagonista */
export const GANCHO: V3 = [COPA[0] - 0.1, BASE[1] + COPA[1] - 0.55, COPA[2] + 1.0];
/** donde nace la palmera nueva */
export const ATRAS_P2 = P2.a(0.06, -0.12, -0.5);
/** por aquí empieza a salir: adentro del coco, justo atrás del brote */
export const OJO_P2 = P2.a(0, 0.62, 0.2);
export const MAR_OLAS = 0.21;

/** la punta de la palmera nueva mientras crece (g de 0 a 1) */
export function puntaNueva(g: number): V3 {
	const w = aMundo(P2.az, [COPA[0] * g, COPA[1] * g, COPA[2] * g]);
	return [ATRAS_P2[0] + w[0], ATRAS_P2[1] + w[1], ATRAS_P2[2] + w[2]];
}

export type Cuerpo = {pos: V3; rot: V3; esc: V3};
/** punto del coco (en sus propias medidas) llevado al mundo */
export function delFruto(f: Cuerpo, p: V3): V3 {
	const m = new THREE.Matrix4().compose(new THREE.Vector3(...f.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(f.rot[0], f.rot[1], f.rot[2], 'YXZ')), new THREE.Vector3(...f.esc));
	const v = new THREE.Vector3(...p).applyMatrix4(m);
	return [v.x, v.y, v.z];
}
/** el ojo de la frente, por donde nace */
export const FRENTE: V3 = [0, SITIOS_FRUTO[2].p[1], zFruto(0, SITIOS_FRUTO[2].p[1])];
