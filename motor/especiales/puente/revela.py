"""Revelado de cine: de luz real (EXR) a imagen. uso: revela.py e.exr salida.png [expo]"""
import sys, numpy as np, cv2, OpenEXR
def lee(ruta):
    f = OpenEXR.File(ruta); C = {}
    for i in range(len(f.parts)):
        for k, v in f.channels(i).items(): C[k] = np.asarray(v.pixels, np.float32)
    im = next(v for k, v in C.items() if 'Combined' in k)[..., :3]
    z = next((v for k, v in C.items() if 'Depth' in k or k.endswith('.Z')), None)
    return im, (z if z is None or z.ndim == 2 else z[..., 0])
def brillo(im, fuerza=.10):
    h, w = im.shape[:2]; k = w / 1080; claro = np.maximum(im - .9, 0); b = np.zeros_like(im)
    for s, p in ((6, .42), (18, .28), (50, .18), (130, .12)):
        e = max(1, int(s * k / 4)); m = cv2.resize(claro, (max(2, w // e), max(2, h // e)), interpolation=cv2.INTER_AREA); b += p * cv2.resize(cv2.GaussianBlur(m, (0, 0), max(.6, s * k / e)), (w, h), interpolation=cv2.INTER_CUBIC)
    return im + b * fuerza * 4
def curva(x): return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
def revela(im, expo=1., sat=1.12, contraste=1.0, frio=(.86, .98, 1.16), calido=(1.05, 1.0, .93), vin=.5):
    x = brillo(im) * expo * .62; L = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None] + 1e-6
    a = curva(x); b = x / L * curva(L); b = b / np.maximum(1, b.max(-1, keepdims=True))          # b guarda el color; a lo quema como película
    y = np.clip(.55 * a + .45 * b, 0, 1); g = (y @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    y = np.clip(g + (y - g) * sat, 0, 1)
    t = np.clip(g * 1.7, 0, 1); y = y * ((1 - t) * np.array(frio, np.float32) + t * np.array(calido, np.float32))
    y = np.clip(y, 0, 1) ** (1 / 2.2); y = np.clip(.5 + (y - .5) * (1.06 * contraste) - .012, 0, 1); y = y * y * (3 - 2 * y) * .35 + y * .65
    h, w = y.shape[:2]; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); r = np.hypot((X / w - .5) * 1.0, (Y / h - .52) * 1.05); y = y * (1 - vin * np.clip(r - .28, 0, 1) ** 1.35)[..., None]
    return y
if __name__ == '__main__':
    im, z = lee(sys.argv[1]); print(im.shape, None if z is None else (float(z.min()), float(np.median(z)))); y = revela(im, float(sys.argv[3]) if len(sys.argv) > 3 else 1.)
    rng = np.random.default_rng(3); y = np.clip(y + rng.normal(0, .008, y.shape[:2])[..., None], 0, 1); cv2.imwrite(sys.argv[2], (y[..., ::-1] * 255 + .5).astype(np.uint8))
