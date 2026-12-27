import {bicho, type PoseBicho} from '../../cine/bicho';
import {abertura, hoja, impresora, type PoseTinta} from '../../cine/impresora';
import {alumbra, Camara, Capa, en, H, piso, vineta, W} from '../../cine/luz';
import {memo, type PoseMemo} from '../../cine/memo';
import {niebla, type PoseNiebla} from '../../cine/niebla';
import {clamp, con, halo, lineal, poli, type X} from '../../cine/pincel';
import {circulo, pon} from '../caso4/lugares';
import {cuarto, foquitos, placa, reloj} from './lugares';

/* El interrogatorio: el Inspector alumbra a Doña Tinta, la impresora, que es la única testigo. Memo anda por atrás. */

export const TINTA = {x: 672, y: 1700, s: 6.7};
export const MEMO = {x: 958, y: 1636, s: 5.6};
export const NIEBLA = {x: 92, y: 1806, s: 6.0};

export type Interrogatorio = {
	cam?: Camara;
	tinta?: PoseTinta;
	/** brinquito de Doña Tinta, en cm */
	salta?: number;
	memo?: Partial<PoseMemo>;
	/** Memo corrido de su lugar, en pixeles */
	memoX?: number;
	niebla?: Partial<PoseNiebla>;
	/** linterna, 0 a 1, y a dónde apunta */
	luz?: number;
	foco?: [number, number];
	hora?: string;
	/** el virus, ya afuera del cajón: pies, tamaño y pose */
	virus?: PoseBicho & {x: number; y: number; s: number};
	/** hojas que van por el aire: x, y, giro y lo que dicen */
	vuelan?: {x: number; y: number; giro: number; dice: string[]; aplasta?: number}[];
};

const A = {memo: null as Capa | null, tinta: null as Capa | null, virus: null as Capa | null, niebla: null as Capa | null};
const capa = (k: keyof typeof A) => (A[k] ??= new Capa());

export function interrogatorio(x: X, t: number, q: Interrogatorio = {}) {
	const cam = q.cam ?? new Camara();
	const luz = q.luz ?? 1;
	const [fx, fy] = q.foco ?? [690, 1100];
	const f = cuarto();
	const directo = (fn: (x: X) => void) => {
		x.save();
		cam.pon(x);
		fn(x);
		x.restore();
	};

	// ------------------------------------------------ el cuarto
	pon(x, cam, f);
	directo((c) => en(c, 936, 600, 1, (p) => placa(p, 268), 0.03));
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#6a72b4';
	x.fillRect(0, 0, W, H);
	x.restore();
	directo((c) => circulo(c, cam, f, {x: fx, y: fy, rx: 540, ry: 660}, luz, '#ffe9b8'));
	directo((c) => {
		c.globalAlpha = 0.75 * luz * clamp(1.6 - Math.hypot(936 - fx, (600 - fy) * 0.8) / 520, 0.15, 1);
		en(c, 936, 600, 1, (p) => placa(p, 268), 0.03);
	});
	foquitos(x, cam, t);
	directo((c) => en(c, 366, 612, 1, (p) => reloj(p, q.hora ?? '8:45', 196)));

	// ------------------------------------------------ Memo, atrás de todo
	const mx = MEMO.x + (q.memoX ?? 0);
	directo((c) => piso(c, mx, MEMO.y + 4, 170, 24, 0.7));
	const cM = capa('memo');
	cM.abre(cam, [mx - 260, 560, 520, 1120], (c) =>
		en(c, mx, MEMO.y, MEMO.s, (p) =>
			memo(p, {boca: 'dientes', animo: -0.2, ojos: 1.1, cejas: 2.2, mira: [-0.7, 0.1], encoge: 3.6, manoI: [-27, -122], manoD: [25, -124], brazosAtras: true, cabeza: 0.06, tronco: 0.05, ...q.memo}),
		));
	cM.luz('multiply', 1, alumbra('#7c84ba', [{x: fx + 110, y: fy - 100, r: 580, color: '#ffeccb', lleno: 0.35}]));
	cM.orilla(-4.5, -2, '#fff0c4', 0.85 * luz, 1.2);
	cM.orilla(4, -1, '#8fb4ff', 0.5, 1);
	cM.sombra(x, 46, 6, '#140f3a', 0.5, 14);
	cM.pega(x);

	// ------------------------------------------------ Doña Tinta
	const salta = q.salta ?? 0;
	const ty = TINTA.y - salta * TINTA.s;
	directo((c) => piso(c, TINTA.x + 20, TINTA.y + 2, 290 - salta * 3, 34, 0.85));
	const cT = capa('tinta');
	const pose: PoseTinta = {abre: 0, ojos: 1.05, ceja: [2, 0.5], mira: [-0.45, 0.05], manoI: [-45, -62], giroI: 0.35, manoD: [47, -74], giroD: -0.75, pantalla: 'ERROR', ...q.tinta};
	cT.abre(cam, [TINTA.x - 560, 420, 1100, 1330], (c) => en(c, TINTA.x, ty, TINTA.s, (p) => impresora(p, pose)));
	cT.luz('multiply', 1, alumbra('#a6a8d2', luz > 0 ? [{x: fx - 90, y: fy + 60, r: 860, color: '#fffbf2', lleno: 0.7}] : []));
	cT.orilla(-5, -2, '#fff6d8', 0.9 * luz, 1.2);
	cT.orilla(5, -1, '#7fa8ff', 0.5, 1);
	cT.sombra(x, 60, 16, '#1a1146', 0.62, 16, 1.02);
	cT.pega(x);
	// foco rojo de aviso
	const alto = 58 + abertura(pose.abre) + 44;
	const g = (pose.cuerpo ?? 0) + (pose.cabeza ?? 0);
	const rojo: [number, number] = [TINTA.x + (23 * Math.cos(g) + 44 * Math.sin(g)) * TINTA.s, ty - (alto - 23 * Math.sin(g)) * TINTA.s];
	directo((c) => halo(c, rojo[0], rojo[1], 210, 210, pose.foco ?? '#ff3b4a', 0.85 * (pose.apagada ? 0 : pose.prende ?? 1), 0.35));

	// ------------------------------------------------ el virus, si ya se salió
	const v = q.virus;
	if (v) {
		directo((c) => piso(c, v.x, Math.max(v.y, TINTA.y + 30), 15 * v.s, 2.4 * v.s, 0.6));
		const cV = capa('virus');
		cV.abre(cam, [v.x - 24 * v.s, v.y - 36 * v.s, 48 * v.s, 42 * v.s], (c) => en(c, v.x, v.y, v.s, (p) => bicho(p, v)));
		cV.luz('multiply', 1, alumbra('#b4b2da', luz > 0 ? [{x: fx - 60, y: fy + 200, r: 760, color: '#fffaf0', lleno: 0.7}] : []));
		cV.orilla(-4, -2, '#ffe9ff', 0.8 * luz, 1.1);
		cV.orilla(4, -1, '#8fb4ff', 0.5, 1);
		cV.sombra(x, 26, 14, '#1a1146', 0.55, 14);
		cV.pega(x);
	}

	// ------------------------------------------------ hojas por el aire
	for (const v of q.vuelan ?? [])
		directo((c) => {
			c.translate(v.x, v.y);
			c.rotate(v.giro);
			c.scale(TINTA.s, TINTA.s * (v.aplasta ?? 1));
			hoja(c, 21, v.dice, -10);
		});

	// ------------------------------------------------ el Inspector y su linterna
	const pn: PoseNiebla = {linterna: [27, -122], apunta: -0.09, ceja: 1, tronco: 0.04, cabeza: 0.02, viento: 0.15, mira: [0.5, 0], abre: 0, ...q.niebla};
	const [ux, uy] = pn.linterna!;
	const ap = pn.apunta!;
	const pt: [number, number] = [NIEBLA.x + (ux + 6 + Math.cos(ap) * 21) * NIEBLA.s, NIEBLA.y + (uy - 3 + Math.sin(ap) * 21) * NIEBLA.s];
	if (luz > 0)
		directo((c) => {
			c.globalCompositeOperation = 'screen';
			c.filter = 'blur(8px)';
			c.fillStyle = lineal(c, pt[0], 0, pt[0] + 620, 0, [0, con('#fff0c0', 0.5 * luz)], [0.3, con('#ffe3a4', 0.25 * luz)], [0.7, con('#ffd88a', 0.08 * luz)], [1, con('#ffd88a', 0)]);
			c.fill(poli([[pt[0] - 4, pt[1] - 24], [fx + 210, fy - 630], [fx + 370, fy - 120], [fx + 210, fy + 460], [pt[0] - 4, pt[1] + 24]]));
		});
	directo((c) => piso(c, NIEBLA.x + 10, NIEBLA.y, 190, 26, 0.8));
	const cN = capa('niebla');
	cN.abre(cam, [-150, 520, 700, 1320], (c) => en(c, NIEBLA.x, NIEBLA.y, NIEBLA.s, (p) => niebla(p, pn)));
	cN.luz('multiply', 1, alumbra((c) => lineal(c, 0, 0, 520, 0, [0, '#7a86b8'], [0.45, '#a6aed4'], [1, '#f8ecd6']), []));
	cN.orilla(4.5, -1.5, '#ffeec2', 0.8 * luz, 1);
	cN.orilla(-4, -1, '#7fa8ff', 0.6, 1);
	cN.pega(x);
	if (luz > 0) directo((c) => halo(c, pt[0], pt[1], 150, 150, '#fff2c4', 0.95 * luz, 0.4));
	vineta(x, 0.75, 560, 1040);
}
