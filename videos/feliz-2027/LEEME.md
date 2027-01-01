# ¡Feliz 2027!

Animación de Año Nuevo de 12.4 segundos, vertical (1080 × 1920), para mandar por mensaje o poner en un estado.

Un chat propio recibe un 🎉, baja una bola de espejos con el 2027, el chat entero se rompe en confeti y atrás aparece la fiesta: Lupe con su estrellita, don Chepe, Tavo, Almendra y Canelo bailando en un muelle, hasta que los cohetes escriben 2027 en el cielo.

- **Página:** `index.html` · `window.renderAt(t)` dibuja cualquier segundo.
- **Tiempos:** todo sale de `js/guion.js`. El sonido lee ese mismo archivo, así imagen y música nunca se separan.
- **Música:** original, marimba con ritmo de discoteca a 120 golpes por minuto (`sonido/musica.py`).
- **Efectos:** `sonido/efectos.py`. Los grabados son de la biblioteca gratis de vidIQ y no se guardan aquí.

```
python3 -B videos/feliz-2027/sonido/mezcla.py <carpeta con los efectos> <carpeta de trabajo> videos/feliz-2027/assets/audio.m4a
node personajes/estudio/exportar.js videos/feliz-2027 12.4 <salida.mp4> 4
```
