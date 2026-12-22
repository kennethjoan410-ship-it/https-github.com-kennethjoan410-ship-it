#!/usr/bin/env python3
"""Pone en la página de un episodio los tiempos de la voz: cuándo empieza cada línea, cuándo se dice cada palabra
(para los subtítulos) y cuánto abre la boca cada personaje (100 valores por segundo).

uso: python3 pagina_voz.py <carpeta de trabajo> <index.html>
La carpeta de trabajo tiene voz/lines.json (texto, archivo y palabras de cada línea), voz/timeline.json
(starts: segundo en que empieza cada línea; dur: duración del video) y los WAV de cada línea.
En index.html cambia las tres constantes LINES, WORDS y ENV."""
import json, re, sys, wave
import numpy as np

FPS_ENV = 100

def leer_wav(p):
    with wave.open(p, 'rb') as w:
        sr = w.getframerate(); n = w.getnframes(); ch = w.getnchannels(); sw = w.getsampwidth()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype=np.int16 if sw == 2 else np.int32).astype(np.float32)
    if ch > 1: a = a.reshape(-1, ch).mean(axis=1)
    a /= 32768.0 if sw == 2 else 2147483648.0
    return a, sr

def envolvente(a, sr):
    hop = sr // FPS_ENV
    n = len(a) // hop
    rms = np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2) + 1e-12) for i in range(n)])
    db = 20*np.log10(rms + 1e-9)
    v = np.clip((db + 46) / 30.0, 0, 1)  # -46 dB → 0, -16 dB → 1
    # suavizado: ataque rápido, caída más lenta (la boca se cierra suave)
    out = np.zeros_like(v); prev = 0.0
    for i, x in enumerate(v):
        k = 0.6 if x > prev else 0.28
        prev = prev + (x - prev)*k; out[i] = prev
    return out

def main(B, html):
    lines = json.load(open(f'{B}/voz/lines.json', encoding='utf-8'))
    tl = json.load(open(f'{B}/voz/timeline.json', encoding='utf-8'))
    STARTS, DUR = {int(k): v for k, v in tl['starts'].items()}, tl['dur']
    N = int(DUR*FPS_ENV) + 1
    env = {l['who']: np.zeros(N) for l in lines}
    words = []; meta = []
    for l in lines:
        t0 = STARTS[l['id']]
        a, sr = leer_wav(f"{B}/{l['file']}")
        e = envolvente(a, sr)
        i0 = int(round(t0*FPS_ENV))
        seg = env[l['who']][i0:i0+len(e)]
        env[l['who']][i0:i0+len(seg)] = np.maximum(seg, e[:len(seg)])
        meta.append({'id': l['id'], 'who': l['who'], 't0': round(t0, 3), 't1': round(t0 + l['dur'], 3)})
        for w in l['words']:
            words.append([w['w'], round(t0 + w['s'], 3), round(t0 + w['e'], 3), l['who'], l['id']])
    enc = {k: ''.join(np.base_repr(int(round(x*35)), 36).lower() for x in v) for k, v in env.items()}
    pag = open(html, encoding='utf-8').read()
    for nombre, dato in (('LINES', meta), ('WORDS', words), ('ENV', enc)):
        pag, n = re.subn(rf'^const {nombre}=.*;$', lambda _: f'const {nombre}={json.dumps(dato, ensure_ascii=False)};', pag, count=1, flags=re.M)
        assert n == 1, f'no encontré la constante {nombre} en {html}'
    open(html, 'w', encoding='utf-8').write(pag)
    print('listo:', len(words), 'palabras,', ', '.join(enc))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
