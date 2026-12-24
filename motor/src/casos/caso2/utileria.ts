import * as THREE from 'three';
import {brillo} from '../../banco/escenarios';
import {arco, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla, pieza, type Pinturas} from '../../banco/monito';
import {PE} from '../../carcel/lugares/comun';
import {TAU} from '../../coco/base';
import {azar, clamp, lerp} from '../../util';
import {DORADO, linea, nube, vuelta} from '../elenco';
import {marcoDorado, TABLA} from './gioconda';

/* Cosas del caso 2: retratos que también miran, el baúl de doble fondo, el vidrio con la huella, el fotógrafo
   de 1911, las cosas de pintor y las del plomero. */

const NEGRO = '#2A2438';
type Quien = 'ganso' | 'gata' | 'dama' | 'frutero' | 'bigotes';
/** retrato del museo: chistoso y chismoso, sus ojos siguen lo que pasa */
export class Retrato {
	g = new THREE.Group();
	private ojos: {abre: THREE.Group; iris: THREE.Group; r: number}[] = [];
	private boca: THREE.Group;
	constructor(quien: Quien, w = 0.56, h = 0.7, p: Pinturas = PE) {
		const {g} = this;
		const f = (s: THREE.Shape, color: string, z: number, e = 0.011) => {
			const q = pieza(p, s, color, z, e, TINTA);
			g.add(q);
			return q;
		};
		const pinta = (s: THREE.Shape, color: string, z: number, op?: number) => g.add(malla(geo(s), p.de(color, op), z));
		const raya = (ps: P2[], a: number, z: number, color = TINTA) => g.add(malla(trazo(ps, a), p.de(color), z));
		const ojo = (x: number, y: number, r: number, iris = NEGRO) => {
			const abre = new THREE.Group();
			const i = new THREE.Group();
			i.add(malla(geo(sElipse(r * 0.55, r * 0.6)), p.de(iris), 0), malla(geo(sElipse(r * 0.3, r * 0.34)), p.de(NEGRO), 0.3), malla(geo(sElipse(r * 0.16, r * 0.16, r * 0.18, r * 0.2)), p.de('#FFFFFF'), 0.5));
			i.position.z = 0.8 * CAPA;
			abre.add(malla(geo(sElipse(r + 0.009, r * 1.12 + 0.009)), p.de(TINTA)), malla(geo(sElipse(r, r * 1.12)), p.de('#FFFFFF'), 0.4), i);
			abre.position.set(x, y, 9 * CAPA);
			g.add(abre);
			this.ojos.push({abre, iris: i, r});
		};
		const marco = marcoDorado(p, w, h, 0.078);
		marco.position.z = 14 * CAPA;
		g.add(marco);
		const fondo = (a: string, b: string) => {
			pinta(sCaja(w, h, 0.004), a, 0);
			pinta(sElipse(w * 0.42, h * 0.4, 0, h * 0.06), b, 0.3);
		};
		let by = -0.05;
		if (quien === 'ganso') {
			fondo('#7B62D0', '#9F88EA');
			f(sSuave([[-0.24, -0.345], [-0.2, -0.2], [0, -0.13], [0.2, -0.2], [0.24, -0.345], [0, -0.348]], 40, 0.35), '#C2385A', 1);
			raya([[-0.05, -0.17], [0, -0.33]], 0.018, 2, DORADO);
			raya([[0.05, -0.17], [0, -0.33]], 0.018, 2, DORADO);
			f(sSuave([[-0.05, -0.16], [-0.045, 0.06], [0.045, 0.06], [0.05, -0.16]], 24, 0.3), '#FFFFFF', 2);
			const go: P2[] = Array.from({length: 40}, (_, i): P2 => [Math.cos((i / 40) * TAU) * (0.165 + (i % 4 < 2 ? 0.016 : -0.008)), -0.13 + Math.sin((i / 40) * TAU) * (0.056 + (i % 4 < 2 ? 0.01 : -0.004))]);
			f(sSuave(go, 120, 0.5), '#FFFFFF', 3);
			for (let i = 0; i < 9; i++) raya([[lerp(-0.12, 0.12, i / 8) * 0.55, -0.12], [lerp(-0.13, 0.13, i / 8), -0.155]], 0.006, 4, '#B9B3D6');
			f(sElipse(0.1, 0.092, 0, 0.12), '#FFFFFF', 5);
			f(sSuave([[-0.066, 0.085], [0, 0.112], [0.066, 0.085], [0.052, 0.05], [0, 0.032], [-0.052, 0.05]], 30, 0.45), '#FF9A2E', 6);
			raya(arco([-0.05, 0.072], [0, 0.06], [0.05, 0.072]), 0.008, 7, '#B9590C');
			f(sPuntos([[-0.055, 0.2], [-0.066, 0.262], [-0.028, 0.23], [0, 0.28], [0.028, 0.23], [0.066, 0.262], [0.055, 0.2]]), DORADO, 6);
			ojo(-0.045, 0.145, 0.028);
			ojo(0.045, 0.145, 0.028);
			by = 0.0;
		} else if (quien === 'gata') {
			fondo('#F08FB0', '#FFC1D3');
			f(sSuave([[-0.25, -0.345], [-0.18, -0.19], [0, -0.12], [0.18, -0.19], [0.25, -0.345], [0, -0.348]], 40, 0.35), '#3F7FD0', 1);
			for (const l of [-1, 1]) {
				f(sPuntos([[l * 0.055, 0.15], [l * 0.158, 0.27], [l * 0.165, 0.07]]), '#F59A3E', 2);
				pinta(sPuntos([[l * 0.085, 0.16], [l * 0.143, 0.228], [l * 0.145, 0.11]]), '#FFC1D3', 3);
			}
			f(sSuave([[0, 0.175], [-0.13, 0.145], [-0.178, 0.03], [-0.13, -0.08], [0, -0.115], [0.13, -0.08], [0.178, 0.03], [0.13, 0.145]], 50, 0.5), '#F59A3E', 4);
			for (const x of [-0.035, 0, 0.035]) raya([[x, 0.165], [x * 0.8, 0.12]], 0.013, 5, '#C96A1E');
			for (const l of [-1, 1]) for (const y of [0.02, -0.012]) raya([[l * 0.17, y], [l * 0.13, y - 0.004]], 0.011, 5, '#C96A1E');
			f(sSuave([[0, -0.012], [-0.07, -0.03], [-0.062, -0.078], [0, -0.086], [0.062, -0.078], [0.07, -0.03]], 30, 0.5), '#FFFFFF', 5, 0.006);
			f(sPuntos([[-0.017, -0.018], [0.017, -0.018], [0, -0.038]]), '#FF6FA0', 7, 0.006);
			for (const l of [-1, 1]) for (const [y, e] of [[-0.04, 0.0], [-0.056, -0.016]]) raya([[l * 0.06, y], [l * 0.185, y + e + 0.008]], 0.006, 8);
			for (let i = 0; i <= 8; i++) {
				const a = Math.PI * (1.12 + (0.76 * i) / 8);
				f(sElipse(0.018, 0.018, Math.cos(a) * 0.135, -0.06 + Math.sin(a) * 0.095), '#FFFFFF', 7, 0.007);
			}
			ojo(-0.066, 0.052, 0.038, '#4CB86A');
			ojo(0.066, 0.052, 0.038, '#4CB86A');
			by = -0.066;
		} else if (quien === 'dama') {
			fondo('#4FA9B8', '#8AD4DA');
			f(sSuave([[-0.24, -0.345], [-0.17, -0.215], [0, -0.165], [0.17, -0.215], [0.24, -0.345], [0, -0.348]], 40, 0.35), '#FF8A5B', 1);
			f(sCaja(0.07, 0.1, 0.02, 0, -0.165), '#FFE0C8', 1.6, 0.008);
			f(sSuave([[-0.1, -0.13], [-0.15, -0.05], [-0.125, 0.06], [-0.14, 0.19], [-0.08, 0.285], [0, 0.3], [0.08, 0.285], [0.14, 0.19], [0.125, 0.06], [0.15, -0.05], [0.1, -0.13], [0, -0.02]], 80, 0.5), '#FFF1F6', 2);
			for (const [x, y, r] of [[-0.05, 0.19, 0.045], [0.05, 0.19, 0.045], [0, 0.115, 0.045], [-0.12, -0.09, 0.034], [0.12, -0.09, 0.034]]) raya([...vuelta(r, r * 0.8, x, y, 18)].slice(0, 15), 0.008, 3, '#D9A9BE');
			f(sSuave([[0, 0.055], [-0.085, 0.035], [-0.095, -0.06], [-0.05, -0.13], [0, -0.142], [0.05, -0.13], [0.095, -0.06], [0.085, 0.035]], 40, 0.5), '#FFE0C8', 4);
			for (const l of [-1, 1]) pinta(sElipse(0.02, 0.014, l * 0.06, -0.078), '#FF7F92', 5, 0.7);
			g.add(malla(geo(sElipse(0.007, 0.007, 0.05, -0.1)), p.de(TINTA), 5));
			// barquito arriba del peinado
			f(sPuntos([[-0.05, 0.3], [0.05, 0.3], [0.034, 0.274], [-0.034, 0.274]]), '#A8643A', 5, 0.008);
			f(sPuntos([[0.0, 0.335], [0.0, 0.304], [0.036, 0.304]]), '#FFFFFF', 5, 0.007);
			ojo(-0.038, -0.03, 0.025, '#3F7FD0');
			ojo(0.038, -0.03, 0.025, '#3F7FD0');
			by = -0.105;
		} else if (quien === 'frutero') {
			fondo('#5C8FD6', '#8DB6EE');
			pinta(sCaja(w, 0.16, 0.002, 0, -0.27), '#C98652', 0.6);
			raya([[-w / 2, -0.19], [w / 2, -0.19]], 0.012, 0.9);
			const plat = sSuave([[-0.2, -0.05], [0.15, -0.02], [0.23, 0.08], [0.2, 0.1], [0.1, 0.06], [-0.12, 0.03], [-0.2, 0.0]], 40, 0.5);
			f(plat, '#FFD84A', 1).rotation.z = 0.5;
			f(sElipse(0.1, 0.095, -0.09, -0.02), '#8CD05F', 2);
			for (const [x, y] of [[0.13, 0.03], [0.17, -0.02], [0.115, -0.03], [0.155, -0.075], [0.1, -0.085]]) f(sElipse(0.034, 0.034, x, y), '#8A5BD0', 3, 0.008);
			f(sSuave([[0, 0.07], [-0.06, 0.088], [-0.118, 0.035], [-0.105, -0.06], [-0.045, -0.11], [0.045, -0.11], [0.105, -0.06], [0.118, 0.035], [0.06, 0.088]], 50, 0.5), '#F0524F', 5);
			raya([[0, 0.07], [0.016, 0.12]], 0.016, 6, '#7A4A2B');
			f(sSuave([[0.012, 0.098], [0.05, 0.13], [0.09, 0.115], [0.055, 0.09]], 20, 0.5), '#5FBE6E', 6, 0.008);
			f(sSuave([[-0.2, -0.085], [0.2, -0.085], [0.15, -0.2], [0.07, -0.235], [-0.07, -0.235], [-0.15, -0.2]], 40, 0.3), '#FFFFFF', 7);
			raya(arco([-0.165, -0.15], [0, -0.178], [0.165, -0.15], 10), 0.018, 8, '#3F7FD0');
			ojo(-0.04, 0.012, 0.029);
			ojo(0.04, 0.012, 0.029);
			by = -0.045;
		} else {
			fondo('#D9953A', '#F4C46B');
			f(sSuave([[-0.25, -0.345], [-0.2, -0.2], [0, -0.13], [0.2, -0.2], [0.25, -0.345], [0, -0.348]], 40, 0.3), '#37306B', 1);
			f(sPuntos([[-0.05, -0.16], [0.05, -0.16], [0, -0.32]]), '#FFFFFF', 2, 0.008);
			f(sSuave([[0, 0.12], [-0.11, 0.1], [-0.125, -0.02], [-0.07, -0.13], [0, -0.15], [0.07, -0.13], [0.125, -0.02], [0.11, 0.1]], 44, 0.5), '#F2B98C', 3);
			f(sPuntos([[-0.1, 0.12], [-0.085, 0.3], [0.085, 0.3], [0.1, 0.12]]), NEGRO, 4);
			f(sCaja(0.29, 0.034, 0.014, 0, 0.115), NEGRO, 5);
			raya([[-0.095, 0.15], [0.095, 0.15]], 0.024, 6, '#E8505B');
			for (const l of [-1, 1]) f(sSuave([[0, -0.035], [l * 0.06, -0.03], [l * 0.12, -0.05], [l * 0.18, 0.0], [l * 0.15, -0.085], [l * 0.07, -0.085], [0, -0.066]], 34, 0.5), '#8A4B2A', 6, 0.009);
			f(sElipse(0.026, 0.022, 0, -0.018), '#E39A74', 7, 0.007);
			ojo(-0.045, 0.042, 0.028);
			ojo(0.045, 0.042, 0.028);
			raya(vuelta(0.043, 0.047, 0.045, 0.042, 26), 0.009, 11, DORADO);
			by = -0.105;
		}
		this.boca = new THREE.Group();
		this.boca.add(malla(geo(sElipse(0.023, 0.029)), p.de(TINTA)), malla(geo(sElipse(0.015, 0.02)), p.de('#8E1F32'), 0.4));
		this.boca.position.set(0, by, 10 * CAPA);
		g.add(this.boca);
		this.poner(0, 0);
	}
	/** hacia dónde ven, cuánto se asustan y si parpadean */
	poner(x: number, y: number, susto = 0, parpadea = 0) {
		for (const o of this.ojos) {
			o.iris.position.x = clamp(x, -1, 1) * o.r * 0.42;
			o.iris.position.y = clamp(y, -1, 1) * o.r * 0.42;
			o.iris.scale.setScalar(1 - 0.35 * susto);
			o.abre.scale.set(1 + 0.22 * susto, (1 + 0.32 * susto) * (1 - 0.9 * parpadea), 1);
		}
		this.boca.visible = susto > 0.15;
		this.boca.scale.setScalar(0.4 + 0.75 * susto);
	}
}

/* ------------------------------------------------------------------ la huella y el vidrio */
/** huella de un dedo: rizos uno dentro de otro */
export function huellaDedo(p: Pinturas, r = 0.11, color = '#2A2438', w = 0.012) {
	const g = new THREE.Group();
	const m = p.de(color);
	const rizo = (k: number, a: number, b: number) => {
		const q: P2[] = Array.from({length: 22}, (_, i): P2 => {
			const an = lerp(a, b, i / 21);
			return [Math.cos(an) * r * 0.72 * k, Math.sin(an) * r * k * (Math.sin(an) > 0 ? 0.92 : 1.12)];
		});
		g.add(malla(trazo(q, w), m));
	};
	rizo(0.22, 0.4, 5.4);
	rizo(0.44, -0.6, 4.0);
	rizo(0.44, 4.5, 5.2);
	rizo(0.66, 0.2, 3.3);
	rizo(0.66, 3.7, 5.9);
	rizo(0.88, -0.9, 2.9);
	rizo(0.88, 3.2, 4.9);
	rizo(1.1, 0.35, 2.7);
	rizo(1.1, 3.0, 4.3);
	rizo(1.1, 4.7, 5.8);
	return g;
}
/** el vidrio que la protegía, con su marquito de madera. La huella puede brillar */
export class Vidrio {
	g = new THREE.Group();
	huella: THREE.Group;
	private halo: THREE.Mesh;
	constructor(p: Pinturas, w = TABLA.w + 0.04, h = TABLA.h + 0.04, huella: P2 = [0.12, 0.1]) {
		const s = sCaja(w + 0.09, h + 0.09, 0.02);
		s.holes.push(new THREE.Path([new THREE.Vector2(-w / 2, -h / 2), new THREE.Vector2(-w / 2, h / 2), new THREE.Vector2(w / 2, h / 2), new THREE.Vector2(w / 2, -h / 2)]));
		const b = sCaja(w + 0.135, h + 0.135, 0.03);
		b.holes.push(new THREE.Path([new THREE.Vector2(-w / 2 + 0.02, -h / 2 + 0.02), new THREE.Vector2(-w / 2 + 0.02, h / 2 - 0.02), new THREE.Vector2(w / 2 - 0.02, h / 2 - 0.02), new THREE.Vector2(w / 2 - 0.02, -h / 2 + 0.02)]));
		this.g.add(malla(geo(sCaja(w, h, 0.004)), p.de('#C9F1FF', 0.34), 0), malla(geo(b), p.de(TINTA), 0.4), malla(geo(s), p.de('#C98A4B'), 0.8));
		for (const [a, c, k] of [[-0.3, -0.02, 0.05], [-0.18, 0.1, 0.022], [0.12, 0.38, 0.03]]) this.g.add(malla(geo(sPuntos([[a * w, -h * 0.42], [a * w + k, -h * 0.42], [c * w + k, h * 0.42], [c * w, h * 0.42]])), p.de('#FFFFFF', 0.5), 1));
		this.huella = huellaDedo(p, 0.105);
		this.halo = brillo('#FFE07A', 0.62, 0.8);
		this.halo.position.set(huella[0], huella[1], 1.5 * CAPA);
		this.huella.position.set(huella[0], huella[1], 2 * CAPA);
		this.huella.rotation.z = -0.25;
		this.g.add(this.halo, this.huella);
		this.brilla(0);
	}
	brilla(k: number) {
		this.halo.visible = k > 0.01;
		(this.halo.material as THREE.MeshBasicMaterial).opacity = 0.9 * k;
		this.huella.scale.setScalar(1 + 0.16 * k);
	}
}

/* ------------------------------------------------------------------ el baúl de doble fondo */
export const BAUL = {w: 1.12, h: 0.5, d: 0.62};
export class Baul {
	g = new THREE.Group();
	private tapa = new THREE.Group();
	private fondo = new THREE.Group();
	constructor() {
		const {w, h, d} = BAUL;
		const M = '#B8703F';
		const o = new Obra();
		o.caja(M, w, h, 0.05, 0, h / 2, d / 2 - 0.025).caja('#96572E', w, h, 0.05, 0, h / 2, -d / 2 + 0.025).caja('#A5643A', 0.05, h, d - 0.1, -w / 2 + 0.025, h / 2, 0).caja('#A5643A', 0.05, h, d - 0.1, w / 2 - 0.025, h / 2, 0).caja('#E9C89A', w - 0.1, 0.04, d - 0.1, 0, 0.03, 0);
		// tablas, cinchos y chapa
		for (const y of [0.17, 0.33]) o.caja('#8E5430', w + 0.004, 0.012, 0.012, 0, y, d / 2 + 0.002);
		for (const x of [-0.36, 0.36]) o.caja('#E9B949', 0.09, h + 0.01, 0.02, x, h / 2, d / 2 + 0.008);
		for (const x of [-1, 1]) for (const y of [0.05, h - 0.05]) o.caja('#E9B949', 0.12, 0.1, 0.024, x * (w / 2 - 0.05), y, d / 2 + 0.008);
		o.caja('#E9B949', 0.16, 0.17, 0.03, 0, h - 0.09, d / 2 + 0.012).cil(NEGRO, 0.018, 0.018, 0.012, 0, h - 0.09, d / 2 + 0.03, 10, [Math.PI / 2, 0, 0]);
		this.g.add(o.fin());
		const t = new Obra();
		t.mas(new THREE.CylinderGeometry(d / 2, d / 2, w, 22, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).rotateX(Math.PI / 2).scale(1, 0.62, 1), M, [0, 0.06, d / 2]);
		t.caja(M, w, 0.07, d, 0, 0.035, d / 2).caja('#E9C89A', w - 0.1, 0.006, d - 0.1, 0, -0.002, d / 2);
		for (const x of [-0.36, 0.36]) t.mas(new THREE.CylinderGeometry(d / 2 + 0.01, d / 2 + 0.01, 0.09, 22, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).rotateX(Math.PI / 2).scale(1, 0.63, 1), '#E9B949', [x, 0.06, d / 2]);
		t.caja('#E9B949', 0.13, 0.12, 0.024, 0, 0.0, d + 0.008);
		this.tapa.add(t.fin());
		this.tapa.position.set(0, h, -d / 2);
		const f = new Obra();
		f.caja('#D9A066', w - 0.12, 0.03, d - 0.12, 0, 0, (d - 0.12) / 2);
		this.fondo.add(f.fin());
		this.fondo.position.set(0, 0.2, -d / 2 + 0.06);
		this.g.add(this.tapa, this.fondo);
	}
	/** tapa y doble fondo, 0 cerrado a 1 abierto */
	abre(tapa: number, fondo = 0) {
		this.tapa.rotation.x = -1.95 * tapa;
		this.fondo.rotation.x = -1.45 * fondo;
	}
}

/* ------------------------------------------------------------------ el fotógrafo de 1911 */
export class Fotografo {
	g = new THREE.Group();
	private cadera = new THREE.Group();
	private brazo = new THREE.Group();
	private fuelle = new THREE.Group();
	private halo = brillo('#FFF6C8', 1.0, 0.8);
	/** dónde sale el humo del flash, dentro del grupo */
	charola = new THREE.Object3D();
	constructor(p: Pinturas) {
		const {g} = this;
		for (const x of [-0.26, 0.04, 0.3]) g.add(linea(p, [[0.04, 1.06], [x, 0.02]], 0.03, '#C98A4B', -2, 0.018));
		// piernas y cadera que se menea debajo de la tela
		const c = this.cadera;
		for (const [x0, x1] of [[0.6, 0.54], [0.8, 0.9]] as P2[]) {
			c.add(linea(p, [[x0, 0.62], [(x0 + x1) / 2 + 0.03, 0.34], [x1, 0.06]], 0.085, '#6C7BD6', -1, 0.022));
			c.add(pieza(p, sSuave([[x1 - 0.12, 0.0], [x1 - 0.1, 0.07], [x1, 0.1], [x1 + 0.05, 0.05], [x1 + 0.05, 0.0]], 24, 0.4), NEGRO, 0, 0.02));
		}
		c.add(pieza(p, sSuave([[0.06, 1.38], [0.36, 1.42], [0.68, 1.22], [0.95, 0.92], [0.98, 0.62], [0.78, 0.5], [0.52, 0.5], [0.42, 0.68], [0.28, 0.7], [0.18, 0.92], [0.06, 1.0]], 90, 0.45), '#4A3F7A', 1, 0.026, TINTA, true));
		for (const [a, m, b] of [[[0.36, 1.32], [0.62, 1.12], [0.72, 0.72]], [[0.26, 1.2], [0.46, 1.04], [0.54, 0.7]], [[0.56, 1.24], [0.82, 1.0], [0.86, 0.64]]] as [P2, P2, P2][]) c.add(malla(trazo(arco(a, m, b, 10), 0.016), p.de('#322A58'), 2));
		g.add(c);
		// cámara de cajón con fuelle
		g.add(pieza(p, sCaja(0.3, 0.32, 0.02, 0.1, 1.2), '#C07A42', 3, 0.024), pieza(p, sCaja(0.36, 0.05, 0.012, 0.06, 1.04), '#8E5430', 3.4, 0.02));
		const f = this.fuelle;
		f.add(pieza(p, sPuntos([[0, 0.13], [-0.05, 0.15], [-0.09, 0.115], [-0.14, 0.135], [-0.18, 0.1], [-0.23, 0.115], [-0.23, -0.115], [-0.18, -0.1], [-0.14, -0.135], [-0.09, -0.115], [-0.05, -0.15], [0, -0.13]]), '#C2385A', 2, 0.02));
		for (const x of [-0.05, -0.14]) f.add(malla(trazo([[x, 0.13], [x, -0.13]], 0.012), p.de('#7E2140'), 3));
		f.add(pieza(p, sCaja(0.05, 0.27, 0.01, -0.245, 0), '#C07A42', 3, 0.02), pieza(p, sCaja(0.1, 0.13, 0.02, -0.31, 0), DORADO, 3.4, 0.02), pieza(p, sElipse(0.022, 0.07, -0.362, 0), '#9FE3FF', 4, 0.014));
		f.position.set(-0.05, 1.2, 0);
		g.add(f);
		// brazo en alto con la charola del flash
		const b = this.brazo;
		b.add(linea(p, [[0, 0], [0.06, 0.26], [-0.04, 0.5]], 0.075, '#F6D2AC', 5, 0.022), linea(p, [[0, 0], [0.04, 0.17]], 0.1, '#FFFFFF', 5.6, 0.022));
		b.add(linea(p, [[-0.045, 0.42], [-0.045, 0.72]], 0.03, '#8E5430', 5.4, 0.018), pieza(p, sElipse(0.058, 0.05, -0.043, 0.52), '#F6D2AC', 7, 0.018), pieza(p, sCaja(0.4, 0.05, 0.016, -0.045, 0.74), '#C9D3E6', 7, 0.02));
		this.halo.position.set(-0.045, 0.86, 9 * CAPA);
		this.charola.position.set(-0.045, 0.82, 0.05);
		b.add(this.halo, this.charola);
		b.position.set(0.34, 1.3, 4 * CAPA);
		g.add(b);
	}
	/** flash: 1 cuando truena y se apaga solo */
	poner(t: number, flash: number) {
		this.cadera.rotation.z = 0.035 * Math.sin(t * 13);
		this.cadera.position.y = 0.012 * Math.abs(Math.sin(t * 13));
		this.brazo.rotation.z = 0.08 * Math.sin(t * 9) - 0.12 * flash;
		this.brazo.position.y = 1.3 + 0.05 * flash;
		this.fuelle.scale.x = 1 + 0.16 * flash;
		this.halo.visible = flash > 0.02;
		(this.halo.material as THREE.MeshBasicMaterial).opacity = 0.95 * flash;
		this.halo.scale.setScalar(0.6 + 0.6 * flash);
	}
}

/* ------------------------------------------------------------------ cosas del pintor, de Picasso y del plomero */
const GOTAS = ['#FF5D6E', '#FFC93C', '#4CC38A', '#4F9DF0', '#B57BFF', '#FFFFFF'];
export function paleta(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	const s = sSuave([[-0.15, -0.02], [-0.11, 0.1], [0.02, 0.135], [0.15, 0.08], [0.165, -0.03], [0.09, -0.075], [0.03, -0.05], [-0.01, -0.09], [-0.09, -0.1]], 50, 0.5);
	s.holes.push(new THREE.Path(vuelta(0.024, 0.02, -0.02, -0.03, 14).map(([x, y]) => new THREE.Vector2(x, y))));
	g.add(pieza(p, s, '#D9A066', 0, 0.018));
	GOTAS.forEach((c, i) => {
		const a = 2.9 - i * 0.55;
		g.add(malla(geo(sElipse(0.023, 0.02, 0.01 + Math.cos(a) * 0.112, 0.022 + Math.sin(a) * 0.07)), p.de(c), 1));
	});
	g.scale.setScalar(k);
	return g;
}
export function pincel(p: Pinturas, color = '#FF5D6E', k = 1) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, -0.1], [0, 0.13]], 0.02, '#E9B949', 0, 0.015), linea(p, [[0, 0.12], [0, 0.165]], 0.028, '#C9D3E6', 0.6, 0.015), pieza(p, sSuave([[-0.02, 0.16], [-0.027, 0.2], [0, 0.255], [0.027, 0.2], [0.02, 0.16]], 20, 0.45), color, 1, 0.014));
	g.scale.setScalar(k);
	return g;
}
export function destapador(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, -0.12], [0, 0.34]], 0.034, '#E3B27A', 0, 0.017), pieza(p, sSuave([[-0.03, 0.42], [-0.05, 0.37], [-0.115, 0.32], [-0.12, 0.29], [0, 0.28], [0.12, 0.29], [0.115, 0.32], [0.05, 0.37], [0.03, 0.42]], 40, 0.4), '#E8505B', 1, 0.02), malla(trazo(arco([-0.075, 0.335], [-0.04, 0.35], [-0.03, 0.39], 6), 0.014), p.de('#FFB3B8'), 2));
	g.scale.setScalar(k);
	return g;
}
export function pinzas(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	for (const l of [-1, 1]) {
		g.add(linea(p, [[l * 0.01, 0.05], [l * 0.045, -0.02], [l * 0.03, -0.12]], 0.034, '#3F7FD0', 0, 0.015));
		g.add(pieza(p, sSuave([[l * 0.004, 0.05], [l * 0.05, 0.08], [l * 0.045, 0.16], [l * 0.01, 0.2], [l * 0.018, 0.13]], 24, 0.4), '#C9D3E6', 0.6, 0.014));
	}
	g.add(pieza(p, sElipse(0.022, 0.022, 0, 0.055), '#8F98B0', 2, 0.012));
	g.scale.setScalar(k);
	return g;
}
export function cajaHerramienta(p: Pinturas) {
	const g = new THREE.Group();
	g.add(malla(trazo([[-0.1, 0.2], [-0.08, 0.29], [0.08, 0.29], [0.1, 0.2]], 0.06), p.de(TINTA), -1), malla(trazo([[-0.1, 0.2], [-0.08, 0.29], [0.08, 0.29], [0.1, 0.2]], 0.028), p.de('#C9D3E6'), -0.5));
	g.add(pieza(p, sCaja(0.42, 0.2, 0.02, 0, 0.1), '#3F7FD0', 0, 0.022, TINTA, true), pieza(p, sCaja(0.44, 0.06, 0.014, 0, 0.19), '#5C9BEA', 1, 0.018), pieza(p, sCaja(0.06, 0.06, 0.01, 0, 0.15), DORADO, 2, 0.013));
	return g;
}
/** perilla suelta de una puerta */
export function perilla(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, 0], [0, -0.1]], 0.026, '#C9D3E6', -1, 0.015), pieza(p, sElipse(0.062, 0.058, 0, 0.03), DORADO, 0, 0.018), malla(geo(sElipse(0.016, 0.02, -0.022, 0.05)), p.de('#FFFFFF', 0.85), 1));
	g.scale.setScalar(k);
	return g;
}
/** burbuja de moco del que se duerme */
export class Burbuja {
	g = new THREE.Group();
	constructor(p: Pinturas) {
		this.g.add(malla(geo(sElipse(0.108, 0.108, 0, 0.1)), p.de(TINTA)), malla(geo(sElipse(0.092, 0.092, 0, 0.1)), p.de('#A9E6FF'), 0.4), malla(geo(sElipse(0.07, 0.066, 0.01, 0.086)), p.de('#CDF3FF'), 0.6), malla(geo(sElipse(0.02, 0.028, -0.036, 0.134)), p.de('#FFFFFF'), 0.9));
		this.g.visible = false;
	}
	poner(k: number, x: number, y: number) {
		this.g.visible = k > 0.03;
		this.g.scale.setScalar(Math.max(0.01, k));
		this.g.position.set(x, y, 22 * CAPA);
	}
}

/** lienzo pintado en su caballete. El dibujo es original: el Inspector hecho de pedacitos */
export const cubista = () =>
	letrero(0.72, 0.92, (c, W, H) => {
		const x = (v: number) => v * W;
		const y = (v: number) => v * H;
		const cara = (ps: number[][], color: string, borde = true) => {
			c.beginPath();
			ps.forEach(([a, b], i) => (i ? c.lineTo(x(a), y(b)) : c.moveTo(x(a), y(b))));
			c.closePath();
			c.fillStyle = color;
			c.fill();
			if (borde) {
				c.strokeStyle = TINTA;
				c.lineWidth = W * 0.018;
				c.lineJoin = 'round';
				c.stroke();
			}
		};
		c.fillStyle = '#FFF3D6';
		c.fillRect(0, 0, W, H);
		cara([[0, 0], [0.55, 0], [0.2, 0.52], [0, 0.4]], '#FF9FB6', false);
		cara([[0.55, 0], [1, 0], [1, 0.45], [0.7, 0.3]], '#8FD8E8', false);
		cara([[0, 0.4], [0.2, 0.52], [0.3, 1], [0, 1]], '#9BE0A6', false);
		cara([[1, 0.45], [0.7, 0.62], [0.72, 1], [1, 1]], '#FFD26B', false);
		// capa y cuello
		cara([[0.12, 1], [0.24, 0.78], [0.5, 0.72], [0.5, 1]], '#2B4C86');
		cara([[0.5, 1], [0.5, 0.72], [0.8, 0.77], [0.9, 1]], '#C2385A');
		cara([[0.4, 0.74], [0.6, 0.74], [0.5, 0.92]], '#F2B33D');
		// cara partida: de frente y de lado al mismo tiempo
		cara([[0.24, 0.32], [0.52, 0.3], [0.5, 0.75], [0.34, 0.72], [0.22, 0.56]], '#F6D2AC');
		cara([[0.52, 0.3], [0.74, 0.34], [0.7, 0.45], [0.88, 0.57], [0.71, 0.61], [0.68, 0.72], [0.5, 0.75]], '#F0A77C');
		// ojo redondo y ojo de almendra, uno más arriba que el otro
		c.lineWidth = W * 0.018;
		c.strokeStyle = TINTA;
		c.fillStyle = '#FFFFFF';
		c.beginPath();
		c.arc(x(0.37), y(0.45), W * 0.088, 0, TAU);
		c.fill();
		c.stroke();
		c.fillStyle = TINTA;
		c.beginPath();
		c.arc(x(0.395), y(0.455), W * 0.042, 0, TAU);
		c.fill();
		cara([[0.54, 0.4], [0.61, 0.365], [0.69, 0.4], [0.61, 0.43]], '#FFFFFF');
		c.beginPath();
		c.arc(x(0.62), y(0.398), W * 0.026, 0, TAU);
		c.fillStyle = TINTA;
		c.fill();
		cara([[0.26, 0.375], [0.46, 0.33], [0.47, 0.355], [0.28, 0.4]], TINTA, false);
		cara([[0.53, 0.33], [0.7, 0.35], [0.7, 0.37], [0.54, 0.355]], TINTA, false);
		// bigote de triángulos y boca chueca
		cara([[0.5, 0.58], [0.2, 0.55], [0.4, 0.65]], '#5A3A8A');
		cara([[0.5, 0.58], [0.82, 0.62], [0.56, 0.66]], '#7D52CC');
		cara([[0.42, 0.675], [0.6, 0.68], [0.52, 0.71]], '#E8505B');
		// sombrero de copa en tres pedazos
		cara([[0.16, 0.33], [0.84, 0.36], [0.82, 0.29], [0.18, 0.26]], '#2B4C86');
		cara([[0.3, 0.27], [0.5, 0.28], [0.48, 0.07], [0.27, 0.1]], '#3F67B4');
		cara([[0.5, 0.28], [0.72, 0.29], [0.76, 0.09], [0.48, 0.07]], '#2B4C86');
		cara([[0.29, 0.235], [0.73, 0.255], [0.735, 0.21], [0.285, 0.19]], '#C2385A');
		c.strokeStyle = TINTA;
		c.lineWidth = W * 0.03;
		c.strokeRect(W * 0.015, W * 0.015, W * 0.97, H - W * 0.03);
	}, 560);

/** letrerito de latón o de madera */
export const placa = (texto: string, w = 0.62, h = 0.15, fondo = DORADO, color = '#5A3A10', px = 520) =>
	letrero(w, h, (c, W, H) => {
		c.fillStyle = TINTA;
		redondo(c, 0, 0, W, H, H * 0.24);
		c.fill();
		c.fillStyle = fondo;
		redondo(c, H * 0.08, H * 0.08, W - H * 0.16, H * 0.84, H * 0.18);
		c.fill();
		c.font = `900 ${H * 0.56}px InterDisplay`;
		const an = c.measureText(texto).width;
		letra(c, texto, W / 2, H * 0.54, H * 0.56 * Math.min(1, (W * 0.88) / an), color);
	}, px);

/** banqueta con cojín */
export function banqueta(p: Pinturas, alto = 0.3, ancho = 0.46, color = '#C2385A') {
	const g = new THREE.Group();
	for (const l of [-1, 1]) g.add(linea(p, [[l * ancho * 0.36, alto - 0.03], [l * ancho * 0.44, 0.02]], 0.04, '#B8703F', -1, 0.02));
	g.add(linea(p, [[-ancho * 0.38, alto * 0.42], [ancho * 0.38, alto * 0.42]], 0.028, '#96572E', -1.4, 0.018), pieza(p, sCaja(ancho, 0.075, 0.034, 0, alto), color, 0, 0.022, TINTA, true));
	return g;
}

/** nubecita de humo que crece y se deshace */
export class Humo {
	g = new THREE.Group();
	private d: {o: THREE.Group; a: number; r: number; v: number}[] = [];
	constructor(p: Pinturas, color = '#FFFFFF', n = 6, semilla = 3) {
		const r = azar(semilla);
		for (let i = 0; i < n; i++) {
			const o = nube(p, [[0, 0, 0.085], [0.075, 0.035, 0.066], [-0.07, 0.03, 0.062], [0.01, 0.08, 0.06]], color, i * 0.3, 0.018);
			this.d.push({o, a: (i / n) * TAU + r(), r: 0.12 + 0.2 * r(), v: 0.8 + 0.5 * r()});
			this.g.add(o);
		}
	}
	/** k: 0 empieza, 1 se acabó */
	poner(k: number, tam = 1) {
		this.g.visible = k > 0 && k < 1;
		if (!this.g.visible) return;
		for (const {o, a, r, v} of this.d) {
			const s = Math.sqrt(k);
			o.position.x = Math.cos(a) * r * s * 1.5 * tam;
			o.position.y = (Math.sin(a) * r * 0.8 * s + 0.36 * k * v) * tam;
			o.scale.setScalar(Math.max(0.001, tam * (0.35 + 1.1 * s) * (1 - k * k)));
		}
	}
}

/** caballete con el lienzo volteado: se gira para enseñar el cuadro */
export class Caballete {
	g = new THREE.Group();
	private lienzo = new THREE.Group();
	private frente: THREE.Mesh;
	private reverso = new THREE.Group();
	constructor(p: Pinturas) {
		for (const x of [-0.36, 0, 0.36]) this.g.add(linea(p, [[x * 0.25, 1.8], [x, 0.02]], 0.042, '#B8703F', x ? -4 : -7, 0.02));
		this.g.add(linea(p, [[-0.34, 0.6], [0.34, 0.6]], 0.05, '#C98A4B', 9, 0.02));
		this.frente = cubista();
		this.reverso.add(pieza(p, sCaja(0.72, 0.92, 0.01), '#EAD6B0', 0, 0.022));
		for (const x of [-0.31, 0.31]) this.reverso.add(malla(trazo([[x, -0.42], [x, 0.42]], 0.06), p.de('#C98A4B'), 1));
		for (const y of [-0.41, 0, 0.41]) this.reverso.add(malla(trazo([[-0.32, y], [0.32, y]], 0.06), p.de('#C98A4B'), 1.4));
		this.lienzo.add(this.frente, this.reverso);
		this.lienzo.position.set(0, 1.1, 4 * CAPA);
		this.g.add(this.lienzo);
		this.gira(0);
	}
	/** 0 de espaldas, 1 de frente */
	gira(k: number) {
		const c = -Math.cos(Math.PI * clamp(k));
		this.lienzo.scale.x = Math.max(0.03, Math.abs(c));
		this.frente.visible = c > 0;
		this.reverso.visible = c <= 0;
	}
}

/** arañita simpática que baja por su hilo mientras el guardia duerme */
export class Arana {
	g = new THREE.Group();
	private bicho = new THREE.Group();
	private patas: THREE.Group[] = [];
	constructor(p: Pinturas) {
		this.g.add(malla(trazo([[0, 0], [0, 4]], 0.011), p.de('#FFFFFF', 0.9), 0));
		const b = this.bicho;
		for (const l of [-1, 1]) for (let i = 0; i < 3; i++) {
			const q = new THREE.Group();
			q.add(malla(trazo(arco([0, 0], [l * 0.07, 0.05 - i * 0.03], [l * 0.095, -0.03 - i * 0.03], 6), 0.017), p.de(TINTA), 0));
			q.position.set(l * 0.035, -0.02 - i * 0.012, 0);
			this.patas.push(q);
			b.add(q);
		}
		b.add(pieza(p, sElipse(0.062, 0.056, 0, -0.02), '#8A5BD0', 1, 0.015), malla(geo(sElipse(0.02, 0.014, -0.02, 0.01)), p.de('#C7A5FF'), 2));
		for (const l of [-1, 1]) b.add(malla(geo(sElipse(0.024, 0.027, l * 0.024, -0.018)), p.de(TINTA), 2.4), malla(geo(sElipse(0.018, 0.021, l * 0.024, -0.018)), p.de('#FFFFFF'), 2.8), malla(geo(sElipse(0.009, 0.011, l * 0.021, -0.022)), p.de(TINTA), 3.2));
		b.add(malla(trazo(arco([-0.014, -0.05], [0, -0.062], [0.014, -0.05], 6), 0.007), p.de(TINTA), 3));
		this.g.add(b);
	}
	/** saluda con una patita */
	poner(x: number, y: number, z: number, t: number, saluda = 0) {
		this.g.position.set(x, y, z);
		this.bicho.rotation.z = 0.12 * Math.sin(t * 5);
		this.patas.forEach((q, i) => (q.rotation.z = (i < 3 ? -1 : 1) * 0.16 * Math.sin(t * 11 + i) + (i === 3 ? saluda * (1.1 + 0.4 * Math.sin(t * 24)) : 0)));
	}
}

/** libreta de policía con renglones */
export function libreta(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(pieza(p, sCaja(0.19, 0.24, 0.014, 0, 0.08), '#FFF8E2', 0, 0.017), pieza(p, sCaja(0.2, 0.05, 0.012, 0, 0.19), '#E8505B', 1, 0.014));
	for (const y of [0.13, 0.09, 0.05, 0.01]) g.add(malla(trazo([[-0.07, y], [y > 0.03 ? 0.07 : 0.01, y]], 0.011), p.de('#8E87A6'), 1));
	for (const x of [-0.06, -0.02, 0.02, 0.06]) g.add(malla(trazo([[x, 0.2], [x, 0.225]], 0.013), p.de(TINTA), 2));
	g.scale.setScalar(k);
	return g;
}
export function lapiz(p: Pinturas, k = 1) {
	const g = new THREE.Group();
	g.add(linea(p, [[0, -0.09], [0, 0.09]], 0.026, '#FFC93C', 0, 0.014), pieza(p, sPuntos([[-0.015, 0.09], [0.015, 0.09], [0, 0.135]]), '#F6D2AC', 0.4, 0.011), linea(p, [[0, -0.1], [0, -0.115]], 0.028, '#FF8FA8', 0.5, 0.013));
	g.scale.setScalar(k);
	return g;
}
/** trapito para limpiar el vidrio */
export function trapo(p: Pinturas) {
	const g = new THREE.Group();
	g.add(pieza(p, sSuave([[-0.1, 0.05], [0, 0.075], [0.1, 0.04], [0.115, -0.06], [0.05, -0.05], [0.02, -0.1], [-0.05, -0.055], [-0.11, -0.075]], 40, 0.5), '#FFD26B', 0, 0.016), malla(trazo(arco([-0.05, 0.03], [-0.02, -0.01], [-0.04, -0.045], 6), 0.01), p.de('#D9962E'), 1));
	return g;
}
