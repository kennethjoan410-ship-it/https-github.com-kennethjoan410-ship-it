import React from 'react';
import type {Escena} from '../tipos';
import {clamp, easeOutBack, prog} from '../util';

/** Etiqueta de arriba con la idea de cada escena. Entra con un brinco y sale rápido. */
export const Titular: React.FC<{escenas: Escena[]; t: number; y: number}> = ({escenas, t, y}) => {
	return (
		<>
			{escenas.map((e, i) => {
				if (!e.titular) return null;
				const desde = i === 0 ? 0.12 : e.inicio + 0.22;
				const hasta = escenas[i + 1] ? escenas[i + 1].inicio - 0.05 : e.fin + 1;
				if (t < desde || t > hasta) return null;
				const k = easeOutBack(prog(t, desde, desde + 0.32), 2.0);
				const fuera = clamp(prog(t, hasta - 0.14, hasta));
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: y,
							left: 0,
							right: 0,
							display: 'flex',
							justifyContent: 'center',
							transform: `translateY(${-fuera * 30}px) scale(${(0.5 + 0.5 * k) * (1 - fuera * 0.3)}) rotate(${(1 - k) * -6}deg)`,
							opacity: Math.min(1, k * 1.4) * (1 - fuera),
						}}
					>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 18,
								background: '#FFFFFF',
								borderRadius: 999,
								padding: '16px 38px 16px 18px',
								boxShadow: '0 9px 0 rgba(0,0,0,0.28)',
								border: '5px solid #121212',
								maxWidth: 900,
							}}
						>
							<div style={{width: 44, height: 44, borderRadius: 999, background: e.color, border: '5px solid #121212', flexShrink: 0}} />
							<span
								style={{
									fontFamily: 'InterDisplay',
									fontWeight: 900,
									fontSize: e.titular.length > 22 ? 44 : 52,
									color: '#121212',
									textTransform: 'uppercase',
									letterSpacing: -0.5,
									whiteSpace: 'nowrap',
								}}
							>
								{e.titular}
							</span>
						</div>
					</div>
				);
			})}
		</>
	);
};
