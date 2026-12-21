#!/usr/bin/env python3
"""Música de fondo original para los reels: 4 estilos, compuestos aquí nota por nota.

uso: python3 crear_musica.py [carpeta_salida]      (por defecto motor/musica)
Necesita: mido, fluidsynth y el banco de sonidos FluidR3_GM.sf2 (o el que indique la variable SF2).
Cada pista dura unos 75 s con secciones que cambian (A, B, A', B') para que no aburra.
"""
import math
import os
import random
import subprocess
import sys
import tempfile

import mido

SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
DUR = 75.0
TPS = 960  # ticks por segundo (tempo fijo de 60 bpm en el archivo; los tiempos se escriben en segundos)

# notas útiles
KICK, SIDE, SNARE, CLAP, CHH, OHH, CRASH, RIDE, TAMB, SHAKER, WOOD, TRI = 36, 37, 38, 39, 42, 46, 49, 51, 54, 70, 76, 81
ACORDES = {
    'C': [60, 64, 67], 'G': [55, 59, 62], 'Am': [57, 60, 64], 'F': [53, 57, 60], 'Em': [52, 55, 59], 'Dm': [50, 53, 57],
    'D': [50, 54, 57], 'E': [52, 56, 59], 'Fmaj7': [53, 57, 60, 64], 'Em7': [52, 55, 59, 62], 'Dm7': [50, 53, 57, 60],
    'Cmaj7': [48, 52, 55, 59], 'Am7': [57, 60, 64, 67], 'G6': [55, 59, 62, 64], 'Bb': [58, 62, 65], 'E7': [52, 56, 59, 62],
}
RAIZ = {k: v[0] % 12 for k, v in ACORDES.items()}


class Pista:
    def __init__(self, bpm, programas, volumenes, reverb):
        self.b = 60.0 / bpm
        self.ev = []
        self.prog = programas
        self.vol = volumenes
        self.rev = reverb

    def nota(self, t, d, ch, n, v):
        if t < 0 or d <= 0.01 or t >= DUR:
            return
        v = max(1, min(127, int(v)))
        self.ev.append((t, 1, ('on', ch, int(n), v)))
        self.ev.append((min(t + d, DUR + 2), 0, ('off', ch, int(n))))

    def acorde(self, t, d, ch, notas, v, arpeggio=0.0):
        for i, n in enumerate(notas):
            self.nota(t + i * arpeggio, d, ch, n, v - i * 2)

    def guardar(self, ruta):
        mid = mido.MidiFile(type=0, ticks_per_beat=TPS)
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=1_000_000, time=0))
        for ch, p in self.prog.items():
            tr.append(mido.Message('program_change', channel=ch, program=p, time=0))
        for ch in range(16):
            tr.append(mido.Message('control_change', channel=ch, control=7, value=self.vol.get(ch, 100), time=0))
            tr.append(mido.Message('control_change', channel=ch, control=91, value=self.rev.get(ch, 30), time=0))
            tr.append(mido.Message('control_change', channel=ch, control=93, value=10, time=0))
        ultimo = 0
        for t, _, e in sorted(self.ev, key=lambda e: (round(e[0] * TPS), e[1])):
            tk = int(round(t * TPS))
            dt = tk - ultimo
            ultimo = tk
            if e[0] == 'on':
                tr.append(mido.Message('note_on', channel=e[1], note=e[2], velocity=e[3], time=dt))
            else:
                tr.append(mido.Message('note_off', channel=e[1], note=e[2], velocity=0, time=dt))
        tr.append(mido.MetaMessage('end_of_track', time=TPS))
        mid.save(ruta)


def secciones(n_compases, largo=8):
    """Devuelve para cada compás: (sección, compás dentro de la sección)."""
    nombres = ['A', 'B', 'A2', 'B2', 'A3', 'B3']
    return [(nombres[min(len(nombres) - 1, i // largo)], i % largo) for i in range(n_compases)]


# ---------------------------------------------------------------- ALEGRE: marimba pop latino
def alegre():
    MAR, BAS, GLK, PAD, PIZ, FLT = 0, 1, 2, 3, 4, 5
    p = Pista(116, {MAR: 12, BAS: 33, GLK: 9, PAD: 89, PIZ: 45, FLT: 75},
              {MAR: 108, BAS: 104, GLK: 84, PAD: 62, PIZ: 86, FLT: 88, 9: 100}, {MAR: 36, GLK: 60, PAD: 70, FLT: 55, 9: 22})
    b = p.b
    comp = 4 * b
    progA = ['C', 'G', 'Am', 'F']
    progB = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C']
    melB = [(0, 76, 1), (1, 79, 1), (2, 81, 1.5), (3.5, 79, 0.5), (4, 77, 1), (5, 76, 1), (6, 74, 2),
            (8, 72, 1), (9, 74, 1), (10, 76, 1.5), (11.5, 74, 0.5), (12, 72, 1), (13, 71, 1), (14, 67, 2)]
    n = int(math.ceil(DUR / comp))
    rng = random.Random(3)
    for i, (sec, k) in enumerate(secciones(n)):
        t0 = i * comp
        prog = progA if sec.startswith('A') else progB
        c = prog[k % len(prog)]
        ac = ACORDES[c]
        lleno = sec != 'A' or k >= 2
        # marimba: comp sincopado (1, &2, &3, 4)
        for pos, v in ((0, 92), (1.5, 74), (2.5, 80), (3, 70), (3.5, 66)):
            p.acorde(t0 + pos * b, b * 0.45, MAR, [x + 12 for x in ac], v, 0.012)
        # bajo: raíz, quinta, raíz, octava
        r = 36 + RAIZ[c]
        for pos, iv, d in ((0, 0, 0.9), (1.5, 7, 0.4), (2, 0, 0.9), (3.5, 12, 0.4)):
            p.nota(t0 + pos * b, d * b, BAS, r + iv, 96 if pos == 0 else 80)
        p.acorde(t0, comp * 0.98, PAD, ac, 40)
        # batería
        if lleno:
            for pos in (0, 2, 2.75):
                p.nota(t0 + pos * b, 0.1, 9, KICK, 96 if pos != 2.75 else 64)
            for pos in (1, 3):
                p.nota(t0 + pos * b, 0.1, 9, CLAP, 78)
            for j in range(16):
                p.nota(t0 + j * b / 4, 0.05, 9, SHAKER, 52 if j % 2 == 0 else 34)
            p.nota(t0 + 3.5 * b, 0.2, 9, OHH, 46)
        if k == 0:
            p.nota(t0, 0.2, 9, CRASH, 86 if i > 0 else 100)
        if k == 7:  # redoble de congas para anunciar la siguiente sección
            for j, n_ in enumerate([63, 63, 64, 62, 63, 64, 62, 62]):
                p.nota(t0 + 2 * b + j * b / 4, 0.08, 9, n_, 60 + j * 5)
        # melodía en las secciones B (flauta) y adornos de campanita en A2/A3
        if sec.startswith('B'):
            for pos, nt, d in melB:
                if k * 4 <= pos < k * 4 + 4:
                    p.nota(t0 + (pos - k * 4) * b, d * b * 0.92, FLT, nt, 84)
            for j in range(8):  # pizzicato que acompaña
                p.nota(t0 + j * b / 2, b * 0.3, PIZ, ac[j % 3] + 12, 58 if j % 2 == 0 else 46)
        if sec in ('A2', 'A3'):
            for j in range(4):
                p.nota(t0 + (j + 0.5) * b, b * 0.6, GLK, ac[rng.randrange(3)] + 24, 50)
    return p


# ---------------------------------------------------------------- TRANQUILA: lo-fi suave
def tranquila():
    EP, BAS, VIB, PAD = 0, 1, 2, 3
    p = Pista(84, {EP: 4, BAS: 32, VIB: 11, PAD: 89}, {EP: 100, BAS: 100, VIB: 82, PAD: 58, 9: 84}, {EP: 50, VIB: 70, PAD: 80, 9: 20})
    b = p.b
    comp = 4 * b
    prog = ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7']
    mel = [(0.5, 72, 1), (1.5, 74, 0.5), (2, 76, 2), (4.5, 74, 1), (5.5, 72, 0.5), (6, 71, 2), (8.5, 69, 1), (9.5, 72, 1.5), (12, 67, 3)]
    swing = lambda x: x + (0.08 * b if (x / b * 2) % 2 == 1 else 0)
    n = int(math.ceil(DUR / comp))
    for i, (sec, k) in enumerate(secciones(n)):
        t0 = i * comp
        c = prog[k % 4]
        ac = ACORDES[c]
        p.acorde(t0 + 0.02, 1.8 * b, EP, ac, 70, 0.03)
        p.acorde(t0 + swing(1.5 * b), 1.2 * b, EP, ac, 56, 0.02)
        p.acorde(t0 + swing(3.5 * b), 0.45 * b, EP, ac, 50, 0.02)
        p.acorde(t0, comp, PAD, ac, 34)
        r = 36 + RAIZ[c]
        for pos, iv, d in ((0, 0, 1.5), (2, 7, 0.9), (3, 12, 0.5), (3.5, 10, 0.45)):
            p.nota(t0 + swing(pos * b), d * b, BAS, r + iv, 86)
        if sec != 'A' or k >= 1:
            p.nota(t0, 0.1, 9, KICK, 80)
            p.nota(t0 + swing(1.5 * b), 0.1, 9, KICK, 56)
            p.nota(t0 + 2.5 * b, 0.1, 9, KICK, 64)
            for pos in (1, 3):
                p.nota(t0 + pos * b, 0.1, 9, SIDE if sec == 'A' else SNARE, 62)
            for j in range(8):
                p.nota(t0 + swing(j * b / 2), 0.05, 9, CHH, 40 if j % 2 == 0 else 26)
        if sec.startswith('B'):
            for pos, nt, d in mel:
                if k * 4 <= pos < k * 4 + 4:
                    p.nota(t0 + (pos - k * 4) * b, d * b, VIB, nt, 70)
        if k == 0 and i > 0:
            p.nota(t0, 0.3, 9, RIDE, 40)
    return p


# ---------------------------------------------------------------- MISTERIO: curiosidades y datos
def misterio():
    PIZ, CEL, STR, BAS, TIM = 0, 1, 2, 3, 4
    p = Pista(96, {PIZ: 45, CEL: 8, STR: 48, BAS: 32, TIM: 47}, {PIZ: 100, CEL: 84, STR: 74, BAS: 96, TIM: 90, 9: 86},
              {PIZ: 40, CEL: 80, STR: 80, TIM: 50, 9: 30})
    b = p.b
    comp = 4 * b
    prog = ['Am', 'F', 'Dm', 'E']
    progB = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E7']
    n = int(math.ceil(DUR / comp))
    rng = random.Random(9)
    for i, (sec, k) in enumerate(secciones(n)):
        t0 = i * comp
        c = (prog if sec.startswith('A') else progB)[k % (4 if sec.startswith('A') else 8)]
        ac = ACORDES[c]
        patron = [ac[0], ac[2], ac[1] + 12, ac[2], ac[0] + 12, ac[2], ac[1] + 12, ac[2]]
        for j, nt in enumerate(patron):
            p.nota(t0 + j * b / 2, b * 0.35, PIZ, nt, 74 if j % 4 == 0 else 56)
        p.acorde(t0, comp, STR, [x - 12 for x in ac], 50)
        p.nota(t0, comp * 0.95, BAS, 36 + RAIZ[c], 80)
        p.nota(t0, 0.5, TIM, 36 + RAIZ[c] + (12 if RAIZ[c] < 4 else 0), 70)
        for pos in (1.5, 3.5):
            p.nota(t0 + pos * b, 0.05, 9, WOOD, 54)
        if sec != 'A':
            p.nota(t0, 0.1, 9, KICK, 72)
            p.nota(t0 + 2.5 * b, 0.1, 9, KICK, 60)
            for j in range(8):
                p.nota(t0 + j * b / 2, 0.05, 9, CHH, 34 if j % 2 else 44)
        if sec.startswith('B') or rng.random() < 0.4:
            for j in range(3):
                p.nota(t0 + (j * 1.25 + 0.5) * b, b * 1.2, CEL, ac[rng.randrange(3)] + 24, 56)
        if k == 7:
            for j in range(6):
                p.nota(t0 + 2.5 * b + j * b / 4, 0.1, TIM, 45, 50 + j * 9)
    return p


# ---------------------------------------------------------------- ENERGÍA: motivación, dinero, logros
def energia():
    SB, LEAD, PAD, STAB = 0, 1, 2, 3
    p = Pista(126, {SB: 38, LEAD: 81, PAD: 90, STAB: 62}, {SB: 104, LEAD: 76, PAD: 64, STAB: 80, 9: 104}, {LEAD: 50, PAD: 70, STAB: 40, 9: 15})
    b = p.b
    comp = 4 * b
    prog = ['Em', 'C', 'G', 'D']
    gancho = [(0, 76), (0.5, 79), (1, 81), (1.75, 79), (2.5, 76), (3, 74)]
    n = int(math.ceil(DUR / comp))
    for i, (sec, k) in enumerate(secciones(n)):
        t0 = i * comp
        c = prog[k % 4]
        ac = ACORDES[c]
        r = 36 + RAIZ[c]
        for j in range(8):
            p.nota(t0 + j * b / 2, b * 0.42, SB, r + (12 if j % 2 else 0), 92 if j % 2 == 0 else 74)
        for pos in (0.5, 1.5, 2.5, 3.5):
            p.acorde(t0 + pos * b, b * 0.3, STAB, [x + 12 for x in ac], 62)
        p.acorde(t0, comp, PAD, [x + 12 for x in ac], 38)
        lleno = not (sec == 'A' and k < 2)
        for pos in range(4):
            p.nota(t0 + pos * b, 0.1, 9, KICK, 100 if lleno else 70)
        if lleno:
            for pos in (1, 3):
                p.nota(t0 + pos * b, 0.1, 9, CLAP, 84)
            for pos in range(4):
                p.nota(t0 + (pos + 0.5) * b, 0.12, 9, OHH, 50)
        if k == 0:
            p.nota(t0, 0.3, 9, CRASH, 96)
        if k == 7:
            for j in range(8):
                p.nota(t0 + 2 * b + j * b / 4, 0.08, 9, SNARE, 50 + j * 8)
        if sec.startswith('B') or sec == 'A3':
            for pos, nt in gancho:
                p.nota(t0 + pos * b, b * 0.45, LEAD, nt - (0 if k % 2 == 0 else 2), 78)
    return p


ESTILOS = {'alegre': alegre, 'tranquila': tranquila, 'misterio': misterio, 'energia': energia}


def lufs(wav):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True)
    return float([l for l in r.stderr.splitlines() if l.strip().startswith('I:')][-1].split()[1])


def main(carpeta):
    os.makedirs(carpeta, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for nombre, fn in ESTILOS.items():
            mid = os.path.join(tmp, nombre + '.mid')
            wav = os.path.join(tmp, nombre + '.wav')
            fn().guardar(mid)
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.6', '-r', '48000', '-F', wav, SF2, mid], check=True, capture_output=True)
            gan = -18.0 - lufs(wav)  # todas al mismo volumen (-18 LUFS); la mezcla del reel las baja bajo la voz
            salida = os.path.join(carpeta, nombre + '.m4a')
            subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-t', str(DUR),
                            '-af', f'volume={gan:.2f}dB,alimiter=limit=0.89:level=disabled,afade=t=out:st={DUR - 2}:d=2',
                            '-c:a', 'aac', '-b:a', '160k', salida], check=True)
            print(f'  {nombre}: listo')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'musica'))
