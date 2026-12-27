import {golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {bicho} from '../../cine/bicho';
import {brazoCable, hoja, impresora} from '../../cine/impresora';
import {grande, MAQ, tecleado} from '../../cine/letras';
import {Camara, en, H, piso, vineta, W} from '../../cine/luz';
import {memo} from '../../cine/memo';
import {apoya, clamp, con, elipse, halo, lerp, lineal, pieza, radial, type X} from '../../cine/pincel';
import {texto} from '../caso4/cosas';
import {circulo, pon} from '../caso4/lugares';
import {letrero, sombraDeTitulo} from './cartel';
import {interrogatorio} from './escena';
import type {Kit, Luces} from './kit';
import {cuarto, cuartoBorroso, foquitos, placa} from './lugares';

/* Tomas 1 a 5: el grito, el sospechoso de siempre, el título impreso y cómo callaron a Doña Tinta. */

type Clave<T> = [number, T];
/** la mirada brinca de un lado a otro, como en la vida real */
export function mirada(t: number, ks: Clave<[number, number]>[]): [number, number] {
	let [a, b] = ks[0][1];
	for (let i = 1; i < ks.length; i++) {
		const k = paso(t, ks[i][0], ks[i][0] + 0.09);
		a = lerp(a, ks[i][1][0], k);
		b = lerp(b, ks[i][1][1], k);
	}
	return [a, b];
}
export const brinco = (t: number, t0: number, alto: number, dura = 0.3) => {
	const u = (t - t0) / dura;
	return u <= 0 || u >= 1 ? 0 : alto * 4 * u * (1 - u);
};
/** el papel sale a tirones, como en una impresora de verdad: 0 a 1 */
export const tirones = (t: number, a: number, n = 3, cada = 0.17) => {
	let v = 0;
	for (let i = 0; i < n; i++) v += paso(t, a + i * cada, a + i * cada + Math.min(0.11, cada * 0.8)) / n;
	return v;
};
export const par = (v: number[]) => v as [number, number];
/** la noche encima de lo que ya está pintado */
export const noche = (x: X, color = '#6a72b4') => {
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = color;
	x.fillRect(0, 0, W, H);
	x.restore();
};
/** luz de linterna sobre un personaje de cerca */
export const LINTERNA: Luces = {noche: '#9aa0c8', focos: [{x: 480, y: 860, r: 940, color: '#fff9ea', lleno: 0.55}], borde: [[-5, -2, '#fff6d6', 0.9, 1.2], [5, -1, '#8fb4ff', 0.5, 1]]};

// ================================================================== 1 y 2 · ¡me hackearon!
export function toma1(x: X, t: number, k: Kit) {
	const {E} = k;
	const voz = k.boca.T(t);
	const [sx, sy, sg] = sacude(t, [[E.hack, 10], [E.mil, 5]]);
	const [cx, cy, cz] = mueve<number[]>(t, [
		[0, [672, 1120, 1.6]], [E.hack - 0.04, [672, 1110, 1.74]], [E.hack + 0.14, [540, 960, 1.02]], [E.mil - 0.12, [545, 965, 1.05]], [E.mil + 0.22, [636, 1130, 1.25]], [E.c3, [642, 1140, 1.31]],
	]);
	const niega = clamp((t - E.robarse) * 6);
	interrogatorio(x, t, {
		cam: new Camara(cx + sx, cy + sy, cz, sg),
		salta: brinco(t, E.hack, 5) + brinco(t, E.mil, 3, 0.24),
		// antes del segundo 0 (cuando el video da la vuelta) la linterna apenas se está prendiendo
		luz: paso(t, -0.2, -0.06),
		foco: [690 + 9 * tiembla(t, 1.3, 5), 1100 + 9 * tiembla(t, 1.3, 6)],
		tinta: {
			abre: voz,
			ojos: Math.min(parpado(t, 3), 1) * pose(t, [[0, 1], [E.hack, 1.2], [E.robarse, 1], [E.mil, 1.16]], 2.4, 9),
			ceja: par(pose<number[]>(t, [[0, [1.6, 1]], [E.me, [3, 0.9]], [E.robarse, [2.4, 0.5]], [E.mil, [3.3, -0.3]]])),
			mira: mirada(t, [[0, [0, 0]], [E.descompuse, [-0.55, 0.05]], [E.hack - 0.05, [0, 0]], [E.robarse, [0.8, -0.15]], [E.mil + 0.2, [0, 0.05]]]),
			cabeza: pose(t, [[0, 0.03], [E.descompuse, -0.045], [E.me, 0.03], [E.hack, -0.07], [E.robarse, 0.075], [E.mil, -0.05]], 1.7, 6) + 0.022 * voz * Math.sin(t * 9),
			cuerpo: pose(t, [[0, 0], [E.hack, -0.03], [E.robarse, 0.03], [E.mil, -0.02]], 1.5, 5),
			manoI: par(pose<number[]>(t, [[0, [-45, -62]], [E.me, [-38, -98]], [E.hack, [-60, -112]], [E.robarse, [-50, -66]], [E.mil, [-60, -116]]], 1.6, 5).map((v, i) => v + 1.6 * tiembla(t, 2.2, 20 + i))),
			giroI: pose(t, [[0, 0.35], [E.me, 0.25], [E.hack, -2], [E.robarse, -2.7], [E.mil, -2]], 1.6, 6),
			manoD: par(pose<number[]>(t, [[0, [47, -72]], [E.descompuse, [50, -94]], [E.hack, [58, -114]], [E.robarse, [57, -84]], [E.mil, [58, -118]]], 1.6, 5).map((v, i) => v + 1.6 * tiembla(t, 2.2, 30 + i))),
			giroD: pose(t, [[0, -0.75], [E.descompuse, -1.1], [E.hack, -1.05], [E.robarse, -0.3], [E.mil, -1.1]], 1.6, 6),
			papel: 21.5 * tirones(t, E.hack + 0.3),
			dice: ['35 ÓRDENES DE PAGO', '*$951,000,000'],
			pantalla: t < E.hack ? 'ERROR' : '¡ME HACKEARON!',
			prende: (t * 1.4 + 10) % 1 < 0.55 ? 1 : 0.35,
			mece: 1.6 * tiembla(t, 2.6, 9) + 1.4 * Math.sin(t * 15) * golpe(t, E.hack, 0.3),
		},
		memo: {
			mira: mirada(t, [[0, [-0.7, 0.1]], [E.robarse + 0.12, [0, 0]], [E.mil + 0.5, [-0.75, 0.05]]]),
			cabeza: 0.05 + 0.085 * Math.sin(t * 15) * niega + 0.02 * tiembla(t, 2, 4),
			ojos: Math.min(1, parpado(t, 5)) * 1.06,
			encoge: 3.2 + 0.3 * tiembla(t, 8, 6),
			manoI: [-27 - 2 * niega * Math.sin(t * 15), -122 + 1.2 * tiembla(t, 6, 7)],
			manoD: [25 + 2 * niega * Math.sin(t * 15), -124 + 1.2 * tiembla(t, 6, 8)],
		},
		niebla: {
			ceja: pose(t, [[0, 0.4], [E.hack, 1]]),
			tronco: 0.04 + 0.012 * Math.sin(t * 1.6),
			cabeza: 0.02 + 0.03 * tiembla(t, 1.4, 2),
			linterna: [27 + 0.8 * tiembla(t, 1.6, 11), -122 + 0.8 * tiembla(t, 1.6, 12)],
			apunta: -0.09 + 0.02 * tiembla(t, 1.4, 13),
			ojos: parpado(t, 8),
			mira: [0.5, 0],
		},
	});
	const tapa = clamp((t - E.hack) * 9);
	if (tapa > 0) sombraDeTitulo(x, tapa);
	if (t > -0.07) letrero(x, 'CASO REAL · BANGLADÉS, 2016', 96, 56);
	grande(x, t, E.hack - 0.05, E.mil - 0.12, '¡ME HACKEARON!', 540, 350, {tam: 270, ancho: 980, oro: true, tiembla: 12 * golpe(t, E.hack, 0.2)});
	const n = Math.round(951e6 * paso(t, E.mil - 0.05, E.mil + 0.75) ** 0.6);
	grande(x, t, E.mil - 0.06, E.c3 + 0.2, `$${n.toLocaleString('en-US')}`, 540, 350, {tam: 250, ancho: n > 1e8 ? 960 : undefined, oro: true});
}

// ================================================================== 3 · ¿y por qué me ven a mí?
export function toma3(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c3;
	const [sx, sy, sg] = sacude(t, [[E.c3, 14]]);
	const cam = new Camara(560 + sx, 960 + sy, 1.04 + 0.045 * u, sg);
	const f = cuartoBorroso();
	pon(x, cam, f, 0.7);
	noche(x);
	circulo(x, cam, f, {x: lerp(240, 620, resorte(u + 0.05, 1.7, 7)) + 6 * tiembla(t, 3, 5), y: 850 + 5 * tiembla(t, 3, 6), rx: 570, ry: 720}, 1, '#fff0d2', 0.7);
	const susto = resorte(u - 0.02, 2.6, 6);
	const abre = k.boca.M(t);
	const yo = paso(t, E.mi - 0.1, E.mi + 0.02);
	k.actor(k.A, cam, [60, 420, 1040, 1560], (c) =>
		en(c, 632, 2400, 11.2, (p) =>
			memo(p, {
				boca: u < 0.1 ? 'o' : 'habla',
				abre,
				animo: -0.15,
				ojos: Math.min(1, parpado(t, 4)),
				cejas: 1.4 + 0.8 * abre,
				mira: mirada(t, [[E.c3, [-0.85, 0.2]], [E.c3 + 0.42, [0.1, 0]], [E.mi - 0.12, [0, 0]]]),
				encoge: 3.2 * susto,
				manoI: [lerp(-22, -29, susto) - 1.4 * abre, lerp(-92, -116, susto) - 2 * abre],
				manoD: [lerp(lerp(24, 31, susto), 9, yo) + 1.2 * abre, lerp(lerp(-92, -117, susto), -95, yo) - 2 * abre],
				giroD: lerp(0, 0.5, yo),
				cabeza: 0.03 * tiembla(t, 5, 4) - 0.05 * yo,
				brazosAtras: yo < 0.5,
			}),
		), LINTERNA);
	k.A.sombra(x, 64, 8, '#140f3a', 0.55, 18);
	k.A.pega(x);
	// el enchufe de Doña Tinta lo acusa
	const acusa = resorte(u - 0.04, 2, 6.5);
	k.actor(k.B, cam, [-60, 700, 480, 760], (c) =>
		en(c, -70, 2060, 11.4, (p) => brazoCable(p, [-10, -72], [lerp(-6, 21, acusa) + 1.4 * Math.sin(t * 13) * golpe(t, E.c3 + 0.3, 0.5), -90 + 1.2 * tiembla(t, 3, 8)], -0.16 + 0.05 * tiembla(t, 3, 9), 1)),
		{noche: '#c4c4e4', borde: [[3, -4, '#fff2c8', 0.9, 1.2]]});
	k.B.sombra(x, 34, 26, '#140f3a', 0.45, 16);
	k.B.pega(x);
	vineta(x, 0.7);
}

// ================================================================== 4 · el título sale impreso
const HW = 900;
function hojaDelTitulo(x: X, t: number, k: Kit) {
	const {E} = k;
	const c = new Path2D();
	c.rect(-HW / 2, 0, HW, 1500);
	x.save();
	x.shadowColor = 'rgba(10,6,40,.6)';
	x.shadowBlur = 44;
	x.shadowOffsetX = 14;
	x.shadowOffsetY = 10;
	x.fillStyle = '#fffaf0';
	x.fill(c);
	x.restore();
	x.fillStyle = lineal(x, -HW / 2, 0, HW / 2, 0, [0, '#e4dbe0'], [0.08, '#fffdf6'], [0.86, '#fff7e8'], [1, '#d6c9cf']);
	x.fill(c);
	// agujeritos de los lados
	x.fillStyle = 'rgba(40,30,84,.8)';
	for (let y = 34; y < 1500; y += 62) for (const l of [-1, 1]) x.fill(elipse(l * (HW / 2 - 30), y, 11, 11));
	x.fillStyle = 'rgba(80,60,130,.35)';
	for (const l of [-1, 1]) for (let y = 0; y < 1500; y += 22) x.fillRect(l * (HW / 2 - 60) - 1.5, y, 3, 12);
	texto(x, 'EL HACKEO DEL BANCO', 0, 92, 62, '#4a3f6e', MAQ, 700);
	x.fillStyle = '#4a3f6e';
	x.fillRect(-350, 140, 700, 5);
	texto(x, '¿FUE…', 0, 312, 320, '#221a3a', undefined, 640);
	texto(x, 'MEMO?', 0, 690, 470, '#c2183a', undefined, 720);
	// foto de ficha
	x.save();
	x.translate(0, 900);
	const f = new Path2D();
	f.rect(-300, 0, 600, 520);
	x.fillStyle = lineal(x, 0, 0, 0, 520, [0, '#c7d3ee'], [1, '#8fa0cf']);
	x.fill(f);
	x.clip(f);
	x.strokeStyle = 'rgba(50,56,120,.45)';
	x.lineWidth = 4;
	for (let i = 0; i < 8; i++) {
		x.beginPath();
		x.moveTo(-300, 40 + i * 62);
		x.lineTo(300, 40 + i * 62);
		x.stroke();
	}
	const ve = paso(t, E.memo + 0.5, E.memo + 0.6);
	en(x, 0, 1330, 7.4, (p) => memo(p, {boca: 'dientes', animo: -0.2, ojos: Math.min(1.1, 1.1 * parpado(t, 12, 0.9)), cejas: 2.2, mira: [lerp(-0.5, 0.05, ve), lerp(0, -0.9, ve)], encoge: 2.4, manoI: [-16, -60], manoD: [16, -60]}));
	x.restore();
	x.strokeStyle = '#4a3f6e';
	x.lineWidth = 7;
	x.strokeRect(-300, 900, 600, 520);
}
export function toma4(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c4;
	const [sx, sy, sg] = sacude(t, [[E.fue, 9], [E.memo, 20]]);
	const cam = new Camara(540 + sx, 960 + sy, 1.05 - 0.02 * u, sg);
	const f = cuartoBorroso();
	pon(x, cam, f, 0.6);
	noche(x, '#5a5fae');
	circulo(x, cam, f, {x: 540, y: 760, rx: 620, ry: 720}, 1, '#ffe9c2', 0.6);
	const RAN = 1420;
	const sale = 200 * paso(t, E.c4 - 0.1, E.c4 + 0.05) + 290 * tirones(t, E.fue - 0.08, 3, 0.07) + 420 * tirones(t, E.memo - 0.14, 3, 0.07) + 345 * tirones(t, E.memo + 0.3, 4, 0.08);
	x.save();
	cam.pon(x);
	x.save();
	x.beginPath();
	x.rect(-200, -400, W + 400, RAN + 400);
	x.clip();
	x.translate(540, RAN - sale);
	x.rotate(0.004 * Math.sin(t * 30) * golpe(t, E.memo, 0.3));
	hojaDelTitulo(x, t, k);
	x.restore();
	// sombra de la ranura sobre el papel
	x.fillStyle = lineal(x, 0, RAN - 130, 0, RAN, [0, 'rgba(24,14,60,0)'], [1, 'rgba(24,14,60,.55)']);
	x.fillRect(540 - HW / 2, RAN - 130, HW, 130);
	// lucecita que imprime, de lado a lado
	const px = 540 + (HW / 2 - 60) * Math.sin(t * 21);
	halo(x, px, RAN - 14, 150, 80, '#7ff0ff', 0.9, 0.3);
	// la impresora, de cerca
	const p = new Path2D();
	p.roundRect(-60, RAN, W + 120, 700, 46);
	x.save();
	x.shadowColor = 'rgba(10,6,40,.6)';
	x.shadowBlur = 30;
	x.shadowOffsetY = -8;
	x.fillStyle = '#f1e6cf';
	x.fill(p);
	x.restore();
	pieza(x, p, lineal(x, 0, RAN, 0, RAN + 520, [0, '#fffaec'], [0.1, '#f1e6cf'], [0.7, '#d9cbb8'], [1, '#a99bb0']), (c) => {
		c.fillStyle = 'rgba(255,255,255,.85)';
		c.fillRect(-60, RAN + 5, W + 120, 7);
	});
	const ra = new Path2D();
	ra.roundRect(540 - HW / 2 - 26, RAN - 12, HW + 52, 30, 15);
	x.fillStyle = '#23143a';
	x.fill(ra);
	const te = new Path2D();
	te.roundRect(120, RAN + 74, 840, 132, 24);
	apoya(x, te, 0.35, 14, 0, 6);
	pieza(x, te, '#10202c', (c) => {
		c.fillStyle = 'rgba(127,240,255,.12)';
		c.fillRect(0, RAN, W, 300);
	});
	texto(x, 'IMPRIMIENDO' + '.'.repeat(1 + (Math.floor(t * 6) % 3)), 500, RAN + 144, 84, '#8ff4ff', MAQ, 640);
	['#25b6e6', '#ec3b93', '#ffd23c', '#2b2540'].forEach((col, i) => {
		x.fillStyle = radial(x, 380 + i * 106 - 8, RAN + 268, 40, [0, '#ffffff'], [0.35, col], [1, con(col, 1)]);
		x.fill(elipse(380 + i * 106, RAN + 276, 30, 30));
	});
	x.restore();
	vineta(x, 0.6);
}

// ================================================================== 5 · por eso me callaron
const T5 = {x: 560, y: 1690, s: 7.5};
export function toma5(x: X, t: number, k: Kit) {
	const {E} = k;
	const pega = E.callaron + 0.06;
	const apaga = pega + 0.42;
	const osc = paso(t, apaga, apaga + 0.07);
	const [sx, sy, sg] = sacude(t, [[pega, 18]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c5, [540, 960, 1]], [E.por - 0.1, [550, 990, 1.06]], [E.callaron, [560, 1100, 1.32]], [E.c6 + 0.2, [560, 1100, 1.38]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	const f = cuarto();
	const directo = (fn: (c: X) => void) => {
		x.save();
		cam.pon(x);
		fn(x);
		x.restore();
	};
	pon(x, cam, f);
	directo((c) => en(c, 900, 520, 1, (p) => placa(p, 300), 0.03));
	// de día y contenta; cuando la callan, se va la luz
	noche(x, osc > 0 ? '#5a63ae' : '#ffe6cf');
	if (osc < 1) {
		x.save();
		x.globalCompositeOperation = 'screen';
		x.globalAlpha = 1 - osc;
		x.fillStyle = radial(x, 540, 700, 1100, [0, 'rgba(255,220,160,.42)'], [1, 'rgba(255,200,140,0)']);
		x.fillRect(0, 0, W, H);
		x.restore();
	}
	foquitos(x, cam, t, 1, 1 - 0.7 * osc);
	directo((c) => piso(c, T5.x + 10, T5.y + 2, 320, 36, 0.8));
	// pagos que imprime uno tras otro y vuelan a su montón
	const CADA = 0.46;
	const n = Math.floor((Math.min(t, E.por - 0.02) - E.c5 + 0.3) / CADA);
	const nace = (i: number) => E.c5 - 0.3 + i * CADA;
	directo((c) => {
		for (let i = 0; i < 5; i++) {
			c.save();
			c.translate(150 + (i % 2) * 14, 1650 - i * 9);
			c.rotate(0.05 - 0.04 * i);
			c.scale(4.4, 1.6);
			hoja(c, 22, [], -12);
			c.restore();
		}
	});
	const papel = t < E.por ? 17 * clamp((t - nace(n)) / (CADA * 0.8)) : 0;
	const vuelan = (atras: boolean) => directo((c) => {
		for (let i = 0; i <= n; i++) {
			const v = (t - nace(i + 1)) / 0.7;
			if (v <= 0 || v >= 1 || v < 0.5 === atras) continue;
			c.save();
			c.translate(lerp(T5.x, 156, v), lerp(1330, 1600, v * v) - 330 * v * (1 - v) * 2);
			c.rotate(-1.1 * v + 0.3 * Math.sin(v * 9));
			c.scale(lerp(7, 4.6, v), lerp(7, 2.4, v) * (0.7 + 0.3 * Math.cos(v * 12)));
			hoja(c, 21, ['PAGO', '*¡LISTO!'], -14);
			c.restore();
		}
	});
	vuelan(true);
	const tapa = paso(t, pega - 0.05, pega + 0.07);
	const feliz = 1 - paso(t, E.por - 0.05, E.por + 0.1);
	k.actor(k.A, cam, [T5.x - 480, 420, 960, 1330], (c) =>
		en(c, T5.x, T5.y - T5.s * (1.6 * feliz * Math.abs(Math.sin((t - E.c5) * 6.8)) + brinco(t, pega, 4, 0.22)), T5.s, (p) =>
			impresora(p, {
				abre: 0,
				animo: 1,
				ojos: feliz > 0.5 ? Math.min(1, parpado(t, 7, 1.3)) : 1.28,
				ceja: feliz > 0.5 ? [2.2, -0.6] : [3.4, -1.1],
				mira: feliz > 0.5 ? [-0.5 + 0.5 * Math.sin(t * 3), 0.25] : mirada(t, [[E.por, [0.7, -0.7]], [pega - 0.1, [0.1, 0.5]], [pega + 0.16, [0, 0]]]),
				cabeza: 0.05 * Math.sin((t - E.c5) * 6.8) * feliz + 0.04 * golpe(t, pega, 0.2),
				papel,
				dice: ['PAGO', '*¡LISTO!'],
				manoI: feliz > 0.5 ? [-50, -84 + 9 * Math.sin((t - E.c5) * 6.8)] : par(pose<number[]>(t, [[E.por, [-50, -84]], [E.por + 0.05, [-58, -112]], [apaga, [-46, -44]]], 1.6, 6)),
				giroI: osc > 0.5 ? 1.5 : -2,
				manoD: feliz > 0.5 ? [50, -84 - 9 * Math.sin((t - E.c5) * 6.8)] : par(pose<number[]>(t, [[E.por, [50, -84]], [E.por + 0.05, [58, -112]], [apaga, [47, -42]]], 1.6, 6)),
				giroD: osc > 0.5 ? 1.6 : -1.1,
				pantalla: feliz > 0.5 ? 'IMPRIMIENDO' : '¿¡QUÉ!?',
				foco: '#59f0b8',
				cinta: tapa,
				apagada: osc > 0.5,
				mece: 1.6 * Math.sin(t * 6.8) * feliz,
			}),
		), osc > 0.5 ? {noche: '#6d76b4', borde: [[-4, -2, '#a9c0ff', 0.6, 1.2], [4, -1, '#7fa8ff', 0.5, 1]]} : {noche: '#fff2e4', borde: [[-5, -2, '#fff6d8', 0.8, 1.2], [5, -1, '#ffd9a8', 0.4, 1]]});
	k.A.sombra(x, 46, 14, '#2a1450', 0.5, 16, 1.02);
	k.A.pega(x);
	vuelan(false);
	// el virus baja, le pega la cinta y se queda pidiendo silencio
	const baja = resorte(t - E.por + 0.02, 1.7, 6.5);
	if (t > E.por - 0.02) {
		const vx = lerp(1000, 800, baja);
		const vy = lerp(300, 1190, baja) - brinco(t, pega - 0.12, 60, 0.3);
		const s = lerp(8, 13.5, baja);
		k.actor(k.B, cam, [vx - 24 * s, vy - 36 * s, 48 * s, 42 * s], (c) =>
			en(c, vx, vy, s, (p) => bicho(p, {mira: osc > 0.3 ? [0, 0] : [-0.8, 0.1], calla: osc > 0.3, mece: 1.2 * Math.sin(t * 13) * (1 - osc), brinca: 0.8 * golpe(t, pega, 0.16), giro: lerp(-0.4, 0.1, baja) - 0.16 * golpe(t, pega - 0.06, 0.12)})),
			osc > 0.5 ? {noche: '#a6a4dc', borde: [[-4, -2, '#ffe0ff', 0.9, 1.1], [4, -1, '#8fb4ff', 0.6, 1]]} : {noche: '#fff2f6', borde: [[-4, -2, '#fff0ff', 0.7, 1.1]]});
		k.B.sombra(x, 26, 18, '#1a1146', 0.55, 14);
		k.B.pega(x);
	}
	vineta(x, 0.45 + 0.35 * osc);
	tecleado(x, t, E.c5 + 0.05, E.por, 'BANGLADÉS · PISO 10 DEL BANCO', 540, 262, {tam: 52, centro: true, dura: 0.7});
	grande(x, t, pega - 0.02, E.c6, '¡SHHH!', 540, 330, {tam: 260, ancho: 620, color: '#dcb2ff', tiembla: 12 * golpe(t, pega, 0.2)});
}
