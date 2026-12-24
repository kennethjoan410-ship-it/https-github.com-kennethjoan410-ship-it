import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type * as THREE from 'three';
import {aPantalla} from '../banco/camaraFija';
import {useFuentes} from '../banco/Fichas';
import {Dato, Nombre, Nota, Sello, Subtitulos} from '../banco/letreros';
import {Etiqueta, Onomatopeya} from '../carcel/letreros';
import type {V3} from '../coco/base';
import {Globo, IconoComentario, Rayas} from '../coco/letreros';
import type {Palabra} from '../tipos';
import {ALTO, ANCHO, clamp, FPS, prog} from '../util';
import {armarCamara, poseEn} from './camara';
import {type Ev, sacarEventos, type Tiempos} from './eventos';
import {SOMBRA} from './escenas/recamara';
import {Anios, Boton, LugarFecha, Marco, Ojitos, Oscuro, Pista, Recuerdo, Reloj, Titulo} from './letreros';
import {crearObra, VUELVE} from './obra';

/* «¿Fue Memo?», caso 1, «Las joyas de la princesa»: junta escenas, cámara, letreros y subtítulos. */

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

/** color de los subtítulos según quién habla */
const VOCES: Record<string, string> = {I: '#FFD23F', M: '#C7A5FF', P: '#FF9CC2', N: '#8FD0FF', W: '#FFB877', J: '#A8F0B4', K: '#8FE6DA'};
const VINO = '#C2385A';

export type PropsCaso = {tiempos: Tiempos | null; soloMundo?: boolean; /** resolución del 3D: menos de 1 solo para borradores */ dpr?: number};

export const Caso1: React.FC<PropsCaso> = ({tiempos, soloMundo, dpr = 1}) => {
	const T = tiempos as Tiempos;
	const t0 = useCurrentFrame() / FPS;
	const listas = useFuentes();
	const {E, palabras, cortes} = useMemo(() => {
		const e = sacarEventos(T);
		const ps = T.palabras.map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis, q: p.q})) as (Palabra & {q: string})[];
		return {E: e, palabras: ps, cortes: [e.c2, e.c2b, e.c2c, e.yo - 0.05, e.c3, e.c4, e.c5, e.c5b, e.c6, e.c7, e.dicen - 0.05, e.c8, e.tenia - 0.05, e.c9, e.c10, e.c11, e.c12, e.c13, e.c14, e.c15, e.c16, e.memo2 - 0.05, e.eh - 0.05, e.c17, e.c18, e.fin - VUELVE]};
	}, [T]);
	const cam = armarCamara(poseEn(t0, E));
	/** al final ya se ve otra vez el principio */
	const t = t0 > E.fin - VUELVE ? t0 - E.fin : t0;
	const px = (v: V3) => aPantalla(cam, v);

	// ---- lo oscuro de la pista uno: la luz del cerillo se abre poco a poco
	const oscuro = t < E.c4b - 0.14 || t > E.c5 ? 0 : prog(t, E.c4b - 0.14, E.c4b);
	const llama = px([SOMBRA.x + 0.36, 1.42, SOMBRA.z + 0.1]);
	const rLuz = t < E.luz - 0.02 ? 0 : 1180 * Math.min(1, 1.2 * prog(t, E.luz - 0.02, E.luz + 0.12)) * (1 + 0.025 * Math.sin(t * 31) + 0.02 * Math.sin(t * 47));
	const cara = px([SOMBRA.x, 1.62, SOMBRA.z + 0.1]);
	const parpadea = [E.c4b + 0.5, E.propia - 0.06].reduce((q, e) => Math.min(q, clamp(Math.abs(t - e) / 0.07)), 1);

	const ySub = t < E.c2 ? 1440 : t < E.c2b ? 1470 : t >= E.yo - 0.1 && t < E.ami - 0.05 ? 1565 : t >= E.memo - 0.1 && t < E.c4 ? 1520 : t >= E.c13 && t < E.c13b ? 1560 : t >= E.suscribanse - 0.3 && t < E.c17 ? 1540 : 1450;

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

					{/* 1. el grito */}
					<Onomatopeya t={t} desde={-0.24} hasta={E.mis - 0.04} x={560} y={430} texto="¡AAAAH!" tam={210} color="#FF9CC2" tiembla={0.8} />
					<Etiqueta t={t} desde={-1} hasta={E.c2 - 0.02} texto="¿Fue Memo? · Caso 1" />

					{/* 2. el caso */}
					<LugarFecha t={t} desde={E.c2 + 0.02} hasta={E.c2b - 0.02} x={540} y={400} lugar="Bruselas" fecha="1829" cambioFecha={E.ano - 0.02} />
					<Nombre t={t} desde={E.ano + 0.6} hasta={E.c2b - 0.02} x={330} y={1240} nombre="Inspector Niebla" que="trae su propia niebla" color="#4A3F9E" />
					<Dato t={t} desde={E.c2b + 0.06} hasta={E.c2c} x={540} y={345} numero={String(Math.round(75 * prog(t, E.c2b + 0.1, E.joyas75 + 0.1)))} abajo="joyas robadas en una noche" cambio={E.joyas75 + 0.1} tam={220} />
					<Sello t={t} desde={E.sin + 0.34} hasta={E.yo - 0.02} x={540} y={390} texto="Sin rostro" tam={128} color={VINO} />

					{/* 3. el título */}
					<Titulo t={t} desde={E.memo - 0.03} hasta={E.c4} y={490} caso="Caso 1" nombre="Las joyas de la princesa" />

					{/* 4. pista uno */}
					<Oscuro k={oscuro} x={llama[0]} y={llama[1]} r={rLuz} />
					{oscuro > 0.5 && t < E.luz + 0.02 ? <Ojitos x={cara[0]} y={cara[1]} tam={190} mira={[Math.sin((t - E.c4b) * 6.5), 0.1]} abre={parpadea} /> : null}
					<Pista t={t} desde={E.c4 + 0.12} hasta={E.c4b - 0.02} numero={1} renglones={[[E.vidrio, 'Un vidrio roto'], [E.cerillos, 'Cerillos quemados']]} />
					<Nota t={t} desde={E.luz + 0.14} hasta={E.c5} x={540} y={420} tam={42}>
						En 1829 no había focos
					</Nota>

					{/* 5. pista dos */}
					<Pista t={t} desde={E.c5 + 0.12} hasta={E.c5b - 0.02} numero={2} renglones={[[E.huella, 'La huella de un zapato']]} />
					<Nota t={t} desde={E.c5b + 0.2} hasta={E.c6 + 0.02} x={540} y={360} tam={46}>
						Se la probaron a los del palacio
					</Nota>
					<Sello t={t} desde={E.queda + 0.02} hasta={E.soy + 0.1} x={540} y={370} texto="No le queda" tam={120} />
					<Sello t={t} desde={E.inocente - 0.02} hasta={E.c7} x={540} y={330} texto="¡Inocente!" tam={128} color="#1E9E4A" />

					{/* 6. Natalia */}
					<Nombre t={t} desde={E.c7 + 0.14} hasta={E.yoNo - 0.1} x={760} y={430} nombre="Natalia" que="tiene la única llave" color="#2F7FC4" />
					<Globo t={t} desde={E.dicen - 0.02} hasta={E.esposo - 0.06} x={300} y={420} cola={[470, 690]} tam={64}>
						Chisme…
					</Globo>
					<AbsoluteFill style={{opacity: 0.4}}>
						<Rayas t={t} desde={E.esposo - 0.05} hasta={E.c8 - 0.02} />
					</AbsoluteFill>

					{/* 7. el príncipe */}
					<Nombre t={t} desde={E.yoP + 0.1} hasta={E.deudas + 0.3} x={540} y={350} nombre="El príncipe" que="su esposo" color="#C96A1E" />
					<Sello t={t} desde={E.probarlo - 0.02} hasta={E.c9} x={540} y={420} texto="Sin pruebas" tam={128} />
					<Nota t={t} desde={E.probarlo + 0.14} hasta={E.c9} x={540} y={580} tam={38} color="#3EE07B">
						En 1834 su nombre quedó limpio
					</Nota>

					{/* 8. la pregunta */}
					<Nota t={t} desde={E.quien + 0.1} hasta={E.c10} x={540} y={395} tam={64} color="#3EE07B">
						Comenta: A, B, C o D
					</Nota>
					<Reloj t={t} desde={E.sospechas + 0.62} hasta={E.c10} x={240} y={590} r={70} />
					<IconoComentario t={t} desde={E.sospechas + 0.5} hasta={E.c10} x={850} y={590} />

					{/* 9. el viaje */}
					<Anios t={t} desde={E.c10 + 0.04} hasta={E.c11} x={540} y={360} anios={[[E.c10, '1829'], [E.despues - 0.16, '1830'], [E.en - 0.2, '1831']]} />

					{/* 10. el vecino */}
					<Nombre t={t} desde={E.psst + 0.12} hasta={E.enseno} x={t < E.novia - 0.1 ? 330 : 800} y={t < E.novia - 0.1 ? 420 : 470} nombre="Jean" que="testigo" color="#2F9E57" />
					<Onomatopeya t={t} desde={E.psst} hasta={E.novia - 0.06} x={px([0.2, 1.9, -0.9])[0] - 170} y={px([0.2, 1.72, -0.9])[1]} texto="¡Psst!" tam={104} color="#A8F0B4" />
					<Onomatopeya t={t} desde={E.diamantes} hasta={E.c12} x={540} y={400} texto="¡Diamantes!" tam={150} color="#9FF0FF" giro={-4} tiembla={0.4} />

					{/* 11. el paraguas */}
					<Nota t={t} desde={E.c12 + 0.1} hasta={E.paraguas - 0.06} x={540} y={400} tam={46}>
						¿Paraguas… y sin lluvia?
					</Nota>
					<Onomatopeya t={t} desde={E.enUn + 0.02} hasta={E.paraguas - 0.05} x={px([0.05, 0.9, 0.4])[0]} y={px([0.05, 1.05, 0.4])[1]} texto="toc" tam={84} color="#FFFFFF" />
					<Nota t={t} desde={E.hueco} hasta={E.c13 + 0.06} x={540} y={400} tam={46} color="#9FF0FF">
						¡Estaba hueco y lleno de joyas!
					</Nota>

					{/* 12. el culpable */}
					<Marco t={t} desde={E.polari - 0.02} hasta={E.c13b} />
					<Sello t={t} desde={E.polari + 0.2} hasta={E.c13b} x={560} y={420} texto="Culpable" tam={150} />
					<Nombre t={t} desde={E.polari + 0.02} hasta={E.c13b} x={540} y={1400} nombre="Constant Polari" que="el verdadero ladrón" color="#1F8C8C" />
					<Recuerdo t={t} desde={E.c13b} hasta={E.c14} letrero={E.brinco - 0.06} texto="Esa noche…" />
					<Onomatopeya t={t} desde={E.c13b + 0.16} hasta={E.muro} x={px([-1.12, 2.0, 0.1])[0]} y={px([-1.12, 2.06, 0.1])[1]} texto="Zzz" tam={92} color="#BFD4FF" tiembla={0.15} />
					<Onomatopeya t={t} desde={E.muro} hasta={E.c14} x={px([0.4, 2.6, -1])[0]} y={px([0.4, 2.7, -1])[1]} texto="¡Pum!" tam={150} color="#FFD23F" />

					{/* 13. la novia */}
					<Nota t={t} desde={E.c14 + 0.1} hasta={E.c15 - 0.02} x={540} y={290} tam={42} color="#FF8FA8">
						Ella le enseñó los diamantes al vecino
					</Nota>
					<Dato t={t} desde={E.c15 + 0.04} hasta={E.caso - 0.04} x={540} y={400} numero="15 años" abajo="de cárcel, en marzo de 1834" cambio={E.anos} tam={190} />
					<Sello t={t} desde={E.caso - 0.02} hasta={E.c16} x={540} y={430} texto="Caso cerrado" tam={124} />

					{/* 14. la corona */}
					<Onomatopeya t={t} desde={E.corona - 0.02} hasta={E.eh + 0.1} x={540} y={400} texto="¡La corona!" tam={150} color="#FFD23F" giro={-5} tiembla={0.4} />
					<Boton t={t} desde={E.suscribanse - 0.2} hasta={E.c17} x={520} y={350} aprieta={E.suscribanse + 0.34} />

					{/* 15. la amenaza */}
					<Sello t={t} desde={E.sospechoso - 0.02} hasta={E.c18} x={540} y={350} texto="Sospechoso" tam={134} />

					{/* 16. otra vez */}
					<Onomatopeya t={t} desde={E.coronaP} hasta={E.fin} x={540} y={430} texto="¡Mi corona!" tam={150} color="#FF9CC2" tiembla={0.6} />

					<Subtitulos palabras={palabras} cortes={cortes} t={t < 0 ? 99 : t} y={ySub} colores={VOCES} />
				</>
			)}
		</AbsoluteFill>
	);
};
