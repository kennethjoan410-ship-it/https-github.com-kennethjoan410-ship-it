import * as THREE from 'three';
import {easeOutBack, easeOutCubic, lerp, prog} from '../../../util';
import {lluviaBilletes} from '../billete';
import {ESCUPE, PLAF} from '../eventos';
import {A, brinco, type Escena, type Mesa, vibra} from '../mesa';

/** 2b. «Alguien imprime billetes falsos… ¡de UN dólar!»: la ventana misteriosa y el billete que se estampa */
export function escenaVentana(o: Mesa): Escena {
	const {E, act, billete, papel} = o;
	const lugar = o.lugares.ventana();
	const extra = new THREE.Group();
	const s = ESCUPE(E);
	const soplos = s.map((_, i) => lluviaBilletes(20 + i * 3, 15, {fuera: [0.4, 1.7], arriba: [1.0, 3.0], grav: 2.3, vida: [1.3, 2.3], tam: [0.2, 0.32], riego: 0.16, roce: 1.4}));
	extra.add(...soplos.map((x) => x.mesh));
	const plaf = PLAF(E);
	const a = act(papel, E.c2b - 0.3, E.c3 + 0.2, [
		{t: E.c2b - 0.3, corte: true, q: {manoI: [-0.06, 0.2], manoD: [0.06, 0.2], formaI: A, formaD: A, ojos: 'feliz', gesto: 1, boca: 0.8}},
		{t: plaf - 0.02, d: 0.03, v: 2.2, seco: true, q: {manoI: [-0.02, 0.17], manoD: [0.02, 0.17], ojos: 'susto', gesto: -0.2, boca: 0.5, cejas: 0.8, cejasSuben: 1}},
		{t: plaf + 0.3, d: 0.08, v: 1.4, q: {ojos: 'normal', gesto: 1, boca: 0.3, cejas: 0.4, manoD: [0.0, 0.22], pupila: [0, 0]}},
	]);
	return {
		lugar,
		extra,
		poner(t, c) {
			lugar.poner(t, 1 + 0.5 * prog(t, E.imprime - 0.1, E.imprime));
			// la imprenta brinca en cada golpe
			const g = s.reduce((k, e) => Math.max(k, brinco(t, e - 0.05, e + 0.14)), 0);
			lugar.imprenta.g.position.y = 0.56 + 0.09 * g;
			lugar.imprenta.g.scale.set(1 + 0.05 * g, 1 - 0.07 * g + 0.16 * brinco(t, s[0], s[0] + 0.1), 1);
			soplos.forEach((x, i) => x.poner(t - s[i], [-0.2, 1.15, 0.25], 1));
			// el billete vivo sale volando y ¡plaf!
			const sale = E.falsos + 0.3;
			const k = prog(t, sale, plaf);
			if (t < sale) return;
			const e = k * k;
			const cae = prog(t, plaf + 0.42, E.c3 + 0.1);
			const apl = Math.exp(-Math.max(0, t - plaf) * 12);
			const q = {...a.en(t), x: lerp(-0.2, 0.0, e) + 0.3 * Math.sin(k * 5) * (1 - k), y: lerp(1.15, 1.6, easeOutBack(k, 1.1)) - 0.34 * cae * cae, z: lerp(0.3, c.z - 2.42, e), escala: 1, giro: (1 - e) * 5.2 + 0.1 * vibra(t, plaf, 6, 28), onda: t < plaf ? 1 : 0.18, fase: t * 12, estira: 1 + 0.28 * (t > plaf ? apl * Math.cos((t - plaf) * 34) : 0), rubor: 0.8};
			billete.poner(t < plaf - 0.03 ? {...q, manoI: undefined, manoD: undefined} : q, c);
			billete.g.position.y += 0.02 * easeOutCubic(k);
		},
	};
}
