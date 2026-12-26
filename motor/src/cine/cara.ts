import {clamp, con, elipse, lerp, lineal, mezcla, pieza, ruta, sombreado, trazo, type P, type X} from './pincel';

/* Partes de la cara que comparten todos los personajes. En centímetros, con la barbilla en (0,0). */

export type Gesto = {
	/** hacia dónde ve, de -1 a 1 */
	mira?: [number, number];
	/** 0 cerrados, 1 abiertos, 1.2 de susto */
	ojos?: number;
	/** cejas: cuánto suben (cm) y cuánto se enojan (-1 preocupado, 1 enojado) */
	ceja?: [number, number];
	/** -1 triste, 1 feliz */
	animo?: number;
	/** qué tan abierta está la boca, 0 a 1: sale de la voz */
	abre?: number;
};

/** boca que habla: se abre con la voz, con dientes arriba y lengua abajo */
export function boca(x: X, cx: number, cy: number, w: number, q: Gesto, labio = '#6b2a34', alto = 9) {
	const a = clamp(q.abre ?? 0);
	const an = q.animo ?? 0;
	const m = w / 2;
	if (a < 0.07) {
		x.fillStyle = labio;
		x.fill(trazo([[cx - m, cy - an * 1.7], [cx - m * 0.4, cy + an * 0.5], [cx + m * 0.4, cy + an * 0.5], [cx + m, cy - an * 1.7]], 1.05, 0.35, 0.35));
		return;
	}
	const h = 1.6 + alto * a;
	const k = m * (1.02 - 0.14 * a);
	const y0 = cy - 1.1 - a * 1.2;
	const b = ruta([[cx - k, y0 - an * 1.5 + 0.6, 0.35], [cx - k * 0.45, y0 - 0.5 + an * 0.3], [cx + k * 0.45, y0 - 0.5 + an * 0.3], [cx + k, y0 - an * 1.5 + 0.6, 0.35], [cx + k * 0.78, y0 + h * 0.66], [cx, y0 + h], [cx - k * 0.78, y0 + h * 0.66]]);
	x.fillStyle = con(labio, 0.55);
	x.save();
	x.lineWidth = 1.1;
	x.strokeStyle = con(labio, 0.6);
	x.stroke(b);
	x.restore();
	pieza(x, b, '#3a1220', (c) => {
		const l = elipse(cx, y0 + h * 1.02, k * 0.66, h * 0.36);
		pieza(c, l, '#d2606a', (d) => {
			d.fillStyle = 'rgba(255,190,180,.45)';
			d.fill(elipse(cx - k * 0.16, y0 + h * 0.84, k * 0.3, h * 0.08));
		});
		const d = Math.min(2.7, h * 0.36);
		c.fillStyle = '#fdf6e6';
		c.fill(ruta([[cx - k * 1.1, y0 - 3, 1], [cx + k * 1.1, y0 - 3, 1], [cx + k * 0.86, y0 + d * 0.8, 0.5], [cx, y0 + d], [cx - k * 0.86, y0 + d * 0.8, 0.5]]));
		c.fillStyle = 'rgba(80,50,70,.28)';
		for (const q of [-0.52, -0.18, 0.18, 0.52]) c.fillRect(cx + q * k - 0.08, y0 - 2, 0.17, d + 2);
	});
}

/** raya de arriba del ojo: sigue la orilla del óvalo, o la del párpado si está caído (0 a 1) */
export function pestana(cx: number, cy: number, rx: number, ry: number, grueso = 0.95, caido = 0, giro = 0) {
	const ps: P[] = [];
	for (let i = 0; i <= 8; i++) {
		const a = -Math.PI + 0.16 + ((Math.PI - 0.32) * i) / 8;
		const ex = Math.cos(a) * (rx + 0.2);
		const ey = Math.max(Math.sin(a) * (ry + 0.2), -ry + ry * 2 * caido - (caido > 0 ? 0.35 * Math.sin((Math.PI * i) / 8) : 0));
		ps.push([cx + ex * Math.cos(giro) - ey * Math.sin(giro), cy + ex * Math.sin(giro) + ey * Math.cos(giro)]);
	}
	return trazo(ps, grueso, 0.35, 0.35);
}

export type Ojo = {x: number; y: number; rx: number; ry: number; piel: string; iris?: string; /** párpado caído: 0 nada, 0.4 con sueño */ caido?: number; giro?: number};
export function ojo(x: X, o: Ojo, q: Gesto) {
	const ab = q.ojos ?? 1;
	const [mx, my] = q.mira ?? [0, 0];
	const ry = o.ry * clamp(ab, 0.04, 1.3);
	const e = elipse(o.x, o.y, o.rx * (ab > 1 ? 1 + (ab - 1) * 0.4 : 1), ry, o.giro ?? 0);
	pieza(x, e, '#fffaf0', (c) => {
		c.fillStyle = 'rgba(80,70,130,.24)';
		c.fill(ruta([[o.x - o.rx - 1, o.y - ry - 1, 1], [o.x + o.rx + 1, o.y - ry - 1, 1], [o.x + o.rx + 1, o.y - ry * 0.34, 0.5], [o.x, o.y - ry * 0.62], [o.x - o.rx - 1, o.y - ry * 0.34, 0.5]]));
		const px = o.x + mx * o.rx * 0.46;
		const py = o.y + 0.2 + my * o.ry * 0.42;
		const r = o.rx * (ab > 1.05 ? 0.38 : 0.46);
		if (o.iris) {
			c.fillStyle = mezcla(o.iris, '#1a1018', 0.35);
			c.fill(elipse(px, py, r * 1.36, r * 1.5));
			c.fillStyle = o.iris;
			c.fill(elipse(px, py + 0.25, r * 1.12, r * 1.2));
		}
		c.fillStyle = '#120e18';
		c.fill(elipse(px, py, r * (o.iris ? 0.78 : 1), r * (o.iris ? 0.88 : 1.14)));
		c.fillStyle = '#ffffff';
		c.fill(elipse(px - r * 0.36, py - r * 0.46, r * 0.36, r * 0.4));
	});
	// párpado de arriba
	const ca = clamp((o.caido ?? 0) * (ab > 1 ? 0 : 1));
	if (ca > 0 && ab > 0.2) {
		x.save();
		x.clip(elipse(o.x, o.y, o.rx + 0.5, ry + 0.5, o.giro ?? 0));
		x.fillStyle = mezcla(o.piel, '#8a4a44', 0.16);
		x.fill(ruta([[o.x - o.rx - 1, o.y - ry - 1, 1], [o.x + o.rx + 1, o.y - ry - 1, 1], [o.x + o.rx + 1, o.y - ry + ry * 2 * ca, 0.6], [o.x, o.y - ry + ry * 2 * ca - 0.5], [o.x - o.rx - 1, o.y - ry + ry * 2 * ca, 0.6]]));
		x.restore();
	}
	// la pestaña sigue la orilla del ojo; con el párpado caído, la orilla del párpado
	x.fillStyle = '#2a1620';
	x.fill(pestana(o.x, o.y, o.rx, ry, 0.95, ca, o.giro ?? 0));
	x.fillStyle = 'rgba(120,50,60,.4)';
	x.fill(trazo([[o.x - o.rx * 0.8, o.y + ry + 0.5], [o.x, o.y + ry + 1.1], [o.x + o.rx * 0.8, o.y + ry + 0.5]], 0.55));
}
/** ceja gruesa. l: -1 la de la izquierda de la pantalla, 1 la de la derecha */
export function ceja(x: X, cx: number, cy: number, ancho: number, grueso: number, l: 1 | -1, q: Gesto, color: string, pelos = false) {
	const [s, e] = q.ceja ?? [0, 0];
	const y = cy - s;
	const den = e * 2.1; // punta de adentro
	const ps: P[] = [[cx + l * ancho * 0.5, y + 1.0 - den * 0.35, 0.7], [cx + l * ancho * 0.08, y - grueso * 0.55 - den * 0.1], [cx - l * ancho * 0.5, y - grueso * 0.2 + den, 0.7], [cx - l * ancho * 0.48, y + grueso * 0.7 + den, 0.7], [cx + l * ancho * 0.08, y + grueso * 0.4 + den * 0.1], [cx + l * ancho * 0.47, y + 1.6 - den * 0.3, 0.7]];
	const a = ruta(ps);
	x.fillStyle = color;
	x.fill(a);
	if (!pelos) return;
	x.save();
	x.fillStyle = mezcla(color, '#ffffff', 0.25);
	for (let i = 0; i < 5; i++) {
		const k = i / 4;
		const px = lerp(cx + l * ancho * 0.42, cx - l * ancho * 0.42, k);
		const py = lerp(y + 0.6, y + den * 0.9, k);
		x.fill(trazo([[px, py + 0.4], [px + l * 0.7, py - grueso * 0.72]], 0.5));
	}
	x.restore();
}
/** nariz de bola, con su brillo */
export function nariz(x: X, cx: number, cy: number, rx: number, ry: number, piel: string, roja = 0.3, largo = 7) {
	x.fillStyle = 'rgba(120,40,50,.32)';
	x.fill(ruta([[cx - rx * 0.6, cy + ry * 0.2], [cx + rx * 1.1, cy + ry * 0.1], [cx + rx * 1.3, cy + ry * 1.05], [cx + rx * 0.2, cy + ry * 1.35]]));
	const a = ruta([[cx - rx * 0.32, cy - largo], [cx - rx * 0.86, cy - ry * 0.55], [cx - rx, cy + ry * 0.25], [cx - rx * 0.4, cy + ry], [cx + rx * 0.4, cy + ry], [cx + rx, cy + ry * 0.25], [cx + rx * 0.82, cy - ry * 0.55], [cx + rx * 0.3, cy - largo]]);
	pieza(x, a, lineal(x, cx - rx, 0, cx + rx, 0, [0, mezcla(piel, '#fff0d8', 0.3)], [0.55, piel], [1, mezcla(piel, '#8a3a3a', 0.35)]), (c) => {
		c.fillStyle = con('#e0605a', roja);
		c.fill(elipse(cx, cy + ry * 0.12, rx * 1.1, ry * 0.95));
		sombreado(c, a, -rx * 0.34, -ry * 0.12, 'rgba(150,62,74,.3)');
		c.fillStyle = 'rgba(255,248,228,.82)';
		c.fill(elipse(cx - rx * 0.36, cy - ry * 0.22, rx * 0.2, ry * 0.24, 0.3));
	});
}
export function oreja(x: X, cx: number, cy: number, rx: number, ry: number, l: 1 | -1, piel: string) {
	const o = elipse(cx, cy, rx, ry, l * 0.16);
	pieza(x, o, piel, (c) => {
		sombreado(c, o, -1.2, -0.6, 'rgba(150,62,74,.42)');
		c.fillStyle = 'rgba(140,60,60,.45)';
		c.fill(elipse(cx + l * 0.4, cy + 0.3, rx * 0.46, ry * 0.56, l * 0.16));
	});
}
