#!/usr/bin/env python3
"""Paso 1: une las voces del guion, les quita silencios, las acelera un poco y saca el tiempo de cada palabra.

uso: python3 1_voz.py        (lee guion.json y voz/*.mp3; escribe en motor/public/reel/coco/)
Sale: voz_L.wav (Chispa), voz_C.wav (el coco) y tiempos.json
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.dirname(os.path.dirname(AQUI))
SALE = os.path.join(MOTOR, 'public', 'reel', 'coco')
sys.path.insert(0, os.path.join(MOTOR, 'scripts'))
SR = 48000
PAUSA_MAX, PAUSA_QUEDA = 0.22, 0.14
FPS = 30


def ff(args, entrada=None):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args], input=entrada, capture_output=True, check=True).stdout


def leer(ruta):
    return np.frombuffer(ff(['-i', ruta, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), dtype=np.float32).copy()


def env(x, ms=5):
    h = SR * ms // 1000
    n = len(x) // h
    return np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)


def orillas(x):
    e = env(x)
    con = np.flatnonzero(e > max(e.max() * 0.03, 2e-4))
    return con[0] * 0.005, (con[-1] + 1) * 0.005


def sin_pausas(x):
    """acorta los silencios largos de adentro de la frase"""
    e = env(x)
    baja = e < max(e.max() * 0.03, 2e-4)
    trozos, i, desde = [], 0, 0
    a, b = orillas(x)
    while i < len(baja):
        if not baja[i]:
            i += 1
            continue
        j = i
        while j < len(baja) and baja[j]:
            j += 1
        if (j - i) * 0.005 > PAUSA_MAX and i * 0.005 > a and j * 0.005 < b:
            m = PAUSA_QUEDA / 2
            trozos.append(x[desde: int((i * 0.005 + m) * SR)])
            desde = int((j * 0.005 - m) * SR)
        i = j
    trozos.append(x[desde:])
    n = int(0.004 * SR)
    for k, t in enumerate(trozos):
        if k:
            t[:n] *= np.linspace(0, 1, n)
        if k < len(trozos) - 1:
            t[-n:] *= np.linspace(1, 0, n)
    return np.concatenate(trozos)


def estirar(x, tempo):
    if abs(tempo - 1) < 0.005:
        return x
    s = ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'rubberband=tempo={tempo}:formant=preserved:pitchq=quality:transients=mixed', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
           x.astype('<f4').tobytes())
    return np.frombuffer(s, dtype=np.float32).copy()


def nivelar(x, meta):
    """mismo volumen para todas las frases (sin contar los silencios)"""
    e = env(x, 20)
    v = e[e > e.max() * 0.12]
    x = x * (10 ** (meta / 20) / np.sqrt((v ** 2).mean()))
    # limitador suave
    return np.tanh(x / 0.95) * 0.95 if np.abs(x).max() > 0.95 else x


def boca(x, total):
    """qué tan abierta va la boca en cada cuadro (0 a 1)"""
    from scipy.signal import butter, sosfilt
    y = sosfilt(butter(2, [180, 3800], 'band', fs=SR, output='sos'), x)
    h = SR // FPS
    e = np.array([np.sqrt((y[k * h: (k + 1) * h] ** 2).mean() + 1e-12) if k * h < len(y) else 0 for k in range(total)])
    ref = np.percentile(e[e > e.max() * 0.08], 88)
    e = np.clip(e / ref, 0, 1) ** 0.75
    e[e < 0.1] = 0
    s = e.copy()
    for k in range(1, len(e)):
        s[k] = max(e[k], s[k - 1] * 0.45)
    return [round(float(v), 3) for v in s]


def main():
    from tiempos_voz import tiempos
    from faster_whisper import WhisperModel
    os.makedirs(SALE, exist_ok=True)
    g = json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))
    modelo = WhisperModel('small', device='cpu', compute_type='int8')
    t = g.get('entrada', 0.1)
    lineas, palabras, pistas = [], [], {'L': [], 'C': []}
    for i, l in enumerate(g['lineas']):
        x = leer(os.path.join(AQUI, 'voz', f"{i:02d}_{l['id']}.mp3"))
        x = estirar(sin_pausas(x), l.get('tempo', g['velocidad'][l['q']]))
        x = nivelar(x, l.get('db', -17.5 if l['q'] == 'L' else -18.5))
        a, b = orillas(x)
        x = x[max(0, int((a - 0.02) * SR)): int((b + 0.06) * SR)]
        a, b = orillas(x)
        n = int(0.05 * SR)
        x[-n:] *= np.linspace(1, 0, n)
        ini = t + (l.get('hueco', 0.1) if i else 0) - a
        pistas[l['q']].append((ini, x))
        crudas = l['texto'].split()
        limpias = [re.sub(r'\*', '', p) for p in crudas]
        segs, _ = modelo.transcribe(x[::3], language='es', word_timestamps=True)
        oidas = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
        ts = tiempos(limpias, oidas, a, b)
        for k, (p, (p0, p1)) in enumerate(zip(crudas, ts)):
            palabras.append({'texto': limpias[k], 'inicio': round(ini + p0, 3), 'fin': round(ini + p1, 3), 'linea': i, 'enfasis': '*' in p, 'q': l['q']})
        lineas.append({'id': l['id'], 'q': l['q'], 'inicio': round(ini + a, 3), 'fin': round(ini + b, 3), 'texto': ' '.join(limpias)})
        t = ini + b
        print(f"{i:2d} {l['id']:9s} {l['q']} {ini + a:6.2f}–{ini + b:6.2f} ({b - a:.2f}s)  " + ' '.join(f"{w[0]}@{ini + w[1]:.2f}" for w in oidas))
    dur = round(t + g.get('cola', 1.4), 3)
    total = int(np.ceil(dur * FPS))
    salida = {'duracion': dur, 'lineas': lineas, 'palabras': palabras}
    for q, trozos in pistas.items():
        m = np.zeros(int(dur * SR) + SR, dtype=np.float32)
        for ini, x in trozos:
            k = int(ini * SR)
            m[k: k + len(x)] += x
        m = m[: int(dur * SR)]
        ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', os.path.join(SALE, f'voz_{q}.wav')], m.astype('<f4').tobytes())
        salida['boca' + q] = boca(m, total)
    json.dump(salida, open(os.path.join(SALE, 'tiempos.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('duración', dur)


if __name__ == '__main__':
    main()
