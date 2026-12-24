import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {armarCamara} from '../banco/camara';
import {useFuentes} from '../banco/Fichas';
import type {Lugar} from '../banco/escenarios';
import {ALTO, ANCHO} from '../util';
import {Niebla, Princesa} from './elenco';
import {Fila, Jardin, Muelle, Pension, Recamara, Salon} from './lugares';

/* Foto de cada lugar vacío, con dos personajes para ver el tamaño. */
const Escena: React.FC<{cual: string}> = ({cual}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const {g, l} = useMemo(() => {
		const f: Record<string, () => Lugar> = {
			recamara: () => {
				const r = new Recamara();
				r.poner(0.4);
				return r;
			},
			jardin: () => new Jardin(),
			salon: () => new Salon(),
			fila: () => {
				const r = new Fila();
				r.poner([1, 1, 1, 1]);
				return r;
			},
			pension: () => {
				const r = new Pension();
				r.poner(0, 0.8);
				return r;
			},
			muelle: () => {
				const r = new Muelle();
				r.poner(0.5);
				return r;
			},
		};
		const lu = f[cual]();
		const gr = new THREE.Group();
		gr.add(lu.raiz);
		const n = new Niebla();
		n.vida(0.3, 0, 0.3);
		const c = new THREE.Vector3(0, 2, 8);
		n.poner({x: -0.55, z: 0.4, manoI: [-0.24, 0.1], formaI: 'senala', cejas: -0.4}, c);
		const p = new Princesa();
		p.poner({x: 0.55, z: 0.4, manoI: [-0.3, 0.2], manoD: [0.3, 0.2], formaI: 'abierta', formaD: 'abierta', gesto: 0.8, boca: 0.3}, c);
		gr.add(n.g, p.g);
		return {g: gr, l: lu};
	}, [cual]);
	useLayoutEffect(() => {
		const cam = armarCamara({pos: [0, 1.9, 7.6], mira: [0, 1.85, -0.4], fov: 45, sube: 100, rueda: 0});
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		scene.fog = l.niebla;
	});
	return <primitive object={g} />;
};
export const Sets: React.FC<{cual: string}> = ({cual}) => {
	const listas = useFuentes();
	return (
		<AbsoluteFill style={{backgroundColor: '#1C1A5A'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat shadows="percentage" gl={{antialias: true}}>
					<Escena cual={cual} />
				</ThreeCanvas>
			) : null}
		</AbsoluteFill>
	);
};
