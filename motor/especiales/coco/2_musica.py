"""Música original del reel del coco: tropical, con ukulele, marimba, tambor de acero, bajo, congas y maracas.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.
El final (regresa → fin) es la entrada del principio, para que el video se repita sin que se note el corte.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/coco/
"""
import json, os, random, subprocess
import mido

AQUI = os.path.dirname(os.path.abspath(__file__))
SALE = os.path.abspath(os.path.join(AQUI, '../../public/reel/coco'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs')], capture_output=True, text=True, check=True).stdout)
FIN = E['fin']
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
TPS = 1920
EV = []
azar = random.Random(77)

UKE, MAR, TAM, BAJ, PIZ, CUE, GLK, ARP, FLA, BAT, FAG, MET, TIM, TRE, XIL, TRO = range(16)
PROGRAMA = {UKE: 24, MAR: 12, TAM: 114, BAJ: 32, PIZ: 45, CUE: 48, GLK: 9, ARP: 46, FLA: 73, FAG: 70, MET: 61, TIM: 47, TRE: 44, XIL: 13, TRO: 59}
VOLUMEN = {UKE: 112, MAR: 104, TAM: 84, BAJ: 104, PIZ: 98, CUE: 74, GLK: 70, ARP: 84, FLA: 74, BAT: 96, FAG: 92, MET: 78, TIM: 104, TRE: 78, XIL: 84, TRO: 88}
ECO = {UKE: 26, MAR: 34, TAM: 52, BAJ: 8, PIZ: 40, CUE: 66, GLK: 74, ARP: 60, FLA: 58, BAT: 22, FAG: 30, MET: 44, TIM: 50, TRE: 60, XIL: 36, TRO: 40}
LADO = {UKE: 50, MAR: 76, TAM: 84, BAJ: 64, PIZ: 46, CUE: 58, GLK: 88, ARP: 40, FLA: 74, FAG: 54, MET: 70, TIM: 64, TRE: 60, XIL: 80, TRO: 68}
BOMBO, ARO, CAJA, PALMA, PLATO, BONGO_A, BONGO_B, SLAP, CONGA_A, CONGA_B, MARACA, CLAVE, BLOQUE_A, BLOQUE_B, TRIANG = 36, 37, 38, 39, 49, 60, 61, 62, 63, 64, 70, 75, 76, 77, 81

ACORDE = {  # las cuatro cuerdas del ukulele (sol, do, mi, la)
	'C': [67, 60, 64, 72], 'F': [69, 60, 65, 69], 'G': [67, 62, 67, 71], 'G7': [67, 62, 65, 71], 'Am': [69, 60, 64, 69], 'Dm': [69, 62, 65, 69], 'Em': [67, 64, 67, 71],
	'D': [69, 62, 66, 69], 'E': [68, 64, 68, 71], 'A': [69, 61, 64, 69], 'A7': [67, 61, 64, 69], 'Bm': [71, 62, 66, 71], 'D7': [69, 62, 66, 72], 'C7': [67, 60, 64, 70],
	'Fmaj7': [69, 60, 64, 69], 'Gmaj7': [67, 62, 66, 71], 'Em7': [67, 62, 64, 71], 'Bb': [70, 62, 65, 70],
}
RAIZ = {'C': 48, 'F': 41, 'G': 43, 'G7': 43, 'Am': 45, 'Dm': 50, 'Em': 40, 'D': 50, 'E': 52, 'A': 45, 'A7': 45, 'Bm': 47, 'D7': 50, 'C7': 48, 'Fmaj7': 41, 'Gmaj7': 43, 'Em7': 40, 'Bb': 46}


def n(t, d, ch, nota, v, suelto=0.0):
	"""una nota: segundo, duración, instrumento, altura, fuerza"""
	if d <= 0.005 or t < 0:
		return
	t += azar.uniform(-suelto, suelto)
	EV.append((max(0, t), 1, ('on', ch, int(nota), max(1, min(127, int(v))))))
	EV.append((max(0, t) + d, 0, ('off', ch, int(nota))))


def cc(t, ch, c, v):
	EV.append((max(0, t), 0.5, ('cc', ch, c, max(0, min(127, int(round(v)))))))


def rampa(t0, t1, ch, v0, v1, c=11, pasos=20):
	for i in range(pasos + 1):
		cc(t0 + (t1 - t0) * i / pasos, ch, c, v0 + (v1 - v0) * i / pasos)


def tono(t, ch, semitonos):
	EV.append((max(0, t), 0.4, ('pb', ch, int(max(-8191, min(8191, semitonos / 2 * 8191))))))


def callar(t, chs):
	for c in chs:
		cc(t, c, 123, 0)


def rasgueo(t, acorde, v=84, abajo=True, d=0.34, sube=0):
	notas = ACORDE[acorde] if abajo else ACORDE[acorde][::-1][:3]
	for i, x in enumerate(notas):
		n(t + i * (0.011 if abajo else 0.008), d, UKE, x + sube, v - (0 if abajo else 12) + azar.randint(-4, 4))


def ukulele(t0, b, acordes, v=78):
	"""rasgueo de isla (abajo, abajo-arriba, arriba-abajo-arriba); un acorde cada dos pulsos"""
	for i, a in enumerate(acordes):
		u = t0 + i * 2 * b
		par = i % 2 == 0
		for ranura, abajo, f in ((0, True, 8), (2, True, 0), (3, False, 2)) if par else ((1, False, 0), (2, True, 4), (3, False, 0)):
			rasgueo(u + ranura * b / 2, a, v + f, abajo, b * (0.62 if abajo else 0.42))
		if not par:
			rasgueo(u, a, v - 10, True, b * 0.3)


def picado(t0, b, acordes, v=62, sube=0):
	"""ukulele punteado, nota por nota; un acorde cada dos pulsos"""
	for i, a in enumerate(acordes):
		c = ACORDE[a]
		for j, k in enumerate((1, 2, 0, 3)):
			n(t0 + i * 2 * b + j * b / 2, b * 0.9, UKE, c[k] + sube, v + (8 if j == 0 else 0), 0.004)


def bajo(t0, b, acordes, v=88, corto=1.0):
	for i, a in enumerate(acordes):
		r = RAIZ[a]
		q = r + 7 if r < 46 else r - 5
		for ranura, x, largo, f in ((0, r, 1.4, 0), (3, q, 0.9, -14)):
			n(t0 + (i * 4 + ranura) * b / 2, largo * b / 2 * corto, BAJ, x, v + f)


def tambores(t0, b, pulsos, nivel=1.0, partes='bcms'):
	"""b bombo, c congas, m maracas, s clave de son, p palmas"""
	s = b / 2
	for i in range(int(round(pulsos * 2))):
		t, k = t0 + i * s, i % 8
		if 'b' in partes and k in (0, 3, 4):
			n(t, 0.1, BAT, BOMBO, (84 if k == 0 else 62) * nivel)
		if 'c' in partes:
			golpe = {1: (SLAP, 40), 2: (SLAP, 60), 3: (CONGA_B, 44), 5: (SLAP, 42), 6: (CONGA_A, 70), 7: (CONGA_A, 62), 0: (CONGA_B, 40), 4: (CONGA_B, 48)}[k]
			n(t, 0.09, BAT, golpe[0], golpe[1] * nivel, 0.004)
		if 'm' in partes:
			n(t, 0.05, BAT, MARACA, (46 if k % 2 == 0 else 58) * nivel, 0.004)
			n(t + s / 2, 0.04, BAT, MARACA, 26 * nivel, 0.004)
		if 's' in partes and k in (0, 3, 6):
			n(t, 0.05, BAT, CLAVE, 44 * nivel)
		if 'p' in partes and k in (2, 6):
			n(t, 0.05, BAT, PALMA, 52 * nivel)


TEMA_1 = [(0, 76, 1), (1, 79, 1), (2, 81, 1), (3, 79, 2), (5, 76, 1), (6, 72, 2), (8, 74, 1), (9, 76, 1), (10, 77, 1), (11, 81, 2), (13, 79, 1), (14, 79, 2)]


def tema(t0, b, ch, v, sube=0, desde=0, hasta=16):
	for ranura, x, largo in TEMA_1:
		if desde <= ranura < hasta:
			fuerte = 8 if ranura % 4 == 0 or ranura in (3, 11) else 0
			n(t0 + (ranura - desde) * b / 2, min(largo, hasta - ranura) * b / 2 * 0.88, ch, x + sube, v + fuerte, 0.003)


def escala(t0, t1, ch, notas, v0, v1, d=0.16, curva=1.0):
	m = len(notas)
	for i, x in enumerate(notas):
		k = i / max(1, m - 1)
		n(t0 + (t1 - t0) * k ** curva, d, ch, x, v0 + (v1 - v0) * k)


def redoble(t0, t1, ch, nota, v0, v1, r0=12, r1=26):
	t = t0
	while t < t1:
		k = (t - t0) / (t1 - t0)
		n(t, 0.06, ch, nota, v0 + (v1 - v0) * k)
		t += 1 / (r0 + (r1 - r0) * k)


def golpe(t, acorde, v=100, d=0.4, plato=70, timbal=None, metal=True, sube=0):
	"""toda la banda junta"""
	c = [x + sube for x in ACORDE[acorde]]
	rasgueo(t, acorde, min(120, v + 6), True, d, sube)
	for x in c:
		n(t, d * 0.8, MAR, x + 12, v)
		if metal:
			n(t, d * 0.75, MET, x, v - 14)
	r = RAIZ[acorde] + sube
	n(t, d, BAJ, r if r < 50 else r - 12, v)
	n(t, 0.1, BAT, BOMBO, v)
	n(t, 0.08, BAT, PALMA, v - 26)
	if plato:
		n(t, 0.12, BAT, PLATO, plato)
	if timbal is not None:
		n(t, 0.8, TIM, timbal, v + 6)


for c in range(16):
	if c != BAT:
		cc(0, c, 11, 118)

# ======== 1 · gancho (0 – 3.33): el coco entra rodando y abre tres ojos ========
b = E['susto'] / 6
ukulele(0, b, ['C', 'F', 'G7'], 80)
bajo(0, b, ['C', 'F', 'G7'], 86)
tambores(0, b, 6, 0.85, 'bcm')
for t, x in ((E['ojo1'], 79), (E['ojo2'], 84), (E['ojo3'], 88)):  # una nota por ojo
	n(t, 0.2, MAR, x, 104)
	n(t, 0.2, PIZ, x - 12, 96)
	n(t, 0.5, GLK, x, 78)
for r, x in ((6, 81), (7, 79), (8, 77), (9, 74), (10, 71)):
	n(r * b / 2, b * 0.42, MAR, x, 66)
for i, x in enumerate((79, 83, 86, 91)):  # "por UNO"
	n(E['uno'] + i * 0.03, 0.5, GLK, x, 60)
callar(E['susto'] - 0.02, [UKE, MAR, BAJ])
# ¿¡Por un ojo!? : susto y silencio
for x in (60, 63, 66, 69, 72):
	n(E['susto'], 0.22, MET, x, 96)
	n(E['susto'], 0.16, XIL, x + 12, 92)
	n(E['susto'], 0.16, PIZ, x, 100)
n(E['susto'], 0.7, TIM, 42, 112)
n(E['susto'], 0.1, BAT, BOMBO, 104)
callar(E['susto'] + 0.5, [TIM, MET])
escala(E['s2'] - 0.36, E['s2'] - 0.02, ARP, [60, 62, 64, 67, 69, 72, 74, 76, 79, 81], 40, 74, 0.5)

# ======== 2 · la palmera y el botón (4.76 – 8.72): entra el tema ========
b = (E['crece1'] - E['s2']) / 8
t0 = E['s2']
n(t0, 0.12, BAT, PLATO, 66)
ukulele(t0, b, ['C', 'C', 'F', 'G'], 78)
bajo(t0, b, ['C', 'C', 'F', 'G'], 88)
tambores(t0, b, 8, 0.9, 'bcms')
tema(t0, b, MAR, 88)
tema(t0, b, FLA, 40, 12)
escala(E['palmera1'] - 0.72, E['palmera1'] + 0.05, ARP, [55, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84], 34, 62, 0.4)
for i, x in enumerate((88, 91, 96)):  # se abre la flor
	n(E['flor'] + i * 0.05, 0.5, GLK, x, 62)
for i, x in enumerate((84, 88, 91, 96)):  # botón
	n(E['boton'] + i * 0.045, 0.6, GLK, x, 66)

# ======== 3 · ¡crece, crece, crece! (8.74 – 12.39) ========
for t, a, sig in ((E['crece1'], 'C', E['crece2']), (E['crece2'], 'D', E['crece3']), (E['crece3'], 'E', E['abre1'])):
	golpe(t, a, 104, 0.3, 58, RAIZ[a] - 12 if RAIZ[a] > 47 else RAIZ[a])
	c = sorted(ACORDE[a])
	escala(sig - 0.30, sig - 0.05, MAR, [c[0] + 12, c[1] + 12, c[2] + 12, c[3] + 12, c[1] + 24], 62, 92, 0.1)
	for j in range(int((sig - t) / 0.14)):
		n(t + 0.14 * (j + 1), 0.05, BAT, MARACA, 50 if j % 2 else 38)
t0 = E['abre1']  # se abre: el agua sube
golpe(t0, 'F', 84, 0.7, 72, 41, False)
for x in (53, 57, 60, 64, 71):
	n(t0, E['agua1'] - t0, CUE, x, 58)
rampa(t0, E['agua1'], CUE, 50, 118)
escala(E['llena'] - 0.06, E['agua1'], ARP, [53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89], 44, 86, 0.5)
escala(E['llena'], E['agua1'], MAR, [65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83], 48, 84, 0.12)
rasgueo(E['agua1'], 'G', 82, True, 0.36)
n(E['agua1'], 0.36, BAJ, 43, 84)
for i, x in enumerate((86, 91, 95)):
	n(E['agua1'] + i * 0.04, 0.6, GLK, x, 66)
callar(E['agua1'] + 0.4, [CUE])
for i, (g, v) in enumerate(((CONGA_A, 60), (CONGA_A, 66), (SLAP, 74))):
	n(E['agua1'] + 0.14 * (i + 0.6), 0.08, BAT, g, v)

# ======== 4 · la carne blanca (12.39 – 15.46): suave, punteado ========
t0 = E['siete'] - 0.22
b = (E['cierra1'] - t0) / 6
picado(t0, b, ['Am', 'F', 'G'], 74)
bajo(t0, b, ['Am', 'F', 'G'], 78)
tambores(t0, b, 6, 0.62, 'cm')
rampa(t0 - 0.02, t0, CUE, 90, 90, pasos=1)
for i, c in enumerate(((57, 60, 64, 69), (53, 60, 65, 69), (55, 59, 62, 67))):
	for x in c:
		n(t0 + i * 2 * b, 2 * b * 0.98, CUE, x, 44)
for r, x, largo in ((0, 76, 3), (3, 74, 1), (4, 81, 3), (7, 79, 1), (8, 79, 2), (10, 81, 1), (11, 83, 1)):
	n(t0 + r * b / 2, largo * b / 2 * 0.95, FLA, x, 72)
	n(t0 + r * b / 2, largo * b / 2 * 0.6, MAR, x - 12, 46)
for t, x in ((E['siete'], 81), (E['carne0'] + 0.25, 83), (E['carne0'] + 0.65, 84), (E['carne1'] - 0.2, 86), (E['blanca'] - 0.1, 88), (E['blanca'] + 0.28, 91)):  # pasan los meses
	n(t, 0.5, GLK, x, 58)
callar(E['cierra1'], [CUE, FLA])

# ======== 5 · maduro… y cae (15.46 – 23.6) ========
t0 = E['cierra1']
b = (E['maduro'] - t0) / 4
rasgueo(t0, 'C', 86, True, 0.4)
n(t0, 0.5, BAJ, 48, 88)
n(t0, 0.1, BAT, BOMBO, 84)
for i, a in enumerate(('F', 'G', 'Am')):
	rasgueo(t0 + (i + 1) * b, a, 74 + 4 * i, True, b * 0.5)
	rasgueo(t0 + (i + 1.5) * b, a, 62 + 4 * i, False, b * 0.3)
	n(t0 + (i + 1) * b, b * 0.8, BAJ, RAIZ[a], 84)
tambores(t0, b, 4, 0.75, 'cm')
for r, x in ((2, 77), (3, 81), (4, 79), (5, 83), (6, 81), (7, 84)):
	n(t0 + r * b / 2, b * 0.42, MAR, x, 76)
for x in (55, 59, 62, 65):
	n(E['maduro'], 0.34, CUE, x, 70)
rasgueo(E['maduro'], 'G7', 88, True, 0.3)
n(E['maduro'], 0.3, BAJ, 43, 88)
for i, x in enumerate((83, 86, 89)):
	n(E['maduro'] + i * 0.05, 0.4, GLK, x, 62)
callar(E['maduro'] + 0.42, [UKE, BAJ, CUE])
# "Ay, no…"
for i, x in enumerate((54, 53, 52)):
	n(E['ayno'] + 0.06 + i * 0.27, 0.2, PIZ, x, 82 - 6 * i)
	n(E['ayno'] + 0.06 + i * 0.27, 0.2, FAG, x - 12, 64 - 6 * i)
rampa(E['ayno'] + 0.3, E['truena'] - 0.03, TRE, 36, 112)
for x in (54, 57, 60, 63):
	n(E['ayno'] + 0.3, E['truena'] - E['ayno'] - 0.34, TRE, x, 64)
callar(E['truena'] - 0.03, [TRE])
# cae: todo baja
baja = list(range(96, 59, -1))
escala(E['cae'], E['pum'] - 0.03, XIL, baja, 60, 104, 0.07, 0.86)
escala(E['cae'] + 0.012, E['pum'] - 0.03, PIZ, [x - 12 for x in baja], 50, 88, 0.06, 0.86)
redoble(E['cae'] + 0.1, E['pum'] - 0.02, TIM, 41, 30, 104, 13, 26)
redoble(E['cae'] + 0.3, E['pum'] - 0.02, BAT, CAJA, 14, 70, 16, 32)
t = E['pum']  # ¡PUM!
for x in (36, 43):
	n(t, 1.0, TIM, x + 5, 124)
n(t, 0.7, BAJ, 36, 118)
n(t, 0.2, BAT, 35, 122)
n(t, 0.2, BAT, BOMBO, 122)
n(t, 0.2, BAT, PLATO, 92)
for x in (48, 51, 54, 57, 60):
	n(t, 0.34, MET, x, 104)
	n(t, 0.2, MAR, x, 104)
callar(t + 0.55, [MET, BAJ])
n(E['rebote'] + 0.1, 0.4, TIM, 45, 74)
for i in range(11):  # pajaritos dando vueltas
	n(E['pum'] + 0.36 + i * 0.075, 0.12, GLK, (88, 91, 90, 87)[i % 4], 46 - i)
	n(E['pum'] + 0.36 + i * 0.075, 0.1, ARP, (76, 79, 78, 75)[i % 4], 50 - i)
for x in (65, 66, 71):  # ¡auch!
	n(E['auch'], 0.14, PIZ, x, 98)
	n(E['auch'], 0.1, XIL, x + 12, 70)
n(E['auch'] + 0.02, 0.5, FAG, 41, 74)
for t, d, x in ((23.09, 0.12, 65), (23.25, 0.12, 64), (23.41, 0.5, 63)):  # trompeta con sordina: "uá, uá, uáaa"
	tono(t - 0.01, TRO, 0.35)
	n(t, d, TRO, x, 92)
	for i in range(8):
		tono(t + 0.01 + i * d / 9, TRO, 0.35 - 0.6 * i / 8 + (0.25 * (-1) ** i if d > 0.3 and i > 2 else 0))
callar(23.93, [TRO])
tono(23.95, TRO, 0)

# ======== 6 · de viaje por el mar (23.61 – 28.83): soñador, con tambor de acero ========
rampa(E['ola1'], E['flota'], CUE, 40, 104)
for x in (53, 57, 60, 65):
	n(E['ola1'] + 0.12, E['flota'] - E['ola1'] - 0.14, CUE, x, 58)
escala(E['flota'] - 0.42, E['flota'] - 0.02, ARP, [53, 57, 60, 65, 69, 72, 77, 81, 84], 44, 80, 0.6)
t0 = E['flota']
b = (E['llegamos'] - t0) / 6
n(t0, 0.12, BAT, PLATO, 52)
n(t0, 0.5, TIM, 41, 70)
rampa(t0, t0 + 0.05, CUE, 84, 84, pasos=1)
for i, (a, c) in enumerate((('F', (53, 57, 60, 65)), ('F', (53, 57, 62, 65)), ('C7', (52, 58, 60, 64)))):
	for x in c:
		n(t0 + i * 2 * b, 2 * b * 0.99, CUE, x, 50)
	for j in range(8):
		n(t0 + (i * 2 + j / 4) * b, b * 0.5, ARP, (c + (c[1] + 12, c[2] + 12))[[0, 2, 3, 4, 5, 4, 3, 2][j]], 46 + (8 if j % 4 == 0 else 0), 0.004)
bajo(t0, b, ['F', 'F', 'C'], 74, 1.6)
tambores(t0, b, 6, 0.5, 'cm')
tema(t0, b, TAM, 92, 5, 0, 12)
rasgueo(t0, 'F', 70, True, 0.7)
rasgueo(t0 + 2 * b, 'F', 58, True, 0.7)
rasgueo(t0 + 4 * b, 'C7', 60, True, 0.7)
# ¿ya llegamos? : cansado
t0 = E['llegamos']
for i, x in enumerate((60, 64, 69, 72)):
	n(t0 + 0.03 + i * 0.13, 0.9, UKE, x, 60 - 3 * i)
for x in (53, 57, 60, 64):
	n(t0, 1.3, CUE, x, 40)
for t, d, x in ((t0 + 0.02, 0.4, 84), (t0 + 0.46, 0.4, 81), (t0 + 0.92, 0.7, 77)):
	n(t, d, TAM, x, 62)
	n(t, d, FAG, x - 36, 50)
callar(E['ola2'] + 0.12, [CUE, FAG])

# ======== 7 · la playa y la lluvia (28.83 – 33.0) ========
t0 = E['ola2']
b = (E['asoma'] - t0) / 7
rampa(t0, t0 + 0.02, CUE, 88, 88, pasos=1)
ukulele(t0, b, ['C'], 76)
bajo(t0, b, ['C', 'Am', 'F', 'G7'][:4], 72)
tambores(t0, b, 2.4, 0.8, 'bcm')
for r, x in ((0, 79), (1, 76), (2, 79), (3, 84)):
	n(t0 + r * b / 2, b * 0.4, MAR, x, 82)
picado(t0 + 2 * b, b, ['Am', 'F'], 60)
picado(t0 + 6 * b, b / 2, ['G7'], 60)
gotas = [81, 84, 88, 91, 93, 96]
t = E['llueve']
while t < E['asoma'] - 0.25:  # gotitas
	n(t, 0.1, azar.choice((PIZ, XIL, GLK)), azar.choice(gotas), azar.randint(30, 52))
	t += azar.uniform(0.07, 0.17)
redoble(E['trueno'], E['trueno'] + 0.7, TIM, 38, 78, 20, 24, 18)
for i, (x, y) in enumerate(((65, 69), (67, 71), (69, 72), (71, 74), (72, 76), (74, 77), (76, 79), (77, 83))):  # el ojo se va abriendo
	t = E['ojo'] + (E['asoma'] - E['ojo']) * i / 8
	n(t, 0.24, MAR, x, 46 + 5 * i)
	n(t, 0.5, ARP, y, 48 + 5 * i)
rampa(E['ojo'], E['asoma'], CUE, 40, 118)
for x in (55, 59, 62, 65):
	n(E['ojo'], E['asoma'] - E['ojo'] - 0.02, CUE, x, 58)
t = E['asoma']  # ¡asoma!
for x in (60, 64, 67, 72):
	n(t, 0.42, CUE, x, 60)
rasgueo(t, 'C', 88, True, 0.4)
n(t, 0.4, BAJ, 48, 86)
n(t, 0.16, MAR, 84, 96)
for i, x in enumerate((84, 88, 91, 96)):
	n(t + i * 0.035, 0.6, GLK, x, 70)
callar(E['s8'], [CUE])

# ======== 8 · la esponja (33.0 – 38.68): chistosa, con fagot y pizzicato ========
t0 = E['s8']
b = (E['toma'] - t0) / 4
n(t0, 0.1, BAT, PLATO, 50)
for i, (r, q) in enumerate(((43, 50), (43, 50))):
	for j, x in enumerate((r, q)):
		n(t0 + (i * 2 + j) * b, b * 0.42, FAG, x, 84)
		n(t0 + (i * 2 + j) * b, b * 0.5, BAJ, x, 80)
		n(t0 + (i * 2 + j) * b, 0.08, BAT, BLOQUE_B, 44)
		for y in (59, 62, 67):
			n(t0 + (i * 2 + j + 0.5) * b, b * 0.24, PIZ, y, 72)
		n(t0 + (i * 2 + j + 0.5) * b, 0.06, BAT, BLOQUE_A, 40)
for r, x, largo in ((0, 79, 1), (1, 78, 1), (2, 79, 1), (3, 83, 2), (5, 79, 1), (6, 74, 1), (7, 76, 1)):
	n(t0 + r * b / 2, largo * b / 2 * 0.6, XIL, x, 82)
	n(t0 + r * b / 2, largo * b / 2 * 0.7, MAR, x - 12, 72)
for i in range(16):
	n(t0 + i * b / 4, 0.04, BAT, MARACA, 40 if i % 2 == 0 else 24)
t0 = E['toma']  # se toma el agua: la melodía baja con el agua
b = (E['come'] - t0) / 2
for i, x in enumerate((86, 85, 84, 83, 82, 81, 80, 79)):
	n(t0 + i * b / 4, b * 0.2, PIZ, x, 78 - 2 * i)
	n(t0 + i * b / 4, b * 0.2, MAR, x - 12, 66)
for i, x in enumerate((48, 47, 46, 45)):
	n(t0 + i * b / 2, b * 0.36, FAG, x, 78)
	n(t0 + i * b / 2, b * 0.4, BAJ, x, 76)
t0 = E['come']  # y se come la carne: mordida, mordida
b = (E['rico'] - t0) / 4
for i in range(4):
	for x in ACORDE['D7']:
		n(t0 + i * b, 0.1, MAR, x + (12 if i % 2 else 0), 84)
		n(t0 + i * b, 0.1, PIZ, x, 82)
	n(t0 + i * b, 0.12, FAG, (50, 45, 50, 42)[i], 84)
	n(t0 + i * b, 0.12, BAJ, (50, 45, 50, 42)[i], 84)
	n(t0 + i * b + b / 2, 0.05, BAT, BLOQUE_A if i % 2 else BLOQUE_B, 52)
t0 = E['rico']  # ¡mmm, qué rico!
b = (E['cierra2'] - t0) / 4
for i, a in enumerate(('Gmaj7', 'Em7', 'A7', 'D7')):
	rasgueo(t0 + i * b, a, 74, True, b * 0.8)
	rasgueo(t0 + (i + 0.66) * b, a, 50, False, b * 0.2)
	n(t0 + i * b, b * 0.8, BAJ, (43, 40, 45, 50)[i], 82)
	n(t0 + (i + 0.5) * b, 0.05, BAT, TRIANG, 34)
	n(t0 + i * b, 0.05, BAT, MARACA, 44)
	n(t0 + (i + 0.66) * b, 0.05, BAT, MARACA, 34)
for i, x in enumerate((71, 74, 78, 81, 83)):
	n(t0 + 0.05 + i * 0.05, 0.8, ARP, x, 60)
for r, x, d in ((1.0, 83, 0.6), (1.66, 81, 0.3), (2.0, 79, 0.6), (2.66, 76, 0.3), (3.0, 78, 0.8)):
	n(t0 + r * b, d * b, FLA, x, 70)
callar(E['cierra2'] - 0.01, [UKE, FLA])

# ======== 9 · ¡con esa fuerza…! (38.68 – 44.71) ========
t0 = E['cierra2']
rampa(t0, E['rompe'], TRE, 44, 124)
for x in (57, 61, 64, 67):
	n(t0 + 0.02, E['rompe'] - t0 - 0.06, TRE, x, 78)
redoble(t0 + 0.1, E['rompe'] - 0.03, TIM, 45, 24, 112, 12, 28)
redoble(E['raja1'], E['rompe'] - 0.03, BAT, CAJA, 14, 86, 15, 34)
for t, sube in ((E['raja1'], 0), (E['raja2'], 3)):
	for x in ACORDE['A7']:
		n(t, 0.12, MET, x + sube, 88)
		n(t, 0.1, XIL, x + 12 + sube, 92)
	n(t, 0.1, BAT, BOMBO, 96)
	n(t, 0.2, BAJ, 45 + sube, 92)
escala(E['raja2'] + 0.12, E['rompe'] - 0.04, PIZ, list(range(69, 82)), 60, 104, 0.06)
callar(E['rompe'] - 0.03, [TRE])
t = E['rompe']  # ¡ROMPE!
golpe(t, 'D', 120, 0.5, 118, 50)
n(t, 0.9, TIM, 38, 122)
for x in (62, 66, 69, 74, 78):
	n(t, 0.7, CUE, x, 86)
escala(t + 0.02, t + 0.34, TAM, [74, 78, 81, 86, 90], 84, 100, 0.3)
golpe(E['cascara'], 'G', 96, 0.4, 60, 43)
for i, x in enumerate((79, 83, 86)):
	n(E['cascara'] + i * 0.05, 0.3, TAM, x, 84)
callar(E['tarda'] - 0.02, [CUE, MET])
t0 = E['tarda']  # pasan dos meses: tic, tac
paso = (E['naci'] - t0) / 10
for i in range(10):
	n(t0 + i * paso, 0.05, BAT, BLOQUE_A if i % 2 == 0 else BLOQUE_B, 56 + 2 * i)
	n(t0 + i * paso, paso * 0.8, MAR, (62, 69, 66, 69, 64, 71, 67, 71, 69, 73)[i] + 12, 62 + 3 * i)
	n(t0 + i * paso, paso * 0.8, PIZ, (50, 57, 54, 57, 52, 59, 55, 59, 57, 61)[i], 62 + 3 * i)
	n(t0 + (i + 0.5) * paso, 0.04, BAT, MARACA, 34 + 2 * i)
redoble(E['naci'] - 0.4, E['naci'] - 0.02, TIM, 45, 40, 100, 16, 28)
t = E['naci']  # ¡NACÍ!
golpe(t, 'D', 112, 0.34, 100, 50)
escala(t + 0.03, t + 0.4, TAM, [74, 78, 81, 86, 90, 93], 80, 98, 0.24)
for x in (62, 66, 69, 74):
	n(t, 0.8, CUE, x, 74)
golpe(t + 0.46, 'G', 88, 0.22, 0, 43)
golpe(E['yanaci'] - 0.28, 'A', 92, 0.2, 0, 45)
t = E['yanaci'] + 0.02
golpe(t, 'D', 118, 0.42, 112, 50)
for i, x in enumerate((86, 90, 93, 98)):
	n(t + i * 0.035, 0.7, GLK, x, 74)
for x in (66, 69, 74, 78):
	n(t, 0.6, CUE, x, 78)
for i, (g, v) in enumerate(((CONGA_A, 74), (CONGA_A, 78), (CONGA_B, 84), (SLAP, 90))):  # remate
	n(E['s10'] - 0.32 + i * 0.08, 0.07, BAT, g, v)
callar(E['s10'] - 0.02, [CUE, MET])

# ======== 10 · otra palmera (44.71 – 48.42): toda la banda, un tono más arriba ========
t0 = E['s10']
b = (E['s11'] - t0) / 8
n(t0, 0.12, BAT, PLATO, 96)
ukulele(t0, b, ['D', 'D', 'G', 'A'], 88)
bajo(t0, b, ['D', 'D', 'G', 'A'], 96)
tambores(t0, b, 8, 1.1, 'bcmsp')
tema(t0, b, MAR, 100, 2)
tema(t0, b, TAM, 92, 2)
tema(t0, b, FLA, 58, 14)
for i, c in enumerate(((62, 66, 69), (62, 66, 69), (62, 67, 71), (61, 64, 69))):
	for x in c:
		n(t0 + i * 2 * b, 2 * b * 0.96, CUE, x, 54)
rampa(t0, t0 + 0.02, CUE, 96, 96, pasos=1)
escala(E['sube'], E['arriba'], ARP, [50, 54, 57, 62, 66, 69, 74, 78, 81, 86, 90, 93], 44, 84, 0.5)
for i, x in enumerate((90, 93, 98)):  # tres coquitos
	n(E['mas'] - 0.03 + i * 0.13, 0.4, GLK, x, 78)
	n(E['mas'] - 0.03 + i * 0.13, 0.12, PIZ, x - 12, 92)
for i in range(3):  # ¡hola!
	n(E['hola'] + i * 0.05, 0.2, MAR, (81, 85, 88)[i], 92)
callar(E['s11'], [CUE])

# ======== 11 · la pregunta (48.42 – 52.74) ========
t0 = E['s11']
b = (E['oigan'] - t0) / 4
ukulele(t0, b, ['D', 'G'], 80)
bajo(t0, b, ['D', 'A'], 86)
tambores(t0, b, 4, 0.8, 'bcm')
for r, x in ((0, 78), (1, 81), (2, 83), (3, 81)):
	n(t0 + r * b / 2, b * 0.4, MAR, x, 78)
for i, x in enumerate((90, 93, 98)):  # el agua: agudo
	n(E['agua3'] + i * 0.04, 0.5, GLK, x, 72)
for i, x in enumerate((69, 73, 76)):  # la carne: grave
	n(E['carne3'] + i * 0.03, 0.3, MAR, x, 92)
callar(E['oigan'] - 0.02, [UKE, BAJ, MAR])
t = E['oigan']  # ¡oigan!: se corta la música
for x in (61, 64, 67, 70):
	n(t, 0.12, MET, x, 84)
	n(t, 0.1, PIZ, x, 96)
n(t, 0.1, BAT, BOMBO, 88)
for i, x in enumerate((57, 58, 57, 61)):  # de puntillas
	n(t + 0.36 + i * 0.17, 0.1, PIZ, x, 70)
	n(t + 0.36 + i * 0.17, 0.1, FAG, x - 12, 58)
for x in (55, 61, 64, 70):  # ¡NO!
	n(51.52, 0.16, MET, x, 82)
	n(51.52, 0.1, XIL, x + 12, 76)
n(51.52, 0.4, TIM, 45, 86)
for i, x in enumerate((57, 56, 57, 59, 61)):
	n(51.84 + i * 0.15, 0.1, PIZ, x, 68 + 3 * i)
	n(51.84 + i * 0.15, 0.1, FAG, x - 12, 56 + 3 * i)
redoble(E['comenta'] - 0.3, E['comenta'] - 0.02, BAT, CONGA_A, 40, 92, 14, 24)
t = E['comenta']  # ¡COMENTA!
golpe(t, 'D', 118, 0.5, 112, 50)
for x in (62, 66, 69, 74, 78):
	n(t, 0.75, CUE, x, 80)
escala(t + 0.02, t + 0.3, TAM, [74, 78, 81, 86, 90], 88, 100, 0.4)
for i, x in enumerate((86, 90, 93, 98)):
	n(t + 0.05 + i * 0.03, 0.8, GLK, x, 70)
# sale corriendo
corre = [86, 85, 86, 88, 90, 88, 86, 85, 83, 81, 79, 78]
for i, x in enumerate(corre):
	n(E['huye'] + i * 0.036, 0.05, XIL, x, 84 - 2 * i)
callar(E['regresa'] - 0.05, [CUE, MET, TAM])

# ======== entrada (54.01 – 55.13): lleva de vuelta al principio ========
t0 = E['regresa']
s = (FIN - t0) / 4
for i, (abajo, v) in enumerate(((True, 62), (False, 58), (True, 74), (False, 72))):
	rasgueo(t0 + i * s, 'G7', v, abajo, s * 0.7)
rasgueo(FIN - s / 2, 'G7', 80, False, s * 0.4)
for i, x in enumerate((43, 45, 47)):
	n(t0 + (0, 2, 3)[i] * s, s * 0.85, BAJ, x, 76 + 6 * i)
for i, (g, v) in enumerate(((CONGA_B, 46), (SLAP, 50), (CONGA_B, 54), (SLAP, 58), (CONGA_A, 66), (CONGA_A, 72), (CONGA_B, 80), (CONGA_B, 88))):
	n(t0 + i * s / 2, 0.08, BAT, g, v)
	n(t0 + i * s / 2, 0.04, BAT, MARACA, 36 + 4 * i)
escala(FIN - 0.5, FIN - 0.04, MAR, [67, 71, 74, 77, 79, 83], 56, 88, 0.1)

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
	else:
		tr.append(mido.Message('control_change', channel=e[1], control=e[2], value=e[3], time=dt))
tr.append(mido.MetaMessage('end_of_track', time=int(1.6 * TPS)))
os.makedirs(SALE, exist_ok=True)
mid.save(os.path.join(SALE, 'musica.mid'))
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '48000', '-o', 'synth.polyphony=768', '-o', 'synth.reverb.room-size=0.62', '-o', 'synth.reverb.level=0.7', '-o', 'synth.reverb.width=0.9',
	'-F', os.path.join(SALE, 'musica.wav'), SF2, os.path.join(SALE, 'musica.mid')], check=True)
print('listo:', sum(1 for e in EV if e[2][0] == 'on'), 'notas,', round(FIN, 2), 's')
