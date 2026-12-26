import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {H, W} from '../../cine/luz';
import {type X} from '../../cine/pincel';
import {FPS} from '../../util';
import {type Tiempos} from './eventos';
import {pintaCuadro} from './obra';
import {pintaPortada} from './portada';

/* Caso 4, «¿Quién se robó la Copa del Mundo?», en estilo cine: todo el video es un solo lienzo pintado con código. */

/** espera las letras y luego pinta el cuadro en el lienzo */
const Lienzo: React.FC<{pinta: (x: X) => void}> = ({pinta}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const [espera] = useState(() => delayRender('letras'));
	const [listas, ponListas] = useState(false);
	useLayoutEffect(() => {
		const letras = [
			['League Gothic', 'LeagueGothic.woff2'],
			['Special Elite', 'SpecialElite.woff2'],
		];
		Promise.all(
			letras.map(async ([n, a]) => {
				const f = new FontFace(n, `url(${staticFile(`fuentes/${a}`)})`);
				document.fonts.add(await f.load());
			}),
		)
			.then(() => ponListas(true))
			.catch(cancelRender);
	}, []);
	useLayoutEffect(() => {
		if (!listas || !ref.current) return;
		pinta(ref.current.getContext('2d')!);
		continueRender(espera);
	}, [listas, pinta, espera]);
	return (
		<AbsoluteFill style={{background: '#05080f'}}>
			<canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
	);
};

export const Caso4: React.FC<{tiempos: Tiempos | null}> = ({tiempos}) => {
	const cuadro = useCurrentFrame();
	const pinta = React.useCallback((x: X) => tiempos && pintaCuadro(x, cuadro / FPS, tiempos), [cuadro, tiempos]);
	return <Lienzo pinta={pinta as (x: X) => void} />;
};
export const Portada4: React.FC = () => <Lienzo pinta={pintaPortada} />;
