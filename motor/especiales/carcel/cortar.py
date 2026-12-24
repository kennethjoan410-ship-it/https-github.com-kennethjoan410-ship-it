#!/usr/bin/env python3
"""Corta las tomas que dice guion.json de las grabaciones completas. uso: python3 -B cortar.py <carpeta con A.mp4, B.mp4...>"""
import json
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
g = json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))
os.makedirs(os.path.join(AQUI, 'voz'), exist_ok=True)


def corta(l, nombre):
    ts = l['toma'] if isinstance(l['toma'][0], list) else [l['toma']]
    ent, fil = [], ''
    for i, (a, s, e) in enumerate(ts):
        ent += ['-ss', str(s / 1000), '-t', str((e - s) / 1000 + (0.08 if i == len(ts) - 1 else 0)), '-i', os.path.join(sys.argv[1], a + '.mp4')]
        d = (e - s) / 1000
        fil += f'[{i}:a]aformat=sample_rates=48000:channel_layouts=mono' + (f',afade=t=out:st={d - 0.02}:d=0.02' if i < len(ts) - 1 else '') + f'[p{i}];'
    fil += ''.join(f'[p{i}]' for i in range(len(ts))) + f'concat=n={len(ts)}:v=0:a=1[s]'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *ent, '-filter_complex', fil, '-map', '[s]', '-b:a', '192k', os.path.join(AQUI, 'voz', nombre)], check=True)


for i, l in enumerate(g['lineas']):
    corta(l, f"{i:02d}_{l['id']}.mp3")
for l in g['reacciones']:
    corta(l, f"x_{l['id']}.mp3")
print('listas', len(g['lineas']) + len(g['reacciones']))
