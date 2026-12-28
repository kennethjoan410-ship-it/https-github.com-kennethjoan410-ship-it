import {azar, campana, deDibujo, type Forma} from './nube';
import {MONO, LIGA} from './letras';

/* Dibujos hechos con código que se vuelven lucecitas con volumen: persona, cerebro, corazón partido, monumento, código, cursor. */
type K = CanvasRenderingContext2D;
/** infla un dibujo plano: lo del centro queda más grueso que la orilla, como un globo. Las orillas llevan luz de dos lados */
export const inflado = (w: number, h: number, dibuja: (k: K) => void, n: number, alto: number, o: {gordo?: number; orilla?: number; luzA?: number[]; luzB?: number[]; sem?: number; base?: number} = {}): Forma => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const k = c.getContext('2d', {willReadFrequently: true})!;
	dibuja(k);
	const d = k.getImageData(0, 0, w, h).data;
	// a qué distancia queda la orilla (dos pasadas)
	const D = new Float32Array(w * h).fill(1e6);
	for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] < 100) D[i] = 0;
	const R2 = Math.SQRT2;
	for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
		const i = y * w + x;
		D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + R2, D[i - w + 1] + R2);
	}
	for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
		const i = y * w + x;
		D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + R2, D[i + w - 1] + R2);
	}
	const hay: number[] = [];
	const filo: number[] = [];
	for (let i = 0; i < w * h; i++) if (D[i] > 0 && D[i] < 1e5) {
		hay.push(i);
		if (D[i] < 7) filo.push(i);
	}
	const r = azar(o.sem ?? 3);
	const p = new Float32Array(n * 3);
	const col = new Uint8Array(n * 4);
	const e = alto / h;
	const G = o.gordo ?? 90;
	const [A, B] = [o.luzA ?? [255, 150, 80], o.luzB ?? [110, 165, 255]];
	const grueso = (i: number) => {
		const q = Math.min(1, D[i] / G);
		return G * Math.sqrt(q * (2 - q));
	};
	for (let i = 0; i < n; i++) {
		const j = r() < (o.orilla ?? 0.3) ? filo[(r() * filo.length) | 0] : hay[(r() * hay.length) | 0];
		const s = r() < 0.72 ? -1 : 1; // la mayoría de este lado (la cámara mira desde -y)
		const g = grueso(j);
		const [x, y] = [(j % w) + r(), Math.floor(j / w) + r()];
		p[i * 3] = (x - w / 2) * e;
		p[i * 3 + 1] = s * g * e * 0.9 + (r() - 0.5) * 2 * e;
		p[i * 3 + 2] = (h / 2 - y) * e;
		// hacia dónde mira la superficie: pendiente del grosor
		const [gx, gy] = [grueso(Math.min(w * h - 1, j + 3)) - grueso(Math.max(0, j - 3)), grueso(Math.min(w * h - 1, j + 3 * w)) - grueso(Math.max(0, j - 3 * w))];
		const nz = 6 / Math.hypot(gx, gy, 6);
		const nx = (-gx / 6) * nz;
		const ny = (gy / 6) * nz;
		const fr = Math.pow(1 - nz, 1.6);
		const la = Math.max(0, nx * 0.9 + ny * 0.3) + fr * (nx > 0 ? 0.9 : 0.1);
		const lb = Math.max(0, -nx * 0.9 + ny * 0.25) + fr * (nx < 0 ? 0.9 : 0.1);
		const b = o.base ?? 0.2;
		let br = 0;
		for (let q = 0; q < 3; q++) {
			const v = (d[j * 4 + q] / 255) * (b + 0.10 * nz) * 255 + A[q] * la * 0.85 * (0.4 + (0.6 * d[j * 4 + q]) / 255) + B[q] * lb * 0.85 * (0.4 + (0.6 * d[j * 4 + q]) / 255);
			col[i * 4 + q] = Math.min(255, v);
			br = Math.max(br, v);
		}
		col[i * 4 + 3] = Math.min(255, 95 + br * 0.62) * (s < 0 ? 1 : 0.55);
	}
	return {n, p, c: col};
};
const traza = (k: K, ps: number[][], cierra = true) => {
	k.beginPath();
	k.moveTo(ps[0][0], ps[0][1]);
	for (const q of ps.slice(1)) q.length === 2 ? k.lineTo(q[0], q[1]) : k.bezierCurveTo(q[0], q[1], q[2], q[3], q[4], q[5]);
	if (cierra) k.closePath();
};
/** figura humana sencilla, de frente, con los brazos sueltos */
export const persona = (n: number, alto = 1.75) =>
	inflado(700, 1500, (k) => {
		k.fillStyle = '#e8ecff';
		k.strokeStyle = '#e8ecff';
		k.lineCap = k.lineJoin = 'round';
		k.beginPath();
		k.ellipse(350, 172, 84, 106, 0, 0, 7);
		k.fill();
		k.fillRect(313, 250, 74, 90);
		traza(k, [[350, 318], [430, 322, 500, 340, 524, 400], [532, 470, 500, 620, 486, 740], [482, 800, 492, 850, 480, 880], [220, 880], [208, 850, 218, 800, 214, 740], [200, 620, 168, 470, 176, 400], [200, 340, 270, 322, 350, 318]]);
		k.fill();
		const palo = (ps: number[][]) => {
			for (let i = 1; i < ps.length; i++) {
				const [a, b] = [ps[i - 1], ps[i]];
				for (let q = 0; q <= 40; q++) {
					const u = q / 40;
					k.beginPath();
					k.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, 0, 7);
					k.fill();
				}
			}
		};
		palo([[506, 402, 46], [560, 610, 36], [584, 800, 27], [592, 868, 30], [586, 910, 20]]);
		palo([[194, 402, 46], [140, 610, 36], [116, 800, 27], [108, 868, 30], [114, 910, 20]]);
		palo([[418, 860, 66], [430, 1120, 48], [438, 1370, 32], [446, 1420, 34], [470, 1440, 26]]);
		palo([[282, 860, 66], [270, 1120, 48], [262, 1370, 32], [254, 1420, 34], [230, 1440, 26]]);
	}, n, alto, {gordo: 62, orilla: 0.42, sem: 11});
export const cerebro = (n: number, alto = 2.2) =>
	inflado(1000, 900, (k) => {
		k.fillStyle = '#ffb3c4';
		traza(k, [[118, 520], [70, 380, 150, 250, 280, 205], [360, 110, 520, 70, 640, 120], [760, 130, 880, 220, 900, 350], [950, 440, 920, 560, 850, 590], [800, 640, 700, 620, 640, 600], [560, 660, 420, 660, 360, 610], [280, 650, 150, 620, 118, 520]]);
		k.fill();
		k.fillStyle = '#ff94b0';
		k.beginPath();
		k.ellipse(730, 668, 142, 78, -0.12, 0, 7);
		k.fill();
		k.save();
		k.translate(560, 640);
		k.rotate(-0.22);
		k.beginPath();
		k.roundRect(-36, 0, 74, 210, 30);
		k.fill();
		k.restore();
		k.globalCompositeOperation = 'destination-out';
		k.lineWidth = 15;
		k.lineCap = 'round';
		for (const c of [
			[[300, 610], [340, 520, 470, 520, 560, 470], [620, 430, 700, 440, 760, 400]],
			[[520, 118], [470, 200, 560, 250, 520, 330], [490, 390, 540, 420, 520, 480]],
			[[190, 330], [260, 300, 300, 360, 280, 420], [260, 470, 200, 470, 190, 520]],
			[[330, 215], [320, 280, 400, 290, 400, 350], [400, 410, 340, 420, 350, 480]],
			[[640, 150], [620, 220, 690, 250, 660, 320], [640, 370, 690, 390, 700, 420]],
			[[790, 200], [740, 250, 800, 300, 770, 350]],
			[[870, 380], [810, 390, 820, 470, 760, 480], [700, 490, 690, 550, 640, 560]],
			[[430, 560], [480, 600, 560, 560, 600, 590]],
			[[620, 640], [700, 620, 790, 640, 850, 690]],
			[[610, 690], [700, 670, 780, 690, 830, 725]],
			[[140, 430], [180, 420, 200, 440, 230, 430]],
			[[420, 130], [430, 180, 400, 200, 430, 250]],
		]) {
			traza(k, c, false);
			k.stroke();
		}
	}, n, alto, {gordo: 74, orilla: 0.5, sem: 21, luzA: [255, 170, 140], luzB: [150, 140, 255], base: 0.34});
export const corazon = (n: number, alto = 2.1) =>
	inflado(1000, 900, (k) => {
		const mitad = (izq: boolean) => {
			k.save();
			k.translate(izq ? -34 : 34, izq ? 0 : 10);
			k.beginPath();
			const z = [[500, 120], [450, 250], [560, 350], [455, 470], [545, 590], [500, 850]];
			k.moveTo(izq ? -100 : 1100, 0);
			for (const q of [[500, 0], ...z, [500, 900]]) k.lineTo(q[0], q[1]);
			k.lineTo(izq ? -100 : 1100, 900);
			k.closePath();
			k.clip();
			k.fillStyle = izq ? '#7fa8ff' : '#ff5a6e';
			traza(k, [[500, 850], [180, 610, 70, 460, 80, 310], [90, 150, 240, 70, 360, 110], [440, 135, 480, 190, 500, 240], [520, 190, 560, 135, 640, 110], [760, 70, 910, 150, 920, 310], [930, 460, 820, 610, 500, 850]]);
			k.fill();
			k.restore();
		};
		mitad(true);
		mitad(false);
	}, n, alto, {gordo: 100, orilla: 0.45, sem: 31, luzA: [255, 120, 90], luzB: [120, 150, 255], base: 0.4});
export const monumento = (n: number, alto = 2.7) =>
	deDibujo(700, 1100, (k) => {
		// torre de hierro: dos patas curvas, tres pisos y punta
		k.strokeStyle = '#ffd08a';
		k.fillStyle = '#ffd08a';
		k.lineJoin = 'round';
		const an = (y: number) => 14 + 250 * Math.pow((y - 90) / 930, 2.35);
		const gr = (y: number) => 8 + 62 * Math.pow((y - 90) / 930, 1.5);
		for (const s of [-1, 1]) {
			for (const [f, lw] of [[1, 11], [0, 8]] as const) {
				k.lineWidth = lw;
				k.beginPath();
				for (let y = 90; y <= 1020; y += 10) k.lineTo(350 + s * Math.max(2, an(y) - (f ? 0 : gr(y))), y);
				k.stroke();
			}
			k.lineWidth = 5;
			for (let y = 130; y < 1000; y += 14 + gr(y) * 0.62) {
				const y2 = y + 14 + gr(y) * 0.62;
				k.beginPath();
				k.moveTo(350 + s * an(y), y);
				k.lineTo(350 + s * (an(y2) - gr(y2)), y2);
				k.moveTo(350 + s * (an(y) - gr(y)), y);
				k.lineTo(350 + s * an(y2), y2);
				k.stroke();
			}
		}
		for (const [y, h] of [[430, 26], [735, 34], [215, 16]]) k.fillRect(350 - an(y) - 14, y, an(y) * 2 + 28, h);
		k.lineWidth = 9;
		k.beginPath();
		k.arc(350, 1010, 175, Math.PI * 1.03, Math.PI * 1.97);
		k.stroke();
		k.fillRect(345, 30, 10, 70);
	}, n, alto, 0.34, 41);
export const codigo = (n: number, alto = 1.7) =>
	deDibujo(1200, 760, (k) => {
		k.font = `800 520px ${MONO}`;
		k.textBaseline = 'middle';
		k.textAlign = 'center';
		k.fillStyle = '#8fe3ff';
		k.fillText('{', 250, 330);
		k.fillText('}', 950, 330);
		k.fillStyle = '#ff4d4d';
		k.fillText(';', 600, 350);
		k.strokeStyle = '#ff4d4d';
		k.lineWidth = 20;
		k.lineJoin = 'round';
		k.beginPath();
		for (let x = 430; x <= 770; x += 4) k.lineTo(x, 672 + Math.sin(((x - 430) / 340) * Math.PI * 10) * 24);
		k.stroke();
	}, n, alto, 0.3, 51);
/** el cursor: un bloque de luz parado */
export const cursor = (n: number, alto = 1, sem = 61): Forma => {
	const r = azar(sem);
	const p = new Float32Array(n * 3);
	const c = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		p.set([(r() - 0.5) * alto * 0.5, (r() - 0.5) * alto * 0.12, (r() - 0.5) * alto], i * 3);
		c.set([255, 150 + r() * 50, 80 + r() * 50, 170 + r() * 85], i * 4);
	}
	return {n, p, c};
};
/** una bolita que brilla: la idea del puente antes de abrirse */
export const estrella = (n: number, radio = 0.3, sem = 71): Forma => {
	const r = azar(sem);
	const p = new Float32Array(n * 3);
	const c = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		const [a, b, d] = [campana(r), campana(r), campana(r)];
		const l = Math.hypot(a, b, d) + 1e-6;
		const e = radio * (r() < 0.8 ? Math.pow(r(), 0.5) * 0.7 : 0.7 + Math.pow(r(), 4) * 2.6);
		p.set([(a / l) * e, (b / l) * e, (d / l) * e], i * 3);
		c.set([255, 120 + r() * 80, 40 + r() * 50, 120 + r() * 135], i * 4);
	}
	return {n, p, c};
};
/** polvo que flota en una caja */
export const polvo = (n: number, caja: number[], sem = 81, tono: number[][] = [[255, 170, 110], [150, 185, 255], [255, 235, 215]]): Forma => {
	const r = azar(sem);
	const p = new Float32Array(n * 3);
	const c = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		p.set([(r() - 0.5) * caja[0], (r() - 0.5) * caja[1], (r() - 0.5) * caja[2]], i * 3);
		const t = tono[(r() * tono.length) | 0];
		c.set([t[0], t[1], t[2], 60 + 195 * Math.pow(r(), 2.4)], i * 4);
	}
	return {n, p, c};
};
/** letras gigantes hechas de lucecitas */
export const palabra = (txt: string, n: number, alto: number, color = '#ffb070', fuente = LIGA, sem = 91) =>
	deDibujo(Math.ceil(txt.length * 330 + 120), 900, (k) => {
		k.font = `${fuente === LIGA ? 400 : 800} 820px ${fuente}`;
		k.textAlign = 'center';
		k.textBaseline = 'alphabetic';
		k.fillStyle = color;
		k.fillText(txt, (txt.length * 330 + 120) / 2, 790);
	}, n, alto, 0.4, sem);
export const corazoncito = (k: K, x: number, y: number, r: number) => {
	k.beginPath();
	for (let i = 0; i <= 40; i++) {
		const a = (i / 40) * Math.PI * 2;
		k.lineTo(x + ((16 * Math.sin(a) ** 3) / 17) * r, y - ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17) * r);
	}
	k.closePath();
};
