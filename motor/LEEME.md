# Motor de reels

Hace reels verticales (9:16, de 30 a 45 segundos) a partir de un guion corto:

- **Chispa**, un personaje 2D original, en un **mundo 3D low-poly** con cámara que no para de moverse.
- **Voz en español**: la de Tella, como en los videos anteriores, ya grabada. También puede usar una voz gratis (edge-tts, sin claves).
- **Subtítulos virales** que salen palabra por palabra, al ritmo de la voz.
- **Música y efectos de sonido propios**, hechos por este mismo motor y sincronizados con lo que pasa en pantalla.

## Hacer un video

Con Claude Code basta con escribir:

```
/reel <tema>
```

A mano, desde la raíz del repositorio:

```
node motor/scripts/hacer-reel.mjs motor/guiones/<tema>.json
```

El MP4 queda en `videos/reels/<tema>/`, junto con su portada.

## El guion

Es un archivo JSON en `motor/guiones/`. Mira `EJEMPLO.json`. Cada escena lleva:

| Campo | Qué es |
|---|---|
| `texto` | Lo que dice la voz. Lo que va entre `*asteriscos*` sale en verde. |
| `titular` | De 1 a 3 palabras arriba de la pantalla. |
| `imagen` | Una foto para la pantalla gigante (ruta relativa al guion). |
| `icono` + `dato` | Si no hay foto: un ícono 3D y un texto corto. |
| `gesto` | Lo que hace Chispa: saludo, senala, brazos, piensa o normal. |
| `color` | El color de la escena (opcional). |

Para todo el video también puedes elegir:

- `musica`: alegre, tranquila, misterio o energia.
- `paleta`: dia, atardecer o noche.
- `voz_grabada`: la carpeta con la voz ya grabada (ruta relativa al guion), con un audio por escena: `escena_00.wav`, `escena_01.wav`… El motor mide solo el tiempo de cada palabra.
- Si no hay `voz_grabada`, usa la voz gratis: `voz` (`es-GT-MartaNeural` o `es-GT-AndresNeural`) y `velocidad` (por ejemplo `+8%`).

## Qué hay en cada carpeta

| Carpeta | Contenido |
|---|---|
| `src/` | La plantilla de Remotion: el mundo 3D (`mundo/`), Chispa, las pantallas y los subtítulos (`ui/`). |
| `scripts/` | `hacer-reel.mjs` (todo el proceso), `tiempos_voz.py` (mide una voz ya grabada), `voz.py` (la voz gratis), `crear_musica.py` y `crear_sfx.py`. |
| `musica/`, `sfx/` | Música y efectos ya hechos por los scripts de arriba. |
| `public/fuentes/` | La letra Inter (licencia libre OFL). |
| `mcp/ffmpeg-mcp.mjs` | Un servidor MCP con herramientas de ffmpeg. Está registrado en `.mcp.json` de la raíz. |
| `guiones/` | Los guiones y sus imágenes. |
| `especiales/` | Reels con su propio mundo 3D, hechos por pasos: `coco/` ("Así nace un coco"), `banco/` (el robo imposible, con muñecos de palitos), `carcel/` (Memo y el escape imposible) y `casos/` (la serie «¿Fue Memo?», robos de verdad; desde el Caso 4 en estilo cine, pintado en canvas con las piezas de `src/cine/`). `celular/` («No deslices», con Wilfi) estrena el plató: personajes dibujados en 2D adentro de un mundo en 3D con luz propia. `mundo/` tiene las herramientas para construir esos mundos. Cada uno tiene su guía en `LEEME.md`. |

Herramientas del servidor ffmpeg:

- info_video, recortar, unir, vertical, poner_musica.
- extraer_audio, quemar_subtitulos, comprimir, cuadro.
- normalizar_volumen, crear_reel.

## Ver la plantilla en vivo

```
cd motor && npm run estudio
```

## Licencias

- **Remotion** es gratis para personas y empresas de hasta 3 empleados. Las más grandes necesitan licencia: [remotion.dev/license](https://www.remotion.dev/license).
- **edge-tts** usa el servicio de voz en línea de Microsoft. Necesita internet y no pide cuenta.
- La música, los efectos y Chispa son originales de este motor.
