#!/usr/bin/env python3
"""
Busca brincos de color donde se unen los pedazos de un video exportado con exportar.js (cada 2 segundos).

  uso:  python3 personajes/estudio/uniones.py <video.mp4> [cuadros por pedazo, 60 si no se dice]

Compara el último cuadro de un pedazo con el primero del siguiente, y eso con lo que la imagen cambia sola en los cuadros vecinos.
Si marca «<<<» y en ese segundo no hay un corte, un relámpago ni otro cambio a propósito, uno de los dos pedazos está viejo
o una escena heredó la luz de otra (para eso está dos_ordenes.js). Necesita ffmpeg y numpy.
"""
import subprocess
import sys

import numpy as np

ANCHO, ALTO = 54, 96


def main():
    video, por = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 60
    datos = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', video, '-vf', f'scale={ANCHO}:{ALTO}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                           stdout=subprocess.PIPE, check=True).stdout
    a = np.frombuffer(datos, np.uint8).reshape(-1, ALTO, ANCHO, 3).astype(np.float32)
    c = a.reshape(len(a), 4, ALTO // 4, 3, ANCHO // 3, 3).mean((2, 4))  # color de 12 zonas grandes
    malos = 0
    for k in range(por, len(c) - 2, por):
        salto = np.abs(c[k] - c[k - 1]).max()
        normal = max(np.abs(c[k - 1] - c[k - 2]).max(), np.abs(c[k + 1] - c[k]).max())
        if salto - normal > 4:
            malos += 1
            print(f'{k / 30:6.1f} s: brinca {salto:.1f} y lo normal ahí es {normal:.1f}   <<<')
    print(f'{malos} uniones para mirar.' if malos else 'Ninguna unión brinca.')


main()
