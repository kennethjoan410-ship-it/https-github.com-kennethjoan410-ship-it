import {ojo, type Gesto} from './cara';
import {clamp, con, elipse, lerp, lineal, mezcla, pieza, radial, ruta, sombreado, trazo, type P, type X} from './pincel';

/* Doña Tinta, la impresora del piso diez: la única testigo del hackeo.
   Lentes de gatito, aretes de gotas de tinta, labios pintados y dos cables por brazos.
   En centímetros, con el piso en 0 y viendo de frente. La cabeza se levanta para hablar, como un títere. */

export type PoseTinta = Gesto & {
	/** ladeo de la cabeza y del cuerpo (radianes) */
	cabeza?: number;
	cuerpo?: number;
	/** hoja que le sale de la boca: largo en cm y lo que dice */
	papel?: number;
	dice?: string[];
	/** puntas de los cables (el enchufe es la mano) y hacia dónde apunta cada una */
	manoI?: [number, number];
	manoD?: [number, number];
	giroI?: number;
	giroD?: number;
	/** lo que dice su pantallita y de qué color */
	pantalla?: string;
	foco?: string;
	/** qué tan prendido está el foco de aviso, 0 a 1 */
	prende?: number;
	/** cuánto se mecen los aretes y la cadena */
	mece?: number;
	/** cajones de papel: cuánto salen (cm) */
	cajon?: number;
	/** apagada: ojos cerrados y pantalla negra */
	apagada?: boolean;
	/** cinta que le tapa la boca, de 0 a 1 */
	cinta?: number;
	/** quién se asoma del cajón de abajo: se pinta con el hueco del cajón en (0,0) */
	enCajon?: (x: X) => void;
};

const MARFIL = '#f1e6cf';
const TEAL = '#2f8a90';
const LENTE = '#d63a78';
const LABIO = '#c02a55';
const ORO = '#f0c04e';
const CIAN = '#25b6e6';
const MAGENTA = '#ec3b93';
const AMARILLO = '#ffd23c';
const CABLE = '#3a4166';
const SOMBRA = 'rgba(46,38,104,.46)';
/** medio ancho del cuerpo */
const M = 31;
/** hasta dónde llega el cuerpo de abajo: ahí empieza la boca */
const BOCA = -58;

const caja = (x0: number, y0: number, w: number, h: number, r: number | number[]) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
/** gota de tinta colgando de (0,0) */
const gota = (r: number) => ruta([[0, 0, 0.4], [r * 0.62, r * 1.05], [r, r * 1.95], [0, r * 2.95], [-r, r * 1.95], [-r * 0.62, r * 1.05]]);

/** cable que hace curva entre el cuerpo y la mano, con su enchufe. l: -1 el de la izquierda de la pantalla */
export function brazoCable(x: X, h: [number, number], m: [number, number], giro: number, l: 1 | -1) {
	const d = Math.hypot(m[0] - h[0], m[1] - h[1]);
	// el cable sobra: cuelga hacia afuera y hacia abajo
	const cae = Math.max(4, 34 - d * 0.42);
	const ps: P[] = [[h[0] - l * 3, h[1]], [h[0] + l * (7 + cae * 0.35), h[1] + cae * 0.8], [lerp(h[0], m[0], 0.62) + l * (9 + cae * 0.4), lerp(h[1], m[1], 0.5) + cae * 0.55], [m[0] - Math.cos(giro) * 7, m[1] - Math.sin(giro) * 7], [m[0], m[1]]];
	const a = trazo(ps, 3.3, 0.9, 0.9);
	pieza(x, a, CABLE, (c) => {
		c.save();
		c.translate(-0.5, -0.7);
		c.fillStyle = 'rgba(170,190,240,.5)';
		c.fill(trazo(ps, 0.9, 0.5, 0.5));
		c.restore();
		sombreado(c, a, -0.7, -0.8, 'rgba(16,14,48,.5)');
	});
	// enchufe
	x.save();
	x.translate(m[0], m[1]);
	x.rotate(giro);
	for (const s of [-1, 1]) {
		const p = caja(7.4, s * 2.3 - 0.75, 5.6, 1.5, 0.5);
		pieza(x, p, lineal(x, 0, s * 2.3 - 0.8, 0, s * 2.3 + 0.8, [0, '#fff3c4'], [0.5, '#d9a441'], [1, '#8f5f22']));
	}
	const cu = ruta([[-3.4, -1.9, 0.6], [0.4, -4.6], [7.2, -4.8, 0.6], [8, -3.6, 0.6], [8, 3.6, 0.6], [7.2, 4.8, 0.6], [0.4, 4.6], [-3.4, 1.9, 0.6]]);
	pieza(x, cu, mezcla(CABLE, '#8492cf', 0.34), (c) => {
		sombreado(c, cu, -0.9, -1.7, 'rgba(20,16,60,.5)');
		c.fillStyle = 'rgba(210,224,255,.55)';
		c.fill(caja(0.6, -3.7, 5.6, 1, 0.5));
		c.fillStyle = 'rgba(20,16,50,.4)';
		for (const q of [1.4, 3.2, 5]) c.fill(caja(q, -1.7, 0.7, 3.4, 0.3));
	});
	x.restore();
}

/** la hoja que sale de la boca y cae por enfrente. y es la altura de donde sale */
export function hoja(x: X, largo: number, dice: string[], y: number) {
	if (largo <= 0.5) return;
	const w = 17.5;
	const cae = Math.max(0, largo - 5);
	const onda = 1.6 * Math.min(1, cae / 20);
	const a = ruta([[-w, y - 3, 0.9], [w, y - 3, 0.9], [w + 0.6, y + 4], [w - onda * 0.4, y + 4 + cae * 0.5], [w + onda * 0.5, y + 4 + cae, 0.9], [0, y + 4 + cae + onda * 0.5], [-w + onda * 0.4, y + 4 + cae - onda * 0.3, 0.9], [-w - onda * 0.5, y + 4 + cae * 0.5], [-w - 0.6, y + 4]]);
	x.save();
	x.shadowColor = 'rgba(20,14,60,.5)';
	x.shadowBlur = 14;
	x.shadowOffsetX = 6;
	x.shadowOffsetY = 6;
	x.fillStyle = '#fffaf0';
	x.fill(a);
	x.restore();
	pieza(x, a, lineal(x, 0, y - 3, 0, y + 4 + cae, [0, '#b9b2cc'], [0.1, '#fffdf6'], [0.75, '#fff7e6'], [1, '#e9dfd2']), (c) => {
		// agujeritos de los lados, como papel de oficina
		c.fillStyle = 'rgba(90,80,130,.34)';
		for (let q = y + 6; q < y + 3 + cae; q += 4.2) for (const s of [-1, 1]) c.fill(elipse(s * (w - 1.7), q, 0.62, 0.62));
		c.textAlign = 'center';
		c.textBaseline = 'alphabetic';
		let ty = y + (dice.length < 3 ? 8.6 : 11);
		dice.forEach((t) => {
			const gordo = t.startsWith('*');
			const s = gordo ? t.slice(1) : t;
			const tam = gordo ? 8.6 : 3.7;
			c.font = gordo ? `400 ${tam}px 'League Gothic'` : `400 ${tam}px 'Special Elite'`;
			c.fillStyle = gordo ? '#b3203f' : '#3a3150';
			const an = c.measureText(s).width;
			ty += gordo ? 4.6 : 0;
			c.save();
			c.translate(0, ty);
			if (an > w * 2 - 7) c.scale((w * 2 - 7) / an, 1);
			c.fillText(s, 0, 0);
			c.restore();
			ty += gordo ? 6 : 5.6;
		});
	});
}

/** lentes de gatito alrededor de los ojos */
function lentes(x: X, ex: number, ey: number) {
	for (const l of [-1, 1] as const) {
		const f = ruta([[l * (ex - 8.6), ey - 5.6], [l * (ex + 2), ey - 10.6], [l * (ex + 15.2), ey - 15.6, 0.5], [l * (ex + 11.4), ey - 3], [l * (ex + 7), ey + 9], [l * (ex - 3), ey + 10.6], [l * (ex - 9.4), ey + 5]]);
		const d = ruta([[l * (ex - 7), ey - 4.6], [l * (ex + 1.4), ey - 8.6], [l * (ex + 8.4), ey - 7.2], [l * (ex + 8.4), ey + 1], [l * (ex + 5), ey + 7.4], [l * (ex - 3), ey + 8.6], [l * (ex - 7.6), ey + 3.8]]);
		const aro = new Path2D();
		aro.addPath(f);
		aro.addPath(d);
		x.save();
		x.shadowColor = 'rgba(40,20,70,.45)';
		x.shadowBlur = 8;
		x.shadowOffsetY = 5;
		x.fillStyle = LENTE;
		x.fill(aro, 'evenodd');
		x.restore();
		x.save();
		x.clip(aro, 'evenodd');
		x.fillStyle = lineal(x, 0, ey - 14, 0, ey + 10, [0, '#ff86b4'], [0.35, LENTE], [1, '#8f1f57']);
		x.fillRect(-60, ey - 20, 120, 40);
		x.fillStyle = 'rgba(255,220,235,.75)';
		x.fill(trazo([[l * (ex - 5), ey - 7.8], [l * (ex + 3), ey - 10.6], [l * (ex + 12), ey - 13.8]], 0.9));
		x.restore();
		// reflejo del vidrio
		x.save();
		x.clip(d);
		x.fillStyle = 'rgba(255,255,255,.17)';
		x.beginPath();
		x.moveTo(ex * l - 6, ey + 10);
		x.lineTo(ex * l - 1, ey - 11);
		x.lineTo(ex * l + 3, ey - 11);
		x.lineTo(ex * l - 2, ey + 10);
		x.fill();
		x.restore();
		// piedritas en la punta
		for (const [q, r] of [[0, 1.05], [2.5, 0.8], [4.6, 0.6]]) {
			x.fillStyle = radial(x, l * (ex + 12.2 - q) - 0.3, ey - 13 + q * 0.34 - 0.3, r * 1.3, [0, '#fffbe0'], [0.5, ORO], [1, '#a86a1c']);
			x.fill(elipse(l * (ex + 12.2 - q), ey - 13 + q * 0.34, r, r));
		}
	}
	x.fillStyle = '#b52a66';
	x.fill(trazo([[-(ex - 8.2), ey - 3.4], [0, ey - 6], [ex - 8.2, ey - 3.4]], 2, 0.8, 0.8));
}

/** cuánto se levanta la cabeza con la boca abierta (cm). Poquito: si sube mucho, cansa la vista */
export const abertura = (abre = 0) => 3.2 + 9.5 * clamp(abre);

export function impresora(x: X, q: PoseTinta = {}) {
	const abre = q.apagada ? 0 : clamp(q.abre ?? 0);
	const mece = q.mece ?? 0;
	const hueco = abertura(abre);
	const cajon = q.cajon ?? 0;
	x.save();
	x.rotate(q.cuerpo ?? 0);

	// ------------------------------------------------ rueditas
	for (const l of [-1, 1]) {
		x.fillStyle = '#2a2944';
		x.fill(caja(l * 22 - 3.6, -10, 7.2, 5, 1.4));
		const r = elipse(l * 22, -4.2, 4.2, 4.2);
		pieza(x, r, '#23213a', (c) => {
			sombreado(c, r, -1, -1.4, 'rgba(0,0,0,.4)');
			c.fillStyle = '#8e93b8';
			c.fill(elipse(l * 22, -4.2, 1.7, 1.7));
		});
	}

	// ------------------------------------------------ peinado: hojas paradas y un lápiz atravesado (van atrás de la cabeza)
	const yH = BOCA - hueco;
	const cabeza = (fn: () => void) => {
		x.save();
		x.translate(0, yH);
		x.rotate(q.cabeza ?? 0);
		fn();
		x.restore();
	};
	cabeza(() => {
		// x, giro, ancho, alto, cuánto se dobla, color
		const hs: [number, number, number, number, number, string][] = [
			[-15, -0.56, 8, 25, -2.6, '#ffe27a'], [16, 0.52, 8.4, 24, 2.4, '#a9dcee'], [-8, -0.27, 9, 32, -1.6, '#fffaf0'], [9.5, 0.25, 9, 31, 2, '#fffaf0'], [0.5, -0.02, 9.6, 37, 1.2, '#fffdf7'],
		];
		hs.forEach(([hx, g, w, al, c, col], i) => {
			x.save();
			x.translate(hx, -45);
			x.rotate(g + mece * 0.06 * (i % 2 ? 1 : -1));
			// esquina doblada arriba a la derecha
			const p = ruta([[-w, 4, 0.9], [-w + c * 0.2, -al * 0.5], [-w + c, -al, 0.95], [w + c - 4.4, -al - 0.4, 0.95], [w + c, -al + 4, 0.95], [w + c * 0.2, -al * 0.5], [w, 4, 0.9]]);
			x.save();
			x.shadowColor = 'rgba(20,14,60,.34)';
			x.shadowBlur = 7;
			x.shadowOffsetX = 3;
			x.shadowOffsetY = 2;
			x.fillStyle = col;
			x.fill(p);
			x.restore();
			pieza(x, p, lineal(x, 0, -al, 0, 0, [0, mezcla(col, '#ffffff', 0.35)], [0.55, col], [1, mezcla(col, '#6a5c9c', 0.4)]), (d) => {
				d.fillStyle = 'rgba(80,72,130,.36)';
				for (let n = 0; n < 5; n++) d.fill(caja(-w + 2.6 + c * 0.7, -al + 6.4 + n * 4.2, n % 3 === 2 ? w * 0.9 : w * 1.42, 1, 0.4));
				if (i === 4) {
					// gráfica que va para abajo
					d.fillStyle = '#fffdf7';
					d.fillRect(-w + 1.8, -al + 5, w * 2 - 3, 15);
					d.fillStyle = '#d8324c';
					d.fill(trazo([[-w + 3.4, -al + 8], [-w + 7.2, -al + 10.6], [-w + 10, -al + 9.4], [w - 4.4, -al + 17]], 1.3, 0.8, 0.8));
					d.fill(ruta([[w - 6.6, -al + 17.4, 0.8], [w - 2.6, -al + 18.6, 0.8], [w - 3.2, -al + 14.4, 0.8]]));
					d.fillStyle = 'rgba(80,72,130,.36)';
					for (const n of [21.6, 25.6]) d.fill(caja(-w + 2.6, -al + n, w * 1.4, 1, 0.4));
				}
			});
			const es = ruta([[w + c - 4.4, -al - 0.4, 0.95], [w + c - 4.1, -al + 3.6, 0.9], [w + c, -al + 4, 0.95]]);
			pieza(x, es, mezcla(col, '#7a6cae', 0.3));
			x.restore();
		});
		// lápiz de secretaria
		x.save();
		x.translate(1, -56);
		x.rotate(-0.3 + mece * 0.02);
		x.shadowColor = 'rgba(20,14,60,.4)';
		x.shadowBlur = 6;
		x.shadowOffsetY = 3;
		x.fillStyle = '#f2a531';
		x.fill(caja(-26, -1.7, 47, 3.4, 0.5));
		x.shadowColor = 'transparent';
		x.fillStyle = lineal(x, 0, -1.7, 0, 1.7, [0, '#ffd978'], [0.34, '#f5ab35'], [0.66, '#e08a24'], [1, '#a85c17']);
		x.fill(caja(-26, -1.7, 47, 3.4, 0.4));
		x.fillStyle = '#c9ccdd';
		x.fill(caja(-29.4, -1.75, 3.6, 3.5, 0.3));
		x.fillStyle = '#f08aa4';
		x.fill(caja(-33, -1.7, 3.8, 3.4, 1.3));
		x.fillStyle = '#f3d2a4';
		x.fill(ruta([[21, -1.7, 0.9], [27, -0.3, 0.7], [27, 0.3, 0.7], [21, 1.7, 0.9]]));
		x.fillStyle = '#2f2a48';
		x.fill(ruta([[25, -0.8, 0.9], [28.2, 0, 0.9], [25, 0.8, 0.9]]));
		x.restore();
	});

	// ------------------------------------------------ cuerpo de abajo: dos cajones de papel
	const cu = caja(-M, BOCA, M * 2, -BOCA - 8, [5, 5, 7, 7]);
	pieza(x, cu, lineal(x, -M, 0, M, 0, [0, '#fbf2df'], [0.55, MARFIL], [1, '#cdbfae']), (c) => {
		c.fillStyle = '#51507c';
		c.fillRect(-M, -14, M * 2, 8);
		c.fillStyle = 'rgba(255,255,255,.16)';
		c.fillRect(-M, -14, M * 2, 1);
		sombreado(c, cu, -7, 0, SOMBRA, 1.4);
	});
	[[-54, 0], [-34.5, cajon]].forEach(([y, sale], j) => {
		const i = 1 - j;
		const s = 1 + sale * 0.005;
		if (sale > 0.3) {
			// hueco del cajón abierto, visto un poco desde arriba
			x.fillStyle = '#1d1230';
			x.fill(ruta([[-26, y, 0.8], [26, y, 0.8], [27 * s, y + sale * 0.62 + 1, 0.8], [-27 * s, y + sale * 0.62 + 1, 0.8]]));
			if (q.enCajon) {
				x.save();
				x.beginPath();
				x.rect(-60, y - 60, 120, 60 + sale * 0.62 + 2);
				x.clip();
				x.translate(0, y + sale * 0.62);
				q.enCajon(x);
				x.restore();
			}
		}
		x.save();
		x.translate(0, y + 9 + sale * 0.62);
		x.scale(s, s);
		x.translate(0, -y - 9);
		const d = caja(-27, y, 54, 18, 3);
		x.fillStyle = 'rgba(60,46,110,.42)';
		x.fill(caja(-27.8, y - 0.8 + (sale > 0.3 ? 1.4 : 0), 55.6, 19.8 + sale * 0.12, 3.4));
		pieza(x, d, lineal(x, -27, 0, 27, 0, [0, '#fff8e8'], [0.6, '#eee1c8'], [1, '#c6b8ab']), (c) => {
			c.fillStyle = 'rgba(255,255,255,.7)';
			c.fillRect(-27, y, 54, 0.9);
			sombreado(c, d, -5, -1.4, 'rgba(60,46,110,.3)', 1);
			// jaladera
			const j = caja(-10, y + 11.2, 20, 4, 2);
			pieza(c, j, '#6a5f86', (e) => sombreado(e, j, 0, 1.6, 'rgba(10,6,40,.55)'));
			// cuánto papel queda
			c.fillStyle = '#6a5f86';
			c.fill(caja(19.6, y + 4, 3, 10, 1));
			c.fillStyle = '#7fe0a6';
			c.fill(caja(20.2, y + (i ? 6 : 9), 1.8, i ? 7.4 : 4.4, 0.6));
		});
		if (i === 1) {
			// etiqueta con su nombre
			const e = caja(-17, y + 2.6, 34, 6.4, 1);
			x.save();
			x.shadowColor = 'rgba(30,20,70,.4)';
			x.shadowBlur = 4;
			x.shadowOffsetY = 2;
			x.fillStyle = '#20588f';
			x.fill(e);
			x.restore();
			x.fillStyle = '#ffffff';
			x.font = "400 5.5px 'League Gothic'";
			x.textAlign = 'center';
			x.textBaseline = 'middle';
			x.letterSpacing = '0.9px';
			x.fillText('DOÑA TINTA', 0.4, y + 6.1);
			x.letterSpacing = '0px';
		}
		x.restore();
	});

	// ------------------------------------------------ boca: por dentro
	x.save();
	x.translate(0, yH);
	x.rotate(q.cabeza ?? 0);
	x.translate(0, -yH);
	const den = ruta([[-25, yH - 3, 0.7], [25, yH - 3, 0.7], [25, BOCA + 3, 0.7], [-25, BOCA + 3, 0.7]]);
	pieza(x, den, '#2b1026', (c) => {
		c.fillStyle = lineal(c, 0, yH, 0, BOCA, [0, 'rgba(0,0,0,.6)'], [1, 'rgba(120,30,70,.35)']);
		c.fillRect(-26, yH - 4, 52, hueco + 8);
		// rodillo que jala el papel
		if (abre > 0.12) {
			const r = caja(-21, yH + 1.4, 42, 3.4, 1.7);
			pieza(c, r, lineal(c, 0, yH + 1.4, 0, yH + 4.8, [0, '#c7cbe6'], [0.4, '#7d83ad'], [1, '#3a3a62']));
		}
	});
	x.restore();

	// ------------------------------------------------ labio de abajo y la hoja
	hoja(x, q.papel ?? 0, q.dice ?? [], BOCA - 1);
	if ((q.papel ?? 0) < 0.6) {
		const li = ruta([[-19, BOCA - 0.6, 0.5], [0, BOCA - 1.9], [19, BOCA - 0.6, 0.5], [12, BOCA + 2.6], [0, BOCA + 3.4], [-12, BOCA + 2.6]]);
		pieza(x, li, LABIO, (c) => {
			sombreado(c, li, -0.6, -1.2, 'rgba(70,6,40,.5)');
			c.fillStyle = 'rgba(255,190,205,.7)';
			c.fill(elipse(-5, BOCA + 0.2, 5, 0.7));
		});
	}

	// ------------------------------------------------ cabeza
	cabeza(() => {
		// cadena de los lentes
		const ex = 13.4;
		const ey = -20;
		const cb = caja(-M - 2, -41, M * 2 + 4, 41, [9, 9, 6, 6]);
		x.save();
		x.shadowColor = 'rgba(20,12,60,.5)';
		x.shadowBlur = 12;
		x.shadowOffsetY = 7;
		x.fillStyle = MARFIL;
		x.fill(cb);
		x.restore();
		pieza(x, cb, lineal(x, -M, 0, M, 0, [0, '#fffaec'], [0.5, MARFIL], [1, '#d3c4b2']), (c) => {
			sombreado(c, cb, -8, -1.2, SOMBRA, 1.6);
			c.fillStyle = 'rgba(255,255,255,.75)';
			c.fill(caja(-M + 1, -39.6, M * 1.5, 1.2, 0.6));
			// chapitas
			for (const l of [-1, 1]) {
				c.save();
				c.translate(l * 23.5, -8.6);
				c.scale(1, 0.72);
				c.fillStyle = radial(c, 0, 0, 7, [0, 'rgba(240,90,120,.62)'], [0.6, 'rgba(240,90,120,.3)'], [1, 'rgba(240,90,120,0)']);
				c.fillRect(-8, -8, 16, 16);
				c.restore();
			}
		});
		// labio de arriba, en forma de corazón
		const ls = ruta([[-20, -0.4, 0.5], [-10, -3.6], [-4.2, -5.2], [0, -3.7], [4.2, -5.2], [10, -3.6], [20, -0.4, 0.5], [10, 1.2], [0, 1.9], [-10, 1.2]]);
		pieza(x, ls, LABIO, (c) => {
			sombreado(c, ls, -0.5, -1.3, 'rgba(70,6,40,.5)');
			c.fillStyle = 'rgba(255,190,205,.75)';
			c.fill(elipse(-5.4, -3.2, 3.4, 0.7, -0.14));
		});
		// cinta en la boca, pegada de un lado al otro
		const tapa = clamp(q.cinta ?? 0);
		if (tapa > 0.02) {
			x.save();
			x.rotate(-0.07);
			const w = 54 * tapa;
			const c0 = ruta([[-27, -8.6, 1], [-25.6, -5.4, 1], [-27.4, -2.4, 1], [-25.8, 0.8, 1], [-27, 4.4, 1], [-27 + w, 5, 1], [-25.6 + w, 1.6, 1], [-27.6 + w, -1.4, 1], [-25.8 + w, -4.6, 1], [-27 + w, -8, 1]]);
			x.shadowColor = 'rgba(20,12,60,.5)';
			x.shadowBlur = 9;
			x.shadowOffsetY = 5;
			x.fillStyle = '#c9cfe6';
			x.fill(c0);
			x.shadowColor = 'transparent';
			pieza(x, c0, lineal(x, 0, -9, 0, 5, [0, '#f4f6ff'], [0.35, '#cdd3ea'], [1, '#949cc4']), (c) => {
				c.fillStyle = 'rgba(80,88,140,.2)';
				for (let i = 0; i < 12; i++) c.fillRect(-26 + i * 4.8, -10, 0.7, 17);
				c.fillStyle = 'rgba(255,255,255,.55)';
				c.fillRect(-28, -7.4, 60, 1.1);
			});
			x.restore();
		}
		// lunar
		x.fillStyle = '#4a2b45';
		x.fill(elipse(16.6, -7.4, 0.95, 0.95));
		// ojos
		const gesto: Gesto = {...q, ojos: q.apagada ? 0 : q.ojos};
		for (const l of [-1, 1]) {
			ojo(x, {x: l * ex, y: ey, rx: 6.7, ry: 7.9, piel: '#d9c7dc', iris: '#2a9aa8', caido: 0.16, giro: 0}, gesto);
			// pestañotas
			if ((q.ojos ?? 1) > 0.3 && !q.apagada) {
				x.fillStyle = '#2a1630';
				for (const [a, r] of [[-0.62, 4.2], [-0.92, 4], [-1.22, 3.4]]) {
					const g = l > 0 ? a : Math.PI - a;
					const rx = 6.9;
					const ry = 7.9 * Math.min(1.15, q.ojos ?? 1);
					const bx = l * ex + Math.cos(g) * rx;
					const by = ey + Math.sin(g) * ry;
					x.fill(trazo([[bx, by], [bx + l * r * 0.75, by - r * 0.5], [bx + l * r, by - r * 1.05]], 1, 0.7, 0.1));
				}
			}
		}
		lentes(x, ex, ey);
		// cejas: dos rayitas pintadas, muy de drama
		const [sube, enoja] = q.ceja ?? [0, 0];
		x.fillStyle = '#4b2c4a';
		for (const l of [-1, 1]) {
			const y = -33.2 - sube;
			x.fill(trazo([[l * (ex - 6.4), y + 1.6 + enoja * 2.4], [l * (ex + 0.4), y - 2.1], [l * (ex + 8.6), y + 0.5 - enoja * 1.4]], 1.7, 0.7, 0.1));
		}
		// tapa del escáner: su sombrerito, con la pantalla y el foco de aviso
		const ta = caja(-M - 4.6, -49, M * 2 + 9.2, 9.4, [4.5, 4.5, 2.6, 2.6]);
		x.save();
		x.shadowColor = 'rgba(20,12,60,.5)';
		x.shadowBlur = 8;
		x.shadowOffsetY = 4;
		x.fillStyle = TEAL;
		x.fill(ta);
		x.restore();
		pieza(x, ta, lineal(x, 0, -49, 0, -39.6, [0, '#5cc0bf'], [0.3, TEAL], [1, '#1c5a68']), (c) => {
			sombreado(c, ta, -7, -0.8, 'rgba(14,20,70,.45)', 1.2);
			c.fillStyle = 'rgba(220,255,250,.6)';
			c.fill(caja(-M - 2, -48.2, M * 1.7, 0.9, 0.4));
		});
		const luz = q.foco ?? '#ff3b4a';
		const pr = q.apagada ? 0 : q.prende ?? 1;
		const pa = caja(-20, -47, 34, 6, 1.4);
		pieza(x, pa, '#10202c', (c) => {
			if (q.apagada) return;
			c.fillStyle = con(luz, 0.14 * pr);
			c.fillRect(-20, -47, 34, 6);
			c.fillStyle = mezcla(luz, '#ffffff', 0.35);
			c.font = "400 5px 'League Gothic'";
			c.textAlign = 'center';
			c.textBaseline = 'middle';
			c.letterSpacing = '0.8px';
			const t = q.pantalla ?? 'ERROR';
			const an = c.measureText(t).width;
			c.translate(-3, -43.8);
			if (an > 31) c.scale(31 / an, 1);
			c.fillText(t, 0.4, 0);
			c.letterSpacing = '0px';
		});
		const fo = elipse(23, -44, 2.5, 2.5);
		pieza(x, fo, radial(x, 22.2, -45, 3.6, [0, mezcla(luz, '#ffffff', 0.75 * pr)], [0.45, mezcla('#5a2030', luz, pr)], [1, mezcla('#30101c', luz, pr * 0.6)]));
		// aretes: gotas de tinta
		for (const [l, col] of [[-1, CIAN], [1, MAGENTA]] as [number, string][]) {
			x.save();
			x.translate(l * (M + 4), -39.2);
			x.rotate(-l * 0.06 + mece * 0.22);
			x.fillStyle = ORO;
			x.fill(caja(-0.5, 0, 1, 3.6, 0.5));
			x.fill(elipse(0, 0.4, 1.3, 1.3));
			x.translate(0, 3);
			const g = gota(3.7);
			pieza(x, g, lineal(x, -3, 0, 4, 9, [0, mezcla(col, '#ffffff', 0.35)], [0.5, col], [1, mezcla(col, '#201050', 0.45)]), (c) => {
				c.fillStyle = 'rgba(255,255,255,.75)';
				c.fill(elipse(-1.2, 6, 0.8, 1.7, 0.3));
			});
			x.restore();
		}
	});

	// ------------------------------------------------ prendedor con los cuatro colores
	[CIAN, MAGENTA, AMARILLO, '#2b2540'].forEach((col, i) => {
		x.fillStyle = col;
		x.fill(elipse(-24 + i * 3.1, -18.6, 1.25, 1.25));
	});

	// ------------------------------------------------ brazos de cable
	brazoCable(x, [-M, -47], q.manoI ?? [-47, -40], q.giroI ?? 1.9, -1);
	brazoCable(x, [M, -47], q.manoD ?? [47, -40], q.giroD ?? 1.2, 1);
	x.restore();
}
