import {lerp, pieza, poli, ruta, sombreado, trazo, type X} from './pincel';

/* Manos con cinco dedos. La muñeca está en (0,0) y la mano apunta hacia arriba (y negativa); el pulgar sale hacia +x. En centímetros. */

export type Forma = 'abierta' | 'puno' | 'senala' | 'agarra' | 'relajada';
type Dedo = [number, number, number, number, number];

/** dedo: capsula que se afina, con su punta redonda. (x, y) nudillo, giro, largo, grueso, doblez */
function dedo(x: number, y: number, giro: number, largo: number, grueso: number, dobla = 0): Path2D {
	const n = 7;
	const c: [number, number, number][] = [];
	let px = x;
	let py = y;
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		const a = giro + dobla * k;
		c.push([px, py, (grueso / 2) * lerp(1, 0.84, k)]);
		px += (Math.sin(a) * largo) / n;
		py -= (Math.cos(a) * largo) / n;
	}
	const izq: [number, number][] = [];
	const der: [number, number][] = [];
	c.forEach((p, i) => {
		const q = c[Math.max(0, i - 1)];
		const s = c[Math.min(n, i + 1)];
		const l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1;
		izq.push([p[0] + ((s[1] - q[1]) / l) * p[2], p[1] - ((s[0] - q[0]) / l) * p[2]]);
		der.push([p[0] - ((s[1] - q[1]) / l) * p[2], p[1] + ((s[0] - q[0]) / l) * p[2]]);
	});
	const f = c[n];
	const a0 = Math.atan2(izq[n][1] - f[1], izq[n][0] - f[0]);
	const punta = Array.from({length: 8}, (_, i): [number, number] => [f[0] + Math.cos(a0 + (Math.PI * (i + 1)) / 9) * f[2], f[1] + Math.sin(a0 + (Math.PI * (i + 1)) / 9) * f[2]]);
	return poli([...izq, ...punta, ...der.reverse()]);
}

const DEDOS: Record<'abierta' | 'relajada', Dedo[]> = {
	// meñique, anular, medio, índice
	abierta: [
		[-3.9, -6.9, -0.46, 4.9, 2.9],
		[-1.5, -8.1, -0.17, 6.4, 3.1],
		[1.15, -8.3, 0.08, 7.0, 3.2],
		[3.6, -7.5, 0.35, 6.1, 3.1],
	],
	relajada: [
		[-3.4, -7.0, -0.16, 4.6, 2.9],
		[-1.2, -7.9, -0.06, 5.9, 3.0],
		[1.1, -8.1, 0.02, 6.3, 3.0],
		[3.2, -7.4, 0.1, 5.6, 2.9],
	],
};

/** sombra: hacia dónde se corre la luz (en centímetros) y de qué color es */
export function mano(x: X, f: Forma, color: string, tinta: string, luz: [number, number] = [-0.9, -0.3], sombra = 'rgba(40,28,84,.5)') {
	const parte = (a: Path2D) => pieza(x, a, color, (c) => sombreado(c, a, luz[0], luz[1], sombra));
	if (f === 'abierta' || f === 'relajada') {
		for (const d of DEDOS[f]) parte(dedo(d[0], d[1] + 1.6, d[2], d[3] + 1.6, d[4], f === 'relajada' ? 0.35 : 0.06));
		const palma = ruta([[-3.5, 0.6], [-4.9, -3], [-5.2, -6.8], [-3, -9], [0.6, -9.6], [3.8, -8.8], [5.1, -6.2], [4.8, -3], [3.3, 0.6]]);
		parte(palma);
		// pulgar
		parte(dedo(3.2, -2.7, f === 'abierta' ? 0.92 : 0.5, 6.4, 3.3, f === 'abierta' ? -0.3 : -0.2));
		x.fillStyle = tinta;
		x.fill(trazo([[-3.6, -6.3], [-0.6, -6.9], [3.4, -5.9]], 0.36, 0.1, 0.1));
		x.fill(trazo([[1.6, -7.2], [0.9, -4.4], [1.9, -1.2]], 0.36, 0.1, 0.1));
		return;
	}
	if (f === 'agarra') {
		// puño alrededor de un tubo atravesado: se ven los dedos doblados
		const dorso = ruta([[-3, 0.5], [-4.6, -2.6], [-4.4, -6.6], [-1.4, -8.4], [2.6, -8.1], [4.8, -5.4], [4.3, -1.8], [2.8, 0.5]]);
		parte(dorso);
		for (let i = 0; i < 4; i++) parte(dedo(-4.0 + i * 2.35, -6.7 + Math.abs(i - 1.4) * 0.35, 0.05, 3.3 - i * 0.12, 2.35, 0.1));
		parte(dedo(3.2, -3.2, -0.95, 5.4, 2.6, -0.35));
		return;
	}
	// puño y señalar
	const dorso = ruta([[-3, 0.6], [-4.6, -2.8], [-4.5, -7.2], [-2, -9.3], [2.4, -9.2], [4.6, -7], [4.6, -2.8], [2.9, 0.6]]);
	if (f === 'senala') parte(dedo(3.0, -6.8, 0.04, 9.4, 2.6));
	parte(dorso);
	for (let i = 0; i < (f === 'senala' ? 3 : 4); i++) parte(dedo(-3.5 + i * 2.25, -6.0, 0, 3.2, 2.4));
	parte(dedo(3.7, -3.0, -0.9, 5.6, 2.6, -0.35));
}
