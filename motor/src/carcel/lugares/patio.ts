import * as THREE from 'three';
import {bola, type V3} from '../../coco/base';
import {sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {cielo, ladrillos, type Lugar, luces, nube} from '../../banco/escenarios';
import {letra, letrero, Obra, redondo} from '../../banco/lobby';
import {malla} from '../../banco/monito';
import {arbol, fig, jardin, PE, rotulo} from './comun';

/* El patio de atrás: malla, arbustos, una casa de perro vacía... y los verdaderos guardias. */

/** arbusto largo de donde salen los gansos */
export const SETO = {z: -1.35, alto: 0.8};
export const CASA: V3 = [1.12, 0, -0.75];
export const AVISO: V3 = [-1.1, 1.62, -0.85];

export class Patio implements Lugar {
	raiz = new THREE.Group();
	niebla = new THREE.Fog('#D3EEF6', 24, 85);
	/** rama que tapa la palabra del letrero */
	rama = new THREE.Group();
	/** cartón de "se alquila" */
	alquila = new THREE.Group();
	constructor() {
		const raiz = this.raiz;
		raiz.add(cielo([[0, '#2A97E4'], [0.45, '#69C5F1'], [0.74, '#C6ECF6'], [1, '#FFF1CE']], 90, 56, -34, 12));
		raiz.add(nube(-3.2, 6.4, -16, 1.4, 3), nube(3.0, 7.9, -18, 1.3, 6), nube(8.4, 6.6, -17, 1.5, 11), nube(0.3, 10.4, -19, 1.7, 9));
		const o = new Obra();
		o.mas(new THREE.SphereGeometry(9, 32, 16), '#8FD68A', [-5, -6.4, -14]).mas(new THREE.SphereGeometry(9, 32, 16), '#7CC97C', [6, -6.8, -13]).mas(new THREE.SphereGeometry(8, 32, 16), '#8FD68A', [15, -5.6, -14]);
		// muro del fondo con torre
		const br = ladrillos(26, 2.9, ['#F4BCA6', '#F8C8B2', '#EFB09A', '#F6C2A8'], '#D28E7C', 8, 0.22);
		br.position.set(5, 1.45, -4.2);
		raiz.add(br);
		o.caja('#FBE6C6', 26, 0.18, 0.5, 5, 2.96, -4.25);
		for (let i = 0; i < 40; i++) o.caja('#FBE6C6', 0.36, 0.24, 0.4, -7.6 + i * 0.65, 3.16, -4.25);
		for (const x of [2.55, 9.6]) {
			o.caja('#F4BCA6', 1.3, 4.7, 0.9, x, 2.35, -4.35).caja('#FBE6C6', 1.6, 0.18, 1.2, x, 4.76, -4.35).caja('#5C6BA8', 1.2, 0.95, 0.8, x, 5.32, -4.35).caja('#FFE9A8', 0.92, 0.55, 0.82, x, 5.36, -4.32).caja('#FBE6C6', 1.6, 0.12, 1.2, x, 5.84, -4.35);
			o.mas(new THREE.ConeGeometry(1.15, 0.8, 4).rotateY(Math.PI / 4), '#E0607E', [x, 6.28, -4.35]);
		}
		// suelo
		o.caja('#79CC7F', 60, 0.1, 18, 5, -0.05, 2);
		o.mas(new THREE.CylinderGeometry(1, 1, 0.012, 30).scale(3.2, 1, 0.75), '#F2DFB4', [0.3, 0.001, 0.95]).mas(new THREE.CylinderGeometry(1, 1, 0.012, 30).scale(3.4, 1, 0.7), '#F2DFB4', [5.4, 0.001, 0.9]);
		arbol(o, -3.1, -3.0, 1.5, 1);
		arbol(o, 6.4, -3.1, 1.7, 2);
		// postes de la malla
		for (let i = 0; i < 12; i++) o.cil('#8E9AC0', 0.045, 0.045, 2.35, -5 + i * 1.7, 1.17, -2.3, 9).mas(bola(0.075, 1, 0, 1), '#FFC93C', [-5 + i * 1.7, 2.4, -2.3]);
		for (const y of [0.12, 2.25]) o.cil('#8E9AC0', 0.03, 0.03, 20, 4.4, y, -2.3, 7, [0, 0, Math.PI / 2]);
		// arbusto largo
		for (let i = 0; i < 26; i++) {
			const x = -5 + i * 0.58;
			const s = 0.42 + 0.07 * Math.sin(i * 2.1);
			o.mas(bola(s, 2, 0.16, i + 2), ['#48A866', '#56B672', '#3E9A5C'][i % 3], [x, 0.36 + 0.05 * Math.sin(i * 1.3), SETO.z + 0.06 * Math.sin(i * 3.1)]);
		}
		// casa del perro, vacía
		const [cx, , cz] = CASA;
		o.caja('#F6A6B8', 0.9, 0.72, 0.8, cx, 0.36, cz);
		raiz.add(o.fin());
		const t = new Obra();
		for (const l of [-1, 1]) t.caja('#E0465E', 0.78, 0.08, 1.0, cx + l * 0.27, 0.93, cz + 0.02, [0, 0, -l * 0.72]);
		raiz.add(t.fin());
		const fr = fig(sPuntos([[-0.45, 0.36], [0.45, 0.36], [0, 0.78]]), '#F6A6B8', 0, 0.001);
		fr.position.set(cx, 0.36, cz + 0.402);
		const pu = fig(sPuntos([[-0.2, 0], [0.2, 0], [0.2, 0.3], [0.17, 0.42], [0.1, 0.5], [0, 0.53], [-0.1, 0.5], [-0.17, 0.42], [-0.2, 0.3]]), '#4A2F4F', 0, 0.026);
		pu.position.set(cx, 0.02, cz + 0.41);
		// telaraña en la puerta
		const tel = new THREE.Group();
		for (let i = 0; i < 4; i++) tel.add(malla(trazo([[0.2, 0.42], [0.2 - 0.24 * Math.cos(i * 0.5), 0.42 - 0.24 * Math.sin(i * 0.5)]], 0.007), PE.de('#FFFFFF', 0.8), 2));
		for (const r of [0.09, 0.16, 0.22]) tel.add(malla(trazo(Array.from({length: 7}, (_, i): [number, number] => [0.2 - r * Math.cos(i * 0.25), 0.42 - r * Math.sin(i * 0.25)]), 0.006), PE.de('#FFFFFF', 0.8), 2));
		pu.add(tel);
		raiz.add(fr, pu);
		const al = letrero(0.62, 0.32, (c, W, H) => {
			redondo(c, 4, 4, W - 8, H - 8, 18);
			c.fillStyle = TINTA;
			c.fill();
			redondo(c, 13, 13, W - 26, H - 26, 12);
			c.fillStyle = '#FFE27A';
			c.fill();
			letra(c, 'SE', W / 2, H * 0.3, H * 0.3, TINTA);
			letra(c, 'ALQUILA', W / 2, H * 0.66, H * 0.36, '#E0263C');
		}, 420);
		this.alquila.add(al);
		this.alquila.position.set(cx, 0.76, cz + 0.55);
		this.alquila.rotation.z = -0.1;
		raiz.add(this.alquila);
		this.malla();
		// letrero: cuidado con el... (la rama tapa lo demás)
		const av = rotulo(1.24, 1.0, AVISO[1], (c, W, H) => {
			redondo(c, 5, 5, W - 10, H - 10, 34);
			c.fillStyle = TINTA;
			c.fill();
			redondo(c, 18, 18, W - 36, H - 36, 24);
			c.fillStyle = '#FFD23F';
			c.fill();
			letra(c, '¡CUIDADO', W / 2, H * 0.22, H * 0.185, TINTA);
			letra(c, 'CON EL', W / 2, H * 0.42, H * 0.17, TINTA);
			redondo(c, W * 0.08, H * 0.54, W * 0.84, H * 0.35, 20);
			c.fillStyle = '#E0263C';
			c.fill();
			letra(c, 'GANSO!', W / 2, H * 0.72, H * 0.27, '#FFFFFF');
		}, 440);
		av.position.set(AVISO[0], 0, AVISO[2]);
		raiz.add(av);
		this.hacerRama();
		this.rama.position.set(AVISO[0] - 0.8, AVISO[1] - 0.3, AVISO[2] + 0.05);
		raiz.add(this.rama);
		jardin(raiz, -3.5, 9, -0.9, 3.4, 170, 8);
		luces(raiz, '#FFFFFF', '#B5DDA2', 2.15, '#FFF1D6', 2.1, [-3.5, 8, 8], [1, 1, 0], 6);
	}
	/** material de la malla: se aclara cuando pasa rápido por detrás */
	alambre!: THREE.MeshBasicMaterial;
	/** malla de alambre */
	private malla() {
		const g = letrero(3.4, 2.1, (c, W, H) => {
			c.strokeStyle = 'rgba(236,241,252,0.85)';
			c.lineWidth = 4;
			const p = W / 14;
			for (let i = -14; i < 28; i++) {
				c.beginPath();
				c.moveTo(i * p, 0);
				c.lineTo(i * p + H, H);
				c.moveTo(i * p, H);
				c.lineTo(i * p + H, 0);
				c.stroke();
			}
		}, 260);
		this.alambre = g.material as THREE.MeshBasicMaterial;
		for (let i = 0; i < 6; i++) {
			const m = i ? g.clone() : g;
			m.position.set(-3.3 + i * 3.4, 1.19, -2.3);
			this.raiz.add(m);
		}
	}
	private hacerRama() {
		const g = new THREE.Group();
		g.add(malla(trazo([[-0.25, 0.1], [0.25, 0.04], [0.75, -0.02], [1.24, 0.03]], 0.075), PE.de(TINTA), 0), malla(trazo([[-0.25, 0.1], [0.25, 0.04], [0.75, -0.02], [1.24, 0.03]], 0.04), PE.de('#8A5A3A'), 0.4));
		const hoja = sSuave([[0, 0], [0.1, 0.09], [0.26, 0.1], [0.4, 0], [0.26, -0.1], [0.1, -0.09]], 40, 0.4);
		const lista: [number, number, number, string][] = [[0.18, 0.06, 0.9, '#4FAF63'], [0.42, 0.03, -0.75, '#65C376'], [0.36, 0.05, 0.35, '#5FBE6E'], [0.62, 0.0, 0.95, '#4FAF63'], [0.7, -0.01, -0.55, '#65C376'], [0.86, 0.0, 0.5, '#7DD184'], [0.96, 0.0, -0.85, '#4FAF63'], [1.08, 0.02, 0.1, '#65C376'], [0.55, 0.0, -0.2, '#7DD184']];
		lista.forEach(([x, y, a, c], i) => {
			const h = fig(hoja, c, 1 + i * 0.9, 0.022);
			h.add(malla(trazo([[0.05, 0], [0.34, 0]], 0.011), PE.de('#2F7F48', 0.8), 1));
			h.position.x = x;
			h.position.y = y;
			h.rotation.z = a;
			g.add(h);
		});
		this.rama.add(g);
	}
}
