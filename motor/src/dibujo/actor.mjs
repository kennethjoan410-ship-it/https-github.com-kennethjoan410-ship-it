// Actores: se les dan poses con su momento y ellos se mueven solos, con inercia en el pelo y en la ropa.
import {createCanvas} from '@napi-rs/canvas';
import {CURVAS, mezcla, limita, lerp, suma, resta, por, gira, tramo, suave, entra, ruido, TAU} from './mate.mjs';
import {pincel} from './tinta.mjs';
import {cuerpoNewton, cuerpoEinstein, esqueleto, MEDIDAS, NEUTRA} from './cuerpo.mjs';
import P from './poses.mjs';

const CARA = {giro: 1, abre: 0.95, enojo: 0.1, mira: [0.15, 0], cejas: 0, bocaAbre: 0, bocaAncho: 48, sonrisa: 0, dientes: 'arriba', sorpresa: 0, ladea: 0, sacaLengua: 0, bigote: 0, abajo: 0.1, carga: 0, feliz: false, mareado: false};
const CUERPO = {newton: cuerpoNewton, einstein: cuerpoEinstein};

/**
 * Congela el golpe: en cada [cuando, dura] el tiempo casi se detiene y después corre un poquito más rápido
 * hasta alcanzar el tiempo real, para que lo que sigue no se atrase.
 */
export const congela = (golpes, alcanza = 0.22, lento = 0.07) => (t) => {
	for (const [t0, d] of golpes) {
		if (t > t0 && t <= t0 + d) return t0 + (t - t0) * lento;
		if (t > t0 + d && t < t0 + d + alcanza) { const a = t0 + d * lento; return lerp(a, t0 + d + alcanza, (t - t0 - d) / alcanza); }
	}
	return t;
};

/** pose con nombre + cambios */
export const pose = (nombre, extra = {}) => {
	const b = nombre ? P[nombre] : {};
	if (!b) throw new Error('no existe la pose ' + nombre);
	return {...NEUTRA, voltC: false, voltL: false, ...b, ...extra, cara: {...CARA, ...(b.cara || {}), ...(extra.cara || {})}};
};

/** carrera: f = vueltas de piernas */
export const corre = (f, extra = {}) => {
	const A = extra.zancada ?? 165, B = 150;
	const pie = (u) => {
		u = ((u % 1) + 1) % 1;
		if (u < 0.4) { const v = u / 0.4; return [[lerp(A * 0.9, -A, v), 0], lerp(-0.2, 0.7, v * v)]; }
		const v = (u - 0.4) / 0.6; return [[lerp(-A, A * 0.9, suave(v)), -B * Math.sin(Math.PI * Math.pow(v, 0.75))], lerp(1.2, -0.3, suave(v))];
	};
	const [pC, rC] = pie(f), [pL, rL] = pie(f + 0.5), w = Math.cos(TAU * f + 0.3);
	// el brazo va al contrario de su pierna: adelante cerca de la barbilla, atrás a la altura de la cadera
	const brazo = (k, ox) => { const u = (k + 1) / 2, a = [-104, 132], m = [46, 150], b = [142, 22]; return [lerp(lerp(a[0], m[0], u), lerp(m[0], b[0], u), u) + ox, lerp(lerp(a[1], m[1], u), lerp(m[1], b[1], u), u)]; };
	return pose(null, {cad: [24, 26 - 22 * Math.cos(2 * TAU * f + 0.6)], lean: 0.42, curva: 0.1, hC: [-14 * w, 4], hL: [16 * w, 4], manoC: brazo(-w, -26), manoL: brazo(w, 34), formaC: 'puno', formaL: 'puno', rotC: -0.25, rotL: -0.25, codoC: 1, codoL: 1, pieC: pC, pieL: pL, rotPC: rC, rotPL: rL, rotCab: -0.26, ...extra, cara: {enojo: 1, bocaAbre: 0.7, bocaAncho: 54, ...(extra.cara || {})}});
};

/**
 * claves: [t, {p: 'pose' | pose, x, y, g, s, sx, sy, d, ...cambios de pose}, curva de llegada]
 * Lo que no se dice se hereda de la clave anterior (menos los cambios de pose).
 */
export class Actor {
	constructor(tipo, claves, o = {}) {
		this.tipo = tipo; this.o = {vivo: 1, fase: tipo === 'newton' ? 0 : 1.7, ...o}; this.med = MEDIDAS[tipo];
		let e = {x: 0, y: 0, g: 0, s: 1, sx: 1, sy: 1, d: tipo === 'newton' ? 1 : -1, z: 1};
		this.k = claves.map(([t, q, c = 'suave']) => {
			const {p, x, y, g, s, sx, sy, d, ...cambios} = q;
			e = {...e, sx: 1, sy: 1};
			for (const [n, v] of Object.entries({x, y, g, s, sx, sy, d})) if (v !== undefined) e[n] = v;
			if (p !== undefined) e.base = p;
			const pp = typeof e.base === 'function' ? e.base : typeof e.base === 'object' && e.base ? e.base : pose(e.base || 'guardia', cambios);
			return {t, c, ...e, pose: pp};
		});
	}
	poseEn(k, t) { return typeof k.pose === 'function' ? k.pose(t) : k.pose; }
	estado(t) {
		const k = this.k;
		let i = 0; while (i < k.length - 1 && k[i + 1].t <= t) i++;
		const a = k[i], b = k[i + 1];
		if (!b || t <= a.t) return {...a, pose: this.poseEn(a, t)};
		const f = typeof b.c === 'function' ? b.c : CURVAS[b.c], u = f(tramo(t, a.t, b.t)), o = {};
		for (const n of ['x', 'y', 'g', 's', 'sx', 'sy']) o[n] = lerp(a[n], b[n], u);
		return {...o, d: u < 0.5 ? a.d : b.d, pose: mezcla(this.poseEn(a, t), this.poseEn(b, t), u)};
	}
	/** estado completo con vida: respira, se balancea y la cabeza llega un poquito después */
	vivo(t) {
		const e = this.estado(t), c = this.estado(t - 0.035).pose, m = this.estado(t - 0.018).pose, v = this.o.vivo, w = this.o.fase;
		const p = {...e.pose, lean: m.lean, curva: m.curva, cab: c.cab, rotCab: c.rotCab + 0.018 * v * Math.sin(t * 3.1 + w), cara: {...e.pose.cara}};
		p.cad = [p.cad[0] + 3 * v * Math.sin(t * 5.1 + w), p.cad[1] + 6 * v * Math.sin(t * 10.2 + w)];
		p.manoC = [p.manoC[0] + 5 * v * Math.sin(t * 4.3 + w + 1), p.manoC[1] + 6 * v * Math.sin(t * 8.6 + w)];
		p.manoL = [p.manoL[0] + 5 * v * Math.sin(t * 4.7 + w + 2.2), p.manoL[1] + 6 * v * Math.sin(t * 9.1 + w + 0.7)];
		p.rotC += 0.05 * v * Math.sin(t * 5.2 + w); p.rotL += 0.05 * v * Math.sin(t * 5.7 + w + 2);
		// parpadeo
		const q = (t * 0.41 + w * 0.37) % 1;
		if (this.o.parpadea !== false && q < 0.045 && p.cara.abre > 0.4 && !p.cara.sorpresa && !p.cara.mareado) p.cara.abre = 0.05;
		if (this.o.boca) { const b = this.o.boca(t); if (b !== undefined) { p.cara.bocaAbre = b; if (p.cara.dientes === 'apretados' && b > 0.05) p.cara.dientes = 'arriba'; } }
		return {...e, pose: p};
	}
	alto() { return this.med.pierna + this.med.pie + this.med.torso + 200; }
	/** pasa un punto del dibujo al mundo */
	alMundo(e, q) {
		const h = (this.med.pierna + this.med.pie) * 1.15, v = gira([q[0] * e.d * e.s * e.sx, (q[1] + h) * e.s * e.sy], e.g);
		return [e.x + v[0], e.y - h * e.s * e.sy + v[1]];
	}
	/** lugar en el mundo de una parte: 'manoC', 'manoL', 'cabeza', 'pecho', 'cad', 'tobC'… extra = avance más allá de la mano */
	lugar(t, parte, extra = 0) {
		const e = this.vivo(t), q = esqueleto(e.pose, this.med);
		let p = parte === 'cabeza' ? suma(suma(q.cuello, e.pose.cab), gira([this.med.cabeza[0], this.med.cabeza[1] * this.med.tamCab], e.pose.rotCab + e.pose.lean * 0.35)) : q[parte];
		if (extra) { const c = parte === 'manoC' ? q.codoC : q.codoL, d = resta(p, c), l = Math.hypot(...d) || 1; p = suma(p, por(d, extra / l)); }
		return this.alMundo(e, p);
	}
	dibuja(x, t, o = {}) {
		const e = this.vivo(t);
		// inercia: el pelo y la tela se quedan atrás de la cabeza y de la cadera
		const v = (parte, dt) => { const a = this.lugar(t, parte), b = this.lugar(t - dt, parte); return por(resta(a, b), 1 / dt); };
		const tope = (q, m) => { const l = Math.hypot(...q); return l > m ? por(q, m / l) : q; };
		const vc = por(suma(v('cabeza', 0.05), v('cabeza', 0.12)), 0.5), vp = por(suma(v('cad', 0.05), v('cad', 0.14)), 0.5);
		const viento = o.viento || this.o.viento || [0, 0], w = typeof viento === 'function' ? viento(t) : viento;
		const alLocal = (q) => { const r = gira(q, -e.g); return [r[0] * e.d, r[1]]; };
		const brisa = [8 * Math.sin(t * 2.3 + this.o.fase), 3 * Math.sin(t * 3.7)];
		const pelo = alLocal(tope([-vc[0] * 0.062 + w[0] + brisa[0], -vc[1] * 0.05 + w[1] + brisa[1]], 125));
		const tela = alLocal(tope([-vp[0] * 0.085 + w[0] * 1.15 + brisa[0], -vp[1] * 0.06 + w[1] * 0.8], 150));
		const h = (this.med.pierna + this.med.pie) * 1.15, l = pincel.luz;
		x.save();
		x.translate(e.x, e.y - h * e.s * e.sy); x.rotate(e.g); x.scale(e.d * e.s * e.sx, e.s * e.sy); x.translate(0, h);
		const r = gira(l, -e.g); pincel.luz = [r[0] * e.d, r[1]];
		CUERPO[this.tipo](x, e.pose, {pelo, tela, fase: t * 3 + this.o.fase});
		pincel.luz = l;
		x.restore();
		return e;
	}
	/** sombra en el piso */
	sombra(x, t, o = {}) {
		const e = this.estado(t), q = esqueleto(e.pose, this.med), alto = Math.max(0, -e.y) + Math.max(0, -Math.max(e.pose.pieC[1], e.pose.pieL[1]) - 6), k = 1 / (1 + alto / 420);
		const c = this.alMundo(e, [(q.tobC[0] + q.tobL[0]) / 2 + 14, 0]);
		const an = (Math.abs(q.tobC[0] - q.tobL[0]) / 2 + 100) * k * e.s;
		x.save(); x.fillStyle = o.color || 'rgba(30,14,46,.42)'; x.beginPath(); x.ellipse(c[0], o.piso ?? 4, an, an * 0.15, 0, 0, 7); x.fill(); x.restore();
	}
}

/**
 * Acomoda la pose para que una mano o un pie llegue justo al punto [X, Y] del mundo.
 * Regresa {x, p}: dónde va parado el personaje y la pose ya ajustada.
 */
export const apunta = (tipo, base, parte, [X, Y], o = {}) => {
	const {extra = 58, y = 0, g = 0, campo = parte} = o;
	let p = {...base, [campo]: [...base[campo]]}, q = [0, 0];
	for (let i = 0; i < 14; i++) {
		q = new Actor(tipo, [[0, {p, x: 0, y, g}]], {vivo: 0, parpadea: false}).lugar(0, parte, extra);
		p = {...p, [campo]: [p[campo][0], p[campo][1] + (Y - q[1]) * 0.8]};
	}
	return {x: X - q[0], p};
};

// ---------------------------------------------------------------- cámara y luz
export class Camara {
	/** claves: [t, x, y, zoom, giro, curva]; golpes: [t, fuerza, dura] */
	constructor(claves, golpes = [], W = 1080, H = 1920) { this.k = claves; this.golpes = golpes; this.W = W; this.H = H; }
	en(t) {
		const k = this.k; let i = 0; while (i < k.length - 1 && k[i + 1][0] <= t) i++;
		const a = k[i], b = k[i + 1]; let q = a.slice(1, 5);
		if (b && t > a[0]) { const f = CURVAS[b[5] || 'suave'], u = f(tramo(t, a[0], b[0])); q = q.map((v, j) => (j === 2 ? Math.exp(lerp(Math.log(v), Math.log(b[3]), u)) : lerp(v ?? 0, b[j + 1] ?? 0, u))); }
		let sx = 0, sy = 0, sr = 0;
		for (const [t0, f, d = 0.45] of this.golpes) if (t >= t0 && t < t0 + d) { const u = 1 - (t - t0) / d, A = f * u * u; sx += A * ruido(t * 27, 1.5, 3) * 1.7; sy += A * ruido(t * 27, 7.5, 9) * 1.7; sr += A * 0.0007 * ruido(t * 21, 3.5, 5); }
		return {x: q[0] + sx, y: q[1] + sy, z: q[2], r: (q[3] || 0) + sr};
	}
	pon(x, t, k = 1) {
		const c = this.en(t);
		x.translate(this.W / 2, this.H / 2); x.rotate(c.r); x.scale(c.z, c.z); x.translate(-c.x * k, -c.y * k);
		pincel.grosor = limita(Math.pow(c.z, -0.34), 0.55, 1.5);
		return c;
	}
	/** pasa un punto del mundo a la pantalla */
	aPantalla(t, q) { const c = this.en(t), v = gira([(q[0] - c.x) * c.z, (q[1] - c.y) * c.z], c.r); return [this.W / 2 + v[0], this.H / 2 + v[1]]; }
}

const hojas = {};
const hoja = (n, w, h) => { const c = hojas[n]; if (c && c.width === w && c.height === h) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); return c; } return (hojas[n] = createCanvas(w, h)); };
/**
 * Dibuja algo en una hoja aparte y le pone la luz del lugar:
 * tinte: [[color, alfa, x0, x1]…] degradados de lado a lado; borde: {color, dx, dy, a} = filo de luz
 */
export const conLuz = (x, W, H, pinta, o = {}) => {
	const A = hoja('a', W, H), a = A.getContext('2d');
	a.save(); a.setTransform(x.getTransform()); pinta(a); a.restore();
	a.setTransform(1, 0, 0, 1, 0, 0);
	if (o.silueta) { a.globalCompositeOperation = 'source-in'; a.fillStyle = o.silueta; a.fillRect(0, 0, W, H); }
	for (const [color, al, x0 = 0, x1 = W] of o.tinte || []) {
		a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al;
		if (Array.isArray(color)) { const g = a.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, color[0]); g.addColorStop(1, color[1]); a.fillStyle = g; } else a.fillStyle = color;
		a.fillRect(0, 0, W, H); a.globalAlpha = 1;
	}
	x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
	x.drawImage(A, 0, 0);
	for (const [i, b] of (o.bordes || []).entries()) {
		const B = hoja('b' + i, W, H), q = B.getContext('2d');
		q.fillStyle = b.color; q.fillRect(0, 0, W, H);
		q.globalCompositeOperation = 'destination-in'; q.drawImage(A, 0, 0);
		q.globalCompositeOperation = 'destination-out'; q.drawImage(A, b.dx, b.dy);
		x.globalAlpha = b.a ?? 0.8; x.globalCompositeOperation = b.modo || 'source-over'; x.drawImage(B, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
	}
	x.restore();
};
