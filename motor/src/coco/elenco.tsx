import React from 'react';
import * as THREE from 'three';
import type {AjusteChispa} from '../mundo/Chispa';
import {clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, prog} from '../util';
import {GorroHelice, HojaParaguas, Lentes, Sombrero} from './accesorios';
import {escalaFlotador, flotadorEn} from './artificios';
import {meseta, type V3} from './base';
import {armarCamara, dePantalla, escalaPara, poseEn} from './camara';
import type {Ev} from './lugares';
import type {Tiempos} from './obra';
import {alturaIsla} from './playa';

/* Dónde está Chispa en cada escena, qué hace con los brazos y qué lleva puesto. */

const ALTO_CHISPA = 1.8;

/** pies en la arena, justo en ese píxel cuando la cámara está como en el segundo `tc` */
const cache = new Map<string, {pos: V3; escala: number}>();
function pisar(cam: THREE.PerspectiveCamera, px: number, py: number, alto: number) {
	const a = new THREE.Vector3(...dePantalla(cam, px, py, 1));
	const v = a.clone().sub(cam.position);
	let d = 0.4;
	let paso = 0.2;
	const p = new THREE.Vector3();
	for (let i = 0; i < 400 && paso > 0.0004; i++) {
		p.copy(cam.position).addScaledVector(v, d + paso);
		if (p.y > alturaIsla(p.x, p.z)) d += paso;
		else paso /= 2;
		if (d > 40) break;
	}
	p.copy(cam.position).addScaledVector(v, d);
	return {pos: [p.x, alturaIsla(p.x, p.z), p.z] as V3, escala: escalaPara(cam, alto, d) / ALTO_CHISPA};
}
function enArena(E: Ev, T: Tiempos, tc: number, px: number, py: number, alto: number) {
	const k = `${E.fin}|${tc.toFixed(3)}|${px}|${py}|${alto}`;
	const g = cache.get(k) ?? pisar(armarCamara(poseEn(tc, E, T, true)), px, py, alto);
	cache.set(k, g);
	return g;
}
/** flotando frente a la cámara */
function enAire(cam: THREE.PerspectiveCamera, px: number, py: number, alto: number, d: number) {
	return {pos: dePantalla(cam, px, py, d), escala: escalaPara(cam, alto, d) / ALTO_CHISPA, frente: cam.quaternion.clone()};
}
const brinco = (t: number, a: number, d: number, h: number) => {
	const u = (t - a) / d;
	return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0;
};
const l3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** lisa: la cámara sin temblores, para que Chispa quede parejo en la pantalla */
export function ajusteChispa(t: number, E: Ev, T: Tiempos, cam: THREE.PerspectiveCamera, lisa: THREE.PerspectiveCamera): AjusteChispa | null {
	const abajo = (px: number, alto = 440) => enArena(E, T, 2.6, px, 1655, alto);
	// brazos en reposo
	const der = 0.42;
	const izq = -0.42;
	const mueve = 0.06 * Math.sin(t * 9);

	// ---- 1. gancho: señala al coco, se espanta con él ----
	if (t < E.s2 + 0.5) {
		const s = E.susto;
		const sus = meseta(t, s, s + 0.06, s + 0.75, s + 0.9);
		const sen = meseta(t, 0.15, 0.4, 1.5, 1.75) + meseta(t, E.uno - 0.2, E.uno, s - 0.05, s);
		const rie = t > s + 0.85 ? 1 : 0;
		return {
			...abajo(218),
			der: lerp(der, 2.2 + mueve, clamp(sen)) + 1.9 * sus,
			izq: izq - 1.9 * sus - 0.3 * rie * Math.abs(Math.sin(t * 12)),
			inclina: -0.1 * clamp(sen) + 0.06 * rie * Math.sin(t * 14),
			salto: brinco(t, s + 0.02, 0.38, 0.42) + 0.05 * rie * Math.abs(Math.sin(t * 13)),
			ojos: sus > 0.5 ? 'susto' : rie ? 'feliz' : 'normal',
			boca: 0.5 * sus + rie * 0.55 * Math.abs(Math.sin(t * 12)) * (t < E.s2 ? 1 : 0),
			cejas: 0.05 * sus,
		};
	}
	// ---- 2 a 5. vuela con su gorro de hélice junto a la palmera ----
	if (t < E.ayno + 0.5) {
		const entra = easeOutBack(prog(t, E.s2 + 0.62, E.s2 + 1.25), 1.2);
		const sale = easeInOutCubic(prog(t, E.ayno + 0.1, E.ayno + 0.5));
		const d = 1.0;
		const px = lerp(-240, 238, entra) - 500 * sale;
		const py = 1668 + 15 * Math.sin(t * 3.1) + 10 * Math.sin(t * 5.3) - 60 * sale;
		const sen = Math.max(meseta(t, E.boton - 0.1, E.boton + 0.08, E.boton + 0.55, E.crece1), meseta(t, E.agua1 - 0.2, E.agua1, E.agua1 + 0.4, E.siete), meseta(t, E.carne1 - 0.1, E.carne1 + 0.1, E.blanca + 0.35, E.cierra1), meseta(t, E.maduro - 0.1, E.maduro + 0.05, E.maduro + 0.4, E.maduro + 0.6));
		const crece = [E.crece1, E.crece2, E.crece3].reduce((a, e) => Math.max(a, meseta(t, e - 0.04, e + 0.06, e + 0.2, e + 0.4)), 0);
		return {
			...enAire(cam, px, py, 415, d),
			der: lerp(der + 0.25, 2.25 + mueve, sen) + 1.6 * crece,
			izq: izq - 0.25 - 1.6 * crece,
			inclina: 0.09 * Math.sin(t * 2.3) - 0.12 * sen + 0.3 * sale,
			salto: 0.12 * crece,
			brincos: 0.45,
			ojos: t > E.ayno ? 'susto' : crece > 0.5 ? 'feliz' : 'normal',
			encima: <GorroHelice t={t} />,
		};
	}
	if (t < E.pum - 0.5) return null;
	// ---- 5. ¡pum!: el golpe lo hace volar ----
	if (t < E.ola1 + 0.12) {
		const g = t < E.pum ? enArena(E, T, E.pum, 810, 1650, 420) : pisar(lisa, 810, 1650, 420);
		const p = E.pum;
		const aire = brinco(t, p + 0.02, 0.62, 1.25) + brinco(t, p + 0.64, 0.24, 0.2);
		const vuelta = easeInOutCubic(prog(t, p + 0.04, p + 0.6));
		const sus = t < p + 0.75 ? 1 : 0;
		const duele = meseta(t, E.auch, E.auch + 0.12, E.micoco + 0.2, E.micoco + 0.4);
		return {
			...g,
			der: sus ? 2.5 + 0.35 * Math.sin(t * 24) : lerp(der, 1.9, duele),
			izq: sus ? -2.5 - 0.35 * Math.sin(t * 24 + 1) : lerp(izq, -1.9, duele),
			inclina: t < p + 0.62 ? -vuelta * Math.PI * 2 : 0.04 * Math.sin(t * 5),
			salto: aire,
			pivote: 0.75,
			ojos: sus ? 'susto' : t > E.micoco + 0.12 ? 'feliz' : 'normal',
			boca: Math.max(sus * 0.7, t > E.micoco + 0.12 ? 0.6 * Math.abs(Math.sin(t * 12)) : 0),
			cejas: 0.05 * sus,
		};
	}
	// ---- 6. en el mar con su salvavidas ----
	if (t < E.ola2 + 0.12) {
		const {p: c, d} = flotadorEn(t, lisa);
		const esc = escalaFlotador(lisa, d);
		const flota = meseta(t, E.flota - 0.05, E.flota + 0.08, E.flota + 0.5, E.viaje0 + 0.1);
		const cansado = prog(t, E.viaje1, E.viaje1 + 0.3);
		const tiburon = meseta(t, E.pez2 + 0.25, E.pez2 + 0.35, E.pez2 + 0.8, E.pez2 + 0.95);
		return {
			pos: [c[0], c[1] - 0.35 * esc, c[2]],
			escala: esc,
			der: lerp(1.15 + 0.18 * Math.sin(t * 4), 2.6 + mueve, Math.max(flota, tiburon)),
			izq: lerp(-1.15 - 0.18 * Math.sin(t * 4 + 1), -2.6 - mueve, flota),
			inclina: 0.1 * Math.sin(t * 1.9) + 0.06 * cansado,
			brincos: 0.5,
			ojos: tiburon > 0.5 ? 'susto' : flota > 0.5 ? 'feliz' : 'normal',
			salto: 0.1 * tiburon * Math.abs(Math.sin(t * 20)),
		};
	}
	// ---- 7. la otra playa, con hoja de paraguas ----
	if (t < E.s8) {
		const g = pisar(lisa, 244, 1665, 430);
		const cerca = easeInOutCubic(prog(t, E.ojo - 0.28, E.ojo + 0.4));
		const a = enAire(cam, 244, 1700 + 5 * Math.sin(t * 3), 430, 1.05);
		const tapa = prog(t, E.llueve - 0.1, E.llueve + 0.12);
		const pos = l3(g.pos, a.pos, cerca);
		const giro = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2])).slerp(cam.quaternion, cerca);
		const aviso = meseta(t, E.asoma, E.asoma + 0.06, E.s8, E.s8 + 1);
		return {
			pos,
			escala: lerp(g.escala, a.escala, cerca),
			frente: giro,
			der: lerp(der, 2.92 + 0.03 * Math.sin(t * 11), easeOutBack(tapa, 1.4)),
			izq: izq - 0.35 * tapa - 1.4 * aviso,
			inclina: 0.03 * Math.sin(t * 9) * tapa,
			brincos: 0.8,
			ojos: aviso > 0.5 ? 'susto' : 'normal',
			cejas: 0.03 * tapa,
			enMano: tapa > 0.01 ? <HojaParaguas k={easeOutBack(tapa, 1.6)} /> : null,
		};
	}
	// ---- 8. explica la esponja ----
	if (t < E.cierra2 - 0.05) {
		const entra = easeOutBack(prog(t, E.s8 + 0.1, E.s8 + 0.6), 1.2);
		const sen = Math.max(meseta(t, E.esponja - 0.1, E.esponja + 0.08, E.toma - 0.1, E.toma), meseta(t, E.agua2 - 0.1, E.agua2, E.agua2 + 0.4, E.come), meseta(t, E.carne2 - 0.1, E.carne2, E.rico - 0.1, E.rico));
		const rico = t > E.rico + 0.1 ? 1 : 0;
		return {
			...enAire(cam, lerp(1330, 846, entra), 1668 + 3 * Math.sin(t * 3), 400, 1.05),
			der: der + 0.3 * rico * Math.sin(t * 8),
			izq: lerp(izq, -2.25 - mueve, sen) - 0.9 * rico,
			inclina: 0.12 * sen + 0.05 * rico * Math.sin(t * 8),
			ojos: rico ? 'feliz' : 'normal',
			brincos: 0.8,
			cejas: 0.03 * sen,
		};
	}
	// ---- 9. rompe la cáscara ----
	if (t < E.s10 + 0.25) {
		const g = pisar(lisa, 814, 1662, 410);
		const miedo = meseta(t, E.raja1, E.raja1 + 0.1, E.rompe - 0.05, E.rompe);
		const wow = meseta(t, E.rompe, E.rompe + 0.05, E.cascara + 0.35, E.tarda);
		const fiesta = t > E.naci - 0.05 ? 1 : 0;
		const dos = meseta(t, E.dosmeses - 0.5, E.dosmeses - 0.35, E.dosmeses + 0.35, E.naci - 0.1);
		return {
			...g,
			der: der + 0.9 * miedo + 2.1 * wow + 2.15 * dos + fiesta * (2.1 + 0.4 * Math.sin(t * 15)),
			izq: izq - 0.9 * miedo - 2.1 * wow - fiesta * (2.1 + 0.4 * Math.sin(t * 15 + 1.5)),
			inclina: 0.05 * Math.sin(t * 45) * miedo + 0.12 * fiesta * Math.sin(t * 7.5),
			salto: brinco(t, E.rompe, 0.42, 0.55) + fiesta * 0.32 * Math.abs(Math.sin((t - E.naci) * 7.5)),
			ojos: fiesta ? 'feliz' : wow > 0.5 || miedo > 0.5 ? 'susto' : 'normal',
			boca: Math.max(0.6 * wow, fiesta * 0.55),
			cejas: 0.05 * wow,
		};
	}
	// ---- 10. sube volando con la palmera ----
	if (t < E.s11) {
		const entra = easeOutBack(prog(t, E.s10 + 0.3, E.s10 + 0.8), 1.2);
		const saluda = meseta(t, E.hola - 0.1, E.hola, E.s11, E.s11 + 1);
		const arriba = meseta(t, E.mas - 0.1, E.mas, E.cocos + 0.3, E.hola - 0.1);
		return {
			...enAire(cam, lerp(-260, 238, entra), 1668 + 15 * Math.sin(t * 3.3) + 9 * Math.sin(t * 5.1), 410, 1.05),
			der: der + 0.25 + 1.8 * arriba + saluda * (2.0 + 0.45 * Math.sin(t * 16)),
			izq: izq - 0.25 - 1.8 * arriba,
			inclina: 0.1 * Math.sin(t * 2.3),
			brincos: 0.45,
			ojos: saluda > 0.5 || arriba > 0.5 ? 'feliz' : 'normal',
			boca: 0.4 * saluda,
			encima: <GorroHelice t={t} />,
		};
	}
	// ---- 11. la pregunta, de vacaciones; al final regresa a su lugar del principio ----
	const g = pisar(lisa, 540, 1675, 415);
	const fin = abajo(218);
	const vuelve = easeInOutCubic(prog(t, E.huye + 0.5, E.fin - 0.18));
	const puesto = easeOutBack(prog(t, E.s11 + 0.02, E.s11 + 0.3), 1.3) * (1 - easeOutCubic(prog(t, E.huye + 0.25, E.huye + 0.5)));
	const agua = meseta(t, E.agua3 - 0.1, E.agua3 + 0.05, E.carne3 - 0.15, E.carne3);
	const carne = meseta(t, E.carne3 - 0.1, E.carne3 + 0.05, E.oigan, E.oigan + 0.15);
	const asusta = meseta(t, E.oigan, E.oigan + 0.08, E.oigan + 1.8, E.comenta - 0.05);
	const grita = meseta(t, E.comenta - 0.05, E.comenta + 0.05, E.huye + 0.35, E.huye + 0.55);
	const camina = meseta(vuelve, 0.001, 0.06, 0.94, 0.999);
	return {
		pos: l3(g.pos, fin.pos, vuelve),
		escala: lerp(g.escala, fin.escala, vuelve),
		der: der + 1.75 * carne + 2.2 * grita + 0.9 * asusta + 0.35 * camina * Math.sin(t * 20) + mueve * grita * 4,
		izq: izq - 1.75 * agua - 2.2 * grita - 0.9 * asusta - 0.35 * camina * Math.sin(t * 20 + 2) - mueve * grita * 4,
		inclina: 0.14 * agua - 0.14 * carne + 0.1 * camina * Math.sin(t * 20),
		salto: brinco(t, E.comenta, 0.4, 0.5) + brinco(t, E.comenta + 0.42, 0.34, 0.3) + 0.16 * camina * Math.abs(Math.sin(t * 20)),
		ojos: asusta > 0.5 && puesto < 0.5 ? 'susto' : grita > 0.5 ? 'feliz' : 'normal',
		boca: 0.35 * grita,
		encima: puesto > 0.01 ? (
			<>
				<Lentes k={puesto} />
				<group position={[0, 0, 0.03]}>
					<Sombrero k={puesto} />
				</group>
			</>
		) : null,
	};
}
