import {alumbra, type Camara, type Caja, Capa} from '../../cine/luz';
import {type X} from '../../cine/pincel';
import type {Luces} from '../caso4/kit';
import {bocas, type Ev, sacarEventos, type Tiempos} from './eventos';

/* Lo que comparten todas las tomas del hackeo: capas, tiempos y bocas. */

export class Kit {
	E: Ev;
	boca: ReturnType<typeof bocas>;
	A = new Capa();
	B = new Capa();
	C = new Capa();
	S = new Capa();
	constructor(public T: Tiempos) {
		this.E = sacarEventos(T);
		this.boca = bocas(T);
	}
	/** pinta a alguien en su capa, con su luz y su orilla. No lo pega todavía */
	actor(capa: Capa, cam: Camara, caja: Caja | null, pinta: (x: X) => void, l: Luces, d = 1) {
		capa.abre(cam, caja, pinta, d);
		capa.luz('multiply', 1, alumbra(l.noche, l.focos ?? []));
		for (const [dx, dy, color, fuerza, borroso] of l.borde ?? []) capa.orilla(dx, dy, color, fuerza, borroso ?? 1);
		return capa;
	}
}
export type {Luces};
