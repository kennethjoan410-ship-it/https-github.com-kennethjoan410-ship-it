import {enMano, golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {almohada, elDeLaCarta, vigilante} from '../../cine/gente';
import {etiquetaPista, globo, grande, MAQ, nota} from '../../cine/letras';
import {alumbra, Camara, destello, en, H, piso, vineta, W} from '../../cine/luz';
import {memo} from '../../cine/memo';
import {azar, clamp, con, elipse, halo, Hoja, lerp, lineal, poli, radial, ruta, suave, type X} from '../../cine/pincel';
import {chinche, estampilla, foto, laton, lupa, maletin, papel, policia, polilla, sobre, vitrina} from './cosas';
import {DIA, type Kit} from './kit';
import {circulo, corcho, luzMesa, mesa, muro, pon, rayosDeSol, sala, terciopelo} from './lugares';

// ================================================================== 5 · pista uno: las estampillas
const SELLO: [number, number][] = Array.from({length: 9}, (_, i) => [540 + ((i % 3) - 1) * 296, 880 + (Math.floor(i / 3) - 1) * 344]);
const ES = 8.9;
export function toma5(x: X, t: number, k: Kit) {
	const {E} = k;
	const ofende = E.una + 0.1;
	const z = mueve(t, [[E.c5, 1.34], [E.estampillas, 1.1], [E.tres, 1.02], [E.noToco - 0.1, 1.05], [E.una, 1.62], [E.c6, 1.7]]);
	const cx = mueve(t, [[E.c5, 330], [E.estampillas, 520], [E.tres, 540], [E.una, 540], [E.c6, 540]]);
	const cy = mueve(t, [[E.c5, 720], [E.estampillas, 880], [E.tres, 900], [E.noToco - 0.1, 900], [E.una, 900], [E.c6, 900]]);
	const [mx, my, mg] = enMano(t, 0.7);
	const [sx, sy] = sacude(t, [[E.millones, 13]]);
	const cam = new Camara(cx + mx + sx, cy + my + sy, z, mg);
	pon(x, cam, terciopelo());
	const pinta = (c: X) => SELLO.forEach(([px, py], i) => en(c, px, py + (i === 4 ? 0 : 1.5 * Math.sin(t * 2 + i)), ES, (p) => estampilla(p, i, i === 4 ? {
		mira: mueve(t, [[E.noToco, 0], [E.noToco + 0.16, -1], [E.noToco + 0.36, -1], [E.noToco + 0.5, 1], [E.una - 0.12, 1], [E.una, 0]]),
		ceja: resorte(t - ofende + 0.1, 3, 9),
		boca: t > ofende ? 0.25 + 0.5 * Math.abs(Math.sin((t - ofende) * 11)) * clamp((E.c6 - 0.12 - t) / 0.1) : 0,
	} : {}), 0.02 * Math.sin(i * 2.4)));
	x.save();
	cam.pon(x);
	pinta(x);
	// luz de vitrina que pasa por encima
	x.globalCompositeOperation = 'screen';
	const b = -500 + ((t - E.c5) % 2.4) * 900;
	x.fillStyle = lineal(x, b, 0, b + 420, 160, [0, 'rgba(255,240,205,0)'], [0.5, 'rgba(255,240,205,.2)'], [1, 'rgba(255,240,205,0)']);
	x.fillRect(-300, -300, 1700, 2600);
	x.restore();
	// brillitos de dinero cuando dice los millones
	for (let i = 0; i < 9; i++) destello(x, ...cam.ve(SELLO[i][0] - 70 + (i % 2) * 130, SELLO[i][1] - 100 + (i % 3) * 60), 70, golpe(t, E.tres + i * 0.05, 0.22), '#fff4c4', 0.2);
	// la lupa pasea y termina en el señor de bigote
	const lp = mueve(t, [[E.c5 + 0.2, [1420, 1500]], [E.estampillas - 0.1, [SELLO[0][0], SELLO[0][1]]], [E.tres - 0.12, [SELLO[2][0], SELLO[2][1]]], [E.millones + 0.35, [SELLO[5][0], SELLO[5][1]]], [E.noToco - 0.02, [SELLO[7][0], SELLO[7][1]]], [E.una - 0.1, [1500, 1700]]]);
	if (t < E.una) {
		const r = 158;
		x.save();
		cam.pon(x);
		x.translate(lp[0], lp[1]);
		x.scale(r / 24, r / 24);
		lupa(x, 24, (c) => {
			c.fillStyle = '#8a1f46';
			c.fillRect(-24, -24, 48, 48);
			const q = 1.7 * (24 / r);
			c.scale(q, q);
			c.translate(-lp[0], -lp[1]);
			pinta(c);
		});
		x.restore();
	}
	vineta(x, 0.75);
	etiquetaPista(x, t, E.c5 + 0.02, E.tres - 0.1, 1, 'las estampillas', 330, 210);
	grande(x, t, E.tres - 0.03, E.noToco + 0.12, '3 MILLONES', 540, 262, {tam: 250, ancho: 900, oro: true, tiembla: 12 * golpe(t, E.millones, 0.2)});
	grande(x, t, E.millones + 0.22, E.noToco + 0.12, 'DE LIBRAS', 540, 428, {tam: 128, ancho: 430});
	globo(x, t, ofende, E.c6 + 1, 742, 470, [600, 730], '¿Y YO QUÉ?', 100);
}

// ================================================================== 6 · el vigilante da su excusa
export function toma6(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c6;
	const cae = E.solo + 0.14;
	const paf = cae + 0.36;
	const [sx, sy, sg] = sacude(t, [[E.fallo, 9], [paf, 7]]);
	const [mx, my] = enMano(t, 0.6);
	const cam = new Camara(545 + sx + mx, 985 + sy + my, 1.06 + 0.022 * u, sg);
	pon(x, cam, sala(), 0.5, 1, 2);
	x.save();
	cam.pon(x, 0.5);
	rayosDeSol(x, t, 0.65);
	x.restore();
	// atrás, la vitrina con la puerta que se mece y el candado en el piso
	k.actor(k.B, cam, [600, 700, 560, 1100], (c) => {
		en(c, 912, 1660, 6, (p) => vitrina(p, {hueco: 0.35 + 0.35 * Math.sin(t * 6), puerta: 0.72 + 0.28 * Math.sin(t * 3.1)}));
		en(c, 1010, 1690, 6.2, candado, 0.5);
	}, {...DIA, focos: [{x: 700, y: 1100, r: 900, color: '#fffaf0', lleno: 0.6}]}, 0.8);
	piso(x, 912, 1664, 250, 30, 0.55, '#3a1420');
	k.B.pega(x, 1, 1.2);
	// el vigilante
	const a = k.boca.A(t);
	const encoge = paso(t, E.solo - 0.12, E.solo + 0.1);
	const ve = paso(t, paf - 0.08, paf + 0.04) - paso(t, paf + 0.36, paf + 0.46);
	const nervios = paso(t, paf + 0.36, paf + 0.5);
	k.actor(k.A, cam, [-200, 440, 1200, 1700], (c) =>
		en(c, 512, 2290, 10.5, (p) => {
			vigilante(p, {
				ojos: Math.min(1.08, parpado(t, 12, 1.1) * 1.08),
				ceja: [1.2 + 0.7 * a, lerp(-0.4, -0.95, encoge)],
				animo: lerp(0.3, 0.55, nervios),
				abre: Math.max(a, 0.24 * nervios),
				mira: [lerp(lerp(0, -0.75, ve), 0.1, nervios), lerp(0, 0.95, ve)],
				manoI: [lerp(-34, -39, encoge) - 1.5 * a, lerp(-74, -121, encoge)],
				manoD: [lerp(43, 39, encoge) + 1.5 * a, lerp(-133, -121, encoge) - 4 * a * (1 - encoge)],
				formaI: encoge > 0.4 ? 'abierta' : 'relajada',
				formaD: encoge > 0.4 ? 'abierta' : 'senala',
				giroI: -0.5 * encoge,
				giroD: lerp(-0.25, 0.5, encoge),
				encoge: 2.6 * encoge + 0.6 * a,
				cabeza: 0.05 * Math.sin(t * 7) * (0.3 + a) - 0.12 * ve,
				gorra: [1.2 * a + 2 * golpe(t, paf, 0.2), 0.03],
				suda: 0.95,
			});
			// abraza su almohada... sube los brazos, y se le cae
			const y = t < cae ? 0 : 420 * (t - cae) ** 2;
			p.save();
			p.translate(-27, -84 + y);
			p.rotate(-1.22 + Math.max(0, t - cae) * 2.2);
			p.scale(1.12, 1.12);
			almohada(p);
			p.restore();
		}), {...DIA, focos: [{x: 260, y: 820, r: 950, color: '#fff7e2', lleno: 0.5}]});
	k.A.sombra(x, 34, 20, '#6a2c34', 0.34, 22);
	k.A.pega(x);
	// plumitas de la almohada
	if (t > paf) for (let i = 0; i < 14; i++) {
		const r = azar(i * 11 + 2);
		const w = t - paf;
		const px = 20 + r() * 330 + 40 * Math.sin(w * 3 + i);
		const py = 1650 - (320 + r() * 460) * (1 - Math.exp(-w * 2.6)) + 90 * w;
		x.save();
		x.translate(px, py);
		x.rotate(Math.sin(w * 4 + i) * 0.9 + i);
		x.fillStyle = 'rgba(255,253,246,.95)';
		x.scale(1.7, 1.7);
		x.fill(ruta([[-20, 2, 0.8], [-6, -8], [16, -4], [22, 0, 0.8], [8, 7], [-8, 7]]));
		x.fillStyle = 'rgba(160,130,130,.5)';
		x.fillRect(-18, 0, 36, 1.4);
		x.restore();
	}
	vineta(x, 0.7, 520, 960);
	nota(x, t, E.fallo + 0.32, E.c7 - 0.04, ['Esto sí lo dijeron', 'de verdad'], 742, 300, {tam: 54, giro: 0.035});
}
/** candado abierto, tirado */
function candado(x: X) {
	x.lineWidth = 2.6;
	x.strokeStyle = '#8e97a8';
	x.beginPath();
	x.moveTo(-4, -9);
	x.lineTo(-4, -14);
	x.arc(1, -14, 5, Math.PI, 0.2);
	x.stroke();
	x.fillStyle = laton(x, -8, 8);
	x.fill(ruta([[-8, -10, 0.7], [8, -10, 0.7], [8, 2, 0.7], [-8, 2, 0.7]]));
	x.fillStyle = '#4a2410';
	x.fill(elipse(0, -5, 1.7, 1.7));
	x.fillRect(-0.8, -5, 1.6, 4.4);
}

// ================================================================== 7 · pista dos: la carta
export function toma7(x: X, t: number, k: Kit) {
	const {E} = k;
	const entra = E.llega - 0.24;
	const sale = E.carta + 0.02;
	const [sx, sy, sg] = sacude(t, [[E.llega - 0.1, 12], [E.quince - 0.02, 9], [E.libras + 0.05, 6]]);
	const [mx, my] = enMano(t, 0.6);
	const cam = new Camara(540 + sx + mx, 900 + sy + my, mueve(t, [[E.c7, 1.12], [E.llega, 1.04], [E.piden, 1.06], [E.c8, 1.12]]), sg);
	pon(x, cam, mesa());
	x.save();
	cam.pon(x);
	// el sobre llega deslizándose
	const f = paso(t, entra - 0.3, entra + 0.16);
	const abre = paso(t, E.carta - 0.22, E.carta);
	const sube = paso(t, sale, E.piden + 0.02);
	const baja = 480 * paso(t, sale + 0.1, E.piden + 0.05);
	const px = lerp(1500, 540, 1 - (1 - f) ** 2);
	const py = lerp(1760, 930, 1 - (1 - f) ** 2) + baja;
	const giro = lerp(1.6, -0.05, 1 - (1 - f) ** 2) + 0.03 * golpe(t, E.llega - 0.1, 0.1);
	const E0 = 11.6;
	if (f > 0) {
		en(x, px, py, E0, (c) => {
			x.save();
			x.shadowColor = 'rgba(12,4,18,.65)';
			x.shadowBlur = 30;
			x.shadowOffsetY = 18;
			sobre(c, abre, false);
			x.restore();
		}, giro);
	}
	// la carta sale del sobre y crece hasta llenar la mesa
	const s = lerp(E0 * 0.62, 9.7, sube);
	const lx = lerp(px, 540, sube);
	const ly = lerp(py - 60 * abre, 738, sube);
	const hoja = (c: X) => {
		papel(c, 82, 100, '#f4ead0', 7);
		// dobleces
		c.fillStyle = 'rgba(120,80,40,.16)';
		c.fillRect(-41, -17.4, 82, 0.8);
		c.fillRect(-41, 16.6, 82, 0.8);
		c.fillStyle = 'rgba(255,255,255,.4)';
		c.fillRect(-41, -16.6, 82, 0.6);
		c.fillRect(-41, 17.4, 82, 0.6);
		c.textAlign = 'left';
		c.textBaseline = 'alphabetic';
		c.fillStyle = '#251722';
		const teclea = (texto: string, a: number, dura: number) => texto.slice(0, Math.max(0, Math.ceil(clamp((t - a) / dura) * texto.length)));
		c.font = `400 7px ${MAQ}`;
		c.fillText(teclea('¿Quieren la copa?', E.piden - 0.22, 0.42), -34, -30);
		c.fillText(teclea('Me pagan:', E.piden + 0.12, 0.2), -34, -20);
		c.fillStyle = '#b3203a';
		c.font = `400 21px ${MAQ}`;
		c.fillText(teclea('15,000', E.quince - 0.04, 0.52), -35, 3, 72);
		c.font = `400 13px ${MAQ}`;
		c.fillText(teclea('libras', E.libras - 0.02, 0.24), -34, 16);
		c.fillStyle = '#251722';
		c.font = `400 6.2px ${MAQ}`;
		c.fillText(teclea('P. D. No acepto', E.devolver - 0.42, 0.34), -34, 32);
		c.fillText(teclea('estampillas.', E.devolver - 0.06, 0.3), -34, 40);
	};
	// el timbre del sobre es el señor de la estampilla: también se ofende
	const lee = E.devolver - 0.1;
	const timbre = (c: X) => {
		sobre(c, abre > 0.3 ? 1 : abre);
		c.save();
		c.translate(21.4, -8.4);
		c.rotate(0.05);
		c.scale(0.44, 0.44);
		estampilla(c, 4, {mira: t > lee ? -0.4 : 0.6 * Math.sin(t * 3), ceja: resorte(t - lee - 0.16, 3, 9), boca: t > lee + 0.2 ? 0.7 : 0});
		c.restore();
	};
	if (abre > 0.3) {
		if (sube < 0.45) {
			// todavía va saliendo: el frente del sobre la tapa
			en(x, px, py, E0, (c) => {
				c.save();
				c.clip(poli([[-60, -300], [60, -300], [60, 17], [-60, 17]]));
				c.translate((lx - px) / E0, (ly - py) / E0);
				c.scale(s / E0, s / E0);
				hoja(c);
				c.restore();
			}, giro);
			en(x, px, py, E0, timbre, giro);
		} else {
			en(x, px, py, E0, timbre, giro);
			en(x, lx, ly, s, hoja, -0.025 + 0.02 * (1 - sube));
		}
	} else if (f > 0) en(x, px, py, E0, timbre, giro);
	x.restore();
	luzMesa(x, 540, 820, 1240, '#ffefd0', '#66608c');
	vineta(x, 0.6);
	etiquetaPista(x, t, E.c7 + 0.02, E.piden - 0.02, 2, 'la carta', 330, 210);
	globo(x, t, lee + 0.24, E.c8 + 1, 560, 1404, [742, 1412], '¡OIGA!', 88);
}

// ================================================================== 8 · atrapan al de la carta
export function toma8(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c8;
	const [sx, sy, sg] = sacude(t, [[E.c8 + 0.04, 16]]);
	const [mx, my] = enMano(t, 0.7);
	const cam = new Camara(540 + sx + mx, 960 + sy + my, 1.05 + 0.028 * u, sg);
	const f = muro();
	pon(x, cam, f, 0.9);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#6a78b4';
	x.fillRect(0, 0, W, H);
	x.restore();
	const d1 = {x: 540 + lerp(-420, -40, resorte(u + 0.04, 1.6, 7)) + 6 * tiembla(t, 3, 5), y: 850 + 5 * tiembla(t, 3, 6), rx: 500, ry: 620};
	const d2 = {x: 540 + lerp(420, 40, resorte(u + 0.02, 1.6, 7)) + 6 * tiembla(t, 3, 8), y: 850 + 5 * tiembla(t, 3, 9), rx: 500, ry: 620};
	circulo(x, cam, f, d1, 0.9, '#fff0d2', 0.9);
	circulo(x, cam, f, d2, 0.75, '#fff0d2', 0.9);
	// el piso
	x.save();
	cam.pon(x);
	x.fillStyle = lineal(x, 0, 1560, 0, 1990, [0, '#3f3f68'], [1, '#1c1b38']);
	x.fillRect(-200, 1560, 1500, 520);
	x.fillStyle = 'rgba(255,226,170,.4)';
	x.fillRect(-200, 1560, 1500, 5);
	halo(x, 540, 1690, 620, 120, '#ffe0a0', 0.55, 0.5);
	x.restore();
	const vuela = E.no - 0.08;
	const pena = paso(t, vuela + 0.05, vuela + 0.2);
	const ojosA = t > vuela ? clamp((t - vuela) / 0.9) : 0;
	k.actor(k.A, cam, [120, 420, 840, 1320], (c) =>
		en(c, 540, 1690, 7.9, (p) =>
			elDeLaCarta(p, {
				ojos: Math.min(1.12, parpado(t, 21, 1.4) * 1.12),
				ceja: [1.3 - 0.4 * pena, -0.95],
				animo: lerp(-0.6, 0.35, pena),
				abre: 0.18 * (1 - pena) + 0.1 * golpe(t, E.c8 + 0.05, 0.4),
				mira: [lerp(lerp(-0.5, 0.6, paso(t, E.c8 + 0.5, E.c8 + 0.62)), lerp(0.2, 0.75, ojosA), pena), lerp(0, lerp(0.7, -0.7, ojosA), pena)],
				manoI: [-38 - tiembla(t, 14, 2), lerp(-138, -112, pena) - 1.2 * tiembla(t, 15, 3)],
				manoD: [38 + tiembla(t, 14, 4), lerp(-138, -112, pena) - 1.2 * tiembla(t, 15, 5)],
				formaI: 'abierta',
				formaD: 'abierta',
				giroI: -0.3 * pena,
				giroD: 0.3 * pena,
				brazosAtras: pena < 0.5,
				encoge: 1.6 + 1.6 * pena,
				suda: 0.7,
				cabeza: 0.07 * pena,
			}),
		), {noche: '#a3a7cc', focos: [{x: 540, y: 900, r: 900, color: '#fff8e8', lleno: 0.6}], borde: [[-5, -2, '#fff2c8', 0.9, 1.2], [5, -2, '#fff2c8', 0.9, 1.2]]});
	k.A.sombra(x, -70, -6, '#2a1830', 0.5, 14, 1.06);
	k.A.sombra(x, 70, -6, '#2a1830', 0.5, 14, 1.06);
	piso(x, 540, 1692, 170, 22, 0.8);
	k.A.pega(x);
	// el maletín vacío y la palomilla que sale volando
	k.actor(k.B, cam, [500, 1280, 440, 460], (c) => en(c, 716, 1712, 6, (p) => maletin(p, 1)), {noche: '#a3a7cc', focos: [{x: 720, y: 1400, r: 620, color: '#fff8e8', lleno: 0.6}], borde: [[-4, -3, '#fff2c8', 0.8, 1]]});
	piso(x, 716, 1712, 190, 18, 0.7);
	k.B.pega(x);
	if (t > vuela) {
		const w = t - vuela;
		const qx = 730 + 80 * Math.sin(w * 5.2) + 40 * w;
		const qy = 1500 - 700 * (1 - Math.exp(-1.7 * w));
		const [ax, ay] = cam.ve(qx, qy);
		x.save();
		x.translate(ax, ay);
		x.scale(11.5, 11.5);
		x.rotate(0.3 * Math.sin(w * 7));
		polilla(x, w * 6.5);
		x.restore();
	}
	// dos policías adelante, de espaldas, con sus linternas hacia él
	const p1 = lerp(-420, 96, resorte(u + 0.1, 1.2, 6));
	const p2 = lerp(1500, 984, resorte(u + 0.06, 1.2, 6));
	const punta = (px: number, l: 1 | -1): [number, number] => cam.ve(px + l * 322, 1448, 1.1);
	x.save();
	x.globalCompositeOperation = 'screen';
	x.filter = 'blur(8px)';
	for (const [ax, ay, l] of [[...punta(p1, 1), 1], [...punta(p2, -1), -1]]) {
		x.fillStyle = lineal(x, ax, ay, ax + l * 130, ay - 760, [0, 'rgba(255,240,196,.6)'], [0.5, 'rgba(255,230,170,.24)'], [1, 'rgba(255,226,160,.02)']);
		x.fill(poli([[ax - 26, ay], [ax + l * 130 - 330, ay - 780], [ax + l * 130 + 330, ay - 780], [ax + 26, ay]]));
	}
	x.filter = 'none';
	x.restore();
	k.C.abre(cam, [-300, 1050, 1700, 900], (c) => {
		c.fillStyle = '#161a3c';
		en(c, p1, 2560, 8.5, (p) => policia(p, 0.02 * tiembla(t, 4, 2), 0.55));
		en(c, p2, 2560, 8.5, (p) => policia(p, 0.02 * tiembla(t, 4, 7), 0.55), 0, true);
	}, 1.1);
	k.C.orilla(4, -4, '#ffe3a6', 0.85, 1.2);
	k.C.orilla(-4, -4, '#ffe3a6', 0.7, 1.2);
	k.C.pega(x);
	halo(x, ...punta(p1, 1), 130, 130, '#fff4d0', 0.95, 0.35);
	halo(x, ...punta(p2, -1), 130, 130, '#fff4d0', 0.95, 0.35);
	vineta(x, 0.8);
	nota(x, t, E.pero - 0.5, E.c9 - 0.03, ['Dijo que solo era', 'el intermediario'], 540, 250, {tam: 52, giro: -0.025});
}

// ================================================================== 9 · ¿de quién sospechas?
const FOTOS: [number, number, number][] = [[288, 566, -0.05], [792, 546, 0.045], [288, 1084, 0.04], [792, 1100, -0.045]];
const SF = 10.6;
const guardadas: Hoja[] = [];
/** las fotos del tablero se pintan una vez */
export function fotoDe(i: number) {
	if (guardadas[i]) return guardadas[i];
	const h = new Hoja(560, 660);
	const x = h.x;
	x.translate(280, 330);
	x.scale(SF, SF);
	const quien = (c: X, pinta: (c: X) => void, py: number, s = 0.62) => {
		c.save();
		c.translate(0, py);
		c.scale(s, s);
		pinta(c);
		c.restore();
	};
	if (i === 0) foto(x, 'A', 'Memo', ['#f0c49a', '#a85a58'], (c) => quien(c, (p) => memo(p, {boca: 'dientes', mira: [0.8, 0], manoI: [-30, -70], manoD: [30, -70], cabeza: 0.06}), 80));
	else if (i === 1) foto(x, 'B', 'El vigilante', ['#a8cce8', '#4a6aa8'], (c) => quien(c, (p) => vigilante(p, {ojos: 1.1, ceja: [1.4, -0.9], animo: 0.2, abre: 0.25, mira: [-0.7, 0], suda: 1, cabeza: -0.05}), 80));
	else if (i === 2) foto(x, 'C', 'El de la carta', ['#d6c0e8', '#6a4a8c'], (c) => quien(c, (p) => elDeLaCarta(p, {ojos: 1, ceja: [0.8, -0.6], animo: -0.5, abre: 0, mira: [0.7, 0]}), 81));
	else foto(x, 'D', '¿TÚ?', ['#dfeaf0', '#8aa0b8'], (c) => {
		// un espejo: la figura de quien ve el video
		c.fillStyle = '#44566e';
		c.fill(ruta([[-14, 16, 1], [-12, 4], [-5, -0.4], [5, -0.4], [12, 4], [14, 16, 1]]));
		c.fill(elipse(0, -8, 6.4, 7.6));
		c.fillStyle = 'rgba(255,255,255,.4)';
		c.fill(poli([[-18, 6], [-6, -22], [2, -22], [-14, 14], [-18, 14]]));
		c.fill(poli([[4, 14], [16, -14], [18, -14], [18, -6], [9, 14]]));
		c.font = "400 21px 'League Gothic'";
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillStyle = '#ffd45e';
		c.fillText('?', 0, -6);
	});
	x.setTransform(1, 0, 0, 1, 0, 0);
	guardadas[i] = h;
	return h;
}
export function toma9(x: X, t: number, k: Kit) {
	const {E} = k;
	const cae = [E.c9 + 0.04, E.c9 + 0.2, E.c9 + 0.36, E.quien + 0.02];
	const [sx, sy, sg] = sacude(t, [[cae[0], 6], [cae[1], 6], [cae[2], 6], [cae[3], 13]]);
	const cam = new Camara(540 + sx, 940 + sy, 1.03 + 0.03 * (t - E.c9), sg);
	pon(x, cam, corcho());
	x.save();
	cam.pon(x);
	FOTOS.forEach(([px, py, g], i) => {
		const u = t - cae[i];
		if (u < 0) return;
		const q = resorte(u, 3, 13);
		const s = 1 + 0.6 * (1 - clamp(u / 0.09)) ** 2;
		x.save();
		x.translate(px, py);
		x.rotate(g + (1 - q) * 0.14);
		x.scale(s, s);
		x.globalAlpha = clamp(u / 0.05);
		x.drawImage(fotoDe(i).c, -280, -330);
		x.scale(8, 8);
		chinche(x, 1, -29);
		x.restore();
	});
	x.restore();
	// foco sobre la D
	const d = paso(t, E.quien + 0.06, E.quien + 0.3);
	luzMesa(x, lerp(540, 640, d), lerp(800, 880, d), 1400, '#fff3dc', '#8d7f9c');
	if (d > 0) halo(x, 792, 1090, 420, 420, '#ffe6a0', 0.36 * d, 0.5);
	vineta(x, 0.6);
	grande(x, t, E.c9 + 0.12, E.c10, 'COMENTA: A, B, C o D', 540, 176, {tam: 136, ancho: 930, color: '#ffffff'});
}
void con;
void radial;
void suave;
void alumbra;
void pose;
