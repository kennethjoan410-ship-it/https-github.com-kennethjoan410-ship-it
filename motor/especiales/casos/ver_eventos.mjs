// Escribe en pantalla el segundo exacto de cada cosa que pasa en un caso y de cada pisada (lo usan la música y la mezcla).
//   node ver_eventos.mjs caso1
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const caso = process.argv[2] ?? 'caso1';
const T = JSON.parse(fs.readFileSync(path.join(AQUI, `../../public/reel/casos/${caso}/tiempos.json`), 'utf8'));
const FUENTE = {caso1: '../../src/casos/eventos.ts', caso2: '../../src/casos/caso2/eventos.ts', caso3: '../../src/casos/caso3/eventos.ts', caso4: '../../src/casos/caso4/momentos.ts', hackeo: '../../src/casos/hackeo/eventos.ts'}[caso];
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
if (caso === 'caso3') {
	const par = (x) => x.map(r3);
	E.azota = r3(M.AZOTA(E)); // el billete contra el mostrador
	E.sella = r3(M.SELLA(E));
	E.sube = r3(M.SUBE(E)); // sale por la alcantarilla…
	E.tapa = r3(M.TAPA(E)); // …y se le cae la tapa del sombrero
	E.escupe = par(M.ESCUPE(E)); // la imprenta
	E.plaf = r3(M.PLAF(E)); // el billete se estampa en la pantalla
	E.cae = par(M.CAE(E)); // la bola de helado
	E.avion = par(M.AVION(E)); // se dobla… y le pega en la nariz
	E.letras = par(M.LETRAS(E)); // se ponen rojas… y brincan a su lugar
	E.compras = par(M.COMPRAS(E));
	E.tong = r3(M.TONG(E)); // el farol
	E.corre = par(M.CORRE(E)); // diez años
	E.anuales = Array.from({length: 10}, (_, i) => {
		let [lo, hi] = M.CORRE(E);
		for (let j = 0; j < 40; j++) M.aniosEn((lo + hi) / 2, E) < i + 1 - 1e-6 ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2);
		return r3(hi);
	});
	E.lamparas = par(M.PRENDE(E));
	E.escarba = par(M.ESCARBA(E));
	E.hallan1 = r3(M.HALLAN(E));
	E.asoma = r3(M.ASOMA(E));
	E.toca = par(M.TOCA(E)); // la puerta
	E.abre = r3(M.ABRE(E));
	E.clin = r3(M.CLIN(E)); // la caja de la tienda
	E.aureola = r3(M.AUREOLA(E));
	E.mazo = par(M.MAZO(E));
	E.saca = r3(M.SACA(E));
	E.desmayo = par(M.DESMAYO(E));
	E.flashes = par(M.FLASHES(E));
	E.llega = r3(E.pelicula + 0.1); // posan en la alfombra
	E.gana1 = r3(M.GANA(E)); // se vence la balanza
	E.tijera = r3(M.TIJERA(E));
	E.ensena = r3(M.ENSENA(E));
	E.huye = r3(E.sus2 - 0.04);
	E.aprieta = r3(E.sus1 + 0.34);
	E.vuelve = r3(E.fin - 0.3); // ya se ve otra vez el principio
	const s0 = M.ESCARBA(E)[0] - 0.14;
	const nino = (x, z, atraso) => pisadas(E.c10 - 0.1 + atraso, s0 + atraso, [x - 2.6, z + 0.3], [x, z]);
	const abre = M.ABRE(E);
	/** pies que suben y bajan en el sitio del dibujo: un golpe cada media vuelta, solo mientras avanza */
	const trota = (t0, t1, v) => {
		const r = [];
		for (let k = Math.ceil((t0 * v - Math.PI / 2) / Math.PI); (Math.PI / 2 + k * Math.PI) / v < t1; k++) r.push(r3((Math.PI / 2 + k * Math.PI) / v));
		return r;
	};
	const s = M.COMPRAS(E);
	E.pisadas = {
		ninos: [nino(0, 0.1, 0), nino(1.64, -0.05, 0.1), nino(0.52, 0.5, 0.18)].flat().filter((t) => t > E.c10).sort((a, b) => a - b),
		abuelito: pisadas(abre + 0.12, abre + 0.62, [0, -1.95], [0, -0.1], 0.3),
		estreno: pisadas(E.c16 - 0.4, E.llega - 0.02, [-0.36, -0.9], [-0.36, 0.55], 0.24).filter((t) => t > E.c16),
		// el misterioso, de tienda en tienda; y el Inspector, de espaldas
		embozado: [trota(E.c7, s[0] - 0.16, 26), trota(s[0] + 0.16, s[1] - 0.16, 26), trota(s[1] + 0.16, s[2] - 0.16, 26), trota(s[2] + 0.16, s[3] - 0.16, 26)].flat(),
		espaldas: trota(E.c7 + 0.2, M.TONG(E) - 0.03, 17),
		memo: pisadas(E.huye + 0.12, E.c21 - 0.02, [-5.0, 0.62], [-2.9, 0.9]),
		niebla: pisadas(E.huye + 0.4, E.c21 + 0.1, [-4.14, 0.9], [-2.3, 0.7]).filter((t) => t < E.c21),
		heladero: pisadas(E.huye + 0.5, E.c21 + 0.1, [-5.86, -0.25], [-4.3, 0.4]).filter((t) => t < E.c21),
	};
}
if (caso === 'caso4' || caso === 'hackeo') Object.assign(E, M.momentos(E));
console.log(JSON.stringify(E, (k, v) => (typeof v === 'number' ? r3(v) : v), 1));
