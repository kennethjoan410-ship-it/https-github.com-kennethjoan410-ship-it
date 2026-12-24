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
import {Globo, IconoComentario} from '../../coco/letreros';
import type {Palabra} from '../../tipos';
import {ALTO, ANCHO, FPS} from '../../util';
import {Anios, Boton, Etiquetita, LugarFecha, Pista, Recuerdo, Reloj, Titulo} from '../letreros';
import {armarCamara, poseEn} from './camara';
import {destello} from './escenas/cine';
import {CLIN, COMPRAS, CORRE, DESMAYO, type Ev, FLASHES, GANA, PLAF, SACA, sacarEventos, TAPA, type Tiempos, TOCA, TONG} from './eventos';
import {TIENDAS} from './lugares';
import {crearObra, VUELVE} from './obra';

/* «¿Fue Memo?», caso 3, «El peor falsificador»: junta escenas, cámara, letreros y subtítulos. */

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
const VOCES: Record<string, string> = {I: '#FFD23F', M: '#C7A5FF', E: '#FFB877', H: '#A8F0B4', B: '#8FD0FF'};
const VERDE = '#3EE07B';

export type PropsCaso = {tiempos: Tiempos | null; soloMundo?: boolean; /** resolución del 3D: menos de 1 solo para borradores */ dpr?: number};

export const Caso3: React.FC<PropsCaso> = ({tiempos, soloMundo, dpr = 1}) => {
	const T = tiempos as Tiempos;
	const t0 = useCurrentFrame() / FPS;
	const listas = useFuentes();
	const {E, palabras, cortes} = useMemo(() => {
		const e = sacarEventos(T);
		const ps = T.palabras.map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis, q: p.q})) as (Palabra & {q: string})[];
		return {E: e, palabras: ps, cortes: [e.yEsta - 0.05, e.c2, e.ano - 0.05, e.c2b, e.un - 0.14, e.c3, e.c4, e.c5, e.papel - 0.05, e.c6, e.escribio - 0.05, e.washington - 0.05, e.c7, e.nunca - 0.05, e.misma - 0.42, e.c8, e.busco - 0.18, e.diez - 0.05, e.c9, e.quien - 0.05, e.c10, e.hallan - 0.05, e.c11, e.c12, e.deMas - 0.05, e.c13, e.asi - 0.05, e.perdia + 0.4, e.c14, e.dia - 0.42, e.yUna - 0.05, e.multaUn - 0.14, e.c15, e.conUno - 0.05, e.c16, e.gano - 0.05, e.susBilletes - 0.32, e.c17, e.c18, e.yoNo - 0.05, e.c19, e.conQue - 0.05, e.eh - 0.05, e.sus1 - 0.05, e.sus2 - 0.05, e.c21, e.oQuedas - 0.05, e.fin - VUELVE]};
	}, [T]);
	const cam = armarCamara(poseEn(t0, E));
	/** al final ya se ve otra vez el principio */
	const t = t0 > E.fin - VUELVE ? t0 - E.fin : t0;
	const px = (v: V3) => aPantalla(cam, v);

	const flash = t > E.c16 && t < E.gano ? destello(t, FLASHES(E)) : 0;
	const [corre, para] = CORRE(E);
	/** a qué hora toca cada año: el inverso de cómo corre el calendario */
	const anios = Array.from({length: 11}, (_, i): [number, string] => [corre + ((para - corre) * Math.acos(1 - i / 5)) / Math.PI, `${1938 + i}`]);
	const ps = COMPRAS(E);
	const multa: [string, string, number] = t < E.dia - 0.02 ? ['1 año', 'de cárcel', E.ano1] : t < E.multaUn - 0.02 ? ['1 año y 1 día', 'de cárcel', E.dia] : ['$1', '¡de multa!', E.multaUn];

	const ySub = t < E.c2 ? 1480 : t >= E.memo - 0.1 && t < E.c5 ? 1520 : t >= E.c6 && t < E.c7 ? 1565 : t >= E.conUno - 0.05 && t < E.c16 ? 1400 : t >= E.gano - 0.04 && t < E.c17 ? 1572 : t >= E.sus1 - 0.3 && t < E.c21 ? 1530 : 1460;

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
					{flash > 0.01 ? <AbsoluteFill style={{background: '#FFFDF0', opacity: 0.18 * flash}} /> : null}

					{/* 1. el grito */}
					<Etiqueta t={t} desde={-1} hasta={E.falso - 0.06} texto="¿Fue Memo? · Caso 3" />
					<Onomatopeya t={t} desde={E.falso - 0.04} hasta={E.feisimo - 0.06} x={540} y={270} texto="¡Falso!" tam={210} color="#FF6B5E" tiembla={0.8} />
					<Globo t={t} desde={E.feisimo + 0.34} hasta={E.c2 - 0.02} x={236} y={850} cola={[430, 1080]} tam={84}>
						¡Oye!
					</Globo>

					{/* 2. Nueva York y la ventana */}
					<LugarFecha t={t} desde={E.c2 + 0.02} hasta={E.c2b - 0.02} x={540} y={350} lugar="Nueva York" fecha="1938" cambioFecha={E.ano - 0.02} />
					<Nombre t={t} desde={E.ano + 0.3} hasta={E.c2b - 0.02} x={350} y={1290} nombre="Inspector Niebla" que="entra por donde sea" color="#4A3F9E" />
					<Onomatopeya t={t} desde={TAPA(E)} hasta={E.c2b} x={Math.min(880, px([-1.86, 0.3, 0.5])[0])} y={px([-1.86, 0.78, 0.5])[1]} texto="¡clang!" tam={92} color="#FFFFFF" tiembla={0.6} />
					<Dato t={t} desde={PLAF(E)} hasta={E.c3} x={540} y={350} numero="$1" abajo="¡cada uno!" cambio={E.dolar - 0.02} tam={250} />

					{/* 4. el título */}
					<Titulo t={t} desde={E.memo - 0.03} hasta={E.c5} y={490} caso="Caso 3" nombre="El peor falsificador" />

					{/* 5 a 7. las pistas */}
					<Pista t={t} desde={E.c5 + 0.08} hasta={E.c6 - 0.02} total={3} numero={1} renglones={[[E.papel, 'Papel corriente']]} />
					<Pista t={t} desde={E.c6 + 0.08} hasta={E.c7 - 0.02} total={3} numero={2} renglones={[[E.escribio, 'Decía «WAHSINGTON»'], [E.washington + 0.1, 'Dato real, lo juro']]} />
					<Pista t={t} desde={E.c7 + 0.08} hasta={E.c8 - 0.02} total={3} numero={3} renglones={[[E.nunca, 'Nunca repite tienda']]} />
					{ps.map((e, i) => (
						<Onomatopeya key={i} t={t} desde={e} hasta={e + 0.42} x={px([TIENDAS[i] + 0.44, 1.62, -1.1])[0]} y={px([TIENDAS[i] + 0.44, 1.62, -1.1])[1]} texto="¡clin!" tam={78} color="#FFD23F" />
					))}
					<Onomatopeya t={t} desde={TONG(E)} hasta={E.c8} x={px([8.5, 2.2, -0.4])[0]} y={px([8.5, 2.32, -0.4])[1]} texto="¡Tong!" tam={130} color="#FF9CC2" tiembla={0.7} />

					{/* 8. diez años */}
					<Nota t={t} desde={E.c8 + 0.1} hasta={corre} x={540} y={350} tam={46}>
						Expediente 880
					</Nota>
					<Anios t={t} desde={corre} hasta={E.c9} x={540} y={350} anios={anios} />

					{/* 9. la pregunta */}
					<Nota t={t} desde={E.quien + 0.1} hasta={E.c10} x={540} y={395} tam={64} color={VERDE}>
						Comenta: A, B, C o D
					</Nota>
					<Reloj t={t} desde={E.sospechas + 0.62} hasta={E.c10} x={240} y={590} r={70} />
					<IconoComentario t={t} desde={E.sospechas + 0.5} hasta={E.c10} x={850} y={590} />

					{/* 10 y 11. los niños */}
					<LugarFecha t={t} desde={E.c10 + 0.06} hasta={E.c11 - 0.02} x={540} y={330} lugar="Enero" fecha="1948" cambioFecha={E.ninos} />
					<Globo t={t} desde={E.hallan + 0.42} hasta={E.c11 - 0.02} x={850} y={560} cola={[660, 640]} tam={64}>
						¡Brrr!
					</Globo>
					<Nota t={t} desde={E.c11 + 0.06} hasta={E.c12 - 0.02} x={540} y={350} tam={56}>
						¡Esto pasó de verdad!
					</Nota>

					{/* 12. la puerta */}
					{TOCA(E).map((e, i) => (
						<Onomatopeya key={i} t={t} desde={e} hasta={E.abuelito - 0.2} x={i ? 700 : 400} y={i ? 420 : 340} texto="¡toc!" tam={120} color="#FFFFFF" tiembla={0.5} />
					))}
					<Dato t={t} desde={E.deMas + 0.1} hasta={E.c13 - 0.02} x={540} y={350} numero="73" abajo="años cumplidos" cambio={E.setenta} tam={240} />

					{/* 13. así pagaba */}
					<Recuerdo t={t} desde={E.c13} hasta={E.c14} texto="Así pagaba" y={344} />
					<Onomatopeya t={t} desde={CLIN(E)} hasta={E.asi - 0.1} x={Math.min(870, px([0.95, 1.4, 0.5])[0])} y={px([0.9, 1.78, 0.5])[1]} texto="¡clin!" tam={110} color="#FFD23F" />

					{/* 14 y 15. el juzgado */}
					<Dato t={t} desde={E.ano1 - 0.04} hasta={E.c15 - 0.02} x={540} y={330} numero={multa[0]} abajo={multa[1]} cambio={multa[2]} tam={multa[0].length > 6 ? 150 : 210} />
					<Nota t={t} desde={E.pago} hasta={E.c16 - 0.02} x={540} y={330} tam={46}>
						Multa real, pago de broma
					</Nota>
					<Globo t={t} desde={SACA(E) + 0.2} hasta={E.c16 - 0.02} x={250} y={900} cola={[400, 1010]} tam={70}>
						¡Hola!
					</Globo>
					<Onomatopeya t={t} desde={DESMAYO(E)[1]} hasta={E.c16} x={250} y={1250} texto="¡Pum!" tam={130} color="#FF9CC2" tiembla={0.5} />

					{/* 16. la película */}
					<Nota t={t} desde={E.c16 + 0.1} hasta={E.gano - 0.02} x={540} y={t < E.pelicula + 0.04 ? 330 : 450} tam={52}>
						Película de 1950
					</Nota>
					<Etiquetita t={t} desde={E.gano + 0.06} hasta={E.c17} x={Math.max(170, px([-0.56, 0.3, 1.2])[0])} y={px([-0.56, 0.24, 1.2])[1]} texto="Billetes" color="#2F8F56" />
					<Etiquetita t={t} desde={GANA(E)} hasta={E.c17} x={Math.min(910, px([0.76, 0.3, 1.2])[0])} y={px([0.76, 0.24, 1.2])[1]} texto="Película" color="#C2385A" />

					{/* 17. cerrado… ¿o no? */}
					<Sello t={t} desde={E.cerrado - 0.02} hasta={E.c18} x={540} y={350} texto="Caso cerrado" tam={124} />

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
