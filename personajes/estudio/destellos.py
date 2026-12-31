#!/usr/bin/env python3
"""
Revisa que un video no lastime la vista: busca destellos de luz y de rojo en todo el video.

  uso:  python3 personajes/estudio/destellos.py <video.mp4>

La regla que se usa: no más de 3 destellos por segundo en una cuarta parte de la imagen (25 %).
  - Un destello de luz es una subida y una bajada del brillo de 10 % o más.
  - Un destello rojo es lo mismo con un rojo muy fuerte (una sirena, un latido muy encendido).
Solo escribe los segundos que se acercan al límite; los que se pasan llevan «<<<».
Necesita ffmpeg y numpy. Un video de 54 segundos tarda unos 20 segundos.
"""
import subprocess
import sys

import numpy as np

ANCHO, ALTO, FPS = 90, 160, 30


def leer(video):
    """Lee el video en chiquito, con el brillo como lo mide la luz (no como lo guarda la pantalla)."""
    datos = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', video, '-vf', f'fps={FPS},scale={ANCHO}:{ALTO}:flags=area',
                            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, check=True).stdout
    a = np.frombuffer(datos, np.uint8).reshape(-1, ALTO, ANCHO, 3).astype(np.float32) / 255
    a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    return a.reshape(len(a), 20, 8, 10, 9, 3).mean((2, 4))  # 20 x 10 cuadritos


def cambios(serie, paso, tope, vale):
    """+1 donde el brillo ya subió un «paso» completo desde su punto más bajo, -1 donde ya bajó."""
    e = np.zeros(len(serie), int)
    alto = bajo = serie[0]
    i_alto = i_bajo = sentido = 0
    for i, v in enumerate(serie):
        if v > alto:
            alto, i_alto = v, i
        if v < bajo:
            bajo, i_bajo = v, i
        if sentido <= 0 and v - bajo >= paso and bajo < tope and (vale is None or vale[i] or vale[i_bajo]):
            e[i], sentido, alto, bajo, i_alto, i_bajo = 1, 1, v, v, i, i
        elif sentido >= 0 and alto - v >= paso and v < tope and (vale is None or vale[i] or vale[i_alto]):
            e[i], sentido, alto, bajo, i_alto, i_bajo = -1, -1, v, v, i, i
        elif sentido > 0 and v >= alto:
            bajo = v
        elif sentido < 0 and v <= bajo:
            alto = v
    return e


def medir(x, paso, tope, vale):
    """Por cada cuadro: qué parte de la imagen lleva más de 3 destellos en ese segundo, y cuántos destellos grandes hubo a la vez."""
    n = len(x)
    e = np.stack([np.stack([cambios(x[:, f, c], paso, tope, None if vale is None else vale[:, f, c]) for c in range(10)], 1) for f in range(20)], 1)
    suma = np.cumsum(np.concatenate([np.zeros((1, 20, 10)), np.abs(e)]), 0)
    ventanas = max(1, n - FPS + 1)
    parte = np.array([((suma[min(n, i + FPS)] - suma[i]) / 2 > 3).mean() for i in range(ventanas)])
    junto = lambda s: np.array([(e[max(0, i - 1):i + 2] == s).any(0).mean() for i in range(n)])
    sube, baja, grandes, sentido = junto(1), junto(-1), np.zeros(n), 0
    for i in range(n):
        s = 1 if sube[i] >= .25 and sube[i] >= baja[i] else -1 if baja[i] >= .25 else 0
        if s and s != sentido:
            grandes[i], sentido = 1, s
    suma = np.cumsum(np.concatenate([[0], grandes]))
    return parte, np.array([(suma[min(n, i + FPS)] - suma[i]) / 2 for i in range(ventanas)])


def main():
    a = leer(sys.argv[1])
    luz = a @ np.array([.2126, .7152, .0722])
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    l_parte, l_grandes = medir(luz, .10, .80, None)
    r_parte, r_grandes = medir(np.maximum(r - g - b, 0) * 320, 20, 1e9, r / (r + g + b + 1e-6) >= .8)
    malos = 0
    print('segundo | luz: parte de la imagen, destellos grandes | rojo: parte, grandes   (límite: 25 % y 3)')
    for s in range(0, len(l_parte), FPS):
        q = [v[s:s + FPS].max() for v in (l_parte, l_grandes, r_parte, r_grandes)]
        mal = q[0] > .25 or q[2] > .25 or q[1] > 3 or q[3] > 3
        malos += mal
        if mal or q[0] >= .08 or q[2] >= .08 or q[1] >= 2.5 or q[3] >= 2.5:
            print(f'{s / FPS:7.0f} | {q[0] * 100:5.1f} %  {q[1]:.1f} | {q[2] * 100:5.1f} %  {q[3]:.1f}{"   <<<" if mal else ""}')
    print(f'Se pasa en {malos} segundos: hay que suavizarlos.' if malos else 'Pasa: ningún segundo supera el límite.')
    return 1 if malos else 0


sys.exit(main())
