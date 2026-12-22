// Letras de cómic: gordas, chuecas y con sombra. Bangers es una fuente libre (licencia OFL).
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {GlobalFonts} from '@napi-rs/canvas';
import {TINTA} from './tinta.mjs';
import {azar, limita, lerp, tramo, atras} from './mate.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.join(aqui, '..', '..');
const req = createRequire(import.meta.url);
const bangers = path.join(path.dirname(req.resolve('@fontsource/bangers/package.json')), 'files');
GlobalFonts.registerFromPath(path.join(bangers, 'bangers-latin-400-normal.woff2'), 'Bangers');
GlobalFonts.registerFromPath(path.join(raiz, 'public/fuentes/InterDisplay-Black.otf'), 'InterNegra');
GlobalFonts.registerFromPath(path.join(raiz, 'public/fuentes/InterDisplay-Bold.otf'), 'InterGorda');

/**
 * Letrero de cómic letra por letra.
 * o: {tam, color, abajo, borde, sombra, hondo, giro, arco, brinca, esc, sem, filo}
 */
export const letrero = (x, texto, cx, cy, o = {}) => {
	const {tam = 200, color = '#ffe14d', abajo = '#ff9a2e', borde = TINTA, filo = '#ffffff', sombra = TINTA, hondo = 14, giro = -0.08, arco = 0, brinca = 0.09, esc = 1, sem = 1, fuente = 'Bangers', aire = 0.02, sale: a = 1} = o;
	if (esc <= 0.01 || a <= 0) return 0;
	x.save();
	x.globalAlpha *= a;
	x.translate(cx, cy); x.rotate(giro); x.scale(esc, esc);
	x.font = `${tam}px ${fuente}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
	const L = [...texto], w = L.map((c) => x.measureText(c).width + tam * aire), W = w.reduce((p, c) => p + c, 0), al = azar(sem);
	let X = -W / 2;
	const q = L.map((c, i) => { const u = (X + w[i] / 2) / (W / 2 || 1), p = {c, x: X + w[i] / 2, y: arco * tam * (u * u - 0.4) + (al() - 0.5) * tam * brinca, r: u * arco * 0.5 + (al() - 0.5) * brinca * 1.1, s: 1 + (al() - 0.5) * brinca * 1.2}; X += w[i]; return p; });
	const cada = (f) => { for (const l of q) { x.save(); x.translate(l.x, l.y); x.rotate(l.r); x.scale(l.s, l.s); f(l.c); x.restore(); } };
	const g = tam * 0.17;
	// sombra gruesa hacia abajo
	x.fillStyle = sombra; x.strokeStyle = sombra; x.lineWidth = g * 1.3;
	for (let i = 4; i >= 1; i--) { x.save(); x.translate((hondo * i) / 4 * 0.6, (hondo * i) / 4); cada((c) => x.strokeText(c, 0, 0)); x.restore(); }
	x.strokeStyle = borde; x.lineWidth = g * 1.3; cada((c) => x.strokeText(c, 0, 0));
	if (filo) { x.strokeStyle = filo; x.lineWidth = g * 0.5; cada((c) => x.strokeText(c, 0, 0)); }
	const d = x.createLinearGradient(0, -tam * 0.42, 0, tam * 0.42); d.addColorStop(0, color); d.addColorStop(0.5, color); d.addColorStop(0.52, abajo); d.addColorStop(1, abajo);
	x.fillStyle = d; cada((c) => x.fillText(c, 0, 0));
	x.restore();
	return W;
};

/** entrada de sello: llega grande y se asienta con rebote. s = segundos desde que entra */
export const sello = (s, dur = 0.22, de = 1.7) => (s < 0 ? 0 : s >= dur ? 1 : lerp(de, 1, atras(tramo(s, 0, dur), 1.2)));
/** entrada de brinco: sale de la nada, se pasa y regresa */
export const brinco = (s, dur = 0.26) => (s < 0 ? 0 : s >= dur ? 1 : Math.max(0.02, atras(tramo(s, 0, dur), 2.6)));
