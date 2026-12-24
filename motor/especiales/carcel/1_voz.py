#!/usr/bin/env python3
"""Paso 1: une las voces del guion y saca el tiempo de cada palabra (usa las herramientas del video del banco).

uso: python3 -B 1_voz.py     (lee guion.json y voz/*.mp3; escribe en motor/public/reel/carcel/)
Las "reacciones" (gritos, risas, llanto) van encima de la acción: "en": ["id de la frase", "inicio" o "fin", segundos].
"""
import hashlib
import importlib.util
import json
import os
import re

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('voz_banco', os.path.join(AQUI, '..', 'banco', '1_voz.py'))
b = importlib.util.module_from_spec(s)
s.loader.exec_module(b)
SR, FPS = b.SR, b.FPS
SALE = os.path.join(b.MOTOR, 'public', 'reel', 'carcel')


def preparar(ruta, l, g):
    x = b.leer(ruta)
    v = l.get('tempo', g['velocidad'][l['q']])
    db = l.get('db', g['volumen'][l['q']])
    trozos = [b.suave(b.estirar(b.sin_pausas(x[int(d * SR): int(h * SR)].copy()), r or v)) for d, h, r in l.get('tramos', [[0, len(x) / SR, 0]])]
    # "parejo": sube cada tramo por separado (para frases que terminan muy bajito)
    x = np.concatenate([b.nivelar(q, db) for q in trozos]) if l.get('parejo') else b.nivelar(np.concatenate(trozos), db)
    i, f = b.orillas(x)
    x = x[max(0, int((i - 0.02) * SR)): int((f + 0.06) * SR)]
    i, f = b.orillas(x)
    n = int(0.05 * SR)
    x[-n:] *= np.linspace(1, 0, n)
    return x, i, f


def main():
    from tiempos_voz import tiempos
    os.makedirs(SALE, exist_ok=True)
    g = json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))
    guardado = os.path.join(SALE, 'oido.json')
    memoria = json.load(open(guardado)) if os.path.exists(guardado) else {}
    modelo = None
    t = g['entrada']
    lineas, palabras, pistas = [], [], {q: [] for q in g['velocidad']}
    for i, l in enumerate(g['lineas']):
        x, a, f = preparar(os.path.join(AQUI, 'voz', f"{i:02d}_{l['id']}.mp3"), l, g)
        ini = t + (l.get('hueco', 0.1) if i else 0) - a
        pistas[l['q']].append((ini, x))
        crudas = l['texto'].split()
        limpias = [p.replace('*', '') for p in crudas]
        clave = hashlib.sha1(x.tobytes()).hexdigest()
        if clave not in memoria:
            if modelo is None:
                from faster_whisper import WhisperModel
                modelo = WhisperModel('small', device='cpu', compute_type='int8')
            segs, _ = modelo.transcribe(x[::3], language='es', word_timestamps=True, initial_prompt=' '.join(limpias))
            memoria[clave] = [(w.word.strip(), float(w.start), float(w.end)) for q in segs for w in q.words]
        oidas = memoria[clave]
        for k, (p, (p0, p1)) in enumerate(zip(crudas, tiempos(limpias, oidas, a, f))):
            palabras.append({'texto': limpias[k], 'inicio': round(ini + p0, 3), 'fin': round(ini + p1, 3), 'linea': i, 'enfasis': '*' in p, 'q': l['q']})
        lineas.append({'id': l['id'], 'q': l['q'], 'inicio': round(ini + a, 3), 'fin': round(ini + f, 3), 'texto': ' '.join(limpias)})
        t = ini + f
        print(f"{i:2d} {l['id']:9s} {l['q']} {ini + a:6.2f}–{t:6.2f} ({f - a:.2f}s)  " + ' '.join(f"{w[0]}@{ini + w[1]:.2f}" for w in oidas))
    dur = round(round((t + g.get('cola', 0.5)) * FPS) / FPS, 4)
    donde = {l['id']: l for l in lineas}
    reac = {}
    for l in g.get('reacciones', []):
        if 'en' not in l:
            continue
        x, a, f = preparar(os.path.join(AQUI, 'voz', f"x_{l['id']}.mp3"), l, g)
        cual, lado, mas = l['en']
        ini = donde[cual][lado] + mas - a
        pistas[l['q']].append((ini, x))
        reac[l['id']] = {'q': l['q'], 'inicio': round(ini + a, 3), 'fin': round(ini + f, 3)}
        print(f"   + {l['id']:9s} {l['q']} {ini + a:6.2f}–{ini + f:6.2f} ({f - a:.2f}s)")
    json.dump(memoria, open(guardado, 'w'))
    total = int(np.ceil(dur * FPS))
    salida = {'duracion': dur, 'lineas': lineas, 'palabras': palabras, 'reacciones': reac}
    for q, trozos in pistas.items():
        m = np.zeros(int(dur * SR) + SR, dtype=np.float32)
        for ini, x in trozos:
            k = int(ini * SR)
            n = min(len(x), len(m) - k)
            m[k: k + n] += x[:n]
        m = m[: int(dur * SR)]
        b.ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', os.path.join(SALE, f'voz_{q}.wav')], m.astype('<f4').tobytes())
        salida['boca' + q] = b.boca(m, total)
    json.dump(salida, open(os.path.join(SALE, 'tiempos.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('duración', dur, 'palabras', len(re.findall(r'\S+', ' '.join(l['texto'] for l in lineas))))


if __name__ == '__main__':
    main()
