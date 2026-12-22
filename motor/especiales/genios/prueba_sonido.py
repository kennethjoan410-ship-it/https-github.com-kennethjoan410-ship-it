"""Música y efectos de la prueba (sin voces). 150 golpes por minuto: cada tiempo dura 0.4 s y los puñetazos caen justo ahí.
El clavecín es de Newton (música de su época) y el violín es de Einstein; en el choque suena toda la orquesta.

   python3 prueba_sonido.py <carpeta de trabajo> [carpetas con efectos grabados…]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sonido import *

SALE = sys.argv[1]
DUR = 10.0
b = 0.4
P = Partitura(7)
n, acorde, corre = P.n, P.acorde, P.corre


def taiko(t, v=110, grave=True):
	n(t, 0.5, TAI, 41 if grave else 52, v)
	if grave:
		n(t, 0.4, TAI, 36, v - 14)


def tutti(t, d, raiz, notas, v=112, coro=True, orq=True):
	"""toda la orquesta en un acorde"""
	acorde(t, d, MET, notas, v - 4); acorde(t, d * 0.9, TRB, [raiz + 12, raiz + 19, raiz + 24], v)
	acorde(t, d, CUE, [x + 12 for x in notas], v - 8); acorde(t, d * 0.8, CHE, [raiz, raiz + 12], v)
	if coro:
		acorde(t, d * 1.15, COR, notas, v - 4)
	if orq:
		n(t, 0.4, ORQ, notas[0], v - 10)
	n(t, 1.2, TIM, raiz if raiz >= 36 else raiz + 12, v + 6); taiko(t, v + 8)
	n(t, 0.2, BAT, BOMBO, v + 6)


# ---------------------------------------------------------------- 1. la carrera
for t, v in ((0, 104), (0.2, 84), (0.4, 108), (0.6, 88), (0.8, 112), (0.9, 84), (1.0, 98), (1.05, 88), (1.1, 104), (1.15, 112)):
	taiko(t, v, t in (0, 0.4, 0.8, 1.0, 1.1))
for i in range(12):
	n(i * 0.1, 0.09, CHE, (38, 38, 45, 38)[i % 4], 92 + 16 * (i % 4 == 0) + i)
acorde(0, 0.38, CLV, [50, 57, 62], 96, 0.008)
corre(0, 0.4, CLV, [74, 76, 77, 79, 81, 82, 85, 86], 96, 122)          # Newton: clavecín que sube como cohete
acorde(0.4, 0.2, PIZ, [50, 57, 62], 108)
corre(0.4, 0.8, VLN, [81, 82, 85, 86, 88, 89, 91, 93], 100, 124, 1.2)   # Einstein: violín que le contesta más arriba
corre(0.8, 1.2, CLV, [86, 82, 81, 77, 76, 74, 73, 69], 108, 124); corre(0.8, 1.2, VLN, [81, 82, 85, 86, 88, 89, 91, 92], 108, 126, 1.2)
acorde(0.8, 0.4, CUE, [57, 61, 64, 69], 110); P.rampa(0.8, 1.18, CUE, 60, 127); P.cc(1.19, CUE, 11, 118)
P.redoble(0.8, 1.19, TIM, 45, 60, 124, 18, 30)

# ---------------------------------------------------------------- 2. el choque
tutti(1.2, 0.66, 38, [62, 65, 69, 74], 122)
n(1.2, 1.6, TUB, 62, 112); n(1.2, 1.0, BAT, PLATO, 122); n(1.2, 0.8, BAT, CHINO, 100)
for t, v in ((1.6, 86), (1.7, 74), (1.8, 98), (1.9, 90)):
	taiko(t, v, t in (1.6, 1.8))
for i, x in enumerate((38, 41, 45, 50)):
	n(1.6 + i * 0.1, 0.09, CHE, x, 92 + 7 * i)

# ---------------------------------------------------------------- 3. la presentación
acorde(2.0, 0.5, CLV, [38, 50, 57, 62, 65, 69, 74], 120, 0.012); acorde(2.0, 0.18, TRB, [50, 57], 112); taiko(2.0, 116)                 # entra Newton
acorde(2.2, 0.4, VLN, [70, 77, 86], 116, 0.006); acorde(2.2, 0.36, GLK, [82, 86, 89, 93], 104, 0.02); acorde(2.2, 0.2, PIZ, [46, 58, 65], 112); taiko(2.2, 110)  # entra Einstein
for i, x in enumerate((50, 53, 57, 58, 57, 58)):
	n(2.4 + i * 0.0667, 0.07, CHE, x, 88 + 6 * i)
tutti(2.8, 0.5, 33, [57, 61, 64, 69], 120); n(2.8, 1.0, BAT, PLATO, 116); n(2.8, 1.4, TUB, 57, 104)
for i in range(8):
	n(2.8 + i * 0.1, 0.09, CHE, (45, 45, 46, 45, 49, 45, 46, 49)[i], 96 + 3 * i); n(2.8 + i * 0.1, 0.09, CHE, (33, 33, 34, 33, 37, 33, 34, 37)[i], 96 + 3 * i)
for i in range(4):
	taiko(3.0 + i * 0.2, 88 + 7 * i, i % 2 == 0)
P.redoble(3.2, 3.6, BAT, CAJA, 36, 104, 18, 26)
corre(3.2, 3.6, CLV, [69, 73, 76, 79, 81, 85, 88, 91], 88, 116)

# ---------------------------------------------------------------- 4. la pelea (siete tiempos)
RAIZ = (38, 38, 34, 31, 33, 38, 37)                      # re re si♭ sol la re do#
AC = ([62, 65, 69], [62, 65, 69], [58, 62, 65], [58, 62, 67], [57, 61, 64], [62, 65, 69], [61, 64, 70])
for i, (r, a) in enumerate(zip(RAIZ, AC)):
	t = 3.6 + i * b
	for j in range(4):
		n(t + j * 0.1, 0.085, CHE, r + (12 if j % 2 else 0) + (0 if r > 35 else 12), 112 if j == 0 else 90)
		n(t + j * 0.1, 0.08, BAT, HH, 70 if j % 2 == 0 else 48)
	taiko(t, 118); taiko(t + 0.2, 84, False); taiko(t + 0.3, 98, i % 2 == 1)
	n(t, 0.2, BAT, BOMBO, 108); n(t + 0.2, 0.15, BAT, CAJA, 88)
	if i not in (3, 5):
		acorde(t, 0.12, PIZ, a, 92)
for i, x in enumerate((74, 77, 81, 77, 86, 81, 77, 74, 82, 77, 74, 70)):                       # Newton ataca con el clavecín
	n(3.6 + i * 0.1, 0.11, CLV, x, 108 + 6 * (i % 4 == 0)); n(3.6 + i * 0.1, 0.11, CLV, x - 12, 92)
corre(4.6, 4.8, VLN, [74, 77, 81, 86, 89, 91], 104, 126, 1.3)                                   # el gancho de Einstein
tutti(4.8, 0.3, 31, [58, 62, 67, 70], 116, orq=True); n(4.8, 0.7, BAT, PLATO, 112)
corre(4.84, 5.2, VLN, [94, 91, 89, 86, 82, 79, 77, 74], 118, 92, 1.25)
corre(5.2, 5.6, CLV, [57, 61, 64, 69, 73, 76, 81, 85], 98, 124); corre(5.2, 5.6, CLV, [45, 49, 52, 57, 61, 64, 69, 73], 90, 116)   # Newton brinca
tutti(5.6, 0.3, 38, [62, 65, 69, 74], 118, orq=True); n(5.6, 0.7, BAT, PLATO, 114)
acorde(5.9, 0.14, MET, [62, 65, 69], 100); acorde(5.9, 0.14, TRB, [50, 57], 100)
acorde(6.0, 0.36, MET, [61, 64, 70, 73], 112); acorde(6.0, 0.36, TRB, [49, 52, 57], 110); acorde(6.0, 0.36, COR, [61, 64, 70, 73], 102)
for i, v in enumerate((84, 90, 100, 112)):
	n(6.2 + i * 0.05, 0.1, BAT, TOMA if i < 2 else TOMB, v); taiko(6.2 + i * 0.05, v, i > 1)

# ---------------------------------------------------------------- 5. ¡gravedad!
n(6.4, 0.8, TIM, 38, 112); taiko(6.4, 108)
acorde(6.4, 0.42, CUE, [50, 57, 62], 84); P.rampa(6.42, 6.74, CUE, 50, 120)
corre(6.44, 6.78, ARP, [50, 57, 62, 66, 69, 74, 78, 81, 86, 90], 70, 112, 2.2)
acorde(6.8, 0.48, COR, [62, 66, 69, 74, 78], 122); acorde(6.8, 0.46, MET, [62, 66, 69, 74], 108); acorde(6.8, 0.44, TRB, [50, 57, 62], 108); acorde(6.8, 0.5, CUE, [74, 78, 81, 86], 112)
n(6.8, 1.0, TUB, 62, 108); n(6.8, 0.8, TIM, 38, 118); taiko(6.8, 116); n(6.8, 0.8, BAT, PLATO, 98); n(7.0, 0.8, TIM, 45, 100); taiko(7.0, 96, False)
P.rampa(7.12, 7.24, COR, 118, 20); P.rampa(7.12, 7.24, CUE, 118, 20); P.rampa(7.12, 7.24, MET, 118, 20)
for c in (COR, CUE, MET):
	P.cc(7.55, c, 11, 118)
# la caída se oye casi sola; al golpe contestan los graves chistosos
n(7.6, 0.2, FAG, 38, 118); acorde(7.6, 0.18, PIZ, [38, 50], 122); n(7.6, 0.4, TIM, 38, 96)
P.dobla(7.76, FAG, 0); n(7.8, 0.5, FAG, 50, 100)
for i in range(10):
	P.dobla(7.86 + i * 0.045, FAG, -0.2 * i + 0.35 * np.sin(i * 1.9))
P.dobla(8.35, FAG, 0)
# Newton presume: cierre de minué
for t, x, d, v in ((8.4, 69, 0.1, 104), (8.5, 74, 0.1, 104), (8.6, 77, 0.1, 108), (8.7, 81, 0.16, 114), (8.9, 79, 0.08, 104), (9.0, 77, 0.05, 104), (9.05, 76, 0.05, 104), (9.1, 77, 0.05, 104), (9.15, 76, 0.05, 104), (9.2, 74, 0.7, 118)):
	n(t, d, CLV, x, v)
acorde(8.4, 0.3, CLV, [50, 57, 62], 94, 0.01); acorde(8.8, 0.3, CLV, [45, 57, 61], 98, 0.01); acorde(9.2, 0.75, CLV, [38, 50, 57, 62, 66], 114, 0.012)
for t, x in ((8.4, 50), (8.6, 53), (8.8, 45), (9.0, 49)):
	n(t, 0.2, PIZ, x, 104)
acorde(9.2, 0.3, PIZ, [38, 50, 62, 66], 116); n(9.2, 0.8, TIM, 38, 104); n(9.2, 0.6, BAT, TRIANG, 96); acorde(9.2, 0.5, VLN, [78, 86], 84); acorde(9.2, 0.8, GLK, [86, 90, 93], 88, 0.03)

M = Mezcla(DUR, sys.argv[2:])
mus = P.toca(os.path.join(SALE, 'prueba_musica'))
mus = np.stack([banda(mus[:, k], 34) for k in (0, 1)], 1).astype(np.float32)
mus = mus / np.sqrt((mus[:int(9.6 * SR)] ** 2).mean()) * 0.155
M.pon(0, mus, 0, pista='musica')
M.baja('musica', [(0, 0), (1.2, 0), (1.21, -3), (1.42, 0), (4.8, 0), (4.81, -2.5), (4.95, 0), (5.6, 0), (5.61, -2.5), (5.75, 0), (7.24, 0), (7.3, -7), (7.58, -10), (7.6, -1), (8.36, -1), (8.44, 1.5), (10, 1.5)])

# ================================================================ efectos: cada uno cuando se ve
pon, ef = M.pon, M.ef
# carrera: viento, pisadas y tierra
pon(0, barrido(0.42, 500, 2200, 1.0, (0.7, 1.0)), -13, [-0.5, 0.3]); pon(0.4, barrido(0.42, 700, 2800, 1.0, (0.7, 1.0)), -13, [0.5, -0.3])
for t in (0.0, 0.184, 0.388):
	pon(t, pisada(92, 0.7), -7, -0.15)
for t in (0.477, 0.669):
	pon(t, pisada(108, 0.5), -7, 0.15)
pon(0.78, barrido(0.44, 260, 3000, 0.9, (0.92, 1.8)), -6, 0); pon(0.72, platillo_alreves(0.48), -12, 0)
# ¡PUM!
pon(1.2, golpe(190, 42, 0.6, 0.9, 0.9), -1); pon(1.2, subgrave(0.9), -5); ef(1.2, 'pum', -6, 0, 0.85, sale=0.6); ef(1.2, 'pum_crujido', -11, 0, 0.8, r=0.92, sale=0.5)
pon(1.24, barrido(0.8, 3000, 300, 1.2, (0.05, 1.1)), -12, 0); pon(1.32, pop(170, 420, 0.14), -11)
pon(1.36, raspa(0.42, 900), -9, [-0.4, -0.75]); pon(1.38, raspa(0.42, 1200), -9, [0.4, 0.75])
pon(1.34, piedras(0.8, 20), -9, [-0.3, 0.3])
# presentación: cada panel entra como cuchillada
pon(1.97, barrido(0.2, 900, 3600, 0.8, (0.6, 1.4)), -7, [-0.8, 0]); pon(2.09, golpe(150, 60, 0.3, 0.5, 0.7), -7, -0.3)
pon(2.17, barrido(0.2, 1200, 4400, 0.8, (0.6, 1.4)), -7, [0.8, 0]); pon(2.29, golpe(165, 66, 0.3, 0.5, 0.7), -7, 0.3)
for t, f, l in ((2.14, 330, -0.3), (2.32, 440, -0.3), (2.34, 380, 0.3), (2.52, 520, 0.3)):
	pon(t, pop(f, f * 2.4, 0.08), -13, l)
pon(2.8, golpe(140, 38, 0.6, 0.6, 1.0), -3); ef(2.8, 'trueno_a', -8, 0.0, 0.8, sale=0.55); pon(2.8, chispa(0.8, 110), -13, [-0.6, 0.6])
pon(3.42, barrido(0.22, 3000, 700, 0.9, (0.45, 1.3)), -8, [-0.4, -0.9]); pon(3.44, barrido(0.22, 3600, 900, 0.9, (0.45, 1.3)), -9, [0.4, 0.9])
# golpes al aire, gancho y patada
pon(3.80, barrido(0.24, 700, 3600, 0.7, (0.62, 1.5), 900), -4, [-0.4, 0.4]); pon(3.92, raspa(0.2, 1300), -13, 0.5)
pon(4.25, barrido(0.24, 900, 4200, 0.7, (0.62, 1.5), 1100), -4, [-0.4, 0.4]); ef(4.30, 'tela', -10, lado=0.3)
pon(4.62, barrido(0.22, 300, 2600, 0.8, (0.85, 1.6)), -5, [0.4, -0.2])
pon(PAF := 4.8, golpe(230, 52, 0.42, 1.2, 0.8), -1, -0.15); pon(PAF, subgrave(0.8, 110, 40), -8); ef(PAF, 'golpe_concreto', -12, 0, 0.6, r=1.15)
pon(4.93, barrido(0.34, 1800, 420, 0.8, (0.2, 1.2)), -8, [-0.1, -0.6]); pon(4.84, pop(240, 620, 0.1), -14, -0.2)
pon(5.21, golpe(110, 46, 0.3, 0.5, 0.2), -7, -0.4); pon(5.22, raspa(0.24, 800), -11, -0.45)
pon(5.36, barrido(0.24, 260, 2400, 0.8, (0.75, 1.4)), -8, [-0.5, -0.2])
pon(5.6, golpe(200, 48, 0.46, 1.0, 1.1), -1, 0.1); pon(5.6, subgrave(0.9, 100, 38), -8); ef(5.6, 'golpe_seco', -9, r=0.9, lado=0.1)
pon(5.74, raspa(0.3, 1200), -9, [0.3, 0.65]); pon(5.63, pop(260, 700, 0.1), -14, 0.2); pon(5.89, pisada(80, 0.8), -7, -0.3)
# ¡gravedad!
pon(6.5, barrido(0.3, 240, 1900, 0.9, (0.85, 1.5)), -9, -0.2)
for i in range(3):
	pon(6.74 + i * 0.16, pulso(0.5, 74 + 6 * i), -8 - i, -0.1)
pon(6.8, pop(200, 520, 0.12), -12); ef(6.78, 'brillo', -12)
pon(7.02, barrido(0.26, 600, 3000, 0.8, (0.55, 1.3), 900), -8, [-0.7, 0.7])
# la manzana
pon(7.235, silbido(0.365), -9, 0.05)
pon(TOC := 7.6, coco(410), 0, 0.05); pon(TOC, golpe(240, 80, 0.2, 0.5, 0.3), -8, 0.05); ef(TOC, 'toc', -8, lado=0.05); ef(7.66, 'resorte_c', -7, lado=0.1)
pon(7.92, pajaritos(1.9), -15)
pon(7.98, barrido(0.34, 900, 2200, 0.6, (0.6, 1.2), 1300), -15, [0.1, -0.4])
pon(8.32, atrapa(), -4, -0.35)
pon(8.57, brillo(2637), -15, -0.3); pon(8.96, brillo(3520, 0.6), -13, -0.4)
pon(9.06, pop(220, 660, 0.12), -9)
i, p = M.cierra(os.path.join(SALE, 'prueba.wav'))
print(f'listo: {i:.1f} LUFS, pico {p:.1f} dB')
