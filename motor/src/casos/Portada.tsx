import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {camaraDe, type Vista} from '../banco/camaraFija';
import {useFuentes} from '../banco/Fichas';
import {Destellos} from '../carcel/utileria';
import {ALTO, ANCHO, FPS} from '../util';
import {MemoCaso, Niebla, Princesa} from './elenco';
import {NOCHE} from './escenas/base';
import {Jardin} from './lugares';
import {Lupa, Resplandor} from './utileria';

/* Portada del caso 1: Memo con la corona puesta, el Inspector con su ojote y la princesa a gritos. */

const VISTA: Vista = {pos: [0.02, 1.5, 6.35], mira: [0.02, 1.36, 0.9], fov: 44, sube: 40};

const Cuadro: React.FC<{cam: THREE.PerspectiveCamera; t: number}> = ({cam, t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const lugar = new Jardin();
		const memo = new MemoCaso();
		const niebla = new Niebla();
		const princesa = new Princesa();
		const lupa = new Lupa(niebla.p, 0.24);
		niebla.enD.add(lupa.g);
		memo.enI.add(memo.costal.g);
		const rayos = new Resplandor('#FFE27A', 1.9, 16);
		const brillos = new Destellos(16, 21, 0.9, 0.7);
		raiz.add(lugar.raiz, memo.g, niebla.g, princesa.g, rayos.g, brillos.c.mesh);
		return {raiz, lugar, memo, niebla, princesa, lupa, rayos, brillos};
	}, []);
	useLayoutEffect(() => {
		scene.fog = o.lugar.niebla;
		fijar(camera, cam);
		const c = cam.position;
		o.lugar.poner(t, false);
		o.memo.descubre(1);
		o.memo.costal.g.visible = true;
		o.memo.poner({x: 0.08, z: 1.35, escala: 1.08, manoI: [-0.3, -0.02], formaI: 'puno', objI: 0.08, manoD: [0.4, 0.04], formaD: 'abierta', giroD: -0.5, ojos: 'susto', pupila: [-0.8, 0.1], cejas: 0.8, cejasSuben: 1, gesto: 0.9, boca: 0.55, anchoBoca: 0.13, cabeza: 0.05, hombros: 0.05, curva: 0.05, tono: NOCHE}, c);
		o.lupa.ve(1, 0.4, 0);
		o.niebla.poner({x: -0.74, z: 0.72, escala: 0.98, mira: 0.3, manoD: [0.06, 0.17], formaD: 'puno', manoI: [-0.32, 0.26], formaI: 'senala', cejas: -0.7, gesto: 0.5, boca: 0.5, curva: 0.08, cabeza: 0.05, tono: NOCHE}, c);
		o.niebla.vida(0.4, 1, 0.5);
		o.princesa.peinado(1);
		o.princesa.poner({x: 0.88, z: 0.55, escala: 0.98, mira: -0.2, manoI: [-0.3, 0.42], formaI: 'abierta', manoD: [0.3, 0.42], formaD: 'abierta', ojos: 'susto', cejas: 0.9, cejasSuben: 1, gesto: -0.7, boca: 1, anchoBoca: 0.15, curva: -0.1, cabeza: 0.06, tono: NOCHE}, c);
		o.memo.corona.updateWorldMatrix(true, false);
		const m = new THREE.Vector3().setFromMatrixPosition(o.memo.corona.matrixWorld);
		o.rayos.g.position.set(m.x, m.y - 0.3, 0.2);
		o.rayos.poner(t, 0.9);
		o.brillos.poner(t, [m.x, m.y + 0.1, m.z + 0.12], 1);
	});
	return <primitive object={o.raiz} />;
};

/** deja la cámara de la escena igual a la que se pidió */
export const fijar = (camera: THREE.PerspectiveCamera, cam: THREE.PerspectiveCamera) => {
	camera.position.copy(cam.position);
	camera.quaternion.copy(cam.quaternion);
	camera.fov = cam.fov;
	camera.near = cam.near;
	camera.far = cam.far;
	camera.view = cam.view ? {...cam.view} : null;
	camera.updateProjectionMatrix();
	camera.updateMatrixWorld(true);
};

/** lo que se repite en todas las portadas: «¿Fue Memo?», el número del caso y su nombre */
export const MarcoPortada: React.FC<{caso: number; nombre: React.ReactNode; fondo?: string; children: React.ReactNode}> = ({caso, nombre, fondo = '#1C1A5A', children}) => {
	const listas = useFuentes();
	const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, whiteSpace: 'nowrap', position: 'absolute', left: 0, width: ANCHO, textAlign: 'center', WebkitTextStroke: '26px #1A1512', paintOrder: 'stroke fill'};
	return (
		<AbsoluteFill style={{backgroundColor: fondo}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true}}>
					{children}
				</ThreeCanvas>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 56%, rgba(20,8,40,0.5) 100%)'}} />
			{listas ? (
				<>
					<div style={{...letra, top: 150, fontSize: 208, lineHeight: 0.92, letterSpacing: -7, color: '#fff', transform: 'rotate(-3deg)', textShadow: '0 14px 0 rgba(0,0,0,0.35)'}}>
						¿Fue
						<br />
						<span style={{color: '#FFD23F', fontSize: 238}}>Memo?</span>
					</div>
					<div style={{...letra, WebkitTextStroke: '0', top: 1496, display: 'flex', justifyContent: 'center'}}>
						<div style={{background: '#C2385A', color: '#fff', border: '9px solid #1A1512', borderRadius: 26, fontSize: 62, padding: '10px 34px 14px', transform: 'rotate(-3deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>CASO {caso}</div>
					</div>
					<div style={{...letra, top: 1612, fontSize: 84, letterSpacing: -2, color: '#fff', WebkitTextStroke: '20px #1A1512'}}>{nombre}</div>
				</>
			) : null}
		</AbsoluteFill>
	);
};

export const Portada: React.FC = () => {
	const t = useCurrentFrame() / FPS + 1.3;
	return (
		<MarcoPortada
			caso={1}
			nombre={
				<>
					Las <span style={{color: '#9FF0FF', position: 'relative', zIndex: 1}}>joyas</span> de la princesa
				</>
			}
		>
			<Cuadro cam={camaraDe(VISTA)} t={t} />
		</MarcoPortada>
	);
};
