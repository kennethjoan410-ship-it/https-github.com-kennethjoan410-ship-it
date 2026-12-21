import * as THREE from 'three';

/*
  Íconos 3D low-poly para las pantallas que no tienen imagen.
  Cada uno mide más o menos 1.8 de alto y está centrado en (0,0,0).
  Para agregar uno nuevo: escribe una función más en ICONOS.
*/

const L = (color: string, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({color, flatShading: true, ...extra});
const brilla = (color: string, fuerza = 0.6) => L(color, {emissive: new THREE.Color(color), emissiveIntensity: fuerza});

function malla(geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], esc: number | [number, number, number] = 1) {
	const m = new THREE.Mesh(geo, mat);
	m.position.set(...pos);
	m.rotation.set(...rot);
	if (typeof esc === 'number') m.scale.setScalar(esc);
	else m.scale.set(...esc);
	return m;
}

const extruir = (s: THREE.Shape, prof = 0.32, bisel = 0.06) =>
	new THREE.ExtrudeGeometry(s, {depth: prof, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 1, curveSegments: 10}).center();

function forma(puntos: [number, number][]) {
	const s = new THREE.Shape();
	puntos.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
	s.closePath();
	return s;
}

function estrellaForma(puntas = 5, rOut = 0.95, rIn = 0.42) {
	const p: [number, number][] = [];
	for (let i = 0; i < puntas * 2; i++) {
		const a = (i / (puntas * 2)) * Math.PI * 2 + Math.PI / 2;
		const r = i % 2 === 0 ? rOut : rIn;
		p.push([Math.cos(a) * r, Math.sin(a) * r]);
	}
	return forma(p);
}

function corazonForma() {
	const s = new THREE.Shape();
	s.moveTo(0, -0.85);
	s.bezierCurveTo(-0.15, -0.6, -0.95, -0.2, -0.95, 0.28);
	s.bezierCurveTo(-0.95, 0.72, -0.45, 0.92, 0, 0.5);
	s.bezierCurveTo(0.45, 0.92, 0.95, 0.72, 0.95, 0.28);
	s.bezierCurveTo(0.95, -0.2, 0.15, -0.6, 0, -0.85);
	return s;
}

function rectRedondo(w: number, h: number, r: number) {
	const s = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return s;
}

function engranajeForma(dientes = 10, rOut = 0.95, rIn = 0.75) {
	const s = new THREE.Shape();
	const n = dientes * 4;
	for (let i = 0; i <= n; i++) {
		const a = (i / n) * Math.PI * 2;
		const r = i % 4 < 2 ? rOut : rIn;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r;
		if (i === 0) s.moveTo(x, y);
		else s.lineTo(x, y);
	}
	const hueco = new THREE.Path();
	hueco.absarc(0, 0, 0.3, 0, Math.PI * 2, true);
	s.holes.push(hueco);
	return s;
}

const ICONOS: Record<string, () => THREE.Object3D[]> = {
	moneda: () => [
		malla(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 24), L('#F6C431'), [0, 0, 0], [Math.PI / 2, 0, 0]),
		malla(new THREE.TorusGeometry(0.7, 0.06, 6, 24), L('#D99A16')),
		malla(extruir(estrellaForma(5, 0.42, 0.18), 0.08, 0.02), L('#D99A16'), [0, 0, 0.12]),
	],
	dinero: () =>
		[0, 1, 2].flatMap((i) => [
			malla(new THREE.BoxGeometry(1.8, 0.1, 0.95), L(i % 2 ? '#3CB96A' : '#45C774'), [0, -0.3 + i * 0.13, 0], [0, i * 0.15 - 0.15, 0]),
			malla(new THREE.BoxGeometry(0.4, 0.12, 0.97), L('#F2E6B6'), [0, -0.3 + i * 0.13, 0], [0, i * 0.15 - 0.15, 0]),
		]),
	foco: () => [
		malla(new THREE.IcosahedronGeometry(0.72, 1), brilla('#FFE066', 0.9), [0, 0.3, 0]),
		malla(new THREE.CylinderGeometry(0.34, 0.3, 0.5, 8), L('#9AA4B2'), [0, -0.55, 0]),
		malla(new THREE.CylinderGeometry(0.2, 0.12, 0.18, 8), L('#5B6472'), [0, -0.88, 0]),
	],
	corazon: () => [malla(extruir(corazonForma(), 0.38), L('#FF4D6D'))],
	estrella: () => [malla(extruir(estrellaForma(), 0.36), brilla('#FFD23F', 0.35))],
	cohete: () => [
		malla(new THREE.CylinderGeometry(0.34, 0.38, 1.3, 10), L('#F4F6FA'), [0, 0, 0]),
		malla(new THREE.ConeGeometry(0.34, 0.6, 10), L('#FF5A5F'), [0, 0.95, 0]),
		malla(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), brilla('#4FC3F7', 0.5), [0, 0.2, 0.36], [Math.PI / 2, 0, 0]),
		...[0, 1, 2].map((k) => malla(new THREE.BoxGeometry(0.06, 0.45, 0.4), L('#FF5A5F'), [0.38 * Math.sin((k * Math.PI * 2) / 3), -0.5, 0.38 * Math.cos((k * Math.PI * 2) / 3)], [0, (k * Math.PI * 2) / 3, 0])),
		malla(new THREE.ConeGeometry(0.26, 0.6, 8), brilla('#FF9F1C', 1), [0, -0.95, 0], [Math.PI, 0, 0]),
	],
	casa: () => [
		malla(new THREE.BoxGeometry(1.3, 0.95, 1.1), L('#4FC6C9'), [0, -0.3, 0]),
		malla(new THREE.ConeGeometry(1.05, 0.7, 4), L('#C9553B'), [0, 0.52, 0], [0, Math.PI / 4, 0]),
		malla(new THREE.BoxGeometry(0.34, 0.55, 0.05), L('#5B3A29'), [0, -0.5, 0.56]),
	],
	celular: () => [
		malla(extruir(rectRedondo(1.0, 1.8, 0.16), 0.14, 0.04), L('#1E2233')),
		malla(new THREE.PlaneGeometry(0.86, 1.56), brilla('#5BD1FF', 0.8), [0, 0, 0.13]),
	],
	reloj: () => [
		malla(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 24), L('#FFFFFF'), [0, 0, 0], [Math.PI / 2, 0, 0]),
		malla(new THREE.TorusGeometry(0.9, 0.1, 6, 24), L('#FF5A5F')),
		malla(new THREE.BoxGeometry(0.08, 0.55, 0.05), L('#1E2233'), [0, 0.25, 0.13]),
		malla(new THREE.BoxGeometry(0.4, 0.08, 0.05), L('#1E2233'), [0.18, 0, 0.13]),
	],
	engranaje: () => [malla(extruir(engranajeForma(), 0.3), L('#8FA3B8'))],
	check: () => [malla(extruir(forma([[-0.9, 0.05], [-0.55, 0.4], [-0.2, 0.05], [0.6, 0.85], [0.95, 0.5], [-0.2, -0.65]]), 0.34), L('#3EE07B'))],
	rayo: () => [malla(extruir(forma([[0.1, 1.0], [-0.55, -0.1], [-0.05, -0.1], [-0.25, -1.0], [0.6, 0.2], [0.08, 0.2], [0.4, 1.0]]), 0.3), brilla('#FFD23F', 0.4))],
	trofeo: () => {
		const perfil = [new THREE.Vector2(0.0, -0.2), new THREE.Vector2(0.35, -0.15), new THREE.Vector2(0.62, 0.25), new THREE.Vector2(0.7, 0.75), new THREE.Vector2(0.66, 0.78)];
		return [
			malla(new THREE.LatheGeometry(perfil, 12), L('#F6C431', {side: THREE.DoubleSide})),
			malla(new THREE.TorusGeometry(0.28, 0.07, 6, 12, Math.PI), L('#E0A91E'), [0.68, 0.35, 0], [0, 0, -Math.PI / 2]),
			malla(new THREE.TorusGeometry(0.28, 0.07, 6, 12, Math.PI), L('#E0A91E'), [-0.68, 0.35, 0], [0, 0, Math.PI / 2]),
			malla(new THREE.CylinderGeometry(0.12, 0.16, 0.45, 8), L('#E0A91E'), [0, -0.42, 0]),
			malla(new THREE.BoxGeometry(0.85, 0.25, 0.6), L('#6B4A2F'), [0, -0.75, 0]),
		];
	},
	grafica: () => [
		...[0.35, 0.6, 0.85, 1.25].map((h, k) => malla(new THREE.BoxGeometry(0.34, h, 0.34), L(['#4FC6FF', '#3EE07B', '#FFD23F', '#FF5A5F'][k]), [-0.6 + k * 0.4, -0.8 + h / 2, 0])),
		malla(new THREE.ConeGeometry(0.18, 0.35, 4), L('#3EE07B'), [0.75, 0.78, 0], [0, 0, -0.6]),
	],
	mundo: () => {
		const g = new THREE.IcosahedronGeometry(0.95, 1).toNonIndexed();
		const col: number[] = [];
		for (let i = 0; i < g.attributes.position.count / 3; i++) {
			const c = new THREE.Color(Math.sin(i * 12.9898) * 43758.5453 % 1 > 0.35 ? '#3D8BFF' : '#45C774');
			for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
		}
		g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
		return [malla(g, new THREE.MeshLambertMaterial({vertexColors: true, flatShading: true}))];
	},
	pregunta: () => {
		const curva = new THREE.CurvePath<THREE.Vector3>();
		curva.add(new THREE.CubicBezierCurve3(new THREE.Vector3(-0.5, 0.45, 0), new THREE.Vector3(-0.5, 1.05, 0), new THREE.Vector3(0.55, 1.05, 0), new THREE.Vector3(0.5, 0.45, 0)));
		curva.add(new THREE.CubicBezierCurve3(new THREE.Vector3(0.5, 0.45, 0), new THREE.Vector3(0.45, 0.05, 0), new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, -0.3, 0)));
		return [malla(new THREE.TubeGeometry(curva, 32, 0.17, 8, false), L('#B57BFF')), malla(new THREE.IcosahedronGeometry(0.2, 1), L('#B57BFF'), [0, -0.75, 0])];
	},
	alerta: () => [
		malla(extruir(forma([[0, 0.95], [1.0, -0.8], [-1.0, -0.8]]), 0.3), L('#FFC531')),
		malla(new THREE.BoxGeometry(0.16, 0.7, 0.1), L('#1E2233'), [0, 0.05, 0.24]),
		malla(new THREE.BoxGeometry(0.16, 0.16, 0.1), L('#1E2233'), [0, -0.5, 0.24]),
	],
	musica: () => [
		malla(new THREE.SphereGeometry(0.32, 10, 8), L('#B57BFF'), [-0.3, -0.6, 0], [0, 0, 0.4], [1.25, 0.9, 0.8]),
		malla(new THREE.BoxGeometry(0.1, 1.4, 0.1), L('#B57BFF'), [0.05, 0.1, 0]),
		malla(new THREE.BoxGeometry(0.45, 0.14, 0.1), L('#B57BFF'), [0.25, 0.72, 0], [0, 0, -0.5]),
	],
	camara: () => [
		malla(new THREE.BoxGeometry(1.4, 0.9, 0.8), L('#2E3446'), [0, -0.2, 0]),
		malla(new THREE.CylinderGeometry(0.28, 0.36, 0.4, 12), L('#5B6472'), [0, -0.2, 0.55], [Math.PI / 2, 0, 0]),
		malla(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), brilla('#5BD1FF', 0.6), [0, -0.2, 0.76], [Math.PI / 2, 0, 0]),
		malla(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12), L('#FF5A5F'), [-0.35, 0.55, 0], [Math.PI / 2, 0, 0]),
		malla(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12), L('#FF5A5F'), [0.4, 0.55, 0], [Math.PI / 2, 0, 0]),
	],
	play: () => [
		malla(new THREE.CylinderGeometry(0.95, 0.95, 0.24, 24), L('#FF4D4D'), [0, 0, 0], [Math.PI / 2, 0, 0]),
		malla(extruir(forma([[-0.28, 0.42], [0.45, 0], [-0.28, -0.42]]), 0.08, 0.02), L('#FFFFFF'), [0.05, 0, 0.16]),
	],
	robot: () => [
		malla(new THREE.BoxGeometry(1.3, 1.0, 0.9), L('#9FB4CC'), [0, -0.1, 0]),
		malla(new THREE.SphereGeometry(0.16, 10, 8), brilla('#5BD1FF', 1), [-0.3, 0, 0.45]),
		malla(new THREE.SphereGeometry(0.16, 10, 8), brilla('#5BD1FF', 1), [0.3, 0, 0.45]),
		malla(new THREE.BoxGeometry(0.5, 0.08, 0.05), L('#1E2233'), [0, -0.35, 0.46]),
		malla(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), L('#5B6472'), [0, 0.6, 0]),
		malla(new THREE.SphereGeometry(0.11, 8, 6), brilla('#FF5A5F', 0.8), [0, 0.85, 0]),
	],
	libro: () => [
		malla(new THREE.BoxGeometry(0.85, 1.2, 0.14), L('#FF7A59'), [-0.44, 0, 0], [0, 0.35, 0]),
		malla(new THREE.BoxGeometry(0.85, 1.2, 0.14), L('#FF7A59'), [0.44, 0, 0], [0, -0.35, 0]),
		malla(new THREE.BoxGeometry(0.78, 1.12, 0.1), L('#FFF8E7'), [-0.42, 0, 0.08], [0, 0.35, 0]),
		malla(new THREE.BoxGeometry(0.78, 1.12, 0.1), L('#FFF8E7'), [0.42, 0, 0.08], [0, -0.35, 0]),
	],
	fuego: () => [
		malla(new THREE.ConeGeometry(0.6, 1.5, 8), brilla('#FF6B1A', 0.6), [0, 0, 0]),
		malla(new THREE.ConeGeometry(0.38, 1.0, 8), brilla('#FFB31A', 0.7), [0, -0.15, 0.2]),
		malla(new THREE.ConeGeometry(0.2, 0.55, 8), brilla('#FFE45C', 0.9), [0, -0.3, 0.35]),
	],
	maiz: () => [
		malla(new THREE.SphereGeometry(0.42, 8, 10), L('#FFD23F'), [0, 0.1, 0], [0, 0, 0], [1, 2.1, 1]),
		malla(new THREE.ConeGeometry(0.3, 1.5, 4), L('#5DBB4E'), [-0.35, -0.25, 0.1], [0, 0, 0.45]),
		malla(new THREE.ConeGeometry(0.3, 1.5, 4), L('#4CAF50'), [0.35, -0.25, 0.1], [0, 0, -0.45]),
	],
	planta: () => [
		malla(new THREE.CylinderGeometry(0.5, 0.38, 0.6, 8), L('#C9553B'), [0, -0.6, 0]),
		...[-0.6, 0, 0.6].map((r, k) => malla(new THREE.SphereGeometry(0.34, 6, 5), L('#45C774'), [r * 0.7, 0.15 + (k === 1 ? 0.35 : 0), 0], [0, 0, r], [0.7, 1.4, 0.5])),
	],
	cerebro: () => [
		malla(new THREE.IcosahedronGeometry(0.85, 1), L('#FF8FB1'), [0, 0, 0], [0, 0, 0], [1.15, 0.85, 0.9]),
		malla(new THREE.BoxGeometry(0.06, 1.3, 0.9), L('#E86C94'), [0, 0.05, 0]),
	],
	ojo: () => [
		malla(new THREE.SphereGeometry(0.85, 16, 10), L('#FFFFFF'), [0, 0, 0], [0, 0, 0], [1.3, 0.75, 0.5]),
		malla(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16), L('#3D8BFF'), [0, 0, 0.38], [Math.PI / 2, 0, 0]),
		malla(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), L('#111111'), [0, 0, 0.42], [Math.PI / 2, 0, 0]),
	],
};

export const NOMBRES_ICONOS = Object.keys(ICONOS);

export function crearIcono(nombre: string | null): THREE.Group | null {
	if (!nombre) return null;
	const f = ICONOS[nombre] ?? ICONOS.estrella;
	const g = new THREE.Group();
	f().forEach((o) => g.add(o));
	return g;
}
