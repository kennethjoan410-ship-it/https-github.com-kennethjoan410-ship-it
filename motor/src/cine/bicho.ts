import {boca, ojo} from './cara';
import {clamp, elipse, lineal, mezcla, pieza, radial, ruta, sombreado, trazo, type X} from './pincel';

/* El virus del hackeo: una bolita morada con antenas, travieso y chiquito. Da risa, no miedo.
   En centímetros, con la panza en el piso (0,0) y viendo de frente. Mide como 20 de alto. */

export type PoseBicho = {
	mira?: [number, number];
	ojos?: number;
	/** 0 cerrada, 1 carcajada */
	abre?: number;
	/** dedo en los labios: «shhh» */
	calla?: boolean;
	/** cuánto se aplasta (rebote): -1 estirado, 1 aplastado */
	brinca?: number;
	/** cómo se mecen las antenas */
	mece?: number;
	/** ladeo */
	giro?: number;
	color?: string;
	/** manos agarradas de una orilla, a esta altura */
	agarra?: number;
	/** anota en su libretita: lo que lleva escrito y cuánto se mueve el lápiz (0 a 1) */
	anota?: {dice: string; mueve: number};
};
const MORADO = '#8d4be0';

/** libretita con espiral arriba */
function libreta(x: X, dice: string) {
	x.save();
	x.translate(-0.6, 1.4);
	x.rotate(-0.07);
	const h = new Path2D();
	h.roundRect(-8.6, -5, 17.2, 11.4, 0.8);
	x.save();
	x.shadowColor = 'rgba(20,6,50,.5)';
	x.shadowBlur = 10;
	x.shadowOffsetY = 6;
	x.fillStyle = '#fff8e2';
	x.fill(h);
	x.restore();
	pieza(x, h, lineal(x, 0, -5, 0, 7, [0, '#fffdf2'], [1, '#e9dcc4']), (c) => {
		c.fillStyle = 'rgba(90,120,200,.4)';
		for (const y of [-0.4, 2.2, 4.8]) c.fillRect(-9, y, 18, 0.24);
		c.fillStyle = 'rgba(210,60,90,.45)';
		c.fillRect(-6.6, -5, 0.26, 12);
	});
	x.fillStyle = '#4a4468';
	for (let i = 0; i < 7; i++) x.fill(trazo([[-7 + i * 2.33, -6], [-7 + i * 2.33, -4]], 0.7, 1, 1));
	if (dice) {
		x.font = "400 9px 'League Gothic'";
		x.textAlign = 'left';
		x.textBaseline = 'middle';
		x.fillStyle = '#c2183a';
		x.fillText(dice, -5.8, 1.9, 13);
	}
	x.restore();
}

export function bicho(x: X, q: PoseBicho = {}) {
	const col = q.color ?? MORADO;
	const b = q.brinca ?? 0;
	const mece = q.mece ?? 0;
	x.save();
	x.rotate(q.giro ?? 0);
	x.scale(1 + b * 0.12, 1 - b * 0.12);
	// antenas con bolita, como los virus de los dibujos
	for (const [g, l] of [[-0.62, 6.4], [0, 7.6], [0.62, 6.4], [-1.36, 5], [1.36, 5]]) {
		const a = -Math.PI / 2 + g + mece * 0.1 * Math.cos(g * 3);
		const [cx, cy] = [Math.cos(a), Math.sin(a)];
		x.fillStyle = mezcla(col, '#241048', 0.25);
		x.fill(trazo([[cx * 8, -9.4 + cy * 8], [cx * (9.4 + l * 0.6) + mece * 0.5, -9.4 + cy * (9.4 + l * 0.6)], [cx * (9.4 + l) + mece, -9.4 + cy * (9.4 + l)]], 1.7, 1, 0.8));
		const p = elipse(cx * (9.8 + l) + mece, -9.4 + cy * (9.8 + l), 2.1, 2.1);
		pieza(x, p, radial(x, cx * (9.8 + l) + mece - 0.7, -10 + cy * (9.8 + l), 3, [0, '#ffd0f4'], [0.45, '#ff6fc7'], [1, '#b02f92']));
	}
	// patitas
	for (const l of [-1, 1]) {
		x.fillStyle = mezcla(col, '#1c0a3c', 0.45);
		x.fill(elipse(l * 4.4, -0.7, 2.8, 1.5));
	}
	const cu = ruta([[0, -19.6], [7.4, -17.4], [10.6, -10], [8.6, -2.6], [0, -0.4], [-8.6, -2.6], [-10.6, -10], [-7.4, -17.4]]);
	pieza(x, cu, lineal(x, 0, -20, 0, 0, [0, mezcla(col, '#ffffff', 0.34)], [0.45, col], [1, mezcla(col, '#2a0f66', 0.5)]), (c) => {
		sombreado(c, cu, -2.6, -1.2, 'rgba(30,8,80,.42)', 0.6);
		c.fillStyle = 'rgba(255,255,255,.4)';
		c.fill(elipse(-4.6, -16, 2.6, 1.3, -0.6));
		for (const [px, py, r] of [[6.4, -5, 1.2], [-7, -5.4, 1], [3.4, -2.8, 0.8]]) {
			c.fillStyle = mezcla(col, '#2a0f66', 0.32);
			c.fill(elipse(px, py, r, r));
		}
	});
	// antifaz chiquito, como el de Memo
	x.fillStyle = '#221438';
	x.fill(ruta([[-10, -13.4], [-5, -16], [0, -14.2], [5, -16], [10, -13.4], [8.6, -8.4], [4.4, -7.4], [0, -9.8], [-4.4, -7.4], [-8.6, -8.4]]));
	for (const l of [-1, 1]) ojo(x, {x: l * 4, y: -11.6, rx: 3, ry: 3.3, piel: col, iris: '#36c26e', caido: 0.12}, {mira: q.mira, ojos: q.ojos ?? 1});
	const abre = clamp(q.abre ?? 0);
	boca(x, 0, -5.2, 7.4 + 1.6 * abre, {abre, animo: 1}, '#4a1450', 4.2);
	// colmillito
	if (abre > 0.2) {
		x.fillStyle = '#fffaf0';
		x.fill(ruta([[1.4, -6.4, 0.8], [3, -6.3, 0.8], [2.2, -4.5, 0.6]]));
	}
	// bracitos con su manita redonda
	const piel = mezcla(col, '#ffffff', 0.16);
	const mano = (px: number, py: number, r = 2.1) => {
		const m = elipse(px, py, r, r * 0.94);
		pieza(x, m, radial(x, px - r * 0.4, py - r * 0.5, r * 1.8, [0, mezcla(col, '#ffffff', 0.5)], [0.6, piel], [1, mezcla(col, '#2a0f66', 0.35)]));
	};
	const brazo = (ps: [number, number][]) => {
		x.fillStyle = mezcla(col, '#2a0f66', 0.16);
		x.fill(trazo(ps, 1.9, 1, 1));
	};
	if (q.anota) libreta(x, q.anota.dice);
	for (const l of [-1, 1]) {
		if (q.anota) {
			const m = l > 0 ? 1.4 * Math.sin(q.anota.mueve * 19) : 0;
			if (l > 0) {
				x.save();
				x.translate(5.6 + m, 0.4 + 0.5 * m);
				x.rotate(-0.95);
				const pz = trazo([[1.4, 0], [11, 0]], 1.7, 1, 1);
				pieza(x, pz, lineal(x, 0, -0.9, 0, 0.9, [0, '#ffd978'], [1, '#d07a1c']));
				x.fillStyle = '#f3d2a4';
				x.fill(ruta([[1.8, -0.85, 1], [-0.5, 0, 1], [1.8, 0.85, 1]]));
				x.restore();
				brazo([[9.4, -7.2], [13, -3.6], [9.4 + m, -2.2]]);
				mano(8.6 + m, -2 + 0.5 * m);
			} else {
				brazo([[-9.4, -7.2], [-12.6, -3], [-9, 0.4]]);
				mano(-8.4, 0.8);
			}
		} else if (q.agarra !== undefined) {
			for (const d of [0, 1.9, 3.7]) mano(l * (6.4 + d), q.agarra + d * 0.08, 1.35);
		} else if (q.calla && l > 0) {
			brazo([[9, -5.6], [7.4, -2.2], [3, -2.6]]);
			x.fillStyle = piel;
			x.fill(trazo([[1.7, -3.2], [0.7, -7.2]], 1.5, 0.9, 0.9));
			x.fill(elipse(0.68, -7.3, 0.74, 0.74));
			mano(2.3, -2.7, 1.9);
		} else {
			brazo([[l * 9.4, -7.2], [l * 12.8, -5.8], [l * 13.6, -9.4]]);
			mano(l * 13.7, -10.4);
		}
	}
	x.restore();
}
