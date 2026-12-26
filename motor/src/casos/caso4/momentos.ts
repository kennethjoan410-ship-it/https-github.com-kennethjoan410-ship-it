import {mueve} from '../../cine/actua';
import {azar, lerp} from '../../cine/pincel';
import {type Ev, sacarEventos, VUELVE} from './eventos';

/* Segundo exacto de cada cosa que se ve en el Caso 4. Lo usan la música y los efectos, con los mismos números que las tomas. */
export {sacarEventos};

/** la comida que llueve sobre Pickles: dónde cae, qué es, su tamaño y cuándo sale (0 a 1) */
type Cosa = {x: number; y: number; i: number; g: number; s: number; t: number};
export const LLUVIA: Cosa[] = (() => {
	const r = azar(77);
	const v: Cosa[] = [];
	const filas: [number, number, number, number][] = [[1500, 210, 860, 5], [1580, 90, 900, 7], [1665, 60, 960, 7], [1755, 30, 980, 8], [1850, 40, 1040, 8]];
	filas.forEach(([y, x0, x1, n], f) => {
		for (let k = 0; k < n; k++) {
			const px = lerp(x0, x1, (k + 0.5 + (r() - 0.5) * 0.4) / n);
			// el centro queda libre arriba, para que se vea la tarima
			if (f === 0 && px > 330 && px < 760) continue;
			v.push({x: px, y: y + (r() - 0.5) * 30, i: Math.floor(r() * 6), g: (r() - 0.5) * 1.1, s: 6.4 + r() * 1.6, t: r()});
		}
	});
	return v;
})();

/** una tecla por letra; los espacios no suenan */
const teclas = (texto: string, a: number, dura: number) => [...texto].map((l, i) => [l, a + (i / texto.length) * dura] as const).filter(([l]) => l !== ' ').map(([, t]) => t);
/** segundos en que algo que avanza pasa por 1/4 y 3/4 de cada vuelta (ahí el pie toca el piso) */
const pisa = (fase: (t: number) => number, t0: number, t1: number) => {
	const r: number[] = [];
	let antes = fase(t0);
	for (let t = t0; t < t1; t += 0.002) {
		const f = fase(t);
		if (Math.floor(f * 2 + 0.5) !== Math.floor(antes * 2 + 0.5)) r.push(t);
		antes = f;
	}
	return r;
};

export function momentos(E: Ev) {
	const llega = E.huele - 0.02;
	const sale = E.perrito - 0.4;
	const voltea = E.nunca + 0.36;
	const cae = E.solo + 0.14;
	const apaga = E.robaron2 - 0.05;
	const paseo = (t: number) => ((mueve(t, [[sale - 0.08, -360], [E.perrito + 0.16, -60], [llega, 226]]) + 360) / 586) * 2.3;
	const ladron = (t: number) => -mueve(t, [[E.c15 - 0.05, 1290], [E.nunca - 0.02, 800], [voltea, 792]]) / 190;
	const saltitos: number[] = [];
	for (let k = Math.ceil((E.c11 * 7.4) / Math.PI); (k * Math.PI) / 7.4 < E.c12; k++) saltitos.push((k * Math.PI) / 7.4);
	const pasosI: number[] = [];
	for (let k = 1; E.c2 + k / 2.04 < E.falta - 0.06; k++) pasosI.push(E.c2 + k / 2.04);
	return {
		// 2 la calle: teclas, pisadas y linterna
		tLondres: teclas('LONDRES, 1966', E.c2 + 0.02, 1.05), pasosI, prende: E.anio - 0.03,
		// el cartel: la luz lo encuentra, se asoma un guante, y se lleva la copa
		halla: E.falta + 0.34, asoma: [E.mundial + 0.12, E.mundial + 0.54], brillaCopa: E.laCopa, guante: E.desaparece - 0.24, arranca: E.desaparece, salta: E.desaparece + 0.32,
		// 3 la sombra levanta la copa… y la esconde
		levanta: [E.porque - 0.18, E.porque + 0.2], voltea1: E.c4 - 0.42, esconde1: [E.c4 - 0.36, E.c4 - 0.17],
		// 4 el título
		tCaso: teclas('CASO 4: LA COPA DEL MUNDO', E.c4 + 0.02, 0.75), sube4: E.fue + 0.2, baja4: E.c5 - 0.2,
		// 5 la lupa pasea y el señor se ofende
		lupa: [E.c5 + 0.2, E.estampillas - 0.1, E.tres - 0.12, E.millones + 0.35, E.noToco - 0.02, E.una - 0.1], letras3: E.tres - 0.03, deLibras: E.millones + 0.22, yoQue: E.una + 0.1,
		// 6 la excusa: se le cae la almohada
		nota6: E.fallo + 0.32, encoge: E.solo - 0.12, almohada: cae, paf: cae + 0.36,
		// 7 la carta
		sobre: [E.llega - 0.5, E.llega - 0.1], abreSobre: [E.carta - 0.22, E.carta], saleCarta: [E.carta + 0.02, E.piden + 0.02],
		tCarta: [teclas('¿Quieren la copa?', E.piden - 0.22, 0.42), teclas('Me pagan:', E.piden + 0.12, 0.2), teclas('libras', E.libras - 0.02, 0.24), teclas('P. D. No acepto', E.devolver - 0.42, 0.34), teclas('estampillas.', E.devolver - 0.06, 0.3)].flat(),
		tQuince: teclas('15,000', E.quince - 0.04, 0.52), oiga: E.devolver + 0.14,
		// 8 lo atrapan: maletín vacío y palomilla
		atrapan: E.c8 + 0.04, nota8: E.pero - 0.5, palomilla: E.no - 0.08,
		// 9 las cuatro fotos
		fotos: [E.c9 + 0.04, E.c9 + 0.2, E.c9 + 0.36, E.quien + 0.02], comenta: E.c9 + 0.12,
		// 10 siete días y el paseo
		dias: Array.from({length: 7}, (_, i) => E.c10 + 0.05 + 0.155 * i), vuelaCal: sale - 0.1, patas: pisa(paseo, sale, llega), snif: [llega + 0.1, E.paquete - 0.02], hallazgo: E.paquete,
		// 11 la levanta
		alza: E.copa2 - 0.24, saltitos,
		// 12 la foto de sospechoso
		entraPerro: E.c12 + 0.3, ladea: E.duenoP - 0.35, foto: E.duenoP,
		// 13 se le cae la pizarra
		yo13: E.c13 + 0.05, pizarra: E.c13 + 0.56, abre13: E.siYo - 0.1,
		// 14 medalla, lluvia de comida y un «perro» sospechoso
		medalla1: E.medalla, comidas: LLUVIA.map((o) => ({t: E.gratis - 0.88 + o.t * 1.25 + Math.sqrt((2 * (o.y + 300)) / 7600), que: o.i, x: (o.x - 540) / 540})).sort((a, b) => a.t - b.t), unAnio: E.anio2 - 0.3, disfraz: E.anio2 - 0.42, guau: E.anio2 + 0.08,
		// 15 el ladrón de puntitas, y el sello
		puntitas: pisa(ladron, E.c15, E.nunca - 0.02), tieso: E.nunca, parpadea: E.nunca + 0.18, voltea, huye: voltea - 0.06, buscan: voltea + 0.3, sello: E.abierto - 0.02, sube15: E.abierto + 0.08,
		// 16 Río
		tRio: teclas('RÍO DE JANEIRO, 1983', E.c16 + 0.02, 0.8), apaga, prende16: apaga + 0.4, seFija: E.otra - 0.06, grita: E.vez,
		// 17 Memo jura, y su sombra toma
		jura: E.yo - 0.12, sorbito: [E.yo + 0.16, E.yo + 0.4],
		// 18 la taza
		ceja18: E.c18 + 0.42, saca: E.c18b - 0.04, ting: E.taza, ting2: E.oro,
		// 19 el sorbo y el brindis
		sorbo: [E.c19 + 0.34, E.es - 0.1], baja19: E.es - 0.2, brinda: E.cafe - 0.14, brillo19: E.cafe - 0.04,
		// 20 el botón
		tapaTaza: E.c20 + 0.04, ojos20: [E.c20 + 0.3, E.c20 + 0.62], boton: E.suscri - 0.1, colgado: E.suscri + 0.02, aprieta: E.suscri + 0.4,
		// 21 tu foto, y la luz que vuelve a empezar
		tuFoto: E.quedas - 0.3, sellan: E.sospechoso + 0.02, llena: E.fin - VUELVE - 0.36, vuelve: E.fin - VUELVE,
	};
}
