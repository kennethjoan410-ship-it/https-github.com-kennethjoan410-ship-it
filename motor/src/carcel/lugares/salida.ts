import * as THREE from 'three';
import {bola, TAU} from '../../coco/base';
import {geo, type P2, sElipse, sPuntos, TINTA, trazo} from '../../banco/figuras';
import {cielo, type Lugar, luces, nube} from '../../banco/escenarios';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {lerp} from '../../util';
import {arcoPuerta, arbol, fig, jardin, muroCon, PE} from './comun';

/* El portón de salida con la fiesta de despedida que Memo echó a perder. */

/** cara del muro, medio ancho y alto recto del arco */
export const ARCO = {z: -1.3, medio: 0.98, recto: 1.75};

export class Salida implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#D3EEF6', 24, 85);
	private reja = new THREE.Group();
	manta = new THREE.Group();
	private globos: {g: THREE.Group; x: number; y: number; f: number}[] = [];
	private banderas: THREE.Group[] = [];
	private flama: THREE.Group;
	mesa = new THREE.Group();
	constructor() {
		const raiz = this.raiz;
		const {z, medio, recto} = ARCO;
		raiz.add(cielo([[0, '#2A97E4'], [0.45, '#69C5F1'], [0.74, '#C6ECF6'], [1, '#FFF1CE']], 90, 56, -34, 12));
		raiz.add(nube(-3.6, 9.2, -18, 1.5, 3), nube(3.6, 10.6, -19, 1.6, 6));
		const br = muroCon(12, 4.9, ['#F4BCA6', '#F8C8B2', '#EFB09A', '#F6C2A8'], '#D28E7C', 8, 0.22, [arcoPuerta(0, medio, recto)]);
		br.position.z = z;
		raiz.add(br);
		const o = new Obra();
		o.caja('#FBE6C6', 12, 0.2, 0.6, 0, 5.0, z - 0.1).caja('#D98F7E', 12, 0.1, 0.5, 0, 4.86, z - 0.08);
		for (let i = -9; i <= 9; i++) o.caja('#FBE6C6', 0.36, 0.28, 0.5, i * 0.66, 5.23, z - 0.1);
		for (const l of [-1, 1]) o.caja('#D98F7E', 6 - medio - 0.16, 0.42, 0.14, l * (medio + 0.16 + (6 - medio - 0.16) / 2), 0.21, z + 0.05);
		// piedras del arco
		for (let i = 0; i <= 10; i++) {
			const a = (i / 10) * Math.PI;
			o.caja(i % 2 ? '#FBE6C6' : '#F0D2A4', 0.27, 0.34, 0.24, Math.cos(a) * (medio + 0.13), recto + Math.sin(a) * (medio + 0.13), z + 0.06, [0, 0, a - Math.PI / 2]);
		}
		for (const l of [-1, 1]) for (let i = 0; i < 5; i++) o.caja(i % 2 ? '#F0D2A4' : '#FBE6C6', 0.27, 0.35, 0.24, l * (medio + 0.13), 0.175 + i * 0.35, z + 0.06);
		// pasillo oscuro por dentro
		o.caja('#5C6BA8', 3.4, 3.4, 0.06, 0, 1.7, -3.9).caja('#46548C', 3.4, 0.8, 0.08, 0, 0.4, -3.88).caja('#7F8CC2', 3.4, 0.02, 2.6, 0, -0.004, -2.6);
		for (const l of [-1, 1]) o.caja('#6B7ABA', 0.06, 3.4, 2.5, l * 1.6, 1.7, -2.62);
		// suelo: pasto y camino
		o.caja('#79CC7F', 40, 0.1, 14, 0, -0.056, 4).caja('#F2DFB4', 2.2, 0.012, 9, 0, 0.0, 3.1);
		for (let i = 0; i < 9; i++) o.caja('#E5CC98', 2.2, 0.013, 0.035, 0, 0.001, -0.6 + i * 0.95);
		arbol(o, -3.1, -0.9, 1.4, 1);
		arbol(o, 3.2, -0.9, 1.5, 2);
		for (const [x, s, k] of [[-1.62, 0.34, 1], [1.66, 0.36, 2], [-2.15, 0.46, 3], [2.25, 0.44, 4]] as [number, number, number][]) o.mas(bola(s, 2, 0.16, k), ['#48A866', '#56B672', '#3E9A5C'][k % 3], [x, s * 0.6, z + 0.32]);
		raiz.add(o.fin());
		// letrero de salida
		const le = letrero(1.5, 0.44, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 24);
			c.fillStyle = '#1D2030';
			c.fill();
			redondo(c, 14, 14, W - 28, H - 28, 17);
			c.fillStyle = '#2F9E62';
			c.fill();
			letra(c, 'SALIDA', W / 2, H * 0.54, H * 0.56, '#FFFFFF');
		});
		le.position.set(0, recto + medio + 0.5, z + 0.05);
		raiz.add(le);
		// reja que cae
		const r = new Obra();
		const H = recto + medio + 0.1;
		for (let i = 0; i < 9; i++) {
			const x = -0.92 + i * 0.23;
			r.cil('#56669C', 0.032, 0.032, H, x, H / 2 + 0.1, 0, 9).mas(new THREE.ConeGeometry(0.05, 0.13, 8).rotateX(Math.PI), '#4A5A8C', [x, 0.06, 0]);
		}
		for (const y of [0.45, 1.25, 2.05]) r.caja('#4A5A8C', 1.98, 0.075, 0.07, 0, y, 0);
		this.reja.add(r.fin());
		this.reja.position.z = z - 0.08;
		raiz.add(this.reja);
		// manta de despedida
		const mt = letrero(2.75, 0.78, (c, W, HH) => {
			c.beginPath();
			c.moveTo(8, 26);
			c.quadraticCurveTo(W / 2, 74, W - 8, 26);
			c.lineTo(W - 22, HH - 60);
			c.quadraticCurveTo(W / 2, HH - 2, 22, HH - 60);
			c.closePath();
			c.fillStyle = TINTA;
			c.fill();
			c.beginPath();
			c.moveTo(22, 42);
			c.quadraticCurveTo(W / 2, 88, W - 22, 42);
			c.lineTo(W - 34, HH - 74);
			c.quadraticCurveTo(W / 2, HH - 18, 34, HH - 74);
			c.closePath();
			c.fillStyle = '#FFF6E2';
			c.fill();
			const txt = '¡ADIÓS, MEMO!';
			c.font = `900 ${HH * 0.42}px InterDisplay`;
			c.textAlign = 'center';
			c.textBaseline = 'middle';
			const cs = ['#E0263C', '#F07A1A', '#D9A400', '#2F9E62', '#2F7FD6', '#8B54D6'];
			const anchos = [...txt].map((q) => c.measureText(q).width);
			const total = anchos.reduce((a, b) => a + b, 0);
			let x = W / 2 - total / 2;
			[...txt].forEach((q, i) => {
				const cx = x + anchos[i] / 2;
				const u = (cx - W / 2) / (W / 2);
				c.save();
				c.translate(cx, HH * 0.53 + 26 * (1 - u * u));
				c.rotate(-u * 0.07);
				c.fillStyle = cs[i % 6];
				c.fillText(q, 0, 0);
				c.restore();
				x += anchos[i];
			});
		}, 330);
		(mt.material as THREE.MeshBasicMaterial).fog = false;
		this.manta.add(mt);
		this.manta.position.set(0, 4.36, z + 0.12);
		raiz.add(this.manta);
		// banderitas
		const cs = ['#FF5D6E', '#FFD23F', '#4CC38A', '#4F9DF0', '#A477E8', '#FFA23C'];
		for (let i = 0; i < 13; i++) {
			const k = i / 12;
			const x = lerp(-1.95, 1.95, k);
			const y = 3.86 - 0.24 * (1 - (2 * k - 1) ** 2);
			const g = fig(sPuntos([[-0.11, 0], [0.11, 0], [0, -0.21]]), cs[i % 6], 0, 0.02);
			g.position.set(x, y, z + 0.2);
			raiz.add(g);
			this.banderas.push(g);
		}
		const hilo: P2[] = Array.from({length: 25}, (_, i): P2 => [lerp(-2.1, 2.1, i / 24), 3.86 - 0.24 * (1 - ((2 * i) / 24 - 1) ** 2)]);
		const hm = malla(trazo(hilo, 0.02), PE.de(TINTA), 0);
		hm.position.z = z + 0.198;
		raiz.add(hm);
		// racimos de globos
		const poner = (x: number, y: number, c: string, f: number) => {
			const g = new THREE.Group();
			g.add(fig(sPuntos([[0, -0.235], [0.045, -0.29], [-0.045, -0.29]]), c, 0, 0.02), fig(sElipse(0.19, 0.235), c, 0.8, 0.026), malla(geo(sElipse(0.04, 0.065, -0.075, 0.085)), PE.de('#FFFFFF', 0.75), 2));
			g.add(malla(trazo([[0, -0.29], [0.02, -0.6], [-0.02, -0.95]], 0.014), PE.de(TINTA), -0.5));
			g.position.set(x, y, z + 0.5 + f * 0.05);
			raiz.add(g);
			this.globos.push({g, x, y, f});
		};
		for (const l of [-1, 1]) {
			poner(l * 1.42, 2.55, cs[l < 0 ? 0 : 3], 0.2);
			poner(l * 1.72, 2.86, cs[l < 0 ? 1 : 4], 0.6);
			poner(l * 1.3, 2.98, cs[l < 0 ? 2 : 5], 0.9);
		}
		// mesa con pastel
		const m = new Obra();
		m.caja('#FFFFFF', 1.0, 0.05, 0.6, 0, 0.66, 0).caja('#FFE3EC', 0.98, 0.3, 0.58, 0, 0.5, 0);
		for (const x of [-0.42, 0.42]) for (const d of [-0.22, 0.22]) m.cil('#C98A4B', 0.03, 0.03, 0.64, x, 0.32, d, 8);
		m.cil('#D9DDE8', 0.36, 0.36, 0.03, 0, 0.7, 0, 24).cil('#8A5230', 0.3, 0.3, 0.2, 0, 0.81, 0, 24).cil('#FFB3C8', 0.31, 0.31, 0.07, 0, 0.93, 0, 24).cil('#8A5230', 0.19, 0.19, 0.15, 0, 1.03, 0, 20).cil('#FFFFFF', 0.2, 0.2, 0.06, 0, 1.12, 0, 20).cil('#4F9DF0', 0.02, 0.02, 0.16, 0, 1.22, 0, 8);
		for (let i = 0; i < 9; i++) {
			const a = (i / 9) * TAU;
			m.mas(bola(0.035, 1, 0, 1), '#FFFFFF', [Math.cos(a) * 0.27, 0.985, Math.sin(a) * 0.27]).mas(bola(0.03, 1, 0, 1), '#E0263C', [Math.cos(a + 0.35) * 0.27, 1.0, Math.sin(a + 0.35) * 0.27]);
		}
		this.mesa.add(m.fin());
		this.flama = fig(sPuntos([[0, 0.1], [0.032, 0.035], [0.024, -0.01], [0, -0.022], [-0.024, -0.01], [-0.032, 0.035]]), '#FFB02E', 0, 0.014);
		this.flama.position.set(0, 1.33, 0);
		this.mesa.add(this.flama);
		this.mesa.position.set(-1.32, 0, -0.15);
		raiz.add(this.mesa);
		jardin(raiz, -3.4, -1.2, -0.4, 3.2, 40, 6);
		jardin(raiz, 1.2, 3.4, -0.4, 3.2, 40, 12);
		luces(raiz, '#FFFFFF', '#B5DDA2', 2.15, '#FFF1D6', 2.0, [-3, 8, 8], [0, 1.2, -0.3], 5);
	}
	/** t: segundos; baja: 0 reja arriba, 1 abajo; apaga: vela (0 prendida); suelta: los globos se van (segundos) */
	poner(t: number, baja: number, apaga = 0, suelta = 0) {
		this.reja.position.y = lerp(2.75, 0, baja);
		this.reja.visible = baja > 0.001;
		for (const q of this.globos) {
			const s = Math.max(0, suelta - q.f * 0.35);
			q.g.position.set(q.x + 0.04 * Math.sin(t * 1.5 + q.f * 9) + 0.25 * s * Math.sin(q.f * 7 + 1), q.y + 0.05 * Math.sin(t * 1.9 + q.f * 6) + 1.5 * s * s, ARCO.z + 0.5 + q.f * 0.05);
			q.g.rotation.z = 0.07 * Math.sin(t * 1.7 + q.f * 5);
		}
		this.banderas.forEach((b, i) => (b.rotation.z = 0.16 * Math.sin(t * 3 + i * 0.9)));
		this.flama.visible = apaga < 1;
		this.flama.scale.set(1 - apaga, (1 + 0.12 * Math.sin(t * 21)) * (1 - apaga), 1);
	}
}
