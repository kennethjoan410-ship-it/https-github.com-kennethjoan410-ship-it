import {clamp, con, elipse, lineal, radial, type X} from './pincel';

/* Título de cartel de cine: letras altas de imprenta, doradas, con un balón antiguo en la última O. */

type V3 = [number, number, number];
/** las 12 puntas del icosaedro: de ahí salen los pentágonos de un balón de fútbol */
const PUNTAS: V3[] = (() => {
	const f = (1 + Math.sqrt(5)) / 2;
	const r: V3[] = [];
	for (const a of [-1, 1]) for (const b of [-f, f]) r.push([0, a, b], [a, b, 0], [b, 0, a]);
	return r.map((p) => p.map((v) => v / Math.hypot(1, f)) as V3);
})();
/** balón de fútbol, con sus pentágonos bien puestos sobre la bola */
export function balon(x: X, cx: number, cy: number, r: number, giro = 0) {
	const gira = (p: V3): V3 => {
		const [a, b, c] = [0.42, 0.5 + giro, 0.2];
		let [u, v, w] = p;
		[u, w] = [u * Math.cos(b) + w * Math.sin(b), w * Math.cos(b) - u * Math.sin(b)];
		[v, w] = [v * Math.cos(a) - w * Math.sin(a), v * Math.sin(a) + w * Math.cos(a)];
		[u, v] = [u * Math.cos(c) - v * Math.sin(c), u * Math.sin(c) + v * Math.cos(c)];
		return [u, v, w];
	};
	const ps = PUNTAS.map(gira);
	const cerca = (i: number) => ps.map((q, j) => [Math.hypot(q[0] - ps[i][0], q[1] - ps[i][1], q[2] - ps[i][2]), j]).sort((a, b) => a[0] - b[0]).slice(1, 6).map((q) => q[1]);
	/** punto entre dos puntas, otra vez sobre la bola */
	const entre = (p: V3, q: V3, k: number): V3 => {
		const m = p.map((v, i) => v + (q[i] - v) * k) as V3;
		const l = Math.hypot(...m);
		return m.map((v) => v / l) as V3;
	};
	x.save();
	x.translate(cx, cy);
	x.save();
	x.shadowColor = 'rgba(2,4,12,.85)';
	x.shadowBlur = r * 0.4;
	x.shadowOffsetY = r * 0.1;
	const c = elipse(0, 0, r, r);
	x.fillStyle = radial(x, -r * 0.35, -r * 0.42, r * 1.5, [0, '#fffdf2'], [0.45, '#f1e6cc'], [0.78, '#c5ae88'], [1, '#7d6446']);
	x.fill(c);
	x.restore();
	x.clip(c);
	x.lineJoin = 'round';
	ps.forEach((p, i) => {
		if (p[2] < -0.45) return;
		const vs = cerca(i).map((j) => entre(p, ps[j], 1 / 3));
		// en orden alrededor de la punta
		const ej: V3 = Math.abs(p[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
		const e1 = entre([0, 0, 0], [p[1] * ej[2] - p[2] * ej[1], p[2] * ej[0] - p[0] * ej[2], p[0] * ej[1] - p[1] * ej[0]], 1);
		const e2: V3 = [p[1] * e1[2] - p[2] * e1[1], p[2] * e1[0] - p[0] * e1[2], p[0] * e1[1] - p[1] * e1[0]];
		const an = (q: V3) => Math.atan2(q[0] * e2[0] + q[1] * e2[1] + q[2] * e2[2], q[0] * e1[0] + q[1] * e1[1] + q[2] * e1[2]);
		vs.sort((a, b) => an(a) - an(b));
		// costuras que salen de cada esquina hacia el pentágono vecino
		x.strokeStyle = 'rgba(74,52,34,.85)';
		x.lineWidth = r * 0.045;
		for (const j of cerca(i)) {
			if (j < i && ps[j][2] >= -0.45) continue;
			x.beginPath();
			for (let k = 0; k <= 4; k++) {
				const q = entre(p, ps[j], 1 / 3 + k / 12);
				if (q[2] < -0.05) continue;
				x.lineTo(q[0] * r, q[1] * r);
			}
			x.stroke();
		}
		if (p[2] < -0.12) return;
		x.beginPath();
		vs.forEach((q, k) => {
			const s = vs[(k + 1) % 5];
			for (let m = 0; m < 4; m++) {
				const w = entre(q, s, m / 4);
				x.lineTo(w[0] * r, w[1] * r);
			}
		});
		x.closePath();
		x.fillStyle = lineal(x, -r, -r, r, r, [0, '#4a3a34'], [0.5, '#241a1e'], [1, '#0e0a10']);
		x.fill();
		x.stroke();
	});
	x.fillStyle = radial(x, r * 0.5, r * 0.6, r * 1.5, [0, 'rgba(20,10,30,.42)'], [0.5, 'rgba(20,10,30,.12)'], [1, 'rgba(20,10,30,0)']);
	x.fillRect(-r, -r, r * 2, r * 2);
	x.fillStyle = 'rgba(255,255,246,.55)';
	x.fill(elipse(-r * 0.42, -r * 0.56, r * 0.27, r * 0.14, -0.7));
	x.restore();
}

/** qué tanto ha entrado cada parte del título, de 0 a 1 */
export type Entrada = {arriba?: number; quien?: number; copa?: number; mundo?: number; /** segundos desde que cae el balón */ bola?: number; pie?: number};
export type Renglon = {texto: string; y: number; tam: number; dorado: boolean; aire?: number; ancho?: number; entra?: number; bola?: number};
/** el balón cae, rebota dos veces y se queda: altura sobre su lugar */
const caida = (t: number, h: number) => {
	const g = (2 * h) / (0.42 * 0.42);
	if (t < 0.42) return h - (g * t * t) / 2;
	let u = t - 0.42;
	for (const b of [0.17, 0.09]) {
		if (u < b * 2) return (g * u * (b * 2 - u)) / 2;
		u -= b * 2;
	}
	return 0;
};
export const CAE = 0.42;
/** escribe un renglón centrado; si lleva ancho, se ajusta a esa medida */
export function renglon(x: X, cx: number, r: Renglon) {
	const ent = r.entra ?? 1;
	if (ent <= 0) return;
	x.save();
	// entra como sello: grande y de golpe
	const s = 1 + 0.42 * (1 - ent) ** 2;
	x.globalAlpha = clamp(ent * 2.4);
	x.translate(cx, r.y - r.tam * 0.36);
	x.scale(s, s);
	x.translate(-cx, -(r.y - r.tam * 0.36));
	x.font = `400 ${r.tam}px 'League Gothic'`;
	x.textBaseline = 'alphabetic';
	x.textAlign = 'left';
	const aire = r.aire ?? 0;
	const bola = r.tam * 0.72 * 1.03;
	const ls = [...r.texto];
	const letras = ls.filter((l) => l !== '⚽').reduce((a, l) => a + x.measureText(l).width + aire, 0) - aire;
	const bolas = ls.filter((l) => l === '⚽').length * (bola + aire);
	const k = r.ancho ? (r.ancho - bolas) / letras : 1;
	const an = ls.map((l) => (l === '⚽' ? (bola + aire) / k : x.measureText(l).width + aire));
	const total = letras * k + bolas;
	x.translate(cx - total / 2, r.y);
	x.scale(k, 1);
	const alto = r.tam * 0.72;
	const pinta = (relleno: string | CanvasGradient, dy = 0) => {
		x.fillStyle = relleno;
		let q = 0;
		[...r.texto].forEach((l, i) => {
			if (l !== '⚽') x.fillText(l, q, dy);
			q += an[i];
		});
	};
	x.save();
	x.shadowColor = 'rgba(1,3,10,.9)';
	x.shadowBlur = r.tam * 0.16;
	x.shadowOffsetY = r.tam * 0.035;
	pinta('#0a0c14');
	x.restore();
	if (r.dorado) {
		pinta('#7a4408', r.tam * 0.018);
		pinta(lineal(x, 0, -alto, 0, 0, [0, '#fff4c6'], [0.34, '#ffd768'], [0.52, '#f0aa32'], [0.56, '#c97c16'], [0.8, '#f3b740'], [1, '#ffe79a']));
	} else pinta(lineal(x, 0, -alto, 0, 0, [0, '#ffffff'], [1, '#e6dcc4']));
	// el balón va en lugar de la O
	let q = 0;
	[...r.texto].forEach((l, i) => {
		if (l === '⚽') {
			x.save();
			x.scale(1 / k, 1);
			if ((r.bola ?? 9) >= 0) {
				const b = r.bola ?? 9;
				balon(x, q * k + bola / 2, -alto / 2 - caida(b, 720), alto * 0.505, -7 * Math.exp(-3.4 * b));
			}
			x.restore();
		}
		q += an[i];
	});
	x.restore();
}

export function titulo(x: X, e: Entrada = {}) {
	const cx = 540;
	x.save();
	x.globalAlpha = e.arriba ?? 1;
	x.textAlign = 'center';
	x.fillStyle = con('#f3e6c6', 0.95);
	x.shadowColor = 'rgba(1,3,10,.9)';
	x.shadowBlur = 10;
	x.font = "400 34px 'Special Elite'";
	x.letterSpacing = '7px';
	x.fillText('BASADO EN UN ROBO REAL', cx + 3, 92);
	x.restore();
	x.save();
	x.globalAlpha = e.arriba ?? 1;
	x.strokeStyle = con('#e0a640', 0.8);
	x.lineWidth = 2;
	for (const l of [-1, 1]) {
		x.beginPath();
		x.moveTo(cx + l * 306, 81);
		x.lineTo(cx + l * 430, 81);
		x.stroke();
	}
	x.restore();
	renglon(x, cx, {texto: '¿QUIÉN SE ROBÓ', y: 232, tam: 142, dorado: false, aire: 3, ancho: 716, entra: e.quien});
	renglon(x, cx, {texto: 'LA COPA', y: 404, tam: 220, dorado: true, aire: 6, ancho: 620, entra: e.copa});
	renglon(x, cx, {texto: 'DEL MUND⚽?', y: 576, tam: 220, dorado: true, aire: 6, ancho: 880, entra: e.mundo, bola: e.bola});
	// pie del cartel
	x.save();
	x.globalAlpha = e.pie ?? 1;
	x.textAlign = 'center';
	x.fillStyle = con('#f3e6c6', 0.92);
	x.shadowColor = 'rgba(1,3,10,1)';
	x.shadowBlur = 12;
	x.font = "400 30px 'Special Elite'";
	x.letterSpacing = '5px';
	x.fillText('¿FUE MEMO?  ·  CASO 4  ·  LONDRES, 1966', cx + 2, 1890);
	x.restore();
}
