import * as THREE from 'three';
import {clamp, easeInOutCubic, easeInOutSine, easeOutBack, easeOutCubic, lerp, prog, suave} from '../util';
import {suavePaso, TAU, type V3} from '../coco/base';
import {crearAro, crearConfeti, crearPolvo, crearPuf} from '../coco/efectos';
import {Actor, type Clave, type Tramo, type Voz} from './actuar';
import {Candado, Chelo, Desconocido, Galleta, Goyo, Memo, Paz, Pipo, taza, Tencha} from './elenco';
import {brillo, Calle, Callejon, Campo, Comisaria, Edificio, Monitores, PISO2, TELEFONO} from './escenarios';
import type {Ev, Tiempos} from './eventos';
import {CAPA} from './figuras';
import {Lobby} from './lobby';
import type {Monito, Postura} from './monito';
import {barba, billeteManchado, Cable, carrito, cartelPunto, cascara, Celular, crearBilletes, crearGotas, crearPops, Fajo, Globos, HumoRojo, Linterna, Manchas, Pin} from './utileria';

/* Qué hace cada quien en cada escena. Todo depende del segundo t, así cualquier cuadro se puede dibujar solo. */

type Cam = THREE.PerspectiveCamera;
export const BOTE = 'bote';

/** color de la luz de cada lugar, para que los monitos no se vean pegados encima */
const NOCHE = new THREE.Color('#C9C6F2');
const PANT = new THREE.Color('#C4D6F0');
const OSCURO = new THREE.Color('#A9B4DC');
const DIA = new THREE.Color('#FFFFFF');

/** cuántos asaltos al año se están enseñando (de 9,388 a 1,263) */
export function asaltos(t: number, E: Ev) {
	const k = easeInOutSine(prog(t, E.nuevemil + 0.25, E.mil));
	return Math.round(lerp(9388, 1263, k));
}
const globosEn = (t: number, E: Ev) => lerp(94, 13, easeInOutSine(prog(t, E.nuevemil + 0.25, E.mil)));
/** altura a la que va Pipo colgado de los globos */
export const altoPipo = (t: number, E: Ev) => lerp(1.85, 0, easeInOutCubic(prog(t, E.nuevemil + 0.35, E.mil + 0.1)));
/** cámaras prendidas de cada 100 */
export const camarasEn = (t: number, E: Ev) => 97 * easeInOutSine(prog(t, E.cada + 0.45, E.noventa + 0.42));
export const PUNTOS = (E: Ev) => [E.camaras - 0.12, E.nosuena + 0.12, E.esperar + 0.12, E.nosirve + 0.02, E.memo + 0.1];
/** por dónde va Memo en la calle */
export const correCalle = (t: number, E: Ev) => lerp(-1.3, 1.5, clamp((t - E.c5 + 0.05) / 1.3));

export function crearObra(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const voz = (q: string): Voz => ({boca: T[`boca${q}`] as number[], lineas: T.lineas.filter((l) => l.q === q)});
	const V: Record<string, Voz> = Object.fromEntries(['M', 'T', 'G', 'C', 'K', 'P'].map((q) => [q, voz(q)]));

	// ---------------------------------------------------------------- lugares
	const lobby = new Lobby();
	const monitores = new Monitores();
	const comisaria = new Comisaria();
	const calle = new Calle();
	const callejon = new Callejon();
	const campo = new Campo();
	const edificio = new Edificio();
	const lugares = {lobby, monitores, comisaria, calle, callejon, campo, edificio};
	type L = keyof typeof lugares;
	for (const l of Object.values(lugares)) raiz.add(l.raiz);

	// ---------------------------------------------------------------- elenco y lo que llevan
	const memo = new Memo();
	const rojo = new Memo(true);
	const chelo = new Chelo();
	const cand = new Candado();
	const goyo = new Goyo();
	const paz = new Paz();
	const gal = new Galleta();
	const ten = new Tencha();
	const pipo = new Pipo();
	const marca = new Pipo();
	const des = new Desconocido();
	des.suelo = PISO2;
	const monitos: Monito[] = [memo, rojo, chelo, cand, goyo, paz, ten, pipo, marca, des];
	monitos.forEach((m) => raiz.add(m.g));
	raiz.add(gal.g);
	const fajo = new Fajo(memo.p);
	const fajoR = new Fajo(rojo.p, true);
	memo.enD.add(memo.costal.g, fajo.g);
	rojo.enD.add(fajoR.g);
	rojo.costal.g.visible = false;
	const cascaron = cascara(rojo.p);
	cascaron.position.set(-0.17, 0.4, 8 * CAPA);
	cascaron.rotation.z = 0.35;
	cascaron.scale.setScalar(1.15);
	rojo.pelo.add(cascaron);
	const canas = barba(memo.p);
	canas.position.z = 2 * CAPA;
	memo.cara.add(canas);
	chelo.enD.add(taza(chelo.p));
	ten.enD.add(ten.baston);
	ten.enI.add(ten.bolsa);
	pipo.enD.add(pipo.paleta);
	marca.enD.add(cartelPunto());
	marca.g.traverse((o) => {
		o.castShadow = false;
	});
	marca.sombra.visible = false;
	const billete = billeteManchado(goyo.p);
	billete.position.set(0.16, 0.12, 0);
	goyo.enD.add(billete);
	const linterna = new Linterna(paz.p);
	paz.enI.add(linterna.g);
	const bocina = new THREE.Group();
	bocina.add(edificio.bocina.clone());
	bocina.children[0].position.set(0, 0, 0.05);
	bocina.children[0].rotation.z = Math.PI / 2;
	memo.enI.add(bocina);

	// ---------------------------------------------------------------- utilería suelta y efectos
	const carro = carrito();
	carro.position.set(2.74, 0, -3.62);
	lobby.raiz.add(carro);
	const cel = new Celular();
	raiz.add(cel.g);
	const pin = new Pin(goyo.p);
	callejon.raiz.add(pin.g);
	const ondas = [crearAro('#FF5D6E'), crearAro('#FF5D6E'), crearAro('#FF5D6E')];
	ondas.forEach((o) => callejon.raiz.add(o.o));
	const globos = new Globos();
	campo.raiz.add(globos.raiz);
	const pops = Array.from({length: 7}, (_, i) => crearPops(40 + i));
	pops.forEach((p) => campo.raiz.add(p.mesh));
	const cable = new Cable();
	edificio.raiz.add(cable.c.mesh);
	const polvo = crearPolvo(4, ['#FFFFFF', '#FFF3DA', '#F2E3C4']);
	const polvo2 = crearPolvo(9, ['#FFFFFF', '#FFF3DA', '#F2E3C4']);
	lobby.raiz.add(polvo.mesh);
	const humo = new HumoRojo();
	const gotas = crearGotas();
	const bill = crearBilletes(true, 5, 22);
	const bill2 = crearBilletes(false, 8, 12);
	const manchas = new Manchas([
		{p: [2.7, 1.9, -1.36], r: 0.42, s: 3, espera: 0.09},
		{p: [1.05, 2.5, -1.64], r: 0.3, s: 4, espera: 0.12},
		{p: [1.75, 0.03, 0.75], r: 0.55, s: 7, piso: true, espera: 0.05},
		{p: [0.75, 0.032, 0.35], r: 0.3, s: 8, piso: true, espera: 0.13},
		{p: [2.55, 0.034, 0.5], r: 0.34, s: 11, piso: true, espera: 0.11},
		{p: [3.55, 1.1, -1.62], r: 0.26, s: 13, espera: 0.16},
	]);
	calle.raiz.add(humo.g, gotas.mesh, bill.mesh, bill2.mesh, manchas.g);
	const pufT = crearPuf(5);
	callejon.raiz.add(pufT.mesh);
	const confeti = crearConfeti(8);
	campo.raiz.add(confeti.mesh, polvo2.mesh);
	// miradas rojas: lo que ve cada cámara
	const rayos = lobby.camaras.map(() => {
		const g = new THREE.ConeGeometry(0.34, 1, 20, 1, true);
		g.translate(0, -0.5, 0);
		g.rotateX(-Math.PI / 2);
		const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: '#FF2A3C', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
		m.renderOrder = 5;
		lobby.raiz.add(m);
		return m;
	});
	const chispaCable = [1, 2, 3, 4].map((n) => {
		const g = new THREE.Group();
		const d = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({color: '#1A1512', fog: false}));
		const e = new THREE.Mesh(new THREE.CircleGeometry(0.122, 28), new THREE.MeshBasicMaterial({color: '#FFE27A', fog: false}));
		const c = document.createElement('canvas');
		c.width = c.height = 128;
		const x = c.getContext('2d')!;
		x.font = '900 104px InterDisplay';
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		x.fillStyle = '#1A1512';
		x.fillText(String(n), 64, 70);
		const tex = new THREE.CanvasTexture(c);
		tex.colorSpace = THREE.SRGBColorSpace;
		const f = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.21), new THREE.MeshBasicMaterial({map: tex, transparent: true, fog: false}));
		e.position.z = 0.004;
		f.position.z = 0.008;
		const h = brillo('#FFD23F', 0.7, 0.7);
		h.position.z = -0.01;
		g.add(d, e, f, h);
		edificio.raiz.add(g);
		return g;
	});
	const luzCel = brillo('#7FA8FF', 2.6, 0.5);
	raiz.add(luzCel);

	// ---------------------------------------------------------------- actuaciones
	let semilla = 3;
	const act = (m: {m: {brazo: number; cintura: number}}, t0: number, t1: number, claves: Clave[], q?: string, tramos?: Tramo[]) => new Actor(claves, {t0, t1, semilla: semilla++, voz: q ? V[q] : undefined, m: m.m, tramos});
	const G = 'junta' as const;
	const A = 'abierta' as const;
	const PU = 'puno' as const;
	const SE = 'senala' as const;
	const SO = 'sostiene' as const;
	const RE = 'relajada' as const;

	// ===== 1. gancho
	const j = E.asalto;
	const a1 = {
		memo: act(memo, -0.9, 3.7, [
			{t: -0.9, corte: true, q: {z: 2.5, manoI: [-0.38, 0.26], formaI: A, manoD: [0.4, 0.24], formaD: PU, objD: 0.4, curva: 0.12, giro: -0.16, gesto: 0.9, cejas: -0.8, pieI: [-0.32, 0.16], pieD: [0.3, 0.05], pieGiroI: -0.3, pieGiroD: 0.35, mira: -0.15, boca: 0.4}},
			{t: E.cae - 0.03, d: 0.05, seco: true, v: 1.3, q: {manoI: [-0.44, -0.06], manoD: [0.45, -0.08], baja: 0.2, giro: 0, curva: 0, pieI: [-0.28, 0], pieD: [0.25, 0], pieGiroI: 0, pieGiroD: 0, mira: 0.05, boca: 0, objD: 0.1}},
			{t: E.cae + 0.2, q: {baja: 0.05, manoI: [-0.34, 0.16], manoD: [0.4, 0.1]}},
			{t: E.grito - 0.06, q: {manoI: [-0.38, 0.36], manoD: [0.41, 0.25], objD: 0.18, curva: -0.08, cabeza: -0.07, baja: 0.04}},
			{t: E.grito + 0.42, q: {curva: 0.05, cabeza: 0.05, manoI: [-0.4, 0.3], manoD: [0.4, 0.3]}},
			{t: E.cola + 0.06, d: 0.03, seco: true, v: 1.4, q: {ojos: 'susto', cejas: 0.9, gesto: -0.3, boca: 0.6, manoI: [-0.24, 0.26], manoD: [0.36, 0.16], mira: -0.7, tronco: 0.13, curva: 0.15, pieI: [-0.12, 0], pieD: [0.17, 0]}},
			{t: E.haga - 0.05, q: {boca: 0, gesto: -0.6, ojos: 'normal', cejas: 1, tronco: 0, curva: 0.12, cabeza: 0.12, hombros: 0.05, manoI: [0.12, -0.33], manoD: [-0.02, -0.36], formaI: G, formaD: PU, objD: -0.1, baja: 0.05, mira: -0.8}},
			{t: E.joven, q: {cabeza: 0.2, curva: 0.2, hombros: 0.02, manoI: [-0.07, -0.53], manoD: [0.07, -0.5], formaI: RE, gesto: -0.8}},
		], 'M', [{t0: E.joven + 0.12, t1: E.joven + 1.5, de: [0, 2.5], a: [-1.7, 1.7]}]),
		ten: act(ten, -0.9, 3.7, [
			{t: -0.9, corte: true, q: {x: -1.12, z: 2.15, mira: 0.35, gesto: -0.2, cejas: -0.3, manoD: [0.17, -0.12], formaD: PU, objD: 0.05, manoI: [-0.14, -0.26], formaI: PU}},
			{t: E.cae + 0.02, d: 0.04, q: {y: 0.05, mira: 0.95, cejas: 0.4, cejasSuben: 0.8}},
			{t: E.cae + 0.16, q: {y: 0}},
			{t: E.grito + 0.3, q: {cejas: -1, cejasSuben: 0, gesto: -0.7, curva: -0.04}},
			{t: E.cola - 0.2, q: {manoD: [0.17, 0.13], objD: 0.7, curva: -0.12, cabeza: -0.05}},
			{t: E.cola + 0.03, d: 0.03, seco: true, v: 1.6, q: {manoD: [0.39, 0.12], objD: 1.45, curva: 0.17, cabeza: 0.04}},
			{t: E.cola + 0.26, q: {manoD: [0.24, 0.02], objD: 0.8, curva: 0.05}},
			{t: E.haga - 0.05, q: {manoI: [-0.36, 0.1], formaI: SE, objI: 0.4, curva: -0.12, cabeza: -0.08}},
			{t: E.haga + 0.35, q: {manoI: [-0.38, 0.04], manoD: [0.2, -0.04], objD: 0.2}},
			{t: E.joven + 0.1, q: {manoI: [-0.15, -0.24], formaI: PU, objI: 0, curva: 0.08, cabeza: 0.06, manoD: [0.18, -0.1], objD: 0.05}},
		], 'T'),
		goyo: act(goyo, -0.9, E.c2 + 0.4, [
			{t: -0.9, corte: true, q: {x: 1.42, z: 1.05, baja: 0.12, ojos: 'dormido', gesto: 0.3, manoI: [0.16, -0.3], manoD: [-0.16, -0.3], formaI: G, formaD: G, cabeza: 0.13, pieI: [-0.17, 0], pieD: [0.17, 0]}},
			{t: E.cae + 0.02, d: 0.04, q: {y: 0.06, cabeza: 0.02}},
			{t: E.cae + 0.16, q: {y: 0, cabeza: 0.13}},
			{t: E.hoy - 0.12, q: {ojoD: 'normal', ojoI: 'dormido', cejasSuben: 1.2, cabeza: 0.02}},
			{t: E.hoy + 0.22, q: {ojoI: 'normal', ojoD: 'normal', cejasSuben: 0.2, baja: 0.0, z: 1.5, x: 1.3, manoI: [-0.09, -0.5], formaI: RE, manoD: [0.3, -0.04], formaD: A, giroD: -0.2, curva: -0.08, gesto: 0.7, pieI: [-0.13, 0], pieD: [0.13, 0]}},
			{t: E.hoy + 0.85, q: {manoI: [-0.3, -0.06], formaI: A, manoD: [0.32, 0.02], curva: 0.07, cabeza: 0.06, cadera: 0.02}},
			{t: E.casi - 0.02, q: {manoI: [-0.16, 0.06], manoD: [0.18, 0.06], formaI: SE, formaD: SE, curva: 0, cejas: -0.3}},
			{t: E.imposible - 0.02, d: 0.05, v: 1.2, q: {manoI: [-0.3, 0.1], manoD: [0.3, 0.1], formaI: A, formaD: A, giroI: 0.35, giroD: -0.35, baja: 0.05, cabeza: -0.07, cejas: -0.4, cejasSuben: 0.7}},
			{t: E.imposible + 0.26, q: {manoI: [-0.2, 0.14], manoD: [0.2, 0.14], giroI: -0.4, giroD: 0.4, cabeza: 0.06}},
			{t: E.imposible + 0.52, q: {manoI: [-0.32, 0.06], manoD: [0.32, 0.06], giroI: 0.4, giroD: -0.4, cabeza: -0.05}},
			{t: E.mira - 0.1, q: {baja: 0, giroI: 0, giroD: 0, manoI: [-0.24, 0.42], formaI: SE, manoD: [0.06, -0.36], formaD: PU, mira: -0.5, pupila: [-0.7, 1], curva: -0.12, cabeza: -0.09, cejas: 0, cejasSuben: 1}},
		], 'G'),
		chelo: act(chelo, -0.9, E.c2 + 0.4, [
			{t: -0.9, corte: true, q: {x: -1.62, y: 0.3, z: -2.55, manoD: [0.17, 0.0], formaD: SO, gesto: 0.3, mira: 0.1}},
			{t: E.grito + 0.3, q: {ojos: 'medio', gesto: 0.1, cabeza: 0.06}},
			{t: E.cola + 0.5, q: {manoD: [0.06, 0.2], objD: 0.25, cabeza: -0.03}},
			{t: E.hoy, q: {manoD: [0.17, 0.0], objD: 0}},
		]),
		cand: act(cand, -0.9, E.c2 + 0.4, [
			{t: -0.9, corte: true, q: {x: 2.35, z: -3.5, mira: -0.4, gesto: 0.4}},
			{t: E.cae + 0.1, q: {mira: -0.8, ojos: 'susto', cejas: 0.8}},
			{t: E.grito + 0.1, d: 0.06, q: {manoI: [-0.27, 0.45], manoD: [0.27, 0.45], formaI: A, formaD: A, tiembla: 0.7, gesto: -0.5, boca: 0.4}},
			{t: E.hoy + 0.4, q: {manoI: [-0.09, -0.6], manoD: [0.09, -0.6], formaI: RE, formaD: RE, tiembla: 0, ojos: 'normal', boca: 0, gesto: 0.2, cejas: 0.4}},
		]),
		pipo: act(pipo, -0.9, E.c2 + 0.4, [
			{t: -0.9, corte: true, q: {x: -1.74, z: 0.95, mira: 0.7, manoD: [0.17, 0.03], formaD: SO, objD: -0.15, gesto: 0.7}},
			{t: E.cae + 0.04, d: 0.04, q: {y: 0.07, ojos: 'susto', boca: 0.6, cejasSuben: 1}},
			{t: E.cae + 0.18, q: {y: 0}},
			{t: E.grito + 0.35, q: {ojos: 'normal', boca: 0, gesto: 1, manoI: [-0.2, 0.18], formaI: A}},
			{t: E.haga, q: {ojos: 'feliz', manoI: [0.05, 0.02], formaI: PU, cabeza: 0.1}},
		]),
	};
	/** brinco de entrada: cae justo en cae */
	const brinco = (t: number) => {
		const k = clamp((t + 0.7) / (E.cae + 0.7));
		const u = (t + 0.22) / (E.cae + 0.22);
		return {x: 2.5 * (1 - k), y: t < E.cae ? 0.95 * Math.max(0, 1 - u * u) : 0};
	};

	// ===== 2. cámaras
	const p2 = {de: [1.35, 2.6] as [number, number], a: [-0.12, 2.6] as [number, number]};
	const a2 = {
		memo: act(memo, E.c2 - 0.1, E.cada + 0.2, [
			{t: E.c2 - 0.1, corte: true, q: {manoI: [-0.2, -0.05], manoD: [-0.02, -0.08], formaI: G, formaD: G, giroI: 0.9, giroD: 0.9, curva: -0.3, cabeza: 0.1, hombros: 0.03, mira: -0.8, gesto: 0.7, cejas: -0.5, puntaI: -1, puntaD: -1}},
			{t: E.vea - 0.24, q: {curva: 0.02, giroI: 0, giroD: 0, manoI: [-0.09, -0.5], formaI: RE, manoD: [-0.13, 0.09], formaD: SE, giroD: -0.75, brazoDFrente: true, codoD: [1, -0.6], cabeza: -0.05, hombros: 0.02, mira: 0, ojos: 'medio', puntaI: -1, puntaD: 1}},
			{t: E.tarde - 0.03, d: 0.03, seco: true, v: 1.5, q: {ojos: 'susto', gesto: -0.5, boca: 0.3, cejas: 0.9, hombros: 0.05, y: 0.06, manoD: [0.2, 0.12], formaD: A, giroD: 0, codoD: [1, -0.35], manoI: [-0.22, 0.05], formaI: A, brazoDFrente: false, curva: 0}},
			{t: E.tarde + 0.16, q: {y: 0, pupila: [-0.9, 0.9], tiembla: 1, boca: 0.15}},
			{t: E.tarde + 0.5, q: {pupila: [0.9, 0.9], manoI: [-0.3, 0.34], manoD: [0.3, 0.34]}},
		], 'M', [{t0: E.c2 - 0.04, t1: E.vea - 0.2, ...p2, puntillas: 1, alto: 0.13, paso: 0.3}]),
		goyo: act(goyo, E.c2 - 0.1, E.cada + 0.2, [
			{t: E.c2 - 0.1, corte: true, q: {x: 1.36, z: 0.9, mira: -0.5, manoI: [0.15, -0.26], manoD: [-0.15, -0.24], formaI: G, formaD: G, gesto: 0.1, ojos: 'medio'}},
			{t: E.tarde - 0.05, q: {ojos: 'normal', manoI: [-0.2, 0.36], formaI: SE, manoD: [0.08, -0.5], formaD: RE, mira: -0.35, cabeza: -0.06, curva: -0.08, gesto: 0.8}},
		], 'G'),
	};
	const a2b = {
		goyo: act(goyo, E.cada - 0.3, E.c3 + 0.2, [
			{t: E.cada - 0.3, corte: true, q: {x: -0.58, z: 0.35, mira: 0.2, manoI: [-0.05, -0.32], formaI: PU, manoD: [0.33, 0.32], formaD: SE, curva: 0.08, cabeza: 0.05, gesto: 0.7}},
			{t: E.cada + 0.75, q: {manoD: [0.2, 0.42], curva: -0.03, cabeza: -0.05, mira: 0.35, cadera: -0.02}},
			{t: E.noventa - 0.1, q: {manoI: [-0.4, 0.12], formaI: A, manoD: [0.4, 0.12], formaD: A, curva: 0.03, cabeza: 0.04, mira: 0, cejasSuben: 0.8}},
			{t: E.camaras - 0.05, q: {manoD: [0.3, 0.2], formaD: 'pulgar', manoI: [-0.06, -0.32], formaI: PU, cabeza: 0.09, curva: -0.08, ojos: 'feliz', gesto: 1}},
		], 'G'),
	};

	// ===== 3. el botón
	const a3 = {
		memo: act(memo, E.c3 - 0.1, E.policia + 0.2, [
			{t: E.c3 - 0.1, corte: true, q: {x: -2.42, z: -1.0, mira: 0.6, manoI: [-0.09, -0.25], formaI: PU, manoD: [0.27, 0.12], formaD: SE, curva: 0.1, cejas: -0.7, gesto: 0.6}},
			{t: E.avise - 0.12, q: {manoD: [0.33, 0.24], curva: 0.16, cabeza: -0.06, cejas: -1}},
			{t: E.avise + 0.18, q: {manoD: [0.24, 0.12]}},
			{t: E.avise + 0.34, q: {manoD: [0.33, 0.22]}},
			{t: E.billetes, q: {manoI: [-0.2, -0.26], manoD: [0.16, -0.24], formaI: SO, formaD: SO, curva: 0.02, cejas: -0.2, mira: 0.7, cabeza: 0.08}},
			{t: E.chiquitos, q: {manoD: [0.06, 0.12], formaD: SE, cabeza: 0.14, pupila: [0.2, 1], cejas: 0.3}},
			{t: E.aviso - 0.1, q: {x: -2.24, z: -1.05, ojos: 'feliz', gesto: 1, manoI: [-0.24, 0.2], manoD: [0.24, 0.2], formaI: PU, formaD: PU, cabeza: -0.05, pupila: [0, 0]}},
			{t: E.boton, q: {manoI: [-0.2, 0.3], manoD: [0.27, 0.14], curva: 0.08}},
			{t: E.llama, q: {manoI: [-0.27, 0.14], manoD: [0.2, 0.3], curva: -0.08}},
		], 'M'),
		chelo: act(chelo, E.c3 - 0.1, E.policia + 0.2, [
			{t: E.c3 - 0.1, corte: true, q: {x: -1.62, y: 0.3, z: -2.55, manoD: [0.14, 0.06], formaD: SO, gesto: 0.1, ojos: 'medio', mira: -0.45}},
			{t: E.avise + 0.2, q: {manoD: [0.05, 0.21], objD: 0.25, cabeza: -0.04}},
			{t: E.billetes - 0.12, q: {manoD: [0.2, 0.02], objD: 0, ojos: 'normal', gesto: 1, cabeza: 0.1, mira: -0.4, cejasSuben: 0.5}},
			{t: E.grandes, q: {manoI: [-0.24, 0.12], formaI: A, curva: -0.06}},
			{t: E.chiquitos, q: {manoI: [-0.13, 0.06], formaI: G, curva: 0.06, cabeza: 0.02}},
			{t: E.mijo, q: {ojos: 'feliz', cabeza: 0.13, manoI: [-0.09, -0.4], formaI: SE}},
			{t: E.aviso - 0.05, q: {ojos: 'feliz', mira: 0, cabeza: 0.05, gesto: 1}},
			{t: E.boton, q: {ojoI: 'feliz', ojoD: 'normal', hombros: -0.02, cabeza: 0.12}},
		], 'C'),
		goyo: act(goyo, E.aviso - 0.4, E.policia + 0.2, [
			{t: E.aviso - 0.4, corte: true, q: {x: 0.35, z: -0.95, mira: -0.5, manoI: [-0.09, -0.5], gesto: 0.6}},
			{t: E.aviso - 0.12, d: 0.14, v: 1.5, q: {x: -0.72, giro: -0.14, curva: -0.12, manoI: [-0.38, -0.2], formaI: SE, manoD: [0.08, -0.34], formaD: PU, cabeza: 0.06}},
			{t: E.boton - 0.05, q: {manoI: [-0.43, -0.28], cabeza: 0.1, cejasSuben: 0.8}},
			{t: E.llama, q: {manoI: [-0.38, -0.22], cabeza: 0.03}},
		], 'G'),
	};
	const a3b = {
		paz: act(paz, E.policia - 0.4, E.c4 + 0.2, [
			{t: E.policia - 0.4, corte: true, q: {x: 0.05, z: -0.35, mira: -0.1, manoI: [-0.14, -0.2], manoD: [0.16, -0.2], ojos: 'medio', gesto: 0.1, cabeza: -0.08}},
			{t: E.policia + 0.12, d: 0.04, v: 1.3, q: {ojos: 'susto', mira: 0.55, pupila: [0.8, 0.8], cejasSuben: 1, cabeza: 0.07, cabezaSube: 0.03, manoD: [0.3, 0.02], formaD: A, y: 0.04}},
			{t: E.policia + 0.36, q: {y: 0, ojos: 'normal', pupila: [0.4, 0.2], cejas: -0.5, gesto: 0.6, cabezaSube: 0}},
			{t: E.nosuena - 0.06, q: {mira: 0, pupila: [0, 0], manoD: [-0.14, 0.08], formaD: SE, giroD: -0.75, codoD: [1, -0.7], brazoDFrente: true, ojoI: 'normal', ojoD: 'feliz', cabeza: -0.08, gesto: 0.9, cejas: 0}},
		]),
	};

	// ===== 4. la bóveda
	const X4 = 2.04;
	const espera = E.reloj + 0.15;
	const a4 = {
		memo: act(memo, E.c4 - 0.1, E.c5 + 0.2, [
			{t: E.c4 - 0.1, corte: true, q: {x: X4, z: -3.75, mira: 0.7, manoI: [-0.08, -0.25], formaI: PU, manoD: [0.2, 0.14], formaD: SE, cejas: -0.8, gesto: 0.6, curva: -0.06}},
			{t: E.abra - 0.08, d: 0.06, q: {manoD: [0.45, 0.22], curva: 0.16, cabeza: 0.05, baja: 0.04, cejas: -1}},
			{t: E.abra + 0.5, q: {manoD: [0.34, 0.1], manoI: [-0.2, 0.1], curva: 0.05}},
			{t: E.nopuedo - 0.15, q: {manoD: [0.09, -0.5], formaD: RE, manoI: [-0.09, -0.5], formaI: RE, curva: 0, baja: 0, gesto: -0.2, cejas: 0.2, cabeza: 0.06}},
			{t: E.nopuedo + 0.4, q: {cejas: 0.6, manoD: [0.24, -0.1], formaD: A, cabeza: -0.06, curva: -0.06}},
			// el tiempo pasa volando: cada pose entra de golpe
			{t: espera, q: {mira: 0.35, pupila: [0.6, 0.9], manoI: [0.14, -0.27], manoD: [-0.14, -0.25], formaI: G, formaD: G, gesto: -0.4, cejas: -0.3, cabeza: 0}},
			{t: espera + 0.42, corte: true, q: {x: X4, z: -3.75, baja: 0.34, pieI: [-0.27, 0], pieD: [0.27, 0], manoI: [-0.08, 0.06], formaI: PU, manoD: [0.1, -0.24], formaD: RE, cabeza: -0.13, curva: -0.08, ojos: 'medio', gesto: -0.5, cejas: 0.2, mira: 0.1}},
			{t: espera + 0.82, corte: true, q: {x: X4, z: -3.75, baja: 0.36, pieI: [-0.3, 0], pieD: [0.26, 0], manoI: [-0.1, -0.24], manoD: [0.1, -0.24], cabeza: 0.26, curva: 0.18, ojos: 'dormido', gesto: -0.1, boca: 0.2}},
			{t: E.finEsperar - 0.12, corte: true, q: {x: X4, z: -3.75, baja: 0.34, pieI: [-0.3, 0], pieD: [0.26, 0], manoI: [-0.1, -0.24], manoD: [0.1, -0.24], cabeza: 0.05, ojos: 'normal', gesto: -0.6, cejas: -0.6, mira: 0.2}},
			{t: E.esto - 0.02, d: 0.06, v: 1.2, q: {baja: 0, mira: 0.7, manoI: [-0.24, 0.1], formaI: PU, manoD: [0.3, 0.02], formaD: A, cejas: -1, gesto: 0.4, pieI: [-0.13, 0], pieD: [0.13, 0]}},
			{t: E.agarra - 0.16, d: 0.06, v: 1.3, q: {manoD: [0.42, -0.24], formaD: SO, curva: 0.26, tronco: 0.1, x: X4 + 0.1, objD: 0}},
			{t: E.agarra + 0.02, d: 0.06, v: 1.2, q: {manoD: [0.3, 0.36], curva: -0.12, tronco: 0, gesto: 1, ojos: 'feliz', mira: 0.1, y: 0.05}},
			{t: E.agarra + 0.18, q: {y: 0, ojos: 'normal', mira: -0.7}},
		], 'M', [{t0: E.agarra + 0.2, t1: E.agarra + 1.2, de: [X4 + 0.1, -3.75], a: [-1.6, -2.2], corre: 1, paso: 0.55, suave: 0.12}]),
		cand: act(cand, E.c4 - 0.1, E.c5 + 0.2, [
			{t: E.c4 - 0.1, corte: true, q: {x: 3.55, z: -3.85, mira: -0.6, manoI: [0.05, -0.36], manoD: [-0.05, -0.36], formaI: G, formaD: G, gesto: 0.2, cejas: 0.4}},
			{t: E.abra, q: {ojos: 'susto', cabezaSube: 0.02, cejasSuben: 0.7, curva: 0.08}},
			{t: E.nopuedo - 0.06, q: {ojos: 'normal', cabezaSube: 0, manoI: [-0.36, 0.0], manoD: [0.36, 0.0], codoI: [-0.25, -1], codoD: [0.25, -1], formaI: A, formaD: A, giroI: 0.55, giroD: -0.55, hombros: 0.06, cabeza: 0.12, curva: 0, gesto: -0.2, cejas: 0.8, mira: -0.2}},
			{t: E.nopuedo + 0.3, q: {hombros: 0.0, manoI: [-0.37, -0.1], manoD: [0.37, -0.1], cabeza: 0.04}},
			{t: E.nopuedo + 0.5, q: {hombros: 0.06, manoI: [-0.35, 0.04], manoD: [0.35, 0.04], cabeza: -0.1, curva: 0.04}},
			{t: E.tiene - 0.06, q: {hombros: 0, giroI: 0, giroD: 0, codoI: [-1, -0.35], codoD: [1, -0.35], manoI: [-0.36, 0.4], formaI: SE, manoD: [0.08, -0.34], formaD: PU, curva: -0.06, cabeza: -0.04, gesto: 0.6, cejas: 0, mira: -0.45}},
			{t: espera + 0.42, corte: true, q: {x: 3.55, z: -3.85, mira: -0.1, manoI: [0.05, -0.36], manoD: [-0.05, -0.36], formaI: G, formaD: G, gesto: 0.7}},
			{t: E.esperar, q: {manoI: [-0.2, 0.0], formaI: A, cabeza: 0.08}},
			{t: espera + 0.82, corte: true, q: {x: 3.55, z: -3.85, mira: 0.3, manoI: [0.05, -0.36], manoD: [-0.05, -0.36], formaI: G, formaD: G, gesto: 0.8, ojos: 'feliz', cabeza: -0.06}},
			{t: E.esto + 0.1, q: {mira: -0.7, ojos: 'normal', gesto: 0.2}},
			{t: E.agarra, d: 0.06, q: {ojos: 'susto', manoI: [-0.3, 0.1], formaI: A, curva: -0.1, cejasSuben: 1, boca: 0.3, gesto: -0.2}},
		], 'K'),
	};

	// ===== 5. la tinta
	const X5 = 1.5;
	const a5 = {
		memo: act(memo, E.c5 - 0.2, E.pum + 0.1, [
			{t: E.c5 - 0.2, corte: true, q: {manoI: [-0.09, -0.5], formaI: PU, manoD: [0.27, 0.4], formaD: SO, gesto: 1, mira: 0.6, cejas: -0.5, boca: 0.4}},
			{t: E.c5 + 1.22, q: {manoI: [-0.3, 0.32], manoD: [0.32, 0.34], curva: -0.1, cabeza: -0.08, ojos: 'feliz', mira: 0, boca: 0.5}},
			{t: E.c5 + 1.5, q: {curva: 0.1, cabeza: 0.08, manoI: [-0.34, 0.24], manoD: [0.3, 0.4]}},
			{t: E.sorpresa - 0.28, q: {ojos: 'normal', boca: 0, manoI: [-0.09, -0.26], manoD: [0.34, 0.14], curva: 0.05, cabeza: 0.05, mira: 0.75, gesto: 0.2, cejas: 0.4}},
			{t: E.sorpresa + 0.3, q: {manoD: [0.25, 0.2], cabeza: 0.15, curva: 0.16, pupila: [0.9, -0.1], gesto: -0.2, cejas: 0.8, cejasSuben: 1}},
			{t: E.pum - 0.16, d: 0.05, q: {ojos: 'susto', tiembla: 1.6}},
		], undefined, [{t0: E.c5 - 0.05, t1: E.c5 + 1.25, de: [-1.3, -1.1], a: [X5, 0.3], corre: 1, paso: 0.56, suave: 0.16}]),
		rojo: act(rojo, E.pum - 0.1, E.c6 + 0.5, [
			{t: E.pum - 0.1, corte: true, q: {x: X5, z: 0.3, manoI: [-0.4, 0.2], manoD: [0.4, 0.2], formaI: A, formaD: SO, ojos: 'susto', gesto: -0.4, boca: 0.2, cejas: 0.6, y: 0.1, pieI: [-0.25, 0.03], pieD: [0.25, 0.03]}},
			{t: E.pum + 0.12, q: {y: 0, pieI: [-0.15, 0], pieD: [0.15, 0], manoI: [-0.36, 0.02], manoD: [0.36, 0.02]}},
			{t: E.ay - 0.02, d: 0.05, q: {boca: 0, cabeza: -0.06, manoI: [-0.33, 0.3], manoD: [0.33, 0.28], cejas: 1, curva: -0.06}},
			{t: E.camisa - 0.35, q: {ojos: 'normal', cejas: 1, gesto: -0.9, cabeza: 0.12, pupila: [0, -1], manoI: [0.02, -0.26], manoD: [0.06, -0.24], formaI: SO, curva: 0.08}},
			{t: E.camisa + 0.35, q: {manoI: [-0.22, -0.12], manoD: [0.22, -0.12], formaI: A, pupila: [0, 0], cabeza: -0.05, curva: 0}},
			{t: E.dinero, q: {mira: -0.7, cabeza: 0.04, gesto: -0.7, manoI: [-0.09, -0.5], formaI: RE, manoD: [0.12, -0.42]}},
			{t: E.nosirve + 0.12, q: {ojos: 'susto', manoI: [-0.2, 0.16], formaI: A, cabeza: -0.05}},
			{t: E.nosirve + 0.3, q: {ojos: 'normal', mira: 0.8, manoI: [-0.09, -0.5], manoD: [0.09, -0.5], formaI: PU, formaD: PU, boca: 0.4}},
		], 'M', [{t0: E.nosirve + 0.3, t1: E.nosirve + 1.1, de: [X5, 0.3], a: [4.6, 0.8], corre: 1, paso: 0.55, suave: 0.14}]),
		goyo: act(goyo, E.dinero - 0.6, E.c6 + 0.3, [
			{t: E.dinero - 0.6, corte: true, q: {x: -0.9, z: 0.5, mira: 0.5, manoD: [0.24, 0.06], formaD: SO, manoI: [-0.09, -0.5], gesto: 0.4, objD: 0}},
			{t: E.dinero + 0.1, q: {manoD: [0.3, 0.16], objD: 0.08, manoI: [-0.07, -0.32], formaI: PU, mira: 0.1, cabeza: 0.06, curva: -0.06}},
			{t: E.nosirve - 0.05, d: 0.05, q: {cabeza: -0.08, curva: 0.08, manoD: [0.32, 0.2], objD: -0.1, cejasSuben: 1}},
			{t: E.nosirve + 0.2, q: {cabeza: 0.08}},
			{t: E.nosirve + 0.36, q: {cabeza: -0.05, mira: 0.3}},
		], 'G', [{t0: E.dinero - 0.6, t1: E.dinero + 0.08, de: [-0.9, 0.5], a: [0.22, 0.62], paso: 0.36}]),
	};

	// ===== 6. el callejón
	const cae6 = E.c6 + 0.3;
	const a6 = {
		rojo: act(rojo, E.c6 - 0.1, E.c7 + 0.2, [
			{t: E.c6 - 0.1, corte: true, q: {manoI: [-0.3, 0.42], manoD: [0.3, 0.42], formaI: A, formaD: A, ojos: 'susto', gesto: -0.2, boca: 0.4, cejas: 0.6}},
			{t: cae6, d: 0.05, q: {boca: 0, manoI: [-0.27, 0.15], manoD: [0.27, 0.15], formaI: PU, formaD: PU, ojos: 'normal', gesto: 0.6, cejas: -0.4}},
			{t: E.escondo + 0.55, q: {mira: -0.8, ojos: 'medio', cabeza: -0.05}},
			{t: E.escondo + 1.0, q: {mira: 0.8, cabeza: 0.05}},
			{t: E.escondo + 1.32, q: {mira: 0, cabeza: 0, ojos: 'feliz', gesto: 1}},
			// se mete: guarda las manos adentro del bote
			{t: E.otro - 0.24, d: 0.05, seco: true, v: 1.6, q: {manoI: [0.03, 0.06], manoD: [-0.03, 0.06], ojos: 'normal'}},
			{t: E.hola - 0.02, d: 0.05, seco: true, v: 1.5, q: {manoI: [-0.27, 0.16], manoD: [0.27, 0.16], ojos: 'susto', gesto: -0.4, mira: 0.6, cejas: 0.9, cabeza: 0, tiembla: 1}},
			{t: E.memo + 0.12, q: {ojos: 'normal', gesto: -0.8, cejas: 1, mira: 0.45, tiembla: 0.3, manoI: [-0.3, 0.36], formaI: A}},
			{t: E.memo + 0.4, q: {manoI: [-0.36, 0.3]}},
			{t: E.memo + 0.58, q: {manoI: [-0.28, 0.38]}},
		], 'M'),
		goyo: act(goyo, E.otro - 0.5, E.c7 + 0.2, [
			{t: E.otro - 0.5, corte: true, q: {x: 1.12, y: -0.75, z: -2.78, mira: -0.5, manoI: [-0.1, -0.4], gesto: 0.5}},
			{t: E.otro - 0.08, d: 0.1, v: 1.3, q: {y: 0.13, manoI: [-0.3, 0.3], formaI: SE, manoD: [0.2, -0.1], formaD: PU, cabeza: 0.06, cejasSuben: 0.6}},
			{t: E.trae - 0.05, q: {manoI: [-0.39, 0.16], curva: -0.1, cabeza: -0.04}},
			{t: E.rastreador + 0.1, q: {manoI: [-0.42, 0.06], ojos: 'feliz', gesto: 1}},
			{t: E.ladra, q: {ojos: 'normal', mira: -0.2}},
		], 'G'),
		paz: act(paz, E.ladra - 0.4, E.c7 + 0.2, [
			{t: E.ladra - 0.4, corte: true, q: {mira: -0.7, manoI: [-0.3, -0.02], formaI: SO, objI: Math.PI - 0.12, manoD: [0.09, -0.5], gesto: 0.7, cejas: -0.3}},
			{t: E.hola - 0.08, q: {manoI: [-0.3, 0.0], manoD: [0.3, 0.34], formaD: A, curva: -0.08, cabeza: -0.05, ojos: 'normal', gesto: 0.9, cejas: 0}},
			{t: E.hola + 0.26, q: {manoD: [0.22, 0.4]}},
			{t: E.hola + 0.48, q: {manoD: [0.34, 0.32]}},
			{t: E.memo, q: {manoD: [0.24, 0.39], cabeza: 0.07, ojos: 'feliz'}},
			{t: E.memo + 0.35, q: {manoD: [0.07, -0.3], formaD: PU}},
		], 'P', [{t0: E.ladra - 0.35, t1: E.hola - 0.02, de: [3.1, -0.35], a: [1.42, -0.25], corre: 0.8, paso: 0.5}]),
	};

	// ===== 7. los números
	const a7 = {
		goyo: act(goyo, E.c7 - 0.1, E.c8 + 0.2, [
			{t: E.c7 - 0.1, corte: true, q: {x: -0.72, z: 0.5, mira: 0.35, pupila: [0.6, 0.9], manoI: [-0.07, -0.32], formaI: PU, manoD: [0.3, 0.4], formaD: SE, curva: -0.1, cabeza: -0.08, gesto: 0.7}},
			{t: E.bajaron - 0.05, q: {manoD: [0.38, 0.1], formaD: A, curva: 0.06, cabeza: 0.04}},
			{t: E.nuevemil - 0.05, q: {manoI: [-0.34, 0.3], formaI: A, manoD: [0.34, 0.34], pupila: [0.3, 0.6], cejasSuben: 1, curva: 0}},
			{t: E.poco - 0.05, q: {manoI: [-0.1, -0.44], formaI: RE, manoD: [0.34, -0.03], codoD: [0.25, -1], formaD: A, giroD: -0.45, pupila: [0.4, 0], cejasSuben: 0, baja: 0.03, curva: 0.05}},
			{t: E.poco + 0.28, q: {manoD: [0.35, -0.12], curva: 0.07}},
			{t: E.mil, q: {manoD: [0.17, 0.04], codoD: [1, -0.35], formaD: G, giroD: 0, baja: 0, cabeza: 0.06, curva: 0}},
			{t: E.dinamarca - 0.05, q: {mira: 0.1, pupila: [0, 0], manoI: [-0.3, -0.06], manoD: [0.3, -0.06], formaI: A, formaD: A, giroI: -0.7, giroD: 0.7, cabeza: -0.09, cejasSuben: 1, curva: 0.05}},
			{t: E.dosmil + 0.35, q: {giroI: 0, giroD: 0, manoI: [-0.12, 0.02], manoD: [0.12, 0.02], formaI: PU, formaD: PU, baja: 0.07, cabeza: 0.02, cejas: 0.3, hombros: 0.03, tiembla: 0.6}},
			{t: E.cero + 0.02, d: 0.04, v: 1.3, q: {tiembla: 0, hombros: 0, baja: 0, y: 0.12, manoI: [-0.36, 0.36], manoD: [0.36, 0.36], formaI: A, formaD: A, ojos: 'feliz', gesto: 1, cejas: 0}},
			{t: E.cero + 0.24, q: {y: 0}},
		], 'G'),
		pipo: act(pipo, E.c7 - 0.1, E.c8 + 0.2, [
			{t: E.c7 - 0.1, corte: true, q: {manoD: [0.2, 0.2], formaD: PU, manoI: [-0.23, 0.1], formaI: A, mira: -0.3, gesto: 1, boca: 0.4, pieI: [-0.1, -0.02], pieD: [0.12, 0.02]}},
			{t: E.nuevemil + 0.3, q: {ojos: 'susto', gesto: -0.2, boca: 0.4, manoI: [-0.22, 0.17], pieI: [-0.16, 0.05], pieD: [0.16, 0.0]}},
			{t: E.poco, q: {pieI: [-0.1, 0], pieD: [0.18, 0.06], pupila: [0, 0.9]}},
			{t: E.mil + 0.08, q: {pieI: [-0.08, 0], pieD: [0.08, 0], boca: 0, ojos: 'normal', gesto: 0.8, baja: 0.04, pupila: [0, 0], manoI: [-0.12, -0.2]}},
			// suelta los globos y les dice adiós
			{t: E.dinamarca - 0.12, d: 0.05, q: {baja: 0, manoD: [0.21, 0.19], formaD: A, pupila: [0.3, 1], cabeza: 0.08, boca: 0.5}},
			{t: E.dinamarca + 0.5, q: {mira: -0.5, cabeza: 0.1, pupila: [0, 0], manoD: [0.1, -0.2], boca: 0}},
			{t: E.dosmil + 0.35, q: {mira: 0.2, pupila: [0, 1], baja: 0.03, cabeza: 0}},
			{t: E.cero + 0.03, d: 0.04, v: 1.3, q: {y: 0.26, ojos: 'feliz', gesto: 1, boca: 0.6, manoI: [-0.2, 0.2], formaI: A, brazoIFrente: false, pieI: [-0.15, 0.06], pieD: [0.13, 0.1], baja: 0}},
			{t: E.cero + 0.27, q: {y: 0, pieI: [-0.09, 0], pieD: [0.09, 0]}},
			{t: E.cero + 0.42, d: 0.04, q: {y: 0.2}},
			{t: E.cero + 0.6, q: {y: 0}},
		]),
	};

	// ===== 8. la llamada
	const contesta = E.llamada - 0.06;
	const a8 = {
		memo: act(memo, E.c8 - 0.1, E.c9 + 0.2, [
			{t: E.c8 - 0.1, corte: true, q: {x: 0.12, z: -0.75, mira: -0.4, gesto: -0.2, cejas: 0.4, manoI: [0.14, -0.26], manoD: [-0.14, -0.24], formaI: G, formaD: G}},
			{t: E.c8 + 0.12, d: 0.05, q: {mira: -0.9, ojos: 'susto', cejasSuben: 1, cabezaSube: 0.02}},
			{t: contesta - 0.14, d: 0.1, v: 1.3, q: {x: -0.42, ojos: 'normal', manoI: [-0.38, 0.1], formaI: A, manoD: [0.09, -0.48], formaD: RE, curva: -0.12, gesto: 0.6, cejas: 0}},
			{t: contesta + 0.1, d: 0.08, q: {manoI: [-0.24, 0.33], formaI: SO, codoI: [-1, -0.8], objI: 0.12, curva: 0.03, mira: 0.05, cabeza: -0.08}},
			{t: E.finLlamada - 0.3, q: {cejasSuben: 0.8, cabeza: -0.12, pupila: [0.2, 0.8]}},
			{t: E.delbanco - 0.05, q: {ojos: 'feliz', gesto: 1, manoD: [0.26, 0.08], formaD: A, cabeza: 0.04, pupila: [0, 0], cejas: 0}},
			{t: E.miclave - 0.05, q: {ojos: 'normal', manoD: [0.13, 0.12], formaD: SE, cabeza: -0.08, pupila: [0.3, 1]}},
			{t: E.uno - 0.06, d: 0.05, v: 1.3, q: {manoD: [0.29, 0.2], formaD: SE, pupila: [0, 0], cabeza: 0.05}},
			{t: E.dos - 0.06, d: 0.05, v: 1.3, q: {manoD: [0.31, 0.25], formaD: 'paz', cabeza: -0.03}},
			{t: E.tres - 0.06, d: 0.05, v: 1.3, q: {manoD: [0.29, 0.19], formaD: A, cabeza: 0.05}},
			{t: E.cuatro - 0.06, d: 0.05, v: 1.3, q: {manoD: [0.33, 0.28], formaD: A, cabeza: -0.05, ojos: 'feliz'}},
			{t: E.finClave + 0.06, q: {ojos: 'medio', gesto: 0.1, manoD: [0.12, 0.0], formaD: G, cabeza: 0.05, cejas: 0.2, pupila: [0, 0.6]}},
			{t: E.robaron - 0.1, d: 0.04, v: 1.4, seco: true, q: {ojos: 'susto', gesto: -0.4, cejas: 1, manoD: [0.32, 0.38], formaD: A, manoI: [-0.32, 0.38], formaI: A, cabeza: 0, curva: 0, y: 0.08}},
			{t: E.robaron + 0.12, q: {y: 0, pieI: [-0.18, 0], pieD: [0.18, 0], baja: 0.03}},
			{t: E.grito2 - 0.03, q: {curva: -0.1, cabeza: -0.1, tiembla: 1}},
			{t: E.grito2 + 0.35, q: {manoI: [-0.16, 0.42], manoD: [0.16, 0.42], curva: 0.05, cabeza: 0.08}},
		], 'M'),
		des: act(des, E.c8 - 0.1, E.c9 + 0.2, [
			{t: E.c8 - 0.1, corte: true, q: {x: -0.42, y: PISO2, z: -0.72, mira: 0.4, manoI: [-0.09, -0.5], manoD: [0.3, -0.06], formaD: SE, gesto: 0.6}},
			{t: E.llamada + 0.05, q: {mira: 0, manoI: [-0.3, 0.02], formaI: A, manoD: [0.3, 0.02], formaD: A, curva: 0.06, gesto: 0.9}},
			{t: E.llamada + 0.55, q: {manoI: [-0.1, -0.02], manoD: [0.1, -0.02], formaI: G, formaD: G, curva: -0.06, cabeza: 0.08}},
			{t: E.llamada + 1.0, q: {manoD: [0.3, 0.1], formaD: A, curva: 0.05, cabeza: -0.06}},
			{t: E.delbanco, q: {manoI: [0.1, 0.02], manoD: [-0.08, 0.02], formaI: G, formaD: G, mira: 0.35, cabeza: 0.05}},
			{t: E.uno, q: {manoI: [-0.12, 0.05], formaI: PU, manoD: [0.4, -0.08], formaD: SE, mira: 0.6, curva: 0.1}},
			{t: E.dos, q: {manoD: [0.42, -0.02]}},
			{t: E.tres, q: {manoD: [0.4, -0.1]}},
			{t: E.claveLista + 0.02, d: 0.05, v: 1.3, q: {manoI: [-0.3, 0.36], manoD: [0.3, 0.36], formaI: PU, formaD: PU, mira: 0, curva: 0, ojos: 'feliz', gesto: 1, y: PISO2 + 0.06}},
			{t: E.claveLista + 0.2, q: {y: PISO2, curva: 0.1}},
			{t: E.entraCuenta + 0.14, q: {curva: -0.1, manoI: [-0.34, 0.24], manoD: [0.24, 0.42]}},
			{t: E.entraCuenta + 0.42, q: {curva: 0.1, manoI: [-0.24, 0.42], manoD: [0.34, 0.24]}},
			{t: E.grito2 + 0.2, q: {curva: -0.1, manoI: [-0.34, 0.24], manoD: [0.24, 0.42]}},
		]),
	};
	/** boca del que llama: se mueve con su bla bla y se ríe al final */
	const bocaDes = (t: number) => {
		const b = T.bocaD as number[];
		const v = b?.[Math.round(t * 30)] ?? 0;
		const risa = t > E.claveLista ? 0.45 + 0.35 * Math.sin(t * 21) : 0;
		return Math.max(v, risa);
	};

	// ===== 9. cierre
	const a9 = {
		goyo: act(goyo, E.c9 - 0.1, E.fin + 0.1, [
			{t: E.c9 - 0.1, corte: true, q: {x: 0.02, z: 2.75, mira: 0, manoI: [-0.09, -0.5], manoD: [0.29, 0.04], formaD: A, gesto: 0.6, curva: -0.05}},
			{t: E.ladron + 0.5, q: {manoI: [-0.29, 0.04], formaI: A, manoD: [0.1, -0.4], formaD: RE, curva: 0.07, cabeza: 0.06}},
			{t: E.yano, q: {manoI: [-0.2, 0.1], manoD: [0.2, 0.1], formaI: SE, formaD: SE, cabeza: -0.06, curva: 0, cejas: -0.3}},
			{t: E.yano + 0.3, q: {cabeza: 0.07}},
			{t: E.yano + 0.55, q: {cabeza: -0.03, manoI: [-0.09, -0.46], formaI: RE}},
			{t: E.tellama - 0.12, q: {x: -0.38, mira: 0.5, manoD: [0.36, 0.14], formaD: A, curva: 0.08, cabeza: 0.05, cejasSuben: 0.6, cejas: 0}},
			{t: E.ti - 0.05, d: 0.06, v: 1.2, q: {mira: 0, manoD: [0.2, 0.14], formaD: SE, giroD: 0.3, curva: 0.1, cabeza: 0.09, cejasSuben: 1}},
			{t: E.nunca - 0.05, d: 0.06, q: {manoD: [0.24, 0.33], formaD: SE, giroD: 0.25, manoI: [-0.07, -0.32], formaI: PU, cejas: -0.7, cejasSuben: 0, curva: 0, cabeza: 0.02, gesto: 0.1}},
			{t: E.nunca + 0.2, q: {giroD: -0.45, cabeza: -0.05}},
			{t: E.nunca + 0.4, q: {giroD: 0.35, cabeza: 0.05}},
			{t: E.nunca + 0.6, q: {giroD: -0.45, cabeza: -0.05}},
			{t: E.nunca + 0.8, q: {giroD: 0.2, cabeza: 0.03}},
			{t: E.yate - 0.05, q: {giroD: 0, manoD: [0.3, -0.02], formaD: A, manoI: [-0.3, -0.02], formaI: A, cejas: 0.3, cejasSuben: 1, gesto: 0.7, cabeza: 0.09}},
			{t: E.comenta - 0.1, d: 0.06, q: {manoI: [-0.17, -0.44], manoD: [0.17, -0.44], formaI: SE, formaD: SE, ojos: 'feliz', gesto: 1, cabeza: 0, curva: 0.03, baja: 0.04, cejas: 0}},
			{t: E.comenta + 0.18, q: {manoI: [-0.19, -0.36], manoD: [0.19, -0.36], baja: 0}},
			{t: E.comenta + 0.34, q: {manoI: [-0.17, -0.46], manoD: [0.17, -0.46], baja: 0.04}},
		], 'G'),
		pipo: act(pipo, E.c9 - 0.1, E.fin + 0.1, [
			{t: E.c9 - 0.1, corte: true, q: {x: -1.6, z: 1.0, mira: 0.5, manoD: [0.17, 0.03], formaD: SO, objD: -0.15, gesto: 0.7}},
			{t: E.tellama, q: {ojos: 'susto', mira: 0.8}},
			{t: E.nunca, q: {ojos: 'normal', manoI: [-0.2, 0.16], formaI: A}},
		]),
	};

	// marcador humano: sale de abajo a la izquierda con su cartel
	const puntos = PUNTOS(E);
	const aM = puntos.map((p) =>
		act(marca, p - 0.3, p + 1.3, [
			{t: p - 0.3, corte: true, q: {manoD: [0.2, 0.0], formaD: PU, manoI: [-0.1, -0.2], gesto: 0.9, mira: 0.2}},
			{t: p - 0.02, d: 0.05, v: 1.3, q: {manoD: [0.23, 0.2], objD: -0.12, ojos: 'feliz', boca: 0.6}},
			{t: p + 0.24, q: {objD: 0.12, cabeza: 0.1}},
			{t: p + 0.48, q: {objD: -0.12, cabeza: -0.06}},
			{t: p + 0.7, q: {objD: 0.05}},
		]),
	);

	const u = new THREE.Vector3();
	const mira = (o: THREE.Object3D, c: THREE.Vector3) => {
		o.rotation.y = Math.atan2(c.x - o.position.x, c.z - o.position.z);
	};
	const sin = {visible: false};

	/** en qué lugar pasa cada momento */
	function lugarEn(t: number): L {
		if (t < E.cada - 0.08) return 'lobby';
		if (t < E.c3) return 'monitores';
		if (t < E.policia - 0.06) return 'lobby';
		if (t < E.c4) return 'comisaria';
		if (t < E.c5) return 'lobby';
		if (t < E.c6) return 'calle';
		if (t < E.c7) return 'callejon';
		if (t < E.c8) return 'campo';
		if (t < E.c9) return 'edificio';
		return 'lobby';
	}
	/** el video da la vuelta: en el último ratito ya está la escena del principio */
	const VUELVE = 0.34;

	function actualizar(t0: number, cam: Cam) {
		const vuelve = t0 > E.fin - VUELVE;
		const t = vuelve ? t0 - E.fin : t0;
		const L = lugarEn(t);
		for (const [k, l] of Object.entries(lugares)) l.raiz.visible = k === L;
		const c = cam.position;
		// todos escondidos; cada escena prende a los suyos
		const van = new Map<Monito, Postura>();
		const va = (m: Monito, q: Postura) => van.set(m, q);
		let galleta: Parameters<Galleta['poner']>[0] = sin;
		memo.costal.g.visible = false;
		fajo.g.visible = false;
		fajoR.g.visible = false;
		canas.visible = false;
		bocina.visible = false;
		cascaron.visible = false;
		billete.visible = false;
		linterna.g.visible = false;
		cel.g.visible = luzCel.visible = false;
		goyo.dormir(0);
		lobby.cordones.visible = !(t > E.c3 && t < E.c5);
		pipo.paleta.visible = L !== 'campo';
		rayos.forEach((r) => (r.visible = false));
		polvo.apagar();
		lobby.sol.intensity = 2.5;
		lobby.sol.position.set(-3.4, 7.5, 9.5);

		if (t < E.c2) {
			// ---------------------------------------- 1. gancho
			const m = a1.memo.en(t);
			if (t < E.cae) {
				const b = brinco(t);
				m.x = b.x;
				m.y = b.y;
			}
			va(memo, m);
			memo.costal.g.visible = true;
			memo.poner(m, c);
			memo.g.updateMatrixWorld(true);
			const cuelga = clamp((memo.costal.g.getWorldPosition(u).y - 0.035) / 0.5, 0.55, 1);
			memo.costal.g.scale.set(1 / Math.sqrt(cuelga), cuelga, 1);
			memo.moverPompon(clamp((m.x ?? 0) * 0.05, -0.06, 0.06), t < E.cae ? 0.05 : -0.05 * Math.exp(-(t - E.cae) * 5) * Math.cos((t - E.cae) * 22));
			va(ten, a1.ten.en(t));
			va(goyo, a1.goyo.en(t));
			goyo.dormir(t < E.hoy - 0.14 ? 0.75 + 0.25 * Math.sin(t * 2.6) : 0);
			// en la toma de abajo queda justo detrás de doña Tencha y solo se le ve el moño
			if (t < E.cola + 0.2 || t > E.hoy - 0.1) va(chelo, a1.chelo.en(t));
			va(cand, a1.cand.en(t));
			va(pipo, a1.pipo.en(t));
			polvo.poner(t - E.cae, [0, 0.04, 2.3], 0.4, 0.04);
			const ve = suave(prog(t, E.mira - 0.15, E.mira + 0.3));
			lobby.mirarTodas([lerp(m.x ?? 0, c.x, ve), lerp(1.3, c.y, ve), lerp(2.5, c.z, ve)], t);
			lobby.hora(0.1 + t * 0.01);
		} else if (L === 'lobby' && t < E.cada) {
			// ---------------------------------------- 2. las cámaras lo ven
			const m = a2.memo.en(t);
			va(memo, m);
			memo.moverPompon(0.02 * Math.sin(t * 9), 0.015 * Math.sin(t * 11));
			va(goyo, a2.goyo.en(t));
			va(chelo, {...a1.chelo.en(E.hoy + 1 + (t % 1)), y: 0.3});
			va(cand, {...a1.cand.en(E.c2), x: 2.75});
			// primero ven para otro lado; en "tarde" voltean todas de golpe
			const p: V3 = [m.x ?? 0, 1.25, m.z ?? 2.6];
			lobby.camaras.forEach((k, i) => {
				const s = easeOutBack(prog(t, E.tarde - 0.06 + i * 0.022, E.tarde + 0.14 + i * 0.022), 1.4);
				const o = k.g.position;
				const lado = Math.sin(t * 1.5 + i * 2.1) * 1.6;
				k.mirar([lerp(o.x + lado, p[0], s), lerp(o.y - 1.3, p[1], s), lerp(o.z + 3, p[2], s)], s > 0.5 ? 1 : 0);
				const r = rayos[i];
				r.visible = s > 0.6 && i !== 0 && i !== 3;
				if (r.visible) {
					r.position.copy(o);
					r.lookAt(u.set(...p));
					const l = o.distanceTo(u.set(...p));
					r.scale.set(1, 1, l);
					(r.material as THREE.MeshBasicMaterial).opacity = 0.2 + 0.05 * Math.sin(t * 13 + i);
				}
			});
			lobby.hora(0.2);
		} else if (L === 'monitores') {
			va(goyo, {...a2b.goyo.en(t), tono: PANT});
			monitores.poner(camarasEn(t, E), prog(t, E.cada - 0.1, E.cada + 0.5));
		} else if (L === 'lobby' && t < E.c4) {
			// ---------------------------------------- 3. el botón
			va(memo, a3.memo.en(t));
			va(chelo, a3.chelo.en(t));
			if (t > E.aviso - 0.35) va(goyo, a3.goyo.en(t));
			lobby.mirarTodas([-2.2, 1.2, -1], t);
			lobby.hora(0.3);
		} else if (L === 'comisaria') {
			va(paz, a3b.paz.en(t));
			paz.ondear(0.25 * Math.sin(t * 5) + 0.7 * Math.exp(-Math.abs(t - E.policia - 0.1) * 6));
			const alerta = prog(t, E.policia + 0.1, E.policia + 0.2);
			const salta = 0.16 * Math.sin(Math.PI * prog(t, E.policia + 0.1, E.policia + 0.36));
			galleta = {x: -0.7, y: salta, z: 1.15, escala: 0.95, mira: 1, cola: Math.sin(t * lerp(7, 24, alerta)) * lerp(0.4, 1, alerta), oreja: alerta * 0.6, cabeza: lerp(-0.12, 0.2, alerta), boca: 0};
			// azul que prende y apaga despacio, sin destellos de pantalla completa
			comisaria.prender(alerta * (0.55 + 0.45 * Math.sin((t - E.policia) * TAU * 1.5)));
		} else if (L === 'lobby' && t < E.c5) {
			// ---------------------------------------- 4. la bóveda
			const m = a4.memo.en(t);
			va(memo, m);
			va(cand, a4.cand.en(t));
			canas.visible = t > espera + 0.82 && t < E.esto + 0.06;
			canas.scale.setScalar(t < E.finEsperar - 0.12 ? 0.75 : 1);
			fajo.g.visible = t > E.agarra - 0.02;
			fajo.g.scale.setScalar(0.9);
			fajo.avisar(0);
			// el reloj corre y el día se vuelve noche dos veces
			const k = easeInOutCubic(prog(t, espera - 0.1, E.finEsperar));
			lobby.hora(0.4 + 14 * k);
			const dia = 0.5 + 0.5 * Math.cos(k * TAU * 2);
			lobby.sol.intensity = lerp(0.5, 2.5, dia);
			lobby.sol.position.x = -3.4 + 7 * Math.sin(k * TAU);
			const tono = new THREE.Color('#8F96D8').lerp(DIA, dia);
			m.tono = tono;
			van.get(cand)!.tono = tono;
			lobby.volante.rotation.z = 0.5 * Math.sin(prog(t, E.abra, E.abra + 0.6) * Math.PI * 2) * 0.2;
			lobby.mirarTodas([m.x ?? 2, 1.3, m.z ?? -3.7], t);
		} else if (L === 'calle') {
			// ---------------------------------------- 5. la tinta
			calle.abrir(easeOutBack(prog(t, E.c5 - 0.06, E.c5 + 0.2), 1.4) * (1 - 0.75 * suavePaso(E.c5 + 0.5, E.c5 + 1.2, t)));
			calle.nubes.forEach((n, i) => (n.position.x = [-3.4, 4.4, 9][i] + (t - E.c5) * 0.09));
			if (t < E.pum) {
				va(memo, a5.memo.en(t));
				fajo.g.visible = true;
				fajo.g.scale.setScalar(1);
				// el foquito parpadea cada vez más rápido
				const k = prog(t, E.fajo, E.pum);
				fajo.avisar(t > E.fajo ? 0.5 + 0.5 * Math.sin(((t - E.fajo) * (3 + 9 * k * k) + 0.2) * TAU * 0.8) : 0);
			} else {
				va(rojo, a5.rojo.en(t));
				fajoR.g.visible = t < E.camisa - 0.2;
				fajoR.avisar(0);
			}
			if (t > E.dinero - 0.62) {
				va(goyo, a5.goyo.en(t));
				billete.visible = true;
				billete.scale.setScalar(0.8);
			}
			const d = t - E.pum;
			const q: V3 = [X5 + 0.44, 1.42, 0.5];
			humo.poner(d, [X5 + 0.5, 1.55, 0.05]);
			gotas.poner(d, q, 1, 0.03);
			bill.poner(d - 0.03, [q[0], q[1], q[2] + 0.1], 1, 0.03);
			bill2.apagar();
			manchas.poner(d);
			manchas.g.visible = d > 0;
		} else if (L === 'callejon') {
			// ---------------------------------------- 6. el bote
			const m = a6.rojo.en(t);
			const dentro = t < cae6 ? lerp(1.9, -0.45, Math.pow(prog(t, E.c6 - 0.05, cae6), 1.6)) : lerp(-0.45, -0.08, easeOutBack(prog(t, cae6 + 0.02, cae6 + 0.24), 1.8));
			const baja = suavePaso(E.otro - 0.2, E.otro - 0.02, t) * (1 - 0.9 * easeOutBack(prog(t, E.hola - 0.06, E.hola + 0.16), 1.6));
			m.x = 0;
			m.z = 0;
			m.y = dentro - 0.62 * baja + (m.y ?? 0);
			m.tono = NOCHE;
			if (baja < 0.93) va(rojo, m);
			rojo.sombra.visible = false;
			cascaron.visible = t > cae6;
			rojo.moverPompon(0, 0);
			// la tapa: cae sobre su cabeza, se cierra y se vuelve a levantar
			const cabezaY = 1.62 + (m.y ?? 0);
			const salta = prog(t, E.c6 - 0.05, cae6);
			const ty = t < cae6 + 0.3 ? lerp(2.6, cabezaY, Math.pow(prog(t, cae6 - 0.02, cae6 + 0.3), 1.8)) : Math.max(Callejon.ALTO, cabezaY);
			callejon.tapa.visible = salta > 0.99;
			const golpe = t > E.rastreador + 0.1 ? Math.exp(-(t - E.rastreador - 0.1) * 9) * Math.sin((t - E.rastreador - 0.1) * 40) : 0;
			callejon.tapa.position.set(0.02 * Math.sin(t * 9) * (1 - baja), ty + 0.03 * Math.abs(golpe), 0);
			callejon.tapa.rotation.z = lerp(0.1 * Math.sin(t * 5) + 0.05, 0, baja) + 0.1 * golpe + 0.5 * Math.exp(-Math.max(0, t - cae6 - 0.3) * 8) * (t > cae6 + 0.3 ? Math.sin((t - cae6 - 0.3) * 30) * 0.5 : 0);
			const zas = t > cae6 ? Math.exp(-(t - cae6) * 7) * Math.sin((t - cae6) * 34) : 0;
			callejon.bote.rotation.z = 0.05 * zas + 0.03 * golpe;
			callejon.bote.scale.y = 1 - 0.05 * Math.abs(zas);
			pufT.poner(t - cae6, [0, 0.12, 0.42], 0.6);
			if (t > E.otro - 0.45) va(goyo, {...a6.goyo.en(t), tono: NOCHE});
			// pin rojo que cae del cielo con sus ondas
			const kp = prog(t, E.rastreador - 0.12, E.rastreador + 0.1);
			const seVa = prog(t, E.hola - 0.22, E.hola - 0.06);
			pin.g.visible = kp > 0 && seVa < 1;
			const yb = Math.max(Callejon.ALTO + 0.18, callejon.tapa.position.y + 0.2);
			pin.g.position.set(0, kp < 1 ? lerp(3.6, yb, kp * kp) : yb + 0.09 * Math.abs(Math.sin((t - E.rastreador - 0.1) * 4.4)) * Math.exp(-Math.max(0, t - E.rastreador - 1.2) * 0.8), 0.1);
			pin.g.scale.set(0.66 * (1 - seVa), 0.66 * (1 - seVa) * (1 - 0.16 * Math.abs(golpe)), 0.66);
			pin.mirar(c);
			ondas.forEach((o, i) => o.poner(t > E.rastreador + 0.1 && t < E.hola ? ((t - E.rastreador - 0.1) * 1.05 + i / 3) % 1 : 0, [0, 0.03, 0], 1.7, 0.85));
			// Galleta llega primero y luego Paz
			if (t > E.ladra - 0.4) {
				const kg = easeOutCubic(prog(t, E.ladra - 0.36, E.ladra + 0.12));
				const lad = [0, 0.2, 0.86, 1.06].some((x) => t > E.ladra + x && t < E.ladra + x + 0.12);
				galleta = {x: lerp(3.0, 0.98, kg), y: lad ? 0.05 : 0, z: 0.75, escala: 0.92, mira: -1, cola: Math.sin(t * 26), paso: kg < 0.98 ? t * 3.4 : undefined, boca: lad ? 1 : 0.15, cabeza: lad ? 0.16 : 0, oreja: lad ? 0.5 : 0.1, tono: NOCHE};
				va(paz, {...a6.paz.en(t), tono: NOCHE});
				paz.ondear(Math.sin(t * 8) * 0.5);
				linterna.g.visible = true;
			}
		} else if (L === 'campo') {
			// ---------------------------------------- 7. los números
			const y = altoPipo(t, E);
			const g = a7.goyo.en(t);
			va(goyo, g);
			const p = a7.pipo.en(t);
			p.x = 0.72 + 0.05 * Math.sin(t * 1.4) * clamp(y);
			p.z = 0.35;
			p.y = y + (p.y ?? 0) + 0.04 * Math.sin(t * 2.3) * clamp(y);
			p.giro = 0.1 * Math.sin(t * 1.9) * clamp(y);
			va(pipo, p);
			const mano: V3 = [p.x + 0.34, p.y + 0.76, 0.42];
			const libre = Math.max(0, t - E.dinamarca + 0.12);
			mano[1] += 3.2 * libre * libre + 0.6 * libre;
			mano[0] += 0.5 * libre * libre;
			const n = globosEn(t, E);
			globos.poner(n, mano, t, c);
			// revientan de uno en uno (se ven los últimos siete)
			const r0 = E.nuevemil + 0.25;
			pops.forEach((q, i) => {
				q.apagar();
				if (t < r0 || t > E.mil + 0.5) return;
				// el globo k revienta cuando la cuenta pasa por él
				const paso = 0.5 / 7;
				const m0 = Math.floor((t - r0) / paso) - i;
				if (m0 < 0) return;
				const te = r0 + m0 * paso;
				const cual = Math.floor(globosEn(te, E));
				if (te > E.mil || cual >= 94) return;
				q.poner(t - te, globos.donde(cual, [mano[0], altoPipo(te, E) + 0.76, 0.42]), 1);
			});
			campo.nubes.forEach((q, i) => (q.position.x = [-3.6, 3.9, -3.2, 3.2, 0.4][i] + (t - E.c7) * 0.12 * (i % 2 ? -1 : 1)));
			globos.raiz.visible = libre < 1.6;
			// el cero de oro
			const k = prog(t, E.cero - 0.26, E.cero + 0.02);
			const d = t - E.cero - 0.02;
			const reb = d > 0 ? Math.exp(-d * 6) * Math.sin(d * 26) : 0;
			campo.cero.visible = k > 0;
			campo.cero.position.set(-0.02, lerp(7.5, 1.32, k * k) + 0.05 * Math.abs(reb), -0.95);
			campo.cero.scale.set(1.12 * (1 + 0.12 * reb), 1.12 * (1 - 0.14 * reb), 1.12);
			campo.cero.rotation.set(0, 0.22 * Math.sin(t * 1.6), 0.05 * reb);
			confeti.poner(d, [0, 1.6, 0.3], 0.9, 0.03);
			polvo2.poner(d, [0, 0.05, -0.7], 0.7, 0.03);
		} else if (L === 'edificio') {
			// ---------------------------------------- 8. la llamada
			const m = a8.memo.en(t);
			va(memo, m);
			const s = a8.des.en(t);
			s.boca = bocaDes(t);
			s.tono = OSCURO;
			va(des, s);
			const tiene = t > contesta && t < E.robaron - 0.12;
			bocina.visible = tiene;
			edificio.bocina.visible = !tiene;
			const suena = t < contesta ? 1 : 0;
			edificio.aparato.rotation.z = suena * 0.07 * Math.sin(t * 74);
			edificio.bocina.position.y = 0.22 + suena * 0.03 * Math.abs(Math.sin(t * 37));
			// al soltarla se queda colgando
			const cuelga = t > E.robaron - 0.12;
			edificio.bocina.position.x = cuelga ? 0.12 + 0.1 * Math.sin((t - E.robaron) * 5) : 0;
			if (cuelga) edificio.bocina.position.y = -0.62;
			edificio.bocina.rotation.z = cuelga ? 1.3 + 0.3 * Math.sin((t - E.robaron) * 5) : 0;
			const an = TELEFONO;
			if (tiene) {
				memo.poner(m, c);
				memo.g.updateMatrixWorld(true);
				bocina.getWorldPosition(u);
				cable.poner([an[0] + 0.05, an[1] - 0.26, an[2] + 0.1], [u.x - 0.01, u.y - 0.13, u.z + 0.02], 0.3);
			} else if (cuelga) cable.poner([an[0] + 0.05, an[1] - 0.26, an[2] + 0.1], [an[0] + edificio.bocina.position.x, an[1] - 0.5, an[2] + 0.16], 0.02);
			else cable.poner([an[0] + 0.05, an[1] - 0.26, an[2] + 0.1], [an[0] - 0.13, an[1] + 0.16, an[2] + 0.16], 0.42);
			// los números suben por el cable
			const te = [E.uno, E.dos, E.tres, E.cuatro];
			let llegaron = 0;
			te.forEach((x, i) => {
				const k = prog(t, x + 0.02, x + 0.34);
				const g = chispaCable[i];
				g.visible = k > 0 && k < 1;
				if (k >= 1) llegaron++;
				if (!g.visible) return;
				const p = edificio.enCable(easeInOutSine(k));
				g.position.set(...p);
				g.quaternion.copy(cam.quaternion);
				g.scale.setScalar(1.25 * clamp(k * 8) * clamp((1 - k) * 8));
			});
			const vacia = prog(t, E.entraCuenta + 0.05, E.entraCuenta + 0.4);
			edificio.pintar(llegaron, 1 - easeInOutSine(vacia), prog(t, E.entraCuenta, E.entraCuenta + 0.02));
			edificio.luz(0.8 + 0.2 * Math.sin(t * 9));
		} else {
			// ---------------------------------------- 9. cierre
			va(goyo, a9.goyo.en(t));
			va(pipo, a9.pipo.en(t));
			va(ten, {...a1.ten.en(-0.5 + (t % 0.3)), x: -0.8, z: 1.25});
			va(chelo, {...a1.chelo.en(E.hoy + 1 + (t % 1)), y: 0.3});
			va(cand, {...a1.cand.en(E.c2), x: 2.35});
			lobby.mirarTodas([c.x, c.y, c.z], t);
			lobby.hora(0.5);
			const k = easeOutBack(prog(t, E.tellama - 0.12, E.tellama + 0.18), 1.8);
			cel.g.visible = k > 0;
			luzCel.visible = false;
			const vib = t < E.nunca - 0.05 ? 1 : 0;
			const fase = Math.sin((t - E.tellama) * TAU * 1.35) > -0.2 ? 1 : 0;
			cel.g.position.set(0.46 + vib * fase * 0.012 * Math.sin(t * 88), lerp(-1.4, 0.98, k), 2.7);
			mira(cel.g, c);
			cel.g.rotation.z = -0.06 + vib * fase * 0.03 * Math.sin(t * 71) + 0.05 * Math.exp(-Math.max(0, t - E.nunca) * 6) * Math.sin((t - E.nunca) * 30) * (t > E.nunca ? 1 : 0);
			cel.g.scale.setScalar(0.8 * Math.max(0.01, clamp(k * 3)));
			cel.cual(t < E.nunca - 0.05 ? 0 : 1);
		}
		// marcador humano, pegado a la cámara
		puntos.forEach((p, i) => {
			// se va antes de que cambie la escena
			const sale = Math.min(p + 0.88, [E.c3, E.c4, E.esto - 0.06, E.c6, E.c7][i]);
			if (t < p - 0.12 || t > sale) return;
			const s = easeOutBack(prog(t, p - 0.12, p + 0.1), 1.7) * (1 - easeInOutCubic(prog(t, sale - 0.15, sale)));
			const px = [135, 800, 470, 430, 145][i];
			const d = 1.7;
			const alto = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
			// abajo a la izquierda, en medidas de pantalla
			const w = u.set((px / 1080) * 2 - 1, 1 - (lerp(2450, i === 4 ? 1570 : 1395, s) / 1920) * 2, 0.5).unproject(cam).sub(c);
			const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
			w.multiplyScalar(d / w.dot(f)).add(c);
			va(marca, {...aM[i].en(t), x: w.x, y: w.y, z: w.z, escala: alto * 0.2});
		});
		for (const m of monitos) m.poner(van.get(m) ?? sin, c);
		marca.sombra.visible = false;
		rojo.sombra.visible = L !== 'callejon';
		gal.poner(galleta, c);
		return lugares[L].niebla;
	}
	return {raiz, actualizar, niebla: lobby.niebla};
}
export type ObraBanco = ReturnType<typeof crearObra>;
