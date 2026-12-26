import {apoya, codo, codoNatural, con, elipse, franja, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, tubo, type X} from './pincel';
import {pestana} from './cara';
import {type Forma, mano} from './manos';

/* Inspector Niebla en versión película: gabardina larga azul, sombrero con cinta vino, monóculo y el mismo bigotón.
   Va de tres cuartos, viendo hacia la derecha. */

export type PoseNiebla = {
	cabeza?: number;
	tronco?: number;
	/** muñeca de la linterna y hacia dónde apunta (radianes, 0 es a la derecha) */
	linterna?: [number, number];
	apunta?: number;
	/** ceja levantada, de 0 a 1 */
	ceja?: number;
	/** ojos: 0 cerrados, 1 abiertos */
	ojos?: number;
	/** cómo se mueve la gabardina con el viento */
	viento?: number;
	kCabeza?: number;
	/** hacia dónde ve, de -1 a 1 (0 es a la cámara) */
	mira?: [number, number];
	/** qué tan abierta está la boca, 0 a 1: sale de la voz */
	abre?: number;
	/** la linterna apunta a la cámara */
	lente?: boolean;
	/** sin linterna en la mano */
	sinLinterna?: boolean;
	/** caminando hacia la cámara: en qué va el paso (una vuelta = dos pasos) */
	camina?: number;
	/** la otra mano, fuera de la bolsa */
	manoI?: [number, number];
	formaI?: Forma;
	giroI?: number;
};

const AZUL = '#33507c';
const VINO = '#a33350';
const COBRE = '#b9572c';
const PIEL = '#eeb68a';
const MOSTAZA = '#e0a43a';
const SOMBRA = 'rgba(14,16,52,.56)';
const SOMBRA_PIEL = 'rgba(140,56,74,.44)';

/** punta de la linterna, para saber de dónde sale la luz */
export const PUNTA = 22;

function linterna(x: X) {
	// apunta hacia +x; la mano la agarra en (0,0)
	const cu = ruta([[-9, -2.6, 0.6], [9, -2.9, 0.8], [9, 2.9, 0.8], [-9, 2.6, 0.6]]);
	pieza(x, cu, lineal(x, 0, -3, 0, 3, [0, '#a7afbf'], [0.35, '#5a6375'], [1, '#1d2230']), (c) => {
		c.fillStyle = 'rgba(10,12,24,.6)';
		for (let k = -7; k < 8; k += 2) c.fillRect(k, -3, 0.7, 6);
	});
	const ca = ruta([[8.6, -3, 0.9], [13, -5, 0.6], [20.6, -5.8, 0.8], [20.6, 5.8, 0.8], [13, 5, 0.6], [8.6, 3, 0.9]]);
	pieza(x, ca, lineal(x, 0, -6, 0, 6, [0, '#c9d0dc'], [0.3, '#7c879b'], [1, '#232938']), (c) => {
		c.fillStyle = 'rgba(10,12,24,.5)';
		c.fillRect(12.6, -6, 0.9, 12);
		c.fillRect(17.6, -6, 0.8, 12);
	});
	x.fillStyle = '#fff6d6';
	x.fill(elipse(20.8, 0, 1.5, 5.4));
}

function zapato(x: X, px: number, py: number) {
	x.save();
	x.translate(px, py);
	const a = ruta([[-6, -8, 0.5], [-7, -3], [-6.6, -0.6, 0.8], [15, -0.6, 0.7], [16, -3], [12, -5.6], [5.4, -7], [3.6, -10, 0.5]]);
	pieza(x, a, '#2a2233', (c) => {
		c.fillStyle = 'rgba(200,214,240,.5)';
		c.fill(trazo([[4, -6], [9, -5.4], [13, -3.9]], 0.9));
		sombreado(c, a, 1.6, -1.6, 'rgba(8,8,24,.6)');
	});
	x.fillStyle = '#120d18';
	x.fill(ruta([[-7, -1.2, 1], [16, -1.2, 1], [15.4, 0.4, 0.8], [-6.6, 0.4, 0.8]]));
	x.restore();
}

function cabeza(x: X, q: PoseNiebla) {
	// (0,0) es la barbilla; la cara ve hacia la derecha
	const ab = q.ojos ?? 1;
	const ce = q.ceja ?? 1;
	const [mx, my] = q.mira ?? [0.42, 0];
	const hab = q.abre ?? 0;
	const ja = 2.6 * hab; // la quijada baja cuando habla
	// nuca y pelo
	const pelo = ruta([[-12.6, -30], [-14.8, -20], [-13.6, -9.4], [-9.4, -6], [-5, -9], [-3, -22], [-4, -33]]);
	pieza(x, pelo, COBRE, (c) => {
		sombreado(c, pelo, 4, 0, 'rgba(60,16,40,.5)');
		c.fillStyle = 'rgba(70,24,30,.5)';
		for (const k of [0, 1, 2]) c.fill(trazo([[-12 + k * 2.6, -29], [-13.4 + k * 2.6, -19], [-11 + k * 2.2, -8.6]], 0.7));
	});
	const cara = ruta([[-8, -33, 1], [-8.4, -18], [-7.2, -8 + ja * 0.2], [-2.4, -1 + ja], [4, 1 + ja], [9.6, -1.4 + ja], [12.4, -8 + ja * 0.2], [13, -17], [12.6, -25], [12.6, -33, 1]]);
	pieza(x, cara, lineal(x, -9, 0, 14, 0, [0, '#cf8f6c'], [0.45, PIEL], [1, '#fad0a2']), (c) => {
		sombreado(c, cara, 4.2, 0.4, SOMBRA_PIEL);
		// sombra del ala
		c.fillStyle = 'rgba(66,28,72,.5)';
		c.fill(ruta([[-12, -40, 1], [16, -40, 1], [15, -23.6, 1], [4, -21.4], [-11, -24, 1]]));
	});
	// oreja y patilla
	const or = elipse(-7.4, -17.4, 3, 4.7, -0.12);
	pieza(x, or, '#dda07a', (c) => {
		c.fillStyle = 'rgba(120,44,56,.5)';
		c.fill(elipse(-7, -17.4, 1.4, 2.7, -0.12));
	});
	const pa = ruta([[-9.6, -30, 1], [-4.6, -30, 1], [-3.8, -22], [-3.2, -12], [-5.8, -8.6], [-7.2, -13.4], [-5.8, -22]]);
	pieza(x, pa, COBRE, (c) => {
		c.fillStyle = 'rgba(70,24,30,.5)';
		c.fill(trazo([[-6.4, -27], [-4.8, -19], [-5.4, -11]], 0.7));
	});
	// ojo izquierdo (el de la ceja levantada) y ojo del monóculo
	const ojo = (ox: number, oy: number, rx: number, ry: number) => {
		const e = elipse(ox, oy, rx, ry * ab + 0.2);
		pieza(x, e, '#fff8ea', (c) => {
			c.fillStyle = 'rgba(70,40,90,.35)';
			c.fillRect(ox - 6, oy - 6, 12, 4);
			c.fillStyle = '#17101a';
			c.fill(elipse(ox + rx * mx, oy + 0.4 + my, 1.55, 1.9));
			c.fillStyle = '#fff';
			c.fill(elipse(ox + rx * mx + 0.5, oy - 0.4 + my, 0.5, 0.6));
		});
		x.fillStyle = '#43201c';
		x.fill(pestana(ox, oy, rx, ry * ab + 0.2, 0.95));
		x.fillStyle = 'rgba(120,44,56,.5)';
		x.fill(trazo([[ox - rx, oy + ry + 0.6], [ox, oy + ry + 1.3], [ox + rx, oy + ry + 0.4]], 0.6));
	};
	ojo(0.4, -20.2, 3.2, 3.4);
	ojo(9.4, -20.8, 2.6, 3.2);
	// monóculo con brillo y cadenita
	x.save();
	x.lineWidth = 1.25;
	x.strokeStyle = MOSTAZA;
	x.stroke(elipse(0.2, -19.9, 5.1, 5.4));
	x.lineWidth = 0.55;
	x.strokeStyle = '#fff1bf';
	x.beginPath();
	x.ellipse(0.2, -19.9, 5.5, 5.8, 0, -1.2, 0.5);
	x.stroke();
	x.clip(elipse(0.2, -19.9, 4.5, 4.8));
	x.fillStyle = 'rgba(255,248,222,.55)';
	x.fill(poli([[-1, -13], [4.4, -25], [6.2, -25], [0.8, -12]]));
	x.fill(poli([[2.4, -14], [6.4, -22], [6.9, -21], [3.4, -13.6]]));
	x.restore();
	x.strokeStyle = '#d99b35';
	x.lineWidth = 0.42;
	x.beginPath();
	x.moveTo(-3.6, -16.4);
	x.bezierCurveTo(-7.4, -8, -6.4, 4, -3, 14);
	x.stroke();
	// cejas
	x.fillStyle = '#8c3a1d';
	x.fill(ruta([[-5.4, -26.2, 0.8], [-0.6, -27.2], [4.6, -24.6, 0.8], [4.4, -22.4, 0.8], [-0.6, -25], [-5, -24.2, 0.8]]));
	x.fill(ruta([[6, -25 - ce * 1.4, 0.8], [9.6, -27.4 - ce * 2], [13.8, -25.6 - ce * 1.6, 0.8], [13.4, -23.8 - ce * 1.4, 0.8], [9.6, -25 - ce * 1.8], [6.4, -22.8 - ce * 1.2, 0.8]]));
	// nariz grande
	const nz = ruta([[4.2, -22], [6.6, -19.6], [10.6, -14.2], [12.4, -11.6], [11.2, -9], [7.2, -8.6], [3.8, -9.6], [2.8, -12], [3.6, -17]]);
	x.fillStyle = 'rgba(120,40,54,.4)';
	x.fill(ruta([[2, -12], [12, -12], [12, -7.2], [3, -7.6]]));
	pieza(x, nz, lineal(x, 2, 0, 13, 0, [0, '#d8936c'], [0.45, '#f0b588'], [1, '#ffd9ac']), (c) => {
		c.fillStyle = 'rgba(226,96,84,.34)';
		c.fill(elipse(8.6, -10.6, 4.6, 2.7));
		c.fillStyle = 'rgba(255,248,226,.75)';
		c.fill(elipse(9.2, -13.2, 0.9, 1.3, 0.6));
	});
	// boca apretada debajo del bigote
	x.fillStyle = '#7a3036';
	if (hab < 0.07) x.fill(trazo([[1.4, -3.6], [5, -3], [8.4, -4]], 0.9));
	else {
		const h = 1.6 + 4.6 * hab;
		const bo = ruta([[0.6, -5, 0.4], [9, -5.2, 0.4], [8.6, -4.4 + h * 0.6], [5, -4.4 + h], [1.4, -4.4 + h * 0.6]]);
		pieza(x, bo, '#3a1220', (c) => {
			c.fillStyle = '#d2606a';
			c.fill(elipse(5, -4 + h, 3, h * 0.36));
		});
	}
	x.save();
	x.translate(0, -0.9 * hab);
	// bigotón: dos mitades con puntas para arriba
	const bi = ruta([[6.6, -9.6], [2, -10], [-3.4, -7.6], [-8.4, -7], [-12.8, -9.6], [-13.4, -13.4, 0.7], [-15.8, -9.4], [-13.4, -4.2], [-7.6, -2.2], [-1.4, -3], [3.6, -4.4], [6.8, -6]]);
	const bd = ruta([[6.2, -9.6], [10, -10], [14, -8], [17.4, -8], [20.4, -10.6], [20.6, -14, 0.7], [23, -10.4], [21.4, -5.2], [17, -2.8], [12.4, -3.4], [8.6, -4.6], [6.2, -6]]);
	for (const b of [bi, bd]) {
		apoya(x, b, 0.35, 6, 0, 3);
		pieza(x, b, lineal(x, -15, 0, 22, 0, [0, '#8d3f22'], [0.5, COBRE], [1, '#e2824a']), (c) => {
			sombreado(c, b, 0.6, -1.8, 'rgba(80,20,40,.5)');
			c.fillStyle = 'rgba(96,32,24,.55)';
			if (b === bi) {
				c.fill(trazo([[5, -8.2], [-1, -7], [-7, -5.4], [-12, -6.6]], 0.6));
				c.fill(trazo([[4, -6.4], [-2, -5], [-8, -3.8]], 0.5));
			} else {
				c.fill(trazo([[8, -8.2], [12, -7], [17, -6], [21, -8.4]], 0.6));
				c.fill(trazo([[8.6, -6.4], [13, -5], [17.6, -4.4]], 0.5));
			}
			c.fillStyle = 'rgba(255,214,160,.4)';
			if (b === bi) c.fill(trazo([[3, -9.2], [-3, -7.2], [-8.4, -6.4]], 0.7));
			else c.fill(trazo([[8.6, -9.4], [13.6, -7.6], [17.6, -7.4]], 0.8));
		});
	}
	x.restore();
	// sombrero: copa hundida, cinta vino y ala que baja por delante
	const copa = ruta([[-12, -31, 1], [-12.6, -39], [-10.6, -46.4], [-5, -49.4], [1.4, -47.4], [7.6, -49], [12.4, -45.4], [14, -38], [14, -30.6, 1]]);
	pieza(x, copa, mezcla(AZUL, '#1c2746', 0.35), (c) => {
		sombreado(c, copa, 5.6, 0, SOMBRA);
		c.fillStyle = 'rgba(8,10,34,.45)';
		c.fill(ruta([[-6, -49.6], [1.4, -47.6], [8, -49.4], [5.4, -43], [2, -40.6], [-2, -43]]));
		c.fillStyle = VINO;
		c.fill(franja(-15, 16, -37.6, 6.4, 1.1));
		c.fillStyle = 'rgba(20,4,30,.42)';
		c.fill(ruta([[-15, -40, 1], [-3, -40, 1], [-4, -28, 1], [-15, -28, 1]]));
		c.fillStyle = 'rgba(255,190,190,.25)';
		c.fill(franja(2, 16, -37.4, 1.1, 0.3));
	});
	// lupita dorada en la cinta
	x.strokeStyle = MOSTAZA;
	x.lineWidth = 0.95;
	x.stroke(elipse(-3.4, -33.8, 2, 2));
	x.lineWidth = 1.2;
	x.beginPath();
	x.moveTo(-2, -32.3);
	x.lineTo(0.3, -29.9);
	x.stroke();
	const ala = ruta([[-21.4, -29.4, 0.4], [-14, -32.4], [0, -31.4], [13, -31.8], [22.4, -27, 0.5], [21, -24.4, 0.6], [12, -26.6], [2, -25.4], [-9, -26], [-19, -25.2, 0.6]]);
	apoya(x, ala, 0.5, 14, 0, 8);
	pieza(x, ala, mezcla(AZUL, '#1c2746', 0.2), (c) => {
		sombreado(c, ala, 0.4, -2.2, 'rgba(8,10,34,.6)');
		c.fillStyle = 'rgba(190,210,240,.24)';
		c.fill(trazo([[-20, -29.2], [-13, -31.6], [0, -30.6], [13, -31], [21.6, -26.8]], 0.7));
	});
}

export function niebla(x: X, q: PoseNiebla = {}) {
	const v = q.viento ?? 0;
	// pantalón y zapatos
	for (const [px, at] of [[9, true], [-7, false]] as [number, boolean][]) {
		const sube = q.camina === undefined ? 0 : Math.max(0, Math.sin((q.camina + (at ? 0.5 : 0)) * Math.PI * 2)) * 13;
		const a = tubo([px * 0.9, -62], [px * 1.06, -34 - sube * 0.5], [px, -6 - sube], [7.6, 6.8, 6.2], 0.4);
		pieza(x, a, at ? '#26243a' : '#302d47', (c) => sombreado(c, a, 4.4, 0, 'rgba(6,8,30,.55)'));
		zapato(x, px, (at ? -1.6 : 0) - sube);
	}
	x.save();
	x.translate(0, -96);
	x.rotate(q.tronco ?? 0.04);
	x.translate(0, 96);
	// --- brazo de atrás, con la mano en la bolsa
	const hI: [number, number] = [-17.5, -144];
	const mI: [number, number] = [-15.5, -96];
	const eI = codo(hI, mI, 28, 27, 1);
	const bI = tubo(hI, eI, mI, [9, 7.6, 6.6], 0.35);
	// --- faldón de la gabardina: lo levanta el viento
	const fal = ruta([[-14.5, -110, 1], [-17, -98], [-21.5, -78], [-28 - v * 2, -52], [-37 - v * 5, -33 - v * 2, 0.8], [-27 - v * 3, -28.6], [-17, -31.4], [-8, -27.6], [2, -30, 0.7], [4, -31.4, 0.7], [13, -28.6], [22.6, -31.4, 0.8], [20.6, -56], [17, -84], [15.4, -110, 1]]);
	pieza(x, fal, lineal(x, 0, -110, 0, -28, [0, AZUL], [1, mezcla(AZUL, '#121a38', 0.4)]), (c) => {
		// forro vino que se asoma
		c.fillStyle = VINO;
		c.fill(ruta([[1, -62], [6.6, -52], [9.6, -27, 1], [-4, -26, 1], [-1.6, -44]]));
		c.fillStyle = 'rgba(30,4,36,.5)';
		c.fill(ruta([[1, -62], [3.6, -48], [3, -26, 1], [-5, -26, 1], [-1.8, -44]]));
		// dobleces largos
		c.fillStyle = 'rgba(8,10,40,.42)';
		c.fill(ruta([[-11, -106], [-15.4, -78], [-26, -46], [-34 - v * 4, -31], [-24 - v * 2, -29], [-17, -52], [-11.6, -82]]));
		c.fill(trazo([[-6, -104], [-8.4, -72], [-13, -32]], 2.4, 0.1, 0.8));
		c.fill(trazo([[11.6, -104], [13.4, -74], [16.8, -32]], 2, 0.1, 0.8));
		c.fillStyle = 'rgba(150,184,226,.2)';
		c.fill(trazo([[-3, -104], [-5, -70], [-7, -33]], 1.3));
		c.fill(trazo([[15, -102], [17.6, -70], [21, -34]], 1.6, 0.2, 0.7));
		sombreado(c, fal, 7, 0, 'rgba(10,12,44,.4)');
	});
	if (!q.manoI) pieza(x, bI, mezcla(AZUL, '#121a38', 0.2), (c) => {
		sombreado(c, bI, 5, -1, SOMBRA);
		c.fillStyle = 'rgba(8,10,40,.45)';
		c.fill(trazo([[eI[0] - 7, eI[1] - 4], [eI[0], eI[1] - 1.4], [eI[0] + 6, eI[1] - 4]], 1.3));
		c.fill(trazo([[eI[0] - 7, eI[1] + 2], [eI[0], eI[1] + 2.4], [eI[0] + 6, eI[1] - 0.4]], 1));
	});
	// --- cuello y camisa
	pieza(x, ruta([[-3, -160], [-4, -146], [12, -146], [12, -160]]), '#c98967');
	const cam = ruta([[-3, -154, 1], [15, -154, 1], [13, -134], [7.4, -118, 1], [1, -134]]);
	pieza(x, cam, '#f3ece0', (c) => {
		c.fillStyle = 'rgba(40,40,90,.35)';
		c.fillRect(-6, -156, 8.4, 50);
		// chaleco mostaza y corbata vino
		c.fillStyle = MOSTAZA;
		c.fill(ruta([[-4, -140, 1], [7.4, -128, 1], [17, -140, 1], [17, -110, 1], [-4, -110, 1]]));
		c.fillStyle = VINO;
		c.fill(ruta([[4.6, -150, 0.8], [10, -150, 0.8], [9.2, -145.6, 0.8], [11, -131], [7.4, -124, 0.8], [4, -131], [5.6, -145.6, 0.8]]));
		c.fillStyle = 'rgba(30,4,36,.45)';
		c.fill(ruta([[4.6, -150], [6.4, -150], [6.4, -126], [3.6, -131], [5.4, -145]]));
	});
	// --- pecho de la gabardina, cruzado
	const pe = ruta([[-3.6, -153, 1], [-12, -152.4], [-19.4, -148.4], [-21.6, -140], [-18.4, -126], [-15.6, -109, 1], [16.4, -109, 1], [18.6, -126], [21.4, -140], [20.4, -148.6], [15.6, -152.6, 1], [13.6, -136], [7.6, -119.4, 1], [0.4, -136]]);
	pieza(x, pe, lineal(x, -22, 0, 22, 0, [0, mezcla(AZUL, '#121a38', 0.3)], [0.55, AZUL], [1, mezcla(AZUL, '#7f9fd0', 0.2)]), (c) => {
		sombreado(c, pe, 7, 0, SOMBRA);
		c.fillStyle = 'rgba(8,10,40,.4)';
		c.fill(trazo([[7.6, -119.4], [6.8, -114], [6.6, -108]], 1.1, 1, 1));
		c.fill(trazo([[-16, -122], [-9, -116.6], [-2, -115]], 1.5));
		c.fill(trazo([[18, -124], [13, -118], [9.6, -116]], 1.3));
	});
	// solapas
	const s1 = ruta([[-3.6, -153.4, 1], [-11.4, -146, 1], [-9, -139.4, 1], [-12.4, -138, 1], [7.4, -118.4, 1], [0.6, -136]]);
	const s2 = ruta([[15.8, -153, 1], [20, -145, 1], [17.6, -139.6, 1], [20, -138, 1], [8, -118.4, 1], [13.6, -136]]);
	for (const s of [s1, s2]) {
		apoya(x, s, 0.4, 9, 0, 4);
		pieza(x, s, mezcla(AZUL, '#7f9fd0', s === s2 ? 0.26 : 0.1), (c) => sombreado(c, s, s === s2 ? 1.6 : 2.4, -1, 'rgba(8,10,44,.42)'));
	}
	// cuello levantado
	const c1 = ruta([[-3, -152, 1], [-12.6, -150, 0.6], [-15.4, -165, 0.8], [-8.6, -163.4], [-4, -157]]);
	pieza(x, c1, mezcla(AZUL, '#121a38', 0.12), (c) => sombreado(c, c1, 3.4, -0.6, SOMBRA));
	// botones y bolsa
	for (const [px, py] of [[1.2, -113.6], [12.2, -113.6], [0.4, -92], [12.4, -92], [-0.6, -76], [13, -76]]) {
		x.fillStyle = 'rgba(6,8,30,.55)';
		x.fill(elipse(px + 0.3, py + 0.6, 1.6, 1.6));
		x.fillStyle = MOSTAZA;
		x.fill(elipse(px, py, 1.45, 1.45));
		x.fillStyle = 'rgba(255,244,200,.8)';
		x.fill(elipse(px + 0.4, py - 0.45, 0.5, 0.45));
	}
	const bo = ruta([[-18.4, -97.4, 0.8], [-7.8, -101, 0.8], [-6.8, -97, 0.8], [-17.6, -93, 0.8]]);
	apoya(x, bo, 0.4, 7, 0, 3);
	pieza(x, bo, mezcla(AZUL, '#7f9fd0', 0.1), (c) => sombreado(c, bo, 0.6, -1.2, 'rgba(8,10,44,.4)'));
	// cinturón con hebilla
	const ci = franja(-16.6, 17.2, -110.6, 6, 0.8);
	apoya(x, ci, 0.45, 8, 0, 3);
	pieza(x, ci, mezcla(AZUL, '#121a38', 0.42), (c) => {
		c.fillStyle = 'rgba(160,190,230,.25)';
		c.fill(franja(-16.6, 17.2, -110.2, 0.7, 0.8));
	});
	x.strokeStyle = MOSTAZA;
	x.lineWidth = 1.2;
	x.strokeRect(3.4, -110.2, 6.6, 6.6);
	// punta del cinturón que vuela
	const pu = ruta([[-1, -108, 0.8], [-9, -103 - v], [-15 - v * 2, -94 - v * 2, 0.8], [-11.6 - v * 2, -92 - v * 2, 0.8], [-6, -100], [0.6, -103.4, 0.8]]);
	apoya(x, pu, 0.4, 7, 0, 3);
	pieza(x, pu, mezcla(AZUL, '#121a38', 0.35), (c) => sombreado(c, pu, 0.8, -1.2, 'rgba(8,10,44,.4)'));
	// --- cabeza
	x.save();
	x.translate(4, -153);
	x.rotate(q.cabeza ?? 0);
	const k = q.kCabeza ?? 0.98;
	x.scale(k, k);
	cabeza(x, q);
	x.restore();
	// punta de adelante del cuello, por encima de la barbilla
	const c2 = ruta([[14.4, -150, 1], [21.6, -147.6, 0.7], [25.4, -157.4, 0.8], [20, -156], [14, -152]]);
	pieza(x, c2, mezcla(AZUL, '#7f9fd0', 0.24), (c) => sombreado(c, c2, 2, -0.6, 'rgba(8,10,44,.4)'));
	// --- brazo de adelante con la linterna
	const hD: [number, number] = [18.4, -140];
	const mD = q.linterna ?? [44, -136];
	const eD = codo(hD, mD, 28, 26, 1);
	const bD = tubo(hD, eD, mD, [8, 7.4, 6.4], 0.38);
	apoya(x, bD, 0.5, 18, -2, 8);
	pieza(x, bD, lineal(x, hD[0], 0, mD[0], 0, [0, AZUL], [1, mezcla(AZUL, '#7f9fd0', 0.08)]), (c) => {
		sombreado(c, bD, 1.4, -4.6, SOMBRA);
		c.fillStyle = 'rgba(8,10,40,.42)';
		c.fill(trazo([[eD[0] - 6.6, eD[1] - 4], [eD[0] - 1, eD[1] - 2.4], [eD[0] + 4, eD[1] - 6]], 1.4));
		c.fill(trazo([[eD[0] - 4, eD[1] + 2], [eD[0] + 2, eD[1] + 1], [eD[0] + 6, eD[1] - 3]], 1));
		c.fillStyle = 'rgba(180,206,240,.22)';
		c.fill(trazo([[hD[0] - 2, hD[1] - 7], [hD[0] + 6, hD[1] - 3], [eD[0], eD[1] - 7]], 1.4));
	});
	const an = Math.atan2(mD[1] - eD[1], mD[0] - eD[0]);
	x.save();
	x.translate(mD[0], mD[1]);
	x.rotate(an);
	// puño de la gabardina
	const pñ = ruta([[-6, -7.2, 0.8], [1.6, -6.4, 0.8], [1.6, 6.4, 0.8], [-6, 7.2, 0.8]]);
	pieza(x, pñ, mezcla(AZUL, '#7f9fd0', 0.16), (c) => sombreado(c, pñ, 0.6, -3, SOMBRA));
	x.restore();
	x.save();
	x.translate(mD[0] + Math.cos(an) * 6, mD[1] + Math.sin(an) * 6);
	x.rotate(q.apunta ?? -0.1);
	if (!q.lente && !q.sinLinterna) linterna(x);
	x.rotate(0.12);
	x.translate(-0.4, 6.4);
	x.scale(1.12, 1.12);
	mano(x, 'agarra', '#f1ece4', 'rgba(60,50,90,.6)', [0.4, -0.9], 'rgba(60,60,120,.42)');
	x.restore();
	if (q.lente) lente(x, mD[0] + Math.cos(an) * 6 + 1.6, mD[1] + Math.sin(an) * 6 - 3.4);
	// --- la otra mano, cuando sale de la bolsa
	if (q.manoI) {
		const m = q.manoI;
		const e = codoNatural(hI, m, 28, 26, -1);
		const b = tubo(hI, e, m, [9, 7.6, 6.4], 0.4);
		apoya(x, b, 0.5, 18, 2, 8);
		pieza(x, b, AZUL, (c) => {
			sombreado(c, b, 3, -1.4, SOMBRA);
			c.fillStyle = 'rgba(8,10,40,.42)';
			c.fill(trazo([[e[0] - 6, e[1] - 3], [e[0], e[1] - 1.4], [e[0] + 6, e[1] - 4]], 1.3));
		});
		x.save();
		x.translate(m[0], m[1]);
		x.rotate(Math.atan2(m[1] - e[1], m[0] - e[0]) + Math.PI / 2 + (q.giroI ?? 0));
		x.save();
		x.scale(1.14, 1.14);
		mano(x, q.formaI ?? 'senala', '#f1ece4', 'rgba(60,50,90,.6)', [0.6, -0.6], 'rgba(60,60,120,.42)');
		x.restore();
		const p = ruta([[-7.2, -0.4, 0.8], [7.2, -0.4, 0.8], [7.6, 5.4, 0.8], [-7.6, 5.4, 0.8]]);
		pieza(x, p, mezcla(AZUL, '#7f9fd0', 0.16), (c) => sombreado(c, p, 2.4, 0, SOMBRA));
		x.restore();
	}
	x.restore();
}
/** la linterna vista de frente */
function lente(x: X, px: number, py: number) {
	x.save();
	x.translate(px, py);
	x.fillStyle = '#1d2230';
	x.fill(elipse(0, 0, 8.4, 8.4));
	x.fillStyle = lineal(x, -8, -8, 8, 8, [0, '#dfe5ee'], [0.5, '#7c879b'], [1, '#2a3042']);
	x.fill(elipse(0, 0, 7.6, 7.6));
	x.fillStyle = '#f7dc98';
	x.fill(elipse(0, 0, 6.2, 6.2));
	x.fillStyle = radial(x, 0, 0, 6, [0, '#ffffff'], [0.5, '#fffbe6'], [1, '#ffe9ae']);
	x.fill(elipse(0, 0, 5.8, 5.8));
	x.restore();
}
void radial;
void con;
