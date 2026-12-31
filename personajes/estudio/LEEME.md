# Estudio de la serie

Los programas con los que se hacen los episodios. Los del episodio 4 sirven de punto de partida para el siguiente.

| Archivo | Para qué sirve |
|---|---|
| `exportar.js` | Convierte la página de un episodio en MP4, cuadro por cuadro. Sirve para cualquier episodio, y también para volver a dibujar solo unos cuadros de un video ya exportado. |
| `fotos.mjs` | Saca fotos de una página en los segundos que se pidan y las junta en una hoja. Sirve para revisar antes de hacer el video. |
| `pagina_voz.py` | Pone en la página los tiempos de la voz: subtítulos palabra por palabra y movimiento de la boca. |
| `ep3_tiempos.py` | En qué segundo pasa cada cosa en pantalla (pasos, golpes, truenos). Lo usan la música y la mezcla. |
| `ep3_musica.py` | La música original, con la melodía de la serie. En el episodio 3 va en menor, para que suene gótica. |
| `ep3_mezcla.py` | Junta las voces, la música y los efectos, y revisa que la voz se entienda. |
| `ep4_tiempos.py` | El reloj del episodio 4: cortes, bostezos, contador, golpes de la música y cada palabra. Escribe `tiempos.json`, que leen la página, la música y la mezcla. |
| `ep4_musica.py` | La música alegre del episodio 4, con un tema distinto para cada nivel (ukelele, marimba, tuba, acordeón, cajita de música…). Sale en tres pistas. |
| `ep4_mezcla.py` | Junta voces, música y unos 250 sonidos, cada uno en el segundo en que pasa en pantalla. Al final avisa si alguna palabra queda tapada y deja el audio a −14 LUFS. |
| `destellos.py` | Revisa que ningún destello (relámpago, sirena, latido) moleste a la vista: no más de 3 por segundo en una cuarta parte de la imagen. Se corre en el video completo, antes de entregarlo. |
| `uniones.py` | Busca brincos de color donde se unen los pedazos del video exportado. |
| `dos_ordenes.js` | Dibuja las mismas escenas de ida y de vuelta y las compara: si alguna cambia, está heredando la luz de otra. Se corre antes de exportar. |
| `portada.py` | Le pone el título a la foto limpia de la portada. |
| `voz_joven.py` | Hace una voz más joven sin cambiarle la velocidad. Sirve para que dos personajes con voces parecidas no se confundan. |
| `muestra_voz/` | Videíto donde un personaje dice la misma frase con varias voces (A, B, C) para escoger una antes de gastar en grabar. Lee `datos.json` y `assets/audio.m4a`, que no se guardan aquí porque llevan muestras de una biblioteca de voces. |

## Orden de trabajo

Usa una carpeta de trabajo fuera del repositorio, con `voz/`, `music/` y `sfx/`:

```
python3 personajes/estudio/ep3_musica.py trabajo/music/score.mid
fluidsynth -ni -q -g 0.5 -r 48000 -o synth.polyphony=768 -o synth.reverb.room-size=0.74 -o synth.reverb.level=0.85 \
  -o synth.reverb.width=0.9 -F trabajo/music/score_raw.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 trabajo/music/score.mid
python3 personajes/estudio/ep3_mezcla.py trabajo
python3 personajes/estudio/pagina_voz.py trabajo videos/<episodio>/index.html
node personajes/estudio/exportar.js videos/<episodio> 55 episodio.mp4
```

En el episodio 4 el orden es este (la carpeta de trabajo lleva `voz/L01.wav`…, `music2/` y los sonidos):

```
python3 -B personajes/estudio/ep4_tiempos.py
python3 -B personajes/estudio/ep4_musica.py trabajo/music2
python3 -B personajes/estudio/ep4_mezcla.py trabajo              # toca la música, mezcla todo y deja videos/bostezo-por-dentro/assets/audio.m4a
node personajes/estudio/exportar.js videos/bostezo-por-dentro 58.9 episodio.mp4 4
node personajes/estudio/fotos.mjs videos/bostezo-por-dentro portada.png 1 0 1 "nohud&retrato=0.01,0.93,2.62,0.01,0.93,0,33,2.42,6,1,0.150,-0.215,0.030,0.235,0.14,-0.05"
python3 -B personajes/estudio/portada.py portada.png miniatura.jpg "RETO" "¿AGUANTAS SIN" "BOSTEZAR?" "#ffe14d"
```

- El exportador deja el MP4 comprimido (unos 57 MB por 55 segundos). Tarda unos 25 minutos con 3 navegadores. Con 4 (`… episodio.mp4 4`) usa los cuatro núcleos.
- La mezcla sale en `trabajo/mix/premaster.wav`. Súbela a −14 LUFS con pico de −1 dB y guárdala como `videos/<episodio>/assets/audio.m4a`.
- Los efectos de sonido no están aquí porque son de la biblioteca de vidIQ. Se buscan gratis con `vidiq_sound_effect_search` y se guardan en `sfx/` con el nombre que usa la mezcla.
- Las voces se graban en Tella. Los voiceId están en [`../README.md`](../README.md).
- Se necesita Python (numpy y mido), fluidsynth, ffmpeg y Playwright con Chromium.
