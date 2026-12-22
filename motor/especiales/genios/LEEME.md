# Newton contra Einstein

Pelea de caricatura hecha solo con dibujo en 2D: tinta, sombras planas y fondos con pinceladas de óleo. Nada de 3D.
La pelea y los diálogos son inventados; la ciencia es real.

Estado: ya está la prueba de 10 segundos (`videos/reels/newton-vs-einstein/prueba.mp4`) y la imagen de los personajes. Falta el video completo.

## Guion del video completo (menos de un minuto)

| Segundo | Se ve | Se oye |
|---|---|---|
| 0–3 | Corren y chocan los puños. ¡PUM! Pantalla VS | LOCUTOR: ¡Newton contra Einstein! ¿Quién gana? |
| 3–6 | Intercambio de golpes | Música y golpes |
| 6–13 | Newton levanta el dedo y una manzana le cae a Einstein. ¡TOC! | NEWTON: ¡Gravedad! · EINSTEIN: ¡Auch! · NEWTON: A mí nunca me pegó en la cabeza. ¡A ti sí! |
| 13–19 | Einstein lo empuja; Newton está apoyado en el árbol y el que sale volando es Einstein | EINSTEIN: ¡Toma esto! · NEWTON: Toda acción… ¡tiene su reacción! |
| 19–29 | Cañón: la bala pasa de largo, le da la vuelta a la Tierra y le pega por detrás | NEWTON: ¡Fuego! · EINSTEIN: ¡Ja! ¡Fallaste! · LOCUTOR: No falló. Le está dando la vuelta al mundo. · NEWTON: Así giran los satélites. |
| 29–40 | Un hoyo negro junto a Newton lo pone en cámara lenta; Einstein le pinta un bigote | EINSTEIN: Mi turno. Cerca de algo muy pesado, el tiempo pasa más lento. · NEWTON: ¿Quééé…? |
| 40–47 | El ataque de Newton se dobla en el espacio y se le regresa. Cae el periódico de 1919 | NEWTON: ¡La gravedad es una fuerza! · EINSTEIN: No, maestro. ¡El espacio se dobla! |
| 47–51 | Arcoíris del prisma contra E = mc² | NEWTON: ¡Luz! · EINSTEIN: ¡Energía! |
| 51–60 | Despeinados y con humo, se dan la mano. Einstein se sube a los hombros de Newton | LOCUTOR: Volviendo de la Luna, un astronauta dijo que manejaba Newton. Y sin Einstein, tu GPS se pierde. · EINSTEIN: Newton… perdóname. · NEWTON: Sube. Desde aquí se ve más lejos. · LOCUTOR: ¿Team Newton o Team Einstein? |

## Datos y de dónde salen

| Dato | Fuente |
|---|---|
| Newton: 4 de enero de 1643 (25 de diciembre de 1642 en el calendario de su época) – 31 de marzo de 1727 | https://mathshistory.st-andrews.ac.uk/Biographies/Newton/ |
| Einstein: 14 de marzo de 1879 – 18 de abril de 1955 | https://mathshistory.st-andrews.ac.uk/Biographies/Einstein/ |
| La manzana sí cayó, pero no le pegó en la cabeza | https://www.scientificamerican.com/blog/observations/whats-the-real-story-with-newton-and-the-apple-see-for-yourself/ |
| La bala de cañón que da la vuelta a la Tierra es una idea del propio Newton | https://en.wikipedia.org/wiki/Newton%27s_cannonball |
| El tiempo pasa más lento donde la gravedad es más fuerte (medido con relojes atómicos) | https://www.nist.gov/news-events/news/2010/09/nist-pair-aluminum-atomic-clocks-reveal-einsteins-relativity-personal |
| Sin corregir la relatividad, el GPS se desviaría unos 11 km por día | https://en.wikipedia.org/wiki/Error_analysis_for_the_Global_Positioning_System |
| The Times, 7 de noviembre de 1919: "Revolución en la ciencia. Nueva teoría del universo. Derribadas las ideas de Newton" | https://mathshistory.st-andrews.ac.uk/Biographies/Einstein/ |
| Apolo 8, Navidad de 1968, volviendo de la Luna. Bill Anders: "I think Isaac Newton is doing most of the driving right now" (102:08:39) | https://apollojournals.org/afj/ap08fj/24day5_green.html |
| "Newton, perdóname": lo escribió Einstein en sus notas autobiográficas | https://history.aip.org/exhibits/einstein/ae17.htm |
| "Si he visto más lejos es por estar sobre hombros de gigantes": Newton a Hooke, 1675 | https://digitallibrary.hsp.org/Detail/objects/9792 |

## Archivos

| Archivo | Qué hace |
|---|---|
| `base.mjs` | Mundos, cielo que se mueve, grieta de luz, hojas y brillos |
| `prueba.mjs` | La prueba de 10 segundos, cuadro por cuadro |
| `sonido.py` | Orquesta, golpes fabricados y mezcla |
| `prueba_sonido.py` | Música y efectos de la prueba: `python3 prueba_sonido.py <carpeta de trabajo> <carpetas con efectos…>` |
| `4_video.mjs` | Dibuja el video en varios procesos: `node 4_video.mjs prueba.mjs salida.mp4 sonido.wav` |
| `imagen.mjs` | Imagen de los personajes con sus poderes |
| `ver.mjs` | Hojas de vistas previas |

El motor de dibujo está en `motor/src/dibujo/`.
