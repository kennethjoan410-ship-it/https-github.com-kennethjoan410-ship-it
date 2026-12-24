import * as THREE from 'three';
import {Actor, type Clave, type Tramo, type Voz} from '../banco/actuar';
import type {Lugar} from '../banco/escenarios';
import {clamp, easeOutBack} from '../util';
import type {Reaccion, Tiempos} from './eventos';

/* Lo que comparten todos los casos: formas de la mano, rebotes, voces, actuación y el cambio de escenas. */

export type Cam = THREE.PerspectiveCamera;
export type Escena = {lugar: Lugar; /** cosas propias de la escena (un lugar se usa varias veces) */ extra?: THREE.Group; poner: (t: number, c: THREE.Vector3, cam: Cam) => void};

export const G = 'junta' as const;
export const A = 'abierta' as const;
export const PU = 'puno' as const;
export const SE = 'senala' as const;
export const SO = 'sostiene' as const;
export const RE = 'relajada' as const;
export const OK = 'pulgar' as const;
export const PAZ = 'paz' as const;

/** vibra y se apaga después de un golpe */
export const vibra = (t: number, e: number, k = 7, w = 26) => (t < e ? 0 : Math.exp(-(t - e) * k) * Math.sin((t - e) * w));
/** entra rebotando en d segundos */
export const entra = (t: number, e: number, d = 0.24, s = 1.7) => (t <= e ? 0 : easeOutBack(clamp((t - e) / d), s));
/** brinco entre dos tiempos: 0 a 1 a 0 */
export const brinco = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));

/** voces, semillas y actores: lo mismo para cualquier elenco */
export function crearReparto(T: Tiempos, quienes: string[]) {
	const reac = Object.values((T.reacciones ?? {}) as Record<string, Reaccion>);
	const voz = (q: string): Voz => ({boca: (T[`boca${q}`] as number[]) ?? [], lineas: [...T.lineas.filter((l) => l.q === q), ...reac.filter((l) => l.q === q)]});
	const V: Record<string, Voz> = Object.fromEntries(quienes.map((q) => [q, voz(q)]));
	let semilla = 3;
	/** cada escena arranca con su propia semilla: así sale igual aunque se arme en otro orden */
	const sembrar = (n: number) => {
		semilla = n;
	};
	const act = (m: {m: {brazo: number; cintura: number}}, t0: number, t1: number, claves: Clave[], q?: string, tramos?: Tramo[]) => new Actor(claves, {t0, t1, semilla: semilla++, voz: q ? V[q] : undefined, m: m.m, tramos});
	const abreBoca = (q: string, t: number) => V[q].boca[Math.max(0, Math.round(t * 30))] ?? 0;
	const u = new THREE.Vector3();
	/** dónde quedó en el mundo algo que lleva alguien */
	const donde = (o: THREE.Object3D): [number, number, number] => {
		o.updateWorldMatrix(true, false);
		o.getWorldPosition(u);
		return [u.x, u.y, u.z];
	};
	// lo que se prende y se apaga según la escena
	const cosas: THREE.Object3D[] = [];
	const cosa = <O extends THREE.Object3D>(o: O, padre?: THREE.Object3D): O => {
		padre?.add(o);
		o.visible = false;
		cosas.push(o);
		return o;
	};
	// los lugares se arman hasta que se necesitan y se comparten entre escenas
	const hechos: Record<string, Lugar> = {};
	const una = <L extends Lugar>(k: string, f: () => L) => (): L => (hechos[k] ??= f()) as L;
	return {V, sembrar, act, abreBoca, donde, cosas, cosa, una};
}

/** cuánto antes del final ya se ve otra vez el principio */
export const VUELVE = 0.3;
/** junta las escenas en orden y prende solo la que toca; cada una se arma hasta que se necesita */
export function montarObra(mesa: {raiz: THREE.Group; limpiar: () => void; sembrar: (n: number) => void}, fabrica: [number, () => Escena][], fin: number) {
	const raiz = new THREE.Group();
	raiz.add(mesa.raiz);
	const hechas: (Escena | undefined)[] = fabrica.map(() => undefined);
	const dame = (i: number): Escena => {
		let e = hechas[i];
		if (!e) {
			mesa.sembrar(10 + i * 40);
			e = fabrica[i][1]();
			hechas[i] = e;
			raiz.add(e.lugar.raiz);
			if (e.extra) raiz.add(e.extra);
		}
		return e;
	};
	function actualizar(t0: number, cam: Cam): THREE.Fog | THREE.FogExp2 | null {
		const t = t0 > fin - VUELVE ? t0 - fin : t0;
		mesa.limpiar();
		let i = 0;
		fabrica.forEach(([desde], k) => {
			if (t >= desde) i = k;
		});
		const cual = dame(i);
		for (const e of hechas) {
			if (!e) continue;
			e.lugar.raiz.visible = e.lugar === cual.lugar;
			if (e.extra) e.extra.visible = e === cual;
		}
		cual.poner(t, cam.position, cam);
		return cual.lugar.niebla;
	}
	return {raiz, actualizar};
}
