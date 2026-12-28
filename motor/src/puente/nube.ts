import {programa, type Lente, type Mat, IDEM, type RGB} from './lente';
import {type V3, type Vista} from '../plato/vista';

/* Medio millón de lucecitas que pasan de una forma a otra: ideas, dibujos, letras y el puente. */
/** n lucecitas: p = x,y,z · c = r,g,b y qué tanto brilla (bytes) */
export type Forma = {n: number; p: Float32Array; c: Uint8Array};
const CAB = `#version 300 es
precision highp float; precision highp int;
`;
const VS = `${CAB}
layout(location=0) in vec3 a; layout(location=1) in vec4 ca; layout(location=2) in vec3 b; layout(location=3) in vec4 cb; layout(location=4) in vec4 s;
uniform mat4 uPV,uMA,uMB; uniform vec3 uCam,uF,uTinA,uTinB; uniform vec4 uMez,uTam,uFoco,uGira,uOla; uniform float uT; uniform vec4 uPrende; uniform vec3 uTinP; uniform vec3 uRuido;
out vec3 vC; flat out float vK;
vec3 rem(vec3 p,float t){ return vec3(sin(p.y*1.7+t*1.1+sin(p.z*2.3+t))+.5*sin(p.z*4.1-t*1.7),sin(p.z*1.9+t*.9+sin(p.x*2.1-t))+.5*sin(p.x*3.7+t*1.3),sin(p.x*1.5-t*1.2+sin(p.y*2.7+t))+.5*sin(p.y*4.3+t*1.1)); }
void main(){
  // mez: avance de la forma A a la B, qué tan disparejo, qué tanto vuelan en el camino, tamaño del remolino
  float k=clamp(uMez.x*(1.+uMez.y)-s.x*uMez.y,0.,1.); k=k*k*(3.-2.*k); vec3 A=(uMA*vec4(a,1.)).xyz,B=(uMB*vec4(b,1.)).xyz; vec3 P=mix(A,B,k); float w=4.*k*(1.-k);
  if(uGira.w!=0.){ float g=uGira.w*w*(.4+s.y); vec2 q=P.xy-uGira.xy; float co=cos(g),si=sin(g); P.xy=uGira.xy+vec2(q.x*co-q.y*si,q.x*si+q.y*co); }
  vec3 r=rem(P*uMez.w+s.xyz*.6,uT*.6+s.w*2.); P+=r*uMez.z*w*(.3+s.y*s.y*1.6); P+=r*uRuido.x+(s.xyz-.5)*uRuido.y; if(uOla.w>0.){ float d=distance(P,uOla.xyz); P+=normalize(P-uOla.xyz+1e-4)*uOla.w*(.3+s.y*2.)*(.5+s.z); }
  vec4 c=mix(ca*vec4(uTinA,1.),cb*vec4(uTinB,1.),k); if(uPrende.w>0.){ float e=smoothstep(uPrende.w,uPrende.w*.72,distance(P,uPrende.xyz)+ (s.y-.5)*uPrende.w*.15); c.rgb=mix(c.rgb,uTinP*(.45+.55*max(c.r,max(c.g,c.b))),e); }
  float z=dot(P-uCam,uF); gl_Position=uPV*vec4(P,1.); float cc=clamp(abs(1./max(z,.01)-1./uFoco.x)*uFoco.y,0.,uFoco.z); float r0=uTam.x*uFoco.w/max(z,.01)*(.55+.9*s.w); float R=max(r0,.62)+cc; float br=c.a*c.a*uTam.y*(.72+.28*sin(uT*(1.5+s.z*4.)+s.y*40.)); br*=min(r0*r0,.62*.62*max(r0/.62,1.)*4.)/(R*R); br*=exp(-z*uTam.z)*smoothstep(uTam.w*.4,uTam.w,z);
  vC=c.rgb*br; vK=cc/R; gl_PointSize=min(R*2.+1.,120.); if(z<.02||br<1e-5) gl_Position=vec4(3.,3.,3.,1.); }`;
const FS = `${CAB}in vec3 vC; flat in float vK; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=(1.-r)*(1.-r)*2.2,b=smoothstep(1.,.86,r)*(.8+.35*r); o=vec4(vC*mix(a,b,smoothstep(.35,.8,vK)),0.); }`;

/** cómo se ve la nube en un momento */
export type Pinta = {
	a: string; b?: string; mezcla?: number; dispar?: number; vuelo?: number; remolino?: number;
	mA?: Mat; mB?: Mat; tinteA?: RGB; tinteB?: RGB;
	/** tamaño de cada lucecita (en metros), brillo, cuánto se pierde con la distancia y desde dónde se ve */
	tam: number; brillo: number; pierde?: number; cerca?: number;
	foco?: {d: number; f: number; tope?: number};
	gira?: [number, number, number, number]; explota?: [number, number, number, number]; prende?: [number, number, number, number]; tinteP?: RGB; tiembla?: number; riega?: number; n?: number; t: number;
};
export class Nube {
	private P;
	private formas = new Map<string, {p: WebGLBuffer; c: WebGLBuffer; n: number}>();
	private s: WebGLBuffer;
	private vao: WebGLVertexArrayObject;
	constructor(private L: Lente, public tope = 420000) {
		const g = L.g;
		this.P = programa(g, VS, FS, 'nube');
		this.s = g.createBuffer()!;
		const s = new Uint8Array(tope * 4);
		let q = 12345;
		for (let i = 0; i < s.length; i++) s[i] = (q = (q * 48271) % 2147483647) >> 7;
		g.bindBuffer(g.ARRAY_BUFFER, this.s);
		g.bufferData(g.ARRAY_BUFFER, s, g.STATIC_DRAW);
		this.vao = g.createVertexArray()!;
	}
	guarda(n: string, f: Forma) {
		const g = this.L.g;
		// todas las formas quedan con la misma cantidad: si le faltan, repite
		const p = new Float32Array(this.tope * 3);
		const c = new Uint8Array(this.tope * 4);
		for (let i = 0; i < this.tope; i++) {
			const j = i % f.n;
			p[i * 3] = f.p[j * 3];
			p[i * 3 + 1] = f.p[j * 3 + 1];
			p[i * 3 + 2] = f.p[j * 3 + 2];
			for (let k = 0; k < 4; k++) c[i * 4 + k] = f.c[j * 4 + k];
		}
		const b = [g.createBuffer()!, g.createBuffer()!];
		[p, c].forEach((d, i) => {
			g.bindBuffer(g.ARRAY_BUFFER, b[i]);
			g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW);
		});
		this.formas.set(n, {p: b[0], c: b[1], n: f.n});
	}
	limpia(c: RGB = [0, 0, 0]) {
		const g = this.L.g;
		g.bindFramebuffer(g.FRAMEBUFFER, this.L.H.b.f);
		g.viewport(0, 0, this.L.w, this.L.h);
		g.clearColor(c[0], c[1], c[2], 900);
		g.clear(g.COLOR_BUFFER_BIT);
	}
	/** suma las lucecitas a la imagen. vistas: varias cámaras del mismo cuadro, para que lo rápido deje estela */
	pinta(vistas: Vista[], e: Pinta | ((i: number) => Pinta)) {
		const g = this.L.g;
		const {p, u} = this.P;
		g.useProgram(p);
		g.bindFramebuffer(g.FRAMEBUFFER, this.L.H.b.f);
		g.viewport(0, 0, this.L.w, this.L.h);
		g.enable(g.BLEND);
		g.blendFuncSeparate(g.ONE, g.ONE, g.ZERO, g.ONE);
		g.bindVertexArray(this.vao);
		vistas.forEach((v, i) => {
			const q = typeof e === 'function' ? e(i) : e;
			const A = this.formas.get(q.a)!;
			const B = this.formas.get(q.b ?? q.a)!;
			const at = (k: number, b: WebGLBuffer, n: number, tipo: number, norma: boolean) => {
				g.bindBuffer(g.ARRAY_BUFFER, b);
				g.enableVertexAttribArray(k);
				g.vertexAttribPointer(k, n, tipo, norma, 0, 0);
			};
			at(0, A.p, 3, g.FLOAT, false);
			at(1, A.c, 4, g.UNSIGNED_BYTE, true);
			at(2, B.p, 3, g.FLOAT, false);
			at(3, B.c, 4, g.UNSIGNED_BYTE, true);
			at(4, this.s, 4, g.UNSIGNED_BYTE, true);
			g.uniformMatrix4fv(u.uPV, false, v.pv);
			g.uniformMatrix4fv(u.uMA, false, q.mA ?? IDEM);
			g.uniformMatrix4fv(u.uMB, false, q.mB ?? q.mA ?? IDEM);
			g.uniform3fv(u.uCam, v.de);
			g.uniform3fv(u.uF, v.f);
			g.uniform3fv(u.uTinA, q.tinteA ?? [1, 1, 1]);
			g.uniform3fv(u.uTinB, q.tinteB ?? q.tinteA ?? [1, 1, 1]);
			g.uniform4f(u.uMez, q.mezcla ?? 0, q.dispar ?? 0.6, q.vuelo ?? 0, q.remolino ?? 0.4);
			g.uniform4f(u.uTam, q.tam, q.brillo / vistas.length, q.pierde ?? 0, q.cerca ?? 0.05);
			g.uniform4f(u.uFoco, q.foco?.d ?? 10, q.foco?.f ?? 0, q.foco?.tope ?? 50, this.L.h / (2 * v.ty));
			g.uniform4fv(u.uGira, q.gira ?? [0, 0, 0, 0]);
			g.uniform4fv(u.uOla, q.explota ?? [0, 0, 0, 0]);
			g.uniform4fv(u.uPrende, q.prende ?? [0, 0, 0, 0]);
			g.uniform3fv(u.uTinP, q.tinteP ?? [1, 0.4, 0.1]);
			g.uniform3f(u.uRuido, q.tiembla ?? 0, q.riega ?? 0, 0);
			g.uniform1f(u.uT, q.t);
			const n = Math.min(this.tope, q.n ?? this.tope, Math.max(A.n, B.n));
			g.drawArrays(g.POINTS, 0, n);
		});
		g.disable(g.BLEND);
		g.bindVertexArray(null);
	}
}

// ------------------------------------------------ de dónde salen las formas
export const azar = (sem: number) => () => {
	sem = (sem + 0x6d2b79f5) | 0;
	let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const campana = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2831853 * r());
/** un dibujo hecho con canvas pasa a lucecitas: cae una donde hay color. alto: cuánto mide en metros; fondo: grosor */
export const deDibujo = (w: number, h: number, dibuja: (k: CanvasRenderingContext2D) => void, n: number, alto: number, fondo = 0.1, sem = 1): Forma => {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const k = c.getContext('2d', {willReadFrequently: true})!;
	dibuja(k);
	const d = k.getImageData(0, 0, w, h).data;
	const hay: number[] = [];
	for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 40) hay.push(i);
	const r = azar(sem);
	const p = new Float32Array(n * 3);
	const col = new Uint8Array(n * 4);
	const e = alto / h;
	for (let i = 0; i < n; i++) {
		let j = hay[(r() * hay.length) | 0];
		for (let q = 0; q < 3 && r() > d[j * 4 + 3] / 255; q++) j = hay[(r() * hay.length) | 0];
		p[i * 3] = ((j % w) + r() - w / 2) * e;
		p[i * 3 + 1] = (r() - 0.5) * fondo;
		p[i * 3 + 2] = (h / 2 - Math.floor(j / w) - r()) * e;
		col[i * 4] = d[j * 4];
		col[i * 4 + 1] = d[j * 4 + 1];
		col[i * 4 + 2] = d[j * 4 + 2];
		col[i * 4 + 3] = 110 + r() * 145;
	}
	return {n, p, c: col};
};
/** el puente de lucecitas que sale de Blender: x, y, z y color con su luz */
export const deArchivo = (b: ArrayBuffer): Forma => {
	const n = b.byteLength / 16;
	const f = new Float32Array(b);
	const u = new Uint8Array(b);
	const p = new Float32Array(n * 3);
	const c = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		p[i * 3] = f[i * 4];
		p[i * 3 + 1] = f[i * 4 + 1];
		p[i * 3 + 2] = f[i * 4 + 2];
		for (let k = 0; k < 4; k++) c[i * 4 + k] = u[i * 16 + 12 + k];
	}
	return {n, p, c};
};
/** el mapa de las ideas: nudos de luz unidos por hilos, como una telaraña en el espacio. El nudo 0 queda en el centro y es naranja */
export const telarana = (n: number, sem = 5): Forma & {nudos: V3[]} => {
	const r = azar(sem);
	const K = 760;
	const nudos: V3[] = [[0, 0, 0]];
	while (nudos.length < K) {
		const a = r() * 6.2831853;
		const z = campana(r) * 9;
		const d = 3 + Math.pow(r(), 0.62) * 40;
		const q: V3 = [Math.cos(a) * d + campana(r) * 2, Math.sin(a) * d + campana(r) * 2, z * (1.15 - d / 60)];
		if (nudos.some((m) => Math.hypot(m[0] - q[0], m[1] - q[1], m[2] - q[2]) < 1.15)) continue;
		nudos.push(q);
	}
	const hilos: [number, number, number][] = [];
	nudos.forEach((a, i) => {
		const d = nudos.map((b, j) => ({j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])})).filter((x) => x.j !== i).sort((x, y) => x.d - y.d);
		for (const x of d.slice(0, 3)) if (i < x.j || r() < 0.3) hilos.push([i, x.j, x.d]);
	});
	const peso = hilos.map((h) => h[2]);
	const total = peso.reduce((a, b) => a + b, 0);
	const acum: number[] = [];
	peso.reduce((a, b, i) => (acum[i] = a + b), 0);
	const tono: RGB[] = [[150, 190, 255], [110, 160, 255], [205, 225, 255], [120, 235, 240], [190, 150, 255], [255, 214, 170], [255, 150, 200]];
	const tn = nudos.map(() => tono[Math.floor(Math.pow(r(), 1.5) * tono.length)]);
	const gr = nudos.map(() => 0.10 + Math.pow(r(), 3) * 0.55);
	tn[0] = [255, 120, 40];
	gr[0] = 0.32;
	const p = new Float32Array(n * 3);
	const c = new Uint8Array(n * 4);
	for (let i = 0; i < n; i++) {
		let q: V3;
		let t: RGB;
		let br: number;
		const u = r();
		if (u < 0.36) {
			const j = u < 0.004 ? 0 : Math.floor(r() * K);
			const e = gr[j] * Math.pow(r(), 0.8) * 1.3;
			const [a, b, d] = [campana(r), campana(r), campana(r)];
			const l = Math.hypot(a, b, d) + 1e-6;
			q = [nudos[j][0] + (a / l) * e, nudos[j][1] + (b / l) * e, nudos[j][2] + (d / l) * e];
			t = tn[j];
			br = 1 - (e / (gr[j] * 1.3)) * 0.55;
		} else if (u < 0.88) {
			const m = r() * total;
			let lo = 0;
			let hi = acum.length - 1;
			while (lo < hi) {
				const x = (lo + hi) >> 1;
				if (acum[x] < m) lo = x + 1;
				else hi = x;
			}
			const [a, b, d] = hilos[lo];
			const k = r();
			const an = 0.05 + 0.10 * Math.sin(k * Math.PI) * Math.min(1.6, d * 0.4);
			const on = Math.sin(k * 9 + lo) * 0.10 * d * 0.4 * Math.sin(k * Math.PI);
			q = [0, 1, 2].map((e) => nudos[a][e] + (nudos[b][e] - nudos[a][e]) * k + campana(r) * an + on * (e === 2 ? 1 : 0.6)) as V3;
			t = [0, 1, 2].map((e) => tn[a][e] * (1 - k) + tn[b][e] * k) as RGB;
			br = 0.34 + 0.3 * r();
		} else {
			const a = r() * 6.2831853;
			const d = Math.pow(r(), 0.55) * 60;
			q = [Math.cos(a) * d, Math.sin(a) * d, campana(r) * 14];
			t = [170, 195, 255];
			br = 0.22 + 0.55 * Math.pow(r(), 4);
		}
		p.set(q, i * 3);
		c[i * 4] = t[0];
		c[i * 4 + 1] = t[1];
		c[i * 4 + 2] = t[2];
		c[i * 4 + 3] = br * 255;
	}
	return {n, p, c, nudos};
};
