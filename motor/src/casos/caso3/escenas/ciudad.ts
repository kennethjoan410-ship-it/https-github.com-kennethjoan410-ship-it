import * as THREE from 'three';
import {Destellos} from '../../../carcel/utileria';
import {crearAterrizaje, crearMareo, crearPuf} from '../../../coco/efectos';
import {clamp, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog} from '../../../util';
import {Billete, billetito, Liston} from '../billete';
import {CAE, COMPRAS, ENSENA, LETRAS, SUBE, TAPA, TAXI, TONG} from '../eventos';
import {ALCANTARILLA, TIENDAS} from '../lugares';
import {A, brinco, entra, type Escena, G, type Mesa, OK, PU, RE, SE, SO, TINTAS, vibra} from '../mesa';
import {bolaHelado, Carrito, Taxi, tapaCalle, vapor} from '../utileria';

/* Todo lo que pasa en la calle: el Inspector sale de la alcantarilla, Memo y su helado, el listón mal escrito,
   el misterioso que compra en cada tienda… y con qué pagó Memo. */

const [AX, , AZ] = ALCANTARILLA;

/** 2. «Nueva York, 1938.» Pasa un taxi y el Inspector sube con la tapa de la alcantarilla de sombrero */
export function escenaNuevaYork(o: Mesa): Escena {
	const {E, act, niebla, donde} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const taxi = new Taxi(TINTAS);
	const tapa = tapaCalle();
	const nubes = Array.from({length: 7}, () => vapor(TINTAS));
	const polvo = crearAterrizaje(4);
	extra.add(taxi.g, tapa, ...nubes, polvo.g);
	const sube = SUBE(E);
	const cae = TAPA(E);
	const t0 = E.c2 - 0.3;
	const t1 = E.c2b + 0.2;
	const a = act(niebla, t0, t1, [
		{t: t0, corte: true, q: {x: AX, z: AZ, manoI: [-0.12, -0.2], manoD: [0.12, -0.2], formaI: PU, formaD: PU, cejas: -0.5, gesto: 0.4}},
		{t: sube + 0.16, d: 0.08, v: 1.5, q: {manoI: [-0.36, 0.05], formaI: A, manoD: [0.36, 0.05], formaD: A, cejasSuben: 0.6}},
		{t: E.york + 0.2, d: 0.1, q: {manoI: [-0.2, -0.1], formaI: PU, codoI: [-1, 0.1], manoD: [0.2, -0.18], formaD: PU, mira: -0.6, pupila: [-0.8, 0]}},
		{t: E.ano - 0.02, d: 0.08, v: 1.4, q: {manoD: [0.27, 0.22], formaD: SE, mira: 0, pupila: [0, 0], cabeza: 0.05, cejasSuben: 1}},
		{t: cae - 0.34, d: 0.1, q: {mira: 0.5, pupila: [0.6, 1], cabeza: -0.05, manoD: [0.22, 0.02], formaD: A}},
		{t: cae + 0.02, d: 0.04, v: 1.9, seco: true, q: {ojos: 'susto', hombros: 0.07, manoI: [-0.24, 0.1], manoD: [0.2, 0.12], formaI: A, formaD: A, gesto: -0.4, cejas: 0.8, curva: -0.1, mira: 0.8, pupila: [1, -0.6]}},
		{t: cae + 0.36, d: 0.1, q: {ojos: 'normal', hombros: 0, manoI: [-0.2, -0.12], formaI: PU, manoD: [0.1, -0.1], formaD: G, cejas: -0.3, gesto: 0.4, curva: 0, mira: 0, pupila: [0, 0]}},
	], 'I');
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			const [x0, x1] = TAXI(E);
			taxi.poner(lerp(AX - 1.4, AX + 3.4, prog(t, x0, x1)), 2.3, t, 0.95);
			taxi.g.visible = t < x1;
			const k = easeOutBack(clamp((t - sube) / 0.34), 1.5);
			const y = t < sube ? -2.4 : lerp(-2.4, 0, k);
			niebla.sombra.visible = false;
			if (t > sube - 0.02) o.inspector({...a.en(t), y, z: AZ + 0.02}, c, t, 0.75 * brinco(t, sube, sube + 0.5));
			// la tapa: cerrada, de sombrero y al suelo
			const s = donde(niebla.sombrero);
			const u = t - (cae - 0.46);
			if (t < sube) tapa.position.set(AX, 0.03 + 0.03 * Math.abs(Math.sin(t * 40)) * prog(t, sube - 0.2, sube - 0.02), AZ);
			else if (u < 0) {
				tapa.position.set(s[0] - 0.02, s[1] + 0.4, s[2] - 0.02);
				tapa.rotation.set(0, 0, -0.07 + 0.05 * Math.sin(t * 7));
			} else {
				const v = Math.min(u, 0.46);
				tapa.position.set(AX + 0.02 + 1.75 * v, Math.max(0.03, 1.98 + 1.25 * v - 11.9 * v * v), AZ - 0.02 - 0.3 * v);
				// gira y se queda bailando como moneda
				const w = Math.max(0, u - 0.46);
				const b = 0.34 * Math.exp(-w * 5);
				tapa.rotation.set(w > 0 ? b * Math.cos(w * 34) : 0, 0, w > 0 ? b * Math.sin(w * 34) : -0.07 - 6.21 * prog(v, 0, 0.46));
			}
			polvo.poner(t - cae, [AX + 0.83, 0.02, AZ + 0.1], 0.7, 0.2);
			// vapor de la alcantarilla
			nubes.forEach((g, i) => {
				const v = ((t * 0.62 + i / 7) % 1 + 1) % 1;
				const f = 1 + 1.2 * brinco(t, sube - 0.06, sube + 0.6);
				g.position.set(AX + 0.3 * Math.sin(i * 2.4) * (0.5 + v) * f, 0.05 + 1.25 * v, AZ - 0.1 - 0.05 * i);
				g.scale.setScalar(Math.max(0.01, (0.5 + 1.1 * v) * (1 - v) * 1.4 * f));
			});
		},
	};
}

const CARRO = -6.25;
/** 3. «¿Y por qué me ven a MÍ?» Todos voltean a ver al del antifaz… con helado */
export function escenaYo(o: Mesa): Escena {
	const {E, act, memo, niebla, heladero, lupa, helado, X} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const carro = new Carrito(TINTAS);
	carro.g.position.set(CARRO, 0, 0.1);
	const bola = bolaHelado(TINTAS);
	const charco = bolaHelado(TINTAS);
	extra.add(carro.g, bola, charco);
	const [cae, pega] = CAE(E);
	const t0 = E.c3 - 0.3;
	const t1 = E.c4 + 0.2;
	const a = {
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {x: -5.06, z: 0.62, manoI: [-0.2, -0.16], formaI: RE, manoD: [0.02, 0.1], formaD: SO, codoD: [1, -0.6], brazoDFrente: true, ojos: 'feliz', gesto: 1, boca: 0.3, mira: 0.3, cabeza: 0.1, habla: 0.5}},
			{t: E.c3 + 0.24, d: 0.06, v: 1.6, q: {ojos: 'normal', mira: 0.7, pupila: [1, 0], cabeza: -0.05, cejasSuben: 0.8, manoD: [0.12, 0.06]}},
			{t: E.ven - 0.06, d: 0.07, v: 1.5, q: {mira: -0.7, pupila: [-1, 0], cabeza: 0.06, cejas: 0.6}},
			{t: E.ami - 0.05, d: 0.05, v: 1.8, q: {manoI: [0.07, -0.13], formaI: SE, giroI: -0.5, codoI: [-1, -0.2], mira: 0, pupila: [0, 0], ojos: 'susto', gesto: -0.3, cejas: 0.9, cejasSuben: 1, curva: -0.08, hombros: 0.04, manoD: [0.2, 0.04]}},
			{t: pega + 0.02, d: 0.05, v: 1.5, q: {pupila: [0.7, -1], cabeza: -0.1, gesto: -0.8}},
		], 'M'),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: -3.2, z: 0.95, manoD: [-0.28, 0.1], formaD: PU, objD: 0.5, brazoDFrente: true, manoI: [-0.2, -0.18], formaI: PU, mira: -0.8, pupila: [-1, 0], cejas: -0.7, tronco: -0.1}},
			{t: E.c3 + 0.12, d: 0.12, v: 1.8, q: {x: -4.16}},
			{t: E.ami - 0.02, d: 0.06, v: 1.5, q: {cejas: 0.4, cejasSuben: 1, tronco: 0.02, cabeza: 0.06}},
		]),
		h: act(heladero, t0, t1, [
			{t: t0, corte: true, q: {x: -5.82, z: -0.25, manoI: [-0.2, -0.05], formaI: RE, manoD: [0.24, -0.02], formaD: OK, ojos: 'feliz', gesto: 1}},
			{t: E.c3 + 0.34, d: 0.07, v: 1.4, q: {ojos: 'medio', mira: 0.8, pupila: [1, 0], gesto: -0.2, cejas: -0.6, manoD: [0.34, 0.06], formaD: SE, cabeza: -0.08}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			carro.poner(t);
			heladero.poner(a.h.en(t), c);
			memo.embarra(true);
			X.helado.visible = true;
			helado.quedan(t < cae ? 3 : 2, t > cae - 0.3 && t < cae ? 1.4 * prog(t, cae - 0.3, cae) * Math.sin(t * 38) : 0);
			memo.moverPompon(0.2 * vibra(t, E.ami, 5, 18), 0);
			memo.poner({...a.m.en(t), y: 0.05 * brinco(t, E.ami - 0.05, E.ami + 0.16)}, c);
			X.lupa.visible = true;
			lupa.g.scale.setScalar(1.05);
			lupa.ve(1, -0.9, 0.1, brinco(t, E.ven + 0.12, E.ven + 0.24));
			o.inspector(a.i.en(t), c, t, 0.06);
			const h = [memo.g.position.x + 0.36, 1.28, 0.78];
			const k = prog(t, cae, pega);
			bola.visible = t >= cae && t < pega;
			bola.position.set(h[0] + 0.1 * k, lerp(h[1], 0.09, k * k), h[2]);
			bola.rotation.z = -1.4 * k;
			charco.visible = t >= pega;
			charco.position.set(h[0] + 0.1, 0.05, h[2]);
			charco.scale.set(1.5 + 0.5 * vibra(t, pega, 6, 24), 0.5 - 0.3 * vibra(t, pega, 6, 24), 1);
		},
	};
}

/** 6. «Pista dos: escribió mal WASHINGTON» */
export function escenaMal(o: Mesa): Escena {
	const {E, act, niebla, billete, papel, lupa, X} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const li = new Liston(TINTAS);
	const brilla = new Destellos(16, 6, 1.0, 0.6);
	extra.add(li.g, brilla.c.mesh);
	const [rojo, salta] = LETRAS(E);
	const t0 = E.c6 - 0.3;
	const t1 = E.c7 + 0.2;
	const CX = -3.0;
	const LISTON = 2.58;
	const a = {
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: CX - 0.64, z: 0.5, manoD: [0.14, 0.14], formaD: PU, objD: 0, mira: 0.2, pupila: [0.2, 1], cejas: -0.5, manoI: [-0.2, -0.14], formaI: PU, cabeza: 0.08}},
			{t: E.escribio, d: 0.2, q: {manoD: [0.3, 0.16], pupila: [0.8, 1], mira: 0.4}},
			{t: rojo, d: 0.05, v: 1.7, q: {ojos: 'susto', cejas: 0.6, cejasSuben: 1, manoD: [0.24, 0.14], tronco: -0.06, manoI: [-0.32, 0.12], formaI: A, pupila: [0.2, 1]}},
			{t: salta + 0.3, d: 0.08, q: {ojos: 'medio', mira: 0.8, pupila: [0.9, -0.7], cejas: -0.7, cejasSuben: 0, manoI: [-0.2, -0.1], formaI: PU, manoD: [0.3, 0.0], objD: -0.5, tronco: 0.06}},
		], 'I'),
		b: act(papel, t0, t1, [
			{t: t0, corte: true, q: {gesto: 1, ojos: 'normal', pupila: [0, 1], manoI: [-0.09, -0.12], formaI: PU, manoD: [0.05, 0.24], formaD: SE, giroD: 0.2}},
			{t: rojo + 0.02, d: 0.05, v: 1.7, q: {ojos: 'susto', gesto: -0.7, boca: 0.5, cejas: 0.9, cejasSuben: 1, manoI: [-0.04, 0.12], manoD: [0.04, 0.12], formaI: A, formaD: A, pupila: [-0.3, 1]}},
			{t: salta + 0.26, d: 0.08, v: 1.4, q: {ojos: 'dormido', boca: 0, gesto: -0.6, manoI: [0.36, 0.03], formaI: A, manoD: [-0.36, 0.01], formaD: A, codoI: [-0.3, -1], codoD: [0.3, -1], cabeza: 0.1, giroD: 0}},
			{t: salta + 0.62, d: 0.07, q: {ojos: 'normal', manoD: [-0.16, -0.06], pupila: [-0.2, 0]}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			const e = easeOutBack(clamp((t - E.c6 - 0.02) / 0.26), 1.5);
			li.g.position.set(CX, lerp(4.4, LISTON, e), 0.3);
			li.g.scale.setScalar(0.86);
			li.g.rotation.z = 0.04 * vibra(t, E.c6 + 0.2, 4, 15) + 0.03 * vibra(t, rojo, 5, 30);
			const k = prog(t, salta, salta + 0.26);
			li.poner(t, prog(t, rojo, rojo + 0.05), easeInOutSine(k));
			brilla.poner(t, [CX - 0.4, LISTON, 0.5], brinco(t, salta + 0.16, salta + 0.8));
			X.lupa.visible = true;
			lupa.ve(1, 0.3, 0.9, brinco(t, E.c6 + 0.4, E.c6 + 0.52));
			o.inspector(a.i.en(t), c, t, 0.05);
			const esc = 1.2;
			billete.poner({...a.b.en(t), x: CX + 0.54, z: 0.62, y: Billete.PIES * esc + 0.09 * brinco(t, rojo - 0.02, rojo + 0.2), escala: esc, anda: 0.12, onda: 0.18 + 0.7 * brinco(t, rojo, rojo + 0.5), fase: t * 7, rubor: 0.6 + 0.9 * prog(t, salta + 0.2, salta + 0.4)}, c);
		},
	};
}

/** x del misterioso y del Inspector que lo sigue… viendo para el otro lado */
const PARA = TIENDAS.map((x) => x + 0.06);
export function misterioEn(t: number, E: Mesa['E']) {
	const s = COMPRAS(E);
	if (t < s[0] - 0.12) return lerp(PARA[0] - 1.5, PARA[0], easeOutCubic(prog(t, E.c7 - 0.1, s[0] - 0.12)));
	for (let i = 0; i < 3; i++) if (t < s[i + 1] - 0.12) return lerp(PARA[i], PARA[i + 1], easeInOutSine(prog(t, s[i] + 0.2, s[i + 1] - 0.12)));
	return lerp(PARA[3], PARA[3] + 3.4, prog(t, s[3] + 0.2, s[3] + 0.75) ** 1.5);
}
/** 7. «Pista tres: nunca paga dos veces en la misma tienda» */
export function escenaTiendas(o: Mesa): Escena {
	const {E, act, niebla, embozado, lupa, X} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const pegados = TIENDAS.map((x) => {
		const g = new THREE.Group();
		const b = billetito('feo', undefined, 420);
		g.add(b);
		g.position.set(x + 0.44, 1.12, -1.12);
		extra.add(g);
		return g;
	});
	const puf = COMPRAS(E).map((_, i) => crearPuf(6 + i));
	const mareo = crearMareo();
	const pies = crearAterrizaje(9);
	extra.add(...puf.map((x) => x.mesh), mareo.raiz, pies.g);
	const s = COMPRAS(E);
	const tong = TONG(E);
	const FAROL = 8.6;
	const t0 = E.c7 - 0.3;
	const t1 = E.c8 + 0.2;
	const sigue = (t: number) => misterioEn(t - 0.22, E) - 1.12;
	const desde = s[3] - 0.3;
	const iX = (t: number) => (t < desde ? sigue(t) : lerp(sigue(desde), FAROL - 0.2, prog(t, desde, tong) ** 1.25) - 0.16 * easeOutCubic(prog(t, tong, tong + 0.16)));
	const cam = new THREE.Vector3();
	const a = {
		e: act(embozado, t0, t1, [
			{t: t0, corte: true, q: {manoI: [-0.16, -0.12], manoD: [0.12, -0.02], formaD: SO, mira: 0.7, pupila: [1, 0]}},
			...s.flatMap((e) => [
				{t: e - 0.1, d: 0.06, v: 1.6, q: {manoD: [0.26, 0.24] as [number, number], mira: -0.4, pupila: [-0.8, 0] as [number, number], tronco: -0.08}},
				{t: e + 0.14, d: 0.06, v: 1.5, q: {manoD: [0.12, -0.02] as [number, number], mira: 0.7, pupila: [1, 0] as [number, number], tronco: 0.1}},
			]),
		]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {manoD: [-0.3, 0.1], formaD: PU, objD: 0.4, brazoDFrente: true, manoI: [-0.22, 0.02], formaI: A, mira: -0.8, pupila: [-1, 0], cejas: -0.7, gesto: 0.3, tronco: 0.06}},
			{t: tong - 0.02, d: 0.04, v: 1.9, seco: true, q: {ojos: 'susto', manoD: [0.2, 0.2], manoI: [-0.34, 0.2], formaD: A, curva: 0.16, cabeza: 0.16, gesto: -0.6, mira: 0, pupila: [0, 0], cejas: 0.9, cejasSuben: 1, hombros: 0.05}},
			{t: tong + 0.12, d: 0.06, q: {ojos: 'dormido', cabeza: -0.16, manoD: [0.1, -0.1], manoI: [-0.2, 0.0]}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			pegados.forEach((g, i) => {
				const k = entra(t, s[i], 0.18, 2.4);
				g.visible = k > 0.01;
				g.scale.setScalar(Math.max(0.01, 0.78 * k));
				g.rotation.z = (i % 2 ? 0.1 : -0.12) + 0.2 * vibra(t, s[i], 6, 26);
				puf[i].poner(t - s[i], [TIENDAS[i] + 0.44, 1.12, -1.0], 0.4);
			});
			const x = misterioEn(t, E);
			const v = (misterioEn(t + 0.02, E) - misterioEn(t - 0.02, E)) / 0.04;
			const pasa = clamp(v / 2.4);
			X.billeteE.visible = s.some((e) => t > e - 0.34 && t < e);
			embozado.vida(t, 0.3 + pasa);
			const f = t * 26;
			embozado.poner({...a.e.en(t), x, z: 0.3, y: 0.05 * pasa * Math.abs(Math.sin(f)), pieI: [-0.09 + 0.12 * pasa * Math.sin(f), 0.06 * pasa * Math.max(0, Math.cos(f))], pieD: [0.09 - 0.12 * pasa * Math.sin(f), 0.06 * pasa * Math.max(0, -Math.cos(f))], puntaI: 1, puntaD: 1}, c);
			// el Inspector camina de espaldas, muy concentrado… hacia el farol
			const xi = iX(t);
			lugar.farol.rotation.z = 0.075 * vibra(t, tong, 5, 26);
			const vi = clamp((iX(t + 0.02) - iX(t - 0.02)) / 0.04 / 2.2);
			const w = t * 17;
			X.lupa.visible = true;
			lupa.g.scale.setScalar(1.1);
			lupa.ve(1, -0.9, 0, 0);
			niebla.saluda(0.8 * brinco(t, tong, tong + 0.4));
			cam.copy(c);
			const seco = t > tong ? 0 : vi;
			o.inspector({...a.i.en(t), x: xi, z: -0.4, y: 0.04 * seco * Math.abs(Math.sin(w)), pieI: [-0.09 + 0.17 * seco * Math.sin(w), 0.1 * seco * Math.max(0, Math.cos(w))], pieD: [0.09 - 0.17 * seco * Math.sin(w), 0.1 * seco * Math.max(0, -Math.cos(w))]}, cam, t, 0.12 * vi);
			mareo.actualizar(t, prog(t, tong + 0.02, tong + 0.12), [xi - 0.02, 2.06, -0.36], c);
			pies.poner(t - tong, [xi, 0.02, -0.3], 0.6, 0.16);
		},
	};
}

/** 18. «¿Ven? ¡YO no fui!»: Memo baila con dos helados nuevos */
export function escenaYoNo(o: Mesa): Escena {
	const {E, act, memo, heladero, X} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const carro = new Carrito(TINTAS);
	carro.g.position.set(CARRO, 0, 0.1);
	const brilla = new Destellos(16, 3, 1.5, 1.4);
	extra.add(carro.g, brilla.c.mesh);
	const t0 = E.c18 - 0.3;
	const t1 = E.c19 + 0.2;
	const a = {
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {x: -5.0, z: 0.62, manoI: [-0.26, 0.02], formaI: A, manoD: [0.24, 0.08], formaD: SO, gesto: 1, ojos: 'feliz', cadera: -0.05}},
			{t: E.yoNo - 0.05, d: 0.06, v: 1.6, q: {manoI: [0.07, -0.13], formaI: SE, giroI: -0.5, ojos: 'normal', cejasSuben: 1, cadera: 0.06, manoD: [0.34, 0.24], tronco: -0.05}},
			{t: E.yoNo + 0.26, d: 0.08, v: 1.4, q: {manoI: [-0.34, 0.26], formaI: A, giroI: 0, ojos: 'feliz', cadera: -0.06, manoD: [0.3, 0.3], cabeza: 0.1}},
			{t: E.yoNo + 0.5, d: 0.08, q: {cadera: 0.06, cabeza: -0.1, manoI: [-0.3, 0.3], manoD: [0.34, 0.24]}},
		], 'M'),
		h: act(heladero, t0, t1, [{t: t0, corte: true, q: {x: -5.86, z: -0.25, manoI: [-0.2, -0.05], formaI: RE, manoD: [0.3, 0.12], formaD: OK, ojos: 'feliz', gesto: 1, cadera: 0.04}}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			carro.poner(t);
			heladero.poner(a.h.en(t), c);
			memo.embarra(true);
			X.helado.visible = true;
			memo.moverPompon(0.25 * Math.sin(t * 14), 0.02);
			memo.poner({...a.m.en(t), y: 0.07 * Math.abs(Math.sin((t - E.c18) * 9)) * prog(t, E.yoNo, E.yoNo + 0.1)}, c);
			brilla.poner(t, [-5.0, 1.5, 0.3], 0.8 * prog(t, E.yoNo, E.yoNo + 0.1));
		},
	};
}

/** 19 y 20. «Memo… ¿con qué pagaste ese helado?» «Eeeh… ¡Suscríbanse!» */
export function escenaHelado(o: Mesa): Escena {
	const {E, act, memo, niebla, heladero, lupa, X} = o;
	const lugar = o.lugares.ciudad();
	const extra = new THREE.Group();
	const carro = new Carrito(TINTAS);
	carro.g.position.set(CARRO, 0, 0.1);
	const brilla = new Destellos(18, 8, 1.1, 0.7);
	const puf = crearPuf(12);
	extra.add(carro.g, brilla.c.mesh, puf.mesh);
	const muestra = ENSENA(E);
	const huye = E.sus2 - 0.04;
	const t0 = E.c19 - 0.3;
	const t1 = E.c21 + 0.2;
	const a = {
		m: act(memo, t0, t1, [
			{t: t0, corte: true, q: {x: -5.0, z: 0.62, manoI: [-0.3, 0.2], formaI: A, manoD: [0.3, 0.16], formaD: SO, gesto: 1, ojos: 'feliz'}},
			{t: E.c19 + 0.14, d: 0.06, v: 1.6, q: {ojos: 'normal', mira: 0.7, pupila: [1, 0.2], gesto: 0.2, cejasSuben: 1, manoI: [-0.2, -0.12], formaI: PU, manoD: [0.14, 0.02]}},
			{t: E.pagaste - 0.02, d: 0.08, q: {ojos: 'susto', gesto: -0.4, cejas: 0.9, pupila: [0, 0], mira: 0, hombros: 0.06, tiembla: 0.7}},
			{t: muestra + 0.1, d: 0.06, v: 1.6, q: {mira: -0.8, pupila: [-1, 0.6], gesto: -0.9, boca: 0.4, manoI: [-0.04, 0.12], formaI: A, tiembla: 1}},
			{t: E.eh - 0.02, d: 0.07, q: {mira: 0, pupila: [0.8, 0], gesto: 0.7, boca: 0, cejas: 0.9, manoI: [-0.3, 0.02], formaI: A, hombros: 0.07, cabeza: 0.1}},
			{t: E.eh + 0.42, d: 0.07, q: {pupila: [-0.8, 0], cabeza: -0.06}},
			{t: E.sus1 - 0.05, d: 0.05, v: 1.9, q: {ojos: 'feliz', gesto: 1, manoI: [-0.36, 0.34], formaI: A, manoD: [0.36, 0.3], formaD: SO, hombros: 0, curva: -0.1, cabeza: 0, tiembla: 0, anchoBoca: 0.11}},
			{t: E.sus1 + 0.5, d: 0.08, q: {manoI: [-0.3, 0.12], formaI: SE, cadera: 0.05, cejasSuben: 1, ojos: 'normal'}},
			{t: huye, d: 0.06, v: 1.6, q: {manoI: [-0.32, 0.3], formaI: A, manoD: [0.32, 0.26], ojos: 'susto', tronco: 0.2, mira: 0.5, gesto: 0.6}},
		], 'M', [{t0: huye + 0.12, t1: E.c21 - 0.02, de: [-5.0, 0.62], a: [-2.9, 0.9], corre: 1}]),
		i: act(niebla, t0, t1, [
			{t: t0, corte: true, q: {x: -3.1, z: 0.9, manoD: [-0.2, 0.12], formaD: PU, objD: 0.4, brazoDFrente: true, manoI: [-0.2, -0.16], formaI: PU, mira: -0.7, pupila: [-1, 0], cejas: -0.6, gesto: 0.2, tronco: -0.06}},
			{t: E.c19 + 0.04, d: 0.12, v: 1.8, q: {x: -4.14}},
			{t: E.conQue + 0.1, d: 0.08, q: {manoD: [-0.24, 0.04], cejasSuben: 0.8, cabeza: -0.06}},
			{t: muestra + 0.14, d: 0.07, v: 1.4, q: {mira: -0.8, pupila: [-1, 0.6], ojos: 'susto', cejas: 0.4, cejasSuben: 1, manoI: [-0.3, 0.1], formaI: A}},
			{t: E.eh + 0.1, d: 0.08, q: {ojos: 'medio', cejas: -0.9, cejasSuben: 0, manoI: [-0.2, -0.12], formaI: PU, tronco: -0.1, pupila: [-1, 0]}},
			{t: E.sus1, d: 0.07, q: {cabeza: -0.12, ojos: 'medio', cejas: 0.2}},
			{t: huye + 0.05, d: 0.06, v: 1.5, q: {ojos: 'susto', manoI: [-0.3, 0.2], formaI: A, tronco: 0.12, cejasSuben: 1}},
		], 'I', [{t0: huye + 0.4, t1: E.c21 + 0.1, de: [-4.14, 0.9], a: [-2.3, 0.7], corre: 1}]),
		h: act(heladero, t0, t1, [
			{t: t0, corte: true, q: {x: -5.86, z: -0.25, manoI: [-0.2, -0.05], formaI: RE, manoD: [0.2, -0.1], formaD: RE, ojos: 'feliz', gesto: 0.8, mira: 0.4}},
			{t: muestra - 0.06, d: 0.06, v: 1.8, q: {manoD: [0.06, 0.42], formaD: SO, codoD: [1, 0.2], ojos: 'medio', cejas: -0.7, gesto: -0.6, mira: 0.5, pupila: [0.8, 0], manoI: [-0.22, -0.02], formaI: PU, codoI: [-1, 0.1]}},
			{t: huye + 0.1, d: 0.07, v: 1.5, q: {manoI: [-0.3, 0.26], formaI: PU, tronco: 0.14, boca: 0.8, ojos: 'normal', cejas: -1}},
		], undefined, [{t0: huye + 0.5, t1: E.c21 + 0.1, de: [-5.86, -0.25], a: [-4.3, 0.4], corre: 1}]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t);
			carro.poner(t, brinco(t, huye, huye + 0.4));
			X.billeteMemo.visible = t > muestra - 0.04;
			X.billeteMemo.scale.setScalar(Math.max(0.01, entra(t, muestra - 0.04, 0.2, 1.8)));
			heladero.poner(a.h.en(t), c);
			brilla.poner(t, [-5.7, 2.0, 0.1], t > muestra && t < E.eh ? 0.8 : 0);
			memo.embarra(true);
			X.helado.visible = true;
			memo.moverPompon(0.2 * vibra(t, muestra, 4, 18) + 0.3 * vibra(t, E.sus1, 5, 16), 0.1 * brinco(t, E.sus1, E.sus1 + 0.3));
			const m = a.m.en(t);
			memo.poner({...m, y: (m.y ?? 0) + 0.14 * brinco(t, E.sus1 - 0.04, E.sus1 + 0.22) + 0.09 * brinco(t, huye - 0.02, huye + 0.12)}, c);
			puf.poner(t - huye - 0.14, [-5.05, 0.1, 0.66], 0.8);
			X.lupa.visible = true;
			lupa.ve(1, -0.9, t > muestra && t < E.eh ? 0.7 : 0, brinco(t, E.c19 + 0.5, E.c19 + 0.62));
			o.inspector(a.i.en(t), c, t, 0.06 + 0.5 * prog(t, huye + 0.4, huye + 0.5));
		},
	};
}
