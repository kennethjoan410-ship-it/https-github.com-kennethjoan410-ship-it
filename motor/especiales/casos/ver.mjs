// Fotos rápidas para revisar: node ver.mjs <comp> <trabajos.json> <salida.jpg> [escala] [columnas]
// trabajos.json = [{"frame": 30, "props": {...}}, ...]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MOTOR = path.resolve(AQUI, '../..');
const [comp, trabajosRuta, salida, escala = '0.4', columnas = '6'] = process.argv.slice(2);
const trabajos = JSON.parse(fs.readFileSync(trabajosRuta, 'utf8'));
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.join(MOTOR, 'src/casos/entrada.tsx'), publicDir: path.join(MOTOR, 'public'), symlinkPublicDir: true});
const t1 = Date.now();
const chromiumOptions = {gl: 'swangle'};
const nav = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell', chromiumOptions});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ver-'));
const meta = await selectComposition({serveUrl, id: comp, inputProps: trabajos[0].props ?? {}, puppeteerInstance: nav, chromiumOptions});
let sig = 0;
const tiempos = [];
await Promise.all(
	Array.from({length: Math.min(4, trabajos.length)}, async () => {
		while (sig < trabajos.length) {
			const i = sig++;
			const a = Date.now();
			await renderStill({
				composition: {...meta, props: {...meta.props, ...(trabajos[i].props ?? {})}},
				serveUrl, frame: trabajos[i].frame, inputProps: trabajos[i].props ?? {}, output: path.join(tmp, `${String(i).padStart(3, '0')}.jpeg`),
				imageFormat: 'jpeg', jpegQuality: 90, scale: Number(escala), puppeteerInstance: nav, chromiumOptions, timeoutInMilliseconds: 120000,
				onBrowserLog: (l) => { if (l.type === 'error') console.log('navegador:', l.text.slice(0, 600)); },
			});
			tiempos.push(Date.now() - a);
		}
	}),
);
await nav.close({silent: true});
fs.rmSync(serveUrl, {recursive: true, force: true}); // solo el paquete temporal: la carpeta public es un enlace
const c = Math.min(Number(columnas), trabajos.length);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, '%03d.jpeg'), '-vf', `tile=${c}x${Math.ceil(trabajos.length / c)}:padding=6`, '-frames:v', '1', '-q:v', '3', salida]);
fs.rmSync(tmp, {recursive: true, force: true});
console.log(`paquete ${((t1 - t0) / 1000).toFixed(1)}s, fotos ${((Date.now() - t1) / 1000).toFixed(1)}s, por foto ${(tiempos.reduce((a, b) => a + b, 0) / tiempos.length / 1000).toFixed(2)}s`);
