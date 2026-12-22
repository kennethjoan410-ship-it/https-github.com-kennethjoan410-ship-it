// Esqueleto y ropa. Todo se dibuja mirando a la derecha; para mirar a la izquierda se voltea como un espejo.
// C = lado de acá (más cerca de quien mira), L = lado de allá.
import {Path2D} from '@napi-rs/canvas';
import {forma, grupo, trazo, tubo, curva, camino, pincel, tiembla} from './tinta.mjs';
import {mano} from './manos.mjs';
import {cabezaNewton, N} from './cabeza_newton.mjs';
import {cabezaEinstein, E} from './cabeza_einstein.mjs';
import {codo, entre, suma, resta, por, unidad, gira, lerp, limita, angulo, dist, ruido, TAU} from './mate.mjs';

export const MEDIDAS = {
	newton: {pierna: 300, pie: 28, torso: 214, brazo: 118, antebrazo: 112, hombro: 60, pelvis: 26, cuello: 20, cabeza: [6, -112], mano: 1.04, tamCab: 0.94},
	einstein: {pierna: 246, pie: 28, torso: 200, brazo: 112, antebrazo: 104, hombro: 62, pelvis: 30, cuello: 14, cabeza: [8, -106], mano: 1.04, tamCab: 0.95},
};

/** pose neutra: los números son distancias en unidades del dibujo */
export const NEUTRA = {
	cad: [0, 0], lean: 0.05, curva: 0.05, giro: 0,
	hC: [0, 0], hL: [0, 0],
	manoC: [-34, 168], manoL: [78, 166], rotC: 0, rotL: 0, formaC: 'relajada', formaL: 'relajada', codoC: 1, codoL: 1,
	pieC: [-48, 0], pieL: [40, 0], rotPC: 0, rotPL: 0, rodC: -1, rodL: -1,
	cab: [0, 0], rotCab: 0, cara: {giro: 1}, frente: '',
};

export const esqueleto = (p, d) => {
	const cad = [p.cad[0], -d.pierna - d.pie + p.cad[1]];
	const ar = [Math.sin(p.lean), -Math.cos(p.lean)];
	const cuello = suma(cad, por(ar, d.torso));
	const med = suma(entre(cad, cuello, 0.5), por([-ar[1], ar[0]], -p.curva * d.torso));
	const B = (u) => { const a = entre(cad, med, u), b = entre(med, cuello, u); return entre(a, b, u); };
	const T = (u, v) => {
		const q = B(limita(u, -0.2, 1.1)), w = 0.02, a = B(u - w), b = B(u + w), t = unidad(resta(b, a));
		return [q[0] - t[1] * v, q[1] + t[0] * v];
	};
	const hombroC = suma(T(0.88, -d.hombro), p.hC), hombroL = suma(T(0.89, d.hombro * 0.86), p.hL), pecho = T(0.88, 0);
	const mC = suma(pecho, p.manoC), mL = suma(pecho, p.manoL);
	const bC = codo(hombroC, mC, d.brazo, d.antebrazo, p.codoC), bL = codo(hombroL, mL, d.brazo, d.antebrazo, p.codoL);
	const caderaC = [cad[0] - d.pelvis, cad[1] + 4], caderaL = [cad[0] + d.pelvis * 0.9, cad[1] + 2];
	const tC = [p.pieC[0], p.pieC[1] - d.pie], tL = [p.pieL[0], p.pieL[1] - d.pie];
	const l1 = d.pierna * 0.5, l2 = d.pierna * 0.52;
	const pC = codo(caderaC, tC, l1, l2, p.rodC), pL = codo(caderaL, tL, l1, l2, p.rodL);
	return {cad, cuello, T, pecho, hombroC, hombroL, codoC: bC.codo, manoC: bC.mano, codoL: bL.codo, manoL: bL.mano, caderaC, caderaL, rodC: pC.codo, tobC: pC.mano, rodL: pL.codo, tobL: pL.mano};
};

const normalesEje = (e) => e.map((_, i) => { const a = e[Math.max(0, i - 1)], b = e[Math.min(e.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
const redondo = (c, r) => { const q = new Path2D(); q.arc(c[0], c[1], Math.max(0.1, r), 0, TAU); return q; };
/**
 * Brazo o pierna. Se arma con tres piezas (antes del codo, el codo y después del codo) que se pintan
 * juntas: primero toda la tinta y luego todo el color. Así nunca salen nudos ni líneas de más,
 * por muy doblado que esté.
 * nudo: dónde está el codo o la rodilla · centro: hacia dónde queda el cuerpo (de ese lado no se marca el hombro)
 */
export const miembro = (x, eje, R, o = {}) => {
	const {color, sombra, sombraD = 9, grosor = 6, semilla = 4, tinta = pincel.tinta, interior, nudo, centro, ini = 0.16, tapaFin = false, pliegue = 1} = o;
	const e = tiembla(curva(eje, false, 3.6), pincel.tiembla * 0.8, semilla), m = e.length - 1, n = normalesEje(e);
	const rad = typeof R === 'function' ? R : (t) => lerp(R[0], R[1], t);
	let k = Math.round(m / 2);
	if (nudo) { let d0 = 1e9; for (let i = 0; i <= m; i++) { const d = dist(e[i], nudo); if (d < d0) { d0 = d; k = i; } } }
	const [lx, ly] = pincel.luz, g = grosor * pincel.grosor;
	// ancho de la tinta: gorda del lado de la sombra, y nace de a poquito junto al hombro
	const w = (i, l) => { const luz = (n[i][0] * l * lx + n[i][1] * l * ly + 1) / 2; return g * lerp(1, 0.52, luz) * limita((i / m) / ini + 0.02); };
	const banda = (i0, i1, f) => { const A = [], B = []; for (let i = i0; i <= i1; i++) { const r = rad(i / m), a = r + f(i, 1), b = r + f(i, -1); A.push([e[i][0] + n[i][0] * a, e[i][1] + n[i][1] * a]); B.push([e[i][0] - n[i][0] * b, e[i][1] - n[i][1] * b]); } return camino([...A, ...B.reverse()]); };
	const s = Math.min(3, Math.floor(m / 6)), tr = [[0, Math.min(m, k + s)], [Math.max(0, k - s), m]];
	const fuera = (i, l) => w(i, l) * 0.6, dentro = (i, l) => -w(i, l) * 0.42;
	const medio = (i) => (w(i, 1) + w(i, -1)) / 2;
	const tintas = [banda(...tr[0], fuera), banda(...tr[1], fuera), redondo(e[k], rad(k / m) + medio(k) * 0.55)], colores = [banda(...tr[0], dentro), banda(...tr[1], dentro), redondo(e[k], rad(k / m) - medio(k) * 0.45), redondo(e[0], rad(0))];
	if (tapaFin) { tintas.push(redondo(e[m], rad(1) + medio(m) * 0.55)); colores.push(redondo(e[m], rad(1) - medio(m) * 0.45)); }
	// tinta por encima del hombro, solo del lado de afuera
	x.fillStyle = tinta;
	for (const q of tintas) x.fill(q);
	if (centro) {
		const r = rad(0), pa = suma(e[0], por(n[0], r)), pb = suma(e[0], por(n[0], -r)), l = dist(pa, centro) > dist(pb, centro) ? 1 : -1, a0 = Math.atan2(n[0][1] * l, n[0][0] * l);
		const at = Math.atan2(-(e[Math.min(4, m)][1] - e[0][1]), -(e[Math.min(4, m)][0] - e[0][0])), giro = Math.sign(Math.sin(at - a0)) || 1, q = [];
		for (let i = 0; i <= 14; i++) { const t = a0 - giro * 0.25 + giro * 2.1 * (i / 14); q.push([e[0][0] + Math.cos(t) * r, e[0][1] + Math.sin(t) * r]); }
		trazo(x, q, {lista: true, grosor: grosor * 1.7, color: tinta, tiemble: 0, perfil: (t) => Math.sin(Math.PI * Math.min(1, 0.32 + t * 0.68))});
		const lado = []; for (let i = 0; i <= Math.min(m, Math.ceil(m * ini * 1.4)); i++) lado.push([e[i][0] + n[i][0] * l * rad(i / m), e[i][1] + n[i][1] * l * rad(i / m)]);
		trazo(x, lado, {lista: true, grosor: grosor * 1.5, color: tinta, tiemble: 0, perfil: (t) => 1 - 0.3 * t});
	}
	// color y sombra de una sola pieza
	x.fillStyle = sombra || color;
	for (const q of colores) x.fill(q);
	if (sombra) {
		x.fillStyle = color;
		for (const c of colores) { x.save(); x.clip(c); x.translate(lx * sombraD, ly * sombraD); for (const q of colores) x.fill(q); x.restore(); }
	}
	if (interior) interior(x, {eje: e, n, k});
	// arruga del doblez: entra desde la esquina de adentro
	if (nudo && pliegue && k > 3 && k < m - 3) {
		const d1 = unidad(resta(e[0], e[k])), d2 = unidad(resta(e[m], e[k])), c = d1[0] * d2[0] + d1[1] * d2[1], q = unidad(suma(d1, d2)), r = rad(k / m);
		const f = limita((c + 0.75) / 0.6);
		if (f > 0.05 && c < 0.985) { const l = Math.min(r * 1.05 / Math.max(0.3, Math.sqrt((1 - c) / 2)), r * 1.7), p0 = suma(e[k], por(q, l)), p1 = suma(e[k], por(q, l - r * (0.55 + 0.5 * f))); trazo(x, [p0, suma(entre(p0, p1, 0.55), por([-q[1], q[0]], 2)), p1], {grosor: 5.2 * f * pliegue, color: tinta, puntas: [1, 0], semilla: semilla + 9, tiemble: 0}); }
	}
	return {eje: e, n, k};
};

const ejeBrazo = (h, c, m, comba = 0) => {
	// el codo queda redondito, no quebrado
	const a = entre(h, c, 0.5), b = entre(c, m, 0.5), n = unidad([-(m[1] - h[1]), m[0] - h[0]]);
	return [h, suma(a, por(n, comba)), c, suma(b, por(n, comba)), m];
};
// ============================================================================ NEWTON
export const CN = {saco: '#a3263a', sacoS: '#6f1530', sacoL: '#c9485a', forro: '#5a1230', oro: '#eab54d', oroS: '#b9782c', chaleco: '#f0dcae', chalecoS: '#cda873', encaje: '#fffdf6', encajeS: '#cfd3e2', calzon: '#54304a', calzonS: '#371d36', media: '#f6efe2', mediaS: '#c4bccc', zapato: '#2f2430', zapatoS: '#191220'};

const zapatoNewton = (x, [ax, ay], rot, c = CN) => {
	x.save(); x.translate(ax, ay); x.rotate(rot);
	const l = pincel.luz; pincel.luz = gira(l, -rot);
	forma(x, [[-15, -12], [-20, 6], [-23, 27, 1], [-4, 28, 1], [-1, 21], [20, 27], [58, 28], [70, 24], [66, 11], [46, 0], [26, -8], [14, -16]], {color: c.zapato, sombra: c.zapatoS, sombraD: 7, grosor: 5.4, semilla: 81, paso: 5});
	forma(x, [[9, -24], [27, -20], [36, -2], [16, 2]], {color: c.zapato, sombra: c.zapatoS, sombraD: 4, grosor: 4.4, semilla: 82, paso: 4});
	forma(x, [[15, -10], [33, -7], [36, 6], [17, 6]], {color: c.oro, sombra: c.oroS, sombraD: 4, grosor: 4, semilla: 83, paso: 4});
	forma(x, [[21, -4], [29, -3], [30, 2], [22, 2]], {color: c.zapato, grosor: 2.6, semilla: 84, paso: 3});
	pincel.luz = l;
	x.restore();
};
const piernaNewton = (x, cad, rod, tob, rot, sem) => {
	zapatoNewton(x, tob, rot);
	const pan = unidad([-(tob[1] - rod[1]), tob[0] - rod[0]]);
	miembro(x, [entre(cad, rod, 0.8), rod, suma(entre(rod, tob, 0.36), por(pan, 5)), tob], (t) => 21 + 3.5 * Math.sin(Math.min(1, t * 1.5) * Math.PI) - 8.5 * Math.pow(t, 1.6), {color: CN.media, sombra: CN.mediaS, sombraD: 9, semilla: sem, ini: 0.3, grosor: 5.6, nudo: rod, pliegue: 0});
	const r2 = entre(rod, tob, 0.16);
	miembro(x, [cad, entre(cad, rod, 0.5), rod, r2], (t) => 39 - 12 * t, {color: CN.calzon, sombra: CN.calzonS, sombraD: 12, semilla: sem + 1, ini: 0.05, nudo: rod});
	const n = unidad(resta(tob, rod)), w = [-n[1], n[0]];
	forma(x, [suma(entre(rod, r2, 0.72), por(w, 28)), suma(suma(r2, por(n, 6)), por(w, 27)), suma(suma(r2, por(n, 6)), por(w, -27)), suma(entre(rod, r2, 0.72), por(w, -28))], {color: CN.oro, sombra: CN.oroS, sombraD: 6, grosor: 4.8, semilla: sem + 2, paso: 5});
};

const brazoNewton = (x, h, c, m, p, lado, d, pecho) => {
	const ang = angulo(c, m), rot = lado === 'C' ? p.rotC : p.rotL, tipo = lado === 'C' ? p.formaC : p.formaL;
	const comba = lado === 'C' ? 3 : -3;
	// mano
	x.save(); x.translate(m[0], m[1]); x.rotate(ang + rot);
	const l = pincel.luz; pincel.luz = gira(l, -(ang + rot));
	mano(x, tipo, {color: N.piel, sombra: N.pielS, escala: d.mano, volteada: lado === 'C' ? p.voltC : p.voltL, objeto: lado === 'C' ? p.objC : p.objL});
	pincel.luz = l; x.restore();
	const u = unidad(resta(m, c)), w = [-u[1], u[0]], en = (a, b) => suma(suma(m, por(u, a)), por(w, b));
	// encaje
	const olas = [];
	for (let i = 0; i <= 6; i++) { const b = lerp(-29, 29, i / 6); olas.push(en(13 + (i % 2 ? 7 : 0) - Math.abs(b) * 0.1, b)); }
	forma(x, [en(-16, -24), ...olas, en(-16, 24)], {color: CN.encaje, sombra: CN.encajeS, sombraD: 7, grosor: 4.6, semilla: 90, paso: 4, interior: () => {
		for (let i = 1; i < 6; i++) trazo(x, [en(-14, lerp(-18, 18, i / 6)), en(9, lerp(-25, 25, i / 6))], {grosor: 2.4, color: '#9aa0b8', semilla: 91 + i});
	}});
	// manga
	miembro(x, ejeBrazo(h, c, entre(c, m, 0.93), comba), (t) => 30 - 5 * Math.sin(Math.PI * t) - 2 * t, {color: CN.saco, sombra: CN.sacoS, sombraD: 11, semilla: lado === 'C' ? 92 : 93, nudo: c, centro: pecho});
	// puño grande doblado con galón de oro
	const pu = [en(-58, -31), en(-9, -38), en(-5, 0), en(-9, 38), en(-58, 31), en(-61, 0)];
	forma(x, pu, {color: CN.sacoL, sombra: CN.saco, sombraD: 12, grosor: 5.6, semilla: 94, interior: () => {
		trazo(x, [en(-16, -40), en(-12, 0), en(-16, 40)], {grosor: 8, color: CN.oro, puntas: [1, 1], semilla: 95});
		for (const b of [-18, 0, 18]) { x.fillStyle = pincel.tinta; const q = en(-36, b); x.beginPath(); x.arc(q[0], q[1], 6.2, 0, 7); x.fill(); x.fillStyle = CN.oro; x.beginPath(); x.arc(q[0] - 0.6, q[1] - 0.8, 4.4, 0, 7); x.fill(); }
	}});
};

export const cuerpoNewton = (x, p, k = {}) => {
	const d = MEDIDAS.newton, q = esqueleto(p, d), {T} = q, tela = k.tela || [0, 0], f = k.fase || 0;
	const cuelga = (a, l, abre, i) => [a[0] + tela[0] * (0.7 + 0.3 * Math.sin(i * 1.9)) + abre + 7 * Math.sin(f * 1.6 + i * 1.7), a[1] + l + tela[1] + 4 * Math.cos(f * 1.9 + i)];
	const testa = (parte) => {
		const giro = p.rotCab + p.lean * 0.35;
		x.save();
		x.translate(...suma(q.cuello, p.cab)); x.rotate(giro); x.scale(d.tamCab, d.tamCab); x.translate(d.cabeza[0], d.cabeza[1]);
		const l = pincel.luz; pincel.luz = gira(l, -giro);
		cabezaNewton(x, p.cara, gira(k.pelo || [0, 0], -giro), f, parte);
		pincel.luz = l; x.restore();
	};
	testa('atras');
	if (!p.frente.includes('L')) brazoNewton(x, q.hombroL, q.codoL, q.manoL, p, 'L', d, T(0.62, 0));
	// faldón de atrás (se ve el forro)
	const a0 = T(0.2, -58), a1 = T(0.2, 52);
	forma(x, [a0, T(0.0, -66), cuelga(T(0, -64), 110, -30, 1), [...cuelga(T(0, -60), 196, -42, 2), 1], cuelga(T(0, -10), 206, 0, 3), [...cuelga(T(0, 50), 190, 30, 4), 1], cuelga(T(0, 56), 100, 22, 5), T(0.0, 58), a1], {color: CN.forro, sombra: '#3a0a22', sombraD: 16, grosor: 6, semilla: 101});
	piernaNewton(x, q.caderaL, q.rodL, q.tobL, p.rotPL, 110);
	piernaNewton(x, q.caderaC, q.rodC, q.tobC, p.rotPC, 120);
	// cuello
	forma(x, [T(0.9, -4), T(1.12, 2), T(1.12, 34), T(0.9, 40)], {color: N.pielS, grosor: 5, semilla: 102});
	// torso: saco abierto y chaleco
	const tor = [T(1.0, -24), T(0.97, -48), T(0.88, -70), T(0.68, -68), T(0.42, -58), T(0.2, -56), T(0.02, -62), T(-0.04, -20), T(-0.02, 30), T(0.02, 54), T(0.2, 50), T(0.45, 54), T(0.7, 62), T(0.88, 62), T(0.97, 44), T(1.0, 28)];
	forma(x, tor, {color: CN.saco, sombra: CN.sacoS, sombraD: 18, grosor: 6.4, semilla: 103, interior: () => {
		// chaleco
		forma(x, [T(1.04, 0), T(0.8, -6), T(0.4, 0), T(0.1, -2), T(-0.08, -8), T(-0.08, 44), T(0.1, 38), T(0.4, 38), T(0.8, 46), T(1.04, 34)], {color: CN.chaleco, sombra: CN.chalecoS, sombraD: 10, grosor: 4.6, semilla: 104});
		for (const u of [0.56, 0.42, 0.28, 0.14]) { const c = T(u, 20); x.fillStyle = pincel.tinta; x.beginPath(); x.arc(c[0], c[1], 5.8, 0, 7); x.fill(); x.fillStyle = CN.oro; x.beginPath(); x.arc(c[0] - 0.6, c[1] - 0.8, 4, 0, 7); x.fill(); }
		// galón y botones del saco
		trazo(x, [T(1.02, -9), T(0.8, -14), T(0.4, -9), T(0.1, -11), T(-0.08, -17)], {grosor: 9, color: CN.oro, puntas: [1, 1], semilla: 105});
		trazo(x, [T(1.02, -4), T(0.8, -9), T(0.4, -4), T(0.1, -6), T(-0.08, -12)], {grosor: 4, puntas: [1, 1], semilla: 106});
		for (const u of [0.66, 0.5, 0.34, 0.18]) { const c = T(u, -27); x.fillStyle = pincel.tinta; x.beginPath(); x.arc(c[0], c[1], 6.8, 0, 7); x.fill(); x.fillStyle = CN.oro; x.beginPath(); x.arc(c[0] - 0.7, c[1] - 0.9, 5, 0, 7); x.fill(); }
	}});
	// faldón de adelante
	const b0 = T(0.1, -60), b1 = T(0.08, -10);
	forma(x, [b0, T(-0.06, -72), cuelga(T(0, -66), 96, -26, 6), [...cuelga(T(0, -62), 178, -40, 7), 1], cuelga(T(0, -34), 190, -16, 8), [...cuelga(T(0, -10), 176, 2, 9), 1], cuelga(T(0, -8), 88, 4, 10), T(-0.05, -8), b1], {color: CN.saco, sombra: CN.sacoS, sombraD: 18, grosor: 6.2, semilla: 107, interior: () => {
		trazo(x, [T(0, -4), cuelga(T(0, -13), 88, 4, 10), cuelga(T(0, -16), 178, 2, 9)], {grosor: 9, color: CN.oro, puntas: [1, 1], semilla: 108});
		trazo(x, [cuelga(T(0, -62), 168, -40, 7), cuelga(T(0, -34), 180, -16, 8), cuelga(T(0, -10), 166, 2, 9)], {grosor: 8, color: CN.oro, puntas: [1, 1], semilla: 109});
		trazo(x, [T(-0.02, -46), cuelga(T(0, -48), 74, -10, 6), cuelga(T(0, -46), 130, -18, 7)], {grosor: 5, color: CN.sacoS, puntas: [0.6, 0], semilla: 111});
		trazo(x, [T(-0.02, -28), cuelga(T(0, -30), 58, -4, 6), cuelga(T(0, -30), 104, -8, 7)], {grosor: 5, color: CN.sacoS, puntas: [0.6, 0], semilla: 112});
	}});
	forma(x, [T(0.13, -60), T(0.13, -8), T(0.02, -8), T(0.02, -64)], {color: CN.saco, grosor: 0, semilla: 113});
	trazo(x, [T(0.09, -59), T(0.07, -34), T(0.09, -12)], {grosor: 4.4, color: CN.sacoS, semilla: 114});
	// chorrera de encaje
	const ch = (u0, u1, w, s) => {
		const z = []; for (let i = 0; i <= 6; i++) z.push(T(u1 + (i % 2 ? -0.025 : 0.02), 18 + lerp(w, -w, i / 6)));
		forma(x, [T(u0, 18 - w * 0.6), T(u0, 18 + w * 0.6), ...z], {color: CN.encaje, sombra: CN.encajeS, sombraD: 7, grosor: 4.8, semilla: s, paso: 4, interior: () => { for (const v of [-0.4, 0, 0.4]) trazo(x, [T(u0, 18 + v * w * 0.7), T(u1 + 0.02, 18 + v * w * 1.3)], {grosor: 2.4, color: '#9aa0b8', semilla: s + 9}); }});
	};
	ch(0.9, 0.64, 23, 115); ch(0.95, 0.76, 26, 116); ch(1.05, 0.9, 27, 117);
	const alto = p.frente.includes('C') || q.manoC[1] < q.hombroC[1] + 26;
	if (!alto) brazoNewton(x, q.hombroC, q.codoC, q.manoC, p, 'C', d, T(0.62, 0));
	testa('frente');
	if (p.frente.includes('L')) brazoNewton(x, q.hombroL, q.codoL, q.manoL, p, 'L', d, T(0.62, 0));
	if (alto) brazoNewton(x, q.hombroC, q.codoC, q.manoC, p, 'C', d, T(0.62, 0));
	return q;
};

// ============================================================================ EINSTEIN
export const CE = {sueter: '#2f7da6', sueterS: '#1d4f78', sueterL: '#58a9cb', camisa: '#fbfbf7', camisaS: '#c9d2e0', pantalon: '#7a7488', pantalonS: '#544e68', zapato: '#8a5430', zapatoS: '#5b3320', bufanda: '#bdeef5', bufandaS: '#74bcd3', raya: '#ffffff'};

const zapatoEinstein = (x, [ax, ay], rot) => {
	x.save(); x.translate(ax, ay); x.rotate(rot);
	const l = pincel.luz; pincel.luz = gira(l, -rot);
	forma(x, [[-19, -8], [-24, 10], [-22, 25], [10, 27], [48, 27], [68, 23], [66, 9], [50, -2], [28, -8], [16, -14], [-6, -12]], {color: CE.zapato, sombra: CE.zapatoS, sombraD: 7, grosor: 5.4, semilla: 81, paso: 5});
	trazo(x, [[-24, 20], [10, 21], [48, 21], [68, 17]], {grosor: 4, puntas: [1, 0.4], semilla: 82});
	for (const [a, b] of [[24, -7], [33, -3], [42, 1]]) trazo(x, [[a - 7, b + 6], [a + 1, b - 5]], {grosor: 4, color: '#f3dfc2', puntas: [0.8, 0.8], semilla: 83 + a});
	pincel.luz = l; x.restore();
};
const piernaEinstein = (x, cad, rod, tob, rot, sem) => {
	zapatoEinstein(x, tob, rot);
	// tobillo pelón: Einstein no usaba calcetines
	miembro(x, [entre(rod, tob, 0.7), tob], [13, 12.5], {color: E.piel, sombra: E.pielS, sombraD: 7, semilla: sem, ini: 0.01, grosor: 5});
	const fin = entre(rod, tob, 0.86);
	miembro(x, [cad, entre(cad, rod, 0.5), rod, entre(rod, fin, 0.5), fin], (t) => 42 - 13 * t, {color: CE.pantalon, sombra: CE.pantalonS, sombraD: 13, semilla: sem + 1, ini: 0.04, nudo: rod});
	const n = unidad(resta(tob, rod)), w = [-n[1], n[0]];
	forma(x, [suma(suma(fin, por(n, -11)), por(w, 30)), suma(suma(fin, por(n, 7)), por(w, 30)), suma(suma(fin, por(n, 9)), por(w, 0)), suma(suma(fin, por(n, 7)), por(w, -30)), suma(suma(fin, por(n, -11)), por(w, -30))], {color: CE.pantalon, sombra: CE.pantalonS, sombraD: 8, grosor: 5, semilla: sem + 2, paso: 5});
	const h = unidad(resta(rod, cad)), hw = [-h[1], h[0]];
	trazo(x, [suma(rod, por(hw, 26)), suma(rod, por(hw, 4)), suma(suma(rod, por(h, -12)), por(hw, -8))], {grosor: 4, color: CE.pantalonS, puntas: [1, 0], semilla: sem + 3});
	trazo(x, [suma(suma(rod, por(n, 13)), por(hw, 24)), suma(suma(rod, por(n, 10)), por(hw, 2))], {grosor: 4, color: CE.pantalonS, puntas: [1, 0], semilla: sem + 4});
};
const brazoEinstein = (x, h, c, m, p, lado, d, pecho) => {
	const ang = angulo(c, m), rot = lado === 'C' ? p.rotC : p.rotL, tipo = lado === 'C' ? p.formaC : p.formaL;
	x.save(); x.translate(m[0], m[1]); x.rotate(ang + rot);
	const l = pincel.luz; pincel.luz = gira(l, -(ang + rot));
	mano(x, tipo, {color: E.piel, sombra: E.pielS, escala: d.mano, volteada: lado === 'C' ? p.voltC : p.voltL, objeto: lado === 'C' ? p.objC : p.objL});
	pincel.luz = l; x.restore();
	const u = unidad(resta(m, c)), w = [-u[1], u[0]], en = (a, b) => suma(suma(m, por(u, a)), por(w, b));
	miembro(x, ejeBrazo(h, c, entre(c, m, 0.9), lado === 'C' ? 4 : -4), (t) => 33 - 3 * Math.sin(Math.PI * t) - 4 * t, {color: CE.sueter, sombra: CE.sueterS, sombraD: 12, semilla: lado === 'C' ? 92 : 93, nudo: c, centro: pecho});
	forma(x, [en(-28, -27), en(2, -23), en(5, 0), en(2, 23), en(-28, 27), en(-31, 0)], {color: CE.sueterL, sombra: CE.sueter, sombraD: 8, grosor: 5.4, semilla: 94, paso: 5, interior: () => {
		for (const b of [-15, -5, 5, 15]) trazo(x, [en(-26, b * 1.1), en(3, b)], {grosor: 3, color: CE.sueterS, semilla: 95});
	}});
};
export const cuerpoEinstein = (x, p, k = {}) => {
	const d = MEDIDAS.einstein, q = esqueleto(p, d), {T} = q, tela = k.tela || [0, 0], f = k.fase || 0;
	// puntas de la bufanda: salen de la nuca y vuelan
	const nudo = T(0.93, -30);
	const punta = (l, w, i, ab) => {
		const e = [nudo];
		for (let j = 1; j <= 4; j++) { const t = j / 4; e.push([nudo[0] - 26 * t - 60 * t * l * 0.6 + tela[0] * t * 1.5 * l + 9 * Math.sin(f * 2.2 + j * 1.5 + i), nudo[1] + 28 * t + 92 * t * l * ab + tela[1] * t * 1.3 + 9 * Math.cos(f * 2.4 + j * 1.3 + i)]); }
		const b = tubo(e, (t) => w * (0.62 + 0.5 * t), {puntaA: 0.3, puntaB: 0.15});
		const z = b.eje, m = z.length - 1;
		forma(x, b.poli, {lista: true, color: CE.bufanda, sombra: CE.bufandaS, sombraD: 9, grosor: 5.4, semilla: 130 + i, interior: () => {
			for (const t of [0.55, 0.78]) { const j = Math.floor(m * t), a = z[j], c = z[Math.min(m, j + 2)], n = unidad([-(c[1] - a[1]), c[0] - a[0]]); trazo(x, [suma(a, por(n, 30)), suma(a, por(n, -30))], {grosor: 11, color: CE.sueter, puntas: [1, 1], semilla: 133}); }
		}});
	};
	punta(1.25, 17, 1, 0.75); punta(1.0, 18, 2, 1.05);
	if (!p.frente.includes('L')) brazoEinstein(x, q.hombroL, q.codoL, q.manoL, p, 'L', d, T(0.62, 0));
	forma(x, [T(0.1, -66), T(-0.06, -70), T(-0.19, -46), T(-0.22, 0), T(-0.17, 44), T(-0.05, 64), T(0.1, 62)], {color: CE.pantalon, sombra: CE.pantalonS, sombraD: 12, grosor: 6, semilla: 100});
	piernaEinstein(x, q.caderaL, q.rodL, q.tobL, p.rotPL, 110);
	piernaEinstein(x, q.caderaC, q.rodC, q.tobC, p.rotPC, 120);
	forma(x, [T(0.1, -58), T(-0.02, -54), T(-0.1, -24), T(-0.11, 12), T(-0.04, 40), T(0.1, 50)], {color: CE.pantalon, grosor: 0, semilla: 100});
	forma(x, [T(0.92, -6), T(1.12, 0), T(1.12, 38), T(0.92, 42)], {color: E.pielS, grosor: 5, semilla: 102});
	const tor = [T(1.0, -26), T(0.97, -50), T(0.87, -72), T(0.64, -74), T(0.36, -72), T(0.12, -68), T(0.0, -60), T(-0.05, 0), T(0.0, 58), T(0.13, 72), T(0.34, 80), T(0.56, 78), T(0.76, 70), T(0.89, 64), T(0.97, 46), T(1.0, 30)];
	forma(x, tor, {color: CE.sueter, sombra: CE.sueterS, sombraD: 20, grosor: 6.4, semilla: 103, interior: () => {
		// resorte de abajo
		trazo(x, [T(0.13, -80), T(0.09, 0), T(0.14, 84)], {grosor: 4.4, color: CE.sueterS, puntas: [1, 1], semilla: 104});
		for (let v = -58; v <= 66; v += 15.5) trazo(x, [T(0.1, v), T(-0.04, v * 0.94)], {grosor: 3.4, color: CE.sueterS, semilla: 105});
		// arrugas de la panza y brillo
		trazo(x, [T(0.4, 78), T(0.32, 44), T(0.34, 14)], {grosor: 4.4, color: CE.sueterS, puntas: [1, 0], semilla: 106});
		trazo(x, [T(0.26, 78), T(0.2, 50), T(0.21, 26)], {grosor: 4, color: CE.sueterS, puntas: [1, 0], semilla: 107});
		trazo(x, [T(0.3, -70), T(0.24, -44), T(0.27, -22)], {grosor: 4, color: CE.sueterS, puntas: [1, 0], semilla: 108});
		trazo(x, [T(0.82, -20), T(0.62, -34), T(0.44, -36)], {grosor: 6, color: CE.sueterL, semilla: 109});
	}});
	// punta corta de la bufanda sobre el pecho
	const c0 = T(0.86, 34), cp = [c0, suma(c0, [6 + tela[0] * 0.25, 40]), suma(c0, [4 + tela[0] * 0.55 + 5 * Math.sin(f * 2.1), 82 + tela[1] * 0.4])];
	const cb = tubo(cp, (t) => 15 + 6 * t, {puntaA: 0.3, puntaB: 0.12});
	forma(x, cb.poli, {lista: true, color: CE.bufanda, sombra: CE.bufandaS, sombraD: 8, grosor: 5.4, semilla: 131, interior: () => {
		const z = cb.eje, m = z.length - 1;
		for (const t of [0.5, 0.8]) { const j = Math.floor(m * t), a = z[j], c = z[Math.min(m, j + 2)], n = unidad([-(c[1] - a[1]), c[0] - a[0]]); trazo(x, [suma(a, por(n, 28)), suma(a, por(n, -28))], {grosor: 9, color: CE.sueter, puntas: [1, 1], semilla: 133}); }
	}});
	// vuelta gruesa de la bufanda en el cuello
	forma(x, [T(1.04, -44), T(0.95, -56), T(0.85, -40), T(0.82, 4), T(0.85, 46), T(0.95, 60), T(1.05, 50), T(1.02, 8)], {color: CE.bufanda, sombra: CE.bufandaS, sombraD: 12, grosor: 5.8, semilla: 117, interior: () => {
		for (const v of [-36, 40]) trazo(x, [T(1.08, v * 0.8), T(0.94, v * 1.02), T(0.8, v)], {grosor: 10, color: CE.sueter, puntas: [1, 1], semilla: 118 + v});
		trazo(x, [T(0.99, -40), T(0.92, -6), T(0.95, 36)], {grosor: 4, color: CE.bufandaS, semilla: 119});
	}});
	x.save();
	x.translate(...suma(q.cuello, p.cab)); x.rotate(p.rotCab + p.lean * 0.35); x.scale(d.tamCab, d.tamCab); x.translate(d.cabeza[0], d.cabeza[1]);
	const l = pincel.luz; pincel.luz = gira(l, -(p.rotCab + p.lean * 0.35));
	cabezaEinstein(x, p.cara, gira(k.pelo || [0, 0], -(p.rotCab + p.lean * 0.35)), f);
	pincel.luz = l; x.restore();
	if (p.frente.includes('L')) brazoEinstein(x, q.hombroL, q.codoL, q.manoL, p, 'L', d, T(0.62, 0));
	brazoEinstein(x, q.hombroC, q.codoC, q.manoC, p, 'C', d, T(0.62, 0));
	return q;
};
