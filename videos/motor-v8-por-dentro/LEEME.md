# Motor V8 por dentro

Un V8 clásico modelado pieza por pieza, con medidas reales (diámetro 101.6 mm, carrera 88.4 mm, biela 144.8 mm) y movido con la geometría de verdad: solo se le dice cuántos grados va girando el cigüeñal y de ahí sale todo lo demás (pistones, bielas, levas, varillas, balancines, válvulas, chispas).

- `cad/` piezas en CadQuery (milímetros). `python3 -B moviles.py <pieza…>` las hace y `python3 -B empaca.py` las junta en `modelo/`.
- `modelo/` lo que carga la página: `motor.bin` + `motor.json` (triángulos) y `expo.bin` + `expo.json` (sombras de los rincones; se hornean con `prueba/e_hornea.js`).
- `js/motor8.js` arma y mueve el motor: `poner(grados)`, `cortar(zonas)`, `cristal(0 a 1)`, `antes(cámara…)` justo antes de dibujar.
- `js/gas.js` mezcla, chispa, llama y humo. `js/estudio.js` luces que se reflejan en el metal.
- `js/guion.js` + `js/tiempos.js` en qué segundo pasa cada cosa. `tiempos.js` lo escribe `sonido/armar.py` a partir de las voces; no se edita a mano.
- `js/giro.js` cuánto va girando el motor en cada instante. Lo usan el dibujo y el sonido, así cada explosión se oye justo cuando se ve. El motor siempre va a las mismas vueltas; lo que se frena es el tiempo («cámara lenta»).
- `js/escenas.js` las 16 escenas: cámara, qué piezas se ven, letreros. `js/actuaciones.js` lo que hacen Don Chepe y Tavo, amarrado a cada palabra. `js/graficos.js` letras, contador y papelitos. `js/liquidos.js` agua y aceite. `js/taller.js` el taller.
- `js/principal.js` dibuja cada cuadro. En velocidad real junta hasta 14 fotos por cuadro, para que se vea el movimiento como en una cámara de verdad.
- `sonido/motor.py` el motor hecho desde cero con su orden real de encendido · `sonido/musica.py` la música, original: la batería sigue las explosiones y cada cilindro es una nota, así que el orden 1-8-4-3-6-5-7-2 es la melodía · `sonido/mezcla.py` junta voces, motor, música y un sonido para cada cosa que se ve. `sonido/prueba.py` es la mezcla de la primera prueba (necesita los `js/` de ese momento, están en el historial).
- `GUION.md` guion del video completo con sus datos verificados.
- `prueba/e_prueba.js` revisa con números que nada choque y que las válvulas abran cuando deben: `node prueba/ver.mjs salida.jpg 1 8 8 e_prueba '[]'`.

## Hacer el video completo

1. Voces: `VOCES_CHEPE=<carpeta de las grabaciones> python3 -B sonido/armar.py <carpeta de Tavo> <trabajo> 55` (T1…T9.wav y `palabras.json` con el tiempo de cada palabra). Acomoda las frases en los pulsos de la música y escribe `js/tiempos.js`.
2. Sonido: `python3 -B sonido/mezcla.py <trabajo> <efectos sueltos>` → `assets/audio.m4a`.
3. Fotos sueltas para revisar: `node personajes/estudio/fotos.mjs videos/motor-v8-por-dentro hoja.jpg 4 0.02,13.5,48.6 .5`.
4. Video: `node personajes/estudio/exportar.js videos/motor-v8-por-dentro 55 motor_v8_por_dentro.mp4 4`. Borrador rápido: agregar `"esc=0.5&rapido"`.

Orden de explosión: 1-8-4-3-6-5-7-2, una cada 90° (cuatro por vuelta).
