import {golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {bicho, type PoseBicho} from '../../cine/bicho';
import {ALTA, etiquetaPista, grande, nota, tecleado} from '../../cine/letras';
import {alumbra, Camara, en, H, piso, vineta, W} from '../../cine/luz';
import {azar, clamp, con, elipse, halo, lerp, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, type X} from '../../cine/pincel';
import {calendario, MAQUINA, texto, vapor} from '../caso4/cosas';
import {fondo, pon, todo} from '../caso4/lugares';
import {cieloRed, corre, pisoRed, torresCerca, torresLejos} from './ciudad';
import {cerrado, contador, ring, sobreConAlas, telefono} from './cosas';
import {interrogatorio} from './escena';
import type {Kit} from './kit';
import {bancoDeNoche, pais} from './noche';
import {flecha, monitor} from './papeles';
import {brinco, mirada, noche, par} from './tomas1';

/* Tomas 6 a 9: el correo con sorpresa, un año escondidos, los treinta y cinco pagos y tres países cerrados. */

const caja = (x0: number, y0: number, w: number, h: number, r: number | number[] = 0) => {
	const a = new Path2D();
	a.roundRect(x0, y0, w, h, r);
	return a;
};
const dentro = (x: X, cam: Camara, fn: (c: X) => void, d = 1) => {
	x.save();
	cam.pon(x, d);
	fn(x);
	x.restore();
};

// ================================================================== 6 · un correo con sorpresa
const oficina = () =>
	fondo('oficina', (x) => {
		x.fillStyle = lineal(x, 0, -120, 0, 1300, [0, '#2f4a86'], [1, '#5a7ab0']);
		todo(x);
		x.save();
		x.filter = 'blur(6px)';
		// ventana con la noche afuera
		x.fillStyle = '#1b2360';
		x.fillRect(640, 60, 380, 560);
		const r = azar(6);
		for (let i = 0; i < 26; i++) {
			x.fillStyle = con(r() < 0.7 ? '#ffd27a' : '#9fe0ff', 0.5 + r() * 0.5);
			x.fillRect(660 + r() * 330, 260 + r() * 340, 14, 22);
		}
		x.strokeStyle = '#d5dcf4';
		x.lineWidth = 18;
		x.strokeRect(640, 60, 380, 560);
		x.fillStyle = '#d5dcf4';
		x.fillRect(822, 60, 14, 560);
		// repisa con archivos
		x.fillStyle = '#8a5a3c';
		x.fillRect(-60, 420, 520, 26);
		['#e8a53a', '#d8506a', '#57b487', '#8a6fd0', '#e6c04a', '#3f9fc4', '#d8506a', '#57b487'].forEach((c, i) => {
			x.fillStyle = c;
			x.fillRect(-20 + i * 54, 230 + (i % 3) * 16, 46, 190 - (i % 3) * 16);
		});
		x.filter = 'none';
		x.restore();
		halo(x, 200, 760, 620, 620, '#ffcf8a', 0.5, 0.12);
		// escritorio
		x.fillStyle = lineal(x, 0, 1230, 0, H + 120, [0, '#c98a56'], [0.05, '#b5763f'], [0.5, '#8f552c'], [1, '#5f3420']);
		x.fillRect(-120, 1230, W + 240, H);
		x.fillStyle = 'rgba(255,226,170,.6)';
		x.fillRect(-120, 1230, W + 240, 5);
		for (let i = 0; i < 26; i++) {
			const y = 1250 + r() * 760;
			x.fillStyle = con('#4a2412', 0.05 + r() * 0.09);
			x.fill(trazo([[-120, y], [300 + r() * 300, y + (r() - 0.5) * 30], [W + 120, y + (r() - 0.5) * 30]], 4 + r() * 10, 1, 1));
		}
	});
/** teclado visto de frente, un poco desde arriba */
function teclado(x: X) {
	const b = ruta([[-300, -56, 0.8], [300, -56, 0.8], [340, 62, 0.8], [-340, 62, 0.8]]);
	x.save();
	x.shadowColor = 'rgba(30,10,30,.6)';
	x.shadowBlur = 26;
	x.shadowOffsetY = 16;
	x.fillStyle = '#c4cae6';
	x.fill(b);
	x.restore();
	pieza(x, b, lineal(x, 0, -56, 0, 62, [0, '#e9edfc'], [0.86, '#bcc3e2'], [1, '#7f87b2']));
	for (let f = 0; f < 4; f++) {
		const y = -42 + f * 24;
		const w = 280 + f * 10;
		const n = f === 3 ? 7 : 13;
		for (let i = 0; i < n; i++) {
			const a = (w * 2) / n;
			const c = caja(-w + i * a + 3, y, a - 6, 18, 4);
			x.fillStyle = lineal(x, 0, y, 0, y + 18, [0, '#ffffff'], [1, '#d3d8ee']);
			x.fill(c);
		}
	}
}
/** tazón de café, con la base en (0,0) */
function tazon(x: X, t: number) {
	x.save();
	x.shadowColor = 'rgba(30,10,30,.55)';
	x.shadowBlur = 22;
	x.shadowOffsetX = 12;
	x.shadowOffsetY = 10;
	x.strokeStyle = '#e05a72';
	x.lineWidth = 20;
	x.stroke(elipse(62, -84, 40, 42));
	const c = caja(-66, -150, 128, 150, [10, 10, 34, 34]);
	x.fillStyle = '#e05a72';
	x.fill(c);
	x.restore();
	pieza(x, c, lineal(x, -66, 0, 62, 0, [0, '#ff9aa6'], [0.35, '#e8607a'], [1, '#a3294c']));
	const b = elipse(-2, -150, 64, 17);
	pieza(x, b, '#ffd3d0');
	pieza(x, elipse(-2, -148, 54, 12), '#4a2018');
	x.save();
	x.translate(-2, -160);
	x.scale(5, 5);
	vapor(x, 0, 0, 34, 1.2, t);
	x.restore();
}
/** el virus vestido de señor serio: corbata, bigote postizo y raya en medio */
export function solicitante(x: X, guina: number, q: PoseBicho = {}) {
	bicho(x, {mira: [0.1, 0], ojos: 1 - 0.95 * guina, mece: 0.4, ...q});
	const co = ruta([[-2.4, -3.8, 0.8], [2.4, -3.8, 0.8], [1.5, -1.6, 0.8], [3.4, 5, 0.8], [0, 8.4, 0.8], [-3.4, 5, 0.8], [-1.5, -1.6, 0.8]]);
	pieza(x, co, lineal(x, 0, -4, 0, 8, [0, '#ff6a6a'], [1, '#b0203a']), (c) => {
		c.fillStyle = 'rgba(255,240,220,.7)';
		for (const y of [0.4, 3.4, 6.4]) c.fill(poli([[-5, y + 1.6], [5, y - 1.6], [5, y - 0.6], [-5, y + 2.6]]));
	});
	for (const l of [-1, 1]) {
		const b = ruta([[0, -7.4, 0.5], [l * 3.4, -8.2], [l * 6.6, -6.8], [l * 8.4, -8.6, 0.4], [l * 6.4, -4.8], [l * 3, -5], [0, -6, 0.5]]);
		pieza(x, b, '#3a2016', (c) => sombreado(c, b, 0, -0.5, 'rgba(255,180,120,.35)'));
	}
}
export function toma6(x: X, t: number, k: Kit) {
	const {E} = k;
	const sale = E.virus - 0.05;
	const [sx, sy, sg] = sacude(t, [[E.abrio + 0.12, 5], [sale, 22]]);
	const [cx, cy, cz] = mueve<number[]>(t, [
		[E.c6, [540, 960, 1]], [E.todo + 0.1, [540, 930, 1.06]], [E.busco - 0.16, [540, 920, 1.08]], [E.busco + 0.16, [470, 760, 1.42]], [E.alguien - 0.16, [500, 770, 1.47]],
		[E.alguien + 0.2, [540, 830, 1.2]], [E.adentro, [540, 840, 1.26]], [sale, [540, 850, 1.36]], [sale + 0.16, [540, 940, 1.02]], [E.c7 + 0.3, [540, 940, 1.05]],
	]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	pon(x, cam, oficina());
	const llega = resorte(t - E.unCorreo + 0.12, 1.5, 6.5);
	const falla = clamp(paso(t, E.adentro - 0.05, E.adentro + 0.2) * (0.7 + 0.3 * Math.sin(t * 14)) + paso(t, E.abrio + 0.15, E.adentro) * 0.25);
	const aprieta = paso(t, E.abrio + 0.04, E.abrio + 0.1) * (1 - paso(t, E.abrio + 0.16, E.abrio + 0.26));
	const guina = paso(t, E.aqui, E.aqui + 0.07) * (1 - paso(t, E.aqui + 0.3, E.aqui + 0.38));
	const MY = 770;
	const salio = t >= sale;
	dentro(x, cam, (c) => {
		halo(c, 540, MY, 760, 640, falla > 0.3 ? '#a45cff' : '#a9c4ff', 0.5, 0.2);
		piso(c, 540, MY + 556, 320, 30, 0.7, '#2a1010');
		c.save();
		c.translate(540, MY);
		c.rotate(0.007 * Math.sin(t * 34) * clamp(falla * 1.4) + 0.05 * golpe(t, sale, 0.16));
		monitor(c, {
			t,
			llega: t < E.unCorreo - 0.12 ? 0 : llega,
			aprieta,
			falla: salio ? 0.8 : falla,
			foto: (f) => {
				f.translate(0, 74);
				f.scale(8.4, 8.4);
				solicitante(f, guina, {giro: 0.05 * Math.sin(t * 3)});
			},
		});
		c.restore();
		en(c, 540, 1420, 1, teclado);
		en(c, 146, 1452, 1, (p) => tazon(p, t));
	});
	// la notita que nadie leyó: se despega cuando abren el archivo
	const cae = clamp((t - E.abrio - 0.1) / 1.1);
	if (cae < 1) dentro(x, cam, (c) => {
		c.translate(850 - 40 * cae + 40 * Math.sin(cae * 7), 1068 + 480 * cae * cae);
		c.rotate(0.07 + 1.1 * Math.sin(cae * 5) * cae);
		c.save();
		c.shadowColor = 'rgba(20,10,40,.5)';
		c.shadowBlur = 18;
		c.shadowOffsetY = 10;
		c.fillStyle = '#ffe26a';
		c.fill(caja(-104, -92, 208, 188, 4));
		c.restore();
		c.fillStyle = lineal(c, 0, -92, 0, 96, [0, '#ffd23f'], [0.2, '#ffe876'], [1, '#ffdc50']);
		c.fill(caja(-104, -92, 208, 188, 4));
		texto(c, 'NO ABRAS', 0, -48, 56, '#8a1f3a', ALTA, 176);
		texto(c, 'ARCHIVOS DE', 0, 4, 48, '#3a2a4a', ALTA, 176);
		texto(c, 'DESCONOCIDOS', 0, 54, 48, '#3a2a4a', ALTA, 176);
	});
	// la flechita del ratón
	if (t > E.alguien - 0.1 && !salio) {
		const v = paso(t, E.alguien - 0.05, E.abrio - 0.04);
		dentro(x, cam, (c) => en(c, lerp(960, 610, v) + 30 * Math.sin(v * 3), lerp(1240, MY + 226, v) - 60 * v * (1 - v) + 9 * aprieta, 1.35 * (1 - 0.12 * aprieta), (p) => flecha(p)));
		const w = t - E.abrio - 0.06;
		if (w > 0 && w < 0.4) dentro(x, cam, (c) => {
			c.strokeStyle = con('#ffffff', 1 - w / 0.4);
			c.lineWidth = 9;
			c.beginPath();
			c.arc(610, MY + 224, 26 + 190 * w, 0, 7);
			c.stroke();
		});
	}
	// ¡el virus se sale de la pantalla!
	if (salio) {
		const u = t - sale;
		const q = resorte(u, 1.6, 6);
		const s = lerp(7, 37, q);
		const vy = lerp(MY + 190, 1330, q) - brinco(u, 0.36, 60, 0.24) - brinco(u, 0.62, 46, 0.22) - brinco(u, 0.86, 40, 0.22);
		// pedazos de vidrio, de dibujo
		const r = azar(12);
		dentro(x, cam, (c) => {
			for (let i = 0; i < 26; i++) {
				const g = r() * Math.PI * 2;
				const v = (500 + r() * 900) * (1 - Math.exp(-3.4 * u));
				const px = 540 + Math.cos(g) * v;
				const py = MY + Math.sin(g) * v * 0.8 + 900 * u * u;
				c.save();
				c.translate(px, py);
				c.rotate(g + u * (6 + r() * 8));
				c.fillStyle = con(['#cfe6ff', '#ff9ade', '#b58cff', '#ffffff'][i % 4], clamp(1.5 - u * 1.3));
				const z = 16 + r() * 30;
				c.fill(poli([[-z, z * 0.5], [z * 0.2, -z], [z, z * 0.7]]));
				c.restore();
			}
		});
		k.actor(k.A, cam, [540 - 24 * s, vy - 36 * s, 48 * s, 42 * s], (c) =>
			en(c, 540, vy, s, (p) => bicho(p, {mira: [0, -0.05], abre: 0.62 + 0.34 * Math.sin(t * 24), mece: 0.9 * Math.sin(t * 9) + 1.4 * golpe(t, sale, 0.3), brinca: 0.8 * Math.sin(t * 24) * golpe(t, sale + 0.25, 0.3), giro: 0.06 * Math.sin(t * 6)})),
			{noche: '#e6dcf8', borde: [[-5, -4, '#ffd9ff', 0.8, 1.2], [6, -1, '#8fd0ff', 0.5, 1.2]]});
		k.A.sombra(x, 40, 34, '#1a1146', 0.5, 22);
		k.A.pega(x);
	}
	vineta(x, 0.6);
	etiquetaPista(x, t, E.c6 + 0.02, E.busco - 0.2, 1, 'EL CORREO', 330, 236);
	nota(x, t, E.busco + 0.1, E.adentro, 'Enero de 2015', 540, 236, {tam: 58});
	if (salio) {
		x.save();
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.globalAlpha = clamp((t - sale) * 9);
		x.fillStyle = lineal(x, 0, 0, 0, 640, [0, 'rgba(12,8,40,.86)'], [0.62, 'rgba(12,8,40,.5)'], [1, 'rgba(12,8,40,0)']);
		x.fillRect(0, 0, W, 640);
		x.restore();
	}
	grande(x, t, sale, E.c7 + 0.1, '¡EL VIRUS!', 540, 340, {tam: 290, ancho: 900, color: '#dcb2ff', tiembla: 14 * golpe(t, sale, 0.22)});
}

// ================================================================== 7 · un año escondidos en la ciudad de adentro
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const BANDA: [string, number][] = [['#8d4be0', 0], ['#2fa9c9', 1], ['#e0588f', 2], ['#e58a2c', 3]];
export function toma7(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c7;
	const cam = new Camara(540 + 26 * u, 985, 1.08 + 0.05 * u, -0.012 + 0.012 * u);
	pon(x, cam, cieloRed(), 0.2);
	pon(x, cam, pisoRed(), 1);
	corre(x, cam, t, 24);
	pon(x, cam, torresLejos(), 0.75);
	// calendario que se deshoja en el cielo
	const a = E.un - 0.1;
	const b = E.entero + 0.25;
	const ya = clamp((t - a) / (b - a));
	const m = Math.min(11, Math.floor(ya * 12));
	const vuelta = (ya * 12) % 1;
	const sube = resorte(t - E.escondieron + 0.1, 1.6, 6.5);
	dentro(x, cam, (c) => {
		halo(c, 540, 690, 480, 470, '#ffb0ea', 0.5, 0.2);
		c.translate(540, lerp(-500, 700, sube));
		c.rotate(0.02 * Math.sin(t * 5));
		c.scale(6.6, 6.6);
		calendario(c, MESES[m], m === 11 && ya >= 1 ? '¡UN AÑO!' : 'ESCONDIDOS', '2015');
		// la hoja que se arranca
		if (ya > 0 && ya < 1) {
			c.save();
			c.translate(0, -16);
			c.rotate(-0.5 * vuelta);
			c.globalAlpha = 1 - vuelta ** 3;
			c.translate(-10 * vuelta, 26 * vuelta * vuelta);
			c.scale(1, 1 - 1.3 * vuelta);
			c.fillStyle = vuelta < 0.77 ? '#f8f1e0' : '#cfc4bf';
			c.fillRect(-30, 0, 60, 49);
			texto(c, MESES[Math.max(0, m - 1)], 0, 22, 46, 'rgba(36,26,44,.8)');
			c.restore();
		}
	}, 0.9);
	// la luz del vigilante pasa... y todos se hacen los dormidos
	const luz = lerp(-260, 1340, paso(t, E.entero - 0.35, E.yYo + 0.1));
	const helados = t > E.entero - 0.3 && t < E.yYo + 0.1;
	const camina = helados ? 0 : 1;
	BANDA.forEach(([col, i]) => {
		const s = 10.8 - i * 0.3;
		const px = 560 - i * 172 + 92 * (Math.min(t, E.entero - 0.3) - E.c7);
		const fase = t * 9 + i * 0.9;
		const py = 1492 + (i % 2) * 26 - camina * 34 * Math.abs(Math.sin(fase));
		dentro(x, cam, (c) => piso(c, px, 1500 + (i % 2) * 26, 12 * s, 1.7 * s, 0.6, '#0a0424'));
		k.actor(k.A, cam, [px - 24 * s, py - 36 * s, 48 * s, 42 * s], (c) =>
			en(c, px, py, s, (p) => bicho(p, {color: col, calla: i === 0 || helados, mira: helados ? [clamp((luz - px) / 260, -1, 1), -0.5] : [0.75, 0.05], ojos: helados ? 1.15 : 1, mece: 1.1 * Math.sin(fase), giro: camina * 0.1 * Math.sin(fase), brinca: camina * 0.5 * Math.cos(fase * 2)})),
			{noche: '#d9c4ff', borde: [[-4, -3, '#7fe9ff', 0.9, 1.1], [5, -2, '#ff8ad6', 0.9, 1.1]]});
		k.A.sombra(x, 10, 16, '#0a0424', 0.5, 12);
		k.A.pega(x);
	});
	if (helados) dentro(x, cam, (c) => {
		c.globalCompositeOperation = 'screen';
		c.filter = 'blur(10px)';
		c.fillStyle = lineal(c, 0, 0, 0, 1560, [0, 'rgba(190,240,255,.05)'], [1, 'rgba(190,240,255,.34)']);
		c.fill(poli([[luz - 30, -60], [luz + 30, -60], [luz + 190, 1560], [luz - 190, 1560]]));
	});
	pon(x, new Camara(cam.x, cam.y, cam.z + 0.12, cam.g), torresCerca(), 1.16);
	vineta(x, 0.7);
	etiquetaPista(x, t, E.c7 + 0.02, E.un - 0.1, 2, 'UN AÑO ESCONDIDOS', 330, 236);
	grande(x, t, E.un - 0.04, E.yYo, '365 DÍAS', 540, 262, {tam: 210, ancho: 700, oro: true});
}
/** ojitos que se asoman entre los servidores */
const OJITOS: [number, number, number][] = [[84, 560, 0], [170, 760, 0.12], [70, 930, 0.2], [190, 1120, 0.07], [92, 1290, 0.26], [990, 760, 0.1], [1040, 960, 0.22], [960, 1130, 0.03]];
export function toma7b(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.yYo;
	const voz = k.boca.T(t);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.yYo - 0.05, [600, 1050, 1.2]], [E.c8, [616, 1070, 1.32]]]);
	const cam = new Camara(cx, cy, cz, 0.004);
	interrogatorio(x, t, {
		cam,
		foco: [690 + 8 * tiembla(t, 1.3, 5), 1100],
		tinta: {
			abre: voz,
			ojos: E.cuenta < t ? 0.5 + 0.5 * parpado(t, 21) : Math.min(1, parpado(t, 21)) * 1.05,
			ceja: par(pose<number[]>(t, [[E.yYo - 0.05, [1.4, 0.4]], [E.cuenta - 0.06, [3.6, -1.2]]])),
			mira: mirada(t, [[E.yYo - 0.05, [0, 0]], [E.cuenta, [0.35, -0.75]]]),
			cabeza: pose(t, [[E.yYo - 0.05, 0.04], [E.cuenta - 0.1, -0.09]], 1.6, 6) + 0.02 * voz * Math.sin(t * 9),
			cuerpo: pose(t, [[E.yYo - 0.05, 0], [E.cuenta, 0.03]], 1.5, 5),
			manoI: par(pose<number[]>(t, [[E.yYo - 0.05, [-46, -66]], [E.yYo + 0.05, [-40, -94]], [E.cuenta - 0.12, [-50, -70]]], 1.6, 6)),
			giroI: pose(t, [[E.yYo - 0.05, 0.3], [E.cuenta - 0.12, -2.4]], 1.6, 6),
			// el enchufe a la frente, como en las novelas
			manoD: par(pose<number[]>(t, [[E.yYo - 0.05, [47, -74]], [E.cuenta - 0.16, [40, -104]]], 1.7, 6.5)),
			giroD: pose(t, [[E.yYo - 0.05, -0.7], [E.cuenta - 0.16, -2.7]], 1.7, 6.5),
			pantalla: '¡QUÉ PENA!',
			prende: (t * 1.4) % 1 < 0.55 ? 1 : 0.35,
			mece: 1.6 * tiembla(t, 2.6, 9),
		},
		memoX: 400,
		niebla: {ceja: 1.2, cabeza: 0.02 + 0.03 * tiembla(t, 1.4, 2), linterna: [27, -122], ojos: parpado(t, 8), mira: [0.5, 0.1]},
	});
	// los ojitos: se prenden uno por uno y la miran
	dentro(x, cam, (c) => {
		for (const [px, py, d] of OJITOS) {
			const o = resorte(u - 0.12 - d * 2, 2, 8) * parpado(t, px);
			if (o < 0.05) continue;
			halo(c, px, py, 70, 50, '#d9a0ff', 0.5, 0.2);
			for (const l of [-1, 1]) {
				c.fillStyle = '#fff6ff';
				c.fill(elipse(px + l * 17, py, 14, 17 * o));
				c.fillStyle = '#4b1a8c';
				c.fill(elipse(px + l * 17 + (px < 540 ? 5 : -5), py + 1, 6.4, 8.4 * o));
			}
		}
	});
}

// ================================================================== 8 · treinta y cinco pagos en la noche
type Vuelo = {t0: number; x: number; y: number; s: number; g: number; f: number};
const VUELOS: Vuelo[] = (() => {
	const r = azar(77);
	return Array.from({length: 35}, (_, i) => {
		const g = -Math.PI * (0.12 + 0.76 * r());
		const d = 900 + r() * 700;
		return {t0: i * 0.036, x: 540 + Math.cos(g) * d * 0.9, y: 1150 + Math.sin(g) * d * 1.1, s: 2.6 + r() * 4.4, g: (r() - 0.5) * 0.7, f: r() * 6};
	});
})();
export function toma8(x: X, t: number, k: Kit) {
	const {E} = k;
	const sale = E.mandan - 0.05;
	const [sx, sy, sg] = sacude(t, [[sale, 9], [E.pagos, 8]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c8, [540, 900, 1.5]], [E.jueves, [540, 940, 1.08]], [sale - 0.05, [540, 950, 1.1]], [sale + 0.25, [540, 990, 1]], [E.c9 + 0.2, [540, 960, 1.05]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	bancoDeNoche(x, cam, t);
	const abre = paso(t, sale - 0.1, sale + 0.1);
	if (abre > 0) dentro(x, cam, (c) => halo(c, 540, 1230, 420 * abre, 460 * abre, '#ffe9a0', 0.85, 0.2));
	// el virus dirige la fila desde los escalones
	const vx = 250;
	const vy = 1470 - brinco(t, sale, 60, 0.3) - 16 * Math.abs(Math.sin(t * 9)) * abre;
	dentro(x, cam, (c) => piso(c, vx, 1476, 130, 18, 0.7, '#0a0830'));
	k.actor(k.A, cam, [vx - 260, vy - 390, 520, 460], (c) =>
		en(c, vx, vy, 10.6, (p) => bicho(p, {mira: [0.8, -0.35], abre: abre > 0.5 ? 0.6 + 0.35 * Math.sin(t * 22) : 0, mece: 1.2 * Math.sin(t * 10), giro: 0.1 * Math.sin(t * 9) * abre, brinca: 0.6 * Math.sin(t * 18) * abre})),
		{noche: '#a9a4e4', focos: [{x: 560, y: 1230, r: 620, color: '#fff0c8', lleno: 0.4}], borde: [[4, -2, '#ffe6a6', 0.95, 1.2], [-4, -2, '#9fc0ff', 0.6, 1]]});
	k.A.sombra(x, -30, 16, '#0a0830', 0.5, 14);
	k.A.pega(x);
	// los sobres con alas salen por la puerta y se vienen encima
	dentro(x, cam, (c) => {
		const vs = VUELOS.map((v) => ({v, u: (t - sale - v.t0) / 1.15})).filter(({u}) => u > 0 && u < 1.6).sort((p, q) => p.v.s * p.u - q.v.s * q.u);
		for (const {v, u} of vs) {
			const e = 1 - (1 - Math.min(1, u)) ** 1.7;
			const px = lerp(540, v.x, e) + 26 * Math.sin(u * 5 + v.f);
			const py = lerp(1240, v.y, e) - 90 * Math.sin(Math.min(1, u) * Math.PI) - 260 * Math.max(0, u - 1);
			en(c, px, py, lerp(0.5, v.s, Math.min(1.25, u)), (p) => sobreConAlas(p, Math.sin(t * 26 + v.f)), v.g * u + 0.08 * Math.sin(t * 8 + v.f));
		}
	});
	vineta(x, 0.6);
	etiquetaPista(x, t, E.c8 + 0.02, sale, 3, 'EL GOLPE', 330, 236);
	tecleado(x, t, E.jueves - 0.05, sale + 0.05, 'JUEVES 4 DE FEBRERO · 8:36 P. M.', 540, 470, {tam: 50, centro: true, dura: 0.6});
	if (t > sale - 0.02) {
		const baja = resorte(t - sale, 1.7, 7);
		const n = 951e6 * paso(t, sale + 0.1, E.pagos + 0.12);
		x.save();
		x.setTransform(1, 0, 0, 1, 540, lerp(-160, 236, baja));
		contador(x, n, {arriba: `${Math.min(35, Math.max(2, Math.round((35 * n) / 951e6)))} PAGOS · EN PELIGRO`, brinca: golpe(t, E.pagos + 0.12, 0.14)});
		x.restore();
	}
}

// ================================================================== 9 · los tres países, cerrados
const FILAS: [string, string][] = [['VIERNES', 'BANGLADÉS'], ['SÁBADO', 'NUEVA YORK'], ['LUNES', 'FILIPINAS · FERIADO']];
const pared = () =>
	fondo('paredPaises', (x) => {
		x.fillStyle = lineal(x, 0, -120, 0, H + 120, [0, '#1d1f5c'], [1, '#3b2f7c']);
		todo(x);
		const r = azar(9);
		for (let i = 0; i < 60; i++) {
			x.fillStyle = `rgba(150,150,255,${0.02 + r() * 0.04})`;
			x.fill(elipse(r() * W, r() * H, 30 + r() * 160, 30 + r() * 160));
		}
	});
export function toma9(x: X, t: number, k: Kit) {
	const {E} = k;
	const entra = [E.viernes - 0.2, E.sabado - 0.2, E.lunes - 0.2];
	const cuelga = [E.cerrado1 - 0.06, E.cerrado2 - 0.02, E.feriado + 0.02];
	const suena = paso(t, E.nadie - 0.12, E.nadie + 0.02);
	const [sx, sy, sg] = sacude(t, [[entra[0] + 0.12, 9], [entra[1] + 0.12, 9], [entra[2] + 0.12, 9], [E.nadie, 6]]);
	const cam = new Camara(540 + sx, 960 + sy, 1.01 + 0.004 * (t - E.c9), sg);
	pon(x, cam, pared(), 0.6);
	// las ventanas se acomodan al centro conforme van llegando
	const dos = resorte(t - entra[1] + 0.06, 1.6, 8);
	const tres = resorte(t - entra[2] + 0.06, 1.6, 8);
	const alto = [lerp(lerp(840, 666, dos), 466, tres), lerp(1066, 866, tres), 1266];
	const grandor = lerp(lerp(1.06, 1.02, dos), 1, tres);
	FILAS.forEach(([dia, lugar], i) => {
		const y = alto[i];
		const u = t - entra[i];
		if (u <= 0) return;
		const l = i % 2 ? 1 : -1;
		const v = resorte(u, 1.7, 7.5);
		dentro(x, cam, (c) => {
			c.translate(540 + l * 1150 * (1 - v), y);
			c.rotate(l * 0.05 * (1 - v) + 0.006 * Math.sin(t * 40) * suena);
			c.scale(grandor, grandor);
			pais(c, i, t);
			// el día y el lugar
			c.save();
			c.shadowColor = 'rgba(20,8,50,.75)';
			c.shadowBlur = 18;
			c.shadowOffsetY = 6;
			c.font = `400 122px ${ALTA}`;
			c.textAlign = 'left';
			c.textBaseline = 'middle';
			c.fillStyle = '#fff6df';
			c.fillText(dia, -446, -104);
			c.font = `400 44px ${MAQUINA}`;
			c.shadowColor = 'transparent';
			c.fillStyle = 'rgba(24,10,54,.72)';
			c.fill(caja(-452, -48, c.measureText(lugar).width + 34, 58, 10));
			c.fillStyle = '#ffe9b4';
			c.fillText(lugar, -435, -16);
			c.restore();
			// letrero que cae y se mece
			const q = t - cuelga[i];
			if (q > 0) {
				// entra por el borde de su propia ventana, sin pasar encima de la de arriba
				c.save();
				c.beginPath();
				c.rect(-540, -186, 1080, 460);
				c.clip();
				en(c, 250, lerp(-420, -44, resorte(q, 1.9, 8)), 3.9, (p) => cerrado(p, 0.22 * Math.sin(q * 9) * Math.exp(-2.4 * q) + 0.02 * Math.sin(t * 2 + i)));
				c.restore();
			}
			// teléfono que nadie contesta
			const s = suena * clamp((t - E.nadie + 0.1 - i * 0.05) * 12);
			en(c, 330, 156, 2.7, (p) => {
				telefono(p, t + i * 0.3, s, ['#e2b23a', '#d8506a', '#3fae9c'][i]);
				ring(p, t + i * 0.2, s);
			});
		});
	});
	vineta(x, 0.4);
	tecleado(x, t, E.c9 + 0.02, E.nadie - 0.06, '¿POR QUÉ ESE DÍA?', 540, 208, {tam: 56, centro: true, dura: 0.5});
	grande(x, t, E.nadie - 0.05, E.c10, '5 DÍAS DE VENTAJA', 540, 156, {tam: 168, ancho: 900, oro: true, tiembla: 8 * golpe(t, E.nadie, 0.2)});
}
void alumbra;
void mezcla;
void noche;
void radial;
