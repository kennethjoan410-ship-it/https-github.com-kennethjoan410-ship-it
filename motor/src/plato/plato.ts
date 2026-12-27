import * as G from './tintes';
import {cruz, norma, type Ojo, type V3, type Vista, vista} from './vista';

/* Plató: un lugar en 3D, con su luz ya calculada, donde actúan los personajes dibujados en 2D.
   El lugar lo arma Blender una sola vez (especiales/mundo); aquí solo se mueve la cámara, así cada cuadro sale rápido. */

type RGB = [number, number, number];
/** un dibujo parado en el lugar. p: su origen; u y v: a dónde queda su derecha y su arriba; caja: [izquierda, abajo, ancho, alto] en metros */
export type Carta = {c: HTMLCanvasElement; p: V3; u: V3; v: V3; caja: [number, number, number, number]; alfa?: number; borroso?: number; /** cuántos metros puede hundirse algo antes de taparlo */ hondo?: number};
/** letrero o dibujo que da luz: va adentro del lugar, con su neblina y su brillo */
export type Cartel = {c: HTMLCanvasElement; p: V3; a: V3; b: V3; caja: [number, number, number, number]; brilla: number; alfa?: number; suma?: boolean; /** poner true si el dibujo no cambia nunca */ fijo?: boolean; encima?: boolean};
/** x, y, z, tamaño · hacia dónde se estira (x, y, z) y cuánto · color (r, g, b) y qué tan dura es la orilla */
export type Lucecita = [number, number, number, number, number, number, number, number, number, number, number, number];
export type Interruptores = {n: [number, number]; esquina: [number, number]; paso: [number, number]; z: number; ola: [number, number, number, number]; /** cuántos están prendidos, de 0 a 1 */ prendidos?: number};
export type Escena = {
	ojo: Ojo;
	grupos: string[];
	/** la cámara cuando se cierra el obturador: de ahí sale el barrido de movimiento */
	hacia?: Ojo;
	/** desde dónde se toma el reflejo de los metales */
	reflejo: V3;
	/** la misma parte en un momento fijo: así todos los cuadros reflejan lo mismo, los pinte quien los pinte */
	espejo?: Escena;
	niebla: {abajo: RGB; arriba: RGB; densidad: number; base: number; alto: number; tope: number};
	foco?: [number, number];
	expone?: number;
	brillo?: number;
	/** color, contraste, claridad y orillas oscuras */
	tono?: [number, number, number, number];
	tinte?: RGB;
	luces?: {p: V3; r: number; c: RGB}[];
	lucecitas?: Lucecita[];
	cartas?: Carta[];
	carteles?: Cartel[];
	/** sombra de contacto en el suelo: x, y, altura del suelo y radio */
	suelo?: [number, number, number, number];
	bocina?: {c: [number, number]; r: number; empuje: number; onda: number; ondas: number; fase: number; anillo: number; color: RGB; /** cuánto brilla la orilla, de 0 a 1 */ aro?: number};
	mueve?: V3;
	interruptores?: Interruptores;
	piso?: boolean;
	/** la ciudad se prende como una ola desde un centro: lo que falta queda a oscuras */
	enciende?: {c: [number, number]; r: number; ancho: number; minimo: number; frente: number};
	/** altura de la pantalla, que hace de cielo con sus pixeles como estrellas */
	techo?: number;
	croma?: number;
	zum?: number;
	t: number;
};
type Grupo = {vao: WebGLVertexArrayObject; celdas: {a: number; n: number; min: V3; max: V3}[]};

const programa = (g: WebGL2RenderingContext, vs: string, fs: string) => {
	const p = g.createProgram()!;
	for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as const) {
		const h = g.createShader(t)!;
		g.shaderSource(h, s);
		g.compileShader(h);
		if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h) + '\n' + s.split('\n').slice(0, 3).join('\n'));
		g.attachShader(p, h);
	}
	g.linkProgram(p);
	if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(String(g.getProgramInfoLog(p)));
	const u: Record<string, WebGLUniformLocation> = {};
	const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number;
	for (let i = 0; i < n; i++) {
		const nombre = g.getActiveUniform(p, i)!.name;
		u[nombre.replace('[0]', '')] = g.getUniformLocation(p, nombre)!;
	}
	return {p, u};
};
type Prog = ReturnType<typeof programa>;

export class Plato {
	c = document.createElement('canvas');
	g: WebGL2RenderingContext;
	private P: Record<string, Prog> = {};
	private grupos = new Map<string, Grupo>();
	private tex = new Map<HTMLCanvasElement, {t: WebGLTexture; w: number; h: number}>();
	private fbo: {f: WebGLFramebuffer; t: WebGLTexture | null; w: number; h: number}[] = [];
	private msaa!: WebGLFramebuffer;
	private env!: WebGLTexture;
	private negro!: WebGLTexture;
	private envDe = '';
	private nada = document.createElement('canvas');
	private vacio: WebGLVertexArrayObject;
	private vLuces!: {vao: WebGLVertexArrayObject; b: WebGLBuffer};
	private vCartel!: WebGLVertexArrayObject;
	private vMuchos!: {vao: WebGLVertexArrayObject; n: number};
	private pisoLuz: WebGLTexture | null = null;
	private pisoPcb: WebGLTexture | null = null;
	datos: any = null;
	tope = 3;
	constructor(public w: number, public h: number, muestras = 4) {
		this.c.width = w;
		this.c.height = h;
		const g = this.c.getContext('webgl2', {antialias: false, alpha: false, depth: false, preserveDrawingBuffer: true});
		if (!g) throw new Error('sin WebGL2');
		this.g = g;
		if (!g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) throw new Error('sin color flotante');
		g.getExtension('OES_texture_float_linear');
		this.nada.width = this.nada.height = 1;
		this.P = {
			mundo: programa(g, G.VS_MUNDO, G.FS_MUNDO), piso: programa(g, G.VS_PISO, G.FS_PISO), cielo: programa(g, G.VS_TODO, G.FS_CIELO), luces: programa(g, G.VS_LUCES, G.FS_LUCES),
			cartel: programa(g, G.VS_CARTEL, G.FS_CARTEL), muchos: programa(g, G.VS_MUCHOS, G.FS_MUCHOS), chico: programa(g, G.VS_TODO, G.FS_CHICO), borra: programa(g, G.VS_TODO, G.FS_BORRA), final: programa(g, G.VS_TODO, G.FS_FINAL),
		};
		this.vacio = g.createVertexArray()!;
		// hojas donde se pinta: 0 entera, 1-2 a la mitad, 3-4 a la cuarta, 5-6 a la octava, 7-8 brillo
		for (const k of [1, 2, 2, 4, 4, 4, 4, 8, 8]) this.fbo.push(this.hoja(Math.ceil(w / k), Math.ceil(h / k)));
		this.msaa = g.createFramebuffer()!;
		g.bindFramebuffer(g.FRAMEBUFFER, this.msaa);
		for (const [f, donde] of [[g.RGBA16F, g.COLOR_ATTACHMENT0], [g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT]] as const) {
			const r = g.createRenderbuffer()!;
			g.bindRenderbuffer(g.RENDERBUFFER, r);
			g.renderbufferStorageMultisample(g.RENDERBUFFER, muestras, f, w, h);
			g.framebufferRenderbuffer(g.FRAMEBUFFER, donde, g.RENDERBUFFER, r);
		}
		this.negro = this.cubo(1, null);
		this.env = this.cubo(128, null);
		// cuadrito para lucecitas y letreros
		const cuad = (ps: number[]) => {
			const b = g.createBuffer()!;
			g.bindBuffer(g.ARRAY_BUFFER, b);
			g.bufferData(g.ARRAY_BUFFER, new Float32Array(ps), g.STATIC_DRAW);
			g.enableVertexAttribArray(0);
			g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
		};
		this.vLuces = {vao: g.createVertexArray()!, b: g.createBuffer()!};
		g.bindVertexArray(this.vLuces.vao);
		cuad([-1, -1, 1, -1, -1, 1, 1, 1]);
		g.bindBuffer(g.ARRAY_BUFFER, this.vLuces.b);
		for (let i = 0; i < 3; i++) {
			g.enableVertexAttribArray(1 + i);
			g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16);
			g.vertexAttribDivisor(1 + i, 1);
		}
		this.vCartel = g.createVertexArray()!;
		g.bindVertexArray(this.vCartel);
		cuad([0, 0, 1, 0, 0, 1, 1, 1]);
		this.vMuchos = this.interruptor();
		g.bindVertexArray(null);
	}
	private hoja(w: number, h: number) {
		const g = this.g;
		const t = g.createTexture()!;
		g.bindTexture(g.TEXTURE_2D, t);
		g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, w, h);
		for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
		const f = g.createFramebuffer()!;
		g.bindFramebuffer(g.FRAMEBUFFER, f);
		g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
		if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('hoja incompleta');
		return {f, t, w, h};
	}
	private cubo(n: number, _: null) {
		const g = this.g;
		const t = g.createTexture()!;
		g.bindTexture(g.TEXTURE_CUBE_MAP, t);
		g.texStorage2D(g.TEXTURE_CUBE_MAP, Math.floor(Math.log2(n)) + 1, g.RGBA16F, n, n);
		g.texParameteri(g.TEXTURE_CUBE_MAP, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
		g.texParameteri(g.TEXTURE_CUBE_MAP, g.TEXTURE_MAG_FILTER, g.LINEAR);
		return t;
	}
	/** un interruptor chiquito: marco y tecla */
	private interruptor() {
		const g = this.g;
		const v: number[] = [];
		const caja = (cx: number, cy: number, cz: number, a: number, b: number, c: number, parte: number) => {
			const cara = (n: V3, u: V3, w: V3) => {
				const q = (i: number, j: number): V3 => [cx + (n[0] + u[0] * i + w[0] * j) * a, cy + (n[1] + u[1] * i + w[1] * j) * b, cz + (n[2] + u[2] * i + w[2] * j) * c];
				for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v.push(...q(i, j), ...n, parte);
			};
			cara([0, 0, 1], [1, 0, 0], [0, 1, 0]);
			cara([0, -1, 0], [1, 0, 0], [0, 0, 1]);
			cara([0, 1, 0], [-1, 0, 0], [0, 0, 1]);
			cara([1, 0, 0], [0, 1, 0], [0, 0, 1]);
			cara([-1, 0, 0], [0, -1, 0], [0, 0, 1]);
		};
		caja(0, 0, 0.03, 0.42, 0.62, 0.05, 0);
		caja(0, 0, 0.13, 0.24, 0.42, 0.07, 1);
		const vao = g.createVertexArray()!;
		g.bindVertexArray(vao);
		const b = g.createBuffer()!;
		g.bindBuffer(g.ARRAY_BUFFER, b);
		g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
		for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 1, 24]]) {
			g.enableVertexAttribArray(i);
			g.vertexAttribPointer(i, n, g.FLOAT, false, 28, o);
		}
		return {vao, n: v.length / 7};
	}
	async carga(dir: string) {
		const g = this.g;
		const bin = async (n: string) => (await fetch(`${dir}/${n}`)).arrayBuffer();
		this.datos = await (await fetch(`${dir}/mundo.json`)).json();
		this.tope = this.datos.tope;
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
		const P = this.datos.piso;
		if (P) {
			this.pisoLuz = g.createTexture()!;
			g.bindTexture(g.TEXTURE_2D, this.pisoLuz);
			g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, P.ancho, P.alto, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(await bin('piso.luz')));
			for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
		}
	}
	/** el dibujo del piso, que se repite cada 40 metros. El canal alfa dice qué es de metal */
	pintaPiso(datos: ImageData) {
		const g = this.g;
		this.pisoPcb = g.createTexture()!;
		g.bindTexture(g.TEXTURE_2D, this.pisoPcb);
		g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, datos.width, datos.height, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(datos.data.buffer));
		g.generateMipmap(g.TEXTURE_2D);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
		const e = g.getExtension('EXT_texture_filter_anisotropic');
		if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
	}
	private usa(n: string) {
		const p = this.P[n];
		this.g.useProgram(p.p);
		return p.u;
	}
	private pone(u: WebGLUniformLocation | undefined, unidad: number, t: WebGLTexture, cubo = false) {
		const g = this.g;
		if (!u) return;
		g.activeTexture(g.TEXTURE0 + unidad);
		g.bindTexture(cubo ? g.TEXTURE_CUBE_MAP : g.TEXTURE_2D, t);
		g.uniform1i(u, unidad);
	}
	private lienzo(c: HTMLCanvasElement, cambia = true) {
		const g = this.g;
		let e = this.tex.get(c);
		if (e && !cambia) return e.t;
		g.activeTexture(g.TEXTURE7);
		if (!e) {
			e = {t: g.createTexture()!, w: 0, h: 0};
			this.tex.set(c, e);
			g.bindTexture(g.TEXTURE_2D, e.t);
			for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
		} else g.bindTexture(g.TEXTURE_2D, e.t);
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
		g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
		if (e.w === c.width && e.h === c.height) g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c);
		else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
		e.w = c.width;
		e.h = c.height;
		g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
		g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		g.generateMipmap(g.TEXTURE_2D);
		return e.t;
	}
	private niebla(u: Prog['u'], e: Escena) {
		const g = this.g;
		const k = e.enciende;
		if (u.uEnc) g.uniform4f(u.uEnc, k?.c[0] ?? 0, k?.c[1] ?? 0, k?.r ?? 0, k?.ancho ?? 0);
		if (u.uEnc2) g.uniform2f(u.uEnc2, k?.minimo ?? 0, k?.frente ?? 0);
		const n = e.niebla;
		g.uniform3fv(u.uNieA, n.abajo);
		g.uniform3fv(u.uNieB, n.arriba);
		if (u.uNie) g.uniform4f(u.uNie, n.densidad, n.base, n.alto, n.tope);
	}
	private escena(v: Vista, e: Escena, env: WebGLTexture, chico: boolean) {
		const g = this.g;
		g.enable(g.DEPTH_TEST);
		g.depthMask(true);
		g.disable(g.BLEND);
		g.clearDepth(1);
		g.clear(g.DEPTH_BUFFER_BIT);
		const cero = this.lienzo(this.nada, !this.tex.has(this.nada));
		const act = chico ? undefined : e.cartas?.[0];
		const carta = (u: Prog['u']) => {
			this.pone(u.uCarta, 2, act ? this.lienzo(act.c, false) : cero);
			g.uniform1f(u.uCOn, act ? (act.alfa ?? 1) : 0);
			if (act) {
				g.uniform3fv(u.uCP, act.p);
				g.uniform3fv(u.uCU, act.u);
				g.uniform3fv(u.uCV, act.v);
				g.uniform4fv(u.uCB, act.caja);
			}
			g.uniform4fv(u.uSuelo, chico ? [0, 0, 0, 0] : (e.suelo ?? [0, 0, 0, 0]));
		};
		// ---- piezas
		let u = this.usa('mundo');
		g.uniformMatrix4fv(u.uPV, false, v.pv);
		g.uniform3fv(u.uCam, v.de);
		g.uniform1f(u.uTope, this.tope);
		g.uniform1f(u.uT, e.t);
		const b = e.bocina;
		g.uniform4f(u.uBoc, b?.c[0] ?? 0, b?.c[1] ?? 0, b?.r ?? 1, b?.empuje ?? 0);
		g.uniform4f(u.uOnda, b?.onda ?? 0, b?.ondas ?? 0, b?.fase ?? 0, b?.anillo ?? 0);
		g.uniform3fv(u.uAnillo, b?.color ?? [0, 0, 0]);
		g.uniform4f(u.uAro, b?.c[0] ?? 0, b?.c[1] ?? 0, b?.r ?? 1, b?.aro ?? 1);
		g.uniform3fv(u.uMueve, e.mueve ?? [0, 0, 0]);
		g.uniform3f(u.uTrae, 0, 0, 0);
		const lp = new Float32Array(16);
		const lc = new Float32Array(12);
		(e.luces ?? []).slice(0, 4).forEach((l, i) => {
			lp.set([...l.p, l.r], i * 4);
			lc.set(l.c, i * 3);
		});
		g.uniform4fv(u.uLuzP, lp);
		g.uniform3fv(u.uLuzC, lc);
		this.niebla(u, e);
		carta(u);
		this.pone(u.uEnv, 0, env, true);
		for (const n of e.grupos) {
			const gr = this.grupos.get(n);
			if (!gr) continue;
			g.bindVertexArray(gr.vao);
			for (const c of gr.celdas) {
				if (v.planos.some(([m, d]) => m[0] * (m[0] > 0 ? c.max[0] : c.min[0]) + m[1] * (m[1] > 0 ? c.max[1] : c.min[1]) + m[2] * (m[2] > 0 ? c.max[2] : c.min[2]) + d < 0)) continue;
				g.drawElements(g.TRIANGLES, c.n, g.UNSIGNED_INT, c.a * 4);
			}
		}
		// ---- interruptores
		const q = e.interruptores;
		if (q) {
			u = this.usa('muchos');
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniform3fv(u.uCam, v.de);
			g.uniform1f(u.uT, e.t);
			g.uniform1f(u.uZ, q.z);
			g.uniform4f(u.uRed, q.esquina[0] / q.paso[0], q.esquina[1] / q.paso[1], q.paso[0], q.paso[1]);
			g.uniform2i(u.uN, q.n[0], q.n[1]);
			g.uniform4fv(u.uOla, q.ola);
			g.uniform1f(u.uOn, q.prendidos ?? 0.2);
			g.uniform4fv(u.uSuelo, chico ? [0, 0, 0, 0] : (e.suelo ?? [0, 0, 0, 0]));
			this.niebla(u, e);
			this.pone(u.uEnv, 0, env, true);
			g.bindVertexArray(this.vMuchos.vao);
			g.drawArraysInstanced(g.TRIANGLES, 0, this.vMuchos.n, q.n[0] * q.n[1]);
		}
		// ---- piso
		if (e.piso !== false && this.pisoLuz && this.pisoPcb) {
			u = this.usa('piso');
			const P = this.datos.piso;
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniform3fv(u.uCam, v.de);
			g.uniform1f(u.uTope, this.tope);
			g.uniform4f(u.uCaja, P.x[0], P.y[0], P.x[1], P.y[1]);
			g.uniform1f(u.uZ, P.z ?? 0);
			this.niebla(u, e);
			carta(u);
			this.pone(u.uEnv, 0, env, true);
			this.pone(u.uLuz, 3, this.pisoLuz);
			this.pone(u.uPcb, 4, this.pisoPcb);
			g.bindVertexArray(this.vCartel);
			g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
		}
		// ---- lo lejano
		u = this.usa('cielo');
		g.uniform3fv(u.uF, v.f);
		g.uniform3fv(u.uR, v.r);
		g.uniform3fv(u.uU, v.u);
		g.uniform2f(u.uTan, v.tx, v.ty);
		g.uniform3fv(u.uCam, v.de);
		g.uniform1f(u.uT, e.t);
		g.uniform1f(u.uTecho, e.techo ?? 0);
		this.niebla(u, e);
		g.bindVertexArray(this.vacio);
		g.depthFunc(g.LEQUAL);
		g.drawArrays(g.TRIANGLES, 0, 3);
		g.depthFunc(g.LESS);
		// ---- letreros y luces: no tapan a nadie
		g.depthMask(false);
		g.enable(g.BLEND);
		if (e.carteles?.length) {
			u = this.usa('cartel');
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniform3fv(u.uCam, v.de);
			this.niebla(u, e);
			g.bindVertexArray(this.vCartel);
			for (const k of e.carteles) {
				if ((k.alfa ?? 1) <= 0) continue;
				const t = this.lienzo(k.c, !chico && !(k.fijo && this.tex.has(k.c)));
				this.usa('cartel');
				this.pone(u.uTex, 5, t);
				g.uniform3fv(u.uP, k.p);
				g.uniform3fv(u.uA, k.a);
				g.uniform3fv(u.uB, k.b);
				g.uniform4fv(u.uCaja, k.caja);
				g.uniform2f(u.uFz, k.brilla, k.alfa ?? 1);
				if (k.encima) g.disable(g.DEPTH_TEST);
				g.blendFuncSeparate(g.ONE, k.suma ? g.ONE : g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
				g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
				if (k.encima) g.enable(g.DEPTH_TEST);
			}
		}
		if (e.lucecitas?.length) {
			u = this.usa('luces');
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniform3fv(u.uCam, v.de);
			g.uniform3fv(u.uR, v.r);
			g.uniform3fv(u.uU, v.u);
			this.niebla(u, e);
			g.bindVertexArray(this.vLuces.vao);
			g.bindBuffer(g.ARRAY_BUFFER, this.vLuces.b);
			g.bufferData(g.ARRAY_BUFFER, new Float32Array(e.lucecitas.flat()), g.DYNAMIC_DRAW);
			g.blendFuncSeparate(g.ONE, g.ONE, g.ZERO, g.ONE);
			g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, e.lucecitas.length);
		}
		g.disable(g.BLEND);
		g.depthMask(true);
	}
	/** toma el reflejo de los metales desde un punto; solo se repite si el punto cambia */
	private refleja(o: Escena) {
		const fijo = o.espejo && o.espejo.reflejo.join() === o.reflejo.join();
		const e = {...(fijo ? o.espejo! : o), lucecitas: []};
		const llave = [e.reflejo, e.grupos, e.interruptores ? 'i' : '', fijo ? e.t : 'suelto'].join('|');
		if (llave === this.envDe) return;
		this.envDe = llave;
		const g = this.g;
		const n = 128;
		const f = g.createFramebuffer()!;
		const z = g.createRenderbuffer()!;
		g.bindFramebuffer(g.FRAMEBUFFER, f);
		g.bindRenderbuffer(g.RENDERBUFFER, z);
		g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, n, n);
		g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, z);
		g.viewport(0, 0, n, n);
		const caras: [V3, V3][] = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
		caras.forEach(([m, u], i) => {
			g.bindFramebuffer(g.FRAMEBUFFER, f);
			g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_CUBE_MAP_POSITIVE_X + i, this.env, 0);
			const p = e.reflejo;
			this.escena(vista({de: p, a: [p[0] + m[0], p[1] + m[1], p[2] + m[2]], fov: 90, arriba: u}, n, n), e, this.negro, true);
		});
		g.bindTexture(g.TEXTURE_CUBE_MAP, this.env);
		g.generateMipmap(g.TEXTURE_CUBE_MAP);
		g.deleteFramebuffer(f);
		g.deleteRenderbuffer(z);
	}
	private pase(n: string, de: number, a: number, fn: (u: Prog['u']) => void) {
		const g = this.g;
		const u = this.usa(n);
		const F = this.fbo[a];
		g.bindFramebuffer(g.FRAMEBUFFER, F.f);
		g.viewport(0, 0, F.w, F.h);
		this.pone(u.uA, 0, this.fbo[de].t!);
		fn(u);
		g.bindVertexArray(this.vacio);
		g.drawArrays(g.TRIANGLES, 0, 3);
	}
	pinta(e: Escena): Vista {
		const g = this.g;
		const v = vista(e.ojo, this.w, this.h);
		for (const c of e.cartas ?? []) this.lienzo(c.c);
		this.refleja(e);
		g.bindFramebuffer(g.FRAMEBUFFER, this.msaa);
		g.viewport(0, 0, this.w, this.h);
		this.escena(v, e, this.env, false);
		g.bindFramebuffer(g.READ_FRAMEBUFFER, this.msaa);
		g.bindFramebuffer(g.DRAW_FRAMEBUFFER, this.fbo[0].f);
		g.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, g.COLOR_BUFFER_BIT, g.NEAREST);
		g.disable(g.DEPTH_TEST);
		const px = (i: number, k = 1): [number, number] => [k / this.fbo[i].w, k / this.fbo[i].h];
		const chico = (de: number, a: number, corte = 0) => this.pase('chico', de, a, (u) => { g.uniform2f(u.uPx, ...px(de, 0.5)); g.uniform1f(u.uCorte, corte); });
		const borra = (a: number, b: number, k = 1) => {
			this.pase('borra', a, b, (u) => g.uniform2f(u.uPx, k / this.fbo[a].w, 0));
			this.pase('borra', b, a, (u) => g.uniform2f(u.uPx, 0, k / this.fbo[a].h));
		};
		chico(0, 1);
		borra(1, 2);
		chico(1, 3);
		chico(1, 5, 0.75);
		borra(3, 4, 1.4);
		borra(5, 6);
		chico(5, 7);
		borra(7, 8);
		borra(7, 8, 2.2);
		// ---- final
		const u = this.usa('final');
		g.bindFramebuffer(g.FRAMEBUFFER, null);
		g.viewport(0, 0, this.w, this.h);
		[[u.uA, 0], [u.uB, 1], [u.uC, 3], [u.uD, 5], [u.uE, 7]].forEach(([l, i], n) => this.pone(l as WebGLUniformLocation, n, this.fbo[i as number].t!));
		const cs = (e.cartas ?? []).slice(0, 3);
		const [P, U, V, B, X] = [new Float32Array(9), new Float32Array(9), new Float32Array(9), new Float32Array(12), new Float32Array(12)];
		const cero = this.lienzo(this.nada, false);
		this.usa('final');
		for (let i = 0; i < 3; i++) {
			const c = cs[i];
			this.pone((u as any)[`uK${i}`], 5 + i, c ? this.lienzo(c.c, false) : cero);
			if (!c) continue;
			P.set(c.p, i * 3);
			U.set(c.u, i * 3);
			V.set(c.v, i * 3);
			B.set(c.caja, i * 4);
			X.set([1, c.alfa ?? 1, c.borroso ?? 0, c.hondo ?? 0.25], i * 4);
		}
		g.uniform3fv(u.uKP, P);
		g.uniform3fv(u.uKU, U);
		g.uniform3fv(u.uKV, V);
		g.uniform4fv(u.uKB, B);
		g.uniform4fv(u.uKX, X);
		g.uniform3fv(u.uCam, v.de);
		g.uniform3fv(u.uF, v.f);
		g.uniform3fv(u.uR, v.r);
		g.uniform3fv(u.uU, v.u);
		g.uniform2f(u.uTan, v.tx, v.ty);
		g.uniform4f(u.uFoco, e.foco?.[0] ?? 10, e.foco?.[1] ?? 0, e.expone ?? 1, e.brillo ?? 1);
		g.uniform4fv(u.uTono, e.tono ?? [1.08, 1.04, 0, 0.4]);
		g.uniform3fv(u.uTinte, e.tinte ?? [1, 1, 1]);
		g.uniform1f(u.uCroma, e.croma ?? 0);
		g.uniform1f(u.uZum, e.zum ?? 0);
		g.uniform1f(u.uBarre, e.hacia ? 1 : 0);
		if (e.hacia) g.uniformMatrix4fv(u.uPV2, false, vista(e.hacia, this.w, this.h).pv);
		g.bindVertexArray(this.vacio);
		g.drawArrays(g.TRIANGLES, 0, 3);
		return v;
	}
}

/** un dibujo que siempre le da la cara a la cámara. giro en radianes sobre la pantalla */
export const deFrente = (v: {r: V3; u: V3}, giro = 0): {u: V3; v: V3} => {
	const c = Math.cos(giro);
	const s = Math.sin(giro);
	return {u: [v.r[0] * c - v.u[0] * s, v.r[1] * c - v.u[1] * s, v.r[2] * c - v.u[2] * s], v: [v.u[0] * c + v.r[0] * s, v.u[1] * c + v.r[1] * s, v.u[2] * c + v.r[2] * s]};
};
/** un dibujo parado derecho en el piso, volteado hacia la cámara */
export const parado = (de: V3, p: V3): {u: V3; v: V3} => {
	const n = norma([p[0] - de[0], p[1] - de[1], 0]);
	return {u: cruz(n, [0, 0, 1]), v: [0, 0, 1]};
};
