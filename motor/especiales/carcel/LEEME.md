# El escape imposible (Memo, parte 2)

Continuación del reel del banco: Memo ya está preso y prueba cuatro planes para escaparse. Todos fallan.
Va con el mismo estilo (monitos planos con contorno, mundo 3D, brazos sueltos) y con personajes nuevos.

Video final: `videos/reels/por-que-nadie-escapa-de-la-carcel/` (59.6 s, 1080x1920, se repite sin corte).

## Personajes

Los dibujos están en `motor/src/carcel/elenco.ts`. Memo y Don Goyo son los del banco.

| Quién | Qué hace |
|---|---|
| Memo (`MemoPreso`) | Uniforme completo a rayas y el número 000 |
| Don Goyo | Narra; ahora cuida la cárcel |
| Don Chucho (`Chucho`) | Compañero de celda; teje la bufanda que sirve de cuerda |
| Directora Rejas (`Rejas`) | Da la noticia del final |
| Sargento Graznido (`Ganso`) | El ganso guardia; `new Ganso(false)` es la tropa sin gorra |
| Inge Latido (`Latido`) | Oye el corazón de quien va escondido |
| El Doble (`Doble`) | Muñeco de almohada y trapeador |

- `bufanda.ts`: la cinta de colores que sigue cualquier curva.
- `muro.ts`: el muro de noche, con ventana, torre, reflector y jardín.

## Guion

1. **Memo** (bajando por la bufanda): ¡Ya me ESCAPÉ! *(se prende el reflector, graznan los gansos)*
   **Don Chucho:** ¡Oiga! ¡Esa es mi bufanda!
   **Don Goyo:** ¿Escaparse de la cárcel? Hoy es casi IMPOSIBLE. Mira.
2. **Memo:** Paso uno: ¡un muñeco en mi cama!
   **Directora Rejas:** Uno, dos… ¿¡una almohada!?
   **Don Goyo:** Tarde. A todos los cuentan: ¡mínimo cinco veces al día! *(1–0)*
3. **Memo:** Paso dos: ¡me voy en la ropa sucia!
   **Inge Latido:** ¡Shhh! ¡Oigo un corazón! — **Memo:** ¡Cállate, corazón!
   **Don Goyo:** Ese aparato siente tus latidos… ¡a través del camión! *(2–0)*
4. **Memo:** Paso tres: ¡no hay perros! *(¡HONK!)*
   **Don Goyo:** No. ¡Hay GANSOS! En Brasil, cuidan una cárcel de verdad.
   **Memo:** ¡Ay, ay, ay! ¡Mi zapato! *(3–0)*
5. **Memo:** Paso cuatro: ¡nadando! *(¡splash!)* Brrr…
   **Don Goyo:** De Alcatraz lo intentaron treinta y seis. Oficialmente… nadie lo logró. *(4–0)*
6. **Memo:** ¡Ahora sí! ¡Soy LIBRE!
   **Don Goyo:** Nueve de cada diez vuelven… en menos de un año. *(5–0)*
7. **Directora Rejas:** Memo… hoy salías libre. — **Memo:** ¿¡QUÉ!?
   **Directora Rejas:** Pero, por escaparte… ¡hasta cinco años más!
8. **Don Goyo:** ¿Qué intenta Memo en la parte tres? ¡Comenta! Y suscríbete… o te pica el ganso.
   **Don Chucho** (de noche): Psst… mijo… toma esta cuchara. *(brilla la cuchara y vuelve al principio)*

## Datos y de dónde salen

En pantalla cada dato lleva una nota chiquita con el lugar, porque no valen para todos los países.

| Dato | Fuente |
|---|---|
| Cárceles federales de EE. UU.: mínimo 5 conteos oficiales cada 24 horas | [Inspector General del Departamento de Justicia, memo 24-047](https://oig.justice.gov/sites/default/files/reports/24-047.pdf) (cita la norma PS 5500.14, sección 300) |
| Hay detectores de latidos que encuentran gente escondida en vehículos, y se usan en cárceles | [Laboratorio Nacional Oak Ridge](https://www.ornl.gov/news/licensing-evolves-30-year-partnership-expanding-ornl-innovation-security) |
| Gansos en lugar de perros en la cárcel de São Pedro de Alcântara, Brasil | [Reuters, en The Star](https://www.thestar.com.my/news/world/2023/12/20/brazilian-039geese-agents039-honk-in-case-of-prison-break) |
| Alcatraz: 36 hombres en 14 intentos; oficialmente nadie lo logró (5 siguen como desaparecidos) | [Oficina Federal de Prisiones](https://www.bop.gov/about/history/alcatraz.jsp) |
| Más de 91 % de 610 fugados de cárceles de EE. UU. volvieron en menos de un año | [Peterson, Security Journal, 2024](https://doi.org/10.1057/s41284-023-00411-3); [Scripps News](https://www.scrippsnews.com/us-news/how-common-are-prison-escapes-in-the-us) |
| Ley federal de EE. UU.: escaparse puede sumar hasta 5 años | [18 U.S.C. § 751](https://www.law.cornell.edu/uscode/text/18/751) |

## Volver a hacer el video

Desde `motor/especiales/carcel/`:

1. `python3 1_voz.py` corta las tomas de `voz/`, pone cada línea en su segundo y saca `tiempos.json` (palabras y boca).
2. `python3 2_musica.py` compone la música (fluidsynth con FluidR3 GM).
3. `python3 3_mezcla.py` junta voces, música y efectos (los sonidos se bajan antes: `sonidos.txt`).
4. `node 4_video.mjs --portada` dibuja y une el video. Para probar rápido: `--borrador`. Para ir más rápido, tres a la vez:
   `--sin-unir --hilos 2 --desde 0 --hasta 599`, `600–1199` y `1200–1789`, y al final `--desde 99999 --portada` para unir.

`ver_eventos.mjs` dice en qué segundo pasa cada cosa; de ahí salen la música y los efectos.
Las escenas están en `motor/src/carcel/escenas/`, los lugares en `lugares/` y la cámara en `camara.ts`.

## Revisar los dibujos

```
node motor/especiales/carcel/fotos.mjs trabajos.json
```

`trabajos.json` es una lista como `[{"comp": "CarcelFichas", "salida": "/ruta/fichas.png", "escala": 2}]`. También está `CarcelPortada`.
