import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {Caso4Cartel} from '../cine/Caso4Cartel';
import {ALTO, ANCHO, FPS} from '../util';
import {Caso1} from './Caso1';
import {Caso2} from './caso2/Caso2';
import {Fichas2} from './caso2/Fichas2';
import {Portada2} from './caso2/Portada2';
import {Sets2} from './caso2/Sets2';
import {Caso3} from './caso3/Caso3';
import {Fichas3} from './caso3/Fichas3';
import {Portada3} from './caso3/Portada3';
import {Sets3} from './caso3/Sets3';
import {Caso4, Portada4} from './caso4/Caso4';
import {Fichas} from './Fichas';
import {Portada} from './Portada';
import {Sets} from './Sets';

/* Entrada aparte para la serie «¿Fue Memo?», sin cargar los demás videos. */
const CASOS = [
	['Caso1', 'caso1', Caso1, 1767],
	['Caso2', 'caso2', Caso2, 1603],
	['Caso3', 'caso3', Caso3, 1601],
	['Caso4', 'caso4', Caso4, 1706],
] as const;
const Raiz: React.FC = () => (
	<>
		{CASOS.map(([id, carpeta, comp, cuadros]) => (
			<Composition
				key={id}
				id={id}
				component={comp as unknown as React.FC<Record<string, unknown>>}
				width={ANCHO}
				height={ALTO}
				fps={FPS}
				durationInFrames={cuadros}
				defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
				calculateMetadata={async ({props}) => {
					const tiempos = await fetch(staticFile(`reel/casos/${carpeta}/tiempos.json`)).then((r) => r.json());
					return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
				}}
			/>
		))}
		<Composition id="Caso1Portada" component={Portada} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} />
		<Composition id="Caso2Portada" component={Portada2} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} />
		<Composition id="Caso3Portada" component={Portada3} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} />
		<Composition id="Caso4Portada" component={Portada4} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} />
		<Composition id="Caso4Cartel" component={Caso4Cartel} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{quieto: true}} />
		<Composition id="Caso4Prueba" component={Caso4Cartel} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={7 * FPS} defaultProps={{quieto: false}} />
		<Composition id="CasosFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{modo: 'ficha'}} />
		<Composition id="Caso2Fichas" component={Fichas2 as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{modo: 'ficha'}} />
		<Composition id="Caso3Fichas" component={Fichas3 as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{modo: 'ficha'}} />
		<Composition id="Caso3Sets" component={Sets3 as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'tienda'}} />
		<Composition id="Caso2Sets" component={Sets2 as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'galeria'}} />
		<Composition id="CasosSets" component={Sets as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'recamara'}} />
	</>
);
registerRoot(Raiz);
