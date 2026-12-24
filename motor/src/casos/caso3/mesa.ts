import * as THREE from 'three';
import type {Monito, Postura} from '../../banco/monito';
import {crearReparto} from '../comun';
import {Niebla} from '../elenco';
import {Fila} from '../lugares';
import {Lupa, PU as TINTAS, tarjeta} from '../utileria';
import {Billete, billetito} from './billete';
import {Abuelito, Agente, Embozado, Heladero, Impresor, Juez, MemoDulce, Nino, Tendera} from './elenco';
import type {Ev, Tiempos} from './eventos';
import {Baldio, Cine, Ciudad, Depto, Juzgado, Oficina, Tienda, Ventana} from './lugares';
import {expediente, galletas, Helado, mazo, naipes, Tijeras} from './utileria';

/* Lo que comparten las escenas del caso 3: elenco, cosas en las manos, lugares y la forma de armar una actuación. */

export * from '../comun';
export {TINTAS};

export function crearMesa(T: Tiempos, E: Ev) {
	const raiz = new THREE.Group();
	const {V, sembrar, act, abreBoca, donde, cosas, cosa, una} = crearReparto(T, ['I', 'M', 'E', 'H', 'B']);

	const memo = new MemoDulce();
	const niebla = new Niebla();
	const tendera = new Tendera();
	const agente = new Agente();
	const impresor = new Impresor();
	const abuelito = new Abuelito();
	const ninos = [new Nino(0), new Nino(1), new Nino(2)];
	const juez = new Juez();
	const heladero = new Heladero();
	const embozado = new Embozado();
	const monitos: Monito[] = [memo, niebla, tendera, agente, impresor, abuelito, ...ninos, juez, heladero, embozado];
	/** la estrella del caso: el billete feo */
	const billete = new Billete();
	raiz.add(...monitos.map((m) => m.g), billete.g);

	const lupa = new Lupa(niebla.p, 0.2);
	const helado = new Helado(memo.p);
	const heladoH = new Helado(heladero.p);
	const tijeras = new Tijeras(niebla.p);
	/** billetito de mano: del tamaño justo para que se le vea la cara */
	const chico = (k: number, cara: 'feo' | 'memo' = 'feo') => {
		const g = new THREE.Group();
		const b = billetito(cara, undefined, cara === 'memo' ? 700 : 420);
		b.scale.setScalar(k);
		b.position.set(0, k * 0.16, 0.004);
		g.add(b);
		return g;
	};
	const X = {
		lupa: cosa(lupa.g, niebla.enD),
		tijeras: cosa(tijeras.g, niebla.enD),
		helado: cosa(helado.g, memo.enD),
		heladoH: cosa(heladoH.g, heladero.enI),
		mazo: cosa(mazo(juez.p, 1.05), juez.enD),
		exp: cosa(expediente(agente.p, 1.1), agente.enI),
		galletas: cosa(galletas(abuelito.p), abuelito.tronco),
		billeteA: cosa(chico(0.42), abuelito.enD),
		billeteE: cosa(chico(0.36), embozado.enD),
		billeteMemo: cosa(chico(0.8, 'memo'), heladero.enD),
		naipes0: cosa(naipes(ninos[0].p, 4, 0.92), ninos[0].enD),
		naipes1: cosa(naipes(ninos[1].p, 4, 0.92), ninos[1].enI),
		naipes2: cosa(naipes(ninos[2].p, 3, 0.86, true), ninos[2].enD),
		tA: cosa(tarjeta('A', 'El impresor'), impresor.tronco),
		tB: cosa(tarjeta('B', 'El abuelito'), abuelito.tronco),
		tC: cosa(tarjeta('C', 'Memo'), memo.tronco),
		tD: cosa(tarjeta('D', 'La tendera'), tendera.tronco),
	};
	for (const k of ['tA', 'tC', 'tD'] as const) X[k].position.set(0, 0.1, 30 * 0.004);
	X.tB.position.set(0, 0.0, 30 * 0.004);
	X.tB.scale.setScalar(0.9);

	/** el Inspector siempre mueve bigote y capa */
	const inspector = (q: Postura, c: THREE.Vector3, t: number, abre = 0) => {
		niebla.poner(q, c);
		niebla.vida(t, abreBoca('I', t), abre);
	};
	/** el billete actúa igual que los demás */
	const papel = {m: {brazo: 0.46, cintura: 0.4}};
	/** todos fuera de escena; cada una prende a los suyos */
	const limpiar = () => {
		for (const m of monitos) {
			m.g.visible = false;
			m.sombra.visible = true;
			m.suelo = 0;
		}
		for (const o of cosas) o.visible = false;
		memo.moverPompon(0, 0);
		memo.embarra(false);
		niebla.saluda(0);
		tendera.brinca(0, 0);
		agente.pon(0, 0);
		agente.barba(0);
		agente.baja(0);
		abuelito.aureola.visible = abuelito.lentesCine.visible = false;
		abuelito.vida(0);
		embozado.vida(0);
		embozado.signo.visible = true;
		for (const m of ninos) m.vida(0, 0);
		juez.gesto(0, 0, 0);
		lupa.ve(0);
		lupa.g.scale.setScalar(1);
		helado.quedan(3);
		heladoH.quedan(3);
		tijeras.abre(0);
		billete.limpia();
	};
	const lugares = {
		tienda: una('tienda', () => new Tienda()),
		ciudad: una('ciudad', () => new Ciudad()),
		ventana: una('ventana', () => new Ventana()),
		oficina: una('oficina', () => new Oficina()),
		baldio: una('baldio', () => new Baldio()),
		depto: una('depto', () => new Depto()),
		juzgado: una('juzgado', () => new Juzgado()),
		cine: una('cine', () => new Cine()),
		fila: una('fila', () => new Fila()),
	};
	return {T, E, V, raiz, memo, niebla, tendera, agente, impresor, abuelito, ninos, juez, heladero, embozado, billete, papel, lupa, helado, heladoH, tijeras, X, act, cosa, sembrar, limpiar, donde, inspector, abreBoca, lugares};
}
export type Mesa = ReturnType<typeof crearMesa>;
