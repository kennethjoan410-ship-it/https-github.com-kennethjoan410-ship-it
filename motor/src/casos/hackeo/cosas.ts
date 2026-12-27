import {apoya, azar, clamp, con, elipse, halo, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, type X} from '../../cine/pincel';
import {MAQUINA, texto} from '../caso4/cosas';

/* Los objetos del hackeo. Cada uno se dibuja alrededor de (0,0), en unidades chicas: se agrandan con `en`. */

const caja = (x0: number, y0: number, w: number, h: number, r: number | number[] = 0) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
const sombraDe = (x: X, a: Path2D, color: string, borroso = 14, dx = 0, dy = 6, sombra = 'rgba(12,8,40,.55)') => {
	x.save();
	x.shadowColor = sombra;
	x.shadowBlur = borroso;
	x.shadowOffsetX = dx;
	x.shadowOffsetY = dy;
	x.fillStyle = color;
	x.fill(a);
	x.restore();
};

// ------------------------------------------------------------------ sobre con alas
/** ala de tres plumas con la raíz en (0,0). l: hacia qué lado sale */
function ala(x: X, l: 1 | -1, sube: number) {
	x.save();
	x.scale(l, 1);
	x.rotate(-0.72 * sube);
	const plumas: [number, number, string][] = [[0.34, 25, '#b9c6ea'], [0.06, 33, '#dde6fb'], [-0.24, 38, '#ffffff']];
	for (const [g, largo, col] of plumas) {
		x.save();
		x.rotate(g);
		const p = ruta([[-3, 4], [6, -8], [largo * 0.6, -10], [largo, -3, 0.5], [largo * 0.72, 5], [8, 8]]);
		pieza(x, p, lineal(x, 0, -10, 0, 8, [0, mezcla(col, '#ffffff', 0.6)], [1, mezcla(col, '#7f8fd0', 0.35)]), (c) => {
			c.fillStyle = 'rgba(90,104,170,.35)';
			c.fill(trazo([[largo * 0.35, -4], [largo * 0.62, -4.4], [largo * 0.86, -2]], 1.2));
			c.fill(trazo([[largo * 0.3, 1], [largo * 0.5, 1.6], [largo * 0.7, 1]], 1));
		});
		x.restore();
	}
	x.restore();
}
/** sobre de 60 x 38 que vuela con sus alas. aletea: -1 abajo, 1 arriba */
export function sobreConAlas(x: X, aletea = 0, sello = '$') {
	for (const l of [-1, 1] as const) {
		x.save();
		x.translate(l * 25, -8);
		ala(x, l, aletea);
		x.restore();
	}
	const c = caja(-30, -19, 60, 38, 2.4);
	sombraDe(x, c, '#f4e3bd', 9, 2, 5);
	pieza(x, c, lineal(x, 0, -19, 0, 19, [0, '#fff4d8'], [0.6, '#f7e2b4'], [1, '#d9b87e']), (d) => {
		d.fillStyle = 'rgba(140,92,40,.4)';
		d.fill(trazo([[-30, 19], [-7, -1], [0, 4], [7, -1], [30, 19]], 0.9, 1, 1));
		const s = ruta([[-31, -20, 1], [31, -20, 1], [2.4, 4.6, 0.6], [-2.4, 4.6, 0.6]]);
		apoya(d, s, 0.4, 5, 0, 2.4);
		pieza(d, s, lineal(d, 0, -20, 0, 5, [0, '#fffaea'], [1, '#f0d59c']), (f) => sombreado(f, s, 0, -1, 'rgba(140,92,40,.35)'));
	});
	const m = elipse(0, 3.4, 7.4, 7.2);
	sombraDe(x, m, '#b0213f', 4, 0, 1.6);
	pieza(x, m, radial(x, -2, 1, 11, [0, '#f2627c'], [0.5, '#c8284a'], [1, '#7f1230']));
	texto(x, sello, 0, 4, 11, '#ffe9ad');
}

// ------------------------------------------------------------------ contador de dinero
/** pantalla con el dinero que falta. w de ancho, centro en (0,0) */
export function contador(x: X, valor: number, o: {arriba?: string; color?: string; brinca?: number; tapa?: string} = {}) {
	const color = o.color ?? '#ff4a5a';
	const w = 850;
	const h = 214;
	x.save();
	x.scale(1 + 0.05 * (o.brinca ?? 0), 1 + 0.05 * (o.brinca ?? 0));
	const c = caja(-w / 2, -h / 2, w, h, 26);
	sombraDe(x, c, '#1a1640', 34, 0, 16, 'rgba(6,4,30,.7)');
	pieza(x, c, lineal(x, 0, -h / 2, 0, h / 2, [0, '#6f78b8'], [0.12, '#454c8c'], [1, '#23264f']), () => {});
	const p = caja(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 16);
	pieza(x, p, lineal(x, 0, -h / 2, 0, h / 2, [0, '#0c0a22'], [1, '#17102e']), (d) => {
		d.fillStyle = con(color, 0.1);
		d.fillRect(-w / 2, -h / 2, w, h);
		// rayitas de pantalla
		d.fillStyle = 'rgba(255,255,255,.03)';
		for (let y = -h / 2; y < h / 2; y += 8) d.fillRect(-w / 2, y, w, 3);
		d.fillStyle = 'rgba(255,255,255,.07)';
		d.fill(poli([[-w / 2, -h / 2], [-w / 2 + 330, -h / 2], [-w / 2 + 200, h / 2], [-w / 2, h / 2]]));
	});
	texto(x, o.arriba ?? 'EN PELIGRO', 0, -h / 2 + 46, 44, mezcla(color, '#ffffff', 0.45), MAQUINA);
	const t = o.tapa ?? `$${Math.round(valor).toLocaleString('en-US')}`;
	x.save();
	x.shadowColor = color;
	x.shadowBlur = 30;
	texto(x, t, 0, 28, 142, mezcla(color, '#ffffff', 0.18), undefined, w - 90);
	x.shadowBlur = 0;
	texto(x, t, 0, 28, 142, mezcla(color, '#ffffff', 0.42), undefined, w - 90);
	x.restore();
	x.restore();
}

// ------------------------------------------------------------------ letrero de cerrado
/** letrero que cuelga de un clavo en (0,-32), de 92 x 34 */
export function cerrado(x: X, giro = 0) {
	x.save();
	x.translate(0, -32);
	x.rotate(giro);
	x.translate(0, 32);
	x.fillStyle = '#c9b27a';
	x.fill(trazo([[0, -32], [-34, -13]], 1.3, 1, 1));
	x.fill(trazo([[0, -32], [34, -13]], 1.3, 1, 1));
	const c = caja(-46, -15, 92, 34, 5);
	sombraDe(x, c, '#8f1830', 12, 3, 7);
	pieza(x, c, lineal(x, 0, -15, 0, 19, [0, '#f0566a'], [0.25, '#d4304a'], [1, '#8f1a34']), (d) => {
		d.strokeStyle = 'rgba(255,236,214,.92)';
		d.lineWidth = 1.5;
		d.stroke(caja(-42.6, -11.6, 85.2, 27.2, 3.4));
		d.fillStyle = 'rgba(255,255,255,.16)';
		d.fill(poli([[-46, -15], [4, -15], [-14, 19], [-46, 19]]));
	});
	texto(x, 'CERRADO', 0.6, 3.6, 25, 'rgba(70,6,24,.55)', undefined, 76);
	texto(x, 'CERRADO', 0, 2.6, 25, '#fff3dc', undefined, 76);
	for (const l of [-1, 1]) {
		x.fillStyle = radial(x, l * 34 - 0.5, -12.6, 2.4, [0, '#fff3c4'], [1, '#9c6c24']);
		x.fill(elipse(l * 34, -12, 2, 2));
	}
	x.restore();
	x.fillStyle = radial(x, -0.8, -33, 3.4, [0, '#ffffff'], [0.5, '#c4c8dc'], [1, '#6a6f94']);
	x.fill(elipse(0, -32, 2.6, 2.6));
}

// ------------------------------------------------------------------ teléfono de oficina
/** teléfono de disco, con la base en y = 0. suena: 0 quieto, 1 brincando */
export function telefono(x: X, t: number, suena = 0, color = '#e2b23a') {
	const v = suena * Math.sin(t * 62);
	x.save();
	x.rotate(0.02 * v);
	const osc = mezcla(color, '#3a1a4a', 0.5);
	// base
	const b = ruta([[-30, 0, 0.8], [-27, -9, 0.6], [-15, -26, 0.7], [15, -26, 0.7], [27, -9, 0.6], [30, 0, 0.8]]);
	sombraDe(x, b, osc, 10, 3, 5);
	pieza(x, b, lineal(x, 0, -27, 0, 0, [0, mezcla(color, '#ffffff', 0.45)], [0.3, color], [1, osc]), (d) => sombreado(d, b, -2, -1.4, 'rgba(60,20,60,.4)', 0.6));
	// disco
	const o = elipse(0, -13, 11.4, 9.6);
	pieza(x, o, radial(x, -3, -16, 15, [0, '#fffdf4'], [0.7, '#e9dfcb'], [1, '#a99fb4']));
	for (let i = 0; i < 9; i++) {
		const g = -2.6 + i * 0.62;
		x.fillStyle = 'rgba(46,30,70,.82)';
		x.fill(elipse(Math.cos(g) * 7.6, -13 + Math.sin(g) * 6.3, 1.5, 1.4));
	}
	x.fillStyle = color;
	x.fill(elipse(0, -13, 3.4, 3));
	// bocina, que brinca cuando suena
	x.translate(0, -31 - 3.4 * suena * Math.abs(Math.sin(t * 31)));
	x.rotate(0.07 * v);
	for (const l of [-1, 1]) {
		const c = ruta([[l * 15, -5], [l * 28, -5], [l * 32, 2], [l * 27, 7, 0.7], [l * 17, 7, 0.7], [l * 13, 1]]);
		pieza(x, c, lineal(x, 0, -6, 0, 8, [0, mezcla(color, '#ffffff', 0.4)], [0.4, color], [1, osc]));
	}
	const m = trazo([[-21, -3], [-10, -7.4], [10, -7.4], [21, -3]], 6.4, 1, 1);
	pieza(x, m, lineal(x, 0, -11, 0, -2, [0, mezcla(color, '#ffffff', 0.55)], [0.5, color], [1, osc]));
	x.restore();
}
/** rayitas de «ring» que salen de un punto */
export function ring(x: X, t: number, fuerza: number, color = '#fff0b0') {
	if (fuerza <= 0) return;
	const k = 0.5 + 0.5 * Math.sin(t * 31);
	x.fillStyle = con(color, clamp(fuerza));
	for (const l of [-1, 1]) for (const [g, r0] of [[-0.34, 0], [0.06, 2], [0.44, 0]] as [number, number][]) {
		const c = Math.cos(g) * l;
		const s = Math.sin(g);
		const r = 38 + r0 + 3 * k;
		x.fill(trazo([[c * r, -30 + s * r], [c * (r + 9 + 5 * k), -30 + s * (r + 9 + 5 * k)]], 2.4, 0.9, 0.5));
	}
}

// ------------------------------------------------------------------ sirena
/** torreta roja con la base en y = 0. Gira con t */
export function sirena(x: X, t: number, fuerza = 1) {
	const g = Math.sin(t * 9);
	const b = caja(-15, -6, 30, 6, [2, 2, 1, 1]);
	pieza(x, b, lineal(x, -15, 0, 15, 0, [0, '#8e93b8'], [0.3, '#e8ecff'], [1, '#4a4f7a']));
	const c = ruta([[-11, -6, 1], [-11, -18], [0, -26], [11, -18], [11, -6, 1]]);
	pieza(x, c, lineal(x, -12, 0, 12, 0, [0, '#7a0f26'], [clamp(0.5 + 0.36 * g - 0.14, 0.02, 0.7), '#ff3048'], [clamp(0.5 + 0.36 * g, 0.1, 0.9), '#ffd9c8'], [clamp(0.5 + 0.36 * g + 0.14, 0.2, 0.98), '#ff3048'], [1, '#7a0f26']), (d) => {
		d.fillStyle = 'rgba(255,255,255,.35)';
		d.fill(elipse(-5, -18, 2, 5, 0.3));
	});
	halo(x, 11 * g * 0.6, -15, 60 * fuerza, 54 * fuerza, '#ff3a4c', 0.8 * fuerza, 0.2);
}

// ------------------------------------------------------------------ letrero de la calle
/** letrero de calle en su poste. El centro del letrero está en (0,0) */
export function letreroCalle(x: X, nombre: string, abajo = 'CALLE') {
	const p = caja(-3.4, 14, 6.8, 220, 1);
	pieza(x, p, lineal(x, -3.4, 0, 3.4, 0, [0, '#5b6390'], [0.35, '#d5dcf6'], [1, '#474d78']));
	x.fillStyle = '#9aa2cc';
	x.fill(elipse(0, -21, 4.6, 4.6));
	x.fill(caja(-2.4, -20, 4.8, 6, 1));
	const c = caja(-62, -17, 124, 38, 5);
	sombraDe(x, c, '#0e4a44', 14, 4, 8);
	pieza(x, c, lineal(x, 0, -17, 0, 21, [0, '#2fae8c'], [0.2, '#1c8a72'], [1, '#0e5450']), (d) => {
		d.strokeStyle = 'rgba(240,255,246,.92)';
		d.lineWidth = 1.4;
		d.stroke(caja(-59, -14, 118, 32, 3.4));
		d.fillStyle = 'rgba(255,255,255,.12)';
		d.fill(poli([[-62, -17], [-4, -17], [-24, 21], [-62, 21]]));
	});
	texto(x, abajo, 0, -7.4, 8.4, '#d6fbe9', MAQUINA);
	texto(x, nombre, 0, 8, 25, '#fffdf2', undefined, 106);
}

// ------------------------------------------------------------------ barco
/** carguero visto de lado, con la línea de agua en y = 0. Mide unos 300 de largo y ve a la izquierda */
export function barco(x: X, nombre: string, t: number, luz = 1) {
	const r = azar(14);
	// torre de atrás
	const torre = (x0: number, y0: number, w: number, h: number) => {
		const c = caja(x0, y0, w, h, 3);
		pieza(x, c, lineal(x, x0, 0, x0 + w, 0, [0, '#fdf6e6'], [0.6, '#dcd6e6'], [1, '#9b96c0']));
		return c;
	};
	torre(86, -92, 46, 46);
	torre(80, -112, 58, 24);
	x.fillStyle = lineal(x, 0, -108, 0, -96, [0, '#ffe9a0'], [1, '#ffb948']);
	for (let i = 0; i < 5; i++) x.fill(caja(84 + i * 10.4, -106, 8, 9, 1.4));
	halo(x, 108, -101, 60, 24, '#ffc860', 0.45 * luz, 0.2);
	for (let i = 0; i < 4; i++) {
		x.fillStyle = i % 2 ? '#ffd880' : '#4a5588';
		x.fill(elipse(94 + i * 10, -74, 2.8, 2.8));
	}
	// chimenea
	const ch = caja(118, -142, 20, 32, 2);
	pieza(x, ch, lineal(x, 118, 0, 138, 0, [0, '#e0566a'], [1, '#8a2140']), (d) => {
		d.fillStyle = '#fff1d6';
		d.fillRect(110, -132, 40, 6);
	});
	// antena con foco
	x.fillStyle = '#c4c9e4';
	x.fill(caja(95, -136, 2, 26));
	x.fill(caja(88, -128, 16, 1.6));
	// contenedores
	const cols = ['#e8a53a', '#3f9fc4', '#d8506a', '#57b487', '#8a6fd0', '#e6c04a'];
	for (let f = 0; f < 3; f++) for (let i = 0; i < 5 - (f === 2 ? 2 : 0); i++) {
		const x0 = -104 + i * 35 + (f === 2 ? 17 : 0);
		const y0 = -46 - 17 * (f + 1);
		const c = caja(x0, y0, 34, 16.4, 1);
		const col = cols[Math.floor(r() * 6)];
		pieza(x, c, lineal(x, 0, y0, 0, y0 + 17, [0, mezcla(col, '#ffffff', 0.25)], [1, mezcla(col, '#2a1650', 0.4)]), (d) => {
			d.fillStyle = 'rgba(20,14,60,.24)';
			for (let k = 0; k < 8; k++) d.fillRect(x0 + 2 + k * 4.2, y0 + 1.6, 1.5, 13.4);
		});
	}
	// casco
	const cas = ruta([[-158, -58, 1], [-138, -47, 0.6], [146, -46, 1], [140, 4, 0.7], [128, 14, 1], [-112, 14, 1], [-134, 0]]);
	sombraDe(x, cas, '#1c2250', 16, 0, 6);
	pieza(x, cas, lineal(x, 0, -56, 0, 12, [0, '#4d5fb0'], [0.18, '#33428c'], [0.62, '#222c66'], [0.64, '#c23a4e'], [1, '#7a1c38']), (d) => {
		d.fillStyle = 'rgba(210,222,255,.5)';
		d.fill(trazo([[-156, -56], [-136, -46], [146, -45]], 2.2, 1, 1));
		d.fillStyle = 'rgba(255,250,236,.85)';
		d.fillRect(-170, -15.4, 340, 1.8);
		d.fillStyle = 'rgba(10,10,46,.28)';
		d.fill(poli([[-40, -60], [160, -60], [160, 20], [40, 20]]));
	});
	for (let i = 0; i < 5; i++) {
		const px = 16 + i * 22;
		x.fillStyle = '#c9d2f2';
		x.fill(elipse(px, -31, 5, 5));
		x.fillStyle = '#ffce6a';
		x.fill(elipse(px, -31, 3.4, 3.4));
	}
	texto(x, nombre, -74, -29.4, 26, 'rgba(10,8,40,.6)', undefined, 98);
	texto(x, nombre, -75, -31, 26, '#fff8e4', undefined, 98);
	// ancla
	x.save();
	x.translate(-128, -30);
	x.strokeStyle = '#dbe2fa';
	x.lineWidth = 2;
	x.lineCap = 'round';
	x.beginPath();
	x.moveTo(0, -5);
	x.lineTo(0, 7);
	x.moveTo(-5.4, 2.4);
	x.quadraticCurveTo(0, 11, 5.4, 2.4);
	x.moveTo(-3, -2);
	x.lineTo(3, -2);
	x.stroke();
	x.beginPath();
	x.arc(0, -7, 2, 0, 7);
	x.stroke();
	x.restore();
	// humito
	for (let i = 0; i < 4; i++) {
		const k = (t * 0.35 + i / 4) % 1;
		x.fillStyle = `rgba(214,206,236,${0.34 * (1 - k)})`;
		x.fill(elipse(128 + 34 * k, -146 - 40 * k, 7 + 13 * k, 6 + 10 * k));
	}
}
/** letrero de prohibido, de radio 20 */
export function prohibido(x: X) {
	const c = elipse(0, 0, 20, 20);
	sombraDe(x, c, '#8f1830', 10, 2, 5);
	pieza(x, c, radial(x, -6, -8, 32, [0, '#ff7a86'], [0.5, '#d8283f'], [1, '#8a1230']));
	x.fillStyle = '#fff6e6';
	x.fill(elipse(0, 0, 14.6, 14.6));
	x.save();
	x.rotate(-0.78);
	x.fillStyle = '#d8283f';
	x.fill(caja(-15, -2.7, 30, 5.4));
	x.restore();
}
