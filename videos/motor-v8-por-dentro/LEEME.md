# Motor V8 por dentro

Un V8 clásico modelado pieza por pieza, con medidas reales (diámetro 101.6 mm, carrera 88.4 mm, biela 144.8 mm) y movido con la geometría de verdad: solo se le dice cuántos grados va girando el cigüeñal y de ahí sale todo lo demás (pistones, bielas, levas, varillas, balancines, válvulas, chispas).

- `cad/` piezas en CadQuery (milímetros). `python3 -B moviles.py <pieza…>` las hace y `python3 -B empaca.py` las junta en `modelo/`.
- `modelo/` lo que carga la página: `motor.bin` + `motor.json` (triángulos) y `expo.bin` + `expo.json` (sombras de los rincones; se hornean con `prueba/e_hornea.js`).
- `js/motor8.js` arma y mueve el motor: `poner(grados)`, `cortar(zonas)`, `cristal(0 a 1)`, `antes(cámara…)` justo antes de dibujar.
- `js/gas.js` mezcla, chispa, llama y humo. `js/estudio.js` luces que se reflejan en el metal.
- `js/giro.js` cuánto va girando el motor en cada instante. Lo usan el dibujo y el sonido, así cada explosión se oye justo cuando se ve. El motor siempre va a 3,000 vueltas por minuto; lo que se frena es el tiempo («cámara lenta»).
- `js/principal.js` la película: taller (`taller.js`), cámaras, letras (`graficos.js`) y lo que hacen Don Chepe y Tavo (`actuaciones.js`).
- `sonido/` motor hecho desde cero con el orden real de encendido (`motor.py`), música propia (`banda.py`) y la mezcla de la prueba (`prueba.py`).
- `GUION.md` guion del video completo con sus datos verificados.
- `prueba/e_prueba.js` revisa con números que nada choque y que las válvulas abran cuando deben: `node prueba/ver.mjs salida.jpg 1 8 8 e_prueba '[]'`.

Prueba de 13.9 segundos: `node personajes/estudio/exportar.js videos/motor-v8-por-dentro 13.9 prueba.mp4 4`.

Orden de explosión: 1-8-4-3-6-5-7-2, una cada 90° (cuatro por vuelta).
