import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {armarCamara} from '../../banco/camara';
import {useFuentes} from '../../banco/Fichas';
import type {Lugar} from '../../banco/escenarios';
import type {V3} from '../../coco/base';
import {ALTO, ANCHO} from '../../util';
import {Niebla} from '../elenco';
import {PU} from '../utileria';
import {Peruggia, Pintor} from './elenco';
import {Gioconda} from './gioconda';
import {Buhardilla, EstudioFoto, Galeria, Hotel, Italia, Paris, PEDESTAL, Servicio, Taller} from './lugares';
import {Baul, Fotografo, Vidrio} from './utileria';

/* Foto de cada lugar del caso 2, con alguien para ver el tamaño. */
type Toma = {pos: V3; mira: V3; sube?: number};
const NORMAL: Toma = {pos: [0, 1.6, 6.6], mira: [0, 1.6, -0.4], sube: 60};
const TOMAS: Record<string, Toma> = {servicio: {pos: [-0.3, 1.6, 5.8], mira: [-0.3, 1.45, -0.6]}, puerta: {pos: [3.5, 1.6, 5.6], mira: [3.5, 1.4, -0.6]}, paris: {pos: [0, 1.3, 7.2], mira: [0, 2.0, 0]}, italia: {pos: [0, 1.7, 7.4], mira: [0, 1.9, 0]}};

const Escena: React.FC<{cual: string}> = ({cual}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const {g, l} = useMemo(() => {
		const gr = new THREE.Group();
		const c = new THREE.Vector3(0, 1.6, 6.6);
		const poner = (m: {g: THREE.Group}) => gr.add(m.g);
		const n = new Niebla();
		n.vida(0.3, 0, 0.2);
		const f: Record<string, () => Lugar> = {
			galeria: () => {
				const r = new Galeria();
				r.miran(-0.4, 1.4, 0.8);
				r.cielo(0.12);
				const p = new Pintor();
				p.vuela(0.3, 0.5, 0.05);
				p.poner({x: -0.5, z: 0.5, manoI: [-0.36, 0.3], manoD: [0.36, 0.3], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', boca: 1, gesto: -0.6, anchoBoca: 0.13, cejas: 0.8, cejasSuben: 1}, c);
				poner(p);
				return r;
			},
			foto: () => {
				const r = new EstudioFoto();
				const gi = new Gioconda();
				gi.lentes.visible = true;
				gi.poner({x: PEDESTAL.x, y: PEDESTAL.y + 0.55, z: PEDESTAL.z, manoD: [0.2, 0.3], formaD: 'paz', gesto: 1, boca: 0.3}, c);
				poner(gi);
				const fo = new Fotografo(PU);
				fo.g.position.set(0.66, 0, 0.3);
				fo.poner(0.4, 0.8);
				gr.add(fo.g);
				return r;
			},
			paris: () => {
				n.poner({x: 0.1, z: 1.2, manoI: [-0.24, 0.1], formaI: 'senala', cejas: -0.4}, c);
				poner(n);
				return new Paris();
			},
			servicio: () => {
				n.poner({x: -0.9, z: 0.5, manoD: [0.3, 0.1], formaD: 'senala', cejas: -0.4}, c);
				poner(n);
				const v = new Vidrio(PU);
				v.g.position.set(0.2, 0.75, -0.2);
				v.g.rotation.z = -0.3;
				v.brilla(1);
				gr.add(v.g);
				return new Servicio();
			},
			puerta: () => {
				const r = new Servicio();
				const p = new Peruggia();
				p.carga(true);
				p.misterio.visible = true;
				p.poner({x: 3.2, z: -0.4, manoD: [0.4, 0]}, c);
				poner(p);
				return r;
			},
			taller: () => {
				const r = new Taller();
				r.poner(0.5, 0);
				return r;
			},
			taller2: () => {
				const r = new Taller();
				r.poner(1, 1);
				return r;
			},
			italia: () => {
				const r = new Italia();
				r.poner(1);
				const gi = new Gioconda();
				gi.lentes.visible = gi.panuelo.visible = true;
				gi.poner({x: 0, y: 1.5, z: 0.15, escala: 0.9, manoD: [0.26, 0.2]}, c, false);
				poner(gi);
				return r;
			},
			hotel: () => {
				const p = new Peruggia();
				p.misterio.visible = true;
				p.muestra(1);
				p.ella.pintar({ojoD: 'feliz', gesto: 1, manoD: [0.26, 0.22], formaD: 'abierta'}, false);
				p.poner({x: 0.3, z: 0.4, manoI: [-0.3, -0.15], manoD: [0.3, -0.15], formaI: 'junta', formaD: 'junta'}, c);
				poner(p);
				return new Hotel();
			},
			buhardilla: () => {
				const b = new Baul();
				b.abre(1, 0.6);
				b.g.position.set(0.1, 0, 0.2);
				gr.add(b.g);
				const gi = new Gioconda();
				gi.poner({x: 0.1, y: 0.85, z: 0.2, escala: 0.95, manoD: [0.0, 0.12], formaD: 'senala'}, c, false);
				poner(gi);
				return new Buhardilla();
			},
		};
		const lu = f[cual]();
		gr.add(lu.raiz);
		return {g: gr, l: lu};
	}, [cual]);
	useLayoutEffect(() => {
		const q = {...NORMAL, ...(TOMAS[cual] ?? {})};
		const cam = armarCamara({pos: q.pos, mira: q.mira, fov: 44, sube: q.sube ?? 60, rueda: 0});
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
export const Sets2: React.FC<{cual: string}> = ({cual}) => {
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
