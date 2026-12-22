// Partes de la cara: ojos, cejas y boca que actúan.
import {forma, trazo, curva, pincel, camino, ovalo} from './tinta.mjs';
import {lerp, limita} from './mate.mjs';

/**
 * Un ojo. (0,0) es el centro. lado = -1 si la nariz queda a la derecha, 1 si queda a la izquierda.
 * abre 0..1.35, enojo -1..1 (baja el párpado del lado de la nariz), mira [x,y] -1..1
 */
export const ojo = (x, cx, cy, w, h, o = {}) => {
	const {abre = 1, enojo = 0, mira = [0, 0], iris = '#5a3a1e', lado = -1, tamIris = 0.44, piel = '#f2c9a8', bolsa = 0, blanco = '#fffaf0', abajo = 0, semilla = 1} = o;
	x.save();
	x.translate(cx, cy);
	const nariz = -lado; // hacia dónde está la nariz
	const ab = Math.max(0, abre);
	if (ab < 0.1) {
		// cerrado
		const c = o.feliz ? -1 : 1;
		trazo(x, [[-w * 0.52, 0], [-w * 0.1, h * 0.24 * c], [w * 0.25, h * 0.2 * c], [w * 0.54, -h * 0.02]], {grosor: 7, puntas: [0.35, 0.35], semilla});
		x.restore();
		return;
	}
	if (o.mareado) {
		// ojo en espiral
		const f0 = forma(x, ovalo(0, 0, w * 0.5, h * 0.56), {lista: true, color: blanco, grosor: 4.4, semilla});
		x.save(); x.clip(f0.dentro);
		const q = []; for (let i = 0; i <= 46; i++) { const a = i / 46 * 14.5 + (o.fase ?? 0) * 5 * lado, r = h * 0.5 * (i / 46); q.push([Math.cos(a) * r, Math.sin(a) * r]); }
		trazo(x, q, {lista: true, grosor: 5, puntas: [0.4, 1], semilla: semilla + 1});
		x.restore(); x.restore();
		return;
	}
	const top = -h * 0.52 * ab, cae = h * 0.42 * Math.max(0, enojo), sube = h * 0.3 * Math.max(0, -enojo);
	// altura del párpado de arriba en el lado de la nariz y en el lado de afuera
	const yn = top + cae, yf = top + sube + h * 0.06;
	const P = (k) => k * nariz * w;
	const base = h * 0.46 * (1 - 0.55 * abajo);
	const pts = [[P(-0.52), h * 0.04], [P(-0.34), lerp(yf, 0, 0.2)], [P(-0.02), (yn + yf) / 2 - h * 0.02], [P(0.33), lerp(yn, 0, 0.12)], [P(0.5), h * 0.06 + cae * 0.3], [P(0.3), base * 0.86], [P(-0.06), base], [P(-0.36), base * 0.74]];
	const f = forma(x, pts, {color: blanco, grosor: 3.4, semilla, paso: 4});
	x.save();
	x.clip(f.dentro);
	// sombra del párpado sobre el ojo
	x.fillStyle = 'rgba(70,50,90,.20)';
	x.fill(camino(curva([[P(-0.7), top - 20], [P(0.7), top - 20], [P(0.6), yn + h * 0.22], [P(0), (yn + yf) / 2 + h * 0.17], [P(-0.6), yf + h * 0.22]], true, 5)));
	const r = h * tamIris * (o.pupila ?? 1), ix = mira[0] * w * 0.24, iy = mira[1] * h * 0.2 + h * 0.02;
	x.fillStyle = pincel.tinta; x.beginPath(); x.ellipse(ix, iy, r * 0.94, r * 1.04, 0, 0, 7); x.fill();
	x.fillStyle = iris; x.beginPath(); x.ellipse(ix, iy, r * 0.8, r * 0.9, 0, 0, 7); x.fill();
	x.fillStyle = 'rgba(255,235,190,.34)'; x.beginPath(); x.ellipse(ix, iy + r * 0.34, r * 0.56, r * 0.42, 0, 0, 7); x.fill();
	x.fillStyle = pincel.tinta; x.beginPath(); x.ellipse(ix, iy, r * 0.46, r * 0.52, 0, 0, 7); x.fill();
	x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - r * 0.32, iy - r * 0.38, r * 0.27, r * 0.3, 0, 0, 7); x.fill();
	x.beginPath(); x.ellipse(ix + r * 0.34, iy + r * 0.36, r * 0.12, r * 0.13, 0, 0, 7); x.fill();
	x.restore();
	// párpado de arriba: la línea más gruesa del ojo
	trazo(x, [[P(-0.6), h * 0.08], [P(-0.36), lerp(yf, 0, 0.16)], [P(-0.02), (yn + yf) / 2 - h * 0.04], [P(0.34), lerp(yn, 0, 0.1)], [P(0.54), h * 0.05 + cae * 0.3]], {grosor: h * 0.24, puntas: [0.25, 0.4], semilla: semilla + 3, paso: 4});
	if (bolsa) trazo(x, [[P(-0.34), base + h * 0.16], [P(0.02), base + h * 0.28], [P(0.38), base + h * 0.1]], {grosor: 3.2 * bolsa, semilla: semilla + 5, color: o.linea || pincel.tinta});
	x.restore();
};

/**
 * Boca que habla. (0,0) = centro. abre 0..1, ancho en unidades, sonrisa -1..1,
 * dientes: 'arriba' | 'apretados' | ''
 */
export const boca = (x, cx, cy, o = {}) => {
	const {abre = 0, ancho = 50, sonrisa = 0, dientes = 'arriba', lengua = true, ladea = 0, semilla = 9, alto = 46, sacaLengua = 0} = o;
	x.save();
	x.translate(cx, cy);
	const w = ancho / 2, s = sonrisa * 12;
	if (abre < 0.06 && dientes !== 'apretados') {
		trazo(x, [[-w, -s + ladea * 5], [-w * 0.45, s * 0.35], [w * 0.4, s * 0.4 - ladea * 2], [w, -s - ladea * 6]], {grosor: 5.6, puntas: [0.4, 0.4], semilla, paso: 4});
		trazo(x, [[-w * 0.4, 12 + s * 0.5], [w * 0.3, 12 + s * 0.5]], {grosor: 3, semilla: semilla + 2, color: 'rgba(90,40,40,.45)'});
		x.restore();
		return;
	}
	const h = dientes === 'apretados' ? 22 + abre * 12 : alto * abre;
	const arriba = -h * 0.36, abajo = h * 0.72;
	const pts = [[-w, -s * 0.8 + ladea * 4, 1], [-w * 0.5, arriba + s * 0.25], [0, arriba + s * 0.45 + h * 0.05], [w * 0.5, arriba + s * 0.25], [w, -s * 0.8 - ladea * 4, 1], [w * 0.7, abajo * 0.62], [0, abajo], [-w * 0.7, abajo * 0.62]];
	const f = forma(x, pts, {color: dientes === 'apretados' ? '#fffaf0' : '#6d1626', grosor: 5, semilla, paso: 4});
	x.save();
	x.clip(f.dentro);
	if (dientes === 'apretados') {
		x.strokeStyle = 'rgba(29,20,32,.75)'; x.lineWidth = 2.4;
		x.beginPath(); x.moveTo(-w, h * 0.16); x.quadraticCurveTo(0, h * 0.24, w, h * 0.14); x.stroke();
		for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * w * 0.27, -h); x.lineTo(i * w * 0.26, h); x.stroke(); }
	} else {
		if (lengua) { x.fillStyle = '#e06a72'; x.beginPath(); x.ellipse(w * 0.05, abajo + h * 0.04, w * 0.66, h * 0.4, 0, 0, 7); x.fill(); }
		if (dientes === 'arriba') { x.fillStyle = '#fffaf0'; x.fill(camino(curva([[-w * 0.86, arriba - 14], [w * 0.86, arriba - 14], [w * 0.8, arriba + h * 0.2 + s * 0.2], [0, arriba + h * 0.3 + s * 0.4], [-w * 0.8, arriba + h * 0.2 + s * 0.2]], true, 4))); }
	}
	x.restore();
	if (sacaLengua) {
		const l = 34 * sacaLengua;
		forma(x, [[-15, abajo - 16], [15, abajo - 16], [17, abajo + l * 0.6], [0, abajo + l + 6], [-17, abajo + l * 0.6]], {color: '#e8707a', sombra: '#c04a5c', sombraD: 6, grosor: 4.4, semilla: 21, paso: 4});
		trazo(x, [[0, abajo - 6], [1, abajo + l * 0.6]], {grosor: 3, color: '#a93a4c', semilla: 22});
	}
	x.restore();
};

/** gota de sudor, venita de enojo y rubor: gestos de caricatura */
export const gota = (x, cx, cy, s = 1, giro = 0) => {
	x.save(); x.translate(cx, cy); x.rotate(giro); x.scale(s, s);
	forma(x, [[0, -22, 1], [11, 2], [8, 15], [0, 19], [-8, 15], [-11, 2]], {color: '#bfe9ff', sombra: '#7fc4ee', sombraD: 4, grosor: 3.6, semilla: 31, paso: 4});
	x.restore();
};
export const vena = (x, cx, cy, s = 1) => {
	x.save(); x.translate(cx, cy); x.scale(s, s);
	for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) trazo(x, [[a * 20, b * 6], [a * 8, b * 8], [a * 6, b * 20]], {grosor: 6, color: '#d5202f', puntas: [0.5, 0.5], semilla: 33});
	x.restore();
};
