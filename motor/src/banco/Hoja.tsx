import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Actor, type Clave, type Tramo} from './actuar';
import {Memo, Paz} from './elenco';

/* Tira de movimiento: el mismo personaje en momentos seguidos, uno al lado del otro.
   Sirve para revisar que los brazos y los pasos se muevan sueltos. */

const RUTINAS: Record<string, {claves: Clave[]; tramos?: Tramo[]; t0: number; paso: number}> = {
	// saluda, señala, se asusta
	gestos: {
		t0: 0, paso: 0.1,
		claves: [
			{t: 0, q: {}, corte: true},
			{t: 0.2, q: {manoD: [0.32, 0.36], formaD: 'abierta', curva: 0.1, cadera: 0.03, cabeza: 0.08}},
			{t: 0.75, q: {manoD: [0.46, 0.16], formaD: 'senala', manoI: [-0.05, -0.24], formaI: 'puno', curva: -0.1, cadera: -0.03, mira: 0.8, cabeza: 0}},
			{t: 1.35, q: {manoI: [-0.3, 0.4], manoD: [0.3, 0.4], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', curva: 0, y: 0.12, mira: 0, boca: 0.8}, d: 0.06},
			{t: 1.6, q: {y: 0, baja: 0.05}},
		],
	},
	camina: {t0: 0.3, paso: 0.09, claves: [{t: 0, q: {}, corte: true}], tramos: [{t0: 0, t1: 2.4, de: [0, 0], a: [2.6, 0]}]},
	corre: {t0: 0.3, paso: 0.05, claves: [{t: 0, q: {formaI: 'puno', formaD: 'puno'}, corte: true}], tramos: [{t0: 0, t1: 1.4, de: [0, 0], a: [4.6, 0], corre: 1, paso: 0.55}]},
	puntillas: {
		t0: 0.3, paso: 0.12,
		claves: [{t: 0, q: {manoI: [-0.02, -0.12], manoD: [0.16, -0.1], formaI: 'junta', formaD: 'junta', giroI: -0.9, giroD: -0.9, curva: 0.3, cabeza: -0.1, hombros: 0.03, mira: 0.8}, corte: true}],
		tramos: [{t0: 0, t1: 3.2, de: [0, 0], a: [1.7, 0], puntillas: 1, alto: 0.12, paso: 0.3}],
	},
};
const N = 12;

const Mesa: React.FC<{rutina: string; quien: string}> = ({rutina, quien}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const {raiz, poner} = useMemo(() => {
		const raiz = new THREE.Group();
		const r = RUTINAS[rutina];
		const ms = Array.from({length: N}, () => (quien === 'paz' ? new Paz() : new Memo()));
		const a = new Actor(r.claves, {t0: 0, t1: 4, semilla: 3, m: ms[0].m, tramos: r.tramos});
		ms.forEach((m) => raiz.add(m.g));
		const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({color: '#CBBFA8'}));
		piso.rotation.x = -Math.PI / 2;
		raiz.add(piso);
		const poner = (cam: THREE.Vector3) =>
			ms.forEach((m, i) => {
				const q = a.en(r.t0 + i * r.paso);
				// cada uno en su lugar; lo que ya caminó se marca con la distancia
				m.poner({...q, x: ((i % 6) - 2.5) * 1.5 + (rutina === 'gestos' ? 0 : (q.x ?? 0) * 0.0), y: (q.y ?? 0) + (i < 6 ? 2.2 : 0)}, cam);
			});
		return {raiz, poner};
	}, [rutina, quien]);
	useLayoutEffect(() => {
		camera.position.set(0, 1.9, 40);
		camera.lookAt(0, 1.9, 0);
		camera.fov = 6.1;
		camera.near = 10;
		camera.far = 80;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		poner(camera.position);
	});
	return <primitive object={raiz} />;
};

export const Hoja: React.FC<{rutina: string; quien: string}> = ({rutina, quien}) => (
	<AbsoluteFill style={{backgroundColor: '#E9DFCB'}}>
		<ThreeCanvas width={2400} height={1080} flat dpr={1} gl={{antialias: true}}>
			<Mesa rutina={rutina} quien={quien} />
		</ThreeCanvas>
	</AbsoluteFill>
);
