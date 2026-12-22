"""Herramientas de sonido de la pelea: notas para la orquesta, golpes fabricados aquí mismo y la mezcla final.
Las usan los dos: la prueba y el video completo.
"""
import os, re, subprocess
import mido
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 48000
AQUI = os.path.dirname(os.path.abspath(__file__))
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'


# ================================================================ orquesta
CLV, VLN, CHE, MET, TRB, COR, TIM, TAI, ORQ, BAT, TUB, PIZ, GLK, FAG, CUE, ARP = range(16)  # el 9 es la batería
PROGRAMA = {CLV: 6, VLN: 40, CHE: 42, MET: 61, TRB: 57, COR: 52, TIM: 47, TAI: 116, ORQ: 55, TUB: 14, PIZ: 45, GLK: 8, FAG: 70, CUE: 44, ARP: 46}
VOLUMEN = {CLV: 112, VLN: 106, CHE: 104, MET: 96, TRB: 96, COR: 92, TIM: 112, TAI: 122, ORQ: 86, BAT: 100, TUB: 88, PIZ: 104, GLK: 96, FAG: 100, CUE: 84, ARP: 96}
ECO = {CLV: 34, VLN: 58, CHE: 40, MET: 56, TRB: 56, COR: 86, TIM: 60, TAI: 58, ORQ: 62, BAT: 40, TUB: 76, PIZ: 48, GLK: 70, FAG: 44, CUE: 66, ARP: 60}
LADO = {CLV: 40, VLN: 86, CHE: 72, MET: 76, TRB: 54, COR: 64, TIM: 60, TAI: 64, ORQ: 64, TUB: 50, PIZ: 80, GLK: 84, FAG: 48, CUE: 64, ARP: 40}
BOMBO, CAJA, HH, PLATO, CHINO, RIDE, TRIANG, TOMB, TOMA, BLOQUE = 36, 38, 42, 49, 52, 51, 81, 41, 45, 76


class Partitura:
	def __init__(self, semilla=5):
		self.ev, self.azar = [], np.random.default_rng(semilla)
		for ch, p in PROGRAMA.items():
			self.ev.append((0, 0.1, ('pc', ch, p)))
		for ch in range(16):
			for c, v in ((7, VOLUMEN[ch]), (91, ECO[ch]), (10, LADO.get(ch, 64)), (11, 120)):
				self.ev.append((0, 0.2, ('cc', ch, c, v)))

	def n(self, t, d, ch, nota, v, suelto=0.0):
		"""una nota: segundo, duración, instrumento, altura, fuerza"""
		if t < 0 or d <= 0.004:
			return
		t = max(0, t + (self.azar.uniform(-suelto, suelto) if suelto else 0))
		self.ev.append((t, 1, ('on', ch, int(nota), int(np.clip(v, 1, 127)))))
		self.ev.append((t + d, 0.5, ('off', ch, int(nota))))

	def acorde(self, t, d, ch, notas, v, abre=0.0):
		for i, x in enumerate(notas):
			self.n(t + i * abre, d - i * abre, ch, x, v)

	def corre(self, t0, t1, ch, notas, v0, v1, liga=1.05):
		"""escala rápida repartida entre t0 y t1"""
		p = (t1 - t0) / len(notas)
		for i, x in enumerate(notas):
			self.n(t0 + i * p, p * liga, ch, x, v0 + (v1 - v0) * i / max(1, len(notas) - 1))

	def redoble(self, t0, t1, ch, nota, v0, v1, r0=14, r1=26):
		t = t0
		while t < t1 - 0.01:
			k = (t - t0) / (t1 - t0)
			self.n(t, 0.09, ch, nota, v0 + (v1 - v0) * k)
			t += 1 / (r0 + (r1 - r0) * k)

	def cc(self, t, ch, c, v):
		self.ev.append((max(0, t), 0.6, ('cc', ch, c, int(np.clip(round(v), 0, 127)))))

	def rampa(self, t0, t1, ch, v0, v1, c=11, pasos=24):
		for i in range(pasos + 1):
			self.cc(t0 + (t1 - t0) * i / pasos, ch, c, v0 + (v1 - v0) * i / pasos)

	def dobla(self, t, ch, semitonos):
		self.ev.append((max(0, t), 0.7, ('pb', ch, int(np.clip(semitonos / 2 * 8191, -8191, 8191)))))

	def calla(self, t, chs=range(16)):
		for c in chs:
			self.cc(t, c, 123, 0)

	def toca(self, ruta, cola=1.6, ganancia=0.34):
		"""escribe el MIDI y lo toca con la orquesta; regresa el audio"""
		tps = 1920
		mid = mido.MidiFile(ticks_per_beat=tps)
		tr = mido.MidiTrack(); mid.tracks.append(tr)
		tr.append(mido.MetaMessage('set_tempo', tempo=1000000, time=0))
		antes = 0
		for t, _, e in sorted(self.ev, key=lambda q: (round(q[0] * tps), q[1])):
			k = round(t * tps); dt, antes = k - antes, k
			tr.append({'on': lambda: mido.Message('note_on', channel=e[1], note=e[2], velocity=e[3], time=dt), 'off': lambda: mido.Message('note_off', channel=e[1], note=e[2], velocity=0, time=dt),
				'pc': lambda: mido.Message('program_change', channel=e[1], program=e[2], time=dt), 'cc': lambda: mido.Message('control_change', channel=e[1], control=e[2], value=e[3], time=dt), 'pb': lambda: mido.Message('pitchwheel', channel=e[1], pitch=e[2], time=dt)}[e[0]]())
		tr.append(mido.MetaMessage('end_of_track', time=int(cola * tps)))
		mid.save(ruta + '.mid')
		subprocess.run(['fluidsynth', '-ni', '-q', '-g', str(ganancia), '-r', str(SR), '-o', 'synth.polyphony=900', '-o', 'synth.reverb.room-size=0.72', '-o', 'synth.reverb.level=0.7', '-o', 'synth.reverb.width=0.95', '-o', 'synth.reverb.damp=0.25',
			'-F', ruta + '.wav', SF2, ruta + '.mid'], check=True)
		return cargar(ruta + '.wav', 2)


# ================================================================ herramientas
def cargar(ruta, canales=1, filtro=None):
	cmd = ['ffmpeg', '-v', 'error', '-i', ruta] + (['-af', filtro] if filtro else []) + ['-f', 'f32le', '-ac', str(canales), '-ar', str(SR), '-']
	a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
	return a.reshape(-1, canales) if canales > 1 else a


def guardar(ruta, a):
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(1 if a.ndim == 1 else 2), '-i', '-', '-c:a', 'pcm_f32le', ruta], input=np.ascontiguousarray(a, np.float32).tobytes(), check=True)


def banda(x, bajo=None, alto=None, orden=2):
	"""deja pasar solo de `bajo` a `alto` hercios"""
	if bajo:
		x = sosfilt(butter(orden, bajo, 'highpass', fs=SR, output='sos'), x)
	if alto:
		x = sosfilt(butter(orden, alto, 'lowpass', fs=SR, output='sos'), x)
	return x


def normal(x, pico=0.89):
	return (x / (np.abs(x).max() + 1e-9) * pico).astype(np.float32)


def bordes(a, entra=0.002, sale=0.02):
	a = np.array(a, np.float32)
	i, o = min(len(a), int(entra * SR)), min(len(a), int(sale * SR))
	if i:
		a[:i] *= np.linspace(0, 1, i)
	if o:
		a[-o:] *= np.linspace(1, 0, o)
	return a


def veloz(a, r):
	"""r > 1: más rápido y más agudo; acepta curva [desde, hasta]"""
	if np.ndim(r) == 0:
		return a if abs(r - 1) < 1e-3 else np.interp(np.arange(int(len(a) / r)) * r, np.arange(len(a)), a).astype(np.float32)
	x = np.cumsum(np.linspace(r[0], r[1], int(len(a) / np.mean(r))))
	return np.interp(x[x < len(a)], np.arange(len(a)), a).astype(np.float32)


def seg(d):
	return np.arange(int(d * SR)) / SR


# ================================================================ sonidos hechos aquí
R = np.random.default_rng(11)


def barrido(d, f0, f1, ancho=0.8, forma=(0.5, 2.0), f2=None):
	"""aire que pasa: ruido que sube o baja de tono. forma = (dónde está lo más fuerte, qué tan puntiagudo)"""
	N, H = 1024, 256
	x = R.standard_normal(int(d * SR) + N * 2)
	y = np.zeros(len(x) + N)
	w = np.hanning(N)
	fr = np.fft.rfftfreq(N, 1 / SR) + 1
	for i in range(0, len(x) - N, H):
		k = np.clip(i / (d * SR), 0, 1)
		f = f0 * (f1 / f0) ** k if f2 is None else (f0 * (f1 / f0) ** (k * 2) if k < 0.5 else f1 * (f2 / f1) ** (k * 2 - 1))
		g = np.exp(-0.5 * (np.log2(fr / f) / ancho) ** 2) * (f / 1000) ** -0.25
		y[i:i + N] += np.fft.irfft(np.fft.rfft(x[i:i + N] * w) * g) * w
	y = y[:int(d * SR)]
	k = seg(d) / d
	p, q = forma
	env = np.where(k < p, (k / p) ** q, ((1 - k) / (1 - p)) ** q)
	return bordes(normal(y * env), 0.002, 0.01)


def golpe(f0=170, f1=48, d=0.42, piel=0.7, hueso=0.5):
	"""puñetazo de película: cuerpo grave + piel + crujido"""
	u = seg(d)
	f = f1 + (f0 - f1) * np.exp(-u / 0.028)
	y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / 0.11)
	y += piel * banda(R.standard_normal(len(u)), 500, 3800) * np.exp(-u / 0.022) * 1.5
	y += hueso * banda(R.standard_normal(len(u)), 2200, 9000) * np.exp(-u / 0.007) * 2
	y += 0.35 * banda(R.standard_normal(len(u)), 90, 420) * np.exp(-u / 0.06) * 3
	return bordes(normal(np.tanh(1.9 * y)), 0.0005, 0.06)


def subgrave(d=1.4, f0=92, f1=31):
	"""retumbo que se siente en el pecho"""
	u = seg(d)
	f = f1 + (f0 - f1) * np.exp(-u / 0.16)
	return bordes(normal(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / (d * 0.3)))), 0.002, 0.2)


def coco(f=430):
	"""¡toc! de coco hueco"""
	u = seg(0.3)
	y = sum(a * np.sin(2 * np.pi * f * k * u + p) * np.exp(-u / t) for k, a, t, p in ((1, 1, 0.055, 0), (2.18, 0.7, 0.03, 1), (3.67, 0.45, 0.018, 2), (5.4, 0.3, 0.01, 0.5)))
	y += 0.8 * banda(R.standard_normal(len(u)), 1200, 7000) * np.exp(-u / 0.0035)
	return bordes(normal(np.tanh(1.5 * y)), 0.0003, 0.05)


def silbido(d=0.36, f0=2300, f1=620):
	"""flauta de émbolo: algo viene cayendo"""
	u = seg(d); k = u / d
	f = f0 * (f1 / f0) ** (k ** 1.15) * (1 + 0.008 * np.sin(2 * np.pi * 9 * u))
	p = 2 * np.pi * np.cumsum(f) / SR
	y = np.sin(p) + 0.16 * np.sin(2 * p) + 0.05 * np.sin(3 * p) + 0.10 * banda(R.standard_normal(len(u)), 1800, 6000)
	return bordes(normal(y * (0.55 + 0.45 * k)), 0.02, 0.012)


def pajaritos(d, vuelta=1.256, n=5):
	"""pajaritos de mareo dando vueltas alrededor de la cabeza; regresa estéreo"""
	y = np.zeros((int(d * SR), 2), np.float32)
	t = 0.0; i = 0
	while t < d - 0.12:
		for j in range(R.integers(2, 4)):
			u = seg(0.052); f0 = R.uniform(3000, 4300); k = u / 0.052
			c = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.42 * np.sin(np.pi * k * R.uniform(0.8, 1.1)))) / SR) * np.sin(np.pi * k) ** 0.8
			a = 2 * np.pi * (t / vuelta); lado = np.cos(a) * 0.75; g = 0.7 + 0.3 * np.sin(a)
			s = int((t + j * 0.062) * SR); m = min(len(c), len(y) - s)
			if m > 0:
				y[s:s + m, 0] += c[:m] * np.cos((lado + 1) * np.pi / 4) * g; y[s:s + m, 1] += c[:m] * np.sin((lado + 1) * np.pi / 4) * g
		t += R.uniform(0.19, 0.27); i += 1
	return y / (np.abs(y).max() + 1e-9) * 0.8


def brillo(f=2637, d=0.7):
	"""¡tin! de diente que brilla"""
	u = seg(d)
	y = sum(a * np.sin(2 * np.pi * f * k * u) * np.exp(-u / t) for k, a, t in ((1, 1, 0.2), (2.01, 0.55, 0.13), (3.02, 0.3, 0.08), (4.9, 0.2, 0.05)))
	y += 0.4 * np.sin(2 * np.pi * f * 1.498 * np.clip(u - 0.055, 0, None)) * (u > 0.055) * np.exp(-np.clip(u - 0.055, 0, None) / 0.18)
	return bordes(normal(y), 0.0008, 0.1)


def chispa(d=0.7, dens=90):
	"""electricidad que truena y zumba"""
	u = seg(d)
	z = np.sign(np.sin(2 * np.pi * 100 * u + 2.2 * np.sin(2 * np.pi * 7 * u))) * 0.3
	r = R.standard_normal(len(u))
	p = np.zeros(len(u))
	for s in R.uniform(0, d, int(dens * d)):
		i = int(s * SR); m = min(int(R.uniform(0.002, 0.014) * SR), len(u) - i); p[i:i + m] += R.uniform(0.3, 1) * np.linspace(1, 0, m)
	y = banda(z * (0.4 + p), 700, 9000) * 0.7 + banda(r * p, 1500, 12000)
	return bordes(normal(y * np.minimum(1, (d - u) / (d * 0.5))), 0.001, 0.05)


def raspa(d=0.4, f=1100):
	"""zapato que se arrastra en la tierra"""
	u = seg(d)
	g = np.repeat(R.uniform(0.25, 1, int(d * 90) + 2), int(SR / 90) + 1)[:len(u)]
	y = banda(R.standard_normal(len(u)), f * 0.35, f * 3.2) * sosfiltfilt(butter(1, 60, fs=SR, output='sos'), g)
	return bordes(normal(y * np.exp(-u / (d * 0.55))), 0.012, 0.08)


def piedras(d=0.9, n=16):
	"""piedritas que caen y rebotan"""
	y = np.zeros(int((d + 0.2) * SR))
	for s in np.sort(R.beta(1.6, 1.8, n)) * d:
		u = seg(0.11); f = R.uniform(260, 1500)
		c = np.sin(2 * np.pi * f * u) * np.exp(-u / R.uniform(0.006, 0.02)) + 0.7 * banda(R.standard_normal(len(u)), 400, 5000) * np.exp(-u / 0.006)
		i = int(s * SR); y[i:i + len(c)] += c * R.uniform(0.25, 1) * (0.5 + 200 / f)
	return bordes(normal(y), 0.001, 0.08)


def pisada(f=95, tierra=0.5):
	u = seg(0.16)
	y = np.sin(2 * np.pi * np.cumsum(f * (0.6 + 0.8 * np.exp(-u / 0.012))) / SR) * np.exp(-u / 0.035) + tierra * banda(R.standard_normal(len(u)), 500, 4200) * np.exp(-u / 0.022)
	return bordes(normal(y), 0.0008, 0.04)


def pop(f0=300, f1=900, d=0.09):
	"""letras que brincan a la pantalla"""
	u = seg(d)
	f = f0 * (f1 / f0) ** np.clip(u / (d * 0.5), 0, 1)
	return bordes(normal((np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * R.standard_normal(len(u)) * np.exp(-u / 0.003)) * np.exp(-u / (d * 0.3)) * np.minimum(1, u / 0.002)), 0, 0.012)


def atrapa():
	"""manzana que cae en la mano"""
	u = seg(0.14)
	y = np.sin(2 * np.pi * np.cumsum(210 * (0.7 + 0.6 * np.exp(-u / 0.01))) / SR) * np.exp(-u / 0.026) + 1.1 * banda(R.standard_normal(len(u)), 700, 3600) * np.exp(-u / 0.009)
	return bordes(normal(y), 0.0006, 0.03)


def pulso(d=0.5, f=74):
	"""onda de gravedad: uuom"""
	u = seg(d); k = u / d
	p = 2 * np.pi * np.cumsum(f * (1.5 - 0.7 * k)) / SR
	return bordes(normal((np.sin(p) + 0.45 * np.sin(2 * p + 1) + 0.25 * np.sin(3 * p)) * np.sin(np.pi * k ** 0.6) ** 1.4), 0.01, 0.06)


def platillo_alreves(d=0.5):
	"""platillo al revés que jala hacia el golpe"""
	u = seg(d)
	y = banda(R.standard_normal(len(u)), 2500, 14000) + 0.4 * sum(np.sin(2 * np.pi * f * u + f) for f in (3170, 4210, 5330, 6890))
	return bordes(normal(y * (u / d) ** 3.2), 0.01, 0.004)


# ================================================================ mezcla
class Mezcla:
	def __init__(self, dur, carpetas=()):
		self.dur, self.N, self.carpetas, self.lista = dur, int(round(dur * SR)), carpetas, {}
		self.pistas = {k: np.zeros((self.N, 2), np.float32) for k in ('voz', 'musica', 'efectos')}

	def sonido(self, nombre):
		if nombre not in self.lista:
			ruta = next(os.path.join(c, nombre + '.wav') for c in self.carpetas if os.path.exists(os.path.join(c, nombre + '.wav')))
			self.lista[nombre] = normal(cargar(ruta))
		return self.lista[nombre]

	def pon(self, t, a, db=0.0, lado=0.0, pista='efectos'):
		"""suma un sonido en el segundo t. lado: -1 izquierda, 1 derecha, o [desde, hasta]"""
		i = int(round(t * SR)); g = 10 ** (db / 20)
		if i < 0:
			a, i = a[-i:], 0
		if a.ndim == 1:
			l = np.interp(np.linspace(0, 1, len(a)), np.linspace(0, 1, np.size(lado)), np.atleast_1d(lado).astype(float))
			a = np.stack([a * np.cos((l + 1) * np.pi / 4), a * np.sin((l + 1) * np.pi / 4)], 1) * 1.414
		m = min(len(a), self.N - i)
		if m > 0:
			self.pistas[pista][i:i + m] += (a[:m] * g).astype(np.float32)

	def ef(self, t, nombre, db, de=0.0, a=None, r=1.0, lado=0.0, bajo=None, alto=None, entra=0.002, sale=0.05):
		x = self.sonido(nombre)
		x = bordes(veloz(x[int(de * SR):int(a * SR) if a else len(x)], r), entra, sale)
		self.pon(t, banda(x, bajo, alto) if bajo or alto else x, db, lado)

	def baja(self, pista, tramos, suave=0.02):
		"""volumen por puntos [(segundo, dB), …]"""
		t = np.arange(self.N) / SR
		g = 10 ** (np.interp(t, [p[0] for p in tramos], [p[1] for p in tramos]) / 20)
		self.pistas[pista] *= g[:, None].astype(np.float32)

	def cierra(self, ruta, meta=-14.0):
		"""junta todo, lo deja a −14 LUFS y sin picos"""
		s = sum(self.pistas.values())
		b = int(0.004 * SR); s[:b] *= np.linspace(0, 1, b)[:, None]; s[-b * 4:] *= np.linspace(1, 0, b * 4)[:, None]
		previo = ruta + '.previo.wav'; guardar(previo, s)
		cadena = lambda g: f'volume={g:.2f}dB,acompressor=threshold=-13dB:ratio=1.6:attack=14:release=150:makeup=1,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=disabled,aresample={SR}'
		g = meta - lufs(previo)[0]
		for _ in range(4):
			g += meta - lufs(previo, cadena(g) + ',')[0]
		subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', previo, '-af', cadena(g), '-ar', str(SR), '-c:a', 'pcm_s24le', '-t', f'{self.dur}', ruta], check=True)
		os.remove(previo)
		np.savez_compressed(ruta[:-4] + '_partes.npz', **{k: v.mean(1)[::4] for k, v in self.pistas.items()})  # para revisar el balance
		return lufs(ruta)


def lufs(ruta, filtro=''):
	r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', ruta, '-af', filtro + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
	r = r[r.rfind('Summary:'):]
	return float(re.search(r'I:\s+(-?[\d.]+)', r)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', r)[1])
