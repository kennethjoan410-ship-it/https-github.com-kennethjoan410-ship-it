# Personajes de la serie «Así funciona por dentro»

Don Chepe sale en cada video nuevo, casi siempre con Lupe, y a veces llega alguien más: Tavo (su aprendiz), Soledad (invitada), Canelo, el perro de Don Chepe, o Almendra, la alarma del cerebro. En cada episodio se ven un poco mejor que en el anterior.

![Lupe, Don Chepe y Canelo](ficha_ep4.jpg)

Así se veían en los episodios 1 a 3: [ficha.jpg](ficha.jpg)

## Regla de estilo: tiernos, nunca realistas

Mejorar a los personajes es hacerlos más tiernos y mejor acabados. Se probó un estilo realista (piel, dientes, ojos y pelo como de verdad, de noche y con música de cuna) y **dio miedo**, así que ya no se usa.

- Cabeza redondita y grande, ojos negros con brillo, cachetes rosados, boquita dibujada y manos gorditas. Nada de colmillos ni dientes marcados.
- Escenas de día, con colores alegres, y música alegre.
- La gente de alrededor también es de juguete: muñequitos cabezones de `v2/gente.js`, `v2/perritos.js` y `v2/carita.js`.
- Lo de adentro del cuerpo también se dibuja amigable: pulmones, cerebro o corazón con carita, no como en un libro de medicina.
- Primero se enseña una imagen; el video viene después. En las pruebas, nadie mueve la boca sin sonido.

## Don Chepe, el mecánico

- **Aspecto:** gorra roja con parche de engranaje y llave, overol azul sobre camisa crema, bigotón gris, pelo canoso, narizota redonda y botas cafés. Tiene su nombre bordado en el pecho.
- **Color de su nombre en pantalla:** rojo `#e8402f`.
- **Personalidad:** paciente y sabe de máquinas. Explica con palabras sencillas y con las manos.
- **Voz (Tella):** «Juan Carlos - Warm and Conversational», voiceId `YExhVa4bZONzeingloMX`.
- **Frases típicas:**
  - «Mira, Lupe: vamos a desarmarla.»
  - «Eso sí: …» (siempre da la advertencia de seguridad).

## Lupe, la curiosa

- **Aspecto:** cola de caballo castaña con liga amarilla, pecas, aretes dorados, sudadera verde con un rayo, jeans y tenis blancos.
- **Color de su nombre en pantalla:** verde `#33c27a`.
- **Personalidad:** pregunta lo mismo que se pregunta el público y se asombra con cada pieza.
- **Voz (Tella):** «Valeria - Casual, Friendly and Chatty», voiceId `JddqVF50ZSIR7SRbJE6u`.
- **Frases típicas:**
  - «¿Cómo…?» (abre el video con la pregunta).
  - «¿Y si…?»
  - «¡Ahora sí entiendo!»
  - «¿Qué máquina desarmamos ahora? ¡Comenta!» (cierra el video).

## Canelo, el perro (desde el episodio 4)

- **Aspecto:** perrito cabezón de peluche, color canela con crema, orejas caídas que sube y baja, ojos negros con brillo, lengüita rosada, collar rojo y placa dorada de engranaje.
- **Color de su nombre en pantalla:** canela `#ffb27a`.
- **Personalidad:** no habla. Ladea la cabeza, mueve la cola y siempre reacciona a lo que pasa.
- **Sonido:** solo gemiditos y jadeos de perro de verdad.

## Tavo, el aprendiz (desde el episodio 5)

- **Aspecto:** niño de cachetes redondos, pelo rizado café con un resorte parado, lentes de taller (goggles) en la frente, lápiz en la oreja, dos rayitas de grasa en el cachete, playera de rayas blancas y turquesa, overol amarillo con su nombre y tenis rojos.
- **Color de su nombre en pantalla:** naranja `#ff9f1c`.
- **Personalidad:** está aprendiendo el oficio con Don Chepe. Se emociona, promete cosas exageradas (que resultan ser verdad) y entiende las cosas en voz alta.
- **Lo que hace reír:** cuando algo truena, el pelo se le esponja y le queda la cara con hollín; luego se sacude como perrito y vuelve a quedar peinado.
- **Voz:** «Francisco» (vidIQ), voiceId `EK54is7sa3aPFLD9BwCC`. Es una voz de adulto; para que suene joven se pasa por `estudio/voz_joven.py` con 1.25 y 1.13.
- **Frases típicas:**
  - «¡Ah, ya entendí!» (y repite la idea con sus palabras).
  - «¿Y si…?» (la imagina en una nube, siempre sale mal).
- **Código:** `v2/tavo.js`. `tavo.cara.pelo.esponja(0 a 1)` le esponja el pelo; `tavo.cara.piel.userData.u.uHo.value` (0 a 1) le pone hollín.

**Trompo, el elefante:** `v2/elefante.js`. Elefantito de peluche que aparece cuando hay que enseñar cuánto pesa o empuja algo. No habla: trompetea.

## Almendra, la alarma del cerebro (desde «3:07 a. m.»)

- **Aspecto:** almendra redondita con casco rojo de bombera (con sirena), guantes blancos, botas y un silbato dorado colgado. Vive adentro del cerebro.
- **Personalidad:** exagerada y valiente: primero grita y después averigua. Aprieta el botón de la adrenalina con las dos manos.
- **De dónde sale:** la amígdala, la parte del cerebro que avisa del peligro, se llama así por la palabra griega para «almendra».
- **Voz:** «Andrea» (vidIQ), voiceId `qHkrJuifPpn95wK3rm2A`, más aguda con `videos/susto/sonido/voces.py` (tono ×1.17).
- **Código:** `v2/almendra.js`.

## Soledad, la gótica (invitada)

![Soledad y Don Chepe gótico](ficha_goticos.jpg)

- **Aspecto:** mujer adulta, más alta que Don Chepe. Pelo negro largo con fleco y puntas moradas, ojos violeta, labios oscuros, vestido negro con encaje morado, gargantilla con una luna, broche de murciélago y botas.
- **Color de su nombre en pantalla:** morado `#9b5cff`.
- **Personalidad:** seria, tranquila y de pocas palabras. Da risa sin proponérselo.
- **Voz (Tella):** «Blue - Melancholic & Reflective», voiceId `xYrwTY3IRh6VBodoZUNN`.
- **Frases típicas:**
  - «¿Me van a desarmar… a mí?»
  - «No. Es que el negro combina con todo.»
- **Reglas:** siempre es adulta, siempre sale vestida y el humor es para toda la familia.

**Don Chepe gótico:** en `personajes.js` también está `chepeGotico`, el mismo Don Chepe con ropa negra y bigote de murciélago, del final del episodio 3.

## Formatos que ya funcionan (1 minuto o menos)

**Reto (episodio 4):** Lupe reta al público, una barra arriba muestra quién va perdiendo, hay niveles con un dato real en cada uno y al final se manda el video a la familia. Sirve para temas del cuerpo y de la vida diaria.

**Promesa con contador (episodio 5):** Tavo promete algo que parece mentira («va a explotar once mil veces antes de que termine este video»), arriba corre un contador de verdad y la cámara se mete en la máquina, con los dos parados en una llave de tuercas flotante. El contador llega a la meta casi al final. Cuando el tiempo se frena se dice en pantalla («cámara lenta»), porque el contador no se frena.

**Desarmar una máquina (episodios 1 y 2):**

1. **Gancho (0 a 3 s):** Lupe hace la pregunta mientras se ve la máquina funcionando.
2. **Desarmado:** Don Chepe la desarma y las piezas se separan en el aire con su nombre.
3. **Rayos X:** cada parte por dentro, una idea por escena y solo datos reales.
4. **La duda de Lupe:** la pregunta que todos tienen («¿Y si…?»).
5. **Rearmado:** las piezas vuelven a su lugar y la máquina arranca.
6. **Seguridad:** Don Chepe da la advertencia.
7. **Cierre:** Lupe pide que comenten cuál será la próxima máquina.

## Episodios

1. **¿Qué hay dentro de una hidrolavadora?** (58.6 s): [videos/hidrolavadora-por-dentro](../videos/hidrolavadora-por-dentro/)
2. **¿Cómo sale luz de la gasolina? La planta eléctrica por dentro** (54 s): [videos/planta-electrica-por-dentro](../videos/planta-electrica-por-dentro/)
3. **¿Por qué gustan tanto las chicas góticas?** (55 s, con Soledad): [videos/chicas-goticas-por-dentro](../videos/chicas-goticas-por-dentro/)
4. **El bostezo: ¿terminas este video sin bostezar?** (58.9 s, con Canelo): [videos/bostezo-por-dentro](../videos/bostezo-por-dentro/)
5. **Este motor V8 va a explotar 11,000 veces** (55 s, con Tavo): [videos/motor-v8-por-dentro](../videos/motor-v8-por-dentro/)
6. **3:07 a. m.: algo camina en tu cocina** (53.9 s, con Almendra; nadie de la casa habla, solo el narrador): [videos/susto](../videos/susto/)

## Cómo cambiar a un personaje

1. **Estilo nuevo (desde el episodio 4):** la cabeza entera (forma, ojos, boca, pelo, bigote y colores) se cambia en `v2/tierno.js`, la gorra en `v2/gorra.js` y la ropa en `v2/ropa.js`. **Estilo viejo (episodios 1 a 3):** en `personajes.js`, dentro de `PERSONAJES`.
2. En Tella, elige otra voz y anota aquí su nombre y su voiceId. Antes de usar una voz en un video que gane dinero, revisa su permiso: los [términos de vidIQ](https://vidiq.com/terms/) sí lo permiten y no piden crédito; el [plan gratis de ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) no (revisado el 31 de diciembre de 2026).
3. Mantén los dos papeles (el que explica y la que pregunta) para que el formato siga funcionando.

## Archivos

- `v2/`: los personajes nuevos, esculpidos de cero. Los usan todos los videos desde el episodio 4.
  - `tierno.js`: las cabezas de Lupe y de Don Chepe, con ojos que parpadean, boca que habla, cejas, pelo y bigote. `gorra.js`: la gorra.
  - `manos.js`: manos con dedos. `cuerpo.js`, `ropa.js`: cuerpo y ropa con costuras y arrugas.
  - `personaje.js`: arma a cada uno y lo pone en una pose. `movimiento.js`: actuación con peso, parpadeos, habla y bostezos.
  - `canelo.js`: el perro de peluche. `materiales.js` y `lente.js`: piel, telas, luz y desenfoque de cine.
  - `prueba/`: para sacar fotos de una sola cabeza, mano o cuerpo mientras se modela (`ver.mjs`).
- `personajes.js`: los personajes viejos (episodios 1 a 3). La copia que usa cada video vive en la carpeta `js/` de ese video.
- `ficha_ep4.jpg`: Lupe, Don Chepe y Canelo con el estilo nuevo. `ficha.jpg`: el estilo viejo. `ficha_goticos.jpg`: Soledad y Don Chepe gótico.
- `estudio/`: los programas para hacer la voz, la música, la mezcla y el video.
