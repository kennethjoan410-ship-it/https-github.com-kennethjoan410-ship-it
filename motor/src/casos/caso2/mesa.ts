import * as THREE from 'three';
import type {Monito, Postura} from '../../banco/monito';
import {crearReparto} from '../comun';
import {Niebla} from '../elenco';
import {Fila} from '../lugares';
import {Lupa, panuelo, plumero, PU as TINTAS, tarjeta} from '../utileria';
import {Anticuario, GuardiaMuseo, Limpiadora, MemoArte, Peruggia, Picasso, Pintor, Plomero, Policia} from './elenco';
import type {Ev, Tiempos} from './eventos';
import {Gioconda, marcoDorado} from './gioconda';
import {Buhardilla, EstudioFoto, Galeria, Hotel, Italia, Paris, Servicio, Taller} from './lugares';
import {Burbuja, cajaHerramienta, destapador, lapiz, libreta, paleta, perilla, pincel, pinzas} from './utileria';

/* Lo que comparten las escenas del caso 2: elenco, cosas en las manos, lugares y la forma de armar una actuación. */

export * from '../comun';
export {TINTAS};

export function crearMesa(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const {V, sembrar, act, abreBoca, donde, cosas, cosa, una} = crearReparto(T, ['I', 'M', 'A', 'O', 'F', 'Z', 'V']);

	const memo = new MemoArte();
	const niebla = new Niebla();
	const pintor = new Pintor();
	const guardia = new GuardiaMuseo();
	const plomero = new Plomero();
	const picasso = new Picasso();
	const peruggia = new Peruggia();
	const anticuario = new Anticuario();
	const frances = new Policia(false);
	const italiano = new Policia(true);
	const limpiadora = new Limpiadora();
	const monitos: Monito[] = [memo, niebla, pintor, guardia, plomero, picasso, peruggia, anticuario, frances, italiano, limpiadora];
	/** ella: el cuadro vivo */
	const lisa = new Gioconda();
	raiz.add(...monitos.map((m) => m.g), lisa.g);

	const lupa = new Lupa(niebla.p, 0.2);
	const burbuja = new Burbuja(guardia.p);
	guardia.cabeza.add(burbuja.g);
	const X = {
		lupa: cosa(lupa.g, niebla.enD),
		paleta: cosa(paleta(pintor.p, 1.15), pintor.enI),
		pincel: cosa(pincel(pintor.p), pintor.enD),
		paletaZ: cosa(paleta(picasso.p, 1.15), picasso.enI),
		pincelZ: cosa(pincel(picasso.p, '#4F9DF0', 1.1), picasso.enD),
		destapador: cosa(destapador(plomero.p, 0.92), plomero.enD),
		pinzas: cosa(pinzas(plomero.p, 1.25), plomero.enI),
		caja: cosa(cajaHerramienta(plomero.p), raiz),
		perilla: cosa(perilla(peruggia.p, 1), peruggia.enD),
		plumero: cosa(plumero(limpiadora.p), limpiadora.enD),
		panuelo: cosa(panuelo(niebla.p), niebla.enI),
		libreta: cosa(libreta(frances.p, 1.1), frances.enI),
		lapiz: cosa(lapiz(frances.p, 1.1), frances.enD),
		/** el marco vacío que Memo trae de collar */
		collar: cosa(marcoDorado(memo.p), memo.tronco),
		tA: cosa(tarjeta('A', 'El guardia'), guardia.tronco),
		tB: cosa(tarjeta('B', 'El plomero'), plomero.tronco),
		tC: cosa(tarjeta('C', 'Memo'), memo.tronco),
		tD: cosa(tarjeta('D', 'El de la bata'), peruggia.tronco),
	};
	for (const k of ['tA', 'tB', 'tC', 'tD'] as const) X[k].position.set(0, 0.1, 30 * 0.004);
	X.collar.scale.setScalar(0.74);
	X.collar.position.set(0, 0.14, 15.4 * 0.004);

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
		for (const o of cosas) o.visible = false;
		memo.moverPompon(0, 0);
		memo.posa(false);
		memo.chueca(0);
		memo.esconde(0);
		niebla.saluda(0);
		pintor.vuela(0);
		pintor.habla(0);
		guardia.habla(0);
		guardia.vuela(0);
		plomero.habla(0);
		peruggia.habla(0);
		peruggia.carga(false);
		peruggia.muestra(0);
		peruggia.misterio.visible = false;
		peruggia.misterio.position.set(0, 0, 20 * 0.004);
		peruggia.misterio.rotation.z = 0;
		anticuario.susto(0);
		burbuja.poner(0, 0, 0);
		lupa.ve(0);
		lupa.g.scale.setScalar(1);
		lisa.limpia();
		lisa.g.scale.setScalar(1);
	};
	const lugares = {
		galeria: una('galeria', () => new Galeria()),
		foto: una('foto', () => new EstudioFoto()),
		paris: una('paris', () => new Paris()),
		servicio: una('servicio', () => new Servicio()),
		taller: una('taller', () => new Taller()),
		italia: una('italia', () => new Italia()),
		hotel: una('hotel', () => new Hotel()),
		buhardilla: una('buhardilla', () => new Buhardilla()),
		fila: una('fila', () => new Fila()),
	};
	return {T, E, V, raiz, memo, niebla, pintor, guardia, plomero, picasso, peruggia, anticuario, frances, italiano, limpiadora, lisa, lupa, burbuja, X, act, cosa, sembrar, limpiar, donde, inspector, abreBoca, lugares};
}
export type Mesa = ReturnType<typeof crearMesa>;
