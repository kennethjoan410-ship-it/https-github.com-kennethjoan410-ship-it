import {useThree} from '@react-three/fiber';
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import type {Escena, PropsReel} from '../tipos';
import {anguloEscena, azar, easeInOutCubic, easeOutBack, lerp, polar, prog, R_GALERIA, R_PANTALLA} from '../util';
import {crearIcono} from './Iconos';

export const PANT_W = 3.4;
export const PANT_H = 6.0;
const DISP_W = 3.1;
const DISP_H = DISP_W * (16 / 9);
const PROF = 0.2;
const BASE_Y = 0.15;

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

function useTextura(src: string | null) {
	const [tex, setTex] = useState<THREE.Texture | null>(null);
	const [handle] = useState(() => (src ? delayRender(`Cargando imagen ${src}`) : null));
	useEffect(() => {
		if (!src || handle === null) return;
		new THREE.TextureLoader().load(
			staticFile(src),
			(t) => {
				t.colorSpace = THREE.SRGBColorSpace;
				t.anisotropy = 4;
				t.generateMipmaps = true;
				t.minFilter = THREE.LinearMipmapLinearFilter;
				// el cuadro se suelta en Pantalla, después de volver a dibujar la escena con la foto puesta
				setTex(t);
			},
			undefined,
			() => cancelRender(new Error(`No se pudo cargar la imagen ${src}`)),
		);
	}, [src, handle]);
	return [tex, handle] as const;
}

/** Pantalla sin imagen: degradado del color de la escena, puntitos y el dato en grande. */
function texturaDato(e: Escena, fuentesListas: boolean) {
	const W = 540;
	const H = 960;
	const cv = document.createElement('canvas');
	cv.width = W;
	cv.height = H;
	const ctx = cv.getContext('2d')!;
	const base = new THREE.Color(e.color);
	const oscuro = base.clone().offsetHSL(0, 0.05, -0.28);
	const claro = base.clone().offsetHSL(0, 0, 0.08);
	const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
	g.addColorStop(0, `#${claro.getHexString()}`);
	g.addColorStop(1, `#${oscuro.getHexString()}`);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);
	ctx.fillStyle = 'rgba(255,255,255,0.10)';
	for (let y = 20; y < H; y += 44) for (let x = (y / 44) % 2 ? 20 : 42; x < W; x += 44) ctx.fillRect(x, y, 6, 6);
	const texto = (e.dato ?? '').toUpperCase();
	let nLineas = 0;
	if (texto && fuentesListas) {
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		const palabras = texto.split(/\s+/);
		// hasta 3 líneas, del tamaño más grande que quepa
		let tam = 132;
		let lineas: string[] = [];
		for (; tam > 40; tam -= 6) {
			ctx.font = `900 ${tam}px InterDisplay`;
			lineas = [];
			let actual = '';
			for (const p of palabras) {
				const prueba = actual ? `${actual} ${p}` : p;
				if (ctx.measureText(prueba).width > W * 0.84 && actual) {
					lineas.push(actual);
					actual = p;
				} else actual = prueba;
			}
			lineas.push(actual);
			if (lineas.length <= 2 && lineas.every((l) => ctx.measureText(l).width <= W * 0.86)) break;
		}
		nLineas = lineas.length;
		const y0 = H * 0.15 - ((lineas.length - 1) * tam * 1.02) / 2 + (lineas.length - 1) * tam * 0.1;
		lineas.forEach((l, i) => {
			ctx.lineWidth = tam * 0.16;
			ctx.strokeStyle = 'rgba(0,0,0,0.35)';
			ctx.lineJoin = 'round';
			ctx.strokeText(l, W / 2, y0 + i * tam * 1.02 + 6);
			ctx.fillStyle = '#FFFFFF';
			ctx.fillText(l, W / 2, y0 + i * tam * 1.02);
		});
	}
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	// el ícono se acomoda según cuántos renglones ocupa el dato
	t.userData.lineas = nLineas;
	return t;
}

const TIERRA = ['#8B5E3C', '#A0703F', '#6DBE45', '#7A4E2D', '#B88A55'];

const Pantalla: React.FC<{e: Escena; i: number; n: number; t: number; sig: Escena | null; fuentesListas: boolean}> = ({e, i, n, t, sig, fuentesListas}) => {
	const [imagen, manija] = useTextura(e.imagen);
	const invalidate = useThree((s) => s.invalidate);
	const soltada = useRef(false);
	const dato = useMemo(() => (e.imagen ? null : texturaDato(e, fuentesListas)), [e, fuentesListas]);
	const tex = imagen ?? dato;
	const icono = useMemo(() => (e.imagen ? null : crearIcono(e.icono)), [e]);
	const dosLineas = ((dato?.userData.lineas as number | undefined) ?? 1) > 1;
	const iconoY = e.dato ? (dosLineas ? 0.16 : 0.36) : 1.15;
	const iconoEsc = e.dato ? (dosLineas ? 0.62 : 0.72) : 1.15;
	const geos = useMemo(
		() => ({
			marco: new THREE.ExtrudeGeometry(rectRedondo(PANT_W, PANT_H, 0.36), {depth: PROF, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 8}),
			aro: new THREE.ShapeGeometry(rectRedondo(PANT_W + 0.34, PANT_H + 0.34, 0.5), 8),
			disp: new THREE.PlaneGeometry(DISP_W, DISP_H),
			bocina: new THREE.ShapeGeometry(rectRedondo(0.7, 0.09, 0.045), 4),
			trozo: new THREE.TetrahedronGeometry(0.16, 0),
		}),
		[],
	);
	const mats = useMemo(
		() => ({
			marco: new THREE.MeshLambertMaterial({color: '#1C2031', flatShading: true}),
			aro: new THREE.MeshBasicMaterial({color: e.color}),
			disp: new THREE.MeshBasicMaterial({color: '#ffffff', fog: false}),
			bocina: new THREE.MeshBasicMaterial({color: '#3A4060'}),
			trozo: new THREE.MeshLambertMaterial({color: '#ffffff', flatShading: true}),
		}),
		[e.color],
	);
	// tierra que salta cuando sale la pantalla del suelo
	const tierra = useMemo(() => {
		const rnd = azar(i * 97 + 13);
		const m = new THREE.InstancedMesh(geos.trozo, mats.trozo, 18);
		const c = new THREE.Color();
		const datos = Array.from({length: 18}, (_, k) => {
			m.setColorAt(k, c.set(TIERRA[k % TIERRA.length]));
			return {x: (rnd() - 0.5) * PANT_W, vx: (rnd() - 0.5) * 3.2, vy: 3 + rnd() * 3.5, vz: 1.2 + rnd() * 2.4, s: 0.6 + rnd() * 0.9, giro: rnd() * 10};
		});
		if (m.instanceColor) m.instanceColor.needsUpdate = true;
		return {m, datos};
	}, [geos, mats, i]);

	useEffect(() => {
		mats.disp.map = tex;
		mats.disp.needsUpdate = true;
		// pide otro dibujo de la escena (así el cuadro no sale con la pantalla en blanco)
		invalidate();
		if (imagen && manija !== null && !soltada.current) {
			soltada.current = true;
			continueRender(manija);
		}
	}, [tex, mats, invalidate, imagen, manija]);

	// ---- tiempos ----
	const sale = i === 0 ? 0.02 : e.inicio - 0.02;
	const kSube = prog(t, sale, sale + 0.6);
	const kVa = sig ? prog(t, sig.inicio + 0.05, sig.inicio + 1.0) : 0;
	const qVa = easeInOutCubic(kVa);
	const ang = anguloEscena(i, n);
	const r = lerp(R_PANTALLA, R_GALERIA, qVa);
	const [x, z] = polar(r, ang);
	const y = lerp(-PANT_H - 1.2, 0, easeOutBack(kSube, 1.5)) + qVa * 0.9 + 0.05 * Math.sin(t * 1.6 + i);
	const esc = lerp(1, 0.74, qVa);
	const tambaleo = 0.07 * Math.sin(t * 13) * (1 - kSube) * (kSube > 0 ? 1 : 0) + 0.015 * Math.sin(t * 1.1 + i * 2);

	// Ken Burns: la imagen se acerca despacio mientras dura la escena
	useLayoutEffect(() => {
		if (!tex) return;
		const img = tex.image as {width?: number; height?: number} | undefined;
		const asp = img?.width && img?.height ? img.width / img.height : 9 / 16;
		const aspD = DISP_W / DISP_H;
		let rx = 1;
		let ry = 1;
		if (asp > aspD) rx = aspD / asp;
		else ry = asp / aspD;
		const zoom = e.imagen ? 1 + 0.13 * prog(t, sale, e.fin + 0.8) : 1;
		rx /= zoom;
		ry /= zoom;
		const panX = e.imagen ? (i % 2 ? 1 : -1) * 0.25 * (1 - rx) * prog(t, sale, e.fin + 0.8) : 0;
		tex.repeat.set(rx, ry);
		tex.offset.set((1 - rx) / 2 + panX, (1 - ry) / 2);
	});

	// partículas de tierra
	useLayoutEffect(() => {
		const o = new THREE.Object3D();
		const tt = t - (sale + 0.08);
		tierra.datos.forEach((d, k) => {
			if (tt < 0 || tt > 1.1) {
				o.scale.setScalar(0);
			} else {
				o.position.set(d.x + d.vx * tt, 0.1 + d.vy * tt - 6.5 * tt * tt, 0.3 + d.vz * tt);
				o.rotation.set(d.giro + tt * 8, d.giro * 2 + tt * 6, 0);
				o.scale.setScalar(Math.max(0, d.s * (1 - tt / 1.1)));
				if (o.position.y < 0) o.scale.setScalar(0);
			}
			o.updateMatrix();
			tierra.m.setMatrixAt(k, o.matrix);
		});
		tierra.m.instanceMatrix.needsUpdate = true;
	});

	if (t < sale) return null;
	return (
		<group position={[x, 0, z]} rotation={[0, ang + Math.PI, 0]}>
			<primitive object={tierra.m} />
			<group position={[0, y, 0]} rotation={[0, 0, tambaleo]} scale={esc}>
				<group position={[0, BASE_Y + PANT_H / 2, 0]}>
					<mesh geometry={geos.aro} material={mats.aro} position={[0, 0, -0.06]} />
					<mesh geometry={geos.marco} material={mats.marco} />
					<mesh geometry={geos.disp} material={mats.disp} position={[0, -0.02, PROF + 0.06]} />
					<mesh geometry={geos.bocina} material={mats.bocina} position={[0, PANT_H / 2 - 0.13, PROF + 0.055]} />
					{icono ? (
						<group
							position={[0, iconoY, PROF + 0.9]}
							rotation={[0.12 * Math.sin(t * 1.7), Math.sin(t * 1.25 + i) * 0.7, 0]}
							scale={iconoEsc * (1 + 0.04 * Math.sin(t * 3)) * easeOutBack(prog(t, sale + 0.25, sale + 0.7), 2)}
						>
							<primitive object={icono} />
						</group>
					) : null}
				</group>
			</group>
		</group>
	);
};

export const Pantallas: React.FC<{props: PropsReel; t: number; fuentesListas: boolean}> = ({props, t, fuentesListas}) => {
	const {escenas} = props;
	return (
		<>
			{escenas.map((e, i) => (
				<Pantalla key={i} e={e} i={i} n={escenas.length} t={t} sig={escenas[i + 1] ?? null} fuentesListas={fuentesListas} />
			))}
		</>
	);
};
