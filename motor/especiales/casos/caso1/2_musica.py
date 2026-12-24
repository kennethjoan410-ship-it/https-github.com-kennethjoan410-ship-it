"""Música original de «¿Fue Memo?», caso 1: Las joyas de la princesa.
Misterio alegre: pizzicato, fagot, vibráfono, clavecín de palacio y un reloj que no se calla.
La serie tiene una firma de tres notas («fue-Me-mo») que queda en pregunta, cierra alegre («inocente») o se cae («culpable»).
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/casos/caso1/
"""
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
from orquesta import *  # noqa: E402,F403

SALE = os.path.abspath(os.path.join(AQUI, '../../../public/reel/casos/caso1'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, '../ver_eventos.mjs'), 'caso1'], capture_output=True, text=True, check=True).stdout)
PIES, FIN = E['pisadas'], E['fin']
CUERDAS, TREMOLO, CORO = 48, 44, 52


def reloj(t0, t1, b, v=50):
	"""tic… tac…"""
	i = 0
	while t0 + i * b < t1 - 0.03:
		n(t0 + i * b, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, v - (12 if i % 2 else 0))
		i += 1


def aja(t, raiz, v=92):
	"""¡una pista!: dos notas que brincan y un acorde que brilla"""
	n(t - 0.09, 0.08, CLA, raiz + 7, v - 14)
	n(t - 0.09, 0.08, PIZ, raiz + 7, v - 6)
	juntas(t, 0.55, VIB, [raiz + 12, raiz + 15, raiz + 19, raiz + 22], v - 10)
	n(t, 0.3, CLA, raiz + 12, v)
	juntas(t, 0.12, PIZ, [raiz, raiz + 12], v)
	n(t, 0.1, BAT, TRIANG, v - 24)


def brilla(t0, t1, notas, v0=60, v1=44, cada=0.07, ch=GLK):
	"""destellos sueltos, siempre distintos"""
	t = t0
	while t < t1:
		k = (t - t0) / (t1 - t0)
		n(t, 0.25, ch, azar.choice(notas), v0 + (v1 - v0) * k + azar.uniform(-8, 8))
		t += cada * azar.uniform(0.75, 1.25)


# el tema de la pesquisa (en negras): fagot y pizzicato de puntillas
PESQUISA = [(0, 62, 0.3), (0.75, 61, 0.2), (1, 62, 0.3), (1.5, 67, 0.4), (2, 58, 0.3), (2.5, 57, 0.2), (2.75, 56, 0.2), (3, 55, 0.4), (3.5, 58, 0.25), (4, 57, 0.3), (4.5, 60, 0.25), (4.75, 58, 0.2), (5, 54, 0.8)]


def pesquisa(t0, b, pulsos, mas=0, v=92, bajo=(43, 50, 43, 51, 50, 38), hasta=None):
	canta(t0, b, FAG, PESQUISA, v, mas, hasta=hasta)
	canta(t0, b, PIZ, PESQUISA, v - 4, mas + 12, hasta=hasta)
	for i in range(pulsos):
		t = t0 + i * b
		if hasta is not None and t > hasta - 0.05:
			break
		n(t, b * 0.6, BAJ, bajo[i % len(bajo)] + mas, v + 8, 0.003)
		n(t + 0.5 * b, 0.05, BAT, HH, 40)
		n(t, 0.05, BAT, HHPIE, 44)
		if i % 2:
			n(t, 0.05, BAT, ARO, 56)
			n(t + 0.75 * b, b * 0.2, BAJ, bajo[(i + 1) % len(bajo)] + mas - 1, v - 24)


# ======== 1 · el grito (0 – 1.85) ========
def grito(t, largo=0.8):
	"""el mismo golpe abre y cierra el video"""
	golpe(t, [31], [61, 64, 67, 70], 112, 0.2, PLATO, 88)
	cambia(t - 0.02 if t > 0.05 else 0, CUE, TREMOLO)
	cc(t, CUE, 11, 118)
	juntas(t + 0.002, largo, CUE, [73, 76, 79, 82], 98)
	escala(t + 0.02, t + 0.3, PIZ, [55, 61, 64, 67, 70, 73, 76, 79, 82, 85, 88], 92, 104, 0.06)


grito(0)
rampa(0.3, 0.8, CUE, 118, 60)
desliza(0.03, 0.3, FLA, 79, 84, 0, 9)  # la princesa brinca…
n(0.4, 0.2, TIM, 36, 104)  # …y cae
n(0.4, 0.1, BAT, 41, 84)
escala(0.44, 0.8, CLA, [82, 79, 76, 73, 70], 80, 66, 0.09)
n(E['mis'], 0.12, PIZ, 60, 90)
n(E['mis'], 0.12, FAG, 48, 84)
golpe(E['joyas'], [36], [60, 63, 67, 68], 100, 0.14, None)
cambia(E['joyas'] - 0.02, CUE, CUERDAS)
cc(E['joyas'], CUE, 11, 84)
juntas(E['joyas'] + 0.02, 0.6, CUE, [55, 60, 63], 70)
canta(E['joyas'] + 0.1, 0.16, VIO, [(0, 79, 0.9), (1, 77, 0.9), (2, 75, 0.9), (3, 74, 1.1)], 82)

# ======== 2 · el Inspector Niebla (1.85 – 4.49) ========
t = E['c2']
callar(t - 0.01, [CUE, VIO])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 52)
juntas(t + 0.01, 0.8, CUE, [43, 50, 55], 82)
rampa(t + 0.1, E['capa'], CUE, 52, 96)
n(t + 0.01, 0.8, BAJ, 31, 104)
reloj(t + 0.04, E['capa'] - 0.02, 0.21, 62)
for i, x in enumerate((43, 46, 49)):  # la firma, escondida en la niebla
	n(t + 0.1 + 0.25 * i, 0.2, FAG, x, 84 + 4 * i)
for q, x in ((0.42, 86), (0.49, 91), (0.56, 98)):  # brilla el monóculo
	n(t + q, 0.4, GLK, x, 74)
	n(t + q, 0.4, VIB, x - 12, 66)
escala(E['capa'] - 0.12, E['ano'] - 0.01, ARP, [43, 50, 55, 58, 62, 66, 67, 70, 74, 78, 79, 82, 86], 70, 104, 0.3)  # abre la capa
callar(E['ano'] - 0.02, [CUE])
golpe(E['ano'], [31, 43], [58, 62, 66, 70], 108, 0.22, PLATO, 78)
juntas(E['ano'], 0.7, VIB, [70, 74, 78, 81], 84)
juntas(E['ano'] + 0.02, 0.3, CLV, [55, 58, 62, 66, 67], 84)
escala(E['ano'] + 0.24, E['ano'] + 0.5, CLV, [78, 74, 70, 67, 66, 62], 78, 66, 0.09)
cambia(E['pedal'][0] - 0.1, TRO, 58)  # tuba para la máquina de niebla
for i, t in enumerate(E['pedal']):
	desliza(t, 0.2, TRO, (43, 41, 39)[i], 104, 0, -2, 0.4)
	n(t, 0.12, BAJ, (43, 41, 39)[i], 96)
	juntas(t + 0.14, 0.08, PIZ, [(67, 65, 63)[i], (70, 68, 67)[i]], 78)
	n(t + 0.14, 0.05, BAT, BLOQUE_A, 46)
escala(E['pedal'][2] + 0.24, E['c2b'] - 0.02, PIZ, [62, 63, 66, 67, 69, 70, 72], 72, 92, 0.05)

# ======== 75 joyas (4.49 – 6.33): cada una que se va suena un poquito más arriba ========
SUBE = [79, 81, 82, 84, 86, 87, 90, 91, 93, 94, 96, 98, 99, 102, 103]
t = E['c2b']
golpe(t + 0.02, [43], [62, 67, 70], 84, 0.1, None, quien=(PIZ,))
for i, (q, x) in enumerate(zip(E['vuelan'], SUBE)):
	n(q, 0.3, GLK, x, 72 + 1.6 * i)
	n(q, 0.2, ARP, x - 12, 82 + 1.6 * i)
	n(q, 0.08, PIZ, x - 24, 80 + 2 * i)
	if i % 2 == 0:
		n(q, 0.12, BAJ, (43, 43, 45, 46, 48, 50, 51, 54)[i // 2], 92)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 40)
juntas(t + 0.02, 1.5, CUE, [55, 62, 66], 80)
rampa(t + 0.1, E['vuelan'][-1], CUE, 40, 112)
redoble(E['vuelan'][5], E['vuelan'][-1] + 0.03, BAT, CAJA, 20, 66, 14, 24)
callar(E['vuelan'][-1] + 0.06, [CUE, GLK, ARP])
n(E['vuelan'][-1] + 0.1, 0.12, FAG, 43, 90)  # …y no quedó nada
n(E['vuelan'][-1] + 0.1, 0.06, BAT, BLOQUE_B, 60)
# un ladrón sin rostro
t = E['c2c']
n(t + 0.02, 0.9, BAJ, 36, 104)
n(t + 0.02, 0.5, TIM, 36, 92)
canta(t + 0.04, 0.17, FAG, [(0, 48, 0.7), (1, 51, 0.7), (2, 50, 0.7), (3, 54, 0.8)], 88)
canta(t + 0.04, 0.17, PIZ, [(0, 60, 0.4), (1, 63, 0.4), (2, 62, 0.4), (3, 66, 0.5)], 84)
cambia(t, CUE, TREMOLO)
cc(E['sin'] - 0.02, CUE, 11, 60)
juntas(E['sin'], E['sale'] - E['sin'], CUE, [60, 66, 69], 74)
desliza(E['interroga'], 0.4, CLA, 66, 86, 0, 5, 0.2, 0.35)  # ¿?
for i in range(6):
	n(E['interroga'] + 0.066 * i, 0.12, VIB, (78, 81)[i % 2], 60 + 3 * i)
golpe(E['sin'] + 0.36, [36], [60, 66, 69, 72], 92, 0.12, None)
escala(E['sale'], E['sale'] + 0.14, PIZ, [60, 64, 67, 72, 76, 79, 84], 88, 108, 0.05)  # ¡Memo!
cambia(E['sale'] - 0.05, VIB, 13)
escala(E['sale'] + 0.02, E['sale'] + 0.16, VIB, [72, 76, 79, 84, 88], 84, 100, 0.06)
n(E['sale'] + 0.16, 0.1, BAT, SPLASH, 70)
# ¿y por qué me ven a mí?
t, b = E['yo'], 0.255
for i, (x, y) in enumerate(((48, 64), (43, 65), (48, 67), (43, 64))):
	n(t + i * b, 0.12, BAJ, x, 88)
	juntas(t + (i + 0.5) * b, 0.07, PIZ, [y, y + 3], 74)
	n(t + (i + 0.5) * b, 0.05, BAT, HH, 40)
canta(t + 0.02, b, CLA, [(0, 72, 0.4), (0.5, 71, 0.3), (1, 72, 0.4), (1.5, 76, 0.5), (2.5, 74, 0.3), (3, 72, 0.5)], 76)
callar(E['ven'] - 0.03, [CLA])
golpe(E['ven'], [37], [61, 64, 67, 70], 102, 0.12, SPLASH, 78)  # todos lo señalan
juntas(E['ven'] + 0.13, 0.08, PIZ, [73, 76], 82)
desliza(E['ami'], 0.24, CLA, 79, 96, 0, 7)
n(E['ami'], 0.1, BAT, BLOQUE_A, 60)
cc(E['ami'], CUE, 11, 54)
juntas(E['ami'] + 0.02, E['c3'] - E['ami'] - 0.05, CUE, [61, 67], 80)
cambia(E['c3'] - 0.06, VIB, 11)

# ======== 3 · ¿Fue Memo? (9.81 – 11.38) ========
t = E['c3']
callar(t - 0.02, [CUE, CLA])
n(t, 0.6, BAJ, 31, 104)
n(t, 0.5, TIM, 31, 88)
cc(t, CUE, 11, 40)
juntas(t + 0.01, E['memo'] - t - 0.08, CUE, [43, 49, 55], 84)
rampa(t + 0.05, E['memo'] - 0.08, CUE, 40, 116)
for q in (0.18, 0.25):  # parpadea el ojote
	n(t + q, 0.06, GLK, 91, 60)
	n(t + q, 0.05, BAT, BLOQUE_A, 58)
redoble(t + 0.36, E['memo'] - 0.06, TIM, 43, 30, 88, 16, 28)
callar(E['memo'] - 0.05, [CUE])
u = firma(E['memo'] - 0.02, 'pregunta', 55, 0.135, 108, 0.55)
for i, g in enumerate((43, 46, 49)):
	n(E['memo'] - 0.02 + i * 0.135, 0.12 if i < 2 else 0.5, MET, g + 12, 88)
	n(E['memo'] - 0.02 + i * 0.135, 0.12 if i < 2 else 0.5, BAJ, g, 104)
golpe(u, [37], [61, 64, 67, 70], 104, 0.4, PLATO, 80)
redoble(u + 0.12, E['c4'] - 0.06, TIM, 37, 60, 34, 24, 20)
brilla(u + 0.1, E['c4'] - 0.05, [85, 88, 91, 94, 97], 62, 40, 0.08)

# ======== 4 · pista uno (11.38 – 16.29) ========
t = E['c4']
b = (E['c4b'] - t) / 6
pesquisa(t, b, 6, 0, 92, hasta=E['c4b'] - 0.02)
en(PIES['pista'], PIZ, [79, 81, 82], 78, 88, 0.05)
reloj(t, E['c4b'] - 0.04, b / 2, 44)
aja(E['vidrio'], 55)
escala(E['cae'], E['cae'] + 0.3, GLK, [103, 102, 98, 94, 91, 90, 86, 82], 70, 84, 0.12, 0.8)  # se cae el pedazo de vidrio
for q, x in ((0.3, 91), (0.44, 94), (0.53, 90)):
	n(E['cae'] + q, 0.2, GLK, x, 72)
aja(E['quemados'], 56, 94)
# lo oscuro: solo ojos
t = E['c4b']
callar(t - 0.01, [FAG, PIZ, VIB, CLA])
cambia(t - 0.02, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t, E['luz'] - t - 0.03, CUE, [43, 49], 84)
rampa(t + 0.2, E['luz'] - 0.04, CUE, 44, 104)
for i, q in enumerate((0.02, 0.36, 0.7, 1.04)):
	n(t + q, 0.3, BAJ, (31, 31, 32, 33)[i], 96)
	n(t + q, 0.16, TIM, (31, 31, 32, 33)[i], 70 + 6 * i)
for e in (t + 0.5, E['propia'] - 0.06):  # parpadea
	for q in (0, 0.07):
		n(e + q, 0.05, BAT, BLOQUE_A, 62)
		n(e + q, 0.06, VIB, 91, 50)
canta(t + 0.12, 0.34, CLA, [(0, 55, 0.6), (1, 58, 0.6), (2, 61, 0.9)], 66)  # ¿quién será?
callar(E['luz'] - 0.03, [CUE, CLA, BAJ])
# ¡luz!
t = E['luz']
escala(t - 0.03, t + 0.18, ARP, [43, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86], 78, 104, 0.4)
cambia(t - 0.02, CUE, CUERDAS)
cc(t, CUE, 11, 100)
juntas(t + 0.01, 0.6, CUE, [55, 59, 62, 67, 71], 84)
juntas(t + 0.04, 0.6, VIB, [71, 74, 79], 82)
n(t, 0.6, BAJ, 43, 96)
for i in range(9):  # la polilla
	n(t + 0.13 + 0.048 * i, 0.05, FLA, (86, 88)[i % 2] + (i // 4), 62 + 2 * i)
juntas(t + 0.335, 0.08, PIZ, [79, 83, 86], 92)  # ¡ay, que me cae encima!
n(t + 0.335, 0.05, BAT, BLOQUE_A, 60)

# ======== 5 · pista dos (16.29 – 18.23): lo mismo, un tono más arriba ========
t = E['c5']
callar(t - 0.01, [CUE, VIB, FLA])
b = (E['c5b'] - t) / 4
pesquisa(t, b, 4, 2, 96, hasta=E['zapato'] + 0.1)
reloj(t, E['c5b'] - 0.04, b / 2, 46)
aja(E['huella'], 57, 96)
escala(E['zapato'] - 0.14, E['zapato'] + 0.04, PIZ, [57, 60, 64, 66, 69, 72], 78, 96, 0.05)  # saca el papel
juntas(E['zapato'] + 0.05, 0.3, CLV, [54, 60, 62, 66, 69], 84)
escala(E['zapato'] + 0.2, E['c5b'] - 0.02, CLV, [74, 72, 69, 66, 62, 60], 70, 86, 0.07)
# la prueba del zapato: minueto de palacio, con prisa
t = E['c5b']
b = (E['c6'] - t) / 12
MINUETO = [(0, 79, 0.9), (1, 78, 0.5), (1.5, 79, 0.4), (2, 83, 0.9), (3, 76, 0.9), (4, 79, 0.5), (4.5, 78, 0.4), (5, 76, 0.9), (6, 74, 0.9), (7, 71, 0.5), (7.5, 74, 0.4), (8, 79, 0.9), (9, 81, 0.9), (10, 78, 0.5), (10.5, 76, 0.4), (11, 74, 0.9)]
canta(t, b, CLV, MINUETO, 94, 0, 0.002)
canta(t, b, FLA, [x for x in MINUETO if x[0] % 1 == 0], 62, 0, 0.002)
for i, (g, ac) in enumerate(((43, (59, 62)), (48, (60, 64)), (47, (62, 67)), (50, (60, 66)))):
	n(t + 3 * i * b, b * 1.6, BAJ, g, 92)
	n(t + 3 * i * b, b * 0.9, CLV, g + 12, 84)
	for k in (1, 2):
		juntas(t + (3 * i + k) * b, 0.07, PIZ, ac, 72)
		n(t + (3 * i + k) * b, 0.05, BAT, PANDERO, 34)
cambia(t - 0.05, TRO, 59)  # trompeta con sordina: «nop»
for i, q in enumerate(E['tachas'][:6]):
	if i != 3:  # ahí contesta el ganso
		desliza(q, 0.12, TRO, (76, 75, 74, 0, 73, 72)[i], 92, 0, -2, 0.3)
	n(q, 0.05, BAT, CLAVES, 54)

# ======== 6 · no me queda (20.25 – 22.32) ========
q = E['tachas'][6]
callar(E['c6'] - 0.01, [CLV, FLA])
juntas(E['c6'] + 0.02, 0.1, PIZ, [55, 59, 62], 80)
desliza(q, 0.24, TRO, 71, 100, 0, -4, 0.25)
golpe(E['queda'] + 0.03, [38], [54, 60, 62, 66], 92, 0.12, None)
canta(E['queda'] + 0.22, 0.15, FAG, [(0, 50, 0.5), (1, 54, 0.5), (2, 57, 0.5)], 78)
canta(E['queda'] + 0.22, 0.15, PIZ, [(0.5, 62, 0.4), (1.5, 66, 0.4), (2.5, 69, 0.4)], 78)
escala(E['soy'], E['inocente'] - 0.02, PIZ, [62, 66, 69, 72, 74, 78], 82, 100, 0.05)
redoble(E['soy'], E['inocente'] - 0.02, BAT, CAJA, 40, 84, 20, 30)
u = firma(E['inocente'], 'inocente', 55, 0.1, 108, 0.4)  # ¡inocente!
for i, x in enumerate((55, 59, 62)):
	juntas(E['inocente'] + 0.1 * i, 0.08 if i < 2 else 0.3, MET, [x + 12, x + 16 - (i == 1)], 94)
golpe(u, [31, 43], [67, 71, 74, 79], 102, 0.24, PLATO, 82)
golpe(E['inocente'] + 0.42, [38], [66, 69, 74], 86, 0.08, None)
golpe(E['inocente'] + 0.6, [31, 43], [67, 71, 74, 79], 98, 0.16, SPLASH, 74)
brilla(u, E['c7'] - 0.05, [86, 91, 95, 98, 103], 66, 50, 0.06)

# ======== 7 · Natalia y su llave (22.32 – 27.92) ========
t = E['c7']
b = 0.29
for i, (g, ac) in enumerate(((48, (64, 67)), (43, (65, 71)))):  # polquita
	n(t + 0.02 + i * b, 0.12, BAJ, g, 96)
	n(t + 0.02 + i * b, 0.06, BAT, BOMBO, 60)
	juntas(t + 0.02 + (i + 0.5) * b, 0.07, PIZ, ac, 84)
	n(t + 0.02 + (i + 0.5) * b, 0.05, BAT, CAJA, 40)
canta(t + 0.02, b, CLA, [(0, 79, 0.4), (0.5, 76, 0.4), (1, 74, 0.4), (1.5, 77, 0.4)], 88)
escala(E['unica'] - 0.14, E['unica'] + 0.06, ARP, [48, 55, 60, 64, 67, 72, 76, 79, 84, 88, 91], 80, 106, 0.4)  # ¡la llave!
cambia(E['unica'] - 0.05, CUE, CORO)
cc(E['unica'], CUE, 11, 104)
juntas(E['unica'], 0.9, CUE, [60, 64, 67, 72, 76], 86)
n(E['unica'], 0.9, BAJ, 36, 96)
juntas(E['unica'] + 0.02, 0.8, VIB, [76, 79, 84], 82)
n(E['unica'], 0.1, BAT, TRIANG, 78)
brilla(E['unica'] + 0.08, E['unica'] + 0.85, [84, 88, 91, 96, 100], 64, 44)
callar(E['unica'] + 0.92, [CUE, VIB])
for i, x in enumerate((55, 51, 48)):  # …ay, no, eso no me conviene
	n(E['unica'] + 0.94 + 0.105 * i, 0.09 if i < 2 else 0.14, FAG, x, 96)
	n(E['unica'] + 0.94 + 0.105 * i, 0.06, PIZ, x + 12, 80)
t, b = E['yoNo'], (E['dicen'] - E['yoNo']) / 8
for i in range(8):  # nerviosa
	n(t + i * b, 0.06, PIZ, (72, 75, 74, 77, 75, 78, 77, 80)[i], 80 + 2 * i)
	n(t + (i + 0.5) * b, 0.05, PIZ, (67, 67, 68, 68, 69, 69, 71, 71)[i], 66)
	if i % 2 == 0:
		n(t + i * b, 0.1, BAJ, (48, 50, 51, 53)[i // 2], 88)
		n(t + i * b, 0.05, BAT, BLOQUE_B, 44)
n(E['fuiN'], 0.1, BAT, BLOQUE_A, 58)
desliza(E['fuiN'] + 0.02, 0.3, CLA, 79, 78, 0, -5)
# el chisme
t, b = E['dicen'], (E['su'] - E['dicen']) / 4
canta(t, b, CLA, [(0, 55, 0.35), (0.5, 54, 0.3), (1, 55, 0.35), (1.5, 58, 0.3), (2, 56, 0.35), (2.5, 55, 0.3), (3, 56, 0.35), (3.5, 59, 0.4)], 94)
canta(t, b, PIZ, [(0, 67, 0.3), (1, 67, 0.3), (2, 68, 0.3), (3, 68, 0.3), (3.5, 71, 0.3)], 76)
for i, g in enumerate((36, 43, 41, 43)):
	n(t + i * b, 0.18, BAJ, g, 96)
	n(t + (i + 0.5) * b, 0.05, BAT, HH, 48)
	n(t + (i + 0.5) * b, 0.05, BAT, MARACA, 48)
redoble(E['su'], E['esposo'] - 0.01, BAT, CAJA, 26, 70, 18, 28)
redoble(E['su'], E['esposo'] - 0.01, TIM, 43, 34, 80, 18, 26)
# ¡su esposo!: tan, tan, taaan
for i, (q, g, ac, d) in enumerate(((0.05, 36, (60, 63, 67), 0.12), (0.24, 36, (60, 63, 67), 0.12), (0.45, 32, (56, 60, 63, 66), 0.62))):
	golpe(E['esposo'] + q, [g], ac, 104 + 3 * i, d, PLATO if i == 2 else None, 78)
	juntas(E['esposo'] + q, d, CLV, [x + 12 for x in ac], 90)
	juntas(E['esposo'] + q, d, TRO, [ac[-1] + 12], 84)
cambia(E['esposo'], CUE, TREMOLO)
cc(E['esposo'] + 0.45, CUE, 11, 116)
juntas(E['esposo'] + 0.46, 0.66, CUE, [68, 72, 75, 78], 92)
rampa(E['esposo'] + 0.7, E['c8'] - 0.03, CUE, 116, 50)

# ======== 8 · el príncipe (27.92 – 31.54) ========
callar(E['c8'] - 0.01, [CUE, MET, TRO])
golpe(E['yoP'], [41], [65, 69, 72, 77], 92, 0.1, SPLASH, 66)
t = E['yoP'] + 0.3  # fanfarria de mucha elegancia…
for q, x in ((0, 72), (0.09, 72), (0.18, 72)):
	juntas(t + q, 0.07, MET, [x, x - 7], 96)
	n(t + q, 0.05, BAT, CAJA, 62)
d = E['tenia'] + 0.36 - (t + 0.28)
for i in range(25):  # …que se desinfla cuando enseña los bolsillos
	k = i / 24
	tono(t + 0.28 + d * k, MET, -11 * max(0, (k - 0.5) / 0.5) ** 1.3)
juntas(t + 0.28, d, MET, [77, 72], 100)
tono(t + 0.28 + d + 0.05, MET, 0)
for q, x in ((0.0, 65), (0.1, 60)):  # flop, flop
	n(E['deudas'] - 0.03 + q, 0.07, PIZ, x, 88)
	n(E['deudas'] - 0.03 + q, 0.05, BAT, BLOQUE_B, 52)
for i in range(12):  # sale una polilla
	n(E['deudas'] + 0.05 + 0.05 * i, 0.05, FLA, 81 + i // 2 + 2 * (i % 2), 58 + i)
BAJAN = [89, 88, 86, 84, 82, 81, 79, 77, 76, 74, 72, 70, 69, 67, 65, 64, 62, 60, 58, 57, 55, 53]
escala(E['deudas'] + 0.14, E['pero'] + 0.05, CLV, BAJAN, 66, 98, 0.07, 0.8)  # llueven deudas
escala(E['deudas'] + 0.3, E['pero'] + 0.06, PIZ, BAJAN[4:], 60, 92, 0.05, 0.75)
golpe(E['pero'] + 0.08, [34], [58, 62, 65], 88, 0.14, None)
t, b = E['pero'] + 0.08, (E['probarlo'] - E['pero']) / 4
canta(t, b, FAG, [(1, 53, 0.4), (1.5, 52, 0.3), (2, 53, 0.4), (2.5, 57, 0.3), (3, 55, 0.4), (3.5, 52, 0.3)], 88)
canta(t, b, PIZ, [(1, 65, 0.3), (2, 65, 0.3), (3, 67, 0.3), (3.5, 64, 0.3)], 80)
for i in (1, 2, 3):
	n(t + i * b, 0.16, BAJ, (34, 41, 43, 36)[i], 90)
	n(t + (i + 0.5) * b, 0.05, BAT, HH, 42)
golpe(E['probarlo'] + 0.09, [41], [60, 65, 69, 72], 98, 0.16, SPLASH, 72)  # sin pruebas
canta(E['probarlo'] + 0.32, 0.12, CLV, [(0, 77, 0.6), (1, 79, 0.6), (2, 81, 0.6), (3, 77, 1.2)], 84)
juntas(E['probarlo'] + 0.68, 0.16, PIZ, [53, 60, 65, 69], 78)

# ======== 9 · ¿y tú, de quién sospechas? (31.54 – 33.77) ========
t = E['c9']
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 48)
juntas(t, E['c10'] - t - 0.08, CUE, [43, 50], 84)
rampa(t + 0.2, E['c10'] - 0.1, CUE, 48, 108)
n(t + 0.02, 0.4, BAJ, 31, 100)
golpe(E['tu'] - 0.04, [31], [55, 61, 67], 100, 0.12, None)
n(E['tu'] + 0.3, 0.1, VIB, 79, 70)  # le guiña el ojo a quien mira
n(E['tu'] + 0.3, 0.06, BAT, TRIANG, 56)
reloj(E['tu'] + 0.2, E['lamparas'][3] + 0.1, 0.2, 60)
for i, q in enumerate(E['lamparas']):  # A, B, C, D
	g = (43, 46, 49, 52)[i]
	golpe(q, [g], [g + 12, g + 15, g + 18, g + 24], 88 + 6 * i, 0.12 if i < 3 else 0.5, None, quien=(MET, PIZ, VIB))
	n(q, 0.05, BAT, ARO, 80)
	n(q, 0.3, GLK, g + 48, 70)
i, q = 0, E['lamparas'][3] + 0.17
while q < E['c10'] - 0.09:  # se acaba el tiempo
	n(q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 66 + 3 * i)
	n(q, 0.05, PIZ, (76, 73)[i % 2], 58 + 3 * i)
	q += 0.1
	i += 1
n(E['c10'] - 0.07, 0.3, GLK, 96, 92)
n(E['c10'] - 0.07, 0.2, BAT, TRIANG, 84)

# ======== 10 · el barquito (33.77 – 36.37): tonada de mar con acordeón ========
t = E['c10']
callar(t - 0.02, [CUE, VIB, MET])
b = (E['c11'] - t) / 6
MAR = [(0, 74, 0.6), (0.67, 78, 0.3), (1, 81, 0.6), (1.67, 78, 0.3), (2, 79, 0.6), (2.67, 83, 0.3), (3, 81, 0.6), (3.67, 79, 0.3), (4, 78, 0.6), (4.67, 76, 0.3), (5, 74, 0.8)]
canta(t, b, ACO, MAR, 100)
canta(t, b, ACO, [(0, 62, 0.9), (1, 66, 0.9), (2, 67, 0.9), (3, 64, 0.9), (4, 62, 0.9), (5, 66, 0.8)], 70)
canta(t, b, FLA, [(q, x + 12, d * 0.7) for q, x, d in MAR if q >= 2], 58)
for i, (g, ac) in enumerate(((38, (62, 66)), (45, (62, 66)), (43, (62, 67)), (45, (61, 67)), (38, (62, 66)), (38, (62, 66)))):
	n(t + i * b, 0.24, BAJ, g, 100)
	n(t + i * b, 0.06, BAT, BOMBO, 58)
	for k in (0.34, 0.67):
		juntas(t + (i + k) * b, 0.06, PIZ, ac, 72 if k > 0.5 else 62)
		n(t + (i + k) * b, 0.05, BAT, PANDERO, 46 if k > 0.5 else 36)
for q in (E['despues'] - 0.16, E['en'] - 0.2):  # cambia el año
	escala(q - 0.02, q + 0.12, ARP, [74, 78, 81, 86, 90], 74, 92, 0.2)
	n(q + 0.1, 0.1, BAT, TRIANG, 66)
cambia(t, TRO, 58)
desliza(E['despues'] - 0.4, 0.42, TRO, 45, 74, 0, 7, 0.3, 0.2)  # saluda la ballena
for q in (0.13, 0.29):  # la campana del puerto
	n(E['york'] + q, 0.5, GLK, 98, 88)
	n(E['york'] + q, 0.5, VIB, 86, 84)

# ======== 11 · ¡psst! (36.37 – 39.27) ========
t = E['c11']
callar(t - 0.01, [ACO, PIZ, FLA])
cambia(t, TRO, 59)
juntas(t + 0.02, 0.5, VIB, [66, 69, 73], 58)
n(t + 0.02, 0.3, BAJ, 42, 88)
en(PIES['vecino'], PIZ, [66, 69, 71, 73, 76], 76, 92, 0.04)
b = (E['diamantes'] - E['novia']) / 8
for i, (x, g) in enumerate(((54, 42), (55, 0), (54, 45), (57, 0), (58, 43), (59, 0), (60, 45), (61, 0))):  # cada vez más cerca del chisme
	n(E['novia'] + i * b, b * 0.5, FAG, x, 86 + 2 * i)
	n(E['novia'] + i * b, 0.05, PIZ, x + 12, 76 + 2 * i)
	n(E['novia'] + (i + 0.5) * b, 0.05, BAT, HH, 38 + 2 * i)
	if g:
		n(E['novia'] + i * b, 0.16, BAJ, g, 94)
cambia(E['vecino'], CUE, TREMOLO)
cc(E['vecino'], CUE, 11, 34)
juntas(E['vecino'], E['diamantes'] - E['vecino'] - 0.03, CUE, [66, 69, 72], 78)
rampa(E['vecino'], E['diamantes'] - 0.04, CUE, 34, 110)
t = E['diamantes']  # ¡diamantes!
callar(t - 0.02, [CUE])
cambia(t - 0.01, CUE, CORO)
cc(t, CUE, 11, 108)
escala(t - 0.04, t + 0.2, ARP, [52, 56, 59, 64, 68, 71, 75, 76, 80, 83, 87, 88], 82, 108, 0.4)
juntas(t, 0.85, CUE, [64, 68, 71, 75, 80], 84)
juntas(t + 0.02, 0.8, VIB, [75, 80, 83, 87], 84)
n(t, 0.8, BAJ, 40, 100)
n(t, 0.1, BAT, SPLASH, 66)
brilla(t + 0.06, E['c12'] - 0.06, [87, 88, 92, 95, 99, 100, 104], 78, 50, 0.055)

# ======== 12 · el paraguas (39.27 – 42.06) ========
t = E['c12']
callar(t - 0.02, [CUE, VIB, ARP])
for i, q in enumerate(PIES['muelle']):  # de puntillas
	n(q, 0.1, FAG, (46, 47, 48, 49)[i], 92)
	n(q, 0.07, PIZ, (58, 59, 60, 61)[i], 88)
	n(q, 0.12, BAJ, (34, 35, 36, 37)[i], 92)
	n(q, 0.05, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 46)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 30)
juntas(t + 0.02, E['toca'] - t - 0.05, CUE, [58, 61, 64], 80)
rampa(t + 0.1, E['toca'] - 0.04, CUE, 30, 104)
callar(E['toca'] - 0.02, [CUE])
# ¡toc! … silencio …
t = E['abre']  # ¡se abre!
escala(t - 0.08, t + 0.05, PIZ, [55, 58, 62, 67, 70, 74, 79], 84, 104, 0.05)
golpe(t + 0.02, [39], [63, 67, 70, 75], 104, 0.2, SPLASH, 84)
juntas(t + 0.04, 0.4, VIB, [75, 79, 82, 87], 80)
cc(t, CUE, 11, 60)
juntas(t + 0.1, E['llueve'] - t - 0.12, CUE, [67, 70, 74], 82)
rampa(t + 0.1, E['llueve'] - 0.03, CUE, 60, 112)
redoble(t + 0.24, E['llueve'] - 0.02, TIM, 39, 30, 78, 18, 26)
callar(E['llueve'] - 0.02, [CUE])
t = E['llueve']  # lluvia de joyas
cambia(t, CUE, CUERDAS)
cc(t, CUE, 11, 110)
juntas(t + 0.06, 0.95, CUE, [56, 60, 63, 68, 72, 75], 86)
n(t + 0.06, 0.9, BAJ, 32, 104)
golpe(E['hueco'], [32], [68, 72, 75, 80], 96, 0.2, PLATO, 66)
BAJA = [104, 101, 99, 96, 94, 92, 89, 87, 84, 82, 80, 77, 75, 72]
for i, k in enumerate((0, 0.3, 0.6)):
	escala(t + k, t + k + 0.42, GLK, BAJA, 78 - 4 * i, 62, 0.16)
	escala(t + k + 0.02, t + k + 0.44, ARP, [x - 12 for x in BAJA], 80 - 4 * i, 64, 0.16)
brilla(t + 0.5, E['c13'] + 0.2, BAJA, 66, 48, 0.05)

# ======== 13 · Constant Polari (42.06 – 45.91) ========
t = E['c13']
callar(t + 0.02, [CUE])
redoble(t + 0.04, E['polari'] - 0.03, TIM, 36, 46, 100, 20, 30)
redoble(t + 0.04, E['polari'] - 0.03, BAT, CAJA, 20, 76, 20, 30)
q = E['polari']  # ¡clic!: la firma cae en «culpable»
u = firma(q, 'culpable', 48, 0.1, 106, 0.24)
golpe(q, [36], [60, 63, 67, 72], 108, 0.1, PLATO, 78)
golpe(u, [37], [61, 65, 68, 73], 104, 0.2, None)
# esa noche…
t = E['c13b']
callar(t - 0.01, [VIB, MET, CLA, FAG])
escala(t - 0.05, t + 0.16, ARP, [60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84], 62, 92, 0.4)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 52)
juntas(t + 0.02, E['escalera'] - t - 0.16, CUE, [48, 55], 78)
for i, q in enumerate(PIES['ladron']):
	n(q, 0.1, FAG, (43, 46, 45)[i], 94)
	n(q, 0.06, PIZ, (55, 58, 57)[i], 86)
	n(q, 0.12, BAJ, (31, 34, 33)[i], 94)
t = E['escalera'] - 0.12  # ¡una escalera!
cambia(t - 0.02, CUE, CORO)
cc(t, CUE, 11, 106)
juntas(t, 0.62, CUE, [60, 64, 67, 72, 76], 86)
escala(t, t + 0.2, ARP, [48, 55, 60, 64, 67, 72, 76, 79, 84, 88], 74, 98, 0.4)
n(t, 0.6, BAJ, 36, 92)
brilla(t + 0.1, t + 0.7, [84, 88, 91, 96], 60, 44)
callar(E['escalera'] + 0.52, [CUE])
for q, x in ((E['escalera'] + 0.38, 67), (E['escalera'] + 0.72, 72)):  # ¿nadie? … ¿nadie?
	n(q, 0.08, PIZ, x, 84)
	n(q + 0.09, 0.12, CLA, x + 3, 78)
	n(q, 0.05, BAT, BLOQUE_A, 48)
cambia(E['sube'] - 0.1, VIB, 13)
escala(E['sube'], E['vuela'] - 0.02, VIB, [60, 62, 64, 65, 67, 69, 71, 72, 74], 84, 104, 0.05)  # sube la escalera
escala(E['sube'], E['vuela'] - 0.02, PIZ, [48, 50, 52, 53, 55, 57, 59, 60, 62], 78, 98, 0.05)
cambia(E['vuela'] - 0.06, FLA, 78)
desliza(E['vuela'], E['pum'] - E['vuela'], FLA, 88, 92, 0, -12, 0.25)  # vuela…
golpe(E['pum'], [29], [53, 54, 59, 60], 108, 0.14, SPLASH, 96)  # …y cae
n(E['pum'] + 0.04, 0.1, BAT, 43, 96)
n(E['pum'] + 0.1, 0.1, BAT, 41, 84)
cambia(E['pum'] + 0.05, FLA, 73)
cambia(E['pum'] + 0.05, VIB, 11)
for q, x in ((0.12, 79), (0.24, 84)):  # el guardia: ¿eh?
	n(E['pum'] + q, 0.1, FLA, x, 80)
	n(E['pum'] + q, 0.06, PIZ, x - 12, 74)

# ======== 14 · la novia (45.91 – 47.57): violín de telenovela ========
t = E['c14']
cambia(t, CUE, CUERDAS)
cc(t, CUE, 11, 76)
juntas(t + 0.02, 0.44, CUE, [57, 60, 64], 74)
juntas(t + 0.48, 0.44, CUE, [55, 59, 62], 74)
n(t + 0.02, 0.4, BAJ, 45, 86)
n(t + 0.48, 0.4, BAJ, 43, 86)
for q, d, x, de in ((0.04, 0.4, 84, -2), (0.46, 0.2, 83, 0), (0.67, 0.2, 81, 0), (0.88, 0.2, 80, 0)):
	desliza(t + q, d, VIO, x, 104, de, 0, 0.0, 0.3)
n(E['pelear'] - 0.1, 0.3, GLK, 88, 62)  # sale el corazoncito
q = E['novia2']  # ¡crac!
callar(q - 0.01, [VIO, CUE])
golpe(q, [40], [58, 64], 92, 0.08, None, quien=(PIZ,))
escala(q + 0.01, q + 0.12, GLK, [100, 95, 89, 86], 70, 60, 0.1)
for i, (k, d, x) in enumerate(((0.14, 0.11, 64), (0.27, 0.11, 63), (0.4, 0.18, 62))):  # cua, cua, cuaaa
	desliza(q + k, d, TRO, x, 98, 0.6, -0.4 if i < 2 else -3, 0.2)
	n(q + k, d, FAG, x - 24, 78)

# ======== 15 · caso cerrado (47.57 – 50.28) ========
for t, g in ((E['c15'] + 0.05, 31), (E['anos'], 34)):
	n(t, 0.12, BAT, CAJA, 84)
	n(t, 0.12, BAT, BOMBO, 84)
	n(t, 0.3, TIM, g, 100)
	n(t, 0.2, BAJ, g, 100)
	juntas(t, 0.1, PIZ, [g + 24, g + 27, g + 31], 86)
redoble(E['anos'] + 0.1, E['rejas'] - 0.02, BAT, CAJA, 26, 96, 18, 30)
redoble(E['anos'] + 0.1, E['rejas'] - 0.02, TIM, 38, 30, 90, 16, 26)
golpe(E['rejas'], [26, 38], [54, 60, 63, 66], 114, 0.28, PLATO, 96)  # caen las rejas
juntas(E['caso'], 0.22, MET, [60, 66, 69, 72], 92)
juntas(E['caso'], 0.22, CLV, [62, 66, 69, 72, 78], 88)
n(E['caso'], 0.25, BAJ, 38, 100)
n(E['caso'], 0.2, TIM, 38, 92)
golpe(E['cerrado'], [31, 43], [59, 62, 67, 71, 74], 108, 0.3, PLATO, 84)
juntas(E['cerrado'], 0.5, CLV, [67, 71, 74, 79], 86)
firma(E['cerrado'] + 0.34, 'inocente', 67, 0.11, 84, 0.24)
juntas(E['cerrado'] + 0.72, 0.08, PIZ, [43, 55, 67], 92)

# ======== 16 · ¿y esa corona? (50.28 – 55.64) ========
t, b = E['c16'], 0.26
cambia(t - 0.05, FLA, 78)  # Memo viene chiflando
canta(t + 0.03, b, FLA, [(0, 79, 0.45), (0.67, 83, 0.25), (1, 86, 0.6), (2, 84, 0.3), (2.33, 86, 0.3), (2.67, 84, 0.25), (3, 81, 0.6), (4, 79, 0.45), (4.67, 81, 0.25), (5, 83, 0.5)], 88)
for i, (g, ac) in enumerate(((43, (59, 62)), (50, (59, 62)), (48, (60, 64)), (50, (60, 66)), (43, (59, 62)), (50, (60, 66)))):
	if t + i * b > E['memo2'] - 0.1:
		break
	n(t + 0.03 + i * b, 0.12, BAJ, g, 92)
	juntas(t + 0.03 + (i + 0.5) * b, 0.06, PIZ, ac, 74)
	n(t + 0.03 + (i + 0.5) * b, 0.05, BAT, CAJA, 36)
	n(t + 0.03 + i * b, 0.05, BAT, BOMBO, 48)
n(E['yoNo2'], 0.1, BAT, SPLASH, 52)
t = E['memo2']  # Memo…
callar(t - 0.03, [FLA, PIZ])
golpe(t, [34], [58, 61, 64], 90, 0.12, None)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t + 0.02, E['corona'] - t - 0.05, CUE, [46, 52, 58], 82)
rampa(t + 0.1, E['corona'] - 0.04, CUE, 44, 112)
reloj(t + 0.2, t + 0.55, 0.17, 58)
desliza(t + 0.55, 0.2, FLA, 76, 88, 0, 9)  # le levanta el gorro
n(t + 0.76, 0.05, BAT, BLOQUE_A, 62)
t = E['corona']  # ¡la corona!
callar(t - 0.02, [CUE])
cambia(t - 0.01, CUE, CORO)
cc(t, CUE, 11, 114)
escala(t - 0.05, t + 0.2, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89, 94], 84, 110, 0.4)
juntas(t, 0.7, CUE, [58, 62, 65, 70, 74, 77], 92)
golpe(t, [34], [65, 70, 74, 77], 100, 0.5, PLATO, 76)
juntas(t + 0.03, 0.6, VIB, [77, 82, 86], 86)
brilla(t + 0.08, E['eh'] - 0.08, [86, 89, 94, 98, 101], 80, 54, 0.055)
t = E['eh']  # eh…
callar(t - 0.04, [CUE, VIB, MET, ARP])
desliza(t + 0.1, 0.16, FAG, 46, 96, 0, -3, 0.2)
for i, q in enumerate((0.36, 0.56, 0.76)):
	n(t + q, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 62)
	n(t + q, 0.06, PIZ, (65, 64, 65)[i], 60)
escala(t + 0.82, E['suscribanse'] - 0.02, PIZ, [53, 57, 60, 65, 69, 72, 77], 78, 104, 0.05)
t = E['suscribanse']  # ¡suscríbanse!
cambia(t - 0.02, CUE, CUERDAS)
cambia(t - 0.02, FLA, 73)
cc(t, CUE, 11, 104)
for q, g, ac, d in ((0, 41, (65, 69, 72, 77), 0.12), (0.17, 41, (65, 69, 72, 77), 0.07), (0.255, 41, (67, 70, 74, 79), 0.07), (0.34, 36, (67, 72, 76, 79), 0.16), (0.6, 36, (64, 67, 72, 76), 0.08), (0.72, 29, (65, 69, 72, 77), 0.2)):
	golpe(t + q, [g], ac, 104, d, SPLASH if q in (0, 0.34, 0.72) else None, 84)
juntas(t, 0.9, CUE, [65, 69, 72], 84)
escala(t + 0.02, t + 0.32, FLA, [77, 79, 81, 82, 84, 86, 88, 89], 82, 96, 0.05)
escala(t + 0.38, t + 0.7, FLA, [84, 86, 88, 89, 91, 93, 94, 96], 84, 98, 0.05)
for q in (0.085, 0.425, 0.51, 0.68):
	n(t + q, 0.05, BAT, CENCERRO, 64)
	n(t + q, 0.05, BAT, CAJA, 66)
for q in (0, 0.09):  # suena la campanita del botón
	n(E['aprieta'] + 0.02 + q, 0.4, GLK, 101, 98)
	n(E['aprieta'] + 0.02 + q, 0.3, VIB, 89, 92)

# ======== 17 · …o quedas como sospechoso (55.64 – 58.0) ========
t = E['c17']
callar(t - 0.03, [CUE, MET, FLA])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 46)
juntas(t, E['sospechoso'] - t - 0.04, CUE, [43, 50], 86)
rampa(t + 0.1, E['sospechoso'] - 0.05, CUE, 46, 112)
b = (E['oQuedas'] - t) / 2
canta(t + 0.02, b, FAG, [(0, 55, 0.4), (0.5, 58, 0.3), (1, 57, 0.4), (1.5, 61, 0.4)], 92)
canta(t + 0.02, b, PIZ, [(0, 67, 0.3), (0.5, 70, 0.3), (1, 69, 0.3), (1.5, 73, 0.3)], 84)
n(t + 0.02, 0.4, BAJ, 31, 100)
n(t + 0.02 + b, 0.3, BAJ, 33, 100)
reloj(t + 0.02, E['sospechoso'] - 0.05, b / 2, 58)
golpe(E['oQuedas'] + 0.02, [34], [58, 61, 64, 70], 98, 0.12, None)  # se prende tu luz
b = (E['sospechoso'] - E['oQuedas']) / 4
canta(E['oQuedas'] + 0.02, b, FAG, [(1, 58, 0.5), (2, 60, 0.5), (3, 61, 0.7)], 94)
canta(E['oQuedas'] + 0.02, b, PIZ, [(1, 70, 0.4), (2, 72, 0.4), (3, 73, 0.4)], 86)
redoble(E['oQuedas'] + 0.3, E['sospechoso'] - 0.02, TIM, 38, 30, 88, 16, 28)
callar(E['sospechoso'] - 0.03, [CUE])
u = firma(E['sospechoso'], 'pregunta', 55, 0.13, 108, 0.42)
for i, g in enumerate((43, 46, 49)):
	n(E['sospechoso'] + i * 0.13, 0.11 if i < 2 else 0.4, MET, g + 12, 90)
	n(E['sospechoso'] + i * 0.13, 0.11 if i < 2 else 0.4, BAJ, g, 104)
golpe(u, [37], [61, 64, 67, 70], 106, 0.34, PLATO, 80)

# ======== 18 · ¡mi corona! … y vuelve a empezar (58.0 – 58.9) ========
t = E['c18']
callar(t - 0.02, [VIB, MET, CLA, FAG])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 60)
juntas(t + 0.01, E['coronaP'] - t - 0.03, CUE, [70, 73, 76], 86)
rampa(t + 0.02, E['coronaP'] - 0.03, CUE, 60, 112)
q = E['coronaP']
golpe(q, [36], [60, 64, 67, 70], 104, 0.12, SPLASH, 84)
desliza(q, 0.34, FLA, 79, 92, 0, 9)
cc(q, CUE, 11, 70)
juntas(q + 0.02, FIN - q - 0.06, CUE, [61, 64, 67, 70, 73], 88)
rampa(q + 0.05, FIN - 0.05, CUE, 70, 122)
redoble(q + 0.14, FIN - 0.03, TIM, 43, 40, 104, 18, 32)
redoble(q + 0.14, FIN - 0.03, BAT, CAJA, 24, 90, 18, 32)
escala(E['vuelve'], FIN - 0.02, PIZ, [43, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79], 74, 108, 0.05, 0.9)
callar(FIN - 0.02, [CUE, FLA])

tocar(SALE, FIN)
