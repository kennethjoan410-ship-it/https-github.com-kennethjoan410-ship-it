# Cuaderno de lo aprendido viendo videos

Antes de cada video nuevo se estudian videos de la web con licencia libre, se **miden** con programas (no «a ojo») y lo que sale se usa en el motor. De esos videos no se copia nada: ni imágenes, ni sonido, ni personajes. Solo se aprende cómo se mueven y cómo se iluminan las cosas.

## 1. La noche de tormenta (para «El susto, milésima por milésima»)

| Qué se estudió | Licencia | Qué se midió | Dónde se usa |
|---|---|---|---|
| [Sprite Fright](https://archive.org/details/sprite-fright-2021), Blender Studio, 2021 | CC BY 4.0 | La noche **no es negra, es azul** (sombras cerca de RGB 6, 14, 22): de 70 a 98 % de la imagen es fría y de 1 a 16 % es cálida, con **una sola** luz cálida. Los ojos son lo más brillante. Entre el personaje y el fondo siempre hay un poco de neblina. 89 tomas; la mitad dura menos de 4.2 segundos. | Color de la noche, la vela como única luz cálida, luz con polvo entre don Chepe y la pared |
| [Lluvia en la ventana y árboles con viento](https://archive.org/details/Flickr-24652601711), Mark Mutti | CC BY 2.0 | Las ramas se mecen **lento**: entre 0.13 y 0.5 veces por segundo (lo normal, una vez cada 3.7 segundos). Las ráfagas cambian de fuerza hasta 7.5 veces en 10 a 30 segundos. El viento **cruza**: llega a un lado del árbol 0.25 segundos antes que al otro. | Un solo viento para todo: ramas, sombras, foco que cuelga, hojas, lluvia, llama y gorro |
| [Gotas en la ventana](https://archive.org/details/raindropsonwindow), Erik Furulund | CC BY 4.0 | 814 carreras de gotas: pasan **46 % del tiempo quietas**, luego corren de golpe (la mitad a menos de 0.07 pantallas por segundo y una de cada cien a 0.87). Bajan en zigzag, no en línea recta. | Las gotas del vidrio en la primera toma (`videos/susto/js/gotas.js`) |
| [Lluvia que corre por el vidrio](https://archive.org/details/rain-flowing-over-window-glass), Karel Kulhavý | CC BY-SA 4.0 | Quietas 52 % del tiempo; zigzag de 0.23. | Igual que la anterior: confirma los números |
| [Rayo en cámara lenta](https://archive.org/details/IMB_SF_R28_C7), Ivan Bridgewater | CC BY 3.0 | Un relámpago no es **un** destello: fueron tres en el mismo lugar, con el dibujo del rayo un poco distinto cada vez y brillo de 110, 12 y 23. | El relámpago parpadea 2 o 3 veces y su dibujo cambia |

### Reglas que quedaron

- Noche azul, con una luz cálida que se mueve. Para verse bien en el celular, más clara que la del cine: el gris de en medio entre 35 y 45 (de 255) y los brillos arriba de 235.
- El viento se calcula **una sola vez** y todo lo obedece; así nada se mueve por su cuenta.
- Lo que está lejos de la pared hace sombra borrosa; lo que está cerca, sombra marcada.
- Las gotas se quedan quietas casi la mitad del tiempo. Si todas corren al mismo tiempo, se ve falso.
- El relámpago parpadea, pero nunca más de 3 veces por segundo, para no molestar a personas sensibles a los destellos.
- El trueno llega **después** de la luz, y si la tormenta se acerca llega cada vez más pronto (en la prueba: 0.80, 0.70 y 0.60 segundos).
- Una gota es un lente: adentro se ve lo de atrás **al revés**. Con eso solo ya deja de parecer una bolita pintada.
- Si se quiere congelar o regresar el tiempo, todo (ropa, gorro, llama, hojas, lluvia y también el sonido) tiene que calcularse a partir del segundo, nunca «sumando cuadro por cuadro».

## 2. Adentro del cuerpo (para el video completo de «3:07 a. m.»)

| Qué se estudió | Licencia | Qué se midió | Dónde se usa |
|---|---|---|---|
| [How the Ear Functions](https://archive.org/details/HowtheEa1940), Karl Kurt Bosse, 1940 | Dominio público | El sonido se dibuja como **franjas suaves de luz** que cruzan el canal. Martillo y yunque se mecen juntos, como una sola palanca, y el estribo empuja como un émbolo. Se mueven 1.6 veces por segundo mientras las franjas pasan 3 veces por segundo. Fondo oscuro y orillas brillantes. | La onda que entra a la oreja y el vaivén de los huesitos (`js/adentro/oido.js`) |
| [Heart and Circulation](https://archive.org/details/Heartand1937), ERPI Classroom Films, 1937 | Dominio público | El corazón **no late como globo**: se acorta 17 % a lo alto y 16 % a lo ancho, y se queda quieto un momento tanto lleno como apretado. Apretar tarda casi lo mismo que llenarse. | El latido con pausas (`js/adentro/corazon.js`) |

### Reglas que quedaron

- Adentro del cuerpo no hay «cielo»: la luz viene de una sola orilla, el fondo se pierde en lo oscuro y las orillas de la carne brillan como si la luz la atravesara.
- El clima sigue adentro: el mismo relámpago, el mismo viento y el mismo polvo que en el cuarto. Así el viaje se siente una sola noche y no ocho dibujos pegados.
- El pelo se hace con capas de piel. Con pocas capas se le ven puntitos; con el doble (y más juntas en la punta) cada pelo sale continuo. Mojado: pelo corto, junto y para abajo, con brillo de agua.
- Si algo transparente (una regla, un vidrio) no deja su profundidad, el lente lo desenfoca por partes.
- Si un personaje cambia de lugar para la toma siguiente, el cambio va **en el corte**, no un instante antes: si no, desaparece dos cuadros.
- El sonido de un latido o de un huesito es muy grave y la bocina de un celular no lo toca. Hay que darle «cuerpo» entre 200 y 1500 hercios y medirlo en esa banda, no con audífonos.
- La voz se empareja midiendo cada frase como se oye en un celular; lo demás se agacha un poquito **antes** de que empiece a hablar.
- Lo que va pegado a algo que se mueve (los tubos del corazón) tiene que **viajar con él**: la punta sigue al corazón completa y el resto se va soltando de a poco. Si no, en cada latido se separa.
- Si un tubo se ve plano como listón, es que se está dibujando por dentro. Se voltea y ya se ve redondo.
- Una luz roja que gira también cuenta como destello, aunque no parpadee. Se mide con la regla de seguridad (no más de 3 por segundo en una cuarta parte de la imagen) y, si se pasa, **se baja la velocidad de la vuelta**: aquí de 1.15 a 0.62 vueltas por segundo. Bajarle solo el brillo no alcanzó.
- Una cosa que cae encima de alguien (la olla de Canelo) se detiene donde toca de verdad: se inclina y descansa en la nariz. Antes de dibujarla se calcula si cabe; si entra derecha hasta los ojos, atraviesa la cabeza.
- Los destellos se miden en **todo** el video, no solo en los relámpagos. Aquí los relámpagos estaban bien y los que se pasaban eran otros: la onda que entra al oído, los latidos y los anillos del camino del aire. Se arregló con una onda más suave, latidos de no más de 3 por segundo, y anillos que pasan más despacio y con el movimiento difuminado, como en una cámara.
- Lo que comparten todas las escenas (el aire con polvo, el lente) tiene que **empezar siempre igual**: lo que una escena no pide vuelve a su valor de siempre. Aquí el aire guardaba los datos de la escena anterior y la pared del cuarto cambiaba de tono a media toma. Al oído le pasaba lo mismo con el tono de las sombras. Se comprueba con `dos_ordenes.js`, que dibuja las escenas de ida, de vuelta y cada una en una página nueva: la diferencia debe ser 0.
- Si se corrige una pieza que usan varias escenas (un tubo, una luz), hay que volver a dibujar **todas** las partes donde sale, no solo la que se estaba mirando. La rama del gatito salió casi negra dos segundos y café los otros dos. Se revisa con `uniones.py`.

## 3. Cohetes, bola de espejos y confeti (para «¡Feliz 2027!»)

Videos estudiados, todos de archive.org con permiso de uso: «Fireworks HD» y «Fireworks Slow Motion» (Jeffrey Beach, CC BY 3.0), «Lake Tahoe 4th of July Fireworks» (Scott Schrantz, CC BY 2.0) y «Disco Mirror Ball» (Mário J. R. Matos, CC BY 4.0). Solo se midieron; nada de ellos sale en el video.

- **Un cohete revienta rapidísimo y luego casi se detiene.** Llega a la mitad de su tamaño en 0.13 s (hasta 0.33 s). El brillo mayor es entre 0.3 y 0.5 s, y lo normal es que dure 1.5 s (de 1.2 a 2.5). Los dorados que cuelgan duran más.
- **El humo se queda** y el siguiente cohete lo pinta de su color.
- **El agua** repite los cohetes un poco más anchos (1.17 veces) y un poco más oscuros (0.82).
- **La bola de espejos** tiene un solo brillo fuerte, rayitas negras entre espejo y espejo, y algunos espejitos sueltos que agarran color. Con humo se ven los rayos. La velocidad de la vuelta no se pudo medir, porque en ese video la luz parpadea.

### Reglas que quedaron

- La neblina con luz se pone poquita. Con mucha (0.055) lavaba todos los colores; con seis veces menos (0.009) se ven los rayos y el azul de la noche sigue profundo.
- Cuando algo se rompe en pedacitos, **todo se raja en el mismo golpe** y después van saliendo los pedazos. Por las rajaduras se ve la luz de lo que viene atrás.
- Un pedacito que sale disparado para abajo necesita que su hora de tocar el suelo sea mayor que cero; si no, se queda como cuadrito negro.
- Los brincos **caen** en el golpe de la música (no despegan en el golpe). Así se siente que bailan.
- El confeti que pasa cerca de la cámara cae por los lados, para no tapar las caras.
- El trueno llega después de la luz: a 40 metros, 0.12 s. Así se puso cada cohete.
- El número escrito con cohetes se lee si las chispas van en el **borde** del número y se queda prendido hasta el final.
- Para que se vea que bailan: el peso va a un pie y el otro se levanta, el cuerpo se ladea con la cadera, y la mano que está arriba va suelta (la de la cintura casi no se mueve). Solo mecerse se veía tieso.
- Cada cohete importante necesita su pedazo de cielo vacío: el corazón no se entendía hasta que se quitó el dorado que le caía encima.
