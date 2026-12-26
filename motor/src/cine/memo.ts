import {apoya, codoNatural, con, elipse, franja, lerp, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, tubo, type X} from './pincel';
import {boca, pestana} from './cara';
import {type Forma, mano} from './manos';

/* Memo en versión película: gorro morado, antifaz, suéter a rayas, barba de tres días y cara de «yo no fui». */

export type PoseMemo = {
	/** hacia dónde ve, de -1 a 1 */
	mira?: [number, number];
	/** giro de la cabeza y del tronco (radianes) */
	cabeza?: number;
	tronco?: number;
	/** muñecas, medidas desde el piso */
	manoI?: [number, number];
	manoD?: [number, number];
	formaI?: Forma;
	formaD?: Forma;
	giroI?: number;
	giroD?: number;
	/** 0 ojos cerrados, 1 abiertos */
	ojos?: number;
	boca?: 'dientes' | 'sonrisa' | 'o' | 'cerrada' | 'habla';
	/** con boca 'habla': qué tan abierta (0 a 1) y el ánimo (-1 triste, 1 feliz) */
	abre?: number;
	animo?: number;
	/** los brazos salen de atrás del suéter (manos arriba) */
	brazosAtras?: boolean;
	/** solo el brazo derecho de la pantalla va atrás (esconde algo) */
	atrasD?: boolean;
	/** cada pie: x, y, giro; y sus rodillas */
	pieI?: [number, number, number];
	pieD?: [number, number, number];
	rodillaI?: [number, number];
	rodillaD?: [number, number];
	cadera?: [number, number];
	/** hombros arriba */
	encoge?: number;
	/** cuánto mide la cabeza (1 = normal) */
	kCabeza?: number;
	/** lo que lleva en la mano derecha de la pantalla */
	enD?: (x: X) => void;
	enI?: (x: X) => void;
	/** algo encima de la cabeza (un disfraz), medido desde el cuello */
	enCabeza?: (x: X) => void;
	/** cejas: cuánto suben (cm) */
	cejas?: number;
	viento?: number;
};

const PIEL = '#eeb688';
const CREMA = '#efe3ca';
const RAYA = '#23202f';
const TELA = '#3a4160';
const ZAPATO = '#dda236';
const MORADO = '#6d4a9c';
const SOMBRA = 'rgba(52,34,92,.52)';
const SOMBRA_PIEL = 'rgba(150,62,74,.42)';
const LUZ: [number, number] = [-3.2, -0.8];

function zapato(x: X, px: number, py: number, l: 1 | -1, giro = 0) {
	x.save();
	x.translate(px, py);
	x.rotate(giro);
	x.scale(l, 1);
	const a = ruta([[-5.5, -9.5, 0.5], [-6.6, -4], [-6.4, -1.2, 0.6], [12, -1.2, 0.6], [14.4, -4.2], [11.4, -7.4], [6, -8.6], [4.4, -11, 0.4]]);
	pieza(x, a, ZAPATO, (c) => sombreado(c, a, -2.2 * l, -1.6, SOMBRA));
	pieza(x, ruta([[8.4, -8.2], [14.6, -4.6], [14.5, -1.1, 0.8], [8.6, -1.1, 0.8]]), '#f0e6d2', (c) => {
		c.fillStyle = 'rgba(60,40,80,.25)';
		c.fillRect(6, -3.4, 12, 4);
	});
	const s = ruta([[-7, -2.2, 0.7], [14.8, -2.2, 0.7], [15, 0, 0.7], [-7, 0, 0.7]]);
	pieza(x, s, '#efe6d6', (c) => {
		c.fillStyle = 'rgba(50,40,80,.35)';
		c.fillRect(-8, -0.9, 24, 2);
	});
	x.fillStyle = '#fff6e2';
	for (const [q, w] of [[1.6, 3.6], [3.9, 3.4], [6.1, 3.1]]) x.fill(trazo([[q - w / 2, -8.3 + (q - 1.6) * 0.2], [q + w / 2, -9.2 + (q - 1.6) * 0.34]], 0.85, 0.7, 0.7));
	x.restore();
}

function pierna(x: X, cadera: [number, number], rodilla: [number, number], tobillo: [number, number], atras: boolean) {
	const a = tubo(cadera, rodilla, tobillo, [10.2, 7.9, 6.3], 0.5);
	pieza(x, a, atras ? mezcla(TELA, '#171a2c', 0.3) : TELA, (c) => {
		sombreado(c, a, LUZ[0] * 1.2, 0, SOMBRA);
		c.fillStyle = con('#0c1024', 0.5);
		c.fill(trazo([[rodilla[0] - 6, rodilla[1] - 1.5], [rodilla[0] - 1, rodilla[1] + 1], [rodilla[0] + 5, rodilla[1] - 1]], 0.9));
		c.fill(trazo([[rodilla[0] - 5, rodilla[1] + 3.6], [rodilla[0] + 1, rodilla[1] + 4.6], [rodilla[0] + 5, rodilla[1] + 3]], 0.7));
	});
	// ruedo arrugado sobre el zapato
	const r = ruta([[tobillo[0] - 7, tobillo[1] - 3.4], [tobillo[0], tobillo[1] - 4.6], [tobillo[0] + 7, tobillo[1] - 3.4], [tobillo[0] + 7.4, tobillo[1] + 1.4], [tobillo[0], tobillo[1] + 2.4], [tobillo[0] - 7.4, tobillo[1] + 1.4]]);
	pieza(x, r, mezcla(TELA, '#8c9ac8', 0.14), (c) => sombreado(c, r, LUZ[0], -1.2, SOMBRA));
}

/** rayas que rodean un brazo: cada mitad lleva las suyas y el antebrazo tapa al brazo */
function rayasBrazo(x: X, h: [number, number], e: [number, number], w: [number, number], a: Path2D) {
	const mitad = (p: [number, number], q: [number, number], r0: number, r1: number, ks: [number, number][]) => {
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const c = tubo(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q, [r0, (r0 + r1) / 2, r1], 0.4);
		x.save();
		x.clip(a);
		x.clip(c);
		x.fillStyle = CREMA;
		x.fill(c);
		x.translate(p[0], p[1]);
		x.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2);
		x.fillStyle = RAYA;
		for (const [k0, k1] of ks) x.fill(franja(-12, 12, k0 * l, (k1 - k0) * l, 1.1));
		x.restore();
	};
	mitad(h, e, 8, 7, [[0.04, 0.24], [0.46, 0.68]]);
	mitad(e, w, 7, 5.6, [[0.12, 0.34], [0.58, 0.82]]);
}

export function brazo(x: X, h: [number, number], w: [number, number], lado: 1 | -1, f: Forma, giro: number, lleva?: (x: X) => void) {
	const e = codoNatural(h, w, 27, 25, lado);
	const a = tubo(h, e, w, [7.4, 6.2, 4.7], 0.42);
	apoya(x, a, 0.5, 26, 6, 8);
	pieza(x, a, CREMA);
	rayasBrazo(x, h, e, w, a);
	x.save();
	x.clip(a);
	sombreado(x, a, LUZ[0] * 0.85, LUZ[1], SOMBRA);
	x.restore();
	// mano
	const r = Math.atan2(w[1] - e[1], w[0] - e[0]) + Math.PI / 2 + giro;
	x.save();
	x.translate(w[0], w[1]);
	x.rotate(r);
	if (lleva) lleva(x);
	x.save();
	x.scale(lado === 1 ? -1 : 1, 1);
	x.scale(1.2, 1.2);
	mano(x, f, MORADO, con('#22123c', 0.75), [lado === 1 ? 1 : -1, -0.3], 'rgba(46,24,92,.55)');
	x.restore();
	// puño del guante
	const p = ruta([[-5, -0.8, 0.6], [0, -1.6], [5, -0.8, 0.6], [5.2, 3, 0.6], [0, 3.8], [-5.2, 3, 0.6]]);
	pieza(x, p, mezcla(MORADO, '#b795ea', 0.32), (c) => {
		sombreado(c, p, -2.2, 0, 'rgba(46,24,92,.5)');
		c.fillStyle = con('#2a1650', 0.5);
		for (const q of [-3, -1, 1, 3]) c.fillRect(q - 0.2, -1.6, 0.4, 6);
	});
	x.restore();
	return e;
}

/** la cabeza se dibuja con la barbilla en (0,0) y luego se acomoda sobre el cuello */
function cabeza(x: X, q: PoseMemo) {
	const [mx, my] = q.mira ?? [0, 0];
	const v = q.viento ?? 0;
	const g = mx * 1.7; // la cara se corre hacia donde ve
	// puntas del antifaz
	x.fillStyle = '#17141f';
	x.fill(ruta([[-10, -22], [-19, -22.5 - v], [-27, -19 + v * 1.5], [-28.5, -15.5 + v * 2, 1], [-20, -17.6 - v * 0.4], [-11, -18.4]]));
	x.fill(ruta([[-10, -23.5], [-18, -26 - v], [-24.5, -29 + v, 1], [-22, -23.6 + v], [-14, -20]]));
	// orejas
	for (const l of [-1, 1]) {
		const o = elipse(l * 13.8 + g * 0.2, -18.6, 3.1, 4.6, l * 0.16);
		pieza(x, o, PIEL, (c) => {
			sombreado(c, o, -1.2, -0.6, SOMBRA_PIEL);
			c.fillStyle = 'rgba(140,60,60,.45)';
			c.fill(elipse(l * 14.2 + g * 0.2, -18.4, 1.4, 2.5, l * 0.16));
		});
	}
	const cara = ruta([[-13.2, -31], [-14, -20], [-13.2, -10.5], [-9.6, -3], [-3, 0.6], [4, 0.6], [10.2, -3], [13.4, -10.5], [14, -20], [13.2, -31], [0, -37]]);
	pieza(x, cara, lineal(x, -14, 0, 14, 0, [0, '#f8c99b'], [0.5, PIEL], [1, '#d99c74']), (c) => {
		// barba de tres días
		const b = ruta([[-15, -15.5], [-9.5, -12.4], [-6 + g, -10.6], [0 + g, -11.4], [6 + g, -10.6], [9.5, -12.4], [15, -15.5], [15, 4], [-15, 4]]);
		c.fillStyle = 'rgba(86,60,74,.34)';
		c.fill(b);
		c.fillStyle = 'rgba(60,40,48,.55)';
		for (let i = 0; i < 46; i++) {
			const a = (i * 0.618) % 1;
			const d = (i * 0.755) % 1;
			const px = lerp(-12.5, 12.5, a);
			const py = lerp(-9.6, 0.2, d) + Math.abs(px) * -0.12;
			if (Math.abs(px - g) < 8.6 && py < -3.2) continue;
			c.fillRect(px, py, 0.34, 0.8);
		}
		sombreado(c, cara, -5.2, -0.6, SOMBRA_PIEL);
		// el gorro hace sombra en la frente
		c.fillStyle = 'rgba(110,40,70,.38)';
		c.fill(ruta([[-16, -38, 1], [-15, -27.6, 1], [0, -30.6], [15, -27.6, 1], [16, -38, 1]]));
	});
	// antifaz
	const an = ruta([[-14.4, -23.4, 0.8], [-9.6 + g, -26.2], [-4 + g, -26], [0 + g, -24.6], [4 + g, -26], [9.6 + g * 0.8, -26.2], [14.4, -23.4, 0.8], [14.3, -17.4, 0.8], [9.4 + g * 0.8, -14], [3.8 + g, -14.8], [0 + g, -17], [-3.8 + g, -14.8], [-9.4 + g, -14], [-14.3, -17.4, 0.8]]);
	pieza(x, an, '#1a1724', (c) => {
		c.fillStyle = 'rgba(255,226,170,.17)';
		c.fill(trazo([[-14, -22.8], [-9.6 + g, -25.6], [-4 + g, -25.4], [0 + g, -24]], 1, 0.3, 0.2));
	});
	// ojos
	const ab = q.ojos ?? 1;
	for (const l of [-1, 1]) {
		const ox = g * 1.15 + l * 5.7;
		const oy = -20.2;
		const rx = 4.05 * (l * mx > 0 ? 0.93 : 1);
		const ry = 4.9 * ab;
		const e = elipse(ox, oy, rx, ry, l * 0.05);
		pieza(x, e, '#fffaf0', (c) => {
			c.fillStyle = 'rgba(80,70,130,.3)';
			c.fill(ruta([[ox - 6, oy - 7], [ox + 6, oy - 7], [ox + 6, oy - 2.6], [ox, oy - 3.4], [ox - 6, oy - 2.6]]));
			c.fillStyle = '#120e18';
			c.fill(elipse(ox + mx * 1.75, oy + 0.3 + my * 1.9, 1.75, 2.0));
			c.fillStyle = '#ffffff';
			c.fill(elipse(ox + mx * 1.75 - 0.6, oy - 0.45 + my * 1.9, 0.62, 0.68));
		});
		// párpado y ojera
		x.fillStyle = '#0c0a12';
		x.fill(pestana(ox, oy, rx, ry, 0.9));
	}
	// cejas preocupadas
	x.save();
	x.translate(0, -(q.cejas ?? 0));
	x.fillStyle = '#4a2f22';
	x.fill(ruta([[-12.6 + g, -26.4, 0.8], [-9 + g, -29.2], [-3 + g, -31.4, 0.8], [-2.7 + g, -29, 0.8], [-8 + g, -26.9], [-11.9 + g, -24.6, 0.8]]));
	x.fill(ruta([[12.4 + g, -26.2, 0.8], [9 + g, -29], [3.2 + g, -31.4, 0.8], [3 + g, -29, 0.8], [8 + g, -26.7], [11.8 + g, -24.4, 0.8]]));
	x.restore();
	// boca
	const by = -6.6;
	if (q.boca === 'habla') boca(x, g, by + 0.2, 13.4, q, '#6b2a34', 7.4);
	else if ((q.boca ?? 'dientes') === 'dientes') {
		const b = ruta([[-8 + g, by - 2.9, 0.25], [-4 + g, by - 1.9], [0 + g, by - 1.6], [4 + g, by - 1.9], [8 + g, by - 3.1, 0.25], [7.6 + g, by + 1.2], [4 + g, by + 2.5], [0 + g, by + 2.8], [-4 + g, by + 2.5], [-7.6 + g, by + 1.3]]);
		x.fillStyle = '#3a1420';
		x.fill(b);
		x.save();
		x.clip(b);
		const d = ruta([[-7.3 + g, by - 2.4, 0.3], [0 + g, by - 1.1], [7.3 + g, by - 2.5, 0.3], [6.9 + g, by + 0.9], [0 + g, by + 2.2], [-6.9 + g, by + 0.9]]);
		pieza(x, d, '#fdf6e6', (c) => {
			c.fillStyle = 'rgba(70,40,60,.75)';
			for (const k of [-5.2, -3.1, -1.05, 1.05, 3.1, 5.2]) c.fillRect(k + g - 0.13, by - 4, 0.26, 8);
			c.fillStyle = 'rgba(70,40,60,.6)';
			c.fill(trazo([[-7.4 + g, by - 0.7], [0 + g, by + 0.55], [7.4 + g, by - 0.8]], 0.32, 0.8, 0.8));
			c.fillStyle = 'rgba(80,60,120,.22)';
			c.fillRect(1.5 + g, by - 4, 12, 9);
		});
		x.restore();
		x.fillStyle = 'rgba(110,44,52,.8)';
		x.fill(trazo([[-9.4 + g, by - 4.4], [-8.4 + g, by - 2.6], [-9 + g, by - 0.8]], 0.7));
		x.fill(trazo([[9.4 + g, by - 4.6], [8.4 + g, by - 2.8], [9 + g, by - 1]], 0.7));
	} else if (q.boca === 'sonrisa') {
		x.fillStyle = '#5a2430';
		x.fill(trazo([[-6 + g, by - 1.6], [-1 + g, by + 0.6], [6.6 + g, by - 2.8]], 1.1, 0.4, 0.2));
	} else if (q.boca === 'o') {
		x.fillStyle = '#3a1420';
		x.fill(elipse(g, by, 2.8, 3.4));
	} else {
		x.fillStyle = '#5a2430';
		x.fill(trazo([[-5 + g, by - 0.4], [0 + g, by - 1], [5 + g, by - 0.4]], 1, 0.4, 0.4));
	}
	// nariz
	const nz = ruta([[-1.6 + g * 1.6, -20.4], [-3.6 + g * 1.6, -15.2], [-3.9 + g * 1.6, -12.7], [-1.4 + g * 1.6, -11.2], [1.6 + g * 1.6, -11.2], [3.8 + g * 1.6, -12.7], [3.3 + g * 1.6, -15.2], [1.4 + g * 1.6, -20.4]]);
	x.fillStyle = 'rgba(120,40,50,.35)';
	x.fill(ruta([[-3 + g * 1.6, -12.6], [3.8 + g * 1.6, -13], [5.4 + g * 1.6, -10.4], [1 + g * 1.6, -9.6]]));
	pieza(x, nz, lineal(x, -4 + g * 1.6, 0, 4 + g * 1.6, 0, [0, '#fbd0a4'], [0.55, '#eba97c'], [1, '#c97f60']), (c) => {
		c.fillStyle = 'rgba(226,96,84,.32)';
		c.fill(elipse(g * 1.6, -12.8, 4, 2.4));
		c.fillStyle = 'rgba(255,246,224,.8)';
		c.fill(elipse(-1.7 + g * 1.6, -14.4, 0.8, 1.1, 0.3));
	});
	// curita
	x.save();
	x.translate(9.6 + g * 0.6, -11.4);
	x.rotate(0.5);
	const cu = ruta([[-3.4, -1.4, 0.5], [3.4, -1.4, 0.5], [3.4, 1.4, 0.5], [-3.4, 1.4, 0.5]]);
	pieza(x, cu, '#f3c493');
	x.fillStyle = '#fbe6cb';
	x.fillRect(-1.1, -1.4, 2.2, 2.8);
	x.restore();
	// gorro: domo, vuelta tejida y pompón chiquito
	const domo = ruta([[-14.6, -33, 1], [-14.4, -39.6], [-9.4, -47], [0.8, -50.4], [10, -48], [14.6, -40.4], [14.8, -33, 1]]);
	const pom = ruta(Array.from({length: 26}, (_, i) => {
		const a = (i / 26) * Math.PI * 2;
		const r = 3.7 * (i % 2 ? 1.05 + 0.05 * Math.sin(i * 2.7) : 0.9);
		return [1.4 + v * 0.8 + Math.cos(a) * r, -52.4 + Math.sin(a) * r] as [number, number];
	}));
	pieza(x, pom, '#e0a63a', (c) => sombreado(c, pom, -1.8, -1.2, 'rgba(120,50,40,.5)'));
	pieza(x, domo, MORADO, (c) => {
		c.fillStyle = 'rgba(38,18,76,.34)';
		for (const k of [-10, -5, 0, 5, 10]) c.fill(trazo([[k * 1.12, -34], [k * 1.1, -42], [k * 0.55 + 1, -50]], 0.8));
		sombreado(c, domo, -6, -1.4, 'rgba(46,24,92,.55)');
	});
	const vu = ruta([[-15.8, -33.2, 0.5], [-14.8, -35.8, 0.5], [0, -39.2], [14.8, -35.8, 0.5], [15.8, -33.2, 0.5], [15.7, -30.6, 0.5], [14.4, -29.2, 0.6], [0, -32.4], [-14.4, -29.2, 0.6], [-15.7, -30.6, 0.5]]);
	pieza(x, vu, mezcla(MORADO, '#b08ce6', 0.34), (c) => {
		c.fillStyle = 'rgba(46,24,92,.42)';
		for (let k = -14; k <= 14; k += 2.33) c.fill(trazo([[k, -38.6 + k * k * 0.015], [k * 1.02, -32 + k * k * 0.013]], 0.6, 0.6, 0.6));
		sombreado(c, vu, -5.4, -0.6, 'rgba(46,24,92,.5)');
	});
}

export function memo(x: X, q: PoseMemo = {}) {
	const enc = q.encoge ?? 0;
	// piernas: rodillas para adentro, de nervios
	const [cx, cy] = q.cadera ?? [0, 0];
	const pI = q.pieI ?? [-13, 0, 0];
	const pD = q.pieD ?? [13, 0, 0];
	const tob = (p: [number, number, number], l: number): [number, number] => [p[0] - l * 0.5 + Math.sin(p[2]) * 8, p[1] - Math.cos(p[2]) * 8];
	pierna(x, [8 + cx, -70 + cy], q.rodillaD ?? [8.6 + cx * 0.5, -38], tob(pD, 1), true);
	zapato(x, pD[0], pD[1], 1, pD[2]);
	pierna(x, [-8 + cx, -70 + cy], q.rodillaI ?? [-9.2 + cx * 0.5, -38], tob(pI, -1), false);
	zapato(x, pI[0], pI[1], -1, pI[2]);
	x.save();
	x.translate(cx, -70 + cy);
	x.rotate(q.tronco ?? 0);
	x.translate(0, 70);
	const brazoD = () => brazo(x, [14.6, -113.4 - enc], q.manoD ?? [31, -112], 1, q.formaD ?? 'abierta', q.giroD ?? 0, q.enD);
	const brazoI = () => brazo(x, [-14.6, -113.4 - enc], q.manoI ?? [-31, -112], -1, q.formaI ?? 'abierta', q.giroI ?? 0, q.enI);
	if (q.brazosAtras || q.atrasD) brazoD();
	if (q.brazosAtras) brazoI();
	// cuello
	const cu = ruta([[-6.6, -128], [-7.4, -118], [7.4, -118], [6.6, -128]]);
	pieza(x, cu, mezcla(PIEL, '#a85a4c', 0.45));
	// suéter
	const to = ruta([[-7.6, -122.6], [-13.4, -120.8 - enc * 0.8], [-18, -116.4 - enc], [-19.6, -109], [-19, -98], [-19.6, -88], [-20.9, -78], [-19, -66, 1], [0, -64.4], [19, -66, 1], [20.9, -78], [19.6, -88], [19, -98], [19.6, -109], [18, -116.4 - enc], [13.4, -120.8 - enc * 0.8], [7.6, -122.6], [0, -119.4]]);
	apoya(x, to, 0.55, 22, 0, 10);
	pieza(x, to, CREMA, (c) => {
		c.fillStyle = RAYA;
		for (const y of [-116.5, -105, -93.5, -82]) c.fill(franja(-25, 25, y, 5.7, 1.9));
		// arrugas de la panza y el doblez del brazo
		c.fillStyle = 'rgba(52,34,92,.4)';
		c.fill(trazo([[-19, -100], [-13, -97], [-7.5, -97.6]], 1.2));
		c.fill(trazo([[19, -101], [13, -96.6], [6.6, -96.4]], 1.6));
		c.fill(trazo([[-20.6, -75], [-11, -71.6], [1, -72]], 1.2));
		c.fill(trazo([[20.6, -78], [14, -73], [7, -72.6]], 1.3));
		sombreado(c, to, -8.6, -1, SOMBRA);
	});
	// resorte de abajo y cuello del suéter
	const re = franja(-19.6, 19.6, -68.6, 6.6, 0.9);
	pieza(x, re, RAYA, (c) => {
		c.fillStyle = 'rgba(255,240,210,.12)';
		for (let k = -19; k < 20; k += 2.4) c.fillRect(k, -70, 0.7, 12);
	});
	const cs = ruta([[-8.6, -123.6], [0, -118.8], [8.6, -123.6], [9.6, -120.4], [0, -114.6], [-9.6, -120.4]]);
	pieza(x, cs, RAYA, (c) => {
		c.fillStyle = 'rgba(255,240,210,.14)';
		c.fill(trazo([[-8.8, -122.4], [0, -117.2], [8.8, -122.4]], 1, 0.8, 0.8));
	});
	// cabeza
	x.save();
	x.translate(0, -121.6 - enc * 0.2);
	x.rotate(q.cabeza ?? 0);
	const k = q.kCabeza ?? 0.86;
	x.scale(k, k);
	cabeza(x, q);
	q.enCabeza?.(x);
	x.restore();
	if (!q.brazosAtras && !q.atrasD) brazoD();
	if (!q.brazosAtras) brazoI();
	x.restore();
}
void poli;
