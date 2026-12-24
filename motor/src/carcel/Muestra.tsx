import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {aPantalla, camaraDe, type Vista} from '../banco/camaraFija';
import {useFuentes} from '../banco/Fichas';
import type {P2} from '../banco/figuras';
import {Globo} from '../coco/letreros';
import {ALTO, ANCHO, FPS} from '../util';
import {Bufanda} from './bufanda';
import {agujas, Chucho, Ganso, MemoPreso} from './elenco';
import {Muro, VENTANA, ZM} from './muro';

/* Cuadro del arranque: sirvió de muestra y es la portada del video. */

const VISTA: Vista = {pos: [0.25, 2.3, 8.6], mira: [0.0, 2.5, -0.8], fov: 45, sube: 290};
const MEMO = {x: -0.36, y: 1.1, z: -0.72};

const Escena: React.FC<{cam: THREE.PerspectiveCamera}> = ({cam}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const muro = new Muro();
		const memo = new MemoPreso();
		const chucho = new Chucho();
		const buf = new Bufanda(0.19);
		const jefe = new Ganso();
		const tropa = [new Ganso(false), new Ganso(false), new Ganso(false)];
		const agu = agujas(chucho.p);
		raiz.add(muro.raiz, memo.g, chucho.g, buf.g, agu, jefe.g, ...tropa.map((x) => x.g));
		return {raiz, muro, memo, chucho, buf, agu, jefe, tropa};
	}, []);
	useLayoutEffect(() => {
		scene.fog = o.muro.niebla;
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		const c = cam.position;
		o.muro.reflector.poner(MEMO.x + 0.06, MEMO.y + 1.12, 1.2, 1);
		const [vx, vy] = VENTANA;
		o.chucho.poner({x: vx - 0.17, y: vy - 1.06, z: ZM - 0.4, escala: 1.0, manoI: [0.2, -0.06], formaI: 'puno', manoD: [0.16, -0.02], formaD: 'puno', ojos: 'normal', pupila: [-0.2, -1], cejasSuben: 1.2, cejas: 0.4, gesto: 0.5, cabeza: -0.1}, c);
		o.chucho.sombra.visible = false;
		// la bufanda sale de las agujas, pasa por la mano de Memo y cuelga
		const zb = MEMO.z - 0.03;
		const A: P2 = [vx + 0.3, vy - 0.2];
		const mano: P2 = [MEMO.x + 0.345, MEMO.y + 1.52];
		const ps: P2[] = [];
		for (let i = 0; i <= 16; i++) {
			const k = i / 16;
			ps.push([A[0] + (mano[0] - A[0]) * k + 0.035 * Math.sin(k * Math.PI), A[1] + (mano[1] - A[1]) * k]);
		}
		for (let i = 1; i <= 24; i++) {
			const k = i / 24;
			ps.push([mano[0] + 0.09 * Math.sin(k * 5.4) + 0.1 * k, mano[1] - 1.95 * k]);
		}
		o.buf.g.position.set(0, 0, zb);
		o.buf.poner(ps);
		o.agu.position.set(A[0], A[1], zb + 0.004);
		o.agu.scale.setScalar(1.15);
		o.memo.poner({...MEMO, manoD: [0.22, 0.46], formaD: 'puno', manoI: [-0.37, 0.04], codoI: [-0.3, -1], formaI: 'pulgar', giroI: 0.35, curva: -0.14, cadera: -0.02, giro: 0.05, boca: 1, gesto: 1, cejas: -0.5, cabeza: -0.1, mira: 0.1, pieI: [-0.27, 0.16], pieGiroI: 0.5, pieD: [0.2, 0.05], pieGiroD: -0.45}, c);
		o.memo.sombra.visible = false;
		o.jefe.poner({x: 1.04, z: 0.72, escala: 1.12, mira: -1, pico: 1, bravo: 1, alas: 0.85, estira: [0.0, 0.1], cabeza: 0.32}, c);
		o.tropa[0].poner({x: -1.42, z: 0.35, escala: 0.98, mira: 1, pico: 0.8, bravo: 1, alas: 0.5, estira: [0.0, 0.1], cabeza: 0.35}, c);
		o.tropa[1].poner({x: -0.62, z: -0.3, escala: 0.9, mira: 1, pico: 0.3, bravo: 1, estira: [-0.02, 0.1], cabeza: 0.4}, c);
		o.tropa[2].poner({x: 0.28, z: -0.45, escala: 0.88, mira: -1, pico: 0.9, bravo: 1, alas: 0.3, estira: [-0.02, 0.08], cabeza: 0.3}, c);
	});
	return <primitive object={o.raiz} />;
};

export const Muestra: React.FC = () => {
	const t = useCurrentFrame() / FPS + 1;
	const listas = useFuentes();
	const cam = camaraDe(VISTA);
	const boca = aPantalla(cam, [MEMO.x, MEMO.y + 1.45, MEMO.z]);
	const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{backgroundColor: '#1C1A5A'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true}}>
					<Escena cam={cam} />
				</ThreeCanvas>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(20,8,40,0.4) 100%)'}} />
			{listas ? (
				<>
					<div style={{...letra, position: 'absolute', left: 34, top: 142, fontSize: 38, color: '#1A1512', background: '#FFC93C', border: '7px solid #1A1512', borderRadius: 22, padding: '8px 24px', transform: 'rotate(-4deg)'}}>MEMO, PARTE 2</div>
					<Globo t={t} desde={0} hasta={99} x={846} y={640} cola={[boca[0] + 96, boca[1] + 26]} tam={80} grito>
						¡Ya me
						<br />
						<span style={{color: '#E0263C'}}>escapé</span>!
					</Globo>
					<div style={{...letra, position: 'absolute', left: 0, width: ANCHO, top: 1392, textAlign: 'center', fontSize: 82, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '18px #1A1512', paintOrder: 'stroke fill', letterSpacing: -1}}>
						¿Escaparse de la <span style={{color: '#FFC93C', position: 'relative', zIndex: 1, marginRight: 9}}>cárcel</span>?
						<br />
						Hoy es casi <span style={{color: '#FF5D5D'}}>imposible</span>
					</div>
				</>
			) : null}
		</AbsoluteFill>
	);
};
