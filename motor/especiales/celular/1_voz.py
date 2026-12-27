"""Paso 1 de «No deslices»: toma la voz de cada frase, la vuelve la de un chavito que vive en un celular (o la del teléfono),
la pone en su segundo y saca el tiempo de cada palabra y qué tanto se abre la boca.
	python3 -B 1_voz.py <carpeta con una voz por frase: desliza.wav, colgado.wav…>
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from scipy.signal import butter, sosfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.abspath(os.path.join(AQUI, '../..'))
BASE = os.path.join(MOTOR, 'public/reel/celular')
s = importlib.util.spec_from_file_location('voz_banco', os.path.join(MOTOR, 'especiales/banco/1_voz.py'))
b = importlib.util.module_from_spec(s)
s.loader.exec_module(b)
sys.path.insert(0, os.path.join(MOTOR, 'scripts'))
SR, FPS = b.SR, b.FPS
# silencio antes de cada frase: ahí pasan los golpes, la caída, el salto y el viaje
HUECO = dict(desliza=0.07, colgado=0.18, mensaje=0.72, ex=0.26, grito=0.32, bocina=0.42, chip=0.42, oro=0.4, miligramos=0.7, pobre=0.5, inclina=1.2, veo=0.86, salir=0.5, otro=2.15)
COLA = 0.55
TONO = {'W': (1.42, 1.17, 1.12)}  # tono, garganta y entonación de Wilfi
TEMPO = {'W': 1.04, 'T': 1.0}


def chavito(x, sube, garganta, entona):
	import parselmouth
	from parselmouth.praat import call
	a = parselmouth.Sound(x.astype(float), SR)
	f = a.to_pitch_ac(pitch_floor=75, pitch_ceiling=700).selected_array['frequency']
	f = f[f > 0]
	y = call(a, 'Change gender', 75, 700, garganta, float(np.median(f)) * sube, entona, 1.0)
	y = np.interp(np.arange(len(x)) / SR, np.arange(y.values.shape[1]) / y.sampling_frequency, y.values[0])
	return (y / max(1e-9, np.abs(y).max()) * np.abs(x).max()).astype(np.float32), float(np.median(f))


def robot(x, tono=205):
	"""la voz del teléfono: todos los tonos parejos, mezclada con la voz de verdad para que se entienda"""
	salto, n = SR // tono, 2048
	w = np.hanning(n)
	z = np.concatenate([np.zeros(n), x, np.zeros(n)])
	y = np.zeros_like(z)
	for i in range(0, len(z) - n, salto):
		e = np.fft.rfft(np.fft.fftshift(z[i:i + n] * w))
		y[i:i + n] += np.fft.fftshift(np.fft.irfft(np.abs(e))) * w
	y = y[n:-n]
	y *= np.sqrt((x ** 2).mean() / ((y ** 2).mean() + 1e-12))
	m = 0.62 * y + 0.55 * x
	return sosfilt(butter(2, [210, 7200], 'band', fs=SR, output='sos'), m).astype(np.float32)


def afina(x, ws, a, f):
	"""el oído automático adelanta un poquito las palabras: si hay silencio, la palabra empieza donde empieza a sonar"""
	e = b.env(x, 5)
	callado = e < max(e.max() * 0.07, 2e-4)
	sale = []
	for k, (p0, p1) in enumerate(ws):
		p0 = max(p0, a) if k else a
		i, j = int((p0 - 0.05) / 0.005), int((min(p0 + 0.26, p1 + 0.05)) / 0.005)
		z = np.flatnonzero(callado[max(0, i):j])
		if k and len(z):
			p0 = min((max(0, i) + z[-1] + 1) * 0.005, p1 - 0.05)
		sale.append((p0, min(max(p1, p0 + 0.06), f)))
	return [(p0, min(p1, sale[k + 1][0]) if k + 1 < len(sale) else p1) for k, (p0, p1) in enumerate(sale)]


def main():
	from tiempos_voz import tiempos
	voces = sys.argv[1]
	G = json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))
	extra = json.load(open(os.path.join(voces, 'ajustes.json'))) if os.path.exists(os.path.join(voces, 'ajustes.json')) else {}
	guardado = os.path.join(BASE, 'oido.json')
	memoria = json.load(open(guardado)) if os.path.exists(guardado) else {}
	modelo = None
	t, lineas, palabras, pistas = 0.0, [], [], {'W': [], 'T': []}
	for i, l in enumerate(G):
		q, o = l['q'], extra.get(l['id'], {})
		x = b.leer(os.path.join(voces, l['id'] + '.wav'))
		clave = hashlib.sha1(x.tobytes() + repr((TONO, TEMPO, o)).encode()).hexdigest()
		x = b.suave(b.estirar(b.sin_pausas(x), o.get('tempo', TEMPO[q])))
		f0 = 0
		if q in TONO:
			x, f0 = chavito(x, *o.get('tono', TONO[q]))
		else:
			x = robot(x)
		x = b.nivelar(x, -17 + o.get('db', 0))
		a, f = b.orillas(x)
		limpias = [p.replace('*', '') for p in l['texto'].split()]
		if clave not in memoria:
			if modelo is None:
				from faster_whisper import WhisperModel
				modelo = WhisperModel('small', device='cpu', compute_type='int8')
			segs, _ = modelo.transcribe(np.concatenate([x[::3], np.zeros(8000, np.float32)]), language='es', word_timestamps=True, initial_prompt=' '.join(limpias))
			memoria[clave] = [(w.word.strip(), float(w.start), float(w.end)) for s2 in segs for w in s2.words]
			json.dump(memoria, open(guardado, 'w'))
		oidas = memoria[clave]
		ws = afina(x, o.get('palabras') or tiempos(limpias, oidas, a, f), a, f)
		ini = t + o.get('hueco', HUECO[l['id']]) - a
		if l['id'] == 'chip':  # el último «ay» necesita su vuelo completo
			ini = max(ini, [p for p in palabras if p['linea'] == i - 1][-1]['inicio'] + 1.06 - a)
		pistas[q].append((ini, x))
		for p, w, (p0, p1) in zip(l['texto'].split(), limpias, ws):
			palabras.append({'texto': w, 'inicio': round(ini + p0, 3), 'fin': round(ini + p1, 3), 'linea': i, 'enfasis': '*' in p, 'q': q})
		lineas.append({'id': l['id'], 'q': q, 'inicio': round(ini + a, 3), 'fin': round(ini + f, 3), 'texto': ' '.join(limpias)})
		t = ini + f
		print(f"{l['id']:10s} {q} {ini + a:6.2f}–{t:6.2f} ({f - a:.2f} s) tono {f0:.0f}  " + ' '.join(f'{w}@{p0 + ini:.2f}' for w, (p0, _) in zip(limpias, ws)) + '   OYE: ' + ' '.join(w[0] for w in oidas))
	dur = round(round((t + COLA) * FPS) / FPS, 4)
	total = int(np.ceil(dur * FPS)) + 1
	sale = {'duracion': dur, 'lineas': lineas, 'palabras': palabras}
	for q, trozos in pistas.items():
		m = np.zeros(int(dur * SR) + 3 * SR, np.float32)
		for ini, x in trozos:
			k = int(ini * SR)
			d = max(0, -k)
			m[k + d:k + len(x)] += x[d:]
		m = m[:int(dur * SR)]
		b.ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', os.path.join(BASE, f'voz_{q}.wav')], m.astype('<f4').tobytes())
		sale['boca' + q] = b.boca(m, total)
	json.dump(sale, open(os.path.join(BASE, 'tiempos.json'), 'w', encoding='utf-8'), ensure_ascii=False)
	print('duración', dur)


if __name__ == '__main__':
	main()
