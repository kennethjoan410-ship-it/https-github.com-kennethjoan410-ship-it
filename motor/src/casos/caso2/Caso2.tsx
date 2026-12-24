import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type * as THREE from 'three';
import {aPantalla} from '../../banco/camaraFija';
import {useFuentes} from '../../banco/Fichas';
import {Dato, Nombre, Nota, Sello, Subtitulos} from '../../banco/letreros';
import {Etiqueta, Onomatopeya} from '../../carcel/letreros';
import type {V3} from '../../coco/base';
import {Globo, IconoComentario, Rayas} from '../../coco/letreros';
import type {Palabra} from '../../tipos';
import {ALTO, ANCHO, clamp, FPS, prog} from '../../util';
import {Anios, Boton, LugarFecha, Marco, Oscuro, Pista, Recuerdo, Reloj, Titulo} from '../letreros';
import {armarCamara, poseEn} from './camara';
import {destello} from './escenas/foto';
import {type Ev, FLASHES, horaEn, sacarEventos, type Tiempos, TRUENA} from './eventos';
import {crearObra, VUELVE} from './obra';

/* «¿Fue Memo?», caso 2, «La Mona Lisa»: junta escenas, cámara, letreros y subtítulos. */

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
const VOCES: Record<string, string> = {I: '#FFD23F', M: '#C7A5FF', A: '#FFB877', O: '#8FD0FF', F: '#A8F0B4', Z: '#FF9CC2', V: '#8FE6DA'};
const VERDE = '#1E9E4A';

export type PropsCaso = {tiempos: Tiempos | null; soloMundo?: boolean; /** resolución del 3D: menos de 1 solo para borradores */ dpr?: number};

export const Caso2: React.FC<PropsCaso> = ({tiempos, soloMundo, dpr = 1}) => {
	const T = tiempos as Tiempos;
	const t0 = useCurrentFrame() / FPS;
	const listas = useFuentes();
	const {E, palabras, cortes} = useMemo(() => {
		const e = sacarEventos(T);
		const ps = T.palabras.map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis, q: p.q})) as (Palabra & {q: string})[];
		return {E: e, palabras: ps, cortes: [e.c2, e.foto, e.c3, e.c3b, e.cuenta - 0.05, e.c4, e.c5, e.c6, e.conUna - 0.05, e.c7, e.yUn - 0.05, e.c8, e.c9, e.pablo - 0.05, e.c10, e.si - 0.05, e.c11, e.yEra - 0.05, e.c12, e.quien - 0.05, e.c13, e.c13b, e.c14, e.c14b, e.c15, e.c16, e.yLa - 0.05, e.c17, e.c18, e.c19, e.llevas - 0.05, e.eh - 0.05, e.sus1 - 0.05, e.sus2 - 0.05, e.c21, e.oQuedas - 0.05, e.fin - VUELVE]};
	}, [T]);
	const cam = armarCamara(poseEn(t0, E));
	/** al final ya se ve otra vez el principio */
	const t = t0 > E.fin - VUELVE ? t0 - E.fin : t0;
	const px = (v: V3) => aPantalla(cam, v);

	/** mientras pasan las horas, la sala se pone azul y vuelve a amanecer */
	const h = horaEn(t, E);
	const noche = t > E.c3b && t < E.cuenta + 0.4 ? clamp(0.5 - 0.95 * Math.cos((0.05 + h) * Math.PI * 2)) : 0;
	const flash = t > E.foto && t < E.c3 ? destello(t, FLASHES(E)) : 0;
	/** el interrogatorio: solo se ve lo que alumbra la lámpara */
	const oscuro = t > E.c11 && t < E.inocente + 0.2 ? 0.86 * prog(t, E.c11, E.c11 + 0.2) * (1 - prog(t, E.inocente - 0.06, E.inocente + 0.08)) : 0;
	const lampara = px([0.1, 1.05, 0.1]);

	const ySub = t < E.c2 ? 1470 : t >= E.c14 && t < E.c14b ? 1565 : t >= E.memo - 0.1 && t < E.c6 ? 1520 : t >= E.sus1 - 0.3 && t < E.c21 ? 1530 : 1460;

	return (
		<AbsoluteFill style={{backgroundColor: '#1C1A5A'}}>
			{listas ? (
				<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={dpr} shadows="percentage" gl={{antialias: true, powerPreference: 'high-performance'}}>
					<Escenario t={t0} E={E} T={T} cam={cam} />
				</ThreeCanvas>
			) : null}
			{soloMundo || !listas ? null : (
				<>
					{noche > 0.01 ? <AbsoluteFill style={{background: '#4A55C8', mixBlendMode: 'multiply', opacity: 0.62 * noche}} /> : null}
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 58%, rgba(20,8,40,0.36) 100%)'}} />
					{flash > 0.01 ? <AbsoluteFill style={{background: '#FFFDF0', opacity: 0.18 * flash}} /> : null}

					{/* 1. el grito */}
					<Onomatopeya t={t} desde={E.no - 0.04} hasta={E.c2 - 0.02} x={560} y={280} texto="¡No está!" tam={178} color="#FFB877" tiembla={0.8} />
					<Etiqueta t={t} desde={-1} hasta={E.no - 0.06} texto="¿Fue Memo? · Caso 2" />

					{/* 2. el guardia y lo que se imagina */}
					<Recuerdo t={t} desde={E.foto} hasta={E.c3} texto="Lo que él se imagina" />

					{/* 3. París y el día que nadie se dio cuenta */}
					<LugarFecha t={t} desde={E.c3 + 0.02} hasta={E.c3b - 0.02} x={540} y={350} lugar="París" fecha="1911" cambioFecha={E.ano - 0.02} />
					<Nombre t={t} desde={E.ano + 0.36} hasta={E.c3b - 0.02} x={350} y={1260} nombre="Inspector Niebla" que="trae su propia niebla" color="#4A3F9E" />
					<Dato t={t} desde={E.tardo - 0.04} hasta={E.robo - 0.1} x={540} y={350} numero={h > 1.0 ? '+24 h' : `${Math.round(24 * clamp(h))} h`} abajo="sin darse cuenta" cambio={E.dia + 0.1} tam={200} />
					<Onomatopeya t={t} desde={E.c3b + 0.1} hasta={E.cuenta - 0.14} x={px([-0.7, 1.72, 0])[0]} y={px([-0.7, 1.84, 0])[1]} texto="Zzz" tam={84} color="#BFD4FF" tiembla={0.15} />
					<Onomatopeya t={t} desde={E.robo - 0.02} hasta={E.c4} x={540} y={270} texto="¡Un robo!" tam={164} color="#FF9CC2" tiembla={0.7} />

					{/* 5. el título */}
					<Titulo t={t} desde={E.memo - 0.03} hasta={E.c6} y={490} caso="Caso 2" nombre="La Mona Lisa" />

					{/* 6. pista uno */}
					<Pista t={t} desde={E.c6 + 0.12} hasta={E.c7 - 0.02} numero={1} renglones={[[E.vidrio, 'El vidrio, en la escalera'], [E.huella, 'Una huella']]} />

					{/* 7. pista dos */}
					<Pista t={t} desde={E.c7 + 0.12} hasta={E.c8 - 0.02} numero={2} renglones={[[E.puerta, 'Una puerta cerrada'], [E.plomero, 'Un plomero la abrió']]} />
					<Onomatopeya t={t} desde={TRUENA(E)} hasta={E.yUn} x={px([3.05, 1.5, -0.6])[0]} y={px([3.05, 1.72, -0.6])[1]} texto="¡Crac!" tam={120} color="#FFD23F" />

					{/* 8. el plomero */}
					<Nota t={t} desde={E.c8 + 0.1} hasta={E.c9 - 0.02} x={540} y={392} tam={38} color="#A8F0B4">
						Creyó que era un compañero encerrado
					</Nota>

					{/* 9 a 11. Picasso */}
					<AbsoluteFill style={{opacity: 0.4}}>
						<Rayas t={t} desde={E.picasso - 0.05} hasta={E.c10 - 0.02} />
					</AbsoluteFill>
					<Nombre t={t} desde={E.picasso + 0.02} hasta={E.c10} x={540} y={360} nombre="Pablo Picasso" que="pintor" color="#2F7FC4" />
					<Oscuro k={oscuro} x={lampara[0]} y={lampara[1]} r={900} />
					<Sello t={t} desde={E.inocente - 0.02} hasta={E.c12} x={540} y={350} texto="¡Inocente!" tam={136} color={VERDE} />

					{/* 12. la pregunta */}
					<Nota t={t} desde={E.quien + 0.1} hasta={E.c13} x={540} y={395} tam={64} color="#3EE07B">
						Comenta: A, B, C o D
					</Nota>
					<Reloj t={t} desde={E.sospechas + 0.62} hasta={E.c13} x={240} y={590} r={70} />
					<IconoComentario t={t} desde={E.sospechas + 0.5} hasta={E.c13} x={850} y={590} />

					{/* 13. el tren y la venta */}
					<Anios t={t} desde={E.c13 + 0.04} hasta={E.italia - 0.03} x={540} y={350} anios={[[E.c13, '1911'], [E.anos2 + 0.1, '1912'], [E.despues + 0.16, '1913']]} />
					<Nota t={t} desde={E.vender + 0.1} hasta={E.c14} x={540} y={350} tam={52}>
						Pedía 500,000 liras
					</Nota>

					{/* 14. el culpable */}
					<Marco t={t} desde={E.peruggia - 0.04} hasta={E.c14b} />
					<Sello t={t} desde={E.peruggia + 0.2} hasta={E.c14b} x={560} y={400} texto="Culpable" tam={150} />
					<Nombre t={t} desde={E.peruggia} hasta={E.c14b} x={540} y={1385} nombre="Vincenzo Peruggia" que="trabajó en el museo" color="#1F8C8C" />
					<Recuerdo t={t} desde={E.c14b} hasta={E.c15} letrero={E.protegia - 0.1} texto="Tiempo antes…" />
					<Onomatopeya t={t} desde={E.protegia - 0.08} hasta={E.c15} x={790} y={560} texto="toc toc" tam={96} color="#FFFFFF" tiembla={0.5} />

					{/* 15. a su casa */}
					<Nota t={t} desde={E.casa - 0.02} hasta={E.c16} x={540} y={340} tam={38}>
						Se cree que Leonardo la llevó a Francia
					</Nota>

					{/* 16. el baúl */}
					<Dato t={t} desde={E.dos - 0.06} hasta={E.tenia - 0.1} x={540} y={350} numero={t < E.veces - 0.04 ? '1' : '2'} abajo="veces frente a la policía" cambio={E.veces - 0.04} tam={210} />
					<Onomatopeya t={t} desde={E.baul - 0.02} hasta={E.c17} x={540} y={370} texto="¡En un baúl!" tam={150} color="#FFD23F" giro={-4} tiembla={0.4} />
					<Globo t={t} desde={E.baul + 0.06} hasta={E.c17} x={790} y={610} cola={[650, 760]} tam={64}>
						¡Shhh!
					</Globo>

					{/* 17. cerrado… ¿o no? */}
					<Sello t={t} desde={E.cerrado - 0.02} hasta={E.c18} x={540} y={360} texto="Caso cerrado" tam={124} />
					<Onomatopeya t={t} desde={E.camisa} hasta={E.eh} x={px([-0.04, 0.6, 0.3])[0]} y={px([-0.04, 0.6, 0.3])[1]} texto="toc toc" tam={100} color="#FFFFFF" tiembla={0.6} />

					{/* 20. suscríbanse */}
					<Boton t={t} desde={E.sus1 - 0.2} hasta={E.c21} x={520} y={350} aprieta={E.sus1 + 0.34} />

					{/* 21. la amenaza */}
					<Sello t={t} desde={E.sospechoso - 0.02} hasta={E.fin - VUELVE} x={540} y={350} texto="Sospechoso" tam={134} />

					<Subtitulos palabras={palabras} cortes={cortes} t={t < 0 ? 99 : t} y={ySub} colores={VOCES} />
				</>
			)}
		</AbsoluteFill>
	);
};
