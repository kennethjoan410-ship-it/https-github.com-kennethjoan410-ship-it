#!/usr/bin/env python3
"""Hace una voz más joven sin cambiarle la velocidad: sube el tono y achica un poco la «garganta» (los formantes).
Sirve para que dos personajes con voces parecidas no se confundan. Cada palabra queda en el mismo segundo, así que los labios y los subtítulos no cambian.

uso: python3 -B personajes/estudio/voz_joven.py <entrada> <salida.wav> <tono ×> <formantes ×> [entonación ×]
     más joven:   1.45 1.10          más chavito: 1.75 1.17          (1 = igual)
Necesita ffmpeg y «pip install praat-parselmouth».
"""
import subprocess
import sys

import numpy as np
import parselmouth
from parselmouth.praat import call

SR = 48000


def tono(sonido):
    f = sonido.to_pitch_ac(pitch_floor=75, pitch_ceiling=600).selected_array['frequency']
    f = f[f > 0]
    return np.percentile(f, [10, 50, 90])


def main():
    entra, sale, sube, formantes = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    entona = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
    crudo = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', entra, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(crudo, np.float32).astype(float)
    antes = parselmouth.Sound(x, SR)
    a = tono(antes)
    despues = call(antes, 'Change gender', 75, 500, formantes, a[1] * sube, entona, 1.0)
    y, fs = despues.values[0], int(round(despues.sampling_frequency))
    y = y / max(1e-9, np.abs(y).max()) * np.abs(x).max()
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(fs), '-ac', '1', '-i', '-', '-ar', str(SR), '-c:a', 'pcm_s24le', sale],
                   input=y.astype(np.float32).tobytes(), check=True)
    d = tono(parselmouth.Sound(y, fs))
    print('tono: de %.0f Hz (%.0f–%.0f) a %.0f Hz (%.0f–%.0f) · duración %.3f s → %.3f s' % (a[1], a[0], a[2], d[1], d[0], d[2], len(x) / SR, len(y) / fs))


main()
