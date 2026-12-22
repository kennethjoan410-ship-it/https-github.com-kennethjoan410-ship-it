# Personajes de la serie «Así funciona por dentro»

Don Chepe y Lupe salen en cada video nuevo, y a veces llega alguien invitado, como Soledad. Si algún día quieres cambiar a uno, se cambia aquí y en `personajes.js`, y listo.

![Don Chepe y Lupe](ficha.jpg)

## Don Chepe, el mecánico

- **Aspecto:** gorra roja, overol azul sobre camisa crema, bigote, pelo canoso y botas cafés.
- **Color de su nombre en pantalla:** rojo `#e8402f`.
- **Personalidad:** paciente y sabe de máquinas. Explica con palabras sencillas y con las manos.
- **Voz (Tella):** «Juan Carlos - Warm and Conversational», voiceId `YExhVa4bZONzeingloMX`.
- **Frases típicas:**
  - «Mira, Lupe: vamos a desarmarla.»
  - «Eso sí: …» (siempre da la advertencia de seguridad).

## Lupe, la curiosa

- **Aspecto:** cola de caballo oscura con liga amarilla, sudadera verde, jeans y tenis blancos con suela coral.
- **Color de su nombre en pantalla:** verde `#33c27a`.
- **Personalidad:** pregunta lo mismo que se pregunta el público y se asombra con cada pieza.
- **Voz (Tella):** «Valeria - Casual, Friendly and Chatty», voiceId `JddqVF50ZSIR7SRbJE6u`.
- **Frases típicas:**
  - «¿Cómo…?» (abre el video con la pregunta).
  - «¿Y si…?»
  - «¡Ahora sí entiendo!»
  - «¿Qué máquina desarmamos ahora? ¡Comenta!» (cierra el video).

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

## Cómo cambiar a un personaje

1. En `personajes.js`, dentro de `PERSONAJES`, cambia `nombre`, `rol`, `acento` (el color del nombre) y los colores de piel, ropa y pelo.
2. En Tella, elige otra voz y anota aquí su nombre y su voiceId.
3. Mantén los dos papeles (el que explica y la que pregunta) para que el formato siga funcionando.

## Archivos

- `personajes.js`: todos los personajes en 3D (Three.js), con sus poses: señalar, pensar, festejo, asombro y otras. La copia que usa cada video vive en la carpeta `js/` de ese video.
- `ficha.jpg`: Don Chepe y Lupe juntos.
- `ficha_goticos.jpg`: Soledad y Don Chepe gótico.
