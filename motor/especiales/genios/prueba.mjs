// Prueba de la pelea: carrera, choque de puños, presentación, intercambio de golpes y la manzana.
// 150 golpes por minuto: cada tiempo de la música dura 0.4 s y los golpes caen justo ahí.
import {W, H, ponFondo, corriente, REMOLINOS, grietaViva, aire, orillas} from './base.mjs';
import {pincel, camino, trazo, forma, TINTA} from '../../src/dibujo/tinta.mjs';
import {Actor, Camara, conLuz, corre, pose, apunta, congela} from '../../src/dibujo/actor.mjs';
import {estallido, onda, rafagas, barrido, polvo, chispas, pedazos, rayo, aura, estela, semitono, manzana, mareo, destello} from '../../src/dibujo/efectos.mjs';
import {letrero, sello, brinco} from '../../src/dibujo/letras.mjs';
import {grieta} from '../../src/dibujo/fondos.mjs';
import {azar, lerp, limita, tramo, suave, sale, entra, atras, ruido, por, suma, TAU} from '../../src/dibujo/mate.mjs';

export const DURA = 10.0;
const ORO = {tinte: [['#ffb14a', 0.10]], bordes: [{color: '#fff2c0', dx: -8, dy: 1, a: 0.85}]};
const NOCHE = {tinte: [['#2c3fb8', 0.13]], bordes: [{color: '#c9fbff', dx: 8, dy: 1, a: 0.85}]};

const barre = (x, A, t, parte, o = {}) => { const p = []; for (let i = 5; i >= 0; i--) p.push(A.lugar(t - i * 0.013, parte, o.extra ?? 30)); const l = Math.hypot(p[5][0] - p[0][0], p[5][1] - p[0][1]); if (l > 70) estela(x, p, {ancho: 74, color: '#fff', a: limita((l - 70) / 160) * 0.8, ...o}); };
const LUNA = {color: '#d3e2ff', sombra: '#8ea6e4', tinta: '#2b3a78'};

// ============================================================ 1. la carrera (0 a 0.8)
const VEL = 1850;
const correN = new Actor('newton', [[0, {p: (t) => corre(t * 2.45 + 0.05), x: -760}], [1, {x: -760 + VEL}, 'recta']], {vivo: 0.4, parpadea: false});
const correE = new Actor('einstein', [[0, {p: (t) => corre(t * 2.6 + 0.3, {zancada: 145}), x: 860}], [1, {x: 860 - VEL}, 'recta']], {vivo: 0.4, parpadea: false});
const camN = new Camara([[0, -690, -500, 1.5, -0.05], [0.4, -690 + VEL * 0.4, -520, 1.72, -0.03, 'recta']]);
const camE = new Camara([[0, 790, -450, 1.5, 0.05], [0.4, 790 - VEL * 0.4, -470, 1.72, 0.03, 'recta']]);
const carrera = (x, t, F, quien) => {
	const N = quien === 'newton', A = N ? correN : correE, cam = N ? camN : camE, s = N ? t : t - 0.4, d = N ? 1 : -1;
	// fondo barrido por la velocidad
	for (let i = 0; i < 6; i++) { x.save(); x.globalAlpha = 1 / (i + 1); const c = cam.en(s - i * 0.006); x.translate(W / 2, H / 2); x.rotate(c.r); x.scale(c.z * 1.02, c.z * 1.02); x.translate(-c.x * 0.9, -c.y); x.drawImage(F[quien], -1200, -1980); x.restore(); }
	barrido(x, W, H, s, {n: 34, dir: -d, color: N ? '#fff3cf' : '#d5f6ff', a: 0.5, vel: 6500, giro: d * -0.04});
	x.save(); cam.pon(x, s);
	A.sombra(x, s);
	const X = A.estado(s).x;
	aura(x, X + d * 14, 10, A.alto() + 40, 330, pincel.toma, {fuerza: 0.9, a: 0.34, viento: -d * 230, sem: N ? 3 : 8, colores: N ? ['#ffb52e', '#fff0a0'] : ['#25a9ec', '#d2fbff']});
	// cada pisada levanta su nube
	for (let i = 0; i < 5; i++) { const u = Math.floor(s / 0.1) * 0.1 - i * 0.1, e = A.estado(u); polvo(x, e.x - d * 90, 8, (s - u) / 0.42, {n: 6, dir: -d, r: 42, abre: 150, alto: 60, sem: Math.round(u * 10) + 40, ...(N ? {} : LUNA)}); }
	conLuz(x, W, H, (y) => A.dibuja(y, s), N ? ORO : NOCHE);
	x.restore();
	for (const [k, al] of [[0, [0.02, 0.3]], [1, [0.68, 1]]]) barrido(x, W, H, s, {n: 9, dir: -d, color: '#ffffff', a: 0.9, vel: 9000, sem: 9 + k, giro: d * -0.04, ancho: 14, alto: al});
	orillas(x, 0.5);
};

// ============================================================ 2. el choque de puños (0.8 a 2.0)
const PUM = 1.2, tiempoPum = congela([[PUM, 0.2]], 0.3), PUNO = [0, -424];
const golN = apunta('newton', pose('golpe', {manoC: [300, 26]}), 'manoC', [PUNO[0] - 4, PUNO[1]]), golE = apunta('einstein', pose('golpe', {manoC: [300, -20]}), 'manoC', [PUNO[0] + 4, PUNO[1]]);
const vueloN = {...pose('salto'), manoC: [-168, -34], codoC: 1, frente: '', manoL: [120, 30], pieC: [-190, -70], pieL: [80, -120]};
const vueloE = {...pose('salto'), manoC: [-160, -34], codoC: 1, frente: '', manoL: [120, 30], pieC: [-170, -70], pieL: [70, -110]};
const chN = new Actor('newton', [
	[0.72, {p: vueloN, x: -860, y: -60}], [1.04, {p: vueloN, x: golN.x - 74, y: -150}, 'sale'], [PUM, {p: golN.p, x: golN.x, y: 0}, (t) => entra(t, 2)], [1.27, {p: golN.p, x: golN.x + 6}],
	[1.5, {p: 'derrape', x: -452}, 'sale'], [1.68, {p: 'derrape', x: -486}, 'sale'], [1.95, {p: 'guardia2', x: -470}],
], {vivo: 0.3, fase: 0.4, parpadea: false});
const chE = new Actor('einstein', [
	[0.72, {p: vueloE, x: 860, y: -60}], [1.04, {p: vueloE, x: golE.x + 74, y: -150}, 'sale'], [PUM, {p: golE.p, x: golE.x, y: 0}, (t) => entra(t, 2)], [1.27, {p: golE.p, x: golE.x - 6}],
	[1.5, {p: 'derrape', x: 446}, 'sale'], [1.68, {p: 'derrape', x: 480}, 'sale'], [1.95, {p: 'guardia2', x: 464}],
], {vivo: 0.3, fase: 1.4, parpadea: false});
const camP = new Camara([[0.8, 0, -560, 0.8], [1.18, 0, -510, 0.88, 0, 'entra'], [1.22, 0, -480, 1.12, 0.025, 'sale'], [1.45, 0, -490, 1.0, 0.01], [2.05, 0, -520, 0.82, 0, 'suave']], [[PUM, 46, 0.6]]);
const choque = (x, t, F) => {
	const s = tiempoPum(t), d = t - PUM, h = Math.floor(d * 30 + 1e-6);
	if (h >= 0 && h < 3) {
		// cuadros de impacto: solo tinta y papel
		const [papel, tinta] = h < 2 ? ['#fffdf2', '#17101c'] : ['#ffd338', '#7a0f1e'];
		x.fillStyle = papel; x.fillRect(0, 0, W, H);
		const c = camP.aPantalla(t, PUNO);
		rafagas(x, W, H, c[0], c[1], h + 2, {color: tinta, n: 74, dentro: 250, ancho: 30, a: 1});
		x.save(); camP.pon(x, t); pincel.grosor *= 1.1;
		estallido(x, ...PUNO, 0.16, {r: 300, colores: [papel, papel, tinta], sem: 5});
		conLuz(x, W, H, (y) => { chN.dibuja(y, s); chE.dibuja(y, s); }, {silueta: tinta, bordes: [{color: papel, dx: -7, dy: 4, a: 1}, {color: papel, dx: 7, dy: 4, a: 1}]});
		x.restore();
		return;
	}
	ponFondo(x, F.arena, camP, t);
	x.save(); camP.pon(x, t, 0.9); corriente(x, REMOLINOS, t, {n: 60}); grietaViva(x, t, grieta, d < 0 ? 0.6 : 1); x.restore();
	const c = camP.aPantalla(t, PUNO);
	if (d < 0) rafagas(x, W, H, c[0], c[1], pincel.toma, {color: '#ffffff', a: 0.55 * tramo(t, 0.9, 1.15), dentro: 420, n: 80});
	x.save(); camP.pon(x, t);
	aire(x, t);
	if (d > 0) { estallido(x, ...PUNO, d / 0.55, {r: 430, sem: 5, n: 17}); onda(x, ...PUNO, d / 0.75, {r: 1500, grosor: 90}); onda(x, 0, 6, (d - 0.05) / 0.7, {r: 1300, aplasta: 0.16, grosor: 70, color: '#fff3cf', doble: false}); }
	chN.sombra(x, s); chE.sombra(x, s);
	if (d < 0) { barre(x, chN, s, 'manoC', {color: '#ffe9ae', ancho: 96}); barre(x, chE, s, 'manoC', {color: '#cdf7ff', ancho: 92}); }
	const sopla = d > 0 ? Math.max(0, 1 - d * 1.7) : 0;
	conLuz(x, W, H, (y) => chN.dibuja(y, s, {viento: [-120 * sopla, -20 * sopla]}), ORO);
	conLuz(x, W, H, (y) => chE.dibuja(y, s, {viento: [120 * sopla, -20 * sopla]}), NOCHE);
	if (d > 0) {
		// los pies raspan el piso
		for (const [A, k, q] of [[chN, -1, {}], [chE, 1, LUNA]]) for (let i = 0; i < 4; i++) { const u = PUM + 0.13 + i * 0.075; polvo(x, A.lugar(Math.min(s, u), 'tobL')[0] + k * 20, 10, (t - u) / 0.55, {n: 7, dir: -k, r: 46, abre: 170, alto: 80, sem: 20 + i, ...q}); }
		pedazos(x, -60, 0, d, {n: 11, sem: 3, vel: 1500, r: 26}); pedazos(x, 60, 0, d, {n: 11, sem: 8, vel: 1500, r: 26, colores: ['#7da0ee', '#4a66c4'], sombra: '#2a3a8c'});
		estallido(x, ...PUNO, d / 0.4, {r: 190, sem: 9, n: 13}); chispas(x, ...PUNO, d, {n: 40, vel: 2100, vida: 0.7, r: 11, sem: 2});
	}
	x.restore();
	if (d > 0.1) letrero(x, '¡PUM!', W / 2 + 6 * ruido(t * 24, 1), 470 + 6 * ruido(t * 24, 5), {tam: 330, esc: sello(d - 0.1, 0.16, 1.35) * (1 + 0.05 * d), giro: -0.1, hondo: 24});
	orillas(x);
};

// ============================================================ 3. la presentación (2.0 a 3.6)
const caraN = new Actor('newton', [[2, {p: pose('cruzado', {manoC: [40, 40], manoL: [150, 10], formaC: 'puno', formaL: 'puno', rotC: -0.5, rotL: -0.35, cara: {enojo: 0.9, sonrisa: 0.1}}), x: 0}], [2.75, {rotCab: -0.02}], [3.0, {p: pose('cruzado', {manoC: [40, 34], manoL: [152, 0], formaC: 'puno', formaL: 'puno', rotC: -0.5, rotL: -0.35, rotCab: -0.1, cara: {enojo: 1, sonrisa: 0.5, abre: 0.8, mira: [0.5, 0.2]}})}]], {vivo: 0.7, parpadea: false});
const caraE = new Actor('einstein', [[2, {p: pose('guardia', {manoC: [30, 60], manoL: [150, 20], cara: {enojo: 0.5, sonrisa: 0.2}}), x: 0}], [2.85, {}], [3.1, {p: pose('guardia', {manoC: [30, 50], manoL: [154, 4], rotCab: -0.09, cara: {enojo: 0.9, sonrisa: 0.8, abre: 0.85, mira: [0.5, 0.2], bocaAbre: 0.35, cejas: 0.3}})}]], {vivo: 0.7, parpadea: false});
const PN = [[0, 0], [W, 0], [W, 770], [0, 1090]], PE = [[0, 1090], [W, 770], [W, H], [0, H]];
const versus = (x, t, F) => {
	const panel = (poli, dx, dy, img, cx, cy, z, A, ax, ay, esc, luz, rayos) => {
		x.save(); x.translate(dx, dy); x.beginPath(); poli.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.clip();
		x.save(); x.translate(ax, ay); x.scale(z, z); x.translate(-cx, -cy); x.drawImage(img, 0, 0); x.restore();
		x.fillStyle = rayos[1]; x.fillRect(0, 0, W, H);
		rafagas(x, W, H, ax, ay, pincel.toma, {color: rayos[0], a: 0.5, dentro: 300, n: 70, ancho: 26, aplasta: 1});
		x.translate(ax, ay); x.scale(esc, esc); pincel.grosor = 0.62;
		const q = A.lugar(2.4, 'cabeza'); x.translate(-q[0], -q[1]);
		conLuz(x, W, H, (y) => A.dibuja(y, t, {viento: [A.tipo === 'newton' ? -34 + 16 * Math.sin(t * 9) : 34 + 16 * Math.sin(t * 9), -6]}), luz);
		x.restore();
	};
	const eN = sale(tramo(t, 2.0, 2.2), 4), eE = sale(tramo(t, 2.2, 2.4), 4), fuera = entra(tramo(t, 3.46, 3.6), 2), zz = 1 + 0.06 * tramo(t, 2, 3.6), tem = Math.max(0, 1 - (t - 2.8) * 4) * (t > 2.8 ? 1 : 0);
	const s = 16 * tem, tx = s * ruido(t * 30, 2), ty = s * ruido(t * 30, 7);
	choque(x, 1.99, F); x.fillStyle = `rgba(20,8,40,${0.5 * eN})`; x.fillRect(0, 0, W, H);
	panel(PN, (eN - 1) * W * 1.1 - fuera * W * 1.1 + tx, ty, F.newton, 1290, 1180, 1.25 * zz, caraN, 380, 470, 1.72 * zz, {tinte: [['#ffb14a', 0.08]], bordes: [{color: '#fff2c0', dx: -11, dy: 2, a: 0.9}]}, ['#fff6cf', 'rgba(255,150,40,.16)']);
	if (eE > 0) panel(PE, (1 - eE) * W * 1.1 + fuera * W * 1.1 + tx, ty, F.einstein, 1560, 760, 1.3 * zz, caraE, 700, 1255, 1.72 * zz, {tinte: [['#2c3fb8', 0.1]], bordes: [{color: '#c9fbff', dx: 11, dy: 2, a: 0.9}]}, ['#d8f8ff', 'rgba(20,40,160,.12)']);
	// división
	if (fuera < 1) {
		x.save(); x.globalAlpha = 1 - fuera; x.translate(tx, ty);
		const a = [-40, 1102], b = [W + 40, 758], u = eE;
		if (u > 0) { trazo(x, [a, [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]], {grosor: 58, puntas: [1, 1], tiemble: 0}); trazo(x, [a, [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]], {grosor: 26, color: '#fff', puntas: [1, 1], tiemble: 0}); }
		if (t > 2.8) rayo(x, a, b, pincel.toma, {grosor: 20, sem: 4, quiebra: 0.07, ramas: 4});
		x.restore();
	}
	const nom = (txt, cx, cy, t0, col, ab, anos, lado) => {
		const e = brinco(t - t0, 0.24); if (e <= 0) return; const sx = lado * fuera * W;
		letrero(x, txt, cx + sx + tx, cy + ty, {tam: 158, esc: e, giro: -0.29, color: col, abajo: ab, hondo: 18, brinca: 0.03, sem: 3});
		const e2 = brinco(t - t0 - 0.18, 0.2); if (e2 > 0) letrero(x, anos, cx + 36 + sx + tx, cy + 118 + ty, {tam: 68, esc: e2, giro: -0.29, color: '#ffffff', abajo: '#ffffff', filo: null, hondo: 8, brinca: 0, fuente: 'InterNegra'});
	};
	if (t > 2.8 && t < 3.3) estallido(x, W / 2, 930, (t - 2.8) / 0.6, {r: 290, sem: 8, n: 16});
	nom('NEWTON', 792, 452, 2.12, '#ffe07a', '#ff9d2b', '1643 – 1727', -1);
	nom('EINSTEIN', 330, 1500, 2.32, '#d6fcff', '#35bdf0', '1879 – 1955', 1);
	if (t > 2.8) { const d = t - 2.8, k = 1 - fuera; letrero(x, 'VS', W / 2 + tx, 930 + ty, {tam: 300, esc: sello(d, 0.16, 2.4) * k + 0.001, giro: -0.1, color: '#ff6a55', abajo: '#d81f3c', hondo: 26, brinca: 0.02}); }
};

// ============================================================ 4. intercambio de golpes (3.6 a 6.4)
const PAF = 4.8, ZAS = 5.6, tiempoGolpes = congela([[PAF, 0.14], [ZAS, 0.14]], 0.2);
const BARBA = [-146, -458], BRAZOS = [96, -452];
const porArriba = apunta('newton', pose('golpe', {manoC: [262, -120]}), 'manoC', [214, -628]);
const sube = apunta('einstein', pose('gancho', {manoL: [168, -70], cad: [40, 16], hL: [16, 0]}), 'manoL', BARBA, {extra: 48});
const pega = apunta('newton', pose('patada', {cad: [10, -6], lean: -0.62}), 'tobL', [BRAZOS[0] - 34, BRAZOS[1]], {extra: 0, y: -100, campo: 'pieL'});
const pN = new Actor('newton', [
	[3.6, {p: 'guardia', x: -250}], [3.78, {p: 'carga', x: -270}, 'sale'], [3.93, {p: 'golpeL', x: -236}, (t) => entra(t, 2)], [4.05, {x: -230}],
	[4.24, {p: 'carga', x: porArriba.x - 40}], [4.38, {p: porArriba.p, x: porArriba.x}, (t) => entra(t, 2)], [4.52, {x: porArriba.x + 8}], [4.7, {p: 'guardia2', x: -214}], [4.77, {x: -214}],
	[PAF, {p: pose('guardia2', {rotCab: -0.42, cab: [-12, -14], cara: pose('barbilla').cara}), x: -216, y: -8}, 'sale'],
	[4.86, {p: 'barbilla', x: -240, y: -60}, 'sale'], [5.02, {p: 'barbilla', x: -282, y: -170, g: -0.26}, 'sale'], [5.22, {p: 'derrape', x: -352, y: 0, g: 0}, 'entra'],
	[5.34, {p: 'agacha', x: -364}], [5.5, {p: vueloN, x: pega.x - 74, y: -210}, 'sale'], [ZAS, {p: pega.p, x: pega.x, y: -100}, (t) => entra(t, 1.6)], [5.66, {p: pega.p, x: pega.x + 4, y: -96}],
	[5.9, {p: 'agacha', x: -250, y: 0}, 'entra'], [6.14, {p: 'guardia', x: -262}],
], {vivo: 0.8, parpadea: false});
const pE = new Actor('einstein', [
	[3.6, {p: 'guardia', x: 250}], [3.8, {p: 'guardia', x: 250}], [3.93, {p: 'esquiva', x: 286}, 'sale'], [4.14, {p: 'esquiva', x: 290}], [4.27, {p: 'guardia2', x: 256}],
	[4.37, {p: pose('agacha', {cad: [-20, 158]}), x: 232, sy: 0.97}, 'sale'], [4.6, {p: pose('agacha', {cad: [-24, 162]}), x: 200, sy: 0.95}], [PAF, {p: sube.p, x: sube.x}, (t) => entra(t, 2)], [4.92, {p: 'gancho', x: sube.x + 8, y: -46}, 'sale'], [5.05, {p: 'gancho', x: sube.x + 40, y: -40}], [5.26, {p: 'guardia', x: 190, y: 0}, 'entra'],
	[5.46, {p: 'bloqueo', x: 212}, 'sale'], [ZAS, {p: 'bloqueo', x: 212}], [5.95, {p: 'bloqueo', x: 350, lean: 0.1}, 'sale'], [6.2, {p: 'guardia', x: 330}],
], {vivo: 0.8, parpadea: false});
const camG = new Camara([[3.6, 10, -440, 1.05, 0.02], [4.0, 60, -450, 1.05, 0.01], [4.7, 20, -430, 1.16, -0.015], [4.82, -80, -500, 1.4, -0.05, 'sale'], [5.03, -196, -540, 1.08, -0.04], [5.4, -96, -480, 1.04, 0], [5.62, -10, -470, 1.26, 0.05, 'sale'], [5.95, 40, -460, 1.02, 0.02], [6.4, 30, -450, 1.0, 0]], [[PAF, 34, 0.45], [ZAS, 38, 0.5]]);
const golpes = (x, t, F) => {
	const s = tiempoGolpes(t), d1 = t - PAF, d2 = t - ZAS;
	ponFondo(x, F.arena, camG, t);
	x.save(); camG.pon(x, t, 0.9); corriente(x, REMOLINOS, t, {n: 60}); grietaViva(x, t, grieta, 0.8); x.restore();
	const rapido = Math.max(tramo(t, 3.84, 3.92) * (1 - tramo(t, 3.96, 4.1)), tramo(t, 4.28, 4.36) * (1 - tramo(t, 4.42, 4.55)));
	if (rapido > 0) barrido(x, W, H, t, {n: 40, dir: 1, a: 0.55 * rapido, vel: 7000});
	for (const [d, q] of [[d1, BARBA], [d2, BRAZOS]]) if (d >= 0 && d < 0.3) { const c = camG.aPantalla(t, q); rafagas(x, W, H, c[0], c[1], pincel.toma, {a: 0.75 * (1 - d / 0.3), dentro: 330}); }
	x.save(); camG.pon(x, t);
	aire(x, t);
	if (d1 >= 0) { estallido(x, BARBA[0], BARBA[1] - 40, (d1 + 0.03) / 0.42, {r: 360, sem: 11, n: 15, colores: ['#f4ffff', '#7fe3ff', '#2a8ff0']}); onda(x, ...BARBA, d1 / 0.5, {r: 760, grosor: 50}); }
	if (d2 >= 0) { estallido(x, ...BRAZOS, (d2 + 0.03) / 0.42, {r: 360, sem: 14, n: 15}); onda(x, ...BRAZOS, d2 / 0.5, {r: 760, grosor: 50}); }
	pN.sombra(x, s); pE.sombra(x, s);
	const primero = t > 4.62 && t < 5.3 ? [[pN, ORO], [pE, NOCHE]] : [[pE, NOCHE], [pN, ORO]];
	for (const [A, l] of primero) conLuz(x, W, H, (y) => A.dibuja(y, s), l);
	if (t > 3.8 && t < 4.0) barre(x, pN, s, 'manoL', {color: '#ffe9ae', ancho: 84, a: 0.5});
	if (t > 4.25 && t < 4.48) barre(x, pN, s, 'manoC', {color: '#ffe9ae', ancho: 84, a: 0.5});
	if (t > 4.7 && t < 5.1) barre(x, pE, s, 'manoL', {color: '#cdf7ff', ancho: 90, a: 0.6});
	polvo(x, 300, 8, (t - 3.9) / 0.5, {n: 7, dir: 1, abre: 170, r: 40, sem: 11, ...LUNA}); polvo(x, sube.x + 70, 8, (t - 4.74) / 0.5, {n: 8, dir: 1, abre: 190, r: 34, sem: 15, ...LUNA});
	polvo(x, -352, 8, (t - 5.2) / 0.55, {abre: 260, r: 54, sem: 12}); polvo(x, pega.x - 60, 8, (t - 5.38) / 0.5, {n: 9, abre: 170, r: 46, sem: 16}); polvo(x, -250, 8, (t - 5.88) / 0.5, {abre: 190, r: 42, sem: 17});
	for (let i = 0; i < 4; i++) { const u = ZAS + 0.15 + i * 0.06; polvo(x, pE.lugar(Math.min(s, u), 'tobL')[0] + 20, 10, (t - u) / 0.5, {n: 7, dir: -1, abre: 150, r: 44, sem: 30 + i, ...LUNA}); }
	if (d1 >= 0) { estallido(x, ...BARBA, (d1 + 0.02) / 0.3, {r: 130, sem: 21, n: 11}); chispas(x, ...BARBA, d1, {n: 26, vel: 1500, sem: 5, r: 9}); }
	if (d2 >= 0) { estallido(x, ...BRAZOS, (d2 + 0.02) / 0.3, {r: 140, sem: 24, n: 11, colores: ['#f4ffff', '#7fe3ff', '#2a8ff0']}); chispas(x, ...BRAZOS, d2, {n: 26, vel: 1500, sem: 7, r: 9, colores: ['#ffffff', '#8be9ff', '#ffd23f']}); }
	x.restore();
	const pon = (txt, d, cx, cy, o) => { if (d <= 0.03 || d > 0.62) return; letrero(x, txt, cx, cy, {tam: 250, esc: sello(d - 0.03, 0.14, 1.28) * (1 - entra(tramo(d, 0.48, 0.62), 2)) + 0.001, hondo: 20, ...o}); };
	pon('¡PAF!', d1, 380, 430, {giro: -0.16, color: '#d6fcff', abajo: '#35bdf0', sem: 5}); pon('¡ZAS!', d2, 690, 420, {giro: 0.12, sem: 7});
	orillas(x);
};

// ============================================================ 5. la manzana (6.4 a 10)
const TOC = 7.6, tiempoToc = congela([[TOC, 0.13]], 0.2);
const EN = -262, EE = 292; // dónde se para cada quien
const GRANDE = 1.12;
const conManzana = pose('cruzado', {manoL: [148, -6], formaL: 'agarra', codoL: 1, rotL: -0.2, manoC: [-54, 150], formaC: 'puno', objL: (x) => manzana(x, 2, 2, {esc: GRANDE / 0.92, giro: 0.9}), rotCab: -0.06, cara: {enojo: 0.25, sonrisa: 0.9, mira: [0.5, 0.1]}});
const mN = new Actor('newton', [
	[6.4, {p: 'guardia', x: EN}], [6.52, {p: 'agacha', cad: [0, 60], lean: 0.14, x: EN, manoL: [40, 90]}, 'sale'], [6.72, {p: 'cielo', x: EN, sy: 1.03}, 'atras'], [7.3, {p: 'cielo', x: EN}],
	[7.9, {p: 'cruzado', x: EN}], [8.3, {p: pose('senala', {manoL: [150, -40], formaL: 'abierta', cara: {enojo: 0, mira: [0.6, -0.8], bocaAbre: 0.2}})}], [8.46, {p: conManzana, sy: 0.97}, 'sale'], [8.62, {p: conManzana}, 'atras'], [10, {}],
], {vivo: 0.6});
const atontado = pose('mareado', {cara: {mareado: true, bocaAbre: 0.35, sonrisa: -0.4, ladea: 0.5, bocaAncho: 40}});
const mE = new Actor('einstein', [
	[6.4, {p: 'guardia', x: EE}], [7.0, {p: 'guardia', x: EE}], [7.22, {p: 'arriba', x: EE}, 'atras'], [TOC, {p: 'arriba', x: EE, cara: {sorpresa: 0.9, mira: [0.2, -1], bocaAbre: 0.5}}],
	[7.63, {p: 'aplastado', x: EE, sy: 0.8, sx: 1.14}, 'sale'], [7.76, {p: 'aplastado', x: EE, sy: 0.84, sx: 1.1}], [7.98, {p: atontado, x: EE, sy: 1.05, sx: 0.97}, 'sale'], [8.2, {p: atontado, x: EE}],
	[8.6, {p: {...atontado, lean: -0.14, rotCab: -0.16}, x: EE - 4}], [9.0, {p: {...atontado, lean: 0.2, rotCab: 0.2}, x: EE + 6}], [9.4, {p: {...atontado, lean: -0.14, rotCab: -0.16}, x: EE - 4}], [9.8, {p: {...atontado, lean: 0.2, rotCab: 0.2}, x: EE + 4}], [10.2, {}],
], {vivo: 0.8, parpadea: false});
const camM = new Camara([[6.4, -230, -520, 1.24, -0.02], [6.55, -230, -500, 1.28, -0.02], [6.76, -220, -640, 1.36, 0.03, 'sale'], [7.08, -210, -650, 1.4, 0.03], [7.24, 336, -640, 1.36, 0, 'entraSale'], [TOC, 330, -620, 1.4, 0], [7.66, 300, -560, 1.62, -0.03, 'sale'], [8.02, 280, -560, 1.46, 0], [8.42, 20, -450, 1.06, 0, 'entraSale'], [10, 22, -460, 1.17, 0]], [[TOC, 40, 0.5]]);
// la manzana cae sobre la cabeza, rebota y llega a la mano de Newton
const golpeEn = (() => { const c = mE.lugar(TOC - 0.01, 'cabeza'); return [c[0] - 4, c[1] - 150]; })(), LLEGA = 8.44;
const dondeManzana = (s) => {
	if (s < TOC) { const u = TOC - s; return [golpeEn[0], golpeEn[1] - 5200 * (0.36 * 0.36 - (0.36 - u) ** 2) * (u < 0.36 ? 1 : 1), 0.5 * u]; }
	const T = LLEGA - TOC - 0.12, u = (s - TOC) / T, b = mN.lugar(LLEGA, 'manoL', 44);
	return [lerp(golpeEn[0], b[0], u), lerp(golpeEn[1], b[1], u) - 4 * 330 * u * (1 - u), -u * 9];
};
const laManzana = (x, t, F) => {
	const s = tiempoToc(t), d = t - TOC;
	ponFondo(x, F.arena, camM, t);
	x.save(); camM.pon(x, t, 0.9); corriente(x, REMOLINOS, t, {n: 60}); grietaViva(x, t, grieta, 0.7); x.restore();
	if (d > 0 && d < 0.3) { const c = camM.aPantalla(t, golpeEn); rafagas(x, W, H, c[0], c[1], pincel.toma, {a: 0.75 * (1 - d / 0.3), dentro: 300}); }
	x.save(); camM.pon(x, t);
	aire(x, t);
	const f = tramo(t, 6.6, 6.8) * (1 - tramo(t, 7.3, 7.6));
	if (f > 0) { aura(x, EN + 10, 0, 960, 400, pincel.toma, {fuerza: f, a: 0.5 * f, sem: 4}); const m = mN.lugar(s, 'manoL', 90); for (const k of [0, 0.16, 0.32]) onda(x, ...m, (t - 6.74 - k) / 0.6, {r: 330, grosor: 34, color: '#fff3b8', borde: '#f0a020'}); }
	if (d > 0) { estallido(x, golpeEn[0], golpeEn[1] + 60, (d + 0.03) / 0.42, {r: 380, sem: 19, n: 16, colores: ['#fff8d6', '#ffd23f', '#f0483e']}); onda(x, golpeEn[0], golpeEn[1] + 60, d / 0.5, {r: 640, grosor: 44}); }
	mN.sombra(x, s); mE.sombra(x, s);
	conLuz(x, W, H, (y) => mN.dibuja(y, s), ORO);
	const cab = mE.lugar(s, 'cabeza'), mar = d > 0.3;
	if (mar) mareo(x, cab[0], cab[1] - 128, t, {rx: 175, ry: 42, detras: true});
	conLuz(x, W, H, (y) => mE.dibuja(y, s), NOCHE);
	if (mar) mareo(x, cab[0], cab[1] - 128, t, {rx: 175, ry: 42});
	if (d > 0) { const g = [golpeEn[0], golpeEn[1] + 46]; estallido(x, ...g, (d + 0.02) / 0.3, {r: 130, sem: 17, n: 11, colores: ['#fff8d6', '#ffd23f', '#f0483e']}); chispas(x, ...g, d, {n: 18, vel: 1100, sem: 3, ang: [-Math.PI, 0]}); }
	const at = t - LLEGA - 0.02; if (at > 0) { const m = mN.lugar(s, 'manoL', 46); destello(x, m[0] + 26, m[1] - 34, (at - 0.12) / 0.5, {r: 96}); const c = mN.lugar(s, 'cabeza'); destello(x, c[0] + 44, c[1] + 62, (at - 0.5) / 0.55, {r: 80}); }
	x.restore();
	if (t > 6.78 && t < 7.2) { const u = entra(tramo(t, 7.06, 7.2), 2); letrero(x, '¡GRAVEDAD!', W / 2 - u * W * 1.2, 1340, {tam: 190, esc: brinco(t - 6.78, 0.22), giro: -0.09, hondo: 18, sem: 2}); }
	if (d > 0.02 && d < 0.75) { letrero(x, '¡TOC!', 660, 400, {tam: 290, esc: sello(d - 0.02, 0.14, 1.35) * (1 - entra(tramo(d, 0.6, 0.75), 2)) + 0.001, giro: 0.1, color: '#ff7a66', abajo: '#dc2640', hondo: 22, sem: 4}); }
	x.save(); camM.pon(x, t);
	if (s > TOC - 0.36 && s < LLEGA - 0.12) {
		const p = dondeManzana(s), v = dondeManzana(s - 0.03);
		if (s < TOC) for (const k of [-34, 0, 34]) trazo(x, [[p[0] + k, p[1] - 70 - Math.abs(k)], [p[0] + k, p[1] - 330 + Math.abs(k) * 2]], {grosor: 15, color: '#ffffff', puntas: [0.8, 0], tiemble: 0});
		else estela(x, [dondeManzana(s - 0.09), dondeManzana(s - 0.06), v, p].filter((_, i) => s - TOC > 0.09 - i * 0.03).map((q) => [q[0], q[1]]), {ancho: 54, color: '#ffd9c8', a: 0.55});
		manzana(x, p[0], p[1], {esc: GRANDE, giro: p[2]});
	}
	x.restore();
	if (t > 9.05) letrero(x, 'Continuará…', W / 2, 1690, {tam: 150, esc: brinco(t - 9.05, 0.26), giro: -0.05, hondo: 16, brinca: 0.04, color: '#ffffff', abajo: '#ffe9a8', filo: null});
	orillas(x);
};

/** dibuja el cuadro del segundo t */
export const cuadro = (x, t, F) => {
	pincel.toma = Math.floor(t * 10 + 1e-6); pincel.tiembla = 1.1; pincel.luz = [-0.55, -0.83]; pincel.grosor = 1; pincel.tinta = TINTA;
	x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
	if (t < 0.4 - 1e-6) carrera(x, t, F, 'newton');
	else if (t < 0.8 - 1e-6) carrera(x, t, F, 'einstein');
	else if (t < 2.0 - 1e-6) choque(x, t, F);
	else if (t < 3.6 - 1e-6) versus(x, t, F);
	else if (t < 6.4 - 1e-6) golpes(x, t, F);
	else laManzana(x, t, F);
	if (t >= 0.8) semitono(x, W, H, {a: 0.16, desde: 0.7});
};
