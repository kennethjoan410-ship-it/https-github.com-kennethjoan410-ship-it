#!/usr/bin/env python3
"""Efectos de sonido propios, hechos con matemáticas (sin bibliotecas de terceros ni licencias).

uso: python3 crear_sfx.py <carpeta_salida>      (por defecto motor/sfx)
Cada efecto tiene 2 o 3 versiones para que no suenen siempre igual.
"""
import math
import os
import sys
import wave

import numpy as np

SR = 48000


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a, r, curva=4.0):
    """Ataque lineal de a segundos y caída exponencial hasta el final."""
    e = np.ones(n)
    na = max(1, int(SR * a))
    e[:na] = np.linspace(0, 1, na)
    k = np.arange(n - na) / max(1, n - na)
    e[na:] = np.exp(-curva * k) * (1 - k) ** 0.5 if r else 1
    return e


def svf(x, fc, q=0.7, modo='bp'):
    """Filtro de estado variable con frecuencia que puede cambiar en cada muestra."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    low = band = 0.0
    out = np.empty_like(x)
    damp = 1.0 / q
    for i in range(len(x)):
        f = 2 * math.sin(math.pi * min(fc[i], SR / 6) / SR)
        high = x[i] - low - damp * band
        band += f * high
        low += f * band
        out[i] = band if modo == 'bp' else (low if modo == 'lp' else high)
    return out


def norm(x, pico=0.89):
    m = np.max(np.abs(x)) or 1
    return x * (pico / m)


def estereo(x, pan=0.0):
    if x.ndim == 2:
        return x
    l = math.cos((pan + 1) * math.pi / 4)
    r = math.sin((pan + 1) * math.pi / 4)
    return np.stack([x * l * 1.41, x * r * 1.41], axis=1)


def guardar(nombre, x, carpeta):
    x = estereo(x)
    x = np.clip(x, -1, 1)
    # fundido de 3 ms al final para que no haga clic
    f = min(len(x), int(SR * 0.003))
    x[-f:] *= np.linspace(1, 0, f)[:, None]
    with wave.open(os.path.join(carpeta, nombre + '.wav'), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def whoosh(d, f0, f1, f2, q, rng, giro=1.0):
    """Ráfaga de aire: ruido filtrado que sube y baja, y pasa de un lado al otro."""
    n = int(SR * d)
    k = np.linspace(0, 1, n)
    centro = 0.55
    forma = np.where(k < centro, (k / centro) ** 2.2, ((1 - k) / (1 - centro)) ** 1.6)
    fc = np.where(k < centro, f0 + (f1 - f0) * (k / centro) ** 1.5, f1 + (f2 - f1) * ((k - centro) / (1 - centro)))
    ruido = rng.standard_normal(n)
    x = svf(ruido, fc, q) * forma
    x += 0.35 * svf(rng.standard_normal(n), fc * 2.1, q * 1.4) * forma ** 1.5
    x = norm(x, 0.85)
    pan = np.clip((k - 0.5) * 1.6 * giro, -1, 1)
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l * 1.41, x * r * 1.41], axis=1)


def pop(f_ini, f_fin, d, rng):
    """Burbuja que revienta: tono que cae rápido + chasquido."""
    t = t_(d)
    f = f_fin + (f_ini - f_fin) * np.exp(-t * 38)
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fase) * np.exp(-t * 26) * (1 - np.exp(-t * 2500))
    x += 0.25 * rng.standard_normal(len(t)) * np.exp(-t * 400)
    return norm(x, 0.8)


def ding(f, d, brillo):
    """Campanita: parciales inarmónicos que se apagan a ritmos distintos."""
    t = t_(d)
    x = np.zeros_like(t)
    for mult, amp, caida in [(1, 1, 3.2), (2.01, 0.55 * brillo, 5), (2.76, 0.4 * brillo, 7), (4.07, 0.25 * brillo, 10), (5.43, 0.12 * brillo, 14)]:
        x += amp * np.sin(2 * np.pi * f * mult * t) * np.exp(-t * caida)
    x *= 1 - np.exp(-t * 3000)
    return norm(x, 0.75)


def boing(f0, f1, d, vib):
    """Resorte: el tono sube y tiembla cada vez menos."""
    t = t_(d)
    f = f0 + (f1 - f0) * (1 - np.exp(-t * 9)) + vib * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 5)
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(fase) + 0.3 * np.sin(2 * fase)) * env(len(t), 0.004, True, 3.5)
    return norm(x, 0.78)


def tick(f, d, rng):
    """Golpecito de madera."""
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 90) + 0.5 * np.sin(2 * np.pi * f * 2.6 * t) * np.exp(-t * 140)
    x += 0.2 * svf(rng.standard_normal(len(t)), f * 3, 2) * np.exp(-t * 300)
    return norm(x, 0.7)


def sube(d, rng, f0=300, f1=2600):
    """'Fiuuu' hacia arriba: algo que sale del suelo."""
    n = int(SR * d)
    k = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** (k ** 1.3)
    x = svf(rng.standard_normal(n), fc, 3.5) * (k ** 0.8) * (1 - k) ** 0.35
    fase = 2 * np.pi * np.cumsum(fc * 0.5) / SR
    x += 0.18 * np.sin(fase) * k * (1 - k) ** 0.5
    return norm(x, 0.8)


def thump(f0, d, rng):
    """Golpe grave al caer (algo pesado que aterriza)."""
    t = t_(d)
    f = 42 + (f0 - 42) * np.exp(-t * 22)
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fase) * np.exp(-t * 9)
    x += 0.5 * svf(rng.standard_normal(len(t)), 900, 0.8, 'lp') * np.exp(-t * 60)
    return norm(x, 0.9)


def brillo(d, rng, n_notas, base):
    """Chispitas: notas agudas al azar que suenan como magia."""
    x = np.zeros((int(SR * d), 2))
    escala = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    for i in range(n_notas):
        t0 = (i / n_notas) * d * 0.6 + rng.uniform(0, 0.04)
        f = base * 2 ** (rng.choice(escala) / 12)
        nota = ding(f, min(0.5, d - t0), 0.6) * (0.9 - 0.5 * i / n_notas)
        s = int(t0 * SR)
        x[s:s + len(nota)] += estereo(nota, rng.uniform(-0.7, 0.7))[: len(x) - s]
    return norm(x, 0.7)


def riser(d, rng):
    """Subida de tensión: ruido y tono que crecen."""
    n = int(SR * d)
    k = np.linspace(0, 1, n)
    fc = 200 * (4000 / 200) ** k
    x = svf(rng.standard_normal(n), fc, 1.5) * k ** 2
    fase = 2 * np.pi * np.cumsum(110 * 2 ** (k * 2)) / SR
    x += 0.3 * (np.sin(fase) + 0.5 * np.sin(1.5 * fase)) * k ** 2.5
    return norm(x, 0.8)


def main(carpeta):
    os.makedirs(carpeta, exist_ok=True)
    rng = np.random.default_rng(7)
    sonidos = {
        'whoosh_1': whoosh(0.42, 250, 2200, 500, 1.2, rng, 1),
        'whoosh_2': whoosh(0.36, 300, 2800, 700, 1.5, rng, -1),
        'whoosh_3': whoosh(0.5, 180, 1700, 350, 1.0, rng, 1),
        'pop_1': pop(900, 300, 0.16, rng),
        'pop_2': pop(1150, 380, 0.14, rng),
        'pop_3': pop(750, 240, 0.18, rng),
        'sube_1': sube(0.42, rng),
        'sube_2': sube(0.36, rng, 380, 3000),
        'thump_1': thump(120, 0.45, rng),
        'thump_2': thump(95, 0.5, rng),
        'ding_1': ding(1568, 1.4, 1.0),
        'ding_2': ding(2093, 1.2, 0.8),
        'boing_1': boing(170, 360, 0.55, 40),
        'boing_2': boing(210, 420, 0.5, 55),
        'tick_1': tick(1800, 0.09, rng),
        'tick_2': tick(2200, 0.08, rng),
        'tick_3': tick(1500, 0.1, rng),
        'brillo_1': brillo(0.9, rng, 6, 1568),
        'brillo_2': brillo(1.1, rng, 8, 1318),
        'riser_1': riser(1.3, rng),
    }
    for nombre, x in sonidos.items():
        guardar(nombre, x, carpeta)
    print(f'{len(sonidos)} efectos en {carpeta}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sfx'))
