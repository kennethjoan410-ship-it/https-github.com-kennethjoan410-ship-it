import {clamp, con, Hoja, radial, type X} from './pincel';

/* Cámara y capas con luz. Cada personaje se pinta en su capa, se le echa la luz y se pega en la escena.
   Todo se limita a la caja donde está el personaje: así cada cuadro se pinta mucho más rápido. */

export const W = 1080;
export const H = 1920;
/** x, y, ancho y alto, en medidas de la escena */
export type Caja = [number, number, number, number];

/** qué punto de la escena queda al centro, cuánto se acerca y cuánto se ladea */
export class Camara {
	constructor(public x = W / 2, public y = H / 2, public z = 1, public g = 0) {}
	/** d es la profundidad: 1 es donde están los personajes, menos es más lejos (se mueve menos) y más es más cerca */
	pon(c: X, d = 1) {
		const z = 1 + (this.z - 1) * d;
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.translate(W / 2, H / 2);
		if (this.g) c.rotate(this.g);
		c.scale(z, z);
		c.translate(-(W / 2 + (this.x - W / 2) * d), -(H / 2 + (this.y - H / 2) * d));
	}
	/** de la escena a la pantalla */
	ve(px: number, py: number, d = 1): [number, number] {
		const z = 1 + (this.z - 1) * d;
		const x = (px - (W / 2 + (this.x - W / 2) * d)) * z;
		const y = (py - (H / 2 + (this.y - H / 2) * d)) * z;
		const c = Math.cos(this.g);
		const s = Math.sin(this.g);
		return [W / 2 + x * c - y * s, H / 2 + x * s + y * c];
	}
	/** la caja de la escena, ya en pantalla y sin salirse */
	caja(b: Caja | null, d = 1): Caja {
		if (!b) return [0, 0, W, H];
		const ps = [this.ve(b[0], b[1], d), this.ve(b[0] + b[2], b[1], d), this.ve(b[0], b[1] + b[3], d), this.ve(b[0] + b[2], b[1] + b[3], d)];
		const x0 = Math.floor(clamp(Math.min(...ps.map((p) => p[0])) - 6, 0, W));
		const y0 = Math.floor(clamp(Math.min(...ps.map((p) => p[1])) - 6, 0, H));
		const x1 = Math.ceil(clamp(Math.max(...ps.map((p) => p[0])) + 6, 0, W));
		const y1 = Math.ceil(clamp(Math.max(...ps.map((p) => p[1])) + 6, 0, H));
		return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)];
	}
}

const TMP: Hoja[] = [];
const hoja = (i: number) => (TMP[i] ??= new Hoja(W, H));
const nuevo = (x: X) => {
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = 1;
	x.globalCompositeOperation = 'source-over';
	x.filter = 'none';
};

export class Capa {
	h = new Hoja(W, H);
	b: Caja = [0, 0, W, H];
	cam = new Camara();
	private d = 1;
	/** limpia y pinta dentro de la caja */
	abre(cam: Camara, caja: Caja | null, fn: (x: X) => void, d = 1) {
		const x = this.h.x;
		nuevo(x);
		x.clearRect(...this.b);
		this.b = cam.caja(caja, d);
		this.cam = cam;
		this.d = d;
		x.save();
		x.beginPath();
		x.rect(...this.b);
		x.clip();
		cam.pon(x, d);
		fn(x);
		x.restore();
		nuevo(x);
		return this;
	}
	private usa(i: number, fn: (x: X) => void) {
		const t = hoja(i);
		const x = t.x;
		nuevo(x);
		x.save();
		x.beginPath();
		x.rect(...this.b);
		x.clip();
		x.clearRect(...this.b);
		fn(x);
		x.restore();
		return t;
	}
	private copia(x: X, c: HTMLCanvasElement, dx = 0, dy = 0) {
		const [a, b, w, h] = this.b;
		x.drawImage(c, a, b, w, h, a + dx, b + dy, w, h);
	}
	/** pinta luces o sombras encima del personaje, sin salirse de su figura. La función pinta en medidas de la escena */
	luz(modo: GlobalCompositeOperation, fuerza: number, fn: (x: X) => void) {
		if (fuerza <= 0) return this;
		const t = this.usa(0, (x) => {
			this.cam.pon(x, this.d);
			fn(x);
			nuevo(x);
			x.globalCompositeOperation = 'destination-in';
			this.copia(x, this.h.c);
		});
		const x = this.h.x;
		x.save();
		x.globalAlpha = fuerza;
		x.globalCompositeOperation = modo;
		this.copia(x, t.c);
		x.restore();
		return this;
	}
	/** luz de orilla: ilumina el borde que da hacia (dx, dy), en pixeles de pantalla */
	orilla(dx: number, dy: number, color: string | ((x: X) => void), fuerza = 1, borroso = 0) {
		if (fuerza <= 0) return this;
		const t = this.usa(1, (x) => {
			this.copia(x, this.h.c);
			x.globalCompositeOperation = 'source-in';
			if (typeof color === 'string') {
				x.fillStyle = color;
				x.fillRect(...this.b);
			} else {
				this.cam.pon(x, this.d);
				color(x);
				x.setTransform(1, 0, 0, 1, 0, 0);
			}
			x.globalCompositeOperation = 'destination-out';
			if (borroso) x.filter = `blur(${borroso}px)`;
			this.copia(x, this.h.c, -dx, -dy);
			x.filter = 'none';
			x.globalCompositeOperation = 'destination-in';
			this.copia(x, this.h.c);
		});
		const x = this.h.x;
		x.save();
		x.globalCompositeOperation = 'screen';
		x.globalAlpha = fuerza;
		this.copia(x, t.c);
		x.restore();
		return this;
	}
	/** sombra del personaje sobre lo que tiene atrás, corrida (dx, dy) pixeles */
	sombra(x: X, dx: number, dy: number, color: string, fuerza = 0.6, borroso = 14, crece = 1) {
		const t = this.usa(2, (c) => {
			this.copia(c, this.h.c);
			c.globalCompositeOperation = 'source-in';
			c.fillStyle = color;
			c.fillRect(...this.b);
		});
		const [a, b, w, h] = this.b;
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalCompositeOperation = 'multiply';
		x.globalAlpha = fuerza;
		if (borroso) x.filter = `blur(${borroso}px)`;
		const cx = a + w / 2;
		const cy = b + h;
		x.drawImage(t.c, a, b, w, h, cx - (w * crece) / 2 + dx, cy - h * crece + dy, w * crece, h * crece);
		x.restore();
		return this;
	}
	pega(x: X, alfa = 1, borroso = 0) {
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalAlpha = alfa;
		if (borroso) x.filter = `blur(${borroso}px)`;
		this.copia(x, this.h.c);
		x.restore();
		return this;
	}
}

/** pinta un personaje medido en centímetros con los pies en (px, py) y s pixeles por centímetro */
export const en = (x: X, px: number, py: number, s: number, fn: (x: X) => void, giro = 0, volteado = false) => {
	x.save();
	x.translate(px, py);
	if (giro) x.rotate(giro);
	x.scale(volteado ? -s : s, s);
	fn(x);
	x.restore();
};

export type Foco = {x: number; y: number; r: number; color: string; /** qué tan parejo: 0 se apaga desde el centro, 1 casi parejo */ lleno?: number; /** alto entre ancho */ alto?: number};
/** la luz de siempre: color de la noche parejo, más los focos que haya */
export const alumbra = (noche: string | ((x: X) => CanvasGradient), focos: Foco[]) => (x: X) => {
	x.fillStyle = typeof noche === 'string' ? noche : noche(x);
	x.fillRect(-W * 2, -H * 2, W * 5, H * 5);
	x.globalCompositeOperation = 'lighten';
	for (const f of focos) {
		const l = f.lleno ?? 0.4;
		x.save();
		x.translate(f.x, f.y);
		x.scale(1, f.alto ?? 1);
		x.fillStyle = radial(x, 0, 0, f.r, [0, f.color], [l, con(f.color, 0.92)], [l + (1 - l) * 0.45, con(f.color, 0.45)], [1, con(f.color, 0)]);
		x.fillRect(-f.r, -f.r, f.r * 2, f.r * 2);
		x.restore();
	}
	x.globalCompositeOperation = 'source-over';
};
/** sombra ovalada en el piso, debajo de lo que esté parado */
export function piso(x: X, px: number, py: number, rx: number, ry: number, fuerza = 0.7, color = '#04060e') {
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.translate(px, py);
	x.scale(rx, ry);
	x.fillStyle = radial(x, 0, 0, 1, [0, con(color, fuerza)], [0.55, con(color, fuerza * 0.6)], [1, con(color, 0)]);
	x.fillRect(-1, -1, 2, 2);
	x.restore();
}
/** orillas más oscuras, como en el cine */
export function vineta(x: X, fuerza = 1, cx = W / 2, cy = 900) {
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalCompositeOperation = 'multiply';
	x.globalAlpha = fuerza;
	x.translate(cx, cy);
	x.scale(1, 1.62);
	x.fillStyle = radial(x, 0, 0, 800, [0, '#ffffff'], [0.62, '#f6f5f7'], [0.86, '#bcbdce'], [1, '#8589a4']);
	x.fillRect(-W, -H, W * 2, H * 2);
	x.restore();
}
/** brillo de estrella: dos rayas cruzadas */
export function destello(x: X, px: number, py: number, r: number, fuerza = 1, color = '#fffbe0', giro = 0) {
	if (fuerza <= 0) return;
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(px, py);
	x.rotate(giro);
	x.fillStyle = con(color, fuerza);
	for (const [a, b] of [[r, r * 0.085], [r * 0.085, r]]) {
		x.beginPath();
		x.moveTo(-a, 0);
		x.quadraticCurveTo(0, 0, 0, -b);
		x.quadraticCurveTo(0, 0, a, 0);
		x.quadraticCurveTo(0, 0, 0, b);
		x.quadraticCurveTo(0, 0, -a, 0);
		x.fill();
	}
	x.restore();
}
