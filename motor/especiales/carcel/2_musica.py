"""Música original de "Memo, parte 2: el escape imposible".
Un blues de cárcel (contrabajo, armónica, escobillas y un martillazo de fierro en el 2 y en el 4) que se disfraza en cada lugar:
de puntillas en la celda, country en el camión, marcha con samba para los gansos, acordeón en el mar, tambor de acero en la playa y cajita de música de noche.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.
Cada "Paso" de Memo suena con la misma idea de cinco notas que suben; cada punto de la cárcel, con la misma tonadita de ganso, un poquito más aguda.
El final lleva de vuelta al principio, para que el video se repita sin que se note el corte.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/carcel/
"""
import json, os, random, subprocess
import mido
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SALE = os.path.abspath(os.path.join(AQUI, '../../public/reel/carcel'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs')], capture_output=True, text=True, check=True).stdout)
PIES = E['pisadas']
FIN = E['fin']
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 48000
TPS = 1920
EV = []
FIERROS = []  # martillazos en los rieles: se fabrican aquí mismo y se suman al final
azar = random.Random(77)

BAJ, PIZ, ARM, GTR, CLA, CUE, GLK, MET, TRO, BAT, FAG, MAR, TIM, TRE, XIL, TUB = range(16)
PROGRAMA = {BAJ: 32, PIZ: 45, ARM: 22, GTR: 25, CLA: 71, CUE: 48, GLK: 9, MET: 61, TRO: 59, FAG: 70, MAR: 12, TIM: 47, TRE: 44, XIL: 13, TUB: 58}
VOLUMEN = {BAJ: 118, PIZ: 104, ARM: 84, GTR: 88, CLA: 90, CUE: 78, GLK: 72, MET: 84, TRO: 92, BAT: 98, FAG: 98, MAR: 98, TIM: 106, TRE: 82, XIL: 88, TUB: 100}
ECO = {BAJ: 10, PIZ: 42, ARM: 48, GTR: 30, CLA: 44, CUE: 64, GLK: 70, MET: 46, TRO: 44, BAT: 24, FAG: 34, MAR: 38, TIM: 52, TRE: 60, XIL: 40, TUB: 34}
LADO = {BAJ: 62, PIZ: 48, ARM: 78, GTR: 42, CLA: 54, CUE: 60, GLK: 88, MET: 72, TRO: 74, FAG: 50, MAR: 80, TIM: 64, TRE: 60, XIL: 84, TUB: 58}
BOMBO, ARO, CAJA, PALMA, HH, HHPIE, HHAB, PLATO, RIDE, CENCERRO, SPLASH, BLOQUE_A, BLOQUE_B, TRIANG, MARACA, AGOGO_A, AGOGO_B, PITO, PITO_L = 36, 37, 38, 39, 42, 44, 46, 49, 51, 56, 55, 76, 77, 81, 70, 67, 68, 71, 72
TOMES = (41, 43, 45, 47, 48, 50)


def n(t, d, ch, nota, v, suelto=0.0):
	"""una nota: segundo, duración, instrumento, altura, fuerza"""
	if d <= 0.005 or t < 0:
		return
	t += azar.uniform(-suelto, suelto)
	EV.append((max(0, t), 1, ('on', ch, int(nota), max(1, min(127, int(v))))))
	EV.append((max(0, t) + d, 0, ('off', ch, int(nota))))


def cc(t, ch, c, v):
	EV.append((max(0, t), 0.5, ('cc', ch, c, max(0, min(127, int(round(v)))))))


def cambia(t, ch, programa):
	EV.append((max(0, t), 0.3, ('pc', ch, programa)))


def rampa(t0, t1, ch, v0, v1, c=11, pasos=20):
	for i in range(pasos + 1):
		cc(t0 + (t1 - t0) * i / pasos, ch, c, v0 + (v1 - v0) * i / pasos)


def tono(t, ch, semitonos):
	"""dobla la altura; cada instrumento puede bajar o subir hasta 12 semitonos"""
	EV.append((max(0, t), 0.4, ('pb', ch, int(max(-8191, min(8191, semitonos / 12 * 8191))))))


def desliza(t, d, ch, nota, v, de, a, quieto=0.0, tiembla=0.0):
	"""nota que resbala de una altura a otra (como sirena o como llanto)"""
	pasos = max(6, int(d / 0.012))
	for i in range(pasos + 1):
		k = i / pasos
		q = max(0.0, (k - quieto) / (1 - quieto))
		tono(t + d * k, ch, de + (a - de) * q + tiembla * np.sin(d * k * 38) * min(1, k * 4))
	n(t + 0.001, d, ch, nota, v)
	tono(t + d + 0.03, ch, 0)


def callar(t, chs):
	for c in chs:
		cc(t, c, 123, 0)


def juntas(t, d, ch, notas, v, suelto=0.0):
	for x in notas:
		n(t, d, ch, x, v, suelto)


def escala(t0, t1, ch, notas, v0, v1, d=0.12, curva=1.0):
	m = len(notas)
	for i, x in enumerate(notas):
		k = i / max(1, m - 1)
		n(t0 + (t1 - t0) * k ** curva, d, ch, x, v0 + (v1 - v0) * k)


def redoble(t0, t1, ch, nota, v0, v1, r0=14, r1=28):
	t = t0
	while t < t1:
		k = (t - t0) / (t1 - t0)
		n(t, 0.06, ch, nota, v0 + (v1 - v0) * k)
		t += 1 / (r0 + (r1 - r0) * k)


def canta(t0, b, ch, notas, v, mas=0, suelto=0.004):
	"""melodía en pulsos: (pulso, altura, duración en pulsos)"""
	for q, x, d in notas:
		n(t0 + q * b, d * b, ch, x + mas, v + (6 if q % 1 == 0 else 0), suelto)


def camina(t0, b, notas, v=92, brincos=True):
	"""contrabajo caminando, una nota por pulso y un brinquito de vez en cuando"""
	for i, x in enumerate(notas):
		n(t0 + i * b, b * 0.9, BAJ, x, v + (6 if i % 4 == 0 else 0), 0.004)
		if brincos and i % 2 == 1:
			n(t0 + (i + 0.67) * b, b * 0.24, BAJ, x, v - 28)


def cadena(t0, b, pulsos, nivel=1.0, desde=0):
	"""el paso de la cárcel: escobillas, bombo en el 1 y martillazo de fierro en el 2 y en el 4"""
	for i in range(pulsos):
		t, k = t0 + i * b, (i + desde) % 4
		n(t, 0.1, BAT, HHPIE if k % 2 else BOMBO, (52 if k % 2 else 66) * nivel)
		n(t, 0.08, BAT, CAJA, 34 * nivel, 0.003)
		n(t + 0.67 * b, 0.08, BAT, CAJA, 46 * nivel, 0.003)
		if k % 2:
			FIERROS.append((t, 0.95 * nivel, k // 2))


ACORDE = {  # sin la raíz, que la toca el contrabajo
	'Gm': [58, 62, 65, 69], 'Gm6': [58, 62, 64, 69], 'Bb': [58, 62, 65, 67], 'C7': [58, 64, 67, 70], 'D7': [60, 65, 66, 72], 'Dbdim': [58, 61, 64, 67], 'G': [59, 62, 67, 71],
}


def acomp(t, acorde, v=54, d=0.14):
	juntas(t, d, GTR, ACORDE[acorde], v, 0.005)


# el tema de Memo preso (ocho pulsos con brinquito)
TEMA = [(0, 67, 0.55), (0.67, 70, 0.3), (1, 72, 0.85), (2, 73, 0.55), (2.67, 72, 0.3), (3, 70, 0.55), (3.67, 67, 0.3), (4, 67, 0.9), (5.67, 65, 0.3), (6, 67, 0.55), (6.67, 62, 0.3), (7, 65, 0.55), (7.67, 66, 0.3)]


def plan(tiempos, raiz, quien, v=88, d=0.11):
	"""¡Memo tiene un plan! cinco notas que suben, una en cada tiempo que le den"""
	for i, (t, x) in enumerate(zip(tiempos, (0, 2, 3, 5, 6, 7, 8, 9))):
		for ch, o, f in quien:
			n(t, d, ch, raiz + x + o, v + f + 3 * i)


def tachan(t, notas, v=78, grave=None):
	"""¡tachán! se descubre el plan, con brillitos"""
	juntas(t, 0.34, PIZ, notas, v + 14)
	juntas(t, 0.42, CUE, notas, v - 6)
	escala(t, t + 0.2, GLK, [x + 12 for x in notas] + [notas[-1] + 24], v - 14, v + 4, 0.3)
	n(t, 0.3, BAT, TRIANG, v - 4)
	if grave:
		n(t, 0.34, BAJ, grave, v + 16)


def banda(t, graves, acorde, v=108, d=0.36, plato=PLATO, fuerte=100, arriba=0):
	"""toda la banda junta"""
	c = [x + arriba for x in acorde]
	juntas(t, d * 0.85, MET, c, v - 6)
	juntas(t, d * 0.6, PIZ, c, v)
	juntas(t, d * 0.7, XIL, [x + 12 for x in c[-2:]], v - 14)
	for g in graves:
		n(t, d, BAJ, g + 12 if g < 34 else g, v)
		n(t, d, TUB, g, v - 4)
	n(t, 0.9, TIM, graves[0] + 12 if graves[0] < 38 else graves[0], v + 6)
	n(t, 0.12, BAT, BOMBO, v + 6)
	n(t, 0.1, BAT, CAJA, v - 26)
	if plato:
		n(t, 0.2, BAT, plato, fuerte)


def punto(t, k, suave=0):
	"""¡punto para la cárcel! dos graznidos y un salto, siempre igual pero medio tono más arriba"""
	cambia(t - 0.03, CLA, 68)  # oboe: lo más parecido a un ganso
	for q, x, d in ((0, 70, 0.075), (0.105, 70, 0.075), (0.21, 75, 0.27)):
		n(t + q, d, CLA, x + k, 104 - suave)
		n(t + q, d, TRO, x + k, 84 - suave)
		n(t + q, d, GLK, x + 12 + k, 70 - suave // 2)
		n(t + q, 0.08, BAT, CENCERRO, 62 - suave)
	juntas(t + 0.21, 0.24, MET, [63 + k, 67 + k, 70 + k], 76 - suave)
	juntas(t + 0.21, 0.2, PIZ, [63 + k, 67 + k, 70 + k], 86 - suave)
	n(t + 0.21, 0.26, BAJ, 39 + k, 92 - suave)
	n(t + 0.21, 0.26, TUB, 39 + k, 70 - suave)
	n(t + 0.21, 0.14, BAT, SPLASH, 58 - suave)
	cambia(t + 0.62, CLA, 71)


for c in range(16):
	if c != BAT:
		cc(0, c, 11, 118)
		for a, b in ((101, 0), (100, 0), (6, 12), (38, 0)):  # se puede doblar hasta una octava
			cc(0, c, a, b)

# ======== 1 · gancho (0 – 6.29) ========
cambia(0, BAT, 40)  # escobillas
# sigue bajando por la bufanda (el principio de esta corrida está al final del video)
n(0.0, 0.42, BAJ, 43, 104)
n(0.0, 0.3, TUB, 31, 84)
n(0.0, 0.12, BAT, BOMBO, 96)
juntas(0.0, 0.16, PIZ, [55, 58, 62, 64], 88)
escala(0.045, 0.44, XIL, [79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69, 68, 67], 78, 92, 0.05)
escala(0.045, 0.44, PIZ, [67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55], 74, 90, 0.05)
desliza(0.02, 0.44, ARM, 79, 84, 0, -12)
t = E['escape'] + 0.09  # ¡escapé!
for q, x, d in ((0, 67, 0.09), (0.12, 71, 0.09), (0.24, 74, 0.09), (0.36, 79, 0.22)):
	n(t + q, d, TRO, x, 88 + 40 * q)
	n(t + q, d, PIZ, x, 80 + 40 * q)
	n(t + q, 0.06, BAT, CAJA, 50 + 60 * q)
juntas(t + 0.36, 0.2, MET, [59, 62, 67], 82)
n(t + 0.36, 0.2, BAJ, 43, 96)
# ¡zas! lo agarra la luz
t = E['luz']
callar(t - 0.015, [TRO, MET, PIZ, BAJ])
banda(t, [37], [55, 58, 61, 64], 114, 0.4, PLATO, 94)
cc(t, TRE, 11, 104)
juntas(t + 0.03, E['jala'] - t - 0.06, TRE, [67, 70, 73, 76], 84)
rampa(t + 0.05, E['oiga'] + 0.1, TRE, 104, 54)
rampa(1.95, E['jala'] - 0.04, TRE, 54, 118)
for t, x, d in ((E['oiga'], 50, 0.2), (E['oiga'] + 0.27, 49, 0.2), (E['esa'], 48, 0.13), (E['esa'] + 0.15, 47, 0.13), (E['esa'] + 0.29, 46, 0.13)):  # el regaño de Don Chucho
	n(t, d, FAG, x, 90)
	n(t, d, TUB, x - 12, 66)
	n(t, 0.12, PIZ, x + 12, 70)
# ¡boing! para arriba… y se desenrolla
t = E['jala']
callar(t - 0.01, [TRE, FAG, TUB])
cc(t, TRE, 11, 118)
escala(t - 0.01, t + 0.2, PIZ, [43, 50, 55, 58, 62, 67, 70, 74, 79], 98, 112, 0.08)
escala(t + 0.02, t + 0.22, XIL, [67, 70, 74, 79, 82, 86], 84, 100, 0.06)
n(t + 0.22, 0.3, GLK, 91, 80)
n(t, 0.1, BAT, BOMBO, 100)
escala(t + 0.34, E['hoy'] - 0.06, CLA, [86, 85, 84, 82, 81, 79, 77, 75, 74, 73], 76, 60, 0.09, 1.1)
escala(t + 0.34, E['hoy'] - 0.06, MAR, [74, 73, 72, 70, 69, 67, 65, 63, 62, 61], 64, 50, 0.09, 1.1)
# Goyo: entra el paso de la cárcel
b = (E['imposible'] - E['hoy']) / 4
camina(E['hoy'], b, [43, 46, 48, 49], 98)
cadena(E['hoy'], b, 4)
for i, a in enumerate(('Gm6', 'Gm6', 'C7', 'C7')):
	acomp(E['hoy'] + (i + 0.67) * b, a, 56)
t = E['imposible'] + 0.02  # sello
banda(t, [38], ACORDE['D7'], 106, 0.24, SPLASH, 88)
b = (E['c2'] - E['imposible']) / 3
camina(E['imposible'] + b, b, [48, 46], 92)
cadena(E['imposible'] + b, b, 2, 0.9, 1)
canta(E['imposible'] + 0.67 * b, b * 0.8, ARM, [(0, 70, 0.3), (0.42, 72, 0.7), (1.25, 73, 0.3), (1.67, 72, 0.3), (2.1, 70, 0.3), (2.5, 67, 0.5)], 74)
escala(E['mira'] + 0.05, E['c2'] - 0.02, GLK, [67, 70, 74, 79, 82, 86, 91], 40, 74, 0.4)
escala(E['mira'] + 0.05, E['c2'] - 0.02, PIZ, [55, 58, 62, 67, 70, 74, 79], 50, 84, 0.12)

# ======== 2 · el muñeco (6.29 – 15.65) ========
cambia(E['c2'] - 0.05, BAT, 0)
dt = (E['muneco'] - E['paso1']) / 6
tp = [E['paso1'] + 0.02 + dt * i for i in range(6)]
plan(tp, 55, ((PIZ, 0, 4), (FAG, -12, -14), (MAR, 12, -30)))
for i, t in enumerate(tp):
	n(t, 0.05, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 46)
	n(t, 0.14, BAJ, (43, 43, 46, 46, 49, 49)[i], 78)
tachan(E['muneco'], [67, 71, 74, 79], 80, 43)
b = (E['jiji'] - E['muneco']) / 3  # qué orgulloso está
for i, x in enumerate((43, 50, 43)):
	if i:
		n(E['muneco'] + i * b, b * 0.7, BAJ, x, 84)
	juntas(E['muneco'] + (i + 0.5) * b, 0.09, PIZ, [67, 71], 58)
	n(E['muneco'] + (i + 0.5) * b, 0.05, BAT, HH, 40)
canta(E['muneco'], b, CLA, [(1, 74, 0.3), (1.33, 76, 0.3), (1.67, 74, 0.3), (2, 79, 0.45), (2.5, 78, 0.4)], 58)
for i, t in enumerate((E['jiji'], E['jiji'] + 0.12, E['jiji'] + 0.24, E['jiji'] + 0.36)):  # jijiji
	n(t, 0.06, CLA, 83 - 4 * (i % 2), 70)
	n(t, 0.06, FAG, 59 - 4 * (i % 2), 64)
for i, t in enumerate(PIES['huyeCelda']):
	n(t, 0.06, XIL, 79 + (0, 2, 3, 5, 7)[i], 74 + 4 * i)
	n(t, 0.04, BAT, BLOQUE_A, 50 + 4 * i)
# la Directora: uno… dos…
for t, g in ((E['uno'], 31), (E['dos'], 32)):
	juntas(t, 0.24, MET, [g + 12, g + 19, g + 24], 80)
	n(t, 0.3, TUB, g, 96)
	n(t, 0.5, TIM, g + 12, 88)
	n(t, 0.1, BAT, BOMBO, 88)
	n(t, 0.1, BAT, CAJA, 70)
	n(t - 0.07, 0.05, BAT, CAJA, 34)
for i, t in enumerate(PIES['rejas'][4:]):
	n(t, 0.09, PIZ, 56 + i, 66)
	n(t, 0.07, FAG, 44 + i, 58)
cc(E['dos'] + 0.1, TRE, 11, 40)
juntas(E['dos'] + 0.12, E['cabeza'] - E['dos'] - 0.14, TRE, [67, 68, 74], 84)
rampa(E['dos'] + 0.12, E['cabeza'] - 0.03, TRE, 40, 120)
redoble(E['dos'] + 0.25, E['cabeza'] - 0.03, TIM, 43, 20, 78, 14, 24)
callar(E['cabeza'] - 0.01, [TRE, TIM])
# se cae la cabeza… ploc
escala(E['cabeza'], E['cabeza'] + 0.25, MAR, [84, 82, 79, 77, 74, 72, 69, 67, 64, 62], 92, 104, 0.05, 0.8)
t = E['cabeza'] + 0.3
n(t, 0.1, BAT, BLOQUE_B, 104)
n(t, 0.12, BAT, BOMBO, 84)
n(t, 0.2, PIZ, 43, 100)
n(t, 0.2, TUB, 31, 84)
t = E['almohada'] + 0.02  # ¿¡una almohada!?
desliza(t, 0.42, TRO, 74, 92, -5, 0, 0.0)
juntas(t, 0.1, PIZ, [55, 61, 64], 88)
for q, x in ((0.52, 51), (0.72, 45)):  # ups
	n(t + q, 0.15, FAG, x, 92)
	n(t + q, 0.15, TUB, x - 12, 76)
	n(t + q, 0.08, PIZ, x + 12, 70)
# Goyo: tarde
b = (E['todos'] - E['tarde']) / 2
camina(E['tarde'], b, [43, 46], 98)
cadena(E['tarde'], b, 2)
acomp(E['tarde'] + 0.67 * b, 'Gm6', 56)
acomp(E['tarde'] + 1.67 * b, 'C7', 56)
escala(E['todos'] - 0.12, E['cuenta'][0] - 0.02, XIL, [62, 65, 67, 70, 74, 77, 79], 64, 96, 0.05)
# el reloj da la vuelta al día mientras los cuentan cinco veces
t, i = E['cuenta'][0], 0
while t < E['dia'] - 0.05:
	n(t, 0.04, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 46)
	n(t, 0.05, MAR, 86 if i % 2 else 81, 44)
	t += 0.118
	i += 1
for i, t in enumerate(E['cuenta']):
	banda(t, [31 + i], [55 + i, 58 + i, 62 + i], 92 + 5 * i, 0.17, SPLASH if i == 4 else None, 80)
punto(E['dia'], 0)

# ======== 3 · la ropa sucia (15.65 – 24.77) ========
cambia(E['c3'] - 0.03, BAT, 40)
cambia(E['c3'] - 0.03, GTR, 105)  # banjo
b = (E['frena'] - E['paso2']) / 5
RUEDA = (60, 64, 67, 72, 64, 67, 76, 67)
for i in range(5):  # el camión va traqueteando
	t = E['paso2'] + i * b
	n(t, b * 0.45, BAJ, (36, 43, 36, 43, 41)[i], 96)
	n(t, 0.1, BAT, BOMBO, 74)
	for k in range(4):
		x = RUEDA[(i * 4 + k) % 8] + (5 if i == 4 else 0)
		n(t + k * b / 4, 0.12, GTR, x, 74 if k in (0, 3) else 58, 0.003)
		n(t + k * b / 4, 0.05, BAT, CAJA, (30, 26, 62, 30)[k], 0.002)
	juntas(t + b / 2, 0.08, PIZ, [64, 67, 72] if i < 4 else [65, 69, 72], 52)
plan([E['paso2'] + 0.02 + i * b / 2 for i in range(5)], 72, ((ARM, 0, -6),), 84, 0.17)
n(E['paso2'] + 0.02 + 2.5 * b, 0.42, ARM, 79, 92)
canta(E['paso2'] + 3 * b, b, ARM, [(0.5, 76, 0.4), (1, 77, 0.45)], 78)
desliza(E['sucia'] + 0.0, 0.26, FAG, 53, 98, 0, -7)  # ¡fuchi!
# ¡frenón!
t = E['frena']
callar(t, [GTR, ARM, BAJ])
escala(t, E['para'] - 0.03, PIZ, [79, 77, 76, 74, 72, 71, 69, 67, 65, 64, 62, 60, 59, 57, 55, 53, 52, 50], 72, 100, 0.05, 1.2)
cc(t, CUE, 11, 116)
for x in (72, 76, 79):
	n(t, E['para'] - t - 0.02, CUE, x, 78)
for i in range(31):
	tono(t + (E['para'] - t) * i / 30, CUE, -10 * (i / 30) ** 1.4)
tono(E['para'] + 0.2, CUE, 0)
banda(E['para'], [36], [60, 63, 66], 110, 0.16, SPLASH, 90)
for i, t in enumerate(PIES['latido']):  # llega la Inge Latido
	n(t, 0.07, MAR, (72, 74, 76, 79)[i % 4], 66)
for q, x in ((0.2, 76), (0.34, 75), (0.48, 76)):  # ¿mmm?
	n(E['shh'] + q, 0.1, CLA, x, 50)
# el corazón es el tambor
for i, t in enumerate(E['late']):
	if E['salta'] < t < E['atrapa'] - 0.1:
		continue
	v = 66 + 4 * i
	for q, f in ((0, 0), (0.156, -16)):
		n(t + q, 0.14, BAT, BOMBO, v + 14 + f)
		n(t + q, 0.2, TIM, 38 if t < E['aparato'] else 33, v + f)
cc(E['oigo'] - 0.03, TRE, 11, 34)
juntas(E['oigo'], E['salta'] - E['oigo'] - 0.05, TRE, [69, 72], 80)
rampa(E['oigo'], E['salta'] - 0.06, TRE, 34, 112)
escala(E['corazon'], E['corazon'] + 0.16, GLK, [72, 76, 79, 84], 56, 78, 0.35)  # ¡un corazón!
t = E['salta']  # ¡se le sale!
callar(t - 0.02, [TRE])
escala(t - 0.01, t + 0.17, PIZ, [48, 55, 60, 64, 67, 72, 76, 79, 84], 94, 112, 0.07)
escala(t + 0.02, t + 0.19, XIL, [72, 76, 79, 84, 88], 80, 98, 0.05)
n(t, 0.1, BAT, SPLASH, 78)
for i, (q, ch, x) in enumerate(((0.32, CLA, 79), (0.46, FAG, 50), (0.6, CLA, 80), (0.74, FAG, 49), (0.88, CLA, 81))):  # discuten él y su corazón
	n(t + q, 0.09, ch, x, 82)
	n(t + q, 0.05, BAT, BLOQUE_A if ch == CLA else BLOQUE_B, 44)
t = E['atrapa']
juntas(t, 0.1, PIZ, [48, 55], 96)
n(t, 0.14, TUB, 36, 88)
n(t, 0.08, BAT, BLOQUE_B, 88)
# el aparato: el latido manda y todo va subiendo
cambia(E['aparato'] - 0.1, BAT, 0)
t0 = [t for t in E['late'] if t > E['aparato']][0]
OCTAVO = E['ritmo'] / 2
for i, x in enumerate((45, 45, 48, 45, 50, 45, 51, 52)):
	t = t0 + i * OCTAVO
	if t > E['camion'] - 0.06:
		break
	n(t, OCTAVO * 0.62, BAJ, x, 98)
	n(t, OCTAVO * 0.5, FAG, x, 70)
	n(t + OCTAVO / 2, 0.06, MAR, x + 24, 56)
	for k in range(2):
		n(t + k * OCTAVO / 2, 0.04, BAT, HH, 58 if k == 0 else 38)
	if i % 2 == 1:
		n(t, 0.06, BAT, ARO, 74)
for i, ac in enumerate(([69, 72, 76], [70, 73, 77], [71, 74, 78], [72, 75, 79])):
	t = t0 + i * E['ritmo']
	juntas(t, min(E['ritmo'], E['camion'] - t) - 0.03, TRE, ac, 78)
cc(t0 - 0.02, TRE, 11, 40)
rampa(t0, E['camion'] - 0.03, TRE, 40, 122)
redoble(E['traves'], E['camion'] - 0.02, BAT, CAJA, 22, 84, 14, 26)
callar(E['camion'] - 0.01, [TRE])
banda(E['camion'], [33], [57, 63, 67, 69], 102, 0.14, PLATO, 70)  # ¡lo encontró!
punto(E['camion'] + 0.05, 1)

# ======== 4 · los gansos (24.77 – 33.58) ========
cambia(E['c4'] - 0.03, GTR, 25)
for i, (t, x) in enumerate(zip(PIES['puntas'], (52, 54, 55, 57, 58, 59))):  # el plan, de puntillas
	n(t, 0.12, PIZ, x + 12, 92 + 2 * i)
	n(t, 0.1, FAG, x, 76)
	n(t, 0.14, BAJ, x - 12, 74)
	n(t, 0.05, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 44)
	if i < 5:
		n((t + PIES['puntas'][i + 1]) / 2, 0.05, CLA, x + 24, 48)
tachan(E['perros'], [62, 66, 69, 74], 82, 38)
t = E['lanza']  # vuela el hueso
desliza(t, E['honk'] - t - 0.04, CLA, 81, 74, 0, 9)
escala(t + 0.02, E['honk'] - 0.05, XIL, [74, 78, 81, 86, 90, 93, 90, 86], 60, 84, 0.05)
callar(E['honk'] - 0.02, [CLA, XIL, CUE, PIZ, BAJ])
# ¡HONK! … silencio … glup
n(E['honk'] + 0.33, 0.13, FAG, 41, 84)
n(E['honk'] + 0.33, 0.1, BAT, BLOQUE_B, 60)
for t, g in ((E['no'], 31), (E['hay'], 32)):  # no… hay…
	n(t, 0.26, TUB, g, 100)
	n(t, 0.26, BAJ, g + 12, 98)
	n(t, 0.5, TIM, g + 12, 88)
	juntas(t, 0.12, PIZ, [g + 24, g + 31], 72)
redoble(E['hay'] + 0.05, E['gansos'] - 0.01, TIM, 44, 40, 100, 22, 30)
t = E['gansos']  # ¡GANSOS!
banda(t, [37], [55, 58, 61, 64], 118, 0.46, PLATO, 100)
cc(t, TRE, 11, 112)
juntas(t + 0.04, E['marcha'] - t - 0.1, TRE, [67, 70, 73, 76], 88)
rampa(t + 0.2, E['marcha'] - 0.08, TRE, 112, 56)
for i, s in enumerate(E['saltos']):  # caen uno por uno
	n(s + 0.36, 0.06, XIL, 76 + i * 3, 84 + 3 * i)
	n(s + 0.36, 0.06, BAT, TOMES[i], 76)
# la marcha de los gansos… en Brasil
cambia(E['marcha'] - 0.2, TRO, 72)  # flautín
callar(E['marcha'] - 0.02, [TRE])
p = E['pasoGanso']
n(E['marcha'] - 0.16, 0.06, BAT, PITO, 76)
n(E['marcha'] - 0.08, 0.06, BAT, PITO, 76)
n(E['marcha'], 0.2, BAT, PITO_L, 72)
for i in range(5):
	t = E['marcha'] + i * p
	n(t, p * 0.55, TUB, (34, 29, 34, 29, 34)[i], 100)
	n(t, p * 0.55, BAJ, (46, 41, 46, 41, 46)[i], 88)
	n(t, 0.12, BAT, BOMBO, 92)
	for k in range(4):
		q = t + k * p / 4
		if q > E['alto'] - 0.04:
			break
		n(q, 0.05, BAT, CAJA, (74, 32, 34, 70)[k] if i % 2 == 0 else (34, 66, 32, 68)[k])
		n(q, 0.04, BAT, MARACA, 48 if k % 2 == 0 else 32)
	for k, a in enumerate(((AGOGO_A, None), (AGOGO_A, AGOGO_B), (None, AGOGO_B), (AGOGO_A, None), (AGOGO_B, None))[i]):
		if a:
			n(t + k * p / 2, 0.08, BAT, a, 60)
	juntas(t + p / 2, 0.08, PIZ, [58, 62, 65] if i % 2 == 0 else [57, 60, 63], 62)
canta(E['marcha'], p, TRO, [(0, 82, 0.4), (0.5, 86, 0.22), (0.75, 86, 0.22), (1, 89, 0.42), (1.5, 87, 0.42), (2, 86, 0.22), (2.25, 84, 0.22), (2.5, 82, 0.42), (3, 81, 0.42), (3.5, 84, 0.42), (4, 82, 0.6)], 74)
# el sargento se voltea: ¿tú quién eres?
t = E['alto']
callar(t, [TRO, TUB, BAJ, PIZ])
n(t + 0.02, 0.16, FAG, 46, 96)
n(t + 0.2, 0.26, FAG, 45, 96)
n(t + 0.02, 0.16, TUB, 34, 84)
n(t + 0.2, 0.26, TUB, 33, 84)
cc(t + 0.2, TRE, 11, 36)
juntas(t + 0.22, E['huye'] - t - 0.25, TRE, [73, 74], 88)
rampa(t + 0.22, E['huye'] - 0.04, TRE, 36, 122)
callar(E['huye'] - 0.01, [TRE])
# ¡a correr! un paso, un pulso
cambia(E['huye'] - 0.1, TRO, 56)
g = PIES['corre'][1] - PIES['corre'][0]
t0 = PIES['corre'][0] - g
n(E['huye'], 0.1, BAT, PLATO, 84)
LOCA = (74, 77, 81, 77, 76, 79, 82, 79, 77, 81, 86, 85)
for i in range(6):
	t = t0 + i * g
	n(t, g * 0.45, BAJ, (38, 45)[i % 2], 100)
	n(t, g * 0.4, TUB, (38, 33)[i % 2], 88)
	n(t, 0.07, BAT, BOMBO, 84)
	n(t + g / 2, 0.06, BAT, CAJA, 78)
	juntas(t + g / 2, 0.06, PIZ, [62, 65, 69] if i % 4 < 2 else [61, 64, 69], 74)
	for k in range(2):
		if t + k * g / 2 < E['tira'] - 0.05:
			n(t + k * g / 2, 0.07, XIL, LOCA[i * 2 + k], 92)
			n(t + k * g / 2, 0.07, CLA, LOCA[i * 2 + k], 76)
callar(E['tira'] - 0.01, [BAJ, TUB, XIL, CLA])
t = E['tira']  # ¡ñac!
n(t, 0.08, XIL, 96, 112)
n(t, 0.08, PIZ, 84, 110)
n(t, 0.08, BAT, BLOQUE_A, 104)
n(t, 0.1, BAT, SPLASH, 88)
punto(E['puntos'][2], 2)
for i, t in enumerate(PIES['corre'][6:]):  # se va cojeando
	n(t, 0.06, BAT, BOMBO, 70)
	n(t + g / 2, 0.05, BAT, CAJA, 56)
	n(t, 0.09, TUB, (38, 37, 36)[i % 3], 78)

# ======== 5 · el mar (33.58 – 40.15) ========
cambia(E['c5'] - 0.04, ARM, 21)  # acordeón
b = (E['nadando'] - E['paso4']) / 2
juntas(E['c5'] + 0.02, 0.2, ARM, [62, 66, 69], 70)
n(E['c5'] + 0.02, 0.22, TUB, 38, 80)
for i in range(2):  # canción de marineros: un, dos, tres
	t = E['paso4'] + i * b
	n(t, b * 0.5, TUB, (38, 33)[i], 96)
	n(t, b * 0.5, BAJ, (38, 45)[i], 84)
	n(t, 0.1, BAT, BOMBO, 84)
	for k in (1, 2):
		juntas(t + k * b / 3, b * 0.22, ARM, [66, 69, 74] if i == 0 else [64, 67, 73], 62)
		n(t + k * b / 3, 0.05, BAT, HH, 46)
plan([E['paso4'] + b / 3 * k for k in (0, 1, 2, 3, 4, 5)], 74, ((ARM, 0, 4), (MAR, 0, -16)), 82, 0.12)
t = E['nadando']  # se agacha… ¡y brinca!
juntas(t, E['brinca'] - t - 0.02, ARM, [69, 74, 78, 81], 78)
redoble(t, E['brinca'] - 0.01, TIM, 45, 36, 92, 18, 26)
escala(E['brinca'], E['brinca'] + 0.2, XIL, [74, 78, 81, 86, 90, 93], 84, 96, 0.05)
desliza(E['brinca'] + 0.2, E['splash'] - E['brinca'] - 0.22, CLA, 86, 86, 0, -12)
t = E['splash']
callar(t - 0.01, [ARM, CLA])
n(t, 0.2, BAT, PLATO, 104)
n(t, 0.14, BAT, BOMBO, 110)
n(t, 1.0, TIM, 38, 108)
juntas(t, 0.2, MET, [50, 57, 62], 84)
n(t, 0.3, TUB, 26, 96)
t = E['frio']  # brrrr
cc(t - 0.02, TRE, 11, 96)
juntas(t, E['alcatraz'] - t - 0.04, TRE, [88, 89], 76)
for i in range(10):
	n(t + i * 0.048, 0.04, XIL, 96 - (i % 2), 66 - 2 * i)
	n(t + i * 0.048, 0.04, BAT, MARACA, 48)
for q, x in ((0, 100), (0.14, 95), (0.3, 98)):
	n(t + q, 0.4, GLK, x, 60)
callar(E['alcatraz'] - 0.02, [TRE])
# Alcatraz: la misma canción, pero de leyenda
b = E['intentaron'] - E['alcatraz']
cc(E['alcatraz'] - 0.02, CUE, 11, 84)
for i, (gr, ac) in enumerate(((38, [62, 65, 69]), (38, [62, 65, 69, 74]), (34, [62, 65, 70, 74]), (33, [61, 64, 67, 73]))):
	t = E['alcatraz'] + i * b
	n(t, b * 0.8, TUB, gr, 88)
	n(t, b * 0.8, BAJ, gr if gr > 35 else gr + 12, 84)
	n(t, 0.12, BAT, BOMBO, 80)
	n(t, 0.6, TIM, gr + (0 if gr > 36 else 12), 62)
	juntas(t, b * 0.96, CUE, ac, 66)
	for k in (1, 2):
		juntas(t + k * b / 3, b * 0.2, ARM, ac[-3:], 56)
t1, t2 = E['intentaron'] + 0.1, E['seis'] + 0.22  # suben las cabecitas, sube la escala
for j, x in enumerate((62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81)):
	k = np.arccos(1 - 2 * (j + 1) / 12) / np.pi
	n(t1 + k * (t2 - t1), 0.12, MAR, x, 70 + 3 * j)
	n(t1 + k * (t2 - t1), 0.08, XIL, x, 46 + 3 * j)
n(t2, 0.5, GLK, 93, 78)
n(t2, 0.2, BAT, TRIANG, 72)
t = E['oficial']  # viene la ola
redoble(t + 0.08, E['nadie'] - 0.02, TIM, 38, 26, 104, 16, 28)
callar(t + 0.06, [ARM])
escala(t + 0.1, E['nadie'] - 0.04, CUE, [45, 50, 53, 57, 62, 65, 69, 74, 77], 70, 104, 0.12)
rampa(t + 0.06, E['nadie'] - 0.04, CUE, 70, 120)
banda(E['nadie'], [38], [62, 65, 69, 74], 110, 0.36, PLATO, 98)
escala(E['nadie'] + 0.12, E['logro'] - 0.05, XIL, [86, 84, 81, 79, 77, 74, 72, 69, 67, 65, 62], 76, 52, 0.06)
punto(E['logro'], 3)

# ======== 6 · la playa (40.15 – 45.39) ========
cambia(E['c6'] - 0.04, MAR, 114)  # tambor de acero
cambia(E['c6'] - 0.04, GTR, 27)
cambia(E['c6'] - 0.04, BAJ, 33)
t = E['aterriza']
n(t, 0.12, FAG, 41, 92)
n(t, 0.12, BAT, BOMBO, 92)
n(t, 0.1, PIZ, 53, 84)


def playa(t0, b, pulsos, bajos, acordes, nivel=1.0):
	for i in range(pulsos):
		t = t0 + i * b
		n(t, b * 0.6, BAJ, bajos[i], 98 * nivel)
		n(t, 0.1, BAT, BOMBO, 84 * nivel)
		n(t + b / 2, 0.06, BAT, HHAB if i % 2 else HH, 50 * nivel)
		juntas(t + b / 2, 0.08, GTR, acordes[i], 74 * nivel, 0.003)
		for k in range(4):
			n(t + k * b / 4, 0.04, BAT, MARACA, (44, 28, 50, 30)[k] * nivel)
		if i % 2:
			n(t, 0.06, BAT, PALMA, 66 * nivel)
			n(t, 0.06, BAT, CENCERRO, 40 * nivel)


FA, SIB, DO7 = [65, 69, 72], [65, 70, 74], [64, 67, 70]
b = (E['libre'] - E['aterriza']) / 4
playa(E['aterriza'] + b, b, 3, (41, 46, 48), (FA, SIB, DO7), 0.8)
plan([E['aterriza'] + b * (1 + 0.5 * k) for k in range(6)], 65, ((MAR, 0, -4),), 80, 0.16)
t = E['libre']  # ¡LIBRE!
banda(t, [41], [65, 69, 72, 77], 104, 0.26, PLATO, 92)
b = (E['c6b'] - t) / 2
playa(t, b, 2, (41, 48), (FA, DO7))
canta(t, b, TRO, [(0, 84, 0.4), (0.5, 81, 0.22), (0.75, 84, 0.22), (1, 82, 0.4), (1.5, 79, 0.4)], 88)
canta(t, b, MAR, [(0, 77, 0.3), (0.25, 81, 0.2), (0.5, 84, 0.3), (0.75, 81, 0.2), (1, 82, 0.3), (1.25, 79, 0.2), (1.5, 76, 0.4)], 86)
b = 1 / 2.7  # cada pulso es un brinquito de los diez Memos
playa(E['c6b'], b, 3, (41, 46, 48), (FA, SIB, DO7), 0.9)
canta(E['c6b'], b, MAR, [(0, 72, 0.3), (0.5, 77, 0.2), (0.75, 77, 0.2), (1, 74, 0.3), (1.5, 77, 0.3), (2, 76, 0.2), (2.25, 72, 0.2), (2.5, 74, 0.2), (2.75, 76, 0.2)], 84)
for i, (t, x) in enumerate(zip(E['jalones'], (77, 76, 74, 72, 74, 76, 77, 79, 81))):  # ¡zum! se van uno por uno y la banda se va quedando sola
	n(t, 0.1, MAR, x, 92 + 2 * i)
	n(t, 0.07, XIL, x + 12, 72 + 3 * i)
	n(t, 0.08, BAT, TOMES[min(5, i * 6 // 9)], 78)
	if i < 6:
		n(t, 0.12, BAJ, (41, 41, 46, 46, 48, 48)[i], 92)
	if i < 4:
		juntas(t + 0.1, 0.06, GTR, FA if i < 2 else SIB, 60)
	if i < 8:
		n(t + 0.1, 0.04, BAT, MARACA, 44)
punto(E['ano'], 4, 10)
escala(E['grito'] + 0.02, E['c7'] - 0.01, XIL, [91, 89, 86, 84, 81, 77, 74, 72], 92, 104, 0.04)

# ======== 7 · el portón (45.39 – 52.13) ========
cambia(E['c7'] - 0.02, BAJ, 32)
cambia(E['c7'] - 0.02, MAR, 12)
for i in range(3):  # ¡sorpresa! la fiesta de despedida
	t = E['c7'] + i * 0.125
	juntas(t, 0.09, ARM, [64, 67, 72, 76], 90)
	n(t, 0.1, TUB, (36, 43, 36)[i], 92)
	n(t, 0.08, TRO, (79, 76, 79)[i], 90)
	n(t, 0.06, BAT, BOMBO if i % 2 == 0 else CAJA, 80)
t = E['cae']  # ¡pum! se acabó la música
callar(t - 0.01, [ARM, TUB, TRO])
banda(t, [36], [60, 61, 66, 67], 116, 0.2, PLATO, 98)
cambia(t + 0.04, TRO, 59)
cc(t + 0.06, ARM, 11, 90)
rampa(t + 0.1, t + 0.8, ARM, 90, 30)
desliza(t + 0.08, 0.72, ARM, 67, 74, 0, -10)  # el acordeón se desinfla
# hoy salías libre
cambia(E['memo'], GLK, 8)
cc(E['hoyLibre'] - 0.1, CUE, 11, 62)
juntas(E['hoyLibre'] - 0.06, 0.62, CUE, [60, 64, 67], 62)
juntas(E['hoyLibre'] + 0.56, 0.5, CUE, [59, 62, 67], 62)
n(E['hoyLibre'] - 0.06, 1.1, BAJ, 48, 64)
for q, x in ((-0.06, 72), (0.12, 76), (0.3, 79), (0.48, 84), (0.7, 83), (0.9, 79)):
	n(E['hoyLibre'] + q, 0.5, GLK, x, 62)
cc(47.6, TRE, 11, 30)
juntas(47.62, E['que'] - 47.62 - 0.03, TRE, [71, 72, 78], 88)
rampa(47.62, E['que'] - 0.04, TRE, 30, 124)
callar(E['que'] - 0.015, [TRE, CUE])
t = E['que']  # ¿¡QUÉ!?
banda(t, [37], [61, 64, 67, 70], 118, 0.44, PLATO, 104)
cc(t, TRE, 11, 112)
juntas(t + 0.04, E['pero'] - t - 0.08, TRE, [73, 76, 79, 82], 90)
rampa(t + 0.25, E['pero'] - 0.06, TRE, 112, 34)
# pero, por escaparte…
cc(E['pero'] - 0.03, CUE, 11, 104)
q = (E['sella'] - E['pero']) / 5
for i, x in enumerate((36, 37, 38, 39, 41)):
	t = E['pero'] + i * q
	for k in (0, 1):
		n(t + k * q / 2, 0.13, FAG, x, 80 + 5 * i)
		n(t + k * q / 2, 0.13, BAJ, x, 84 + 4 * i)
		juntas(t + k * q / 2, 0.11, CUE, [x + 12, x + 15], 66 + 6 * i)
	n(t, 0.4, TIM, x, 60 + 8 * i)
redoble(E['escaparte'] + 0.3, E['sella'] - 0.02, BAT, CAJA, 18, 96, 14, 28)
banda(E['sella'], [31], [59, 62, 65, 68], 114, 0.2, SPLASH, 96)  # sello
# cae la reja
t = E['reja']
cambia(t - 0.2, GLK, 14)
n(t, 1.3, GLK, 60, 96)
banda(t, [36], [60, 63, 67, 72], 122, 0.62, PLATO, 112)
n(t + 0.01, 1.2, TIM, 36, 118)
# llora con violín
cambia(t + 0.1, TRE, 40)
cc(t + 0.12, TRE, 11, 112)
LLORA = ((E['buaa'], 0.3, 79, -2), (E['buaa'] + 0.33, 0.26, 77, -2), (E['buaa'] + 0.62, 0.26, 75, -2), (E['buaa'] + 0.92, 0.5, 74, -4), (E['buaa'] + 1.5, 0.3, 75, -2), (E['buaa'] + 1.83, 0.3, 74, -3), (E['buaa'] + 2.2, 0.55, 70, -3))
for i, (t, d, x, a) in enumerate(LLORA):
	if t + d < E['pica'] - 0.1:
		desliza(t, d, TRE, x, 92 if i < 2 else 66, 0.8, a, 0.25, 0.18)

# ======== 8 · cierre (52.13 – 59.63) ========
cambia(E['c8'], BAT, 40)
cambia(E['c8'], GTR, 25)
cambia(E['c8'], ARM, 22)
cc(E['c8'], ARM, 11, 118)
b = (E['comenta'] - E['final']) / 4
camina(E['final'], b, [43, 46, 48, 49], 98)
cadena(E['final'], b, 4)
for i, a in enumerate(('Gm6', 'Gm6', 'C7', 'C7')):
	acomp(E['final'] + (i + 0.67) * b, a, 56)
cambia(E['final'] + 0.4, GLK, 9)
t = E['comenta']  # ¡comenta!
b = (E['suscribe'] - t) / 2
escala(t, t + 0.18, GLK, [74, 78, 81, 86], 70, 88, 0.3)
juntas(t, 0.16, PIZ, ACORDE['D7'], 92)
camina(t, b, [50, 45], 98, False)
cadena(t, b, 2, 0.95)
b = (E['pica'] - E['suscribe']) / 3
camina(E['suscribe'], b, [43, 46, 48], 98)
cadena(E['suscribe'], b, 3)
acomp(E['suscribe'] + 0.67 * b, 'Gm6', 54)
acomp(E['suscribe'] + 1.67 * b, 'C7', 54)
canta(E['suscribe'], b, ARM, [x for x in TEMA if x[0] < 3], 72)
cambia(E['pica'] - 0.1, TRE, 44)
t = E['pica']
cc(t - 0.02, TRE, 11, 34)
juntas(t + 0.02, E['ganso'] - t - 0.05, TRE, [61, 62, 68], 90)
rampa(t + 0.02, E['ganso'] - 0.04, TRE, 34, 124)
callar(E['ganso'] - 0.01, [TRE])
banda(E['ganso'], [37], [55, 58, 61, 64], 114, 0.24, SPLASH, 98)  # ¡HONK!
n(E['ganso'] + 0.36, 0.14, FAG, 43, 78)
n(E['ganso'] + 0.36, 0.14, PIZ, 55, 70)
# de noche: el tema en cajita de música
cambia(E['ganso'] + 0.42, GLK, 10)
cc(E['c9'] - 0.02, CUE, 11, 58)
juntas(E['c9'] + 0.02, 0.86, CUE, [55, 58, 62], 60)
juntas(E['c9'] + 0.9, E['cuchara'] - E['c9'] - 1.0, CUE, [55, 60, 64], 60)
n(E['c9'] + 0.02, 0.8, BAJ, 43, 62)
n(E['c9'] + 0.9, 0.6, BAJ, 48, 58)
canta(E['c9'] + 0.04, 0.36, GLK, [(q, x + 12, d + 0.8) for q, x, d in TEMA if q < 5], 66)
# ¡la cuchara!
cambia(E['cuchara'] - 0.3, PIZ, 46)  # arpa
cambia(E['cuchara'] - 0.3, TRE, 52)  # coro
t = E['cuchara'] - 0.1
callar(t, [CUE])
escala(t - 0.06, t + 0.3, PIZ, [43, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91], 56, 88, 0.6)
cc(t - 0.02, TRE, 11, 46)
juntas(t, E['vuelve'] - t - 0.02, TRE, [55, 59, 62, 67, 71, 74], 92)
rampa(t, E['vuelve'] - 0.06, TRE, 46, 126)
n(t, E['vuelve'] - t, BAJ, 43, 70)
escala(t + 0.12, t + 0.6, GLK, [91, 95, 98, 95, 91, 95, 98, 103], 58, 80, 0.4)
redoble(E['vuelve'] - 0.3, E['vuelve'] - 0.02, TIM, 43, 24, 92, 18, 30)
# …y otra vez bajando por la bufanda
t = E['vuelve']
callar(t - 0.01, [TRE, BAJ])
cambia(t - 0.02, PIZ, 45)
n(t, 0.12, BAT, SPLASH, 96)
n(t, 0.12, BAT, BOMBO, 96)
juntas(t, 0.1, MET, [55, 58, 61], 78)
escala(t + 0.02, FIN - 0.02, XIL, [91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80], 74, 78, 0.05)
escala(t + 0.02, FIN - 0.02, PIZ, [79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69, 68], 66, 74, 0.05)

# ---------- escribir el MIDI y tocarlo ----------
mid = mido.MidiFile(type=0, ticks_per_beat=960)
tr = mido.MidiTrack()
mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))
for ch, p in PROGRAMA.items():
	tr.append(mido.Message('program_change', channel=ch, program=p, time=0))
for ch in range(16):
	for c, v in ((7, VOLUMEN.get(ch, 96)), (10, LADO.get(ch, 64)), (91, ECO.get(ch, 30)), (93, 6)):
		tr.append(mido.Message('control_change', channel=ch, control=c, value=v, time=0))
antes = 0
for t, _, e in sorted(EV, key=lambda e: (int(round(e[0] * TPS)), e[1])):
	k = max(0, int(round(t * TPS)))
	dt, antes = k - antes, k
	if e[0] == 'on':
		tr.append(mido.Message('note_on', channel=e[1], note=e[2], velocity=e[3], time=dt))
	elif e[0] == 'off':
		tr.append(mido.Message('note_off', channel=e[1], note=e[2], velocity=0, time=dt))
	elif e[0] == 'pb':
		tr.append(mido.Message('pitchwheel', channel=e[1], pitch=e[2], time=dt))
	elif e[0] == 'pc':
		tr.append(mido.Message('program_change', channel=e[1], program=e[2], time=dt))
	else:
		tr.append(mido.Message('control_change', channel=e[1], control=e[2], value=e[3], time=dt))
tr.append(mido.MetaMessage('end_of_track', time=int(1.6 * TPS)))
os.makedirs(SALE, exist_ok=True)
mid.save(os.path.join(SALE, 'musica.mid'))
wav = os.path.join(SALE, 'musica.wav')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.32', '-r', str(SR), '-o', 'synth.polyphony=768', '-o', 'synth.reverb.room-size=0.55', '-o', 'synth.reverb.level=0.62', '-o', 'synth.reverb.width=0.9',
	'-F', wav, SF2, os.path.join(SALE, 'musica.mid')], check=True)


# ---------- martillazos en los rieles ----------
def fierro(k):
	"""martillo contra un riel: golpe seco y un campanazo cortito; hay dos, uno más agudo que el otro"""
	r = np.random.default_rng(k)
	u = np.arange(int(0.4 * SR)) / SR
	f = (1180, 1325)[k % 2]
	y = np.zeros(len(u))
	for m, a, q in ((1, 1.0, 0.075), (2.41, 0.75, 0.055), (3.9, 0.5, 0.035), (5.7, 0.32, 0.02), (8.2, 0.2, 0.012)):
		y += a * np.sin(2 * np.pi * f * m * u + k) * np.exp(-u / q)
	y += 1.4 * r.standard_normal(len(u)) * np.exp(-u / 0.0022)
	y += 0.8 * np.sin(2 * np.pi * 210 * u) * np.exp(-u / 0.02)
	return y / np.abs(y).max()


a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
pico = np.percentile(np.abs(a), 99.5)
for i, (t, v, k) in enumerate(FIERROS):
	x = fierro(k) * v * pico * 0.62
	j = int(t * SR)
	x = x[:max(0, len(a) - j)]
	a[j:j + len(x), 0] += x * (0.86, 0.6)[k % 2]
	a[j:j + len(x), 1] += x * (0.6, 0.86)[k % 2]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', wav], input=a.astype(np.float32).tobytes(), check=True)
print('listo:', sum(1 for e in EV if e[2][0] == 'on'), 'notas,', len(FIERROS), 'martillazos,', round(FIN, 2), 's')
