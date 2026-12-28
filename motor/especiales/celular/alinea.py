"""Paso opcional entre 1 y 2: busca en qué momento exacto suena cada palabra (con 2 centésimas de precisión).
Compara letra por letra el sonido con el guion usando un modelo gratuito que corre aquí mismo, sin mandar nada afuera
(wav2vec2-base-10k-voxpopuli-ft-es). Necesita torch y transformers.
	python -B alinea.py <carpeta del modelo>      (después de correr 1_voz.py; luego se corre 1_voz.py otra vez)
"""
import json, os, re, sys, unicodedata, wave
import numpy as np, torch
from transformers import Wav2Vec2ForCTC

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.abspath(os.path.join(AQUI, '../../public/reel/celular'))
V = json.load(open(os.path.join(sys.argv[1], 'vocab.json'), encoding='utf-8'))
G = {l['id']: l for l in json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))}
claves = json.load(open(os.path.join(BASE, 'crudo/claves.json')))
torch.set_num_threads(4)
modelo = Wav2Vec2ForCTC.from_pretrained(sys.argv[1], local_files_only=True, weights_only=True).eval()


def letras(p):
	p = re.sub(r'(.)\1{2,}', r'\1', unicodedata.normalize('NFC', p.lower()))
	return [V[c] for c in p if c in V and c.isalpha()] or [V['a']]


def camino(E, fichas):
	"""el mejor recorrido de las letras del guion por el sonido (CTC)"""
	est = [0]
	for f in fichas:
		est += [f, 0]
	T, S = len(E), len(est)
	D = np.full((T, S), -1e9); B = np.zeros((T, S), int)
	D[0, 0], D[0, 1] = E[0, est[0]], E[0, est[1]]
	for t in range(1, T):
		for s in range(S):
			op = [D[t - 1, s], D[t - 1, s - 1] if s else -1e9, D[t - 1, s - 2] if s > 1 and est[s] and est[s] != est[s - 2] else -1e9]
			k = int(np.argmax(op)); D[t, s] = op[k] + E[t, est[s]]; B[t, s] = k
	s = S - 1 if D[-1, S - 1] > D[-1, S - 2] else S - 2
	r = [s]
	for t in range(T - 1, 0, -1):
		s -= B[t, s]; r.append(s)
	return r[::-1], float(D[-1].max() / T)


sale = {}
for i, clave in claves.items():
	with wave.open(os.path.join(BASE, f'crudo/{i}.wav')) as w:
		x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
	n = 4000
	y = np.concatenate([np.zeros(n, np.float32), x, np.zeros(n, np.float32)])
	y = (y - y.mean()) / (y.std() + 1e-7)
	with torch.no_grad():
		E = torch.log_softmax(modelo(torch.from_numpy(y)[None]).logits[0], -1).numpy()
	palabras = [p.replace('*', '') for p in G[i]['texto'].split()]
	fichas, de = [], []
	for k, p in enumerate(palabras):
		if k:
			fichas.append(V['|']); de.append(-1)
		q = letras(p); fichas += q; de += [k] * len(q)
	r, nota = camino(E, fichas)
	ts = [[] for _ in palabras]
	for t, s in enumerate(r):
		if s % 2 and de[s // 2] >= 0:
			ts[de[s // 2]].append(t)
	sale[clave] = [[round(t[0] * 0.02 + 0.0125 - n / 16000, 3), round(t[-1] * 0.02 + 0.0325 - n / 16000, 3)] for t in ts]
	print(f'{i:11s} parecido {nota:6.2f}  ' + ' '.join(f'{p}@{a:.2f}' for p, (a, _) in zip(palabras, sale[clave])))
json.dump(sale, open(os.path.join(BASE, 'alineado.json'), 'w'))
