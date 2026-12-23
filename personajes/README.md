# Personajes de la serie «Así funciona por dentro»

Don Chepe y Lupe salen en cada video nuevo, y a veces llega alguien más: Soledad (invitada) o Canelo, el perro de Don Chepe. En cada episodio se ven un poco mejor que en el anterior.

![Lupe, Don Chepe y Canelo](ficha_ep4.jpg)

Así se veían en los episodios 1 a 3: [ficha.jpg](ficha.jpg)

## Don Chepe, el mecánico

- **Aspecto:** gorra roja con parche de engranaje y llave, overol azul sobre camisa crema, bigotón gris, pelo canoso, un diente de oro y botas cafés.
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

- **Aspecto:** perrito color canela con blanco, orejas dobladas, collar rojo y placa de engranaje.
- **Color de su nombre en pantalla:** canela `#ffb27a`.
- **Personalidad:** no habla. Ladea la cabeza, mueve la cola y siempre reacciona a lo que pasa.
- **Sonido:** solo gemiditos y jadeos de perro de verdad.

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

## Formato de cada video (1 minuto o menos)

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
4. **El bostezo: ¿terminas este video sin bostezar?** (en proceso, con Canelo): [videos/bostezo-por-dentro](../videos/bostezo-por-dentro/)

## Cómo cambiar a un personaje

1. **Estilo nuevo (desde el episodio 4):** la cara se cambia en `v2/caras.js` (forma, ojos, boca, dientes y colores), el pelo en `v2/peinado.js` y la ropa en `v2/ropa.js`. **Estilo viejo (episodios 1 a 3):** en `personajes.js`, dentro de `PERSONAJES`.
2. En Tella, elige otra voz y anota aquí su nombre y su voiceId.
3. Mantén los dos papeles (el que explica y la que pregunta) para que el formato siga funcionando.

## Archivos

- `v2/`: los personajes nuevos, esculpidos de cero. Los usan todos los videos desde el episodio 4.
  - `caras.js`, `cabeza.js`, `ojos.js`, `boca.js`: la cara, con párpados, dientes, lengua y labios que hablan.
  - `peinado.js`, `pelo.js`: pelo, cejas, bigote y gorra. `manos.js`: manos con dedos. `cuerpo.js`, `ropa.js`: cuerpo y ropa con arrugas.
  - `personaje.js`: arma a cada uno y lo pone en una pose. `movimiento.js`: actuación con peso, parpadeos, habla y bostezos.
  - `canelo.js`: el perro, con pelo de verdad. `materiales.js` y `lente.js`: piel, telas, luz y desenfoque de cine.
- `personajes.js`: los personajes viejos (episodios 1 a 3). La copia que usa cada video vive en la carpeta `js/` de ese video.
- `ficha_ep4.jpg`: Lupe, Don Chepe y Canelo con el estilo nuevo. `ficha.jpg`: el estilo viejo. `ficha_goticos.jpg`: Soledad y Don Chepe gótico.
- `estudio/`: los programas para hacer la voz, la música, la mezcla y el video.
