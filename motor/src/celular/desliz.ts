import {resorte, tiembla} from '../cine/actua';
import {memo} from '../cine/memo';
import {clamp, con, elipse, lerp, lineal, pieza, radial, ruta, trazo, type X} from '../cine/pincel';
import {ALTA} from '../cine/letras';
import {frena, type Tiempos} from './base';

/* El truco del dedo: la imagen entera se desliza para arriba, como cuando alguien pasa al siguiente video, y regresa de golpe.
   Pasa tres veces: al terminar (y como el video da la vuelta, también en el primer cuadro, donde Wilfi lo para con la mano) y cuando dice «deslizas». */

/** cuándo pega la mano, cuándo empieza el jalón de en medio, cuándo lo sueltan y cuándo empieza el del final */
export function jalones(T: Tiempos) {
	return {pega: 0.07, vuelve: 0.2, a: T.pal('desliza', 'deslizas') - 0.05, r: T.pal('desliza', 'caigo') - 0.08, fin: T.d.duracion - 0.3};
}
const HUECO = 18;
/** se cae y rebota poquito */
const cae = (u: number) => Math.abs(Math.cos(u * 16)) * Math.exp(-u * 12);
/** cuántos pixeles se ha subido la imagen */
export function sube(t: number, T: Tiempos): number {
	const j = jalones(T);
	if (t >= j.fin) return 250 * ((t - j.fin) / (T.d.duracion - j.fin)) ** 2;
	if (t < j.a) {
		const d = t < j.pega ? lerp(250, 316, frena(t / j.pega)) : 316 + 9 * tiembla(t, 30, 3) - 60 * (Math.min(t, j.vuelve) - j.pega);
		return t < j.vuelve ? d : d * cae(t - j.vuelve);
	}
	const q = Math.min(t, j.r);
	const d = 330 * frena((q - j.a) / 0.2, 2.6) + 60 * clamp((q - j.a - 0.2) / 0.5) + 8 * tiembla(q, 16, 5) * clamp((q - j.a) / 0.2);
	return t < j.r ? d : d * cae(t - j.r);
}

/** guante morado agarrado de la orilla */
function guante(x: X, px: number, l: 1 | -1, k: number) {
	x.save();
	x.translate(px, lerp(90, 0, k));
	x.scale(l * 1.05, 1.05);
	for (let i = 3; i >= 0; i--) {
		const cx = -45 + i * 30;
		const alto = [40, 47, 45, 37][i];
		x.save();
		x.translate(cx, -6);
		x.rotate((i - 1.5) * -0.05);
		const a = ruta([[-14.5, 4], [-15, alto * 0.55], [-12, alto], [0, alto + 6], [12, alto], [15, alto * 0.55], [14.5, 4], [11, -13], [0, -17], [-11, -13]]);
		x.fillStyle = 'rgba(8,4,30,.4)';
		x.save();
		x.translate(-3, 7);
		x.fill(a);
		x.restore();
		pieza(x, a, lineal(x, -15, 0, 15, 0, [0, '#a583e0'], [0.45, '#8159c2'], [1, '#54329a']), (c) => {
			c.fillStyle = 'rgba(36,16,92,.5)';
			c.fill(trazo([[-14, 14], [0, 18], [14, 14]], 3.4, 0.3, 0.3));
			c.fillStyle = 'rgba(236,222,255,.6)';
			c.fill(elipse(-5, -7, 5.4, 3.2, -0.3));
		});
		x.restore();
	}
	x.restore();
}

/** lo que hay debajo: el siguiente video. Es el de Memo, que se asoma a ver */
function siguiente(x: X, t: number, asoma: number) {
	x.save();
	x.beginPath();
	x.roundRect(0, 0, 1080, 760, 46);
	x.clip();
	x.fillStyle = lineal(x, 0, 0, 0, 480, [0, '#1d1a52'], [1, '#2f2a78']);
	x.fillRect(0, 0, 1080, 760);
	x.strokeStyle = 'rgba(8,6,34,.55)';
	x.lineWidth = 5;
	for (const px of [150, 420, 690, 960]) {
		x.beginPath();
		x.moveTo(px, 0);
		x.lineTo(px, 760);
		x.stroke();
	}
	x.fillStyle = radial(x, 770, 210, 520, [0, 'rgba(255,206,140,.62)'], [0.55, 'rgba(255,160,120,.2)'], [1, 'rgba(255,150,120,0)']);
	x.fillRect(0, 0, 1080, 760);
	x.font = `400 128px ${ALTA}`;
	x.textAlign = 'left';
	x.textBaseline = 'alphabetic';
	x.fillStyle = con('#0a0628', 0.7);
	x.fillText('¿FUE MEMO?', 66, 208);
	x.fillStyle = lineal(x, 0, 100, 0, 206, [0, '#fff1b8'], [0.5, '#ffd23f'], [1, '#e08a1a']);
	x.fillText('¿FUE MEMO?', 62, 202);
	x.restore();
	if (asoma < 0.01) return;
	// la cabeza se sale de su video; el cuerpo no
	x.save();
	x.beginPath();
	x.rect(0, -420, 1080, 1180);
	x.clip();
	x.translate(790, lerp(1980, 1500, asoma));
	x.scale(9.2, 9.2);
	const ve = 0.12 * Math.sin(t * 9);
	memo(x, {boca: 'dientes', ojos: 1.12, cejas: 2.4, mira: [-0.55 + ve, -1], cabeza: -0.07 + 0.02 * Math.sin(t * 11), encoge: 3, manoI: [-30, -100], manoD: [30, -100]});
	x.restore();
	const g = clamp(asoma * 1.4 - 0.3);
	guante(x, 560, -1, g);
	guante(x, 1006, 1, g);
}

let hojas: HTMLCanvasElement[] = [];
/** se pone al final, cuando el cuadro ya está completo */
export function desliza(x: X, t: number, T: Tiempos) {
	const en = (u: number) => sube(clamp(t + u * 0.0135, 0, T.d.duracion - 1e-4), T);
	const corre = Math.max(Math.abs(en(1) - en(0)), Math.abs(en(0.5) - en(0)));
	if (Math.max(en(0), en(0.5), en(1)) < 0.6) return;
	if (!hojas.length) hojas = [0, 1].map(() => Object.assign(document.createElement('canvas'), {width: 1080, height: 1920}));
	const [copia, capa] = hojas;
	copia.getContext('2d')!.drawImage(x.canvas, 0, 0);
	const c = capa.getContext('2d')!;
	const j = jalones(T);
	const asoma = t > j.a && t < j.r + 0.3 ? resorte(t - j.a - 0.1, 2, 9) * (1 - clamp((t - j.r) / 0.09)) : 0;
	// cuando va rápido se barre: varias posiciones seguidas, promediadas
	const n = corre > 3 ? Math.round(clamp(corre / 9, 3, 12)) : 1;
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	for (let i = 0; i < n; i++) {
		const d = en(n > 1 ? i / (n - 1) : 0.3);
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.fillStyle = '#000';
		c.fillRect(0, 0, 1080, 1920);
		c.save();
		c.beginPath();
		c.roundRect(0, -d - 60, 1080, 1980, 46 * clamp(d / 40));
		c.clip();
		c.drawImage(copia, 0, -d);
		c.restore();
		c.translate(0, 1920 - d + HUECO);
		siguiente(c, t, asoma);
		x.globalAlpha = 1 / (i + 1);
		x.drawImage(capa, 0, 0);
	}
	x.restore();
}
