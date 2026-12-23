# Estudio de la serie

Los programas con los que se hacen los episodios. Los del episodio 3 sirven de punto de partida para el siguiente.

| Archivo | Para qué sirve |
|---|---|
| `exportar.js` | Convierte la página de un episodio en MP4, cuadro por cuadro. Sirve para cualquier episodio. |
| `fotos.mjs` | Saca fotos de una página en los segundos que se pidan y las junta en una hoja. Sirve para revisar antes de hacer el video. |
| `pagina_voz.py` | Pone en la página los tiempos de la voz: subtítulos palabra por palabra y movimiento de la boca. |
| `ep3_tiempos.py` | En qué segundo pasa cada cosa en pantalla (pasos, golpes, truenos). Lo usan la música y la mezcla. |
| `ep3_musica.py` | La música original, con la melodía de la serie. En el episodio 3 va en menor, para que suene gótica. |
| `ep3_mezcla.py` | Junta las voces, la música y los efectos, y revisa que la voz se entienda. |
| `ep4_musica.py` | Música alegre con ukelele, marimba, silbido y palmas (por ahora, los 11.6 segundos de la prueba). También hace las "voces" de juguete con trompeta y trombón, para que en una prueba nadie mueva la boca en silencio. |
| `ep4_mezcla.py` | La mezcla de esa prueba: cada efecto suena en el segundo en que pasa en pantalla. |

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

- El exportador deja el MP4 comprimido (unos 57 MB por 55 segundos). Tarda unos 25 minutos con 3 navegadores. Con 4 (`… episodio.mp4 4`) usa los cuatro núcleos.
- La mezcla sale en `trabajo/mix/premaster.wav`. Súbela a −14 LUFS con pico de −1 dB y guárdala como `videos/<episodio>/assets/audio.m4a`.
- Los efectos de sonido no están aquí porque son de la biblioteca de vidIQ. Se buscan gratis con `vidiq_sound_effect_search` y se guardan en `sfx/` con el nombre que usa la mezcla.
- Las voces se graban en Tella. Los voiceId están en [`../README.md`](../README.md).
- Se necesita Python (numpy y mido), fluidsynth, ffmpeg y Playwright con Chromium.
