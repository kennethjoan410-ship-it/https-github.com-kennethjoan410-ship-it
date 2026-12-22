"""Música original del reel del banco: jazz chistoso de ladrones, con contrabajo, pizzicato, vibráfono, clarinete, fagot y trompeta con sordina.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.
Cada vez que el banco gana un punto suena la misma tonadita, un poquito más aguda.
El final lleva de vuelta al principio, para que el video se repita sin que se note el corte.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/banco/
"""
import json, os, random, subprocess
import mido
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SALE = os.path.abspath(os.path.join(AQUI, '../../public/reel/banco'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs')], capture_output=True, text=True, check=True).stdout)
PIES = E['pisadas']
FIN = E['fin']
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 48000
TPS = 1920
EV = []
DEDOS = []  # chasquidos de dedos: se fabrican aquí mismo y se suman al final
azar = random.Random(41)

BAJ, PIZ, VIB, GTR, CLA, CUE, GLK, MET, TRO, BAT, FAG, MAR, TIM, TRE, XIL, TUB = range(16)
PROGRAMA = {BAJ: 32, PIZ: 45, VIB: 11, GTR: 26, CLA: 71, CUE: 48, GLK: 9, MET: 61, TRO: 59, FAG: 70, MAR: 12, TIM: 47, TRE: 44, XIL: 13, TUB: 58}
VOLUMEN = {BAJ: 116, PIZ: 104, VIB: 92, GTR: 84, CLA: 90, CUE: 76, GLK: 72, MET: 84, TRO: 94, BAT: 98, FAG: 96, MAR: 98, TIM: 106, TRE: 82, XIL: 88, TUB: 100}
ECO = {BAJ: 10, PIZ: 42, VIB: 54, GTR: 34, CLA: 44, CUE: 64, GLK: 70, MET: 46, TRO: 44, BAT: 24, FAG: 34, MAR: 38, TIM: 52, TRE: 60, XIL: 40, TUB: 34}
LADO = {BAJ: 62, PIZ: 48, VIB: 82, GTR: 42, CLA: 54, CUE: 60, GLK: 88, MET: 72, TRO: 74, FAG: 50, MAR: 80, TIM: 64, TRE: 60, XIL: 84, TUB: 58}
BOMBO, ARO, CAJA, PALMA, HH, HHPIE, HHAB, PLATO, RIDE, CAMPANA, SPLASH, BLOQUE_A, BLOQUE_B, TRIANG, MARACA = 36, 37, 38, 39, 42, 44, 46, 49, 51, 53, 55, 76, 77, 81, 70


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
	EV.append((max(0, t), 0.4, ('pb', ch, int(max(-8191, min(8191, semitonos / 2 * 8191))))))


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


def camina(t0, b, notas, v=92, brincos=True):
	"""contrabajo caminando, una nota por pulso y un brinquito de vez en cuando"""
	for i, x in enumerate(notas):
		if x is None:
			continue
		n(t0 + i * b, b * 0.9, BAJ, x, v + (6 if i % 4 == 0 else 0), 0.004)
		if brincos and i % 4 == 3:
			n(t0 + (i + 0.67) * b, b * 0.24, BAJ, x, v - 28)


def ritmo(t0, b, pulsos, nivel=1.0, dedos=True, desde=0):
	"""batería de jazz suavecita: platillo con brinquito, contratiempo y chasquidos en 2 y 4"""
	for i in range(pulsos):
		t, k = t0 + i * b, (i + desde) % 4
		n(t, 0.1, BAT, RIDE, 58 * nivel, 0.003)
		if k in (1, 3):
			n(t + 0.67 * b, 0.08, BAT, RIDE, 40 * nivel, 0.003)
			n(t, 0.06, BAT, HHPIE, 54 * nivel)
			if dedos:
				DEDOS.append((t, 0.9 * nivel))
		if k == 0:
			n(t, 0.1, BAT, BOMBO, 50 * nivel)
		if k == 3:
			n(t + 0.67 * b, 0.05, BAT, CAJA, 24 * nivel)


ACORDE = {  # sin la raíz, que la toca el contrabajo
	'Am': [60, 64, 67, 71], 'Am6': [60, 64, 66, 69], 'Dm': [60, 65, 69, 72], 'E7': [56, 62, 67, 71], 'E7b': [56, 62, 65, 71], 'C': [64, 67, 69, 74], 'C7': [58, 64, 69, 74], 'F': [57, 64, 67, 72],
	'F6': [65, 69, 72, 74], 'G7': [59, 65, 69, 76], 'Cm': [63, 67, 70, 74], 'A7': [61, 67, 70, 76], 'Fm': [56, 60, 65, 68], 'Gsus': [60, 65, 67, 74], 'D7': [60, 66, 69, 76], 'B7': [57, 63, 66, 71],
}


def acomp(t, acorde, v=54, d=0.16, quien=(VIB, GTR)):
	for ch in quien:
		juntas(t, d, ch, ACORDE[acorde], v + (6 if ch == VIB else 0), 0.004)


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


def punto(t, k, suave=False, largo=False):
	"""¡punto para el banco! la misma tonadita cada vez, medio tono más arriba"""
	v = -34 if suave else 0
	quien = ((PIZ, 0, 92), (GLK, 12, 66)) if suave else ((TRO, 0, 96), (GLK, 12, 72), (PIZ, 0, 88))
	for i, (x, q, d) in enumerate(((67, 0, 0.07), (72, 0.1, 0.07), (76, 0.2, 0.26))):
		for ch, o, f in quien:
			n(t + q, d, ch, x + o + k, f + v * (0.4 if ch == GLK else 0.7) + 4 * i)
	if not suave:
		juntas(t + 0.2, 0.22, MET, [60 + k, 64 + k, 67 + k], 74)
		n(t + 0.2, 0.24, BAJ, 36 + k + (12 if k < 4 else 0), 84)
		n(t, 0.05, BAT, CAJA, 46)
		n(t + 0.1, 0.05, BAT, CAJA, 52)
		n(t + 0.2, 0.14, BAT, SPLASH, 60)
	if largo:  # el último punto: fin del partido
		for x, q, d in ((79, 0.36, 0.07), (76, 0.46, 0.07), (79, 0.56, 0.2)):
			n(t + q, d, TRO, x + k, 104)
			n(t + q, d, GLK, x + 12 + k, 78)
		juntas(t + 0.56, 0.2, MET, [64 + k, 67 + k, 72 + k], 88)
		n(t + 0.56, 0.24, BAJ, 36 + k, 96)
		n(t + 0.56, 0.2, BAT, PLATO, 72)
		n(t + 0.56, 0.3, TIM, 48 + k, 90)


for c in range(16):
	if c != BAT:
		cc(0, c, 11, 118)

# ======== 1 · gancho (0 – 6.32) ========
# entra volando y cae: ¡chan!… ¡CHAAAN!
escala(0.0, E['cae'] - 0.03, XIL, [88, 86, 84, 83, 81, 79, 77], 80, 96, 0.05)
banda(E['cae'], [33], [57, 60, 64, 69], 112, 0.32)
t = E['grito']
banda(t, [27 + 12], [57, 60, 63, 66], 118, 0.62, PLATO, 92)
for x in (57, 60, 63, 66, 69):
	n(t + 0.04, E['cola'] - t - 0.08, TRE, x, 84)
rampa(t + 0.04, E['cola'] - 0.05, TRE, 58, 116)
redoble(t + 0.3, E['cola'] - 0.04, TIM, 45, 30, 88, 14, 24)
callar(E['cola'] - 0.02, [TRE, MET, TUB, TIM])
n(E['cola'] + 0.03, 0.08, XIL, 91, 104)  # ¡toc! el bastonazo
n(E['cola'] + 0.03, 0.08, BAT, BLOQUE_A, 84)
n(E['cola'] + 0.03, 0.1, PIZ, 79, 96)
for t, x, d in ((E['haga'], 50, 0.2), (E['haga'] + 0.3, 49, 0.2), (E['joven'] + 0.02, 48, 0.34)):  # regañado
	n(t, d, FAG, x, 88)
	n(t, d, TUB, x - 12, 66)
	n(t, 0.12, PIZ, x + 12, 70)
for t, x in zip(PIES['cola'], (69, 67, 65, 64, 62, 60)):  # se va a la cola, pasito a pasito
	n(t, 0.09, PIZ, x, 58)
	n(t, 0.06, FAG, x - 12, 46)
# Goyo: entra el ritmo
b = (E['imposible'] - E['hoy']) / 4
camina(E['hoy'], b, [45, 48, 50, 51], 92)
ritmo(E['hoy'], b, 4, 0.95)
acomp(E['hoy'] + 0.67 * b, 'Am6', 50)
acomp(E['hoy'] + 2.67 * b, 'Am6', 50)
t = E['imposible'] + 0.035  # sello
banda(t, [40], ACORDE['E7'], 104, 0.26, SPLASH, 88)
b = (E['c2'] - E['imposible']) / 4
camina(E['imposible'] + b, b, [52, 50, 48], 88)
ritmo(E['imposible'] + b, b, 3, 0.85, desde=1)
for i, (r, x) in enumerate(((1.0, 76), (1.67, 75), (2.0, 76), (2.67, 72), (3.0, 69), (3.67, 71))):
	n(E['imposible'] + r * b, b * 0.34, CLA, x, 62)
	n(E['imposible'] + r * b, b * 0.3, PIZ, x - 12, 54)
escala(E['mira'] + 0.05, E['c2'] - 0.02, VIB, [57, 60, 64, 67, 71, 76, 81], 40, 74, 0.4)

# ======== 2 · de puntillas y las cámaras (6.32 – 13.11) ========
pies = [E['c2'] + 0.02] + PIES['puntas']
for i, (t, x) in enumerate(zip(pies, (57, 58, 60, 61, 63, 64))):  # una nota por paso
	n(t, 0.13, PIZ, x, 92 + 2 * i)
	n(t, 0.11, FAG, x - 12, 74)
	n(t, 0.16, BAJ, x - 12, 72)
	n(t, 0.05, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 40)
	if i < 5:
		sig = pies[i + 1]
		n((t + sig) / 2, 0.07, CLA, x + 19, 50)
for i, x in enumerate((76, 75, 74)):  # shhh
	n(E['vea'] - 0.02 + i * 0.13, 0.1, CLA, x, 52 - 6 * i)
t = E['tarde'] - 0.05  # ¡zas! todas voltean
for i in range(5):
	n(t + 0.022 * i, 0.05, XIL, 84 + i * 2, 82 + 4 * i)
t += 0.08
juntas(t, 0.2, MET, [59, 62, 65, 68], 96)
juntas(t, 0.14, PIZ, [71, 74, 77, 80], 104)
n(t, 0.5, TIM, 40, 100)
n(t, 0.1, BAT, BOMBO, 96)
juntas(t + 0.05, E['cada'] - t - 0.14, TRE, [59, 62, 65, 68], 58)
rampa(t + 0.05, E['cada'] - 0.1, TRE, 104, 40)
for i in range(4):  # el corazón de Memo
	n(t + 0.32 + i * 0.17, 0.12, TIM, 40, 62 - 5 * i)
callar(E['cada'] - 0.08, [TRE])
t0 = E['cada'] - 0.08  # los monitores: cuenta que sube
b = (E['puntos'][0] - t0) / 8
camina(t0, b, [45, 48, 52, 50, 41, 45, 43, 47], 94)
ritmo(t0, b, 8, 0.9)
for r, a in ((0.67, 'Am6'), (2.67, 'Am6'), (4.67, 'F'), (6.67, 'G7')):
	acomp(t0 + r * b, a, 46)
ult = -1
sube = [69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93, 95, 96, 98, 100, 101]
t1, t2 = E['cada'] + 0.45, E['noventa'] + 0.42
for i in range(241):  # se prenden las cámaras: la escala va igual que el número
	k = i / 240
	q = int((0.5 - 0.5 * np.cos(np.pi * k)) * 19.99)
	if q != ult:
		ult = q
		n(t1 + (t2 - t1) * k, 0.09, MAR, sube[q] - 12, 56 + 1.6 * q)
		if q % 2 == 0:
			n(t1 + (t2 - t1) * k, 0.1, GLK, sube[q], 42 + q)
juntas(t2, 0.5, VIB, [72, 76, 79, 83], 70)
punto(E['puntos'][0] + 0.02, 0)
redoble(E['c3'] - 0.3, E['c3'] - 0.02, BAT, CAJA, 20, 64, 16, 26)

# ======== 3 · el botón que no suena (13.11 – 20.53) ========
t0 = E['paso2']
b = (E['billetes'] - t0) / 4
for i, (x, d) in enumerate(((38, 0.7), (38, 0.34), (41, 0.7), (40, 0.7))):  # Memo, muy malo
	t = t0 + (0, 1.0, 1.5, 3.1)[i] * b
	n(t, b * d, TUB, x, 100)
	n(t, b * d, FAG, x + 12, 88)
	n(t, b * d, BAJ, x, 90)
	n(t, 0.3, TIM, x if x > 37 else x + 12, 80)
n(E['avise'], 0.18, TUB, 37, 112)
juntas(E['avise'], 0.16, MET, [55, 58, 61, 64], 92)
juntas(E['avise'], 0.12, PIZ, [67, 70, 73, 76], 92)
n(E['avise'], 0.1, BAT, BOMBO, 96)
callar(E['billetes'] - 0.02, [TUB, FAG, TIM])
t0 = E['billetes']  # doña Chelo: valsecito de cajita de música
b = (E['aviso'] - t0) / 6
for c, (r, ac) in enumerate(((41, (60, 65, 69)), (36, (58, 64, 67)))):
	n(t0 + 3 * c * b, b * 0.8, BAJ, r, 78)
	for i in (1, 2):
		juntas(t0 + (3 * c + i) * b, b * 0.4, PIZ, ac, 58)
		n(t0 + (3 * c + i) * b, 0.05, BAT, TRIANG, 26)
for r, x, d in ((0, 81, 0.9), (1, 84, 0.45), (1.5, 82, 0.45), (2, 81, 0.9), (3, 79, 0.9), (4, 82, 0.45), (4.5, 81, 0.45), (5, 76, 0.9)):
	n(t0 + r * b, d * b, GLK, x, 62)
	n(t0 + r * b, d * b, VIB, x - 12, 58)
n(E['grandes'] + 0.02, 0.4, TUB, 29, 100)  # billetes grandes: grave
n(E['grandes'] + 0.02, 0.3, FAG, 41, 78)
for i in range(4):  # o chiquitos: agudito
	n(E['chiquitos'] + 0.02 + i * 0.055, 0.05, XIL, 96 + (i % 2) * 2, 70)
t0 = E['aviso']  # ya avisó
b = (E['boton'] - t0) / 2
for i, x in enumerate((45, 48)):
	n(t0 + i * b, b * 0.6, BAJ, x, 92)
	n(t0 + i * b, b * 0.4, PIZ, x + 12, 76)
	DEDOS.append((t0 + (i + 0.5) * b, 0.8))
	n(t0 + (i + 0.5) * b, 0.06, BAT, HHPIE, 50)
for i, x in enumerate((76, 75, 74, 73, 72, 71)):  # el dedo baja
	n(E['boton'] - 0.32 + i * 0.05, 0.05, CLA, x, 48 + 5 * i)
t = E['boton'] + 0.02  # clic: ondas calladitas
n(t, 0.5, BAJ, 33, 96)
for i in range(4):
	juntas(t + 0.02 + i * 0.22, 0.2, VIB, [57 + 7 * (i % 2), 64 + 7 * (i % 2)], 52 - 8 * i)
redoble(E['llama'], E['policia'] - 0.08, BAT, CAJA, 24, 58, 18, 24)
t0 = E['policia'] - 0.06  # la policía: llamadita de trompeta
for q, x, d in ((0.0, 67, 0.08), (0.12, 67, 0.08), (0.24, 72, 0.1), (0.36, 76, 0.24)):
	n(t0 + q, d, TRO, x, 98)
	juntas(t0 + q, d, MET, [55, 59, 62] if q < 0.2 else [55, 60, 64], 72)
	n(t0 + q, 0.05, BAT, CAJA, 66)
n(t0, 0.3, TIM, 48, 84)
n(t0 + 0.36, 0.3, TIM, 43, 88)
n(t0 + 0.36, 0.24, BAJ, 48, 88)
callar(E['nosuena'] - 0.04, [TRO, MET, TIM, BAJ, VIB])  # …y no suena
punto(E['puntos'][1] + 0.06, 1, suave=True)

# ======== 4 · la caja fuerte (20.53 – 27.13) ========
t0 = E['c4']
for t, g, ac, d in ((t0 + 0.02, 38, (53, 57, 62), 0.36), (t0 + 0.5, 37, (52, 57, 61), 0.3), (E['abra'], 41, (57, 62, 65, 69), 0.7)):
	juntas(t, d, MET, ac, 90 if d < 0.5 else 106)
	n(t, d, TUB, g, 104)
	n(t, d, BAJ, g, 96)
	n(t, 0.8, TIM, g if g > 37 else g + 12, 96)
	n(t, 0.1, BAT, BOMBO, 92)
n(E['abra'], 0.2, BAT, PLATO, 66)
juntas(E['abra'] + 0.05, E['nopuedo'] - E['abra'] - 0.3, TRE, [57, 62, 65, 69], 62)
rampa(E['abra'] + 0.05, E['nopuedo'] - 0.25, TRE, 110, 30)
callar(E['nopuedo'] - 0.2, [TRE, MET, TUB])
for i, x in enumerate((65, 64, 62, 60)):
	n(E['nopuedo'] - 0.62 + i * 0.13, 0.08, PIZ, x, 66)
# el licenciado encoge los hombros: ni modo
for t, g, ac, x in ((E['nopuedo'] - 0.06, 43, 'G7', (79, 83)), (E['nopuedo'] + 0.5, 48, 'C', (76, 79))):
	acomp(t, ac, 74, 0.2)
	n(t, 0.24, BAJ, g, 90)
	juntas(t, 0.1, PIZ, [y - 12 for y in x], 82)
	n(t, 0.12, FAG, g + 12, 74)
	n(t - 0.1, 0.07, CLA, x[1] + 1, 58)
	n(t, 0.2, CLA, x[1], 70)
t = E['tiene']  # tic, tac
i = 0
while t < E['reloj'] + 0.1:
	n(t, 0.05, BAT, BLOQUE_A if i % 2 == 0 else BLOQUE_B, 66)
	t += 0.2
	i += 1
t0, t1 = E['reloj'] + 0.05, E['finEsperar'] - 0.1  # el tiempo vuela
t, i = t0, 0
vuelta = [64, 67, 70, 73, 76, 79, 82, 85, 88, 85, 82, 79, 76, 73, 70, 67]
while t < t1:
	k = (t - t0) / (t1 - t0)
	paso = 0.075 - 0.035 * np.sin(np.pi * k)
	n(t, 0.06, XIL, vuelta[i % 16], 48 + 26 * np.sin(np.pi * k))
	n(t, 0.06, CLA, vuelta[i % 16] - 12 if vuelta[i % 16] > 76 else vuelta[i % 16], 42 + 18 * np.sin(np.pi * k))
	if i % 2 == 0:
		n(t, 0.04, BAT, BLOQUE_A if i % 4 == 0 else BLOQUE_B, 52 + 26 * np.sin(np.pi * k))
	t += paso
	i += 1
juntas(t0, t1 - t0, TRE, [55, 58, 61, 64], 52)
rampa(t0, (t0 + t1) / 2, TRE, 40, 112)
rampa((t0 + t1) / 2, t1, TRE, 112, 40)
espera = E['reloj'] + 0.15
for q, x in ((espera, 52), (espera + 0.42, 50), (espera + 0.82, 47)):  # cada vez más cansado
	n(q, 0.14, FAG, x, 92)
	n(q, 0.14, TUB, x - 12, 82)
punto(E['puntos'][2] + 0.02, 2)
callar(E['finEsperar'] - 0.1, [TRE, CLA])
n(E['finEsperar'] - 0.1, 0.4, GLK, 88, 66)  # ¿ah?
n(E['finEsperar'] + 0.02, 0.4, GLK, 91, 60)
t0 = E['esto']  # ¡pues me llevo esto!
redoble(t0, E['agarra'] - 0.02, BAT, CAJA, 26, 92, 16, 28)
redoble(t0, E['agarra'] - 0.02, TIM, 43, 30, 96, 13, 24)
escala(t0 + 0.02, E['agarra'] - 0.05, TRO, [62, 65, 67, 71, 74, 77], 70, 100, 0.1)
juntas(t0 + 0.05, E['agarra'] - t0 - 0.1, MET, [55, 59, 62, 65], 72)
rampa(t0, E['agarra'] - 0.05, MET, 50, 118)
cc(E['agarra'] - 0.01, MET, 11, 118)

# ======== 5 · corre, corre… ¡PUM! (26.68 – 33.78) ========
t0 = E['agarra']
banda(t0, [36], [60, 64, 67, 72], 108, 0.16, PLATO, 96)
alto = E['sorpresa'] - 0.28  # hasta que se queda viendo el fajo
b = (alto - t0) / 14  # galope: dos golpecitos por pulso
bajos = (48, 43, 48, 43, 41, 48, 43, 43, 48, 43, 45, 40, 41, 43)
corrido = (84, 83, 83, 86, 88, 86, 83, 79, 81, 84, 88, 84, 86, 83, 79, 77, 76, 79, 83, 79, 84, 81, 79, 76, 77, 81, 83, 86)
for i in range(14):
	t = t0 + i * b
	n(t, b * 0.45, BAJ, bajos[i], 96)
	n(t, b * 0.4, TUB, bajos[i] - 12 if bajos[i] > 42 else bajos[i], 82)
	n(t, 0.06, BAT, BOMBO, 74)
	ac = (64, 67, 72) if bajos[i] in (48, 45, 40) else (65, 69, 72) if bajos[i] == 41 else (62, 65, 71)
	juntas(t + b / 2, b * 0.3, PIZ, ac, 82)
	n(t + b / 2, 0.05, BAT, CAJA, 54)
	n(t + b / 4, 0.04, BAT, HH, 34)
	n(t + 3 * b / 4, 0.04, BAT, HH, 38)
	if i > 0:
		for j in (0, 1):
			n(t + j * b / 2, b * 0.42, XIL, corrido[(2 * i + j) % 28], 84)
			n(t + j * b / 2, b * 0.4, CLA, corrido[(2 * i + j) % 28] - 12, 66)
n(E['uy'] + 0.5, 0.2, CLA, 89, 60)
t0, t1 = alto, E['pum']  # algo pita…
juntas(t0, t1 - t0 - 0.08, TRE, [56, 59, 62, 65], 78)
rampa(t0, t1 - 0.1, TRE, 34, 124)
redoble(t0 + 0.1, t1 - 0.09, TIM, 40, 22, 118, 12, 30)
redoble(t0 + 0.4, t1 - 0.09, BAT, CAJA, 12, 84, 16, 34)
for i in range(12):
	k = i / 11
	n(t0 + (t1 - 0.12 - t0) * k, 0.07, PIZ, 64 + i, 58 + 4 * i)
	n(t0 + (t1 - 0.12 - t0) * k, 0.07, CLA, 64 + i, 44 + 5 * i)
callar(t1 - 0.08, [TRE, CLA, PIZ])
t = E['pum']  # ¡PUM!
banda(t, [28, 35], [52, 56, 59, 62, 65, 70], 124, 0.5, PLATO, 122)
n(t, 0.2, BAT, 35, 124)
n(t, 1.0, TIM, 40, 126)
juntas(t, 0.3, MAR, [40, 47, 52, 56], 112)
callar(t + 0.6, [MET, TUB])
cambia(E['pum'] + 0.05, CLA, 40)  # un violincito llorón para la camisa
for q, x, d in ((E['ay'] + 0.02, 76, 0.44), (E['ay'] + 0.5, 75, 0.36), (E['ay'] + 0.9, 74, 0.36), (E['camisa'] + 0.3, 72, 0.7)):
	tono(q - 0.01, CLA, 0.6)
	n(q, d, CLA, x, 82)
	for i in range(8):
		tono(q + 0.012 + i * d / 9, CLA, 0.6 * (1 - i / 3) if i < 3 else 0.22 * (-1) ** i)
for q, x in ((E['ay'] + 0.02, 45), (E['ay'] + 0.5, 44), (E['ay'] + 0.9, 43), (E['camisa'] + 0.3, 40)):
	n(q, 0.3, PIZ, x + 12, 60)
	n(q, 0.34, BAJ, x, 72)
tono(E['dinero'] - 0.02, CLA, 0)
callar(E['dinero'] - 0.05, [CLA])
cambia(E['dinero'], CLA, 71)
for t, x in zip(PIES['goyo'], (57, 59, 60)):  # entra Goyo
	n(t, 0.1, PIZ, x, 72)
	DEDOS.append((t, 0.6))
t0 = PIES['goyo'][-1]
b = (E['nosirve'] - t0) / 3
camina(t0, b, [45, 48, 51], 92, False)
ritmo(t0, b, 3, 0.95)
acomp(t0 + 0.67 * b, 'Am6', 50)
acomp(t0 + 1.67 * b, 'Am6', 46)
banda(E['nosirve'] + 0.05, [40], ACORDE['E7'], 106, 0.16, SPLASH, 88)  # el mismo sello del principio
punto(E['puntos'][3] + 0.2, 3)
escala(PIES['huye'][0] - 0.12, E['c6'] - 0.02, XIL, [72, 74, 76, 79, 81, 84, 86, 88], 60, 88, 0.05)

# ======== 6 · el callejón (33.78 – 39.45) ========
cae6 = E['c6'] + 0.3
escala(E['c6'], cae6 - 0.03, XIL, [96, 93, 90, 87, 84, 81, 78, 75, 72, 69], 90, 100, 0.05)
n(cae6, 0.5, TIM, 43, 106)
n(cae6, 0.14, TUB, 31, 104)
n(cae6, 0.1, BAT, BOMBO, 96)
n(cae6 + 0.3, 0.2, BAT, SPLASH, 74)
n(cae6 + 0.3, 0.12, FAG, 43, 84)
t0 = cae6 + 0.44  # escondidito: noche, contrabajo y vibráfono
b = (E['otro'] - 0.2 - t0) / 2
for i, x in enumerate((36, 39)):
	n(t0 + i * b, b * 0.85, BAJ, x + 12, 82)
	n(t0 + i * b, 0.3, BAT, RIDE, 40)
	DEDOS.append((t0 + (i + 0.5) * b, 0.55))
juntas(t0, b * 1.8, VIB, [63, 67, 72, 74], 44)
for q, x, d in ((0.0, 79, 0.3), (0.67, 78, 0.2), (1.0, 77, 0.3), (1.5, 75, 0.4)):
	n(t0 + q * b, d, CLA, x, 58)
for i, x in enumerate((72, 68, 63)):  # se mete
	n(E['otro'] - 0.22 + i * 0.05, 0.05, PIZ, x, 84)
n(E['otro'] - 0.06, 0.1, TIM, 48, 70)
t0 = E['otro'] + 0.02  # "y otro…"
t1 = E['rastreador'] + 0.1
b = (t1 - t0) / 4
for i, x in enumerate((43, 44, 46, 47)):
	n(t0 + i * b, b * 0.7, BAJ, x, 80 + 6 * i)
	n(t0 + i * b, b * 0.4, FAG, x + 12, 62 + 6 * i)
	n(t0 + (i + 0.5) * b, b * 0.3, PIZ, x + 24, 56 + 6 * i)
	n(t0 + (i + 0.5) * b, 0.05, BAT, HH, 40 + 5 * i)
juntas(t0, t1 - t0 - 0.04, TRE, [55, 59, 62, 65], 56)
rampa(t0, t1 - 0.05, TRE, 26, 116)
callar(t1 - 0.03, [TRE])
juntas(t1, 0.16, MET, [59, 62, 65, 68], 96)  # cae el pin
juntas(t1, 0.14, PIZ, [71, 74, 77, 80], 98)
n(t1, 0.4, TIM, 43, 98)
i = 0
t = t1
while t < E['hola'] - 0.1:  # "aquí está, aquí está": una nota por onda
	n(t, 0.25, VIB, 86, 66 - 7 * i)
	n(t, 0.25, GLK, 98, 54 - 6 * i)
	t += 1 / (3 * 1.05)
	i += 1
t0 = E['ladra'] - 0.36  # ¡ahí va Galleta!
b = (E['hola'] - t0) / 6
for i, (x, y) in enumerate(((67, 48), (72, 48), (76, 52), (72, 52), (76, 55), (79, 55))):
	n(t0 + i * b, b * 0.6, TRO, x, 84 + 3 * i)
	n(t0 + i * b, b * 0.6, BAJ, y - 12 if y > 52 else y, 84)
	n(t0 + i * b, 0.05, BAT, CAJA, 56 + 5 * i)
	n(t0 + (i + 0.5) * b, 0.05, BAT, CAJA, 36 + 4 * i)
t = E['hola']  # hola, Memo
juntas(t, 0.3, VIB, [72, 76, 79, 84], 74)
juntas(t, 0.24, PIZ, [60, 64, 67], 82)
n(t, 0.3, BAJ, 48, 88)
for i, x in enumerate((84, 88, 91)):
	n(t + i * 0.06, 0.4, GLK, x, 62)
n(t + 0.34, 0.24, FAG, 46, 80)  # glup
n(t + 0.34, 0.24, TUB, 34, 84)
punto(E['puntos'][4] + 0.02, 5, largo=True)

# ======== 7 · los números (39.45 – 45.98): de día y con toda la banda ========
t0 = E['c7']
b = (E['nuevemil'] - t0) / 4
n(t0, 0.2, BAT, PLATO, 84)
camina(t0, b, [48, 45, 50, 43], 96)
ritmo(t0, b, 4, 1.0)
for r, a in ((0.67, 'C'), (1.67, 'A7'), (2.67, 'D7'), (3.67, 'G7')):
	acomp(t0 + r * b, a, 54)
for r, x, d in ((0, 76, 0.5), (0.67, 79, 0.3), (1, 81, 0.8), (2, 78, 0.5), (2.67, 81, 0.3), (3, 83, 0.6)):
	n(t0 + r * b, d * b, CLA, x, 66)
	n(t0 + r * b, d * b * 0.6, PIZ, x - 12, 60)
t0 = E['nuevemil']
b = (E['dinamarca'] - t0) / 7
banda(t0, [36], [64, 67, 72, 76], 92, 0.2, PLATO, 78)
camina(t0, b, [48, 47, 45, 43, 41, 43, 48], 92)
ritmo(t0, b, 7, 0.95)
for r, a in ((1.67, 'Am'), (3.67, 'F6'), (4.67, 'G7'), (5.67, 'C')):
	acomp(t0 + r * b, a, 50)
mayor = [96, 95, 93, 91, 89, 88, 86, 84, 83, 81, 79, 77, 76, 74, 72, 71, 69, 67, 65, 64, 62, 60, 59, 57, 55, 53, 52, 50]
r0 = E['nuevemil'] + 0.25
i = 0
while r0 + i * 0.5 / 7 < E['mil']:  # un globo, una nota: baja junto con Pipo
	x = mayor[min(i, 27)]
	n(r0 + i * 0.5 / 7, 0.07, MAR, x, 72)
	if i % 2 == 0:
		n(r0 + i * 0.5 / 7, 0.07, XIL, x, 56)
	i += 1
n(E['mil'] + 0.1, 0.24, TUB, 36, 96)  # Pipo toca el suelo
n(E['mil'] + 0.1, 0.1, PIZ, 60, 90)
n(E['mil'] + 0.1, 0.06, BAT, BLOQUE_B, 70)
escala(E['dinamarca'] - 0.12, E['dinamarca'] + 0.3, GLK, [84, 86, 88, 91, 93, 96, 98, 100], 40, 60, 0.3)
t0 = E['dinamarca']  # ¿y en Dinamarca?
for q, x in ((0.02, 72), (0.24, 76), (0.46, 79)):
	n(t0 + q, 0.12, TRO, x, 78)
	n(t0 + q, 0.1, PIZ, x - 12, 78)
n(t0 + 0.02, 0.4, BAJ, 43, 84)
t0, t1 = E['dosmil'], E['cero'] + 0.02
redoble(t0, t1 - 0.03, BAT, CAJA, 14, 104, 16, 32)
redoble(t0 + 0.2, t1 - 0.03, TIM, 43, 24, 112, 13, 28)
juntas(t0, t1 - t0 - 0.05, TRE, [55, 59, 62, 65], 70)
rampa(t0, t1 - 0.06, TRE, 30, 124)
escala(t0 + 0.1, t1 - 0.05, PIZ, [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83], 46, 104, 0.07, 0.8)
callar(t1 - 0.04, [TRE])
banda(t1, [36], [60, 64, 67, 72, 76], 124, 0.3, PLATO, 118)  # ¡CERO!
juntas(t1, 0.42, CUE, [60, 64, 67, 72, 76], 84)
escala(t1 + 0.03, t1 + 0.26, GLK, [84, 88, 91, 96, 100], 70, 88, 0.3)
banda(t1 + 0.24, [43], [62, 67, 71, 74], 100, 0.1, 0)
banda(t1 + 0.4, [36], [64, 67, 72, 76, 79], 116, 0.14, SPLASH, 90)
callar(E['c8'] - 0.03, [CUE, MET, TUB, VIB, GTR, BAJ, TIM, TRO, CLA])

# ======== 8 · la llamada (45.98 – 53.14): primero, solo el teléfono ========
t0 = E['llamada'] + 0.24  # el ladrón de hoy: bajito y resbaloso
b = (E['delbanco'] - t0) / 4
for r, x, d in ((0, 38, 0.8), (1, 44, 0.8), (2, 43, 0.8), (3, 39, 0.8)):
	n(t0 + r * b, b * d, BAJ, x, 88)
	n(t0 + r * b, b * 0.5, FAG, x + 12, 70)
for r, x in ((0.5, 74), (1.5, 73), (2.5, 74), (3.5, 68)):
	n(t0 + r * b, b * 0.32, CLA, x - 12, 66)
	n(t0 + r * b, b * 0.3, PIZ, x, 60)
juntas(t0, 4 * b, TRE, [50, 56, 59], 44)
rampa(t0, t0 + 4 * b, TRE, 60, 90)
callar(E['delbanco'] - 0.02, [TRE])
# Memo, feliz
for t, c, x in ((E['delbanco'], 48, (72, 76, 79)), (E['miclave'], 50, (74, 77, 81))):
	n(t, 0.24, BAJ, c, 80)
	for i, y in enumerate(x):
		n(t + 0.02 + i * 0.13, 0.11, PIZ, y, 74 + 4 * i)
		n(t + 0.02 + i * 0.13, 0.2, GLK, y + 12, 48 + 3 * i)
	juntas(t + 0.2, 0.16, GTR, [y - 12 for y in x], 58)
for i, (e, x) in enumerate((('uno', 72), ('dos', 74), ('tres', 76), ('cuatro', 77))):  # cada número, una notita más arriba…
	t = E[e]
	n(t - 0.02, 0.12, MAR, x, 90)
	n(t - 0.02, 0.12, PIZ, x, 88)
	n(t - 0.02, 0.3, GLK, x + 12, 60)
	n(t - 0.02, 0.24, BAJ, (48, 47, 45, 44)[i], 82)
	n(t + 0.24, 0.1, FAG, (39, 40, 41, 42)[i] + 12, 60 + 6 * i)  # …y el otro frotándose las manos
	n(t + 0.24, 0.05, BAT, HH, 40 + 4 * i)
t0 = E['claveLista']  # ya tiene la clave completa
juntas(t0, 0.2, VIB, [72, 76, 79, 82], 62)
redoble(t0 + 0.02, E['entraCuenta'] + 0.03, BAT, CAJA, 24, 74, 18, 28)
t0, t1 = E['entraCuenta'] + 0.05, E['entraCuenta'] + 0.4  # ¡zas!: se vacía
juntas(t0, 0.12, MET, [58, 62, 65, 68], 100)
n(t0, 0.1, BAT, SPLASH, 84)
escala(t0, t1, XIL, list(range(96, 66, -2)), 92, 60, 0.05)
escala(t0, t1, PIZ, list(range(84, 54, -2)), 92, 58, 0.05)
callar(t1 + 0.02, [XIL, PIZ, FAG, BAJ])
# ¡me robaron!: el mismo ¡chan, CHAAAN! del principio, pero para él
t = E['robaron']
banda(t + 0.02, [33], [57, 60, 64, 69], 104, 0.26, 0)
t = E['grito2']
banda(t, [39], [57, 60, 63, 66], 118, 0.4, PLATO, 96)
juntas(t + 0.04, E['c9'] - t - 0.3, TRE, [57, 60, 63, 66, 69], 72)
rampa(t + 0.04, E['c9'] - 0.28, TRE, 104, 24)
for q, d, x in ((0.3, 0.13, 65), (0.46, 0.13, 64), (0.62, 0.2, 63)):  # uá, uá, uá
	tono(t + q - 0.01, TRO, 0.3)
	n(t + q, d, TRO, x, 88)
	for i in range(6):
		tono(t + q + 0.01 + i * d / 7, TRO, 0.3 - 0.7 * i / 6)
tono(E['c9'] - 0.06, TRO, 0)
callar(E['c9'] - 0.04, [TRE, TRO, MET, TUB])

# ======== 9 · cierre (53.14 – 59.23) ========
t0 = E['ladron'] - 0.03
b = (E['tellama'] - 0.12 - t0) / 6
camina(t0, b, [45, 48, 50, 51, 52, 50], 94)
ritmo(t0, b, 6, 0.95)
for r, a in ((0.67, 'Am6'), (2.67, 'Am6'), (4.67, 'E7')):
	acomp(t0 + r * b, a, 50)
for r, x, d in ((1.67, 72, 0.3), (2, 76, 0.4), (3.67, 75, 0.3), (4, 76, 0.4), (4.67, 72, 0.3), (5, 69, 0.5)):
	n(t0 + r * b, d * b, PIZ, x, 56)
t = E['tellama'] - 0.12  # sale el teléfono
escala(t, t + 0.26, VIB, [62, 65, 68, 71, 74, 77], 54, 76, 0.2)
juntas(t + 0.2, E['ti'] - t - 0.26, TRE, [56, 59, 62, 65], 62)
rampa(t + 0.2, E['ti'] - 0.05, TRE, 50, 118)
callar(E['ti'] - 0.03, [TRE])
banda(E['ti'], [40], ACORDE['E7'], 104, 0.18, SPLASH, 84)  # ¡a TI!
for i in range(3):
	n(E['ti'] + 0.2 + i * 0.1, 0.05, PIZ, (64, 62, 59)[i], 62)
# nunca / des / tu clave: tres golpes secos
for t, g, ac, v in ((E['nunca'], 45, (57, 60, 64, 69), 100), (E['nunca'] + 0.27, 43, (55, 59, 62, 67), 90), (E['tuclave'] + 0.07, 41, (57, 60, 65, 69), 112)):
	juntas(t, 0.12, MET, ac, v - 8)
	juntas(t, 0.1, PIZ, [x + 12 for x in ac[1:]], v)
	n(t, 0.14, BAJ, g, v)
	n(t, 0.14, TUB, g - 12, v - 4)
	n(t, 0.1, BAT, BOMBO, v)
	n(t, 0.08, BAT, CAJA, v - 20)
n(E['tuclave'] + 0.07, 0.4, TIM, 41, 110)
n(E['tuclave'] + 0.07, 0.2, BAT, SPLASH, 88)
b = (E['comenta'] - E['yate']) / 2  # ¿ya te llamaron?
camina(E['yate'], b, [43, 47], 92, False)
ritmo(E['yate'], b, 2, 0.9)
acomp(E['yate'] + 0.67 * b, 'G7', 54)
for i, x in enumerate((67, 71, 74, 77, 79, 83)):
	n(E['yate'] + 0.04 + i * 0.1, 0.09, CLA, x, 58 + 5 * i)
	n(E['yate'] + 0.04 + i * 0.1, 0.09, PIZ, x, 60 + 4 * i)
t = E['comenta']  # ¡comenta!
banda(t, [36], [60, 64, 67, 72], 112, 0.24, PLATO, 96)
escala(t + 0.02, t + 0.2, GLK, [84, 88, 91, 96], 66, 82, 0.3)
banda(t + 0.27, [43], [59, 65, 67, 71], 88, 0.1, 0)
banda(t + 0.42, [36], [64, 67, 72, 76], 110, 0.16, SPLASH, 80)
# y de vuelta: Memo ya viene volando otra vez
t0, t1 = E['fin'] - 0.52, FIN
redoble(t0, t1 - 0.01, BAT, CAJA, 24, 78, 18, 26)
juntas(t0, t1 - t0 - 0.01, TRE, [56, 59, 62, 64], 64)
rampa(t0, t1 - 0.02, TRE, 40, 116)
escala(t0 + 0.02, t1 - 0.04, CLA, [64, 66, 68, 69, 71, 72, 74, 76, 78, 80, 81, 83], 56, 88, 0.06)
escala(t0 + 0.02, t1 - 0.04, PIZ, [52, 54, 56, 57, 59, 60, 62, 64, 66, 68, 69, 71], 56, 90, 0.06)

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


# ---------- chasquidos de dedos ----------
def dedo(semilla):
	r = np.random.default_rng(semilla)
	u = np.arange(int(0.16 * SR)) / SR
	y = np.zeros(len(u))
	for q, a in ((0.0, 0.5), (0.011, 1.0)):  # el roce y el golpe en la palma
		w = np.clip(u - q, 0, None)
		y += a * (u >= q) * (np.sin(2 * np.pi * (1750 + 60 * semilla) * w) * np.exp(-w / 0.007) + 0.5 * np.sin(2 * np.pi * 2900 * w) * np.exp(-w / 0.004) + 0.6 * r.standard_normal(len(u)) * np.exp(-w / 0.0035))
	y += 0.05 * r.standard_normal(len(u)) * np.exp(-u / 0.035)  # el cuarto
	return y / np.abs(y).max()


a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
pico = np.percentile(np.abs(a), 99.5)
for i, (t, v) in enumerate(DEDOS):
	x = dedo(i % 4) * v * pico * 0.62
	k = int(t * SR)
	x = x[:max(0, len(a) - k)]
	a[k:k + len(x), 0] += x * 0.62
	a[k:k + len(x), 1] += x * 0.86
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', wav], input=a.astype(np.float32).tobytes(), check=True)
print('listo:', sum(1 for e in EV if e[2][0] == 'on'), 'notas,', len(DEDOS), 'chasquidos,', round(FIN, 2), 's')
