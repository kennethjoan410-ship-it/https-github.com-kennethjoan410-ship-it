"""Mezcla de «¿Fue Memo?», caso 3 (El peor falsificador de billetes): voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/casos/caso3/: voz_*.wav (../1_voz.py), musica.wav (2_musica.py), y los sonidos de ../sonidos.txt.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from estudio import *  # noqa: E402,F403

E, T = abrir('caso3')
PIES, FIN = E['pisadas'], E['fin']
G = 'GOLPES'
c = {k: E[k] for k in E if k[0] == 'c' and k[1:2].isdigit()}
NADA = [(FIN + 1, -99)]


def registradora(t, db, lado=0.0, cajon=True):
	"""¡clin!: suena la campana y se abre el cajón"""
	ef(t - 0.02, 'caja_registradora', db, 0.42, 1.25, r=1.12, lado=lado, sale=0.25)
	if cajon:
		ef(t + 0.03, 'impacto_cajon', db - 6, 1.32, 1.56, r=1.35, lado=lado)


# ---------------------------------------------------------------- ambientes: a qué suena cada lugar
ambiente('calle', entre(0, c['c2'], -39), 3)  # la tienda, con la calle afuera
ambiente('calle', entre(c['c2'], c['c2b'], -26), 4)  # Nueva York
ambiente('imprenta', entre(c['c2b'], E['plaf'], -21), 5)  # la imprenta escondida
ambiente('noche', entre(c['c2b'], c['c3'], -34), 6)
ambiente('aves', entre(c['c3'], c['c4'], -29), 7)  # la calle del carro de helados
ambiente('calle', entre(c['c3'], c['c4'], -33), 8)
ambiente('calle', entre(c['c5'], c['c6'], -39), 9)
ambiente('calle', entre(c['c6'], c['c8'], -31), 10)
ambiente('viento', entre(c['c10'], c['c12'], -31), 12)  # invierno
ambiente('calle', entre(c['c10'], c['c12'], -36), 13)
ambiente('banco', entre(c['c14'], c['c16'], -31), 14)  # el público del juzgado
ambiente('gente', entre(c['c16'], c['c17'], -28), 15)  # el estreno
ambiente('aves', entre(c['c18'], c['c21'], -30), 16)
ambiente('calle', entre(c['c18'], c['c21'], -34), 17)
ambiente('grillos', [(0, -99), (E['helado'] + 0.36, -99), (E['helado'] + 0.42, -15), (E['eh'] - 0.03, -15), (E['eh'] + 0.08, -29), (E['sus1'] - 0.2, -30), (E['sus1'] - 0.05, -99)] + NADA, 18)  # silencio incómodo
ambiente('calle', entre(E['vuelve'], FIN, -39), 19)
# el reloj de la investigación
tt = seguido('tictac_mesa', S.dur, 21, 0.0)
ambiente(tt, [(0, -99), (c['c5'] - 0.02, -99), (c['c5'] + 0.1, -25), (E['avion'][0] - 0.05, -22), (E['avion'][0], -99), (c['c8'], -99), (c['c8'] + 0.06, -19), (E['corre'][0], -17), (E['corre'][0] + 0.06, -99), (c['c9'], -99), (c['c9'] + 0.08, -22), (c['c10'] - 0.1, -15), (c['c10'] - 0.06, -99),
	(E['conQue'] - 0.05, -99), (E['conQue'], -24), (E['ensena'] - 0.06, -19), (E['ensena'] - 0.03, -99), (c['c21'], -99), (c['c21'] + 0.08, -20), (E['sospechoso'] - 0.02, -16), (E['sospechoso'], -99)] + NADA)

# ---------------------------------------------------------------- 1 · ¡es FALSO! ¡y está feísimo!
q = E['azota']
ef(0.0, 'papel_aire', -13, 0, 0.2, r=1.1)  # baja el billete…
ef(q - 0.012, 'golpe_concreto', -9, 0, 0.3, r=1.5, pista=G)  # …¡zas!, contra el mostrador
ef(q - 0.006, 'golpe_bajo', -8, r=1.15, pista=G)
ef(q + 0.01, 'papel_corto', -14, 0.6, 0.9, r=1.3)
for i in range(4):  # brincan los frascos
	poner(q + 0.05 + 0.055 * i, gema((2400, 3100, 2700, 3500)[i], 0.08), -20 - 1.5 * i, (-0.5, 0.4, -0.2, 0.6)[i])
for d in (0.18, 0.5):  # mira para los lados
	ef(q + d, 'parpadeo', -16, r=1.2)
q = E['sella']
ef(q - 0.09, 'whoosh_high', -19, 0.1, 0.5, r=1.8)
ef(q - 0.03, 'sello', -7, 0, 0.5, pista=G)  # FALSO
ef(q - 0.01, 'golpe_bajo', -9, r=1.1, pista=G)
ef(q + 0.03, 'susto', -20, 0.1, 0.55, r=1.35)  # al billete se le van los colores
ef(q + 0.44, 'destello', -18, r=1.2, lado=0.2)  # posa para la foto…
ef(E['feisimo'] + 0.05, 'papel_aire', -17, 0, 0.2, r=0.9)
for i in range(5):  # …y llora de papel
	ef(E['feisimo'] + 0.34 + 0.085 * i, 'papel_corto', -19 - i, 0.33, 0.42, r=1.7 + 0.1 * (i % 2))

# ---------------------------------------------------------------- 2 · Nueva York, 1938: sale el Inspector por la alcantarilla
t0, t1 = E['c2'] - 0.04, E['c2'] + 0.56
ef(t0 - 0.02, 'whoosh_low', -12, 0.1, 0.9, r=1.5, lado=[-0.9, 0.9])  # pasa el taxi
ef(t0, 'motor', -19, 1.0, 1.7, r=1.25, lado=[-0.9, 0.9], entra=0.05, sale=0.3)
ef(t0 + 0.06, 'bocina_vieja', -13, 0, 0.3, r=1.15, lado=-0.2)  # ¡tut…
ef(t0 + 0.24, 'bocina_vieja', -17, 0, 0.26, r=1.05, lado=0.5)  # …tut!
q = E['sube']
ef(q - 0.22, 'fierro', -23, 0, 0.1, r=1.6)  # tiembla la tapa
ef(q - 0.12, 'fierro', -21, 0, 0.1, r=1.5)
ef(q - 0.01, 'resorte_t', -17, r=1.1)  # ¡y sale!
ef(q + 0.0, 'vapor', -25, 0.3, 0.8, r=1.1, sale=0.25)
ef(q + 0.02, 'capa', -20, 0, 0.4, r=1.1)
poner(E['ano'], pop(380, 1000, 0.09), -14)  # 1938
q = E['tapa']  # se le cae el sombrero de fierro
ef(q - 0.46, 'fierro', -22, 0, 0.12, r=1.3)
ef(q - 0.012, 'sarten', -13, 0, 1.0, r=0.72, lado=0.4, sale=0.7, pista=G)
ef(q - 0.012, 'fierro', -9, 0, 0.5, r=0.7, lado=0.4, pista=G)
ef(q - 0.006, 'golpe_bajo', -9, r=0.95, pista=G)
for i, d in enumerate((0.12, 0.23, 0.32, 0.395, 0.455, 0.5, 0.535, 0.565)):  # y queda bailando en la banqueta
	ef(q + d, 'fierro', -15 - 1.3 * i, 0, 0.07, r=1.0 + 0.05 * (i % 2), lado=0.4)
ef(q + 0.02, 'ojos', -18, 0, 0.4, r=1.2)

# ---------------------------------------------------------------- 3 · la imprenta escondida
ef(c['c2b'] - 0.05, 'whoosh_mid', -19, 0.3, 1.0, r=1.7)
for i, q in enumerate(E['escupe']):  # ¡cha-chunk!, y sale un montón
	ef(q - 0.01, 'impacto_cajon', -10, 1.32, 1.6, r=0.85)
	ef(q - 0.006, 'golpe_bajo', -13, r=1.5, pista=G)
	ef(q + 0.05, 'papel_aire', -13, 0, 0.2, r=1.0 + 0.08 * i, lado=(-0.3, 0.3, -0.2, 0.4)[i])
	ef(q + 0.08, 'hojas_papel', -20, 0.28 + 0.4 * i, 0.66 + 0.4 * i, r=1.35, lado=(-0.4, 0.4, -0.3, 0.3)[i])
	ef(q + 0.19, 'fierro', -22, 0, 0.09, r=1.8)
q = E['plaf']
ef(E['falsos'] + 0.3, 'whoosh_high', -13, 0.1, 0.9, r=1.0)  # uno viene volando…
ef(q - 0.012, 'splat', -13, 0, 0.24, r=1.05, pista=G)  # …¡plaf!, contra la pantalla
ef(q - 0.006, 'golpe_bajo', -10, pista=G)
poner(q + 0.24, pop(420, 1050, 0.09), -14, 0.4)  # $1
ef(q + 0.44, 'rayon', -23, 0.03, 0.4, r=1.25)  # se resbala por el vidrio

# ---------------------------------------------------------------- 4 · ¿y por qué me ven a mí?
t = c['c3']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.18, 'trago', -20, 0.1, 0.34, r=1.4)  # un lengüetazo
for d in (0.0, 0.16):
	ef(E['ven'] + d, 'parpadeo', -14, r=1.15)
q, u = E['cae']  # se le cae la bola…
ef(q - 0.03, 'latigo2', -16, r=1.05, lado=-0.3)
poner(q, pop(800, 300, 0.08), -13)
ef(q + 0.02, 'silbido_baja', -17, 0.24, 0.54, r=0.9)
ef(u - 0.01, 'splat', -8, 0, 0.32, r=1.2, pista=G)  # …¡splash!
ef(u - 0.005, 'golpe_bajo', -13, r=1.4, pista=G)

# ---------------------------------------------------------------- 5 · ¿Fue Memo?
suena_titulo(c['c4'], E['memo'])

# ---------------------------------------------------------------- 6 · pista uno: papel corriente
t = c['c5']
ef(t - 0.05, 'whoosh_low', -17, 0.1, 0.9, r=1.8)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)  # la ficha
ef(t + 0.24, 'aire', -18, r=1.1, lado=[0, 0.4])  # la lupa
ef(E['papel'], 'tinta1', -18, lado=0.2)
q, u = E['avion']
ef(q - 0.13, 'arruga', -11, 0.28, 0.5, r=1.35, lado=0.3)  # se dobla solito…
ef(q + 0.02, 'papel_corto', -16, 0.45, 0.6, r=1.4, lado=0.3)
ef(q + 0.06, 'avioncito', -14, 0.12, 0.8, r=1.25, lado=[0.6, -0.2])  # …y sale volando
ef(u - 0.008, 'toc', -7, 0, 0.12, r=1.5, lado=-0.2, pista=G)  # ¡pic!, en la nariz
ef(u, 'resorte_c', -11, r=1.35, lado=-0.2)
ef(u + 0.02, 'papel_aire', -18, 0, 0.2, r=1.4, lado=-0.2)

# ---------------------------------------------------------------- 7 · pista dos: WAHSINGTON
t = c['c6']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)
ef(t + 0.12, 'capa', -17, 0, 0.4, r=1.3)  # se abre el listón
ef(E['escribio'], 'tinta2', -18, lado=0.2)
q, u = E['letras']
ef(q - 0.01, 'negado', -17, 0, 0.3, r=0.9, sale=0.1)  # ¡ñññ!, mal
for d in (0.05, 0.3):
	ef(q + d, 'parpadeo', -16, r=1.2, lado=0.3)
ef(u - 0.01, 'resorte_t', -13, r=1.2, lado=-0.2)  # brinca la hache…
ef(u + 0.05, 'resorte_t', -14, r=1.4, lado=0.1)  # …y la ese
for i, d in enumerate((0.24, 0.29)):  # clac, clac: en su lugar
	ef(u + d, 'toc', -8, 0, 0.12, r=1.2 + 0.15 * i, lado=-0.2 + 0.3 * i, pista=G)
ef(u + 0.3, 'cristal_magico', -15, 0, 0.7, r=1.15)
ef(u + 0.42, 'papel_corto', -16, 0.33, 0.6, r=1.2, lado=0.4)  # el billete se tapa la cara

# ---------------------------------------------------------------- 8 · pista tres: nunca la misma tienda
t = c['c7']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.1, 'hoja', -15, 0.2, 0.6, lado=0.2)
pasos(PIES['embozado'], 'puntillas', (0.055, 0.705), -11, r=1.1, lados=(-0.2, 0.2), largo=0.08)
pasos(PIES['espaldas'], 'tacones', (0.07, 0.26, 0.47), -20, r=0.95, lados=(-0.5, -0.3), largo=0.09)
for i, q in enumerate(E['compras']):  # paga, ¡clin!, y a la siguiente
	ef(q - 0.1, 'papel_aire', -15, 0, 0.18, r=1.2 + 0.05 * i, lado=0.2)
	registradora(q, (-12, -12, -13, -13)[i], 0.2, cajon=False)
	ef(q + 0.1, 'whoosh_high', -20, 0.1, 0.5, r=1.6, lado=[0.1, 0.6])
q = E['tong']
ef(q - 0.012, 'sarten', -12, 0, 1.0, r=0.86, lado=0.2, sale=0.8, pista=G)  # ¡TONG!
ef(q - 0.008, 'golpe_bajo', -8, pista=G)
ef(q + 0.3, 'cristal_magico', -21, 0, 0.5, r=0.9, lado=0.2)
for i in range(4):  # pajaritos
	poner(q + 0.17 + 0.09 * i, pop(1500 + 160 * (i % 2), 2300 + 200 * (i % 2), 0.06, 0.1), -24 - i, (-0.4, 0.5)[i % 2])
ef(q + 0.1, 'silbo_sube', -26, 0.02, 0.3, r=1.4, lado=0.2)  # le brinca el sombrero

# ---------------------------------------------------------------- 9 · lo buscó DIEZ años
t = c['c8']
ef(t - 0.05, 'whoosh_low', -16, 0.1, 0.9, r=1.7)
ef(t + 0.06, 'hojas_papel', -18, 0.28, 0.7, r=1.1, lado=-0.3)  # el expediente
ef(E['servicio'] + 0.38, 'vapor', -20, 0.4, 0.62, r=1.25, entra=0.03, sale=0.12, filtro='highpass=f=2500')  # ¡shhh!
t0, t1 = E['corre']
k = 0
u = t0
while u < t1:  # el reloj se vuelve loco
	v = (u - t0) / (t1 - t0)
	poner(u, tic((1500, 1150)[k % 2], 0.03), -13 + 3 * v, 0.3)
	u += 0.12 - 0.075 * np.sin(np.pi * min(1, v * 1.1))
	k += 1
for i, q in enumerate(E['anuales']):  # se arranca una hoja por año
	ef(q - 0.02, 'papel_aire', -13 + 0.3 * i, 0, 0.17, r=1.1 + 0.05 * i, lado=0.5 - 0.08 * i)
	ef(q, 'carta', -16, 0.1, 0.2, r=1.2, lado=0.5)
ef(t0 + 0.05, 'cuelga', -14, 0.02, 0.7, r=0.7, lado=-0.2)  # le crece la barba…
ef(t1 - 0.03, 'nube', -12, 0, 0.35, r=1.1, lado=-0.2)  # …hasta el escritorio
ef(t1 + 0.0, 'golpe_seco', -15, 0, 0.25, r=0.9, lado=-0.2)
poner(t1 - 0.06, pop(300, 850, 0.1), -11, 0.4)  # y se asoma el que buscaban

# ---------------------------------------------------------------- 10 · ¿y tú, de quién sospechas?
suena_pregunta(c['c9'], E['tu'], E['quien'], E['lamparas'], E['sospechas'], c['c10'])

# ---------------------------------------------------------------- 11 · unos niños en la nieve
t = c['c10']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
pasos(PIES['ninos'], 'nieve_pasos', (0.85, 1.67, 2.47, 3.3, 4.81), -12, r=1.25, lados=(-0.5, 0.4), largo=0.12)
ef(t + 0.04, 'ninos_celebran', -23, 4.2, 5.1, r=1.1, sale=0.3)
for i, q in enumerate(E['escarba']):  # escarban
	ef(q - 0.03, 'arena', -9, 0.6 + 0.61 * (i % 3), 0.86 + 0.61 * (i % 3), r=1.15 + 0.07 * i, lado=(-0.3, 0.3, 0)[i])
	ef(q + 0.02, 'papeles', -20, 0.4 * i, 0.4 * i + 0.3, r=1.2)
q = E['hallan1']  # ¡billetes!
ef(q - 0.02, 'golpe_bajo', -8, pista=G)
ef(q - 0.01, 'gente_confeti', -13)
ef(q + 0.02, 'ninos_celebran', -14, 0.55, 2.0, r=1.08, entra=0.02, sale=0.8)
ef(q + 0.04, 'hojas_papel', -16, 0.28, 1.4, r=1.15, sale=0.6)  # llueven
for d, k in ((0.28, 0), (0.33, 1), (0.37, 2), (0.68, 0), (0.78, 1), (0.86, 2)):  # caen parados en la nieve
	ef(q + d, 'nieve_pasos', -15, (0.85, 1.67, 2.47)[k], (0.85, 1.67, 2.47)[k] + 0.12, r=1.05, lado=(-0.4, 0.5, 0)[k])
poner(E['billetes'], pop(500, 1300, 0.08), -13)

# ---------------------------------------------------------------- 12 · ¡estamos jugando póker!
t = c['c11']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.05, 'baraja', -13, 0.25, 0.85, r=1.3, lado=0.2)
for d, k in ((0.0, -0.4), (0.14, 0.4)):
	ef(E['jugando'] + d, 'carta', -12, 0.1, 0.23, r=1.1, lado=k)
q = E['asoma']
ef(q - 0.02, 'resorte_t', -14, r=1.15, lado=0.4)  # una barba en la barda
ef(q + 0.12, 'ojos', -17, 0, 0.4, r=1.1, lado=0.4)
ef(E['poker'] + 0.02, 'toc', -12, 0, 0.12, r=1.3, lado=-0.3)  # ¡carta a la mesa!
ef(E['poker'] + 0.06, 'ninos_celebran', -19, 6.0, 6.8, r=1.1, sale=0.3)

# ---------------------------------------------------------------- 13 · era un abuelito
t = c['c12']
ef(t - 0.05, 'whoosh_low', -17, 0.1, 0.9, r=1.8)
for i, q in enumerate(E['toca']):  # toc, toc
	ef(q - 0.005, 'toc', -5, 0, 0.18, r=0.95 + 0.04 * i, lado=-0.3, pista=G)
	ef(q - 0.005, 'golpe_puerta', -15, 0, 0.18, r=1.6, lado=-0.3, pista=G)
q = E['abre']
ef(q - 0.03, 'puerta_pestillo', -11, 0.86, 1.02, r=1.1, lado=-0.2)
ef(q + 0.0, 'puerta_cruje', -16, 0.4, 0.8, r=1.6, lado=-0.2)
ef(q + 0.02, 'aire', -17, r=1.0, lado=0.5)  # se hacen para atrás
pasos(PIES['abuelito'], 'pantuflas', (0.01, 0.10, 0.33, 0.43), -12, r=1.15, lados=(-0.1, 0.1), largo=0.08)
ef(q + 0.5, 'polvo_magico', -16, r=0.95)  # ¡ay, qué lindo!
ef(q + 0.62, 'nube', -19, 0, 0.3, r=1.3, lado=-0.5)  # al agente se le cae la quijada
poner(E['setenta'], pop(380, 1000, 0.09), -14)
ef(E['setenta'] + 0.02, 'campanita', -16, 0, 0.5, r=1.2)

# ---------------------------------------------------------------- 14 · solo daba uno
t = c['c13']
ef(t - 0.05, 'whoosh_high', -19, 0.1, 0.6, r=1.0)
ef(t + 0.02, 'polvo_magico', -20, 0, 0.7, r=1.2)  # el recuerdo
q = E['clin']
ef(q - 0.22, 'papel_aire', -12, 0, 0.2, r=1.1, lado=[-0.2, 0.5])  # vuela el billete…
registradora(q, -13, 0.5)  # …y ¡clin!
poner(q + 0.05, pop(420, 1150, 0.08), -19, 0.5)
ef(q + 0.62, 'impacto_cajon', -17, 1.32, 1.5, r=1.6, lado=0.5)  # se cierra el cajón
q = E['aureola']
ef(q - 0.02, 'destello', -13, r=1.1, lado=-0.2)
ef(q + 0.02, 'catedral', -17, 0, 0.9, entra=0.08, sale=0.4)  # un santo
q = E['unDolar'] - 0.03
ef(q - 0.03, 'parpadeo', -18, r=1.3, lado=0.4)  # le guiña el ojo…
ef(q + 0.05, 'ojos', -23, 0, 0.42, r=1.2, lado=0.2)  # …y a la de la tienda se le salen los suyos

# ---------------------------------------------------------------- 15 · un año, un día… y un dólar
t = c['c14']
ef(t - 0.05, 'whoosh_low', -16, 0.1, 0.9, r=1.7)
for i, q in enumerate(E['mazo']):  # el mazo
	ef(q - 0.17, 'aire', -18, r=1.4, lado=0.4)
	ef(q - 0.008, 'toc', -5, 0, 0.2, r=0.8, lado=0.3, pista=G)
	ef(q - 0.008, 'golpe_puerta', -9, 0, 0.3, r=1.15, lado=0.3, pista=G)
	ef(q - 0.004, 'golpe_bajo', -9, r=1.1, pista=G)
	ef(q + 0.01, 'crack_polimero', -20, 0.78, 1.0, r=1.5, lado=0.4)  # vuelan astillas
	ef(q + 0.1, 'golpe_seco', -19, 0, 0.2, r=1.3, lado=-0.4)  # y brinca el agente
ef(E['mazo'][0] + 0.06, 'gente_asombro', -22, 0.06, 0.7, r=1.05, sale=0.2)
q = E['multaDolar']
ef(q + 0.02, 'una_moneda', -11, 0.14, 0.9, r=1.1, lado=0.2, sale=0.4)  # …un dólar
ef(q + 0.0, 'tela_rapida', -18, r=1.2, lado=-0.4)

# ---------------------------------------------------------------- 16 · ¿y la pago con uno de estos?
t = c['c15']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
q = E['saca']
ef(q - 0.05, 'papel_aire', -12, 0, 0.18, r=1.2, lado=-0.1)
poner(q, pop(300, 950, 0.08), -13, -0.1)  # ¡hola!
ef(q + 0.05, 'destello', -20, r=1.15, lado=-0.1)
ef(q + 0.12, 'gente_asombro', -24, 0.06, 0.7, r=1.12, sale=0.2)
poner(q + 0.28, gema(2600, 0.07), -15, 0.0)  # se le caen los lentes al juez
q, u = E['desmayo']
ef(q + 0.0, 'silbido_baja', -18, 0.2, 0.58, r=1.05, lado=[-0.4, 0.1])  # se va para atrás…
ef(q + 0.02, 'silbo_sube', -25, 0.02, 0.3, r=1.4, lado=-0.3)  # …y le vuela el sombrero
ef(u - 0.012, 'cae_cuerpo', -7, 0.98, 1.24, r=0.95, lado=0.1, pista=G)  # ¡pum!
ef(u - 0.008, 'golpe_bajo', -8, r=0.9, pista=G)

# ---------------------------------------------------------------- 17 · la película
t = c['c16']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(t + 0.02, 'vitoreo', -16, 0.12, 1.2, sale=0.4)
ef(t + 0.02, 'aplauso', -19, 0.1, 0.95, entra=0.05, sale=0.4)
for i, q in enumerate(E['flashes']):  # ¡flash!
	k = (-0.7, 0.7, -0.6, 0.6)[i]
	ef(q - 0.03, 'camara', -11, lado=k)
	ef(q - 0.005, 'foco_flash', -12, 0, 0.4, r=1.1 - 0.06 * i, lado=k, sale=0.15)
pasos(PIES['estreno'], 'tacones', (0.07, 0.26, 0.47), -15, r=1.0, lados=(-0.3, -0.1), largo=0.09)
ef(E['pelicula'] - 0.02, 'proyector', -21, 0.45, 1.3, r=1.0, entra=0.05, sale=0.3)
t, q = E['gano'], E['gana1']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(t + 0.08, 'puerta_chilla', -21, 0.26, 0.6, r=1.5, lado=-0.3)  # la balanza rechina
ef(q - 0.2, 'silbido_baja', -18, 0.3, 0.55, r=1.3, lado=0.4)  # cae el rollo de la película…
ef(q - 0.012, 'golpe_bajo', -7, pista=G)
ef(q - 0.01, 'fierro', -13, 0, 0.4, r=0.9, lado=0.4, pista=G)
ef(q + 0.01, 'lluvia_monedas', -12, 0.0, 1.2, r=1.05, lado=0.4, sale=0.4)  # …y las monedas
ef(q + 0.02, 'silbo_sube', -15, 0.02, 0.32, r=1.15, lado=-0.5)  # el billete sale disparado
ef(q + 0.08, 'gente_confeti', -17, lado=0.2)
ef(q + 0.3, 'golpe_seco', -17, 0, 0.25, r=1.1)  # cae parado
ef(E['susBilletes'], 'papeles', -17, 0.0, 0.6, r=1.2, lado=-0.5, sale=0.2)
ef(E['susBilletes'] + 0.26, 'golpe_seco', -18, 0, 0.25, r=1.1)

# ---------------------------------------------------------------- 18 · ¡caso cerrado!
t, q = c['c17'], E['tijera']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(q - 0.07, 'tijeras', -6, 0.0, 0.2, r=0.95, lado=0.1, pista=G)  # ¡tris!
ef(q + 0.04, 'silbido_baja', -21, 0.3, 0.56, r=1.2, lado=-0.3)
ef(q + 0.33, 'nube', -11, 0, 0.35, r=1.0, lado=-0.3)  # ¡puf!, al suelo la barba
ef(q + 0.22, 'destello', -17, r=1.1, lado=-0.3)
q = E['cerrado']
ef(q - 0.025, 'sello', -7, 0, 0.6, pista=G)
ef(q - 0.004, 'golpe_bajo', -8, pista=G)
ef(q + 0.0, 'gente_confeti', -13)
ef(q + 0.06, 'aplauso', -19, 0.1, 0.9, entra=0.1, sale=0.4)

# ---------------------------------------------------------------- 19 · ¿ven? ¡yo no fui!
t = c['c18']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(E['yoNo'] - 0.05, 'tela_rapida', -16, r=1.2, lado=-0.2)
for i, d in enumerate((0.0, 0.26, 0.5)):  # baila
	ef(E['yoNo'] + d, 'golpe_seco', -20, 0, 0.14, r=1.4, lado=(-0.2, 0.2, -0.2)[i])
ef(E['yoNo'] + 0.26, 'destello', -18, r=1.2, lado=0.3)

# ---------------------------------------------------------------- 20 · Memo… ¿con qué pagaste ese helado?
t, q = c['c19'], E['ensena']
ef(t - 0.05, 'whoosh_low', -15, 0.1, 0.9, r=1.7, lado=0.3)
ef(t + 0.04, 'tacones2', -14, 0.0, 0.1, lado=0.4)
ef(t + 0.16, 'tacones2', -15, 0.6, 0.7, lado=0.3)
ef(E['conQue'] - 0.03, 'aire', -16, r=1.0, lado=[0.5, 0])  # le arrima la lupa
ef(q - 0.05, 'papel_aire', -9, 0, 0.2, r=1.0, lado=-0.4)  # ¡con esto!
ef(q - 0.01, 'latigo2', -13, r=1.05, lado=-0.4)
ef(q + 0.05, 'destello', -14, r=0.95, lado=-0.4)
q = E['helado']
ef(q - 0.05, 'whoosh_high', -17, 0.1, 0.5, r=1.6)
ef(q - 0.01, 'negado', -15, 0, 0.26, r=0.8)
for d in (0.2, 0.34):  # y se queda tieso
	ef(q + d, 'parpadeo', -13, r=1.1, lado=0.4)

# ---------------------------------------------------------------- 21 · ¡eeeh… suscríbanse!
t = E['eh']
for i in range(4):  # la bola nueva también gotea
	if t + 0.1 + 0.17 * i < E['sus1'] - 0.1:
		ef(t + 0.1 + 0.17 * i, 'gotas', -17, 0.05, 0.13, r=1.1 + 0.1 * (i % 2), lado=0.2)
poner(E['aprieta'] - 0.54, pop(300, 900, 0.1), -13)  # sale el botón
t = E['sus1']
ef(t - 0.13, 'resorte', -12, r=1.15)
ef(t - 0.03, 'gente_confeti', -10)
ef(t + 0.02, 'vitoreo', -13, 0.12, 1.1, sale=0.35)
suena_boton(E['aprieta'])
q = E['huye']  # ¡y a correr!
ef(q - 0.02, 'resorte_c', -13, r=1.25, lado=-0.2)
ef(q + 0.04, 'vapor', -16, 0.3, 0.6, r=1.1, lado=-0.3, entra=0.01, sale=0.15)
pasos(PIES['memo'], 'corre_piso', (0.06, 0.25, 0.50), -11, r=1.1, lados=(-0.1, 0.8), largo=0.12)
pasos(PIES['niebla'], 'tacones', (0.07, 0.26, 0.47), -13, r=1.0, lados=(-0.4, 0.4), largo=0.09)
pasos(PIES['heladero'], 'corre_calle', (0.06, 0.25, 0.50), -15, r=1.0, lados=(-0.8, 0.0), largo=0.12)
ef(q + 0.34, 'silbato', -19, 0.03, 0.5, r=1.05, lado=-0.5, sale=0.12)  # ¡deténganlo!
ef(q + 0.06, 'espantasuegras', -17, 0, 0.6, lado=0.5)
for i in range(14):
	poner(E['sus1'] + 0.3 + azar.uniform(0, 0.8), gema(azar.uniform(2600, 5200)), -22 - 0.2 * i, azar.uniform(-0.8, 0.8))

# ---------------------------------------------------------------- 22 · …o quedas como sospechoso
suena_amenaza(c['c21'], E['oQuedas'], E['sospechoso'])
ef(E['oQuedas'] + 0.08, 'papel_aire', -14, 0, 0.2, r=1.05, lado=0.4)  # el billete con tu cara
ef(E['sospechoso'] + 0.5, 'risita', -17, 0, 0.5, r=1.1, lado=-0.3)  # Memo se ríe bajito

# ---------------------------------------------------------------- 23 · y vuelve a empezar
t = E['vuelve']
ef(t - 0.05, 'whoosh_high', -14, 0.1, 0.6, r=1.7)
ef(t + 0.06, 'papel_corto', -15, 0.33, 0.6, r=1.3)  # otra vez el billete, en la mano

# ---------------------------------------------------------------- las voces
CLIMAS_3 = {**{k: 'investiga' for k in ('fue', 'pista1', 'pista2', 'pista3', 'sospechas', 'helado', 'final')}, **{k: 'cuenta' for k in ('caso', 'diez', 'ninos', 'abuelito', 'multa', 'pelicula', 'cerrado')}, 'uno': 'recuerdo_h', 'pago': 'salon', 'feo': 'salon'}
CLIMAS['recuerdo_h'] = {'tono': LIMPIO, 'cuartos': ((1.1, -15.5, 9),), 'repite': ((0, 0.27, -21),)}
EXTRA = {'caso': 2.0, 'pista3': 2.0, 'final': 2.4, **{k: 1.2 for k in ('pista1', 'pista2', 'diez', 'ninos', 'abuelito', 'multa', 'pelicula')}, **{k: 2.6 for k in ('sospechas', 'helado', 'cerrado')}, 'fue': 3.2, 'feo': 1.8, 'pago': 2.4, 'uno': 2.0}
seco, V = voces('IMEBH', EXTRA, (), CLIMAS_3)
mezclar(seco, V,
	manda=((E['feisimo'] + 0.56, c['c2'] + 0.1, -7), (E['tapa'] + 0.3, c['c2b'], -6), (E['plaf'] - 0.4, E['plaf'], -9), (c['c3'] - 0.2, c['c3'] + 0.05, -8), (c['c4'] - 0.1, c['c4'] + 0.05, -7), (E['memo'] + 0.26, c['c5'], -4), (E['avion'][1], c['c6'] + 0.03, -7),
		(c['c7'] - 0.16, c['c7'] + 0.04, -7), (E['tong'] + 0.2, c['c8'], -6), (E['anos'] + 0.4, c['c9'], -7), (E['lamparas'][3], c['c10'], -5), (E['billetes'] + 0.5, c['c11'], -6), (E['poker'] + 0.5, c['c12'], -6), (E['toca'][1] + 0.1, E['abuelito'] - 0.1, -8), (E['setenta'] + 0.7, c['c13'], -6),
		(E['clin'] + 0.3, E['asi'] - 0.05, -7), (E['unDolar'] + 0.44, c['c14'], -6), (E['dia'] + 0.24, E['yUna'] - 0.04, -7), (E['multaDolar'] + 0.4, c['c15'], -7), (E['pago'] + 0.36, E['conUno'] - 0.1, -9), (E['desmayo'][0], c['c16'], -7),
		(E['mas'] + 0.24, E['susBilletes'] - 0.26, -9), (E['susBilletes'] + 0.6, c['c17'], -5), (E['cerrado'] + 0.4, c['c18'], -5), (c['c18'] + 0.3, E['yoNo'] - 0.05, -7), (E['yoNo'] + 0.6, c['c19'], -7), (c['c19'] + 0.4, E['conQue'] - 0.04, -9),
		(E['sus1'] + 0.62, E['sus2'] - 0.05, -4), (E['sus2'] + 0.62, c['c21'], -4), (E['sospechoso'] + 0.4, E['vuelve'], -5)),
	calla=((E['helado'] + 0.4, E['eh'] - 0.02, -30), (0.08, 0.6, -3), (E['conUno'] - 0.02, E['estos'] + 0.26, -3), (E['unDolar'] - 0.02, E['unDolar'] + 0.2, -8)))
