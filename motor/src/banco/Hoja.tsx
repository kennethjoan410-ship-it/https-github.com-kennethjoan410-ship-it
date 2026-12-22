import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {FPS} from '../util';
import {Candado, Chelo, Desconocido, Galleta, Goyo, Memo, Paz, Pipo, taza, Tencha} from './elenco';
import type {Postura} from './monito';

/* Hoja de prueba: todos los personajes en fila, para revisarlos de cerca. */

const Mesa: React.FC<{t: number; cara: string}> = ({t, cara}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const {raiz, poner} = useMemo(() => {
		const raiz = new THREE.Group();
		const memo = new Memo();
		const chelo = new Chelo();
		const cand = new Candado();
		const goyo = new Goyo();
		const paz = new Paz();
		const gall = new Galleta();
		const ten = new Tencha();
		const pipo = new Pipo();
		const des = new Desconocido();
		memo.enD.add(memo.costal.g);
		const tz = taza(chelo.p);
		chelo.enD.add(tz);
		ten.enD.add(ten.baston);
		ten.enI.add(ten.bolsa);
		pipo.enD.add(pipo.paleta);
		des.enD.add(des.celular);
		raiz.add(memo.g, chelo.g, cand.g, goyo.g, paz.g, gall.g, ten.g, pipo.g, des.g);
		const piso = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({color: '#CBBFA8'}));
		piso.rotation.x = -Math.PI / 2;
		raiz.add(piso);
		const poner = (cam: THREE.Vector3) => {
			const b: Postura = cara === 'habla' ? {boca: 0.75, gesto: 0.7, mira: 0.7} : cara === 'susto' ? {ojos: 'susto', boca: 0.8, gesto: -0.4, cejas: 0.8, cejasSuben: 1} : cara === 'malo' ? {cejas: -1, gesto: -0.6, mira: -0.8} : cara === 'dormido' ? {ojos: 'dormido', gesto: 0.1} : {};
			memo.poner({x: -4.0, ...b, manoD: [0.2, -0.36], manoI: [-0.3, 0.3], dedoI: 1.9, codoI: -1}, cam);
			chelo.poner({x: -3.0, ...b, manoD: [0.18, -0.16], codoD: 1}, cam);
			cand.poner({x: -2.0, ...b}, cam);
			goyo.poner({x: -0.95, ...b}, cam);
			goyo.dormir(cara === 'dormido' ? 1 : 0);
			paz.poner({x: 0.2, ...b, manoI: [-0.14, -0.2], codoI: -1}, cam);
			gall.poner({x: 1.12, cola: Math.sin(t * 9), boca: cara === 'habla' ? 1 : 0, feliz: cara === 'normal'}, cam);
			ten.poner({x: 2.1, ...b, manoD: [0.13, -0.3], manoI: [-0.12, -0.3]}, cam);
			pipo.poner({x: 2.95, ...b, manoD: [0.17, 0.02], codoD: 1}, cam);
			des.poner({x: 3.95, ...b, manoD: [0.19, 0.04], codoD: 1}, cam);
		};
		return {raiz, poner};
	}, [cara, t]);
	useLayoutEffect(() => {
		camera.position.set(0, 1.25, 10);
		camera.lookAt(0, 0.86, 0);
		camera.fov = 29;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		poner(camera.position);
	});
	return <primitive object={raiz} />;
};

export const Hoja: React.FC<{cara: string}> = ({cara}) => {
	const t = useCurrentFrame() / FPS;
	return (
		<AbsoluteFill style={{backgroundColor: '#E9DFCB'}}>
			<ThreeCanvas width={2400} height={1080} flat dpr={1} gl={{antialias: true}}>
				<Mesa t={t} cara={cara} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
