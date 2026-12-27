"""Sonido de la prueba de voces de Doña Tinta: voz, efectos hechos con números y una musiquita de detective.

   python3 prueba_sonido.py muestras.json salida.wav voz1.wav [voz2.wav ...]
Los tiempos salen de las mismas palabras que usa el dibujo (prueba.ts): cada sonido cae donde se ve.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
from scipy.signal import butter, sosfilt

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import orquesta as O  # noqa: E402

SR = 48000
RESPIRO = 0.75
R = np.random.default_rng(5)
MS = json.load(open(sys.argv[1], encoding='utf8'))
FIN = sum(m['dura'] + RESPIRO for m in MS)
mezcla = np.zeros((int((FIN + 0.2) * SR), 2))


def lee(p):
	return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)


def banda(x, a, b):
	return sosfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), x)


def sobre(n, entra=0.004, sale=0.03):
	e = np.ones(n)
	i, j = max(1, int(entra * SR)), max(1, int(sale * SR))
	e[:i] *= np.linspace(0, 1, i)
	e[-j:] *= np.linspace(1, 0, j)
	return e


def pon(t, a, db, lado=0.0):
	i = int(t * SR)
	a = a / (np.abs(a).max() + 1e-9) * 10 ** (db / 20)
	a = a[:max(0, len(mezcla) - i)]
	mezcla[i:i + len(a), 0] += a * min(1, 1 - lado)
	mezcla[i:i + len(a), 1] += a * min(1, 1 + lado)


def seg(d):
	return np.arange(int(d * SR)) / SR


def tiron(f=310):
	"""motorcito que jala el papel, con el roce de la hoja"""
	t = seg(0.12)
	m = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * 2.01 * t) * 0.3 + np.sin(2 * np.pi * f * 3.02 * t) * 0.16
	return (banda(m, 200, 3400) + 0.5 * banda(R.normal(size=len(t)), 1800, 7000)) * sobre(len(t), 0.004, 0.02)


def arranca():
	t = seg(0.24)
	g = (R.random(len(t)) < 0.07) * R.normal(size=len(t)) * 5 + R.normal(size=len(t)) * 0.6
	return banda(g, 1500, 9000) * (0.35 + 0.65 * (t / t[-1])) * sobre(len(t), 0.004, 0.02)


def trancazo():
	t = seg(0.5)
	return np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 16)))) * np.exp(-t * 8) + 0.35 * banda(R.normal(size=len(t)), 300, 3000) * np.exp(-t * 40)


def cajon():
	t = seg(0.3)
	r = banda(R.normal(size=len(t)), 260, 1500) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t)) * np.sin(np.pi * t / t[-1]) ** 0.7
	c = np.zeros(len(t) + int(0.1 * SR))
	c[:len(r)] += r
	k = seg(0.09)
	c[len(t) - 400:len(t) - 400 + len(k)] += 2.0 * (np.sin(2 * np.pi * 210 * k) + 0.6 * np.sin(2 * np.pi * 530 * k)) * np.exp(-k * 55)
	return c


def boing(a=170, b=760, d=0.3):
	t = seg(d)
	f = a + (b - a) * (t / d) ** 0.6 + 42 * np.sin(2 * np.pi * 19 * t) * (t / d)
	return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 4.5) * sobre(len(t), 0.006, 0.05)


def risita(n=5):
	"""ji, ji, ji: la risa chiquita del virus"""
	out = np.zeros(int(0.72 * SR))
	for i in range(n):
		t = seg(0.085)
		f = (1040 - 70 * i) * (1 + 0.16 * np.exp(-t * 60)) * (1 - 0.8 * t)
		v = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.45 * np.sin(4 * np.pi * np.cumsum(f) / SR) + 0.2 * np.sin(6 * np.pi * np.cumsum(f) / SR)
		v = v * np.sin(np.pi * t / t[-1]) ** 0.6 * (1 - 0.09 * i) + 0.1 * banda(R.normal(size=len(t)), 2500, 8000) * np.exp(-t * 50)
		j = int(i * 0.125 * SR)
		out[j:j + len(v)] += v
	return out


def tic(f):
	t = seg(0.028)
	return np.sin(2 * np.pi * f * t) * np.exp(-t * 170)


t0 = 0.0
voces = np.zeros(len(mezcla))
for m, ruta in zip(MS, sys.argv[3:]):
	w = lambda i: t0 + m['palabras'][i]['inicio']  # noqa: E731
	a = lee(ruta)
	i = int(t0 * SR)
	voces[i:i + len(a)] += a[:len(voces) - i]
	hack, mil, todo, busco, abrio, virus = w(5), w(9), w(13), w(18), w(26), w(31)
	pon(hack - 0.02, trancazo(), -9)
	for k in range(3):
		pon(hack + 0.3 + 0.17 * k, tiron(300 + 14 * k), -21, 0.15)
		pon(busco - 0.25 + 0.17 * k, tiron(300 + 14 * k), -22, 0.15)
	for k in range(14):
		pon(mil - 0.04 + 0.055 * k, tic(900 + 95 * k), -24)
	pon(todo - 0.24, arranca(), -21, 0.1)
	pon(abrio + 0.1, cajon(), -17, 0.1)
	pon(virus - 0.03, boing(), -15, 0.1)
	pon(virus + 0.02, trancazo(), -13)
	pon(virus + 0.62, risita(), -17, 0.1)
	# musiquita: puntillas de detective, con golpe en el hackeo y en el virus
	fin = t0 + m['dura'] + RESPIRO
	O.pesquisa(t0 + 0.05, 0.5, 60, v=74, hasta=hack - 0.05)
	O.pesquisa(todo - 0.05, 0.47, 60, v=74, hasta=abrio)
	O.golpe(hack, [31, 43], [58, 62, 66, 69], 92, 0.4)
	O.pesquisa(hack + 0.62, 0.47, 60, mas=-1, v=66, hasta=todo - 0.2)
	O.redoble(abrio + 0.1, virus - 0.04, O.BAT, 38, 22, 78)
	O.golpe(virus, [31, 43], [61, 64, 67, 70], 96, 0.5)
	t0 = fin

carpeta = tempfile.mkdtemp()
O.tocar(carpeta, FIN)
mus = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', carpeta + '/musica.wav', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
# zumbido suavecito de las máquinas
n = len(mezcla)
t = np.arange(n) / SR
hum = 0.5 * np.sin(2 * np.pi * 120 * t) + 0.3 * np.sin(2 * np.pi * 240 * t) + 0.5 * banda(R.normal(size=n), 200, 900)
mezcla += (hum / np.abs(hum).max() * 10 ** (-43 / 20))[:, None]
k = min(n, len(mus))
rm = np.sqrt((mus[:k] ** 2).mean()) + 1e-9
rv = np.sqrt((voces[voces != 0] ** 2).mean())
nivel = 10 ** (-17 / 20) * rv / rm
# la música se agacha cuando ella habla
v = int(0.05 * SR)
e = np.sqrt(np.convolve(voces ** 2, np.ones(v) / v, 'same'))
g = 1 - 0.45 * np.clip(np.convolve(np.clip(e / (rv + 1e-9), 0, 1), np.ones(4 * v) / (4 * v), 'same') * 1.6, 0, 1)
mezcla[:k] += mus[:k] * nivel * g[:k, None]
mezcla += voces[:, None]
mezcla = np.tanh(mezcla * 0.98)
crudo = sys.argv[2] + '.f32'
mezcla[:int(FIN * SR)].astype(np.float32).tofile(crudo)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', crudo, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'pcm_s16le', sys.argv[2]], check=True)
os.remove(crudo)
print('dura', round(FIN, 2))
