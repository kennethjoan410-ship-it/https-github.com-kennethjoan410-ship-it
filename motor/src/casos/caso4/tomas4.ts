import {enMano, golpe, mueve, parpado, paso, resorte, sacude, tiembla} from '../../cine/actua';
import {CAM, lluvia} from '../../cine/calle';
import {vigilante} from '../../cine/gente';
import {globo, grande, MAQ, nota, ruidoEscrito, tecleado} from '../../cine/letras';
import {Camara, destello, en, H, piso, vineta, W} from '../../cine/luz';
import {mano} from '../../cine/manos';
import {memo, type PoseMemo} from '../../cine/memo';
import {niebla} from '../../cine/niebla';
import {copa} from '../../cine/pickles';
import {apoya, azar, clamp, con, elipse, halo, lerp, lineal, pieza, poli, radial, ruta, sombreado, trazo, tubo, type X} from '../../cine/pincel';
import {botonSub, huellaSello, ladron, papel, selloDeHule, taza, texto, vapor, vitrina} from './cosas';
import {type Kit, type Luces} from './kit';
import {circulo, fondo, luzMesa, mesa, muro, pon, rio, todo} from './lugares';
import {fotoDe} from './tomas2';

const LINTERNA: Luces = {noche: '#a6aacd', borde: [[-5, -2, '#fff6d6', 0.9, 1.2], [4, -1, '#a9d2ea', 0.4, 1]]};
/** oscurece la pared, como de noche */
const noche = (x: X, color = '#6b78b2') => {
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = color;
	x.fillRect(0, 0, W, H);
	x.restore();
};
/** quita el giro de la mano para que lo que lleva quede derecho */
const derecho = (fn: (x: X) => void, giro = 0, agarre = 7) => (x: X) => {
	const m = x.getTransform();
	x.save();
	x.translate(0, -agarre);
	x.rotate(giro - Math.atan2(m.b, m.a));
	fn(x);
	x.restore();
};
/** dos ojos blancos en lo oscuro */
function ojosBlancos(x: X, px: number, py: number, s: number, abre: number, mx: number, my: number, junto = 7.4) {
	for (const l of [-1, 1]) {
		if (abre < 0.12) {
			x.fillStyle = '#e9eefc';
			x.fill(trazo([[px + (l * junto - 4) * s, py], [px + l * junto * s, py + 1.4 * s], [px + (l * junto + 4) * s, py]], 1.3 * s));
			continue;
		}
		x.fillStyle = '#fdfdff';
		x.fill(elipse(px + l * junto * s, py, 5.4 * s, 6.4 * s * abre));
		x.fillStyle = '#0c0e1c';
		x.fill(elipse(px + (l * junto + mx * 2.6) * s, py + my * 2.6 * s, 2.3 * s, 2.7 * s * Math.min(1, abre)));
	}
}

// ================================================================== 15a · ¿y el ladrón?
/** la pared, con un cartel de «se busca» */
const CB = {x: 800, y: 640, s: 8.4};
const muroBusca = () =>
	fondo('muroBusca', (x) => {
		x.drawImage(muro().c, -120, -120);
		en(x, CB.x, CB.y, CB.s, (c) => {
			papel(c, 54, 74, '#f0e2bf', 21);
			texto(c, 'SE BUSCA', 0, -28, 15.5, '#4a1a22', undefined, 47);
			c.fillStyle = 'rgba(90,50,40,.22)';
			c.fillRect(-19, -19.6, 38, 34);
			c.save();
			c.beginPath();
			c.rect(-19, -19.6, 38, 34);
			c.clip();
			c.fillStyle = '#2c2436';
			c.translate(0, 16);
			c.fill(ruta([[-17, 2, 1], [-15, -7], [-6, -10.6], [6, -10.6], [15, -7], [17, 2, 1]]));
			c.fill(elipse(0, -18.6, 7, 8.6));
			c.fill(ruta([[-9, -21.6, 0.7], [-7.6, -28], [0, -31], [7.6, -28], [9, -21.6, 0.7], [14, -21, 0.8], [13, -19, 0.8], [-9, -19.8, 0.7]]));
			c.restore();
			texto(c, '?', 0, -2.4, 18, '#ffd45e');
			texto(c, 'RECOMPENSA', 0, 21, 8.4, '#4a1a22');
			texto(c, '1 año de croquetas', 0, 29.4, 4.6, '#4a1a22', MAQ, 46);
		}, 0.03);
	});
export function toma15a(x: X, t: number, k: Kit) {
	const {E} = k;
	const voltea = E.nunca + 0.36;
	const g = paso(t, voltea, voltea + 0.13);
	const [mx, my] = enMano(t, 0.6);
	const [sx, sy] = sacude(t, [[voltea + 0.2, 8]]);
	const cam = new Camara(540 + mx + sx, 960 + my + sy, 1.04 + 0.015 * (t - E.c15));
	const f = muroBusca();
	pon(x, cam, f, 0.9);
	noche(x, '#6673ae');
	const d = {
		x: g > 0 ? lerp(120, 800, paso(t, voltea + 0.04, voltea + 0.3)) : mueve(t, [[E.c15, -60], [E.c15 + 0.35, 190], [E.c15 + 0.75, 70], [E.nunca, 210], [voltea, 120]]),
		y: lerp(720, 660, g) + 8 * tiembla(t, 3, 4),
		rx: 420,
		ry: 500,
	};
	circulo(x, cam, f, d, 1, '#fff0d2', 0.9);
	// piso
	x.save();
	cam.pon(x);
	x.fillStyle = lineal(x, 0, 1460, 0, 1990, [0, '#3f3f6c'], [1, '#1a1a38']);
	x.fillRect(-200, 1460, 1500, 640);
	x.fillStyle = 'rgba(190,206,255,.4)';
	x.fillRect(-200, 1460, 1500, 5);
	x.restore();
	// el ladrón cruza de puntitas por atrás... y sale corriendo cuando el Inspector se voltea
	const huye = clamp((t - voltea + 0.06) / 0.26);
	const tx = huye > 0 ? lerp(792, 1520, huye ** 1.5) : mueve(t, [[E.c15 - 0.05, 1290], [E.nunca - 0.02, 800], [voltea, 792]]);
	const fase = huye > 0 ? t * 5 : tx / 190;
	const camina = t < E.nunca || huye > 0 ? 1 : 0;
	if (huye < 1) {
		k.C.abre(cam, null, (c) => {
			c.fillStyle = '#12162f';
			en(c, tx, 1490, 7.7, (p) => ladron(p, camina ? fase : 0.02), 0, huye === 0);
		}, 1);
		k.C.orilla(-4, -4, '#b9c8ff', 0.85, 1.2);
		k.C.orilla(4, -3, '#b9c8ff', 0.4, 1.2);
		k.C.pega(x);
		// se detiene y nos ve
		const ve = paso(t, E.nunca - 0.04, E.nunca + 0.04);
		const cierra = t > E.nunca + 0.18 && t < E.nunca + 0.26 ? 0 : 1;
		const [ox, oy] = cam.ve(tx + (huye > 0 ? 1 : -1) * 21 * 7.7, 1490 - 133 * 7.7);
		ojosBlancos(x, ox, oy, 6.4 * cam.z, cierra, huye > 0 ? 0.6 : lerp(-0.6, 0, ve), 0, 6);
	}
	piso(x, ...cam.ve(tx, 1492), 170, 14, 0.5 * (1 - huye));
	// polvito de la carrera
	if (huye > 0) for (let i = 0; i < 9; i++) {
		const r = azar(i * 13 + 4);
		const w = t - voltea;
		const a = clamp(1 - w / 0.6);
		halo(x, ...cam.ve(760 + i * 44 + 60 * w, 1476 - r() * 60 - 130 * w), (46 + r() * 50) * (0.6 + 1.6 * w), (40 + r() * 40) * (0.6 + 1.6 * w), '#d6d9f2', 0.55 * a, 0.5);
	}
	// el Inspector: ve para el lado equivocado y luego se da la vuelta
	const sx_ = lerp(-1, 1, g);
	const IX = lerp(400, 236, g);
	const IS = 8.5;
	const lin: [number, number] = g > 0.5 ? [27, -87] : [34, -130];
	const apunta = g > 0.5 ? -0.62 : -0.24 + 0.05 * Math.sin(t * 5);
	const [bx, by] = [IX + (lin[0] + 4 + 22 * Math.cos(apunta)) * IS * sx_, 1840 + (lin[1] + 22 * Math.sin(apunta)) * IS];
	x.save();
	cam.pon(x);
	x.globalCompositeOperation = 'screen';
	x.filter = 'blur(10px)';
	x.fillStyle = lineal(x, bx, 0, d.x, 0, [0, 'rgba(255,240,196,.6)'], [1, 'rgba(255,226,160,.06)']);
	if (Math.abs(sx_) > 0.4) x.fill(poli([[bx, by - 24], [d.x, d.y - 380], [d.x, d.y + 380], [bx, by + 24]]));
	x.filter = 'none';
	x.restore();
	k.actor(k.A, cam, [-260, 60, 1100, 1900], (c) => {
		c.save();
		c.translate(IX, 1840);
		c.scale(IS * (Math.abs(sx_) < 0.12 ? 0.12 : sx_), IS);
		niebla(c, {
			linterna: lin,
			apunta,
			mira: [g > 0 ? 0.6 : 0.6 + 0.3 * Math.sin(t * 5), -0.2],
			ceja: g > 0 ? 1.5 : 0.7,
			abre: k.boca.I(t),
			viento: 0.4 * Math.sin(t * 4) + 1.6 * golpe(t, voltea, 0.2),
			tronco: 0.04,
			ojos: Math.min(1, parpado(t, 61)),
		});
		c.restore();
	}, {noche: '#8d96c4', focos: [{x: IX + 200 * sx_, y: 640, r: 760, color: '#fff3da', lleno: 0.4}], borde: [[4 * Math.sign(sx_), -2, '#ffe9b8', 0.85, 1.2], [-4 * Math.sign(sx_), -1, '#9fb8f0', 0.5, 1]]});
	k.A.sombra(x, -20, 16, '#0c0c24', 0.4, 18);
	k.A.pega(x);
	halo(x, ...cam.ve(bx, by), 90, 90, '#fff4d0', 0.95 * Math.abs(sx_), 0.35);
	lluvia(x, t, 160, 3, 46, 1.5, 1500, '#dfe6ff', 0.3);
	vineta(x, 0.75);
}

// ================================================================== 15b · caso... ¡abierto!
const carpeta = () =>
	fondo('carpeta', (x) => {
		x.drawImage(mesa().c, -120, -120);
		en(x, 540, 880, 11, (c) => {
			// hojas que se asoman
			for (const [g, a, b] of [[0.05, 3, -2], [-0.04, -2, 3]]) {
				c.save();
				c.translate(a, b);
				c.rotate(g);
				papel(c, 78, 104, '#f6efdd', 31 + a);
				c.restore();
			}
			const pe = ruta([[-41, -58, 0.85], [-14, -58, 0.85], [-10, -53, 0.8], [41, -53, 0.9], [41, 54, 0.9], [-41, 54, 0.9]]);
			apoya(c, pe, 0.6, 22, 0, 12);
			pieza(c, pe, lineal(c, -41, -56, 41, 54, [0, '#efc98a'], [0.5, '#e2b472'], [1, '#c8935a']), (d) => {
				d.fillStyle = 'rgba(255,240,200,.35)';
				d.fillRect(-41, -53, 82, 1.2);
				d.fillStyle = 'rgba(110,60,30,.18)';
				d.fillRect(-37, -60, 1, 120);
				d.fill(elipse(24, 36, 12, 12));
				d.fillStyle = '#dcab68';
				d.fill(elipse(24, 36, 10.6, 10.6));
			});
			// etiqueta
			c.save();
			c.translate(-6, -38);
			c.rotate(-0.012);
			papel(c, 62, 22, '#fbf6e8', 12);
			texto(c, 'CASO 4', 0, -3.4, 13, '#6a1a2c');
			texto(c, 'La Copa del Mundo', 0, 6.4, 5, '#3a2630', MAQ, 54);
			c.restore();
			// foto con clip
			c.save();
			c.translate(21, -7);
			c.rotate(0.07);
			papel(c, 30, 34, '#ffffff', 5);
			c.fillStyle = lineal(c, 0, -14, 0, 10, [0, '#5a2a56'], [1, '#a83a56']);
			c.fillRect(-12.4, -14.4, 24.8, 24);
			c.save();
			c.translate(0, 7.6);
			c.scale(0.62, 0.62);
			copa(c);
			c.restore();
			texto(c, '¿dónde?', 0, 13, 4.2, '#3a2630', MAQ);
			c.lineWidth = 0.9;
			c.strokeStyle = '#8e97a8';
			c.stroke(ruta([[-3, -20, 0.2], [3, -20, 0.2], [3, -10, 0.2], [-1.6, -10, 0.2], [-1.6, -18, 0.2], [1.4, -18, 0.2]], false));
			c.restore();
			// huellitas de Pickles
			c.fillStyle = 'rgba(90,44,40,.42)';
			for (const [a, b, g] of [[-27, 0, 0.3], [-17, -10, 0.5], [-30, 20, 0.1]]) {
				c.save();
				c.translate(a, b);
				c.rotate(g);
				c.fill(ruta([[-3, 2], [0, -1.6], [3, 2], [0, 3.6]]));
				for (const [m, n] of [[-3.8, -1.6], [-1.4, -4], [1.4, -4], [3.8, -1.6]]) c.fill(elipse(m, n, 1.1, 1.5));
				c.restore();
			}
		}, -0.025);
	});
export function toma15b(x: X, t: number, k: Kit) {
	const {E} = k;
	const pega = E.abierto - 0.02;
	const [sx, sy, sg] = sacude(t, [[pega, 26]]);
	const cam = new Camara(540 + sx, 905 + sy, mueve(t, [[E.c15b, 1.03], [pega, 1.12], [E.c16, 1.16]]), sg);
	pon(x, cam, carpeta());
	const ya = t >= pega;
	if (ya) {
		x.save();
		cam.pon(x);
		x.translate(508, 1092);
		x.rotate(-0.13);
		const s = 11 * (1 + 0.1 * golpe(t, pega, 0.05));
		x.scale(s, s);
		x.globalAlpha = 0.93;
		huellaSello(x, '¡ABIERTO!', 78, 31, 27, '#c4122f');
		x.globalAlpha = 1;
		x.restore();
	}
	luzMesa(x, 540, 860, 1200, '#ffefd0', '#5f5888');
	// el sello baja, golpea y sube
	const alto = t < pega ? 900 * (1 - paso(t, E.c15b + 0.05, E.c15b + 0.4)) + 330 * (1 - clamp((t - pega + 0.1) / 0.1) ** 2) * paso(t, E.c15b, E.c15b + 0.3) : 1500 * paso(t, pega + 0.1, pega + 0.38);
	const [ax, ay] = cam.ve(500, 1150 - alto);
	if (alto < 1450) {
		if (t < pega) {
			x.save();
			x.globalAlpha = 0.35 + 0.35 * (1 - clamp(alto / 900));
			halo(x, ...cam.ve(520 + alto * 0.12, 1130), 330 + alto * 0.12, 150 + alto * 0.06, '#1c0c18', 0.8, 0.5);
			x.restore();
		}
		k.actor(k.A, new Camara(), null, (c) => {
			c.save();
			c.translate(ax, ay);
			c.rotate(-0.13 + 0.1 * clamp(alto / 600));
			c.scale(16, 16);
			// manga del Inspector
			const mg = tubo([64, -108], [30, -74], [9, -44], [13, 11, 9], 0.4);
			pieza(c, mg, lineal(c, 0, -110, 40, -30, [0, '#26406a'], [1, '#33507c']), (d) => {
				sombreado(d, mg, 3, -3, 'rgba(14,16,52,.56)');
				d.fillStyle = 'rgba(8,10,40,.42)';
				d.fill(trazo([[16, -66], [26, -64], [34, -72]], 1.6));
			});
			selloDeHule(c);
			c.save();
			c.translate(10, -40);
			c.rotate(-1.05);
			c.scale(1.5, 1.5);
			mano(c, 'agarra', '#f1ece4', 'rgba(60,50,90,.6)', [0.6, -0.6], 'rgba(60,60,120,.42)');
			c.restore();
			c.restore();
		}, {noche: '#cdbfd0', focos: [{x: 540, y: 760, r: 900, color: '#fffaf0', lleno: 0.5}], borde: [[-3, -4, '#fff2cc', 0.7, 1.2]]});
		k.A.sombra(x, 26 + alto * 0.05, 26 + alto * 0.08, '#1c0c18', 0.45, 20);
		k.A.pega(x);
	}
	// gotitas de tinta
	if (ya) for (let i = 0; i < 22; i++) {
		const r = azar(i * 19 + 7);
		const w = t - pega;
		const a = r() * Math.PI * 2;
		const v = 420 * (1 - Math.exp(-9 * w)) * (0.5 + r());
		x.fillStyle = con('#c4122f', clamp(1.4 - w * 1.6));
		x.fill(elipse(...cam.ve(508 + Math.cos(a) * (330 + v * 0.7), 1092 + Math.sin(a) * (150 + v * 0.7)), 5 + r() * 8, 4 + r() * 7));
	}
	vineta(x, 0.6);
}

// ================================================================== 16 · y en 1983, otra vez
/** trapito para sacarle brillo al vidrio */
const trapo = (x: X) => {
	const p = ruta([[-9, -7, 0.6], [-1, -9.4], [8, -7, 0.6], [10, 2], [7, 10, 0.7], [0, 8], [-8, 11, 0.7], [-10, 1]]);
	apoya(x, p, 0.4, 6, 0, 3);
	pieza(x, p, '#f6e7a8', (c) => {
		sombreado(c, p, -2, -2, 'rgba(120,80,60,.35)');
		c.fillStyle = 'rgba(214,92,92,.7)';
		c.fillRect(-12, 3.4, 24, 1.5);
		c.fillRect(-12, 6, 24, 0.8);
	});
};
export function toma16(x: X, t: number, k: Kit) {
	const {E} = k;
	const apaga = E.robaron2 - 0.05;
	const prende = apaga + 0.4;
	const ya = t >= prende;
	const seFija = paso(t, E.otra - 0.06, E.otra + 0.06);
	const grita = E.vez;
	const [sx, sy, sg] = sacude(t, [[E.otra, 10], [grita, 20]]);
	const [mx, my] = enMano(t, 0.5);
	const z = mueve(t, [[E.c16, 1.03], [apaga, 1.1], [prende, 1.08], [grita - 0.05, 1.1], [grita + 0.12, 1.22]]);
	const cam = new Camara(540 + sx + mx, 1010 + sy + my, z, sg);
	pon(x, cam, rio(), 0.75);
	const luz: Luces = {noche: '#c9c0dc', focos: [{x: 420, y: 800, r: 1100, color: '#fffaf0', lleno: 0.55}], borde: [[-5, -3, '#ffe3b0', 0.85, 1.2], [5, -2, '#ff9ab0', 0.5, 1.1]]};
	// la vitrina
	const VX = 330;
	const VY = 1760;
	const VS = 8.2;
	k.actor(k.B, cam, [20, 540, 640, 1300], (c) =>
		en(c, VX, VY, VS, (p) => {
			vitrina(p, ya ? {hueco: 0.6 + 0.4 * Math.sin(t * 13), puerta: 1, madera: '#5a3a5c', cojin: '#2f9c86'} : {copa: 1, madera: '#5a3a5c', cojin: '#2f9c86'});
			// un papelito pegado con cinta
			p.save();
			p.translate(0, -37);
			p.rotate(-0.05);
			papel(p, 40, 23, '#fff6dc', 9);
			texto(p, 'FAVOR NO ROBAR', 0, -3, 8.6, '#7a1430', undefined, 35);
			texto(p, 'gracias', 0, 6, 5, '#3a2630', MAQ);
			p.fillStyle = 'rgba(210,216,226,.8)';
			p.fillRect(-7, -14.4, 14, 4.6);
			p.restore();
		}), luz);
	piso(x, ...cam.ve(VX, VY), 330, 30, 0.6, '#101430');
	k.B.pega(x);
	if (!ya) destello(x, ...cam.ve(VX - 40, VY - 118 * VS), 150, 0.35 + 0.65 * Math.abs(Math.sin(t * 3.4)), '#fffbe0', 0.2);
	// el vigilante de allá: muy orgulloso... hasta que voltea
	const susto = paso(t, grita - 0.05, grita + 0.05);
	const q = golpe(t, grita, 0.2);
	k.actor(k.A, cam, [380, 380, 800, 1700], (c) =>
		en(c, 770, 2010 - 20 * q, 9, (p) =>
			vigilante(p, {
				ojos: lerp(Math.min(1, parpado(t, 71, 1.1)), 1.22, Math.max(susto, 0.5 * seFija)),
				ceja: [lerp(0.5, 1.8, susto), lerp(0.2, -0.95, susto)],
				animo: lerp(lerp(0.9, 0.2, seFija), -0.4, susto),
				abre: lerp(lerp(0.12, 0.2, seFija), 0.95, susto),
				mira: [ya ? lerp(lerp(0, -0.9, seFija), 0, susto) : mueve(t, [[E.c16 + 0.5, 0], [E.c16 + 0.65, -0.8], [E.c16 + 1.05, -0.8], [E.c16 + 1.2, 0]]), 0.1 * seFija],
				cabeza: lerp(lerp(0.03, -0.1, seFija), 0.03 * tiembla(t, 10, 4), susto),
				manoI: [lerp(-43 + (ya ? 0 : 2.5 * Math.sin(t * 15)), -27, susto), lerp(-122 + (ya ? 0 : 7 * Math.sin(t * 7.5)), -147, susto)],
				enI: susto > 0.5 ? undefined : derecho(trapo, 0.2 * Math.sin(t * 15), 8),
				manoD: [lerp(26, 27, susto), lerp(-82, -147, susto)],
				formaI: susto > 0.5 ? 'abierta' : 'agarra',
				formaD: susto > 0.5 ? 'abierta' : 'puno',
				giroI: lerp(-0.3, 0.2, susto),
				giroD: lerp(0.6, -0.2, susto),
				brazosAdelante: susto > 0.5,
				brazosAtras: susto > 0.5,
				encoge: 2.4 * susto,
				suda: susto,
				gorra: [2 * susto + 6 * q, 0.1 * tiembla(t, 6, 3) * susto],
			}, true),
		), luz);
	piso(x, ...cam.ve(770, 2010), 230, 30, 0.5, '#101430');
	k.A.sombra(x, 28, 18, '#0e2038', 0.4, 20);
	k.A.pega(x);
	vineta(x, 0.55);
	// se va la luz
	if (t >= apaga && t < prende) {
		x.fillStyle = 'rgba(8,8,24,.965)';
		x.fillRect(0, 0, W, H);
		const w = t - apaga;
		const [gx, gy] = cam.ve(770, 2010 - 137 * 9);
		ojosBlancos(x, gx, gy, 9 * cam.z, w < 0.05 || (w > 0.2 && w < 0.25) ? 0 : 1, 0.1, 0);
		// y otros ojos, junto a la vitrina
		if (w > 0.07 && w < 0.36) ojosBlancos(x, ...cam.ve(VX + 20, VY - 116 * VS), 7.6 * cam.z, 1, w < 0.24 ? -0.9 : 0.9, w < 0.24 ? 0.3 : 0, 6.4);
	}
	tecleado(x, t, E.c16 + 0.02, apaga, 'RÍO DE JANEIRO, 1983', 540, 250, {tam: 76, centro: true, dura: 0.8});
	grande(x, t, E.otra - 0.05, E.c17, 'OTRA VEZ!', 540, 262, {tam: 300, ancho: 940, oro: true, tiembla: 16 * golpe(t, grita, 0.2)});
}

// ================================================================== 17 a 20 · Memo y su taza
/** Memo de noche, con la luz encima, y su sombra que lo delata */
type Escena = {t: number; k: Kit; cam: Camara; px: number; py: number; s: number; pose: PoseMemo; /** lo que hace la sombra: 0 esconde, 1 toma café */ toma: number; sx: number; sy?: number; ss?: number};
function memoDeNoche(x: X, o: Escena, atras?: (c: X) => void) {
	const {t, k, cam, px, py, s} = o;
	const f = muro();
	pon(x, cam, f, 0.9);
	noche(x);
	circulo(x, cam, f, {x: px + 20 + 6 * tiembla(t, 3, 5), y: 820 + 5 * tiembla(t, 3, 6), rx: 640, ry: 760}, 1, '#fff0d2', 0.9);
	const S = o.ss ?? s;
	k.S.abre(cam, [o.sx - 60 * S, (o.sy ?? py) - 215 * S, 130 * S, 225 * S], (c) =>
		en(c, o.sx, o.sy ?? py, S, (p) => {
			const y = lerp(-84, -132, o.toma);
			memo(p, {boca: 'cerrada', cabeza: 0.1 * o.toma, manoI: [-24, -84], manoD: [lerp(22, 15, o.toma), y], formaD: 'agarra', formaI: 'relajada'});
			p.save();
			p.translate(lerp(26, 14, o.toma), y - 6);
			p.rotate(-0.75 * o.toma);
			taza(p);
			p.restore();
		}));
	k.S.sombra(x, 0, 0, '#3a2038', 0.84, 4);
	if (atras) {
		x.save();
		cam.pon(x);
		atras(x);
		x.restore();
	}
	k.actor(k.A, cam, [px - 62 * s, py - 215 * s, 124 * s, 222 * s], (c) => en(c, px, py, s, (p) => memo(p, o.pose)), {...LINTERNA, focos: [{x: px - 40, y: 860, r: 900, color: '#fff9ea', lleno: 0.6}]});
	k.A.pega(x);
	lluvia(x, t, 180, 3, 46, 1.5, 1500, '#fff6e0', 0.32);
}
export function toma17(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c17;
	const a = k.boca.M(t);
	const [sx, sy, sg] = sacude(t, [[E.c17, 10], [E.yo, 8]]);
	const cam = new Camara(560 + sx, 960 + sy, 1.05 + 0.03 * u, sg);
	const jura = resorte(t - (E.yo - 0.12), 2, 7);
	memoDeNoche(x, {
		t, k, cam, px: 396, py: 2300, s: 10.6, sx: 742, sy: 2190, ss: 10.4,
		toma: paso(t, E.yo + 0.16, E.yo + 0.4),
		pose: {
			boca: 'habla',
			abre: a,
			animo: 0.55,
			ojos: Math.min(1, parpado(t, 81, 1.2)),
			cejas: 1 + 1.2 * a,
			mira: [0, 0],
			manoI: [lerp(-26, -13, jura), lerp(-88, -96, jura) - 1.5 * a],
			formaI: 'abierta',
			giroI: lerp(0, -0.5, jura),
			manoD: [17, -84],
			formaD: 'relajada',
			enD: undefined,
			encoge: 1.6 * jura,
			cabeza: -0.05 + 0.03 * tiembla(t, 5, 4),
			atrasD: true,
		},
	}, undefined);
	// el vaporcito que sube de atrás de su espalda
	x.save();
	cam.pon(x);
	x.translate(612, 1170);
	x.scale(11, 11);
	vapor(x, 0, 0, 44, 1.7, t);
	x.restore();
	vineta(x, 0.7);
	nota(x, t, E.c17 + 0.04, E.c18, ['La copa que robaron en 1983', 'nunca la encontraron'], 540, 262, {tam: 54, giro: -0.02});
}

/** la calle de noche, desenfocada, para los acercamientos del Inspector */
const calleBorrosa = (k: Kit) =>
	fondo('calleBorrosa', (x) => {
		x.save();
		x.filter = 'blur(9px)';
		for (const h of [k.calle.fondo, k.calle.paredSin]) x.drawImage(h.c, -150, -260, 1380, 2453);
		x.filter = 'none';
		x.restore();
		x.save();
		x.globalCompositeOperation = 'screen';
		x.fillStyle = 'rgba(70,84,140,.5)';
		todo(x);
		x.restore();
		const r = azar(44);
		for (let i = 0; i < 16; i++) halo(x, r() * W, 200 + r() * 1100, 40 + r() * 70, 40 + r() * 70, ['#ffd48a', '#ffb870', '#a9c4ff'][i % 3], 0.3 + r() * 0.3, 0.75);
	});
export function toma18a(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c18;
	const nota_ = paso(t, E.c18 + 0.38, E.c18 + 0.5);
	const [mx, my] = enMano(t, 0.6);
	const cam = new Camara(540 + mx, 960 + my, 1.03 + 0.07 * u);
	pon(x, cam, calleBorrosa(k), 0.5);
	const a = k.boca.I(t);
	k.actor(k.A, cam, [-200, 60, 1480, 1900], (c) =>
		en(c, 408, 3010, 13.4, (p) =>
			niebla(p, {
				linterna: [36, -124],
				apunta: -0.2,
				abre: a,
				ceja: lerp(0.1, 2.3, resorte(t - (E.c18 + 0.42), 2.4, 7)),
				mira: [lerp(0.2, 0.95, nota_), lerp(0, 0.7, nota_)],
				ojos: lerp(Math.min(1, parpado(t, 91)), 0.82, nota_),
				cabeza: lerp(0, 0.07, nota_),
				tronco: 0.05 + 0.02 * nota_,
				viento: 0.3 * Math.sin(t * 3),
			}),
		), {noche: '#a9abcc', focos: [{x: 700, y: 760, r: 900, color: '#fff6e2', lleno: 0.55}], borde: [[5, -2, '#ffe9b8', 0.95, 1.3], [-5, -2, '#9fc0ff', 0.6, 1.2]]});
	k.A.sombra(x, -20, 20, '#0a0a20', 0.4, 26);
	k.A.pega(x);
	halo(x, ...cam.ve(408 + 64 * 13.4, 3010 - 130 * 13.4), 260, 260, '#fff2c4', 0.85, 0.3);
	lluvia(x, t, 130, 5, 70, 1.8, 1700, '#e6ecff', 0.32, undefined, 0);
	vineta(x, 0.75);
}
export function toma18b(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c18b;
	const cam = new Camara(540, 960, 1.02 + 0.09 * u + 0.05 * golpe(t, E.taza, 0.2), 0.012 * Math.sin(u * 3));
	const f = muro();
	pon(x, cam, f, 0.6, 1, 6);
	noche(x, '#8a90c0');
	halo(x, 540, 900, 900, 900, '#ffcf86', 0.75, 0.3);
	// Memo atrás: una mano suelta y el otro brazo sale del cuadro, porque esa mano es la que sostiene la taza
	const saca = resorte(u + 0.04, 1.8, 7);
	k.actor(k.B, cam, [-300, -700, 1700, 2700], (c) =>
		en(c, 560, 3080, 21, (p) => memo(p, {boca: 'dientes', mira: [-0.4, 0], manoI: [-27, -92], manoD: [64, -80], formaI: 'relajada', formaD: 'relajada', encoge: 2.4 + 0.5 * tiembla(t, 13, 4), cabeza: 0.02 * tiembla(t, 12, 5)})), {...LINTERNA, noche: '#b0a8c8', focos: [{x: 540, y: 700, r: 1000, color: '#fff3dc', lleno: 0.5}]});
	k.B.pega(x, 1, 2.2);
	// la taza de oro, con su asa pegada con cinta
	const tx = lerp(760, 520, saca);
	const ty = lerp(2300, 1500, saca) + 4 * tiembla(t, 12, 9);
	k.actor(k.A, cam, null, (c) => {
		en(c, tx, ty, 27, (p) => taza(p), 0.03 * tiembla(t, 10, 2) - 0.03);
		// guante morado que la agarra por el tallo
		en(c, tx, ty, 27, (p) => {
			p.save();
			p.translate(8.4, 2.4);
			p.rotate(-0.7);
			p.scale(-1.35, 1.35);
			mano(p, 'agarra', '#6d4a9c', con('#22123c', 0.75), [1, -0.3], 'rgba(46,24,92,.55)');
			p.restore();
			const mg = tubo([44, 24], [26, 16], [10.6, 5], [8.4, 7.2, 6], 0.4);
			pieza(p, mg, '#efe3ca', (d) => {
				d.fillStyle = '#23202f';
				for (const [a, b] of [[16, 9], [27, 16], [39, 22]]) {
					d.save();
					d.translate(a, b);
					d.rotate(0.55);
					d.fillRect(-2.4, -12, 4.8, 24);
					d.restore();
				}
				sombreado(d, mg, -1, -3.4, 'rgba(52,34,92,.5)');
			});
			const pu = ruta([[4.6, -1.6, 0.6], [10.4, -3.4, 0.6], [15.6, 6.4, 0.6], [9.6, 10.4, 0.6]]);
			pieza(p, pu, '#8b68bd', (d) => sombreado(d, pu, -1, -2, 'rgba(46,24,92,.5)'));
		});
	}, {noche: '#d8cbd6', focos: [{x: 500, y: 900, r: 900, color: '#fffdf2', lleno: 0.6}], borde: [[-6, -4, '#fffbe0', 0.95, 1.6], [6, -2, '#ffb87a', 0.5, 1.4]]});
	k.A.sombra(x, 40, 40, '#1c0c28', 0.5, 34);
	k.A.pega(x);
	x.save();
	cam.pon(x);
	x.translate(tx, ty);
	x.scale(27, 27);
	vapor(x, 7, -35, 17, 1.3, t);
	x.restore();
	const br = golpe(t, E.taza - 0.02, 0.45);
	destello(x, ...cam.ve(tx - 190, ty - 760), 330 * (0.6 + 0.4 * br), Math.max(br, 0.5 * Math.abs(Math.sin(t * 6))), '#fffbe0', 0.4 * u);
	destello(x, ...cam.ve(tx + 120, ty - 300), 190, golpe(t, E.oro, 0.3), '#fffbe0', 0.2);
	vineta(x, 0.7);
}

/** bigote de espumita, después del sorbo */
const espuma = (x: X) => {
	x.fillStyle = 'rgba(80,40,40,.35)';
	x.fill(ruta([[-7.4, -11.4], [-3, -13.4], [0, -12.4], [3, -13.4], [7.4, -11.4], [4.6, -9.4], [0, -10.4], [-4.6, -9.4]]));
	x.fillStyle = '#fff3e0';
	x.fill(ruta([[-7.4, -12.2], [-3, -14.4], [0, -13.2], [3, -14.4], [7.4, -12.2], [4.4, -10.2], [0, -11.2], [-4.4, -10.2]]));
	x.fillStyle = 'rgba(255,255,255,.9)';
	for (const [a, b, r] of [[-4, -13, 0.9], [2.6, -13.2, 1], [5.6, -12, 0.7], [-1, -12.4, 0.7]]) x.fill(elipse(a, b, r, r));
};
export function toma19(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c19;
	const a = k.boca.M(t);
	const sube = paso(t, E.c19 + 0.16, E.c19 + 0.36) * (1 - paso(t, E.es - 0.22, E.es - 0.06));
	const brinda = resorte(t - (E.cafe - 0.14), 2, 6.5);
	const tomo = t > E.es - 0.16;
	const [sx, sy, sg] = sacude(t, [[E.es, 8], [E.cafe, 13]]);
	const cam = new Camara(550 + sx, 960 + sy, 1.04 + 0.02 * u, sg);
	const my = lerp(lerp(-96, -121, sube), -146, brinda) + (tomo ? -1.5 * a : 0);
	const mxx = lerp(lerp(22, 11, sube), 31, brinda);
	memoDeNoche(x, {
		t, k, cam, px: 452, py: 2290, s: 10.6, sx: 800, sy: 2190, ss: 10, toma: sube,
		pose: {
			boca: tomo ? 'habla' : 'cerrada',
			abre: a,
			animo: lerp(0.1, 1, brinda),
			ojos: sube > 0.6 ? 0.55 : Math.min(1, parpado(t, 101, 1.3)),
			cejas: lerp(0.6 + 1.2 * sube, 1.6 + a, tomo ? 1 : 0),
			mira: [tomo ? 0 : mueve(t, [[E.c19, 0], [E.c19 + 0.1, 0.7], [E.c19 + 0.2, 0.7], [E.c19 + 0.34, 0], [E.es - 0.3, 0], [E.es - 0.2, 0]]), lerp(tomo ? 0 : 0.2, -0.1, sube)],
			manoD: [mxx, my],
			formaD: 'agarra',
			enD: derecho((p) => {
				p.translate(0, 11);
				taza(p);
			}, -0.16 * sube + 0.06 * Math.sin(t * 8) * brinda, 6),
			manoI: [lerp(-23, -30, brinda), lerp(-90, -106, brinda) - 2 * a],
			formaI: brinda > 0.4 ? 'abierta' : 'relajada',
			giroI: -0.2 * brinda,
			encoge: 1.4 * (1 - brinda) + 1.4 * sube,
			cabeza: lerp(0.02, 0.07, brinda) + 0.05 * sube,
			brazosAtras: false,
			enCabeza: tomo ? espuma : undefined,
		},
	});
	// vapor y brillo de la taza
	const [vx, vy] = [452 + mxx * 10.6, 2290 + (my - 36) * 10.6];
	x.save();
	cam.pon(x);
	x.translate(vx, vy);
	x.scale(10.6, 10.6);
	vapor(x, 0, 0, 24, 1.6, t);
	x.restore();
	destello(x, ...cam.ve(vx - 40, vy + 90), 170, golpe(t, E.cafe - 0.04, 0.4), '#fffbe0', 0.2);
	vineta(x, 0.7);
	ruidoEscrito(x, t, E.c19 + 0.34, E.es - E.c19 - 0.44, 'SLUUURP', 540, 330, {tam: 190, color: '#fff3d0', giro: -0.06});
}

export function toma20(x: X, t: number, k: Kit) {
	const {E} = k;
	const a = k.boca.M(t);
	const cae = E.suscri - 0.1;
	const pica = E.suscri + 0.4;
	const esconde = paso(t, E.c20 + 0.04, E.c20 + 0.26);
	const senala = resorte(t - cae - 0.02, 2, 7);
	const aprieta = paso(t, pica - 0.1, pica) * (1 - paso(t, pica + 0.1, pica + 0.2));
	const listo = t >= pica;
	const [sx, sy, sg] = sacude(t, [[cae + 0.12, 13], [pica, 15]]);
	const cam = new Camara(545 + sx, 960 + sy, 1.05 + 0.015 * (t - E.c20), sg);
	const ojos = mueve(t, [[E.c20 + 0.1, -0.9], [E.c20 + 0.3, -0.9], [E.c20 + 0.42, 0.9], [E.c20 + 0.62, 0.9], [E.c20 + 0.74, 0], [cae + 0.1, 0]]);
	memoDeNoche(x, {
		t, k, cam, px: 520, py: 2390, s: 10.4, sx: 830, sy: 2290, ss: 9.8, toma: 0.5 + 0.5 * Math.sin(t * 5),
		pose: {
			boca: a > 0.06 || t > E.suscri ? 'habla' : 'dientes',
			abre: a,
			animo: lerp(-0.1, 1, senala),
			ojos: Math.min(1, parpado(t, 111, 1.4)),
			cejas: 1.2 + a,
			mira: [ojos, -0.5 * golpe(t, cae + 0.1, 0.3) - 0.35 * aprieta],
			manoD: [lerp(lerp(24, 16, esconde), 16, senala), -86],
			formaD: 'relajada',
			enD: esconde < 0.5 ? derecho((p) => {
				p.translate(0, 11);
				taza(p);
			}) : undefined,
			manoI: [lerp(lerp(-24, -27, esconde), -25, senala), lerp(-88, lerp(-150, -158.5, aprieta), senala)],
			formaI: senala > 0.4 ? 'senala' : 'relajada',
			giroI: lerp(0, 0.18, senala),
			encoge: 1.6 + 1.4 * esconde * (1 - senala),
			cabeza: 0.05 * ojos + 0.03 * senala,
			brazosAtras: true,
			enCabeza: espuma,
		},
	});
	x.save();
	cam.pon(x);
	x.translate(764, 1220);
	x.scale(11, 11);
	vapor(x, 0, 0, 42, 2 * esconde, t);
	x.restore();
	// el botón cae y se queda colgando
	const by = lerp(-420, 402, resorte(t - cae, 2.2, 7));
	if (t > cae) {
		const [bx2, by2] = cam.ve(538, by);
		x.save();
		x.translate(bx2, by2);
		x.rotate(0.05 * Math.sin((t - cae) * 11) * Math.exp(-3 * (t - cae)) - 0.015);
		x.scale(8 * cam.z, 8 * cam.z);
		x.strokeStyle = '#d8b06a';
		x.lineWidth = 1.2;
		x.beginPath();
		x.moveTo(-36, -16);
		x.lineTo(-34, -90);
		x.moveTo(36, -16);
		x.lineTo(34, -90);
		x.stroke();
		botonSub(x, aprieta, listo);
		x.restore();
		for (let i = 0; i < 10; i++) {
			const g = (i / 10) * Math.PI * 2;
			const w = t - pica;
			if (w > 0 && w < 0.5) {
				const r0 = 1 + w * 0.9;
				x.fillStyle = con('#ffe9a8', clamp(1 - w / 0.45));
				x.save();
				x.translate(bx2 + Math.cos(g) * 520 * r0, by2 + Math.sin(g) * 210 * r0);
				x.rotate(g);
				x.fill(trazo([[-46, 0], [46, 0]], 13));
				x.restore();
			}
		}
	}
	vineta(x, 0.7);
}

// ================================================================== 21 · o quedas como sospechoso
export function toma21(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c21;
	const a = k.boca.I(t);
	const ensena = resorte(t - (E.quedas - 0.3), 1.8, 6.5);
	const pega = E.sospechoso + 0.02;
	const acaba = E.fin - 0.24;
	const brilla = clamp((t - (acaba - 0.36)) / 0.36);
	const [mx, my, mg] = enMano(t, 0.7);
	const [sx, sy, sg] = sacude(t, [[pega, 18]]);
	const cam = new Camara(540 + mx + sx, 960 + my + sy, 1.04 + 0.03 * u, mg + sg);
	pon(x, cam, calleBorrosa(k), 0.5);
	const PX = lerp(520, 618, paso(t, E.quedas - 0.34, E.quedas - 0.1));
	const PY = 2360;
	const S = 9.8;
	const lin: [number, number] = [28 + 0.8 * tiembla(t, 3, 3), -122 + 0.8 * tiembla(t, 3, 4)];
	// la mano que saca la foto del abrigo
	const hx = lerp(-22, -40, ensena);
	const hy = lerp(-84, -139, ensena);
	k.actor(k.A, cam, [PX - 560, 120, 1240, 1900], (c) =>
		en(c, PX, PY, S, (p) =>
			niebla(p, {
				lente: true,
				linterna: lin,
				abre: a,
				ceja: 1.2 + 1 * golpe(t, E.quedas, 0.8),
				mira: [0, 0],
				ojos: Math.min(1, parpado(t, 121, 1.7)),
				manoI: ensena > 0.02 ? [hx, hy] : undefined,
				formaI: 'agarra',
				giroI: 0.35,
				cabeza: 0.02 * Math.sin(t * 2.4) - 0.03 * ensena,
				viento: 0.4 * Math.sin(t * 3),
				tronco: 0.02,
			}),
		), {noche: '#8f97c6', focos: [{x: PX, y: 760, r: 900, color: '#fff3dc', lleno: 0.55}], borde: [[-5, -2, '#ffdf9a', 0.9, 1.3], [5, -2, '#ffdf9a', 0.8, 1.3]]});
	k.A.sombra(x, -14, 18, '#0a0a20', 0.4, 24);
	k.A.pega(x);
	// la foto de quien ve el video, con su sello
	if (ensena > 0.02) {
		x.save();
		cam.pon(x);
		x.translate(PX + hx * S, PY + hy * S);
		x.rotate(lerp(-0.9, -0.07, ensena) + 0.05 * golpe(t, pega, 0.12));
		const q = 0.86 * (1 + 0.04 * golpe(t, pega, 0.08)) * lerp(0.2, 1, clamp(ensena * 1.8));
		x.scale(q, q);
		x.translate(71, -312);
		x.save();
		x.shadowColor = 'rgba(8,8,26,.6)';
		x.shadowBlur = 34;
		x.shadowOffsetY = 18;
		x.drawImage(fotoDe(3).c, -280, -330);
		x.restore();
		if (t > pega) {
			x.save();
			x.translate(4, 60);
			x.rotate(-0.24);
			const s = 7.6 * (1 + 0.5 * (1 - clamp((t - pega) / 0.07)) ** 2);
			x.scale(s, s);
			huellaSello(x, 'SOSPECHOSO', 66, 21, 17.4, '#c4122f');
			x.restore();
		}
		x.restore();
	}
	// la linterna te apunta a ti
	const [lx, ly] = cam.ve(PX + (lin[0] + 7) * S, PY + (lin[1] - 7) * S);
	const r = 210 * (1 + 0.05 * tiembla(t, 9, 4));
	halo(x, lx, ly, r * 2, r * 2, '#ffe2a0', 0.5, 0.12);
	halo(x, lx, ly, r * 0.8, r * 0.8, '#fff6d8', 0.95, 0.24);
	destello(x, lx, ly, r * 1.6, 0.7, '#fff3cf', 0.1);
	lluvia(x, t, 150, 5, 70, 1.8, 1700, '#e6ecff', 0.3);
	vineta(x, 0.7 * (1 - brilla));
	if (brilla > 0) {
		// la luz llena la pantalla y de ahí vuelve a empezar
		const R = lerp(200, 2900, brilla ** 1.7);
		x.save();
		x.fillStyle = radial(x, lx, ly, R, [0, 'rgba(255,253,242,1)'], [0.45, `rgba(255,247,222,${lerp(0.9, 1, brilla)})`], [1, `rgba(255,236,190,${brilla ** 4})`]);
		x.fillRect(0, 0, W, H);
		x.restore();
	}
}
/** cuando el video vuelve a empezar, la luz de la linterna se va apagando sobre la primera escena */
export function regresaLuz(x: X, t: number, vuelve: number) {
	if (t >= 0) return;
	const f = clamp(-t / vuelve);
	x.fillStyle = `rgba(255,250,232,${f ** 1.4})`;
	x.fillRect(0, 0, W, H);
}
void CAM;
void globo;
