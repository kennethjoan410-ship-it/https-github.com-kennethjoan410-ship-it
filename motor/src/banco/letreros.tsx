import React, {useMemo} from 'react';
import type {Palabra} from '../tipos';
import {armarBloques} from '../ui/Subtitulos';
import {clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, prog} from '../util';

/* Todo lo escrito encima del 3D: marcador, nombres, sellos, tarjetas de datos, la lupa del botón y los subtítulos. */

const TINTA = '#1A1512';
const letra: React.CSSProperties = {fontFamily: 'InterDisplay', fontWeight: 900, letterSpacing: -0.5, whiteSpace: 'nowrap', textTransform: 'uppercase'};

/** número del marcador que da la vuelta como tablero viejo */
const Cifra: React.FC<{valor: number; cambio: number; t: number}> = ({valor, cambio, t}) => {
	const k = prog(t, cambio, cambio + 0.26);
	const v = k < 0.5 ? valor - 1 : valor;
	const s = k <= 0 || k >= 1 ? 1 : Math.abs(Math.cos(k * Math.PI));
	const b = 1 + 0.16 * Math.exp(-Math.max(0, t - cambio - 0.1) * 7) * (t > cambio ? 1 : 0);
	return (
		<div style={{width: 84, height: 84, background: '#15131A', borderRadius: 16, border: `5px solid ${TINTA}`, margin: '0 5px', position: 'relative', transform: `scale(${b})`, boxShadow: 'inset 0 0 0 3px #3A3646'}}>
			<div style={{...letra, position: 'absolute', inset: 0, fontSize: 72, lineHeight: '74px', textAlign: 'center', color: k > 0 && k < 1 ? '#FFD23F' : '#fff', transform: `scaleY(${Math.max(0.02, s)})`}}>{k <= 0 && cambio > 0 ? valor - 1 : v}</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 35, height: 4, background: 'rgba(0,0,0,0.75)'}} />
		</div>
	);
};

export type Equipo = {nombre: string; color: string; puntos: number; cambio: number};
/** marcador de futbol: banco contra Memo */
export const Marcador: React.FC<{t: number; desde: number; hasta: number; a: Equipo; b: Equipo; chip?: {texto: string; desde: number}; y?: number}> = ({t, desde, hasta, a, b, chip, y = 232}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.3), 1.6);
	const f = easeInOutCubic(prog(t, hasta - 0.18, hasta));
	const lado = (e: Equipo) => (
		<div style={{...letra, background: e.color, color: '#fff', fontSize: 50, lineHeight: '84px', height: 84, padding: '0 26px', borderRadius: 16, border: `5px solid ${TINTA}`, textShadow: '0 4px 0 rgba(0,0,0,0.3)'}}>{e.nombre}</div>
	);
	const kc = chip ? easeOutBack(prog(t, chip.desde, chip.desde + 0.26), 1.8) : 0;
	return (
		<div style={{position: 'absolute', left: 540, top: y - 420 * (1 - k) - 420 * f, transform: 'translate(-50%,-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', background: TINTA, padding: 9, borderRadius: 26, boxShadow: '0 10px 0 rgba(0,0,0,0.28)', position: 'relative', zIndex: 2}}>
				{lado(a)}
				<Cifra valor={a.puntos} cambio={a.cambio} t={t} />
				<Cifra valor={b.puntos} cambio={b.cambio} t={t} />
				{lado(b)}
			</div>
			{chip && kc > 0 ? (
				<div style={{...letra, position: 'absolute', top: 106, background: '#FFD23F', color: TINTA, fontSize: 42, lineHeight: '58px', padding: '6px 26px 4px', borderRadius: '0 0 20px 20px', border: `6px solid ${TINTA}`, borderTopWidth: 0, transform: `translateY(${(1 - kc) * -64}px)`, zIndex: 1}}>{chip.texto}</div>
			) : null}
		</div>
	);
};

/** nombre del personaje la primera vez que sale */
export const Nombre: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; nombre: string; que: string; color: string}> = ({t, desde, hasta, x, y, nombre, que, color}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.22), 2) * (1 - prog(t, hasta - 0.12, hasta));
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)}) rotate(-2deg)`, textAlign: 'center'}}>
			<div style={{...letra, display: 'inline-block', background: color, color: '#fff', fontSize: 52, lineHeight: 1, padding: '12px 24px 13px', borderRadius: 18, border: `6px solid ${TINTA}`, textShadow: '0 4px 0 rgba(0,0,0,0.28)'}}>{nombre}</div>
			<div>
				<div style={{...letra, display: 'inline-block', background: '#fff', color: TINTA, fontSize: 32, lineHeight: 1, padding: '8px 18px 9px', borderRadius: 12, border: `5px solid ${TINTA}`, marginTop: -8, boxShadow: '0 8px 0 rgba(0,0,0,0.25)'}}>{que}</div>
			</div>
		</div>
	);
};

/** sello de tinta que cae de golpe */
export const Sello: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; texto: string; color?: string; tam?: number; giro?: number; relleno?: boolean}> = ({t, desde, hasta, x, y, texto, color = '#FF3B4E', tam = 150, giro = -8, relleno = true}) => {
	if (t < desde || t > hasta) return null;
	const k = prog(t, desde, desde + 0.11);
	const s = lerp(2.7, 1, easeOutCubic(k)) * (1 + 0.05 * Math.exp(-(t - desde - 0.11) * 12) * (k >= 1 ? 1 : 0));
	const f = 1 - prog(t, hasta - 0.12, hasta);
	return (
		<div style={{...letra, position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s})`, opacity: Math.min(1, k * 1.6) * f, border: `${tam * 0.085}px solid ${color}`, borderRadius: tam * 0.2, padding: `${tam * 0.06}px ${tam * 0.2}px ${tam * 0.09}px`, background: relleno ? '#fff' : 'transparent', color, fontSize: tam, lineHeight: 1, letterSpacing: -2, boxShadow: `0 0 0 ${tam * 0.045}px ${TINTA}, 0 ${tam * 0.12}px 0 ${tam * 0.03}px rgba(0,0,0,0.28)`}}>{texto}</div>
	);
};

/** nota chiquita con el dato y de dónde sale */
export const Nota: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; children: React.ReactNode; tam?: number; color?: string}> = ({t, desde, hasta, x, y, children, tam = 38, color = '#FFD23F'}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutCubic(prog(t, desde, desde + 0.2)) * (1 - prog(t, hasta - 0.14, hasta));
	return (
		<div style={{...letra, position: 'absolute', left: x, top: y + (1 - k) * 26, transform: 'translate(-50%,-50%)', opacity: k, background: TINTA, color: '#fff', fontSize: tam, lineHeight: 1.15, padding: '11px 24px 13px', borderRadius: 18, borderLeft: `12px solid ${color}`, textAlign: 'center'}}>{children}</div>
	);
};

/** número grande con su explicación */
export const Dato: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; numero: string; abajo: string; fuente?: string; color?: string; cambio?: number; tam?: number}> = ({t, desde, hasta, x, y, numero, abajo, fuente, color = '#FFD23F', cambio = -9, tam = 170}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.24), 1.8) * (1 - prog(t, hasta - 0.14, hasta));
	const b = 1 + 0.14 * Math.exp(-Math.max(0, t - cambio) * 8) * (t > cambio && cambio > 0 ? 1 : 0);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)})`, textAlign: 'center'}}>
			<div style={{...letra, position: 'relative', fontSize: tam, lineHeight: 0.96, letterSpacing: -6, transform: `scale(${b})`, filter: 'drop-shadow(0 9px 0 rgba(0,0,0,0.3))'}}>
				<span style={{WebkitTextStroke: `${tam * 0.15}px ${TINTA}`, color: TINTA}}>{numero}</span>
				<span style={{position: 'absolute', left: 0, right: 0, top: 0, color}}>{numero}</span>
			</div>
			<div style={{...letra, display: 'inline-block', marginTop: 10, background: TINTA, color: '#fff', fontSize: 40, lineHeight: 1.12, padding: '9px 24px 12px', borderRadius: 18}}>
				{abajo}
				{fuente ? <div style={{fontSize: 26, color: '#C9C4D6', fontWeight: 700, letterSpacing: 0}}>{fuente}</div> : null}
			</div>
		</div>
	);
};

/** bandera de Dinamarca con su letrero */
export const Bandera: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; escala?: number}> = ({t, desde, hasta, x, y, escala = 1}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.26), 1.7) * (1 - prog(t, hasta - 0.14, hasta));
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k) * escala}) rotate(${2.5 * Math.sin(t * 5)}deg)`}}>
			<svg width={330} height={252} viewBox="0 0 330 252" style={{overflow: 'visible', filter: 'drop-shadow(0 11px 0 rgba(0,0,0,0.28))'}}>
				<rect x={4} y={4} width={322} height={244} rx={18} fill="#D9203A" stroke={TINTA} strokeWidth={11} />
				<path d="M118 10V242M10 126H320" stroke="#fff" strokeWidth={36} />
				<rect x={4} y={4} width={322} height={244} rx={18} fill="none" stroke={TINTA} strokeWidth={11} />
			</svg>
			<div style={{...letra, position: 'absolute', left: '50%', top: 262, transform: 'translate(-50%,0)', background: '#fff', color: TINTA, border: `6px solid ${TINTA}`, borderRadius: 16, fontSize: 46, lineHeight: 1, padding: '9px 22px 11px'}}>Dinamarca</div>
		</div>
	);
};

/** lupa de rayos X: el botón escondido debajo del mostrador */
export const Lupa: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; r: number; aprieta: number}> = ({t, desde, hasta, x, y, r, aprieta}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.3), 1.8) * (1 - prog(t, hasta - 0.1, hasta));
	const baja = easeOutCubic(prog(t, aprieta - 0.34, aprieta)) * 74 - 10 * prog(t, aprieta + 0.02, aprieta + 0.2);
	const hundido = t > aprieta - 0.03 ? 15 : 0;
	const puntos = (ps: string, w: number, c: string) => <path d={ps} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
	const dedos: [string, number][] = [['M52 -88 L52 6', 38], ['M14 -92 q-8 30 12 42', 36], ['M-20 -96 q-8 24 10 36', 34], ['M84 -104 q30 14 18 48', 32]];
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${(Math.max(0.001, k) * r) / 260})`}}>
			<svg width={560} height={560} viewBox="-280 -280 560 560" style={{overflow: 'visible', filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.3))', display: 'block'}}>
				<defs>
					<clipPath id="lupa">
						<circle r={246} />
					</clipPath>
				</defs>
				<circle r={262} fill={TINTA} />
				<g clipPath="url(#lupa)">
					<rect x={-280} y={-280} width={560} height={560} fill="#123F41" />
					<path d="M-280 -190H280M-280 -60H280M-280 70H280M-280 200H280" stroke="#1B5456" strokeWidth={9} />
					<rect x={-280} y={-280} width={560} height={78} fill="#B9803F" />
					<rect x={-280} y={-206} width={560} height={12} fill={TINTA} />
					{/* repisa con el botón */}
					<rect x={-190} y={150} width={400} height={150} fill="#8C5A2B" stroke={TINTA} strokeWidth={14} rx={10} />
					<rect x={-70} y={112} width={190} height={56} rx={14} fill="#D7DEEA" stroke={TINTA} strokeWidth={13} />
					<g transform={`translate(0 ${hundido})`}>
						<path d="M-38 116 V92 A63 34 0 0 1 88 92 V116Z" fill="#FF2E3E" stroke={TINTA} strokeWidth={13} strokeLinejoin="round" />
						<path d="M-14 84 A44 18 0 0 1 24 70" stroke="#FFB3BA" strokeWidth={11} strokeLinecap="round" fill="none" />
					</g>
					{/* ondas mudas */}
					{[0, 1, 2].map((i) => {
						const q = t > aprieta ? ((t - aprieta) * 1.15 + i / 3) % 1 : -1;
						if (q < 0 || t - aprieta < i * 0.28) return null;
						return <circle key={i} cx={25} cy={98} r={60 + 210 * q} fill="none" stroke="#FF5D6E" strokeWidth={12 * (1 - q)} opacity={0.9 * (1 - q)} />;
					})}
					{/* brazo de doña Chelo */}
					<g transform={`translate(-26 ${-22 + baja})`}>
						<path d="M66 -420 L58 -150" stroke={TINTA} strokeWidth={112} strokeLinecap="butt" />
						<path d="M66 -420 L58 -150" stroke="#1DA69B" strokeWidth={84} strokeLinecap="butt" />
						<rect x={2} y={-168} width={112} height={34} rx={12} fill="#FFF3DA" stroke={TINTA} strokeWidth={12} />
						{dedos.map(([d, w], i) => (
							<React.Fragment key={i}>{puntos(d, w + 25, TINTA)}</React.Fragment>
						))}
						<ellipse cx={42} cy={-104} rx={58} ry={42} fill={TINTA} />
						{dedos.map(([d, w], i) => (
							<React.Fragment key={i}>{puntos(d, w, '#EFC199')}</React.Fragment>
						))}
						<ellipse cx={42} cy={-104} rx={46} ry={30} fill="#EFC199" />
						<path d="M34 -72 V-46 M4 -74 V-56" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />
						<ellipse cx={52} cy={8} rx={12} ry={14} fill="#E8384F" />
					</g>
				</g>
				<circle r={250} fill="none" stroke="#FFC93C" strokeWidth={18} />
				<path d="M-168 -118 A206 206 0 0 1 -84 -188" stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.75} />
			</svg>
		</div>
	);
};

/** rayos X del bote: el fajo, y adentro del fajo el rastreador */
export const LupaFajo: React.FC<{t: number; desde: number; hasta: number; abre: number; x: number; y: number; r: number}> = ({t, desde, hasta, abre, x, y, r}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.28), 1.8) * (1 - prog(t, hasta - 0.12, hasta));
	const a = easeOutBack(prog(t, abre, abre + 0.24), 1.7);
	const late = t > abre + 0.1 ? 0.5 + 0.5 * Math.sin((t - abre) * 21) : 0;
	const brinca = 7 * Math.sin(t * 5);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${(Math.max(0.001, k) * r) / 260})`}}>
			<svg width={560} height={560} viewBox="-280 -280 560 560" style={{overflow: 'visible', filter: 'drop-shadow(0 14px 0 rgba(0,0,0,0.3))', display: 'block'}}>
				<defs>
					<clipPath id="lupafajo">
						<circle r={246} />
					</clipPath>
				</defs>
				<circle r={262} fill={TINTA} />
				<g clipPath="url(#lupafajo)">
					<rect x={-280} y={-280} width={560} height={560} fill="#2B2F63" />
					{[-190, -95, 0, 95, 190].map((q) => (
						<path key={q} d={`M${q} -280V280`} stroke="#383D7C" strokeWidth={16} />
					))}
					{/* basura del fondo */}
					<path d="M-280 280 V150 Q-200 96 -130 150 Q-70 108 -10 160 Q60 110 130 156 Q210 104 280 150 V280Z" fill="#1B1E46" stroke={TINTA} strokeWidth={12} />
					{[0, 1, 2].map((i) => {
						const q = t > abre + 0.12 ? ((t - abre - 0.12) * 1.3 + i / 3) % 1 : -1;
						if (q < 0 || t - abre - 0.12 < i * 0.25) return null;
						return <circle key={i} cx={0} cy={-6} r={70 + 210 * q} fill="none" stroke="#FF5D6E" strokeWidth={15 * (1 - q)} opacity={0.95 * (1 - q)} />;
					})}
					<g transform={`translate(0 ${brinca}) rotate(${3 * Math.sin(t * 4)})`}>
						{/* fajo de abajo */}
						<rect x={-172} y={34} width={344} height={84} rx={14} fill="#3B8F5E" stroke={TINTA} strokeWidth={14} />
						<path d="M-160 64H160M-160 88H160" stroke={TINTA} strokeWidth={5} opacity={0.5} />
						{/* rastreador */}
						<g transform={`translate(0 ${-6}) scale(${Math.max(0.001, a)})`}>
							<rect x={-74} y={-50} width={148} height={92} rx={16} fill="#2E3440" stroke={TINTA} strokeWidth={13} />
							<path d="M-40 -58V-104" stroke={TINTA} strokeWidth={22} strokeLinecap="round" />
							<path d="M-40 -58V-104" stroke="#8D97A8" strokeWidth={9} strokeLinecap="round" />
							<path d="M-52 20H4M-52 -2H-18" stroke="#6F7A8C" strokeWidth={9} strokeLinecap="round" />
							<circle cx={34} cy={-6} r={46} fill="#FF3040" opacity={0.45 * late} />
							<circle cx={34} cy={-6} r={24} fill={late > 0.45 ? '#FF5866' : '#8E1424'} stroke={TINTA} strokeWidth={9} />
						</g>
						{/* tapa del fajo: se levanta y deja ver lo que trae */}
						<g transform={`translate(${-34 * a} ${34 - 164 * a}) rotate(${-19 * a})`}>
							<rect x={-176} y={-64} width={352} height={78} rx={14} fill="#3B8F5E" stroke={TINTA} strokeWidth={14} />
							<path d="M-164 -52 L-120 -104 H120 L164 -52Z" fill="#5FC284" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" />
							<path d="M-38 -104 H38 L46 14 H-46Z" fill="#FFF3DA" stroke={TINTA} strokeWidth={12} strokeLinejoin="round" />
							<text x={0} y={-20} textAnchor="middle" fontFamily="InterDisplay" fontWeight={900} fontSize={76} fill="#2E7D4F">$</text>
						</g>
					</g>
				</g>
				<circle r={250} fill="none" stroke="#FFC93C" strokeWidth={18} />
				<path d="M-168 -118 A206 206 0 0 1 -84 -188" stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.75} />
			</svg>
		</div>
	);
};

/** manchas rojas en el vidrio de la cámara, que escurren */
export const TintaEnVidrio: React.FC<{t: number; desde: number; hasta: number}> = ({t, desde, hasta}) => {
	if (t < desde || t > hasta) return null;
	const f = 1 - prog(t, hasta - 0.4, hasta);
	const gs: [number, number, number, number, number][] = [[120, 420, 120, 0, 210], [960, 640, 145, 0.03, 260], [905, 1210, 85, 0.06, 150], [170, 1130, 95, 0.05, 170], [610, 330, 62, 0.08, 120], [330, 690, 40, 0.1, 70], [760, 1010, 34, 0.09, 60]];
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: f}}>
			{gs.map(([x, y, r, e, l], i) => {
				const k = easeOutBack(prog(t, desde + e, desde + e + 0.12), 2);
				if (k <= 0) return null;
				const c = easeOutCubic(prog(t, desde + 0.2, desde + 2.4)) * l;
				const ps = Array.from({length: 22}, (_, j) => {
					const a = (j / 22) * Math.PI * 2 + i;
					const q = r * k * (j % 2 ? 0.7 : 0.95 + 0.38 * Math.abs(Math.sin(j * 7.3 + i * 3)));
					return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
				}).join(' ');
				return (
					<g key={i} opacity={0.93}>
						<path d={`M${x} ${y} V${y + r * 0.6 + c}`} stroke="#C8102E" strokeWidth={r * 0.3} strokeLinecap="round" />
						<path d={`M${x + r * 0.42} ${y} V${y + r * 0.4 + c * 0.55}`} stroke="#C8102E" strokeWidth={r * 0.2} strokeLinecap="round" />
						<polygon points={ps} fill="#C8102E" stroke="#C8102E" strokeWidth={r * 0.16} strokeLinejoin="round" />
						<ellipse cx={x - r * 0.3} cy={y - r * 0.32} rx={r * 0.18} ry={r * 0.1} fill="#FF8C98" transform={`rotate(-30 ${x - r * 0.3} ${y - r * 0.32})`} />
					</g>
				);
			})}
		</svg>
	);
};

/** ¡PUM! de historieta */
export const Pum: React.FC<{t: number; desde: number; hasta: number; x: number; y: number; texto: string; tam?: number}> = ({t, desde, hasta, x, y, texto, tam = 250}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.16), 2.2);
	const f = 1 - prog(t, hasta - 0.12, hasta);
	const n = 15;
	const pico = (r1: number, r2: number) =>
		Array.from({length: n * 2}, (_, i) => {
			const a = (i / (n * 2)) * Math.PI * 2;
			const r = (i % 2 ? r2 : r1) * (1 + 0.1 * Math.sin(i * 5.1));
			return `${(Math.cos(a) * r * 1.28).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
		}).join(' ');
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k * f)}) rotate(${-7 + 2 * Math.sin(t * 40)}deg)`}}>
			<svg width={10} height={10} style={{overflow: 'visible', position: 'absolute', left: 0, top: 0}}>
				<polygon points={pico(tam * 1.38, tam * 0.95)} fill={TINTA} transform="translate(0 16)" opacity={0.3} />
				<polygon points={pico(tam * 1.38, tam * 0.95)} fill="#FF3B4E" stroke={TINTA} strokeWidth={16} strokeLinejoin="round" />
				<polygon points={pico(tam * 1.06, tam * 0.74)} fill="#FFD23F" />
			</svg>
			<div style={{...letra, position: 'absolute', transform: 'translate(-50%,-50%)', fontSize: tam, lineHeight: 1, letterSpacing: -8}}>
				<span style={{WebkitTextStroke: `${tam * 0.13}px ${TINTA}`, color: TINTA}}>{texto}</span>
				<span style={{position: 'absolute', left: 0, top: 0, color: '#fff'}}>{texto}</span>
			</div>
		</div>
	);
};

/** el teléfono suena: se entiende aunque el video esté sin volumen */
export const Riin: React.FC<{t: number; desde: number; hasta: number; x: number; y: number}> = ({t, desde, hasta, x, y}) => {
	if (t < desde || t > hasta) return null;
	const k = easeOutBack(prog(t, desde, desde + 0.12), 2) * (1 - prog(t, hasta - 0.08, hasta));
	return (
		<div style={{...letra, position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.max(0.001, k)}) rotate(${-8 + 5 * Math.sin(t * 70)}deg)`, fontSize: 104, letterSpacing: -3}}>
			<span style={{WebkitTextStroke: `18px ${TINTA}`, color: TINTA}}>¡Riiin!</span>
			<span style={{position: 'absolute', left: 0, top: 0, color: '#FF5D6E'}}>¡Riiin!</span>
		</div>
	);
};

const COLOR: Record<string, string> = {M: '#C7A5FF', T: '#FFA9C0', G: '#FFD23F', C: '#7FE9DA', K: '#9CCBFF', P: '#8FB6FF', D: '#8DFFB4', U: '#FFB877', R: '#8FE6DA', L: '#FFA9C0'};
const VERDE = '#3EE07B';
/** subtítulos palabra por palabra; el color dice quién habla */
export const Subtitulos: React.FC<{palabras: (Palabra & {q: string})[]; cortes: number[]; t: number; y: number; /** color de cada voz, si no es el de siempre */ colores?: Record<string, string>}> = ({palabras, cortes, t, y, colores = COLOR}) => {
	// ningún subtítulo se queda escrito cuando ya cambió la escena
	const bloques = useMemo(() => armarBloques(palabras, cortes).map((b) => ({...b, fin: Math.min(b.fin, cortes.find((c) => c > b.inicio + 0.1) ?? 99)})), [palabras, cortes]);
	const b = bloques.find((x) => t >= x.inicio - 0.06 && t < x.fin);
	if (!b) return null;
	const letras = b.palabras.reduce((a, p) => a + p.texto.length, 0);
	const tam = letras > 12 ? 86 : 98;
	const pegado = bloques.some((x) => x !== b && x.inicio - b.fin < 0.12 && x.inicio >= b.fin - 0.001);
	const salida = pegado ? 1 : clamp(1 - prog(t, b.fin - 0.1, b.fin));
	const quien = palabras[b.palabras[0].i].q;
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 24, fontFamily: 'InterDisplay', fontWeight: 900, fontSize: tam, lineHeight: 1.12, textTransform: 'uppercase', letterSpacing: -1, transform: `translateY(-50%) scale(${0.92 + 0.08 * salida})`, opacity: salida}}>
			{b.palabras.map((p, k) => {
				const sig = palabras[p.i + 1];
				if (t < p.inicio - 0.04) return null;
				const activa = t < (sig ? Math.min(sig.inicio, p.fin + 0.25) : p.fin + 0.25);
				const brinco = easeOutBack(prog(t, p.inicio - 0.04, p.inicio + 0.14), 2.2);
				const escala = (0.55 + 0.45 * brinco) * (activa ? (p.enfasis ? 1.2 : 1.1) : 1);
				const color = p.enfasis ? VERDE : activa ? colores[quien] ?? '#FFD23F' : '#FFFFFF';
				const reserva = (((p.enfasis ? 1.2 : 1.1) - 1) / 2) * p.texto.length * 0.62 * tam + (p.enfasis ? 6 : 0);
				return (
					<span key={k} style={{position: 'relative', display: 'inline-block', margin: `0 ${reserva.toFixed(1)}px`, transform: `translateY(${(1 - brinco) * 26}px) scale(${escala}) rotate(${p.enfasis && activa ? -3 : 0}deg)`, filter: 'drop-shadow(0 7px 0 rgba(0,0,0,0.35))', whiteSpace: 'nowrap'}}>
						<span style={{color: TINTA, WebkitTextStroke: `16px ${TINTA}`}}>{p.texto}</span>
						<span style={{position: 'absolute', left: 0, top: 0, color}}>{p.texto}</span>
					</span>
				);
			})}
		</div>
	);
};
