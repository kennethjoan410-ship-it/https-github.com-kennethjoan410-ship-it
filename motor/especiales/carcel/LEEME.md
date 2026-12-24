# El escape imposible (Memo, parte 2)

Continuación del reel del banco: Memo ya está preso y prueba cuatro planes para escaparse. Todos fallan.
Va con el mismo estilo (monitos planos con contorno, mundo 3D, brazos sueltos) y con personajes nuevos.

Estado: personajes y cuadro de inicio listos; faltan voces, escenas, música, efectos y video.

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

1. **Memo** (bajando por la bufanda): ¡Me ESCAPÉ! *(se prende el reflector, graznan los gansos)*
2. **Don Goyo:** Escaparse de la cárcel hoy es casi IMPOSIBLE. Mira.
3. **Memo:** Paso uno: ¡un muñeco en mi cama!
   **Don Goyo:** Tarde. En muchas cárceles te cuentan… ¡cinco veces al día! *(se le cae la cabeza al muñeco)*
4. **Memo:** Paso dos: ¡me voy en la ropa sucia! *(TUM TUM)*
   **Don Goyo:** Este aparato escucha tu corazón.
   **Memo:** ¡Shhh! ¡Cállate, corazón!
5. **Memo:** Paso tres: ¡corro! ¡No hay perros!
   **Don Goyo:** Perros no… ¡GANSOS! En Brasil cuidan una cárcel de verdad.
6. **Memo:** Paso cuatro: ¡nadando!
   **Don Goyo:** De Alcatraz lo intentaron treinta y seis. Oficialmente, nadie lo logró.
7. **Memo:** ¡Ahora sí! ¡Soy LIBRE!
   **Don Goyo:** Nueve de cada diez vuelven antes de un año.
8. **Directora Rejas:** Memo… hoy salías libre. **Memo:** ¿QUÉ?
   **Directora Rejas:** Pero por escaparte… ¡hasta cinco años más!
9. **Don Goyo:** ¿Qué intenta Memo en la parte tres? Comenta… ¡y suscríbete, o te pica el ganso!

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

## Revisar los dibujos

```
node motor/especiales/carcel/fotos.mjs trabajos.json
```

`trabajos.json` es una lista como `[{"comp": "CarcelFichas", "salida": "/ruta/fichas.png", "escala": 2}]`. También está `CarcelMuestra`.
