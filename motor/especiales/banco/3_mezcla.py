"""Mezcla del reel del banco: voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/banco/: las voces voz_*.wav (1_voz.py), musica.wav (2_musica.py) y sfx/*.wav.
Los efectos no están en el repositorio porque son de la biblioteca de vidIQ: se buscan gratis con sus números (sonidos.txt).
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import json, os, re, subprocess
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.abspath(os.path.join(AQUI, '../../public/reel/banco'))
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


TECLAS = {1: (697, 1209), 2: (697, 1336), 3: (697, 1477), 4: (770, 1209)}


def globo(f=1.0):
	"""globo que se revienta"""
	u = np.arange(int(0.09 * SR)) / SR
	y = azar.standard_normal(len(u)) * np.exp(-u / 0.006) + 0.9 * np.sin(2 * np.pi * 320 * f * u * (1 - 1.8 * u)) * np.exp(-u / 0.014)
	return bordes(np.tanh(y * 0.9).astype(np.float32) * 0.8, 0.0003, 0.02)


def ronquido(d=1.1, f=62, entra=True):
	"""ronquido: aire que hace temblar la garganta; al soltarlo, silbidito"""
	m = int(d * SR)
	u = np.arange(m) / SR
	k = u / d
	ruido = azar.standard_normal(m).astype(np.float32)
	if entra:
		ff = f * (1 + 0.12 * np.sin(np.pi * k) + 0.03 * np.sin(2 * np.pi * 7 * u))
		p = np.clip(np.sin(2 * np.pi * np.cumsum(ff) / SR), 0, 1) ** 3
		y = filtrar(ruido * p, 'highpass=f=90,lowpass=f=900,equalizer=f=430:t=q:w=1.2:g=9')
		g = np.sin(np.pi * np.clip(k, 0, 1)) ** 0.8
	else:
		soplo = filtrar(ruido, 'highpass=f=500,lowpass=f=2600')
		silba = np.sin(2 * np.pi * np.cumsum(620 + 260 * np.sin(np.pi * k * 0.9) + 14 * np.sin(2 * np.pi * 6 * u)) / SR)
		y = soplo / np.abs(soplo).max() * 0.5 + 0.5 * silba
		g = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.2
	y = y / np.abs(y).max() * g
	return bordes((y * 0.85).astype(np.float32), 0.02, 0.06)


def humo(d=1.6):
	"""humo que sale a presión"""
	m = int(d * SR)
	u = np.arange(m) / SR
	y = filtrar(azar.standard_normal(m).astype(np.float32), 'highpass=f=900,lowpass=f=7500')
	return bordes((y / np.abs(y).max() * np.exp(-u / (d * 0.34)) * np.minimum(1, u / 0.03) * 0.89).astype(np.float32), 0.01, 0.2)


def onda(f=170, d=0.5):
	"""alarma calladita: se siente más de lo que se oye"""
	u = np.arange(int(d * SR)) / SR
	y = np.sin(2 * np.pi * f * u) * np.sin(np.pi * np.clip(u / d, 0, 1)) ** 2 + 0.25 * np.sin(2 * np.pi * 2 * f * u) * np.sin(np.pi * np.clip(u / d, 0, 1)) ** 3
	return bordes((y * 0.7).astype(np.float32), 0.02, 0.06)


def zumbido(d):
	"""cuarto lleno de pantallas prendidas"""
	m = int(d * SR)
	u = np.arange(m) / SR
	y = sum(np.sin(2 * np.pi * 120 * h * u + h) / h ** 1.1 for h in (1, 2, 3, 5)) * 0.3
	y += filtrar(azar.standard_normal(m).astype(np.float32), 'highpass=f=200,lowpass=f=1400') * 0.35
	return (y / np.abs(y).max() * 0.89).astype(np.float32)


def linea_muerta(d):
	"""tono del teléfono descolgado, oído por la bocina"""
	u = np.arange(int(d * SR)) / SR
	y = np.sin(2 * np.pi * 425 * u) + 0.12 * np.sign(np.sin(2 * np.pi * 425 * u))
	y *= (u % 0.36) < 0.2
	return bordes(filtrar((suavizar(y, 96) * 0.7).astype(np.float32), 'highpass=f=380,lowpass=f=2600'), 0.005, 0.05)


def patitas(d, por_seg=17):
	"""uñitas de perro corriendo"""
	y = np.zeros(int((d + 0.05) * SR), np.float32)
	for i in range(int(d * por_seg)):
		x = tic(azar.uniform(1700, 2600), 0.02) * azar.uniform(0.5, 1)
		k = int((i / por_seg + azar.uniform(-0.008, 0.008) + 0.01) * SR)
		y[k:k + len(x)] += x[:len(y) - k]
	return y


def pasos(lista, nombre, golpes, db, r=1.0, lados=(0, 0), largo=0.17, sube=0.0):
	"""cada pisada usa un golpe distinto del sonido, justo cuando el pie toca el piso"""
	for i, t in enumerate(lista):
		g = golpes[i % len(golpes)]
		k = i / max(1, len(lista) - 1)
		ef(t - 0.012, nombre, db + sube * k, g - 0.012, g + largo, r=r * azar.uniform(0.95, 1.06), lado=lados[0] + (lados[1] - lados[0]) * k, entra=0.002, sale=0.06)


PASOS_PISO = (0.32, 0.57, 0.82, 1.08, 1.33)

# ---------------------------------------------------------------- ambientes
FIN = DUR
ambiente('banco', [(0, -27), (9.35, -27), (9.45, -99), (13.05, -99), (13.12, -27), (18.85, -28), (18.95, -36), (20.5, -36), (20.55, -31), (27.05, -31), (27.13, -99), (45.9, -99), (46.0, -31), (53.1, -31), (53.2, -28), (FIN, -27)], 3)
ambiente(zumbido(DUR), [(0, -99), (9.35, -99), (9.43, -29), (13.05, -30), (13.11, -99), (18.9, -99), (18.94, -38), (20.5, -38), (20.53, -99)])
ambiente('calle', [(0, -99), (27.05, -99), (27.2, -22), (29.7, -25), (29.8, -34), (31.2, -27), (33.7, -26), (33.8, -99)], 5)
ambiente('noche', [(0, -99), (33.75, -99), (33.85, -30), (39.38, -30), (39.45, -99)], 6, 'highpass=f=700,lowpass=f=9000')
ambiente('grillos', [(0, -99), (33.75, -99), (33.9, -31), (39.38, -32), (39.45, -99)], 7)
ambiente('aves', [(0, -99), (39.4, -99), (39.55, -28), (41.2, -33), (43.6, -29), (44.9, -34), (45.9, -34), (45.98, -99)], 8, 'highpass=f=900')

# ---------------------------------------------------------------- 1 · gancho
ef(-0.36, 'cae_aire', -9, sale=0.1, lado=[0.7, 0])  # viene volando
ef(E['cae'] - 0.01, 'golpe_bajo', -5, pista=GOLPES)
ef(E['cae'] - 0.005, 'golpe_concreto', -11, sale=0.1, pista=GOLPES)
ef(E['cae'] + 0.02, 'monedas2', -11, r=0.9, lado=0.35)  # la bolsa de dinero
ef(E['cae'] + 0.02, 'polvo', -14)
ef(E['cae'] + 0.03, 'toc', -20, 0.27, 0.5, r=1.4, lado=0.5)
ef(E['grito'] - 0.12, 'aire', -17, r=0.8)
ef(E['grito'] + 0.32, 'susto2', -13, r=1.05, lado=-0.3)
poner(0.62, ronquido(1.12, 60), -15, 0.5)  # Goyo ni se entera
poner(1.84, ronquido(1.16, entra=False), -19, 0.5)
ef(E['cola'] - 0.16, 'aire', -14, r=1.1, lado=[-0.6, 0])  # bastonazo
ef(E['cola'] + 0.02, 'nudo', -7, 0, 0.09, r=0.9, pista=GOLPES)
ef(E['cola'] + 0.03, 'resorte_t', -19, r=1.35)
pasos(PIES['cola'], 'corre_piso', PASOS_PISO, -19, r=0.82, lados=(0, -0.6))
poner(E['hoy'] - 0.14, pop(420, 1500, 0.07, 0.5), -10, 0.4)  # se le revienta la burbuja
ef(E['hoy'] - 0.24, 'latigo2', -14, r=1.1, lado=[-0.3, 0.3])
ef(E['hoy'] + 0.1, 'tela2', -22, lado=0.2)
ef(E['imposible'] - 0.012, 'sello', -7, 0, 0.7, pista=GOLPES)
ef(E['imposible'] - 0.1, 'aire', -18, r=1.3)
ef(E['mira'] + 0.05, 'whoosh_mid', -14, r=0.95)
ef(E['mira'] + 0.25, 'silbato', -17, 0, 0.42, r=1.02, sale=0.06)  # empieza el partido
ef(E['mira'] + 0.25, 'voltea', -16)

# ---------------------------------------------------------------- 2 · las cámaras
for i, t in enumerate(PIES['puntas']):
	g = (0.055, 0.705, 0.765)[i % 3]
	ef(t - 0.01, 'puntillas', -11, g - 0.01, g + 0.12, r=1.15 + 0.03 * i, lado=0.5 - 0.12 * i, sale=0.06)
	ef(t + 0.02, 'ojos', -25, 0, 0.16, r=1.25 + 0.06 * i, lado=0.5 - 0.12 * i)
for i, l in enumerate((-0.8, 0.8, -0.4, 0.5)):  # todas voltean a verlo
	ef(E['tarde'] - 0.07 + 0.03 * i, 'motorcito', -9, 0.33, 0.53, r=1.35 + 0.12 * i, lado=l, sale=0.03, pista=GOLPES)
	ef(E['tarde'] + 0.12 + 0.026 * i, 'camara', -10, 0.1, 0.24, r=1.1 + 0.05 * i, lado=l)
for i in range(3):
	poner(E['tarde'] + 0.2 + i * 0.085, pit(1850, 0.045), -20, (-0.5, 0.5, 0)[i])
ef(E['tarde'] - 0.04, 'resorte_c', -16, r=1.3)
ef(E['cada'] - 0.09, 'luz', -9, 0, 0.3)
ef(E['cada'] - 0.08, 'enciende', -14, r=0.9)
t1, t2 = E['cada'] + 0.45, E['noventa'] + 0.42
ult = 0
for t in np.arange(t1, t2 + 0.01, 1 / 240):  # las pantallas se prenden igual que sube el número
	k = 0.5 - 0.5 * np.cos(np.pi * (t - t1) / (t2 - t1))
	if int(k * 32) != ult:
		ult = int(k * 32)
		ef(t, 'lampara', -19 + azar.uniform(-2, 1), r=azar.uniform(1.1, 1.7), lado=azar.uniform(-0.8, 0.8))
poner(t2, pit(1320, 0.09, 1760), -21)

# ---------------------------------------------------------------- 3 · el botón
ef(E['c3'], 'latigo2', -20, r=1.2)
ef(E['avise'] - 0.16, 'tela2', -17, r=1.2, lado=-0.4)
ef(E['avise'] - 0.02, 'golpe_seco', -17, r=1.2, lado=-0.4)
ef(E['billetes'] - 0.02, 'latigo2', -14, r=1.15, lado=[-0.3, 0.4])
ef(E['grandes'] - 0.04, 'papel', -13, 0.55, 0.95, r=0.9, lado=-0.3)
ef(E['chiquitos'] - 0.02, 'papel_aire', -14, r=1.5, lado=0.3)
ef(E['mijo'], 'ojos', -23, 0, 0.2, r=1.4, lado=0.2)
ef(E['aviso'] + 0.02, 'latigo2', -14, r=1.1)
poner(E['aviso'] + 0.24, pop(240, 700, 0.12), -9)
ef(E['aviso'] + 0.24, 'titulo_metal', -23, r=1.3)
ef(E['boton'] - 0.02, 'boton', -4, r=0.8, pista=GOLPES)
for i in range(4):  # ondas que casi no se oyen
	poner(E['boton'] + 0.05 + i * 0.2, onda(165 - 6 * i, 0.34), -12 - 3 * i, (-0.3, 0.3)[i % 2])
ef(E['policia'] - 0.1, 'latigo2', -15, r=1.2)
poner(E['policia'] + 0.08, pit(880, 0.09), -21, -0.3)  # allá sí avisa
poner(E['policia'] + 0.2, pit(1175, 0.12), -21, -0.3)
ef(E['policia'] + 0.13, 'perro2', -18, 0.0, 0.17, r=1.3, lado=0.4)
ef(E['policia'] + 0.1, 'resorte_t', -21, r=1.5)
ef(E['nosuena'] + 0.3, 'grillos', -13, 0.4, 0.95, sale=0.1)

# ---------------------------------------------------------------- 4 · la caja fuerte
ef(E['c4'] - 0.01, 'porton', -10, r=0.8, sale=0.2, pista=GOLPES)
ef(E['abra'] - 0.02, 'golpes_reja', -9, 0, 0.28, r=0.9, lado=0.3)  # le da vueltas a la rueda y nada
ef(E['abra'] + 0.16, 'manija', -9, 0.2, 0.44, r=0.85, lado=0.3)
ef(E['abra'] + 0.34, 'golpes_reja', -11, 0.3, 0.55, r=0.95, lado=0.3)
ef(E['abra'] + 0.5, 'cerradura', -13, r=0.8, lado=0.3)
ef(E['nopuedo'] - 0.1, 'tela2', -17, r=1.1, lado=0.4)
ef(E['nopuedo'] - 0.04, 'resorte_t', -22, r=1.1, lado=0.4)
for i, t in enumerate((E['tiene'], E['tiene'] + 0.2)):
	ef(t, 'reloj', -8, (0.0, 1.0)[i], (0.12, 1.12)[i], r=1.1, lado=0.2)
t0, t1 = E['reloj'] + 0.05, E['finEsperar'] - 0.1  # pasa el tiempo volando
t, i = t0, 0
while t < t1:
	k = (t - t0) / (t1 - t0)
	ef(t, 'reloj_voltea', -17 - 3 * (i % 2) - (6 if t > E['reloj'] + 0.45 else 0), 0.29, 0.4, r=1.2 + 0.7 * np.sin(np.pi * k), lado=0.5 * np.sin(i))
	t += 0.1 - 0.045 * np.sin(np.pi * k)
	i += 1
ef(t0, 'whoosh_low', -13, r=0.7, sale=0.3)
espera = E['reloj'] + 0.15
for i, t in enumerate((espera, espera + 0.42, espera + 0.82)):
	ef(t - 0.02, 'nube', -16, r=1.2 - 0.12 * i, lado=-0.1)
poner(espera + 0.84, ronquido(0.44, 66), -20, -0.1)
ef(E['finEsperar'] - 0.13, 'ojos', -14, r=1.1)
ef(E['esto'] - 0.02, 'aire', -16, r=0.9)
ef(E['agarra'] - 0.16, 'papel', -12, 0.6, 0.9, r=1.2)
ef(E['agarra'] - 0.66, 'caja', -7, 0, 1.45, r=1.0, sale=0.3, pista=GOLPES)
ef(E['agarra'] + 0.17, 'corre_piso', -13, 0.24, 1.2, r=1.9, lado=[0.1, -0.5], sale=0.1)
ef(E['agarra'] + 0.22, 'latigo', -15, 0.1, 0.8, r=1.3, lado=[0.2, -0.7])

# ---------------------------------------------------------------- 5 · corre… ¡PUM!
ef(E['c5'] - 0.05, 'golpe_puerta', -8, r=1.1, lado=-0.5, pista=GOLPES)
ef(E['c5'] + 0.02, 'puerta_metal', -13, 0.53, 0.95, lado=-0.5)
pasos(PIES['calle'], 'corre_calle', (0.32, 0.57, 0.82, 1.08, 1.33, 1.58), -11, lados=(-0.5, 0.2))
t, ant, sub = E['fajo'], -1.0, False
while t < E['pum'] - 0.03:  # la lucecita pita igual que parpadea
	k = np.clip((t - E['fajo']) / (E['pum'] - E['fajo']), 0, 1)
	v = np.sin(((t - E['fajo']) * (3 + 9 * k * k) + 0.2) * 2 * np.pi * 0.8)
	if v < ant and sub:
		poner(t - 0.02, pit(2050 + 500 * k, 0.05 - 0.018 * k), -17 + 8 * k ** 3, 0.15)
	sub, ant = v > ant, v
	t += 1 / 960
t = E['pum']
ef(t - 0.004, 'pum', -1.5, 0, 1.15, sale=0.8, pista=GOLPES)
ef(t - 0.004, 'golpe_bajo', -1, r=0.8, pista=GOLPES)
ef(t + 0.0, 'pum_crujido', -9, 0.0, 0.42, r=1.1, sale=0.2, pista=GOLPES)
for q, s, db, l in ((0.05, 'tinta1', -7, 0), (0.09, 'splat', -8, 0.6), (0.11, 'tinta3', -8, -0.5), (0.13, 'tinta1', -10, -0.2), (0.16, 'splat', -11, 0.8), (0.22, 'tinta2', -11, 0)):
	ef(t + q, s, db, r=azar.uniform(0.85, 1.15), lado=l, pista=GOLPES)
poner(t + 0.06, humo(1.9), -15)
for i in range(6):  # caen los billetes
	ef(t + 0.45 + 0.27 * i, 'papel_aire', -20 - i * 0.6, r=azar.uniform(0.75, 1.1), lado=azar.uniform(-0.7, 0.7))
ef(E['ay'] + 0.55, 'tinta1', -20, r=1.5, lado=0.3)  # gotitas
ef(E['camisa'] + 0.4, 'tinta1', -22, r=1.7, lado=-0.2)
pasos(PIES['goyo'], 'corre_calle', (0.32, 0.82, 1.33), -15, r=0.85, lados=(-0.6, -0.1))
ef(E['nosirve'] - 0.012, 'sello', -7, 0, 0.6, pista=GOLPES)
pasos(PIES['huye'] + [E['nosirve'] + 0.7, E['nosirve'] + 0.8], 'corre_calle', (0.57, 1.08, 1.58), -12, lados=(0.4, 0.9))
ef(E['nosirve'] + 0.28, 'latigo', -13, 0.15, 0.8, r=1.35, lado=[0.2, 0.9])

# ---------------------------------------------------------------- 6 · el callejón
cae6 = E['c6'] + 0.3
ef(E['c6'] - 0.02, 'silbido_baja', -14, 0.2, 0.62, r=1.25)
ef(cae6 - 0.02, 'porton', -4, r=0.95, sale=0.2, pista=GOLPES)
ef(cae6, 'golpe_bajo', -8, pista=GOLPES)
ef(cae6 + 0.01, 'tapa', -9, 0, 0.5, r=0.8, sale=0.2)
ef(cae6 + 0.29, 'titulo_metal', -10, r=0.9)  # la tapa le cae en el gorro
ef(cae6 + 0.33, 'tapa', -8, 0.88, 1.55, r=1.1, sale=0.2)
ef(E['otro'] - 0.3, 'aire', -14, r=1.2)
ef(E['otro'] - 0.1, 'golpes_reja', -10, 0, 0.16, r=1.2)
ef(E['otro'] - 0.16, 'resorte_c', -20, r=1.5, lado=0.5)
poner(E['otro'] + 0.1, pop(230, 680, 0.1), -14)
ef(E['otro'] + 0.07, 'titulo_metal', -24, r=1.35)
ef(E['trae'], 'papel', -14, 0.6, 0.95, r=1.35)
t = E['trae'] + 0.02 + np.pi / 2 / 21
while t < E['ladra'] - 0.22:  # el rastreador
	poner(t - 0.02, pit(2600, 0.04), -17)
	t += 2 * np.pi / 21
ef(E['trae'] + 0.1, 'silbido_baja', -18, 0.3, 0.6, r=1.4)
ef(E['trae'] + 0.33, 'pin', -9, r=0.9)
ef(E['trae'] + 0.335, 'golpes_reja', -13, 0, 0.2, r=1.4)
ef(E['ladra'] - 0.32, 'whoosh_high', -19)
poner(E['ladra'] - 0.36, patitas(0.5), -10, [0.9, 0.3])
ef(E['ladra'] - 0.4, 'luz', -15, 0, 0.2, r=1.2, lado=0.7)
pasos(PIES['paz'], 'corre_calle', (0.32, 0.82, 1.33), -15, lados=(0.9, 0.4))
for t, r, db in ((E['ladra'], 1.24, -5), (E['ladra'] + 0.2, 1.3, -13), (E['ladra'] + 0.86, 1.2, -13), (E['ladra'] + 1.06, 1.27, -13)):  # Galleta lo encontró
	ef(t - 0.012, 'perro2', db, 1.12, 1.36, r=r, lado=0.2, sale=0.08, pista=GOLPES)
ef(E['ladra'] + 0.15, 'casillero', -13, 0.1, 0.45, r=1.6)
ef(E['hola'] - 0.02, 'tapa', -13, 0, 0.35, r=1.25, sale=0.15)
ef(E['hola'] + 0.02, 'resorte_t', -20, r=1.4)

# ---------------------------------------------------------------- 7 · los números
ef(E['c7'] - 0.06, 'whoosh_mid', -15, r=1.1)
poner(E['nuevemil'] - 0.1, pop(300, 850, 0.1), -12, -0.4)
t = E['nuevemil'] + 0.25
i = 0
while t < E['mil']:  # se revientan los globos
	poner(t, globo(azar.uniform(0.8, 1.5)), -11 + azar.uniform(-2.5, 1), azar.uniform(-0.1, 0.8), GOLPES)
	t += 0.5 / 7
	i += 1
ef(E['mil'] + 0.09, 'golpe_seco', -9, lado=0.4)
ef(E['mil'] + 0.1, 'resorte_t', -18, r=1.2, lado=0.4)
ef(E['dinamarca'] - 0.18, 'aire', -17, r=0.9, lado=[0.4, 0.6])
ef(E['dinamarca'] + 0.02, 'tela', -21, 0.0, 0.5, r=1.4)
ef(E['cero'] - 0.27, 'silbido_baja', -13, 0.15, 0.6, r=1.5)
t = E['cero'] + 0.02
ef(t - 0.01, 'golpe_bajo', -3, r=0.9, pista=GOLPES)
ef(t - 0.005, 'titulo_metal', -9, r=1.1, pista=GOLPES)
ef(t, 'gente_confeti', -9, sale=0.3)
ef(t - 0.1, 'vitoreo', -14, 0.1, 1.2, sale=0.5)
ef(t + 0.02, 'fiesta', -15, sale=0.2)
ef(t + 0.25, 'golpe_seco', -15, lado=-0.3)
ef(t + 0.39, 'resorte_t', -18, r=1.35, lado=0.4)

# ---------------------------------------------------------------- 8 · la llamada
ef(E['c8'] - 0.01, 'telefono', -4, 0.0, 0.62, sale=0.12, lado=-0.3)
ef(E['llamada'] - 0.07, 'cuelga', -8, 0.02, 0.2, r=1.1, lado=-0.3)
ef(E['llamada'] + 0.23, 'latigo2', -14)
poner(E['llamada'] + 0.43, pop(280, 800, 0.11), -12)
ef(E['finLlamada'] + 0.08, 'latigo2', -15, r=0.9)
for i, e in enumerate(('uno', 'dos', 'tres', 'cuatro')):  # le va dictando la clave
	poner(E[e] + 0.05, pit(TECLAS[i + 1][0], 0.13, TECLAS[i + 1][1]), -15)
	ef(E[e] + 0.0, 'aire', -19, r=1.15 + 0.1 * i)
	poner(E[e] + 0.33, tic(1700 + 150 * i, 0.03), -14, -0.3)
ef(E['claveLista'] + 0.0, 'risita', -12, r=0.8, lado=-0.2, filtro='highpass=f=380,lowpass=f=3300')
poner(E['entraCuenta'], pit(1250, 0.07), -17)  # abre la cuenta…
ef(E['entraCuenta'] + 0.05, 'latigo', -11, 0.1, 0.75, r=1.4)  # …y la vacía
ef(E['entraCuenta'] + 0.06, 'monedas', -9, 0.12, 0.84, r=1.35)
ef(E['entraCuenta'] + 0.07, 'apaga', -14, 0.1, 1.3, r=[2.4, 1.2], sale=0.2)
ef(E['entraCuenta'] + 0.2, 'monedas2', -13, r=1.2, lado=0.4)
ef(E['robaron'] - 0.12, 'cuelga', -12, 0.72, 0.88, r=0.95, lado=-0.4)  # suelta la bocina
poner(E['robaron'] + 0.3, linea_muerta(E['c9'] - E['robaron'] - 0.32), -25, -0.5)
ef(E['grito2'] + 0.02, 'drama', -14, 0, 0.7, sale=0.4, pista=GOLPES)
ef(E['grito2'] + 0.05, 'voltea', -16)
ef(E['grito2'] + 0.3, 'reloj_voltea', -11, 0.28, 0.45)
ef(E['grito2'] + 0.31, 'no', -17, 0, 0.36)

# ---------------------------------------------------------------- 9 · cierre
ef(E['c9'] - 0.22, 'latigo2', -19, r=1.3)
ef(E['tellama'] - 0.14, 'resorte_c', -13, r=1.1, lado=0.4)
poner(E['tellama'] - 0.12, pop(260, 820, 0.11), -10, 0.4)
x = sonido('vibra')
g = np.clip(np.sin(2 * np.pi * 1.35 * np.arange(int(1.1 * SR)) / SR) * 4 + 1.5, 0, 1)
poner(E['tellama'] - 0.02, bordes(x[:len(g)] * g, 0.02, 0.05), -11, 0.4)
ef(E['ti'] - 0.05, 'aire', -16, r=1.2)
ef(E['nunca'] - 0.06, 'cerradura', -7, r=1.0, lado=0.4)
ef(E['nunca'] - 0.03, 'porton', -14, r=1.7, lado=0.4)
for i in range(3):
	ef(E['nunca'] + 0.18 + 0.2 * i, 'aire', -21, 0.08, 0.26, r=1.5, lado=(-0.3, 0.3)[i % 2])
ef(E['tuclave'] + 0.045, 'sello', -11, 0, 0.6, pista=GOLPES)
ef(E['yate'] - 0.06, 'latigo2', -19, r=1.2)
t = E['comenta']
poner(t - 0.05, pop(300, 1000, 0.12), -8)
ef(t - 0.02, 'campanita', -13)
ef(t + 0.02, 'aplauso', -17, 0.05, 1.0, sale=0.4)
ef(t + 0.5, 'whoosh_mid', -13, r=0.95)

# ---------------------------------------------------------------- marcador y rótulos
for i, t in enumerate(PUNTOS):  # sube Pipo con su cartel y cambia el número
	bajito = (0, -6, -5, 0, 0)[i]
	ef(t - 0.02, 'resorte_t', -17 + bajito, r=1.5, lado=-0.6)
	ef(t + 0.11, 'reloj_voltea', -7 + bajito, 0.29, 0.45, r=1.1)
	ef(t + 0.13, 'campanita', -12 + bajito, 0, 0.5, r=1 + 0.06 * i)
	if i != 1:
		ef(t + 0.1, 'aplauso2', -18, 0, 0.6, lado=-0.3)
for t in (E['paso1'] + 0.25, E['paso2'] + 0.25, E['paso3'] + 0.25, E['c5'] + 0.15, E['escondo'] + 0.1):
	poner(t, tic(1900, 0.025), -19)
for t in (E['cola'] + 0.12, E['hoy'] + 0.4, E['paso1'] + 0.45, E['billetes'] + 0.1, E['policia'] + 0.22, E['nopuedo'] + 0.1, E['llamada'] + 0.2):  # sale el nombre de cada personaje
	poner(t, pop(380, 1050, 0.07, 0.1), -20)

# ---------------------------------------------------------------- voces
voz = {}
for q in 'MTGCKPD':
	a = cargar(os.path.join(BASE, f'voz_{q}.wav'), 1, 'highpass=f=80')
	voz[q] = np.pad(a, (0, max(0, N - len(a))))[:N]
for l in T['lineas']:  # todas las líneas al mismo volumen
	i, j = int((l['inicio'] - 0.03) * SR), int((l['fin'] + 0.05) * SR)
	x = voz[l['q']][max(0, i):j]
	h = 480
	e = (x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)
	rms = np.sqrt(e[e > e.max() * 10 ** -3].mean())
	extra = {'llamada': -4, 'robaron': 1, 'asalto': 1, 'camisa': 0.5, 'escondo': 0.5}.get(l['id'], 0)
	x *= 10 ** ((-19 + extra) / 20) / rms
	sube = np.zeros(len(x))  # las palabras que salieron muy bajitas se levantan un poco
	for p in T['palabras']:
		if p['linea'] != T['lineas'].index(l):
			continue
		p0, p1 = int(p['inicio'] * SR) - max(0, i), int(max(p['fin'], p['inicio'] + 0.06) * SR) - max(0, i)
		falta = -19 + extra - 2.5 - 10 * np.log10((x[max(0, p0):p1] ** 2).mean() + 1e-12)
		sube[max(0, p0 - 960):p1] = np.maximum(sube[max(0, p0 - 960):p1], np.clip(falta, 0, 4.5))
	x *= (10 ** (suavizar(sube, 1920) / 20)).astype(np.float32)
V = filtrar(sum(voz[q] for q in 'MTGCKPD'), 'acompressor=threshold=-23dB:ratio=2.6:attack=5:release=110:makeup=1.6,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2,alimiter=limit=0.89')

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
quiero = np.where(habla, REF - 14, REF - 7.5)
ganancia = np.clip(quiero - mdb, -16, 12)
ganancia = np.where(mdb < -48, np.minimum(ganancia, 6), ganancia)
for t0, t1 in ((E['c9'] - 0.2, E['ladron'] + 0.75),):  # la moraleja se tiene que entender
	ganancia[int(t0 * 100):int(t1 * 100)] -= 5
for t0, t1, lo in ((E['cae'], E['cae'] + 0.25, -7), (E['cola'] - 0.06, E['cola'] + 0.06, -8), (E['pum'], E['pum'] + 0.35, -4), (E['cero'] + 0.02, E['cero'] + 0.5, -5), (E['cero'] + 0.5, E['c8'], -8), (E['robaron'] - 0.05, E['robaron'] + 0.2, -9), (E['agarra'] + 0.45, E['uy'], -7), (E['comenta'] + 0.25, E['comenta'] + 0.62, -7)):  # aquí manda la banda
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
baja_ef = por_muestra(np.where(habla, 10 ** (-4.5 / 20), 1.0))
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
