"""Música original de «¿Fue Memo?», caso 2: La Mona Lisa.
Vals de acordeón para París, caja de música para el recuerdo, guitarra y castañuelas para Picasso, mandolina para Italia…
y la misma tonada de ella (ELLA) disfrazada en cada lugar. La firma de la serie («fue-Me-mo») sale en el título, en «inocente», en «culpable» y al final.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/casos/caso2/
"""
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
from orquesta import *  # noqa: E402,F403

SALE = os.path.abspath(os.path.join(AQUI, '../../../public/reel/casos/caso2'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, '../ver_eventos.mjs'), 'caso2'], capture_output=True, text=True, check=True).stdout)
PIES, FIN = E['pisadas'], E['fin']
FLAUTA, CHIFLIDO, TUBA, SORDINA, CLAVECIN, GUITARRA, ACERO, VIBRAFONO, MARIMBA, CAJITA = 73, 78, 58, 59, 6, 24, 25, 11, 12, 10
CASTANUELA = 85

# la tonada de ella, en grados: sube despacito, se queda viendo desde arriba y baja sonriendo
ELLA = [(0, 0, 0.9), (1, 4, 0.9), (2, 7, 0.9), (3, 11, 1.4), (4.5, 9, 0.4), (5, 7, 0.9), (6, 5, 0.9), (7, 2, 0.9), (8, 5, 0.9), (9, 4, 1.8)]
MENOR = {4: 3, 9: 8, 11: 10}


def ella(t0, b, ch, raiz, v, menor=False, hasta=None, notas=ELLA, corto=1.0):
	canta(t0, b, ch, [(q, MENOR.get(x, x) if menor else x, d * corto) for q, x, d in notas], v, raiz, hasta=hasta)


def vals(t0, b, compases, v=84, quien=PIZ):
	"""um-pa-pa: [(bajo, (acorde)), …]"""
	for i, (g, ac) in enumerate(compases):
		t = t0 + 3 * i * b
		n(t, b * 1.2, BAJ, g, v + 14)
		n(t, 0.06, BAT, BOMBO, v - 34)
		for k in (1, 2):
			juntas(t + k * b, 0.08, quien, ac, v - 6 * (k == 2))
			n(t + k * b, 0.05, BAT, HH, 34)


def trina(t, d, ch, nota, v, por_seg=15):
	"""mandolina: la misma nota, rapidito"""
	m = max(2, int(d * por_seg))
	for i in range(m):
		n(t + d * i / m, d / m * 0.9, ch, nota, v - (10 if i % 2 else 0) + 6 * i / m, 0.002)


def rasga(t, notas, v, d=0.3, ch=CLV, sube=False):
	"""rasgueado de guitarra"""
	for i, x in enumerate(reversed(notas) if sube else notas):
		n(t + 0.011 * i, d, ch, x, v - 2 * i)


# ======== 1 · el grito (0 – 1.65) ========
golpe(0, [38], [62, 65, 68, 71], 112, 0.2, PLATO, 88)
cambia(0, CUE, TREMOLO)
cc(0, CUE, 11, 118)
juntas(0.002, 0.9, CUE, [74, 77, 80, 83], 96)
rampa(0.3, 0.9, CUE, 118, 50)
escala(0.02, 0.3, PIZ, [50, 56, 59, 62, 65, 68, 71, 74, 77, 80, 83, 86], 92, 104, 0.06)
desliza(0.05, 0.56, CLA, 86, 84, 0, -12, 0.12)  # la boina sube… y baja
n(0.62, 0.1, PIZ, 62, 92)  # cae en su cabeza
n(0.55, 0.16, TIM, 38, 88)  # la paleta
n(0.55, 0.1, BAT, 43, 70)
for q, x in ((0.64, 88), (0.71, 85)):  # el pincel
	n(q, 0.08, VIB, x, 74)
	n(q, 0.05, BAT, BLOQUE_A, 60)
for q, x in ((0.0, 65), (0.13, 68), (0.26, 71)):  # ¡mírenlo!, vacío
	n(E['mona'] + 0.42 + q, 0.1, FAG, x - 12, 84)
callar(E['no'] - 0.06, [CUE, CLA, FAG])
golpe(E['no'] - 0.03, [32], [62, 65, 68, 74], 114, 0.24, PLATO, 90)
cc(E['no'] - 0.04, CUE, 11, 116)
juntas(E['no'] - 0.03, 0.58, CUE, [74, 77, 80, 83, 86], 96)
escala(E['no'] + 0.06, E['no'] + 0.46, CLV, [86, 83, 80, 77, 74, 71, 68, 65], 88, 66, 0.1)
desliza(E['no'] + 0.12, 0.42, TRO, 74, 92, 0, -9, 0.15)

# ======== 2 · el guardia dormido (1.65 – 3.11): arrullo de fagot ========
t = E['c2']
callar(t - 0.02, [CUE, CLV, TRO])
n(t + 0.1, 0.06, BAT, BLOQUE_A, 62)  # truena la burbuja de la nariz
n(t + 0.1, 0.08, PIZ, 86, 84)
b = (E['foto'] - 0.26 - t) / 5
vals(t + 0.06, b, [(41, (57, 60)), (36, (58, 64))], 74)
canta(t + 0.06, b, FAG, [(0, 53, 0.9), (1, 57, 0.45), (1.5, 55, 0.45), (2, 53, 0.9), (3, 52, 0.45), (3.5, 55, 0.45), (4, 58, 0.9)], 90)
canta(t + 0.06, b, CLA, [(0, 69, 1.8), (2, 67, 0.9), (3, 70, 1.8)], 64)
t = E['foto'] - 0.24  # ¡ting!, se le ocurre
juntas(t, 0.5, VIB, [77, 81, 84, 88], 86)
n(t, 0.2, BAT, TRIANG, 80)
escala(t + 0.05, E['foto'] + 0.02, ARP, [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89], 66, 92, 0.2)

# ======== 3 · la sesión de fotos (3.11 – 4.68): pasarela con swing ========
t = E['foto']
callar(t - 0.01, [FAG, CLA])
F = E['flashes']
b = (F[1] - F[0]) / 2  # negras de la pasarela
t0 = F[0] - 2 * b
for i, g in enumerate((41, 45, 48, 51, 50, 48, 46, 43)):
	q = t0 + i * b
	if t - 0.02 < q < E['c3'] - 0.05:
		n(q, b * 0.8, BAJ, g, 104)
		n(q, 0.1, BAT, RIDE, 56)
		n(q + 0.67 * b, 0.06, BAT, RIDE, 40)
		if i % 2:
			n(q, 0.05, BAT, PALMA, 74)  # chasquido
			n(q, 0.05, BAT, HHPIE, 56)
cambia(t, TRO, SORDINA)
canta(t0, b, TRO, [(0, 72, 0.5), (0.67, 75, 0.25), (1, 76, 0.4), (1.67, 77, 0.3)], 96)
canta(F[0], b, TRO, [(0.67, 77, 0.25), (1, 75, 0.4), (1.67, 72, 0.3)], 94)
canta(F[1], b, TRO, [(0.67, 74, 0.25), (1, 75, 0.3)], 94)
for q, g, ac in ((F[0], 41, (63, 69, 72, 77)), (F[1], 43, (65, 71, 74, 79)), (F[2], 41, (65, 69, 72, 74, 81))):  # ¡puf!, ¡puf!, ¡puf!
	golpe(q, [g], ac, 98, 0.09 if q != F[2] else 0.26, SPLASH, 78)
	escala(q + 0.02, q + 0.14, GLK, [ac[-1] + 12, ac[-1] + 15, ac[-1] + 19], 78, 66, 0.2)
juntas(F[2] + 0.02, 0.3, VIB, [77, 81, 84, 86], 80)

# ======== 4 · París, 1911 (4.68 – 6.77): vals de acordeón ========
t, q = E['c3'], E['aterriza']
callar(t - 0.02, [TRO, VIB])
escala(t + 0.02, q - 0.03, FLA, [93, 91, 89, 88, 86, 84, 81, 79, 76], 78, 88, 0.07)  # baja en su capa…
escala(t + 0.02, q - 0.03, ARP, [81, 79, 77, 76, 74, 72, 69, 67, 64], 74, 84, 0.12)
juntas(t + 0.03, 0.34, ACO, [57, 60, 64], 80)
b = (E['c3b'] - q) / 6
vals(q, b, [(45, (57, 60, 64)), (48, (60, 64, 67))], 88)
n(q, 0.2, TIM, 45, 92)  # …y toca el piso
ella(q, b, ACO, 69, 104, True)
for k in (1, 2, 4, 5):
	juntas(q + k * b, 0.12, ACO, [60, 64], 62)
juntas(E['ano'] + 0.02, 0.3, VIB, [81, 84, 88], 76)  # 1911
n(E['ano'] + 0.02, 0.1, BAT, TRIANG, 66)

# ======== 5 · pasó más de un día (6.77 – 10.18) ========
t = E['c3b']
callar(t - 0.02, [ACO])
for i, (q, x) in enumerate(zip(PIES['ladron'], (50, 53, 51, 54, 53, 56))):  # el de la bata, de puntitas
	n(q, 0.07, PIZ, x + 12, 88 + 2 * i)
	n(q, 0.08, FAG, x, 84)
	n(q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 40)
n(t + 0.02, 0.5, BAJ, 38, 96)
q = t + 0.1
i = 0
while q < E['despierta'] - 0.04:  # el reloj de la pared, cada vez con más prisa
	n(q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 46 + (8 if i % 2 == 0 else 0))
	q += 0.24 - 0.14 * min(1, max(0, (q - E['tardo']) / 0.8)) + 0.1 * max(0, (q - E['dia'] - 0.4) / 0.6)
	i += 1
for i, (q, x) in enumerate(zip(PIES['limpia'], (74, 78, 81, 78, 79, 83, 81, 78, 76, 74))):  # la que limpia va bailando
	n(q, 0.06, CLA, x, 80)
	n(q, 0.05, PIZ, x - 12, 76)
	if i % 2 == 0:
		n(q, 0.1, BAJ, (38, 45, 43, 45, 38)[i // 2], 92)
	n(q + 0.04, 0.05, BAT, MARACA, 52)
t0, t1 = E['mas'] + 0.06, E['despierta'] - 0.1  # se mete el sol, salen las estrellas y vuelve a salir el sol
m = (t0 + t1) / 2
cambia(t0 - 0.05, CUE, CUERDAS)
cc(t0, CUE, 11, 40)
juntas(t0, t1 - t0 + 0.1, CUE, [50, 57, 62, 66], 70)
rampa(t0, m, CUE, 40, 76)
escala(t0, m, ARP, [86, 85, 81, 78, 76, 74, 73, 69, 66, 64, 62], 76, 60, 0.3)
brilla(m - 0.34, m + 0.3, [86, 88, 93, 95, 98, 100], 66, 58, 0.06)
escala(m + 0.05, t1 + 0.04, ARP, [62, 64, 66, 69, 73, 74, 76, 78, 81, 85, 86], 60, 86, 0.3)
rampa(m, t1, CUE, 76, 100)
cambia(t, TRO, TUBA)
for q in (0.12, 0.6, 1.08, 1.56, 2.04):  # y el guardia: jrrr… jrrr…
	desliza(t + q, 0.2, TRO, 40, 58, 0, -2, 0.1, 0.6)
callar(E['despierta'] - 0.02, [CUE, ARP])
juntas(E['despierta'], 0.12, PIZ, [74, 78], 80)
cambia(E['despierta'] - 0.3, VIB, MARIMBA)
escala(PIES['corre'][0] - 0.12, PIES['corre'][-1], VIB, [86, 84, 81, 79, 78, 76, 74, 73, 71, 69], 84, 98, 0.06)  # viene corriendo el pintor
for q, x in ((0.05, 69), (0.17, 74)):  # ¿eh?
	n(E['cuenta'] + q, 0.12, CLA, x, 82)
q = E['robo'] - 0.05
cambia(E['cuenta'] + 0.2, CUE, TREMOLO)
cc(E['cuenta'] + 0.2, CUE, 11, 50)
juntas(E['cuenta'] + 0.22, q - E['cuenta'] - 0.26, CUE, [57, 60, 63], 80)
rampa(E['cuenta'] + 0.22, q - 0.04, CUE, 50, 112)
redoble(E['cuenta'] + 0.22, q - 0.02, BAT, CAJA, 26, 90, 20, 30)
callar(q - 0.02, [CUE])
golpe(q, [36], [60, 63, 66, 69], 112, 0.2, PLATO, 90)  # ¡un robo!
cambia(q - 0.05, VIB, VIBRAFONO)
i, u = 0, q + 0.04
while u < E['c4'] - 0.05:  # la campana de alarma
	n(u, 0.06, GLK, (99, 96)[i % 2], 84)
	n(u, 0.06, VIB, (87, 84)[i % 2], 72)
	u += 0.058
	i += 1
desliza(q + 0.06, 0.4, CLA, 72, 88, 0, 12, 0.0)  # vuela la gorra

# ======== 6 · ¿y por qué me ven a mí? (10.18 – 11.6): su tonada, mal tocada ========
t = E['c4']
callar(t - 0.02, [GLK, VIB, CLA, CUE])
cambia(t, TRO, SORDINA)
b = (E['ven'] - 0.05 - t) / 3.2
canta(t + 0.05, b, CLA, [(0, 69, 0.8), (1, 73, 0.8), (2, 76, 0.7), (2.7, 79, 0.5)], 88)  # la última se le va
for i, (g, ac) in enumerate(((45, (61, 64)), (52, (61, 64)), (45, (61, 64)))):
	n(t + 0.05 + i * b, 0.1, BAJ, g, 88)
	juntas(t + 0.05 + (i + 0.5) * b, 0.06, PIZ, ac, 72)
for q in (0.18, 0.42):  # mueve los ojos: tic, tic
	n(t + q, 0.05, BAT, BLOQUE_A, 60)
q = E['ven'] - 0.03
callar(q - 0.02, [CLA])
golpe(q, [37], [61, 64, 67, 70], 98, 0.1, SPLASH, 76)
for i, k in enumerate((0.12, 0.25, 0.37)):  # se mece el marco
	n(q + k, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 58 - 6 * i)
	n(q + k, 0.05, PIZ, (70, 67)[i % 2], 74 - 6 * i)
desliza(E['ami'] - 0.02, 0.24, CLA, 79, 96, 0, 7)
n(E['ami'] - 0.02, 0.1, BAT, BLOQUE_A, 60)
cambia(E['ami'] - 0.04, CUE, TREMOLO)
cc(E['ami'], CUE, 11, 54)
juntas(E['ami'] + 0.02, E['c5'] - E['ami'] - 0.05, CUE, [61, 67], 80)

# ======== 7 · ¿Fue Memo? (11.6 – 12.9) ========
titulo(E['c5'], E['memo'], E['c6'])

# ======== 8 · pista uno (12.9 – 16.33): la pesquisa, con acordeón de callejón ========
t = E['c6']
callar(t - 0.01, [CUE, VIB, MET])
b = (E['conUna'] - 0.06 - t) / 6
pesquisa(t, b, 6, -3, 92, hasta=E['conUna'] - 0.06)
reloj(t, E['conUna'] - 0.08, b / 2, 44)
for i, ac in enumerate(((52, 55, 59), (52, 55, 59), (52, 55, 59), (52, 55, 60), (51, 54, 57), (51, 54, 59))):
	juntas(t + (i + 0.5) * b, 0.08, ACO, ac, 70)
for i, q in enumerate(E['saltos']):  # clac… clac… clac… el vidrio baja las gradas
	a, c = ((100, 95), (95, 91), (91, 88), (88, 83))[i]
	n(q, 0.12, GLK, a, 88)
	n(q + 0.05, 0.12, GLK, c, 70)
	n(q, 0.06, PIZ, a - 24, 84)
q = E['conUna'] - 0.08  # se agacha con la lupa
escala(q, E['huella'] - 0.05, CLA, [59, 61, 62, 64, 66, 67, 70], 76, 94, 0.05)
escala(q, E['huella'] - 0.05, PIZ, [47, 49, 50, 52, 54, 55, 58], 78, 92, 0.05)
aja(E['huella'], 52, 100)
n(E['huella'], 0.4, BAJ, 40, 96)
brilla(E['huella'] + 0.05, E['c7'] - 0.05, [88, 91, 95, 98, 103], 64, 44, 0.07)

# ======== 9 · pista dos (16.33 – 19.63) ========
t = E['c7']
callar(t - 0.01, [VIB, GLK])
n(t + 0.02, 0.2, BAJ, 42, 96)
canta(t + 0.02, 0.2, FAG, [(0, 54, 0.6)], 88)
reloj(t, E['truena'] - 0.08, 0.16, 44)
for i, q in enumerate(E['jala']):  # jala… jala… ¡jala!
	q -= 0.03
	g = 42 + i
	desliza(q, 0.17, FAG, g + 12, 100, 0, 3, 0.1)
	golpe(q, [g - 12 if g > 42 else g], [g + 18, g + 24, g + 27], 90 + 5 * i, 0.08, None, quien=(PIZ,))
	n(q, 0.08, BAT, 41, 72 + 6 * i)
redoble(E['jala'][2] + 0.12, E['truena'] - 0.02, TIM, 42, 40, 92, 18, 28)
q = E['truena']  # ¡crac!
golpe(q, [30], [54, 60, 61, 66], 104, 0.08, SPLASH, 82)
desliza(q + 0.06, 0.42, TRO, 73, 94, 0, -7, 0.12, 0.3)  # cua… se quedó con la perilla
desliza(q + 0.06, 0.42, FAG, 49, 78, 0, -5, 0.12)
t = E['yUn']  # ¡y un plomero!: marcha chiflada con tuba
callar(t - 0.02, [FAG, TIM])
cambia(t - 0.05, TRO, TUBA)
cambia(t - 0.05, FLA, CHIFLIDO)
b = (E['abrio'] - 0.02 - t) / 4
canta(t, b, FLA, [(0, 79, 0.4), (0.5, 76, 0.3), (0.75, 77, 0.2), (1, 79, 0.45), (1.5, 84, 0.45), (2, 81, 0.4), (2.5, 77, 0.35), (3, 79, 0.3)], 86)
for i, (g, ac) in enumerate(((36, (60, 64, 67)), (43, (60, 64, 67)), (41, (60, 65, 69)), (43, (59, 65, 67)))):
	n(t + i * b, 0.14, TRO, g, 100)
	n(t + i * b, 0.14, BAJ, g, 88)
	n(t + i * b, 0.06, BAT, BOMBO, 62)
	juntas(t + (i + 0.5) * b, 0.07, PIZ, ac, 80)
	n(t + (i + 0.5) * b, 0.05, BAT, CAJA, 42)
for i in range(8):  # le da vuelta a las pinzas
	n(E['plomero'] + 0.42 + 0.042 * i, 0.04, BAT, GUIRO if i % 2 else CLAVES, 50 + 3 * i)
	n(E['plomero'] + 0.42 + 0.042 * i, 0.04, PIZ, 72 + i, 66 + 3 * i)
q = E['abrio'] - 0.01  # ¡ábrete!
callar(q - 0.02, [FLA])
cambia(q - 0.02, CUE, CORO)
cc(q, CUE, 11, 106)
juntas(q, 0.4, CUE, [60, 64, 67, 72, 76], 86)
escala(q - 0.02, q + 0.2, ARP, [48, 55, 60, 64, 67, 72, 76, 79, 84, 88, 91], 80, 104, 0.4)
golpe(q, [36], [64, 67, 72, 76], 96, 0.2, SPLASH, 76)

# ======== 10 · ¡pensé que trabajaba aquí! (19.63 – 21.48): ragtime de overol ========
t = E['c8']
callar(t - 0.02, [CUE])
b = (E['aqui'] - 0.02 - t) / 5
RAG = [(0, 72, 0.3), (0.5, 76, 0.2), (0.75, 79, 0.45), (1.25, 76, 0.2), (1.5, 79, 0.4), (2, 81, 0.3), (2.5, 77, 0.2), (2.75, 74, 0.45), (3.25, 77, 0.2), (3.5, 76, 0.4), (4, 74, 0.3), (4.5, 71, 0.3)]
canta(t, b, CLA, RAG, 86)
canta(t, b, PIZ, RAG, 74)
for i, (g, ac) in enumerate(((36, (64, 67)), (43, (64, 67)), (41, (65, 69)), (38, (65, 69)), (43, (62, 65)))):
	n(t + i * b, 0.14, TRO, g, 98)
	n(t + i * b, 0.12, BAJ, g, 84)
	juntas(t + (i + 0.5) * b, 0.06, PIZ, ac, 78)
	n(t + i * b, 0.05, BAT, BOMBO, 54)
	n(t + (i + 0.5) * b, 0.05, BAT, CAJA, 38)
golpe(E['aqui'] - 0.02, [36], [64, 67, 72, 76], 98, 0.14, SPLASH, 74)
for i, (q, x) in enumerate(zip(PIES['escapa'], (64, 63, 62, 61))):  # y atrás… se van de puntitas
	n(q, 0.06, PIZ, x, 86 - 4 * i)
	n(q, 0.07, FAG, x - 12, 80 - 4 * i)
	n(q, 0.05, BAT, BLOQUE_A, 50 - 4 * i)
canta(E['aqui'] + 0.3, 0.13, CLA, [(0, 67, 0.6), (1, 64, 0.6), (2, 60, 1)], 74)

# ======== 11 · un sospechoso famoso (21.48 – 23.7): guitarra y castañuelas ========
t = E['c9']
callar(t - 0.02, [CLA, TRO])
cambia(t - 0.02, CLV, GUITARRA)
n(t + 0.02, 0.5, BAJ, 40, 98)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 46)
juntas(t + 0.02, E['telon'] - t - 0.06, CUE, [52, 59], 80)
rampa(t + 0.1, E['telon'] - 0.05, CUE, 46, 112)
b = (E['famoso'] - t) / 3
canta(t + 0.04, b, CLV, [(0, 64, 0.3), (0.33, 65, 0.3), (0.67, 64, 0.3), (1, 68, 0.6), (1.67, 65, 0.3), (2, 64, 0.6), (2.67, 62, 0.3)], 100)
canta(t + 0.04, b, FAG, [(0, 40, 0.8), (1, 41, 0.8), (2, 40, 0.8)], 84)
golpe(E['famoso'] - 0.03, [40], [59, 64, 68], 92, 0.1, None)
redoble(E['famoso'] + 0.06, E['telon'] - 0.01, BAT, CAJA, 30, 100, 20, 32)
redoble(E['famoso'] + 0.06, E['telon'] - 0.01, TIM, 40, 34, 90, 18, 28)
q = E['telon']  # ¡se abre el telón!
callar(q - 0.02, [CUE])
b = (E['picasso'] - 0.02 - q) / 3
for i, (g, ac) in enumerate(((45, (57, 60, 64, 69, 72)), (43, (55, 59, 62, 67, 71)), (41, (53, 57, 60, 65, 69)))):
	u = q + i * b
	if i:
		callar(u - 0.01, [CLV])  # la guitarra se tapa antes de cada acorde
	rasga(u, ac, 108)
	rasga(u + 0.5 * b, ac, 92, 0.12, sube=True)
	n(u, 0.16, BAJ, g, 104)
	juntas(u, 0.1, MET, [ac[-1], ac[-1] + (3 if i else 4)], 88)
	n(u, 0.1, BAT, BOMBO, 80)
	n(u + 0.25 * b, 0.04, BAT, CASTANUELA, 84)
	n(u + 0.5 * b, 0.04, BAT, CASTANUELA, 92)
	n(u + 0.75 * b, 0.04, BAT, PALMA, 80)
n(q, 0.2, BAT, PLATO, 84)
canta(q, b, MET, [(0, 76, 0.4), (0.5, 77, 0.2), (0.75, 76, 0.2), (1, 74, 0.6), (2, 72, 0.4), (2.5, 74, 0.2), (2.75, 72, 0.2)], 92)
q = E['picasso'] - 0.02  # ¡olé!
callar(q - 0.01, [CLV])
golpe(q, [40, 52], [64, 68, 71, 76], 108, 0.34, PLATO, 84)
rasga(q, (52, 59, 64, 68, 71, 76), 112, 0.6)
redoble(q + 0.1, q + 0.4, BAT, CASTANUELA, 74, 40, 26, 22)
n(E['picasso'] + 0.44, 0.1, BAT, TRIANG, 60)
juntas(E['picasso'] + 0.44, 0.2, PIZ, [76, 80], 74)

# ======== 12 · ¡si yo solo pinto! (23.7 – 25.54) ========
t = E['c10']
callar(t - 0.02, [CLV, MET])
golpe(t + 0.04, [41], [61, 65, 68, 71], 104, 0.12, SPLASH, 80)
desliza(t + 0.05, 0.3, CLA, 73, 92, 0, 10)
cc(t, CUE, 11, 60)
juntas(t + 0.18, E['si'] - t - 0.26, CUE, [65, 68, 71], 76)
rampa(t + 0.2, E['si'] - 0.08, CUE, 60, 30)
t = E['si']
callar(t - 0.05, [CUE])
b = (E['voltea'] - t) / 2
for i, ac in enumerate(((52, 59, 64, 67), (53, 57, 60, 65))):
	callar(t + i * b - 0.01, [CLV])
	rasga(t + i * b, ac, 88, 0.2)
	n(t + i * b, 0.12, BAJ, (40, 41)[i], 88)
escala(t + 0.1, E['voltea'] - 0.01, PIZ, [64, 65, 67, 69, 71, 72, 74, 76], 74, 98, 0.05)
q = E['voltea'] + 0.06  # ¡tarán!: arte moderno
for i, x in enumerate((48, 54, 58, 64, 69, 74, 80, 85)):  # cada nota por su lado, como la pintura
	n(q + 0.012 * i, 0.5, (VIB, CLV, ARP, GLK)[i % 4], x + (12 if i % 4 == 3 else 0), 96)
golpe(q, [36], [54, 58, 64, 69], 98, 0.12, SPLASH, 80)
for k, x, ch in ((0.2, 78, FLA), (0.27, 65, CLA), (0.36, 83, GLK), (0.42, 58, PIZ), (0.5, 73, VIB)):
	n(q + k, 0.08, ch, x, 80)
cambia(q + 0.1, TRO, SORDINA)
desliza(q + 0.36, 0.24, TRO, 61, 92, 0, 3)  # el Inspector: ¿¡ese soy yo!?

# ======== 13 · lo interrogaron… (25.54 – 27.92) ========
t = E['c11']
callar(t - 0.02, [VIB, CLV, ARP, GLK, TRO])
escala(t - 0.02, t + 0.2, FAG, [58, 54, 50, 46, 42], 92, 98, 0.06)  # baja la lámpara
n(t + 0.2, 0.7, BAJ, 28, 108)
n(t + 0.2, 0.5, TIM, 40, 90)
cc(t, CUE, 11, 60)
juntas(t + 0.1, E['yEra'] - t, CUE, [52, 58], 84)
reloj(t + 0.24, E['yEra'] + 0.3, 0.18, 62)
for i, k in enumerate((0.0, 0.36, 0.58)):  # ¿dónde estaba?, ¿con quién?, ¿a qué hora?
	u = E['interrogaron'] + k
	juntas(u, 0.08, PIZ, [58 + i, 64 + i, 70 + i], 92)
	n(u, 0.1, FAG, 46 + i, 96)
	n(u, 0.1, BAJ, 34 + i, 92)
for k, x in ((0.4, 82), (0.62, 80), (0.8, 79)):  # snif
	desliza(E['interrogaron'] + k, 0.17, VIO, x, 88, 0, -1.4, 0.1, 0.3)
t = E['yEra']
callar(t - 0.02, [CUE])
cc(t, CUE, 11, 50)
juntas(t, E['inocente'] - t - 0.1, CUE, [55, 62, 66], 82)
rampa(t, E['inocente'] - 0.08, CUE, 50, 116)
redoble(t, E['inocente'] - 0.06, BAT, CAJA, 26, 92, 18, 30)
redoble(t, E['inocente'] - 0.06, TIM, 38, 30, 84, 16, 26)
q = E['inocente'] - 0.04
callar(q - 0.02, [CUE])
u = firma(q, 'inocente', 55, 0.09, 108, 0.4)
for i, x in enumerate((55, 59, 62)):
	juntas(q + 0.09 * i, 0.08 if i < 2 else 0.3, MET, [x + 12, x + (16, 15, 17)[i]], 94)
golpe(u, [31, 43], [67, 71, 74, 79], 102, 0.2, PLATO, 82)
golpe(q + 0.46, [31, 43], [67, 71, 74, 79], 96, 0.14, SPLASH, 74)
rasga(q + 0.46, (55, 59, 62, 67, 71, 74), 96, 0.3)
brilla(u, E['c12'] - 0.05, [86, 91, 95, 98, 103], 66, 50, 0.06)

# ======== 14 · ¿y tú, de quién sospechas? (27.92 – 29.78) ========
callar(E['c12'] - 0.01, [CLV, VIB, GLK])
pregunta(E['c12'], E['tu'], E['lamparas'], E['c13'])

# ======== 15 · dos años después (29.78 – 31.81): tren y mandolina ========
t = E['c13']
callar(t - 0.02, [CUE, VIB, MET])
cambia(t - 0.02, CLV, ACERO)
juntas(t + 0.02, 0.13, ACO, [69, 73, 76, 81], 96)  # ¡pu-puu!
juntas(t + 0.18, 0.26, ACO, [69, 73, 76, 81], 100)
juntas(t + 0.02, 0.13, FLA, [88], 80)
juntas(t + 0.18, 0.26, FLA, [88], 84)
b = (E['italia'] - 0.04 - t) / 5
for i in range(5):  # chucu-chucu
	for k, v in ((0, 74), (0.25, 40), (0.5, 60), (0.75, 40)):
		n(t + (i + k) * b, 0.05, BAT, CAJA, v - 16)
		n(t + (i + k) * b, 0.05, BAT, MARACA, v - 6)
	n(t + i * b, 0.05, BAT, BOMBO, 64)
	n(t + i * b, 0.12, BAJ, (45, 40, 45, 40, 47)[i], 100)
	n(t + (i + 0.5) * b, 0.1, BAJ, (52, 52, 52, 52, 52)[i], 84)
for q, d, x in ((1, 0.5, 69), (1.5, 0.5, 73), (2, 0.5, 76), (2.5, 0.5, 81), (3, 0.9, 78), (4, 0.5, 76), (4.5, 0.45, 80)):
	trina(t + q * b, d * b, CLV, x, 96)
for q in (E['anos2'] + 0.1, E['despues'] + 0.16):  # cambia el año
	escala(q - 0.02, q + 0.1, ARP, [73, 76, 81, 85, 88], 76, 92, 0.2)
	n(q + 0.06, 0.1, BAT, TRIANG, 66)
q = E['italia'] - 0.03  # ¡en Italia!: tarantela
golpe(q, [45], [69, 73, 76, 81], 98, 0.12, SPLASH, 76)
b = (E['c13b'] - q) / 6
TARANTELA = [(0, 81, 0.9), (1, 80, 0.4), (1.5, 81, 0.4), (2, 83, 0.9), (3, 85, 0.9), (4, 83, 0.4), (4.5, 81, 0.4), (5, 80, 0.8)]
canta(q, b, ACO, TARANTELA, 92)
for k, x, d in TARANTELA:
	trina(q + k * b, d * b, CLV, x, 92, 18)
for i in range(6):
	n(q + i * b, 0.06, BAT, PANDERO, 70 if i % 3 == 0 else 48)
	if i % 3 == 0:
		n(q + i * b, 0.14, BAJ, (45, 40)[i // 3], 100)
	else:
		juntas(q + i * b, 0.06, PIZ, (61, 64) if i < 3 else (62, 68), 76)

# ======== 16 · un hombre quiso vender el cuadro (31.81 – 33.62) ========
t = E['c13b']
callar(t - 0.02, [ACO, FLA])
b = (E['bata'] - 0.04 - t) / 6
for i, x in enumerate((57, 60, 59, 63, 62, 65)):  # en secreto…
	n(t + 0.02 + i * b, b * 0.5, FAG, x, 84 + 2 * i)
	n(t + 0.02 + i * b, 0.05, CLV, x + 12, 82 + 2 * i)
	n(t + 0.02 + i * b, 0.05, BAT, PANDERO, 40)
	if i % 3 == 0:
		n(t + 0.02 + i * b, 0.14, BAJ, (45, 40)[i // 3], 94)
q = E['bata']  # ¡tarán!
callar(q - 0.03, [FAG])
cambia(q - 0.02, CUE, CORO)
cc(q, CUE, 11, 108)
escala(q - 0.02, q + 0.22, ARP, [45, 52, 57, 61, 64, 69, 73, 76, 81, 85, 88], 82, 104, 0.4)
juntas(q + 0.02, 0.5, CUE, [57, 61, 64, 69, 73], 86)
n(q + 0.02, 0.5, BAJ, 45, 96)
ella(q + 0.06, 0.16, VIB, 69, 84, notas=ELLA[:4])
brilla(q + 0.1, E['cuadro'] - 0.1, [85, 88, 93, 97, 100], 70, 50)
q = E['cuadro'] - 0.05  # ¡es el de verdad!
callar(q - 0.02, [CUE, VIB])
golpe(q, [41], [65, 69, 71, 75], 106, 0.14, SPLASH, 86)
cambia(q, CUE, TREMOLO)
cc(q, CUE, 11, 100)
juntas(q + 0.02, 0.42, CUE, [77, 81, 83, 87], 84)
rampa(q + 0.1, q + 0.44, CUE, 100, 40)
desliza(q + 0.02, 0.22, FLA, 81, 90, 0, 9)  # brincan los lentes…
desliza(q + 0.25, 0.22, FLA, 90, 84, 0, -10)
n(q + 0.48, 0.06, PIZ, 69, 84)  # …y caen en su nariz

# ======== 17 · Vincenzo Peruggia (33.62 – 34.99) ========
t = E['c14']
callar(t - 0.02, [CUE, FLA])
cc(t, CUE, 11, 46)
juntas(t, E['mascara'] - t + 0.12, CUE, [48, 54, 60], 86)
rampa(t + 0.05, E['mascara'] + 0.08, CUE, 46, 114)
redoble(t + 0.06, E['peruggia'] - 0.06, TIM, 36, 40, 98, 20, 30)
redoble(t + 0.2, E['peruggia'] - 0.06, BAT, CAJA, 18, 72, 20, 30)
n(t + 0.02, 0.5, BAJ, 36, 98)
callar(E['mascara'] + 0.1, [CUE])
desliza(E['mascara'], 0.3, FLA, 88, 86, 0, -12, 0.15)  # se le cae la máscara
q = E['peruggia'] - 0.02
u = firma(q, 'culpable', 48, 0.1, 108, 0.24)
golpe(q, [36], [60, 63, 67, 72], 108, 0.1, PLATO, 78)
callar(u - 0.008, [VIB])
golpe(u, [37], [61, 65, 68, 73], 106, 0.22, None)

# ======== 18 · el recuerdo del vidrio (34.99 – 37.54): caja de música ========
t = E['c14b']
callar(t - 0.02, [VIB, MET, CLA, FAG, GLK])
escala(t - 0.06, t + 0.16, ARP, [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88], 62, 90, 0.4)
cambia(t - 0.02, VIB, CAJITA)
b = (E['c15'] - t - 0.12) / 10
ella(t + 0.1, b, VIB, 72, 104)
ella(t + 0.1, b, VIB, 84, 70, corto=0.6)
for i, (g, ac) in enumerate(((48, (64, 67)), (45, (60, 69)), (50, (65, 69)))):
	n(t + 0.1 + 3 * i * b, b * 2, ARP, g + 12, 74)
	for k in (1, 2):
		juntas(t + 0.1 + (3 * i + k) * b, 0.2, ARP, ac, 58)
cambia(t, CUE, CUERDAS)
cc(t, CUE, 11, 44)
juntas(t + 0.1, 2.2, CUE, [55, 60], 62)
n(E['pone'], 0.3, GLK, 96, 74)  # queda en su lugar
n(E['pone'], 0.06, PIZ, 60, 84)
callar(E['c15'] - 0.04, [CUE, VIB, ARP])

# ======== 19 · ¡yo solo la llevé a su casa! (37.54 – 39.23): violín llorón de Italia ========
t = E['c15']
cambia(t - 0.02, VIB, VIBRAFONO)
cambia(t - 0.02, CLV, ACERO)
cc(t, CUE, 11, 70)
b = (E['casa'] - t) / 4
for i, (g, ac) in enumerate(((45, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64)))):
	n(t + 0.02 + i * b, b * 0.9, BAJ, g, 88)
	juntas(t + 0.02 + i * b, b * 0.9, CUE, ac, 66)
for k, d, x, de in ((0, 0.9, 76, -2), (1, 0.45, 81, 0), (1.5, 0.45, 79, 0), (2, 0.9, 77, 0), (3, 0.45, 76, 0), (3.5, 0.45, 80, -1)):
	desliza(t + 0.02 + k * b, d * b, VIO, x, 100, de, 0, 0.0, 0.25)
q = E['casa'] - 0.02
callar(q - 0.02, [CUE, VIO])
juntas(q, 0.42, ACO, [57, 61, 64, 69], 92)
for x in (69, 73, 76):
	trina(q, 0.42, CLV, x + 12, 82, 16)
n(q, 0.4, BAJ, 45, 98)
juntas(q + 0.02, 0.4, VIB, [81, 85, 88], 72)
for k, x in ((0.46, 64), (0.53, 69)):
	n(q + k, 0.07, PIZ, x, 84)
	n(q + k, 0.05, BAT, PANDERO, 50)

# ======== 20 · ¡en un baúl! (39.23 – 42.8) ========
t = E['c16']
callar(t - 0.02, [ACO, CLV, VIB])
b = (E['huye'] - t) / 8
SENTADO = [(0, 57, 0.35), (0.5, 60, 0.3), (1, 59, 0.35), (1.5, 56, 0.35), (2.5, 57, 0.3), (3, 60, 0.35), (3.5, 63, 0.35), (4, 62, 0.35), (4.5, 60, 0.3), (5, 59, 0.3), (6, 60, 0.35), (6.5, 63, 0.3), (7, 62, 0.35), (7.5, 65, 0.3)]
canta(t + 0.02, b, FAG, SENTADO, 92)
canta(t + 0.02, b, PIZ, SENTADO, 80, 12)
for i, g in enumerate((45, 40, 45, 45, 38, 38, 40, 40)):
	n(t + 0.02 + i * b, 0.14, BAJ, g, 96)
	n(t + 0.02 + (i + 0.5) * b, 0.05, BAT, HH, 42)
	if i % 2:
		n(t + 0.02 + i * b, 0.05, BAT, ARO, 50)
cambia(t, TRO, SORDINA)
for i, q in enumerate(E['asoma']):  # se levanta la tapa: ¡ay!
	golpe(q, [41 + i], [65 + i, 68 + i, 71 + i], 92 + 6 * i, 0.08, SPLASH, 72)
	desliza(q + 0.02, 0.2, VIB, 77 + i, 84, 0, 7)
	desliza(q + 0.26, 0.14, TRO, 72 + i, 88, 0, -4)
for i, q in enumerate((E['dos'], E['veces'] - 0.03)):  # una… y dos
	juntas(q, 0.3, GLK, [88 + 3 * i, 93 + 3 * i], 84)
	n(q, 0.1, BAT, TRIANG, 66)
q = E['huye']
callar(q - 0.02, [FAG])
escala(q, q + 0.2, CLA, [84, 81, 77, 74, 71, 68, 65, 62], 84, 96, 0.05)  # sale corriendo
escala(q, q + 0.2, PIZ, [72, 69, 65, 62, 59, 56, 53, 50], 80, 92, 0.05)
cambia(q + 0.1, CUE, TREMOLO)
cc(q + 0.1, CUE, 11, 46)
juntas(q + 0.12, E['abre'] - q - 0.14, CUE, [52, 56, 59, 62], 84)
rampa(q + 0.12, E['abre'] - 0.03, CUE, 46, 116)
redoble(q + 0.14, E['abre'] - 0.02, TIM, 40, 36, 96, 18, 30)
redoble(q + 0.14, E['abre'] - 0.02, BAT, CAJA, 20, 84, 18, 30)
q = E['abre'] + 0.02  # ¡ahí estaba!
callar(q - 0.02, [CUE])
cambia(q - 0.01, CUE, CORO)
cc(q, CUE, 11, 112)
escala(q - 0.04, q + 0.2, ARP, [45, 52, 57, 61, 64, 69, 73, 76, 81, 85, 88, 93], 84, 110, 0.4)
juntas(q, 0.62, CUE, [57, 61, 64, 69, 73, 76], 90)
golpe(q, [33, 45], [69, 73, 76, 81], 104, 0.16, PLATO, 86)
ella(q + 0.02, 0.135, MET, 69, 92, notas=ELLA[:3])
callar(E['baul'] - 0.01, [VIB, MET])
golpe(E['baul'], [33, 45], [69, 73, 76, 81], 104, 0.26, SPLASH, 78)
juntas(E['baul'], 0.4, VIB, [81, 85, 88, 93], 84)
brilla(q + 0.1, E['c17'] - 0.1, [85, 88, 93, 97, 100], 78, 50, 0.055)

# ======== 21 · ¡caso cerrado! (42.8 – 43.95) ========
t = E['c17']
callar(t - 0.02, [CUE, VIB, GLK, MET])
cambia(t, CLV, CLAVECIN)
n(t + 0.1, 0.1, PIZ, 50, 92)  # queda colgada: toc
n(t + 0.1, 0.05, BAT, BLOQUE_B, 60)
redoble(t + 0.04, E['cerrado'] - 0.04, BAT, CAJA, 40, 100, 22, 32)
redoble(t + 0.04, E['cerrado'] - 0.04, TIM, 38, 40, 92, 20, 28)
escala(t + 0.12, E['cerrado'] - 0.03, PIZ, [50, 54, 57, 62, 66, 69, 72], 80, 102, 0.05)
q = E['cerrado'] - 0.02
golpe(q, [31, 43], [59, 62, 67, 71, 74], 108, 0.28, PLATO, 84)
juntas(q, 0.5, CLV, [67, 71, 74, 79], 86)
juntas(q, 0.4, ACO, [67, 71, 74], 80)
firma(q + 0.3, 'inocente', 67, 0.1, 84, 0.22)
juntas(q + 0.64, 0.08, PIZ, [43, 55, 67], 92)

# ======== 22 · ¿ven? ¡yo no fui! (43.95 – 45.64) ========
callar(E['c18'] - 0.02, [CLV, ACO])
chifla(E['c18'], 0.27, E['c19'])
n(E['yoNo'], 0.1, BAT, SPLASH, 52)

# ======== 23 · ¿qué llevas bajo la camisa? (45.64 – 47.72) ========
t = E['c19']
callar(t - 0.03, [FLA, PIZ])
golpe(t + 0.02, [34], [58, 61, 64], 92, 0.12, None)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t + 0.04, E['toc'][0] - t - 0.1, CUE, [46, 52, 58], 82)
rampa(t + 0.1, E['toc'][0] - 0.08, CUE, 44, 108)
for i, x in enumerate((67, 70, 64)):  # Memo se hace el que no oye
	n(t + 0.42 + 0.13 * i, 0.1, FLA, x + 12, 66)
b = (E['toc'][0] - E['llevas']) / 3
canta(E['llevas'], b, FAG, [(0, 46, 0.6), (1, 47, 0.6), (2, 49, 0.7)], 96)
canta(E['llevas'], b, PIZ, [(0, 58, 0.5), (1, 59, 0.5), (2, 61, 0.5)], 86)
reloj(E['llevas'], E['toc'][0] - 0.08, b / 2, 56)
callar(E['toc'][0] - 0.04, [CUE, FAG])
# toc, toc… silencio …

# ======== 24 · ¡eeeh… suscríbanse! (47.72 – 50.4) ========
q = E['enrolla']  # la camisa sube como persiana
desliza(q - 0.02, 0.2, FLA, 72, 92, 0, 12)
q += 0.1
cambia(q - 0.06, CUE, CORO)
cc(q, CUE, 11, 104)
juntas(q, 0.42, CUE, [58, 62, 65, 70, 74], 86)
escala(q - 0.02, q + 0.18, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89], 80, 102, 0.4)
brilla(q + 0.06, q + 0.4, [86, 89, 94, 98, 101], 72, 50, 0.055)
callar(q + 0.44, [CUE, ARP])
escala(E['sus1'] - 0.17, E['sus1'] - 0.03, PIZ, [57, 60, 65, 69, 72, 77], 84, 104, 0.05)
t = E['sus1'] - 0.02  # ¡fiesta!: su tonada, a galope
cambia(t - 0.02, CUE, CUERDAS)
cambia(t - 0.05, FLA, FLAUTA)
b = (E['sus2'] - E['sus1']) / 8
GALOPE = [(0, 0, 0.8), (1, 4, 0.8), (2, 7, 0.8), (3, 11, 0.8), (4, 9, 0.4), (4.5, 11, 0.4), (5, 9, 0.4), (5.5, 7, 0.4), (6, 5, 0.8), (7, 2, 0.8), (8, 4, 0.8), (9, 7, 0.8), (10, 5, 0.4), (10.5, 4, 0.4), (11, 2, 0.8), (12, 0, 0.8), (13, 7, 0.4), (13.5, 7, 0.4), (14, 0, 1.6)]
hasta = E['c21'] - 0.06
for ch, r, v in ((MET, 65, 92), (ACO, 77, 90), (FLA, 89, 80), (GLK, 89, 62)):
	ella(t, b, ch, r, v, notas=GALOPE, hasta=hasta, corto=0.8)
for i, (g, ac) in enumerate(((41, (65, 69, 72)), (36, (65, 69, 72)), (46, (65, 70, 74)), (43, (65, 70, 74)), (41, (65, 69, 72)), (36, (64, 67, 70)), (41, (65, 69, 72)), (41, (65, 69, 72)))):
	u = t + 2 * i * b
	if u > hasta - 0.05:
		break
	n(u, 0.1, BAJ, g, 104)
	n(u, 0.08, BAT, BOMBO, 86)
	juntas(u + b, 0.06, PIZ, ac, 88)
	n(u + b, 0.06, BAT, CAJA, 72)
	n(u + b, 0.05, BAT, PANDERO, 56)
	n(u, 0.05, BAT, PANDERO, 40)
n(t, 0.2, BAT, PLATO, 86)
n(E['sus2'] - 0.02, 0.2, BAT, PLATO, 80)
for q in (0, 0.09):  # suena la campanita del botón
	n(E['aprieta'] + 0.02 + q, 0.4, GLK, 101, 100)
	n(E['aprieta'] + 0.02 + q, 0.3, VIB, 89, 92)
golpe(t + 14 * b, [29, 41], [65, 69, 72, 77], 104, 0.12, SPLASH, 84)

# ======== 25 · …o quedas como sospechoso (50.4 – 53.13) ========
callar(E['c21'] - 0.02, [ACO, GLK, PIZ])
amenaza(E['c21'], E['oQuedas'], E['sospechoso'])
u = E['sospechoso'] + 0.62  # Memo se ríe bajito
for i, x in enumerate((70, 67, 70, 66)):
	n(u + 0.09 * i, 0.06, PIZ, x, 78 - 4 * i)
	n(u + 0.09 * i, 0.06, FAG, x - 12, 74 - 4 * i)

# ======== 26 · ¡la Mona Lisa…! y vuelve a empezar (53.13 – 53.43) ========
t = E['vuelve']
callar(t - 0.02, [VIB, MET, CLA, FAG, CUE])
cc(t, CUE, 11, 76)
juntas(t + 0.005, FIN - t - 0.04, CUE, [62, 65, 68, 71, 74], 88)
rampa(t + 0.01, FIN - 0.04, CUE, 76, 124)
redoble(t, FIN - 0.02, TIM, 38, 60, 108, 24, 34)
redoble(t, FIN - 0.02, BAT, CAJA, 40, 96, 24, 34)
escala(t, FIN - 0.02, PIZ, [50, 53, 56, 59, 62, 65, 68, 71, 74, 77, 80], 78, 108, 0.05, 0.9)
desliza(t + 0.02, FIN - t - 0.04, FLA, 77, 90, 0, 9)
callar(FIN - 0.02, [CUE, FLA])

tocar(SALE, FIN)
