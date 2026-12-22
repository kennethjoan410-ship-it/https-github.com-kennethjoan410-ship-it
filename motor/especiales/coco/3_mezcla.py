"""Mezcla del reel del coco: voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/coco/: voz_L.wav y voz_C.wav (1_voz.py), musica.wav (2_musica.py) y sfx/*.wav.
Los efectos no están en el repositorio porque son de la biblioteca de vidIQ: se buscan gratis con sus números (sonidos.txt).
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import json, os, re, subprocess
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.abspath(os.path.join(AQUI, '../../public/reel/coco'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs')], capture_output=True, text=True, check=True).stdout)
T = json.load(open(os.path.join(BASE, 'tiempos.json')))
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
		a = cargar(os.path.join(BASE, 'sfx', nombre + '.wav'))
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


def ambiente(nombre, tramos, semilla, filtro=None, desfase=0.031):
	x = seguido(nombre, DUR, semilla)
	if filtro:
		x = filtrar(x, filtro)
	x = x * nivel(tramos)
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


def estira(f0, f1, d=0.34):
	"""algo que se infla: un tono que sube y tiembla"""
	u = np.arange(int(d * SR)) / SR
	k = u / d
	f = f0 * (f1 / f0) ** (1 - (1 - k) ** 2.2) * (1 + 0.03 * np.sin(2 * np.pi * 24 * u))
	h = 2 * np.pi * np.cumsum(f) / SR
	y = (np.sin(h) + 0.35 * np.sin(2 * h) + 0.18 * np.sin(3 * h)) * np.sin(np.pi * np.clip(k, 0, 1)) ** 0.5
	return bordes((y * 0.5).astype(np.float32), 0.01, 0.06)


def rodar(d, v0, v1):
	"""coco que rueda en la arena: ruido grave que late con cada vuelta"""
	m = int(d * SR)
	v = np.linspace(v0, v1, m)
	fase = np.cumsum(v) / SR
	late = 0.45 + 0.55 * np.abs(np.sin(np.pi * fase * 2)) ** 2
	bajo = filtrar(azar.standard_normal(m).astype(np.float32), 'highpass=f=70,lowpass=f=380')
	alto = filtrar(azar.standard_normal(m).astype(np.float32), 'highpass=f=1200,lowpass=f=5200')
	y = (bajo / np.abs(bajo).max() + 0.22 * alto / np.abs(alto).max()) * late * np.clip(v / max(v0, v1), 0, 1) ** 0.6
	return (y / np.abs(y).max() * 0.89).astype(np.float32)


# ---------------------------------------------------------------- ambientes
S, FIN = E, DUR
ambiente('olas_suaves', [(0, -33), (4.6, -33), (5.6, -99), (20.3, -99), (20.6, -33), (23.4, -31), (23.7, -99), (28.8, -99), (29.3, -30), (33.0, -37), (38.7, -36), (40.4, -33), (44.7, -33), (46.6, -38), (48.3, -38), (48.6, -33), (FIN, -33)], 3)
ambiente('hojas', [(0, -99), (4.6, -99), (5.6, -32), (6.4, -27), (10.4, -28), (10.9, -36), (15.4, -36), (15.8, -29), (19.2, -27), (19.5, -99), (44.9, -99), (45.3, -25), (46.8, -23), (47.6, -31), (48.4, -34), (48.7, -99)], 4, 'highpass=f=300')
ambiente('aves', [(0, -99), (4.7, -99), (5.4, -28), (12.0, -29), (15.3, -34), (17.7, -31), (18.2, -99), (29.0, -99), (29.3, -31), (29.9, -99), (42.6, -99), (43.2, -29), (48.3, -29), (52.5, -32), (54.0, -34), (54.6, -99)], 5, 'highpass=f=900')
ambiente('olas_fuerte', [(0, -99), (23.55, -99), (23.9, -20), (24.9, -23), (27.4, -24), (28.7, -20), (28.95, -99)], 6)
ambiente('lluvia', [(0, -99), (29.85, -99), (30.15, -12), (31.0, -15), (32.4, -14), (32.95, -17), (33.15, -99)], 7, 'highpass=f=350')
ambiente('grillos', [(0, -99), (41.45, -99), (41.75, -24), (42.25, -26), (42.55, -99)], 8)
ambiente('viento', [(0, -99), (18.9, -99), (19.5, -26), (20.3, -20), (20.42, -99)], 9)

# ---------------------------------------------------------------- 1 · entra rodando, frena y abre los ojos
r = rodar(1.0 + S['frena'], 5.2, 1.6)
m = len(r)
poner(FIN - 1.0, bordes(r * np.interp(np.arange(m) / SR, [0, 0.55, 1.0, 1.45, 1.6], [0.15, 0.75, 1, 0.65, 0]).astype(np.float32), 0.02, 0.05), -13, np.linspace(-0.9, 0, 20))
ef(FIN - 0.607, 'golpe_seco', -22, r=1.1, lado=-0.7)
ef(S['frena'] - 0.10, 'arena', -17, 0.60, 0.92, sale=0.12)
for i, (e, f) in enumerate((('ojo1', 300), ('ojo2', 380), ('ojo3', 480))):  # ¡plop, plop, plop!
	poner(S[e] - 0.01, pop(f, f * 3.1), -9, (-0.3, 0.3, 0)[i])
ef(S['ojo3'] + 0.10, 'parpadeo2', -24, r=1.2)
ef(1.5, 'nudo', -34, r=1.6, lado=0.5)
ef(S['uno'] - 0.04, 'brillo', -20)
# ¿¡por un ojo!?
ef(S['susto'] - 0.02, 'resorte2', -13, 0, 0.62, r=1.15)
ef(S['susto'] + 0.42, 'golpe_seco', -11)
ef(S['susto'] + 0.42, 'polvo', -24, r=1.1)
ef(S['susto'] + 0.82, 'golpe_seco', -20, r=1.2)
# ---------------------------------------------------------------- 2 · la palmera
ef(S['s2'] - 0.42, 'whoosh_mid', -14)
ef(S['s2'] + 0.55, 'whoosh_low', -20, r=0.85)
ef(S['palmera1'] - 0.25, 'hojas', -20, 5.0, 6.0, entra=0.2, sale=0.4)
poner(S['flor'] - 0.02, pop(420, 1100, 0.07), -17)
ef(S['flor'] + 0.02, 'brillo2', -25)
poner(S['boton'] - 0.03, pop(520, 1300, 0.06), -18, 0.3)
ef(S['boton'], 'brillo', -23)
# ---------------------------------------------------------------- 3 · crece, crece, crece; se llena de agua
for i, (e, f) in enumerate((('crece1', 150), ('crece2', 190), ('crece3', 240))):
	poner(S[e] - 0.02, estira(f, f * 2.6, 0.36), -13)
	poner(S[e] + 0.10, pop(260 + 60 * i, 700 + 160 * i, 0.09), -13)
	ef(S[e], 'hojas', -18, 0.6 + i, 1.1 + i, sale=0.25)
	poner(S[e], tic(1300 + 150 * i), -20, 0.5)
ef(S['abre1'] - 0.10, 'whoosh_high', -17, 0.40, 1.0, r=1.3)
ef(S['abre1'] - 0.005, 'golpe_puerta', -13, r=1.25)
ef(S['abre1'], 'crunch_papa', -15, r=0.8)
ef(S['llena'] - 0.08, 'chorro', -9, 2.95, 4.15, r=[0.9, 1.35], entra=0.05, sale=0.14)
ef(S['llena'] + 0.05, 'burbujas', -14, 0.35, 1.5, r=[0.9, 1.5], sale=0.15)
ef(S['agua1'] - 0.02, 'gotas', -13, 0.69, 0.89)
poner(S['agua1'] - 0.05, pop(520, 1300, 0.06), -20, -0.3)
# ---------------------------------------------------------------- 4 · la carne
for t in (S['siete'], S['carne0'] + 0.25, S['carne0'] + 0.65, S['carne1'] - 0.2, S['blanca'] - 0.1, S['blanca'] + 0.28):  # el calendario
	poner(t, tic(1500), -18, 0.5)
	ef(t - 0.02, 'nudo', -25, r=1.5, lado=0.5)
ef(S['carne0'], 'splat', -20, r=0.62, sale=0.2, filtro='lowpass=f=2600')
ef(S['carne0'] + 0.62, 'splat', -21, r=0.70, sale=0.2, filtro='lowpass=f=2600')
ef(S['carne1'] - 0.08, 'splat', -19, r=0.80, sale=0.2, filtro='lowpass=f=3000')
ef(S['blanca'], 'brillo', -23)
# ---------------------------------------------------------------- 5 · se cierra, madura y cae
ef(S['cierra1'] - 0.30, 'whoosh_high', -20, 0.1, 0.9, r=1.2)
ef(S['cierra1'] + 0.19, 'golpe_puerta', -14, r=1.05)
ef(S['madura0'], 'crepita_b', -4, 1.3, 2.75, entra=0.1, sale=0.25)
ef(S['maduro'] - 0.02, 'brillo2', -22)
ef(S['ayno'] + 0.30, 'crujido_puerta', -13, 0.25, 0.92, r=1.15, sale=0.1)
ef(S['truena'] - 0.012, 'crack_hielo', -5, 0, 0.36, sale=0.2, pista=GOLPES)
ef(S['truena'], 'nudo', -9, r=0.8, pista=GOLPES)
ef(S['truena'] + 0.02, 'hojas', -13, 5.0, 5.5, sale=0.3)
ef(S['cae'] - 0.12, 'cae_aire', -12, 0, 1.24, sale=0.02)
ef(S['pum'] - 0.09, 'golpe_concreto', -4, 0, 0.62, sale=0.4, pista=GOLPES)
ef(S['pum'] - 0.055, 'impacto_cajon', -6, 1.53, 1.92, sale=0.2, pista=GOLPES)
ef(S['pum'] + 0.02, 'arena', -17, 0.0, 0.5, sale=0.4)
ef(S['pum'] + 0.02, 'polvo', -18, r=0.8)
ef(S['rebote'] + 0.095, 'golpe_seco', -11, r=0.95)
ef(S['rebote'] + 0.10, 'polvo', -22)
for i in range(4):  # estrellitas dando vueltas
	ef(S['pum'] + 0.45 + 0.33 * i, 'parpadeo', -29 - i, 0.1, 0.42, r=1.25, lado=(-0.6, 0.6, -0.4, 0.4)[i], sale=0.12)
ef(S['auch'] - 0.02, 'resorte', -19, r=0.8)
# ---------------------------------------------------------------- 6 · el mar
ef(S['ola1'] - 0.70, 'olas_fuerte', -4, 4.95, 6.6, entra=0.35, sale=1.0, lado=[-0.7, 0.7])
ef(S['ola1'] + 0.30, 'burbujas', -15, 0.30, 1.0, sale=0.1)
ef(S['flota'] - 0.05, 'piscina', -12, 0, 0.7, r=1.25, sale=0.4)
ef(S['flota'] + 0.30, 'zambullida', -8, 0, 0.95, sale=0.6)
ult = 0
for t in np.arange(S['viaje0'] - 0.05, S['viaje1'] + 0.05, 1 / 60):  # pasan los días
	k = (t - S['viaje0'] + 0.05) / (S['viaje1'] - S['viaje0'] + 0.1)
	k = 0.5 - 0.5 * np.cos(np.pi * k)
	if int(k * 22) != ult:
		ult = int(k * 22)
		poner(t, tic(1150 + 26 * ult, 0.022), -25, 0.5)
poner(S['viaje1'] + 0.05, tic(1900), -17, 0.5)
ef(S['pez1'] - 0.03, 'chapoteo', -17, r=1.2, lado=-0.6)
ef(S['pez1'] + 0.71, 'charco', -18, 0, 0.7, r=1.3, lado=-0.15, sale=0.3)
ef(S['pez2'] - 0.03, 'chapoteo', -17, r=1.3, lado=0.6)
ef(S['pez2'] + 0.74, 'charco', -18, 0, 0.7, r=1.4, lado=0.15, sale=0.3)
ef(S['gaviota'] - 0.62, 'whoosh_high', -24, 0.3, 1.0, r=1.5, lado=[0.8, 0.1])
ef(S['gaviota'] - 0.45, 'gaviota', -26, 0.0, 0.62, lado=[0.7, 0.2], sale=0.12)
ef(S['llegamos'] + 0.86, 'gaviota', -15, 1.0, 1.72, r=0.94, lado=0.1, sale=0.15)
# ---------------------------------------------------------------- 7 · la playa y la lluvia
ef(S['ola2'] - 0.70, 'olas_fuerte', -5, 0.55, 2.3, r=1.05, entra=0.35, sale=1.0, lado=[0.7, -0.7])
ef(S['playa'] - 0.05, 'golpe_seco', -15, r=0.9)
ef(S['playa'] - 0.05, 'arena', -16, 0.6, 0.95, sale=0.2)
ef(S['afeita'] - 0.01, 'nube', -10, r=1.05)
ef(S['afeita'] + 0.10, 'brillo2', -25, r=1.1)
ef(S['llueve'] - 0.12, 'hojas', -17, 1.0, 1.35, r=1.2, lado=-0.5, sale=0.2)
ef(S['trueno'] - 0.02, 'trueno_a', -11, 0, 2.4, sale=1.7, filtro='highpass=f=60,lowpass=f=1500')
for i in range(9):
	ef(S['llueve'] + 0.2 + 0.27 * i + azar.uniform(0, 0.1), 'gotas', -21, 0.69, 0.80, r=azar.uniform(0.9, 1.5), lado=azar.uniform(-0.7, 0.7))
ef(S['ojo'], 'brillo', -21)
poner(S['suave'] - 0.04, pop(520, 1300, 0.06), -19, -0.4)
poner(S['ojo'] + 0.35, estira(210, 520, S['asoma'] - S['ojo'] - 0.4), -23)
poner(S['asoma'] - 0.01, pop(300, 1250, 0.11), -5)
ef(S['asoma'], 'splat', -14, r=1.3)
ef(S['asoma'] + 0.04, 'brillo2', -18)
# ---------------------------------------------------------------- 8 · la esponja
ef(S['s8'] - 0.42, 'whoosh_mid', -14, r=1.1)
ef(S['s8'] + 0.10, 'golpe_puerta', -14, r=1.3)
poner(S['esponja'] - 0.10, estira(190, 520, 0.42), -13)
ef(S['esponja'] - 0.06, 'resorte', -13, r=1.1)
ef(S['esponja'], 'splat', -17, r=0.8, filtro='lowpass=f=3500')
ef(S['toma'] - 0.05, 'trago', -9, 0.02, 1.02, sale=0.08)
ef(S['toma'], 'burbujas', -19, 1.2, 2.1, r=[1.0, 1.6], sale=0.1)
ef(S['come'] + 0.02, 'mordidas', -7, 0, 0.86, sale=0.06)
ef(S['come'] + 0.02, 'crunch_papa', -13, r=0.9)
ef(S['come'] + 0.48, 'crunch_papa', -14, r=1.0)
ef(S['rico'] + 0.13, 'brillo2', -23, lado=0.4)
ef(S['rico'] + 0.33, 'brillo2', -25, r=1.12, lado=-0.4)
ef(S['cierra2'] - 0.05, 'whoosh_high', -20, 0.3, 0.9, r=1.4)
ef(S['cierra2'] + 0.19, 'golpe_puerta', -13, r=1.05)
# ---------------------------------------------------------------- 9 · rompe la cáscara y nace
ef(S['fuerza'] - 0.15, 'crujido_puerta', -12, 0.2, 1.2, r=0.85, sale=0.15)
ef(S['raja1'] - 0.004, 'crack_hielo', -6, 0, 0.26, r=1.1, sale=0.15, pista=GOLPES)
ef(S['raja1'] + 0.05, 'crepita_b', -9, 6.9, 7.25)
ef(S['raja2'] - 0.004, 'crack_tiempo', -10, 0, 0.2, r=1.05, sale=0.15, pista=GOLPES)
ef(S['raja2'] + 0.05, 'crepita_b', -8, 2.0, 2.5)
ef(S['rompe'] - 0.06, 'impacto_cajon', -6, 1.53, 1.95, r=1.1, sale=0.25, pista=GOLPES)
ef(S['rompe'] - 0.05, 'crack_polimero', -6, 0.74, 1.35, r=1.1, sale=0.4, pista=GOLPES)
ef(S['rompe'] - 0.02, 'crunch_papa', -11, r=0.75, pista=GOLPES)
ef(S['rompe'] + 0.02, 'resorte2', -17, 0, 0.6, r=1.2)
ef(S['rompe'] + 0.05, 'hojas', -14, 5.0, 5.8, r=1.2, sale=0.4)
for i in range(9):  # caen los pedacitos
	ef(S['rompe'] + 0.42 + 0.075 * i + azar.uniform(0, 0.04), 'nudo', -24 - i * 0.8, r=azar.uniform(1.2, 2.1), lado=azar.uniform(-0.8, 0.8))
ef(S['cascara'], 'crunch_papa', -13, r=0.95, lado=0.3)
ult = 0
for t in np.arange(S['tarda'] - 0.05, S['dosmeses'] + 0.35, 1 / 60):
	k = (t - S['tarda'] + 0.05) / (S['dosmeses'] - S['tarda'] + 0.4)
	k = 0.5 - 0.5 * np.cos(np.pi * k)
	if int(k * 15) != ult:
		ult = int(k * 15)
		poner(t, tic(1200 + 40 * ult, 0.022), -23, 0.5)
ef(S['tarda'], 'crujido_puerta', -20, 1.5, 2.3, r=1.3, sale=0.2)
t = S['naci']
ef(t - 0.02, 'resorte', -13, r=1.05)
ef(t + 0.36, 'golpe_seco', -12)
ef(t + 0.76, 'golpe_seco', -14, r=1.1)
ef(S['yanaci'] + 0.02, 'golpe_seco', -13, r=1.05)
ef(S['yanaci'] + 0.03, 'resorte', -14, r=1.25)
ef(S['yanaci'] + 0.44, 'golpe_seco', -11, r=0.95)
ef(S['yanaci'] + 0.44, 'polvo', -21)
ef(t + 0.05, 'fiesta', -19, sale=0.3)
ef(S['yanaci'] - 0.30, 'vitoreo', -19, 0.1, 1.6, sale=0.7)
for i in range(5):
	ef(t + 0.1 + 0.16 * i, 'brillo2', -27, r=1 + 0.06 * i, lado=(-0.6, 0.6, -0.3, 0.4, 0)[i])
# ---------------------------------------------------------------- 10 · otra palmera
ef(S['sube'] - 0.15, 'nieve_pasos', -9, 1.45, 1.95, r=0.8, sale=0.2)
poner(S['sube'], estira(95, 330, S['arriba'] - S['sube'] + 0.05), -20)
ef(S['sube'] + 0.05, 'crujido_puerta', -13, 0.2, 1.75, r=[0.8, 1.2], sale=0.2)
ef(S['arriba'] - 0.62, 'whoosh_low', -12)
ef(S['arriba'] - 0.04, 'hojas', -9, 5.0, 6.0, r=1.1, sale=0.6)
for i in range(3):  # tres coquitos
	poner(S['mas'] - 0.05 + i * 0.13, pop(330 + 90 * i, 1000 + 260 * i, 0.09), -8, (-0.5, 0, 0.5)[i])
	ef(S['mas'] - 0.05 + i * 0.13, 'resorte', -21, r=1.3 + 0.15 * i, lado=(-0.5, 0, 0.5)[i])
ef(S['s11'] - 0.40, 'whoosh_mid', -14, r=1.05)
ef(S['s11'] - 0.30, 'hojas', -11, 1.0, 1.8, r=1.25, entra=0.1, sale=0.3)
# ---------------------------------------------------------------- 11 · la pregunta
ef(S['s11'] + 0.12, 'golpe_seco', -19, r=1.1, lado=-0.5)
ef(S['s11'] + 0.22, 'golpe_seco', -19, r=1.2, lado=0.5)
ef(S['agua3'] - 0.02, 'gotas', -13, 0.40, 0.89, r=1.1, lado=-0.5)
ef(S['agua3'] + 0.02, 'burbujas', -14, 0.35, 0.8, r=1.3, lado=-0.5, sale=0.1)
ef(S['carne3'] - 0.01, 'mordida', -9, lado=0.5)
ef(S['oigan'] - 0.02, 'resorte2', -16, 0, 0.45, r=1.3)
ef(S['oigan'] + 0.34, 'golpe_seco', -12)
t = S['comenta']
poner(t - 0.01, pop(260, 900, 0.12), -7)
ef(t, 'nube', -14, r=1.5)
ef(t + 0.04, 'fiesta', -15, sale=0.3)
ef(t + 0.10, 'vitoreo', -16, 0.1, 1.5, sale=0.7)
ef(S['huye'] - 0.13, 'resorte2', -16, 0, 0.5, r=1.5, lado=[0, 0.5])
for i in range(5):  # patitas en la arena
	ef(S['huye'] + 0.03 + 0.085 * i, 'nieve_pasos', -8 - i, 1.6, 1.74, r=1.5, lado=0.2 + 0.15 * i)
ef(S['huye'] + 0.35, 'nube', -9, r=1.1, lado=-0.5)
ef(S['huye'] + 0.41, 'nube', -10, r=1.25, lado=0.5)

# ---------------------------------------------------------------- voces
voz = {}
for q in 'LC':
	a = cargar(os.path.join(BASE, f'voz_{q}.wav'), 1, 'highpass=f=80')
	voz[q] = np.pad(a, (0, max(0, N - len(a))))[:N]
for l in T['lineas']:  # todas las líneas al mismo volumen
	i, j = int((l['inicio'] - 0.03) * SR), int((l['fin'] + 0.05) * SR)
	x = voz[l['q']][max(0, i):j]
	h = 480
	e = (x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)
	rms = np.sqrt(e[e > e.max() * 10 ** -3].mean())
	extra = {'cae': 0}.get(l['id'], 0) + (0.5 if l['q'] == 'C' else 0)
	x *= 10 ** ((-19 + extra) / 20) / rms
V = filtrar(voz['L'] + voz['C'], 'acompressor=threshold=-23dB:ratio=2.6:attack=5:release=110:makeup=1.6,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2,alimiter=limit=0.89')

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
quiero = np.where(habla, REF - 14.5, REF - 7.5)
ganancia = np.clip(quiero - mdb, -14, 9)
ganancia = np.where(mdb < -44, np.minimum(ganancia, 3), ganancia)
for t0, t1, lo in ((S['susto'], S['susto'] + 0.3, -8), (S['pum'], S['pum'] + 0.5, -5), (S['rompe'], S['rompe'] + 0.5, -6), (S['naci'], S['naci'] + 0.35, -8), (S['yanaci'], S['yanaci'] + 0.4, -8), (S['comenta'], S['comenta'] + 0.6, -7)):  # aquí manda la banda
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
baja_go = por_muestra(np.where(habla, 10 ** (-1.5 / 20), 1.0))
partes = {'voz': np.stack([V, V], 1), 'musica': musica, 'efectos': EFECTOS * baja_ef * 10 ** (-1.5 / 20), 'golpes': GOLPES * baja_go * 10 ** (-2 / 20), 'ambiente': AMBIENTE * baja_am * 10 ** (6 / 20)}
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
