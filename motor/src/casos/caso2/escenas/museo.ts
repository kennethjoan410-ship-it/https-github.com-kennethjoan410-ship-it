import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {crearConfeti} from '../../../coco/efectos';
import {clamp, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog} from '../../../util';
import {horaEn, LADRON, LIMPIA} from '../eventos';
import {marcoDorado} from '../gioconda';
import {HUECO} from '../lugares';
import {A, brinco, entra, type Escena, G, type Mesa, OK, PU, SE, SO, TINTAS, vibra} from '../mesa';
import {Arana, banqueta, paleta, pincel, trapo, Vidrio} from '../utileria';

/* Todo lo que pasa en la sala del museo: el grito, el guardia dormido, el día que nadie se dio cuenta, Memo en el
   marco, el recuerdo del vidrio, el cuadro que regresa… y la camisa cuadrada. */

type Sala = ReturnType<Mesa['lugares']['galeria']>;
/** deja la sala lista: dónde va la banqueta, qué hora es y si ya está el cuadro */
const arregla = (s: Sala, o: {bx?: number; hora?: number; cuadro?: boolean; cuerda?: boolean} = {}) => {
	s.banqueta.visible = o.bx !== undefined;
	s.banqueta.position.set(o.bx ?? 0, 0, -0.42);
	s.hueco.visible = !o.cuadro;
	s.cuerda.visible = o.cuerda ?? true;
	return s.cielo(o.hora ?? 0.05);
};
/** algo que salió volando: sube, da vueltas y se queda en el piso */
const vuela = (g: THREE.Object3D, t: number, t0: number, de: [number, number, number], v: [number, number], gira: number, piso = 0.05) => {
	const u = Math.max(0, t - t0);
	const cae = (v[1] + Math.sqrt(v[1] * v[1] + 2 * 9 * (de[1] - piso))) / 9;
	const k = Math.min(u, cae);
	g.position.set(de[0] + v[0] * k, Math.max(piso, de[1] + v[1] * k - 4.5 * k * k), de[2]);
	g.rotation.z = gira * k;
};
export const GX = -1.12;

/** 1. «¡La Mona Lisa… no está!» */
export function escenaGrito(o: Mesa): Escena {
	const {E, act, pintor} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const pal = paleta(TINTAS, 1.5);
	const pin = pincel(TINTAS, '#FF5D6E', 1.5);
	extra.add(pal, pin);
	const a = {
		p: act(pintor, -0.8, E.c2 + 0.2, [
			{t: -0.8, corte: true, q: {x: -0.48, z: 0.4, manoI: [-0.33, 0.36], manoD: [0.33, 0.36], formaI: A, formaD: A, ojos: 'susto', boca: 1, anchoBoca: 0.13, gesto: -0.6, cejas: 0.9, cejasSuben: 1, curva: -0.1, tiembla: 1}},
			{t: 0.1, d: 0.05, q: {boca: 0}},
			{t: E.mona + 0.04, d: 0.08, v: 1.4, q: {manoD: [0.42, 0.24], formaD: SE, manoI: [-0.24, 0.32], mira: 0.7, pupila: [1, 0.7], cabeza: -0.1, tronco: -0.06, curva: 0, tiembla: 0.5}},
			{t: E.no - 0.24, d: 0.1, q: {mira: 0, pupila: [0, 0], cabeza: 0, manoD: [0.2, 0.02], formaD: A, manoI: [-0.2, 0.02], tronco: 0, curva: 0.08}},
			{t: E.no - 0.05, d: 0.05, v: 1.8, q: {manoI: [-0.13, 0.16], manoD: [0.13, 0.16], formaI: A, formaD: A, codoI: [-1, 0.1], codoD: [1, 0.1], curva: -0.14, tiembla: 1, gesto: -0.8, hombros: 0.04}},
		], 'A'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			arregla(lugar);
			const susto = Math.max(1 - 0.75 * prog(t, 0.3, 0.7), prog(t, E.no - 0.06, E.no + 0.04));
			lugar.miran(-0.4, 1.35, susto, t);
			const b1 = brinco(t, -0.42, 0.62);
			const b2 = brinco(t, E.no - 0.06, E.no + 0.4);
			pintor.vuela(0.55 * b1 + 0.3 * b2, 0.5 * Math.sin(t * 8) * (b1 + b2), 0.06 * b1);
			const q = a.p.en(t);
			pintor.poner({...q, y: 0.09 * brinco(t, E.no - 0.05, E.no + 0.22)}, c);
			vuela(pal, t, -0.44, [-0.86, 1.45, 0.45], [-0.3, 3.0], 7);
			vuela(pin, t, -0.4, [-0.16, 1.5, 0.5], [0.62, 3.3], -13);
		},
	};
}

/** 2. «Tranquilo… le están tomando fotos.» */
export function escenaGuardia(o: Mesa): Escena {
	const {E, act, guardia, pintor, burbuja} = o;
	const lugar = o.lugares.galeria();
	const a = {
		g: act(guardia, E.c2 - 0.3, E.foto + 0.2, [
			{t: E.c2 - 0.3, corte: true, q: {x: GX, z: -0.12, baja: 0.1, pieI: [-0.2, 0], pieD: [0.2, 0], ojos: 'dormido', cabeza: 0.24, tronco: 0.05, manoI: [0.12, -0.27], manoD: [-0.1, -0.23], formaI: G, formaD: G, codoI: [-1, -0.2], codoD: [1, -0.2], gesto: 0.4}},
			{t: E.tranquilo + 0.1, d: 0.06, v: 1.3, q: {ojoI: 'medio', ojoD: 'dormido', cabeza: 0.06, manoD: [0.27, 0.2], formaD: A, giroD: 0.2, tronco: 0}},
			{t: E.tranquilo + 0.4, d: 0.12, q: {manoD: [0.3, 0.02], ojoD: 'medio'}},
			{t: E.tranquilo + 0.68, d: 0.12, q: {manoD: [0.28, 0.18]}},
			{t: E.tranquilo + 0.96, d: 0.12, q: {manoD: [0.3, 0.03], mira: 0.5, pupila: [0.8, 0]}},
			{t: E.foto - 0.24, d: 0.08, v: 1.3, q: {manoD: [0.2, 0.3], formaD: SE, giroD: 0, cabeza: -0.08, cejasSuben: 0.9, gesto: 0.9, mira: 0.2, pupila: [0.3, 0.9]}},
		], 'O'),
		p: act(pintor, E.c2 - 0.3, E.foto + 0.2, [
			{t: E.c2 - 0.3, corte: true, q: {x: -0.24, z: -0.4, manoD: [0.27, 0.34], formaD: SE, manoI: [-0.47, -0.12], formaI: A, mira: -0.7, pupila: [-1, -0.1], cejas: 0.9, cejasSuben: 0.8, ojos: 'susto', gesto: -0.7, tiembla: 0.8, boca: 0.5}},
			{t: E.tranquilo + 0.24, d: 0.08, q: {manoD: [0.4, 0.1], tronco: -0.08, boca: 0.2}},
			{t: E.tranquilo + 0.62, d: 0.08, q: {manoD: [0.32, 0.34], tronco: 0.05, boca: 0.6}},
			{t: E.tranquilo + 1.0, d: 0.1, q: {manoD: [0.14, 0.05], formaD: A, manoI: [-0.14, 0.05], boca: 0.1, ojos: 'normal', cabeza: -0.1, gesto: -0.3, mira: -0.3, pupila: [-0.4, 0.7]}},
		]),
	};
	return {
		lugar,
		poner(t, c) {
			arregla(lugar, {bx: GX});
			lugar.miran(GX, 1.1, 0, t);
			guardia.poner(a.g.en(t), c);
			guardia.habla(o.abreBoca('O', t), t);
			guardia.vuela(0.05 * brinco(t, E.tranquilo + 0.08, E.tranquilo + 0.3), 0.16 * prog(t, E.tranquilo + 0.1, E.tranquilo + 0.2));
			burbuja.poner(t < E.tranquilo + 0.08 ? 0.9 + 0.35 * Math.sin((t - E.c2) * 9) : 0, 0.05, -0.04);
			pintor.vuela(0, 0.12);
			pintor.poner(a.p.en(t), c);
		},
	};
}

/** 4. pasó más de un día: sol, luna, la que limpia, uno de bata… y el guardia dormido */
export const BX = -0.74;
export function escenaTiempo(o: Mesa): Escena {
	const {E, act, guardia, peruggia, limpiadora, pintor, burbuja, X} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const ar = new Arana(TINTAS);
	extra.add(ar.g);
	const [l0, l1] = LADRON(E);
	const [m0, m1] = LIMPIA(E);
	const desp = E.cuenta - 0.1;
	const a = {
		g: act(guardia, E.c3b - 0.3, E.c4 + 0.2, [
			{t: E.c3b - 0.3, corte: true, q: {x: BX, z: -0.34, baja: 0.1, pieI: [-0.2, 0], pieD: [0.2, 0], ojos: 'dormido', cabeza: 0.24, tronco: 0.05, manoI: [0.12, -0.27], manoD: [-0.1, -0.23], formaI: G, formaD: G, codoI: [-1, -0.2], codoD: [1, -0.2], gesto: 0.4}},
			{t: E.dia, d: 0.2, q: {cabeza: -0.2, tronco: -0.05}},
			{t: desp, d: 0.06, v: 1.4, q: {ojos: 'normal', ojoI: 'medio', cabeza: 0, tronco: 0, cejasSuben: 0.4, gesto: 0}},
			{t: E.cuenta + 0.16, d: 0.08, q: {ojoI: 'normal', mira: 0.8, pupila: [1, 0.8], cejasSuben: 0.9, cabeza: -0.12}},
			{t: E.robo - 0.07, d: 0.05, v: 1.8, q: {baja: 0, pieI: [-0.14, 0], pieD: [0.14, 0], ojoI: 'susto', ojos: 'susto', mira: 0, pupila: [0, 0], cabeza: 0, manoI: [-0.36, 0.28], manoD: [0.36, 0.28], formaI: A, formaD: A, codoI: [-1, -0.35], codoD: [1, -0.35], boca: 0.9, anchoBoca: 0.1, gesto: -0.7, hombros: 0.05, tiembla: 1}},
		]),
		l: act(peruggia, l0 - 0.3, l1 + 0.2, [{t: l0 - 0.3, corte: true, q: {manoI: [0.1, -0.16], manoD: [0.02, -0.3], formaI: A, formaD: A, codoI: [-1, 0], codoD: [1, 0], hombros: 0.05, tronco: 0.08, mira: 0.4}}, {t: l0 + 0.3, d: 0.1, q: {mira: -0.6}}, {t: l0 + 0.52, d: 0.1, q: {mira: 0.6}}], undefined, [{t0: l0, t1: l1, de: [0.25, -0.62], a: [2.45, -0.55], puntillas: 1, paso: 0.34, alto: 0.09}]),
		s: act(limpiadora, m0 - 0.3, m1 + 0.2, [{t: m0 - 0.3, corte: true, q: {manoD: [0.12, 0.34], formaD: SO, manoI: [-0.16, -0.1], formaI: PU, codoI: [-1, 0], gesto: 0.9, ojos: 'feliz', cabeza: 0.08}}], undefined, [{t0: m0, t1: m1, de: [-0.42, -0.72], a: [2.5, -0.6], paso: 0.3, alto: 0.05}]),
		p: act(pintor, E.cuenta - 0.7, E.c4 + 0.2, [
			{t: E.cuenta - 0.7, corte: true, q: {manoI: [-0.34, 0.24], manoD: [0.3, 0.26], formaI: A, formaD: A, ojos: 'susto', boca: 0.7, gesto: -0.6, mira: -0.6, cejas: 0.8}},
			{t: E.cuenta + 0.12, d: 0.06, v: 1.5, q: {manoI: [-0.42, 0.22], formaI: SE, manoD: [0.24, -0.06], formaD: PU, codoD: [1, 0.1], ojos: 'normal', cejas: -0.7, pupila: [-1, -0.1], boca: 0.2, tronco: -0.05}},
			{t: E.robo - 0.02, d: 0.06, q: {manoI: [-0.4, 0.32], boca: 0.7, tronco: 0.04}},
		], undefined, [{t0: E.cuenta - 0.5, t1: E.cuenta + 0.1, de: [2.4, -0.1], a: [0.86, -0.1], corre: 1, paso: 0.5}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const h = horaEn(t, E);
			arregla(lugar, {bx: BX, hora: 0.05 + h});
			const alarma = prog(t, E.robo - 0.06, E.robo + 0.04);
			const enL = t > l0 && t < l1;
			const ve = enL ? lerp(0.25, 2.45, prog(t, l0, l1)) : t > m0 && t < m1 ? lerp(-0.4, 2.5, prog(t, m0, m1)) : BX;
			lugar.miran(ve, 1.1, alarma, t);
			const q = a.g.en(t);
			guardia.poner({...q, y: 0.2 * brinco(t, E.robo - 0.05, E.robo + 0.26)}, c);
			const duerme = t < desp;
			const ronca = 0.5 + 0.5 * Math.sin(t * 17);
			guardia.habla(duerme ? 0.7 * ronca : alarma, t);
			const g = brinco(t, E.robo - 0.05, E.robo + 0.42);
			guardia.vuela(0.44 * g, 0.7 * g * Math.sin(t * 13), 0.04 * g);
			burbuja.poner(duerme ? 0.55 + 0.75 * ronca : 0, 0.05, -0.04);
			// la arañita baja mientras duerme y se va cuando despierta
			const baja = easeInOutSine(prog(t, E.mas - 0.2, E.cuenta - 0.1)) - easeOutCubic(prog(t, E.cuenta + 0.12, E.robo - 0.1));
			ar.poner(BX + 0.42, lerp(3.4, 1.34, baja), -0.25, t, prog(t, E.dia + 0.3, E.dia + 0.5));
			if (enL) {
				peruggia.misterio.visible = true;
				peruggia.carga(true);
				peruggia.poner(a.l.en(t), c);
			}
			if (t > m0 && t < m1) {
				X.plumero.visible = true;
				const w = a.s.en(t);
				limpiadora.poner({...w, manoD: [0.14 + 0.09 * Math.sin(t * 34), 0.36 + 0.05 * Math.cos(t * 34)], objD: 0.35 * Math.sin(t * 34)}, c);
			}
			if (t > E.cuenta - 0.5) {
				pintor.vuela(0.1 * brinco(t, E.cuenta + 0.02, E.cuenta + 0.24), 0.08);
				pintor.poner(a.p.en(t), c);
			}
		},
	};
}

/** 5. «¿Y por qué me ven a MÍ?»: Memo está posando en el hueco */
export function escenaPose(o: Mesa): Escena {
	const {E, act, memo, guardia, pintor} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const alto = 0.62;
	const banco = banqueta(TINTAS, alto - 0.04, 0.6, '#E8505B');
	banco.position.set(0, 0, -1.36);
	const marco = marcoDorado(TINTAS);
	marco.scale.setScalar(1.24);
	extra.add(banco, marco);
	const a = {
		m: act(memo, E.c4 - 0.3, E.c5 + 0.2, [
			{t: E.c4 - 0.3, corte: true, q: {x: 0, z: -1.34, y: alto, manoI: [0.16, -0.3], manoD: [-0.1, -0.26], formaI: G, formaD: G, codoI: [-1, -0.1], codoD: [1, -0.1], ojos: 'medio', gesto: 0.7, mira: 0, pupila: [0, 0]}},
			{t: E.c4 + 0.18, d: 0.05, q: {pupila: [-1, -0.5]}},
			{t: E.c4 + 0.42, d: 0.05, q: {pupila: [1, -0.5], gesto: 0.3}},
			{t: E.ven - 0.05, d: 0.06, v: 1.6, q: {ojos: 'susto', pupila: [0, 0], manoI: [-0.27, 0.05], manoD: [0.27, 0.05], formaI: A, formaD: A, codoI: [-1, -0.4], codoD: [1, -0.4], hombros: 0.05, gesto: -0.5, cejas: 0.9, cejasSuben: 1}},
			{t: E.ami - 0.05, d: 0.05, v: 1.7, q: {manoI: [-0.03, -0.09], manoD: [0.03, -0.09], formaI: SE, formaD: SE, giroI: -0.5, giroD: 0.5, codoI: [-1, 0.05], codoD: [1, 0.05], cabeza: 0.16, hombros: 0.02}},
		], 'M'),
		g: act(guardia, E.c4 - 0.3, E.c5 + 0.2, [
			{t: E.c4 - 0.3, corte: true, q: {x: -0.92, z: -0.35, mira: 0.7, pupila: [1, 0.8], manoD: [0.1, -0.05], formaD: PU, codoD: [1, 0], manoI: [-0.18, -0.12], formaI: PU, codoI: [-1, 0.1], cejas: -0.7, gesto: -0.6, cabeza: -0.08}},
			{t: E.c4 + 0.3, d: 0.08, q: {cabeza: 0.1, tronco: 0.06, ojoI: 'medio'}},
			{t: E.ami - 0.02, d: 0.06, v: 1.4, q: {manoD: [0.34, 0.24], formaD: SE, ojoI: 'normal', tronco: 0}},
		]),
		p: act(pintor, E.c4 - 0.3, E.c5 + 0.2, [
			{t: E.c4 - 0.3, corte: true, q: {x: 0.95, z: -0.3, mira: -0.7, pupila: [-1, 0.8], manoI: [-0.06, 0.12], formaI: PU, codoI: [-1, -0.3], manoD: [0.18, -0.12], formaD: PU, codoD: [1, 0.1], cejas: -0.6, gesto: -0.5, cabeza: 0.1}},
			{t: E.ven, d: 0.07, v: 1.4, q: {manoI: [-0.36, 0.24], formaI: SE, codoI: [-1, -0.35], tronco: -0.06, boca: 0.4}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			arregla(lugar, {cuadro: true, cuerda: false});
			lugar.miran(0, 1.8, 0.0, t);
			memo.posa(true);
			memo.chueca(easeOutBack(prog(t, E.ven - 0.02, E.ven + 0.18), 2.4) * (0.75 + 0.35 * prog(t, E.ami, E.ami + 0.1)));
			memo.suelo = alto;
			memo.poner({...a.m.en(t), y: alto + 0.05 * brinco(t, E.ven - 0.04, E.ven + 0.16)}, c);
			marco.position.set(0, 1.78, -1.02);
			marco.rotation.z = 0.07 * easeOutBack(prog(t, E.ven, E.ven + 0.16), 3) + 0.05 * vibra(t, E.ven, 6, 24);
			guardia.poner(a.g.en(t), c);
			pintor.poner(a.p.en(t), c);
		},
	};
}

/** 14. el recuerdo: Peruggia le pone el vidrio y ella toca por dentro */
export function escenaVidrio(o: Mesa): Escena {
	const {E, act, peruggia, lisa} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const alto = 0.4;
	const banco = banqueta(TINTAS, alto - 0.04, 0.5, '#4F9DF0');
	banco.position.set(-0.86, 0, -1.2);
	const v = new Vidrio(TINTAS);
	v.huella.visible = false;
	const brillos = new Destellos(16, 44, 0.9, 1.1, '#FFFFFF');
	const tr = trapo(TINTAS);
	extra.add(banco, v.g, brillos.c.mesh, tr);
	const llega = E.vidrio2 + 0.16;
	const a = {
		v: act(peruggia, E.c14b - 0.3, E.c15 + 0.2, [
			{t: E.c14b - 0.3, corte: true, q: {x: -0.86, z: -1.14, y: alto, mira: 0.6, pupila: [1, 0.4], gesto: 0.9, manoI: [-0.19, -0.13], manoD: [0.32, 0.22], formaI: PU, formaD: G, codoI: [-1, 0.1]}},
			{t: llega + 0.1, d: 0.1, q: {manoI: [-0.19, -0.13], formaI: PU, codoI: [-1, 0.1], manoD: [0.42, 0.2], formaD: A}},
			{t: E.protegia - 0.3, d: 0.1, v: 1.3, q: {manoD: [0.22, 0.2], formaD: OK, mira: 0, pupila: [0, 0], ojos: 'feliz', gesto: 1, cabeza: 0.1}},
			{t: E.protegia + 0.14, d: 0.08, q: {mira: 0.7, pupila: [1, 0.5], ojos: 'normal', cejasSuben: 1, cabeza: -0.08, manoD: [0.2, 0.1], formaD: A}},
		]),
		l: act(lisa, E.c14b - 0.3, E.c15 + 0.2, [
			{t: E.c14b - 0.3, corte: true, q: {mira: -0.8, pupila: [-1, 0], gesto: 0.6}},
			{t: E.vidrio2 - 0.1, d: 0.08, q: {mira: -0.3, pupila: [-0.6, 0], ojos: 'susto', gesto: -0.1}},
			{t: llega + 0.12, d: 0.08, q: {mira: 0, pupila: [0, 0], ojos: 'medio', gesto: 0}},
			{t: E.protegia - 0.24, d: 0.07, v: 1.4, q: {ojos: 'normal', pupila: [0.4, 0.2], manoD: [-0.02, 0.22], formaD: PU, codoD: [1, -0.6]}},
			{t: E.protegia + 0.42, d: 0.08, q: {ojos: 'feliz', gesto: 1, manoD: [0.05, 0.2], formaD: A}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			arregla(lugar, {cuadro: true, cuerda: false});
			lugar.miran(0, 1.8, 0.3 * prog(t, llega, llega + 0.1) * (1 - prog(t, llega + 0.3, llega + 0.5)), t);
			const toca = t > E.protegia - 0.14 && t < E.protegia + 0.36 ? Math.max(0, Math.sin((t - E.protegia + 0.14) * 25)) : 0;
			const l = a.l.en(t);
			lisa.poner({...l, x: HUECO.x, y: HUECO.y, z: HUECO.z + 0.06, giro: 0.02 * vibra(t, llega, 8, 30), manoD: l.manoD ? [l.manoD[0] + 0.02 * toca, l.manoD[1] - 0.05 * toca] : undefined}, c);
			const k = easeOutCubic(prog(t, E.c14b + 0.24, llega));
			v.g.position.set(lerp(-0.42, 0, k), HUECO.y + 0.1 * (1 - k) + 0.02 * Math.sin(t * 8) * (1 - k), HUECO.z + 0.27);
			v.g.rotation.z = 0.09 * (1 - k) + 0.02 * vibra(t, E.protegia - 0.08, 9, 40);
			// limpia el vidrio con su trapito
			const q = a.v.en(t);
			const li = t > llega + 0.12 && t < E.protegia - 0.3;
			tr.visible = li;
			const w = [0.44 + 0.07 * Math.sin(t * 21), 0.2 + 0.05 * Math.cos(t * 21)] as [number, number];
			peruggia.suelo = alto;
			peruggia.poner({...q, manoD: li ? w : q.manoD}, c);
			const m = o.donde(peruggia.enD);
			tr.position.set(m[0], m[1], m[2] + 0.02);
			tr.rotation.z = Math.sin(t * 21) * 0.3;
			brillos.poner(t, [0, HUECO.y, HUECO.z + 0.34], prog(t, llega, llega + 0.1) * (1 - prog(t, E.protegia - 0.3, E.protegia)));
		},
	};
}

/** 17. «¡Caso cerrado!»: ella regresa a su pared */
export function escenaCerrado(o: Mesa): Escena {
	const {E, act, niebla, lisa} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const conf = [crearConfeti(31), crearConfeti(47)];
	extra.add(...conf.map((x) => x.mesh));
	const a = {
		i: act(niebla, E.c17 - 0.3, E.c18 + 0.2, [
			{t: E.c17 - 0.3, corte: true, q: {x: -0.72, z: -0.1, manoI: [-0.06, 0.02], manoD: [0.08, 0.06], formaI: A, formaD: A, giroI: 0.3, giroD: -0.3, gesto: 0.8, cejas: -0.2, mira: 0.4}},
			{t: E.c17 + 0.12, d: 0.05, q: {manoI: [-0.02, 0.08], manoD: [0.05, 0.0]}},
			{t: E.c17 + 0.24, d: 0.05, q: {manoI: [-0.06, 0.0], manoD: [0.09, 0.08]}},
			{t: E.cerrado - 0.06, d: 0.05, v: 1.6, q: {manoD: [0.42, 0.26], formaD: A, manoI: [-0.2, -0.1], formaI: PU, codoI: [-1, 0.1], ojos: 'feliz', gesto: 1, tronco: -0.05, cabeza: -0.05, mira: 0.1}},
		], 'I'),
		l: act(lisa, E.c17 - 0.3, E.c18 + 0.2, [
			{t: E.c17 - 0.3, corte: true, q: {gesto: 0.7, ojos: 'medio'}},
			{t: E.cerrado - 0.02, d: 0.06, v: 1.5, q: {ojos: 'feliz', gesto: 1, manoD: [0.24, 0.28], formaD: A, cabeza: 0.08}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			arregla(lugar, {cuadro: true});
			lugar.miran(0.0, 1.8, 0.35 * prog(t, E.cerrado, E.cerrado + 0.1), t);
			const cae = easeOutBack(prog(t, E.c17 - 0.02, E.c17 + 0.2), 1.8);
			const l = a.l.en(t);
			lisa.poner({...l, x: HUECO.x + 0.12, y: HUECO.y + 0.5 * (1 - cae), z: HUECO.z + 0.06, giro: 0.05 * vibra(t, E.c17 + 0.12, 5, 22) + 0.05 * vibra(t, E.cerrado, 5, 20), manoD: l.manoD ? [l.manoD[0] + 0.06 * Math.sin(t * 17), l.manoD[1]] : undefined}, c);
			o.inspector(a.i.en(t), c, t, 0.2 + 0.7 * entra(t, E.cerrado, 0.2));
			conf.forEach((x, i) => x.poner(t - E.cerrado + 0.02, [i ? 1.2 : -1.0, 0.7, -0.6], 0.85));
		},
	};
}

/** 18. «¿Ven? ¡YO no fui!»: muy orgulloso… y tapando la pared */
export function escenaYoNo(o: Mesa): Escena {
	const {E, act, memo} = o;
	const lugar = o.lugares.galeria();
	const a = {
		m: act(memo, E.c18 - 0.3, E.c19 + 0.2, [
			{t: E.c18 - 0.3, corte: true, q: {x: 0, z: 0.3, manoI: [-0.33, 0.1], manoD: [0.33, 0.1], formaI: A, formaD: A, giroI: -0.3, giroD: 0.3, ojos: 'feliz', gesto: 1, hombros: 0.04, curva: -0.06, cabeza: -0.08}},
			{t: E.yoNo - 0.3, d: 0.1, q: {ojos: 'normal', manoI: [-0.2, -0.13], formaI: PU, codoI: [-1, 0.1], manoD: [0.2, -0.13], formaD: PU, codoD: [1, 0.1], hombros: 0, cabeza: 0}},
			{t: E.yoNo - 0.05, d: 0.05, v: 1.7, q: {manoD: [-0.01, -0.12], formaD: SE, giroD: 0.5, cejas: -0.4, curva: -0.08, cejasSuben: 0.5}},
			{t: E.noFui - 0.04, d: 0.06, v: 1.4, q: {manoD: [0.22, 0.24], formaD: SE, giroD: 0, codoD: [1, -0.5]}},
			{t: E.noFui + 0.62, d: 0.08, q: {pupila: [-1, 0.3], gesto: 0.4, cejas: 0.5}},
		], 'M'),
	};
	return {
		lugar,
		poner(t, c) {
			// la pared está vacía, pero todavía no se ve: él la tapa
			arregla(lugar, {cuadro: true, cuerda: false});
			lugar.miran(0, 1.5, 0, t);
			const q = a.m.en(t);
			const niega = t > E.noFui && t < E.noFui + 0.6 ? 0.07 * Math.sin((t - E.noFui) * 21) : 0;
			memo.poner({...q, manoD: q.manoD ? [q.manoD[0] + niega, q.manoD[1]] : undefined, y: 0.05 * brinco(t, E.yoNo - 0.04, E.yoNo + 0.18)}, c);
		},
	};
}

/** 19 y 20. «¿qué llevas bajo la camisa?» … «¡Eeeh! ¡Suscríbanse!» */
export function escenaCamisa(o: Mesa): Escena {
	const {E, act, memo, niebla, lupa, X} = o;
	const lugar = o.lugares.galeria();
	const extra = new THREE.Group();
	const conf = crearConfeti(63);
	extra.add(conf.mesh);
	const toc = E.camisa - 0.02;
	const abre = E.eh + 0.1;
	const a = {
		m: act(memo, E.c19 - 0.3, E.c21 + 0.2, [
			{t: E.c19 - 0.3, corte: true, q: {x: 0.42, z: 0.2, manoI: [-0.2, -0.13], formaI: PU, codoI: [-1, 0.1], manoD: [0.2, -0.13], formaD: PU, codoD: [1, 0.1], gesto: 0.5, pupila: [-1, 0.1], mira: -0.3}},
			{t: E.c19 + 0.36, d: 0.08, q: {mira: 0.6, pupila: [1, 0.7], boca: 0.35, anchoBoca: 0.035, gesto: 0, cejasSuben: 0.8, manoD: [0.27, 0.27], formaD: A, codoD: [1, -0.2]}},
			{t: E.llevas - 0.02, d: 0.06, v: 1.5, q: {manoI: [0.12, -0.2], formaI: A, codoI: [-1, 0], manoD: [-0.06, -0.12], formaD: A, codoD: [1, 0], ojos: 'susto', mira: 0, pupila: [-0.6, -0.4], boca: 0.05, anchoBoca: 0.085, gesto: -0.6, cejas: 0.9, hombros: 0.05, tiembla: 1}},
			{t: toc, d: 0.05, v: 1.7, q: {pupila: [0, -1], manoI: [-0.24, 0.0], manoD: [0.24, 0.0], codoI: [-1, -0.35], codoD: [1, -0.35], hombros: 0.07}},
			{t: abre - 0.04, d: 0.05, v: 1.6, q: {manoI: [-0.34, 0.24], manoD: [0.34, 0.24], pupila: [0, 0], ojos: 'susto', gesto: 0.4, boca: 0.2, hombros: 0.04, tiembla: 0.3}},
			{t: E.sus1 - 0.26, d: 0.1, q: {ojos: 'feliz', gesto: 1, boca: 0, cejas: 0.4, manoI: [-0.24, 0.02], manoD: [0.24, 0.02]}},
			{t: E.sus1 - 0.05, d: 0.05, v: 1.7, q: {manoI: [-0.3, 0.4], manoD: [0.3, 0.4], formaI: SE, formaD: SE, ojos: 'normal', cejasSuben: 1}},
			{t: E.sus1 + 0.56, d: 0.1, q: {manoI: [-0.28, 0.14], manoD: [0.28, 0.14], formaI: A, formaD: A, cabeza: 0.1}},
			{t: E.sus2 - 0.05, d: 0.05, v: 1.7, q: {manoI: [-0.32, 0.38], manoD: [0.32, 0.38], ojos: 'feliz', cabeza: 0}},
			{t: E.sus2 + 0.6, d: 0.1, q: {manoI: [-0.3, 0.1], manoD: [0.3, 0.1], ojos: 'normal', pupila: [-1, 0], gesto: 0.7}},
		], 'M'),
		i: act(niebla, E.c19 - 0.3, E.c21 + 0.2, [
			{t: E.c19 - 0.3, corte: true, q: {x: -0.7, z: 0.1, mira: 0.7, pupila: [1, 0], manoD: [0.3, 0.02], formaD: SO, objD: -0.5, manoI: [-0.2, -0.1], formaI: PU, codoI: [-1, 0.1], cejas: -0.6, gesto: 0.1, cabeza: 0.06}},
			{t: E.llevas - 0.08, d: 0.08, v: 1.4, q: {tronco: 0.16, manoD: [0.42, -0.2], objD: -0.75, cabeza: 0.1, pupila: [1, -0.6]}},
			{t: abre + 0.02, d: 0.05, v: 1.7, q: {tronco: -0.12, manoD: [0.32, 0.18], objD: 0.2, ojos: 'susto', pupila: [1, -0.2], boca: 0.9, anchoBoca: 0.08, gesto: -0.4, cejas: 0.7, cejasSuben: 1, manoI: [-0.28, 0.14], formaI: A, codoI: [-1, -0.35]}},
			{t: E.sus1 - 0.1, d: 0.12, q: {x: -0.86, boca: 0.2, tronco: -0.04}},
		], 'I'),
		l: act(memo.ella, E.eh - 0.3, E.c21 + 0.2, [
			{t: E.eh - 0.3, corte: true, q: {ojos: 'normal', gesto: 1, pupila: [-1, 0.2]}},
			{t: abre + 0.24, d: 0.06, v: 1.5, q: {manoD: [0.26, 0.24], formaD: A, ojoD: 'feliz', ojoI: 'feliz', pupila: [0, 0]}},
			{t: E.sus1 - 0.04, d: 0.06, v: 1.5, q: {manoD: [0.14, 0.38], formaD: SE, ojoI: 'normal', ojoD: 'normal', boca: 0.5}},
			{t: E.sus1 + 0.6, d: 0.08, q: {manoD: [0.26, 0.22], formaD: A, ojoD: 'feliz', boca: 0.1}},
			{t: E.sus2 - 0.04, d: 0.06, v: 1.5, q: {manoD: [0.14, 0.38], formaD: SE, ojoD: 'normal', boca: 0.5}},
			{t: E.sus2 + 0.6, d: 0.08, q: {manoD: [0.05, 0.2], formaD: OK, ojoD: 'feliz', ojoI: 'normal', boca: 0}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			arregla(lugar, {cuerda: false});
			lugar.miran(0.42, 1.0, Math.max(1 - prog(t, E.c19 + 0.25, E.c19 + 0.5), prog(t, abre, abre + 0.08) * (1 - prog(t, abre + 0.5, abre + 0.8))), t);
			const salta = Math.max(brinco(t, E.sus1 - 0.04, E.sus1 + 0.24), brinco(t, E.sus2 - 0.04, E.sus2 + 0.24), 0.8 * brinco(t, E.sus2 + 0.28, E.sus2 + 0.5));
			const k = easeOutBack(prog(t, abre, abre + 0.2), 1.6);
			const golpe = Math.max(0, vibra(t, toc, 5, 30)) + Math.max(0, vibra(t, toc + 0.24, 5, 30));
			memo.esconde(1 + 0.14 * golpe, clamp(k, 0, 1.06));
			const l = a.l.en(t);
			if (t > abre) {
				const saluda = l.formaD === A ? 0.05 * Math.sin(t * 19) : 0;
				memo.ella.pintar({...l, manoD: l.manoD ? [l.manoD[0] + saluda, l.manoD[1]] : undefined}, false);
			}
			memo.poner({...a.m.en(t), y: 0.13 * salta}, c);
			memo.moverPompon(0.12 * salta, 0.2 * vibra(t, E.sus1, 4, 18));
			X.lupa.visible = true;
			lupa.g.scale.setScalar(1.05);
			// del susto, el ojo se ve enorme en la lupa
			lupa.ve(prog(t, abre + 0.1, abre + 0.2), 0.6, -0.3 + 0.2 * Math.sin(t * 7), Math.max(brinco(t, E.sus1 + 0.3, E.sus1 + 0.44), brinco(t, E.sus2 + 0.2, E.sus2 + 0.34)));
			niebla.saluda(0.9 * brinco(t, abre, abre + 0.36));
			o.inspector(a.i.en(t), c, t, 0.1);
			if (t > E.sus1 - 0.1) conf.poner(t - E.sus1, [0.42, 0.6, -0.5], 0.8);
			else conf.apagar();
		},
	};
}
