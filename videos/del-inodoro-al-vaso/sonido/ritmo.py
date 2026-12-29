# El mismo mapa que usa la animación (tiempos.json): convierte segundos de la animación en segundos del video.
import json,os,numpy as np
from scipy.interpolate import PchipInterpolator
AQUI=os.path.dirname(os.path.abspath(__file__));_t=json.load(open(AQUI+'/../tiempos.json',encoding='utf8'));P=_t['pulso'];TOTAL=_t['total'];M=np.array(_t['mapa'],float)
_v=np.linspace(0,TOTAL,20001);_a=PchipInterpolator(M[:,0],M[:,1])(_v)
def V(a): return float(np.interp(a,_a,_v))
