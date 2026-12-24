import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {ALTO, ANCHO, FPS} from '../util';
import {Carcel} from './Carcel';
import {Fichas} from './Fichas';
import {Muestra} from './Muestra';
import {Sets} from './Sets';

/* Entrada aparte para el video de la cárcel, sin cargar los demás. */
const Raiz: React.FC = () => (
	<>
		<Composition
			id="Carcel"
			component={Carcel as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={1789}
			defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
			calculateMetadata={async ({props}) => {
				const tiempos = await fetch(staticFile('reel/carcel/tiempos.json')).then((r) => r.json());
				return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
			}}
		/>
		<Composition id="CarcelFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
		<Composition id="CarcelPortada" component={Muestra as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
		<Composition id="CarcelSets" component={Sets as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'celda'}} />
	</>
);
registerRoot(Raiz);
