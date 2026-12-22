// La cabeza de Einstein: pelo blanco que explota, bigotón, cejas de escoba y ojos bondadosos (y traviesos).
// (0,0) es el centro de la cara. giro: 1 = tres cuartos a la derecha, 0 = de frente, -1 = a la izquierda.
import {forma, grupo, trazo, pincel} from './tinta.mjs';
import {ojo, boca} from './cara.mjs';
import {mechon, hebras} from './cabeza_newton.mjs';
import {lerp, rad, azar} from './mate.mjs';

export const E = {
	piel: '#efbf97', pielS: '#cb8f6d', linea: '#8a4b34',
	pelo: '#f8f7f1', peloS: '#c3ccd8', peloM: '#dfe4ea', peloT: '#33303f', hebra: '#8f9aab',
	bigote: '#e3e3e2', bigoteS: '#a5acb8', ceja: '#b9bcc4',
};

export const cabezaEinstein = (x, c = {}, vuela = [0, 0], fase = 0) => {
	const g = c.giro ?? 1, k = Math.abs(g), s = g < 0 ? -1 : 1;
	const {abre = 0.95, enojo = 0.1, mira = [0, 0], cejas = 0, bocaAbre = 0, bocaAncho = 48, sonrisa = 0.3, dientes = 'arriba', sorpresa = 0, carga = 0} = c;
	const luz0 = pincel.luz;
	x.save();
	x.scale(s, 1);
	pincel.luz = [luz0[0] * s, luz0[1]];
	const V = [vuela[0] * s, vuela[1]];
	const M = (f, t) => lerp(f, t, k);
	const pelo = {color: E.pelo, sombra: E.peloS, sombraD: 8, grosor: 6, tinta: E.peloT};

	// un penacho: nace en el borde del cráneo y sale volando hacia `ang`, con la punta que se dobla
	const penacho = (ang, r0, l, w, dobla, i) => {
		const a = rad(ang), b = rad(ang + dobla * 0.5), d = rad(ang + dobla);
		const L = l * (1 + carga * 0.35 + 0.05 * Math.sin(fase * 1.7 + i * 2.1));
		const cx = M(0, -8), cy = -26;
		const p0 = [cx + Math.cos(a) * r0 * M(1, 0.98), cy + Math.sin(a) * r0 * 0.96];
		const p1 = [p0[0] + Math.cos(a) * L * 0.36, p0[1] + Math.sin(a) * L * 0.36];
		const p2 = [p1[0] + Math.cos(b) * L * 0.34, p1[1] + Math.sin(b) * L * 0.34];
		const p3 = [p2[0] + Math.cos(d) * L * 0.34, p2[1] + Math.sin(d) * L * 0.34];
		return mechon([p0, p1, p2, p3], w, V, fase + i * 1.9, 4, 0.2);
	};
	const al = azar(77);
	const corona = (desde, hasta, n, r0, l, w, sem) => Array.from({length: n}, (_, i) => {
		const t = i / (n - 1), ang = lerp(desde, hasta, t);
		// a los lados el pelo se cae un poco; arriba se para
		const lado = Math.cos(rad(ang));
		return penacho(ang + (al() - 0.5) * 9, r0, l * (0.84 + 0.36 * al()) * (1 + 0.18 * Math.abs(lado)), w * (0.85 + 0.3 * al()), lado * 48 + (al() - 0.5) * 56, sem + i);
	});

	// ---- pelo de atrás
	const atras = corona(M(24, 18), M(-204, -212), 17, 66, 88, 25, 0);
	forma(x, [[M(0, -8), -128], [M(84, 72), -92], [M(100, 84), -20], [M(84, 60), 44], [M(-84, -84), 50], [M(-104, -114), -20], [M(-86, -96), -96]], {color: E.peloM, grosor: 6, tinta: E.peloT, semilla: 3});
	grupo(x, atras, {...pelo, color: E.peloM, sombra: '#aab6c6'});
	for (const q of atras) hebras(x, q, E.hebra, 2, 3);

	// ---- oreja
	const oreja = (ex, l) => {
		forma(x, [[ex - 12 * l, -20], [ex - 24 * l, -10], [ex - 26 * l, 12], [ex - 16 * l, 32], [ex - 2 * l, 30], [ex + 6 * l, 0]], {color: E.piel, sombra: E.pielS, sombraD: 6, grosor: 5.4, semilla: 6, paso: 5});
		trazo(x, [[ex - 14 * l, -10], [ex - 18 * l, 6], [ex - 8 * l, 16]], {grosor: 3.4, color: E.linea, semilla: 7});
	};
	oreja(M(-80, -80), 1);
	if (k < 0.6) oreja(80, -1);

	// ---- cara redonda con cachetes
	const cara = [
		[M(0, 4), -112], [M(50, 52), -102], [M(78, 74), -66], [M(84, 78), -34], [M(82, 70), -10], [M(84, 78), 16], [M(76, 74), 48], [M(60, 64), 86], [M(34, 42), 113], [M(0, 8), 121], [M(-34, -30), 112], [M(-60, -62), 84], [M(-76, -80), 40], [M(-85, -89), -12], [M(-78, -82), -66], [M(-50, -48), -102],
	];
	forma(x, cara, {color: E.piel, sombra: E.pielS, sombraD: 15, grosor: 6.4, semilla: 2, interior: () => {
		x.fillStyle = 'rgba(222,92,74,.24)';
		x.beginPath(); x.ellipse(M(-46, -38), 32, 25, 15, -0.15, 0, 7); x.fill();
		x.beginPath(); x.ellipse(M(46, 64), 32, M(25, 12), 14, 0.15, 0, 7); x.fill();
		x.fillStyle = 'rgba(120,90,130,.16)';
		x.beginPath(); x.ellipse(M(0, 8), -108, 88, 40, 0, 0, 7); x.fill();
	}});
	// arrugas de la frente (suben con la sorpresa) y patas de gallo
	const f = -cejas * 5 - sorpresa * 6;
	for (const [i, q] of [[-38, 40, -76, 5], [-30, 34, -64, 4], [-34, 36, -88, 4]].entries()) trazo(x, [[M(q[0], q[0] + 14), q[2] + f], [M(0, 16), q[2] - q[3] + f], [M(q[1], q[1] + 16), q[2] + f]], {grosor: 3, color: E.linea, semilla: 60 + i});
	trazo(x, [[M(-66, -58), -10], [M(-76, -70), -16]], {grosor: 3, color: E.linea, semilla: 64});
	trazo(x, [[M(-66, -58), -2], [M(-77, -71), 2]], {grosor: 3, color: E.linea, semilla: 65});
	// línea de la sonrisa
	trazo(x, [[M(-34, -10), 26], [M(-50, -30), 48], [M(-48, -30), 70]], {grosor: 3.8, color: E.linea, semilla: 66});
	if (k < 0.6) trazo(x, [[34, 26], [50, 48], [48, 70]], {grosor: 3.8, color: E.linea, semilla: 67});

	// ---- ojos
	const ox = M(35, 29), dx = M(0, 23), oy = -14;
	const o = {abre: abre * (1 + sorpresa * 0.32), enojo, mira: [mira[0] * s, mira[1]], iris: '#6e4322', piel: E.piel, bolsa: 1.15, linea: E.linea, pupila: 1 - sorpresa * 0.3, abajo: c.abajo ?? 0.1, feliz: c.feliz, mareado: c.mareado, fase};
	ojo(x, dx - ox - M(0, 6), oy, M(39, 39), 32, {...o, lado: -1, semilla: 13});
	ojo(x, dx + ox + M(0, 1), oy - 1, M(39, 27), 31, {...o, lado: 1, semilla: 14});

	// ---- cejas de escoba
	const cy = -46 - cejas * 12 - sorpresa * 13, en = enojo * 13;
	const ceja = (cx, l, w, sem) => {
		const p = [];
		for (let i = 0; i < 6; i++) {
			const t = i / 5, px = cx + l * lerp(-w * 0.5, w * 0.5, t), py = cy + lerp(en + 3, -en * 0.35 + 5, t) - Math.sin(Math.PI * t) * 8;
			const a = rad(l > 0 ? lerp(-74, -8, t) : lerp(-106, -172, t)), q = 17 + 5 * Math.sin(i * 2.4 + sem);
			p.push(mechon([[px, py + 5], [px + Math.cos(a) * q * 0.6, py + Math.sin(a) * q * 0.6], [px + Math.cos(a) * q * 1.15, py + Math.sin(a) * q * 0.9]], 8.5, [0, 0], 0, 0, 0.3));
		}
		grupo(x, p, {color: E.ceja, sombra: '#80858f', sombraD: 4, grosor: 4.8, tinta: E.peloT});
	};
	ceja(dx - ox - M(0, 8), -1, 42, 1);
	ceja(dx + ox + M(0, 0), 1, M(42, 26), 2);

	// ---- boca (debajo del bigote)
	const bx = M(0, 26);
	boca(x, bx, 86, {abre: bocaAbre, ancho: bocaAncho, sonrisa, dientes, alto: 44, sacaLengua: c.sacaLengua, ladea: c.ladea ?? 0, semilla: 22});

	// ---- nariz de papa
	forma(x, [[M(-8, 20), -20], [M(8, 32), -20], [M(9, 37), 0], [M(18, 58), 14], [M(24, 66), 30], [M(18, 58), 46], [M(0, 38), 50], [M(-18, 18), 46], [M(-24, 11), 30], [M(-16, 19), 14], [M(-9, 20), 0]], {color: E.piel, grosor: 0, semilla: 19, paso: 4});
	if (k > 0.35) {
		forma(x, [[62, 26], [62, 38], [50, 48], [32, 49], [46, 42]], {color: E.pielS, grosor: 0, semilla: 28, paso: 4});
		trazo(x, [[31, -22], [34, -6], [43, 7], [58, 12], [68, 24], [65, 39], [52, 49], [36, 51]], {grosor: 6.4, puntas: [0.15, 0.3], semilla: 20, paso: 4});
		trazo(x, [[16, 30], [11, 41], [22, 49]], {grosor: 5, semilla: 21, paso: 4});
	} else {
		trazo(x, [[-10, -18], [-12, 6], [-24, 22], [-24, 38], [-12, 48], [0, 50], [12, 48], [24, 38], [24, 24]], {grosor: 5.6, puntas: [0, 0.35], semilla: 20, paso: 4});
		trazo(x, [[-9, 42], [-4, 38]], {grosor: 5, semilla: 27}); trazo(x, [[9, 42], [4, 38]], {grosor: 5, semilla: 28});
	}

	// ---- el bigotón
	const by = 69 - bocaAbre * 5 - (sonrisa > 0 ? sonrisa * 2 : 0), ab = 1 + bocaAbre * 0.08;
	const big = [];
	const lado = (l, ancho, n, sem) => {
		for (let i = n - 1; i >= 0; i--) {
			const t = i / (n - 1), px = bx + l * ancho * (0.1 + 0.62 * t) * ab, py = by - 7 + t * 5;
			const a = rad(l > 0 ? lerp(78, 16, t) : lerp(102, 164, t)), q = 27 + 4 * Math.sin(i * 2.7 + sem);
			big.push(mechon([[px - l * 5, py - 7], [px + Math.cos(a) * q * 0.5, py + Math.sin(a) * q * 0.5], [px + Math.cos(a + l * -0.25) * q, py + Math.sin(a + l * -0.25) * q]], 13, [V[0] * 0.1, V[1] * 0.1], 0, 0, 0.3));
		}
	};
	lado(-1, M(56, 58), 6, 1);
	lado(1, M(56, 40), 6, 2);
	const cuerpo = {pts: [[bx, by - 13], [bx + M(26, 22), by - 13], [bx + M(44, 34), by - 1], [bx + M(40, 30), by + 10], [bx, by + 9], [bx - M(40, 42), by + 10], [bx - M(44, 46), by - 1], [bx - M(26, 27), by - 13]], semilla: 40, paso: 5};
	grupo(x, [cuerpo, ...big], {color: E.bigote, sombra: E.bigoteS, sombraD: 5, grosor: 5.4, tinta: E.peloT});
	for (const [i, q] of big.entries()) if (i % 2 === 0) hebras(x, q, '#7d8593', 1, 3);
	trazo(x, [[bx + 1, by - 8], [bx - 1, by + 6]], {grosor: 4, color: '#7d8593', semilla: 41});

	if (c.encima) c.encima(x, M);

	// ---- pelo de adelante: nace alto en la frente y se va para atrás
	const frente = corona(M(-14, -36), M(-166, -178), 13, 78, 72, 21, 30);
	const patilla = [penacho(M(-184, -190), 82, 62, 20, 60, 50), penacho(M(-198, -204), 80, 50, 17, 70, 51)];
	if (k < 0.6) patilla.push(penacho(4, 82, 62, 20, -60, 52), penacho(18, 80, 50, 17, -70, 53));
	grupo(x, [...patilla, ...frente], pelo);
	for (const q of frente) { hebras(x, q, E.hebra, 2, 2.8); }
	pincel.luz = luz0;
	x.restore();
};
