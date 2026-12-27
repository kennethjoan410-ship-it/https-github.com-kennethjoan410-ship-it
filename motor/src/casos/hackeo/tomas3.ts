import {golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {bicho} from '../../cine/bicho';
import {brazoCable} from '../../cine/impresora';
import {grande, nota, tecleado} from '../../cine/letras';
import {Camara, en, H, vineta, W} from '../../cine/luz';
import {mano} from '../../cine/manos';
import {memo} from '../../cine/memo';
import {azar, clamp, con, elipse, halo, lerp, lineal, pieza, poli, radial, ruta, sombreado, trazo, tubo, type X} from '../../cine/pincel';
import {huellaSello, selloDeHule} from '../caso4/cosas';
import {circulo, luzMesa, mesa, pon} from '../caso4/lugares';
import {barco, contador, letreroCalle, prohibido, sirena, sobreConAlas} from './cosas';
import type {Kit} from './kit';
import {cuartoBorroso} from './lugares';
import {cieloLuna, nubesCerca, nubesLejos, olas} from './noche';
import {carpeta, flotador, orden, periodico, visor} from './papeles';
import {brinco, LINTERNA, noche, par} from './tomas1';

/* Tomas 10 a 15: la calle con nombre de barco, Memo no sabe nadar, la palabra mal escrita, lo que sí volaron y el caso abierto. */

const dentro = (x: X, cam: Camara, fn: (c: X) => void, d = 1) => {
	x.save();
	cam.pon(x, d);
	fn(x);
	x.restore();
};
/** el contador fijo arriba de la pantalla */
const panel = (x: X, valor: number, o: Parameters<typeof contador>[2], baja = 1) => {
	x.save();
	x.setTransform(1, 0, 0, 1, 540, lerp(-160, 236, baja));
	contador(x, valor, o);
	x.restore();
};

// ================================================================== 10 · la calle Júpiter… y el barco Júpiter
export function toma10a(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c10;
	const [sx, sy, sg] = sacude(t, [[E.jupiter + 0.08, 8]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c10, [500, 960, 1]], [E.calle - 0.1, [540, 940, 1.1]], [E.jupiter + 0.1, [540, 860, 1.34]], [E.asi + 0.2, [540, 860, 1.4]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	pon(x, cam, cieloLuna(), 0.2);
	pon(x, new Camara(cam.x + 60 * u, cam.y, cam.z), nubesLejos(), 0.4);
	// casitas de la calle, abajo
	dentro(x, cam, (c) => {
		const r = azar(41);
		for (let i = 0; i < 12; i++) {
			const px = -160 + i * 118;
			const h = 210 + r() * 260;
			c.fillStyle = lineal(c, 0, 1540 - h, 0, 1540, [0, '#3a3a94'], [1, '#6a4aa0']);
			c.fillRect(px, 1540 - h, 104, h + 20);
			for (let q = 0; q < 6; q++) if (r() < 0.6) {
				c.fillStyle = con('#ffd27a', 0.4 + r() * 0.5);
				c.fillRect(px + 16 + (q % 2) * 44, 1540 - h + 34 + Math.floor(q / 2) * 62, 26, 34);
			}
		}
		c.fillStyle = lineal(c, 0, 1530, 0, H + 120, [0, '#38347e'], [1, '#17164a']);
		c.fillRect(-200, 1530, W + 400, H);
	}, 0.8);
	// el letrero de la calle, con la luz encima
	dentro(x, cam, (c) => halo(c, 540, 800, 560, 420, '#ffe6a0', 0.5, 0.2));
	const g = 0.03 * Math.sin(t * 3) + 0.09 * golpe(t, E.jupiter + 0.05, 0.25) * Math.sin(t * 26);
	dentro(x, cam, (c) => en(c, 540, 800, 6.5, (p) => letreroCalle(p, 'JÚPITER'), g));
	// los sobres llegan volando a esa dirección
	dentro(x, cam, (c) => {
		const r = azar(5);
		for (let i = 0; i < 9; i++) {
			const v = clamp((u + 0.5 - i * 0.12) / 1.5);
			const e = 1 - (1 - v) ** 2;
			const ax = 130 + ((i * 3) % 9) * 102 + r() * 40;
			const ay = i % 2 ? 1010 + r() * 250 : 505 + r() * 90;
			const px = lerp(-260 - r() * 200, ax, e);
			const py = lerp(300 + r() * 900, ay, e) + 16 * Math.sin(t * 4 + i);
			en(c, px, py, 1.7 + r() * 1.7, (p) => sobreConAlas(p, Math.sin(t * 24 + i * 1.7)), 0.16 * (1 - e) + 0.07 * Math.sin(t * 5 + i));
		}
	});
	vineta(x, 0.6);
	tecleado(x, t, E.c10 + 0.04, E.asi, 'MANILA, FILIPINAS', 540, 236, {tam: 60, centro: true, dura: 0.5});
}
export function toma10b(x: X, t: number, k: Kit) {
	const {E} = k;
	const a = E.asi - 0.05;
	const u = t - a;
	const alarma = paso(t, E.alarma - 0.05, E.alarma + 0.05);
	const [sx, sy, sg] = sacude(t, [[E.prohibido, 14], [E.alarma, 16]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[a, [540, 960, 1.02]], [E.barco, [500, 1000, 1.14]], [E.alarma, [520, 990, 1.12]], [E.c11 + 0.2, [540, 970, 1.08]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg + 0.012 * Math.sin(t * 1.7));
	pon(x, cam, cieloLuna(), 0.2);
	pon(x, new Camara(cam.x + 40 * u, cam.y, cam.z), nubesLejos(), 0.35);
	dentro(x, cam, (c) => olas(c, t, 1090, 0), 0.6);
	dentro(x, cam, (c) => olas(c, t, 1180, 1), 0.85);
	const bx = lerp(1330, 556, resorte(u + 0.06, 0.62, 3.2));
	const by = 1262 + 9 * Math.sin(t * 2.6);
	dentro(x, cam, (c) => {
		en(c, bx, by, 3.15, (p) => barco(p, 'JÚPITER', t), 0.022 * Math.sin(t * 2.1));
		// torreta del barco cuando suena la alarma
		if (alarma > 0) en(c, bx + 105 * 3.15, by - 111 * 3.15, 3.4 * alarma, (p) => sirena(p, t, 1));
	});
	dentro(x, cam, (c) => olas(c, t, 1284, 2));
	// sello de prohibido
	const pz = E.prohibido - 0.04;
	if (t > pz) dentro(x, cam, (c) => {
		const s = 8.4 * (1 + 1.1 * (1 - clamp((t - pz) / 0.09)) ** 2);
		en(c, 330, 850, s, prohibido, -0.12 + 0.05 * golpe(t, pz + 0.08, 0.12) * Math.sin(t * 40));
	});
	// luz roja que va y viene, sin parpadear fuerte
	if (alarma > 0) {
		x.save();
		x.globalCompositeOperation = 'soft-light';
		x.fillStyle = `rgba(255,40,60,${(0.42 + 0.22 * Math.sin(t * 9)) * alarma})`;
		x.fillRect(0, 0, W, H);
		x.restore();
	}
	vineta(x, 0.6);
	nota(x, t, E.prohibido + 0.04, E.alarma - 0.02, 'BARCO CON SANCIONES', 540, 1392, {tam: 56, giro: -0.02});
	if (t > E.alarma - 0.08) panel(x, lerp(951e6, 101e6, paso(t, E.alarma + 0.08, E.finAlarma + 0.05)), {arriba: '30 PAGOS DETENIDOS', color: '#4be39a', brinca: golpe(t, E.alarma, 0.16)}, resorte(t - E.alarma + 0.08, 1.8, 8));
	grande(x, t, E.asi + 0.12, E.alarma - 0.06, '¡TAMBIÉN JÚPITER!', 540, 300, {tam: 190, ancho: 900, oro: true});
}

// ================================================================== 11 · ¡yo ni sé nadar!
export function toma11(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c11;
	const abre = k.boca.M(t);
	const [sx, sy, sg] = sacude(t, [[E.c11, 12], [E.nadar, 7]]);
	const cam = new Camara(545 + sx, 960 + sy, 1.03 + 0.05 * u, sg);
	const f = cuartoBorroso();
	pon(x, cam, f, 0.7);
	noche(x);
	circulo(x, cam, f, {x: 540 + 6 * tiembla(t, 3, 5), y: 900 + 5 * tiembla(t, 3, 6), rx: 560, ry: 740}, 1, '#fff0d2', 0.7);
	const cae = resorte(u, 2, 6.5);
	const nada = Math.sin(t * 15);
	const s = 9.3;
	const py = 2075 - 26 * Math.abs(Math.sin(t * 7.5));
	const giro = 0.04 * Math.sin(t * 7.5);
	k.actor(k.A, cam, [0, 420, 1080, 1560], (c) =>
		en(c, 552, lerp(2400, py, cae), s, (p) => {
			const cintura = (adelante: boolean) => {
				p.save();
				p.translate(0, -70);
				flotador(p, adelante, 0.7 * nada);
				p.restore();
			};
			cintura(false);
			memo(p, {
				boca: 'habla', abre, animo: -0.1, ojos: 1.12 * Math.min(1, parpado(t, 61)), cejas: 2.4, mira: [0.12 * nada, 0.05], encoge: 2.4,
				manoI: [-40 - 3 * nada, -112 + 7 * nada], manoD: [40 - 3 * nada, -112 - 7 * nada], brazosAtras: true, cabeza: 0.06 * nada * 0.6, enCabeza: visor,
			});
			cintura(true);
		}, giro), LINTERNA);
	k.A.sombra(x, 58, 10, '#140f3a', 0.55, 18);
	k.A.pega(x);
	// gotitas de los nervios
	const r = azar(3);
	dentro(x, cam, (c) => {
		for (let i = 0; i < 9; i++) {
			const v = (t * (0.9 + r() * 0.5) + r()) % 1;
			const l = i % 2 ? 1 : -1;
			const px = 552 + l * (150 + 190 * v);
			const qy = 640 - 130 * v + 420 * v * v + r() * 80;
			c.fillStyle = con('#a8e6ff', 0.9 * (1 - v));
			c.fill(ruta([[px, qy - 17, 0.6], [px + 9, qy + 3], [px, qy + 12], [px - 9, qy + 3]]));
		}
	});
	vineta(x, 0.7);
	panel(x, 101e6, {arriba: 'QUEDAN 5 PAGOS', color: '#ffb84a'});
}

// ================================================================== 12 · la palabra mal escrita
export function toma12(x: X, t: number, k: Kit) {
	const {E} = k;
	const pega = E.devuelto - 0.02;
	const [sx, sy, sg] = sacude(t, [[pega, 24]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c12, [540, 960, 1]], [E.otro, [540, 950, 1.03]], [E.mal, [470, 950, 1.3]], [E.fundacion + 0.35, [500, 960, 1.24]], [pega, [540, 960, 1.04]], [E.c13 + 0.2, [540, 960, 1.07]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	pon(x, cam, mesa());
	luzMesa(x, 540, 900, 1250, '#fff2d8', '#6a628e');
	const llega = resorte(t - E.c12 + 0.05, 1.5, 7);
	const corrige = clamp((t - (E.escribieron - 0.02)) / (E.fundacion + 0.42 - E.escribieron));
	const PX = 540;
	const PY = lerp(2300, 1000, llega);
	const S = 0.95;
	const ya = t >= pega;
	dentro(x, cam, (c) => {
		c.translate(PX, PY);
		c.rotate(lerp(0.3, -0.03, llega));
		c.scale(S, S);
		orden(c, corrige);
		if (ya) {
			c.save();
			c.translate(20, 404);
			c.rotate(-0.1);
			const s = 8.4 * (1 + 0.1 * golpe(t, pega, 0.05));
			c.scale(s, s);
			c.globalAlpha = 0.94;
			huellaSello(c, '¡DEVUELTO!', 82, 28, 23, '#0f8a5a');
			c.restore();
		}
	});
	// el lápiz de Doña Tinta, en su enchufe
	const g = -2.4 + clamp(corrige * 1.7) * 6.7;
	const escribe = clamp((corrige - 0.6) / 0.4);
	const lx = escribe > 0 ? lerp(-330, 370, escribe) : -288 + Math.cos(g) * 112;
	const ly = escribe > 0 ? 214 + 34 * Math.sin(escribe * 60) : 38 + Math.sin(g) * 118;
	const entra = paso(t, E.escribieron - 0.3, E.escribieron) * (1 - paso(t, E.fundacion + 0.46, E.fundacion + 0.72));
	if (entra > 0.01) {
		const px = PX + lx * S + 700 * (1 - entra);
		const py = PY + ly * S + 500 * (1 - entra);
		k.actor(k.A, cam, null, (c) => {
			en(c, px, py, 7.6, (p) => {
				// punta en (0,0), el lápiz sube a la derecha
				p.save();
				p.rotate(-0.95);
				const l = (a: number, b: number, w: number) => ruta([[a, -w, 0.95], [b, -w, 0.95], [b, w, 0.95], [a, w, 0.95]]);
				pieza(p, l(7, 58, 2.9), lineal(p, 0, -3, 0, 3, [0, '#ffd978'], [0.34, '#f5ab35'], [0.66, '#e08a24'], [1, '#a85c17']));
				pieza(p, l(58, 63, 3), '#c9ccdd');
				pieza(p, l(63, 69, 2.9), '#f08aa4');
				pieza(p, poli([[7, -2.9], [1.4, -0.6], [1.4, 0.6], [7, 2.9]]), '#f3d2a4');
				pieza(p, poli([[2.6, -1.1], [0, 0], [2.6, 1.1]]), '#d61c36');
				p.restore();
				brazoCable(p, [96, 60], [27 + 0.4, -30], -2.5, -1);
			});
		}, {noche: '#d8cfe0', borde: [[-3, -4, '#fff2cc', 0.7, 1.2]]});
		k.A.sombra(x, 30, 34, '#1c0c18', 0.42, 18);
		k.A.pega(x);
	}
	selloQueBaja(x, t, k, cam, E.fundacion + 0.42, pega, [PX + 20 * S, PY + 404 * S], -0.1, '#0f8a5a');
	vineta(x, 0.6);
	panel(x, lerp(101e6, 81e6, paso(t, pega + 0.02, pega + 0.45)), {arriba: ya ? 'REGRESAN 20 MILLONES' : 'QUEDAN 5 PAGOS', color: ya ? '#4be39a' : '#ffb84a', brinca: golpe(t, pega + 0.02, 0.16)});
}
/** el sello del Inspector: baja, golpea en `pega` y se va. donde: el centro de la huella, en la escena */
function selloQueBaja(x: X, t: number, k: Kit, cam: Camara, a: number, pega: number, donde: [number, number], giro: number, tinta: string) {
	if (t < a) return;
	const ya = t >= pega;
	const alto = ya ? 1500 * paso(t, pega + 0.1, pega + 0.38) : 900 * (1 - paso(t, a, Math.max(a + 0.1, pega - 0.14))) + 300 * (1 - clamp((t - pega + 0.1) / 0.1) ** 2);
	if (alto >= 1450) return;
	const [ax, ay] = cam.ve(donde[0], donde[1] + 40 - alto);
	k.actor(k.B, new Camara(), null, (c) => {
		c.save();
		c.translate(ax, ay);
		c.rotate(giro + 0.1 * clamp(alto / 600));
		c.scale(13.4, 13.4);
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
	k.B.sombra(x, 26 + alto * 0.05, 26 + alto * 0.08, '#1c0c18', 0.45, 20);
	k.B.pega(x);
	if (ya) for (let i = 0; i < 22; i++) {
		const r = azar(i * 19 + 7);
		const w = t - pega;
		const g = r() * Math.PI * 2;
		const v = 420 * (1 - Math.exp(-9 * w)) * (0.5 + r());
		x.fillStyle = con(tinta, clamp(1.4 - w * 1.6));
		x.fill(elipse(...cam.ve(donde[0] + Math.cos(g) * (330 + v * 0.7), donde[1] + Math.sin(g) * (120 + v * 0.7)), 5 + r() * 8, 4 + r() * 7));
	}
}

// ================================================================== 13 · lo que sí volaron
export function toma13(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c13;
	const dura = E.c14 - E.c13;
	const cam = new Camara(540 + 70 * u, 930 - 24 * u, 1.05 + 0.05 * u, 0.01 * Math.sin(t));
	pon(x, cam, cieloLuna(), 0.25);
	pon(x, new Camara(500 + 90 * u, cam.y, cam.z), nubesLejos(), 0.5);
	const v = u / dura;
	const fila: [number, number, number][] = [[0, 0, 5.4], [-330, 170, 4.5], [-560, -60, 3.9], [-820, 120, 3.4]];
	for (let i = 3; i >= 0; i--) {
		const [dx, dy, s] = fila[i];
		const px = lerp(150, 900, v) + dx * 0.78;
		const py = lerp(1130, 760, v) + dy + 26 * Math.sin(t * 5 + i * 1.3);
		const g = -0.16 + 0.07 * Math.sin(t * 5 + i);
		dentro(x, cam, (c) => {
			// estela de brillitos
			const r = azar(i + 2);
			for (let q = 0; q < 12; q++) {
				const e = (t * 1.3 + q / 12) % 1;
				c.fillStyle = con(r() < 0.5 ? '#ffe9a0' : '#d9b0ff', 0.8 * (1 - e));
				const z = 4 + r() * 7;
				c.fill(elipse(px - 60 * s * 0.5 - 330 * e, py + 60 * e + (r() - 0.5) * 110, z, z));
			}
			en(c, px, py, s, (p) => sobreConAlas(p, Math.sin(t * 25 + i * 1.9)), g);
		});
		if (i === 0) {
			const b = 6.8 + 0.4 * Math.sin(t * 9);
			const bx = px + 6;
			const by = py - 19 * s * 0.92;
			k.actor(k.A, cam, [bx - 260, by - 300, 520, 360], (c) =>
				en(c, bx, by, b, (p) => bicho(p, {mira: t > E.ochenta ? [0, 0] : [0.8, -0.1], abre: 0.5 + 0.4 * Math.abs(Math.sin(t * 11)), mece: -2 + 0.8 * Math.sin(t * 14), giro: g + 0.08 * Math.sin(t * 6), brinca: 0.5 * Math.sin(t * 11)})),
				{noche: '#cdbff4', borde: [[4, -3, '#fff0b8', 0.95, 1.2], [-4, -2, '#9fc0ff', 0.6, 1]]});
			k.A.pega(x);
		}
	}
	pon(x, new Camara(lerp(450, 640, v), cam.y + 40, cam.z + 0.06), nubesCerca(), 1.1);
	vineta(x, 0.6);
	panel(x, 81e6, {arriba: '4 PAGOS SÍ SE ESCAPAN', color: '#ff4a5a', brinca: golpe(t, E.ochenta, 0.2)});
}

// ================================================================== 14 · lo que dice cada quien
function lupaConVirus(x: X) {
	x.fillStyle = lineal(x, -170, -120, 170, 120, [0, '#c9d6f4'], [1, '#8ea2d4']);
	x.fillRect(-200, -200, 400, 400);
	x.save();
	x.translate(-10, 66);
	x.scale(6.4, 6.4);
	bicho(x, {mira: [0.3, 0.2], ojos: 1.15, mece: 0.6});
	x.restore();
	x.strokeStyle = '#3a3158';
	x.lineWidth = 15;
	x.stroke(elipse(-10, 0, 92, 92));
	x.fillStyle = 'rgba(255,255,255,.2)';
	x.fill(poli([[-80, -40], [-20, -86], [10, -86], [-86, 10]]));
	x.fillStyle = '#3a3158';
	x.fill(trazo([[58, 66], [128, 132]], 26, 1, 1));
}
function microfonos(x: X) {
	x.fillStyle = lineal(x, -170, -120, 170, 120, [0, '#d8c9ea'], [1, '#a18fc6']);
	x.fillRect(-200, -200, 400, 400);
	const p = ruta([[-96, 130, 0.9], [-82, 26, 0.9], [82, 26, 0.9], [96, 130, 0.9]]);
	pieza(x, p, lineal(x, 0, 26, 0, 130, [0, '#8a5a3c'], [1, '#4f2f26']));
	for (const [dx, g] of [[-44, -0.3], [0, 0], [44, 0.3]]) {
		x.save();
		x.translate(dx, 28);
		x.rotate(g);
		x.fillStyle = '#2f2948';
		x.fillRect(-4, -66, 8, 70);
		const m = elipse(0, -78, 15, 21);
		pieza(x, m, radial(x, -5, -86, 28, [0, '#c9cfe8'], [1, '#4a4668']));
		x.restore();
	}
}
export function toma14(x: X, t: number, k: Kit) {
	const {E} = k;
	const a = E.fbi - 0.12;
	const b = E.ellos - 0.1;
	const [sx, sy, sg] = sacude(t, [[a + 0.13, 17], [b + 0.13, 17]]);
	const [cx, cy, cz] = mueve<number[]>(t, [[E.c14, [540, 900, 1]], [a + 0.2, [470, 740, 1.26]], [b - 0.1, [466, 730, 1.32]], [b + 0.22, [540, 935, 1]], [E.c15 + 0.2, [540, 940, 1.03]]]);
	const cam = new Camara(cx + sx, cy + sy, cz, sg);
	pon(x, cam, mesa());
	luzMesa(x, 540, 880, 1250, '#fff2d8', '#6a628e');
	const cae = (t0: number, px: number, py: number, g: number, s: number, fn: (c: X) => void) => {
		const u = (t - t0) / 0.13;
		if (u <= 0) return;
		const e = Math.min(1, u);
		dentro(x, cam, (c) => {
			c.globalAlpha = clamp(e * 2);
			c.translate(px, py);
			c.rotate(g + 0.5 * (1 - e));
			const z = s * lerp(2.1, 1, e * e) * (1 - 0.03 * golpe(t, t0 + 0.13, 0.06));
			c.scale(z, z);
			fn(c);
		});
	};
	cae(a, 425, 560, -0.06, 0.96, (c) => periodico(c, 'NOTICIAS', ['EL FBI', 'CULPA A COREA', 'DEL NORTE'], '#b3203f', lupaConVirus, 3));
	cae(b, 655, 1120, 0.05, 0.96, (c) => periodico(c, 'NOTICIAS', ['COREA', 'DEL NORTE', 'LO NIEGA'], '#1f5fae', microfonos, 8));
	vineta(x, 0.6);
}

// ================================================================== 15 · caso abierto
export function toma15(x: X, t: number, k: Kit) {
	const {E} = k;
	const pega = E.abierto - 0.02;
	const [sx, sy, sg] = sacude(t, [[pega, 26]]);
	const cam = new Camara(540 + sx, 930 + sy, mueve(t, [[E.c15, 1], [pega, 1.1], [E.c16, 1.14]]), sg);
	pon(x, cam, mesa());
	luzMesa(x, 540, 860, 1200, '#fff0d2', '#665e8c');
	const llega = resorte(t - E.c15 + 0.12, 1.5, 7);
	dentro(x, cam, (c) => {
		c.translate(540, lerp(2300, 960, llega));
		c.rotate(lerp(0.25, 0.015, llega));
		carpeta(c, ['EL HACKEO', 'DEL BANCO']);
		if (t >= pega) {
			c.save();
			c.translate(-10, 190);
			c.rotate(-0.14);
			const s = 9.8 * (1 + 0.1 * golpe(t, pega, 0.05));
			c.scale(s, s);
			c.globalAlpha = 0.94;
			huellaSello(c, '¡ABIERTO!', 74, 30, 26, '#c4122f');
			c.restore();
		}
	});
	selloQueBaja(x, t, k, cam, E.c15 + 0.05, pega, [530, 1150], -0.14, '#c4122f');
	vineta(x, 0.6);
	nota(x, t, E.c15 + 0.1, E.c16, '10 años después, siguen investigando', 540, 236, {tam: 45, giro: -0.015});
}
void grande;
void brinco;
void par;
void pose;
