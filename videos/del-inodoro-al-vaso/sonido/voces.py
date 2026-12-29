# Acomoda cada frase en su segundo exacto y escribe ../tiempos.json (lo leen las bocas, los subtítulos, las cámaras y la mezcla).
# uso: python3 -B voces.py <salida.npy>      necesita voz/toma.mp3 y voz/alineado.json (lo hace alinea.py)
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt
A=os.path.dirname(os.path.abspath(__file__));SR=48000;P=.45;TOTAL=57.6
# por frase: (id, desde qué segundo de la toma, hasta cuál, segundo del video en que empieza ese pedazo)
F=[('espera',0,3.72,.12),('clara',3.86,7.60,3.81),('agua',7.86,12.80,7.45),('rejas',13.04,17.66,12.39),('quieta',18.06,22.30,17.79),('comer',22.42,23.52,22.13),('mugre',23.60,26.70,23.22),('tubitos',26.84,30.93,26.65),('guardia',30.94,35.80,31.42),('uv',35.84,38.60,37.00),('pura',38.65,43.42,39.68),('tierra',43.78,46.45,44.88),('salud',46.60,48.44,47.98),('otra',48.46,50.10,54.67)]
def leer(p):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-ar',str(SR),'-ac','1','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
x=leer(A+'/voz/toma.mp3');x=sosfilt(butter(2,75,'high',fs=SR,output='sos'),x);L=json.load(open(A+'/voz/alineado.json',encoding='utf8'));y=np.zeros(int(TOTAL*SR)+SR);fr=[]
def nivel(s):w=int(.05*SR);e=np.array([np.sqrt((s[i:i+w]**2).mean()) for i in range(0,len(s)-w,w//2)]);return np.sqrt((e[e>e.max()*.18]**2).mean())
for (id_,a,b,v),l in zip(F,L):
    s=x[int(a*SR):int(b*SR)].copy();n=int(.012*SR);s[:n]*=np.linspace(0,1,n);m=int(.05*SR);s[-m:]*=np.linspace(1,0,m)**1.5
    k=.115/nivel(s);
    if id_=='quieta':k*=.86# susurro: parejo, pero sin perder el secreto
    s*=k;i=int(v*SR);y[i:i+len(s)]+=s;d=v-a;w=int(.02*SR);env=[round(float(np.sqrt((s[j:j+w]**2).mean())),4) for j in range(0,len(s)-w,w)];pe=np.percentile(env,96)
    fr.append(dict(id=id_,q=l['q'],texto=l['texto'],desde=round(v,3),hasta=round(v+b-a,3),fin=round(l['voz'][1]+d,3),palabras=[[p,round(t0+d,3),round(t1+d,3)] for p,t0,t1,_ in l['palabras']],letras=[[c,round(t0+d,3),round(t1+d,3)] for c,t0,t1,_ in l['letras']],fuerza=[round(min(1.2,e/pe),2) for e in env]))
np.save(sys.argv[1],y[:int(TOTAL*SR)].astype(np.float32));json.dump(dict(pulso=P,total=TOTAL,paso_fuerza=.02,frases=fr),open(A+'/../tiempos.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for f in fr:print(f"{f['id']:8s}{f['q']} {f['desde']:6.2f}-{f['fin']:6.2f} ",' '.join(f'{p}@{t:.2f}' for p,t,_ in f['palabras']))
