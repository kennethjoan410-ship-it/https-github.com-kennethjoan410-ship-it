import {bicho} from '../../cine/bicho';
import {MAQ} from '../../cine/letras';
import {H, W} from '../../cine/luz';
import {grano, lineal, type Hoja, type X} from '../../cine/pincel';
import {renglon} from '../../cine/titulo';
import {interrogatorio} from './escena';

/* Imagen del hackeo: Doña Tinta, ofendidísima, saca la prueba de los pagos. El virus se asoma del cajón. */

let pelicula: Hoja | null = null;
/** grano de película: va al final, encima de todo */
export function granito(x: X, dx = 0, dy = 0) {
	pelicula ??= grano(320, 9, 0.6);
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalCompositeOperation = 'overlay';
	x.globalAlpha = 0.08;
	for (let j = -dy; j < H; j += 320) for (let i = -dx; i < W; i += 320) x.drawImage(pelicula.c, i, j);
	x.restore();
}
/** letrero chiquito de la serie, arriba */
export function letrero(x: X, texto: string, y = 62, tam = 36) {
	x.save();
	x.setTransform(1, 0, 0, 1, 540, y);
	x.font = `400 ${tam}px ${MAQ}`;
	x.letterSpacing = '3px';
	const w = x.measureText(texto).width + tam * 1.55;
	x.fillStyle = 'rgba(12,8,30,.78)';
	x.fillRect(-w / 2, -tam * 0.86, w, tam * 1.78);
	x.fillStyle = '#ffe9ad';
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.fillText(texto, 2, tam * 0.11);
	x.restore();
}
export const sombraDeTitulo = (x: X, k = 1) => {
	x.save();
	x.setTransform(1, 0, 0, 1, 0, 0);
	x.globalAlpha = k;
	x.fillStyle = lineal(x, 0, 0, 0, 640, [0, 'rgba(12,8,40,.86)'], [0.62, 'rgba(12,8,40,.5)'], [1, 'rgba(12,8,40,0)']);
	x.fillRect(0, 0, W, 640);
	x.restore();
};

export function pintaCartel(x: X, t = 0) {
	interrogatorio(x, t, {
		tinta: {
			abre: 0.92, ojos: 1.12, ceja: [3, 0.75], mira: [-0.45, 0.05], cabeza: -0.035, papel: 21.5, dice: ['35 ÓRDENES DE PAGO', '*$951,000,000'],
			pantalla: '¡ME HACKEARON!', mece: 0.5, cajon: 18,
			enCajon: (b) => {
				b.translate(3, 3.4);
				b.scale(0.98, 0.98);
				bicho(b, {mira: [-0.75, -0.3], mece: 0.4, agarra: -4.2});
			},
		},
	});
	sombraDeTitulo(x);
	renglon(x, 540, {texto: '¡YO NO FALLÉ!', y: 226, tam: 132, dorado: false, aire: 4, ancho: 620});
	renglon(x, 540, {texto: '¡ME HACKEARON!', y: 452, tam: 272, dorado: true, aire: 4, ancho: 990});
	letrero(x, '¿FUE MEMO? · EL HACKEO DEL BANCO');
	granito(x);
}
