# Guion: «Esta agua estuvo en un inodoro» (menos de 60 segundos)

Estado: video completo de 57.6 segundos. Nombre para publicar: «Del inodoro al vaso». Textos, portada y video final en `videos/reels/del-inodoro-al-vaso/`.

## Cómo está hecho

- `tiempos.json` guarda las frases y el segundo exacto de cada palabra. De ahí salen las bocas, los subtítulos, los letreros, las cámaras y los sonidos (`js/guion.js` tiene los cortes).
- `js/`: `agua.js` (peceras con agua transparente, luz que baila, sombras y mugre que se va), `surf.js` y `tubo.js` (el agua que corre por la tubería), `remolino.js` (la taza), `chorro.js` y `burbujas.js`, `clara.js` y `actuar.js` (la gota y su actuación), `torre.js` y `utileria.js` (los pasos y sus piezas), `micro.js` (el hoyito y el cabello a escala), `portero.js` (el guardia de la membrana), `chepe.js` (Don Chepe se la toma), `vuelo.js` y `mesa.js` (caminos y cámaras), `mojado.js` (olas que tapan los cortes y gotas en el lente), `letras.js` (subtítulos, letreros, contador) y `principal.js` (junta todo y hace el cierre que da la vuelta).
- Voces: `sonido/voz/` (toma de vidIQ) y las frases ya grabadas de Don Chepe. `python3 -B sonido/voces.py <carpeta>/voces.npy` las pone en su segundo.
- Música original: `python3 -B sonido/musica.py <carpeta>`. Empieza apagada y en menor, y se aclara paso por paso hasta terminar en do mayor.
- Mezcla: `python3 -B sonido/mezcla.py <carpeta> <carpeta de efectos> assets/audio.m4a`. Un sonido por cada cosa que se ve; los que no estaban en la biblioteca se fabrican ahí mismo (la bola que rueda, la panza, el tambaleo del vaso, la arena…).
- Video: `node personajes/estudio/exportar.js videos/del-inodoro-al-vaso 57.6 <salida.mp4> 4`.

**La idea:** la cuenta el agua misma. **Clara** es una gota que empieza café en un inodoro y termina transparente en un vaso. Baja por una torre de peceras: en cada pecera pasa un paso de verdad, en el orden de verdad. La planta existe y está en el condado de Orange, California.

- **C** = Clara, la gota · **G** = el guardia de la membrana (como el de la puerta de una discoteca) · **B** = las bacterias buenas · **DC** = Don Chepe (su frase ya estaba grabada).
- La torre es una maqueta: los pasos, el orden, las medidas y los tiempos son reales.

| Parte | Quién | Qué dice | Qué se ve |
|---|---|---|---|
| Gancho | C | ¡Espera! Antes de que me tomes… yo estuve en un inodoro. | Cocina con sol. Clara salta del agua de un vaso con los brazos arriba y se acerca a contar el secreto |
| Se regresa el tiempo | C | Me llamo Clara. Sí, ya sé… ahorita no parece. | Jalan la cadena y Clara da vueltas, café, en el remolino de la taza |
| El reto | C | Pero soy noventa y nueve punto nueve por ciento agua. ¡Solo falta sacar lo demás! | Surfea por la tubería con una bola de boliche detrás. Un contador sube a 99.9 % y una lupa enseña el 0.1 % que sobra, a escala |
| 1 · Rejas | C | Primero, las rejas: toallitas, juguetes… ¡una bola de boliche! | El rastrillo sube una toallita, flota un patito y la bola revienta el agua. Clara se aprieta y pasa entre las barras |
| 2 · Reposo | C | Luego, quietecita: la arena se hunde y la grasa flota. | Agua quieta: cae la arena y suben las bolitas de grasa |
| 3 · Bacterias | B / C | ¡A comer! / Y estas bacterias buenas… ¡se comen la mugre! | Miles de burbujas y cuatro bacterias con carita que se comen los puntitos cafés |
| 4 · Tubitos | C | Ahora, tubitos con hoyos trescientas veces más finos que un cabello. | Nos hacemos chiquitos: Clara se estira por un hoyito y al lado un cabello se ve como un tronco, a escala |
| 5 · Ósmosis | G | Virus, no pasan. Medicinas, tampoco. ¿Agua? Adelante. | El guardia para a un virus con la mano y a una pastilla triste; a Clara le abre la cadena |
| 6 · Luz ultravioleta | C | Un baño de luz ultravioleta, por si quedó algo… | Lámparas moradas y Clara con lentes de sol. Se asoma un germen y ¡puf! |
| Tan pura que… | C | Y en cuarenta y cinco minutos quedo tan pura… ¡que me tienen que devolver minerales! | El cronómetro llega a 45, Clara gira con brillitos y le echan minerales como con un salero |
| 7 · Bajo la tierra | C | Después, unos seis meses bajo la tierra. | Corte del suelo con arena y grava; el calendario suelta sus hojas |
| Remate | C / DC | Y ahora sí: ¡salud! / ¡Uy…! | Se llena el vaso, Clara brinda y Don Chepe se la toma feliz… le suena la panza y sale corriendo |
| Se repite | C | No… ¿otra vez? | ¡Plop!, otra vez en la taza. Jalan la cadena, el remolino se abre y adentro está el vaso del principio: el video da la vuelta sin corte |

## Datos verificados

La planta son dos vecinas: el distrito sanitario del condado (OC San) limpia el agua del desagüe y el distrito de agua (OCWD) la termina de purificar. Páginas leídas el 29 de diciembre de 2026.

- Es el sistema más grande del mundo que purifica agua del desagüe para volverla a tomar de forma indirecta (pasa por el subsuelo). Trabaja desde enero de 2008 y hace 130 millones de galones al día, suficiente para un millón de personas: [OCWD](https://www.ocwd.com/gwrs/), [preguntas frecuentes](https://www.ocwd.com/?p=1383).
- El agua del desagüe es 99.9 % agua. Las rejas tienen barras separadas 5/8 o 1/2 pulgada y han atrapado juguetes, celulares, joyas, una bola de boliche, un carrito de súper y peces dorados: [recorrido virtual de OC San](https://storymaps.arcgis.com/stories/146df09c1bc64dcb8ae95babf494ae39).
- Arena, piedritas, cáscaras de huevo y café se hunden en el desarenador; en los tanques de reposo (2 a 3 horas) lo pesado baja, la grasa flota y sale el 80 % de los sólidos: mismo recorrido.
- En los tanques con aire, las bacterias se comen la materia en 6 a 8 horas; en la naturaleza tardaría meses: mismo recorrido.
- Orden de los primeros pasos: [OCWD, antes de purificar](https://www.ocwd.com/pre-purification/).
- Microfiltración: fibras huecas parecidas a popotes con hoyos de 0.2 micras, 1/300 de un cabello. Quita sólidos, protozoos, bacterias y algunos virus: [OCWD](https://www.ocwd.com/micro-filtration/).
- Ósmosis inversa: a mucha presión, por membranas de plástico. Quita químicos disueltos, virus y medicinas; el agua queda tan pura que hay que devolverle minerales: [OCWD](https://www.ocwd.com/reverse-osmosis-2/).
- Luz ultravioleta con peróxido de hidrógeno: desinfecta y destruye restos de compuestos orgánicos: [OCWD](https://www.ocwd.com/ultra-violet-light/).
- La purificación avanzada (pasos 4, 5 y 6) tarda unos 45 minutos. El agua que mandan a Anaheim pasa unos seis meses bajo la tierra antes de que la saquen de los pozos: [preguntas frecuentes](https://www.ocwd.com/?p=1383), [entrega](https://www.ocwd.com/water-delivery/).
- Récord Guinness: 100 millones de galones reciclados en 24 horas, el 16 de febrero de 2018 ([Guinness](https://www.guinnessworldrecords.com/world-records/499171-most-wastewater-recycled-into-drinking-water-in-24-hours)).

Lo que NO se dice, para no exagerar: que sale directo de la planta al vaso (primero pasa por el subsuelo), ni que todo Estados Unidos lo hace.
