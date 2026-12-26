import {boca, ceja, type Gesto, nariz, ojo, oreja} from './cara';
import {type Forma, mano} from './manos';
import {apoya, codo, codoNatural, con, elipse, franja, lineal, mezcla, pieza, poli, radial, ruta, sombreado, trazo, tubo, type X} from './pincel';

/* La gente del Caso 4: el vigilante, el dueño del perrito y el de la carta. De frente, en centímetros, con los pies en (0,0).
   Todos comparten el mismo cuerpo que se mueve; cada quien trae su ropa y su cabeza. */

export type Pose = Gesto & {
	cabeza?: number;
	/** cabeza corrida (cm) */
	cabezaXY?: [number, number];
	tronco?: number;
	manoI?: [number, number];
	manoD?: [number, number];
	formaI?: Forma;
	formaD?: Forma;
	giroI?: number;
	giroD?: number;
	/** hacia dónde dobla el codo, si no se quiere el natural: 1 o -1 */
	codoI?: 1 | -1;
	codoD?: 1 | -1;
	encoge?: number;
	cadera?: [number, number];
	kCabeza?: number;
	/** brazos detrás del cuerpo */
	brazosAtras?: boolean;
	/** brazos por delante de la cara (manos a la cabeza) */
	brazosAdelante?: boolean;
	enI?: (x: X) => void;
	enD?: (x: X) => void;
	/** gorra: cuánto brinca y cuánto se ladea */
	gorra?: [number, number];
	/** gotas de sudor, 0 a 1 */
	suda?: number;
	viento?: number;
};
type Traje = {
	hombro: [number, number];
	largos: [number, number];
	gruesos: [number, number, number];
	manga: string;
	sombra: string;
	puno: string;
	mano: string;
	tinta: string;
	sombraMano: string;
	kMano?: number;
	cuello: [number, number];
	kCabeza: number;
	abajo?: (x: X, q: Pose) => void;
	torso: (x: X, q: Pose) => void;
	cabeza: (x: X, q: Pose) => void;
	/** lo que va encima de los hombros, después de los brazos */
	encima?: (x: X, q: Pose) => void;
	/** adornos de la manga, ya recortados al brazo */
	adorno?: (x: X, h: [number, number], e: [number, number], w: [number, number]) => void;
};

function brazo(x: X, r: Traje, h: [number, number], w: [number, number], l: 1 | -1, dobla: 1 | -1 | 0, f: Forma, giro: number, lleva?: (x: X) => void) {
	const e = dobla ? codo(h, w, r.largos[0], r.largos[1], (l * dobla) as 1 | -1) : codoNatural(h, w, r.largos[0], r.largos[1], l);
	const a = tubo(h, e, w, r.gruesos, 0.42);
	// la manga nace del hombro: ahí no lleva sombra ni orilla, para que no parezca pegada
	const d = Math.hypot(e[0] - h[0], e[1] - h[1]) || 1;
	const u: [number, number] = [(e[0] - h[0]) / d, (e[1] - h[1]) / d];
	const g0 = r.gruesos[0];
	const larga = tubo([h[0] - u[0] * g0, h[1] - u[1] * g0], e, w, r.gruesos, 0.42);
	apoya(x, tubo([h[0] + u[0] * g0 * 1.15, h[1] + u[1] * g0 * 1.15], e, w, [g0 * 0.86, r.gruesos[1], r.gruesos[2]], 0.42), 0.45, 24, 4, 8);
	pieza(x, a, r.manga, (c) => {
		r.adorno?.(c, h, e, w);
		c.fillStyle = 'rgba(10,10,40,.28)';
		const g = Math.atan2(w[1] - h[1], w[0] - h[0]);
		c.save();
		c.translate(e[0], e[1]);
		c.rotate(g + Math.PI / 2);
		c.fill(trazo([[-7, -2.6], [0, -1.2], [6, -3]], 1.2));
		c.fill(trazo([[-6, 2.4], [1, 2.8], [6, 1]], 0.9));
		c.restore();
		sombreado(c, larga, -2.8, -0.8, r.sombra);
	});
	const g = Math.atan2(w[1] - e[1], w[0] - e[0]) + Math.PI / 2 + giro;
	x.save();
	x.translate(w[0], w[1]);
	x.rotate(g);
	lleva?.(x);
	x.save();
	const k = r.kMano ?? 1.2;
	x.scale(l === 1 ? -k : k, k);
	mano(x, f, r.mano, r.tinta, [l === 1 ? 1 : -1, -0.3], r.sombraMano);
	x.restore();
	const p = ruta([[-r.gruesos[2] - 0.7, -0.4, 0.7], [0, -1.2], [r.gruesos[2] + 0.7, -0.4, 0.7], [r.gruesos[2] + 0.9, 3.6, 0.7], [0, 4.4], [-r.gruesos[2] - 0.9, 3.6, 0.7]]);
	pieza(x, p, r.puno, (c) => sombreado(c, p, -2.2, 0, r.sombra));
	x.restore();
}

function persona(x: X, q: Pose, r: Traje) {
	const [cx, cy] = q.cadera ?? [0, 0];
	const enc = q.encoge ?? 0;
	x.save();
	r.abajo?.(x, q);
	x.translate(cx, -62 + cy);
	x.rotate(q.tronco ?? 0);
	x.translate(0, 62);
	const [hx, hy] = r.hombro;
	const brazos = () => {
		brazo(x, r, [hx, hy - enc], q.manoD ?? [hx + 9, hy + 50], 1, q.codoD ?? 0, q.formaD ?? 'relajada', q.giroD ?? 0, q.enD);
		brazo(x, r, [-hx, hy - enc], q.manoI ?? [-hx - 9, hy + 50], -1, q.codoI ?? 0, q.formaI ?? 'relajada', q.giroI ?? 0, q.enI);
	};
	if (q.brazosAtras) brazos();
	r.torso(x, q);
	if (q.brazosAtras) r.encima?.(x, q);
	const cabeza = () => {
		x.save();
		const [dx, dy] = q.cabezaXY ?? [0, 0];
		x.translate(r.cuello[0] + dx, r.cuello[1] + dy - enc * 0.2);
		x.rotate(q.cabeza ?? 0);
		const k = r.kCabeza * (q.kCabeza ?? 1);
		x.scale(k, k);
		r.cabeza(x, q);
		if (q.suda) sudor(x, q.suda);
		x.restore();
	};
	if (!q.brazosAdelante && !q.brazosAtras) {
		brazos();
		r.encima?.(x, q);
	}
	cabeza();
	if (q.brazosAdelante) {
		x.save();
		// si el brazo sale de atrás del hombro, por delante de la cara solo pasa el antebrazo
		if (q.brazosAtras) {
			x.beginPath();
			x.rect(-200, hy - enc - 210, 400, 200);
			x.clip();
		}
		brazos();
		x.restore();
	}
	x.restore();
}

function sudor(x: X, k: number) {
	for (const [px, py, s, d] of [[-17, -24, 1.5, 0], [18, -20, 1.2, 0.35], [-19, -14, 1, 0.6], [17.4, -30, 0.9, 0.8]] as [number, number, number, number][]) {
		const u = (k + d) % 1;
		const y = py + u * 14;
		const g = ruta([[px, y - 2.6 * s, 1], [px + 1.3 * s, y + 0.3 * s], [px, y + 1.6 * s], [px - 1.3 * s, y + 0.3 * s]]);
		x.fillStyle = `rgba(176,222,240,${0.9 * (1 - u * u)})`;
		x.fill(g);
		x.fillStyle = `rgba(255,255,255,${0.9 * (1 - u)})`;
		x.fill(elipse(px - 0.4 * s, y + 0.1 * s, 0.35 * s, 0.55 * s));
	}
}
function zapato(x: X, px: number, l: 1 | -1, color: string) {
	x.save();
	x.translate(px, 0);
	x.scale(l, 1);
	const a = ruta([[-6, -9, 0.5], [-7, -4], [-6.6, -0.8, 0.8], [13, -0.8, 0.7], [14.6, -3.6], [11, -6.8], [5, -8.4], [4, -10.6, 0.4]]);
	pieza(x, a, color, (c) => {
		sombreado(c, a, -2 * l, -1.6, 'rgba(8,8,24,.55)');
		c.fillStyle = 'rgba(214,226,250,.42)';
		c.fill(trazo([[3, -7], [8, -6.2], [12, -4]], 0.9));
	});
	x.fillStyle = '#120d18';
	x.fill(ruta([[-7, -1.4, 1], [15, -1.4, 1], [14.6, 0.4, 0.8], [-6.6, 0.4, 0.8]]));
	x.restore();
}
const piernas = (tela: string, zap: string, ancho = 11, sep = 12) => (x: X, q: Pose) => {
	const [cx, cy] = q.cadera ?? [0, 0];
	for (const l of [1, -1] as (1 | -1)[]) {
		const a = tubo([l * 10 + cx, -64 + cy], [l * (sep - 0.5) + cx * 0.5, -36], [l * sep, -7], [ancho, ancho * 0.8, ancho * 0.66], 0.45);
		pieza(x, a, l === 1 ? mezcla(tela, '#101426', 0.25) : tela, (c) => sombreado(c, a, -3.4, 0, 'rgba(12,12,44,.5)'));
		zapato(x, l * sep, l, zap);
	}
};

// ================================================================== el vigilante
export type Uniforme = {tela: string; gorra: string; piel: string; pelo: string; bigote?: boolean; corbata: string; letrero: string};
const LONDRES: Uniforme = {tela: '#35497c', gorra: '#2d3d6b', piel: '#f0b58c', pelo: '#a9a6b4', corbata: '#1c2036', letrero: 'SEGURIDAD'};
const RIO: Uniforme = {tela: '#8d8a5e', gorra: '#77744c', piel: '#c98d62', pelo: '#3a2c2c', bigote: true, corbata: '#3f4a34', letrero: 'SEGURANÇA'};
const LATON = '#e6b04a';
const SOM_AZUL = 'rgba(16,16,58,.5)';

function gorra(x: X, u: Uniforme, q: Pose) {
	const [dy, ro] = q.gorra ?? [0, 0];
	x.save();
	x.translate(0, -33.6 - dy);
	x.rotate(ro);
	x.translate(0, 31);
	// plato de la gorra, grande y caído de un lado
	const pl = ruta([[-15, -35.6, 0.6], [-22.6, -41], [-23.4, -46.4], [-15, -50.4], [0, -52.4], [15, -50], [22.4, -45], [21, -39.6], [15, -35.6, 0.6]]);
	pieza(x, pl, lineal(x, 0, -53, 0, -35, [0, mezcla(u.gorra, '#9fb2e2', 0.3)], [0.6, u.gorra], [1, mezcla(u.gorra, '#0c1024', 0.35)]), (c) => {
		sombreado(c, pl, -5.4, -1.4, SOM_AZUL);
		c.fillStyle = 'rgba(200,214,250,.2)';
		c.fill(trazo([[-20, -45.4], [-10, -49], [2, -50.6], [14, -48.6]], 1.2));
	});
	// banda
	const ba = ruta([[-15.4, -36.6, 0.8], [0, -39.6], [15.4, -36.6, 0.8], [15.8, -30, 0.8], [0, -33], [-15.8, -30, 0.8]]);
	pieza(x, ba, mezcla(u.gorra, '#0a0e20', 0.45), (c) => {
		c.fillStyle = LATON;
		c.fill(ruta([[-16, -31.6, 1], [0, -34.6], [16, -31.6, 1], [16, -30.2, 1], [0, -33.2], [-16, -30.2, 1]]));
		sombreado(c, ba, -4, 0, SOM_AZUL);
	});
	// visera brillante
	const vi = ruta([[-15.6, -31.4, 0.8], [-8, -33], [0, -33.6], [8, -33], [15.6, -31.4, 0.8], [16.6, -27.4], [10, -25.2], [0, -24.2], [-10, -25.2], [-16.6, -27.4]]);
	apoya(x, vi, 0.5, 9, 0, 5);
	pieza(x, vi, '#171a2a', (c) => {
		c.fillStyle = 'rgba(190,206,245,.75)';
		c.fill(trazo([[-13.4, -29.6], [-6, -31.2], [2, -31.4], [8, -30.8]], 1.5, 0.2, 0.1));
		c.fillStyle = 'rgba(190,206,245,.2)';
		c.fill(ruta([[-15, -27.4], [0, -26.2], [15, -27.4], [14, -26], [0, -24.6], [-14, -26]]));
	});
	// placa: un escudo liso con estrella
	const es = ruta([[-4.4, -44.4, 0.7], [0, -46, 0.7], [4.4, -44.4, 0.7], [4.2, -38.6], [0, -35.4, 0.9], [-4.2, -38.6]]);
	apoya(x, es, 0.4, 5, 0, 2);
	pieza(x, es, lineal(x, -5, 0, 5, 0, [0, '#fff0b8'], [0.45, LATON], [1, '#9a6420']), (c) => {
		c.fillStyle = 'rgba(110,64,16,.75)';
		c.fill(poli(Array.from({length: 10}, (_, i) => {
			const a = -Math.PI / 2 + (i * Math.PI) / 5;
			const r = i % 2 ? 1.05 : 2.5;
			return [Math.cos(a) * r, -40.6 + Math.sin(a) * r] as [number, number];
		})));
	});
	x.restore();
}
function cabezaVigilante(u: Uniforme) {
	return (x: X, q: Pose) => {
		const g = (q.mira?.[0] ?? 0) * 1.2;
		for (const l of [-1, 1] as (1 | -1)[]) oreja(x, l * 16 + g * 0.2, -18, 3.2, 4.8, l, mezcla(u.piel, '#c97a62', 0.2));
		// pelo de atrás
		x.fillStyle = mezcla(u.pelo, '#2a2436', 0.3);
		x.fill(ruta([[-15.4, -33], [-17, -24], [-15, -12], [15, -12], [17, -24], [15.4, -33]]));
		const ca = ruta([[-13.6, -32], [-14.8, -22], [-17.4, -11.4], [-14.6, -2.6], [-7, 2.4], [0, 3.4], [7, 2.4], [14.6, -2.6], [17.4, -11.4], [14.8, -22], [13.6, -32], [0, -36]]);
		pieza(x, ca, lineal(x, -17, 0, 17, 0, [0, mezcla(u.piel, '#fff0d8', 0.28)], [0.5, u.piel], [1, mezcla(u.piel, '#8a4a44', 0.25)]), (c) => {
			sombreado(c, ca, -5.6, -1, 'rgba(150,62,74,.36)');
			c.fillStyle = 'rgba(228,104,92,.3)';
			c.fill(elipse(-11 + g, -10.6, 4.6, 3.4));
			c.fill(elipse(11.4 + g, -10.6, 4.4, 3.4));
			// papada y sombra de la visera
			c.fillStyle = 'rgba(150,62,74,.4)';
			c.fill(trazo([[-9.4, -0.8], [0, 1.1], [9.4, -0.8]], 1));
			c.fillStyle = 'rgba(90,40,80,.4)';
			c.fill(ruta([[-18, -40, 1], [18, -40, 1], [16, -27, 1], [0, -25], [-16, -27, 1]]));
		});
		// patillas esponjadas
		for (const l of [-1, 1]) {
			const p = ruta([[l * 12.6, -31, 0.8], [l * 17, -30, 0.6], [l * 18.6, -22], [l * 19.4, -13.4], [l * 16.4, -6.4, 0.8], [l * 14.4, -9.6, 0.6], [l * 12.4, -8.6, 0.9], [l * 12.6, -14], [l * 13.6, -21]]);
			pieza(x, p, u.pelo, (c) => {
				sombreado(c, p, -2.2, -0.8, 'rgba(50,40,90,.42)');
				c.fillStyle = 'rgba(255,255,255,.28)';
				for (const k of [0, 1, 2]) c.fill(trazo([[l * (13.6 + k * 1.6), -26 + k], [l * (14.6 + k * 1.5), -18 + k], [l * (13.8 + k * 1.4), -10.4 + k * 0.4]], 0.5));
			});
		}
		ojo(x, {x: -6 + g, y: -18.6, rx: 4, ry: 4.7, piel: u.piel, iris: '#5b7ea0', caido: 0.3, giro: -0.04}, q);
		ojo(x, {x: 6 + g, y: -18.6, rx: 4, ry: 4.7, piel: u.piel, iris: '#5b7ea0', caido: 0.3, giro: 0.04}, q);
		ceja(x, -6.8 + g, -24.6, 9, 2.7, -1, q, mezcla(u.pelo, '#4a4458', 0.35), true);
		ceja(x, 6.8 + g, -24.6, 9, 2.7, 1, q, mezcla(u.pelo, '#4a4458', 0.35), true);
		boca(x, g, -4.6, u.bigote ? 11 : 13.6, q);
		if (u.bigote) {
			const b = ruta([[g, -8.4], [-4 + g, -9.2], [-8.4 + g, -7], [-9.4 + g, -4, 0.8], [-5 + g, -4.8], [g, -5.4], [5 + g, -4.8], [9.4 + g, -4, 0.8], [8.4 + g, -7], [4 + g, -9.2]]);
			pieza(x, b, u.pelo, (c) => sombreado(c, b, -1, -1.2, 'rgba(10,6,20,.4)'));
		}
		nariz(x, g * 1.5, -11.6, 5, 4.6, u.piel, 0.46, 8);
		gorra(x, u, q);
	};
}
function torsoVigilante(u: Uniforme) {
	return (x: X, q: Pose) => {
		const enc = q.encoge ?? 0;
		pieza(x, ruta([[-9, -128], [-10, -112], [10, -112], [9, -128]]), mezcla(u.piel, '#a85a4c', 0.45));
		const to = ruta([[-9, -118.6], [-19, -115.6 - enc * 0.8], [-25.6, -109 - enc], [-27.4, -100], [-29.4, -88], [-31.6, -76], [-29.6, -64], [-25, -57, 1], [25, -57, 1], [29.6, -64], [31.6, -76], [29.4, -88], [27.4, -100], [25.6, -109 - enc], [19, -115.6 - enc * 0.8], [9, -118.6], [0, -112]]);
		apoya(x, to, 0.5, 22, 0, 10);
		pieza(x, to, lineal(x, -31, 0, 31, 0, [0, mezcla(u.tela, '#b9caf5', 0.2)], [0.45, u.tela], [1, mezcla(u.tela, '#101430', 0.3)]), (c) => {
			sombreado(c, to, -9, -1.4, SOM_AZUL);
			// panza: luz redonda
			c.fillStyle = radial(c, -7, -80, 27, [0, 'rgba(210,224,255,.2)'], [1, 'rgba(210,224,255,0)']);
			c.fillRect(-40, -110, 80, 60);
			// orilla del cierre
			c.fillStyle = 'rgba(12,14,44,.55)';
			c.fill(trazo([[4.6, -108], [6.6, -92], [6.4, -76], [4, -58]], 0.8, 1, 1));
			c.fill(trazo([[-24, -70], [-16, -66], [-6, -65]], 1.2));
			c.fill(trazo([[24, -72], [17, -67], [9, -66]], 1.2));
		});
		// camisa y corbata
		const ca = ruta([[-9.4, -119, 1], [9.4, -119, 1], [6.6, -110, 1], [0, -101, 1], [-6.6, -110, 1]]);
		pieza(x, ca, '#eef0f4', (c) => {
			c.fillStyle = 'rgba(50,50,100,.3)';
			c.fillRect(0.6, -122, 12, 24);
			c.fillStyle = u.corbata;
			c.fill(ruta([[-2.6, -116.6, 1], [2.6, -116.6, 1], [2, -112.4, 1], [3.6, -102, 1], [0, -98, 1], [-3.6, -102, 1], [-2, -112.4, 1]]));
		});
		// solapas
		for (const l of [-1, 1]) {
			const s = ruta([[l * 9.4, -119.4, 1], [l * 15.4, -115.4, 1], [l * 13, -108.4, 1], [l * 15, -106.4, 1], [l * 1.2, -99.4, 1], [l * 6.4, -110, 1]]);
			apoya(x, s, 0.4, 7, 0, 3);
			pieza(x, s, mezcla(u.tela, '#c6d4fa', l < 0 ? 0.24 : 0.1), (c) => sombreado(c, s, -1.6, -0.8, SOM_AZUL));
		}
		// botones de latón
		for (const [i, y] of [-95, -84, -73, -62].entries()) {
			const px = 1.4 + [0.4, 1, 0.9, 0][i];
			x.fillStyle = 'rgba(6,8,30,.5)';
			x.fill(elipse(px + 0.3, y + 0.7, 2, 2));
			x.fillStyle = lineal(x, px - 2, 0, px + 2, 0, [0, '#fff0b8'], [0.5, LATON], [1, '#9a6420']);
			x.fill(elipse(px, y, 1.85, 1.85));
			x.fillStyle = 'rgba(255,252,230,.9)';
			x.fill(elipse(px - 0.6, y - 0.6, 0.55, 0.5));
		}
		// bolsas
		for (const l of [-1, 1]) {
			const b = ruta([[l * 9.4, -96, 0.8], [l * 22, -97.4, 0.8], [l * 22.6, -92.6, 0.8], [l * 16, -90.6, 0.9], [l * 9.6, -91.8, 0.8]]);
			if (l < 0) {
				apoya(x, b, 0.4, 6, 0, 3);
				pieza(x, b, mezcla(u.tela, '#c6d4fa', 0.16), (c) => sombreado(c, b, -0.6, -1.2, SOM_AZUL));
				x.fillStyle = LATON;
				x.fill(elipse(-15.8, -93, 0.9, 0.9));
			}
		}
		// letrero del pecho
		x.save();
		x.translate(16.6, -94.4);
		x.rotate(0.06);
		const le = ruta([[-9.4, -3.6, 0.85], [9.4, -3.6, 0.85], [9.4, 3.6, 0.85], [-9.4, 3.6, 0.85]]);
		apoya(x, le, 0.4, 6, 0, 3);
		pieza(x, le, '#f4e3b4', (c) => sombreado(c, le, -0.7, -0.7, 'rgba(120,70,30,.4)'));
		x.fillStyle = '#4a2a18';
		x.font = "400 6px 'League Gothic'";
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		x.fillText(u.letrero, 0, 0.4, 17.4);
		x.restore();
		// cinturón, hebilla y el llavero gigante
		const ci = franja(-31, 31, -64.6, 6.4, 1.6);
		x.save();
		x.clip(to);
		apoya(x, ci, 0.4, 6, 0, 3);
		x.fillStyle = '#1d1a26';
		x.fill(ci);
		x.fillStyle = 'rgba(210,214,240,.3)';
		x.fill(franja(-31, 31, -64, 0.8, 1.6));
		x.restore();
		x.lineWidth = 1.5;
		x.strokeStyle = LATON;
		x.strokeRect(-3.6, -63, 8, 5.8);
		llavero(x, -21, -57, q.viento ?? 0);
		// cadenita del silbato
		x.strokeStyle = '#dfe6f2';
		x.lineWidth = 0.6;
		x.beginPath();
		x.moveTo(-15.6, -93);
		x.quadraticCurveTo(-7, -80, 1.6, -84);
		x.stroke();
	};
}
/** argolla con un montón de llaves */
function llavero(x: X, px: number, py: number, v: number) {
	x.save();
	x.translate(px, py);
	x.rotate(v * 0.12);
	x.lineWidth = 1.1;
	x.strokeStyle = '#c9d2e0';
	x.beginPath();
	x.arc(0, 4.6, 4.4, 0, Math.PI * 2);
	x.stroke();
	for (const [i, a] of [-0.72, -0.34, 0, 0.36, 0.74].entries()) {
		x.save();
		x.translate(Math.sin(a) * 4.4, 4.6 + Math.cos(a) * 4.4);
		x.rotate(-a * 0.8 + v * 0.1 * (i - 2));
		const c = [LATON, '#c9d2e0', '#d9903a', '#c9d2e0', LATON][i];
		x.strokeStyle = c;
		x.lineWidth = 1.05;
		x.beginPath();
		x.arc(0, 2.1, 1.8, 0, Math.PI * 2);
		x.stroke();
		x.fillStyle = c;
		x.fillRect(-0.55, 3.8, 1.1, 7.4);
		x.fillRect(0.3, 8.4, 1.7, 0.9);
		x.fillRect(0.3, 10, 2.1, 0.9);
		x.restore();
	}
	x.restore();
}
const charreteras = (u: Uniforme) => (x: X, q: Pose) => {
	const enc = q.encoge ?? 0;
	for (const l of [-1, 1]) {
		const s = ruta([[l * 11.4, -118.6 - enc * 0.5, 0.7], [l * 23.6, -114.8 - enc, 0.7], [l * 28.4, -109.4 - enc, 0.6], [l * 25.6, -106.4 - enc, 0.7], [l * 10.6, -114.6 - enc * 0.5, 0.7]]);
		apoya(x, s, 0.35, 5, 0, 2);
		pieza(x, s, mezcla(u.tela, '#0a0e20', 0.4), (c) => {
			c.fillStyle = LATON;
			c.fill(trazo([[l * 11, -118 - enc * 0.5], [l * 23.4, -114.4 - enc], [l * 28.6, -109 - enc]], 1.3, 1, 1));
		});
		x.fillStyle = LATON;
		x.fill(elipse(l * 14, -115.4 - enc * 0.6, 1.1, 1.1));
	}
};
const trajeVigilante = (u: Uniforme): Traje => ({
	hombro: [22.6, -109],
	largos: [26, 25],
	gruesos: [8.8, 7.6, 6],
	manga: u.tela,
	sombra: SOM_AZUL,
	puno: mezcla(u.tela, '#0a0e20', 0.35),
	mano: '#f4f1ea',
	tinta: 'rgba(80,80,120,.6)',
	sombraMano: 'rgba(80,80,140,.42)',
	kMano: 1.22,
	cuello: [0, -116.6],
	kCabeza: 0.92,
	abajo: piernas(mezcla(u.tela, '#101430', 0.3), '#23202c', 12.4, 13),
	torso: torsoVigilante(u),
	encima: charreteras(u),
	cabeza: cabezaVigilante(u),
});
const T_LONDRES = trajeVigilante(LONDRES);
const T_RIO = trajeVigilante(RIO);
export const vigilante = (x: X, q: Pose = {}, enRio = false) => persona(x, q, enRio ? T_RIO : T_LONDRES);
/** la almohada que no quiere que vean */
export function almohada(x: X) {
	const a = ruta([[-17, -9.6, 0.6], [-6, -8.2], [6, -8.4], [17, -9.8, 0.6], [15.4, 0], [17, 9.8, 0.6], [6, 8.4], [-6, 8.2], [-17, 9.6, 0.6], [-15.4, 0]]);
	apoya(x, a, 0.4, 10, 0, 5);
	pieza(x, a, '#f2ecdf', (c) => {
		c.fillStyle = 'rgba(120,150,210,.5)';
		for (const k of [-12, -6, 0, 6, 12]) c.fillRect(k - 0.7, -12, 1.4, 24);
		sombreado(c, a, -3, -3, 'rgba(70,64,120,.38)');
		c.fillStyle = 'rgba(70,64,120,.35)';
		c.fill(trazo([[-14, -7], [-8, -3], [-3, -3]], 1));
		c.fill(trazo([[13, 7], [8, 3], [3, 3.4]], 1));
	});
	x.fillStyle = '#4b63a8';
	x.font = "400 9px 'League Gothic'";
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.fillText('Zzz', 0, 0.6);
}

// ================================================================== el dueño del perrito
const D = {abrigo: '#5d7f52', gorra: '#9a7a52', piel: '#f3bd95', pelo: '#a4572c', bufanda: '#c94a3c', pantalon: '#5a4a44'};
const SOM_VERDE = 'rgba(16,30,52,.46)';
function cabezaDueno(x: X, q: Pose) {
	const g = (q.mira?.[0] ?? 0) * 1.4;
	for (const l of [-1, 1] as (1 | -1)[]) oreja(x, l * 14.6 + g * 0.2, -18.4, 3.9, 5.2, l, mezcla(D.piel, '#d2806a', 0.2));
	x.fillStyle = mezcla(D.pelo, '#3a1a20', 0.35);
	x.fill(ruta([[-13.6, -34], [-15, -25], [-13, -14], [13, -14], [15, -25], [13.6, -34]]));
	const ca = ruta([[-12.4, -32], [-13, -21], [-12.4, -11], [-9, -3.2], [-3.4, 0.8], [3.4, 0.8], [9, -3.2], [12.4, -11], [13, -21], [12.4, -32], [0, -36]]);
	pieza(x, ca, lineal(x, -13, 0, 13, 0, [0, mezcla(D.piel, '#fff0d8', 0.3)], [0.5, D.piel], [1, mezcla(D.piel, '#8a4a44', 0.22)]), (c) => {
		sombreado(c, ca, -4.6, -0.8, 'rgba(150,62,74,.36)');
		c.fillStyle = 'rgba(228,104,92,.3)';
		c.fill(elipse(-8.6 + g, -10.6, 3.6, 2.6));
		c.fill(elipse(8.8 + g, -10.6, 3.4, 2.6));
		c.fillStyle = 'rgba(160,84,50,.6)';
		for (const [a, b] of [[-9.6, -12.4], [-7.6, -11.2], [-8.8, -9.6], [-6.4, -12.8], [9.4, -12.4], [7.4, -11.4], [8.6, -9.6], [6.4, -12.8]]) c.fill(elipse(a + g, b, 0.36, 0.36));
		c.fillStyle = 'rgba(80,40,60,.34)';
		c.fill(ruta([[-15, -40, 1], [15, -40, 1], [13, -29.4, 1], [0, -27.8], [-13, -29.4, 1]]));
	});
	// mechones que se salen de la gorra
	for (const l of [-1, 1]) {
		const p = ruta([[l * 10, -32, 0.8], [l * 14.6, -31, 0.6], [l * 15.6, -24], [l * 13.4, -17.4, 1], [l * 12.6, -21, 0.8], [l * 11.4, -20, 1], [l * 11.6, -26]]);
		pieza(x, p, D.pelo, (c) => sombreado(c, p, -1.4, -0.6, 'rgba(60,16,40,.42)'));
	}
	ojo(x, {x: -5.2 + g, y: -19.4, rx: 3.9, ry: 4.9, piel: D.piel, iris: '#4f8f62'}, q);
	ojo(x, {x: 5.2 + g, y: -19.4, rx: 3.9, ry: 4.9, piel: D.piel, iris: '#4f8f62'}, q);
	ceja(x, -5.8 + g, -26, 7.6, 1.9, -1, q, mezcla(D.pelo, '#4a2018', 0.25));
	ceja(x, 5.8 + g, -26, 7.6, 1.9, 1, q, mezcla(D.pelo, '#4a2018', 0.25));
	boca(x, g, -5.2, 12.4, q);
	nariz(x, g * 1.5, -11.8, 3.7, 3.7, D.piel, 0.34, 8);
	// gorra plana de tela, con visera corta
	const [dy, ro] = q.gorra ?? [0, 0];
	x.save();
	x.translate(0, -32.6 - dy);
	x.rotate(ro);
	x.translate(0, 30);
	const co = ruta([[-14.4, -29.4, 0.6], [-17.6, -35], [-16, -41], [-8, -45], [3, -45.6], [13, -42.4], [17.4, -36], [14.6, -29.4, 0.6], [0, -33]]);
	pieza(x, co, lineal(x, 0, -46, 0, -29, [0, mezcla(D.gorra, '#ffe9c0', 0.28)], [1, D.gorra]), (c) => {
		c.fillStyle = 'rgba(70,40,30,.26)';
		for (let i = -7; i < 8; i++) for (let j = 0; j < 7; j++) c.fillRect(i * 2.6 + (j % 2) * 1.3, -46 + j * 2.6, 1.1, 1.1);
		sombreado(c, co, -4.4, -1, 'rgba(60,24,50,.42)');
		c.fillStyle = 'rgba(70,40,30,.5)';
		c.fill(trazo([[0.6, -45.4], [1.4, -39], [0.8, -33]], 0.6));
	});
	x.fillStyle = mezcla(D.gorra, '#5a3a2a', 0.4);
	x.fill(elipse(0.6, -45.6, 1.6, 0.95));
	const vi = ruta([[-13.6, -31.2, 0.8], [0, -34], [13.6, -31.2, 0.8], [14.6, -28.2], [7, -26.8], [0, -26.4], [-7, -26.8], [-14.6, -28.2]]);
	apoya(x, vi, 0.45, 7, 0, 4);
	pieza(x, vi, mezcla(D.gorra, '#6a4a34', 0.3), (c) => {
		sombreado(c, vi, -1.4, -1.6, 'rgba(60,24,50,.45)');
		c.fillStyle = 'rgba(255,236,200,.35)';
		c.fill(trazo([[-12, -30.4], [0, -32.8], [12, -30.4]], 0.6));
	});
	x.restore();
}
function torsoDueno(x: X, q: Pose) {
	const enc = q.encoge ?? 0;
	pieza(x, ruta([[-6.6, -130], [-7.4, -116], [7.4, -116], [6.6, -130]]), mezcla(D.piel, '#a85a4c', 0.45));
	const to = ruta([[-8, -122], [-15, -119.6 - enc * 0.8], [-20.4, -114 - enc], [-21.6, -106], [-20.6, -92], [-20.4, -78], [-23.4, -58], [-25, -44, 1], [0, -41.4], [25, -44, 1], [23.4, -58], [20.4, -78], [20.6, -92], [21.6, -106], [20.4, -114 - enc], [15, -119.6 - enc * 0.8], [8, -122], [0, -117]]);
	apoya(x, to, 0.5, 22, 0, 10);
	pieza(x, to, lineal(x, -24, 0, 24, 0, [0, mezcla(D.abrigo, '#dff0c0', 0.24)], [0.45, D.abrigo], [1, mezcla(D.abrigo, '#14283a', 0.32)]), (c) => {
		sombreado(c, to, -7.6, -1, SOM_VERDE);
		c.fillStyle = 'rgba(14,30,40,.5)';
		c.fill(trazo([[5.4, -112], [6, -90], [6.4, -66], [7, -42]], 0.9, 1, 1));
		c.fill(trazo([[-20, -84], [-13, -80], [-6, -80]], 1.1));
		c.fill(trazo([[20, -86], [14, -81], [9, -80.6]], 1.1));
		c.fillStyle = 'rgba(240,255,220,.13)';
		c.fill(trazo([[-15, -110], [-16, -86], [-18, -52]], 3));
	});
	// solapas anchas
	for (const l of [-1, 1]) {
		const s = ruta([[l * 6, -121, 1], [l * 14.4, -117, 1], [l * 15.6, -107, 1], [l * 1.6, -99, 1], [l * 3, -112, 1]]);
		apoya(x, s, 0.35, 7, 0, 3);
		pieza(x, s, mezcla(D.abrigo, '#dff0c0', l < 0 ? 0.24 : 0.1), (c) => sombreado(c, s, -1.6, -1, SOM_VERDE));
	}
	// botones de madera y bolsas
	for (const y of [-90, -76, -62]) {
		x.fillStyle = 'rgba(8,16,26,.5)';
		x.fill(elipse(1.8, y + 0.8, 2.3, 2.3));
		x.fillStyle = '#d29a58';
		x.fill(elipse(1.5, y, 2.15, 2.15));
		x.fillStyle = 'rgba(90,44,20,.7)';
		for (const k of [-0.6, 0.6]) x.fill(elipse(1.5 + k, y, 0.32, 0.32));
	}
	for (const l of [-1, 1]) {
		const b = ruta([[l * 9.6, -66, 0.8], [l * 20, -67.4, 0.8], [l * 20.6, -62.4, 0.8], [l * 9.8, -61, 0.8]]);
		apoya(x, b, 0.35, 6, 0, 3);
		pieza(x, b, mezcla(D.abrigo, '#dff0c0', 0.12), (c) => sombreado(c, b, -0.8, -1.2, SOM_VERDE));
	}
	// bufanda: vuelta al cuello y punta que cuelga
	const v = q.viento ?? 0;
	const pu = ruta([[-9.4, -116, 0.6], [-3, -115, 0.6], [-2.4 + v, -100], [-4 + v * 2.4, -86, 0.8], [-12.4 + v * 2.4, -87, 0.8], [-11 + v, -101]]);
	apoya(x, pu, 0.45, 8, 0, 4);
	pieza(x, pu, D.bufanda, (c) => {
		c.fillStyle = '#f0e2c4';
		for (const y of [-110, -100.6, -91.4]) c.fill(franja(-16 + v * 2, 2 + v * 2, y, 3.4, 0.4));
		sombreado(c, pu, -2, -0.8, 'rgba(70,8,40,.42)');
	});
	const bu = ruta([[-11.6, -123, 0.6], [0, -119.4], [11.6, -123, 0.6], [13, -117.6], [6, -112.4], [-4, -112], [-13, -117.6]]);
	apoya(x, bu, 0.45, 8, 0, 4);
	pieza(x, bu, D.bufanda, (c) => {
		c.fillStyle = '#f0e2c4';
		for (const k of [-9.4, -2.6, 4.4, 11]) c.fill(ruta([[k - 1.5, -126, 1], [k + 1.5, -126, 1], [k + 2.4, -110, 1], [k - 0.8, -110, 1]]));
		sombreado(c, bu, -2.4, -1.6, 'rgba(70,8,40,.42)');
	});
}
const T_DUENO: Traje = {
	hombro: [18, -113],
	largos: [27, 25],
	gruesos: [7.8, 6.8, 5.6],
	manga: D.abrigo,
	sombra: SOM_VERDE,
	puno: mezcla(D.abrigo, '#dff0c0', 0.14),
	mano: D.piel,
	tinta: 'rgba(130,60,50,.55)',
	sombraMano: 'rgba(150,62,74,.36)',
	kMano: 1.14,
	cuello: [0, -121],
	kCabeza: 0.9,
	abajo: piernas(D.pantalon, '#7a4a34', 10, 10.6),
	torso: torsoDueno,
	cabeza: cabezaDueno,
};
export const dueno = (x: X, q: Pose = {}) => persona(x, q, T_DUENO);

// ================================================================== el de la carta
const K = {traje: '#6a5f78', sombrero: '#5a4658', piel: '#e9b28c', pelo: '#2c2430', corbata: '#c08a2e'};
const SOM_GRIS = 'rgba(20,14,48,.5)';
function cabezaCarta(x: X, q: Pose) {
	const g = (q.mira?.[0] ?? 0) * 1.5;
	for (const l of [-1, 1] as (1 | -1)[]) oreja(x, l * 12.8 + g * 0.2, -18, 3.2, 5, l, mezcla(K.piel, '#c97a62', 0.2));
	x.fillStyle = K.pelo;
	x.fill(ruta([[-12.4, -33], [-13.8, -24], [-12, -13], [12, -13], [13.8, -24], [12.4, -33]]));
	const ca = ruta([[-11.4, -32], [-12.2, -21], [-11, -11], [-6.8, -3], [-2.4, 1.6], [2.4, 1.6], [6.8, -3], [11, -11], [12.2, -21], [11.4, -32], [0, -36]]);
	pieza(x, ca, lineal(x, -12, 0, 12, 0, [0, mezcla(K.piel, '#fff0d8', 0.26)], [0.5, K.piel], [1, mezcla(K.piel, '#8a4a44', 0.25)]), (c) => {
		c.fillStyle = 'rgba(80,60,84,.2)';
		c.fill(ruta([[-13, -12], [-6, -9.6], [0, -9], [6, -9.6], [13, -12], [12, 4], [-12, 4]]));
		sombreado(c, ca, -4.4, -0.8, 'rgba(130,52,74,.38)');
		c.fillStyle = 'rgba(60,26,60,.42)';
		c.fill(ruta([[-15, -40, 1], [15, -40, 1], [13, -25, 1], [0, -23], [-13, -25, 1]]));
	});
	for (const l of [-1, 1]) {
		x.fillStyle = K.pelo;
		x.fill(ruta([[l * 10, -31, 1], [l * 13.4, -31, 1], [l * 13, -20], [l * 11.6, -14, 1], [l * 11, -22]]));
	}
	ojo(x, {x: -4.9 + g, y: -18.8, rx: 3.7, ry: 4.3, piel: K.piel, iris: '#8a6a3a', caido: 0.24}, q);
	ojo(x, {x: 4.9 + g, y: -18.8, rx: 3.7, ry: 4.3, piel: K.piel, iris: '#8a6a3a', caido: 0.24}, q);
	ceja(x, -5.4 + g, -25, 7.6, 1.7, -1, q, K.pelo);
	ceja(x, 5.4 + g, -25, 7.6, 1.7, 1, q, K.pelo);
	boca(x, g, -3.4, 10, q, '#6b2a34', 7);
	// bigotito fino
	x.fillStyle = K.pelo;
	x.fill(trazo([[g - 0.7, -7], [-3.6 + g, -6.8], [-7 + g, -5.2]], 1.25, 0.7, 0.1));
	x.fill(trazo([[g + 0.7, -7], [3.6 + g, -6.8], [7 + g, -5.2]], 1.25, 0.7, 0.1));
	nariz(x, g * 1.6, -11, 3.3, 3.6, K.piel, 0.2, 9);
	// sombrero
	const [dy, ro] = q.gorra ?? [0, 0];
	x.save();
	x.translate(0, -30 - dy);
	x.rotate(ro);
	x.translate(0, 30);
	const co = ruta([[-12.6, -30, 1], [-13.4, -40], [-10, -47.6], [-3, -46.4], [0, -44.6], [3.6, -46.6], [10.6, -47.4], [13.6, -39.6], [12.6, -30, 1]]);
	pieza(x, co, K.sombrero, (c) => {
		sombreado(c, co, -4.6, -1, SOM_GRIS);
		c.fillStyle = '#e8d9b8';
		c.fill(franja(-15, 15, -36.8, 5.6, 0.9));
	});
	const al = ruta([[-20.6, -28.6, 0.4], [-13, -31.6], [0, -32], [13, -31.6], [20.6, -28.6, 0.4], [19, -26, 0.5], [10, -26.4], [0, -25.6], [-10, -26.4], [-19, -26, 0.5]]);
	apoya(x, al, 0.5, 10, 0, 6);
	pieza(x, al, mezcla(K.sombrero, '#b9a4c0', 0.14), (c) => {
		sombreado(c, al, -0.6, -2, SOM_GRIS);
		c.fillStyle = 'rgba(240,226,250,.26)';
		c.fill(trazo([[-19, -28.4], [-12, -31], [0, -31.4], [12, -31], [19.6, -28.4]], 0.6));
	});
	x.restore();
}
function torsoCarta(x: X, q: Pose) {
	const enc = q.encoge ?? 0;
	pieza(x, ruta([[-6, -130], [-6.8, -116], [6.8, -116], [6, -130]]), mezcla(K.piel, '#a85a4c', 0.45));
	const to = ruta([[-8, -121], [-15.4, -119 - enc * 0.8], [-21.4, -113.4 - enc], [-22, -105], [-18.6, -90], [-17.6, -78], [-20.4, -58, 1], [0, -55.4], [20.4, -58, 1], [17.6, -78], [18.6, -90], [22, -105], [21.4, -113.4 - enc], [15.4, -119 - enc * 0.8], [8, -121], [0, -116]]);
	apoya(x, to, 0.5, 22, 0, 10);
	pieza(x, to, lineal(x, -22, 0, 22, 0, [0, mezcla(K.traje, '#e8dcf4', 0.2)], [0.45, K.traje], [1, mezcla(K.traje, '#1a1434', 0.32)]), (c) => {
		c.fillStyle = 'rgba(240,230,255,.11)';
		for (let k = -21; k < 24; k += 4.2) c.fillRect(k, -124, 0.5, 72);
		sombreado(c, to, -7, -1, SOM_GRIS);
	});
	const ca = ruta([[-7.4, -122, 1], [7.4, -122, 1], [5.4, -110, 1], [0, -93, 1], [-5.4, -110, 1]]);
	pieza(x, ca, '#f0ecf2', (c) => {
		c.fillStyle = 'rgba(50,40,100,.3)';
		c.fillRect(0.6, -124, 10, 34);
		c.fillStyle = K.corbata;
		c.fill(ruta([[-2.4, -118.4, 1], [2.4, -118.4, 1], [1.8, -114, 1], [3.6, -98, 1], [0, -92, 1], [-3.6, -98, 1], [-1.8, -114, 1]]));
		c.fillStyle = 'rgba(90,30,40,.4)';
		for (const y of [-112, -106, -100]) c.fill(ruta([[-4, y, 1], [4, y - 3, 1], [4, y - 1.4, 1], [-4, y + 1.6, 1]]));
	});
	for (const l of [-1, 1]) {
		const s = ruta([[l * 7.4, -121.4, 1], [l * 14, -117.4, 1], [l * 13.4, -109.6, 1], [l * 15.4, -107.6, 1], [l * 0.8, -90, 1], [l * 4.6, -109, 1]]);
		apoya(x, s, 0.4, 7, 0, 3);
		pieza(x, s, mezcla(K.traje, '#e8dcf4', l < 0 ? 0.24 : 0.1), (c) => sombreado(c, s, -1.4, -0.8, SOM_GRIS));
	}
	for (const y of [-84, -73]) {
		x.fillStyle = '#2a2238';
		x.fill(elipse(1, y, 1.5, 1.5));
	}
	// pañuelito
	pieza(x, ruta([[10, -100, 1], [13, -105.4, 1], [14.6, -102, 1], [16.6, -104.6, 1], [17.4, -99.6, 1]]), '#f3e4c4');
	x.fillStyle = mezcla(K.traje, '#1a1434', 0.3);
	x.fill(ruta([[9.4, -100.4, 1], [18, -100, 1], [18, -98.6, 1], [9.4, -99, 1]]));
}
const T_CARTA: Traje = {
	hombro: [18.4, -112.6],
	largos: [27, 25],
	gruesos: [7.2, 6.2, 5],
	manga: K.traje,
	sombra: SOM_GRIS,
	puno: '#f0ecf2',
	mano: K.piel,
	tinta: 'rgba(130,60,50,.55)',
	sombraMano: 'rgba(130,52,74,.38)',
	kMano: 1.12,
	cuello: [0, -120.4],
	kCabeza: 0.9,
	abajo: piernas(mezcla(K.traje, '#1a1434', 0.2), '#2a2030', 9.4, 10.4),
	torso: torsoCarta,
	cabeza: cabezaCarta,
};
export const elDeLaCarta = (x: X, q: Pose = {}) => persona(x, q, T_CARTA);
void con;
