"""Mezcla de «¿Fue Memo?: el hackeo del banco»: voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 -B hackeo/3_mezcla.py

Usa lo que hay en motor/public/reel/casos/hackeo/: voz_*.wav (../1_voz.py), musica.wav (2_musica.py), y los sonidos de ../sonidos.txt.
La impresora, la cinta, el correo, el virus, los sobres, los teléfonos, el lápiz, el patito y el apagón se hacen aquí mismo, con números.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import os, subprocess, sys
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from estudio import *  # noqa: E402,F403

E, T = abrir('hackeo')
FIN = E['fin']
G = 'GOLPES'
c = {k: E[k] for k in E if k[0] == 'c' and k[1:].isdigit()}


# ---------------------------------------------------------------- ruidos hechos aquí
def seg(d):
	return np.arange(int(d * SR)) / SR


def banda(x, a, b):
	return sosfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), x)


def ruido(d):
	return azar.standard_normal(int(d * SR))


def listo(y, entra=0.002, sale=0.02, pico=0.8):
	return bordes((y / (np.abs(y).max() + 1e-9) * pico).astype(np.float32), entra, sale)


def nota_de(f, u, armonicos=((1, 1), (2, 0.3), (3, 0.12))):
	fase = 2 * np.pi * np.cumsum(np.broadcast_to(f, u.shape)) / SR
	return sum(a * np.sin(m * fase) for m, a in armonicos)


def tiron(f=310, d=0.12):
	"""motorcito que jala el papel, con el roce de la hoja"""
	u = seg(d)
	m = np.sign(np.sin(2 * np.pi * f * u)) * 0.4 + np.sin(2 * np.pi * f * 2.01 * u) * 0.3 + np.sin(2 * np.pi * f * 3.02 * u) * 0.16
	return listo(banda(m, 200, 3400) + 0.5 * banda(ruido(d), 1800, 7000), 0.004, 0.02)


def cabezal(d, vueltas=9.0, f=520):
	"""la cabeza que imprime: va y viene, zzzip… zzzip"""
	u = seg(d)
	v = np.abs(np.sin(np.pi * vueltas * u / 2))
	m = nota_de(f * (0.8 + 0.35 * v), u, ((1, 0.5), (2, 0.35), (3, 0.2))) * 0.5 + 0.8 * banda(ruido(d), 1400, 5200)
	return listo(m * v ** 0.7, 0.01, 0.03)


def trancazo(f=46, lata=0.35):
	"""la impresora entera pega un brinco: golpe hondo y lata que tiembla"""
	u = seg(0.5)
	y = np.sin(2 * np.pi * (f * u + 9 * (1 - np.exp(-u * 16)))) * np.exp(-u * 8) + lata * banda(ruido(0.5), 300, 3000) * np.exp(-u * 40)
	for g, a, q in ((412, 0.16, 11), (683, 0.11, 14), (1130, 0.07, 18)):  # la carcasa
		y += a * np.sin(2 * np.pi * g * u) * np.exp(-u * q) * (1 + 0.5 * np.sin(2 * np.pi * 31 * u))
	return listo(y, 0.001, 0.08, 0.9)


def cinta():
	"""cinta pegajosa: ¡skrrrt!… y la palmada con que se pega"""
	u = seg(0.17)
	y = banda((azar.random(len(u)) < 0.09 + 0.12 * u / u[-1]) * ruido(0.17) * 4 + 0.5 * ruido(0.17), 1300, 8800) * (0.4 + 0.6 * u / u[-1])
	k = seg(0.12)
	p = 1.6 * banda(ruido(0.12), 350, 4200) * np.exp(-k * 55) + 1.2 * np.sin(2 * np.pi * 150 * k) * np.exp(-k * 32)
	z = np.zeros(len(u) + len(k))
	z[:len(u)] += y / np.abs(y).max() * 0.7
	z[len(u) - 300:len(u) - 300 + len(k)] += p / np.abs(p).max()
	return listo(z, 0.004, 0.03)


def apagon(d=0.5, f0=230, f1=34):
	"""se va la luz: las máquinas se quedan sin fuerza"""
	u = seg(d)
	f = f0 * (f1 / f0) ** (u / d) ** 0.8
	y = nota_de(f, u, ((1, 1), (2, 0.5), (3, 0.35), (5, 0.18), (7, 0.1))) * (1 - 0.65 * u / d) + 0.25 * banda(ruido(d), 200, 1600) * (1 - u / d) ** 2
	return listo(y, 0.003, 0.12)


def llega_correo():
	"""¡tu-lín!: un correo nuevo"""
	z = np.zeros(int(0.6 * SR))
	for t, f in ((0, 880), (0.1, 1318.5)):
		u = seg(0.45)
		y = nota_de(f, u, ((1, 1), (2, 0.18), (3, 0.3), (5, 0.08))) * np.exp(-u * 9)
		i = int(t * SR)
		z[i:i + len(y)] += y
	return listo(z, 0.002, 0.1)


def raton(f=2300):
	"""clic del ratón: baja y sube"""
	z = np.zeros(int(0.12 * SR))
	for t, r, a in ((0, 1, 1), (0.068, 1.3, 0.6)):
		u = seg(0.03)
		y = (ruido(0.03) * np.exp(-u / 0.0014) + 0.8 * np.sin(2 * np.pi * f * r * u) * np.exp(-u / 0.004) + 0.5 * np.sin(2 * np.pi * 340 * r * u) * np.exp(-u / 0.006)) * a
		i = int(t * SR)
		z[i:i + len(y)] += y
	return listo(z, 0.0004, 0.01)


def falla(d):
	"""la pantalla se vuelve loca: pedacitos de tono que brincan, cada vez más seguido"""
	z = np.zeros(int(d * SR))
	t = 0.0
	while t < d - 0.02:
		k = t / d
		m = azar.uniform(0.018, 0.05) * (1.4 - 0.7 * k)
		u = seg(m)
		f = azar.choice([98, 147, 196, 262, 349, 523, 784, 1175, 1568])
		y = np.sign(np.sin(2 * np.pi * f * u)) * (0.35 + 0.65 * k) if azar.random() < 0.7 else ruido(m) * 0.45 * k
		i = int(t * SR)
		y = y[:len(z) - i]
		z[i:i + len(y)] += y
		t += m * azar.uniform(1.0, 1.9 - 0.8 * k)
	return listo(banda(z, 120, 5200), 0.01, 0.02)


def boing(a=170, b=760, d=0.3):
	u = seg(d)
	f = a + (b - a) * (u / d) ** 0.6 + 42 * np.sin(2 * np.pi * 19 * u) * (u / d)
	return listo(nota_de(f, u, ((1, 1), (2, 0.25))) * np.exp(-u * 4.5), 0.006, 0.05)


def risita(n=5, tono=1.0, paso=0.125):
	"""ji, ji, ji: la risa chiquita del virus"""
	z = np.zeros(int((n * paso + 0.1) * SR))
	for i in range(n):
		u = seg(0.085)
		f = tono * (1040 - 70 * i) * (1 + 0.16 * np.exp(-u * 60)) * (1 - 0.8 * u)
		v = nota_de(f, u, ((1, 1), (2, 0.45), (3, 0.2))) * np.sin(np.pi * u / u[-1]) ** 0.6 * (1 - 0.09 * i) + 0.1 * banda(ruido(0.085), 2500, 8000)[:len(u)] * np.exp(-u * 50)
		j = int(i * paso * SR)
		z[j:j + len(v)] += v
	return listo(z, 0.002, 0.02)


def fiu(f0=900, f1=2100, d=0.13):
	"""un sobre que sale volando"""
	u = seg(d)
	f = f0 * (f1 / f0) ** (u / d)
	return listo((nota_de(f, u, ((1, 1), (2, 0.12))) * 0.55 + 0.7 * banda(ruido(d), 1500, 7500)) * np.sin(np.pi * u / d) ** 0.8, 0.004, 0.03)


def aletea(d, veces=11.0):
	"""alitas de papel"""
	u = seg(d)
	g = np.clip(np.sin(2 * np.pi * veces * u), 0, 1) ** 1.6
	return listo(banda(ruido(d), 350, 3800) * (0.12 + g), 0.05, 0.08)


def timbre(f=1250, d=0.9, campanas=22.0, cual='viejo'):
	"""teléfonos que nadie contesta: uno de campana y dos electrónicos"""
	u = seg(d)
	if cual == 'viejo':
		g = np.exp(-((u * campanas) % 1) * 2.2)
		y = sum(a * np.sin(2 * np.pi * f * m * u) for m, a in ((1, 1), (1.48, 0.6), (2.76, 0.35), (4.1, 0.15))) * g
	else:
		f2 = f * (1.26 if cual == 'agudo' else 1.12)
		q = np.where((u * campanas) % 1 < 0.5, f, f2)
		y = nota_de(q, u, ((1, 1), (2, 0.3), (3, 0.18)))
	return listo(y, 0.004, 0.09)


def sirena(d, f0=560, f1=880, veces=2.6):
	"""¡alarma! (suavecita)"""
	u = seg(d)
	f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(2 * np.pi * veces * u))
	return listo(banda(nota_de(f, u, ((1, 1), (2, 0.4), (3, 0.3), (4, 0.12))), 300, 3400), 0.02, 0.08)


def patito(f=880, d=0.14):
	"""patito de hule: ¡cuí!"""
	u = seg(d)
	k = u / d
	f = f * (1 + 0.55 * np.sin(np.pi * k) ** 0.8 - 0.25 * k)
	y = nota_de(f, u, ((1, 0.7), (2, 1), (3, 0.6), (4, 0.4), (5, 0.25)))
	return listo((y + 0.22 * banda(ruido(d), 1500, 6000)) * np.sin(np.pi * np.clip(k, 0, 1)) ** 0.5, 0.004, 0.02)


def lapiz(d, trazos=8.5):
	"""lápiz que escribe apurado sobre el papel"""
	u = seg(d)
	g = np.abs(np.sin(np.pi * trazos * u + 0.6 * np.sin(2 * np.pi * 1.7 * u))) ** 1.4
	return listo(banda(ruido(d), 1800, 7600) * (0.08 + g) + 0.3 * banda(ruido(d), 300, 900) * g, 0.01, 0.03)


def palmada(f=190):
	"""¡paf!: la mano en la frente"""
	u = seg(0.14)
	return listo(banda(ruido(0.14), 600, 5200) * np.exp(-u * 70) * 1.3 + np.sin(2 * np.pi * f * u) * np.exp(-u * 38), 0.0006, 0.03)


def tecla(r=1.0):
	"""tecla de computadora: baja, toca fondo y regresa"""
	z = np.zeros(int(0.09 * SR))
	for t, a, f in ((0, 0.5, 2100), (0.012, 1, 1250), (0.058, 0.4, 2600)):
		u = seg(0.028)
		y = a * (ruido(0.028) * np.exp(-u / 0.0018) + 0.55 * np.sin(2 * np.pi * f * r * u) * np.exp(-u / 0.004) + 0.5 * np.sin(2 * np.pi * 260 * r * u) * np.exp(-u / 0.008))
		i = int(t * SR)
		z[i:i + len(y)] += y
	return listo(banda(z, 160, 7000), 0.0004, 0.012)


def teclea(t, texto, dura, db, lados=(-0.3, 0.3)):
	"""letrero que se escribe solo: una tecla por letra (como mucho 16 por segundo)"""
	m = min(len(texto.replace(' ', '')), int(dura * 16) + 1)
	for i in range(m):
		k = i / max(1, m - 1)
		poner(t + dura * k, tecla(azar.uniform(0.9, 1.12)), db + azar.uniform(-1.8, 0.4), lados[0] + (lados[1] - lados[0]) * k)


def cuenta(t0, t1, f0, f1, db, cada=0.05, lado=0.0):
	"""contador de dinero"""
	m = max(2, int((t1 - t0) / cada))
	for i in range(m):
		k = i / (m - 1)
		poner(t0 + (t1 - t0) * k, tic(f0 * (f1 / f0) ** k, 0.03), db, lado)


def zumbido():
	"""el cuarto de las máquinas: corriente y ventiladores"""
	u = np.arange(S.n) / SR
	y = 0.5 * np.sin(2 * np.pi * 120 * u) + 0.3 * np.sin(2 * np.pi * 240 * u) + 0.12 * np.sin(2 * np.pi * 360 * u) + 0.55 * banda(azar.standard_normal(S.n), 180, 900) / 0.2 * 0.1
	return (y / np.abs(y).max() * 0.8).astype(np.float32)


def nota_papel(t, lado=0.0, db=-14):
	"""papelito con un dato: se pega con su cinta"""
	ef(t - 0.02, 'papel_corto', db, 0, 0.2, r=1.25, lado=lado)
	poner(t + 0.1, pop(420, 900, 0.05), db - 3, lado)


def etiqueta(t):
	"""«PISTA…»: la etiqueta se voltea y queda colgada"""
	ef(t - 0.02, 'whoosh_mid', -17, 0.3, 0.9, r=1.9, lado=[-0.7, -0.2])
	ef(t + 0.07, 'golpe_seco', -13, 0, 0.2, r=1.35, lado=-0.2, pista=G)
	ef(t + 0.1, 'soga', -19, 0, 0.25, r=1.5, lado=-0.2)


# ---------------------------------------------------------------- 1 y 2 · ¡me HACKEARON!… casi mil millones
q = E['hack']
for i, t in enumerate((0.1, 0.42, 0.78, 1.1)):  # refunfuña
	poner(t, tiron(220 + 20 * i, 0.07), -21, 0.1)
poner(q - 0.02, trancazo(), -7, 0, G)
ef(q - 0.03, 'golpe_bajo', -11, pista=G)
poner(q + 0.02, cinta()[int(0.16 * SR):], -14, 0.2)
for i, t in enumerate(E['tirones1']):  # le salen hojas a jalones
	poner(t, tiron(300 + 14 * i), -14, 0.12)
	ef(t + 0.02, 'papel_corto', -19, 0.02, 0.2, r=1.3, lado=0.15)
q = E['mil']
poner(q - 0.02, trancazo(54, 0.25), -11, 0, G)
cuenta(*E['cuenta1'], 700, 2600, -14, 0.047)
q = E['cuenta1'][1]
ef(q - 0.03, 'caja_registradora', -13, 0, 0.8, r=1.05, sale=0.2)
poner(q, trancazo(60, 0.2), -13, 0, G)

# ---------------------------------------------------------------- 3 · la linterna busca a Memo
q = c['c3']
ef(q - 0.09, 'whoosh_high', -12, 0.05, 0.6, r=1.25, lado=[-0.4, 0.7])
ef(q + 0.05, 'luz', -20, 0, 0.35, r=0.85, lado=0.4)
ef(q + 0.1, 'ojos', -15, 0, 0.4, r=1.2, lado=0.4)
for i in range(3):  # el enchufe lo señala
	poner(q + 0.32 + 0.1 * i, tic(520 + 60 * i, 0.04), -20, 0.1)
ef(E['mi'] - 0.03, 'resorte_t', -18, r=1.15, lado=0.3)

# ---------------------------------------------------------------- 4 · el título sale impreso
q, m = c['c4'], E['memo']
poner(q - 0.04, cabezal(c['c5'] - q - 0.08, 6.7), -20, [-0.4, 0.4])
for i, t in enumerate(E['titulo']):
	poner(t, tiron(250 + 13 * i, 0.075), -13 if i < 7 else -15, (-0.15, 0.15)[i % 2])
ef(E['fue'] - 0.03, 'golpe_bajo', -13, r=1.2, pista=G)
ef(m - 0.03, 'golpe_bajo', -8, pista=G)
poner(m - 0.02, trancazo(50, 0.3), -9, 0, G)
ef(m + 0.02, 'titulo_metal', -17)
ef(m + 0.3, 'camara', -15, 0, 0.35, r=1.05)  # su foto de ficha

# ---------------------------------------------------------------- 5 · imprime contenta… y la callan
for i, t in enumerate(E['hojas']):
	if t < c['c5'] - 0.2:
		continue
	poner(t, cabezal(0.3, 7, 560), -19, 0.1)
	ef(t + 0.4, 'papel_aire', -17, 0, 0.3, r=1.35, lado=[0.1, -0.7])  # vuela al montón
	poner(t + 0.44, tic(1900 + 120 * (i % 3), 0.05), -20, 0)  # ¡listo!
q = E['por']
ef(q - 0.06, 'silbido_baja', -17, 0, 0.42, r=1.5, lado=[0.5, 0.2])  # baja el virus con su cinta
poner(q + 0.05, risita(3, 1.15, 0.1), -17, 0.4)
q = E['cinta']
poner(q - 0.17, cinta(), -7, [0.4, 0])
poner(q, trancazo(64, 0.2), -13, 0, G)
q = E['apaga']
poner(q, apagon(min(0.5, c['c6'] - q + 0.2)), -12)
ef(q - 0.01, 'apaga', -13, 0, 0.3)

# ---------------------------------------------------------------- 6 · pista uno: el correo
etiqueta(c['c6'] + 0.02)
teclea(E['todo'] + 0.02, 'el correo del trabajo', 0.5, -21)
q = E['llega']
ef(q - 0.02, 'whoosh_mid', -16, 0.3, 0.9, r=1.8, lado=[0.7, 0])
poner(q + 0.12, llega_correo(), -11, 0.1)
nota_papel(E['busco'] + 0.1, 0.2, -16)
q = E['aqui']
ef(q, 'parpadeo', -17, 0, 0.24, r=1.2)  # le guiña el ojo
poner(q + 0.03, gema(2600, 0.12), -19, 0.1)
q = E['alguien']
for i in range(4):  # la flechita se acerca
	poner(q + i * (E['abrio'] - 0.06 - q) / 4, tic(880 + 90 * i, 0.03), -23, 0.4 - 0.12 * i)
q = E['clic']
poner(q - 0.01, raton(), -5, 0, G)
ef(q + 0.07, 'papel_aire', -17, 0, 0.4, r=0.95, lado=[0.4, 0.1])  # se cae la nota de «no abras»
poner(q + 0.1, falla(E['sale'] - q - 0.1), -18, [-0.4, 0.4])
q = E['sale']
ef(q + 0.01, 'vidrio', -14, 0, 0.7, r=1.15, sale=0.25)
poner(q + 0.01, trancazo(44, 0.3), -11, 0, G)
ef(q + 0.01, 'golpe_bajo', -12, pista=G)
poner(q + 0.05, boing(150, 720, 0.34), -13, 0)
for i in range(9):  # pedacitos que caen
	poner(q + 0.2 + azar.uniform(0, 0.5), gema(azar.uniform(2200, 4200), 0.07), -24, azar.uniform(-0.7, 0.7))
for i, t in enumerate(E['rebotes']):
	if t < c['c7'] - 0.02:
		poner(t, boing(210 + 40 * i, 520 + 60 * i, 0.17), -15 - i)

# ---------------------------------------------------------------- 7 · pista dos: un año escondidos
etiqueta(c['c7'] + 0.02)
q, u = c['c7'], E['entero'] - 0.3
n_pasos = max(3, int((u - q - 0.1) / 0.15))
for i in range(n_pasos):  # de puntitas
	poner(q + 0.12 + i * 0.15, pop(330 + 60 * (i % 4), 560 + 70 * (i % 4), 0.045, 0.1), -20, (-0.5, 0.1, -0.2, 0.4)[i % 4])
q = E['calendario']
ef(q - 0.02, 'soga', -14, 0, 0.3, r=1.3)
ef(q + 0.1, 'golpe_puerta', -14, 0, 0.18, r=1.5, pista=G)
for i, t in enumerate(E['meses']):  # doce hojas del calendario
	ef(t, 'hoja', -15, 0, 0.14, r=1.25 + 0.05 * i, lado=(-0.25, 0.25)[i % 2])
q, u = E['vigila']  # la luz del vigilante
poner(q, sirena(max(0.4, u - q), 140, 190, 1.0), -21, [-0.8, 0.8])
ef(q + 0.05, 'resorte_t', -20, r=1.4)  # ¡quietos!
q = E['yYo'] - 0.05
ef(q - 0.03, 'whoosh_mid', -18, 0.3, 0.9, r=1.6)
for i, t in enumerate(E['ojitos']):  # se abren los ojitos, uno por uno
	poner(t, pop(620 + 45 * i, 1500 + 90 * i, 0.05, 0.12), -17, (-0.6, 0.5, -0.3, 0.7, -0.8, 0.2, 0.6, -0.5)[i % 8])
poner(E['cuenta'] - 0.03, palmada(230), -14, 0.1)  # el enchufe en la frente

# ---------------------------------------------------------------- 8 · pista tres: ¡35 pagos!
etiqueta(c['c8'] + 0.02)
teclea(E['jueves'] - 0.05, 'JUEVES 4 DE FEBRERO · 8:36 P. M.', 0.6, -18)
q = E['cuenta8'][0] - 0.1
ef(q - 0.05, 'puerta_metal', -13, 0, 0.5, r=1.3)
poner(q, trancazo(50, 0.3), -9, 0, G)
for i, t in enumerate(E['vuelos']):
	poner(t, fiu(700 + 26 * i, 1500 + 50 * i, 0.13), -19 + 2 * (i % 5 == 0), (-0.7, 0.4, -0.2, 0.7, 0)[i % 5])
poner(q + 0.1, aletea(E['cuenta8'][1] - q + 0.35, 13), -19, [-0.4, 0.4])
cuenta(*E['cuenta8'], 600, 2400, -18, 0.05)
q = E['cuenta8'][1]
ef(q - 0.03, 'golpe_bajo', -9, pista=G)
ef(q - 0.02, 'caja_registradora', -13, 0, 0.8, sale=0.25)

# ---------------------------------------------------------------- 9 · cerrado, cerrado y feriado
teclea(c['c9'] + 0.02, '¿POR QUÉ ESE DÍA?', 0.5, -20)
for i, t in enumerate(E['ventanas']):
	ef(t - 0.12, 'whoosh_mid', -18, 0.3, 0.9, r=1.6, lado=[(-0.9, 0.9, -0.9)[i], 0])
	ef(t + 0.02, 'golpe_puerta', -15, 0, 0.25, r=(1.1, 1.0, 0.92)[i], pista=G)
for i, t in enumerate(E['letreros']):
	ef(t - 0.02, 'cuelga', -15, 0, 0.4, r=1.1)
	poner(t - 0.01, tecla(0.7), -9, 0, G)
	ef(t, 'golpe_seco', -9, 0, 0.25, r=(1.1, 1.0, 0.9)[i], pista=G)
	ef(t + 0.05, 'fierro', -22, 0, 0.35, r=1.5)
q = E['letreros'][2]  # feriado: farolitos y cohetitos
for i in range(5):
	poner(q + 0.12 + 0.09 * i, pop(900 + 110 * i, 2100 + 160 * i, 0.05, 0.6), -21, (-0.6, 0.5, 0, 0.7, -0.3)[i])
q, u = E['timbres']
for i, (f, v, cual, l) in enumerate(((1180, 21, 'viejo', -0.7), (760, 13, 'grave', 0.1), (990, 16, 'agudo', 0.7))):
	poner(q + 0.05 * i, timbre(f, u - q - 0.05 * i - 0.02, v, cual), (-19, -23, -23)[i], l)
ef(E['nadie'] - 0.03, 'golpe_bajo', -10, pista=G)

# ---------------------------------------------------------------- 10 · calle Júpiter… y el barco prohibido
teclea(c['c10'] + 0.04, 'MANILA, FILIPINAS', 0.5, -20)
poner(c['c10'], aletea(E['jupiter'] - c['c10'], 12), -21, [-0.6, 0.3])
for i in range(6):
	poner(c['c10'] + 0.05 + 0.16 * i, fiu(800, 1500, 0.15), -23, (-0.6, 0.6)[i % 2])
q = E['jupiter'] + 0.05
ef(q - 0.02, 'fierro', -14, 0, 0.5, r=1.05)  # tiembla el letrero de la calle
ef(q, 'destello', -14, r=1.05)
q = E['zarpa']
ef(q - 0.08, 'whoosh_low', -13, 0.1, 1.0, r=1.4, lado=[-0.8, 0.2])
ef(q + 0.1, 'barco', -13, 0, 1.0, r=1.15, lado=-0.2, sale=0.35)
ef(q + 0.1, 'olas_suaves', -20, 0.2, 2.2, sale=0.5)
q = E['prohibe']
ef(q - 0.03, 'sello', -8, 0, 0.45, pista=G)
ef(q - 0.02, 'golpe_bajo', -11, pista=G)
nota_papel(E['prohibido'] + 0.1, 0, -17)
q = E['alarma'] - 0.05
poner(q, sirena(c['c11'] - q - 0.02), -14, [-0.5, 0.5])
cuenta(*E['cuenta10'], 2300, 700, -16, 0.045)
ef(E['cuenta10'][1] - 0.02, 'golpe_seco', -13, 0, 0.25, r=0.9, pista=G)

# ---------------------------------------------------------------- 11 · ¡yo ni sé nadar!
q = c['c11']
ef(q - 0.03, 'silbido_baja', -18, 0, 0.3, r=1.7)
poner(q + 0.13, patito(900, 0.15), -9, -0.1)
poner(q + 0.3, patito(1010, 0.12), -13, 0.1)
ef(q + 0.1, 'resorte2', -17, r=1.2)
ef(q + 0.16, 'chapoteo', -14, 0, 0.6, r=1.1, sale=0.3)
poner(E['nadar'] + 0.12, patito(820, 0.17), -13, 0.1)

# ---------------------------------------------------------------- 12 · escribieron mal «fundación»
q = c['c12']
ef(q - 0.04, 'papel', -14, 0, 0.45, r=1.1, lado=[-0.6, 0])
u, m = E['lapiz']
ef(u - 0.28, 'whoosh_mid', -18, 0.3, 0.9, r=1.7, lado=[0.8, 0.1])
poner(u, lapiz(m - u), -14, [-0.15, 0.3])
q = E['devuelve']
ef(q - 0.14, 'whoosh_low', -14, 0.1, 0.8, r=2.0)
ef(q - 0.025, 'sello', -4, 0, 0.6, pista=G)
poner(q - 0.02, trancazo(52, 0.3), -8, 0, G)
cuenta(*E['cuenta12'], 1100, 2300, -17, 0.05)
ef(E['cuenta12'][1] - 0.05, 'campana_doble', -16, 0, 0.6, sale=0.25)

# ---------------------------------------------------------------- 13 · lo que sí se fue
q = c['c13']
ef(q - 0.05, 'whoosh_low', -15, 0.1, 1.1, r=1.2, lado=[-0.4, 0.4])
poner(q, aletea(c['c14'] - q, 8.5), -17, [-0.3, 0.3])
poner(q + 0.02, aletea(c['c14'] - q, 11), -22, [0.7, 0.5])
poner(E['volaron'] - 0.5, risita(5), -13, 0.35)  # el virus va de pasajero
q = E['ochenta']
ef(q - 0.03, 'golpe_bajo', -10, pista=G)
ef(q, 'brillo', -17, 0, 0.8, sale=0.3)

# ---------------------------------------------------------------- 14 · los periódicos
for i, t in enumerate(E['diarios']):
	ef(t - 0.16, 'whoosh_mid', -14, 0.3, 0.9, r=1.7, lado=[(0.7, -0.7)[i], 0])
	ef(t - 0.01, 'papeles', -11, 0, 0.35, r=1.1)
	poner(t - 0.01, trancazo(58 - 6 * i, 0.5), -12, 0, G)

# ---------------------------------------------------------------- 15 · caso… ¡abierto!
q = c['c15']
ef(q - 0.1, 'papel_aire', -14, 0, 0.35, r=0.9, lado=[-0.7, 0])
nota_papel(q + 0.12, 0, -16)
q = E['sella']
ef(q - 0.2, 'whoosh_low', -13, 0.1, 0.9, r=1.8)
ef(q - 0.025, 'sello', -3, 0, 0.6, pista=G)
poner(q - 0.02, trancazo(44, 0.35), -5, 0, G)
ef(q - 0.02, 'golpe_bajo', -7, pista=G)

# ---------------------------------------------------------------- 16 · angelito de disfraz
q = c['c16']
ef(q - 0.02, 'whoosh_high', -17, 0.05, 0.5, r=1.4)
q = E['aureola']
ef(q - 0.02, 'resorte_t', -13, r=1.25)
ef(q + 0.02, 'polvo_magico', -13, 0, 1.0, sale=0.3)
poner(q, pop(500, 1300, 0.08), -13)

# ---------------------------------------------------------------- 17 · ¿cuál es tu contraseña?
q = c['c17']
poner(q, cabezal(0.22, 5, 240), -20, -0.2)  # se le acerca, rechinando
ef(q, 'puerta_chilla', -21, 0, 0.35, r=1.7, lado=-0.2)
q = E['espia']
poner(q, boing(260, 620, 0.2), -15, 0.6)
poner(q + 0.22, risita(3, 1.2, 0.09), -19, 0.6)

# ---------------------------------------------------------------- 18 · uno, dos, tres, cuatro
teclea(c['c18'] - 0.02, 'LA CONTRASEÑA', 0.35, -20)
for i, t in enumerate(E['teclas']):  # caen las teclas de oro y el virus apunta
	poner(t - 0.01, tecla(0.55), -3, (-0.45, -0.15, 0.15, 0.45)[i], G)
	poner(t - 0.01, trancazo(70 + 6 * i, 0.15), -10, 0, G)
	ef(t + 0.02, 'una_moneda', -19, 0, 0.3, r=1.0 + 0.1 * i, lado=(-0.4, -0.1, 0.1, 0.4)[i])
	poner(t + 0.12, lapiz(0.16, 14), -17, 0.1)
q = E['teclas'][3] + 0.12
poner(q, boing(300, 800, 0.22), -12, 0)
poner(q + 0.16, risita(4, 1.1, 0.1), -14, 0)

# ---------------------------------------------------------------- 19 · ¡ay, Memo!
for i, (d, f, l) in enumerate(((0, 200, -0.3), (0.035, 170, 0.5), (0.08, 240, 0.05))):
	poner(E['palmada'] + d, palmada(f), -6 - 2 * i, l, G)
for i, t in enumerate(E['papel19']):
	poner(t, tiron(290 + 20 * i), -14, 0)
poner(c['c19'] + 0.42, risita(5, 1.0, 0.11), -13, -0.5)

# ---------------------------------------------------------------- 20 · eh… ¡SUSCRÍBANSE!… y se va la luz
for i, t in enumerate(E['ojos20']):
	ef(t, 'parpadeo', -14, 0, 0.24, r=1.1, lado=(-0.3, 0.3)[i])
q = E['cuelga']
ef(q - 0.12, 'silbido_baja', -15, 0.3, 0.6, r=1.7, sale=0.03)
ef(q + 0.1, 'golpe_puerta', -9, 0, 0.2, r=1.25, pista=G)
ef(q + 0.12, 'resorte_t', -18, r=0.95)
suena_boton(E['pica'])
ef(E['pica'] + 0.05, 'gente_confeti', -15, 0, 0.6, sale=0.2)
q = E['oscuro']  # se va la luz…
poner(q, apagon(0.34, 210, 40), -11)
ef(q - 0.02, 'apaga', -11, 0, 0.3)
q = E['vuelve']  # …y la linterna vuelve a encontrar a Doña Tinta
poner(q - 0.01, raton(1500), -8, 0, G)
ef(q, 'luz', -18, 0, 0.3, r=0.9)
ef(q + 0.02, 'whoosh_high', -17, 0.05, 0.4, r=1.4)

# ---------------------------------------------------------------- fondos: el cuarto de las máquinas, el puerto y la noche
z = zumbido()
ambiente(z, [(0, -37), (c['c4'] - 0.05, -37), (c['c4'], -42), (E['apaga'], -38), (E['apaga'] + 0.1, -99), (c['c6'], -99), (c['c6'] + 0.1, -42), (c['c7'], -40), (c['c8'], -38), (c['c9'], -38), (c['c9'] + 0.05, -99), (c['c15'], -99),
	(c['c15'] + 0.1, -38), (E['oscuro'], -38), (E['oscuro'] + 0.05, -99), (E['vuelve'], -99), (E['vuelve'] + 0.05, -37), (FIN, -37)])
ambiente('olas_suaves', entre(E['zarpa'], c['c12'], -29, 0.15), 5)
ambiente('viento', entre(c['c13'], c['c14'], -31, 0.2), 6)
ambiente('grillos', entre(c['c9'], E['timbres'][0], -36, 0.2), 7)

# ---------------------------------------------------------------- las voces
TINTA = 'equalizer=f=240:t=q:w=0.9:g=2,equalizer=f=3000:t=q:w=0.9:g=-2.5,highshelf=f=7500:g=1.5'  # más calientita: es aguda y habla mucho
CLIMAS['maquinas'] = {'tono': LIMPIO, 'cuartos': ((0.42, -18, 11),)}  # cuarto chico, lleno de máquinas
CLIMAS['puerto'] = {'tono': LIMPIO}
CLIMAS['tinta'] = {'tono': TINTA, 'cuartos': ((0.42, -18, 11),)}
CLIMAS['tinta_puerto'] = {'tono': TINTA}
CLIMAS['pasado'] = {'tono': TINTA, 'cuartos': ((0.7, -17, 12),)}
QUIEN = {'hack': 'tinta', 'mil': 'tinta', 'porque': 'maquinas', 'fue': 'investiga', 'callaron': 'tinta', 'pista1': 'investiga', 'pista2': 'investiga', 'pista3': 'investiga', 'correo': 'tinta', 'ano': 'tinta', 'jueves': 'pasado',
	'cerrado': 'pasado', 'jupiter': 'tinta_puerto', 'nadar': 'puerto', 'fundacion': 'tinta', 'volaron': 'pasado', 'fbi': 'pasado', 'abierto': 'investiga', 'ven': 'maquinas', 'clave': 'tinta', 'cuenta': 'maquinas', 'ay': 'tinta', 'eh': 'maquinas'}
EXTRA = {'hack': 1.5, 'mil': 1.0, 'fue': 3.0, 'abierto': 2.0, 'pista1': 1.6, 'pista2': 1.6, 'pista3': 1.6, 'eh': 1.5, 'porque': 1.0, 'ay': 1.0}
seco, V = voces('TIM', EXTRA, (), QUIEN)
i, j = int((E['cinta'] + 0.01) * SR), int((c['c6'] - 0.01) * SR)  # con la boca tapada se oye «mmm»
if j > i:
	for x in (seco[:, None], V):
		for k in range(x.shape[1]):
			t = x[:, k].copy()
			tapado = filtrar(t[max(0, i - 4800):j + 4800].copy(), 'lowpass=f=820:p=2,lowpass=f=1500:p=1,equalizer=f=300:t=q:w=1:g=5,volume=4dB')[min(i, 4800):][:j - i]
			r = np.minimum(1, np.minimum(np.arange(j - i), np.arange(j - i)[::-1]) / 700)
			x[i:j, k] = t[i:j] * (1 - r) + tapado * r
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', os.path.join(S.base, 'musica.wav'), '-af', 'volume=-3dB,bass=g=5:f=95:w=0.8', os.path.join(S.base, 'musica_grave.wav')], check=True)  # más cuerpo en los bajos
S.GOLPES *= 10 ** (1.5 / 20)
S.AMBIENTE *= 10 ** (4 / 20)
mezclar(seco, V, musica='musica_grave.wav', debajo=-12.2,
	manda=((E['hack'] + 0.25, E['me'] + 0.6, -5), (E['cuenta1'][1] + 0.3, c['c3'], -5), (E['memo'] + 0.36, c['c5'], -4), (E['apaga'], c['c6'], -7), (E['sale'] + 0.36, c['c7'], -5), (c['c7'] + 0.7, E['escondieron'] - 0.1, -8),
		(E['yYo'] - 0.35, E['yYo'] - 0.06, -7), (E['cuenta8'][1] + 0.3, c['c9'], -4), (E['letreros'][0] + 0.1, E['ventanas'][1], -8), (E['zarpa'] - 0.3, E['zarpa'] + 0.2, -8), (c['c11'] - 0.1, c['c11'] + 0.1, -6), (E['devuelve'] + 0.35, c['c13'], -5),
		(c['c13'], E['volaron'] - 0.6, -9), (E['finVolaron'] - 0.1, c['c14'] + 0.1, -6), (c['c14'], c['c14'] + 0.15, -7), (E['finFbi'] - 0.05, c['c15'] + 0.05, -6), (E['caso'] + 0.3, E['abierto'] - 0.08, -7), (E['sella'] + 0.4, c['c16'], -4),
		(E['fui'] + 0.35, c['c17'], -4), (E['finClave'] - 0.05, c['c18'], -7), (E['teclas'][3] + 0.35, c['c19'], -4), (E['finAy'] - 0.1, c['c20'] + 0.3, -5), (E['pica'] + 0.15, E['oscuro'], -4), (E['oscuro'], FIN, -7)),
	calla=((E['timbres'][0], c['c10'], -3), (E['cinta'] + 0.05, E['apaga'], -4)))
