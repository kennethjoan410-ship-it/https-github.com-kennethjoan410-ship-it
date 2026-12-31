# Guion: «3:07 a. m.: algo camina en tu cocina» (menos de 60 segundos)

Estado: video completo, 53.9 segundos, con voz, música y efectos. Queda en `videos/reels/algo-camina-en-tu-cocina/`.

**La idea:** una noche de tormenta, un ruido en la cocina y un brinco. En el instante del susto el tiempo se detiene, y un cronómetro que cuenta milésimas enseña lo que el cuerpo hace sin pedir permiso. Es una historia de miedo que termina en risa, y lo que explica es de verdad. La tormenta de adentro del cuerpo es igual a la de afuera: relámpagos en los nervios, viento en los pulmones, truenos en el corazón.

- **N** = narrador que le habla a quien mira («tu cocina», «tu cuerpo») · **A** = Almendra, la alarma del cerebro (la amígdala se llama así porque tiene forma de almendra) · Don Chepe, Lupe y Canelo actúan sin hablar.
- Voz: vidIQ, 9 créditos. Narrador «Francisco»; Almendra es «Andrea» pasada por `sonido/voces.py` para que suene chiquita. El segundo exacto de cada palabra está en `tiempos.json`.

| Segundo | Quién | Qué dice | Qué se ve |
|---|---|---|---|
| 0 | N (en secreto) | Tres de la mañana. Y algo… camina en tu cocina. | Detrás de un vidrio con lluvia, Don Chepe camina de puntillas con una candela. Tac… tac… tac… y la sombra de una garra en la pared |
| 5.9 | N | Paremos el tiempo. En este susto, tu cuerpo acaba de hacer algo perfecto. | ¡PUM! Brinca y todo se congela: gotas, hojas, el rayo, la pantufla en el aire. La cámara da la vuelta. El cronómetro marca 0.500 y regresa a cero |
| 10.8 | N | El ruido mueve el hueso más pequeño que tienes: mide tres milímetros. | Clavado en la oreja; el tímpano, los tres huesitos y el estribo junto a una regla y un grano de arroz |
| 15 | N | En unas treinta milésimas, tus párpados ya tienen la orden de cerrarse. | La orden viaja como un relámpago por la cara y los ojos se aprietan |
| 18.9 | N / A / N | Ves una cara asustada… y en setenta y cuatro milésimas, ¡suena la alarma de tu cerebro! / ¡Peligro, peligro, peligro! / Y tú… ni sabes qué viste. | Abre los ojos: Lupe con la linterna. La foto vuela por el cerebro, Almendra prende la sirena y el rompecabezas de la foto todavía se está armando |
| 28.6 | A / N | ¡Adrenalina! / Tu corazón acelera. Se abren los caminos del aire. Y tu pupila, a oscuras, puede crecer hasta ocho milímetros. | El botón, los sombreritos de los riñones, el corazón que corre, el túnel de aire y la pupila con su medida |
| 37.7 | N | Cada pelito tiene su propio músculo, ¡y se para! Truco de animal peludo: verse más grande. | Un musculito jala el pelo y se para todo el brazo; un gatito mojado se esponja en una rama |
| 44 | N | Todo listo para pelear con un monstruo… que solo quería pan. | Don Chepe con su pantufla y la sombra del monstruo… que es Canelo con una olla en la cabeza |
| 49 | N (en secreto) | Pero si Canelo está aquí… ¿quién camina en la cocina? | Todos voltean: dos ojos verdes en la cocina. Tac… tac… tac… se apaga la linterna y se cierran los párpados: el video da la vuelta sin corte |

Sorpresa escondida: en el último segundo se oye muy bajito un «miau» (el gatito de la rama). Es la pista del comentario fijado.

## Reglas del cronómetro (para no inventar)

- Empieza en cero cuando la olla pega en el piso. A las 0.040 el cuerpo **todavía no** ha brincado: lo único que ya salió es la orden de cerrar los párpados. El brinco más alto llega cerca de medio segundo.
- El ruido tarda unas 8 milésimas en llegar: hay 2.7 metros de la olla a la oreja y el sonido viaja a 343 metros por segundo.
- Las 74 milésimas son de cuando se **ve una cara con miedo**, no de cuando se oye un ruido. Por eso aparece Lupe.
- No se dice cuánto tardan el corazón, la adrenalina ni los pelitos: no encontramos un número confiable, así que ahí el cronómetro no pone cifra.
- Son curiosidades, no consejos de salud.

## Datos verificados (leídos el 30 y 31 de diciembre de 2026)

- La alarma arranca antes de que la parte del cerebro que ve termine de entender lo que pasa; el corazón late más rápido, se abren las vías pequeñas de los pulmones y se afinan los sentidos: [Harvard Health](https://www.health.harvard.edu/staying-healthy/understanding-the-stress-response).
- El estribo, el hueso más pequeño: de 2.6 a 3.4 milímetros: [Guinness World Records](https://www.guinnessworldrecords.com/world-records/smallest-bone/) y [Cleveland Clinic](https://my.clevelandclinic.org/health/body/ossicles).
- El parpadeo del susto: la orden le llega al músculo del párpado entre 20 y 40 milésimas después del ruido; el movimiento de la cabeza, entre 60 y 120: [Wikipedia, respuesta de sobresalto](https://en.wikipedia.org/wiki/Startle_response) y [Brown y otros, 1991](https://www.neuroscience.ox.ac.uk/publications/369009/).
- 74 milésimas para que la amígdala responda a una cara con miedo, y no a una neutra o alegre: [Méndez-Bértolo y otros, 2016](https://pubmed.ncbi.nlm.nih.gov/27294508/).
- «Amígdala» viene de la palabra griega para «almendra», por su forma: [Cleveland Clinic](https://my.clevelandclinic.org/health/body/24894-amygdala).
- La adrenalina sale de dos glándulas pequeñas que están encima de los riñones; cada pelo tiene su músculo y, en los animales con pelaje, pararlos los hace ver más grandes: [Scientific American](https://www.scientificamerican.com/article/why-do-humans-get-goosebu/).
- La pupila: de 2 a 4 milímetros con luz y de 4 a 8 a oscuras: [NCBI](https://www.ncbi.nlm.nih.gov/books/NBK381/).
- Un rayo parpadea porque baja varias veces por el mismo camino: [Servicio Meteorológico de Estados Unidos](https://www.weather.gov/safety/lightning-science-dart-leaders).

## Cómo está hecho

- `blender/`: el cuarto en 3D (`cuarto.py`), su luz calculada (`luz.py`) y el paquete para la página (`empaca.py`).
- `js/historia.js`: el reloj de la historia (dónde se frena, cuándo regresa y la cámara lenta), los rayos, las cámaras y la actuación. **Todo se calcula a partir del segundo**: por eso se puede congelar y regresar.
- `js/tormenta.js` (viento por ráfagas, árbol, cielo, rayos y lluvia), `js/gotas.js` (gotas en el vidrio que se juntan, bajan en zigzag y voltean lo que hay atrás), `js/aire.js` (la sombra de la garra, la luz que se ve en el aire y el reflejo del piso), `js/aireagua.js` (gotas y hojas congeladas y la onda del sonido), `js/foco.js` (el foco que se mece), `js/pijama.js` (ropa, gorro, candela y pantuflas), `js/letras.js` (subtítulos y cronómetro).
- `js/principal.js` pasa de una escena a otra; cada lugar del cuerpo tiene su archivo en `js/adentro/` (oído, cerebro, riñón, corazón, bronquio, pupila y pelo), `js/acto2.js` es la segunda parte en el cuarto y `js/gato.js` el gatito. Almendra vive en `personajes/v2/almendra.js`.
- Antes de abrir la página por primera vez hay que hornear los huesitos del oído (5 segundos, desde la raíz del repo): `node videos/susto/hornea/hornea.mjs oido`.
- Sonido completo (20 segundos, desde `sonido/`): `python3 -B mezcla.py <voz.npy> <carpetas de efectos separadas con :> <carpeta de trabajo> ../assets/audio.m4a`. `cuarto.py` es la noche y sigue el mismo reloj que la imagen: cuando el tiempo se frena, el ruido se frena; cuando regresa, suena al revés. `adentro.py` son los efectos de cada escena, `musica.py` la música original (el tema de «los pasitos», que se disfraza en cada lugar) y `mezcla.py` pone la voz al frente. `prueba.py` es la mezcla de la primera prueba de 12 segundos.
- Video: `node personajes/estudio/exportar.js videos/susto 53.9 <salida.mp4> 4`.
- Lo aprendido de videos de la web está en `personajes/estudio/APRENDIDO.md`.
