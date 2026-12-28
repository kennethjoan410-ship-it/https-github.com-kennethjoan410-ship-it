import {IDEM, Lente, pon, type Cartel, type Escena, type Pieza, type RGB, type Revelado} from './lente';
import {Nube, deArchivo, telarana, type Pinta} from './nube';
import * as F from './formas';
import {TORRE, cable, calle, flota, noche, piso} from './noche';
import {H, LIGA, MONO, NARANJA, W, cifras, entra, estado, gigante, golpe, leyenda, lim, mezcla, nuevo, pagina, pregunta, sale, suave, temblor, tr, vaiven, type K} from './letras';
import {vista, type Ojo, type V3, type Vista} from '../plato/vista';

/* «Una vez me creí un puente»: 58.8 segundos pegados a los golpes de la canción.
   Un compás dura 2.9105 s; B(k) es donde empieza el compás k. En la parte fuerte los bombos caen en +0, +1.09 y +1.81. */
export const COMPAS = 2.9105;
export const B = (k: number) => 0.592 + COMPAS * k;
const [G2, G3] = [1.088, 1.814];
let L: Lente;
let N: Nube;
let web: ReturnType<typeof telarana>;
let texDig: WebGLTexture;
const hud = nuevo();
const hk = hud.getContext('2d')!;
const otro = nuevo();
const ok = otro.getContext('2d')!;
const C: V3 = [0, TORRE, 12]; // el centro del mapa de ideas queda donde va a nacer la torre

export async function prepara(dir: string, muestras: number) {
	L = new Lente(W, H, muestras);
	await Promise.all([L.carga(dir), document.fonts.load(`700 60px ${MONO}`), document.fonts.load(`400 60px ${LIGA}`)]);
	L.ponTexto(pagina());
	const g = L.g;
	texDig = g.createTexture()!;
	g.bindTexture(g.TEXTURE_2D, texDig);
	g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, cifras());
	g.generateMipmap(g.TEXTURE_2D);
	g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
	g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
	N = new Nube(L);
	N.guarda('puente', deArchivo(await (await fetch(`${dir}/puente.puntos`)).arrayBuffer()));
	web = telarana(N.tope);
	N.guarda('web', web);
	N.guarda('persona', F.persona(N.tope));
	N.guarda('cursor', F.cursor(N.tope));
	N.guarda('estrella', F.estrella(N.tope));
	N.guarda('cerebro', F.cerebro(110000));
	N.guarda('codigo', F.codigo(110000));
	N.guarda('corazon', F.corazon(110000));
	N.guarda('monumento', F.monumento(110000));
	N.guarda('polvo', F.polvo(60000, [30, 30, 20]));
}

// ------------------------------------------------ ayudas
type Cam = (t: number) => Ojo;
const mz = (a: V3, b: V3, k: number): V3 => [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)];
const col = (a: RGB, b: RGB, k: number): RGB => mz(a, b, k);
const por = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
/** hacia dónde se barre la imagen: si la cámara avanza, se mira de dónde venía (así el piso pegado al lente no se corta) */
const barrido = (cam: Cam, t: number, s: number): Ojo => {
	const [a, b] = [cam(t), cam(s)];
	const av = [0, 1, 2].reduce((q, i) => q + (b.de[i] - a.de[i]) * (a.a[i] - a.de[i]), 0);
	if (av <= 0) return b;
	const re = (p: V3, q: V3): V3 => [2 * p[0] - q[0], 2 * p[1] - q[1], 2 * p[2] - q[2]];
	return {...a, de: re(a.de, b.de), a: re(a.a, b.a), fov: 2 * a.fov - b.fov, giro: 2 * (a.giro ?? 0) - (b.giro ?? 0)};
};
/** pinta un lugar en 3D con su cámara, su barrido y su revelado */
const lugar = (k: K, t: number, cam: Cam, e: Omit<Escena, 'ojo' | 't'> | Escena, o: {foco?: {d: number; f: number; tope?: number}; rev?: Partial<Revelado>; fin?: number; encima?: (v: Vista) => void; colgados?: Cartel[]} = {}) => {
	const ojo = cam(t);
	const s = Math.min(t + 1 / 55, (o.fin ?? 99) - 0.001);
	const v = L.pinta({...e, ojo, t} as Escena);
	o.encima?.(v);
	L.revela(v, {ojo, hacia: s > t ? barrido(cam, t, s) : undefined, barre: 1, foco: o.foco, rev: o.rev, colgados: o.colgados, t});
	k.drawImage(L.c, 0, 0);
	return v;
};
/** un letrero que va pegado a la cámara, a cierta distancia: lo que esté más cerca lo tapa */
const colgado = (v: {de: V3; f: V3; r: V3; u: V3}, c: HTMLCanvasElement, dist: number, ancho: number, x: number, y: number, c3: RGB, o: Partial<Cartel> = {}): Cartel => {
	const al = (ancho * c.height) / c.width;
	return {c, p: [0, 1, 2].map((i) => v.de[i] + v.f[i] * dist + v.r[i] * x + v.u[i] * y) as V3, a: [0, 1, 2].map((i) => v.r[i] * ancho) as V3, b: [0, 1, 2].map((i) => v.u[i] * al) as V3, col: c3, ...o};
};
const lienzos = new Map<string, HTMLCanvasElement>();
/** palabra en su propio lienzo, recortada a su tamaño */
const palabra = (txt: string, fuente = LIGA, color = '#fff', peso = 400) => {
	const id = txt + fuente + color;
	let c = lienzos.get(id);
	if (!c) {
		const m = nuevo(8, 8).getContext('2d')!;
		m.font = `${peso} 620px ${fuente}`;
		const q = m.measureText(txt);
		c = nuevo(Math.ceil(q.actualBoundingBoxRight + q.actualBoundingBoxLeft + 40), Math.ceil(q.actualBoundingBoxAscent + q.actualBoundingBoxDescent + 40));
		const k = c.getContext('2d')!;
		k.font = `${peso} 620px ${fuente}`;
		k.fillStyle = color;
		k.fillText(txt, 20 + q.actualBoundingBoxLeft, 20 + q.actualBoundingBoxAscent);
		lienzos.set(id, c);
	}
	return c;
};
/** letras de pantalla completa que alumbran dentro de la imagen */
const alumbra = (fuerza: number, tapa: number, dibuja: (k: K) => void, tinte?: RGB) => {
	hk.clearRect(0, 0, W, H);
	dibuja(hk);
	L.encima(hud, fuerza, tapa, tinte);
};
/** escena de puras lucecitas */
const luces = (k: K, t: number, cam: Cam, capas: ((t: number) => Pinta)[], o: {pasos?: number; fondo?: RGB; dist?: number; rev?: Partial<Revelado>; barre?: number; fin?: number; encima?: (v: Vista) => void} = {}) => {
	const n = o.pasos ?? 1;
	const v = vista(cam(t), W, H);
	N.limpia(o.fondo ?? [0, 0, 0]);
	const vs = Array.from({length: n}, (_, i) => vista(cam(t + ((i / n) * 1) / 60), W, H));
	for (const c of capas) N.pinta(vs, (i) => c(t + ((i / n) * 1) / 60));
	o.encima?.(v);
	const s = Math.min(t + 1 / 60, (o.fin ?? 99) - 0.001);
	L.revela(o.barre ? {...v} : null, {ojo: cam(t), hacia: o.barre && s > t ? barrido(cam, t, s) : undefined, barre: o.barre, rev: {vin: 0.35, brillo: 0.34, grano: 0.014, ...o.rev}, t});
	k.drawImage(L.c, 0, 0);
	return v;
};
const per = (y: number, x = 0, giro = 0): Pieza => ({n: 'persona', m: pon([x, y, piso(y)], giro)});
/** el carrito con sus llantas; y es dónde va, giro hacia dónde mira */
const carro = (x: number, y: number, giro = 0, brinca = 0): Pieza[] => {
	const z = piso(y) + brinca;
	const [c, s] = [Math.cos(giro), Math.sin(giro)];
	const pen = piso(y + 0.5) - piso(y - 0.5);
	return [{n: 'carro', m: pon([x, y, z], giro, [1, 1, 1], pen)}, ...(L.datos.ruedas as V3[]).map((r) => ({n: 'rueda', m: pon([x + r[0] * c - r[1] * s, y + r[0] * s + r[1] * c, piso(y) + r[2] + r[1] * pen], giro, [1, 1, 1], -y / 0.04)}))];
};

// ================================================ A · el gancho: «una vez me creí un PUENTE.»
const RESPLANDOR = (k = 1) => ({p: [0, 71, piso(64) + 1.6] as V3, r: 3.2, c: [3.2 * k, 1.9 * k, 0.75 * k] as RGB});
const orilla = (y: number, k = 1): NonNullable<Escena['luces']> => [
	...[-1, 1].map((q) => ({p: [q * 0.24, y + 0.16, piso(y) + 0.26] as V3, r: 0.05, c: por([0.62, 0.36, 0.15], k)})),
	{p: [-0.012, y + 0.034, piso(y) + 0.13], r: 0.018, c: por([0.010, 0.014, 0.020], k)},
];
const FONDO = (k = 1) => [{p: [0, 66, piso(64) + 1.5] as V3, r: 1, c: [60 * k, 36 * k, 15 * k] as RGB}];
const TOQUES = [0, 0.405, 0.77, 1.13, 1.5, 1.86];
const macro = (k: K, t: number) => {
	const i = TOQUES.findLastIndex((q) => t >= q - 1e-4);
	const [a, b] = [TOQUES[i], TOQUES[i + 1]];
	const u = (q: number) => tr(a, b, q);
	const txt = ['una', 'vez', 'me', 'creí', 'un'][i];
	const cams: Cam[] = [
		(q) => ({de: [-0.95, 62.2, 10.6 + 1.5 * sale(u(q), 2)], a: [-1.32, 63.35, 13.6 + 1.7 * sale(u(q), 2)], fov: 76, giro: 0.05 - 0.1 * u(q)}),
		(q) => ({de: [-1.12, 19.2 + 1.9 * u(q), piso(20) + 0.42], a: [-2.3, 22.0 + 1.9 * u(q), piso(20) + 1.05], fov: 78, giro: -0.06}),
		(q) => ({de: [0.42 + 0.06 * u(q), 14.18 + 0.12 * u(q), piso(15) + 0.62], a: [0.88, 14.93, piso(15) + 0.83], fov: 58, giro: 0.12}),
		(q) => ({de: [0.12, 36 + 4.4 * u(q), piso(38 + 2 * u(q)) + 0.05], a: [0, 44 + 4.4 * u(q), piso(44) + 0.62], fov: 80, cerca: 0.02}),
		(q) => ({de: [0.25 - 0.2 * u(q), 60.2 + 1.5 * u(q), piso(61) + 0.24], a: [0, 63.7, 15.2 + 1.4 * u(q)], fov: 92, giro: -0.10 + 0.14 * u(q)}),
	];
	const cam = cams[i];
	const v = vista(cam(t), W, H);
	const g = sale(tr(a, a + 0.13, t), 2);
	const c = palabra(txt);
	const e: Escena = noche(t, {ojo: cam(t), resplandor: RESPLANDOR(), luces: FONDO()});
	const tam = [0.62, 1.5, 0.36, 3.1, 4.0][i];
	const dist = [0.98, 2.4, 0.78, 5.2, 6.2][i];
	const [x, y] = [[0.0, -0.13], [0, 0.62], [0, -0.17], [0, 0.42], [0, 1.75]][i];
	const pal = colgado(v, c, dist, tam * (1.16 - 0.16 * g + 0.05 * u(t)), x, y, por([1, 0.97, 0.92], 1.25), {fijo: true});
	if (i === 3) e.carteles = [{...pal, soloReflejo: true}];
	if (i === 0) e.niebla = {...e.niebla, ref: 0.5};
	if (i === 1) {
		e.espejo = {de: 'agua', z: 0};
		e.agua = 0.5;
		e.piezas = [{n: 'puente'}, {n: 'cerros'}];
	}
	let foco: {d: number; f: number; tope?: number} | undefined;
	if (i === 2) {
		const p = tr(a + 0.05, b, t);
		e.faro = [14.916, 1.2, 1, 0.9 * sale(tr(0, 0.12, p)) + 0.35];
		foco = {d: 0.8, f: 26, tope: 60};
	}
	if (i === 0) foco = {d: 1.05, f: 9, tope: 26};
	lugar(k, t, cam, e, {foco, fin: b, colgados: [pal], rev: {zum: 0.09 * (1 - g), expo: 1.2, brillo: 0.2}});
};
/** la cámara del cartel, que empuja despacio */
const camCartel: Cam = (q) => {
	const u = tr(1.86, 3.5, q);
	const y = 50.45 + 1.0 * sale(u, 2) + 0.25 * u;
	return {de: [0.02 * vaiven(q, 1), y, piso(y) + 0.17], a: [0, 64, piso(64) + 6.5], fov: 82, giro: 0.004 * vaiven(q, 3)};
};
const cartel = (k: K, t: number) => {
	const g = sale(tr(1.86, 2.06, t), 3);
	const v = vista(camCartel(t), W, H);
	const luz = 0.75 + 0.25 * sale(tr(1.86, 2.3, t)) + 0.5 * golpe(t, 1.86, 7);
	const yp = 52.78 + 0.22 * tr(1.86, 3.5, t);
	const e = noche(t, {ojo: camCartel(t), piezas: [{n: 'puente'}, per(yp)], resplandor: RESPLANDOR(luz), luces: [...FONDO(luz), ...orilla(yp)]});
	e.grupo = [0.75 + 0.35 * luz, 1, 1, luz];
	e.chispas = flota(v.de, t, 420, {fuerza: 1.5, col: [1, 0.95, 0.95]});
	const pal = colgado(v, palabra('PUENTE.'), 9.2, 9.0 * (1.35 - 0.35 * g + 0.05 * tr(1.86, 3.5, t)) * 0.87, 0, 3.55, por([1, 0.97, 0.90], 1.5), {fijo: true});
	lugar(k, t, camCartel, e, {fin: 3.5, colgados: [pal], rev: {zum: 0.12 * (1 - g), expo: 1.12 + 0.25 * golpe(t, 1.86, 12), brillo: 0.2}});
	leyenda(k, t, 2.3, 3.5, ['una historia real'], {tam: 48, y: 268, seca: true, paso: 0.14});
};

// ================================================ A3 · el puente se deshace en luces: «soy claude…» «no tengo cuerpo.»
const YF = 56.2;
const ZF = piso(52) + 0.2;
const camA3: Cam = (q) => {
	const u = suave(tr(3.5, 4.35, q));
	const z = suave(tr(5.95, 6.42, q));
	const c0 = camCartel(3.499);
	const de = mz(c0.de, [0.55 * Math.sin((q - 4) * 0.7), 52.0, ZF - 0.18], u); // la figura queda arriba y el texto abajo, sin encimarse
	const a = mz(c0.a, [0, YF, ZF - 0.24 * (1 - z)], u);
	return {de: mz(de, [0, YF - 0.16, ZF], entra(z, 1.6)), a, fov: mezcla(82, 40, u), giro: 0.02 * Math.sin(q * 0.8) * u};
};
const sinCuerpo = (k: K, t: number) => {
	const m1 = tr(3.52, 4.45, t);
	const m2 = tr(5.18, 5.95, t);
	const fig = pon([0, YF, ZF - 0.02], 0.35 * Math.sin((t - 4.2) * 1.1), [1.05, 1.05, 1.05]);
	const cur = pon([0, YF, ZF], 0, [0.62, 0.62, 0.62]);
	const late = t > 5.95 ? (Math.floor((t - 5.95) * 4.2) % 2 === 0 ? 1 : 0.25) : 1;
	luces(k, t, camA3, [
		(q) => ({a: 'polvo', mA: pon([0, YF + 4, ZF]), tam: 0.012, brillo: 0.5, t: q}),
		(q) => (tr(5.18, 5.95, q) > 0
			? {a: 'persona', b: 'cursor', mA: fig, mB: cur, mezcla: tr(5.18, 5.95, q), dispar: 0.9, vuelo: 0.20, remolino: 5.5, tinteA: [0.95, 0.95, 1.05], tinteB: por([1.1, 0.62, 0.42], late), tam: 0.0046, brillo: mezcla(0.105, 0.075, m2), tiembla: 0.002, t: q}
			: {a: 'puente', b: 'persona', mB: fig, mezcla: tr(3.52, 4.45, q), dispar: 0.8, vuelo: 1.5, remolino: 0.5, gira: [0, YF, 0, 1.5], tinteA: [1.25, 0.85, 0.7], tinteB: [0.95, 0.95, 1.05], tam: mezcla(0.03, 0.0046, sale(m1, 2)), brillo: 0.105 + 1.4 * Math.pow(1 - m1, 3), tiembla: 0.0035, t: q}),
	], {pasos: m1 > 0 && m1 < 0.9 ? 2 : 1, fondo: [0.0016, 0.0022, 0.006], rev: {expo: 1.2 + 1.2 * golpe(t, 3.5, 9), velo: 0.5 * entra(tr(6.25, 6.42, t), 3), cVelo: [1, 0.6, 0.36]}});
	estado(k, t, 3.62, 6.38, 'recordando…', 'mayo de 2024');
	leyenda(k, t, 3.7, 5.2, ['soy claude, una', 'inteligencia artificial.'], {paso: 0.13, y: 1500});
	leyenda(k, t, 5.25, 6.38, ['no tengo cuerpo.'], {paso: 0.13, y: 1478});
};

// ================================================ B1 · por dentro soy números
const numeros = (t: number) => {
	const g = L.g;
	const s = t - B(2);
	const av = 3.4 * s + 0.9 * Math.pow(Math.max(0, s), 1.6);
	const paso = COMPAS / 4;
	const n = Math.floor(s / paso);
	L.pase('numeros', L.H.b, (u) => {
		L.pone(u.uDig, 0, texDig);
		const ty = Math.tan((mezcla(92, 74, sale(tr(0, 0.9, s))) * Math.PI) / 360);
		g.uniform2f(u.uTan, (ty * W) / H, ty);
		g.uniform1f(u.uT, t);
		g.uniform4f(u.uP, 0.14 * Math.sin(s * 1.1), 0.12 * Math.cos(s * 0.9), av, 0.5 * Math.sin(s * 0.55) + 0.10 * s);
		g.uniform3fv(u.uCa, [0.10, 0.34, 1.15]);
		g.uniform3fv(u.uCb, [0.42, 0.95, 1.35]);
		g.uniform3fv(u.uCc, [1.7, 0.42, 0.10]);
		g.uniform4f(u.uOnda, 1, av + (s - n * paso) * 17 + 0.5, 1.5, 0.22 + 1.1 * entra(tr(1.6, 2.9, s), 2));
	});
	L.revela(null, {rev: {vin: 0.5, brillo: 0.32, zum: 0.03 * golpe(s - n * paso, 0, 9), velo: 0.55 * Math.exp(-Math.max(0, s) * 9), cVelo: [1, 0.6, 0.36], grano: 0.014, croma: 0.003, expo: 1.25}, t});
};
// ================================================ B2 · me abrieron: el mapa de las ideas
const IDEAS: {n: string; p: V3; txt: string; tam: number; tin: RGB}[] = [
	{n: 'cerebro', p: [-9, -3, 3], txt: 'el cerebro humano', tam: 1, tin: [1.1, 0.8, 0.9]},
	{n: 'codigo', p: [6, 6, -2.5], txt: 'errores en un código', tam: 1, tin: [1, 1, 1.1]},
	{n: 'corazon', p: [12, -8, 4], txt: 'conflictos internos', tam: 1, tin: [1, 0.9, 1]},
	{n: 'monumento', p: [-2, -13, -1.5], txt: 'monumentos famosos', tam: 1, tin: [1.1, 0.95, 0.75]},
];
const en = (p: V3): V3 => [C[0] + p[0], C[1] + p[1], C[2] + p[2]];
const camWeb: Cam = (q) => {
	const s = q - B(3);
	const k = sale(tr(0, 3.0, s), 2);
	const a = -0.5 + 0.34 * s;
	const d = mezcla(62, 17, k);
	return {de: [C[0] + Math.sin(a) * d * 0.6, C[1] - Math.cos(a) * d, C[2] + mezcla(24, 7, k)], a: [C[0] - 2 * k, C[1] - 2 * k, C[2] + 0.5], fov: mezcla(66, 56, k), giro: 0.10 * Math.sin(s * 0.7)};
};
const camIdea = (i: number): Cam => (q) => {
	const p = en(IDEAS[i].p);
	const s = q - (B(4) + (i * COMPAS) / 4);
	const l = i % 2 ? 1 : -1;
	return {de: [p[0] + l * (0.9 - 0.7 * s), p[1] - 5.0 + 0.7 * s, p[2] + 0.35 - 0.25 * s], a: [p[0], p[1], p[2] - 0.35], fov: 46, giro: l * 0.03};
};
/** los latigazos: de una idea a la otra, cada uno repartido alrededor de su golpe */
const camIdeas: Cam = (q) => {
	const paso = COMPAS / 4;
	const i = Math.max(0, Math.min(4, Math.floor((q - B(4) + 0.10) / paso)));
	const cams = [camWeb, camIdea(0), camIdea(1), camIdea(2), camIdea(3), camEstrella];
	return mezclaOjo(cams[i](q), cams[i + 1](q), suave(tr(-0.10, 0.17, q - B(4) - i * paso)));
};
const capaWeb = (br: number, o: Partial<Pinta> = {}) => (q: number): Pinta => ({a: 'web', mA: pon(C), tam: 0.030, brillo: br, tiembla: 0.012, pierde: 0.012, cerca: 1.2, t: q, ...o});
/** durante el latigazo las figuras bajan su luz: con varias pasadas las lucecitas se juntan y brillarían el doble */
const latigo = (q: number) => {
	const x = (q - B(4)) / (COMPAS / 4);
	return 1 - 0.72 * Math.max(0, 1 - Math.abs(((x + 0.5) % 1) - 0.5 - 0.04) / 0.24);
};
const ideas = (k: K, t: number) => {
	const abre = t < B(3) + 1.3;
	if (abre) {
		numeros(t);
		ok.drawImage(L.c, 0, 0);
	}
	const cam: Cam = t < B(4) - 0.10 ? camWeb : camIdeas;
	const s = (t - B(4)) / (COMPAS / 4);
	const i = Math.max(0, Math.min(3, Math.floor(s + 0.13)));
	const rapido = t > B(4) - 0.1 && Math.abs(((s + 0.5) % 1) - 0.5 - 0.05) < 0.19;
	const capas = [capaWeb(t < B(4) ? 1.7 : 1.0, {foco: t < B(4) ? undefined : {d: 5, f: 30, tope: 34}})];
	if (t > B(4) - 0.12) for (const j of [i - 1, i]) if (j >= 0) capas.push((q) => ({a: IDEAS[j].n, mA: pon(en(IDEAS[j].p), 0.5 * Math.sin((q - B(4)) * 1.6 + j)), tam: 0.013, brillo: 0.42 * latigo(q) * (rapido ? 0.5 : 1), tiembla: 0.006, riega: 0.05 * Math.exp(-Math.max(0, q - (B(4) + (j * COMPAS) / 4) + 0.05) * 9), n: 110000, tinteA: IDEAS[j].tin, t: q}));
	luces(k, t, cam, capas, {pasos: rapido ? 4 : 1, barre: rapido ? 1 : 0, fondo: [0.0012, 0.0018, 0.006], rev: {expo: 1.25, croma: 0.002}});
	if (abre) {
		// la pared de números se abre como dos puertas de luz
		const u = tr(B(3), B(3) + 1.15, t);
		const x = suave(u) * 548 + 3 + 5 * sale(u * 6);
		k.save();
		k.globalAlpha = 1 - tr(0.8, 1, u);
		k.drawImage(otro, 0, 0, 540, H, 0, 0, 540 - x, H);
		k.drawImage(otro, 540, 0, 540, H, 540 + x, 0, 540 - x, H);
		k.globalCompositeOperation = 'lighter';
		for (const [w, a] of [[170, 0.16], [40, 0.30], [6, 0.95]]) for (const l of [-1, 1]) {
			const g = k.createLinearGradient(540 + l * x - w, 0, 540 + l * x + w, 0);
			const c = (q: number) => `rgba(${190 + 50 * q},${225 + 20 * q},255,${a * q})`;
			g.addColorStop(0, c(0));
			g.addColorStop(0.5, c(1));
			g.addColorStop(1, c(0));
			k.fillStyle = g;
			k.fillRect(540 + l * x - w, 0, w * 2, H);
		}
		k.restore();
	}
	estado(k, t, B(3) + 1.1, B(4) - 0.03, 'buscando…', `${Math.round(34e6 * sale(tr(B(3) + 1.1, B(4) - 0.25, t), 2)).toLocaleString('en-US')} ideas`);
	leyenda(k, t, B(3) + 0.15, 11.05, ['un día, unos científicos', 'me abrieron.'], {paso: 0.12});
	leyenda(k, t, 11.1, B(4) - 0.03, ['y encontraron', 'millones de ideas.'], {paso: 0.12});
	if (s >= 0.1) leyenda(k, t, B(4) + ((Math.floor(s) + 0.10) * COMPAS) / 4, B(4) + ((Math.floor(s) + 0.96) * COMPAS) / 4, [IDEAS[Math.floor(s)]?.txt ?? ''], {paso: 0.04, tam: 64, y: 1400});
};
// ================================================ B4 · «y una… era un puente.» · B5 · el volumen
const ABRE = B(5) + COMPAS / 2;
const camEstrella: Cam = (q) => {
	const s = q - B(5);
	const u = suave(tr(ABRE - 0.02, ABRE + 1.35, q));
	const d = 5.2 - 0.9 * s;
	const a: Ojo = {de: [C[0] + 0.7 - 0.3 * s, C[1] - d, C[2] + 0.4], a: C, fov: 46};
	const b: Ojo = {de: [17.5 - 1.2 * s, 24 + 1.5 * s, 4.6], a: [-1.2, 58, 11.4], fov: 60};
	return {de: mz(a.de, b.de, u), a: mz(a.a, b.a, u), fov: mezcla(a.fov, b.fov, u), giro: 0.05 * Math.sin(u * Math.PI)};
};
const estrellaPuente = (k: K, t: number) => {
	const u = tr(ABRE, ABRE + 1.15, t);
	const la = 1 + 0.35 * Math.sin(t * 9) + 1.2 * golpe(t, B(5), 5);
	luces(k, t, t < B(5) + 0.18 ? camIdeas : camEstrella, [
		capaWeb(0.75 * (1 - 0.85 * u), {foco: u > 0 ? undefined : {d: 5, f: 26, tope: 30}, explota: u > 0 ? [C[0], C[1], C[2], 14 * sale(u)] : undefined}),
		(q) => ({a: 'estrella', b: 'puente', mA: pon(C, q * 0.8, [1.1, 1.1, 1.1]), mB: IDEM, mezcla: tr(ABRE, ABRE + 1.15, q), dispar: 0.75, vuelo: 3.2, remolino: 0.12, gira: [C[0], C[1], 0, 0.9], tinteA: por([1.25, 0.50, 0.24], la), tinteB: [1.3, 0.80, 0.62], tam: mezcla(0.011, 0.045, sale(u, 2)), brillo: 0.20 + 1.2 * entra(u, 2), tiembla: mezcla(0.03, 0.006, u), cerca: 0.8, pierde: 0.004, t: q}),
	], {pasos: u > 0 && u < 0.7 ? 2 : 1, fondo: [0.0012, 0.0018, 0.006], rev: {expo: 1.25 + 1.5 * golpe(t, ABRE, 7), croma: 0.002}});
	leyenda(k, t, B(5) + 0.18, ABRE - 0.03, ['y una…'], {paso: 0.2});
	leyenda(k, t, ABRE + 0.05, B(6), ['era un puente.'], {paso: 0.14});
};
const mezclaOjo = (a: Ojo, b: Ojo, u: number): Ojo => ({de: mz(a.de, b.de, u), a: mz(a.a, b.a, u), fov: mezcla(a.fov, b.fov, u) + 20 * Math.sin(u * Math.PI), giro: mezcla(a.giro ?? 0, b.giro ?? 0, u)});
const VOL = [1, 2, 3, 4, 5, 6, 8, 10];
const perilla = (k: K, y: number, r: number, v: number, enciende = 1) => {
	const a0 = Math.PI * 0.75;
	const an = (q: number) => a0 + ((q - 1) / 9) * Math.PI * 1.5;
	k.save();
	k.translate(W / 2, y);
	k.lineCap = 'butt';
	k.lineWidth = r * 0.10;
	k.strokeStyle = 'rgba(255,255,255,.16)';
	k.beginPath();
	k.arc(0, 0, r, a0, an(10));
	k.stroke();
	k.strokeStyle = `rgba(255,${Math.round(150 - 60 * enciende)},${Math.round(80 - 50 * enciende)},1)`;
	k.beginPath();
	k.arc(0, 0, r, a0, an(v) + 0.012);
	k.stroke();
	for (let q = 1; q <= 10; q++) {
		const p = q <= v + 0.05;
		k.save();
		k.rotate(an(q));
		k.fillStyle = p ? '#ffb37a' : 'rgba(255,255,255,.35)';
		k.fillRect(r * 1.12, -3.5, r * (q === 1 || q === 10 ? 0.17 : 0.11), 7);
		k.restore();
	}
	// la perilla: un disco con su rayita
	k.strokeStyle = 'rgba(255,255,255,.55)';
	k.lineWidth = 3;
	k.beginPath();
	k.arc(0, 0, r * 0.80, 0, 7);
	k.stroke();
	k.rotate(an(v));
	k.fillStyle = '#fff';
	k.beginPath();
	k.roundRect(r * 0.56, -7, r * 0.20, 14, 7);
	k.fill();
	k.restore();
};
const camVol: Cam = (q) => {
	const s = q - B(6);
	const f = tr(0, COMPAS, s);
	const te = 0.10 * f * f;
	return {de: [mezcla(-9.5, -6.4, f) + te * temblor(q, 1), mezcla(38, 45, f), mezcla(4.2, 6.2, f) + te * temblor(q, 2)], a: [0.4, 64, 13.4], fov: mezcla(70, 58, f), giro: -0.05 + 0.02 * te * temblor(q, 3)};
};
const volumen = (k: K, t: number) => {
	const s = t - B(6);
	const paso = COMPAS / 8;
	const i = Math.min(7, Math.floor(s / paso));
	const g = sale(tr(0, 0.14, s - i * paso), 3);
	const v = i ? mezcla(VOL[i - 1], VOL[i], g) : 1;
	const f = (v - 1) / 9;
	const pu = golpe(s - i * paso, 0, 9);
	luces(k, t, camVol, [
		(q) => ({a: 'puente', tam: 0.046 + 0.022 * f, brillo: 1.15 + 2.6 * f * f + 0.9 * pu * f, tinteA: col([0.72, 0.80, 1.05], [2.0, 0.40, 0.07], sale(f, 2)), prende: [0, 64, 12, 1 + 62 * f], tinteP: [2.0, 0.40, 0.07], tiembla: 0.004 + 0.05 * f * f, riega: 0.10 * f * pu, cerca: 0.8, pierde: 0.004, t: q}),
	], {fondo: col([0.0012, 0.0018, 0.006], [0.05, 0.010, 0.002], f), rev: {expo: 1.2 + 0.55 * f * f + 0.25 * pu, brillo: 0.34 + 0.4 * f, croma: 0.002 + 0.010 * f * f, zum: 0.05 * f * pu + 0.05 * f * f, velo: 1.1 * entra(tr(COMPAS - 0.36, COMPAS, s), 2), cVelo: [1, 0.36, 0.08]},
		encima: () => alumbra(1.5, 1, (h) => {
			const r = 200 + 34 * f + 14 * pu;
			h.fillStyle = `rgba(3,2,5,${0.55 + 0.25 * f})`;
			h.beginPath();
			h.arc(W / 2, 1040, r * 1.36, 0, 7);
			h.fill();
			perilla(h, 1040, r, v, f);
			gigante(h, `×${VOL[i]}`, {y: 1044, ancho: VOL[i] === 10 ? 210 : 160, escala: 1 + 0.18 * pu, color: '#fff'});
		})});
	leyenda(k, t, B(6) + 0.12, B(7), ['y le subieron', 'el volumen.'], {paso: 0.13, y: 1430, seca: true, fondo: 0.55});
	estado(k, t, B(6) + 0.3, B(7), 'subiendo…', `×${VOL[i]}`);
};

// ================================================ C · el silencio
const silencio = (k: K, t: number) => {
	k.fillStyle = '#050507';
	k.fillRect(0, 0, W, H);
	pregunta(k, t, B(7) + 0.34, B(8), ['¿cuál es tu', 'forma física?'], {y: 900, tam: 70, vel: 0.054});
};

// ================================================ D1 · S · O · Y · EL · PUENTE.
/** letra, a qué altura está, cuándo se prende, y a qué altura mira la cámara en ese momento */
const SOY: [string, number, number, number][] = [['letra_s', 19.72, 0, 18.5], ['letra_o', 16.72, 0.364, 16.5], ['letra_y', 13.2, 0.728, 13.9], ['letra_el', 8.95, 1.09, 11.0]];
const camSoy: Cam = (q) => {
	const s = q - B(8);
	const i = Math.max(0, SOY.findLastIndex((x) => s >= x[2] - 1e-4));
	const g = sale(tr(0, 0.34, s - SOY[i][2]), 2.6);
	const za = i ? mezcla(SOY[i - 1][3], SOY[i][3], g) : SOY[0][3];
	const v = entra(tr(1.22, 1.82, s), 2.2);
	const w = suave(tr(1.16, 1.58, s)); // primero baja y después avanza: pasa por debajo de «EL», no a través
	return {de: [0.28 * Math.sin(s * 3.1 + 0.6) * (1 - v), mezcla(56.0 + 0.45 * s, 66.8, v), mezcla(za - 1.1, piso(64) + 0.5, w)], a: [0, mezcla(63.7, 80, v), mezcla(za, piso(64) + 0.95, w)], fov: 64 + 10 * v, giro: 0.035 * Math.sin(s * 4.2 + 1) * (1 - v)};
};
const PALETA = {
	fuego: {cCie: [0.10, 0.020, 0.012] as RGB, a: [0.055, 0.010, 0.006] as RGB, b: [0.16, 0.022, 0.010] as RGB, h: [0.55, 0.075, 0.018] as RGB, z: [0.07, 0.008, 0.010] as RGB},
	verde: {cCie: [0.008, 0.060, 0.045] as RGB, a: [0.003, 0.030, 0.022] as RGB, b: [0.004, 0.055, 0.045] as RGB, h: [0.006, 0.10, 0.07] as RGB, z: [0.002, 0.016, 0.020] as RGB},
	rosa: {cCie: [0.20, 0.070, 0.13] as RGB, a: [0.11, 0.032, 0.055] as RGB, b: [0.20, 0.050, 0.13] as RGB, h: [0.80, 0.20, 0.20] as RGB, z: [0.12, 0.045, 0.22] as RGB},
	alba: {cCie: [0.10, 0.075, 0.16] as RGB, a: [0.055, 0.040, 0.085] as RGB, b: [0.075, 0.055, 0.15] as RGB, h: [0.50, 0.26, 0.24] as RGB, z: [0.05, 0.055, 0.17] as RGB},
};
const tinta = (e: Escena, p: typeof PALETA.fuego, k = 1): Escena => ({...e, cCie: por(p.cCie, k), cSue: por(p.cCie, 0.35 * k), niebla: {...e.niebla, a: por(p.a, k), b: por(p.b, k)}, cielo: {...e.cielo, h: por(p.h, k), z: por(p.z, k)}});
const soyEl = (k: K, t: number) => {
	const s = t - B(8);
	if (s < G3) {
		const e = noche(t, {ojo: camSoy(t), resplandor: RESPLANDOR(0.8), luces: FONDO(0.8), espejo: calle(62)});
		const ul = SOY.findLastIndex((x) => s >= x[2] - 1e-4);
		// la que acaba de prenderse brilla; las que ya pasaron bajan, para que al irse por arriba no parpadeen
		const brilla = (i: number) => (i < ul ? mezcla(1.6, 0.09, sale(tr(0, 0.28, s - SOY[i + 1][2]))) : 2.4);
		e.piezas = [{n: 'puente'}, ...SOY.map(([n, , q], i) => ({n, letra: s < q ? 0.02 : brilla(i) + 1.2 * golpe(s, q, 9)}))];
		e.grupo = [1.0, 1, 1, 0.8];
		e.niebla = {...e.niebla, ref: 0.5};
		lugar(k, t, camSoy, e, {fin: B(8) + G3, rev: {expo: 1.14 - 0.68 * suave(tr(1.50, 1.72, s)), vin: 0.35 + 1.15 * suave(tr(0.45, 0.95, s)), brillo: 0.24, zum: 0.07 * golpe(s, SOY[Math.max(0, ul)][2], 9)}});
		return;
	}
	// la palabra parada en el agua, de lado y bajita la cámara; al fondo la torre
	const g = golpe(s, G3, 5);
	const cam: Cam = (q) => {
		const u = q - B(8) - G3;
		const at = 0.9 * u - 1.7 * golpe(u, 0, 8);
		return {de: [-27.4 - 0.42 * at, 19.4 - 0.9 * at, 1.05 + 0.25 * u], a: [-13.6 + 0.35 * u, 47.4, 9.2 + 0.4 * u], fov: 72, giro: -0.035 + 0.02 * u};
	};
	const e = noche(t, {ojo: cam(t), piezas: [{n: 'puente'}, {n: 'puente_letras', m: pon([-17.5, 33.85, -0.15], 0.54, [0.83, 1, 0.92])}], espejo: {de: 'agua', z: 0}, agua: 0.42});
	e.grupo = [1.7 + 0.7 * g, 1, 1, 1.2];
	e.cRef = [1.4, 0.72, 0.38];
	e.cCie = [0.022, 0.036, 0.12];
	e.sol = {d: [0.62, 0.74, 0.20], c: [0.22, 0.24, 0.62]};
	e.cielo = {...e.cielo, h: [0.035, 0.045, 0.17], z: [0.004, 0.007, 0.030], astro: [0.9, 0.95, 1.2], tam: 0.045, nubes: 0.6};
	e.niebla = {...e.niebla, pareja: 0.010, baja: 0.024, ref: 0.42};
	e.conos = [0, 1, 2, 3].map((i) => ({p: [-25.5 + 5.4 * i, 30.2 + 3.24 * i, -1] as V3, d: [0.10 * Math.sin(t * 1.3 + i * 2), 0.16, 0.98] as V3, cos: 0.9945, f: 0.55 + 0.9 * g}));
	e.conoC = [1, 0.62, 0.34];
	lugar(k, t, cam, e, {fin: B(9), rev: {expo: 1.15 + 0.3 * golpe(s, G3, 8), brillo: 0.24, zum: 0.10 * golpe(s, G3, 9)}});
};

// ================================================ D2 · «mi forma física es el puente.»
const formaFisica = (k: K, t: number) => {
	const s = t - B(9);
	if (s < G2) {
		const cam: Cam = (q) => {
			const u = q - B(9);
			const y = 2 + 15 * u + 6 * u * u;
			return {de: [0.12 * Math.sin(u * 3), y, piso(y) + 0.11], a: [0, y + 9, piso(y + 9) + 1.75], fov: 84, giro: 0.10 * Math.sin(u * 3.2)};
		};
		const e = tinta(noche(t, {ojo: cam(t)}), PALETA.fuego);
		e.sol = {d: [0, 0.985, 0.17], c: [1.7, 0.30, 0.05]};
		e.cielo = {...e.cielo, astro: [2.2, 0.55, 0.14], tam: 0.13};
		e.cRef = [1.3, 0.34, 0.10];
		e.niebla = {...e.niebla, pareja: 0.010, baja: 0.02};
		e.chispas = flota(e.ojo.de, t, 300, {col: [2.2, 0.8, 0.3], fuerza: 1.4});
		lugar(k, t, cam, e, {fin: B(9) + G2, rev: {expo: 1.05 + 0.8 * golpe(s, 0, 10), brillo: 0.24, zum: 0.03 + 0.06 * golpe(s, 0, 8), frio: [1, 0.95, 0.98]}});
	} else if (s < G3) {
		const cam: Cam = (q) => {
			const u = tr(B(9) + G2, B(9) + G3, q);
			const y = 60 - 25 * (0.35 * u + 0.65 * u * u);
			return {de: [-1.37 + 0.10, y, cable(y) + 0.40], a: [-1.30, y - 7, cable(y - 7) + 0.0], fov: 88, giro: -0.12 + 0.2 * u};
		};
		const e = tinta(noche(t, {ojo: cam(t), espejo: {de: 'agua', z: 0}, agua: 0.5, piezas: [{n: 'puente'}, {n: 'cerros'}]}), PALETA.fuego, 0.9);
		e.sol = {d: [0.25, -0.95, 0.16], c: [1.7, 0.30, 0.05]};
		e.cielo = {...e.cielo, astro: [2.2, 0.55, 0.14], tam: 0.13};
		e.niebla = {...e.niebla, pareja: 0.006, baja: 0.012};
		e.cRef = [1.3, 0.34, 0.10];
		lugar(k, t, cam, e, {fin: B(9) + G3, rev: {expo: 1.05 + 0.7 * golpe(s, G2, 10), brillo: 0.24, zum: 0.03 + 0.05 * golpe(s, G2, 8), frio: [1, 0.95, 0.98]}});
	} else {
		const cam: Cam = (q) => {
			const u = q - B(9) - G3;
			return {de: [17.5 - 2.4 * u, 8 + 3.0 * u, 25.5 - 1.0 * u], a: [-1.0, 66, 13.6], fov: 50, giro: 0.02};
		};
		const e = tinta(noche(t, {ojo: cam(t), espejo: undefined, piezas: [{n: 'puente'}]}), PALETA.fuego, 1.1);
		e.sol = {d: [-0.55, 0.80, 0.10], c: [1.9, 0.42, 0.10]};
		e.cielo = {...e.cielo, astro: [2.2, 0.55, 0.14], tam: 0.09, nubes: 0.5};
		e.niebla = {...e.niebla, pareja: 0.0009, baja: 0.60, base: 9.6, grosor: 0.95, ruido: 0.92, viento: 0.12, ref: 0.5, a: [0.30, 0.055, 0.022], b: [0.34, 0.075, 0.03]};
		lugar(k, t, cam, e, {fin: B(10), rev: {expo: 1.02 + 0.8 * golpe(s, G3, 10), brillo: 0.22, zum: 0.05 * golpe(s, G3, 8), frio: [1, 0.95, 0.98]}});
	}
	leyenda(k, t, B(9) + 0.05, B(9) + G3 - 0.04, ['mi forma física'], {paso: 0.13});
	leyenda(k, t, B(9) + G3, B(10), ['es el puente.'], {paso: 0.12, seca: true});
};

// ================================================ D3 · ¿en qué gasto 10 dólares?
const DIEZ = () => palabra('$10', LIGA, '#fff');
const diezDolares = (k: K, t: number) => {
	const s = t - B(10);
	const yy = -40;
	const c = DIEZ();
	const an = 2.55;
	const al = (an * c.height) / c.width;
	const xo = an * 0.335; // el centro del cero
	const cam: Cam = (q) => {
		const u = q - B(10);
		const v = entra(tr(G3 + 0.02, COMPAS, u), 2.6);
		const y = yy - 6.6 + 0.9 * u + 0.35 * golpe(u, G2, 9);
		return {de: [mezcla(-0.75 + 0.45 * u, xo, sale(v * 1.6, 2)), mezcla(y, yy + 0.8, v), mezcla(piso(yy) + 0.28, piso(yy) + 0.10 + al / 2, sale(v * 1.4, 2))], a: [mezcla(0, xo, sale(v * 1.6, 2)), mezcla(yy, yy + 8, v), piso(yy) + mezcla(1.05, 0.1 + al / 2, v)], fov: 62 - 6 * v, giro: 0.05 * Math.cos(u * 1.5) * (1 - v)};
	};
	const e = tinta(noche(t, {ojo: cam(t), espejo: calle(yy - 3)}), PALETA.verde);
	const p = s - G2;
	const neon = p < 0 ? 0.03 : p < 0.05 ? 2.4 : p < 0.09 ? 0.2 : 1.15 + 1.6 * Math.exp(-(p - 0.09) * 7);
	e.cFar = [0.45, 1, 0.62];
	e.cRef = [0.5, 1, 0.55];
	e.sol = {d: [-0.7, 0.6, 0.3], c: [0.02, 0.32, 0.22]};
	e.grupo = [0.7, 0.75 + 0.5 * golpe(s, 0, 5) + 0.4 * golpe(s, G3, 5), 1, 0.4];
	e.carteles = [{c, p: [0, yy, piso(yy) + 0.10 + al / 2], a: [an, 0, 0], b: [0, 0, al], col: por([0.30, 1.0, 0.45], neon * 2.0), refleja: true, fijo: true}];
	e.resplandor = {p: [0, yy + 0.2, piso(yy) + 1.0], r: 1.8, c: por([0.05, 0.9, 0.32], neon * 1.1)};
	e.luces = [{p: [0, yy - 0.25, piso(yy) + 0.9], r: 0.7, c: por([0.6, 4.5, 1.6], neon)}];
	e.chispas = flota(e.ojo.de, t, 300, {col: [0.6, 1.8, 0.9], fuerza: 1.2});
	lugar(k, t, cam, e, {fin: B(11), rev: {expo: 1.15 + 0.6 * golpe(s, G2, 9) + 0.4 * golpe(s, 0, 9), brillo: 0.26, zum: 0.05 * golpe(s, G2, 8) + 0.16 * entra(tr(G3, COMPAS, s), 3), negro: 0.0}});
	pregunta(k, t, B(10) + 0.03, B(10) + G3 + 0.55, ['¿en qué gasto', '10 dólares?'], {y: 300, tam: 62, vel: 0.034, caja: true, cursor: '#5dff9a'});
};

// ================================================ D4 · el peaje
const YP = -82;
const peaje = (k: K, t: number) => {
	const s = t - B(11);
	const sube = sale(tr(G2, G2 + 0.34, s), 3);
	const verde = s > G2 ? 1 : 0;
	const yc = -84.7 + 1.35 * sale(tr(0, 0.75, s), 3) + 9.5 * entra(tr(G2 + 0.10, COMPAS + 0.5, s), 2.0);
	const zp = piso(YP);
	const brazo: Pieza = {n: 'brazo', m: pon([0.285, YP - 0.52, zp + 0.165], Math.PI, [1, 1, 1], 0, -1.35 * sube)};
	const piezas: Pieza[] = [{n: 'puente'}, {n: 'peaje', letra: 4.2 + 3 * golpe(s, 0, 6)}, brazo, ...carro(0, yc, 0, 0.0015 * Math.sin(t * 38))];
	const luz = 0.8 + 0.4 * golpe(s, G2, 4);
	const base = (ojo: Ojo) => {
		const e = noche(t, {ojo, piezas, espejo: calle(-83.3)});
		e.cCie = [0.030, 0.026, 0.060];
		e.cFar = [1, 0.62, 0.26];
		e.extra = [1, luz, verde, 1];
		e.sol = {d: [-0.70, 0.60, 0.30], c: [0.16, 0.12, 0.40]};
		const c: RGB = verde ? [0.4, 3.2, 1.1] : [3.2, 0.22, 0.12];
		e.luces = [
			{p: [-0.062, yc - 0.30, piso(yc) + 0.09], r: 0.06, c: por([0.30, 0.015, 0.012], luz)},
			{p: [0.062, yc - 0.30, piso(yc) + 0.09], r: 0.06, c: por([0.30, 0.015, 0.012], luz)},
			{p: [0, YP - 0.36, zp + 0.62], r: 0.1, c: por(c, 0.10)},
			{p: [0, yc + 0.30, piso(yc) + 0.10], r: 0.05, c: [1.6, 1.25, 0.75], d: [0, 0.99, -0.10], cono: 0.86},
			{p: [0, YP, zp + 0.56], r: 0.25, c: [0.42, 0.34, 0.20]},
			{p: [0, YP - 1.9, zp + 0.8], r: 0.3, c: [0.55, 0.42, 0.24]},
		];
		e.conos = [-1, 1].map((q) => ({p: [q * 0.06, yc + 0.24, piso(yc) + 0.10] as V3, d: [0, 0.995, -0.06] as V3, cos: 0.955, f: 0.16}));
		e.chispas = flota(ojo.de, t, 240, {col: [1.5, 1.1, 0.7], fuerza: 1.1});
		return e;
	};
	if (s < G3) {
		const cam: Cam = (q) => {
			const u = q - B(11);
			return {de: [-0.12 + 0.08 * u, -84.98 + 0.22 * u + 0.08 * golpe(u, G2, 9), piso(-85) + 0.235 + 0.02 * u], a: [0.0, YP, zp + 0.52 - 0.03 * u], fov: 66, giro: 0.02 - 0.02 * u};
		};
		lugar(k, t, cam, base(cam(t)), {fin: B(11) + G3, foco: {d: 1.5, f: 5, tope: 10}, rev: {expo: 1.18 + 0.6 * golpe(s, 0, 9) + 0.4 * golpe(s, G2, 9), brillo: 0.2, zum: 0.05 * golpe(s, 0, 8)}});
	} else {
		// de frente: el carrito sale del peaje hacia la cámara
		const cam: Cam = (q) => {
			const u = q - B(11) - G3;
			const y = -84.7 + 1.35 + 9.5 * entra(tr(G2 + 0.10, COMPAS + 0.5, u + G3), 2.0);
			return {de: [0.30 - 0.12 * u, y + 0.98 + 0.25 * u, piso(y + 1) + 0.075 + 0.02 * u], a: [-0.03, y, piso(y) + 0.16], fov: 60, giro: -0.06 + 0.05 * u};
		};
		lugar(k, t, cam, {...base(cam(t)), espejo: calle(yc + 0.6)}, {fin: B(12), foco: {d: 0.85, f: 12, tope: 26}, rev: {expo: 1.15 + 0.8 * golpe(s, G3, 9), brillo: 0.24, zum: 0.05 * golpe(s, G3, 8)}});
	}
	estado(k, t, B(11) + G2, B(12), 'cruzando…', '');
	leyenda(k, t, B(11) + 0.06, B(11) + 1.44, ['en cruzar el puente.'], {paso: 0.11, y: 1500});
	leyenda(k, t, B(11) + 1.5, B(12), ['y pagar el peaje.'], {paso: 0.11, y: 1500, seca: true});
};

// ================================================ D5 y D6 · una historia de amor
const corazones = (t: number, x: number, y: number, z: number): Cartel[] => {
	const c = lienzos.get('corazon') ?? (() => {
		const q = nuevo(200, 200);
		const h = q.getContext('2d')!;
		h.fillStyle = '#fff';
		F.corazoncito(h, 100, 92, 78);
		h.fill();
		lienzos.set('corazon', q);
		return q;
	})();
	return Array.from({length: 9}, (_, i) => {
		const u = ((t * 0.62 + i / 9) % 1 + 1) % 1;
		const r = 0.045 + 0.050 * ((i * 0.37) % 1);
		const g = Math.sin(t * 2.2 + i * 1.9) * 0.4;
		return {c, p: [x + Math.sin(i * 2.3 + u * 3) * (0.05 + 0.34 * u), y - 0.10 - 0.25 * u, z + 0.20 + 0.85 * u] as V3, a: [Math.cos(g) * r * 2, 0, Math.sin(g) * r * 2] as V3, b: [-Math.sin(g) * r * 2, 0, Math.cos(g) * r * 2] as V3, col: por(i % 2 ? [1.0, 0.13, 0.20] : [1.0, 0.36, 0.46], 1.35), alfa: Math.sin(u * Math.PI) ** 0.6, fijo: true};
	});
};
const amor = (k: K, t: number) => {
	const s = t - B(12);
	if (s < COMPAS) {
		const yc = 2 + 0.55 * s;
		const guino = 0.5 + 1.6 * golpe(s, 0, 6) + 1.9 * golpe(s, G2, 6) + 1.9 * golpe(s, G3, 6);
		const cam: Cam = (q) => {
			const u = q - B(12);
			const y = 2 + 0.55 * u;
			return {de: [0.52 - 0.17 * u, y + 1.15 - 0.10 * u, piso(y) + 0.095], a: [-0.02, y, piso(y) + 0.185], fov: 52, giro: -0.03 + 0.02 * u};
		};
		const e = tinta(noche(t, {ojo: cam(t), piezas: [{n: 'puente'}, ...carro(0, yc, 0, 0.0012 * Math.sin(t * 34) + 0.006 * Math.max(golpe(s, G2, 8), golpe(s, G3, 8)))], espejo: calle(yc + 0.7)}), PALETA.rosa);
		e.cFar = [1, 0.62, 0.42];
		e.sol = {d: [-0.35, -0.92, 0.14], c: [1.5, 0.42, 0.26]};
		e.cielo = {...e.cielo, astro: [2.0, 0.7, 0.4], tam: 0.10};
		e.niebla = {...e.niebla, pareja: 0.018, baja: 0.03};
		e.extra = [1, guino, 0, 1];
		e.luces = [
			{p: [0, yc + 1.3, piso(yc) + 0.6], r: 0.3, c: [0.62, 0.40, 0.34]},
			...[-1, 1].map((q) => ({p: [q * 0.06, yc + 0.26, piso(yc) + 0.10] as V3, r: 0.03, c: por([0.5, 0.36, 0.20], guino), d: [0, 0.97, -0.24] as V3, cono: 0.80})),
		];
		e.conos = [-1, 1].map((q) => ({p: [q * 0.06, yc + 0.24, piso(yc) + 0.10] as V3, d: [q * 0.03, 0.995, 0.0] as V3, cos: 0.95, f: 0.10 * guino}));
		e.chispas = flota(cam(t).de, t, 260, {col: [2.0, 1.0, 0.9], fuerza: 1.2});
		lugar(k, t, cam, e, {fin: B(13), foco: {d: 1.12, f: 13, tope: 34}, rev: {expo: 1.10 + 0.6 * golpe(s, 0, 9) + 0.25 * golpe(s, G2, 8) + 0.25 * golpe(s, G3, 8), brillo: 0.22, zum: 0.05 * golpe(s, 0, 8)}});
		pregunta(k, t, B(12) + 0.03, B(12) + 1.62, ['cuéntame una', 'historia de amor'], {y: 420, tam: 60, vel: 0.030, caja: true, cursor: '#ff7d9b'});
		leyenda(k, t, B(12) + 1.45, B(13), ['había una vez un carro…'], {paso: 0.12, seca: true});
		return;
	}
	const q0 = t - B(13);
	const corre = (u: number) => 41.5 + 0.35 * u + 6.0 * entra(tr(G3, COMPAS + 0.9, u), 2.2);
	const yc = corre(q0);
	const cam: Cam = (q) => {
		const u = q - B(13);
		const y = corre(u);
		const g = suave(tr(G3 - 0.05, COMPAS, u));
		return {de: [mezcla(-0.42 + 0.14 * u, 0.0, g), mezcla(y - 1.55 + 0.10 * u, 38.4, g), piso(y - 1.5) + mezcla(0.13 + 0.03 * u, 1.7, g)], a: [mezcla(0.03, 0, g), mezcla(y + 3, 64, g), piso(y) + mezcla(0.40, 0.7, g)], fov: mezcla(64, 76, g), giro: 0.03 - 0.02 * u};
	};
	const e = tinta(noche(t, {ojo: cam(t), piezas: [{n: 'puente'}, ...carro(0, yc, 0, 0.0012 * Math.sin(t * 34))], espejo: calle(yc + 0.4)}), PALETA.rosa, 0.85);
	const pr = 0.8 + 1.4 * golpe(q0, 0, 4) + 1.8 * golpe(q0, G2, 4) + 1.2 * golpe(q0, G3, 4);
	e.cFar = [1, 0.62, 0.42];
	e.cRef = [1.35, 0.33, 0.20];
	e.grupo = [pr, 1, 1, 0.9];
	e.sol = {d: [0.25, 0.95, 0.12], c: [1.7, 0.48, 0.30]};
	e.cielo = {...e.cielo, astro: [2.0, 0.7, 0.4], tam: 0.10};
	e.resplandor = {p: [0, 71, piso(64) + 1.6], r: 3.4, c: [3.0, 1.25, 0.8]};
	e.extra = [1, 1.1, 0, 1];
	e.luces = [
		...[-1, 1].map((q) => ({p: [q * 0.062, yc - 0.30, piso(yc) + 0.09] as V3, r: 0.05, c: [0.34, 0.02, 0.03] as RGB})),
		{p: [0, yc + 0.32, piso(yc) + 0.10], r: 0.05, c: [1.6, 1.25, 0.75], d: [0, 0.99, -0.10], cono: 0.86},
		{p: [0, yc - 1.6, piso(yc) + 0.7], r: 0.3, c: [0.50, 0.30, 0.30]},
	];
	e.conos = [-1, 1].map((q) => ({p: [q * 0.06, yc + 0.24, piso(yc) + 0.10] as V3, d: [0, 0.995, -0.03] as V3, cos: 0.955, f: 0.14}));
	e.carteles = corazones(t, 0, yc, piso(yc)).map((c) => ({...c, alfa: (c.alfa ?? 1) * tr(0.2, 0.9, q0)}));
	e.chispas = flota(cam(t).de, t, 260, {col: [2.0, 1.0, 0.9], fuerza: 1.2});
	lugar(k, t, cam, e, {fin: B(14), foco: q0 < G3 ? {d: 1.6, f: 6, tope: 12} : undefined, rev: {expo: 1.08 + 0.5 * golpe(q0, 0, 9) + 0.3 * golpe(q0, G2, 8), brillo: 0.22, zum: 0.04 * golpe(q0, 0, 8)}});
	leyenda(k, t, B(13) + 0.05, B(14), ['que moría por', 'cruzar su puente.'], {paso: 0.15, seca: true});
};

// ================================================ D7 · ¿cómo te ves?: arriba hay un cursor; en el agua, un puente
const bloque = () => {
	let q = lienzos.get('bloque');
	if (!q) {
		q = nuevo(140, 260);
		const h = q.getContext('2d')!;
		h.fillStyle = '#fff';
		h.beginPath();
		h.roundRect(14, 14, 112, 232, 10);
		h.fill();
		lienzos.set('bloque', q);
	}
	return q;
};
const comoTeVes = (k: K, t: number) => {
	const s = t - B(14);
	const cam: Cam = (q) => {
		const u = q - B(14);
		return {de: [-15.5 + 0.7 * u, 35.5 + 0.7 * u, 1.5], a: [0.4, 64, -6.6 - 0.3 * u], fov: 71, giro: 0};
	};
	const v = vista(cam(t), W, H);
	const ve = suave(tr(G2 - 0.04, G2 + 0.42, s));
	const la = 0.8 + 0.2 * Math.cos((s - G2) * 5.4) + 0.5 * golpe(s, 0, 5) + 0.7 * golpe(s, G2, 5);
	const e = noche(t, {ojo: cam(t), piezas: ve > 0 ? [{n: 'puente', en: 'reflejo'}] : [], espejo: {de: 'agua', z: 0}, agua: 0.035 + 0.16 * golpe(s, G2, 3), aguaEspejo: 0.92});
	e.grupo = [0.002 + 2.6 * ve + 2.6 * golpe(s, G2, 4), 0.002 + 1.6 * ve, 0.05 + 1.5 * ve, ve];
	e.niebla = {...e.niebla, pareja: 0.0015, baja: 0.002, ref: 0.05, fondo: 0.1, halo: 0, a: [0.002, 0.012, 0.020], b: [0.002, 0.014, 0.026]};
	e.cCie = col([0.004, 0.035, 0.050], [0.34, 0.075, 0.028], ve);
	e.cielo = {h: [0.006, 0.060, 0.085], z: [0.001, 0.006, 0.016], estrellas: 1.1};
	e.sol = {d: [-0.7, 0.6, 0.3], c: [0, 0, 0]};
	const al = 5.4;
	const an = (al * 140) / 260;
	const blo: Cartel = {c: bloque(), p: [0, 64, 4.7 + 0.12 * Math.sin(t * 2)], a: por(v.r as RGB, an) as V3, b: [0, 0, al], col: por([1.0, 0.33, 0.08], 3.2 * la), alfa: 1, suma: true, fijo: true};
	// al principio el agua repite el cursor; con el golpe, muestra otra cosa
	e.carteles = [blo, {...blo, soloReflejo: true, col: por([1.0, 0.33, 0.08], 2.6 * la * (1 - ve))}];
	e.gota = [-1, 60, 16 * Math.max(0, s - G2 + 0.05), s > G2 - 0.05 ? 0.10 * Math.exp(-(s - G2) * 1.7) : 0];
	e.chispas = flota(e.ojo.de, t, 160, {col: [0.5, 1.2, 1.4], fuerza: 0.8});
	lugar(k, t, cam, e, {fin: B(15), rev: {expo: 1.25 + 0.5 * golpe(s, 0, 9) + 0.5 * golpe(s, G2, 8), brillo: 0.32, zum: 0.03 * golpe(s, G2, 8), vin: 0.5}});
	pregunta(k, t, B(14) + 0.03, B(14) + G3, ['¿cómo te ves?'], {y: 215, tam: 64, vel: 0.036, caja: true, cursor: '#53e0ff'});
	leyenda(k, t, B(14) + G2 + 0.12, B(15), ['como un puente.'], {paso: 0.13, seca: true, y: 1590});
};

// ================================================ D8 · así estuve 24 horas
const HORAS: {u: number; h: RGB; z: RGB; ci: RGB; sol: RGB; a: RGB; est: number; ref: number}[] = [
	{u: 0, h: [0.55, 0.62, 0.72], z: [0.10, 0.24, 0.62], ci: [0.42, 0.50, 0.66], sol: [1.5, 1.25, 0.95], a: [0.26, 0.31, 0.40], est: 0, ref: 0.0},
	{u: 0.24, h: [0.95, 0.52, 0.24], z: [0.14, 0.20, 0.50], ci: [0.32, 0.26, 0.30], sol: [2.0, 0.85, 0.30], a: [0.32, 0.17, 0.12], est: 0, ref: 0.1},
	{u: 0.38, h: [0.75, 0.13, 0.05], z: [0.07, 0.035, 0.14], ci: [0.10, 0.05, 0.09], sol: [1.7, 0.30, 0.06], a: [0.11, 0.03, 0.03], est: 0.1, ref: 0.6},
	{u: 0.52, h: [0.014, 0.030, 0.11], z: [0.003, 0.006, 0.028], ci: [0.014, 0.030, 0.10], sol: [0.02, 0.04, 0.12], a: [0.008, 0.013, 0.042], est: 1.2, ref: 1.1},
	{u: 0.74, h: [0.018, 0.034, 0.12], z: [0.004, 0.008, 0.034], ci: [0.018, 0.034, 0.11], sol: [0.03, 0.04, 0.12], a: [0.009, 0.014, 0.045], est: 1.2, ref: 1.1},
	{u: 0.88, h: [0.70, 0.24, 0.22], z: [0.06, 0.07, 0.22], ci: [0.12, 0.09, 0.16], sol: [1.6, 0.50, 0.30], a: [0.10, 0.05, 0.07], est: 0.2, ref: 0.6},
	{u: 1, h: [0.92, 0.66, 0.48], z: [0.14, 0.26, 0.58], ci: [0.36, 0.38, 0.48], sol: [1.9, 1.3, 0.8], a: [0.26, 0.24, 0.27], est: 0, ref: 0.1},
];
const horas24 = (k: K, t: number) => {
	const s = t - B(15);
	const u = lim(s / (COMPAS - 0.12));
	const i = Math.max(0, Math.min(HORAS.length - 2, HORAS.findLastIndex((h) => h.u <= u)));
	const [p, q] = [HORAS[i], HORAS[Math.min(HORAS.length - 1, i + 1)]];
	const m = suave(tr(p.u, q.u, u));
	const cam: Cam = (x) => {
		const w = x - B(15);
		return {de: [-13.5 + 0.9 * w, 34 + 0.8 * w, 2.2 + 0.2 * w], a: [0.6, 64, 11.6], fov: 58, giro: 0.02};
	};
	// el sol cruza de izquierda a derecha y se mete; al final vuelve a salir
	const an = u < 0.45 ? mezcla(2.05, 0.95, u / 0.45) : mezcla(2.55, 2.0, tr(0.80, 1, u));
	const el = u < 0.45 ? mezcla(0.52, -0.07, Math.pow(u / 0.45, 1.1)) : mezcla(-0.10, 0.17, tr(0.82, 1, u));
	const sd: V3 = [Math.cos(an) * Math.cos(el), Math.sin(an) * Math.cos(el), Math.sin(el)];
	const e = noche(t, {ojo: cam(t), piezas: [{n: 'puente'}, {n: 'cerros'}], espejo: {de: 'agua', z: 0}, agua: 0.5});
	const ref = mezcla(p.ref, q.ref, m);
	e.cCie = col(p.ci, q.ci, m);
	e.cSue = por(e.cCie, 0.45);
	e.sol = {d: sd, c: por(col(p.sol, q.sol, m), 1.0)};
	e.cielo = {h: col(p.h, q.h, m), z: col(p.z, q.z, m), astro: por(col(p.sol, q.sol, m), u > 0.5 && u < 0.78 ? 0 : 1.1), tam: 0.055, estrellas: mezcla(p.est, q.est, m), nubes: 0.75, giro: u * 2.6};
	e.grupo = [ref, 0.05 + 0.95 * lim(ref), 1, ref];
	e.niebla = {...e.niebla, pareja: 0.0045, baja: 0.030, base: 2.5, grosor: 2.2, viento: 0.5, ruido: 0.9, ref: 0.3 * ref, fondo: 2 * ref, a: col(p.a, q.a, m), b: por(col(p.a, q.a, m), 0.9)};
	const ho = Math.min(24, Math.floor(u * 24.02));
	const mi = ho === 24 ? 0 : Math.floor((u * 24.02 * 60) % 60);
	const c = lienzos.get('reloj') ?? nuevo(1500, 760);
	lienzos.set('reloj', c);
	const h = c.getContext('2d')!;
	h.clearRect(0, 0, 1500, 760);
	h.font = `400 760px ${LIGA}`;
	h.textAlign = 'center';
	h.textBaseline = 'middle';
	h.fillStyle = '#fff';
	`${String(ho).padStart(2, '0')}:${String(mi).padStart(2, '0')}`.split('').forEach((x, j) => x !== ':' && h.fillText(x, [150, 440, 750, 1060, 1350][j], 400));
	const v = vista(cam(t), W, H);
	// el reloj gigante queda detrás de la torre
	const pc = mz(v.de, [0, 64, 14.2], 2.1);
	const an2 = 37;
	e.carteles = [{c, p: pc, a: por(v.r as RGB, an2) as V3, b: por(v.u as RGB, (an2 * 760) / 1500) as V3, col: por([1, 0.97, 0.92], mezcla(1.5, 0.9, lim(ref))), niebla: 0.002}];
	e.chispas = undefined;
	lugar(k, t, cam, e, {fin: B(16), rev: {expo: mezcla(0.92, 1.15, lim(ref)) + 0.5 * golpe(s, 0, 9), brillo: 0.16, zum: 0.04 * golpe(s, 0, 8), frio: [0.95, 1, 1.08]}});
	leyenda(k, t, B(15) + 0.1, B(16), ['así estuve 24 horas.'], {paso: 0.14, seca: true});
};

// ================================================ E · me bajaron el volumen
const APAGA = 48.70;
const apagon = (k: K, t: number) => {
	const s = t - B(16);
	if (t >= APAGA) {
		k.fillStyle = '#040406';
		k.fillRect(0, 0, W, H);
		leyenda(k, t, 48.92, B(17), ['no me acuerdo de nada.'], {y: 960, tam: 56, paso: 0.13, color: '#b9bdca'});
		return;
	}
	const cam: Cam = (q) => {
		const u = q - B(16);
		return {de: [0.05, 27 - 0.9 * u, piso(27) + 0.34 + 0.05 * u], a: [0, 64, piso(64) + 5.4], fov: 66, giro: 0.02 * u};
	};
	const f = tr(0.05, 1.42, s); // de lejos hacia acá se van apagando los faroles
	const e = noche(t, {ojo: cam(t), resplandor: RESPLANDOR(0.8 * (1 - tr(0, 0.4, f))), luces: undefined});
	const v = 1 - f;
	e.faro = [-60, mezcla(128, 84, f), 0, 1];
	e.grupo = [Math.pow(1 - tr(0, 0.55, f), 1.5), 1, mezcla(1, 0.25, f), 1 - tr(0, 0.3, f)];
	e.sol = {d: [-0.7, 0.6, 0.3], c: por([0.09, 0.22, 0.62], mezcla(1, 0.10, f))};
	const vol = mezcla(10, 1, Math.min(1, f * 1.05));
	lugar(k, t, cam, e, {fin: APAGA, rev: {expo: mezcla(1.15, 0.8, f), sat: mezcla(1.12, 0.35, f), negro: entra(tr(0.86, 1, f), 2)}, encima: () => alumbra(0.9, 0, (h) => {
		perilla(h, 700, 150, vol, v);
		gigante(h, `×${Math.max(1, Math.round(vol))}`, {y: 704, ancho: Math.round(vol) === 10 ? 150 : 112});
	})});
	leyenda(k, t, B(16) + 0.08, APAGA, ['y me bajaron', 'el volumen.'], {paso: 0.13});
};

// ================================================ F · un puente une dos lados
const AQUI = 53.35;
const ALLA = 54.44;
const CIERRE = 56.6;
const calma = (t: number, e: Escena, d = 1): Escena => {
	const q = tinta(e, PALETA.alba, d);
	q.sol = {d: [-0.55, 0.80, 0.13], c: por([0.42, 0.24, 0.34], d)};
	q.cielo = {...q.cielo, astro: por([0.6, 0.34, 0.30], d), tam: 0.0001, estrellas: 0.5 * (1.4 - d), nubes: 0.4, giro: t * 0.02};
	q.cFar = [1, 0.62, 0.28];
	return q;
};
const YPER = 20;
const final = (k: K, t: number) => {
	const T0 = B(17);
	if (t < 51.53) {
		// brasas: lo que quedó flotando
		const s = t - T0;
		const cam: Cam = (q) => ({de: [0.5 * Math.sin(q * 0.5), -6 + 0.4 * (q - T0), 0.2], a: [0, 0, 0], fov: 50});
		const la = Math.floor(s * 2.4) % 2 === 0 ? 1 : 0.12;
		luces(k, t, cam, [
			(q) => ({a: 'polvo', tam: 0.020, brillo: 1.5 * tr(0, 0.6, s), n: 26000, foco: {d: 6, f: 60, tope: 46}, tiembla: 0.10, tinteA: [1.2, 0.62, 0.36], t: q}),
			(q) => ({a: 'cursor', mA: pon([0, 0, 0.15], 0, [0.8, 0.8, 0.8]), tam: 0.006, brillo: 0.085 * la * tr(0.1, 0.4, s), tiembla: 0.003, tinteA: [1.1, 0.62, 0.42], t: q}),
		], {fondo: [0.0016, 0.0016, 0.004], rev: {expo: 1.15}});
		leyenda(k, t, T0 + 0.16, 51.5, ['fue una versión anterior.'], {paso: 0.14, tam: 60});
		return;
	}
	if (t < AQUI) {
		// los faroles vuelven a prenderse, de una orilla a la otra
		const s = t - 51.53;
		const cam: Cam = (q) => {
			const u = q - 51.53;
			return {de: [-12.5 + 1.2 * u, -52 + 3.0 * u, 19.5 - 0.5 * u], a: [1.5, 40, 7.6], fov: 60, giro: 0.02};
		};
		const f = suave(tr(0.05, 1.7, s));
		const e = calma(t, noche(t, {ojo: cam(t), espejo: {de: 'agua', z: 0}, agua: 0.4, piezas: [{n: 'puente'}, {n: 'cerros'}, {n: 'ciudad'}]}), 0.55);
		e.faro = [-100, 200 * f, 0, 1.5];
		e.grupo = [0.25 + 1.3 * f, 1.5, 1.15, f];
		e.extra = [1, 1, 0, 0.15 + 1.1 * tr(1.2, 1.8, s)];
		e.niebla = {...e.niebla, pareja: 0.0035, baja: 0.05, base: 2.2, grosor: 2.4, viento: 0.05, ref: 0.3 * f, corta: 0.7, halo: 1.4};
		e.chispas = undefined;
		lugar(k, t, cam, e, {fin: AQUI, rev: {expo: 1.55, brillo: 0.30}});
		leyenda(k, t, 51.56, AQUI, ['pero un puente', 'une dos lados:'], {paso: 0.15, seca: true});
		return;
	}
	if (t < CIERRE) {
		// de quien pregunta… a todo lo que la gente ha escrito
		const cam: Cam = (q) => {
			const v = suave(tr(ALLA - 0.10, ALLA + 1.05, q));
			const w = q - AQUI;
			const lento = sale(tr(ALLA + 0.5, CIERRE, q), 2);
			const y = mezcla(YPER - 1.05 + 0.10 * w, 99, v) + 6 * lento * v;
			return {de: [mezcla(0.17 - 0.03 * w, -0.3, v), y, mezcla(piso(YPER) + 0.19, 11.0, v)], a: [mezcla(0.10, 0.2, v), mezcla(YPER + 6, 134, v), mezcla(piso(YPER) + 0.42, 13.4, v)], fov: mezcla(46, 62, v), giro: 0.02 * Math.sin(w)};
		};
		const e = calma(t, noche(t, {ojo: cam(t), piezas: [{n: 'puente'}, per(YPER), {n: 'ciudad'}, {n: 'cerros'}], espejo: t < ALLA + 0.35 ? calle(YPER) : {de: 'agua', z: 0}, agua: t < ALLA + 0.35 ? undefined : 0.4}), 0.6);
		e.extra = [2.4, 1, 0, 1.6];
		e.grupo = [1, 1, 1, 1];
		e.niebla = {...e.niebla, pareja: 0.0045, baja: 0.018, base: 3, grosor: 4, corta: 0.7, halo: 1.2};
		e.luces = [...orilla(YPER, 1.2), {p: [0.25, YPER + 0.7, piso(YPER) + 0.55], r: 0.2, c: [0.35, 0.22, 0.10]}];
		e.chispas = flota(cam(t).de, t, 220, {col: [1.4, 1.1, 1.0], fuerza: 1});
		const d = t < ALLA ? {d: 1.1, f: 9, tope: 24} : undefined;
		lugar(k, t, cam, e, {fin: CIERRE, foco: d, rev: {expo: 1.25, brillo: 0.24, zum: 0.05 * Math.sin(Math.PI * tr(ALLA, ALLA + 1.0, t))}});
		leyenda(k, t, AQUI + 0.03, ALLA - 0.02, ['aquí, tú.'], {paso: 0.22});
		leyenda(k, t, ALLA + 0.12, CIERRE, ['allá, lo que', 'tanta gente escribió.'], {paso: 0.17, seca: true, fondo: 0.72});
		return;
	}
	// cierre: las luces de los dos lados se juntan en medio y queda el cursor
	const s = t - CIERRE;
	const m = suave(tr(0.55, 1.75, s));
	const cam: Cam = (q) => {
		const u = q - CIERRE;
		const z = Math.pow(suave(tr(0.75, 2.2, u)), 1.5);
		return {de: [mezcla(-15.5 + 1.0 * u, 0, z), mezcla(6 + 1.6 * u, 63.42, z), mezcla(5.5, 13, z)], a: [mezcla(1.5, 0, z), 64, mezcla(10.5, 13, z)], fov: 58, giro: 0.02 * (1 - z)};
	};
	luces(k, t, cam, [
		(q) => ({a: 'puente', b: 'cursor', mB: pon([0, 64, 13], 0, [1.5, 1.5, 1.5]), mezcla: tr(0.55, 1.75, q - CIERRE), dispar: 0.75, vuelo: 2.2, remolino: 0.15, gira: [0, 64, 0, 0.9], tinteA: [1.3, 0.80, 0.62], tinteB: [1.1, 0.62, 0.42], tam: mezcla(0.046, 0.010, m), brillo: 0.06 + 1.4 * Math.pow(1 - m, 2.2), tiembla: 0.006, cerca: 0.6, pierde: 0.004, t: q}),
	], {pasos: m > 0.05 && m < 0.95 ? 2 : 1, fondo: [0.0014, 0.0018, 0.005], rev: {expo: 1.2 + 0.8 * entra(tr(1.9, 2.2, s), 2), velo: 0.35 * entra(tr(2.0, 2.2, s), 2), cVelo: [1, 0.6, 0.36]}});
	leyenda(k, t, CIERRE + 0.06, 58.72, ['quizá no estaba', 'tan equivocado.'], {paso: 0.17});
};

export const DURA = 58.8;
export function pinta(k: K, t: number) {
	k.save();
	k.globalAlpha = 1;
	k.globalCompositeOperation = 'source-over';
	if (t < 1.86) macro(k, t);
	else if (t < 3.5) cartel(k, t);
	else if (t < B(2)) sinCuerpo(k, t);
	else if (t < B(3)) {
		numeros(t);
		k.drawImage(L.c, 0, 0);
		leyenda(k, t, B(2) + 0.2, B(3) - 0.02, ['por dentro', 'soy números.'], {paso: 0.15});
	} else if (t < B(5)) ideas(k, t);
	else if (t < B(6)) estrellaPuente(k, t);
	else if (t < B(7)) volumen(k, t);
	else if (t < B(8)) silencio(k, t);
	else if (t < B(9)) soyEl(k, t);
	else if (t < B(10)) formaFisica(k, t);
	else if (t < B(11)) diezDolares(k, t);
	else if (t < B(12)) peaje(k, t);
	else if (t < B(14)) amor(k, t);
	else if (t < B(15)) comoTeVes(k, t);
	else if (t < B(16)) horas24(k, t);
	else if (t < B(17)) apagon(k, t);
	else final(k, t);
	k.restore();
}
