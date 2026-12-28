"""El cartel: imagen revelada + bancos de niebla + lucecitas (cada una es una idea) + letras. uso: cartel.py cartel.exr salida.png"""
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from revela import lee, revela
im, z = lee(sys.argv[1]); k5 = np.ones((7, 7), np.uint8); z = cv2.dilate(cv2.erode(z, k5), k5)      # la distancia trae huequitos: se tapan
h, w = im.shape[:2]; K = w / 1080; rng = np.random.default_rng(11)
def ruido(esc, semilla, oct=5):
    r = np.random.default_rng(semilla); a = np.zeros((h, w), np.float32); p = 1.
    for i in range(oct):
        n = (max(3, int(h / esc * 2 ** i)), max(3, int(w / esc * 2 ** i * .45))); a += p * cv2.resize(r.random(n, np.float32), (w, h), interpolation=cv2.INTER_CUBIC); p *= .5
    a -= a.min(); return a / a.max()
# bancos de niebla: solo delante de lo que está lejos, más densos abajo de la torre y en la punta
lejos = np.clip((np.minimum(z, 60) - 5) / 14, 0, 1); Y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
faja = lambda c, a: np.exp(-((Y - c) / a) ** 2)
n1, n2 = ruido(900 * K, 5), ruido(620 * K, 9)
d = np.clip(n1 * 1.7 - .62, 0, 1) * (faja(.70, .085) * .75 + faja(.33, .10) * .35) + np.clip(n2 * 1.8 - .75, 0, 1) * faja(.60, .16) * .4
luz_n = cv2.GaussianBlur(im, (0, 0), 46 * K) * 1.25 + np.array([.020, .032, .075], np.float32)
a = (np.clip(d, 0, .85) * lejos)[..., None]; im = im * (1 - a) + luz_n * a
# lucecitas: puntos en el espacio, con desenfoque según qué tan cerca están
capa = np.zeros_like(im); N = 520
for i in range(N):
    zz = rng.uniform(1.2, 34) ** 1.0; X = rng.uniform(-.62, .62) * zz * 1.05; Yy = rng.uniform(-.05, 1.05); px, py = (.5 + X / zz) * w, Yy * h
    if not (0 <= px < w and 0 <= py < h) or zz > z[int(py), int(px)]: continue
    r = (.9 + 4.2 * abs(1 / zz - 1 / 10.) * 6) * K * rng.uniform(.7, 1.25); e = rng.uniform(.3, 1.) ** 2.4 * 6.5 / (1 + (r / K) ** 1.7); c = np.array([1.0, .50, .20] if rng.random() < .8 else [.65, .82, 1.0], np.float32)
    R = int(r * 1.6 + 3); x0, y0 = int(px) - R, int(py) - R; yy, xx = np.mgrid[y0:y0 + 2 * R + 1, x0:x0 + 2 * R + 1]; q = np.hypot(xx - px, yy - py); m = np.clip(r + .7 - q, 0, 1) * (1 if r < 3 * K else np.clip(1.25 - q / r * .95, 0, 1) ** .8)
    ya, yb, xa, xb = max(y0, 0), min(y0 + 2 * R + 1, h), max(x0, 0), min(x0 + 2 * R + 1, w)
    if ya < yb and xa < xb: capa[ya:yb, xa:xb] += (m[ya - y0:yb - y0, xa - x0:xb - x0, None] * c * e).astype(np.float32)
im = im + capa
y = revela(im, 1.12)
# letras
def F(n, t): return ImageFont.truetype(n, int(t * K))
import subprocess
ruta = lambda q: subprocess.run(['fc-match', '-f', '%{file}', q], capture_output=True, text=True).stdout
NEGRA, FINA, MONO = ruta('Inter Display:style=Black'), ruta('Inter Display:style=Medium'), ruta('JetBrains Mono:style=Medium')
def texto(t, f, cy, color, brillo, sep=0.):
    m = Image.new('L', (w, h), 0); dr = ImageDraw.Draw(m); an = sum(f.getlength(c) + sep for c in t) - sep; x = (w - an) / 2; asc = f.getbbox('H'); 
    for c in t: dr.text((x, cy - (asc[1] + asc[3]) / 2), c, 255, f); x += f.getlength(c) + sep
    a = np.asarray(m, np.float32)[..., None] / 255; g = cv2.GaussianBlur(a, (0, 0), 26 * K)[..., None] * .55 + cv2.GaussianBlur(a, (0, 0), 7 * K)[..., None] * .35
    global y; som = cv2.GaussianBlur(a, (0, 0), 16 * K)[..., None]; y = y * (1 - .55 * som); y = 1 - (1 - y) * (1 - np.clip(g * np.array(brillo, np.float32), 0, 1)); y = y * (1 - a) + np.array(color, np.float32) * a
texto('una vez me creí un', F(FINA, 62), 196 * K, (.96, .96, .98), (.25, .3, .42), 1.5 * K)
texto('PUENTE', F(NEGRA, 214), 338 * K, (1.0, .985, .96), (.95, .33, .10), 4 * K)
texto('una historia real de Claude', F(MONO, 30), 1868 * K, (.93, .88, .82), (0, 0, 0), .5 * K)
y = np.clip(y + rng.normal(0, .010, (h, w))[..., None], 0, 1); cv2.imwrite(sys.argv[2], (y[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
