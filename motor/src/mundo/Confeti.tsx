import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ALTO_ESCENARIO, azar} from '../util';

const COLORES = ['#FFD23F', '#3EE07B', '#FF5D8F', '#4FC6FF', '#B57BFF', '#FF8A3D', '#FFFFFF'];

/** Lluvia de confeti alrededor de Chispa para el cierre. */
export const Confeti: React.FC<{t: number; inicio: number}> = ({t, inicio}) => {
	const {m, datos} = useMemo(() => {
		const rnd = azar(404);
		const n = 90;
		const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.2), new THREE.MeshBasicMaterial({color: '#ffffff', side: THREE.DoubleSide}), n);
		const c = new THREE.Color();
		const d = Array.from({length: n}, (_, k) => {
			mesh.setColorAt(k, c.set(COLORES[k % COLORES.length]));
			const a = rnd() * Math.PI * 2;
			const v = 2.2 + rnd() * 3.2;
			return {vx: Math.cos(a) * v * 0.55, vz: Math.sin(a) * v * 0.55, vy: 5 + rnd() * 4.5, giro: rnd() * 6, vel: 4 + rnd() * 8, ret: rnd() * 0.25, fase: rnd() * 6};
		});
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		return {m: mesh, datos: d};
	}, []);
	useLayoutEffect(() => {
		const o = new THREE.Object3D();
		datos.forEach((d, k) => {
			const tt = t - inicio - d.ret;
			if (tt < 0) {
				o.scale.setScalar(0);
			} else {
				// sube rápido, luego cae despacio meciéndose (como papel)
				const caida = Math.min(tt, 0.55);
				const resto = Math.max(0, tt - 0.55);
				const y = ALTO_ESCENARIO + 1.2 + d.vy * caida - 4.5 * caida * caida - 0.9 * resto;
				o.position.set(d.vx * (caida + resto * 0.25) + 0.25 * Math.sin(tt * 3 + d.fase), Math.max(0.05, y), d.vz * (caida + resto * 0.25) + 0.25 * Math.cos(tt * 2.6 + d.fase));
				o.rotation.set(d.giro + tt * d.vel, d.giro * 1.7 + tt * d.vel * 0.7, tt * 2);
				o.scale.setScalar(1);
			}
			o.updateMatrix();
			m.setMatrixAt(k, o.matrix);
		});
		m.instanceMatrix.needsUpdate = true;
	});
	return t >= inicio ? <primitive object={m} /> : null;
};
