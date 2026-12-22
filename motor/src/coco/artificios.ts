import * as THREE from 'three';
import {ALTO, ANCHO, easeOutBack, easeOutCubic, easeOutElastic, lerp, prog} from '../util';
import {bola, grupo, lam, meseta, type V3} from './base';
import {crearAro, crearAstillas, crearBarba, crearConfeti, crearFlores, crearLluvia, crearMareo, crearPolvo, crearPuf, crearSalpicon, crearSorbos, Estallido} from './efectos';
import {ALTO_FRUTO, CENTRO, zFruto} from './fruto';
import {delFruto, FRENTE, GANCHO, MAR_OLAS, P1, P2, puntaNueva, type Ev} from './lugares';
import type {Clima, FrutoEn, nuezEn} from './obra';
import {alturaIsla, alturaMar} from './playa';
import {crearAleta, crearBebida, crearCangrejo, crearDestellos, crearGaviota, crearMitad, crearPez, crearSalvavidas, crearTronquito} from './utileria';

/* Todo lo que acompaña: polvo, salpicones, lluvia, animales y cosas. Cada uno en su segundo exacto. */

/** dónde flota Chispa en el mar */
export function flotadorEn(t: number, cam: THREE.PerspectiveCamera): {p: V3; d: number} {
	// cerca de la cámara, abajo a la izquierda, y sube y baja con las olas
	let y = 0;
	let p: V3 = [0, 0, 0];
	const de = cam.position;
	const q = new THREE.Vector3(((278 + 14 * Math.sin(t * 0.9)) / ANCHO) * 2 - 1, 1 - (1618 / ALTO) * 2, 0.5).unproject(cam).sub(de);
	for (let i = 0; i < 4; i++) {
		const k = (y - de.y) / q.y;
		p = [de.x + q.x * k, y, de.z + q.z * k];
		y = 0.35 * alturaMar(p[0], p[2], t, MAR_OLAS);
	}
	const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
	return {p: [p[0], alturaMar(p[0], p[2], t, MAR_OLAS), p[2]], d: new THREE.Vector3(...p).sub(de).dot(f)};
}
/** tamaño de Chispa en el agua para que siempre mida lo mismo en pantalla */
export const escalaFlotador = (cam: THREE.PerspectiveCamera, d: number) => (430 * 2 * d * Math.tan((cam.fov * Math.PI) / 360)) / ALTO / 1.8;
export const MESA_IZQ = P1.a(-0.72, 0, 0.42);
export const MESA_DER = P1.a(0.72, 0, 0.42);
const ALTO_MESA = 0.2;

export function crearArtificios() {
	const polvo = crearPolvo(11);
	const polvo2 = crearPolvo(12);
	const polvo3 = crearPolvo(13);
	const salpicon = crearSalpicon(2, 120);
	const salpPez = [crearSalpicon(5, 34), crearSalpicon(6, 34), crearSalpicon(8, 34), crearSalpicon(9, 34)];
	const salpOjo = crearSalpicon(10, 40);
	const astillas = crearAstillas(3);
	const astillas2 = crearAstillas(23);
	const astillas3 = crearAstillas(24);
	const migas = [0, 1].map((i) => new Estallido({g: bola(1, 0, 0.2, 2), m: lam('#ffffff', {emissive: '#666666'}), n: 16, colores: ['#FFFFFF', '#FFF6E4'], semilla: 40 + i, fuera: [0.3, 1.5], arriba: [0.4, 2.2], grav: 6, roce: 0.5, vida: [0.4, 0.8], tam: [0.06, 0.13], giro: 6}));
	const confeti = crearConfeti();
	const flores = crearFlores();
	const puf = crearPuf(7);
	const pufI = crearPuf(17);
	const pufD = crearPuf(18);
	const verdes = new Estallido({g: new THREE.PlaneGeometry(0.4, 1), m: lam('#ffffff', {side: THREE.DoubleSide}), n: 40, colores: ['#4FA83D', '#8FD855', '#2E8B3D', '#C9D66B'], semilla: 31, fuera: [0.4, 2.4], arriba: [0.6, 3.4], grav: 3, roce: 1.4, vida: [0.8, 1.8], tam: [0.05, 0.12], giro: 8, aleteo: 0.05});
	const aroArena = crearAro('#FFF2CF');
	const aroArena2 = crearAro('#FFF2CF');
	const aros = [0, 1, 2, 3, 4, 5].map(() => crearAro('#FFFFFF'));
	const lluvia = crearLluvia();
	const mareo = crearMareo();
	const barba = crearBarba(zFruto);
	const local = grupo(barba.raiz);
	local.rotation.order = 'YXZ';
	const sorbos = crearSorbos();
	const localRecto = grupo(sorbos.mesh);
	const gaviota = crearGaviota();
	const peces = [crearPez('#FF8A2B', '#FFD9A0'), crearPez('#FFC928', '#FFF1B0'), crearPez('#FF5D8F', '#FFD0DE')];
	const aleta = crearAleta();
	const cangrejo = crearCangrejo();
	const salvavidas = crearSalvavidas();
	const bebida = grupo(crearBebida());
	const mitad = grupo(crearMitad());
	const troncos = [crearTronquito(ALTO_MESA, 0.27), crearTronquito(ALTO_MESA, 0.27)];
	const destellos = crearDestellos(10);
	const raiz = grupo(
		polvo.mesh, polvo2.mesh, polvo3.mesh, salpicon.mesh, ...salpPez.map((s) => s.mesh), salpOjo.mesh, astillas.mesh, astillas2.mesh, astillas3.mesh, ...migas.map((m) => m.mesh), confeti.mesh, flores.mesh, puf.mesh, pufI.mesh, pufD.mesh, verdes.mesh,
		aroArena.o, aroArena2.o, ...aros.map((a) => a.o), lluvia.raiz, mareo.raiz, local, localRecto, gaviota.raiz, ...peces.map((p) => p.raiz), aleta, cangrejo.raiz, salvavidas, bebida, mitad, ...troncos, destellos.raiz,
	);

	return {
		raiz,
		actualizar(t: number, E: Ev, x: {f: FrutoEn | null; n: ReturnType<typeof nuezEn>; clima: Clima; cam: THREE.PerspectiveCamera; /** la misma cámara sin temblores */ lisa: THREE.PerspectiveCamera}) {
			const {f, n, clima, cam} = x;
			const ojo = cam.position;
			const g1 = P1.o[1];
			const g2 = P2.o[1];
			const enPlaya1 = t < E.ola1 + 0.12 || t >= E.s11;
			const enMar = !clima.conIsla;

			// ---- polvo ----
			const u = t > E.fin / 2 ? t - E.fin : t; // el video es un círculo
			if (t < 3 || t > E.regresa) polvo.poner(u + 0.5, P1.a(-0.55, 0.02, 0), 0.42, g1);
			else if (t < E.ola1 + 0.2) polvo.poner(t - E.pum, P1.a(0.3, 0.05, -0.5), 1.05, g1);
			else if (t < E.s11) polvo.poner(t - E.sube + 0.05, P2.a(0, 0.02, -0.35), 0.6, g2);
			else polvo.poner(t - E.huye, P1.a(0.1, 0.02, 0), 0.4, g1);
			if (t < 3) polvo2.poner(t - E.frena + 0.05, P1.a(0.25, 0.02, 0), 0.4, g1);
			else if (t < E.s2 + 0.6) polvo2.poner(t - E.susto - 0.42, P1.a(0, 0.02, 0.1), 0.42, g1);
			else if (t < E.ola1) polvo2.poner(t - E.rebote - 0.1, P1.a(0, 0.03, 0), 0.62, g1);
			else if (t < E.s8) polvo2.poner(t - E.playa + 0.06, P2.a(0, 0.02, 0.1), 0.42, g2);
			else if (t < E.s11) polvo2.poner(t - E.yanaci - 0.44, P2.a(0, 0.02, 0.1), 0.5, g2);
			else polvo2.poner(t - E.oigan - 0.34, P1.a(0, 0.02, 0.1), 0.42, g1);
			polvo3.poner(t - E.naci - 0.36, P2.a(0, 0.02, 0.1), 0.45, g2);
			aroArena.poner(prog(t, E.pum, E.pum + 0.5), P1.a(0.3, 0.07, -0.5), 2.1);
			aroArena2.poner(prog(t, E.rompe, E.rompe + 0.5), P2.a(0, 0.08, 0), 2.0);

			// ---- arriba, en la palmera ----
			flores.poner(t - E.crece1 + 0.05, [GANCHO[0], GANCHO[1] + 0.02, GANCHO[2] - 0.3], 1);
			if (t < E.ola1) verdes.poner(t - E.truena, [GANCHO[0], GANCHO[1] + 0.05, GANCHO[2]], 0.75);
			else if (t < E.sube) verdes.poner(t - E.rompe, P2.a(0, 0.95, 0.4), 0.8);
			else verdes.poner(t - E.arriba - 0.05, puntaNueva(1), 1.5);
			mareo.actualizar(t, f && t > E.pum ? easeOutBack(prog(t, E.pum + 0.12, E.pum + 0.4)) * (1 - prog(t, E.micoco + 0.5, E.micoco + 0.75)) : 0, f ? [f.pos[0], f.pos[1] + 0.63, f.pos[2]] : [0, 0, 0], ojo);

			// ---- mar ----
			const w0 = alturaMar(0, 0, t, MAR_OLAS);
			if (enMar) {
				const q = E.flota - 0.04;
				salpicon.poner(t - q, [0, w0 - 0.05, 0], 0.95, w0 - 0.3);
				aros.forEach((a, i) => {
					if (i < 3) a.poner(prog(t, q + i * 0.16, q + 0.9 + i * 0.16), [0, w0 + 0.03 + i * 0.004, 0], 1.9 - i * 0.2, 0.85);
					else {
						const c = (t * 1.6 + i * 0.37) % 1;
						a.poner(t < q ? c : 0, [0.28 * Math.sin(i * 2.4), w0 + 0.03, 0.28 * Math.cos(i * 2.4)], 0.28, 0.8);
					}
				});
			} else {
				salpicon.poner(t - E.ola2 - 0.18, P2.a(0, 0, 0.6), 0.6, g2);
				aros.forEach((a, i) => a.poner(i < 2 ? prog(t, E.ola2 + 0.15 + i * 0.2, E.ola2 + 0.95 + i * 0.2) : 0, P2.a(0, 0.07, 0.1), 1.25, 0.8));
			}
			const brincoPez = (p: ReturnType<typeof crearPez>, a: number, d: number, de: V3, al: V3, alto: number, s1: Estallido, s2: Estallido) => {
				const k = (t - a) / d;
				p.raiz.visible = enMar && k > -0.05 && k < 1.05;
				const w = (v: V3) => alturaMar(v[0], v[2], t, MAR_OLAS);
				s1.poner(enMar ? t - a : -1, [de[0], w(de), de[2]], 0.5, w(de) - 0.2);
				s2.poner(enMar ? t - a - d : -1, [al[0], w(al), al[2]], 0.5, w(al) - 0.2);
				if (!p.raiz.visible) return;
				const pos = (q: number): V3 => [lerp(de[0], al[0], q), lerp(-0.25, -0.25, q) + alto * 4 * q * (1 - q), lerp(de[2], al[2], q)];
				const c = pos(k);
				const m = pos(k + 0.02);
				p.raiz.position.set(...c);
				const der = al[0] > de[0] ? 1 : -1;
				p.raiz.rotation.set(0, der > 0 ? 0 : Math.PI, Math.atan2(m[1] - c[1], Math.abs(m[0] - c[0])));
				p.raiz.scale.setScalar(1.15);
				p.mover(t);
			};
			brincoPez(peces[0], E.pez1, 0.72, [-1.75, 0, -1.1], [-0.25, 0, -1.3], 1.25, salpPez[0], salpPez[1]);
			brincoPez(peces[1], E.pez2, 0.75, [1.65, 0, -0.9], [0.35, 0, -1.4], 1.35, salpPez[2], salpPez[3]);
			peces[2].raiz.visible = false;
			const ka = prog(t, E.viaje0 + 0.5, E.ola2 + 0.2);
			aleta.visible = enMar && ka > 0 && ka < 1;
			if (aleta.visible) {
				const a = lerp(-1.15, 1.25, ka);
				const r = 3.1;
				const px = Math.sin(a) * r;
				const pz = -Math.cos(a) * r + 0.6;
				aleta.position.set(px, alturaMar(px, pz, t, MAR_OLAS) - 0.02 - 0.3 * (1 - meseta(ka, 0, 0.1, 0.9, 1)), pz);
				aleta.rotation.set(0, -a + 0.1 * Math.sin(t * 3), 0);
				aleta.scale.setScalar(0.85);
			}
			salvavidas.visible = enMar;
			if (enMar) {
				const {p: c, d} = flotadorEn(t, x.lisa);
				const esc = escalaFlotador(x.lisa, d);
				salvavidas.position.set(c[0], c[1] + 0.13 * esc, c[2]);
				salvavidas.rotation.set(0.1 * Math.sin(t * 1.7), t * 0.35, 0.1 * Math.sin(t * 2.1 + 1));
				salvavidas.scale.setScalar(esc * 0.96);
			}
			gaviota.raiz.visible = enMar && t > E.gaviota - 0.75 && !!f;
			if (gaviota.raiz.visible && f) {
				const c = delFruto(f, [0, ALTO_FRUTO * 0.97 + 0.02, 0]);
				const k = prog(t, E.gaviota - 0.75, E.gaviota);
				const q = easeOutCubic(k);
				gaviota.raiz.position.set(lerp(2.3, c[0], q), lerp(2.7, c[1] + 0.225, q) + 0.25 * Math.sin(Math.PI * k), lerp(-1.4, c[2], q));
				gaviota.raiz.rotation.set(0, lerp(-1.4, 0.35, q), 0);
				gaviota.actualizar(t, 1 - prog(t, E.gaviota - 0.02, E.gaviota + 0.2));
			}

			// ---- barba de náufrago ----
			const kb = f?.barba ?? 0;
			local.visible = kb > 0.01 && !!f;
			if (local.visible && f) {
				local.position.set(...f.pos);
				local.rotation.set(...f.rot);
				local.scale.set(...f.esc);
				barba.actualizar(kb, t, f.barbaAgua);
			}
			puf.poner(t - E.afeita, P2.a(0, 0.3, 0.45), 0.85);

			// ---- lluvia ----
			lluvia.actualizar(t, clima.lluvia, P2.a(0, 0, 0.8), (a, b) => Math.max(0, alturaIsla(a, b)));
			salpOjo.poner(t - E.asoma, f && t < E.s8 ? delFruto(f, FRENTE) : [0, -9, 0], 0.26);

			// ---- esponja: gotas y migas ----
			const chupa = meseta(t, E.toma - 0.05, E.toma + 0.12, E.come - 0.05, E.come + 0.1);
			localRecto.visible = chupa > 0.01 && !!f;
			if (localRecto.visible && f) {
				localRecto.position.set(...f.pos);
				localRecto.rotation.set(0, P2.az, 0);
				const alto = 0.03 + 0.27 * f.e.esponja;
				const yb = CENTRO[1] + 0.346 - alto * 1.55;
				const l = f.rot[2];
				sorbos.actualizar(t, chupa, CENTRO[1] * Math.cos(l) + lerp(-0.34, 0.31, f.e.agua), [-yb * Math.sin(l), yb * Math.cos(l), 0.17]);
			} else sorbos.mesh.visible = false;
			const bocaE = f ? delFruto(f, [0, CENTRO[1] + 0.02, 0.18]) : ([0, -9, 0] as V3);
			migas[0].poner(t - E.come - 0.08, bocaE, 0.3);
			migas[1].poner(t - E.come - 0.5, bocaE, 0.3);

			// ---- rompe la cáscara ----
			const cresta = P2.a(0, 0.95, 0.35);
			astillas2.poner(t - E.raja1, cresta, 0.42, g2, 0.3);
			astillas3.poner(t < E.rompe ? t - E.raja2 : t - E.cascara, cresta, t < E.rompe ? 0.5 : 0.75, g2, t < E.rompe ? 0.4 : 0.7);
			if (t < E.ola1) astillas.poner(t - E.truena, [GANCHO[0], GANCHO[1] + 0.02, GANCHO[2]], 0.3, -99, 0.3);
			else astillas.poner(t - E.rompe, cresta, 0.95, g2);

			// ---- la mesa del final ----
			const sale = (i: number) => easeOutBack(prog(t, E.s11 + 0.05 + i * 0.1, E.s11 + 0.35 + i * 0.1), 1.5) * (1 - prog(t, E.huye + 0.34, E.huye + 0.46));
			const pulso = (e: number) => 0.3 * easeOutElastic(prog(t, e - 0.03, e + 0.5)) * (1 - prog(t, e + 0.62, e + 0.85));
			[
				{o: bebida, m: MESA_IZQ, k: sale(0), p: pulso(E.agua3), i: 0},
				{o: mitad, m: MESA_DER, k: sale(1), p: pulso(E.carne3), i: 1},
			].forEach((q) => {
				const v = enPlaya1 && t > E.s11 - 0.1 && q.k > 0.001;
				q.o.visible = troncos[q.i].visible = v;
				if (!v) return;
				const s = 0.62 * q.k * (1 + q.p);
				q.o.scale.setScalar(Math.max(0.001, s));
				const y = q.m[1] + ALTO_MESA * q.k + 0.42 * s * (q.i ? 0.98 : 1);
				q.o.position.set(q.m[0], y + 0.22 * q.p, q.m[2]);
				q.o.rotation.set(q.i ? 0.72 : 0.12, q.i ? -0.25 + 0.6 * q.p : 0.2 - 0.6 * q.p, 0.06 * Math.sin(t * 9) * q.p * 3);
				troncos[q.i].position.set(q.m[0], q.m[1] - 0.03, q.m[2]);
				troncos[q.i].scale.setScalar(Math.max(0.001, q.k));
			});
			pufI.poner(t - E.huye - 0.36, [MESA_IZQ[0], MESA_IZQ[1] + 0.4, MESA_IZQ[2]], 0.62);
			pufD.poner(t - E.huye - 0.42, [MESA_DER[0], MESA_DER[1] + 0.4, MESA_DER[2]], 0.62);
			confeti.poner(t - E.comenta - 0.03, P1.a(0, 0.3, -0.75), 0.82, g1 + 0.02, 1 - prog(t, E.fin - 0.7, E.fin - 0.12));

			// ---- cangrejo que pasa por atrás ----
			const c1 = enPlaya1 && (t < E.s2 + 0.8 || (t > E.pum - 0.6 && t < E.ola1 + 0.2) || t > E.s11);
			cangrejo.raiz.visible = c1;
			if (c1) {
				const s = t > E.s11 ? t - E.fin : t;
				const px = t > E.pum - 1 && t < E.s11 ? lerp(-1.25, -0.9, prog(t, E.pum - 0.5, E.ola1)) : lerp(1.25, -1.35, (s + 6.8) / 11.6);
				const p = P1.a(px, 0, -1.05);
				const y = alturaIsla(p[0], p[2]);
				const br = t > E.pum && t < E.pum + 0.55 ? 0.75 * 4 * ((t - E.pum) / 0.55) * (1 - (t - E.pum) / 0.55) : 0;
				cangrejo.raiz.position.set(p[0], y + 0.11 + 0.012 * Math.abs(Math.sin(t * 16)) + br, p[2]);
				cangrejo.raiz.rotation.set(0, 0.1, br * 1.2);
				cangrejo.raiz.scale.setScalar(0.95);
				cangrejo.mover(t, 1);
			}

			// ---- brillitos ----
			const pts: {p: V3; k: number; s: number}[] = [];
			const br = (e: number, d: number, p: V3, s: number) => {
				const k = (t - e) / d;
				if (k > 0 && k < 1) pts.push({p, k, s});
			};
			if (n && t < E.s2) {
				br(E.ojo1, 0.4, P1.a(-0.42, 0.86, 0.35), 1.5);
				br(E.ojo2, 0.4, P1.a(0.44, 0.84, 0.35), 1.5);
				br(E.ojo3, 0.45, P1.a(0.2, 1.08, 0.35), 1.8);
			}
			if (f) {
				const c = f.pos;
				const r = 0.62 * f.esc[0];
				br(E.boton, 0.5, [c[0] - r * 1.5, c[1] + r * 1.1, c[2] + 0.1], 0.55);
				br(E.boton + 0.12, 0.5, [c[0] + r * 1.6, c[1] + r * 0.6, c[2] + 0.1], 0.7);
				br(E.boton + 0.24, 0.5, [c[0] + r * 1.1, c[1] - r * 1.4, c[2] + 0.1], 0.45);
				br(E.maduro, 0.5, [c[0] - r * 0.7, c[1] + r * 0.7, c[2] + r], 1.2);
				br(E.maduro + 0.12, 0.5, [c[0] + r * 0.8, c[1] - r * 0.2, c[2] + r], 0.9);
				[0, 1, 2, 3, 4].forEach((i) => br(E.naci + 0.1 + i * 0.16, 0.5, P2.a(0.85 * Math.sin(i * 2.4), 0.95 + 0.5 * Math.cos(i * 2.4), 0.5), 1.5));
				br(E.rico + 0.15, 0.5, P2.a(0.42, 0.95, 0.45), 1);
				br(E.rico + 0.35, 0.5, P2.a(-0.5, 0.7, 0.45), 0.9);
			}
			if (t > E.mas && t < E.s11) {
				const c = puntaNueva(1);
				[0, 1, 2, 3].forEach((i) => br(E.mas + i * 0.13, 0.5, [c[0] + Math.sin(P2.az) * 1.7 + 0.9 * Math.sin(i * 1.9), c[1] - 0.5 + 0.5 * Math.cos(i * 2.6), c[2] + Math.cos(P2.az) * 1.7], 2));
			}
			destellos.poner(pts, ojo);
		},
	};
}
