# Motor V8 por dentro

Un V8 clásico modelado pieza por pieza, con medidas reales (diámetro 101.6 mm, carrera 88.4 mm, biela 144.8 mm) y movido con la geometría de verdad: solo se le dice cuántos grados va girando el cigüeñal y de ahí sale todo lo demás (pistones, bielas, levas, varillas, balancines, válvulas, chispas).

- `cad/` piezas en CadQuery (milímetros). `python3 -B moviles.py <pieza…>` las hace y `python3 -B empaca.py` las junta en `modelo/`.
- `modelo/` lo que carga la página: `motor.bin` + `motor.json` (triángulos) y `expo.bin` + `expo.json` (sombras de los rincones; se hornean con `prueba/e_hornea.js`).
- `js/motor8.js` arma y mueve el motor: `poner(grados)`, `cortar(zonas)`, `cristal(0 a 1)`, `antes(cámara…)` justo antes de dibujar.
- `js/gas.js` mezcla, chispa, llama y humo. `js/estudio.js` luces que se reflejan en el metal.
- `prueba/e_prueba.js` revisa con números que nada choque y que las válvulas abran cuando deben: `node prueba/ver.mjs salida.jpg 1 8 8 e_prueba '[]'`.

Orden de explosión: 1-8-4-3-6-5-7-2, una cada 90° (cuatro por vuelta).
