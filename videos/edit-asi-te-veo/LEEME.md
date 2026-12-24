# Edit «Así funcionas tú por dentro»

22.8 segundos, vertical, 60 cuadros por segundo. Es un retrato de la persona sin su cara ni su nombre: lo que se sabe de ella por cómo escribe. Tiene tres partes: un plano técnico dibujado a tinta, tres palabras en negro (VENDES, CREAS, SUEÑAS) y una foto de familia con todos los personajes.

| Archivo | Qué es |
|---|---|
| `asi_funcionas_por_dentro.mp4` | El video final, con música propia |
| `portada.jpg` | Portada |
| `publicar.txt` | Título, descripción y hashtags |

## Cómo se hace

1. `node videos/edit-asi-te-veo/carrito_malla.mjs` — esculpe el carrito blanco y crea `assets/carrito.bin` (15 MB, no se guarda en el repo). El carro negro sale de `node videos/edit-chepe-y-lupe/carro_malla.mjs`.
2. `python3 videos/edit-asi-te-veo/cajas.py <foto caja verde> <foto caja blanca>` — saca la cara de cada caja vista de frente. Las dos fotos, recortadas, van en `assets/foto_1.jpg` y `assets/foto_2.jpg`. Ni las fotos ni las cajas se guardan en el repo: son de la persona.
3. `python3 videos/edit-asi-te-veo/portadas.py` — las portadas de los 16 videos que pasan en el celular.
4. `node videos/edit-asi-te-veo/capas.mjs <carpeta>` — dibuja cada cosa sola, a tinta o con cada luz aparte. Si se corta, sigue donde iba.
5. `python3 videos/edit-asi-te-veo/musica.py musica.wav` — la canción: cajita de música en el papel, phonk en lo negro y piano al final.
6. `python3 videos/edit-asi-te-veo/sonido.py musica.wav mezcla.wav` — le suma un efecto por cada cosa que se ve.
7. `python3 videos/edit-asi-te-veo/armar.py <carpeta> salida.mp4 mezcla.wav` — junta todo al ritmo de la música.

Para ver cuadros sueltos sin hacer el video: `python3 videos/edit-asi-te-veo/armar.py <carpeta> hoja.jpg --fotos h0,h8.5,h24 .3 8` (`h8.5` es el medio tiempo 8.5 de la música; cada uno dura 0.357 segundos).

La tinta se saca de los mismos modelos 3D: se pintan la profundidad, la dirección de cada superficie y el tono, y donde cambian de golpe va una línea. La letra es CMU Serif (licencia OFL, en `assets/fuentes`) y Anton.

Los momentos de cada escena se cuentan en medios tiempos de la música. Están en `plan.mjs` (qué se dibuja), `armar.py` (qué se ve) y `sonido.py` (qué se oye); si se mueve uno, hay que mover los otros. Paquetes de Python: `numpy scipy pillow opencv-python-headless`.
