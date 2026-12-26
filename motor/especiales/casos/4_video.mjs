// Dibuja el video de un caso y le pega el sonido.
//   node 4_video.mjs --caso caso2             video final de ese caso (1080x1920); sin --caso es el caso 1
//   node 4_video.mjs --borrador               borrador rápido y chico
//   node 4_video.mjs --desde 300 --hasta 420  solo vuelve a dibujar esos cuadros (se usan las partes ya hechas)
//   --sin-unir deja solo las partes; --hilos N dice cuántas páginas dibujan a la vez; --portada hace también la portada
//   En tres procesos a la vez es más rápido: 0-599, 600-1199 y 1200-1766 con --sin-unir --hilos 2, y luego --desde 99999 para unir.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MOTOR = path.resolve(AQUI, '../..');
const arg = (n, d) => {
	const i = process.argv.indexOf(`--${n}`);
	return i < 0 ? d : process.argv[i + 1];
};
const CASOS = {
	caso1: {comp: 'Caso1', nombre: 'fue-memo-caso-1-las-joyas-de-la-princesa'},
	caso2: {comp: 'Caso2', nombre: 'fue-memo-caso-2-la-mona-lisa'},
	caso3: {comp: 'Caso3', nombre: 'fue-memo-caso-3-el-peor-falsificador'},
	caso4: {comp: 'Caso4', nombre: 'fue-memo-caso-4-la-copa-del-mundo'},
};
const caso = arg('caso', 'caso1');
const {comp, nombre} = CASOS[caso];
const TRABAJO = path.join(MOTOR, 'public/reel/casos', caso);
const FINAL = path.resolve(MOTOR, '../videos/reels', nombre);
const borrador = process.argv.includes('--borrador');
const escala = borrador ? 0.4 : 1; // 432x768: el alto tiene que salir entero
const salida = path.resolve(arg('salida', borrador ? path.join(TRABAJO, 'borrador.mp4') : path.join(FINAL, `${nombre}.mp4`)));
const LARGO = 120; // cuadros por parte
const partes = path.join(TRABAJO, borrador ? 'partes-borrador' : 'partes');
fs.mkdirSync(partes, {recursive: true});
fs.mkdirSync(path.dirname(salida), {recursive: true});

const t0 = Date.now();
const seg = () => ((Date.now() - t0) / 1000).toFixed(0);
const serveUrl = await bundle({entryPoint: path.join(MOTOR, 'src/casos/entrada.tsx'), publicDir: path.join(MOTOR, 'public'), symlinkPublicDir: true, ignoreRegisterRootWarning: true});
const comun = {serveUrl, browserExecutable: '/opt/pw-browsers/chromium_headless_shell', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 180000, logLevel: 'error', onBrowserLog: () => {}};
const inputProps = borrador ? {dpr: 0.45} : {};
const composition = await selectComposition({...comun, id: comp, inputProps});
const total = composition.durationInFrames;
const desde = Number(arg('desde', '0'));
const hasta = Math.min(total - 1, Number(arg('hasta', String(total - 1))));
const lista = [];
for (let a = 0, i = 0; a < total; a += LARGO, i++) {
	const b = Math.min(total - 1, a + LARGO - 1);
	const archivo = path.join(partes, `p${String(i).padStart(2, '0')}.mp4`);
	lista.push(archivo);
	if (b < desde || a > hasta) continue;
	await renderMedia({...comun, composition, inputProps, codec: 'h264', crf: borrador ? 24 : 17, imageFormat: 'jpeg', jpegQuality: borrador ? 80 : 94, pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, scale: escala, frameRange: [a, b], concurrency: Number(arg('hilos', String(os.cpus().length))), outputLocation: archivo});
	console.log(`cuadros ${a}-${b} listos (${seg()} s)`);
}
if (lista.every((f) => fs.existsSync(f)) && !process.argv.includes('--sin-unir')) {
	const txt = path.join(partes, 'lista.txt');
	fs.writeFileSync(txt, lista.map((f) => `file '${f}'`).join('\n'));
	const mezcla = path.join(TRABAJO, 'mezcla.wav');
	const audio = fs.existsSync(mezcla) ? ['-i', mezcla, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', borrador ? '160k' : '256k'] : [];
	// las partes se guardan con mucha calidad; al unirlas se achica el archivo para que baje rápido al celular
	const imagen = borrador ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', arg('crf', '20'), '-maxrate', '12M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', txt, ...audio, ...imagen, '-movflags', '+faststart', '-t', String(total / composition.fps), salida]);
	console.log(`listo: ${salida} (${seg()} s)`);
}
if (process.argv.includes('--portada')) {
	const portada = await selectComposition({...comun, id: `${comp}Portada`, inputProps: {}});
	await renderStill({...comun, composition: portada, inputProps: {}, frame: 0, imageFormat: 'jpeg', jpegQuality: 94, output: path.join(FINAL, 'portada.jpg')});
	console.log(`portada lista (${seg()} s)`);
}
fs.rmSync(serveUrl, {recursive: true, force: true}); // solo el paquete temporal: la carpeta public es un enlace
