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
import {Billete} from './billete';
import {Abuelito, Agente, Juez, MemoDulce, Nino, Tendera} from './elenco';
import {Baldio, Cine, Ciudad, Depto, ESTRADO, Juzgado, MOSTRADOR, Oficina, Tienda, TIENDAS, Ventana} from './lugares';
import {Balanza, Camarita, Carrito, galletas, Helado, mazo, Taxi} from './utileria';

/* Foto de cada lugar del caso 3, con alguien para ver el tamaño. */
type Toma = {pos: V3; mira: V3; sube?: number};
const NORMAL: Toma = {pos: [0, 1.6, 6.6], mira: [0, 1.6, -0.4], sube: 60};
const TOMAS: Record<string, Toma> = {
	ciudad: {pos: [-3.4, 1.5, 6.4], mira: [-3.0, 1.9, 0]},
	carrito: {pos: [-5.6, 1.5, 6.0], mira: [-5.6, 1.4, 0]},
	tiendas: {pos: [4.1, 1.6, 8.6], mira: [4.1, 1.5, 0]},
	ventana: {pos: [0, 1.6, 5.4], mira: [0, 1.55, 0]},
	baldio: {pos: [0, 1.4, 6.2], mira: [0, 1.4, 0]},
	depto: {pos: [0, 1.4, 6.0], mira: [0, 1.3, -0.4]},
	juzgado: {pos: [0, 1.6, 6.8], mira: [0, 1.7, -0.4]},
	cine: {pos: [0, 1.4, 7.0], mira: [0, 1.9, 0]},
};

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
			tienda: () => {
				const r = new Tienda();
				r.poner(0.3, 0.4, 1);
				const te = new Tendera();
				te.brinca(1, 0.3);
				te.poner({x: 0, z: -0.35, y: 0.18, manoI: [-0.34, 0.3], manoD: [0.34, 0.3], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', boca: 1, gesto: -0.5, anchoBoca: 0.12, cejas: 0.8, cejasSuben: 1}, c);
				poner(te);
				const b = new Billete();
				b.poner({x: 0.05, y: MOSTRADOR + 0.3, z: 0.62, escala: 0.9, gesto: -0.4, manoI: [-0.1, -0.12], formaI: 'puno', manoD: [0.05, 0.24], formaD: 'abierta'}, c);
				poner(b);
				return r;
			},
			ciudad: () => {
				n.poner({x: -2.7, z: 0.6, manoI: [-0.24, 0.1], formaI: 'senala', cejas: -0.4}, c);
				poner(n);
				const r = new Ciudad();
				r.poner(0);
				const tx = new Taxi(PU);
				tx.poner(-4.4, 1.7, 0.2, 0.9);
				gr.add(tx.g);
				return r;
			},
			carrito: () => {
				const r = new Ciudad();
				r.poner(0);
				const ca = new Carrito(PU);
				ca.g.position.set(-6.2, 0, 0.1);
				gr.add(ca.g);
				const m = new MemoDulce();
				m.embarra(true);
				const h = new Helado(PU);
				m.enD.add(h.g);
				m.poner({x: -5.1, z: 0.6, manoI: [-0.2, -0.2], manoD: [0.02, 0.1], formaD: 'sostiene', gesto: 1}, c);
				poner(m);
				return r;
			},
			tiendas: () => {
				n.poner({x: TIENDAS[1], z: 1.0, manoI: [-0.24, 0.1], formaI: 'senala', cejas: -0.4}, c);
				poner(n);
				const r = new Ciudad();
				r.poner(0);
				return r;
			},
			ventana: () => {
				const r = new Ventana();
				r.poner(0.4);
				return r;
			},
			oficina: () => {
				const r = new Oficina();
				r.poner(1.3);
				const a = new Agente();
				a.barba(0.2);
				a.poner({x: -0.3, z: 0.05, y: 0.16, manoI: [-0.2, 0], manoD: [0.3, 0.1], formaD: 'senala'}, c);
				poner(a);
				return r;
			},
			oficina2: () => {
				const r = new Oficina();
				r.poner(9.9);
				const a = new Agente();
				a.barba(1);
				a.poner({x: -0.3, z: 0.05, y: 0.16, manoI: [-0.2, 0], manoD: [0.3, 0.1], formaD: 'senala'}, c);
				poner(a);
				return r;
			},
			baldio: () => {
				const r = new Baldio();
				r.poner(0.5);
				[0, 1, 2].forEach((i) => {
					const m = new Nino(i as 0 | 1 | 2);
					m.vida(0.2);
					m.poner({x: -0.7 + i * 0.7, z: 0.4, manoI: [-0.2, 0.1], manoD: [0.2, 0.2], formaD: 'abierta', gesto: 1, boca: 0.5}, c);
					poner(m);
				});
				return r;
			},
			depto: () => {
				const r = new Depto();
				r.poner(0.3, 1);
				const a = new Abuelito();
				a.aureola.visible = a.lentesCine.visible = false;
				a.poner({x: 0, z: -0.25, manoI: [0.02, -0.12], formaI: 'junta', manoD: [-0.02, -0.12], formaD: 'junta', ojos: 'feliz', gesto: 1}, c);
				poner(a);
				const ga = galletas(PU);
				ga.position.set(0, 0.42, 0.02);
				gr.add(ga);
				return r;
			},
			depto2: () => {
				const r = new Depto();
				r.poner(0.3, 0);
				const a = new Agente();
				a.poner({x: -0.62, z: 0.5, manoI: [-0.2, -0.1], manoD: [0.3, 0.1], formaD: 'puno'}, c);
				poner(a);
				n.poner({x: 0.62, z: 0.7, manoI: [-0.24, 0.1], formaI: 'senala', cejas: -0.4}, c);
				poner(n);
				return r;
			},
			juzgado: () => {
				const r = new Juzgado();
				const j = new Juez();
				const mz = mazo(PU);
				j.enD.add(mz);
				j.poner({x: 0, y: ESTRADO.y, z: ESTRADO.z, manoI: [-0.24, 0], formaI: 'puno', manoD: [0.3, 0.3], formaD: 'sostiene', gesto: -0.4}, c);
				poner(j);
				const a = new Abuelito();
				a.aureola.visible = a.lentesCine.visible = false;
				a.poner({x: -0.5, z: 0.6, manoI: [-0.2, 0], manoD: [0.2, 0.1], formaD: 'abierta', gesto: 1}, c);
				poner(a);
				return r;
			},
			cine: () => {
				const r = new Cine();
				r.poner(0.3);
				const a = new Abuelito();
				a.aureola.visible = false;
				a.poner({x: -0.35, z: 0.6, manoI: [-0.3, 0.12], formaI: 'abierta', manoD: [0.2, 0.2], formaD: 'paz', gesto: 1, boca: 0.4}, c);
				poner(a);
				const b = new Billete();
				b.lentes.visible = true;
				b.poner({x: 0.5, y: Billete.PIES * 0.7, z: 0.7, escala: 0.7, anda: 0.3, gesto: 1, manoI: [-0.1, -0.12], formaI: 'puno', manoD: [0.05, 0.24], formaD: 'abierta'}, c);
				poner(b);
				for (const l of [-1, 1]) {
					const ca = new Camarita(PU, l as 1 | -1);
					ca.poner(l > 0 ? 1 : 0);
					ca.g.position.set(l * 1.15, 0.5, 1.6);
					gr.add(ca.g);
				}
				return r;
			},
			balanza: () => {
				const r = new Cine();
				r.poner(0.3);
				const b = new Balanza(PU);
				b.poner(1);
				b.g.position.set(0, 0, 1.4);
				gr.add(b.g);
				return r;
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
export const Sets3: React.FC<{cual: string}> = ({cual}) => {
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
