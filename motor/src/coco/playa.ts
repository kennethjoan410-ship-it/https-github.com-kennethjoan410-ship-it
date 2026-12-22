import * as THREE from 'three';
import {azar, clamp, lerp} from '../util';
import {bas, bola, col, grupo, lam, malla, mezcla, pintar, ruido, suavePaso, suelta, TAU, triangulos, unir, type V3} from './base';

/* La isla, el mar que se mueve, el cielo que cambia de hora, nubes, islas lejanas y gaviotas. */

const radioIsla = (a: number) => 7.4 + 0.8 * Math.sin(a * 2 + 0.6) + 0.45 * Math.sin(a * 3 - 1) + 0.28 * Math.sin(a * 5 + 2);

export function alturaIsla(x: number, z: number) {
	const r = Math.hypot(x, z);
	const k = r / radioIsla(Math.atan2(z, x));
	const base = k < 1 ? 0.92 * (1 - Math.pow(k, 2.4)) : -1.5 * (k - 1) - 0.9 * (k - 1) * (k - 1);
	const dunas = 0.16 * (ruido(x * 0.55 + 7, z * 0.55) - 0.5) * suavePaso(1.15, 0.5, k);
	return Math.max(-3, base + dunas);
}

export function alturaMar(x: number, z: number, t: number, amp: number) {
	return amp * (0.5 * Math.sin(0.85 * x + 1.5 * t) + 0.38 * Math.sin(1.2 * z - 1.25 * t + 0.5 * x) + 0.24 * Math.sin(2.1 * x - 1.7 * z + 2.1 * t) + 0.1 * Math.sin(3.7 * x + 2.9 * z - 2.6 * t));
}

export type Ambiente = {
	cenit: THREE.Color;
	medio: THREE.Color;
	horizonte: THREE.Color;
	sol: THREE.Color;
	fuerzaSol: number;
	fuerzaCielo: number;
	luzCielo: THREE.Color;
	luzSuelo: THREE.Color;
	nubes: THREE.Color;
	estrellas: number;
	dirSol: THREE.Vector3;
	discoSol: number;
	niebla: [number, number];
	arcoiris: number;
	arcoDir?: V3;
};

const AMB = {
	dia: {cenit: '#1E8FE0', medio: '#58BDF2', horizonte: '#CDEFFB', sol: '#FFF3D6', fuerzaSol: 2.9, fuerzaCielo: 1.55, luzCielo: '#DDF2FF', luzSuelo: '#E8C98A', nubes: '#FFFFFF', estrellas: 0, discoSol: 1, niebla: [38, 330], arcoiris: 0},
	tarde: {cenit: '#4B4FB0', medio: '#F08A5D', horizonte: '#FFD08A', sol: '#FFB067', fuerzaSol: 2.7, fuerzaCielo: 1.25, luzCielo: '#F4C6D0', luzSuelo: '#D99A5C', nubes: '#FFC7A8', estrellas: 0.12, discoSol: 1.3, niebla: [38, 330], arcoiris: 0},
	noche: {cenit: '#0A1440', medio: '#1C2F73', horizonte: '#4A67AE', sol: '#BFD4FF', fuerzaSol: 1.25, fuerzaCielo: 1.05, luzCielo: '#8FA6E8', luzSuelo: '#3A4A7A', nubes: '#6E80B8', estrellas: 1, discoSol: 0.7, niebla: [38, 330], arcoiris: 0},
	lluvia: {cenit: '#55708A', medio: '#7D97AB', horizonte: '#B3C6CF', sol: '#DDE8F0', fuerzaSol: 1.35, fuerzaCielo: 1.75, luzCielo: '#D2E0EA', luzSuelo: '#A9A08C', nubes: '#74879A', estrellas: 0, discoSol: 0, niebla: [16, 130], arcoiris: 0},
	manana: {cenit: '#3B9BE8', medio: '#8AD2F2', horizonte: '#FFF0CF', sol: '#FFE9B8', fuerzaSol: 3.1, fuerzaCielo: 1.6, luzCielo: '#E4F4FF', luzSuelo: '#EBCF95', nubes: '#FFF6EA', estrellas: 0, discoSol: 1.2, niebla: [38, 330], arcoiris: 1},
} as const;
export type Hora = keyof typeof AMB;

export function mezclarHoras(a: Hora, b: Hora, k: number, dir: V3): Ambiente {
	const A = AMB[a];
	const B = AMB[b];
	const c = (n: 'cenit' | 'medio' | 'horizonte' | 'sol' | 'luzCielo' | 'luzSuelo' | 'nubes') => mezcla(A[n], B[n], k);
	const f = (n: 'fuerzaSol' | 'fuerzaCielo' | 'estrellas' | 'discoSol' | 'arcoiris') => lerp(A[n], B[n], k);
	return {
		cenit: c('cenit'),
		medio: c('medio'),
		horizonte: c('horizonte'),
		sol: c('sol'),
		luzCielo: c('luzCielo'),
		luzSuelo: c('luzSuelo'),
		nubes: c('nubes'),
		fuerzaSol: f('fuerzaSol'),
		fuerzaCielo: f('fuerzaCielo'),
		estrellas: f('estrellas'),
		discoSol: f('discoSol'),
		arcoiris: f('arcoiris'),
		niebla: [lerp(A.niebla[0], B.niebla[0], k), lerp(A.niebla[1], B.niebla[1], k)],
		dirSol: new THREE.Vector3(...dir).normalize(),
	};
}

function crearCielo() {
	const m = new THREE.ShaderMaterial({
		side: THREE.BackSide,
		depthWrite: false,
		fog: false,
		uniforms: {
			uCenit: {value: col('#000')},
			uMedio: {value: col('#000')},
			uHor: {value: col('#000')},
			uSol: {value: new THREE.Vector3(0, 1, 0)},
			uColSol: {value: col('#fff')},
			uDisco: {value: 1},
			uEst: {value: 0},
			uArco: {value: 0},
			uT: {value: 0},
			uArcoDir: {value: new THREE.Vector3(-0.12, -0.16, -1)},
		},
		vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
		fragmentShader: `
			varying vec3 vD; uniform vec3 uCenit,uMedio,uHor,uSol,uColSol; uniform float uDisco,uEst,uArco,uT; uniform vec3 uArcoDir;
			float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
			vec3 iris(float k){ return clamp(abs(mod(k*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); }
			void main(){
				vec3 d = normalize(vD);
				float y = max(d.y, 0.0);
				vec3 c = mix(uHor, uMedio, smoothstep(0.0, 0.24, y));
				c = mix(c, uCenit, smoothstep(0.18, 0.85, y));
				float a = dot(d, normalize(uSol));
				c += uColSol * uDisco * (0.30*pow(max(a,0.0), 24.0) + 0.16*pow(max(a,0.0), 6.0));
				c = mix(c, vec3(1.0,0.98,0.90), uDisco > 0.01 ? smoothstep(0.9962, 0.9972, a) * min(1.0, uDisco) : 0.0);
				if (uEst > 0.01) {
					vec2 g = vec2(atan(d.x, d.z)*28.0, d.y*46.0); vec2 id = floor(g); vec2 f = fract(g)-0.5;
					float r = h(id); vec2 o = vec2(h(id+3.1), h(id+7.7))-0.5;
					float s = smoothstep(0.13*r, 0.0, length(f-o*0.6)) * step(0.72, r);
					c += vec3(1.0,0.96,0.85) * s * uEst * (0.65+0.35*sin(uT*5.0+r*60.0)) * smoothstep(0.02,0.2,d.y) * 1.3;
				}
				if (uArco > 0.01) {
					vec3 e = normalize(uArcoDir); float ang = acos(clamp(dot(d,e),-1.0,1.0));
					float k = (ang-0.52)/0.085;
					float w = smoothstep(0.0,0.05,k)*smoothstep(1.0,0.95,k)*smoothstep(0.0,0.08,d.y);
					c = mix(c, c*0.25+iris(clamp(1.0-k,0.0,1.0)*0.8)*0.95, w*uArco*0.6);
				}
				gl_FragColor = vec4(c, 1.0);
				#include <colorspace_fragment>
			}`,
	});
	const s = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), m);
	s.frustumCulled = false;
	s.renderOrder = -10;
	return {s, m};
}

function crearNubes() {
	const rnd = azar(77);
	const m = lam('#ffffff', {fog: false});
	const g = grupo();
	const datos: {x: number; y: number; z: number; v: number; o: THREE.Mesh}[] = [];
	for (let i = 0; i < 15; i++) {
		const partes: THREE.BufferGeometry[] = [];
		const n = 4 + Math.floor(rnd() * 3);
		for (let k = 0; k < n; k++) {
			const b = bola(1.7 + rnd() * 1.6, 1, 0.12, i * 7 + k);
			b.scale(1.25, 0.72, 1);
			b.translate((k - n / 2) * 2.1, rnd() * 1.1 + (k > 0 && k < n - 1 ? 0.9 : 0), rnd() * 1.6);
			partes.push(b);
		}
		const o = malla(unir(partes), m, false);
		const a = (i / 15) * TAU + rnd() * 0.3;
		const r = 85 + rnd() * 55;
		datos.push({x: Math.sin(a) * r, y: 17 + rnd() * 34, z: Math.cos(a) * r, v: 0.8 + rnd(), o});
		o.scale.setScalar(1.2 + rnd() * 1.3);
		g.add(o);
	}
	return {g, m, datos};
}

function crearIslas() {
	const partes: THREE.BufferGeometry[] = [];
	const rnd = azar(12);
	const poner = (a: number, r: number, alto: number, ancho: number, volcan: boolean) => {
		const g = new THREE.CylinderGeometry(volcan ? ancho * 0.16 : ancho * 0.05, ancho, alto, 9, 5);
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const y = p.getY(i) / alto + 0.5;
			const k = 1 + 0.28 * (ruido(p.getX(i) * 0.3 + a * 9, p.getZ(i) * 0.3 + y * 4) - 0.5);
			const curva = Math.pow(1 - y, 0.55) * 0.35 + 0.65;
			p.setX(i, p.getX(i) * k * curva);
			p.setZ(i, p.getZ(i) * k * curva);
		}
		const n = suelta(g);
		pintar(n, (_x, y) => (y / alto + 0.5 > 0.8 && volcan ? mezcla('#6B5A52', '#8A7064', rnd()) : y / alto + 0.5 < 0.1 ? col('#EBD5A0') : mezcla('#2F8A5B', '#58B06A', rnd())), true);
		n.translate(Math.sin(a) * r, alto / 2 - 0.6, Math.cos(a) * r);
		partes.push(n);
	};
	// van atrás (z negativo es el fondo cuando la cámara mira a la palmera)
	poner(Math.PI + 0.34, 150, 34, 40, true);
	poner(Math.PI - 0.42, 185, 24, 46, true);
	poner(Math.PI + 0.02, 230, 15, 44, false);
	poner(Math.PI - 1.15, 170, 26, 42, true);
	poner(Math.PI + 1.2, 190, 20, 44, false);
	poner(0.5, 200, 28, 46, true);
	poner(-0.6, 180, 18, 40, false);
	return malla(unir(partes), lam('#ffffff', {vertexColors: true}), false);
}

function crearArena() {
	const n = 84;
	const L = 26;
	const g = new THREE.PlaneGeometry(L, L, n, n);
	g.rotateX(-Math.PI / 2);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setY(i, alturaIsla(p.getX(i), p.getZ(i)));
	const g2 = g.toNonIndexed();
	const clara = col('#F9E3AE');
	const media = col('#F0CF8E');
	const mojada = col('#C79C62');
	const fondo = col('#5FC7B4');
	const verde = col('#7DB548');
	pintar(
		g2,
		(x, y, z, i) => {
			const r = ruido(x * 2.1, z * 2.1 + 9);
			const c = media.clone().lerp(clara, clamp(y * 1.25 + (r - 0.5) * 0.7));
			c.lerp(mojada, suavePaso(0.2, 0.02, y));
			c.lerp(fondo, suavePaso(-0.02, -0.7, y));
			const pasto = suavePaso(2.1, 0.7, Math.hypot(x + 0.2, z + 0.5) + (r - 0.5) * 1.6);
			c.lerp(verde, pasto * 0.95);
			return c.multiplyScalar(0.965 + 0.07 * ((i * 7919) % 13) / 13);
		},
		true,
	);
	const m = malla(g2, lam('#ffffff', {vertexColors: true}));
	m.castShadow = false;
	return m;
}

function crearAdornos() {
	const g = grupo();
	const piedra = (x: number, z: number, r: number, s: number) => {
		const b = bola(r, 1, 0.2, s);
		b.scale(1.2, 0.72, 1);
		const n = suelta(b);
		pintar(n, (_a, y) => mezcla('#7C7A86', '#B9B4B0', clamp(y / r + 0.45)), true);
		const o = malla(n, lam('#ffffff', {vertexColors: true}));
		o.position.set(x, alturaIsla(x, z) + r * 0.22, z);
		o.rotation.y = s;
		g.add(o);
	};
	piedra(-2.5, 0.7, 0.42, 3);
	piedra(-3.1, 1.15, 0.26, 5);
	piedra(3.3, -0.4, 0.5, 8);
	piedra(2.8, 0.25, 0.22, 11);
	piedra(-4.6, -2.2, 0.6, 13);
	piedra(4.9, 2.6, 0.36, 17);
	piedra(-1.4, -3.4, 0.4, 19);
	// estrellas de mar
	const est = (x: number, z: number, r: number, c: string, giro: number) => {
		const s = new THREE.Shape();
		for (let i = 0; i < 10; i++) {
			const a = (i / 10) * TAU;
			const q = i % 2 ? r * 0.42 : r;
			if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
			else s.moveTo(q, 0);
		}
		const e = new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 1});
		const o = malla(e, lam(c));
		o.rotation.set(-Math.PI / 2 + 0.08, 0, giro);
		o.position.set(x, alturaIsla(x, z) + 0.02, z);
		g.add(o);
	};
	est(-1.45, 3.05, 0.17, '#FF7B54', 0.4);
	est(1.75, 1.75, 0.13, '#F2557E', 1.1);
	est(2.2, 3.6, 0.15, '#FFA63D', 2);
	// matas de hojas
	const hojas: V3[][] = [];
	const colores: THREE.Color[] = [];
	const rnd = azar(5);
	const mata = (x: number, z: number, n: number, alto: number) => {
		for (let i = 0; i < n; i++) {
			const a = (i / n) * TAU + rnd() * 0.5;
			const l = alto * (0.7 + rnd() * 0.5);
			const y0 = alturaIsla(x, z) - 0.03;
			const p = (k: number, lado: number): V3 => {
				const d = l * k * 0.75;
				const an = 0.11 * alto * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1));
				return [x + Math.sin(a) * d + Math.cos(a) * an * lado, y0 + l * (k * 1.15 - k * k * 0.75), z + Math.cos(a) * d - Math.sin(a) * an * lado];
			};
			for (let k = 0; k < 4; k++) {
				const k0 = k / 4;
				const k1 = (k + 1) / 4;
				const c = mezcla('#2E8B3D', '#8CCB4E', k1 * 0.8 + rnd() * 0.2);
				hojas.push([p(k0, 1), p(k0, 0), p(k1, 0)], [p(k0, 1), p(k1, 0), p(k1, 1)], [p(k0, 0), p(k0, -1), p(k1, -1)], [p(k0, 0), p(k1, -1), p(k1, 0)]);
				colores.push(c, c, c.clone().multiplyScalar(0.86), c.clone().multiplyScalar(0.86));
			}
		}
	};
	mata(-1.3, -0.9, 9, 0.75);
	mata(1.25, -1.1, 8, 0.6);
	mata(-3.6, 0.2, 8, 0.65);
	mata(3.9, -1.3, 9, 0.8);
	mata(0.6, -2.5, 8, 0.7);
	mata(-5.2, 1.9, 7, 0.5);
	g.add(malla(triangulos(hojas, colores), lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide})));
	return g;
}

/** la espuma que va y viene en la orilla */
function crearEspuma() {
	const N = 140;
	const m = bas('#FFFFFF', {transparent: true, opacity: 0.85, depthWrite: false});
	const orilla: number[] = [];
	for (let i = 0; i <= N; i++) {
		const a = (i / N) * TAU;
		let r0 = 3;
		let r1 = 12;
		for (let k = 0; k < 24; k++) {
			const r = (r0 + r1) / 2;
			if (alturaIsla(Math.cos(a) * r, Math.sin(a) * r) > 0) r0 = r;
			else r1 = r;
		}
		orilla.push(r0);
	}
	const cintas = [0, 1].map(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 2 * 3), 3));
		const ix: number[] = [];
		for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
		g.setIndex(ix);
		const o = new THREE.Mesh(g, m.clone());
		o.frustumCulled = false;
		o.renderOrder = 2;
		return o;
	});
	const mover = (t: number, extra: number) => {
		cintas.forEach((c, j) => {
			const p = c.geometry.attributes.position as THREE.BufferAttribute;
			const fase = (t * 0.42 + j * 0.5) % 1;
			const avance = lerp(1.5, -0.45, 1 - Math.pow(1 - fase, 1.8)) - extra;
			for (let i = 0; i <= N; i++) {
				const a = (i / N) * TAU;
				const w = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(a * 23 + j * 2 + t * 0.7)) + 0.12 * Math.sin(a * 9 - t);
				const r = orilla[i] + avance + 0.18 * Math.sin(a * 7 + j) + 0.1 * Math.sin(a * 17 + t * 0.8);
				const x0 = Math.cos(a) * r;
				const z0 = Math.sin(a) * r;
				const r2 = r + 0.16 + Math.max(0.03, w);
				p.setXYZ(i * 2, x0, Math.max(0.045, alturaIsla(x0, z0) + 0.03), z0);
				const x1 = Math.cos(a) * r2;
				const z1 = Math.sin(a) * r2;
				p.setXYZ(i * 2 + 1, x1, Math.max(0.045, alturaIsla(x1, z1) + 0.03), z1);
			}
			p.needsUpdate = true;
			(c.material as THREE.MeshBasicMaterial).opacity = 0.9 * suavePaso(0, 0.25, fase) * suavePaso(1, 0.72, fase);
		});
	};
	return {g: grupo(...cintas), m, mover, cintas};
}

function crearMar() {
	const N = 118;
	const pos = new Float32Array((N + 1) * (N + 1) * 3);
	const colr = new Float32Array((N + 1) * (N + 1) * 3);
	const ix: number[] = [];
	for (let i = 0; i < N; i++)
		for (let j = 0; j < N; j++) {
			const a = i * (N + 1) + j;
			if ((i + j) % 2) ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2);
			else ix.push(a, a + N + 2, a + 1, a, a + N + 1, a + N + 2);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
	g.setIndex(ix);
	const m = lam('#ffffff', {vertexColors: true});
	const o = new THREE.Mesh(g, m);
	o.frustumCulled = false;
	o.receiveShadow = true;
	const eje: number[] = [];
	for (let i = 0; i <= N; i++) {
		const u = (i / N) * 2 - 1;
		eje.push(Math.sign(u) * Math.pow(Math.abs(u), 2.05) * 330);
	}
	const claro = col('#5FE3D2');
	const turq = col('#1FBFCB');
	const hondo = col('#0E86B8');
	const cresta = col('#C9FFF5');
	const c = new THREE.Color();
	const mover = (t: number, cx: number, cz: number, amp: number, conIsla: boolean, tinte: THREE.Color) => {
		let k = 0;
		for (let i = 0; i <= N; i++)
			for (let j = 0; j <= N; j++) {
				const x = cx + eje[j];
				const z = cz + eje[i];
				const d = Math.hypot(eje[j], eje[i]);
				const hondura = conIsla ? clamp(-alturaIsla(x, z) / 2.6) : 0.55 + 0.45 * suavePaso(6, 70, d);
				const a = amp * (1 - suavePaso(60, 200, d)) * (conIsla ? 0.25 + 0.75 * hondura : 1);
				const y = alturaMar(x, z, t, a);
				pos[k] = x;
				pos[k + 1] = y;
				pos[k + 2] = z;
				c.copy(claro).lerp(turq, clamp(hondura * 2)).lerp(hondo, clamp(hondura * 2 - 1));
				c.lerp(cresta, clamp((y / Math.max(0.02, amp) - 0.45) * 0.75) * 0.6);
				c.multiply(tinte);
				colr[k] = c.r;
				colr[k + 1] = c.g;
				colr[k + 2] = c.b;
				k += 3;
			}
		g.attributes.position.needsUpdate = true;
		g.attributes.color.needsUpdate = true;
	};
	return {o, mover};
}

function crearGaviotas() {
	const g = grupo();
	const m = bas('#FFFFFF', {side: THREE.DoubleSide});
	const alas: {i: THREE.Mesh; d: THREE.Mesh; o: THREE.Group}[] = [];
	const ala = (s: number) =>
		triangulos([
			[
				[0, 0, -0.16],
				[0, 0, 0.18],
				[s * 0.62, 0.1, 0],
			],
			[
				[s * 0.62, 0.1, 0],
				[s * 0.5, 0.08, -0.1],
				[s * 1.15, 0, -0.14],
			],
		]);
	for (let k = 0; k < 4; k++) {
		const i = new THREE.Mesh(ala(-1), m);
		const d = new THREE.Mesh(ala(1), m);
		const b = new THREE.Mesh(bola(0.12, 0, 0, 1).scale(0.8, 0.7, 2.6), m);
		const o = grupo(i, d, b);
		alas.push({i, d, o});
		g.add(o);
	}
	const mover = (t: number, cx: number, cy: number, cz: number) =>
		alas.forEach((a, k) => {
			const v = t * 0.33 + k * 1.7;
			a.o.position.set(cx + Math.sin(v) * (7 + k * 2.5), cy + k * 0.9 + 0.4 * Math.sin(t * 1.1 + k), cz - 11 - k * 3 + Math.cos(v) * 4);
			a.o.rotation.y = v + Math.PI / 2 + Math.PI;
			const f = 0.5 * Math.sin(t * 9 + k * 2);
			a.d.rotation.z = f;
			a.i.rotation.z = -f;
		});
	return {g, mover, m};
}

export function crearLugar() {
	const cielo = crearCielo();
	const nubes = crearNubes();
	const islas = crearIslas();
	const arena = crearArena();
	const adornos = crearAdornos();
	const espuma = crearEspuma();
	const mar = crearMar();
	const gaviotas = crearGaviotas();
	const hemi = new THREE.HemisphereLight('#fff', '#ccc', 1.5);
	const sol = new THREE.DirectionalLight('#fff', 3);
	sol.castShadow = true;
	sol.shadow.mapSize.set(1536, 1536);
	sol.shadow.bias = -0.0006;
	sol.shadow.normalBias = 0.02;
	const niebla = new THREE.Fog('#fff', 40, 300);
	const isla = grupo(arena, adornos, espuma.g);
	const raiz = grupo(cielo.s, nubes.g, islas, isla, mar.o, gaviotas.g, hemi, sol, sol.target);
	const tinte = new THREE.Color();
	return {
		raiz,
		isla,
		islas,
		adornos,
		niebla,
		sol,
		gaviotas: gaviotas.g,
		actualizar(t: number, o: {amb: Ambiente; centro: V3; conIsla: boolean; olas: number; sombraRadio: number; ola?: number; deriva?: number}) {
			const {amb, centro} = o;
			const u = cielo.m.uniforms;
			u.uCenit.value.copy(amb.cenit);
			u.uMedio.value.copy(amb.medio);
			u.uHor.value.copy(amb.horizonte);
			u.uSol.value.copy(amb.dirSol);
			u.uColSol.value.copy(amb.sol);
			u.uDisco.value = amb.discoSol;
			u.uEst.value = amb.estrellas;
			u.uArco.value = amb.arcoiris;
			u.uT.value = t;
			if (amb.arcoDir) u.uArcoDir.value.set(...amb.arcoDir);
			cielo.s.position.set(centro[0], 0, centro[2]);
			hemi.color.copy(amb.luzCielo);
			hemi.groundColor.copy(amb.luzSuelo);
			hemi.intensity = amb.fuerzaCielo;
			sol.color.copy(amb.sol);
			sol.intensity = amb.fuerzaSol;
			sol.position.set(centro[0], centro[1], centro[2]).addScaledVector(amb.dirSol, 30);
			sol.target.position.set(...centro);
			const s = sol.shadow.camera;
			s.left = s.bottom = -o.sombraRadio;
			s.right = s.top = o.sombraRadio;
			s.near = 5;
			s.far = 60;
			s.updateProjectionMatrix();
			niebla.color.copy(amb.horizonte);
			niebla.near = amb.niebla[0];
			niebla.far = amb.niebla[1];
			nubes.m.color.copy(amb.nubes);
			nubes.datos.forEach((n) => n.o.position.set(centro[0] + ((n.x + (t + (o.deriva ?? 0)) * n.v * 0.9 + 1150) % 300) - 150, n.y, centro[2] + n.z));
			islas.position.set(centro[0], 0, centro[2]);
			isla.visible = o.conIsla;
			if (o.conIsla) espuma.mover(t, o.ola ?? 0);
			tinte.copy(amb.horizonte).lerp(new THREE.Color('#ffffff'), 0.55);
			mar.mover(t, centro[0], centro[2], o.olas, o.conIsla, tinte);
			gaviotas.mover(t, centro[0], centro[1] + 5.5, centro[2]);
		},
	};
}
