import {Calle, CAM, DISCO, H, lluvia, salpica, W} from './calle';
import {azar, baña, clamp, con, grano, halo, Hoja, lerp, lineal, mezcla, orilla, poli, radial, silueta, suave, type X} from './pincel';
import {memo, type PoseMemo} from './memo';
import {niebla, type PoseNiebla} from './niebla';
import {copa, paquete, pataEncima, pickles, type PosePickles} from './pickles';

/* Cartel del Caso 4 con el estilo película: la calle, la linterna, Memo atrapado en la luz y Pickles con el paquete. */

type Sitio = {x: number; y: number; s: number};
const INSPECTOR: Sitio = {x: 214, y: 1770, s: 5.62};
const MEMO: Sitio = {x: 829, y: 1764, s: 5.62};
const PERRO: Sitio = {x: 462, y: 1838, s: 6.0};
const PAQUETE = {x: 37.5, y: 0};

/** qué está pasando en la escena; sin nada es el cartel terminado */
export type Momento = {
	/** linterna: 0 apagada, 1 prendida */
	luz?: number;
	/** 0: la sombra copia a Memo. 1: la sombra ya levantó la copa */
	copa?: number;
	memo?: Partial<PoseMemo>;
	niebla?: Partial<PoseNiebla>;
	perro?: PosePickles;
	/** acercamiento de la cámara y el punto que se queda en su lugar */
	zoom?: number;
	foco?: [number, number];
};

const en = (x: X, p: Sitio, fn: (x: X) => void) => {
	x.save();
	x.translate(p.x, p.y);
	x.scale(p.s, p.s);
	fn(x);
	x.restore();
};

/** gotas que revientan sobre sombreros y hombros. Puntos en centímetros del personaje */
const MOJA: [Sitio, [number, number][]][] = [
	[INSPECTOR, [[-12, -196], [-4, -201], [6, -199], [14, -196], [20, -183], [27, -180], [-19, -183], [-20, -150], [-26, -140], [-31, -128], [22, -149], [28, -140], [40, -146], [56, -147]]],
	[MEMO, [[-10, -159], [-3, -164], [5, -166], [12, -161], [-22, -120], [18, -121], [-31, -139], [38, -138]]],
	[PERRO, [[-9, -79], [-3, -72], [5, -74], [12, -73], [18, -80], [-14, -42], [-20, -28], [27, -51], [48, -52]]],
];
function gotas(x: X, t: number) {
	x.save();
	x.globalCompositeOperation = 'screen';
	x.lineCap = 'round';
	MOJA.forEach(([p, ps], j) =>
		ps.forEach(([gx, gy], i) => {
			const r = azar(j * 97 + i * 13 + 5);
			const cada = 0.32 + r() * 0.4;
			const u = t / cada + r() * 5;
			const k = u % 1;
			if (k > 0.55) return;
			const q = azar(Math.floor(u) * 31 + i + j * 50);
			const px = p.x + (gx + (q() - 0.5) * 7) * p.s;
			const py = p.y + gy * p.s;
			const b = 1 - k / 0.55;
			x.strokeStyle = con('#eaf6f6', 0.75 * b);
			x.lineWidth = 2;
			for (let m = 0; m < 4; m++) {
				const a = -Math.PI * (0.14 + 0.24 * m) + (q() - 0.5) * 0.4;
				const d = 5 + 24 * k;
				x.beginPath();
				x.moveTo(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.8 + 18 * k * k);
				x.lineTo(px + Math.cos(a) * (d + 6), py + Math.sin(a) * (d + 6) * 0.8 + 18 * k * k);
				x.stroke();
			}
		}),
	);
	x.restore();
}

export class Cartel {
	private pelicula = grano(320, 9, 0.6);
	private calle = new Calle();
	private hI = new Hoja(W, H);
	private hM = new Hoja(W, H);
	private hS = new Hoja(W, H);
	private hP = new Hoja(W, H);
	private ref = new Hoja(W, H);
	private hPared = new Hoja(W, H);
	private toma = new Hoja(W, H);
	pinta(x: X, t: number, q: Momento = {}) {
		const z = q.zoom ?? 1;
		if (z <= 1.0005) this.escena(x, t, q);
		else {
			this.escena(this.toma.limpia().x, t, q);
			const [fx, fy] = q.foco ?? [W / 2, H / 2];
			x.setTransform(1, 0, 0, 1, 0, 0);
			x.imageSmoothingQuality = 'high';
			x.drawImage(this.toma.c, fx * (1 - z), fy * (1 - z), W * z, H * z);
		}
		// viñeta
		x.save();
		x.globalCompositeOperation = 'multiply';
		x.translate(W / 2, 1060);
		x.scale(1, 1.55);
		x.fillStyle = radial(x, 0, 0, 760, [0, '#ffffff'], [0.66, '#f4f3f5'], [0.88, '#b4b6c8'], [1, '#7d819c']);
		x.fillRect(-W, -H, W * 2, H * 2);
		x.restore();
	}
	/** cielo más oscuro para que se lea el título */
	cielo(x: X, k = 1) {
		x.fillStyle = lineal(x, 0, 0, 0, 700, [0, con('#050914', 0.75 * k)], [0.6, con('#050914', 0.42 * k)], [1, con('#050914', 0)]);
		x.fillRect(0, 0, W, 700);
	}
	private escena(x: X, t: number, q: Momento) {
		const luz = q.luz ?? 1;
		const viento = 0.5 + 0.5 * Math.sin(t * 1.7) + 0.2 * Math.sin(t * 4.3);
		const pn: PoseNiebla = {viento, tronco: 0.035 + 0.006 * Math.sin(t * 1.4), cabeza: 0.03, linterna: [42, -139], apunta: -0.06, ceja: 1, ...q.niebla};
		const pm: PoseMemo = {mira: [-0.75, -0.05], encoge: 2.6 + 0.3 * Math.sin(t * 9), cabeza: 0.02, tronco: 0.07, cadera: [-3, 2.5], rodillaI: [-6.5, -36], rodillaD: [8, -37], pieI: [-15, 0, 0], pieD: [15, 0, 0], brazosAtras: true, manoI: [-32, -117], manoD: [31, -116], giroI: 0.06, giroD: -0.06, viento: viento * 1.4, ...q.memo};
		const {calle} = this;

		// ================= luces sobre cada personaje
		const hM = this.hM.limpia();
		en(hM.x, MEMO, (c) => memo(c, pm));
		baña(hM, 'multiply', 1, (c) => {
			c.fillStyle = mezcla('#28304e', '#46517a', luz);
			c.fillRect(0, 0, W, H);
			c.globalCompositeOperation = 'lighten';
			c.globalAlpha = luz;
			c.fillStyle = radial(c, 800, 1010, 620, [0, '#fff8e6'], [0.42, '#fff0cf'], [0.6, '#d9c0a4'], [0.8, '#7f7c93'], [1, '#46517a']);
			c.fillRect(0, 0, W, H);
			c.globalAlpha = 1;
			c.globalCompositeOperation = 'source-over';
			c.fillStyle = radial(c, 690, 1740, 330, [0, con('#ffd68a', 0.85)], [0.5, con('#e0a35a', 0.45)], [1, con('#8a6a5a', 0)]);
			c.fillRect(300, 1350, 700, 570);
		});
		if (luz > 0) orilla(hM, -4.5, -1.5, '#fff3cc', 0.85 * luz, 1.2);
		orilla(hM, 3.4, -1, '#7fb0c4', 0.4, 0.8);

		const hI = this.hI.limpia();
		en(hI.x, INSPECTOR, (c) => niebla(c, pn));
		baña(hI, 'multiply', 1, (c) => {
			c.fillStyle = lineal(c, 60, 0, 600, 0, [0, '#7583a8'], [0.42, '#a2a8bf'], [0.62, mezcla('#8f97b4', '#f0dcc0', luz)], [1, mezcla('#8a93b4', '#fff1d4', luz)]);
			c.fillRect(0, 0, W, H);
			c.globalCompositeOperation = 'multiply';
			c.fillStyle = lineal(c, 0, 900, 0, 1780, [0, '#ffffff'], [0.45, '#aab0c8'], [1, '#6d7798']);
			c.fillRect(0, 0, W, H);
			c.globalCompositeOperation = 'source-over';
			c.fillStyle = radial(c, 560, 1740, 380, [0, con('#ffd68a', 0.7)], [0.5, con('#d99a55', 0.35)], [1, con('#8a6a5a', 0)]);
			c.fillRect(150, 1350, 700, 570);
		});
		orilla(hI, -4, -1.5, (c) => {
			c.fillStyle = lineal(c, 0, 600, 0, 1780, [0, '#ffe0a0'], [0.4, '#ffcb7a'], [1, '#6f8ea8']);
			c.fillRect(0, 0, W, H);
		}, 0.62, 0.8);
		orilla(hI, 4, -1, '#ffe6b4', 0.12 + 0.56 * luz, 0.8);

		const hP = this.hP.limpia();
		en(hP.x, PERRO, (c) => {
			pickles(c, {cola: Math.sin(t * 9) * 0.6, cabeza: 0.09 + 0.02 * Math.sin(t * 1.3), mira: [0.05, 0], orejas: 1, ...q.perro});
			c.save();
			c.translate(PAQUETE.x, PAQUETE.y);
			paquete(c);
			c.restore();
			pataEncima(c);
		});
		const oro = {x: PERRO.x + (PAQUETE.x + 2) * PERRO.s, y: PERRO.y - 40 * PERRO.s};
		baña(hP, 'multiply', 1, (c) => {
			c.fillStyle = lineal(c, 180, 0, 700, 0, [0, '#66759c'], [0.5, '#a5a8b8'], [1, '#e8cf9f']);
			c.fillRect(0, 0, W, H);
			c.globalCompositeOperation = 'lighten';
			c.fillStyle = radial(c, oro.x, oro.y, 330, [0, '#fffbe8'], [0.35, '#fff0c6'], [0.62, '#e8cba0'], [1, con('#8f8fa0', 0)]);
			c.fillRect(0, 0, W, H);
		});
		orilla(hP, -3.6, -1.8, '#9fd0e0', 0.52, 0.8);
		orilla(hP, 3.4, -1.2, '#ffd873', 0.7, 0.8);

		// ================= se arma la escena
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalAlpha = 1;
		x.globalCompositeOperation = 'source-over';
		x.drawImage(calle.fondo.c, 0, 0);
		if (luz < 1) {
			x.globalAlpha = 1 - luz;
			x.drawImage(calle.paredSin.c, 0, 0);
			x.globalAlpha = 1;
		}
		calle.neblina(x, t, 760, 420, 0.2, 16);

		// la sombra de Memo en la pared... que saca la copa cuando nadie la ve
		if (luz > 0) {
			const k = q.copa ?? 1;
			const hS = this.hS.limpia();
			const mD = pm.manoD!;
			const guarda: [number, number] = [13, -98];
			const arriba: [number, number] = [17, -160];
			const u = suave(clamp(k / 0.34));
			const v = suave(clamp((k - 0.34) / 0.66));
			const curva = (i: 0 | 1) => (1 - v) * (1 - v) * guarda[i] + 2 * v * (1 - v) * [48, -128][i] + v * v * arriba[i];
			const mano: [number, number] = k < 0.34 ? [lerp(mD[0], guarda[0], u), lerp(mD[1], guarda[1], u)] : [curva(0), curva(1)];
			en(hS.x, {x: MEMO.x + 46, y: MEMO.y - 2, s: MEMO.s * 1.06}, (c) => memo(c, {...pm, boca: 'dientes', tronco: lerp(pm.tronco!, 0.05, k), cabeza: lerp(pm.cabeza!, -0.1, k), brazosAtras: false, manoD: mano, formaD: k > 0.25 ? 'agarra' : 'abierta', giroD: lerp(pm.giroD!, 0.05, k), enD: k <= 0.34 ? undefined : (e) => {
				e.save();
				e.translate(0, -5);
				e.rotate(-0.02 + (1 - v) * 0.5);
				e.scale(1, 0.98);
				copa(e);
				e.restore();
			}}));
			const som = silueta(hS, '#000', 2.2);
			const pared = this.hPared.limpia();
			pared.x.globalCompositeOperation = 'source-over';
			pared.x.drawImage(calle.paredSin.c, 0, 0);
			pared.x.fillStyle = 'rgba(70,40,24,.22)';
			pared.x.globalCompositeOperation = 'source-atop';
			pared.x.fillRect(0, 0, W, H);
			pared.x.globalCompositeOperation = 'destination-in';
			pared.x.drawImage(som.c, 0, 0);
			pared.x.globalCompositeOperation = 'source-over';
			x.globalAlpha = 0.9 * luz;
			x.drawImage(pared.c, 0, 0);
			x.globalAlpha = 1;
		}

		// reflejos en el piso mojado
		const ref = this.ref.limpia();
		for (const [h, y] of [[hI, INSPECTOR.y - 4], [hM, MEMO.y - 4], [hP, PERRO.y - 3]] as [Hoja, number][]) {
			ref.x.save();
			ref.x.beginPath();
			ref.x.rect(0, y - 40, W, H - y + 40);
			ref.x.clip();
			ref.x.translate(0, y * 2);
			ref.x.scale(1, -1);
			for (let i = 0; i < 5; i++) {
				ref.x.globalAlpha = 0.34;
				ref.x.drawImage(h.c, 0, -i * 5);
			}
			ref.x.restore();
		}
		ref.x.globalCompositeOperation = 'destination-in';
		ref.x.drawImage(calle.mojado.c, 0, 0);
		x.save();
		x.globalAlpha = 1;
		x.drawImage(ref.c, 0, 0);
		x.restore();
		// charco de luz dorada debajo del paquete
		halo(x, oro.x, PERRO.y + 14, 460, 110, '#ffb84a', 0.95, 0.6);
		salpica(x, t, 70, 5, '#e6f1f0', 0.55, 1360, 1852);
		// sombras donde pisan
		x.save();
		x.globalCompositeOperation = 'multiply';
		for (const [px, py, rx, ry, a] of [[INSPECTOR.x + 14, INSPECTOR.y, 150, 20, 0.8], [MEMO.x, MEMO.y, 150, 19, 0.8], [PERRO.x - 40, PERRO.y, 150, 17, 0.75], [oro.x, PERRO.y + 2, 118, 13, 0.7]]) {
			x.save();
			x.translate(px, py);
			x.scale(rx, ry);
			x.fillStyle = radial(x, 0, 0, 1, [0, con('#04060e', a)], [0.55, con('#04060e', a * 0.6)], [1, con('#04060e', 0)]);
			x.fillRect(-1, -1, 2, 2);
			x.restore();
		}
		x.restore();

		// punta de la linterna, ya con la inclinación del cuerpo
		const [mx, my] = pn.linterna!;
		const a = pn.tronco!;
		const lx = mx + 6 + 21;
		const ly = my - 3 + 96 - 1.4;
		const pt: [number, number] = [INSPECTOR.x + (Math.cos(a) * lx - Math.sin(a) * ly) * INSPECTOR.s, INSPECTOR.y + (Math.sin(a) * lx + Math.cos(a) * ly - 96) * INSPECTOR.s];
		const rayo = (f0: number) => {
			const fuerza = f0 * luz;
			if (fuerza <= 0) return;
			x.save();
			x.globalCompositeOperation = 'screen';
			x.filter = 'blur(7px)';
			x.fillStyle = lineal(x, pt[0], 0, DISCO.x + 60, 0, [0, con('#fff0c0', fuerza)], [0.3, con('#ffe3a4', fuerza * 0.6)], [0.7, con('#ffd88a', fuerza * 0.22)], [1, con('#ffd88a', fuerza * 0.06)]);
			x.fill(poli([[pt[0] - 4, pt[1] - 26], [DISCO.x - 40, DISCO.y - DISCO.ry * 0.97], [DISCO.x + 60, DISCO.y], [DISCO.x - 40, DISCO.y + DISCO.ry * 0.97], [pt[0] - 4, pt[1] + 26]]));
			x.filter = 'none';
			x.restore();
		};
		rayo(0.55);
		x.drawImage(hM.c, 0, 0);
		rayo(0.4);
		// lluvia que cae entre los personajes
		const enRayo = (px: number, py: number) => {
			const q = clamp((px - pt[0]) / (DISCO.x - pt[0]));
			const m = pt[1] + (DISCO.y - pt[1]) * q;
			const r = 24 + (DISCO.ry - 24) * q;
			return luz > 0.5 && px > pt[0] && Math.abs(py - m) < r ? 1 : 0.3 + 0.35 * suave(1 - Math.hypot(px - CAM.x, py - 900) / 620);
		};
		lluvia(x, t, 520, 3, 52, 1.5, 1500, '#d5e6e8', 0.42, enRayo);
		x.drawImage(hI.c, 0, 0);
		if (luz > 0) halo(x, pt[0], pt[1], 150, 150, '#fff2c4', 0.95 * luz, 0.4);
		// rayos que salen del paquete
		x.save();
		x.globalCompositeOperation = 'screen';
		x.filter = 'blur(5px)';
		x.translate(oro.x + 6, oro.y + 40);
		for (let i = 0; i < 9; i++) {
			const g = -Math.PI / 2 + (i - 4) * 0.3 + 0.05 * Math.sin(t * 0.8 + i);
			const l = 250 + 60 * Math.sin(i * 2.3 + t * 1.1);
			x.fillStyle = radial(x, 0, 0, l, [0, con('#ffe8a0', 0.7)], [0.5, con('#ffc04a', 0.24)], [1, con('#ffb040', 0)]);
			x.fill(poli([[0, 0], [Math.cos(g - 0.055) * l, Math.sin(g - 0.055) * l], [Math.cos(g + 0.055) * l, Math.sin(g + 0.055) * l]]));
		}
		x.filter = 'none';
		x.restore();
		x.drawImage(hP.c, 0, 0);
		halo(x, oro.x, oro.y + 8, 330, 290, '#ffc65a', 0.62, 0.45);
		// destellos en la copa
		for (const [dx, dy, r, f] of [[-34, -26, 30, 0], [46, 2, 22, 1.7]] as [number, number, number, number][]) {
			const b = 0.55 + 0.45 * Math.sin(t * 3 + f);
			x.save();
			x.globalCompositeOperation = 'screen';
			x.translate(oro.x + dx, oro.y + dy);
			x.fillStyle = con('#fffbe0', b);
			for (const g of [0, Math.PI / 2]) {
				x.rotate(g);
				x.fill(poli([[-r, 0], [0, -r * 0.09], [r, 0], [0, r * 0.09]]));
			}
			x.restore();
		}
		gotas(x, t);
		// lluvia de adelante: grande y desenfocada
		calle.neblina(x, t * 1.6 + 30, 1420, 420, 0.13, 30);
		lluvia(x, t, 70, 77, 150, 3, 2600, '#dbe9ea', 0.26, undefined, 1.6);
	}
	/** último paso, encima del título: grano de película */
	revela(x: X, t: number) {
		const r = azar(Math.floor(t * 24) + 11);
		const dx = Math.floor(r() * 320);
		const dy = Math.floor(r() * 320);
		x.save();
		x.globalCompositeOperation = 'overlay';
		x.globalAlpha = 0.1;
		for (let j = -dy; j < H; j += 320) for (let i = -dx; i < W; i += 320) x.drawImage(this.pelicula.c, i, j);
		x.restore();
	}
}
