# «No deslices» 📱

Wilfi está colgado adentro del celular de quien mira el video. Si deslizan, se cae.
Es el primer reel con personajes dibujados en 2D adentro de un mundo en 3D con su propia luz.

## Cómo se hace, en orden (desde `motor/`)

1. **El mundo.** `especiales/mundo/celular.py` construye la ciudad y calcula la luz, los reflejos y las sombras (unos 10 minutos con 160 muestras). Se corre con el Python que trae Blender (`pip install bpy`):
   `python -B especiales/mundo/celular.py <mundo> --muestras 160 --piso 1024`
2. **La voz.** Una grabación por frase de `guion.json` (`desliza.wav`, `colgado.wav`…) en una carpeta:
   `python3 -B especiales/celular/1_voz.py <carpeta de voces>`
   Si en esa carpeta hay un `ajustes.json`, cada frase puede llevar lo suyo: `{"pobre": {"tono": [2.0, 1.17, 1.0], "tempo": 1.07}}` (tono, garganta, entonación).
   Para tiempos exactos por palabra: `python -B especiales/celular/alinea.py <carpeta del modelo>` (gratis y sin internet; compara el sonido con el guion letra por letra) y se corre `1_voz.py` otra vez.
3. **En qué segundo pasa cada cosa:**
   `node especiales/celular/eventos.mjs public/reel/celular/tiempos.json <mundo>/mundo.json > public/reel/celular/eventos.json`
4. **La música y la mezcla.** Los sonidos sueltos están en `sonidos.txt`.
   `python3 -B especiales/celular/2_musica.py && python3 -B especiales/celular/3_mezcla.py`
5. **El video.** Todo se acomoda solo a los tiempos de la voz:
   `node especiales/mundo/cuadros.mjs src/celular/obra.ts public/reel/celular/tiempos.json <mundo> mudo.mp4 --segundos <duración>`
   Para un borrador rápido: `--cada 2 --ancho 720 --muestras 2`. Para ver fotos sueltas: salida `.jpg` y `--tiempos 0,1.5,3`.
6. **La portada:** lo mismo con `src/celular/portada.ts`, `-` en lugar de los tiempos, y `--tiempos 0 --columnas 1`.
7. **El fondo de pantalla:** igual que la portada, con `src/celular/fondo.ts` y `--alto 2400`.

## Qué hay en cada lugar

- `src/plato/`: el plató, el motor nuevo. Dibuja el mundo con WebGL y pone a los personajes adentro, a la distancia que les toca: enfoque, brillo de neón, reflejos, neblina y fondo barrido cuando la cámara corre.
- `src/celular/wilfi.ts`: el personaje. `actor.ts` le pone la luz del lugar donde está.
- `src/celular/orilla.ts`, `ciudad.ts` y `salida.ts`: las escenas. `obra.ts` las junta.
- `especiales/casos/estudio.py`, `mezclar(…, palabras=…, cuida=5)`: baja la música y los efectos solo en las palabras donde la voz no les gana por 5 dB.
- `src/celular/desliz.ts`: el truco del principio y del final. Toda la imagen se desliza como si alguien pasara al siguiente video, se asoma Memo y regresa.
- `especiales/mundo/taller.py`: las herramientas para construir otros mundos.
