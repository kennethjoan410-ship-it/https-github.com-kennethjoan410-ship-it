import {easeInOutCubic, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {armarCamara, filmar, golpe, p, type Pose, type Toma} from '../camara';
import {FILA} from '../lugares';
import {type Ev, SALTOS, TRUENA} from './eventos';
import {ATERRIZA} from './escenas/foto';

/* Las tomas del caso 2. */

export {armarCamara};
let guardadas: {E: Ev; tomas: Toma[]} | null = null;

function armarTomas(E: Ev): Toma[] {
	/** la toma del grito: con ella abre y cierra el video */
	const grito = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const k = easeOutCubic(prog(u, -0.3, 0.3));
		return p([-0.1, 1.5, lerp(4.9, 4.25, k)], [-0.14, 1.42, 0], 44, 110);
	};
	const s = SALTOS(E);
	return [
		{t: -99, dur: 0, f: grito},
		{t: E.mona - 0.08, dur: 0.22, ease: golpe, f: (t) => p([0.02, 1.6, lerp(5.2, 5.0, prog(t, E.mona, E.no))], [0, 1.52, -0.2], 44, 110)},
		{t: E.no - 0.06, dur: 0.14, ease: golpe, f: () => p([-0.3, 1.5, 3.9], [-0.34, 1.36, 0], 44, 110)},
		// 2. el guardia dormido y su sueño
		{t: E.c2, dur: 0, f: (t) => p([-0.62, 1.3, lerp(3.95, 3.65, prog(t, E.c2, E.foto))], [-0.64, 1.08, -0.3], 44, 60)},
		{t: E.foto, dur: 0, f: (t) => p([0.17, 1.4, lerp(5.35, 5.0, prog(t, E.foto, E.c3))], [0.17, 1.25, -0.2], 44, 50)},
		// 3. París y el museo
		{t: E.c3, dur: 0, f: (t) => p([0.05, 1.0, lerp(7.4, 6.9, prog(t, E.c3, E.ano))], [0.05, 2.15, 0], 44, 20)},
		{t: ATERRIZA(E) - 0.12, dur: 0.3, ease: easeInOutCubic, f: (t) => p([0.12, 1.2, lerp(6.0, 5.6, prog(t, E.paris, E.c3b))], [0.12, 1.62, 0.3], 44, 30)},
		{t: E.c3b, dur: 0, f: (t) => p([lerp(0.26, 0.32, prog(t, E.c3b, E.dia)), 1.6, lerp(6.3, 5.95, prog(t, E.c3b, E.cuenta))], [lerp(0.26, 0.32, prog(t, E.c3b, E.dia)), 1.5, -0.4], 44, 60)},
		{t: E.cuenta - 0.16, dur: 0.28, ease: easeInOutCubic, f: (t) => p([0.08, 1.5, lerp(5.0, 4.8, prog(t, E.cuenta, E.robo))], [0.08, 1.35, -0.3], 44, 60)},
		{t: E.robo - 0.08, dur: 0.14, ease: golpe, f: () => p([-0.3, 1.42, 4.0], [-0.34, 1.3, -0.3], 44, 60)},
		// 4. Memo posando
		{t: E.c4, dur: 0, f: (t) => p([0, 1.55, lerp(5.1, 4.8, prog(t, E.c4, E.ven))], [0, 1.5, -0.6], 44, 50)},
		{t: E.ven - 0.06, dur: 0.18, ease: golpe, f: () => p([0, 1.65, 3.7], [0, 1.64, -1], 44, 60)},
		{t: E.ami - 0.06, dur: 0.14, ease: golpe, f: (t) => p([0, 1.72, lerp(2.7, 2.55, prog(t, E.ami, E.c5))], [0, 1.78, -1.1], 44, 60)},
		// 5. título
		{t: E.c5, dur: 0, f: (t) => p([0.26, 1.56, lerp(5.75, 5.35, prog(t, E.c5, E.memo))], [0.26, 1.54, 3.2], 44, 40)},
		{t: E.memo - 0.14, dur: 0.18, ease: golpe, f: (t) => p([FILA[2], 1.45, lerp(5.3, 5.05, prog(t, E.memo, E.c6))], [FILA[2], 1.25, -0.3], 44, -200)},
		// 6. pista uno
		{t: E.c6, dur: 0, f: (t) => p([-0.5, 1.6, lerp(4.3, 4.0, prog(t, E.c6, s[1]))], [-0.5, 1.42, 0.3], 44, 40)},
		{t: s[1] - 0.12, dur: 0.32, ease: easeInOutCubic, f: (t) => p([-0.42, 1.55, lerp(5.1, 4.8, prog(t, s[1], E.conUna))], [-0.42, 1.2, -0.2], 44, 60)},
		{t: E.conUna - 0.08, dur: 0.3, ease: easeInOutCubic, f: () => p([0.0, 1.35, 3.7], [0.0, 1.16, -0.2], 44, 40)},
		{t: E.huella - 0.06, dur: 0.16, ease: golpe, f: (t) => p([0.12, 1.3, lerp(3.2, 3.08, prog(t, E.huella, E.c7))], [0.12, 1.12, -0.2], 44, 50)},
		// 7. pista dos
		{t: E.c7, dur: 0, f: (t) => p([3.52, 1.45, lerp(4.2, 3.9, prog(t, E.c7, E.cerrada))], [3.5, 1.24, -0.6], 44, 40)},
		{t: TRUENA(E) - 0.04, dur: 0.14, ease: golpe, f: () => p([3.4, 1.42, 3.3], [3.38, 1.24, -0.5], 44, 40)},
		{t: E.yUn - 0.06, dur: 0.3, ease: easeInOutCubic, f: (t) => p([3.95, 1.45, lerp(4.7, 4.4, prog(t, E.yUn, E.abrio))], [3.95, 1.2, -0.5], 44, 40)},
		{t: E.abrio - 0.04, dur: 0.16, ease: golpe, f: () => p([3.85, 1.45, 4.7], [3.85, 1.25, -0.6], 44, 40)},
		// 8. el plomero
		{t: E.c8, dur: 0, f: (t) => p([3.9, 1.45, lerp(4.5, 4.25, prog(t, E.c8, E.aqui))], [3.88, 1.2, 0], 44, 60)},
		{t: E.aqui - 0.05, dur: 0.14, ease: golpe, f: () => p([4.06, 1.5, 3.9], [4.04, 1.28, 0.1], 44, 60)},
		// 9. Picasso
		{t: E.c9, dur: 0, f: (t) => p([-0.1, 1.55, lerp(5.6, 5.35, prog(t, E.c9, E.pablo))], [-0.1, 1.5, 1.4], 44, 60)},
		{t: E.pablo - 0.2, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0, 1.4, lerp(5.0, 4.8, prog(t, E.pablo, E.picasso))], [0, 1.3, 0], 44, 60)},
		{t: E.picasso - 0.06, dur: 0.14, ease: golpe, f: () => p([0.02, 1.35, 3.8], [0.0, 1.16, 0.1], 44, 60)},
		{t: E.c10, dur: 0, f: (t) => p([-0.44, 1.4, lerp(3.5, 3.35, prog(t, E.c10, E.si))], [-0.46, 1.18, 0.2], 44, 60)},
		{t: E.si - 0.08, dur: 0.3, ease: easeInOutCubic, f: () => p([-0.1, 1.42, 4.5], [-0.1, 1.2, 0], 44, 60)},
		{t: E.pinto - 0.06, dur: 0.18, ease: golpe, f: (t) => p([0.27, 1.45, lerp(5.45, 5.25, prog(t, E.pinto, E.c11))], [0.27, 1.25, 0], 44, 50)},
		{t: E.c11, dur: 0, f: (t) => p([0.12, 1.4, lerp(5.0, 4.6, prog(t, E.c11, E.inocente))], [0.12, 1.25, 0.1], 44, 40)},
		{t: E.inocente - 0.06, dur: 0.16, ease: golpe, f: () => p([0.05, 1.35, 4.3], [0.04, 1.2, 0.1], 44, 40)},
		// 12. la fila
		{t: E.c12, dur: 0, f: () => p([-0.02, 1.55, 5.8], [-0.02, 1.42, 3.0], 44, 90)},
		{t: E.tu - 0.04, dur: 0.12, ease: golpe, f: () => p([0.0, 1.5, 5.4], [0.0, 1.4, 3.0], 44, 70)},
		{t: E.quien - 0.14, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0, 1.7, lerp(8.8, 8.25, easeInOutSine(prog(t, E.quien, E.c13)))], [0, 1.3, -0.3], 44, 30)},
		// 13. el tren y la venta
		{t: E.c13, dur: 0, f: (t) => p([-0.3, 1.6, lerp(6.6, 6.1, prog(t, E.c13, E.italia))], [-0.3, 1.9, 0], 44, 40)},
		{t: E.italia - 0.06, dur: 0.18, ease: golpe, f: () => p([-0.02, 1.5, 4.2], [-0.02, 1.62, 0], 44, 40)},
		{t: E.c13b, dur: 0, f: (t) => p([0.06, 1.35, lerp(4.5, 4.3, prog(t, E.c13b, E.vender))], [0.06, 1.12, 0], 44, 50)},
		{t: E.vender - 0.12, dur: 0.18, ease: golpe, f: () => p([0.0, 1.32, 4.0], [0.0, 1.08, 0.1], 44, 50)},
		{t: E.cuadro - 0.1, dur: 0.2, ease: golpe, f: () => p([0.06, 1.35, 4.2], [0.06, 1.12, 0], 44, 50)},
		// 14. el culpable
		{t: E.c14, dur: 0, f: (t) => p([0.02, 1.2, lerp(3.5, 3.3, prog(t, E.c14, E.peruggia))], [0.02, 1.02, 0.4], 44, 40)},
		{t: E.peruggia - 0.06, dur: 0.12, ease: golpe, f: () => p([0.02, 1.2, 3.0], [0.02, 1.0, 0.4], 44, 40, 0.05)},
		{t: E.c14b, dur: 0, f: (t) => p([-0.36, 1.55, lerp(4.4, 4.1, prog(t, E.c14b, E.protegia))], [-0.38, 1.5, -1.2], 44, 40)},
		{t: E.protegia - 0.12, dur: 0.2, ease: golpe, f: () => p([-0.31, 1.75, 2.85], [-0.33, 1.72, -1.4], 44, 50)},
		// 15. a su casa
		{t: E.c15, dur: 0, f: (t) => p([0.12, 1.3, lerp(4.0, 3.8, prog(t, E.c15, E.casa))], [0.12, 1.12, 0.1], 44, 60)},
		{t: E.casa - 0.05, dur: 0.14, ease: golpe, f: () => p([0.13, 1.28, 3.55], [0.12, 1.07, 0.2], 44, 60)},
		// 16. el baúl
		{t: E.c16, dur: 0, f: (t) => p([0.27, 1.45, lerp(4.9, 4.6, prog(t, E.c16, E.yLa))], [0.27, 1.2, 0.2], 44, 40)},
		{t: E.tenia - 0.1, dur: 0.26, ease: easeInOutCubic, f: () => p([0.0, 1.45, 4.6], [0.0, 1.15, 0.2], 44, 40)},
		{t: E.baul - 0.06, dur: 0.16, ease: golpe, f: (t) => p([0.05, 1.38, lerp(4.35, 4.15, prog(t, E.baul, E.c17))], [0.03, 1.1, 0.1], 44, 40)},
		// 17 y 18. caso cerrado
		{t: E.c17, dur: 0, f: () => p([-0.2, 1.62, 4.9], [-0.2, 1.58, -0.6], 44, 30)},
		{t: E.cerrado - 0.06, dur: 0.16, ease: golpe, f: () => p([-0.18, 1.62, 4.4], [-0.18, 1.6, -0.6], 44, 30)},
		{t: E.c18, dur: 0, f: (t) => p([0, 0.85, lerp(3.7, 3.5, prog(t, E.c18, E.yoNo))], [0, 1.25, 0.2], 44, 60)},
		{t: E.yoNo - 0.05, dur: 0.14, ease: golpe, f: (t) => p([0, 0.85, lerp(3.2, 3.05, prog(t, E.yoNo, E.c19))], [0, 1.22, 0.2], 44, 60)},
		// 19. la camisa
		{t: E.c19, dur: 0.36, ease: easeOutCubic, f: () => p([-0.12, 1.5, 4.7], [-0.12, 1.42, 0], 44, 50)},
		{t: E.llevas - 0.06, dur: 0.24, ease: easeInOutCubic, f: () => p([-0.05, 1.35, 4.0], [-0.05, 1.15, 0.1], 44, 60)},
		{t: E.camisa - 0.06, dur: 0.14, ease: golpe, f: () => p([0.24, 1.15, 2.9], [0.26, 0.95, 0.2], 44, 60)},
		{t: E.eh, dur: 0.16, ease: golpe, f: (t) => p([0.0, 1.4, lerp(4.5, 4.3, prog(t, E.eh, E.sus1))], [0.0, 1.2, 0.1], 44, 20)},
		{t: E.sus1 - 0.12, dur: 0.18, ease: golpe, f: (t) => p([0.08, 1.4, lerp(4.75, 4.5, prog(t, E.sus1, E.c21))], [0.08, 1.12, 0.1], 44, -70)},
		// 21. la amenaza
		{t: E.c21, dur: 0, f: (t) => p([0.64, 1.5, lerp(5.6, 5.3, prog(t, E.c21, E.oQuedas))], [0.66, 1.4, 2.7], 44, 80)},
		{t: E.oQuedas - 0.04, dur: 0.34, ease: easeInOutCubic, f: () => p([0.92, 1.5, 5.6], [0.92, 1.2, -0.3], 44, 40)},
		{t: E.sospechoso - 0.04, dur: 0.14, ease: golpe, f: () => p([1.08, 1.5, 4.7], [1.08, 1.26, -0.3], 44, 60)},
		// otra vez el grito
		{t: E.fin - 0.3, dur: 0, f: grito},
	];
}

const sacudidas = (E: Ev): [number, number, number][] => [
	[0.02, 0.024, 5], [E.no, 0.022, 8], [E.robo, 0.022, 7], [ATERRIZA(E), 0.02, 8], [E.ven, 0.012, 8], [E.memo, 0.04, 6], ...SALTOS(E).slice(1).map((e): [number, number, number] => [e, 0.014, 9]), [TRUENA(E), 0.03, 8],
	[E.abrio, 0.02, 8], [E.picasso, 0.014, 8], [E.pinto, 0.016, 8], [E.inocente, 0.022, 9], [E.vender, 0.016, 8], [E.cuadro, 0.02, 7], [E.peruggia, 0.04, 7], [E.casa, 0.012, 8], [E.baul, 0.034, 7], [E.cerrado, 0.032, 8],
	[E.camisa, 0.016, 9], [E.eh, 0.02, 8], [E.sus1, 0.016, 8], [E.sospechoso, 0.035, 8],
];

export function poseEn(t: number, E: Ev): Pose {
	if (!guardadas || guardadas.E !== E) guardadas = {E, tomas: armarTomas(E)};
	return filmar(guardadas.tomas, sacudidas(E), t, E.fin);
}
