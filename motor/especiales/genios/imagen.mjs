// Imagen de presentación: los dos personajes en varias poses, con sus poderes.
//   node imagen.mjs <salida.jpg> [escala]
import fs from 'node:fs';
import {createCanvas} from '@napi-rs/canvas';
import {cargaFondos} from './base.mjs';
import {pincel, trazo, TINTA} from '../../src/dibujo/tinta.mjs';
import {Actor, conLuz, corre, pose} from '../../src/dibujo/actor.mjs';
import {estallido, onda, rafagas, rayo, aura, semitono, manzana, polvo} from '../../src/dibujo/efectos.mjs';
import {prisma, reloj, malla} from '../../src/dibujo/cosas.mjs';
import {letrero} from '../../src/dibujo/letras.mjs';

const [sale, k = '1.5'] = process.argv.slice(2), K = +k, W = 1080, H = 1920;
const F = await cargaFondos(), c = createCanvas(W * K, H * K), x = c.getContext('2d');
pincel.toma = 1; pincel.tiembla = 1.1; pincel.luz = [-0.55, -0.83]; pincel.tinta = TINTA;
x.setTransform(K, 0, 0, K, 0, 0);
const ORO = {tinte: [['#ffb14a', 0.08]], bordes: [{color: '#fff2c0', dx: -7 * K, dy: 1.5 * K, a: 0.9}]}, NOCHE = {tinte: [['#2c3fb8', 0.1]], bordes: [{color: '#c9fbff', dx: 7 * K, dy: 1.5 * K, a: 0.9}]};
const LUNA = {color: '#d3e2ff', sombra: '#8ea6e4', tinta: '#2b3a78'};
const figura = (tipo, p, X, Y, z, luz, o = {}) => {
	const A = new Actor(tipo, [[0, {p, x: 0, y: o.y || 0, g: o.g || 0, d: o.d}]], {vivo: 0, parpadea: false});
	x.save(); x.translate(X, Y); x.scale(z, z); pincel.grosor = Math.pow(z, -0.34);
	A.sombra(x, 0); if (o.polvo) polvo(x, ...o.polvo);
	conLuz(x, W * K, H * K, (y) => A.dibuja(y, 0, {viento: o.viento || [0, 0]}), luz);
	x.restore(); pincel.grosor = 1;
	return (parte, extra) => { const q = A.lugar(0, parte, extra); return [X + q[0] * z, Y + q[1] * z]; };
};
const poder = (txt, X, Y, tam = 58) => letrero(x, txt, X, Y, {tam, color: '#ffffff', abajo: '#ffffff', filo: null, hondo: 8, brinca: 0.03, giro: -0.03});
const A = [-10, 1012], B = [W + 10, 908];

// ---------------------------------------------------------------- arriba: Newton
x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(...B); x.lineTo(...A); x.closePath(); x.clip();
x.drawImage(F.newton, 690, 1180, 1290, 1230, 0, 0, W, 1030);
x.fillStyle = 'rgba(255,170,70,.10)'; x.fillRect(0, 0, W, H);
rafagas(x, W, H, 540, 470, 1, {color: '#fff6cf', a: 0.4, dentro: 420, n: 70, ancho: 24});
aura(x, 540, 900, 760, 330, 1, {fuerza: 1, a: 0.42, sem: 4});
figura('newton', corre(0.36), 178, 868, 0.56, ORO, {viento: [-46, 0]});
figura('newton', pose('patada', {lean: -0.56}), 850, 846, 0.56, ORO, {viento: [-30, -8]});
const n = figura('newton', 'cielo', 520, 926, 0.82, ORO), dedo = n('manoL', 92);
for (const r of [0.2, 0.42]) onda(x, ...dedo, r, {r: 190, grosor: 26, color: '#fff3b8', borde: '#f0a020', doble: false});
manzana(x, dedo[0] + 6, dedo[1] - 66, {esc: 0.95, giro: 0.12});
prisma(x, 876, 292, {esc: 0.78, rayo: 120, largo: 150, abre: 130}); poder('LUZ', 880, 400);
poder('GRAVEDAD', 800, 78, 62);
x.restore();

// ---------------------------------------------------------------- abajo: Einstein
x.save(); x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.clip();
x.drawImage(F.einstein, 640, 1010, 1240, 1240, 0, 890, W, 1080);
rafagas(x, W, H, 540, 1420, 2, {color: '#d8f8ff', a: 0.4, dentro: 420, n: 70, ancho: 24});
aura(x, 548, 1856, 760, 330, 2, {fuerza: 1, a: 0.4, sem: 9, colores: ['#25a9ec', '#d2fbff']});
figura('einstein', pose('gancho', {frente: 'L'}), 214, 1838, 0.6, NOCHE, {d: 1, viento: [-20, 20]});
figura('einstein', corre(0.86, {zancada: 145}), 886, 1836, 0.6, NOCHE, {viento: [52, 0]});
figura('einstein', pose('risa', {manoC: [20, 100], manoL: [150, -60], formaC: 'relajada', formaL: 'senala', cara: {feliz: false, abre: 1, enojo: 0.2, sonrisa: 0.9, bocaAbre: 0.6, bocaAncho: 46, cejas: 0.5}}), 556, 1890, 0.79, NOCHE);
reloj(x, 922, 1130, {esc: 0.8, giro: 0.14, hora: 0.12}); poder('TIEMPO LENTO', 916, 1270, 45);
malla(x, 676, 1112, {esc: 0.6}); poder('ESPACIO CURVO', 652, 1220, 45);
x.restore();

// ---------------------------------------------------------------- la división y los nombres
semitono(x, W, H, {a: 0.14, desde: 0.75});
trazo(x, [A, B], {grosor: 50, puntas: [1, 1], tiemble: 0}); trazo(x, [A, B], {grosor: 22, color: '#fff', puntas: [1, 1], tiemble: 0});
rayo(x, A, B, 1, {grosor: 15, sem: 4, quiebra: 0.028, ramas: 3});
const nombre = (t, anos, X, Y, color, abajo, tam) => { letrero(x, t, X, Y, {tam, giro: -0.07, color, abajo, hondo: 18, brinca: 0.03, sem: 3}); letrero(x, anos, X - 4, Y + 106, {tam: 58, giro: -0.07, color: '#fff', abajo: '#fff', filo: null, hondo: 8, brinca: 0, fuente: 'InterNegra'}); };
nombre('NEWTON', '1643 – 1727', 272, 124, '#ffe07a', '#ff9d2b', 176);
nombre('EINSTEIN', '1879 – 1955', 258, 1144, '#d6fcff', '#35bdf0', 150);
fs.writeFileSync(sale, c.toBuffer('image/jpeg', 92));
console.log('listo', sale, (fs.statSync(sale).size / 1e6).toFixed(2) + ' MB');
