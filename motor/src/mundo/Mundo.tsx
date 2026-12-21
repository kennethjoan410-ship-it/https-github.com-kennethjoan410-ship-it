import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Paleta} from '../tipos';
import {ALTO_ESCENARIO, azar, R_PANTALLA} from '../util';

export type Colores = {
	cieloArriba: string;
	cieloHorizonte: string;
	niebla: string;
	astro: string;
	pasto: string[];
	camino: string;
	escenario: string;
	escenarioBorde: string;
	luz: string;
	luzFuerza: number;
	hemiCielo: string;
	hemiSuelo: string;
	hemiFuerza: number;
	volcan: string;
	hojas: string[];
	casas: string[];
	techo: string;
	nube: string;
};

export const PALETAS: Record<Paleta, Colores> = {
	dia: {
		cieloArriba: '#2E8FE8',
		cieloHorizonte: '#BFE9FF',
		niebla: '#CDEEFF',
		astro: '#FFF5C8',
		pasto: ['#79C850', '#6BBD46', '#88D05A', '#5FAF3F', '#93D663'],
		camino: '#EAD3A2',
		escenario: '#F4EBDD',
		escenarioBorde: '#D8C6AE',
		luz: '#FFF8EA',
		luzFuerza: 2.4,
		hemiCielo: '#D6F0FF',
		hemiSuelo: '#5E8C34',
		hemiFuerza: 1.5,
		volcan: '#7A8CA6',
		hojas: ['#3FA34D', '#4DB857', '#2E8B45', '#66C25A', '#2F9E6B'],
		casas: ['#F4B942', '#EE6A7C', '#4FC6C9', '#F59340', '#8C7AD6', '#F7E7C4', '#6CCB8F'],
		techo: '#C9553B',
		nube: '#FFFFFF',
	},
	atardecer: {
		cieloArriba: '#5A4CC2',
		cieloHorizonte: '#FFB37D',
		niebla: '#F6B892',
		astro: '#FFD27A',
		pasto: ['#8FBE4B', '#80B044', '#9ECB58', '#729F3C', '#A6CF5E'],
		camino: '#F0C79A',
		escenario: '#F6E3CF',
		escenarioBorde: '#D9B999',
		luz: '#FFD0A0',
		luzFuerza: 2.6,
		hemiCielo: '#FFD6C0',
		hemiSuelo: '#6A7B33',
		hemiFuerza: 1.3,
		volcan: '#8A6E9A',
		hojas: ['#4E9E42', '#5DAF4C', '#3E8A3E', '#74B852', '#3B946A'],
		casas: ['#F4B942', '#EE6A7C', '#4FC6C9', '#F59340', '#8C7AD6', '#F7E7C4', '#6CCB8F'],
		techo: '#B9462F',
		nube: '#FFE1CF',
	},
	noche: {
		cieloArriba: '#071233',
		cieloHorizonte: '#2C4380',
		niebla: '#22345F',
		astro: '#F2F0D2',
		pasto: ['#2F6E4B', '#2A6345', '#367A55', '#255A3D', '#3B8059'],
		camino: '#7D7AA8',
		escenario: '#B9B6D8',
		escenarioBorde: '#8C88B5',
		luz: '#AFC4FF',
		luzFuerza: 1.6,
		hemiCielo: '#6E83C9',
		hemiSuelo: '#1E3A2E',
		hemiFuerza: 1.2,
		volcan: '#2E3B63',
		hojas: ['#24704A', '#2B7E52', '#1F6142', '#348C5C', '#1E6B5C'],
		casas: ['#C98F35', '#B9566A', '#3E9C9F', '#C2742F', '#6E61A8', '#CFC2A3', '#529F72'],
		techo: '#8E3B2B',
		nube: '#9FAAD0',
	},
};

/** Altura del terreno: plano en la plaza, lomas suaves más lejos. */
export function altura(x: number, z: number) {
	const r = Math.hypot(x, z);
	const k = Math.min(1, Math.max(0, (r - 9.5) / 8));
	const lomas = 1.2 * Math.sin(x * 0.19 + 1.3) * Math.cos(z * 0.16 + 0.4) + 0.9 * Math.sin(x * 0.07 + z * 0.05 + 2) + 0.5 * Math.cos(z * 0.11 - x * 0.04);
	const borde = Math.max(0, r - 30) * 0.12;
	return k * k * (lomas + 1.1) + borde;
}

const mat = (color: string, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({color, flatShading: true, ...extra});

function terreno(c: Colores) {
	const rnd = azar(11);
	const anillos = [0, 1.6, 3.2, 4.7, 6.1, 7.4, 8.6, 10, 11.8, 13.8, 16.2, 19, 22.5, 26.5, 31, 37, 44, 53, 64, 80, 100];
	const seg = 44;
	const pts: THREE.Vector3[][] = anillos.map((r, i) =>
		Array.from({length: seg}, (_, j) => {
			if (r === 0) return new THREE.Vector3(0, 0, 0);
			const jit = i > 2 ? (anillos[i] - anillos[i - 1]) * 0.32 : 0;
			const a = ((j + (i % 2) * 0.5) / seg) * Math.PI * 2 + (rnd() - 0.5) * (jit / r) * 0.6;
			const rr = r + (rnd() - 0.5) * jit;
			const x = rr * Math.sin(a);
			const z = rr * Math.cos(a);
			return new THREE.Vector3(x, altura(x, z), z);
		}),
	);
	const pos: number[] = [];
	const col: number[] = [];
	const tmp = new THREE.Color();
	const cara = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3) => {
		pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
		tmp.set(c.pasto[Math.floor(rnd() * c.pasto.length)]);
		tmp.offsetHSL(0, 0, (rnd() - 0.5) * 0.04);
		for (let k = 0; k < 3; k++) col.push(tmp.r, tmp.g, tmp.b);
	};
	for (let i = 0; i < anillos.length - 1; i++) {
		for (let j = 0; j < seg; j++) {
			const a = pts[i][j];
			const b = pts[i][(j + 1) % seg];
			const d = pts[i + 1][j];
			const e = pts[i + 1][(j + 1) % seg];
			// orden de los vértices: la cara de arriba mira al cielo
			if (i === 0) {
				cara(a, d, e);
				continue;
			}
			cara(a, d, e);
			cara(a, e, b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	g.computeVertexNormals();
	return g;
}

function cieloGeo(c: Colores) {
	const g = new THREE.SphereGeometry(400, 32, 16);
	const arriba = new THREE.Color(c.cieloArriba);
	const horiz = new THREE.Color(c.cieloHorizonte);
	const p = g.attributes.position;
	const col: number[] = [];
	const tmp = new THREE.Color();
	for (let i = 0; i < p.count; i++) {
		const y = p.getY(i) / 400;
		const k = Math.pow(Math.max(0, y), 0.55);
		tmp.copy(horiz).lerp(arriba, k);
		col.push(tmp.r, tmp.g, tmp.b);
	}
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	return g;
}

type Inst = {pos: [number, number, number]; esc: [number, number, number]; rot: number; color: string};

function Instancias({geo, material, items}: {geo: THREE.BufferGeometry; material: THREE.Material; items: Inst[]}) {
	const mesh = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, material, items.length);
		const o = new THREE.Object3D();
		const c = new THREE.Color();
		items.forEach((it, i) => {
			o.position.set(...it.pos);
			o.scale.set(...it.esc);
			o.rotation.set(0, it.rot, 0);
			o.updateMatrix();
			m.setMatrixAt(i, o.matrix);
			m.setColorAt(i, c.set(it.color));
		});
		m.instanceMatrix.needsUpdate = true;
		if (m.instanceColor) m.instanceColor.needsUpdate = true;
		return m;
	}, [geo, material, items]);
	return <primitive object={mesh} />;
}

/** Lugares libres: lejos del camino de la cámara y de las pantallas. */
function lugares(n: number, rMin: number, rMax: number, semilla: number, evitar: [number, number, number][] = []) {
	const rnd = azar(semilla);
	const out: [number, number][] = [];
	let intentos = 0;
	while (out.length < n && intentos < n * 40) {
		intentos++;
		const a = rnd() * Math.PI * 2;
		const r = rMin + (rMax - rMin) * Math.sqrt(rnd());
		const x = r * Math.sin(a);
		const z = r * Math.cos(a);
		if (evitar.some(([ex, ez, er]) => Math.hypot(x - ex, z - ez) < er)) continue;
		if (out.some(([ox, oz]) => Math.hypot(x - ox, z - oz) < 1.6)) continue;
		out.push([x, z]);
	}
	return out;
}

export const Mundo: React.FC<{paleta: Paleta; t: number; semilla: number; acento: string}> = ({paleta, t, semilla, acento}) => {
	const c = PALETAS[paleta];
	const est = useMemo(() => {
		const rnd = azar(semilla + 5);
		const casasPos = lugares(11, 16, 30, semilla + 1);
		const evitarCasas: [number, number, number][] = casasPos.map(([x, z]) => [x, z, 3.2]);
		const arboles = lugares(110, 13.2, 52, semilla + 2, evitarCasas);
		const rocas = lugares(26, 12.5, 40, semilla + 3, evitarCasas);
		const flores = lugares(46, 1.9, 4.5, semilla + 4);
		const tronco: Inst[] = [];
		const copaRedonda: Inst[] = [];
		const pinoAbajo: Inst[] = [];
		const pinoArriba: Inst[] = [];
		arboles.forEach(([x, z], i) => {
			const y = altura(x, z);
			const s = 0.8 + rnd() * 0.6 + Math.hypot(x, z) / 60;
			const hoja = c.hojas[Math.floor(rnd() * c.hojas.length)];
			tronco.push({pos: [x, y, z], esc: [s, s, s], rot: rnd() * 6, color: '#8A5A3B'});
			if (i % 3 === 0) {
				pinoAbajo.push({pos: [x, y + 1.0 * s, z], esc: [s, s, s], rot: rnd() * 6, color: hoja});
				pinoArriba.push({pos: [x, y + 1.9 * s, z], esc: [s * 0.75, s * 0.8, s * 0.75], rot: rnd() * 6, color: hoja});
			} else {
				copaRedonda.push({pos: [x, y + 1.55 * s, z], esc: [s * 1.1, s * (0.95 + rnd() * 0.3), s * 1.1], rot: rnd() * 6, color: hoja});
			}
		});
		const piedras: Inst[] = rocas.map(([x, z]) => {
			const s = 0.35 + rnd() * 0.7;
			return {pos: [x, altura(x, z) + s * 0.25, z], esc: [s * 1.3, s, s], rot: rnd() * 6, color: rnd() > 0.5 ? '#9AA3AE' : '#B3B9C2'};
		});
		const coloresFlor = ['#FF5D8F', '#FFD23F', '#FFFFFF', '#B57BFF', '#FF8A3D', '#4FC6FF'];
		const tallos: Inst[] = [];
		const petalos: Inst[] = [];
		flores.forEach(([x, z]) => {
			const s = 0.7 + rnd() * 0.6;
			tallos.push({pos: [x, 0.12 * s, z], esc: [s, s, s], rot: rnd() * 6, color: '#3E9B3F'});
			petalos.push({pos: [x, 0.3 * s, z], esc: [s, s, s], rot: rnd() * 6, color: coloresFlor[Math.floor(rnd() * coloresFlor.length)]});
		});
		const casas = casasPos.map(([x, z], i) => ({
			x,
			z,
			y: altura(x, z),
			w: 2.2 + rnd() * 1.2,
			h: 1.8 + rnd() * 0.9,
			d: 2.0 + rnd() * 0.8,
			rot: Math.atan2(-x, -z) + (rnd() - 0.5) * 0.6,
			color: i % c.casas.length,
		}));
		const nubes = Array.from({length: 8}, (_, i) => {
			const a = (i / 8) * Math.PI * 2 + rnd() * 0.5;
			const r = 38 + rnd() * 40;
			return {a, r, y: 17 + rnd() * 12, s: 1.6 + rnd() * 1.6, bolas: Array.from({length: 5}, () => [(rnd() - 0.5) * 4.4, (rnd() - 0.3) * 1.2, (rnd() - 0.5) * 2, 0.9 + rnd() * 0.9] as const)};
		});
		const volcanes = [
			{a: 0.6, r: 120, rad: 30, h: 38, humo: true},
			{a: 2.6, r: 130, rad: 26, h: 30, humo: false},
			{a: 4.4, r: 115, rad: 24, h: 33, humo: false},
		];
		return {tronco, copaRedonda, pinoAbajo, pinoArriba, piedras, tallos, petalos, casas, nubes, volcanes};
	}, [c, semilla]);

	const geos = useMemo(
		() => ({
			terreno: terreno(c),
			cielo: cieloGeo(c),
			tronco: new THREE.CylinderGeometry(0.13, 0.2, 1.3, 6).translate(0, 0.65, 0),
			copa: new THREE.IcosahedronGeometry(1, 0),
			pino: new THREE.ConeGeometry(1.05, 1.6, 7),
			roca: new THREE.DodecahedronGeometry(1, 0),
			tallo: new THREE.CylinderGeometry(0.02, 0.03, 0.24, 4),
			petalo: new THREE.IcosahedronGeometry(0.09, 0),
			volcan: new THREE.ConeGeometry(1, 1, 10, 3),
			bola: new THREE.IcosahedronGeometry(1, 1),
		}),
		[c],
	);
	const mats = useMemo(
		() => ({
			terreno: new THREE.MeshLambertMaterial({vertexColors: true, flatShading: true}),
			cielo: new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false}),
			inst: mat('#ffffff'),
			camino: mat(c.camino),
			escenario: mat(c.escenario),
			borde: mat(c.escenarioBorde),
			volcan: mat(c.volcan),
			humo: mat('#E9EEF5', {transparent: true, opacity: 0.85}),
			nube: mat(c.nube, {emissive: new THREE.Color(c.nube), emissiveIntensity: 0.25}),
			astro: new THREE.MeshBasicMaterial({color: c.astro, fog: false}),
			casas: c.casas.map((col) => mat(col)),
			techo: mat(c.techo),
			puerta: mat('#5B3A29'),
			ventana: mat('#FFF3C4', {emissive: new THREE.Color('#FFF3C4'), emissiveIntensity: paleta === 'noche' ? 0.9 : 0.1}),
		}),
		[c, paleta],
	);

	const solDir = paleta === 'atardecer' ? new THREE.Vector3(-0.8, 0.18, 0.55).normalize() : new THREE.Vector3(-0.5, 0.75, 0.42).normalize();
	const estrellas = useMemo(() => {
		if (paleta !== 'noche') return null;
		const rnd = azar(77);
		const p: number[] = [];
		for (let i = 0; i < 500; i++) {
			const a = rnd() * Math.PI * 2;
			const y = 0.08 + rnd() * 0.92;
			const r = Math.sqrt(1 - y * y);
			p.push(350 * r * Math.sin(a), 350 * y, 350 * r * Math.cos(a));
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
		return g;
	}, [paleta]);

	return (
		<>
			<color attach="background" args={[c.cieloHorizonte]} />
			<fog attach="fog" args={[c.niebla, 70, 260]} />
			<hemisphereLight args={[c.hemiCielo, c.hemiSuelo, c.hemiFuerza]} />
			<directionalLight color={c.luz} intensity={c.luzFuerza} position={[solDir.x * 50, solDir.y * 50, solDir.z * 50]} />
			<mesh geometry={geos.cielo} material={mats.cielo} renderOrder={-10} />
			<mesh position={[solDir.x * 330, solDir.y * 330, solDir.z * 330]} material={mats.astro} onUpdate={(m) => m.lookAt(0, 0, 0)}>
				<circleGeometry args={[paleta === 'atardecer' ? 26 : 16, 32]} />
			</mesh>
			{estrellas ? (
				<points geometry={estrellas}>
					<pointsMaterial color="#FFFFFF" size={1.6} sizeAttenuation={false} fog={false} />
				</points>
			) : null}
			<mesh geometry={geos.terreno} material={mats.terreno} />
			{/* camino donde salen las pantallas y escenario de Chispa */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mats.camino}>
				<ringGeometry args={[R_PANTALLA - 0.95, R_PANTALLA + 0.95, 48]} />
			</mesh>
			{/* pedestal de dos pisos */}
			<mesh position={[0, 0.25, 0]} material={mats.borde}>
				<cylinderGeometry args={[1.4, 1.55, 0.5, 12]} />
			</mesh>
			<mesh position={[0, 0.5 + (ALTO_ESCENARIO - 0.5) / 2, 0]} material={mats.escenario}>
				<cylinderGeometry args={[1.05, 1.15, ALTO_ESCENARIO - 0.5, 12]} />
			</mesh>
			<mesh position={[0, ALTO_ESCENARIO + 0.02, 0]} material={mats.borde}>
				<cylinderGeometry args={[0.98, 1.02, 0.05, 12]} />
			</mesh>
			{/* franja con el color de la escena */}
			<mesh position={[0, 0.5 + 0.06, 0]}>
				<cylinderGeometry args={[1.165, 1.17, 0.12, 12]} />
				<meshBasicMaterial color={acento} />
			</mesh>
			<Instancias geo={geos.tronco} material={mats.inst} items={est.tronco} />
			<Instancias geo={geos.copa} material={mats.inst} items={est.copaRedonda} />
			<Instancias geo={geos.pino} material={mats.inst} items={est.pinoAbajo} />
			<Instancias geo={geos.pino} material={mats.inst} items={est.pinoArriba} />
			<Instancias geo={geos.roca} material={mats.inst} items={est.piedras} />
			<Instancias geo={geos.tallo} material={mats.inst} items={est.tallos} />
			<Instancias geo={geos.petalo} material={mats.inst} items={est.petalos} />
			{est.casas.map((k, i) => (
				<group key={i} position={[k.x, k.y, k.z]} rotation={[0, k.rot, 0]}>
					<mesh position={[0, k.h / 2, 0]} material={mats.casas[k.color]}>
						<boxGeometry args={[k.w, k.h, k.d]} />
					</mesh>
					<mesh position={[0, k.h + 0.55, 0]} rotation={[0, Math.PI / 4, 0]} scale={[k.w * 0.78, 1.1, k.d * 0.78]} material={mats.techo}>
						<coneGeometry args={[1, 1, 4]} />
					</mesh>
					<mesh position={[0, 0.5, k.d / 2 + 0.01]} material={mats.puerta}>
						<planeGeometry args={[0.55, 1.0]} />
					</mesh>
					<mesh position={[k.w * 0.28, k.h * 0.62, k.d / 2 + 0.01]} material={mats.ventana}>
						<planeGeometry args={[0.45, 0.45]} />
					</mesh>
				</group>
			))}
			{est.volcanes.map((v, i) => (
				<group key={i} position={[v.r * Math.sin(v.a), -2, v.r * Math.cos(v.a)]}>
					<mesh scale={[v.rad, v.h, v.rad]} position={[0, v.h / 2, 0]} material={mats.volcan} geometry={geos.volcan} />
					{v.humo
						? [0, 1, 2, 3].map((k) => {
								const f = (t * 0.12 + k / 4) % 1;
								return (
									<mesh key={k} geometry={geos.bola} material={mats.humo} position={[f * 6, v.h + 1 + f * 14, 0]} scale={2.5 + f * 4} />
								);
							})
						: null}
				</group>
			))}
			{est.nubes.map((n, i) => {
				const a = n.a + t * 0.012;
				return (
					<group key={i} position={[n.r * Math.sin(a), n.y, n.r * Math.cos(a)]} scale={n.s}>
						{n.bolas.map(([x, y, z, s], k) => (
							<mesh key={k} geometry={geos.bola} material={mats.nube} position={[x, y, z]} scale={s} />
						))}
					</group>
				);
			})}
		</>
	);
};
