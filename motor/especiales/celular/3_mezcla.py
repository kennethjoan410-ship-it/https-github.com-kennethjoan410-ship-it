"""Mezcla de «No deslices»: voces + música + efectos, cada uno en el segundo en que se ve en pantalla.
	python3 -B 3_mezcla.py      (usa lo que hay en motor/public/reel/celular/)
Los sonidos sueltos de la biblioteca gratis van en public/reel/celular/sfx/ (la lista está en sonidos.txt); los demás se hacen aquí con números.
"""
import json, os, sys
import numpy as np
from scipy.signal import butter, sosfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '../casos'))
import estudio  # noqa: E402
from estudio import *  # noqa: E402,F403

estudio.CARPETAS = ('celular',)
S.base = os.path.abspath(os.path.join(AQUI, '../../public/reel/celular'))
S.T = T = json.load(open(f'{S.base}/tiempos.json'))
S.E = E = json.load(open(f'{S.base}/eventos.json'))
S.dur = FIN = T['duracion']
S.n = int(round(FIN * SR))
for k in ('EFECTOS', 'GOLPES', 'AMBIENTE'):
	setattr(S, k, np.zeros((S.n, 2), np.float32))
P, G, AM = E['partes'], 'GOLPES', 'AMBIENTE'
ID = {l['id']: i for i, l in enumerate(T['lineas'])}
ini = lambda q: T['lineas'][ID[q]]['inicio']
fin = lambda q: T['lineas'][ID[q]]['fin']


def pal(linea, que, cual=0):
	limpia = lambda s: ''.join(c for c in s.lower().translate(str.maketrans('áéíóúü', 'aeiouu')) if c.isalnum() or c == 'ñ')
	return [p for p in T['palabras'] if p['linea'] == ID[linea] and limpia(p['texto']) == que][cual]['inicio']


# ---------------------------------------------------------------- ruidos hechos aquí
seg = lambda d: np.arange(int(d * SR)) / SR
ruido = lambda d: azar.standard_normal(int(d * SR))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def banda(x, a, b, orden=2):
	return sosfilt(butter(orden, [a, b], 'band', fs=SR, output='sos'), x)


def listo(y, entra=0.002, sale=0.02, pico=0.8):
	return bordes((y / (np.abs(y).max() + 1e-9) * pico).astype(np.float32), entra, sale)


def tono(f, u, armonicos=((1, 1), (2, 0.3), (3, 0.12))):
	fase = 2 * np.pi * np.cumsum(np.broadcast_to(f, u.shape)) / SR
	return sum(a * np.sin(m * fase) for m, a in armonicos)


def cuero(m, d=0.6):
	"""tambor afinado: la membrana de la bocina"""
	u = seg(d)
	f = hz(m) * (1 + 0.8 * np.exp(-u / 0.022))
	y = tono(f, u, ((1, 1),)) * np.exp(-u / 0.17) + 0.45 * tono(f, u, ((1.59, 1),)) * np.exp(-u / 0.09) + 0.25 * tono(f, u, ((2.14, 1),)) * np.exp(-u / 0.06)
	return listo(y + 0.25 * banda(ruido(d), 700, 5000) * np.exp(-u / 0.008), 0.001, 0.05)


def boing(a=170, b=760, d=0.3):
	u = seg(d)
	f = a + (b - a) * (u / d) ** 0.6 + 42 * np.sin(2 * np.pi * 19 * u) * (u / d)
	return listo(tono(f, u, ((1, 1), (2, 0.25))) * np.exp(-u * 4.5), 0.006, 0.05)


def rafaga(d, f0=500, f1=4200, f2=700, pico=0.6):
	"""algo que pasa rozando"""
	n = int(d * SR)
	k = np.linspace(0, 1, n)
	r = azar.standard_normal(n)
	cortes = np.geomspace(min(f0, f2) * 0.8, f1 * 1.1, 6)
	capas = [banda(r, c * 0.7, min(c * 1.5, 20000)) for c in cortes]
	f = np.where(k < pico, f0 * (f1 / f0) ** (k / pico), f1 * (f2 / f1) ** ((k - pico) / (1 - pico)))
	x = np.interp(np.log(f), np.log(cortes), np.arange(6))
	y = sum(capas[i] * np.clip(1 - np.abs(x - i), 0, 1) for i in range(6))
	e = np.where(k < pico, (k / pico) ** 2, np.clip((1 - k) / (1 - pico), 0, 1) ** 1.6)
	return listo(y * e, 0.004, 0.02)


def chirrido(d=0.16, f0=1250, f1=1700):
	"""dedo que resbala en el vidrio"""
	u = seg(d)
	f = f0 * (f1 / f0) ** (u / d) * (1 + 0.03 * np.sin(2 * np.pi * 31 * u) + 0.02 * np.interp(u, np.linspace(0, d, 12), azar.standard_normal(12)))
	y = tono(f, u, ((1, 1), (2, 0.6), (3, 0.4), (4, 0.2)))
	return listo(banda(y, 700, 7000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 74 * u))) * np.sin(np.pi * u / d) ** 0.5, 0.006, 0.02)


def corcho(f=420):
	"""¡pop! de un dedo que se despega"""
	u = seg(0.09)
	return listo(tono(f * (1 + 1.9 * (u / 0.09) ** 0.7), u, ((1, 1), (2, 0.2))) * np.exp(-u / 0.022) + 0.3 * banda(ruido(0.09), 1500, 8000) * np.exp(-u / 0.004), 0.001, 0.02)


def tecla(f=2300):
	u = seg(0.05)
	return listo(tono(f, u, ((1, 0.5), (1.7, 0.3))) * np.exp(-u / 0.006) + banda(ruido(0.05), 1800, 9000) * np.exp(-u / 0.004), 0.0005, 0.01)


def neon(d=0.7, f=118):
	"""un letrero que prende: chispea y se queda zumbando"""
	u = seg(d)
	g = np.where(u < 0.24, (np.sin(2 * np.pi * 23 * u) > 0.2) * 1.0, 0.55 * np.exp(-(u - 0.24) / 0.25))
	return listo(banda(np.sign(np.sin(2 * np.pi * f * u)) + 0.4 * ruido(d), 300, 6500) * g, 0.002, 0.08)


def rayo(d=0.3, f0=2600, f1=240):
	u = seg(d)
	f = f1 + (f0 - f1) * np.exp(-u / (d * 0.25))
	return listo((tono(f, u, ((1, 1), (2, 0.5), (3, 0.35), (4, 0.2))) + 0.5 * banda(ruido(d), 1500, 9000)) * np.exp(-u / (d * 0.4)), 0.002, 0.03)


def glup():
	"""se lo tragó"""
	u = seg(0.34)
	f = np.where(u < 0.15, 190 + 1500 * u, 430 * np.exp(-(u - 0.15) / 0.07) + 90)
	y = tono(f, u, ((1, 1), (2, 0.35))) * np.where(u < 0.15, u / 0.15, np.exp(-(u - 0.15) / 0.06))
	return listo(y, 0.004, 0.04)


def moneda(f=2150, d=0.5):
	u = seg(d)
	y = sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u / t) for m, a, t in ((1, 1, 0.11), (1.51, 0.8, 0.14), (2.37, 0.4, 0.06), (3.12, 0.3, 0.05)))
	return listo(y, 0.0008, 0.04)


def obturador():
	"""¡clic-clac! de una cámara"""
	z = np.zeros(int(0.3 * SR))
	for t, g in ((0, 1), (0.035, 0.5), (0.115, 0.9), (0.14, 0.4)):
		u = seg(0.05)
		y = banda(ruido(0.05), 900, 9000) * np.exp(-u / 0.006) + 0.6 * tono(240, u) * np.exp(-u / 0.01)
		i = int(t * SR)
		z[i:i + len(y)] += y * g
	return listo(z, 0.0005, 0.03)


def apagon(d=0.7, f0=300, f1=34):
	u = seg(d)
	f = f1 + (f0 - f1) * np.exp(-u / (d * 0.3))
	return listo(tono(f, u, ((1, 1), (2, 0.6), (3, 0.4), (5, 0.2))) * (1 - u / d) ** 0.8, 0.004, 0.06)


def caja_grave(d=0.5, f=62):
	"""golpe hondo de teléfono en la mano"""
	u = seg(d)
	return listo(tono(f * (1 + 0.9 * np.exp(-u / 0.018)), u, ((1, 1),)) * np.exp(-u / 0.12) + 0.4 * banda(ruido(d), 250, 2800) * np.exp(-u / 0.02), 0.001, 0.05)


def tiembla_tel(d, f=172):
	"""el teléfono vibrando"""
	u = seg(d)
	return listo(banda(np.sign(np.sin(2 * np.pi * f * u)) * (0.75 + 0.25 * np.sin(2 * np.pi * 26 * u)), 120, 2600), 0.02, 0.04)


def letrero(t):
	"""entra un letrero: roce y tic"""
	poner(t - 0.05, rafaga(0.2, 900, 5200, 2500, 0.7), -24, 0.1)
	poner(t + 0.1, tecla(2900), -22, 0.15)


# ---------------------------------------------------------------- 1. colgado del teléfono
A, C_, B_, CH, VO, O_, PO, IN, LE, AZ, ON, OT = (P[k][0] for k in ('orilla', 'caida', 'bocina', 'chip', 'veOro', 'oro', 'pobre', 'inclina', 'lente', 'azotea', 'onda', 'otro'))
tCi, tM, tEx, tNc, tG = pal('colgado', 'esa'), ini('mensaje'), ini('ex'), pal('ex', 'no'), ini('grito')
nos = [pal('ex', 'no', i) for i in range(1, 5)]
poner(0.05, caja_grave(0.4, 90), -13, pista=G)
ef(0.06, 'toque1', -17, lado=0.2)
# el dedo desliza la imagen: Wilfi la para con la mano, la vuelven a jalar cuando dice «deslizas» y otra vez al final
J = E['jalones']
poner(0.0, rafaga(0.13, 1200, 5200, 2600, 0.35), -20)
poner(J['vuelve'] - 0.01, rafaga(0.16, 4200, 4600, 700, 0.15), -19)
poner(J['vuelve'] + 0.095, corcho(250), -17)
poner(J['a'] - 0.02, rafaga(0.3, 450, 5400, 2600, 0.6), -13, pista=G)
poner(J['a'] + 0.12, chirrido(J['r'] - J['a'] - 0.1, 560, 1240), -23)
poner(J['a'] + 0.17, corcho(690), -16, 0.45)
poner(J['r'] - 0.01, rafaga(0.17, 4600, 5200, 600, 0.12), -12, pista=G)
poner(J['r'] - 0.01, boing(820, 170, 0.24), -21)
poner(J['r'] + 0.095, caja_grave(0.3, 118), -16, pista=G)
poner(J['r'] + 0.29, corcho(230), -25)
poner(J['fin'] - 0.02, rafaga(FIN - J['fin'] + 0.02, 350, 5600, 5200, 0.97), -14)
poner(pal('desliza', 'si') - 0.04, chirrido(0.17, 1150, 1600), -27, 0.35)
poner(pal('desliza', 'caigo') + 0.02, corcho(330), -20, 0.3)
ef(pal('desliza', 'caigo') + 0.14, 'toque3', -21, lado=0.2)
ef(pal('desliza', 'caigo') + 0.05, 'aire1', -21, r=0.8)
poner(pal('colgado', 'mira') + 0.1, chirrido(0.12, 900, 1150), -31, -0.4)
# la ciudad se prende en ola: primero cerca, después lejos
ef(tCi - 0.12, 'foco2', -20, de=0.16, lado=0)
for i in range(26):
	k = i / 25
	poner(tCi - 0.1 + 1.35 * k ** 1.3, tecla(1500 + 1900 * azar.random()), -23 - 7 * k, 0.9 * azar.uniform(-1, 1))
for i, (d, l) in enumerate(((0.12, -0.6), (0.34, 0.65), (0.6, -0.8), (0.86, 0.5))):
	poner(tCi + d, neon(0.6, 100 + 22 * i), -26 - i, l)
ef(tCi, 'maquina', -19, a=2.4, r=1.25, entra=0.15, sale=0.5)
# el mensaje
poner(tM - 0.3, tiembla_tel(0.36), -17)
ef(tM - 0.3, 'mensaje', -15)
poner(tEx - 0.28, tiembla_tel(0.34), -22)
ef(tEx - 0.24, 'aire1', -24, r=1.2)
# contesta el dedo: un dedito menos por cada «no»
poner(tNc - 0.05, tiembla_tel(max(0.2, tG - tNc)), -29)
for i, t in enumerate(nos):
	poner(t + 0.03, corcho(380 + 90 * i), -14, 0.35, pista=G)
	poner(t - 0.05, chirrido(0.1, 1300 + 140 * i, 1750 + 170 * i), -27, 0.35)
ef(nos[-1] + 0.14, 'aire1', -20, r=0.9)
for i, (d, r) in enumerate(((0.42, 1.0), (0.3, 1.08), (0.22, 1.16), (0.12, 1.26))):
	poner(tG - d + 0.05, corcho(300 * r), -17, -0.35)
	poner(tG - d - 0.02, chirrido(0.11, 1000 * r, 1500 * r), -25, -0.35)

# ---------------------------------------------------------------- 2. la caída
d = B_ - C_
x = sonido('silba1')
ef(C_ - 0.05, 'silba1', -20, r=max(0.7, len(x) / SR / (d + 0.15)), sale=0.1)
ambiente(seguido('viento1', d + 0.5, 3), [(0, -99), (C_ - 0.1, -99), (C_ + 0.25, -24), (B_ - 0.05, -15), (B_ + 0.02, -99), (FIN + 1, -99)])
for i, k in enumerate((0.26, 0.5, 0.72)):
	t = C_ - 0.1 + k * (B_ - C_ + 0.1)
	poner(t - 0.13, rafaga(0.26, 500, 3000 + 700 * i, 900, 0.5), -17, 0.7 * (-1) ** i)
	poner(t, rayo(0.16, 1400 + 260 * i, 500), -26, -0.6 * (-1) ** i)

# ---------------------------------------------------------------- 3. la bocina: la membrana es un tambor
# golpe fuerte pero corto: la cola se apaga antes de «Caí»
corta = np.linspace(1, 0, int(0.36 * SR)) ** 1.5
for son, vol in ((cuero(33, 1.1), -6), (caja_grave(0.6, 50), -8)):
	n = min(len(son), int(0.52 * SR)); son = np.array(son[:n]); son[-len(corta):] *= corta if son.ndim == 1 else corta[:, None]
	poner(B_, son, vol, pista=G)
ef(B_ + 0.02, 'brillo1', -21)
PENTA = (45, 48, 50, 52, 55, 57)
for i, (t, h) in enumerate(E['saltos'][1:]):
	m = PENTA[(i * 2) % 6]
	poner(t, cuero(m), -13, 0.1 * (-1) ** i, pista=G)
	poner(t + 0.02, boing(150 + 25 * h, 420 + 210 * h, 0.2 + 0.07 * h), -19, 0.25 * (-1) ** i)
letrero(pal('bocina', 'este') + 0.12)
for i, t in enumerate(E['ays']):
	poner(t - 0.02, boing(230 + 60 * i, 900 + 220 * i, 0.34), -15, 0.3 * (-1) ** i, pista=G)
u0 = E['ays'][-1]
poner(u0 + 0.05, rafaga(CH - u0, 300, 5200, 4000, 0.93), -12, pista=G)
poner(CH - 0.03, glup(), -9, pista=G)

# ---------------------------------------------------------------- 4. el chip
cae0, tY, tF = ini('chip') - 0.08, pal('chip', 'tiene') - 0.12, fin('chip')
poner(cae0, caja_grave(0.4, 110), -12, pista=G)
for i in range(20):
	k = i / 19
	poner(cae0 + 0.02 + 1.0 * k, tecla(1300 + 1500 * azar.random()), -19 - 9 * k, azar.uniform(-0.8, 0.8))
letrero(pal('chip', 'chip') - 0.04)
tTa = [p for p in T['palabras'] if p['linea'] == ID['chip'] and p['texto'].lower().strip('…. ') == 'es'][1]['inicio']
letrero(tTa + 0.12)
poner(tTa + 0.12, corcho(620), -20, 0.4)
ef(tTa + 0.16, 'brillo3', -25, lado=0.4)
ef(tY - 0.15, 'pasa1', -17, a=1.2, r=1.1)
tope = tF - 0.25
t, k = tY + 0.12, 0.0
while t < tope - 0.02:
	k = (t - tY - 0.12) / (tope - tY - 0.12)
	poner(t, tecla(1500 + 2300 * k), -20 + 3 * k, 0.3 * np.sin(t * 23))
	t += 0.062 - 0.024 * k
poner(tope, moneda(1560, 0.9), -13, pista=G)
poner(tope, caja_grave(0.5, 70), -11, pista=G)
ef(tope + 0.02, 'brillo2', -19)

# ---------------------------------------------------------------- 5. el oro
ef(VO + 0.05, 'oro1', -21, sale=0.3)
tOr = pal('oro', 'oro')
poner(tOr + 0.05, moneda(1900), -19, 0.3)
poner(tOr + 0.12, moneda(2500), -19, -0.3)
poner(O_ - 0.16, rafaga(0.4, 500, 5000, 1200, 0.45), -13, pista=G)
d = PO - O_
ambiente(seguido('raspa1', d + 0.5, 5), [(0, -99), (O_ - 0.02, -99), (O_ + 0.08, -26), (PO - 0.1, -21), (PO + 0.02, -99), (FIN + 1, -99)], filtro='highpass=f=500,lowpass=f=5200')
ambiente(seguido('viento1', d + 0.5, 6), [(0, -99), (O_ - 0.02, -99), (O_ + 0.15, -25), (PO - 0.05, -20), (PO + 0.03, -99), (FIN + 1, -99)])
for i in range(int(d * 7)):
	poner(O_ + 0.1 + i / 7 + 0.03 * azar.random(), moneda(2400 + 1500 * azar.random(), 0.3), -29, azar.uniform(-0.8, 0.8))
tRi = pal('oro', 'rico')
ef(tRi - 0.02, 'oro2', -17, sale=0.3)
# cae entre los postes de oro
poner(PO, caja_grave(0.5, 82), -8, pista=G)
for i in range(9):
	poner(PO + 0.03 + 0.55 * (i / 8) ** 0.8, moneda(1700 + 1700 * azar.random(), 0.5), -18 - i, azar.uniform(-0.8, 0.8))
letrero(pal('miligramos', 'treinta') + 0.1)
tPo = ini('pobre')
poner(tPo - 0.32, apagon(0.62), -15, pista=G)

# ---------------------------------------------------------------- 6. lo inclinan
ti = [ini('inclina'), pal('inclina', 'no'), pal('inclina', 'que'), LE - 0.3]
for i, t in enumerate(ti):
	poner(t - 0.2, rafaga(0.42, 350, 2100 + 500 * i, 600, 0.55), -14, [-0.7, 0.7][i % 2])
	poner(t - 0.05, chirrido(0.24, 700 + 90 * i, 1150 + 150 * i), -23, [-0.4, 0.4][i % 2])
	if i < 3:
		ef(t + 0.17, 'toque3', -15, r=0.62, pista=G, lado=[0.6, -0.6][i % 2])
		poner(t + 0.17, caja_grave(0.3, 74), -14, pista=G)
letrero(ti[1] - 0.02)

# ---------------------------------------------------------------- 7. la cámara
pega = ini('veo') - 0.03
poner(LE, obturador(), -13, pista=G)
poner(LE + 0.02, rafaga(max(0.2, pega - LE), 300, 5500, 4800, 0.94), -14)
ef(pega, 'toque2', -11, a=0.9, sale=0.3, pista=G)
poner(pega, caja_grave(0.45, 96), -11, pista=G)
poner(pega + 0.32, chirrido(0.3, 1500, 900), -26)
letrero(pega + 0.35)
poner(pal('veo', 'que') - 0.12, rafaga(0.3, 800, 2600, 700, 0.4), -23)
poner(AZ - 0.07, obturador(), -9, pista=G)

# ---------------------------------------------------------------- 8. la azotea y la antena
tMa, tRa, tFs = pal('salir', 'mandame'), pal('salir', 'rapido'), fin('salir')
ambiente(seguido('zumba', ON - AZ + 0.5, 8), [(0, -99), (AZ - 0.02, -99), (AZ + 0.2, -31), (tFs, -26), (ON - 0.02, -22), (ON + 0.05, -99), (FIN + 1, -99)])
for i in range(int(np.ceil(AZ * 3.6)), int(tFs * 3.6)):  # la antena manda aritos
	u = seg(0.22)
	poner(i / 3.6, listo(tono(1320 if i % 2 else 990, u, ((1, 1), (2, 0.1))) * np.exp(-u / 0.05)), -34, 0.4 * (-1) ** i)
poner(tMa + 0.05, corcho(520), -13, 0.5, pista=G)
ef(tMa + 0.07, 'brillo2', -21, lado=0.5)
for i in range(max(1, int((tFs - tRa) * 15 / np.pi))):  # brinquitos de los nervios
	poner(tRa + (i + 1) * np.pi / 15, caja_grave(0.12, 150), -23, 0.2 * (-1) ** i)
poner(tRa, corcho(760), -18, 0.5)
poner(tFs + 0.02, rayo(0.5, 500, 3200), -15, pista=G)
ef(tFs + 0.05, 'brillo1', -17)
poner(tFs + 0.12, rafaga(max(0.25, ON - tFs - 0.08), 350, 7500, 6000, 0.9), -11, pista=G)

# ---------------------------------------------------------------- 9. la onda de radio
d = OT - ON
poner(ON, rayo(0.7, 3400, 160), -12, pista=G)
ambiente(seguido('viento1', d + 0.5, 9), [(0, -99), (ON - 0.03, -99), (ON + 0.05, -15), (OT - 0.03, -13), (OT + 0.05, -99), (FIN + 1, -99)])
for i in range(8):
	u = ((44 + 33 * i - 26) / 236)
	if u < 1:
		t = ON + d * u ** (1 / 1.15)
		poner(t - 0.09, rafaga(0.18, 700, 5200, 1100, 0.5), -15, 0.8 * (-1) ** i)
		poner(t, rayo(0.14, 1600 + 150 * i, 600), -21, -0.6 * (-1) ** i)

# ---------------------------------------------------------------- 10. el otro celular, y otra vez al principio
poner(OT, caja_grave(0.6, 60), -7, pista=G)
ef(OT + 0.02, 'toque1', -14, lado=-0.2)
ef(OT + 0.02, 'brillo3', -17)
poner(OT + 0.02, rayo(0.35, 2200, 300), -17)
ef(FIN - 0.44, 'falla', -25, a=0.5, sale=0.1)

# ---------------------------------------------------------------- aire de la noche en la ciudad chiquita
ambiente(seguido('zumba', FIN, 11), [(0, -40), (tCi, -40), (tCi + 1.2, -35), (C_, -36), (CH - 0.02, -42), (CH + 0.4, -36), (LE, -36), (LE + 0.05, -60), (AZ, -60), (AZ + 0.1, -38), (FIN, -40), (FIN + 1, -40)])
ambiente(seguido('viento2', FIN, 12), [(0, -30), (C_, -30), (B_, -99), (AZ, -99), (AZ + 0.2, -29), (ON, -27), (OT, -99), (OT + 0.2, -30), (FIN + 1, -30)])

# ---------------------------------------------------------------- voces
VOZ = 'equalizer=f=240:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.1:g=2.5,highshelf=f=9000:g=1'
CLIMAS.update({
	'normal': {'tono': VOZ, 'cuartos': ((0.5, -23, 21),)},
	'cae': {'tono': VOZ, 'cuartos': ((1.3, -13, 22),), 'repite': ((0, 0.16, -17),)},
	'tambor': {'tono': VOZ + ',equalizer=f=520:t=q:w=1.4:g=1,equalizer=f=2600:t=q:w=1:g=2.5', 'cuartos': ((0.28, -18, 23),)},
	'chip': {'tono': VOZ, 'cuartos': ((1.1, -20, 24),)},
	'tubo': {'tono': VOZ + ',equalizer=f=900:t=q:w=1.2:g=3', 'cuartos': ((0.24, -11.5, 25),)},
	'azotea': {'tono': VOZ, 'cuartos': ((0.9, -21, 26),), 'repite': ((0, 0.31, -26),)},
	'telefono': {'tono': 'highpass=f=260,lowpass=f=7000,equalizer=f=2400:t=q:w=0.9:g=4', 'cuartos': ((0.7, -17, 27),), 'repite': ((0, 0.045, -9),)},
})
climas = dict(mensaje='telefono', miligramos='telefono', grito='cae', bocina='tambor', chip='chip', oro='chip', pobre='chip', inclina='chip', veo='tubo', salir='azotea')
seco, V = voces(('W', 'T'), extra=dict(grito=1.5, pobre=-0.5), climas=climas)
manda = [(tCi + 0.1, min(tM - 0.4, tCi + 9), -7), (B_, B_ + 0.4, -3), (O_ - 0.05, O_ + 0.3, -4), (tope, tope + 0.4, -4), (tFs + 0.1, OT + 0.25, -1.5), (fin('pobre') + 0.05, IN, -4)]
mezclar(seco, V, manda=manda, calla=[(PO + 0.3, tPo, -2)], debajo=-11.5, sola=-5, palabras=[(p['inicio'], p['fin']) for p in T['palabras']], cuida=5)
