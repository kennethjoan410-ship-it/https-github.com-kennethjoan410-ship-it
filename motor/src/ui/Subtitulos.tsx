import React, {useMemo} from 'react';
import type {Palabra} from '../tipos';
import {clamp, easeOutBack, prog} from '../util';

/*
  Subtítulos virales: salen de 1 a 3 palabras a la vez, cada palabra "brinca" justo cuando se dice,
  la que se está diciendo va en amarillo y las importantes (las que van entre *asteriscos* en el guion) en verde.
*/

const AMARILLO = '#FFD23F';
const VERDE = '#3EE07B';
const MAX_PALABRAS = 3;
const MAX_LETRAS = 14;

type Bloque = {palabras: (Palabra & {i: number})[]; inicio: number; fin: number};

/** cortes: segundos en que cambia la escena; ahí empieza otro renglón, para que no se pierda ninguna palabra */
export function armarBloques(palabras: Palabra[], cortes: number[] = []): Bloque[] {
	const bloques: Bloque[] = [];
	let actual: (Palabra & {i: number})[] = [];
	const cerrar = () => {
		if (actual.length) bloques.push({palabras: actual, inicio: actual[0].inicio, fin: actual[actual.length - 1].fin});
		actual = [];
	};
	palabras.forEach((p, i) => {
		const letras = actual.reduce((a, x) => a + x.texto.length + 1, 0) + p.texto.length;
		const antes = actual[actual.length - 1];
		const cambia = antes && cortes.some((c) => c > antes.inicio + 0.1 && c <= p.inicio + 0.06);
		if (actual.length && (actual.length >= MAX_PALABRAS || letras > MAX_LETRAS || actual[0].escena !== p.escena || cambia)) cerrar();
		actual.push({...p, i});
		if (/[.,:;!?…]$/.test(p.texto)) cerrar();
	});
	cerrar();
	// cada bloque se queda hasta que empieza el siguiente (sin huecos que parpadeen), máximo 0.6 s después de su última palabra
	bloques.forEach((b, k) => {
		const sig = bloques[k + 1];
		const limite = b.fin + 0.6;
		b.fin = sig && sig.palabras[0].escena === b.palabras[0].escena ? Math.min(limite, sig.inicio - 0.02) : Math.min(limite, sig ? sig.inicio - 0.1 : limite);
	});
	return bloques;
}

const Capa: React.FC<{texto: string; color: string; borde: boolean}> = ({texto, color, borde}) => (
	<span
		style={{
			position: borde ? 'relative' : 'absolute',
			left: 0,
			top: 0,
			color: borde ? '#121212' : color,
			WebkitTextStroke: borde ? '15px #121212' : undefined,
			whiteSpace: 'nowrap',
		}}
	>
		{texto}
	</span>
);

export const Subtitulos: React.FC<{palabras: Palabra[]; t: number; y: number}> = ({palabras, t, y}) => {
	const bloques = useMemo(() => armarBloques(palabras), [palabras]);
	const b = bloques.find((x) => t >= x.inicio - 0.06 && t < x.fin);
	if (!b) return null;
	const letras = b.palabras.reduce((a, p) => a + p.texto.length, 0);
	const tam = letras > 12 ? 84 : 94;
	// solo se desvanece si después no viene otro bloque enseguida (entre bloques el cambio es seco, como en los reels)
	const pegado = bloques.some((x) => x !== b && x.inicio - b.fin < 0.12 && x.inicio >= b.fin - 0.001);
	const salida = pegado ? 1 : clamp(1 - prog(t, b.fin - 0.1, b.fin));
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: y,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				alignItems: 'center',
				columnGap: 24,
				rowGap: 0,
				fontFamily: 'InterDisplay',
				fontWeight: 900,
				fontSize: tam,
				lineHeight: 1.12,
				textTransform: 'uppercase',
				letterSpacing: -1,
				transform: `translateY(-50%) scale(${0.92 + 0.08 * salida})`,
				opacity: salida,
			}}
		>
			{b.palabras.map((p, k) => {
				const sig = palabras[p.i + 1];
				const dicho = t >= p.inicio - 0.04;
				if (!dicho) return null;
				const activa = t < (sig ? Math.min(sig.inicio, p.fin + 0.25) : p.fin + 0.25);
				const k1 = prog(t, p.inicio - 0.04, p.inicio + 0.14);
				const brinco = easeOutBack(k1, 2.2);
				const escala = (0.55 + 0.45 * brinco) * (activa ? (p.enfasis ? 1.2 : 1.1) : 1);
				const color = p.enfasis ? VERDE : activa ? AMARILLO : '#FFFFFF';
				const giro = p.enfasis && activa ? -3 : 0;
				// espacio reservado para cuando la palabra crece: así no se pega con la de al lado ni se mueve el renglón
				const reserva = (((p.enfasis ? 1.2 : 1.1) - 1) / 2) * p.texto.length * 0.62 * tam + (p.enfasis ? 6 : 0);
				return (
					<span
						key={k}
						style={{
							position: 'relative',
							display: 'inline-block',
							margin: `0 ${reserva.toFixed(1)}px`,
							transform: `translateY(${(1 - brinco) * 26}px) scale(${escala}) rotate(${giro}deg)`,
							filter: 'drop-shadow(0 7px 0 rgba(0,0,0,0.35))',
						}}
					>
						<Capa texto={p.texto} color={color} borde />
						<Capa texto={p.texto} color={color} borde={false} />
					</span>
				);
			})}
		</div>
	);
};
