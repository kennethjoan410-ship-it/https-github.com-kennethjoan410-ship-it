// Escribe en pantalla el segundo exacto de cada cosa que pasa en el video y de cada pisada (lo usan la música y la mezcla).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(AQUI, '../../public/reel/carcel/tiempos.json'), 'utf8'));
const r = await build({entryPoints: [path.join(AQUI, '../../src/carcel/eventos.ts')], bundle: true, write: false, format: 'esm', platform: 'node'});
const {sacarEventos} = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const E = sacarEventos(T);

/** segundos en que un pie toca el piso (la misma cuenta que hace actuar.ts al caminar) */
function pisadas(t0, t1, de, a, paso = 0.34, s = 0.18) {
	const largo = Math.hypot(a[0] - de[0], a[1] - de[1]);
	const n = Math.max(2, Math.round(largo / paso));
	const av = (k) => (k < s ? (k * k) / (2 * s * (1 - s)) : k > 1 - s ? 1 - ((1 - k) * (1 - k)) / (2 * s * (1 - s)) : (k - s / 2) / (1 - s));
	return Array.from({length: n}, (_, i) => {
		let lo = 0, hi = 1;
		for (let j = 0; j < 40; j++) {
			const m = (lo + hi) / 2;
			if (av(m) < (i + 1) / n) lo = m;
			else hi = m;
		}
		return +(t0 + hi * (t1 - t0)).toFixed(3);
	});
}
const cada = (n, f) => Array.from({length: n}, (_, i) => +f(i).toFixed(3));

// ---- la utilería (los mismos números que usan las escenas)
E.yoyo = cada(5, (i) => E.jala + 0.86 * i); // la bufanda sube a Memo
E.cabeza = E.dos + 0.66; // se cae la cabeza de almohada
E.agarra = E.una - 0.06;
E.frena = E.paso2 + 2.02; // el camión
E.para = E.frena + 0.46;
E.pega = E.shh - 0.04; // la ventosa
E.salta = E.callate + 0.02; // se le sale el corazón
E.atrapa = E.corazon2 + 0.34;
E.ritmo = 0.6; // cada cuánto late
E.late = cada(12, (i) => E.oigo + 0.6 * i).filter((t) => t < E.camion + 0.1);
E.lanza = E.perros + 0.3; // avienta el hueso
E.saltos = [E.hay - 0.04, ...cada(5, (i) => E.gansos - 0.2 + 0.08 * i)]; // brincan los gansos (0.36 s en el aire)
E.marcha = E.brasil - 0.1;
E.alto = E.verdad - 0.12;
E.pasoGanso = 0.5 / 1.55;
E.huye = E.ay1 - 0.12;
E.tira = E.zapato - 0.06; // le arrancan el zapato
E.brinca = E.nadando + 0.24;
E.aterriza = E.c6 + 0.1;
E.jalones = cada(9, (i) => E.vuelven + 0.04 + ((E.ano + 0.12 - E.vuelven - 0.04) * i) / 8);
E.sella = E.cinco + 0.02;
E.reja = E.mas + 0.04;
E.vuelve = E.fin - 0.3; // ya se ve otra vez el principio
E.puntos = [E.dia, E.camion, E.zapato + 0.12, E.logro, E.ano]; // la cárcel gana
E.pisadas = {
	huyeCelda: pisadas(E.jiji + 0.2, E.jiji + 0.66, [0.46, 0.75], [-2.3, 1.5], 0.55, 0.12),
	rejas: [...pisadas(E.uno - 0.34, E.uno - 0.02, [1.24, -2.0], [0.92, -0.42], 0.42, 0.12), ...pisadas(E.dos + 0.02, E.dos + 0.5, [0.92, -0.42], [-0.28, 0.02], 0.42)],
	latido: pisadas(E.frena + 0.02, E.pega - 0.02, [2.8, 0.95], [0.98, 0.85], 0.46, 0.16),
	puntas: pisadas(E.c4 - 0.1, E.nohay - 0.16, [-2.05, 0.75], [0.02, 0.7], 0.32, 0.1).filter((t) => t > E.c4),
	gansos: cada(6, (i) => E.marcha + E.pasoGanso * i).filter((t) => t < E.alto + 0.05),
	corre: pisadas(E.huye, E.c5 + 0.12, [3.1, 0.75], [-0.7, 0.9], 0.375, 0.06).filter((t) => t < E.c5),
};
console.log(JSON.stringify(E, null, 1));
