import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {ALTO, ANCHO, FPS} from '../util';
import {Caso1} from './Caso1';
import {Fichas2} from './caso2/Fichas2';
import {Fichas} from './Fichas';
import {Portada} from './Portada';
import {Sets} from './Sets';

/* Entrada aparte para la serie «¿Fue Memo?», sin cargar los demás videos. */
const Raiz: React.FC = () => (
	<>
		<Composition
			id="Caso1"
			component={Caso1 as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={1767}
			defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
			calculateMetadata={async ({props}) => {
				const tiempos = await fetch(staticFile('reel/casos/caso1/tiempos.json')).then((r) => r.json());
				return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
			}}
		/>
		<Composition id="Caso1Portada" component={Portada} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} />
		<Composition id="CasosFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{modo: 'ficha'}} />
		<Composition id="Caso2Fichas" component={Fichas2 as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{modo: 'ficha'}} />
		<Composition id="CasosSets" component={Sets as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'recamara'}} />
	</>
);
registerRoot(Raiz);
