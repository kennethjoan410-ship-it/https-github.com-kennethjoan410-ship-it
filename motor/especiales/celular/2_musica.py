"""La música de «No deslices»: electrónica, hecha nota por nota con código, y cada cambio cae en el segundo exacto de la escena.
	python3 -B 2_musica.py      (lee tiempos.json y eventos.json, escribe musica.wav)
"""
import json, os, subprocess
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.abspath(os.path.join(AQUI, '../../public/reel/celular'))
SR = 48000
azar = np.random.default_rng(7)
T = json.load(open(f'{BASE}/tiempos.json'))
E = json.load(open(f'{BASE}/eventos.json'))
P = E['partes']
FIN = T['duracion']
N = int(round(FIN * SR))
TOTAL = N + 3 * SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
L = {l['id']: l for l in T['lineas']}


def pal(linea, que, cual=0):
	k = [i for i, l in enumerate(T['lineas']) if l['id'] == linea][0]
	limpia = lambda s: ''.join(c for c in s.lower().translate(str.maketrans('áéíóúü', 'aeiouu')) if c.isalnum() or c == 'ñ')
	ps = [p for p in T['palabras'] if p['linea'] == k and limpia(p['texto']) == que]
	return ps[cual]['inicio']


# ---------------------------------------------------------------- piezas
BUS = {k: np.zeros((TOTAL, 2), np.float32) for k in ('bateria', 'bajo', 'arpa', 'colchon', 'guia', 'aire')}
bombos = []


def suma(bus, t, y, db=0.0, lado=0.0):
	i = int(round(t * SR))
	if i < 0:
		y, i = y[-i:], 0
	y = y[:TOTAL - i]
	g = 10 ** (db / 20)
	if y.ndim == 2:
		BUS[bus][i:i + len(y)] += (y * g).astype(np.float32)
	else:
		a = (lado + 1) * np.pi / 4
		BUS[bus][i:i + len(y)] += (np.stack([y * np.cos(a), y * np.sin(a)], 1) * g * 1.414).astype(np.float32)


def filtro(x, f, tipo='low', orden=2):
	return sosfilt(butter(orden, np.clip(np.atleast_1d(f) / (SR / 2), 1e-4, 0.99) if np.ndim(f) else min(0.99, f / (SR / 2)), tipo, output='sos'), x, axis=0)


def onda(f, n, forma='sierra', fase=None):
	"""sierra o cuadrada sin ruiditos raros en los agudos; f puede ser una curva"""
	f = np.broadcast_to(np.asarray(f, float), (n,))
	d = f / SR
	ph = ((azar.random() if fase is None else fase) + np.cumsum(d)) % 1.0

	def blep(p):
		y = np.zeros(n)
		a = p < d
		u = p[a] / d[a]
		y[a] = u + u - u * u - 1
		b = p > 1 - d
		u = (p[b] - 1) / d[b]
		y[b] = u * u + u + u + 1
		return y

	y = 2 * ph - 1 - blep(ph)
	if forma == 'cuadrada':
		q = (ph + 0.5) % 1.0
		y = y - (2 * q - 1 - blep(q))
	return y


def apaga(n, ataque=0.003, cae=0.2, sosten=0.0, suelta=0.02):
	u = np.arange(n) / SR
	e = np.minimum(1, u / ataque) * (sosten + (1 - sosten) * np.exp(-u / cae))
	r = int(suelta * SR)
	e[-r:] *= np.linspace(1, 0, min(r, n))[-min(r, n):]
	return e


memoria = {}


def nota(m, dur, forma='sierra', claro=5200, oscuro=500, abre=0.12, cae=0.25, sosten=0.0, ataque=0.003, voces=1, desafina=0.0, clave=None):
	"""una nota con filtro que se abre y se cierra"""
	k = (m, round(dur, 3), forma, claro, oscuro, abre, cae, sosten, ataque, voces, desafina, clave)
	if k not in memoria:
		n = int(dur * SR)
		y = sum(onda(hz(m + desafina * (i - (voces - 1) / 2)), n, forma) for i in range(voces)) / voces ** 0.6
		u = np.arange(n) / SR
		a, b = filtro(y, min(claro, 15000)), filtro(y, oscuro)
		y = b + (a - b) * np.exp(-u / abre)
		memoria[k] = (y * apaga(n, ataque, cae, sosten)).astype(np.float32)
	return memoria[k]


def bombo(fuerte=1.0):
	n = int(0.42 * SR)
	u = np.arange(n) / SR
	f = 46 + 150 * np.exp(-u / 0.028)
	y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.13)
	y += 0.35 * filtro(azar.standard_normal(n), 2500, 'high') * np.exp(-u / 0.004)
	return np.tanh(y * 1.7 * fuerte) * np.minimum(1, (n - np.arange(n)) / 900)


def palma():
	n = int(0.32 * SR)
	u = np.arange(n) / SR
	r = filtro(azar.standard_normal((n, 2)), [900, 7800], 'band')
	e = sum(np.where(u >= d, np.exp(-(u - d) / 0.008), 0) for d in (0, 0.011, 0.023)) * 0.7 + np.where(u >= 0.03, np.exp(-(u - 0.03) / 0.075), 0)
	return r * e[:, None] * 0.8


def caja():
	n = int(0.24 * SR)
	u = np.arange(n) / SR
	y = filtro(azar.standard_normal(n), [1200, 9500], 'band') * np.exp(-u / 0.06) + 0.7 * np.sin(2 * np.pi * np.cumsum(185 + 90 * np.exp(-u / 0.012)) / SR) * np.exp(-u / 0.05)
	return y


def plato(d=0.03):
	n = int((d * 6 + 0.02) * SR)
	u = np.arange(n) / SR
	return filtro(azar.standard_normal(n), 7600, 'high', 4) * np.exp(-u / d) * 0.6


def golpazo(d=2.2, f0=96, f1=30):
	"""golpe de cine: grave que se hunde, más un plato"""
	n = int(d * SR)
	u = np.arange(n) / SR
	y = np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-u / 0.12)) / SR)) * np.exp(-u / (d * 0.26))
	r = filtro(azar.standard_normal((n, 2)), [300, 9000], 'band') * (np.exp(-u / 0.05) * 0.5 + np.exp(-u / 0.55) * 0.16)[:, None]
	return np.stack([y, y], 1) * 0.9 + r


def sube(d, f0=300, f1=9000, tono=None):
	"""aire que va subiendo hasta el golpe"""
	n = int(d * SR)
	k = np.linspace(0, 1, n)
	r = azar.standard_normal((n, 2))
	cortes = np.geomspace(f0, f1, 7)
	capas = np.stack([filtro(r, [c * 0.6, min(c * 1.7, 20000)], 'band') for c in cortes])
	x = k * 6
	y = sum(capas[i] * np.clip(1 - np.abs(x - i), 0, 1)[:, None] for i in range(7)) * (k ** 2.2)[:, None]
	if tono:
		s = onda(hz(tono) * 2 ** (k * 1.0), n) + onda(hz(tono) * 2 ** (k * 1.0) * 1.006, n)
		y = y + (filtro(s, 3500) * k ** 1.6 * 0.22 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(6 + 16 * k) / SR))))[:, None]
	return y * np.minimum(1, (n - np.arange(n)) / 500)[:, None]


def campana(m, d=1.4, brillo=2.2):
	n = int(d * SR)
	u = np.arange(n) / SR
	f = hz(m)
	return np.sin(2 * np.pi * f * u + brillo * np.exp(-u / 0.18) * np.sin(2 * np.pi * f * 3.51 * u)) * np.exp(-u / (d * 0.24)) * np.minimum(1, u / 0.002)


def acorde(t, ms, d, db, claro=2600, ataque=0.12, suelta=0.35, bus='colchon'):
	"""colchón ancho: cada nota lleva cuatro sierras apenas desafinadas, repartidas en los dos oídos"""
	n = int((d + suelta) * SR)
	u = np.arange(n) / SR
	y = np.zeros((n, 2))
	for m in ms:
		for j, c in enumerate((-0.11, -0.04, 0.05, 0.12)):
			y[:, j % 2] += onda(hz(m + c), n) * (0.75 if m < 52 else 1)
	y = filtro(y, claro) * (0.86 + 0.14 * np.sin(2 * np.pi * 0.7 * u + 1))[:, None]
	e = np.minimum(1, u / ataque) * np.where(u > d, np.exp(-(u - d) / (suelta * 0.35)), 1) * np.minimum(1, (n - np.arange(n)) / 900)
	suma(bus, t, y * e[:, None] / len(ms) ** 0.6 * 0.3, db)


def coro(t, ms, d, db):
	"""«aaah» de ángeles"""
	n = int((d + 0.5) * SR)
	u = np.arange(n) / SR
	y = np.zeros((n, 2))
	for m in ms:
		for j in range(4):
			y[:, j % 2] += onda(hz(m + (j - 1.5) * 0.07) * (1 + 0.006 * np.sin(2 * np.pi * (5.2 + 0.4 * j) * u + j)), n)
	y = sum(filtro(y, [f * 0.86, f * 1.16], 'band') * g for f, g in ((740, 1.0), (1180, 0.7), (2850, 0.35))) + filtro(y, 420) * 0.35
	e = np.minimum(1, u / 0.09) * np.where(u > d, np.exp(-(u - d) / 0.16), 1) * np.minimum(1, (n - np.arange(n)) / 900)
	suma('colchon', t, y * e[:, None] / len(ms) ** 0.6 * 0.5, db)


def pulsos(a, b, bpm=128):
	"""los pulsos entre dos cortes, estirados un poquito para que el corte caiga justo"""
	n = max(1, round((b - a) * bpm / 60))
	return [a + (b - a) * i / n for i in range(n + 1)]


def tum(t, db=0.0):
	bombos.append(t)
	suma('bateria', t, bombo(), db - 3)


def bajo(t, m, d, db=0.0, claro=1500):
	suma('bajo', t, nota(m, d, claro=claro, oscuro=190, abre=0.09, cae=0.4, sosten=0.35, voces=2, desafina=0.09), db - 9)
	n = int(d * SR)
	suma('bajo', t, np.sin(2 * np.pi * hz(m) * np.arange(n) / SR) * apaga(n, 0.004, 0.4, 0.5), db - 7)


def pica(t, m, d=0.24, db=0.0, lado=0.0, claro=5200, forma='sierra', oscuro=480, abre=0.09):
	suma('arpa', t, nota(m, d, forma, claro=claro, oscuro=oscuro, abre=abre, cae=0.13), db - 15, lado)


def golpe_acorde(t, ms, d=0.2, db=0.0, claro=6500):
	for i, m in enumerate(ms):
		suma('guia', t, nota(m, d, claro=claro, oscuro=700, abre=0.08, cae=0.16, voces=3, desafina=0.13, clave=i), db - 15, (i % 3 - 1) * 0.5)


# ---------------------------------------------------------------- la canción, escena por escena
A, C_, B_, CH, VO, O_, PO, IN, LE, AZ, ON, OT = (P[k][0] for k in ('orilla', 'caida', 'bocina', 'chip', 'veOro', 'oro', 'pobre', 'inclina', 'lente', 'azotea', 'onda', 'otro'))
SENAL = [76, 81, 84, 83, 76, 79, 81, None]  # la melodía del reel: ocho notitas que parecen una señal


def suspenso(a, b, desde=0.0, hasta=1.0, db=0.0):
	"""corazón que late y notitas apagadas que se van abriendo"""
	q = pulsos(a, b)
	for i, t in enumerate(q[:-1]):
		d = q[i + 1] - t
		k = desde + (hasta - desde) * i / max(1, len(q) - 2)
		if i % 2 == 0:
			tum(t, -6 + db)
			tum(t + d * 0.5, -10 + db)
		for j in range(4):
			bajo_m = 45 if (i * 4 + j) % 8 not in (3, 6) else 48
			suma('bajo', t + d * j / 4, nota(bajo_m, d * 0.24, claro=350 + 1500 * k, oscuro=160, abre=0.05, cae=0.09), -13 + db + (2 if j == 0 else 0))
			m = SENAL[(i * 4 + j) % 8]
			if m:
				pica(t + d * j / 4, m, 0.2, -9 + 6 * k + db, 0.6 * (-1) ** j, 900 + 3600 * k)


tCi, tM, tEx, tNc = pal('colgado', 'esa'), L['mensaje']['inicio'] - 0.3, L['ex']['inicio'], pal('ex', 'no')
nos = [pal('ex', 'no', i) for i in range(1, 5)]
# 1. colgado
suma('aire', 0.0, golpazo(1.6, 80, 34), -13)
golpe_acorde(0.0, [57, 60, 64, 69], 0.3, -4)
suspenso(0.0, tCi, 0.12, 0.75)
acorde(0.0, [45, 52, 57], tCi - 0.1, -13, 700, 0.6)
# 2. se prende la ciudad
suma('aire', tCi - 1.1, sube(1.1, 300, 7000, 57), -14)
suma('aire', tCi, golpazo(2.6), -7)
q = pulsos(tCi, tM, 128)
cad = [[41, 53, 57, 60, 64, 67], [43, 55, 59, 62, 67, 69], [45, 57, 60, 64, 67, 71], [45, 57, 60, 64, 69, 72]]
mitad = max(1, (len(q) - 1) / 3)
for i in range(len(q) - 1):
	c = cad[min(3, int(i / mitad))]
	d = q[i + 1] - q[i]
	if i == 0 or int(i / mitad) != int((i - 1) / mitad):
		j = next((k for k in range(i + 1, len(q)) if int(k / mitad) != int(i / mitad)), len(q) - 1)
		acorde(q[i], c, q[j] - q[i], -5, 4200, 0.03, 0.25)
		bajo(q[i], c[0], q[j] - q[i], -1, 900)
	if i % 2 == 0:
		tum(q[i], -1)
	else:
		suma('bateria', q[i], palma(), -11)
	for j in range(4):
		pica(q[i] + d * j / 4, [c[2], c[3], c[4], c[5]][j] + 24, 0.3, 0, 0.7 * (-1) ** j, 7000)
		suma('bateria', q[i] + d * j / 4, plato(0.02), -23 + 3 * (j == 2), 0.3)
# 3. el mensaje: la música se apaga como cinta y queda el silencio incómodo
n = int(0.5 * SR)
k = np.linspace(0, 1, n)
suma('guia', tM, filtro(onda(hz(57) * 2 ** (-2.2 * k ** 1.5), n) + onda(hz(64) * 2 ** (-2.2 * k ** 1.5), n), 1800) * (1 - k) ** 0.8, -21)
q = pulsos(tM + 0.6, tEx - 0.05, 128)
for i, t in enumerate(q[:-1]):
	pica(t, [57, 64][i % 2], 0.16, -3, 0.2, 1500, 'cuadrada')
q = pulsos(tEx, tNc, 128)
for i, t in enumerate(q[:-1]):
	pica(t, [57, 64, 60, 64][i % 4], 0.14, -2, -0.2, 1900, 'cuadrada')
# 4. ¡no, no, no, no!
golpe_acorde(tNc, [57, 60, 64, 69], 0.32, 1)
suma('aire', tNc, golpazo(0.9, 90, 40), -14)
tum(tNc)
q = pulsos(tNc, nos[0], 176)
for i, t in enumerate(q[1:-1]):
	bajo(t, 45, 0.12, -5, 1200)
for i, t in enumerate(nos):
	golpe_acorde(t, [m + i for m in (57, 60, 64, 69)], 0.16, -3 + 0.5 * i)
	bajo(t, 33 + i, 0.16, -3)
	tum(t)
	suma('bateria', t, caja(), -15)
# 5. se cae
suma('aire', nos[-1] + 0.1, sube(max(0.3, C_ - nos[-1] - 0.1), 400, 5000), -16)
d = B_ - C_
n = int(d * SR)
k = np.linspace(0, 1, n)
for j, m in enumerate((81, 69, 57)):
	s = onda(hz(m) * 2 ** (-2.0 * k), n) + onda(hz(m + 0.12) * 2 ** (-2.0 * k), n)
	suma('guia', C_, filtro(s, 2600) * (0.5 + 0.5 * k) * np.minimum(1, (n - np.arange(n)) / 600) * 0.5, -17 - 2 * j, (j - 1) * 0.6)
suma('aire', C_, sube(d, 200, 9500), -10)
golpes = np.cumsum([0] + [d * 0.16 * 0.86 ** i for i in range(40)])
for i, g in enumerate(golpes[golpes < d - 0.05]):
	n2 = int(0.2 * SR)
	u = np.arange(n2) / SR
	suma('bateria', C_ + g, np.sin(2 * np.pi * np.cumsum((130 - 3 * i) * (1 + np.exp(-u / 0.03))) / SR) * np.exp(-u / 0.07), -12 + 5 * g / d, 0.5 * (-1) ** i)
# 6. la bocina: aquí revienta la canción
suma('aire', B_, golpazo(2.4, 120, 32), -4)
q = pulsos(B_, CH - 0.02, 128)
RIFF = {0: 33, 3: 33, 6: 36, 8: 38, 11: 40, 14: 43}
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	tum(t)
	if i % 2:
		suma('bateria', t, palma(), -8)
	suma('bateria', t + d / 2, plato(0.06), -17, -0.25)
	for j in range(4):
		s = (i * 4 + j) % 16
		if j % 2 or i > 3:
			suma('bateria', t + d * j / 4, plato(0.016), -24, 0.35)
		if s in RIFF:
			bajo(t + d * j / 4, RIFF[s], d * 0.46, 0, 2300)
		if s in (2, 5, 10, 13):
			golpe_acorde(t + d * j / 4, [57, 60, 64, 67] if s < 8 else [55, 59, 62, 67], 0.14, -5, 5200)
	if i >= 4:
		for j in range(4):
			m = SENAL[(i * 4 + j) % 8]
			if m:
				pica(t + d * j / 4, m, 0.22, 0, 0.6 * (-1) ** j, 6000)
for i, t in enumerate(E['ays']):
	golpe_acorde(t, [m + 2 * i for m in (69, 72, 76, 81)], 0.18, -1)
ult = E['ays'][-1]
suma('aire', ult, sube(max(0.2, CH - ult), 500, 11000, 69), -9)
# 7. el chip: a oscuras, y las luces se van prendiendo
cae0, tY, tF = L['chip']['inicio'] - 0.08, pal('chip', 'tiene') - 0.12, L['chip']['fin']
suma('aire', cae0, golpazo(2.0, 84, 36), -10)
q = pulsos(cae0, tY, 128)
ac = [[38, 53, 57, 60, 64], [43, 53, 59, 62, 64], [36, 52, 55, 59, 62]]
tercio = max(1, (len(q) - 1) / 3)
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	z = min(2, int(i / tercio))
	c = ac[z]
	if i == 0 or z != min(2, int((i - 1) / tercio)):
		j = next((k for k in range(i + 1, len(q)) if min(2, int(k / tercio)) != z), len(q) - 1)
		acorde(t, c, q[j] - t, -7, 2600, 0.05)
		bajo(t, c[0], q[j] - t, -3, 700)
	if i % 4 == 0:
		tum(t, -3)
	if i % 4 == 2:
		suma('bateria', t, palma(), -14)
	for j in range(4):
		pica(t + d * j / 4, [c[1], c[3], c[4], c[2], c[4], c[3]][(i * 4 + j) % 6] + 24, 0.34, 1, 0.8 * np.sin(i * 1.3 + j), 7600)
		suma('bateria', t + d * j / 4, plato(0.012), -27, 0.3)
	if i % 2 == 0:
		suma('arpa', t, campana([88, 91, 86, 95][(i // 2) % 4], 1.2), -24, -0.4)
# 8. miles de millones: todo va subiendo con los números
tope = tF - 0.25
q = pulsos(tY, tope, 128)
acorde(tY, [40, 52, 56, 59, 62], tope - tY, -7, 5200, 0.6, 0.1)
suma('aire', tY, sube(tope - tY, 250, 11000, 64), -9)
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	k = i / max(1, len(q) - 2)
	tum(t, -2)
	for j in range(4):
		bajo(t + d * j / 4, 40, d * 0.22, -5, 900 + 2600 * k)
		pica(t + d * j / 4, [76, 80, 83, 86][j] + (12 if k > 0.5 else 0), 0.2, 1 + 2 * k, 0.8 * (-1) ** j, 5200 + 5000 * k)
	for j in range(2 if k < 0.5 else 4):
		suma('bateria', t + d * j / (2 if k < 0.5 else 4), caja(), -20 + 8 * k)
suma('aire', tope, golpazo(1.6, 110, 34), -7)
golpe_acorde(tope, [57, 61, 64, 69, 76], 0.5, 1)
# 9. ¿eso es oro?: coro de ángeles
coro(VO + 0.02, [57, 61, 64, 69, 73], O_ - VO - 0.12, -5)
for i, m in enumerate((81, 85, 88, 93, 97, 100, 105)):
	suma('arpa', VO + 0.12 + 0.055 * i, campana(m, 1.1, 1.4), -21 + 0.5 * i, -0.6 + 0.2 * i)
suma('aire', O_ - 0.42, sube(0.42, 600, 9000), -13)
# 10. el resbaladero de oro
suma('aire', O_, golpazo(1.6, 110, 36), -7)
q = pulsos(O_, PO, 132)
ac = [[45, 57, 61, 64, 69], [40, 56, 59, 64, 68], [42, 57, 61, 66, 69], [38, 57, 62, 66, 69]]
MEL = [81, 85, 88, 85, 83, 88, 92, 88, 85, 90, 93, 90, 86, 90, 93, 98]
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	z = min(3, int(i * 4 / (len(q) - 1)))
	c = ac[z]
	tum(t)
	if i % 2:
		suma('bateria', t, palma(), -8)
	suma('bateria', t + d / 2, plato(0.06), -16, -0.25)
	if i == 0 or z != min(3, int((i - 1) * 4 / (len(q) - 1))):
		j = next((k for k in range(i + 1, len(q)) if min(3, int(k * 4 / (len(q) - 1))) != z), len(q) - 1)
		acorde(t, c[1:], q[j] - t, -5, 5600, 0.01, 0.08)
	for j in range(4):
		bajo(t + d * j / 4, c[0] - 12 * (c[0] > 41) + (12 if j == 2 else 0), d * 0.22, -1 if j else 0, 2400)
		m = MEL[(z * 4 + j) % 16]
		suma('guia', t + d * j / 4, nota(m, 0.2, 'cuadrada', claro=7500, oscuro=900, abre=0.1, cae=0.16, voces=2, desafina=0.1), -17, 0.35 * (-1) ** j)
# 11. pobre: silencio, y una trompeta que se ríe de Wilfi
suma('aire', PO, golpazo(1.2, 70, 34), -10)
tPo, tPf, tMi = L['pobre']['inicio'], L['pobre']['fin'], L['miligramos']['inicio']
for i, t in enumerate(pulsos(PO + 0.45, tPo - 0.25, 100)[:-1]):
	pica(t, [57, 61, 64, 61][i % 4], 0.18, -5, 0.3 * (-1) ** i, 1700, 'cuadrada')
hueco = IN - tPf
notas = [(64, 0.2), (63, 0.2), (62, 0.2), (61, 0.62)] if hueco > 1.1 else [(63, 0.24), (62, max(0.35, hueco - 0.3))]
t = tPf + 0.04
for i, (m, d) in enumerate(notas):
	n = int(d * SR)
	u = np.arange(n) / SR
	larga = i == len(notas) - 1
	f = hz(m) * (1 + 0.012 * larga * np.sin(2 * np.pi * 5.6 * u)) * 2 ** (-0.9 * larga * (u / d) ** 3 / 12)
	s = onda(f, n)
	gua = 0.5 - 0.5 * np.cos(2 * np.pi * np.minimum(1, u / min(d, 0.34)) * (1 if not larga else 0.62))  # el «gua» de la sordina
	y = filtro(s, 520) * 0.7 + filtro(s, [600, 1900], 'band') * gua * 1.3
	suma('guia', t, y * apaga(n, 0.02, 9, 1, 0.07), -13)
	t += d + 0.015
# 12. inclina: todo se resbala de un lado a otro
suma('aire', IN, sube(0.28, 500, 6000), -14)
ti = [L['inclina']['inicio'], pal('inclina', 'no'), pal('inclina', 'que'), LE - 0.3]
nudos = [(IN, 0), (ti[0] - 0.05, 4), (ti[1] + 0.1, -5), (ti[2] + 0.12, 6), (LE, 13)]
q = pulsos(IN + 0.02, LE, 138)
curva = lambda t: np.interp(t, [a for a, _ in nudos], [b for _, b in nudos])
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	tum(t, -1)
	if i % 2:
		suma('bateria', t, caja(), -9)
	for j in range(4):
		suma('bateria', t + d * j / 4, plato(0.018), -22, 0.35 * (-1) ** j)
	for j in range(2):
		a, b = t + d * j / 2, t + d * (j + 0.9) / 2
		n = int((b - a) * SR)
		f = hz(33 + curva(np.linspace(a, b, n)))
		s = onda(f, n) + onda(f * 1.008, n)
		suma('bajo', a, (filtro(s, 1500) * 0.6 + 0.9 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * apaga(n, 0.004, 0.5, 0.5), -10)
n = int((LE - IN) * SR)
f = hz(69 + curva(IN + np.arange(n) / SR))
s = sum(onda(f * r, n) for r in (1, 1.006, 1.5, 1.507))
suma('guia', IN, filtro(s, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * 9.2 * np.arange(n) / SR)) * np.minimum(1, np.arange(n) / 2000) * np.minimum(1, (n - np.arange(n)) / 900), -22)
# 13. la cámara
t0, tQ = L['veo']['inicio'], pal('veo', 'que')
suma('aire', LE, sube(max(0.2, t0 - 0.03 - LE), 400, 10000, 69), -11)
suma('aire', t0 - 0.03, golpazo(1.4, 88, 38), -8)
golpe_acorde(t0 - 0.03, [60, 64, 67, 71], 0.4, 0)
q = pulsos(t0 + 0.45, AZ, 116)
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	bajo(t, [36, 43, 40, 43][i % 4], 0.15, -4, 700)
	pica(t + d / 2, [64, 67, 71, 67][i % 4], 0.15, -1, 0.4, 2300, 'cuadrada')
	pica(t + d / 2, [60, 64, 67, 64][i % 4], 0.15, -2, -0.4, 2300, 'cuadrada')
	suma('bateria', t + d / 2, plato(0.014), -24, 0.2)
acorde(t0 + 0.3, [48, 55, 59, 64], AZ - t0 - 0.4, -16, 1200, 0.4)
# 14. la azotea: el plan, cada vez más grande
tMa, tRa, tFs = pal('salir', 'mandame'), pal('salir', 'rapido'), L['salir']['fin']
suma('aire', AZ, golpazo(1.8), -9)
q = pulsos(AZ, tFs + 0.12, 128)
ac = [[45, 57, 60, 64, 69], [41, 57, 60, 65, 69], [36, 55, 60, 64, 67], [43, 55, 59, 62, 67], [40, 56, 59, 64, 68]]
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	k = i / max(1, len(q) - 2)
	z = min(4, int(i / 2))
	c = ac[z]
	if i % 2 == 0:
		acorde(t, c, min(q[min(len(q) - 1, i + 2)], tFs + 0.1) - t if z < 4 else tFs + 0.1 - t, -7 + 2 * k, 1800 + 3800 * k, 0.02, 0.06)
	if z < 4 or i % 2 == 0 or True:
		tum(t, -4 + 4 * k)
	for j in range(4):
		bajo(t + d * j / 4, c[0], d * 0.22, -5 + 3 * k, 700 + 2200 * k)
		m = SENAL[(i * 4 + j) % 8]
		if m:
			pica(t + d * j / 4, m, 0.24, -2 + 4 * k, 0.6 * (-1) ** j, 3000 + 6000 * k)
	if t >= tRa - 0.05:
		for j in range(4):
			suma('bateria', t + d * j / 4, caja(), -14 + 3 * j / 4)
	elif i % 2:
		suma('bateria', t, palma(), -12 + 3 * k)
suma('aire', tMa, sube(ON - tMa, 250, 12000, 64), -9)
# 15. la onda de radio: lo más grande de todo
suma('aire', ON, golpazo(2.6, 130, 30), -3)
q = pulsos(ON, OT, 140)
ac = [[41, 57, 60, 65, 69], [43, 59, 62, 67, 71], [45, 57, 61, 64, 69, 73]]
for i, t in enumerate(q[:-1]):
	d = q[i + 1] - t
	z = min(2, int(i * 3 / (len(q) - 1)))
	c = ac[z]
	tum(t)
	suma('bateria', t + d / 2, plato(0.07), -15, -0.25)
	if i % 2:
		suma('bateria', t, palma(), -7)
	acorde(t, c, d, -3, 7500, 0.008, 0.06)
	for j in range(4):
		bajo(t + d * j / 4, c[0], d * 0.23, 0, 3000)
		pica(t + d * j / 4, [c[2], c[3], c[4], c[3]][j] + 24, 0.22, 4, 0.8 * (-1) ** j, 10000)
		m = SENAL[(i * 4 + j) % 8]
		if m:
			suma('guia', t + d * j / 4, nota(m + (1 if z == 2 and m == 84 else 0), 0.22, 'sierra', claro=8500, oscuro=1200, abre=0.14, cae=0.2, voces=3, desafina=0.14), -13, 0.3 * (-1) ** j)
# 16. ¿otro celular?: gana… y otra vez al suspenso del principio
tO = pal('otro', 'otro')
suma('aire', OT, golpazo(2.0, 100, 32), -6)
golpe_acorde(OT, [57, 61, 64, 69, 73], 0.6, 0)
acorde(OT, [45, 57, 61, 64, 69], max(0.3, tO - OT - 0.15), -8, 3600, 0.01, 0.25)
for i, m in enumerate((81, 85, 88, 93)):
	pica(OT + 0.09 * i, m, 0.3, 2, 0.5 * (-1) ** i, 7000)
n = int(0.34 * SR)
k = np.linspace(0, 1, n)
suma('guia', tO - 0.12, filtro(onda(hz(61) * 2 ** (-1.0 * k ** 1.4), n) + onda(hz(69) * 2 ** (-1.0 * k ** 1.4), n), 1500) * (1 - k) ** 0.7, -21)
suspenso(tO + 0.12, FIN, 0.0, 0.12, -1)

# ---------------------------------------------------------------- juntar todo
for b, db in (('bajo', -2.5), ('bateria', -0.5), ('arpa', 7.0), ('guia', 5.5), ('colchon', 4.0), ('aire', 1.0)):
	BUS[b] *= 10 ** (db / 20)
baja = np.ones(TOTAL, np.float32)  # con cada bombo lo demás respira
u = np.arange(int(0.3 * SR)) / SR
hueco = 1 - 0.62 * np.exp(-u / 0.075) * np.minimum(1, u / 0.004)
for t in bombos:
	i = int(t * SR)
	m = min(len(hueco), TOTAL - i)
	if m > 0:
		baja[i:i + m] = np.minimum(baja[i:i + m], hueco[:m])
for b in ('bajo', 'arpa', 'colchon', 'guia'):
	BUS[b] *= baja[:, None]


def rebota(x, d, veces=0.42, cuantas=5):
	"""eco que va de un oído al otro"""
	y = np.zeros_like(x)
	m = int(d * SR)
	mono = filtro(x.mean(1), [350, 4200], 'band')
	for i in range(1, cuantas + 1):
		y[i * m:, i % 2] += (mono[:len(x) - i * m] * veces ** i).astype(np.float32)
	return y


def sala(x, d=1.7, claro=6500):
	n = int(d * SR)
	uu = np.arange(n) / SR
	ir = filtro(azar.standard_normal((n, 2)), [260, claro], 'band') * np.exp(-6.9 * uu / d)[:, None]
	ir = np.concatenate([np.zeros((int(0.02 * SR), 2)), ir / np.sqrt((ir ** 2).sum(0))])
	return np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1)


BUS['arpa'] += rebota(BUS['arpa'], 60 / 128 * 0.75) * 0.8
BUS['guia'] += rebota(BUS['guia'], 60 / 128 * 0.75) * 0.35
mojado = sala(BUS['arpa'] * 0.55 + BUS['guia'] * 0.4 + BUS['colchon'] * 0.35 + BUS['aire'] * 0.3 + BUS['bateria'] * 0.07)
mezcla = sum(BUS.values()) + mojado * 0.9


def arrastra(x, a, b, retraso, vuelve):
	"""mientras el dedo jala la imagen, la música se arrastra como cinta frenada; cuando la suelta, se pone al día de un jalón"""
	i, m = int(a * SR), int(b * SR)
	f = min(len(x), int((b + vuelve) * SR)) if vuelve else m
	u = np.concatenate([np.linspace(0, 1, m - i) ** 1.7, 1 - np.linspace(0, 1, f - m) ** 0.8]) * retraso * SR
	de = np.arange(i, f) - u[:f - i]
	k = np.clip(de.astype(int), 0, len(x) - 2)
	r = (de - k)[:, None]
	z = x[k] * (1 - r) + x[k + 1] * r
	z[:m - i] = z[:m - i] * 0.45 + filtro(z[:m - i], 900) * 0.7
	x[i:f] = z
	return x


J = E['jalones']
mezcla = arrastra(mezcla, J['a'], J['r'], 0.3, 0.1)
mezcla = arrastra(mezcla, J['fin'], FIN, 0.1, 0)
mezcla = filtro(mezcla, 28, 'high')
mezcla = np.tanh(mezcla * 0.9) / 0.9
mezcla /= np.abs(mezcla).max() / 0.9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', f'{BASE}/musica.wav'], input=np.ascontiguousarray(mezcla, np.float32).tobytes(), check=True)
if __name__ == '__main__':
	e = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
	print(f'música: {FIN:.2f} s        graves / medios bajos / medios / agudos / aire')
	bandas = [filtro(mezcla.mean(1), c, 'band', 4) for c in ([25, 120], [120, 500], [500, 2000], [2000, 7000], [7000, 18000])]
	for k, (a, b) in P.items():
		i, j = int(a * SR), int(min(b, FIN) * SR)
		print(f'  {k:8s} {a:6.2f}–{min(b, FIN):6.2f}  {e(mezcla[i:j]):6.1f} dB   ' + ' '.join(f'{e(v[i:j]):4.0f}' for v in bandas) + '   ' + ' '.join(f'{n}{e(v[i:j]):.0f}' for n, v in BUS.items()))
