// Varias fotos de distintas escenas con un solo empaquetado: node fotos.mjs <trabajos.json>
// trabajos.json = [{"comp": "CarcelFichas", "frame": 0, "props": {}, "salida": "/ruta/x.png", "escala": 1}, ...]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const MOTOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const trabajos = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.join(MOTOR, 'src/carcel/entrada.tsx'), publicDir: path.join(MOTOR, 'public')});
const t1 = Date.now();
const chromiumOptions = {gl: 'swangle'};
const nav = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell', chromiumOptions, logLevel: 'error'});
let sig = 0;
await Promise.all(
	Array.from({length: Math.min(3, trabajos.length)}, async () => {
		while (sig < trabajos.length) {
			const j = trabajos[sig++];
			const inputProps = j.props ?? {};
			const composition = await selectComposition({serveUrl, id: j.comp, inputProps, puppeteerInstance: nav, chromiumOptions, logLevel: 'error'});
			const png = j.salida.endsWith('.png');
			await renderStill({
				composition, serveUrl, frame: j.frame ?? 0, inputProps, output: j.salida, imageFormat: png ? 'png' : 'jpeg', ...(png ? {} : {jpegQuality: 92}),
				scale: j.escala ?? 1, puppeteerInstance: nav, chromiumOptions, timeoutInMilliseconds: 120000, logLevel: 'error',
				onBrowserLog: (l) => { if (l.type === 'error') console.log('navegador:', l.text.slice(0, 700)); },
			});
		}
	}),
);
await nav.close({silent: true});
console.log(`paquete ${((t1 - t0) / 1000).toFixed(1)}s, fotos ${((Date.now() - t1) / 1000).toFixed(1)}s`);
