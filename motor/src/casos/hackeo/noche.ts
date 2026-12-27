import {type Camara, H, W} from '../../cine/luz';
import {azar, con, elipse, halo, lineal, mezcla, pieza, poli, radial, ruta, trazo, type X} from '../../cine/pincel';
import {texto} from '../caso4/cosas';
import {fondo, pon, todo} from '../caso4/lugares';

/* La noche del robo: el cielo con su luna, el banco por fuera, el mar y las ventanas a los tres países. */

const M = 120;
const caja = (x0: number, y0: number, w: number, h: number, r: number | number[] = 0) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
/** nube suave, con luz de luna por arriba */
function nube(x: X, cx: number, cy: number, s: number, semilla: number, alfa = 1, arriba = '#7f8fe0', abajo = '#2b2c78') {
	const r = azar(semilla);
	x.save();
	x.globalAlpha = alfa;
	const n = 7;
	const bolas = Array.from({length: n}, (_, i) => [cx + (i - (n - 1) / 2) * 62 * s, cy - (18 + r() * 46) * s * Math.sin(((i + 0.7) / n) * Math.PI), (46 + r() * 30) * s] as const);
	const p = new Path2D();
	for (const [a, b, c] of bolas) p.addPath(elipse(a, b, c * 1.16, c * 0.86));
	p.addPath(caja(cx - 215 * s, cy - 14 * s, 430 * s, 52 * s, 26 * s));
	x.fillStyle = lineal(x, 0, cy - 90 * s, 0, cy + 44 * s, [0, arriba], [0.55, mezcla(arriba, abajo, 0.62)], [1, abajo]);
	x.fill(p);
	x.save();
	x.clip(p);
	for (const [a, b, c] of bolas) {
		x.fillStyle = radial(x, a - c * 0.2, b - c * 0.42, c * 0.95, [0, 'rgba(222,230,255,.34)'], [1, 'rgba(222,230,255,0)']);
		x.fill(elipse(a, b, c * 1.16, c * 0.86));
	}
	x.restore();
	x.restore();
}
export const LUNA: [number, number, number] = [720, 520, 300];
/** cielo de noche con la luna grandota */
export const cieloLuna = () =>
	fondo('cieloLuna', (x) => {
		x.fillStyle = lineal(x, 0, -M, 0, H + M, [0, '#0c0f3c'], [0.4, '#232a7a'], [0.75, '#4a4aa6'], [1, '#7a62b8']);
		todo(x);
		const [lx, ly, lr] = LUNA;
		halo(x, lx, ly, 900, 860, '#8fa4ff', 0.5, 0.16);
		const r = azar(4);
		for (let i = 0; i < 190; i++) {
			const px = -M + r() * (W + M * 2);
			const py = -M + r() * 1300;
			if (Math.hypot(px - lx, py - ly) < lr + 30) continue;
			const g = 1 + r() * 2.6;
			x.fillStyle = con(r() < 0.8 ? '#ffffff' : '#ffe2a6', 0.25 + r() * 0.7);
			x.fill(elipse(px, py, g, g));
		}
		halo(x, lx, ly, lr * 1.6, lr * 1.6, '#fff2c8', 0.55, 0.4);
		const l = elipse(lx, ly, lr, lr);
		pieza(x, l, radial(x, lx - 80, ly - 90, lr * 1.5, [0, '#fffdf0'], [0.55, '#ffeebb'], [1, '#e8bb74']), (c) => {
			for (const [a, b, k] of [[-110, -60, 58], [60, -140, 40], [90, 60, 76], [-60, 120, 46], [-170, 80, 30], [10, -20, 26], [170, -60, 32]]) {
				c.fillStyle = 'rgba(206,154,86,.3)';
				c.fill(elipse(lx + a, ly + b, k, k * 0.92));
				c.fillStyle = 'rgba(255,250,224,.5)';
				c.fill(elipse(lx + a + k * 0.12, ly + b + k * 0.14, k * 0.86, k * 0.8));
			}
		});
	});
export const nubesLejos = () =>
	fondo('nubesLejos', (x) => {
		nube(x, 140, 380, 0.9, 3, 0.75);
		nube(x, 1010, 830, 1.1, 5, 0.8);
		nube(x, 250, 960, 1.3, 8, 0.85, '#8a90e6', '#3a3690');
	});
export const nubesCerca = () =>
	fondo('nubesCerca', (x) => {
		nube(x, 120, 1560, 2.1, 12, 1, '#9a96ea', '#40388e');
		nube(x, 900, 1690, 2.4, 14, 1, '#a08fe6', '#3c3186');
		nube(x, 520, 1890, 2.8, 17, 1, '#8f80dc', '#2f2872');
	});

/** edificios al fondo de la calle */
const ciudadNoche = () =>
	fondo('ciudadNoche', (x) => {
		const r = azar(19);
		for (let c = 0; c < 2; c++) for (let i = -1; i < 11; i++) {
			const w = 90 + r() * 90;
			const px = i * 112 + r() * 30 - 40 + c * 40;
			const h = (c ? 260 : 460) + r() * 260;
			const base = 1500;
			const col = c ? '#2a2a72' : '#3f3f96';
			x.fillStyle = lineal(x, 0, base - h, 0, base, [0, mezcla(col, '#6a6fd0', 0.25)], [1, mezcla(col, '#8a66b8', 0.35)]);
			x.fillRect(px, base - h, w, h);
			for (let a = 0; a < Math.floor(w / 24); a++) for (let b = 0; b < Math.floor(h / 40); b++) if (r() < 0.3) {
				x.fillStyle = con(r() < 0.75 ? '#ffd27a' : '#9fe0ff', 0.35 + r() * 0.5);
				x.fillRect(px + 10 + a * 24, base - h + 16 + b * 40, 11, 18);
			}
		}
	});
/** el banco: ocho columnas no caben, van seis. La puerta queda en (540, 1330) */
const banco = () =>
	fondo('bancoNoche', (x) => {
		// calle
		x.fillStyle = lineal(x, 0, 1480, 0, H + M, [0, '#3c3a86'], [0.3, '#2c2c6c'], [1, '#1c1b4a']);
		x.fillRect(-M, 1480, W + M * 2, H);
		x.fillStyle = 'rgba(160,170,255,.28)';
		x.fillRect(-M, 1480, W + M * 2, 5);
		const piedra = (y0: number, y1: number) => lineal(x, 0, y0, 0, y1, [0, '#c5c3ea'], [0.5, '#9f9ad2'], [1, '#6f68b0']);
		// cuerpo
		x.fillStyle = lineal(x, 0, 820, 0, 1400, [0, '#6a62b4'], [1, '#4b438e']);
		x.fillRect(150, 800, 780, 620);
		// ventanas prendidas entre columnas
		for (let i = 0; i < 5; i++) {
			const px = 262 + i * 139;
			if (i === 2) continue;
			for (const py of [880, 1090]) {
				const v = caja(px - 30, py, 60, 130, [30, 30, 4, 4]);
				x.fillStyle = lineal(x, 0, py, 0, py + 130, [0, '#ffe9a6'], [1, '#ffb04a']);
				x.fill(v);
				x.fillStyle = 'rgba(90,60,120,.65)';
				x.fillRect(px - 2.5, py, 5, 130);
				x.fillRect(px - 30, py + 62, 60, 5);
				halo(x, px, py + 66, 90, 120, '#ffc060', 0.35, 0.2);
			}
		}
		// puerta abierta con luz
		halo(x, 540, 1250, 240, 330, '#ffd070', 0.8, 0.2);
		const pu = caja(462, 1060, 156, 340, [78, 78, 0, 0]);
		pieza(x, pu, lineal(x, 0, 1060, 0, 1400, [0, '#fff6d0'], [0.6, '#ffd27a'], [1, '#ff9f3f']));
		x.strokeStyle = '#d9d5f6';
		x.lineWidth = 12;
		x.stroke(pu);
		for (const l of [-1, 1]) {
			const h = poli([[540 + l * 78, 1130], [540 + l * 128, 1108], [540 + l * 128, 1420], [540 + l * 78, 1400]]);
			pieza(x, h, lineal(x, 540 + l * 78, 0, 540 + l * 128, 0, [0, '#a86a3e'], [1, '#5c3440']));
		}
		// columnas
		for (let i = 0; i < 6; i++) {
			const px = 192 + i * 139;
			const c = caja(px - 27, 830, 54, 540, 4);
			pieza(x, c, lineal(x, px - 27, 0, px + 27, 0, [0, '#8a83c6'], [0.3, '#e4e2fb'], [0.62, '#aaa4dc'], [1, '#5f589f']), (d) => {
				d.fillStyle = 'rgba(60,50,130,.24)';
				for (const q of [-15, -5, 5, 15]) d.fillRect(px + q, 830, 3, 540);
			});
			x.fillStyle = piedra(806, 832);
			x.fill(caja(px - 38, 806, 76, 28, 5));
			x.fill(caja(px - 38, 1366, 76, 28, 5));
		}
		// escalones
		for (let i = 0; i < 4; i++) {
			x.fillStyle = lineal(x, 0, 1392 + i * 26, 0, 1420 + i * 26, [0, '#d2cff2'], [0.3, '#a39cd6'], [1, '#6c64ac']);
			x.fillRect(120 - i * 26, 1392 + i * 26, 840 + i * 52, 27);
		}
		// friso con el letrero
		const f = caja(118, 716, 844, 96, 4);
		pieza(x, f, piedra(716, 812));
		texto(x, 'BANCO', 540, 768, 84, '#4b3f8c');
		texto(x, 'BANCO', 540, 765, 84, '#fff3cf');
		// frontón
		const t = poli([[92, 716], [540, 520], [988, 716]]);
		pieza(x, t, piedra(520, 716), (c) => {
			c.fillStyle = 'rgba(70,58,140,.4)';
			c.fill(poli([[190, 696], [540, 548], [890, 696]]));
		});
		x.fillStyle = 'rgba(240,242,255,.75)';
		x.fill(trazo([[92, 716], [540, 521]], 9, 1, 1));
		x.fill(trazo([[540, 521], [988, 716]], 9, 1, 1));
	});
/** el banco de noche completo. hora: la del reloj del frente */
export function bancoDeNoche(x: X, cam: Camara, t: number, hora: [number, number] = [8, 36]) {
	pon(x, cam, cieloLuna(), 0.15);
	pon(x, new (cam.constructor as typeof Camara)(cam.x + 30 * Math.sin(t * 0.3), cam.y, cam.z, cam.g), nubesLejos(), 0.25);
	pon(x, cam, ciudadNoche(), 0.55);
	pon(x, cam, banco());
	// reloj del frente
	x.save();
	cam.pon(x);
	x.translate(540, 634);
	const c = elipse(0, 0, 66, 66);
	halo(x, 0, 0, 150, 150, '#ffe6a0', 0.6, 0.3);
	pieza(x, c, radial(x, -10, -16, 90, [0, '#fffdf0'], [0.7, '#fff0c4'], [1, '#d9b070']));
	x.strokeStyle = '#4b3f8c';
	x.lineWidth = 9;
	x.stroke(c);
	x.fillStyle = '#4b3f8c';
	for (let i = 0; i < 12; i++) {
		const g = (i / 12) * Math.PI * 2;
		x.fill(elipse(Math.sin(g) * 49, -Math.cos(g) * 49, i % 3 ? 2.6 : 4.6, i % 3 ? 2.6 : 4.6));
	}
	const g1 = ((hora[0] % 12) + hora[1] / 60) / 12 * Math.PI * 2;
	const g2 = (hora[1] / 60) * Math.PI * 2;
	x.fill(trazo([[0, 0], [Math.sin(g1) * 27, -Math.cos(g1) * 27]], 8, 1, 0.8));
	x.fill(trazo([[0, 0], [Math.sin(g2) * 42, -Math.cos(g2) * 42]], 5.4, 1, 0.7));
	x.fillStyle = '#c8284a';
	x.fill(elipse(0, 0, 6, 6));
	x.restore();
}

// ------------------------------------------------------------------ el mar
/** olas por capas. y: a qué altura van, sube: cuánto se mecen */
export function olas(x: X, t: number, y: number, capa: number) {
	const cols = [['#6f7ae0', '#2f3396'], ['#5560cc', '#23267c'], ['#3d46ac', '#171960']][capa];
	const v = [18, 34, 60][capa];
	const am = [10, 16, 26][capa];
	const p = new Path2D();
	p.moveTo(-M, H + M);
	for (let i = -M; i <= W + M; i += 12) p.lineTo(i, y + am * Math.sin((i + t * v * 4) * (0.012 - capa * 0.0024)) + am * 0.4 * Math.sin((i - t * v * 2) * 0.03));
	p.lineTo(W + M, H + M);
	pieza(x, p, lineal(x, 0, y - am, 0, y + 340, [0, cols[0]], [0.16, mezcla(cols[0], cols[1], 0.55)], [1, cols[1]]), (c) => {
		const r = azar(5 + capa);
		for (let i = 0; i < 26; i++) {
			const px = ((r() * (W + 240) + t * v * (r() < 0.5 ? 0.5 : 0.8)) % (W + 240)) - 120;
			c.fillStyle = `rgba(220,228,255,${0.1 + r() * 0.24})`;
			const w = 30 + r() * 90;
			c.fill(trazo([[px, y + 34 + r() * 260], [px + w / 2, y + 28 + r() * 260], [px + w, y + 34 + r() * 260]].map(([a], j, l) => [a, l[0][1] - (j === 1 ? 6 : 0)] as [number, number]), 3 + capa, 0.1, 0.1));
		}
	});
}

// ------------------------------------------------------------------ ventanas a tres países (S9)
const marco = (x: X, w: number, h: number, dentro: (c: X) => void) => {
	const c = caja(-w / 2, -h / 2, w, h, 26);
	x.save();
	x.shadowColor = 'rgba(8,6,40,.6)';
	x.shadowBlur = 34;
	x.shadowOffsetY = 16;
	x.fillStyle = '#fff3da';
	x.fill(caja(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 34));
	x.restore();
	x.save();
	x.clip(c);
	dentro(x);
	x.restore();
};
const VW = 960;
const VH = 356;
/** 0 Bangladés, 1 Nueva York, 2 Filipinas. Cada ventana mide 960 x 356 con el centro en (0,0) */
export function pais(x: X, i: number, t: number) {
	marco(x, VW, VH, (c) => {
		const cielos: [string, string, string][] = [['#ff9f6a', '#ffd38a', '#e86a7a'], ['#2f3fa0', '#7f7fe0', '#e09acc'], ['#5a2a86', '#c24a8c', '#ff9a6a']];
		const [a, b, d] = cielos[i];
		c.fillStyle = lineal(c, 0, -VH / 2, 0, VH / 2, [0, a], [0.6, b], [1, d]);
		c.fillRect(-VW / 2, -VH / 2, VW, VH);
		const r = azar(30 + i);
		if (i === 0) {
			// río con botes y palmeras, al atardecer
			c.fillStyle = '#fff0c0';
			c.fill(elipse(-250, 24, 74, 74));
			halo(c, -250, 24, 200, 200, '#fff0c0', 0.6, 0.3);
			for (let k = 0; k < 16; k++) {
				const w = 40 + r() * 50;
				c.fillStyle = mezcla('#b04a7a', '#7a3472', r());
				const h = 40 + r() * 100;
				c.fillRect(-490 + k * 64, 60 - h, w, h);
			}
			c.fillStyle = lineal(c, 0, 58, 0, VH / 2, [0, '#ffb27a'], [1, '#a8486e']);
			c.fillRect(-VW / 2, 58, VW, 140);
			c.fillStyle = 'rgba(255,240,200,.6)';
			for (let k = 0; k < 12; k++) c.fill(trazo([[-250 + (r() - 0.5) * 150, 70 + k * 9], [-250 + (r() - 0.5) * 150 + 50, 70 + k * 9]], 3, 0.2, 0.2));
			const bx = -330 + 12 * Math.sin(t);
			c.fillStyle = '#4a1e46';
			c.fill(ruta([[bx - 66, 112, 0.8], [bx - 40, 132], [bx + 40, 132], [bx + 74, 104, 0.8], [bx + 34, 120]]));
			c.fill(ruta([[bx - 30, 120], [bx - 22, 92], [bx + 18, 92], [bx + 26, 120]]));
			for (const [px, s] of [[-452, 1], [-404, 0.8]]) {
				c.fill(trazo([[px, 180], [px + 6, 90], [px + 22 * s, 6]], 11 * s, 1, 0.7));
				for (let k = 0; k < 7; k++) {
					const g = -Math.PI + (k / 6) * Math.PI + 0.04 * Math.sin(t * 2 + k);
					c.fill(trazo([[px + 22 * s, 6], [px + 22 * s + Math.cos(g) * 40 * s, 6 + Math.sin(g) * 34 * s - 8], [px + 22 * s + Math.cos(g) * 84 * s, 26 + Math.sin(g) * 26 * s]], 11 * s, 0.9, 0.05));
				}
			}
		} else if (i === 1) {
			// rascacielos con sus ventanas apagadas
			for (let f = 0; f < 2; f++) for (let k = 0; k < 15; k++) {
				const w = 46 + r() * 40;
				const px = -500 + k * 70 + f * 26;
				const h = (f ? 90 : 170) + r() * (f ? 110 : 150);
				const col = f ? '#1f2468' : '#4a4fb0';
				c.fillStyle = lineal(c, 0, VH / 2 - h, 0, VH / 2, [0, col], [1, mezcla(col, '#b070b0', 0.4)]);
				c.fillRect(px, VH / 2 - h, w, h);
				if (r() < 0.4) c.fillRect(px + w / 2 - 2, VH / 2 - h - 34, 4, 36);
				for (let q = 0; q < 14; q++) if (r() < 0.6) {
					c.fillStyle = `rgba(255,226,150,${0.2 + r() * 0.4})`;
					c.fillRect(px + 7 + Math.floor(r() * 4) * 11, VH / 2 - h + 12 + Math.floor(r() * 12) * 18, 6, 10);
				}
			}
			c.fillStyle = '#1a1e5c';
			c.fill(poli([[-432, 180], [-432, -60], [-404, -96], [-404, -150], [-400, -150], [-400, -96], [-372, -60], [-372, 180]]));
		} else {
			// feriado: farolitos de año nuevo lunar
			for (let k = 0; k < 15; k++) {
				const w = 60 + r() * 50;
				const h = 40 + r() * 90;
				c.fillStyle = mezcla('#5a1f6a', '#3a1658', r());
				c.fillRect(-500 + k * 70, VH / 2 - h, w, h);
			}
			for (const [px, py, s] of [[-430, -70, 0.8], [-330, -20, 1.05], [-210, -86, 0.7], [-120, -40, 0.62]]) {
				c.save();
				c.translate(px, -VH / 2);
				c.rotate(0.05 * Math.sin(t * 2 + px));
				c.fillStyle = 'rgba(255,220,150,.7)';
				c.fillRect(-1.5, 0, 3, py + VH / 2 - 40 * s);
				c.translate(0, py + VH / 2);
				halo(c, 0, 0, 120 * s, 110 * s, '#ff8a3a', 0.6, 0.3);
				const l = elipse(0, 0, 50 * s, 40 * s);
				pieza(c, l, radial(c, 0, -4, 60 * s, [0, '#ffd070'], [0.4, '#ff5a3a'], [1, '#b0182c']), (e) => {
					e.strokeStyle = 'rgba(120,10,30,.4)';
					e.lineWidth = 3 * s;
					for (const q of [14, 32]) e.stroke(elipse(0, 0, q * s, 40 * s));
				});
				c.fillStyle = '#ffd36a';
				c.fill(caja(-20 * s, -46 * s, 40 * s, 10 * s, 3));
				c.fill(caja(-20 * s, 36 * s, 40 * s, 10 * s, 3));
				for (let q = -2; q <= 2; q++) c.fillRect(q * 7 * s - 1.5, 46 * s, 3, 26 * s);
				c.restore();
			}
			// cohetes de colores
			for (let k = 0; k < 3; k++) {
				const f = (t * 0.7 + k / 3) % 1;
				const px = [-20, 60, -270][k];
				const py = [-110, -40, 40][k];
				for (let q = 0; q < 12; q++) {
					const g = (q / 12) * Math.PI * 2;
					const rr = 70 * (1 - (1 - f) ** 3);
					c.fillStyle = con(['#ffe27a', '#8ff0ff', '#ffa0d8'][k], (1 - f) * 0.9);
					c.fill(elipse(px + Math.cos(g) * rr, py + Math.sin(g) * rr + 22 * f * f, 4.4, 4.4));
				}
			}
		}
		// sombra a la derecha, donde van el letrero y el teléfono
		c.fillStyle = lineal(c, -60, 0, VW / 2, 0, [0, 'rgba(24,14,70,0)'], [0.45, 'rgba(24,14,70,.5)'], [1, 'rgba(24,14,70,.72)']);
		c.fillRect(-VW / 2, -VH / 2, VW, VH);
	});
}
