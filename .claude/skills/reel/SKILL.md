---
name: reel
description: Hace en un paso un reel vertical 9:16 de 30-45 s con Chispa (personaje 2D original) en un mundo 3D low-poly, cámara en movimiento, voz gratis en español (edge-tts) y subtítulos virales palabra por palabra, a partir de un tema. Úsala con "/reel <tema>" o cuando pidan un reel o short hecho con el motor.
argument-hint: <tema del video>
---

# /reel: un reel completo a partir de un tema

Tema pedido: **$ARGUMENTS**

Todo lo que se usa es gratis y no pide claves: Node + Remotion (con Three.js), edge-tts para la voz y ffmpeg.
El motor vive en `motor/`. Lee `motor/LEEME.md` si necesitas más detalle.

## 1. Preparar (solo si falta algo)

- Si no existe `motor/node_modules`: `cd motor && npm ci`
- Si `python3 -c "import edge_tts"` falla: `pip install --break-system-packages edge-tts`
- `ffmpeg` y `ffprobe` deben estar instalados.

## 2. Escribir el guion

Crea `motor/guiones/<slug>.json` (slug en minúsculas, con guiones y sin acentos, por ejemplo `por-que-el-cielo-es-azul`).
Copia la forma de `motor/guiones/EJEMPLO.json`.

- **Gancho en la primera escena** (primeros 3 segundos): una pregunta, un dato que sorprende o un contraste.
- **De 6 a 11 escenas** y **de 80 a 115 palabras** en total: así dura de 30 a 45 segundos.
- Una idea por escena, frases cortas y fáciles de entender al oído.
- En cada escena marca con `*asteriscos*` la palabra o frase clave: sale en verde en los subtítulos.
- `titular`: de 1 a 3 palabras, la idea de la escena.
- Lo que se ve en la pantalla gigante de cada escena:
  - `"imagen"`: ruta relativa al guion (mejor vertical 9:16), o
  - `"icono"` + `"dato"`: un texto corto, de 2 líneas como mucho.
  - Iconos: moneda, dinero, foco, corazon, estrella, cohete, casa, celular, reloj, engranaje, check, rayo, trofeo, grafica, mundo, pregunta, alerta, musica, camara, play, robot, libro, fuego, maiz, planta, cerebro, ojo.
- Última escena: una llamada a comentar o seguir, con `"gesto": "brazos"`.
- Opcional:
  - `musica`: alegre, tranquila, misterio o energia.
  - `paleta`: dia, atardecer o noche.
  - `voz`: `es-GT-MartaNeural` (mujer) o `es-GT-AndresNeural` (hombre).
  - `velocidad`: por ejemplo `+8%`.
  - Por escena, `color` y `gesto`: saludo, senala, brazos, piensa o normal.
- Si el tema lleva cifras o hechos, verifícalos en fuentes reales antes de escribirlos. No inventes datos.
- No pongas en el texto datos personales (nombres reales, teléfonos, direcciones, cifras de un negocio): el texto se manda al servicio de voz de Microsoft.
- No muestres logotipos ni marcas en las imágenes.

## 3. Hacer el video (un solo comando, desde la raíz del repo)

```
node motor/scripts/hacer-reel.mjs motor/guiones/<slug>.json
```

- Tarda unos 5 minutos: graba la voz, saca el tiempo de cada palabra, mezcla música y efectos, anima el mundo 3D y exporta el MP4.
- Si avisa que el video quedó de menos de 25 o de más de 50 segundos, ajusta el texto o la `velocidad` y vuelve a correrlo. La voz se guarda y solo se graba de nuevo si cambia el texto.
- Para revisar rápido sin hacer el video: agrega `--sin-video`. Para sacar fotos sueltas: `--cuadros 30,300`.

## 4. Revisar y entregar

- Mira `motor/public/reel/<slug>/hoja.jpg`: 12 cuadros del video. Revisa que los subtítulos se lean, que nada tape a Chispa y que las imágenes correspondan a lo que se dice.
- El video final queda en `videos/reels/<slug>/<slug>.mp4` y la portada en `videos/reels/<slug>/portada.jpg`. Envíaselos al usuario.
- Haz commit del guion, sus imágenes y la carpeta `videos/reels/<slug>/`, y haz push a la rama de trabajo.
