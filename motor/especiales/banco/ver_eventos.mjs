// Escribe en pantalla el segundo exacto de cada cosa que pasa en el video y de cada pisada (lo usan la música y la mezcla).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(AQUI, '../../public/reel/banco/tiempos.json'), 'utf8'));
const r = await build({entryPoints: [path.join(AQUI, '../../src/banco/eventos.ts')], bundle: true, write: false, format: 'esm', platform: 'node'});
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
const X4 = 2.14;
E.pisadas = {
	cola: pisadas(E.joven + 0.12, E.joven + 1.5, [0, 2.5], [-1.7, 1.7]),
	puntas: pisadas(E.c2 - 0.04, E.vea - 0.2, [1.35, 2.6], [-0.12, 2.6], 0.3),
	boveda: pisadas(E.agarra + 0.2, E.agarra + 1.2, [X4, -3.75], [-1.6, -2.2], 0.55, 0.12).filter((t) => t < E.c5),
	calle: pisadas(E.c5 - 0.05, E.c5 + 1.25, [-1.3, -1.1], [1.5, 0.3], 0.56, 0.16),
	goyo: pisadas(E.dinero - 0.6, E.dinero + 0.08, [-0.9, 0.5], [0.22, 0.62], 0.36),
	huye: pisadas(E.nosirve + 0.3, E.nosirve + 1.1, [1.5, 0.3], [4.6, 0.8], 0.55, 0.14).filter((t) => t < E.c6),
	paz: pisadas(E.ladra - 0.35, E.hola - 0.02, [3.1, -0.35], [1.42, -0.25], 0.5),
};
E.puntos = [E.camaras - 0.12, E.nosuena + 0.12, E.esperar + 0.12, E.nosirve + 0.02, E.memo + 0.1];
console.log(JSON.stringify(E, null, 1));
