import * as THREE from 'three';
import {ALTO, ANCHO} from '../util';
import type {V3} from '../coco/base';

export type Vista = {pos: V3; mira: V3; fov: number; /** píxeles que sube el centro de interés */ sube?: number; rueda?: number};
/** arma la cámara; con sube, el punto que mira queda más arriba de la mitad de la pantalla */
export function camaraDe(v: Vista, w = ANCHO, h = ALTO) {
	const c = new THREE.PerspectiveCamera(v.fov, w / h, 0.1, 120);
	c.position.set(...v.pos);
	c.lookAt(...v.mira);
	if (v.rueda) c.rotateZ(v.rueda);
	if (v.sube) c.setViewOffset(w, h, 0, v.sube, w, h);
	c.updateProjectionMatrix();
	c.updateMatrixWorld(true);
	return c;
}
export function aPantalla(c: THREE.PerspectiveCamera, p: V3, w = ANCHO, h = ALTO): [number, number] {
	const v = new THREE.Vector3(...p).project(c);
	return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}
