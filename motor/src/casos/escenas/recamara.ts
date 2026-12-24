import * as THREE from 'three';
import {CAPA} from '../../banco/figuras';
import {Destellos} from '../../carcel/utileria';
import {crearPuf} from '../../coco/efectos';
import {clamp, lerp, prog} from '../../util';
import {seVan} from '../eventos';
import {REPISAS} from '../lugares';
import {caraMisterio, cerillo, joya, Llama, Polilla, PU as TINTAS, Resplandor} from '../utileria';
import {A, brinco, type Escena, G, type Mesa, PU, RE, SE, VELAS, vibra} from './base';

/* Todo lo que pasa en la recámara de la princesa: el grito, las joyas que se van, la pista uno y Natalia con su llave. */

/** la pose del grito: con ella empieza y termina el video */
const GRITO = {x: 0.28, z: 0.1, manoI: [-0.34, 0.44] as [number, number], manoD: [0.34, 0.44] as [number, number], formaI: A, formaD: A, ojos: 'susto' as const, gesto: -0.7, boca: 1, anchoBoca: 0.15, cejas: 0.9, cejasSuben: 1, curva: -0.12, cabeza: -0.04, mira: 0, tiembla: 1, habla: 0.4};

export function escenaGrito(o: Mesa): Escena {
	const {E, act, princesa, natalia, X} = o;
	const lugar = o.lugares.recamara();
	const extra = new THREE.Group();
	const polilla = new Polilla();
	const puf = crearPuf(4);
	extra.add(polilla.g, puf.mesh);
	const a = {
		p: act(princesa, -0.6, E.c2 + 0.2, [
			{t: -0.6, corte: true, q: GRITO},
			{t: 0.04, d: 0.05, v: 1.5, q: {manoI: [-0.4, 0.4], manoD: [0.4, 0.4], curva: -0.22, cabeza: -0.1}},
			{t: 0.4, d: 0.06, v: 1.3, q: {manoI: [-0.14, 0.34], manoD: [0.14, 0.34], curva: 0.12, cabeza: 0.08}},
			{t: E.mis - 0.04, d: 0.06, q: {manoI: [0.06, 0.04], formaI: G, manoD: [-0.06, 0.02], formaD: G, tiembla: 0, boca: 0, curva: 0.06, habla: 1, anchoBoca: 0.11}},
			{t: E.joyas - 0.05, d: 0.05, v: 1.5, q: {manoI: [-0.54, 0.12], formaI: A, manoD: [-0.24, 0.2], formaD: A, curva: -0.2, tronco: -0.1, mira: -0.8, pupila: [-1, 0], cabeza: -0.1}},
			{t: E.joyas + 0.42, q: {manoI: [-0.5, 0.2], manoD: [0.02, 0.3], formaD: PU, mira: -0.3, pupila: [0, 0], gesto: -0.9, tiembla: 0.5}},
		], 'P'),
		n: act(natalia, -0.6, E.c2 + 0.2, [
			{t: -0.6, corte: true, q: {x: 1.08, z: -0.62, mira: -0.7, pupila: [-0.8, 0], manoI: [-0.28, 0.32], formaI: PU, objI: 0.3, manoD: [0.32, 0.3], formaD: A, ojos: 'susto', gesto: -0.7, boca: 0.45, cejas: 0.8, cejasSuben: 1, curva: 0.18, tronco: 0.06}},
			{t: 0.5, q: {manoI: [-0.2, 0.0], manoD: [0.08, 0.26], formaD: G, objI: -0.2, curva: 0.05, boca: 0.2}},
			{t: E.joyas + 0.12, q: {mira: -0.9, manoD: [0.3, 0.12], formaD: A, tronco: -0.08, cabeza: -0.1}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, 1, 0.8);
			lugar.vidrios.visible = true;
			const y = 0.26 * brinco(t, -0.02, 0.36) + 0.1 * brinco(t, 0.36, 0.6);
			const q = a.p.en(t);
			princesa.poner({...q, y, tono: VELAS}, c);
			princesa.peinado(clamp(1 - 0.75 * prog(t, 0.5, 1.0) + 0.35 * vibra(t, 0.02, 5, 24) + 0.4 * brinco(t, E.joyas, E.joyas + 0.3)), 0.12 * vibra(t, 0.36, 4, 20));
			X.plumero.visible = true;
			natalia.poner({...a.n.en(t), y: 0.16 * brinco(t, 0.06, 0.4), tono: VELAS}, c);
			const k = prog(t, 0.0, E.c2);
			polilla.poner(t, lerp(-1.12, 0.35, k), 1.5 + 1.15 * Math.sin(k * 2.2), lerp(-0.9, 0.75, k), 0.8 + 0.7 * k);
			if (t > 0.34 && t < 1.2) puf.poner(t - 0.36, [0.28, 0.05, 0.2], 0.4, 0.02, 0.6);
			else puf.apagar();
		},
	};
}

/** el final: descubre que tampoco está su corona y vuelve a empezar */
export function escenaOtraVez(o: Mesa): Escena {
	const {E, act, princesa, natalia, X} = o;
	const lugar = o.lugares.recamara();
	const a = {
		p: act(princesa, E.c18 - 0.3, E.fin + 0.2, [
			{t: E.c18 - 0.3, corte: true, q: {x: 0.28, z: 0.1, manoI: [-0.26, -0.1], formaI: RE, manoD: [0.1, 0.42], formaD: G, brazoDFrente: true, ojos: 'normal', mira: 0.1, pupila: [0.3, 1], gesto: 0.1, cejas: 0.4, cejasSuben: 0.7, cabeza: 0.12, habla: 0.5}},
			{t: E.mi + 0.06, d: 0.06, q: {manoI: [-0.1, 0.44], formaI: A, pupila: [0, 1], cabeza: 0}},
			{t: E.coronaP - 0.02, d: 0.05, v: 1.6, q: GRITO},
		], 'P'),
		n: act(natalia, E.c18 - 0.3, E.fin + 0.2, [
			{t: E.c18 - 0.3, corte: true, q: {x: 1.08, z: -0.62, mira: -0.6, manoI: [-0.2, -0.05], formaI: PU, objI: 0.2, manoD: [0.2, -0.2], gesto: 0.2, ojos: 'medio'}},
			{t: E.coronaP + 0.05, d: 0.06, v: 1.4, q: {ojos: 'susto', manoI: [-0.28, 0.32], objI: 0.3, manoD: [0.32, 0.3], formaD: A, gesto: -0.7, boca: 0.45, cejas: 0.8, cejasSuben: 1, curva: 0.18, tronco: 0.06, pupila: [-0.8, 0], mira: -0.7}},
		]),
	};
	return {
		lugar,
		poner(t, c) {
			lugar.poner(t, 1, 0.8);
			princesa.poner({...a.p.en(t), y: 0.08 * brinco(t, E.coronaP, E.coronaP + 0.26), tono: VELAS}, c);
			princesa.peinado(prog(t, E.coronaP, E.coronaP + 0.12));
			X.plumero.visible = true;
			natalia.poner({...a.n.en(t), tono: VELAS}, c);
		},
	};
}

export function escenaJoyas(o: Mesa): Escena {
	const {E} = o;
	const lugar = o.lugares.recamara();
	const extra = new THREE.Group();
	const js = REPISAS.map((p, i) => {
		const j = joya(i % 5, TINTAS);
		j.position.set(...p);
		extra.add(j);
		return j;
	});
	const ts = seVan(E);
	const brillos = new Destellos(22, 8, 1.2, 1.6, '#FFF6C8');
	const chispas = REPISAS.map((_, i) => new Destellos(5, 30 + i, 0.24, 0.24, '#FFFFFF'));
	extra.add(brillos.c.mesh, ...chispas.map((d) => d.c.mesh));
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, 1, 0.3);
			js.forEach((j, i) => {
				const [x, y, z] = REPISAS[i];
				const k = clamp((t - ts[i]) / 0.5);
				j.visible = k < 1;
				const s = 0.98 + 0.4 * Math.sin(clamp(k * 3) * Math.PI * 0.5) + 0.9 * k;
				j.position.set(x + 2.5 * k * k, y + 0.42 * Math.sin(k * 2.4) + 0.5 * k * k, z + 0.06 + 1.1 * k);
				j.scale.set(s, s, 1);
				j.rotation.z = -4.5 * k * k + (k === 0 ? 0.05 * Math.sin(t * 9 + i) : 0);
				chispas[i].poner(t * 1.8 + i * 0.3, [x, y, z + 0.05], k > 0 ? 1.5 * (1 - prog(t, ts[i] + 0.1, ts[i] + 0.5)) : 0);
			});
			brillos.poner(t, [-1.12, 1.4, -0.9], 1 - prog(t, ts[8], ts[8] + 0.6));
		},
	};
}

/** dónde quedaron los cerillos y dónde prende el suyo el ladrón */
export const CERILLO = {x: 0.42, z: -0.35};
export const SOMBRA = {x: -0.12, z: 0.25};
export function escenaPista1(o: Mesa): Escena {
	const {E, act, lupa, polari, X, niebla} = o;
	const lugar = o.lugares.recamara();
	const extra = new THREE.Group();
	const tirados = [[0.42, -0.35, 0.4], [0.66, -0.2, -0.9], [0.24, -0.1, 1.7], [0.72, -0.5, 2.6]].map(([x, z, g]) => {
		const q = cerillo(TINTAS);
		q.scale.setScalar(1.25);
		q.rotation.set(-Math.PI / 2 + 0.25, 0, g);
		q.position.set(x, 0.04, z);
		extra.add(q);
		return q;
	});
	const levantado = cerillo(niebla.p);
	levantado.position.set(0, 0.0, CAPA);
	niebla.enI.add(o.cosa(levantado));
	const humo = new Destellos(6, 5, 0.05, 0.05, '#FFFFFF');
	humo.c.mesh.visible = false;
	// pedacito de vidrio que se cae
	const trozo = lugar.vidrios.children[1].clone();
	trozo.scale.setScalar(1.5);
	extra.add(trozo);
	// la sombra del ladrón con su cerillo
	const suyo = cerillo(TINTAS, false);
	const llama = new Llama(TINTAS, 1.15, 2.4);
	llama.g.position.set(0, 0.22, 3 * CAPA);
	suyo.add(llama.g);
	polari.enD.add(o.cosa(suyo));
	// nadie sabe todavía quién es: en vez de cara, un signo
	const quien = caraMisterio();
	quien.position.z = 13 * CAPA;
	polari.cabeza.add(o.cosa(quien));
	const polilla = new Polilla();
	extra.add(polilla.g);
	const a = {
		i: act(niebla, E.c4 - 0.3, E.c4b + 0.2, [
			{t: E.c4 - 0.3, corte: true, q: {z: -0.5, mira: 0.5, manoD: [0.3, 0.02], formaD: PU, objD: -0.3, manoI: [-0.24, 0.04], formaI: SE, giroI: 0.3, gesto: 0.4, cejas: -0.6, cabeza: 0.06, curva: 0.08, tronco: 0.06}},
			{t: E.c4 + 0.34, d: 0.1, v: 1.2, q: {manoD: [0.04, 0.02], objD: -0.06, manoI: [-0.3, -0.12], formaI: A, tronco: 0.12, curva: 0.12, mira: 0.7, pupila: [1, -0.1], cabeza: 0.04, giroI: 0}},
			{t: E.roto + 0.1, d: 0.06, v: 1.3, q: {manoI: [-0.38, 0.12], manoD: [0.02, 0.0], tronco: -0.02, curva: -0.06, cejasSuben: 1, cejas: 0.2, mira: 0.2, pupila: [0.3, -0.6]}},
			{t: E.cerillos - 0.22, d: 0.14, q: {manoD: [0.26, 0.0], objD: -0.3, baja: 0.34, tronco: 0.12, curva: 0.16, manoI: [0.06, -0.3], formaI: G, mira: 0.2, pupila: [0.2, -1], cabeza: 0.1, cejas: -0.5, cejasSuben: 0}},
			{t: E.quemados - 0.08, d: 0.1, v: 1.2, q: {baja: 0.12, manoI: [-0.2, 0.26], formaI: G, tronco: -0.02, curva: -0.02, mira: -0.4, pupila: [-0.8, 0.5], cabeza: -0.08, cejasSuben: 1, objI: 0.1}},
			{t: E.quemados + 0.32, q: {manoI: [-0.14, 0.3], cejas: -0.5, cabeza: 0.06}},
		], 'I', [{t0: E.c4 - 0.1, t1: E.c4 + 0.42, de: [-0.35, -0.5], a: [0.52, -0.5], puntillas: 0.7, paso: 0.34}]),
		k: act(polari, E.c4b - 0.3, E.c5 + 0.2, [
			{t: E.c4b - 0.3, corte: true, q: {...SOMBRA, manoD: [0.2, -0.16], formaD: G, manoI: [-0.28, -0.06], formaI: A, mira: -0.4, gesto: 0.2, baja: 0.05, hombros: 0.03}},
			{t: E.traia, q: {mira: 0.5, manoI: [-0.32, 0.04]}},
			{t: E.luz - 0.16, d: 0.06, q: {manoD: [0.1, 0.02], mira: 0.2}},
			{t: E.luz - 0.02, d: 0.05, v: 1.5, q: {manoD: [0.27, 0.22], objD: -0.08, mira: 0, gesto: 1, boca: 0.3, ojos: 'normal', curva: 0.06, cabeza: 0.05}},
			{t: E.luz + 0.34, d: 0.06, q: {ojos: 'susto', gesto: -0.5, manoI: [-0.2, 0.26], cejas: 0.8, curva: -0.1, cabeza: -0.08}},
		]),
	};
	const NEGRO = new THREE.Color('#2A2560');
	const TIBIO = new THREE.Color('#5A4AA0');
	return {
		lugar,
		extra,
		poner(t, c) {
			const noche = t >= E.c4b;
			lugar.poner(t, 1, 0.8);
			polilla.g.visible = false;
			trozo.visible = !noche && t > E.roto + 0.06;
			if (!noche) {
				X.lupa.visible = true;
				lupa.ve(clamp(1.02 * prog(t, E.c4 + 0.42, E.c4 + 0.56)) * (1 - prog(t, E.cerillos - 0.3, E.cerillos - 0.2)), 0.7, -0.05, 0.9 * brinco(t, E.roto + 0.06, E.roto + 0.24) + brinco(t, E.vidrio - 0.3, E.vidrio - 0.16));
				const q = a.i.en(t);
				o.inspector({...q, tono: VELAS}, c, t, 0.12);
				const tira = t > E.quemados - 0.12;
				levantado.visible = tira;
				levantado.scale.setScalar(1.3);
				tirados[0].visible = !tira;
				const f = clamp((t - E.roto - 0.06) / 0.3);
				trozo.position.set(1.12, lerp(1.02, 0.05, f * f) + 0.1 * brinco(t, E.roto + 0.36, E.roto + 0.5), -1.4);
				trozo.rotation.set(-0.4 - 1.1 * f, 0, 4 * f);
			} else {
				tirados[0].visible = true;
				const k = clamp(prog(t, E.luz - 0.03, E.luz + 0.08));
				suyo.visible = quien.visible = t > E.luz - 0.3;
				llama.poner(t, k);
				polari.poner({...a.k.en(t), tono: NEGRO.clone().lerp(TIBIO, k)}, c);
				const v = prog(t, E.luz + 0.12, E.c5);
				polilla.poner(t, SOMBRA.x + 0.36 + 0.2 * Math.cos(t * 9), 1.62 + 0.14 * Math.sin(t * 11), 0.75, k > 0.5 ? 0.9 * prog(v, 0, 0.3) : 0);
			}
		},
	};
}

export function escenaNatalia(o: Mesa): Escena {
	const {E, act, natalia, princesa, guardia, cocinera, X} = o;
	const lugar = o.lugares.recamara();
	const extra = new THREE.Group();
	const rayos = new Resplandor('#FFF0A8', 0.75, 12);
	const brillos = new Destellos(14, 12, 0.7, 0.7);
	extra.add(rayos.g, brillos.c.mesh);
	const a = {
		n: act(natalia, E.c7 - 0.3, E.c8 + 0.2, [
			{t: E.c7 - 0.3, corte: true, q: {x: 0.0, z: 0.35, manoD: [0.16, -0.1], formaD: PU, manoI: [-0.26, -0.12], formaI: PU, objI: 0.4, gesto: 0.7, mira: 0.1, cabeza: 0.05}},
			{t: E.c7 + 0.12, d: 0.08, q: {manoD: [0.1, 0.06], objD: 0.2}},
			{t: E.unica - 0.12, d: 0.07, v: 1.4, q: {manoD: [0.3, 0.36], objD: -0.12, curva: -0.1, cejasSuben: 1, gesto: 1, ojos: 'feliz', mira: 0.2, cabeza: -0.08}},
			{t: E.llave + 0.1, q: {objD: 0.16, manoD: [0.32, 0.38]}},
			// cae en cuenta de que eso la hace sospechosa
			{t: E.yoNo - 0.3, d: 0.05, v: 1.3, q: {ojos: 'susto', gesto: -0.2, boca: 0.1, mira: 0.3, pupila: [0.9, 0.7], cejas: 0.8, curva: 0}},
			{t: E.yoNo - 0.02, d: 0.05, v: 1.5, q: {brazoDAtras: true, manoD: [-0.02, -0.28], manoI: [-0.36, 0.14], objI: -0.5, mira: 0, pupila: [0, 0], hombros: 0.05, curva: -0.08, gesto: 0.4, cabeza: 0.1}},
			{t: E.fuiN, d: 0.06, q: {cabeza: -0.12, manoI: [-0.32, 0.22], tiembla: 0.6, anchoBoca: 0.12, gesto: 0.9}},
			// el chisme
			{t: E.dicen - 0.06, d: 0.1, v: 1.2, q: {ojos: 'normal', tiembla: 0, brazoDAtras: false, manoD: [0.02, 0.2], formaD: G, brazoDFrente: true, codoD: [1, -0.1], manoI: [-0.16, -0.2], objI: 0.2, hombros: 0.02, tronco: 0.1, curva: 0.12, cabeza: 0.12, mira: 0.35, pupila: [0.7, 0], gesto: 0.5, cejasSuben: 0.6, anchoBoca: 0.085}},
			{t: E.su - 0.24, q: {tronco: 0.14, mira: -0.2, pupila: [-0.7, 0]}},
			{t: E.esposo - 0.08, d: 0.05, v: 1.6, q: {brazoDFrente: false, manoD: [0.48, 0.24], formaD: SE, codoD: [1, -0.35], tronco: -0.04, curva: -0.12, cabeza: -0.06, mira: 0.6, pupila: [1, 0], cejas: -0.7, gesto: 0.9}},
		], 'N'),
		p: act(princesa, E.dicen - 0.4, E.c8 + 0.2, [
			{t: E.dicen - 0.4, corte: true, q: {x: -1.5, z: 0.0, mira: 0.8, manoD: [0.16, 0.3], formaD: A, manoI: [-0.2, -0.1], tronco: 0.2, cabeza: 0.2, ojos: 'normal', gesto: 0.1, cejasSuben: 1}},
			{t: E.dicen + 0.2, d: 0.16, q: {x: -0.78}},
			{t: E.esposo + 0.1, d: 0.05, v: 1.5, q: {ojos: 'susto', manoI: [-0.02, 0.26], manoD: [0.08, 0.28], formaI: A, formaD: A, boca: 0.8, gesto: -0.6, tronco: -0.04, cabeza: -0.08, curva: -0.12, cejas: 0.9, anchoBoca: 0.11}},
		]),
		g: act(guardia, E.dicen - 0.4, E.c8 + 0.2, [
			{t: E.dicen - 0.4, corte: true, q: {x: 1.7, z: -0.35, mira: -0.8, manoI: [-0.16, 0.3], formaI: A, tronco: -0.2, cabeza: -0.16, gesto: 0.1, cejasSuben: 1}},
			{t: E.dicen + 0.34, d: 0.16, q: {x: 0.92}},
			{t: E.esposo + 0.14, d: 0.05, v: 1.5, q: {ojos: 'susto', manoI: [-0.3, 0.3], manoD: [0.3, 0.26], formaI: A, formaD: A, boca: 0.8, gesto: -0.6, tronco: 0.06, cabeza: 0.06, curva: 0.12, cejas: 0.9, mira: 0.5, pupila: [1, 0]}},
		]),
		c: act(cocinera, E.dicen - 0.4, E.c8 + 0.2, [
			{t: E.dicen - 0.4, corte: true, q: {x: -0.32, z: -0.8, y: -0.5, mira: 0.3, manoD: [0.2, 0.3], formaD: A, gesto: 0.3, cejasSuben: 1}},
			{t: E.esposo + 0.12, d: 0.05, v: 1.5, q: {y: 0.14, ojos: 'susto', manoI: [-0.3, 0.3], manoD: [0.3, 0.3], formaI: A, formaD: A, boca: 0.9, gesto: -0.6, mira: 0.4, pupila: [1, 0], cejas: 0.9}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, 0.9, 0.4);
			X.plumero.visible = true;
			X.llave.visible = t < E.yoNo + 0.05;
			natalia.poner({...a.n.en(t), y: 0.07 * brinco(t, E.unica - 0.1, E.unica + 0.16), tono: VELAS}, c);
			const l = o.donde(X.llave);
			const k = prog(t, E.unica - 0.02, E.unica + 0.16) * (1 - prog(t, E.yoNo - 0.34, E.yoNo - 0.2));
			rayos.g.position.set(l[0], l[1] - 0.06, 0.16);
			rayos.poner(t, k);
			brillos.poner(t, [l[0], l[1], l[2] + 0.05], k);
			if (t > E.dicen - 0.3) {
				princesa.poner({...a.p.en(t), tono: VELAS}, c);
				princesa.peinado(prog(t, E.esposo + 0.1, E.esposo + 0.2), 0);
				guardia.poner({...a.g.en(t), y: 0.1 * brinco(t, E.esposo + 0.12, E.esposo + 0.4), tono: VELAS}, c);
				if (t > E.esposo + 0.08) cocinera.poner({...a.c.en(t), tono: VELAS}, c);
			}
		},
	};
}
