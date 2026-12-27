import {Hoja, orilla, type X} from '../cine/pincel';
import {dedos, type PoseW, wilfi} from './wilfi';
const POSES: PoseW[] = [
	{abre: 0.5, animo: 0.9, manoD: [30, -78], formaD: 'abierta', giroD: 0.2},
	{abre: 0.9, animo: -0.4, labios: 'grito', ojos: 1.2, pupila: 0.55, ceja: [2.4, -0.9], manoI: [-19, -150], manoD: [19, -150], formaI: 'ninguna', formaD: 'ninguna', encoge: 7, cuello: [0, 5], pieI: [-9, 2, 0.5], pieD: [12, -6, -0.6], sudor: 1, senal: 0.3, antena: '#ff5a6a'},
	{labios: 'mueca', ceja: [1, -0.8], pupila: 0.7, mira: [0.6, 0.9], sudor: 0.8, manoI: [-19, -150], manoD: [30, -96], formaI: 'ninguna', formaD: 'palma', frenteD: true, kManos: 1.25, encoge: 5, pieI: [-9, 2, 0.4], pieD: [8, 0, -0.3]},
	{enOjos: 'oro', abre: 0.9, animo: 1, ceja: [2, 0], manoI: [-31, -112], manoD: [31, -112], formaI: 'abierta', formaD: 'abierta', cadera: [0, 22], pieI: [-17, 4, -0.3], pieD: [17, 4, 0.3], suela: 1, kPies: 1.3, antena: '#ffd23f'},
	{animo: -0.9, ceja: [-0.4, -1], ojos: 0.72, mira: [0, 0.7], cabeza: 0.1, manoI: [-21, -36], manoD: [21, -36], encoge: -3, senal: 0.25, pelo: [2, 6]},
	{enOjos: 'mareo', labios: 'ola', cabeza: -0.14, manoI: [-30, -52], manoD: [30, -50], pieI: [-13, 0, 0], pieD: [13, 0, 0], cadera: [3, 2]},
];
export function pinta(x: X, t: number) {
	x.fillStyle = '#251a63';
	x.fillRect(0, 0, 1080, 1920);
	const q = POSES[Math.floor(t) % POSES.length];
	const h = new Hoja(1080, 1920);
	h.x.translate(540, 1500);
	h.x.scale(8.2, 8.2);
	wilfi(h.x, {...q, t});
	h.x.setTransform(1, 0, 0, 1, 0, 0);
	orilla(h, -10, -4, '#46d8ff', 0.55, 5);
	orilla(h, 10, -3, '#ff4fb8', 0.6, 5);
	x.drawImage(h.c, 0, 0);
	if (Math.floor(t) === 1 || Math.floor(t) === 2) {
		x.save();
		x.fillStyle = '#8d98c8';
		x.fillRect(0, 1500 - 154 * 8.2, 1080, 9 * 8.2);
		for (const l of [-1, 1] as const) {
			if (l === 1 && Math.floor(t) === 2) continue;
			x.save();
			x.translate(540 + l * 19 * 8.2, 1500 - 154 * 8.2);
			x.scale(8.2, 8.2);
			dedos(x, l, Math.floor(t) === 2 ? [0, 0, 0.8, 1] : [0, 0, 0, 0], 0.6, 1.1);
			x.restore();
		}
		x.restore();
	}
}
