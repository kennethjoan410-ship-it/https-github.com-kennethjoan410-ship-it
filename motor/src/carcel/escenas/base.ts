import * as THREE from 'three';
import {Actor, type Clave, type Tramo, type Voz} from '../../banco/actuar';
import {Goyo} from '../../banco/elenco';
import type {Lugar} from '../../banco/escenarios';
import {type Monito, Pinturas} from '../../banco/monito';
import {clamp, easeInOutSine, easeOutBack, easeOutCubic} from '../../util';
import {aparato, Chucho, cuchara, Doble, Ganso, Latido, manojo, MemoPreso, Rejas, tejido, ventosa} from '../elenco';
import type {Ev, Reaccion, Tiempos} from '../eventos';
import {cartelPico, Corazon, Foca, gogles, gorroFiesta, hueso, lentesSol, papel, pato, Peste, tampon} from '../utileria';

/* Lo que comparten todas las escenas: elenco, utilería en las manos y la forma de armar una actuación. */

export type Cam = THREE.PerspectiveCamera;
export type Escena = {lugar: Lugar; /** cosas propias de la escena cuando el lugar se usa dos veces */ extra?: THREE.Group; poner: (t: number, c: THREE.Vector3, cam: Cam) => void};

/** color de la luz de cada lugar, para que los monitos no se vean pegados encima */
export const NOCHE = new THREE.Color('#CBC8F4');
export const DIA = new THREE.Color('#FFFFFF');
/** luz de noche (0) a luz de día (1) */
export const claro = (k: number) => NOCHE.clone().lerp(DIA, k);

export const G = 'junta' as const;
export const A = 'abierta' as const;
export const PU = 'puno' as const;
export const SE = 'senala' as const;
export const SO = 'sostiene' as const;
export const RE = 'relajada' as const;
export const OK = 'pulgar' as const;

/** cubre un golpe: 0 antes, luego vibra y se apaga */
export const vibra = (t: number, e: number, k = 7, w = 26) => (t < e ? 0 : Math.exp(-(t - e) * k) * Math.sin((t - e) * w));
/** entra rebotando en d segundos */
export const entra = (t: number, e: number, d = 0.24, s = 1.7) => (t <= e ? 0 : easeOutBack(clamp((t - e) / d), s));
/** brinco entre dos tiempos: 0 a 1 a 0 */
export const brinco = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
export {easeInOutSine, easeOutCubic};

export function crearMesa(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const reac = Object.values(T.reacciones as Record<string, Reaccion>);
	const voz = (q: string): Voz => ({boca: T[`boca${q}`] as number[], lineas: [...T.lineas.filter((l) => l.q === q), ...reac.filter((l) => l.q === q)]});
	const V: Record<string, Voz> = Object.fromEntries(['M', 'U', 'G', 'R', 'L'].map((q) => [q, voz(q)]));

	const memo = new MemoPreso();
	const chucho = new Chucho();
	const rejas = new Rejas();
	const latido = new Latido();
	const goyo = new Goyo();
	const doble = new Doble();
	const jefe = new Ganso();
	const tropa = Array.from({length: 5}, () => new Ganso(false));
	const foca = new Foca();
	const monitos: Monito[] = [memo, chucho, rejas, latido, goyo];
	const otros: {g: THREE.Group}[] = [doble, jefe, ...tropa, foca];
	raiz.add(...monitos.map((m) => m.g), ...otros.map((m) => m.g));

	// ---- lo que se prende y se apaga según la escena
	const cosas: THREE.Object3D[] = [];
	const cosa = <O extends THREE.Object3D>(o: O, padre?: THREE.Object3D): O => {
		padre?.add(o);
		o.visible = false;
		cosas.push(o);
		return o;
	};
	const flota = pato(memo.p);
	flota.frente.position.set(0, 0.04, 26 * 0.004);
	flota.atras.position.set(0, 0.04, -6 * 0.004);
	const corazon = new Corazon();
	const peste = new Peste(memo.p);
	const hoja = papel(rejas.p);
	const gorros = [gorroFiesta(rejas.p, '#FF5D8F', '#FFE27A'), gorroFiesta(chucho.p, '#4CC38A', '#FFF6E2'), gorroFiesta(latido.p, '#FFC93C', '#4F9DF0'), gorroFiesta(jefe.p, '#A477E8', '#FFE27A')];
	gorros[0].position.set(0.02, 0.33, 14 * 0.004);
	gorros[1].position.set(0.03, 0.33, 14 * 0.004);
	gorros[2].position.set(0.02, 0.33, 14 * 0.004);
	gorros[3].position.set(-0.02, 0.24, 9 * 0.004);
	gorros[3].scale.setScalar(0.62);
	const cabezaSuelta = doble.cabeza.clone();
	cabezaSuelta.position.set(0, -0.34, 2 * 0.004);
	const X = {
		hueso: cosa(hueso(memo.p, 1.15), memo.enD),
		cuchara: cosa(cuchara(memo.p, 1.15), memo.enD),
		cucharaU: cosa(cuchara(new Pinturas(), 1.2), chucho.enD),
		tejido: cosa(tejido(chucho.p, 0.5), chucho.enD),
		llaves: cosa(manojo(rejas.p, 1.1), rejas.enD),
		cabeza: cosa(cabezaSuelta, rejas.enI),
		hoja: cosa(hoja.g, rejas.enI),
		tampon: cosa(tampon(rejas.p), rejas.enD),
		aparato: cosa(aparato(latido.p), latido.enD),
		ventosa: cosa(ventosa(latido.p), latido.enI),
		patoA: cosa(flota.frente, memo.tronco),
		patoB: cosa(flota.atras, memo.tronco),
		gogles: cosa(gogles(memo.p), memo.cara),
		lentes: cosa(lentesSol(memo.p), memo.cara),
		peste: cosa(peste.g, memo.tronco),
		corazon: cosa(corazon.g, raiz),
		pico: cosa(cartelPico(), jefe.enPico),
		pico2: cosa(cartelPico(), tropa[0].enPico),
		gorroR: cosa(gorros[0], rejas.pelo),
		gorroU: cosa(gorros[1], chucho.pelo),
		gorroL: cosa(gorros[2], latido.pelo),
		gorroJ: cosa(gorros[3], jefe.cabeza),
	};
	X.gogles.position.z = 9 * 0.004;
	X.lentes.position.z = 9 * 0.004;
	X.peste.position.set(0, 0.52, 30 * 0.004);
	X.pico.position.set(0.0, 0.0, 0);
	X.pico2.position.set(0.0, 0.0, 0);

	let semilla = 3;
	/** cada escena arranca con su propia semilla: así sale igual aunque se arme en otro orden */
	const sembrar = (n: number) => {
		semilla = n;
	};
	const act = (m: {m: {brazo: number; cintura: number}}, t0: number, t1: number, claves: Clave[], q?: string, tramos?: Tramo[]) => new Actor(claves, {t0, t1, semilla: semilla++, voz: q ? V[q] : undefined, m: m.m, tramos});

	/** todos fuera de escena; cada una prende a los suyos */
	const limpiar = () => {
		for (const m of monitos) {
			m.g.visible = false;
			m.sombra.visible = true;
			m.suelo = 0;
		}
		for (const m of otros) m.g.visible = false;
		for (const o of cosas) o.visible = false;
		memo.descalzo(false);
		memo.moverPompon(0, 0);
	};
	const u = new THREE.Vector3();
	/** dónde quedó en el mundo algo que lleva alguien */
	const donde = (o: THREE.Object3D): [number, number, number] => {
		o.updateWorldMatrix(true, false);
		o.getWorldPosition(u);
		return [u.x, u.y, u.z];
	};
	return {T, E, V, raiz, memo, chucho, rejas, latido, goyo, doble, jefe, tropa, foca, corazon, peste, hoja, X, act, cosa, sembrar, limpiar, donde};
}
export type Mesa = ReturnType<typeof crearMesa>;
