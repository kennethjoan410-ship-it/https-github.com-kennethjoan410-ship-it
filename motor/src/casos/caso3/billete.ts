import * as THREE from 'three';
import {caraMemo} from '../../banco/escenarios';
import {arco, Boca, CAPA, geo, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from '../../banco/figuras';
import {letra, letrero} from '../../banco/lobby';
import {Mano, Miembro} from '../../banco/miembro';
import {malla, pieza, Pinturas, type Postura} from '../../banco/monito';
import {TAU} from '../../coco/base';
import {Estallido} from '../../coco/efectos';
import {azar, clamp, lerp} from '../../util';
import {nube} from '../elenco';

/* El billete feo de la serie: un dólar de caricatura, dibujado a mano y mal escrito, que está vivo y se ofende.
   Brazos de manguera, guantes blancos y ojos de pastel, como los dibujos animados de los años treinta.
   El origen queda al centro del papel. */

export const PAPEL = {w: 0.98, h: 0.47};
/** centro y tamaño del óvalo del retrato */
const OV = {x: 0, y: 0.022, rx: 0.2, ry: 0.196};
/** la cara es más grande que el dibujo de base */
const KC = 1.22;
const VERDE = '#2F7A4A';
const CLARO = '#F6F8DC';
const PIEL = '#F8CB9E';
export type Retrato = 'nada' | 'feo' | 'memo' | 'tu';

/** el dibujo del billete: chueco a propósito, con una gallina en lugar de águila */
export function dibujaBillete(c: CanvasRenderingContext2D, W: number, H: number, cara: Retrato = 'feo', nombre = 'WAHSINGTON') {
	const r = azar(11);
	const u = W / 1.0; // un metro de papel en puntos
	const X = (x: number) => W / 2 + x * u;
	const Y = (y: number) => H / 2 - y * u;
	const w = PAPEL.w / 2;
	const h = PAPEL.h / 2;
	const orilla = (m: number, tiembla: number) => {
		const ps: P2[] = [];
		const lado = (a: P2, b: P2, n: number) => {
			for (let i = 0; i < n; i++) ps.push([lerp(a[0], b[0], i / n) + tiembla * (r() - 0.5), lerp(a[1], b[1], i / n) + tiembla * (r() - 0.5)]);
		};
		lado([-w + m, h - m], [w - m - 0.075, h - m + 0.004], 9);
		lado([w - m - 0.075, h - m + 0.004], [w - m, h - m - 0.07], 1);
		lado([w - m, h - m - 0.07], [w - m - 0.006, -h + m], 5);
		lado([w - m - 0.006, -h + m], [-w + m + 0.008, -h + m + 0.008], 10);
		lado([-w + m + 0.008, -h + m + 0.008], [-w + m, h - m], 5);
		c.beginPath();
		ps.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
		c.closePath();
	};
	c.lineJoin = c.lineCap = 'round';
	orilla(0, 0.006);
	c.fillStyle = '#C9EBAE';
	c.fill();
	c.strokeStyle = TINTA;
	c.lineWidth = u * 0.02;
	c.stroke();
	// manchas del papel y rayitas
	c.save();
	c.clip();
	for (const [x, y, k, o] of [[-0.3, 0.1, 0.12, 0.5], [0.33, -0.08, 0.15, 0.5], [0.12, 0.2, 0.09, 0.4]]) {
		c.globalAlpha = o;
		c.fillStyle = '#B4DE96';
		c.beginPath();
		c.ellipse(X(x), Y(y), k * u, k * u * 0.6, 0.4, 0, TAU);
		c.fill();
	}
	c.globalAlpha = 1;
	// esquina doblada
	c.fillStyle = '#93C57A';
	c.beginPath();
	c.moveTo(X(w - 0.082), Y(h));
	c.lineTo(X(w - 0.07), Y(h - 0.066));
	c.lineTo(X(w), Y(h - 0.074));
	c.closePath();
	c.fill();
	c.lineWidth = u * 0.009;
	c.stroke();
	c.restore();
	c.strokeStyle = VERDE;
	c.lineWidth = u * 0.0105;
	orilla(0.034, 0.012);
	c.stroke();
	// los unos: uno normal, uno al revés, uno gordo y uno de cabeza
	const uno = (x: number, y: number, k: number, giro: number, espejo = 1, alto = 1) => {
		c.save();
		c.translate(X(x), Y(y));
		c.rotate(giro);
		c.fillStyle = CLARO;
		c.beginPath();
		c.ellipse(0, 0, u * k, u * k * 0.92, 0, 0, TAU);
		c.fill();
		c.strokeStyle = VERDE;
		c.lineWidth = u * 0.009;
		c.stroke();
		c.scale(espejo, alto);
		letra(c, '1', 0, u * k * 0.08, u * k * 1.62, VERDE);
		c.restore();
	};
	uno(-0.4, 0.147, 0.054, -0.14);
	uno(0.374, 0.142, 0.046, 0.2, -1);
	uno(-0.398, -0.142, 0.063, 0.24);
	uno(0.402, -0.146, 0.05, -0.1, 1, -1);
	// «UN DÓLAR» con cada letra por su lado
	const chueco = (s: string, x0: number, x1: number, y: number, tam: number, color: string, baila: number) => {
		[...s].forEach((l, i) => {
			c.save();
			c.translate(X(lerp(x0, x1, s.length > 1 ? i / (s.length - 1) : 0.5)), Y(y + baila * (r() - 0.5)));
			c.rotate((r() - 0.5) * baila * 9);
			letra(c, l, 0, 0, u * tam * (0.92 + 0.2 * r()), color);
			c.restore();
		});
	};
	chueco('UN', -0.316, -0.266, 0.152, 0.07, VERDE, 0.018);
	chueco('DÓLAR', 0.214, 0.314, 0.166, 0.046, VERDE, 0.012);
	// la gallina que quería ser águila
	c.save();
	c.translate(X(-0.3), Y(-0.004));
	c.strokeStyle = VERDE;
	c.fillStyle = CLARO;
	c.lineWidth = u * 0.0085;
	const k = u * 0.001;
	c.beginPath();
	c.moveTo(-52 * k, -18 * k);
	c.bezierCurveTo(-58 * k, 44 * k, 48 * k, 52 * k, 50 * k, -14 * k);
	c.bezierCurveTo(24 * k, 6 * k, -2 * k, 6 * k, -12 * k, -26 * k);
	c.bezierCurveTo(-14 * k, -62 * k, -52 * k, -58 * k, -52 * k, -18 * k);
	c.closePath();
	c.fill();
	c.stroke();
	c.beginPath();
	c.moveTo(-54 * k, -34 * k);
	c.lineTo(-76 * k, -26 * k);
	c.lineTo(-54 * k, -20 * k);
	c.moveTo(-42 * k, -54 * k);
	c.lineTo(-40 * k, -72 * k);
	c.lineTo(-30 * k, -60 * k);
	c.lineTo(-22 * k, -72 * k);
	c.lineTo(-18 * k, -50 * k);
	c.moveTo(-12 * k, 38 * k);
	c.lineTo(-14 * k, 62 * k);
	c.lineTo(-28 * k, 66 * k);
	c.moveTo(14 * k, 38 * k);
	c.lineTo(16 * k, 62 * k);
	c.lineTo(2 * k, 66 * k);
	c.moveTo(-4 * k, 12 * k);
	c.quadraticCurveTo(14 * k, 24 * k, 28 * k, 8 * k);
	c.stroke();
	c.fillStyle = VERDE;
	c.beginPath();
	c.arc(-36 * k, -34 * k, 5.4 * k, 0, TAU);
	c.fill();
	c.restore();
	// la estrella con cara
	c.save();
	c.translate(X(0.318), Y(0.0));
	c.rotate(0.16);
	c.beginPath();
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + (i / 10) * TAU;
		const q = (i % 2 ? 30 : 60 + 9 * (r() - 0.5)) * k;
		if (i) c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
		else c.moveTo(Math.cos(a) * q, Math.sin(a) * q);
	}
	c.closePath();
	c.fillStyle = CLARO;
	c.fill();
	c.strokeStyle = VERDE;
	c.lineWidth = u * 0.0085;
	c.stroke();
	c.fillStyle = VERDE;
	c.beginPath();
	c.arc(-9 * k, -5 * k, 4.4 * k, 0, TAU);
	c.arc(10 * k, -6 * k, 4.4 * k, 0, TAU);
	c.fill();
	c.lineWidth = u * 0.006;
	c.beginPath();
	c.arc(0, 3 * k, 11 * k, 0.3, Math.PI - 0.3);
	c.stroke();
	c.restore();
	// óvalo del retrato
	c.fillStyle = cara === 'tu' ? '#4A3F8A' : CLARO;
	c.beginPath();
	c.ellipse(X(OV.x), Y(OV.y), OV.rx * u, OV.ry * u, 0.05, 0, TAU);
	c.fill();
	c.strokeStyle = VERDE;
	c.lineWidth = u * 0.017;
	c.stroke();
	c.strokeStyle = '#8CC77A';
	c.lineWidth = u * 0.005;
	c.beginPath();
	c.ellipse(X(OV.x), Y(OV.y), (OV.rx - 0.017) * u, (OV.ry - 0.017) * u, 0.05, 0, TAU);
	c.stroke();
	if (cara === 'feo') caraFea(c, X(OV.x), Y(OV.y + 0.012), u * KC);
	if (cara === 'memo') caraMemo(c, X(OV.x), Y(OV.y - 0.022), 0.13 * u, 'feliz');
	if (cara === 'tu') letra(c, '?', X(OV.x), Y(OV.y - 0.004), u * 0.25, '#FFE07A');
	// listón con el nombre
	c.fillStyle = CLARO;
	c.strokeStyle = VERDE;
	c.lineWidth = u * 0.009;
	c.beginPath();
	c.moveTo(X(-0.262), Y(-0.142));
	c.quadraticCurveTo(X(0), Y(-0.164), X(0.268), Y(-0.136));
	c.lineTo(X(0.256), Y(-0.202));
	c.quadraticCurveTo(X(0), Y(-0.222), X(-0.252), Y(-0.205));
	c.closePath();
	c.fill();
	c.stroke();
	chueco(nombre, -0.218, 0.222, -0.18, 0.056, VERDE, 0.011);
}
/** la cara fea en dibujo quieto, para los billetes que vuelan */
export function caraFea(c: CanvasRenderingContext2D, x: number, y: number, u: number) {
	c.save();
	c.translate(x, y);
	c.scale(u, u);
	c.strokeStyle = TINTA;
	c.lineWidth = 0.011;
	const bola = (a: number, b: number, rx: number, ry: number, color: string, borde = true) => {
		c.beginPath();
		c.ellipse(a, -b, rx, ry, 0, 0, TAU);
		c.fillStyle = color;
		if (borde) c.stroke();
		c.fill();
	};
	for (const [a, b, q] of [[-0.1, 0.0, 0.048], [0.1, 0.0, 0.048], [-0.085, 0.064, 0.046], [0.085, 0.064, 0.046], [0, 0.088, 0.054], [-0.1, -0.058, 0.04], [0.1, -0.058, 0.04]]) bola(a, b, q, q, '#FFFFFF');
	bola(0, -0.02, 0.09, 0.106, PIEL);
	bola(-0.042, 0.022, 0.036, 0.047, '#FFFFFF');
	bola(0.043, 0.014, 0.029, 0.038, '#FFFFFF');
	bola(-0.028, 0.014, 0.016, 0.022, TINTA, false);
	bola(0.032, 0.008, 0.014, 0.018, TINTA, false);
	bola(0.004, -0.034, 0.03, 0.025, '#EF8E78');
	c.beginPath();
	c.moveTo(-0.045, 0.078);
	c.quadraticCurveTo(0.004, 0.106, 0.05, 0.07);
	c.stroke();
	c.restore();
}

/** ojo de pastel, como los de los dibujos viejos */
class OjoP {
	g = new THREE.Group();
	private abre = new THREE.Group();
	private iris = new THREE.Group();
	private feliz: THREE.Mesh;
	private cerrado: THREE.Mesh;
	constructor(p: Pinturas, private rx: number, private ry: number) {
		this.abre.add(malla(geo(sElipse(rx + 0.0085, ry + 0.0085)), p.de(TINTA)), malla(geo(sElipse(rx, ry)), p.de('#FFFFFF'), 0.4));
		const a = rx * 0.52;
		const b = ry * 0.6;
		this.iris.add(malla(geo(sElipse(a, b)), p.de(TINTA)), malla(geo(sPuntos([[0, 0], [a * 1.15, b * 0.95], [a * 0.35, b * 1.25]])), p.de('#FFFFFF'), 0.3));
		this.iris.position.z = 0.8 * CAPA;
		this.abre.add(this.iris);
		this.feliz = malla(trazo(arco([-rx * 0.95, -ry * 0.25], [0, ry * 0.95], [rx * 0.95, -ry * 0.25], 10), 0.015), p.de(TINTA), 1);
		this.cerrado = malla(trazo(arco([-rx, ry * 0.12], [0, -ry * 0.55], [rx, ry * 0.12], 10), 0.015), p.de(TINTA), 1);
		this.g.add(this.abre, this.feliz, this.cerrado);
	}
	poner(e: string, parpadeo: number, px: number, py: number) {
		const abierto = e === 'normal' || e === 'susto' || e === 'medio';
		this.abre.visible = abierto;
		this.feliz.visible = e === 'feliz';
		this.cerrado.visible = e === 'dormido';
		this.abre.scale.set(e === 'susto' ? 1.16 : 1, (e === 'susto' ? 1.22 : e === 'medio' ? 0.6 : 1) * (1 - 0.92 * parpadeo), 1);
		this.iris.scale.setScalar(e === 'susto' ? 0.62 : 1);
		this.iris.position.x = clamp(px, -1, 1) * this.rx * 0.42;
		this.iris.position.y = clamp(py, -1, 1) * this.ry * 0.36;
	}
}

export type PoseB = Postura & {/** 0 plano, 1 papel ondeando */ onda?: number; fase?: number; /** patitas: paso de -1 a 1; sin valor, no se ven */ anda?: number; /** 0 a 1: lagrimones */ llora?: number; rubor?: number};

const HOMBRO: P2 = [0.468, -0.02];
export class Billete {
	p = new Pinturas();
	g = new THREE.Group();
	private giro = new THREE.Group();
	private hoja: THREE.Mesh;
	private base: Float32Array;
	private cara = new THREE.Group();
	private cabeza = new THREE.Group();
	private ojos: [OjoP, OjoP];
	private cejas: [THREE.Mesh, THREE.Mesh];
	private boca: Boca;
	private diente: THREE.Group;
	private rubor = new THREE.Group();
	private gotas: THREE.Mesh[] = [];
	private brazos: {m: Miembro; mano: Mano; g: THREE.Group; en: THREE.Group}[] = [];
	private patas: THREE.Group[] = [];
	lentes = new THREE.Group();
	enI: THREE.Group;
	enD: THREE.Group;
	constructor() {
		const p = this.p;
		const W = 1.0;
		const H = W * 0.5;
		const l = letrero(W, H, (c, a, b) => dibujaBillete(c, a, b, 'nada'), 900);
		const mat = l.material as THREE.MeshBasicMaterial;
		mat.side = THREE.DoubleSide;
		mat.alphaTest = 0.35;
		l.geometry.dispose();
		const g = new THREE.PlaneGeometry(W, H, 30, 1);
		this.base = Float32Array.from(g.attributes.position.array);
		this.hoja = new THREE.Mesh(g, mat);
		this.hoja.castShadow = true;
		// ---- la cara: peluca de algodón, papa con ojos chuecos y un solo diente
		const c = this.cabeza;
		c.add(nube(p, [[-0.1, 0.0, 0.048], [0.1, 0.0, 0.048], [-0.085, 0.064, 0.046], [0.085, 0.064, 0.046], [-0.1, -0.058, 0.04], [0.1, -0.058, 0.04]], '#FFFFFF', 0, 0.011));
		c.add(pieza(p, sSuave([[0, 0.088], [-0.064, 0.078], [-0.09, 0.018], [-0.078, -0.044], [-0.094, -0.082], [-0.046, -0.126], [0.03, -0.122], [0.085, -0.092], [0.072, -0.042], [0.088, 0.018], [0.058, 0.08]], 60, 0.5), PIEL, 1.6, 0.011));
		c.add(malla(geo(sSuave([[0.02, -0.119], [0.08, -0.09], [0.068, -0.042], [0.083, 0.018], [0.058, 0.07], [0.066, 0.01], [0.052, -0.05], [0.058, -0.084]], 30, 0.45)), p.de('#C9763E', 0.25), 2.5));
		c.add(nube(p, [[-0.054, 0.084, 0.034], [0.004, 0.1, 0.038], [0.058, 0.082, 0.032]], '#FFFFFF', 3, 0.011));
		for (const [x, y, a] of [[-0.098, 0.004, 0.02], [0.1, 0.004, 0.02], [0.006, 0.1, 0.016]]) c.add(malla(trazo(arco([x - a, y + a * 0.4], [x, y - a], [x + a, y + a * 0.4], 7), 0.007), p.de('#B9C2D6'), x > 0.05 || x < -0.05 ? 1.2 : 4.4));
		this.ojos = [new OjoP(p, 0.036, 0.047), new OjoP(p, 0.029, 0.038)];
		this.ojos[0].g.position.set(-0.042, 0.022, 4 * CAPA);
		this.ojos[1].g.position.set(0.043, 0.014, 4 * CAPA);
		this.cejas = [-1, 1].map(() => malla(trazo(arco([-0.027, 0], [0, 0.012], [0.027, 0]), 0.016), p.de(TINTA), 6)) as [THREE.Mesh, THREE.Mesh];
		c.add(this.ojos[0].g, this.ojos[1].g, ...this.cejas, pieza(p, sElipse(0.03, 0.025, 0.004, -0.034), '#EF8E78', 6.4, 0.01), malla(geo(sElipse(0.007, 0.005, -0.004, -0.024)), p.de('#FFFFFF', 0.8), 7.4));
		c.add(malla(geo(sElipse(0.0062, 0.0062, 0.062, -0.066)), p.de('#8A4A2E'), 3), malla(trazo([[0.063, -0.064], [0.075, -0.05]], 0.004), p.de('#8A4A2E'), 3));
		for (const s of [-1, 1]) this.rubor.add(malla(geo(sElipse(0.021, 0.014, s * 0.063, -0.04)), p.de('#F0505A', 0.45), 2.9));
		c.add(this.rubor);
		this.boca = new Boca(p.de(TINTA), p.de('#7A1F2B'), p.de('#F0707A'), p.de('#7A1F2B'), 0.12);
		this.boca.g.position.set(-0.002, -0.084, 4 * CAPA);
		this.boca.g.scale.set(0.52, 0.5, 1);
		this.diente = pieza(p, sCaja(0.014, 0.018, 0.003, 0, -0.009), '#FFFFFF', 5.2, 0.006);
		c.add(this.boca.g, this.diente);
		const gota = sSuave([[0, 0.019], [-0.0105, -0.002], [0, -0.013], [0.0105, -0.002]], 20, 0.5);
		for (let i = 0; i < 6; i++) {
			const q = malla(geo(gota), p.de('#4FB6FF'), 8 + 0.1 * i);
			this.gotas.push(q);
			c.add(q);
		}
		// lentes de estrella de cine
		for (const s of [-1, 1]) this.lentes.add(pieza(p, sSuave([[s * 0.008, 0.032], [s * 0.074, 0.038], [s * 0.082, 0.0], [s * 0.05, -0.028], [s * 0.014, -0.012]], 26, 0.4), '#241E3A', 0, 0.009, '#FF5D8F'), malla(trazo([[s * 0.03, 0.02], [s * 0.045, -0.006]], 0.008), p.de('#FFFFFF', 0.85), 1.6));
		this.lentes.position.set(0, 0.018, 9 * CAPA);
		c.add(this.lentes);
		this.cara.add(c);
		this.cara.position.set(OV.x, OV.y + 0.012, 1.2 * CAPA);
		this.cara.scale.set(KC, KC, 1);
		// ---- brazos de manguera, guantes blancos y zapatones
		for (const s of [-1, 1]) {
			const g1 = new THREE.Group();
			const m = new Miembro(p, {r: [0.021, 0.019, 0.017], tela: '#2F8F56', borde: 0.013, fundido: false});
			const mano = new Mano(p, '#FFFFFF', 0.86);
			const en = new THREE.Group();
			g1.add(m.atras, m.frente, mano.g, en);
			g1.position.z = 16 * CAPA;
			this.brazos.push({m, mano, g: g1, en});
			const pt = new THREE.Group();
			pt.add(malla(trazo([[0, 0], [0, -0.2]], 0.062), p.de(TINTA)), malla(trazo([[0, 0], [0, -0.2]], 0.036), p.de('#2F8F56'), 0.4));
			pt.add(pieza(p, sSuave([[-0.05, -0.245], [-0.05, -0.185], [0, -0.17], [0.05, -0.185], [0.108, -0.2], [0.118, -0.245]], 30, 0.45), '#E8505B', 1, 0.014));
			pt.position.set(s * 0.17, -PAPEL.h / 2 + 0.02, -4 * CAPA);
			this.patas.push(pt);
			this.giro.add(pt, g1);
		}
		this.enI = this.brazos[0].en;
		this.enD = this.brazos[1].en;
		this.giro.add(this.hoja, this.cara);
		this.g.add(this.giro);
		this.limpia();
	}
	limpia() {
		this.g.visible = false;
		this.g.scale.setScalar(1);
		this.lentes.visible = false;
		this.p.tono(BLANCO);
		(this.hoja.material as THREE.MeshBasicMaterial).color.copy(BLANCO);
	}
	/** altura de los pies debajo del centro (con patitas) */
	static readonly PIES = PAPEL.h / 2 - 0.02 + 0.245;
	poner(q: PoseB, cam: THREE.Vector3) {
		this.g.visible = q.visible ?? true;
		if (!this.g.visible) return;
		const x = q.x ?? 0;
		const y = q.y ?? 0;
		const z = q.z ?? 0;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(q.escala ?? 1);
		this.pintar(q);
	}
	/** solo el gesto, para cuando va en la mano de alguien */
	pintar(q: PoseB) {
		this.g.visible = true;
		this.giro.rotation.z = -(q.giro ?? 0);
		const est = q.estira ?? 1;
		this.giro.scale.set(1 / Math.sqrt(est), est, 1);
		// papel que ondea: la cara sigue a la hoja
		const a = 0.055 * (q.onda ?? 0);
		const f = q.fase ?? 0;
		const dob = q.curva ?? 0;
		const en = (u: number) => a * Math.sin(u * 5.2 + f) - 1.1 * dob * u * u;
		const pos = this.hoja.geometry.attributes.position as THREE.BufferAttribute;
		const cero = en(0);
		for (let i = 0; i < pos.count; i++) pos.setY(i, this.base[i * 3 + 1] + en(this.base[i * 3]) - cero);
		pos.needsUpdate = true;
		this.cara.rotation.z = Math.atan(a * 5.2 * Math.cos(f)) * 0.6;
		const c = this.cabeza;
		const mira = clamp(q.mira ?? 0, -1, 1);
		c.rotation.z = -(q.cabeza ?? 0);
		c.position.x = mira * 0.016;
		c.position.y = q.cabezaSube ?? 0;
		const pu = q.pupila ?? [mira, 0];
		const e = q.ojos ?? 'normal';
		const pa = q.parpadeo ?? 0;
		// un poquito bizco siempre
		this.ojos[0].poner(q.ojoI ?? e, pa, pu[0] + 0.45, pu[1] - 0.1);
		this.ojos[1].poner(q.ojoD ?? e, pa, pu[0] - 0.45, pu[1] + 0.12);
		const ce = q.cejas ?? 0;
		const su = q.cejasSuben ?? 0;
		this.cejas.forEach((m, i) => {
			const s = i ? 1 : -1;
			m.position.x = s * 0.043;
			m.position.y = (i ? 0.068 : 0.082) + 0.016 * su + 0.008 * ce;
			m.rotation.z = -s * 0.42 * ce;
		});
		const abre = clamp(q.boca ?? 0);
		const ge = q.gesto ?? 0.6;
		this.boca.poner(abre, ge, q.anchoBoca ?? 0.1);
		this.diente.position.set(0.016, -0.084 + (abre > 0.07 ? 0.006 : -0.0 - 0.006 * ge) + 0.012 * abre * Math.max(0, ge), 5.2 * CAPA);
		this.diente.visible = ge > -0.2 || abre > 0.2;
		const ru = q.rubor ?? 0.6;
		this.rubor.scale.setScalar(1);
		this.rubor.visible = ru > 0.05;
		for (const m of this.rubor.children) m.scale.setScalar(0.7 + 0.6 * ru);
		const ll = q.llora ?? 0;
		this.gotas.forEach((m, i) => {
			m.visible = ll > 0.03;
			const s = i % 2 ? 1 : -1;
			const u = (((f * 0.55 + (i >> 1) / 3 + (i % 2) * 0.16) % 1) + 1) % 1;
			m.position.x = s * (0.058 + 0.075 * u);
			m.position.y = 0.01 + 0.05 * u - 0.2 * u * u;
			m.rotation.z = s * (0.9 - 0.9 * u);
			m.scale.setScalar(ll * (0.75 + 0.7 * u) * (u > 0.85 ? (1 - u) / 0.15 : 1));
		});
		for (const [i, h] of [q.manoI, q.manoD].entries()) {
			const b = this.brazos[i];
			b.g.visible = !!h;
			if (!h) continue;
			const s = i ? 1 : -1;
			const o: P2 = [s * HOMBRO[0], HOMBRO[1] + en(s * HOMBRO[0]) - cero];
			b.m.hondo = [4, 4, 0];
			const lado = (i ? q.codoD : q.codoI) ?? [s, -0.5];
			const fin = b.m.alcanzar(o, [o[0] + h[0], o[1] + h[1]], 0.46, lado as P2);
			b.m.fundir(true);
			b.mano.poner((i ? q.formaD : q.formaI) ?? 'abierta');
			const r = b.m.rumbo + ((i ? q.giroD : q.giroI) ?? 0);
			b.mano.g.position.set(fin[0], fin[1], 7.4 * CAPA);
			b.mano.g.rotation.z = r - Math.PI / 2;
			const v = i ? -Math.sin(r) * 0.6 - Math.cos(r) * 0.8 : -Math.sin(r) * 0.6 + Math.cos(r) * 0.8;
			b.mano.g.scale.x = (i ? q.ladoD : q.ladoI) ?? (i ? (v >= 0 ? 1 : -1) : v >= 0 ? -1 : 1);
			b.en.position.set(fin[0] + Math.cos(r) * 0.045, fin[1] + Math.sin(r) * 0.045, 9.4 * CAPA);
			b.en.rotation.z = (i ? q.objD : q.objI) ?? 0;
		}
		const an = q.anda;
		this.patas.forEach((m, i) => {
			m.visible = an !== undefined;
			if (an === undefined) return;
			const s = i ? 1 : -1;
			m.rotation.z = 0.55 * s * an;
			m.scale.set(1, 1 - 0.18 * Math.max(0, s * an), 1);
		});
		this.p.tono(q.tono ?? BLANCO);
		(this.hoja.material as THREE.MeshBasicMaterial).color.copy(q.tono ?? BLANCO);
	}
}
const BLANCO = new THREE.Color(1, 1, 1);

/** billete quieto, de los que se pegan, se cuelgan o se juegan. Mide lo mismo que el vivo */
export function billetito(cara: Retrato = 'feo', nombre?: string, px = 420) {
	const m = letrero(1.0, 0.5, (c, W, H) => dibujaBillete(c, W, H, cara, nombre), px);
	const t = m.material as THREE.MeshBasicMaterial;
	t.side = THREE.DoubleSide;
	t.alphaTest = 0.35;
	m.castShadow = true;
	return m;
}

/** billetes feos que vuelan como confeti */
export function lluviaBilletes(semilla: number, n = 60, o: {arriba?: [number, number]; fuera?: [number, number]; grav?: number; vida?: [number, number]; tam?: [number, number]; riego?: number; roce?: number} = {}) {
	const m = billetito('feo', undefined, 300).material as THREE.MeshBasicMaterial;
	return new Estallido({g: new THREE.PlaneGeometry(1, 0.5), m, n, semilla, fuera: o.fuera ?? [0.2, 1.7], arriba: o.arriba ?? [0.8, 3.4], grav: o.grav ?? 3.4, roce: o.roce ?? 1.2, vida: o.vida ?? [1.6, 2.8], tam: o.tam ?? [0.24, 0.36], giro: 2.2, riego: o.riego ?? 0.3, aleteo: 0.09});
}

/** listón gigante con el nombre mal escrito: las letras H y S se pueden cambiar de lugar */
export class Liston {
	g = new THREE.Group();
	private letras: {o: THREE.Group; rojo: THREE.Mesh; verde: THREE.Mesh; x: number; bien: number}[] = [];
	constructor(p: Pinturas) {
		const w = 1.28;
		for (const s of [-1, 1]) this.g.add(pieza(p, sPuntos([[s * (w - 0.1), 0.13], [s * (w + 0.2), 0.17], [s * (w + 0.1), -0.02], [s * (w + 0.2), -0.23], [s * (w - 0.1), -0.25]]), '#A9D88C', -3, 0.024, TINTA, true));
		this.g.add(pieza(p, sSuave([[-w, 0.21], [0, 0.17], [w, 0.21], [w, -0.17], [0, -0.215], [-w, -0.17]], 70, 0.12), CLARO, 0, 0.026, TINTA, true));
		const s = 'WAHSINGTON';
		const r = azar(5);
		// cada letra ocupa lo que mide (la I es flaquita)
		const EM = 0.292;
		const AIRE = 0.012;
		const regla = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
		regla.font = '900 100px InterDisplay';
		const an = [...s].map((l) => (regla.measureText(l).width / 100) * EM);
		let cur = -(an.reduce((a, b) => a + b, 0) + AIRE * (s.length - 1)) / 2;
		const xs = an.map((w) => {
			const x = cur + w / 2;
			cur += w + AIRE;
			return x;
		});
		const par = xs[2] - an[2] / 2;
		[...s].forEach((l, i) => {
			const o = new THREE.Group();
			const hoja = (color: string) =>
				letrero(0.34, 0.4, (c, W, H) => {
					c.font = `900 ${(H * EM) / 0.4}px InterDisplay`;
					c.textAlign = 'center';
					c.textBaseline = 'middle';
					c.lineJoin = 'round';
					c.strokeStyle = TINTA;
					c.lineWidth = H * 0.12;
					c.strokeText(l, W / 2, H * 0.55);
					letra(c, l, W / 2, H * 0.55, (H * EM) / 0.4, color);
				}, 330);
			const verde = hoja('#43B566');
			const rojo = hoja('#FF4B55');
			rojo.position.z = 0.3 * CAPA;
			o.add(verde, rojo);
			const x = xs[i];
			const bien = i === 2 ? par + an[3] + AIRE + an[2] / 2 : i === 3 ? par + an[3] / 2 : x;
			o.position.set(x, 0, (3 + i * 0.3) * CAPA);
			o.rotation.z = (r() - 0.5) * 0.16;
			this.letras.push({o, rojo, verde, x, bien});
			this.g.add(o);
		});
	}
	/** mal: 0 a 1, H y S se ponen rojas y tiemblan. cambia: 0 mal escrito, 1 bien escrito */
	poner(t: number, mal: number, cambia: number) {
		const k = clamp(cambia);
		this.letras.forEach(({o, rojo, verde, x, bien}, i) => {
			const es = i === 2 || i === 3;
			rojo.visible = es && mal > 0.5 && k < 0.98;
			verde.visible = !rojo.visible;
			const s = i === 2 ? 1 : -1;
			o.position.x = x + (bien - x) * k;
			o.position.y = -0.004 + 0.012 * Math.sin(i * 1.7) + (es ? 0.02 * mal * (1 - k) * Math.sin(t * 34 + i * 2) + (s > 0 ? 0.42 : 0.16) * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0) : 0);
			o.scale.setScalar(es ? 1 + 0.16 * mal * (1 - k) + 0.2 * Math.sin(Math.PI * k) : 1);
		});
	}
}
