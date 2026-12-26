import {enMano, golpe, mueve, parpado, paso, pose, resorte, sacude, tiembla} from '../../cine/actua';
import {CAM, lluvia} from '../../cine/calle';
import {vigilante} from '../../cine/gente';
import {grande, ruidoEscrito, tecleado} from '../../cine/letras';
import {alumbra, Camara, en, H, piso, vineta, W, destello} from '../../cine/luz';
import {brazo, memo} from '../../cine/memo';
import {niebla} from '../../cine/niebla';
import {azar, clamp, con, elipse, halo, lerp, lineal, poli, radial, ruta, suave, trazo, type P, type X} from '../../cine/pincel';
import {copa} from '../../cine/pickles';
import {vitrina} from './cosas';
import {DIA, type Kit} from './kit';
import {cartelMundial, circulo, fondo, muro, pon, rayosDeSol, sala} from './lugares';

// ================================================================== 1 · el grito
export function toma1(x: X, t: number, k: Kit) {
	const {E} = k;
	const [sx, sy, sg] = sacude(t, [[0, 12], [E.copa, 13], [E.mundo, 18]]);
	const z = 1.05 + 0.13 * suave((t + 0.15) / 0.55) + 0.02 * t;
	const cam = new Camara(560 + sx, 1010 + sy, z, sg);
	pon(x, cam, sala(), 0.55);
	x.save();
	cam.pon(x, 0.55);
	rayosDeSol(x, t, 0.8);
	x.restore();
	// el vigilante se agarra la cabeza
	const brinca = resorte(t + 0.06, 2.6, 5);
	const q = golpe(t, E.copa, 0.18) + golpe(t, E.mundo, 0.22);
	k.actor(k.A, cam, [-160, 600, 900, 1500], (c) =>
		en(c, 334, 2330 - 26 * q, 9.7, (p) =>
			vigilante(p, {
				ojos: 1.22,
				ceja: [1.7, -0.95],
				animo: -0.3,
				abre: Math.max(0.42, k.boca.A(t)),
				mira: [mueve(t, [[0.4, 0.1], [0.62, 0.9], [1.05, 0.9], [1.2, 0.05]]), 0.05],
				manoI: [-28 - 1.2 * tiembla(t, 13, 2), -147 - 2 * q],
				manoD: [28 + 1.2 * tiembla(t, 13, 4), -147 - 2 * q],
				formaI: 'abierta',
				formaD: 'abierta',
				giroI: 0.2,
				giroD: -0.2,
				cabeza: 0.035 * tiembla(t, 9, 8),
				gorra: [2 + 7 * Math.abs(1 - brinca) + 7 * q, 0.12 * tiembla(t, 6, 3)],
				brazosAdelante: true,
				brazosAtras: true,
				encoge: 2.4,
				suda: 0.6,
			}),
		), {...DIA, focos: [{x: 160, y: 900, r: 900, color: '#fff7e2', lleno: 0.5}]});
	k.A.sombra(x, 34, 20, '#6a2c34', 0.34, 22);
	k.A.pega(x);
	// la vitrina vacía, adelante
	const v = resorte(t + 0.1, 2.2, 7);
	k.actor(k.B, cam, [500, 880, 620, 1240], (c) => en(c, 806, 2128, 8.3, (p) => vitrina(p, {hueco: 0.55 + 0.45 * Math.sin(t * 10), puerta: 1}), (1 - v) * 0.02), {
		...DIA,
		focos: [{x: 700, y: 1100, r: 900, color: '#fffaf0', lleno: 0.6}],
	}, 1.06);
	k.B.sombra(x, 26, 14, '#6a2c34', 0.4, 20);
	k.B.pega(x);
	vineta(x, 0.7, 560, 1000);
	// el grito, en letras de cine
	const g = 12 * q;
	grande(x, t, -1, E.c2, '¡SE ROBARON', 540, 184 - g * 0.3, {tam: 156, ancho: 620, tiembla: 3});
	grande(x, t, E.copa - 0.2, E.c2, 'LA COPA', 540, 344, {tam: 214, ancho: 640, oro: true, tiembla: g});
	grande(x, t, E.mundo - 0.16, E.c2, 'DEL MUNDO!', 540, 526, {tam: 214, ancho: 900, oro: true, tiembla: g});
}

// ================================================================== 2a · el Inspector sale de la neblina
export function toma2a(x: X, t: number, k: Kit) {
	const {E, calle} = k;
	const u = t - E.c2;
	const dura = E.falta - E.c2;
	const [mx, my, mg] = enMano(t, 0.8);
	const cam = new Camara(520 + mx, 960 + my, 1.07 + 0.05 * (u / dura), mg);
	x.save();
	cam.pon(x, 0.7);
	x.drawImage(calle.fondo.c, 0, 0);
	x.drawImage(calle.paredSin.c, 0, 0);
	calle.neblina(x, t, 700, 560, 0.5, 18);
	x.restore();
	halo(x, 470, 860, 760, 900, '#ffd793', 0.62, 0.25);
	// distancia en metros: camina hacia la cámara
	const z = lerp(7.1, 3.05, Math.min(1, u / dura) ** 0.86);
	const s = CAM.f / z / 100;
	const px = CAM.x + (CAM.f * lerp(-0.1, 0.03, u / dura)) / z;
	const py = CAM.y + (CAM.f * CAM.alto) / z;
	const fase = u * 1.02;
	const bota = Math.abs(Math.sin(fase * Math.PI * 2)) * 2.4;
	const cerca = clamp(u / dura);
	const prende = paso(t, E.anio - 0.06, E.anio);
	k.actor(k.A, cam, [px - 60 * s, py - 215 * s, 130 * s, 222 * s], (c) =>
		en(c, px, py - bota * s, s, (p) =>
			niebla(p, {
				camina: fase,
				viento: 0.6 + 0.6 * Math.sin(fase * Math.PI * 4),
				tronco: 0.03 * Math.sin(fase * Math.PI * 2),
				cabeza: -0.02 * Math.sin(fase * Math.PI * 2),
				mira: [0, 0],
				ceja: 1,
				lente: true,
				linterna: [30 + 1.5 * Math.sin(fase * Math.PI * 2), -126 + Math.sin(fase * Math.PI * 4)],
			}),
		), {
		noche: cerca < 0.4 ? '#4a5680' : '#5a6694',
		focos: [{x: px + 10 * s, y: py - 160 * s, r: 90 * s, color: '#c9c4cc', lleno: 0.2 + 0.2 * cerca}],
		borde: [[-1.1 * s, -0.5 * s, '#ffdf9a', 0.95, 1.4], [1.1 * s, -0.4 * s, '#ffdf9a', 0.8, 1.4]],
	});
	piso(x, px, py, 40 * s, 5 * s, 0.7);
	k.A.pega(x);
	x.save();
	cam.pon(x, 1);
	calle.neblina(x, t + 5, py - 20 * s, 300 + 40 * s, lerp(0.75, 0.3, cerca), 26);
	x.restore();
	// la linterna, de frente
	const [lx, ly] = cam.ve(px + (36 + 1.5 * Math.sin(fase * Math.PI * 2)) * s, py - (133 + bota) * s);
	if (prende > 0) {
		const r = lerp(150, 330, cerca) * (1 + 0.05 * tiembla(t, 9, 4));
		halo(x, lx, ly, r * 2.1, r * 2.1, '#ffe2a0', 0.55 * prende, 0.12);
		halo(x, lx, ly, r, r, '#fff6d8', 1 * prende, 0.24);
		destello(x, lx, ly, r * 1.5, 0.8 * prende, '#fff3cf', 0.1);
	}
	lluvia(x, t, 420, 3, 58, 1.6, 1500, '#dbe9ee', 0.46, (a, b) => 0.4 + 0.6 * suave(1 - Math.hypot(a - lx, b - ly) / 520));
	lluvia(x, t, 60, 77, 150, 3, 2600, '#dbe9ea', 0.24, undefined, 1.6);
	vineta(x, 0.8);
	tecleado(x, t, E.c2 + 0.02, E.falta - 0.02, 'LONDRES, 1966', 540, 330, {tam: 96, centro: true, dura: 1.05});
}

// ================================================================== 2b · el cartel del Mundial
/** la pared con el cartel ya pegado. con copa o ya arrancada */
const CARTEL = {x: 540, y: 800, s: 1.34};
const cartelPegado = (con_: boolean) =>
	fondo(con_ ? 'cartelCon' : 'cartelSin', (x) => {
		x.drawImage(muro().c, -120, -120);
		x.save();
		x.translate(CARTEL.x, CARTEL.y);
		x.rotate(-0.02);
		x.scale(CARTEL.s, CARTEL.s);
		cartelMundial(x, (c) => {
			if (con_) {
				c.save();
				c.translate(0, 182);
				c.scale(9.6, 9.6);
				copa(c);
				c.restore();
			} else {
				// el pedazo que falta: se ve el papel roto y el ladrillo
				const p = trozo(0);
				c.save();
				c.shadowColor = 'rgba(20,8,20,.7)';
				c.shadowBlur = 14;
				c.fillStyle = '#f7efdc';
				c.fill(trozo(13));
				c.restore();
				c.save();
				c.clip(p);
				c.setTransform(1, 0, 0, 1, 0, 0);
				c.drawImage(muro().c, 0, 0);
				c.restore();
				c.save();
				c.clip(p);
				c.lineWidth = 26;
				c.strokeStyle = 'rgba(20,6,20,.5)';
				c.stroke(p);
				c.restore();
			}
		});
		x.restore();
	});
/** orilla rota alrededor de la copa impresa */
const trozo = (mas: number) => {
	const r = azar(9);
	const n = 46;
	const ps: P[] = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2;
		const q = 16 * Math.sin(a * 3 + 1) + 12 * Math.sin(a * 7 + 2.4) + (r() - 0.5) * 34 + mas * (0.6 + r() * 0.8);
		ps.push([Math.cos(a) * (172 + q), 28 + Math.sin(a) * (182 + q), 0.55 + r() * 0.45]);
	}
	return ruta(ps);
};
export function toma2b(x: X, t: number, k: Kit) {
	const {E} = k;
	const roba = E.desaparece;
	const [sx, sy, sg] = sacude(t, [[roba, 16]]);
	const [mx, my] = enMano(t, 0.6);
	const z = mueve(t, [[E.falta, 1.0], [E.laCopa, 1.05], [roba, 1.14], [E.c3, 1.1]]);
	const cam = new Camara(540 + sx + mx, 900 + sy + my, z, sg);
	const ya = t >= roba;
	const f = cartelPegado(!ya);
	pon(x, cam, f);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#7480b8';
	x.fillRect(0, 0, W, H);
	x.restore();
	// la luz busca, encuentra el cartel y al final salta a la derecha para agarrar al ladrón
	const cx = mueve(t, [[E.falta - 0.05, 40], [E.falta + 0.42, 600], [E.falta + 0.66, 540], [E.laCopa - 0.1, 540], [E.laCopa + 0.12, 540], [roba + 0.3, 560], [roba + 0.52, 760], [E.c3 - 0.02, 1180]]);
	const cy = mueve(t, [[E.falta - 0.05, 620], [E.falta + 0.42, 860], [E.laCopa, 830], [roba + 0.3, 820], [E.c3, 900]]);
	const d = {x: cx + 8 * tiembla(t, 3, 5), y: cy + 7 * tiembla(t, 3, 6), rx: 500, ry: 560};
	x.save();
	circulo(x, cam, f, d, 1, '#fff0d2');
	x.restore();
	// brillo en la copa impresa cuando la nombra
	if (!ya) destello(x, ...cam.ve(498, 700), 120, golpe(t, E.laCopa, 0.3), '#fffbe0', 0.3);
	// el guante morado entra, arranca la copa y se la lleva
	const llega = paso(t, roba - 0.24, roba - 0.05);
	const jala = paso(t, roba + 0.02, roba + 0.3);
	const asoma = paso(t, E.mundial + 0.12, E.mundial + 0.3) * (1 - paso(t, E.mundial + 0.52, E.mundial + 0.62));
	if ((llega > 0 || asoma > 0) && jala < 1) {
		const ax = lerp(lerp(1330 - 290 * asoma, 690, llega), 1500, jala ** 1.5);
		const ay = lerp(lerp(1160 - 180 * asoma + 10 * Math.sin(t * 24) * asoma, 860, llega), 1000, jala);
		k.actor(k.A, cam, [200, 300, 1000, 1300], (c) => {
			if (ya) {
				c.save();
				c.translate(ax - 120, ay - 60);
				c.rotate(-0.02 - 0.5 * jala);
				c.scale(CARTEL.s, CARTEL.s);
				c.fillStyle = '#f7efdc';
				c.fill(trozo(9));
				c.clip(trozo(0));
				c.translate(0, 0);
				c.fillStyle = lineal(c, 0, -200, 0, 220, [0, '#3785ac'], [1, '#3a8f74']);
				c.fillRect(-300, -300, 600, 700);
				c.translate(0, 182);
				c.scale(9.6, 9.6);
				copa(c);
				c.restore();
			}
			en(c, ax, ay, 12, (p) => brazo(p, [62, 26], [4, 0], 1, 'agarra', 0));
		}, {noche: '#8a90bc', focos: [{x: d.x, y: d.y, r: 640, color: '#fff6e0', lleno: 0.6}], borde: [[-4, -3, '#fff0c8', 0.7, 1]]});
		k.A.sombra(x, 22, 26, '#2a1830', 0.55, 12);
		k.A.pega(x);
	}
	// papelitos
	if (ya) {
		const u = t - roba;
		x.save();
		cam.pon(x);
		for (let i = 0; i < 26; i++) {
			const r = azar(i * 7 + 3);
			const a = r() * Math.PI * 2;
			const v = 180 + r() * 420;
			const px = 540 + Math.cos(a) * 190 + Math.cos(a) * v * u + 160 * u;
			const py = 840 + Math.sin(a) * 210 + Math.sin(a) * v * u + 760 * u * u;
			x.save();
			x.translate(px, py);
			x.rotate(u * (r() * 12 - 6) + i);
			x.scale(1, Math.cos(u * (8 + r() * 6) + i));
			x.fillStyle = ['#fbf3df', '#eadfc2', '#4f9a94', '#e9b54e'][i % 4];
			x.fill(poli([[-10 - r() * 9, -6], [8, -8 - r() * 5], [12, 7], [-7, 10]]));
			x.restore();
		}
		x.restore();
	}
	vineta(x, 0.8);
	ruidoEscrito(x, t, roba + 0.01, 0.62, '¡RRRIP!', 760, 330, {tam: 190, giro: -0.12});
}

// ================================================================== 3 · Memo en la luz
/** la sombra de Memo, que hace lo que quiere */
function sombraDeMemo(k: Kit, cam: Camara, px: number, py: number, s: number, sube: number, t: number, mira = 0) {
	const y = lerp(-94, -157, sube) + 1.6 * Math.sin(t * 9) * sube;
	k.S.abre(cam, [px - 60 * s, py - 215 * s, 120 * s, 225 * s], (c) =>
		en(c, px, py, s, (p) => {
			memo(p, {boca: 'cerrada', cabeza: -0.05 + 0.12 * mira + 0.05 * Math.sin(t * 9) * sube, tronco: 0.02, manoI: [lerp(-24, -11, sube), y], manoD: [lerp(24, 11, sube), y], formaI: 'agarra', formaD: 'agarra', giroI: -0.2, giroD: 0.2, encoge: 2 * sube});
			p.save();
			p.translate(0, y + 3);
			p.rotate(0.06 * Math.sin(t * 9) * sube);
			p.scale(1.12, 1.12);
			copa(p);
			p.restore();
		}));
	return k.S;
}
export function toma3(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c3;
	const [sx, sy, sg] = sacude(t, [[E.c3, 14]]);
	const cam = new Camara(560 + sx, 960 + sy, 1.05 + 0.045 * u, sg);
	const f = muro();
	pon(x, cam, f, 0.9);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#7480b8';
	x.fillRect(0, 0, W, H);
	x.restore();
	const d = {x: lerp(330, 590, resorte(u + 0.05, 1.7, 7)) + 6 * tiembla(t, 3, 5), y: 830 + 5 * tiembla(t, 3, 6), rx: 600, ry: 720};
	circulo(x, cam, f, d, 1, '#fff0d2', 0.9);
	// la sombra levanta la copa como campeona... y la esconde cuando él voltea
	const voltea = paso(t, E.c4 - 0.42, E.c4 - 0.3);
	const sube = paso(t, E.porque - 0.18, E.porque + 0.22) * (1 - paso(t, E.c4 - 0.36, E.c4 - 0.16));
	const S = sombraDeMemo(k, cam, 818, 2186, 10.4, sube, t);
	S.sombra(x, 0, 0, '#3a2038', 0.86, 4);
	// Memo, con cara de «yo no hice nada»
	const susto = resorte(u - 0.02, 2.6, 6);
	const abre = k.boca.M(t);
	const lado = -paso(t, E.mi - 0.1, E.mi) * (1 - voltea);
	k.actor(k.A, cam, [-160, 480, 1040, 1500], (c) =>
		en(c, 446, 2390, 11.2, (p) =>
			memo(p, {
				boca: u < 0.1 ? 'o' : 'habla',
				abre,
				animo: -0.15,
				ojos: Math.min(1, parpado(t, 4)),
				cejas: 1.2 + 0.8 * abre,
				mira: [lerp(lerp(-0.55, 0, paso(t, E.c3 + 0.25, E.c3 + 0.4)), 0.95, voltea), lerp(0, -0.3, voltea)],
				encoge: 3.2 * susto,
				manoI: [lerp(-24, -31, susto) - 1.4 * abre, lerp(-92, -117, susto) - 2 * abre],
				manoD: [lerp(24, 31, susto) + 1.4 * abre, lerp(-92, -117, susto) - 2 * abre],
				cabeza: 0.05 * lado + 0.03 * tiembla(t, 5, 4) + 0.06 * voltea,
				brazosAtras: true,
			}),
		), {noche: '#9aa0c6', focos: [{x: 380, y: 860, r: 900, color: '#fff9ea', lleno: 0.55}], borde: [[-5, -2, '#fff6d6', 0.9, 1.2], [4, -1, '#a9d2ea', 0.4, 1]]});
	k.A.pega(x);
	lluvia(x, t, 200, 3, 46, 1.5, 1500, '#fff6e0', 0.36);
	vineta(x, 0.7);
}

// ================================================================== 4 · ¿Fue... Memo?
/** caja de madera con la palabra CAFÉ: es una pista para el final */
function cajaCafe(x: X, cx: number, y: number, w: number, h: number) {
	const r = azar(5);
	for (let i = 0; i < 4; i++) {
		const y0 = y + (i * h) / 4;
		x.fillStyle = ['#b87a48', '#a56a3e', '#c08450', '#9c6238'][i];
		x.fillRect(cx - w / 2, y0, w, h / 4 - 4);
		x.fillStyle = 'rgba(255,226,170,.35)';
		x.fillRect(cx - w / 2, y0, w, 5);
		x.fillStyle = 'rgba(60,20,20,.2)';
		for (let k = 0; k < 5; k++) x.fill(trazo([[cx - w / 2, y0 + 20 + r() * 90], [cx - 60 + r() * 120, y0 + 14 + r() * 96], [cx + w / 2, y0 + 20 + r() * 90]], 3 + r() * 3, 1, 1));
	}
	for (const l of [-1, 1]) {
		const a = cx + l * (w / 2 - 38);
		x.fillStyle = '#8a5430';
		x.fillRect(a - 38, y - 8, 76, h + 8);
		x.fillStyle = 'rgba(255,226,170,.3)';
		x.fillRect(a - 38, y - 8, 6, h);
		x.fillStyle = '#3a2028';
		for (const q of [30, 96, 160]) x.fill(elipse(a, y + q, 6, 6));
	}
	x.fillStyle = 'rgba(52,18,24,.86)';
	x.font = "400 190px 'League Gothic'";
	x.textAlign = 'center';
	x.textBaseline = 'middle';
	x.letterSpacing = '14px';
	x.fillText('CAFÉ', cx + 6, y + 172);
	x.letterSpacing = '0px';
}
export function toma4(x: X, t: number, k: Kit) {
	const {E} = k;
	const u = t - E.c4;
	const [sx, sy, sg] = sacude(t, [[E.fue, 12], [E.memo, 24]]);
	const cam = new Camara(540 + sx, 960 + sy, 1.12 - 0.03 * u, sg);
	const f = muro();
	pon(x, cam, f, 0.9);
	x.save();
	x.globalCompositeOperation = 'multiply';
	x.fillStyle = '#6b78b2';
	x.fillRect(0, 0, W, H);
	x.restore();
	const d = {x: 540 + 7 * tiembla(t, 2.4, 5), y: 800 + 6 * tiembla(t, 2.4, 6), rx: 660, ry: 760};
	circulo(x, cam, f, d, 1, '#ffe9c2', 0.9);
	// Memo se asoma detrás de una caja, ve las letras y se vuelve a esconder
	const asoma = resorte(t - (E.fue + 0.2), 1.6, 6) * (1 - paso(t, E.c5 - 0.2, E.c5 - 0.02));
	const ve = paso(t, E.memo + 0.02, E.memo + 0.1);
	const S = sombraDeMemo(k, cam, 700, 2520 - 120 * asoma, 10.6, 0, t);
	S.sombra(x, 0, 0, '#331b36', 0.6, 5);
	k.actor(k.A, cam, [180, 960, 720, 700], (c) =>
		en(c, 540, lerp(3060, 2700, asoma) + 24 * ve, 9.8, (p) =>
			memo(p, {
				boca: ve > 0.5 ? 'dientes' : 'cerrada',
				ojos: parpado(t, 9),
				cejas: 0.6 + 1.6 * ve,
				mira: [lerp(-0.5, 0.05, ve), lerp(-0.4, -1, ve)],
				encoge: 3 * ve,
				manoI: [-14, -70],
				manoD: [14, -70],
				cabeza: -0.03 + 0.05 * ve + 0.02 * tiembla(t, 6, 4),
			}),
		), {noche: '#b3b2cc', focos: [{x: 540, y: 1300, r: 800, color: '#fff6e2', lleno: 0.5}], borde: [[-4, -3, '#fff2cc', 0.9, 1.2], [4, -3, '#fff2cc', 0.7, 1.2]]});
	k.A.sombra(x, 26, 20, '#2a1630', 0.4, 16);
	k.A.pega(x);
	k.actor(k.B, cam, [60, 1440, 960, 560], (c) => {
		cajaCafe(c, 540, 1500, 700, 520);
		// los dedos agarrados de la orilla
		for (const l of [-1, 1]) for (let i = 0; i < 4; i++) {
			const px = 540 + l * (190 + i * 27);
			const py = 1500 - 26 * asoma + 60 * (1 - asoma);
			c.fillStyle = lineal(c, px - 13, 0, px + 13, 0, [0, '#8a63bf'], [0.5, '#6d4a9c'], [1, '#472c74']);
			c.fill(ruta([[px - 12, py + 4], [px - 9, py - 14], [px + 9, py - 14], [px + 12, py + 4], [px + 11, py + 44], [px, py + 52], [px - 11, py + 44]]));
		}
	}, {noche: '#b3b2cc', focos: [{x: 540, y: 1500, r: 700, color: '#fff2da', lleno: 0.5}], borde: [[0, -4, '#fff2cc', 0.8, 1.2]]});
	k.B.sombra(x, 20, 10, '#2a1630', 0.5, 18);
	k.B.pega(x);
	vineta(x, 0.8);
	tecleado(x, t, E.c4 + 0.02, E.c5, 'CASO 4: LA COPA DEL MUNDO', 540, 258, {tam: 56, centro: true, dura: 0.75});
	grande(x, t, E.fue - 0.02, E.c5, '¿FUE…', 540, 478, {tam: 270, ancho: 560, tiembla: 9 * golpe(t, E.fue, 0.15)});
	grande(x, t, E.memo - 0.05, E.c5, 'MEMO?', 540, 838, {tam: 470, ancho: 940, oro: true, tiembla: 14 * golpe(t, E.memo, 0.18)});
}
void con;
void elipse;
void radial;
void ruta;
void alumbra;
