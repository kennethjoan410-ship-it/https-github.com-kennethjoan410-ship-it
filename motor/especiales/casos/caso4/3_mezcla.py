"""Mezcla de «¿Fue Memo?», caso 4 (¿Quién se robó la Copa del Mundo?): voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/casos/caso4/: voz_*.wav (../1_voz.py), musica.wav (2_musica.py), y los sonidos de ../sonidos.txt.
La máquina de escribir, el papel que se rompe, el olfateo y el SLUUURP se hacen aquí mismo, con números.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from estudio import *  # noqa: E402,F403

E, T = abrir('caso4')
FIN = E['fin']
G = 'GOLPES'
c = {k: E[k] for k in E if k[0] == 'c' and k[1:2].isdigit()}
NADA = [(FIN + 1, -99)]


# ---------------------------------------------------------------- ruidos hechos aquí
def tecla(r=1.0, fuerte=0.0):
	"""una tecla de máquina de escribir: el martillito, el rebote y el golpecito del rodillo"""
	u = np.arange(int(0.075 * SR)) / SR
	g = azar.standard_normal(len(u)) * np.exp(-u / 0.0021)
	y = 0.95 * g + 0.5 * np.sin(2 * np.pi * 2380 * r * u) * np.exp(-u / 0.006) + 0.42 * np.sin(2 * np.pi * 960 * r * u) * np.exp(-u / 0.011)
	y += (0.7 + fuerte) * np.sin(2 * np.pi * 185 * r * u) * np.exp(-u / (0.013 + 0.012 * fuerte))
	k = int(0.019 * SR)
	y[k:] += 0.33 * g[:-k]
	y = filtrar(y.astype(np.float32), 'highpass=f=110,lowpass=f=8200')
	return bordes(y / (np.abs(y).max() + 1e-9) * 0.8, 0.0003, 0.012)


def escribe(lista, db, lados=(-0.3, 0.3), r=1.0, campana=False):
	for i, t in enumerate(lista):
		k = i / max(1, len(lista) - 1)
		poner(t, tecla(r * azar.uniform(0.93, 1.08)), db + azar.uniform(-1.6, 0.6), lados[0] + (lados[1] - lados[0]) * k)
	if campana:  # llega al final del renglón: ¡tin!
		ef(lista[-1] + 0.07, 'campanita', db + 2, 0, 0.5, r=1.45, lado=lados[1], sale=0.25)


def rasgar(d=0.3, agudo=1.0, fibras=260):
	"""papel que se rompe: muchas fibras que truenan, cada vez más seguido"""
	m = int(d * SR)
	y = np.zeros(m + 1200)
	t = 0.0
	while t < d:
		i, k = int(t * SR), int(azar.uniform(50, 320))
		y[i:i + k] += azar.standard_normal(k) * np.exp(-np.arange(k) / (k * 0.24)) * azar.uniform(0.25, 1.0)
		t += azar.exponential(1 / (fibras * (0.5 + 1.1 * t / d)))
	y = y[:m] + 0.16 * azar.standard_normal(m)
	w = np.linspace(0, 1, m)
	bajo = filtrar(y.astype(np.float32), f'highpass=f=700,lowpass=f={int(3000 * agudo)}')
	alto = filtrar(y.astype(np.float32), f'highpass=f={int(1700 * agudo)},lowpass=f=9500')
	z = bajo * (1 - 0.6 * w) + alto * (0.45 + 0.75 * w)
	return bordes((z / (np.abs(z).max() + 1e-9) * 0.85 * np.interp(w, [0, 0.12, 0.8, 1], [0.55, 1, 0.95, 0.5])).astype(np.float32), 0.002, 0.03)


def olfatea(r=1.0):
	"""snif-snif: dos jaloncitos de aire por la nariz"""
	d = 0.17
	m = int(d * SR)
	u = np.arange(m) / SR
	y = np.zeros(m)
	for t0, largo, f in ((0.0, 0.066, 1.0), (0.088, 0.08, 1.22)):
		w = np.clip((u - t0) / largo, 0, 1)
		forma = np.sin(np.pi * w ** 0.7) ** 1.4 * ((u >= t0) & (u < t0 + largo))
		x = filtrar(azar.standard_normal(m).astype(np.float32), f'highpass=f={int(900 * f * r)},lowpass=f={int(4600 * r)},equalizer=f={int(1900 * f * r)}:t=q:w=1.6:g=11')
		y += forma * x / (np.abs(x).max() + 1e-9)
	return bordes((y / (np.abs(y).max() + 1e-9) * 0.8).astype(np.float32), 0.002, 0.01)


def sorbo(d=0.5, r=1.0):
	"""SLUUURP: aire con burbujitas que sube, y al final se acaba de golpe"""
	m = int(d * SR)
	u = np.arange(m) / SR
	w = u / d
	aire = azar.standard_normal(m)
	partes = [filtrar(aire.astype(np.float32), f'highpass=f={int(a * r)},lowpass=f={int(b * r)},equalizer=f={int(p * r)}:t=q:w=2.2:g=13') for a, b, p in ((420, 2300, 850), (700, 3400, 1500), (1100, 5200, 2500))]
	partes = [p / (np.abs(p).max() + 1e-9) for p in partes]
	z = partes[0] * np.clip(1 - 2 * w, 0, 1) + partes[1] * (1 - np.abs(2 * w - 1)) + partes[2] * np.clip(2 * w - 1, 0, 1)
	burbuja = np.zeros(m)  # el líquido tiembla: gorgoteos sueltos
	t = 0.0
	while t < d - 0.03:
		k = int(azar.uniform(0.012, 0.03) * SR)
		i = int(t * SR)
		f0 = azar.uniform(380, 620) * r * (1 + 1.1 * t / d)
		n_ = min(k, m - i)
		x = np.arange(n_) / SR
		burbuja[i:i + n_] += np.sin(2 * np.pi * (f0 * x + 6000 * x ** 2)) * np.sin(np.pi * np.arange(n_) / k) ** 2 * azar.uniform(0.4, 1)
		t += azar.uniform(0.018, 0.042)
	tiembla = 0.55 + 0.45 * np.interp(u, np.arange(0, d + 0.03, 0.022), azar.uniform(0, 1, len(np.arange(0, d + 0.03, 0.022))))
	y = (0.75 * z * tiembla + 0.55 * burbuja) * np.interp(w, [0, 0.1, 0.55, 0.93, 1], [0, 0.6, 0.85, 1, 0.1])
	return bordes((y / (np.abs(y).max() + 1e-9) * 0.85).astype(np.float32), 0.006, 0.012)


def ladra(t, db, r=1.45, lado=0.0, pregunta=False):
	"""Pickles: un perrito chiquito, ladrido corto y agudo; si pregunta, termina para arriba"""
	ef(t, 'perro2', db, 0.0, 0.17, r=[r * 0.92, r * 1.3] if pregunta else r, lado=lado, entra=0.003, sale=0.05)


def cambio(t, db=-19, r=1.9, cual='whoosh_mid'):
	"""el cambio de toma"""
	ef(t - 0.05, cual, db, 0.3 if cual == 'whoosh_mid' else 0.1, 1.0, r=r)


# ---------------------------------------------------------------- ambientes: a qué suena cada lugar
ambiente('gente', entre(0, c['c2'], -33), 3)  # la exposición
ambiente('lluvia', [(0, -99), (c['c2'] - 0.03, -99), (c['c2'] + 0.1, -21), (E['falta'], -22), (E['falta'] + 0.15, -30), (c['c3'], -30), (c['c3'] + 0.1, -26), (c['c5'] - 0.03, -26), (c['c5'] + 0.02, -99)] + NADA, 4)
ambiente('viento', entre(c['c2'], c['c5'], -33), 5)
ambiente('goteo_cueva', entre(c['c2'], c['c5'], -30), 6)  # goteras del callejón
ambiente('gente', entre(c['c5'], c['c6'], -40), 7)
ambiente('gente', entre(c['c6'], c['c7'], -35), 8)
ambiente('noche', entre(c['c7'], c['c8'], -36), 9)
ambiente('viento', entre(c['c8'], c['c9'], -33), 10)
ambiente('aves', entre(c['c10'], c['c12'], -28), 11)  # el parque
ambiente('viento', entre(c['c10'], c['c12'], -37), 12)
ambiente('noche', entre(c['c12'], c['c14'], -38), 13)
ambiente('gente', entre(c['c14'], c['c15'], -30), 14)  # el público del teatro
ambiente('lluvia', entre(c['c15'], c['c15b'], -28), 15)
ambiente('olas_suaves', entre(c['c16'], c['c17'], -27), 16)  # Río de Janeiro
ambiente('grillos', [(0, -99), (E['apaga'], -99), (E['apaga'] + 0.05, -26), (E['prende16'] - 0.03, -26), (E['prende16'], -99), (c['c19'] + 0.02, -99), (c['c19'] + 0.08, -15), (E['sorbo'][0] - 0.04, -15), (E['sorbo'][0], -34), (E['sorbo'][1], -34), (E['sorbo'][1] + 0.06, -17), (E['es'] - 0.05, -18), (E['es'] + 0.1, -99)] + NADA, 17)  # silencio incómodo
ambiente('lluvia', [(0, -99), (c['c17'] - 0.02, -99), (c['c17'] + 0.08, -27), (c['c18b'] - 0.05, -25), (c['c18b'], -32), (c['c19'], -32), (c['c19'] + 0.05, -29), (c['c21'] - 0.05, -28), (c['c21'] + 0.05, -23), (E['llena'], -23), (E['vuelve'], -99)] + NADA, 18)
# el reloj de «¿de quién sospechas?»
tt = seguido('tictac_mesa', S.dur, 21, 0.0)
ambiente(tt, [(0, -99), (c['c9'] + 0.02, -99), (c['c9'] + 0.1, -25), (E['fotos'][3], -21), (c['c10'] - 0.1, -17), (c['c10'] - 0.07, -99)] + NADA)

# ---------------------------------------------------------------- 1 · ¡se robaron la COPA del MUNDO!
ef(0.0, 'golpe_bajo', -8, r=1.05, pista=G)
ef(0.0, 'gente_asombro', -13, 0.06, 0.95, r=1.05, sale=0.3)  # el salón se queda sin aire
ef(0.02, 'tela_rapida', -15, r=1.1, lado=-0.3)  # se agarra la cabeza
for i in range(5):  # el hueco de la copa parpadea en la vitrina
	poner(0.14 + 0.23 * i, tic((1900, 1500)[i % 2], 0.03), -21, 0.5)
q = E['copa']
ef(q - 0.02, 'golpe_bajo', -8, r=1.15, pista=G)
ef(q - 0.01, 'resorte_c', -14, r=1.2, lado=-0.3)  # le brinca la gorra
ef(q + 0.05, 'llaves_mano', -17, 0, 0.35, r=1.1, lado=-0.3)
q = E['mundo']
ef(q - 0.02, 'golpe_bajo', -6, r=0.95, pista=G)
ef(q - 0.02, 'golpe_concreto', -15, 0, 0.4, r=1.1, pista=G)
ef(q + 0.04, 'gente_asombro', -19, 0.06, 0.6, r=1.15, lado=0.4, sale=0.2)

# ---------------------------------------------------------------- 2a · Londres, 1966: sale de la neblina
t = c['c2']
cambio(t, -17, 1.6, 'whoosh_low')
escribe(E['tLondres'], -15, (-0.4, 0.4), campana=True)
pasos([t + 0.0] + E['pasosI'], 'tacones', (0.07, 0.47, 0.26), -8, r=0.86, lados=(0.1, -0.1), largo=0.12, sube=3)  # pasos en la piedra mojada
for i, q in enumerate([t + 0.0] + E['pasosI']):
	ef(q + 0.005, 'charco', -20 + 0.6 * i, 0.2 + 0.2 * i, 0.36 + 0.2 * i, r=1.25, sale=0.09)
q = E['prende']  # ¡clic!: la linterna
ef(q - 0.01, 'enciende', -9, 0, 0.16, r=1.2, lado=0.3, pista=G)
ef(q + 0.02, 'luz', -18, 0, 0.5, r=0.9, lado=0.3)

# ---------------------------------------------------------------- 2b · el cartel… y la copa DESAPARECE
t = E['falta'] - 0.04
ef(t - 0.03, 'aire', -14, r=0.95, lado=[-0.6, 0.1])  # la luz recorre la pared
q = E['halla']
ef(q - 0.02, 'golpe_seco', -16, 0, 0.25, r=0.9)
ef(q, 'destello', -20, r=0.95)
for i, q in enumerate(E['asoma']):  # se asoma un guante
	ef(q - 0.02, 'tela_rapida', -13 - i, r=1.35, lado=0.5)
	poner(q, pop(260, 520, 0.05, 0.1), -19 - i, 0.5)
ef(E['brillaCopa'], 'destello', -14, r=1.2)
q = E['guante']
ef(q - 0.02, 'aire', -15, r=1.3, lado=[0.9, 0.1])
ef(q + 0.13, 'tela', -17, 0, 0.16, r=1.6, lado=0.1)  # la agarra
q = E['arranca']  # ¡RRRIP!
poner(q - 0.01, rasgar(0.34), -5, [0.0, 0.7], pista=G)
ef(q - 0.01, 'golpe_bajo', -9, r=1.2, pista=G)
ef(q + 0.16, 'whoosh_high', -13, 0.1, 0.7, r=1.7, lado=[0.1, 0.9])
for i in range(5):  # caen pedacitos de papel
	ef(q + 0.42 + 0.09 * i, 'papel_corto', -22 - i, 0.33, 0.42, r=1.8 + 0.1 * (i % 2), lado=(-0.3, 0.2, -0.1, 0.4, 0)[i])
q = E['salta']  # ¡se fue corriendo!
pasos([q - 0.02, q + 0.1, q + 0.215, q + 0.325, q + 0.43], 'corre_calle', (0.06, 0.25, 0.50), -12, r=1.2, lados=(0.3, 0.95), largo=0.1, sube=-7)
ef(q, 'aire', -16, r=1.2, lado=[0, 0.8])  # y la luz detrás

# ---------------------------------------------------------------- 3 · ¿y por qué me ven a mí?
t = c['c3']
ef(t - 0.03, 'foco_flash', -14, 0, 0.22, r=0.85, sale=0.16, pista=G)  # ¡luz!
ef(t - 0.03, 'enciende', -12, 0, 0.1, r=0.8, pista=G)
ef(t - 0.02, 'golpe_bajo', -8, r=1.1, pista=G)
ef(t + 0.05, 'tela_rapida', -14, r=1.15)  # ¡manos arriba!
for d in (0.3, 0.42):
	ef(t + d, 'parpadeo', -18, 0, 0.24, r=1.15)
q, u = E['levanta']  # la sombra levanta la copa…
ef(q, 'aire', -17, r=0.8, lado=0.5)
ef(u - 0.02, 'destello', -17, r=0.9, lado=0.6)
ef(u - 0.12, 'vitoreo', -15, 0.4, 0.4 + E['voltea1'] - u + 0.16, r=1.0, lado=0.5, entra=0.1, sale=0.03, filtro='lowpass=f=1500')  # …y oye al estadio
q, u = E['esconde1']  # voltea: ¡aquí no pasó nada!
poner(E['voltea1'], tic(900, 0.03), -16, 0.5)
ef(q - 0.02, 'whoosh_high', -13, 0.1, 0.6, r=2.1, lado=[0.7, 0.4])
ef(u - 0.01, 'golpe_seco', -17, 0, 0.2, r=1.3, lado=0.4)

# ---------------------------------------------------------------- 4 · ¿Fue Memo?
t, q = c['c4'], E['memo']
cambio(t, -16, 1.7)
escribe(E['tCaso'], -18, (-0.5, 0.5))
u = E['sube4']  # se asoma detrás de la caja
ef(u, 'golpe_puerta', -17, 0, 0.14, r=1.5)
poner(u + 0.02, pop(300, 900, 0.09), -13)
ef(u + 0.12, 'ojos', -14, 0, 0.42, r=1.15)
for i, d in enumerate((-0.02, 0.115, 0.25)):  # fue… Me… mo
	ef(q + d, 'golpe_bajo', (-14, -12, -7)[i], r=(1.3, 1.2, 1.0)[i], pista=G)
	poner(q + d, pop(260 + 60 * i, 800 + 150 * i, 0.09), -14, (-0.4, 0, 0.4)[i])
ef(q + 0.25, 'titulo_metal', -16, r=1.0)
u = E['baja4']  # …y se esconde
ef(u - 0.03, 'silbido_baja', -18, 0.3, 0.55, r=1.4)
ef(u + 0.12, 'golpe_puerta', -16, 0, 0.14, r=1.3)

# ---------------------------------------------------------------- 5 · pista uno: las estampillas
t = c['c5']
cambio(t, -17, 1.7, 'whoosh_low')
ef(t + 0.03, 'carta', -13, 0.08, 0.23, r=0.95, lado=-0.3)  # la etiqueta
for i, q in enumerate(E['lupa'][:4]):  # la lupa pasea
	ef(q - 0.14, 'aire', -18, r=1.05 + 0.08 * i, lado=[(0.8, 0.5, -0.4, 0.3)[i], (0.4, -0.4, 0.3, -0.1)[i]])
	poner(q + 0.03, gema((2500, 2900, 3300, 2700)[i], 0.07), -21, (0.4, -0.4, 0.3, -0.1)[i])
ef(E['letras3'], 'whoosh_low', -15, 0.1, 0.8, r=1.8)
q = E['millones']  # ¡clin!: tres millones
ef(q - 0.02, 'golpe_bajo', -7, pista=G)
ef(q - 0.02, 'caja_registradora', -14, 0.42, 1.25, r=1.1, sale=0.25)
ef(q + 0.1, 'lluvia_monedas', -17, 0.0, 1.1, r=1.1, sale=0.5)
for i in range(7):  # brillitos
	poner(q - 0.25 + 0.06 * i, gema(3000 + 350 * (i * 3 % 5), 0.09), -23, (-0.6, 0.5, -0.3, 0.6, 0, -0.5, 0.3)[i])
ef(E['deLibras'] - 0.02, 'sello', -13, 0, 0.35, r=1.15, pista=G)
for d in (0.0, 0.16, 0.5):  # el señor de la estampilla mira a los lados
	ef(E['noToco'] + d, 'parpadeo', -19, 0, 0.24, r=1.0 + 0.2 * d)
q = E['yoQue']  # ¿y yo qué?
poner(q - 0.01, pop(420, 1150, 0.08), -15, 0.4)
ef(q + 0.16, 'papel_corto', -14, 0.6, 0.9, r=1.3)
ef(q + 0.2, 'negado', -19, 0, 0.2, r=1.2)

# ---------------------------------------------------------------- 6 · la excusa del vigilante
t = c['c6']
cambio(t, -17)
ef(t + 0.06, 'latigo2', -15, r=1.05, lado=0.4)  # dedo para arriba
for i, q in enumerate((t + 0.02, t + 0.5, E['fallo'] + 0.02)):  # le suenan las llaves
	ef(q, 'llaves_mano', -17 - i, 0.02 + 0.17 * i, 0.3 + 0.15 * i, r=1.0 + 0.05 * i, lado=-0.4)
ef(E['fallo'] - 0.01, 'golpe_bajo', -10, r=1.15, pista=G)
ef(E['nota6'], 'papel_aire', -17, 0, 0.2, r=1.1, lado=0.4)
q, u = E['almohada'], E['paf']  # abre los brazos… y se cae la almohada
ef(E['encoge'], 'tela', -14, 0, 0.4, r=1.3)
ef(q, 'silbido_baja', -13, 0.12, 0.12 + 0.36 * 1.5, r=1.5, lado=[-0.3, -0.5], sale=0.03)
ef(u - 0.02, 'nube', -6, 0, 0.45, r=0.95, lado=-0.4, pista=G)
ef(u - 0.01, 'golpe_seco', -13, 0, 0.25, r=0.8, lado=-0.4, pista=G)
ef(u + 0.05, 'alas', -23, 1.41, 1.95, r=1.3, lado=-0.3, entra=0.02, sale=0.3)  # vuelan plumas
for i in range(2):  # le suda la frente
	ef(E['laCopa2'] + 0.06 + 0.16 * i, 'gotas', -16, 0.05, 0.13, r=1.2 + 0.15 * i, lado=0.3 - 0.6 * i)

# ---------------------------------------------------------------- 7 · pista dos: la carta
t = c['c7']
cambio(t, -17, 1.7, 'whoosh_low')
ef(t + 0.03, 'carta', -13, 0.08, 0.23, r=0.95, lado=-0.3)
q, u = E['sobre']  # llega el sobre
ef(q - 0.02, 'papel_aire', -12, 0, 0.23, r=0.75, lado=[0.8, 0])
ef(u - 0.13, 'carta', -7, 0, 0.23, r=1.0, pista=G)  # ¡plap!, en la mesa
ef(u - 0.01, 'golpe_seco', -13, 0, 0.3, r=0.85, pista=G)
q, u = E['abreSobre']  # truena el sello de cera
poner(q, tic(700, 0.03), -12)
poner(q + 0.02, rasgar(0.17, 0.8, 150), -16)
q, u = E['saleCarta']
ef(q, 'papel_corto', -12, 0.55, 0.9, r=0.85)
ef(q + 0.22, 'arruga', -19, 0.1, 0.42, r=1.1)
escribe(E['tCarta'], -17, (-0.4, 0.4))
for i, q in enumerate(E['tQuince']):  # 1 5 , 0 0 0: con toda la fuerza
	poner(q, tecla(0.72 + 0.03 * i, 0.9), -11 + 0.3 * i, -0.3 + 0.12 * i, pista=G)
	ef(q, 'golpe_bajo', -15, 0, 0.12, r=1.5, pista=G)
ef(E['tQuince'][-1] + 0.12, 'campanita', -17, 0, 0.6, r=1.35, lado=0.4, sale=0.3)
q = E['oiga']  # la estampilla del sobre también oyó
poner(q - 0.01, pop(420, 1150, 0.08), -11, 0.4)
ef(q + 0.02, 'negado', -20, 0, 0.2, r=1.25, lado=0.4)

# ---------------------------------------------------------------- 8 · atrapan al de la carta… pero NO la tiene
t = E['atrapan']
cambio(c['c8'], -15, 1.6)
ef(t - 0.06, 'silbato', -17, 0, 0.6, r=1.03, lado=0.5, sale=0.12)  # ¡alto ahí!
for i, d in enumerate((0.0, 0.09)):  # se prenden las linternas
	ef(t + d, 'enciende', -14, 0, 0.12, r=0.85 + 0.1 * i, lado=(-0.6, 0.6)[i], pista=G)
pasos([t + 0.05, t + 0.15, t + 0.26, t + 0.36], 'corre_calle', (0.06, 0.25, 0.50), -15, r=0.95, lados=(-0.8, 0.8), largo=0.11, sube=-3)
ef(t + 0.12, 'tela_rapida', -14, r=1.05)  # manos arriba
ef(t + 0.46, 'golpe_seco', -13, 0, 0.3, r=0.9, lado=0.3, pista=G)  # suelta el maletín
ef(t + 0.48, 'fierro', -19, 0, 0.12, r=1.5, lado=0.3)
ef(E['nota8'], 'papel_aire', -17, 0, 0.2, r=1.1)
ef(E['pero'] + 0.05, 'puerta_chilla', -17, 0.02, 0.4, r=1.5, lado=0.3)  # el maletín está vacío
ef(E['palomilla'], 'polilla', -8, 0.12, 1.2, r=1.15, lado=[0.3, 0.7], entra=0.03, sale=0.25)

# ---------------------------------------------------------------- 9 · ¿y tú, de quién sospechas?
cambio(c['c9'], -17)
for i, q in enumerate(E['fotos']):  # A, B, C… y TÚ
	k = (-0.5, 0.5, -0.5, 0.5)[i]
	ef(q - 0.12, 'carta', -14, 0, 0.23, r=1.05 + 0.04 * i, lado=k)
	ef(q + (0.0 if i < 3 else 0.17), 'pin', -18 if i < 3 else -13, 0, 0.2, r=1.0 + 0.05 * i, lado=k, pista=G)
	ef(q - 0.02, 'golpe_bajo', -11, r=1.3 - 0.08 * i, lado=k, pista=G)
ef(E['comenta'], 'whoosh_mid', -21, 0.3, 1.0, r=2.0, lado=[-0.6, 0.6])
ef(c['c10'] - 0.09, 'campanita', -12, 0, 0.6, lado=-0.3)

# ---------------------------------------------------------------- 10 · siete días después… un perrito
for i, q in enumerate(E['dias']):  # se arranca una hoja por día
	k = (0.6, -0.6, 0.7, 0.2, -0.7, -0.2, 0.6)[i]
	poner(q - 0.015, rasgar(0.07, 1.1, 320), -13 + 0.4 * i, 0.0)
	ef(q + 0.02, 'papel_aire', -14 + 0.3 * i, 0, 0.17, r=1.15 + 0.05 * i, lado=[0, k])
ef(E['vuelaCal'], 'whoosh_high', -14, 0.1, 0.8, r=1.5)
for i, q in enumerate(E['patas']):  # patitas con uñitas
	for j, d in enumerate((-0.01, 0.055)):
		ef(q + d, 'puntillas', -12 - 2 * j, 0.045 if (i + j) % 2 else 0.695, 0.12 if (i + j) % 2 else 0.77, r=1.6 + 0.1 * j, lado=-0.7 + 0.17 * i, sale=0.03)
		poner(q + d + 0.004, tic(3100 + 300 * j, 0.016), -22, -0.7 + 0.17 * i)
for i in range(5):  # jadea contento
	q = c['c10'] + 1.75 + 0.19 * i
	ef(q, 'vapor', -29, 0.4 + 0.1 * i, 0.49 + 0.1 * i, r=0.5, lado=-0.3, entra=0.03, sale=0.05)
q, u = E['snif']  # snif, snif
poner(q - 0.02, olfatea(1.0), -8, 0.1)
poner(q + 0.15, olfatea(1.12), -9, 0.2)
q = E['hallazgo']  # ¡un paquete!… y brilla
ef(q - 0.02, 'arruga', -14, 0.1, 0.5, r=1.2, lado=0.4)
poner(q - 0.02, rasgar(0.15, 0.9, 200), -13, 0.4)
ef(q, 'cristal_magico', -13, 0, 0.9, r=1.15, lado=0.4)
ef(q + 0.04, 'destello', -13, r=1.0, lado=0.4)
ladra(q + 0.42, -14, 1.5, 0.0)

# ---------------------------------------------------------------- 11 · ¡encontré la COPA del MUNDO!
t, q = c['c11'], E['alza']
cambio(t, -16)
ef(t + 0.03, 'polvo_magico', -17, 0, 0.9, r=1.0)
ef(q - 0.02, 'whoosh_low', -13, 0.1, 0.8, r=1.7)  # la levanta
ef(E['copa2'] - 0.02, 'golpe_bajo', -9, r=1.05, pista=G)
ef(E['copa2'], 'destello', -13, r=1.05)
ef(E['copa2'] + 0.02, 'gente_confeti', -14)
for i, q in enumerate(E['saltitos'][1:]):  # brincan los dos
	ef(q - 0.01, 'golpe_seco', -15, 0, 0.2, r=1.1, lado=-0.1)
	ef(q + 0.01, 'puntillas', -15, 0.0, 0.1, r=1.5, lado=0.5)
ladra(E['copa2'] + 0.2, -13, 1.45, 0.5)
ladra(E['copa2'] + 0.86, -11, 1.5, 0.5)

# ---------------------------------------------------------------- 12 · ¿y el primer sospechoso?
t = c['c12']
cambio(t, -17, 1.7, 'whoosh_low')
ef(t - 0.02, 'enciende', -17, 0, 0.1, r=0.9, pista=G)
for d in (0.22, 0.31, 0.35):  # parpadea la luz de la oficina
	ef(t + d, 'luz', -21, 0, 0.12, r=1.4)
q = E['entraPerro']  # Pickles también tiene letrero
ef(q - 0.03, 'resorte_t', -16, r=1.35, lado=0.6)
ef(q + 0.1, 'toc', -14, 0, 0.12, r=1.4, lado=0.6)
ladra(q + 0.24, -14, 1.5, 0.6, pregunta=True)
q = E['ladea']
ladra(q + 0.07, -17, 1.75, 0.6, pregunta=True)
q = E['foto']  # ¡flash!
ef(q - 0.09, 'camara', -9, pista=G)
ef(q - 0.03, 'foco_flash', -16, 0, 0.5, r=1.0, sale=0.3, pista=G)
ef(q - 0.02, 'golpe_bajo', -7, r=1.0, pista=G)

# ---------------------------------------------------------------- 13 · ¿¡YO!? ¡si yo la encontré!
t, q = E['yo13'], E['pizarra']
ef(t - 0.07, 'susto', -17, 0.1, 0.55, r=1.3)
ef(t + 0.02, 'golpe_bajo', -11, r=1.2, pista=G)
ef(q - 0.36, 'silbido_baja', -16, 0.2, 0.2 + 0.36 * 1.4, r=1.4, sale=0.03)  # se le cae la pizarra…
ef(q - 0.012, 'golpe_concreto', -8, 0, 0.35, r=1.35, pista=G)  # …¡tac!
ef(q - 0.008, 'toc', -9, 0, 0.2, r=0.75, pista=G)
ef(q + 0.09, 'toc', -15, 0, 0.12, r=0.95)
ef(E['abre13'], 'tela_rapida', -14, r=1.05)  # abre los brazos
ef(E['siYo'] + 0.5, 'gotas', -17, 0.05, 0.13, r=1.2, lado=0.3)

# ---------------------------------------------------------------- 14 · medalla… ¡y comida GRATIS!
t, q = c['c14'], E['medalla']
cambio(t, -17)
ef(t + 0.03, 'aplauso', -18, 0.1, 1.0, entra=0.1, sale=0.4)
ef(q - 0.1, 'aire', -17, r=1.2)
ef(q - 0.01, 'campana_doble', -12, r=1.05)  # la medalla
ef(q, 'fierro', -17, 0, 0.3, r=1.5)
ef(q + 0.03, 'destello', -14, r=1.1)
ef(q + 0.05, 'vitoreo', -17, 0.12, 1.0, r=1.05, sale=0.4)
for i, o in enumerate(E['comidas']):  # cada cosa suena a lo que es: hueso, lata, costal, salchichas, bistec, caja de croquetas
	k, g = o['x'] * 0.8, azar.uniform(0.94, 1.08)
	n_ = -18 + 0.04 * i
	if o['que'] == 0:
		ef(o['t'] - 0.005, 'toc', n_, 0, 0.11, r=1.55 * g, lado=k)
	elif o['que'] == 1:
		ef(o['t'] - 0.005, 'fierro', n_ - 1, 0, 0.13, r=1.7 * g, lado=k)
	elif o['que'] == 2:
		ef(o['t'] - 0.005, 'golpe_seco', n_, 0, 0.18, r=0.85 * g, lado=k)
	elif o['que'] == 3:
		ef(o['t'] - 0.03, 'splat', n_ - 3, 0.18, 0.32, r=1.6 * g, lado=k)
	elif o['que'] == 4:
		ef(o['t'] - 0.03, 'splat', n_ - 1, 0, 0.13, r=1.3 * g, lado=k)
	else:
		ef(o['t'] - 0.005, 'crunch_papa', n_ - 2, 0.24, 0.36, r=1.2 * g, lado=k)
ef(E['comidas'][0]['t'] - 0.3, 'silbido_baja', -17, 0.25, 0.7, r=1.3)
q = E['unAnio']
ef(q - 0.02, 'golpe_bajo', -8, pista=G)
ef(q - 0.01, 'gente_confeti', -19)
ef(E['anio2'] + 0.24, 'vitoreo', -14, 0.12, 0.6, r=1.08, entra=0.05, sale=0.2)
ef(E['disfraz'], 'resorte_t', -20, r=1.0, lado=0.5)  # sale un «perro» muy raro
q = E['guau']  # ¿guau?
for d in (0.0, 0.16):
	ef(q + d, 'perro2', -14, 0.0, 0.17, r=[0.8, 0.95], lado=0.5, entra=0.004, sale=0.05)
poner(q - 0.02, pop(400, 1100, 0.08), -13, 0.5)

# ---------------------------------------------------------------- 15a · ¿y el ladrón?
t = c['c15']
cambio(t, -21, 1.6, 'whoosh_low')
pasos(E['puntitas'], 'puntillas', (0.05, 0.70), -12, r=1.0, lados=(0.8, 0.5), largo=0.1, sube=4)
for i, q in enumerate(E['puntitas'][::2]):  # rechina el piso
	ef(q + 0.03, 'puerta_chilla', -25, 0.05 + 0.5 * i, 0.2 + 0.5 * i, r=1.9, lado=0.6)
q = E['tieso']
ef(q - 0.01, 'rayon', -14, 0, 0.13, r=1.5, lado=0.5)  # ¡quieto!
for d in (0.0, 0.08):
	ef(E['parpadea'] + d, 'parpadeo', -14, 0, 0.2, r=1.25, lado=0.5)
q = E['huye']  # ¡a correr!
ef(q, 'latigo2', -12, r=1.1, lado=0.5)
ef(q + 0.01, 'vapor', -17, 0.3, 0.6, r=1.1, lado=0.4, entra=0.01, sale=0.2)
pasos([q + 0.03 + 0.075 * i for i in range(6)], 'corre_piso', (0.06, 0.25, 0.50), -9, r=1.35, lados=(0.5, 0.98), largo=0.07, sube=-7)
ef(E['voltea'], 'capa', -13, 0, 0.4, r=1.2, lado=-0.3)  # voltea el Inspector
q = E['buscan']
ef(q - 0.02, 'enciende', -12, 0, 0.16, r=1.1, lado=0.3)
ef(q + 0.02, 'papel_corto', -15, 0.6, 0.95, r=1.0, lado=0.4)  # solo queda el cartel

# ---------------------------------------------------------------- 15b · caso… ¡ABIERTO!
t, q = c['c15b'], E['sello']
cambio(t, -18)
ef(t + 0.12, 'aire', -17, r=0.8)  # baja el sello
ef(q - 0.13, 'whoosh_high', -14, 0.1, 0.5, r=2.0)
ef(q - 0.028, 'sello', -4, 0, 0.6, r=0.95, pista=G)
ef(q - 0.012, 'golpe_bajo', -5, r=0.95, pista=G)
ef(q - 0.012, 'golpe_puerta', -9, 0, 0.35, r=0.9, pista=G)
ef(E['sube15'] + 0.02, 'ventosa', -15, r=1.0)  # la tinta se despega

# ---------------------------------------------------------------- 16 · Río de Janeiro, 1983
t, q = c['c16'], E['apaga']
cambio(t, -17)
escribe(E['tRio'], -19, (-0.5, 0.5))
u, i = np.ceil(t * 15 / np.pi) * np.pi / 15, 0
while u < q - 0.06:  # limpia el vidrio: chirp, chirp
	if u > t + 0.05:
		ef(u - 0.02, 'rayon', -21, 0.04, 0.2, r=[1.75, 2.1] if i % 2 else [2.05, 1.7], lado=0.1)
	u += np.pi / 15
	i += 1
ef(q - 0.03, 'enciende', -11, 0, 0.11, r=0.72, pista=G)  # ¡clac!, se va la luz
ef(q, 'apaga', -20, 0.0, 0.5, r=[1.3, 0.5], sale=0.25)
for d in (0.05, 0.25):  # dos pares de ojos en lo oscuro
	ef(q + d, 'parpadeo', -13, 0, 0.12, r=1.1, lado=0.4)
poner(q + 0.07, pop(500, 900, 0.05, 0.1), -15, -0.3)
ef(q + 0.13, 'puerta_chilla', -14, 0.24, 0.42, r=1.9, lado=-0.3)  # abren la vitrina
poner(q + 0.29, gema(2300, 0.1), -14, -0.4)
ef(q + 0.31, 'whoosh_high', -15, 0.1, 0.5, r=2.2, lado=[-0.3, -0.9])
q = E['prende16']
ef(q - 0.012, 'enciende', -7, 0, 0.16, r=0.9, pista=G)
ef(q + 0.01, 'luz', -17, 0, 0.4, r=1.1)
ef(E['seFija'] + 0.05, 'ojos', -15, 0, 0.42, r=1.2, lado=0.4)
q = E['grita']
ef(q - 0.02, 'golpe_bajo', -6, pista=G)
ef(q + 0.24, 'susto', -16, 0.1, 0.45, r=1.15, lado=0.3, sale=0.15)
ef(q + 0.0, 'resorte_c', -19, r=1.15, lado=0.4)  # le brinca la gorra
ef(q + 0.12, 'llaves_mano', -20, 0, 0.4, r=1.05, lado=0.4)
ef(q + 0.05, 'tela_rapida', -15, r=0.95, lado=0.2)

# ---------------------------------------------------------------- 17 · ¿ven? ¡yo no fui!
t = c['c17']
cambio(t, -17)
ef(t + 0.12, 'papel_aire', -18, 0, 0.2, r=1.1)
ef(E['jura'] - 0.03, 'tela_rapida', -14, r=1.05, lado=-0.2)  # mano al corazón
ef(E['jura'] + 0.06, 'golpe_seco', -18, 0, 0.14, r=1.0)
q, u = E['sorbito']  # la sombra se toma un traguito
poner(q - 0.02, filtrar(sorbo(0.25, 1.1), 'lowpass=f=2600'), -17, 0.6)

# ---------------------------------------------------------------- 18 · Memo… ¿y esa TAZA de oro?
t = c['c18']
cambio(t, -16, 1.6, 'whoosh_low')
ef(t + 0.02, 'tacones2', -14, 0.0, 0.1, lado=-0.3)
ef(E['ceja18'], 'resorte_c', -13, r=1.35, lado=0.0)  # la ceja
q = E['saca']
ef(q - 0.04, 'whoosh_high', -13, 0.1, 0.6, r=1.7)
ef(q + 0.0, 'tela', -15, 0, 0.35, r=1.4)
q = E['ting']
ef(q - 0.01, 'destello', -17, r=1.0)
poner(q - 0.03, gema(2100, 0.16), -15, 0.1)
ef(E['ting2'] + 0.02, 'destello', -14, r=1.25, lado=0.3)
ef(c['c18b'] + 0.1, 'vapor', -29, 0.5, 1.4, r=0.6, entra=0.2, sale=0.3)

# ---------------------------------------------------------------- 19 · es… para mi CAFÉ
t = c['c19']
q, u = E['sorbo']  # SLUUURP
poner(q, sorbo(u - q), -1.5, 0.05, pista=G)
ef(u + 0.02, 'trago', -14, 0.1, 0.32, r=0.85)
for d in (0.0, 0.13):
	ef(t + 0.1 + d, 'parpadeo', -17, 0, 0.12, r=1.15)
q = E['brinda']  # ¡salud!
ef(q - 0.1, 'whoosh_high', -15, 0.1, 0.5, r=1.8, lado=[0, 0.4])
poner(q + 0.02, gema(2400, 0.2), -9, 0.4)
ef(E['brillo19'], 'destello', -11, r=1.1, lado=0.4)

# ---------------------------------------------------------------- 20 · eh… ¡SUSCRÍBANSE!
q = E['tapaTaza']
ef(q - 0.02, 'tela_rapida', -13, r=1.3, lado=0.3)  # esconde la taza
poner(q + 0.17, gema(1900, 0.08), -17, 0.4)
for i, q in enumerate(E['ojos20']):
	ef(q, 'parpadeo', -13, 0, 0.24, r=1.1, lado=(-0.3, 0.3)[i])
q, u = E['boton'], E['colgado']  # baja el letrero
ef(q - 0.05, 'silbido_baja', -16, 0.3, 0.56, r=1.6, sale=0.03)
ef(u - 0.01, 'soga', -11, 0, 0.3, r=1.4)
ef(u - 0.01, 'golpe_puerta', -10, 0, 0.2, r=1.3, pista=G)
ef(u + 0.03, 'resorte_t', -17, r=0.9)
suena_boton(E['aprieta'])
ef(E['aprieta'] + 0.03, 'gente_confeti', -12)
ef(E['aprieta'] + 0.05, 'vitoreo', -17, 0.12, 0.6, sale=0.25)

# ---------------------------------------------------------------- 21 · …o quedas como SOSPECHOSO
suena_amenaza(c['c21'], E['quedas'], E['sellan'])
q = E['tuFoto']
ef(q - 0.05, 'papel_aire', -13, 0, 0.23, r=0.95, lado=-0.5)  # saca tu foto
ef(q + 0.08, 'carta', -13, 0.08, 0.23, lado=-0.5)
t = E['llena']  # la linterna te apunta… y vuelve a empezar
ef(t - 0.02, 'whoosh_high', -12, 0.05, 0.62, r=1.2, lado=[0.5, 0])
ef(t + 0.0, 'luz', -20, 0, 0.3, r=0.8)
ef(E['vuelve'] - 0.02, 'foco_flash', -14, 0, 0.45, r=0.9, sale=0.25)
ef(E['vuelve'] + 0.08, 'gente_asombro', -22, 0.02, 0.3, r=0.9, entra=0.12, sale=0.1)

# ---------------------------------------------------------------- las voces
CLIMAS['callejon'] = {'tono': INSPECTOR, 'cuartos': ((0.8, -16, 3),), 'repite': ((0, 0.19, -25),)}  # calle angosta de noche
CLIMAS['memo'] = {'tono': LIMPIO, 'cuartos': ((0.6, -18.5, 6),), 'repite': ((0, 0.19, -27),)}
CLIMAS['parque'] = {'tono': LIMPIO}
CLIMAS_4 = {**{k: 'callejon' for k in ('caso', 'fue', 'abierto', 'taza', 'final')}, **{k: 'investiga' for k in ('pista1', 'pista2', 'sospechas')}, **{k: 'cuenta' for k in ('cae', 'perrito', 'primero', 'pickles', 'otra')},
	**{k: 'memo' for k in ('yo', 'ven', 'cafe', 'eh')}, 'robaron': 'salon', 'falla': 'salon', 'encontre': 'parque', 'dueno': 'salon'}
EXTRA = {'robaron': 1.5, 'caso': 2.0, 'fue': 3.0, 'yo': 1.5, 'sospechas': 2.4, 'final': 2.4, 'taza': 2.2, 'abierto': 2.0, **{k: 1.4 for k in ('pista1', 'pista2', 'cae', 'perrito', 'primero', 'pickles', 'otra')}, 'ven': 1.5, 'cafe': 1.5, 'eh': 1.8, 'dueno': 1.2, 'encontre': 1.0}
seco, V = voces('IMAD', EXTRA, (), CLIMAS_4)
mezclar(seco, V,
	manda=((E['falta'] - 0.36, E['falta'] - 0.05, -6), (E['mundial'] + 0.55, E['laCopa'] - 0.12, -6), (E['salta'] - 0.02, c['c3'] - 0.02, -5), (E['levanta'][1], E['voltea1'], -9), (c['c4'] - 0.08, c['c4'] + 0.03, -7), (E['fue'] + 0.3, E['memo'] - 0.06, -7), (E['memo'] + 0.52, c['c5'], -4),
		(E['deLibras'], E['noToco'] - 0.32, -6), (E['yoQue'] + 0.2, c['c6'], -5), (E['fallo'] + 0.2, E['solo'] - 0.1, -6), (E['paf'] + 0.62, c['c7'], -6), (E['tQuince'][-1] - 0.2, E['libras'] - 0.1, -7), (E['devolver'] + 0.36, c['c8'], -4), (E['atrapan'] + 0.02, E['atrapan'] + 0.4, -9),
		(E['nota8'] - 0.1, E['pero'] - 0.06, -7), (E['no'] + 0.4, c['c9'], -7), (E['fotos'][3] + 0.35, c['c10'], -5), (E['vuelaCal'] - 0.1, E['perrito'] - 0.12, -6), (E['pasear'] + 0.4, E['huele'] - 0.1, -6), (E['hallazgo'] + 0.3, c['c11'] + 0.08, -4), (E['copa2'] + 0.76, c['c12'], -4),
		(E['ladea'] - 0.2, E['foto'] - 0.1, -7), (E['foto'] + 0.62, c['c13'], -5), (E['yo13'] + 0.2, E['siYo'] - 0.05, -7), (E['siYo'] + 0.9, c['c14'], -6), (E['medalla'] + 0.36, E['comida'] - 0.16, -5), (E['anio2'] + 0.22, c['c15'], -6), (c['c15'] + 0.7, E['tieso'] - 0.03, -7), (E['huye'] + 0.4, E['caso'] - 0.1, -8),
		(E['sello'] + 0.36, c['c16'], -4), (c['c16'] + 0.3, c['c16'] + 0.62, -8), (E['robaron2'] - 0.75, E['robaron2'] - 0.08, -5), (E['grita'] + 0.36, c['c17'], -4), (E['yo'] - 0.24, E['yo'] - 0.04, -8), (c['c18'] + 0.42, c['c18b'], -7), (E['oro'] + 0.3, c['c19'], -5), (E['cafe'] + 0.1, c['c20'], -5),
		(E['colgado'] + 0.02, E['aprieta'] - 0.08, -7), (E['aprieta'] + 0.2, c['c21'], -4), (c['c21'] + 0.6, E['quedas'] - 0.12, -7), (E['sellan'] + 0.45, FIN, -5)),
	calla=((0.1, 0.8, -2), (c['c19'] + 0.02, E['es'] - 0.1, -30), (E['snif'][0] - 0.02, E['hallazgo'] - 0.04, -4), (E['arranca'], E['arranca'] + 0.3, -3)))
