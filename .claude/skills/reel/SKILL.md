---
name: reel
description: Hace un reel vertical 9:16 completo a partir de un tema, con las voces de los videos anteriores (Tella), subtítulos palabra por palabra, música y efectos. Normalmente sale Chispa (personaje 2D en un mundo 3D low-poly, 30-45 s); si el tema nombra a Don Chepe, Lupe o Soledad, o pide un "episodio", hace un episodio nuevo de esa serie (1 minuto o menos); si nombra a Memo o pide un "caso", hace un caso nuevo de la serie «¿Fue Memo?». Úsala con "/reel <tema>" o cuando pidan un reel o short hecho con el motor.
argument-hint: <tema del video>
---

# /reel: un reel completo a partir de un tema

Tema pedido: **$ARGUMENTS**

## 0. ¿Qué tipo de reel es?

- **Nombra a Don Chepe, Lupe o Soledad, o pide un "episodio":** ve a [Episodio de Don Chepe y Lupe](#episodio-de-don-chepe-y-lupe).
- **Nombra a Memo, o pide un "caso" o un robo de verdad:** es la serie «¿Fue Memo?». Parte de `motor/especiales/casos/` (su guía es `LEEME.md`: forma de cada caso, voces y pasos). Desde el Caso 4 el dibujo es el «estilo cine» de esa guía, para público general: con humor también para adultos, sin dar miedo.
- **Pide uno "como el del coco", o un tema de cómo nace o cómo funciona algo que merece su propio mundo 3D:** parte de `motor/especiales/coco/` (su guía es `LEEME.md`) y de `motor/src/coco/`.
- **Cualquier otro tema:** reel con Chispa (pasos 2 a 5). El motor vive en `motor/`; su guía es `motor/LEEME.md`.

En los dos casos la voz se graba como dice el paso 1.

## 1. La voz: siempre la de los videos anteriores (Tella)

La voz gratis del motor (edge-tts) no gustó. No la uses, salvo que la persona la pida.

| Para | Voz en Tella | voiceId |
|---|---|---|
| Narrar un reel con Chispa | Luis Guillermo - Warm and Engaging | `gwk2CKlAQ1B4a2RPxJoF` |
| Narrar con más energía | Sam Adam - Captivating and Energetic | `18GZPpJvaVG53Nt3H52N` |
| Don Chepe, Lupe y Soledad | están en `personajes/README.md` | |

1. Con `get_account` revisa que el plan todavía deje crear voces con IA y cuántos créditos quedan. Una frase gasta entre 1 y 1.5 créditos.
2. Muestra el guion y el costo, y espera el sí antes de grabar. Una frase que ya se grabó no se vuelve a grabar: cobra otra vez.
3. En Tella:
   - `create_video` (1080x1920, privado) y `create_clip` de tipo `motion`, más largo que toda la voz.
   - Un `add_voiceover_segment` por frase, con `language: es`, su `voiceId`, `atMs` y el tono al inicio del texto (por ejemplo `[curious]`).
   - `export_video` y descarga el MP4.
4. Corta el audio en un archivo por escena: `motor/guiones/<slug>/voz/escena_00.wav`, `escena_01.wav`…
5. En el guion pon `"voz_grabada": "<slug>/voz"`. El motor mide solo el tiempo de cada palabra (necesita `pip install faster-whisper`).

Si Tella ya no deja crear voces, dilo claro y pregunta qué voz usar. No cambies de voz sin avisar.

## 2. Preparar (solo si falta algo)

- Si no existe `motor/node_modules`: `cd motor && npm ci`
- `ffmpeg` y `ffprobe` deben estar instalados.

## 3. Escribir el guion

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
  - Por escena, `color` y `gesto`: saludo, senala, brazos, piensa o normal.
- Si el tema lleva cifras o hechos, verifícalos en fuentes reales antes de escribirlos. No inventes datos.
- No pongas en el texto datos personales (nombres reales, teléfonos, direcciones, cifras de un negocio): el texto se manda al servicio de voz.
- No muestres logotipos ni marcas en las imágenes.

## 4. Hacer el video (un solo comando, desde la raíz del repo)

```
node motor/scripts/hacer-reel.mjs motor/guiones/<slug>.json
```

- Tarda unos 5 minutos: mide la voz, mezcla música y efectos, anima el mundo 3D y exporta el MP4.
- Si avisa que el video quedó de menos de 25 o de más de 50 segundos, ajusta el guion.
- Para revisar rápido sin hacer el video: agrega `--sin-video`. Para sacar fotos sueltas: `--cuadros 30,300`.

## 5. Revisar y entregar

- Mira `motor/public/reel/<slug>/hoja.jpg`: 12 cuadros del video. Revisa que los subtítulos se lean, que nada tape a Chispa y que las imágenes correspondan a lo que se dice.
- El video final queda en `videos/reels/<slug>/<slug>.mp4` y la portada en `videos/reels/<slug>/portada.jpg`. Envíaselos al usuario.
- Haz commit del guion, sus imágenes, la voz y la carpeta `videos/reels/<slug>/`, y haz push a la rama de trabajo.

## Episodio de Don Chepe y Lupe

Estos episodios no usan `motor/`: son una página en 3D (Three.js) que se exporta cuadro por cuadro.

1. Lee `personajes/README.md`: cómo es cada personaje, su voz, el formato y la lista de episodios.
2. Escribe el guion: 1 minuto o menos, gancho en los primeros 3 segundos, una idea por escena, datos verificados con su fuente, la advertencia de Don Chepe y el cierre de Lupe pidiendo comentarios.
3. Graba las voces como en el paso 1.
4. Parte de la carpeta del último episodio (`videos/bostezo-por-dentro/`): `tiempos.json` tiene cada palabra y cada corte; `js/` tiene las tomas, los escenarios, los rótulos y los subtítulos. Los personajes con el estilo nuevo están en `personajes/v2/`.
5. Música original con la melodía de la serie y efectos que suenen justo cuando pasa cada cosa en pantalla. Los programas del episodio 4 están en `personajes/estudio/` y el orden para usarlos, en su `LEEME.md`.
6. Exporta el video: `node personajes/estudio/exportar.js <carpeta del video> <segundos> <salida.mp4> 4`. Antes, revisa fotos sueltas con `personajes/estudio/fotos.mjs`.
7. Mira el video en movimiento, con sonido, antes de entregarlo.
8. Entrega en `videos/<slug>/`: la página, el MP4, `miniatura.jpg` y `publicar_youtube.txt`. Agrega el episodio a la lista de `personajes/README.md`, y haz commit y push a la rama de trabajo.
