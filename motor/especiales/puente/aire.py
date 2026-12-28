"""La luz que flota en la niebla alrededor de una torre, con las sombras de la torre: por eso se ven los rayos. uso: aire.py <carpeta del mundo>
   Sale aire.vol: 2 bytes por cubito (reflectores, luz del portal), en raíz cuadrada. La caja va centrada en la torre."""
import json, os, sys, time
import numpy as np
from concurrent.futures import ProcessPoolExecutor
TORRE, XC = 64.0, 1.37; PISO = 7.33
TRAMOS = [(3.0, 11.35, .98, 1.55), (11.35, 15.1, .88, 1.36), (15.1, 18.45, .78, 1.18), (18.45, 22.7, .68, 1.0)]; VIGAS = [(11.35, 1.35), (15.1, 1.2), (18.45, 1.1), (21.55, 1.5)]
CAJAS = [((s * XC, 0, (a + b) / 2), (w + .06, f + .06, b - a)) for s in (-1, 1) for a, b, w, f in TRAMOS] + [((0, 0, z), (2 * XC - .5, .95 - .1 * i, h + .2)) for i, (z, h) in enumerate(VIGAS)] + [((0, 0, PISO - .5), (2.85, 90, 1.0))]
C0 = np.array([np.array(c) - np.array(t) / 2 for c, t in CAJAS], np.float32); C1 = np.array([np.array(c) + np.array(t) / 2 for c, t in CAJAS], np.float32)
NX, NY, NZ = 64, 128, 112; CAJA = np.array([[-10, -24, 0], [10, 16, 36]], np.float32)
def libre(P, L):
    """qué puntos ven la lámpara L sin que nada estorbe"""
    d = L - P; d = np.where(np.abs(d) < 1e-6, 1e-6, d); v = np.ones(len(P), bool)
    for a, b in zip(C0, C1):
        t0, t1 = (a - P) / d, (b - P) / d; e, s = np.minimum(t0, t1).max(1), np.maximum(t0, t1).min(1); v &= ~((e < s) & (s > 1e-3) & (e < .985))
    return v
def capa(iz):
    r = np.random.default_rng(iz); x = CAJA[0, 0] + (np.arange(NX) + .5) / NX * (CAJA[1, 0] - CAJA[0, 0]); y = CAJA[0, 1] + (np.arange(NY) + .5) / NY * (CAJA[1, 1] - CAJA[0, 1]); z = CAJA[0, 2] + (iz + .5) / NZ * (CAJA[1, 2] - CAJA[0, 2]); Y, X = np.meshgrid(y, x, indexing='ij'); P = np.stack([X.ravel(), Y.ravel(), np.full(X.size, z)], 1).astype(np.float32); g = (CAJA[1] - CAJA[0]) / np.array([NX, NY, NZ]); a = np.zeros(len(P), np.float32); b = np.zeros(len(P), np.float32)
    luces = [((s * (XC + .1), q * 2.6, 7.6), (s * XC, q * .5, 22), 1., .95) for s in (-1, 1) for q in (-1, 1)] + [((s * XC, -2.2, 12.2), (s * XC, -.5, 23), .3, .7) for s in (-1, 1)]
    for L, A, f, cono in luces:
        L = np.array(L, np.float32); eje = np.array(A, np.float32) - L; eje /= np.linalg.norm(eje)
        for _ in range(4):
            p = P + ((r.random((len(P), 3)) - .5) * g).astype(np.float32); d = p - L; r2 = (d * d).sum(1); co = (d @ eje) / np.sqrt(r2); c0 = np.cos(cono / 2); k = np.clip((co - c0) / ((1 - c0) * .9), 0, 1); k = k * k * (3 - 2 * k); i = k > 0
            if i.any(): v = np.zeros(len(P), np.float32); v[i] = libre(p[i], L + (r.random(3).astype(np.float32) - .5) * .2) * k[i] / (r2[i] + .25); a += v * f / 4
    for _ in range(10):
        p = P + ((r.random((len(P), 3)) - .5) * g).astype(np.float32); L = np.array([(r.random() - .5) * 1.1, 9., PISO + 1.6 + (r.random() - .5) * 1.1], np.float32); d = p - L; r2 = (d * d).sum(1); co = np.clip(-d[:, 1] / np.sqrt(r2), 0, 1); i = (co > 0) & (p[:, 2] > PISO)
        if i.any(): v = np.zeros(len(P), np.float32); v[i] = libre(p[i], L) * co[i] / (r2[i] + .4); b += v / 10
    return np.stack([a, b], 1)
if __name__ == '__main__':
    t = time.time()
    with ProcessPoolExecutor(4) as ex: V = np.stack(list(ex.map(capa, range(NZ), chunksize=4)))
    m = [float(np.percentile(V[..., i], 99.95)) for i in (0, 1)]; print('máximos', V.max((0, 1)), 'tope', m, f'{time.time() - t:.0f} s')
    np.round(255 * np.sqrt(np.clip(V / np.array(m), 0, 1))).astype(np.uint8).tofile(sys.argv[1] + '/aire.vol')
    f = sys.argv[1] + '/aire.json'; json.dump({'n': [NX, NY, NZ], 'min': [float(v) for v in CAJA[0]], 'max': [float(v) for v in CAJA[1]], 'tope': m}, open(f, 'w'))
