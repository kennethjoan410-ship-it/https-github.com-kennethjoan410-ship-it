#!/usr/bin/env python3
"""Voz gratis con edge-tts (sin claves): un MP3 por escena y el momento exacto de cada palabra.

uso: python3 voz.py <pedido.json> <carpeta_salida>
pedido.json = {"voz": "es-GT-MartaNeural", "velocidad": "+8%", "tono": "+0Hz", "escenas": ["texto 1", "texto 2"]}
Escribe escena_00.mp3, escena_00.json ([{"texto", "inicio", "dur"}] en segundos), escena_01.mp3, ...
"""
import asyncio
import json
import os
import ssl
import sys

import aiohttp
import edge_tts


def conector():
    # En la nube, las conexiones pasan por un proxy con su propio certificado (SSL_CERT_FILE).
    ca = os.environ.get('SSL_CERT_FILE')
    if ca and os.path.exists(ca):
        return aiohttp.TCPConnector(ssl=ssl.create_default_context(cafile=ca))
    return None


async def una_escena(texto, voz, velocidad, tono, mp3):
    error = None
    for intento in range(4):
        try:
            com = edge_tts.Communicate(texto, voz, rate=velocidad, pitch=tono, boundary='WordBoundary',
                                       connector=conector(), proxy=os.environ.get('HTTPS_PROXY') or None)
            marcas = []
            with open(mp3, 'wb') as f:
                async for parte in com.stream():
                    if parte['type'] == 'audio':
                        f.write(parte['data'])
                    elif parte['type'] == 'WordBoundary':
                        marcas.append({'texto': parte['text'], 'inicio': round(parte['offset'] / 1e7, 4),
                                       'dur': round(parte['duration'] / 1e7, 4)})
            if os.path.getsize(mp3) > 2000:
                return marcas
            error = 'audio vacío'
        except Exception as e:  # red inestable: se reintenta
            error = e
        await asyncio.sleep(2 * (intento + 1))
    raise SystemExit(f'No se pudo generar la voz de la escena: {error}')


async def main(pedido_json, salida):
    p = json.load(open(pedido_json, encoding='utf-8'))
    os.makedirs(salida, exist_ok=True)
    for i, texto in enumerate(p['escenas']):
        mp3 = os.path.join(salida, f'escena_{i:02d}.mp3')
        marcas = await una_escena(texto, p.get('voz', 'es-GT-MartaNeural'), p.get('velocidad', '+0%'),
                                  p.get('tono', '+0Hz'), mp3)
        json.dump(marcas, open(os.path.join(salida, f'escena_{i:02d}.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'  voz escena {i + 1}/{len(p["escenas"])}: {len(marcas)} palabras', flush=True)


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1], sys.argv[2]))
