"""La orquesta de «¿Fue Memo?»: herramientas para escribir la música de cada caso en segundos reales y tocarla con FluidSynth.
Cada caso tiene su propio 2_musica.py, que hace  from orquesta import *  y al final llama a  tocar(carpeta, fin).
"""
import os, random, subprocess
import mido
import numpy as np

SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 48000
TPS = 1920
EV = []
azar = random.Random(29)

# ---------------------------------------------------------------- los dieciséis músicos
BAJ, PIZ, FAG, CLA, VIB, CLV, GLK, MET, TRO, BAT, CUE, ARP, TIM, ACO, FLA, VIO = range(16)
PROGRAMA = {BAJ: 32, PIZ: 45, FAG: 70, CLA: 71, VIB: 11, CLV: 6, GLK: 9, MET: 61, TRO: 59, CUE: 48, ARP: 46, TIM: 47, ACO: 21, FLA: 73, VIO: 40}
VOLUMEN = {BAJ: 116, PIZ: 106, FAG: 98, CLA: 94, VIB: 100, CLV: 86, GLK: 76, MET: 84, TRO: 92, BAT: 98, CUE: 80, ARP: 92, TIM: 106, ACO: 84, FLA: 88, VIO: 92}
ECO = {BAJ: 12, PIZ: 46, FAG: 42, CLA: 48, VIB: 74, CLV: 44, GLK: 72, MET: 50, TRO: 48, BAT: 28, CUE: 66, ARP: 64, TIM: 54, ACO: 40, FLA: 56, VIO: 58}
LADO = {BAJ: 62, PIZ: 48, FAG: 40, CLA: 54, VIB: 82, CLV: 44, GLK: 88, MET: 72, TRO: 76, CUE: 60, ARP: 36, TIM: 66, ACO: 58, FLA: 78, VIO: 46}
BOMBO, ARO, CAJA, PALMA, HH, HHPIE, HHAB, PLATO, RIDE, PANDERO, SPLASH, CENCERRO, BLOQUE_A, BLOQUE_B, TRIANG, TRIANG_C, MARACA, AGOGO_A, AGOGO_B, PITO, GUIRO, CLAVES = 36, 37, 38, 39, 42, 44, 46, 49, 51, 54, 55, 56, 76, 77, 81, 80, 70, 67, 68, 71, 73, 75


# ---------------------------------------------------------------- escribir notas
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
	"""nota que resbala de una altura a otra (como llanto o como resbalón)"""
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
	"""notas seguidas repartidas entre dos segundos"""
	m = len(notas)
	for i, x in enumerate(notas):
		k = i / max(1, m - 1)
		n(t0 + (t1 - t0) * k ** curva, d, ch, x, v0 + (v1 - v0) * k)


def en(tiempos, ch, notas, v0, v1=None, d=0.12):
	"""una nota en cada segundo de la lista"""
	v1 = v0 if v1 is None else v1
	for i, t in enumerate(tiempos):
		n(t, d, ch, notas[i % len(notas)], v0 + (v1 - v0) * i / max(1, len(tiempos) - 1))


def redoble(t0, t1, ch, nota, v0, v1, r0=14, r1=28):
	t = t0
	while t < t1:
		k = (t - t0) / (t1 - t0)
		n(t, 0.06, ch, nota, v0 + (v1 - v0) * k)
		t += 1 / (r0 + (r1 - r0) * k)


def canta(t0, b, ch, notas, v, mas=0, suelto=0.004, hasta=None):
	"""melodía en pulsos: (pulso, altura, duración en pulsos)"""
	for q, x, d in notas:
		t = t0 + q * b
		if hasta is not None and t > hasta - 0.03:
			break
		n(t, min(d * b, (hasta - t) if hasta is not None else 99), ch, x + mas, v + (6 if q % 1 == 0 else 0), suelto)


def golpe(t, bajos, acorde, v=108, d=0.16, plato=PLATO, vp=74, quien=(MET, PIZ)):
	"""toda la banda pega junta"""
	for g in bajos:
		n(t, d + 0.05, BAJ, g, v)
		n(t, d + 0.1, TIM, g + 12 if g < 36 else g, v - 8)
	for ch in quien:
		juntas(t, d, ch, acorde, v - 14)
	n(t, 0.1, BAT, BOMBO, v - 4)
	if plato:
		n(t, 0.2, BAT, plato, vp)


def firma(t, forma='pregunta', raiz=55, b=0.12, v=100, largo=0.5):
	"""la firma de la serie, tres notas que dicen «fue-Me-mo»:
	pregunta (se queda en el aire), inocente (cierra alegre) y culpable (cae)"""
	pasos = {'pregunta': (0, 3, 6), 'inocente': (0, 4, 7), 'culpable': (0, 3, 1)}[forma]
	for i, p in enumerate(pasos):
		q = t + i * b
		d = largo if i == 2 else b * 0.8
		n(q, d + 0.3, VIB, raiz + 12 + p, v)
		n(q, d + 0.2, GLK, raiz + 24 + p, v - 26)
		n(q, d, CLA, raiz + 12 + p, v - 14)
		n(q, d, FAG, raiz - 12 + p, v - 6)
		n(q, min(d, 0.3), PIZ, raiz + p, v - 4)
	return t + 2 * b


# ---------------------------------------------------------------- escribir el MIDI y tocarlo
def tocar(carpeta, fin, eco=(0.55, 0.62, 0.9)):
	mid = mido.MidiFile(type=0, ticks_per_beat=960)
	tr = mido.MidiTrack()
	mid.tracks.append(tr)
	tr.append(mido.MetaMessage('set_tempo', tempo=500000, time=0))
	for ch in range(16):  # doblar la altura: hasta 12 semitonos
		for c, v in ((101, 0), (100, 0), (6, 12), (38, 0), (101, 127), (100, 127)):
			tr.append(mido.Message('control_change', channel=ch, control=c, value=v, time=0))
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
	os.makedirs(carpeta, exist_ok=True)
	mid.save(os.path.join(carpeta, 'musica.mid'))
	subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.32', '-r', str(SR), '-o', 'synth.polyphony=768', '-o', f'synth.reverb.room-size={eco[0]}', '-o', f'synth.reverb.level={eco[1]}', '-o', f'synth.reverb.width={eco[2]}',
		'-F', os.path.join(carpeta, 'musica.wav'), SF2, os.path.join(carpeta, 'musica.mid')], check=True)
	print('listo:', sum(1 for e in EV if e[2][0] == 'on'), 'notas,', round(fin, 2), 's')
