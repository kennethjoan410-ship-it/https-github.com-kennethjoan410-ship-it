// Efectos de pelea dibujados a mano. Todos reciben el lienzo, el lugar y `t` = cuánto de su vida ha pasado (0 a 1).
import {forma, grupo, trazo, tubo, curva, camino, pincel, ovalo, TINTA} from './tinta.mjs';
import {azar, lerp, limita, tramo, sale, entra, suave, ruido, TAU, rad, alfa, tinte} from './mate.mjs';

const recto = {lista: true, tiemble: 0};
/** estrella de picos desiguales */
export const picos = (cx, cy, n, r0, r1, sem, giro = 0, aplasta = 1) => {
	const al = azar(sem), p = [];
	for (let i = 0; i < n * 2; i++) {
		const a = giro + (i / (n * 2)) * TAU + (al() - 0.5) * (TAU / n) * 0.35, r = i % 2 ? r0 * (0.86 + 0.28 * al()) : r1 * (0.62 + 0.55 * al());
		p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * aplasta]);
	}
	return p;
};

/** golpe de cómic: estrella que revienta y luego se vacía por dentro */
export const estallido = (x, cx, cy, t, o = {}) => {
	if (t < 0 || t >= 1) return;
	const {r = 260, colores = ['#fff8d6', '#ffd23f', '#ff7a2f'], sem = 1, n = 13, aplasta = 1, giro = 0} = o;
	const g = sale(Math.min(1, t * 3.4), 3), v = tramo(t, 0.3, 1), R = r * (0.45 + 0.75 * g + 0.12 * v), toma = Math.floor(t * 9);
	const capas = [[1.09, TINTA], [1, colores[2]], [0.78, colores[1]], [0.52, colores[0]]];
	const hueco = Math.pow(v, 0.8) * 1.12;
	x.save();
	for (const [k, c] of capas) {
		const q = R * k, h = q * hueco * (k > 1 ? 0.94 : 1);
		const f = camino(picos(cx, cy, n, q * 0.5, q, sem + toma * 3, giro, aplasta));
		if (h > 4) f.addPath(camino(picos(cx, cy, n, h * 0.62, h * 0.95, sem + toma * 3, giro, aplasta)));
		x.fillStyle = c; x.fill(f, 'evenodd');
	}
	x.restore();
	// astillas que salen volando
	const al = azar(sem + 50);
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * TAU + al() * 0.5, d = r * (0.75 + 1.25 * al()) * sale(t, 2.4), l = r * 0.34 * (1 - t) * (0.5 + al());
		const p = [cx + Math.cos(a) * d, cy + Math.sin(a) * d * aplasta], q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * aplasta];
		trazo(x, [p, q], {grosor: 17 * (1 - t), color: TINTA, puntas: [0.9, 0], ...recto, tiemble: 0});
		trazo(x, [p, q], {grosor: 9 * (1 - t), color: i % 2 ? colores[1] : colores[0], puntas: [0.8, 0], tiemble: 0});
	}
};

/** onda de choque: aro que se abre */
export const onda = (x, cx, cy, t, o = {}) => {
	if (t <= 0 || t >= 1) return;
	const {r = 700, color = '#ffffff', aplasta = 1, grosor = 60, giro = 0, borde = TINTA} = o;
	const q = r * sale(t, 2.6), w = grosor * Math.pow(1 - t, 1.3);
	const aro = (a, b) => { const c = camino(ovalo(cx, cy, a, a * aplasta, giro, 72)); c.addPath(camino(ovalo(cx, cy, Math.max(1, b), Math.max(1, b * aplasta), giro, 72))); return c; };
	x.save(); x.globalAlpha *= limita((1 - t) * 2.2);
	x.fillStyle = borde; x.fill(aro(q + w * 0.62, q - w * 0.62), 'evenodd');
	x.fillStyle = color; x.fill(aro(q + w * 0.4, q - w * 0.36), 'evenodd');
	if (o.doble !== false) { const v = q * 0.84, z = w * 0.24; x.globalAlpha *= 0.85; x.fillStyle = color; x.fill(aro(v + z, v - z), 'evenodd'); }
	x.restore();
};

/** líneas de velocidad de manga hacia un punto (en pantalla) */
export const rafagas = (x, W, H, cx, cy, toma, o = {}) => {
	const {n = 90, dentro = 330, color = '#fff', a = 0.9, sem = 3, ancho = 15, aplasta = 1.35} = o;
	const al = azar(sem + (toma % 7) * 13), R = Math.hypot(W, H);
	x.save(); x.globalAlpha *= a; x.fillStyle = color;
	const c = [];
	for (let i = 0; i < n; i++) {
		const g = (i + al() * 0.9) / n * TAU, r0 = dentro * (0.8 + 0.85 * al() * al() + 0.2 * al()), w = (ancho * (0.25 + al())) / R * 0.9;
		const p0 = [cx + Math.cos(g) * r0, cy + Math.sin(g) * r0 * aplasta];
		c.push([p0, [cx + Math.cos(g - w) * R, cy + Math.sin(g - w) * R * 1.1], [cx + Math.cos(g + w) * R, cy + Math.sin(g + w) * R * 1.1]]);
	}
	for (const q of c) x.fill(camino(q));
	x.restore();
};

/** líneas de velocidad paralelas que pasan volando (en pantalla) */
export const barrido = (x, W, H, t, o = {}) => {
	const {n = 46, dir = 1, color = '#fff', a = 0.8, sem = 5, vel = 5200, giro = 0, alto = [0, 1], ancho = 9} = o;
	const al = azar(sem);
	x.save(); x.globalAlpha *= a; x.fillStyle = color; x.translate(W / 2, H / 2); x.rotate(giro);
	const D = Math.hypot(W, H);
	for (let i = 0; i < n; i++) {
		const l = 260 + 760 * al(), y = lerp(-D / 2, D / 2, lerp(alto[0], alto[1], al())), v = vel * (0.7 + 0.6 * al()), w = ancho * (0.3 + al());
		const p = ((al() * (D + l) + v * t) % (D + l)) - D / 2 - l, X = dir > 0 ? p : -p;
		x.fill(camino([[X, y - w * 0.12], [X + dir * l * 0.6, y - w / 2], [X + dir * l, y], [X + dir * l * 0.6, y + w / 2], [X, y + w * 0.12]]));
	}
	x.restore();
};

/** nube de polvo de caricatura. dir: hacia dónde sale (-1, 0 = los dos lados, 1) */
export const polvo = (x, cx, cy, t, o = {}) => {
	if (t <= 0 || t >= 1) return;
	const {r = 50, n = 13, dir = 0, abre = 190, alto = 62, color = '#fff1d2', sombra = '#dcb98a', sem = 1, tinta = '#5b3f3a'} = o;
	const al = azar(sem), p = [], rizos = [];
	for (let i = 0; i < n; i++) {
		// k = 0 pegado al golpe (bolas grandes) … 1 en la punta (bolitas que se adelantan)
		const k = i / (n - 1 || 1), s = dir || (i % 2 ? 1 : -1), u = limita(t * (1.15 - 0.25 * k)), d = abre * (0.06 + 0.98 * k) * (0.32 + 0.68 * sale(t, 3.4)) * (0.9 + 0.2 * al());
		const q = r * lerp(1.12, 0.42, k) * (0.8 + 0.4 * al()) * Math.sin(Math.PI * Math.pow(limita(u), 0.6));
		if (q < r * (t < 0.3 ? 0.06 : 0.3)) continue; // al final se deshace: no quedan canicas
		const X = cx + s * d, Y = cy - alto * (0.25 + al()) * sale(t, 1.7) * Math.sin(Math.PI * (0.18 + 0.7 * k)) - q * 0.5;
		p.push({pts: ovalo(X, Y, q * 1.06, q, 0, 20), lista: true, semilla: i + sem});
		if (q > r * 0.4) rizos.push([X, Y, q, s, al()]);
	}
	if (!p.length) return;
	grupo(x, p, {color, sombra, sombraD: r * 0.24, grosor: 4.6, tinta});
	for (const [X, Y, q, s, k] of rizos) { const c = []; for (let j = 0; j <= 9; j++) { const a = (0.2 + k) * 2 + s * (j / 9) * 3.3, w = q * lerp(0.62, 0.24, j / 9); c.push([X + Math.cos(a) * w, Y + Math.sin(a) * w]); } trazo(x, c, {lista: true, grosor: 3.6, color: tinta, puntas: [0, 0.6], tiemble: 0}); }
};

/** chispas que saltan y caen */
export const chispas = (x, cx, cy, s, o = {}) => {
	const {n = 22, vel = 1100, g = 1900, vida = 0.6, colores = ['#fffbe0', '#ffd23f', '#ff8a3c'], sem = 1, ang = [0, TAU], r = 7} = o;
	if (s <= 0 || s >= vida) return;
	const al = azar(sem);
	for (let i = 0; i < n; i++) {
		const a = lerp(ang[0], ang[1], al()), v = vel * (0.25 + 0.9 * al()), k = s / (vida * (0.55 + 0.45 * al()));
		if (k >= 1) continue;
		const px = (u) => cx + Math.cos(a) * v * u, py = (u) => cy + Math.sin(a) * v * u + 0.5 * g * u * u, u0 = Math.max(0, s - 0.035);
		trazo(x, [[px(u0), py(u0)], [px(s), py(s)]], {grosor: (r + 5) * (1 - k * 0.7), color: TINTA, puntas: [0.2, 0.9], tiemble: 0});
		trazo(x, [[px(u0), py(u0)], [px(s), py(s)]], {grosor: r * (1 - k * 0.7), color: colores[i % colores.length], puntas: [0.1, 0.9], tiemble: 0});
	}
};

/** piedritas o pedazos con tinta */
export const pedazos = (x, cx, cy, s, o = {}) => {
	const {n = 9, vel = 900, g = 2400, vida = 0.9, colores = ['#c79a5c', '#8f6a45'], sombra = '#6d4c36', sem = 1, ang = [-Math.PI * 0.95, -Math.PI * 0.05], r = 17} = o;
	if (s <= 0 || s >= vida) return;
	const al = azar(sem);
	for (let i = 0; i < n; i++) {
		const a = lerp(ang[0], ang[1], al()), v = vel * (0.4 + 0.75 * al()), q = r * (0.5 + al()) * limita((vida - s) * 6), w = (al() - 0.5) * 24;
		const X = cx + Math.cos(a) * v * s, Y = cy + Math.sin(a) * v * s + 0.5 * g * s * s, p = [];
		for (let j = 0; j < 5; j++) { const b = (j / 5) * TAU + w * s + al() * 0.5; p.push([X + Math.cos(b) * q, Y + Math.sin(b) * q * 0.86, 1]); }
		forma(x, p, {color: colores[i % colores.length], sombra, sombraD: q * 0.5, grosor: 4.4, semilla: i, tiemble: 0});
	}
};

/** rayo eléctrico de a hasta b */
export const rayo = (x, a, b, toma, o = {}) => {
	const {grosor = 15, color = '#e8ffff', borde = '#22b8e8', sem = 1, quiebra = 0.16, ramas = 2, tinta = false} = o;
	const al = azar(sem + toma * 7), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(4, Math.round(L / 62)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, p = [];
	for (let i = 0; i <= n; i++) { const t = i / n, d = i === 0 || i === n ? 0 : (al() - 0.5) * 2 * L * quiebra * Math.sin(Math.PI * t) * 0.9 + (i % 2 ? 1 : -1) * 13; p.push([lerp(a[0], b[0], t) + nx * d, lerp(a[1], b[1], t) + ny * d]); }
	const pinta = (q, g) => { if (tinta) trazo(x, q, {grosor: g * 2.1, color: TINTA, puntas: [0.5, 0.2], ...recto}); trazo(x, q, {grosor: g * 1.6, color: borde, puntas: [0.6, 0.1], ...recto}); trazo(x, q, {grosor: g * 0.7, color, puntas: [0.8, 0.1], ...recto}); };
	for (let r = 0; r < ramas; r++) {
		const i = 1 + Math.floor(al() * (n - 1)), q = [p[i]], s = al() < 0.5 ? 1 : -1;
		for (let j = 1; j < 4; j++) q.push([q[j - 1][0] + (b[0] - a[0]) / L * 44 + nx * s * 40 * (0.4 + al()), q[j - 1][1] + (b[1] - a[1]) / L * 44 + ny * s * 40 * (0.4 + al())]);
		pinta(q, grosor * 0.5);
	}
	pinta(p, grosor);
};

/** aura de energía con llamas alrededor de un cuerpo de alto `alto` parado en (cx, cy) */
export const aura = (x, cx, cy, alto, ancho, toma, o = {}) => {
	const {fuerza = 1, colores = ['#ffb52e', '#fff0a0'], sem = 1, viento = 0, a = 0.62} = o;
	if (fuerza <= 0.02) return;
	const capa = (k, color, alfaC, s) => {
		const al = azar(s + (toma % 6) * 11), n = 15, p = [];
		for (let i = 0; i <= n; i++) {
			const t = i / n, g = Math.PI * (1.12 + (t) * -1.24) , bx = cx - Math.cos(g) * -1 * ancho * 0.62 * k, by = cy - alto * 0.5 * k - Math.sin(g) * alto * 0.52 * k + alto * 0.02;
			const sube = Math.sin(Math.PI * t), l = (60 + 130 * sube) * (0.45 + 0.9 * al()) * fuerza * k;
			p.push([bx, by]);
			if (i < n) { const t2 = (i + 0.5) / n, g2 = Math.PI * (1.12 - 1.24 * t2); p.push([cx + Math.cos(g2) * (ancho * 0.62 * k + l * 0.34) + viento * sube * 0.6, cy - alto * 0.48 * k - Math.sin(g2) * alto * 0.52 * k - l * (0.35 + 0.75 * sube), 1]); }
		}
		const d = x.createLinearGradient(0, cy - alto * 1.15, 0, cy); d.addColorStop(0, alfa(color, alfaC)); d.addColorStop(0.45, alfa(color, alfaC)); d.addColorStop(0.95, alfa(color, 0)); x.fillStyle = d; x.fill(camino(curva(p, true, 16)));
	};
	x.save();
	capa(1.16, colores[0], a * 0.75, sem); capa(1.0, colores[1], a, sem + 5);
	x.restore();
};

/** mancha que deja un golpe rápido: une los lugares por donde pasó el puño */
export const estela = (x, pts, o = {}) => {
	const {ancho = 60, color = '#fff', borde, a = 0.92} = o;
	if (pts.length < 2) return;
	x.save(); x.globalAlpha *= a;
	const perfil = (t) => Math.pow(t, 0.75);
	if (borde) trazo(x, pts, {grosor: ancho * 1.24, color: borde, perfil, tiemble: 0});
	trazo(x, pts, {grosor: ancho, color, perfil, tiemble: 0});
	x.restore();
};

/** puntos de imprenta en las orillas, como cómic */
export const semitono = (x, W, H, o = {}) => {
	const {color = '#1d1420', paso = 26, a = 0.5, desde = 0.55, max = 0.62, cx = W / 2, cy = H / 2} = o;
	x.save(); x.fillStyle = color; x.globalAlpha *= a;
	const R = Math.hypot(W, H) / 2; x.beginPath();
	for (let j = 0, y = 0; y < H + paso; y += paso * 0.866, j++) for (let X = (j % 2) * paso / 2; X < W + paso; X += paso) {
		const d = Math.hypot((X - cx) / (W * 0.5), (y - cy) / (H * 0.5)) / Math.SQRT2, r = tramo(d, desde, 1) * paso * max;
		if (r > 1.2) { x.moveTo(X + r, y); x.arc(X, y, r, 0, 7); }
	}
	x.fill(); x.restore();
};

/** manzana con tinta; (0,0) = centro, radio ≈ 40 */
export const manzana = (x, cx, cy, o = {}) => {
	const {esc = 1, giro = 0, mordida = false, sx = 1, sy = 1} = o;
	x.save(); x.translate(cx, cy); x.rotate(giro); x.scale(esc * sx, esc * sy);
	const l = pincel.luz, c = Math.cos(-giro), s = Math.sin(-giro); pincel.luz = [l[0] * c - l[1] * s, l[0] * s + l[1] * c];
	trazo(x, [[-2, -26], [2, -44], [12, -56]], {grosor: 11, color: '#4a2c22', puntas: [0.7, 1], tiemble: 0});
	forma(x, [[8, -44], [28, -60], [54, -56], [38, -40]], {color: '#8cc152', sombra: '#4f8a3a', sombraD: 6, grosor: 4.4, semilla: 3});
	forma(x, [[0, -28], [14, -36], [34, -30], [43, -6], [37, 20], [20, 38], [4, 36], [-12, 39], [-32, 24], [-43, -4], [-35, -29], [-14, -36]], {color: '#e2352f', sombra: '#9b1c2c', sombraD: 13, grosor: 6, semilla: 4, interior: () => {
		x.fillStyle = '#ff7e5c'; x.beginPath(); x.ellipse(-20, -12, 10, 15, 0.5, 0, 7); x.fill();
		x.fillStyle = '#fff1e2'; x.beginPath(); x.ellipse(-23, -17, 4.4, 7.4, 0.5, 0, 7); x.fill();
	}});
	if (mordida) forma(x, [[30, -22], [44, -30], [56, -6], [48, 18], [30, 12], [24, -4]], {color: '#fff2cf', sombra: '#e6cf98', sombraD: 5, grosor: 5, semilla: 5});
	pincel.luz = l; x.restore();
};

/** estrellitas de mareo dando vueltas alrededor de la cabeza */
export const mareo = (x, cx, cy, s, o = {}) => {
	const {rx = 150, ry = 40, n = 5, esc = 1, detras = false} = o;
	for (let i = 0; i < n; i++) {
		const a = s * 5 + (i / n) * TAU, atras = Math.sin(a) < 0;
		if (atras !== detras) continue;
		const X = cx + Math.cos(a) * rx, Y = cy + Math.sin(a) * ry, r = 25 * esc * (atras ? 0.78 : 1), p = [];
		for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + (j / 10) * TAU + s * 2 + i, q = j % 2 ? r * 0.48 : r; p.push([X + Math.cos(b) * q, Y + Math.sin(b) * q, 1]); }
		forma(x, p, {color: i % 2 ? '#ffe14d' : '#fff7c2', sombra: '#f0a030', sombraD: 6, grosor: 4.6, semilla: i, tiemble: 0});
	}
};

/** destellito de cuatro puntas (sonrisa de ganador, chispa de metal) */
export const destello = (x, cx, cy, t, o = {}) => {
	if (t <= 0 || t >= 1) return;
	const {r = 70, color = '#ffffff', giro = 0.4} = o, q = r * Math.sin(Math.PI * Math.pow(t, 0.6)), p = [];
	for (let i = 0; i < 8; i++) { const a = giro * t * 3 + (i / 8) * TAU, k = i % 2 ? q * 0.16 : q; p.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); }
	x.fillStyle = color; x.fill(camino(p));
};
