import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {camaraDe, type Vista} from '../../banco/camaraFija';
import {Destellos} from '../../carcel/utileria';
import {FPS} from '../../util';
import {Niebla} from '../elenco';
import {fijar, MarcoPortada} from '../Portada';
import {Lupa, Resplandor} from '../utileria';
import {MemoArte, Pintor} from './elenco';
import {Gioconda} from './gioconda';
import {Galeria} from './lugares';

/* Portada del caso 2: Memo abrazando a la Mona Lisa, el Inspector con su ojote y el pintor a gritos. */

const VISTA: Vista = {pos: [0.02, 1.5, 6.35], mira: [0.02, 1.36, 0.9], fov: 44, sube: 40};

const Cuadro: React.FC<{cam: THREE.PerspectiveCamera; t: number}> = ({cam, t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const lugar = new Galeria();
		const memo = new MemoArte();
		const niebla = new Niebla();
		const pintor = new Pintor();
		const lisa = new Gioconda();
		const lupa = new Lupa(niebla.p, 0.24);
		niebla.enD.add(lupa.g);
		const rayos = new Resplandor('#FFE27A', 1.9, 16);
		const brillos = new Destellos(18, 33, 1.25, 0.85);
		raiz.add(lugar.raiz, memo.g, niebla.g, pintor.g, lisa.g, rayos.g, brillos.c.mesh);
		return {raiz, lugar, memo, niebla, pintor, lisa, lupa, rayos, brillos};
	}, []);
	useLayoutEffect(() => {
		scene.fog = o.lugar.niebla;
		fijar(camera, cam);
		const c = cam.position;
		o.lugar.cielo(0.12);
		o.lugar.cuerda.visible = false;
		o.lugar.miran(0.1, 1.0, 1, t);
		o.memo.poner({x: 0.08, z: 1.35, escala: 1.08, manoI: [-0.15, -0.27], formaI: 'sostiene', codoI: [-1, 0], manoD: [0.15, -0.27], formaD: 'sostiene', codoD: [1, 0], ojos: 'susto', pupila: [-0.85, 0.05], cejas: 0.8, cejasSuben: 1, gesto: 0.9, boca: 0.5, anchoBoca: 0.13, cabeza: 0.06, hombros: 0.05}, c);
		o.lisa.poner({x: 0.08, y: 0.72, z: 1.47, escala: 0.78, giro: 0.05, gesto: 1, ojoD: 'feliz', pupila: [0, 0], manoD: [-0.13, 0.13], formaD: 'senala', giroD: 0.15, codoD: [1, -0.6]}, c);
		o.lupa.ve(1, 0.4, 0);
		o.niebla.poner({x: -0.76, z: 0.72, escala: 0.98, mira: 0.3, manoD: [0.06, 0.17], formaD: 'puno', manoI: [-0.32, 0.26], formaI: 'senala', cejas: -0.7, gesto: 0.5, boca: 0.5, curva: 0.08, cabeza: 0.05}, c);
		o.niebla.vida(0.4, 1, 0.5);
		o.pintor.vuela(0.24, 0.35, 0.05);
		o.pintor.poner({x: 0.92, z: 0.55, escala: 0.98, mira: -0.2, manoI: [-0.3, 0.42], formaI: 'abierta', manoD: [0.3, 0.42], formaD: 'abierta', ojos: 'susto', cejas: 0.9, cejasSuben: 1, gesto: -0.7, boca: 1, anchoBoca: 0.15, curva: -0.1, cabeza: 0.06}, c);
		o.rayos.g.position.set(0.1, 1.35, 0.2);
		o.rayos.poner(t, 0.9);
		o.brillos.poner(t, [0.08, 0.7, 1.42], 1); // detrás del cuadro, para no taparle la cara
	});
	return <primitive object={o.raiz} />;
};

export const Portada2: React.FC = () => {
	const t = useCurrentFrame() / FPS + 1.3;
	return (
		<MarcoPortada
			caso={2}
			fondo="#2F7D5B"
			nombre={
				<>
					El robo de la <span style={{color: '#FFB3D1', position: 'relative', zIndex: 1}}>Mona Lisa</span>
				</>
			}
		>
			<Cuadro cam={camaraDe(VISTA)} t={t} />
		</MarcoPortada>
	);
};
