import {apoya, azar, clamp, con, elipse, franja, lerp, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, type P, type X} from '../../cine/pincel';
import {copa} from '../../cine/pickles';

/* Las cosas del Caso 4, medidas en centímetros. Nada lleva marcas, escudos ni logos de nadie. */

const LATON: [number, string][] = [[0, '#fff0b8'], [0.3, '#e9b54e'], [0.65, '#a86a1c'], [0.85, '#d9973a'], [1, '#ffe39a']];
export const laton = (x: X, a: number, b: number) => lineal(x, a, 0, b, 0, ...LATON);
export const texto = (x: X, t: string, px: number, py: number, tam: number, color: string, letra = "'League Gothic'", ancho?: number) => {
	x.font = `400 ${tam}px ${letra}`;
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.fillStyle = color;
	x.fillText(t, px, py, ancho);
};
export const MAQUINA = "'Special Elite'";

// ------------------------------------------------------------------ la vitrina
export type Vitrina = {
	/** qué hay adentro: 1 la copa, 0 nada */
	copa?: number;
	/** puerta de atrás abierta, 0 a 1 */
	puerta?: number;
	/** brillo del hueco donde estaba */
	hueco?: number;
	letrero?: string;
	/** madera del mueble */
	madera?: string;
	cojin?: string;
};
/** mueble de 64 de ancho; la caja de vidrio va de -76 a -140 */
export function vitrina(x: X, q: Vitrina = {}) {
	const M = q.madera ?? '#7a4428';
	// pedestal
	const pe = ruta([[-30, -72, 1], [30, -72, 1], [30, 0, 1], [-30, 0, 1]]);
	pieza(x, pe, lineal(x, -30, 0, 30, 0, [0, mezcla(M, '#ffd9a0', 0.3)], [0.3, M], [1, mezcla(M, '#1a0c1c', 0.5)]), (c) => {
		c.fillStyle = con('#2a1018', 0.45);
		c.fill(ruta([[-22, -62, 1], [22, -62, 1], [22, -10, 1], [-22, -10, 1]]));
		const pn = ruta([[-20.6, -60.6, 1], [20.6, -60.6, 1], [20.6, -11.4, 1], [-20.6, -11.4, 1]]);
		pieza(c, pn, lineal(c, -20, -60, 20, -10, [0, mezcla(M, '#ffd9a0', 0.16)], [1, mezcla(M, '#1a0c1c', 0.24)]), (d) => {
			d.fillStyle = con('#2a1018', 0.16);
			for (let i = 0; i < 7; i++) d.fill(trazo([[-20 + i * 6.4, -62], [-17 + i * 6, -40], [-21 + i * 6.6, -8]], 0.9, 1, 1));
		});
		c.fillStyle = con('#1a0c1c', 0.4);
		c.fillRect(-31, -72, 62, 4);
	});
	pieza(x, ruta([[-34, -5, 0.8], [34, -5, 0.8], [35, 0, 0.9], [-35, 0, 0.9]]), mezcla(M, '#1a0c1c', 0.4));
	// tapa
	const ta = ruta([[-35, -77, 0.8], [35, -77, 0.8], [35.6, -73, 0.8], [33, -70.6, 0.8], [-33, -70.6, 0.8], [-35.6, -73, 0.8]]);
	apoya(x, ta, 0.5, 10, 0, 6);
	pieza(x, ta, lineal(x, -35, 0, 35, 0, [0, mezcla(M, '#ffe2b0', 0.42)], [0.4, mezcla(M, '#ffd9a0', 0.12)], [1, mezcla(M, '#1a0c1c', 0.36)]));
	// placa
	const pl = ruta([[-17, -66.6, 0.9], [17, -66.6, 0.9], [17, -56.4, 0.9], [-17, -56.4, 0.9]]);
	apoya(x, pl, 0.5, 5, 0, 3);
	pieza(x, pl, laton(x, -17, 17));
	texto(x, q.letrero ?? 'COPA DEL MUNDO', 0, -61.2, 7.6, '#4a2410', undefined, 31);
	// fondo de la caja
	const y0 = -140;
	x.fillStyle = lineal(x, 0, y0, 0, -77, [0, 'rgba(58,22,40,.92)'], [1, 'rgba(104,34,46,.92)']);
	x.fillRect(-29, y0 + 2, 58, 62);
	const pu = q.puerta ?? 0;
	if (pu > 0) {
		// se ve la puerta de atrás abierta y la luz que entra
		x.fillStyle = con('#ffdf9e', 0.85 * clamp(pu * 1.4));
		x.fillRect(4, y0 + 6, 22, 56);
		x.fillStyle = con('#fff6da', 0.7 * clamp(pu * 1.4));
		x.fillRect(10, y0 + 6, 12, 56);
		const w = 22 * Math.cos(pu * 1.25);
		const hoja = poli([[4, y0 + 6], [4 + w, y0 + 6 - 9 * pu], [4 + w, y0 + 62 + 6 * pu], [4, y0 + 62]]);
		pieza(x, hoja, mezcla(M, '#1a0c1c', 0.3), (c) => {
			c.strokeStyle = con('#1a0c1c', 0.6);
			c.lineWidth = 0.8;
			c.strokeRect(6, y0 + 10, Math.max(1, w - 4), 48);
		});
	}
	// cojín de terciopelo
	const co = ruta([[-23, -80, 0.4], [-24.6, -86], [-19, -89.6], [0, -90.6], [19, -89.6], [24.6, -86], [23, -80, 0.4], [0, -78]]);
	apoya(x, co, 0.5, 6, 0, 3);
	pieza(x, co, lineal(x, 0, -91, 0, -78, [0, '#d23a52'], [0.55, '#a3213e'], [1, '#5c1030']), (c) => {
		c.fillStyle = 'rgba(255,190,180,.35)';
		c.fill(trazo([[-20, -87.4], [-8, -89.2], [8, -89.2], [20, -87.4]], 1.1));
		// marca que dejó la copa
		c.fillStyle = `rgba(60,6,30,${0.75 * (1 - (q.copa ?? 0))})`;
		c.fill(elipse(0, -87.4, 9.4, 2));
	});
	x.fillStyle = '#e9b54e';
	for (const l of [-1, 1]) {
		x.fill(elipse(l * 24.6, -84, 1.6, 1.6));
		x.fill(poli([[l * 24.6 - 1.4, -83], [l * 24.6 + 1.4, -83], [l * 24.6 + 2, -77.6], [l * 24.6 - 2, -77.6]]));
	}
	if ((q.copa ?? 0) > 0) {
		x.save();
		x.globalAlpha = q.copa!;
		x.translate(0, -87.4);
		x.scale(1.22, 1.22);
		copa(x);
		x.restore();
	} else if ((q.hueco ?? 0) > 0) {
		// contorno punteado de lo que falta
		x.save();
		x.translate(0, -87.4);
		x.scale(1.22, 1.22);
		siluetaCopa(x, q.hueco!);
		x.restore();
	}
	// vidrio
	x.fillStyle = lineal(x, -30, y0, 30, -77, [0, 'rgba(200,230,255,.24)'], [0.5, 'rgba(200,230,255,.05)'], [1, 'rgba(200,230,255,.16)']);
	x.fillRect(-30, y0, 60, 64);
	x.fillStyle = 'rgba(255,255,255,.2)';
	x.fill(poli([[-27, y0 + 62], [-27, y0 + 34], [-6, y0 + 3], [6, y0 + 3]]));
	x.fillStyle = 'rgba(255,255,255,.12)';
	x.fill(poli([[-8, y0 + 62], [12, y0 + 62], [28, y0 + 38], [28, y0 + 14]]));
	// marco de latón
	x.fillStyle = laton(x, -31, 31);
	for (const [a, b, w, h] of [[-31, y0 - 1.4, 62, 3], [-31, -79, 62, 2.6], [-31, y0, 2.6, 63], [28.4, y0, 2.6, 63]]) x.fillRect(a, b, w, h);
	x.fillStyle = 'rgba(80,30,10,.35)';
	x.fillRect(-31, y0 + 1.6, 62, 0.8);
}
/** solo la forma de la copa, punteada */
export function siluetaCopa(x: X, alfa: number) {
	const f = ruta([[-8, 0, 0.9], [-7, -5, 0.8], [-1.8, -9], [-2, -14.8], [-6.6, -18.4], [-9.4, -25], [-9.8, -33, 0.9], [9.8, -33, 0.9], [9.4, -25], [6.6, -18.4], [2, -14.8], [1.8, -9], [7, -5, 0.8], [8, 0, 0.9]]);
	x.save();
	x.fillStyle = con('#ffe9b0', 0.16 * alfa);
	x.fill(f);
	x.setLineDash([2.2, 1.7]);
	x.lineCap = 'round';
	x.lineWidth = 0.95;
	x.strokeStyle = con('#fff3cc', alfa);
	x.stroke(f);
	x.restore();
}
/** poste de latón con cordón rojo hasta (hx, hy) */
export function cordon(x: X, hx: number, hy: number) {
	x.fillStyle = laton(x, -2, 2);
	x.fillRect(-1.8, -88, 3.6, 86);
	x.fill(ruta([[-12, -3, 0.6], [0, -5.4], [12, -3, 0.6], [13, 0, 0.8], [-13, 0, 0.8]]));
	x.fill(elipse(0, -91, 4, 4));
	x.lineCap = 'round';
	x.strokeStyle = '#8d1f38';
	x.lineWidth = 5;
	x.beginPath();
	x.moveTo(0, -80);
	x.quadraticCurveTo(hx / 2, Math.max(-80, hy) + 26, hx, hy);
	x.stroke();
	x.strokeStyle = 'rgba(255,150,150,.4)';
	x.lineWidth = 1.2;
	x.beginPath();
	x.moveTo(0, -81.6);
	x.quadraticCurveTo(hx / 2, Math.max(-80, hy) + 24, hx, hy - 1.6);
	x.stroke();
}

// ------------------------------------------------------------------ estampillas (inventadas)
const ONDAS = (n: number, w: number, h: number) => {
	const p = new Path2D();
	const paso = w / n;
	const m = Math.round(h / paso);
	const r = paso * 0.29;
	p.moveTo(-w / 2, -h / 2);
	for (let i = 0; i < n; i++) p.arc(-w / 2 + (i + 0.5) * paso, -h / 2, r, Math.PI, 0, true);
	p.lineTo(w / 2, -h / 2);
	for (let i = 0; i < m; i++) p.arc(w / 2, -h / 2 + ((i + 0.5) * h) / m, r, -Math.PI / 2, Math.PI / 2, true);
	p.lineTo(w / 2, h / 2);
	for (let i = 0; i < n; i++) p.arc(w / 2 - (i + 0.5) * paso, h / 2, r, 0, Math.PI, true);
	p.lineTo(-w / 2, h / 2);
	for (let i = 0; i < m; i++) p.arc(-w / 2, h / 2 - ((i + 0.5) * h) / m, r, Math.PI / 2, -Math.PI / 2, true);
	p.closePath();
	return p;
};
export type Cara = {/** el señor de la estampilla: hacia dónde ve, ceja y boca abierta */ mira?: number; ceja?: number; boca?: number};
/** estampilla de 26 x 32, con el centro en (0,0). i escoge el dibujo */
export function estampilla(x: X, i: number, q: Cara = {}) {
	const p = ONDAS(9, 26, 32);
	x.save();
	x.shadowColor = 'rgba(20,4,20,.6)';
	x.shadowBlur = 16;
	x.shadowOffsetY = 8;
	x.fillStyle = '#f8f0dc';
	x.fill(p);
	x.restore();
	const [f0, f1, tinta] = [['#7fb8c9', '#2f6f8f', '#143a54'], ['#f0b55a', '#c86a34', '#6a2a1a'], ['#c5d6a0', '#5f8f5a', '#1f4a34'], ['#e8a0a8', '#a83a58', '#58122e'], ['#e9d3a0', '#b98a4a', '#4a2a18'], ['#b9a6dc', '#5f4a9c', '#281a54'], ['#f2c9a0', '#d2603e', '#5e1f1c'], ['#a5d8d0', '#2f8a84', '#0f4644'], ['#dfe0ea', '#7a84ae', '#2a3056']][i % 9];
	const c = ruta([[-10.6, -13.6, 1], [10.6, -13.6, 1], [10.6, 13.6, 1], [-10.6, 13.6, 1]]);
	pieza(x, c, lineal(x, 0, -14, 0, 14, [0, f0], [1, f1]), (k) => dibujo(k, i % 9, tinta, q));
	x.strokeStyle = con(tinta, 0.8);
	x.lineWidth = 0.5;
	x.stroke(c);
	texto(x, ['5', '10', '2', '1', '£1', '6', '3', '4', '8'][i % 9], 7.6, 11, 5, '#fffaf0');
	// brillo del papel
	x.fillStyle = 'rgba(255,255,255,.14)';
	x.fill(poli([[-13, 16], [-13, -4], [4, -16], [12, -16]]));
}
function dibujo(x: X, i: number, tinta: string, q: Cara) {
	const oscuro = con(tinta, 0.85);
	if (i === 0) {
		// barquito de vela
		x.fillStyle = con('#ffffff', 0.5);
		x.fill(elipse(5, -8, 3.2, 3.2));
		x.fillStyle = '#fff6e2';
		x.fill(ruta([[-0.6, -10, 1], [-0.6, 4, 1], [-8, 4, 1], [-4, -3]]));
		x.fill(ruta([[0.8, -8.6, 1], [0.8, 4, 1], [6.8, 4, 1], [5, -2.6]]));
		x.fillStyle = oscuro;
		x.fill(ruta([[-9, 5.4, 1], [8.4, 5.4, 1], [6, 9.4], [-6, 9.4]]));
		x.fillStyle = con('#ffffff', 0.35);
		for (const y of [10.4, 12.4]) x.fill(trazo([[-11, y], [-5, y - 1], [1, y], [6, y - 1], [11, y]], 0.8, 1, 1));
	} else if (i === 1) {
		// pajarito
		x.fillStyle = '#fff1cc';
		x.fill(ruta([[-7, 1], [-2, -5], [4, -4], [7, -7], [9.4, -6, 1], [7.6, -3.6], [6, 3], [0, 6], [-6, 4]]));
		x.fillStyle = oscuro;
		x.fill(ruta([[-9.6, 6, 1], [-3, -1], [2, -1.4], [-1, 3.4]]));
		x.fill(elipse(6.2, -5, 0.7, 0.7));
		x.fill(trazo([[-10, 9.4], [0, 7.4], [10, 8.6]], 1, 1, 1));
	} else if (i === 2) {
		// árbol
		x.fillStyle = oscuro;
		x.fillRect(-1, 1, 2, 9);
		x.fillStyle = '#eef6d2';
		x.fill(ruta([[-7, 1], [-8.4, -4.6], [-3.4, -9.4], [3.6, -9.4], [8.4, -4.4], [6.8, 1.2], [0, 2.6]]));
		x.fillStyle = con(tinta, 0.3);
		x.fill(ruta([[0, 2], [6.8, 1.2], [8.4, -4.4], [3.6, -9.4], [4, -3]]));
	} else if (i === 3) {
		// flor
		x.fillStyle = oscuro;
		x.fill(trazo([[0, 0], [-0.6, 6], [0.6, 12]], 1.2, 1, 1));
		x.fill(ruta([[0, 8, 1], [4, 4], [7, 5, 1], [4, 8.4]]));
		x.fillStyle = '#fff0ee';
		for (let k = 0; k < 6; k++) x.fill(elipse(Math.cos(k * 1.047) * 4, -4 + Math.sin(k * 1.047) * 4, 2.9, 2.9));
		x.fillStyle = '#f3b93e';
		x.fill(elipse(0, -4, 2.2, 2.2));
	} else if (i === 4) {
		// el señor de bigote: es el que se ofende
		const m = q.mira ?? 0;
		x.fillStyle = con(tinta, 0.22);
		x.fill(elipse(0, -1, 9.2, 11));
		x.fillStyle = con(tinta, 0.92);
		x.fill(ruta([[-9.4, 14, 1], [-8, 8], [-3, 6], [3, 6], [8, 8], [9.4, 14, 1]]));
		x.fillStyle = '#fbf0d6';
		x.fill(ruta([[-2.4, 6, 1], [2.4, 6, 1], [0, 11, 1]]));
		pieza(x, ruta([[-4.8, -7.6], [-5.2, -1], [-3.4, 5], [0, 7.4], [3.4, 5], [5.2, -1], [4.8, -7.6], [0, -9]]), '#f3d3a6', (c) => {
			c.fillStyle = 'rgba(120,60,40,.25)';
			c.fillRect(1.6, -10, 6, 20);
		});
		// sombrero de copa
		x.fillStyle = con(tinta, 0.95);
		x.fill(ruta([[-7.8, -6.8, 0.8], [7.8, -6.8, 0.8], [7.4, -8.4, 0.8], [-7.4, -8.4, 0.8]]));
		x.fill(ruta([[-4.9, -8, 1], [-5.3, -13.4, 1], [5.3, -13.4, 1], [4.9, -8, 1]]));
		x.fillStyle = '#a83a3a';
		x.fillRect(-5, -9.8, 10, 1.4);
		for (const l of [-1, 1]) {
			x.fillStyle = '#fffaf0';
			x.fill(elipse(l * 2.1, -2.9, 1.45, 1.2));
			x.fillStyle = '#20140e';
			x.fill(elipse(l * 2.1 + m * 0.7, -2.8, 0.68, 0.78));
			x.fill(trazo([[l * 3.9, -4.6 - (l > 0 ? (q.ceja ?? 0) * 1.5 : 0)], [l * 2.2, -5.2 - (l > 0 ? (q.ceja ?? 0) * 1.7 : 0)], [l * 0.7, -4.6 - (l > 0 ? (q.ceja ?? 0) * 0.6 : 0)]], 0.72, 0.6, 0.6));
		}
		x.fillStyle = '#e3a877';
		x.fill(ruta([[-0.7, -2.6], [-1.2, 0.2], [0, 0.9], [1.2, 0.2], [0.7, -2.6]]));
		if ((q.boca ?? 0) > 0.05) {
			x.fillStyle = '#4a1418';
			x.fill(elipse(0, 3.6, 1.5, 0.5 + 1.3 * q.boca!));
		}
		x.fillStyle = '#5a3320';
		x.fill(ruta([[0, 1.1], [-2.6, 1], [-5.4, 0, 1], [-4, 2.8], [0, 2.6], [4, 2.8], [5.4, 0, 1], [2.6, 1]]));
	} else if (i === 5) {
		// luna y estrellas
		x.fillStyle = '#fdf3cf';
		x.fill(ruta([[2, -10], [-5.4, -6], [-7, 1.4], [-2.6, 7.6], [5, 8, 1], [-0.6, 3], [-1.6, -3.4]]));
		for (const [a, b, r] of [[5, -7, 1.6], [6.4, 1, 1.1], [2.4, -2, 0.9]]) x.fill(poli(Array.from({length: 10}, (_, k) => [a + Math.cos(-Math.PI / 2 + (k * Math.PI) / 5) * (k % 2 ? r * 0.45 : r), b + Math.sin(-Math.PI / 2 + (k * Math.PI) / 5) * (k % 2 ? r * 0.45 : r)] as [number, number])));
	} else if (i === 6) {
		// tren
		x.fillStyle = oscuro;
		x.fill(ruta([[-8, -1, 0.8], [2, -1, 0.8], [2, -7, 0.8], [8, -7, 0.8], [8, 6, 0.8], [-8, 6, 0.8]]));
		x.fillRect(-6.4, -5.4, 2.6, 5);
		x.fillStyle = '#ffe9b8';
		x.fillRect(3.6, -5, 3, 3.4);
		x.fillStyle = '#fff4de';
		for (const a of [-5.4, 0, 5.2]) x.fill(elipse(a, 7, 2, 2));
		x.fillStyle = con('#ffffff', 0.6);
		for (const [a, b, r] of [[-5, -8, 1.8], [-3, -10.4, 2.2], [0.6, -11.6, 2]]) x.fill(elipse(a, b, r, r));
	} else if (i === 7) {
		// pez
		x.fillStyle = '#eafcf4';
		x.fill(ruta([[-6, 0], [-1, -5.4], [5, -3.4], [8, 0], [5, 3.6], [-1, 5.4]]));
		x.fill(ruta([[-5, 0, 1], [-10, -4.6, 1], [-8.6, 0], [-10, 4.6, 1]]));
		x.fillStyle = oscuro;
		x.fill(elipse(4.8, -1, 0.8, 0.9));
		x.fill(trazo([[1.6, -4], [0.6, 0], [1.6, 4]], 0.6));
		x.fillStyle = con('#ffffff', 0.6);
		for (const [a, b] of [[8, -6], [6.4, -9], [9, -10]]) x.fill(elipse(a, b, 0.8, 0.8));
	} else {
		// montaña
		x.fillStyle = con('#fff2cf', 0.9);
		x.fill(elipse(4.4, -7.6, 2.8, 2.8));
		x.fillStyle = oscuro;
		x.fill(poli([[-13, 10], [-3, -7.6], [7, 10]]));
		x.fillStyle = con(tinta, 0.6);
		x.fill(poli([[-2, 10], [6.4, -2], [14, 10]]));
		x.fillStyle = '#ffffff';
		x.fill(ruta([[-3, -7.6, 1], [-0.6, -3.2, 1], [-2.4, -4, 1], [-3.4, -2.4, 1], [-5.4, -3.4, 1]]));
	}
}

/** lupa: el centro del vidrio es (0,0) y r su radio; `dentro` pinta lo que se ve con aumento */
export function lupa(x: X, r: number, dentro: (x: X) => void) {
	x.save();
	x.rotate(0.62);
	const m = ruta([[-3, r + 1, 1], [3, r + 1, 1], [3.6, r + 9, 0.8], [5, r + 13], [5.6, r + 44], [0, r + 48], [-5.6, r + 44], [-5, r + 13], [-3.6, r + 9, 0.8]]);
	x.save();
	x.shadowColor = 'rgba(10,2,14,.6)';
	x.shadowBlur = 22;
	x.shadowOffsetX = 6;
	x.shadowOffsetY = 14;
	x.fillStyle = '#5a2c1c';
	x.fill(m);
	x.restore();
	pieza(x, m, lineal(x, -5, 0, 6, 0, [0, '#a8623a'], [0.4, '#6e3822'], [1, '#2c1216']), (c) => {
		c.fillStyle = laton(c, -5, 5);
		c.fillRect(-6, r - 1, 12, 12);
		c.fillStyle = 'rgba(255,220,180,.4)';
		c.fill(trazo([[-2.4, r + 14], [-3, r + 28], [-2.2, r + 42]], 1));
	});
	x.restore();
	x.save();
	x.shadowColor = 'rgba(10,2,14,.6)';
	x.shadowBlur = 24;
	x.shadowOffsetX = 6;
	x.shadowOffsetY = 14;
	x.fillStyle = '#7a4a1a';
	x.fill(elipse(0, 0, r + 2.6, r + 2.6));
	x.restore();
	x.save();
	x.clip(elipse(0, 0, r, r));
	dentro(x);
	// brillo y borde del vidrio
	x.fillStyle = radial(x, 0, 0, r, [0, 'rgba(255,255,255,0)'], [0.8, 'rgba(255,255,255,0)'], [0.93, 'rgba(255,250,225,.16)'], [1, 'rgba(30,8,30,.5)']);
	x.fillRect(-r, -r, r * 2, r * 2);
	x.fillStyle = 'rgba(255,255,255,.2)';
	x.fill(ruta([[-r * 0.84, -r * 0.2], [-r * 0.5, -r * 0.72], [r * 0.1, -r * 0.88], [-r * 0.32, -r * 0.56], [-r * 0.68, -r * 0.1]]));
	x.restore();
	x.lineWidth = 3.6;
	x.strokeStyle = laton(x, -r, r);
	x.stroke(elipse(0, 0, r + 0.9, r + 0.9));
	x.lineWidth = 0.7;
	x.strokeStyle = 'rgba(255,250,220,.8)';
	x.beginPath();
	x.arc(0, 0, r + 1.8, Math.PI * 1.05, Math.PI * 1.6);
	x.stroke();
}

// ------------------------------------------------------------------ papeles
/** hoja de papel con orilla irregular y sombra */
export function papel(x: X, w: number, h: number, color = '#f3e9d0', semilla = 3) {
	const r = azar(semilla);
	const ps: P[] = [];
	const lado = (ax: number, ay: number, bx: number, by: number) => {
		for (let i = 0; i < 6; i++) ps.push([lerp(ax, bx, i / 6) + (r() - 0.5) * 0.7, lerp(ay, by, i / 6) + (r() - 0.5) * 0.7, i ? 0.5 : 1]);
	};
	lado(-w / 2, -h / 2, w / 2, -h / 2);
	lado(w / 2, -h / 2, w / 2, h / 2);
	lado(w / 2, h / 2, -w / 2, h / 2);
	lado(-w / 2, h / 2, -w / 2, -h / 2);
	const p = ruta(ps);
	x.save();
	x.shadowColor = 'rgba(12,4,18,.62)';
	x.shadowBlur = 26;
	x.shadowOffsetX = 5;
	x.shadowOffsetY = 14;
	x.fillStyle = color;
	x.fill(p);
	x.restore();
	pieza(x, p, lineal(x, -w / 2, -h / 2, w / 2, h / 2, [0, mezcla(color, '#ffffff', 0.45)], [0.6, color], [1, mezcla(color, '#a8875a', 0.28)]), (c) => {
		for (let i = 0; i < 30; i++) {
			c.fillStyle = con('#a07a4a', 0.05 + r() * 0.08);
			c.fill(elipse((r() - 0.5) * w, (r() - 0.5) * h, 0.4 + r() * 2.4, 0.3 + r() * 1.6, r() * 3));
		}
	});
	return p;
}
/** sobre de 60 x 38 con el centro en (0,0). abre: la solapa, 0 a 1 */
export function sobre(x: X, abre: number, frente = true) {
	if (!frente) {
		x.fillStyle = '#b8935e';
		x.fill(ruta([[-30, -19, 1], [30, -19, 1], [30, 19, 1], [-30, 19, 1]]));
		if (abre > 0.5) {
			const k = (abre - 0.5) * 2;
			pieza(x, ruta([[-30, -19, 1], [0, -19 - 22 * k, 0.8], [30, -19, 1]]), '#c9a672');
		}
		return;
	}
	const p = ruta([[-30, -19, 1], [0, 3, 0.7], [30, -19, 1], [30, 19, 1], [-30, 19, 1]]);
	pieza(x, p, lineal(x, 0, -19, 0, 19, [0, '#e6c894'], [1, '#d3ae74']), (c) => {
		c.fillStyle = 'rgba(110,64,26,.3)';
		c.fill(trazo([[-30, 19], [-8, 0], [0, 5]], 0.7, 1, 1));
		c.fill(trazo([[30, 19], [8, 0], [0, 5]], 0.7, 1, 1));
	});
	if (abre < 0.5) {
		const k = 1 - abre * 2;
		const s = ruta([[-30, -19, 1], [30, -19, 1], [0, -19 + 25 * k, 0.7]]);
		apoya(x, s, 0.4, 6, 0, 3);
		pieza(x, s, '#ecd2a2', (c) => sombreado(c, s, 0, -1, 'rgba(110,64,26,.3)'));
		x.fillStyle = '#a3213e';
		x.fill(elipse(0, -19 + 22.6 * k, 4, 4 * Math.max(0.3, k)));
		x.fillStyle = 'rgba(255,190,180,.5)';
		x.fill(elipse(-1.2, -20 + 22.6 * k, 1.2, 0.8));
	}
}
/** maletín abierto, vacío. El borde de abajo está en y = 0 */
export function maletin(x: X, abre = 1) {
	const c0 = '#6a3a26';
	// tapa de atrás
	const t = ruta([[-24, -30, 0.7], [24, -30, 0.7], [26, -30 - 30 * abre, 0.7], [-26, -30 - 30 * abre, 0.7]]);
	pieza(x, t, mezcla(c0, '#1a0c1c', 0.3), (c) => {
		const d = ruta([[-21, -32, 0.8], [21, -32, 0.8], [23, -28 - 29 * abre, 0.8], [-23, -28 - 29 * abre, 0.8]]);
		pieza(c, d, '#c98a5a', (e) => {
			e.fillStyle = 'rgba(60,16,30,.22)';
			for (let i = -4; i < 5; i++) e.fillRect(i * 6 - 0.4, -64, 0.8, 40);
			sombreado(e, d, -2, 3, 'rgba(60,16,30,.5)');
		});
	});
	// fondo por dentro
	pieza(x, ruta([[-24, -31, 1], [24, -31, 1], [22, -24, 1], [-22, -24, 1]]), '#3a1622');
	const f = ruta([[-26, -28, 0.7], [26, -28, 0.7], [26, 0, 0.7], [-26, 0, 0.7]]);
	pieza(x, f, lineal(x, -26, 0, 26, 0, [0, mezcla(c0, '#ffd9a0', 0.3)], [0.4, c0], [1, mezcla(c0, '#1a0c1c', 0.4)]), (c) => {
		c.fillStyle = 'rgba(20,6,16,.4)';
		c.fillRect(-26, -7, 52, 1);
		c.fillStyle = laton(c, -18, 18);
		for (const l of [-14, 14]) c.fill(ruta([[l - 3, -27, 0.8], [l + 3, -27, 0.8], [l + 3, -20, 0.8], [l - 3, -20, 0.8]]));
	});
}
/** palomilla: f es el aleteo */
export function polilla(x: X, f: number) {
	const k = Math.cos(f * Math.PI * 2);
	x.save();
	for (const l of [-1, 1]) {
		x.save();
		x.scale(l * (0.35 + 0.65 * Math.abs(k)), 1);
		const a = ruta([[0.4, -1.6], [5, -6.4], [9.4, -5.4], [8.6, -0.6], [4.4, 1.8]]);
		pieza(x, a, '#d9c6a4', (c) => {
			c.fillStyle = 'rgba(110,74,50,.7)';
			c.fill(elipse(6, -3, 1.3, 1.3));
			c.fill(trazo([[9, -5], [8.4, -1], [5, 1]], 0.7));
		});
		pieza(x, ruta([[0.4, 0], [4.6, 1], [6.4, 4.4], [2.6, 5.4]]), '#c4ac84');
		x.restore();
	}
	x.fillStyle = '#6a4a34';
	x.fill(elipse(0, 0.6, 1.2, 3.6));
	x.strokeStyle = '#6a4a34';
	x.lineWidth = 0.35;
	for (const l of [-1, 1]) {
		x.beginPath();
		x.moveTo(0, -2.6);
		x.quadraticCurveTo(l * 1.4, -5, l * 2.6, -5.8);
		x.stroke();
	}
	x.restore();
}
/** foto con marco blanco, chinche y letra. Mide 40 x 48, centro en (0,0) */
export function foto(x: X, letra: string, nombre: string, fondo: [string, string], dentro: (x: X) => void) {
	x.save();
	x.shadowColor = 'rgba(16,4,10,.65)';
	x.shadowBlur = 20;
	x.shadowOffsetX = 4;
	x.shadowOffsetY = 12;
	x.fillStyle = '#f7f1e2';
	x.fillRect(-20, -24, 40, 48);
	x.restore();
	x.save();
	x.beginPath();
	x.rect(-17.4, -21.4, 34.8, 34.8);
	x.clip();
	x.fillStyle = lineal(x, 0, -21, 0, 14, [0, fondo[0]], [1, fondo[1]]);
	x.fillRect(-18, -22, 36, 36);
	dentro(x);
	x.fillStyle = 'rgba(255,255,255,.12)';
	x.fill(poli([[-18, 14], [-18, -4], [0, -22], [12, -22]]));
	x.restore();
	texto(x, nombre, 0, 18.8, 6.6, '#2c1a22', MAQUINA, 36);
	x.save();
	x.translate(-15.4, -19.6);
	x.rotate(-0.1);
	x.shadowColor = 'rgba(16,4,10,.5)';
	x.shadowBlur = 8;
	x.shadowOffsetY = 4;
	x.fillStyle = '#d8324a';
	x.fill(elipse(0, 0, 7.4, 7.4));
	x.restore();
	texto(x, letra, -15.4, -18.8, 11.4, '#fff8ea');
}
export function chinche(x: X, px: number, py: number, color = '#f0b944') {
	x.fillStyle = 'rgba(16,4,10,.5)';
	x.fill(elipse(px + 1.2, py + 2.2, 2.6, 2));
	x.fillStyle = mezcla(color, '#3a1010', 0.3);
	x.fill(elipse(px, py, 2.6, 2.6));
	x.fillStyle = color;
	x.fill(elipse(px - 0.3, py - 0.5, 2, 2));
	x.fillStyle = 'rgba(255,255,255,.8)';
	x.fill(elipse(px - 0.9, py - 1.1, 0.6, 0.6));
}
/** hoja de calendario de 60 x 66, centro en (0,0) */
export function calendario(x: X, dia: string, semana: string, mes = 'MARZO') {
	x.save();
	x.shadowColor = 'rgba(12,4,18,.6)';
	x.shadowBlur = 24;
	x.shadowOffsetY = 12;
	x.fillStyle = '#f8f1e0';
	x.fillRect(-30, -33, 60, 66);
	x.restore();
	x.fillStyle = lineal(x, 0, -33, 0, -16, [0, '#d8384c'], [1, '#a81f3a']);
	x.fillRect(-30, -33, 60, 17);
	texto(x, mes, 0, -23.8, 13, '#fff6e6');
	texto(x, dia, 0, 6, 46, '#241a2c');
	texto(x, semana, 0, 27.2, 6.4, '#7a3a44', MAQUINA);
	x.fillStyle = 'rgba(60,30,60,.12)';
	x.fillRect(-30, 31.6, 60, 1.4);
}

// ------------------------------------------------------------------ premio de Pickles
/** medalla con listón. El listón nace en (0,0) y la medalla cuelga */
export function medalla(x: X, k = 1) {
	for (const l of [-1, 1]) pieza(x, ruta([[l * 7.4, -2, 1], [l * 3, -2.4, 1], [l * -0.6, 12, 1], [l * 3.4, 12, 1]]), l < 0 ? '#3d64b0' : '#2f4f94', (c) => {
		c.fillStyle = '#f4f0e4';
		c.fill(ruta([[l * 5.8, -3, 1], [l * 4.6, -3, 1], [l * 0.8, 13, 1], [l * 2.2, 13, 1]]));
	});
	x.save();
	x.translate(0, 18);
	x.scale(k, 1);
	x.fillStyle = '#8a5414';
	x.fill(elipse(0.5, 0.8, 7.6, 7.6));
	x.fillStyle = lineal(x, -7, -7, 7, 7, [0, '#fff6c8'], [0.4, '#f0b944'], [1, '#a86a1c']);
	x.fill(elipse(0, 0, 7.4, 7.4));
	x.lineWidth = 0.8;
	x.strokeStyle = 'rgba(120,64,12,.75)';
	x.stroke(elipse(0, 0, 5.8, 5.8));
	// huellita
	x.fillStyle = 'rgba(120,64,12,.85)';
	x.fill(ruta([[-2.6, 1.6], [0, -0.6], [2.6, 1.6], [1.6, 3.8], [0, 3.2], [-1.6, 3.8]]));
	for (const [a, b] of [[-3, -1.2], [-1.1, -3], [1.1, -3], [3, -1.2]]) x.fill(elipse(a, b, 0.95, 1.2));
	x.restore();
}
/** cosas de comer para perro: 0 hueso, 1 lata, 2 saco, 3 salchichas, 4 bistec, 5 caja */
export function comida(x: X, i: number) {
	if (i === 0) {
		const h = ruta([[-7.6, -2.1, 1], [-10.6, -5.4], [-13.4, -3], [-12.4, 0], [-13.4, 3], [-10.6, 5.4], [-7.6, 2.1, 1], [7.6, 2.1, 1], [10.6, 5.4], [13.4, 3], [12.4, 0], [13.4, -3], [10.6, -5.4], [7.6, -2.1, 1]]);
		pieza(x, h, '#f6ecd6', (c) => sombreado(c, h, -1, -1.8, 'rgba(110,70,90,.38)'));
	} else if (i === 1) {
		const c0 = ruta([[-7.4, -9, 0.8], [7.4, -9, 0.8], [7.4, 9, 0.8], [-7.4, 9, 0.8]]);
		pieza(x, c0, lineal(x, -8, 0, 8, 0, [0, '#f0f4fa'], [0.3, '#aab4c6'], [0.7, '#606a80'], [1, '#c8d0de']), (c) => {
			c.fillStyle = lineal(c, -8, 0, 8, 0, [0, '#ff8a6a'], [0.45, '#d8443e'], [1, '#7a1a30']);
			c.fillRect(-9, -6.6, 18, 13.2);
			c.fillStyle = '#fff2d8';
			c.fill(elipse(0, 0, 4.8, 4.8));
		});
		x.save();
		x.scale(0.28, 0.28);
		comida(x, 0);
		x.restore();
		x.fillStyle = '#dfe5ee';
		x.fill(elipse(0, -9, 7.4, 1.7));
	} else if (i === 2) {
		const s = ruta([[-11, -15, 0.8], [-6, -17.4], [0, -15.6], [6, -17.4], [11, -15, 0.8], [13, 0], [12, 15, 0.7], [-12, 15, 0.7], [-13, 0]]);
		pieza(x, s, lineal(x, -13, 0, 13, 0, [0, '#f7d58a'], [0.5, '#d99a3e'], [1, '#8a4f22']), (c) => {
			c.fillStyle = '#7a2f3a';
			c.fillRect(-15, -5, 30, 12);
			c.fillStyle = 'rgba(80,30,20,.35)';
			c.fill(trazo([[-10, -12], [0, -11], [10, -12.6]], 1, 1, 1));
			sombreado(c, s, -3, -1, 'rgba(70,20,40,.35)');
		});
		x.save();
		x.translate(0, 1);
		x.scale(0.6, 0.6);
		comida(x, 0);
		x.restore();
	} else if (i === 3) {
		for (let k = 0; k < 4; k++) {
			x.save();
			x.translate(-15 + k * 10, Math.sin(k * 1.3) * 3);
			x.rotate(Math.cos(k * 1.3) * 0.4);
			const s = elipse(0, 0, 5.8, 3);
			pieza(x, s, '#c9553e', (c) => {
				sombreado(c, s, -0.8, -1.2, 'rgba(70,10,40,.45)');
				c.fillStyle = 'rgba(255,220,190,.6)';
				c.fill(elipse(-1.6, -1.4, 2.4, 0.6));
			});
			x.restore();
		}
	} else if (i === 4) {
		const b = ruta([[-11, -3], [-7, -8.4], [2, -8], [10, -4.4], [12, 2], [7, 7.6], [-3, 7], [-9.6, 4]]);
		pieza(x, b, '#f3cdb0', (c) => {
			const d = ruta([[-8.6, -2.4], [-5.6, -6.2], [2, -5.8], [8, -3], [9.4, 1.6], [5.4, 5.2], [-2.4, 4.8], [-7.2, 2.4]]);
			pieza(c, d, '#c2423c', (e) => sombreado(e, d, -1.4, -1.4, 'rgba(80,8,40,.45)'));
			c.fillStyle = '#f7e6d2';
			c.fill(elipse(3.4, -0.6, 2, 1.8));
			c.fill(trazo([[-6, 0], [-3, -2], [-1, 0.6]], 0.8));
		});
	} else {
		const b = ruta([[-12, -10, 0.9], [12, -10, 0.9], [12, 10, 0.9], [-12, 10, 0.9]]);
		pieza(x, b, lineal(x, -12, 0, 12, 0, [0, '#8fd0d8'], [0.5, '#3f8f9c'], [1, '#1f4f66']), (c) => {
			c.fillStyle = '#fff2d8';
			c.fillRect(-12, -4.4, 24, 8.8);
		});
		texto(x, 'CROQUETAS', 0, 0.4, 6, '#1f4f66', undefined, 21);
	}
}

// ------------------------------------------------------------------ expediente y sello
/** sello de hule visto de lado; la base queda en y = 0 */
export function selloDeHule(x: X) {
	pieza(x, ruta([[-20, -7, 0.8], [20, -7, 0.8], [20, 0, 0.9], [-20, 0, 0.9]]), '#2a1a24');
	const m = ruta([[-21, -13, 0.8], [21, -13, 0.8], [21, -6, 0.8], [-21, -6, 0.8]]);
	pieza(x, m, lineal(x, -21, 0, 21, 0, [0, '#c98a52'], [0.4, '#8a4a28'], [1, '#3a1620']));
	const p = ruta([[-4, -13, 0.8], [-3.4, -20], [-7, -28], [-6.4, -36], [0, -39.6], [6.4, -36], [7, -28], [3.4, -20], [4, -13, 0.8]]);
	pieza(x, p, lineal(x, -7, 0, 7, 0, [0, '#e0a468'], [0.4, '#9a5630'], [1, '#451a22']), (c) => {
		c.fillStyle = 'rgba(255,236,200,.6)';
		c.fill(trazo([[-3.6, -34], [-4.4, -28], [-2, -21]], 1.1));
	});
}
/** huella del sello: letras rojas gastadas en un marco. Centro en (0,0) */
export function huellaSello(x: X, t: string, w: number, h: number, tam: number, color = '#c8203a') {
	x.save();
	x.lineWidth = 2.4;
	x.strokeStyle = color;
	x.lineJoin = 'round';
	x.strokeRect(-w / 2, -h / 2, w, h);
	x.lineWidth = 0.9;
	x.strokeRect(-w / 2 + 2.8, -h / 2 + 2.8, w - 5.6, h - 5.6);
	texto(x, t, 0, tam * 0.045, tam, color, undefined, w - 12);
	x.restore();
}

// ------------------------------------------------------------------ la taza de Memo
/** la «taza»: una copa de oro con un asa pegada con cinta. Base en (0,0) */
export function taza(x: X, humo = 0, t = 0) {
	// asa de taza
	x.lineWidth = 3.4;
	x.strokeStyle = laton(x, 8, 24);
	x.beginPath();
	x.moveTo(8.4, -28.6);
	x.bezierCurveTo(22, -31, 22, -16, 7, -18.4);
	x.stroke();
	copa(x);
	// café
	x.fillStyle = '#4a2414';
	x.fill(elipse(0, -32.6, 8.8, 1.9));
	x.fillStyle = 'rgba(230,180,120,.55)';
	x.fill(elipse(-2.4, -32.9, 3.6, 0.7));
	// cinta
	for (const [px, py, g] of [[9.6, -28.4, 0.5], [8, -18.6, -0.4]] as [number, number, number][]) {
		x.save();
		x.translate(px, py);
		x.rotate(g);
		pieza(x, ruta([[-3.6, -1.9, 0.8], [3.6, -1.9, 0.8], [3.6, 1.9, 0.8], [-3.6, 1.9, 0.8]]), '#cfd6de', (c) => {
			c.fillStyle = 'rgba(255,255,255,.55)';
			c.fillRect(-3.6, -1.4, 7.2, 0.9);
		});
		x.restore();
	}
	if (humo > 0) vapor(x, 0, -36, 24, humo, t);
}
export function vapor(x: X, px: number, py: number, alto: number, fuerza: number, t: number) {
	x.save();
	x.globalCompositeOperation = 'screen';
	for (let i = 0; i < 3; i++) {
		const f = t * 1.4 + i * 2.1;
		const ps: P[] = [];
		for (let k = 0; k <= 5; k++) ps.push([px + (i - 1) * 4 + Math.sin(f + k * 1.1) * (1 + k * 0.7), py - (k / 5) * alto * (0.8 + 0.2 * Math.sin(f * 0.7))]);
		x.fillStyle = con('#fff4e0', 0.34 * fuerza);
		x.fill(trazo(ps, 3.4, 0.2, 0.05));
	}
	x.restore();
}
/** letrero con el botón de suscribirse. Mide 110 x 34, centro en (0,0). hundido: 0 a 1 */
export function botonSub(x: X, hundido: number, listo: boolean) {
	x.save();
	x.translate(0, hundido * 1.6);
	const s = 1 - hundido * 0.045;
	x.scale(s, s);
	const b = new Path2D();
	b.roundRect(-55, -17, 110, 34, 17);
	x.save();
	x.shadowColor = 'rgba(10,2,10,.65)';
	x.shadowBlur = 26 - hundido * 14;
	x.shadowOffsetY = 12 - hundido * 7;
	x.fillStyle = '#b3172f';
	x.fill(b);
	x.restore();
	pieza(x, b, listo ? lineal(x, 0, -17, 0, 17, [0, '#f4efe4'], [1, '#c9c2b8']) : lineal(x, 0, -17, 0, 17, [0, '#ff5a5a'], [0.5, '#e02440'], [1, '#a81434']), (c) => {
		c.fillStyle = 'rgba(255,255,255,.26)';
		const g = new Path2D();
		g.roundRect(-49, -14.6, 98, 11, 5.5);
		c.fill(g);
	});
	x.lineWidth = 1.4;
	x.strokeStyle = 'rgba(255,240,220,.85)';
	x.stroke(b);
	texto(x, listo ? '¡LISTO!' : 'SUSCRÍBETE', 0, 1.2, 25, listo ? '#a81434' : '#fffaf0', undefined, 94);
	x.restore();
}

// ------------------------------------------------------------------ sombras de gente
/** policía de espaldas, solo la sombra, con casco alto. Los pies en (0,0) */
export function policia(x: X, brazo = 0, largo = 1) {
	const p = ruta([[-11, 0, 1], [-14, -50], [-20, -72], [-24, -100], [-22, -118], [-12, -127], [-6, -131], [-7, -140], [-14, -143, 0.7], [-15, -147, 0.7], [-10.4, -150, 0.6], [-9.6, -160], [-5, -168], [-1.4, -169.4], [-1.6, -172.6, 0.8], [1.6, -172.6, 0.8], [1.4, -169.4], [5, -168], [9.6, -160], [10.4, -150, 0.6], [15, -147, 0.7], [14, -143, 0.7], [7, -140], [6, -131], [12, -127], [22, -118], [24, -100], [20, -72], [14, -50], [11, 0, 1]]);
	x.fill(p);
	// brazo que apunta la linterna
	x.save();
	x.translate(19, -112);
	x.rotate(-0.9 + brazo);
	x.scale(largo, 1);
	x.fill(ruta([[-6, -4], [14, -6], [34, -5], [36, 4], [14, 6], [-4, 8]]));
	x.fill(ruta([[34, -4, 0.8], [46, -4, 0.8], [50, -6.6, 0.8], [55, -6.6, 0.8], [55, 6, 0.8], [50, 6, 0.8], [46, 3.6, 0.8], [34, 3.6, 0.8]]));
	x.restore();
}
/** el ladrón que nunca apareció: de lado, de puntitas y con un costal. f es el paso (una vuelta = 1) */
export function ladron(x: X, f: number) {
	const a = f * Math.PI * 2;
	const b = Math.abs(Math.sin(a)) * 3;
	x.save();
	x.translate(0, -b);
	for (const s of [Math.sin(a), -Math.sin(a)]) {
		const pie: [number, number] = [s * 24, b - Math.max(0, Math.cos(a) * Math.sign(s) * -1) * 9];
		x.fill(ruta([[-8, -70, 1], [8, -70, 1], [s * 14 + 11, -38], [pie[0] + 4, pie[1] - 12], [pie[0] + 14, pie[1] - 3, 0.6], [pie[0] + 13, pie[1], 0.8], [pie[0] - 4, pie[1] - 5, 0.8], [pie[0] - 5, pie[1] - 14], [s * 12 - 5, -37]]));
	}
	x.rotate(0.13);
	// tronco, cabeza con gorra y nariz
	x.fill(ruta([[-11, -66], [-14, -88], [-13, -108], [-5, -118], [6, -118], [13, -108], [13, -86], [10, -64]]));
	x.fill(ruta([[-9, -122], [-12, -134], [-9, -148], [2, -152], [12, -148], [15, -142.4], [23, -141, 0.8], [23, -138.6, 0.8], [13.6, -138.4, 0.7], [14.6, -135.6], [21.6, -132], [22, -127.6], [16.4, -126], [13.4, -124.4], [12.4, -119], [6, -114.6], [0, -114]]));
	// costal con la copa: se le nota la forma
	x.fill(ruta([[-9, -112], [-20, -118], [-33, -112], [-41, -96], [-38, -78], [-26, -70], [-14, -76], [-10, -92]]));
	x.fill(ruta([[-24, -114, 1], [-27, -127], [-34, -131, 0.8], [-22, -133], [-14, -128, 0.8], [-17, -120], [-16, -112, 1]]));
	// brazos
	x.fill(ruta([[-6, -112], [-16, -114], [-22, -121], [-16, -126], [-4, -118], [4, -110]]));
	x.fill(ruta([[4, -112], [16, -104], [27, -110], [33, -107], [30, -101], [17, -95], [4, -100]]));
	x.restore();
}
void franja;
