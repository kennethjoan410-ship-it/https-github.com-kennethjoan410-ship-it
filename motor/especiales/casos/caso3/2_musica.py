"""Música original de «¿Fue Memo?», caso 3: El peor falsificador de billetes.
Swing de banda para el Nueva York de 1938, cascabeles para la nieve, piano de cantina para el póker, cajita de música y vals para el abuelito, fanfarria para el estreno…
La tonada del billete (BILLETE) termina con las notas EQUIVOCADAS cada vez que sale el billete feo, igual que su «WAHSINGTON»:
solo queda bien cuando el Inspector acomoda las letras, cuando los niños lo hallan, en el estreno y en la fiesta.
La firma de la serie («fue-Me-mo») sale en el título, en «caso cerrado» y al final.
Está escrita en segundos reales: cada parte empieza en su corte y los golpes caen donde pasan las cosas en pantalla.

   python3 2_musica.py      deja musica.mid y musica.wav en motor/public/reel/casos/caso3/
"""
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
from orquesta import *  # noqa: E402,F403

SALE = os.path.abspath(os.path.join(AQUI, '../../../public/reel/casos/caso3'))
E = json.loads(subprocess.run(['node', os.path.join(AQUI, '../ver_eventos.mjs'), 'caso3'], capture_output=True, text=True, check=True).stdout)
PIES, FIN = E['pisadas'], E['fin']
FLAUTA, CHIFLIDO, TUBA, SORDINA, CLAVECIN, CANTINA, VIBRAFONO, CAJITA, CELESTA = 73, 78, 58, 59, 6, 3, 11, 10, 8

# la tonada del billete, en grados y con swing: sube muy creído, baja… y cierra
BILLETE = [(0, 0, 0.55), (0.67, 4, 0.28), (1, 7, 0.55), (1.67, 9, 0.28), (2, 12, 0.6), (2.67, 9, 0.28), (3, 7, 0.6), (3.67, 4, 0.28), (4, 5, 0.6), (4.67, 4, 0.28), (5, 2, 0.6), (5.67, -1, 0.28), (6, 0, 1.6)]
# la del abuelito: un vals que se mece
ABUELO = [(0, 4, 0.9), (1, 7, 0.9), (2, 12, 0.9), (3, 11, 1.4), (4.5, 9, 0.4), (5, 7, 0.9), (6, 5, 0.9), (7, 9, 0.9), (8, 2, 0.9), (9, 4, 2.4)]


def billete(t0, b, ch, raiz, v, hasta=None, desde=0.0, hasta_pulso=9.0, corto=1.0):
	canta(t0, b, ch, [(q - desde, x, d * corto) for q, x, d in BILLETE if desde <= q < hasta_pulso], v, raiz, hasta=hasta)


def feo(t0, b, ch, raiz, v, cae=None, desde=0.0):
	"""la misma, pero con las últimas dos notas mal puestas; la última se desinfla"""
	billete(t0, b, ch, raiz, v, desde=desde, hasta_pulso=5.5)
	n(t0 + (5.67 - desde) * b, 0.28 * b, ch, raiz + 3, v)
	desliza(t0 + (6 - desde) * b, cae or 1.6 * b, TRO, raiz + 1, v + 4, 0, -4, 0.35, 0.2)


def ay(t0, b, raiz, v=96, largo=0.4):
	"""cuatro notas tristes con sordina: cada una más abajo"""
	for i in range(4):
		d = b * 0.86 if i < 3 else largo
		desliza(t0 + i * b, d, TRO, raiz - i, v + 2 * i, 0.5 if i < 3 else 0, 0 if i < 3 else -3, 0.0 if i < 3 else 0.3, 0.0 if i < 3 else 0.35)
		n(t0 + i * b, d * 0.9, FAG, raiz - 12 - i, v - 12)
		n(t0 + i * b, 0.1, BAJ, raiz - 24 - i, v - 2)


def camina(t0, b, notas, v=96, hasta=None):
	"""contrabajo que camina y platillo con swing"""
	for i, g in enumerate(notas):
		t = t0 + i * b
		if hasta is not None and t > hasta - 0.05:
			break
		n(t, b * 0.82, BAJ, g, v, 0.003)
		n(t, 0.06, BAT, RIDE, 60 if i % 2 else 48)
		if i % 2:
			n(t, 0.05, BAT, HHPIE, 58)
			if hasta is None or t + 0.67 * b < hasta - 0.04:
				n(t + 0.67 * b, 0.05, BAT, RIDE, 42)


def vals(t0, b, compases, v=84, quien=PIZ, hasta=None):
	"""um-pa-pa: [(bajo, (acorde)), …]"""
	for i, (g, ac) in enumerate(compases):
		t = t0 + 3 * i * b
		if hasta is not None and t > hasta - 0.08:
			break
		n(t, b * 1.2, BAJ, g, v + 14)
		for k in (1, 2):
			if hasta is None or t + k * b < hasta - 0.08:
				juntas(t + k * b, 0.08, quien, ac, v - 6 * (k == 2))
				n(t + k * b, 0.05, BAT, HH, 32)


# ======== 1 · ¡es FALSO! ¡y está feísimo! (0 – 2.53) ========
golpe(0, [34], [58, 62, 65, 68], 102, 0.08, SPLASH, 72)
desliza(0.0, 0.13, FLA, 91, 80, 0, -12)  # baja el billete…
q = E['azota']  # …¡zas!, contra el mostrador
golpe(q, [34, 46], [58, 62, 65, 68, 74], 114, 0.2, PLATO, 90)
cambia(0, CUE, TREMOLO)
cc(0, CUE, 11, 104)
juntas(q, E['sella'] - q - 0.06, CUE, [70, 74, 77, 80], 88)
rampa(q + 0.16, E['sella'] - 0.08, CUE, 104, 54)
billete(q + 0.14, 0.17, CLA, 70, 86, hasta=E['sella'] - 0.06, hasta_pulso=3.0)  # el billete se presenta, muy creído…
billete(q + 0.14, 0.17, PIZ, 70, 84, hasta=E['sella'] - 0.06, hasta_pulso=3.0)
q = E['sella']  # …y le cae el sello
callar(q - 0.03, [CUE, CLA])
golpe(q, [33, 45], [57, 60, 63, 66, 69], 116, 0.24, PLATO, 92)
juntas(q, 0.4, CUE, [69, 72, 75, 78], 96)
cc(q, CUE, 11, 108)
desliza(q + 0.1, 0.36, FLA, 87, 82, 0, -14, 0.1)
for k, x in ((0.0, 64), (0.12, 67)):
	n(E['yEsta'] + k, 0.08, PIZ, x, 86)
	n(E['yEsta'] + k, 0.05, BAT, BLOQUE_B, 52)
ay(E['feisimo'] + 0.02, 0.17, 65, 98, 0.24)
n(E['feisimo'] + 0.02, 0.1, BAT, BOMBO, 70)

# ======== 2 · Nueva York, 1938 (2.53 – 5.05): la banda ========
t = E['c2']
callar(t - 0.02, [CUE, TRO, FAG, MET, FLA])
redoble(t, E['sube'] - 0.03, BAT, CAJA, 44, 92, 18, 24)
escala(t + 0.02, E['sube'] - 0.02, CLA, [58, 60, 61, 62, 63, 65, 67, 68, 69, 70, 72, 74], 74, 100, 0.05, 0.9)
escala(t + 0.02, E['sube'] - 0.02, PIZ, [46, 48, 50, 53, 55, 58, 60, 62], 74, 96, 0.05, 0.9)
q = E['sube']  # ¡sale el Inspector!
b = (E['tapa'] - q) / 6
camina(q, b, [46, 50, 53, 55, 56, 53], 104)
golpe(q, [34], [62, 65, 68, 72], 106, 0.14, PLATO, 82)
billete(q, b, TRO, 70, 96, hasta_pulso=3.9)
billete(q, b, CLA, 70, 76, hasta_pulso=3.9)
for k, d, ac, v in ((1.67, 0.08, (62, 65, 68, 72), 86), (2, 0.2, (61, 65, 67, 70), 98), (3.67, 0.08, (62, 65, 68, 72), 88), (4, 0.34, (63, 67, 70, 73), 100), (5, 0.1, (63, 66, 69, 72), 90), (5.67, 0.1, (64, 67, 70, 73), 98)):
	juntas(q + k * b, d, MET, ac, v)
	n(q + k * b, 0.05, BAT, CAJA, v - 26)
q = E['tapa']  # ¡clang!, la tapa
callar(q - 0.02, [MET, TRO, CLA])
golpe(q, [35, 41], [59, 65, 71], 112, 0.16, PLATO, 86)
juntas(q, 0.4, GLK, [89, 95], 84)
desliza(q + 0.03, 0.34, MET, 71, 88, 0, -9, 0.05)
for i, k in enumerate((0.12, 0.23, 0.32, 0.395, 0.455, 0.5, 0.535, 0.565)):  # queda bailando en la banqueta
	n(q + k, 0.05, PIZ, (53, 56)[i % 2], 84 - 6 * i)
	n(q + k, 0.05, VIB, (77, 80)[i % 2], 66 - 5 * i)

# ======== 3 · alguien imprime billetes… de un dólar (5.05 – 8.03) ========
t = E['c2b']
callar(t - 0.02, [MET, VIB, GLK])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t, E['plaf'] - t - 0.06, CUE, [43, 50, 55], 80)
rampa(t + 1.4, E['plaf'] - 0.07, CUE, 44, 116)
b = 0.19
canta(E['escupe'][0] - b, b, FAG, [(0, 50, 0.5), (1, 55, 0.6), (2, 54, 0.4), (2.5, 55, 0.4), (3, 58, 0.7), (4, 57, 0.4), (4.5, 56, 0.4), (5, 57, 0.7), (6, 60, 0.4), (6.5, 58, 0.4), (7, 61, 0.9)], 92)
for i, q in enumerate(E['escupe']):  # cha-chunk… cha-chunk…
	g = (43, 46, 45, 49)[i]
	n(q, 0.14, BAJ, g, 106)
	n(q, 0.1, TIM, g, 70)
	juntas(q, 0.07, PIZ, [g + 12, g + 19, g + 24], 90)
	n(q, 0.06, BAT, BOMBO, 74)
	n(q + 0.09, 0.05, BAT, BLOQUE_B, 60)
	n(q + 0.19, 0.05, BAT, BLOQUE_A, 64)
	n(q + 0.19, 0.06, CLV, g + 27, 70)
	n(q + 0.27, 0.05, BAT, BLOQUE_B, 50)
	n(q + 0.02, 0.2, GLK, (91, 94, 93, 97)[i], 62)  # sale otro
q = E['plaf']  # uno viene volando… ¡plaf!
escala(E['escupe'][3] + 0.24, q - 0.03, ARP, [50, 55, 58, 62, 67, 70, 74, 79, 82, 86, 91, 94], 58, 104, 0.3, 0.85)
redoble(E['escupe'][3] + 0.3, q - 0.03, BAT, CAJA, 20, 84, 18, 30)
desliza(E['escupe'][3] + 0.3, q - E['escupe'][3] - 0.34, FLA, 79, 86, 0, 12)
callar(q - 0.02, [CUE, FAG, FLA, ARP])
golpe(q, [30, 42], [58, 61, 66, 70], 114, 0.16, SPLASH, 90)
desliza(E['dolar'], 0.36, TRO, 67, 98, 0, -4, 0.35, 0.3)  # la nota que no era
n(E['dolar'], 0.3, FAG, 54, 82)
desliza(q + 0.46, E['c3'] - q - 0.5, CLA, 78, 74, 0, -14)  # se resbala por el vidrio

# ======== 4 · ¿y por qué me ven a mí? (8.03 – 9.45): la cajita del carro de helados ========
t = E['c3']
callar(t - 0.02, [TRO, FAG, CLA])
cambia(t - 0.02, VIB, CAJITA)
canta(t + 0.03, 0.2, VIB, [(0, 79, 0.45), (0.67, 83, 0.25), (1, 86, 0.6), (2, 84, 0.3), (2.33, 86, 0.3), (2.67, 84, 0.25), (3, 81, 0.3)], 98)
for i, (g, ac) in enumerate(((43, (59, 62)), (50, (59, 62)), (48, (60, 64)))):
	n(t + 0.03 + 0.2 * i, 0.1, BAJ, g, 78)
	juntas(t + 0.13 + 0.2 * i, 0.05, PIZ, ac, 68)
	n(t + 0.03 + 0.2 * i, 0.05, BAT, TRIANG_C, 50)
q = E['ven']
callar(q - 0.05, [VIB])
for k, x in ((0.0, 61), (0.12, 60)):  # ¿quién, yo?
	n(q + k, 0.09, PIZ, x, 92)
	n(q + k, 0.1, FAG, x - 12, 86)
q, u = E['cae']  # se le cae la bola…
juntas(q, 0.1, PIZ, [58, 64, 70], 92)
desliza(q + 0.01, u - q - 0.02, FLA, 89, 92, 0, -15, 0.12)
n(u, 0.22, BAJ, 34, 110)  # …¡splash!
n(u, 0.2, TIM, 41, 88)
n(u, 0.2, FAG, 41, 92)
n(u, 0.08, BAT, BOMBO, 80)

# ======== 5 · ¿Fue Memo? (9.45 – 10.76) ========
callar(E['c4'] - 0.02, [FLA, FAG])
cambia(E['c4'] - 0.02, VIB, VIBRAFONO)
cambia(E['c4'] - 0.02, CUE, TREMOLO)
titulo(E['c4'], E['memo'], E['c5'])

# ======== 6 · pista uno: papel corriente (10.76 – 12.38) ========
t = E['c5']
callar(t - 0.02, [VIB, GLK, CLA, FAG, MET, TIM])
q, u = E['avion']
b = (q - t - 0.02) / 4
pesquisa(t + 0.02, b, 4, 0, 96, hasta=q - 0.02)
for k in (0.0, 0.07):  # doblez, doblez…
	n(q + k, 0.05, PIZ, 74 + int(60 * k), 84)
	n(q + k, 0.05, BAT, BLOQUE_A, 56)
desliza(q + 0.13, u - q - 0.16, FLA, 86, 88, -5, 4, 0.0, 0.5)  # el avioncito
escala(q + 0.13, u - 0.05, ARP, [55, 62, 67, 70, 74, 79, 82, 86], 56, 80, 0.3)
callar(u - 0.02, [FLA])
golpe(u, [38], [57, 60, 66], 100, 0.1, None)  # ¡pic!, en la nariz
desliza(u + 0.02, 0.16, TRO, 69, 90, 0, 5)
juntas(u + 0.02, 0.2, GLK, [90, 96], 70)

# ======== 7 · pista dos: WAHSINGTON (12.38 – 14.95) ========
t, (q, u) = E['c6'], E['letras']
callar(t - 0.02, [TRO, GLK, ARP])
b = (q - t - 0.04) / 6  # la nota equivocada cae justo cuando se ponen rojas las letras
billete(t + 0.04, b, CLA, 70, 92, hasta_pulso=5.5)
billete(t + 0.04, b, PIZ, 58, 88, hasta_pulso=5.5)
for ch, x, v in ((CLA, 73, 94), (PIZ, 61, 90)):
	n(t + 0.04 + 5.67 * b, 0.28 * b, ch, x, v)
for i, g in enumerate((46, 50, 53, 50, 51, 53)):
	n(t + 0.04 + i * b, b * 0.7, BAJ, g, 92)
	n(t + 0.04 + i * b, 0.05, BAT, ARO if i % 2 else HHPIE, 52)
	n(t + 0.04 + (i + 0.67) * b, 0.05, BAT, HH, 38)
desliza(q, 0.5, TRO, 71, 104, 0, -3, 0.4, 0.4)  # ¡uy!
juntas(q, 0.4, FAG, [52, 59], 90)
n(q, 0.3, BAJ, 40, 104)
n(q, 0.05, BAT, CENCERRO, 60)
escala(u - 0.02, u + 0.24, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86, 89, 94], 78, 104, 0.3)  # brincan a su lugar
desliza(u, 0.22, FLA, 77, 88, 0, 12)
q = u + 0.24
for i, x in enumerate((72, 69)):  # …y ahora sí, bien escrita
	for ch, m, v in ((VIB, 0, 98), (GLK, 12, 76), (CLA, 0, 86), (MET, -12, 78)):
		n(q + 0.07 * i, 0.06, ch, x + m, v)
juntas(q + 0.14, E['c7'] - q - 0.17, VIB, [70, 74, 77, 82], 92)
golpe(q + 0.14, [34, 46], [58, 62, 65, 70], 100, 0.18, SPLASH, 70)
brilla(q + 0.14, E['c7'] - 0.04, [82, 86, 89, 94], 72, 56, 0.06)

# ======== 8 · pista tres: nunca la misma tienda (14.95 – 18.63): de puntillas ========
t = E['c7']
callar(t - 0.02, [VIB, GLK, CLA, MET, FLA, TRO])
MISTERIO = (0, 3, 2, 3, 7, 6, 7, 3)
s, pies = E['compras'], PIES['embozado']
for i, q in enumerate(s):
	r = 43 + i  # en cada tienda, medio tono más arriba
	antes = [p for p in pies if (s[i - 1] if i else t) < p < q]
	for k, p in enumerate(antes):  # una nota por cada pasito
		n(p, 0.07, PIZ, r + 24 + MISTERIO[(k + 2 * i) % 8], 92)
		n(p, 0.09, FAG, r + 12 + MISTERIO[(k + 2 * i) % 8], 88)
	n((antes[0] if antes else q - 0.4), 0.2, BAJ, r, 96)
	n(q - 0.16, 0.12, BAJ, r + 7, 90)
	juntas(q, 0.1, PIZ, [r + 24, r + 28, r + 31], 94)  # ¡clin!, pagado
	juntas(q, 0.28, GLK, [r + 48, r + 55], 82)
	n(q, 0.12, BAT, TRIANG, 70)
	n(q, 0.12, BAJ, r, 104)
for i, p in enumerate(PIES['espaldas']):  # el Inspector, de espaldas
	n(p, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 40 + i)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 36)
juntas(s[2] + 0.1, E['tong'] - s[2] - 0.14, CUE, [46, 52, 58], 82)
rampa(s[2] + 0.1, E['tong'] - 0.05, CUE, 36, 112)
q = E['tong']  # ¡TONG!
callar(q - 0.03, [CUE, FAG])
golpe(q, [29, 41], [59, 65, 71], 116, 0.14, PLATO, 88)
juntas(q, 0.5, VIB, [65, 71, 77], 104)
juntas(q, 0.4, GLK, [89, 95], 84)
for i in range(6):  # pajaritos y estrellas
	n(q + 0.14 + 0.06 * i, 0.06, FLA, (93, 96)[i % 2], 82 - 6 * i)

# ======== 9 · lo buscó DIEZ años (18.63 – 21.55) ========
t = E['c8']
callar(t - 0.02, [VIB, GLK, FLA, MET])
q, u = E['corre']
b = (q - t - 0.04) / 6
canta(t + 0.04, b, FAG, [(0, 50, 0.6), (1, 53, 0.4), (1.5, 52, 0.4), (2, 50, 0.7), (3, 57, 0.7), (4, 56, 0.4), (4.5, 57, 0.4), (5, 58, 0.8)], 92)
canta(t + 0.04, b, CLA, [(0, 62, 0.6), (1, 65, 0.4), (1.5, 64, 0.4), (2, 62, 0.7), (3, 69, 0.7), (4, 68, 0.4), (4.5, 69, 0.4), (5, 70, 0.8)], 70)
for i, g in enumerate((38, 45, 38, 45, 43, 44)):
	n(t + 0.04 + i * b, b * 0.6, BAJ, g, 96)
	n(t + 0.04 + (i + 0.5) * b, 0.05, BAT, CAJA, 30)
reloj(t + 0.04, q - 0.02, b, 56)
cambia(t, CUE, TREMOLO)
cc(q - 0.1, CUE, 11, 40)
juntas(q - 0.05, u - q, CUE, [50, 53, 57, 62], 84)
rampa(q, u - 0.04, CUE, 40, 114)
for i, p in enumerate(E['anuales'][:-1]):  # vuelan las hojas del calendario: un año, otro año…
	x = 62 + (0, 2, 3, 5, 7, 8, 10, 11, 12)[i]
	n(p, 0.07, PIZ, x, 82 + 3 * i)
	n(p, 0.07, CLV, x + 12, 70 + 3 * i)
	n(p, 0.05, BAT, BLOQUE_B if i % 2 else BLOQUE_A, 58 + 4 * i)
callar(u - 0.03, [CUE])
juntas(u, 0.14, PIZ, [50, 57, 62], 94)  # …y diez
desliza(u + 0.02, 0.22, TRO, 62, 88, 0, -5, 0.2, 0.2)
n(u, 0.22, FAG, 38, 96)
n(u, 0.2, BAJ, 38, 104)

# ======== 10 · ¿y tú, de quién sospechas? (21.55 – 23.37) ========
callar(E['c9'] - 0.02, [TRO, FAG, CUE, CLV])
pregunta(E['c9'], E['tu'], E['lamparas'], E['c10'])

# ======== 11 · unos niños en la nieve (23.37 – 26.47) ========
t = E['c10']
callar(t - 0.02, [CUE, VIB, GLK, MET, PIZ])
s = E['escarba']
b = (s[0] - t - 0.02) / 4
for i in range(8):  # cascabeles y carreritas
	n(t + 0.02 + i * b / 2, 0.05, BAT, PANDERO, 60 if i % 2 == 0 else 40)
	n(t + 0.02 + i * b / 2, 0.05, BAT, MARACA, 44)
canta(t + 0.02, b, FLA, [(0, 84, 0.4), (0.5, 88, 0.4), (1, 91, 0.4), (1.5, 88, 0.4), (2, 89, 0.4), (2.5, 86, 0.4), (3, 88, 0.4), (3.5, 91, 0.4)], 86)
canta(t + 0.02, b, GLK, [(0, 84, 0.4), (1, 91, 0.4), (2, 89, 0.4), (3, 88, 0.4)], 72)
for i, (g, ac) in enumerate(((48, (64, 67)), (43, (64, 67)), (43, (65, 71)), (48, (64, 67)))):
	n(t + 0.02 + i * b, 0.12, BAJ, g, 92)
	juntas(t + 0.02 + (i + 0.5) * b, 0.06, PIZ, ac, 76)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 40)
juntas(s[0], E['hallan1'] - s[0] - 0.05, CUE, [55, 60, 64], 80)
rampa(s[0], E['hallan1'] - 0.05, CUE, 40, 114)
for i, q in enumerate(s):  # escarban, escarban, escarban…
	escala(q, q + 0.12, PIZ, [x + 2 * i for x in (55, 60, 64, 67, 72)], 80, 98 + 4 * i, 0.05)
	n(q, 0.12, BAJ, 43 + 2 * i, 96)
	n(q, 0.06, BAT, CAJA, 50 + 12 * i)
q = E['hallan1']  # ¡billetes!
callar(q - 0.03, [CUE, FLA])
cambia(q - 0.02, CUE, CORO)
cc(q - 0.01, CUE, 11, 110)
juntas(q, 0.6, CUE, [65, 69, 72, 77, 81], 88)
golpe(q, [29, 41], [65, 69, 72, 77], 110, 0.2, PLATO, 88)
escala(q - 0.02, q + 0.2, ARP, [41, 48, 53, 57, 60, 65, 69, 72, 77, 81, 84, 89], 84, 108, 0.4)
b = (t - t + E['c11'] - q - 0.16) / 7
for ch, r, v in ((GLK, 89, 78), (FLA, 89, 84), (MET, 65, 86)):
	billete(q + 0.12, b, ch, r, v, hasta=E['c11'] - 0.04)
for i, (g, ac) in enumerate(((41, (69, 72)), (48, (69, 72)), (41, (69, 72)), (48, (69, 72)), (46, (70, 74)), (48, (70, 76)), (41, (69, 72)))):
	n(q + 0.12 + i * b, b * 0.6, BAJ, g, 96)
	juntas(q + 0.12 + (i + 0.67) * b, 0.05, PIZ, ac, 80)
	n(q + 0.12 + i * b, 0.05, BAT, PANDERO, 58)
	n(q + 0.12 + (i + 0.67) * b, 0.05, BAT, CAJA if i % 2 else PANDERO, 44)
brilla(q + 0.1, E['c11'] - 0.3, [89, 93, 96, 101], 66, 48, 0.09)

# ======== 12 · ¡jugando póker! (26.47 – 28.11): piano de cantina ========
t = E['c11']
callar(t - 0.02, [CUE, FLA, MET, GLK, ARP])
cambia(t - 0.02, CLV, CANTINA)
q = E['asoma']
b = (q - t - 0.02) / 4
canta(t + 0.02, b, CLV, [(0, 72, 0.4), (0.5, 76, 0.4), (0.75, 79, 0.5), (1.25, 81, 0.25), (1.5, 79, 0.4), (2, 77, 0.4), (2.25, 81, 0.25), (2.5, 84, 0.6), (3.25, 81, 0.25), (3.5, 79, 0.4)], 104)
canta(t + 0.02, b, CLV, [(0, 64, 0.4), (1.5, 64, 0.3), (2, 65, 0.4), (2.5, 65, 0.4), (3.5, 62, 0.3)], 78)
for i, (g, ac) in enumerate(((48, (55, 60, 64)), (43, (55, 60, 64)), (41, (57, 60, 65)), (43, (55, 59, 65)))):
	n(t + 0.02 + i * b, 0.1, BAJ, g, 98)
	n(t + 0.02 + i * b, 0.1, CLV, g, 84)
	juntas(t + 0.02 + (i + 0.5) * b, 0.07, CLV, ac, 74)
	n(t + 0.02 + (i + 0.5) * b, 0.05, BAT, ARO, 50)
callar(q - 0.02, [CLV])  # se asoma una barba…
desliza(q, 0.2, FAG, 47, 100, 0, 6)
juntas(q, 0.12, CLV, [59, 62, 65, 68], 104)
n(q, 0.16, BAJ, 43, 108)
n(q, 0.05, BAT, BOMBO, 70)
b = (E['c12'] - q - 0.26) / 4
u = q + 0.24  # …y ellos siguen jugando
canta(u, b, CLV, [(0, 76, 0.4), (0.5, 79, 0.4), (0.75, 84, 0.5), (1.25, 86, 0.25), (1.5, 84, 0.4), (2, 83, 0.3), (2.5, 86, 0.3), (3, 84, 0.8)], 106)
for i, (g, ac) in enumerate(((48, (55, 60, 64)), (43, (55, 60, 64)), (43, (55, 59, 65)), (48, (55, 60, 64)))):
	n(u + i * b, 0.1, BAJ, g, 98)
	n(u + i * b, 0.1, CLV, g, 82)
	juntas(u + (i + 0.5 * (i < 3)) * b, 0.08, CLV, ac, 78)
	n(u + (i + 0.5) * b, 0.05, BAT, ARO, 48)
n(u + 3 * b, 0.3, GLK, 96, 74)

# ======== 13 · era un abuelito (28.11 – 30.81) ========
t = E['c12']
callar(t - 0.03, [CLV, FAG])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 64)
juntas(t, E['abre'] - t - 0.03, CUE, [41, 47, 53], 78)
n(t, 0.3, BAJ, 29, 90)
for q in E['toca']:  # toc, toc
	n(q, 0.06, PIZ, 41, 70)
q = E['abre']  # se abre la puerta… ¡aaay, qué lindo!
callar(q - 0.02, [CUE])
cambia(q - 0.01, CUE, CUERDAS)
cc(q, CUE, 11, 74)
escala(q, q + 0.24, ARP, [53, 57, 60, 65, 69, 72, 77, 81, 84, 89], 62, 92, 0.4)
u = q + 0.2
b = (E['c13'] - u - 0.02) / 9.4
cambia(u - 0.06, VIB, CAJITA)
canta(u, b, VIB, ABUELO, 104, 77)
canta(u, b, FLA, ABUELO, 66, 77, hasta=E['c13'] - 0.03)
vals(u, b, ((41, (57, 60)), (48, (58, 64)), (46, (58, 62)), (41, (57, 60))), 66, hasta=E['c13'])
for i, ac in enumerate(((53, 57, 60), (52, 55, 60), (50, 53, 58))):
	juntas(u + 3 * i * b, 3 * b - 0.03, CUE, ac, 62)
juntas(u + 9 * b, E['c13'] - u - 9 * b - 0.02, CUE, (53, 57, 60), 62)
q = E['setenta']  # 73
juntas(q, 0.4, GLK, [89, 93, 96], 74)
n(q, 0.2, BAT, TRIANG, 64)

# ======== 14 · solo daba uno (30.81 – 34.49): el recuerdo, con acordeón ========
t = E['c13']
callar(t - 0.02, [VIB, FLA, CUE, PIZ])
cambia(t, CUE, CORO)
q, u = E['clin'], E['unDolar']
b = (u - q) / 8  # la caja suena en el tercer pulso y «un dólar» en el once
t0 = q - 2 * b
juntas(t + 0.01, t0 - t - 0.02, ACO, [60, 64], 74)
canta(t0, b, ACO, ABUELO, 96, 65)
vals(t0, b, ((41, (57, 60)), (45, (57, 60)), (46, (58, 62)), (48, (58, 64))), 80, hasta=E['c14'])
juntas(q, 0.36, GLK, [96, 101], 92)  # ¡clin!
n(q, 0.2, BAT, TRIANG, 84)
q = E['aureola']  # un santo
cc(q - 0.02, CUE, 11, 84)
juntas(q, 0.66, CUE, [65, 69, 72, 77], 80)
escala(q - 0.02, q + 0.24, ARP, [57, 60, 65, 69, 72, 77, 81, 84, 89, 93], 70, 96, 0.4)
brilla(q + 0.06, q + 0.6, [89, 93, 96, 101], 66, 46, 0.08)
for k, x in ((0.0, 77), (0.1, 81), (0.2, 84)):  # un dólar, nada más
	n(u + k, 0.09, PIZ, x - 12, 88)
	n(u + k, 0.2, GLK, x + 12, 70)
callar(E['c14'] - 0.05, [ACO])

# ======== 15 · un año y un día… y UN dólar (34.49 – 37.69): el juzgado ========
t, (m0, m1, m2) = E['c14'], E['mazo']
callar(t - 0.02, [ACO, CUE, VIB, GLK, ARP])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 52)
juntas(t, m0 - t - 0.04, CUE, [48, 51, 55], 86)
rampa(t, m0 - 0.05, CUE, 52, 114)
redoble(t + 0.04, m0 - 0.05, TIM, 43, 34, 92, 16, 28)
redoble(t + 0.1, m0 - 0.05, BAT, CAJA, 22, 80, 18, 30)
for k, x in ((0.04, 48), (0.3, 51)):
	n(t + k, 0.2, MET, x, 88)
	n(t + k, 0.2, BAJ, x - 12, 98)
callar(m0 - 0.02, [CUE])
golpe(m0, [36, 48], [60, 63, 67, 72], 112, 0.3, PLATO, 82)
golpe(m1, [37, 49], [61, 64, 67, 73], 114, 0.3, PLATO, 84)
desliza(m1 + 0.12, 0.26, TRO, 73, 84, 0, -2, 0.0, 0.5)  # …y un día
a = E['yUna']
b = (m2 - a) / 6
canta(a, b, PIZ, [(0, 55, 0.4), (1, 56, 0.4), (2, 59, 0.4), (3, 62, 0.4), (4, 65, 0.4), (5, 68, 0.4)], 92)  # ay, ay, ¿cuánto será?
canta(a, b, FAG, [(0, 43, 0.5), (1, 44, 0.5), (2, 47, 0.5), (3, 50, 0.5), (4, 53, 0.5), (5, 56, 0.5)], 90)
redoble(a + 0.1, m2 - 0.04, TIM, 43, 28, 90, 16, 30)
cc(a, CUE, 11, 40)
juntas(a, m2 - a - 0.04, CUE, [55, 59, 62, 65], 84)
rampa(a, m2 - 0.05, CUE, 40, 114)
callar(m2 - 0.02, [CUE, FAG])
golpe(m2, [36, 48], [60, 64, 67, 72], 114, 0.14, PLATO, 84)
q = E['multaDolar']  # ¡un dólar!: un pío
n(q, 0.3, GLK, 96, 92)
n(q, 0.1, PIZ, 84, 92)
n(q, 0.05, BAT, TRIANG_C, 70)
for k, x in ((0.22, 60), (0.33, 60)):
	n(q + k, 0.07, FAG, x - 12, 88)
	n(q + k, 0.07, PIZ, x, 84)

# ======== 16 · ¿y la pago con uno de estos? (37.69 – 39.81) ========
t, q = E['c15'], E['saca']
callar(t - 0.02, [FAG, TRO, MET])
b = (q - t - 0.04) / 5
canta(t + 0.04, b, CLA, [(0, 65, 0.4), (0.67, 64, 0.25), (1, 65, 0.6), (2, 68, 0.4), (2.67, 67, 0.25), (3, 65, 0.6), (4, 62, 0.35), (4.5, 63, 0.35)], 90)
canta(t + 0.04, b, PIZ, [(0, 53, 0.4), (1, 53, 0.4), (2, 56, 0.4), (3, 53, 0.4), (4, 50, 0.4), (4.5, 51, 0.4)], 86)
for i, g in enumerate((41, 36, 41, 36, 34)):
	n(t + 0.04 + i * b, 0.12, BAJ, g, 92)
	n(t + 0.04 + (i + 0.5) * b, 0.05, BAT, HH, 40)
escala(q - 0.06, q + 0.14, ARP, [46, 53, 58, 62, 65, 70, 74, 77, 82, 86], 78, 104, 0.3)  # ¡hola!
b = (E['desmayo'][0] - q - 0.06) / 6
feo(q + 0.04, b, CLA, 70, 96, cae=0.34)
billete(q + 0.04, b, PIZ, 58, 86, hasta_pulso=5.5)
q, u = E['desmayo']  # se desmaya el agente
desliza(q + 0.02, u - q - 0.04, FLA, 88, 92, 0, -16, 0.1)
callar(u - 0.02, [TRO, FLA])
golpe(u, [29, 41], [53, 59], 104, 0.14, None, quien=(PIZ, FAG))

# ======== 17 · la película (39.81 – 43.26): fanfarria de estreno ========
t = E['c16']
callar(t - 0.02, [FAG, CLA, PIZ, ARP])
f = E['flashes']
b = (f[3] - t - 0.02) / 6
redoble(t, t + 2 * b, BAT, CAJA, 60, 84, 20, 26)
for ch, r, v in ((MET, 63, 100), (TRO, 75, 88), (GLK, 87, 60)):
	billete(t + 0.02, b, ch, r, v)
for i, (g, ac) in enumerate(((39, (67, 70)), (46, (67, 70)), (39, (67, 70)), (46, (67, 70)), (44, (68, 72)), (46, (68, 74)))):
	n(t + 0.02 + i * b, b * 0.6, BAJ, g, 100)
	n(t + 0.02 + i * b, 0.08, TIM, g, 76)
	juntas(t + 0.02 + (i + 0.67) * b, 0.06, PIZ, ac, 82)
	n(t + 0.02 + i * b, 0.05, BAT, CAJA, 66)
	n(t + 0.02 + (i + 0.67) * b, 0.05, BAT, CAJA, 48)
golpe(f[3], [39], [63, 67, 70, 75], 104, 0.1, PLATO, 78)
for i, q in enumerate(f):  # ¡flash!
	n(q, 0.25, GLK, 99 + (0, 3, 0, 3)[i], 70)
	n(q, 0.08, BAT, SPLASH, 40)
t, q = E['gano'], E['gana1']  # la balanza: ¿quién ganó más?
callar(t - 0.01, [TRO, MET, GLK])
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 60)
juntas(t, q - t - 0.04, CUE, [58, 62, 65, 68], 86)
rampa(t, q - 0.05, CUE, 60, 116)
redoble(t, q - 0.04, TIM, 46, 50, 98, 20, 30)
callar(q - 0.02, [CUE])
golpe(q, [27, 39], [63, 67, 70, 75, 79], 114, 0.24, PLATO, 92)
escala(q - 0.02, q + 0.22, ARP, [51, 55, 58, 63, 67, 70, 75, 79, 82, 87, 91], 84, 108, 0.4)
desliza(q + 0.02, 0.4, FLA, 79, 88, 0, 12)  # suben volando los billetes
brilla(q + 0.08, E['susBilletes'] - 0.04, [87, 91, 94, 99, 103], 82, 60, 0.05)  # y llueven moneditas
b = (E['susBilletes'] - q - 0.3) / 2
for i, ac in enumerate(((63, 67, 70, 75), (65, 68, 72, 77))):
	juntas(q + 0.3 + i * b, b * 0.6, MET, ac, 92)
	n(q + 0.3 + i * b, 0.12, BAJ, (39, 41)[i], 100)
	n(q + 0.3 + i * b, 0.05, BAT, CAJA, 70)
q = E['susBilletes']
ay(q, 0.11, 70, 88, 0.16)  # los billetes, tristes
u = q + 0.52
for k, x, ac in ((0.0, 46, (65, 68, 74)), (0.13, 39, (63, 67, 75))):  # chan-chan
	golpe(u + k, [x], ac, 100, 0.07 if k == 0 else 0.13, None if k == 0 else SPLASH, 74)

# ======== 18 · ¡caso cerrado! (43.26 – 44.41) ========
t = E['c17']
callar(t - 0.02, [CUE, VIB, GLK, MET, TRO, FAG])
cambia(t, CLV, CLAVECIN)
cambia(t, VIB, VIBRAFONO)
redoble(t + 0.02, E['cerrado'] - 0.04, BAT, CAJA, 40, 100, 22, 32)
redoble(t + 0.02, E['cerrado'] - 0.04, TIM, 38, 40, 92, 20, 28)
for k in (0.0, 0.06):  # ¡tris!, la barba
	n(E['tijera'] + k, 0.05, PIZ, 86, 88)
	n(E['tijera'] + k, 0.05, BAT, TRIANG_C, 74)
desliza(E['tijera'] + 0.08, 0.14, FAG, 57, 84, 0, -9)
q = E['cerrado'] - 0.02
callar(q - 0.02, [FAG])
golpe(q, [31, 43], [59, 62, 67, 71, 74], 110, 0.28, PLATO, 86)
juntas(q, 0.5, CLV, [67, 71, 74, 79], 86)
juntas(q, 0.4, ACO, [67, 71, 74], 80)
firma(q + 0.3, 'inocente', 67, 0.1, 86, 0.18)
juntas(q + 0.62, 0.08, PIZ, [43, 55, 67], 92)

# ======== 19 · ¿ven? ¡yo no fui! (44.41 – 45.80) ========
callar(E['c18'] - 0.02, [CLV, ACO, VIB, GLK, CLA, FAG])
chifla(E['c18'], 0.225, E['c19'])
n(E['yoNo'], 0.1, BAT, SPLASH, 52)

# ======== 20 · Memo… ¿con qué pagaste ese helado? (45.80 – 47.99) ========
t, q = E['c19'], E['ensena']
callar(t - 0.03, [FLA, PIZ])
golpe(t + 0.02, [34], [58, 61, 64], 94, 0.12, None)
cambia(t, CUE, TREMOLO)
cc(t, CUE, 11, 44)
juntas(t + 0.04, q - t - 0.08, CUE, [46, 52, 58], 84)
rampa(t + 0.1, q - 0.06, CUE, 44, 110)
b = (q - E['conQue']) / 3
canta(E['conQue'], b, FAG, [(0, 46, 0.6), (1, 47, 0.6), (2, 49, 0.7)], 96)
canta(E['conQue'], b, PIZ, [(0, 58, 0.5), (1, 59, 0.5), (2, 61, 0.5)], 86)
reloj(t + 0.5, q - 0.06, b, 56)
callar(q - 0.04, [CUE, FAG])
golpe(q, [35], [59, 62, 65, 68], 104, 0.1, SPLASH, 74)  # ¡otro billete!… con su cara
b = (E['helado'] - q - 0.08) / 6
billete(q + 0.06, b, CLA, 70, 90, hasta_pulso=5.5)
billete(q + 0.06, b, PIZ, 58, 84, hasta_pulso=5.5)
n(q + 0.06 + 5.67 * b, 0.05, CLA, 73, 92)
desliza(E['helado'], 0.34, TRO, 71, 102, 0, -4, 0.3, 0.4)
n(E['helado'], 0.3, FAG, 53, 86)
# … silencio …

# ======== 21 · ¡eeeh… suscríbanse! (47.99 – 50.67): la fiesta, a galope ========
callar(E['eh'] - 0.03, [TRO, FAG, CLA])
for k, x in ((0.1, 74), (0.32, 73), (0.52, 74)):  # sonríe y piensa…
	n(E['eh'] + k, 0.06, PIZ, x, 74)
	n(E['eh'] + k, 0.05, BAT, BLOQUE_A, 46)
escala(E['sus1'] - 0.17, E['sus1'] - 0.03, PIZ, [58, 62, 65, 70, 74, 77], 84, 104, 0.05)
t = E['sus1'] - 0.02
cambia(t - 0.02, CUE, CUERDAS)
cambia(t - 0.05, FLA, FLAUTA)
b = (E['sus2'] - E['sus1']) / 8
GALOPE = [(0, 0, 0.8), (1, 4, 0.8), (2, 7, 0.8), (3, 9, 0.8), (4, 12, 0.8), (5, 9, 0.4), (5.5, 9, 0.4), (6, 7, 0.8), (7, 4, 0.8), (8, 5, 0.8), (9, 4, 0.4), (9.5, 5, 0.4), (10, 2, 0.8), (11, -1, 0.8), (12, 0, 0.8), (13, 7, 0.4), (13.5, 7, 0.4), (14, 12, 1.0)]
hasta = E['c21'] - 0.05
for ch, r, v in ((MET, 65, 94), (ACO, 77, 90), (FLA, 77, 84), (GLK, 89, 62)):
	canta(t, b, ch, GALOPE, v, r, hasta=hasta)
for i, (g, ac) in enumerate(((41, (65, 69, 72)), (36, (65, 69, 72)), (41, (65, 69, 72)), (36, (65, 69, 72)), (46, (65, 70, 74)), (48, (64, 70, 72)), (41, (65, 69, 72)), (41, (65, 69, 72)))):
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
n(E['huye'], 0.2, BAT, PLATO, 80)
for q in (0, 0.09):  # suena la campanita del botón
	n(E['aprieta'] + 0.02 + q, 0.4, GLK, 101, 100)
	n(E['aprieta'] + 0.02 + q, 0.3, VIB, 89, 92)
golpe(t + 14 * b, [29, 41], [65, 69, 72, 77], 104, 0.12, SPLASH, 84)

# ======== 22 · …o quedas como sospechoso (50.67 – 53.07) ========
callar(E['c21'] - 0.02, [ACO, GLK, PIZ, MET, FLA])
amenaza(E['c21'], E['oQuedas'], E['sospechoso'])
u = E['sospechoso'] + 0.56  # el billete, de despedida, con su nota equivocada
for k, x in ((0.0, 70), (0.08, 73)):
	n(u + k, 0.06, PIZ, x, 82)
	n(u + k, 0.06, FAG, x - 24, 78)

# ======== 23 · ¡este billete…! y vuelve a empezar (53.07 – 53.37) ========
t = E['vuelve']
callar(t - 0.02, [VIB, MET, CLA, FAG, CUE, GLK])
cc(t, CUE, 11, 76)
juntas(t + 0.005, FIN - t - 0.04, CUE, [58, 62, 65, 68, 74], 88)
rampa(t + 0.01, FIN - 0.04, CUE, 76, 124)
redoble(t, FIN - 0.02, TIM, 46, 60, 108, 24, 34)
redoble(t, FIN - 0.02, BAT, CAJA, 40, 96, 24, 34)
escala(t, FIN - 0.02, PIZ, [46, 50, 53, 56, 58, 62, 65, 68, 70, 74, 77, 80], 78, 108, 0.05, 0.9)
desliza(t + 0.02, FIN - t - 0.04, FLA, 79, 90, 0, 12)
callar(FIN - 0.02, [CUE, FLA])

tocar(SALE, FIN)
