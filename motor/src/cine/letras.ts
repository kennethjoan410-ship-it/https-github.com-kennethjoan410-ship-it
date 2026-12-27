import {golpe, paso, resorte, tiembla} from './actua';
import {clamp, con, elipse, lineal, poli, ruta, type X} from './pincel';

/* Letreros del estilo cine, pintados en el mismo lienzo: subtítulos palabra por palabra, notas de papel,
   letras de máquina de escribir, etiqueta de pista, globos y letras grandes doradas. */

export const ALTA = "'League Gothic'";
export const MAQ = "'Special Elite'";
const TINTA = '#0d0a18';

export type Voz = 'I' | 'M' | 'A' | 'D';
export type Palabra = {texto: string; inicio: number; fin: number; linea: number; enfasis: boolean; q: string};
/** color de la palabra que se está diciendo, según quién habla */
export const COLOR: Record<string, string> = {I: '#ffe9ad', M: '#cfb0ff', A: '#9fd4ff', D: '#a9ee9a', T: '#ffb0d2'};

const limpio = (x: X) => {
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.globalCompositeOperation = 'source-over';
	x.filter = 'none';
	x.shadowColor = 'transparent';
	x.shadowBlur = 0;
	x.shadowOffsetX = 0;
	x.shadowOffsetY = 0;
	x.letterSpacing = '0px';
};
const dorado = (x: X, y0: number, y1: number) => lineal(x, 0, y0, 0, y1, [0, '#fff6cf'], [0.36, '#ffd964'], [0.55, '#f2ab2e'], [0.6, '#d98a1e'], [0.85, '#f6bd45'], [1, '#ffe79a']);
/** entra de golpe y se va rápido */
const entra = (t: number, a: number, b: number) => ({k: resorte(t - a, 2.6, 11), alfa: clamp((t - a) / 0.06) * clamp((b - t) / 0.1)});

// ------------------------------------------------------------------ subtítulos
type Bloque = {ps: Palabra[]; inicio: number; fin: number};
export function bloques(palabras: Palabra[], cortes: number[]): Bloque[] {
	const r: Bloque[] = [];
	let ps: Palabra[] = [];
	const cierra = () => {
		if (ps.length) r.push({ps, inicio: ps[0].inicio, fin: ps[ps.length - 1].fin});
		ps = [];
	};
	for (const p of palabras) {
		const antes = ps[ps.length - 1];
		const letras = ps.reduce((a, q) => a + q.texto.length + 1, 0) + p.texto.length;
		const corta = antes && cortes.some((c) => c > antes.inicio + 0.1 && c <= p.inicio + 0.06);
		if (ps.length && (ps.length >= 4 || letras > 20 || antes.linea !== p.linea || corta)) cierra();
		ps.push(p);
		if (/[.,:;!?…]$/.test(p.texto)) cierra();
	}
	cierra();
	r.forEach((b, i) => {
		const sig = r[i + 1]?.inicio ?? 99;
		b.fin = Math.min(b.fin + 0.55, sig - 0.03, cortes.find((c) => c > b.inicio + 0.12) ?? 99);
	});
	return r;
}
export function subtitulos(x: X, t: number, bs: Bloque[], y: number) {
	const b = bs.find((q) => t >= q.inicio - 0.05 && t < q.fin);
	if (!b) return;
	limpio(x);
	const tam = 124;
	const ESP = 30;
	x.font = `400 ${tam}px ${ALTA}`;
	x.letterSpacing = '2px';
	x.textAlign = 'center';
	x.textBaseline = 'alphabetic';
	x.lineJoin = 'round';
	const an = b.ps.map((p) => x.measureText(p.texto.toUpperCase()).width * (p.enfasis ? 1.16 : 1));
	const total = an.reduce((a, v) => a + v, 0) + ESP * (an.length - 1);
	const k = Math.min(1, 930 / total);
	let cx = 540 - (total * k) / 2;
	b.ps.forEach((p, i) => {
		const w = an[i] * k;
		const px = cx + w / 2;
		cx += w + ESP * k;
		const u = t - (p.inicio - 0.045);
		if (u < 0) return;
		const sig = b.ps[i + 1];
		const activa = t < (sig ? sig.inicio : p.fin + 0.28);
		const s = k * (p.enfasis ? 1.16 : 1) * (0.72 + 0.28 * resorte(u, 3, 13)) * (activa ? 1.05 : 1);
		x.save();
		x.translate(px, y);
		if (p.enfasis) x.rotate(-0.022 * clamp(1 - u * 1.4));
		x.scale(s, s);
		x.globalAlpha = clamp(u / 0.05);
		const T = p.texto.toUpperCase();
		x.shadowColor = 'rgba(4,2,14,.8)';
		x.shadowBlur = 20;
		x.shadowOffsetY = 7;
		x.strokeStyle = TINTA;
		x.lineWidth = 17;
		x.strokeText(T, 0, 0);
		x.shadowColor = 'transparent';
		x.fillStyle = p.enfasis ? dorado(x, -tam * 0.74, 0) : activa ? COLOR[p.q] ?? '#fff' : '#ffffff';
		x.fillText(T, 0, 0);
		x.restore();
	});
	limpio(x);
}

// ------------------------------------------------------------------ letras de máquina
/** se escribe solo, letra por letra, y se queda hasta b */
export function tecleado(x: X, t: number, a: number, b: number, texto: string, px: number, py: number, o: {tam?: number; color?: string; dura?: number; fondo?: string | null; centro?: boolean} = {}) {
	if (t < a || t > b) return;
	limpio(x);
	const tam = o.tam ?? 60;
	const n = Math.min(texto.length, Math.ceil(((t - a) / (o.dura ?? texto.length * 0.05)) * texto.length));
	x.globalAlpha = clamp((b - t) / 0.12);
	x.font = `400 ${tam}px ${MAQ}`;
	x.textAlign = 'left';
	x.textBaseline = 'middle';
	const todo = x.measureText(texto).width;
	const x0 = o.centro ? px - todo / 2 : px;
	if (o.fondo !== null) {
		const w = x.measureText(texto.slice(0, n)).width;
		x.fillStyle = o.fondo ?? 'rgba(8,8,22,.72)';
		x.fillRect(x0 - tam * 0.36, py - tam * 0.72, w + tam * 0.86, tam * 1.34);
	}
	x.fillStyle = o.color ?? '#fbf1d6';
	x.fillText(texto.slice(0, n), x0, py);
	// cursor
	if (n < texto.length || Math.floor(t * 3.4) % 2 === 0) {
		const w = x.measureText(texto.slice(0, n)).width;
		x.fillRect(x0 + w + tam * 0.08, py - tam * 0.44, tam * 0.1, tam * 0.84);
	}
	limpio(x);
}

// ------------------------------------------------------------------ notas de papel
/** tira de papel con una nota corta: datos que se dicen de verdad */
export function nota(x: X, t: number, a: number, b: number, textos: string | string[], px: number, py: number, o: {tam?: number; giro?: number; papel?: string; tinta?: string} = {}) {
	if (t < a || t > b) return;
	const {k, alfa} = entra(t, a, b);
	limpio(x);
	const rs = Array.isArray(textos) ? textos : [textos];
	const tam = o.tam ?? 40;
	x.font = `400 ${tam}px ${MAQ}`;
	const w = Math.max(...rs.map((r) => x.measureText(r).width)) + tam * 1.5;
	const h = rs.length * tam * 1.24 + tam * 0.76;
	x.translate(px, py);
	x.rotate((o.giro ?? -0.02) + (1 - k) * 0.12);
	x.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
	x.globalAlpha = alfa;
	x.shadowColor = 'rgba(8,3,16,.6)';
	x.shadowBlur = 22;
	x.shadowOffsetY = 9;
	x.fillStyle = o.papel ?? '#f6ecd2';
	x.fill(ruta([[-w / 2, -h / 2 + 2, 1], [-w * 0.2, -h / 2 - 1.5, 0.4], [w / 2, -h / 2 + 1, 1], [w / 2 + 2, 0, 0.4], [w / 2 - 1, h / 2, 1], [0, h / 2 + 2, 0.4], [-w / 2 + 1, h / 2 - 1, 1], [-w / 2 - 2, 0, 0.4]]));
	x.shadowColor = 'transparent';
	x.fillStyle = 'rgba(120,80,30,.12)';
	x.fillRect(-w / 2, h / 2 - 8, w, 7);
	x.fillStyle = o.tinta ?? '#2a1a24';
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	rs.forEach((r, i) => x.fillText(r, 0, (i - (rs.length - 1) / 2) * tam * 1.24 + tam * 0.08));
	limpio(x);
}

// ------------------------------------------------------------------ etiqueta de evidencia
export function etiquetaPista(x: X, t: number, a: number, b: number, n: number, texto: string, px = 330, py = 250) {
	if (t < a || t > b) return;
	limpio(x);
	const k = resorte(t - a, 1.9, 5.5);
	x.globalAlpha = clamp((b - t) / 0.1);
	// cuelga de un hilo y se mece
	x.translate(px, -30);
	x.rotate((1 - k) * 0.5 + 0.012 * Math.sin(t * 2.2));
	x.strokeStyle = '#d8b98a';
	x.lineWidth = 5;
	x.beginPath();
	x.moveTo(-190, 0);
	x.lineTo(-190, py - 24);
	x.stroke();
	x.translate(0, py + 40 - (1 - clamp((t - a) / 0.12)) * 300);
	const p = ruta([[-262, -56, 0.8], [-214, -92, 0.8], [262, -92, 0.9], [262, 92, 0.9], [-214, 92, 0.8], [-262, 56, 0.8]]);
	x.save();
	x.shadowColor = 'rgba(8,3,16,.65)';
	x.shadowBlur = 28;
	x.shadowOffsetY = 12;
	x.fillStyle = lineal(x, -262, -92, 262, 92, [0, '#f0cf92'], [0.6, '#e0b26c'], [1, '#c48f4c']);
	x.fill(p);
	x.restore();
	x.strokeStyle = 'rgba(110,56,20,.55)';
	x.lineWidth = 4;
	x.stroke(ruta([[-248, -50, 0.8], [-207, -79, 0.8], [249, -79, 0.9], [249, 79, 0.9], [-207, 79, 0.8], [-248, 50, 0.8]]));
	x.fillStyle = '#2a1622';
	x.fill(elipse(-222, 0, 13, 13));
	x.fillStyle = '#c8233c';
	x.fill(elipse(182, 0, 63, 63));
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.fillStyle = '#fff6e4';
	x.font = `400 112px ${ALTA}`;
	x.fillText(`${n}`, 182, 6);
	x.fillStyle = '#43160f';
	x.font = `400 118px ${ALTA}`;
	x.letterSpacing = '4px';
	x.fillText('PISTA', -46, -14);
	x.letterSpacing = '0px';
	x.font = `400 33px ${MAQ}`;
	x.fillText(texto, -46, 56, 300);
	limpio(x);
}

// ------------------------------------------------------------------ globos
/** globo de historieta; cola es hacia dónde apunta */
export function globo(x: X, t: number, a: number, b: number, px: number, py: number, cola: [number, number], texto: string, tam = 84) {
	if (t < a || t > b) return;
	const {k, alfa} = entra(t, a, b);
	limpio(x);
	x.font = `400 ${tam}px ${ALTA}`;
	const w = x.measureText(texto).width + tam * 1.1;
	const h = tam * 1.62;
	x.globalAlpha = alfa;
	x.translate(cola[0], cola[1]);
	x.scale(k, k);
	x.translate(px - cola[0], py - cola[1]);
	x.rotate(-0.025);
	const g = Math.atan2(cola[1] - py, cola[0] - px);
	const [ux, uy] = [Math.cos(g), Math.sin(g)];
	const d = Math.hypot(cola[0] - px, cola[1] - py);
	const p = new Path2D();
	p.roundRect(-w / 2, -h / 2, w, h, h * 0.42);
	const c = poli([[-uy * 26, ux * 26], [uy * 26, -ux * 26], [ux * d, uy * d]]);
	x.save();
	x.shadowColor = 'rgba(8,3,16,.55)';
	x.shadowBlur = 20;
	x.shadowOffsetY = 9;
	x.fillStyle = '#fffaf0';
	x.fill(c);
	x.fill(p);
	x.restore();
	x.fillStyle = '#fffaf0';
	x.fill(c);
	x.fill(p);
	x.fillStyle = '#241626';
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.fillText(texto, 0, tam * 0.05);
	limpio(x);
}

// ------------------------------------------------------------------ letras grandes
/** renglón grande que cae como sello. dorado o blanco */
export function grande(x: X, t: number, a: number, b: number, texto: string, px: number, py: number, o: {tam?: number; oro?: boolean; ancho?: number; giro?: number; color?: string; tiembla?: number} = {}) {
	if (t < a || t > b) return;
	limpio(x);
	const u = t - a;
	const tam = o.tam ?? 200;
	const cae = clamp(u / 0.09);
	const s = 1 + 0.5 * (1 - cae) ** 2 - 0.05 * golpe(t, a + 0.09, 0.06);
	x.globalAlpha = clamp(u / 0.045) * clamp((b - t) / 0.09);
	const q = o.tiembla ?? 0;
	x.translate(px + q * tiembla(t, 24, 5), py + q * tiembla(t, 24, 6));
	x.rotate(o.giro ?? 0);
	x.scale(s, s);
	x.font = `400 ${tam}px ${ALTA}`;
	x.letterSpacing = `${Math.round(tam * 0.02)}px`;
	x.textAlign = 'center';
	x.textBaseline = 'alphabetic';
	x.lineJoin = 'round';
	const w = x.measureText(texto).width;
	if (o.ancho) x.scale(o.ancho / w, 1);
	const y = tam * 0.36;
	x.shadowColor = 'rgba(4,2,14,.85)';
	x.shadowBlur = tam * 0.15;
	x.shadowOffsetY = tam * 0.045;
	x.strokeStyle = TINTA;
	x.lineWidth = tam * 0.1;
	x.strokeText(texto, 0, y);
	x.shadowColor = 'transparent';
	if (o.oro) {
		x.fillStyle = '#7a4408';
		x.fillText(texto, 0, y + tam * 0.02);
		x.fillStyle = dorado(x, y - tam * 0.72, y);
	} else x.fillStyle = o.color ?? lineal(x, 0, y - tam * 0.72, 0, y, [0, '#ffffff'], [1, '#e9dfc8']);
	x.fillText(texto, 0, y);
	limpio(x);
}
/** ruidos escritos: ¡RIIIP!, ¡CLIC!, ¡PUM! */
export const ruidoEscrito = (x: X, t: number, a: number, dura: number, texto: string, px: number, py: number, o: {tam?: number; color?: string; giro?: number} = {}) =>
	grande(x, t, a, a + dura, texto, px, py, {tam: o.tam ?? 130, color: o.color ?? '#ffffff', giro: o.giro ?? -0.1, tiembla: 7 * (1 - paso(t, a, a + dura))});
void con;
