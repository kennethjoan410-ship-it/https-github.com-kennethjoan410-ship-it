import * as THREE from 'three';
import {geo} from '../../banco/figuras';
import {malla} from '../../banco/monito';
import {Destellos} from '../../carcel/utileria';
import {estrella} from '../../coco/base';
import {crearConfeti, crearPuf} from '../../coco/efectos';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {PISADAS} from '../eventos';
import {ESCALERA, MURO} from '../lugares';
import {crearGemas, MaquinaNiebla, Neblina, PU as TINTAS, Resplandor, sPlanta, sTacon} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, NOCHE, OK, PU, RE, SE, vibra} from './base';

/* De noche en el jardín del palacio: la llegada del Inspector, la huella, el brinco del ladrón y la corona de Memo. */

export function escenaLlegada(o: Mesa): Escena {
	const {E, act, niebla, X} = o;
	const lugar = o.lugares.jardin();
	const extra = new THREE.Group();
	const maq = new MaquinaNiebla(TINTAS);
	maq.g.position.set(0.78, 0, 1.06);
	const atras = new Neblina(26, 5, '#D9D2FF');
	const frente = new Neblina(20, 9, '#F1EDFF');
	const pufs = PISADAS(E).map((_, i) => crearPuf(12 + i));
	const brillo = new THREE.Mesh(estrella(4, 1, 0.2), new THREE.MeshBasicMaterial({color: '#FFFFFF', fog: false, depthTest: false, transparent: true}));
	brillo.renderOrder = 9;
	extra.add(maq.g, atras.c.mesh, frente.c.mesh, ...pufs.map((p) => p.mesh), brillo);
	const ps = PISADAS(E);
	const abre = E.ano - 0.08;
	const a = act(niebla, E.c2 - 0.3, E.c2b + 0.2, [
		{t: E.c2 - 0.3, corte: true, q: {x: -0.12, z: 1.0, manoI: [0.05, 0.02], manoD: [0.02, 0.0], formaI: G, formaD: PU, brazoIFrente: true, brazoDFrente: true, cabeza: 0.2, mira: 0, gesto: 0.1, cejas: -0.8, ojos: 'medio', curva: 0.1, objD: 0.5}},
		{t: E.c2 + 0.4, q: {cabeza: 0.12}},
		{t: abre, d: 0.05, v: 1.6, q: {brazoIFrente: false, brazoDFrente: false, manoI: [-0.5, 0.16], manoD: [0.46, 0.2], formaI: A, formaD: PU, objD: -0.5, cabeza: -0.06, curva: -0.12, ojos: 'normal', cejas: -0.6, gesto: 0.8, cejasSuben: 0.8}},
		{t: abre + 0.42, d: 0.1, q: {manoI: [-0.18, 0.02], formaI: PU, manoD: [0.2, 0.18], objD: -0.1, curva: 0.03, cabeza: 0.04, mira: 0.2, pupila: [0.3, 0]}},
		...ps.flatMap((p, i) => [
			{t: p - 0.13, d: 0.05, v: 1.4, q: {pieD: [0.34, 0.27] as [number, number], cadera: -0.05, mira: 0.6, pupila: [0.9, -0.7] as [number, number], tronco: -0.05, gesto: 0.9}},
			{t: p, d: 0.03, v: 1.9, seco: true, q: {pieD: [0.36, 0.09] as [number, number], cadera: 0.02, tronco: 0.04, manoI: [-0.3 - 0.04 * i, 0.12] as [number, number]}},
		]),
	], 'I');
	const OSCURO = new THREE.Color('#34387E');
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, false);
			const luz = prog(t, abre - 0.02, abre + 0.14);
			X.lupa.visible = t > abre;
			o.inspector({...a.en(t), y: 0.05 * brinco(t, abre, abre + 0.24), tono: OSCURO.clone().lerp(NOCHE, luz)}, c, t, clamp(1.2 * prog(t, abre, abre + 0.1) - 0.95 * prog(t, abre + 0.4, abre + 0.7) + 0.06));
			const pisa = Math.max(...ps.map((p) => (t < p - 0.02 ? 0 : Math.exp(-(t - p) * 9))));
			maq.pisa(pisa, t);
			const sopla = ps.reduce((q, p) => q + prog(t, p, p + 0.3), 0) / 3;
			atras.poner(t, [-2.6, 0.2, -0.2], [2.6, 1.5, 0.5], 1.7, 0.35, lerp(0.8, 0.36, luz));
			frente.poner(t, [-2.4, 0.0, 1.5], [2.4, lerp(1.5, 0.32, luz), 2.2], 1.25, 0.55 + 2 * luz * (1 - prog(t, abre, abre + 0.5)), lerp(0.62, 0.3 + 0.14 * sopla, luz));
			pufs.forEach((p, i) => p.poner(t - ps[i], [1.28, 0.5, 1.1], 0.5, -9, 1));
			const m = o.donde(niebla.cara);
			const g = brinco(t, E.c2 + 0.42, E.c2 + 0.8);
			brillo.visible = g > 0.01;
			brillo.position.set(m[0] + 0.1, m[1] + 0.02, m[2] + 0.1);
			brillo.scale.setScalar(Math.max(0.001, 0.26 * g));
			brillo.rotation.z = 0.8 * t;
		},
	};
}

/** la huella en el camino */
export const HUELLA = {x: 0.3, z: 1.12};
export function escenaHuella(o: Mesa): Escena {
	const {E, act, niebla, lupa, X} = o;
	const lugar = o.lugares.jardin();
	const extra = new THREE.Group();
	const h = new THREE.Group();
	for (const [s, z] of [[sPlanta(1.12), 0], [sTacon(1.12), 0]] as [THREE.Shape, number][]) h.add(malla(geo(s), TINTAS.de('#8A72B4'), z + 0.2), malla(geo(s), TINTAS.de('#5B4486'), z + 0.6));
	h.children.forEach((m, i) => m.scale.setScalar(i % 2 ? 1 : 1.1));
	h.rotation.set(-Math.PI / 2, 0, -0.35);
	h.position.set(HUELLA.x, 0.012, HUELLA.z);
	const brillos = new Destellos(12, 21, 0.6, 0.5);
	const neb = new Neblina(14, 15, '#E4DEFF');
	extra.add(h, brillos.c.mesh, neb.c.mesh);
	const a = act(niebla, E.c5 - 0.3, E.c5b + 0.2, [
		{t: E.c5 - 0.3, corte: true, q: {x: -0.34, z: 0.95, baja: 0.42, tronco: 0.2, curva: 0.16, manoD: [0.34, -0.12], formaD: PU, objD: -0.6, manoI: [-0.3, -0.12], formaI: A, mira: 0.4, pupila: [0.7, -0.9], cejas: -0.6, gesto: 0.3, cabeza: 0.14}},
		{t: E.huella - 0.1, d: 0.06, v: 1.3, q: {manoD: [0.36, -0.2], tronco: 0.26, cejasSuben: 1, cejas: 0.2, gesto: 0.8, ojoD: 'susto', manoI: [-0.4, 0.05]}},
		{t: E.zapato - 0.06, d: 0.08, v: 1.3, q: {ojoD: 'normal', baja: 0.2, tronco: 0, curva: -0.02, cabeza: -0.04, manoI: [-0.12, 0.4], formaI: G, mira: 0.1, pupila: [0, 0.6], gesto: 1, cejas: -0.5, manoD: [0.3, 0.06], objD: -0.3}},
	], 'I');
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, true);
			X.lupa.visible = true;
			lupa.ve(0);
			X.papel.visible = t > E.zapato - 0.1;
			X.papel.scale.setScalar(1.3 * entra(t, E.zapato - 0.1, 0.2));
			o.inspector({...a.en(t), tono: NOCHE}, c, t, 0.05);
			const p = 1 + 0.12 * vibra(t, E.huella, 5, 18);
			h.scale.set(p, p, 1);
			brillos.poner(t, [HUELLA.x, 0.3, HUELLA.z + 0.1], prog(t, E.huella - 0.1, E.huella + 0.1) * 0.8);
			neb.poner(t, [-2.4, 0.1, -0.1], [2.4, 0.4, 0.5], 1.2, 0.3, 0.32);
		},
	};
}

/** esa noche: la escalera sin cuidar y el brinco */
export function escenaBrinco(o: Mesa): Escena {
	const {E, act, polari, guardia} = o;
	const lugar = o.lugares.jardin();
	const extra = new THREE.Group();
	const rayos = new Resplandor('#FFF0A8', 1.5, 14);
	const brillos = new Destellos(20, 31, 1.0, 2.2);
	const puf = crearPuf(41);
	const puf2 = crearPuf(43);
	rayos.g.position.set(ESCALERA.x, 1.25, ESCALERA.z - 0.22);
	extra.add(rayos.g, brillos.c.mesh, puf.mesh, puf2.mesh);
	const sube = E.brinco - 0.16;
	const salto = E.brinco + 0.12;
	const cae = E.muro - 0.02;
	const a = {
		k: act(polari, E.c13b - 0.3, E.c14 + 0.2, [
			{t: E.c13b - 0.3, corte: true, q: {z: 0.55, mira: 0.8, manoI: [-0.16, -0.3], manoD: [0.2, -0.26], gesto: 0.3, cejas: 0.1}},
			{t: E.escalera - 0.1, d: 0.05, v: 1.5, q: {mira: 0.7, pupila: [1, 0.4], ojos: 'susto', gesto: 0.9, boca: 0.5, manoI: [-0.32, 0.12], formaI: A, manoD: [0.24, 0.16], formaD: A, curva: -0.12, tronco: -0.05, cejasSuben: 1}},
			{t: E.cuidar - 0.2, d: 0.06, q: {mira: -0.8, pupila: [-1, 0], ojos: 'normal', boca: 0, gesto: 0.3, manoI: [0.02, 0.1], formaI: G, manoD: [-0.02, 0.08], formaD: G, curva: 0.08, hombros: 0.03}},
			{t: E.cuidar + 0.14, d: 0.06, q: {mira: 0.8, pupila: [1, 0]}},
			{t: sube - 0.16, d: 0.06, v: 1.4, q: {mira: 0.1, pupila: [0.2, 0.9], gesto: 1, cejas: -0.6, manoI: [-0.2, 0.34], formaI: PU, manoD: [0.2, 0.42], formaD: PU, baja: 0.08}},
			{t: salto, d: 0.05, v: 1.6, seco: true, q: {baja: 0, manoI: [-0.46, 0.34], manoD: [0.46, 0.34], formaI: A, formaD: A, ojos: 'susto', boca: 0.8, curva: -0.14, pieI: [-0.34, 0.2], pieD: [0.34, 0.24], cejas: 0.7}},
		], undefined, [{t0: E.c13b - 0.1, t1: E.escalera - 0.12, de: [-1.75, 0.55], a: [-0.2, 0.55], paso: 0.46}]),
		g: act(guardia, E.c13b - 0.3, E.c14 + 0.2, [
			{t: E.c13b - 0.3, corte: true, q: {x: -1.12, z: 0.1, escala: 0.92, ojos: 'dormido', cabeza: -0.3, tronco: -0.12, curva: -0.2, gesto: 0.4, boca: 0.15, manoI: [-0.05, -0.4], manoD: [0.06, -0.38]}},
			{t: E.muro + 0.06, d: 0.05, v: 1.5, q: {ojos: 'susto', cabeza: 0.1, tronco: 0.05, curva: 0.05, boca: 0.5, gesto: -0.4, manoI: [-0.3, 0.2], manoD: [0.3, 0.2], formaI: A, formaD: A, cejas: 0.8}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, true);
			const q = a.k.en(t);
			let x = q.x ?? 0;
			let y = 0;
			let z = q.z ?? 0.55;
			let giro = 0;
			if (t > sube - 0.14) {
				const k = easeInOutSine(prog(t, sube - 0.14, sube));
				x = lerp(-0.2, ESCALERA.x, k);
				z = lerp(0.55, -0.1, k);
			}
			if (t > sube) y = 1.75 * prog(t, sube, salto);
			if (t > salto) {
				const k = prog(t, salto, cae);
				y = 1.75 + 1.5 * Math.sin(Math.PI * k * 0.62) - 1.9 * k * k;
				z = lerp(-0.1, -1.7, easeOutCubic(k));
				x = ESCALERA.x - 0.3 * k;
				giro = -0.9 * k;
			}
			const cayo = t >= cae;
			if (!cayo) polari.poner({...q, x, y, z, giro: (q.giro ?? 0) + giro, tono: NOCHE}, c);
			if (t > sube) polari.sombra.visible = false;
			guardia.poner({...a.g.en(t), tono: NOCHE}, c);
			const k = prog(t, E.escalera - 0.14, E.escalera + 0.06) * (1 - prog(t, sube - 0.1, sube + 0.06));
			rayos.poner(t, k);
			brillos.poner(t, [ESCALERA.x, 1.25, ESCALERA.z + 0.2], k);
			lugar.escalera.rotation.z = 0.05 * vibra(t, sube, 5, 30);
			if (cayo) puf.poner(t - cae, [ESCALERA.x - 0.3, MURO.alto + 0.05, MURO.z - 0.5], 0.85, -9, 1);
			else puf.apagar();
			if (t > sube && t < sube + 0.6) puf2.poner(t - sube, [ESCALERA.x, 0.1, -0.1], 0.42, 0.02, 0.6);
			else puf2.apagar();
		},
	};
}

/** Memo sale del palacio… con algo debajo del gorro */
export function escenaCorona(o: Mesa): Escena {
	const {E, act, memo, niebla, X} = o;
	const lugar = o.lugares.jardin();
	const extra = new THREE.Group();
	const rayos = new Resplandor('#FFF0A8', 1.15, 14);
	const brillos = new Destellos(18, 51, 1.0, 0.8);
	const gemas = crearGemas(7, 70, [0.6, 2.8], [0.2, 1.5], 0.55, [0.07, 0.15]);
	const confeti = crearConfeti(9);
	const neb = new Neblina(14, 25, '#E4DEFF');
	extra.add(rayos.g, brillos.c.mesh, gemas.mesh, confeti.mesh, neb.c.mesh);
	X.costal.scale.setScalar(1.05);
	const alza = E.yEsa - 0.16;
	const a = {
		m: act(memo, E.c16 - 0.3, E.c17 + 0.2, [
			{t: E.c16 - 0.3, corte: true, q: {x: 0.34, z: 1.05, manoI: [-0.3, 0.02], formaI: PU, objI: 0.1, manoD: [0.2, -0.05], formaD: OK, gesto: 0.9, cejas: -0.4, cabeza: -0.05, curva: -0.06, mira: -0.2}},
			{t: E.c16 + 0.08, d: 0.06, q: {manoD: [-0.02, 0.12], formaD: OK, giroD: 0.6, curva: -0.12, mira: 0.05}},
			{t: E.yoNo2 - 0.05, d: 0.05, v: 1.5, q: {manoD: [0.4, 0.34], formaD: A, giroD: 0, ojos: 'feliz', gesto: 1, curva: 0.08, cabeza: 0.08}},
			{t: E.fui2 + 0.1, d: 0.08, q: {manoD: [0.24, 0.06], formaD: RE, ojos: 'medio', mira: 0.4, gesto: 0.8, cabeza: 0.04, curva: -0.04}},
			{t: E.memo2 + 0.08, d: 0.05, v: 1.4, q: {ojos: 'susto', mira: -0.4, pupila: [-1, 0], manoD: [0.16, -0.2], hombros: 0.05, gesto: 0.1, cejas: 0.6, curva: 0}},
			{t: alza, d: 0.05, q: {pupila: [-0.2, 1], cabeza: 0, tiembla: 0.5}},
			{t: E.corona - 0.03, d: 0.05, v: 1.4, q: {gesto: -0.4, boca: 0.2, manoD: [0.3, 0.12], formaD: A, pupila: [0, 1], cejas: 1}},
			{t: E.eh - 0.03, d: 0.06, q: {boca: 0, gesto: 0.8, anchoBoca: 0.12, pupila: [1, 0], mira: 0.3, manoD: [0.12, 0.3], formaD: A, cabeza: 0.1}},
			{t: E.eh + 0.42, d: 0.06, q: {pupila: [-1, 0], mira: -0.3, cabeza: -0.1, manoD: [0.2, 0.36]}},
			{t: E.suscribanse - 0.28, d: 0.06, q: {pupila: [0, 0], mira: 0, baja: 0.08, manoD: [0.14, 0.0]}},
			{t: E.suscribanse - 0.04, d: 0.05, v: 1.6, q: {x: 0.12, z: 1.5, baja: 0, tiembla: 0, ojos: 'normal', gesto: 1, anchoBoca: 0.13, cejas: 0, cejasSuben: 1, manoD: [0.26, -0.24], formaD: SE, giroD: -0.2, manoI: [-0.32, 0.1], curva: 0.06, cabeza: 0.06, hombros: 0.02}},
			{t: E.suscribanse + 0.4, q: {manoD: [0.3, -0.12], cabeza: -0.06}},
			{t: E.suscribanse + 0.62, q: {manoD: [0.26, -0.28], cabeza: 0.06}},
		], 'M'),
		i: act(niebla, E.c16 - 0.3, E.c17 + 0.2, [
			{t: E.c16 - 0.3, corte: true, q: {x: -0.72, z: 0.8, mira: 0.6, manoD: [0.3, 0.0], formaD: PU, objD: -0.12, manoI: [-0.16, -0.2], formaI: PU, cejas: -0.7, gesto: 0.1, ojos: 'medio', cabeza: 0.04}},
			{t: E.memo2 - 0.05, d: 0.08, q: {tronco: 0.12, curva: 0.08, cabeza: 0.1, ojos: 'normal', manoI: [-0.24, 0.02], mira: 0.7}},
			{t: alza - 0.12, d: 0.08, v: 1.3, q: {manoD: [0.52, 0.34], objD: -1.25, tronco: 0.08, pupila: [0.9, 0.8]}},
			{t: alza + 0.1, d: 0.05, v: 1.4, q: {manoD: [0.44, 0.47], objD: -0.8}},
			{t: E.corona + 0.12, d: 0.06, q: {manoD: [0.3, 0.3], objD: -0.3, ojos: 'susto', cejasSuben: 1, cejas: 0.4, gesto: -0.2, manoI: [-0.34, 0.2], formaI: A, curva: -0.08, tronco: -0.02}},
			{t: E.suscribanse + 0.05, d: 0.06, q: {ojos: 'medio', cejas: -0.8, manoI: [-0.06, 0.26], formaI: A, brazoIFrente: true, manoD: [0.14, -0.1], objD: -0.4, cabeza: 0.16, gesto: -0.4}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, false);
			X.lupa.visible = X.costal.visible = true;
			const s = brinco(t, E.yoNo2 - 0.02, E.yoNo2 + 0.3) * 0.2 + brinco(t, E.suscribanse - 0.12, E.suscribanse + 0.16) * 0.3;
			const q = a.m.en(t);
			memo.poner({...q, y: s, tono: NOCHE}, c);
			// el gorro se levanta y sale la corona
			const k = entra(t, alza, 0.26, 2.2);
			memo.descubre(k);
			memo.moverPompon(0, 0.05 * vibra(t, alza, 5, 26));
			o.inspector({...a.i.en(t), tono: NOCHE}, c, t, 0.06);
			const m = o.donde(memo.corona);
			const l = prog(t, E.corona - 0.06, E.corona + 0.1) * (1 - 0.7 * prog(t, E.suscribanse - 0.1, E.suscribanse));
			rayos.g.position.set(m[0], m[1] + 0.1, m[2] - 0.3);
			rayos.poner(t, l);
			brillos.poner(t, [m[0], m[1] + 0.12, m[2] + 0.1], l);
			const co = o.donde(X.costal);
			if (t > E.suscribanse - 0.05) {
				gemas.poner(t - E.suscribanse + 0.05, [co[0], co[1] - 0.05, co[2] + 0.1], 1, 0.05);
				confeti.poner(t - E.suscribanse, [m[0], 0.4, m[2] - 0.5], 0.8, 0.02);
			} else {
				gemas.apagar();
				confeti.apagar();
			}
			neb.poner(t, [-2.4, 0.05, -0.2], [2.4, 0.35, 0.3], 1.2, 0.3, 0.3);
		},
	};
}
