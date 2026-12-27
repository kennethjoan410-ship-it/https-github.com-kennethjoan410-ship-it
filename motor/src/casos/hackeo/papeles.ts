import {apoya, azar, clamp, con, elipse, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, type X} from '../../cine/pincel';
import {MAQUINA, papel, texto} from '../caso4/cosas';

/* Papeles y pantallas del hackeo: el correo, la orden de pago, los periódicos y la carpeta. En pixeles, con el centro en (0,0). */

const caja = (x0: number, y0: number, w: number, h: number, r: number | number[] = 0) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
const izquierda = (x: X, t: string, px: number, py: number, tam: number, color: string, letra = MAQUINA, ancho?: number) => {
	x.save();
	x.font = `400 ${tam}px ${letra}`;
	x.textAlign = 'left';
	x.textBaseline = 'middle';
	x.fillStyle = color;
	const w = x.measureText(t).width;
	x.translate(px, py);
	if (ancho && w > ancho) x.scale(ancho / w, 1);
	x.fillText(t, 0, 0);
	x.restore();
	return Math.min(w, ancho ?? w);
};

// ------------------------------------------------------------------ periódico
/** periódico de 620 x 760 con su titular. foto: qué se ve en la fotografía (340 x 250, centrada en 0,0) */
export function periodico(x: X, arriba: string, titular: string[], color: string, foto: (x: X) => void, semilla = 3) {
	const w = 640;
	const h = 780;
	const r = azar(semilla);
	x.save();
	x.shadowColor = 'rgba(10,6,34,.62)';
	x.shadowBlur = 40;
	x.shadowOffsetX = 10;
	x.shadowOffsetY = 24;
	x.fillStyle = '#efe6d2';
	x.fill(caja(-w / 2, -h / 2, w, h, 4));
	x.restore();
	// hojas de abajo
	x.fillStyle = '#cfc3b2';
	x.fill(poli([[-w / 2 + 8, h / 2 - 2], [w / 2 + 10, h / 2 + 8], [w / 2 + 10, -h / 2 + 14], [w / 2 - 2, -h / 2 + 8]]));
	const p = caja(-w / 2, -h / 2, w, h, 4);
	pieza(x, p, lineal(x, -w / 2, -h / 2, w / 2, h / 2, [0, '#fffaf0'], [0.6, '#f3ead8'], [1, '#d8ccba']), (c) => {
		// doblez de en medio
		c.fillStyle = lineal(c, 0, -26, 0, 26, [0, 'rgba(90,70,90,0)'], [0.5, 'rgba(90,70,90,.2)'], [1, 'rgba(90,70,90,0)']);
		c.fillRect(-w / 2, -26, w, 52);
	});
	texto(x, arriba, 0, -h / 2 + 58, 62, '#2a2140', MAQUINA, w - 90);
	x.fillStyle = '#2a2140';
	x.fillRect(-w / 2 + 34, -h / 2 + 100, w - 68, 5);
	x.fillRect(-w / 2 + 34, -h / 2 + 109, w - 68, 2);
	titular.forEach((t, i) => texto(x, t, 0, -h / 2 + 190 + i * 142, 156, i === titular.length - 1 ? color : '#1c1630', undefined, w - 74));
	const y = -h / 2 + 190 + titular.length * 142 - 52;
	// fotografía
	const fw = 330;
	const fh = h / 2 - y - 40;
	x.save();
	x.beginPath();
	x.rect(-w / 2 + 34, y, fw, fh);
	x.clip();
	x.translate(-w / 2 + 34 + fw / 2, y + fh / 2);
	foto(x);
	x.restore();
	x.strokeStyle = 'rgba(42,33,64,.75)';
	x.lineWidth = 3;
	x.strokeRect(-w / 2 + 34, y, fw, fh);
	// texto de adorno
	x.fillStyle = 'rgba(52,42,76,.5)';
	for (let i = 0; i < 40; i++) {
		const yy = y + 8 + i * 20;
		if (yy > h / 2 - 48) break;
		x.fillRect(-w / 2 + 34 + fw + 24, yy, (w - 68 - fw - 24) * (0.82 + r() * 0.18) * (i % 7 === 6 ? 0.5 : 1), 8);
	}
}

// ------------------------------------------------------------------ monitor con el correo
export type Correo = {
	/** cuánto se hunde el botón, 0 a 1 */
	aprieta?: number;
	/** ventana del correo: 0 no ha llegado, 1 abierta */
	llega?: number;
	/** quién sale en la foto del solicitante: se pinta con el centro en (0,0) y 210 de ancho */
	foto?: (x: X) => void;
	/** la pantalla se pone morada y con rayas, 0 a 1 */
	falla?: number;
	t?: number;
};
/** computadora de escritorio. La pantalla mide 860 x 640 con el centro en (0,0) */
export function monitor(x: X, q: Correo = {}) {
	const w = 900;
	const h = 700;
	const t = q.t ?? 0;
	const falla = q.falla ?? 0;
	// pie
	const pie = ruta([[-90, h / 2 - 10, 0.8], [90, h / 2 - 10, 0.8], [112, h / 2 + 150, 0.6], [240, h / 2 + 178, 0.6], [240, h / 2 + 200, 0.8], [-240, h / 2 + 200, 0.8], [-240, h / 2 + 178, 0.6], [-112, h / 2 + 150, 0.6]]);
	pieza(x, pie, lineal(x, 0, h / 2, 0, h / 2 + 200, [0, '#5f6694'], [0.4, '#aab3da'], [1, '#5c638f']), (c) => sombreado(c, pie, -12, -4, 'rgba(24,20,70,.45)'));
	const m = caja(-w / 2, -h / 2, w, h, 34);
	x.save();
	x.shadowColor = 'rgba(8,6,36,.7)';
	x.shadowBlur = 50;
	x.shadowOffsetY = 26;
	x.fillStyle = '#2b3060';
	x.fill(m);
	x.restore();
	pieza(x, m, lineal(x, 0, -h / 2, 0, h / 2, [0, '#c5cdee'], [0.06, '#8e97c6'], [0.94, '#6b739f'], [1, '#454b7a']), (c) => {
		c.fillStyle = 'rgba(255,255,255,.4)';
		c.fillRect(-w / 2, -h / 2, w, 4);
	});
	x.fillStyle = '#5df0b4';
	x.fill(elipse(w / 2 - 46, h / 2 - 20, 6, 6));
	const p = caja(-w / 2 + 26, -h / 2 + 26, w - 52, h - 70, 14);
	pieza(x, p, lineal(x, 0, -h / 2, 0, h / 2, [0, '#dfe8ff'], [1, '#b9c6f2']), (c) => {
		// barra de arriba
		c.fillStyle = '#4b5bb0';
		c.fillRect(-w / 2, -h / 2 + 26, w, 82);
		izquierda(c, 'CORREO DEL BANCO', -w / 2 + 116, -h / 2 + 70, 38, '#eef2ff');
		const s = caja(-w / 2 + 52, -h / 2 + 50, 46, 34, 4);
		c.fillStyle = '#ffe9b0';
		c.fill(s);
		c.fillStyle = '#c98a2e';
		c.fill(trazo([[-w / 2 + 53, -h / 2 + 52], [-w / 2 + 75, -h / 2 + 70], [-w / 2 + 97, -h / 2 + 52]], 3.4, 1, 1));
		// aviso de correo nuevo
		c.fillStyle = '#ff4a62';
		c.fill(caja(w / 2 - 250, -h / 2 + 44, 200, 46, 23));
		texto(c, '1 NUEVO', w / 2 - 150, -h / 2 + 69, 40, '#ffffff');
		// ventana del mensaje
		const k = q.llega ?? 1;
		if (k > 0) {
			c.save();
			c.translate(0, 34 + 460 * (1 - k));
			const v = caja(-372, -190, 744, 432, 16);
			apoya(c, v, 0.4, 26, 0, 12, '#20205a');
			pieza(c, v, lineal(c, 0, -190, 0, 242, [0, '#ffffff'], [1, '#f1f0ff']));
			// foto del que escribe
			c.save();
			const f = caja(-346, -164, 220, 262, 10);
			c.fillStyle = lineal(c, 0, -164, 0, 98, [0, '#9fd3f4'], [1, '#6f9be0']);
			c.fill(f);
			c.clip(f);
			c.translate(-236, -33);
			q.foto?.(c);
			c.restore();
			c.strokeStyle = '#4b5bb0';
			c.lineWidth = 5;
			c.stroke(caja(-346, -164, 220, 262, 10));
			izquierda(c, 'DE:', -100, -140, 32, '#7a80a8');
			izquierda(c, 'UN DESCONOCIDO', -36, -138, 36, '#33305c', MAQUINA, 390);
			izquierda(c, 'BUSCO TRABAJO', -102, -70, 92, '#b3203f', "'League Gothic'", 460);
			izquierda(c, 'Aquí está mi currículum :)', -100, 0, 33, '#4a4670', MAQUINA, 440);
			// archivo pegado
			const a = caja(-100, 34, 440, 64, 10);
			c.fillStyle = '#e3e6fb';
			c.fill(a);
			c.fillStyle = '#d8506a';
			c.fill(caja(-86, 44, 36, 44, 4));
			texto(c, 'CV', -68, 67, 24, '#fff');
			izquierda(c, 'curriculum', -36, 68, 34, '#33305c');
			// botón
			const hu = q.aprieta ?? 0;
			c.fillStyle = '#1f7a52';
			c.fill(caja(-346, 126, 692, 92, 18));
			c.save();
			c.translate(0, 10 * hu);
			const b = caja(-346, 118, 692, 88, 18);
			pieza(c, b, lineal(c, 0, 118, 0, 206, [0, mezcla('#5fe0a0', '#2f9c6c', hu)], [1, mezcla('#2fae78', '#1f7a52', hu)]));
			texto(c, 'ABRIR', 0, 164, 74, '#ffffff');
			c.restore();
			c.restore();
		}
		// falla: se pinta de morado y salen rayas
		if (falla > 0) {
			c.fillStyle = con('#7a2be0', 0.55 * falla);
			c.fillRect(-w / 2, -h / 2, w, h);
			// las rayas ruedan despacio, como tele vieja: brincar muchas veces por segundo cansa la vista
			const r = azar(Math.floor(t * 2.5) + 3);
			for (let i = 0; i < 16; i++) {
				const yy = -h / 2 + ((r() * h + t * (120 + 160 * r())) % h);
				c.fillStyle = con(['#ff6fc7', '#39e6ff', '#ffffff', '#2a0f66'][i % 4], 0.5 * falla);
				c.fillRect(-w / 2 + (r() - 0.5) * 300, yy, w * (0.4 + r()), 6 + r() * 26);
			}
		}
		c.fillStyle = 'rgba(255,255,255,.1)';
		c.fill(poli([[-w / 2, -h / 2], [-60, -h / 2], [-300, h / 2], [-w / 2, h / 2]]));
	});
}
/** flechita del ratón, con la punta en (0,0) */
export function flecha(x: X, s = 1) {
	x.save();
	x.scale(s, s);
	const p = ruta([[0, 0, 1], [0, 74, 1], [17, 58, 1], [29, 86, 1], [44, 79, 1], [32, 52, 1], [54, 50, 1]]);
	x.shadowColor = 'rgba(10,6,40,.55)';
	x.shadowBlur = 12;
	x.shadowOffsetX = 4;
	x.shadowOffsetY = 8;
	x.fillStyle = '#fff';
	x.fill(p);
	x.shadowColor = 'transparent';
	x.strokeStyle = '#1d1a3c';
	x.lineWidth = 6;
	x.lineJoin = 'round';
	x.stroke(p);
	x.fillStyle = '#fff';
	x.fill(p);
	x.restore();
}

// ------------------------------------------------------------------ orden de pago mal escrita
/** la orden de pago, de 900 x 1080. corrige: 0 a 1, cuánto lleva marcado el lápiz */
export function orden(x: X, corrige: number) {
	papel(x, 900, 1080, '#f8f0dc', 5);
	// membrete
	x.fillStyle = '#2f8a90';
	x.fill(caja(-450, -540, 900, 118, [4, 4, 0, 0]));
	texto(x, 'ORDEN DE PAGO', 0, -478, 92, '#fffdf2');
	const fila = (y: number, a: string) => {
		izquierda(x, a, -396, y, 46, '#7d7396');
		x.fillStyle = 'rgba(80,60,120,.3)';
		x.fillRect(-396, y + 118, 792, 3);
	};
	fila(-356, 'CUÁNTO:');
	izquierda(x, '$20,000,000', -398, -282, 116, '#2a2140', "'League Gothic'");
	fila(-164, 'PARA QUIÉN:');
	// el nombre no se dice: va tapado
	x.fillStyle = '#2a2140';
	for (const [a, w] of [[-396, 190], [-190, 260]]) x.fill(caja(a, -118, w, 62, 5));
	izquierda(x, 'F', -398, 40, 176, '#2a2140', "'League Gothic'");
	x.fillStyle = '#2a2140';
	x.fill(caja(-326, -30, 74, 134, 8));
	izquierda(x, 'NDATION', -236, 40, 176, '#2a2140', "'League Gothic'", 460);
	x.fillStyle = 'rgba(80,60,120,.3)';
	x.fillRect(-396, 126, 792, 3);
	fila(300, 'FIRMA:');
	x.fillStyle = '#3c4fae';
	x.fill(trazo([[-380, 406], [-330, 346], [-300, 410], [-262, 354], [-220, 410], [-180, 372], [-120, 398], [-40, 372]], 7, 0.5, 0.1));
	// círculo rojo y la palabra bien escrita
	const k = clamp(corrige * 1.7);
	if (k > 0) {
		const ps: [number, number][] = [];
		for (let i = 0; i <= 26 * k; i++) {
			const g = -2.4 + (i / 26) * 6.7;
			ps.push([-288 + Math.cos(g) * (106 + i * 0.4), 38 + Math.sin(g) * (112 + i * 0.4)]);
		}
		x.fillStyle = 'rgba(214,28,54,.92)';
		if (ps.length > 2) x.fill(trazo(ps, 14, 0.5, 0.6));
	}
	const k2 = clamp((corrige - 0.6) / 0.4);
	if (k2 > 0) {
		x.save();
		x.beginPath();
		x.rect(-440, 140, 880 * k2, 150);
		x.clip();
		x.translate(26, 214);
		x.rotate(-0.025);
		texto(x, '¡ES FOUNDATION!', 0, 0, 122, '#d61c36', undefined, 700);
		x.restore();
	}
}

// ------------------------------------------------------------------ carpeta del caso
export function carpeta(x: X, titulo: string[]) {
	const p = ruta([[-430, -520, 1], [-90, -520, 0.8], [-40, -454, 0.8], [430, -454, 1], [430, 540, 1], [-430, 540, 1]]);
	x.save();
	x.shadowColor = 'rgba(10,6,30,.6)';
	x.shadowBlur = 50;
	x.shadowOffsetY = 24;
	x.fillStyle = '#c99a50';
	x.fill(p);
	x.restore();
	pieza(x, p, lineal(x, 0, -520, 0, 540, [0, '#edc987'], [0.5, '#dfb26a'], [1, '#b98744']), (c) => {
		const r = azar(8);
		for (let i = 0; i < 60; i++) {
			c.fillStyle = con('#8a5a24', 0.03 + r() * 0.05);
			c.fill(elipse((r() - 0.5) * 860, (r() - 0.5) * 1060, 4 + r() * 60, 2 + r() * 10, r() * 3));
		}
		c.fillStyle = 'rgba(255,240,200,.4)';
		c.fillRect(-430, -454, 860, 5);
	});
	texto(x, 'EXPEDIENTE', -258, -486, 44, '#5b3416', MAQUINA);
	x.save();
	x.translate(0, -240);
	x.rotate(-0.012);
	const e = caja(-330, -150, 660, 300, 8);
	apoya(x, e, 0.35, 18, 0, 8);
	pieza(x, e, '#fbf3df', (c) => {
		c.fillStyle = '#c4122f';
		c.fillRect(-330, -150, 660, 10);
		c.fillRect(-330, 140, 660, 10);
	});
	titulo.forEach((t, i) => texto(x, t, 0, (i - (titulo.length - 1) / 2) * 116 + 4, 124, '#2a1c30', undefined, 600));
	x.restore();
}

// ------------------------------------------------------------------ Memo listo para nadar
/** flotador de patito: la mitad de atrás o la de adelante. Medidas de Memo, con la cintura en (0,0) */
export function flotador(x: X, adelante: boolean, mece = 0) {
	x.save();
	x.rotate(0.05 * mece);
	const am = '#ffce3a';
	if (!adelante) {
		const a = ruta([[-29, 1], [-25, -7], [0, -10], [25, -7], [29, 1], [0, 6]]);
		pieza(x, a, lineal(x, 0, -10, 0, 6, [0, '#d99a1c'], [1, '#b87812']));
		x.restore();
		return;
	}
	const a = ruta([[-31, -1], [-30, 9], [-17, 15.5], [0, 17], [17, 15.5], [30, 9], [31, -1], [22, -4.4], [16, 2], [0, 5], [-16, 2], [-22, -4.4]]);
	apoya(x, a, 0.4, 8, 0, 4);
	pieza(x, a, lineal(x, 0, -5, 0, 17, [0, '#ffe88a'], [0.4, am], [1, '#d08a14']), (c) => {
		sombreado(c, a, -2, -2.4, 'rgba(150,70,20,.36)', 0.6);
		c.fillStyle = 'rgba(255,255,255,.55)';
		c.fill(trazo([[-25, 1], [-14, 8], [0, 10]], 2, 0.4, 0.2));
	});
	// cabecita del pato
	x.translate(-20, -2);
	const cu = ruta([[-8, 8], [-9, -6], [-7, -14], [5, -14], [7, -4], [9, 8]]);
	pieza(x, cu, lineal(x, -9, 0, 9, 0, [0, '#ffe27a'], [1, '#e2a21e']));
	const cab = elipse(-2, -17, 9.6, 8.8);
	pieza(x, cab, radial(x, -5, -21, 15, [0, '#fff3a8'], [0.5, am], [1, '#d08a14']));
	const pi = ruta([[-10, -17], [-18, -15.6], [-19, -13], [-10, -12]]);
	pieza(x, pi, lineal(x, 0, -17, 0, -12, [0, '#ff9f4a'], [1, '#d85c1c']));
	x.fillStyle = '#2a1636';
	x.fill(elipse(-5.4, -19.4, 1.7, 2.1));
	x.fillStyle = '#fff';
	x.fill(elipse(-6, -20.2, 0.6, 0.7));
	const mo = ruta([[0, -26, 0.4], [3, -30], [5.4, -26.6], [3, -24]]);
	pieza(x, mo, am);
	x.restore();
}
/** visor y tubo para bucear: se pinta con el origen de la cabeza de Memo (la frente queda en y = -16) */
export function visor(x: X) {
	const tu = trazo([[15, 8], [21, 6], [22, -8], [21, -34]], 3.6, 1, 1);
	pieza(x, tu, lineal(x, 18, 0, 24, 0, [0, '#ff8a5c'], [1, '#c43a3a']), (c) => {
		c.fillStyle = '#fff4d8';
		c.fillRect(14, -36, 12, 5);
	});
	const co = caja(-17, -20.6, 34, 5, 2);
	pieza(x, co, '#2d6f9c');
	const m = ruta([[-13.4, -26, 0.8], [13.4, -26, 0.8], [16, -19], [13, -10], [4.4, -10], [0, -13.4], [-4.4, -10], [-13, -10], [-16, -19]]);
	const v = ruta([[-11, -23.6, 0.8], [11, -23.6, 0.8], [13.2, -18.8], [10.8, -12.4], [5, -12.4], [0, -16], [-5, -12.4], [-10.8, -12.4], [-13.2, -18.8]]);
	const aro = new Path2D();
	aro.addPath(m);
	aro.addPath(v);
	x.save();
	x.shadowColor = 'rgba(20,14,60,.5)';
	x.shadowBlur = 8;
	x.shadowOffsetY = 5;
	x.fillStyle = lineal(x, 0, -26, 0, -10, [0, '#5cc3ea'], [1, '#1f6a98']);
	x.fill(aro, 'evenodd');
	x.restore();
	x.save();
	x.clip(v);
	x.fillStyle = 'rgba(170,228,255,.26)';
	x.fillRect(-20, -30, 40, 26);
	x.fillStyle = 'rgba(255,255,255,.4)';
	x.fill(poli([[-9, -11], [-3, -25], [0, -25], [-6, -11]]));
	x.restore();
}
