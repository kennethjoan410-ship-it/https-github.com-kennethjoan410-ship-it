import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ALTO, ANCHO, FPS} from '../util';
import {Fichas} from './Fichas';
import {Hoja} from './Hoja';
import {Muestra} from './Muestra';

/* Entrada aparte para revisar el video del banco sin cargar los demás. */
const Raiz: React.FC = () => (
	<>
		<Composition id="BancoHoja" component={Hoja as unknown as React.FC<Record<string, unknown>>} width={2400} height={1080} fps={FPS} durationInFrames={300} defaultProps={{cara: 'normal'}} />
		<Composition id="BancoFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
		<Composition id="BancoMuestra" component={Muestra as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
	</>
);
registerRoot(Raiz);
