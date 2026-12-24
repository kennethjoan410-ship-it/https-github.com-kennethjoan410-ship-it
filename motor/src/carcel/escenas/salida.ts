import {crearConfeti, crearMareo, crearPolvo} from '../../coco/efectos';
import {clamp, easeInOutSine, easeOutCubic, lerp, prog} from '../../util';
import {ARCO, Salida} from '../lugares/salida';
import {gotasLlanto} from '../utileria';
import {A, brinco, entra, type Escena, G, type Mesa, PU, RE, SE, SO, vibra} from './base';

/* 7 y 8. Hoy salía libre… pero se escapó: cinco años más. Goyo cierra con el ganso al lado. */

export function escenaSalida(o: Mesa): Escena {
	const {E, act, memo, rejas, chucho, latido, jefe, goyo, hoja, X} = o;
	const lugar = new Salida();
	const polvo = crearPolvo(8, ['#FFF2CF', '#F7E3B4', '#EBCB8E']);
	const polvo2 = crearPolvo(12, ['#FFF2CF', '#F7E3B4', '#D9C2A0']);
	const confeti = crearConfeti(6);
	const mareo = crearMareo();
	const llanto = gotasLlanto();
	lugar.raiz.add(polvo.mesh, polvo2.mesh, confeti.mesh, mareo.raiz, llanto.c.mesh);
	const cae = E.cae;
	const ZA = ARCO.z - 0.42;
	const sella = E.cinco + 0.02;
	const reja = E.mas + 0.04;

	const a = {
		memo: act(memo, E.c7 - 0.2, E.c9 + 0.1, [
			{t: E.c7 - 0.2, corte: true, q: {manoI: [-0.42, 0.24], manoD: [0.36, 0.36], formaI: A, formaD: A, ojos: 'susto', boca: 0.9, gesto: -0.3, cejas: 1, pieI: [-0.3, 0.2], pieD: [0.3, 0.3]}},
			{t: cae, d: 0.04, seco: true, v: 1.3, q: {baja: 0.26, manoI: [-0.42, -0.12], manoD: [0.42, -0.12], boca: 0, ojos: 'medio', gesto: -0.2, cejas: 0.3, pieI: [-0.24, 0], pieD: [0.24, 0], cabeza: 0.12}},
			{t: cae + 0.24, q: {baja: 0.04, manoI: [-0.24, -0.3], manoD: [0.24, -0.3], cabeza: -0.12, curva: 0.08}},
			{t: cae + 0.55, q: {cabeza: 0.12, curva: -0.05, mira: 0.2}},
			{t: E.hoyLibre - 0.05, q: {ojos: 'normal', cabeza: 0, baja: 0, mira: 0.5, pupila: [0.8, 0.1], cejas: 0.6, manoI: [-0.09, -0.46], manoD: [0.12, -0.4], formaI: RE, formaD: RE}},
			{t: E.salias + 0.1, d: 0.06, q: {ojos: 'susto', cabeza: -0.04, cabezaSube: 0.02, cejas: 0.7, manoI: [-0.2, 0.0], manoD: [0.2, 0.0], formaI: A, formaD: A}},
			{t: E.que - 0.06, d: 0.04, seco: true, v: 1.6, q: {mira: 0, pupila: [0, 0], manoI: [-0.3, 0.38], manoD: [0.3, 0.38], curva: 0.1, tronco: 0, cabeza: 0.02, cabezaSube: 0.04, y: 0.07, cejas: 1, gesto: -0.4}},
			{t: E.que + 0.16, q: {y: 0}},
			{t: E.pero, q: {mira: 0.5, pupila: [0.7, 0.2], manoI: [-0.24, 0.24], manoD: [0.2, 0.24], cabezaSube: 0, ojos: 'normal', cejas: 1, gesto: -0.2}},
			{t: E.escaparte + 0.1, q: {gesto: 0.9, manoI: [0.08, 0.02], manoD: [-0.08, 0.02], formaI: G, formaD: G, cabeza: 0.12, hombros: 0.04}},
			{t: sella + 0.02, d: 0.03, seco: true, v: 1.5, q: {ojos: 'susto', gesto: -0.6, y: 0.08, manoI: [-0.26, 0.26], manoD: [0.26, 0.26], formaI: A, formaD: A, cabeza: 0, hombros: 0, boca: 0.4}},
			{t: sella + 0.18, q: {y: 0}},
			{t: reja + 0.02, d: 0.04, seco: true, v: 1.4, q: {y: 0.05, manoI: [-0.2, 0.08], manoD: [0.2, 0.08], formaI: PU, formaD: PU}},
			{t: reja + 0.16, q: {y: 0}},
			// se agarra de los barrotes y llora
			{t: E.buaa - 0.06, d: 0.08, q: {ojos: 'dormido', cejas: 1.1, gesto: -1, boca: 0.8, manoI: [-0.24, 0.14], manoD: [0.24, 0.14], formaI: PU, formaD: PU, cabeza: -0.16, curva: 0.06}},
			{t: E.buaa + 0.5, q: {cabeza: 0.1}},
			{t: E.buaa + 0.95, q: {cabeza: -0.08, boca: 0.4}},
			{t: E.buaa + 1.5, q: {cabeza: 0.1, boca: 0.7}},
			{t: E.buaa + 2.1, q: {cabeza: -0.1, boca: 0.4}},
			{t: E.buaa + 2.7, q: {cabeza: 0.1, boca: 0.7}},
			{t: E.buaa + 3.3, q: {cabeza: -0.06, boca: 0.3}},
		], 'M'),
		rejas: act(rejas, E.c7 - 0.2, E.c8 + 0.3, [
			{t: E.c7 - 0.2, corte: true, q: {x: 1.02, z: 0.05, mira: -0.1, pupila: [0.3, 1], manoI: [-0.09, -0.4], manoD: [0.12, -0.2], formaD: PU, formaI: PU, cejasSuben: 1, gesto: 0.2, boca: 0.2}},
			{t: cae + 0.03, d: 0.04, q: {y: 0.05, boca: 0.3, cejasSuben: 1.4}},
			{t: cae + 0.18, q: {y: 0, boca: 0, mira: -0.6, pupila: [-0.7, 0]}},
			{t: E.memo + 0.16, q: {cejas: 0.7, cejasSuben: 0.2, gesto: -0.4, cabeza: 0.1, manoI: [-0.2, -0.16], formaI: SO}},
			{t: E.hoyLibre - 0.06, d: 0.1, q: {manoI: [-0.33, 0.12], formaI: SO, cabeza: -0.05, curva: -0.06, mira: -0.4}},
			{t: E.salias, q: {manoI: [-0.34, 0.2], objI: 0.08}},
			{t: E.salias + 0.42, q: {objI: -0.08, cabeza: 0.08}},
			{t: E.pero - 0.05, q: {objI: 0, manoI: [-0.3, 0.08], cejas: -0.6, gesto: -0.1, mira: -0.3, manoD: [0.3, 0.14], formaD: PU}},
			{t: E.escaparte + 0.2, q: {cabeza: -0.06, manoD: [0.26, 0.3]}},
			// levanta el sello… y ¡pum!
			{t: E.hasta - 0.05, d: 0.1, q: {manoD: [0.28, 0.5], curva: -0.12, cabeza: -0.08, cejas: -1, manoI: [-0.2, -0.02], brazoDFrente: false}},
			{t: sella - 0.05, d: 0.04, seco: true, v: 1.4, q: {manoD: [-0.14, 0.24], brazoDFrente: true, manoI: [-0.2, -0.06], curva: 0.14, cabeza: 0.1, tronco: -0.04}},
			{t: sella + 0.2, q: {manoD: [0.24, 0.24], brazoDFrente: false, manoI: [-0.37, 0.24], curva: -0.04, cabeza: 0, tronco: 0, gesto: 0.2}},
			{t: E.mas + 0.1, q: {manoD: [0.12, -0.2], objI: 0.06, cejas: -0.5, cabeza: 0.06}},
		], 'R'),
		chucho: act(chucho, E.c7 - 0.2, E.c8 + 0.3, [
			{t: E.c7 - 0.2, corte: true, q: {x: -0.62, z: -0.1, mira: 0.2, pupila: [0.4, 1], manoI: [-0.2, 0.26], formaI: A, manoD: [0.2, 0.26], formaD: A, gesto: 1, boca: 0.4, cejasSuben: 1}},
			{t: cae + 0.04, d: 0.04, q: {ojos: 'susto', gesto: 0, y: 0.06, mira: 0.6}},
			{t: cae + 0.2, q: {y: 0, manoI: [-0.09, -0.34], manoD: [0.09, -0.34], formaI: RE, formaD: RE, ojos: 'normal', cejas: 0.6, gesto: -0.4}},
			{t: E.hoyLibre, q: {cabeza: 0.12, manoD: [0.02, 0.06], formaD: G}},
			{t: sella, d: 0.04, q: {ojos: 'susto', cabeza: 0, manoI: [-0.04, 0.16], manoD: [0.04, 0.16], formaI: A, formaD: A, y: 0.04}},
			{t: sella + 0.2, q: {y: 0, ojos: 'normal', gesto: -0.8, cejas: 1}},
		]),
		latido: act(latido, E.c7 - 0.2, E.c8 + 0.3, [
			{t: E.c7 - 0.2, corte: true, q: {x: 1.62, z: -0.35, mira: -0.2, manoI: [-0.2, 0.3], formaI: A, manoD: [0.2, 0.3], formaD: A, gesto: 1, boca: 0.4, pupila: [0, 1]}},
			{t: cae + 0.06, d: 0.04, q: {y: 0.06, mira: -0.8, boca: 0.1}},
			{t: cae + 0.22, q: {y: 0, manoI: [0.04, 0.08], manoD: [-0.04, 0.08], formaI: G, formaD: G, cejas: 0.7, gesto: -0.3}},
			{t: sella, d: 0.04, q: {manoI: [-0.03, 0.2], manoD: [0.03, 0.2], cabeza: 0.1, gesto: -0.6}},
		]),
		goyo: act(goyo, E.c8 - 0.3, E.c9 + 0.2, [
			{t: E.c8 - 0.3, corte: true, q: {x: 0.6, z: 2.5, mira: 0, manoI: [-0.09, -0.48], manoD: [0.28, 0.02], formaD: A, gesto: 0.7, curva: -0.05, cejasSuben: 0.6}},
			{t: E.final + 0.3, q: {manoI: [-0.38, 0.14], formaI: SE, mira: -0.5, curva: 0.08, cabeza: 0.05, manoD: [0.09, -0.46], formaD: RE}},
			{t: E.final + 0.95, q: {manoI: [-0.26, 0.0], formaI: A, manoD: [0.26, 0.0], formaD: A, mira: 0, cabeza: -0.06, cejasSuben: 1.1}},
			{t: E.tres - 0.04, d: 0.06, q: {manoI: [-0.3, 0.14], manoD: [0.3, 0.14], cabeza: 0.08, curva: 0}},
			{t: E.comenta - 0.1, d: 0.06, v: 1.2, q: {manoI: [-0.17, -0.44], manoD: [0.17, -0.44], formaI: SE, formaD: SE, ojos: 'feliz', gesto: 1, cabeza: 0, baja: 0.04, cejasSuben: 0.4}},
			{t: E.comenta + 0.18, q: {manoI: [-0.19, -0.36], manoD: [0.19, -0.36], baja: 0}},
			{t: E.comenta + 0.36, q: {manoI: [-0.17, -0.46], manoD: [0.17, -0.46], baja: 0.04}},
			{t: E.suscribe - 0.06, q: {ojos: 'normal', baja: 0, manoI: [-0.09, -0.46], formaI: RE, manoD: [0.32, 0.2], formaD: 'pulgar', cabeza: 0.07, cejasSuben: 0.8}},
			{t: E.suscribe + 0.62, q: {mira: -0.7, pupila: [-0.9, -0.4], gesto: 0.1, manoD: [0.2, 0.06], cabeza: 0}},
			{t: E.pica - 0.08, d: 0.06, q: {ojos: 'susto', cejas: 0.7, tronco: 0.09, curva: 0.06, manoI: [-0.26, 0.14], formaI: A, manoD: [0.3, 0.2], formaD: A, hombros: 0.05, gesto: -0.4}},
			{t: E.ganso + 0.1, d: 0.04, seco: true, v: 1.4, q: {tronco: 0.16, x: 0.7, manoI: [-0.2, 0.36], manoD: [0.34, 0.34], y: 0.05, boca: 0.4}},
			{t: E.ganso + 0.3, q: {y: 0}},
		], 'G'),
	};

	return {
		lugar,
		poner(t, c) {
			const kr = prog(t, reja - 0.16, reja);
			const baja = t < reja - 0.16 ? 0 : kr < 1 ? kr * kr : 1 - 0.05 * Math.abs(vibra(t, reja, 9, 26));
			lugar.poner(t, Math.max(0.0005, baja), clamp((t - reja - 0.1) / 0.12), Math.max(0, t - reja - 0.14));
			lugar.manta.rotation.z = 0.012 * Math.sin(t * 1.7) + 0.34 * entra(t, reja + 0.22, 0.4, 1.6);
			polvo.poner(t - cae, [0, 0.04, ZA + 0.2], 0.5, 0.01);
			polvo2.poner(t - reja, [0, 0.05, ARCO.z + 0.2], 0.62, 0.01);
			confeti.poner(t - E.c7 + 0.45, [-0.2, 0.7, 0.3], 0.7, 0.01);

			// ---- Memo cae del cielo al arco
			const q = a.memo.en(t);
			const k = prog(t, E.c7 - 0.12, cae);
			q.x = lerp(1.9, 0, easeInOutSine(k)) - 0.2 * prog(t, E.hoyLibre - 0.1, E.hoyLibre + 0.3) * (1 - prog(t, reja, reja + 0.2));
			// trepa un poco por los barrotes para que lo vean llorar
			const trepa = entra(t, E.c8 - 0.2, 0.3, 1.2);
			q.z = lerp(2.6, ZA, k);
			q.y = (q.y ?? 0) + (t < cae ? lerp(2.3, 0, k * k) + 0.5 * Math.sin(Math.PI * k) : 0.12 * brinco(t, cae, cae + 0.2)) + 0.3 * trepa;
			q.x += 0.04 * trepa;
			q.giro = t < cae ? lerp(-1.2, -6.28, k) + 6.28 : 0;
			const llora = clamp((t - E.buaa) / 0.2);
			if (llora > 0) {
				q.hombros = (q.hombros ?? 0) + 0.02 * Math.sin(t * 17) * llora;
				q.cabezaSube = 0.012 * Math.sin(t * 17) * llora;
			}
			memo.poner(q, c);
			memo.sombra.visible = t > cae - 0.02;
			memo.moverPompon(0, t < cae ? 0.05 : 0);
			X.patoA.visible = X.patoB.visible = t < E.c8;
			const giraEstrellas = prog(t, cae + 0.05, cae + 0.2) * (1 - prog(t, E.hoyLibre + 0.2, E.hoyLibre + 0.45));
			mareo.actualizar(t, giraEstrellas, [q.x ?? 0, (q.y ?? 0) + 1.78, q.z], c);
			llanto.poner(t - E.buaa, [q.x ?? 0, 1.36, q.z + 0.12], t > E.buaa && t < E.c9 ? 1 : 0);

			// ---- los invitados
			const fiesta = t < E.c8;
			if (fiesta) {
				rejas.poner(a.rejas.en(t), c);
				X.gorroR.visible = X.gorroU.visible = X.gorroL.visible = X.gorroJ.visible = true;
				X.hoja.visible = t > E.memo + 0.1;
				hoja.sellar(t > sella);
				X.tampon.visible = t > E.pero - 0.3;
				chucho.poner(a.chucho.en(t), c);
				latido.poner(a.latido.en(t), c);
				const sust = entra(t, cae + 0.04, 0.2);
				const grita = brinco(t, cae + 0.05, cae + 0.4) + brinco(t, reja + 0.08, reja + 0.4);
				jefe.poner({x: -1.02, z: 0.75, escala: 1.05, mira: 1, pico: grita, alas: 0.6 * grita, bravo: 0.4 * clamp(sust), estira: [0, 0.04 + 0.05 * grita], cabeza: 0.12 * clamp(sust), y: 0.08 * brinco(t, cae + 0.04, cae + 0.24)}, c);
				return;
			}
			// ---------------------------------------- cierre con Goyo
			goyo.poner(a.goyo.en(t), c);
			const avisa = entra(t, E.suscribe - 0.1, 0.24, 1.6);
			const ataca = easeOutCubic(prog(t, E.ganso - 0.05, E.ganso + 0.1));
			const regresa = easeInOutSine(prog(t, E.ganso + 0.3, E.c9));
			const f = ataca * (1 - 0.55 * regresa);
			const honk = t > E.ganso - 0.06 ? 0.6 + 0.4 * Math.sin((t - E.ganso) * 30) : 0;
			jefe.poner({x: lerp(-0.92, -0.36, f), y: 0.1 * f, z: lerp(2.35, 4.35, f), escala: 1.3, mira: 1, pico: f > 0.2 ? honk : 0.1, bravo: t > E.suscribe ? 1 : 0.3, alas: 0.1 + 0.85 * f + 0.2 * brinco(t, E.suscribe - 0.05, E.suscribe + 0.3), estira: [0.03 + 0.1 * f, 0.05 + 0.03 * Math.sin(t * 5)], cabeza: 0.05 + 0.05 * Math.sin(t * 4) + 0.12 * f}, c);
			X.pico.visible = f < 0.15 && avisa > 0;
			X.pico.scale.set(0.82 * avisa, 0.82 * avisa, 1);
			X.pico.rotation.z = 0.05 * Math.sin(t * 9) + 0.1 * vibra(t, E.suscribe + 0.14, 5, 20);
		},
	};
}
