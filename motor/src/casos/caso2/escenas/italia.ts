import * as THREE from 'three';
import {Destellos, gotasLlanto} from '../../../carcel/utileria';
import {crearConfeti, crearPuf} from '../../../coco/efectos';
import {azar, easeOutBack, easeOutCubic, lerp, prog} from '../../../util';
import {nube} from '../../elenco';
import {ASOMA, trenEn} from '../eventos';
import {A, brinco, entra, type Escena, G, type Mesa, OK, PAZ, PU, SE, SO, TINTAS, vibra} from '../mesa';
import {Baul} from '../utileria';

/* Dos años después: el tren a Florencia, la venta que salió mal, el culpable… y el baúl donde siempre estuvo. */

/** 13. ella va de vacaciones en la ventana de en medio */
export function escenaTren(o: Mesa): Escena {
	const {E, act, peruggia, lisa} = o;
	const lugar = o.lugares.italia();
	const extra = new THREE.Group();
	const r = azar(6);
	const vapor = Array.from({length: 7}, (_, i) => {
		const n = nube(TINTAS, [[0, 0, 0.2], [0.2, 0.05, 0.16], [-0.2, 0.03, 0.15], [0.03, 0.15, 0.15]], '#FFFFFF', i * 0.4, 0.02);
		extra.add(n);
		return {n, f: i / 7, y: 2.98 + 0.3 * r(), v: 0.9 + 0.3 * r()};
	});
	const a = {
		p: act(peruggia, E.c13 - 0.3, E.c13b + 0.2, [
			{t: E.c13 - 0.3, corte: true, q: {x: -1.3, z: 0.1, manoI: [-0.12, -0.1], manoD: [0.12, -0.1], mira: 0.5, cabeza: 0.05}},
			{t: E.despues, d: 0.1, q: {mira: 0.9, cabeza: 0.12}},
			{t: E.italia - 0.03, d: 0.06, v: 1.5, q: {mira: 0.2, cabeza: -0.08, manoD: [0.18, 0.26], formaD: A}},
		]),
		l: act(lisa, E.c13 - 0.3, E.c13b + 0.2, [
			{t: E.c13 - 0.3, corte: true, q: {gesto: 1, manoD: [0.27, 0.2], formaD: A, giro: 0.03}},
			{t: E.despues - 0.03, d: 0.08, v: 1.4, q: {manoD: [0.1, 0.26], formaD: OK, giro: -0.05, cabeza: 0.1}},
			{t: E.italia - 0.04, d: 0.06, v: 1.6, q: {manoD: [0.24, 0.32], formaD: PAZ, boca: 0.6, giro: 0.07, cabeza: -0.08}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const s = 2.6 * trenEn(t, E);
			lugar.poner(s, 1);
			const b = lugar.vagon.position.y + 0.02 * Math.abs(Math.sin(t * 10.5));
			peruggia.misterio.visible = true;
			peruggia.sombra.visible = false;
			peruggia.poner({...a.p.en(t), y: 0.24 + b}, c);
			lisa.lentes.visible = lisa.panuelo.visible = true;
			const q = a.l.en(t);
			const saluda = t < E.despues ? 0.05 * Math.sin(t * 18) : 0;
			lisa.poner({...q, x: 0, y: 1.42 + b + 0.05 * brinco(t, E.italia, E.italia + 0.2), z: 0.16, escala: 0.92, manoD: q.manoD ? [q.manoD[0] + saluda, q.manoD[1]] : undefined}, c, false);
			for (const {n, f, y, v} of vapor) {
				const k = (((f + (s * v) / 6) % 1) + 1) % 1;
				n.position.set(lerp(2.6, -2.8, k), y + 0.35 * k, 0.5);
				n.scale.setScalar(0.7 + 0.8 * k);
			}
		},
	};
}

/** 13b. «un hombre quiso vender el cuadro» */
export function escenaVenta(o: Mesa): Escena {
	const {E, act, peruggia, anticuario} = o;
	const lugar = o.lugares.hotel();
	const extra = new THREE.Group();
	const brillos = new Destellos(16, 52, 0.7, 0.8);
	const gotas = gotasLlanto();
	extra.add(brillos.c.mesh, gotas.c.mesh);
	const abre = E.vender - 0.12;
	const a = {
		p: act(peruggia, E.c13b - 0.3, E.c14 + 0.2, [
			{t: E.c13b - 0.3, corte: true, q: {x: -0.46, z: 0.2, mira: 0.8, cabeza: 0.1, tronco: 0.1, manoD: [0.17, 0.27], formaD: A, giroD: 0.3, manoI: [-0.02, -0.2], formaI: G, codoI: [-1, 0]}},
			{t: E.hombre - 0.02, d: 0.08, q: {mira: -0.8, cabeza: -0.1, tronco: 0}},
			{t: abre - 0.1, d: 0.06, q: {mira: 0, cabeza: 0, manoI: [-0.04, 0.0], manoD: [0.04, 0.0], formaI: G, formaD: G, codoI: [-1, -0.1], codoD: [1, -0.1]}},
			{t: abre + 0.02, d: 0.06, v: 1.7, q: {manoI: [-0.27, -0.12], manoD: [0.27, -0.12], formaI: PU, formaD: PU, codoI: [-1, -0.1], codoD: [1, -0.1], tronco: -0.05, hombros: 0.03, mira: 0.5}},
		]),
		l: act(peruggia.ella, E.c13b - 0.3, E.c14 + 0.2, [
			{t: E.c13b - 0.3, corte: true, q: {gesto: 1, pupila: [0.6, 0.2]}},
			{t: abre + 0.2, d: 0.06, v: 1.4, q: {manoD: [0.27, 0.22], formaD: A, ojoD: 'feliz', boca: 0.4}},
			{t: E.cuadro, d: 0.06, q: {ojoI: 'feliz', boca: 0.7}},
		]),
		v: act(anticuario, E.c13b - 0.3, E.c14 + 0.2, [
			{t: E.c13b - 0.3, corte: true, q: {x: 0.62, z: 0.1, mira: -0.6, pupila: [-1, 0], tronco: -0.08, manoI: [-0.02, 0.05], formaI: G, manoD: [0.18, -0.12], formaD: PU, codoD: [1, 0.1], cejasSuben: 0.6, gesto: 0.3}},
			{t: abre + 0.12, d: 0.05, v: 1.6, q: {ojos: 'susto', boca: 0.5, tronco: 0.1, pupila: [-1, -0.4], manoI: [-0.3, 0.12], formaI: A, manoD: [0.3, 0.12], formaD: A, codoD: [1, -0.35], cejasSuben: 1, gesto: -0.4}},
			{t: E.cuadro - 0.05, d: 0.05, v: 1.8, q: {manoI: [-0.13, 0.15], manoD: [0.13, 0.15], codoI: [-1, 0.1], codoD: [1, 0.1], boca: 0.95, anchoBoca: 0.09, hombros: 0.04, tiembla: 1, mira: 0}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			peruggia.misterio.visible = true;
			peruggia.carga(t < abre);
			const k = easeOutBack(prog(t, abre, abre + 0.18), 1.7);
			peruggia.muestra(t < abre ? 0 : Math.max(0.03, k));
			if (t > abre) {
				const l = a.l.en(t);
				peruggia.ella.pintar({...l, manoD: l.manoD ? [l.manoD[0] + 0.05 * Math.sin(t * 19), l.manoD[1]] : undefined}, false);
			}
			peruggia.poner({...a.p.en(t), y: 0.05 * brinco(t, abre, abre + 0.2)}, c);
			anticuario.poner({...a.v.en(t), y: 0.13 * brinco(t, E.cuadro - 0.05, E.cuadro + 0.22)}, c);
			anticuario.susto(1.7 * brinco(t, E.cuadro - 0.04, E.cuadro + 0.4), 0.5 * Math.sin((t - E.cuadro) * 14) * brinco(t, E.cuadro - 0.04, E.cuadro + 0.5));
			brillos.poner(t, [-0.46, 0.78, 0.5], prog(t, abre + 0.05, abre + 0.15));
			gotas.poner(t - E.cuadro, o.donde(anticuario.cabeza), 0.8);
		},
	};
}

/** 14. se cae la máscara: Vincenzo Peruggia */
export function escenaCulpable(o: Mesa): Escena {
	const {E, act, peruggia} = o;
	const lugar = o.lugares.hotel();
	const cae = E.peruggia - 0.2;
	const a = {
		p: act(peruggia, E.c14 - 0.3, E.c14b + 0.2, [
			{t: E.c14 - 0.3, corte: true, q: {x: 0, z: 0.4, manoI: [-0.27, -0.12], manoD: [0.27, -0.12], formaI: PU, formaD: PU, codoI: [-1, -0.1], codoD: [1, -0.1], hombros: 0.04, tiembla: 0.7, ojos: 'susto', gesto: -0.4, cejas: 0.9}},
			{t: cae + 0.02, d: 0.05, v: 1.6, q: {cejasSuben: 1, boca: 0.3, cabeza: 0.04}},
			{t: E.peruggia + 0.22, d: 0.08, v: 1.3, q: {ojos: 'normal', pupila: [-0.9, 0.2], gesto: 0.8, boca: 0, cejas: 0.8, cabeza: 0.12, tiembla: 0.2}},
			{t: E.peruggia + 0.5, d: 0.07, q: {pupila: [0.9, 0.2], cabeza: -0.08}},
		]),
		l: act(peruggia.ella, E.c14 - 0.3, E.c14b + 0.2, [
			{t: E.c14 - 0.3, corte: true, q: {gesto: 0.8, manoD: [0.02, 0.3], formaD: SE, pupila: [0, 1], cejasSuben: 0.8}},
			{t: E.peruggia, d: 0.06, v: 1.5, q: {manoD: [0.0, 0.4], ojoD: 'feliz', boca: 0.4}},
		]),
	};
	return {
		lugar,
		poner(t, c) {
			const u = Math.max(0, t - cae);
			peruggia.misterio.visible = u < 0.5;
			// sale volando por delante de todo
			peruggia.misterio.position.set(1.3 * u, 1.2 * u - 9 * u * u, 0.1 + Math.min(0.3, 2.4 * u));
			peruggia.misterio.rotation.z = -7 * u;
			peruggia.muestra(1);
			peruggia.ella.pintar(a.l.en(t), false);
			peruggia.poner({...a.p.en(t), y: 0.06 * brinco(t, cae, cae + 0.2)}, c);
			peruggia.habla(0.4 * brinco(t, E.peruggia + 0.2, E.peruggia + 0.7), t);
		},
	};
}

/** 15. «¡Yo solo la llevé a su casa!» */
export function escenaCasa(o: Mesa): Escena {
	const {E, act, peruggia, italiano, lisa} = o;
	const lugar = o.lugares.hotel();
	const extra = new THREE.Group();
	const gotas = gotasLlanto();
	extra.add(gotas.c.mesh);
	const a = {
		p: act(peruggia, E.c15 - 0.3, E.c16 + 0.2, [
			{t: E.c15 - 0.3, corte: true, q: {x: -0.2, z: 0.2, manoI: [0.08, -0.3], manoD: [-0.08, -0.33], formaI: A, formaD: A, codoI: [-1, -0.1], codoD: [1, -0.1], cejas: 0.9, gesto: -0.3, cabeza: 0.1}},
			{t: E.lleve - 0.05, d: 0.07, v: 1.4, q: {cabeza: -0.08, tronco: -0.05, manoI: [0.05, -0.27], manoD: [-0.05, -0.31], cejas: 1, cejasSuben: 0.8}},
			{t: E.casa - 0.05, d: 0.06, v: 1.6, q: {cabeza: 0.12, tronco: 0.03, ojos: 'feliz', manoI: [0.1, -0.29], manoD: [-0.1, -0.33], gesto: 0.6, hombros: 0.04}},
		], 'V'),
		f: act(italiano, E.c15 - 0.3, E.c16 + 0.2, [
			{t: E.c15 - 0.3, corte: true, q: {x: 0.64, z: -0.05, manoI: [-0.5, 0.02], formaI: G, codoI: [-0.2, 1], brazoIFrente: true, manoD: [0.2, -0.12], formaD: PU, codoD: [1, 0.1], mira: -0.6, pupila: [-1, -0.2], cejas: -0.7, gesto: -0.3}},
			{t: E.casa - 0.02, d: 0.08, v: 1.3, q: {mira: 0, pupila: [0, 0], cejas: 0.5, cejasSuben: 1, gesto: 0, cabeza: 0.12, ojoI: 'medio'}},
		]),
		l: act(lisa, E.c15 - 0.3, E.c16 + 0.2, [
			{t: E.c15 - 0.3, corte: true, q: {gesto: 0.2, ojos: 'medio', mira: 0.2}},
			{t: E.lleve, d: 0.08, q: {pupila: [-1, 0.8], ojos: 'normal', gesto: 0}},
			{t: E.casa, d: 0.07, v: 1.4, q: {pupila: [0, 0], manoD: [0.24, 0.16], formaD: A, ojos: 'medio', gesto: 0.5}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const q = a.p.en(t);
			const b = 0.06 * brinco(t, E.lleve - 0.04, E.lleve + 0.16) + 0.05 * brinco(t, E.casa - 0.04, E.casa + 0.16);
			peruggia.habla(o.abreBoca('V', t), t);
			peruggia.poner({...q, y: b}, c);
			// abrazada contra el pecho, por delante de la bata y detrás de las manos
			lisa.poner({...a.l.en(t), x: (q.x ?? 0) + 0.005, y: 0.73 + b, z: (q.z ?? 0) + 0.085, escala: 0.56, giro: 0.09 * Math.sin(t * 6)}, c, false);
			italiano.poner(a.f.en(t), c);
			gotas.poner(t - E.c15, o.donde(peruggia.cabeza), 0.7 * (1 - prog(t, E.casa, E.casa + 0.1)));
		},
	};
}

/** 16. «la policía lo interrogó DOS veces… ¡y la tenía en un baúl!» */
export const BX = 0.02;
export function escenaBaul(o: Mesa): Escena {
	const {E, act, peruggia, frances, lisa, X} = o;
	const lugar = o.lugares.buhardilla();
	const extra = new THREE.Group();
	const baul = new Baul();
	baul.g.position.set(BX, 0, 0.05);
	const conf = crearConfeti(91);
	const puf = crearPuf(23);
	const brillos = new Destellos(20, 81, 1.0, 1.0, '#FFF1A8');
	extra.add(baul.g, conf.mesh, puf.mesh, brillos.c.mesh);
	const as = ASOMA(E);
	const abre = E.baul - 0.27;
	const huye = E.tenia - 0.12;
	const SENTADO = 0.31;
	const a = {
		p: act(peruggia, E.c16 - 0.3, E.c17 + 0.2, [
			{t: E.c16 - 0.3, corte: true, q: {x: BX - 0.12, z: 0.44, baja: 0, pieI: [-0.12, 0.02], pieD: [0.12, 0.02], manoI: [-0.22, -0.28], manoD: [0.22, -0.28], formaI: A, formaD: A, codoI: [-1, 0], codoD: [1, 0], gesto: 0.8, mira: 0.6, pupila: [1, 0.3], ojos: 'feliz'}},
			{t: as[0], d: 0.05, v: 1.6, q: {ojos: 'susto', pupila: [0, -1], gesto: -0.2, hombros: 0.05, boca: 0.2}},
			{t: as[0] + 0.24, d: 0.08, q: {ojos: 'feliz', pupila: [1, 0.3], gesto: 1, hombros: 0, boca: 0, manoD: [0.2, 0.2], cabeza: 0.1}},
			{t: as[1], d: 0.05, v: 1.6, q: {ojos: 'susto', pupila: [0, -1], gesto: -0.4, manoD: [0.24, -0.27], hombros: 0.06, boca: 0.3, cabeza: 0}},
			{t: as[1] + 0.26, d: 0.08, q: {ojos: 'normal', pupila: [-1, 0.6], gesto: 0.4, boca: 0.12, anchoBoca: 0.035, hombros: 0.02}},
			{t: huye, d: 0.05, v: 1.7, seco: true, q: {x: -0.92, z: 0.3, manoI: [-0.3, 0.2], manoD: [0.3, 0.2], ojos: 'susto', anchoBoca: 0.085, boca: 0.7, gesto: -0.6, pupila: [1, -0.4]}},
			{t: abre + 0.24, d: 0.08, v: 1.3, q: {manoI: [-0.09, 0.27], manoD: [0.09, 0.27], codoI: [-1, 0.2], codoD: [1, 0.2], tiembla: 1, mira: 0.4}},
		]),
		f: act(frances, E.c16 - 0.3, E.c17 + 0.2, [
			{t: E.c16 - 0.3, corte: true, q: {x: 0.98, z: 0.2, manoI: [-0.18, 0.02], formaI: SO, objI: 0.1, manoD: [0.0, 0.06], formaD: SO, objD: 0.6, mira: -0.7, pupila: [-1, -0.2], cejas: -0.5, gesto: -0.2, tronco: -0.06}},
			{t: E.interrogo + 0.2, d: 0.07, q: {pupila: [-0.4, -1], cabeza: 0.08, tronco: 0}},
			{t: E.dos - 0.06, d: 0.07, v: 1.4, q: {pupila: [-1, 0], cabeza: -0.06, tronco: -0.1, boca: 0.3}},
			{t: E.veces + 0.06, d: 0.08, q: {boca: 0, tronco: 0, pupila: [-0.4, -1], cabeza: 0.08}},
			{t: E.yLa, d: 0.1, q: {mira: 0.8, pupila: [1, 0.3], cabeza: 0.05, cejas: 0.2, gesto: 0.4}},
			{t: abre + 0.16, d: 0.06, v: 1.6, q: {mira: -0.5, pupila: [-1, -0.2], ojos: 'susto', boca: 0.8, manoI: [-0.3, 0.16], manoD: [0.28, 0.24], tronco: 0.1, cejasSuben: 1, cejas: 0.6, gesto: -0.4}},
		]),
		l: act(lisa, E.c16 - 0.3, E.c17 + 0.2, [
			{t: E.c16 - 0.3, corte: true, q: {ojos: 'normal', gesto: 0.8, pupila: [1, 0]}},
			{t: abre + 0.1, d: 0.06, v: 1.5, q: {gesto: 0.9, ojos: 'normal', pupila: [0, 0]}},
			{t: E.baul - 0.02, d: 0.06, v: 1.5, q: {manoD: [-0.13, 0.13], formaD: SE, giroD: 0.15, codoD: [1, -0.6], ojoD: 'feliz'}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const asoma = Math.max(...as.map((e) => entra(t, e, 0.1) * (1 - prog(t, e + 0.24, e + 0.32))), 0);
			const k = easeOutBack(prog(t, abre, abre + 0.2), 1.5);
			baul.abre(t < abre ? 0.2 * asoma : 0.98 * k, easeOutCubic(prog(t, abre + 0.02, abre + 0.2)) * 0.9);
			baul.g.rotation.z = 0.03 * vibra(t, abre, 6, 24);
			const q = a.p.en(t);
			// primero va sentado en la tapa; cuando le toca, sale corriendo
			const baja = prog(t, huye, huye + 0.16);
			const brinca = 0.13 * asoma;
			const pies = 0.07 * Math.sin(t * 7);
			peruggia.sombra.visible = baja > 0.5;
			peruggia.poner({...q, y: t < huye ? SENTADO + brinca : lerp(SENTADO, 0, baja * baja) + 0.2 * Math.sin(Math.PI * baja), pieI: t < huye ? [-0.1 + pies, 0.02] : q.pieI, pieD: t < huye ? [0.1 + pies, 0.02] : q.pieD}, c);
			X.libreta.visible = X.lapiz.visible = true;
			const w = a.f.en(t);
			const anota = (t > E.interrogo + 0.2 && t < E.dos - 0.1) || (t > E.veces + 0.1 && t < E.yLa) ? 0.03 * Math.sin(t * 42) : 0;
			frances.poner({...w, manoD: w.manoD ? [w.manoD[0] + anota, w.manoD[1]] : undefined}, c);
			// ella: primero solo los ojos por la rendija; al final sale del doble fondo
			if (t < abre) {
				if (asoma > 0.05) lisa.poner({...a.l.en(t), x: BX + 0.2, y: 0.52, z: 0.14, escala: 0.6}, c, false);
			} else {
				const sube = easeOutBack(prog(t, abre + 0.02, abre + 0.26), 1.4);
				lisa.poner({...a.l.en(t), x: BX, y: lerp(0.3, 0.98, sube), z: 0.1, escala: 0.96}, c, false);
			}
			conf.poner(t - abre - 0.02, [BX, 0.7, -0.3], 0.8);
			puf.poner(t - huye, [BX - 0.5, 0.12, 0.62], 0.42);
			brillos.poner(t, [BX, 1.05, 0.0], prog(t, abre + 0.05, abre + 0.2));
		},
	};
}
