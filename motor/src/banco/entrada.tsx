import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {ALTO, ANCHO, FPS} from '../util';
import {Banco} from './Banco';
import {Fichas} from './Fichas';
import {Hoja} from './Hoja';
import {Muestra} from './Muestra';
import {Poses} from './Poses';
import {Sets} from './Sets';

/* Entrada aparte para revisar el video del banco sin cargar los demás. */
const Raiz: React.FC = () => (
	<>
		<Composition
			id="Banco"
			component={Banco as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={1777}
			defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
			calculateMetadata={async ({props}) => {
				const tiempos = await fetch(staticFile('reel/banco/tiempos.json')).then((r) => r.json());
				return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
			}}
		/>
		<Composition id="BancoHoja" component={Hoja as unknown as React.FC<Record<string, unknown>>} width={2400} height={1080} fps={FPS} durationInFrames={300} defaultProps={{rutina: 'gestos', quien: 'memo'}} />
		<Composition id="BancoPoses" component={Poses as unknown as React.FC<Record<string, unknown>>} width={2400} height={1080} fps={FPS} durationInFrames={30} defaultProps={{quien: 'memo', lista: 'libre'}} />
		<Composition id="BancoFichas" component={Fichas as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
		<Composition id="BancoSets" component={Sets as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{cual: 'calle', k: 1}} />
		<Composition id="BancoMuestra" component={Muestra as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
	</>
);
registerRoot(Raiz);
