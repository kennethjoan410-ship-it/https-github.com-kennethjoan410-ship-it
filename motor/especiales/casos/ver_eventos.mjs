// Escribe en pantalla el segundo exacto de cada cosa que pasa en un caso y de cada pisada (lo usan la música y la mezcla).
//   node ver_eventos.mjs caso1
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const caso = process.argv[2] ?? 'caso1';
const T = JSON.parse(fs.readFileSync(path.join(AQUI, `../../public/reel/casos/${caso}/tiempos.json`), 'utf8'));
const FUENTE = {caso1: '../../src/casos/eventos.ts'}[caso];
if (!FUENTE) throw new Error(`falta decir de dónde salen los tiempos de ${caso}`);
const r = await build({entryPoints: [path.join(AQUI, FUENTE)], bundle: true, write: false, format: 'esm', platform: 'node'});
const M = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const E = M.sacarEventos(T);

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
const r3 = (x) => +x.toFixed(3);

if (caso === 'caso1') {
	E.vuelan = M.seVan(E).map(r3).sort((a, b) => a - b); // las quince joyas
	E.pedal = M.PISADAS(E).map(r3); // la máquina de niebla
	E.tachas = [...M.pasaEn(E).slice(0, 6).map((t) => r3(t + 0.02)), r3(E.queda - 0.1)]; // a nadie le queda el zapato
	E.lamparas = M.PRENDE(E).map(r3);
	// lo demás, con los mismos números que usan las escenas
	E.capa = E.ano - 0.08; // abre la capa
	E.interroga = E.rostro; // tiembla el signo de pregunta…
	E.sale = E.yo - 0.26; // …y sale Memo
	E.cae = E.roto + 0.06; // el pedazo de vidrio
	E.toca = E.enUn + 0.02;
	E.abre = E.paraguas - 0.02;
	E.llueve = E.hueco - 0.08;
	E.sube = E.brinco - 0.16; // la escalera
	E.vuela = E.brinco + 0.12;
	E.pum = E.muro - 0.02;
	E.rejas = E.carcel;
	E.aprieta = E.suscribanse + 0.34;
	E.vuelve = E.fin - 0.3; // ya se ve otra vez el principio
	E.pisadas = {
		pista: pisadas(E.c4 - 0.1, E.c4 + 0.42, [-0.35, -0.5], [0.52, -0.5], 0.34),
		vecino: pisadas(E.psst + 0.24, E.novia - 0.08, [0.74, -1.0], [0.36, 0.2], 0.24),
		muelle: pisadas(E.c12 - 0.1, E.escondia + 0.62, [-1.9, 0.5], [-0.6, 0.5], 0.3),
		ladron: pisadas(E.c13b - 0.1, E.escalera - 0.12, [-1.75, 0.55], [-0.2, 0.55], 0.46),
	};
}
console.log(JSON.stringify(E, (k, v) => (typeof v === 'number' ? r3(v) : v), 1));
