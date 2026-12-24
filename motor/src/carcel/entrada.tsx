import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ALTO, ANCHO, FPS} from '../util';
import {Fichas} from './Fichas';
import {Muestra} from './Muestra';

/* Entrada aparte para el video de la cárcel, sin cargar los demás. */
const Raiz: React.FC = () => (
	<>
		<Composition id="CarcelFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
		<Composition id="CarcelMuestra" component={Muestra as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
	</>
);
registerRoot(Raiz);
