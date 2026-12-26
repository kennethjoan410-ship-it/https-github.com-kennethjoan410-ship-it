import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, W} from './calle';
import {Cartel, type Momento} from './cartel';
import {clamp, lerp, suave} from './pincel';
import {titulo, type Entrada} from './titulo';

/* Cartel del Caso 4 (quieto) y su versión en movimiento: se prende la linterna, Memo queda atrapado
   y su sombra saca la copa. Todo está pintado con código; no hay imágenes de nadie. */

let cartel: Cartel | null = null;
const paso = (t: number, a: number, b: number) => suave(clamp((t - a) / (b - a)));
/** llega a 1 con un rebote que se apaga */
const resorte = (t: number, veces = 3, freno = 7) => (t <= 0 ? 0 : 1 - Math.exp(-freno * t) * Math.cos(Math.PI * 2 * veces * t));
/** parpadeo corto en cada uno de esos segundos */
const parpado = (t: number, cuando: number[]) => cuando.reduce((a, c) => Math.min(a, clamp(Math.abs(t - c) / 0.07)), 1);

const PRENDE = 0.5;
export function guion(t: number): {m: Momento; e: Entrada; cielo: number} {
	const d = t - PRENDE;
	// la linterna titila una vez y se queda prendida
	const luz = d < 0 ? 0 : d < 0.05 ? 0.8 : d < 0.1 ? 0.35 : 1;
	const salto = resorte(d - 0.06, 2.6, 6);
	const copa = paso(t, 1.75, 2.95);
	const reojo = paso(t, 2.75, 2.9) - paso(t, 3.45, 3.6);
	const tiembla = d > 0.3 ? Math.sin(t * 47) * 0.35 : 0;
	const abre = paso(t, 1.5, 3.3);
	return {
		m: {
			luz,
			copa,
			zoom: lerp(1.17 - 0.012 * t, 1, abre),
			foco: [1064, 960],
			memo: {
				boca: d > 0 && d < 0.62 ? 'o' : 'dientes',
				ojos: Math.min(d < 0 ? 0.7 : 1, parpado(t, [1.42, 4.3, 5.9])),
				mira: [lerp(-0.75, 0.75, reojo), lerp(-0.05, -0.5, reojo)],
				encoge: lerp(0, 2.6, clamp(salto)) + tiembla * 0.4,
				manoI: [lerp(-25, -32, salto) + tiembla * 0.5, lerp(-94, -117, salto) + tiembla],
				manoD: [lerp(26, 31, salto) - tiembla * 0.5, lerp(-93, -116, salto) - tiembla],
				cabeza: lerp(0.08, 0.02, salto) + 0.05 * reojo,
			},
			niebla: {
				ceja: lerp(0.35, 1, paso(t, 2.2, 2.45)),
				ojos: parpado(t, [1.1, 3.9]),
				tronco: 0.03 + 0.018 * paso(t, 2.1, 2.7) + 0.004 * Math.sin(t * 1.6),
				linterna: [42, -139 + 0.5 * Math.sin(t * 2.1)],
			},
			perro: {
				cabeza: lerp(-0.05, 0.13, paso(t, 3.5, 3.8)) + 0.015 * Math.sin(t * 1.7),
				mira: [lerp(0.55, 0.05, paso(t, 3.4, 3.55)), 0],
				ojos: parpado(t, [2.6, 4.9]),
			},
		},
		e: {
			arriba: paso(t, 3.0, 3.35),
			quien: paso(t, 3.1, 3.32),
			copa: paso(t, 3.36, 3.58),
			mundo: paso(t, 3.62, 3.84),
			bola: t - 3.86,
			pie: paso(t, 4.4, 4.8),
		},
		cielo: paso(t, 2.6, 3.3),
	};
}

export const Caso4Cartel: React.FC<{quieto?: boolean}> = ({quieto = false}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const ref = useRef<HTMLCanvasElement>(null);
	const [listo, setListo] = useState(false);
	const [espera] = useState(() => delayRender('letras del cartel'));
	useLayoutEffect(() => {
		Promise.all([
			new FontFace('League Gothic', `url(${staticFile('fuentes/LeagueGothic.woff2')})`).load(),
			new FontFace('Special Elite', `url(${staticFile('fuentes/SpecialElite.woff2')})`).load(),
		]).then((fs) => {
			fs.forEach((q) => document.fonts.add(q));
			setListo(true);
		});
	}, []);
	useLayoutEffect(() => {
		if (!listo || !ref.current) return;
		cartel ??= new Cartel();
		const x = ref.current.getContext('2d')!;
		const t = quieto ? 2 : f / fps;
		const g = quieto ? {m: {}, e: {}, cielo: 1} : guion(t);
		cartel.pinta(x, t + (quieto ? 0 : 0.4), g.m);
		cartel.cielo(x, g.cielo);
		titulo(x, g.e);
		cartel.revela(x, t);
		continueRender(espera);
	}, [f, fps, listo, quieto, espera]);
	return (
		<AbsoluteFill style={{background: '#05080f'}}>
			<canvas ref={ref} width={W} height={H} style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
	);
};
