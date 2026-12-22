# Por qué ya casi nadie puede robar un banco

Reel de 59 segundos con muñecos de palitos. Memo intenta robar un banco con un plan muy malo y cada defensa del banco le gana un punto. Es comedia: solo enseña defensas que ya son públicas, no hay armas y no explica cómo saltárselas.

El video final está en `videos/reels/por-que-nadie-roba-bancos/`.

## Personajes

| Quién | Qué hace |
|---|---|
| Memo | El ladrón, de los malos |
| Goyo | El guardia dormilón que explica todo |
| Doña Tencha | La clienta brava de la cola |
| Doña Chelo | La cajera que toca el botón |
| Lic. Candado | El gerente |
| Agente Paz y Galleta | La policía y su perrita |
| Pipo | El niño que lleva el marcador |
| El Desconocido | El que llama por teléfono |

Se ven todos juntos en `personajes.jpg`. El banco del video, "Banco Segurito", es inventado.

## Hacerlo de nuevo

Desde esta carpeta, en este orden:

| Paso | Qué hace |
|---|---|
| `python3 1_voz.py` | Une las voces de `voz/`, les quita silencios y mide el tiempo de cada palabra. |
| `python3 2_musica.py` | Toca la música original, estilo jazz de ladrones. |
| `python3 3_mezcla.py` | Junta voces, música y efectos. Los efectos son de vidIQ y hay que bajarlos: mira `sonidos.txt`. |
| `node 4_video.mjs` | Dibuja el video (unos 12 minutos) y le pega el sonido. |

Para revisar sin esperar:

- `node 4_video.mjs --escala 0.4 --salida borrador.mp4` hace un borrador.
- `node 4_video.mjs --desde 300 --hasta 420` vuelve a dibujar solo esos cuadros.
- Para que el video completo tarde la mitad, dibújalo en tres terminales a la vez y al final únelo:
  - `node 4_video.mjs --desde 0 --hasta 599 --sin-unir --hilos 2`
  - `node 4_video.mjs --desde 600 --hasta 1199 --sin-unir --hilos 2`
  - `node 4_video.mjs --desde 1200 --hasta 1772 --sin-unir --hilos 2`
  - `node 4_video.mjs --desde 99999` une las partes, pega el sonido y hace la portada.
- `node ver_eventos.mjs` dice en qué segundo pasa cada cosa y cada pisada.
- `node ver.mjs Banco <lista.json> <hoja.jpg>` saca fotos sueltas.

Necesita `npm ci` en `motor/`, ffmpeg, fluidsynth con la fuente FluidR3 GM, y en Python: numpy, scipy, mido y faster-whisper.

## Dónde está cada cosa

- `guion.json`: lo que dice cada quien. Lo marcado con `*` sale resaltado.
- `motor/src/banco/`: el mundo y los muñecos.
  - `eventos.ts`: el segundo de cada cosa, sacado de la voz. El video, la música y los efectos salen de ahí, por eso siempre van juntos.
  - `escenas.ts`: lo que hace cada personaje en cada momento.
  - `actuar.ts`: mueve brazos, manos y pies con resortes, para que se vean sueltos.
  - `miembro.ts` y `monito.ts`: cómo se dibuja un brazo, una mano y un muñeco.
  - `elenco.ts`: la ropa y la cara de cada personaje.
  - `camara.ts`: las tomas.
  - `letreros.tsx`: marcador, sellos, globos y lupas.

La llamada del estafador no tiene voz: es un "bla bla" hecho por código, y lo que dice sale escrito en el globo.

## Datos y fuentes

| Lo que dice el video | Fuente |
|---|---|
| De cada 100 bancos robados, 97 tenían cámaras (1,327 de 1,362 lugares, Estados Unidos, 2023) | FBI |
| Más de nueve mil asaltos al año en Estados Unidos (9,388 en 1991) | The Conversation |
| Poco más de mil (1,263 en 2023) | FBI |
| En Dinamarca, cero asaltos a bancos en 2022 | Finansforbundet |
| Hay un botón que avisa a la policía sin sonar | Reglas de seguridad de bancos de Estados Unidos (12 CFR 326.3), Wikipedia |
| La caja fuerte tiene reloj y hay que esperar | ASU POP Center, Wikipedia |
| Algunos fajos llevan tinta y otros rastreador | FBI, ASU POP Center, Wikipedia |
| Nunca des tu clave: el banco no pide claves completas; si algo no cuadra, cuelga y llama tú | Banco de España |

En el video, la tinta y el rastreador llevan la nota "lo usan algunos bancos", porque no todos los usan. El video no dice cuántos minutos hay que esperar, porque cambia en cada banco, ni da cifras de Guatemala, porque no encontramos una fuente confiable.

- FBI, *Bank Crime Statistics 2023*: https://www.fbi.gov/file-repository/bank-crime-statistics-2023-091724.pdf
- The Conversation (2022): https://theconversation.com/bandits-are-losing-interest-in-robbing-banks-as-some-crimes-no-longer-pay-190520
- Finansforbundet, sindicato de empleados de banca de Dinamarca: https://finansforbundet.dk/en/news/2022/for-the-first-time-ever-a-full-year-without-a-bank-robbery/
- ASU Center for Problem-Oriented Policing: https://popcenter.asu.edu/problems/robbery_banks/4
- Alarma que avisa a la policía: https://www.law.cornell.edu/cfr/text/12/326.3 (regla) y https://en.wikipedia.org/wiki/Panic_button (botón escondido y sin ruido)
- Cajas con reloj: https://en.wikipedia.org/wiki/Time-delay_combination_locks
- Fajos con tinta: https://en.wikipedia.org/wiki/Dye_pack
- Banco de España, *Consejos para prevenir el fraude en operaciones bancarias*: https://www.bde.es/f/webbe/INF/MenuHorizontal/AreasActuacion/conducta/ficheros/Sesion1GuiaConsejosparaprevenirelfraudeenoperacionesbancarias.pdf
