import React from 'react';
import {clamp, easeOutBack, easeOutCubic, prog} from '../util';

/* Letreros propios de la cárcel: la etiqueta de la parte 2, los graznidos, los latidos en pantalla y la bandera. */

export const TINTA = '#1A1512';
export const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, letterSpacing: -0.5, whiteSpace: 'nowrap', textTransform: 'uppercase'};

type Rato = {t: number; desde: number; hasta: number};

/** etiqueta amarilla de la esquina */
export const Etiqueta: React.FC<Rato & {texto: string}> = ({t, desde, hasta, texto}) => {
	if (t < desde || t > hasta) return null;
	const f = easeOutCubic(prog(t, hasta - 0.2, hasta));
	return <div style={{...letra, position: 'absolute', left: 34 - 420 * f, top: 142, background: '#FFD23F', color: TINTA, fontSize: 38, lineHeight: 1, padding: '12px 22px 13px', borderRadius: 16, border: `6px solid ${TINTA}`, transform: 'rotate(-4deg)', boxShadow: '0 8px 0 rgba(0,0,0,0.28)'}}>{texto}</div>;
};

/** sonido escrito, como en las historietas */
export const Onomatopeya: React.FC<Rato & {x: number; y: number; texto: string; color?: string; tam?: number; giro?: number; tiembla?: number}> = ({t, desde, hasta, x, y, texto, color = '#FF9A2E', tam = 118, giro = -8, tiembla = 1}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.12), 2.2) * (1 - prog(t, hasta - 0.09, hasta));
	return (
		<div style={{...letra, position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)}) rotate(${giro + 4 * tiembla * Math.sin(t * 60)}deg)`, fontSize: tam, lineHeight: 1, letterSpacing: -3, filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.3))'}}>
			<span style={{WebkitTextStroke: `${tam * 0.17}px ${TINTA}`, color: TINTA}}>{texto}</span>
			<span style={{position: 'absolute', left: 0, top: 0, color}}>{texto}</span>
		</div>
	);
};

/** forma de un latido: p va de 0 a 1 dentro de cada golpe */
const onda = (p: number) => {
	const g = (c: number, a: number, w: number) => a * Math.exp(-(((p - c) / w) ** 2));
	return g(0.08, 0.13, 0.03) - g(0.165, 0.2, 0.014) + g(0.2, 1, 0.017) - g(0.24, 0.42, 0.017) + g(0.42, 0.24, 0.05);
};
/** pantalla con los latidos que oye el aparato */
export const Electro: React.FC<Rato & {x: number; y: number; ritmo: number; inicio: number; alarma: number; escala?: number}> = ({t, desde, hasta, x, y, ritmo, inicio, alarma, escala = 1}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.26), 1.7) * (1 - prog(t, hasta - 0.12, hasta));
	const W = 700;
	const H = 210;
	const rojo = t > alarma;
	const color = rojo ? '#FF5D6E' : '#5CFFA0';
	const u0 = (t - inicio) / ritmo;
	const n = 260;
	const d = Array.from({length: n + 1}, (_, i) => {
		// la orilla derecha es este momento; caben tres latidos y medio
		const u = u0 - 3.4 * (1 - i / n);
		const v = u < 0 ? 0 : onda(((u % 1) + 1) % 1);
		return `${i ? 'L' : 'M'}${((i / n) * W).toFixed(1)} ${(H * 0.66 - v * H * 0.5).toFixed(1)}`;
	}).join('');
	const p = ((u0 % 1) + 1) % 1;
	const late = Math.exp(-Math.max(0, p - 0.2) * 8) * (p > 0.2 ? 1 : 0);
	const pasa = rojo ? 0.5 + 0.5 * Math.sin((t - alarma) * 15) : 0;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k) * escala}) rotate(-1.2deg)`, background: '#FFC93C', border: `9px solid ${TINTA}`, borderRadius: 38, padding: 16, boxShadow: '0 13px 0 rgba(0,0,0,0.3)'}}>
			<div style={{background: rojo ? `rgb(${70 + 50 * pasa},16,34)` : '#0F3B34', border: `7px solid ${TINTA}`, borderRadius: 24, width: W + 150, height: H, position: 'relative', overflow: 'hidden'}}>
				<svg width={W + 150} height={H} style={{position: 'absolute', left: 0, top: 0}}>
					{Array.from({length: 17}, (_, i) => <path key={i} d={`M${i * 52} 0V${H}`} stroke={rojo ? '#7E2436' : '#1B5C50'} strokeWidth={3} />)}
					{Array.from({length: 4}, (_, i) => <path key={i} d={`M0 ${i * 52 + 26}H${W + 150}`} stroke={rojo ? '#7E2436' : '#1B5C50'} strokeWidth={3} />)}
					<path d={d} fill="none" stroke={color} strokeWidth={22} opacity={0.22} strokeLinejoin="round" strokeLinecap="round" />
					<path d={d} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
					<circle cx={W} cy={H * 0.66 - (u0 < 0 ? 0 : onda(p)) * H * 0.5} r={13} fill="#fff" />
					<g transform={`translate(${W + 80} ${H * 0.52}) scale(${1 + 0.32 * late})`}>
						<path d="M0 44 C-62 2 -50 -46 -20 -44 C-6 -43 0 -30 0 -24 C0 -30 6 -43 20 -44 C50 -46 62 2 0 44Z" fill="#FF4D6D" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" />
						<path d="M-30 -20 Q-28 -32 -18 -33" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" />
					</g>
				</svg>
			</div>
		</div>
	);
};

/** bandera de Brasil con su letrero */
export const Brasil: React.FC<Rato & {x: number; y: number; escala?: number}> = ({t, desde, hasta, x, y, escala = 1}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.26), 1.7) * (1 - prog(t, hasta - 0.14, hasta));
	const estrellas: [number, number, number][] = [[138, 142, 3.4], [152, 160, 4.4], [166, 148, 3], [176, 168, 4.2], [190, 152, 3.4], [160, 176, 3], [186, 178, 3.2], [146, 174, 2.6], [172, 106, 4]];
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k) * escala}) rotate(${2.4 * Math.sin(t * 5)}deg)`}}>
			<svg width={330} height={236} viewBox="0 0 330 236" style={{overflow: 'visible', filter: 'drop-shadow(0 11px 0 rgba(0,0,0,0.28))', display: 'block'}}>
				<defs>
					<clipPath id="globoBrasil">
						<circle cx={165} cy={118} r={53} />
					</clipPath>
				</defs>
				<rect x={4} y={4} width={322} height={228} rx={18} fill="#1E9E4A" />
				<path d="M165 27 L298 118 L165 209 L32 118Z" fill="#FFD829" />
				<circle cx={165} cy={118} r={53} fill="#24408E" />
				<g clipPath="url(#globoBrasil)">
					<path d="M100 122 Q165 78 240 142" stroke="#fff" strokeWidth={13} fill="none" />
					{estrellas.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#fff" />)}
				</g>
				<rect x={4} y={4} width={322} height={228} rx={18} fill="none" stroke={TINTA} strokeWidth={11} />
			</svg>
			<div style={{...letra, position: 'absolute', left: '50%', top: 246, transform: 'translate(-50%,0)', background: '#fff', color: TINTA, border: `6px solid ${TINTA}`, borderRadius: 16, fontSize: 46, lineHeight: 1, padding: '9px 22px 11px'}}>Brasil</div>
		</div>
	);
};

/** cuenta grande que sube y se voltea a cero */
export const Conteo: React.FC<Rato & {x: number; y: number; numero: number; arriba: string; abajo: string; golpe: number; color: string; tam?: number}> = ({t, desde, hasta, x, y, numero, arriba, abajo, golpe, color, tam = 190}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.24), 1.8) * (1 - prog(t, hasta - 0.12, hasta));
	const b = t > golpe && golpe > 0 ? 1 + 0.28 * Math.exp(-(t - golpe) * 7) : 1;
	const g = clamp((t - golpe) / 0.01) * 6 * Math.exp(-Math.max(0, t - golpe) * 5) * Math.sin((t - golpe) * 30);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)})`, textAlign: 'center'}}>
			<div style={{...letra, display: 'inline-block', background: '#fff', color: TINTA, border: `6px solid ${TINTA}`, fontSize: 38, lineHeight: 1, padding: '9px 20px 11px', borderRadius: 16, marginBottom: -4, position: 'relative', zIndex: 2}}>{arriba}</div>
			<div style={{...letra, position: 'relative', fontSize: tam, lineHeight: 0.98, letterSpacing: -7, transform: `scale(${b}) rotate(${g}deg)`, filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.3))'}}>
				<span style={{WebkitTextStroke: `${tam * 0.15}px ${TINTA}`, color: TINTA}}>{numero}</span>
				<span style={{position: 'absolute', left: 0, right: 0, top: 0, color}}>{numero}</span>
			</div>
			<div style={{...letra, display: 'inline-block', background: TINTA, color: '#fff', fontSize: 40, lineHeight: 1.1, padding: '9px 24px 12px', borderRadius: 18, marginTop: 6}}>{abajo}</div>
		</div>
	);
};
