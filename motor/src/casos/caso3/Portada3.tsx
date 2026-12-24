import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {camaraDe, type Vista} from '../../banco/camaraFija';
import {Sello} from '../../banco/letreros';
import {Destellos} from '../../carcel/utileria';
import {FPS} from '../../util';
import {Niebla} from '../elenco';
import {fijar, MarcoPortada} from '../Portada';
import {Lupa, Resplandor} from '../utileria';
import {Billete} from './billete';
import {MemoDulce, Tendera} from './elenco';
import {Ciudad} from './lugares';
import {Helado} from './utileria';

/* Portada del caso 3: Memo con su helado y el billete más feo del mundo, el Inspector con su ojote y la de la tienda a gritos. */

const X = 4.1; // frente a las tiendas
const VISTA: Vista = {pos: [X + 0.02, 1.5, 6.35], mira: [X + 0.02, 1.36, 0.9], fov: 44, sube: 40};

const Cuadro: React.FC<{cam: THREE.PerspectiveCamera; t: number}> = ({cam, t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const o = useMemo(() => {
		const raiz = new THREE.Group();
		const lugar = new Ciudad();
		const memo = new MemoDulce();
		const niebla = new Niebla();
		const tendera = new Tendera();
		const billete = new Billete();
		const lupa = new Lupa(niebla.p, 0.24);
		const helado = new Helado(memo.p);
		niebla.enD.add(lupa.g);
		memo.enD.add(helado.g);
		const rayos = new Resplandor('#FFE27A', 1.9, 16);
		const brillos = new Destellos(16, 33, 1.3, 0.8);
		// neblina clara: la calle se queda atrás y los personajes resaltan
		const bruma = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({color: '#FFE9B4', transparent: true, opacity: 0.42, depthWrite: false, fog: false}));
		bruma.position.set(X, 1.8, -0.8);
		raiz.add(lugar.raiz, bruma, memo.g, niebla.g, tendera.g, billete.g, rayos.g, brillos.c.mesh);
		return {raiz, lugar, memo, niebla, tendera, billete, lupa, helado, rayos, brillos};
	}, []);
	useLayoutEffect(() => {
		scene.fog = o.lugar.niebla;
		fijar(camera, cam);
		const c = cam.position;
		o.lugar.poner(t);
		o.memo.embarra(true);
		o.memo.poner({x: X + 0.06, z: 1.3, escala: 1.08, manoI: [-0.2, -0.24], formaI: 'sostiene', codoI: [-1, 0], manoD: [0.23, 0.12], formaD: 'sostiene', codoD: [1, -0.5], ojos: 'susto', pupila: [-0.85, 0.05], cejas: 0.8, cejasSuben: 1, gesto: 0.8, boca: 0.0, anchoBoca: 0.12, cabeza: -0.06, hombros: 0.05}, c);
		o.billete.poner({x: X + 0.04, y: 0.7, z: 1.5, escala: 1.02, giro: 0.05, gesto: 1, boca: 0.6, anchoBoca: 0.11, ojos: 'normal', cejas: 0.5, cejasSuben: 0.6, manoI: [-0.02, 0.24], formaI: 'abierta', manoD: [0.02, 0.24], formaD: 'abierta', onda: 0.35, fase: 1.2}, c);
		o.lupa.ve(1, 0.4, 0);
		o.niebla.poner({x: X - 0.78, z: 0.72, escala: 0.98, mira: 0.3, manoD: [0.06, 0.17], formaD: 'puno', manoI: [-0.32, 0.26], formaI: 'senala', cejas: -0.7, gesto: 0.5, boca: 0.5, curva: 0.08, cabeza: 0.05}, c);
		o.niebla.vida(0.4, 1, 0.5);
		o.tendera.brinca(1, 0.36);
		o.tendera.poner({x: X + 0.94, z: 0.5, escala: 0.98, mira: -0.2, manoI: [-0.3, 0.42], formaI: 'abierta', manoD: [0.3, 0.42], formaD: 'abierta', ojos: 'susto', cejas: 0.9, cejasSuben: 1, gesto: -0.7, boca: 1, anchoBoca: 0.15, curva: -0.1, cabeza: 0.06}, c);
		o.rayos.g.position.set(X + 0.08, 1.35, 0.2);
		o.rayos.poner(t, 0.9);
		o.brillos.poner(t, [X + 0.06, 0.8, 1.4], 1);
	});
	return <primitive object={o.raiz} />;
};

export const Portada3: React.FC = () => {
	const t = useCurrentFrame() / FPS + 1.3;
	return (
		<>
			<MarcoPortada
				caso={3}
				fondo="#6FB8FF"
				nombre={
					<>
						El peor <span style={{color: '#A8F0B4', position: 'relative', zIndex: 1}}>falsificador</span>
					</>
				}
			>
				<Cuadro cam={camaraDe(VISTA)} t={t} />
			</MarcoPortada>
			<Sello t={t} desde={0} hasta={99} x={796} y={1324} texto="FALSO" tam={57} />
		</>
	);
};
