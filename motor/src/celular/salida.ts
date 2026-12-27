import {golpe, resorte} from '../cine/actua';
import {clamp, lerp, radial, ruta, type X} from '../cine/pincel';
import type {Cartel, Escena, Lucecita} from '../plato/plato';
import {aPantalla, largo, mas, resta, type V3, vista} from '../plato/vista';
import {actor, actua, ejes, vivo} from './actor';
import {acelera, type Cuadro, frena, lleva, pulso, type Tiempos, v3, viaja} from './base';
import {AMBAR, anuncios, aro, chispas, CIAN, limpio, paquetes, polvo, rayas, ROSA, rotulo, vidrio} from './mundo';
import {aviso, BOC, CAM0, cuelga, INICIO, LUZ_NOCHE, manosDe, NOCHE, PISO} from './orilla';
import type {PoseW} from './wilfi';

/* La salida: te ve por la cámara, se sube a la antena, viaja como onda de radio… y cae en otro celular. */

type Ks = [number, PoseW][];
/** pantalla blanca que se apaga: el flash */
export function flash(x: X, t: number, t0: number, dura = 0.16) {
	const k = golpe(t, t0, dura);
	if (k < 0.01) return;
	limpio(x);
	x.fillStyle = `rgba(255,255,255,${Math.min(1, k * 1.05)})`;
	x.fillRect(0, 0, 1080, 1920);
}
/** las hojas del obturador, de metal: cada una queda encima de la anterior, en espiral. a = qué tan abierto, de 0 a 1 */
export function obturador(x: X, a: number, giro: number) {
	if (a >= 1) return;
	limpio(x);
	x.translate(540, 960);
	x.rotate(giro);
	const [r, n, L] = [a * 1130, 7, 3200];
	const en = (f: number, k: number, d = 0): [number, number] => [Math.cos(f) * k + Math.sin(f) * d, Math.sin(f) * k - Math.cos(f) * d];
	for (let i = 0; i < n; i++) {
		const [f, f2] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
		const V = en((f + f2) / 2, r / Math.cos(Math.PI / n));
		const [d1, d2] = [en(f, 0, L), en(f2, 0, L)];
		const h = new Path2D();
		h.moveTo(...V); h.lineTo(V[0] + d1[0], V[1] + d1[1]); h.lineTo(V[0] + d2[0], V[1] + d2[1]); h.closePath();
		// la luz entra por el centro: el filo brilla y la hoja se va a oscuras
		const g = x.createLinearGradient(...en(f, r), ...en(f, r + 760));
		g.addColorStop(0, '#8a92d6'); g.addColorStop(0.016, '#4b4b88'); g.addColorStop(0.16, '#2c2a57'); g.addColorStop(0.5, '#191735'); g.addColorStop(1, '#0c0a1d');
		x.fillStyle = g;
		x.fill(h);
		x.save();
		x.clip(h);
		x.globalAlpha = 0.08; x.strokeStyle = '#d5dbff'; x.lineWidth = 2;
		for (let k = 0; k < 18; k++) { x.beginPath(); x.moveTo(...en(f, r + 24 + k * 40, -2400)); x.lineTo(...en(f, r + 24 + k * 40, 2400)); x.stroke(); }
		x.globalAlpha = 1;
		// la sombra de la hoja de encima
		const o = x.createLinearGradient(...en(f2, r), ...en(f2, r - 190));
		o.addColorStop(0, 'rgba(3,2,12,.85)'); o.addColorStop(0.3, 'rgba(3,2,12,.4)'); o.addColorStop(1, 'rgba(3,2,12,0)');
		x.fillStyle = o;
		x.fill(h);
		x.restore();
		x.strokeStyle = 'rgba(200,214,255,.8)'; x.lineWidth = 4;
		x.beginPath(); x.moveTo(...V); x.lineTo(V[0] + d1[0], V[1] + d1[1]); x.stroke();
	}
	limpio(x);
}

// ------------------------------------------------------------------ el lente de la cámara
export function lente(t: number, T: Tiempos, tA: number, tB: number): Cuadro {
	const ps = T.pals('veo');
	const [t0, tQ] = [ps[0].inicio, ps[2].inicio];
	const pega = t0 - 0.03;
	const u = clamp((t - tA) / (pega - tA));
	const lejos = lleva(t, tQ - 0.15, tQ + 0.5);
	const res = 0.05 * lleva(t, pega + 0.35, tQ);
	const p: V3 = [300 + 0.02, lerp(17, 0.34, acelera(u, 1.25)) + 0.55 * lejos, lerp(-2.6, -1.07, u) - res + 0.02 * lejos];
	let ojo = viaja(t, [
		[tA, [300.25, -1.5, 0.12], [300, 6, -0.4], 70, 0.1],
		[pega, [300.04, -1.06, 0.03], [300, 6, -0.02], 64, -0.03],
		[tQ - 0.1, [300.0, -0.94, 0.02], [300, 6, -0.02], 61, 0.03],
		[tB, [300.02, -1.08, 0.02], [300, 6, 0.02], 58, -0.03],
	]);
	ojo = pulso(ojo, t, 0.8, [[pega, 0.09, 0.1]]);
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {labios: 'grito', ojos: 1.3, pupila: 0.45, ceja: [3, -1], manoI: [-34, -128], manoD: [34, -130], formaI: 'abierta', formaD: 'abierta', frenteI: true, frenteD: true, kManos: 1.3, pieI: [-13, -6, 0.6], pieD: [14, -12, -0.7], pelo: [0, -9]}],
		[pega, {labios: 'habla', animo: 1, ojos: 1.36, pupila: 1.0, ceja: [3.2, 0], manoI: [-41, -96], manoD: [42, -100], formaI: 'palma', formaD: 'palma', frenteI: true, frenteD: true, kManos: 1.35, kCabeza: 1.62, cuello: [0, 13], cabeza: 0.05, mira: [0, 0.05], rubor: 0.9, pieI: [-13, 0, 0], pieD: [13, 0, 0]}],
		[tQ - 0.12, {labios: 'habla', animo: -0.1, ojos: 0.86, pupila: 0.9, ceja: [0.2, 0.6], manoI: [-34, -58], manoD: [35, -88], formaI: 'relajada', formaD: 'palma', frenteD: true, giroD: -0.3, codoD: [47, -62], kManos: 1.16, kCabeza: 1.14, cuello: [0, 1], cabeza: -0.13, mira: [-0.1, 0.05], rubor: 0.6}],
		[ps[ps.length - 1].inicio, {labios: 'habla', animo: 0.35, ojos: 0.92, pupila: 0.9, ceja: [1.7, 0.8], manoI: [-34, -58], manoD: [36, -87], formaI: 'relajada', formaD: 'palma', frenteD: true, giroD: -0.34, codoD: [48, -61], kManos: 1.16, kCabeza: 1.12, cuello: [0, 1], cabeza: 0.13, mira: [0.35, 0.02], rubor: 0.6}],
	];
	const q = {...vivo(actua(t, ks, 2.4, 9), t, {semilla: 33, parpadea: t > tQ}), abre: T.boca('W', t)};
	const c = actor('w1', v, q, p, ejes(v, p, 0.7), {tinta: '#8f7cf0', k: 0.16, izq: '#46d8ff', der: '#ff4fb8', orillas: 0.7, arriba: '#dcefff', kArriba: 0.4}, {hondo: 0.2});
	const e: Escena = {
		ojo, t, grupos: ['lente'], piso: false, niebla: {...NOCHE, densidad: 0.0, tope: 0}, reflejo: [300, -2, 0], cartas: [c], expone: 1.12, brillo: 1.0, tono: [1.12, 1.05, 0.002, 0.5],
		foco: [largo(resta(p, ojo.de)), 0.3], croma: 0.004 + 0.012 * golpe(t, pega, 0.1), zum: 0.03 * (u < 1 ? u : golpe(t, pega, 0.1)),
		lucecitas: [
			...[2, 5, 8.5, 12, 15.5].flatMap((y, i) => aro([300, (((y - t * 5) % 17) + 17) % 17, 0], [0, 1, 0], 2.62 + 0.05 * y, 0.03, i % 2 ? ROSA : CIAN, 1.3, 64)),
			...rayas(t, v, [0, 1, 0], u < 1 ? 60 : 0, 40, 2.4, [0.7, 0.85, 1], 1), ...polvo(t, v, 60, 2, 0.008, 0.7),
		],
	};
	const [px, py] = aPantalla(v, [300, 0.05, 0.0]);
	return {e, abre: u < 1 ? 0.024 : 0.018, sobre: (x) => {
		destello(x, t);
		vidrio(x, t, {fuerza: 1, vaho: [px, py + 260, clamp(0.3 + 0.7 * T.boca('W', t)) * (1 - lejos) * (u >= 1 ? 1 : 0)], golpes: [[pega, px, py]]});
		obturador(x, lleva(t, tA, tA + 0.2), 0.5 - (t - tA) * 1.2);
		rotulo(x, t, pega + 0.35, tB - 0.1, 'LA CÁMARA', 'por aquí entra la luz de tus fotos', 540, 372, {tamD: 44});
	}, encima: (x) => flash(x, t, tB - 0.05, 0.2)};
}
/** reflejos redondos del vidrio */
function destello(x: X, t: number) {
	limpio(x);
	x.globalCompositeOperation = 'screen';
	const [ax, ay] = [250 + 26 * Math.sin(t * 1.3), 520 + 20 * Math.cos(t * 1.1)];
	for (const [k, r, c] of [[0, 120, '90,190,255'], [0.55, 54, '255,110,200'], [0.85, 86, '120,255,220'], [1.35, 150, '150,120,255'], [1.7, 40, '255,200,110']] as const) {
		const [cx, cy] = [lerp(ax, 540, k), lerp(ay, 960, k)];
		x.fillStyle = radial(x, cx, cy, r, [0, `rgba(${c},.05)`], [0.8, `rgba(${c},.13)`], [0.95, `rgba(${c},.2)`], [1, `rgba(${c},0)`]);
		x.fillRect(cx - r, cy - r, r * 2, r * 2);
	}
	limpio(x);
}

// ------------------------------------------------------------------ la azotea y la antena
const TECHO: V3 = [-21.9, 24.4, 47.42];
const PUNTA: V3 = [-24.2, 28.0, 53.96];
const AN: V3 = [-24.2, 28.0, 47.4];
/** el piso mojado: la antena y el cielo morado se ven de cabeza, borrosos, como en un charco */
let charco: HTMLCanvasElement | null = null;
let brillo: HTMLCanvasElement | null = null;
function mojado(t: number, de: V3, fuerza: number): Cartel[] {
	if (!charco) {
		const m = 130; // puntos por metro
		charco = document.createElement('canvas');
		[charco.width, charco.height] = [4 * m, 7 * m];
		const x = charco.getContext('2d')!;
		x.globalCompositeOperation = 'lighter';
		x.lineCap = 'round';
		const mastil = x.createLinearGradient(0, 0, 0, 6.4 * m);
		mastil.addColorStop(0, 'rgba(190,170,255,0)');
		mastil.addColorStop(0.1, 'rgba(190,170,255,.55)');
		mastil.addColorStop(1, 'rgba(120,110,255,0)');
		x.filter = 'blur(9px)';
		x.fillStyle = mastil;
		x.beginPath();
		x.moveTo(1.76 * m, 0);
		x.lineTo(2.24 * m, 0);
		x.lineTo(2.06 * m, 6.4 * m);
		x.lineTo(1.94 * m, 6.4 * m);
		x.fill();
		for (const [z, r, k, col] of [[2.3, 1.15, 0.36, '40,215,255'], [3.5, 0.85, 0.46, '255,70,190'], [4.6, 0.58, 0.54, '255,200,70']] as [number, number, number, string][]) {
			for (const [ancho, alfa, nube] of [[0.62, 0.3, 26], [0.26, 0.8, 5 + z * 2.4]]) {
				x.filter = `blur(${nube}px)`;
				x.strokeStyle = `rgba(${col},${alfa})`;
				x.lineWidth = ancho * m;
				x.beginPath();
				x.ellipse(2 * m, z * m, r * m, r * k * m, 0, 0, Math.PI * 2);
				x.stroke();
			}
		}
		// el agua corta la luz en rayitas acostadas
		x.filter = 'none';
		x.globalCompositeOperation = 'destination-out';
		for (let i = 0; i < 150; i++) {
			const a = (i * 0.6180339) % 1;
			const y = (i / 150) ** 0.9 * charco.height;
			x.fillStyle = `rgba(0,0,0,${0.18 + 0.34 * ((i * 0.7548) % 1)})`;
			x.beginPath();
			x.ellipse(a * charco.width, y, (0.35 + 0.8 * ((i * 0.5698) % 1)) * m, (0.012 + 0.03 * (y / charco.height)) * m, 0, 0, Math.PI * 2);
			x.fill();
		}
		brillo = document.createElement('canvas');
		[brillo.width, brillo.height] = [64, 256];
		const b = brillo.getContext('2d')!;
		const g = b.createLinearGradient(0, 0, 0, 256);
		g.addColorStop(0, 'rgba(150,80,255,0)');
		g.addColorStop(0.03, 'rgba(170,96,255,.85)');
		g.addColorStop(0.14, 'rgba(96,52,214,.5)');
		g.addColorStop(0.5, 'rgba(40,30,140,.24)');
		g.addColorStop(1, 'rgba(20,20,90,0)');
		b.fillStyle = g;
		b.fillRect(0, 0, 64, 256);
	}
	const n: V3 = [AN[0] - de[0], AN[1] - de[1], 0];
	const l = Math.hypot(n[0], n[1]);
	const a: V3 = [n[1] / l, -n[0] / l, 0];
	const vivo = 1 + 0.12 * Math.sin(t * 5.2);
	return [
		{c: brillo!, p: [AN[0] + (n[0] / l) * 1.6, AN[1] + (n[1] / l) * 1.6, AN[2]], a, b: [0, 0, 1], caja: [-16, -7, 32, 7], brilla: 0.5 * fuerza, suma: true, fijo: true, encima: true},
		{c: charco, p: AN, a, b: [0, 0, 1], caja: [-2, -7, 4, 7], brilla: 0.95 * fuerza * vivo, suma: true, fijo: true, encima: true},
	];
}
export function azotea(t: number, T: Tiempos, D: any, tA: number, tB: number): Cuadro {
	const ps = T.pals('salir');
	const [t0, tMa, tOt, tRa, tF] = [ps[0].inicio, T.pal('salir', 'mandame'), T.pal('salir', 'otro'), T.pal('salir', 'rapido'), T.fin('salir')];
	const luz = clamp((t - tF - 0.02) / 0.2);
	const sube = acelera((t - tF - 0.16) / (tB - tF - 0.16), 2);
	const brinca = Math.abs(Math.sin((t - tRa) * 15)) * 0.09 * (t > tRa - 0.05 && t < tF ? 1 : 0);
	const p: V3 = [lerp(TECHO[0], PUNTA[0], frena(sube, 2)), lerp(TECHO[1], PUNTA[1], frena(sube, 2)), TECHO[2] + brinca + sube * 7.5];
	let ojo = viaja(t, [
		[tA, [-20.0, 19.4, 49.3], [-22.5, 25.2, 49.9], 68, -0.06],
		[t0 + 0.3, [-20.4, 20.2, 48.5], [-22.15, 24.9, 49.05], 60, -0.02],
		[tMa - 0.05, [-20.8, 20.95, 48.45], [-21.6, 24.4, 48.5], 56, 0.02],
		[tOt, [-20.86, 21.1, 48.45], [-21.59, 24.4, 48.48], 55, 0.03],
		[tRa, [-20.9, 20.9, 48.42], [-21.8, 24.5, 48.6], 60, -0.02],
		[tF + 0.05, [-20.8, 20.4, 48.25], [-22.0, 24.8, 49.0], 64, -0.05],
		[tB, [-20.2, 19.4, 48.3], [-24.0, 28.0, 53.4], 84, -0.12],
	]);
	ojo = pulso(ojo, t, 1, [[tA, 0.04], [tRa, 0.03], [tF + 0.16, 0.08]]);
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {labios: 'habla', animo: 0.4, ojos: 1.0, ceja: [1.2, 0.4], manoI: [-20, -36], manoD: [17, -74], formaI: 'relajada', formaD: 'relajada', frenteD: true, cabeza: 0.12, mira: [0.3, -0.7], senal: 1}],
		[t0 - 0.06, {labios: 'habla', animo: 1, ojos: 1.26, ceja: [3, 0], manoI: [-26, -46], manoD: [32, -116], formaI: 'puno', formaD: 'senala', giroD: -0.12, cabeza: -0.07, mira: [0, 0], senal: 1, kManos: 1.12}],
		[tMa - 0.08, {labios: 'habla', animo: 0.8, ojos: 1.08, ceja: [1.8, 0.4], manoI: [-27, -48], manoD: [46, -74], formaI: 'puno', formaD: 'senala', giroD: 0.95, codoD: [34, -58], cabeza: 0.1, mira: [0.8, 0.35], senal: 1, kManos: 1.18}],
		[tRa - 0.08, {labios: 'grito', ojos: 1.28, pupila: 0.6, ceja: [2.6, -0.6], manoI: [-38, -102], manoD: [39, -100], formaI: 'abierta', formaD: 'abierta', cabeza: -0.06, mira: [0, 0], senal: 1, sudor: 0.7, kManos: 1.15}],
		[tF + 0.03, {labios: 'habla', animo: 1, abre: 0.5, ojos: 1.2, ceja: [3, 0], manoI: [-13, -146], manoD: [13, -148], formaI: 'puno', formaD: 'puno', pieI: [-7, -3, 0.9], pieD: [7, -5, -0.9], mira: [0, -0.9], senal: 1, encoge: 3}],
	];
	const pi = Math.sin((t - tRa) * 15);
	let q = vivo(actua(t, ks), t, {semilla: 37});
	q = {...q, abre: t < tF + 0.03 ? T.boca('W', t) : 0.5, ...(t > tRa - 0.05 && t < tF ? {pieI: [-11, -7 * Math.max(0, pi), 0.2], pieD: [11, -7 * Math.max(0, -pi), -0.2], manoI: [q.manoI![0] + 5 * pi, q.manoI![1] + 7 * pi], manoD: [q.manoD![0] + 5 * pi, q.manoD![1] - 7 * pi]} as Partial<PoseW> : {})};
	const c = actor('w1', v, q, p, ejes(v, p, 0.45), {...LUZ_NOCHE, arriba: '#dfe9ff', kArriba: 0.34}, {hondo: 0.3, hechoLuz: luz, alfa: 1 - clamp((sube - 0.75) / 0.25)});
	const anillos = Array.from({length: 4}, (_, i) => {
		const k = (t * 0.9 + i / 4) % 1;
		return aro([PUNTA[0], PUNTA[1], PUNTA[2] + 0.2], [0.1, -0.35, 1], 0.4 + k * 7, 0.05, i % 2 ? ROSA : CIAN, 3 * (1 - k) ** 2, 60);
	}).flat();
	// la señal también corre por el piso
	const ondas = Array.from({length: 3}, (_, i) => {
		const k = (t * 0.55 + i / 3) % 1;
		return aro([AN[0], AN[1], 47.47], [0, 0, 1], 1.5 + k * 7.5, 0.03 + 0.03 * k, i % 2 ? ROSA : CIAN, 1.5 * Math.min(1, k * 6) * (1 - k) ** 1.5, 72);
	}).flat();
	const pops = tF + 0.16 + (tB - tF - 0.16) * 0.8;
	const e: Escena = {
		ojo, t, grupos: ['ciudad', 'borde', 'antena'], niebla: NOCHE, reflejo: [-22, 22, 51], cartas: [c], suelo: sube > 0.02 ? undefined : [p[0], p[1], 47.4, 0.8], bocina: BOC({fase: t * 4, anillo: (t * 0.5) % 1}),
		techo: 80, expone: 1.12, brillo: 1.0, tono: [1.1, 1.05, 0.002, 0.42], foco: [largo(resta(p, ojo.de)), 0.3], carteles: [...anuncios(t), ...mojado(t, ojo.de, 1)],
		lucecitas: [
			...paquetes(t, v, D.pistas, 150, 1), ...polvo(t, v, 80, 4, 0.01, 0.9), ...anillos, ...ondas,
			...Array.from({length: 9}, (_, i): Lucecita[] => (luz > 0 ? chispas(t, tF + 0.04 + i * 0.045, mas(p, [0, 0, 1], 0.5 + (i % 3) * 0.4), 16, 4, i % 2 ? [0.06, 0.4, 0.6] : [0.3, 0.42, 0.5], {dura: 0.55, tam: 0.014, sube: 4, cae: -6, semilla: i}) : [])).flat(),
			...chispas(t, pops, PUNTA, 120, 14, [0.7, 0.95, 1], {dura: 0.6, tam: 0.06}),
		],
	};
	return {e, abre: 0.02, sobre: (x) => {
		flecha(x, t, tMa + 0.05, tF + 0.05, tRa);
	}, encima: (x) => {
		flash(x, t, tA - 0.03, 0.12);
		flash(x, t, tB - 0.05, 0.3);
	}};
}
/** flecha de mandar, dibujada: señala hacia la orilla derecha */
function flecha(x: X, t: number, a: number, b: number, tR: number) {
	if (t < a || t > b) return;
	limpio(x);
	const k = resorte(t - a, 2.2, 8);
	const la = 1 + 0.06 * Math.sin(t * 11) + 0.16 * golpe(t, tR, 0.2);
	x.globalAlpha = clamp((b - t) / 0.1);
	x.translate(812 + 12 * Math.sin(t * 9), 1130);
	x.scale(k * la, k * la);
	for (const [r, al] of [[122, 0.9], [122 + ((t * 130) % 90), 0.75 * (1 - ((t * 130) % 90) / 90)]] as const) {
		x.strokeStyle = `rgba(73,224,255,${al})`;
		x.lineWidth = 9;
		x.shadowColor = '#49e0ff';
		x.shadowBlur = 26;
		x.beginPath();
		x.arc(0, 0, r, 0, 7);
		x.stroke();
	}
	x.shadowBlur = 0;
	x.fillStyle = 'rgba(13,9,42,.82)';
	x.beginPath();
	x.arc(0, 0, 118, 0, 7);
	x.fill();
	x.fillStyle = '#ffffff';
	x.fill(ruta([[-66, 48, 0.9], [-52, -8], [-10, -26], [6, -27, 1], [6, -62, 0.9], [72, 0, 0.9], [6, 58, 0.9], [6, 22, 1], [-20, 22], [-46, 32]]));
	limpio(x);
}

// ------------------------------------------------------------------ hecho onda de radio
export function onda(t: number, D: any, tA: number, tB: number): Cuadro {
	const u = clamp((t - tA) / (tB - tA));
	const s = 26 + 236 * u ** 1.15;
	const alto = 57 + 6 * Math.sin(u * 3);
	const x0 = 10 * Math.sin(u * 5.2) - 10 * (1 - u);
	const p: V3 = [x0, s, alto];
	let ojo = {de: [x0 - 0.6 + 0.9 * Math.sin(u * 4), s - 4.4, alto + 1.25] as V3, a: [x0 + 2.2 * Math.cos(u * 5.2), s + 6, alto - 1.1] as V3, fov: 88, giro: 0.42 * Math.sin(u * 5.6)};
	ojo = pulso(ojo, t, 2) as typeof ojo;
	const v = vista(ojo, 1080, 1920);
	const q: PoseW = {...vivo({labios: 'habla', animo: 1, abre: 0.6, ojos: 1.2, manoI: [-13, -147], manoD: [14, -149], formaI: 'puno', formaD: 'puno', pieI: [-6, 4, 0.9], pieD: [7, 2, -0.9], encoge: 4, senal: 1, mira: [0, -0.6]}, t, {parpadea: false})};
	const ej = ejes(v, p, 1, -0.95 + 0.5 * Math.sin(u * 5.6));
	const c = actor('w3', v, q, mas(p, ej.v, -0.75), ej, {orillas: 0}, {hechoLuz: 0.86, hondo: 0.6, detras: (x) => {
		// estela de luz detrás del cuerpo
		x.fillStyle = radial(x, 0, -78, 74, [0, 'rgba(160,244,255,.75)'], [0.5, 'rgba(70,190,255,.28)'], [1, 'rgba(70,190,255,0)']);
		x.fillRect(-74, -160, 148, 170);
	}});
	const aros = Array.from({length: 8}, (_, i) => {
		const y = 44 + i * 33;
		const d = y - s;
		if (d < -8 || d > 130) return [];
		const uu = clamp((y - 26) / 236) ** (1 / 1.15);
		return aro([10 * Math.sin(uu * 5.2) - 10 * (1 - uu), y, 57 + 6 * Math.sin(uu * 3)], [0, 1, 0], 4.6 + 0.7 * Math.sin(t * 9 + i), 0.075, [CIAN, ROSA, AMBAR][i % 3], 3.2 * lerp(0.16, 1, clamp((d - 1) / 16)), 72, (a) => 0.35 * Math.sin(a * 8 + t * 20));
	}).flat();
	const estela = Array.from({length: 26}, (_, i): Lucecita => {
		const k = i / 26;
		return [p[0] - 0.1 * i * Math.cos(u * 5.2) * 0.25, p[1] - 0.4 - i * 0.16, p[2] + 0.12 * Math.sin(t * 30 + i), 0.07 * (1 - k), 0.05, 1, 0, 0.8, 1.6 * (1 - k), 4.4 * (1 - k), 6 * (1 - k), 0.3];
	});
	const e: Escena = {
		ojo, t, grupos: ['ciudad', 'antena'], niebla: NOCHE, reflejo: [0, 60, 57], cartas: [c], bocina: BOC({fase: t * 4}), expone: 1.12, techo: 86, brillo: 1.15, tono: [1.14, 1.05, 0.002, 0.5], foco: [4.6, 0.06], croma: 0.006, zum: 0.07, carteles: anuncios(t),
		lucecitas: [...paquetes(t, v, D.pistas, 160, 1.4), ...rayas(t, v, [0, 1, 0], 130, 150, 9, [0.6, 0.86, 1], 2), ...aros, ...estela],
	};
	return {e, abre: 0.034, sobre: (x) => {
		rotulo(x, t, tA + 0.08, tB - 0.04, 'ONDA DE RADIO', 'a casi 300 000 km por segundo', 540, 372);
	}, encima: (x) => {
		flash(x, t, tA - 0.06, 0.13);
		flash(x, t, tB - 0.05, 0.3);
	}};
}

// ------------------------------------------------------------------ otro celular… ¿u otra vez el tuyo?
export function otro(t: number, T: Tiempos, D: any, tA: number): Cuadro {
	const ps = T.pals('otro');
	const [t0, tO] = [ps[0].inicio, ps[2].inicio];
	const fin = T.d.duracion;
	const vuelve = lleva(t, fin - 0.42, fin - 0.12);
	const ojo = pulso(viaja(t, [
		[tA, [0.35, -1.5, 59.95], [0.05, 0.6, 59.1], 82, 0.1],
		[t0 + 0.2, [0.16, -1.12, 59.85], [0.06, 0.6, 59.18], 74, 0.0],
		[tO, [-0.02, -1.0, 59.8], [0.05, 0.6, 59.24], 70, -0.03],
		[fin - 0.35, [0.02, -0.98, 59.8], [0.05, 0.6, 59.24], 69, -0.03],
		[fin, ...CAM0],
	]), t, 1 - vuelve, [[tA + 0.05, 0.07]]);
	const v = vista(ojo, 1080, 1920);
	const ks: Ks = [
		[tA - 1, {...cuelga, manoI: [-24, -146], labios: 'grito', ojos: 1.25, pupila: 0.6, ceja: [3, 0], pieI: [-20, -12, 1], pieD: [22, -16, -1.1], senal: 1}],
		[t0 - 0.06, {...cuelga, labios: 'habla', animo: 1, ojos: 1.18, ceja: [3, 0], cabeza: -0.08, senal: 1, sudor: 0, rubor: 0.8}],
		[tO - 0.16, {...cuelga, labios: 'habla', animo: 0, ojos: 1.0, pupila: 0.8, ceja: [1.4, 1], cabeza: 0.13, mira: [0.5, 0.85], senal: 0.67, sudor: 0.2}],
		[ps[ps.length - 1].inicio + 0.12, {...cuelga, labios: 'habla', animo: -0.3, ojos: 1.1, pupila: 0.66, ceja: [1.8, 0.4], cabeza: 0.1, mira: [0, 0], senal: 0.67, sudor: 0.6}],
		[fin - 0.42, INICIO],
	];
	let q = vivo(actua(t, ks), t, {semilla: 5, parpadea: t < fin - 0.6 && t > t0});
	const pat = Math.sin(lerp(t, t - fin, vuelve) * 7.4);
	q = {...q, abre: T.boca('W', t), pieI: [q.pieI![0] + pat * 2.2, q.pieI![1] + pat * 2.6, q.pieI![2] + pat * 0.12], pieD: [q.pieD![0] + pat * 2.0, q.pieD![1] - pat * 3.0, q.pieD![2] + pat * 0.14], cadera: [pat * 0.8, 0], cordon: [(q.cordon?.[0] ?? 0) - pat * 0.6, 0]};
	const llega = clamp((t - tA) / 0.1);
	const p: V3 = [PISO[0], PISO[1], PISO[2] - 0.05 * golpe(t, tA + 0.08, 0.12)];
	const ej = ejes(v, p, 0.55);
	const luz = 1 - lleva(t, tA + 0.02, tA + 0.35);
	const w = actor('w1', v, q, p, ej, {...LUZ_NOCHE, arriba: '#bfe4ff', kArriba: 0.3, abajo: '#5a2ad0', kAbajo: 0.3}, {hondo: 0.03, hechoLuz: luz});
	// otra paleta: es otro teléfono; al final vuelve a verse como el primero
	const otra = 1 - vuelve;
	const e: Escena = {
		ojo, t, grupos: ['ciudad', 'borde'], niebla: {...NOCHE, abajo: v3([0.15, 0.055, 0.33], [0.03, 0.2, 0.2], otra)}, reflejo: [0, -1, 59.6], cartas: [w, manosDe(v, p, ej, llega)], bocina: BOC({fase: (t - fin) * 4, anillo: (((t - fin) * 0.5) % 1 + 1) % 1}),
		enciende: {c: [0, 30], r: lerp(300, 34, vuelve), ancho: lerp(60, 34, vuelve), minimo: 0.2, frente: 0}, tinte: [lerp(1, 0.62, otra), lerp(1, 1.16, otra), lerp(1, 0.78, otra)],
		foco: [Math.hypot(ojo.de[1] - 0.16, 1), 0.34], expone: 1.12, brillo: 1.0, tono: [1.1, 1.05, 0.004, 0.42], croma: 0.012 * Math.sin(vuelve * Math.PI),
		lucecitas: [...paquetes(t - fin + 900, v, D.pistas, 130, 1), ...polvo(t - fin, v, 80, 3, 0.007, 0.8), ...chispas(t, tA + 0.02, [0, 0.3, 59.4], 90, 4, [0.35, 0.5, 0.55], {dura: 0.7, tam: 0.006, cae: 3})], carteles: [...anuncios(t - fin), aviso()],
	};
	return {e, abre: 0.018, sobre: (x) => {
		vidrio(x, t, {fuerza: 1});
	}, encima: (x) => flash(x, t, tA - 0.03, 0.15)};
}
