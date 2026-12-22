import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from '../coco/base';
import {Globo, IconoComentario} from '../coco/letreros';
import type {Palabra} from '../tipos';
import {ALTO, ANCHO, easeInOutCubic, FPS, lerp, prog} from '../util';
import {armarCamara, poseEn} from './camara';
import {aPantalla} from './camaraFija';
import {asaltos, camarasEn, crearObra, PUNTOS} from './escenas';
import {PANTALLA, PISO2} from './escenarios';
import {type Ev, sacarEventos, type Tiempos} from './eventos';
import {useFuentes} from './Fichas';
import {Bandera, Dato, Lupa, LupaFajo, Marcador, Nombre, Nota, Pum, Riin, Sello, Subtitulos, TintaEnVidrio} from './letreros';

/* "¿Por qué ya casi nadie puede robar un banco?": junta los lugares, el elenco, los letreros y los subtítulos. */

const Escenario: React.FC<{t: number; E: Ev; T: Tiempos; cam: THREE.PerspectiveCamera}> = ({t, E, T, cam}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const obra = useMemo(() => crearObra(T, E), [T, E]);
	useLayoutEffect(() => {
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		scene.fog = obra.actualizar(t, cam);
	});
	return <primitive object={obra.raiz} />;
};

const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TEAL = '#1F7F7C';
const MORADO = '#7D52CC';

export type PropsBanco = {tiempos: Tiempos | null; soloMundo?: boolean};

export const Banco: React.FC<PropsBanco> = ({tiempos, soloMundo}) => {
	const T = tiempos as Tiempos;
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const listas = useFuentes();
	const {E, palabras, cortes} = useMemo(() => {
		const e = sacarEventos(T);
		// lo que dice el que llama va en su globo, no en los subtítulos
		const ps = T.palabras.filter((p) => p.q !== 'D').map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis, q: p.q})) as (Palabra & {q: string})[];
		return {E: e, palabras: ps, cortes: [e.c2, e.c3, e.c4, e.c5, e.c6, e.c7, e.c8, e.c9, e.fin - 0.38]};
	}, [T]);
	const cam = armarCamara(poseEn(t, E));
	const px = (v: V3) => aPantalla(cam, v);
	const pts = PUNTOS(E);
	const nb = pts.filter((p) => t >= p).length;
	const pasos: [number, string][] = [[E.paso1 + 0.25, 'Paso 1: que nadie me vea'], [E.paso2 + 0.25, 'Paso 2: que nadie avise'], [E.paso3 + 0.25, 'Paso 3: la caja fuerte'], [E.c5 + 0.15, 'Plan B: agarrar y correr'], [E.escondo + 0.1, 'Plan C: esconderse']];
	const paso = [...pasos].reverse().find(([x]) => t >= x);
	const flash = (e: number, a: number, d: number) => (t >= e && t < e + d ? a * (1 - (t - e) / d) : 0);
	const luz = Math.max(flash(E.pum, 0.45, 0.12), flash(E.cero + 0.02, 0.35, 0.12));
	const ySub = t < E.cada - 0.08 ? 1420 : t < E.c3 ? 1500 : t >= E.aviso - 0.1 && t < E.policia - 0.06 ? 1505 : t >= E.c7 && t < E.c8 ? 1490 : t > E.finLlamada && t < E.robaron - 0.1 ? 1010 : t > E.otro - 0.1 && t < E.hola - 0.1 ? 1505 : 1450;
	const boca = px([0.05, 1.42, 2.5]);
	const lupa = px([-1.43, 0.47, -1.7]);
	const rLupa = 0.42 * Math.abs(px([-1.43 + 1, 0.47, -1.7])[0] - lupa[0]);
	const bote = px([0, 0.72, 0.44]);
	const rBote = Math.max(222, 0.39 * Math.abs(px([1, 0.72, 0.44])[0] - bote[0]));
	const des = px([-0.42, PISO2 + 1.32, -0.72]);
	const n97 = Math.round(camarasEn(t, E));
	const nAsaltos = asaltos(t, E);
	const kd = easeInOutCubic(prog(t, E.cero - 0.3, E.cero - 0.04));
	const fono = px([-1, 1.5, -1.3]);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true, powerPreference: 'high-performance'}}>
					<Escenario t={t} E={E} T={T} cam={cam} />
				</ThreeCanvas>
			) : null}
			{soloMundo || !listas ? null : (
				<>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(20,8,20,0.36) 100%)'}} />
					<TintaEnVidrio t={t} desde={E.pum} hasta={E.dinero + 0.3} />

					{/* 1. gancho */}
					<Globo t={t} desde={E.grito - 0.62} hasta={E.cola + 0.02} x={548} y={300} cola={[boca[0] + 40, Math.min(boca[1] - 170, 640)]} tam={92} grito>
						¡Esto es un
						<br />
						<span style={{color: '#E0263C', fontSize: 128}}>asalto!</span>
					</Globo>
					<Nombre t={t} desde={E.cola + 0.12} hasta={E.hoy - 0.12} x={px([-1.12, 1.62, 2.15])[0] + 50} y={px([-1.12, 1.62, 2.15])[1] - 20} nombre="Doña Tencha" que="clienta brava" color="#D9577E" />
					<Nombre t={t} desde={E.hoy + 0.4} hasta={E.casi - 0.02} x={540} y={385} nombre="Goyo" que="el guardia" color="#2F57B8" />
					<Sello t={t} desde={E.imposible - 0.02} hasta={E.mira + 0.02} x={540} y={420} texto="Imposible" tam={150} />

					{/* marcador de futbol */}
					<Marcador t={t} desde={E.mira + 0.25} hasta={E.c7 + 0.1} a={{nombre: 'Banco', color: TEAL, puntos: nb, cambio: nb ? pts[nb - 1] + 0.12 : -9}} b={{nombre: 'Memo', color: MORADO, puntos: 0, cambio: -9}} chip={paso ? {texto: paso[1], desde: paso[0]} : undefined} />

					{/* 2. cámaras */}
					<Nombre t={t} desde={E.paso1 + 0.45} hasta={E.vea - 0.12} x={540} y={470} nombre="Memo" que="ladrón… de los malos" color={MORADO} />
					<Dato t={t} desde={E.cada + 0.35} hasta={E.c3} x={800} y={1235} numero={String(n97)} abajo="de cada 100" fuente="tenían cámaras · FBI, EE. UU., 2023" cambio={E.camaras - 0.05} tam={200} />

					{/* 3. el botón */}
					<Nombre t={t} desde={E.billetes + 0.1} hasta={E.mijo + 0.1} x={700} y={470} nombre="Doña Chelo" que="la cajera" color="#1DA69B" />
					<Lupa t={t} desde={E.aviso + 0.22} hasta={E.policia - 0.06} x={lupa[0]} y={lupa[1]} r={rLupa} aprieta={E.boton + 0.02} />
					<Nombre t={t} desde={E.policia + 0.22} hasta={E.nosuena - 0.06} x={300} y={470} nombre="Paz y Galleta" que="la policía" color="#2F57B8" />
					<Nota t={t} desde={E.nosuena + 0.1} hasta={E.c4} x={540} y={1300} tam={52} color="#7FC0FF">
						Alarma silenciosa
					</Nota>

					{/* 4. la bóveda */}
					<Nombre t={t} desde={E.nopuedo + 0.1} hasta={E.reloj - 0.05} x={px([3.55, 2.05, -3.85])[0] - 20} y={px([3.55, 2.05, -3.85])[1] - 60} nombre="Lic. Candado" que="el gerente" color="#3D6FA8" />

					{/* 5. la tinta */}
					<Pum t={t} desde={E.pum} hasta={E.ay + 0.3} x={730} y={520} texto="¡Pum!" tam={170} />
					<Sello t={t} desde={E.nosirve} hasta={E.c6} x={px([0.72, 1.0, 0.7])[0] - 60} y={px([0.72, 1.0, 0.7])[1] - 330} texto="No sirve" tam={128} giro={-10} />
					<Nota t={t} desde={E.uy + 0.5} hasta={E.pum - 0.02} x={540} y={420} color="#FF5D6E">
						Fajo con tinta: lo usan algunos bancos
					</Nota>

					{/* 6. el rastreador */}
					<LupaFajo t={t} desde={E.otro + 0.06} hasta={E.ladra - 0.2} abre={E.trae + 0.02} x={bote[0]} y={bote[1]} r={rBote} />
					<Nota t={t} desde={E.rastreador + 0.25} hasta={E.hola + 0.1} x={540} y={420} color="#FF5D6E">
						Rastreador: lo usan algunos bancos
					</Nota>

					{/* 7. los números */}
					<Nota t={t} desde={E.eeuu + 0.3} hasta={E.nuevemil - 0.06} x={300} y={1040} tam={46} color="#9A70E3">
						Cada globo =
						<br />
						100 asaltos
					</Nota>
					<Dato t={t} desde={E.nuevemil - 0.1} hasta={E.dinamarca - 0.08} x={300} y={lerp(1040, 560, prog(t, E.nuevemil + 0.6, E.nuevemil + 1.8))} numero={miles(nAsaltos)} abajo={nAsaltos >= 9388 ? 'asaltos en 1991' : nAsaltos <= 1263 ? 'asaltos en 2023' : 'asaltos al año'} fuente="bancos de EE. UU. · FBI" cambio={E.mil} tam={164} />
					<Bandera t={t} desde={E.dinamarca + 0.02} hasta={E.c8} x={lerp(540, 215, kd)} y={lerp(420, 300, kd)} escala={lerp(1.25, 0.8, kd)} />
					<Nota t={t} desde={E.cero + 0.16} hasta={E.c8} x={700} y={300} tam={49} color="#FFC93C">
						Año 2000: 221 asaltos
						<br />
						<span style={{color: '#FFD23F'}}>Año 2022: 0</span>
					</Nota>

					{/* 8. la llamada */}
					<Riin t={t} desde={E.c8 + 0.02} hasta={E.llamada + 0.02} x={fono[0] + 40} y={fono[1] - 210} />
					<Nombre t={t} desde={E.llamada + 0.2} hasta={E.finLlamada + 0.02} x={px([-0.42, PISO2 + 0.62, -0.7])[0]} y={px([-0.42, PISO2 + 0.62, -0.7])[1]} nombre="Desconocido" que="el ladrón de hoy" color="#4A5468" />
					<Globo t={t} desde={E.llamada + 0.44} hasta={E.miclave - 0.1} x={t < E.finLlamada ? 540 : 540} y={lerp(330, 285, prog(t, E.finLlamada, E.finLlamada + 0.4))} cola={[des[0] + 30, des[1] - 88]} tam={lerp(62, 50, prog(t, E.finLlamada, E.finLlamada + 0.4))}>
						“Le llamo de su banco.
						<br />
						¿Me da su <span style={{color: '#E0263C'}}>clave</span>?”
					</Globo>
					<Marcador t={t} desde={E.grito2 + 0.05} hasta={E.c9 + 0.02} a={{nombre: 'Memo', color: MORADO, puntos: 0, cambio: -9}} b={{nombre: 'Llamada', color: '#4A5468', puntos: 1, cambio: E.grito2 + 0.3}} />
					<Pum t={t} desde={E.finClave + 0.02} hasta={E.robaron - 0.08} x={px([PANTALLA[0], PANTALLA[1], PANTALLA[2]])[0]} y={px([PANTALLA[0], PANTALLA[1] - 0.7, PANTALLA[2]])[1]} texto="¡Zas!" tam={90} />

					{/* 9. cierre */}
					<Sello t={t} desde={E.tuclave + 0.02} hasta={E.yate - 0.05} x={540} y={400} texto="Nunca la des" tam={118} giro={-4} />
					<IconoComentario t={t} desde={E.comenta - 0.05} hasta={E.fin - 0.4} x={540} y={400} />

					<Subtitulos palabras={palabras} cortes={cortes} t={t} y={ySub} />
					{luz > 0 ? <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${luz})`}} /> : null}
				</>
			)}
		</AbsoluteFill>
	);
};
