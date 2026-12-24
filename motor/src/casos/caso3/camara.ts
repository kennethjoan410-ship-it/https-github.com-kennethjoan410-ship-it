import {easeInOutCubic, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {armarCamara, filmar, golpe, p, type Pose, type Toma} from '../camara';
import {FILA} from '../lugares';
import {misterioEn} from './escenas/ciudad';
import {ABRE, AVION, AZOTA, CAE, CLIN, CORRE, type Ev, GANA, HALLAN, ENSENA, LETRAS, MAZO, PLAF, SACA, TAPA, TIJERA, TOCA, TONG} from './eventos';

/* Las tomas del caso 3. */

export {armarCamara};
let guardadas: {E: Ev; tomas: Toma[]} | null = null;

function armarTomas(E: Ev): Toma[] {
	/** la toma del grito: con ella abre y cierra el video */
	const grito = (t: number) => {
		const u = t > E.fin / 2 ? t - E.fin : t;
		const k = easeOutCubic(prog(u, -0.3, 0.4));
		return p([0.02, 1.32, lerp(4.35, 3.75, k)], [0.02, 1.16, 0.2], 44, 100);
	};
	const m = MAZO(E);
	const llega = E.pelicula + 0.1;
	const huye = E.sus2 - 0.04;
	return [
		{t: -99, dur: 0, f: grito},
		{t: E.falso - 0.06, dur: 0.14, ease: golpe, f: (t) => p([0.02, 1.28, lerp(3.25, 3.1, prog(t, E.falso, E.feisimo))], [0.02, 1.13, 0.3], 44, 90)},
		{t: E.feisimo - 0.04, dur: 0.16, ease: golpe, f: (t) => p([0.04, 1.16, lerp(2.75, 2.6, prog(t, E.feisimo, E.c2))], [0.03, 1.08, 0.4], 44, 80)},
		// 2. Nueva York
		{t: E.c2, dur: 0, f: (t) => p([-2.55, 1.2, lerp(5.9, 5.5, prog(t, E.c2, E.ano))], [-2.55, 1.72, 0], 44, 30)},
		{t: E.ano - 0.06, dur: 0.24, ease: easeInOutCubic, f: (t) => p([-2.42, 1.35, lerp(4.8, 4.5, prog(t, E.ano, E.c2b))], [-2.42, 1.45, 0], 44, 30)},
		{t: E.c2b, dur: 0, f: (t) => p([0, 1.6, lerp(5.5, 5.0, prog(t, E.c2b, PLAF(E)))], [0, 1.55, 0], 44, 30)},
		// 3. Memo y su helado
		{t: E.c3, dur: 0, f: (t) => p([-5.0, 1.45, lerp(5.2, 4.95, prog(t, E.c3, E.ven))], [-5.0, 1.2, 0.3], 44, 50)},
		{t: E.ven - 0.06, dur: 0.16, ease: golpe, f: () => p([-4.95, 1.45, 4.4], [-4.95, 1.22, 0.3], 44, 50)},
		{t: E.ami - 0.06, dur: 0.14, ease: golpe, f: (t) => p([-4.98, 1.4, lerp(3.6, 3.45, prog(t, E.ami, E.c4))], [-4.98, 1.16, 0.5], 44, 50)},
		// 4. título
		{t: E.c4, dur: 0, f: (t) => p([0.26, 1.56, lerp(5.75, 5.35, prog(t, E.c4, E.memo))], [0.26, 1.54, 3.2], 44, 40)},
		{t: E.memo - 0.14, dur: 0.18, ease: golpe, f: (t) => p([FILA[2], 1.45, lerp(5.3, 5.05, prog(t, E.memo, E.c5))], [FILA[2], 1.25, -0.3], 44, -200)},
		// 5. pista uno
		{t: E.c5, dur: 0, f: (t) => p([-0.02, 1.5, lerp(4.7, 4.5, prog(t, E.c5, E.papel))], [-0.02, 1.42, 0.6], 44, 0)},
		{t: AVION(E)[1] - 0.06, dur: 0.12, ease: golpe, f: () => p([-0.36, 1.55, 4.0], [-0.36, 1.5, 0.8], 44, -20)},
		// 6. pista dos
		{t: E.c6, dur: 0, f: (t) => p([-3.0, 1.5, lerp(6.3, 6.1, prog(t, E.c6, E.mal))], [-3.0, 1.7, 0.3], 44, -20)},
		{t: LETRAS(E)[0] - 0.05, dur: 0.14, ease: golpe, f: () => p([-3.0, 1.6, 5.8], [-3.0, 1.78, 0.3], 44, -20)},
		{t: LETRAS(E)[1] + 0.3, dur: 0.26, ease: easeInOutCubic, f: () => p([-2.86, 1.5, 5.5], [-2.86, 1.6, 0.4], 44, -20)},
		// 7. pista tres
		{t: E.c7, dur: 0, f: (t) => {
			const x = Math.min(7.72, Math.max(0.95, misterioEn(t - 0.06, E) - 0.3));
			return p([x, 1.5, 6.5], [x, 1.5, -0.2], 44, 0);
		}},
		{t: TONG(E) - 0.05, dur: 0.14, ease: golpe, f: () => p([8.12, 1.6, 4.9], [8.14, 1.5, -0.3], 44, 0)},
		// 8. diez años
		{t: E.c8, dur: 0, f: (t) => p([-0.12, 1.7, lerp(5.2, 4.9, prog(t, E.c8, E.busco))], [-0.12, 1.55, -0.2], 44, 30)},
		{t: E.diez - 0.06, dur: 0.16, ease: golpe, f: () => p([-0.1, 1.7, 5.3], [-0.1, 1.56, -0.2], 44, 30)},
		{t: CORRE(E)[1] - 0.08, dur: 0.22, ease: easeInOutCubic, f: () => p([0.2, 1.62, 4.5], [0.2, 1.48, -0.1], 44, 40)},
		// 9. la fila
		{t: E.c9, dur: 0, f: () => p([-0.02, 1.55, 5.8], [-0.02, 1.42, 3.0], 44, 90)},
		{t: E.tu - 0.04, dur: 0.12, ease: golpe, f: () => p([0.0, 1.5, 5.4], [0.0, 1.4, 3.0], 44, 70)},
		{t: E.quien - 0.14, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0, 1.7, lerp(8.8, 8.25, easeInOutSine(prog(t, E.quien, E.c10)))], [0, 1.3, -0.3], 44, 30)},
		// 10. los niños
		{t: E.c10, dur: 0, f: (t) => p([0.62, 1.15, lerp(5.4, 5.0, prog(t, E.c10, E.hallan))], [0.62, 0.98, 0], 44, 60)},
		{t: HALLAN(E) - 0.04, dur: 0.18, ease: golpe, f: (t) => p([0.78, 1.35, lerp(5.8, 5.4, prog(t, E.hallan, E.c11))], [0.78, 1.36, 0], 44, 40)},
		// 11. póker
		{t: E.c11, dur: 0, f: (t) => p([0.0, 1.2, lerp(4.75, 4.5, prog(t, E.c11, E.poker))], [0.0, 0.92, 0.3], 44, 60)},
		{t: E.poker - 0.08, dur: 0.2, ease: easeInOutCubic, f: () => p([0.12, 1.35, 5.1], [0.12, 1.08, 0], 44, 50)},
		// 12. la puerta
		{t: E.c12, dur: 0, f: () => p([0.02, 1.5, 5.0], [0.02, 1.45, -0.4], 44, 30)},
		{t: ABRE(E) - 0.03, dur: 0.14, ease: golpe, f: () => p([0.02, 1.5, 4.6], [0.02, 1.45, -0.4], 44, 30)},
		{t: ABRE(E) + 0.42, dur: 0.36, ease: easeInOutCubic, f: (t) => p([0.05, 1.1, lerp(4.4, 4.15, prog(t, E.deMas, E.setenta))], [0.05, 0.86, -0.3], 44, 40)},
		// 13. solo uno
		{t: E.c13, dur: 0, f: (t) => p([0.12, 1.35, lerp(5.4, 5.2, prog(t, E.c13, E.uno))], [0.12, 1.12, 0.3], 44, 50)},
		{t: CLIN(E) - 0.05, dur: 0.14, ease: golpe, f: () => p([0.2, 1.34, 4.9], [0.2, 1.13, 0.3], 44, 50)},
		{t: E.asi - 0.08, dur: 0.3, ease: easeInOutCubic, f: (t) => p([-0.2, 1.15, lerp(3.75, 3.5, prog(t, E.asi, E.unDolar))], [-0.2, 0.95, 0.6], 44, 50)},
		{t: E.unDolar - 0.12, dur: 0.26, ease: easeInOutCubic, f: () => p([0.2, 1.32, 4.9], [0.2, 1.1, 0.3], 44, 50)},
		// 14. la multa
		{t: E.c14, dur: 0, f: (t) => p([0.05, 1.45, lerp(5.7, 5.4, prog(t, E.c14, m[0]))], [0.05, 1.36, -0.3], 44, 40)},
		{t: m[0] - 0.03, dur: 0.14, ease: golpe, f: () => p([0.05, 1.45, 5.15], [0.05, 1.34, -0.3], 44, 40)},
		{t: m[1] - 0.03, dur: 0.14, ease: golpe, f: () => p([0.05, 1.45, 4.9], [0.05, 1.32, -0.3], 44, 40)},
		{t: m[2] - 0.03, dur: 0.14, ease: golpe, f: (t) => p([0.05, 1.42, lerp(4.65, 4.5, prog(t, m[2], E.c15))], [0.05, 1.28, -0.3], 44, 40)},
		// 15. el pago
		{t: E.c15, dur: 0, f: (t) => p([0.06, 1.35, lerp(5.0, 4.8, prog(t, E.c15, SACA(E)))], [0.06, 1.18, 0.2], 44, 40)},
		{t: SACA(E) - 0.04, dur: 0.16, ease: golpe, f: () => p([0.08, 1.32, 4.5], [0.08, 1.16, 0.3], 44, 50)},
		{t: E.estos - 0.02, dur: 0.24, ease: easeInOutCubic, f: () => p([0.06, 1.38, 4.9], [0.06, 1.18, 0.1], 44, 90)},
		// 16. el estreno
		{t: E.c16, dur: 0, f: (t) => p([0.04, 0.95, lerp(6.4, 5.6, prog(t, E.c16, llega))], [0.04, 1.5, 0], 44, 20)},
		{t: llega - 0.06, dur: 0.24, ease: easeInOutCubic, f: (t) => p([0.05, 1.05, lerp(4.75, 4.55, prog(t, llega, E.gano))], [0.05, 1.0, 0.3], 44, 40)},
		{t: E.gano, dur: 0, f: (t) => p([0.1, 1.25, lerp(6.0, 5.8, prog(t, E.gano, E.mas))], [0.1, 1.24, 0.6], 44, 30)},
		{t: GANA(E) - 0.04, dur: 0.16, ease: golpe, f: (t) => p([0.1, 1.25, lerp(5.6, 5.4, prog(t, E.mas, E.c17))], [0.1, 1.2, 0.6], 44, 30)},
		// 17. cerrado
		{t: E.c17, dur: 0, f: () => p([0.02, 1.45, 4.7], [0.02, 1.32, 0.7], 44, 0)},
		{t: E.cerrado - 0.06, dur: 0.16, ease: golpe, f: () => p([0.02, 1.45, 4.35], [0.02, 1.36, 0.7], 44, -50)},
		// 18. yo no fui
		{t: E.c18, dur: 0, f: (t) => p([-5.15, 1.4, lerp(5.0, 4.85, prog(t, E.c18, E.yoNo))], [-5.15, 1.18, 0.3], 44, 50)},
		{t: E.yoNo - 0.05, dur: 0.14, ease: golpe, f: (t) => p([-5.05, 1.38, lerp(4.35, 4.2, prog(t, E.yoNo, E.c19))], [-5.05, 1.18, 0.3], 44, 50)},
		// 19. ¿con qué pagaste?
		{t: E.c19, dur: 0.3, ease: easeOutCubic, f: (t) => p([-4.92, 1.42, lerp(4.95, 4.75, prog(t, E.c19, E.pagaste))], [-4.92, 1.2, 0.3], 44, 50)},
		{t: ENSENA(E) - 0.08, dur: 0.24, ease: easeInOutCubic, f: () => p([-5.4, 1.65, 4.0], [-5.42, 1.6, -0.1], 44, 40)},
		{t: E.helado - 0.04, dur: 0.16, ease: golpe, f: (t) => p([-5.6, 1.8, lerp(3.2, 3.05, prog(t, E.helado, E.eh))], [-5.64, 1.78, -0.2], 44, 130)},
		// 20. suscríbanse
		{t: E.eh - 0.02, dur: 0.16, ease: golpe, f: (t) => p([-4.98, 1.4, lerp(4.1, 3.9, prog(t, E.eh, E.sus1))], [-4.98, 1.2, 0.3], 44, 20)},
		{t: E.sus1 - 0.12, dur: 0.18, ease: golpe, f: (t) => p([-4.9, 1.4, lerp(4.8, 4.6, prog(t, E.sus1, huye))], [-4.9, 1.12, 0.3], 44, -70)},
		{t: huye + 0.08, dur: 0.4, ease: easeInOutCubic, f: () => p([-3.9, 1.4, 5.2], [-3.9, 1.12, 0.3], 44, -70)},
		// 21. la amenaza
		{t: E.c21, dur: 0, f: (t) => p([0.64, 1.5, lerp(5.6, 5.3, prog(t, E.c21, E.oQuedas))], [0.66, 1.4, 2.7], 44, 80)},
		{t: E.oQuedas - 0.04, dur: 0.34, ease: easeInOutCubic, f: () => p([0.92, 1.5, 5.6], [0.92, 1.2, -0.3], 44, 40)},
		{t: E.sospechoso - 0.04, dur: 0.14, ease: golpe, f: () => p([1.0, 1.5, 4.9], [1.0, 1.26, -0.3], 44, 0)},
		// otra vez el grito
		{t: E.fin - 0.3, dur: 0, f: grito},
	];
}

const sacudidas = (E: Ev): [number, number, number][] => [
	[AZOTA(E), 0.03, 7], [E.falso, 0.024, 7], [E.feisimo, 0.018, 8], [E.c2 + 0.36, 0.014, 7], [TAPA(E), 0.022, 8], [PLAF(E), 0.05, 6], [E.ami, 0.014, 8], [CAE(E)[1], 0.012, 9], [E.memo, 0.04, 6],
	[AVION(E)[1], 0.03, 8], [LETRAS(E)[0], 0.016, 8], [LETRAS(E)[1] + 0.24, 0.014, 9], [TONG(E), 0.05, 7], [CORRE(E)[1], 0.014, 8], [HALLAN(E), 0.036, 6], [E.poker, 0.016, 8],
	...TOCA(E).map((e): [number, number, number] => [e, 0.012, 11]), [ABRE(E), 0.016, 8], [CLIN(E), 0.016, 9], ...MAZO(E).map((e): [number, number, number] => [e, 0.034, 8]), [SACA(E), 0.014, 8], [E.estos + 0.46, 0.036, 8],
	[GANA(E), 0.034, 7], [TIJERA(E), 0.012, 9], [E.cerrado, 0.034, 8], [ENSENA(E), 0.014, 9], [E.helado, 0.02, 8], [E.sus1, 0.016, 8], [E.sospechoso, 0.035, 8],
];

export function poseEn(t: number, E: Ev): Pose {
	if (!guardadas || guardadas.E !== E) guardadas = {E, tomas: armarTomas(E)};
	return filmar(guardadas.tomas, sacudidas(E), t, E.fin);
}
