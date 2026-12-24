import * as THREE from 'three';
import {clamp, lerp} from '../util';
import {arco, Boca, BLANCO, BORDE, CAPA, geo, geoBorde, forma, type P2, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from './figuras';
import {AVANZA, type Forma, GRUESO, Mano, Miembro} from './miembro';

/* El esqueleto de todos los monitos: cabeza redonda, brazos con codo y manos con dedos, tronco que se dobla, ropa plana con contorno.
   Medidas en metros. x crece a la derecha de la pantalla; la figura siempre le da la cara a la cámara. */

export type Ojos = 'normal' | 'feliz' | 'susto' | 'dormido' | 'medio';

export type Medidas = {
	pierna: number;
	torso: number;
	/** medio ancho a la altura de los hombros y de la cintura */
	hombro: number;
	cintura: number;
	/** radio de la cabeza (ancho y alto) */
	cabeza: number;
	cabezaY?: number;
	cuello?: number;
	brazo: number;
	piel: string;
	ropa: string;
	manga?: string;
	rayaManga?: string;
	pantalon: string;
	/** rayas atravesadas en el pantalón (uniforme de preso) */
	rayaPantalon?: string;
	zapato: string;
	suela?: string;
	/** medio ancho del brazo en el hombro, el codo y la muñeca */
	anchoBrazo?: [number, number, number];
	/** manga corta: hasta qué parte del brazo llega la tela (0 a 1) */
	mangaHasta?: number;
	/** orilla de la manga larga */
	puno?: string;
	/** tamaño de la mano */
	mano?: number;
	/** color del guante (si lleva) y de su orilla */
	guante?: string;
	orillaGuante?: string;
	/** medio ancho de la pierna en la cadera, la rodilla y el tobillo */
	anchoPierna?: [number, number, number];
	/** ojos blancos sobre antifaz, en vez de puntos */
	antifaz?: string;
	colorCejas?: string;
	/** color de la línea de la boca (para caras oscuras) */
	tintaBoca?: string;
	bocaY?: number;
	/** cuánto se puede abrir la boca (metros) */
	bocaAlto?: number;
	/** barriga: cuánto se sale el torso a media altura */
	panza?: number;
	sinRubor?: boolean;
	/** saca la naricita al voltear (solo si el pelo no tapa el borde de la cara) */
	perfil?: boolean;
};

export type Postura = {
	x?: number;
	y?: number;
	z?: number;
	escala?: number;
	/** se inclina todo desde los pies / el tronco desde la cadera / la cabeza desde el cuello (radianes) */
	giro?: number;
	tronco?: number;
	cabeza?: number;
	/** -1 mira a la izquierda, 1 a la derecha */
	mira?: number;
	/** cabeza que sube o baja (metros) */
	cabezaSube?: number;
	pupila?: P2;
	ojos?: Ojos;
	ojoI?: Ojos;
	ojoD?: Ojos;
	parpadeo?: number;
	/** -1 enojado, 0 normal, 1 preocupado */
	cejas?: number;
	cejasSuben?: number;
	boca?: number;
	gesto?: number;
	anchoBoca?: number;
	/** dobla el tronco como caña (radianes que gira de la cadera a los hombros) */
	curva?: number;
	/** la cadera se va de lado sin mover los pies (metros) */
	cadera?: number;
	/** encoge los hombros (metros) */
	hombros?: number;
	/** muñecas, medidas desde el hombro de ese lado (metros) */
	manoI?: P2;
	manoD?: P2;
	/** hacia dónde se abre el codo; sin valor, hacia afuera y abajo */
	codoI?: P2;
	codoD?: P2;
	/** forma de cada mano */
	formaI?: Forma;
	formaD?: Forma;
	/** quiebre de la muñeca: gira la mano a partir del antebrazo (radianes, positivo contra el reloj) */
	giroI?: number;
	giroD?: number;
	/** 1 o -1: de qué lado queda el pulgar; sin valor, hacia adentro y arriba */
	ladoI?: number;
	ladoD?: number;
	/** giro de lo que lleva en la mano */
	objI?: number;
	objD?: number;
	/** pies, medidos desde el piso debajo de la cadera */
	pieI?: P2;
	pieD?: P2;
	puntaI?: number;
	puntaD?: number;
	/** gira el zapato sobre el tobillo (radianes, positivo contra el reloj) */
	pieGiroI?: number;
	pieGiroD?: number;
	/** hacia dónde van las rodillas: -1, 1; 0 cada una para afuera */
	rodilla?: number;
	/** cuánto baja la cadera (agacharse, sentarse) */
	baja?: number;
	brazoIAtras?: boolean;
	brazoDAtras?: boolean;
	/** todo el brazo delante de la cara, desde el hombro (sin valor, se decide solo) */
	brazoIFrente?: boolean;
	brazoDFrente?: boolean;
	/** aplasta y estira: 1 normal, menos de 1 aplastado */
	estira?: number;
	visible?: boolean;
	/** luz de la escena que le cae encima */
	tono?: THREE.Color;
};

/** datos para doblar el tronco dentro de la tarjeta de video */
type Doblez = {uIda: {value: THREE.Matrix4}; uVuelta: {value: THREE.Matrix4}; uK: {value: number}; uH: {value: number}};
const DOBLA = `
	vec4 dMundo = modelMatrix * vec4( transformed, 1.0 );
	vec4 dL = uIda * dMundo;
	float dY = clamp( dL.y, 0.0, uH );
	float dA = uK * dY;
	float dR = dL.y - dY;
	float dS = sin( dA );
	float dC = cos( dA );
	vec2 dE = abs( uK ) < 0.0001 ? vec2( 0.0, dY ) : vec2( ( 1.0 - dC ) / uK, dS / uK );
	dL.xy = dE + vec2( dS * dR + dC * dL.x, dC * dR - dS * dL.x );
	vec4 mvPosition = viewMatrix * ( uVuelta * dL );
	gl_Position = projectionMatrix * mvPosition;
`;

/** guarda los colores de un personaje para poder teñirlo con la luz de la escena */
export class Pinturas {
	private todas = new Map<string, {m: THREE.MeshBasicMaterial; c: THREE.Color; o: number}>();
	/** el mismo color, pero para telas que se doblan con el tronco */
	doblada(m: THREE.MeshBasicMaterial, u: Doblez) {
		if (m.name.endsWith('~')) return m;
		const k = m.name + '~';
		let e = this.todas.get(k);
		if (!e) {
			const base = this.todas.get(m.name)!;
			const n = m.clone();
			n.name = k;
			n.onBeforeCompile = (sh) => {
				Object.assign(sh.uniforms, u);
				sh.vertexShader = 'uniform mat4 uIda;\nuniform mat4 uVuelta;\nuniform float uK;\nuniform float uH;\n' + sh.vertexShader.replace('#include <project_vertex>', DOBLA);
			};
			n.customProgramCacheKey = () => 'tronco-que-se-dobla';
			e = {m: n, c: base.c, o: base.o};
			this.todas.set(k, e);
		}
		return e.m;
	}
	de(color: string, op = 1) {
		const k = color + op;
		let e = this.todas.get(k);
		if (!e) {
			const c = new THREE.Color(color);
			e = {m: new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1, name: k}), c, o: op};
			this.todas.set(k, e);
		}
		return e.m;
	}
	tono(t: THREE.Color) {
		for (const e of this.todas.values()) e.m.color.copy(e.c).multiply(t);
	}
}

export const malla = (g: THREE.BufferGeometry, m: THREE.Material, z = 0, sombra = false) => {
	const x = new THREE.Mesh(g, m);
	x.position.z = z * CAPA;
	x.castShadow = sombra;
	return x;
};

/** figura con contorno: devuelve el grupo listo para colocar */
export function pieza(p: Pinturas, s: THREE.Shape, color: string, z = 0, e = BORDE, tinta = TINTA, sombra = false) {
	const g = new THREE.Group();
	g.add(malla(geoBorde(s, e), p.de(tinta), 0, sombra), malla(geo(s), p.de(color), 0.5));
	g.position.z = z * CAPA;
	return g;
}

let texSombra: THREE.DataTexture | null = null;
/** mancha suave para la sombra de los pies y los brillos */
export function suaveRedonda() {
	if (texSombra) return texSombra;
	const n = 64;
	const d = new Uint8Array(n * n * 4);
	for (let j = 0; j < n; j++)
		for (let i = 0; i < n; i++) {
			const r = Math.hypot((i + 0.5) / n - 0.5, (j + 0.5) / n - 0.5) * 2;
			const k = clamp(1 - r);
			const o = (j * n + i) * 4;
			d[o] = d[o + 1] = d[o + 2] = 255;
			d[o + 3] = Math.round(255 * k * k * (3 - 2 * k));
		}
	texSombra = new THREE.DataTexture(d, n, n);
	texSombra.magFilter = THREE.LinearFilter;
	texSombra.minFilter = THREE.LinearFilter;
	texSombra.needsUpdate = true;
	return texSombra;
}

const TOBILLO = 0.062;
/** alto del contorno de la suela más el de la alfombra: así el piso no corta los zapatos */
export const PISA = 0.032;
/** altura de la mancha de sombra: por encima de losas y alfombras */
export const MANCHA = 0.02;
const R = 0.3; // la cara se dibuja para una cabeza de 30 cm de radio y luego se escala

class Ojo {
	g = new THREE.Group();
	private punto = new THREE.Group();
	private blanco = new THREE.Group();
	private pupila = new THREE.Group();
	private feliz: THREE.Mesh;
	private dormido: THREE.Mesh;
	private parpado: THREE.Mesh | null = null;
	private medio: THREE.Group;
	constructor(p: Pinturas, private lado: -1 | 1, private antifaz: string | undefined, piel: string) {
		const tinta = p.de(TINTA);
		const linea = antifaz ? p.de('#FFFFFF') : tinta;
		this.punto.add(malla(geo(sElipse(0.03, 0.043)), tinta), malla(geo(sElipse(0.0105, 0.0135, 0.009, 0.016)), p.de('#FFFFFF'), 1));
		const rx = antifaz ? 0.06 : 0.068;
		const ry = antifaz ? 0.066 : 0.076;
		if (!antifaz) this.blanco.add(malla(geo(sElipse(rx + 0.017, ry + 0.017)), tinta));
		this.blanco.add(malla(geo(sElipse(rx, ry)), p.de('#FFFFFF'), 0.4));
		this.pupila.add(malla(geo(sElipse(0.026, 0.034)), tinta), malla(geo(sElipse(0.009, 0.011, 0.008, 0.012)), p.de('#FFFFFF'), 0.4));
		this.pupila.position.z = 0.8 * CAPA;
		this.blanco.add(this.pupila);
		if (antifaz) {
			// párpado del color del antifaz: da la cara de malo o de asustado
			this.parpado = malla(geo(sCaja(0.17, 0.11, 0.01, 0, 0.055)), p.de(antifaz), 1.8);
			this.blanco.add(this.parpado);
		}
		this.feliz = malla(trazo(arco([-0.044, -0.014], [0, 0.056], [0.044, -0.014]), 0.022), linea);
		this.dormido = malla(trazo(arco([-0.044, 0.012], [0, -0.036], [0.044, 0.012]), 0.022), linea);
		// a medio cerrar: punto con la tapa de piel
		this.medio = new THREE.Group();
		this.medio.add(malla(geo(sElipse(0.03, 0.043)), tinta), malla(geo(sCaja(0.1, 0.06, 0.005, 0, 0.034)), p.de(antifaz ?? piel), 0.4), malla(trazo([[-0.047, 0.004], [0.047, 0.004]], 0.02), linea, 0.8));
		this.g.add(this.punto, this.blanco, this.feliz, this.dormido, this.medio);
	}
	poner(e: Ojos, parpadeo: number, pupila: P2, cejas: number) {
		const blanco = this.antifaz ? e === 'normal' || e === 'susto' || e === 'medio' : e === 'susto';
		this.blanco.visible = blanco;
		this.punto.visible = !this.antifaz && e === 'normal';
		this.medio.visible = !this.antifaz && e === 'medio';
		this.feliz.visible = e === 'feliz';
		this.dormido.visible = e === 'dormido';
		const abre = 1 - 0.9 * parpadeo;
		this.punto.scale.y = abre;
		this.punto.position.set(pupila[0] * 0.03, pupila[1] * 0.02, 0);
		this.blanco.scale.set(e === 'susto' && this.antifaz ? 1.12 : 1, (e === 'susto' && this.antifaz ? 1.15 : 1) * abre, 1);
		this.pupila.position.x = pupila[0] * 0.03;
		this.pupila.position.y = pupila[1] * 0.028;
		this.pupila.scale.setScalar(e === 'susto' ? 0.62 : 1);
		if (this.parpado) {
			const tapa = e === 'susto' ? 0.075 : e === 'medio' ? 0.0 : 0.052 - 0.028 * Math.max(0, -cejas);
			this.parpado.position.y = tapa;
			this.parpado.rotation.z = e === 'susto' ? 0 : this.lado * -cejas * 0.42;
		}
	}
}

export class Monito {
	p = new Pinturas();
	/** posición en el mundo; gira para ver a la cámara */
	g = new THREE.Group();
	cuerpo = new THREE.Group();
	tronco = new THREE.Group();
	/** detrás del cuerpo: costal, cola de caballo */
	atras = new THREE.Group();
	/** detalles de la ropa, con el origen en la cadera */
	ropa = new THREE.Group();
	cabeza = new THREE.Group();
	cara = new THREE.Group();
	/** pelo, gorra, lentes: encima de la cara. Origen en el centro de la cabeza */
	pelo = new THREE.Group();
	peloAtras = new THREE.Group();
	/** lo que lleva en cada mano */
	enI = new THREE.Group();
	enD = new THREE.Group();
	/** en la cadera y las piernas (faldas, cinturón) */
	falda = new THREE.Group();
	sombra: THREE.Mesh;
	/** altura del piso donde está parado: ahí se dibuja su sombra */
	suelo = 0;
	boca: Boca;
	/** torso y ropa: todo lo que se dobla */
	private pecho = new THREE.Group();
	private nRopa = -1;
	private kCurva = 0;
	private doblez: Doblez = {uIda: {value: new THREE.Matrix4()}, uVuelta: {value: new THREE.Matrix4()}, uK: {value: 0}, uH: {value: 1}};
	private brazos: [Miembro, Miembro];
	private piernas: [Miembro, Miembro];
	private manos: [Mano, Mano];
	private agarre: [THREE.Group, THREE.Group];
	protected zapatos: [THREE.Group, THREE.Group];
	private ojos: [Ojo, Ojo];
	private cejas: [THREE.Mesh, THREE.Mesh];
	private nariz: THREE.Group;
	private rubor = new THREE.Group();
	private fondoCabeza: THREE.Group;
	private volumen: THREE.Mesh;
	constructor(public m: Medidas) {
		const p = this.p;
		const ry = m.cabezaY ?? m.cabeza * 1.02;
		// piernas y zapatos
		const pierna = () =>
			new Miembro(p, {
				r: m.anchoPierna ?? [0.036, 0.029, 0.025],
				tela: m.pantalon,
				fundido: false,
				rayas: m.rayaPantalon ? {color: m.rayaPantalon, tramos: [[0.2, 0.325], [0.475, 0.6], [0.75, 0.875]]} : undefined,
			});
		this.piernas = [pierna(), pierna()];
		const sz = forma((s) => {
			s.moveTo(-0.05, 0);
			s.lineTo(0.112, 0);
			s.quadraticCurveTo(0.136, 0, 0.136, 0.024);
			s.quadraticCurveTo(0.13, 0.07, 0.052, 0.08);
			s.lineTo(-0.03, 0.092);
			s.quadraticCurveTo(-0.07, 0.088, -0.07, 0.04);
			s.quadraticCurveTo(-0.07, 0, -0.05, 0);
		});
		const zapato = () => {
			const g = pieza(p, sz, m.zapato, 0, 0.022, TINTA, true);
			if (m.suela) g.add(malla(geo(sCaja(0.196, 0.022, 0.01, 0.033, 0.013)), p.de(m.suela), 1));
			return g;
		};
		// el zapato gira sobre el tobillo
		const tobillo = () => {
			const g = new THREE.Group();
			const z = zapato();
			z.position.y = -TOBILLO;
			g.add(z);
			return g;
		};
		this.zapatos = [tobillo(), tobillo()];
		const piernas = new THREE.Group();
		this.piernas.forEach((x, i) => {
			x.frente.position.z = i * CAPA;
			piernas.add(x.frente);
		});
		this.zapatos.forEach((x, i) => {
			x.position.z = (2.2 + i * 1.5) * CAPA;
			piernas.add(x);
		});
		this.falda.position.z = 4 * CAPA;
		// torso
		const st = this.formaTorso(0, m.torso);
		const torso = pieza(p, st, m.ropa, 9, BORDE, TINTA, true);
		this.ropa.position.z = 10 * CAPA;
		this.volumen = malla(geo(this.formaVolumen()), p.de('#1B1030', 0.16), 13.4);
		// cabeza
		this.fondoCabeza = pieza(p, sElipse(m.cabeza, ry), m.piel, 0, BORDE, TINTA, true);
		const kc = m.cabeza / R;
		const luna: P2[] = [];
		for (let i = 0; i <= 24; i++) {
			const a = lerp(-2.0, 0.95, i / 24);
			luna.push([Math.cos(a) * m.cabeza, Math.sin(a) * ry]);
		}
		for (let i = 24; i >= 0; i--) {
			const a = lerp(-2.0, 0.95, i / 24);
			const q = 0.17 * Math.sin((Math.PI * i) / 24);
			luna.push([Math.cos(a) * m.cabeza * (1 - q), Math.sin(a) * ry * (1 - q)]);
		}
		this.fondoCabeza.add(malla(geo(sPuntos(luna)), p.de('#7A2B1E', 0.15), 0.9));
		this.nariz = pieza(p, sSuave([[-0.02, 0.035], [0.05, -0.002], [0.055, -0.022], [-0.02, -0.035]], 20), m.piel, -1, 0.02);
		this.nariz.scale.setScalar(kc);
		this.ojos = [new Ojo(p, -1, m.antifaz, m.piel), new Ojo(p, 1, m.antifaz, m.piel)];
		this.ojos.forEach((o, i) => {
			o.g.position.set((i ? 1 : -1) * 0.108, 0.02, 3 * CAPA);
			this.cara.add(o.g);
		});
		const mc = p.de(m.colorCejas ?? TINTA);
		this.cejas = [malla(trazo(arco([-0.046, 0], [0, 0.018], [0.046, 0]), 0.026), mc, 6), malla(trazo(arco([-0.046, 0], [0, 0.018], [0.046, 0]), 0.026), mc, 6)];
		this.cejas.forEach((c) => {
			c.visible = !m.antifaz;
			this.cara.add(c);
		});
		for (const l of [-1, 1]) {
			const r = malla(geo(sElipse(0.045, 0.03)), p.de('#F0605A', 0.32), 1);
			r.position.x = l * 0.185;
			r.position.y = -0.075;
			this.rubor.add(r);
		}
		if (!m.sinRubor) this.cara.add(this.rubor);
		this.boca = m.tintaBoca ? new Boca(p.de(m.tintaBoca), p.de(m.tintaBoca), p.de(m.tintaBoca), p.de(m.tintaBoca), m.bocaAlto) : new Boca(p.de(TINTA), p.de('#7A1F2B'), p.de('#F0707A'), p.de('#FFFFFF'), m.bocaAlto);
		this.boca.g.position.set(0, m.bocaY ?? -0.118, 3 * CAPA);
		this.cara.add(this.boca.g);
		this.cara.scale.set(kc, kc, 1);
		this.cara.position.z = 2 * CAPA;
		this.pelo.position.z = 9 * CAPA;
		this.peloAtras.position.z = -3 * CAPA;
		this.cabeza.add(this.peloAtras, this.nariz, this.fondoCabeza, this.cara, this.pelo);
		// brazos y manos
		const brazo = () =>
			new Miembro(p, {
				r: m.anchoBrazo ?? [0.041, 0.035, 0.028],
				tela: m.manga ?? m.ropa,
				hasta: m.mangaHasta,
				piel: m.piel,
				puno: m.puno,
				rayas: m.rayaManga ? {color: m.rayaManga, tramos: [[0.2, 0.3], [0.425, 0.525], [0.65, 0.75]]} : undefined,
			});
		this.brazos = [brazo(), brazo()];
		const mano = () => new Mano(p, m.guante ?? m.piel, m.mano ?? 1.12, m.orillaGuante);
		this.manos = [mano(), mano()];
		this.agarre = [new THREE.Group(), new THREE.Group()];
		this.agarre[0].add(this.enI);
		this.agarre[1].add(this.enD);
		this.atras.position.z = -8 * CAPA;
		this.pecho.add(torso, this.ropa, this.volumen);
		this.tronco.add(this.atras, this.pecho, this.cabeza);
		this.brazos.forEach((b, i) => this.tronco.add(b.atras, b.frente, this.manos[i].g, this.agarre[i]));
		this.cuerpo.add(piernas, this.falda, this.tronco);
		this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#120A18', transparent: true, opacity: 0.5, depthWrite: false}));
		this.sombra.rotation.x = -Math.PI / 2;
		this.sombra.position.y = MANCHA;
		this.cuerpo.position.y = PISA;
		this.sombra.renderOrder = 1;
		this.g.add(this.cuerpo, this.sombra);
		this.poner({}, new THREE.Vector3(0, 1, 10));
	}
	/** cambia la ropa a pinturas que se doblan (una sola vez, cuando ya está toda puesta) */
	private preparar() {
		if (this.nRopa === this.ropa.children.length) return;
		this.nRopa = this.ropa.children.length;
		this.pecho.traverse((o) => {
			const x = o as THREE.Mesh;
			if (x.isMesh) x.material = this.p.doblada(x.material as THREE.MeshBasicMaterial, this.doblez);
		});
	}
	/** dónde cae un punto del tronco ya doblado (desde la cadera) y cuánto gira ahí */
	doblado(x: number, y: number): [number, number, number] {
		const H = this.m.torso;
		const k = this.kCurva;
		const yy = clamp(y, 0, H);
		const a = k * yy;
		const s = Math.sin(a);
		const c = Math.cos(a);
		const cx = Math.abs(k) < 1e-4 ? 0 : (1 - c) / k;
		const cy = Math.abs(k) < 1e-4 ? yy : s / k;
		return [cx + s * (y - yy) + c * x, cy + c * (y - yy) - s * x, a];
	}
	/** medio ancho del torso a cierta altura desde la cadera */
	medio(y: number) {
		const {torso: H, hombro, cintura} = this.m;
		const k = clamp(y / H);
		let w = lerp(cintura, hombro, k) + (this.m.panza ?? 0) * Math.sin(Math.PI * Math.min(1, k * 1.25)) ** 1.2;
		const r = Math.min(0.12, H * 0.3);
		if (y > H - r) {
			const q = clamp((y - (H - r)) / r);
			w -= hombro * 0.62 * (1 - Math.sqrt(Math.max(0, 1 - q * q)));
		}
		const r2 = 0.035;
		if (y < r2) w -= r2 * (1 - Math.sqrt(Math.max(0, 1 - (1 - y / r2) ** 2))) * 0.8;
		return w;
	}
	/** pedazo del torso entre dos alturas: sirve para rayas, camisas y cinturones que no se salen del cuerpo */
	formaTorso(y0: number, y1: number, encoge = 0) {
		const n = 22;
		const ps: P2[] = [];
		for (let i = 0; i <= n; i++) {
			const y = lerp(y0, y1, i / n);
			ps.push([this.medio(y) - encoge, y]);
		}
		for (let i = n; i >= 0; i--) {
			const y = lerp(y0, y1, i / n);
			ps.push([-(this.medio(y) - encoge), y]);
		}
		return sPuntos(ps);
	}
	private formaVolumen() {
		const H = this.m.torso;
		const n = 18;
		const ps: P2[] = [];
		for (let i = 0; i <= n; i++) {
			const y = lerp(0, H, i / n);
			ps.push([this.medio(y), y]);
		}
		for (let i = n; i >= 0; i--) {
			const y = lerp(0, H, i / n);
			ps.push([this.medio(y) * lerp(0.42, 0.62, i / n), y]);
		}
		return sPuntos(ps);
	}
	/** agrega una figura plana sobre la ropa */
	vestir(s: THREE.Shape, color: string, z = 0, op = 1) {
		const x = malla(geo(s), this.p.de(color, op), z);
		this.ropa.add(x);
		return x;
	}
	/** agrega una figura con contorno a cualquier grupo */
	pegar(a: THREE.Object3D, s: THREE.Shape, color: string, z = 0, e = 0.018) {
		const x = pieza(this.p, s, color, z, e);
		a.add(x);
		return x;
	}
	/** agrega una línea negra a cualquier grupo */
	raya(a: THREE.Object3D, ps: P2[], w: number, z = 0, color = TINTA) {
		const x = malla(trazo(ps, w), this.p.de(color), z);
		a.add(x);
		return x;
	}
	poner(q: Postura, cam: THREE.Vector3) {
		const m = this.m;
		this.g.visible = q.visible ?? true;
		if (!this.g.visible) return;
		const x = q.x ?? 0;
		const y = q.y ?? 0;
		const z = q.z ?? 0;
		this.g.position.set(x, y, z);
		this.g.rotation.y = Math.atan2(cam.x - x, cam.z - z);
		this.g.scale.setScalar(q.escala ?? 1);
		this.preparar();
		this.kCurva = (q.curva ?? 0) / m.torso;
		const est = q.estira ?? 1;
		this.cuerpo.scale.set(1 / Math.sqrt(est), est, 1);
		this.cuerpo.rotation.z = -(q.giro ?? 0);
		const cad = m.pierna - (q.baja ?? 0);
		const cx = m.cintura * 0.52;
		const lx = q.cadera ?? 0;
		const pies: [P2, P2] = [q.pieI ?? [-cx - 0.012, 0], q.pieD ?? [cx + 0.012, 0]];
		const puntas = [q.puntaI ?? -1, q.puntaD ?? 1];
		const rod = q.rodilla ?? 0;
		const gira = [q.pieGiroI ?? 0, q.pieGiroD ?? 0];
		pies.forEach((f, i) => {
			const l = i ? 1 : -1;
			this.piernas[i].alcanzar([l * cx + lx, cad + 0.03], [f[0], f[1] + TOBILLO], m.pierna + 0.03 - TOBILLO + 0.004, [rod || l, 0.15], 0.95, 0.4);
			this.zapatos[i].position.x = f[0];
			this.zapatos[i].position.y = f[1] + TOBILLO;
			this.zapatos[i].rotation.z = gira[i];
			this.zapatos[i].scale.x = puntas[i];
		});
		this.falda.position.x = lx;
		this.falda.position.y = cad;
		this.tronco.position.x = lx;
		this.tronco.position.y = cad;
		this.tronco.rotation.z = -(q.tronco ?? 0);
		// cabeza
		const ry = m.cabezaY ?? m.cabeza * 1.02;
		const base = this.doblado(0, m.torso + (m.cuello ?? 0) - 0.035);
		const inc = -(q.cabeza ?? 0) - base[2];
		const alto = ry + (q.cabezaSube ?? 0);
		this.cabeza.rotation.z = inc;
		this.cabeza.position.set(base[0] - Math.sin(inc) * alto, base[1] + Math.cos(inc) * alto, 16 * CAPA);
		const mira = clamp(q.mira ?? 0, -1, 1);
		const kc = m.cabeza / R;
		this.cara.position.x = mira * 0.088 * kc;
		this.cara.scale.x = kc * (1 - 0.1 * Math.abs(mira));
		this.nariz.visible = !!m.perfil && Math.abs(mira) > 0.45;
		this.nariz.position.set(Math.sign(mira) * m.cabeza * 0.985, -0.035 * kc, -CAPA);
		this.nariz.scale.x = Math.sign(mira || 1) * kc * clamp((Math.abs(mira) - 0.45) / 0.25);
		const e = q.ojos ?? 'normal';
		const cejas = q.cejas ?? 0;
		this.ojos[0].poner(q.ojoI ?? e, q.parpadeo ?? 0, q.pupila ?? [mira * 0.6, 0], cejas);
		this.ojos[1].poner(q.ojoD ?? e, q.parpadeo ?? 0, q.pupila ?? [mira * 0.6, 0], cejas);
		this.cejas.forEach((c, i) => {
			const l = i ? 1 : -1;
			c.position.x = l * 0.108;
			c.position.y = 0.02 + ((q.ojoI ?? e) === 'susto' ? 0.128 : 0.092) + (q.cejasSuben ?? 0) * 0.03;
			c.rotation.z = -l * cejas * 0.42;
		});
		this.boca.poner(clamp(q.boca ?? 0), q.gesto ?? 0.6, q.anchoBoca ?? 0.085);
		// brazos
		const r0 = (m.anchoBrazo ?? [0.041])[0];
		const hy = m.torso - r0 - 0.03;
		const hx = this.medio(hy) - 0.022;
		const man: [P2, P2] = [q.manoI ?? [-0.07, -m.brazo * 0.975], q.manoD ?? [0.07, -m.brazo * 0.975]];
		const cod: [P2, P2] = [q.codoI ?? [-1, -0.35], q.codoD ?? [1, -0.35]];
		const atras = [q.brazoIAtras, q.brazoDAtras];
		const formas = [q.formaI ?? 'relajada', q.formaD ?? 'relajada'];
		const quiebre = [q.giroI ?? 0, q.giroD ?? 0];
		const lados = [q.ladoI, q.ladoD];
		const objs = [q.objI ?? 0, q.objD ?? 0];
		man.forEach((h, i) => {
			const l = i ? 1 : -1;
			// el hombro acompaña al brazo cuando sube
			const alza = 0.035 * clamp((h[1] / m.brazo + 0.1) / 0.9) + (q.hombros ?? 0);
			const c = this.doblado(l * hx, hy);
			const a: P2 = [c[0], c[1] + alza];
			const br = this.brazos[i];
			// el hombro sale de atrás de la barbilla y la mano queda delante de la cara
			const zb = atras[i] ? -20 : 32 + i * 16;
			br.hondo = atras[i] ? [zb, zb + 0.01, zb - 0.4] : [14.2, zb, 4.6 + i * 0.2];
			br.nacer(0.12, 0.4);
			let b = br.alcanzar(a, [c[0] + h[0], c[1] + h[1]], m.brazo, cod[i]);
			br.fundir(!atras[i]);
			// si el brazo sube por delante de la cara, sale completo por delante de la barbilla
			const cruza = [0.45, 0.6, 0.75].some((k) => Math.hypot((lerp(a[0], br.codo[0], k) - this.cabeza.position.x) / m.cabeza, (lerp(a[1], br.codo[1], k) - this.cabeza.position.y) / ry) < 1.04);
			if (!atras[i] && ((i ? q.brazoDFrente : q.brazoIFrente) ?? cruza)) {
				br.hondo = [zb - 0.01, zb, 4.6 + i * 0.2];
				br.nacer(0.03, 0.16);
				b = br.alcanzar(a, [c[0] + h[0], c[1] + h[1]], m.brazo, cod[i]);
			}
			// la mano sigue al antebrazo
			const rumbo = br.rumbo + quiebre[i];
			const dx = Math.cos(rumbo);
			const dy = Math.sin(rumbo);
			// pulgar hacia adentro y hacia arriba
			const vuelta = dy * -l * 0.6 - dx * 0.8;
			// al darse vuelta, la mano pasa de canto en vez de brincar
			const lado = lados[i] ?? (vuelta >= 0 ? 1 : -1) * clamp(0.3 + Math.abs(vuelta) * 7, 0.3, 1);
			const mn = this.manos[i];
			mn.poner(formas[i]);
			mn.g.position.set(b[0], b[1], (zb + AVANZA + GRUESO) * CAPA);
			mn.g.rotation.z = rumbo - Math.PI / 2;
			mn.g.scale.x = lado;
			const palma = 0.047 * (m.mano ?? 1.12);
			this.agarre[i].position.set(b[0] + dx * palma, b[1] + dy * palma, (zb + AVANZA + GRUESO + 1.8) * CAPA);
			this.agarre[i].rotation.z = objs[i];
		});
		const vuela = y - this.suelo;
		const an = (m.cintura * 2 + 0.55) * (1 - 0.35 * clamp(vuela));
		this.sombra.scale.set(an, an * 0.62, 1);
		this.sombra.position.y = MANCHA - vuela / (q.escala ?? 1);
		(this.sombra.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - 0.55 * clamp(vuela * 0.8));
		this.p.tono(q.tono ?? BLANCO_LUZ);
		// medidas para doblar la ropa junto con el tronco
		this.tronco.updateWorldMatrix(true, false);
		this.doblez.uVuelta.value.copy(this.tronco.matrixWorld);
		this.doblez.uIda.value.copy(this.tronco.matrixWorld).invert();
		this.doblez.uK.value = this.kCurva;
		this.doblez.uH.value = m.torso;
	}
}
const BLANCO_LUZ = new THREE.Color(1, 1, 1);
export {BLANCO};
