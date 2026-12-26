import {azar, clamp, con, elipse, halo, Hoja, lerp, lineal, mezcla, poli, radial, ruido, ruta, suave, textura, trazo, type X} from './pincel';

/* Una calle de Londres de noche, con lluvia. A la izquierda la calle se va hacia la neblina; a la derecha hay una pared de ladrillo.
   Se pinta por capas de lejos a cerca, y casi todo se guarda ya pintado: en el video solo se mueven la lluvia, la neblina y las luces. */

export const W = 1080;
export const H = 1920;
/** cámara: punto de fuga, distancia focal y altura de los ojos (metros) */
export const CAM = {x: 455, y: 1000, f: 2240, alto: 1.35};
export const a2d = (x: number, y: number, z: number): [number, number] => [CAM.x + (CAM.f * x) / z, CAM.y + (CAM.f * (CAM.alto - y)) / z];
export const PARED = {z: 5, x: 0.413};
const NOCHE = '#0a1120';

/** -1 mientras se pinta el reflejo: todo queda de cabeza, desde el piso */
let ESPEJO = 1;
/** pinta una figura plana que está sobre un muro que se aleja (x fijo) */
const enMuro = (x: number, z0: number, z1: number, y0: number, y1: number) => poli([a2d(x, y0 * ESPEJO, z0), a2d(x, y1 * ESPEJO, z0), a2d(x, y1 * ESPEJO, z1), a2d(x, y0 * ESPEJO, z1)]);
/** pedazo de piso */
const enPiso = (x0: number, x1: number, z0: number, z1: number, y = 0) => poli([a2d(x0, y, z0), a2d(x1, y, z0), a2d(x1, y, z1), a2d(x0, y, z1)]);
/** cuánta neblina hay entre la cámara y algo que está a z metros */
const niebla = (z: number) => 1 - Math.exp(-Math.max(0, z - 5) / 24);

function cielo(x: X) {
	x.fillStyle = lineal(x, 0, 0, 0, CAM.y, [0, '#070c19'], [0.42, '#101c2f'], [0.72, '#25404f'], [1, '#5d7f83']);
	x.fillRect(0, 0, W, CAM.y + 2);
	// resplandor de la ciudad dentro de la neblina
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(CAM.x, CAM.y - 10);
	x.scale(1, 0.86);
	x.fillStyle = radial(x, 0, 0, 760, [0, con('#e8d6a4', 0.95)], [0.16, con('#c9c29a', 0.62)], [0.38, con('#7fa09a', 0.34)], [0.7, con('#3f6470', 0.14)], [1, con('#2a4658', 0)]);
	x.fillRect(-900, -1200, 1800, 1400);
	x.restore();
}

function torre(x: X) {
	// torre del reloj, muy lejos: casi se la come la neblina
	x.save();
	x.translate(402, 1000);
	const s = 1;
	x.scale(s, s);
	x.globalAlpha = 0.5;
	x.fillStyle = '#22384a';
	x.fill(poli([[-27, 0], [-27, -236], [-31, -240], [-31, -304], [-26, -310], [-22, -334], [-15, -340], [-15, -354], [-8, -372], [-1.6, -412], [0, -426], [1.6, -412], [8, -372], [15, -354], [15, -340], [22, -334], [26, -310], [31, -304], [31, -240], [27, -236], [27, 0]]));
	x.globalAlpha = 0.35;
	x.fillStyle = '#0f1f30';
	for (const q of [-18, -9, 0, 9, 18]) x.fillRect(q - 1.6, -226, 3.2, 200);
	x.globalAlpha = 1;
	const g = radial(x, 0, -272, 23, [0, '#fff2c4'], [0.75, '#ffe19a'], [1, '#d9a95a']);
	x.fillStyle = g;
	x.fill(elipse(0, -272, 21, 21));
	x.fillStyle = '#3a3630';
	x.fill(trazo([[0, -272], [-7, -284]], 3.4, 1, 0.5));
	x.fill(trazo([[0, -272], [1.5, -289]], 2.4, 1, 0.5));
	x.globalAlpha = 0.5;
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2;
		x.fill(elipse(Math.sin(a) * 17.4, -272 - Math.cos(a) * 17.4, 1.3, 1.3));
	}
	x.restore();
	halo(x, 402, 728, 120, 120, '#ffd98c', 0.42);
}

/** casas de la acera izquierda, en fila hacia la neblina */
function casas(x: X, X0: number, lado: 1 | -1, semilla: number, zs: number[], alto: (i: number) => number) {
	const r = azar(semilla);
	for (let i = zs.length - 2; i >= 0; i--) {
		const z0 = zs[i];
		const z1 = zs[i + 1];
		const h = alto(i);
		const zm = (z0 + z1) / 2;
		const k = niebla(zm);
		const vis = 1 - k * 0.9;
		const tono = ['#152436', '#1a2334', '#13202f', '#1c2738'][i % 4];
		x.globalAlpha = vis;
		x.fillStyle = tono;
		x.fill(enMuro(X0, z0, z1, 0, h));
		// chimenea y techo
		const [cx, cy] = a2d(X0 + lado * -0.4, h * ESPEJO, z0 + (z1 - z0) * 0.3);
		const s = CAM.f / zm;
		x.fillRect(cx - 0.5 * s * 0.5, cy - 1.5 * s * ESPEJO, 0.5 * s, 1.7 * s * ESPEJO);
		for (const q of [-0.16, 0.04, 0.2]) x.fillRect(cx + q * s - 0.05 * s, cy - 1.86 * s * ESPEJO, 0.1 * s, 0.4 * s * ESPEJO);
		// cornisas
		x.fillStyle = mezcla(tono, '#4b6473', 0.4);
		for (const y of [h - 0.18, h * 0.64, h * 0.33]) x.fill(enMuro(X0, z0, z1, y, y + 0.16));
		x.fillStyle = mezcla(tono, '#02040a', 0.5);
		x.fill(enMuro(X0, z0, z0 + 0.14, 0, h));
		// ventanas: tres pisos
		const nv = 3;
		for (let p = 0; p < 3; p++)
			for (let v = 0; v < nv; v++) {
				const a = z0 + ((z1 - z0) * (v + 0.24)) / nv;
				const b = a + ((z1 - z0) / nv) * 0.56;
				const y0 = [1.05, h * 0.39, h * 0.7][p];
				const y1 = [2.75, h * 0.6, h * 0.89][p];
				const puerta = p === 0 && v === i % 3;
				const luz = !puerta && r() < 0.42;
				x.globalAlpha = vis;
				x.fillStyle = '#0a121e';
				x.fill(enMuro(X0, a - 0.08, b + 0.08, puerta ? 0 : y0 - 0.1, y1 + 0.12));
				x.globalAlpha = luz ? Math.min(1, vis + 0.3) : vis;
				x.fillStyle = luz ? (r() < 0.5 ? '#ffc66d' : '#f2a552') : puerta ? '#3d1a28' : '#233a4c';
				x.fill(enMuro(X0, a, b, puerta ? 0.05 : y0, y1));
				if (!puerta) {
					x.fillStyle = luz ? con('#6a3b16', 0.8) : con('#0a121e', 0.8);
					x.fill(enMuro(X0, (a + b) / 2 - 0.045, (a + b) / 2 + 0.045, y0, y1));
					x.fill(enMuro(X0, a, b, (y0 + y1) / 2 - 0.04, (y0 + y1) / 2 + 0.04));
				}
				if (luz) {
					const [hx, hy] = a2d(X0, ((y0 + y1) / 2) * ESPEJO, (a + b) / 2);
					halo(x, hx, hy, 1.1 * s, 1.6 * s, '#ffb45a', 0.3);
				}
			}
	}
	x.globalAlpha = 1;
}

/** farol de hierro: s es cuántos pixeles mide un metro */
export function farol(x: X, px: number, py: number, s: number, vis = 1, color = '#060b14', luz = 1) {
	x.save();
	x.translate(px, py);
	x.scale(s, s * ESPEJO);
	x.globalAlpha = vis;
	x.fillStyle = color;
	x.fill(poli([[-0.2, 0], [-0.17, -0.1], [-0.13, -0.16], [-0.12, -0.55], [-0.08, -0.62], [-0.055, -0.95], [-0.04, -2.75], [-0.07, -2.8], [-0.05, -2.88], [0.05, -2.88], [0.07, -2.8], [0.04, -2.75], [0.055, -0.95], [0.08, -0.62], [0.12, -0.55], [0.13, -0.16], [0.17, -0.1], [0.2, 0]]));
	// travesaño para la escalera
	x.fill(poli([[-0.3, -2.62], [0.3, -2.62], [0.3, -2.58], [-0.3, -2.58]]));
	x.fill(elipse(-0.3, -2.6, 0.035, 0.035));
	x.fill(elipse(0.3, -2.6, 0.035, 0.035));
	// vidrio
	x.globalAlpha = 1;
	x.fillStyle = lineal(x, 0, -3.42, 0, -2.88, [0, '#ffe7ae'], [0.6, '#ffd07a'], [1, '#f0a24a']);
	x.fill(poli([[-0.1, -2.9], [-0.18, -3.38], [0.18, -3.38], [0.1, -2.9]]));
	x.fillStyle = '#fffbe6';
	x.fill(elipse(0, -3.14, 0.055, 0.1));
	x.globalAlpha = vis;
	x.fillStyle = color;
	for (const [a, b] of [[-0.1, -0.18], [0.1, 0.18], [0, 0]]) x.fill(poli([[a - 0.012, -2.9], [b - 0.012, -3.38], [b + 0.012, -3.38], [a + 0.012, -2.9]]));
	x.fill(poli([[-0.23, -3.36], [-0.2, -3.42], [-0.1, -3.53], [-0.05, -3.56], [-0.03, -3.64], [0, -3.7], [0.03, -3.64], [0.05, -3.56], [0.1, -3.53], [0.2, -3.42], [0.23, -3.36]]));
	x.restore();
	const [hx, hy] = [px, py - 3.14 * s * ESPEJO];
	halo(x, hx, hy, 3.1 * s, 3.1 * s, '#ffc873', 0.62 * luz);
	halo(x, hx, hy, 0.95 * s, 0.95 * s, '#fff1c8', 0.85 * luz);
}

/** pared de ladrillo de frente, sin luz: la luz se le echa después */
function ladrillos(x: X) {
	const s = CAM.f / PARED.z;
	const x0 = a2d(PARED.x, 0, PARED.z)[0];
	const base = a2d(0, 0, PARED.z)[1];
	x.fillStyle = '#6d5a50';
	x.fillRect(x0, 0, W - x0, base);
	const r = azar(91);
	const bw = 0.235 * s;
	const bh = 0.078 * s;
	x.save();
	x.beginPath();
	x.rect(x0, 0, W - x0, base);
	x.clip();
	let fila = 0;
	for (let y = base; y > -bh; y -= bh, fila++) {
		let bx = x0 - (fila % 2 ? bw * 0.5 : 0);
		let i = 0;
		while (bx < W) {
			const corto = (i + (fila % 2)) % 3 === 2;
			const w = corto ? bw * 0.5 : bw;
			const c = ['#8a4a3a', '#7c4135', '#96543f', '#6f3b33', '#84503f', '#a05c44'][Math.floor(r() * 6)];
			const g = 3.2;
			x.fillStyle = c;
			const q = r() * 1.6;
			x.beginPath();
			x.roundRect(bx + g / 2 + q * 0.4, y - bh + g / 2 + q * 0.3, w - g - q * 0.6, bh - g - q * 0.4, 3);
			x.fill();
			x.fillStyle = con('#ffd9b0', 0.13 + r() * 0.1);
			x.fillRect(bx + g, y - bh + g / 2, w - g * 2, 2.6);
			x.fillStyle = con('#1a0a0a', 0.28);
			x.fillRect(bx + g, y - g - 2, w - g * 2, 3);
			if (r() < 0.14) {
				x.fillStyle = con('#2a1512', 0.35);
				x.fillRect(bx + g / 2, y - bh + g / 2, w - g, bh - g);
			}
			bx += w;
			i++;
		}
	}
	// manchas de humedad que bajan
	const v = textura(256, ruido(256, 5, 5, 4), '#0b1018', (k) => clamp((k - 0.46) * 3.2) * 0.5);
	x.drawImage(v.c, x0 - 40, -60, 620, 1750);
	x.restore();
	// esquina de piedra labrada
	const bloque = 0.3 * s;
	let j = 0;
	for (let y = base - 0.42 * s; y > -bloque; y -= bloque, j++) {
		const w = (j % 2 ? 0.25 : 0.4) * s;
		x.fillStyle = ['#b7ab98', '#a99d8b', '#bdb09c'][j % 3];
		x.beginPath();
		x.roundRect(x0, y - bloque + 3, w, bloque - 6, 5);
		x.fill();
		x.fillStyle = con('#fff4dc', 0.35);
		x.fillRect(x0 + 5, y - bloque + 4, w - 10, 5);
		x.fillStyle = con('#1c1614', 0.4);
		x.fillRect(x0 + 5, y - 10, w - 10, 6);
		x.fillStyle = con('#3a2c28', 0.25);
		x.fillRect(x0 + w - 7, y - bloque + 6, 6, bloque - 12);
	}
	// zócalo
	x.fillStyle = '#8d8375';
	x.fillRect(x0 - 8, base - 0.42 * s, W - x0 + 8, 0.42 * s);
	x.fillStyle = con('#fff4dc', 0.3);
	x.fillRect(x0 - 8, base - 0.42 * s, W - x0 + 8, 6);
	x.fillStyle = con('#120d0c', 0.35);
	x.fillRect(x0 - 8, base - 26, W - x0 + 8, 26);
	for (let q = x0 + 0.62 * s; q < W; q += 0.7 * s) x.fillRect(q, base - 0.42 * s + 6, 4, 0.42 * s - 10);
}

/** costado de la esquina: el mismo edificio, que sigue calle adentro */
function costado(x: X) {
	const z = [5, 7.5, 10, 13, 17, 22, 30, 42, 60];
	const r = azar(17);
	for (let i = z.length - 2; i >= 0; i--) {
		const zm = (z[i] + z[i + 1]) / 2;
		const vis = 1 - niebla(zm) * 0.9;
		const alto = 9.5;
		x.globalAlpha = vis;
		x.fillStyle = i % 2 ? '#1a2130' : '#161d2b';
		x.fill(enMuro(PARED.x, z[i], z[i + 1], 0, alto));
		x.fillStyle = '#2c3a49';
		for (const y of [0.42, 3.4, 6.4]) x.fill(enMuro(PARED.x, z[i], z[i + 1], y, y + 0.16));
		for (let p = 0; p < 3; p++) {
			const a = lerp(z[i], z[i + 1], 0.32);
			const b = lerp(z[i], z[i + 1], 0.68);
			const y0 = [1.1, 4.1, 7][p];
			const y1 = y0 + 1.75;
			const luz = r() < 0.4 && i > 2;
			x.globalAlpha = vis;
			x.fillStyle = '#070d17';
			x.fill(enMuro(PARED.x, a * 0.985, b * 1.015, y0 - 0.12, y1 + 0.12));
			x.fillStyle = luz ? '#ffbe66' : '#22364a';
			x.fill(enMuro(PARED.x, a, b, y0, y1));
			if (luz) {
				const [hx, hy] = a2d(PARED.x, ((y0 + y1) / 2) * ESPEJO, (a + b) / 2);
				halo(x, hx, hy, (1.3 * CAM.f) / zm, (1.6 * CAM.f) / zm, '#ffb45a', 0.3);
			}
		}
	}
	x.globalAlpha = 1;
}

/** empedrado mojado */
function empedrado(x: X) {
	const r = azar(33);
	const filas: number[] = [];
	for (let z = 3.12; z < 24; z *= 1.052) filas.push(z);
	x.fillStyle = lineal(x, 0, CAM.y, 0, H, [0, '#31474f'], [0.12, '#1c2c39'], [0.4, '#111c29'], [1, '#0a111c']);
	x.fillRect(0, CAM.y, W, H - CAM.y);
	for (let i = filas.length - 2; i >= 0; i--) {
		const z0 = filas[i];
		const z1 = filas[i + 1];
		const s = CAM.f / z0;
		const y0 = a2d(0, 0, z0)[1];
		const y1 = a2d(0, 0, z1)[1];
		const an = 0.235;
		const izq = -CAM.x / s - an;
		const der = (W - CAM.x) / s + an;
		const vis = clamp((y0 - CAM.y - 60) / 160);
		if (vis <= 0) continue;
		x.globalAlpha = vis;
		for (let q = Math.floor(izq / an) * an + (i % 2 ? an / 2 : 0) + (r() - 0.5) * 0.05; q < der; ) {
			const w = an * (0.82 + r() * 0.36);
			const [ax] = a2d(q + 0.012, 0, z0);
			const [bx] = a2d(q + w - 0.012, 0, z0);
			const [cx] = a2d(q + w - 0.012, 0, z1);
			const [dx] = a2d(q + 0.012, 0, z1);
			const g = (y0 - y1) * 0.1;
			const lomo = (y0 - y1) * 0.16;
			const p = ruta([[ax, y0 - g * 1.6, 0.35], [(ax + bx) / 2, y0 - g * 0.6], [bx, y0 - g * 1.6, 0.35], [cx, y1 + g, 0.35], [(cx + dx) / 2, y1 + g * 0.2 - lomo * 0.4], [dx, y1 + g, 0.35]]);
			const base = ['#182433', '#1c2a3a', '#141f2d', '#1f2c3b', '#1a2636'][Math.floor(r() * 5)];
			x.fillStyle = lineal(x, 0, y1, 0, y0, [0, mezcla(base, '#6d8f98', 0.34)], [0.32, mezcla(base, '#3b5666', 0.2)], [1, mezcla(base, '#04070d', 0.45)]);
			x.fill(p);
			q += w;
		}
	}
	x.globalAlpha = 1;
}

/** dónde pega la linterna en la pared */
export const DISCO = {x: 884, y: 932, rx: 304, ry: 336};

export class Calle {
	/** fondo completo sin los personajes */
	fondo = new Hoja(W, H);
	/** solo la pared iluminada por la linterna (para poder apagarla o moverla) */
	pared = new Hoja(W, H);
	piso = new Hoja(W, H);
	/** la misma pared con la linterna apagada: es lo que se ve donde cae una sombra */
	paredSin = new Hoja(W, H);
	/** dónde hay charco: los reflejos solo se ven ahí */
	mojado = new Hoja(W, H);
	private brillo: Hoja;
	private nube: Hoja;
	constructor() {
		// --- cielo y torre
		const lejos = new Hoja(W, H);
		cielo(lejos.x);
		torre(lejos.x);
		// --- casas y faroles, al derecho y también de cabeza para el reflejo
		const casa = (esp: 1 | -1) => {
			const h = new Hoja(W, H);
			ESPEJO = esp;
			casas(h.x, -3.3, -1, 8, [13.6, 17.5, 21.5, 26, 31, 38, 46, 56, 70, 92], (i) => [9.3, 9.6, 8.9, 9.8, 9.1, 9.9, 9.2, 9.6, 9.2][i]);
			for (const [q, z] of [[-1.9, 52], [-2, 36], [-2.1, 25], [-2.2, 17.5]]) {
				const [px, py] = a2d(q, 0, z);
				farol(h.x, px, py, CAM.f / z, 1 - niebla(z) * 0.8, '#0a1420', 1);
			}
			costado(h.x);
			ESPEJO = 1;
			return h;
		};
		const medio = casa(1);
		const volteada = casa(-1);
		// neblina baja al fondo
		this.nube = textura(256, ruido(256, 23, 3, 5), '#c9d6cf', (k) => suave((k - 0.38) * 2.6));
		this.nube.x.globalCompositeOperation = 'destination-in';
		this.nube.x.fillStyle = lineal(this.nube.x, 0, 0, 0, 256, [0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,1)'], [0.75, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']);
		this.nube.x.fillRect(0, 0, 256, 256);
		const xl = lejos.x;
		xl.save();
		xl.globalCompositeOperation = 'screen';
		xl.globalAlpha = 0.34;
		xl.drawImage(this.nube.c, -200, 740, 1500, 460);
		xl.globalAlpha = 0.22;
		xl.drawImage(this.nube.c, -500, 520, 1700, 640);
		xl.restore();

		// --- pared de la derecha, con su mapa de luz
		const cruda = new Hoja(W, H);
		ladrillos(cruda.x);
		const luz = new Hoja(W, H);
		const l = luz.x;
		l.fillStyle = lineal(l, 0, 0, 0, 1605, [0, '#0c1220'], [0.35, '#141c2c'], [0.75, '#1b2331'], [1, '#141a26']);
		l.fillRect(0, 0, W, H);
		// rebote frío de la calle en la esquina
		l.globalCompositeOperation = 'screen';
		l.fillStyle = lineal(l, 638, 0, 760, 0, [0, con('#6f959b', 0.5)], [0.35, con('#48686f', 0.22)], [1, con('#48686f', 0)]);
		l.fillRect(600, 420, 200, 1200);
		const apagada = new Hoja(W, H);
		apagada.x.drawImage(luz.c, 0, 0);
		// círculo de la linterna
		const {x: dx, y: dy, rx, ry} = DISCO;
		l.save();
		l.translate(dx, dy);
		l.scale(rx, ry);
		l.fillStyle = radial(l, 0, 0, 1.7, [0, '#fff8e0'], [0.3, '#fff2c8'], [0.5, '#ffe8b0'], [0.57, '#ffdd98'], [0.6, con('#c99249', 0.8)], [0.65, con('#7a4d28', 0.42)], [0.8, con('#3b2a26', 0.2)], [1, con('#1c2030', 0)]);
		l.fillRect(-1.8, -1.8, 3.6, 3.6);
		l.restore();
		// resplandor dorado que sube desde el paquete
		l.fillStyle = radial(l, 760, 1700, 420, [0, con('#ffb648', 0.6)], [0.4, con('#b8712a', 0.3)], [1, con('#5a3218', 0)]);
		l.fillRect(300, 1200, 900, 800);
		this.pared.x.drawImage(cruda.c, 0, 0);
		this.pared.x.globalCompositeOperation = 'multiply';
		this.pared.x.drawImage(luz.c, 0, 0);
		const ap = this.paredSin.x;
		ap.drawImage(cruda.c, 0, 0);
		ap.globalCompositeOperation = 'multiply';
		ap.drawImage(apagada.c, 0, 0);
		ap.globalCompositeOperation = 'destination-in';
		ap.drawImage(cruda.c, 0, 0);
		// el círculo quema un poquito, como luz de verdad
		this.pared.x.globalCompositeOperation = 'screen';
		this.pared.x.save();
		this.pared.x.translate(dx, dy);
		this.pared.x.scale(rx, ry);
		this.pared.x.fillStyle = radial(this.pared.x, 0, 0, 1, [0, con('#ffe7a8', 0.5)], [0.7, con('#ffd98a', 0.38)], [0.94, con('#f2b964', 0.26)], [1, con('#f2b964', 0)]);
		this.pared.x.fillRect(-1, -1, 2, 2);
		this.pared.x.restore();
		this.pared.x.globalCompositeOperation = 'destination-in';
		this.pared.x.drawImage(cruda.c, 0, 0);

		// --- piso: empedrado más el reflejo de todo lo de arriba
		empedrado(this.piso.x);
		const ref = new Hoja(W, H);
		const e = ref.x;
		// primero se junta lo que se refleja, y luego el agua lo estira hacia abajo
		const junta = new Hoja(W, H * 1.5);
		junta.x.save();
		junta.x.translate(0, CAM.y * 2);
		junta.x.scale(1, -1);
		junta.x.drawImage(lejos.c, 0, 0, W, CAM.y, 0, 0, W, CAM.y);
		junta.x.restore();
		junta.x.drawImage(volteada.c, 0, 0);
		e.globalAlpha = 0.15;
		for (let i = 0; i < 10; i++) e.drawImage(junta.c, 0, CAM.y, W, H - CAM.y, 0, CAM.y, W, (H - CAM.y) * (1 + i * 0.035 + i * i * 0.004));
		e.globalAlpha = 1;
		// la pared también se refleja, desde su base
		const base = a2d(0, 0, PARED.z)[1];
		e.save();
		e.beginPath();
		e.rect(a2d(PARED.x, 0, PARED.z)[0] - 8, base, W, H - base);
		e.clip();
		e.clearRect(0, base, W, H);
		e.translate(0, base * 2);
		e.scale(1, -1);
		e.globalAlpha = 0.2;
		for (let i = 0; i < 6; i++) e.drawImage(this.pared.c, 0, -i * 46, W, H);
		e.restore();
		// solo brilla donde está mojado y más cerca del horizonte
		this.brillo = textura(512, ruido(512, 71, 5, 5), '#ffffff', (k) => 0.3 + 0.7 * suave((k - 0.42) * 5));
		const mas = this.mojado;
		// los charcos van acostados en el piso: cada renglón se achica según lo lejos que está
		for (let y = CAM.y + 1; y < H; y += 2) {
			const z = (CAM.f * CAM.alto) / (y - CAM.y);
			const ancho = clamp((z / 9) * 512, 8, 512);
			mas.x.drawImage(this.brillo.c, 256 - ancho / 2, (z * 74) % 511, ancho, 1, 0, y, W, 2);
		}
		e.globalCompositeOperation = 'destination-in';
		e.drawImage(mas.c, 0, 0);
		e.fillStyle = lineal(e, 0, CAM.y, 0, H, [0, 'rgba(0,0,0,1)'], [0.3, 'rgba(0,0,0,.9)'], [0.65, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,.5)']);
		e.fillRect(0, 0, W, H);
		const p = this.piso.x;
		p.globalCompositeOperation = 'screen';
		p.globalAlpha = 1;
		p.drawImage(ref.c, 0, 0);
		p.globalAlpha = 1;
		p.globalCompositeOperation = 'source-over';
		p.clearRect(0, 0, W, CAM.y);

		// --- todo junto
		const f = this.fondo.x;
		f.fillStyle = NOCHE;
		f.fillRect(0, 0, W, H);
		// lo de lejos va un poquito fuera de foco, como en el cine
		f.filter = 'blur(1.6px)';
		f.drawImage(lejos.c, 0, 0);
		f.filter = 'none';
		f.drawImage(this.piso.c, 0, 0);
		// acera de enfrente
		f.fillStyle = lineal(f, 0, CAM.y, 0, 1330, [0, con('#8fa5a2', 0.5)], [0.35, con('#4b6470', 0.5)], [1, con('#2b3d4c', 0.5)]);
		f.fill(enPiso(-3.3, -1.75, 9, 80));
		f.fillStyle = con('#04080f', 0.6);
		f.fill(enPiso(-1.75, -1.66, 9, 80));
		f.fillStyle = con('#b9cbc6', 0.35);
		f.fill(enPiso(-1.8, -1.75, 9, 80));
		// detrás de las casas hay neblina, no piso
		const bajo = lineal(f, 0, 0, CAM.x, 0, [0, '#3c5862'], [0.5, '#6d8a88'], [1, '#d8caa0']);
		f.fillStyle = bajo;
		f.fill(enMuro(-3.3, 9, 92, 0, 1.37));
		f.fillStyle = lineal(f, 640, 0, CAM.x, 0, [0, '#1d2a38'], [0.6, '#48626a'], [1, '#d8caa0']);
		f.fill(enMuro(PARED.x, 5, 60, 0, 1.37));
		f.fillStyle = lineal(f, 0, CAM.y - 6, 0, CAM.y + 170, [0, con('#d2c8a4', 0)], [0.05, con('#cfc6a3', 0.95)], [0.22, con('#a9ae9a', 0.62)], [0.55, con('#6f8782', 0.28)], [1, con('#4b6470', 0)]);
		f.fillRect(0, CAM.y - 6, W, 176);
		f.filter = 'blur(1.6px)';
		f.drawImage(medio.c, 0, 0);
		f.filter = 'none';
		f.save();
		f.globalCompositeOperation = 'screen';
		f.translate(CAM.x, CAM.y + 6);
		f.scale(1, 0.2);
		f.fillStyle = radial(f, 0, 0, 620, [0, con('#f0dcae', 0.85)], [0.3, con('#b9b795', 0.5)], [0.65, con('#64807f', 0.24)], [1, con('#3b5563', 0)]);
		f.fillRect(-700, -700, 1400, 1400);
		f.restore();
		f.drawImage(this.pared.c, 0, 0);
		// sombra donde la pared toca el piso
		f.fillStyle = lineal(f, 0, base - 6, 0, base + 60, [0, con('#03060c', 0.75)], [1, con('#03060c', 0)]);
		f.fillRect(a2d(PARED.x, 0, PARED.z)[0] - 8, base - 6, W, 70);
	}
	/** neblina que pasa despacio */
	neblina(x: X, t: number, y: number, alto: number, fuerza: number, vel = 14, color?: string) {
		x.save();
		x.globalCompositeOperation = 'screen';
		x.globalAlpha = fuerza;
		const w = 1500;
		const c = ((t * vel) % w) - w;
		for (let i = 0; i < 3; i++) x.drawImage(this.nube.c, c + i * w - 1, y, w + 2, alto);
		x.restore();
		void color;
	}
}

/** lluvia: rayitas inclinadas; luz dice qué tanto brillan en cada punto */
export function lluvia(x: X, t: number, n: number, semilla: number, largo: number, grueso: number, vel: number, color: string, alfa: number, luz?: (px: number, py: number) => number, borroso = 0) {
	const r = azar(semilla);
	const inc = -0.2;
	x.save();
	x.globalCompositeOperation = 'screen';
	x.lineCap = 'round';
	if (borroso) x.filter = `blur(${borroso}px)`;
	const niveles = 6;
	const grupos: Path2D[] = Array.from({length: niveles}, () => new Path2D());
	for (let i = 0; i < n; i++) {
		const x0 = r() * (W + 500) - 60;
		const y0 = r() * (H + 300);
		const v = vel * (0.8 + r() * 0.4);
		const l = largo * (0.6 + r() * 0.8);
		const y = ((y0 + v * t) % (H + 300)) - 150;
		const px = x0 + inc * y;
		const b = clamp((luz ? luz(px, y) : 1) * (0.45 + r() * 0.55));
		const g = grupos[Math.min(niveles - 1, Math.floor(b * niveles))];
		g.moveTo(px, y);
		g.lineTo(px + inc * l, y + l);
	}
	grupos.forEach((g, i) => {
		x.strokeStyle = con(color, (alfa * (i + 0.6)) / niveles);
		x.lineWidth = grueso * (0.75 + (0.5 * i) / niveles);
		x.stroke(g);
	});
	x.restore();
}
/** gotas que revientan en el piso */
export function salpica(x: X, t: number, n: number, semilla: number, color: string, alfa: number, y0 = 1330, y1 = 1910) {
	const r = azar(semilla);
	x.save();
	x.globalCompositeOperation = 'screen';
	for (let i = 0; i < n; i++) {
		const cada = 0.55 + r() * 0.7;
		const fase = r() * cada;
		const u = (t + fase) / cada;
		const q = azar(Math.floor(u) * 131 + i * 7 + semilla);
		const px = q() * W;
		const py = lerp(y0, y1, q() ** 0.8);
		const k = (u % 1) * 3.2;
		if (k > 1) continue;
		const s = ((py - CAM.y) / 900) * 1.15;
		x.strokeStyle = con(color, alfa * (1 - k));
		x.lineWidth = 2.2 * s + 0.4;
		x.beginPath();
		x.ellipse(px, py, (5 + 30 * k) * s, (1.6 + 8.5 * k) * s, 0, 0, Math.PI * 2);
		x.stroke();
		x.fillStyle = con(color, alfa * (1 - k) * 1.1);
		for (let j = 0; j < 3; j++) {
			const a = -Math.PI * (0.2 + 0.3 * j) + (q() - 0.5) * 0.7;
			const d = (6 + (16 + 14 * q()) * k) * s;
			x.beginPath();
			x.arc(px + Math.cos(a) * d * 0.8, py + Math.sin(a) * d * (1.5 - k) + 26 * k * k * s, (2.3 - k) * s, 0, 7);
			x.fill();
		}
	}
	x.restore();
}
