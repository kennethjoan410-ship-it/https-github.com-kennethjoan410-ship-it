# Guion: «Esta agua estuvo en un inodoro» (menos de 60 segundos)

Estado: guion escrito, datos verificados y probadita de 18 segundos lista (sin voces). Falta el sí para grabar las voces.

## Cómo está hecha la probadita

- `tiempos.json` es el mapa del ritmo: cada chapuzón y cada corte caen en un golpe de la música (0.45 s). Lo leen la animación (`js/ritmo.js`) y el sonido (`sonido/ritmo.py`).
- `js/`: `agua.js` (peceras con agua transparente, luz que baila y sombras), `clara.js` (la gota), `torre.js` (los pasos), `vaso.js`, `remolino.js`, `viaje.js` (caminos, caras y cámaras), `mojado.js` (olas que tapan los cortes y gotas en el lente), `letras.js`.
- Sonido: `python3 -B sonido/musica.py <carpeta>` y `python3 -B sonido/mezcla.py <carpeta> <carpeta de efectos> assets/audio.m4a`. La música también se limpia: empieza apagada y en menor, y termina clara y en do mayor.
- Video: `node personajes/estudio/exportar.js videos/del-inodoro-al-vaso 18 <salida.mp4> 4` (unos 25 minutos).
- Imagen de muestra: una foto con la cámara `vis=.05,1.42,9.9,.0,1.30,0,36.5&pv=.315,.45,7.12&foco=2.75&ap=1.5&sinmano` y luego `python3 -B muestra.py <foto> <salida>`.

**La idea:** la cuenta el agua misma. **Clara** es una gota que empieza café en un inodoro y termina transparente en un vaso. Baja por una torre de peceras: en cada pecera pasa un paso de verdad, en el orden de verdad. La planta existe y está en el condado de Orange, California.

- **C** = Clara, la gota · **G** = el guardia de la membrana (como el de la puerta de una discoteca) · **B** = las bacterias buenas · **DC** = Don Chepe (sus frases ya están grabadas).
- La torre es una maqueta: los pasos, el orden, las medidas y los tiempos son reales.

| Parte | Quién | Qué dice | Qué se ve |
|---|---|---|---|
| Gancho | C | ¡Espera! Antes de que me tomes… yo estuve en un inodoro. | Cocina con sol. Don Chepe se lleva a la boca un vaso de agua cristalina; el agua del vaso tiene carita y lo frena. A él se le abren los ojos |
| Se regresa el tiempo | C | Me llamo Clara. Sí, ya sé… ahorita no parece. | El agua del vaso gira, se vuelve el remolino del inodoro y se pone café. Clara da vueltas |
| El reto | C | Pero soy noventa y nueve punto nueve por ciento agua. ¡Solo falta sacar lo demás! | Tobogán por la tubería. Letrero: «California, Estados Unidos · pasa de verdad» |
| 1 · Rejas | C | Primero, las rejas: toallitas, juguetes… ¡una bola de boliche! | Las rejas detienen la basura y un rastrillo la sube |
| 2 · Arena y reposo | C | Luego, quietecita: la arena se hunde y la grasa flota. | Agua quieta: caen arena y cáscaras de huevo, arriba queda la nata |
| 3 · Bacterias | B / C | ¡A comer! / Y estas bacterias buenas… ¡se comen la mugre! | Miles de burbujas. Las bacterias se comen los puntitos cafés y el agua se aclara |
| 4 · Tubitos | C | Ahora, tubitos con hoyos trescientas veces más finos que un cabello. | Clara se estira y pasa por un hoyito; las bacterias se quedan afuera. Arranca un cronómetro |
| 5 · Ósmosis | G | Virus, no pasan. Medicinas, tampoco. ¿Agua? Adelante. | La membrana es una puerta con guardia; la aguja de la presión sube |
| 6 · Luz ultravioleta | C | Un baño de luz ultravioleta, por si quedó algo… | Lámparas moradas y Clara con lentes de sol. Destello suave: queda de cristal |
| Tan pura que… | C | Y en cuarenta y cinco minutos quedo tan pura… ¡que me tienen que devolver minerales! | El cronómetro marca 45:00. Le echan minerales como con un salero |
| 7 · Bajo la tierra | C | Después, unos seis meses bajo la tierra. | Corte del suelo con arena y grava; pasan las hojas del calendario |
| Remate | C / DC | Y ahora sí: ¡salud! / ¡Uy…! | Don Chepe se la toma feliz… le suena la panza y sale corriendo al baño |
| Se repite | C | No… ¿otra vez? | Jala la cadena, el agua gira… y el video empieza de nuevo |

Son unas 740 letras: cerca de 50 segundos hablados.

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
