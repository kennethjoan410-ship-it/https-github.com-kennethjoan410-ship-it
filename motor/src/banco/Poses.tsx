import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Candado, Chelo, Desconocido, Goyo, Memo, Paz, Pipo, taza, Tencha} from './elenco';
import type {Monito, Postura} from './monito';

/* Hoja de poses: el mismo personaje haciendo de todo, para revisar brazos, manos y cuerpo. */

const S: Record<string, Postura[]> = {
	libre: [
		{},
		{manoI: [-0.3, 0.44], manoD: [0.3, 0.42], formaI: 'abierta', formaD: 'abierta', curva: 0.0, boca: 0.9},
		{manoI: [-0.1, -0.5], manoD: [0.46, 0.2], formaD: 'senala', curva: -0.12, cadera: -0.03, cejas: -0.7},
		{manoI: [0.12, -0.27], manoD: [-0.1, -0.2], formaI: 'puno', formaD: 'puno', curva: 0.05},
		{manoI: [-0.07, -0.24], formaI: 'puno', manoD: [0.1, -0.5], curva: 0.14, cadera: 0.045, tronco: -0.05},
		{manoI: [0.08, 0.1], formaI: 'relajada', manoD: [0.02, -0.2], formaD: 'puno', codoD: [1, -0.4], cabeza: 0.08},
		{manoI: [-0.5, -0.1], manoD: [0.5, 0.12], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', curva: -0.16},
		{manoI: [0.24, -0.02], manoD: [0.2, 0.36], formaD: 'pulgar', formaI: 'puno'},
	],
	mas: [
		{manoI: [-0.2, -0.52], manoD: [0.2, -0.52], hombros: 0.05, formaI: 'abierta', formaD: 'abierta', giroI: 1.2, giroD: -1.2},
		{manoI: [-0.24, -0.16], manoD: [0.24, -0.16], formaI: 'abierta', formaD: 'abierta', giroI: -1.0, giroD: 1.0, hombros: 0.03, cejas: 0.8},
		{manoI: [-0.02, 0.24], manoD: [0.02, 0.24], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', boca: 0.9, gesto: -0.4},
		{manoI: [0.03, 0.02], formaI: 'junta', manoD: [0.05, -0.55], cabeza: -0.05, boca: 0.4},
		{manoI: [-0.35, -0.42], manoD: [0.34, -0.42], formaI: 'puno', formaD: 'puno', curva: 0.24, giro: 0.1, pieI: [-0.3, 0], pieD: [0.2, 0.05]},
		{manoI: [-0.05, 0.56], formaI: 'junta', manoD: [0.1, -0.52], curva: -0.1},
		{manoI: [0.1, -0.42], manoD: [-0.1, -0.42], formaI: 'junta', formaD: 'junta', curva: 0.02},
		{manoI: [-0.42, 0.28], manoD: [0.16, 0.5], formaI: 'paz', formaD: 'abierta', curva: 0.18, cadera: 0.05},
	],
};

const Mesa: React.FC<{quien: string; lista: string; solo?: number}> = ({quien, lista, solo}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const {raiz, poner} = useMemo(() => {
		const raiz = new THREE.Group();
		const hazlo = (): Monito => {
			switch (quien) {
				case 'chelo': return new Chelo();
				case 'candado': return new Candado();
				case 'goyo': return new Goyo();
				case 'paz': return new Paz();
				case 'tencha': return new Tencha();
				case 'pipo': return new Pipo();
				case 'desconocido': return new Desconocido();
				default: return new Memo();
			}
		};
		void taza;
		const ps = S[lista] ?? S.libre;
		const todos = quien === 'todos' ? [new Memo(), new Chelo(), new Candado(), new Goyo(), new Paz(), new Tencha(), new Pipo(), new Desconocido()] : ps.map(hazlo);
		todos.forEach((m) => raiz.add(m.g));
		const piso = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({color: '#CBBFA8'}));
		piso.rotation.x = -Math.PI / 2;
		raiz.add(piso);
		const poner = (cam: THREE.Vector3) => todos.forEach((m, i) => m.poner({x: (i - (todos.length - 1) / 2) * 1.28, ...(quien === 'todos' ? (lista === 'mas' ? S.mas[i] : lista === 'libre' ? S.libre[i] : {}) : ps[i])}, cam));
		return {raiz, poner};
	}, [quien, lista]);
	useLayoutEffect(() => {
		const cx = solo === undefined ? 0 : (solo - 3) * 1.28;
		camera.position.set(cx, 1.1, 30);
		camera.lookAt(cx, solo === undefined ? 0.92 : 0.78, 0);
		camera.fov = solo === undefined ? 8.9 : 3.4;
		camera.near = 10;
		camera.far = 60;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		poner(camera.position);
	});
	return <primitive object={raiz} />;
};

export const Poses: React.FC<{quien: string; lista: string; solo?: number}> = ({quien, lista, solo}) => (
	<AbsoluteFill style={{backgroundColor: '#E9DFCB'}}>
		<ThreeCanvas width={2400} height={1080} flat dpr={1} gl={{antialias: true}}>
			<Mesa quien={quien} lista={lista} solo={solo} />
		</ThreeCanvas>
	</AbsoluteFill>
);
