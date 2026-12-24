import * as THREE from 'three';
import {Actor, type Clave, type Tramo, type Voz} from '../../banco/actuar';
import type {Lugar} from '../../banco/escenarios';
import {type Monito, Pinturas, type Postura} from '../../banco/monito';
import {Ganso} from '../../carcel/elenco';
import {clamp, easeOutBack} from '../../util';
import {Cocinera, Guardia, Jean, MemoCaso, Natalia, Niebla, Polari, Princesa, Principe} from '../elenco';
import type {Ev, Reaccion, Tiempos} from '../eventos';
import {Fila, Jardin, Mapa, Muelle, Pension, Recamara, Salon} from '../lugares';
import {llave, Lupa, papelHuella, Paraguas, panuelo, plumero, tarjeta, Vela} from '../utileria';

/* Lo que comparten todas las escenas: elenco, cosas en las manos, lugares y la forma de armar una actuación. */

export type Cam = THREE.PerspectiveCamera;
export type Escena = {lugar: Lugar; /** cosas propias de la escena (un lugar se usa varias veces) */ extra?: THREE.Group; poner: (t: number, c: THREE.Vector3, cam: Cam) => void};

/** color de la luz de cada lugar, para que los monitos no se vean pegados encima */
export const NOCHE = new THREE.Color('#DAD3FA');
export const MUELLE = new THREE.Color('#D6DDFC');
export const VELAS = new THREE.Color('#FFF3E0');

export const G = 'junta' as const;
export const A = 'abierta' as const;
export const PU = 'puno' as const;
export const SE = 'senala' as const;
export const SO = 'sostiene' as const;
export const RE = 'relajada' as const;
export const OK = 'pulgar' as const;

/** vibra y se apaga después de un golpe */
export const vibra = (t: number, e: number, k = 7, w = 26) => (t < e ? 0 : Math.exp(-(t - e) * k) * Math.sin((t - e) * w));
/** entra rebotando en d segundos */
export const entra = (t: number, e: number, d = 0.24, s = 1.7) => (t <= e ? 0 : easeOutBack(clamp((t - e) / d), s));
/** brinco entre dos tiempos: 0 a 1 a 0 */
export const brinco = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));

export function crearMesa(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const reac = Object.values((T.reacciones ?? {}) as Record<string, Reaccion>);
	const voz = (q: string): Voz => ({boca: (T[`boca${q}`] as number[]) ?? [], lineas: [...T.lineas.filter((l) => l.q === q), ...reac.filter((l) => l.q === q)]});
	const V: Record<string, Voz> = Object.fromEntries(['I', 'M', 'P', 'N', 'W', 'J', 'K'].map((q) => [q, voz(q)]));

	const memo = new MemoCaso();
	const niebla = new Niebla();
	const princesa = new Princesa();
	const principe = new Principe();
	const natalia = new Natalia();
	const jean = new Jean();
	const polari = new Polari();
	const guardia = new Guardia();
	const cocinera = new Cocinera();
	const ganso = new Ganso(false);
	const monitos: Monito[] = [memo, niebla, princesa, principe, natalia, jean, polari, guardia, cocinera];
	raiz.add(...monitos.map((m) => m.g), ganso.g);

	// ---- lo que se prende y se apaga según la escena
	const cosas: THREE.Object3D[] = [];
	const cosa = <O extends THREE.Object3D>(o: O, padre?: THREE.Object3D): O => {
		padre?.add(o);
		o.visible = false;
		cosas.push(o);
		return o;
	};
	const lupa = new Lupa(niebla.p, 0.2);
	const vela = new Vela(jean.p);
	const paraguas = new Paraguas(polari.p);
	const X = {
		lupa: cosa(lupa.g, niebla.enD),
		papel: cosa(papelHuella(niebla.p, 1.05), niebla.enI),
		llave: cosa(llave(natalia.p, 1.25), natalia.enD),
		plumero: cosa(plumero(natalia.p), natalia.enI),
		vela: cosa(vela.g, jean.enI),
		paraguas: cosa(paraguas.g, polari.enI),
		costal: cosa(memo.costal.g, memo.enI),
		panuelo: cosa(panuelo(niebla.p), niebla.enI),
		tN: cosa(tarjeta('A', 'Natalia'), natalia.tronco),
		tW: cosa(tarjeta('B', 'El príncipe'), principe.tronco),
		tM: cosa(tarjeta('C', 'Memo'), memo.tronco),
	};
	for (const k of ['tN', 'tW', 'tM'] as const) X[k].position.set(0, 0.1, 30 * 0.004);

	let semilla = 3;
	/** cada escena arranca con su propia semilla: así sale igual aunque se arme en otro orden */
	const sembrar = (n: number) => {
		semilla = n;
	};
	const act = (m: Monito, t0: number, t1: number, claves: Clave[], q?: string, tramos?: Tramo[]) => new Actor(claves, {t0, t1, semilla: semilla++, voz: q ? V[q] : undefined, m: m.m, tramos});
	const abreBoca = (q: string, t: number) => V[q].boca[Math.max(0, Math.round(t * 30))] ?? 0;
	/** el Inspector siempre mueve bigote y capa */
	const inspector = (q: Postura, c: THREE.Vector3, t: number, abre = 0) => {
		niebla.poner(q, c);
		niebla.vida(t, abreBoca('I', t), abre);
	};

	/** todos fuera de escena; cada una prende a los suyos */
	const limpiar = () => {
		for (const m of monitos) {
			m.g.visible = false;
			m.sombra.visible = true;
			m.suelo = 0;
		}
		ganso.g.visible = false;
		ganso.sombra.visible = true;
		for (const o of cosas) o.visible = false;
		memo.moverPompon(0, 0);
		memo.descubre(0);
		memo.pelo.visible = true;
		niebla.saluda(0);
		principe.sinDinero(0);
		princesa.peinado(0);
		jean.gorro(0);
		jean.codicia(0, 0);
		lupa.ve(0);
		lupa.g.scale.setScalar(1);
	};
	const u = new THREE.Vector3();
	/** dónde quedó en el mundo algo que lleva alguien */
	const donde = (o: THREE.Object3D): [number, number, number] => {
		o.updateWorldMatrix(true, false);
		o.getWorldPosition(u);
		return [u.x, u.y, u.z];
	};
	// los lugares se arman hasta que se necesitan y se comparten entre escenas
	const hechos: Record<string, Lugar> = {};
	const una = <L extends Lugar>(k: string, f: () => L) => (): L => (hechos[k] ??= f()) as L;
	const lugares = {
		recamara: una('recamara', () => new Recamara()),
		jardin: una('jardin', () => new Jardin()),
		salon: una('salon', () => new Salon()),
		fila: una('fila', () => new Fila()),
		pension: una('pension', () => new Pension()),
		muelle: una('muelle', () => new Muelle()),
		mapa: una('mapa', () => new Mapa()),
	};
	return {T, E, V, raiz, memo, niebla, princesa, principe, natalia, jean, polari, guardia, cocinera, ganso, lupa, vela, paraguas, X, act, cosa, sembrar, limpiar, donde, inspector, abreBoca, lugares, Pinturas};
}
export type Mesa = ReturnType<typeof crearMesa>;
