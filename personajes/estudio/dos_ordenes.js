#!/usr/bin/env node
/*
  Comprueba que cada escena salga igual sin importar cuál se dibujó antes.
  Un video se exporta por pedazos y cada navegador dibuja escenas salteadas: si una le «hereda» la luz a la otra, el color brinca en la unión.

  uso:  node personajes/estudio/dos_ordenes.js <carpeta del video> "1.5,12.3,30" [parámetros]
        node personajes/estudio/dos_ordenes.js videos/susto "15.5,19.6,28.4,42.8,51" "w=360"

  Dibuja esos segundos en una página de ida, en otra de vuelta y cada uno en su propia página, y compara las imágenes. Lo correcto es diferencia 0.
  Conviene un segundo por escena (todas, sin saltarse ninguna) y tamaño chico (w=360) para que sea rápido. Necesita Playwright con Chromium.
  Ojo: si una escena solo cambia respecto a una página recién abierta, de ida y de vuelta puede salir igual; por eso cada segundo
  se dibuja también en una página nueva.
*/
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..', '..');
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
	'.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.otf': 'font/otf', '.ttf': 'font/ttf', '.wasm': 'application/wasm'};

const servidor = http.createServer((q, r) => {
	const ruta = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname));
	if (!ruta.startsWith(RAIZ + path.sep) || !fs.existsSync(ruta) || fs.statSync(ruta).isDirectory()) {
		r.writeHead(404);
		return r.end();
	}
	r.writeHead(200, {'content-type': TIPOS[path.extname(ruta).toLowerCase()] || 'application/octet-stream'});
	fs.createReadStream(ruta).pipe(r);
});

// dibuja los segundos en ese orden y guarda los colores de cada imagen
async function dibujar(nav, url, segundos) {
	const pag = await nav.newPage({viewport: {width: 540, height: 960}});
	pag.on('pageerror', (e) => console.error('  error en la página:', e.message));
	await pag.goto(url);
	await pag.waitForFunction('window.ready===true', null, {timeout: 180000});
	const fotos = new Map();
	for (const t of segundos) {
		fotos.set(t, Buffer.from(await pag.evaluate(async (t) => {
			await window.renderAt(t);
			const c = document.getElementById('c');
			const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
			let s = '';
			for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode(...d.subarray(i, i + 32768));
			return btoa(s);
		}, t), 'base64'));
	}
	await pag.close();
	return fotos;
}

(async () => {
	const [carpeta, lista, extra = ''] = process.argv.slice(2);
	if (!lista) throw new Error('uso: node personajes/estudio/dos_ordenes.js <carpeta> "1.5,12.3,30" [parámetros]');
	const segundos = lista.split(',').map(Number);
	const {chromium} = require('playwright');
	await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
	const url = `http://127.0.0.1:${servidor.address().port}/${carpeta}/index.html?cap${extra ? '&' + extra : ''}`;
	const nav = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']});
	const [ida, vuelta] = await Promise.all([dibujar(nav, url, segundos), dibujar(nav, url, [...segundos].reverse())]);
	const sola = new Map();
	for (const t of segundos) sola.set(t, (await dibujar(nav, url, [t])).get(t));
	let malos = 0;
	for (const t of segundos) {
		const a = sola.get(t);
		let media = 0;
		let peor = 0;
		for (const b of [ida.get(t), vuelta.get(t)]) {
			let suma = 0;
			for (let i = 0; i < a.length; i++) {
				const d = Math.abs(a[i] - b[i]);
				suma += d;
				if (d > peor) peor = d;
			}
			media = Math.max(media, suma / a.length);
		}
		if (media > 0.1) malos++;
		console.log(`${t} s: diferencia ${media.toFixed(2)} (la más grande, ${peor})${media > 0.1 ? '   <<<' : ''}`);
	}
	console.log(malos ? `${malos} escenas cambian según lo que se dibujó antes.` : 'Todas salen igual, sin importar qué se dibujó antes.');
	await nav.close();
	servidor.close();
	process.exitCode = malos ? 1 : 0;
})().catch((e) => {
	console.error(e.message);
	process.exit(1);
});
