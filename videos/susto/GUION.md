# Guion: «3:07 a. m.: algo camina en tu cocina» (menos de 60 segundos)

Estado: prueba de 12 segundos con sonido, sin voces. El video completo se hace cuando se apruebe.

**La idea:** una noche de tormenta, un ruido en la cocina y un brinco. En el instante del susto el tiempo se detiene, y un cronómetro que cuenta milésimas enseña todo lo que el cuerpo ya hizo sin pedir permiso. Es una historia de miedo que termina en risa, y lo que explica es de verdad.

- **N** = narrador que le habla a quien mira («tu cocina», «tu cuerpo») · **A** = Almendra, la alarma del cerebro, personaje nuevo (la amígdala se llama así porque tiene forma de almendra) · Don Chepe actúa sin hablar: es él quien se asusta · Lupe aparece con la cara asustada · Canelo es el «monstruo».
- Lo que lo hace distinto: una sola noche con los mismos personajes de siempre, y todo pasa dentro de medio segundo.

| Parte | Quién | Qué dice | Qué se ve |
|---|---|---|---|
| Gancho | N (en secreto) | Tres de la mañana. Y algo… camina en tu cocina. | Desde afuera, detrás de un vidrio con lluvia, Don Chepe camina de puntillas con una candela. Un abrigo parece una persona. Tac… tac… tac… y la sombra de una garra en la pared |
| ¡PUM! | N | Paremos el tiempo. En este susto, tu cuerpo acaba de hacer algo perfecto. | Brinca y todo se congela: gotas, hojas, el rayo, la pantufla en el aire. La cámara da la vuelta. El cronómetro marca 0.500 y regresa a cero |
| El oído | N | El ruido mueve el hueso más pequeño que tienes: tres milímetros. | La onda cruza el cuarto y le pasa por la cara (0.008). Por dentro del oído, el estribo al lado de un grano de arroz |
| Los párpados | N | En treinta milésimas, tus párpados ya tienen la orden de cerrarse. | La orden viaja como una chispa y los ojos se aprietan |
| La alarma | N / A / N | Ves una cara asustada… y en setenta y cuatro, suena la alarma de tu cerebro. / ¡Peligro! ¡Peligro! / Y tú ni sabes qué viste. | Lupe en la puerta con cara de susto. Adentro del cerebro, Almendra brinca y jala la sirena mientras la foto todavía se está armando |
| La adrenalina | A / N | ¡Adrenalina! / Tu corazón acelera. Tus pulmones se abren. Y tu pupila, a oscuras, crece hasta ocho milímetros. | Dos sombreritos encima de los riñones la sueltan; el corazón corre, se abren los caminitos del aire y la pupila crece con una regla al lado |
| Los pelitos | N | Cada pelito tiene su músculo y se para, como a los gatos, para verse más grande. | Un musculito jala un pelo del brazo; Canelo, inflado como peluche |
| El monstruo | N | Todo listo para pelear con un monstruo… El monstruo quería pan. | El tiempo vuelve, el rayo dibuja un monstruo en la pared… y es Canelo con una olla en la cabeza |
| Se repite | N (en secreto) | Pero si Canelo está aquí… ¿quién camina en la cocina? | Todos voltean a ver. Tac… tac… tac… y se cierran los párpados: el video da la vuelta sin corte |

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
- Sonido: `python3 -B sonido/prueba.py <carpeta de efectos> <carpeta de trabajo> assets/audio.m4a`. Lee el mismo reloj que la imagen: cuando el tiempo se frena, el ruido se frena; cuando regresa, suena al revés. La música es original.
- Video: `node personajes/estudio/exportar.js videos/susto 12 <salida.mp4> 4`.
- Lo aprendido de videos de la web está en `personajes/estudio/APRENDIDO.md`.
