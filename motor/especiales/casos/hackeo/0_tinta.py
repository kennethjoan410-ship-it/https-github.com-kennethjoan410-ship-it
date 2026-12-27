#!/usr/bin/env python3
"""Paso 0 del hackeo: une las tomas de Doña Tinta en una sola grabación (voces/T.mp3) y dice en qué segundo queda cada frase.

uso: python3 -B hackeo/0_tinta.py tomas.json     (desde motor/especiales/casos)

tomas.json: {"id de la frase": ["archivo.wav", inicio o null, fin o null], ...} en el orden del video.
La voz es inventada: se hizo en esta computadora con un modelo libre (Qwen3-TTS), sin copiar a nadie.
"""
import json
import os
import subprocess
import sys

import numpy as np

SR = 48000
AQUI = os.path.dirname(os.path.abspath(__file__))


def lee(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()


def orillas(a):
    v = 480
    n = len(a) // v
    e = np.sqrt((a[:n * v].reshape(n, v) ** 2).mean(1)) + 1e-9
    s = np.where(20 * np.log10(e / e.max()) > -38)[0]
    return max(0, s[0] * v - 1200), min(len(a), (s[-1] + 1) * v + 3000)


def pareja(a, db=-19.0):
    v = 480
    n = len(a) // v
    e = np.sqrt((a[:n * v].reshape(n, v) ** 2).mean(1))
    fuerte = e[e > np.percentile(e, 96) * 0.12]
    return a * 10 ** ((db - 20 * np.log10(np.sqrt((fuerte ** 2).mean()) + 1e-9)) / 20)


def main():
    tomas = json.load(open(sys.argv[1], encoding='utf-8'))
    trozos, donde, t = [np.zeros(SR // 4, np.float32)], {}, 0.25
    for i, (p, a, b) in tomas.items():
        x = lee(p)
        x = x[int((a or 0) * SR): int(b * SR) if b else len(x)]
        i0, i1 = orillas(x)
        x = pareja(x[i0:i1])
        k = min(480, len(x) // 4)
        x[:k] *= np.linspace(0, 1, k)
        x[-k:] *= np.linspace(1, 0, k)
        donde[i] = [round(t, 3), round(t + len(x) / SR, 3)]
        trozos += [x, np.zeros(SR // 2, np.float32)]
        t += len(x) / SR + 0.5
    y = np.concatenate(trozos).astype('<f4')
    sale = os.path.join(AQUI, '..', 'voces', 'T.mp3')
    # quita retumbos y empareja un poco; el volumen final se pone en la mezcla
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', 'highpass=f=80,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=120,alimiter=limit=0.89', '-c:a', 'libmp3lame', '-b:a', '256k', sale], input=y.tobytes(), check=True)
    print(json.dumps(donde))


if __name__ == '__main__':
    main()
