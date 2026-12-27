import {golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {bicho} from '../../cine/bicho';
import {bloques, grande, nota, subtitulos, type Palabra} from '../../cine/letras';
import {Camara, H, W} from '../../cine/luz';
import {clamp, lerp, type X} from '../../cine/pincel';
import {granito, letrero, sombraDeTitulo} from './cartel';
import {interrogatorio} from './escena';

/* Prueba de voces de Doña Tinta: la misma escena, actuada con cada voz. */

export type Muestra = {letrero: string; dura: number; palabras: {texto: string; inicio: number; fin: number}[]; boca: number[]};
const DICE = '¡Yo no me descompuse… ¡Me HACKEARON! ¡Para robarse casi mil millones de dólares! Todo empezó con un correo: «Busco trabajo, aquí está mi currículum». Alguien lo abrió… ¡y adentro venía el VIRUS!'.split(' ');
const FUERTES = new Set(['mil', 'millones', 'correo:', 'currículum».', 'VIRUS!']);

type Clave<T> = [number, T];
/** la mirada brinca de un lado a otro, como en la vida real */
function mirada(t: number, ks: Clave<[number, number]>[]): [number, number] {
	let [a, b] = ks[0][1];
	for (let i = 1; i < ks.length; i++) {
		const k = paso(t, ks[i][0], ks[i][0] + 0.09);
		a = lerp(a, ks[i][1][0], k);
		b = lerp(b, ks[i][1][1], k);
	}
	return [a, b];
}
const brinco = (t: number, t0: number, alto: number, dura = 0.3) => {
	const u = (t - t0) / dura;
	return u <= 0 || u >= 1 ? 0 : alto * 4 * u * (1 - u);
};
/** el papel sale a tirones, como en una impresora de verdad: 0 a 1 */
export const tirones = (t: number, a: number, n = 3, cada = 0.17) => {
	let v = 0;
	for (let i = 0; i < n; i++) v += paso(t, a + i * cada, a + i * cada + 0.11) / n;
	return v;
};
/** los segundos que importan, sacados de la voz */
export function momentos(m: Muestra) {
	const w = (i: number) => m.palabras[i].inicio;
	return {
		descompuse: w(3), me: w(4), hack: w(5), para: w(6), robarse: w(7), mil: w(9), millones: w(10), todo: w(13), correo: w(17), busco: w(18), aqui: w(20), cv: w(23),
		alguien: w(24), abrio: w(26), adentro: w(28), virus: w(31), hoja1: w(5) + 0.3, arranca: w(13) - 0.22, hoja2: w(18) - 0.25,
	};
}

export function pintaMuestra(x: X, t: number, m: Muestra) {
	const e = momentos(m);
	const f = t * 30;
	const b = (i: number) => m.boca[clamp(Math.round(i), 0, m.boca.length - 1)] ?? 0;
	const voz = t < m.dura ? clamp(0.14 * b(f - 2) + 0.22 * b(f - 1) + 0.28 * b(f) + 0.22 * b(f + 1) + 0.14 * b(f + 2)) : 0;
	const [sx, sy, sg] = sacude(t, [[e.hack, 10], [e.mil, 5], [e.virus, 13]]);
	const [cx, cy, cz] = mueve<number[]>(t, [
		[0, [672, 1120, 1.6]], [e.hack - 0.04, [672, 1110, 1.74]], [e.hack + 0.14, [540, 960, 1.02]], [e.mil - 0.12, [545, 965, 1.05]], [e.mil + 0.22, [640, 1150, 1.27]], [e.todo - 0.1, [644, 1160, 1.31]],
		[e.todo + 0.35, [470, 1080, 1.19]], [e.busco - 0.1, [476, 1080, 1.22]], [e.busco + 0.35, [640, 1150, 1.28]], [e.alguien - 0.1, [644, 1160, 1.32]], [e.abrio + 0.2, [660, 1250, 1.42]],
		[e.virus - 0.06, [664, 1290, 1.52]], [e.virus + 0.14, [556, 1000, 1.05]], [m.dura + 0.5, [560, 1000, 1.09]],
	]);
	const papel = t < e.arranca ? 21.5 * tirones(t, e.hoja1) : t < e.virus - 0.03 ? 21.5 * tirones(t, e.hoja2) : 0;
	const abierto = resorte(t - e.abrio - 0.1, 1.5, 7);
	const asoma = paso(t, e.adentro - 0.15, e.adentro + 0.12);
	const salio = t >= e.virus - 0.03;
	const u = t - e.virus + 0.03;
	const crece = resorte(u, 1.7, 6.5);
	const cae = clamp((t - e.arranca) / 1.05);
	const niega = clamp((t - e.robarse) * 6) * clamp((e.todo - 0.3 - t) * 6);
	interrogatorio(x, t, {
		cam: new Camara(cx + sx, cy + sy, cz, sg),
		salta: brinco(t, e.hack, 5) + brinco(t, e.virus, 9, 0.34) + brinco(t, e.mil, 3, 0.24),
		foco: pose<number[]>(t, [[0, [690, 1100]], [e.virus - 0.02, [684, 1290]]], 1.5, 6).map((v, i) => v + 9 * tiembla(t, 1.3, 5 + i)) as [number, number],
		tinta: {
			abre: Math.max(voz, 0.55 * golpe(t, e.virus + 0.45, 0.5)),
			ojos: Math.min(parpado(t, 3), 1) * pose(t, [[0, 1], [e.hack, 1.2], [e.robarse, 1], [e.mil, 1.16], [e.todo, 0.92], [e.busco, 1.05], [e.alguien, 0.86], [e.virus, 1.28]], 2.4, 9),
			ceja: pose<number[]>(t, [[0, [1.6, 1]], [e.me, [3, 0.9]], [e.robarse, [2.4, 0.5]], [e.mil, [3.3, -0.3]], [e.todo, [1.2, 0.2]], [e.busco, [3, 0.3]], [e.alguien, [1, 1]], [e.virus, [3.3, -1]]]) as [number, number],
			mira: mirada(t, [[0, [0, 0]], [e.descompuse, [-0.55, 0.05]], [e.hack - 0.05, [0, 0]], [e.robarse, [0.8, -0.15]], [e.mil + 0.2, [0, 0.05]], [e.todo - 0.05, [-0.6, 0]], [e.busco, [0, 0.1]], [e.cv, [-0.5, 0.05]], [e.alguien, [0.25, 0]], [e.abrio + 0.12, [-0.05, 0.9]], [e.virus + 0.32, [0, 0]]]),
			cabeza: pose(t, [[0, 0.03], [e.descompuse, -0.045], [e.me, 0.03], [e.hack, -0.07], [e.robarse, 0.075], [e.mil, -0.05], [e.todo, -0.075], [e.correo, -0.05], [e.busco, 0.05], [e.cv, -0.05], [e.alguien, 0.05], [e.abrio, -0.02], [e.virus, 0.04]], 1.7, 6) + 0.022 * voz * Math.sin(t * 9),
			cuerpo: pose(t, [[0, 0], [e.hack, -0.03], [e.robarse, 0.03], [e.mil, -0.02], [e.todo, -0.05], [e.busco, 0.02], [e.alguien, 0], [e.virus, 0.035]], 1.5, 5),
			manoI: pose<number[]>(t, [[0, [-45, -62]], [e.me, [-38, -98]], [e.hack, [-60, -112]], [e.robarse, [-50, -66]], [e.mil, [-60, -116]], [e.todo, [-40, -84]], [e.busco, [-54, -80]], [e.aqui, [-44, -94]], [e.alguien, [-47, -60]], [e.virus, [-60, -118]]], 1.6, 5).map((v, i) => v + 1.6 * tiembla(t, 2.2, 20 + i)) as [number, number],
			giroI: pose(t, [[0, 0.35], [e.me, 0.25], [e.hack, -2], [e.robarse, -2.7], [e.mil, -2], [e.todo, 0.15], [e.busco, -2.3], [e.aqui, -0.3], [e.alguien, 0.35], [e.virus, -2]], 1.6, 6),
			manoD: pose<number[]>(t, [[0, [47, -72]], [e.descompuse, [50, -94]], [e.hack, [58, -114]], [e.robarse, [57, -84]], [e.mil, [58, -118]], [e.todo, [46, -64]], [e.busco, [54, -90]], [e.cv, [48, -70]], [e.alguien, [52, -88]], [e.abrio, [46, -60]], [e.virus, [60, -116]]], 1.6, 5).map((v, i) => v + 1.6 * tiembla(t, 2.2, 30 + i)) as [number, number],
			giroD: pose(t, [[0, -0.75], [e.descompuse, -1.1], [e.hack, -1.05], [e.robarse, -0.3], [e.mil, -1.1], [e.todo, 0.4], [e.busco, -0.9], [e.cv, -0.6], [e.alguien, -1.2], [e.abrio, 1.9], [e.virus, -1.1]], 1.6, 6),
			papel,
			dice: t < e.arranca ? ['35 ÓRDENES DE PAGO', '*$951,000,000'] : ['DE: UN DESCONOCIDO', '*BUSCO TRABAJO'],
			pantalla: t < e.hack ? 'ERROR' : t < e.arranca ? '¡ME HACKEARON!' : t < e.hoja2 ? 'PISTA 1' : t < e.abrio ? 'CORREO NUEVO' : t < e.virus ? '¡OJO!' : '¡VIRUS!',
			prende: (t * 1.4) % 1 < 0.55 ? 1 : 0.35,
			mece: 1.6 * tiembla(t, 2.6, 9) + 1.4 * Math.sin(t * 15) * (golpe(t, e.hack, 0.3) + golpe(t, e.virus, 0.35)),
			cajon: 18 * abierto,
			enCajon: salio ? undefined : (c) => {
				c.translate(2, lerp(26, 3.4, asoma));
				bicho(c, {mira: [lerp(-0.8, 0.8, paso(t, e.adentro + 0.2, e.adentro + 0.34)), -0.2], mece: 0.8 * Math.sin(t * 9), agarra: -4.2});
			},
		},
		virus: salio ? {
			x: lerp(686, 664, crece), y: lerp(1580, 1712, crece) - brinco(u, 0, 190, 0.3) - brinco(u, 0.34, 46, 0.22) - brinco(u, 0.6, 34, 0.2) - brinco(u, 0.84, 26, 0.2), s: lerp(6.7, 13, crece),
			mira: [0.05, -0.1], abre: 0.62 + 0.34 * Math.sin(t * 24), mece: 0.9 * Math.sin(t * 9) + 1.4 * golpe(t, e.virus, 0.3), brinca: 0.8 * Math.sin(t * 24) * golpe(t, e.virus + 0.25, 0.3), giro: 0.07 * Math.sin(t * 6),
		} : undefined,
		memo: {
			mira: mirada(t, [[0, [-0.7, 0.1]], [e.robarse + 0.12, [0, 0]], [e.todo - 0.2, [-0.75, 0.05]], [e.alguien, [-0.2, -0.3]], [e.virus, [-0.75, 0.6]]]),
			cabeza: 0.05 + 0.085 * Math.sin(t * 15) * niega + 0.02 * tiembla(t, 2, 4),
			ojos: Math.min(1, parpado(t, 5)) * (1.06 + 0.16 * paso(t, e.virus, e.virus + 0.1)),
			boca: t > e.virus ? 'o' : 'dientes',
			encoge: 3.2 + 2.4 * paso(t, e.virus, e.virus + 0.12) + 0.3 * tiembla(t, 8, 6),
			manoI: [-27 - 2 * niega * Math.sin(t * 15), -122 + 1.2 * tiembla(t, 6, 7)],
			manoD: [25 + 2 * niega * Math.sin(t * 15), -124 + 1.2 * tiembla(t, 6, 8)],
		},
		memoX: 26 * paso(t, e.virus, e.virus + 0.15),
		niebla: {
			ceja: pose(t, [[0, 0.4], [e.hack, 1], [e.todo, 0.7], [e.virus, 1.1]]),
			tronco: 0.04 + 0.012 * Math.sin(t * 1.6) + 0.05 * paso(t, e.todo, e.todo + 0.4) * (1 - paso(t, e.virus, e.virus + 0.12)),
			cabeza: 0.02 + 0.03 * tiembla(t, 1.4, 2),
			linterna: [27 + 0.8 * tiembla(t, 1.6, 11), -122 + 0.8 * tiembla(t, 1.6, 12)],
			apunta: -0.09 + 0.02 * tiembla(t, 1.4, 13) + 0.2 * resorte(t - e.virus, 1.8, 7),
			ojos: parpado(t, 8),
			mira: [0.5, 0.55 * paso(t, e.virus, e.virus + 0.1)],
		},
		vuelan: [...(cae > 0 && cae < 1 ? [{x: lerp(672, 250, cae) + 50 * Math.sin(cae * 7), y: lerp(1320, 1820, cae ** 1.7), giro: 0.75 * Math.sin(cae * 6.5) - 0.3 * cae, dice: ['35 ÓRDENES DE PAGO', '*$951,000,000'], aplasta: 1 - 0.45 * cae}] : []),
			...(salio && u < 1.3 ? [{x: 700 + 420 * u, y: 1310 - 620 * u + 640 * u * u, giro: 2.4 * u + 0.3 * Math.sin(u * 9), dice: ['DE: UN DESCONOCIDO', '*BUSCO TRABAJO'], aplasta: 0.75 + 0.25 * Math.cos(u * 11)}] : [])],
	});

	// ------------------------------------------------ letras
	const tapa = clamp((t - e.hack) * 9) * clamp((e.todo + 0.25 - t) * 6) + clamp((t - e.virus) * 9);
	if (tapa > 0) sombraDeTitulo(x, clamp(tapa));
	grande(x, t, e.hack - 0.05, e.mil - 0.12, '¡ME HACKEARON!', 540, 330, {tam: 270, ancho: 980, oro: true, tiembla: 12 * golpe(t, e.hack, 0.2)});
	const n = Math.round(951e6 * paso(t, e.mil - 0.05, e.mil + 0.75) ** 0.6);
	grande(x, t, e.mil - 0.06, e.todo + 0.2, `$${n.toLocaleString('en-US')}`, 540, 330, {tam: 250, ancho: n > 1e8 ? 960 : undefined, oro: true});
	nota(x, t, e.todo + 0.12, e.alguien - 0.05, ['Enero de 2015:', 'llega un correo al banco'], 540, 262, {tam: 50});
	grande(x, t, e.virus - 0.05, m.dura + 9, '¡EL VIRUS!', 540, 330, {tam: 290, ancho: 900, color: '#dcb2ff', tiembla: 14 * golpe(t, e.virus, 0.22)});
	const ps: Palabra[] = m.palabras.map((p, i) => ({texto: DICE[i], inicio: p.inicio, fin: p.fin, linea: i < 4 ? 0 : i < 6 ? 1 : i < 13 ? 2 : i < 24 ? 3 : 4, enfasis: FUERTES.has(DICE[i]), q: 'T'}));
	subtitulos(x, t, bloques(ps.filter((_, i) => i !== 4 && i !== 5 && i < 30), [e.hack, e.virus - 0.05]), 1786);
	letrero(x, m.letrero, 84, 74);
	granito(x, Math.floor(t * 30) * 97 % 320, Math.floor(t * 30) * 53 % 320);
}

/** todas las muestras seguidas, con un respiro entre cada una */
export const RESPIRO = 0.75;
export function pintaPrueba(x: X, t: number, ms: Muestra[]) {
	let u = t;
	let i = 0;
	while (i < ms.length - 1 && u >= ms[i].dura + RESPIRO) u -= ms[i++].dura + RESPIRO;
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.globalCompositeOperation = 'source-over';
	x.filter = 'none';
	x.imageSmoothingQuality = 'high';
	x.fillStyle = '#0a0820';
	x.fillRect(0, 0, W, H);
	pintaMuestra(x, u, ms[i]);
}
