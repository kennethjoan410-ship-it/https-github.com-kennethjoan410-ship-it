"""Achica lo que salió de Blender para que la página lo cargue rápido: puntos en 16 bits e imágenes de luz en PNG.
   uso: python3 -I empaca.py <carpeta del cuarto> <carpeta assets> <tamaño de las imágenes de luz>"""
import sys, json, numpy as np, cv2
D, S, T = sys.argv[1], sys.argv[2], int(sys.argv[3]); j = json.load(open(f'{D}/cuarto.json')); A = np.fromfile(f'{D}/cuarto_v.bin', np.float32).reshape(-1, j['campos']); I = np.fromfile(f'{D}/cuarto_i.bin', np.uint32)
mat = np.zeros(len(A), np.uint8); noms = [g['m'] for g in j['grupos']]
for k, g in enumerate(j['grupos']): mat[I[g['ini']:g['ini'] + g['n']]] = k
lo, hi = A[:, :3].min(0), A[:, :3].max(0); P = np.round((A[:, :3] - lo) / (hi - lo) * 65535).astype(np.uint16); N = np.clip(np.round(A[:, 3:6] * 127), -127, 127).astype(np.int8); L = np.clip(np.round(A[:, 6:8] * 65535), 0, 65535).astype(np.uint16)
B = A[:, 8:10].astype(np.float32); open(f'{S}/cuarto.bin', 'wb').write(P.tobytes() + L.tobytes() + B.tobytes() + I.tobytes() + N.tobytes() + mat.tobytes())
esc = {}
for c in ('cielo', 'rayo', 'rayo2', 'vela'):
    X = np.load(f'{D}/luz_{c}_{T}.npy')[::-1].astype(np.float32); X = np.maximum(X, 0)
    # quita el granito sin borrar las orillas: promedio que respeta los cambios, en escala de raíz
    R = np.sqrt(X); G = np.log(R + .02); G = cv2.bilateralFilter(G, 11, .16, 2.6); R = np.exp(G) - .02; m = float(np.quantile(R, .9995)); esc[c] = m * m; q = np.clip(R / m, 0, 1) * 255; q = np.clip(np.floor(q + np.random.default_rng(1).random(q.shape[:2])[..., None]), 0, 255).astype(np.uint8); cv2.imwrite(f'{S}/luz_{c}.png', q[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 9])
json.dump(dict(nv=len(A), ni=len(I), lo=[round(float(x), 6) for x in lo], hi=[round(float(x), 6) for x in hi], materiales=noms, luz=esc, medidas=j['medidas']), open(f'{S}/cuarto.json', 'w')); print(noms, esc, 'puntos', len(A))
