# Un celular por dentro, visto como una ciudad de noche. Un personaje de metro y medio cabe parado en cualquier parte.
# X va a la derecha, Y hacia el fondo y Z hacia arriba, en metros.
#   python celular.py <carpeta> [--muestras 128] [--piso 1024]
# Necesita Blender como librería de Python: pip install bpy==5.3.1 (Python 3.13)
import json, math, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import taller
from taller import *

OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
op = lambda n, d: type(d)(sys.argv[sys.argv.index('--' + n) + 1]) if '--' + n in sys.argv else d
MUESTRAS, PISO_PX, TOPE = op('muestras', 128), op('piso', 1024), 4.0
T0 = time.time()
taller.CORTE = 2.4
limpio()
R = random.Random(11)
C, B, L, A = 'ciudad', 'borde', 'lente', 'antena'
SOLO = op('solo', '').split(',') if '--solo' in sys.argv else None   # para rehacer nada más un grupo

for n, c, l, m in [
    ('ci', '#1b1e38', .34, .05), ('ci2', '#262a4c', .4, .05), ('ci3', '#15172c', .28, .05), ('laser', '#8f97c4', .6, 0), ('punto', '#5a62a0', .5, 0),
    ('lata', '#9aa2c9', .3, .85), ('lata2', '#7680b0', .36, .8), ('pata', '#c3c9e6', .3, .8), ('estano', '#aab2d6', .34, .7),
    ('ceram', '#b98a58', .6, 0), ('ceram2', '#8d6a4a', .6, 0), ('ceram3', '#4a4f7c', .55, 0), ('ferrita', '#30345a', .55, .1),
    ('oro', '#ffb52e', .2, .93), ('oro2', '#e39a22', .3, .9), ('cobre', '#e07b3c', .26, .88), ('cobre2', '#b85f30', .34, .85),
    ('pista', '#2b4f8f', .4, .25), ('pista2', '#3a3f92', .4, .25), ('flex', '#c4622a', .4, .1), ('flex2', '#8b3f22', .5, .1),
    ('bateria', '#2a2f56', .42, .2), ('bateria2', '#3c4376', .4, .2), ('goma', '#23244a', .7, 0), ('aluminio', '#aeb6dc', .3, .75), ('acero', '#8e96c2', .28, .85), ('azul', '#3950b0', .45, .1), ('vidrio', '#0d0f26', .06, .3)]: mat(n, c, l, m)
mat('membrana', '#3a3a86', .5, .15, tipo=1); mat('membrana2', '#ffb52e', .25, .9, tipo=1); mat('goma1', '#2a2b5c', .6, 0, tipo=1)
mat('hoyo', '#1a1440', .7, 0, tipo=2); mat('masa', '#c9a4ff', .3, .55, tipo=2); mat('masa2', '#ff7ec8', .3, .5, tipo=2); mat('fijo', '#4a7be0', .32, .5)
mat('neon', '#2fd0ff', brilla=5); mat('neon2', '#ff3da8', brilla=5); mat('neon3', '#ffb02e', brilla=5); mat('neon4', '#8a5bff', brilla=6)
mat('corre', '#2fd0ff', brilla=6, tipo=4); mat('corre2', '#ff3da8', brilla=6, tipo=4); mat('corre3', '#ffa62b', brilla=6, tipo=4)
mat('v1', '#ffc56b', brilla=3.2); mat('v2', '#54d2ff', brilla=3.0); mat('v3', '#ff6fc1', brilla=3.0); mat('verde', '#4dff9a', brilla=6, tipo=3); mat('rojo', '#ff4050', brilla=8, tipo=3); mat('blanca', '#dfe6ff', brilla=6)

# ------------------------------------------------ lugares reservados: (x0, y0, x1, y1)
OCUPA = [(-14, 14, 14, 47), (-24, 66, 24, 118), (22, 40, 66, 112), (-100, 34, -56, 200), (34, 126, 94, 184), (-52, 120, -16, 160), (-9, -12, 9, 14)]
def libre(x, y, a, b, m=.6):
    c = (x - a / 2 - m, y - b / 2 - m, x + a / 2 + m, y + b / 2 + m)
    if any(c[0] < o[2] and c[2] > o[0] and c[1] < o[3] and c[3] > o[1] for o in OCUPA): return False
    OCUPA.append((c[0] + m, c[1] + m, c[2] - m, c[3] - m)); return True

# ------------------------------------------------ chips altos: los edificios
def edificio(x, y, a, b, h, luces=True, sem=0):
    r = random.Random(sem * 7 + 3)
    m = r.choice(['ci', 'ci', 'ci2', 'ci3'])
    caja(C, (a, b, h), (x, y, h / 2 + .35), m, .22, seg=2)
    cajita(C, (a + .5, b + .5, .35), (x, y, .2), 'ferrita')
    # patitas de metal
    for i in range(int(a / 1.1)):
        px = x - a / 2 + .55 + i * 1.1
        for s in (-1, 1): cajita(C, (.42, .9, .1), (px, y + s * (b / 2 + .55), .1), 'pata'); cajita(C, (.42, .1, .9), (px, y + s * (b / 2 + .12), .5), 'pata')
    for i in range(int(b / 1.1)):
        py = y - b / 2 + .55 + i * 1.1
        for s in (-1, 1): cajita(C, (.9, .42, .1), (x + s * (a / 2 + .55), py, .1), 'pata'); cajita(C, (.1, .42, .9), (x + s * (a / 2 + .12), py, .5), 'pata')
    # techo: punto y letras grabadas, sin marca
    z = h + .36
    cilindro(C, .55, .05, (x - a / 2 + 1.5, y - b / 2 + 1.5, z), 'punto', lados=24, b=0)
    for i in range(3): cajita(C, (a * r.uniform(.3, .55), .28, .03), (x + a * .06, y + b * .16 - i * .8, z), 'laser')
    if h > 14:
        t = r.choice(['neon', 'neon2', 'neon4']); q = .14
        for s in (-1, 1): cajita(C, (a - .9, q, q), (x, y + s * (b / 2 - .45), z + .02), t); cajita(C, (q, b - .9, q), (x + s * (a / 2 - .45), y, z + .02), t)
        if r.random() < .5: cilindro(C, .06, 3.4, (x, y, z + 1.7), 'acero', lados=8, b=0); bola(C, .2, (x, y, z + 3.5), 'rojo')
    if not luces: return
    # ventanitas: contactos que brillan en las caras que se ven
    col = r.choice([['v1', 'v1', 'v2'], ['v2', 'v2', 'v3'], ['v1', 'v3', 'v1'], ['v2', 'v1', 'v2']])
    lleno = r.uniform(.24, .46)
    caras = [(0, -1)] + [((-1 if x > 0 else 1), 0)]
    for nx, ny in caras:
        an = a if ny else b
        for k in range(int((h - 2.4) / 1.25)):
            fila = r.random()
            for i in range(int((an - 1.2) / 1.05)):
                if r.random() > (lleno * 1.9 if fila < .3 else lleno * .6): continue
                u = -an / 2 + 1.05 + i * 1.05; zz = 2.0 + k * 1.25
                if ny: cajita(C, (.62, .05, .5), (x + u, y - b / 2 - .012, zz), r.choice(col))
                else: cajita(C, (.05, .62, .5), (x + nx * (a / 2 + .012), y + u, zz), r.choice(col))

ALTOS = [(-20, 6, 12, 11, 40), (21, 3, 12, 12, 34), (-22, 25, 13, 12, 47), (23, 21, 13, 11, 30), (-21, 43, 11, 12, 28), (-40, 14, 14, 14, 33), (41, 10, 14, 13, 44), (-38, 34, 12, 12, 22), (40, 28, 12, 12, 24),
         (-37, 56, 14, 12, 19), (-34, 78, 11, 14, 25), (-36, 100, 13, 13, 16), (76, 60, 15, 15, 36), (78, 90, 14, 14, 26), (76, 112, 13, 12, 18), (-62, 14, 15, 15, 40), (62, 14, 15, 15, 33), (84, 34, 13, 14, 40), (-84, 14, 15, 15, 30),
         (0, 136, 18, 14, 17), (16, 160, 14, 14, 26), (-6, 172, 13, 13, 34), (-32, 182, 16, 14, 22), (20, 190, 15, 14, 18), (48, 204, 18, 14, 30), (-60, 214, 18, 16, 26), (82, 214, 16, 16, 38), (-10, 214, 16, 16, 20), (22, 226, 14, 14, 40), (-84, 236, 16, 16, 34), (-38, 238, 15, 15, 44), (58, 240, 15, 15, 24), (90, 250, 15, 15, 30), (4, 250, 16, 16, 28)]
for i, (x, y, a, b, h) in enumerate(ALTOS): libre(x, y, a + 1.4, b + 1.4, .1); edificio(x, y, a, b, h, True, i)

# ------------------------------------------------ la bocina: un tambor enorme
S = (0, 30, 0); RB = 9.2
torno(C, [(RB + 3.1, 0), (RB + 3.1, 2.1), (RB + 2.9, 2.35), (RB + 1.7, 2.35), (RB + 1.5, 2.15), (RB + 1.5, 1.6)], S, 'lata', 96)
torno(C, [(RB + 1.72, 2.36), (RB + 1.72, 2.5), (RB + 1.5, 2.5), (RB + 1.5, 2.36)], S, 'corre', 96)
torno(C, [(RB + 1.5, 1.62)] + [(RB + .75 + .75 * math.cos(math.pi * k / 10), 1.62 + .62 * math.sin(math.pi * k / 10)) for k in range(1, 10)] + [(RB, 1.62)], S, 'goma1', 96, 60)
perfil = [(RB, 1.62), (RB - .12, 1.7), (RB - .4, 1.66)] + [(RB - .4 - (RB - 3.0) * k / 26, 1.66 - .42 * math.sin(math.pi * k / 26)) for k in range(1, 27)]
torno(C, perfil, S, 'membrana', 96, 60)
torno(C, [(2.62, 1.67), (2.62, 1.82), (2.44, 1.86), (2.4, 1.72)], S, 'membrana2', 72, 50)
torno(C, [(2.42 * math.cos(math.pi / 2 * k / 12), 1.72 + .5 * math.sin(math.pi / 2 * k / 12)) for k in range(13)], S, 'membrana', 72, 60)
for i in range(16):
    a = 2 * math.pi * i / 16; cilindro(C, .3, .16, (S[0] + (RB + 2.3) * math.cos(a), S[1] + (RB + 2.3) * math.sin(a), 2.42), 'acero', lados=20, b=.03); cajita(C, (.4, .08, .03), (S[0] + (RB + 2.3) * math.cos(a), S[1] + (RB + 2.3) * math.sin(a), 2.51), 'goma', a)

# ------------------------------------------------ el chip principal
CH = (0, 92); ZC = 4.6
caja(C, (43, 43, 3.6), (CH[0], CH[1], 2.0), 'ci3', .4, seg=3)
cajita(C, (45, 45, .5), (CH[0], CH[1], .25), 'azul')
for s in (-1, 1):
    caja(C, (43, 1.6, 1.1), (CH[0], CH[1] + s * 20.7, 4.2), 'lata', .2); caja(C, (1.6, 43, 1.1), (CH[0] + s * 20.7, CH[1], 4.2), 'lata', .2)
    cajita(C, (39.6, .22, .22), (CH[0], CH[1] + s * 19.7, 4.75), 'corre2'); cajita(C, (.22, 39.6, .22), (CH[0] + s * 19.7, CH[1], 4.75), 'corre')
for i in range(20):
    for s in (-1, 1): cajita(C, (.9, 2.2, .3), (CH[0] - 20 + i * 2.1, CH[1] + s * 23.2, .2), 'oro2'); cajita(C, (2.2, .9, .3), (CH[0] + s * 23.2, CH[1] - 20 + i * 2.1, .2), 'oro2')

# ------------------------------------------------ el resbaladero de oro y los pines
RUTA = curva([(18, 104, 15.5), (30, 103, 13.2), (41, 95, 10.4), (43, 82, 7.8), (36, 71, 5.4), (37, 59, 3.2), (47, 52, 1.7), (56, 50.5, 1.3)], 150)
sec = [(1.75 * math.cos(math.pi + math.pi * k / 16), 1.35 + 1.45 * math.sin(math.pi + math.pi * k / 16)) for k in range(17)]
sec = [(-1.98, 1.5), (-1.98, 1.62), (-1.76, 1.62)] + sec + [(1.76, 1.62), (1.98, 1.62), (1.98, 1.5)]
barre(C, RUTA, sec, 'oro')
fuera = [(1.98 * math.cos(math.pi + math.pi * k / 12), 1.5 + 1.72 * math.sin(math.pi + math.pi * k / 12)) for k in range(13)]
barre(C, RUTA, fuera[::-1], 'oro2')
for q in (-1.87, 1.87): barre(C, RUTA, [(q - .07, 1.63), (q - .07, 1.7), (q + .07, 1.7), (q + .07, 1.63)], 'corre3')
for i in range(8, 140, 13):
    x, y, z = RUTA[i]
    if z > 1.6: cilindro(C, .22, z - .16, (x, y, z / 2 - .08), 'cobre', lados=16, b=0); cilindro(C, .6, .2, (x, y, .1), 'oro2', lados=24)
PINES = []
for f, yy in enumerate((44.5, 57.5)):
    for i in range(13):
        x = 50 + i * 1.5; g = 1 if f else -1
        caja(C, (.86, .34, 4.6), (x, yy, 2.4), 'oro', .1, seg=3); caja(C, (.86, 1.5, .34), (x, yy - g * .58, 4.62), 'oro', .1, seg=3); caja(C, (.86, .34, .8), (x, yy - g * 1.18, 4.3), 'oro', .1, seg=3); PINES.append([x, yy])
    caja(C, (21, 1.5, 2.0), (59, yy + (1 if f else -1) * 1.0, 1.0), 'ci2', .15)
caja(C, (24, 9.4, .5), (59.5, 51, .3), 'azul', .12)
for i in range(11): cilindro(C, .7, .1, (51 + i * 1.7, 48.6 + (i % 2) * 5, .6), 'oro', lados=32, b=.03)

# ------------------------------------------------ la batería y su nivel
caja(C, (42, 152, 27), (-78, 118, 13.5), 'bateria', 2.4, seg=5)
for i in range(7): caja(C, (.5, 17, 19), (-56.8, 52 + i * 21, 13), 'bateria2', .5)
for i in range(7): caja(C, (.35, 14.6, 16.4), (-56.5, 52 + i * 21, 13), 'verde' if i < 2 else 'ci3', .2)
caja(C, (30, 5, 8), (-78, 40.4, 10), 'lata', .8); caja(C, (6, 4, 5), (-70, 37, 10), 'oro2', .5); caja(C, (6, 4, 5), (-86, 37, 10), 'oro2', .5)

# ------------------------------------------------ la bobina de cobre
BO = (64, 155); caja(C, (58, 56, .5), (BO[0], BO[1], .25), 'ferrita', .2)
for i in range(13): aro(C, 7 + i * 1.5, .52, (BO[0], BO[1], .95), 'cobre' if i % 2 else 'cobre2', n=80, k=8)
cilindro(C, 5, 1.6, (BO[0], BO[1], .9), 'ci2', lados=48, b=.15); aro(C, 5.2, .16, (BO[0], BO[1], 1.75), 'neon3', n=64, k=6)

# ------------------------------------------------ el sensor de movimiento: peines que se cruzan
SE = (-34, 140); caja(C, (34, 37, .5), (SE[0], SE[1], .3), 'azul', .15)
taller.CORTE = .9
caja(C, (9, 31, 1.7), (SE[0], SE[1], 1.9), 'masa', .2)
taller.CORTE = 2.4
for i in range(4):
    for j in range(13): cilindro(C, .42, .06, (SE[0] - 3.1 + i * 2.07, SE[1] - 13.8 + j * 2.3, 2.76), 'hoyo', lados=24, b=0); aro(C, .47, .06, (SE[0] - 3.1 + i * 2.07, SE[1] - 13.8 + j * 2.3, 2.76), 'masa2', n=24, k=6)
for s in (-1, 1): cajita(C, (.14, 30, .05), (SE[0] + s * 4.2, SE[1], 2.77), 'corre2')
for i in range(8):
    y = SE[1] - 12.6 + i * 3.6
    for s in (-1, 1): caja(C, (7.4, 1.0, 1.5), (SE[0] + s * 7.6, y, 1.9), 'masa2', .12); caja(C, (8.4, 1.0, 1.5), (SE[0] + s * 11.6, y + 1.8, 1.75), 'fijo', .12); cajita(C, (7.8, .1, .05), (SE[0] + s * 11.6, y + 1.8, 2.52), 'corre')
for s in (-1, 1): caja(C, (2.4, 32, 2.0), (SE[0] + s * 15.2, SE[1], 1.5), 'fijo', .2); cajita(C, (.12, 31, .05), (SE[0] + s * 15.2, SE[1], 2.53), 'corre')
for s in (-1, 1):
    ps = [(SE[0] + (3.4 if k % 2 else -3.4), SE[1] + s * (15.7 + k * .32), 1.9) for k in range(6)]; tubo(C, ps, .13, 'masa', 6, 4)

# ------------------------------------------------ latas, conectores, tornillos y cables planos
for x, y, a, b, h in [(-66, 24, 9, 8, 5), (6, 58, 12, 7, 3), (-9, 57, 9, 8, 4), (50, 118, 15, 10, 4), (-28, 206, 18, 12, 5), (92, 130, 12, 16, 5), (4, 196, 13, 10, 4), (-8, 124, 14, 8, 4), (18, 134, 9, 9, 5)]:
    if not libre(x, y, a, b, .2): continue
    caja(C, (a, b, h), (x, y, h / 2 + .1), 'lata', .4, seg=3); caja(C, (a - 1.6, b - 1.6, .16), (x, y, h + .16), 'lata2', .08)
    for i in range(int(a / 2)):
        for j in range(int(b / 2)): cilindro(C, .28, .05, (x - a / 2 + 1.4 + i * 1.9, y - b / 2 + 1.4 + j * 1.9, h + .26), 'goma', lados=12, b=0)
def tornillo(x, y, r):
    torno(C, [(r, 0), (r, .5), (r * .86, .95), (r * .4, 1.1), (r * .4, .7), (0, .7)], (x, y, .1), 'acero', 48); aro(C, r * 1.25, .3, (x, y, .3), 'oro2', n=48, k=8)
    for a in (0, math.pi / 2): caja(C, (r * 1.24, r * .24, .5), (x, y, .98), 'goma', .02, (0, 0, a + .4))
for x, y, r in [(-10, 6, 2.2), (30, 38, 2.0), (-30, 116, 2.2), (30, 122, 2.2), (-52, 24, 2.4), (52, -4, 2.4), (72, 128, 2.0), (-14, 150, 2.2), (92, 74, 2.4)]:
    if libre(x, y, r * 3, r * 3, 0): tornillo(x, y, r)
for x, y, a, w, m, ro in [(-31, -4, 58, 5, 'flex', .1), (34, -6, 58, 6, 'flex2', -.12), (-52, 30, 58, 6, 'flex', .35), (56, 34, 58, 5, 'flex2', -.3)]:
    ps = [(x, y + 11, .6), (x, y + 7, .8), (x, y + 2.5, 3), (x + ro * 6, y + .3, 12), (x + ro * 14, y - 1.2, 26), (x + ro * 18, y + .4, 42), (x + ro * 18, y + 1, a)]
    barre(C, curva(ps, 40), [(-w / 2, 0), (-w / 2 + .1, .07), (w / 2 - .1, .07), (w / 2, 0)], m, (0, 1, .001)); q = curva([(p[0], p[1] - .1, p[2] + .06) for p in ps], 40)
    for k in (-.3, -.1, .1, .3): barre(C, q, [(k * w - .12, .05), (k * w + .12, .05)], 'corre3' if abs(k) < .2 else 'oro2', (0, 1, .001))

# ------------------------------------------------ piezas chiquitas: condensadores y resistencias
me = bpy.data.meshes.new('smd'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.07, segments=1, profile=.5, affect='EDGES'); bm.to_mesh(me); bm.free()
SM = {}
def smd(x, y, a, b, h, giro, m):
    c, s = math.cos(giro), math.sin(giro)
    SM.setdefault(m, []).append((x, y, h / 2 + .06, giro, (a * .62, b, h)))
    for k in (-1, 1): SM.setdefault('estano', []).append((x + k * a * .4 * c, y + k * a * .4 * s, h / 2 + .06, giro, (a * .24, b * 1.04, h * 1.04)))
n = 0
for _ in range(9000):
    x, y = R.uniform(-98, 98), R.uniform(-28, 296); cerca = 1 if abs(x) < 50 and y < 130 else .45
    if R.random() > cerca: continue
    k = R.choice([1, 1, 1, 1.4, 1.9, 2.6]); a, b, h = 1.5 * k, .85 * k, .8 * k; gi = R.choice([0, math.pi / 2])
    fila = R.choice([1, 1, 2, 3, 5]); dx, dy = (0, b * 1.55) if gi == 0 else (b * 1.55, 0)
    w, d = (a, b * 1.55 * fila) if gi == 0 else (b * 1.55 * fila, a)
    if not libre(x, y, w, d, .35): continue
    m = R.choice(['ceram', 'ceram', 'ceram2', 'ceram3', 'ferrita'])
    for i in range(fila): smd(x + dx * (i - (fila - 1) / 2), y + dy * (i - (fila - 1) / 2), a, b, h, gi, m); n += 1
for m, l in SM.items(): siembra(C, me, l, m)
print(n, 'piezas chiquitas', flush=True)
# chips bajitos
for i in range(240):
    a, b = R.uniform(4, 9), R.uniform(4, 9); x, y = R.uniform(-92, 92), R.uniform(-24, 290)
    if libre(x, y, a + 2.2, b + 2.2, .2): edificio(x, y, a, b, R.uniform(1.2, 5.5) if y < 130 else R.uniform(2, 13), False, 100 + i)

# ------------------------------------------------ pistas: las calles de la ciudad
LUCES = []
def ruta(x, y, d, tramos):
    ps = [(x, y)]; D = [(1, 0), (.7071, .7071), (0, 1), (-.7071, .7071), (-1, 0), (-.7071, -.7071), (0, -1), (.7071, -.7071)]
    for i in range(tramos):
        l = R.uniform(7, 26) if d % 2 == 0 else R.uniform(4, 12); x += D[d][0] * l; y += D[d][1] * l
        if not (-98 < x < 98 and -28 < y < 296): break
        ps.append((round(x, 2), round(y, 2))); d = (d + R.choice([-1, 1])) % 8
    return ps
def paralela(ps, k):
    q = []
    for i, p in enumerate(ps):
        a = ps[max(0, i - 1)]; b = ps[min(len(ps) - 1, i + 1)]
        u = Vector((p[0] - a[0], p[1] - a[1])) if i else Vector((b[0] - p[0], b[1] - p[1])); w = Vector((b[0] - p[0], b[1] - p[1])) if i < len(ps) - 1 else u
        u.normalize(); w.normalize(); n1, n2 = Vector((-u.y, u.x)), Vector((-w.y, w.x)); m = (n1 + n2); m = m / max(.3, m.length_squared) * 2 if m.length > .01 else n1
        q.append((p[0] + m.x * k, p[1] + m.y * k))
    return q
for i in range(96):
    x, y = R.uniform(-90, 90), R.uniform(-20, 280); ps = ruta(x, y, R.randrange(8), R.randint(3, 6))
    if len(ps) < 2: continue
    g = R.choice([1, 3, 4, 6]); viva = R.random() < .5; mv = R.choice(['corre', 'corre', 'corre2', 'corre3'])
    for k in range(g):
        q = paralela(ps, (k - (g - 1) / 2) * .95); v = viva and k == g // 2
        pista(C, q, .3 if v else .42, .1 if v else .06, mv if v else R.choice(['pista', 'pista', 'pista2', 'oro2']), .01)
        for e in (q[0], q[-1]): cilindro(C, .42, .09, (*e, .06), 'oro', lados=14, b=0)
        if v: LUCES.append({'c': mv, 'p': [[round(a, 2), round(b, 2)] for a, b in q]})
for x in (-15.6, 15.6): q = [(x, -26), (x, 13), (x * .84, 17)]; pista(C, q, .5, .14, 'corre' if x < 0 else 'corre2', .01); LUCES.append({'c': 'corre' if x < 0 else 'corre2', 'p': [list(p) for p in q]})
for x, m in ((-6, 'corre3'), (-3, 'corre'), (0, 'corre2'), (3, 'corre'), (6, 'corre3')): q = [(x, 43.6), (x, 69)]; pista(C, q, .4, .12, m, .01); LUCES.append({'c': m, 'p': [list(p) for p in q]})
cierra_lotes()

# ------------------------------------------------ la orilla de la pantalla, de donde se cuelga
ZB = 60.0
taller.CORTE = .12
caja(B, (9, .15, .115), (0, 0, ZB), 'aluminio', .035, seg=4)
taller.CORTE = .5
caja(B, (9, .5, 2.2), (0, .34, ZB + 1.13), 'ci2', .05, seg=3); caja(B, (9, .3, .05), (0, .2, ZB + .085), 'goma', .012)
cajita(B, (9, .02, .02), (0, .082, ZB + .15), 'neon')
for i in range(41):
    x = -4 + i * .2
    if abs(x) > .5: cilindro(B, .022, .03, (x, .08, ZB + .3), 'goma', (math.pi / 2, 0, 0), lados=12, b=.004)
taller.CORTE = 2.4

# ------------------------------------------------ la cámara: un tubo de aros con vidrio
LE = (300.0, 0.0, 0.0); gx = (math.pi / 2, 0, 0)
for i, (r, y) in enumerate([(3.0, 0), (2.75, 1.3), (2.6, 2.6), (2.75, 4.2), (3.0, 6.0), (3.3, 8.2), (3.6, 10.8), (3.9, 13.8)]):
    aro(L, r + .42, .42, (LE[0], LE[1] + y, 0), 'ci3' if i % 2 else 'ferrita', gx, 96, 16); aro(L, r + .06, .07, (LE[0], LE[1] + y, 0), ['neon4', 'neon', 'neon2', 'neon'][i % 4], gx, 96, 8)
    for k in range(24):
        a = 2 * math.pi * k / 24; q = r + .5; caja(L, (.16, 1.1, .3), (LE[0] + q * math.cos(a), LE[1] + y + .8, q * math.sin(a)), 'lata2' if k % 2 else 'ci2', .03, (0, -a, 0))
torno2 = [(3.75, 0), (3.75, 20)]
cilindro(L, 4.6, .3, (LE[0], LE[1] + 19, 0), 'ci3', gx, lados=64); aro(L, 3.5, .1, (LE[0], LE[1] + 18.6, 0), 'neon3', gx, 72, 8)
for n, c in (('pr', '#ff3b4a'), ('pv', '#3dff8e'), ('pa', '#3f8bff')): mat(n, c, brilla=1.1)
for i in range(18):
    for j in range(18):
        a, b = -3.06 + i * .36, -3.06 + j * .36
        if a * a + b * b < 10.4: cajita(L, (.3, .06, .3), (LE[0] + a, LE[1] + 18.8, b), ('pv' if (i + j) % 2 else 'pr' if i % 2 else 'pa'))

cierra_lotes()

# ------------------------------------------------ la antena, en la azotea del edificio más alto
AN3 = (-24.2, 28.0, 47.36); taller.CORTE = .5
caja(A, (2.0, 2.0, .3), (AN3[0], AN3[1], AN3[2] + .15), 'acero', .06, seg=3); caja(A, (1.3, 1.3, .25), (AN3[0], AN3[1], AN3[2] + .42), 'oro2', .05, seg=3)
torno(A, [(.3, .5), (.22, 1.0), (.13, 3.0), (.07, 6.4), (0, 6.5)], AN3, 'aluminio', 24)
for i, (z, r) in enumerate(((2.3, 1.15), (3.5, .85), (4.6, .58))):
    aro(A, r, .07, (AN3[0], AN3[1], AN3[2] + z), ['neon', 'neon2', 'neon3'][i], n=56, k=10); aro(A, r, .035, (AN3[0], AN3[1], AN3[2] + z + .13), 'acero', n=56, k=8); aro(A, r, .035, (AN3[0], AN3[1], AN3[2] + z - .13), 'acero', n=56, k=8)
    for k in range(3): a = 2 * math.pi * k / 3 + i; tubo(A, [(AN3[0], AN3[1], AN3[2] + z - .3), (AN3[0] + r * math.cos(a), AN3[1] + r * math.sin(a), AN3[2] + z)], .03, 'aluminio', 8, 4)
bola(A, .2, (AN3[0], AN3[1], AN3[2] + 6.6), 'rojo')
for k in range(4):
    a = math.pi / 4 + k * math.pi / 2; tubo(A, [(AN3[0] + 2.6 * math.cos(a), AN3[1] + 2.6 * math.sin(a), AN3[2]), (AN3[0], AN3[1], AN3[2] + 3.0)], .025, 'acero', 6, 6); cilindro(A, .12, .1, (AN3[0] + 2.6 * math.cos(a), AN3[1] + 2.6 * math.sin(a), AN3[2] + .05), 'oro2', lados=16, b=.01)
# caseta y aires de la azotea, para que no se vea pelona
caja(A, (2.6, 1.8, 1.5), (-18.4, 29.0, 48.11), 'ci2', .08, seg=3); caja(A, (1.2, .06, .8), (-18.4, 28.08, 48.1), 'v1', .02); cilindro(A, .5, .5, (-18.9, 29.0, 49.0), 'lata', lados=32, b=.05); cilindro(A, .5, .5, (-17.8, 29.0, 49.0), 'lata', lados=32, b=.05)
caja(A, (13, .24, .5), (-22, 30.9, 47.6), 'ci3', .04); caja(A, (.24, 12, .5), (-28.4, 25, 47.6), 'ci3', .04); caja(A, (.24, 12, .5), (-15.6, 25, 47.6), 'ci3', .04)
taller.CORTE = 2.4

# ------------------------------------------------ luces
luz('AREA', (-21.5, 22.0, 53), (-22.5, 27, 48), 420, '#cfe0ff', 3, 3); luz('AREA', (-27, 24, 50), (-23, 28, 49), 160, '#ff3da8', 1.4, 1.4); luz('AREA', (-17, 24, 50), (-23, 28, 49), 160, '#28c8ff', 1.4, 1.4)
ambiente('#3a3aa0', .10)
luz('AREA', (0, 95, 66), (0, 95, 0), 15000, '#8fa0ff', 150, 210)
luz('SPOT', (0, 24, 34), (S[0], S[1], 1.5), 26000, '#ffd6a0', 1.2, cono=52, orilla=.6)
luz('SPOT', (-6, 70, 42), (0, 92, 4), 30000, '#c08bff', 1.5, cono=70, orilla=.7)
luz('SPOT', (62, 66, 34), (50, 60, 2), 36000, '#ffe0a8', 1.5, cono=88, orilla=.7)
for x, y, z, w in ((24, 103, 21, 1500), (36, 100, 18, 1700), (43, 90, 16, 1700), (41, 78, 13, 1500), (36, 67, 11, 1400), (42, 56, 9, 1200), (58, 51, 11, 1800)): luz('AREA', (x, y, z), (x, y, 0), w, '#ffd9a0', 4, 4)
luz('SPOT', (-34, 124, 30), (-34, 140, 1), 24000, '#ffb0e8', 1.5, cono=80, orilla=.7)
luz('SPOT', (66, 132, 34), (BO[0], BO[1], 1), 20000, '#ffc890', 1.5, cono=80, orilla=.7)
for x, y, z, p, c in [(-12, -4, 9, 2600, '#28c8ff'), (12, -2, 9, 2600, '#ff3da8'), (-31, 26, 10, 3400, '#8a5bff'), (32, 14, 10, 3400, '#28c8ff'), (-28, 60, 8, 3000, '#ff3da8'), (30, 34, 8, 2600, '#ffb02e'), (-50, 50, 9, 4200, '#4dff9a'), (-50, 80, 9, 3200, '#4dff9a'), (28, 128, 8, 3000, '#28c8ff'), (-12, 142, 9, 3000, '#8a5bff'), (62, 80, 9, 3400, '#ff3da8'), (0, 200, 14, 6000, '#28c8ff'), (-50, 226, 14, 6000, '#ff3da8'), (70, 226, 14, 6000, '#8a5bff'), (90, 60, 9, 3000, '#28c8ff')]:
    luz('AREA', (x, y, z), (x, y, 0), p, c, 5, 5)
luz('AREA', (0, -2.2, ZB + 1.6), (0, 0, ZB), 26, '#cfe0ff', 3, 1.2); luz('AREA', (-3.4, -1, ZB - 1.2), (0, 0, ZB), 34, '#ff3da8', 1, 1); luz('AREA', (3.4, -1, ZB - 1.2), (0, 0, ZB), 34, '#28c8ff', 1, 1)
luz('AREA', (LE[0], -7, 1.0), (LE[0], 6, 0), 1400, '#cfe0ff', 4, 4); luz('AREA', (LE[0] - 2, 9, 1.5), (LE[0], 0, -1), 500, '#ff6fc1', 1.5, 1.5); luz('AREA', (LE[0] + 2, 12, -1.5), (LE[0], 2, 1), 500, '#54d2ff', 1.5, 1.5)

P = suelo('piso', -100, 100, -30, 300, 0, 'pista')
print('armado en %.0f s' % (time.time() - T0), flush=True)
objs = junta()
import numpy as np
datos = {'tope': TOPE, 'grupos': {}, 'pistas': LUCES, 'bocina': {'c': [S[0], S[1]], 'r': RB, 'z': 1.7}, 'chip': {'c': CH, 'z': ZC}, 'resbala': [[round(v, 3) for v in p] for p in RUTA], 'pines': PINES, 'sensor': SE, 'borde': ZB, 'lente': LE,
         'edificios': ALTOS, 'antena': AN3}
for g in (C, B, L, A):
    if SOLO and g not in SOLO: continue
    luz_en_puntas(objs[g], MUESTRAS)
    datos['grupos'][g] = guarda(objs[g], os.path.join(OUT, g), TOPE)
if SOLO:
    # el resto se queda como estaba: solo se cambia lo que se rehizo
    v = json.load(open(os.path.join(OUT, 'mundo.json'))); v['grupos'].update(datos['grupos']); v['antena'] = AN3; json.dump(v, open(os.path.join(OUT, 'mundo.json'), 'w')); print('listo en %.0f s' % (time.time() - T0)); sys.exit()
AN, AL = PISO_PX, int(PISO_PX * 330 / 200)
piso = luz_en_foto(objs['piso'], AN, AL, max(8, MUESTRAS // 2))
import cv2
piso = cv2.GaussianBlur(piso.astype(np.float32), (0, 0), 1.1)
datos['piso'] = {'x': [-100, 100], 'y': [-30, 300], 'z': 0, 'ancho': AN, 'alto': AL}
np.concatenate([np.round(255 * np.sqrt(np.clip(piso / TOPE, 0, 1))), np.full((AL, AN, 1), 255)], 2).astype(np.uint8).tofile(os.path.join(OUT, 'piso.luz'))
json.dump(datos, open(os.path.join(OUT, 'mundo.json'), 'w'))
print('listo en %.0f s' % (time.time() - T0), sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB; piso media %.3f p99 %.2f' % (piso.mean(), np.percentile(piso, 99)))
