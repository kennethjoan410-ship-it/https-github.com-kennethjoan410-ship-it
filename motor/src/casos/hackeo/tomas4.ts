import {golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {bicho} from '../../cine/bicho';
import {ALTA, tecleado} from '../../cine/letras';
import {Camara, en, H, vineta, W} from '../../cine/luz';
import {memo, type PoseMemo} from '../../cine/memo';
import {clamp, con, elipse, halo, lerp, lineal, trazo, type X} from '../../cine/pincel';
import {botonSub} from '../caso4/cosas';
import {circulo, pon} from '../caso4/lugares';
import {interrogatorio} from './escena';
import type {Kit} from './kit';
import {cuartoBorroso} from './lugares';
import {brinco, LINTERNA, mirada, noche, par, tirones} from './tomas1';

/* Tomas 16 a 20: Memo se cree un angelito, dice su contraseña en voz alta y todos se tapan la cara. */

const dentro = (x: X, cam: Camara, fn: (c: X) => void, d = 1) => {
	x.save();
	cam.pon(x, d);
	fn(x);
	x.restore();
};
/** Memo de cerca, bajo la linterna */
function memoCerca(x: X, k: Kit, cam: Camara, t: number, pose: PoseMemo, o: {px?: number; py?: number; s?: number; lx?: number; ly?: number} = {}) {
	const f = cuartoBorroso();
	pon(x, cam, f, 0.7);
	noche(x);
	circulo(x, cam, f, {x: (o.lx ?? 560) + 6 * tiembla(t, 3, 5), y: (o.ly ?? 850) + 5 * tiembla(t, 3, 6), rx: 580, ry: 740}, 1, '#fff0d2', 0.7);
	k.actor(k.A, cam, null, (c) => en(c, o.px ?? 540, o.py ?? 2300, o.s ?? 10.6, (p) => memo(p, pose)), LINTERNA);
	k.A.sombra(x, 64, 8, '#140f3a', 0.55, 18);
	k.A.pega(x);
}
/** aureola de disfraz, detenida con un alambrito */
const aureola = (t: number, sale: number) => (x: X) => {
	if (sale < 0.02) return;
	const y = lerp(-28, -57, sale);
	const g = 0.09 * Math.sin(t * 6);
	x.save();
	x.rotate(g);
	x.strokeStyle = '#b9bdd8';
	x.lineWidth = 0.9;
	x.beginPath();
	x.moveTo(7, -30);
	x.quadraticCurveTo(15, (y - 30) / 2, 9, y + 2);
	x.stroke();
	halo(x, 0, y, 34, 17, '#ffe27a', 0.75 * clamp(sale), 0.3);
	for (const [w, c] of [[4.4, '#c9821a'], [3.2, '#ffd23f'], [1.2, '#fff6c8']] as const) {
		x.strokeStyle = c;
		x.lineWidth = w;
		x.stroke(elipse(0, y, 17, 5.4));
	}
	x.restore();
};

// ================================================================== 16 · ¿ven? ¡yo no fui!
export function toma16(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c16;
	const abre = k.boca.M(t);
	const yo = resorte(t - E.yo + 0.08, 2, 6.5);
	const cam = new Camara(548, 960, 1.02 + 0.05 * u, 0.01 * Math.sin(t * 3));
	memoCerca(x, k, cam, t, {
		boca: abre > 0.06 ? 'habla' : 'sonrisa',
		abre,
		animo: 1,
		ojos: lerp(1, 0.86, yo) * Math.min(1, parpado(t, 71)),
		cejas: 2 + abre,
		mira: mirada(t, [[E.c16, [-0.7, 0.1]], [E.c16 + 0.22, [0, 0]], [E.fui + 0.2, [0.5, -0.8]]]),
		manoI: par(pose<number[]>(t, [[E.c16, [-27, -100]], [E.c16 + 0.05, [-35, -116]], [E.yo - 0.05, [-9, -97]]], 1.7, 6)),
		manoD: par(pose<number[]>(t, [[E.c16, [27, -100]], [E.c16 + 0.05, [35, -116]], [E.yo - 0.05, [34, -104]]], 1.7, 6)),
		giroI: lerp(0, -0.5, yo),
		cabeza: 0.07 * Math.sin(t * 5) * (0.4 + yo * 0.6),
		tronco: 0.02 * Math.sin(t * 5),
		encoge: 1.4 * (1 - yo),
		brazosAtras: yo < 0.4,
		enCabeza: aureola(t, yo),
	});
	vineta(x, 0.7);
}

// ================================================================== 17 · ¿cuál es tu contraseña?
export function toma17(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c17;
	const voz = k.boca.T(t);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c17, [770, 1120, 1.27]], [E.cual, [806, 1090, 1.38]], [E.c18 + 0.1, [814, 1080, 1.44]]]);
	const lado = resorte(t - E.c17 + 0.05, 1.3, 5);
	interrogatorio(x, t, {
		cam: new Camara(cx, cy, cz, 0.012),
		foco: [820 + 8 * tiembla(t, 1.3, 5), 1060],
		tinta: {
			abre: voz,
			ojos: 0.72 * Math.min(1, parpado(t, 33)),
			ceja: par(pose<number[]>(t, [[E.c17, [2, 0.5]], [E.cual - 0.05, [3.4, 1.4]]])),
			mira: mirada(t, [[E.c17, [0.85, -0.5]], [E.cual, [0, 0]], [E.clave - 0.1, [0.9, -0.5]]]),
			cabeza: 0.075 * lado + 0.02 * voz * Math.sin(t * 9),
			cuerpo: 0.03 * lado,
			manoI: [-40, -70 + 1.2 * tiembla(t, 2, 4)],
			giroI: 0.6,
			// el enchufe junto a la boca, como quien cuenta un secreto
			manoD: par(pose<number[]>(t, [[E.c17, [47, -72]], [E.c17 + 0.06, [36, -88]]], 1.6, 6)),
			giroD: pose(t, [[E.c17, -0.75], [E.c17 + 0.06, -2.2]], 1.6, 6),
			pantalla: '¿CONTRASEÑA?',
			prende: (t * 1.4) % 1 < 0.55 ? 1 : 0.35,
			mece: 1.5 * tiembla(t, 2.4, 9),
		},
		memoX: 104,
		memo: {
			boca: u < 0.5 ? 'sonrisa' : 'o', animo: 0.8, ojos: Math.min(1, parpado(t, 5)) * 1.08, cejas: 2.6, mira: mirada(t, [[E.c17, [0, 0]], [E.cual - 0.1, [-0.85, 0.3]], [E.clave + 0.1, [0, 0]]]), encoge: 0.6,
			manoI: [-24, -88], manoD: [22, -88], cabeza: -0.06, tronco: -0.03,
		},
		niebla: {ceja: 1.2, cabeza: 0.02, linterna: [27, -122], ojos: parpado(t, 8), mira: [0.6, 0]},
		// el virus para la oreja, con su libreta lista
		virus: {
			x: 902, y: lerp(1980, 1716, resorte(t - E.cual + 0.12, 2, 7)), s: 9.6, mira: [0.5, -0.8], ojos: 1.15, mece: 1.2 * Math.sin(t * 8), giro: 0.04 * Math.sin(t * 5), anota: {dice: '', mueve: 0},
		},
	});
}

// ================================================================== 18 · uno, dos, tres, cuatro
export function toma18(x: X, t: number, k: Kit) {
	const {E} = k;
	const abre = k.boca.M(t);
	const ns = [E.n1, E.n2, E.n3, E.n4].map((v) => v - 0.04);
	const cual = ns.filter((v) => t >= v).length;
	const [sx, sy, sg] = sacude(t, ns.map((v, i) => [v + 0.05, 5 + i * 2] as [number, number]));
	const cam = new Camara(540 + sx, 960 + sy, 1 + 0.02 * (t - E.c18), sg);
	const cx = [-19, -7, 7, 19];
	const toca = Math.max(...ns.map((v) => golpe(t, v, 0.12)));
	const ojo = cual ? cx[cual - 1] / 24 : 0;
	memoCerca(x, k, cam, t, {
		boca: abre > 0.06 || cual < 4 ? 'habla' : 'sonrisa',
		abre,
		animo: 1,
		ojos: Math.min(1, parpado(t, 81)),
		cejas: 1.8 + 1.4 * toca,
		mira: [ojo * 0.8, cual ? -0.55 : 0],
		manoI: par(pose<number[]>(t, [[E.c18, [-24, -88]], [ns[0] - 0.14, [-25, -155]]], 1.9, 7).map((v, i) => v - (i && cual >= 1 ? 6 * toca : 0))),
		manoD: par(pose<number[]>(t, [[E.c18, [24, -88]], [ns[2] - 0.14, [25, -155]]], 1.9, 7).map((v, i) => v - (i && cual >= 3 ? 6 * toca : 0))),
		formaI: cual >= 1 ? 'senala' : 'relajada',
		formaD: cual >= 3 ? 'senala' : 'relajada',
		cabeza: 0.05 * ojo + 0.05 * toca,
		tronco: 0.015 * Math.sin(t * 8),
		brazosAtras: true,
	}, {px: 540, py: 2395, s: 10.2, ly: 940});
	// las teclas caen una por una
	ns.forEach((v, i) => {
		const u = t - v;
		if (u <= 0) return;
		const z = resorte(u, 2.2, 8);
		x.save();
		x.setTransform(1, 0, 0, 1, 540 + (i - 1.5) * 222 + sx, lerp(-160, 372, z) + sy);
		x.rotate([-0.05, 0.03, -0.03, 0.05][i] + 0.1 * (1 - z));
		const q = new Path2D();
		q.roundRect(-98, -112, 196, 224, 34);
		x.save();
		x.shadowColor = 'rgba(10,4,40,.7)';
		x.shadowBlur = 30;
		x.shadowOffsetY = 18;
		x.fillStyle = '#7a3c08';
		x.translate(0, 14);
		x.fill(q);
		x.restore();
		x.fillStyle = lineal(x, 0, -112, 0, 112, [0, '#fff4c0'], [0.18, '#ffd84a'], [0.7, '#ffb02a'], [1, '#e07f16']);
		x.fill(q);
		x.fillStyle = 'rgba(255,255,255,.4)';
		const b = new Path2D();
		b.roundRect(-82, -100, 164, 54, 24);
		x.fill(b);
		x.font = `400 238px ${ALTA}`;
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		x.lineJoin = 'round';
		x.lineWidth = 16;
		x.strokeStyle = '#fff6dc';
		x.strokeText(String(i + 1), 0, 12);
		x.fillStyle = '#3a1240';
		x.fillText(String(i + 1), 0, 12);
		x.restore();
	});
	tecleado(x, t, E.c18 - 0.02, E.c19, 'LA CONTRASEÑA DE MEMO:', 540, 176, {tam: 58, centro: true, dura: 0.35});
	// el virus copia todo
	const sale = resorte(t - E.c18 - 0.05, 1.8, 6.5);
	const s = 15.5;
	const vy = lerp(2300, 1668, sale) - brinco(t, ns[3] + 0.1, 40, 0.24);
	k.actor(k.B, cam, [250, 1080, 900, 900], (c) =>
		en(c, 792, vy, s, (p) => bicho(p, {mira: cual >= 4 ? [0, 0] : [-0.2, cual && toca > 0.3 ? 0.9 : -0.8], ojos: 1.12, abre: cual >= 4 ? 0.85 : 0.2, mece: 1.3 * Math.sin(t * 10), giro: 0.04 * Math.sin(t * 6), anota: {dice: '1234'.slice(0, cual).split('').join(' '), mueve: cual < 4 || t < ns[3] + 0.3 ? t : 0}})),
		{noche: '#cfcbe8', focos: [{x: 700, y: 1300, r: 700, color: '#fff8ec', lleno: 0.5}], borde: [[-4, -3, '#fff0d8', 0.8, 1.2], [5, -1, '#8fb4ff', 0.5, 1]]});
	k.B.sombra(x, 40, 10, '#140f3a', 0.5, 18);
	k.B.pega(x);
	vineta(x, 0.7);
}

// ================================================================== 19 · ¡ay, Memo!
export function toma19(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c19;
	const voz = k.boca.T(t);
	const [sx, sy, sg] = sacude(t, [[E.c19 + 0.04, 13]]);
	const palmada = resorte(u + 0.02, 2.4, 8);
	interrogatorio(x, t, {
		cam: new Camara(546 + sx, 1080 + sy, 1.06 + 0.05 * u, sg),
		foco: [690, 1100],
		tinta: {
			abre: voz,
			ojos: 0.05,
			ceja: [1.2, -1.6],
			mira: [0, 0.4],
			cabeza: lerp(0, -0.12, palmada) + 0.05 * Math.sin(t * 9) * clamp(u * 2),
			cuerpo: -0.03 * palmada,
			manoI: [-46, -58],
			giroI: 0.5,
			// el enchufe a la frente
			manoD: [lerp(52, 21, palmada), lerp(-74, -103, palmada)],
			giroD: lerp(-0.8, -2.9, palmada),
			papel: 22 * tirones(t, E.c19 + 0.1, 2, 0.12),
			dice: ['CLAVE DE MEMO:', '*¡MALÍSIMA!'],
			pantalla: '¡AY, NO!',
			mece: 2.4 * Math.sin(t * 13) * golpe(t, E.c19 + 0.1, 0.5),
		},
		memo: {boca: 'sonrisa', animo: 1, ojos: Math.min(1, parpado(t, 5)), cejas: 2.4, mira: [-0.2, 0], encoge: 0.4, manoI: [-24, -86], manoD: [24, -88], cabeza: 0.06 * Math.sin(t * 5)},
		niebla: {ceja: 0, ojos: 0, cabeza: 0.13 * palmada, tronco: 0.05, linterna: [27, -120], manoI: [lerp(-24, 7, palmada), lerp(-88, -157, palmada)], formaI: 'abierta', giroI: lerp(0, 0.35, palmada), mira: [0, 0.4]},
		virus: {x: 254, y: 1716 - brinco(t, E.c19 + 0.12, 50, 0.3) - brinco(t, E.c19 + 0.46, 40, 0.3), s: 8.8, abre: 0.75 + 0.25 * Math.sin(t * 24), ojos: 0.25, mira: [0.4, 0], mece: 1.6 * Math.sin(t * 13), giro: 0.16 * Math.sin(t * 11), brinca: 0.6 * Math.sin(t * 22)},
	});
}

// ================================================================== 20 · eh… ¡suscríbanse!
/** segundo en que Memo aprieta el botón… y se va la luz */
export const PICA = (k: Kit) => k.E.suscri + 0.42;
export function toma20(x: X, t: number, k: Kit) {
	const {E} = k;
	const a = k.boca.M(t);
	const cae = E.suscri - 0.12;
	const pica = PICA(k);
	const senala = resorte(t - cae - 0.02, 2, 7);
	const aprieta = paso(t, pica - 0.1, pica) * (1 - paso(t, pica + 0.12, pica + 0.22));
	const listo = t >= pica;
	const se = E.finEh + 0.02;
	const oscuro = paso(t, se, se + 0.05);
	const [sx, sy, sg] = sacude(t, [[cae + 0.12, 13], [pica, 15]]);
	const cam = new Camara(545 + sx, 960 + sy, 1.04 + 0.015 * (t - E.c20), sg);
	const ojos = mueve(t, [[E.c20, 0], [E.c20 + 0.1, -0.9], [E.c20 + 0.26, -0.9], [E.c20 + 0.36, 0.9], [cae - 0.1, 0.9], [cae + 0.05, 0]]);
	memoCerca(x, k, cam, t, {
		boca: a > 0.06 || (t > E.suscri && !oscuro) ? 'habla' : 'dientes',
		abre: a,
		animo: lerp(-0.1, 1, senala),
		ojos: Math.min(1, parpado(t, 111, 1.4)) * (1 + 0.12 * oscuro),
		cejas: 1.2 + a + oscuro,
		mira: [ojos, -0.45 * golpe(t, cae + 0.1, 0.3) - 0.35 * aprieta],
		manoI: [lerp(-26, -25, senala), lerp(-90, lerp(-150, -158.5, aprieta), senala)],
		formaI: senala > 0.4 ? 'senala' : 'relajada',
		giroI: lerp(0, 0.18, senala),
		manoD: [lerp(22, 30, senala), lerp(-90, -104, senala)],
		formaD: senala > 0.4 ? 'abierta' : 'relajada',
		encoge: 2.2 * (1 - senala) + 2.6 * oscuro,
		cabeza: 0.05 * ojos + 0.03 * senala,
		brazosAtras: true,
	}, {px: 540, py: 2390, s: 10.4});
	const by = lerp(-420, 402, resorte(t - cae, 2.2, 7));
	if (t > cae) {
		const [bx, y] = cam.ve(538, by);
		x.save();
		x.translate(bx, y);
		x.rotate(0.05 * Math.sin((t - cae) * 11) * Math.exp(-3 * (t - cae)) - 0.015);
		x.scale(8 * cam.z, 8 * cam.z);
		x.strokeStyle = '#3b4468';
		x.lineWidth = 2.4;
		x.beginPath();
		x.moveTo(-36, -16);
		x.quadraticCurveTo(-40, -50, -34, -90);
		x.moveTo(36, -16);
		x.quadraticCurveTo(41, -50, 34, -90);
		x.stroke();
		botonSub(x, aprieta, listo);
		x.restore();
		const w = t - pica;
		if (w > 0 && w < 0.5)
			for (let i = 0; i < 10; i++) {
				const g = (i / 10) * Math.PI * 2;
				const r0 = 1 + w * 0.9;
				x.fillStyle = con('#ffe9a8', clamp(1 - w / 0.45));
				x.save();
				x.translate(bx + Math.cos(g) * 520 * r0, y + Math.sin(g) * 210 * r0);
				x.rotate(g);
				x.fill(trazo([[-46, 0], [46, 0]], 13));
				x.restore();
			}
	}
	vineta(x, 0.7);
	// se va la luz: queda nada más el foquito rojo de Doña Tinta
	if (oscuro > 0) {
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalCompositeOperation = 'multiply';
		x.fillStyle = con('#231c5a', oscuro);
		x.fillRect(0, 0, W, H);
		x.restore();
		halo(x, 200, 1500, 520, 520, '#ff3b4a', 0.5 * oscuro, 0.25);
	}
}
void dentro;
