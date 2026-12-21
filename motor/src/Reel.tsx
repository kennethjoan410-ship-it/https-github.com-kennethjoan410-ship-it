import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Chispa} from './mundo/Chispa';
import {Confeti} from './mundo/Confeti';
import {Mundo} from './mundo/Mundo';
import {Pantallas} from './mundo/Pantallas';
import type {PropsReel} from './tipos';
import {Subtitulos} from './ui/Subtitulos';
import {Titular} from './ui/Titular';
import {ALTO, ANCHO, escenaEn, FPS, poseCamara, type Pose} from './util';

// Dónde va cada cosa en la pantalla vertical (en píxeles de 1080x1920)
const Y_TITULAR = 175;
const Y_SUBTITULOS = 985;

let fuentes: Promise<void> | null = null;
function cargarFuentes() {
	if (!fuentes) {
		fuentes = Promise.all([
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Black.otf')})`, {weight: '900'}).load(),
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Bold.otf')})`, {weight: '700'}).load(),
		]).then((fs) => {
			fs.forEach((f) => document.fonts.add(f));
		});
	}
	return fuentes;
}

const Camara: React.FC<{pose: Pose}> = ({pose}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	useLayoutEffect(() => {
		camera.position.set(...pose.pos);
		camera.fov = pose.fov;
		camera.near = 0.1;
		camera.far = 900;
		camera.lookAt(...pose.mira);
		camera.updateProjectionMatrix();
	});
	return null;
};

export const Reel: React.FC<PropsReel> = (props) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const [listas, setListas] = useState(false);
	const [handle] = useState(() => delayRender('Cargando fuentes'));
	useEffect(() => {
		cargarFuentes()
			.then(() => {
				setListas(true);
				continueRender(handle);
			})
			.catch((e) => cancelRender(e));
	}, [handle]);

	const pose = poseCamara(t, props);
	const ultima = props.escenas[props.escenas.length - 1];
	// destello suave en cada giro de cámara
	const destello = props.escenas.slice(1).reduce((a, e) => Math.max(a, 0.2 * Math.max(0, 1 - Math.abs(t - e.inicio) / 0.11)), 0);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} gl={{antialias: true, powerPreference: 'high-performance'}} camera={{fov: 40, position: [0, 2, -8]}}>
				<Camara pose={pose} />
				<Mundo paleta={props.paleta} t={t} semilla={props.semilla} acento={props.escenas[escenaEn(t, props.escenas)].color} />
				<Pantallas props={props} t={t} fuentesListas={listas} />
				<Chispa props={props} frame={frame} camara={pose.pos} />
				<Confeti t={t} inicio={props.confeti ?? ultima.vozInicio + 0.15} />
			</ThreeCanvas>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.30) 100%)'}} />
			{destello > 0 ? <AbsoluteFill style={{backgroundColor: '#FFFFFF', opacity: destello}} /> : null}
			{listas ? (
				<>
					<Titular escenas={props.escenas} t={t} y={Y_TITULAR} />
					<Subtitulos palabras={props.palabras} t={t} y={Y_SUBTITULOS} />
				</>
			) : null}
		</AbsoluteFill>
	);
};
