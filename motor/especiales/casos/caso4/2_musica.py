"""Música original de «¿Fue Memo?», caso 4: ¿Quién se robó la Copa del Mundo?
Jazz de detectives para la noche de Londres, clavecín para las estampillas, marcha para el vigilante, paseo silbado para Pickles, tango para el dueño y samba para Río.
La tonada de la copa (COPA) suena cada vez que la copa aparece: en el cartel, en la sombra de Memo, cuando la hallan… y al final sale, en cajita de música, de la TAZA de Memo.
La firma de la serie («fue-Me-mo») sale en el título, en el caso abierto y al final.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/casos/caso4/
"""
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
from orquesta import *  # noqa: E402,F403

SALE = os.path.abspath(os.path.join(AQUI, '../../../public/reel/casos/caso4'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, '../ver_eventos.mjs'), 'caso4'], capture_output=True, text=True, check=True).stdout)
FIN = E['fin']
FLAUTA, FLAUTIN, CHIFLIDO, TUBA, SORDINA, TROMPETA, CLAVECIN, VIBRAFONO, CAJITA, CELESTA, XILOFONO, CAMPANAS, GUITARRA, FAGOT, GLOCK = 73, 72, 78, 58, 59, 56, 6, 11, 10, 8, 13, 14, 24, 70, 9
CUICA_M, CUICA_A, PITO_C, PITO_L, SURDO_M, SURDO_A, BONGO_A, BONGO_B, REPIQUE, VIBRASLAP = 78, 79, 71, 72, 86, 87, 60, 61, 65, 58

# la tonada de la copa, en grados: sube, da una vuelta y llega hasta arriba en el tercer pulso
COPA = [(0, 0, 0.7), (0.75, 4, 0.22), (1, 7, 0.9), (2, 9, 0.7), (2.75, 7, 0.22), (3, 12, 1.8)]
# el Inspector entre la neblina: trompeta con sordina, con su nota triste
NEBLINA = [(0.5, 7, 0.45), (1, 10, 0.9), (2, 12, 0.35), (2.67, 10, 0.3), (3, 7, 0.35), (3.67, 7, 0.28), (4, 5, 0.6), (4.67, 2, 0.28), (5, -1, 0.5)]
# Pickles va de paseo
PASEO = [(0, 0, 0.45), (0.5, 2, 0.35), (1, 4, 0.7), (1.67, 7, 0.3), (2, 9, 0.7), (2.67, 7, 0.3), (3, 4, 0.7), (4, 5, 0.45), (4.5, 7, 0.35), (5, 9, 0.7), (5.67, 12, 0.3), (6, 11, 0.7), (6.67, 9, 0.3), (7, 7, 1.0)]
MISTERIO = (0, 3, 2, 3, 6, 7, 6, 3)


def copa(t0, b, ch, raiz, v, hasta=None, corto=1.0, hasta_pulso=9.0):
	canta(t0, b, ch, [(q, x, d * corto) for q, x, d in COPA if q < hasta_pulso], v, raiz, hasta=hasta)


def queja(t, raiz=67, v=102):
	"""¡oiga!: dos notas de trompeta ofendida"""
	desliza(t, 0.09, TRO, raiz, v - 8, -2, 0, 0.1)
	desliza(t + 0.12, 0.2, TRO, raiz + 5, v, -3, 1.5, 0.05, 0.25)
	n(t, 0.08, FAG, raiz - 12, v - 14)
	n(t + 0.12, 0.18, FAG, raiz - 7, v - 10)


def ay(t0, b, raiz, v=96, largo=0.4):
	"""cuatro notas tristes con sordina: cada una más abajo"""
	for i in range(4):
		d = b * 0.86 if i < 3 else largo
		desliza(t0 + i * b, d, TRO, raiz - i, v + 2 * i, 0.5 if i < 3 else 0, 0 if i < 3 else -3, 0.0 if i < 3 else 0.3, 0.0 if i < 3 else 0.35)
		n(t0 + i * b, d * 0.9, FAG, raiz - 12 - i, v - 12)
		n(t0 + i * b, 0.1, BAJ, raiz - 24 - i, v - 2)


def oompa(t0, b, compas, v=88, hasta=None, quien=PIZ):
	"""bajo y acorde: [(bajo, (acorde)), …]"""
	for i, (g, ac) in enumerate(compas):
		t = t0 + i * b
		if hasta is not None and t > hasta - 0.05:
			break
		n(t, b * 0.5, BAJ, g, v + 10)
		n(t, 0.05, BAT, HHPIE, 46)
		if hasta is None or t + b / 2 < hasta - 0.05:
			juntas(t + b / 2, 0.06, quien, ac, v - 8)
			n(t + b / 2, 0.05, BAT, ARO, 44)


def nota(t):
	"""sale un papelito con un dato"""
	n(t, 0.2, GLK, 91, 60)
	n(t + 0.07, 0.25, GLK, 98, 56)


# ======== 1 · ¡se robaron la COPA del MUNDO! (0 – 1.98) ========
golpe(0.0, [31, 43], [58, 61, 64, 67, 70], 114, 0.16, PLATO, 92)
cambia(0, CUE, TREMOLO)
cc(0, CUE, 11, 104)
juntas(0.02, E['copa'] - 0.08, CUE, [67, 70, 73, 79], 92)
rampa(0.1, E['copa'] - 0.05, CUE, 60, 116)
q, i = 0.2, 0
while q < E['copa'] - 0.06:  # alarma de trompetas
	n(q, 0.09, MET, (74, 70)[i % 2], 78 + 3 * i)
	n(q, 0.05, BAT, CAJA, 50 + 5 * i)
	q += 0.11
	i += 1
q = E['copa']
callar(q - 0.02, [CUE, MET])
golpe(q, [34, 46], [58, 62, 65, 68, 74], 114, 0.15, SPLASH, 86)
juntas(q + 0.02, E['mundo'] - q - 0.06, CUE, [68, 74, 77, 80], 96)
rampa(q + 0.02, E['mundo'] - 0.05, CUE, 66, 118)
redoble(q + 0.12, E['mundo'] - 0.03, TIM, 43, 50, 104, 18, 30)
q = E['mundo']
callar(q - 0.02, [CUE])
golpe(q, [31, 43], [55, 61, 67, 70, 73], 120, 0.3, PLATO, 98)
cc(q, CUE, 11, 112)
juntas(q, 0.34, CUE, [67, 70, 73, 79], 100)
desliza(q + 0.26, 0.38, TRO, 70, 96, 0, -7, 0.25, 0.35)  # …y se cae el ánimo
desliza(q + 0.26, 0.38, FAG, 46, 92, 0, -7, 0.25)

# ======== 2a · Londres, 1966 (1.98 – 4.70): jazz de detectives, un pulso por paso ========
t, b = E['c2'], 1 / 2.04
callar(t - 0.02, [CUE, TRO, FAG, MET])
cambia(t - 0.02, GLK, CAMPANAS)  # el reloj del fondo da la hora
n(t + 0.01, 1.5, GLK, 55, 96)
n(t + 0.01, 1.4, GLK, 67, 52)
cambia(t, CUE, CUERDAS)
cc(t, CUE, 11, 52)
juntas(t + 0.02, 3.25 * b, CUE, [43, 50, 62, 67], 62)
juntas(t + 3.35 * b, E['falta'] - t - 3.35 * b - 0.06, CUE, [45, 54, 57, 60], 62)
for k, g in enumerate((43, 41, 39, 38, 37, 38)):
	q = t + k * b
	if q > E['falta'] - 0.1:
		break
	n(q, b * 0.84, BAJ, g, 108, 0.003)
	if k < 5:
		n(q + 0.67 * b, b * 0.25, BAJ, g + (7 if k % 2 == 0 else 1), 78)
	n(q, 0.06, BAT, RIDE, 52)
	n(q + 0.67 * b, 0.05, BAT, RIDE, 38)
	if k % 2:
		n(q, 0.05, BAT, HHPIE, 54)
		n(q, 0.05, BAT, CAJA, 24)
for k, ac in ((0.67, (58, 62, 65, 69)), (1.67, (57, 60, 65, 69)), (2.67, (55, 58, 62, 67)), (3.67, (54, 60, 63, 69)), (4.67, (54, 57, 60, 66))):
	juntas(t + k * b, 0.34, VIB, ac, 74)
canta(t, b, TRO, NEBLINA, 96, 67, hasta=E['falta'] - 0.05)

# ======== 2b · falta poco para el Mundial… y la copa DESAPARECE (4.70 – 7.82) ========
t = E['falta'] - 0.04
callar(t - 0.02, [TRO, VIB, CUE, GLK])
cambia(t, GLK, GLOCK)
cambia(t, VIB, CELESTA)
escala(t, E['halla'], ARP, [43, 50, 55, 58, 62, 67, 70, 74, 79, 82], 60, 96, 0.3)  # la luz busca…
b = (E['mundial'] - E['halla'] - 0.02) / 3  # …y encuentra el cartel: la tonada de la copa
for ch, r, v in ((VIB, 82, 104), (FLA, 82, 84), (GLK, 94, 64)):
	copa(E['halla'] + 0.02, b, ch, r, v, hasta=E['asoma'][0] + 0.3)
for i, g in enumerate((46, 53, 51, 46)):
	n(E['halla'] + 0.02 + i * b, b * 0.7, BAJ, g, 94)
	juntas(E['halla'] + 0.02 + (i + 0.5) * b, 0.06, PIZ, ((62, 65), (62, 65), (63, 67), (62, 65))[i], 74)
q, u = E['asoma']  # se asoma un guante…
n(q, 0.12, FAG, 46, 98)
n(q + 0.14, 0.12, FAG, 49, 98)
n(q, 0.08, PIZ, 58, 88)
n(q + 0.14, 0.08, PIZ, 61, 90)
desliza(u, 0.14, FAG, 49, 94, 0, -5)  # …y se esconde
cambia(t, CUE, TREMOLO)
cc(q, CUE, 11, 40)
juntas(q, E['arranca'] - q - 0.03, CUE, [55, 61, 67], 84)
rampa(q, E['arranca'] - 0.05, CUE, 40, 120)
juntas(E['brillaCopa'], 0.4, GLK, [82, 89, 94], 78)
escala(E['guante'], E['arranca'] - 0.03, PIZ, [55, 58, 61, 64, 67, 70, 73], 80, 106, 0.05)
q = E['arranca']  # ¡RRRIP!
callar(q - 0.02, [CUE, VIB, FLA])
golpe(q, [31, 43], [55, 58, 61, 67, 73], 116, 0.12, SPLASH, 92)
for ch, x in ((TRO, 82), (FAG, 58)):  # la tonada se desinfla
	desliza(q + 0.1, 0.42, ch, x, 96, 0, -12, 0.05, 0.2)
q, u = E['salta'], E['c3']  # la luz corre detrás del ladrón
escala(q, u - 0.05, PIZ, list(range(55, 67)), 76, 108, 0.05)
escala(q, u - 0.05, BAJ, [31, 32, 33, 34, 35, 36, 37, 38], 88, 108, 0.05)
redoble(q, u - 0.04, BAT, BONGO_A, 46, 96, 14, 22)
redoble(q + 0.1, u - 0.04, TIM, 43, 40, 96, 18, 28)

# ======== 3 · ¿y por qué me ven a mí? (7.82 – 9.56) ========
t = E['c3']
callar(t - 0.02, [TRO, FAG])
golpe(t, [31, 43], [58, 61, 64, 70], 108, 0.1, SPLASH, 80)  # ¡luz!
cambia(t + 0.1, FAG, TUBA)
for k, x in ((0.2, 62), (0.31, 61)):  # ¿quién, yo?
	n(t + k, 0.08, PIZ, x, 90)
	n(t + k, 0.08, CLA, x + 12, 80)
q, u = E['levanta']  # la sombra levanta la copa, muy campeona
b = (u - q) / 3
copa(q, b, FAG, 46, 108, hasta=E['voltea1'] - 0.05)
copa(q, b, GLK, 82, 84, hasta=E['voltea1'] - 0.05)
copa(q, b, PIZ, 58, 84, hasta_pulso=3)
juntas(u, 0.3, PIZ, [58, 62, 65, 70], 90)
n(u, 0.1, BAT, TRIANG, 62)
oompa(u + 0.13, 0.17, ((41, (62, 65)), (46, (62, 65))), 78, hasta=E['voltea1'] - 0.02)
q, u = E['esconde1']  # …y la esconde cuando él voltea
callar(q - 0.05, [FAG, GLK])
desliza(q, u - q, FLA, 86, 88, 0, -12, 0.0)
n(u, 0.1, PIZ, 46, 96)
n(u, 0.05, BAT, BLOQUE_B, 66)

# ======== 4 · ¿Fue Memo? (9.56 – 10.98) ========
callar(E['c4'] - 0.02, [FLA, FAG, CLA])
cambia(E['c4'] - 0.02, FAG, FAGOT)
cambia(E['c4'] - 0.02, VIB, VIBRAFONO)
cambia(E['c4'] - 0.02, CUE, TREMOLO)
titulo(E['c4'], E['memo'], E['c5'])

# ======== 5 · pista uno: las estampillas (10.98 – 15.53): clavecín muy fino ========
t, q = E['c5'], E['letras3']
callar(t - 0.02, [VIB, GLK, CLA, FAG, MET, TIM, CUE])
b = (q - t - 0.04) / 6
FINO = [(0, 7, 0.7), (0.75, 9, 0.22), (1, 11, 0.9), (2, 12, 0.45), (2.5, 11, 0.45), (3, 9, 0.7), (3.75, 7, 0.22), (4, 5, 0.9), (5, 4, 0.45), (5.5, 2, 0.45)]
canta(t + 0.03, b, CLV, FINO, 112, 70)
canta(t + 0.03, b, CLV, [(k, x - (3 if x in (7, 12, 5) else 4), d) for k, x, d in FINO], 76, 70)
canta(t + 0.03, b, FLA, FINO, 66, 82)
for i, (g, ac) in enumerate(((46, (62, 65)), (53, (62, 65)), (50, (62, 65)), (51, (60, 63)), (45, (60, 63)), (41, (57, 63)))):
	n(t + 0.03 + i * b, b * 0.6, BAJ, g, 90)
	n(t + 0.03 + i * b, b * 0.6, CLV, g, 80)
	juntas(t + 0.03 + (i + 0.5) * b, 0.06, PIZ, ac, 72)
	n(t + 0.03 + i * b, 0.05, BAT, TRIANG_C, 46)
q, u = E['letras3'], E['millones']  # ¡tres MILLONES!
callar(q - 0.01, [FLA])
escala(q, u - 0.02, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89, 94], 74, 108, 0.35)
redoble(q, u - 0.03, BAT, CAJA, 36, 92, 20, 30)
golpe(u, [34, 46], [58, 62, 65, 70, 74], 114, 0.14, PLATO, 88)
juntas(u, 0.4, GLK, [82, 86, 89, 94], 84)
golpe(E['deLibras'], [39, 41], [63, 67, 69, 75], 100, 0.09, None)
golpe(E['deLibras'] + 0.14, [34, 46], [62, 65, 70, 74], 104, 0.18, SPLASH, 66)
brilla(u + 0.06, E['noToco'] - 0.1, [94, 98, 101, 106], 70, 50, 0.07)
q = E['noToco']  # mira para un lado… y para el otro
for k, x, v in ((0.0, 53, 84), (0.16, 56, 90), (0.5, 55, 74)):
	n(q + k, 0.1, FAG, x, v)
	n(q + k, 0.07, PIZ, x + 12, v - 6)
	n(q + k, 0.05, BAT, BLOQUE_A if k else BLOQUE_B, 50)
n(E['una'] - 0.02, 0.07, PIZ, 82, 82)  # ni UNA
queja(E['yoQue'] + 0.13)  # ¿y yo qué?

# ======== 6 · la excusa del vigilante (15.53 – 18.53): marcha muy orgullosa ========
t, q = E['c6'], E['fallo']
callar(t - 0.02, [TRO, FAG, GLK])
cambia(t - 0.01, FAG, TUBA)
b = (q - t - 0.03) / 4
canta(t + 0.02, b, MET, [(0, 65, 0.55), (0.67, 65, 0.25), (1, 69, 0.7), (2, 72, 0.6), (2.67, 72, 0.25), (3, 74, 0.7)], 96)
canta(t + 0.02, b, FLA, [(0, 77, 0.55), (0.67, 77, 0.25), (1, 81, 0.7), (2, 84, 0.6), (2.67, 84, 0.25), (3, 86, 0.7)], 78)
for i, g in enumerate((41, 36, 41, 36)):
	n(t + 0.02 + i * b, b * 0.5, FAG, g, 106)
	n(t + 0.02 + i * b, b * 0.5, BAJ, g, 100)
	juntas(t + 0.02 + (i + 0.5) * b, 0.06, PIZ, (60, 65, 69), 80)
	n(t + 0.02 + (i + 0.5) * b, 0.05, BAT, CAJA, 62)
	n(t + 0.02 + i * b, 0.05, BAT, BOMBO, 66)
	n(t + 0.02 + (i + 0.75) * b, 0.04, BAT, CAJA, 38)
golpe(q, [29, 41], [60, 65, 69, 72, 77], 114, 0.16, PLATO, 86)  # ¡NO falló!
juntas(q + 0.24, 0.07, MET, [65, 69, 72], 84)
juntas(q + 0.34, 0.12, MET, [65, 69, 72], 92)
nota(E['nota6'])
desliza(E['encoge'], 0.26, CLA, 77, 92, 0, -8, 0.1)  # sube los hombros…
n(E['encoge'] + 0.02, 0.1, FAG, 41, 92)
n(E['encoge'] + 0.18, 0.16, FAG, 40, 88)
q, u = E['almohada'], E['paf']  # …y se le cae la almohada
desliza(q, u - q, FLA, 89, 94, 0, -19, 0.05)
n(u, 0.3, BAJ, 29, 104)
n(u, 0.3, TIM, 41, 84)
n(u, 0.3, FAG, 29, 98)
juntas(u, 0.1, PIZ, [53, 57, 60], 80)
for i in range(6):  # vuelan plumitas
	n(u + 0.08 + 0.075 * i, 0.2, GLK, (96, 93, 91, 89, 86, 84)[i], 62 - 5 * i)
for k in (0.42, 0.55, 0.68):  # sonrisa nerviosa
	if u + k < E['c7'] - 0.06:
		n(u + k, 0.05, PIZ, 72 if k != 0.55 else 73, 80)
		n(u + k, 0.05, BAT, BLOQUE_A, 40)

# ======== 7 · pista dos: la carta (18.53 – 22.64) ========
t, qs = E['c7'], E['tQuince']
callar(t - 0.02, [FAG, FLA, MET, CLA, GLK])
cambia(t - 0.01, FAG, FAGOT)
b = (qs[0] - t - 0.06) / 5
pesquisa(t + 0.03, b, 5, 0, 96, hasta=qs[0] - 0.04)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 34)
juntas(t + 0.02, qs[0] - t - 0.06, CUE, [43, 55, 62], 78)
rampa(t + 0.6, qs[0] - 0.06, CUE, 34, 92)
n(E['sobre'][1], 0.15, TIM, 38, 84)  # cae el sobre en la mesa
n(E['sobre'][1], 0.1, BAJ, 38, 96)
escala(E['saleCarta'][0], E['saleCarta'][1] - 0.1, ARP, [55, 58, 62, 67, 70, 74, 79], 50, 74, 0.25)
callar(qs[0] - 0.03, [CUE])
for i, q in enumerate(qs):  # 1-5-,-0-0-0: una nota por tecla, cada vez más caro
	x = (60, 63, 0, 66, 69, 72)[i]
	if not x:
		continue
	for ch, m, v in ((PIZ, 0, 96), (MET, 0, 80), (GLK, 24, 70), (BAJ, -24, 96)):
		n(q, 0.07, ch, x + m, v + 4 * i)
	n(q, 0.05, BAT, CAJA, 56 + 9 * i)
q = qs[-1] + 0.1
golpe(q, [31, 43], [58, 61, 64, 70, 76], 100, 0.12, SPLASH, 66)
cc(q, CUE, 11, 60)
q, u = E['libras'], E['devolver'] - 0.44
golpe(q, [36, 48], [60, 63, 66, 69, 72], 102, 0.1, SPLASH, 66)
juntas(q + 0.02, u - q - 0.06, CUE, [48, 54, 60], 82)
rampa(q + 0.02, u - 0.06, CUE, 96, 40)
callar(u - 0.02, [CUE])  # P. D.: no acepto estampillas
b = 0.112
canta(u, b, CLA, [(0, 74, 0.7), (1, 73, 0.7), (2, 74, 0.7), (3, 77, 0.8), (4, 74, 0.7)], 94)
canta(u, b, PIZ, [(0, 62, 0.7), (1, 61, 0.7), (2, 62, 0.7), (3, 65, 0.8), (4, 62, 0.7)], 88)
queja(E['oiga'])  # la estampilla del sobre también se ofende
n(E['oiga'] + 0.4, 0.05, BAT, BLOQUE_B, 50)

# ======== 8 · atrapan al de la carta… pero NO la tiene (22.64 – 25.18) ========
t, q = E['atrapan'], E['pero']
callar(t - 0.04, [TRO, FAG, CLA])
for k, d in ((0.0, 0.07), (0.13, 0.07), (0.26, 0.22)):  # ¡alto ahí!
	golpe(t + k, [31, 43], [55, 58, 61, 67, 70], 104 + 5 * (k > 0.2), d, PLATO if k > 0.2 else None, 88)
b = 0.128
for i in range(20):  # la persecución
	u = t + 0.4 + i * b
	if u > q - 0.06:
		break
	g = (43, 43, 46, 43, 48, 47, 46, 43, 49, 49, 48, 46)[i % 12]
	n(u, b * 0.7, BAJ, g, 100)
	n(u, b * 0.6, FAG, g, 92)
	n(u, b * 0.5, PIZ, g + 24, 84)
	n(u, 0.05, BAT, CAJA, 66 if i % 4 == 0 else 34)
	n(u, 0.05, BAT, HH, 44)
nota(E['nota8'])
callar(q - 0.04, [FAG, PIZ])
cambia(q, CUE, TREMOLO)
cc(q, CUE, 11, 70)
juntas(q, E['palomilla'] - q, CUE, [58, 64, 70], 80)
q = E['palomilla']  # …y del maletín sale una palomilla
callar(q - 0.01, [CUE])
i = 0
while q + i * 0.05 < E['c9'] - 0.08:
	n(q + i * 0.05, 0.05, FLA, (88, 89)[i % 2], 70 - 2.2 * i)
	i += 1
ay(E['no'] + 0.03, 0.19, 65, 98, 0.22)

# ======== 9 · ¿y tú, de quién sospechas? (25.18 – 27.00) ========
t, f, hasta = E['c9'], E['fotos'], E['c10']
callar(t - 0.02, [TRO, FAG, FLA])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t, hasta - t - 0.08, CUE, [43, 55], 86)
rampa(t + 0.3, hasta - 0.1, CUE, 44, 112)
for i, q in enumerate(f):  # A, B, C… y TÚ
	g = (43, 46, 49, 52)[i]
	golpe(q, [g], [g + 12, g + 15, g + 18, g + 24], 84 + 3 * i, 0.09 if i < 3 else 0.2, None, 84, quien=(MET, PIZ, VIB))
	n(q, 0.05, BAT, ARO, 62)
	n(q, 0.25, GLK, g + 48, 70)
reloj(f[2] + 0.14, f[3] - 0.04, 0.1, 60)
i, q = 0, f[3] + 0.2
while q < hasta - 0.1:  # se acaba el tiempo
	n(q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 60 + 4 * i)
	n(q, 0.05, PIZ, (76, 73)[i % 2], 54 + 5 * i)
	q += 0.1
	i += 1
n(hasta - 0.07, 0.3, GLK, 96, 92)
n(hasta - 0.07, 0.2, BAT, TRIANG, 84)

# ======== 10 · siete días después (27.00 – 31.22): un paseo silbado ========
t = E['c10']
callar(t - 0.02, [CUE, VIB, GLK, MET, PIZ])
cambia(t - 0.01, CLV, XILOFONO)
for i, q in enumerate(E['dias']):  # una hoja, una nota
	x = (65, 67, 69, 70, 72, 74, 76)[i]
	n(q, 0.09, CLV, x + 12, 96 + 3 * i)
	n(q, 0.09, PIZ, x, 88 + 3 * i)
	n(q, 0.1, BAJ, (41, 48)[i % 2], 88)
	n(q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 52 + 3 * i)
escala(E['vuelaCal'], E['vuelaCal'] + 0.24, ARP, [53, 57, 60, 65, 69, 72, 77, 81, 84, 89, 93], 70, 100, 0.3)
cambia(E['vuelaCal'], FLA, CHIFLIDO)
t0, u = E['vuelaCal'] + 0.24, E['snif'][0] - 0.04
b = (u - t0) / 8
canta(t0, b, FLA, PASEO, 98, 77, hasta=u)
canta(t0, b, FAG, PASEO, 70, 53, hasta=u)
oompa(t0, b, ((41, (60, 65)), (48, (60, 65)), (41, (60, 65)), (48, (60, 65)), (46, (62, 65)), (43, (62, 67)), (48, (60, 64)), (48, (60, 64))), 84, hasta=u)
q, u = E['snif'][0], E['hallazgo']  # snif, snif…
callar(q - 0.03, [FLA, FAG])
for k, x in ((0.0, 64), (0.05, 66), (0.17, 66), (0.22, 68)):
	n(q + k, 0.05, PIZ, x, 90)
cambia(q, CUE, TREMOLO)
cc(q, CUE, 11, 34)
juntas(q, u - q - 0.03, CUE, [60, 64, 67, 70], 82)
rampa(q, u - 0.04, CUE, 34, 116)
callar(u - 0.02, [CUE])  # ¡la copa!
cambia(u - 0.02, CUE, CORO)
cambia(u - 0.02, VIB, CELESTA)
cc(u - 0.01, CUE, 11, 104)
juntas(u, 0.62, CUE, [65, 69, 72, 77, 81], 88)
golpe(u, [29, 41], [65, 69, 72, 77], 104, 0.16, SPLASH, 74)
escala(u - 0.02, u + 0.22, ARP, [41, 48, 53, 57, 60, 65, 69, 72, 77, 81, 84, 89], 80, 108, 0.4)
brilla(u + 0.06, E['c11'] - 0.06, [89, 93, 96, 101, 105], 74, 54, 0.055)
redoble(u + 0.26, E['c11'] - 0.02, TIM, 41, 36, 100, 18, 30)
redoble(u + 0.26, E['c11'] - 0.02, BAT, CAJA, 24, 90, 18, 30)

# ======== 11 · ¡encontré la COPA del MUNDO! (31.22 – 32.97): la tonada completa ========
t, q = E['c11'], E['copa2']
callar(t - 0.02, [CUE, VIB, GLK, FLA])
cambia(t - 0.01, TRO, TROMPETA)
cambia(t - 0.01, CUE, CUERDAS)
cambia(t - 0.01, FLA, FLAUTIN)
cambia(t - 0.01, FAG, TUBA)
cc(t, CUE, 11, 112)
b = (q - t - 0.04) / 3
for ch, r, v in ((TRO, 70, 112), (MET, 58, 104), (FLA, 82, 86), (GLK, 82, 72), (FAG, 46, 98)):
	copa(t + 0.03, b, ch, r, v, hasta=E['c12'] - 0.06, hasta_pulso=3)
for k, ac in ((0, (58, 62, 65)), (1, (58, 62, 65)), (2, (58, 63, 67)), (2.75, (57, 63, 65))):
	juntas(t + 0.03 + k * b, b * 0.6, CUE, ac, 92)
	juntas(t + 0.03 + k * b, 0.08, PIZ, ac, 84)
for k, g in ((0, 46), (1, 41), (2, 39), (2.75, 41)):
	n(t + 0.03 + k * b, 0.14, BAJ, g, 104)
	n(t + 0.03 + k * b, 0.14, TIM, g, 94)
	n(t + 0.03 + k * b, 0.05, BAT, CAJA, 70)
golpe(q, [34, 46], [62, 65, 70, 74, 77], 120, 0.26, PLATO, 98)
for ch, x in ((TRO, 82), (MET, 70), (FLA, 94), (FAG, 46)):
	n(q, 0.3, ch, x, 114)
juntas(q, 0.34, CUE, [70, 74, 77, 82], 100)
brilla(q + 0.05, E['c12'] - 0.1, [94, 98, 101, 106], 76, 58, 0.06)
s = [x for x in E['saltitos'] if x > q + 0.2][:2]  # brincan: ¡pam… pa-ra-pam!
for k, u in enumerate((s[0], s[0] + 0.14, s[0] + 0.28, s[1])):
	ac = ((63, 67, 70, 75), (63, 67, 70, 75), (65, 69, 72, 77), (62, 65, 70, 74, 82))[k]
	golpe(u, [(39, 39, 41, 34)[k]], ac, 102 + 4 * k, 0.08 if k < 3 else 0.2, SPLASH if k == 3 else None, 86, quien=(MET, PIZ, TRO))
	n(u, 0.06, BAT, CAJA, 84)
escala(s[1], s[1] + 0.2, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89, 94], 84, 104, 0.3)

# ======== 12 · ¿y el primer sospechoso? (32.97 – 35.28) ========
t, q = E['c12'], E['foto']
callar(t - 0.03, [CUE, TRO, MET, FLA, GLK, ARP, FAG])
cambia(t - 0.02, TRO, SORDINA)
cambia(t - 0.02, FAG, FAGOT)
cambia(t - 0.02, FLA, CHIFLIDO)
cambia(t - 0.02, CUE, TREMOLO)
cambia(t - 0.02, VIB, VIBRAFONO)
b = (E['ladea'] - t - 0.03) / 4
pesquisa(t + 0.03, b, 4, 1, 96, hasta=E['ladea'] - 0.02)
cc(t, CUE, 11, 30)
juntas(t + 0.6, q - t - 0.64, CUE, [44, 56, 63], 80)
rampa(t + 0.6, q - 0.05, CUE, 30, 108)
desliza(E['ladea'], 0.2, FLA, 79, 84, 0, 5, 0.1)  # ¿guau?
redoble(E['ladea'] + 0.1, q - 0.03, TIM, 44, 40, 96, 20, 30)
callar(q - 0.02, [CUE])
golpe(q, [30, 42], [54, 57, 60, 63, 66], 108, 0.14, SPLASH, 74)  # ¡flash!: ¡el DUEÑO!
for k, m in ((0.27, 0), (0.41, 0), (0.55, -1)):  # chan, chan, chaaan
	d = 0.1 if k < 0.5 else 0.3
	juntas(q + k, d, MET, [54 + m, 60 + m, 63 + m], 104)
	n(q + k, d, BAJ, 42 + m, 108)
	n(q + k, d, TIM, 42 + m, 100)
	juntas(q + k, d, FAG, [42 + m], 100)

# ======== 13 · ¿¡YO!? ¡si yo la encontré! (35.28 – 36.89): tango de telenovela ========
t, q = E['yo13'], E['siYo']
callar(t - 0.04, [MET, FAG, TIM])
golpe(t, [32, 44], [59, 62, 65, 68, 71], 116, 0.1, SPLASH, 94)
desliza(t + 0.01, 0.34, VIO, 83, 98, 0, -1.5, 0.3, 0.55)
desliza(t + 0.12, q - t - 0.14, FLA, 88, 80, 0, -17, 0.05)  # se le cae la pizarra
b = (E['c14'] - q - 0.03) / 6
canta(q, b, VIO, [(0, 74, 0.8), (0.75, 77, 0.25), (1, 81, 0.9), (2, 79, 0.4), (2.5, 77, 0.4), (3, 76, 0.7), (3.75, 74, 0.25), (4, 73, 0.9), (5, 74, 0.9)], 106)
for k, ac, g in ((0, (62, 65, 69), 38), (0.75, (62, 65, 69), 0), (1.5, (62, 65, 69), 45), (2, (62, 67, 70), 43), (3, (61, 64, 69), 45), (3.75, (61, 64, 69), 0), (4.5, (61, 64, 67), 40), (5, (62, 65, 69), 38)):
	juntas(q + k * b, 0.09, ACO, ac, 102)
	juntas(q + k * b, 0.06, PIZ, ac, 80)
	n(q + k * b, 0.05, BAT, ARO, 50)
	if g:
		n(q + k * b, 0.13, BAJ, g, 106)

# ======== 14 · medalla y comida GRATIS por un año (36.89 – 40.22) ========
t, q = E['c14'], E['medalla']
callar(t - 0.02, [ACO, VIO, PIZ, FLA])
cambia(t - 0.01, TRO, TROMPETA)
cambia(t - 0.01, FLA, FLAUTIN)
cambia(t - 0.01, FAG, TUBA)
cambia(t - 0.01, CLV, XILOFONO)
b = (q - t - 0.03) / 4
for ch, r, v in ((TRO, 70, 104), (MET, 58, 94), (FLA, 82, 84), (GLK, 82, 58)):
	canta(t + 0.02, b, ch, [x for x in PASEO if x[0] < 4], v, r, hasta=q - 0.02)
oompa(t + 0.02, b, ((46, (62, 65, 70)), (41, (62, 65, 70)), (46, (62, 65, 70)), (41, (62, 65, 70))), 90, hasta=q)
redoble(t + 0.1, q - 0.03, BAT, CAJA, 34, 86, 18, 28)
golpe(q, [34, 46], [62, 65, 70, 74, 77], 112, 0.2, PLATO, 84)  # la medalla
juntas(q, 0.6, GLK, [82, 86, 89, 94], 92)
juntas(q, 0.5, VIB, [70, 74, 77, 82], 96)
b = (E['comidas'][0]['t'] - q - 0.12) / 3
canta(q + 0.1, b, TRO, [(0.33, 75, 0.4), (0.67, 77, 0.3), (1, 79, 0.6), (1.67, 82, 0.3), (2, 81, 0.6), (2.67, 79, 0.3)], 98)
canta(q + 0.1, b, MET, [(0.33, 67, 0.4), (0.67, 69, 0.3), (1, 70, 0.6), (1.67, 74, 0.3), (2, 72, 0.6), (2.67, 70, 0.3)], 88)
for i, g in enumerate((39, 43, 41)):
	n(q + 0.1 + (i + 0.33 * (i == 0)) * b, b * 0.5, BAJ, g, 104)
	n(q + 0.1 + (i + 0.33 * (i == 0)) * b, b * 0.5, FAG, g, 96)
	n(q + 0.1 + (i + 0.5) * b, 0.05, BAT, CAJA, 60)
u = E['unAnio']
q = E['comidas'][0]['t']
for i, c in enumerate(E['comidas']):  # cada cosa que cae toca una tecla
	x = (70, 72, 74, 77, 79, 82, 84, 86, 89)[(i * 5 + c['que']) % 9]
	n(c['t'], 0.08, CLV, x, 74 + 0.9 * i)
	if i % 3 == 0:
		n(c['t'], 0.08, TIM, (41, 46, 43)[i % 9 // 3], 74 + i)
b = (u - q) / 5
for i in range(5):  # a galope
	n(q + i * b, b * 0.6, BAJ, (46, 41, 43, 45, 41)[i], 106)
	n(q + i * b, 0.05, BAT, BOMBO, 84)
	n(q + (i + 0.5) * b, 0.05, BAT, CAJA, 76)
	n(q + (i + 0.75) * b, 0.05, BAT, CAJA, 60)
	juntas(q + (i + 0.5) * b, 0.06, PIZ, (62, 65, 70), 86)
	n(q + i * b, b * 0.8, MET, (70, 74, 77, 79, 81)[i], 92)
	n(q + i * b, b * 0.8, FLA, (82, 86, 89, 91, 93)[i], 80)
callar(u - 0.02, [MET, TRO, FLA])
golpe(u, [34, 46], [62, 65, 70, 74, 82], 118, 0.16, PLATO, 96)  # ¡UN AÑO!
juntas(u, 0.4, GLK, [82, 86, 89, 94], 82)
cambia(E['disfraz'], TRO, SORDINA)
q = E['guau']  # ¿guau?
for k in (0.0, 0.16):
	desliza(q + k, 0.1, TRO, 62, 104, -4, 3, 0.0)
	n(q + k, 0.08, FAG, 38, 96)
	n(q + k, 0.05, BAT, BLOQUE_B, 54)

# ======== 15a · ¿y el ladrón? (40.22 – 42.03): de puntitas ========
t, q = E['c15'], E['tieso']
callar(t - 0.02, [GLK, VIB, FLA, FAG, TRO])
cambia(t - 0.01, FAG, FAGOT)
cambia(t - 0.01, CUE, TREMOLO)
cc(t, CUE, 11, 30)
juntas(t, E['voltea'] - t - 0.03, CUE, [43, 49], 74)
rampa(t, E['voltea'] - 0.05, CUE, 30, 84)
for i, p in enumerate(E['puntitas']):  # una nota por pasito
	n(p, 0.07, PIZ, 67 + MISTERIO[i % 8], 84 + 4 * i)
	n(p, 0.09, FAG, 43 + MISTERIO[i % 8], 80 + 4 * i)
	n(p, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 38)
n(q, 0.32, VIO, 91, 64)  # ¡quieto!
for k in (0.0, 0.08):  # parpadea
	n(E['parpadea'] + k, 0.05, GLK, 103 - 4 * (k > 0), 70)
q = E['huye']
callar(q - 0.02, [CUE, VIO])
escala(q, q + 0.26, PIZ, list(range(62, 76)), 84, 108, 0.04)  # ¡patas para qué las quiero!
desliza(q, 0.26, FLA, 74, 92, 0, 12)
n(E['voltea'], 0.12, TIM, 43, 96)
q = E['buscan']  # el cartel
golpe(q, [31, 43], [55, 61, 67], 98, 0.12, None)
juntas(q, E['c15b'] - q - 0.03, VIB, [67, 70, 73, 76], 92)
juntas(q, 0.3, GLK, [85, 91], 64)

# ======== 15b · caso… ¡ABIERTO! (42.03 – 43.42) ========
t, q = E['c15b'], E['sello']
callar(t - 0.02, [VIB, GLK, FLA])
redoble(t + 0.03, q - 0.04, TIM, 43, 34, 104, 18, 30)
redoble(t + 0.03, q - 0.04, BAT, CAJA, 26, 98, 20, 32)
cc(t, CUE, 11, 40)
juntas(t + 0.02, q - t - 0.05, CUE, [43, 49, 55, 61], 86)
rampa(t + 0.02, q - 0.04, CUE, 40, 120)
callar(q - 0.02, [CUE])
golpe(q, [31, 43], [55, 58, 61, 67, 70], 122, 0.26, PLATO, 100)
juntas(q, 0.3, CUE, [67, 70, 73, 79], 102)
firma(q + 0.24, 'pregunta', 55, 0.1, 100, 0.2)

# ======== 16 · y en 1983… ¡OTRA VEZ! (43.42 – 46.62): samba en Río ========
t, q = E['c16'], E['apaga']
callar(t - 0.02, [VIB, GLK, CLA, FAG, CUE])
cambia(t - 0.02, CLV, GUITARRA)
cambia(t - 0.02, FLA, FLAUTA)
s = (q - t - 0.02) / 16  # dieciséis golpecitos hasta que se va la luz
TAMBORIN, AGOGO = 'x.x.xx.x.x.xx.x.', 'a..b.b.a..b.a.b.'


def samba(t0, s, desde, hasta_paso, v=0):
	for k in range(desde, hasta_paso):
		u, j = t0 + k * s, k % 16
		n(u, 0.05, BAT, CAJA, (66 if j % 4 == 3 else 34) + v)
		n(u, 0.05, BAT, PANDERO, (76 if j % 4 == 0 else 50) + v)
		if TAMBORIN[j] == 'x':
			n(u, 0.05, BAT, REPIQUE, 74 + v)
		if AGOGO[j] != '.':
			n(u, 0.08, BAT, AGOGO_A if AGOGO[j] == 'a' else AGOGO_B, 70 + v)
		if j % 8 == 0:
			n(u, 0.12, BAT, SURDO_M, 92 + v)
		if j % 8 == 4:
			n(u, 0.3, BAT, SURDO_A, 116 + v)
			n(u, 0.2, TIM, 41, 88 + v)


samba(t + 0.01, s, 0, 16)
for k, d in ((0, 0.07), (1, 0.07), (2, 0.3)):  # el pito del maestro
	n(t + 0.01 + k * s * 1.4, d, BAT, PITO_C if k < 2 else PITO_L, 84)
for k, g in ((0, 43), (3, 43), (4, 50), (7, 52), (8, 45), (11, 45), (12, 50), (15, 42)):
	n(t + 0.01 + k * s, s * 1.6, BAJ, g, 108)
for k in (0, 2, 5, 7, 9, 12, 14):
	juntas(t + 0.01 + k * s, s * 1.2, CLV, (59, 62, 64, 69) if k < 8 else (60, 64, 66, 69), 92)
canta(t + 0.01, s, FLA, [(2, 79, 0.9), (3, 81, 0.9), (4, 83, 1.8), (6, 86, 0.9), (7, 83, 1.8), (9, 81, 0.9), (10, 78, 1.8), (12, 74, 0.9), (13, 76, 0.9), (14, 78, 0.9), (15, 81, 0.9)], 96)
callar(q - 0.01, [CLV, FLA])  # se va la luz…
desliza(q, 0.16, FLA, 81, 80, 0, -9)
for k, x in ((0.17, CUICA_A), (0.3, CUICA_M)):  # …dos pares de ojos
	n(q + k, 0.1, BAT, x, 100)
	n(q + k, 0.06, PIZ, 74 - 3 * (k > 0.2), 78)
q, u = E['prende16'], E['grita']  # …y vuelve
callar(q - 0.02, [FLA])
n(q, 0.1, BAT, PANDERO, 104)
golpe(E['otra'], [31, 43], [59, 62, 67, 71], 108, 0.09, None)
for k in (0.13, 0.26):
	golpe(E['otra'] + k, [31], [59, 62, 67, 71], 92 + 40 * k, 0.07, None)
	n(E['otra'] + k, 0.05, BAT, REPIQUE, 90)
golpe(u, [31, 43], [55, 58, 61, 64, 70], 122, 0.3, PLATO, 100)  # ¡otra VEZ!
juntas(u, 0.32, CUE, [67, 70, 73, 79], 104)
n(u + 0.03, 0.34, BAT, PITO_L, 88)
samba(u - 4 * s, s, 5, int((E['c17'] - 0.06 - u) / s) + 4, 6)

# ======== 17 · ¿ven? ¡yo no fui! (46.62 – 48.01) ========
callar(E['c17'] - 0.03, [CUE, CLV, FLA, MET, PIZ])
chifla(E['c17'], 0.225, E['c18'])
q, u = E['sorbito']  # la sombra se echa un traguito
desliza(q, u - q, CLA, 58, 74, 0, 5)

# ======== 18a · Memo… (48.01 – 48.80) ========
t, q = E['c18'], E['ceja18']
callar(t - 0.03, [FLA, PIZ, CLA])
golpe(t + 0.02, [31], [55, 58, 61], 92, 0.1, None)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 40)
juntas(t + 0.03, E['saca'] - t - 0.05, CUE, [43, 49, 55], 84)
rampa(t + 0.1, E['saca'] - 0.04, CUE, 40, 112)
for k, x in ((0.14, 46), (0.26, 45)):
	n(t + k, 0.1, FAG, x, 94)
	n(t + k, 0.07, PIZ, x + 12, 86)
desliza(q, 0.2, VIO, 70, 96, 0, 7, 0.05)  # levanta la ceja

# ======== 18b · …¿y esa TAZA de oro? (48.80 – 49.85): ¡es la tonada de la copa! ========
t, q, u = E['saca'], E['ting'], E['ting2']
callar(t - 0.02, [CUE, VIO, FAG])
cambia(t - 0.02, VIB, CAJITA)
cambia(t - 0.02, CUE, CORO)
cc(t, CUE, 11, 92)
escala(t, q - 0.03, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89, 94], 72, 108, 0.4)
b = (u - q) / 3
copa(q, b, VIB, 82, 120, hasta=E['c19'] - 0.02)
copa(q, b, GLK, 94, 62, hasta=E['c19'] - 0.02)
juntas(q, E['c19'] - q - 0.06, CUE, [58, 62, 65, 70], 80)
juntas(u, 0.3, GLK, [94, 98, 101], 78)
brilla(u + 0.06, E['c19'] - 0.03, [94, 98, 101, 106], 68, 52, 0.06)

# ======== 19 · es… para mi CAFÉ (49.85 – 52.13) ========
callar(E['c19'] - 0.01, [CUE, VIB, GLK, ARP])
# … silencio: solo se oye el sorbo …
q = E['es']
for k, x in ((0.14, 62), (0.28, 61)):
	n(q + k, 0.07, PIZ, x, 84)
	n(q + k, 0.08, FAG, x - 12, 78)
q = E['brinda']  # ¡salud!: cha-cha-chá
golpe(q, [29, 41], [57, 60, 65, 69], 106, 0.12, SPLASH, 76)
b = 0.13
for k, d in ((1.5, 0.07), (2.5, 0.07), (3.5, 0.14)):
	golpe(q + k * b, [(36, 36, 41)[int(k - 1.5)]], [(58, 64, 67, 72), (58, 64, 67, 72), (57, 60, 65, 69)][int(k - 1.5)], 98, d, None)
	n(q + k * b, 0.05, BAT, CENCERRO, 64)
	n(q + k * b, 0.05, BAT, GUIRO, 80)

# ======== 20 · eh… ¡SUSCRÍBANSE! (52.13 – 54.16) ========
t = E['tapaTaza']
callar(E['c20'] - 0.02, [MET])
escala(t, t + 0.2, PIZ, [77, 74, 70, 65, 62, 58], 90, 70, 0.05)  # esconde la taza
for i, q in enumerate(E['ojos20']):  # mira para un lado… y para el otro
	n(q, 0.06, PIZ, (74, 73)[i], 84)
	n(q, 0.05, BAT, (BLOQUE_A, BLOQUE_B)[i], 60)
q, u = E['boton'], E['colgado']
desliza(q - 0.02, u - q, FLA, 91, 88, 0, -12)
t = u - 0.01
cambia(t - 0.01, CUE, CUERDAS)
cambia(t + 0.02, FLA, FLAUTIN)
hasta = E['c21'] - 0.04
b = (E['aprieta'] - t) / 4  # el botón suena en el cuarto pulso
GALOPE = [(0, 0, 0.8), (1, 4, 0.8), (2, 7, 0.8), (3, 9, 0.8), (4, 12, 0.8), (5, 9, 0.4), (5.5, 9, 0.4), (6, 7, 0.8), (7, 11, 0.8), (8, 12, 1.2)]
golpe(t, [29, 41], [65, 69, 72, 77], 114, 0.12, PLATO, 92)
for ch, r, v in ((MET, 65, 98), (ACO, 77, 92), (FLA, 77, 88), (GLK, 89, 62)):
	canta(t, b, ch, GALOPE, v, r, hasta=hasta)
for i in range(10):
	q = t + i * b
	if q > hasta - 0.05:
		break
	if i % 2 == 0:
		n(q, 0.1, BAJ, (41, 36, 46, 48, 41)[i // 2 % 5], 106)
		n(q, 0.05, BAT, BOMBO, 88)
	else:
		juntas(q, 0.06, PIZ, (65, 69, 72), 90)
		n(q, 0.05, BAT, CAJA, 74)
	n(q, 0.05, BAT, PANDERO, 52)
for k in (0, 0.09):  # suena la campanita del botón
	n(E['aprieta'] + 0.02 + k, 0.4, GLK, 101, 104)
	n(E['aprieta'] + 0.02 + k, 0.3, VIB, 89, 96)

# ======== 21 · …o quedas como SOSPECHOSO (54.16 – 56.63) ========
callar(E['c21'] - 0.02, [ACO, GLK, PIZ, MET, FLA, VIB, CUE])
cambia(E['c21'] - 0.02, VIB, VIBRAFONO)
cambia(E['c21'] - 0.02, FLA, FLAUTA)
amenaza(E['c21'], E['quedas'], E['sellan'] - 0.01)

# ======== la luz lo llena todo… y vuelve a empezar (56.27 – 56.87) ========
t = E['llena']
callar(t - 0.02, [VIB, MET, CLA, FAG, CUE, GLK])
cambia(t - 0.01, CUE, TREMOLO)
cc(t, CUE, 11, 40)
juntas(t, FIN - t - 0.03, CUE, [58, 61, 64, 67, 73], 90)
rampa(t, FIN - 0.03, CUE, 40, 126)
escala(t, E['vuelve'], ARP, [43, 49, 55, 58, 61, 67, 70, 73, 79, 82, 85, 91], 60, 104, 0.3)
redoble(t + 0.1, FIN - 0.02, TIM, 43, 34, 112, 20, 34)
redoble(E['vuelve'], FIN - 0.02, BAT, CAJA, 40, 100, 24, 34)
desliza(E['vuelve'], FIN - E['vuelve'] - 0.02, FLA, 79, 90, 0, 12)
callar(FIN - 0.02, [CUE, FLA, ARP])

tocar(SALE, FIN)
