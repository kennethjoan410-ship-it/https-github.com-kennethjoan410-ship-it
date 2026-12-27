import {golpe, resorte, tiembla} from '../cine/actua';
import {ALTA} from '../cine/letras';
import {azar, clamp, con, elipse, lineal, radial, ruta, suave, type X} from '../cine/pincel';
import type {Cartel, Lucecita} from '../plato/plato';
import {aPantalla, cruz, enElAire, mas, norma, punto, resta, type V3, type Vista} from '../plato/vista';

/* Lo que vive en la ciudad del celular: letreros de neón, datos que corren por las pistas, polvo de luz, y los rótulos con el nombre real de cada pieza. */

export const FUENTE = "'Inter Display'";
type RGB = [number, number, number];
export const CIAN: RGB = [0.12, 0.72, 1.0];
export const ROSA: RGB = [1.0, 0.14, 0.62];
export const AMBAR: RGB = [1.0, 0.52, 0.08];

// ------------------------------------------------------------------ letreros de neón
type Neon = {rs: string[]; col: string; col2?: string; ancho: number; alto: number; marco?: boolean; tam?: number[]};
function neon(o: Neon) {
	const c = document.createElement('canvas');
	const k = 512 / Math.max(o.ancho, o.alto);
	const m = 34;
	c.width = Math.round(o.ancho * k) + m * 2;
	c.height = Math.round(o.alto * k) + m * 2;
	const x = c.getContext('2d')!;
	const [w, h] = [c.width, c.height];
	x.fillStyle = 'rgba(9,7,30,.86)';
	x.fill(ruta([[m - 10, m - 10, 0.9], [w - m + 10, m - 10, 0.9], [w - m + 10, h - m + 10, 0.9], [m - 10, h - m + 10, 0.9]]));
	const tubo = (fn: () => void, col: string, g: number) => {
		x.lineJoin = 'round';
		x.lineCap = 'round';
		for (const [b, a, w2, cc] of [[30, 1, g * 1.5, col], [12, 1, g * 1.1, col], [3, 1, g * 0.55, '#ffffff']] as const) {
			x.save();
			x.shadowColor = col;
			x.shadowBlur = b;
			x.globalAlpha = a;
			x.strokeStyle = cc === '#ffffff' ? con('#ffffff', 0.92) : cc;
			x.lineWidth = w2;
			fn();
			x.restore();
		}
	};
	if (o.marco !== false) {
		const p = ruta([[m, m, 0.86], [w - m, m, 0.86], [w - m, h - m, 0.86], [m, h - m, 0.86]]);
		tubo(() => x.stroke(p), o.col2 ?? o.col, 5);
	}
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	const tam = o.tam ?? o.rs.map(() => 1);
	const tot = tam.reduce((a, b) => a + b, 0);
	const alto = (h - m * 2 - 36) / tot;
	let y = m + 18;
	o.rs.forEach((r, i) => {
		const hh = alto * tam[i];
		x.font = `400 ${hh * 1.02}px ${ALTA}`;
		const an = x.measureText(r).width;
		const q = Math.min(1, (w - m * 2 - 44) / an);
		x.save();
		x.translate(w / 2, y + hh / 2 + hh * 0.04);
		x.scale(q, 1);
		tubo(() => x.strokeText(r, 0, 0), i % 2 ? (o.col2 ?? o.col) : o.col, Math.max(3.2, hh * 0.045));
		x.restore();
		y += hh;
	});
	return {c, m: m / k};
}
type Anuncio = Neon & {p: V3; a: V3; b?: V3; brilla?: number; falla?: number};
const ANUNCIOS: Anuncio[] = [
	{rs: ['HOTEL', 'SIM'], col: '#ff4fb0', col2: '#38d6ff', ancho: 6, alto: 6.4, p: [-13.6, 7, 33], a: [0, 1, 0], b: [0, 0, 1]},
	{rs: ['TACOS', '5G'], col: '#ffb43c', col2: '#ff4f6d', ancho: 6.4, alto: 6.4, p: [14.6, 3, 27], a: [0, -1, 0]},
	{rs: ['CINE GALERÍA', 'HOY: 300 SELFIES'], col: '#38d6ff', col2: '#ff4fb0', ancho: 15, alto: 6.2, tam: [1.5, 1], p: [0, 128.4, 12.4], a: [1, 0, 0]},
	{rs: ['BAR', 'DE SEÑAL'], col: '#ff4fb0', col2: '#ffb43c', ancho: 10, alto: 7, p: [-28, 78, 17], a: [0, 1, 0]},
	{rs: ['MEMORIA', 'LLENA'], col: '#ff5566', col2: '#ffb43c', ancho: 12, alto: 8, p: [68.2, 60, 24], a: [0, -1, 0]},
	{rs: ['PAPELERA', 'ABIERTO 24 H'], col: '#8dff9c', col2: '#38d6ff', ancho: 11.5, alto: 5.6, tam: [1.4, 1], p: [16, 152.6, 20], a: [1, 0, 0]},
	{rs: ['BATERÍA', '15 %'], col: '#ff4a55', col2: '#ff4a55', ancho: 30, alto: 16, tam: [1, 1.7], p: [-55.6, 128, 13.6], a: [0, 1, 0], falla: 1},
	{rs: ['SE BUSCA:', 'TU CARGADOR'], col: '#ffb43c', col2: '#38d6ff', ancho: 11, alto: 5.6, p: [-6, 165.2, 26], a: [1, 0, 0]},
	{rs: ['MODO', 'AVIÓN'], col: '#38d6ff', col2: '#8a7bff', ancho: 9, alto: 7, p: [40, 21.6, 17], a: [1, 0, 0]},
	{rs: ['CLUB', 'PIXEL'], col: '#b58cff', col2: '#ff4fb0', ancho: 8.6, alto: 6.4, p: [-36, 93.3, 11], a: [1, 0, 0]},
];
let hechos: (Cartel & {i: number})[] | null = null;
export function anuncios(t: number, solo?: number[]): Cartel[] {
	hechos ??= ANUNCIOS.map((o, i) => {
		const {c, m} = neon(o);
		return {i, c, p: o.p, a: o.a, b: o.b ?? [0, 0, 1], caja: [-o.ancho / 2 - m, -o.alto / 2 - m, o.ancho + m * 2, o.alto + m * 2], brilla: o.brilla ?? 1.9, fijo: true};
	});
	return hechos.filter((h) => !solo || solo.includes(h.i)).map((h) => {
		// uno que otro parpadea, como los de verdad
		const f = ANUNCIOS[h.i].falla ? 0.35 + 0.65 * suave(0.5 + 0.5 * Math.sin(t * 7)) : tiembla(t, 9, h.i + 40) > 0.72 ? 0.45 : 1;
		return {...h, brilla: h.brilla * f};
	});
}

// ------------------------------------------------------------------ datos que corren por las pistas
type Pista = {c: string; p: [number, number][]};
let largos: number[][] | null = null;
const TONO: Record<string, RGB> = {corre: CIAN, corre2: ROSA, corre3: AMBAR};
export function paquetes(t: number, v: Vista, pistas: Pista[], lejos = 120, fuerza = 1): Lucecita[] {
	largos ??= pistas.map((q) => {
		const a = [0];
		for (let i = 1; i < q.p.length; i++) a.push(a[i - 1] + Math.hypot(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1]));
		return a;
	});
	const r: Lucecita[] = [];
	pistas.forEach((q, j) => {
		const L = largos![j];
		const tot = L[L.length - 1];
		const n = Math.max(2, Math.round(tot / 13));
		const vel = 19 + ((j * 7) % 13);
		const c = TONO[q.c] ?? CIAN;
		for (let i = 0; i < n; i++) {
			const s = (((t * vel + (i / n) * tot + j * 3.7) % tot) + tot) % tot;
			let k = 1;
			while (k < L.length - 1 && L[k] < s) k++;
			const [a, b] = [q.p[k - 1], q.p[k]];
			const u = (s - L[k - 1]) / Math.max(0.01, L[k] - L[k - 1]);
			const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.42];
			const d = resta(p, v.de);
			const z = punto(d, v.f);
			if (z < 0.5 || z > lejos) continue;
			const f = 5 * fuerza;
			r.push([...p, 0.34, b[0] - a[0], b[1] - a[1], 0, 1.9 / Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1])), c[0] * f, c[1] * f, c[2] * f, 0.3]);
		}
	});
	return r;
}
/** polvo de luz que flota alrededor de la cámara: da profundidad */
export function polvo(t: number, v: Vista, n = 90, caja = 9, tam = 0.02, fuerza = 1): Lucecita[] {
	const r: Lucecita[] = [];
	const a = azar(31);
	const w = (q: number, c: number) => ((((q - c + caja) % (caja * 2)) + caja * 2) % (caja * 2)) - caja + c;
	for (let i = 0; i < n; i++) {
		const [px, py, pz, k, h] = [a() * caja * 2, a() * caja * 2, a() * caja * 2, a(), a()];
		const p: V3 = [w(px + Math.sin(t * 0.5 + k * 9) * 0.6, v.de[0]), w(py, v.de[1]), w(pz + t * (0.25 + k * 0.4), v.de[2])];
		const z = punto(resta(p, v.de), v.f);
		if (z < 0.35) continue;
		const c = h < 0.45 ? CIAN : h < 0.8 ? ROSA : AMBAR;
		const f = (0.5 + 1.5 * k) * fuerza * clamp(z - 0.35) * (0.6 + 0.4 * Math.sin(t * 3 + k * 20));
		r.push([...p, tam * (0.6 + k), 0, 0, 0, 0, c[0] * f + 0.12, c[1] * f + 0.12, c[2] * f + 0.12, 0.2]);
	}
	return r;
}
/** chispas que saltan de un punto. dura en segundos */
export function chispas(t: number, t0: number, p: V3, n: number, vel: number, c: RGB, o: {dura?: number; tam?: number; cae?: number; sube?: number; plano?: boolean; semilla?: number} = {}): Lucecita[] {
	const u = t - t0;
	const dura = o.dura ?? 0.8;
	if (u < 0 || u > dura) return [];
	const a = azar((o.semilla ?? 5) + Math.round(t0 * 97));
	const r: Lucecita[] = [];
	const cae = o.cae ?? 9;
	for (let i = 0; i < n; i++) {
		const [f, z, k, m] = [a() * Math.PI * 2, o.plano ? a() * 0.25 : a() * 2 - 0.6, 0.4 + a() * 0.6, a()];
		const l = Math.hypot(1, z);
		const d: V3 = [(Math.cos(f) / l) * vel * k, (Math.sin(f) / l) * vel * k, (z / l) * vel * k + (o.sube ?? 0)];
		const fr = (1 - Math.exp(-u * 2.2)) / 2.2;
		const q: V3 = [p[0] + d[0] * fr, p[1] + d[1] * fr, p[2] + d[2] * fr - 0.5 * cae * u * u];
		const e = Math.exp(-u * 2.2);
		const v2: V3 = [d[0] * e, d[1] * e, d[2] * e - cae * u];
		const vida = clamp(1 - u / (dura * (0.5 + 0.5 * m)));
		if (vida <= 0) continue;
		const g = 5 * vida;
		r.push([...q, (o.tam ?? 0.035) * (0.5 + vida), v2[0], v2[1], v2[2], 0.045, c[0] * g + 0.4 * vida, c[1] * g + 0.4 * vida, c[2] * g + 0.4 * vida, 0.4]);
	}
	return r;
}
/** anillo de luz hecho de rayitas. n: hacia dónde mira */
export function aro(p: V3, n: V3, r: number, grueso: number, c: RGB, fuerza = 1, partes = 40, onda?: (a: number) => number): Lucecita[] {
	const N = norma(n);
	const A = norma(cruz(N, Math.abs(N[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
	const B = cruz(N, A);
	const l: Lucecita[] = [];
	const paso = (Math.PI * 2) / partes;
	for (let i = 0; i < partes; i++) {
		const a = i * paso;
		const q = r + (onda ? onda(a) : 0);
		const w = mas(mas(p, A, Math.cos(a) * q), B, Math.sin(a) * q);
		const d = mas([A[0] * -Math.sin(a), A[1] * -Math.sin(a), A[2] * -Math.sin(a)], B, Math.cos(a));
		l.push([...w, grueso, ...d, q * paso, c[0] * fuerza * 0.74, c[1] * fuerza * 0.74, c[2] * fuerza * 0.74, -0.35]);
	}
	return l;
}
/** rayas de velocidad que pasan junto a la cámara */
export function rayas(t: number, v: Vista, dir: V3, n = 70, vel = 60, r = 7, c: RGB = [0.6, 0.85, 1], fuerza = 1): Lucecita[] {
	const D = norma(dir);
	const A = norma(cruz(D, Math.abs(D[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
	const B = cruz(D, A);
	const a = azar(83);
	const L = 46;
	const l: Lucecita[] = [];
	for (let i = 0; i < n; i++) {
		const [an, q, k, h] = [a() * Math.PI * 2, 1.6 + a() * r, a(), a()];
		const s = ((((k * L - t * vel * (0.7 + h * 0.6)) % L) + L) % L) - 8;
		const p = mas(mas(mas(v.de, D, s), A, Math.cos(an) * q), B, Math.sin(an) * q);
		const f = fuerza * (0.5 + h) * clamp((L - 8 - s) / 14) * clamp((s + 8) / 4);
		l.push([...p, 0.014 + 0.012 * h, ...D, 2.6 + 2.4 * h, c[0] * f, c[1] * f, c[2] * f, 0.2]);
	}
	return l;
}

// ------------------------------------------------------------------ rótulos con el nombre real de cada pieza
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
export function rotulo(x: X, t: number, a: number, b: number, titulo: string, dato: string, px: number, py: number, o: {col?: string; punta?: [number, number] | null; tam?: number; tamD?: number} = {}) {
	if (t < a || t > b) return;
	limpio(x);
	const col = o.col ?? '#49e0ff';
	const k = resorte(t - a, 2.2, 10);
	x.globalAlpha = clamp((b - t) / 0.12) * clamp((t - a) / 0.05);
	const tam = o.tam ?? 104;
	const tamD = o.tamD ?? 47;
	x.font = `400 ${tam}px ${ALTA}`;
	x.letterSpacing = '3px';
	const w1 = x.measureText(titulo).width;
	x.font = `700 ${tamD}px ${FUENTE}`;
	x.letterSpacing = '0px';
	const w2 = dato ? x.measureText(dato).width : 0;
	const w = Math.max(w1, w2) + 76;
	const h = tam * 1.06 + (dato ? tamD * 1.42 : 0) + 34;
	if (o.punta) {
		// hilo de luz de la etiqueta a la pieza
		const u = clamp((t - a) / 0.22);
		const [qx, qy] = o.punta;
		const bx = clamp(qx, px - w / 2 + 40, px + w / 2 - 40);
		const by = qy > py ? py + h / 2 : py - h / 2;
		x.strokeStyle = col;
		x.lineWidth = 6;
		x.shadowColor = col;
		x.shadowBlur = 22;
		x.beginPath();
		x.moveTo(bx, by);
		x.lineTo(bx + (qx - bx) * u, by + (qy - by) * u);
		x.stroke();
		x.fillStyle = '#ffffff';
		x.beginPath();
		x.arc(bx + (qx - bx) * u, by + (qy - by) * u, 11 + 4 * Math.sin(t * 12), 0, 7);
		x.fill();
		x.shadowBlur = 0;
	}
	x.translate(px, py);
	x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
	x.shadowColor = 'rgba(2,0,20,.7)';
	x.shadowBlur = 34;
	x.shadowOffsetY = 12;
	x.fillStyle = 'rgba(13,9,42,.86)';
	x.fill(ruta([[-w / 2, -h / 2, 0.9], [w / 2, -h / 2, 0.9], [w / 2, h / 2, 0.9], [-w / 2, h / 2, 0.9]]));
	x.shadowColor = 'transparent';
	x.fillStyle = col;
	x.fillRect(-w / 2, -h / 2, 12, h);
	x.textAlign = 'left';
	x.textBaseline = 'alphabetic';
	x.font = `400 ${tam}px ${ALTA}`;
	x.letterSpacing = '3px';
	x.fillStyle = '#ffffff';
	x.fillText(titulo, -w / 2 + 40, -h / 2 + tam * 0.98);
	if (dato) {
		x.font = `700 ${tamD}px ${FUENTE}`;
		x.letterSpacing = '0px';
		x.fillStyle = col;
		x.fillText(dato, -w / 2 + 40, -h / 2 + tam * 1.06 + tamD * 1.06);
	}
	limpio(x);
}
/** globo de mensaje que baja de arriba, como en cualquier celular */
export function mensaje(x: X, t: number, a: number, b: number, tiembla2: number) {
	if (t < a || t > b) return;
	limpio(x);
	const k = resorte(t - a, 1.7, 8);
	x.translate(540 + tiembla2, 262 - (1 - k) * 420);
	x.globalAlpha = clamp((b - t) / 0.12);
	const [w, h] = [960, 214];
	const p = new Path2D();
	p.roundRect(-w / 2, -h / 2, w, h, 56);
	x.shadowColor = 'rgba(4,0,30,.6)';
	x.shadowBlur = 50;
	x.shadowOffsetY = 18;
	x.fillStyle = 'rgba(248,246,255,.96)';
	x.fill(p);
	x.shadowColor = 'transparent';
	// corazón roto
	x.save();
	x.translate(-w / 2 + 112, 2);
	x.fillStyle = lineal(x, -70, -70, 70, 70, [0, '#ff7eb6'], [1, '#e0305e']);
	x.beginPath();
	x.roundRect(-70, -70, 140, 140, 40);
	x.fill();
	const co = ruta([[0, 44, 0.8], [-42, 4], [-40, -26], [-20, -36], [0, -18, 0.9], [20, -36], [40, -26], [42, 4]]);
	x.fillStyle = '#ffffff';
	x.fill(co);
	x.strokeStyle = '#e0305e';
	x.lineWidth = 9;
	x.lineJoin = 'miter';
	x.beginPath();
	x.moveTo(2, -30);
	x.lineTo(-10, -8);
	x.lineTo(10, 6);
	x.lineTo(-4, 24);
	x.lineTo(2, 50);
	x.stroke();
	x.restore();
	x.textBaseline = 'alphabetic';
	x.textAlign = 'left';
	x.fillStyle = '#1a1430';
	x.font = `900 58px ${FUENTE}`;
	x.fillText('Tu ex', -w / 2 + 216, -20);
	x.font = `700 50px ${FUENTE}`;
	x.fillStyle = '#4c4468';
	x.fillText('¿Ya me olvidaste?', -w / 2 + 216, 52);
	x.textAlign = 'right';
	x.font = `700 36px ${FUENTE}`;
	x.fillStyle = '#8f88a8';
	x.fillText('3:07 a. m.', w / 2 - 44, -26);
	limpio(x);
}

/** todo se va a negro */
export function tapa(x: X, k: number) {
	if (k <= 0) return;
	limpio(x);
	x.fillStyle = `rgba(2,0,8,${clamp(k)})`;
	x.fillRect(0, 0, 1080, 1920);
	limpio(x);
}
/** la voz del teléfono: barritas de luz que se mueven cuando habla */
export function vozTel(x: X, t: number, T: {boca: (q: 'W' | 'T', t: number) => number}, py: number, si: boolean, o: {px?: number; k?: number; claro?: boolean} = {}) {
	if (!si) return;
	limpio(x);
	x.translate(o.px ?? 540, py);
	x.scale(o.k ?? 1, o.k ?? 1);
	x.lineCap = 'round';
	x.lineWidth = 17;
	x.shadowColor = '#49e0ff';
	x.shadowBlur = o.claro ? 0 : 30;
	x.strokeStyle = o.claro ? lineal(x, -170, 0, 170, 0, [0, '#ff4fa3'], [1, '#6a5cff']) : lineal(x, -170, 0, 170, 0, [0, '#ff7cc4'], [0.5, '#ffffff'], [1, '#49e0ff']);
	for (let i = -5; i <= 5; i++) {
		const h = 9 + 74 * T.boca('T', t - Math.abs(i) * 0.02) * (1 - Math.abs(i) / 7.5) * (0.62 + 0.38 * Math.sin(t * 27 + i * 2.1));
		x.beginPath();
		x.moveTo(i * 33, -h);
		x.lineTo(i * 33, h);
		x.stroke();
	}
	limpio(x);
}

// ------------------------------------------------------------------ el vidrio de la pantalla, visto por afuera
export function vidrio(x: X, t: number, o: {fuerza?: number; vaho?: [number, number, number]; huella?: [number, number, number, number]; golpes?: [number, number, number][]} = {}) {
	limpio(x);
	const f = o.fuerza ?? 1;
	x.globalCompositeOperation = 'screen';
	x.globalAlpha = 0.11 * f;
	x.fillStyle = lineal(x, 0, 0, 1080, 900, [0, 'rgba(190,220,255,0)'], [0.3, 'rgba(190,220,255,.9)'], [0.36, 'rgba(190,220,255,.2)'], [0.4, 'rgba(190,220,255,.7)'], [0.52, 'rgba(190,220,255,0)'], [1, 'rgba(190,220,255,0)']);
	x.fillRect(0, 0, 1080, 1920);
	x.globalAlpha = 1;
	if (o.vaho && o.vaho[2] > 0.01) {
		const [vx, vy, k] = o.vaho;
		x.save();
		x.translate(vx, vy);
		x.scale(1.25, 1);
		x.fillStyle = radial(x, 0, 0, 190, [0, `rgba(214,232,255,${0.42 * k})`], [0.6, `rgba(214,232,255,${0.22 * k})`], [1, 'rgba(214,232,255,0)']);
		x.fillRect(-200, -200, 400, 400);
		x.restore();
	}
	if (o.huella && o.huella[3] > 0.01) {
		// la marca que deja la palma
		const [hx, hy, s, k] = o.huella;
		x.save();
		x.translate(hx, hy);
		x.scale(s, s);
		x.fillStyle = `rgba(206,226,255,${0.26 * k})`;
		x.fill(ruta([[-34, 30], [-44, -8], [-20, -34], [16, -36], [42, -14], [36, 26], [0, 44]]));
		for (const [a, b, r, l] of [[-45, -56, -0.4, 33], [-17, -76, -0.13, 39], [14, -78, 0.1, 40], [42, -62, 0.36, 34], [62, 2, 1.0, 28]] as const) x.fill(elipse(a, b, 11.5, l, r));
		x.restore();
	}
	for (const [t0, gx, gy] of o.golpes ?? []) {
		const u = t - t0;
		if (u < 0 || u > 0.5) continue;
		x.strokeStyle = `rgba(220,240,255,${0.75 * golpe(t, t0, 0.14)})`;
		x.lineWidth = 16 * (1 - u * 1.8);
		for (const q of [1, 0.62]) {
			x.beginPath();
			x.arc(gx, gy, 90 * q + u * 1500 * q, 0, 7);
			x.stroke();
		}
	}
	limpio(x);
}
export {aPantalla, enElAire, limpio};
