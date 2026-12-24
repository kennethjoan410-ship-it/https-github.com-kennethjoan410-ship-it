import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {useFuentes} from '../../banco/Fichas';
import type {Postura} from '../../banco/monito';
import {ALTO, ANCHO} from '../../util';
import {Anticuario, GuardiaMuseo, Limpiadora, MemoArte, Peruggia, Picasso, Pintor, Plomero, Policia} from './elenco';
import {Gioconda} from './gioconda';

/* Presentación del elenco del caso 2: una ficha por personaje, en una sola imagen vertical. */

const TINTA = '#1A1512';
type Ficha = {nombre: string; papel: string; fondo: string; luz: string};
const FICHAS: Record<string, Ficha[]> = {
	ficha: [
		{nombre: 'La Mona Lisa', papel: 'la que se perdió… ¡y está viva!', fondo: '#3FA38C', luz: '#B9F0D8'},
		{nombre: 'El pintor', papel: 'el primero que se dio cuenta', fondo: '#E8648F', luz: '#FFC2D6'},
		{nombre: 'El guardia', papel: 'cuidaba… con los ojos cerrados', fondo: '#F0A02C', luz: '#FFE0A3'},
		{nombre: 'El plomero', papel: 'le abrió la puerta al ladrón', fondo: '#4B6FD0', luz: '#B4CBFF'},
		{nombre: 'Picasso', papel: 'sospechoso muy famoso', fondo: '#C2486A', luz: '#FFB3C4'},
		{nombre: 'El de la bata', papel: '¿qué lleva ahí escondido?', fondo: '#7D52CC', luz: '#D2BBFF'},
		{nombre: 'El anticuario', papel: 'le ofrecieron el cuadro', fondo: '#C98A2B', luz: '#FFDC9A'},
		{nombre: 'Memo', papel: 'dice que él no fue', fondo: '#5C5FC4', luz: '#BFC2FF'},
	],
	prueba: ['Pintor grito', 'Guardia dormido', 'Plomero', 'Picasso', 'Peruggia', 'Policías', 'Limpiadora', 'Memo camisa'].map((n) => ({nombre: n, papel: '', fondo: '#5C7FD0', luz: '#CFE0FF'})),
	gio: ['normal', 'lentes', 'susto', 'feliz', 'viaje', 'sin marco', 'saluda', 'dormida'].map((n) => ({nombre: n, papel: '', fondo: '#5C7FD0', luz: '#CFE0FF'})),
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
		const pone = (i: number, m: {g: THREE.Group; poner: (q: Postura, c: THREE.Vector3, si?: boolean) => void; sombra?: THREE.Mesh}, q: Postura, k = 1, dx = 0, dy = 0, si?: boolean) => {
			const l = lugar(i);
			const x = (l.x + ANCHOF / 2 + dx - ANCHO / 2) / PX;
			const y = (ALTO / 2 - (l.y + ALTOF - (modo === 'gio' ? 190 : 88) + dy)) / PX;
			m.poner({...q, x, y, escala: k}, new THREE.Vector3(x, 1, 50), si);
			if (m.sombra) m.sombra.visible = false;
			g.add(m.g);
		};
		if (modo === 'gio') {
			const K = 1.55;
			const a = Array.from({length: 8}, () => new Gioconda());
			pone(0, a[0], {}, K);
			a[1].lentes.visible = true;
			pone(1, a[1], {manoD: [0.2, 0.3], formaD: 'paz', gesto: 1, boca: 0.3, cabeza: 0.1}, K, -20);
			pone(2, a[2], {ojos: 'susto', boca: 0.7, gesto: -0.6}, K);
			pone(3, a[3], {ojos: 'feliz', boca: 0.6, gesto: 1, cabeza: -0.1}, K);
			a[4].panuelo.visible = true;
			a[4].lentes.visible = true;
			pone(4, a[4], {gesto: 1, manoD: [0.26, 0.2], formaD: 'abierta'}, K, -20, 0, false);
			pone(5, a[5], {mira: -1, ojos: 'medio', gesto: 0.8}, K, 0, 0, false);
			a[6].flor.visible = true;
			pone(6, a[6], {ojoI: 'feliz', gesto: 1, manoD: [0.05, 0.12], formaD: 'senala'}, K, -20);
			pone(7, a[7], {ojos: 'dormido', gesto: 0.4, cabeza: 0.15}, K);
			return g;
		}
		if (modo === 'prueba') {
			const pi = new Pintor();
			pi.vuela(0.24, 0.4);
			pone(0, pi, {manoI: [-0.36, 0.3], manoD: [0.36, 0.3], formaI: 'abierta', formaD: 'abierta', ojos: 'susto', boca: 1, gesto: -0.6, anchoBoca: 0.13, cejas: 0.8, cejasSuben: 1}, 0.92);
			pone(1, new GuardiaMuseo(), {ojos: 'dormido', cabeza: 0.16, manoI: [0.05, -0.2], formaI: 'junta', manoD: [-0.02, -0.2], formaD: 'junta', boca: 0.3, gesto: -0.4}, 0.95);
			const pl = new Plomero();
			pl.habla(1);
			pone(2, pl, {manoI: [-0.3, 0.3], manoD: [0.36, 0.0], formaI: 'abierta', formaD: 'abierta', boca: 0.8, gesto: 1, cabeza: 0.06}, 0.84);
			pone(3, new Picasso(), {ojos: 'susto', boca: 0.7, gesto: -0.4, manoI: [-0.05, 0.05], formaI: 'abierta', manoD: [0.34, 0.2], formaD: 'abierta', cejas: 0.4, cejasSuben: 1}, 0.95);
			const pe = new Peruggia();
			pe.carga(true);
			pone(4, pe, {gesto: 0.9, mira: 0.5, manoI: [-0.25, -0.2], manoD: [0.28, 0.2], formaD: 'abierta'}, 0.98, -90);
			const p2 = new Peruggia();
			p2.misterio.visible = true;
			pone(4, p2, {manoI: [-0.2, -0.2], manoD: [0.2, -0.2]}, 0.98, 110);
			pone(5, new Policia(false), {manoI: [-0.1, 0.1], manoD: [0.2, -0.2], cejas: -0.5, gesto: 0}, 0.88, -100);
			pone(5, new Policia(true), {manoI: [-0.2, -0.2], manoD: [0.3, 0.3], formaD: 'senala', cejas: -0.5, gesto: 0.4, boca: 0.4}, 0.88, 110);
			pone(6, new Limpiadora(), {manoI: [-0.25, 0.1], manoD: [0.28, 0.2], formaD: 'puno', gesto: 1}, 0.98, -90);
			const an = new Anticuario();
			an.susto(0.6, 0.1);
			pone(6, an, {ojos: 'susto', manoI: [-0.25, 0.1], manoD: [0.28, 0.2], formaD: 'abierta', formaI: 'abierta', gesto: -0.4, boca: 0.4}, 0.95, 110);
			const me = new MemoArte();
			me.esconde(1, 1);
			me.ella.pintar({ojoD: 'feliz', gesto: 1, manoD: [0.26, 0.22], formaD: 'abierta'}, false);
			pone(7, me, {manoI: [-0.3, 0.1], manoD: [0.3, 0.1], formaI: 'abierta', formaD: 'abierta', gesto: 1, mira: -0.5}, 0.86);
			return g;
		}
		const gi = new Gioconda();
		pone(0, gi, {ojoD: 'feliz', gesto: 1, manoD: [0.24, 0.2], formaD: 'abierta', cabeza: 0.06}, 1.45, -20, -100);
		pone(1, new Pintor(), {ojos: 'susto', gesto: -0.5, boca: 0.8, anchoBoca: 0.12, manoI: [-0.3, 0.26], formaI: 'abierta', manoD: [0.32, 0.22], formaD: 'abierta', cejas: 0.8, cejasSuben: 0.8, cabeza: -0.05}, 0.92);
		pone(2, new GuardiaMuseo(), {ojos: 'dormido', cabeza: 0.17, curva: 0.1, manoI: [0.08, -0.17], formaI: 'junta', manoD: [-0.03, -0.2], formaD: 'junta'}, 0.95);
		const pl = new Plomero();
		pl.habla(0.6);
		pone(3, pl, {manoI: [-0.32, 0.12], formaI: 'abierta', manoD: [0.34, 0.12], formaD: 'abierta', hombros: 0.04, boca: 0.5, gesto: 1, cabeza: 0.1, cejasSuben: 0.7}, 0.84);
		pone(4, new Picasso(), {gesto: 0.7, manoI: [-0.02, 0.08], formaI: 'senala', manoD: [0.3, 0.1], formaD: 'abierta', mira: -0.2, cejasSuben: 0.6, cabeza: -0.05}, 0.95);
		const pe = new Peruggia();
		pe.carga(true);
		pe.misterio.visible = true;
		pone(5, pe, {manoI: [-0.32, -0.16], formaI: 'relajada', manoD: [0.32, -0.16], cabeza: 0.06, mira: 0.4}, 0.98);
		const an = new Anticuario();
		pone(6, an, {manoI: [-0.24, 0.16], formaI: 'junta', manoD: [0.32, 0.1], formaD: 'abierta', gesto: 0.8, cejasSuben: 1, cabeza: 0.05}, 0.98);
		const me = new MemoArte();
		me.posa(true);
		pone(7, me, {manoI: [0.08, -0.12], formaI: 'junta', manoD: [-0.03, -0.16], formaD: 'junta', gesto: 0.5, cabeza: 0.05, ojos: 'medio'}, 0.92);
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
export const Fichas2: React.FC<{modo: string}> = ({modo}) => {
	const listas = useFuentes();
	const fs = FICHAS[modo] ?? FICHAS.ficha;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#2C2A7A, #6A4FC0 55%, #E07FB0)'}}>
			<div style={{...letra, position: 'absolute', top: 44, width: '100%', textAlign: 'center', fontSize: 88, lineHeight: 0.95, letterSpacing: -4, color: '#FFD23F', WebkitTextStroke: `16px ${TINTA}`, paintOrder: 'stroke fill'}}>
				¿FUE MEMO?
				<div style={{fontSize: 46, letterSpacing: -1, color: '#fff', WebkitTextStroke: `10px ${TINTA}`, paintOrder: 'stroke fill', marginTop: 8}}>Caso 2 · La Mona Lisa</div>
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
