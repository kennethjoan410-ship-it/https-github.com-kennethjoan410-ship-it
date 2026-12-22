import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {ALTO, ANCHO} from '../util';
import {Candado, Chelo, Desconocido, Galleta, Goyo, Memo, Paz, Pipo, taza, Tencha} from './elenco';
import type {Postura} from './monito';

/* Presentación del elenco: una ficha por personaje, en una sola imagen vertical. */

const TINTA = '#1A1512';
let fuentes: Promise<void> | null = null;
export function cargarFuentes() {
	if (!fuentes)
		fuentes = Promise.all([
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Black.otf')})`, {weight: '900'}).load(),
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Bold.otf')})`, {weight: '700'}).load(),
		]).then((fs) => fs.forEach((f) => document.fonts.add(f)));
	return fuentes;
}
export function useFuentes() {
	const [listas, setListas] = useState(false);
	const [h] = useState(() => delayRender('Cargando letras'));
	useEffect(() => {
		cargarFuentes()
			.then(() => {
				setListas(true);
				continueRender(h);
			})
			.catch((e) => cancelRender(e));
	}, [h]);
	return listas;
}

type Ficha = {nombre: string; papel: string; fondo: string; luz: string; letra?: string};
const FICHAS: Ficha[] = [
	{nombre: 'Memo Mañas', papel: 'el ladrón, protagonista', fondo: '#8E63DB', luz: '#B797F2'},
	{nombre: 'Doña Chelo', papel: 'la cajera', fondo: '#26A79C', luz: '#6FD6C8'},
	{nombre: 'Lic. Candado', papel: 'el gerente', fondo: '#E8505B', luz: '#FF9A93'},
	{nombre: 'Don Goyo', papel: 'el guardia que lo cuenta', fondo: '#F0A43A', luz: '#FFD38A'},
	{nombre: 'Agente Paz', papel: 'la policía', fondo: '#3F7BE0', luz: '#8FB8FF'},
	{nombre: 'Galleta', papel: 'la perrita rastreadora', fondo: '#4DB36A', luz: '#9BE3A6'},
	{nombre: 'Doña Tencha', papel: 'la clienta brava', fondo: '#EE7BA3', luz: '#FFB9D0'},
	{nombre: 'Pipo', papel: 'el niño del marcador', fondo: '#F2C230', luz: '#FFE68A'},
	{nombre: '“Desconocido”', papel: 'el que llama por teléfono', fondo: '#3B3A5C', luz: '#6C6AA0', letra: '#B9B7EE'},
];
const MARGEN = 30;
const ANCHOF = (ANCHO - MARGEN * 4) / 3;
const ALTOF = 520;
const ARRIBA = 236;
const lugar = (i: number) => ({x: MARGEN + (i % 3) * (ANCHOF + MARGEN), y: ARRIBA + Math.floor(i / 3) * (ALTOF + MARGEN)});

const Monitos: React.FC = () => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const size = useThree((s) => s.size);
	const raiz = useMemo(() => {
		const g = new THREE.Group();
		const px = 205; // píxeles por metro
		const pone = (i: number, m: {g: THREE.Group; poner: (q: any, c: THREE.Vector3) => void; sombra?: THREE.Mesh}, q: Postura & Record<string, unknown>, k = 1, dx = 0) => {
			const l = lugar(i);
			const x = (l.x + ANCHOF / 2 + dx - ANCHO / 2) / px;
			const y = (ALTO / 2 - (l.y + ALTOF - 118)) / px;
			m.poner({...q, x, y, escala: k}, new THREE.Vector3(x, 1, 50));
			g.add(m.g);
		};
		const memo = new Memo();
		memo.enD.add(memo.costal.g);
		memo.costal.g.scale.setScalar(0.86);
		pone(0, memo, {manoD: [0.2, -0.27], manoI: [-0.33, 0.2], codoI: 1, dedoI: 1.75, cejas: -0.7, gesto: 0.9, boca: 0.42, mira: 0.12, cabeza: -0.05, pieI: [-0.13, 0], pieD: [0.12, 0]}, 0.98, -20);
		const chelo = new Chelo();
		chelo.enD.add(taza(chelo.p));
		pone(1, chelo, {manoD: [0.2, -0.12], codoD: 1, manoI: [-0.13, -0.24], codoI: -1, gesto: 0.8, mira: 0.1, cabeza: 0.05}, 1.08);
		const cand = new Candado();
		pone(2, cand, {manoI: [-0.15, -0.3], codoI: -1, manoD: [0.27, 0.2], codoD: -1, dedoD: 1.45, gesto: 0.5, mira: -0.15, cejasSuben: 0.8}, 0.9);
		const goyo = new Goyo();
		pone(3, goyo, {ojoI: 'dormido', ojoD: 'normal', gesto: 0.5, manoI: [-0.07, -0.33], manoD: [0.07, -0.33], codoI: -1, codoD: 1, cabeza: -0.06, pupila: [-0.3, 0]}, 1.02);
		goyo.dormir(0.75);
		const paz = new Paz();
		pone(4, paz, {manoI: [-0.12, -0.28], codoI: -1, manoD: [0.235, 0.36], codoD: -1, gesto: 0.9, mira: 0.1, cabeza: 0.04}, 0.99);
		paz.ondear(0.2);
		const gall = new Galleta();
		pone(5, gall, {boca: 1, cola: 0.5, feliz: false, mira: 1, cabeza: 0.08} as never, 1.36, -16);
		const ten = new Tencha();
		ten.baston.scale.setScalar(1.0);
		ten.enD.add(ten.baston);
		ten.enI.add(ten.bolsa);
		pone(6, ten, {manoI: [-0.17, -0.2], codoI: -1, manoD: [0.17, -0.14], codoD: 1, cejas: -0.9, gesto: -0.7, mira: 0.1, cejasSuben: -0.4}, 1.24);
		const pipo = new Pipo();
		pipo.enD.add(pipo.paleta);
		pone(7, pipo, {manoD: [0.2, 0.0], codoD: 1, manoI: [-0.25, 0.17], codoI: 1, gesto: 1, boca: 0.5, ojos: 'normal', cabeza: 0.07}, 1.4);
		const des = new Desconocido();
		des.enD.add(des.celular);
		pone(8, des, {manoD: [0.27, 0.06], codoD: -1, manoI: [-0.16, -0.22], codoI: -1, gesto: 1, boca: 0, cejas: -1, cabeza: -0.06, anchoBoca: 0.1}, 1.08);
		return g;
	}, []);
	useLayoutEffect(() => {
		// vista plana: un metro son siempre 205 píxeles
		const alto = ALTO / 205;
		const d = 50;
		camera.position.set(0, 0, d);
		camera.lookAt(0, 0, 0);
		camera.fov = (2 * Math.atan(alto / 2 / d) * 180) / Math.PI;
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
				return <div key={i} style={{position: 'absolute', left: l.x, top: l.y, width: ANCHOF, height: ALTOF, borderRadius: 34, border: `7px solid ${TINTA}`, boxSizing: 'border-box', background: `radial-gradient(circle at 50% 42%, ${f.luz} 0%, ${f.fondo} 72%)`, boxShadow: '0 12px 0 rgba(0,0,0,0.35)'}} />;
			})}
			<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} gl={{antialias: true, alpha: true}} style={{position: 'absolute'}}>
				<Monitos />
			</ThreeCanvas>
			{listas ? (
				<>
					<div style={{...letra, position: 'absolute', top: 50, width: ANCHO, textAlign: 'center', fontSize: 40, fontWeight: 700, color: '#BFC6E8'}}>Personajes nuevos</div>
					<div style={{...letra, position: 'absolute', top: 102, width: ANCHO, textAlign: 'center', fontSize: 80, lineHeight: 1, color: '#fff', letterSpacing: -2}}>
						El robo <span style={{color: '#FFC93C'}}>imposible</span>
					</div>
					{FICHAS.map((f, i) => {
						const l = lugar(i);
						return (
							<div key={i} style={{position: 'absolute', left: l.x + 7, top: l.y + ALTOF - 101, width: ANCHOF - 14, height: 94, background: TINTA, borderRadius: '0 0 26px 26px', textAlign: 'center'}}>
								<div style={{...letra, fontSize: 38, lineHeight: '46px', color: '#fff', marginTop: 5, letterSpacing: -0.8}}>{f.nombre}</div>
								<div style={{...letra, fontWeight: 700, fontSize: 24.5, lineHeight: '30px', color: f.letra ?? f.luz}}>{f.papel}</div>
							</div>
						);
					})}
				</>
			) : null}
		</AbsoluteFill>
	);
};
