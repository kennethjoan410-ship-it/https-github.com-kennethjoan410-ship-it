import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {camaraDe, type Vista} from '../banco/camaraFija';
import {useFuentes} from '../banco/Fichas';
import type {Lugar} from '../banco/escenarios';
import {ALTO, ANCHO} from '../util';
import {Chucho, Doble, MemoPreso} from './elenco';
import {CAMA, Celda} from './lugares/celda';
import {Camion} from './lugares/camion';
import {Mar, MUELLE} from './lugares/mar';
import {Patio} from './lugares/patio';
import {Playa} from './lugares/playa';
import {Salida} from './lugares/salida';

/* Los lugares solos, con alguien parado para ver el tamaño: node especiales/carcel/fotos.mjs */

type Caso = {hacer: () => {l: Lugar; poner: (c: THREE.Vector3) => void}; vista: Vista};
const CASOS: Record<string, Caso> = {
	celda: {
		vista: {pos: [0.1, 1.9, 6.9], mira: [0, 1.95, -0.8], fov: 46, sube: 60},
		hacer: () => {
			const l = new Celda();
			const m = new MemoPreso();
			const u = new Chucho();
			const d = new Doble();
			l.raiz.add(m.g, u.g, d.g);
			return {
				l,
				poner: (c) => {
					m.poner({x: 1.05, z: 0.7, manoI: [-0.4, 0.05], formaI: 'abierta', manoD: [0.2, 0.1], formaD: 'pulgar', gesto: 1, mira: -0.4}, c);
					u.poner({x: -0.75, y: CAMA.alto, z: CAMA.z, baja: 0.27, pieI: [0.12, 0.02], pieD: [-0.12, 0.02], manoI: [0.12, -0.2], manoD: [-0.1, -0.2], formaI: 'puno', formaD: 'puno'}, c);
					u.sombra.visible = false;
					d.poner({x: -0.02, y: CAMA.bajo + 0.2, z: CAMA.z, giro: -Math.PI / 2, cabeza: 0}, c);
					d.sombra.visible = false;
				},
			};
		},
	},
	noche: {
		vista: {pos: [0.1, 1.9, 6.9], mira: [0, 1.95, -0.8], fov: 46, sube: 60},
		hacer: () => {
			const l = new Celda();
			l.luz(1);
			l.puerta(0.9);
			return {l, poner: () => undefined};
		},
	},
	camion: {
		vista: {pos: [-0.1, 1.75, 8.6], mira: [-0.1, 1.85, 0], fov: 46, sube: 80},
		hacer: () => {
			const l = new Camion();
			const m = new MemoPreso();
			l.raiz.add(m.g);
			l.poner(3, 0, 1, 0);
			l.tapa.visible = false;
			return {l, poner: (c) => {
				m.poner({x: -0.86, y: 0.76, z: -0.42, manoI: [-0.38, 0.2], formaI: 'abierta', manoD: [0.38, 0.2], formaD: 'abierta', gesto: 1}, c);
				m.sombra.visible = false;
			}};
		},
	},
	patio: {
		vista: {pos: [0, 1.7, 7.2], mira: [0, 1.75, -0.8], fov: 46, sube: 80},
		hacer: () => {
			const l = new Patio();
			const m = new MemoPreso();
			l.raiz.add(m.g);
			return {l, poner: (c) => m.poner({x: 0, z: 0.6, gesto: 1}, c)};
		},
	},
	mar: {
		vista: {pos: [0, 1.9, 7.4], mira: [0, 1.95, -0.8], fov: 46, sube: 80},
		hacer: () => {
			const l = new Mar();
			const m = new MemoPreso();
			l.raiz.add(m.g);
			l.poner(1.2, 36, 9, 1);
			return {l, poner: (c) => m.poner({x: MUELLE[0], y: MUELLE[1], z: MUELLE[2], gesto: 1}, c)};
		},
	},
	ola: {
		vista: {pos: [0, 1.9, 7.4], mira: [0, 1.95, -0.8], fov: 46, sube: 80},
		hacer: () => {
			const l = new Mar();
			l.poner(1.2, 36, 0.4, 1);
			return {l, poner: () => undefined};
		},
	},
	playa: {
		vista: {pos: [0, 1.8, 7.4], mira: [0, 1.9, -0.8], fov: 46, sube: 80},
		hacer: () => {
			const l = new Playa();
			const m = new MemoPreso();
			l.raiz.add(m.g);
			l.poner(1);
			l.calendario.g.visible = true;
			l.calendario.poner(3.4);
			return {l, poner: (c) => m.poner({x: 0, z: 0.4, gesto: 1}, c)};
		},
	},
	salida: {
		vista: {pos: [0, 1.7, 7.4], mira: [0, 1.95, -0.8], fov: 46, sube: 80},
		hacer: () => {
			const l = new Salida();
			const m = new MemoPreso();
			l.raiz.add(m.g);
			l.poner(1, 0.35);
			return {l, poner: (c) => m.poner({x: 0, z: -1.7, gesto: 1}, c)};
		},
	},
};

const Escena: React.FC<{cual: string; cam: THREE.PerspectiveCamera}> = ({cual, cam}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => CASOS[cual].hacer(), [cual]);
	useLayoutEffect(() => {
		scene.fog = o.l.niebla;
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		o.poner(cam.position);
	});
	return <primitive object={o.l.raiz} />;
};
export const Sets: React.FC<{cual: string}> = ({cual}) => {
	const listas = useFuentes();
	const cam = camaraDe(CASOS[cual].vista);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true}}>
					<Escena cual={cual} cam={cam} />
				</ThreeCanvas>
			) : null}
		</AbsoluteFill>
	);
};
