import {type Camara, H, W} from '../../cine/luz';
import {azar, con, elipse, halo, lineal, mezcla, pieza, radial, trazo, type X} from '../../cine/pincel';
import {fondo, todo} from '../caso4/lugares';

/* Los lugares del hackeo: el cuarto con llave del piso diez, donde está la impresora de los pagos. */

const M = 120;
const caja = (x0: number, y0: number, w: number, h: number, r: number | number[]) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
/** donde termina la pared */
export const PISO = 1470;

/** foquitos de los servidores: se prenden y apagan aparte, después de la noche */
type Foquito = {x: number; y: number; r: number; color: string; cada: number; fase: number};
const FOCOS: Foquito[] = [];

/** mueble de servidores: cajas con rendijas, foquitos y cables de colores */
function servidores(x: X, x0: number, y0: number, w: number, h: number, semilla: number) {
	const r = azar(semilla);
	const m = caja(x0, y0, w, h, 14);
	x.save();
	x.shadowColor = 'rgba(14,16,60,.55)';
	x.shadowBlur = 40;
	x.shadowOffsetX = 18;
	x.shadowOffsetY = 14;
	x.fillStyle = '#4b5a92';
	x.fill(m);
	x.restore();
	pieza(x, m, lineal(x, x0, 0, x0 + w, 0, [0, '#8492cb'], [0.08, '#6474ae'], [0.92, '#53629b'], [1, '#3b477a']), (c) => {
		c.fillStyle = '#232c56';
		c.fill(caja(x0 + 16, y0 + 18, w - 32, h - 30, 8));
	});
	const alto = 62;
	for (let y = y0 + 26, i = 0; y + alto < y0 + h - 14; y += alto + 8, i++) {
		const e = caja(x0 + 22, y, w - 44, alto, 6);
		const tono = r();
		pieza(x, e, lineal(x, 0, y, 0, y + alto, [0, mezcla('#7f8fcb', '#96a7dc', tono)], [0.16, mezcla('#5f6fab', '#6d7dbb', tono)], [1, '#45538a']), (c) => {
			c.fillStyle = 'rgba(200,214,255,.45)';
			c.fillRect(x0 + 22, y, w - 44, 2.5);
			// rendijas
			c.fillStyle = 'rgba(24,28,72,.72)';
			const n = Math.floor((w - 160) / 15);
			for (let k = 0; k < n; k++) c.fill(caja(x0 + 40 + k * 15, y + 15, 7, alto - 30, 3.5));
			// jaladera
			c.fillStyle = 'rgba(20,24,66,.55)';
			c.fill(caja(x0 + w - 50, y + 13, 8, alto - 26, 4));
		});
		for (let k = 0; k < 4; k++) {
			const px = x0 + w - 104 + (k % 2) * 26;
			const py = y + 20 + Math.floor(k / 2) * 22;
			x.fillStyle = '#1c2350';
			x.fill(elipse(px, py, 7, 7));
			if (FOCOS.length < 400 && r() < 0.78) FOCOS.push({x: px, y: py, r: 5.4, color: ['#59f0b8', '#59f0b8', '#4fc3ff', '#ffc857'][Math.floor(r() * 4)], cada: 0.5 + r() * 2.2, fase: r() * 5});
		}
	}
	// cables que cuelgan
	for (let i = 0; i < 5; i++) {
		const px = x0 + 40 + r() * (w - 130);
		const py = y0 + 90 + r() * (h * 0.5);
		const l = 130 + r() * 190;
		const d = (r() - 0.5) * 120;
		x.save();
		x.shadowColor = 'rgba(14,14,50,.5)';
		x.shadowBlur = 8;
		x.shadowOffsetX = 5;
		x.shadowOffsetY = 5;
		x.fillStyle = ['#e8617c', '#56c5e6', '#f0b650', '#8b7be0', '#67cf9a'][i % 5];
		x.fill(trazo([[px, py], [px + d * 0.3 + 14, py + l * 0.8], [px + d * 0.7, py + l], [px + d, py + l * 0.24]], 6.5, 1, 1));
		x.restore();
	}
}

/** el cuarto entero, pintado de día: la noche se le echa encima en cada toma */
export const cuarto = () =>
	fondo('cuarto', (x) => {
		// pared de láminas
		x.fillStyle = lineal(x, 0, -M, 0, PISO, [0, '#6d5fa6'], [0.45, '#9480bd'], [1, '#7f6cab']);
		todo(x);
		const r = azar(21);
		for (let i = -1; i < 6; i++) {
			const px = -60 + i * 236;
			x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '30,24,90'},${0.03 + r() * 0.05})`;
			x.fillRect(px, -M, 236, PISO + M);
			x.fillStyle = 'rgba(28,26,84,.42)';
			x.fillRect(px - 3, -M, 5, PISO + M);
			x.fillStyle = 'rgba(214,222,255,.3)';
			x.fillRect(px + 2, -M, 2.5, PISO + M);
			for (const py of [60, 520, 980, 1400]) for (const q of [18, 218]) {
				x.fillStyle = 'rgba(28,26,84,.5)';
				x.fill(elipse(px + q, py + 2, 5, 5));
				x.fillStyle = 'rgba(220,228,255,.6)';
				x.fill(elipse(px + q - 1, py, 4, 4));
			}
		}
		servidores(x, -96, 420, 330, PISO - 400, 4);
		servidores(x, 850, 640, 360, PISO - 620, 9);
		// tubo de cables arriba
		x.fillStyle = lineal(x, 0, 96, 0, 150, [0, '#97a5df'], [0.4, '#6d7cbb'], [1, '#414e87']);
		x.fillRect(-M, 96, W + M * 2, 50);
		// zócalo
		x.fillStyle = lineal(x, 0, PISO - 46, 0, PISO, [0, '#554a8a'], [1, '#3b3468']);
		x.fillRect(-M, PISO - 46, W + M * 2, 46);
		x.fillStyle = 'rgba(200,212,255,.35)';
		x.fillRect(-M, PISO - 46, W + M * 2, 3);
		// piso de losetas, con sus líneas que se van al fondo
		x.fillStyle = lineal(x, 0, PISO, 0, H + M, [0, '#66589a'], [0.3, '#7f73b4'], [1, '#8f88c8']);
		x.fillRect(-M, PISO, W + M * 2, H + M - PISO);
		x.strokeStyle = 'rgba(30,32,92,.5)';
		x.lineWidth = 4;
		x.beginPath();
		for (let i = -9; i <= 9; i++) {
			x.moveTo(560 + i * 118, PISO);
			x.lineTo(560 + i * 268, H + M);
		}
		for (const y of [1520, 1590, 1690, 1830, 2010]) {
			x.moveTo(-M, y);
			x.lineTo(W + M, y);
		}
		x.stroke();
		x.fillStyle = lineal(x, 0, PISO, 0, PISO + 60, [0, 'rgba(20,18,70,.6)'], [1, 'rgba(20,18,70,0)']);
		x.fillRect(-M, PISO, W + M * 2, 60);
	});

/** foquitos prendidos de los servidores: van después de la noche */
export function foquitos(x: X, cam: Camara, t: number, d = 1, fuerza = 1) {
	cuarto();
	x.save();
	cam.pon(x, d);
	x.globalCompositeOperation = 'screen';
	for (const f of FOCOS) {
		const on = 0.35 + 0.65 * (((t + f.fase) / f.cada) % 1 < 0.62 ? 1 : 0.1);
		x.fillStyle = radial(x, f.x, f.y, f.r * 5, [0, con(f.color, 0.95 * on * fuerza)], [0.2, con(f.color, 0.7 * on * fuerza)], [0.34, con(f.color, 0.2 * on * fuerza)], [1, con(f.color, 0)]);
		x.fillRect(f.x - f.r * 5, f.y - f.r * 5, f.r * 10, f.r * 10);
	}
	x.restore();
}

/** placa de la puerta: PISO 10, SALA SEGURA y un candado */
export function placa(x: X, w = 250) {
	const h = w * 0.5;
	x.save();
	x.shadowColor = 'rgba(14,12,50,.6)';
	x.shadowBlur = 14;
	x.shadowOffsetX = 6;
	x.shadowOffsetY = 8;
	x.fillStyle = '#f4d25c';
	const p = caja(-w / 2, -h / 2, w, h, 12);
	x.fill(p);
	x.restore();
	pieza(x, p, lineal(x, 0, -h / 2, 0, h / 2, [0, '#ffe58a'], [0.5, '#f6cf52'], [1, '#d59f2f']), (c) => {
		c.strokeStyle = '#3a2c1e';
		c.lineWidth = 5;
		c.stroke(caja(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 7));
		c.fillStyle = '#3a2c1e';
		// candado
		c.fill(caja(-w / 2 + 25, -4, 44, 36, 6));
		c.lineWidth = 7;
		c.beginPath();
		c.arc(-w / 2 + 47, -6, 14, Math.PI, 0);
		c.stroke();
		c.fillStyle = '#f6cf52';
		c.fill(elipse(-w / 2 + 47, 11, 5, 5));
		c.fillRect(-w / 2 + 45, 12, 4, 11);
		c.fillStyle = '#3a2c1e';
		c.textAlign = 'left';
		c.textBaseline = 'alphabetic';
		c.font = "400 50px 'League Gothic'";
		c.letterSpacing = '2px';
		c.fillText('PISO 10', -w / 2 + 84, 4);
		c.font = "400 31px 'League Gothic'";
		c.fillText('SALA SEGURA', -w / 2 + 84, 38);
		c.letterSpacing = '0px';
	});
	for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
		x.fillStyle = '#8f6a20';
		x.fill(elipse(a * (w / 2 - 17), b * (h / 2 - 17), 3.6, 3.6));
	}
}

/** reloj de números rojos */
export function reloj(x: X, hora: string, w = 210) {
	const h = w * 0.42;
	const p = caja(-w / 2, -h / 2, w, h, 12);
	x.save();
	x.shadowColor = 'rgba(10,8,40,.6)';
	x.shadowBlur = 14;
	x.shadowOffsetX = 6;
	x.shadowOffsetY = 7;
	x.fillStyle = '#2a2f55';
	x.fill(p);
	x.restore();
	pieza(x, p, lineal(x, 0, -h / 2, 0, h / 2, [0, '#5a659c'], [0.12, '#2c335f'], [1, '#1c2146']), (c) => {
		c.fillStyle = '#170d1f';
		c.fill(caja(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 7));
	});
	x.save();
	x.font = `400 ${h * 0.78}px 'League Gothic'`;
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.letterSpacing = '5px';
	x.shadowColor = '#ff3b4a';
	x.shadowBlur = 20;
	x.fillStyle = '#ff6a70';
	x.fillText(hora, 3, 3);
	x.shadowBlur = 0;
	x.fillStyle = '#ffd3cf';
	x.globalAlpha = 0.5;
	x.fillText(hora, 3, 3);
	x.restore();
	halo(x, 0, 0, w * 0.9, w * 0.6, '#ff3b4a', 0.28, 0.4);
}

/** el mismo cuarto, desenfocado: para los acercamientos */
export const cuartoBorroso = () =>
	fondo('cuartoBorroso', (x) => {
		x.save();
		x.filter = 'blur(7px)';
		x.drawImage(cuarto().c, -M, -M);
		x.restore();
	});
