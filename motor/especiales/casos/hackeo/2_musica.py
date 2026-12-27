"""Música original de «¿Fue Memo?: el hackeo del banco».
La tonada de los hackers son cuatro notas seguidas: uno, dos, tres, cuatro. Suena escondida en todo el video
(en el grito, en el correo, en la ciudad de neón, en los 35 pagos)… y al final se descubre: ¡es la contraseña de Memo!
Oficina alegre para Doña Tinta, sintetizadores para la ciudad de adentro, un color distinto para cada país, acordeón para el barco,
playa para Memo, vals de luna para el dinero que se va. La firma de la serie sale en el título, en el caso abierto y al final.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.

   python3 -B hackeo/2_musica.py      deja musica.mid y musica.wav en motor/public/reel/casos/hackeo/
"""
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
from orquesta import *  # noqa: E402,F403

SALE = os.path.abspath(os.path.join(AQUI, '../../../public/reel/casos/hackeo'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, '../ver_eventos.mjs'), 'hackeo'], capture_output=True, text=True, check=True).stdout)
FIN = E['fin']
MARIMBA, XILO, GUITARRA, SILBO, QUENA, SAX, TUBA, CELESTA, CAJITA, CAMPANAS, CLARINETE, GLOCK, VIBRA = 12, 13, 24, 78, 75, 66, 58, 8, 10, 14, 71, 9, 11
SBAJO, SIERRA, CUADRADA, COLCHON, SMETAL, METALES, SORDINA, KOTO, TAIKO = 38, 81, 80, 90, 62, 61, 59, 107, 116
BATERIA, ELECTRICA = 0, 25
GONG_C, BONGO_A, BONGO_B, CONGA = 52, 60, 61, 63

# uno, dos, tres, cuatro: en menor (los hackers) y en mayor (la contraseña de Memo)
CLAVE_M, CLAVE_J = (0, 2, 3, 5), (0, 2, 4, 5)


def clave(t, b, ch, raiz, v, modo=CLAVE_M, d=0.8, sube=4):
	"""la tonada de los hackers"""
	for i, g in enumerate(modo):
		n(t + i * b, b * d, ch, raiz + g, v + sube * i)


def compas(t0, b, lista, v=88, hasta=None, quien=PIZ, tambor=True):
	"""bajo y acorde: [(bajo, (acorde)), …]"""
	for i, (g, ac) in enumerate(lista):
		t = t0 + i * b
		if hasta is not None and t > hasta - 0.05:
			break
		n(t, b * 0.5, BAJ, g, v + 10)
		if tambor:
			n(t, 0.05, BAT, HHPIE, 46)
		if hasta is None or t + b / 2 < hasta - 0.05:
			juntas(t + b / 2, 0.07, quien, ac, v - 8)
			if tambor:
				n(t + b / 2, 0.05, BAT, ARO, 44)


def tension(t0, t1, notas, v0=40, v1=112, v=88):
	"""cuerdas que tiemblan y crecen"""
	cambia(t0 - 0.02, CUE, TREMOLO)
	cc(t0 - 0.01, CUE, 11, v0)
	juntas(t0, t1 - t0 - 0.04, CUE, notas, v)
	rampa(t0 + 0.03, t1 - 0.05, CUE, v0, v1)
	callar(t1 - 0.03, [CUE])


# ======== 1 y 2 · ¡me HACKEARON! … casi MIL MILLONES ========
q = E['hack']
tension(0.02, q - 0.03, [43, 50, 55, 58], 46, 104)
for i, (t, g) in enumerate(((0.06, 43), (0.06 + (q - 0.1) * 0.36, 46), (0.06 + (q - 0.1) * 0.7, 49))):  # se le va el enojo para arriba
	n(t, 0.14, FAG, g, 92 + 4 * i)
	n(t, 0.1, PIZ, g + 12, 90 + 4 * i)
	n(t, 0.12, BAJ, g - 12 if i else 31, 100)
redoble(q - 0.34, q - 0.02, TIM, 43, 40, 104, 18, 30)
golpe(q, [31, 43], [58, 62, 66, 69], 118, 0.3, PLATO, 96)
cambia(0, VIO, SIERRA)
clave(q + 0.13, 0.085, VIO, 67, 82, d=0.9)  # uno, dos, tres, cuatro
clave(q + 0.13, 0.085, GLK, 79, 74, d=0.9)
t, m = E['para'], E['mil']
b = (m - t) / 4
for i in range(4):
	n(t + i * b, b * 0.5, BAJ, (43, 42, 41, 39)[i], 100)
	juntas(t + (i + 0.5) * b, 0.06, PIZ, ((58, 62), (57, 62), (56, 62), (55, 60))[i], 84)
redoble(m - 0.3, m - 0.02, BAT, CAJA, 30, 88)
golpe(m, [34, 46], [58, 62, 65, 70, 74], 110, 0.14, None)
escala(m + 0.04, E['cuenta1'][1] - 0.02, GLK, [70, 74, 77, 82, 86, 89, 94, 98], 60, 92, 0.1)  # sube el contador
q = max(E['millones'] + 0.34, E['cuenta1'][1])
golpe(q, [31, 43], [55, 58, 62, 67, 70], 112, 0.3, PLATO, 86)
desliza(q + 0.2, max(0.2, E['c3'] - q - 0.16), TRO, 67, 92, 0, -6, 0.2, 0.3)

# ======== 3 · ¿y por qué me ven a mí? ========
t, u = E['c3'], E['mi']
callar(t - 0.02, [TRO, CUE, VIO, MET])
desliza(t + 0.02, 0.11, FAG, 55, 100, -3, 0, 0.1)  # ¡ay!
n(t + 0.02, 0.1, PIZ, 67, 96)
b = (u - t - 0.14) / 5
for i, (g, x) in enumerate(((43, 62), (46, 65), (45, 64), (48, 67), (47, 66))):
	n(t + 0.14 + i * b, b * 0.5, FAG, g, 90)
	n(t + 0.14 + (i + 0.5) * b, b * 0.4, PIZ, x, 80)
	n(t + 0.14 + i * b, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 52)
desliza(u, 0.24, CLA, 74, 96, -2, 1, 0.1, 0.2)

# ======== 4 · el título sale impreso ========
t, m = E['c4'], E['memo']
callar(t - 0.02, [FAG, CLA])
n(t, 0.7, BAJ, 31, 106)
n(t, 0.6, TIM, 31, 92)
tension(t + 0.02, m - 0.06, [43, 49, 55], 44, 112)
for i, q in enumerate(E['titulo']):  # cada tirón de la impresora es un golpecito de la banda
	n(q, 0.05, BAT, CAJA, 52 + 3 * i)
	n(q, 0.06, PIZ, (43, 46, 49, 52, 55, 58, 61, 58, 55, 52, 49)[i % 11] + 12, 74 + 2 * i)
u = firma(m - 0.02, 'pregunta', 55, 0.125, 112, 0.5)
for i, g in enumerate((43, 46, 49)):
	n(m - 0.02 + i * 0.125, 0.11 if i < 2 else 0.45, MET, g + 12, 92)
	n(m - 0.02 + i * 0.125, 0.11 if i < 2 else 0.45, BAJ, g, 106)
golpe(u, [37], [61, 64, 67, 70], 108, 0.34, PLATO, 84)
redoble(u + 0.12, E['c5'] - 0.04, TIM, 37, 58, 30, 24, 18)

# ======== 5 · yo imprimo cada pago (oficina alegre)… ¡por eso me callaron! ========
t, p = E['c5'], E['por']
callar(t - 0.02, [CUE, TIM, MET])
cambia(t - 0.02, GLK, XILO)
cambia(t - 0.02, VIB, MARIMBA)
b = 0.46  # una hoja, un pulso
t0 = next(x for x in E['hojas'] if x > t - 0.02)
MEL = [(0, 79, 0.3), (0.5, 76, 0.3), (0.75, 79, 0.2), (1, 84, 0.5), (1.5, 83, 0.2), (1.75, 81, 0.2), (2, 79, 0.3), (2.5, 76, 0.3), (3, 77, 0.3), (3.5, 74, 0.3), (3.75, 71, 0.2), (4, 72, 0.6)]
canta(t0, b, CLA, MEL, 92, hasta=p - 0.08)
canta(t0, b, GLK, MEL, 74, 12, hasta=p - 0.08)
for i, (g, ac) in enumerate(((48, (64, 67, 72)), (55, (65, 67, 71)), (48, (64, 67, 72)), (55, (65, 67, 71)), (48, (64, 67, 72)), (55, (65, 67, 71)))):
	for k in (0, 0.5):
		q = t0 + (i + k) * b
		if q > p - 0.1:
			break
		n(q, 0.12, BAJ, g if k == 0 else g - 5, 96)
		juntas(q + b / 4, 0.09, VIB, ac, 80)
		n(q, 0.04, BAT, MARACA, 62)
		n(q + b / 4, 0.04, BAT, MARACA, 44)
	if t0 + i * b < p - 0.1:
		n(t0 + (i + 0.5) * b, 0.05, BAT, ARO, 60)
desliza(p, 0.34, CLA, 81, 98, 0, -8, 0.15, 0.25)  # ¿y ese quién es?
n(p, 0.3, BAJ, 42, 100)
q = E['cinta']
tension(p + 0.14, q - 0.02, [54, 60, 63, 66], 40, 104)
golpe(q, [30, 42], [54, 60, 63, 69], 110, 0.12, None)
cambia(E['apaga'] - 0.05, VIO, CUADRADA)
desliza(E['apaga'], max(0.24, E['c6'] - E['apaga'] - 0.06), VIO, 55, 84, 5, -12, 0.0)  # se apaga
desliza(E['apaga'], max(0.24, E['c6'] - E['apaga'] - 0.06), FAG, 43, 90, 0, -10, 0.0)

# ======== 6 · pista uno: el correo ========
t = E['c6']
callar(t - 0.02, [VIO, FAG, CUE, CLA])
cambia(t - 0.02, GLK, GLOCK)
cambia(t - 0.02, VIB, VIBRA)
aja(E['uno'], 55, 90)
b = 0.44
pesquisa(E['todo'] - 0.04, b, 12, v=88, hasta=E['busco'] - 0.06)
n(E['llega'] + 0.1, 0.4, GLK, 91, 78)  # ¡llegó un correo!
n(E['llega'] + 0.2, 0.5, GLK, 96, 74)
t, u = E['busco'], E['alguien']  # el solicitante, muy educado
cambia(t - 0.03, VIB, CELESTA)
b = (u - t) / 5
for i, (g, ac) in enumerate(((48, (64, 67)), (55, (65, 71)), (48, (64, 67)), (53, (65, 69)), (55, (62, 65, 71)))):
	n(t + i * b, b * 0.6, BAJ, g, 82)
	juntas(t + (i + 0.5) * b, 0.12, PIZ, ac, 66)
canta(t, b, VIB, [(0, 76, 0.4), (0.5, 79, 0.3), (1, 77, 0.4), (1.5, 74, 0.3), (2, 76, 0.3), (2.5, 84, 0.6), (3.25, 81, 0.3), (3.5, 79, 0.3), (4, 77, 0.4), (4.5, 74, 0.4)], 84)
t, u, m = E['alguien'], E['clic'], E['sale']  # alguien lo abrió…
tension(t + 0.02, u - 0.03, [50, 56, 59], 36, 84)
reloj(t + 0.04, u - 0.06, 0.16, 58)
n(u, 0.1, PIZ, 62, 100)
clave(u + 0.14, max(0.05, (m - u - 0.2) / 4), FAG, 43, 84, d=0.7, sube=7)  # uno, dos, tres, cuatro…
clave(u + 0.14, max(0.05, (m - u - 0.2) / 4), PIZ, 55, 80, d=0.7, sube=7)
tension(u + 0.12, m - 0.02, [55, 61, 64, 70], 40, 118)
redoble(u + 0.12, m - 0.02, BAT, CAJA, 24, 100)
cambia(m - 0.03, MET, SMETAL)
golpe(m, [31, 43], [55, 61, 64, 67, 70], 106, 0.42, PLATO, 90)
cambia(m + 0.02, VIO, SIERRA)
clave(m + 0.16, 0.09, VIO, 67, 84)

# ======== 7 · pista dos: un año en la ciudad de neón (sintetizadores) ========
t, u = E['c7'], E['yYo'] - 0.05
callar(t - 0.02, [MET, VIO, CUE])
cambia(t - 0.02, BAJ, SBAJO)
cambia(t - 0.02, BAT, ELECTRICA)
cambia(t - 0.02, CUE, COLCHON)
cambia(t - 0.02, VIB, CUADRADA)
cambia(t - 0.02, MET, SMETAL)
b = 0.25  # corchea
k = 0
while t + k * b < u - 0.06:
	q = t + k * b
	raiz = (43, 43, 39, 41)[(k // 4) % 4]
	n(q, b * 0.8, BAJ, raiz - 12 + (12 if k % 4 == 3 else 0), 108)
	n(q, 0.05, BAT, HH, 58 if k % 2 else 46)
	if k % 4 == 0:
		n(q, 0.1, BAT, BOMBO, 104)
	if k % 4 == 2:
		n(q, 0.1, BAT, 40, 96)
		n(q, 0.1, BAT, PALMA, 78)
	for i in range(2):  # la tonada, a toda velocidad, en el sintetizador
		g = CLAVE_M[(k * 2 + i) % 4] + (12 if (k * 2 + i) % 8 > 3 else 0)
		n(q + i * b / 2, b * 0.42, VIB, 67 + g, 70)
	if k % 4 == 0:
		cc(q, CUE, 11, 84)
		juntas(q, min(4 * b, u - q) - 0.03, CUE, {43: (55, 58, 62, 67), 39: (55, 58, 63, 67), 41: (53, 57, 60, 65)}[raiz], 74)
	k += 1
canta(E['escondieron'], 2 * b, VIO, [(0, 74, 0.8), (1, 72, 0.4), (1.5, 70, 0.4), (2, 74, 0.8), (3, 77, 0.8)], 74, hasta=u - 0.05)
# …¡y yo ni cuenta me di!
callar(u - 0.01, [CUE, VIB, VIO, BAJ])
desliza(u, 0.22, VIO, 79, 86, 0, -12, 0.0)
cambia(u + 0.02, BAJ, 32)
cambia(u + 0.02, BAT, BATERIA)
cambia(u + 0.02, MET, METALES)
cambia(u + 0.24, VIO, TUBA)
b = (E['c8'] - u - 0.1) / 4
for i, (g, ac) in enumerate(((43, (59, 62, 67)), (38, (57, 60, 66)), (43, (59, 62, 67)), (37, (55, 58, 64)))):
	n(u + 0.1 + i * b, b * 0.5, VIO, g, 100)
	n(u + 0.1 + i * b, b * 0.5, BAJ, g, 84)
	juntas(u + 0.1 + (i + 0.5) * b, 0.07, PIZ, ac, 84)
for i, q in enumerate(E['ojitos']):  # se abren los ojitos
	n(q, 0.09, GLK, (84, 87, 91, 86, 89, 93, 88, 96)[i % 8], 62)

# ======== 8 · pista tres: ¡mandan 35 pagos! ========
t, m = E['c8'], E['mandan'] - 0.05
callar(t - 0.02, [VIO, PIZ])
cambia(t - 0.02, VIB, VIBRA)
aja(E['tres'], 55, 90)
u = E['jueves'] - 0.1
juntas(u, m - u - 0.06, BAJ, [31], 96)
escala(u, m - 0.08, ARP, [55, 58, 62, 67, 70, 74, 79, 82], 58, 84, 0.3)
reloj(u, m - 0.05, 0.25, 56)
canta(u, 0.25, TRO, [(1, 74, 0.8), (2, 72, 0.4), (2.5, 70, 0.4), (3, 67, 1.6)], 84, hasta=m - 0.06)
p = E['cuenta8'][1]
golpe(m, [31, 43], [55, 58, 62, 67], 104, 0.1, None)
b = (p - m) / 16
for i in range(16):  # carrerita: cuerdas, timbales y la tonada subiendo
	q = m + i * b
	n(q, b * 0.7, BAJ, 31 + (0, 12, 0, 10)[i % 4], 100)
	n(q, 0.05, BAT, CAJA, 40 + 3 * i)
	n(q, b * 0.6, PIZ, 55 + CLAVE_M[i % 4] + 5 * (i // 4), 84 + i)
	n(q, b * 0.6, MET, 55 + CLAVE_M[i % 4] + 5 * (i // 4), 66 + 2 * i)
	n(q + b / 2, b * 0.4, PIZ, 67 + CLAVE_M[i % 4] + 5 * (i // 4), 74 + i)
	if i % 4 == 0:
		n(q, 0.2, TIM, 43, 88 + i)
escala(m, p - 0.02, GLK, [67, 70, 74, 79, 82, 86, 91, 94, 98, 103], 56, 96, 0.1, 0.8)
golpe(p, [31, 43], [58, 62, 67, 70, 74], 118, 0.3, PLATO, 96)

# ======== 9 · el mundo, cerrado ========
t = E['c9']
callar(t - 0.02, [MET, PIZ, TRO])
v, l = E['ventanas'], E['letreros']
FIN9 = E['timbres'][0]
for i, q in enumerate(v):  # llega cada ventana…
	n(q + 0.04, 0.5, BAJ, (43, 41, 38)[i], 102)
	n(q + 0.04, 0.12, BAT, BOMBO, 92)
	juntas(q + 0.04, 0.1, PIZ, ((55, 62, 67), (53, 60, 69), (54, 57, 62))[i], 92)
cambia(v[0] - 0.02, FLA, QUENA)  # Bangladés: una flauta junto al río
canta(v[0] + 0.12, 0.17, FLA, [(0, 74, 0.5), (0.5, 75, 0.4), (1, 74, 0.9), (2, 70, 0.8)], 92, hasta=l[0] - 0.02)
cambia(v[1] - 0.02, CLA, SAX)  # Nueva York: un saxofón
canta(v[1] + 0.12, 0.16, CLA, [(0, 65, 0.5), (0.67, 68, 0.3), (1, 69, 0.8), (2, 72, 0.4)], 96, hasta=l[1] - 0.02)
cambia(v[2] - 0.02, VIO, KOTO)  # Filipinas: gong y fuegos artificiales de año nuevo
n(v[2] + 0.05, 0.6, BAT, GONG_C, 88)
canta(v[2] + 0.12, 0.13, VIO, [(0, 74, 0.5), (0.5, 76, 0.4), (1, 79, 0.4), (1.5, 81, 0.4), (2, 86, 0.8)], 92, hasta=l[2] - 0.02)
for i, q in enumerate(l):  # …y le cae su letrero
	callar(q - 0.03, [FLA, CLA, VIO])
	golpe(q, [(31, 29, 26)[i] + 5], [(55, 58), (53, 56), (50, 53, 56)][i], 100, 0.09, None)
	if i < 2:
		reloj(q + 0.2, v[i + 1] - 0.1, 0.2, 46)
q = l[2] + 0.18
canta(q, 0.2, FAG, [(0, 50, 0.4), (1, 49, 0.4), (2, 48, 0.4), (3, 47, 0.4)], 84, hasta=FIN9 - 0.05)
canta(q, 0.2, PIZ, [(0.5, 62, 0.3), (1.5, 61, 0.3), (2.5, 60, 0.3), (3.5, 59, 0.3)], 74, hasta=FIN9 - 0.05)
callar(FIN9 - 0.02, [FAG, PIZ, BAJ])  # puros teléfonos sonando
golpe(E['nadie'], [31, 43], [55, 61, 67], 104, 0.16, None)
q = E['nadie'] + 0.42
if E['c10'] - q > 0.3:
	clave(q, min(0.12, (E['c10'] - q - 0.05) / 4), FAG, 43, 78)
	clave(q, min(0.12, (E['c10'] - q - 0.05) / 4), PIZ, 55, 74)

# ======== 10 · calle Júpiter, barco Júpiter ========
t, m, u = E['c10'], E['jupiter'], E['zarpa']
callar(t - 0.02, [FAG, PIZ, VIO])
cambia(t - 0.02, CLA, CLARINETE)
cambia(t - 0.02, FLA, 73)
pesquisa(t + 0.02, 0.42, 8, mas=2, v=84, hasta=m - 0.05)
cambia(m - 0.03, VIB, CELESTA)
juntas(m, 0.8, VIB, [69, 76, 81, 85], 94)  # ¡Júpiter!
juntas(m + 0.08, 0.7, GLK, [88, 93], 70)
n(m, 0.5, BAJ, 45, 100)
escala(m + 0.1, u - 0.04, ARP, [57, 61, 64, 69, 73, 76, 81, 85], 60, 80, 0.25)
b, w = 0.16, E['prohibe']  # canción de marineros, con acordeón
for i in range(24):
	q = u + 0.04 + i * b
	if q > w - 0.08:
		break
	if i % 3 == 0:
		n(q, 0.2, BAJ, (38, 45, 43, 45)[(i // 3) % 4], 100)
		n(q, 0.06, BAT, BOMBO, 70)
	else:
		juntas(q, 0.09, ACO, ((62, 66, 69), (61, 64, 69), (62, 67, 71), (61, 64, 69))[(i // 3) % 4], 78)
canta(u + 0.04, b, ACO, [(0, 74, 1.6), (2, 78, 0.8), (3, 76, 1.6), (5, 73, 0.8), (6, 74, 0.9), (7, 76, 0.9), (8, 78, 0.9), (9, 81, 2.4)], 96, hasta=w - 0.06)
callar(w - 0.03, [ACO])
golpe(w, [32, 44], [56, 59, 62, 65], 112, 0.2, PLATO, 76)
a = E['alarma']
tension(w + 0.2, a - 0.03, [56, 62, 65], 50, 100)
golpe(a, [31, 43], [55, 61, 64, 70], 114, 0.12, PLATO, 82)
q, i = a + 0.06, 0
while q < E['c11'] - 0.08:  # la alarma y el contador que baja
	n(q, 0.1, MET, (76, 70)[i % 2], 84)
	n(q, 0.05, BAT, CAJA, 58)
	n(q, 0.08, GLK, 98 - 4 * i, 74)
	q += 0.12
	i += 1

# ======== 11 · ¡yo ni sé nadar! (playa) ========
t, u = E['c11'], E['c12']
callar(t - 0.02, [MET, GLK, CUE])
cambia(t - 0.02, ARP, GUITARRA)
cambia(t - 0.02, FLA, SILBO)
b = (u - t) / 6
for i in range(6):
	g, ac = ((48, (64, 67, 72)), (43, (62, 65, 71)))[(i // 2) % 2]
	if i % 2 == 0:
		n(t + i * b, b * 0.8, BAJ, g, 98)
	juntas(t + (i + 0.5) * b, 0.12, ARP, ac, 88)
	n(t + i * b, 0.05, BAT, BONGO_A if i % 2 else CONGA, 78)
	n(t + (i + 0.5) * b, 0.05, BAT, BONGO_B, 62)
canta(t + 0.02, b, FLA, [(0, 79, 0.4), (0.5, 81, 0.4), (1, 84, 0.9), (2, 81, 0.4), (2.5, 79, 0.4), (3, 76, 0.9), (4, 79, 0.9), (5, 84, 0.8)], 80, hasta=u - 0.04)

# ======== 12 · la palabra mal escrita ========
t, m = E['c12'], E['devuelve']
callar(t - 0.02, [FLA, ARP])
cambia(t - 0.02, ARP, 46)
cambia(t - 0.02, FLA, 73)
cambia(t - 0.02, VIB, VIBRA)
b = (E['escribieron'] - t) / 4
compas(t + 0.02, b, [(43, (58, 62)), (46, (57, 62)), (45, (57, 60)), (42, (54, 60))], 84, hasta=E['escribieron'])
q, u = E['lapiz']  # el lápiz da la vuelta y corrige
escala(q, q + 0.6 * (u - q), CLA, [67, 70, 73, 76, 79, 76, 73, 70, 67], 74, 88, 0.1)
escala(q + 0.62 * (u - q), min(u, m - 0.1), PIZ, [62, 64, 66, 67, 69, 71, 72, 74, 76, 78], 72, 96, 0.08)
redoble(m - 0.22, m - 0.02, TIM, 43, 50, 100, 20, 30)
golpe(m, [31, 43], [59, 62, 67, 71, 74], 116, 0.3, PLATO, 88)  # ¡devuelto!
escala(m + 0.06, m + 0.42, GLK, [83, 86, 91, 95, 98], 80, 92, 0.12)

# ======== 13 · lo que sí se fue: vals de luna ========
t, u = E['c13'], E['c14']
callar(t - 0.02, [CLA, PIZ, MET])
cambia(t - 0.02, VIB, CELESTA)
cambia(t - 0.02, CUE, CUERDAS)
cc(t, CUE, 11, 74)
b = (u - t) / 9
for i in range(3):
	g, ac = ((43, (58, 62, 67)), (39, (58, 63, 67)), (38, (57, 60, 66)))[i]
	n(t + 3 * i * b, b * 2.6, BAJ, g, 92)
	juntas(t + 3 * i * b, 2.9 * b, CUE, ac, 66)
	for k in (1, 2):
		juntas(t + (3 * i + k) * b, 0.12, ARP, ac, 72)
canta(t, b, VIB, [(0, 86, 1.6), (2, 82, 0.8), (3, 84, 0.9), (4, 82, 0.9), (5, 79, 0.9), (6, 81, 1.8), (8, 78, 0.9)], 90)
canta(t, b, FLA, [(0, 74, 1.8), (2, 70, 0.9), (3, 72, 0.9), (4, 70, 0.9), (5, 67, 0.9), (6, 69, 1.9), (8, 66, 0.9)], 74)

# ======== 14 · lo que dice cada quien: noticiero ========
t, u = E['c14'], E['c15']
callar(t - 0.02, [FLA, VIB, CUE])
cambia(t - 0.02, GLK, XILO)
d1, d2 = E['diarios']
b, i = 0.125, 0
q = t + 0.03
while q < u - 0.08:  # telégrafo
	n(q, 0.05, GLK, 74 if (i % 8) in (0, 3, 4, 6) else 69, 58 + (12 if i % 4 == 0 else 0))
	if i % 4 == 0:
		n(q, 0.2, BAJ, (38, 38, 41, 36)[(i // 4) % 4], 92)
	q += b
	i += 1
for q, ac in ((d1, (57, 62, 65)), (d2, (55, 60, 64))):
	golpe(q, [26 + 12 if q == d1 else 36], list(ac), 104, 0.18, None)
	n(q, 0.3, TIM, 38 if q == d1 else 36, 96)

# ======== 15 · caso… ¡ABIERTO! ========
t, m = E['c15'], E['sella']
callar(t - 0.02, [GLK, BAJ])
cambia(t - 0.02, GLK, GLOCK)
cambia(t - 0.02, VIB, VIBRA)
n(t + 0.02, 0.6, BAJ, 31, 100)
tension(t + 0.03, m - 0.03, [43, 50, 56, 62], 44, 116)
redoble(m - 0.3, m - 0.02, TIM, 43, 40, 108, 18, 30)
golpe(m, [31, 43], [55, 61, 64, 67, 70], 120, 0.26, PLATO, 96)
firma(m + 0.14, 'pregunta', 55, 0.115, 104, 0.4)

# ======== 16 · ¿ven? ¡yo no fui! (angelito) ========
t, m, u = E['c16'], E['aureola'], E['c17']
callar(t - 0.02, [FAG, VIB, CLA, PIZ, GLK, MET])
n(t + 0.03, 0.12, FAG, 48, 92)
n(t + 0.03, 0.1, PIZ, 60, 88)
cambia(m - 0.03, CUE, CORO)
cc(m - 0.02, CUE, 11, 96)
juntas(m, u - m - 0.06, CUE, [60, 64, 67, 72], 92)
escala(m, m + 0.4, ARP, [60, 64, 67, 72, 76, 79, 84, 88, 91, 96], 78, 92, 0.4)
brilla(m + 0.1, u - 0.08, [88, 91, 96, 100], 74, 56, 0.09)

# ======== 17 · Memo… ¿cuál es tu contraseña? ========
t, u = E['c17'], E['c18']
callar(t - 0.02, [CUE, ARP, GLK])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 56)
juntas(t + 0.03, u - t - 0.12, CUE, [43, 50], 78)
n(t + 0.03, 0.5, BAJ, 31, 94)
n(t + 0.05, 0.14, FAG, 50, 92)
n(t + 0.23, 0.2, FAG, 49, 92)
q = E['cual']
canta(q, (u - q) / 4, FAG, [(0, 43, 0.6), (1, 46, 0.6), (2, 45, 0.6), (3, 49, 0.8)], 92)
canta(q, (u - q) / 4, PIZ, [(0, 55, 0.5), (1, 58, 0.5), (2, 57, 0.5), (3, 61, 0.6)], 86)
reloj(E['clave'], u - 0.04, 0.14, 56)

# ======== 18 · uno, dos, tres, cuatro: ¡la tonada era la contraseña! ========
t = E['c18']
callar(t - 0.02, [CUE, FAG, PIZ])
for i, q in enumerate(E['teclas']):
	g = CLAVE_J[i]
	sig = E['teclas'][i + 1] if i < 3 else E['c19']
	d = min(0.3, sig - q - 0.03)
	juntas(q, d, MET, [60 + g, 67 + g], 92 + 5 * i)
	juntas(q, 0.12, PIZ, [48 + g, 60 + g], 100)
	n(q, d, CLA, 72 + g, 92 + 4 * i)
	juntas(q, 0.4, GLK, [84 + g, 96 + g], 84 + 4 * i)
	n(q, d, BAJ, 36 + g, 108)
	n(q, 0.1, BAT, BOMBO, 92)
	n(q, 0.1, BAT, CAJA, 78)
	n(q + (sig - q) / 2, 0.05, BAT, HH, 60)
q = E['teclas'][3] + 0.3
if q < E['c19'] - 0.2:  # ¡ta-chán!
	n(q - 0.12, 0.08, MET, 67, 88)
	golpe(q, [36, 43], [60, 64, 67, 72, 76], 112, 0.3, PLATO, 84)

# ======== 19 · ¡ay, Memo! ========
t, u = E['c19'], E['c20']
callar(t - 0.02, [MET, CLA, GLK, BAJ])
golpe(t + 0.02, [31], [55, 58, 61], 96, 0.1, None)
b = (u - t - 0.1) / 4
for i in range(3):
	d = b * 0.86 if i < 2 else b * 1.7
	desliza(t + 0.08 + i * b, d, TRO, 63 - i, 100 + 3 * i, 0.6 if i < 2 else 0, 0 if i < 2 else -3, 0.0 if i < 2 else 0.3, 0.0 if i < 2 else 0.4)
	n(t + 0.08 + i * b, d * 0.9, FAG, 51 - i, 88)
	n(t + 0.08 + i * b, 0.1, BAJ, 39 - i, 96)

# ======== 20 · eh… ¡SUSCRÍBANSE!… y se va la luz ========
t, m = E['c20'], E['cuelga']
callar(t - 0.02, [TRO, FAG])
for i, q in enumerate(E['ojos20']):
	n(q, 0.08, PIZ, (67, 64)[i % 2], 88)
	n(q, 0.05, BAT, (BLOQUE_A, BLOQUE_B)[i % 2], 66)
redoble(m - 0.24, m + 0.06, BAT, CAJA, 30, 84)
q = E['suscri']
golpe(q, [36, 48], [60, 64, 67, 72], 114, 0.18, PLATO, 88)
firma(E['pica'], 'inocente', 60, 0.1, 110, 0.4)
b = 0.2
i = 0
while q + 0.2 + i * b < E['oscuro'] - 0.06:
	w = q + 0.2 + i * b
	n(w, 0.1, BAJ, (43, 48)[i % 2], 98)
	juntas(w + b / 2, 0.06, PIZ, (64, 67, 72), 84)
	n(w + b / 2, 0.05, BAT, CAJA, 48)
	i += 1
q = E['oscuro']
callar(q - 0.01, [VIB, GLK, CLA, FAG, PIZ, BAJ, MET])
cambia(q - 0.01, VIO, CUADRADA)
desliza(q, max(0.16, E['vuelve'] - q - 0.02), VIO, 60, 80, 0, -12, 0.0)
desliza(q, max(0.16, E['vuelve'] - q - 0.02), BAJ, 43, 104, 0, -10, 0.0)

if __name__ == '__main__':
	tocar(SALE, FIN)
