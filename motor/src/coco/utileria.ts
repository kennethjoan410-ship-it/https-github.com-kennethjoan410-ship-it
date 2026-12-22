import * as THREE from 'three';
import {clamp, lerp} from '../util';
import {bas, bola, col, estrella, grupo, lam, malla, mezcla, pintar, suelta, TAU, triangulos, unir, type V3} from './base';

/* Cosas de la escena: gaviota, peces, aleta, cangrejo, salvavidas, coco con pajilla y coco partido. */

const TINTA = '#2A1A12';

export function crearGaviota() {
	const blanco = lam('#FFFFFF', {emissive: '#555555'});
	const gris = lam('#9FB2C4', {emissive: '#333C44', side: THREE.DoubleSide});
	const negro = bas(TINTA);
	const naranja = lam('#FF9A2E', {emissive: '#663300'});
	const cuerpo = malla(bola(0.17, 2, 0.02, 1).scale(0.85, 0.82, 1.35), blanco);
	const borde = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14).scale(0.98, 0.95, 1.46), bas(TINTA, {side: THREE.BackSide}));
	const cabeza = malla(bola(0.105, 2, 0.01, 2), blanco);
	cabeza.position.set(0, 0.17, 0.15);
	const bordeC = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 12), bas(TINTA, {side: THREE.BackSide}));
	bordeC.position.copy(cabeza.position);
	const pico = malla(new THREE.ConeGeometry(0.036, 0.13, 6).rotateX(Math.PI / 2), naranja);
	pico.position.set(0, 0.15, 0.29);
	const ojos = [-1, 1].map((l) => {
		const o = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), negro);
		o.position.set(0.058 * l, 0.195, 0.232);
		return o;
	});
	const cola = malla(triangulos([[[-0.05, 0.02, -0.18], [0.05, 0.02, -0.18], [-0.1, 0.05, -0.4]], [[0.05, 0.02, -0.18], [0.1, 0.05, -0.4], [-0.1, 0.05, -0.4]]]), gris);
	const patas = [-1, 1].map((l) => {
		const o = malla(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 5), naranja);
		o.position.set(0.05 * l, -0.18, 0.02);
		return o;
	});
	const ala = (s: number) => {
		const g = triangulos([
			[[0, 0, 0.13], [0, 0, -0.16], [0.3 * s, 0.03, 0.06]],
			[[0, 0, -0.16], [0.28 * s, 0.03, -0.18], [0.3 * s, 0.03, 0.06]],
			[[0.3 * s, 0.03, 0.06], [0.28 * s, 0.03, -0.18], [0.62 * s, 0, -0.16]],
		]);
		const o = grupo(malla(g, gris));
		o.position.set(0.1 * s, 0.05, 0);
		return o;
	};
	const ai = ala(-1);
	const ad = ala(1);
	const raiz = grupo(cuerpo, borde, cabeza, bordeC, pico, ...ojos, cola, ...patas, ai, ad);
	return {
		raiz,
		/** vuela: 1 aletea, 0 alas dobladas */
		actualizar(t: number, vuela: number) {
			const f = Math.sin(t * 17) * 0.8 * vuela;
			ad.rotation.set(0, lerp(1.25, 0, vuela), lerp(-0.35, 0.15 + f, vuela));
			ai.rotation.set(0, -lerp(1.25, 0, vuela), -lerp(-0.35, 0.15 + f, vuela));
			cabeza.rotation.y = 0.5 * Math.sin(t * 1.9) * (1 - vuela);
		},
	};
}

export function crearPez(color: string, panza: string) {
	const cuerpo = malla(pintar(suelta(bola(0.16, 2, 0.02, 4).scale(1.5, 0.9, 0.55)), (_x, y) => (y < -0.03 ? col(panza) : col(color)), true), lam('#ffffff', {vertexColors: true, emissive: '#222222'}));
	const cola = malla(triangulos([[[-0.2, 0, 0], [-0.4, 0.15, 0], [-0.34, 0, 0]], [[-0.2, 0, 0], [-0.34, 0, 0], [-0.4, -0.15, 0]]]), lam(color, {side: THREE.DoubleSide, emissive: '#222222'}));
	const aleta = malla(triangulos([[[-0.08, 0.12, 0], [0.08, 0.13, 0], [-0.07, 0.24, 0]]]), lam(color, {side: THREE.DoubleSide, emissive: '#222222'}));
	const ojos = [-1, 1].map((l) => {
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bas('#fff'));
		b.position.set(0.14, 0.035, 0.062 * l);
		const n = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), bas(TINTA));
		n.position.set(0.153, 0.035, 0.082 * l);
		return grupo(b, n);
	});
	const g = grupo(cuerpo, cola, aleta, ...ojos);
	return {
		raiz: g,
		mover(t: number) {
			cola.rotation.y = 0.5 * Math.sin(t * 22);
		},
	};
}

export function crearAleta() {
	const s = new THREE.Shape();
	s.moveTo(-0.34, 0);
	s.quadraticCurveTo(-0.12, 0.42, 0.24, 0.62);
	s.quadraticCurveTo(0.1, 0.3, 0.26, 0);
	s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 6});
	g.translate(0, -0.08, -0.03);
	return grupo(malla(g, lam('#6E8296')));
}

export function crearCangrejo() {
	const rojo = lam('#F4513B');
	const osc = lam('#C93A28');
	const cuerpo = malla(bola(0.17, 1, 0.04, 6).scale(1.25, 0.62, 0.9), rojo);
	const patas: THREE.Group[] = [];
	const raiz = grupo(cuerpo);
	for (let i = 0; i < 6; i++) {
		const l = i < 3 ? 1 : -1;
		const p = malla(unir([new THREE.CylinderGeometry(0.018, 0.014, 0.17, 5).rotateZ(1.1 * l).translate(0.07 * l, 0.02, 0), new THREE.CylinderGeometry(0.014, 0.006, 0.15, 5).rotateZ(-0.35 * l).translate(0.165 * l, -0.05, 0)]), osc);
		const g = grupo(p);
		g.position.set(0.15 * l, -0.02, ((i % 3) - 1) * 0.085);
		patas.push(g);
		raiz.add(g);
	}
	const pinzas = [-1, 1].map((l) => {
		const g = grupo(malla(bola(0.075, 1, 0.05, 3).scale(1.15, 0.8, 0.7), rojo), malla(new THREE.ConeGeometry(0.035, 0.11, 5).rotateZ(-0.5 * l).translate(0.03 * l, 0.085, 0), rojo));
		g.position.set(0.25 * l, 0.1, 0.12);
		raiz.add(g);
		return g;
	});
	[-1, 1].forEach((l) => {
		const b = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), bas('#fff'));
		b.position.set(0.06 * l, 0.16, 0.1);
		const n = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), bas(TINTA));
		n.position.set(0.06 * l, 0.163, 0.128);
		const t = malla(new THREE.CylinderGeometry(0.01, 0.012, 0.08, 5), rojo);
		t.position.set(0.06 * l, 0.1, 0.09);
		raiz.add(b, n, t);
	});
	return {
		raiz,
		mover(t: number, camina: number) {
			patas.forEach((p, i) => (p.rotation.y = 0.35 * Math.sin(t * 16 + i * 2.1) * camina));
			pinzas.forEach((p, i) => (p.rotation.z = 0.35 * Math.sin(t * 5 + i * 2.4)));
			raiz.position.y += 0;
		},
	};
}

/** salvavidas de rayas */
export function crearSalvavidas() {
	const g = suelta(new THREE.TorusGeometry(0.47, 0.17, 10, 32).rotateX(Math.PI / 2));
	pintar(g, (x, _y, z) => (Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 8) % 2 ? col('#FFFFFF') : col('#FF4F5E')), true);
	return grupo(malla(g, lam('#ffffff', {vertexColors: true, emissive: '#333333'})));
}

/** coco verde con pajilla y sombrillita */
export function crearBebida() {
	const base = suelta(new THREE.SphereGeometry(0.42, 22, 14, 0, TAU, 0.72, Math.PI - 0.72).scale(1, 1.06, 1));
	pintar(base, (x, y) => mezcla('#5DAF38', '#7FD04A', clamp(y + 0.5)).multiplyScalar(0.94 + 0.1 * ((Math.floor(x * 40) % 3) / 3)), true);
	const yT = 0.42 * 1.06 * Math.cos(0.72);
	const rT = 0.42 * Math.sin(0.72);
	const tapa = malla(new THREE.CylinderGeometry(rT, rT, 0.02, 22), lam('#F4E9C4'));
	tapa.position.y = yT;
	const carne = malla(new THREE.CylinderGeometry(rT * 0.72, rT * 0.72, 0.02, 22), lam('#FFFFFF', {emissive: '#555555'}));
	carne.position.y = yT + 0.008;
	const agua = malla(new THREE.CylinderGeometry(rT * 0.56, rT * 0.56, 0.02, 22), bas('#8FE0FA'));
	agua.position.y = yT + 0.014;
	const borde = new THREE.Mesh(new THREE.SphereGeometry(0.42, 26, 16).scale(1.05, 1.1, 1.05), bas(TINTA, {side: THREE.BackSide}));
	const paj = suelta(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 8, 12));
	pintar(paj, (_x, y) => (Math.floor((y + 0.31) / 0.0517) % 2 ? col('#FFFFFF') : col('#FF4F5E')), true);
	const p1 = malla(paj, lam('#ffffff', {vertexColors: true, emissive: '#333333'}));
	p1.position.set(0.1, yT + 0.24, 0.05);
	p1.rotation.z = -0.28;
	const p2 = malla(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 8), lam('#FF4F5E', {emissive: '#331111'}));
	p2.position.set(0.26, yT + 0.55, 0.05);
	p2.rotation.z = -1.25;
	const som = suelta(new THREE.ConeGeometry(0.22, 0.13, 10));
	pintar(som, (x, _y, z) => (Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 10) % 2 ? col('#FFD23F') : col('#FF5D8F')), true);
	const s1 = malla(som, lam('#ffffff', {vertexColors: true, side: THREE.DoubleSide, emissive: '#333333'}));
	s1.position.set(-0.17, yT + 0.36, 0.04);
	s1.rotation.z = 0.35;
	const s2 = malla(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 5), lam('#C99A5B'));
	s2.position.set(-0.11, yT + 0.17, 0.04);
	s2.rotation.z = 0.35;
	return grupo(malla(base, lam('#ffffff', {vertexColors: true})), tapa, carne, agua, borde, p1, p2, s1, s2);
}

/** medio coco abierto con la carne blanca */
export function crearMitad() {
	const fuera = suelta(new THREE.SphereGeometry(0.42, 24, 10, 0, TAU, Math.PI / 2, Math.PI / 2));
	pintar(fuera, (x, y, z) => mezcla('#6E4022', '#A06C3A', 0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 19 + y * 9)), true);
	const aro = (a: number, b: number, c: string, y: number, e = '#000000') => {
		const m = malla(new THREE.RingGeometry(a, b, 34).rotateX(-Math.PI / 2), lam(c, {side: THREE.DoubleSide, emissive: e}));
		m.position.y = y;
		return m;
	};
	const dentro = malla(new THREE.SphereGeometry(0.3, 26, 12, 0, TAU, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({color: '#FFFFFF', side: THREE.DoubleSide, emissive: '#66625A', emissiveIntensity: 0.6}));
	const borde = new THREE.Mesh(new THREE.SphereGeometry(0.42, 26, 16, 0, TAU, Math.PI / 2 - 0.05, Math.PI / 2 + 0.05).scale(1.055, 1.06, 1.055), bas(TINTA, {side: THREE.BackSide}));
	return grupo(malla(fuera, lam('#ffffff', {vertexColors: true})), aro(0.375, 0.42, '#5E3417', 0.001), aro(0.3, 0.378, '#FFFFFF', 0.002, '#555555'), dentro, borde);
}

/** tronquito para poner cosas encima */
export function crearTronquito(alto: number, r: number) {
	const c = suelta(new THREE.CylinderGeometry(r, r * 1.08, alto, 13, 3));
	pintar(c, (x, y, z) => mezcla('#8A5B34', '#A97545', 0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 13 + y * 5)), true);
	c.translate(0, alto / 2, 0);
	const t = suelta(new THREE.CylinderGeometry(r * 0.93, r * 0.93, 0.02, 13));
	pintar(t, () => col('#E4BE86'));
	t.translate(0, alto + 0.005, 0);
	const a = suelta(new THREE.TorusGeometry(r * 0.5, 0.012, 4, 20).rotateX(Math.PI / 2));
	pintar(a, () => col('#B98C55'));
	a.translate(0, alto + 0.018, 0);
	return malla(unir([c, t, a]), lam('#ffffff', {vertexColors: true}));
}

/** destello de caricatura (brillito de 4 puntas) */
export function crearDestellos(n: number) {
	const g = estrella(4, 0.16, 0.035);
	const m = bas('#FFFFFF', {side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false});
	const es = Array.from({length: n}, () => new THREE.Mesh(g, m));
	const raiz = grupo(...es);
	es.forEach((e) => (e.renderOrder = 9));
	return {
		raiz,
		poner(puntos: {p: V3; k: number; s: number}[], cam: THREE.Vector3) {
			es.forEach((e, i) => {
				const q = puntos[i];
				e.visible = !!q && q.k > 0 && q.k < 1;
				if (!e.visible) return;
				e.position.set(...q.p);
				e.lookAt(cam);
				e.rotateZ(q.k * 1.2);
				e.scale.setScalar(q.s * Math.sin(Math.PI * q.k));
			});
		},
	};
}
