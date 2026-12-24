import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type * as THREE from 'three';
import {aPantalla} from '../banco/camaraFija';
import {useFuentes} from '../banco/Fichas';
import {Dato, Marcador, Nombre, Nota, Sello, Subtitulos} from '../banco/letreros';
import type {V3} from '../coco/base';
import {Globo, IconoComentario, Rayas} from '../coco/letreros';
import type {Palabra} from '../tipos';
import {ALTO, ANCHO, clamp, FPS, lerp} from '../util';
import {armarCamara, huyeEn, poseEn} from './camara';
import {RITMO} from './escenas/camion';
import {cuantosEn} from './escenas/mar';
import {COLGADO} from './escenas/muro';
import {type Ev, sacarEventos, type Tiempos} from './eventos';
import {Brasil, Conteo, Electro, Etiqueta, Onomatopeya} from './letreros';
import {crearObra, PUNTOS, VUELVE} from './obra';

/* "¿Por qué ya casi nadie puede escaparse de la cárcel?": junta escenas, cámara, letreros y subtítulos. */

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

const AZUL = '#2F57B8';
const MORADO = '#7D52CC';

export type PropsCarcel = {tiempos: Tiempos | null; soloMundo?: boolean; /** resolución del 3D: menos de 1 solo para borradores */ dpr?: number};

export const Carcel: React.FC<PropsCarcel> = ({tiempos, soloMundo, dpr = 1}) => {
	const T = tiempos as Tiempos;
	const t0 = useCurrentFrame() / FPS;
	const listas = useFuentes();
	const {E, palabras, cortes} = useMemo(() => {
		const e = sacarEventos(T);
		const ps = T.palabras.map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis, q: p.q})) as (Palabra & {q: string})[];
		return {E: e, palabras: ps, cortes: [e.c2, e.c3, e.c4, e.c5, e.c6, e.c6b, e.c7, e.c8, e.c9, e.fin - VUELVE]};
	}, [T]);
	const cam = armarCamara(poseEn(t0, E));
	/** al final ya se ve otra vez el principio */
	const t = t0 > E.fin - VUELVE ? t0 - E.fin : t0;
	const px = (v: V3) => aPantalla(cam, v);
	const pts = PUNTOS(E);
	const nb = pts.filter((p) => t >= p).length;
	const pasos: [number, string][] = [[E.paso1 + 0.25, 'Paso 1: un muñeco en la cama'], [E.paso2 + 0.25, 'Paso 2: en la ropa sucia'], [E.paso3 + 0.25, 'Paso 3: que no haya perros'], [E.paso4 + 0.25, 'Paso 4: nadando'], [E.libre + 0.1, '¿Y si alguien sí se escapa?']];
	const paso = [...pasos].reverse().find(([x]) => t >= x);
	const flash = (e: number, a: number, d: number) => (t >= e && t < e + d ? a * (1 - (t - e) / d) : 0);
	const luz = Math.max(flash(E.cinco + 0.02, 0.35, 0.12), flash(E.zapato, 0.2, 0.1), t0 > E.fin - 1 ? 0.75 * clamp(1 - Math.abs(t0 - (E.fin - VUELVE)) / 0.07) : 0);
	const ySub = t < E.hoy - 0.1 ? 1500 : t >= E.todos - 0.1 && t < E.c3 ? 1510 : t >= E.muneco - 0.08 && t < E.uno - 0.1 ? 1340 : t >= E.dos && t < E.todos ? 1360 : t >= E.aparato && t < E.c4 ? 1450 : t >= E.brasil - 0.1 && t < E.ay1 - 0.14 ? 1400 : t >= E.c5 && t < E.c6 ? 1500 : t >= E.c6b && t < E.c7 ? 1480 : 1450;

	const boca = px([COLGADO.x, 1.1 + 1.45, COLGADO.z]);
	const pico = px([0.72, 1.05, 0.72]);
	const tum = t < E.callate - 0.05 ? px([0.36, 2.12, 0.3]) : px([-1.4, 2.42, 0]);
	const nHombres = Math.round(cuantosEn(t, E));
	const oficial = t > E.nadie - 0.02;
	const latido = (() => {
		const p = ((t - E.oigo) % RITMO) / RITMO;
		return p < 0 ? 0 : p;
	})();

	return (
		<AbsoluteFill style={{backgroundColor: '#1C1A5A'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={dpr} shadows="percentage" gl={{antialias: true, powerPreference: 'high-performance'}}>
					<Escenario t={t0} E={E} T={T} cam={cam} />
				</ThreeCanvas>
			) : null}
			{soloMundo || !listas ? null : (
				<>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(20,8,40,0.36) 100%)'}} />

					{/* 1. gancho */}
					<Globo t={t} desde={-0.24} hasta={E.luz + 0.04} x={846} y={640} cola={[boca[0] + 96, boca[1] + 26]} tam={80} grito>
						¡Ya me
						<br />
						<span style={{color: '#E0263C'}}>escapé</span>!
					</Globo>
					<Etiqueta t={t} desde={-1} hasta={E.hoy - 0.15} texto="Memo, parte 2" />
					<Onomatopeya t={t} desde={E.luz + 0.1} hasta={E.oiga + 0.32} x={Math.min(870, pico[0] + 80)} y={pico[1] - 128} texto="¡Honk!" tam={88} />
					<Nombre t={t} desde={E.oiga + 0.16} hasta={E.jala + 0.62} x={760} y={px([0.02, 4.85, -1.5])[1]} nombre="Don Chucho" que="compañero de celda" color="#E0792B" />
					<Nombre t={t} desde={E.hoy + 0.3} hasta={E.casi - 0.02} x={620} y={330} nombre="Goyo" que="ahora cuida la cárcel" color={AZUL} />
					<Sello t={t} desde={E.imposible - 0.02} hasta={E.mira + 0.02} x={700} y={575} texto="Imposible" tam={128} />

					{/* marcador */}
					<Marcador t={t} desde={E.c2 + 0.08} hasta={E.c8 + 0.05} a={{nombre: 'Cárcel', color: AZUL, puntos: nb, cambio: nb ? pts[nb - 1] + 0.12 : -9}} b={{nombre: 'Memo', color: MORADO, puntos: 0, cambio: -9}} chip={paso ? {texto: paso[1], desde: paso[0]} : undefined} />

					{/* 2. la celda */}
					<Nombre t={t} desde={E.muneco + 0.16} hasta={E.uno - 0.16} x={px([-1.2, 1.5, -0.6])[0] + 60} y={px([-1.2, 1.62, -0.6])[1]} nombre="El Doble" que="igualito a Memo" color={MORADO} />
					<Nombre t={t} desde={E.uno + 0.1} hasta={E.dos + 0.3} x={700} y={500} nombre="Directora Rejas" que="cuenta a todos" color="#1F9C8F" />
					<Nota t={t} desde={E.minimo - 0.1} hasta={E.c3} x={540} y={405} tam={40}>
						Cárceles federales de EE. UU.:
						<br />
						mínimo 5 conteos cada 24 horas
					</Nota>

					{/* 3. la ropa sucia */}
					<Nombre t={t} desde={E.shh + 0.16} hasta={E.oigo + 0.5} x={700} y={455} nombre="Inge Latido" que="oye corazones" color="#D9577E" />
					{t > E.oigo && t < E.aparato - 0.1 ? <Onomatopeya t={t} desde={E.oigo} hasta={E.aparato - 0.1} x={tum[0] + (latido < 0.26 ? -10 : 12)} y={tum[1] + (latido < 0.26 ? -14 : 14)} texto={latido < 0.26 ? '¡Tum' : 'tum!'} color="#FF5D8F" tam={lerp(88, 74, latido)} giro={latido < 0.26 ? -12 : 6} tiembla={0.3} /> : null}
					<Electro t={t} desde={E.aparato + 0.12} hasta={E.c4} x={540} y={488} ritmo={RITMO} inicio={E.oigo} alarma={E.camion} />
					<Nota t={t} desde={E.siente} hasta={E.c4} x={540} y={670} tam={40} color="#FF5D8F">
						Detector de latidos: se usa en cárceles
					</Nota>

					{/* 4. los gansos */}
					<Onomatopeya t={t} desde={E.honk} hasta={E.no + 0.12} x={690} y={560} texto="¡Honk!" tam={180} />
					{([[0.08, 250, 610, 96, -12], [0.24, 800, 560, 112, 8], [0.42, 520, 440, 88, -4], [0.6, 890, 700, 82, 10]] as const).map(([e, x, y, tam, giro], i) => (
						<Onomatopeya key={i} t={t} desde={E.gansos + e} hasta={E.brasil - 0.12} x={x} y={y} texto="¡Honk!" tam={tam} giro={giro} color={i % 2 ? '#FFD23F' : '#FF9A2E'} />
					))}
					<Brasil t={t} desde={E.brasil - 0.02} hasta={E.verdad - 0.08} x={540} y={486} escala={0.95} />
					<Nota t={t} desde={E.cuidan - 0.1} hasta={E.ay1 - 0.14} x={540} y={735} tam={38} color="#1E9E4A">
						Cárcel de São Pedro de Alcântara
						<br />
						<span style={{color: '#C9C4D6', fontSize: 30}}>Reuters, 2023</span>
					</Nota>
					<AbsoluteFill style={{opacity: 0.42}}>
						<Rayas t={t} desde={E.ay1 - 0.1} hasta={E.zapato - 0.1} />
					</AbsoluteFill>
					<Onomatopeya t={t} desde={E.zapato - 0.04} hasta={E.c5} x={px([huyeEn(t, E) + 0.75, 1.5, 0.9])[0]} y={px([huyeEn(t, E) + 0.75, 1.62, 0.9])[1]} texto="¡Ñac!" tam={120} color="#FFD23F" />

					{/* 5. el mar */}
					<Onomatopeya t={t} desde={E.splash} hasta={E.frio + 0.02} x={620} y={620} texto="¡Splash!" tam={140} color="#8FE6F2" />
					<Onomatopeya t={t} desde={E.frio} hasta={E.alcatraz + 0.06} x={640} y={560} texto="Brrrr…" tam={120} color="#A9D8FF" />
					<Conteo t={t} desde={E.intentaron} hasta={E.c6} x={300} y={655} numero={oficial ? 0 : nHombres} arriba={oficial ? 'Oficialmente' : 'Alcatraz'} abajo={oficial ? 'lo lograron' : 'lo intentaron'} golpe={oficial ? E.nadie : E.seis + 0.2} color={oficial ? '#FF5D6E' : '#FFD23F'} />
					<Nota t={t} desde={E.seis + 0.35} hasta={E.c6} x={540} y={425} tam={36} color="#8FE6F2">
						Alcatraz, 1934–1963 · 36 hombres, 14 intentos
					</Nota>

					{/* 6. la playa */}
					<Dato t={t} desde={E.nueve + 0.1} hasta={E.c7 - 0.08} x={540} y={1292} numero="9 de 10" abajo="volvieron en menos de un año" fuente="estudio de 610 fugas en EE. UU." cambio={E.ano} tam={150} />

					{/* 7. el portón */}
					<Sello t={t} desde={E.cinco} hasta={E.c8} x={540} y={474} texto="+5 años" tam={150} />
					<Nota t={t} desde={E.cinco + 0.35} hasta={E.c8} x={540} y={646} tam={38} color="#FF5D6E">
						Ley federal de EE. UU.: hasta 5 años más
					</Nota>

					{/* 8. cierre */}
					<Nota t={t} desde={E.final + 0.5} hasta={E.comenta - 0.06} x={540} y={365} tam={78} color="#C7A5FF">
						¿Memo, parte 3?
					</Nota>
					<IconoComentario t={t} desde={E.comenta - 0.05} hasta={E.suscribe + 0.06} x={540} y={400} />
					<Onomatopeya t={t} desde={E.ganso} hasta={E.c9} x={650} y={500} texto="¡Honk!" tam={190} />

					<Subtitulos palabras={palabras} cortes={cortes} t={t < 0 ? 99 : t} y={ySub} />
					{luz > 0 ? <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${luz})`}} /> : null}
				</>
			)}
		</AbsoluteFill>
	);
};
