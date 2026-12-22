import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Chispa} from '../mundo/Chispa';
import type {Escena, Palabra, PropsReel} from '../tipos';
import {Subtitulos} from '../ui/Subtitulos';
import {Titular} from '../ui/Titular';
import {ALTO, ANCHO, clamp, easeInOutSine, FPS, lerp, prog} from '../util';
import {MESA_DER, MESA_IZQ} from './artificios';
import type {V3} from './base';
import {aPantalla, armarCamara, poseEn} from './camara';
import {ajusteChispa} from './elenco';
import {ALTO_FRUTO, CENTRO} from './fruto';
import {Contador, Globo, Hojas, IconoComentario, Iris, Ola, Opcion, Rayas, Rotulo} from './letreros';
import {delFruto, FRENTE, type Ev} from './lugares';
import {coquitoEn, crearObra, frutoEn, nuezEn, sacarEventos, tamCoquito, type Tiempos} from './obra';

/* "Así nace un coco": junta el mundo 3D, a Chispa, los letreros y los subtítulos. */

const Y_TITULAR = 150;
const Y_SUBTITULOS = 1118;

let fuentes: Promise<void> | null = null;
function cargarFuentes() {
	if (!fuentes)
		fuentes = Promise.all([
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Black.otf')})`, {weight: '900'}).load(),
			new FontFace('InterDisplay', `url(${staticFile('fuentes/InterDisplay-Bold.otf')})`, {weight: '700'}).load(),
		]).then((fs) => fs.forEach((f) => document.fonts.add(f)));
	return fuentes;
}

const Escenario: React.FC<{t: number; E: Ev; T: Tiempos; cam: THREE.PerspectiveCamera; lisa: THREE.PerspectiveCamera}> = ({t, E, T, cam, lisa}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	const obra = useMemo(() => crearObra(), []);
	useLayoutEffect(() => {
		scene.fog = obra.niebla;
		camera.position.copy(cam.position);
		camera.quaternion.copy(cam.quaternion);
		camera.fov = cam.fov;
		camera.near = cam.near;
		camera.far = cam.far;
		camera.view = cam.view ? {...cam.view} : null;
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		obra.actualizar(t, E, T, cam, lisa);
	});
	return <primitive object={obra.raiz} />;
};

/** número que va subiendo por pasos: [segundo, valor] */
const porPasos = (t: number, xs: [number, number][]) => {
	let i = 0;
	for (let k = 0; k < xs.length; k++) if (t >= xs[k][0]) i = k;
	return {valor: xs[i][1], cambio: xs[i][0]};
};

export type PropsCoco = {tiempos: Tiempos | null; soloMundo?: boolean};

export const Coco: React.FC<PropsCoco> = ({tiempos, soloMundo}) => {
	const T = tiempos as Tiempos;
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const [listas, setListas] = useState(false);
	const [handle] = useState(() => delayRender('Cargando fuentes'));
	useEffect(() => {
		cargarFuentes()
			.then(() => {
				setListas(true);
				continueRender(handle);
			})
			.catch((e) => cancelRender(e));
	}, [handle]);

	const {E, palabras, escenas, chispa} = useMemo(() => {
		const e = sacarEventos(T);
		const ps: Palabra[] = T.palabras.filter((p) => p.q === 'L').map((p) => ({texto: p.texto, inicio: p.inicio, fin: p.fin, escena: p.linea, enfasis: p.enfasis}));
		const s = (inicio: number, fin: number, titular: string, color: string) => ({inicio, fin, titular, color}) as unknown as Escena;
		const es = [
			s(0, e.susto - 0.05, 'Así nace un coco', '#FFD23F'),
			s(e.susto - 0.05, e.s2 + 0.1, '', '#FFD23F'),
			s(e.s2 + 0.1, e.crece1 - 0.05, 'Todo empieza aquí', '#FFE98A'),
			s(e.crece1 - 0.05, e.abre1, '¡Crece!', '#8BD450'),
			s(e.abre1, e.siete - 0.15, 'Se llena de agua', '#4FC6FF'),
			s(e.siete - 0.15, e.cierra1, 'Sale la carne', '#FFF6E0'),
			s(e.cierra1, e.ayno - 0.15, 'Ya está listo', '#C98A4B'),
			s(e.ayno - 0.15, e.pum + 0.05, '', '#FF8A3D'),
			s(e.pum + 0.05, e.auch - 0.05, '¡Pum!', '#FF5D5D'),
			s(e.auch - 0.05, e.ola1 + 0.1, '', '#FF5D5D'),
			s(e.ola1 + 0.1, e.gaviota - 0.4, 'De viaje por el mar', '#2FC4D6'),
			s(e.gaviota - 0.4, e.ola2 + 0.1, '', '#2FC4D6'),
			s(e.ola2 + 0.1, e.ojo - 0.15, '¡Tierra a la vista!', '#F5C76B'),
			s(e.ojo - 0.15, e.s8 + 0.05, 'El ojo suave', '#3EE07B'),
			s(e.s8 + 0.05, e.rico - 0.05, 'Adentro del coco', '#F5D76E'),
			s(e.rico - 0.05, e.cierra2 - 0.05, '', '#F5D76E'),
			s(e.cierra2 - 0.05, e.rompe - 0.02, 'A romper la cáscara', '#FF8A3D'),
			s(e.rompe - 0.02, e.s10, '', '#8BD450'),
			s(e.s10, e.hola - 0.05, 'Otra palmera', '#3EE07B'),
			s(e.hola - 0.05, e.s11 - 0.1, '', '#3EE07B'),
			s(e.s11 - 0.1, e.oigan - 0.05, '¿Agua o carne?', '#FF5D8F'),
			s(e.oigan - 0.05, T.duracion + 2, '', '#FF5D8F'),
		];
		const c: PropsReel = {duracion: T.duracion, paleta: 'dia', escenas: [{inicio: 0, fin: T.duracion, vozInicio: -9, vozFin: 0, texto: '', titular: '', imagen: null, icono: null, dato: null, color: '#fff', gesto: 'normal'}], palabras: ps, boca: T.bocaL, semilla: 7};
		return {E: e, palabras: ps, escenas: es, chispa: c};
	}, [T]);

	const cam = armarCamara(poseEn(t, E, T));
	const lisa = armarCamara(poseEn(t, E, T, true));
	const aj = ajusteChispa(t, E, T, cam, lisa);
	const px = (v: V3) => aPantalla(cam, v);
	const f = frutoEn(t, E, T);
	const n = nuezEn(t, E, T);
	const enF = (p: V3): [number, number] => (f ? px(delFruto(f, p)) : [540, 700]);
	const enN = (p: V3): [number, number] => (n ? px(delFruto(n, p)) : [540, 700]);
	const L = (id: string) => T.lineas.find((l) => l.id === id)!;

	const mes = porPasos(t, [[0, 1], [E.crece1, 2], [E.crece2, 4], [E.crece3, 6], [E.siete, 7], [E.carne0 + 0.25, 8], [E.carne0 + 0.65, 9], [E.carne1 - 0.2, 10], [E.blanca - 0.1, 11], [E.blanca + 0.28, 12]]);
	const kd = easeInOutSine(prog(t, E.viaje0 - 0.05, E.viaje1 + 0.05));
	const dia = Math.round(lerp(1, 110, kd));
	const kd2 = easeInOutSine(prog(t, E.tarda - 0.05, E.dosmeses + 0.35));
	const dia2 = Math.round(lerp(1, 60, kd2));
	const flash = (e: number, a: number, d: number) => (t >= e && t < e + d ? a * (1 - (t - e) / d) : 0);
	const luz = Math.max(flash(E.pum, 0.55, 0.13), flash(E.rompe, 0.5, 0.15), flash(E.trueno, 0.55, 0.09), flash(E.trueno + 0.13, 0.4, 0.16), flash(E.abre1, 0.35, 0.1), flash(E.cierra1 + 0.2, 0.18, 0.08));
	const mIzq = px([MESA_IZQ[0], MESA_IZQ[1] + 0.13, MESA_IZQ[2] + 0.27]);
	const mDer = px([MESA_DER[0], MESA_DER[1] + 0.13, MESA_DER[2] + 0.27]);
	// al pedir el comentario, los dos letreros suben y se achican para no topar con "¡COMENTA!"
	const kc = easeInOutSine(prog(t, E.comenta - 0.16, E.comenta + 0.04));
	// en la toma de lejos el grito va a un lado del coco y cae junto con él
	const lejos = t >= E.pum - 0.5;
	const yGrito = lejos ? clamp(enF([0, 0.05, 0.2])[1], 250, 900) : 250;
	// la punta del globo llega a la coronilla, sin tapar el ojo de arriba
	const colaGrito: [number, number] = lejos ? [enF([-0.4, 0.02, 0.2])[0] + 4, enF([-0.4, 0.02, 0.2])[1]] : [clamp(enF([0, 0.5, 0.3])[0], 300, 780), Math.min(yGrito + 150, Math.max(yGrito + 98, enF([0, ALTO_FRUTO, 0.1])[1] + 14))];
	const hablaCoco = T.lineas.some((l) => l.q === 'C' && t > l.inicio - 0.03 && t < l.fin);

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<ThreeCanvas width={ANCHO} height={ALTO} flat dpr={1} shadows="percentage" gl={{antialias: true, powerPreference: 'high-performance'}}>
				<Escenario t={t} E={E} T={T} cam={cam} lisa={lisa} />
				{aj ? <Chispa props={chispa} frame={frame} camara={[cam.position.x, cam.position.y, cam.position.z]} ajuste={aj} /> : null}
			</ThreeCanvas>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.26) 100%)'}} />
			<Rayas t={t} desde={E.cae + 0.03} hasta={E.pum - 0.5} />
			{luz > 0 ? <AbsoluteFill style={{backgroundColor: '#FFFFFF', opacity: luz}} /> : null}
			{listas && !soloMundo ? (
				<>
					{/* nombres de las partes */}
					<Rotulo t={t} desde={E.boton - 0.03} hasta={E.crece1 + 0.12} texto="Botón" color="#FFE98A" x={238} y={395} punto={enF([-0.3, 0.3, 0.3])} />
					<Rotulo t={t} desde={E.agua1 - 0.06} hasta={E.siete - 0.02} texto="Agua" color="#7FDCF8" x={190} y={985} punto={enF([-0.12, CENTRO[1] - 0.12, 0])} />
					<Rotulo t={t} desde={E.carne1 - 0.06} hasta={E.cierra1 - 0.02} texto="Carne" color="#FFFFFF" x={190} y={985} punto={enF([-0.12, CENTRO[1] - 0.29, 0])} />
					<Rotulo t={t} desde={E.suave - 0.04} hasta={E.asoma - 0.12} texto="¡Por aquí!" color="#3EE07B" x={238} y={330} punto={enF([FRENTE[0] - 0.09, FRENTE[1] + 0.05, FRENTE[2]])} />
					<Rotulo t={t} desde={E.esponja - 0.05} hasta={E.rico - 0.12} texto="Esponja" color="#FFE27A" x={858} y={352} punto={enF([0.07, CENTRO[1] + 0.2, 0.14])} />
					<Rotulo t={t} desde={E.agua2 - 0.05} hasta={E.come + 0.02} texto="Agua" color="#7FDCF8" x={170} y={985} punto={enF([-0.16, CENTRO[1] - 0.2, 0])} />
					<Rotulo t={t} desde={E.carne2 - 0.05} hasta={E.rico - 0.02} texto="Carne" color="#FFFFFF" x={905} y={985} punto={enF([0.285, CENTRO[1] - 0.14, 0])} />
					<Rotulo t={t} desde={E.rompe + 0.32} hasta={E.tarda + 0.1} texto="¡El brote!" color="#8BE86B" x={235} y={390} punto={enF([-0.02, 0.8, 0.46])} />
					{/* contadores */}
					<Contador t={t} desde={E.crece1 - 0.2} hasta={E.ayno - 0.05} nombre="Mes" valor={mes.valor} cambio={mes.cambio} color="#8BD450" x={930} y={345} />
					<Contador t={t} desde={E.viaje0 - 0.12} hasta={E.llegamos - 0.02} nombre="Día" valor={dia} cambio={kd >= 1 ? E.viaje1 + 0.05 : t} color="#4FD3E4" nota="coco silvestre" x={905} y={420} />
					<Contador t={t} desde={E.tarda - 0.08} hasta={E.naci + 0.02} nombre="Día" valor={dia2} cambio={kd2 >= 1 ? E.dosmeses + 0.35 : t} color="#FFD23F" x={915} y={360} />
					{/* lo que dice el coco */}
					<Globo t={t} desde={E.susto + 0.02} hasta={L('porunojo').fin + 0.02} x={545} y={180} cola={[enN([0.05, 0.5, 0.2])[0], Math.max(290, enN([0.05, 0.5, 0.2])[1] - 26)]} tam={82} grito={t > E.susto + 0.55}>
						¿¡Por un <span style={{color: '#E0263C'}}>OJO</span>!?
					</Globo>
					<Globo t={t} desde={E.ayno} hasta={E.cae - 0.06} x={330} y={330} cola={[enF([-0.2, 0.3, 0.3])[0] - 20, enF([-0.2, 0.3, 0.3])[1] - 30]} tam={88}>
						Ay, no…
					</Globo>
					<Globo t={t} desde={E.cae} hasta={E.pum - 0.02} x={lejos ? 252 : 540} y={yGrito} cola={colaGrito} tam={lejos ? 63 : 104} grito>
						<span style={{color: '#E0263C'}}>¡AAAAAAH!</span>
					</Globo>
					<Globo t={t} desde={E.auch} hasta={E.ola1 + 0.04} x={545} y={210} cola={[enF([0.05, 0.55, 0.2])[0], enF([0.05, 0.7, 0.2])[1] - 10]} tam={82}>
						¡Auch!{t >= E.micoco - 0.25 ? <> ¡Mi <span style={{color: '#A5622A'}}>coco</span>!</> : null}
					</Globo>
					<Globo t={t} desde={E.llegamos} hasta={E.ola2 + 0.05} x={296} y={300} cola={[enF([-0.3, 0.36, 0.3])[0], enF([-0.3, 0.42, 0.3])[1]]} tam={68}>
						¿Ya<br />llegamos?
					</Globo>
					<Globo t={t} desde={E.rico + 0.02} hasta={L('rico').fin + 0.02} x={540} y={1095} cola={[enF([-0.02, CENTRO[1] - 0.02, 0.2])[0], enF([-0.02, CENTRO[1] - 0.13, 0.2])[1]]} tam={86}>
						Mmm… ¡qué <span style={{color: '#D98A00'}}>rico</span>!
					</Globo>
					<Globo t={t} desde={E.naci} hasta={L('naci').fin + 0.05} x={380} y={1238} cola={[enF([-0.04, -0.2, 0.4])[0], enF([-0.04, -0.34, 0.4])[1]]} tam={t < E.yanaci - 0.3 ? 118 : 128} grito={t > E.yanaci - 0.3}>
						{t < E.yanaci - 0.3 ? '¡Nací!' : <span style={{color: '#1F9E45'}}>¡Ya nací!</span>}
					</Globo>
					{[0, 1, 2].map((i) => {
						const q = coquitoEn(i, t);
						const c = px([q[0], q[1] + 0.6 * tamCoquito(i), q[2]]);
						return (
							<Globo key={i} t={t} desde={E.hola - 0.03 + i * 0.05} hasta={E.s11 - 0.02} x={clamp(c[0] + (i - 1) * 24, 186, 894)} y={c[1] - (i === 1 ? 92 : 84)} cola={[c[0], c[1] + 6]} tam={i === 1 ? 76 : 62}>
								¡Hola!
							</Globo>
						);
					})}
					<Globo t={t} desde={E.oigan} hasta={L('nocoman').fin + 0.03} x={540} y={185} cola={[enN([0.05, 0.5, 0.2])[0], Math.max(300, enN([0.05, 0.5, 0.2])[1] - 24)]} tam={84} grito={t > E.oigan + 0.6}>
						{t < E.oigan + 0.56 ? '¡Oigan!' : <>¡A mí <span style={{color: '#E0263C'}}>NO</span> me coman!</>}
					</Globo>
					{/* la pregunta */}
					<Opcion t={t} desde={E.agua3 - 0.06} hasta={E.huye + 0.4} x={clamp(mIzq[0], 160, 420)} y={mIzq[1] - 66 * kc} ver={prog(mIzq[0], -30, 60) * (1 - 0.1 * kc)} texto="Agua" color="#7FDCF8" tipo="agua" />
					<Opcion t={t} desde={E.carne3 - 0.06} hasta={E.huye + 0.4} x={clamp(mDer[0], 660, 908)} y={mDer[1] - 66 * kc} ver={(1 - prog(mDer[0], 1020, 1110)) * (1 - 0.1 * kc)} texto="Carne" color="#FFE27A" tipo="carne" />
					<IconoComentario t={t} desde={E.comenta - 0.02} hasta={E.huye + 0.62} x={540} y={265} />
					<Titular escenas={escenas} t={t} y={Y_TITULAR} />
					{hablaCoco ? null : <Subtitulos palabras={palabras} t={t} y={Y_SUBTITULOS} />}
				</>
			) : null}
			<Ola t={t} tc={E.ola1 + 0.12} />
			<Ola t={t} tc={E.ola2 + 0.12} lado={-1} />
			<Iris t={t} tc={E.s8} centro={t < E.s8 ? enF(FRENTE) : [540, 690]} />
			<Hojas t={t} tc={E.s11} />
		</AbsoluteFill>
	);
};
