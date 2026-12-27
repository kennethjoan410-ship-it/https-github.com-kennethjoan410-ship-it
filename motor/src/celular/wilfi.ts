import {boca, ceja, pestana, type Gesto} from '../cine/cara';
import {type Forma, mano} from '../cine/manos';
import {apoya, clamp, codoNatural, con, elipse, franja, halo, lerp, lineal, mezcla, pieza, radial, ruta, sombreado, trazo, tubo, type P, type X} from '../cine/pincel';

/* Wilfi: un muchacho chiquito que vive en la señal del celular. Pelo con tres antenitas que se prenden, sudadera anaranjada y tenis grandes.
   Medidas en centímetros: x a la derecha, y hacia abajo; el (0,0) está en el piso, entre los pies. Mide 1.50 con todo y pelo. */

export type FormaW = Forma | 'ninguna' | 'palma';
export type PoseW = Gesto & {
	/** ladeo de la cabeza y del tronco (radianes) */
	cabeza?: number;
	tronco?: number;
	/** cuánto se corre la cabeza respecto al cuello */
	cuello?: [number, number];
	/** cadera, medida desde donde está cuando se para derecho */
	cadera?: [number, number];
	/** muñecas, desde el piso */
	manoI?: [number, number];
	manoD?: [number, number];
	formaI?: FormaW;
	formaD?: FormaW;
	giroI?: number;
	giroD?: number;
	/** hacia dónde dobla el codo: 'abajo' natural, 'arriba' como alas */
	codoI?: [number, number];
	codoD?: [number, number];
	/** pies: x, y, giro; rodillas si hacen falta */
	pieI?: [number, number, number];
	pieD?: [number, number, number];
	rodillaI?: [number, number];
	rodillaD?: [number, number];
	/** hombros arriba (cm) */
	encoge?: number;
	/** perspectiva: qué tan grande se ve cada parte */
	kCabeza?: number;
	kPies?: number;
	kManos?: number;
	/** suelas hacia la cámara, de 0 a 1 */
	suela?: number;
	/** tipo de boca: habla usa abre y ánimo */
	labios?: 'habla' | 'grito' | 'mueca' | 'ola' | 'beso';
	/** tamaño de la pupila: 1 normal, 0.5 susto, 1.3 ternura */
	pupila?: number;
	/** qué hay en los ojos: nada, brillo de oro o espiral de mareo */
	enOjos?: 'oro' | 'mareo';
	/** viento e inercia en el pelo y los cordones, en cm */
	pelo?: [number, number];
	cordon?: [number, number];
	sudor?: number;
	rubor?: number;
	/** antenitas: color y qué tan prendidas (0 a 1) */
	antena?: string;
	senal?: number;
	/** los brazos van detrás del cuerpo */
	atrasI?: boolean;
	atrasD?: boolean;
	/** los brazos van delante de la cara */
	frenteI?: boolean;
	frenteD?: boolean;
	t?: number;
};

const PIEL = '#f2b287';
const SPIEL = 'rgba(158,48,92,.38)';
const PELO = '#33203f';
const BRILLO = '#6d4a86';
const NARANJA = '#ff8b2e';
const NOSCURO = '#e2641c';
const SNARANJA = 'rgba(146,16,84,.42)';
const AZUL = '#4c74e6';
const SAZUL = 'rgba(38,14,110,.5)';
const BLANCO = '#f6f2ff';
const CIAN = '#49e0ff';
const LUZ: [number, number] = [-3.0, -1.4];

// ------------------------------------------------------------------ piernas
function tenis(x: X, px: number, py: number, l: 1 | -1, giro: number, k: number, suela: number) {
	x.save();
	x.translate(px, py);
	x.rotate(giro);
	x.scale(l * k, k);
	if (suela > 0.01) {
		// visto por debajo: la suela con sus ranuras
		x.save();
		x.scale(1, 1);
		const s = ruta([[-6.4, 6], [-7.6, -2], [-7.2, -11], [-3.6, -17.4], [2.8, -18.2], [7.4, -13], [7.6, -3], [6.2, 6], [0, 8.8]]);
		pieza(x, ruta([[-7.6, 6.4], [-8.8, -2], [-8.4, -11.6], [-4.2, -18.8], [3.4, -19.6], [8.6, -13.6], [8.8, -3], [7.2, 6.4], [0, 10.2]]), BLANCO, (c) => {
			c.fillStyle = 'rgba(60,30,120,.35)';
			c.fillRect(1, -22, 12, 36);
		});
		pieza(x, s, '#ff7a3a', (c) => {
			c.fillStyle = 'rgba(120,14,60,.5)';
			for (let i = 0; i < 6; i++) c.fill(trazo([[-8, -14 + i * 3.6], [-2, -15.6 + i * 3.6], [3, -13.2 + i * 3.6], [9, -14.6 + i * 3.6]], 1.05, 0.8, 0.8));
			sombreado(c, s, -2.4, -1.6, 'rgba(110,10,80,.42)');
		});
		x.restore();
		x.restore();
		return;
	}
	const cuerpo = ruta([[-7.6, -11.6, 0.5], [-9.2, -6], [-9, -2.4, 0.6], [12.6, -2.4, 0.7], [15.4, -5.4], [13, -9], [7.2, -10.6], [4.6, -14, 0.5], [-1.6, -15.2], [-6.6, -14, 0.5]]);
	pieza(x, cuerpo, BLANCO, (c) => {
		// franja y punta
		c.fillStyle = CIAN;
		c.fill(ruta([[-9.6, -8.4], [-3, -7.4], [2.6, -3.6], [2.2, -1.6], [-9.6, -1.6]]));
		c.fillStyle = 'rgba(80,50,140,.14)';
		c.fill(ruta([[9.4, -10.4], [16, -7], [16, -1], [9, -1], [8.2, -5.6]]));
		sombreado(c, cuerpo, -2.0 * l, -2.2, 'rgba(58,28,120,.42)');
	});
	// cordones
	x.fillStyle = NARANJA;
	for (const [a, b] of [[0.2, -13.2], [2.6, -11.9], [4.9, -10.6]]) x.fill(trazo([[a - 1.7, b - 0.5], [a + 0.4, b - 1.3], [a + 2.3, b + 0.1]], 1.05, 0.7, 0.7));
	const s = ruta([[-10.2, -3.4, 0.7], [15.8, -3.4, 0.7], [16.4, -1.2], [15, 0.4, 0.7], [-9.6, 0.4, 0.7], [-10.6, -1.4]]);
	pieza(x, s, NARANJA, (c) => {
		c.fillStyle = 'rgba(130,16,70,.4)';
		c.fillRect(-12, -1.2, 30, 3);
		c.fillStyle = 'rgba(255,230,190,.55)';
		c.fillRect(-10, -3.3, 26, 0.7);
	});
	x.restore();
}
function pierna(x: X, a: [number, number], r: [number, number], t: [number, number], k: number, atras: boolean) {
	// pantorrilla
	const p = tubo(a, r, t, [6.6 * k, 4.9 * k, 3.9 * k], 0.5);
	pieza(x, p, atras ? mezcla(PIEL, '#8a4a6a', 0.22) : PIEL, (c) => sombreado(c, p, LUZ[0] * 0.8, 0, SPIEL));
	// calceta
	const [dx, dy] = [t[0] - r[0], t[1] - r[1]];
	const l = Math.hypot(dx, dy) || 1;
	const [ux, uy] = [dx / l, dy / l];
	const en = (s: number, w: number): [number, number] => [t[0] - ux * s * k - uy * w * k, t[1] - uy * s * k + ux * w * k];
	const c0 = ruta([[...en(6.4, 4.7), 0.6], [...en(6.9, 0)], [...en(6.4, -4.7), 0.6], [...en(-2, -4.5), 0.6], [...en(-2, 4.5), 0.6]]);
	pieza(x, c0, '#ffffff', (c) => {
		c.fillStyle = '#ff4f6d';
		c.fill(ruta([[...en(5.2, 6), 1], [...en(5.2, -6), 1], [...en(3.8, -6), 1], [...en(3.8, 6), 1]]));
		c.fill(ruta([[...en(2.6, 6), 1], [...en(2.6, -6), 1], [...en(1.2, -6), 1], [...en(1.2, 6), 1]]));
		sombreado(c, c0, LUZ[0] * 0.7, 0, 'rgba(70,40,130,.36)');
	});
}
function piernaCorta(x: X, a: [number, number], r: [number, number], k: number, atras: boolean) {
	// el short tapa el muslo hasta la rodilla
	const m: [number, number] = [lerp(a[0], r[0], 0.86), lerp(a[1], r[1], 0.86)];
	const h: [number, number] = [lerp(a[0], r[0], 0.45), lerp(a[1], r[1], 0.45)];
	const s = tubo(a, h, m, [9.4 * k, 9.1 * k, 8.5 * k], 0.4);
	pieza(x, s, atras ? mezcla(AZUL, '#1c1a5c', 0.32) : AZUL, (c) => {
		sombreado(c, s, LUZ[0] * 1.1, LUZ[1] * 0.4, SAZUL);
	});
	// dobladillo
	const [dx, dy] = [r[0] - a[0], r[1] - a[1]];
	const l = Math.hypot(dx, dy) || 1;
	const [ux, uy] = [dx / l, dy / l];
	const en = (q: number, w: number): [number, number] => [m[0] + ux * q * k - uy * w * k, m[1] + uy * q * k + ux * w * k];
	const d = ruta([[...en(3.2, 9), 0.7], [...en(3.9, 0)], [...en(3.2, -9), 0.7], [...en(6.6, -9.2), 0.7], [...en(7.3, 0)], [...en(6.6, 9.2), 0.7]]);
	pieza(x, d, mezcla(AZUL, '#cfe0ff', 0.42), (c) => sombreado(c, d, LUZ[0], 0, SAZUL));
}

// ------------------------------------------------------------------ brazos
/** una pastilla de a hasta b */
function capsula(a: [number, number], b: [number, number], r: number) {
	const p = new Path2D();
	const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
	p.arc(a[0], a[1], r, g + Math.PI / 2, g - Math.PI / 2);
	p.arc(b[0], b[1], r, g - Math.PI / 2, g + Math.PI / 2);
	p.closePath();
	return p;
}
/** soloAnte: nada más del codo a la mano, para que pase por delante de la cara sin que el hombro la tape */
function brazo(x: X, h: [number, number], w: [number, number], lado: 1 | -1, f: FormaW, giro: number, km: number, codo?: [number, number], soloAnte = false) {
	let [L1, L2] = [20.5, 19.5];
	const d = Math.hypot(w[0] - h[0], w[1] - h[1]);
	const est = Math.max(1, d / ((L1 + L2) * 0.985));
	L1 *= est;
	L2 *= est;
	const g = 1 / Math.sqrt(est);
	const e = codo ?? codoNatural(h, w, L1, L2, lado);
	const a = tubo(h, e, w, [7.6 * g, 6.6 * g, 5.6 * g * (0.6 + 0.4 * km)], 0.45);
	x.save();
	if (soloAnte) x.clip(capsula(e, w, 9.6 * g));
	apoya(x, a, 0.4, 18, 3, 6, '#3a0838');
	pieza(x, a, NARANJA, (c) => {
		sombreado(c, a, LUZ[0] * 0.9, LUZ[1], SNARANJA);
		// arrugas del codo
		c.fillStyle = 'rgba(146,16,84,.34)';
		const n: [number, number] = [(h[0] + w[0]) / 2 - e[0], (h[1] + w[1]) / 2 - e[1]];
		const l = Math.hypot(n[0], n[1]) || 1;
		const [nx, ny] = [n[0] / l, n[1] / l];
		for (const q of [-0.5, 0.15, 0.8]) c.fill(trazo([[e[0] + nx * 5.6 - ny * q * 4, e[1] + ny * 5.6 + nx * q * 4], [e[0] - nx * 0.6 - ny * q * 7, e[1] - ny * 0.6 + nx * q * 7]], 1.1, 0.9, 0.1));
	});
	x.restore();
	const r = Math.atan2(w[1] - e[1], w[0] - e[0]) + Math.PI / 2;
	x.save();
	x.translate(w[0], w[1]);
	x.rotate(r);
	x.scale(km, km);
	if (f !== 'ninguna') {
		x.save();
		x.rotate(giro);
		x.scale(lado === 1 ? -1 : 1, 1);
		x.scale(1.24, 1.2);
		mano(x, f === 'palma' ? 'abierta' : f, PIEL, 'rgba(150,50,80,.5)', [lado === 1 ? 0.9 : -0.9, -0.4], 'rgba(158,48,92,.42)');
		if (f === 'palma') {
			// la piel se aplasta contra el vidrio
			x.fillStyle = 'rgba(255,226,206,.62)';
			x.fill(elipse(-2.5, -5.6, 2.1, 2.6, 0.2));
			x.fill(elipse(2.4, -3.8, 1.9, 2.4, -0.3));
			for (const [q, w2] of [[-7.6, -11.4], [-3.1, -14.9], [1.9, -15.6], [6.4, -13.2]]) x.fill(elipse(q, w2, 1.0, 1.35, q * 0.05));
		}
		x.restore();
	}
	// puño de la manga
	const p = ruta([[-6.3, -1.4, 0.6], [0, -2.2], [6.3, -1.4, 0.6], [6.5, 3.6, 0.6], [0, 4.6], [-6.5, 3.6, 0.6]]);
	pieza(x, p, NOSCURO, (c) => {
		c.fillStyle = 'rgba(120,10,70,.4)';
		for (let q = -5.4; q < 6; q += 1.8) c.fillRect(q - 0.25, -3, 0.5, 9);
		sombreado(c, p, -2.2, 0, SNARANJA);
	});
	x.restore();
}
/** los cuatro dedos que se agarran de una orilla, vistos por fuera. (0,0): la orilla de arriba, en medio de la mano.
    suelta: cuánto se levantó cada dedo, de 0 agarrado a 1 suelto; el primero es el índice */
export function dedos(x: X, lado: 1 | -1, suelta: [number, number, number, number], aprieta = 0, k = 1) {
	x.save();
	x.scale(lado * k, k);
	const L = [6.6, 7.4, 7.0, 5.9];
	for (let i = 3; i >= 0; i--) {
		const s = clamp(suelta[i]);
		const cx = -5.0 + i * 3.42;
		const l = lerp(L[i] + aprieta * 0.6, 4.4, s);
		x.save();
		x.translate(cx, -1.4 - s * 3.2);
		x.rotate((i - 1.5) * -0.045 + s * 0.5);
		const w = 1.72;
		const a = ruta([[-w, -1.2, 0.3], [-w * 1.04, l * 0.5], [-w * 0.92, l * 0.86], [0, l + 0.9], [w * 0.92, l * 0.86], [w * 1.04, l * 0.5], [w, -1.2, 0.3], [0, -2.4]]);
		x.fillStyle = 'rgba(30,8,50,.34)';
		x.fill(new Path2D(a), 'nonzero');
		pieza(x, a, lineal(x, -w, 0, w, 0, [0, '#ffc79c'], [0.5, PIEL], [1, '#d98a72']), (c) => {
			c.fillStyle = SPIEL;
			c.fill(trazo([[-w, 2.0], [0, 2.6], [w, 2.0]], 0.42, 0.3, 0.3));
			c.fillStyle = `rgba(255,236,222,${0.32 + aprieta * 0.4})`;
			c.fill(elipse(0, l * 0.46, w * 0.8, 1.3));
			// uña
			const u = ruta([[-1.05, l - 2.5], [0, l - 3.1], [1.05, l - 2.5], [1.0, l - 0.5], [0, l + 0.15], [-1.0, l - 0.5]]);
			pieza(c, u, mezcla('#ffdccb', '#ffffff', aprieta * 0.5), (d) => {
				d.fillStyle = 'rgba(255,255,255,.75)';
				d.fill(elipse(-0.4, l - 2, 0.34, 0.7));
			});
		});
		x.restore();
	}
	x.restore();
}

// ------------------------------------------------------------------ cabeza (barbilla en 0,0)
function ojoW(x: X, l: 1 | -1, q: PoseW, g: number) {
	const [mx, my] = q.mira ?? [0, 0];
	const ab = clamp(q.ojos ?? 1, 0.03, 1.35);
	const cx = l * 8.9 + g * 1.05;
	const cy = -19.6;
	const rx = 6.5 * (l * mx > 0 ? 1 - 0.12 * Math.abs(mx) : 1) * (ab > 1 ? 1 + (ab - 1) * 0.3 : 1);
	const ry = 7.9 * ab;
	const e = elipse(cx, cy, rx, ry, l * 0.05);
	pieza(x, e, '#ffffff', (c) => {
		c.fillStyle = 'rgba(96,60,170,.26)';
		c.fill(ruta([[cx - 9, cy - ry - 2, 1], [cx + 9, cy - ry - 2, 1], [cx + 9, cy - ry * 0.32, 0.4], [cx, cy - ry * 0.6], [cx - 9, cy - ry * 0.32, 0.4]]));
		const px = cx + mx * 2.5;
		const py = cy + 0.3 + my * 3.2;
		const kp = q.pupila ?? 1;
		if (q.enOjos === 'mareo') {
			const ps: P[] = [];
			for (let i = 0; i < 34; i++) {
				const a = i * 0.52 + (q.t ?? 0) * 9 * l;
				ps.push([cx + Math.cos(a) * i * 0.17, cy + Math.sin(a) * i * 0.19]);
			}
			c.fillStyle = '#3a2350';
			c.fill(trazo(ps, 1.15, 0.6, 0.6));
			return;
		}
		if (q.enOjos === 'oro') {
			c.fillStyle = '#ffd23f';
			c.fill(elipse(px, py, 5.2, 5.8));
			c.fillStyle = '#b86a10';
			c.font = "700 9.4px 'League Gothic'";
			c.textAlign = 'center';
			c.textBaseline = 'middle';
			c.fillText('$', px, py + 0.6);
			c.fillStyle = 'rgba(255,255,255,.9)';
			c.fill(elipse(px - 2.4, py - 2.8, 1.2, 1.5, 0.4));
			return;
		}
		const ir = 3.95 * lerp(kp, 1, 0.55);
		c.fillStyle = '#4a2416';
		c.fill(elipse(px, py, ir * 1.06, ir * 1.17));
		c.fillStyle = radial(c, px, py + ir * 0.5, ir * 1.25, [0, '#f0a04a'], [0.6, '#a85a26'], [1, '#6a3218']);
		c.fill(elipse(px, py, ir * 0.92, ir * 1.02));
		c.fillStyle = '#150a18';
		c.fill(elipse(px, py, 2.05 * kp, 2.35 * kp));
		c.fillStyle = '#ffffff';
		c.fill(elipse(px - ir * 0.36, py - ir * 0.42, 1.3, 1.5));
		c.fillStyle = 'rgba(120,235,255,.9)';
		c.fill(elipse(px + ir * 0.4, py + ir * 0.46, 0.72, 0.84));
	});
	x.fillStyle = '#2a1430';
	x.fill(pestana(cx, cy, rx, ry, 1.25, 0, l * 0.05));
	if (ab > 0.3) {
		// pestañitas de la orilla
		x.fill(trazo([[cx + l * rx * 0.88, cy - ry * 0.46], [cx + l * (rx + 1.1), cy - ry * 0.6]], 0.8, 0.9, 0.1));
		x.fillStyle = 'rgba(150,50,90,.34)';
		x.fill(trazo([[cx - rx * 0.76, cy + ry + 0.5], [cx, cy + ry + 1.2], [cx + rx * 0.76, cy + ry + 0.5]], 0.6));
	}
}
function labios(x: X, g: number, q: PoseW) {
	const cy = -6.6;
	const a = clamp(q.abre ?? 0);
	if (q.labios === 'grito') {
		// boca redonda de grito: los dientes quedan adentro, nunca hasta las esquinas
		const h = 3.4 + 12 * a;
		const w = 5.6 + 2.7 * a;
		const y0 = cy - 2.2 - a * 2.2;
		const b = ruta([[g - w * 0.62, y0 + 0.25, 0.4], [g, y0 - 0.45], [g + w * 0.62, y0 + 0.25, 0.4], [g + w * 1.0, y0 + h * 0.36], [g + w * 0.84, y0 + h * 0.84], [g, y0 + h * 1.05], [g - w * 0.84, y0 + h * 0.84], [g - w * 1.0, y0 + h * 0.36]]);
		x.save();
		x.strokeStyle = 'rgba(130,40,60,.6)';
		x.lineWidth = 1.3;
		x.stroke(b);
		x.restore();
		pieza(x, b, '#3b0d24', (c) => {
			c.fillStyle = '#220518';
			c.fill(elipse(g, y0 + h * 0.46, w * 0.62, h * 0.32));
			const l = elipse(g, y0 + h * 1.04, w * 0.76, h * 0.34);
			pieza(c, l, '#ee6f86', (d) => {
				d.fillStyle = 'rgba(255,200,200,.5)';
				d.fill(elipse(g - w * 0.2, y0 + h * 0.86, w * 0.34, h * 0.07));
				d.fillStyle = 'rgba(130,20,60,.35)';
				d.fillRect(g - 0.35, y0 + h * 0.72, 0.7, h);
			});
			// campanilla
			c.fillStyle = '#c9486a';
			c.fill(elipse(g, y0 + h * 0.36, 0.95, 0.7 + h * 0.07));
			const d = Math.min(2.7, h * 0.3);
			c.fillStyle = '#ffffff';
			c.fill(ruta([[g - w * 0.66, y0 - 2, 1], [g + w * 0.66, y0 - 2, 1], [g + w * 0.6, y0 + d * 0.86, 0.6], [g, y0 + d], [g - w * 0.6, y0 + d * 0.86, 0.6]]));
			c.fillStyle = 'rgba(90,50,120,.22)';
			c.fillRect(g - 0.1, y0 - 2, 0.2, d + 2);
		});
		return;
	}
	if (q.labios === 'mueca') {
		const b = ruta([[g - 8.4, cy - 2.6, 0.3], [g - 4, cy - 1.9], [g, cy - 1.7], [g + 4, cy - 1.9], [g + 8.4, cy - 2.6, 0.3], [g + 7.8, cy + 1.6], [g + 4, cy + 2.7], [g, cy + 2.9], [g - 4, cy + 2.7], [g - 7.8, cy + 1.6]]);
		pieza(x, b, '#ffffff', (c) => {
			c.fillStyle = 'rgba(90,40,100,.7)';
			for (const k of [-5.6, -3.4, -1.15, 1.15, 3.4, 5.6]) c.fillRect(g + k - 0.16, cy - 5, 0.32, 10);
			c.fill(trazo([[g - 8, cy + 0.1], [g, cy + 0.7], [g + 8, cy + 0.1]], 0.4, 0.8, 0.8));
			c.fillStyle = 'rgba(100,60,170,.2)';
			c.fillRect(g + 1.6, cy - 5, 12, 10);
		});
		x.save();
		x.strokeStyle = '#7a2c46';
		x.lineWidth = 0.9;
		x.stroke(b);
		x.restore();
		return;
	}
	if (q.labios === 'ola') {
		const f = (q.t ?? 0) * 16;
		x.fillStyle = '#7a2c46';
		x.fill(trazo(Array.from({length: 9}, (_, i): P => [g - 6.4 + i * 1.6, cy + Math.sin(i * 1.7 + f) * 0.95]), 1.25, 0.5, 0.5));
		return;
	}
	if (q.labios === 'beso') {
		x.fillStyle = '#c4506c';
		x.fill(elipse(g, cy, 2.2, 2.5));
		x.fillStyle = '#5a1c34';
		x.fill(elipse(g, cy, 1.1, 1.2));
		return;
	}
	boca(x, g, cy, 15, q, '#8a3148', 8.2);
}
export function cabezaW(x: X, q: PoseW) {
	const [mx] = q.mira ?? [0, 0];
	const g = mx * 2.3;
	const [vx, vy] = q.pelo ?? [0, 0];
	const sen = q.senal ?? 1;
	const col = q.antena ?? CIAN;
	// pelo de atrás
	const nuca = ruta([
		[-18, -11, 0.6], [-24.6 - vx * 0.1, -14.6 - vy * 0.1, 0.9], [-22.6, -20], [-27.4 + vx * 0.2, -25.4 + vy * 0.2, 0.9], [-23.6 + vx * 0.2, -32], [-26.6 + vx * 0.5, -40.4 + vy * 0.4, 0.9], [-18.6 + vx * 0.4, -43.6 + vy * 0.4], [-16 + vx * 0.8, -51 + vy * 0.7, 0.9], [-7 + vx * 0.5, -49 + vy * 0.5],
		[4 + vx * 0.5, -50.4 + vy * 0.5], [14.6 + vx * 0.8, -52 + vy * 0.7, 0.9], [16.6 + vx * 0.4, -44.6 + vy * 0.4], [26 + vx * 0.5, -42.6 + vy * 0.4, 0.9], [23.4 + vx * 0.2, -33], [28 + vx * 0.2, -26.6 + vy * 0.2, 0.9], [22.8, -20.6], [25 - vx * 0.1, -14 - vy * 0.1, 0.9], [18, -11, 0.6], [0, -9],
	]);
	pieza(x, nuca, PELO);
	// tres antenitas
	const T: [number, number, number, number][] = [[-8.0, -44, -20, 11.5], [0.4, -46.4, 3, 15.5], [8.8, -44.4, 22, 19.5]];
	const puntas: [number, number][] = [];
	T.forEach(([bx, by, ang, largo], i) => {
		const a = (ang * Math.PI) / 180;
		const ex = bx + Math.sin(a) * largo + vx * (0.9 + i * 0.1);
		const ey = by - Math.cos(a) * largo + vy * 0.9;
		const mx2 = bx + Math.sin(a) * largo * 0.5 + vx * 0.28 - 2.6 - i * 0.7;
		const my2 = by - Math.cos(a) * largo * 0.55 + vy * 0.3;
		const n = 12;
		const izq: P[] = [];
		const der: P[] = [];
		for (let j = 0; j <= n; j++) {
			const k = j / n;
			const w = 1 - k;
			const px = w * w * bx + 2 * w * k * mx2 + k * k * ex;
			const py = w * w * (by + 4) + 2 * w * k * my2 + k * k * ey;
			const tx = 2 * w * (mx2 - bx) + 2 * k * (ex - mx2);
			const ty = 2 * w * (my2 - by - 4) + 2 * k * (ey - my2);
			const l = Math.hypot(tx, ty) || 1;
			const gr = lerp(5.0, 0.85, k ** 0.6);
			izq.push([px - (ty / l) * gr, py + (tx / l) * gr]);
			der.push([px + (ty / l) * gr, py - (tx / l) * gr]);
		}
		const m = ruta([...izq, ...der.reverse()]);
		pieza(x, m, PELO, (c) => {
			c.fillStyle = con(BRILLO, 0.75);
			c.fill(trazo([[bx - 1.4, by], [mx2 - 0.9, my2], [ex, ey]], 1.1, 0.5, 0.1));
		});
		puntas.push([ex, ey]);
	});
	// orejas
	for (const l of [-1, 1] as const) {
		const ox = l * (20.4 - l * mx * 1.6);
		const o = elipse(ox, -16.4, 4.2 * (1 - l * mx * 0.24), 5.7, l * 0.2);
		pieza(x, o, PIEL, (c) => {
			sombreado(c, o, -1.4, -0.8, SPIEL);
			c.fillStyle = 'rgba(190,64,92,.42)';
			c.fill(elipse(ox + l * 0.6, -16.2, 2.0, 3.3, l * 0.2));
		});
	}
	// cara
	const cara = ruta([[-17.4, -35], [-20.6, -23], [-19.9, -11.6], [-14.2, -3.4], [-5.4, 0.7], [5.4, 0.7], [14.2, -3.4], [19.9, -11.6], [20.6, -23], [17.4, -35], [0, -43]]);
	pieza(x, cara, radial(x, -5, -22, 34, [0, '#ffcda4'], [0.55, PIEL], [1, '#dd8f74']), (c) => {
		// chapas
		const ru = q.rubor ?? 0.5;
		for (const l of [-1, 1]) {
			c.fillStyle = radial(c, l * 13.2 + g, -10.4, 6.4, [0, `rgba(255,86,110,${0.55 * ru})`], [1, 'rgba(255,86,110,0)']);
			c.fillRect(l * 13.2 + g - 8, -19, 16, 17);
			c.fillStyle = 'rgba(176,74,60,.5)';
			for (const [a, b] of [[-1.7, 0.3], [0.5, -0.9], [2.1, 0.8]]) c.fill(elipse(l * 13 + g + a, -11 + b, 0.46, 0.46));
		}
		sombreado(c, cara, -5.4, -1.8, SPIEL);
		// sombra del pelo en la frente
		c.fillStyle = 'rgba(126,30,84,.34)';
		c.fill(ruta([[-22, -44, 1], [-21, -27, 1], [-14, -31.4], [-6, -29.2], [2, -32.4], [10, -29.6], [20, -28, 1], [22, -44, 1]]));
	});
	// ojos y cejas
	ojoW(x, -1, q, g);
	ojoW(x, 1, q, g);
	labios(x, g * 1.1, q);
	// nariz
	const nx = g * 1.7;
	x.fillStyle = 'rgba(160,50,80,.3)';
	x.fill(elipse(nx + 0.9, -11.4, 2.7, 1.9));
	const nz = elipse(nx, -12.6, 2.75, 2.3);
	pieza(x, nz, lineal(x, nx - 3, 0, nx + 3, 0, [0, '#ffc096'], [0.6, '#f39a7c'], [1, '#d4726a']), (c) => {
		c.fillStyle = 'rgba(255,248,236,.9)';
		c.fill(elipse(nx - 0.9, -13.5, 0.72, 0.52));
	});
	// fleco despeinado
	const f = [vx * 0.12, vy * 0.12];
	const h = g * 0.45;
	const fleco = ruta([
		[-20.4, -17.6, 0.9], [-22.6, -26], [-21.4 + f[0], -36.6 + f[1]], [-14 + f[0] * 2, -45 + f[1] * 2], [-2 + f[0] * 2, -49.6 + f[1] * 2], [10 + f[0] * 2, -47.4 + f[1] * 2], [19.4 + f[0], -39.4 + f[1]], [22.8, -28], [20.8, -16.6, 0.9],
		[18.9, -26, 0.4], [16.4 + h, -32.6, 0.8], [11.6 + h, -36.6, 0.5], [12.4 + h - vx * 0.1, -30.8 - vy * 0.16, 0.95], [5.4 + h, -37.4, 0.6], [4.4 + h - vx * 0.16, -29.8 - vy * 0.2, 0.95], [-3.6 + h, -36.8, 0.6], [-6.6 + h - vx * 0.16, -28.6 - vy * 0.2, 0.95], [-11.4 + h, -34.4, 0.6], [-16.2 + h * 0.6 - vx * 0.1, -25.6 - vy * 0.16, 0.95], [-17.4, -30, 0.6], [-18.8, -25, 0.4],
	]);
	apoya(x, fleco, 0.3, 10, 0, 5, '#5a1040');
	pieza(x, fleco, lineal(x, 0, -50, 0, -26, [0, '#523466'], [0.4, PELO], [1, '#271530']), (c) => {
		c.fillStyle = con(BRILLO, 0.62);
		// brillos por mechón, no una sola tira de casco
		for (const [a, b, d, e, w] of [[-15.6, -40, -18, -31, 2.4], [-8, -45, -10.6, -35.6, 2.8], [1, -46.4, -0.6, -37.6, 2.5], [9.4, -44.6, 9.6, -37, 2.0]]) c.fill(trazo([[a, b], [(a + d) / 2 - 1.2, (b + e) / 2], [d, e]], w, 0.1, 0.05));
		c.fillStyle = 'rgba(20,6,30,.5)';
		for (const [a, b, d, e] of [[-11.6, -44, -13.4, -33.6], [-3.6, -47, -4.6, -36], [5.4, -47, 5, -36.6], [13.6, -44, 14.4, -34]]) c.fill(trazo([[a, b], [(a + d) / 2 - 0.8, (b + e) / 2], [d, e]], 0.9, 0.1, 0.9));
	});
	// las cejas se ven encima del pelo, como en las caricaturas
	for (const l of [-1, 1] as const) {
		x.save();
		x.globalAlpha = 0.9;
		ceja(x, l * 9.4 + g, -29.4, 10.8, 2.9, l, q, '#2a1634');
		x.restore();
	}
	// puntas prendidas
	puntas.forEach(([ex, ey], i) => {
		const k = clamp(sen * 3 - i + 0.001);
		const c = k > 0 ? col : '#5a4a78';
		if (k > 0) halo(x, ex, ey, 9.5, 9.5, col, 0.85 * k, 0.5);
		const b = elipse(ex, ey, 2.15, 2.15);
		pieza(x, b, mezcla('#5a4a78', c, k), (d) => {
			d.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * k})`;
			d.fill(elipse(ex - 0.5, ey - 0.6, 1.05, 1.0));
		});
	});
	// gotas de sudor
	const su = q.sudor ?? 0;
	if (su > 0) {
		const t = q.t ?? 0;
		for (let i = 0; i < 4; i++) {
			const u = (t * 1.5 + i * 0.27) % 1;
			const l = i % 2 ? 1 : -1;
			const px = l * (22 + u * 9 + (i > 1 ? 3 : 0));
			const py = -33 - 9 * u + 22 * u * u + (i > 1 ? 9 : 0);
			const r = 1.5 * su * Math.sin(Math.PI * clamp(u * 1.15));
			if (r < 0.1) continue;
			pieza(x, ruta([[px, py - r * 2.1, 0.8], [px + r, py], [px, py + r * 1.05], [px - r, py]]), '#8fe9ff', (c) => {
				c.fillStyle = '#ffffff';
				c.fill(elipse(px - r * 0.3, py, r * 0.3, r * 0.42));
			});
		}
	}
}

// ------------------------------------------------------------------ todo junto
export function wilfi(x: X, q: PoseW = {}) {
	const kp = q.kPies ?? 1;
	const km = q.kManos ?? 1;
	const enc = q.encoge ?? 0;
	const [cx, cy] = q.cadera ?? [0, 0];
	const H: [number, number] = [cx, -41 + cy];
	const pI = q.pieI ?? [-10.5, 0, 0];
	const pD = q.pieD ?? [10.5, 0, 0];
	const pata = (p: [number, number, number], l: 1 | -1, r?: [number, number]) => {
		const a: [number, number] = [H[0] + l * 7.6, H[1] + 2];
		const to: [number, number] = [p[0] - l * 1.4 * kp + Math.sin(p[2]) * 12 * kp, p[1] - Math.cos(p[2]) * 12 * kp];
		if ((q.suela ?? 0) > 0.01) to[0] = p[0], (to[1] = p[1] - 4 * kp);
		let k = r;
		if (!k) {
			const L = Math.max(16.5, (Math.hypot(to[0] - a[0], to[1] - a[1]) / 2) * 1.015);
			const d = Math.hypot(to[0] - a[0], to[1] - a[1]) || 1;
			const h = Math.sqrt(Math.max(0, L * L - (d * d) / 4));
			k = [(a[0] + to[0]) / 2 + (Math.abs(to[1] - a[1]) / d) * h * l * 0.72, (a[1] + to[1]) / 2 - (Math.abs(to[0] - a[0]) / d) * h * 0.72];
		}
		return {a, to, k};
	};
	const [I, D] = [pata(pI, -1, q.rodillaI), pata(pD, 1, q.rodillaD)];
	const kk = lerp(1, kp, 0.5);
	pierna(x, D.a, D.k, D.to, kk, true);
	pierna(x, I.a, I.k, I.to, kk, false);
	if ((q.suela ?? 0) <= 0.01) {
		tenis(x, pD[0], pD[1], 1, pD[2], kp, 0);
		tenis(x, pI[0], pI[1], -1, pI[2], kp, 0);
	}
	piernaCorta(x, D.a, D.k, kk, true);
	piernaCorta(x, I.a, I.k, kk, false);
	// ---- tronco
	x.save();
	x.translate(H[0], H[1]);
	x.rotate(q.tronco ?? 0);
	x.translate(0, 41);
	const hombro = (l: 1 | -1): [number, number] => [l * 14.4, -73.6 - enc];
	const br = (l: 1 | -1, soloAnte = false) => {
		const w = (l === 1 ? q.manoD : q.manoI) ?? [l * 24, -44];
		brazo(x, hombro(l), w, l, (l === 1 ? q.formaD : q.formaI) ?? 'relajada', (l === 1 ? q.giroD : q.giroI) ?? 0, km, l === 1 ? q.codoD : q.codoI, soloAnte);
	};
	if (q.atrasD) br(1);
	if (q.atrasI) br(-1);
	// capucha por detrás
	const cap = ruta([[-17, -72 - enc], [-21, -80 - enc], [-17, -88 - enc * 0.6], [0, -91 - enc * 0.6], [17, -88 - enc * 0.6], [21, -80 - enc], [17, -72 - enc], [0, -68]]);
	pieza(x, cap, NOSCURO, (c) => sombreado(c, cap, -3, -2, SNARANJA));
	const to = ruta([[-8, -81 - enc * 0.6], [-15.6, -78.6 - enc], [-19.6, -72 - enc], [-19.4, -60], [-20.2, -50], [-20.4, -40, 0.5], [0, -37.4], [20.4, -40, 0.5], [20.2, -50], [19.4, -60], [19.6, -72 - enc], [15.6, -78.6 - enc], [8, -81 - enc * 0.6]]);
	pieza(x, to, lineal(x, -20, -80, 20, -40, [0, '#ffa24a'], [0.5, NARANJA], [1, '#ee6f22']), (c) => {
		// bolsa de canguro
		const b = ruta([[-9.6, -57, 0.7], [9.6, -57, 0.7], [14.6, -45.4, 0.7], [14, -40, 0.7], [-14, -40, 0.7], [-14.6, -45.4, 0.7]]);
		c.save();
		c.shadowColor = 'rgba(120,10,70,.5)';
		c.shadowBlur = 10;
		c.shadowOffsetY = 4;
		c.fillStyle = '#ff9539';
		c.fill(b);
		c.restore();
		c.fillStyle = 'rgba(146,16,84,.38)';
		c.fill(trazo([[-9.8, -56.6], [-12.2, -50.6], [-14.6, -45]], 1.1, 0.7, 0.7));
		c.fill(trazo([[9.8, -56.6], [12.2, -50.6], [14.6, -45]], 1.1, 0.7, 0.7));
		// barritas de señal en el pecho
		for (let i = 0; i < 4; i++) {
			const on = (q.senal ?? 1) * 4 > i + 0.01;
			c.fillStyle = on ? '#fff6e6' : 'rgba(146,16,84,.35)';
			const h = 2.6 + i * 2.0;
			c.fill(ruta([[-6.2 + i * 3.3, -44.6 - h, 0.8], [-3.9 + i * 3.3, -44.6 - h, 0.8], [-3.9 + i * 3.3, -44.6, 0.8], [-6.2 + i * 3.3, -44.6, 0.8]]));
		}
		c.fillStyle = 'rgba(146,16,84,.3)';
		c.fill(trazo([[-19.6, -66], [-14, -62], [-9.4, -62.6]], 1.3));
		c.fill(trazo([[19.6, -66], [14, -61.6], [10.4, -61.6]], 1.5));
		sombreado(c, to, -7.4, -1.6, SNARANJA);
	});
	const re = franja(-20.6, 20.6, -42.6, 5.4, 1.0);
	pieza(x, re, NOSCURO, (c) => {
		c.fillStyle = 'rgba(120,10,70,.36)';
		for (let k = -20; k < 21; k += 2.3) c.fillRect(k, -44, 0.6, 12);
		sombreado(c, re, -7, 0, SNARANJA);
	});
	// orilla de la capucha y cordones con puntita de cable
	const co = ruta([[-14.6, -79.6 - enc * 0.8], [-10, -72.6 - enc * 0.5], [0, -69.4 - enc * 0.4], [10, -72.6 - enc * 0.5], [14.6, -79.6 - enc * 0.8], [11, -83 - enc * 0.8], [0, -77 - enc * 0.5], [-11, -83 - enc * 0.8]]);
	pieza(x, co, '#ff9d43', (c) => sombreado(c, co, -1.6, -1.8, SNARANJA));
	const [kx, ky] = q.cordon ?? [0, 0];
	for (const l of [-1, 1]) {
		const a: [number, number] = [l * 5.2, -71.6 - enc * 0.4];
		const b: [number, number] = [l * 5.8 + kx * 0.8, -62.4 + ky * 0.8 - Math.abs(kx) * 0.2];
		x.fillStyle = BLANCO;
		x.fill(trazo([a, [(a[0] + b[0]) / 2 + kx * 0.12, (a[1] + b[1]) / 2 + 0.4], b], 1.35, 0.9, 0.9));
		x.save();
		x.translate(b[0], b[1]);
		x.rotate(-kx * 0.06);
		pieza(x, ruta([[-1.35, -0.6, 0.8], [1.35, -0.6, 0.8], [1.35, 2.6, 0.8], [-1.35, 2.6, 0.8]]), '#dfe5ff');
		x.fillStyle = '#8f9ad0';
		x.fillRect(-0.85, 2.5, 1.7, 1.7);
		x.restore();
	}
	if (!q.atrasD) br(1);
	if (!q.atrasI) br(-1);
	// ---- cabeza
	const [nx, ny] = q.cuello ?? [0, 0];
	x.save();
	x.translate(nx, -78 + ny - enc * 0.35);
	x.rotate(q.cabeza ?? 0);
	x.scale(q.kCabeza ?? 1, q.kCabeza ?? 1);
	// sombra de la barbilla sobre la sudadera
	x.save();
	x.globalCompositeOperation = 'source-atop';
	x.fillStyle = radial(x, 0, 2.5, 17, [0, 'rgba(120,8,70,.55)'], [1, 'rgba(120,8,70,0)']);
	x.fillRect(-18, -8, 36, 26);
	x.restore();
	cabezaW(x, q);
	x.restore();
	if (q.frenteD) br(1, true);
	if (q.frenteI) br(-1, true);
	x.restore();
	if ((q.suela ?? 0) > 0.01) {
		tenis(x, pD[0], pD[1], 1, pD[2], kp, 1);
		tenis(x, pI[0], pI[1], -1, pI[2], kp, 1);
	}
}
