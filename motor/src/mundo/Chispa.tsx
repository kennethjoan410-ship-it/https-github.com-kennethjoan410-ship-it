import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {PropsReel} from '../tipos';
import {ALTO_ESCENARIO, azar, clamp, easeOutCubic, escenaEn, FPS, prog} from '../util';

/*
  Chispa: personaje original 2D (una chispita con un copete de fuego).
  Es plano, como dibujo animado, pero vive dentro del mundo 3D y siempre mira a la cámara.
  Todo se dibuja con figuras (sin imágenes), así que se puede cambiar de color o tamaño fácilmente.
*/

const CONTORNO = '#2A1A12';
const ESCALA = 0.7;
const QUIETO = new THREE.Quaternion();

function elipse(rx: number, ry: number, cx = 0, cy = 0, seg = 48) {
	const s = new THREE.Shape();
	s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
	s.autoClose = true;
	return new THREE.ShapeGeometry(s, seg);
}

function gota(w: number, h: number) {
	const s = new THREE.Shape();
	s.moveTo(0, h);
	s.bezierCurveTo(w * 0.18, h * 0.72, w * 0.5, h * 0.58, w * 0.5, w * 0.5);
	s.absarc(0, w * 0.5, w * 0.5, 0, Math.PI, true);
	s.bezierCurveTo(-w * 0.5, h * 0.58, -w * 0.18, h * 0.72, 0, h);
	return new THREE.ShapeGeometry(s, 24);
}

/** brazo que cuelga desde el hombro (0,0) hacia abajo */
function capsula(w: number, h: number) {
	const r = w / 2;
	const s = new THREE.Shape();
	s.moveTo(-r, 0);
	s.lineTo(-r, -h + r);
	s.absarc(0, -h + r, r, Math.PI, 0, false);
	s.lineTo(r, 0);
	s.absarc(0, 0, r, 0, Math.PI, false);
	return new THREE.ShapeGeometry(s, 16);
}

function mediaElipse(rx: number, ry: number) {
	const s = new THREE.Shape();
	s.moveTo(-rx, 0);
	s.absellipse(0, 0, rx, ry, Math.PI, Math.PI * 2, false, 0);
	s.lineTo(-rx, 0);
	return new THREE.ShapeGeometry(s, 24);
}

function degradado(g: THREE.BufferGeometry, abajo: string, arriba: string, y0: number, y1: number) {
	const a = new THREE.Color(abajo);
	const b = new THREE.Color(arriba);
	const p = g.attributes.position;
	const col: number[] = [];
	const c = new THREE.Color();
	for (let i = 0; i < p.count; i++) {
		c.copy(a).lerp(b, clamp((p.getY(i) - y0) / (y1 - y0)));
		col.push(c.r, c.g, c.b);
	}
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	return g;
}

function arcoFeliz() {
	const s = new THREE.Shape();
	s.absarc(0, -0.05, 0.115, 0.12 * Math.PI, 0.88 * Math.PI, false);
	s.absarc(0, -0.05, 0.07, 0.88 * Math.PI, 0.12 * Math.PI, true);
	return new THREE.ShapeGeometry(s, 20);
}

const basico = (color: string, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({color, ...extra});

type Golpe = {t: number; a: number; d: number};

/** Para los videos especiales: poner a Chispa donde sea, con la pose y los accesorios que hagan falta. */
export type AjusteChispa = {
	/** dónde van sus pies */
	pos: [number, number, number];
	escala?: number;
	/** ángulos de los brazos en radianes (si no se dan, usa el gesto de la escena) */
	der?: number;
	izq?: number;
	inclina?: number;
	/** a qué altura está el eje cuando se inclina (0 = los pies) */
	pivote?: number;
	/** salto extra, además de los brinquitos al hablar */
	salto?: number;
	cejas?: number;
	/** giro completo (para ir flotando de frente a la cámara) */
	frente?: THREE.Quaternion;
	ojos?: 'normal' | 'feliz' | 'susto';
	/** abre la boca aunque no esté hablando */
	boca?: number;
	/** brinquitos con cada palabra: 1 normal, 0 nada */
	brincos?: number;
	/** dibujitos encima (gorro, lentes) y detrás del cuerpo */
	encima?: React.ReactNode;
	atras?: React.ReactNode;
	enMano?: React.ReactNode;
};

export const Chispa: React.FC<{props: PropsReel; frame: number; camara: [number, number, number]; ajuste?: AjusteChispa}> = ({props, frame, camara, ajuste: aj}) => {
	const t = frame / FPS;
	const recursos = useMemo(() => {
		const g = {
			cuerpoBorde: elipse(0.69, 0.75, 0, 0.72),
			cuerpo: degradado(elipse(0.64, 0.7, 0, 0.72), '#FFA51F', '#FFD84A', 0.05, 1.4),
			panza: elipse(0.36, 0.28, 0.02, 0.44),
			brilloCuerpo: elipse(0.1, 0.055),
			ojo: elipse(0.088, 0.125),
			brillo1: elipse(0.034, 0.034),
			brillo2: elipse(0.016, 0.016),
			ceja: capsula(0.045, 0.15),
			cachete: elipse(0.1, 0.062),
			boca: mediaElipse(0.16, 0.14),
			lengua: elipse(0.085, 0.045),
			brazo: capsula(0.17, 0.5),
			brazoBorde: capsula(0.26, 0.56),
			pie: elipse(0.18, 0.1),
			pieBorde: elipse(0.23, 0.145),
			gotaGrande: gota(0.4, 0.68),
			gotaChica: gota(0.28, 0.46),
			sombra: elipse(0.75, 0.75),
			feliz: arcoFeliz(),
			ojoSusto: elipse(0.13, 0.165),
			ojoSustoBlanco: elipse(0.105, 0.14),
			pupilaSusto: elipse(0.035, 0.042),
		};
		g.brazoBorde.translate(0, 0.03, 0);
		const m = {
			borde: basico(CONTORNO),
			cuerpo: new THREE.MeshBasicMaterial({vertexColors: true}),
			panza: basico('#FFE9A0', {transparent: true, opacity: 0.85}),
			blanco: basico('#FFFFFF'),
			oscuro: basico(CONTORNO),
			cachete: basico('#FF7E8A', {transparent: true, opacity: 0.6}),
			boca: basico('#6B1A24'),
			lengua: basico('#FF6F7D'),
			brazo: basico('#FFB82E'),
			pie: basico('#F0882A'),
			fuego: basico('#FF7A1A'),
			fuegoCentro: basico('#FFD447'),
			sombra: basico('#000000', {transparent: true, opacity: 0.22, depthWrite: false}),
		};
		// parpadeos y golpes (saltos) calculados una sola vez
		const rnd = azar(props.semilla + 31);
		const parpadeos: number[] = [];
		for (let x = 1.1; x < props.duracion; x += 2.1 + rnd() * 2.2) if (!props.sinParpadeo) parpadeos.push(x);
		const golpes: Golpe[] = [];
		props.escenas.forEach((e) => golpes.push({t: e.vozInicio - 0.05, a: 0.32, d: 0.34}));
		props.palabras.forEach((p) => golpes.push(p.enfasis ? {t: p.inicio - 0.04, a: 0.2, d: 0.26} : {t: p.inicio - 0.02, a: 0.035, d: 0.16}));
		golpes.sort((a, b) => a.t - b.t);
		return {g, m, parpadeos, golpes};
	}, [props]);
	const {g, m, parpadeos, golpes} = recursos;

	// ---- salto + aplastar/estirar ----
	let salto = 0;
	let estirar = 0;
	let aplastar = 0;
	for (const s of golpes) {
		if (t < s.t - 0.1 || t > s.t + s.d + 0.2) continue;
		const u = (t - s.t) / s.d;
		if (u >= 0 && u <= 1) {
			salto = Math.max(salto, s.a * 4 * u * (1 - u));
			estirar = Math.max(estirar, (s.a / 0.32) * 0.09 * Math.sin(Math.PI * Math.min(1, u * 2)) * (u < 0.5 ? 1 : 0));
		}
		const v = (t - (s.t + s.d)) / 0.14;
		if (v >= 0 && v <= 1) aplastar = Math.max(aplastar, (s.a / 0.32) * 0.11 * Math.sin(Math.PI * v));
		const pre = (t - (s.t - 0.08)) / 0.08;
		if (pre >= 0 && pre < 1) aplastar = Math.max(aplastar, (s.a / 0.32) * 0.06 * Math.sin(Math.PI * pre));
	}
	if (aj) {
		const b = aj.brincos ?? 1;
		salto = salto * b + (aj.salto ?? 0);
		estirar *= b;
		aplastar *= b;
	}
	const respira = 0.014 * Math.sin(t * Math.PI * 0.9);
	const sy = 1 + estirar - aplastar + respira;
	const sx = 1 - estirar * 0.6 + aplastar * 0.8 - respira * 0.4;

	// ---- boca ----
	const abre = Math.max(clamp(props.boca[Math.min(props.boca.length - 1, frame)] ?? 0), aj?.boca ?? 0);
	const hablando = clamp(props.boca.slice(Math.max(0, frame - 6), frame + 1).reduce((a, b) => Math.max(a, b), 0) * 1.6);

	// ---- parpadeo ----
	let ojoY = 1;
	for (const p of parpadeos) {
		const k = (t - p) / 0.14;
		if (k >= 0 && k <= 1) ojoY = 1 - 0.9 * Math.sin(Math.PI * k);
	}

	// ---- gestos con los brazos ----
	const i = escenaEn(t, props.escenas);
	const e = props.escenas[i];
	const enEsc = t - e.inicio;
	const balanceo = 0.12 * Math.sin(t * 4.2) * hablando;
	let der = 0.38 + balanceo;
	let izq = -0.38 - balanceo * 0.8;
	let cejas = 0;
	let inclina = 0.05 * Math.sin(t * 2.3) * hablando;
	const entrar = (a: number, b: number) => easeOutCubic(prog(enEsc, a, a + 0.18)) * (1 - easeOutCubic(prog(enEsc, b - 0.18, b)));
	if (e.gesto === 'saludo') {
		const k = entrar(0, 1.6);
		der = der + (2.55 + 0.38 * Math.sin(t * Math.PI * 2 * 2.6) - der) * k;
		cejas = 0.04 * k;
	} else if (e.gesto === 'senala') {
		const k = entrar(0.05, 1.15);
		der = der + (2.15 + 0.06 * Math.sin(t * 9) - der) * k;
		inclina += -0.08 * k;
	} else if (e.gesto === 'brazos') {
		const k = entrar(0, e.fin - e.inicio + 1);
		der = der + (2.65 + 0.2 * Math.sin(t * 7) - der) * k;
		izq = izq + (-2.65 - 0.2 * Math.sin(t * 7 + 1) - izq) * k;
		cejas = 0.05 * k;
	} else if (e.gesto === 'piensa') {
		const k = entrar(0, e.fin - e.inicio);
		der = der + (2.3 - der) * k;
		inclina += 0.1 * k;
	}
	// cejas arriba en las palabras importantes
	for (const p of props.palabras) if (p.enfasis && t >= p.inicio - 0.05 && t <= p.fin + 0.15) cejas = Math.max(cejas, 0.045);

	if (aj) {
		if (aj.der !== undefined) der = aj.der + balanceo * 0.7;
		if (aj.izq !== undefined) izq = aj.izq - balanceo * 0.5;
		inclina += aj.inclina ?? 0;
		cejas += aj.cejas ?? 0;
	}

	const pivote = aj?.pivote ?? 0;

	// ---- mira a la cámara ----
	const giro = aj?.frente ? 0 : aj ? Math.atan2(camara[0] - aj.pos[0], camara[2] - aj.pos[2]) : Math.atan2(camara[0], camara[2]);
	const ojos = aj?.ojos ?? 'normal';
	const z = (k: number) => k * 0.004;
	const fuegoAnim = (k: number) => ({
		sy: 1 + 0.07 * Math.sin(t * 9 + k * 2.1) + 0.04 * Math.sin(t * 15 + k),
		rot: 0.06 * Math.sin(t * 6.5 + k * 1.7),
	});
	const f0 = fuegoAnim(0);
	const f1 = fuegoAnim(1);
	const f2 = fuegoAnim(2);

	return (
		<group position={aj ? aj.pos : [0, ALTO_ESCENARIO + 0.06, 0]} scale={aj?.escala ?? ESCALA} quaternion={aj?.frente ?? QUIETO}>
			{aj?.frente ? null : (
				<mesh geometry={g.sombra} material={m.sombra} rotation={[-Math.PI / 2, 0, 0]} position={[0, aj ? 0.03 : 0.012, 0]} scale={[Math.max(0.2, 1 - salto * 0.8), Math.max(0.1, 0.55 - salto * 0.4), 1]} />
			)}
			<group rotation={[0, giro, 0]}>
				<group position={[pivote * Math.sin(inclina), salto + pivote * (1 - Math.cos(inclina)), 0]} scale={[sx, sy, 1]} rotation={[0, 0, inclina]}>
					{aj?.atras}
					{/* copete de fuego (detrás del cuerpo) */}
					{[
						{x: 0.02, y: 1.12, r: -0.08, gr: true, a: f0},
						{x: -0.27, y: 1.08, r: 0.5, gr: false, a: f1},
						{x: 0.3, y: 1.06, r: -0.58, gr: false, a: f2},
					].map((f, k) => (
						<group key={k} position={[f.x, f.y, z(0)]} rotation={[0, 0, f.r + f.a.rot]} scale={[1, f.a.sy, 1]}>
							<mesh geometry={f.gr ? g.gotaGrande : g.gotaChica} material={m.borde} scale={1.2} position={[0, -0.04, 0]} />
							<mesh geometry={f.gr ? g.gotaGrande : g.gotaChica} material={m.fuego} position={[0, 0, z(1)]} />
							<mesh geometry={f.gr ? g.gotaGrande : g.gotaChica} material={m.fuegoCentro} position={[0, 0.02, z(2)]} scale={0.55} />
						</group>
					))}
					{/* brazos (detrás del cuerpo) */}
					{[
						{x: 0.55, a: der},
						{x: -0.55, a: izq},
					].map((b, k) => (
						<group key={k} position={[b.x, 0.8, z(3)]} rotation={[0, 0, b.a]}>
							<mesh geometry={g.brazoBorde} material={m.borde} />
							<mesh geometry={g.brazo} material={m.brazo} position={[0, 0, z(1)]} />
							{k === 0 ? aj?.enMano : null}
						</group>
					))}
					{/* pies */}
					{[0.24, -0.24].map((x, k) => (
						<group key={k} position={[x, 0.07, z(3)]}>
							<mesh geometry={g.pieBorde} material={m.borde} />
							<mesh geometry={g.pie} material={m.pie} position={[0, 0, z(1)]} />
						</group>
					))}
					{/* cuerpo */}
					<mesh geometry={g.cuerpoBorde} material={m.borde} position={[0, 0, z(6)]} />
					<mesh geometry={g.cuerpo} material={m.cuerpo} position={[0, 0, z(7)]} />
					<mesh geometry={g.panza} material={m.panza} position={[0, 0, z(8)]} />
					<mesh geometry={g.brilloCuerpo} material={m.blanco} position={[-0.34, 1.1, z(8)]} rotation={[0, 0, 0.75]} />
					{/* cara */}
					{[0.21, -0.21].map((x, k) => (
						<group key={k} position={[x, 0.9, z(9)]}>
							{ojos === 'feliz' ? <mesh geometry={g.feliz} material={m.oscuro} /> : null}
							{ojos === 'susto' ? (
								<>
									<mesh geometry={g.ojoSusto} material={m.oscuro} />
									<mesh geometry={g.ojoSustoBlanco} material={m.blanco} position={[0, 0, z(1)]} />
									<mesh geometry={g.pupilaSusto} material={m.oscuro} position={[0, 0, z(2)]} />
								</>
							) : null}
							<group scale={[1, ojoY, 1]} visible={ojos === 'normal'}>
								<mesh geometry={g.ojo} material={m.oscuro} />
								{ojoY > 0.5 ? (
									<>
										<mesh geometry={g.brillo1} material={m.blanco} position={[0.028, 0.045, z(1)]} />
										<mesh geometry={g.brillo2} material={m.blanco} position={[-0.03, -0.045, z(1)]} />
									</>
								) : null}
							</group>
							<mesh geometry={g.ceja} material={m.oscuro} position={[x > 0 ? -0.075 : 0.075, 0.2 + cejas, 0]} rotation={[0, 0, x > 0 ? 1.57 + 0.08 - cejas * 2 : -1.57 - 0.08 + cejas * 2]} />
						</group>
					))}
					{[0.4, -0.4].map((x, k) => (
						<mesh key={k} geometry={g.cachete} material={m.cachete} position={[x, 0.7, z(9)]} />
					))}
					<group position={[0, 0.7, z(10)]} scale={[0.85 + 0.3 * abre, 0.24 + 0.9 * abre, 1]}>
						<mesh geometry={g.boca} material={m.boca} />
						<mesh geometry={g.lengua} material={m.lengua} position={[0, -0.095, z(1)]} />
					</group>
					{aj?.encima ? <group position={[0, 0, z(13)]}>{aj.encima}</group> : null}
				</group>
			</group>
		</group>
	);
};
