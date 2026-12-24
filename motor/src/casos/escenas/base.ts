import * as THREE from 'three';
import {type Monito, Pinturas, type Postura} from '../../banco/monito';
import {Ganso} from '../../carcel/elenco';
import {crearReparto} from '../comun';
import {Cocinera, Guardia, Jean, MemoCaso, Natalia, Niebla, Polari, Princesa, Principe} from '../elenco';
import type {Ev, Tiempos} from '../eventos';
import {Fila, Jardin, Mapa, Muelle, Pension, Recamara, Salon} from '../lugares';
import {llave, Lupa, papelHuella, Paraguas, panuelo, plumero, tarjeta, Vela} from '../utileria';

/* Lo que comparten todas las escenas: elenco, cosas en las manos, lugares y la forma de armar una actuación. */

export * from '../comun';

/** color de la luz de cada lugar, para que los monitos no se vean pegados encima */
export const NOCHE = new THREE.Color('#DAD3FA');
export const MUELLE = new THREE.Color('#D6DDFC');
export const VELAS = new THREE.Color('#FFF3E0');

export function crearMesa(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const {V, sembrar, act, abreBoca, donde, cosas, cosa, una} = crearReparto(T, ['I', 'M', 'P', 'N', 'W', 'J', 'K']);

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
