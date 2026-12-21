import type {Escena, Palabra, PropsReel} from './tipos';
import {FPS} from './util';

/** Reel de muestra (sin voz real) para ver el estudio de Remotion o probar cambios rápido. */
const frases: [string, string, string | null, string, string][] = [
	['¿Sabías que tu *celular* tiene más poder que la NASA en 1969?', 'DATO CURIOSO', 'celular', '#4FC6FF', 'saludo'],
	['La computadora del Apolo tenía *4 KB* de memoria.', '4 KB', 'cohete', '#FF8A3D', 'senala'],
	['Hoy un celular normal tiene *millones* de veces más.', 'MILLONES', 'grafica', '#3EE07B', 'senala'],
	['¿Qué otro dato quieres? *¡Comenta!*', 'COMENTA', 'pregunta', '#B57BFF', 'brazos'],
];

export function demo(): PropsReel {
	const escenas: Escena[] = [];
	const palabras: Palabra[] = [];
	let t = 0.35;
	frases.forEach(([texto, titular, icono, color, gesto], i) => {
		const ws = texto.split(/\s+/);
		const vozInicio = t;
		ws.forEach((w) => {
			const enfasis = w.includes('*');
			const limpio = w.replace(/\*/g, '');
			const d = 0.12 + limpio.length * 0.045;
			palabras.push({texto: limpio, inicio: t, fin: t + d, escena: i, enfasis});
			t += d + 0.04;
		});
		escenas.push({
			inicio: i === 0 ? 0 : vozInicio - 0.15,
			fin: 0,
			vozInicio,
			vozFin: t,
			texto,
			titular,
			imagen: null,
			icono,
			dato: titular,
			color,
			gesto: gesto as Escena['gesto'],
		});
		t += 0.3;
	});
	escenas.forEach((e, i) => (e.fin = escenas[i + 1] ? escenas[i + 1].inicio : t + 1));
	const duracion = t + 1.2;
	const n = Math.ceil(duracion * FPS);
	const boca = Array.from({length: n}, (_, f) => {
		const s = f / FPS;
		const hablando = palabras.some((p) => s >= p.inicio && s <= p.fin);
		return hablando ? Math.round((0.35 + 0.35 * Math.abs(Math.sin(s * 17))) * 100) / 100 : 0;
	});
	return {duracion, paleta: 'dia', escenas, palabras, boca, semilla: 7};
}
