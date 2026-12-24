import React from 'react';
import {letra, TINTA} from '../carcel/letreros';
import {clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, prog} from '../util';

/* Letreros propios de la serie: título, pistas, oscuridad con ojitos, marco del culpable, botón y reloj. */

type Rato = {t: number; desde: number; hasta: number};
const AMARILLO = '#FFD23F';
const doble = (texto: string, tam: number, color: string, borde = 0.17): React.ReactNode => (
	<span style={{position: 'relative', display: 'inline-block'}}>
		<span style={{WebkitTextStroke: `${tam * borde}px ${TINTA}`, color: TINTA}}>{texto}</span>
		<span style={{position: 'absolute', left: 0, top: 0, color}}>{texto}</span>
	</span>
);

/** título de la serie: cae letra por letra */
export const Titulo: React.FC<Rato & {y: number; caso: string; nombre: string}> = ({t, desde, hasta, y, caso, nombre}) => {
	if (t < desde || t > hasta) return null;
	const sale = easeInOutCubic(prog(t, hasta - 0.16, hasta));
	const l = (texto: string, tam: number, color: string, atraso: number) => (
		<div style={{...letra, fontSize: tam, lineHeight: 0.92, letterSpacing: -tam * 0.05, filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.32))'}}>
			{[...texto].map((c, i) => {
				const k = easeOutBack(prog(t, desde + atraso + i * 0.022, desde + atraso + i * 0.022 + 0.16), 2.4);
				return (
					<span key={i} style={{display: 'inline-block', position: 'relative', transform: `translateY(${(1 - k) * -90}px) scale(${Math.max(0.001, 0.4 + 0.6 * k)}) rotate(${(i % 2 ? 3 : -3) * (1 + 0.4 * Math.sin(t * 9 + i))}deg)`, opacity: clamp(k * 2)}}>
						<span style={{WebkitTextStroke: `${tam * 0.15}px ${TINTA}`, color: TINTA}}>{c}</span>
						<span style={{position: 'absolute', left: 0, top: 0, color}}>{c}</span>
					</span>
				);
			})}
		</div>
	);
	const c = easeOutBack(prog(t, desde + 0.26, desde + 0.44), 2);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${1 - 0.3 * sale})`, opacity: 1 - sale, textAlign: 'center'}}>
			{l('¿FUE', 210, '#FFFFFF', 0)}
			{l('MEMO?', 252, AMARILLO, 0.07)}
			<div style={{transform: `scale(${Math.max(0.001, c)}) rotate(-2deg)`, marginTop: 26}}>
				<span style={{...letra, display: 'inline-block', background: '#C2385A', color: '#fff', fontSize: 50, lineHeight: 1, padding: '13px 26px 15px', borderRadius: '18px 0 0 18px', border: `7px solid ${TINTA}`, borderRight: 'none'}}>{caso}</span>
				<span style={{...letra, display: 'inline-block', background: '#fff', color: TINTA, fontSize: 50, lineHeight: 1, padding: '13px 26px 15px', borderRadius: '0 18px 18px 0', border: `7px solid ${TINTA}`, boxShadow: '0 9px 0 rgba(0,0,0,0.25)'}}>{nombre}</span>
			</div>
		</div>
	);
};

/** hoja de libreta con la pista; cada renglón se escribe cuando se dice */
export const Pista: React.FC<Rato & {numero: number; renglones: [number, string][]; x?: number; y?: number; /** cuántas pistas hay en el caso */ total?: number}> = ({t, desde, hasta, numero, renglones, x = 540, y = 300, total = 2}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.22), 1.6) * (1 - easeInOutCubic(prog(t, hasta - 0.16, hasta)));
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - k) * -330}px) rotate(-2.5deg)`, width: 640, background: '#FFF8E2', border: `7px solid ${TINTA}`, borderRadius: 20, boxShadow: '0 12px 0 rgba(0,0,0,0.28)', overflow: 'hidden'}}>
			<div style={{...letra, background: '#2B4C86', color: '#fff', fontSize: 54, lineHeight: 1, padding: '14px 26px 16px', borderBottom: `6px solid ${TINTA}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				<span>Pista {numero}</span>
				<span style={{display: 'flex', gap: 14}}>
					{Array.from({length: total}, (_, i) => i + 1).map((i) => (
						<span key={i} style={{width: 26, height: 26, borderRadius: 20, border: `5px solid ${TINTA}`, background: i <= numero ? AMARILLO : '#7E97C8'}} />
					))}
				</span>
			</div>
			<div style={{padding: '10px 26px 16px', backgroundImage: 'repeating-linear-gradient(transparent 0 58px, #C9D8F0 58px 62px)', minHeight: 62 * renglones.length}}>
				{renglones.map(([e, texto], i) => {
					const v = prog(t, e, e + 0.22);
					return (
						<div key={i} style={{...letra, fontSize: 44, lineHeight: '62px', color: TINTA, textTransform: 'none', letterSpacing: -1, clipPath: `inset(0 ${(1 - v) * 100}% 0 0)`}}>
							<span style={{color: '#C2385A'}}>• </span>
							{texto}
						</div>
					);
				})}
			</div>
		</div>
	);
};

/** todo oscuro menos un círculo de luz */
export const Oscuro: React.FC<{k: number; x: number; y: number; r: number}> = ({k, x, y, r}) => (k <= 0.01 ? null : <div style={{position: 'absolute', inset: 0, opacity: k, background: r < 4 ? 'rgba(15,11,51,0.94)' : `radial-gradient(circle at ${x}px ${y}px, rgba(255,190,90,0.10) 0, rgba(15,11,51,0) ${r * 0.45}px, rgba(15,11,51,0.97) ${r}px)`}} />);
/** ojitos que se ven en lo oscuro */
export const Ojitos: React.FC<{x: number; y: number; tam: number; mira: [number, number]; abre: number; susto?: number}> = ({x, y, tam, mira, abre, susto = 0}) => (
	<svg width={tam * 3} height={tam * 2} viewBox="-1.5 -1 3 2" style={{position: 'absolute', left: x - tam * 1.5, top: y - tam}}>
		{[-0.42, 0.42].map((cx) => (
			<g key={cx} transform={`translate(${cx} 0) scale(1 ${Math.max(0.06, abre)})`}>
				<ellipse rx={0.31 + 0.05 * susto} ry={0.4 + 0.07 * susto} fill="#fff" stroke={TINTA} strokeWidth={0.06} />
				<ellipse cx={mira[0] * 0.12} cy={mira[1] * 0.14} rx={0.13 - 0.05 * susto} ry={0.17 - 0.06 * susto} fill={TINTA} />
			</g>
		))}
	</svg>
);

/** lugar y año, con su alfiler de mapa */
export const LugarFecha: React.FC<Rato & {x: number; y: number; lugar: string; fecha: string; cambioFecha: number}> = ({t, desde, hasta, x, y, lugar, fecha, cambioFecha}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.22), 1.8) * (1 - prog(t, hasta - 0.12, hasta));
	const f = easeOutBack(prog(t, cambioFecha, cambioFecha + 0.2), 2.4);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)})`, textAlign: 'center'}}>
			<div style={{...letra, fontSize: 124, lineHeight: 0.95, letterSpacing: -5, filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.3))'}}>{doble(lugar, 124, '#FFFFFF', 0.15)}</div>
			<div style={{...letra, display: 'inline-block', transform: `scale(${Math.max(0.001, f)}) rotate(-3deg)`, background: AMARILLO, color: TINTA, border: `7px solid ${TINTA}`, borderRadius: 20, fontSize: 88, lineHeight: 1, letterSpacing: -2, padding: '8px 30px 12px', marginTop: 4, boxShadow: '0 9px 0 rgba(0,0,0,0.28)'}}>{fecha}</div>
		</div>
	);
};

/** los años que van pasando */
export const Anios: React.FC<Rato & {x: number; y: number; anios: [number, string][]}> = ({t, desde, hasta, x, y, anios}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.2), 1.6) * (1 - prog(t, hasta - 0.12, hasta));
	let i = 0;
	anios.forEach(([e], j) => {
		if (t >= e) i = j;
	});
	const v = easeOutBack(prog(t, anios[i][0], anios[i][0] + 0.18), 2);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)}) rotate(2deg)`}}>
			<div style={{width: 400, background: '#FFFDF4', border: `8px solid ${TINTA}`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 12px 0 rgba(0,0,0,0.28)'}}>
				<div style={{height: 46, background: '#C2385A', borderBottom: `7px solid ${TINTA}`, display: 'flex', justifyContent: 'space-around', alignItems: 'center'}}>
					{[0, 1, 2, 3].map((q) => (
						<span key={q} style={{width: 18, height: 18, borderRadius: 10, background: TINTA}} />
					))}
				</div>
				<div style={{...letra, fontSize: 150, lineHeight: 1.08, letterSpacing: -6, textAlign: 'center', color: i === anios.length - 1 ? '#C2385A' : TINTA, transform: `translateY(${(1 - v) * -110}px)`, opacity: clamp(v * 2)}}>{anios[i][1]}</div>
			</div>
		</div>
	);
};

/** foto del culpable: se congela con marco y cinta */
export const Marco: React.FC<Rato> = ({t, desde, hasta}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutCubic(prog(t, desde, desde + 0.14));
	const g = lerp(0, 44, k);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, border: `${g}px solid #FFFDF4`, borderBottomWidth: g * 2.2, boxShadow: `inset 0 0 0 8px ${TINTA}`}} />
			{[[-40, 110, -38], [810, 90, 38]].map(([x, y, a], i) => (
				<div key={i} style={{position: 'absolute', left: x, top: y, width: 330, height: 74, background: 'rgba(255,210,63,0.86)', transform: `rotate(${a}deg) scale(${k})`}} />
			))}
		</>
	);
};

/** orilla ondulada de recuerdo: «esa noche…» */
export const Recuerdo: React.FC<Rato & {texto: string; /** el letrero se va antes que la orilla */ letrero?: number; y?: number}> = ({t, desde, hasta, texto, letrero = hasta, y = 232}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutCubic(prog(t, desde, desde + 0.2)) * (1 - prog(t, hasta - 0.1, hasta));
	const n = 26;
	const W = 1080;
	const H = 1920;
	const pts: string[] = [];
	const e = 34 * k;
	const onda = (i: number) => e + 13 * k * Math.sin(i * 1.7 + t * 5);
	for (let i = 0; i <= n; i++) pts.push(`${(i / n) * (W - 2 * e) + e} ${onda(i)}`);
	for (let i = 0; i <= n * 2; i++) pts.push(`${W - onda(i + 5)} ${(i / (n * 2)) * (H - 2 * e) + e}`);
	for (let i = n; i >= 0; i--) pts.push(`${(i / n) * (W - 2 * e) + e} ${H - onda(i + 9)}`);
	for (let i = n * 2; i >= 0; i--) pts.push(`${onda(i + 3)} ${(i / (n * 2)) * (H - 2 * e) + e}`);
	return (
		<>
			<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
				<path fillRule="evenodd" fill="#FFF6E2" d={`M-10 -10H${W + 10}V${H + 10}H-10Z M${pts.join('L')}Z`} />
				<path fill="none" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" d={`M${pts.join('L')}Z`} />
			</svg>
			<div style={{...letra, position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, easeOutBack(prog(t, desde + 0.04, desde + 0.24), 1.8) * (1 - prog(t, letrero - 0.12, letrero)))}) rotate(-2deg)`, background: '#7D52CC', color: '#fff', fontSize: 58, lineHeight: 1, padding: '14px 30px 17px', borderRadius: 20, border: `7px solid ${TINTA}`, boxShadow: '0 9px 0 rgba(0,0,0,0.25)'}}>{texto}</div>
		</>
	);
};

/** botón rojo que alguien aprieta, con su campana */
export const Boton: React.FC<Rato & {x: number; y: number; aprieta: number}> = ({t, desde, hasta, x, y, aprieta}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.22), 2) * (1 - prog(t, hasta - 0.12, hasta));
	const ya = t > aprieta;
	const h = Math.exp(-Math.abs(t - aprieta) * 14);
	const c = ya ? 0.32 * Math.sin((t - aprieta) * 34) * Math.exp(-(t - aprieta) * 3.2) : 0;
	const mano = easeOutCubic(prog(t, desde + 0.1, aprieta));
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)})`}}>
			<div style={{transform: `scale(${1 - 0.1 * h + 0.03 * Math.sin(t * 8)})`, display: 'flex', alignItems: 'center', gap: 24, background: ya ? '#EDEAF6' : '#F0233C', color: ya ? TINTA : '#fff', border: `9px solid ${TINTA}`, borderRadius: 70, padding: '24px 46px 27px', boxShadow: `0 ${16 - 10 * h}px 0 ${TINTA}`}}>
				<span style={{...letra, fontSize: 76, lineHeight: 1, letterSpacing: -2}}>{ya ? '¡Suscrito!' : 'Suscribirse'}</span>
				<svg width={76} height={84} viewBox="-38 -8 76 84" style={{overflow: 'visible', transform: `rotate(${c}rad)`, transformOrigin: '50% 10%'}}>
					<path d="M0 0C20 0 24 16 24 34C24 46 32 50 32 56H-32C-32 50 -24 46 -24 34C-24 16 -20 0 0 0Z" fill={AMARILLO} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
					<circle cx={0} cy={64} r={9} fill={AMARILLO} stroke={TINTA} strokeWidth={7} />
				</svg>
			</div>
			<svg width={130} height={150} viewBox="0 0 130 150" style={{position: 'absolute', left: lerp(560, 330, mano) - 10 * h, top: lerp(260, 84, mano) - 14 * h, overflow: 'visible', transform: 'rotate(-14deg)'}}>
				<path d="M40 10C52 6 60 14 61 26L66 62C74 56 84 58 87 66C95 62 104 66 106 74C114 72 121 78 121 88C121 118 112 142 82 144C54 146 42 128 30 108C22 95 12 88 18 78C24 70 34 74 42 84L30 26C28 17 32 12 40 10Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
			</svg>
			{ya
				? Array.from({length: 10}, (_, i) => {
						const a = (i / 10) * Math.PI * 2;
						const d = lerp(150, 420, easeOutCubic(prog(t, aprieta, aprieta + 0.4)));
						return <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: 20, height: 46, marginLeft: -10, marginTop: -23, borderRadius: 10, background: [AMARILLO, '#7FE0F0', '#FF8FA8'][i % 3], border: `4px solid ${TINTA}`, transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.5}px) rotate(${a + Math.PI / 2}rad)`, opacity: 1 - prog(t, aprieta + 0.2, aprieta + 0.45)}} />;
					})
				: null}
		</div>
	);
};

/** relojito que corre mientras se piensa la respuesta */
export const Reloj: React.FC<Rato & {x: number; y: number; r?: number}> = ({t, desde, hasta, x, y, r = 78}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.2), 2) * (1 - prog(t, hasta - 0.1, hasta));
	const v = prog(t, desde + 0.1, hasta);
	const a = v * Math.PI * 2;
	return (
		<svg width={r * 2.6} height={r * 2.6} viewBox="-1.3 -1.3 2.6 2.6" style={{position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, transform: `scale(${Math.max(0.001, k)}) rotate(${4 * Math.sin(t * 24)}deg)`}}>
			{[-0.6, 0.6].map((q) => (
				<circle key={q} cx={q * 1.05} cy={-0.98} r={0.24} fill={AMARILLO} stroke={TINTA} strokeWidth={0.11} />
			))}
			<circle r={1} fill="#fff" stroke={TINTA} strokeWidth={0.15} />
			<path d={`M0 0L0 -0.86A0.86 0.86 0 ${v > 0.5 ? 1 : 0} 1 ${Math.sin(a) * 0.86} ${-Math.cos(a) * 0.86}Z`} fill="#FF5D6E" opacity={v > 0.01 && v < 0.999 ? 0.85 : 0} />
			<path d={`M0 0L${Math.sin(a) * 0.72} ${-Math.cos(a) * 0.72}`} stroke={TINTA} strokeWidth={0.13} strokeLinecap="round" />
			<circle r={0.11} fill={TINTA} />
		</svg>
	);
};

/** letrerito de color que se le cuelga a una cosa */
export const Etiquetita: React.FC<Rato & {x: number; y: number; texto: string; color: string; tam?: number}> = ({t, desde, hasta, x, y, texto, color, tam = 46}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.2), 2) * (1 - easeInOutCubic(prog(t, hasta - 0.12, hasta)));
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)})`, whiteSpace: 'nowrap'}}>
			<span style={{...letra, display: 'inline-block', background: color, color: '#fff', fontSize: tam, lineHeight: 1, padding: '11px 22px 13px', borderRadius: 16, border: `6px solid ${TINTA}`, boxShadow: '0 8px 0 rgba(0,0,0,0.25)'}}>{texto}</span>
		</div>
	);
};
