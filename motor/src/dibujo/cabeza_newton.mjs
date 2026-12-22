// La cabeza de Newton: cara larga y seria, nariz fina, melena larga con raya en medio.
// (0,0) es el centro de la cara. giro: 1 = tres cuartos a la derecha, 0 = de frente, -1 = a la izquierda.
import {forma, grupo, trazo, tubo, curva, pincel} from './tinta.mjs';
import {ojo, boca} from './cara.mjs';
import {lerp, limita, ruido} from './mate.mjs';

export const N = {
	piel: '#f3cba9', pielS: '#d99a7c', linea: '#8a4a3a',
	pelo: '#b9aba0', peloS: '#85756e', peloL: '#e4dacd', peloT: '#4b3b3f',
	ceja: '#4f4043',
};

/** un mechón: tubo que se afina, con la punta que vuela */
export const mechon = (pts, ancho, vuela = [0, 0], fase = 0, onda = 0, nace = 0.03) => {
	const n = pts.length - 1;
	const e = pts.map(([a, b], i) => {
		const t = i / n, k = Math.pow(t, 1.6);
		return [a + vuela[0] * k + onda * k * Math.sin(fase + t * 4.2), b + vuela[1] * k + onda * 0.5 * k * Math.cos(fase * 1.3 + t * 3.6)];
	});
	const t = tubo(e, (t) => Math.max(1.4, ancho * Math.pow(Math.sin(Math.PI * Math.min(0.5, nace + t * 1.25)), 0.85) * Math.pow(1 - Math.pow(t, 2.5), 0.9)), {puntaA: 0.9, puntaB: 0.4, paso: 6});
	return {pts: t.poli, lista: true, eje: t.eje, ancho};
};
/** rayitas que siguen el mechón */
export const hebras = (x, m, color, n = 2, grosor = 3) => {
	const e = m.eje, L = e.length;
	for (let k = 0; k < n; k++) {
		const lado = n === 1 ? 0.1 : lerp(-0.42, 0.42, k / (n - 1)), a = Math.floor(L * (0.1 + 0.07 * k)), b = Math.floor(L * (0.8 - 0.1 * ((k * 7) % 3)));
		const p = [];
		for (let i = a; i < b; i += 3) {
			const q = e[Math.min(L - 1, i + 1)], w = e[Math.max(0, i - 1)], dx = q[0] - w[0], dy = q[1] - w[1], l = Math.hypot(dx, dy) || 1;
			const r = m.ancho * (1 - Math.pow(i / L, 3)) * lado;
			p.push([e[i][0] - (dy / l) * r, e[i][1] + (dx / l) * r]);
		}
		if (p.length > 2) trazo(x, p, {grosor, color, semilla: 50 + k, paso: 8});
	}
};

const espejo = (p) => p.map(([a, b, c]) => (c ? [-a, b, c] : [-a, b]));

/** parte: 'todo' (cabeza sola), 'atras' (solo la melena que va detrás del cuerpo) o 'frente' (lo demás) */
export const cabezaNewton = (x, c = {}, vuela = [0, 0], fase = 0, parte = 'todo') => {
	const g = c.giro ?? 1, k = Math.abs(g), s = g < 0 ? -1 : 1;
	const {abre = 0.92, enojo = 0.45, mira = [0, 0], cejas = 0, bocaAbre = 0, bocaAncho = 46, sonrisa = -0.15, dientes = 'arriba', sorpresa = 0} = c;
	const luz0 = pincel.luz;
	x.save();
	x.scale(s, 1);
	pincel.luz = [luz0[0] * s, luz0[1]];
	const V = [vuela[0] * s, vuela[1]];
	const M = (f, t) => lerp(f, t, k);
	const pelo = {color: N.pelo, sombra: N.peloS, sombraD: 9, grosor: 6, tinta: N.peloT};
	const m = (pts, w, i, o = 5) => mechon(pts.map(([a, b, a2, b2]) => [M(a2 ?? a, a), b]), w, V, fase + i * 1.3, o);

	// ---- melena de atrás: cae hasta los hombros y termina en rizos
	const hondos = [
		m([[10, -110, 20], [66, -40, 76], [80, 60, 86], [74, 130, 82], [94, 172, 98], [76, 196, 80]], 35, 2),
		m([[-14, -110, -20], [-84, -40, -80], [-98, 60, -88], [-90, 136, -80], [-114, 180, -100], [-92, 206, -80]], 40, 4),
		m([[0, -70, 0], [-30, 20, -20], [-50, 100, -36], [-42, 156, -30], [-60, 190, -46], [-38, 208, -28]], 42, 5),
		m([[0, -70, 0], [26, 30, 20], [36, 100, 34], [28, 150, 28], [44, 186, 46], [26, 202, 28]], 38, 6),
	];
	const orilla = [
		m([[24, -112, 34], [84, -100, 96], [108, -30, 116], [100, 52, 112], [118, 104, 130], [122, 138, 132], [102, 158, 112]], 33, 1),
		m([[-26, -112, -34], [-96, -98, -100], [-124, -20, -116], [-118, 62, -112], [-142, 112, -134], [-142, 148, -132], [-118, 166, -110]], 37, 3),
	];
	const oscuro = {...pelo, color: N.peloS, sombra: '#6d5e5a'};
	if (parte !== 'frente') { grupo(x, hondos, oscuro); for (const q of hondos) hebras(x, q, '#5c4c4c', 2, 3.2); }
	if (parte === 'atras') { pincel.luz = luz0; x.restore(); return; }
	grupo(x, orilla, oscuro);
	for (const q of orilla) hebras(x, q, '#5c4c4c', 2, 3.2);

	// ---- cara larga, pómulos marcados y barbilla fuerte
	const cara = [
		[M(0, 2), -128], [M(46, 48), -116], [M(70, 70), -76], [M(74, 73), -38], [M(70, 62), -12], [M(73, 74), 12], [M(64, 62), 46], [M(48, 55), 82], [M(30, 52), 116], [M(16, 36), 130], [M(0, 14), 131], [M(-16, -4), 128], [M(-30, -22), 114], [M(-48, -46), 84], [M(-64, -72), 44], [M(-73, -82), -10], [M(-70, -78), -76], [M(-46, -48), -116],
	];
	forma(x, cara, {color: N.piel, sombra: N.pielS, sombraD: 15, grosor: 6.4, semilla: 2, interior: () => {
		x.fillStyle = 'rgba(214,92,80,.17)';
		x.beginPath(); x.ellipse(M(-42, -36), 36, 22, 13, -0.2, 0, 7); x.fill();
		x.beginPath(); x.ellipse(M(42, 60), 34, M(22, 11), 12, 0.2, 0, 7); x.fill();
		x.fillStyle = 'rgba(150,80,90,.18)';
		x.beginPath(); x.ellipse(M(0, 22), -130, 84, 42, 0, 0, 7); x.fill();
	}});
	// pómulos hundidos, arrugas y barbilla partida
	trazo(x, [[M(-54, -62), 36], [M(-44, -44), 54], [M(-38, -31), 80]], {grosor: 4, color: N.linea, semilla: 11});
	if (k < 0.5) trazo(x, [[54, 36], [44, 54], [38, 80]], {grosor: 4, color: N.linea, semilla: 11});
	trazo(x, [[M(1, 25), 108], [M(2, 27), 121]], {grosor: 4.4, color: N.linea, semilla: 12});
	trazo(x, [[M(-26, -12), -82], [M(0, 20), -86], [M(24, 46), -81]], {grosor: 2.8, color: N.linea, semilla: 26});

	// ---- cortina de pelo del lado de allá: va detrás de la nariz
	const rx = M(0, 20);
	const der = [
		m([[rx + 1, -104, 1], [28, -132, 38], [74, -120, 74], [100, -62, 98], [98, 20, 96], [104, 84, 104], [120, 128, 118], [104, 162, 100]], 27, 7),
		m([[rx, -106, 0], [20, -130, 32], [58, -122, 62], [86, -78, 86], [90, -20, 90], [92, 30, 90], [100, 66, 96]], 18, 8, 3),
	];
	grupo(x, der, pelo);
	for (const q of der) { hebras(x, q, N.peloT, 2, 3); hebras(x, q, N.peloL, 1, 4.2); }

	// ---- ojos
	const ox = M(35, 29), dx = M(0, 24), oy = -16;
	const o = {abre: abre * (1 + sorpresa * 0.32), enojo, mira: [mira[0] * s, mira[1]], iris: '#4d6b86', piel: N.piel, bolsa: 0.9, linea: N.linea, pupila: 1 - sorpresa * 0.3, abajo: c.abajo ?? 0, feliz: c.feliz, mareado: c.mareado, fase};
	ojo(x, dx - ox - M(0, 6), oy, M(40, 40), 29, {...o, lado: -1, semilla: 13});
	ojo(x, dx + ox + M(0, 1), oy - 1, M(40, 27), 28, {...o, lado: 1, semilla: 14});

	// ---- cejas: finas, arqueadas y muy serias
	const cy = -46 - cejas * 12 - sorpresa * 12, e = enojo * 15;
	const cej = {color: N.ceja, grosor: 15, paso: 4};
	const perf = (inv) => (t) => { const u = inv ? 1 - t : t; return Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12)), 0.7) * (0.5 + 0.7 * u); };
	trazo(x, [[dx - ox - M(27, 34), cy + 8 - e * 0.3], [dx - ox - M(8, 14), cy - 7 - e * 0.2], [dx - ox + M(19, 13), cy + 3 + e]], {...cej, perfil: perf(false), semilla: 15});
	trazo(x, [[dx + ox - M(19, 13), cy + 3 + e], [dx + ox + M(8, 4), cy - 7 - e * 0.2], [dx + ox + M(27, 17), cy + 7 - e * 0.3]], {...cej, perfil: perf(true), semilla: 16});
	if (enojo > 0.45) {
		trazo(x, [[dx - M(6, 3), cy + 2], [dx - M(4, 1), cy + 20]], {grosor: 3.6, color: N.linea, semilla: 17});
		trazo(x, [[dx + M(6, 9), cy + 2], [dx + M(4, 8), cy + 20]], {grosor: 3.6, color: N.linea, semilla: 18});
	}

	// ---- nariz larga y aguileña
	const nx = M(0, 31);
	forma(x, [[M(-1, 22), -22], [M(9, 33), -22], [M(9, 36), -8], [M(11, 44), 8], [M(15, 60), 23], [M(18, 78), 40], [M(14, 74), 53], [M(0, 54), 59], [M(-14, 35), 56], [M(-18, 24), 46], [M(-11, 25), 12]], {color: N.piel, grosor: 0, semilla: 19, paso: 4});
	if (k > 0.35) forma(x, [[72, 45], [70, 54], [54, 58], [38, 57], [50, 52]], {color: N.pielS, grosor: 0, semilla: 28, paso: 4});
	else forma(x, [[8, -18], [13, 10], [17, 40], [10, 54], [2, 56], [8, 44], [6, 12]], {color: N.pielS, grosor: 0, semilla: 28, paso: 4});
	if (k > 0.35) {
		trazo(x, [[M(9, 32), -24], [M(9, 36), -10], [M(11, 46), 5], [M(15, 60), 18], [M(18, 74), 31], [M(18, 80), 42], [M(14, 74), 54], [M(4, 58), 58], [M(-4, 42), 59]], {grosor: 6.4, puntas: [0.15, 0.3], semilla: 20, paso: 4});
		trazo(x, [[nx - 6, 40], [nx - 12, 50], [nx - 2, 58]], {grosor: 5, semilla: 21, paso: 4});
		trazo(x, [[nx + 13, 47], [nx + 22, 45], [nx + 28, 50]], {grosor: 5, semilla: 27, paso: 4});
	} else {
		trazo(x, [[-9, -24], [-14, 10], [-18, 40], [-12, 53], [0, 58], [13, 53], [17, 42]], {grosor: 5.4, puntas: [0, 0.4], semilla: 20, paso: 4});
	}

	// ---- boca
	boca(x, M(0, 29), 84, {abre: bocaAbre, ancho: M(bocaAncho + 6, bocaAncho), sonrisa, dientes, ladea: c.ladea ?? 0, alto: 46, sacaLengua: c.sacaLengua, semilla: 22});
	if (bocaAbre < 0.1) trazo(x, [[M(-13, 17), 99], [M(11, 38), 99]], {grosor: 3, color: N.linea, semilla: 23});
	if (c.bigote) {
		// el bigote que le pinta Einstein con plumón
		const b = {grosor: 13, color: '#23181f', paso: 4};
		trazo(x, [[M(2, 32), 69], [M(-18, 12), 65], [M(-36, -6), 75], [M(-44, -14), 62]], {...b, perfil: (t) => 1.1 - t, semilla: 24});
		trazo(x, [[M(2, 32), 69], [M(20, 46), 66], [M(36, 58), 74], [M(44, 66), 63]], {...b, perfil: (t) => 1.1 - t, semilla: 25});
	}
	if (c.encima) c.encima(x, M);

	// ---- cortina de pelo del lado de acá
	const izq = [
		m([[rx - 1, -104, -1], [-28, -138, -18], [-76, -126, -72], [-106, -66, -104], [-106, 14, -102], [-110, 84, -106], [-130, 134, -124], [-110, 172, -104]], 34, 9),
		m([[rx, -106, 0], [-22, -134, -14], [-60, -124, -58], [-92, -74, -92], [-92, 0, -94], [-88, 60, -92], [-106, 104, -108], [-92, 134, -94]], 25, 10),
		m([[rx + 1, -108, 1], [-10, -130, -4], [-42, -126, -42], [-72, -92, -78], [-82, -44, -90], [-82, 4, -92], [-90, 34, -98]], 18, 11, 3),
	];
	grupo(x, izq, pelo);
	for (const q of izq) { hebras(x, q, N.peloT, 3, 3); hebras(x, q, N.peloL, 1, 5); }
	pincel.luz = luz0;
	x.restore();
};
