# Acomoda cada frase en su segundo exacto y escribe ../tiempos.json (lo leen los subtítulos, las bocas, las cámaras y la mezcla).
# uso: python3 -B voces.py <salida.npy>      necesita voz/toma.mp3 y voz/alineado.json (lo hace alinea.py)
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt
import parselmouth
from parselmouth.praat import call
A=os.path.dirname(os.path.abspath(__file__));SR=48000;TOTAL=53.9
# por pedazo: (id, frase de la toma, desde qué palabra, hasta cuál, segundo del video en que empieza a sonar)
F=[('tres',0,0,99,.12),('paremos',1,0,99,6.50),('hueso',2,0,99,10.95),('parpados',3,0,99,15.05),('cara',4,0,4,19.05),('alarma',4,4,99,21.05),('peligro',5,0,99,24.30),('nisabes',6,0,99,26.50),('adrenalina',7,0,99,28.62),
   ('corazon',8,0,3,30.15),('aire',8,3,9,31.85),('pupila',8,9,99,33.75),('pelito',9,0,9,37.70),('truco',9,9,99,40.85),('monstruo',10,0,7,44.05),('pan',10,7,99,46.75),('canelo',11,0,5,49.10),('quien',11,5,99,51.20)]
def leer(p):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-ar',str(SR),'-ac','1','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
x=leer(A+'/voz/toma.mp3');x=sosfilt(butter(2,75,'high',fs=SR,output='sos'),x);L=json.load(open(A+'/voz/alineado.json',encoding='utf8'));y=np.zeros(int(TOTAL*SR)+SR);fr=[]
def vol(s,w=.05):w=int(w*SR);return np.array([np.sqrt((s[i:i+w]**2).mean()) for i in range(0,len(s)-w,w//2)])
def nivel(s):e=vol(s);return np.sqrt((e[e>e.max()*.18]**2).mean())
# el hueco más callado entre dos palabras: por ahí se corta
def hueco(t0,t1):s=x[int(t0*SR):int(t1*SR)];e=vol(s,.03);i=int(np.argmin(np.convolve(e,np.ones(3)/3,'same')));return t0+(i+1)*.015
# Almendra es chiquita: el tono sube y la garganta se achica, sin cambiar la velocidad
def chiquita(s,tono=1.17,forma=1.16):
    q=parselmouth.Sound(s,SR);f=q.to_pitch_ac(pitch_floor=75,pitch_ceiling=600).selected_array['frequency'];m=np.median(f[f>0]);d=call(q,'Change gender',75,600,forma,m*tono,1.,1.);z=d.values[0]
    z=np.interp(np.arange(len(s))/len(s),np.arange(len(z))/len(z),z) if len(z)!=len(s) else z;return z/max(1e-9,np.abs(z).max())*np.abs(s).max()
for id_,k,p0,p1,v in F:
    l=L[k];W=l['palabras'];n=len(W);p1=min(p1,n);a=l['voz'][0]-.05 if p0==0 else hueco(W[p0-1][2]-.02,W[p0][1]);b=l['voz'][1]+.06 if p1==n else hueco(W[p1-1][2]-.02,W[p1][1]);on=l['voz'][0] if p0==0 else W[p0][1]
    s=x[int(a*SR):int(b*SR)].copy()
    if l['q']=='A':s=chiquita(s)
    m0=int(.012*SR);s[:m0]*=np.linspace(0,1,m0);m=int(.05*SR);s[-m:]*=np.linspace(1,0,m)**1.5
    s*=.115/nivel(s)*{'tres':.92,'canelo':.90,'quien':.92,'peligro':.98}.get(id_,1.);d=v-on;i=int((a+d)*SR);y[i:i+len(s)]+=s
    w=int(.02*SR);env=[round(float(np.sqrt((s[j:j+w]**2).mean())),4) for j in range(0,len(s)-w,w)];pe=np.percentile(env,96);let=[q for q in l['letras'] if a-.05<=q[1]<b]
    fr.append(dict(id=id_,q=l['q'],desde=round(a+d,3),hasta=round(b+d,3),fin=round((l['voz'][1] if p1==n else W[p1-1][2])+d,3),palabras=[[p,round(t0+d,3),round(t1+d,3)] for p,t0,t1,_ in W[p0:p1]],letras=[[c,round(t0+d,3),round(t1+d,3)] for c,t0,t1,_ in let] if l['q']=='A' else [],fuerza=[round(min(1.2,e/pe),2) for e in env]))
np.save(sys.argv[1],y[:int(TOTAL*SR)].astype(np.float32));json.dump(dict(total=TOTAL,paso_fuerza=.02,frases=fr),open(A+'/../tiempos.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for f in fr:print(f"{f['id']:10s}{f['q']} {f['desde']:6.2f}-{f['fin']:6.2f} ",' '.join(f'{p}@{t:.2f}' for p,t,_ in f['palabras']))
