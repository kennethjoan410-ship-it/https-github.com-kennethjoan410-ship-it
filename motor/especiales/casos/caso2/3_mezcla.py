"""Mezcla de «¿Fue Memo?», caso 2 (La Mona Lisa): voces + música + efectos, cada uno en el segundo en que se ve en pantalla.

   python3 3_mezcla.py

Usa lo que hay en motor/public/reel/casos/caso2/: voz_*.wav (../1_voz.py), musica.wav (2_musica.py), y los sonidos de ../sonidos.txt.
Deja mezcla.wav (48 kHz, −14 LUFS). El final se une con el principio, para que el video se repita sin corte.
"""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from estudio import *  # noqa: E402,F403

E, T = abrir('caso2')
PIES, FIN = E['pisadas'], E['fin']
G = 'GOLPES'
c = {k: E[k] for k in E if k[0] == 'c' and k[1:2].isdigit()}
NADA = [(FIN + 1, -99)]

# ---------------------------------------------------------------- ambientes: a qué suena cada lugar
ambiente('banco', entre(0, E['foto'], -33), 3)  # murmullo del museo
ambiente('aves', entre(c['c3'], c['c3b'], -29), 4)  # París, de mañana
ambiente('banco', entre(c['c3'], c['c3b'], -35), 5)
ambiente('banco', [(0, -99), (c['c3b'] - 0.02, -99), (c['c3b'] + 0.06, -32), (7.4, -32), (7.75, -52), (8.5, -52), (8.9, -33), (c['c5'] - 0.03, -31), (c['c5'] + 0.03, -99)] + NADA, 6)  # un día entero…
ambiente('grillos', [(0, -99), (7.6, -99), (7.85, -25), (8.3, -25), (8.5, -99)] + NADA, 7)  # …su noche…
ambiente('aves', [(0, -99), (8.35, -99), (8.6, -25), (9.4, -27), (E['robo'] - 0.05, -99)] + NADA, 8)  # …y otra vez de día
ambiente('aves', entre(c['c8'], c['c9'], -26), 9)  # la puerta abierta a la calle
ambiente('banco', entre(c['c9'], c['c10'], -31), 10)  # el público del teatro
ambiente('aves', entre(c['c10'], c['c11'], -33), 11)
ambiente('aves', entre(c['c13b'], c['c14b'], -29), 13)  # Florencia
ambiente('aves', entre(c['c15'], c['c16'], -30), 15)
ambiente('grillos', entre(c['c16'], c['c17'], -28), 16)
ambiente('banco', entre(c['c17'], E['toc'][0] - 0.06, -33), 17)
toc = E['toc']
ambiente('grillos', [(0, -99), (toc[1] + 0.14, -99), (toc[1] + 0.2, -13), (E['eh'] - 0.03, -13), (E['eh'] + 0.08, -28), (E['sus1'] - 0.2, -30), (E['sus1'] - 0.05, -99)] + NADA, 18)  # silencio incómodo
ambiente('banco', entre(E['vuelve'], FIN, -33), 19)
# el reloj de la investigación
tt = seguido('tictac_mesa', S.dur, 21, 0.0)
ambiente(tt, [(0, -99), (c['c6'] - 0.02, -99), (c['c6'] + 0.1, -25), (E['truena'] - 0.05, -21), (E['truena'], -99), (c['c11'], -99), (c['c11'] + 0.3, -21), (E['yEra'] + 0.2, -16), (E['inocente'] - 0.06, -99), (c['c12'], -99), (c['c12'] + 0.08, -22), (c['c13'] - 0.1, -15), (c['c13'] - 0.06, -99),
	(E['llevas'] - 0.05, -99), (E['llevas'], -24), (toc[0] - 0.06, -19), (toc[0] - 0.03, -99), (c['c21'], -99), (c['c21'] + 0.08, -20), (E['sospechoso'] - 0.02, -16), (E['sospechoso'], -99)] + NADA)

# ---------------------------------------------------------------- 1 · ¡la Mona Lisa… no está!
ef(0.0, 'resorte_t', -16, 0, 0.16, r=1.2, sale=0.08)  # salen volando la boina, la paleta y el pincel
ef(0.0, 'whoosh_high', -23, 0.1, 0.5, r=1.6)
ef(0.03, 'gente_asombro', -25, 0.06, 0.7, r=1.15, lado=-0.3, sale=0.2)  # los de los cuadros también se asustan
ef(0.54, 'golpe_seco', -13, 0, 0.2, r=1.35, lado=0.5)  # cae la paleta…
ef(0.62, 'nube', -11, 0, 0.35, r=1.25)  # …la boina en su cabeza…
poner(0.62, pop(520, 240, 0.09, 0.3), -13)
ef(0.64, 'toc', -13, 0, 0.12, r=1.7, lado=0.6)  # …y el pincel
ef(E['no'] - 0.06, 'latigo2', -13, r=1.1, lado=0.3)
ef(E['no'] - 0.01, 'golpe_bajo', -9, r=1.15, pista=G)
ef(1.23, 'golpe_seco', -16, 0, 0.25, r=1.1)  # cae parado

# ---------------------------------------------------------------- 2 · el guardia dormido
t = c['c2']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t - 0.06, 'ronca', -15, 0.86, 1.1, r=1.15, lado=-0.2, sale=0.02)
poner(t + 0.1, pop(380, 1150, 0.09), -8)  # se le truena la burbuja
for q in (0.16, 0.24):
	ef(t + q, 'parpadeo', -17, r=1.15)
ef(E['foto'] - 0.26, 'campanita', -12, 0, 0.5, r=1.25)  # ¡ting!, levanta el dedo
ef(E['foto'] - 0.12, 'polvo_magico', -15, r=0.9)  # y se lo imagina

# ---------------------------------------------------------------- 3 · la sesión de fotos
for i, q in enumerate(E['flashes']):
	ef(q - 0.04, 'camara', -8, pista=G)
	ef(q - 0.02, 'flash', -14, 0, 0.6, r=1.1, lado=-0.4, sale=0.3)  # ¡puf!, la pólvora del fotógrafo
	ef(q + 0.01, 'nube', -15, 0, 0.4, r=1.5, lado=-0.4)
	ef(q + 0.08, 'tela_rapida', -15, r=1.1 + 0.1 * i, lado=0.2)  # ella cambia de pose…
	ef(q + 0.26, 'toc', -18, 0, 0.1, r=0.9, lado=0.2)  # …de un brinquito
ef(E['flashes'][2] + 0.09, 'destello', -13, r=1.1, lado=0.2)

# ---------------------------------------------------------------- 4 · París, 1911: baja el Inspector en su capa
t, q = c['c3'], E['aterriza']
ef(t - 0.06, 'whoosh_low', -14, 0.1, 0.9, r=1.5)
ef(t - 0.02, 'capa', -10, 0, 0.5, r=0.9)
ef(t + 0.02, 'silbido_baja', -18, 0.24, 0.56, r=0.9)
ef(q - 0.01, 'nube', -10, r=1.1)
ef(q - 0.006, 'golpe_bajo', -9, pista=G)
ef(q + 0.03, 'tela', -17, 0, 0.35, r=1.2)
poner(E['ano'], pop(380, 1000, 0.09), -13)  # 1911
for i in range(4):  # se mece el letrero del museo
	ef(E['ano'] + 0.04 + 0.1 * i, 'fierro', -17 - 2.5 * i, 0, 0.12, r=1.7 - 0.12 * (i % 2), lado=0.5)

# ---------------------------------------------------------------- 5 · pasó más de un día
t = c['c3b']
ef(t - 0.04, 'whoosh_mid', -19, 0.3, 1.0, r=1.9)
ef(t + 0.04, 'ronca', -13, 0.08, 1.12, lado=-0.6, sale=0.15)  # el guardia ronca: jrrr…
ef(t + 1.3, 'ronca', -13, 3.0, 3.95, lado=-0.6, sale=0.15)  # …jrrr
pasos(PIES['ladron'], 'puntillas', (0.055, 0.705), -11, lados=(0.1, 0.9), largo=0.09)
ef(E['mas'] - 0.05, 'whoosh_low', -17, 0.1, 1.0, r=1.3)  # se mete el sol
ef(E['mas'] + 0.24, 'brillo', -18, r=1.2, lado=0.6)  # estrellas
pasos(PIES['limpia'], 'pantuflas', (0.01, 0.10, 0.33, 0.43), -13, r=1.1, lados=(0.0, 0.9), largo=0.08)
for i, q in enumerate(PIES['limpia'][1::3]):  # el plumero
	ef(q, 'tela_rapida', -18, r=1.5, lado=0.2 + 0.25 * i)
ef(E['dia'] + 0.12, 'whoosh_high', -18, 0.1, 0.6, r=1.1, lado=0.5)  # sale el sol
pasos(PIES['corre'], 'corre_piso', (0.06, 0.25, 0.50), -13, lados=(0.9, 0.3), largo=0.16)
for d in (0.0, 0.09):  # abre un ojo
	ef(E['despierta'] + d, 'parpadeo', -14, r=1.1, lado=-0.5)
ef(E['cuenta'] + 0.18, 'ojos', -18, 0, 0.42, r=1.2, lado=-0.4)
q = E['robo'] - 0.05
ef(q - 0.03, 'susto', -15, 0.1, 0.7, r=1.1, lado=-0.4)  # ¡un robo!
ef(q, 'golpe_bajo', -8, pista=G)
ef(q + 0.01, 'silbo_sube', -15, 0.02, 0.3, r=1.3, lado=-0.4)  # le vuela la gorra…
ef(q + 0.42, 'nube', -15, 0, 0.3, r=1.4, lado=-0.4)  # …y le cae otra vez
ef(q + 0.2, 'gente_asombro', -18, 0.06, 0.6, r=1.12, lado=0.3, sale=0.15)

# ---------------------------------------------------------------- 6 · ¿y por qué me ven a mí?
t = c['c4']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
for d in (0.18, 0.42):  # mueve los ojos
	ef(t + d, 'parpadeo', -13, r=1.2)
q = E['ven']
ef(q - 0.05, 'latigo2', -11, r=1.12, lado=0.7)  # lo señala el pintor…
ef(q - 0.01, 'resorte_t', -15, r=1.3)
for i, d in enumerate((0.1, 0.22, 0.34)):  # se mece el marco
	ef(q + d, 'toc', -15 - 2 * i, 0, 0.1, r=1.1 - 0.12 * (i % 2))
ef(q + 0.04, 'puerta_cruje', -21, 0.6, 0.95, r=1.4)
ef(E['ami'] - 0.05, 'latigo2', -12, r=1.0, lado=-0.7)  # …y el guardia
ef(E['ami'] + 0.12, 'ojos', -16, 0, 0.42, r=1.3)

# ---------------------------------------------------------------- 7 · ¿Fue Memo?
suena_titulo(c['c5'], E['memo'])

# ---------------------------------------------------------------- 8 · pista uno: el vidrio, en la escalera
t = c['c6']
ef(t - 0.05, 'whoosh_low', -17, 0.1, 0.9, r=1.8)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)  # la ficha
ef(E['vidrio'], 'tinta1', -17, lado=0.2)  # lo apunta
for i, q in enumerate(E['saltos']):  # clac… clac… clac…
	k = 0.6 - 0.3 * i
	ef(q - 0.005, 'vidrio', (-11, -12, -13, -14)[i], 0, 0.3, r=1.55 - 0.1 * i, lado=k)
	ef(q - 0.005, 'toc', -10, 0, 0.14, r=1.15 - 0.06 * i, lado=k)
	poner(q + 0.01, gema(3600 - 250 * i, 0.1), -16, k)
q = E['saltos'][3]
for i in range(5):  # queda bailando en el piso
	poner(q + 0.12 + 0.055 * i, gema(2600, 0.05), -19 - 2 * i, -0.3)
ef(E['conUna'] - 0.24, 'tela', -18, 0, 0.35, r=1.2, lado=-0.3)  # se agacha con la lupa
ef(E['conUna'] - 0.14, 'aire', -17, r=1.1, lado=[-0.4, 0])
ef(E['huella'] - 0.02, 'cristal_magico', -12, 0, 0.9, r=1.15)
ef(E['huella'] + 0.03, 'tinta2', -18, lado=0.2)

# ---------------------------------------------------------------- 9 · pista dos: una puerta cerrada… y un plomero
t = c['c7']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.1, 'hoja', -14, 0.2, 0.6, lado=0.2)
for i, q in enumerate(E['jala']):  # jala… jala… ¡jala!
	ef(q - 0.02, 'puerta_pestillo', -8, 0.86, 1.02, r=1.05 + 0.08 * i, lado=0.2)
	ef(q, 'golpe_puerta', -14 + 1.5 * i, 0, 0.2, r=1.25 - 0.05 * i, lado=0.2)
	ef(q + 0.02, 'tela_rapida', -19, r=1.1 + 0.1 * i)
ef(E['puerta'], 'tinta1', -18, lado=0.2)
ef(E['jala'][2] + 0.14, 'puerta_cruje', -15, 0.4, 0.95, r=1.5, lado=0.2)
q = E['truena']
ef(q - 0.04, 'marco_roto', -7, 0.02, 0.4, r=1.3, lado=0.1, pista=G)  # ¡crac!
ef(q, 'resorte_c', -13, r=1.15)
ef(q + 0.16, 'nube', -15, 0, 0.3, r=1.2, lado=-0.4)
ef(q + 0.42, 'parpadeo', -15, r=1.1)  # se queda viendo la perilla
pasos(PIES['plomero'], 'tacones', (0.07, 0.26, 0.47), -13, r=0.9, lados=(0.9, 0.4), largo=0.1)
q = E['plomero'] + 0.05
ef(q - 0.01, 'impacto_cajon', -8, 1.32, 1.56, r=1.1, lado=0.5)  # deja su caja
ef(q - 0.005, 'golpe_seco', -13, 0, 0.25, r=0.95, lado=0.5)
ef(q, 'llaves_mano', -11, 0, 0.35, r=1.1, lado=0.5)
ef(E['plomero'], 'tinta3', -19, lado=0.2)
for i in range(7):  # le da vuelta a las pinzas: rrric
	poner(E['plomero'] + 0.42 + 0.045 * i, tic((1500, 1750)[i % 2], 0.03), -14 + 0.5 * i, 0.2)
q = E['abrio'] - 0.02
ef(q, 'cerradura', -10, 0, 0.16, r=1.1)
ef(q + 0.03, 'puerta_chilla', -13, 0.26, 0.66, r=1.3, lado=-0.1)  # ¡ábrete!
ef(q + 0.02, 'brillo2', -17)

# ---------------------------------------------------------------- 10 · ¡pensé que trabajaba aquí!
t = c['c8']
ef(t - 0.05, 'whoosh_mid', -19, 0.3, 1.0, r=1.9)
ef(E['trabajaba'], 'tela_rapida', -18, r=1.1, lado=0.6)
ef(E['aqui'] - 0.02, 'resorte_c', -18, r=1.25, lado=0.3)
ef(E['aqui'] + 0.16, 'golpe_seco', -16, 0, 0.25, r=1.1, lado=0.3)  # cae parado
pasos(PIES['escapa'], 'puntillas', (0.055, 0.705), -11, r=1.1, lados=(-0.3, -0.9), largo=0.09)  # y atrás se le van…

# ---------------------------------------------------------------- 11 · un sospechoso famoso
t = c['c9']
ef(t - 0.05, 'whoosh_low', -16, 0.1, 0.9, r=1.7)
ef(t + 0.02, 'latigo2', -18, r=1.0, lado=0.2)
q = E['telon']
ef(q - 0.16, 'aire', -14, r=1.0, lado=[-0.1, -0.9])  # se quita el Inspector…
ef(q - 0.03, 'capa', -13, 0, 0.4, r=0.85, lado=-0.5)  # …y se abre el telón
ef(q + 0.02, 'capa', -15, 0, 0.4, r=0.95, lado=0.5)
ef(q + 0.0, 'gente_confeti', -17)
ef(q + 0.6, 'aplauso', -19, 0.1, 0.9, entra=0.25, sale=0.3)
ef(E['picasso'] - 0.04, 'destello', -15, r=1.15)  # guiña el ojo
ef(E['picasso'] - 0.03, 'parpadeo', -14)

# ---------------------------------------------------------------- 12 · ¿¡yo!? ¡si yo solo pinto!
t = c['c10']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(t + 0.04, 'resorte_t', -16, r=1.35, lado=0.2)
for i, d in enumerate((0.05, 0.25)):  # brochazos
	ef(E['si'] + d, 'tela_rapida', -18, r=1.4 + 0.1 * i, lado=-0.3)
q = E['voltea']
ef(q - 0.03, 'voltea', -8, 0, 0.36, r=1.3, lado=-0.2)  # voltea el lienzo…
ef(q + 0.17, 'golpe_seco', -13, 0, 0.25, r=1.0, lado=-0.2)
ef(q + 0.17, 'cristal_magico', -14, 0, 0.7, r=1.1, lado=-0.2)
poner(q + 0.17, pop(300, 850, 0.1), -12, 0.5)  # …y se asoma el Inspector
ef(q + 0.36, 'ojos', -13, 0, 0.42, r=0.95, lado=0.5)

# ---------------------------------------------------------------- 13 · lo interrogaron… ¡inocente!
t = c['c11']
ef(t - 0.06, 'cuelga', -12, 0.02, 0.4, r=1.6)  # baja la lámpara
ef(t - 0.02, 'whoosh_low', -16, 0.1, 0.9, r=1.9)
ef(t + 0.24, 'enciende', -10, 0, 0.16, r=0.68, pista=G)
ef(t + 0.24, 'golpe_bajo', -10, r=0.9, pista=G)
for i, d in enumerate((0.0, 0.36, 0.58)):  # el dedo del policía
	ef(E['interrogaron'] + d - 0.04, 'latigo2', -15, r=1.2 + 0.06 * i, lado=0.4)
ef(E['interrogaron'] + 0.4, 'llora', -19, 0.5, 1.05, r=1.15, lado=-0.3, sale=0.1)
q = E['inocente']
ef(q - 0.05, 'sello', -8, 0, 0.5, pista=G)
ef(q - 0.03, 'gente_confeti', -10)
ef(q + 0.0, 'vitoreo', -15, 0.12, 0.8, r=1.05, sale=0.25)
for d, db in ((0.22, -12), (0.42, -15)):  # cae parado, dos veces
	ef(q + d, 'golpe_seco', db, r=1.1, lado=-0.3)
	ef(q + d, 'golpe_bajo', db - 2, r=1.4, pista=G)

# ---------------------------------------------------------------- 14 · ¿y tú, de quién sospechas?
suena_pregunta(c['c12'], E['tu'], E['quien'], E['lamparas'], E['sospechas'], c['c13'])

# ---------------------------------------------------------------- 15 · el tren a Florencia
t = c['c13']
ef(t - 0.03, 'whoosh_mid', -18, 0.3, 1.0, r=1.7)
ef(t - 0.02, 'vapor', -18, 0.06, 0.4, r=0.9, lado=[-0.4, 0.4], entra=0.02, sale=0.2)
b = (E['italia'] - 0.04 - t) / 5
for i in range(7):  # chucu-chucu… cada vez más despacio
	q = t + i * b + 0.05 * max(0, i - 4) ** 2
	for k, (d, db) in enumerate(((0, -16), (0.25 * b, -23), (0.5 * b, -19), (0.75 * b, -23))):
		if q + d < c['c13b'] - 0.08:
			ef(q + d, 'vapor', db, 0.5 + 0.2 * k, 0.5 + 0.2 * k + 0.085, r=0.75 + 0.1 * (k == 2), lado=-0.2, entra=0.004, sale=0.05)
	for d in (0, 0.07):  # tacatac: las ruedas en la vía
		if q + d < c['c13b'] - 0.08:
			ef(q + d, 'fierro', -19, 0, 0.09, r=0.8 + 0.06 * (d > 0), lado=0.3)
for q in (E['anos2'] + 0.1, E['despues'] + 0.16):  # se arranca la hoja del año
	ef(q - 0.1, 'papel_corto', -11, 0.05, 0.4, r=1.25)
	ef(q, 'carta', -9)
ef(E['italia'] - 0.02, 'frenos_aire', -17, 0.07, 0.9, r=1.15, sale=0.35)  # va llegando
ef(E['italia'] - 0.03, 'tela_rapida', -15, r=1.2)  # ella saluda
poner(E['italia'], pop(420, 1150, 0.08), -14)

# ---------------------------------------------------------------- 16 · un hombre quiso vender el cuadro
t = c['c13b']
ef(t - 0.05, 'whoosh_mid', -18, 0.3, 1.0, r=1.9)
ef(E['hombre'], 'parpadeo', -17, lado=-0.4)  # ve para todos lados
q = E['bata']
ef(q - 0.05, 'capa', -10, 0, 0.26, r=1.05, lado=-0.3, sale=0.12)  # abre la bata…
ef(q + 0.05, 'cristal_magico', -18, r=1.05, lado=-0.3)  # …y ahí la trae
ef(q + 0.42, 'destello', -20, lado=-0.3)
q = E['cuadro'] - 0.05
ef(q - 0.02, 'susto', -18, 0.1, 0.6, r=1.2, lado=0.5)
ef(q, 'resorte_t', -19, r=1.3, lado=0.5)  # le brincan los lentes…
ef(q + 0.27, 'golpe_seco', -16, 0, 0.2, r=1.2, lado=0.5)
ef(q + 0.45, 'toc', -13, 0, 0.12, r=1.7, lado=0.5)  # …y le caen en la nariz

# ---------------------------------------------------------------- 17 · Vincenzo Peruggia
t = c['c14']
ef(t - 0.05, 'whoosh_low', -15, 0.1, 0.9, r=1.8)
q = E['mascara']
ef(q - 0.04, 'ventosa', -9, 0.05, 0.27, r=1.15)  # ¡plop!, se le cae la máscara
ef(q + 0.02, 'silbido_baja', -14, 0.24, 0.56, r=1.2, lado=[0, 0.6])
q = E['peruggia']
ef(q - 0.05, 'camara', -5, pista=G)  # ¡clic!
ef(q - 0.02, 'flash', -14, 0, 0.7, sale=0.4)
ef(q + 0.19, 'sello', -7, 0, 0.6, pista=G)
ef(q + 0.19, 'golpe_bajo', -8, pista=G)

# ---------------------------------------------------------------- 18 · el recuerdo: él ayudó a hacer el vidrio
t = c['c14b']
ef(t - 0.08, 'polvo_magico', -13, r=0.8)
ef(t - 0.05, 'whoosh_low', -16, 0.1, 1.0, r=1.4)
q = E['pone']
ef(q - 0.5, 'barrido', -21, 0, 0.45, r=0.95, lado=0.2)  # arrima el vidrio
ef(q - 0.01, 'toc', -10, 0, 0.14, r=0.9, lado=0.2)  # queda en su lugar
ef(q, 'vidrio', -15, 0, 0.35, r=1.25, lado=0.2)
for i, d in enumerate((0.12, 0.24, 0.35)):  # lo limpia
	ef(q + d, 'tela_rapida', -15, r=1.25 + 0.12 * (i % 2), lado=0.2)
ef(q + 0.42, 'destello', -12, r=1.2, lado=0.2)
for d in (0.065, 0.315):  # ella toca desde adentro: toc, toc
	ef(E['toca'] + d, 'toc', -8, 0, 0.14, r=1.3, lado=0.3)
	poner(E['toca'] + d + 0.004, gema(2900, 0.08), -19, 0.3)

# ---------------------------------------------------------------- 19 · ¡yo solo la llevé a su casa!
t = c['c15']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.8)
ef(t - 0.04, 'llora', -18, 0.52, 1.0, r=1.1, lado=-0.3, sale=0.1)
for q, db in ((E['lleve'] + 0.14, -16), (E['casa'] + 0.14, -15)):  # brinca de sentimiento
	ef(q, 'golpe_seco', db, 0, 0.25, r=1.1, lado=-0.3)
ef(E['casa'] + 0.0, 'tela', -17, 0, 0.4, r=1.15, lado=-0.3)  # la abraza
poner(E['casa'] + 0.36, pop(420, 1050, 0.09), -14)

# ---------------------------------------------------------------- 20 · ¡en un baúl!
t = c['c16']
ef(t - 0.05, 'whoosh_low', -17, 0.1, 0.9, r=1.8)
for i, q in enumerate(E['asoma']):  # se levanta la tapa… y la vuelve a cerrar sentado
	ef(q - 0.02, 'puerta_cruje', -12, 0.42, 0.72, r=1.4 + 0.1 * i, lado=-0.2)
	ef(q + 0.27, 'golpe_puerta', -12, 0, 0.22, r=1.35, lado=-0.2)
	ef(q + 0.27, 'golpe_bajo', -13, r=1.4, pista=G)
	poner(q + 0.05, pop(300, 700, 0.08), -15, -0.1)
for i in range(4):  # el policía anota
	ef(E['interrogo'] + 0.24 + 0.09 * i, 'tinta2', -22, 0, 0.09, r=1.3, lado=0.6)
for i, q in enumerate((E['dos'], E['veces'] - 0.03)):  # una… y dos
	ef(q - 0.01, 'campanita', -13, 0, 0.5, r=1.0 + 0.15 * i)
q = E['huye']
ef(q - 0.03, 'resorte_c', -18, r=1.3, lado=-0.2)
for i, d in enumerate((0.04, 0.12, 0.19)):
	ef(q + d, 'corre_piso', -13, 0.05, 0.2, r=1.1, lado=-0.4 - 0.2 * i, entra=0.002, sale=0.05)
ef(q + 0.02, 'vapor', -17, 0.3, 0.6, r=1.1, lado=-0.6, entra=0.01, sale=0.15)
q = E['abre']
ef(q - 0.24, 'puerta_cruje', -13, 0.4, 0.8, r=1.6, lado=0)
ef(q - 0.01, 'golpe_bajo', -8, pista=G)
ef(q + 0.0, 'gente_confeti', -16)
ef(q + 0.01, 'cristal_magico', -17)
ef(E['baul'] + 0.3, 'catedral', -15, 0, 0.7, entra=0.1, sale=0.35)
ef(q + 0.1, 'gente_asombro', -21, 0.06, 0.6, r=1.1, lado=0.6, sale=0.15)  # la cara del policía
ef(E['baul'] + 0.05, 'vapor', -21, 0.4, 0.66, r=1.25, entra=0.03, sale=0.12, filtro='highpass=f=2500')  # ¡shhh!

# ---------------------------------------------------------------- 21 · ¡caso cerrado!
t = c['c17']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(t + 0.11, 'toc', -10, 0, 0.14, r=0.85, lado=0.3)  # queda colgada otra vez
ef(t + 0.11, 'golpe_seco', -15, 0, 0.25, r=1.1, lado=0.3)
for i in range(3):  # se mece
	ef(t + 0.22 + 0.09 * i, 'toc', -19 - 2 * i, 0, 0.08, r=1.3, lado=0.3)
q = E['cerrado']
ef(q - 0.025, 'sello', -8, 0, 0.6, pista=G)
ef(q - 0.004, 'golpe_bajo', -8, pista=G)
ef(q + 0.0, 'gente_confeti', -12)
ef(q + 0.06, 'aplauso', -19, 0.1, 0.95, entra=0.1, sale=0.4)

# ---------------------------------------------------------------- 22 · ¿ven? ¡yo no fui!
t = c['c18']
ef(t - 0.05, 'whoosh_mid', -17, 0.3, 1.0, r=1.9)
ef(E['yoNo'] - 0.03, 'resorte_c', -16, r=1.3)
ef(E['yoNo'] + 0.16, 'golpe_seco', -16, 0, 0.25, r=1.15)
for i in range(3):  # dice que no con el dedo
	ef(E['noFui'] + 0.02 + 0.14 * i, 'tela_rapida', -18, r=1.5, lado=0.3)

# ---------------------------------------------------------------- 23 · Memo… ¿qué llevas bajo la camisa?
t = c['c19']
ef(t - 0.05, 'whoosh_low', -15, 0.1, 0.9, r=1.7, lado=-0.3)
ef(t + 0.04, 'tacones2', -14, 0.0, 0.1, lado=-0.4)
ef(E['llevas'] - 0.12, 'aire', -14, r=0.95, lado=[-0.6, 0.1])  # le arrima la lupa
ef(E['llevas'] + 0.1, 'tela_rapida', -18, r=1.0, lado=0.3)  # se tapa la panza
for i, q in enumerate(toc):  # toc, toc: suena a madera
	ef(q - 0.004, 'toc', -5, 0, 0.16, r=1.05 - 0.05 * i, pista=G)
	ef(q - 0.004, 'golpe_puerta', -16, 0, 0.16, r=1.7, pista=G)
for d in (0.12, 0.27):  # y se queda tieso
	ef(toc[1] + d, 'parpadeo', -13, r=1.1)

# ---------------------------------------------------------------- 24 · ¡eeeh… suscríbanse!
q = E['enrolla']
ef(q - 0.02, 'silbo_sube', -11, 0.02, 0.3, r=1.35, lado=0.2)  # la camisa se enrolla sola
ef(q + 0.0, 'cuelga', -15, 0.02, 0.3, r=1.7, lado=0.2)
ef(q + 0.15, 'cristal_magico', -12, 0, 0.9, lado=0.2)
ef(q + 0.0, 'resorte_t', -15, r=1.2, lado=-0.4)  # al Inspector le brinca el sombrero
ef(q + 0.18, 'gente_asombro', -14, 0.06, 0.6, r=1.1, lado=-0.2, sale=0.15)
poner(E['aprieta'] - 0.54, pop(300, 900, 0.1), -13)  # sale el botón
t = E['sus1']
ef(t - 0.13, 'resorte', -12, r=1.15)
ef(t - 0.03, 'gente_confeti', -10)
ef(t + 0.02, 'vitoreo', -13, 0.12, 1.1, sale=0.35)
suena_boton(E['aprieta'])
t = E['sus2']
ef(t - 0.1, 'resorte', -14, r=1.3)
ef(t + 0.0, 'vitoreo', -14, 0.4, 1.3, r=1.05, sale=0.35)
ef(t + 0.0, 'espantasuegras', -15, 0, 0.7, lado=0.5)
for i in range(18):
	poner(E['sus1'] + 0.3 + azar.uniform(0, 1.2), gema(azar.uniform(2600, 5200)), -22 - 0.2 * i, azar.uniform(-0.8, 0.8))

# ---------------------------------------------------------------- 25 · …o quedas como sospechoso
suena_amenaza(c['c21'], E['oQuedas'], E['sospechoso'])
ef(E['sospechoso'] + 0.5, 'risita', -17, 0, 0.5, r=1.1, lado=-0.3)  # Memo se ríe bajito

# ---------------------------------------------------------------- 26 · y vuelve a empezar
t = E['vuelve']
ef(t - 0.05, 'whoosh_high', -14, 0.1, 0.6, r=1.7)
ef(t + 0.02, 'silbo_sube', -17, 0.02, 0.3, r=1.4)  # otra vez vuela la boina

# ---------------------------------------------------------------- las voces
CLIMAS_2 = {**{k: 'investiga' for k in ('fue', 'pista1', 'pista2', 'sospechas', 'camisa', 'final')}, **{k: 'cuenta' for k in ('caso', 'famoso', 'inocente', 'italia', 'baul', 'cerrado')}, 'peruggia': 'recuerdo', **{k: 'salon' for k in ('noesta', 'fotos', 'yo', 'ven', 'eh')}, 'plomero': 'pasillo'}
EXTRA = {**{k: 1.2 for k in ('caso', 'pista1', 'pista2', 'final', 'famoso', 'inocente', 'italia', 'baul')}, **{k: 2.6 for k in ('fue', 'sospechas', 'camisa', 'cerrado')}, 'peruggia': 0.8, 'noesta': 1.8, 'fue': 3.2}
seco, V = voces('IMAOFZV', EXTRA, (), CLIMAS_2)
mezclar(seco, V,
	manda=((0.62, 0.96, -9), (1.38, c['c2'] + 0.05, -6), (E['foto'] - 0.02, E['tomando'] - 0.1, -9), (E['flashes'][2] - 0.02, c['c3'], -6), (c['c3b'] - 0.24, c['c3b'] + 0.1, -7), (E['robo'] + 0.3, c['c4'], -6), (E['ami'] + 0.28, c['c5'], -7), (E['memo'] + 0.22, c['c6'], -4),
		(E['vidrio'] - 0.32, E['vidrio'] - 0.1, -8), (E['huella'] + 0.4, c['c7'], -6), (E['jala'][1], E['jala'][2] - 0.1, -8), (E['truena'] + 0.1, E['yUn'] - 0.04, -7), (E['abrio'] + 0.1, c['c8'], -6), (PIES['escapa'][3] - 0.42, c['c9'], -6),
		(E['telon'] - 0.05, E['telon'] + 0.3, -8), (E['picasso'] + 0.36, c['c10'], -5), (E['voltea'] + 0.1, c['c11'], -7), (E['inocente'] + 0.5, c['c12'], -5), (E['lamparas'][3], c['c13'], -5), (E['despues'] + 0.36, E['italia'] - 0.13, -6), (E['italia'] + 0.3, c['c13b'], -6),
		(E['bata'] - 0.02, E['vender'] - 0.1, -10), (E['cuadro'] + 0.3, c['c14'], -6), (E['peruggia'] + 0.24, c['c14b'] + 0.1, -6), (E['toca'] + 0.6, c['c15'], -6), (E['casa'] + 0.26, c['c16'], -5), (E['baul'] + 0.36, c['c17'], -5), (E['cerrado'] + 0.3, c['c18'], -5),
		(E['c18'] + 0.42, E['yoNo'] - 0.05, -7), (E['noFui'] + 0.5, c['c19'], -7), (E['enrolla'], E['sus1'] - 0.1, -8), (E['sus1'] + 0.6, E['sus2'] - 0.05, -4), (E['sus2'] + 0.6, c['c21'], -4), (E['sospechoso'] + 0.36, E['vuelve'], -5)),
	calla=((toc[0] - 0.05, E['eh'] - 0.02, -30), (0.06, 0.42, -4), (E['bata'] + 0.05, E['cuadro'] + 0.35, -3)))
