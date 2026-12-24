import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {useFuentes} from '../banco/Fichas';
import type {Postura} from '../banco/monito';
import {ALTO, ANCHO} from '../util';
import {Cocinera, Guardia, Jean, MemoCaso, Natalia, Niebla, Polari, Princesa, Principe} from './elenco';
import {llave, Lupa, MaquinaNiebla, Paraguas, plumero, Vela} from './utileria';

/* Presentación del elenco del caso 1: una ficha por personaje, en una sola imagen vertical. */

const TINTA = '#1A1512';
const FICHAS = [
	{nombre: 'Inspector Niebla', papel: 'trae su propia niebla', fondo: '#4B5FC0', luz: '#9FB2FF'},
	{nombre: 'La princesa', papel: 'le robaron 75 joyas', fondo: '#E8648F', luz: '#FFB9CF'},
	{nombre: 'Natalia', papel: 'la de la única llave', fondo: '#2FA38C', luz: '#9BE8D2'},
	{nombre: 'El príncipe', papel: 'debe hasta la risa', fondo: '#F08A2C', luz: '#FFD09A'},
	{nombre: 'Jean', papel: 'el vecino que lo cuenta todo', fondo: '#5C9BE0', luz: '#B9DCFF'},
	{nombre: 'Polari', papel: '¿por qué trae paraguas si no llueve?', fondo: '#7D52CC', luz: '#C3A6F5'},
];
const MARGEN = 30;
const ANCHOF = (ANCHO - MARGEN * 3) / 2;
const ALTOF = 534;
const ARRIBA = 230;
const PX = 206;
const lugar = (i: number) => ({x: MARGEN + (i % 2) * (ANCHOF + MARGEN), y: ARRIBA + Math.floor(i / 2) * (ALTOF + 28)});

const Monitos: React.FC<{modo: string}> = ({modo}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const size = useThree((s) => s.size);
	const raiz = useMemo(() => {
		const g = new THREE.Group();
		const pone = (i: number, m: {g: THREE.Group; poner: (q: Postura, c: THREE.Vector3) => void; sombra?: THREE.Mesh}, q: Postura, k = 1, dx = 0, dy = 0) => {
			const l = lugar(i);
			const x = (l.x + ANCHOF / 2 + dx - ANCHO / 2) / PX;
			const y = (ALTO / 2 - (l.y + ALTOF - 112 + dy)) / PX;
			m.poner({...q, x, y, escala: k}, new THREE.Vector3(x, 1, 50));
			if (m.sombra) m.sombra.visible = false;
			g.add(m.g);
		};
		if (modo === 'extra') {
			const memo = new MemoCaso();
			memo.descubre(1);
			pone(0, memo, {manoI: [-0.3, 0.2], formaI: 'abierta', manoD: [0.3, 0.2], formaD: 'abierta', gesto: 1, boca: 0.5, ojos: 'susto', cabeza: 0.05}, 0.95);
			pone(1, new Guardia(), {manoI: [-0.1, -0.5], manoD: [0.2, 0.34], formaD: 'junta', gesto: 0.2, cabeza: 0.03}, 0.92);
			pone(2, new Cocinera(), {manoI: [-0.3, -0.05], formaI: 'abierta', manoD: [0.3, -0.05], formaD: 'abierta', gesto: 1, boca: 0.4}, 1.05);
			const pr = new Princesa();
			pr.peinado(1);
			pone(3, pr, {manoI: [-0.32, 0.26], formaI: 'abierta', manoD: [0.32, 0.26], formaD: 'abierta', gesto: -0.4, boca: 1, anchoBoca: 0.13, ojos: 'susto', cejas: 0.8, cejasSuben: 1}, 0.86);
			const ni = new Niebla();
			ni.vida(0.4, 1, 1);
			const lu = new Lupa(ni.p, 0.23);
			lu.ve(1, 0.2, 0);
			ni.enD.add(lu.g);
			pone(4, ni, {manoD: [0.03, 0.16], formaD: 'puno', manoI: [-0.42, 0.12], formaI: 'senala', gesto: 0.5, boca: 0.6, cejas: -0.5, curva: 0.08}, 0.84);
			const po = new Polari();
			const pa = new Paraguas(po.p);
			pa.abre(1);
			po.enD.add(pa.g);
			pone(5, po, {manoD: [0.12, 0.1], formaD: 'puno', manoI: [-0.3, 0.1], formaI: 'puno', ojos: 'susto', gesto: -0.6, boca: 0.5, cejas: 0.9}, 0.86);
			return g;
		}
		const ni = new Niebla();
		ni.vida(0.4, 0.3, 0.42);
		const lu = new Lupa(ni.p, 0.2);
		ni.enD.add(lu.g);
		const mq = new MaquinaNiebla(ni.p);
		pone(0, ni, {manoD: [0.26, 0.08], formaD: 'puno', objD: -0.2, manoI: [-0.2, -0.02], formaI: 'senala', gesto: 0.6, cejas: -0.5, curva: 0.06, cabeza: -0.04, mira: 0.1, pieI: [-0.13, 0], pieD: [0.15, 0]}, 0.86, 18);
		mq.g.position.set(ni.g.position.x - 0.78, ni.g.position.y, 0.05);
		mq.g.scale.setScalar(0.9);
		g.add(mq.g);
		const pr = new Princesa();
		pone(1, pr, {manoI: [-0.3, -0.12], formaI: 'abierta', manoD: [0.1, 0.05], formaD: 'junta', gesto: 0.9, boca: 0.2, cabeza: 0.08, curva: -0.06, mira: -0.1}, 0.94);
		const na = new Natalia();
		na.enD.add(llave(na.p, 1.15));
		na.enI.add(plumero(na.p));
		pone(2, na, {manoD: [0.24, 0.26], formaD: 'puno', manoI: [-0.26, -0.1], formaI: 'puno', objI: 0.5, gesto: 0.7, boca: 0.3, cejasSuben: 0.8, cabeza: -0.07, curva: 0.05}, 1.08);
		const gu = new Principe();
		gu.sinDinero(1);
		pone(3, gu, {manoI: [-0.34, 0.02], formaI: 'abierta', giroI: 0.5, manoD: [0.34, 0.02], formaD: 'abierta', giroD: -0.5, hombros: 0.03, cejas: 0.8, cejasSuben: 0.6, gesto: 0.3, boca: 0.15, cabeza: 0.1}, 0.93);
		const je = new Jean();
		const ve = new Vela(je.p);
		ve.llama.poner(0.3);
		je.enI.add(ve.g);
		pone(4, je, {manoI: [-0.28, -0.02], formaI: 'puno', manoD: [-0.02, 0.18], formaD: 'junta', brazoDFrente: false, gesto: 0.7, boca: 0.35, cejasSuben: 1, cabeza: -0.1, curva: -0.1, mira: -0.2}, 1.05);
		const po = new Polari();
		const pa = new Paraguas(po.p);
		po.enD.add(pa.g);
		pone(5, po, {manoD: [0.16, -0.22], formaD: 'puno', objD: 2.7, manoI: [-0.22, 0.02], formaI: 'pulgar', gesto: 0.8, boca: 0.0, cejas: 0.4, cejasSuben: 0.4, mira: -0.25, curva: -0.04}, 0.98);
		return g;
	}, [modo]);
	useLayoutEffect(() => {
		const d = 50;
		camera.position.set(0, 0, d);
		camera.quaternion.identity();
		camera.fov = (2 * Math.atan(ALTO / PX / 2 / d) * 180) / Math.PI;
		camera.aspect = size.width / size.height;
		camera.near = 10;
		camera.far = 100;
		camera.updateProjectionMatrix();
	});
	return <primitive object={raiz} />;
};

export const Fichas: React.FC<{modo?: string}> = ({modo = 'ficha'}) => {
	const listas = useFuentes();
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#2A2560, #6A3F9E)', fontFamily: 'InterDisplay', fontWeight: 900, color: '#fff'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 38, textAlign: 'center', fontSize: 104, lineHeight: 1, letterSpacing: -4, textShadow: `0 8px 0 ${TINTA}`, WebkitTextStroke: `3px ${TINTA}`}}>¿FUE MEMO?</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 152, textAlign: 'center', fontSize: 42, letterSpacing: -0.5}}>Caso 1 · Las joyas de la princesa</div>
			{FICHAS.map((f, i) => {
				const l = lugar(i);
				return <div key={i} style={{position: 'absolute', left: l.x, top: l.y, width: ANCHOF, height: ALTOF, borderRadius: 34, border: `8px solid ${TINTA}`, boxSizing: 'border-box', background: `radial-gradient(circle at 50% 42%, ${f.luz}, ${f.fondo} 78%)`}} />;
			})}
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat gl={{antialias: true}}>
					<Monitos modo={modo} />
				</ThreeCanvas>
			) : null}
			{modo === 'ficha'
				? FICHAS.map((f, i) => {
						const l = lugar(i);
						return (
							<div key={i} style={{position: 'absolute', left: l.x + 8, top: l.y + ALTOF - 104, width: ANCHOF - 16, height: 96, background: TINTA, borderRadius: '0 0 26px 26px', textAlign: 'center'}}>
								<div style={{fontSize: 44, lineHeight: 1, marginTop: 12, color: '#FFD23F', letterSpacing: -1}}>{f.nombre}</div>
								<div style={{fontSize: 24, lineHeight: 1, marginTop: 8, fontWeight: 700}}>{f.papel}</div>
							</div>
						);
					})
				: null}
		</AbsoluteFill>
	);
};
