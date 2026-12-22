// Manos dibujadas: la muñeca está en (0,0) y los dedos apuntan hacia +x. El pulgar va arriba (-y).
import {grupo, forma, trazo, tubo, curva} from './tinta.mjs';
import {rad} from './mate.mjs';

const dedo = (bx, by, ang, l, dobla = 0, r0 = 9.5, r1 = 7.6) => {
	const a = rad(ang), b = rad(ang + dobla * 0.45), c = rad(ang + dobla);
	const p1 = [bx + Math.cos(a) * l * 0.36, by + Math.sin(a) * l * 0.36];
	const p2 = [p1[0] + Math.cos(b) * l * 0.34, p1[1] + Math.sin(b) * l * 0.34];
	const p3 = [p2[0] + Math.cos(c) * l * 0.3, p2[1] + Math.sin(c) * l * 0.3];
	const atrasito = [bx - Math.cos(a) * 12, by - Math.sin(a) * 12];
	return {pts: tubo([atrasito, [bx, by], p1, p2, p3], (t) => r0 + (r1 - r0) * t, {puntaB: 1, puntaA: 0.8, paso: 4}).poli, lista: true};
};

const FORMAS = {
	puno: (x, c) => {
		grupo(x, [{pts: [[-6, -19], [16, -27], [44, -32], [62, -27], [70, -18], [69, -11], [74, -3], [70, 4], [73, 11], [67, 18], [65, 26], [46, 31], [18, 27], [-6, 18]], paso: 5}], c);
		trazo(x, [[69, -11], [56, -13], [43, -10]], {grosor: 3.6, puntas: [1, 0], semilla: 5});
		trazo(x, [[70, 4], [57, 2], [44, 4]], {grosor: 3.6, puntas: [1, 0], semilla: 6});
		trazo(x, [[67, 18], [56, 15], [47, 17]], {grosor: 3.4, puntas: [1, 0], semilla: 7});
		grupo(x, [{pts: tubo([[8, 12], [24, 21], [42, 20], [53, 10]], (t) => 11 - 2 * t, {puntaB: 1, paso: 4}).poli, lista: true}], {...c, sombraD: 6});
	},
	abierta: (x, c) => {
		grupo(x, [
			dedo(18, -20, -78, 40, 26, 11, 8.6),
			dedo(50, 19, 27, 38, -8, 8.6, 6.8),
			dedo(56, 8, 9, 48, -4, 9.2, 7.4),
			dedo(57, -5, -7, 52, 2, 9.6, 7.6),
			dedo(51, -17, -24, 46, 6, 9.6, 7.6),
			{pts: [[-6, -17], [14, -27], [38, -28], [58, -18], [62, 2], [56, 20], [38, 28], [14, 25], [-6, 17]], paso: 5},
		], c);
		trazo(x, [[20, -10], [30, 2], [30, 17]], {grosor: 3, semilla: 5});
		trazo(x, [[40, -14], [44, -3], [42, 9]], {grosor: 2.4, semilla: 6});
	},
	garra: (x, c) => {
		grupo(x, [
			dedo(18, -20, -74, 42, 66, 11, 8.4),
			dedo(48, 21, 44, 40, -56, 9, 7),
			dedo(56, 9, 22, 52, -50, 9.6, 7.4),
			dedo(58, -5, -4, 56, -34, 10, 7.6),
			dedo(50, -18, -34, 50, 30, 10, 7.6),
			{pts: [[-6, -17], [14, -27], [38, -29], [58, -19], [62, 2], [56, 21], [38, 29], [14, 25], [-6, 17]], paso: 5},
		], c);
		trazo(x, [[22, -10], [32, 2], [31, 17]], {grosor: 3, semilla: 5});
		trazo(x, [[42, -15], [47, -3], [44, 10]], {grosor: 2.4, semilla: 6});
	},
	palma: (x, c) => {
		grupo(x, [
			dedo(16, -20, -62, 40, 20, 11, 8.6),
			dedo(50, 19, 10, 38, -4, 8.8, 7),
			dedo(56, 8, 3, 48, -2, 9.4, 7.6),
			dedo(57, -5, -3, 52, 0, 9.8, 7.8),
			dedo(51, -17, -9, 46, 3, 9.6, 7.6),
			{pts: [[-6, -17], [14, -27], [38, -28], [58, -18], [62, 2], [56, 20], [38, 28], [14, 25], [-6, 17]], paso: 5},
		], c);
		trazo(x, [[20, -10], [30, 2], [30, 17]], {grosor: 3, semilla: 5});
		trazo(x, [[62, -11], [78, -13]], {grosor: 2.4, semilla: 6});
		trazo(x, [[63, 2], [80, 1]], {grosor: 2.4, semilla: 7});
		trazo(x, [[61, 13], [76, 14]], {grosor: 2.4, semilla: 8});
	},
	senala: (x, c) => {
		grupo(x, [
			dedo(46, -15, -4, 62, 2, 10.5, 7.8),
			{pts: [[-6, -19], [16, -27], [42, -29], [58, -20], [63, -4], [62, 6], [64, 14], [56, 25], [38, 30], [16, 26], [-6, 18]], paso: 5},
		], c);
		trazo(x, [[63, -2], [52, -4], [40, -1]], {grosor: 3.4, puntas: [1, 0], semilla: 5});
		trazo(x, [[62, 11], [52, 9], [42, 11]], {grosor: 3.4, puntas: [1, 0], semilla: 6});
		grupo(x, [{pts: tubo([[10, 6], [24, 13], [40, 9], [50, -2]], (t) => 10.5 - 2 * t, {puntaB: 1, paso: 4}).poli, lista: true}], {...c, sombraD: 6});
	},
	relajada: (x, c) => {
		grupo(x, [
			dedo(20, -17, -18, 42, 40, 11, 8.4),
			dedo(48, 19, 34, 36, 40, 8.8, 7),
			dedo(54, 10, 24, 44, 40, 9.4, 7.4),
			dedo(56, -1, 15, 48, 38, 9.8, 7.6),
			dedo(52, -12, 5, 46, 34, 9.8, 7.6),
			{pts: [[-6, -17], [14, -25], [38, -25], [58, -14], [62, 4], [54, 21], [36, 27], [14, 24], [-6, 17]], paso: 5},
		], c);
		trazo(x, [[60, -5], [74, 0]], {grosor: 2.4, semilla: 6});
		trazo(x, [[60, 7], [72, 13]], {grosor: 2.4, semilla: 7});
	},
	/** agarra algo: c.objeto(x) se dibuja entre la palma y los dedos */
	agarra: (x, c) => {
		grupo(x, [{pts: [[-6, -18], [14, -27], [38, -28], [54, -18], [58, 2], [52, 20], [36, 28], [14, 25], [-6, 17]], paso: 5}], c);
		if (c.objeto) { x.save(); x.translate(44, 0); c.objeto(x); x.restore(); }
		grupo(x, [
			dedo(48, 20, 30, 26, 120, 9, 8),
			dedo(54, 9, 14, 28, 130, 9.6, 8.4),
			dedo(55, -4, -2, 28, 130, 9.8, 8.4),
			dedo(50, -16, -16, 28, 130, 9.8, 8.2),
		], {...c, sombraD: 5});
		grupo(x, [dedo(20, -18, -34, 40, 70, 11, 8.6)], {...c, sombraD: 6});
	},
};

/** dibuja una mano. o: {color, sombra, escala, volteada, grosor} */
export const mano = (x, tipo, o = {}) => {
	const {escala = 1, volteada = false} = o;
	x.save();
	x.scale(escala, volteada ? -escala : escala);
	(FORMAS[tipo] || FORMAS.relajada)(x, {color: o.color, sombra: o.sombra, sombraD: 9, grosor: o.grosor ?? 5.4, objeto: o.objeto});
	x.restore();
};
export const TIPOS_DE_MANO = Object.keys(FORMAS);
