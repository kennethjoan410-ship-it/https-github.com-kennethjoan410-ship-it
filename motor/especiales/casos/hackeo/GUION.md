# «¡Me hackearon!»: el robo al banco, contado por la impresora

Serie «¿Fue Memo?», estilo cine. Menos de un minuto. La única testigo es **Doña Tinta**, la impresora del piso 10:
los ladrones la apagaron para que nadie viera los pagos en papel. Memo, el Inspector, Doña Tinta y el virus son
inventados; los datos son reales. Se cuenta lo que pasó, nunca cómo se hace.

| # | Quién | Lo que dice | Lo que se ve |
|---|---|---|---|
| 1 | Tinta | ¡Yo no me descompuse… ¡me HACKEARON! | cara de cerca; pega un brinco y la cámara salta hacia atrás |
| 2 | Tinta | ¡Para robarse casi mil millones de dólares! | le salen hojas a jalones; el contador llega a $951,000,000 |
| 3 | Memo (ya grabado) | ¿Y por qué me ven a MÍ? | la linterna se le va encima |
| 4 | Inspector (ya grabado) | ¿Fue… MEMO? | el título sale impreso, con su foto de ficha |
| 5 | Tinta | Yo imprimo cada pago de este banco… ¡por eso me callaron! | de día, contenta; baja el virus y le tapa la boca con cinta |
| 6 | Tinta | Todo empezó con un correo: «Busco trabajo, aquí está mi currículum». Alguien lo abrió… ¡y adentro venía el VIRUS! | PISTA 1; enero de 2015; el virus con corbata; revienta la pantalla |
| 7 | Tinta | Se escondieron un año entero… ¡y yo ni cuenta me di! | PISTA 2; ciudad de neón adentro de la computadora; el calendario pasa doce hojas; ojitos en los estantes |
| 8 | Tinta | Un jueves en la noche… ¡mandan 35 pagos! | PISTA 3; jueves 4 de febrero, 8:36 p. m.; 35 sobres con alas |
| 9 | Tinta | El viernes, aquí está cerrado. El sábado, cerrado en Nueva York. Y el lunes… ¡feriado en Filipinas! ¡Nadie contestaba! | tres ciudades con su letrero de CERRADO y tres teléfonos sonando |
| 10 | Tinta | Pero el dinero iba a la calle Júpiter… ¡y así se llama un barco prohibido! ¡Alarma! | letrero de la calle; el barco JÚPITER; 30 pagos detenidos |
| 11 | Memo (ya grabado) | ¡Yo ni sé NADAR! | visor y flotador de patito; quedan 5 pagos |
| 12 | Tinta | Y en otro pago… ¡escribieron mal fundación! ¡Devuelto! | el lápiz rojo corrige; sello; regresan 20 millones |
| 13 | Tinta | Aun así… volaron ochenta y un millones. | 4 sobres con alas y el virus de pasajero |
| 14 | Tinta | El FBI culpa a Corea del Norte… y ellos lo niegan. | dos periódicos |
| 15 | Inspector (ya grabado) | Caso… ¡ABIERTO! | expediente y sello; «10 años después, siguen investigando» |
| 16 | Memo (ya grabado) | ¿Ven? ¡YO no fui! | aureola de disfraz |
| 17 | Tinta | Memo… ¿cuál es tu contraseña? | ella lo ve de reojo; el virus se asoma con su libreta |
| 18 | Memo (ya grabado) | Uno, dos, tres, cuatro. | caen cuatro teclas de oro y el virus las apunta |
| 19 | Tinta | ¡Ay, Memo! | todos se tapan la cara |
| 20 | Memo (ya grabado) | Eh… ¡SUSCRÍBANSE! | baja el botón; se va la luz, la linterna vuelve a encontrar a Tinta y empieza otra vez |

Consejo en pantalla: «No abras archivos de desconocidos».

## De dónde sale cada dato

- La impresora del cuarto seguro del piso 10, el correo de enero de 2015, los 35 pagos por 951 millones del jueves
  4 de febrero de 2016 a las 8:36 p. m., los días cerrados, la calle Júpiter, lo que se detuvo y lo que se perdió, y
  lo que dicen el FBI y Corea del Norte: [BBC](https://www.bbc.com/news/stories-57520169).
- La bandeja vacía de la impresora, según la denuncia a la policía:
  [Insurance Journal](https://www.insurancejournal.com/news/international/2016/03/16/402017.htm).
- La palabra «fundación» mal escrita y el pago devuelto: [Fortune](https://fortune.com/2016/03/10/typo-bangladesh-bank-heist/).
- La alarma por el nombre del barco: [The Business Standard](https://www.tbsnews.net/node/263998).

Cuentas: 81 + 20 + 850 = 951 millones; 4 + 1 + 30 = 35 pagos. Se han recuperado unos 15 (Wikipedia) o 16 (BBC) de los
81 millones, y el caso sigue abierto. En los periódicos dibujados no hay frases entre comillas, para no inventar citas. No se nombra a personas vivas.

- Cuántos pagos se detuvieron (30) y cuántos pasaron (5): [Wikipedia](https://en.wikipedia.org/wiki/Bangladesh_Bank_robbery).

## La voz de Doña Tinta

Es una voz inventada aquí mismo, gratis, con un programa libre (Qwen3-TTS, licencia Apache 2.0): primero se diseñó la voz
con una descripción («señora chismosa, exagerada y simpática») y después se grabaron todas las frases con esa misma voz.
No imita a nadie. `0_tinta.py` une las mejores tomas en `../voces/T.mp3`. Memo y el Inspector usan frases que ya estaban grabadas.
