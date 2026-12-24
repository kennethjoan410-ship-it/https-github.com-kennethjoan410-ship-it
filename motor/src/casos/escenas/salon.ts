import * as THREE from 'three';
import {haz} from '../../banco/lobby';
import {Destellos} from '../../carcel/utileria';
import {crearConfeti} from '../../coco/efectos';
import {clamp, prog} from '../../util';
import {BANCADOS, pasaEn, pruebaEn} from '../eventos';
import {BANCA} from '../lugares';
import {caraVacia, CARTEL, cartelBusca, crearPagares, papelHuella, Polilla, PU as TINTAS, riega, tacha} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, PU, SE, vibra} from './base';

/* En el salón del palacio: el cartel sin cara, la prueba del zapato y el príncipe con sus deudas. */

const CX = 0.1;
export const HOYO = (z = 0): [number, number, number] => [CX, CARTEL.cara, z];
export function escenaCartel(o: Mesa): Escena {
	const {E, act, memo, niebla, princesa, guardia, X} = o;
	const lugar = o.lugares.salon();
	const extra = new THREE.Group();
	const cartel = cartelBusca();
	cartel.position.set(CX, 0, 0);
	const vacia = caraVacia();
	const foco = haz(0.75, 0.16, 3.4, '#FFF2B8', 0.4);
	extra.add(cartel, vacia, foco);
	const sale = E.rostro + 0.62;
	const a = {
		m: act(memo, sale - 0.5, E.c3 + 0.2, [
			{t: sale - 0.5, corte: true, q: {x: CX, z: -0.24, y: -0.9, manoI: [-0.1, -0.4], manoD: [0.1, -0.4], gesto: 0.8, ojos: 'normal'}},
			{t: sale - 0.04, d: 0.08, v: 1.3, q: {y: 0.25, cejasSuben: 1}},
			{t: E.yo + 0.06, q: {mira: -0.5, pupila: [-1, 0], gesto: 0.3, cejas: 0.4}},
			{t: E.yo + 0.5, q: {mira: 0.5, pupila: [1, 0], cejas: 0.6}},
			{t: E.ven - 0.08, d: 0.06, q: {mira: 0, pupila: [0, 0], ojos: 'susto', gesto: -0.2, cejas: 0.9}},
			{t: E.ami - 0.04, d: 0.05, v: 1.4, q: {y: 0.3, gesto: -0.6, cabeza: 0.12, anchoBoca: 0.11, cejasSuben: 1}},
		], 'M'),
		i: act(niebla, E.c2c - 0.3, E.c3 + 0.2, [
			{t: E.c2c - 0.3, corte: true, q: {x: -1.02, z: 0.35, mira: 0.3, manoD: [0.32, 0.14], formaD: A, giroD: -0.4, manoI: [-0.18, -0.06], formaI: PU, gesto: 0.4, cejas: -0.6, curva: -0.06}},
			{t: E.sin - 0.05, d: 0.06, v: 1.3, q: {manoD: [0.4, 0.3], formaD: SE, giroD: -0.4, mira: 0.7, pupila: [1, 0.3], tronco: 0.08, cejasSuben: 1}},
			{t: E.yo + 0.12, d: 0.08, q: {manoD: [0.16, 0.24], formaD: PU, objD: -0.1, tronco: 0.16, curva: 0.1, mira: 0.8, cejas: -0.8, ojos: 'medio', manoI: [-0.26, 0.02]}},
			{t: E.ami, d: 0.06, q: {tronco: 0.2, ojos: 'normal', cejasSuben: 1}},
		], 'I'),
		p: act(princesa, E.c2c - 0.3, E.c3 + 0.2, [
			{t: E.c2c - 0.3, corte: true, q: {x: 1.2, z: 0.3, mira: -0.5, manoI: [-0.04, 0.16], formaI: G, manoD: [0.06, 0.1], formaD: G, gesto: -0.5, cejas: 0.8, cabeza: -0.05}},
			{t: sale + 0.1, d: 0.06, v: 1.4, q: {ojos: 'susto', mira: -0.8, pupila: [-1, 0], manoI: [-0.24, 0.2], formaI: A, curva: 0.1, boca: 0.4}},
			{t: E.ven, d: 0.06, v: 1.3, q: {ojos: 'normal', manoI: [-0.42, 0.24], formaI: SE, cejas: -0.8, boca: 0.1, gesto: -0.7, tronco: -0.08}},
		]),
		g: act(guardia, E.c2c - 0.3, E.c3 + 0.2, [
			{t: E.c2c - 0.3, corte: true, q: {x: -0.98, z: -0.6, y: 0.14, mira: 0.4, gesto: 0.1, manoI: [-0.08, -0.4], manoD: [0.08, -0.4]}},
			{t: E.ven + 0.06, d: 0.06, v: 1.3, q: {mira: 0.8, pupila: [1, 0], manoD: [0.4, 0.3], formaD: SE, cejas: -0.8, tronco: 0.08}},
		]),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			X.lupa.visible = t > E.yo + 0.1;
			// el signo de pregunta se cae cuando Memo se asoma
			const f = clamp((t - sale + 0.1) / 0.4);
			vacia.visible = f < 1;
			vacia.position.set(CX + 0.02 * vibra(t, E.rostro, 5, 30), CARTEL.cara - 2.1 * f * f, -0.05 - 0.02 * f);
			vacia.rotation.z = 0.9 * f;
			cartel.rotation.z = 0.012 * vibra(t, sale, 5, 24);
			if (t > sale - 0.3) {
				memo.poner(a.m.en(t), c);
				memo.sombra.visible = false;
			}
			o.inspector(a.i.en(t), c, t, 0.04);
			princesa.poner(a.p.en(t), c);
			guardia.poner(a.g.en(t), c);
			const l = prog(t, E.ven - 0.05, E.ven + 0.06);
			foco.visible = l > 0.02;
			// detrás del cartel: que no le cambie el color
			foco.position.set(CX, 2.6, -0.42);
			foco.scale.set(1.35, 1, 0.3);
			(foco.material as THREE.MeshBasicMaterial).color.set('#FFF2B8').multiplyScalar(0.36 * l);
		},
	};
}

export function escenaZapato(o: Mesa): Escena {
	const {E, act, niebla, cocinera, guardia, natalia, ganso, principe, princesa, memo} = o;
	const lugar = o.lugares.salon();
	const extra = new THREE.Group();
	const papel = papelHuella(TINTAS, 0.92);
	const confeti = crearConfeti(17);
	const tachas = Object.keys(BANCADOS).map(() => tacha());
	extra.add(papel, confeti.mesh, ...tachas);
	const xs = Object.values(BANCADOS);
	/** cuándo pasa el papel frente a cada quien */
	const pasa = pasaEn(E);
	pasa[6] = E.queda - 0.12;
	const Y = BANCA.y;
	const Z = BANCA.z + 0.12;
	const sienta = (m: {m: {pierna: number}}) => Math.max(0, m.m.pierna - Y + 0.02);
	const cuerpo = (m: Mesa['cocinera'], i: number, extraQ = {}) => {
		const b = sienta(m);
		const p = pasa[i];
		return act(m, E.c5b - 0.5, E.c7 + 0.2, [
			{t: E.c5b - 0.5, corte: true, q: {x: xs[i], z: Z, baja: b, mira: -0.6, manoI: [-0.12, -0.32], manoD: [0.14, -0.32], gesto: 0.3, cejasSuben: 0.4, pupila: [-0.8, 0], ...extraQ}},
			{t: p - 0.26, d: 0.06, v: 1.3, q: {pieI: [-0.32, 0.36], pieGiroI: -0.25, manoI: [-0.3, 0.04], manoD: [0.28, -0.05], formaI: A, formaD: A, curva: 0.08, mira: 0.2, pupila: [0.4, -0.8], gesto: 0.8}},
			{t: p + 0.06, d: 0.06, v: 1.4, q: {mira: -0.4, pupila: [-0.8, -0.6], cejas: 0.5, gesto: 0.9, manoI: [-0.32, 0.16], manoD: [0.32, 0.14]}},
			{t: p + 0.4, q: {pieI: [-0.1, 0.02], pieGiroI: 0, manoD: [0.2, 0.0]}},
		]);
	};
	const a = {
		c: cuerpo(cocinera, 0),
		g: cuerpo(guardia, 1),
		n: cuerpo(natalia, 2),
		w: cuerpo(principe, 4),
		p: cuerpo(princesa, 5),
		m: act(memo, E.c5b - 0.5, E.c7 + 0.2, [
			{t: E.c5b - 0.5, corte: true, q: {x: xs[6], z: Z, baja: sienta(memo), mira: -0.6, pupila: [-1, 0], manoI: [-0.04, 0.1], formaI: G, manoD: [0.06, 0.08], formaD: G, tiembla: 0.7, gesto: -0.2, cejas: 0.8, hombros: 0.04}},
			{t: E.c6 - 0.02, d: 0.06, v: 1.3, q: {pieI: [-0.36, 0.4], pieGiroI: -0.2, manoI: [-0.22, 0.02], manoD: [0.3, 0.04], formaI: A, formaD: A, tiembla: 0, curva: 0.12, ojos: 'normal', pupila: [-0.6, -0.8], mira: -0.3, gesto: 0.2}},
			{t: E.queda - 0.04, d: 0.05, v: 1.5, q: {ojos: 'susto', gesto: 0.9, boca: 0.4, cejasSuben: 1, cejas: 0.2, manoI: [-0.4, 0.2], manoD: [0.4, 0.22], pupila: [0, -0.6]}},
			{t: E.soy - 0.1, d: 0.05, v: 1.5, q: {baja: 0.12, pieI: [-0.09, 0], pieGiroI: 0, manoI: [-0.2, -0.05], manoD: [0.2, -0.05], formaI: PU, formaD: PU, ojos: 'feliz', mira: 0, curva: 0.08}},
			{t: E.inocente - 0.08, d: 0.05, v: 1.6, seco: true, q: {baja: 0, manoI: [-0.34, 0.42], manoD: [0.34, 0.42], formaI: A, formaD: A, curva: -0.1, gesto: 1, pieI: [-0.26, 0.0], pieD: [0.26, 0.0]}},
			{t: E.inocente + 0.3, d: 0.08, q: {manoI: [-0.38, 0.3], manoD: [0.3, 0.44], cabeza: 0.12, pieI: [-0.09, 0], pieD: [0.09, 0]}},
			{t: E.inocente + 0.52, d: 0.08, q: {manoI: [-0.3, 0.44], manoD: [0.38, 0.3], cabeza: -0.12}},
		], 'M'),
		i: act(niebla, E.c5b - 0.5, E.c7 + 0.2, [
			{t: E.c5b - 0.5, corte: true, q: {z: 0.72, baja: 0.4, tronco: 0.12, curva: 0.1, manoD: [0.34, -0.3], formaD: G, manoI: [-0.38, 0.06], formaI: A, mira: 0.6, pupila: [1, -0.5], cejas: -0.7, gesto: 0.6, pieI: [-0.26, 0.05], pieD: [0.2, 0.02]}},
			{t: E.c6 + 0.1, q: {manoD: [0.34, -0.26], tronco: 0.1}},
			{t: E.queda + 0.1, d: 0.06, v: 1.3, q: {ojos: 'susto', manoD: [0.34, -0.2], cejas: 0.6, gesto: -0.5, cejasSuben: 1, curva: -0.04, tronco: -0.02}},
			{t: E.inocente + 0.1, d: 0.1, q: {ojos: 'medio', manoD: [0.22, -0.3], manoI: [-0.12, 0.2], formaI: PU, gesto: -0.7, cejas: 0.3, cabeza: 0.14, curva: 0.12}},
		], 'I'),
	};
	return {
		lugar,
		extra,
		poner(t, c) {
			const sentados = [[cocinera, a.c], [guardia, a.g], [natalia, a.n], [principe, a.w], [princesa, a.p]] as const;
			for (const [m, q] of sentados) if (Math.abs((q.en(t).x ?? 0) - c.x) < 2.4) m.poner(q.en(t), c);
			const h = pasa[3];
			ganso.poner({x: BANCADOS.ganso, z: Z, y: Y, escala: 0.92, mira: -1 + 2 * prog(t, h - 0.1, h + 0.05), estira: [0.02, 0.05 * brinco(t, h - 0.2, h + 0.5)], pico: 0.9 * brinco(t, h - 0.02, h + 0.3), alas: 0.9 * brinco(t, h - 0.06, h + 0.4), bravo: 1, cabeza: 0.08 * Math.sin(t * 9)}, c);
			const salta = 0.5 * brinco(t, E.inocente - 0.06, E.inocente + 0.38) + 0.16 * brinco(t, E.inocente + 0.38, E.inocente + 0.62);
			memo.suelo = 0;
			memo.poner({...a.m.en(t), y: salta}, c);
			const x = pruebaEn(t, E);
			o.inspector({...a.i.en(t), x}, c, t, clamp(0.9 * (prog(t, E.c5b, E.c5b + 0.3) - prog(t, E.c6 - 0.3, E.c6 + 0.05)) + 0.05));
			niebla.sombra.visible = true;
			const m = o.donde(niebla.enD);
			papel.position.set(m[0] + 0.06, m[1] + 0.14, m[2] + 0.05);
			papel.rotation.z = -0.12 + 0.06 * Math.sin(t * 11);
			tachas.forEach((q, i) => {
				const k = entra(t, pasa[i] + 0.02, 0.13, 2.4) * (1 - prog(t, pasa[i] + 0.42, pasa[i] + 0.52));
				q.visible = k > 0.01 && (i < 6 || t < E.soy);
				// encima del zapato que no quedó
				q.position.set(xs[i] - 0.26, i === 3 ? 0.95 : 0.72, 1.06);
				q.scale.setScalar(Math.max(0.001, 0.95 * k));
			});
			if (t > E.inocente - 0.02) confeti.poner(t - E.inocente, [1.62, 0.9, -0.72], 0.95, 0.02);
			else confeti.apagar();
		},
	};
}

export const PAGARES_Y = 3.4;
export function escenaPrincipe(o: Mesa): Escena {
	const {E, act, principe, princesa, natalia, niebla, X} = o;
	const lugar = o.lugares.salon();
	const extra = new THREE.Group();
	const hojas = crearPagares(23, 64);
	const hojas2 = crearPagares(29, 40);
	const polilla = new Polilla();
	const brillos = new Destellos(10, 61, 0.6, 0.6);
	extra.add(hojas.mesh, hojas2.mesh, polilla.g, brillos.c.mesh);
	// montón de papeles que sube por las piernas
	const monton: THREE.Mesh[] = [];
	for (let i = 0; i < 26; i++) {
		const q = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), hojas.copias.mesh.material as THREE.Material);
		const [r, lado] = riega(i);
		q.position.set((lado - 0.5) * 1.5, 0.05 + 0.34 * (1 - Math.abs(lado - 0.5) * 1.7) * r + 0.02, 0.42 + 0.3 * r + i * 0.002);
		q.rotation.set(-0.55 - 0.5 * r, 0.3 * (r - 0.5), (r - 0.5) * 2.4);
		monton.push(q);
		extra.add(q);
	}
	const a = {
		w: act(principe, E.c8 - 0.3, E.c9 + 0.2, [
			{t: E.c8 - 0.3, corte: true, q: {x: 0, z: 0.2, manoI: [-0.16, -0.06], formaI: PU, codoI: [-1, 0.1], manoD: [0.12, 0.3], formaD: G, gesto: 0.7, mira: 0.3, cabeza: 0.06, ojos: 'medio'}},
			{t: E.yoP - 0.03, d: 0.04, v: 1.6, q: {manoI: [0.02, 0.06], formaI: A, codoI: [-1, -0.35], manoD: [0.34, 0.24], formaD: A, ojos: 'susto', gesto: -0.5, cejas: 0.8, cejasSuben: 1, curva: -0.12, cabeza: -0.08, mira: 0, anchoBoca: 0.12}},
			{t: E.tenia - 0.06, d: 0.08, q: {manoI: [-0.14, -0.28], manoD: [0.14, -0.28], formaI: PU, formaD: PU, ojos: 'normal', gesto: -0.2, cejas: 0.7, pupila: [0.8, -0.2], curva: 0.04, cabeza: 0.08}},
			{t: E.deudas - 0.03, d: 0.05, v: 1.5, q: {manoI: [-0.36, -0.12], manoD: [0.36, -0.12], formaI: A, formaD: A, gesto: 0.4, anchoBoca: 0.11, hombros: 0.05, pupila: [0, 0], cabeza: -0.08}},
			{t: E.deudas + 0.34, d: 0.05, v: 1.4, q: {ojos: 'susto', pupila: [0, 1], manoI: [-0.2, 0.36], manoD: [0.2, 0.36], cabeza: 0, baja: 0.1, gesto: -0.6, boca: 0.5}},
			{t: E.pero - 0.05, d: 0.08, q: {ojos: 'normal', baja: 0.02, manoI: [-0.34, 0.02], manoD: [0.34, 0.02], boca: 0, gesto: 0.1, pupila: [-0.8, 0], mira: -0.4, cejas: 0.6}},
			{t: E.probarlo + 0.08, d: 0.06, v: 1.4, q: {ojos: 'feliz', gesto: 1, manoI: [-0.24, 0.3], formaI: PU, manoD: [0.3, 0.34], formaD: PU, mira: 0, curva: -0.08, cabeza: 0.08}},
		], 'W'),
		p: act(princesa, E.c8 - 0.3, E.pero + 0.4, [
			{t: E.c8 - 0.3, corte: true, q: {x: -1.12, z: 0.05, mira: 0.7, manoD: [0.44, 0.2], formaD: SE, manoI: [-0.18, -0.1], formaI: PU, cejas: -0.9, gesto: -0.7, tronco: 0.08}},
			{t: E.deudas + 0.1, d: 0.06, q: {ojos: 'susto', cejas: 0.8, manoD: [0.1, 0.26], formaD: A, manoI: [-0.1, 0.24], formaI: A, boca: 0.4}},
			{t: E.deudas + 0.5, d: 0.2, q: {x: -2.4}},
		]),
		n: act(natalia, E.c8 - 0.3, E.pero + 0.4, [
			{t: E.c8 - 0.3, corte: true, q: {x: 1.1, z: 0.05, mira: -0.7, manoI: [-0.44, 0.2], formaI: SE, manoD: [0.18, -0.1], formaD: PU, cejas: -0.7, gesto: 0.8, tronco: -0.08}},
			{t: E.deudas + 0.1, d: 0.06, q: {manoI: [-0.04, 0.24], formaI: A, ojos: 'feliz', gesto: 1, boca: 0.3, curva: 0.1}},
			{t: E.deudas + 0.5, d: 0.2, q: {x: 2.4}},
		]),
		i: act(niebla, E.pero - 0.4, E.c9 + 0.2, [
			{t: E.pero - 0.4, corte: true, q: {x: 1.9, z: 0.45, mira: -0.6, manoI: [-0.24, 0.22], formaI: G, manoD: [0.2, -0.24], formaD: PU, objD: -2.5, cejas: -0.7, gesto: 0, pupila: [-1, -0.2]}},
			{t: E.pero - 0.12, d: 0.14, v: 1.4, q: {x: 0.96}},
			{t: E.pudo - 0.05, d: 0.08, v: 1.3, q: {manoI: [-0.4, 0.06], formaI: A, manoD: [0.36, -0.02], objD: -0.5, hombros: 0.06, cejasSuben: 1, cejas: 0.6, gesto: -0.5, mira: 0, pupila: [0, 0], cabeza: 0.12}},
			{t: E.probarlo + 0.1, q: {hombros: 0.01, manoI: [-0.3, -0.12], cabeza: 0.05}},
		], 'I'),
	};
	const pag = E.deudas + 0.12;
	return {
		lugar,
		extra,
		poner(t, c) {
			principe.poner({...a.w.en(t), y: 0.1 * brinco(t, E.yoP - 0.02, E.yoP + 0.26)}, c);
			principe.sinDinero(entra(t, E.deudas - 0.04, 0.2, 2.4));
			if (t < E.pero + 0.3) {
				princesa.poner(a.p.en(t), c);
				natalia.poner(a.n.en(t), c);
			}
			if (t > E.pero - 0.3) {
				X.lupa.visible = X.papel.visible = true;
				X.papel.visible = false;
				o.inspector(a.i.en(t), c, t, 0.05);
			}
			// caen detrás del príncipe: que no le tapen la cara
			hojas.poner(t - pag, [0, PAGARES_Y, -0.75], 1, 0.06);
			hojas2.poner(t - pag - 0.3, [0.1, PAGARES_Y + 0.4, -0.7], 1, 0.06);
			if (t < pag) {
				hojas.apagar();
				hojas2.apagar();
			}
			monton.forEach((q, i) => {
				const k = entra(t, pag + 0.42 + i * 0.026, 0.14, 1.2);
				q.visible = k > 0.01;
				q.scale.setScalar(Math.max(0.001, k));
			});
			const v = prog(t, E.deudas, E.c9);
			polilla.poner(t, 0.34 + 0.35 * v, 0.72 + 1.5 * v, 0.5, prog(t, E.deudas + 0.02, E.deudas + 0.16));
			brillos.poner(t, [0, 1.5, 0.4], prog(t, E.probarlo + 0.1, E.probarlo + 0.2));
		},
	};
}
