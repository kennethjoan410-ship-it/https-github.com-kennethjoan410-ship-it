import {type Camara, H, W} from '../../cine/luz';
import {azar, clamp, con, elipse, halo, lerp, lineal, mezcla, pieza, poli, radial, type X} from '../../cine/pincel';
import {fondo, todo} from '../caso4/lugares';

/* Por dentro de la computadora: una ciudad de luces donde los servidores son edificios y los datos van por las calles. */

const M = 120;
/** punto de fuga: ahí se juntan todas las calles */
export const FUGA: [number, number] = [540, 1040];
const NEON = ['#39e6ff', '#ff62c0', '#9a86ff', '#5cf2bd'];
const caja = (x0: number, y0: number, w: number, h: number, r: number | number[] = 0) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
/** hacia el punto de fuga */
const lejos = (p: [number, number], k: number): [number, number] => [lerp(p[0], FUGA[0], k), lerp(p[1], FUGA[1], k)];

/** servidor alto como edificio: frente con repisas de luces y un costado que se va al fondo */
function torre(x: X, x0: number, base: number, w: number, h: number, semilla: number, hondo = 0.2, claro = 1) {
	const r = azar(semilla);
	const y0 = base - h;
	const l = x0 + w / 2 < FUGA[0] ? 1 : -1;
	const bx = l > 0 ? x0 + w : x0;
	const lado = poli([[bx, y0], lejos([bx, y0], hondo), lejos([bx, base], hondo), [bx, base]]);
	const c1 = NEON[Math.floor(r() * 4)];
	pieza(x, lado, lineal(x, bx, 0, lejos([bx, 0], hondo)[0], 0, [0, mezcla('#2a1a72', '#5a37b8', 0.4 * claro)], [1, mezcla('#3a1c86', '#c04ab4', 0.55 * claro)]), (c) => {
		// rayitas de luz en el costado
		for (let y = y0 + 40; y < base - 20; y += 58) {
			const [ax, ay] = lejos([bx, y], 0.02);
			const [cx, cy] = lejos([bx, y], hondo * 0.9);
			c.strokeStyle = con(r() < 0.6 ? c1 : '#ff9ade', 0.25 + 0.3 * r());
			c.lineWidth = 4;
			c.beginPath();
			c.moveTo(ax, ay);
			c.lineTo(cx, cy);
			c.stroke();
		}
	});
	const f = caja(x0, y0, w, h, 6);
	pieza(x, f, lineal(x, 0, y0, 0, base, [0, mezcla('#17124e', '#352a8e', 0.5 * claro)], [0.7, mezcla('#120d40', '#2a1f78', 0.5 * claro)], [1, '#0d0a30']), (c) => {
		const alto = Math.max(34, w * 0.17);
		for (let y = y0 + alto * 0.5, i = 0; y + alto < base - 6; y += alto * 1.24, i++) {
			const e = caja(x0 + w * 0.07, y, w * 0.86, alto, alto * 0.16);
			c.fillStyle = lineal(c, 0, y, 0, y + alto, [0, 'rgba(120,120,240,.34)'], [0.2, 'rgba(70,64,190,.3)'], [1, 'rgba(20,16,80,.5)']);
			c.fill(e);
			const col = r() < 0.62 ? c1 : NEON[Math.floor(r() * 4)];
			const modo = r();
			if (modo < 0.55) {
				// barra de luz que mide cuánto trabaja
				const lar = w * (0.18 + r() * 0.42);
				c.fillStyle = con(col, 0.2);
				c.fill(caja(x0 + w * 0.13, y + alto * 0.36, w * 0.62, alto * 0.26, alto * 0.13));
				c.save();
				c.shadowColor = col;
				c.shadowBlur = 16;
				c.fillStyle = mezcla(col, '#ffffff', 0.35);
				c.fill(caja(x0 + w * 0.13, y + alto * 0.36, lar, alto * 0.26, alto * 0.13));
				c.restore();
			} else if (modo < 0.9) {
				for (let k = 0; k < 9; k++) if (r() < 0.75) {
					c.fillStyle = con(r() < 0.8 ? col : '#ffd27a', 0.35 + r() * 0.6);
					c.fill(caja(x0 + w * (0.13 + k * 0.074), y + alto * 0.32, w * 0.045, alto * 0.36, 3));
				}
			}
			c.fillStyle = r() < 0.7 ? '#7dffcf' : '#ffb45c';
			c.fill(elipse(x0 + w * 0.86, y + alto * 0.5, alto * 0.11, alto * 0.11));
		}
	});
	// orilla de luz arriba y en la esquina
	x.save();
	x.shadowColor = c1;
	x.shadowBlur = 22;
	x.strokeStyle = con(mezcla(c1, '#ffffff', 0.45), 0.85 * claro);
	x.lineWidth = 5;
	x.beginPath();
	x.moveTo(l > 0 ? x0 + 4 : x0 + w - 4, y0);
	x.lineTo(bx, y0);
	x.lineTo(bx, base);
	x.stroke();
	x.restore();
}

/** cielo morado, resplandor y edificios de muy lejos */
export const cieloRed = () =>
	fondo('cieloRed', (x) => {
		const [fx, fy] = FUGA;
		x.fillStyle = lineal(x, 0, -M, 0, H + M, [0, '#080420'], [0.3, '#1a0b4c'], [0.5, '#4a1a86'], [0.545, '#a83aa0'], [0.56, '#25105e'], [1, '#080522']);
		todo(x);
		halo(x, fx, fy, 760, 330, '#ff5cc0', 0.75, 0.2);
		halo(x, fx, fy - 10, 420, 120, '#ffd2f2', 0.8, 0.2);
		const r = azar(8);
		// ceros y unos flotando, muy tenues
		x.textAlign = 'center';
		for (let i = 0; i < 90; i++) {
			x.font = `400 ${22 + r() * 26}px 'Special Elite'`;
			x.fillStyle = con(r() < 0.5 ? '#8fd8ff' : '#e6a8ff', 0.07 + r() * 0.2);
			x.fillText(r() < 0.5 ? '0' : '1', -80 + r() * 1240, 60 + r() * 860);
		}
		// la ciudad a lo lejos
		for (let i = 0; i < 46; i++) {
			const w = 22 + r() * 46;
			const px = -100 + i * 28 + r() * 12;
			const h = 60 + r() * 250 * (0.5 + Math.abs(px - fx) / 760);
			const col = mezcla('#5a2690', '#2a1266', r());
			x.fillStyle = lineal(x, 0, fy - h, 0, fy + 6, [0, col], [1, '#b04aa8']);
			x.fillRect(px, fy - h, w, h + 6);
			for (let k = 0; k < 9; k++) if (r() < 0.7) {
				x.fillStyle = con(NEON[Math.floor(r() * 4)], 0.35 + r() * 0.5);
				x.fillRect(px + 4 + r() * (w - 14), fy - h + 8 + r() * (h - 20), 5 + r() * 6, 3.4);
			}
		}
	});

/** el piso de circuitos con sus calles */
const CALLES = [-7, -5, -3.4, -2, -1, 0, 1, 2, 3.4, 5, 7];
export const pisoRed = () =>
	fondo('pisoRed', (x) => {
		const [fx, fy] = FUGA;
		x.fillStyle = lineal(x, 0, fy, 0, H + M, [0, '#5a1f86'], [0.12, '#2a1166'], [0.5, '#120a3e'], [1, '#090522']);
		x.fillRect(-M, fy, W + M * 2, H + M - fy);
		for (let i = 0; i < 15; i++) {
			const y = fy + (H + M - fy) * ((i + 0.5) / 15) ** 2.2;
			x.fillStyle = `rgba(140,110,255,${0.1 + 0.25 * (i / 15)})`;
			x.fillRect(-M, y, W + M * 2, 1 + i * 0.32);
		}
		for (const k of CALLES) {
			const col = NEON[Math.abs(Math.round(k * 2)) % 4];
			const bx = fx + k * 190;
			const an = 13;
			x.save();
			x.globalCompositeOperation = 'screen';
			x.filter = 'blur(12px)';
			x.fillStyle = lineal(x, 0, fy, 0, H + M, [0, con(col, 0.75)], [0.4, con(col, 0.45)], [1, con(col, 0.3)]);
			x.fill(poli([[fx + k * 3 - 1, fy], [fx + k * 3 + 1, fy], [bx + an * 2.4, H + M], [bx - an * 2.4, H + M]]));
			x.filter = 'none';
			x.fillStyle = lineal(x, 0, fy, 0, H + M, [0, con('#ffffff', 0.7)], [0.3, con(mezcla(col, '#ffffff', 0.4), 0.7)], [1, con(col, 0.55)]);
			x.fill(poli([[fx + k * 3 - 0.6, fy], [fx + k * 3 + 0.6, fy], [bx + an * 0.45, H + M], [bx - an * 0.45, H + M]]));
			x.restore();
		}
		x.fillStyle = radial(x, fx, fy, 520, [0, 'rgba(255,170,230,.55)'], [1, 'rgba(255,120,210,0)']);
		x.fillRect(-M, fy, W + M * 2, 420);
	});

/** edificios de en medio y los dos grandes de adelante: donde se esconden */
export const torresLejos = () =>
	fondo('torresLejos', (x) => {
		torre(x, 40, 1330, 190, 620, 3, 0.2);
		torre(x, 850, 1330, 200, 700, 12, 0.2);
		torre(x, 258, 1210, 120, 380, 5, 0.18);
		torre(x, 706, 1200, 118, 440, 9, 0.18);
		torre(x, 396, 1130, 62, 210, 15, 0.16);
		torre(x, 624, 1130, 60, 180, 18, 0.16);
		x.fillStyle = lineal(x, 0, 1000, 0, 1340, [0, 'rgba(255,110,200,0)'], [0.4, 'rgba(226,96,200,.32)'], [1, 'rgba(80,30,150,0)']);
		x.fillRect(-M, 1000, W + M * 2, 340);
	});
export const torresCerca = () =>
	fondo('torresCerca', (x) => {
		torre(x, -110, 1850, 330, 1130, 21, 0.16, 0.8);
		torre(x, 866, 1850, 340, 1260, 26, 0.16, 0.8);
	});

/** luces que corren por las calles, del fondo hacia acá (o al revés) */
export function corre(x: X, cam: Camara, t: number, n = 26, al = 1, vel = 0.55, color?: string) {
	const [fx, fy] = FUGA;
	const r = azar(31);
	x.save();
	cam.pon(x);
	x.globalCompositeOperation = 'screen';
	for (let i = 0; i < n; i++) {
		const k = CALLES[Math.floor(r() * CALLES.length)];
		const v = vel * (0.7 + r() * 0.7);
		const f = (((t * v * al + r()) % 1) + 1) % 1;
		const y = (u: number) => fy + (H + M - fy) * u ** 2;
		const px = (u: number) => fx + k * lerp(3, 190, u ** 2);
		const a = f;
		const b = Math.min(1, f + 0.055);
		const g = 1.4 + 13 * f * f;
		const col = color ?? NEON[Math.floor(r() * 4)];
		x.fillStyle = con(mezcla(col, '#ffffff', 0.6), 0.95 * clamp(f * 6));
		x.fill(poli([[px(a) - g * 0.4, y(a)], [px(a) + g * 0.4, y(a)], [px(b) + g, y(b)], [px(b) - g, y(b)]]));
		halo(x, px(b), y(b), g * 6, g * 5, col, 0.7 * clamp(f * 6), 0.3);
	}
	x.restore();
}
