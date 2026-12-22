#!/usr/bin/env python3
"""Usa una voz ya grabada (por ejemplo, de Tella): saca el momento exacto de cada palabra.

uso: python3 tiempos_voz.py <pedido.json> <carpeta_grabaciones> <carpeta_salida>
pedido.json = {"escenas": ["texto 1", "texto 2"]}
En <carpeta_grabaciones> hay un audio por escena: escena_00.wav (o .mp3, .m4a), escena_01.wav, ...
Escribe lo mismo que voz.py: escena_00.mp3 y escena_00.json ([{"texto", "inicio", "dur"}] en segundos), ...
"""
import difflib
import json
import os
import re
import subprocess
import sys
import unicodedata

import numpy as np
from faster_whisper import WhisperModel

SR = 16000


def norm(w):
    w = unicodedata.normalize('NFD', w.lower().replace('ñ', '\0')).replace('\0', 'ñ')
    return re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in w if not unicodedata.combining(c)))


def buscar(carpeta, i):
    for ext in ('wav', 'mp3', 'm4a', 'ogg', 'flac'):
        p = os.path.join(carpeta, f'escena_{i:02d}.{ext}')
        if os.path.exists(p):
            return p
    raise SystemExit(f'Falta la grabación de la escena {i + 1}: {carpeta}/escena_{i:02d}.wav')


def leer(ruta):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', ruta, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def habla(a):
    """primer y último momento con sonido"""
    h = SR // 100
    e = np.sqrt((a[: len(a) // h * h].reshape(-1, h) ** 2).mean(1))
    con = np.flatnonzero(e > max(e.max() * 0.03, 1e-4))
    return (con[0] / 100, (con[-1] + 1) / 100) if len(con) else (0.0, len(a) / SR)


def tiempos(palabras, oidas, ini, fin):
    """a cada palabra del guion le pone el tiempo de la palabra oída; a las que no se oyeron igual, las reparte en el hueco"""
    t = [None] * len(palabras)
    sm = difflib.SequenceMatcher(None, [norm(p) for p in palabras], [norm(o[0]) for o in oidas], autojunk=False)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == 'equal' or (op == 'replace' and a1 - a0 == b1 - b0):
            for k in range(a1 - a0):
                t[a0 + k] = (oidas[b0 + k][1], oidas[b0 + k][2])
    i = 0
    while i < len(t):
        if t[i] is None:
            j = i
            while j < len(t) and t[j] is None:
                j += 1
            desde = t[i - 1][1] if i else ini
            hasta = t[j][0] if j < len(t) else fin
            if hasta - desde < 0.06 * (j - i):  # no hay hueco: se le quita la mitad a la palabra de al lado
                if i:
                    desde = (t[i - 1][0] + t[i - 1][1]) / 2
                    t[i - 1] = (t[i - 1][0], desde)
                elif j < len(t):
                    hasta = (t[j][0] + t[j][1]) / 2
                    t[j] = (hasta, t[j][1])
            pesos = [max(2, len(norm(p))) for p in palabras[i:j]]
            paso = (hasta - desde) / sum(pesos)
            for k, w in enumerate(pesos):
                t[i + k] = (desde, desde + w * paso)
                desde += w * paso
            i = j
        else:
            i += 1
    return t


def main(pedido_json, grabaciones, salida):
    escenas = json.load(open(pedido_json, encoding='utf-8'))['escenas']
    os.makedirs(salida, exist_ok=True)
    modelo = WhisperModel('small', device='cpu', compute_type='int8')
    for i, texto in enumerate(escenas):
        ruta = buscar(grabaciones, i)
        a = leer(ruta)
        ini, fin = habla(a)
        palabras = [w for w in texto.split() if norm(w)]
        mejor = None
        for extra in ({'initial_prompt': texto}, {'condition_on_previous_text': False}):
            segs, _ = modelo.transcribe(a, language='es', word_timestamps=True, **extra)
            oidas = [(q.word.strip(), float(q.start), float(q.end)) for s in segs for q in s.words if norm(q.word)]
            igual = difflib.SequenceMatcher(None, [norm(p) for p in palabras], [norm(o[0]) for o in oidas], autojunk=False).ratio()
            if mejor is None or igual > mejor[0]:
                mejor = (igual, oidas)
            if igual > 0.97:
                break
        marcas = [{'texto': p, 'inicio': round(s, 4), 'dur': round(max(0.05, e - s), 4)}
                  for p, (s, e) in zip(palabras, tiempos(palabras, mejor[1], ini, fin))]
        base = os.path.join(salida, f'escena_{i:02d}')
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', ruta, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', base + '.mp3'], check=True)
        json.dump(marcas, open(base + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
        aviso = '' if mejor[0] > 0.8 else '  ⚠ lo que se oye no coincide bien con el texto: revísalo'
        print(f'  voz escena {i + 1}/{len(escenas)}: {len(marcas)} palabras, coincide {mejor[0] * 100:.0f} %{aviso}', flush=True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
