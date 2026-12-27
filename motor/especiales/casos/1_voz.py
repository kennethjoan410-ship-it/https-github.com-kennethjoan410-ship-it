#!/usr/bin/env python3
"""Paso 1 de un caso de la serie «¿Fue Memo?»: une las voces del guion y saca el tiempo de cada palabra.

uso: python3 -B 1_voz.py caso1     (lee caso1/guion.json y voces/*.mp3; escribe en motor/public/reel/casos/caso1/)

En guion.json cada frase dice de dónde sale: "toma": [["C", 64.15, 65.87], ...] = grabación C, del segundo 64.15 al 65.87.
Varios pedazos se pegan con "pausa" segundos de silencio entre uno y otro (0.1 si no se dice).
Las "reacciones" (tos, risas, llanto) van encima de la acción: "en": ["id de la frase", "inicio" o "fin", segundos].
"""
import hashlib
import importlib.util
import json
import os
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('voz_banco', os.path.join(AQUI, '..', 'banco', '1_voz.py'))
b = importlib.util.module_from_spec(s)
s.loader.exec_module(b)
SR, FPS = b.SR, b.FPS
grabado = {}


def pedazo(a, ini, fin):
    if a not in grabado:
        grabado[a] = b.leer(os.path.join(AQUI, 'voces', a + '.mp3'))
    # un poquito de aire a los lados para no morder la primera y la última letra
    return grabado[a][max(0, int((ini - 0.03) * SR)): int((fin + 0.07) * SR)].copy()


def preparar(l, g):
    v = l.get('tempo', g['velocidad'][l['q']])
    db = l.get('db', g['volumen'][l['q']])
    ps = l.get('pausa', 0.1)
    ps = ps if isinstance(ps, list) else [ps] * (len(l['toma']) - 1)
    trozos = []
    for k, (a, ini, fin) in enumerate(l['toma']):
        x = b.suave(b.estirar(b.sin_pausas(pedazo(a, ini, fin)), v))
        i, f = b.orillas(x)
        x = b.suave(x[max(0, int((i - 0.02) * SR)): int((f + 0.05) * SR)])
        # cada pedazo se nivela aparte: hay frases que terminan muy bajito
        trozos.append(b.nivelar(x, db))
        if k < len(l['toma']) - 1:
            trozos.append(np.zeros(max(0, int((ps[k] - 0.07) * SR)), dtype=np.float32))
    x = np.concatenate(trozos)
    i, f = b.orillas(x)
    n = int(0.04 * SR)
    x[-n:] *= np.linspace(1, 0, n)
    return x.astype(np.float32), i, f


def main():
    from tiempos_voz import tiempos
    caso = sys.argv[1]
    sale = os.path.join(b.MOTOR, 'public', 'reel', 'casos', caso)
    os.makedirs(sale, exist_ok=True)
    g = json.load(open(os.path.join(AQUI, caso, 'guion.json'), encoding='utf-8'))
    guardado = os.path.join(sale, 'oido.json')
    memoria = json.load(open(guardado)) if os.path.exists(guardado) else {}
    modelo = None
    t = g['entrada']
    lineas, palabras, pistas = [], [], {q: [] for q in g['velocidad']}
    for i, l in enumerate(g['lineas']):
        x, a, f = preparar(l, g)
        ini = t + (l.get('hueco', 0.12) if i else 0) - a
        pistas[l['q']].append((ini, x))
        crudas = l['texto'].split()
        limpias = [p.replace('*', '') for p in crudas]
        clave = hashlib.sha1(x.tobytes()).hexdigest()
        if clave not in memoria:
            if modelo is None:
                from faster_whisper import WhisperModel
                modelo = WhisperModel('small', device='cpu', compute_type='int8')
            segs, _ = modelo.transcribe(np.concatenate([x[::3], np.zeros(8000, dtype=np.float32)]), language='es', word_timestamps=True, initial_prompt=' '.join(limpias))
            memoria[clave] = [(w.word.strip(), float(w.start), float(w.end)) for q in segs for w in q.words]
            json.dump(memoria, open(guardado, 'w'))  # se guarda de una vez: si se corta, sigue donde iba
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
        x, a, f = preparar(l, g)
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
            d = max(0, -k)
            n = min(len(x) - d, len(m) - (k + d))
            m[k + d: k + d + n] += x[d: d + n]
        m = m[: int(dur * SR)]
        b.ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', os.path.join(sale, f'voz_{q}.wav')], m.astype('<f4').tobytes())
        salida['boca' + q] = b.boca(m, total)
    json.dump(salida, open(os.path.join(sale, 'tiempos.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('duración', dur, 'palabras', len(palabras))


if __name__ == '__main__':
    main()
