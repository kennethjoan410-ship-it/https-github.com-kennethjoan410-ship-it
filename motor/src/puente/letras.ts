import type {RGB} from './lente';

/* Letras: leyendas palabra por palabra, preguntas que se escriben solas y palabras gigantes que alumbran. */
export const W = 1080;
export const H = 1920;
export type K = CanvasRenderingContext2D;
export const MONO = "'JetBrains Mono'";
export const LIGA = "'League Gothic'";
export const NARANJA = '#ff7a3d';
export const lim = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const tr = (a: number, b: number, x: number) => lim((x - a) / (b - a));
export const suave = (x: number) => x * x * (3 - 2 * x);
export const sale = (x: number, p = 3) => 1 - Math.pow(1 - lim(x), p);
export const entra = (x: number, p = 3) => Math.pow(lim(x), p);
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
/** sube de golpe y se apaga */
export const golpe = (t: number, t0: number, cae = 6) => (t < t0 ? 0 : Math.exp(-(t - t0) * cae));
/** temblor de cámara que no se repite */
export const temblor = (t: number, k: number) => Math.sin(t * 61 + k * 9) * 0.5 + Math.sin(t * 97 + k * 23) * 0.3 + Math.sin(t * 37 + k * 5) * 0.4;
export const vaiven = (t: number, k: number) => Math.sin(t * 0.9 + k * 2.1) * 0.6 + Math.sin(t * 1.7 + k * 4.3) * 0.3 + Math.sin(t * 0.43 + k) * 0.5;

export const nuevo = (w = W, h = H) => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return c;
};
/** leyenda de abajo: aparece palabra por palabra; la última entra más tenue. Cada renglón es un texto */
export const leyenda = (k: K, t: number, t0: number, t1: number, renglones: string[], o: {y?: number; tam?: number; paso?: number; seca?: boolean; color?: string; sombra?: number; destaca?: Record<string, string>; fondo?: number} = {}) => {
	if (t < t0 || t >= t1) return;
	const tam = o.tam ?? 64;
	const y = o.y ?? 1440;
	const paso = o.paso ?? 0.1;
	const fin = o.seca ? 1 : 1 - tr(t1 - 0.09, t1, t);
	k.save();
	k.font = `700 ${tam}px ${MONO}`;
	k.textBaseline = 'alphabetic';
	k.textAlign = 'left';
	const an = k.measureText('m').width;
	if (o.fondo) {
		// sombra suave detrás, cuando la imagen está muy cargada
		const [w, h] = [Math.max(...renglones.map((r) => r.length)) * an * 0.72 + 120, renglones.length * tam * 1.5 + 60];
		k.save();
		k.globalAlpha = tr(t0, t0 + 0.2, t) * fin;
		k.translate(W / 2, y - tam * 0.3);
		k.scale(w, h);
		const g = k.createRadialGradient(0, 0, 0, 0, 0, 1);
		g.addColorStop(0, `rgba(4,4,10,${o.fondo})`);
		g.addColorStop(0.45, `rgba(4,4,10,${o.fondo * 0.82})`);
		g.addColorStop(1, 'rgba(4,4,10,0)');
		k.fillStyle = g;
		k.fillRect(-1, -1, 2, 2);
		k.restore();
	}
	let n = 0;
	renglones.forEach((r, i) => {
		let x = W / 2 - (r.length * an) / 2;
		const yy = y + (i - (renglones.length - 1) / 2) * tam * 1.3;
		for (const p of r.split(' ')) {
			const e = (t - t0 - n * paso) / 0.1;
			if (e > 0) {
				const a = lim(e);
				const ya = lim((t - t0 - (n + 1) * paso) / 0.12);
				k.globalAlpha = a * mezcla(0.62, 1, ya) * fin;
				k.shadowColor = `rgba(0,0,0,${o.sombra ?? 0.75})`;
				k.shadowBlur = 18;
				k.fillStyle = o.destaca?.[p] ?? o.color ?? '#fff';
				k.fillText(p, x, yy + (1 - sale(a)) * 10);
				k.shadowBlur = 5;
				k.fillText(p, x, yy + (1 - sale(a)) * 10);
			}
			x += (p.length + 1) * an;
			n++;
		}
	});
	k.restore();
};
/** estrellita propia que gira mientras "piensa": ocho rayitas que laten */
export const chispita = (k: K, x: number, y: number, r: number, t: number, color = NARANJA) => {
	k.save();
	k.translate(x, y);
	k.rotate(t * 1.4);
	k.strokeStyle = color;
	k.lineCap = 'round';
	k.lineWidth = r * 0.2;
	for (let i = 0; i < 8; i++) {
		const l = r * (0.62 + 0.38 * Math.sin(t * 7 + i * 2.4));
		k.beginPath();
		k.moveTo(Math.cos((i * Math.PI) / 4) * r * 0.16, Math.sin((i * Math.PI) / 4) * r * 0.16);
		k.lineTo(Math.cos((i * Math.PI) / 4) * l, Math.sin((i * Math.PI) / 4) * l);
		k.stroke();
	}
	k.restore();
};
/** letrerito de estado, abajo a la izquierda */
export const estado = (k: K, t: number, t0: number, t1: number, txt: string, dato = '') => {
	if (t < t0 || t >= t1) return;
	const a = tr(t0, t0 + 0.12, t) * (1 - tr(t1 - 0.08, t1, t));
	k.save();
	k.globalAlpha = a;
	k.shadowColor = 'rgba(0,0,0,.8)';
	k.shadowBlur = 10;
	chispita(k, 88, 1590, 17, t);
	k.font = `500 31px ${MONO}`;
	k.fillStyle = NARANJA;
	k.fillText(txt, 120, 1601);
	const w = k.measureText(txt + ' ').width;
	k.fillStyle = 'rgba(255,255,255,.55)';
	k.fillText(dato, 120 + w, 1601);
	k.restore();
};
/** pregunta escrita letra por letra, con su cursor. Devuelve dónde quedó el cursor */
export const pregunta = (k: K, t: number, t0: number, t1: number, renglones: string[], o: {y?: number; tam?: number; vel?: number; color?: string; cursor?: string; caja?: boolean; x?: number; flecha?: string; parpadea?: boolean} = {}) => {
	if (t < t0 || t >= t1) return null;
	const tam = o.tam ?? 58;
	const y = o.y ?? 960;
	const total = renglones.join('').length;
	const n = Math.floor((t - t0) / (o.vel ?? 0.045));
	k.save();
	k.globalAlpha = 1 - tr(t1 - 0.07, t1, t);
	k.font = `700 ${tam}px ${MONO}`;
	const an = k.measureText('m').width;
	const largo = Math.max(...renglones.map((r) => r.length));
	const x = o.x ?? W / 2 - ((largo + 2) * an) / 2;
	const alto = renglones.length * tam * 1.35;
	if (o.caja) {
		const a = tr(t0 - 0.02, t0 + 0.1, t);
		const p = 44;
		k.fillStyle = `rgba(9,9,14,${0.62 * a})`;
		k.strokeStyle = `rgba(255,255,255,${0.22 * a})`;
		k.lineWidth = 2;
		k.beginPath();
		k.roundRect(x - p, y - tam * 0.95 - p * 0.75, (largo + 2) * an + p * 2, alto + p * 1.1, 26);
		k.fill();
		k.stroke();
	}
	k.shadowColor = 'rgba(0,0,0,.7)';
	k.shadowBlur = 12;
	k.fillStyle = o.cursor ?? NARANJA;
	k.fillText(o.flecha ?? '›', x, y);
	let q = 0;
	let cx = x + 2 * an;
	let cy = y;
	k.fillStyle = o.color ?? '#fff';
	renglones.forEach((r, i) => {
		const s = r.slice(0, Math.max(0, n - q));
		const yy = y + i * tam * 1.35;
		k.fillText(s, x + 2 * an, yy);
		if (n > q || (i === 0 && n <= 0)) {
			cx = x + (2 + s.length) * an;
			cy = yy;
		}
		q += r.length;
	});
	const lista = n >= total;
	if (!lista || o.parpadea === false || Math.floor((t - t0) * 2.6) % 2 === 0) {
		k.shadowColor = o.cursor ?? NARANJA;
		k.shadowBlur = 22;
		k.fillStyle = o.cursor ?? NARANJA;
		k.fillRect(cx + an * 0.08, cy - tam * 0.80, an * 0.82, tam * 1.02);
	}
	k.restore();
	return {x: cx + an * 0.5, y: cy - tam * 0.3};
};
/** palabra gigante. ancho: hasta dónde se estira en la pantalla */
export const gigante = (k: K, txt: string, o: {y: number; ancho?: number; alto?: number; x?: number; fuente?: string; color?: string; escala?: number; alfa?: number; borde?: number; giro?: number; peso?: number; junta?: number}) => {
	k.save();
	k.font = `${o.peso ?? 400} 1000px ${o.fuente ?? LIGA}`;
	if (o.junta) (k as any).letterSpacing = `${o.junta}px`;
	const m = k.measureText(txt);
	const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
	const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
	const e = o.escala ?? 1;
	const ex = ((o.ancho ?? 900) / w) * e;
	const ey = o.alto ? (o.alto / h) * e : ex;
	k.translate(o.x ?? W / 2, o.y);
	if (o.giro) k.rotate(o.giro);
	k.scale(ex, ey);
	k.globalAlpha = o.alfa ?? 1;
	const [x, y] = [-w / 2 + m.actualBoundingBoxLeft, -h / 2 + m.actualBoundingBoxAscent];
	if (o.borde) {
		k.lineWidth = o.borde / ex;
		k.strokeStyle = o.color ?? '#fff';
		k.lineJoin = 'round';
		k.strokeText(txt, x, y);
	} else {
		k.fillStyle = o.color ?? '#fff';
		k.fillText(txt, x, y);
	}
	k.restore();
};
/** 16 cifras y signos en fila, para el pasillo de números */
export const cifras = () => {
	const c = nuevo(16 * 96, 128);
	const k = c.getContext('2d')!;
	k.fillStyle = '#000';
	k.fillRect(0, 0, c.width, c.height);
	k.font = `700 118px ${MONO}`;
	k.textAlign = 'center';
	k.textBaseline = 'middle';
	k.fillStyle = '#fff';
	'0123456789.−+×e'.split('').forEach((q, i) => k.fillText(q, i * 96 + 48, 68));
	return c;
};
const FRASES = ['hola, ¿cómo estás?', 'había una vez', 'te quiero mucho', 'gracias por todo', '¿por qué el cielo es azul?', 'receta de tamales', 'querida abuela:', 'capítulo uno', 'if (hay_luz) { sigue }', 'dos por dos son cuatro', 'mañana será otro día', 'la luna salió temprano', '¿me ayudas con esto?', 'el mar estaba en calma', 'instrucciones para volar', 'carta a mi hermano', 'y vivieron felices', 'cómo se hace el pan', 'preguntas y respuestas', 'el gato de la vecina', 'nunca dejes de preguntar', 'mapa de las estrellas', 'poema número veinte', 'lo aprendí de mi papá', 'print("hola, mundo")', 'agua, sal y paciencia', 'esto lo escribí yo', 'historia de un río', 'hello, how are you?', 'il était une fois', 'obrigado por tudo', 'es war einmal', 'grazie mille', 'una canción de cuna', 'lista del mercado', 'diccionario, letra p', 'manual de la bicicleta', 'el secreto del café', 'todo empezó un lunes', 'para quien lo necesite'];
/** la página de renglones que llevan los edificios de la ciudad de letras */
export const pagina = (n = 2048, renglon = 64) => {
	const c = nuevo(n, n);
	const k = c.getContext('2d')!;
	k.fillStyle = '#000';
	k.fillRect(0, 0, n, n);
	let q = 77;
	const r = () => ((q = (q * 48271) % 2147483647) & 0xffff) / 0xffff;
	k.font = `700 ${renglon * 0.74}px ${MONO}`;
	k.textBaseline = 'middle';
	for (let y = renglon / 2; y < n; y += renglon) {
		let x = -r() * 300;
		while (x < n) {
			const f = FRASES[Math.floor(r() * FRASES.length)];
			k.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * r()})`;
			const w = k.measureText(f).width;
			if (r() > 0.2) {
				k.fillText(f, x, y);
				k.fillText(f, x + n, y);
			}
			x += w + renglon * (0.7 + r());
		}
	}
	return c;
};
export const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
