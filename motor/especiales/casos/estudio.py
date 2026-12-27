"""El estudio de «¿Fue Memo?»: herramientas para poner efectos, tratar las voces y mezclar un caso.
Cada caso tiene su 3_mezcla.py, que hace  from estudio import *,  empieza con  abrir('casoN')  y termina con  mezclar(…).
"""
import json, os, re, subprocess
import numpy as np
from scipy.signal import fftconvolve

AQUI = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.abspath(os.path.join(AQUI, '../../public/reel'))
SR = 48000
azar = np.random.default_rng(43)
H = 480  # un centésimo de segundo


class S:
	"""lo que se está mezclando ahora"""
	base = E = T = None
	n = 0
	dur = 0.0


def abrir(caso):
	S.base = os.path.join(REEL, 'casos', caso)
	S.E = json.loads(subprocess.run(['node', os.path.join(AQUI, 'ver_eventos.mjs'), caso], capture_output=True, text=True, check=True).stdout)
	S.T = json.load(open(os.path.join(S.base, 'tiempos.json')))
	S.dur = S.T['duracion']
	S.n = int(round(S.dur * SR))
	for k in ('EFECTOS', 'GOLPES', 'AMBIENTE'):
		setattr(S, k, np.zeros((S.n, 2), np.float32))
	return S.E, S.T


# ---------------------------------------------------------------- abrir y transformar sonidos
def cargar(ruta, canales=1, filtro=None):
	cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-i', ruta] + (['-af', filtro] if filtro else []) + ['-f', 'f32le', '-ac', str(canales), '-ar', str(SR), '-']
	a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
	return a.reshape(-1, canales) if canales > 1 else a


def filtrar(x, filtro):
	p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', filtro, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
		input=np.ascontiguousarray(x, np.float32).tobytes(), capture_output=True, check=True)
	y = np.frombuffer(p.stdout, np.float32).copy()
	return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]


def suavizar(x, k):
	x = np.asarray(x, np.float64)
	c = np.concatenate([[0.0], np.cumsum(x)])
	a = np.arange(len(x)) - k // 2
	b = a + k
	return (c[np.clip(b, 0, len(x))] - c[np.clip(a, 0, len(x))]) / k


guardados = {}
CARPETAS = ('casos', 'carcel', 'banco', 'coco')


def sonido(nombre):
	"""se busca primero en los sonidos de la serie y después en los de los videos anteriores"""
	if nombre not in guardados:
		rutas = [os.path.join(REEL, d, 'sfx', nombre + '.wav') for d in CARPETAS]
		ruta = next((p for p in rutas if os.path.exists(p)), None)
		if ruta is None:
			raise SystemExit(f'falta el sonido {nombre}.wav (mira sonidos.txt)')
		a = cargar(ruta)
		guardados[nombre] = a / (np.abs(a).max() + 1e-9) * 0.89
	return guardados[nombre]


def ritmo(a, r):
	"""r > 1: más rápido y más agudo; también acepta una curva [desde, hasta]"""
	if np.ndim(r) == 0:
		if abs(r - 1) < 1e-3:
			return a
		return np.interp(np.arange(int(len(a) / r)) * r, np.arange(len(a)), a).astype(np.float32)
	m = int(len(a) / np.mean(r))
	x = np.cumsum(np.linspace(r[0], r[1], m))
	return np.interp(x[x < len(a)], np.arange(len(a)), a).astype(np.float32)


def bordes(a, entra=0.004, sale=0.03):
	a = np.array(a, np.float32)
	i, o = min(len(a), int(entra * SR)), min(len(a), int(sale * SR))
	if i:
		a[:i] *= np.linspace(0, 1, i)
	if o:
		a[-o:] *= np.linspace(1, 0, o)
	return a


# ---------------------------------------------------------------- poner cada cosa en su segundo
def poner(t, a, db, lado=0.0, pista=None):
	"""suma un sonido en el segundo t; lo que se pasa del final sigue en el principio (el video es un círculo)"""
	pista = S.EFECTOS if pista is None else getattr(S, pista)
	N = S.n
	i = int(round(t * SR)) % N
	lado = np.interp(np.linspace(0, 1, len(a)), np.linspace(0, 1, np.size(lado)), np.atleast_1d(lado))
	g = 10 ** (db / 20) * 1.414
	x = np.stack([a * np.cos((lado + 1) * np.pi / 4), a * np.sin((lado + 1) * np.pi / 4)], 1) * g
	m = min(len(x), N - i)
	pista[i:i + m] += x[:m]
	if len(x) > m:
		pista[:min(N, len(x) - m)] += x[m:m + N]


def ef(t, nombre, db, de=0.0, a=None, r=1.0, lado=0.0, entra=0.004, sale=0.04, pista=None, filtro=None):
	x = sonido(nombre)
	x = bordes(ritmo(x[int(de * SR):(int(a * SR) if a else len(x))], r), entra, sale)
	poner(t, filtrar(x, filtro) if filtro else x, db, lado, pista)


def seguido(nombre, dur, semilla=0, de=0.1, a=None, cruce=0.3):
	"""alarga un ambiente uniendo pedazos con fundido"""
	x = sonido(nombre)[int(de * SR):(int(a * SR) if a else None)]
	r = np.random.default_rng(semilla)
	n, c = int(dur * SR), int(cruce * SR)
	y = np.zeros(n + len(x), np.float32)
	i = 0
	while i < n:
		p = x[r.integers(0, max(1, len(x) // 3)):].copy()
		p[:c] *= np.sin(np.linspace(0, np.pi / 2, c))
		p[-c:] *= np.cos(np.linspace(0, np.pi / 2, c))
		y[i:i + len(p)] += p
		i += len(p) - c
	return y[:n]


def entre(t0, t1, db, sube=0.08):
	"""prendido solo entre dos segundos"""
	fin = S.dur
	return [(0, -99)] * (t0 > 0) + [(max(0, t0 - 0.02), -99 if t0 > 0 else db), (t0 + sube, db), (t1 - 0.03, db), (t1 + 0.03, -99), (fin + 1, -99)]


def ambiente(x, tramos, semilla=0, filtro=None, desfase=0.031):
	"""fondo del lugar; tramos: [(segundo, dB), …]"""
	if isinstance(x, str):
		x = seguido(x, S.dur, semilla)
	if filtro:
		x = filtrar(x, filtro)
	x = np.pad(x, (0, max(0, S.n - len(x))))[:S.n]
	db = np.interp(np.arange(S.n) / SR, [p[0] for p in tramos], [p[1] for p in tramos])
	x = x * suavizar(np.where(db < -89, 0, 10 ** (db / 20)), int(0.04 * SR)).astype(np.float32)
	S.AMBIENTE[:, 0] += x
	S.AMBIENTE[:, 1] += np.roll(x, int(desfase * SR))


def pasos(lista, nombre, golpes, db, r=1.0, lados=(0, 0), largo=0.17, sube=0.0):
	"""cada pisada usa un golpe distinto del sonido, justo cuando el pie toca el piso"""
	for i, t in enumerate(lista):
		g = golpes[i % len(golpes)]
		k = i / max(1, len(lista) - 1)
		ef(t - 0.012, nombre, db + sube * k, max(0, g - 0.012), g + largo, r=r * azar.uniform(0.95, 1.06), lado=lados[0] + (lados[1] - lados[0]) * k, entra=0.002, sale=0.06)


# ---------------------------------------------------------------- ruiditos hechos aquí
def pop(f0=320, f1=950, d=0.085, aire=0.25):
	"""burbuja que se destapa"""
	u = np.arange(int(d * SR)) / SR
	f = f0 * (f1 / f0) ** np.clip(u / (d * 0.55), 0, 1)
	y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u / (d * 0.30)) * np.minimum(1, u / 0.002)
	return bordes((y + aire * azar.standard_normal(len(u)) * np.exp(-u / 0.004)).astype(np.float32) * 0.8, 0, 0.012)


def tic(f=1500, d=0.03):
	u = np.arange(int(d * SR)) / SR
	return bordes(((np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.76 * u)) * np.exp(-u / 0.006)).astype(np.float32) * 0.6, 0.0005, 0.006)


def gema(f=3200, d=0.09):
	"""piedrita que choca contra algo duro"""
	u = np.arange(int(d * SR)) / SR
	y = sum(a * np.sin(2 * np.pi * f * m * u + p) * np.exp(-u / q) for m, a, q, p in ((1, 1, 0.022, 0), (1.52, 0.6, 0.016, 1), (2.31, 0.4, 0.010, 2)))
	return bordes((y / 2 + 0.3 * azar.standard_normal(len(u)) * np.exp(-u / 0.0012)).astype(np.float32) * 0.6, 0.0003, 0.012)


def ruedas(d, por_seg, f=900):
	"""ruedita que corre por el piso: rueda más seguido cuando va más rápido (por_seg: lista de velocidades)"""
	m = int(d * SR)
	v = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(por_seg)), por_seg)
	fase = np.cumsum(v) / SR
	y = filtrar((azar.standard_normal(m) * (0.25 + 0.75 * (np.sin(2 * np.pi * fase) > 0.55))).astype(np.float32), f'highpass=f=260,lowpass=f={f * 2},equalizer=f={f}:t=q:w=1:g=7')
	return bordes((y / (np.abs(y).max() + 1e-9) * 0.7 * np.sqrt(v / v.max())).astype(np.float32), 0.03, 0.12)


HONKS = ((0.115, 0.43), (0.71, 1.03), (2.10, 2.42), (3.145, 3.47), (3.695, 3.98))


def honk(t, db, r=1.0, lado=0.0, cual=0, pista=None):
	a, b = HONKS[cual % 5]
	ef(t, 'ganso2', db, a, b, r=r, lado=lado, entra=0.003, sale=0.06, pista=pista)


# ---------------------------------------------------------------- lo que pasa igual en todos los casos
def suena_titulo(t, memo):
	"""el ojote del Inspector… y el letrero: ¿fue… Me… mo?"""
	ef(t - 0.03, 'whoosh_mid', -17, 0.3, 1.1, r=1.7)
	ef(t + 0.02, 'resorte2', -17, r=1.2)  # ¡qué ojote!
	ef(t + 0.17, 'ojos', -13, 0, 0.42, r=1.15)
	ef(memo - 0.2, 'whoosh_mid', -14, 0.3, 1.0, r=1.9, lado=[0, -0.9])  # se quita
	ef(memo - 0.06, 'enciende', -9, 0, 0.16, pista='GOLPES')
	for i, d in enumerate((-0.02, 0.115, 0.25)):
		ef(memo + d, 'golpe_bajo', (-15, -13, -8)[i], r=(1.3, 1.2, 1.0)[i], pista='GOLPES')
		poner(memo + d, pop(260 + 60 * i, 800 + 150 * i, 0.09), -14, (-0.4, 0, 0.4)[i])
	ef(memo + 0.25, 'titulo_metal', -16, r=1.0)
	ef(memo + 0.36, 'sello', -17, 0, 0.35, r=1.3)


def suena_pregunta(t, tu, quien, lamparas, sospechas, fin):
	"""señala al público, baja el letrero y se prenden las cuatro lámparas; sale el globito de comentar y el reloj"""
	ef(t - 0.05, 'whoosh_low', -15, 0.1, 0.9, r=1.7)
	ef(tu - 0.05, 'latigo2', -11)
	ef(tu + 0.3, 'pin', -17, r=1.2)
	ef(quien - 0.17, 'whoosh_mid', -14, 0.3, 1.0, r=1.8, lado=[0, 0.9])
	ef(quien - 0.02, 'fierro', -17, 0, 0.4, r=1.1)  # baja el letrero
	for i, q in enumerate(lamparas):
		ef(q - 0.012, 'enciende', -11 if i < 2 else -9, 0, 0.16, r=0.95 + 0.07 * i, lado=(-0.6, -0.2, 0.2, 0.6)[i], pista='GOLPES')
		ef(q, 'luz', -23, 0, 0.35, r=1 + 0.06 * i, lado=(-0.6, -0.2, 0.2, 0.6)[i])
	ef(sospechas + 0.49, 'burbuja', -11, r=1.1, lado=0.5)
	poner(sospechas + 0.61, pop(420, 1100, 0.08), -13, -0.5)
	ef(fin - 0.09, 'campanita', -11, 0, 0.6, lado=-0.4)


def suena_boton(q):
	"""la manita le da a «Suscribirse»: ¡clic!, ¡tilín!"""
	ef(q - 0.05, 'boton', -4, r=0.95, pista='GOLPES')
	ef(q + 0.02, 'campana_doble', -9, pista='GOLPES')
	ef(q + 0.08, 'golpe_seco', -17, r=1.2, lado=0.2)


def suena_amenaza(t, oquedas, sospechoso):
	"""suscríbete… o quedas como ¡sospechoso!"""
	ef(t - 0.06, 'whoosh_low', -14, 0.1, 1.0, r=1.6)
	ef(t + 0.05, 'latigo2', -15, r=0.95)
	ef(oquedas - 0.05, 'whoosh_mid', -16, 0.3, 1.0, r=1.8, lado=[-0.3, 0.7])
	ef(oquedas + 0.01, 'enciende', -10, 0, 0.16, r=0.9, lado=0.2, pista='GOLPES')
	ef(oquedas + 0.03, 'luz', -19, 0, 0.6, lado=0.2)
	ef(sospechoso - 0.025, 'sello', -7, 0, 0.6, pista='GOLPES')
	ef(sospechoso - 0.01, 'golpe_bajo', -8, pista='GOLPES')
	ef(sospechoso + 0.24, 'golpe_bajo', -8, r=0.85, pista='GOLPES')


# ---------------------------------------------------------------- las voces
def cuarto(d=0.5, tono=(180, 5200), antes=0.018, semilla=1):
	"""eco de un cuarto: ruido que se apaga en d segundos, distinto en cada oído"""
	r = np.random.default_rng(semilla)
	m = int(d * SR)
	u = np.arange(m) / SR
	y = []
	for _ in range(2):
		x = filtrar((r.standard_normal(m) * np.exp(-6.9 * u / d)).astype(np.float32), f'highpass=f={tono[0]},lowpass=f={tono[1]}')
		x = np.concatenate([np.zeros(int(antes * SR), np.float32), x])
		y.append(x / np.sqrt((x ** 2).sum()))
	return np.stack(y, 1)


def voces(quienes, extra=None, reacciones=(), climas=None, nivel=-19.0):
	"""todas las líneas al mismo volumen; climas: {id de la línea: nombre de clima}
	Devuelve (seco mono, estéreo ya con el eco de cada clima)."""
	extra, climas, N, T = extra or {}, climas or {}, S.n, S.T
	voz = {q: np.pad(a := cargar(os.path.join(S.base, f'voz_{q}.wav'), 1, 'highpass=f=80'), (0, max(0, N - len(a))))[:N] for q in quienes}
	lineas = T['lineas'] + [{'id': k, **T['reacciones'][k]} for k in reacciones]
	por_clima = {}
	for k, l in enumerate(lineas):
		i, j = int(max(0, l['inicio'] - 0.03) * SR), int((l['fin'] + 0.05) * SR)
		x = voz[l['q']][i:j].copy()
		e = (x[:len(x) // H * H].reshape(-1, H) ** 2).mean(1)
		rms = np.sqrt(e[e > e.max() * 10 ** -3].mean())
		mas = extra.get(l['id'], 0)
		x *= 10 ** ((nivel + mas) / 20) / rms
		sube = np.zeros(len(x))  # las palabras que salieron muy bajitas se levantan un poco
		for p in T['palabras']:
			if p['linea'] != k:
				continue
			p0, p1 = max(0, int(p['inicio'] * SR) - i), int(max(p['fin'], p['inicio'] + 0.06) * SR) - i
			falta = nivel + mas - 2.5 - 10 * np.log10((x[p0:p1] ** 2).mean() + 1e-12)
			sube[max(0, p0 - 960):p1] = np.maximum(sube[max(0, p0 - 960):p1], np.clip(falta, 0, 4.5))
		x *= (10 ** (suavizar(sube, 1920) / 20)).astype(np.float32)
		pista = por_clima.setdefault(climas.get(l['id'], 'normal'), np.zeros(N, np.float32))
		pista[i:i + len(x)] += x[:N - i]
	seco, mojado = np.zeros(N, np.float32), np.zeros((N, 2), np.float32)
	for nombre, x in por_clima.items():
		c = CLIMAS[nombre]
		x = filtrar(x, 'acompressor=threshold=-23dB:ratio=2.6:attack=5:release=110:makeup=1.6,' + c['tono'] + ',alimiter=limit=0.89')
		seco += x
		for d, db, semilla in c.get('cuartos', ()):
			ir = cuarto(d, semilla=semilla)
			for k in (0, 1):
				y = fftconvolve(x, ir[:, k])
				y[:len(y) - N] += y[N:]  # el eco del final sigue en el principio
				mojado[:, k] += (y[:N] * 10 ** (db / 20)).astype(np.float32)
		for t, d, db in c.get('repite', ()):
			m = int(d * SR)
			y = filtrar(np.concatenate([np.zeros(m, np.float32), x])[:N], 'highpass=f=350,lowpass=f=2600')
			mojado[:, 0] += y * 10 ** ((db - 2) / 20)
			mojado[:, 1] += np.roll(y, int(0.012 * SR)) * 10 ** (db / 20)
	return seco, np.stack([seco, seco], 1) + mojado


LIMPIO = 'equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2'
INSPECTOR = 'equalizer=f=170:t=q:w=0.9:g=1.5,equalizer=f=420:t=q:w=1.2:g=-2,equalizer=f=2500:t=q:w=0.9:g=4.5,highshelf=f=8000:g=-1'
CLIMAS = {
	'normal': {'tono': LIMPIO},
	# investigación: voz cerquita y grave, como quien cuenta un secreto en un cuarto grande de madera
	'investiga': {'tono': INSPECTOR, 'cuartos': ((0.9, -15.5, 3),)},
	# el mismo Inspector, cuando solo cuenta
	'cuenta': {'tono': INSPECTOR, 'cuartos': ((0.6, -18.5, 4),)},
	# salón de palacio
	'salon': {'tono': LIMPIO, 'cuartos': ((0.75, -18, 5),)},
	# pasillo de noche
	'pasillo': {'tono': LIMPIO, 'cuartos': ((0.4, -16, 7),)},
	# recuerdo: con un eco que se queda atrás
	'recuerdo': {'tono': INSPECTOR, 'cuartos': ((1.4, -12.5, 9),), 'repite': ((0, 0.27, -19),)},
}


# ---------------------------------------------------------------- mezcla final
def en_db(x):
	nf = S.n // H
	return 10 * np.log10((x[:nf * H].reshape(nf, H) ** 2).mean(1) + 1e-12)


def lufs(ruta, filtro=''):
	r = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', ruta, '-af', filtro + 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
	r = r[r.rfind('Summary:'):]
	return float(re.search(r'I:\s+(-?[\d.]+)', r)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', r)[1])


def mezclar(seco, V, manda=(), calla=(), musica='musica.wav', debajo=-13.0, sola=-6.5, palabras=(), cuida=0):
	"""música bajo la voz; manda: [(t0, t1, dB)] donde luce la banda; calla: [(t0, t1, dB)] donde baja más;
	palabras: [(inicio, fin)] y cuida: cuántos dB debe ganarle la voz a todo lo demás en cada palabra"""
	N, base = S.n, S.base
	nf = N // H
	M = cargar(os.path.join(base, musica), 2, 'highpass=f=38,equalizer=f=1500:t=q:w=0.8:g=-2.5,equalizer=f=3200:t=q:w=1:g=-2,highshelf=f=8500:g=1.5')
	cola = M[N:N + int(1.2 * SR)]
	cola = cola * np.linspace(1, 0, len(cola))[:, None] ** 1.5  # el eco del final sigue en el principio
	M = M[:N].copy()
	M[:len(cola)] += cola
	vdb = en_db(seco)
	habla = suavizar(vdb > -40, 7) > 0.3
	habla = np.array([habla[max(0, i - 18):i + 7].any() for i in range(nf)])
	ref = np.median(vdb[vdb > -40])
	mdb = 10 * np.log10(suavizar(10 ** (en_db(M.mean(1)) / 10), 60) + 1e-12)  # volumen de la música, medido en 0.6 s
	ganancia = np.clip(np.where(habla, ref + debajo, ref + sola) - mdb, -16, 12)
	ganancia = np.where(mdb < -48, np.minimum(ganancia, 6), ganancia)
	for t0, t1, db in calla:
		ganancia[int(t0 * 100):int(t1 * 100)] += db
	for t0, t1, db in manda:
		i, j = int(t0 * 100), int(t1 * 100)
		ganancia[i:j] = np.maximum(ganancia[i:j], ref + db - mdb[i:j])
	lento = np.zeros(nf)
	g = ganancia[0]
	for i in range(nf):
		g += (ganancia[i] - g) * (0.28 if ganancia[i] < g else 0.06)
		lento[i] = g

	def por_muestra(x, suave=1200):
		y = np.repeat(x, H)
		return suavizar(np.concatenate([y, np.full(N - len(y), y[-1])]), suave)[:, None]

	baja = lambda db, s=1200: por_muestra(np.where(habla, 10 ** (db / 20), 1.0), s)
	partes = {'voz': V, 'musica': M * por_muestra(10 ** (lento / 20)), 'efectos': S.EFECTOS * baja(-5.5) * 10 ** (-1.5 / 20), 'golpes': S.GOLPES * baja(-2.5) * 10 ** (-2 / 20), 'ambiente': S.AMBIENTE * baja(-2.5, 2400) * 10 ** (3 / 20)}
	if cuida:
		voz, resto = partes['voz'].mean(1), sum(v for k, v in partes.items() if k != 'voz').mean(1)
		nivel = lambda x: 10 * np.log10((x ** 2).mean() + 1e-9)
		menos, mas = np.zeros(nf), np.zeros(nf)
		for a, z in palabras:
			i, j = int(a * SR), int(max(z, a + 0.08) * SR)
			falta = np.clip(cuida - nivel(voz[i:j]) + nivel(resto[i:j]), 0, 9)
			i, j = max(0, int(a * 100) - 3), int(max(z, a + 0.08) * 100) + 3
			menos[i:j] = np.minimum(menos[i:j], -0.8 * falta)
			mas[i:j] = np.maximum(mas[i:j], 0.2 * falta)
		for k in partes:
			partes[k] = partes[k] * por_muestra(10 ** ((mas if k == 'voz' else menos) / 20), 1800)
	sale = sum(partes.values()).astype(np.float32)
	b = int(0.006 * SR)
	for k in (0, 1):  # las dos puntas llegan suave a cero y se tocan
		sale[:b, k] *= np.linspace(0, 1, b)
		sale[-b:, k] *= np.linspace(1, 0, b)
	previo = os.path.join(base, 'previo.wav')
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', previo], input=np.ascontiguousarray(sale, np.float32).tobytes(), check=True)
	fin = lambda x: f'volume={x:.2f}dB,acompressor=threshold=-14dB:ratio=1.7:attack=12:release=160:makeup=1,alimiter=limit=0.84:attack=3:release=60:level=disabled'
	sube = -14 - lufs(previo)[0]
	for _ in range(3):  # el limitador quita un poquito: se corrige
		sube += -14 - lufs(previo, fin(sube) + ',')[0]
	subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', previo, '-af', fin(sube), '-ar', str(SR), '-c:a', 'pcm_s24le', '-t', f'{S.dur}', os.path.join(base, 'mezcla.wav')], check=True)
	os.remove(previo)
	np.savez_compressed(os.path.join(base, 'partes.npz'), **{k: v.mean(1).astype(np.float32)[::4] for k, v in partes.items()})
	i, p = lufs(os.path.join(base, 'mezcla.wav'))
	print(f'listo: {i:.1f} LUFS, pico {p:.1f} dB, voz {ref:.1f} dB')
