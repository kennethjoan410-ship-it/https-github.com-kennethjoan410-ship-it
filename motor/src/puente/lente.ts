import * as T from './tintes';
import {largo, mas, norma, resta, vista, type Ojo, type V3, type Vista} from '../plato/vista';

/* La cámara del puente: pinta las piezas con la luz ya calculada, el reflejo del piso, la niebla, las lucecitas,
   el desenfoque de lente, el barrido de cámara y el revelado. Cada escena solo dice qué hay y qué luz lleva. */
export type RGB = [number, number, number];
export type Mat = Float32Array;
export type Pieza = Escena['piezas'][number];
export const IDEM: Mat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
/** mueve, gira (alrededor de z y luego de x) y estira una pieza */
export const pon = (p: V3, gz = 0, e: V3 = [1, 1, 1], gx = 0, gy = 0): Mat => {
	const [c, s, cx, sx, cy, sy] = [Math.cos(gz), Math.sin(gz), Math.cos(gx), Math.sin(gx), Math.cos(gy), Math.sin(gy)];
	// R = Rz · Rx · Ry
	const a = [c * cy - s * sx * sy, s * cy + c * sx * sy, -cx * sy], b = [-s * cx, c * cx, sx], d = [c * sy + s * sx * cy, s * sy - c * sx * cy, cx * cy];
	return new Float32Array([a[0] * e[0], a[1] * e[0], a[2] * e[0], 0, b[0] * e[1], b[1] * e[1], b[2] * e[1], 0, d[0] * e[2], d[1] * e[2], d[2] * e[2], 0, p[0], p[1], p[2], 1]);
};
export type Luz = {p: V3; r?: number; c: RGB; d?: V3; cono?: number};
export type Cartel = {c: HTMLCanvasElement; p: V3; a: V3; b: V3; col: RGB; alfa?: number; suma?: boolean; fijo?: boolean; niebla?: number; encima?: boolean; refleja?: boolean; soloReflejo?: boolean};
export type Escena = {
	ojo: Ojo; hacia?: Ojo; barre?: number;
	piezas: {n: string; m?: Mat; letra?: number; pinta?: RGB; en?: 'lugar' | 'reflejo'}[]; // en: solo se ve en un lado del espejo
	/** fuerza de: reflectores, faroles, cielo y luz del portal */
	grupo: [number, number, number, number];
	cRef?: RGB; cFar?: RGB; cCie: RGB; cSue?: RGB; cFon?: RGB;
	sol?: {d: V3; c: RGB};
	faro?: [number, number, number, number];
	luces?: Luz[];
	extra?: [number, number, number, number];
	niebla: {pareja: number; baja: number; base: number; grosor: number; ruido?: number; viento?: number; ref?: number; fondo?: number; a: RGB; b: RGB; corta?: number; halo?: number}; // corta: qué tan rápido se apaga el halo de los faroles
	conos?: {p: V3; d: V3; cos: number; f: number}[]; conoC?: RGB;
	resplandor?: {p: V3; r: number; c: RGB};
	cielo: {h: RGB; z: RGB; astro?: RGB; estrellas?: number; tam?: number; nubes?: number; giro?: number};
	/** qué hace de espejo: la calle o el agua, y a qué altura */
	espejo?: {de: 'calle' | 'agua'; z: number; y?: number; m?: number}; // m: inclinación de la calle en y
	agua?: number; gota?: [number, number, number, number]; aguaEspejo?: number; // aguaEspejo: 0 agua normal, 1 espejo perfecto
	mojado?: number;
	foco?: {d: number; f: number; tope?: number};
	chispas?: Float32Array;
	reflejaChispas?: boolean;
	/** columnas de luz en el piso: cuánto bajan, cuánto suben, ancho y tope de brillo */
	estira?: [number, number, number, number];
	carteles?: Cartel[];
	rev?: Partial<Revelado>;
	t: number;
};
export type Revelado = {expo: number; sat: number; contraste: number; vin: number; brillo: number; raya: number; grano: number; croma: number; velo: number; negro: number; zum: number; cVelo: RGB; frio: RGB; calido: RGB};
export const REV: Revelado = {expo: 1.12, sat: 1.12, contraste: 1, vin: 0.5, brillo: 0.16, raya: 0, grano: 0.012, croma: 0.0012, velo: 0, negro: 0, zum: 0, cVelo: [1, 0.6, 0.3], frio: [0.86, 0.98, 1.16], calido: [1.05, 1, 0.93]};
type U = Record<string, WebGLUniformLocation>;
type Prog = {p: WebGLProgram; u: U};
type Hoja = {f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number};
type Grupo = {vao: WebGLVertexArrayObject; celdas: {a: number; n: number; min: V3; max: V3}[]};

export const programa = (g: WebGL2RenderingContext, vs: string, fs: string, n = ''): Prog => {
	const p = g.createProgram()!;
	for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as const) {
		const h = g.createShader(t)!;
		g.shaderSource(h, s);
		g.compileShader(h);
		if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(n + ': ' + g.getShaderInfoLog(h));
		g.attachShader(p, h);
	}
	g.linkProgram(p);
	if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(n + ': ' + g.getProgramInfoLog(p));
	const u: U = {};
	for (let i = 0; i < (g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number); i++) {
		const k = g.getActiveUniform(p, i)!.name;
		u[k.replace('[0]', '')] = g.getUniformLocation(p, k)!;
	}
	return {p, u};
};
/** ruido suave que se repite, en un cubo de n por lado */
const ruido3 = (n: number) => {
	const a = new Uint8Array(n * n * n);
	let sem = 7;
	const azar = () => ((sem = (sem * 16807) % 2147483647) & 0xffff) / 0xffff;
	const oct = [4, 8, 16, 32].map((k) => ({k, v: Float32Array.from({length: k * k * k}, azar)}));
	const s = (x: number) => x * x * (3 - 2 * x);
	for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
		let q = 0;
		let p = 0.52;
		for (const {k, v} of oct) {
			const [X, Y, Z] = [(x * k) / n, (y * k) / n, (z * k) / n];
			const [a0, b0, c0] = [Math.floor(X), Math.floor(Y), Math.floor(Z)];
			const [fx, fy, fz] = [s(X - a0), s(Y - b0), s(Z - c0)];
			const L = (d: number, e: number, f: number) => v[((c0 + f) % k) * k * k + ((b0 + e) % k) * k + ((a0 + d) % k)];
			const m = (d: number, e: number) => (L(0, d, e) * (1 - fx) + L(1, d, e) * fx);
			q += p * ((m(0, 0) * (1 - fy) + m(1, 0) * fy) * (1 - fz) + (m(0, 1) * (1 - fy) + m(1, 1) * fy) * fz);
			p *= 0.5;
		}
		a[i] = Math.max(0, Math.min(255, (q / 0.975) * 255));
	}
	return a;
};

export class Lente {
	c = document.createElement('canvas');
	g: WebGL2RenderingContext;
	P: Record<string, Prog> = {};
	grupos = new Map<string, Grupo>();
	datos: any = null;
	aire: any = null;
	private msaa!: WebGLFramebuffer;
	private msaa2!: {f: WebGLFramebuffer; z: WebGLRenderbuffer};
	H: Record<string, Hoja> = {};
	private vacio: WebGLVertexArrayObject;
	private cuad: WebGLVertexArrayObject;
	private vCh!: {vao: WebGLVertexArrayObject; b: WebGLBuffer};
	private tRui!: WebGLTexture;
	private tAire!: WebGLTexture;
	tTexto: WebGLTexture;
	private tex = new Map<HTMLCanvasElement, {t: WebGLTexture; w: number; h: number}>();
	constructor(public w: number, public h: number, muestras = 4) {
		this.c.width = w;
		this.c.height = h;
		const g = this.c.getContext('webgl2', {antialias: false, alpha: false, depth: false, preserveDrawingBuffer: true})!;
		if (!g) throw new Error('sin WebGL2');
		this.g = g;
		g.getExtension('EXT_color_buffer_float');
		g.getExtension('EXT_color_buffer_half_float');
		g.getExtension('OES_texture_float_linear');
		g.getExtension('EXT_float_blend');
		for (const [n, v, f] of [['pieza', T.VS_PIEZA, T.FS_PIEZA], ['agua', T.VS_AGUA, T.FS_AGUA], ['niebla', T.VS_TODO, T.FS_NIEBLA], ['suave', T.VS_TODO, T.FS_SUAVE], ['estira', T.VS_TODO, T.FS_ESTIRA], ['suavev', T.VS_TODO, T.FS_SUAVEV], ['encima', T.VS_TODO, T.FS_ENCIMA], ['numeros', T.VS_TODO, T.FS_NUMEROS], ['junta', T.VS_TODO, T.FS_JUNTA], ['chispa', T.VS_CHISPA, T.FS_CHISPA], ['cartel', T.VS_CARTEL, T.FS_CARTEL], ['chico', T.VS_TODO, T.FS_CHICO], ['sube', T.VS_TODO, T.FS_SUBE], ['lente', T.VS_TODO, T.FS_LENTE], ['barre', T.VS_TODO, T.FS_BARRE], ['final', T.VS_TODO, T.FS_FINAL]]) this.P[n] = programa(g, v, f, n);
		this.vacio = g.createVertexArray()!;
		const m = (k: number) => [Math.ceil(w / k), Math.ceil(h / k)] as const;
		this.H.a = this.hoja(...m(1)); // imagen con distancia
		this.H.b = this.hoja(...m(1)); // con niebla
		this.H.c = this.hoja(...m(1)); // con desenfoque y barrido
		this.H.e = this.hoja(...m(2), true); // reflejo
		this.H.m = this.hoja(...m(2));
		this.H.l = this.hoja(...m(2)); // lente
		this.H.d4 = this.hoja(...m(4));
		this.H.n = this.hoja(...m(4));
		this.H.n2 = this.hoja(...m(4));
		for (const k of [4, 8, 16, 32, 64]) {
			this.H['g' + k] = this.hoja(...m(k));
			this.H['s' + k] = this.hoja(...m(k));
		}
		this.H.v = this.hoja(Math.ceil(w / 4), Math.ceil(h / 6)); // reflejo estirado
		this.H.v2 = this.hoja(Math.ceil(w / 4), Math.ceil(h / 6));
		this.H.r = this.hoja(Math.ceil(w / 32), Math.ceil(h / 4));
		this.msaa = this.muestras(muestras, w, h).f;
		this.msaa2 = this.muestras(2, this.H.e.w, this.H.e.h);
		const hazCuad = (ps: number[]) => {
			g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
			g.bufferData(g.ARRAY_BUFFER, new Float32Array(ps), g.STATIC_DRAW);
			g.enableVertexAttribArray(0);
			g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
		};
		this.cuad = g.createVertexArray()!;
		g.bindVertexArray(this.cuad);
		hazCuad([0, 0, 1, 0, 0, 1, 1, 1]);
		this.vCh = {vao: g.createVertexArray()!, b: g.createBuffer()!};
		g.bindVertexArray(this.vCh.vao);
		hazCuad([-1, -1, 1, -1, -1, 1, 1, 1]);
		g.bindBuffer(g.ARRAY_BUFFER, this.vCh.b);
		for (let i = 0; i < 2; i++) {
			g.enableVertexAttribArray(1 + i);
			g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 32, i * 16);
			g.vertexAttribDivisor(1 + i, 1);
		}
		g.bindVertexArray(null);
		this.tRui = this.tex3(64, 64, 64, ruido3(64), g.R8, g.RED, g.REPEAT);
		this.tTexto = g.createTexture()!;
		g.bindTexture(g.TEXTURE_2D, this.tTexto);
		g.texImage2D(g.TEXTURE_2D, 0, g.R8, 1, 1, 0, g.RED, g.UNSIGNED_BYTE, new Uint8Array([60]));
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
	}
	private muestras(k: number, w: number, h: number) {
		const g = this.g;
		const f = g.createFramebuffer()!;
		g.bindFramebuffer(g.FRAMEBUFFER, f);
		let z!: WebGLRenderbuffer;
		for (const [fo, d] of [[g.RGBA16F, g.COLOR_ATTACHMENT0], [g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT]] as const) {
			z = g.createRenderbuffer()!;
			g.bindRenderbuffer(g.RENDERBUFFER, z);
			g.renderbufferStorageMultisample(g.RENDERBUFFER, k, fo, w, h);
			g.framebufferRenderbuffer(g.FRAMEBUFFER, d, g.RENDERBUFFER, z);
		}
		return {f, z};
	}
	hoja(w: number, h: number, mips = false): Hoja {
		const g = this.g;
		const t = g.createTexture()!;
		g.bindTexture(g.TEXTURE_2D, t);
		g.texStorage2D(g.TEXTURE_2D, mips ? 6 : 1, g.RGBA16F, w, h);
		for (const [k, v] of [[g.TEXTURE_MIN_FILTER, mips ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
		const f = g.createFramebuffer()!;
		g.bindFramebuffer(g.FRAMEBUFFER, f);
		g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
		return {f, t, w, h};
	}
	private tex3(x: number, y: number, z: number, d: Uint8Array, f: number, de: number, orilla: number) {
		const g = this.g;
		const t = g.createTexture()!;
		g.bindTexture(g.TEXTURE_3D, t);
		g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
		g.texImage3D(g.TEXTURE_3D, 0, f, x, y, z, 0, de, g.UNSIGNED_BYTE, d);
		for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, orilla], [g.TEXTURE_WRAP_T, orilla], [g.TEXTURE_WRAP_R, orilla]] as const) g.texParameteri(g.TEXTURE_3D, k, v);
		return t;
	}
	async carga(dir: string) {
		const g = this.g;
		const bin = async (n: string) => (await fetch(`${dir}/${n}`)).arrayBuffer();
		this.datos = await (await fetch(`${dir}/mundo.json`)).json();
		this.aire = await (await fetch(`${dir}/aire.json`)).json();
		this.tAire = this.tex3(...(this.aire.n as V3), new Uint8Array(await bin('aire.vol')), g.RG8, g.RG, g.CLAMP_TO_EDGE);
		for (const [n, d] of Object.entries<any>(this.datos.grupos)) {
			const [p, c] = await Promise.all([bin(`${n}.puntas`), bin(`${n}.caras`)]);
			const vao = g.createVertexArray()!;
			g.bindVertexArray(vao);
			g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
			g.bufferData(g.ARRAY_BUFFER, p, g.STATIC_DRAW);
			g.enableVertexAttribArray(0);
			g.vertexAttribPointer(0, 3, g.FLOAT, false, 28, 0);
			for (let i = 0; i < 4; i++) {
				g.enableVertexAttribArray(1 + i);
				g.vertexAttribPointer(1 + i, 4, i ? g.UNSIGNED_BYTE : g.BYTE, true, 28, 12 + i * 4);
			}
			g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
			g.bufferData(g.ELEMENT_ARRAY_BUFFER, c, g.STATIC_DRAW);
			this.grupos.set(n, {vao, celdas: d.celdas});
		}
		g.bindVertexArray(null);
	}
	/** las páginas de texto que llevan los edificios de letras */
	ponTexto(c: HTMLCanvasElement) {
		const g = this.g;
		g.bindTexture(g.TEXTURE_2D, this.tTexto);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
		g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, c);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
		g.generateMipmap(g.TEXTURE_2D);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
		const e = g.getExtension('EXT_texture_filter_anisotropic');
		if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
	}
	usa(n: string) {
		this.g.useProgram(this.P[n].p);
		return this.P[n].u;
	}
	pone(u: WebGLUniformLocation | undefined, k: number, t: WebGLTexture, tipo: number = this.g.TEXTURE_2D) {
		if (!u) return;
		this.g.activeTexture(this.g.TEXTURE0 + k);
		this.g.bindTexture(tipo, t);
		this.g.uniform1i(u, k);
	}
	lienzo(c: HTMLCanvasElement, cambia = true) {
		const g = this.g;
		let e = this.tex.get(c);
		if (e && !cambia) return e.t;
		g.activeTexture(g.TEXTURE7);
		if (!e) this.tex.set(c, (e = {t: g.createTexture()!, w: 0, h: 0}));
		g.bindTexture(g.TEXTURE_2D, e.t);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
		g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
		g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
		g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		g.generateMipmap(g.TEXTURE_2D);
		for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
		return e.t;
	}
	pase(n: string, a: Hoja | null, fn: (u: U) => void) {
		const g = this.g;
		const u = this.usa(n);
		g.bindFramebuffer(g.FRAMEBUFFER, a ? a.f : null);
		g.viewport(0, 0, a ? a.w : this.w, a ? a.h : this.h);
		fn(u);
		g.bindVertexArray(this.vacio);
		g.drawArrays(g.TRIANGLES, 0, 3);
	}
	private luces(u: U, e: Escena) {
		const g = this.g;
		g.uniform4fv(u.uGrupo, e.grupo);
		g.uniform3fv(u.uCRef, e.cRef ?? [1, 0.4, 0.12]);
		g.uniform3fv(u.uCFar, e.cFar ?? [1, 0.55, 0.2]);
		g.uniform3fv(u.uCCie, e.cCie);
		g.uniform3fv(u.uCSue, e.cSue ?? (e.cCie.map((v) => v * 0.35) as RGB));
		g.uniform3fv(u.uCFon, e.cFon ?? [1, 0.7, 0.4]);
		g.uniform3fv(u.uSolD, e.sol?.d ?? [0, 0, 1]);
		g.uniform3fv(u.uSolC, e.sol?.c ?? [0, 0, 0]);
		g.uniform4fv(u.uFaro, e.faro ?? [0, 999, 0, 1]);
	}
	/** todas las piezas. pl: el plano del espejo cuando se pinta el reflejo; de: la cámara reflejada */
	private piezas(pv: Float32Array, v: Vista, e: Escena, pl?: [number, number, number, number], de?: V3) {
		const g = this.g;
		const chico = pl !== undefined;
		const u = this.usa('pieza');
		g.uniformMatrix4fv(u.uPV, false, pv);
		g.uniform3fv(u.uCam, de ?? v.de);
		g.uniform1f(u.uTope, this.datos.tope);
		g.uniform1f(u.uT, e.t);
		g.uniform4fv(u.uCorte, pl ?? [0, 0, 1, 999]);
		g.uniform1f(u.uMojado, e.mojado ?? 1);
		g.uniform1f(u.uChico, chico ? 1 : 0);
		g.uniform4fv(u.uExtra, e.extra ?? [1, 1, 0, 1]);
		g.uniform2f(u.uPx, 1 / this.w, 1 / this.h);
		this.luces(u, e);
		const [P, C, D] = [new Float32Array(24), new Float32Array(24), new Float32Array(24)];
		(e.luces ?? []).slice(0, 6).forEach((l, i) => {
			P.set([...l.p, l.r ?? 0.02], i * 4);
			C.set([...l.c, 0], i * 4);
			D.set([...(l.d ?? [0, 0, 1]), l.d ? (l.cono ?? 0.9) : -1], i * 4);
		});
		g.uniform4fv(u.uLuzP, P);
		g.uniform4fv(u.uLuzC, C);
		g.uniform4fv(u.uLuzD, D);
		const n = e.niebla;
		g.uniform4f(u.uNieS, chico ? n.pareja + n.baja : 0, n.base, n.grosor, n.pareja / Math.max(1e-5, n.pareja + n.baja));
		g.uniform3fv(u.uNieC, n.a);
		this.pone(u.uEsp, 0, chico ? this.H.d4.t : this.H.e.t);
		this.pone(u.uTexto, 1, this.tTexto);
		this.pone(u.uEst, 2, chico ? this.H.d4.t : this.H.v.t);
		const fuera = v.planos;
		for (const q of e.piezas) {
			const gr = this.grupos.get(q.n);
			if (!gr || (q.en && (q.en === 'reflejo') !== chico)) continue;
			g.uniformMatrix4fv(u.uMo, false, q.m ?? IDEM);
			g.uniform1f(u.uLetra, q.letra ?? 0);
			g.uniform3fv(u.uPinta, q.pinta ?? [1, 1, 1]);
			g.bindVertexArray(gr.vao);
			for (const c of gr.celdas) {
				if (!q.m && !chico && fuera.some(([m, d]) => m[0] * (m[0] > 0 ? c.max[0] : c.min[0]) + m[1] * (m[1] > 0 ? c.max[1] : c.min[1]) + m[2] * (m[2] > 0 ? c.max[2] : c.min[2]) + d < 0)) continue;
				g.drawElements(g.TRIANGLES, c.n, g.UNSIGNED_INT, c.a * 4);
			}
		}
	}
	/** el resplandor redondo de cada farol cercano, para el reflejo y el foco */
	private focos(v: Vista, e: Escena): Float32Array {
		const L: V3[] = this.datos.faroles;
		const s: number[] = [];
		const [y0, r, a, b] = e.faro ?? [0, 999, 0, 1];
		const c = e.cFar ?? [1, 0.55, 0.2];
		for (const p of L) {
			const d = largo(resta(p, v.de));
			if (d > 90) continue;
			const k = (Math.abs(p[1] - y0) <= r ? b : a) * e.grupo[1];
			if (k > 0) s.push(p[0], p[1], p[2] + 0.02, 0.03, c[0] * 60 * k, c[1] * 60 * k, c[2] * 60 * k, 0);
		}
		return new Float32Array(s);
	}
	private chispas(d: Float32Array, v: Vista, e: Escena, foco: [number, number, number], h: Hoja, uA: WebGLTexture) {
		if (!d.length) return;
		const g = this.g;
		const u = this.usa('chispa');
		g.uniformMatrix4fv(u.uPV, false, v.pv);
		g.uniform3fv(u.uCam, v.de);
		g.uniform3fv(u.uF, v.f);
		g.uniform4f(u.uFoco, ...foco, h.h / h.w);
		g.uniform2f(u.uAl, 2 / h.h, h.h / (2 * v.ty));
		g.uniform1f(u.uSig, (e.niebla.pareja + e.niebla.baja * 0.5) * 0.8);
		g.uniform2f(u.uPx, 1 / h.w, 1 / h.h);
		this.pone(u.uA, 0, uA);
		g.bindVertexArray(this.vCh.vao);
		g.bindBuffer(g.ARRAY_BUFFER, this.vCh.b);
		g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW);
		g.enable(g.BLEND);
		g.blendFuncSeparate(g.ONE, g.ONE, g.ZERO, g.ONE);
		g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, d.length / 8);
		g.disable(g.BLEND);
	}
	/** pinta el lugar en HDR; devuelve la vista. Después falta revelar() */
	pinta(e: Escena): Vista {
		const g = this.g;
		const v = vista(e.ojo, this.w, this.h);
		const H = this.H;
		g.disable(g.BLEND);
		// ---- reflejo: el mismo lugar visto a través del espejo
		if (e.espejo) {
			// el espejo puede ir inclinado: la calle sube y baja
			const pe = e.espejo.m ?? 0;
			const l = Math.hypot(1, pe);
			const n: V3 = [0, -pe / l, 1 / l];
			const d = -(n[1] * (e.espejo.y ?? 0) + n[2] * e.espejo.z);
			const voltea = (p: V3, w = 1): V3 => {
				const k = 2 * (n[1] * p[1] + n[2] * p[2] + d * w);
				return [p[0], p[1] - k * n[1], p[2] - k * n[2]];
			};
			const m = new Float32Array(16);
			const [ey, ez] = [voltea([0, 1, 0], 0), voltea([0, 0, 1], 0)];
			const eo = voltea([0, 0, 0]);
			for (let i = 0; i < 4; i++) {
				m[i] = v.pv[i];
				m[4 + i] = v.pv[4 + i] * ey[1] + v.pv[8 + i] * ey[2];
				m[8 + i] = v.pv[4 + i] * ez[1] + v.pv[8 + i] * ez[2];
				m[12 + i] = v.pv[4 + i] * eo[1] + v.pv[8 + i] * eo[2] + v.pv[12 + i];
			}
			const deE = voltea(v.de);
			g.bindFramebuffer(g.FRAMEBUFFER, this.msaa2.f);
			g.viewport(0, 0, H.e.w, H.e.h);
			g.enable(g.DEPTH_TEST);
			g.depthMask(true);
			g.clearColor(0, 0, 0, 800);
			g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
			this.piezas(m, v, e, [n[0], n[1], n[2], d + 0.004], deE);
			g.disable(g.DEPTH_TEST);
			g.bindFramebuffer(g.READ_FRAMEBUFFER, this.msaa2.f);
			g.bindFramebuffer(g.DRAW_FRAMEBUFFER, H.m.f);
			g.blitFramebuffer(0, 0, H.e.w, H.e.h, 0, 0, H.e.w, H.e.h, g.COLOR_BUFFER_BIT, g.NEAREST);
			// cielo del reflejo y luces
			const esp: Vista = {...v, f: voltea(v.f, 0), r: voltea(v.r, 0), u: voltea(v.u, 0), de: deE, pv: m};
			this.junta(H.m, H.e, esp, e, true);
			g.bindFramebuffer(g.FRAMEBUFFER, H.e.f);
			g.viewport(0, 0, H.e.w, H.e.h);
			const vv: Vista = {...esp, pv: m};
			this.chispas(this.focos(v, e), vv, e, [10, 0, 0], H.e, H.m.t);
			if (e.resplandor) this.chispas(new Float32Array([...e.resplandor.p, e.resplandor.r * 0.8, ...e.resplandor.c.map((q) => q * 0.9), 0]), {...vv}, {...e, niebla: {...e.niebla, pareja: 0, baja: 0}}, [10, 0, 0], H.e, H.m.t);
			if (e.chispas && e.reflejaChispas) this.chispas(e.chispas, vv, e, [10, 0, 0], H.e, H.m.t);
			const re = (e.carteles ?? []).filter((k) => k.refleja || k.soloReflejo);
			if (re.length) this.letreros(re, m, vv.de, H.e, H.m.t);
			g.activeTexture(g.TEXTURE0);
			g.bindTexture(g.TEXTURE_2D, H.e.t);
			g.generateMipmap(g.TEXTURE_2D);
			if (e.espejo.de === 'calle') {
				const [baja, sube, ancho, tope] = e.estira ?? [0.3, 0.07, 0.012, 14];
				this.pase('estira', H.v2, (u) => {
					this.pone(u.uA, 0, H.e.t);
					g.uniform4f(u.uK, baja, sube, ancho, tope);
				});
				this.pase('suavev', H.v, (u) => {
					this.pone(u.uA, 0, H.v2.t);
					g.uniform2f(u.uPx, 1 / H.v.w, 1 / H.v.h);
				});
			}
		}
		// ---- el lugar
		g.bindFramebuffer(g.FRAMEBUFFER, this.msaa);
		g.viewport(0, 0, this.w, this.h);
		g.enable(g.DEPTH_TEST);
		g.depthMask(true);
		g.clearColor(0, 0, 0, 900);
		g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
		this.piezas(v.pv, v, e);
		if (e.agua !== undefined) {
			const u = this.usa('agua');
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniform3fv(u.uCam, v.de);
			g.uniform1f(u.uT, e.t);
			g.uniform1f(u.uOla, e.agua);
			g.uniform2f(u.uPx, 1 / this.w, 1 / this.h);
			g.uniform4fv(u.uGota, e.gota ?? [0, 0, 0, 0]);
			g.uniform1f(u.uRefl, e.aguaEspejo ?? 0);
			this.luces(u, e);
			this.pone(u.uEsp, 0, H.e.t);
			g.bindVertexArray(this.cuad);
			// el cuadro va de 0 a 1: se recorre para que quede centrado
			g.uniform3f(u.uCam, v.de[0], v.de[1], v.de[2]);
			g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
		}
		g.disable(g.DEPTH_TEST);
		g.bindFramebuffer(g.READ_FRAMEBUFFER, this.msaa);
		g.bindFramebuffer(g.DRAW_FRAMEBUFFER, H.a.f);
		g.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, g.COLOR_BUFFER_BIT, g.NEAREST);
		// ---- niebla
		this.baja(H.a, H.m, -1);
		this.baja(H.m, H.d4, -1);
		this.nieblaDe(v, e);
		this.junta(H.a, H.b, v, e, false);
		// ---- letreros, faroles y chispas
		const van = (e.carteles ?? []).filter((q) => !q.soloReflejo);
		if (van.length) this.letreros(van, v.pv, v.de, H.b, H.a.t);
		const F: [number, number, number] = e.foco ? [e.foco.d, e.foco.f, e.foco.tope ?? 40] : [10, 0, 0];
		g.bindFramebuffer(g.FRAMEBUFFER, H.b.f);
		g.viewport(0, 0, this.w, this.h);
		if (e.piezas.some((q) => q.n === 'puente' && q.en !== 'reflejo')) this.chispas(this.focos(v, e), v, e, F, H.b, H.a.t);
		if (e.chispas) {
			g.bindFramebuffer(g.FRAMEBUFFER, H.b.f);
			this.chispas(e.chispas, v, e, F, H.b, H.a.t);
		}
		return v;
	}
	/** dibujos con luz propia parados en el lugar */
	letreros(cs: Cartel[], pv: Float32Array, de: V3, h: Hoja, dis: WebGLTexture) {
		const g = this.g;
		g.enable(g.BLEND);
		for (const k of cs) {
			const t = this.lienzo(k.c, (!k.fijo && dis === this.H.a.t) || !this.tex.has(k.c));
			const u = this.usa('cartel');
			g.bindFramebuffer(g.FRAMEBUFFER, h.f);
			g.viewport(0, 0, h.w, h.h);
			g.uniformMatrix4fv(u.uPV, false, pv);
			g.uniform3fv(u.uCam, de);
			g.uniform3fv(u.uP, k.p);
			g.uniform3fv(u.uA, k.a);
			g.uniform3fv(u.uB, k.b);
			g.uniform3fv(u.uCol, k.col);
			g.uniform4f(u.uQ, k.alfa ?? 1, k.suma ? 0 : 1, k.niebla ?? 0, k.encima ? 1 : 0);
			g.uniform2f(u.uPx, 1 / h.w, 1 / h.h);
			this.pone(u.uTex, 5, t);
			this.pone(u.uDis, 6, dis);
			g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
			g.bindVertexArray(this.cuad);
			g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
		}
		g.disable(g.BLEND);
	}
	private baja(a: Hoja, b: Hoja, corte = 0) {
		this.pase('chico', b, (u) => {
			this.pone(u.uA, 0, a.t);
			this.g.uniform2f(u.uPx, 0.5 / a.w, 0.5 / a.h);
			this.g.uniform1f(u.uCorte, corte);
		});
	}
	private nieblaDe(v: Vista, e: Escena) {
		const g = this.g;
		const n = e.niebla;
		this.pase('niebla', this.H.n, (u) => {
			this.pone(u.uA, 0, this.H.d4.t);
			this.pone(u.uRui, 1, this.tRui, g.TEXTURE_3D);
			this.pone(u.uAire, 2, this.tAire, g.TEXTURE_3D);
			g.uniform3fv(u.uCam, v.de);
			g.uniform3fv(u.uF, v.f);
			g.uniform3fv(u.uR, v.r);
			g.uniform3fv(u.uU, v.u);
			g.uniform2f(u.uTan, v.tx, v.ty);
			g.uniform1f(u.uT, e.t);
			g.uniform4f(u.uNie, n.pareja, n.baja, n.base, n.grosor);
			g.uniform4f(u.uNie2, n.ruido ?? 0.6, n.viento ?? 0.02, n.ref ?? 6, n.fondo ?? 6);
			g.uniform3fv(u.uAmbA, n.a);
			g.uniform3fv(u.uAmbB, n.b);
			g.uniform3fv(u.uAiMin, this.aire.min);
			g.uniform3fv(u.uAiMax, this.aire.max);
			g.uniform2fv(u.uAiTope, this.aire.tope);
			this.luces(u, e);
			// los faroles más cercanos
			const [y0, r, a, b] = e.faro ?? [0, 999, 0, 1];
			const L = (this.datos.faroles as V3[]).map((p) => ({p, d: largo(resta(p, v.de)), z: (p[0] - v.de[0]) * v.f[0] + (p[1] - v.de[1]) * v.f[1] + (p[2] - v.de[2]) * v.f[2], k: Math.abs(p[1] - y0) <= r ? b : a})).filter((q) => q.k > 0 && q.z > -4 && q.d < 80).sort((x, y) => x.d - y.d).slice(0, 32);
			const P = new Float32Array(128);
			L.forEach((q, i) => P.set([...q.p, q.k * 0.55 * Math.min(1, (80 - q.d) / 20)], i * 4));
			g.uniform4fv(u.uFarP, P);
			g.uniform1i(u.uNF, L.length);
			const [C, D] = [new Float32Array(16), new Float32Array(16)];
			(e.conos ?? []).slice(0, 4).forEach((q, i) => {
				C.set([...q.p, q.f], i * 4);
				D.set([...norma(q.d), q.cos], i * 4);
			});
			g.uniform4fv(u.uCono, C);
			g.uniform4fv(u.uConoD, D);
			g.uniform3fv(u.uConoC, e.conoC ?? [1, 0.85, 0.6]);
			g.uniform2f(u.uBri, n.corta ?? 0.5, n.halo ?? 1);
			g.uniform4f(u.uGlo, ...(e.resplandor?.p ?? ([0, 0, 0] as V3)), e.resplandor?.r ?? 0);
			g.uniform3fv(u.uGloC, e.resplandor?.c ?? [0, 0, 0]);
		});
		for (const [a, b] of [['n', 'n2'], ['n2', 'n']]) this.pase('suave', this.H[b], (u) => {
			this.pone(u.uA, 0, this.H[a].t);
			this.pone(u.uB, 1, this.H.d4.t);
			g.uniform2f(u.uPx, (a === 'n' ? 1 : 1.7) / this.H.n.w, (a === 'n' ? 1 : 1.7) / this.H.n.h);
		});
	}
	private junta(a: Hoja, b: Hoja, v: Vista, e: Escena, sin: boolean) {
		const g = this.g;
		this.pase('junta', b, (u) => {
			this.pone(u.uA, 0, a.t);
			this.pone(u.uB, 1, this.H.n.t);
			this.pone(u.uC, 2, this.H.d4.t);
			g.uniform2f(u.uPx, 1 / a.w, 1 / a.h);
			g.uniform2f(u.uPxB, 1 / this.H.n.w, 1 / this.H.n.h);
			g.uniform3fv(u.uF, v.f);
			g.uniform3fv(u.uR, v.r);
			g.uniform3fv(u.uU, v.u);
			g.uniform2f(u.uTan, v.tx, v.ty);
			g.uniform1f(u.uSin, sin ? 1 : 0);
			const c = e.cielo;
			g.uniform3fv(u.uCieH, c.h);
			g.uniform3fv(u.uCieZ, c.z);
			g.uniform3fv(u.uAstro, c.astro ?? [0, 0, 0]);
			g.uniform3fv(u.uSolD, e.sol?.d ?? [0, 0, 1]);
			g.uniform4f(u.uCie, c.estrellas ?? 0, c.tam ?? 0.02, c.nubes ?? 0, c.giro ?? 0);
		});
	}
	/** suma un dibujo de pantalla completa a la imagen, antes del brillo: así las letras alumbran de verdad */
	encima(c: HTMLCanvasElement, k = 1, tapa = 1, tinte: RGB = [1, 1, 1]) {
		const g = this.g;
		const t = this.lienzo(c);
		g.enable(g.BLEND);
		g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
		this.pase('encima', this.H.b, (u) => {
			this.pone(u.uA, 0, t);
			g.uniform4f(u.uK, tinte[0] * k, tinte[1] * k, tinte[2] * k, tapa);
		});
		g.disable(g.BLEND);
	}
	/** lo que se hace después de pintar: lente, barrido, brillo y revelado. Sirve igual para las escenas de puras lucecitas (dejan su imagen en H.b) */
	revela(v: Vista | null, e: {ojo?: Ojo; hacia?: Ojo; barre?: number; foco?: {d: number; f: number; tope?: number}; rev?: Partial<Revelado>; colgados?: Cartel[]; t: number}) {
		const g = this.g;
		const H = this.H;
		const R = {...REV, ...e.rev};
		let de = H.b;
		const des = !!(v && e.foco && e.foco.f > 0);
		if (des) {
			this.baja(H.b, H.m, -1);
			this.pase('lente', H.l, (u) => {
				this.pone(u.uA, 0, H.m.t);
				g.uniform2f(u.uPx, 1 / H.m.w, 1 / H.m.h);
				g.uniform4f(u.uFoco, e.foco!.d, e.foco!.f, e.foco!.tope ?? 40, 0);
			});
		}
		if (des || (v && e.hacia)) {
			this.pase('barre', H.c, (u) => {
				this.pone(u.uA, 0, H.b.t);
				this.pone(u.uB, 1, H.l.t);
				g.uniform3fv(u.uCam, v!.de);
				g.uniform3fv(u.uF, v!.f);
				g.uniform3fv(u.uR, v!.r);
				g.uniform3fv(u.uU, v!.u);
				g.uniform2f(u.uTan, v!.tx, v!.ty);
				g.uniform2f(u.uPx, 1 / this.w, 1 / this.h);
				g.uniform1f(u.uDes, des ? 1 : 0);
				if (des) g.uniform4f(u.uFoco, e.foco!.d, e.foco!.f, e.foco!.tope ?? 40, 0);
				g.uniform1f(u.uBarre, e.hacia ? (e.barre ?? 1) : 0);
				g.uniformMatrix4fv(u.uPV2, false, vista(e.hacia ?? e.ojo!, this.w, this.h).pv);
			});
			de = H.c;
		}
		// palabras que viajan con la cámara: van después del barrido, para que salgan nítidas
		if (v && e.colgados?.length) this.letreros(e.colgados, v.pv, v.de, de, H.a.t);
		// ---- brillo: baja y sube por tamaños
		this.baja(de, H.m, 0);
		this.baja(H.m, H.g4, 0.85);
		for (const [a, b] of [[4, 8], [8, 16], [16, 32], [32, 64]]) this.baja(H['g' + a], H['g' + b]);
		let q = H.g64;
		for (const k of [32, 16, 8, 4]) {
			this.pase('sube', H['s' + k], (u) => {
				this.pone(u.uA, 0, q.t);
				this.pone(u.uB, 1, H['g' + k].t);
				g.uniform2f(u.uPx, 1 / q.w, 1 / q.h);
				g.uniform2f(u.uK, k === 32 ? 0.8 : 0.78, k === 4 ? 0.9 : 0.62);
			});
			q = H['s' + k];
		}
		if (R.raya > 0) this.baja(H.g8, H.r); // luces que se estiran a los lados, como en lente de cine
		this.pase('final', null, (u) => {
			this.pone(u.uA, 0, de.t);
			this.pone(u.uB, 1, H.s4.t);
			this.pone(u.uC, 2, H.r.t);
			g.uniform4f(u.uRev, R.expo, R.sat, R.contraste, R.vin);
			g.uniform4f(u.uRev2, R.brillo, R.raya, R.grano, R.croma);
			g.uniform4f(u.uRev3, R.velo, R.negro, R.zum, 0);
			g.uniform3fv(u.uFrio, R.frio);
			g.uniform3fv(u.uCalido, R.calido);
			g.uniform3fv(u.uVelo, R.cVelo);
			g.uniform1f(u.uT, e.t);
		});
	}
}
export {mas, norma, resta};
