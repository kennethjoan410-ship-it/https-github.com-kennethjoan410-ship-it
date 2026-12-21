import React from 'react';
import {Composition} from 'remotion';
import {demo} from './demo';
import {Reel} from './Reel';
import type {PropsReel} from './tipos';
import {ALTO, ANCHO, FPS} from './util';

export const Root: React.FC = () => (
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
);
