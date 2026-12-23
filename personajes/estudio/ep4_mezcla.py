# Mezcla de la prueba del episodio 4 (11.6 s): música + voces de juguete + efectos en el segundo exacto en que pasa cada cosa.
# uso: python3 personajes/estudio/ep4_mezcla.py <carpeta de trabajo>   (lee music/banda.wav, music/voces.wav, sfx/ y sfx2/; deja music/alegre.m4a a -14 LUFS)
import numpy as np,subprocess,json,sys
from scipy.signal import butter,sosfilt
B=sys.argv[1].rstrip('/');SR=48000;D=11.6;N=int(D*SR);T=np.arange(N)/SR
def load(p,ch=1):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout,dtype=np.float32).copy();return a.reshape(-1,ch) if ch>1 else a
def largo(a): return np.pad(a,((0,max(0,N-len(a))),(0,0)))[:N].astype(np.float64)
def fx(n,d='sfx'): a=load(f'{B}/{d}/{n}.wav');return a/(abs(a).max()+1e-9)
def fil(a,lo=None,hi=None,ax=-1):
    if lo: a=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),a,axis=ax)
    if hi: a=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),a,axis=ax)
    return a
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
mu=largo(load(f'{B}/music/banda.wav',2));vo=largo(load(f'{B}/music/voces.wav',2))
# "wah": el filtro se abre y se cierra con cada sílaba, como la mano sobre la campana
SIL=[(.35,.50),(.50,.67),(.67,.86),(.86,.94),(.94,1.07),(1.07,1.21),(1.21,1.38),(1.38,1.49),(1.49,1.60),(1.60,1.74),(1.74,1.87),(1.87,2.04),(2.14,2.38),(2.40,2.56),(2.56,2.73),(2.73,3.04),(3.42,3.65),(3.66,3.81),(3.82,4.02),(4.02,4.18),(7.38,7.57),(7.58,7.78),(7.79,8.04),(8.18,8.36),(8.38,8.55),(8.56,8.92)]
e=np.zeros(N)
for a,b in SIL: u=(T-a)/(b-a);e=np.maximum(e,np.where((u>0)&(u<1.15),ss(0,.42,u)*(1-.85*ss(.55,1.1,u)),0))
u=(T-4.15)/3.15;e=np.maximum(e,ss(.04,.42,u)*(1-ss(.60,.86,u)))
fc=420*(3000/420)**e;out=np.zeros_like(vo);z=[[np.zeros(2),np.zeros(2)] for _ in range(2)];BL=48
for i in range(0,N,BL):
    w=2*np.pi*fc[i]/SR;q=2.4;al=np.sin(w)/(2*q);c=np.cos(w);b=np.array([(1-c)/2,1-c,(1-c)/2])/(1+al);a=np.array([1,-2*c/(1+al),(1-al)/(1+al)])
    for ch in range(2):
        x=vo[i:i+BL,ch];y,z[ch][0]=__import__('scipy.signal',fromlist=['lfilter']).lfilter(b,a,x,zi=z[ch][0]);out[i:i+BL,ch]=y
vo=out;vo=fil(vo.T,120).T;vo=vo/(abs(vo).max()+1e-9)*0.62
mu=mu/abs(mu).max()
env=np.sqrt(np.convolve((vo**2).mean(1),np.ones(2400)/2400,'same'));duck=1-0.38*np.clip(env/0.10,0,1);duck=np.convolve(duck,np.ones(3600)/3600,'same')  # la música baja un poquito cuando "hablan"
mix=mu*0.66*duck[:,None]+vo
def pon(a,t,g=1.0,pan=0.0,entra=0.005,sale=0.05,vel=1.0):
    if vel!=1.0: a=np.interp(np.arange(0,len(a)-1,vel),np.arange(len(a)),a)
    a=np.array(a,np.float64);k=int(entra*SR);s=int(sale*SR);a[:k]*=np.linspace(0,1,k);a[-s:]*=np.linspace(1,0,s)
    i=int(t*SR);a=a[:max(0,N-i)];L=np.cos((pan+1)*np.pi/4);R=np.sin((pan+1)*np.pi/4);mix[i:i+len(a),0]+=a*g*L*1.2;mix[i:i+len(a),1]+=a*g*R*1.2
pa=fil(fx('pajaros','sfx2'),1200);ce=int(.8*SR);n0=len(pa);aa=np.zeros(N);aa[:min(n0,N)]=pa[:N];k=n0-ce;aa[k:n0]*=np.linspace(1,0,ce);r=min(N-k,n0);w=pa[:r].copy();w[:ce]*=np.linspace(0,1,ce);aa[k:k+r]+=w;pon(aa,0,.055,-.45,.05,.3)   # pajaritos afuera, en la ventana de la izquierda
pon(fx('popito','sfx2'),.30,.16,0)                                                                                          # baja la barra del reto
ja=fil(fx('jadeo','sfx2'),300);pon(ja,.35,.050,-.6,.1,.2);pon(ja,2.1,.045,-.6,.1,.3)                                        # Canelo jadea contento, chiquito y a la izquierda
te=fil(fx('tela'),900,7000);t2=fil(fx('tela2','sfx2'),700,7000)
pon(te[int(3.0*SR):int(3.35*SR)],0.30,.07,-.2,.05,.15);pon(te[int(4.6*SR):int(5.0*SR)],1.95,.07,-.2,.05,.15)               # manos de Lupe
pon(t2,4.40,.16,.1,.25,.5);pon(te[int(5.2*SR):int(6.2*SR)],6.05,.10,.1,.25,.4)                                              # don Chepe estira y baja los brazos
for t in (5.55,10.45): pon(fx('ding'),t,.32,.35);pon(fx('popito','sfx2'),t-.02,.24,.35)                                     # el marcador sube
pon(fx('resorte','sfx2'),7.22,.17,.1,.01,.12)                                                                              # Lupe pega el brinquito al voltear
pon(te[int(7.0*SR):int(7.4*SR)],8.05,.09,-.2,.05,.15)
pon(fx('silbato','sfx2'),9.10,.10,0,.02,.1)                                                                                # Canelo ladea la cabeza y para la oreja
pon(fx('perro_gime')[:int(1.45*SR)],9.86,.34,-.05,.06,.35,.90)                                                             # Canelo bosteza (gemidito)
mix=np.tanh(mix*1.05)/1.05;f=f'{B}/music/pre.wav';subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',f],input=mix.astype(np.float32).tobytes(),check=True)
r=subprocess.run(['ffmpeg','-i',f,'-af','loudnorm=I=-14:TP=-2.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
af=f"loudnorm=I=-14:TP=-2.2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,afade=t=in:d=0.02,afade=t=out:st=11.45:d=0.15"
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af',af,'-ar','48000','-c:a','aac','-b:a','192k',f'{B}/music/alegre.m4a'],check=True)
for nm,x in (('música',mu*0.66*duck[:,None]),('voces',vo)): print(nm,[round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1) for a,b in ((0,3.2),(3.3,4.2),(4.3,6.9),(7.2,8.9),(9,11.5))])
print('volumen antes',j['input_i'],'pico',j['input_tp'])
