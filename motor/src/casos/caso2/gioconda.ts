import * as THREE from 'three';
import {arco, Boca, CAPA, geo, type P2, sCaja, sElipse, sSuave, TINTA, trazo} from '../../banco/figuras';
import {letrero} from '../../banco/lobby';
import {Mano, Miembro} from '../../banco/miembro';
import {malla, pieza, Pinturas, type Postura} from '../../banco/monito';
import {TAU} from '../../coco/base';
import {clamp} from '../../util';
import {DORADO} from '../elenco';

/* La Mona Lisa de la serie: un cuadro vivo que mira, parpadea, posa y saluda. Dibujo propio inspirado en la pintura
   de Leonardo (de dominio público). El origen queda al centro del cuadro. */

const ORO = '#F2BE45';
const PIEL = '#FBDCA6';
const PELO = '#4B2A1D';
/** medidas de la tabla pintada (sin marco) */
export const TABLA = {w: 0.64, h: 0.86};

/** marco dorado con hojas en las esquinas; hueco del tamaño que se pida. Origen al centro */
export function marcoDorado(p: Pinturas, w = TABLA.w, h = TABLA.h, g0 = 0.105) {
	const g = new THREE.Group();
	const aro = (x: number, y: number, m: number, color: string, z: number) => {
		const s = sCaja(x * 2, y * 2, 0.02);
		s.holes.push(new THREE.Path([new THREE.Vector2(-x + m, -y + m), new THREE.Vector2(-x + m, y - m), new THREE.Vector2(x - m, y - m), new THREE.Vector2(x - m, -y + m)]));
		return malla(geo(s), p.de(color), z);
	};
	const X = w / 2 + g0;
	const Y = h / 2 + g0;
	g.add(aro(X + 0.024, Y + 0.024, g0 + 0.048, TINTA, 0), aro(X, Y, g0, ORO, 0.6), aro(X - 0.014, Y - 0.014, 0.022, '#FFE08A', 1), aro(X - g0 * 0.42, Y - g0 * 0.42, 0.012, '#B9801F', 1.1), aro(X - g0 * 0.68, Y - g0 * 0.68, g0 * 0.32, '#C98F2B', 1.2), aro(X - g0 * 0.68, Y - g0 * 0.68, 0.01, '#8A5A12', 1.4));
	// hojas de las esquinas y conchitas de en medio
	const hoja = (x: number, y: number, a: number, k: number) => {
		const q = new THREE.Group();
		for (const [r, l] of [[-0.62, 0.1], [0.62, 0.1], [0, 0.125]] as P2[]) {
			const s = pieza(p, sSuave([[0, -0.012], [-0.028, l * 0.45], [0, l], [0.028, l * 0.45]], 20, 0.5), '#FFD86B', r ? 0 : 1.2, 0.011, '#7A4C0D');
			s.rotation.z = r;
			q.add(s);
		}
		q.add(pieza(p, sElipse(0.021, 0.021), '#FFF1BF', 2.6, 0.01, '#7A4C0D'));
		q.position.set(x, y, 2 * CAPA);
		q.rotation.z = a;
		q.scale.set(k, k, 1);
		g.add(q);
	};
	const m = g0 * 0.42;
	for (const [i, j, a] of [[-1, 1, Math.PI / 4], [1, 1, -Math.PI / 4], [1, -1, (-3 * Math.PI) / 4], [-1, -1, (3 * Math.PI) / 4]]) hoja(i * (X - m), j * (Y - m), a, 0.86);
	hoja(0, Y - m, 0, 0.72);
	hoja(0, -(Y - m), Math.PI, 0.72);
	hoja(X - m, 0, -Math.PI / 2, 0.62);
	hoja(-(X - m), 0, Math.PI / 2, 0.62);
	return g;
}

/** el paisaje del fondo: montañas azules, río y puente */
const paisaje = (w: number, h: number) =>
	letrero(w, h, (c, W, H) => {
		const g = c.createLinearGradient(0, 0, 0, H);
		g.addColorStop(0, '#8ED1C8');
		g.addColorStop(0.42, '#F6E6A6');
		g.addColorStop(0.62, '#E9C878');
		g.addColorStop(1, '#C99A52');
		c.fillStyle = g;
		c.fillRect(0, 0, W, H);
		const monte = (ps: [number, number][], color: string) => {
			c.fillStyle = color;
			c.beginPath();
			c.moveTo(ps[0][0] * W, ps[0][1] * H);
			for (let i = 1; i < ps.length - 1; i++) c.quadraticCurveTo(ps[i][0] * W, ps[i][1] * H, ((ps[i][0] + ps[i + 1][0]) / 2) * W, ((ps[i][1] + ps[i + 1][1]) / 2) * H);
			c.lineTo(ps[ps.length - 1][0] * W, ps[ps.length - 1][1] * H);
			c.lineTo(W, H);
			c.lineTo(0, H);
			c.closePath();
			c.fill();
		};
		monte([[0, 0.3], [0.08, 0.16], [0.16, 0.24], [0.24, 0.12], [0.34, 0.3], [0.5, 0.33], [0.64, 0.24], [0.76, 0.1], [0.86, 0.2], [0.95, 0.13], [1, 0.26]], '#6FB3B8');
		monte([[0, 0.42], [0.12, 0.31], [0.28, 0.42], [0.5, 0.4], [0.72, 0.33], [0.9, 0.38], [1, 0.32]], '#7FB98A');
		monte([[0, 0.56], [0.2, 0.47], [0.5, 0.56], [0.8, 0.45], [1, 0.52]], '#A9B45E');
		// río en curvas a la izquierda y camino con puente a la derecha
		c.strokeStyle = '#BFE9EE';
		c.lineWidth = W * 0.045;
		c.lineCap = 'round';
		c.beginPath();
		c.moveTo(W * 0.02, H * 0.4);
		c.bezierCurveTo(W * 0.3, H * 0.44, W * -0.04, H * 0.54, W * 0.2, H * 0.6);
		c.stroke();
		c.strokeStyle = '#F3DDA0';
		c.lineWidth = W * 0.035;
		c.beginPath();
		c.moveTo(W * 1.02, H * 0.5);
		c.bezierCurveTo(W * 0.78, H * 0.5, W * 1.0, H * 0.6, W * 0.8, H * 0.66);
		c.stroke();
		c.fillStyle = '#B9774A';
		c.fillRect(W * 0.83, H * 0.425, W * 0.17, H * 0.018);
		for (let i = 0; i < 3; i++) {
			c.beginPath();
			c.arc(W * (0.86 + i * 0.05), H * 0.462, W * 0.018, Math.PI, TAU);
			c.lineWidth = W * 0.012;
			c.strokeStyle = '#B9774A';
			c.stroke();
		}
	}, 420);

type Mirada = 'normal' | 'feliz' | 'susto' | 'medio' | 'dormido';
/** ojo almendrado, sin ceja: la Mona Lisa no tiene */
class OjoG {
	g = new THREE.Group();
	private abre = new THREE.Group();
	private iris = new THREE.Group();
	private tapa: THREE.Group;
	private feliz: THREE.Mesh;
	private cerrado: THREE.Mesh;
	constructor(p: Pinturas, l: number) {
		const alm = (e: number) => sSuave([[-0.052 - e, -0.002], [-0.028, 0.03 + e], [0.028, 0.03 + e], [0.052 + e, -0.002], [0.026, -0.027 - e], [-0.026, -0.027 - e]], 40, 0.5);
		this.abre.add(malla(geo(alm(0.011)), p.de(TINTA)), malla(geo(alm(0)), p.de('#FFFFFF'), 0.4));
		this.iris.add(malla(geo(sElipse(0.0215, 0.0235)), p.de('#6B3F24'), 0), malla(geo(sElipse(0.013, 0.0145)), p.de(TINTA), 0.3), malla(geo(sElipse(0.0065, 0.0075, 0.007, 0.009)), p.de('#FFFFFF'), 0.6));
		this.iris.position.z = 0.8 * CAPA;
		// párpado grueso: la mirada tranquila de siempre
		this.tapa = new THREE.Group();
		this.tapa.add(malla(geo(sSuave([[-0.062, 0.004], [-0.036, 0.046], [0.036, 0.046], [0.062, 0.004], [0.03, 0.013], [-0.03, 0.013]], 36, 0.45)), p.de('#F0C586'), 0), malla(trazo(arco([-0.058, 0.002], [0, 0.021], [0.058, 0.002], 10), 0.012), p.de(TINTA), 0.4));
		this.tapa.position.z = 1.8 * CAPA;
		this.abre.add(this.iris, this.tapa);
		this.feliz = malla(trazo(arco([-0.042, -0.012], [0, 0.044], [0.042, -0.012], 10), 0.017), p.de(TINTA), 1);
		this.cerrado = malla(trazo(arco([-0.044, 0.008], [0, -0.03], [0.044, 0.008], 10), 0.017), p.de(TINTA), 1);
		this.g.add(this.abre, this.feliz, this.cerrado);
		this.g.position.x = l * 0.066;
	}
	poner(e: Mirada, parpadeo: number, px: number, py: number) {
		const abierto = e === 'normal' || e === 'susto' || e === 'medio';
		this.abre.visible = abierto;
		this.feliz.visible = e === 'feliz';
		this.cerrado.visible = e === 'dormido';
		const s = e === 'susto' ? 1.32 : 1;
		this.abre.scale.set(e === 'susto' ? 1.1 : 1, s * (1 - 0.92 * parpadeo), 1);
		this.iris.scale.setScalar(e === 'susto' ? 0.66 : 1);
		this.iris.position.x = clamp(px, -1, 1) * 0.023;
		this.iris.position.y = clamp(py, -1, 1) * 0.011 + (e === 'medio' ? -0.004 : 0);
		this.tapa.visible = e !== 'susto';
		this.tapa.position.y = e === 'medio' ? -0.012 : 0.004;
	}
}

export class Gioconda {
	p = new Pinturas();
	g = new THREE.Group();
	private giro = new THREE.Group();
	marco: THREE.Group;
	/** la tabla de madera, para cuando va sin marco */
	private tabla: THREE.Group;
	private paisaje: THREE.Mesh;
	/** ella: cuerpo, cabeza y manos */
	private ella = new THREE.Group();
	private cabeza = new THREE.Group();
	private ojos: OjoG[];
	private boca: Boca;
	private mejillas = new THREE.Group();
	private manos = new THREE.Group();
	/** cosas que se pone */
	lentes = new THREE.Group();
	flor: THREE.Group;
	panuelo: THREE.Group;
	/** brazo que sale del cuadro */
	private brazo: Miembro;
	private mano: Mano;
	private brazoG = new THREE.Group();
	enMano = new THREE.Group();
	m = {brazo: 0.42, cintura: 0.12};
	constructor() {
		const p = this.p;
		const {w, h} = TABLA;
		this.tabla = pieza(p, sCaja(w + 0.05, h + 0.05, 0.018), '#B9793F', -1, 0.024, TINTA, true);
		this.marco = marcoDorado(p);
		this.marco.position.z = 9 * CAPA;
		this.paisaje = paisaje(w, h);
		// ---- pelo de atrás y cuerpo
		const e = this.ella;
		const cuerpo = sSuave([[-0.315, -0.425], [-0.29, -0.25], [-0.215, -0.115], [-0.105, -0.055], [0, -0.05], [0.105, -0.055], [0.215, -0.115], [0.29, -0.25], [0.315, -0.425], [0, -0.427]], 70, 0.28);
		e.add(pieza(p, cuerpo, '#2F7A66', 1, 0.017));
		for (const x of [-0.17, -0.09, 0.09, 0.17]) e.add(malla(trazo(arco([x * 0.72, -0.13], [x * 0.95, -0.21], [x * 1.15, -0.31], 6), 0.008), p.de('#1F5A4C'), 1.8));
		// escote redondo con orilla dorada
		e.add(malla(geo(sSuave([[-0.075, -0.03], [-0.118, -0.078], [-0.07, -0.142], [0, -0.158], [0.07, -0.142], [0.118, -0.078], [0.075, -0.03]], 40, 0.45)), p.de(TINTA), 2), malla(geo(sSuave([[-0.07, -0.02], [-0.108, -0.078], [-0.064, -0.133], [0, -0.147], [0.064, -0.133], [0.108, -0.078], [0.07, -0.02]], 40, 0.45)), p.de(PIEL), 2.3), malla(trazo(arco([-0.105, -0.085], [0, -0.215], [0.105, -0.085], 14), 0.014), p.de(DORADO), 2.6));
		// mangas mostaza y manos cruzadas
		for (const l of [-1, 1]) {
			const s = pieza(p, sSuave([[l * 0.3, -0.27], [l * 0.24, -0.262], [l * 0.1, -0.315], [l * 0.08, -0.375], [l * 0.17, -0.405], [l * 0.305, -0.402]], 36, 0.4), '#E8A33A', 3, 0.014);
			s.add(malla(trazo(arco([l * 0.14, -0.312], [l * 0.17, -0.345], [l * 0.155, -0.39], 6), 0.007), p.de('#B87419'), 1), malla(trazo(arco([l * 0.21, -0.28], [l * 0.24, -0.325], [l * 0.225, -0.39], 6), 0.007), p.de('#B87419'), 1));
			e.add(s);
		}
		const m1 = pieza(p, sSuave([[0.115, -0.33], [0.02, -0.33], [-0.075, -0.352], [-0.07, -0.388], [0.02, -0.4], [0.12, -0.39]], 36, 0.45), PIEL, 5, 0.012);
		const m2 = pieza(p, sSuave([[-0.115, -0.315], [-0.02, -0.302], [0.085, -0.322], [0.09, -0.352], [-0.01, -0.368], [-0.12, -0.372]], 36, 0.45), PIEL, 6.4, 0.012);
		for (const y of [-0.331, -0.345]) m2.add(malla(trazo([[0.03, y], [0.084, y - 0.003]], 0.006), p.de('#C98E55'), 1));
		this.manos.add(m1, m2);
		e.add(this.manos);
		// ---- cabeza (gira sobre el cuello)
		const c = this.cabeza;
		c.position.set(0, -0.055, 0);
		const Y = 0.17;
		c.add(pieza(p, sSuave([[0, Y + 0.183], [-0.12, Y + 0.158], [-0.178, Y + 0.03], [-0.185, Y - 0.12], [-0.2, Y - 0.23], [-0.115, Y - 0.215], [0, Y - 0.17], [0.115, Y - 0.215], [0.2, Y - 0.23], [0.185, Y - 0.12], [0.178, Y + 0.03], [0.12, Y + 0.158]], 80, 0.45), PELO, 0.2, 0.017));
		for (const l of [-1, 1]) for (const k of [0, 1]) c.add(malla(trazo(arco([l * (0.158 - k * 0.018), Y - 0.02], [l * (0.176 - k * 0.022), Y - 0.12], [l * (0.17 - k * 0.026), Y - 0.2], 8), 0.007), p.de('#7A4A2E'), 0.9));
		const cuello = pieza(p, sCaja(0.098, 0.15, 0.03, 0, 0.015), PIEL, 2.5, 0.0);
		c.add(cuello, malla(geo(sSuave([[-0.05, 0.03], [0, 0.008], [0.05, 0.03], [0.046, 0.06], [-0.046, 0.06]], 20, 0.4)), p.de('#D9A05E', 0.55), 3.2));
		c.add(pieza(p, sSuave([[0, Y - 0.142], [-0.07, Y - 0.122], [-0.124, Y - 0.045], [-0.13, Y + 0.05], [-0.09, Y + 0.14], [0, Y + 0.166], [0.09, Y + 0.14], [0.13, Y + 0.05], [0.124, Y - 0.045], [0.07, Y - 0.122]], 60, 0.5), PIEL, 3.6, 0.014));
		c.add(malla(geo(sSuave([[0.03, Y - 0.136], [0.074, Y - 0.115], [0.122, Y - 0.04], [0.126, Y + 0.06], [0.1, Y + 0.0], [0.082, Y - 0.07]], 30, 0.45)), p.de('#C9813E', 0.22), 4.6));
		// pelo de enfrente partido en medio y velo
		for (const l of [-1, 1]) c.add(pieza(p, sSuave([[0, Y + 0.176], [l * 0.09, Y + 0.165], [l * 0.158, Y + 0.07], [l * 0.163, Y - 0.06], [l * 0.138, Y - 0.05], [l * 0.12, Y + 0.04], [l * 0.075, Y + 0.115], [0, Y + 0.146]], 44, 0.42), PELO, 6.4, 0.011), malla(trazo(arco([l * 0.02, Y + 0.158], [l * 0.115, Y + 0.13], [l * 0.146, Y + 0.02], 10), 0.007), p.de('#7A4A2E'), 7.4));
		c.add(malla(geo(sSuave([[0, Y + 0.196], [-0.128, Y + 0.17], [-0.192, Y + 0.03], [-0.21, Y - 0.2], [-0.15, Y - 0.2], [-0.15, Y + 0.02], [-0.09, Y + 0.13], [0, Y + 0.158], [0.09, Y + 0.13], [0.15, Y + 0.02], [0.15, Y - 0.2], [0.21, Y - 0.2], [0.192, Y + 0.03], [0.128, Y + 0.17]], 90, 0.45)), p.de('#FFE9B8', 0.16), 7.6), malla(trazo(arco([-0.118, Y + 0.095], [0, Y + 0.2], [0.118, Y + 0.095], 14), 0.007), p.de('#7A4A2E'), 7.8));
		this.ojos = [new OjoG(p, -1), new OjoG(p, 1)];
		for (const o of this.ojos) {
			o.g.position.y = Y + 0.018;
			o.g.position.z = 4.8 * CAPA;
			c.add(o.g);
		}
		c.add(malla(trazo([...arco([0.008, Y + 0.012], [0.018, Y - 0.03], [0.014, Y - 0.043], 6), ...arco([0.014, Y - 0.043], [0.0, Y - 0.054], [-0.012, Y - 0.044], 5).slice(1)], 0.009), p.de('#B9743A'), 5));
		for (const l of [-1, 1]) this.mejillas.add(malla(geo(sElipse(0.026, 0.017, l * 0.088, Y - 0.052)), p.de('#F2736A', 0.42), 4.7));
		c.add(this.mejillas);
		this.boca = new Boca(p.de('#8A2F2B'), p.de('#7A1F2B'), p.de('#F0707A'), p.de('#FFFFFF'), 0.12);
		this.boca.g.position.set(0, Y - 0.092, 5 * CAPA);
		this.boca.g.scale.set(0.56, 0.56, 1);
		c.add(this.boca.g);
		e.add(c);
		// ---- lentes de sol, flor y pañuelo de viaje
		for (const l of [-1, 1]) this.lentes.add(pieza(p, sSuave([[l * 0.012, 0.026], [l * 0.115, 0.034], [l * 0.112, -0.022], [l * 0.066, -0.046], [l * 0.022, -0.026]], 30, 0.35), '#2A2438', 0, 0.012, '#FF5D8F'), malla(trazo([[l * 0.045, 0.012], [l * 0.066, -0.014]], 0.01), p.de('#FFFFFF', 0.8), 1.6));
		this.lentes.add(malla(trazo([[-0.02, 0.022], [0.02, 0.022]], 0.016), p.de('#FF5D8F'), 1.4));
		this.lentes.position.set(0, Y + 0.018, 9 * CAPA);
		this.flor = new THREE.Group();
		for (let i = 0; i < 6; i++) this.flor.add(pieza(p, sElipse(0.026, 0.026, Math.cos((i / 6) * TAU) * 0.036, Math.sin((i / 6) * TAU) * 0.036), '#FF6FA0', 0.2 * (i % 2), 0.01));
		this.flor.add(pieza(p, sElipse(0.021, 0.021), DORADO, 1.4, 0.009));
		this.flor.position.set(-0.125, Y + 0.13, 9 * CAPA);
		this.panuelo = new THREE.Group();
		this.panuelo.add(pieza(p, sSuave([[0, Y + 0.21], [-0.14, Y + 0.18], [-0.198, Y + 0.02], [-0.17, Y - 0.12], [-0.07, Y - 0.19], [0, Y - 0.17], [0.07, Y - 0.19], [0.17, Y - 0.12], [0.198, Y + 0.02], [0.14, Y + 0.18]], 80, 0.45), '#FF6B6B', 0, 0.014));
		const hueco = sSuave([[0, Y - 0.146], [-0.074, Y - 0.122], [-0.13, Y - 0.045], [-0.136, Y + 0.05], [-0.09, Y + 0.13], [0, Y + 0.152], [0.09, Y + 0.13], [0.136, Y + 0.05], [0.13, Y - 0.045], [0.074, Y - 0.122]], 60, 0.5);
		this.panuelo.position.z = 0.3 * CAPA;
		// la tela se dibuja como aro: el hueco deja ver la cara
		const aro = sSuave([[0, Y + 0.21], [-0.14, Y + 0.18], [-0.198, Y + 0.02], [-0.17, Y - 0.12], [-0.07, Y - 0.19], [0, Y - 0.17], [0.07, Y - 0.19], [0.17, Y - 0.12], [0.198, Y + 0.02], [0.14, Y + 0.18]], 80, 0.45);
		aro.holes.push(new THREE.Path(hueco.getPoints(1)));
		const tela = malla(geo(aro), p.de('#FF6B6B'), 8.2);
		this.panuelo.add(tela, malla(trazo([...hueco.getPoints(1), hueco.getPoints(1)[0]].map((v): P2 => [v.x, v.y]), 0.012), p.de(TINTA), 8.6));
		for (const [x, y] of [[-0.15, 0.1], [-0.165, 0.0], [0.15, 0.1], [0.165, 0.0], [-0.05, 0.178], [0.05, 0.178], [-0.1, -0.13], [0.1, -0.13]] as P2[]) this.panuelo.add(malla(geo(sElipse(0.011, 0.011, x, Y + y)), p.de('#FFFFFF'), 9));
		this.panuelo.add(pieza(p, sSuave([[0, Y - 0.17], [-0.08, Y - 0.24], [-0.035, Y - 0.25], [0, Y - 0.2], [0.05, Y - 0.26], [0.09, Y - 0.23]], 30, 0.4), '#FF6B6B', 8.8, 0.012));
		c.add(this.lentes, this.flor, this.panuelo);
		// ---- el brazo que se sale del cuadro
		this.brazo = new Miembro(p, {r: [0.036, 0.031, 0.026], tela: '#E8A33A', borde: 0.017, puno: '#2F7A66', fundido: false});
		this.mano = new Mano(p, PIEL, 0.92);
		this.brazoG.add(this.brazo.atras, this.brazo.frente, this.mano.g, this.enMano);
		this.brazoG.position.z = 15 * CAPA;
		this.paisaje.position.z = 0.4 * CAPA;
		e.position.z = 0.6 * CAPA;
		this.giro.add(this.tabla, this.paisaje, e, this.marco, this.brazoG);
		this.g.add(this.giro);
		this.limpia();
	}
	/** se quita todo lo que se haya puesto */
	limpia() {
		this.lentes.visible = this.flor.visible = this.panuelo.visible = false;
		this.marco.visible = true;
		this.g.visible = false;
		this.p.tono(BLANCO);
	}
	/** manoD: mano que se sale del cuadro, medida desde su hombro. cabeza y tronco: se ladea */
	poner(q: Postura, cam: THREE.Vector3, conMarco = true) {
		this.g.visible = q.visible ?? true;
		if (!this.g.visible) return;
		const x = q.x ?? 0;
		const y = q.y ?? 0;
		const z = q.z ?? 0;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(q.escala ?? 1);
		this.pintar(q, conMarco);
	}
	/** solo la cara y las manos, para cuando el cuadro va colgado de algo */
	pintar(q: Postura, conMarco = true) {
		this.g.visible = true;
		this.giro.rotation.z = -(q.giro ?? 0);
		const est = q.estira ?? 1;
		this.giro.scale.set(1 / Math.sqrt(est), est, 1);
		this.marco.visible = conMarco;
		this.tabla.visible = !conMarco;
		const mira = clamp(q.mira ?? 0, -1, 1);
		const c = this.cabeza;
		c.rotation.z = -(q.cabeza ?? 0);
		c.position.x = mira * 0.012;
		c.position.y = -0.055 + (q.cabezaSube ?? 0) * 0.5;
		const pu = q.pupila ?? [mira, 0];
		const e = (q.ojos ?? 'normal') as Mirada;
		this.ojos[0].poner((q.ojoI ?? e) as Mirada, q.parpadeo ?? 0, pu[0], pu[1]);
		this.ojos[1].poner((q.ojoD ?? e) as Mirada, q.parpadeo ?? 0, pu[0], pu[1]);
		this.boca.poner(clamp(q.boca ?? 0), q.gesto ?? 0.55, (q.anchoBoca ?? 0.085) * 0.95);
		this.ella.scale.y = 1 + 0.004 * (est - 1);
		const h = q.manoD;
		const sale = !!h && Math.hypot(h[0], h[1]) > 0.02 && h[1] > -0.36;
		this.brazoG.visible = sale;
		if (sale && h) {
			const a: P2 = [0.2, -0.16];
			this.brazo.hondo = [4, 4, 0];
			const b = this.brazo.alcanzar(a, [a[0] + h[0], a[1] + h[1]], this.m.brazo, q.codoD ?? [1, -0.4]);
			this.brazo.fundir(true);
			this.mano.poner(q.formaD ?? 'abierta');
			const r = this.brazo.rumbo + (q.giroD ?? 0);
			this.mano.g.position.set(b[0], b[1], 7.4 * CAPA);
			this.mano.g.rotation.z = r - Math.PI / 2;
			const v = -Math.sin(r) * 0.6 - Math.cos(r) * 0.8;
			this.mano.g.scale.x = q.ladoD ?? (v >= 0 ? 1 : -1);
			this.enMano.position.set(b[0] + Math.cos(r) * 0.045, b[1] + Math.sin(r) * 0.045, 9.4 * CAPA);
			this.enMano.rotation.z = q.objD ?? 0;
		}
		this.p.tono(q.tono ?? BLANCO);
		(this.paisaje.material as THREE.MeshBasicMaterial).color.copy(q.tono ?? BLANCO);
	}
	/** qué tan apagado se ve (para lo oscuro del baúl) */
	luz(k: number) {
		const t = new THREE.Color(1, 1, 1).lerp(new THREE.Color('#6A5AA8'), 1 - k);
		this.p.tono(t);
		(this.paisaje.material as THREE.MeshBasicMaterial).color.copy(t);
	}
}
const BLANCO = new THREE.Color(1, 1, 1);
export const mezclaTono = (a: string, k: number) => new THREE.Color(1, 1, 1).lerp(new THREE.Color(a), k);
