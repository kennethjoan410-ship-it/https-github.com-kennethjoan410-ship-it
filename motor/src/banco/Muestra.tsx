import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Globo} from '../coco/letreros';
import {ALTO, ANCHO, FPS} from '../util';
import {aPantalla, camaraDe, type Vista} from './camaraFija';
import {Candado, Chelo, Goyo, Memo, taza, Tencha} from './elenco';
import {useFuentes} from './Fichas';
import {Lobby} from './lobby';

/* Cuadro de muestra: así se vería la primera escena del video. */

const VISTA: Vista = {pos: [-0.25, 1.9, 8.3], mira: [0.22, 1.36, -0.6], fov: 49, sube: 150};
const MEMO = {x: 0.0, z: 2.5};

const Escena: React.FC<{cam: THREE.PerspectiveCamera; t: number}> = ({cam, t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const lob = new Lobby();
		const memo = new Memo();
		memo.enD.add(memo.costal.g);
		const chelo = new Chelo();
		chelo.enD.add(taza(chelo.p));
		const cand = new Candado();
		const goyo = new Goyo();
		const ten = new Tencha();
		ten.enD.add(ten.baston);
		ten.enI.add(ten.bolsa);
		raiz.add(lob.raiz, memo.g, chelo.g, cand.g, goyo.g, ten.g);
		ten.baston.rotation.z = -0.5;
		return {raiz, lob, memo, chelo, cand, goyo, ten};
	}, []);
	useLayoutEffect(() => {
		scene.fog = o.lob.niebla;
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		const c = cam.position;
		o.lob.mirarTodas([MEMO.x, 1.35, MEMO.z], 0);
		o.lob.hora(0.1);
		o.memo.poner({...MEMO, manoI: [-0.38, 0.34], formaI: 'abierta', manoD: [0.4, 0.2], formaD: 'puno', objD: 0.15, curva: -0.06, boca: 1, gesto: 0.9, cejas: -0.7, cabeza: -0.05, pieI: [-0.27, 0], pieD: [0.23, 0], baja: 0.05, mira: 0.05}, c);
		o.chelo.poner({x: -1.62, y: 0.3, z: -2.55, manoD: [0.17, 0.0], formaD: 'sostiene', gesto: 0.2, ojos: 'medio', mira: 0.1}, c);
		o.cand.poner({x: 1.75, z: -3.6, ojos: 'susto', boca: 0.7, gesto: -0.3, manoI: [-0.26, 0.42], manoD: [0.26, 0.42], formaI: 'abierta', formaD: 'abierta', cejas: 0.8, cejasSuben: 1}, c);
		o.goyo.poner({x: 1.42, y: 0, z: 1.05, baja: 0.12, ojoI: 'dormido', ojoD: 'normal', gesto: 0.3, manoI: [0.16, -0.3], manoD: [-0.16, -0.3], formaI: 'junta', formaD: 'junta', cabeza: 0.1, pupila: [-0.9, 0], pieI: [-0.17, 0], pieD: [0.17, 0]}, c);
		o.goyo.dormir(0.9);
		o.ten.poner({x: -1.12, z: 2.15, escala: 1.02, mira: 0.9, cejas: -1, gesto: -0.6, boca: 0.5, manoD: [0.3, 0.14], formaD: 'puno', manoI: [-0.15, -0.24], formaI: 'puno', curva: 0.08}, c);
	});
	void t;
	return <primitive object={o.raiz} />;
};

export const Muestra: React.FC = () => {
	const t = useCurrentFrame() / FPS + 1;
	const listas = useFuentes();
	const cam = camaraDe(VISTA);
	const boca = aPantalla(cam, [MEMO.x + 0.05, 1.63, MEMO.z]);
	const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, whiteSpace: 'nowrap'};
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true}}>
					<Escena cam={cam} t={t} />
				</ThreeCanvas>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(20,8,20,0.42) 100%)'}} />
			{listas ? (
				<>
					<Globo t={t} desde={0} hasta={99} x={556} y={205} cola={[boca[0] + 40, boca[1] - 112]} tam={86} grito>
						¡Esto es un <span style={{color: '#E0263C'}}>asalto</span>!
					</Globo>
					<div style={{...letra, position: 'absolute', left: 0, width: ANCHO, top: 1392, textAlign: 'center', fontSize: 93, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '18px #1A1512', paintOrder: 'stroke fill', letterSpacing: -1}}>
						¿Robar un <span style={{color: '#FFC93C'}}>banco</span>?
						<br />
						Hoy es casi <span style={{color: '#FF5D5D'}}>imposible</span>
					</div>
				</>
			) : null}
		</AbsoluteFill>
	);
};
