# Así nace un coco

Reel de 55 segundos con Chispa y un coco que habla. No usa la pantalla gigante de la plantilla: tiene su propio mundo 3D (playa, palmera, mar, y el coco por fuera y por dentro). Sirve de ejemplo para otros temas de "cómo nace" o "cómo funciona".

El video final está en `videos/reels/como-nace-un-coco/`.

## Hacerlo de nuevo

Desde esta carpeta, en este orden:

| Paso | Qué hace |
|---|---|
| `python3 1_voz.py` | Une las voces de `voz/`, les quita silencios y mide el tiempo de cada palabra. |
| `python3 2_musica.py` | Toca la música original: ukulele, marimba, tambor de acero, bajo y congas. |
| `python3 3_mezcla.py` | Junta voces, música y efectos. Los efectos son de vidIQ y hay que bajarlos: mira `sonidos.txt`. |
| `node 4_video.mjs` | Dibuja el video (unos 11 minutos) y le pega el sonido. |

Para revisar sin esperar:

- `node 4_video.mjs --escala 0.35 --salida borrador.mp4` hace un borrador.
- `node 4_video.mjs --desde 300 --hasta 420` vuelve a dibujar solo esos cuadros.
- `node ver_eventos.mjs` dice en qué segundo pasa cada cosa.
- `node ver.mjs Coco <lista.json> <hoja.jpg>` saca fotos sueltas.

Necesita `npm ci` en `motor/`, ffmpeg, fluidsynth con la fuente FluidR3 GM, y en Python: numpy, mido y faster-whisper.

## Dónde está cada cosa

- `guion.json`: lo que dice cada quien. Lo marcado con `*` sale en verde.
- `eventos.mjs`: el segundo de cada golpe, corte y sorpresa. El video, la música y los efectos salen de ahí, por eso siempre van juntos.
- `motor/src/coco/`: el mundo 3D.
  - `obra.ts`: lo que hace el coco en cada momento.
  - `camara.ts`: las tomas.
  - `elenco.tsx`: lo que hace Chispa.
  - `letreros.tsx`: globos, etiquetas y calendarios.

## Datos y fuentes

| Lo que dice el video | Fuente |
|---|---|
| Tiene tres ojos y el brote sale por el más suave | Beveridge 2022 |
| La flor hembra se llama "botón" | TNAU |
| La carne empieza a formarse como a los siete meses (210 días) | Beveridge 2022 |
| Madura como al año (330 a 420 días) | Beveridge 2022, TNAU |
| Flota por la fibra de la cáscara y el aire de adentro | Harries 2012 |
| El coco silvestre aguanta vivo unos 110 días en el mar | Beveridge 2022 |
| Lo despierta el agua dulce que entra por el ojo | Beveridge 2022 |
| Por dentro crece una "esponja" que se acaba el agua y la carne | Beveridge 2022 |
| El brote tarda unos 60 días en atravesar la cáscara | Beveridge 2022 |

Los 110 días salen de un solo experimento viejo y pequeño, y la fuente los da para el coco silvestre. Por eso el video dice "unos" y el calendario lleva la nota "coco silvestre".

- Beveridge y otros (2022), *Plants*: https://pmc.ncbi.nlm.nih.gov/articles/PMC9738799/
- Harries (2012), *AoB PLANTS*: https://pmc.ncbi.nlm.nih.gov/articles/PMC3532018/
- TNAU, botánica del cocotero: https://agritech.tnau.ac.in/horticulture/horti_pcrops_coconut_botany.html
