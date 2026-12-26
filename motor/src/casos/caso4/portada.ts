import {memo} from '../../cine/memo';
import {pickles} from '../../cine/pickles';
import {copa} from '../../cine/pickles';
import {Camara, Capa, alumbra, destello, en, H, vineta, W} from '../../cine/luz';
import {halo, lerp, type X} from '../../cine/pincel';
import {renglon} from '../../cine/titulo';
import {MAQ} from '../../cine/letras';
import {circulo, muro, pon} from './lugares';

/* Portada del Caso 4: Memo grande, atrapado por la luz, y su sombra levantando la Copa. */

export function pintaPortada(x: X) {
	const cam = new Camara(540, 960, 1);
	const f = muro();
	const A = new Capa();
	const S = new Capa();
	pon(x, cam, f);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#8f9ad0';
	x.fillRect(0, 0, W, H);
	x.restore();
	circulo(x, cam, f, {x: 600, y: 1080, rx: 760, ry: 900}, 1, '#fff2d6');
	halo(x, 720, 980, 900, 900, '#ffe0a4', 0.5, 0.3);
	// la sombra enorme, con la copa en alto
	const [sx, sy, ss] = [790, 2456, 9.4];
	S.abre(cam, null, (c) =>
		en(c, sx, sy, ss, (p) => {
			memo(p, {boca: 'cerrada', cabeza: 0.05, manoI: [-11, -154], manoD: [11, -154], formaI: 'agarra', formaD: 'agarra', giroI: -0.2, giroD: 0.2, encoge: 2});
			p.save();
			p.translate(0, -150);
			p.scale(1.16, 1.16);
			copa(p);
			p.restore();
		}));
	S.sombra(x, 0, 0, '#3a1c38', 0.88, 4);
	// Memo, con cara de «yo no fui»
	A.abre(cam, null, (c) =>
		en(c, 330, 2672, 11.6, (p) =>
			memo(p, {boca: 'dientes', animo: -0.1, ojos: 1.08, cejas: 2, mira: [0.75, -0.35], encoge: 3.4, manoI: [-27, -118], manoD: [27, -118], brazosAtras: true, cabeza: -0.05, kCabeza: 1.06}),
		));
	A.luz('multiply', 1, alumbra('#b2b4d4', [{x: 330, y: 1100, r: 1000, color: '#fffdf4', lleno: 0.65}]));
	A.orilla(-6, -3, '#fff6d6', 0.95, 1.4);
	A.orilla(6, -2, '#ffd9a0', 0.6, 1.2);
	A.pega(x);
	// Pickles, que ya lo olió todo
	A.abre(cam, null, (c) => en(c, 850, 1880, 5.4, (p) => pickles(p, {cola: 0.6, cabeza: -0.08, mira: [-0.8, -0.3], orejas: 1, lengua: 1})));
	A.luz('multiply', 1, alumbra('#b2b4d4', [{x: 860, y: 1600, r: 600, color: '#fffdf4', lleno: 0.6}]));
	A.orilla(-5, -3, '#fff6d6', 0.95, 1.3);
	A.sombra(x, 26, 10, '#2a1230', 0.5, 16);
	A.pega(x);
	vineta(x, 0.55, 540, 1000);
	halo(x, 540, 330, 760, 330, '#160a20', 0.5, 0.45);
	renglon(x, 540, {texto: '¿QUIÉN SE ROBÓ', y: 236, tam: 150, dorado: false, aire: 3, ancho: 740});
	renglon(x, 540, {texto: 'LA COPA', y: 424, tam: 240, dorado: true, aire: 6, ancho: 690});
	renglon(x, 540, {texto: 'DEL MUND⚽?', y: 612, tam: 240, dorado: true, aire: 6, ancho: 940});
	destello(x, 836, 470, 130, 0.9, '#fffbe0', 0.2);
	// letrero de la serie
	x.save();
	x.translate(540, 60);
	x.fillStyle = 'rgba(20,10,24,.72)';
	x.fillRect(-250, -30, 500, 62);
	x.fillStyle = '#ffe9ad';
	x.font = `400 38px ${MAQ}`;
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.letterSpacing = '4px';
	x.fillText('¿FUE MEMO? · CASO 4', 2, 4);
	x.restore();
	void lerp;
}
