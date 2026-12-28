# «Una vez me creí un puente»

Edit vertical de 58.8 segundos: una historia real contada con un puente en 3D, medio millón de lucecitas y letras que van al golpe de la canción.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `modelo.py` | Las medidas y las piezas del puente (1 unidad = 10 metros) |
| `mundo.py` | Construye el lugar en Blender y le pega la luz a cada punta: puente, letras, peaje, carrito, persona, ciudad y cerros |
| `aire.py` | La luz de los reflectores en la niebla |
| `puente3d.py`, `revela.py`, `cartel.py` | La imagen de muestra (el cartel) |
| `sonido.py` | Los efectos, cada uno donde pasa la cosa en la pantalla, encima de la canción |
| `../../src/puente/lente.ts` y `tintes.ts` | El motor de imagen: niebla, piso mojado, agua, reflejos, desenfoque y barrido de cámara |
| `../../src/puente/nube.ts` y `formas.ts` | Las lucecitas y las figuras que forman |
| `../../src/puente/letras.ts` | Subtítulos, preguntas escritas y letras gigantes |
| `../../src/puente/obra.ts` | Todas las escenas, con sus cámaras y sus tiempos |

## Cómo se vuelve a hacer

Desde `motor/`, con `<mundo>` como carpeta de trabajo (no se guarda en el repositorio):

1. Pasar la letra a ttf: `python3 -c "from fontTools.ttLib import TTFont; f = TTFont('public/fuentes/LeagueGothic.woff2'); f.flavor = None; f.save('<mundo>/liga.ttf')"`
2. `python -B -W ignore especiales/puente/mundo.py <mundo> 64` con el Python que trae Blender (`bpy`), y después `python3 -B especiales/puente/aire.py <mundo>`
3. Ver unos cuadros: `node especiales/mundo/cuadros.mjs src/puente/obra.ts - <mundo> prueba.jpg --tiempos 2.4,25.9,41`
4. El video sin sonido: `node especiales/mundo/cuadros.mjs src/puente/obra.ts - <mundo> mudo.mp4 --segundos 58.8 --hilos 4`
5. La mezcla: `python3 -B especiales/puente/sonido.py <cancion.wav> <carpeta de sonidos> mezcla.wav`

La canción es del video de referencia y los sonidos sueltos son de la biblioteca de vidIQ: ninguno se guarda aquí.
