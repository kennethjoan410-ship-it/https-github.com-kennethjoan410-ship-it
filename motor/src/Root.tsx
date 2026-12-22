import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Banco, type PropsBanco} from './banco/Banco';
import {Muestra} from './banco/Muestra';
import {Coco, type PropsCoco} from './coco/Coco';
import {demo} from './demo';
import {Reel} from './Reel';
import type {PropsReel} from './tipos';
import {ALTO, ANCHO, FPS} from './util';

export const Root: React.FC = () => (
	<>
		<Composition
			id="Reel"
			component={Reel as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={300}
			defaultProps={demo() as unknown as Record<string, unknown>}
			calculateMetadata={({props}) => ({durationInFrames: Math.max(FPS, Math.ceil((props as unknown as PropsReel).duracion * FPS))})}
		/>
		{/* video especial: "Así nace un coco" (ver especiales/coco/LEEME.md) */}
		<Composition
			id="Coco"
			component={Coco as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={1654}
			defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
			calculateMetadata={async ({props}) => {
				const p = props as unknown as PropsCoco;
				const tiempos = p.tiempos ?? (await fetch(staticFile('reel/coco/tiempos.json')).then((r) => r.json()));
				return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
			}}
		/>
		{/* video especial: "¿Por qué ya casi nadie puede robar un banco?" (ver especiales/banco/LEEME.md) */}
		<Composition
			id="Banco"
			component={Banco as unknown as React.FC<Record<string, unknown>>}
			width={ANCHO}
			height={ALTO}
			fps={FPS}
			durationInFrames={1777}
			defaultProps={{tiempos: null} as unknown as Record<string, unknown>}
			calculateMetadata={async ({props}) => {
				const p = props as unknown as PropsBanco;
				const tiempos = p.tiempos ?? (await fetch(staticFile('reel/banco/tiempos.json')).then((r) => r.json()));
				return {durationInFrames: Math.round(tiempos.duracion * FPS), props: {...props, tiempos}};
			}}
		/>
		<Composition id="BancoPortada" component={Muestra as unknown as React.FC<Record<string, unknown>>} width={ANCHO} height={ALTO} fps={FPS} durationInFrames={30} defaultProps={{}} />
	</>
);
