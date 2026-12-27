import {resorte} from '../cine/actua';
import {clamp, type X} from '../cine/pincel';
import {Plato} from '../plato/plato';
import {placa} from '../plato/suelo';
import {aPantalla, mas, type V3, vista} from '../plato/vista';
import {actor, ejes, LuzW} from './actor';
import {anuncios, limpio, paquetes, polvo, vidrio} from './mundo';
import {aviso, BOC, cuelga, LUZ_NOCHE, manosDe, NOCHE, PISO} from './orilla';
import type {PoseW} from './wilfi';

/* La portada: Wilfi colgado, con la palma en el vidrio y la ciudad prendida abajo. */

let P: Plato;
export async function prepara(dir: string, muestras = 4) {
	P = new Plato(1080, 1920, muestras);
	await P.carga(dir);
	P.pintaPiso(placa());
}
/** letras grandes con borde, que llenan el ancho que se pida */
function titulo(x: X, s: string, px: number, py: number, ancho: number, giro: number, arriba: string, abajo: string) {
	limpio(x);
	x.translate(px, py);
	x.rotate(giro);
	x.font = "400 100px 'League Gothic'";
	const tam = (100 * ancho) / x.measureText(s).width;
	x.font = `400 ${tam}px 'League Gothic'`;
	x.textAlign = 'center';
	x.textBaseline = 'alphabetic';
	x.lineJoin = 'round';
	x.shadowColor = 'rgba(3,0,22,.85)';
	x.shadowBlur = 60;
	x.shadowOffsetY = 18;
	x.strokeStyle = '#130a38';
	x.lineWidth = tam * 0.16;
	x.strokeText(s, 0, 0);
	x.shadowColor = 'transparent';
	const g = x.createLinearGradient(0, -tam * 0.78, 0, 0);
	g.addColorStop(0, arriba);
	g.addColorStop(1, abajo);
	x.fillStyle = g;
	x.fillText(s, 0, 0);
	limpio(x);
	return tam;
}
export function pinta(x: X, t: number, _d: unknown) {
	const T0 = 6.2;
	const ojo = {de: [0.09, -0.99, 59.8] as V3, a: [0.075, 0.6, 59.25] as V3, fov: 74, giro: 0.05};
	const v = vista(ojo, 1080, 1920);
	const q: PoseW = {
		...cuelga, manoD: [35, -106], formaD: 'palma', frenteD: true, kManos: 1.42, giroD: 0.1, codoD: [47, -78], labios: 'grito', abre: 1, ojos: 1.34, pupila: 0.46, ceja: [3.4, -1],
		kCabeza: 1.12, cabeza: -0.1, antena: '#ff5a6a', senal: 1, pieI: [-15, -4, 0.7], pieD: [15, -10, -0.8], pelo: [0, -5], cordon: [-3, 0], sudor: 1,
	};
	const p: V3 = [PISO[0], PISO[1], PISO[2]];
	const ej = ejes(v, p, 0.55);
	const w = actor('w1', v, q, p, ej, {...LUZ_NOCHE, arriba: '#bfe4ff', kArriba: 0.34, abajo: '#7a3af0', kAbajo: 0.34} as LuzW, {hondo: 0.03});
	P.pinta({
		ojo, t: T0, grupos: ['ciudad', 'borde'], niebla: NOCHE, reflejo: [0, -1, 59.6], cartas: [w, manosDe(v, p, ej, 1, true)], bocina: BOC({fase: T0 * 4, anillo: 0.4}),
		enciende: {c: [0, 30], r: 340, ancho: 60, minimo: 0.2, frente: 0}, foco: [1.1, 0.26], expone: 1.16, brillo: 1.05, tono: [1.12, 1.08, 0.004, 0.36],
		lucecitas: [...paquetes(T0, v, (P.datos as any).pistas, 130, 1.3), ...polvo(T0, v, 80, 3, 0.007, 0.8)], carteles: [...anuncios(T0), aviso()],
	});
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.drawImage(P.c, 0, 0);
	const [hx, hy] = aPantalla(v, mas(mas(p, ej.u, 0.37), ej.v, 1.2));
	vidrio(x, T0, {fuerza: 1, vaho: [hx - 330, hy + 330, 0.5 * clamp(resorte(1, 3, 12))]});
	if (t < 1) {
		titulo(x, '¡NO DESLICES!', 540, 1468, 960, -0.035, '#fff3a6', '#ffb01f');
		titulo(x, 'ME CAIGO…', 560, 1650, 470, -0.035, '#ffffff', '#bfe8ff');
	}
}
