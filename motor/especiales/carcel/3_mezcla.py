"""Mezcla de «Memo, parte 2» (la cárcel): voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/carcel/: las voces voz_*.wav (1_voz.py), musica.wav (2_musica.py) y sfx/*.wav.
Los efectos no están en el repositorio porque son de la biblioteca de vidIQ: se buscan gratis con sus números (sonidos.txt).
Los que no estén en la carpeta de la cárcel se toman de las del banco y del coco.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import json, os, re, subprocess
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.abspath(os.path.join(AQUI, '../../public/reel/carcel'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs')], capture_output=True, text=True, check=True).stdout)
T = json.load(open(os.path.join(BASE, 'tiempos.json')))
PIES, PUNTOS = E['pisadas'], E['puntos']
SR = 48000
DUR = T['duracion']
N = int(round(DUR * SR))
azar = np.random.default_rng(21)
tt = np.arange(N) / SR


# ---------------------------------------------------------------- herramientas
def cargar(ruta, canales=1, filtro=None):
	cmd = ['ffmpeg', '-v', 'error', '-i', ruta] + (['-af', filtro] if filtro else []) + ['-f', 'f32le', '-ac', str(canales), '-ar', str(SR), '-']
	a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
	return a.reshape(-1, canales) if canales > 1 else a


def filtrar(x, filtro):
	p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', filtro, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
		input=np.ascontiguousarray(x, np.float32).tobytes(), capture_output=True, check=True)
	y = np.frombuffer(p.stdout, np.float32).copy()
	return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]


def suavizar(x, k):
	x = np.asarray(x, np.float64)
	c = np.concatenate([[0.0], np.cumsum(x)])
	a = np.arange(len(x)) - k // 2
	b = a + k
	return (c[np.clip(b, 0, len(x))] - c[np.clip(a, 0, len(x))]) / k


guardados = {}


def sonido(nombre):
	if nombre not in guardados:
		ruta = next(p for p in (os.path.join(BASE, d, 'sfx', nombre + '.wav') for d in ('.', '../banco', '../coco')) if os.path.exists(p))
		a = cargar(ruta)
		guardados[nombre] = a / (np.abs(a).max() + 1e-9) * 0.89
	return guardados[nombre]


def ritmo(a, r):
	"""r > 1: más rápido y más agudo; también acepta una curva [desde, hasta]"""
	if np.ndim(r) == 0:
		if abs(r - 1) < 1e-3:
			return a
		return np.interp(np.arange(int(len(a) / r)) * r, np.arange(len(a)), a).astype(np.float32)
	m = int(len(a) / np.mean(r))
	x = np.cumsum(np.linspace(r[0], r[1], m))
	return np.interp(x[x < len(a)], np.arange(len(a)), a).astype(np.float32)


def bordes(a, entra=0.004, sale=0.03):
	a = np.array(a, np.float32)
	i, o = min(len(a), int(entra * SR)), min(len(a), int(sale * SR))
	if i:
		a[:i] *= np.linspace(0, 1, i)
	if o:
		a[-o:] *= np.linspace(1, 0, o)
	return a


EFECTOS, GOLPES, AMBIENTE = (np.zeros((N, 2), np.float32) for _ in range(3))


def poner(t, a, db, lado=0.0, pista=None):
	"""suma un sonido en el segundo t; lo que se pasa del final sigue en el principio (el video es un círculo)"""
	pista = EFECTOS if pista is None else pista
	i = int(round(t * SR)) % N
	lado = np.interp(np.linspace(0, 1, len(a)), np.linspace(0, 1, np.size(lado)), np.atleast_1d(lado))
	g = 10 ** (db / 20) * 1.414
	x = np.stack([a * np.cos((lado + 1) * np.pi / 4), a * np.sin((lado + 1) * np.pi / 4)], 1) * g
	m = min(len(x), N - i)
	pista[i:i + m] += x[:m]
	if len(x) > m:
		pista[:min(N, len(x) - m)] += x[m:m + N]


def ef(t, nombre, db, de=0.0, a=None, r=1.0, lado=0.0, entra=0.004, sale=0.04, pista=None, filtro=None):
	x = sonido(nombre)
	x = bordes(ritmo(x[int(de * SR):(int(a * SR) if a else len(x))], r), entra, sale)
	poner(t, filtrar(x, filtro) if filtro else x, db, lado, pista)


def seguido(nombre, dur, semilla=0, de=0.1, a=None, cruce=0.3):
	"""alarga un ambiente uniendo pedazos con fundido"""
	x = sonido(nombre)[int(de * SR):(int(a * SR) if a else None)]
	r = np.random.default_rng(semilla)
	n, c = int(dur * SR), int(cruce * SR)
	y = np.zeros(n + len(x), np.float32)
	i = 0
	while i < n:
		p = x[r.integers(0, max(1, len(x) // 3)):].copy()
		p[:c] *= np.sin(np.linspace(0, np.pi / 2, c))
		p[-c:] *= np.cos(np.linspace(0, np.pi / 2, c))
		y[i:i + len(p)] += p
		i += len(p) - c
	return y[:n]


def nivel(tramos, suave=0.12):
	"""volumen en dB por puntos [(segundo, dB), …]"""
	db = np.interp(tt, [p[0] for p in tramos], [p[1] for p in tramos])
	return suavizar(np.where(db < -89, 0, 10 ** (db / 20)), int(suave * SR)).astype(np.float32)


def ambiente(x, tramos, semilla=0, filtro=None, desfase=0.031):
	if isinstance(x, str):
		x = seguido(x, DUR, semilla)
	if filtro:
		x = filtrar(x, filtro)
	x = x * nivel(tramos, 0.04)
	AMBIENTE[:, 0] += x
	AMBIENTE[:, 1] += np.roll(x, int(desfase * SR))


# ---------------------------------------------------------------- sonidos hechos aquí
def pop(f0=320, f1=950, d=0.085, aire=0.25):
	"""burbuja que se destapa"""
	u = np.arange(int(d * SR)) / SR
	f = f0 * (f1 / f0) ** np.clip(u / (d * 0.55), 0, 1)
	y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / (d * 0.30)) * np.minimum(1, u / 0.002)
	return bordes((y + aire * azar.standard_normal(len(u)) * np.exp(-u / 0.004)).astype(np.float32) * 0.8, 0, 0.012)


def tic(f=1500, d=0.03):
	u = np.arange(int(d * SR)) / SR
	return bordes(((np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.76 * u)) * np.exp(-u / 0.006)).astype(np.float32) * 0.6, 0.0005, 0.006)


def pit(f=2300, d=0.055, f2=None):
	"""pitidito electrónico"""
	u = np.arange(int(d * SR)) / SR
	y = np.sin(2 * np.pi * f * u) + 0.22 * np.sin(2 * np.pi * 3 * f * u) + (0 if f2 is None else np.sin(2 * np.pi * f2 * u))
	return bordes((y / np.abs(y).max() * 0.8).astype(np.float32), 0.003, 0.012)


def pasos(lista, nombre, golpes, db, r=1.0, lados=(0, 0), largo=0.17, sube=0.0):
	"""cada pisada usa un golpe distinto del sonido, justo cuando el pie toca el piso"""
	for i, t in enumerate(lista):
		g = golpes[i % len(golpes)]
		k = i / max(1, len(lista) - 1)
		ef(t - 0.012, nombre, db + sube * k, g - 0.012, g + largo, r=r * azar.uniform(0.95, 1.06), lado=lados[0] + (lados[1] - lados[0]) * k, entra=0.002, sale=0.06)


PASOS_PISO = (0.32, 0.57, 0.82, 1.08, 1.33)

# ---------------------------------------------------------------- sonidos de la cárcel
HONKS = ((0.115, 0.43), (0.71, 1.03), (2.10, 2.42), (3.145, 3.47), (3.695, 3.98))
_h = iter(range(10 ** 6))


def honk(t, db, r=1.0, lado=0.0, pista=None, filtro=None, cual=None):
	"""graznido: cada vez sale uno distinto"""
	a, b = HONKS[(next(_h) if cual is None else cual) % 5]
	ef(t, 'ganso2', db, a, b, r=r * azar.uniform(0.98, 1.02), lado=lado, entra=0.003, sale=0.06, pista=pista, filtro=filtro)


def aletea(t, d, db, lado=0.0, por_seg=11):
	"""alas que se abren y se cierran"""
	x = sonido('alas')
	i = int(azar.uniform(1.2, 6.5) * SR)
	u = np.arange(int(d * SR)) / SR
	g = 0.25 + 0.75 * np.clip(np.sin(2 * np.pi * por_seg * u), 0, 1) ** 0.7
	poner(t, bordes(x[i:i + len(u)] * g, 0.01, 0.06), db, lado)


def tum(f=1.0, suave=False):
	"""latido que también se oye en la bocina del celular"""
	u = np.arange(int(0.2 * SR)) / SR
	fr = (92 + 120 * np.exp(-u / 0.022)) * f
	y = np.tanh(2.6 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-u / 0.055))
	y = bordes((y * 0.8).astype(np.float32), 0.002, 0.03)
	return filtrar(y, 'lowpass=f=420') if suave else y


def castanetea(d, por_seg=15):
	"""dientes que tiemblan de frío"""
	y = np.zeros(int((d + 0.05) * SR), np.float32)
	for i in range(int(d * por_seg)):
		x = tic((1900, 2350)[i % 2] * azar.uniform(0.96, 1.05), 0.022) * azar.uniform(0.6, 1)
		k = int((i / por_seg + azar.uniform(-0.006, 0.006) + 0.01) * SR)
		y[k:k + len(x)] += x[:len(y) - k]
	return y


def patito(d=0.16, f=880):
	"""patito de hule que alguien aprieta"""
	u = np.arange(int(d * SR)) / SR
	fr = f * (1 + 0.42 * np.sin(np.pi * u / d) + 0.02 * np.sin(2 * np.pi * 38 * u))
	p = 2 * np.pi * np.cumsum(fr) / SR
	y = np.sin(p) + 0.55 * np.sin(2 * p) + 0.3 * np.sin(3 * p) + 0.12 * azar.standard_normal(len(u))
	return bordes((np.tanh(y) * np.sin(np.pi * u / d) ** 0.4 * 0.7).astype(np.float32), 0.004, 0.02)


def foca(d=0.17, f=300):
	"""¡arf! de foca"""
	u = np.arange(int(d * SR)) / SR
	k = u / d
	fr = f * (1.12 - 0.25 * k) * (1 + 0.035 * np.sin(2 * np.pi * 47 * u))
	x = 2 * ((np.cumsum(fr) / SR) % 1) - 1 + 0.35 * azar.standard_normal(len(u))
	y = filtrar(x.astype(np.float32), 'highpass=f=220,equalizer=f=720:t=q:w=1.4:g=13,equalizer=f=1500:t=q:w=1.6:g=8,lowpass=f=3600')
	return bordes((y / np.abs(y).max() * np.sin(np.pi * np.clip(k, 0, 1)) ** 0.5 * 0.85).astype(np.float32), 0.008, 0.04)


def alarma(d, db_f=(620, 830), por_seg=2.4):
	"""sirenita de caricatura, lejos"""
	u = np.arange(int(d * SR)) / SR
	fr = db_f[0] + (db_f[1] - db_f[0]) * (0.5 - 0.5 * np.cos(2 * np.pi * por_seg * u))
	p = 2 * np.pi * np.cumsum(fr) / SR
	y = np.sin(p) + 0.3 * np.sin(3 * p)
	return bordes((y / 1.3 * 0.7).astype(np.float32), 0.03, 0.25)


def rechina(d=0.32, f0=190, f1=330):
	"""cama vieja que rechina"""
	u = np.arange(int(d * SR)) / SR
	fr = f0 + (f1 - f0) * (u / d) ** 0.7
	p = np.cumsum(fr) / SR
	y = (np.sin(2 * np.pi * p * 4) + 0.6 * np.sin(2 * np.pi * p * 7.1)) * (0.25 + 0.75 * (np.sin(2 * np.pi * p * 0.5) > 0.2))
	y = filtrar((y + 0.15 * azar.standard_normal(len(u))).astype(np.float32), 'highpass=f=500,lowpass=f=4200')
	return bordes((y / np.abs(y).max() * np.sin(np.pi * u / d) ** 0.5 * 0.8).astype(np.float32), 0.02, 0.05)


# ---------------------------------------------------------------- ambientes
FIN = DUR
C2, C3, C4, C5, C6, C7, C8, C9 = (E[f'c{i}'] for i in range(2, 10))
C6B = E['c6b']


def entre(t0, t1, db, sube=0.08):
	return [(0, -99)] * (t0 > 0) + [(max(0, t0 - 0.02), -99 if t0 > 0 else db), (t0 + sube, db), (t1 - 0.03, db), (t1 + 0.03, -99), (FIN + 1, -99)]


ambiente('grillos', entre(0, C2, -33), 7)
ambiente('noche', entre(0, C2, -34), 6, 'highpass=f=700,lowpass=f=9000')
ambiente('banco', entre(C2, C3, -31), 3)
ambiente('calle', entre(C3, C4, -29), 5)
ambiente('aves', entre(C4, C5, -29), 8)
ambiente('olas_suaves', [(0, -99), (C5 - 0.02, -99), (C5 + 0.05, -23), (E['oficial'], -24), (E['nadie'], -30), (C6 - 0.02, -30), (C6 + 0.05, -26), (C7 - 0.03, -27), (C7 + 0.03, -99), (FIN + 1, -99)], 9)
ambiente('aves', entre(C7, C9, -32), 11)
ambiente('grillos', entre(C9, FIN - 0.3, -28), 12)
ambiente('noche', entre(C9, FIN - 0.3, -32), 13, 'highpass=f=700,lowpass=f=9000')

# ---------------------------------------------------------------- 1 · gancho
ef(0.0, 'soga', -13, 0.02, 0.44, r=[1.35, 1.0], sale=0.1)  # se desliza por la bufanda
ef(0.0, 'silbido_baja', -17, 0.2, 0.62, sale=0.12)
ef(0.42, 'resorte_c', -17, r=1.3)
t = E['luz']  # ¡clac! lo alumbran y graznan los cuatro
ef(t - 0.012, 'enciende', -5, pista=GOLPES)
ef(t - 0.006, 'golpe_bajo', -5, r=1.15, pista=GOLPES)
ef(t, 'titulo_metal', -17, r=0.9)
for d, r, l, db in ((-0.01, 1.22, 0.55, -7), (0.02, 1.3, -0.6, -12), (0.04, 1.45, -0.15, -14), (0.66, 1.12, -0.5, -24)):
	honk(t + d, db, r, l)
aletea(t + 0.02, 0.3, -21, 0.3)
poner(t + 0.1, alarma(1.3), -30, [-0.3, 0.3])
ef(E['oiga'] - 0.13, 'ventana', -17, 0.905, 1.3, r=1.5)  # se asoma don Chucho
poner(E['oiga'] - 0.1, pop(300, 900, 0.09), -14, 0.1)
for i, t in enumerate(E['yoyo']):  # jala la bufanda y Memo sube y baja como yoyo
	db = (-18, -15, -20, -21, -20)[i]
	ef(t - 0.01, 'jalon', db, 0.4, 0.62, r=1.7)
	ef(t + 0.0, 'resorte_c', db - 3, r=1.18 + 0.05 * i)
	ef(t + 0.42, 'silbido_baja', db - 5, 0.24, 0.6, r=1.35)
ef(E['hoy'] - 0.24, 'aire', -17, r=0.9, lado=[0.8, 0.3])  # entra Goyo
pasos((E['hoy'] - 0.16, E['hoy'] + 0.06), 'pasto1', (0.09, 0.71), -15, lados=(0.4, 0.2))
t = E['imposible']
ef(t - 0.004, 'sello', -6, 0, 0.5, pista=GOLPES)
ef(t - 0.004, 'golpe_bajo', -8, pista=GOLPES)
ef(E['mira'] + 0.06, 'whoosh_mid', -13, 0.3, 1.2, r=1.7, lado=[0.5, -0.5])

# ---------------------------------------------------------------- 2 · el muñeco
ef(E['muneco'] - 0.08, 'aparece', -12, lado=-0.4)
ef(E['muneco'] + 0.02, 'polvo_magico', -19, r=1.1, lado=-0.3)
ef(E['muneco'] - 0.1, 'latigo2', -18, r=1.2)
pasos(PIES['huyeCelda'], 'corre_piso', PASOS_PISO, -12, lados=(0.2, -0.7))
ef(E['uno'] - 0.52, 'cerradura', -10, lado=0.6)
ef(E['uno'] - 0.5, 'golpes_reja', -12, 0, 0.24, r=1.2, lado=0.6)
ef(E['uno'] - 0.48, 'crujido_puerta', -14, 0.27, 0.66, r=1.5, lado=0.6)
TACON = (0.0, 0.602, 1.204, 1.806, 2.408)
pasos(PIES['rejas'], 'tacones2', TACON, -11, r=1.05, lados=(0.7, 0.1), largo=0.1)
ef(E['uno'] - 0.34, 'llaves', -18, 0.0, 0.6, lado=0.5)
ef(E['dos'] + 0.04, 'llaves', -18, 0.3, 0.75, lado=0.3)
for k in ('uno', 'dos'):
	poner(E[k] + 0.04, tic(1500, 0.04), -11, 0.2)
ef(E['cabeza'], 'silbido_baja', -14, 0.26, 0.6, r=1.35, lado=-0.3)  # se cae la cabeza de almohada
ef(E['cabeza'] + 0.27, 'nube', -9, r=0.9, lado=-0.2)
ef(E['cabeza'] + 0.27, 'golpe_seco', -17, r=0.8, lado=-0.2)
ef(E['agarra'] - 0.02, 'tela2', -13)
ef(E['agarra'] + 0.06, 'asombro2', -17, r=1.05)
ef(E['almohada'] + 0.3, 'tela', -21, 0.0, 0.5, r=1.2)
for i in range(4):
	ef(E['tarde'] + 0.02 + 0.25 * i, 'reloj', -15, (0, 1.0)[i % 2], (0.12, 1.12)[i % 2], lado=0.3)
t, paso_ = E['todos'], 0.13
while t < E['dia'] + 0.05:  # el reloj da la vuelta entera: un día en dos segundos
	poner(t, tic(azar.choice((2100, 2500)), 0.02), -22, 0.4)
	t += paso_
	paso_ = max(0.055, paso_ * 0.965)
for i, t in enumerate(E['cuenta']):  # sale otra directora con su número
	l = (0.6, -0.7, 0.0, -0.3, 0.5)[i]
	poner(t - 0.05, pop(300 * 1.12 ** i, 900 * 1.12 ** i, 0.1), -9, l)
	ef(t - 0.03, 'campanita', -15, 0, 0.4, r=1.0594 ** (2 * i), lado=l)
	ef(t - 0.06, 'resorte_t', -20, r=1.25 + 0.06 * i, lado=l)
ef(E['minimo'] - 0.1, 'apaga', -22, 0.1, 0.6, r=1.6)

# ---------------------------------------------------------------- 3 · la ropa sucia
ef(C3 - 0.1, 'whoosh_low', -14, 0.1, 0.9, r=1.6)
m = seguido('motor', E['para'] - C3 + 0.25, 4, 0.05, 3.9)  # el camión va, frena y se apaga
u = np.arange(len(m)) / SR
k = np.clip((u - (E['frena'] - C3)) / 0.5, 0, 1)
x = np.cumsum(1.05 - 0.55 * k)
m = np.interp(np.minimum(x, len(m) - 1), np.arange(len(m)), m) * np.minimum(1, u / 0.06) * (1 - 0.75 * k) * (0.85 + 0.15 * np.sin(2 * np.pi * 9 * u))
poner(C3, bordes(filtrar(m.astype(np.float32), 'lowpass=f=2600'), 0.02, 0.2), -21)
ef(E['paso2'] - 0.12, 'tela', -11, 0.0, 0.55, r=1.1)  # vuela la ropa
ef(E['paso2'] + 0.12, 'nube', -13, r=1.1)
poner(E['paso2'] - 0.05, pop(280, 800, 0.11), -12)
for t in (E['paso2'] + 0.62, E['voy'] + 0.3, E['voy'] + 0.86):  # baches
	ef(t, 'casillero', -22, 0.12, 0.34, r=1.3)
ef(E['sucia'] - 0.16, 'mosca', -17, 1.2, 1.95, r=[1.0, 1.15], lado=[-0.5, 0.5], entra=0.08, sale=0.15)
ef(E['frena'], 'frenos2', -14, 0.2, 0.66, r=[1.25, 0.95], sale=0.1)
ef(E['para'] - 0.02, 'golpe_bajo', -9, r=1.1, pista=GOLPES)
ef(E['para'] + 0.0, 'casillero', -15, 0.12, 0.6, r=1.1)
ef(E['para'] + 0.05, 'frenos_aire', -19, 0.55, 1.05, r=1.3, sale=0.25)
pasos(PIES['latido'], 'corre_calle', (0.32, 0.57, 0.82, 1.08), -14, lados=(0.9, 0.4))
ef(E['pega'] - 0.02, 'ventosa', -6, 0.05, 0.27, lado=0.2)  # ¡chup! la ventosa
poner(E['pega'], pop(520, 190, 0.08, 0.4), -8, 0.2)
for i, t in enumerate(E['late']):
	db = -9 if t < E['salta'] else -7 if t < E['atrapa'] - 0.05 else -13
	callado = t > E['atrapa'] - 0.05
	poner(t, tum(1.0, callado), db, 0, GOLPES)
	poner(t + 0.156, tum(1.22, callado), db - 2.5, 0, GOLPES)
	if t > E['aparato'] + 0.1:
		poner(t + 0.02, pit(1180, 0.075), -19, 0.1)
ef(E['salta'] - 0.02, 'resorte', -13, r=1.15, lado=0.2)  # se le sale el corazón
ef(E['salta'] + 0.0, 'silbo_sube', -17, 0.27, 0.56, r=1.2, lado=0.2)
ef(E['atrapa'] - 0.06, 'latigo2', -15, r=1.1)
ef(E['atrapa'] + 0.02, 'tela2', -11)
ef(E['aparato'] + 0.1, 'enciende', -16)
ef(E['aparato'] + 0.12, 'pin', -15)
t = E['camion']
ef(t - 0.01, 'golpe_bajo', -7, pista=GOLPES)
for i in range(4):
	poner(t + 0.02 + 0.13 * i, pit((1560, 1180)[i % 2], 0.1), -19, 0.1)

# ---------------------------------------------------------------- 4 · los gansos
ef(C4 - 0.05, 'hojas', -15, 0.1, 0.9, sale=0.25, lado=[-0.7, -0.2])
pasos(PIES['puntas'], 'puntillas', (0.055, 0.705), -12, lados=(-0.7, 0), largo=0.11)
ef(E['perros'] - 0.1, 'latigo2', -18, r=1.3)
poner(E['perros'] - 0.06, pop(420, 1100, 0.08), -15)
ef(E['lanza'] - 0.03, 'aire', -11, r=1.15)
for i in range(4):  # el hueso va dando vueltas
	ef(E['lanza'] + 0.06 + 0.085 * i, 'aire', -19 - i, 0.05, 0.16, r=1.9 - 0.1 * i, lado=0.3)
t = E['honk']
ef(t - 0.01, 'golpe_seco', -13, r=1.35, lado=0.2)
honk(t, -2, 0.93, 0.1, GOLPES, cual=2)
honk(t + 0.004, -9, 0.7, 0.1, GOLPES, cual=3)
ef(t + 0.08, 'resorte2', -16, r=1.1, lado=-0.4)  # se quita la rama y se lee la palabra
ef(t + 0.1, 'hojas', -18, 0.2, 0.7, lado=-0.4)
ef(t + 0.05, 'asombro2', -16)
for i, t in enumerate(E['saltos']):  # brincan el arbusto
	l = (0.4, -0.5, 0.8, -0.8, 0.25, -0.3)[i]
	aletea(t - 0.02, 0.4, -15 if i == 0 else -19, l, 12)
	if i in (0, 3):
		honk(t - 0.06, -17, (1.0, 1.1, 1.2, 1.25, 1.26, 1.15)[i], l)
	ef(t + 0.35, 'golpe_seco', -21, r=1.3 + 0.08 * i, lado=l)
for d, r, l, db in ((0.24, 1.3, 0.7, -23), (0.42, 1.2, 0.0, -21), (0.6, 0.98, 0.4, -9), (0.65, 1.16, -0.6, -11), (0.7, 1.26, 0.1, -12)):
	honk(E['gansos'] + d, db, r, l)
for i, t in enumerate(PIES['gansos']):  # marchan parejito
	ef(t - 0.01, 'pasto1', -12, (0.085, 0.705, 1.315, 1.925)[i % 4], (0.085, 0.705, 1.315, 1.925)[i % 4] + 0.17)
	ef(t - 0.005, 'pasto1', -17, 0.7, 0.86, r=1.3, lado=0.5)
	if i in (0, 2, 4):
		honk(t, -21, 1.25, 0.6)
poner(E['brasil'] - 0.04, pop(300, 950, 0.1), -12)
ef(E['brasil'], 'tela', -19, 0.0, 0.5, r=1.3)
t = E['alto']
ef(t - 0.01, 'pasto1', -9, 2.5, 2.7, r=0.85)
ef(t + 0.02, 'latigo2', -16)
honk(E['verdad'] + 0.3, -8, 0.95, 0.5)
ef(E['huye'] - 0.02, 'whoosh_high', -13, 0.1, 0.7, r=1.6, lado=[0.4, -0.5])
pasos(PIES['corre'], 'pasto1', (0.09, 0.71, 1.32, 1.93, 2.51), -11, r=1.15, lados=(-0.2, -0.4), largo=0.14)
pasos([x + 0.1 for x in PIES['corre'][:-1]], 'pasto2', (0.29, 0.87, 1.37, 1.93), -17, r=1.3, lados=(0.3, 0.1), largo=0.1)
for i, d in enumerate((0.16, 0.4, 0.62, 0.86, 1.06)):
	honk(E['huye'] + d, (-13, -17, -16, -17, -22)[i], (1.0, 1.18, 1.05, 1.24, 1.0)[i], (0.2, 0.7, 0.3, 0.8, 0.2)[i])
aletea(E['huye'] + 0.05, E['tira'] - E['huye'] - 0.1, -19, 0.4, 9)
t = E['tira']
ef(t - 0.01, 'nac2', -8, 0, 0.3, pista=GOLPES)
ef(t - 0.01, 'nac1', -13, r=0.9, pista=GOLPES)
poner(t + 0.05, pop(260, 900, 0.12), -9, 0.1)  # ¡plop! el zapato
ef(t + 0.04, 'tela2', -14, r=1.3)
ef(t + 0.1, 'resorte_t', -17, r=1.1)

# ---------------------------------------------------------------- 5 · el mar
ef(C5 - 0.12, 'whoosh_mid', -15, 0.2, 1.0, r=1.7)
ef(C5 + 0.1, 'gaviota', -21, 0.0, 0.8, lado=0.6)
ef(E['alcatraz'] + 0.9, 'gaviota', -26, 0.84, 1.6, r=1.1, lado=-0.6)
poner(E['paso4'] - 0.02, patito(0.14, 820), -13, -0.2)
t = E['brinca']
ef(t - 0.02, 'resorte', -9, r=0.95, lado=-0.4)
ef(t - 0.02, 'golpe_seco', -15, r=1.2, lado=-0.5)
ef(t + 0.12, 'silbido_baja', -13, 0.18, 0.62, r=1.25, lado=[-0.3, 0.2])
t = E['splash']
ef(t - 0.012, 'zambullida', -3, 0, 0.75, sale=0.5, pista=GOLPES)
ef(t, 'chapuzon', -9, 0, 0.45, sale=0.3, pista=GOLPES)
ef(t + 0.3, 'gotas', -18)
poner(t + 0.14, patito(0.15, 980), -11, 0.1)
poner(E['frio'] + 0.02, castanetea(E['alcatraz'] - E['frio'] + 0.05), -13)
t = E['alcatraz'] + 0.42  # sale la foca
ef(t - 0.04, 'burbujas', -12, 0.1, 0.55, lado=0.5)
for d, f in ((0.12, 300), (0.36, 330)):
	poner(t + d, foca(0.16, f), -18, 0.5)
n, t0, t1 = 36, E['intentaron'] + 0.1, E['seis'] + 0.2
for i in range(n):  # salen los treinta y seis
	k = i / (n - 1)
	poner(t0 + (t1 - t0) * k ** 0.85, pop(240 + 260 * k + azar.uniform(-20, 20), 700 + 700 * k, 0.075), -18 + 2 * k, azar.uniform(-0.8, 0.8))
ef(t0, 'burbujas', -20, 0.5, 1.5, sale=0.3)
ef(E['seis'] + 0.3, 'campanita', -15)
ef(E['seis'] + 0.29, 'golpe_seco', -17)
ambiente('olas_fuerte', [(0, -99), (E['oficial'] - 0.05, -99), (E['oficial'] + 0.1, -34), (E['nadie'] - 0.1, -17), (E['nadie'] + 0.15, -12), (E['logro'] - 0.1, -20), (C6 - 0.02, -24), (C6 + 0.05, -99), (FIN + 1, -99)], 21)
ef(E['nadie'] - 0.3, 'whoosh_low', -10, 0.1, 1.3, r=1.4, lado=[0.8, -0.8])
ef(E['nadie'] + 0.1, 'piscina', -8, 0, 1.0, sale=0.5, lado=[0.3, -0.6])
ef(E['nadie'] - 0.01, 'golpe_bajo', -8, r=0.95, pista=GOLPES)
poner(E['logro'] + 0.24, foca(0.12, 330), -17, 0.5)

# ---------------------------------------------------------------- 6 · la playa
t = E['aterriza']
ef(t - 0.02, 'arena', -7, 0, 0.3)
ef(t - 0.01, 'golpe_seco', -13, r=0.85)
poner(t + 0.02, patito(0.13, 900), -13)
ef(E['ahora'] + 0.32, 'destello', -11, r=0.95)  # se pone los lentes
ef(E['ahora'] + 0.9, 'gaviota', -25, 1.68, 2.45, lado=0.6)
t = E['libre']
ef(t - 0.02, 'gente_confeti', -10, sale=0.3)
ef(t + 0.02, 'espantasuegras', -15, 0, 0.62, r=1.15, sale=0.2)
ef(t + 0.02, 'vitoreo', -20, 0.3, 1.0, sale=0.3)
for i in range(10):  # salen los otros nueve
	poner(C6B + 0.03 + 0.03 * i, pop(280 + 36 * i, 820 + 70 * i, 0.08), -13, (-0.8, 0.8, -0.5, 0.5, -0.2, 0.3, -0.7, 0.7, 0, 0.1)[i])
ef(C6B - 0.05, 'latigo2', -14)
ef(E['nueve'] + 0.09, 'titulo_metal', -14)
a, b = E['vuelven'] - 0.1, E['ano'] + 0.3
for i in range(11):  # se van las hojas del calendario
	ef(a + (b - a) * i / 10.5, 'voltea', -20, 0.14, 0.36, r=1.35 + 0.02 * i, lado=0.1)
for i, t in enumerate(E['jalones']):  # y se los llevan de uno en uno
	l = (-0.7, 0.7)[i % 2]
	ef(t - 0.03, 'latigo2', -14, r=1.05 + 0.03 * i, lado=[0, l])
	ef(t, 'resorte_c', -21, r=1.3 + 0.04 * i, lado=l)
	poner(t + 0.02, pop(700 - 20 * i, 260, 0.07, 0.1), -17, l)
t = E['grito']
ef(t - 0.16, 'latigo', -8, 0.12, 0.85, r=1.3, lado=[0, -0.8])
ef(t + 0.02, 'resorte', -13, r=1.2, lado=-0.5)

# ---------------------------------------------------------------- 7 · el portón
t = C7
ef(t + 0.0, 'corneta', -13, 0, 0.36, sale=0.08, lado=-0.5)
ef(t + 0.03, 'espantasuegras', -13, 0, 0.32, r=1.1, sale=0.06, lado=0.5)
ef(t + 0.0, 'gente', -17, 0.4, 0.85, sale=0.12)
ef(t + 0.0, 'gente_confeti', -14, 0.1, 0.7, sale=0.2)
ef(t + 0.02, 'silbido_baja', -14, 0.18, 0.6, r=1.1, lado=0.3)
t = E['cae']
ef(t - 0.012, 'golpe_concreto', -4, 0, 0.6, sale=0.3, pista=GOLPES)
ef(t - 0.008, 'golpe_bajo', -3, pista=GOLPES)
ef(t + 0.02, 'casillero', -13, 0.12, 0.7, r=1.2)
ef(t + 0.08, 'rayon', -9, r=1.05)  # se corta la fiesta
poner(t + 0.03, patito(0.13, 1050), -11)
for i in range(5):  # estrellitas
	poner(t + 0.42 + 0.17 * i, pit((1900, 2300, 2700)[i % 3], 0.06), -24, (-0.3, 0.3)[i % 2])
ef(E['hoyLibre'] - 0.16, 'papel', -13, 0.55, 0.95, lado=0.3)
t = E['que']
ef(t - 0.1, 'latigo2', -11)
ef(t - 0.01, 'drama', -10, 0, 0.6, sale=0.35, pista=GOLPES)
ef(E['escaparte'] - 0.12, 'aire', -19)
ef(E['hasta'] + 0.05, 'aire', -14, r=0.8)
t = E['sella']
ef(t - 0.006, 'sello', -3, 0, 0.6, pista=GOLPES)
ef(t - 0.006, 'golpe_bajo', -4, r=0.95, pista=GOLPES)
ef(t, 'titulo_metal', -16, r=0.8)
t = E['reja']
ef(t - 0.3, 'llaves', -20, 0, 0.3, r=1.2)
ef(t - 0.012, 'porton', -3, pista=GOLPES)
ef(t - 0.008, 'golpes_reja', -7, 0, 0.28, r=0.85, pista=GOLPES)
ef(t + 0.02, 'puerta_metal', -12, 0.53, 0.95, r=0.9)
ef(t + 0.2, 'silbido_baja', -18, 0.24, 0.6, r=1.2, lado=-0.4)  # se cae la manta
ef(t + 0.4, 'tela', -14, 0.0, 0.5, lado=-0.4)

# ---------------------------------------------------------------- 8 · cierre
ef(C8 - 0.08, 'aire', -14, r=0.9)
ef(E['comenta'] - 0.06, 'latigo2', -18, r=1.2)
poner(E['comenta'] - 0.04, pop(300, 1000, 0.12), -8)
ef(E['comenta'] - 0.01, 'campanita', -13)
poner(E['suscribe'] - 0.1, pop(260, 820, 0.11), -10, -0.4)
ef(E['suscribe'] - 0.1, 'resorte_t', -15, r=1.2, lado=-0.4)
honk(E['suscribe'] - 0.04, -19, 1.2, -0.4)
honk(E['pica'] + 0.04, -20, 0.9, -0.4, filtro='lowpass=f=1100')
t = E['ganso']
ef(t - 0.12, 'latigo2', -13)
aletea(t + 0.02, 0.4, -19, 0, 11)
honk(t + 0.27, -4, 1.16, 0.0, GOLPES, cual=0)
honk(t + 0.274, -13, 0.88, 0.0, GOLPES, cual=3)
ef(C9 - 0.03, 'lampara', -10, lado=0.2)  # se apaga la luz
poner(E['psst'] - 0.24, rechina(0.3), -17, 0.4)
poner(E['mijo'] + 0.3, rechina(0.2, 260, 200), -24, 0.4)
ef(E['toma'] - 0.14, 'tela2', -19, r=1.2, lado=0.3)
t = E['cuchara'] - 0.1  # brilla la cuchara
ef(t - 0.01, 'destello', -9, lado=0.1)
ef(t, 'aparece', -12, r=1.1, lado=0.1)
ef(t + 0.02, 'catedral', -15, 0.0, 1.1, sale=0.6, lado=0.1)
ef(FIN - 0.52, 'whoosh_mid', -9, 0.15, 1.1, r=[1.2, 2.2], sale=0.12)
ef(E['vuelve'] - 0.02, 'aparece', -16, r=0.8)
ef(E['vuelve'] - 0.02, 'tela', -17, 0.0, 0.5, r=1.2)

# ---------------------------------------------------------------- marcador y rótulos
for i, t in enumerate(PUNTOS):  # sube el sargento con su cartel y cambia el número
	bajito = (-2, -1, -2, -4, -3)[i]
	l = (-0.7, -0.6, 0.6, -0.5, -0.7)[i]
	ef(t - 0.02, 'resorte_t', -17 + bajito, r=1.5, lado=l)
	honk(t + 0.3, -22 + bajito, 1.22 + 0.03 * i, l)
	ef(t + 0.11, 'reloj_voltea', -10 + bajito, 0.29, 0.45, r=1.1)
	ef(t + 0.13, 'campanita', -13 + bajito, 0, 0.5, r=1.0594 ** i)
	ef(t + 0.1, 'aplauso2', -19, 0, 0.6, lado=-0.3)
for t in (E['paso1'] + 0.25, E['paso2'] + 0.25, E['paso3'] + 0.25, E['paso4'] + 0.25, E['libre'] + 0.1):
	poner(t, tic(1900, 0.025), -19)
for t in (E['oiga'] + 0.16, E['hoy'] + 0.3, E['muneco'] + 0.16, E['uno'] + 0.1, E['shh'] + 0.16):  # sale el nombre de cada personaje
	poner(t, pop(380, 1050, 0.07, 0.1), -20)
for t in (E['minimo'] - 0.1, E['siente'], E['cuidan'] - 0.1, E['seis'] + 0.35, E['cinco'] + 0.35, E['final'] + 0.5):  # sale la nota con el dato
	poner(t, tic(1400, 0.03), -20)

# ---------------------------------------------------------------- voces
voz = {}
for q in 'MUGRL':
	a = cargar(os.path.join(BASE, f'voz_{q}.wav'), 1, 'highpass=f=80')
	voz[q] = np.pad(a, (0, max(0, N - len(a))))[:N]
REACCION = {'jiji': -4, 'frio': -3, 'grito': 0, 'buaa': -2}
LINEAS = T['lineas'] + [{'id': k, **T['reacciones'][k]} for k in REACCION]
for l in LINEAS:  # todas las líneas al mismo volumen
	i, j = int((l['inicio'] - 0.03) * SR), int((l['fin'] + 0.05) * SR)
	x = voz[l['q']][max(0, i):j]
	h = 480
	e = (x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)
	rms = np.sqrt(e[e > e.max() * 10 ** -3].mean())
	extra = {'escape': 1, 'zapato': 0.5, 'que': 1, 'cuchara': -0.5, **REACCION}.get(l['id'], 0)
	x *= 10 ** ((-19 + extra) / 20) / rms
	sube = np.zeros(len(x))  # las palabras que salieron muy bajitas se levantan un poco
	for p in T['palabras']:
		if p['linea'] != LINEAS.index(l):
			continue
		p0, p1 = int(p['inicio'] * SR) - max(0, i), int(max(p['fin'], p['inicio'] + 0.06) * SR) - max(0, i)
		falta = -19 + extra - 2.5 - 10 * np.log10((x[max(0, p0):p1] ** 2).mean() + 1e-12)
		sube[max(0, p0 - 960):p1] = np.maximum(sube[max(0, p0 - 960):p1], np.clip(falta, 0, 4.5))
	x *= (10 ** (suavizar(sube, 1920) / 20)).astype(np.float32)
V = filtrar(sum(voz[q] for q in 'MUGRL'), 'acompressor=threshold=-23dB:ratio=2.6:attack=5:release=110:makeup=1.6,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2,alimiter=limit=0.89')

# ---------------------------------------------------------------- música: baja cuando alguien habla
M = cargar(os.path.join(BASE, 'musica.wav'), 2, 'highpass=f=38,equalizer=f=1500:t=q:w=0.8:g=-2.5,equalizer=f=3200:t=q:w=1:g=-2,highshelf=f=8500:g=1.5')
cola = M[N:N + int(1.2 * SR)] * np.linspace(1, 0, int(1.2 * SR))[:, None] ** 1.5  # el eco del final sigue en el principio
M = M[:N].copy()
M[:len(cola)] += cola

h = 480
nf = N // h


def en_db(x):
	return 10 * np.log10((x[:nf * h].reshape(nf, h) ** 2).mean(1) + 1e-12)


vdb = en_db(V)
habla = suavizar(vdb > -40, 7) > 0.3
habla = np.array([habla[max(0, i - 18):i + 7].any() for i in range(nf)])
REF = np.median(vdb[vdb > -40])
mdb = 10 * np.log10(suavizar(10 ** (en_db(M.mean(1)) / 10), 60) + 1e-12)  # volumen de la música, medido en 0.6 s
quiero = np.where(habla, REF - 13, REF - 6.5)
ganancia = np.clip(quiero - mdb, -16, 12)
ganancia = np.where(mdb < -48, np.minimum(ganancia, 6), ganancia)
for t0, t1 in ((E['oficial'] - 0.1, E['logro'] + 0.35), (E['psst'] - 0.2, E['cuchara'] + 0.3)):  # esto se tiene que entender
	ganancia[int(t0 * 100):int(t1 * 100)] -= 3
for t0, t1, lo in ((E['luz'] - 0.02, E['luz'] + 0.14, -8), (E['mira'] + 0.24, E['c2'] + 0.08, -5), (E['jiji'] + 0.3, E['uno'] - 0.05, -9), (E['para'], E['shh'] - 0.02, -10), (E['gansos'] + 0.75, E['brasil'] - 0.04, -4), (E['verdad'] + 0.56, E['ay1'], -7), (E['zapato'] + 0.55, E['paso4'], -5), (E['logro'] + 0.34, E['ahora'], -5), (E['libre'] + 0.55, E['nueve'], -4), (E['ano'] + 0.28, E['cae'], -3), (E['que'] + 0.02, E['que'] + 0.2, -8), (E['sella'], E['sella'] + 0.12, -8), (E['ganso'] + 0.3, E['psst'] - 0.02, -9), (E['cuchara'] + 0.45, FIN, -5)):  # aquí manda la banda
	i, j = int(t0 * 100), int(t1 * 100)
	ganancia[i:j] = np.maximum(ganancia[i:j], REF + lo - mdb[i:j])
lento = np.zeros(nf)
g = ganancia[0]
for i in range(nf):
	g += (ganancia[i] - g) * (0.28 if ganancia[i] < g else 0.06)
	lento[i] = g


def por_muestra(x, suave=1200):
	y = np.repeat(x, h)
	return suavizar(np.concatenate([y, np.full(N - len(y), y[-1])]), suave)[:, None]


musica = M * por_muestra(10 ** (lento / 20))
baja_ef = por_muestra(np.where(habla, 10 ** (-5.5 / 20), 1.0))
baja_am = por_muestra(np.where(habla, 10 ** (-2.5 / 20), 1.0), 2400)
baja_go = por_muestra(np.where(habla, 10 ** (-2.5 / 20), 1.0))
partes = {'voz': np.stack([V, V], 1), 'musica': musica, 'efectos': EFECTOS * baja_ef * 10 ** (-1.5 / 20), 'golpes': GOLPES * baja_go * 10 ** (-2 / 20), 'ambiente': AMBIENTE * baja_am * 10 ** (3 / 20)}
sale = sum(partes.values())
for k in (0, 1):  # las dos puntas llegan suave a cero y se tocan
	b = int(0.006 * SR)
	sale[:b, k] *= np.linspace(0, 1, b)
	sale[-b:, k] *= np.linspace(1, 0, b)

# ---------------------------------------------------------------- volumen final
previo = os.path.join(BASE, 'previo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', previo], input=np.ascontiguousarray(sale, np.float32).tobytes(), check=True)


def lufs(ruta, filtro=''):
	r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', ruta, '-af', filtro + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
	r = r[r.rfind('Summary:'):]
	return float(re.search(r'I:\s+(-?[\d.]+)', r)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', r)[1])


sube = -14 - lufs(previo)[0]
for _ in range(3):  # el limitador quita un poquito: se corrige
	fin = f'volume={sube:.2f}dB,acompressor=threshold=-14dB:ratio=1.7:attack=12:release=160:makeup=1,alimiter=limit=0.84:attack=3:release=60:level=disabled'
	i, p = lufs(previo, fin + ',')
	sube += -14 - i
fin = f'volume={sube:.2f}dB,acompressor=threshold=-14dB:ratio=1.7:attack=12:release=160:makeup=1,alimiter=limit=0.84:attack=3:release=60:level=disabled'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', previo, '-af', fin, '-ar', str(SR), '-c:a', 'pcm_s24le', '-t', f'{DUR}', os.path.join(BASE, 'mezcla.wav')], check=True)
os.remove(previo)
np.savez_compressed(os.path.join(BASE, 'partes.npz'), **{k: v.mean(1).astype(np.float32)[::4] for k, v in partes.items()})
i, p = lufs(os.path.join(BASE, 'mezcla.wav'))
print(f'listo: {i:.1f} LUFS, pico {p:.1f} dB, voz {REF:.1f} dB')
