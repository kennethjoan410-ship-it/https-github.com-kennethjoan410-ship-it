// Los dos mundos, pintados al óleo: el huerto dorado de Newton y el cosmos de Einstein.
// En los dos, el piso donde se paran los personajes está en y = PISO y el centro en x = ANCHO / 2.
import {createCanvas} from '@napi-rs/canvas';
import {alOleo, cielo, luz, montones, remolinos} from './pintura.mjs';
import {azar, lerp, limita, nube, rad, ruido, TAU} from './mate.mjs';
import {camino, curva} from './tinta.mjs';

export const ANCHO = 2400, ALTO = 2700, PISO = 1980, HORIZONTE = 1600;

const loma = (x, base, alto, sem, color, detalle = 0.0016) => {
	const p = [];
	for (let i = 0; i <= 60; i++) { const X = (i / 60) * ANCHO; p.push([X, base - alto * (0.5 + 0.9 * nube(X * detalle, sem * 3.1, sem, 3))]); }
	x.fillStyle = color; x.fill(camino([...p, [ANCHO, ALTO], [0, ALTO]]));
};

const casaDeNewton = (x, X, Y, esc) => {
	// la casa de Woolsthorpe: piedra clara, techo inclinado y chimeneas
	x.save(); x.translate(X, Y); x.scale(esc, esc);
	x.fillStyle = '#c79f75'; x.fillRect(84, -258, 38, 70); x.fillRect(-126, -256, 38, 66);
	x.fillStyle = '#e9c897'; x.fillRect(84, -258, 14, 70); x.fillRect(-126, -256, 14, 66);
	x.fillStyle = '#7f4b3c'; x.fill(camino([[-178, -120], [-148, -208], [150, -208], [178, -120]]));
	x.fillStyle = '#a9694c'; x.fill(camino([[-178, -120], [-148, -208], [20, -208], [-6, -120]]));
	x.fillStyle = '#c9a473'; x.fillRect(-156, -124, 312, 134);
	x.fillStyle = '#f0d6a4'; x.fillRect(-156, -124, 176, 134);
	x.fillStyle = '#8a5341'; x.fill(camino([[6, -118], [76, -236], [148, -118], [132, -112], [76, -206], [22, -112]]));
	x.fillStyle = '#e6c592'; x.fill(camino([[24, -112], [76, -204], [130, -112], [130, 10], [24, 10]]));
	for (const [a, b] of [[-134, -96], [-80, -96], [-26, -96], [-134, -44], [-26, -44], [60, -160], [38, -96], [88, -96], [38, -44], [88, -44]]) { x.fillStyle = '#fff3cf'; x.fillRect(a - 4, b - 4, 38, 36); x.fillStyle = '#4a4258'; x.fillRect(a, b, 30, 28); x.fillStyle = '#ffd77a'; x.fillRect(a + 3, b + 3, 10, 22); x.fillRect(a + 17, b + 3, 10, 22); }
	x.fillStyle = '#5d3a2e'; x.fillRect(-82, -46, 34, 56);
	x.restore();
};

export const mundoNewton = () => {
	const c = createCanvas(ANCHO, ALTO), x = c.getContext('2d'), al = azar(11);
	cielo(x, ANCHO, ALTO, [[0, '#59639f'], [0.17, '#a97fa3'], [0.33, '#e8977c'], [0.46, '#f9be72'], [0.58, '#fff0b8'], [0.6, '#fff0b8']]);
	const sol = [1290, 1395];
	luz(x, sol[0], sol[1], 900, 'rgba(255,244,190,.85)', 'rgba(255,220,140,0)');
	// rayos de sol
	x.save(); x.translate(...sol);
	for (let i = 0; i < 26; i++) { const a = -Math.PI * (i + 0.5) / 26 + (al() - 0.5) * 0.05, l = 1500; x.fillStyle = `rgba(255,236,170,${0.08 + 0.08 * al()})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - 0.035) * l, Math.sin(a - 0.035) * l); x.lineTo(Math.cos(a + 0.035) * l, Math.sin(a + 0.035) * l); x.fill(); }
	x.restore();
	x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(sol[0], sol[1], 128, 0, 7); x.fill();
	// nubes
	const nubes = [[1840, 760, 430, 130, 70], [980, 430, 380, 110, 60], [2120, 1130, 300, 80, 46], [250, 260, 340, 100, 50], [1560, 250, 260, 70, 36], [900, 1120, 230, 52, 30]];
	for (const [i, n] of nubes.entries()) {
		montones(x, n[0], n[1] + 26, n[2], n[3], n[4], 38, 96, ['#f5b49a', '#de8f90', '#b87796'], 20 + i);
		montones(x, n[0] - 12, n[1] - 14, n[2] * 0.86, n[3] * 0.62, n[4], 26, 74, ['#fff6d8', '#ffe2b0', '#fccf9c'], 40 + i);
	}
	loma(x, 1560, 130, 3, '#c58f86'); loma(x, 1590, 100, 6, '#bd8a5a'); loma(x, 1625, 78, 9, '#a88a44');
	// campo
	const g = x.createLinearGradient(0, HORIZONTE, 0, ALTO); g.addColorStop(0, '#f3cd6a'); g.addColorStop(0.2, '#d3ae49'); g.addColorStop(0.5, '#93943a'); g.addColorStop(1, '#4e6a30');
	x.fillStyle = g; x.fill(camino([[0, 1622], [600, 1604], [1300, 1612], [1900, 1598], [ANCHO, 1614], [ANCHO, ALTO], [0, ALTO]]));
	// camino de tierra donde pelean
	x.fillStyle = '#e9cd8c'; x.fill(camino(curva([[0, 1900], [700, 1862], [1500, 1856], [ANCHO, 1880], [ANCHO, 2210], [1500, 2200], [700, 2216], [0, 2190]], true, 20)));
	x.fillStyle = 'rgba(166,120,60,.55)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.ellipse(al() * ANCHO, lerp(1890, 2180, al()), 40 + al() * 90, 5 + al() * 8, 0, 0, 7); x.fill(); }
	// arbustos
	for (const [i, b] of [[1150, 1650, 120, 40], [1700, 1640, 150, 44], [2260, 1650, 190, 56], [420, 1668, 170, 44]].entries()) montones(x, b[0], b[1], b[2], b[3], 40, 16, 40, ['#d6b648', '#96913a', '#5f7434'], 60 + i);
	// el manzano
	const tronco = [[150, 2010], [214, 1870], [226, 1640], [200, 1440], [120, 1270], [176, 1250], [262, 1392], [300, 1240], [352, 1232], [336, 1420], [470, 1290], [508, 1320], [370, 1500], [346, 1660], [372, 1860], [452, 2002], [360, 1972], [300, 2010], [236, 1976]];
	x.fillStyle = '#5b3c33'; x.fill(camino(curva(tronco, true, 14)));
	x.fillStyle = '#a06c46'; x.fill(camino(curva([[226, 1860], [246, 1640], [226, 1440], [262, 1420], [284, 1640], [272, 1880]], true, 14)));
	montones(x, 330, 1020, 560, 380, 210, 60, 116, ['#7c8f3c', '#55733a', '#38543a', '#2f4738'], 81);
	montones(x, 300, 930, 520, 290, 170, 34, 78, ['#e9d368', '#b9b548', '#86983c', '#5d7a38'], 82);
	const cielos = remolinos([[sol[0], sol[1], 0.9, 330], [1840, 760, -0.8, 260], [980, 430, 0.8, 240], [420, 240, -0.6, 220], [2150, 330, 0.7, 260]], [1, -0.08], 0.5, 0.0016, 4);
	const flujo = (X, Y) => {
		if (X < 960 && Y < 1420 && Y > 560 && Math.hypot((X - 320) / 1.45, Y - 1000) < 470) return ruido(X * 0.02, Y * 0.02, 5) * 3; // hojas
		if (Y < 1610) return cielos(X, Y);
		if (Y > 1850 && Y < 2220) return 0.06 * ruido(X * 0.004, Y * 0.01, 8);
		return -Math.PI / 2 + 0.5 * ruido(X * 0.012, Y * 0.012, 7); // pasto
	};
	const p = alOleo(c, flujo, {semilla: 7, capas: [{ancho: 44, largo: 130, densidad: 1.2, vibra: 18}, {ancho: 21, largo: 66, densidad: 1.7, vibra: 16}, {ancho: 9, largo: 30, densidad: 1.5, vibra: 14}]});
	// ---- lo que debe verse nítido se pinta encima, con pinceladas chiquitas
	const y = p.getContext('2d');
	const encima = (dibuja, f, capas = [{ancho: 9, largo: 24, densidad: 1.1, vibra: 13}]) => { const k = createCanvas(ANCHO, ALTO), q = k.getContext('2d'); dibuja(q); y.drawImage(alOleo(k, f, {semilla: 31, capas}), 0, 0); };
	encima((q) => {
		casaDeNewton(q, 1010, 1612, 1.25);
		for (let i = 0; i < 9; i++) { const X = 1560 + i * 104, h = 126 + 10 * Math.sin(i * 2.3); q.fillStyle = '#7b4f35'; q.fillRect(X, 1782 - h, 24, h); q.fillStyle = '#c08a58'; q.fillRect(X, 1782 - h, 10, h); }
		for (const Y of [1690, 1734]) { q.fillStyle = '#8f5f3e'; q.fillRect(1540, Y, 870, 20); q.fillStyle = '#d3a06a'; q.fillRect(1540, Y, 870, 8); }
	}, (X, Y) => (Y > 1650 ? 0 : Math.PI / 2 + 0.3 * ruido(X * 0.02, Y * 0.02, 2)));
	const am = azar(5), manzana = (px, py, r) => {
		y.fillStyle = 'rgba(40,40,30,.35)'; y.beginPath(); y.ellipse(px + 4, py + r * 0.5, r * 1.05, r * 0.9, 0, 0, 7); y.fill();
		y.fillStyle = '#8d1c2a'; y.beginPath(); y.arc(px, py, r, 0, 7); y.fill();
		y.fillStyle = '#d8332f'; y.beginPath(); y.ellipse(px - r * 0.14, py - r * 0.12, r * 0.82, r * 0.8, 0, 0, 7); y.fill();
		y.fillStyle = '#f7744f'; y.beginPath(); y.ellipse(px - r * 0.3, py - r * 0.28, r * 0.46, r * 0.42, -0.6, 0, 7); y.fill();
		y.fillStyle = '#ffe1c0'; y.beginPath(); y.ellipse(px - r * 0.42, py - r * 0.44, r * 0.18, r * 0.12, -0.7, 0, 7); y.fill();
		y.strokeStyle = '#4a2c22'; y.lineWidth = r * 0.18; y.lineCap = 'round'; y.beginPath(); y.moveTo(px, py - r * 0.75); y.quadraticCurveTo(px + r * 0.1, py - r * 1.2, px + r * 0.4, py - r * 1.4); y.stroke();
		y.fillStyle = '#7fae45'; y.beginPath(); y.ellipse(px + r * 0.72, py - r * 1.16, r * 0.42, r * 0.2, -0.4, 0, 7); y.fill();
	};
	for (let i = 0; i < 30; i++) { const a = am() * TAU, k = Math.sqrt(am()) * 0.93; manzana(330 + Math.cos(a) * 530 * k, 1030 + Math.sin(a) * 330 * k, 19 + am() * 8); }
	for (const [X, Y] of [[560, 1930], [640, 2140], [250, 2090], [770, 1900], [1740, 2170]]) manzana(X, Y, 25);
	// flores en el pasto de adelante
	for (let i = 0; i < 150; i++) { const X = am() * ANCHO, Y = lerp(2260, 2660, am()), r = 6 + am() * 8, k = ['#fff3c9', '#f7b2c0', '#ffd24d', '#c9b3ef'][Math.floor(am() * 4)]; y.fillStyle = k; for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + am(); y.beginPath(); y.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.8, r * 0.72, r * 0.5, a, 0, 7); y.fill(); } y.fillStyle = '#e0862f'; y.beginPath(); y.arc(X, Y, r * 0.42, 0, 7); y.fill(); }
	return p;
};

export const mundoEinstein = () => {
	const c = createCanvas(ANCHO, ALTO), x = c.getContext('2d'), al = azar(23);
	cielo(x, ANCHO, ALTO, [[0, '#0d1240'], [0.2, '#1b2a72'], [0.4, '#2a55a4'], [0.54, '#4fa3c4'], [0.6, '#a9e0d6']]);
	const vort = [[1560, 720, 440, 1], [640, 480, 300, -1], [2120, 1180, 240, -1], [980, 1160, 210, 1], [240, 1080, 230, 1], [2190, 330, 230, 1]];
	for (const [vi, [cx, cy, r, s]] of vort.entries()) {
		luz(x, cx, cy, r * 1.5, 'rgba(120,190,235,.38)');
		const col = ['#dff6f2', '#8fd3e8', '#4a86cf', '#fbeeb0', '#6fb6dd', '#2b4fa5', '#c9b8f0'];
		for (let b = 0; b < 7; b++) {
			const p = [], a0 = (b / 7) * TAU + vi;
			for (let i = 0; i <= 60; i++) { const t = i / 60, a = a0 + s * t * TAU * 0.95, q = r * (0.05 + 0.95 * Math.pow(t, 0.85)); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.82]); }
			x.strokeStyle = col[b]; x.lineCap = 'round';
			for (let i = 1; i < p.length; i++) { const t = i / 60; x.globalAlpha = 0.9 * Math.sin(Math.PI * Math.min(1, t + 0.12)); x.lineWidth = lerp(8, r * 0.13, t); x.beginPath(); x.moveTo(...p[i - 1]); x.lineTo(...p[i]); x.stroke(); }
			x.globalAlpha = 1;
		}
		luz(x, cx, cy, r * 0.3, 'rgba(255,250,215,.95)', 'rgba(255,240,170,0)');
	}
	// corriente larga que une los remolinos
	for (let b = 0; b < 9; b++) { x.strokeStyle = ['#bfe8ee', '#5a9ad4', '#f3e6a8', '#3466b8'][b % 4]; x.globalAlpha = 0.55; x.lineWidth = 16 + 10 * al(); x.stroke(camino(curva([[-40, 860 + b * 22], [420, 760 + b * 26], [960, 890 + b * 20], [1500, 1220 + b * 18], [2000, 1010 + b * 20], [2440, 900 + b * 24]], false, 16), false)); }
	x.globalAlpha = 1;
	luz(x, 1990, 660, 420, 'rgba(235,170,190,.45)');
	// montañas
	loma(x, 1600, 260, 13, '#3c68ad', 0.0026); loma(x, 1622, 190, 17, '#27438c', 0.003); loma(x, 1640, 110, 21, '#182a68', 0.004);
	const g = x.createLinearGradient(0, 1600, 0, ALTO); g.addColorStop(0, '#6fd0d6'); g.addColorStop(0.07, '#3a73b8'); g.addColorStop(0.3, '#2c3f92'); g.addColorStop(1, '#0c1138');
	x.fillStyle = g; x.fill(camino([[0, 1640], [700, 1622], [1500, 1634], [ANCHO, 1618], [ANCHO, ALTO], [0, ALTO]]));
	x.fillStyle = '#5a7fd0'; x.fill(camino(curva([[0, 1900], [700, 1862], [1500, 1856], [ANCHO, 1880], [ANCHO, 2210], [1500, 2200], [700, 2216], [0, 2190]], true, 20)));
	for (let i = 0; i < 90; i++) { x.fillStyle = ['rgba(170,235,245,.5)', 'rgba(28,40,110,.5)', 'rgba(130,120,220,.5)'][i % 3]; x.beginPath(); x.ellipse(al() * ANCHO, lerp(1880, 2190, al()), 40 + al() * 110, 4 + al() * 9, 0, 0, 7); x.fill(); }
	const cielos = remolinos(vort.map(([a, b, r, s]) => [a, b, s * 1.5, r * 0.62]), [1, 0.05], 0.7, 0.0015, 9);
	const flujo = (X, Y) => {
		if (Y < 1590) return cielos(X, Y);
		if (Y < 1650) return 0.3 * ruido(X * 0.01, Y * 0.01, 3);
		return 0.08 * ruido(X * 0.004, Y * 0.01, 8);
	};
	const p = alOleo(c, flujo, {semilla: 9, capas: [{ancho: 40, largo: 150, densidad: 1.1, vibra: 16}, {ancho: 19, largo: 84, densidad: 1.8, vibra: 18}, {ancho: 8, largo: 38, densidad: 1.6, vibra: 16}]});
	const y = p.getContext('2d');
	const encima = (dibuja, f) => { const k = createCanvas(ANCHO, ALTO); dibuja(k.getContext('2d')); y.drawImage(alOleo(k, f, {semilla: 33, capas: [{ancho: 10, largo: 30, densidad: 1.2, vibra: 14}]}), 0, 0); };
	// planeta con anillo
	encima((q) => {
		q.save(); q.translate(1990, 660); q.rotate(-0.32);
		const anillo = (a0, a1) => { for (const [r, w, k] of [[226, 26, '#f6d9a0'], [256, 14, '#c98a78'], [280, 14, '#f9e9c4']]) { q.strokeStyle = k; q.lineWidth = w; q.beginPath(); q.ellipse(0, 0, r, r * 0.27, 0, a0, a1); q.stroke(); } };
		anillo(Math.PI, TAU);
		q.fillStyle = '#c56f7c'; q.beginPath(); q.arc(0, 0, 142, 0, 7); q.fill();
		q.save(); q.beginPath(); q.arc(0, 0, 142, 0, 7); q.clip();
		for (const [Y, h, k] of [[-120, 40, '#f3b48e'], [-70, 34, '#e08e80'], [-28, 46, '#f8cf9f'], [30, 34, '#d97d7d'], [72, 40, '#f0a988']]) { q.fillStyle = k; q.beginPath(); q.ellipse(-20, Y, 190, h, 0, 0, 7); q.fill(); }
		q.fillStyle = 'rgba(48,24,96,.55)'; q.fill(camino([...Array.from({length: 40}, (_, i) => { const a = lerp(-0.9, 2.5, i / 39); return [Math.cos(a) * 150, Math.sin(a) * 150]; }), ...Array.from({length: 40}, (_, i) => { const a = lerp(2.5, -0.9, i / 39); return [Math.cos(a) * 122 - 34, Math.sin(a) * 122 - 34]; })]));
		q.restore();
		anillo(0, Math.PI);
		q.restore();
	}, () => -0.32);
	// cristales
	encima((q) => {
		for (const [X, Y, h, k] of [[1420, 1812, 150, 1], [1492, 1820, 96, 1.1], [2230, 1870, 260, 1], [2130, 1860, 150, 0.9], [2330, 1880, 180, 1.1], [180, 1840, 190, 1], [270, 1846, 120, 1], [700, 1806, 110, 1]]) {
			q.fillStyle = '#43a9d6'; q.fill(camino([[X - 32 * k, Y], [X - 24 * k, Y - h * 0.76], [X, Y - h], [X + 4, Y]]));
			q.fillStyle = '#e2fffa'; q.fill(camino([[X - 22 * k, Y - h * 0.16], [X - 17 * k, Y - h * 0.74], [X - 5, Y - h * 0.9], [X - 8, Y - 8]]));
			q.fillStyle = '#2a55b4'; q.fill(camino([[X, Y], [X, Y - h], [X + 26 * k, Y - h * 0.7], [X + 34 * k, Y]]));
		}
	}, () => -Math.PI / 2);
	// estrellas: anillos de pinceladas alrededor de una luz
	const ae = azar(41), sitios = [[270, 380, 1.1], [520, 80, 0.7], [760, 70, 1], [1080, 330, 0.9], [1860, 300, 1.2], [1330, 180, 0.7], [90, 640, 0.9], [830, 820, 0.8], [1120, 960, 0.7], [1940, 1000, 0.9], [1290, 1230, 0.8], [660, 1330, 0.7], [420, 1240, 0.6], [1790, 1290, 0.7], [2330, 720, 0.8], [1700, 90, 0.6], [2010, 100, 0.7], [70, 180, 0.6], [2300, 980, 0.6], [1120, 640, 0.55]];
	for (const [X, Y, e] of sitios) {
		luz(y, X, Y, 120 * e, 'rgba(255,240,170,.75)');
		y.lineCap = 'round';
		for (const [r, n, w, k] of [[72, 17, 9, '#f3d36b'], [52, 13, 10, '#ffe88f'], [32, 9, 11, '#fff4bd']]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + ae() * 0.3, q = r * e * (0.9 + 0.2 * ae()); y.strokeStyle = ae() < 0.25 ? '#fffbe2' : k; y.lineWidth = w * e * (0.55 + 0.7 * ae()); y.beginPath(); y.arc(X, Y, q, a, a + 0.16 + 0.2 * ae()); y.stroke(); }
		y.fillStyle = '#fffdf0'; y.beginPath(); y.arc(X, Y, 18 * e, 0, 7); y.fill();
	}
	// polvo de estrellas
	for (let i = 0; i < 420; i++) { const X = ae() * ANCHO, Y = ae() * 1560; y.fillStyle = `rgba(255,252,230,${0.35 + 0.6 * ae()})`; y.beginPath(); y.arc(X, Y, 1.5 + ae() * 3, 0, 7); y.fill(); }
	return p;
};

/** borde quebrado donde chocan los dos mundos: x del corte para cada altura */
export const grieta = (Y, t = 0) => {
	const f = Y / 150, i = Math.floor(f), u = f - i, q = (k) => ((k & 1) ? 1 : -1) * (26 + 46 * Math.abs(ruido(k * 3.7, 1.3, 77)));
	return lerp(q(i), q(i + 1), u) + 10 * ruido(Y * 0.05, t * 3, 5);
};
/** la arena: Newton a la izquierda, Einstein a la derecha y la grieta en medio */
export const arena = (n, e, corrida = 330) => {
	const c = createCanvas(ANCHO, ALTO), x = c.getContext('2d');
	x.drawImage(e, 0, 0);
	const b = []; for (let Y = -20; Y <= ALTO + 20; Y += 10) b.push([ANCHO / 2 + grieta(Y), Y]);
	x.save(); x.clip(camino([[-10, -20], ...b, [-10, ALTO + 20]])); x.drawImage(n, -corrida, 0); x.restore();
	return c;
};
