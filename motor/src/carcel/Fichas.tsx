import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {useFuentes} from '../banco/Fichas';
import type {Postura} from '../banco/monito';
import {ALTO, ANCHO} from '../util';
import {aparato, Chucho, cuchara, Doble, Ganso, Latido, manojo, MemoPreso, Rejas, tejido, ventosa} from './elenco';

/* Presentación del elenco del escape: una ficha por personaje, en una sola imagen vertical. */

const TINTA = '#1A1512';
type Ficha = {nombre: string; papel: string; fondo: string; luz: string};
const FICHAS: Ficha[] = [
	{nombre: 'Memo Mañas', papel: 'ya preso, y con un plan malísimo', fondo: '#8E63DB', luz: '#B797F2'},
	{nombre: 'Don Chucho', papel: 'el compa de celda que teje', fondo: '#E98A3A', luz: '#FFC98F'},
	{nombre: 'Directora Rejas', papel: 'la que manda en la cárcel', fondo: '#2E9E96', luz: '#86DDCF'},
	{nombre: 'Sargento Graznido', papel: 'el ganso guardia', fondo: '#3F7BE0', luz: '#94BDFF'},
	{nombre: 'Inge Latido', papel: 'oye tu corazón escondido', fondo: '#E8648F', luz: '#FFB3CB'},
	{nombre: 'El Doble', papel: 'el muñeco de la cama', fondo: '#4DB36A', luz: '#A5E8AE'},
];
const MARGEN = 30;
const ANCHOF = (ANCHO - MARGEN * 3) / 2;
const ALTOF = 534;
const ARRIBA = 230;
const PX = 218;
const lugar = (i: number) => ({x: MARGEN + (i % 2) * (ANCHOF + MARGEN), y: ARRIBA + Math.floor(i / 2) * (ALTOF + 28)});

const Monitos: React.FC = () => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const size = useThree((s) => s.size);
	const raiz = useMemo(() => {
		const g = new THREE.Group();
		const donde = (i: number, dx: number, dy = 0) => {
			const l = lugar(i);
			return [(l.x + ANCHOF / 2 + dx - ANCHO / 2) / PX, (ALTO / 2 - (l.y + ALTOF - 116 + dy)) / PX] as const;
		};
		const pone = (i: number, m: {g: THREE.Group; poner: (q: any, c: THREE.Vector3) => void; sombra?: THREE.Mesh}, q: Postura & Record<string, unknown>, k = 1, dx = 0, dy = 0) => {
			const [x, y] = donde(i, dx, dy);
			m.poner({...q, x, y, escala: k}, new THREE.Vector3(x, 1, 50));
			if (m.sombra) m.sombra.visible = false;
			g.add(m.g);
		};
		const memo = new MemoPreso();
		memo.enD.add(cuchara(memo.p, 1.15));
		pone(0, memo, {manoI: [-0.3, -0.16], formaI: 'abierta', giroI: 0.5, manoD: [0.3, 0.3], formaD: 'puno', objD: -0.25, curva: -0.12, cadera: 0.03, cejas: -0.7, gesto: 1, boca: 0.4, mira: 0.12, cabeza: -0.08, pieI: [-0.17, 0], pieD: [0.17, 0]}, 0.98, -14);
		const ch = new Chucho();
		ch.enD.add(tejido(ch.p, 0.5));
		pone(1, ch, {manoI: [0.05, -0.2], formaI: 'puno', manoD: [-0.02, -0.17], formaD: 'puno', objD: 0.1, curva: 0.06, gesto: 0.8, ojos: 'feliz', cejasSuben: 0.9, cabeza: 0.09, mira: 0.05, pieI: [-0.14, 0], pieD: [0.14, 0]}, 1.1, 6);
		const re = new Rejas();
		re.enD.add(manojo(re.p, 1.1));
		pone(2, re, {manoI: [-0.05, -0.3], formaI: 'puno', manoD: [0.3, 0.12], formaD: 'puno', curva: 0.1, cadera: 0.05, cejas: -0.7, gesto: 0.25, mira: -0.1, cabeza: -0.05, ojoD: 'normal', pieI: [-0.13, 0], pieD: [0.16, 0]}, 0.9, -8);
		const ga = new Ganso();
		pone(3, ga, {mira: 1, pico: 1, bravo: 1, alas: 0.62, estira: [0.05, 0.02]} as never, 1.52, -30, 0);
		const la = new Latido();
		la.enD.add(aparato(la.p));
		la.enI.add(ventosa(la.p));
		pone(4, la, {manoI: [-0.32, 0.08], formaI: 'puno', objI: 0.2, manoD: [0.2, -0.05], formaD: 'sostiene', curva: -0.08, gesto: 1, boca: 0.5, cabeza: 0.09, mira: 0.1, ojoI: 'feliz', ojoD: 'normal'}, 0.98, -4);
		const [dx, dy] = donde(5, 0);
		const db = new Doble();
		db.poner({x: dx, y: dy, escala: 0.97, giro: 0.03, cabeza: 0.07}, new THREE.Vector3(dx, 1, 50));
		db.sombra.visible = false;
		g.add(db.g);
		return g;
	}, []);
	useLayoutEffect(() => {
		const d = 50;
		camera.position.set(0, 0, d);
		camera.lookAt(0, 0, 0);
		camera.fov = (2 * Math.atan(ALTO / PX / 2 / d) * 180) / Math.PI;
		camera.near = 40;
		camera.far = 60;
		camera.aspect = size.width / size.height;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
	});
	return <primitive object={raiz} />;
};

export const Fichas: React.FC = () => {
	const listas = useFuentes();
	const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#1B2440, #2A1F48)'}}>
			{FICHAS.map((f, i) => {
				const l = lugar(i);
				return <div key={i} style={{position: 'absolute', left: l.x, top: l.y, width: ANCHOF, height: ALTOF, borderRadius: 36, border: `7px solid ${TINTA}`, boxSizing: 'border-box', background: `radial-gradient(circle at 50% 42%, ${f.luz} 0%, ${f.fondo} 74%)`, boxShadow: '0 12px 0 rgba(0,0,0,0.35)'}} />;
			})}
			<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} gl={{antialias: true, alpha: true}} style={{position: 'absolute'}}>
				<Monitos />
			</ThreeCanvas>
			{listas ? (
				<>
					<div style={{...letra, position: 'absolute', top: 46, width: ANCHO, textAlign: 'center', fontSize: 40, fontWeight: 700, color: '#BFC6E8'}}>Memo, parte 2 · personajes</div>
					<div style={{...letra, position: 'absolute', top: 98, width: ANCHO, textAlign: 'center', fontSize: 80, lineHeight: 1, color: '#fff', letterSpacing: -2}}>
						El escape <span style={{color: '#FFC93C'}}>imposible</span>
					</div>
					{FICHAS.map((f, i) => {
						const l = lugar(i);
						return (
							<div key={i} style={{position: 'absolute', left: l.x + 7, top: l.y + ALTOF - 101, width: ANCHOF - 14, height: 94, background: TINTA, borderRadius: '0 0 28px 28px', textAlign: 'center'}}>
								<div style={{...letra, fontSize: 43, lineHeight: '50px', color: '#fff', marginTop: 4, letterSpacing: -0.8}}>{f.nombre}</div>
								<div style={{...letra, fontWeight: 700, fontSize: 26.5, lineHeight: '30px', color: f.luz}}>{f.papel}</div>
							</div>
						);
					})}
				</>
			) : null}
		</AbsoluteFill>
	);
};
