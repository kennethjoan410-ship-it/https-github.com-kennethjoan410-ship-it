import {Camara, destello, H, W} from '../../cine/luz';
import {azar, clamp, con, elipse, halo, Hoja, lerp, lineal, mezcla, poli, radial, ruido, ruta, textura, trazo, type P, type X} from '../../cine/pincel';
import {estampilla, laton, MAQUINA, texto} from './cosas';

/* Los lugares del Caso 4. Cada fondo se pinta una sola vez, con orilla de sobra para que la cámara se pueda mover. */

const M = 120;
const guardados = new Map<string, Hoja>();
/** pinta un fondo la primera vez y lo guarda */
export function fondo(nombre: string, pinta: (x: X) => void) {
	let f = guardados.get(nombre);
	if (!f) {
		f = new Hoja(W + M * 2, H + M * 2);
		f.x.translate(M, M);
		pinta(f.x);
		guardados.set(nombre, f);
	}
	return f;
}
export function pon(x: X, cam: Camara, f: Hoja, d = 1, alfa = 1, borroso = 0) {
	x.save();
	cam.pon(x, d);
	x.globalAlpha = alfa;
	if (borroso) x.filter = `blur(${borroso}px)`;
	x.drawImage(f.c, -M, -M);
	x.restore();
}
/** todo el cuadro, contando la orilla de sobra */
export const todo = (x: X) => x.fillRect(-M, -M, W + M * 2, H + M * 2);
/** desenfoca lo que ya está pintado en un fondo */
function desenfoca(x: X, px: number) {
	const c = document.createElement('canvas');
	c.width = x.canvas.width;
	c.height = x.canvas.height;
	c.getContext('2d')!.drawImage(x.canvas, 0, 0);
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.filter = `blur(${px}px)`;
	x.drawImage(c, 0, 0);
	x.restore();
}
let manchas: Hoja | null = null;
/** manchas suaves de humedad o de polvo sobre cualquier superficie */
function sucio(x: X, color: string, alfa: number, tam = 900) {
	manchas ??= textura(256, ruido(256, 5, 4, 5), '#ffffff', (k) => clamp((k - 0.42) * 3.4));
	const t = new Hoja(256, 256);
	t.x.drawImage(manchas.c, 0, 0);
	t.x.globalCompositeOperation = 'source-in';
	t.x.fillStyle = color;
	t.x.fillRect(0, 0, 256, 256);
	x.save();
	x.globalAlpha = alfa;
	x.imageSmoothingQuality = 'high';
	for (let i = -M; i < W + M; i += tam) for (let j = -M; j < H + M; j += tam) x.drawImage(t.c, i, j, tam, tam);
	x.restore();
}
/** vetas de madera a lo largo */
function vetas(x: X, x0: number, y0: number, w: number, h: number, semilla: number, color: string, n = 16) {
	const r = azar(semilla);
	x.save();
	x.beginPath();
	x.rect(x0, y0, w, h);
	x.clip();
	for (let i = 0; i < n; i++) {
		const y = y0 + ((i + r()) / n) * h;
		const d = (r() - 0.5) * h * 0.16;
		x.fillStyle = con(color, 0.06 + r() * 0.16);
		x.fill(trazo([[x0 - 20, y], [x0 + w * 0.3, y + d], [x0 + w * 0.66, y - d * 0.6], [x0 + w + 20, y + d * 0.3]], 1.4 + r() * 4, 1, 1));
	}
	x.restore();
}

// ================================================================== la exposición
const VENTANAS: [number, number][] = [[212, 150], [868, 150]];
export const sala = () =>
	fondo('sala', (x) => {
		x.fillStyle = lineal(x, 0, -M, 0, 1240, [0, '#d99a5a'], [0.45, '#eab872'], [1, '#c57f50']);
		todo(x);
		// papel tapiz
		x.fillStyle = 'rgba(150,72,50,.13)';
		for (let i = -2; i < 16; i++) x.fillRect(i * 88, -M, 40, 1300);
		x.fillStyle = 'rgba(255,240,200,.22)';
		for (let j = 0; j < 9; j++) for (let i = -1; i < 14; i++) {
			const px = i * 88 + 64 + (j % 2) * 0;
			const py = j * 120 - 40 + (i % 2) * 60;
			x.fill(poli([[px, py - 17], [px + 10, py], [px, py + 17], [px - 10, py]]));
		}
		// ventanales
		for (const [cx, y0] of VENTANAS) {
			const w = 138;
			const y1 = 838;
			const arco = (g: number) => {
				const p = new Path2D();
				p.moveTo(cx - w - g, y1 + g);
				p.lineTo(cx - w - g, y0 + w);
				p.arc(cx, y0 + w, w + g, Math.PI, 0);
				p.lineTo(cx + w + g, y1 + g);
				p.closePath();
				return p;
			};
			x.fillStyle = '#8a4a34';
			x.fill(arco(26));
			x.fillStyle = '#f3d6a2';
			x.fill(arco(15));
			x.save();
			x.clip(arco(0));
			x.fillStyle = lineal(x, 0, y0, 0, y1, [0, '#fff8dc'], [0.5, '#ffeeb4'], [1, '#ffd98c']);
			x.fillRect(cx - w, y0, w * 2, y1 - y0);
			// ciudad a lo lejos, casi borrada por la luz
			x.fillStyle = 'rgba(214,150,96,.42)';
			const r = azar(cx);
			for (let i = 0; i < 7; i++) {
				const a = cx - w + i * 42;
				const t = 90 + r() * 120;
				x.fillRect(a, y1 - t, 40, t);
				x.fillRect(a + 8, y1 - t - 26, 7, 28);
			}
			x.fillStyle = 'rgba(214,150,96,.36)';
			x.fillRect(cx - 14, y1 - 380, 28, 380);
			x.fill(poli([[cx - 20, y1 - 378], [cx, y1 - 470], [cx + 20, y1 - 378]]));
			x.restore();
			x.strokeStyle = '#c98f5a';
			x.lineWidth = 9;
			x.beginPath();
			x.moveTo(cx, y0);
			x.lineTo(cx, y1);
			for (const y of [y0 + w, y0 + w + 180, y0 + w + 360]) {
				x.moveTo(cx - w, y);
				x.lineTo(cx + w, y);
			}
			x.stroke();
			x.fillStyle = '#f7e0b4';
			x.fillRect(cx - w - 40, y1 + 8, w * 2 + 80, 26);
			x.fillStyle = 'rgba(110,50,36,.4)';
			x.fillRect(cx - w - 40, y1 + 34, w * 2 + 80, 10);
			halo(x, cx, y0 + 330, 420, 620, '#fff0c0', 0.75, 0.7);
		}
		// cartel de la exposición
		x.save();
		x.translate(540, 470);
		x.fillStyle = 'rgba(80,30,30,.3)';
		x.fillRect(-124, -186, 256, 420);
		x.fillStyle = lineal(x, -128, 0, 128, 0, [0, '#c0364a'], [0.5, '#a82742'], [1, '#7c1a38']);
		x.fill(poli([[-128, -200], [128, -200], [128, 214], [64, 188], [0, 222], [-64, 188], [-128, 214]]));
		x.strokeStyle = '#f0c25e';
		x.lineWidth = 5;
		x.strokeRect(-112, -184, 224, 350);
		texto(x, 'GRAN', 0, -138, 62, '#ffe9b8');
		texto(x, 'EXPOSICIÓN', 0, -76, 66, '#ffe9b8', undefined, 196);
		texto(x, 'DE ESTAMPILLAS', 0, -18, 44, '#ffe9b8', undefined, 196);
		x.save();
		x.translate(0, 88);
		x.rotate(-0.08);
		x.scale(3.7, 3.7);
		estampilla(x, 0);
		x.restore();
		x.fillStyle = laton(x, -146, 146);
		x.fillRect(-146, -210, 292, 14);
		x.restore();
		// zócalo de madera
		x.fillStyle = lineal(x, 0, 930, 0, 1250, [0, '#9a5636'], [1, '#6e3428']);
		x.fillRect(-M, 940, W + M * 2, 330);
		x.fillStyle = '#d99a62';
		x.fillRect(-M, 930, W + M * 2, 16);
		x.fillStyle = 'rgba(50,14,26,.4)';
		x.fillRect(-M, 946, W + M * 2, 8);
		for (let i = -1; i < 7; i++) {
			const a = i * 190 + 20;
			x.fillStyle = 'rgba(50,14,26,.36)';
			x.fillRect(a, 980, 160, 210);
			x.fillStyle = lineal(x, a, 980, a + 160, 1190, [0, '#b06a44'], [1, '#7a3c2c']);
			x.fillRect(a + 7, 987, 146, 196);
			vetas(x, a + 7, 987, 146, 196, i + 40, '#3a1420', 9);
		}
		// piso de parqué
		x.fillStyle = lineal(x, 0, 1230, 0, H + M, [0, '#b9733f'], [0.35, '#c9854a'], [1, '#8a4a30']);
		x.fillRect(-M, 1230, W + M * 2, H + M - 1230);
		x.save();
		x.beginPath();
		x.rect(-M, 1230, W + M * 2, 1000);
		x.clip();
		const r = azar(8);
		for (let j = 0; j < 14; j++) {
			const y0 = 1230 + 820 * (j / 14) ** 1.7;
			const y1 = 1230 + 820 * ((j + 1) / 14) ** 1.7;
			for (let i = -14; i < 15; i++) {
				const f = (y: number) => 540 + i * lerp(70, 210, (y - 1230) / 820) + ((j % 2) * lerp(35, 105, (y - 1230) / 820));
				const g = (y: number) => 540 + (i + 1) * lerp(70, 210, (y - 1230) / 820) + ((j % 2) * lerp(35, 105, (y - 1230) / 820));
				x.fillStyle = r() < 0.5 ? con('#5a2420', 0.05 + r() * 0.13) : con('#ffdf9e', 0.04 + r() * 0.12);
				x.fill(poli([[f(y0), y0], [g(y0), y0], [g(y1), y1], [f(y1), y1]]));
			}
			x.fillStyle = 'rgba(70,24,30,.2)';
			x.fillRect(-M, y1 - 1.5, W + M * 2, 2.4);
		}
		// luz de las ventanas tirada en el piso
		x.globalCompositeOperation = 'screen';
		for (const cx of [212, 868]) {
			x.fillStyle = lineal(x, 0, 1250, 0, 1900, [0, con('#ffe6a4', 0.5)], [1, con('#ffcf7a', 0.08)]);
			for (const k of [0, 1]) x.fill(poli([[cx - 60 + k * 74, 1262], [cx + 4 + k * 74, 1262], [cx - 130 + k * 190, 1880], [cx - 300 + k * 190, 1880]]));
		}
		x.restore();
		desenfoca(x, 2.6);
	});
/** rayos de sol con polvito que flota */
export function rayosDeSol(x: X, t: number, fuerza = 1) {
	x.save();
	x.globalCompositeOperation = 'screen';
	for (const [cx, k] of [[212, 1], [868, 0.8]]) {
		x.fillStyle = lineal(x, cx, 200, cx - 330, 1700, [0, con('#fff0bc', 0.42 * k * fuerza)], [0.6, con('#ffd98a', 0.16 * k * fuerza)], [1, con('#ffd98a', 0)]);
		x.fill(poli([[cx - 130, 170], [cx + 130, 170], [cx - 130, 1760], [cx - 640, 1760]]));
	}
	for (let i = 0; i < 46; i++) {
		const r = azar(i * 13 + 7);
		const px = ((r() * 1300 + t * (8 + r() * 14)) % 1300) - 110;
		const py = ((r() * 1700 - t * (5 + r() * 12) + 3400) % 1700) + 60;
		const b = 0.25 + 0.55 * Math.abs(Math.sin(t * (0.6 + r()) + i));
		x.fillStyle = con('#fff6d8', b * fuerza);
		x.fill(elipse(px, py, 1.4 + r() * 2.4, 1.4 + r() * 2.4));
	}
	x.restore();
}

// ================================================================== pared de ladrillo de frente
export const muro = () =>
	fondo('muro', (x) => {
		x.fillStyle = '#5c4038';
		todo(x);
		const r = azar(77);
		const bw = 178;
		const bh = 62;
		let fila = 0;
		for (let y = -M - 10; y < H + M; y += bh, fila++) {
			let i = 0;
			for (let a = -M - (fila % 2 ? bw * 0.5 : 0) - 20; a < W + M; i++) {
				const w = (i + (fila % 2)) % 4 === 3 ? bw * 0.5 : bw;
				const g = 6;
				const c = ['#b8644a', '#a85640', '#c27252', '#9c4f3e', '#b05c46', '#cb7f5a', '#8f4a40'][Math.floor(r() * 7)];
				const q = () => (r() - 0.5) * 4;
				const b = ruta([[a + g / 2 + q(), y + g / 2 + q(), 0.8], [a + w - g / 2 + q(), y + g / 2 + q(), 0.8], [a + w - g / 2 + q(), y + bh - g / 2 + q(), 0.8], [a + g / 2 + q(), y + bh - g / 2 + q(), 0.8]]);
				x.fillStyle = c;
				x.fill(b);
				x.save();
				x.clip(b);
				x.fillStyle = 'rgba(255,220,180,.2)';
				x.fillRect(a, y + g / 2, w, 5);
				x.fillStyle = 'rgba(50,14,34,.26)';
				x.fillRect(a, y + bh - g / 2 - 7, w, 8);
				for (let k = 0; k < 5; k++) {
					x.fillStyle = r() < 0.5 ? con('#4a1c20', 0.1 + r() * 0.16) : con('#ffd9b0', 0.06 + r() * 0.12);
					x.fill(elipse(a + r() * w, y + r() * bh, 3 + r() * 16, 2 + r() * 7));
				}
				x.restore();
				a += w;
			}
		}
		sucio(x, '#1c1830', 0.42, 820);
		sucio(x, '#ffd9b0', 0.1, 560);
		// chorros de agua
		x.fillStyle = 'rgba(24,22,52,.2)';
		for (let i = 0; i < 9; i++) {
			const a = -60 + i * 150 + r() * 60;
			x.fill(trazo([[a, -M], [a + r() * 14, 500 + r() * 300], [a - 6 + r() * 10, 900 + r() * 700]], 12 + r() * 20, 1, 0.1));
		}
	});
/** luz sobre la pared: noche azul y el círculo de la linterna */
export function luzMuro(x: X, noche: string, d: {x: number; y: number; rx: number; ry: number} | null, luz = 1, color = '#fff1cf') {
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = noche;
	x.fillRect(-W, -H, W * 3, H * 3);
	x.restore();
	if (!d || luz <= 0) return;
	// el círculo se pinta con la pared otra vez, ya iluminada: se hace afuera (ver círculo)
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(d.x, d.y);
	x.scale(d.rx, d.ry);
	x.fillStyle = radial(x, 0, 0, 1.6, [0, con(color, 0.16 * luz)], [0.6, con(color, 0.1 * luz)], [1, con(color, 0)]);
	x.fillRect(-1.6, -1.6, 3.2, 3.2);
	x.restore();
}
/** deja ver el fondo a plena luz solo dentro del círculo de la linterna */
const HC: Hoja[] = [];
export function circulo(x: X, cam: Camara, f: Hoja, d: {x: number; y: number; rx: number; ry: number}, luz: number, tinte = '#ffe7bd', dep = 1) {
	if (luz <= 0) return;
	const h = (HC[0] ??= new Hoja(W, H)).limpia();
	const b = cam.caja([d.x - d.rx * 1.2, d.y - d.ry * 1.2, d.rx * 2.4, d.ry * 2.4], dep);
	const c = h.x;
	c.save();
	c.beginPath();
	c.rect(...b);
	c.clip();
	cam.pon(c, dep);
	c.drawImage(f.c, -M, -M);
	c.globalCompositeOperation = 'multiply';
	c.save();
	c.translate(d.x, d.y);
	c.scale(d.rx, d.ry);
	c.fillStyle = radial(c, 0, 0, 1.2, [0, '#fffaf0'], [0.45, tinte], [0.8, mezcla(tinte, '#b07a4a', 0.4)], [1, mezcla(tinte, '#7a4a3a', 0.7)]);
	c.fillRect(-1.3, -1.3, 2.6, 2.6);
	c.globalCompositeOperation = 'destination-in';
	c.fillStyle = radial(c, 0, 0, 1.18, [0, '#000'], [0.8, '#000'], [0.86, 'rgba(0,0,0,.72)'], [0.93, 'rgba(0,0,0,.24)'], [1, 'rgba(0,0,0,0)']);
	c.fillRect(-1.3, -1.3, 2.6, 2.6);
	c.restore();
	c.restore();
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = clamp(luz);
	x.drawImage(h.c, b[0], b[1], b[2], b[3], b[0], b[1], b[2], b[3]);
	x.restore();
	// la luz levanta el color de lo que toca
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(d.x, d.y);
	x.scale(d.rx, d.ry);
	x.fillStyle = radial(x, 0, 0, 1.25, [0, con('#ffd9a0', 0.3 * luz)], [0.5, con('#ffc98a', 0.2 * luz)], [0.82, con('#ffb070', 0.1 * luz)], [1, con('#ffb070', 0)]);
	x.fillRect(-1.3, -1.3, 2.6, 2.6);
	x.restore();
}
/** cartel del Mundial pegado en la pared; la copa se puede arrancar */
export function cartelMundial(x: X, copa: ((x: X) => void) | null) {
	x.save();
	x.shadowColor = 'rgba(10,4,20,.7)';
	x.shadowBlur = 30;
	x.shadowOffsetY = 14;
	x.fillStyle = '#efe0bc';
	const p = ruta([[-250, -350, 1], [-60, -354, 0.6], [252, -346, 1], [248, 40, 0.6], [254, 352, 1], [20, 348, 0.6], [-252, 354, 1], [-247, 0, 0.6]]);
	x.fill(p);
	x.restore();
	x.save();
	x.clip(p);
	x.fillStyle = lineal(x, 0, -330, 0, 330, [0, '#2f6fa8'], [0.55, '#3f9a8c'], [1, '#2f7a52']);
	x.fillRect(-226, -326, 452, 652);
	// rayos de cartel viejo
	x.save();
	x.beginPath();
	x.rect(-226, -326, 452, 652);
	x.clip();
	x.fillStyle = 'rgba(255,238,190,.2)';
	for (let i = 0; i < 18; i += 2) {
		const a = (i / 18) * Math.PI * 2;
		x.fill(poli([[0, 40], [Math.cos(a) * 700, 40 + Math.sin(a) * 700], [Math.cos(a + 0.349) * 700, 40 + Math.sin(a + 0.349) * 700]]));
	}
	x.restore();
	texto(x, 'MUNDIAL', 0, -236, 150, '#fff3d2', undefined, 420);
	texto(x, '1966', 0, 262, 112, '#ffd45e');
	x.fillStyle = 'rgba(12,30,50,.35)';
	x.fill(elipse(0, 190, 120, 16));
	copa?.(x);
	// arrugas
	x.fillStyle = 'rgba(40,20,40,.14)';
	x.fill(poli([[-226, -80], [226, -110], [226, -96], [-226, -62]]));
	x.fillStyle = 'rgba(255,255,255,.12)';
	x.fill(poli([[-226, -94], [226, -124], [226, -110], [-226, -80]]));
	x.fillStyle = 'rgba(40,20,40,.12)';
	x.fill(poli([[20, -330], [34, -330], [16, 330], [4, 330]]));
	x.restore();
	for (const [a, b, g] of [[-240, -340, -0.6], [240, -338, 0.7], [-240, 342, 0.7], [242, 340, -0.6]]) {
		x.save();
		x.translate(a, b);
		x.rotate(g);
		x.fillStyle = 'rgba(236,226,190,.75)';
		x.fillRect(-42, -15, 84, 30);
		x.restore();
	}
}

// ================================================================== mesa del inspector, vista desde arriba
export const mesa = () =>
	fondo('mesa', (x) => {
		x.fillStyle = '#7a4630';
		todo(x);
		const r = azar(21);
		for (let i = -1; i < 7; i++) {
			const a = -M + i * 212;
			x.fillStyle = ['#8a5236', '#7c4630', '#935a3a', '#81492f'][(i + 4) % 4];
			x.fillRect(a, -M, 212, H + M * 2);
			x.save();
			x.translate(a, 0);
			x.rotate(Math.PI / 2);
			vetas(x, -M, -212, H + M * 2, 212, i + 60, '#2a0f1a', 15);
			vetas(x, -M, -212, H + M * 2, 212, i + 90, '#ffcf9a', 7);
			x.restore();
			x.fillStyle = 'rgba(24,8,18,.6)';
			x.fillRect(a - 3, -M, 5, H + M * 2);
			x.fillStyle = 'rgba(255,214,160,.16)';
			x.fillRect(a + 3, -M, 3, H + M * 2);
			if (r() < 0.7) {
				const ny = r() * H;
				for (let k = 3; k > 0; k--) {
					x.fillStyle = con('#2a0f1a', 0.14);
					x.fill(elipse(a + 100, ny, 9 * k, 17 * k));
				}
			}
		}
		// aro que dejó un café
		x.strokeStyle = 'rgba(48,16,14,.42)';
		x.lineWidth = 13;
		x.beginPath();
		x.arc(168, 1560, 92, 0.4, 5.9);
		x.stroke();
		x.lineWidth = 4;
		x.strokeStyle = 'rgba(48,16,14,.5)';
		x.beginPath();
		x.arc(168, 1560, 98, 0, Math.PI * 2);
		x.stroke();
		sucio(x, '#1a0a18', 0.3, 1100);
	});
/** lámpara sobre la mesa: círculo de luz cálida y lo demás en penumbra */
export function luzMesa(x: X, cx: number, cy: number, r: number, color = '#fff0d0', noche = '#4a4468') {
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = radial(x, cx, cy, r, [0, '#ffffff'], [0.4, color], [0.72, mezcla(color, noche, 0.5)], [1, noche]);
	x.fillRect(-W, -H, W * 3, H * 3);
	x.restore();
	halo(x, cx, cy, r * 0.9, r * 0.9, '#ffd48a', 0.34, 0.8);
}

// ================================================================== terciopelo con estampillas
export const terciopelo = () =>
	fondo('terciopelo', (x) => {
		x.fillStyle = radial(x, 540, 860, 1300, [0, '#a32a4c'], [0.5, '#7c1a40'], [1, '#430c2c']);
		todo(x);
		const r = azar(12);
		for (let i = 0; i < 900; i++) {
			x.fillStyle = r() < 0.5 ? con('#ff9ab0', 0.02 + r() * 0.05) : con('#20041a', 0.04 + r() * 0.08);
			const a = -M + r() * (W + 240);
			const b = -M + r() * (H + 240);
			x.fill(trazo([[a, b], [a + 14 + r() * 20, b + 26 + r() * 30]], 3 + r() * 5, 0.2, 0.2));
		}
		// marco de madera dorada
		x.lineWidth = 62;
		x.strokeStyle = lineal(x, 0, 0, W, H, [0, '#ffe6a4'], [0.3, '#c98a3a'], [0.6, '#8a5220'], [1, '#d9a04e']);
		x.strokeRect(22, 300, 1036, 1160);
		x.lineWidth = 7;
		x.strokeStyle = 'rgba(70,24,18,.55)';
		x.strokeRect(56, 334, 968, 1092);
		x.strokeStyle = 'rgba(255,246,210,.6)';
		x.strokeRect(-6, 272, 1092, 1216);
	});

// ================================================================== tablero de corcho
export const corcho = () =>
	fondo('corcho', (x) => {
		x.fillStyle = '#c68e56';
		todo(x);
		const r = azar(31);
		for (let i = 0; i < 5200; i++) {
			const k = r();
			x.fillStyle = k < 0.45 ? con('#7a4a2a', 0.12 + r() * 0.3) : k < 0.8 ? con('#f0c890', 0.12 + r() * 0.3) : con('#4a2618', 0.14 + r() * 0.3);
			x.fill(elipse(-M + r() * (W + 240), -M + r() * (H + 240), 2 + r() * 8, 1.4 + r() * 5, r() * 3));
		}
		sucio(x, '#5a2c1a', 0.2, 900);
	});

// ================================================================== calle con seto, al anochecer
export const parque = () =>
	fondo('parque', (x) => {
		x.fillStyle = lineal(x, 0, -M, 0, 1000, [0, '#2c3470'], [0.4, '#6a4e94'], [0.72, '#d5788a'], [1, '#ffc08a']);
		todo(x);
		// nubes
		for (const [a, b, w, k] of [[200, 260, 420, 0.4], [820, 420, 460, 0.42], [430, 600, 520, 0.34], [980, 180, 300, 0.3]]) {
			x.fillStyle = con('#ffb9a0', k);
			x.fill(ruta([[a - w * 0.5, b], [a - w * 0.3, b - 34], [a, b - 50], [a + w * 0.3, b - 26], [a + w * 0.5, b, 0.6], [a + w * 0.2, b + 14], [a - w * 0.2, b + 16]]));
		}
		// casas con ventanas prendidas
		const r = azar(44);
		for (const [capa, tono, y0] of [[0, '#6a5490', 860], [1, '#433a72', 960]] as [number, string, number][]) {
			for (let i = -1; i < 7; i++) {
				const a = i * 186 + capa * 70 - 40;
				const t = 170 + r() * 90 - capa * 30;
				x.fillStyle = tono;
				x.fillRect(a, y0 - t, 180, 420);
				x.fill(poli([[a - 8, y0 - t], [a + 90, y0 - t - 84], [a + 188, y0 - t]]));
				x.fillRect(a + 128, y0 - t - 96, 26, 70);
				for (const [wx, wy] of [[34, 40], [110, 40], [34, 124], [110, 124]]) {
					const on = r() < 0.62;
					x.fillStyle = on ? '#ffd98a' : mezcla(tono, '#1a1438', 0.35);
					x.fillRect(a + wx, y0 - t + wy, 36, 48);
					x.fillStyle = mezcla(tono, '#1a1438', 0.3);
					x.fillRect(a + wx + 16, y0 - t + wy, 4, 48);
					x.fillRect(a + wx, y0 - t + wy + 22, 36, 4);
					if (on) halo(x, a + wx + 18, y0 - t + wy + 24, 70, 74, '#ffc873', 0.34);
				}
			}
		}
		desenfoca(x, 3.4);
		// seto
		const seto = (y: number, c0: string, c1: string, s: number, borde: number) => {
			const q = azar(s);
			const ps: P[] = [[-M - 20, 1700, 1]];
			for (let a = -M - 20; a < W + M + 40; a += 46) ps.push([a, y + (q() - 0.5) * borde, 0.2]);
			ps.push([W + M + 30, 1700, 1]);
			x.fillStyle = lineal(x, 0, y - 20, 0, y + 420, [0, c0], [1, c1]);
			x.fill(ruta(ps));
			for (let i = 0; i < 620; i++) {
				const a = -M + q() * (W + 240);
				const b = y - 6 + q() ** 1.4 * 400;
				const g = q() * 3;
				const k = clamp((b - y) / 400);
				x.fillStyle = con(mezcla(q() < 0.4 ? '#8fc07a' : '#4a8a68', '#16243f', k * 0.8), 0.8);
				x.save();
				x.translate(a, b);
				x.rotate(g);
				x.fill(ruta([[-11, 0, 1], [0, -5], [11, 0, 1], [0, 5]]));
				x.restore();
			}
		};
		seto(980, '#4f8f64', '#17304a', 3, 40);
		// banqueta
		x.fillStyle = lineal(x, 0, 1330, 0, H + M, [0, '#9a86a8'], [0.3, '#8a7aa2'], [1, '#4f4a78']);
		x.fillRect(-M, 1330, W + M * 2, H);
		x.fillStyle = 'rgba(255,214,190,.35)';
		x.fillRect(-M, 1330, W + M * 2, 9);
		x.fillStyle = 'rgba(40,26,66,.35)';
		for (const [i, y] of [1420, 1560, 1770].entries()) {
			x.fillRect(-M, y, W + M * 2, 4);
			for (let a = -M + (i % 2) * 150; a < W + M; a += 300) x.fill(poli([[a, y], [a + 5, y], [a - 40, y + [140, 210, 300][i]], [a - 46, y + [140, 210, 300][i]]]));
		}
		for (let i = 0; i < 40; i++) {
			x.fillStyle = con(['#c97a4a', '#e0a850', '#8f5a4a'][i % 3], 0.75);
			x.save();
			x.translate(-M + r() * (W + 240), 1350 + r() ** 0.8 * 520);
			x.rotate(r() * 6);
			x.fill(ruta([[-10, 0, 1], [0, -5], [10, 0, 1], [0, 5]]));
			x.restore();
		}
		sucio(x, '#221a4a', 0.16, 800);
	});
/** faroles chiquitos y luciérnagas para que el parque respire */
export function brillitos(x: X, t: number, n = 16) {
	x.save();
	x.globalCompositeOperation = 'screen';
	for (let i = 0; i < n; i++) {
		const r = azar(i * 19 + 3);
		const px = r() * 1080 + Math.sin(t * 0.7 + i) * 26;
		const py = 700 + r() * 640 + Math.cos(t * 0.9 + i * 2) * 20;
		const b = Math.max(0, Math.sin(t * (1 + r()) + i * 1.7));
		x.fillStyle = con('#ffe9a0', 0.8 * b);
		x.fill(elipse(px, py, 3, 3));
		halo(x, px, py, 22, 22, '#ffd873', 0.5 * b);
	}
	x.restore();
}

// ================================================================== pared de las fotos de ficha
export const paredFicha = () =>
	fondo('ficha', (x) => {
		x.fillStyle = lineal(x, 0, -M, 0, H, [0, '#c3d3cf'], [0.6, '#a9c0c0'], [1, '#7f9aa6']);
		todo(x);
		sucio(x, '#4a6a78', 0.2, 900);
		// rayas de estatura
		for (let i = 0; i < 9; i++) {
			const y = 330 + i * 150;
			x.fillStyle = 'rgba(30,48,68,.72)';
			x.fillRect(-M, y, W + M * 2, 6);
			x.fillStyle = 'rgba(30,48,68,.3)';
			for (const k of [30, 60, 90, 120]) x.fillRect(-M, y + k, W + M * 2, k === 60 ? 2.6 : 1.6);
			for (const a of [66, 1010]) texto(x, `${200 - i * 10}`, a, y - 34, 62, 'rgba(30,48,68,.8)');
		}
	});

// ================================================================== escenario del premio
export const escenario = () =>
	fondo('escenario', (x) => {
		x.fillStyle = '#7c1430';
		todo(x);
		// telón: dobleces
		for (let i = -2; i < 17; i++) {
			const a = i * 74;
			x.fillStyle = lineal(x, a, 0, a + 74, 0, [0, '#4f0a26'], [0.3, '#c22a44'], [0.52, '#e2485a'], [0.72, '#a81f3c'], [1, '#4f0a26']);
			x.fillRect(a, -M, 75, 1480);
		}
		x.fillStyle = lineal(x, 0, 900, 0, 1360, [0, 'rgba(40,4,26,0)'], [1, 'rgba(40,4,26,.55)']);
		x.fillRect(-M, 900, W + M * 2, 460);
		// cenefa
		for (let i = -1; i < 6; i++) {
			const a = i * 230;
			const p = ruta([[a, -M, 1], [a + 230, -M, 1], [a + 230, 130, 0.8], [a + 172, 214], [a + 115, 236], [a + 58, 214], [a, 130, 0.8]]);
			x.fillStyle = lineal(x, 0, 0, 0, 240, [0, '#7c1430'], [0.7, '#d83a50'], [1, '#8a1834']);
			x.fill(p);
			x.lineWidth = 12;
			x.strokeStyle = '#f0b944';
			x.stroke(ruta([[a, 130, 0.8], [a + 58, 214], [a + 115, 236], [a + 172, 214], [a + 230, 130, 0.8]], false));
			x.fillStyle = '#f0b944';
			x.fill(elipse(a, 146, 15, 22));
		}
		// tablas
		x.fillStyle = lineal(x, 0, 1330, 0, H + M, [0, '#c78a4e'], [1, '#6e3a28']);
		x.fillRect(-M, 1330, W + M * 2, 900);
		for (let i = -12; i < 13; i++) {
			x.fillStyle = 'rgba(50,16,20,.34)';
			x.fill(poli([[540 + i * 74, 1330], [540 + i * 74 + 4, 1330], [540 + i * 190 + 10, H + M], [540 + i * 190, H + M]]));
		}
		x.fillStyle = 'rgba(255,230,170,.5)';
		x.fillRect(-M, 1330, W + M * 2, 8);
	});
/** cono de reflector */
export function reflector(x: X, ax: number, ay: number, bx: number, by: number, rb: number, fuerza = 0.6) {
	x.save();
	x.globalCompositeOperation = 'screen';
	x.fillStyle = lineal(x, ax, ay, bx, by, [0, con('#fff6d8', 0.75 * fuerza)], [0.5, con('#ffe9b0', 0.36 * fuerza)], [1, con('#ffe0a0', 0.12 * fuerza)]);
	x.fill(poli([[ax - 24, ay], [ax + 24, ay], [bx + rb, by], [bx - rb, by]]));
	x.fillStyle = radial(x, 0, 0, 1, [0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']);
	x.translate(bx, by);
	x.scale(rb, rb * 0.2);
	x.fillStyle = radial(x, 0, 0, 1, [0, con('#fff6d8', 0.75 * fuerza)], [0.8, con('#ffe9b0', 0.5 * fuerza)], [1, con('#ffe9b0', 0)]);
	x.fillRect(-1, -1, 2, 2);
	x.restore();
}

// ================================================================== Río de Janeiro, 1983
export const rio = () =>
	fondo('rio', (x) => {
		// pared del salón
		x.fillStyle = lineal(x, 0, -M, 0, H, [0, '#16626c'], [0.55, '#1f7f80'], [1, '#12444f']);
		todo(x);
		x.fillStyle = 'rgba(255,255,255,.05)';
		for (let i = -1; i < 10; i++) x.fillRect(i * 130, -M, 64, H);
		// ventanal con la bahía de noche
		x.save();
		x.beginPath();
		x.roundRect(70, 330, 940, 780, 26);
		x.clip();
		x.fillStyle = lineal(x, 0, 330, 0, 1110, [0, '#1b1f56'], [0.5, '#6a2f86'], [0.78, '#e0557a'], [1, '#ffab6a']);
		x.fillRect(60, 320, 960, 800);
		x.fillStyle = '#fff4d2';
		x.fill(elipse(760, 480, 58, 58));
		halo(x, 760, 480, 240, 240, '#ffe9b0', 0.6, 0.5);
		const r = azar(83);
		for (let i = 0; i < 60; i++) {
			x.fillStyle = con('#ffffff', 0.3 + r() * 0.6);
			x.fill(elipse(80 + r() * 920, 340 + r() * 330, 1.2 + r() * 1.6, 1.2 + r() * 1.6));
		}
		// montañas inventadas, redondas como las de allá
		x.fillStyle = '#4a2468';
		x.fill(ruta([[40, 1000, 1], [140, 860], [240, 800], [330, 850], [450, 910], [560, 860], [640, 880], [1040, 1000, 1]]));
		x.fillStyle = '#331a54';
		x.fill(ruta([[560, 1010, 1], [640, 930], [700, 760], [748, 690], [800, 720], [838, 860], [900, 950], [1040, 1010, 1]]));
		x.fillStyle = '#7a3a6a';
		x.fillRect(60, 996, 960, 130);
		x.fillStyle = 'rgba(255,190,130,.5)';
		for (let i = 0; i < 16; i++) x.fillRect(90 + r() * 860, 1006 + r() * 90, 40 + r() * 90, 4);
		for (let i = 0; i < 70; i++) {
			const a = 70 + r() * 940;
			x.fillStyle = r() < 0.6 ? '#ffd98a' : '#fff4de';
			x.fillRect(a, 984 + r() * 14, 5, 5);
		}
		// palmeras
		for (const [a, b, s] of [[190, 1130, 1.1], [930, 1140, 0.9]]) {
			x.fillStyle = '#180f32';
			x.fill(trazo([[a, b], [a + 14 * s, b - 160 * s], [a + 44 * s, b - 320 * s]], 20 * s, 1, 0.6));
			for (let k = 0; k < 8; k++) {
				const g = -2.9 + k * 0.42;
				const l = 150 * s;
				const [px, py] = [a + 44 * s, b - 320 * s];
				x.fill(ruta([[px, py, 1], [px + Math.cos(g) * l * 0.5, py + Math.sin(g) * l * 0.5 - 24 * s], [px + Math.cos(g) * l, py + Math.sin(g) * l * 0.62 + 40 * s, 1], [px + Math.cos(g) * l * 0.5, py + Math.sin(g) * l * 0.5 + 4 * s]]));
			}
		}
		x.restore();
		desenfoca(x, 2.4);
		x.lineWidth = 24;
		x.strokeStyle = '#e8dcc0';
		x.beginPath();
		x.roundRect(70, 330, 940, 780, 26);
		x.moveTo(383, 330);
		x.lineTo(383, 1110);
		x.moveTo(697, 330);
		x.lineTo(697, 1110);
		x.stroke();
		x.lineWidth = 4;
		x.strokeStyle = 'rgba(30,60,70,.4)';
		x.beginPath();
		x.roundRect(83, 343, 914, 754, 18);
		x.stroke();
		// piso de ondas blancas y negras
		x.save();
		x.beginPath();
		x.rect(-M, 1330, W + M * 2, 900);
		x.clip();
		x.fillStyle = '#e8e2d6';
		x.fillRect(-M, 1330, W + M * 2, 900);
		// banqueta de olas: franjas negras que suben y bajan, más anchas hacia la cámara
		x.fillStyle = '#28304a';
		for (let j = 0; j < 8; j++) {
			const y = (k: number) => 1330 + 640 * (k / 8) ** 1.55;
			const [y0, y1, y2] = [y(j), y(j + 0.5), y(j + 1)];
			const am = (y2 - y0) * 0.34;
			const la = lerp(46, 150, j / 8);
			const p = new Path2D();
			for (let a = -M - 40; a <= W + M + 40; a += 10) p.lineTo(a, y0 + am * Math.sin((a / la) * Math.PI + j * 1.4));
			for (let a = W + M + 40; a >= -M - 40; a -= 10) p.lineTo(a, y1 + am * Math.sin((a / la) * Math.PI + j * 1.4));
			p.closePath();
			x.fill(p);
		}
		x.fillStyle = lineal(x, 0, 1330, 0, 1900, [0, 'rgba(20,40,70,.45)'], [0.4, 'rgba(20,40,70,.1)'], [1, 'rgba(20,20,50,.4)']);
		x.fillRect(-M, 1330, W + M * 2, 900);
		x.restore();
		x.fillStyle = '#0f3a44';
		x.fillRect(-M, 1300, W + M * 2, 34);
	});
void destello;
void MAQUINA;
