// Escribe en pantalla el segundo exacto de cada cosa que pasa en un caso y de cada pisada (lo usan la música y la mezcla).
//   node ver_eventos.mjs caso1
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const caso = process.argv[2] ?? 'caso1';
const T = JSON.parse(fs.readFileSync(path.join(AQUI, `../../public/reel/casos/${caso}/tiempos.json`), 'utf8'));
const FUENTE = {caso1: '../../src/casos/eventos.ts', caso2: '../../src/casos/caso2/eventos.ts'}[caso];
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
if (caso === 'caso2') {
	E.flashes = M.FLASHES(E).map(r3); // las fotos que se imagina el guardia
	E.saltos = M.SALTOS(E).map(r3); // el vidrio baja por la escalera
	E.jala = M.JALA(E).map(r3); // jalones a la puerta trabada…
	E.truena = r3(M.TRUENA(E)); // …y se queda con la perilla en la mano
	E.lamparas = M.PRENDE(E).map(r3);
	E.asoma = M.ASOMA(E).map(r3); // ella levanta la tapa del baúl
	E.aterriza = r3(E.paris + 0.38); // el Inspector toca el piso
	E.despierta = r3(E.cuenta - 0.1); // el guardia abre los ojos
	E.telon = r3(E.pablo - 0.1);
	E.voltea = r3(E.pinto - 0.06); // el lienzo
	E.bata = r3(E.vender - 0.12); // abre la bata
	E.mascara = r3(E.peruggia - 0.2); // se le cae el signo de pregunta
	E.pone = r3(E.vidrio2 + 0.16); // el vidrio queda en su lugar
	E.toca = r3(E.protegia - 0.14); // ella toca por dentro
	E.huye = r3(E.tenia - 0.12); // salta del baúl
	E.abre = r3(E.baul - 0.27); // se abre el baúl
	E.toc = [r3(E.camisa - 0.02), r3(E.camisa + 0.22)]; // la camisa suena hueca
	E.enrolla = r3(E.eh + 0.1); // la camisa sube como persiana
	E.aprieta = r3(E.sus1 + 0.34);
	E.vuelve = r3(E.fin - 0.3); // ya se ve otra vez el principio
	const [l0, l1] = M.LADRON(E);
	const [m0, m1] = M.LIMPIA(E);
	E.pisadas = {
		ladron: pisadas(l0, l1, [0.25, -0.62], [2.45, -0.55], 0.34),
		limpia: pisadas(m0, m1, [-0.42, -0.72], [2.5, -0.6], 0.3),
		corre: pisadas(E.cuenta - 0.5, E.cuenta + 0.1, [2.4, -0.1], [0.86, -0.1], 0.5),
		plomero: pisadas(E.yUn - 0.12, E.plomero - 0.02, [5.6, -0.4], [4.5, -0.4], 0.4),
		escapa: pisadas(E.trabajaba + 0.1, E.c9 + 0.1, [3.32, -1.6], [2.05, -1.6], 0.3),
	};
}
console.log(JSON.stringify(E, (k, v) => (typeof v === 'number' ? r3(v) : v), 1));
