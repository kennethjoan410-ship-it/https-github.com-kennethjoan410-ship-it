import React from 'react';
import {azar, clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, prog} from '../util';

/* Lo que va encima del 3D: globos de diálogo, contadores, rótulos con línea y transiciones. */

const TINTA = '#121212';
const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, letterSpacing: -0.5, whiteSpace: 'nowrap', textTransform: 'uppercase'};

/** globo de historieta. cola: a dónde apunta (en píxeles) */
export const Globo: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; cola: [number, number]; tam?: number; grito?: boolean; children: React.ReactNode}> = ({t, desde, hasta, x, y, cola, tam = 74, grito, children}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.2), 2.4);
	const f = 1 - easeOutCubic(prog(t, hasta - 0.1, hasta));
	const s = Math.max(0.001, k * f);
	const tx = grito ? 7 * Math.sin(t * 52) : 0;
	const ty = grito ? 6 * Math.cos(t * 71) : 4 * Math.sin(t * 5);
	const ang = Math.atan2(cola[1] - y, cola[0] - x);
	const nx = Math.cos(ang + Math.PI / 2) * 38;
	const ny = Math.sin(ang + Math.PI / 2) * 38;
	const bx = Math.cos(ang) * 20;
	const by = Math.sin(ang) * 20;
	const dx = cola[0] - x;
	const dy = cola[1] - y;
	return (
		<div style={{position: 'absolute', left: x + tx, top: y + ty, transform: `scale(${s}) rotate(${(1 - k) * 10 + (grito ? 2 * Math.sin(t * 41) : 0)}deg)`, transformOrigin: '0 0'}}>
			<svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<path d={`M${bx + nx} ${by + ny} L${dx} ${dy} L${bx - nx} ${by - ny}Z`} fill="rgba(0,0,0,0.28)" stroke="rgba(0,0,0,0.28)" strokeWidth={14} strokeLinejoin="round" transform="translate(0 11)" />
				<path d={`M${bx + nx} ${by + ny} L${dx} ${dy} L${bx - nx} ${by - ny}Z`} fill="#fff" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" />
			</svg>
			<div style={{...letra, position: 'absolute', transform: 'translate(-50%, -50%)', background: '#fff', border: `7px solid ${TINTA}`, borderRadius: 64, padding: '20px 44px 22px', fontSize: tam, lineHeight: 1.02, color: TINTA, textAlign: 'center', boxShadow: '0 11px 0 rgba(0,0,0,0.28)'}}>{children}</div>
		</div>
	);
};

/** tarjeta que cuenta meses o días */
export const Contador: React.FC<{t: number; desde: number; hasta: number; nombre: string; valor: number; color: string; cambio: number; x?: number; y?: number; nota?: string}> = ({t, desde, hasta, nombre, valor, color, cambio, x = 872, y = 372, nota}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.26), 2);
	const f = 1 - prog(t, hasta - 0.14, hasta);
	const b = 1 + 0.2 * Math.exp(-Math.max(0, t - cambio) * 11);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k * f)}) rotate(${(1 - k) * 14 + 3}deg)`}}>
			<div style={{...letra, width: 226, background: '#fff', border: `7px solid ${TINTA}`, borderRadius: 38, overflow: 'hidden', textAlign: 'center', boxShadow: '0 11px 0 rgba(0,0,0,0.28)'}}>
				<div style={{background: color, fontSize: 46, lineHeight: '64px', color: TINTA, borderBottom: `6px solid ${TINTA}`}}>{nombre}</div>
				<div style={{fontSize: String(valor).length > 2 ? 98 : 124, lineHeight: '136px', color: TINTA, letterSpacing: -4, transform: `scale(${b})`}}>{valor}</div>
			</div>
			{nota ? <div style={{fontFamily: 'InterDisplay', fontWeight: 700, fontSize: 32, color: '#fff', textAlign: 'center', marginTop: 16, textShadow: '0 3px 8px rgba(0,0,0,0.75), 0 0 4px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>{nota}</div> : null}
		</div>
	);
};

/** nombre de una parte, con línea hasta el punto exacto */
export const Rotulo: React.FC<{t: number; desde: number; hasta: number; texto: string; color: string; x: number; y: number; punto: [number, number]; tam?: number}> = ({t, desde, hasta, texto, color, x, y, punto, tam = 56}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.22), 2);
	const f = 1 - prog(t, hasta - 0.12, hasta);
	const l = easeOutCubic(prog(t, desde + 0.05, desde + 0.28)) * f;
	const qx = lerp(x, punto[0], l);
	const qy = lerp(y, punto[1], l);
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<line x1={x} y1={y} x2={qx} y2={qy} stroke={TINTA} strokeWidth={17} strokeLinecap="round" />
				<line x1={x} y1={y} x2={qx} y2={qy} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
				<circle cx={qx} cy={qy} r={17 * l} fill="#fff" stroke={TINTA} strokeWidth={7 * l} />
			</svg>
			<div style={{...letra, position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k * f)})`, background: color, color: TINTA, fontSize: tam, lineHeight: 1, padding: '15px 28px 17px', borderRadius: 24, border: `6px solid ${TINTA}`, boxShadow: '0 9px 0 rgba(0,0,0,0.28)'}}>{texto}</div>
		</>
	);
};

const orilla = (x0: number, fase: number, y: number) => x0 + 62 * Math.sin(y / 150 + fase) + 34 * Math.sin(y / 58 - fase * 1.4) + 16 * Math.sin(y / 27 + fase * 2.3);

/** una ola de caricatura que tapa la pantalla y cambia la escena; tc es cuando tapa todo */
export const Ola: React.FC<{t: number; tc: number; lado?: 1 | -1}> = ({t, tc, lado = 1}) => {
	const k = (t - (tc - 0.34)) / 0.72;
	if (k <= 0 || k >= 1) return null;
	const x = lerp(1240, -1790, k);
	const capas: [number, string][] = [[-74, '#FFFFFF'], [-22, '#C9F6FF'], [40, '#63DCE8'], [130, '#26BBD2'], [270, '#149FC2']];
	const ys = Array.from({length: 41}, (_, i) => -40 + i * 50);
	const r = azar(8);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, transform: lado < 0 ? 'scaleX(-1)' : undefined}}>
			{capas.map(([d, c], i) => {
				const izq = ys.map((y) => `${orilla(x + d, t * 9 + i * 0.7, y).toFixed(1)},${y}`);
				const der = [...ys].reverse().map((y) => `${orilla(x + 1640 - d, t * 8 + 2 + i * 0.7, y).toFixed(1)},${y}`);
				return <polygon key={i} points={[...izq, ...der].join(' ')} fill={c} />;
			})}
			{Array.from({length: 34}, (_, i) => {
				const q = {a: r(), b: r(), c: r()};
				const y = q.a * 1920;
				const adelante = i % 2;
				const cx = adelante ? orilla(x - 74, t * 9, y) - 20 - q.b * 170 : orilla(x + 1714, t * 8 + 2, y) + 10 + q.b * 120;
				return <circle key={i} cx={cx} cy={y + (q.c - 0.5) * 240 * Math.sin(k * Math.PI)} r={8 + q.c * 26} fill={i % 3 ? '#FFFFFF' : '#C9F6FF'} />;
			})}
			{Array.from({length: 16}, (_, i) => {
				const q = {a: r(), b: r(), c: r()};
				return <circle key={`b${i}`} cx={x + 330 + q.b * 1000} cy={((q.a * 2000 - t * 420 * (0.6 + q.c)) % 2000 + 2000) % 2000 - 40} r={10 + q.c * 24} fill="none" stroke="#BFF3FF" strokeWidth={6} opacity={0.75} />;
			})}
		</svg>
	);
};

/** se cierra y se abre en círculo (para meterse por el ojo) */
export const Iris: React.FC<{t: number; tc: number; centro: [number, number]}> = ({t, tc, centro}) => {
	const cierra = prog(t, tc - 0.24, tc - 0.02);
	const abre = prog(t, tc + 0.03, tc + 0.36);
	if (cierra <= 0 || abre >= 1) return null;
	const r = t < tc ? lerp(1250, 0, Math.pow(cierra, 0.7)) : lerp(0, 1300, Math.pow(abre, 1.7));
	const [x, y] = centro;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<path fillRule="evenodd" fill="#2B160C" d={`M-10 -10H1090V1930H-10Z M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`} />
			<circle cx={x} cy={y} r={r + 7} fill="none" stroke="#FFD23F" strokeWidth={14} opacity={r > 10 ? 1 : 0} />
		</svg>
	);
};

/** hojas de palmera que cruzan la pantalla */
export const Hojas: React.FC<{t: number; tc: number}> = ({t, tc}) => {
	const k0 = (t - (tc - 0.3)) / 0.64;
	if (k0 <= 0 || k0 >= 1) return null;
	const filas = [0, 1, 2, 3, 4];
	const colores = ['#2E8B3D', '#4FA83D', '#37993F', '#63B944', '#2E8B3D'];
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			{filas.map((i) => {
				const k = clamp((k0 - (i % 2) * 0.05) / 0.95);
				const dir = i % 2 ? -1 : 1;
				const x = lerp(1900, -1900, k) * dir + 540;
				const y = 130 + i * 415;
				return (
					<g key={i} transform={`translate(${x} ${y}) rotate(${(i % 2 ? 6 : -6) + 4 * Math.sin(t * 9 + i)}) scale(${dir} 1)`}>
						<path d="M-1500 0 C-1100 -430 700 -450 1500 0 C700 450 -1100 430 -1500 0Z" fill={colores[i]} stroke={TINTA} strokeWidth={14} />
						<path d="M-1500 0 L1400 0" stroke="#B7E26A" strokeWidth={20} />
						{Array.from({length: 15}, (_, j) => (
							<path key={j} d={`M${-1250 + j * 180} 0 q70 -150 190 -${250 - Math.abs(j - 7) * 14} M${-1250 + j * 180} 0 q70 150 190 ${250 - Math.abs(j - 7) * 14}`} stroke="rgba(0,0,0,0.22)" strokeWidth={9} fill="none" />
						))}
					</g>
				);
			})}
		</svg>
	);
};

/** rayas de velocidad para la caída */
export const Rayas: React.FC<{t: number; desde: number; hasta: number}> = ({t, desde, hasta}) => {
	if (t < desde || t > hasta) return null;
	const r = azar(19);
	const op = Math.min(1, prog(t, desde, desde + 0.12)) * (1 - prog(t, hasta - 0.08, hasta));
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
			{Array.from({length: 44}, (_, i) => {
				const a = (i / 44) * Math.PI * 2 + r() * 0.12;
				const v = r();
				const k = (t * (2.6 + v * 2) + r()) % 1;
				const d0 = lerp(560, 1250, k);
				const l = 170 + v * 240;
				const cx = 540;
				const cy = 760;
				return <line key={i} x1={cx + Math.cos(a) * d0 * 0.8} y1={cy + Math.sin(a) * d0} x2={cx + Math.cos(a) * (d0 + l) * 0.8} y2={cy + Math.sin(a) * (d0 + l)} stroke="#fff" strokeWidth={6 + v * 9} strokeLinecap="round" opacity={0.75 * Math.sin(Math.PI * k)} />;
			})}
		</svg>
	);
};

/** botón de la pregunta: agua o carne */
export const Opcion: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; texto: string; color: string; tipo: 'agua' | 'carne'; /** 0 a 1: se esconde cuando su mesa sale de la pantalla */ ver?: number}> = ({t, desde, hasta, x, y, texto, color, tipo, ver = 1}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.24), 2.6);
	const f = 1 - prog(t, hasta - 0.12, hasta);
	const b = 1 + 0.16 * Math.exp(-(t - desde) * 5) * Math.sin((t - desde) * 22);
	return (
		<div style={{...letra, position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k * f * b * ver)}) rotate(${tipo === 'agua' ? -4 : 4}deg)`, background: color, border: `7px solid ${TINTA}`, borderRadius: 34, padding: '14px 30px 16px 22px', fontSize: 62, lineHeight: 1, color: TINTA, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 11px 0 rgba(0,0,0,0.28)'}}>
			<svg width={54} height={62} viewBox="0 0 54 62">
				{tipo === 'agua' ? (
					<>
						<path d="M27 4 C40 24 48 32 48 42 A21 18 0 0 1 6 42 C6 32 14 24 27 4Z" fill="#fff" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
						<path d="M17 42 a10 9 0 0 0 9 9" stroke="#2FA8D8" strokeWidth={5} fill="none" strokeLinecap="round" />
					</>
				) : (
					<>
						<circle cx={27} cy={31} r={23} fill="#7A4A2A" stroke={TINTA} strokeWidth={6} />
						<circle cx={27} cy={31} r={16.5} fill="#fff" />
						<circle cx={27} cy={31} r={8.5} fill="#EADFCB" />
					</>
				)}
			</svg>
			{texto}
		</div>
	);
};

/** globito de comentarios para el final */
export const IconoComentario: React.FC<{t: number; desde: number; hasta: number; x: number; y: number}> = ({t, desde, hasta, x, y}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.26), 2.6) * (1 - easeInOutCubic(prog(t, hasta - 0.2, hasta)));
	return (
		<svg width={250} height={220} viewBox="0 0 250 220" style={{position: 'absolute', left: x - 125, top: y - 110, transform: `scale(${Math.max(0.001, k)}) rotate(${6 * Math.sin(t * 11)}deg)`, overflow: 'visible'}}>
			<path d="M40 12 H210 A32 32 0 0 1 242 44 V128 A32 32 0 0 1 210 160 H128 L84 206 L88 160 H40 A32 32 0 0 1 8 128 V44 A32 32 0 0 1 40 12Z" fill="rgba(0,0,0,0.28)" transform="translate(0 11)" />
			<path d="M40 12 H210 A32 32 0 0 1 242 44 V128 A32 32 0 0 1 210 160 H128 L84 206 L88 160 H40 A32 32 0 0 1 8 128 V44 A32 32 0 0 1 40 12Z" fill="#3EE07B" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
			{[0, 1, 2].map((i) => (
				<circle key={i} cx={78 + i * 47} cy={86 - 16 * Math.max(0, Math.sin(t * 11 - i * 0.8))} r={16} fill="#fff" stroke={TINTA} strokeWidth={7} />
			))}
		</svg>
	);
};
