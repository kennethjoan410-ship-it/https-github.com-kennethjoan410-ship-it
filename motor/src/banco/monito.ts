import * as THREE from 'three';
import {clamp, lerp} from '../util';
import {arco, Boca, BLANCO, BORDE, CAPA, geo, geoBorde, forma, type P2, Palito, sCaja, sElipse, sPuntos, sSuave, TINTA, trazo} from './figuras';

/* El esqueleto de todos los monitos: cabeza redonda, brazos y piernas de palito, ropa plana con contorno.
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
	zapato: string;
	suela?: string;
	grosorBrazo?: number;
	grosorPierna?: number;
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
	/** manos, medidas desde el hombro de ese lado (metros) */
	manoI?: P2;
	manoD?: P2;
	codoI?: number;
	codoD?: number;
	/** hacia dónde apunta el dedo (radianes); sin valor, mano cerrada */
	dedoI?: number;
	dedoD?: number;
	/** pies, medidos desde el piso debajo de la cadera */
	pieI?: P2;
	pieD?: P2;
	puntaI?: number;
	puntaD?: number;
	rodilla?: number;
	/** cuánto baja la cadera (agacharse, sentarse) */
	baja?: number;
	brazoIAtras?: boolean;
	brazoDAtras?: boolean;
	/** aplasta y estira: 1 normal, menos de 1 aplastado */
	estira?: number;
	visible?: boolean;
	/** luz de la escena que le cae encima */
	tono?: THREE.Color;
};

/** guarda los colores de un personaje para poder teñirlo con la luz de la escena */
export class Pinturas {
	private todas = new Map<string, {m: THREE.MeshBasicMaterial; c: THREE.Color; o: number}>();
	de(color: string, op = 1) {
		const k = color + op;
		let e = this.todas.get(k);
		if (!e) {
			const c = new THREE.Color(color);
			e = {m: new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1}), c, o: op};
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
	boca: Boca;
	private brazos: [Palito, Palito];
	private piernas: [Palito, Palito];
	private manos: [THREE.Group, THREE.Group];
	private dedos: [THREE.Mesh, THREE.Mesh];
	private zapatos: [THREE.Group, THREE.Group];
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
		const gp = m.grosorPierna ?? 0.052;
		this.piernas = [new Palito(p.de(TINTA), p.de(m.pantalon), gp), new Palito(p.de(TINTA), p.de(m.pantalon), gp)];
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
		this.zapatos = [zapato(), zapato()];
		const piernas = new THREE.Group();
		this.piernas.forEach((x, i) => {
			x.g.position.z = i * CAPA;
			piernas.add(x.g);
		});
		this.zapatos.forEach((x, i) => {
			x.position.z = (2.2 + i * 1.5) * CAPA;
			piernas.add(x);
		});
		this.falda.position.z = 6 * CAPA;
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
		const gb = m.grosorBrazo ?? 0.046;
		const rayas = m.rayaManga ? {m: p.de(m.rayaManga), tramos: [[0.08, 0.22], [0.36, 0.5], [0.64, 0.78]] as [number, number][]} : undefined;
		const mm = p.de(m.manga ?? m.ropa);
		this.brazos = [new Palito(p.de(TINTA), mm, gb, BORDE, rayas), new Palito(p.de(TINTA), mm, gb, BORDE, rayas)];
		const mano = () => {
			const g = new THREE.Group();
			g.add(malla(geoBorde(sElipse(0.053, 0.053), 0.022), p.de(TINTA)), malla(geo(sElipse(0.053, 0.053)), p.de(m.piel), 0.5));
			return g;
		};
		const dedo = () => {
			const g = malla(trazo([[0, 0.03], [0, 0.125]], 0.036), p.de(m.piel), 0.7);
			g.add(malla(trazo([[0, 0.03], [0, 0.125]], 0.036 + 0.044), p.de(TINTA), -0.9));
			return g;
		};
		this.manos = [mano(), mano()];
		this.dedos = [dedo(), dedo()];
		this.manos.forEach((h, i) => {
			h.add(this.dedos[i], i ? this.enD : this.enI);
			(i ? this.enD : this.enI).position.z = 2 * CAPA;
		});
		this.atras.position.z = -8 * CAPA;
		this.tronco.add(this.atras, torso, this.ropa, this.volumen, this.cabeza);
		this.brazos.forEach((b, i) => this.tronco.add(b.g, this.manos[i]));
		this.cuerpo.add(piernas, this.falda, this.tronco);
		this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: suaveRedonda(), color: '#120A18', transparent: true, opacity: 0.5, depthWrite: false}));
		this.sombra.rotation.x = -Math.PI / 2;
		this.sombra.position.y = 0.012;
		this.sombra.renderOrder = 1;
		this.g.add(this.cuerpo, this.sombra);
		this.poner({}, new THREE.Vector3(0, 1, 10));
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
		const est = q.estira ?? 1;
		this.cuerpo.scale.set(1 / Math.sqrt(est), est, 1);
		this.cuerpo.rotation.z = -(q.giro ?? 0);
		const cad = m.pierna - (q.baja ?? 0);
		const cx = m.cintura * 0.52;
		const pies: [P2, P2] = [q.pieI ?? [-cx - 0.012, 0], q.pieD ?? [cx + 0.012, 0]];
		const puntas = [q.puntaI ?? -1, q.puntaD ?? 1];
		const rod = q.rodilla ?? 0;
		pies.forEach((f, i) => {
			const l = i ? 1 : -1;
			this.piernas[i].doblar([l * cx, cad + 0.03], [f[0], f[1] + 0.06], m.pierna - 0.03, (rod || l) * (rod ? 1 : -1));
			this.zapatos[i].position.x = f[0];
			this.zapatos[i].position.y = f[1];
			this.zapatos[i].scale.x = puntas[i];
		});
		this.falda.position.y = cad;
		this.tronco.position.y = cad;
		this.tronco.rotation.z = -(q.tronco ?? 0);
		// cabeza
		const ry = m.cabezaY ?? m.cabeza * 1.02;
		const base = m.torso + (m.cuello ?? 0) - 0.035;
		const inc = -(q.cabeza ?? 0);
		const alto = ry + (q.cabezaSube ?? 0);
		this.cabeza.rotation.z = inc;
		this.cabeza.position.set(-Math.sin(inc) * alto, base + Math.cos(inc) * alto, 16 * CAPA);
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
		const hy = m.torso - 0.085;
		const hx = this.medio(hy) - 0.03;
		const man: [P2, P2] = [q.manoI ?? [-0.085, -m.brazo * 0.91], q.manoD ?? [0.085, -m.brazo * 0.91]];
		const cod = [q.codoI ?? 1, q.codoD ?? -1];
		const atras = [q.brazoIAtras, q.brazoDAtras];
		const dedo = [q.dedoI, q.dedoD];
		man.forEach((h, i) => {
			const l = i ? 1 : -1;
			const d = Math.hypot(h[0], h[1]);
			const k = Math.min(1, m.brazo / Math.max(d, 1e-4));
			const b: P2 = [l * hx + h[0] * k, hy + h[1] * k];
			this.brazos[i].doblar([l * hx, hy], b, m.brazo, cod[i]);
			const zb = atras[i] ? -5 : 30 + i * 3;
			this.brazos[i].g.position.z = zb * CAPA;
			this.manos[i].position.set(b[0], b[1], (zb + 1.2) * CAPA);
			this.dedos[i].visible = dedo[i] !== undefined;
			if (dedo[i] !== undefined) this.dedos[i].rotation.z = (dedo[i] as number) - Math.PI / 2;
		});
		const an = (m.cintura * 2 + 0.55) * (1 - 0.35 * clamp(y));
		this.sombra.scale.set(an, an * 0.62, 1);
		this.sombra.position.y = 0.012 - y / (q.escala ?? 1);
		(this.sombra.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - 0.55 * clamp(y * 0.8));
		this.p.tono(q.tono ?? BLANCO_LUZ);
	}
}
const BLANCO_LUZ = new THREE.Color(1, 1, 1);
export {BLANCO};
