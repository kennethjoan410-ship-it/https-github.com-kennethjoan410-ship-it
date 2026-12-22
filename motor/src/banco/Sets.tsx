import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {ALTO, ANCHO} from '../util';
import {camaraDe, type Vista} from './camaraFija';
import {Galleta, Goyo, Memo, Paz, Pipo, Desconocido} from './elenco';
import {Calle, Callejon, Campo, Comisaria, Edificio, type Lugar, Monitores, PISO2} from './escenarios';
import {useFuentes} from './Fichas';

/* Prueba de escenarios: cada lugar vacío o con alguien parado, para revisar medidas y colores. */

const VISTAS: Record<string, Vista> = {
	monitores: {pos: [0, 1.9, 8.2], mira: [0, 2.2, -1], fov: 36, sube: 60},
	comisaria: {pos: [0.1, 1.7, 5.6], mira: [0.1, 1.5, -0.5], fov: 40, sube: 120},
	calle: {pos: [0.4, 1.7, 8.4], mira: [0.4, 1.7, -1], fov: 42, sube: 120},
	callejon: {pos: [0, 1.7, 5.8], mira: [0, 1.35, -0.6], fov: 44, sube: 120},
	campo: {pos: [0, 2.4, 9], mira: [0, 2.4, 0], fov: 40, sube: 60},
	edificio: {pos: [0, 3.0, 10.2], mira: [0, 2.95, -1], fov: 36, sube: 60},
};

const Mesa: React.FC<{cual: string; k: number}> = ({cual, k}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const cam = camaraDe(VISTAS[cual]);
		const c = cam.position;
		let l: Lugar;
		if (cual === 'monitores') {
			const m = new Monitores();
			m.poner(k);
			const g = new Goyo();
			g.poner({x: -0.2, z: 1.2}, c);
			raiz.add(g.g);
			l = m;
		} else if (cual === 'comisaria') {
			const m = new Comisaria();
			m.prender(k);
			const p = new Paz();
			p.poner({x: 0, z: -0.35}, c);
			const g = new Galleta();
			g.poner({x: -0.9, z: 1.2}, c);
			raiz.add(p.g, g.g);
			l = m;
		} else if (cual === 'calle') {
			const m = new Calle();
			m.abrir(k);
			const p = new Memo(true);
			p.poner({x: 1.4, z: 0.3}, c);
			raiz.add(p.g);
			l = m;
		} else if (cual === 'callejon') {
			const m = new Callejon();
			const p = new Memo(true);
			p.poner({x: 0, y: -0.35 + 0.35 * k, z: 0}, c);
			m.tapa.position.y = 1.5;
			raiz.add(p.g);
			l = m;
		} else if (cual === 'campo') {
			const m = new Campo();
			m.cero.position.set(0.5, 1.2, -0.4);
			const p = new Pipo();
			p.poner({x: -0.9, z: 0}, c);
			raiz.add(p.g);
			l = m;
		} else {
			const m = new Edificio();
			m.pintar(k, 1, 0);
			const p = new Memo();
			p.poner({x: -0.35, z: -0.7}, c);
			const d = new Desconocido();
			d.poner({x: -0.55, y: PISO2, z: -0.7}, c);
			raiz.add(p.g, d.g);
			l = m;
		}
		raiz.add(l.raiz);
		return {raiz, l, cam};
	}, [cual, k]);
	useLayoutEffect(() => {
		scene.fog = o.l.niebla;
		camera.position.copy(o.cam.position);
		camera.quaternion.copy(o.cam.quaternion);
		camera.fov = o.cam.fov;
		camera.near = o.cam.near;
		camera.far = o.cam.far;
		camera.view = o.cam.view ? {...o.cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
	});
	return <primitive object={o.raiz} />;
};

export const Sets: React.FC<{cual: string; k: number}> = ({cual, k}) => {
	const listas = useFuentes();
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true}}>
					<Mesa cual={cual} k={k} />
				</ThreeCanvas>
			) : null}
		</AbsoluteFill>
	);
};
