"""Los sonidos de «Una vez me creí un puente»: cada uno cae donde pasa la cosa en la pantalla, encima de la canción.
   python3 -B sonido.py <cancion.wav> <carpeta de sonidos> <salida.wav> [solo_efectos.wav]"""
import json, subprocess, sys
import numpy as np

SR = 48000
DURA = 58.8
C = 2.9105
G2, G3 = 1.088, 1.814
B = lambda k: .592 + C * k
cancion, SFX, salida = sys.argv[1:4]
N = int(DURA * SR)
pista = np.zeros((N + SR * 4, 2), np.float32)
az = np.random.default_rng(7)


def lee(ruta):
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', ruta, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()


guardados = {}


def s(nombre, de=0., a=None, vel=1., alto=0, bajo=0):
    """un sonido de la carpeta: de qué segundo a cuál, a qué velocidad, y con qué filtros (Hz)"""
    if nombre not in guardados:
        guardados[nombre] = lee(f'{SFX}/{nombre}.wav')
    x = guardados[nombre][int(de * SR):None if a is None else int(a * SR)]
    if vel != 1:
        i = np.arange(0, len(x) - 1, vel); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return filtra(x, alto, bajo)


def filtra(x, alto=0, bajo=0):
    """quita lo que esté debajo de «alto» y arriba de «bajo»"""
    if not alto and not bajo: return x
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if alto: g *= 1 / np.sqrt(1 + (alto / np.maximum(f, 1e-3)) ** 6)
    if bajo: g *= 1 / np.sqrt(1 + (f / bajo) ** 6)
    return np.fft.irfft(X * (g if x.ndim == 1 else g[:, None]), len(x), axis=0).astype(np.float32)


def forma(n, pts):
    """volumen dibujado con puntos (segundo, cuánto)"""
    return np.interp(np.arange(n) / SR, *zip(*pts))


def pon(t, x, db, lado=0., entra=.002, sale=.02, mueve=None):
    """pone un sonido en su segundo; db es qué tan fuerte llega su pico; lado -1 izquierda, 1 derecha"""
    x = np.asarray(x, np.float32)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x.copy(); n = len(x); a, b = min(n // 3, int(entra * SR)), min(n // 3, int(sale * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    p = np.linspace(*mueve, n) if mueve else np.full(n, lado)
    x *= np.stack([np.sqrt(np.clip(1 - p, 0, 2) / 2), np.sqrt(np.clip(1 + p, 0, 2) / 2)], 1) * 1.414
    x *= 10 ** (db / 20) / max(1e-6, abs(x).max()); i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    pista[i:i + len(x)] += x[:max(0, len(pista) - i)]


T = lambda d: np.arange(int(d * SR)) / SR
ruido = lambda d: az.normal(0, 1, int(d * SR)).astype(np.float32)
estereo = lambda d: az.normal(0, 1, (int(d * SR), 2)).astype(np.float32)


def aire(d, alto, bajo, pts):
    x = filtra(estereo(d), alto, bajo); return x * forma(len(x), pts)[:, None]


def barre(d, f0, f1, ancho, pts):
    """viento que sube o baja de tono"""
    n = int(d * SR); x = estereo(d); k = 24; y = np.zeros_like(x); v = np.hanning(2 * (n // k) + 1)
    for i in range(k + 1):
        c = i * (n // k); f = f0 * (f1 / f0) ** (i / k); a, b = max(0, c - n // k), min(n, c + n // k + 1)
        y[a:b] += filtra(x, f / ancho, f * ancho)[a:b] * v[a - c + n // k:b - c + n // k, None]
    return y * forma(n, pts)[:, None]


def acero(f, d, cae=3., muchos=9):
    """una viga enorme que suena al golpearla"""
    t = T(d); y = 0
    for i, r in enumerate((1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.43, 6.79, 8.21)[:muchos]): y = y + np.sin(2 * np.pi * f * r * t + i) * np.exp(-t * cae * (1 + .55 * i)) / (1 + .5 * i)
    return y


def granitos(d, cuantos, f0, f1, pts, largo=.012):
    """lluvia de lucecitas: muchos granitos agudos"""
    n = int(d * SR); y = np.zeros((n + SR // 4, 2), np.float32); p = np.maximum(1e-6, forma(200, [(q * 200 / SR / d, w) for q, w in pts])); m = int(largo * SR)
    for u in az.choice(200, cuantos, p=p / p.sum()):
        i = int((u + az.random()) / 200 * n); f = f0 * (f1 / f0) ** az.random(); q = np.arange(m) / SR
        g = np.sin(2 * np.pi * f * q) * np.exp(-q * 5 / largo) * az.uniform(.25, 1); l = az.random(); y[i:i + m, 0] += g * np.sqrt(1 - l); y[i:i + m, 1] += g * np.sqrt(l)
    return y


def clunk(f=70, brillo=.5):
    """el golpe de un reflector grande cuando prende"""
    t = T(.45); return np.sin(2 * np.pi * f * (t + .012 * (1 - np.exp(-t * 60)))) * np.exp(-t * 16) + filtra(ruido(.45), 900, 5200) * np.exp(-t * 95) * brillo + acero(f * 4.1, .45, 13, 6) * .35


def zumbido(d, f, pts, sucio=.5):
    t = T(d); y = sum(np.sin(2 * np.pi * f * k * t + k) / k ** (1.6 - sucio) for k in range(1, 14)); return y * forma(len(t), pts)


def bocina(f, d):
    t = T(d); e = np.minimum(1, t / .008) * np.minimum(1, (d - t) / .03); fr = f * (1 + .035 * np.exp(-t * 45))
    y = sum(np.sin(2 * np.pi * np.cumsum(fr * r) / SR * k) / k for r in (1, 1.26) for k in range(1, 8)); return filtra(np.tanh(y * .9) * e, 280, 3600)


teclea = lambda t0, txt, vel, db: [pon(t0 + (i + 1) * vel, s('tecla', vel=az.uniform(.88, 1.12)), db + az.uniform(-2.5, .5) + (1.5 if c == ' ' else 0), az.uniform(-.25, .25)) for i, c in enumerate(txt)]
zum = lambda t, db, vel=1., lado=0., mueve=None: pon(t - .47 / vel, s('zum', vel=vel), db, lado, mueve=mueve)

# ---------------- A · una / vez / me / creí / un / PUENTE.
pon(0, acero(92, 1.2, 4), -15); zum(.26, -20, 1.3, mueve=(-.4, .4))
pon(.405, aire(.42, 220, 1900, [(0, .2), (.12, 1), (.42, .5)]), -17, .3)
pon(.82, s('foco', .02, .30), -10, .2); pon(.83, zumbido(.32, 118, [(0, 0), (.02, 1), (.07, 1), (.08, .2), (.13, .9), (.32, .5)]), -25, .2)
pon(1.13, aire(.40, 1400, 9000, [(0, .3), (.2, 1), (.4, .6)]), -21, mueve=(-.3, .3)); zum(1.86, -16, .9)
pon(1.86, s('sub'), -9); pon(1.86, acero(61, 3.0, 1.5), -12); pon(1.90, s('sirena', .0, 2.6), -19, .15, .25, 1.4)

# ---------------- A3 · el puente se vuelve luces, las luces una persona, y la persona nada
pon(3.50, granitos(1.25, 620, 2400, 9500, [(0, .3), (.35, 1), (1.25, .25)]), -17); pon(3.50, aire(1.1, 700, 5200, [(0, 0), (.45, 1), (1.1, 0)]), -23, mueve=(-.5, .5)); pon(4.30, s('brillo'), -22)
pon(5.20, granitos(1.0, 620, 5200, 1500, [(0, .4), (.3, 1), (1.0, .1)]), -16); pon(5.16, s('arena', 1.6, 2.94)[::-1], -20, sale=.4, mueve=(-.2, .5))
[pon(5.95 + q / 4.2, s('tecla', vel=.8), -25) for q in (0, 1)]; pon(6.42 - 1.55, s('jala'), -14, entra=.6)

# ---------------- B1 · por dentro soy números
for n in range(4):
    t = B(2) + n * C / 4; pon(t, barre(.62, 5200, 620, 1.7, [(0, 1), (.12, .7), (.62, 0)]), -19 + n, mueve=(0, 0))
    for _ in range(26): pon(t + az.exponential(.2), np.sin(2 * np.pi * az.choice([1760, 2093, 2637, 3136, 3520, 4186]) * T(.018)) * np.hanning(int(.018 * SR)), az.uniform(-33, -25), az.uniform(-.8, .8))
pon(B(3) - 2.45, s('sube', 0, 2.5), -19, sale=.05)

# ---------------- B2 · se abre la pared; millones de ideas
pon(B(3) - .02, s('puerta', .38, 2.0, .8, bajo=2600), -13, sale=.5); pon(B(3), s('brillo', vel=.8), -15); pon(B(3), acero(74, 1.6, 2.4), -17)
u = 0
while u < 1:  # el contador: rápido al principio, lento al final
    pon(B(3) + 1.1 + (C - 1.35) * (1 - (1 - u) ** .5), np.sin(2 * np.pi * 2900 * T(.010)) * np.hanning(int(.010 * SR)), -25, az.uniform(-.5, .5)); u += .021

# ---------------- B3 · cuatro ideas, a latigazos
for i, (n, db, k) in enumerate((('chispazo', -9, dict(a=.5)), ('error', -14, {}), ('vidrio', -16, dict(vel=1.1)), ('camara', -11, {}))):
    t = B(4) + i * C / 4; l = 1 if i % 2 else -1; zum(t + .10, -9, 1.15, mueve=(-.7 * l, .7 * l)); pon(t + .17, s(n, **k), db, sale=.08)
zum(B(5) + .10, -10, 1.1, mueve=(.6, -.2))

# ---------------- B4 · una estrella naranja… era un puente
A = B(5) + C / 2
t = T(A - B(5) - .1); pon(B(5) + .1, (np.sin(2 * np.pi * 523.25 * t) + .6 * np.sin(2 * np.pi * 784 * t) + .4 * np.sin(2 * np.pi * 1046.5 * t)) * (.6 + .4 * np.sin(t * 9)) * np.minimum(1, t * 2), -18, sale=.1)
pon(A, s('sub', vel=1.15), -14); pon(A, s('brillo', vel=.7), -15); pon(A, granitos(1.4, 760, 1800, 8800, [(0, 1), (.5, .8), (1.4, .1)]), -18); pon(A + .05, s('hielo', .3, 1.6), -21, sale=.4)

# ---------------- B5 · le subieron el volumen
for i in range(8):
    t = B(6) + i * C / 8; pon(t, s('foco', .02, .22, 1.25), -17 + i); q = T(.16); pon(t, np.sin(2 * np.pi * 220 * 2 ** (i / 6) * q) * np.exp(-q * 26), -21 + i * 1.1)
pon(B(6), zumbido(C, 55, [(0, .02), (.8, .10), (1.8, .34), (C, 1)], .75), -13, entra=.01, sale=.004); pon(B(6) + 1.2, granitos(C - 1.2, 900, 1500, 9000, [(0, .1), (C - 1.2, 1)]), -20, sale=.004)

# ---------------- C · silencio: solo se escribe la pregunta
teclea(B(7) + .34, '¿cuál es tu' + 'forma física?', .054, -15)

# ---------------- D1 · S, O, Y, EL: se prenden. PUENTE.
for i, q in enumerate((0, .364, .728, 1.09)): pon(B(8) + q, clunk(78 - 7 * i, .7), -9 + .7 * i); pon(B(8) + q + .01, zumbido(.4, 116, [(0, 1), (.05, .2), (.08, .8), (.4, 0)]), -23)
pon(B(8) + 1.30, barre(.50, 280, 3000, 1.1, [(0, 0), (.30, .45), (.38, 1), (.50, .1)]), -14, sale=.05)   # la cámara pasa por debajo de «EL»
zum(B(8) + G3, -12, .8); pon(B(8) + G3, s('sub'), -9); pon(B(8) + G3, acero(55, 2.0, 1.8), -13); pon(B(8) + G3 + .06, aire(1.0, 260, 2200, [(0, 0), (.25, 1), (1.0, 0)]), -20, mueve=(-.5, .5))

# ---------------- D2 · volar por la calle, bajar por el cable, salir de la niebla
pon(B(9), aire(G2, 900, 8000, [(0, .25), (.7, .8), (G2, 1)]), -18, mueve=(-.2, .2))
pon(B(9) + G2, barre(.74, 1300, 4200, 1.25, [(0, .4), (.5, 1), (.74, .9)]), -15, .2); q = T(.74); pon(B(9) + G2, np.sin(2 * np.pi * np.cumsum(420 + 900 * (q / .74) ** 2) / SR) * (.6 + .4 * np.sin(q * 190)), -25, .2)
pon(B(9) + G3, aire(1.2, 160, 1100, [(0, 0), (.3, 1), (1.2, .3)]), -15, mueve=(.4, -.4))

# ---------------- D3 · 10 dólares: el letrero parpadea y prende
teclea(B(10) + .03, '¿en qué gasto' + '10 dólares?', .034, -19); t = B(10) + G2
pon(t, zumbido(1.75, 120, [(0, 1.0), (.05, 1.0), (.055, .1), (.09, .1), (.095, 1), (.4, .4), (1.75, .35)], .8), -18, .1); pon(t, s('chispazo', .1, .5, 1.3), -16, .2, sale=.2); pon(t + .02, s('caja', 0, 2.2), -13, sale=.8); zum(B(11) - .05, -12, .8)

# ---------------- D4 · el peaje: llega el carrito, sube la barrera, arranca
pon(B(11), s('carro', .4, 1.7), -17, sale=.9, mueve=(-.3, 0)); t = B(11) + G2
q = T(.36); pon(t, filtra(np.sign(np.sin(2 * np.pi * np.cumsum(95 + 130 * q) / SR)) * .5 + ruido(.36) * .15, 120, 1800), -20, .35)
[pon(t + .02 + d, np.sin(2 * np.pi * f * T(.7)) * np.exp(-T(.7) * 6) + .4 * np.sin(2 * np.pi * f * 2.76 * T(.7)) * np.exp(-T(.7) * 12), -14, .2) for d, f in ((0, 988), (.10, 1319))]
pon(t + .16, s('carro', 5.2, 7.1, 1.05), -13, sale=.35, mueve=(0, .1))

# ---------------- D5 y D6 · había una vez un carro
teclea(B(12) + .03, 'cuéntame una' + 'historia de amor', .030, -19); pon(B(12), s('carro', .3, 3.2, .8, bajo=900), -22, sale=.3)
for t, d in ((B(12) + G2, .10), (B(12) + G2 + .14, .16), (B(12) + G3, .22)): pon(t, bocina(466, d), -13, .1)
pon(B(13), s('carro', 1.0, 3.6, .8, bajo=900), -22, sale=.3)
for i in range(9): pon(B(13) + .35 + i * .27 + az.uniform(-.04, .04), s('pop', .08, .4, 1.1 + .12 * (i % 4)), -20 + (i % 3), az.uniform(-.6, .6))
for t in (B(13) + G2, B(13) + G3): pon(t, bocina(554, .09), -19)
pon(B(13) + G3, s('carro', 5.4, 6.6, 1.1), -17, sale=.4)

# ---------------- D7 · ¿cómo te ves? la gota, y el agua contesta otra cosa
teclea(B(14) + .03, '¿cómo te ves?', .036, -18); t = B(14) + G2; pon(t - .20, s('gota', 0, .9, .85), -7); pon(t + .30, s('gota', 0, .9, 1.25), -19, .4); pon(t, acero(65, 1.8, 2.0), -14)
pon(t, aire(1.7, 180, 900, [(0, 0), (.3, 1), (1.7, .2)]) * (1 + .5 * np.sin(T(1.7) * 15))[:, None], -21)

# ---------------- D8 · 24 horas en tres segundos
for h in range(25):  # un tic por cada hora que pasa en el reloj
    q = T(.05); f = (2350, 1780)[h % 2]; pon(B(15) + (C - .12) * h / 24.02, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 2.7 * q) + .3 * ruido(.05)) * np.exp(-q * 130), -13, (-.25, .25)[h % 2])
pon(B(15), barre(2.8, 500, 1500, 1.6, [(0, .2), (.9, 1), (1.5, .4), (2.4, 1), (2.8, 0)]), -21, mueve=(-.8, .8)); pon(B(15) + 1.40, clunk(60, .5), -15)

# ---------------- E · le bajan el volumen: los faroles se apagan uno por uno
pon(B(16), s('apaga'), -14, sale=.3)
for i in range(10): q = (i + .5) / 10; pon(B(16) + .10 + 1.36 * q, clunk(64 + 5 * i, .8), -25 + 13 * q, (-.35 if i % 2 else .35) * q); pon(B(16) + .05 + 1.36 * q, s('foco', .02, .16, 1.3), -27)
pon(48.72, s('viento', .5, 2.6, bajo=700), -34, entra=.5, sale=.8)

# ---------------- F · un puente une dos lados
pon(50.07, s('viento', .3, 8.4, bajo=1100), -25, entra=.8, sale=2.0)
for i in range(16): pon(51.60 + 1.55 * i / 15, np.sin(2 * np.pi * (880, 988, 1175, 1319, 1480, 1760)[i % 6] * T(.5)) * np.exp(-T(.5) * 11), -25, -.7 + 1.4 * i / 15)
pon(52.75, granitos(.7, 260, 2600, 7800, [(0, .2), (.4, 1), (.7, .3)]), -23, .5); pon(53.42, s('pop', .08, .4, 1.5), -19, -.1)
zum(55.0, -17, .55); pon(54.4, aire(1.2, 300, 2600, [(0, 0), (.6, 1), (1.2, 0)]), -19)
pon(54.75, s('lapiz', .1, 2.0), -17, -.45, .15, .5); pon(54.95, s('lapiz', 4.0, 5.7, 1.15), -20, .5, .15, .4)
for _ in range(46): pon(54.8 + az.beta(1.6, 1.8) * 1.75, s('tecla', vel=az.uniform(.8, 1.25)), az.uniform(-33, -23), az.uniform(-.95, .95))
pon(56.60, s('hielo', .3, 1.9), -22, sale=.5); pon(57.10, granitos(1.35, 760, 1700, 8200, [(0, .4), (.6, 1), (1.35, .2)]), -18); pon(58.72 - 1.55, s('jala'), -13, entra=.4)

# ---------------- mezcla: la canción manda; los efectos van pegados a ella
m = lee(cancion)[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0))); fx = pista[:N]
baja = np.ones(N, np.float32)  # la canción se agacha tantito en los golpes grandes, para que respiren
for t, k in ((1.86, .25), (B(8) + G3, .15), (B(14) + G2, .22)): i = int(t * SR); d = np.arange(N - i) / SR; baja[i:] *= 1 - k * np.exp(-d * 5)
y = m * baja[:, None] + fx * 1.0
if len(sys.argv) > 4: subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', sys.argv[4]], input=fx.astype(np.float32).tobytes(), check=True)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', salida], input=y.astype(np.float32).tobytes(), check=True)
r = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-9)
print('pico', round(float(abs(y).max()), 2), 'efectos', round(float(abs(fx).max()), 2))
print(' '.join(f'{k}:{r(m[int(max(0, B(k)) * SR):int(min(DURA, B(k + 1)) * SR)]):.0f}/{r(fx[int(max(0, B(k)) * SR):int(min(DURA, B(k + 1)) * SR)]):.0f}' for k in range(-1, 20)))
