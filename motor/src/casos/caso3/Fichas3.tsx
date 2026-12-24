import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {useFuentes} from '../../banco/Fichas';
import type {Postura} from '../../banco/monito';
import {ALTO, ANCHO} from '../../util';
import {Abuelito, Agente, Embozado, Heladero, Impresor, Juez, MemoDulce, Nino, Tendera} from './elenco';
import {Billete, type PoseB} from './billete';

/* Presentación del elenco del caso 3: una ficha por personaje, en una sola imagen vertical. */

const TINTA = '#1A1512';
type Ficha = {nombre: string; papel: string; fondo: string; luz: string};
const nada = (ns: string[]): Ficha[] => ns.map((n) => ({nombre: n, papel: '', fondo: '#5C7FD0', luz: '#CFE0FF'}));
const FICHAS: Record<string, Ficha[]> = {
	ficha: [
		{nombre: 'El billete', papel: 'falso, feo… ¡y muy sentido!', fondo: '#3FA35C', luz: '#C9F2C0'},
		{nombre: 'La tendera', papel: 'la que recibió el billete', fondo: '#2F8FC4', luz: '#BDE6FF'},
		{nombre: 'El agente', papel: 'lo buscó… un buen rato', fondo: '#C98A2B', luz: '#FFDC9A'},
		{nombre: 'El impresor', papel: 'manos llenas de tinta', fondo: '#C2486A', luz: '#FFB3C4'},
		{nombre: 'El abuelito', papel: 'no rompe un plato', fondo: '#E8648F', luz: '#FFD0DE'},
		{nombre: 'Los niños', papel: 'juegan donde no deben', fondo: '#4B6FD0', luz: '#B4CBFF'},
		{nombre: 'El juez', papel: 'pone una multa rarísima', fondo: '#7D52CC', luz: '#D2BBFF'},
		{nombre: 'El heladero', papel: 'le vendió un helado a Memo', fondo: '#2FA39A', luz: '#B5F2E6'},
	],
	prueba: nada(['Tendera grito', 'Agente barba', 'Agente lentes', 'Embozado', 'Abuelito ángel', 'Abuelito cine', 'Juez pasmado', 'Memo crema']),
	billete: nada(['culpable', 'ofendido', 'feliz', 'saluda', 'patitas', 'cine', 'pena', 'dormido']),
};
const MARGEN = 30;
const ANCHOF = (ANCHO - MARGEN * 3) / 2;
const ALTOF = 398;
const ARRIBA = 212;
const PX = 172;
const lugar = (i: number) => ({x: MARGEN + (i % 2) * (ANCHOF + MARGEN), y: ARRIBA + Math.floor(i / 2) * (ALTOF + 22)});

const Monitos: React.FC<{modo: string}> = ({modo}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const size = useThree((s) => s.size);
	const raiz = useMemo(() => {
		const g = new THREE.Group();
		const pone = (i: number, m: {g: THREE.Group; poner: (q: Postura, c: THREE.Vector3, si?: boolean) => void; sombra?: THREE.Mesh}, q: PoseB, k = 1, dx = 0, dy = 0, si?: boolean) => {
			const l = lugar(i);
			const x = (l.x + ANCHOF / 2 + dx - ANCHO / 2) / PX;
			const y = (ALTO / 2 - (l.y + ALTOF - (modo === 'billete' ? 225 : 88) + dy)) / PX;
			m.poner({...q, x, y, escala: k}, new THREE.Vector3(x, 1, 50), si);
			if (m.sombra) m.sombra.visible = false;
			g.add(m.g);
		};
		if (modo === 'billete') {
			const K = 2.2;
			const ps: PoseB[] = [
				{ojos: 'susto', mira: 0.6, pupila: [1, 0], gesto: -0.3, cejas: 0.9, cejasSuben: 1, onda: 0.4, fase: 1},
				{ojos: 'normal', gesto: -0.9, boca: 0.5, cejas: 0.9, llora: 1, fase: 1.4, onda: 0.5, rubor: 1},
				{ojos: 'feliz', gesto: 1, boca: 0.7, onda: 0.3},
				{gesto: 1, boca: 0.4, manoI: [-0.12, -0.16], formaI: 'puno', manoD: [0.05, 0.3], formaD: 'abierta', giro: 0.08},
				{gesto: 0.9, manoI: [0.12, -0.12], formaI: 'puno', manoD: [-0.1, -0.12], formaD: 'puno', anda: 0.7, onda: 0.4, fase: 2, escala: 1},
				{gesto: 1, boca: 0.3, manoI: [-0.1, 0.2], formaI: 'paz', manoD: [0.02, 0.26], formaD: 'pulgar'},
				{ojos: 'dormido', gesto: -0.5, rubor: 1.4, manoI: [0.36, 0.02], formaI: 'abierta', manoD: [-0.36, 0.0], formaD: 'abierta', cejas: 0.8},
				{ojos: 'dormido', gesto: 0.3, cabeza: 0.2, curva: 0.4},
			];
			ps.forEach((q, i) => {
				const m = new Billete();
				if (i === 5) m.lentes.visible = true;
				pone(i, m, q, K * 0.98, 0, 0);
			});
			return g;
		}
		if (modo === 'prueba') {
			const te = new Tendera();
			te.brinca(1, 0.4);
			pone(0, te, {manoI: [-0.34, 0.3], manoD: [0.34, 0.3], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', boca: 1, gesto: -0.5, anchoBoca: 0.12, cejas: 0.8, cejasSuben: 1}, 0.92);
			const a1 = new Agente();
			a1.barba(1);
			pone(1, a1, {manoI: [-0.3, 0.2], manoD: [0.36, 0.3], formaI: 'abierta', formaD: 'abierta', boca: 0.7, gesto: -0.3}, 0.8);
			const a2 = new Agente();
			a2.baja(1);
			a2.barba(0.4);
			pone(2, a2, {ojos: 'susto', manoI: [-0.2, -0.3], manoD: [0.3, 0.1], formaD: 'senala', boca: 0.5, cejasSuben: 1}, 0.8);
			const em = new Embozado();
			em.vida(0.2);
			pone(3, em, {mira: 0.7, pupila: [1, 0], manoI: [-0.2, -0.1], manoD: [0.3, 0.0]}, 1.15);
			const ab = new Abuelito();
			ab.lentesCine.visible = false;
			pone(4, ab, {ojos: 'feliz', gesto: 1, manoI: [-0.1, 0.02], formaI: 'junta', manoD: [0.26, 0.16], formaD: 'senala'}, 1.2);
			const ac = new Abuelito();
			ac.aureola.visible = false;
			pone(5, ac, {gesto: 1, boca: 0.5, manoI: [-0.3, 0.12], formaI: 'abierta', manoD: [0.24, 0.22], formaD: 'paz'}, 1.2);
			const ju = new Juez();
			ju.gesto(1, 0, 1);
			pone(6, ju, {ojos: 'susto', boca: 0.8, gesto: -0.2, manoI: [-0.3, 0.1], manoD: [0.3, 0.1], formaI: 'abierta', formaD: 'abierta'}, 0.86);
			const me = new MemoDulce();
			me.embarra(true);
			pone(7, me, {manoI: [-0.3, -0.05], manoD: [0.2, 0.05], formaD: 'sostiene', gesto: 1, ojos: 'feliz'}, 0.86);
			return g;
		}
		const bi = new Billete();
		pone(0, bi, {gesto: 0.9, boca: 0.4, manoI: [-0.1, -0.14], formaI: 'puno', manoD: [0.04, 0.28], formaD: 'abierta', giro: 0.05, anda: 0.35, onda: 0.25} as PoseB, 1.75, 0, -110);
		pone(1, new Tendera(), {manoI: [-0.2, -0.02], formaI: 'puno', codoI: [-1, 0.2], manoD: [0.32, 0.16], formaD: 'senala', gesto: -0.3, boca: 0.5, cejas: -0.6, cabeza: -0.05}, 0.94);
		const ag = new Agente();
		ag.barba(0.5);
		pone(2, ag, {manoI: [-0.22, -0.12], formaI: 'puno', manoD: [0.3, 0.12], formaD: 'senala', cejas: -0.5, gesto: 0}, 0.82);
		pone(3, new Impresor(), {manoI: [-0.32, 0.2], formaI: 'abierta', manoD: [0.32, 0.2], formaD: 'abierta', gesto: 1, cejasSuben: 0.8, cejas: 0.6, hombros: 0.03, cabeza: 0.05}, 0.94);
		const ab = new Abuelito();
		ab.lentesCine.visible = ab.aureola.visible = false;
		pone(4, ab, {ojos: 'feliz', gesto: 1, manoI: [0.05, -0.05], formaI: 'junta', manoD: [0.26, 0.12], formaD: 'abierta', cabeza: 0.06}, 1.25);
		const n0 = new Nino(0);
		const n1 = new Nino(1);
		const n2 = new Nino(2);
		for (const n of [n0, n1, n2]) n.vida(0.3);
		pone(5, n0, {manoI: [-0.2, 0.18], formaI: 'abierta', manoD: [0.16, -0.1], gesto: 1, boca: 0.6}, 1.02, -165);
		pone(5, n2, {manoI: [-0.2, 0.02], manoD: [0.2, 0.02], ojos: 'feliz'}, 1.02, 2, 6);
		pone(5, n1, {manoI: [-0.14, -0.08], manoD: [0.2, 0.2], formaD: 'abierta', gesto: 1, boca: 0.4}, 1.02, 165);
		const ju = new Juez();
		ju.gesto(0, 0.7);
		pone(6, ju, {manoI: [-0.24, -0.14], formaI: 'puno', manoD: [0.3, 0.24], formaD: 'senala', gesto: -0.5}, 0.88);
		pone(7, new Heladero(), {manoI: [-0.3, 0.16], formaI: 'abierta', manoD: [0.26, 0.02], formaD: 'pulgar', gesto: 1, boca: 0.4}, 0.9);
		return g;
	}, [modo]);
	useLayoutEffect(() => {
		camera.position.set(0, 0, 60);
		camera.fov = (2 * Math.atan(ALTO / PX / 2 / 60) * 180) / Math.PI;
		camera.aspect = size.width / size.height;
		camera.near = 20;
		camera.far = 90;
		camera.lookAt(0, 0, 0);
		camera.updateProjectionMatrix();
	});
	return <primitive object={raiz} />;
};

const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900};
export const Fichas3: React.FC<{modo: string}> = ({modo}) => {
	const listas = useFuentes();
	const fs = FICHAS[modo] ?? FICHAS.ficha;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#2C2A7A, #6A4FC0 55%, #E07FB0)'}}>
			<div style={{...letra, position: 'absolute', top: 44, width: '100%', textAlign: 'center', fontSize: 88, lineHeight: 0.95, letterSpacing: -4, color: '#FFD23F', WebkitTextStroke: `16px ${TINTA}`, paintOrder: 'stroke fill'}}>
				¿FUE MEMO?
				<div style={{fontSize: 46, letterSpacing: -1, color: '#fff', WebkitTextStroke: `10px ${TINTA}`, paintOrder: 'stroke fill', marginTop: 8}}>Caso 3 · El peor falsificador</div>
			</div>
			{fs.map((f, i) => {
				const l = lugar(i);
				return (
					<div key={i} style={{position: 'absolute', left: l.x, top: l.y, width: ANCHOF, height: ALTOF, borderRadius: 34, border: `7px solid ${TINTA}`, background: `radial-gradient(circle at 50% 42%, ${f.luz}, ${f.fondo} 78%)`, boxShadow: '0 9px 0 rgba(0,0,0,0.28)', overflow: 'hidden'}} />
				);
			})}
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat gl={{antialias: true, alpha: true}} style={{position: 'absolute'}}>
					<Monitos modo={modo} />
				</ThreeCanvas>
			) : null}
			{fs.map((f, i) => {
				const l = lugar(i);
				return (
					<div key={i} style={{position: 'absolute', left: l.x + 12, top: l.y + ALTOF - 84, width: ANCHOF - 24, textAlign: 'center'}}>
						<div style={{...letra, display: 'inline-block', background: '#FFFDF4', color: TINTA, border: `6px solid ${TINTA}`, borderRadius: 20, padding: '6px 18px 9px', fontSize: 36, lineHeight: 1, letterSpacing: -1}}>
							{f.nombre}
							{f.papel ? <div style={{fontSize: 24, fontWeight: 800, letterSpacing: -0.4, marginTop: 4, color: '#6A3FA8'}}>{f.papel}</div> : null}
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
