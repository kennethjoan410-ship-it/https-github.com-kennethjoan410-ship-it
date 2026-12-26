/* Pincel: con esto se pinta el estilo «película» (sin contorno negro, con luz de verdad).
   Todo es Canvas 2D: cada personaje se pinta en su propia hoja, se le echa la luz encima y luego se pega en la escena.
   Medidas de los personajes en centímetros: x a la derecha, y hacia abajo, y el (0,0) está en el piso, entre los pies. */

export type X = CanvasRenderingContext2D;
export type P = [number, number] | [number, number, number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const suave = (k: number) => {
	const q = clamp(k);
	return q * q * (3 - 2 * q);
};
/** números al azar que siempre salen iguales */
export function azar(semilla: number) {
	let s = (semilla * 2654435761) >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s >>>= 0;
		s ^= s >>> 17;
		s ^= s << 5;
		s >>>= 0;
		return s / 4294967296;
	};
}

// ------------------------------------------------------------------ colores
type RGB = [number, number, number];
export const rgb = (h: string): RGB => {
	const n = parseInt(h.slice(1), 16);
	return [n >> 16, (n >> 8) & 255, n & 255];
};
const hex = (c: RGB) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mezcla = (a: string, b: string, k: number) => {
	const x = rgb(a);
	const y = rgb(b);
	return hex([lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]);
};
export const con = (h: string, a: number) => {
	const c = rgb(h);
	return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a).toFixed(4)})`;
};

// ------------------------------------------------------------------ figuras
/** curva que pasa por los puntos. El tercer número es qué tan en pico queda ese punto: 0 redondo, 1 esquina */
export function ruta(ps: P[], cerrada = true, a = new Path2D()): Path2D {
	const n = ps.length;
	const dir = (i: number): [number, number] => {
		const p = ps[i];
		const pico = p[2] ?? 0;
		if (pico >= 1) return [0, 0];
		const q = cerrada ? ps[(i + n - 1) % n] : ps[Math.max(0, i - 1)];
		const s = cerrada ? ps[(i + 1) % n] : ps[Math.min(n - 1, i + 1)];
		const l1 = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
		const l2 = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1;
		// el lado corto manda, para que la curva no se pase
		const x = ((p[0] - q[0]) / l1) * l2 + ((s[0] - p[0]) / l2) * l1;
		const y = ((p[1] - q[1]) / l1) * l2 + ((s[1] - p[1]) / l2) * l1;
		const l = Math.hypot(x, y) || 1;
		return [(x / l) * (1 - pico), (y / l) * (1 - pico)];
	};
	const d = ps.map((_, i) => dir(i));
	a.moveTo(ps[0][0], ps[0][1]);
	for (let i = 0; i < (cerrada ? n : n - 1); i++) {
		const p = ps[i];
		const j = (i + 1) % n;
		const q = ps[j];
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.36;
		const pd = d[i][0] || d[i][1] ? d[i] : [(q[0] - p[0]) / (l / 0.36 || 1), (q[1] - p[1]) / (l / 0.36 || 1)];
		const qd = d[j][0] || d[j][1] ? d[j] : [(q[0] - p[0]) / (l / 0.36 || 1), (q[1] - p[1]) / (l / 0.36 || 1)];
		a.bezierCurveTo(p[0] + pd[0] * l, p[1] + pd[1] * l, q[0] - qd[0] * l, q[1] - qd[1] * l, q[0], q[1]);
	}
	if (cerrada) a.closePath();
	return a;
}
export const elipse = (cx: number, cy: number, rx: number, ry: number, giro = 0, a = new Path2D()) => {
	a.ellipse(cx, cy, rx, ry, giro, 0, Math.PI * 2);
	return a;
};
export const poli = (ps: [number, number][], a = new Path2D()) => {
	ps.forEach((p, i) => (i ? a.lineTo(p[0], p[1]) : a.moveTo(p[0], p[1])));
	a.closePath();
	return a;
};
/** línea de grosor que cambia: gruesa en medio y fina en las puntas, como de pincel */
export function trazo(ps: P[], grueso: number, punta0 = 0.15, punta1 = 0.15): Path2D {
	const m = muestras(ps, 10);
	const n = m.length - 1;
	const izq: [number, number][] = [];
	const der: [number, number][] = [];
	m.forEach((p, i) => {
		const q = m[Math.max(0, i - 1)];
		const s = m[Math.min(n, i + 1)];
		const l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1;
		const nx = -(s[1] - q[1]) / l;
		const ny = (s[0] - q[0]) / l;
		const k = i / n;
		const w = (grueso / 2) * lerp(k < 0.5 ? punta0 : punta1, 1, Math.sin(Math.PI * k) ** 0.6);
		izq.push([p[0] + nx * w, p[1] + ny * w]);
		der.push([p[0] - nx * w, p[1] - ny * w]);
	});
	return poli([...izq, ...der.reverse()]);
}
/** puntos seguidos sobre una curva abierta */
export function muestras(ps: P[], cada = 10): [number, number][] {
	const r: [number, number][] = [];
	const n = ps.length;
	for (let i = 0; i < n - 1; i++) {
		const p0 = ps[Math.max(0, i - 1)];
		const p1 = ps[i];
		const p2 = ps[i + 1];
		const p3 = ps[Math.min(n - 1, i + 2)];
		for (let j = 0; j < cada; j++) {
			const t = j / cada;
			const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
			r.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
		}
	}
	r.push([ps[n - 1][0], ps[n - 1][1]]);
	return r;
}
/** brazo o pierna: tubo que se dobla en el codo, con su grueso en el hombro, el codo y la muñeca */
export function tubo(a: [number, number], b: [number, number], c: [number, number], r: [number, number, number], blando = 0.45): Path2D {
	const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
	const d2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
	const q = blando * Math.min(d1, d2);
	const p1 = [b[0] + ((a[0] - b[0]) / d1) * q, b[1] + ((a[1] - b[1]) / d1) * q];
	const p2 = [b[0] + ((c[0] - b[0]) / d2) * q, b[1] + ((c[1] - b[1]) / d2) * q];
	const linea: [number, number, number][] = [];
	const N = 14;
	for (let i = 0; i < N; i++) linea.push([lerp(a[0], p1[0], i / N), lerp(a[1], p1[1], i / N), lerp(r[0], lerp(r[0], r[1], 0.8), i / N)]);
	for (let i = 0; i <= N; i++) {
		const t = i / N;
		const w = 1 - t;
		linea.push([w * w * p1[0] + 2 * w * t * b[0] + t * t * p2[0], w * w * p1[1] + 2 * w * t * b[1] + t * t * p2[1], lerp(lerp(r[0], r[1], 0.8), lerp(r[1], r[2], 0.2), t)]);
	}
	for (let i = 1; i <= N; i++) linea.push([lerp(p2[0], c[0], i / N), lerp(p2[1], c[1], i / N), lerp(lerp(r[1], r[2], 0.2), r[2], i / N)]);
	const izq: [number, number][] = [];
	const der: [number, number][] = [];
	linea.forEach((p, i) => {
		const u = linea[Math.max(0, i - 1)];
		const v = linea[Math.min(linea.length - 1, i + 1)];
		const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
		const nx = -(v[1] - u[1]) / l;
		const ny = (v[0] - u[0]) / l;
		izq.push([p[0] + nx * p[2], p[1] + ny * p[2]]);
		der.push([p[0] - nx * p[2], p[1] - ny * p[2]]);
	});
	// puntas redondas, todo en un solo contorno
	const punta = (p: [number, number, number], desde: [number, number]): [number, number][] => {
		const a0 = Math.atan2(desde[1] - p[1], desde[0] - p[0]);
		return Array.from({length: 17}, (_, i) => [p[0] + Math.cos(a0 - (Math.PI * (i + 1)) / 18) * p[2], p[1] + Math.sin(a0 - (Math.PI * (i + 1)) / 18) * p[2]]);
	};
	const fin = linea[linea.length - 1];
	const ini = linea[0];
	return poli([...izq, ...punta(fin, izq[izq.length - 1]), ...der.slice().reverse(), ...punta(ini, der[0])]);
}
/** lo que queda en sombra: la figura menos ella misma corrida hacia la luz. Se usa ya recortado a la figura */
export function sombreado(x: X, a: Path2D, dx: number, dy: number, color: string, borroso = 0) {
	const m = new Path2D();
	m.rect(-2000, -2000, 4000, 4000);
	m.addPath(a, new DOMMatrix().translate(dx, dy));
	x.save();
	x.globalCompositeOperation = 'multiply';
	if (borroso) x.filter = `blur(${borroso}px)`;
	x.fillStyle = color;
	x.fill(m, 'evenodd');
	x.restore();
}
/** franja curva de lado a lado: rayas, cinturones, orillas */
export const franja = (x0: number, x1: number, y: number, alto: number, comba: number, a = new Path2D()) => {
	const m = (x0 + x1) / 2;
	a.moveTo(x0, y);
	a.quadraticCurveTo(m, y + comba * 2, x1, y);
	a.lineTo(x1, y + alto);
	a.quadraticCurveTo(m, y + alto + comba * 2, x0, y + alto);
	a.closePath();
	return a;
};
/** encuentra el codo: L1 y L2 son los largos; lado 1 o -1 dice para dónde dobla */
export function codo(a: [number, number], c: [number, number], L1: number, L2: number, lado: number): [number, number] {
	const dx = c[0] - a[0];
	const dy = c[1] - a[1];
	const d = clamp(Math.hypot(dx, dy), 0.01, (L1 + L2) * 0.999);
	const x = (d * d + L1 * L1 - L2 * L2) / (2 * d);
	const h = Math.sqrt(Math.max(0, L1 * L1 - x * x)) * lado;
	const ux = dx / (Math.hypot(dx, dy) || 1);
	const uy = dy / (Math.hypot(dx, dy) || 1);
	return [a[0] + ux * x - uy * h, a[1] + uy * x + ux * h];
}
/** el codo donde lo pondría una persona: hacia afuera y hacia abajo, nunca cruzado sobre el pecho. l es el lado del brazo (-1 izquierda, 1 derecha) */
export function codoNatural(a: [number, number], c: [number, number], L1: number, L2: number, l: number): [number, number] {
	const [p, q] = [codo(a, c, L1, L2, 1), codo(a, c, L1, L2, -1)];
	const v = (e: [number, number]) => l * e[0] * 0.55 + e[1] * 0.45;
	return v(p) >= v(q) ? p : q;
}

// ------------------------------------------------------------------ hojas (capas)
export class Hoja {
	c: HTMLCanvasElement;
	x: X;
	constructor(public w: number, public h: number) {
		this.c = document.createElement('canvas');
		this.c.width = w;
		this.c.height = h;
		this.x = this.c.getContext('2d')!;
	}
	limpia() {
		this.x.setTransform(1, 0, 0, 1, 0, 0);
		this.x.globalAlpha = 1;
		this.x.globalCompositeOperation = 'source-over';
		this.x.filter = 'none';
		this.x.clearRect(0, 0, this.w, this.h);
		return this;
	}
}

/** pinta dentro de una figura: relleno y, encima, lo que haga falta sin salirse */
export function pieza(x: X, a: Path2D, relleno: string | CanvasGradient | CanvasPattern, dentro?: (x: X) => void) {
	x.fillStyle = relleno;
	x.fill(a);
	if (!dentro) return;
	x.save();
	x.clip(a);
	dentro(x);
	x.restore();
}
/** sombra suave de una pieza sobre lo que ya está pintado (el brazo sobre el saco, el sombrero sobre la cara) */
export function apoya(x: X, a: Path2D, fuerza = 0.55, borroso = 14, dx = 0, dy = 6, color = '#04060f') {
	x.save();
	x.globalCompositeOperation = 'source-atop';
	x.shadowColor = con(color, fuerza);
	x.shadowBlur = borroso;
	x.shadowOffsetX = dx;
	x.shadowOffsetY = dy;
	x.fillStyle = con(color, 1);
	x.fill(a);
	x.restore();
}
export const lineal = (x: X, x0: number, y0: number, x1: number, y1: number, ...cs: [number, string][]) => {
	const g = x.createLinearGradient(x0, y0, x1, y1);
	for (const [k, c] of cs) g.addColorStop(k, c);
	return g;
};
export const radial = (x: X, cx: number, cy: number, r: number, ...cs: [number, string][]) => {
	const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
	for (const [k, c] of cs) g.addColorStop(k, c);
	return g;
};
/** halo de luz: se suma a lo que haya debajo */
export function halo(x: X, cx: number, cy: number, rx: number, ry: number, color: string, fuerza = 1, dureza = 0.35) {
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(cx, cy);
	x.scale(rx, ry);
	x.fillStyle = radial(x, 0, 0, 1, [0, con(color, fuerza)], [dureza * 0.5, con(color, fuerza * 0.55)], [dureza, con(color, fuerza * 0.27)], [0.7, con(color, fuerza * 0.06)], [1, con(color, 0)]);
	x.fillRect(-1, -1, 2, 2);
	x.restore();
}

// ------------------------------------------------------------------ luz sobre una hoja ya pintada
const TMP = new Map<string, Hoja>();
const temporal = (w: number, h: number, n: number) => {
	const k = `${w}x${h}#${n}`;
	let t = TMP.get(k);
	if (!t) TMP.set(k, (t = new Hoja(w, h)));
	return t.limpia();
};
/** pinta luces o sombras encima de lo que hay en la hoja, sin salirse de la figura */
export function baña(h: Hoja, modo: GlobalCompositeOperation, fuerza: number, fn: (x: X) => void) {
	const t = temporal(h.w, h.h, 0);
	fn(t.x);
	t.x.setTransform(1, 0, 0, 1, 0, 0);
	t.x.globalAlpha = 1;
	t.x.filter = 'none';
	t.x.globalCompositeOperation = 'destination-in';
	t.x.drawImage(h.c, 0, 0);
	h.x.save();
	h.x.setTransform(1, 0, 0, 1, 0, 0);
	h.x.globalAlpha = fuerza;
	h.x.globalCompositeOperation = modo;
	h.x.drawImage(t.c, 0, 0);
	h.x.restore();
}
/** luz de orilla: ilumina el borde de la figura que da hacia (dx, dy) */
export function orilla(h: Hoja, dx: number, dy: number, color: string | ((x: X) => void), fuerza = 1, borroso = 0) {
	const t = temporal(h.w, h.h, 1);
	const x = t.x;
	x.drawImage(h.c, 0, 0);
	x.globalCompositeOperation = 'source-in';
	if (typeof color === 'string') {
		x.fillStyle = color;
		x.fillRect(0, 0, h.w, h.h);
	} else color(x);
	x.globalCompositeOperation = 'destination-out';
	if (borroso) x.filter = `blur(${borroso}px)`;
	x.drawImage(h.c, -dx, -dy);
	x.filter = 'none';
	const u = temporal(h.w, h.h, 2);
	u.x.drawImage(t.c, 0, 0);
	u.x.globalCompositeOperation = 'destination-in';
	u.x.drawImage(h.c, 0, 0);
	h.x.save();
	h.x.setTransform(1, 0, 0, 1, 0, 0);
	h.x.globalCompositeOperation = 'screen';
	h.x.globalAlpha = fuerza;
	h.x.drawImage(u.c, 0, 0);
	h.x.restore();
}
/** solo la silueta, de un color */
export function silueta(h: Hoja, color: string, borroso = 0) {
	const t = new Hoja(h.w, h.h);
	if (borroso) t.x.filter = `blur(${borroso}px)`;
	t.x.drawImage(h.c, 0, 0);
	t.x.filter = 'none';
	t.x.globalCompositeOperation = 'source-in';
	t.x.fillStyle = color;
	t.x.fillRect(0, 0, h.w, h.h);
	return t;
}

// ------------------------------------------------------------------ textura
/** nubes de ruido (0 a 1) que se repiten sin costura */
export function ruido(n: number, semilla: number, celdas = 4, octavas = 5) {
	const v = new Float32Array(n * n);
	let amp = 1;
	let suma = 0;
	for (let o = 0; o < octavas; o++) {
		const c = celdas * 2 ** o;
		const r = azar(semilla + o * 17);
		const g = Float32Array.from({length: c * c}, () => r());
		for (let j = 0; j < n; j++) {
			const fy = (j / n) * c;
			const y0 = Math.floor(fy);
			const ky = suave(fy - y0);
			for (let i = 0; i < n; i++) {
				const fx = (i / n) * c;
				const x0 = Math.floor(fx);
				const kx = suave(fx - x0);
				const a = g[(y0 % c) * c + (x0 % c)];
				const b = g[(y0 % c) * c + ((x0 + 1) % c)];
				const d = g[((y0 + 1) % c) * c + (x0 % c)];
				const e = g[((y0 + 1) % c) * c + ((x0 + 1) % c)];
				v[j * n + i] += amp * lerp(lerp(a, b, kx), lerp(d, e, kx), ky);
			}
		}
		suma += amp;
		amp *= 0.5;
	}
	for (let i = 0; i < v.length; i++) v[i] /= suma;
	return v;
}
/** convierte ruido en una hoja de un color, con la transparencia que diga la función */
export function textura(n: number, v: Float32Array, color: string, alfa: (k: number) => number) {
	const h = new Hoja(n, n);
	const d = h.x.createImageData(n, n);
	const c = rgb(color);
	for (let i = 0; i < n * n; i++) {
		d.data[i * 4] = c[0];
		d.data[i * 4 + 1] = c[1];
		d.data[i * 4 + 2] = c[2];
		d.data[i * 4 + 3] = Math.round(255 * clamp(alfa(v[i])));
	}
	h.x.putImageData(d, 0, 0);
	return h;
}
/** grano de película */
export function grano(n: number, semilla: number, fuerza = 0.5) {
	const h = new Hoja(n, n);
	const d = h.x.createImageData(n, n);
	const r = azar(semilla);
	for (let i = 0; i < n * n; i++) {
		const g = 128 + (r() + r() + r() - 1.5) * 170 * fuerza;
		d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = g;
		d.data[i * 4 + 3] = 255;
	}
	h.x.putImageData(d, 0, 0);
	return h;
}
