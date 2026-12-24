# Edit de Don Chepe, Lupe y Canelo (estilo edit de carros)

13.6 segundos, vertical, 60 cuadros por segundo. Todo es original: los personajes, el carro (sin marca), las letras y la segunda versión de la música.

| Archivo | Qué es |
|---|---|
| `edit_chepe_y_lupe.mp4` | Con la canción del video de referencia |
| `edit_chepe_y_lupe_musica_propia.mp4` | El mismo video con música propia, por si reclaman la canción |
| `portada.jpg` | Portada |
| `publicar.txt` | Título, descripción y hashtags |

## Cómo se hace

1. `node videos/edit-chepe-y-lupe/carro_malla.mjs` — esculpe el carro y crea `assets/carro.bin` (17 MB, no se guarda en el repo porque sale en 3 segundos).
2. `node videos/edit-chepe-y-lupe/capas.mjs <carpeta>` — le toma fotos a cada personaje y al carro, solos y con cada luz aparte. Si se corta, sigue donde iba.
3. `python3 videos/edit-chepe-y-lupe/musica.py musica.wav` — la música propia.
4. `python3 videos/edit-chepe-y-lupe/sonido.py <musica.wav> mezcla.wav` — le suma el motor, los barridos, los ladridos y los demás efectos, según lo que se ve.
5. `python3 videos/edit-chepe-y-lupe/armar.py <carpeta> salida.mp4 mezcla.wav` — junta todo al golpe de la canción.

Los tiempos de cada golpe están en `plan.mjs` (84.05 golpes por minuto). Python necesita `numpy`, `scipy`, `Pillow` y `opencv-python-headless`.
