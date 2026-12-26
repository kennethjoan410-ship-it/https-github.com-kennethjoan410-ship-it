import {apoya, con, elipse, franja, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, tubo, type P, type X} from './pincel';

/* Pickles, el perrito que encontró la copa, y el paquete envuelto en periódico. En centímetros, sentado y viendo a la cámara. */

export type PosePickles = {
	/** cola, de -1 a 1 */
	cola?: number;
	/** cabeza ladeada (radianes) */
	cabeza?: number;
	mira?: [number, number];
	/** orejas arriba, 0 a 1 */
	orejas?: number;
	ojos?: number;
	/** 0 boca cerrada, 1 con la lengua de fuera */
	lengua?: number;
};
const BLANCO = '#f1ebdf';
const NEGRO = '#2b2838';
const SOMBRA = 'rgba(38,34,84,.5)';

/** orilla con mechones de pelo */
const peludo = (ps: [number, number][], largo: number, giro = 0): P[] => {
	const r: P[] = [];
	ps.forEach((p, i) => {
		const q = ps[(i + 1) % ps.length];
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		const nx = (q[1] - p[1]) / l;
		const ny = -(q[0] - p[0]) / l;
		r.push([p[0], p[1], 0.5]);
		r.push([(p[0] + q[0]) / 2 + (nx + giro * ny) * largo, (p[1] + q[1]) / 2 + (ny - giro * nx) * largo, 1]);
	});
	return r;
};

function cabeza(x: X, q: PosePickles) {
	const [mx, my] = q.mira ?? [0, 0];
	const o = q.orejas ?? 1;
	// orejas negras con la punta doblada
	for (const l of [-1, 1]) {
		const a = ruta([[l * 4.4, -15.6, 0.6], [l * 8, -21 - o * 3.4], [l * 12.8, -23.6 - o * 2.4, 0.6], [l * 16.8, -17 - o * 2], [l * 16.2, -11.6, 0.7], [l * 12.4, -8.6], [l * 9.6, -7.4]]);
		pieza(x, a, NEGRO, (c) => {
			sombreado(c, a, l < 0 ? 1.4 : -1.4, 1.2, 'rgba(8,6,24,.7)');
			c.fillStyle = 'rgba(214,142,140,.55)';
			c.fill(ruta([[l * 7, -13.6], [l * 9.4, -19.4 - o * 2.6], [l * 12, -20.6 - o * 2], [l * 11.4, -13]]));
		});
		// doblez de la punta
		const d = ruta([[l * 8.6, -21.6 - o * 3.4, 0.7], [l * 12.8, -23.6 - o * 2.4, 0.6], [l * 17.4, -16.4 - o * 2], [l * 17.2, -10.8, 0.8], [l * 13, -14.4 - o]]);
		apoya(x, d, 0.4, 5, 0, 3);
		pieza(x, d, mezcla(NEGRO, '#5b5878', 0.24), (c) => sombreado(c, d, l < 0 ? 0.8 : -0.8, -1.2, 'rgba(8,6,24,.6)'));
	}
	// cara: negra a los lados, con la raya blanca y el hocico blanco
	const ca = ruta([[-9.6, -14.4], [0, -17.6], [9.6, -14.4], [13, -6.6], [12.6, 0.4], [9.4, 5.2, 0.4], [5.6, 8], [0, 9.6], [-5.6, 8], [-9.4, 5.2, 0.4], [-12.6, 0.4], [-13, -6.6]]);
	pieza(x, ca, NEGRO, (c) => {
		c.fillStyle = 'rgba(120,120,164,.26)';
		c.fill(ruta([[-12, -9], [-8, -14.6], [-3.4, -16], [-6, -10], [-9.6, -4]]));
		const bl = ruta([[-1.6, -18, 0.6], [1.8, -18, 0.6], [2.6, -10], [5.2, -3.4], [9.2, 0.6], [9.8, 5], [6, 9.4], [0, 11], [-6, 9.4], [-9.8, 5], [-9.2, 0.6], [-5.2, -3.4], [-2.6, -10]]);
		pieza(c, bl, BLANCO, (d) => sombreado(d, bl, 0, -3.4, 'rgba(60,50,110,.3)'));
		sombreado(c, ca, 3.4, -0.6, 'rgba(30,24,70,.36)');
	});
	// mechones de los cachetes
	for (const l of [-1, 1]) {
		const m = ruta([[l * 10.6, -1, 0.6], [l * 14.6, 3.4, 1], [l * 11.6, 3.6, 0.8], [l * 13, 7.4, 1], [l * 8.6, 6.4, 0.8], [l * 7, 2]]);
		pieza(x, m, BLANCO, (c) => sombreado(c, m, l * -1, -2, 'rgba(60,50,110,.34)'));
	}
	// ojos
	const ab = q.ojos ?? 1;
	for (const l of [-1, 1]) {
		const ox = l * 5.8 + mx * 0.6;
		const oy = -5.4;
		const e = elipse(ox, oy, 2.6, 2.8 * ab + 0.15);
		x.fillStyle = '#120e18';
		x.fill(elipse(ox, oy, 3.05, 3.2 * ab + 0.4));
		pieza(x, e, '#fbf5e8', (c) => {
			c.fillStyle = radial(c, ox + mx * 1, oy + my, 2.6, [0, '#1a0f10'], [0.55, '#23130f'], [0.62, '#6b3c1c'], [1, '#93592a']);
			c.fill(elipse(ox + mx * 1, oy + my * 1 + 0.1, 2.3, 2.5));
			c.fillStyle = '#fff';
			c.fill(elipse(ox + mx * 1 + 0.9, oy + my - 1.0, 0.85, 0.95));
			c.fill(elipse(ox + mx * 1 - 0.8, oy + my + 1.1, 0.36, 0.4));
			c.fillStyle = 'rgba(10,6,20,.45)';
			c.fillRect(ox - 4, oy - 4.4, 8, 1.9);
		});
	}
	// cejitas claras: una más arriba
	x.fillStyle = '#c98f55';
	x.fill(elipse(-5.4, -11, 2, 1.05, -0.28));
	x.fill(elipse(5.6, -12.2, 2, 1.1, 0.34));
	// boca
	if (q.lengua) {
		const l = ruta([[-2.4, 5.6, 0.5], [2.6, 5.6, 0.5], [2.9, 8.6 + q.lengua * 2.4], [0.4, 10.4 + q.lengua * 3.4], [-2.2, 8.6 + q.lengua * 2.4]]);
		pieza(x, l, '#e2747c', (c) => {
			c.fillStyle = 'rgba(140,30,60,.45)';
			c.fill(trazo([[0.3, 5], [0.4, 10 + q.lengua! * 2]], 0.6));
		});
	}
	x.fillStyle = '#2a1c26';
	x.fill(trazo([[0, 3.2], [0, 5]], 0.7, 1, 1));
	x.fill(trazo([[0, 5], [-2.2, 6.6], [-5, 6.2], [-7, 4]], 0.85, 0.6, 0.2));
	x.fill(trazo([[0, 5], [2.2, 6.6], [5, 6.2], [7.2, 3.6]], 0.85, 0.6, 0.2));
	x.fillStyle = 'rgba(42,28,38,.5)';
	for (const l of [-1, 1]) for (const [a, b] of [[3.4, 3.6], [5, 2.9], [4.4, 4.6]]) x.fill(elipse(l * a, b, 0.24, 0.24));
	// nariz
	const nz = ruta([[-3, 0.2], [-1.6, -1.2], [1.6, -1.2], [3, 0.2], [2, 2.4], [0, 3.6], [-2, 2.4]]);
	pieza(x, nz, '#1c1722', (c) => {
		c.fillStyle = 'rgba(210,214,240,.75)';
		c.fill(elipse(-0.9, -0.3, 1.05, 0.5, -0.2));
	});
}

export function pickles(x: X, q: PosePickles = {}) {
	const co = q.cola ?? 0;
	// cola peluda, con la punta blanca
	const cola = ruta([[-20, -5, 0.6], [-30, -6.4], [-37.4 - co * 2, -13.6], [-40.4 - co * 4, -24], [-38.4 - co * 7, -35], [-32 - co * 9, -44, 1], [-29.4 - co * 7, -35.4], [-28.4 - co * 5, -27], [-26 - co * 2, -20], [-20, -15]]);
	pieza(x, cola, NEGRO, (c) => {
		sombreado(c, cola, 2.4, -1, 'rgba(8,6,24,.6)');
		c.fillStyle = BLANCO;
		c.fill(poli([[-50 - co * 6, -30], [-38.6 - co * 5, -28.4], [-36.6 - co * 5, -31.6], [-34.4 - co * 5, -28], [-32.2 - co * 5, -31.4], [-29.6 - co * 5, -28.2], [-20 - co * 4, -31], [-20, -50], [-50 - co * 6, -50]]));
	});
	// nuca
	pieza(x, ruta([[-6, -58], [-9.6, -46], [-7, -37], [14, -37], [17.4, -45], [15.6, -58]]), NEGRO);
	// lomo y anca
	const lo = ruta([[2, -47], [-8, -43], [-16, -33], [-23, -20], [-26, -9], [-22, -1.4], [-8, 0], [6, 0], [13, -8], [15, -26], [13, -42]]);
	pieza(x, lo, NEGRO, (c) => {
		c.fillStyle = 'rgba(120,120,164,.2)';
		c.fill(ruta([[-22, -16], [-15, -30], [-7, -40], [-4, -36], [-12, -24], [-17, -10]]));
		sombreado(c, lo, 5, -2, 'rgba(8,6,24,.5)');
	});
	// anca redonda y pata de atrás
	const an = ruta([[-19, -21], [-9.6, -22], [-3.6, -14], [-4, -4], [-10, 0], [-20, -0.4], [-25.4, -7]]);
	apoya(x, an, 0.4, 9, 2, 0);
	pieza(x, an, mezcla(NEGRO, '#4c4966', 0.25), (c) => sombreado(c, an, -2.4, -2.6, 'rgba(8,6,24,.55)'));
	const pt = ruta([[-15, -5], [-6, -6], [2.6, -5.4], [5, -2.4], [3.6, 0, 0.6], [-15, 0, 0.6], [-17.4, -2.4]]);
	apoya(x, pt, 0.4, 7, 0, 2);
	pieza(x, pt, BLANCO, (c) => {
		sombreado(c, pt, 0.4, -2, SOMBRA);
		c.fillStyle = 'rgba(38,34,84,.55)';
		c.fill(trazo([[0.6, -4.4], [1.6, -2.4], [1.2, -0.6]], 0.55));
		c.fill(trazo([[-2.4, -4.6], [-1.4, -2.4], [-1.8, -0.6]], 0.55));
	});
	// pecho blanco con mechones
	const pe = ruta(peludo([[2, -47], [-3.6, -38], [-3.8, -27], [-1, -17], [4, -8], [9, -8], [13.6, -17], [16, -28], [15, -40]], 1.5, 0.5));
	pieza(x, pe, BLANCO, (c) => {
		sombreado(c, pe, 3.4, -1.4, SOMBRA);
		c.fillStyle = 'rgba(60,50,110,.34)';
		for (const [a, b] of [[3, -34], [8, -31], [5, -25], [10.4, -24], [6.4, -18]]) c.fill(ruta([[a - 1.6, b, 0.7], [a + 0.2, b + 4.4, 1], [a + 1.8, b - 0.4, 0.7], [a + 0.2, b + 1.8]]));
	});
	// pata de adelante, bien plantada
	const pa = tubo([4, -24], [4.4, -13], [4.2, -3.4], [4.8, 3.9, 3.5], 0.4);
	apoya(x, pa, 0.35, 7, 1, 1);
	pieza(x, pa, BLANCO, (c) => sombreado(c, pa, 1.9, 0, SOMBRA));
	const pz = ruta([[-0.4, -5], [4.6, -6], [9, -4.6], [10.2, -2], [9, 0, 0.6], [0.2, 0, 0.6], [-1, -2.2]]);
	pieza(x, pz, BLANCO, (c) => {
		sombreado(c, pz, 1, -1.8, SOMBRA);
		c.fillStyle = 'rgba(38,34,84,.6)';
		c.fill(trazo([[3.4, -3.8], [3.8, -2], [3.4, -0.4]], 0.6));
		c.fill(trazo([[6.6, -3.8], [7, -2], [6.6, -0.4]], 0.6));
	});
	// collar con su plaquita
	const ck = ruta([[-4.4, -46, 0.7], [5, -41.6], [15, -45.4, 0.7], [15.4, -41.6, 0.7], [5, -37.4], [-5, -42, 0.7]]);
	apoya(x, ck, 0.4, 6, 0, 2);
	pieza(x, ck, '#b53a50', (c) => {
		sombreado(c, ck, 2.4, -0.8, 'rgba(50,6,40,.5)');
		c.fillStyle = 'rgba(255,190,180,.35)';
		c.fill(trazo([[-3, -45], [5, -40.8], [14, -44.4]], 0.7));
	});
	x.fillStyle = '#8a5a18';
	x.fill(elipse(6.2, -34.6, 2.5, 2.6));
	x.fillStyle = '#f0b944';
	x.fill(elipse(6, -35, 2.3, 2.4));
	x.fillStyle = 'rgba(255,248,214,.9)';
	x.fill(elipse(5.3, -35.8, 0.8, 0.7));
	x.save();
	x.translate(5, -54);
	x.rotate(q.cabeza ?? 0);
	x.scale(1.06, 1.06);
	cabeza(x, q);
	x.restore();
}
/** la otra pata, apoyada en el paquete: se pinta después de él */
export function pataEncima(x: X) {
	const p = tubo([12.6, -27], [18.6, -20.4], [25.6, -25], [4.4, 3.8, 3.3], 0.42);
	apoya(x, p, 0.45, 9, 0, 6);
	pieza(x, p, BLANCO, (c) => sombreado(c, p, 1, -2.4, SOMBRA));
	const z = ruta([[23, -28.4], [28, -29.6], [32, -27.4], [32.6, -24.4], [30, -22.4], [25, -22.2], [22.6, -24.6]]);
	pieza(x, z, BLANCO, (c) => {
		sombreado(c, z, 0.6, -1.9, SOMBRA);
		c.fillStyle = 'rgba(38,34,84,.6)';
		c.fill(trazo([[27.6, -26.6], [29, -25], [29, -23]], 0.6));
		c.fill(trazo([[30, -27], [31.2, -25.6], [31.2, -24]], 0.6));
	});
}

const ORO: [number, string][] = [[0, '#fff3b8'], [0.22, '#ffd86b'], [0.5, '#e7a02c'], [0.72, '#a8620f'], [0.86, '#d9912a'], [1, '#ffe08a']];
/** copa de oro cualquiera (no se parece a ningún trofeo con dueño). El pie está en (0,0) y mide unos 34 cm */
export function copa(x: X) {
	const oro = lineal(x, -10, 0, 10, 0, ...ORO);
	// asas
	x.lineWidth = 1.9;
	x.strokeStyle = lineal(x, -17, 0, 17, 0, ...ORO);
	for (const l of [-1, 1]) {
		x.beginPath();
		x.moveTo(l * 9, -32.4);
		x.bezierCurveTo(l * 14, -39.6, l * 21.4, -33, l * 17, -25.6);
		x.bezierCurveTo(l * 14.6, -21.4, l * 10.4, -21.6, l * 6.4, -18.4);
		x.stroke();
	}
	pieza(x, ruta([[-8, -3, 0.6], [8, -3, 0.6], [8.6, 0, 0.8], [-8.6, 0, 0.8]]), '#3f6b4e');
	pieza(x, ruta([[-6.6, -5.4, 0.7], [6.6, -5.4, 0.7], [7.6, -3, 0.8], [-7.6, -3, 0.8]]), oro);
	pieza(x, ruta([[-1.7, -14], [-1.5, -9], [-4.6, -5.2, 0.8], [4.6, -5.2, 0.8], [1.5, -9], [1.7, -14]]), oro);
	x.fillStyle = oro;
	x.fill(elipse(0, -13.2, 2.9, 1.8));
	const c = ruta([[-9.8, -33, 0.9], [-9.4, -25], [-6.6, -18.4], [-2, -14.8], [2, -14.8], [6.6, -18.4], [9.4, -25], [9.8, -33, 0.9]]);
	pieza(x, c, oro, (k) => {
		k.fillStyle = 'rgba(255,255,236,.7)';
		k.fill(ruta([[-6.8, -32], [-4.8, -32], [-4.6, -24], [-3.4, -18.4], [-5.8, -21.6]]));
		k.fillStyle = 'rgba(110,54,8,.4)';
		k.fill(franja(-11, 11, -30.4, 0.7, 1));
		k.fill(franja(-11, 11, -20.4, 0.7, 1));
		const es = poli(Array.from({length: 10}, (_, i): [number, number] => {
			const a = -Math.PI / 2 + (i * Math.PI) / 5;
			const r = i % 2 ? 1.6 : 3.7;
			return [1 + Math.cos(a) * r, -24.2 + Math.sin(a) * r];
		}));
		k.save();
		k.translate(0.35, 0.45);
		k.fillStyle = 'rgba(110,54,8,.6)';
		k.fill(es);
		k.restore();
		k.fillStyle = '#fff1b0';
		k.fill(es);
	});
	x.fillStyle = '#8a4e0c';
	x.fill(elipse(0, -33, 9.8, 2.4));
	x.fillStyle = lineal(x, -9, 0, 9, 0, [0, '#ffe9a0'], [0.5, '#c9831e'], [1, '#ffdf80']);
	x.fill(elipse(0, -32.4, 8.4, 1.7));
	x.lineWidth = 0.7;
	x.strokeStyle = '#fff0b0';
	x.stroke(elipse(0, -33, 9.8, 2.4));
}

/** el paquete: periódico arrugado, amarrado con pita, roto de arriba y con la copa asomada */
export function paquete(x: X) {
	// copa adentro, un poquito ladeada
	x.save();
	x.translate(1.2, -9);
	x.rotate(0.12);
	x.scale(1.12, 1.16);
	copa(x);
	x.restore();
	const pa = ruta([[-13.6, -27, 0.9], [-10.4, -31.4, 1], [-7.2, -25.4, 1], [-3.4, -29, 1], [0.6, -23.8, 1], [5, -27.6, 1], [8.2, -23.6, 1], [12.4, -29.6, 1], [15.6, -24.4, 0.9], [16.4, -14], [17.6, -4.4], [13.6, -0.2, 0.7], [2, 0.6], [-12.6, 0, 0.7], [-16.6, -5], [-14.4, -15]]);
	pieza(x, pa, '#d8cfb8', (c) => {
		// arrugas del papel
		c.fillStyle = 'rgba(58,48,92,.34)';
		c.fill(poli([[-15, -24], [-9, -18], [-12, -8], [-18, -4]]));
		c.fill(poli([[-7, -26], [-3, -17], [0.6, -24]]));
		c.fill(poli([[16, -26], [10, -17], [13, -7], [18, -2], [20, -20]]));
		c.fill(poli([[-12, 1], [-4, -4.4], [6, -2.6], [13, 1]]));
		c.fillStyle = 'rgba(255,250,226,.5)';
		c.fill(poli([[-9, -18], [-5.4, -20], [-8, -9], [-12, -8]]));
		c.fill(poli([[5, -26], [10, -17], [6, -14]]));
		// renglones y titular
		c.save();
		c.rotate(-0.05);
		c.fillStyle = 'rgba(46,42,52,.62)';
		const r = [0.9, 0.7, 0.95, 0.5, 0.85, 0.92, 0.6];
		for (let k = 0; k < 7; k++) {
			c.fillRect(-14, -11.4 + k * 1.75, 11 * r[k], 0.62);
			c.fillRect(-1.4, -11.4 + k * 1.75, 13 * r[(k + 3) % 7], 0.62);
		}
		c.font = "400 5.7px 'League Gothic', sans-serif";
		c.textAlign = 'center';
		c.fillStyle = 'rgba(28,24,34,.9)';
		c.fillText('¿DÓNDE ESTÁ?', -1.3, -14.4);
		c.fillRect(-14, -12.9, 29, 0.42);
		c.restore();
		sombreado(c, pa, -3, -2, 'rgba(58,48,92,.34)');
		// orilla rota
		c.strokeStyle = 'rgba(255,252,238,.95)';
		c.lineWidth = 1.1;
		c.stroke(pa);
	});
	// pita
	x.fillStyle = '#8a5b34';
	x.fill(trazo([[-15.6, -10], [-4, -7.4], [8, -7.6], [17.2, -10.6]], 1.05, 0.9, 0.9));
	x.fill(trazo([[11.4, -28], [9.8, -15], [10.6, -5], [10, 0.2]], 1.05, 0.9, 0.9));
	x.fillStyle = '#c08a55';
	x.fill(trazo([[-15.4, -10.4], [-4, -7.8], [8, -8], [17, -11]], 0.4, 0.9, 0.9));
	x.strokeStyle = '#8a5b34';
	x.lineWidth = 0.95;
	for (const l of [-1, 1]) {
		x.beginPath();
		x.moveTo(10, -8);
		x.bezierCurveTo(10 + l * 4.4, -13, 10 + l * 7.4, -8.4, 10 + l * 1, -7.8);
		x.stroke();
		x.beginPath();
		x.moveTo(10, -7.8);
		x.quadraticCurveTo(10 + l * 2.2, -4.6, 10 + l * 4, -3);
		x.stroke();
	}
	x.fillStyle = '#7a4e2c';
	x.fill(elipse(10, -7.9, 1.1, 0.95));
}
void con;
