import {Calle} from '../../cine/calle';
import {alumbra, type Camara, type Caja, Capa, type Foco} from '../../cine/luz';
import {type X} from '../../cine/pincel';
import {bocas, type Ev, sacarEventos, type Tiempos} from './eventos';

/* Lo que comparten todas las tomas: capas, tiempos, bocas y las luces de siempre. */

export type Borde = [dx: number, dy: number, color: string, fuerza: number, borroso?: number];
export type Luces = {noche: string; focos?: Foco[]; borde?: Borde[]};

export class Kit {
	E: Ev;
	boca: ReturnType<typeof bocas>;
	A = new Capa();
	B = new Capa();
	C = new Capa();
	D = new Capa();
	S = new Capa();
	private _calle: Calle | null = null;
	constructor(public T: Tiempos) {
		this.E = sacarEventos(T);
		this.boca = bocas(T);
	}
	get calle() {
		return (this._calle ??= new Calle());
	}
	/** pinta a alguien en su capa, con su luz y su orilla. No lo pega todavía */
	actor(capa: Capa, cam: Camara, caja: Caja | null, pinta: (x: X) => void, l: Luces, d = 1) {
		capa.abre(cam, caja, pinta, d);
		capa.luz('multiply', 1, alumbra(l.noche, l.focos ?? []));
		for (const [dx, dy, color, fuerza, borroso] of l.borde ?? []) capa.orilla(dx, dy, color, fuerza, borroso ?? 1);
		return capa;
	}
}
/** luz de día que entra por la ventana: casi todo claro, con orilla dorada */
export const DIA: Luces = {noche: '#d9b7a8', focos: [], borde: [[-5, -3, '#fff2c4', 0.85, 1.2], [4, -1, '#ffd49a', 0.35, 1]]};
/** noche con linterna o lámpara cálida cerca */
export const NOCHE: Luces = {noche: '#7d86b4', borde: [[4, -2, '#ffe9b8', 0.7, 1], [-4, -1, '#8fc0e6', 0.5, 1]]};
