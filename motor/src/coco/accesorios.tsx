import React, {useMemo} from 'react';
import * as THREE from 'three';

/* Accesorios planos para Chispa, dibujados como él: figuras con contorno oscuro. */

const TINTA = '#2A1A12';
const mat = (c: string) => new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide});

function forma(fn: (s: THREE.Shape) => void, seg = 24) {
	const s = new THREE.Shape();
	fn(s);
	return new THREE.ShapeGeometry(s, seg);
}
const elipse = (rx: number, ry: number) => forma((s) => s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0), 40);
const media = (rx: number, ry: number) =>
	forma((s) => {
		s.moveTo(-rx, 0);
		s.absellipse(0, 0, rx, ry, Math.PI, 0, true, 0);
		s.lineTo(-rx, 0);
	}, 30);
const caja = (w: number, h: number, r: number) =>
	forma((s) => {
		s.moveTo(-w / 2 + r, -h / 2);
		s.lineTo(w / 2 - r, -h / 2);
		s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
		s.lineTo(w / 2, h / 2 - r);
		s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
		s.lineTo(-w / 2 + r, h / 2);
		s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
		s.lineTo(-w / 2, -h / 2 + r);
		s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
	}, 8);

/** gorro con hélice: así vuela Chispa */
export const GorroHelice: React.FC<{t: number; k?: number}> = ({t, k = 1}) => {
	const r = useMemo(
		() => ({cb: media(0.44, 0.37), c: media(0.385, 0.315), g: media(0.13, 0.315), vb: caja(1.02, 0.15, 0.07), v: caja(0.92, 0.075, 0.035), p: caja(0.07, 0.17, 0.02), hb: elipse(0.6, 0.085), h: elipse(0.55, 0.05), rojo: mat('#FF4F5E'), azul: mat('#3FA9F5'), tinta: mat(TINTA), claro: mat('#FFD23F')}),
		[],
	);
	const a = Math.cos(t * 34);
	return (
		<group position={[0, 1.33, 0]} scale={k}>
			<mesh geometry={r.p} material={r.tinta} position={[0, 0.42, 0]} />
			<group position={[0, 0.52, 0]} scale={[0.35 + 0.65 * Math.abs(a), 1, 1]}>
				<mesh geometry={r.hb} material={r.tinta} />
				<mesh geometry={r.h} material={r.claro} position={[0, 0, 0.004]} />
			</group>
			<mesh geometry={r.cb} material={r.tinta} position={[0, -0.02, 0.001]} />
			<mesh geometry={r.c} material={r.rojo} position={[0, 0.01, 0.005]} />
			<mesh geometry={r.g} material={r.azul} position={[0, 0.01, 0.009]} />
			<mesh geometry={r.vb} material={r.tinta} position={[0, -0.02, 0.012]} />
			<mesh geometry={r.v} material={r.azul} position={[0, -0.02, 0.016]} />
		</group>
	);
};

/** lentes de sol */
export const Lentes: React.FC<{k?: number}> = ({k = 1}) => {
	const r = useMemo(() => ({b: caja(0.4, 0.3, 0.12), v: caja(0.33, 0.23, 0.09), p: caja(0.24, 0.06, 0.02), l: caja(0.05, 0.2, 0.02), tinta: mat(TINTA), oscuro: mat('#1B2A49'), brillo: mat('#6FA8E8')}), []);
	return (
		<group position={[0, 0.9 + (1 - k) * 0.7, 0]} scale={[1, 1, 1]} visible={k > 0.01}>
			<mesh geometry={r.p} material={r.tinta} position={[0, 0.05, 0]} />
			{[-0.225, 0.225].map((x) => (
				<group key={x} position={[x, 0, 0.004]}>
					<mesh geometry={r.b} material={r.tinta} />
					<mesh geometry={r.v} material={r.oscuro} position={[0, 0, 0.004]} />
					<mesh geometry={r.l} material={r.brillo} position={[-0.07, 0.01, 0.008]} rotation={[0, 0, -0.5]} />
				</group>
			))}
		</group>
	);
};

/** sombrero de playa */
export const Sombrero: React.FC<{k?: number}> = ({k = 1}) => {
	const r = useMemo(() => ({ab: elipse(0.86, 0.2), a: elipse(0.8, 0.145), cb: media(0.46, 0.44), c: media(0.405, 0.385), f: caja(0.86, 0.1, 0.01), tinta: mat(TINTA), paja: mat('#F2CE7E'), paja2: mat('#E3B65C'), cinta: mat('#FF4F5E')}), []);
	return (
		<group position={[0, 1.3 + (1 - k) * 1.2, 0]} rotation={[0, 0, -0.09]} visible={k > 0.01}>
			<mesh geometry={r.ab} material={r.tinta} />
			<mesh geometry={r.a} material={r.paja2} position={[0, 0, 0.004]} />
			<mesh geometry={r.cb} material={r.tinta} position={[0, 0.03, 0.008]} />
			<mesh geometry={r.c} material={r.paja} position={[0, 0.06, 0.012]} />
			<mesh geometry={r.f} material={r.cinta} position={[0, 0.115, 0.016]} />
		</group>
	);
};

/** hoja de palmera para taparse de la lluvia (va en la mano) */
export const HojaParaguas: React.FC<{k?: number}> = ({k = 1}) => {
	const r = useMemo(() => {
		const hoja = (e: number) =>
			forma((s) => {
				s.moveTo(-1.05 - e, -0.1);
				const n = 9;
				for (let i = 0; i < n; i++) {
					const a = Math.PI - ((i + 0.5) / n) * Math.PI;
					const b = Math.PI - ((i + 1) / n) * Math.PI;
					s.lineTo(Math.cos(a) * (0.98 + e), Math.sin(a) * (0.56 + e) - 0.02);
					s.lineTo(Math.cos(b) * (1.08 + e), Math.sin(b) * (0.62 + e) - 0.1);
				}
				s.quadraticCurveTo(0, 0.24 - e, -1.05 - e, -0.1);
			}, 6);
		return {hb: hoja(0.07), h: hoja(0), t: caja(0.05, 1.25, 0.02), tb: caja(0.12, 1.32, 0.03), tinta: mat(TINTA), verde: mat('#4FB23F'), claro: mat('#8FD855')};
	}, []);
	// el brazo derecho está levantado: se dibuja en su mano
	return (
		<group position={[0, -0.46, -0.02]} rotation={[0, 0, Math.PI]} scale={k}>
			<mesh geometry={r.tb} material={r.tinta} position={[0, 0.45, 0]} />
			<mesh geometry={r.t} material={r.claro} position={[0, 0.45, 0.003]} />
			<mesh geometry={r.hb} material={r.tinta} position={[0, 0.98, 0.004]} />
			<mesh geometry={r.h} material={r.verde} position={[0, 0.98, 0.007]} />
		</group>
	);
};
