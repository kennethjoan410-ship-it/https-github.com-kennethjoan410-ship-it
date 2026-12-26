import {enMano, golpe, mueve, parpado, paso, resorte, sacude, tiembla} from '../../cine/actua';
import {dueno} from '../../cine/gente';
import {globo, grande, ruidoEscrito, tecleado} from '../../cine/letras';
import {Camara, destello, en, H, piso, vineta, W} from '../../cine/luz';
import {memo} from '../../cine/memo';
import {copa, paquete, paseo, pickles} from '../../cine/pickles';
import {apoya, azar, clamp, con, elipse, halo, lerp, lineal, mezcla, pieza, poli, radial, ruta, sombreado, suave, trazo, type X} from '../../cine/pincel';
import {calendario, comida, laton, medalla, texto} from './cosas';
import {type Kit, type Luces} from './kit';
import {brillitos, escenario, paredFicha, parque, pon, reflector} from './lugares';
import {LLUVIA} from './momentos';

/** atardecer: luz rosada parejita con orilla dorada */
const TARDE: Luces = {noche: '#c3a9cf', borde: [[-5, -3, '#ffd9a4', 0.9, 1.2], [4, -1, '#b9b4ff', 0.4, 1]]};

// ================================================================== 10 · siete días después, Pickles
const DIAS: [string, string][] = [['20', 'DOMINGO'], ['21', 'LUNES'], ['22', 'MARTES'], ['23', 'MIÉRCOLES'], ['24', 'JUEVES'], ['25', 'VIERNES'], ['26', 'SÁBADO'], ['27', 'DOMINGO']];
/** para dónde sale volando cada hoja del calendario */
const VUELAN = [-0.5, -2.5, 0.42, -1.2, 2.75, -1.95, -0.15];
export function toma10(x: X, t: number, k: Kit) {
	const {E} = k;
	const sale = E.perrito - 0.4;
	const llega = E.huele - 0.02;
	const cerca = paso(t, E.paquete - 0.16, E.paquete + 0.14);
	const [mx, my, mg] = enMano(t, 0.6);
	const [sx, sy] = sacude(t, [[E.paquete, 9]]);
	const cam = new Camara(lerp(mueve(t, [[sale, 500], [llega, 555]]), 628, cerca) + mx + sx, lerp(960, 1085, cerca) + my + sy, lerp(1.06, 1.42, cerca), mg);
	pon(x, cam, parque(), 1, 1, t < sale ? 7 : 0);
	x.save();
	cam.pon(x);
	brillitos(x, t);
	x.restore();
	// Pickles viene de paseo
	const u = clamp((t - sale) / (llega - sale));
	const px = mueve(t, [[sale - 0.08, -360], [E.perrito + 0.16, -60], [llega, 226]]);
	const huele = paso(t, llega - 0.08, llega + 0.14) * (1 - 0.35 * paso(t, E.paquete - 0.02, E.paquete + 0.08));
	const snif = huele * 0.1 * Math.sin(t * 34) * (t < E.paquete ? 1 : 0);
	const halla = paso(t, E.paquete - 0.02, E.paquete + 0.06);
	const snifa = paso(t, E.huele, E.huele + 0.1) * (1 - halla);
	if (t > sale - 0.05) {
		// el paquete espera junto al seto
		const P: [number, number, number] = [846, 1452, 8.8];
		piso(x, ...cam.ve(P[0], P[1]), 190 * cam.z, 20 * cam.z, 0.7);
		k.actor(k.B, cam, [P[0] - 280, P[1] - 700, 560, 740], (c) => en(c, ...P, (p) => paquete(p, resorte(t - E.paquete + 0.02, 2.4, 6)), 0.05 * tiembla(t, 12, 3) * (golpe(t, E.paquete, 0.3) + 0.5 * snifa)), {...TARDE, focos: [{x: P[0], y: P[1] - 200, r: 420, color: '#fff6da', lleno: 0.4 + 0.3 * halla}]});
		halo(x, ...cam.ve(P[0], P[1] - 250), 420 * cam.z, 380 * cam.z, '#ffc85a', 0.12 + 0.75 * halla, 0.4);
		k.B.pega(x);
		piso(x, ...cam.ve(px + 40, 1460), 330 * cam.z, 22 * cam.z, 0.7);
		k.actor(k.A, cam, [px - 760, 300, 1460, 1210], (c) =>
			en(c, px, 1460, 9.2, (p) =>
				paseo(p, {
					paso: ((px + 360) / 586) * 2.3,
					largo: 1 - paso(t, llega - 0.12, llega),
					huele: clamp(huele + snif, 0, 1),
					cola: Math.sin(t * lerp(13, 26, halla)) * lerp(0.7, 1, halla),
					ojos: Math.min(1, parpado(t, 31)) * (1 + 0.15 * halla),
					mira: [lerp(0.5, 0, halla), lerp(0.4 * huele, 0, halla)],
					lengua: u < 1 ? 0.9 : 0.9 * halla,
					orejas: lerp(0.5, 1, halla),
					correa: [-76, -118],
				}),
			), {...TARDE, focos: [{x: px + 420, y: 1250, r: 700, color: '#fff0dc', lleno: 0.5}]});
		k.A.pega(x);
		for (const [dx, dy, r, f] of [[-24, -300, 92, 0], [70, -250, 60, 1.6], [10, -350, 70, 2.9]]) destello(x, ...cam.ve(P[0] + dx, P[1] + dy), r * cam.z, (0.35 + 0.65 * Math.abs(Math.sin(t * 5 + f))) * halla);
		ruidoEscrito(x, t, llega + 0.1, E.paquete - llega - 0.12, 'SNIF, SNIF', 690, 1010, {tam: 118, color: '#fff3d0', giro: -0.08});
	}
	// el calendario pierde una hoja por día
	const seVa = paso(t, sale - 0.1, sale + 0.16);
	if (seVa < 1) {
		const a0 = E.c10 + 0.05;
		const cada = 0.155;
		const cuantas = Math.min(7, Math.floor((t - a0) / cada) + 1);
		const cy = 800 - 1500 * seVa ** 2;
		const pulso = 0.03 * golpe(t, a0 + (Math.max(1, cuantas) - 1) * cada, 0.06);
		const hoja = (i: number) => (c: X) => calendario(c, DIAS[i][0], DIAS[i][1]);
		const toca = Math.max(0, t < a0 ? 0 : cuantas);
		en(x, 540, cy, 10.3 * (1 + pulso), (c) => {
			c.save();
			c.translate(1.4, 1.8);
			calendario(c, '', '');
			c.restore();
			hoja(toca)(c);
			// argollas
			for (const l of [-16, 0, 16]) {
				c.fillStyle = laton(c, l - 2, l + 2);
				c.fillRect(l - 1.6, -39, 3.2, 10);
			}
		}, 0.012 * Math.sin(t * 9));
		for (let i = 0; i < 7; i++) {
			const w = t - (a0 + i * cada);
			if (w < 0 || w > 0.44) continue;
			const a = VUELAN[i];
			const v = 2500 * w ** 1.2;
			en(x, 540 + Math.cos(a) * v, 800 + Math.sin(a) * v + 700 * w * w, 10.3 * (1 - 0.78 * suave(w / 0.4)), hoja(i), Math.cos(a) * (0.1 + 4.2 * w));
		}
	}
	vineta(x, 0.7);
}

// ================================================================== 11 · ¡encontré la Copa del Mundo!
/** rayos dorados que giran detrás */
function rayos(x: X, cx: number, cy: number, t: number, fuerza: number, color = '#ffe08a') {
	x.save();
	x.globalCompositeOperation = 'screen';
	x.translate(cx, cy);
	x.rotate(t * 0.35);
	for (let i = 0; i < 16; i++) {
		x.rotate(Math.PI / 8);
		x.fillStyle = radial(x, 0, 0, 1500, [0, con(color, 0.75 * fuerza)], [0.45, con(color, 0.3 * fuerza)], [1, con(color, 0)]);
		x.fill(poli([[0, 0], [1500, -120], [1500, 120]]));
	}
	x.restore();
}
export function toma11(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c11;
	const sube = resorte(t - (E.copa2 - 0.24), 2, 6.5);
	const [sx, sy] = sacude(t, [[E.copa2, 14]]);
	const cam = new Camara(540 + sx, 960 + sy, 1.12 - 0.035 * u, 0.012 * Math.sin(u * 1.4));
	pon(x, cam, parque(), 0.7, 1, 5);
	x.fillStyle = 'rgba(255,176,90,.18)';
	x.fillRect(0, 0, W, H);
	const [cx, cy] = cam.ve(500, 430);
	rayos(x, cx, cy, t, 0.35 + 0.55 * clamp(sube));
	halo(x, cx, cy, 760, 760, '#ffd873', 0.75 * clamp(sube), 0.3);
	const a = k.boca.D(t);
	const y = lerp(-66, -163, sube) - 1.4 * a;
	const luz: Luces = {noche: '#dcb9b4', focos: [{x: 500, y: 520, r: 1100, color: '#fffbe6', lleno: 0.5}], borde: [[-5, -4, '#fff0b0', 0.95, 1.3], [5, -4, '#fff0b0', 0.8, 1.3]]};
	k.actor(k.A, cam, [40, 120, 920, 1900], (c) =>
		en(c, 500, 2150 - 16 * Math.abs(Math.sin(t * 8)) * clamp(sube), 9, (p) => {
			const laCopa = () => {
				p.save();
				p.translate(0, y - 1);
				p.rotate(0.05 * Math.sin(t * 6));
				p.scale(1.42, 1.42);
				copa(p);
				p.restore();
			};
			if (sube > 0.5) laCopa();
			dueno(p, {
				ojos: 1.15,
				ceja: [1.4 + a, 0],
				animo: 1,
				abre: Math.max(0.2, a),
				mira: [0.05, lerp(-0.2, -0.75, golpe(t, E.copa2, 0.5))],
				manoI: [-13, y],
				manoD: [13, y],
				formaI: 'agarra',
				formaD: 'agarra',
				giroI: 0.25,
				giroD: -0.25,
				brazosAtras: true,
				encoge: 2.4,
				cabeza: 0.05 * Math.sin(t * 7),
			});
			if (sube <= 0.5) laCopa();
		}), luz);
	k.A.sombra(x, 24, 24, '#5a2a50', 0.35, 22);
	k.A.pega(x);
	// Pickles salta de gusto
	const s = Math.abs(Math.sin(t * 7.4));
	piso(x, ...cam.ve(842, 1716), 170, 20, 0.6 - 0.25 * s);
	k.actor(k.B, cam, [600, 1000, 480, 780], (c) => en(c, 842, 1716 - 74 * s, 6.7, (p) => pickles(p, {cola: Math.sin(t * 28), cabeza: 0.1 * Math.sin(t * 7.4), mira: [-0.4, -0.7], orejas: 0.6 + 0.4 * s, lengua: 1})), luz);
	k.B.pega(x);
	// chispas de fiesta
	for (let i = 0; i < 34; i++) {
		const r = azar(i * 17 + 5);
		const w = (t * (0.5 + r() * 0.5) + r() * 3) % 1.6;
		const px = 40 + r() * 1000 + 40 * Math.sin(w * 4 + i);
		const py = -40 + w * 1250;
		x.save();
		x.translate(px, py);
		x.rotate(w * 6 + i);
		x.scale(1, Math.cos(w * 9 + i));
		x.fillStyle = con(['#ffe08a', '#fff6d8', '#f2ab2e', '#ff9a7a'][i % 4], clamp(sube) * clamp((1.6 - w) / 0.4));
		x.fillRect(-9, -6, 18, 12);
		x.restore();
	}
	destello(x, ...cam.ve(446, 330), 190, 0.4 + 0.6 * Math.abs(Math.sin(t * 4)), '#fffbe0', 0.2);
	destello(x, ...cam.ve(590, 470), 120, 0.3 + 0.6 * Math.abs(Math.sin(t * 4 + 1.6)), '#fffbe0', 0.1);
	vineta(x, 0.55);
}

// ================================================================== 12 · la foto del sospechoso
/** pizarra negra de comisaría */
function pizarra(x: X, w: number, h: number, renglones: [string, number, number, string?][]) {
	const p = ruta([[-w / 2, -h / 2, 0.9], [w / 2, -h / 2, 0.9], [w / 2, h / 2, 0.9], [-w / 2, h / 2, 0.9]]);
	apoya(x, p, 0.55, 14, 0, 6);
	pieza(x, p, '#2a2a34', (c) => {
		c.fillStyle = 'rgba(255,255,255,.07)';
		c.fill(poli([[-w / 2, h / 2], [-w / 2, 0], [0, -h / 2], [w * 0.3, -h / 2]]));
	});
	x.lineWidth = 1;
	x.strokeStyle = '#c9ccd6';
	x.stroke(ruta([[-w / 2 + 1.4, -h / 2 + 1.4, 0.9], [w / 2 - 1.4, -h / 2 + 1.4, 0.9], [w / 2 - 1.4, h / 2 - 1.4, 0.9], [-w / 2 + 1.4, h / 2 - 1.4, 0.9]]));
	for (const [t, y, tam, color] of renglones) texto(x, t, 0, y, tam, color ?? '#f7f3e6', undefined, w - 5);
}
const FICHA: Luces = {noche: '#cfd2dc', focos: [{x: 420, y: 760, r: 1000, color: '#fffdf4', lleno: 0.55}], borde: [[-5, -3, '#ffffff', 0.7, 1.2], [4, -1, '#bcd8f0', 0.4, 1]]};
/** dedos que agarran la orilla de la pizarra */
const dedos = (x: X, l: 1 | -1, w: number, y: number, piel: string) => {
	for (let i = 0; i < 4; i++) {
		const d = ruta([[l * (w / 2 + 1.6), y + i * 3 - 1.4], [l * (w / 2 - 3.4), y + i * 3 - 1.7], [l * (w / 2 - 4.6), y + i * 3], [l * (w / 2 - 3.4), y + i * 3 + 1.4], [l * (w / 2 + 1.6), y + i * 3 + 1.4]]);
		pieza(x, d, piel, (c) => sombreado(c, d, -0.4, -0.9, 'rgba(150,62,74,.42)'));
	}
};
export function toma12(x: X, t: number, k: Kit) {
	const {E} = k;
	const flash = E.duenoP;
	const u = t - E.c12;
	const cam = new Camara(540, 960, 1.05 + 0.02 * u + 0.05 * golpe(t, flash, 0.12));
	pon(x, cam, paredFicha());
	halo(x, 420, 700, 900, 1000, '#fffdf2', 0.45, 0.4);
	const susto = paso(t, flash - 0.04, flash + 0.05);
	const entra = resorte(u + 0.12, 1.8, 7);
	k.actor(k.A, cam, [-80, 520, 1000, 1500], (c) =>
		en(c, lerp(150, 408, entra), 2180, 9.9, (p) => {
			dueno(p, {
				ojos: lerp(Math.min(1, parpado(t, 41, 1.3)), 1.25, susto),
				ceja: [lerp(0.4, 2, susto), lerp(0, -0.8, susto)],
				animo: lerp(0.9, -0.5, susto),
				abre: lerp(0, 0.42, susto),
				mira: [lerp(mueve(t, [[E.c12 + 0.4, 0], [E.c12 + 0.6, 0.8], [E.c12 + 1.05, 0.8], [E.c12 + 1.2, 0]]), 0, susto), lerp(0.05, 0, susto)],
				manoI: [-29, -93],
				manoD: [29, -93],
				formaI: 'agarra',
				formaD: 'agarra',
				encoge: 0.6 + 2.6 * susto,
				cabeza: 0.04 * Math.sin(t * 3) * (1 - susto),
				gorra: [3 * golpe(t, flash, 0.18), 0],
			});
			p.save();
			p.translate(0, -91);
			p.rotate(-0.03);
			pizarra(p, 56, 29, [['SOSPECHOSO', -5.6, 13.4], ['N.º 1', 6.6, 13, '#ffd45e']]);
			dedos(p, -1, 56, -6, '#f0b48a');
			dedos(p, 1, 56, -6, '#f0b48a');
			p.restore();
		}), FICHA);
	k.A.sombra(x, 46, 10, '#3a5068', 0.45, 10);
	k.A.pega(x);
	// Pickles también tiene su letrero
	const pe = resorte(u - 0.3, 2.2, 7);
	k.actor(k.B, cam, [640, 1000, 460, 900], (c) =>
		en(c, 858, lerp(2300, 1738, pe), 7.1, (p) => {
			pickles(p, {cola: Math.sin(t * 10) * 0.5, cabeza: lerp(0.02, 0.24, paso(t, E.duenoP - 0.35, E.duenoP - 0.15)), mira: [lerp(-0.5, 0, susto), 0], orejas: 1, ojos: Math.min(1, parpado(t, 43))});
			p.save();
			p.translate(1, -21);
			p.rotate(0.05);
			p.strokeStyle = '#8a5b34';
			p.lineWidth = 0.9;
			p.beginPath();
			p.moveTo(-11, -7);
			p.lineTo(-7, -18);
			p.moveTo(11, -7);
			p.lineTo(8, -18);
			p.stroke();
			pizarra(p, 28, 15, [['¿GUAU?', 0.6, 13]]);
			p.restore();
		}), FICHA);
	k.B.sombra(x, 34, 8, '#3a5068', 0.45, 10);
	k.B.pega(x);
	vineta(x, 0.55);
	// el flash y, por un instante, la foto en blanco y negro
	if (t > flash + 0.03 && t < flash + 0.62) {
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.filter = 'grayscale(1) contrast(1.14)';
		x.drawImage(x.canvas, 0, 0);
		x.filter = 'none';
		x.lineWidth = 60;
		x.strokeStyle = '#f7f2e4';
		x.strokeRect(30, 30, W - 60, H - 60);
		x.restore();
	}
	if (t >= flash) {
		x.fillStyle = `rgba(255,255,255,${0.86 * golpe(t, flash, 0.1)})`;
		x.fillRect(0, 0, W, H);
	}
}

// ================================================================== 13 · ¿¡Yo!?
export function toma13(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c13;
	const a = k.boca.D(t);
	const abre = paso(t, E.siYo - 0.1, E.siYo + 0.12);
	const [sx, sy, sg] = sacude(t, [[E.c13 + 0.05, 15], [E.siYo, 7]]);
	const cam = new Camara(540 + sx, 960 + sy, 1.04 + 0.05 * resorte(u, 1.6, 7) + 0.015 * u, sg);
	pon(x, cam, paredFicha(), 0.6, 1, 3);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#8a93b8';
	x.fillRect(0, 0, W, H);
	x.restore();
	// lámpara de interrogatorio que se mece
	const g = 0.1 * Math.sin(t * 2.6);
	const lx = 540 + Math.sin(g) * 300;
	x.save();
	cam.pon(x);
	x.globalCompositeOperation = 'screen';
	x.fillStyle = lineal(x, 0, 170, 0, 1750, [0, 'rgba(255,244,204,.85)'], [0.5, 'rgba(255,236,180,.4)'], [1, 'rgba(255,230,170,.08)']);
	x.fill(poli([[lx - 128, 178], [lx + 128, 178], [lx + 760 + g * 900, 1900], [lx - 760 + g * 900, 1900]]));
	x.restore();
	k.actor(k.A, cam, [-160, 380, 1400, 1700], (c) =>
		en(c, 528, 2690, 13.6, (p) => {
			// la pizarra se le cae del susto
			const y = 160 * u * u;
			dueno(p, {
				ojos: 1.24,
				ceja: [1.6 + 0.8 * a, lerp(-0.9, -0.3, abre)],
				animo: lerp(-0.35, 0.05, abre),
				abre: a,
				mira: [0, 0],
				manoI: [lerp(-15, -28, abre) - 1.5 * a * abre, lerp(-101, -117, abre) - 3 * a * abre],
				manoD: [lerp(15, 28, abre) + 1.5 * a * abre, lerp(-101, -117, abre) - 3 * a * abre],
				formaI: abre > 0.5 ? 'abierta' : 'senala',
				formaD: abre > 0.5 ? 'abierta' : 'senala',
				giroI: lerp(0.35, -0.3, abre),
				giroD: lerp(-0.35, 0.3, abre),
				encoge: 2.2 + 0.8 * a,
				cabeza: 0.05 * Math.sin(t * 6) + 0.03 * tiembla(t, 6, 3),
				gorra: [1.5 * a, 0],
				suda: 0.7,
			});
			if (y < 90) {
				p.save();
				p.translate(8, -78 + y);
				p.rotate(0.1 + u * 1.2);
				pizarra(p, 56, 29, [['SOSPECHOSO', -5.6, 13.4], ['N.º 1', 6.6, 13, '#ffd45e']]);
				p.restore();
			}
		}), {noche: '#b9b6cc', focos: [{x: 540, y: 700, r: 1050, color: '#fffbea', lleno: 0.5}], borde: [[-3, -6, '#fff6d4', 0.95, 1.3], [4, -4, '#fff6d4', 0.6, 1.3]]});
	k.A.sombra(x, 40, 30, '#2a3050', 0.45, 26);
	k.A.pega(x);
	x.save();
	cam.pon(x);
	x.translate(540, -260);
	x.rotate(-g);
	x.fillStyle = '#20222e';
	x.fillRect(-5, 0, 10, 330);
	x.fillStyle = lineal(x, -140, 0, 140, 0, [0, '#5fa08a'], [0.35, '#2f6f62'], [1, '#143a3a']);
	x.fill(ruta([[-34, 316, 0.8], [34, 316, 0.8], [146, 440, 0.8], [-146, 440, 0.8]]));
	x.fillStyle = '#fff8dc';
	x.fill(elipse(0, 440, 142, 24));
	x.restore();
	halo(x, ...cam.ve(lx, 190), 420, 260, '#fff2c0', 0.8, 0.3);
	vineta(x, 0.7);
	grande(x, t, E.c13 + 0.05, E.siYo - 0.06, '¿¡YO!?', 540, 1590, {tam: 250, ancho: 480, tiembla: 12 * golpe(t, E.c13 + 0.05, 0.2)});
}

// ================================================================== 14 · medalla y comida gratis
/** orejas y nariz de perro, de disfraz */
const disfraz = (x: X) => {
	for (const l of [-1, 1]) {
		const o = ruta([[l * 9, -44, 0.6], [l * 17, -50], [l * 25, -42], [l * 27.4, -27], [l * 22, -19], [l * 17.4, -28], [l * 14.4, -38, 0.6]]);
		apoya(x, o, 0.5, 14, 0, 6);
		pieza(x, o, '#8a5a3a', (c) => {
			sombreado(c, o, -1.6, -2, 'rgba(60,20,50,.5)');
			c.fillStyle = 'rgba(240,170,150,.55)';
			c.fill(ruta([[l * 18, -44], [l * 22.4, -38], [l * 23.4, -28], [l * 20.6, -25], [l * 18.4, -34]]));
		});
	}
	x.fillStyle = '#c9ccd6';
	x.fill(trazo([[-15, -41], [-8, -47.6], [0, -49.4], [8, -47.6], [15, -41]], 1.5, 0.9, 0.9));
	x.fillStyle = '#1d1826';
	x.fill(elipse(0.6, -13.6, 4.6, 3.5));
	x.fillStyle = 'rgba(255,255,255,.75)';
	x.fill(elipse(-0.8, -15, 1.3, 0.8));
};
/** plato de perro con el nombre de quien ya sabemos */
const plato = (x: X) => {
	const p = ruta([[-15, -9, 0.7], [15, -9, 0.7], [18.6, 2, 0.7], [-18.6, 2, 0.7]]);
	pieza(x, p, lineal(x, -17, 0, 17, 0, [0, '#ff7a6a'], [0.4, '#d8324a'], [1, '#7c1436']));
	x.fillStyle = '#5a0f2a';
	x.fill(elipse(0, -9, 15, 2.8));
	texto(x, 'MEMO', 0, -2.6, 8.6, '#fff4e0');
};
export function toma14(x: X, t: number, k: Kit) {
	const {E} = k;
	const [sx, sy, sg] = sacude(t, [[E.medalla + 0.02, 10], [E.gratis - 0.05, 8], [E.anio2 - 0.28, 10]]);
	const cam = new Camara(540 + sx * 0.2, 960 + sy, mueve(t, [[E.c14, 1.24], [E.medalla + 0.3, 1.2], [E.comida, 1.05], [E.c15, 1.04]]), sg);
	pon(x, cam, escenario(), 0.8);
	x.save();
	cam.pon(x);
	reflector(x, 160, -40, 540, 1230, 330, 0.75);
	reflector(x, 920, -40, 540, 1230, 330, 0.75);
	// tarima
	const T0 = 1212;
	const ta = ruta([[300, T0, 1], [780, T0, 1], [780, 1700, 1], [300, 1700, 1]]);
	x.fillStyle = lineal(x, 300, 0, 780, 0, [0, '#7a1c3a'], [0.35, '#d23a52'], [0.6, '#b32a46'], [1, '#56102c']);
	x.fill(ta);
	x.fillStyle = laton(x, 300, 780);
	x.fillRect(292, T0 + 6, 496, 22);
	x.fillStyle = '#e8566a';
	x.fill(elipse(540, T0, 248, 34));
	x.fillStyle = 'rgba(255,240,210,.5)';
	x.fill(elipse(540, T0, 214, 26));
	texto(x, 'HÉROE', 540, T0 + 106, 130, '#ffe08a');
	x.restore();
	// Pickles en la tarima, con su medalla
	const cae = resorte(t - (E.medalla - 0.16), 2, 7);
	const orgullo = golpe(t, E.medalla + 0.02, 0.5);
	const asusta = paso(t, E.gratis - 0.1, E.gratis);
	k.actor(k.A, cam, [260, 480, 600, 800], (c) =>
		en(c, 540, T0 + 8, 7.7, (p) => {
			pickles(p, {cola: Math.sin(t * 22), cabeza: 0.05 * Math.sin(t * 4) - 0.05 * orgullo, mira: [0.1 * Math.sin(t * 3), lerp(0, -0.8, asusta * (1 - paso(t, E.anio2 - 0.2, E.anio2)))], orejas: 1, ojos: Math.min(1, parpado(t, 51)) * (1 - 0.6 * orgullo), lengua: 1});
			if (t > E.medalla - 0.3) {
				p.save();
				p.translate(3.6, lerp(-150, -43, clamp(cae, 0, 1.2)));
				p.scale(1.3, 1.3);
				p.rotate(0.24 * Math.sin((t - E.medalla) * 12) * Math.exp(-3 * Math.max(0, t - E.medalla)));
				medalla(p, 1);
				p.restore();
			}
		}), {noche: '#c9a2ac', focos: [{x: 540, y: 800, r: 760, color: '#fffaea', lleno: 0.6}], borde: [[-5, -4, '#fff2c4', 0.95, 1.2], [5, -4, '#fff2c4', 0.8, 1.2]]});
	k.A.sombra(x, 0, 14, '#3a0a24', 0.4, 18);
	k.A.pega(x);
	destello(x, ...cam.ve(588, T0 - 170), 190, golpe(t, E.medalla + 0.04, 0.35), '#fffbe0', 0.3);
	// Memo, disfrazado, haciendo cola con su plato
	const m = resorte(t - (E.anio2 - 0.42), 1.8, 6.5);
	const come = paso(t, E.anio2 + 0.1, E.anio2 + 0.24);
	if (m > 0) {
		k.actor(k.B, cam, [560, 620, 640, 1260], (c) =>
			en(c, lerp(1420, 872, m), 1880, 7.3, (p) => {
				memo(p, {
					boca: 'sonrisa',
					animo: 1,
					ojos: parpado(t, 53, 1.2),
					cejas: 1.6,
					mira: [lerp(-0.9, 0, come), lerp(0.2, 0, come)],
					manoI: [-15, -92],
					manoD: [15, -92],
					formaI: 'agarra',
					formaD: 'agarra',
					giroI: 0.5,
					giroD: -0.5,
					encoge: 1.4,
					cabeza: -0.08 + 0.05 * Math.sin(t * 5),
					tronco: -0.03,
					enCabeza: disfraz,
				});
				p.save();
				p.translate(0, -97 - 1.5 * Math.abs(Math.sin(t * 9)));
				plato(p);
				p.restore();
			}), {noche: '#c9a2ac', focos: [{x: 760, y: 1000, r: 760, color: '#fff6e2', lleno: 0.5}], borde: [[-5, -3, '#fff2c4', 0.9, 1.2], [4, -2, '#ffb0a0', 0.4, 1]]});
		k.B.sombra(x, 24, 12, '#3a0a24', 0.4, 18);
		k.B.pega(x);
	}
	// llueve comida
	k.actor(k.C, cam, null, (c) => {
		for (const o of LLUVIA) {
			const w = t - (E.gratis - 0.88 + o.t * 1.25);
			if (w < 0) continue;
			const h = o.y + 300;
			const g = 7600;
			const tc = Math.sqrt((2 * h) / g);
			let y = o.y;
			let gi = o.g;
			if (w < tc) {
				y = -300 + (g * w * w) / 2;
				gi += (w - tc) * 7 * (o.i % 2 ? 1 : -1);
			} else {
				const v = w - tc;
				if (v < 0.16) y -= 46 * Math.sin((v / 0.16) * Math.PI);
			}
			en(c, o.x, y, o.s, (p) => {
				p.save();
				p.shadowColor = 'rgba(40,6,24,.5)';
				p.shadowBlur = 12;
				p.shadowOffsetY = 8;
				p.fillStyle = 'rgba(40,6,24,.35)';
				p.fill(elipse(0, 2, 9, 7));
				p.restore();
				comida(p, o.i);
			}, gi);
		}
	// en el aire van en lo oscuro, y se iluminan al caer: así no parpadean
	}, {noche: '#86708c', focos: [{x: 540, y: 1760, r: 720, color: '#fff6e2', lleno: 0.55}], borde: [[-2, -3, '#fff2c4', 0.5, 1]]}, 1);
	k.C.pega(x);
	// papelitos dorados
	for (let i = 0; i < 40; i++) {
		const r = azar(i * 23 + 9);
		const w = t - E.medalla - r() * 0.3;
		if (w < 0 || w > 2.4) continue;
		const px = 540 + (r() - 0.5) * 1500 * (1 - Math.exp(-2.2 * w));
		const py = 480 - 700 * r() * (1 - Math.exp(-3 * w)) + 420 * w * w;
		x.save();
		x.translate(px, py);
		x.rotate(w * 7 + i);
		x.scale(1, Math.cos(w * 10 + i));
		x.fillStyle = ['#ffe08a', '#fff6d8', '#f2ab2e', '#8fc0ff'][i % 4];
		x.fillRect(-9, -6, 18, 12);
		x.restore();
	}
	vineta(x, 0.6);
	grande(x, t, E.anio2 - 0.32, E.c15, '1 AÑO', 540, 250, {tam: 250, ancho: 560, oro: true, tiembla: 11 * golpe(t, E.anio2 - 0.3, 0.2)});
	grande(x, t, E.anio2 - 0.16, E.c15, 'DE COMIDA GRATIS', 540, 410, {tam: 120, ancho: 660});
	globo(x, t, E.anio2 + 0.08, E.c15 + 1, 800, 640, [840, 806], '¿GUAU?', 92);
}
void suave;
void mezcla;
void tecleado;
