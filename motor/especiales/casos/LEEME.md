# Serie «¿Fue Memo?»

Cada video es un **robo de verdad**. Memo siempre es el primer sospechoso, el Inspector Niebla investiga con voz de misterio
y salen la persona a la que le robaron, los testigos y quien sí lo hizo. Dura menos de un minuto y siempre termina igual:
«Suscríbete… o quedas como sospechoso».

## La forma de cada caso

1. Grito de la persona robada (gancho, segundo 0).
2. El Inspector dice lugar y año, y qué se llevaron.
3. Memo: «¿Y por qué me ven a mí?» → título «¿Fue Memo?» con el número de caso.
4. Dos o tres pistas (tarjeta PISTA 1, PISTA 2…) con un chiste cada una.
5. Testigos y falsos sospechosos.
6. «¿Y tú… de quién sospechas?» → tablero con las tarjetas (para que la gente comente).
7. Cómo lo atraparon, quién fue y cuánto le dieron → sello CASO CERRADO.
8. Memo: «¿Ven? ¡Yo no fui!» … y le descubren algo escondido.
9. «¡Suscríbanse!» y vuelta al principio.

Reglas: misterio tierno, nunca de miedo. Sin armas, sin sangre y sin enseñar a robar. Los datos son reales y van con su fuente;
el Inspector, Memo y las bromas son inventados, y eso se dice en la descripción.

## Quién habla

| Personaje | Voz (Tella) | Estabilidad |
|---|---|---|
| Inspector Niebla | `HIkzxzvsigFIynXHHKhU` | 0.4 |
| Memo | `R2Pq3ERXfDMQB548iPNB` | 0.35 |
| la princesa / los niños | `cXc71f0YJUpgE7PMi4jF` | 0.35 |
| Natalia | `7oWaNuEsJgbzQDsg87PN` | 0.35 |
| el príncipe | `z3kTTwYbQrmL7ckdGcJi` | 0.35 |
| Jean, el vecino | `qiGfuDGw5IfZ7sLZHB6k` | 0.35 |
| Constant Polari | `nMvZRihyU408YNgNXHuX` | 0.35 |
| el pintor | `Z3Yo0ZDlF39g2TT3XYHx` | 0.35 |
| el guardia | `ry5hf8kInT1Iz3woAoJS` | 0.35 |
| el plomero | `dcEM0WOwbt9XwI31mBIu` | 0.35 |
| Picasso (voz cualquiera, no lo imita) | `LcMajEnHqf3tUTha5ppa` | 0.35 |
| Peruggia | `85ilFs2t5qHaaSGUtLFW` | 0.35 |
| la tendera | `tbfu7H6JPPlpF9clW89V` | 0.35 |
| el abuelito | `N2HSRirbsHTZ8DE2WqjB` | 0.35 |

Las grabaciones completas están en `voces/` (A a E) y ya sirven para los tres casos. Cada frase de `caso*/guion.json` dice de qué
grabación y de qué segundo a qué segundo sale. Frases que se repiten en todos los casos (el «kit»): «¿Fue Memo?», «¿Y tú… de quién
sospechas?», «¡Caso cerrado!», «Suscríbete… o quedas como sospechoso», «¿Y por qué me ven a mí?», «¿Ven? ¡Yo no fui!»,
«Eh… ¡suscríbanse!» y la tos del Inspector (C, 111.47 a 112.60).
Ojo: en «Vincenzo Peruggia» (caso 2) la voz casi dice «Perulla»; si se vuelve a grabar, pedir «Perúyia».

## Hacer un caso

```
python3 -B 1_voz.py caso1             # une las voces y saca el tiempo de cada palabra
python3 -B caso1/2_musica.py          # música propia del caso (musica.mid y musica.wav)
python3 -I -B caso1/3_mezcla.py       # voces + música + efectos, a −14 LUFS (mezcla.wav)
node 4_video.mjs --borrador           # borrador chico para revisar
node 4_video.mjs --portada --crf 22   # video final y portada, en videos/reels/<nombre>/
```

El video final sale más rápido en tres procesos a la vez: `--sin-unir --hilos 2` con `--desde 0 --hasta 599`, `600 1199` y `1200 1766`;
luego `--desde 99999 --portada --crf 22` une las partes y hace la portada.

- `node ver.mjs Caso1 <lista.json> <hoja.jpg> 0.3 5` saca fotos sueltas; `node ver_eventos.mjs caso1` dice el segundo exacto de cada cosa que pasa.
- `orquesta.py`: los 16 instrumentos y la «firma» de tres notas de la serie (fue-Me-mo): `firma(t, 'pregunta' | 'inocente' | 'culpable')`.
- `estudio.py`: herramientas para mezclar. `CLIMAS` es el tono de cada voz: `investiga` (grave, cerquita y con eco: el Inspector buscando pistas),
  `cuenta` (el mismo, cuando solo cuenta), `salon`, `pasillo` y `recuerdo`.
- `sonidos.txt`: qué sonidos de la biblioteca se usan.
- El dibujo está en `motor/src/casos/`: `elenco.ts` (personajes), `lugares.ts`, `utileria.ts` (lupa, llave, paraguas…), `escenas/`, `eventos.ts`
  (los momentos, que usan el dibujo y el sonido a la vez), `camara.ts`, `letreros.tsx`, `Caso1.tsx` y `Portada.tsx`.

Para un caso nuevo: su `guion.json`, sus momentos y escenas, una composición `Caso2` y `Caso2Portada` en `entrada.tsx`, su nombre en `CASOS`
de `4_video.mjs`, y su `2_musica.py` y `3_mezcla.py`.

## Datos y fuentes

### Caso 1. Las joyas de la princesa (Bruselas, 1829)
- Noche del 25 al 26 de septiembre de 1829, palacio del príncipe de Orange en Bruselas. La pareja no estaba. El inventario oficial cuenta 75 piezas.
- Pistas: un vidrio roto en la puerta de la terraza, cerillos quemados y una huella de zapato que se comparó con los zapatos de quienes trabajaban en el palacio: no coincidió con nadie.
- La camarera Natalia guardaba la única llave. Los rumores culparon al esposo de la princesa, que tenía deudas de juego; en 1834 su nombre quedó limpio.
- Recompensa: 25,000 florines.
- Casi dos años después (julio de 1831), en Nueva York, el vecino Jean Roumage avisó: la compañera del ladrón, enojada por un pleito, le había enseñado diamantes. Había joyas en un paraguas y un bastón huecos, y perlas dentro de una vela.
- Constant Polari confesó en diciembre de 1833 que lo hizo solo: vio una escalera sin cuidar y se le ocurrió brincar el muro. El 8 de marzo de 1834 le dieron 15 años.
- Fuentes: [tesis de Marius Draaisma, Universidad de Groninga](https://be1830.be/onewebmedia/De%20affaire%20Polari%20(juwelenroof%20Willem%20van%20Oranje).pdf) · [expediente del tribunal de Estados Unidos](https://law.resource.org/pub/us/case/reporter/F.Cas/0019.f.cas/0019.f.cas.1336.pdf) · [Jenni Wiltz, historiadora de joyas](https://girlinthetiara.com/the-hunt-for-anna-pavlovnas-stolen-jewels/) · [litografía de 1829, Rijksmuseum](https://europeana.eu/item/90402/RP_P_OB_87_547)

### Caso 2. La Mona Lisa (París, 21 de agosto de 1911)
- Pasó más de un día hasta que un pintor avisó que faltaba; pensaban que le estaban tomando fotos.
- El vidrio y el marco aparecieron en una escalera de servicio, con una huella de pulgar. Un plomero le abrió la puerta al ladrón creyendo que trabajaba ahí.
- Picasso y el poeta Apollinaire fueron interrogados y quedaron libres de culpa.
- Vincenzo Peruggia ayudó a hacer el vidrio que protegía el cuadro. Lo interrogaron dos veces y lo tenía en un baúl con doble fondo. Lo atraparon en Florencia en diciembre de 1913 al querer venderlo; decía que lo regresaba a su casa.
- Fuentes: [History](https://www.history.com/articles/the-heist-that-made-the-mona-lisa-famous) · [Smithsonian](https://www.smithsonianmag.com/arts-culture/stolen-how-the-mona-lisa-became-the-worlds-most-famous-painting-16406234/) · [Wikipedia](https://en.wikipedia.org/wiki/Vincenzo_Peruggia)

### Caso 3. El peor falsificador (Nueva York, 1938 a 1948)
- Emerich Juettner, viudo, hacía billetes de un dólar en papel corriente y escribió «Wahsington». Nunca pagaba dos veces en la misma tienda.
- El Servicio Secreto lo buscó diez años (expediente 880). En enero de 1948 unos niños encontraron billetes y placas en un terreno baldío y jugaban póker con ellos.
- Tenía más de 70 años. Le dieron un año y un día, y una multa de un dólar. Ganó más con la película de 1950 sobre su caso que con sus billetes.
- Fuentes: [Snopes](https://www.snopes.com/fact-check/mister-880/) · [Wikipedia](https://en.wikipedia.org/wiki/Emerich_Juettner)
