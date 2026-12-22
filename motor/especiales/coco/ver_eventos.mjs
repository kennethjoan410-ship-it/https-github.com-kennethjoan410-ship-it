// Escribe en pantalla el segundo exacto de cada cosa que pasa en el video (lo usa la mezcla de sonido).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {eventos} from './eventos.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(AQUI, '../../public/reel/coco/tiempos.json'), 'utf8'));
console.log(JSON.stringify(eventos(T), null, 1));
