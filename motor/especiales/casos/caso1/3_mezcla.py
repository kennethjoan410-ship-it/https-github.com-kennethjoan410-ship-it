"""Mezcla de «¿Fue Memo?», caso 1: voces + música + efectos, cada uno en el segundo en que se ve en pantalla.
Cuando el Inspector investiga, su voz suena cerquita y grave, con eco de cuarto grande y un reloj detrás.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/casos/caso1/: voz_*.wav (../1_voz.py), musica.wav (2_musica.py), y los sonidos de ../sonidos.txt.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from estudio import *  # noqa: E402,F403

E, T = abrir('caso1')
PIES, FIN = E['pisadas'], E['fin']
G = 'GOLPES'
c = {k: E[k] for k in E if k[0] == 'c' and k[1:2].isdigit()}

# ---------------------------------------------------------------- ambientes: a qué suena cada lugar
NOCHE = 'highpass=f=700,lowpass=f=9000'
ambiente('crepita_a', entre(0, c['c2'], -36), 3)  # velas de la recámara
ambiente('grillos', entre(c['c2'], c['c2b'], -29), 7)
ambiente('noche', entre(c['c2'], c['c2b'], -32), 6, NOCHE)
ambiente('banco', entre(c['c2c'], c['c3'], -33), 3)  # murmullo del palacio
ambiente('crepita_a', entre(c['c4'], c['c4b'], -36), 4)
ambiente('noche', entre(c['c4b'], E['luz'], -33), 5, NOCHE)
ambiente('grillos', entre(c['c5'], c['c5b'], -29), 8)
ambiente('banco', entre(c['c5b'], c['c7'], -31), 9)
ambiente('crepita_a', entre(c['c7'], c['c8'], -36), 10)
ambiente('banco', entre(c['c8'], c['c9'], -32), 11)
ambiente('olas_suaves', entre(c['c10'], c['c11'], -23), 12)
ambiente('noche', entre(c['c11'], c['c12'], -31), 13, NOCHE)
ambiente('olas_suaves', entre(c['c12'], c['c13b'], -28), 14)
ambiente('grillos', entre(c['c13b'], c['c14'], -27), 15)
ambiente('olas_suaves', entre(c['c14'], c['c16'], -28), 16)
ambiente('grillos', [(0, -99), (c['c16'] - 0.02, -99), (c['c16'] + 0.06, -31), (E['eh'] - 0.05, -31), (E['eh'] + 0.12, -17), (E['suscribanse'] - 0.16, -17), (E['suscribanse'] - 0.05, -34), (c['c17'], -34), (c['c17'] + 0.05, -99), (FIN + 1, -99)], 17)  # el silencio incómodo del «eh…»
# el reloj de la investigación
tt = seguido('tictac_mesa', S.dur, 21, 0.0)
ambiente(tt, [(0, -99), (c['c4'] - 0.02, -99), (c['c4'] + 0.1, -25), (c['c4b'], -21), (E['luz'] - 0.05, -19), (E['luz'], -99), (c['c5'] - 0.02, -99), (c['c5'] + 0.1, -25), (c['c5b'] - 0.05, -25), (c['c5b'], -99), (c['c9'], -99), (c['c9'] + 0.08, -22), (c['c10'] - 0.1, -15), (c['c10'] - 0.06, -99), (c['c17'], -99), (c['c17'] + 0.08, -20), (E['sospechoso'] - 0.02, -16), (E['sospechoso'], -99), (FIN + 1, -99)])

# ---------------------------------------------------------------- 1 · el grito
ef(0.0, 'resorte_t', -15, r=1.25)  # se le paran los pelos
ef(0.05, 'whoosh_high', -19, 0.1, 0.5, r=1.7)
ef(0.385, 'nube', -10, r=1.1)  # cae de golpe
ef(0.385, 'golpe_bajo', -10, r=1.25, pista=G)
ef(0.06, 'tela', -21, 0, 0.35, r=1.3, lado=0.6)  # la mucama también brinca
ef(0.2, 'polilla', -20, 0.12, 1.24, lado=[-0.7, 0.3], entra=0.1, sale=0.3)  # la polilla cruza
ef(1.1, 'polilla', -23, 0.3, 0.95, r=1.05, lado=[0.1, 0.5], entra=0.1, sale=0.3)
ef(E['mis'] + 0.06, 'tela_rapida', -21)
ef(E['joyas'] - 0.04, 'latigo2', -14, r=1.1, lado=-0.3)  # señala el armario vacío
ef(E['joyas'] + 0.18, 'crujido_puerta', -21, 0.27, 0.66, r=1.3, lado=-0.5)

# ---------------------------------------------------------------- 2 · el Inspector Niebla
t = c['c2']
ef(t - 0.06, 'whoosh_low', -15, 0.1, 0.9, r=1.6)
ef(t + 0.02, 'vapor', -21, 0.3, 1.2, lado=0.5, entra=0.15, sale=0.3)  # la máquina echa niebla
poner(t + 0.04, pop(300, 700, 0.09), -19)
ef(t + 0.42, 'destello', -13, r=1.1)  # brilla el monóculo
ef(E['capa'] - 0.02, 'capa', -5, 0, 0.55)  # abre la capa
ef(E['capa'], 'aire', -13, r=0.85, lado=[-0.4, 0.4])
ef(E['ano'] - 0.006, 'golpe_bajo', -11, pista=G)
poner(E['ano'], pop(380, 1000, 0.09), -15)
for i, q in enumerate(E['pedal']):  # le mete el pie a la máquina: ¡puf!, ¡puf!, ¡puf!
	ef(q - 0.02, 'fierro', -17, 0, 0.12, r=1.5 - 0.08 * i, lado=0.4)
	ef(q, 'ventosa', -15, 0.05, 0.27, r=1.25 - 0.1 * i, lado=0.4)
	ef(q + 0.03, 'vapor', -13, 0.3, 0.62, r=1.2 - 0.05 * i, lado=0.6, entra=0.01, sale=0.14)
poner(E['ano'] + 0.62, pop(330, 820, 0.08), -20, -0.4)  # su nombre

# ---------------------------------------------------------------- 75 joyas
t = c['c2b']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
for i, q in enumerate(E['vuelan']):
	ef(q - 0.02, 'aire', -17, 0.05, 0.2, r=1.45 + 0.05 * i, lado=(-0.5 + 0.09 * i, 0.9))
	poner(q, gema(2600 * 1.035 ** i), -14, -0.4 + 0.06 * i)
	poner(q + 0.035, gema(3300 * 1.035 ** i, 0.06), -21, 0.3)
ef(E['vuelan'][-1] + 0.12, 'aire', -13, r=0.8, lado=[0.2, 0.9])
# sin rostro
t = c['c2c']
ef(t - 0.04, 'whoosh_low', -17, 0.2, 0.9, r=1.8)
ef(t + 0.02, 'papel_corto', -17, 0.1, 0.55)
for i in range(4):  # tiembla el signo de pregunta
	poner(E['interroga'] + 0.085 * i, tic((1250, 1050)[i % 2], 0.03), -17, 0.05)
ef(E['sin'] + 0.335, 'sello', -7, 0, 0.5, pista=G)
ef(E['sin'] + 0.335, 'golpe_bajo', -12, r=1.1, pista=G)
ef(E['sale'] - 0.16, 'silbido_baja', -16, 0.24, 0.56, r=1.5)  # se cae…
poner(E['sale'], pop(260, 950, 0.12), -6)  # …y se asoma Memo
ef(E['sale'] + 0.02, 'resorte_c', -14, r=1.2)
ef(E['yo'] - 0.1, 'asombro2', -21, r=1.12, lado=0.6)
ef(E['yo'] + 0.12, 'tela_rapida', -20, lado=-0.5)  # la lupa
t = E['ven']
for d, l in ((-0.02, -0.7), (0.05, 0.7)):
	ef(t + d, 'latigo2', -14, r=1.15 + d, lado=l)  # todos lo señalan
ef(t - 0.006, 'enciende', -11, 0, 0.16, pista=G)
ef(t + 0.02, 'luz', -21)
ef(E['ami'] - 0.05, 'whoosh_high', -17, 0.15, 0.6, r=1.7)
for q in (0.02, 0.14):
	ef(E['ami'] + q, 'parpadeo', -18, r=1.2)

# ---------------------------------------------------------------- 3 · ¿Fue Memo?
t = c['c3']
ef(t - 0.03, 'whoosh_mid', -17, 0.3, 1.1, r=1.7)
ef(t + 0.02, 'resorte2', -17, r=1.2)  # ¡qué ojote!
ef(t + 0.17, 'ojos', -13, 0, 0.42, r=1.15)
ef(E['memo'] - 0.2, 'whoosh_mid', -14, 0.3, 1.0, r=1.9, lado=[0, -0.9])  # se quita
ef(E['memo'] - 0.06, 'enciende', -9, 0, 0.16, pista=G)
for i, d in enumerate((-0.02, 0.115, 0.25)):  # fue… Me… mo
	ef(E['memo'] + d, 'golpe_bajo', (-15, -13, -8)[i], r=(1.3, 1.2, 1.0)[i], pista=G)
	poner(E['memo'] + d, pop(260 + 60 * i, 800 + 150 * i, 0.09), -14, (-0.4, 0, 0.4)[i])
ef(E['memo'] + 0.25, 'titulo_metal', -16, r=1.0)
ef(E['memo'] + 0.36, 'sello', -17, 0, 0.35, r=1.3)

# ---------------------------------------------------------------- 4 · pista uno
t = c['c4']
pasos(PIES['pista'], 'puntillas', (0.055, 0.705), -13, lados=(-0.5, 0), largo=0.11)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)  # la ficha
ef(E['vidrio'] - 0.4, 'tela_rapida', -20, lado=0.4)
ef(E['vidrio'], 'tinta1', -17, lado=0.2)  # lo apunta
ef(E['cae'] - 0.02, 'crack_hielo', -21, 0, 0.12, r=1.5, lado=0.4)
ef(E['cae'] + 0.29, 'vidrio', -14, 0, 0.5, r=1.7, lado=0.4)  # cae el pedazo
ef(E['cae'] + 0.43, 'vidrio', -22, 0, 0.3, r=2.3, lado=0.45)
for i in range(6):
	poner(E['cae'] + 0.33 + azar.uniform(0, 0.4), gema(azar.uniform(3600, 5600), 0.07), -22 - i, azar.uniform(0.2, 0.7))
ef(E['cerillos'] - 0.24, 'tela', -21, 0, 0.35, r=1.2)  # se agacha
ef(E['cerillos'], 'tinta2', -18, lado=0.2)
ef(E['quemados'] - 0.08, 'toc', -21, 0, 0.12, r=1.6)
ef(E['quemados'] + 0.0, 'pin', -18, r=0.9)
t = c['c4b']
ef(t - 0.11, 'enciende', -9, r=0.68, pista=G)  # se apaga todo
ef(t - 0.1, 'whoosh_low', -17, 0.1, 0.8, r=1.7)
for e in (t + 0.5, E['propia'] - 0.06):
	for q in (0, 0.075):
		ef(e + q, 'parpadeo', -14, r=1.25)
t = E['luz']
ef(t - 0.07, 'cerillo', -7, 0.0, 0.9, sale=0.4, lado=0.25, pista=G)  # ¡chis!
ef(t + 0.02, 'luz', -19)
ef(t + 0.1, 'polilla', -12, 0.12, 0.8, lado=[0.5, 0.1], entra=0.05, sale=0.12)
poner(t + 0.335, pop(500, 1300, 0.07), -15, 0.2)

# ---------------------------------------------------------------- 5 · pista dos
t = c['c5']
ef(t - 0.02, 'hojas', -19, 0.1, 0.8, sale=0.25)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)
ef(E['huella'] - 0.02, 'cristal_magico', -15, 0, 0.8, r=1.15)
ef(E['huella'] + 0.04, 'tinta3', -18, lado=0.2)
ef(E['zapato'] - 0.12, 'papel_corto', -10, 0.05, 0.6)
ef(E['zapato'] - 0.1, 'aire', -17, r=1.2, lado=[0.3, -0.5])
# la prueba del zapato
t = c['c5b']
poner(t - 0.1, ruedas(E['c6'] - t + 0.2, (3, 12, 22, 24, 22, 12, 3)), -15, [0.1, 0.1])
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.8)
for i, q in enumerate(E['tachas'][:6]):
	ef(q - 0.01, 'no', -13, 0, 0.2, r=1.25 - 0.03 * i, lado=-0.2)
	poner(q, pop(420, 240, 0.07, 0.4), -14, -0.2)
honk(E['tachas'][3] - 0.02, -10, 1.05, 0.2, cual=0, pista=G)
ef(E['tachas'][3] + 0.02, 'alas', -18, 1.3, 1.65, lado=0.3)

# ---------------------------------------------------------------- 6 · ¡inocente!
q = E['tachas'][6]
ef(q - 0.01, 'no', -8, 0, 0.45, r=1.1)
ef(E['queda'] + 0.015, 'sello', -9, 0, 0.5, pista=G)
t = E['inocente']
ef(t - 0.07, 'resorte_t', -13, r=1.15, lado=0.3)
ef(t - 0.02, 'gente_confeti', -9)
ef(t + 0.0, 'sello', -11, 0, 0.5, r=1.1, pista=G)
ef(t + 0.02, 'vitoreo', -16, 0.12, 0.95, r=1.05, sale=0.25)
for d, db in ((0.38, -12), (0.62, -16)):  # cae parado, dos veces
	ef(t + d, 'golpe_seco', db, r=1.1, lado=0.3)
	ef(t + d, 'golpe_bajo', db - 2, r=1.4, pista=G)

# ---------------------------------------------------------------- 7 · Natalia y su llave
t = c['c7']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(t + 0.14, 'llaves_mano', -12, 0, 0.42, lado=0.3)
ef(E['unica'] - 0.13, 'aire', -17, r=1.1, lado=0.3)
ef(E['unica'] - 0.02, 'cristal_magico', -12, lado=0.3)
ef(E['unica'] + 0.03, 'polvo_magico', -18, r=1.1, lado=0.3)
ef(E['unica'] + 1.2, 'llaves_mano', -13, 0.3, 0.62, r=1.15, lado=0.2)  # la esconde
ef(E['yoNo'] - 0.02, 'latigo2', -19, r=1.2, lado=0.2)
for i in range(3):  # el plumero nervioso
	ef(E['yoNo'] + 0.25 + 0.27 * i, 'tela_rapida', -20, r=1.2 + 0.1 * i, lado=-0.4)
poner(E['dicen'] - 0.02, pop(360, 900, 0.09), -14, -0.4)  # «chisme…»
for d, l in ((0.32, -0.8), (0.42, 0.8)):  # se arriman a oír
	ef(E['dicen'] + d, 'tela', -18, 0, 0.35, r=1.3, lado=l)
ef(E['esposo'] - 0.05, 'latigo', -12, r=1.1, lado=0.4)
ef(E['esposo'] + 0.05, 'gente_asombro', -8, 0.06, 1.0, sale=0.3)
poner(E['esposo'] + 0.12, pop(280, 850, 0.1), -11, -0.2)  # se asoma el cocinero

# ---------------------------------------------------------------- 8 · el príncipe
t = c['c8']
ef(t - 0.05, 'whoosh_low', -16, 0.1, 0.9, r=1.8)
for d, l in ((0.02, -0.8), (0.07, 0.8)):
	ef(E['yoP'] + d, 'latigo2', -15, r=1.2, lado=l)
ef(E['yoP'] + 0.02, 'resorte2', -18, r=1.3)
t = E['deudas']
ef(t - 0.05, 'tela_rapida', -8, lado=-0.2)  # bolsillo izquierdo…
ef(t + 0.05, 'tela_rapida', -8, r=0.92, lado=0.2)  # …y derecho: vacíos
ef(t + 0.04, 'polilla', -13, 0.12, 1.24, r=1.05, lado=[0.1, 0.5], entra=0.03, sale=0.2)
ef(t + 0.14, 'hojas_papel', -13, 0.1, 1.9, r=1.15, entra=0.15, sale=0.4)  # le llueven deudas
ef(t + 0.44, 'papeles', -12, 0.2, 2.4, r=1.25, sale=0.4)
for i in range(7):
	ef(t + 0.42 + 0.17 * i, 'papel', -19, 0, 0.2, r=azar.uniform(0.9, 1.25), lado=azar.uniform(-0.6, 0.6))
ef(E['pero'] - 0.12, 'aire', -13, r=0.95, lado=[0.9, 0.4])  # llega el Inspector
ef(E['pero'] + 0.06, 'tacones2', -14, 0.0, 0.1, lado=0.4)
ef(E['probarlo'] - 0.006, 'sello', -7, 0, 0.5, pista=G)
ef(E['probarlo'] + 0.1, 'brillo', -16, r=1.1, lado=-0.2)
ef(E['probarlo'] + 0.4, 'papel_aire', -22, 0, 0.5, lado=0.2)

# ---------------------------------------------------------------- 9 · ¿y tú, de quién sospechas?
t = c['c9']
ef(t - 0.05, 'whoosh_low', -15, 0.1, 0.9, r=1.7)
ef(E['tu'] - 0.05, 'latigo2', -11)
ef(E['tu'] + 0.3, 'pin', -17, r=1.2)
ef(E['quien'] - 0.17, 'whoosh_mid', -14, 0.3, 1.0, r=1.8, lado=[0, 0.9])
ef(E['quien'] - 0.02, 'fierro', -17, 0, 0.4, r=1.1)  # baja el letrero
for i, q in enumerate(E['lamparas']):
	ef(q - 0.012, 'enciende', -11 if i < 2 else -9, 0, 0.16, r=0.95 + 0.07 * i, lado=(-0.6, -0.2, 0.2, 0.6)[i], pista=G)
	ef(q, 'luz', -23, 0, 0.35, r=1 + 0.06 * i, lado=(-0.6, -0.2, 0.2, 0.6)[i])
ef(E['sospechas'] + 0.49, 'burbuja', -11, r=1.1, lado=0.5)  # comenta
poner(E['sospechas'] + 0.61, pop(420, 1100, 0.08), -13, -0.5)
ef(c['c10'] - 0.09, 'campanita', -11, 0, 0.6, lado=-0.4)

# ---------------------------------------------------------------- 10 · el barquito
t = c['c10']
ef(t - 0.03, 'whoosh_mid', -17, 0.3, 1.0, r=1.7)
ef(t + 0.0, 'olas_fuerte', -21, 0.4, 1.6, r=1.2, lado=[0.4, -0.2], entra=0.05, sale=0.4)
ef(t + 0.18, 'gaviota', -19, 0.0, 0.8, lado=0.6)
ef(t + 1.7, 'gaviota', -21, 0.84, 1.6, r=1.1, lado=-0.6)
for q in (0.4, 1.4, 2.0):  # cruje la madera
	ef(t + q, 'puerta_cruje', -25, 0.6, 0.95, r=0.85)
for q in (E['despues'] - 0.18, E['en'] - 0.22):  # se arranca la hoja del año
	ef(q, 'papel_corto', -11, 0.05, 0.4, r=1.25)
	ef(q + 0.1, 'carta', -9)
ef(E['despues'] - 0.5, 'burbujas', -17, 0.1, 0.8, r=0.9, lado=-0.3, sale=0.25)  # sale la ballena
ef(E['despues'] - 0.28, 'chorro', -17, 0.1, 1.2, r=1.25, lado=-0.2, entra=0.02, sale=0.5)
ef(E['york'] + 0.12, 'campana_doble', -14, lado=-0.2)  # ¡tierra!

# ---------------------------------------------------------------- 11 · ¡psst!
t = c['c11']
ef(t - 0.02, 'puerta_chilla', -11, 0.24, 0.66, r=1.35, lado=0.3)
pasos(PIES['vecino'], 'puntillas', (0.055, 0.705), -15, r=1.3, lados=(0.4, 0.1), largo=0.06)
ef(E['novia'] - 0.04, 'aire', -14, r=1.0, lado=[-0.9, -0.4])  # se acerca el Inspector
ef(E['novia'] + 0.12, 'tacones2', -16, 0.0, 0.1, lado=-0.4)
t = E['diamantes']
ef(t - 0.02, 'cristal_magico', -11, pista=G)
for i, q in enumerate((0.0, 0.07)):  # los ojos: ¡clin, clin!
	ef(t + q, 'campanita', -11, 0, 0.5, r=1.35 + 0.35 * i, lado=(-0.2, 0.2)[i])
ef(t + 0.05, 'destello', -14, r=1.15)
ef(t + 0.04, 'resorte_c', -19, r=1.3)
for i in range(16):
	poner(t + 0.3 + azar.uniform(0, 0.65), gema(azar.uniform(2600, 5200)), -20 - 0.3 * i, azar.uniform(-0.6, 0.8))

# ---------------------------------------------------------------- 12 · el paraguas
pasos(PIES['muelle'], 'pisa_muelle', (0.33, 0.81, 1.37, 1.75), -9, lados=(-0.8, -0.3), largo=0.2)
ef(E['toca'] - 0.004, 'toc', -7, 0, 0.16, r=1.1, pista=G)  # ¡toc!
t = E['abre']
ef(t - 0.03, 'capa', -10, 0, 0.5, r=1.25, pista=G)
ef(t, 'muelle', -12, r=1.1)
ef(t + 0.02, 'nube', -13, r=1.2)
ef(E['llueve'], 'cristal_magico', -11, 0, 1.2)
ef(E['llueve'] + 0.3, 'monedas', -13, r=1.35)
ef(E['llueve'] + 0.72, 'monedas2', -14, r=1.5, lado=0.4)
for i in range(46):  # cada piedra que pega en la madera
	k = i / 46
	poner(E['llueve'] + 0.42 + 0.95 * k + azar.uniform(-0.05, 0.05), gema(azar.uniform(2300, 5400), azar.uniform(0.05, 0.1)), azar.uniform(-23, -15), azar.uniform(-0.5, 0.9))

# ---------------------------------------------------------------- 13 · el culpable
q = E['polari']
ef(q - 0.05, 'camara', -4, pista=G)  # ¡clic!
ef(q - 0.02, 'flash', -13, 0, 0.9, sale=0.4)
ef(q + 0.05, 'papel_corto', -16, 0.05, 0.35, r=1.2)
ef(q + 0.19, 'sello', -7, 0, 0.6, pista=G)
ef(q + 0.19, 'golpe_bajo', -7, pista=G)
t = c['c13b']
ef(t - 0.08, 'polvo_magico', -13, r=0.8)  # se va al recuerdo
ef(t - 0.05, 'whoosh_low', -15, 0.1, 1.0, r=1.4)
ef(t + 0.08, 'ronca', -13, 0.08, 1.12, lado=-0.7, sale=0.15)  # ronca el guardia
ef(E['cuidar'] + 0.2, 'ronca', -14, 3.0, 3.95, r=1.05, lado=-0.7, sale=0.15)
pasos(PIES['ladron'], 'pasto1', (0.09, 0.71, 1.32), -11, lados=(-0.6, -0.1), largo=0.15)
ef(E['escalera'] - 0.14, 'cristal_magico', -12, r=0.9, lado=0.4)
for d, l in ((0.38, -0.5), (0.72, 0.5)):  # ¿no hay nadie?
	ef(E['escalera'] + d, 'tela_rapida', -17, r=1.2, lado=l)
	ef(E['escalera'] + d + 0.04, 'parpadeo', -18, lado=l)
for i in range(5):  # sube los escalones
	ef(E['sube'] + 0.055 * i, 'toc', -9, 0, 0.1, r=1.15 + 0.12 * i, lado=0.3)
ef(E['sube'], 'puerta_cruje', -20, 0.6, 0.95, r=1.4, lado=0.3)
ef(E['vuela'] - 0.02, 'whoosh_high', -12, 0.1, 0.6, r=1.6, lado=[0.3, 0])
t = E['pum']
ef(t - 0.98, 'cae_cuerpo', -9, 0.0, 1.26, entra=0.9, lado=0.1, pista=G)
ef(t - 0.01, 'pum', -12, pista=G)
ef(t + 0.02, 'hojas', -13, 0.1, 0.6, r=1.2)
ef(t + 0.08, 'susto', -14, 0.1, 0.7, r=1.15, lado=-0.7)  # se despierta el guardia

# ---------------------------------------------------------------- 14 · la novia
t = c['c14']
ef(t + 0.0, 'llora', -17, 0.5, 1.5, r=1.1, lado=0.3, sale=0.2)
poner(E['pelear'] - 0.1, pop(420, 1050, 0.1), -13, 0.2)  # el corazoncito
for i in range(3):
	ef(E['pelear'] + 0.08 + 0.18 * i, 'latido1', -17, 0, 0.16, lado=0.2)
q = E['novia2']
ef(q - 0.02, 'marco_roto', -9, 0.02, 0.5, r=1.25, lado=0.2, pista=G)  # ¡crac!
ef(q - 0.01, 'crack_escudo', -13, 0, 0.3, r=1.3, lado=0.2)
ef(q + 0.02, 'tela_rapida', -15, r=0.9, lado=-0.5)  # el pañuelo

# ---------------------------------------------------------------- 15 · caso cerrado
for q in (c['c15'] + 0.05, E['anos']):
	ef(q - 0.005, 'golpe_concreto', -11, pista=G)
ef(E['rejas'] - 0.2, 'silbo_bajo', -17, 0.0, 0.3, r=1.7, lado=0.2)  # bajan las rejas
ef(E['rejas'] - 0.245, 'reja_hierro', -5, 0.0, 2.4, entra=0.18, sale=0.8, lado=0.1, pista=G)
ef(E['rejas'] - 0.004, 'golpe_bajo', -7, pista=G)
ef(E['rejas'] + 0.03, 'polvo', -17, lado=0.2)
ef(E['caso'] - 0.025, 'sello', -9, 0, 0.6, pista=G)
ef(E['caso'] + 0.06, 'tela', -19, 0, 0.4, r=1.2, lado=-0.5)  # saluda con el sombrero
ef(E['cerrado'] - 0.004, 'golpe_bajo', -8, pista=G)
ef(E['cerrado'] + 0.06, 'aplauso', -21, 0.1, 0.95, entra=0.1, sale=0.4)

# ---------------------------------------------------------------- 16 · ¿y esa corona?
t = c['c16']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(E['yoNo2'] - 0.02, 'resorte_t', -15, r=1.2, lado=0.2)
for d in (0.0, 0.28):  # algo suena en la bolsa
	ef(E['yoNo2'] + d, 'monedas', -18, 0.14, 0.5, r=1.2, lado=0.1)
ef(E['yoNo2'] + 0.3, 'pasto1', -14, 0.7, 0.86, lado=0.2)
ef(E['memo2'] - 0.19, 'rayon', -11, 0, 0.24, pista=G)  # se corta la música
ef(E['memo2'] + 0.1, 'tela', -21, 0, 0.4, r=1.1, lado=-0.4)
ef(E['yEsa'] - 0.18, 'silbo_sube', -16, 0.1, 0.4, r=1.2)  # le levanta el gorro
ef(E['yEsa'] - 0.02, 'ventosa', -14, 0.05, 0.27, r=1.3)
ef(E['yEsa'] + 0.05, 'destello', -16, r=1.2)
t = E['corona']
ef(t - 0.02, 'cristal_magico', -12, pista=G)
ef(t, 'catedral', -13, 0, 0.8, sale=0.3)
ef(t + 0.04, 'gente_asombro', -13, 0.06, 0.75, r=1.08, sale=0.2)
for i in range(3):  # aquí todos parpadean
	ef(E['eh'] + 0.3 + 0.2 * i, 'parpadeo', -16, r=1.1 + 0.06 * i, lado=(0.2, -0.6, 0.2)[i])
t = E['suscribanse']
ef(t - 0.13, 'resorte', -12, r=1.15)
ef(t - 0.05, 'gente_confeti', -10)
ef(t + 0.0, 'vitoreo', -13, 0.12, 1.1, sale=0.35)
ef(t - 0.02, 'cristal_magico', -15, 0, 0.8, r=1.2)
poner(t - 0.2, pop(300, 900, 0.1), -14)  # sale el botón
q = E['aprieta']
ef(q - 0.05, 'boton', -4, r=0.95, pista=G)  # ¡clic!
ef(q + 0.02, 'campana_doble', -9, pista=G)
ef(q + 0.08, 'golpe_seco', -17, r=1.2, lado=0.2)
for i in range(18):
	poner(t + 0.25 + azar.uniform(0, 0.75), gema(azar.uniform(2600, 5200)), -21 - 0.2 * i, azar.uniform(-0.8, 0.8))

# ---------------------------------------------------------------- 17 · …o quedas como sospechoso
t = c['c17']
ef(t - 0.06, 'whoosh_low', -14, 0.1, 1.0, r=1.6)
ef(t + 0.05, 'latigo2', -15, r=0.95)
ef(E['oQuedas'] - 0.05, 'whoosh_mid', -16, 0.3, 1.0, r=1.8, lado=[-0.3, 0.7])
ef(E['oQuedas'] + 0.01, 'enciende', -10, 0, 0.16, r=0.9, lado=0.2, pista=G)
ef(E['oQuedas'] + 0.03, 'luz', -19, 0, 0.6, lado=0.2)
q = E['sospechoso']
ef(q - 0.025, 'sello', -7, 0, 0.6, pista=G)
ef(q - 0.01, 'golpe_bajo', -8, pista=G)
ef(q + 0.24, 'golpe_bajo', -8, r=0.85, pista=G)

# ---------------------------------------------------------------- 18 · ¡mi corona! … y vuelve a empezar
t = c['c18']
ef(t - 0.05, 'whoosh_high', -14, 0.1, 0.6, r=1.7)
ef(E['coronaP'] - 0.01, 'resorte_c', -11, r=1.25)  # otra vez los pelos parados
ef(E['coronaP'], 'golpe_bajo', -10, r=1.1, pista=G)

# ---------------------------------------------------------------- las voces
CLIMAS_1 = {'caso': 'investiga', 'fue': 'investiga', 'pista1': 'investiga', 'pista2': 'investiga', 'sospechas': 'investiga', 'nueva': 'investiga', 'paraguas': 'investiga', 'polari': 'recuerdo', 'corona': 'investiga', 'final': 'investiga',
	'deudas': 'cuenta', 'quince': 'cuenta', 'queda': 'salon', 'principe': 'salon', 'yo': 'salon', 'aybajas': 'salon', 'psst': 'pasillo', 'esposo': 'pasillo'}
EXTRA = {**{k: 1.2 for k in ('caso', 'pista1', 'pista2', 'final')}, **{k: 2.6 for k in ('fue', 'sospechas', 'corona')}, 'deudas': 2, 'nueva': 2, 'paraguas': 0.6, 'polari': 0.6, 'quince': 0.6, 'grito': 0.5, 'esposo': 0.5, 'psst': 0.5, 'aybajas': -4, 'jadeo': -4, 'jeje': -3, 'buaa': -5}
seco, V = voces('IMPNWJK', EXTRA, ('aybajas', 'jadeo', 'jeje', 'buaa'), CLIMAS_1)
mezclar(seco, V,
	manda=((0.74, 0.86, -8), (1.66, c['c2'] + 0.06, -6), (E['ano'] + 0.6, c['c2b'], -7), (E['vuelan'][-1] + 0.05, c['c2c'], -8), (E['yo'] - 0.22, E['yo'] - 0.02, -8), (E['ami'] + 0.3, c['c3'], -8), (E['memo'] + 0.22, c['c4'], -4), (E['cerillos'] - 0.5, E['cerillos'] - 0.1, -8),
		(E['c4b'] - 0.24, E['c4b'], -8), (E['luz'] + 0.28, c['c5'], -5), (E['inocente'] + 0.36, c['c7'], -4), (E['unica'] + 0.62, E['yoNo'] - 0.03, -6), (E['esposo'] + 0.42, c['c8'], -5), (E['yoP'] + 0.36, E['tenia'], -6), (E['pero'] - 0.46, E['pero'] - 0.03, -7), (E['probarlo'] + 0.4, c['c9'], -5),
		(E['lamparas'][3], c['c10'], -5), (E['york'] + 0.32, c['c11'], -6), (E['diamantes'] + 0.6, c['c12'], -5), (E['llueve'], c['c13'], -6), (E['polari'] + 0.24, c['c13b'], -5), (E['pum'] + 0.02, c['c14'], -6), (E['rejas'] + 0.1, E['caso'] - 0.04, -7), (E['cerrado'] + 0.36, c['c16'], -5),
		(E['fui2'] + 0.3, E['memo2'] - 0.04, -8), (E['corona'] + 0.38, E['eh'] - 0.06, -5), (E['suscribanse'] + 0.5, c['c17'], -4), (E['sospechoso'] + 0.36, c['c18'], -5)),
	calla=((E['psst'] - 0.05, E['novia'], -2), (E['escalera'], E['muro'], -1)))
