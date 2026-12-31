# Herramientas de sonido que comparten el ambiente, los golpes de adentro, la música y la mezcla. Todo a 48 kHz y en estéreo.
import subprocess,numpy as np,mido,json,os
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=48000;AQUI=os.path.dirname(os.path.abspath(__file__));TI=json.load(open(AQUI+'/../tiempos.json'));DUR=TI['total'];N=int(round(DUR*SR));T=np.arange(N)/SR
F={f['id']:f for f in TI['frases']};W=lambda i,k:F[i]['palabras'][k][1]
db=lambda x:10**(x/20);tt=lambda d:np.arange(int(d*SR))/SR;ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));norma=lambda a:a/(np.abs(a).max()+1e-9);TAU=2*np.pi
sos=lambda tipo,f,o=2:butter(o,f,tipo,fs=SR,output='sos');fil=lambda a,tipo,f,o=2:sosfilt(sos(tipo,f,o),a,axis=0)
rng=np.random.default_rng(7)
ruido=lambda d,lo,hi:sosfilt(sos('band',[lo,hi]),rng.standard_normal(int(d*SR)))
def lee(ruta): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',ruta,'-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
class Efectos(dict):                                                  # lee cada efecto la primera vez que se usa
    def __init__(s,*carpetas): s.c=carpetas
    def __missing__(s,k):
        for c in s.c:
            if os.path.exists(f'{c}/{k}.wav'): s[k]=lee(f'{c}/{k}.wav');return s[k]
        raise KeyError(k)
def cama(a,n):                                                        # sonido largo que se repite con cruce
    c=int(.6*SR);x=a.copy()
    while len(x)<n: y=a.copy();y[:c]*=np.sin(np.linspace(0,np.pi/2,c));x[-c:]*=np.cos(np.linspace(0,np.pi/2,c));x=np.concatenate([x[:-c],x[-c:]+y[:c],y[c:]])
    x=x[:n];return x/np.sqrt((x**2).mean())
def tono_(a,k): return a if k==1 else np.interp(np.arange(0,len(a)-1,k),np.arange(len(a)),a)
def pon(b,a,t0,g,ini=0,fin=None,tono=1,pan=0,fi=.003,fo=.03,base=0.): # pega un sonido en su lugar; b es estéreo y empieza en el segundo «base»
    a=tono_(a[int(ini*SR):None if fin is None else int(fin*SR)],tono).copy();n=len(a);k=min(int(fi*SR),n//2);a[:k]*=np.linspace(0,1,k);k=min(int(fo*SR),n//2);a[n-k:]*=np.linspace(1,0,k)**1.5
    i=int(round((t0-base)*SR));a=a[max(0,-i):];i=max(i,0);a=a[:max(0,len(b)-i)]*db(g);b[i:i+len(a),0]+=a*np.sqrt((1-pan)/2)*1.414;b[i:i+len(a),1]+=a*np.sqrt((1+pan)/2)*1.414
def cola(rt,d,lp,semilla,pre=.0,hp=160):                              # eco de un lugar: ruido que se apaga
    r=np.random.default_rng(semilla);t=tt(d);x=r.standard_normal((len(t),2))*np.exp(-6.9*t/rt)[:,None]*np.minimum(1,t/.004)[:,None];x=fil(x,'low',lp);x=fil(x,'high',hp);x=np.concatenate([np.zeros((int(pre*SR),2)),x]);return x/np.sqrt((x**2).sum(0).mean())
def eco(a,c): return np.stack([fftconvolve(a[:,k],c[:,k])[:len(a)] for k in (0,1)],1)
CUARTO=cola(.42,.6,5200,1);COCINA=cola(.95,1.2,4200,2,.012);GRANDE=cola(3.2,3.4,6500,3,.02);CARNE=cola(1.1,1.3,1900,4,.006,60);CEREBRO=cola(2.2,2.6,5200,5,.03,220)
SALE=lambda n,k=6:np.linspace(1,0,n)**k
def barre(d,f0,f1,k=1.):                                              # tono que resbala de f0 a f1
    t=tt(d);return np.sin(TAU*np.cumsum(f0*(f1/f0)**((t/d)**k))/SR)
def toca(W_,nombre,pistas,n=None,rev=0):                              # instrumentos de FluidR3 (libre). pistas: [(programa, [(segundo, dura, nota, fuerza)…])…]; programa −1 = batería
    m=mido.MidiFile(ticks_per_beat=960);ch=-1;ini=min(x[0] for _,q in pistas for x in q)-.02
    for prog,notas in pistas:
        if prog<0: c=9
        else: ch+=1;ch+=(ch==9);c=ch
        tr=mido.MidiTrack();m.tracks.append(tr)
        if len(m.tracks)==1: tr.append(mido.MetaMessage('set_tempo',tempo=1000000))
        if prog>=0: tr.append(mido.Message('program_change',channel=c,program=prog))
        ev=[]
        for t0,d,no,ve in notas: ev+=[(t0-ini,1,no,int(np.clip(ve,1,127))),(t0-ini+d,0,no,0)]
        ev.sort();u=0
        for q,on,no,ve in ev: k=int(round(q*960));tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=int(no),velocity=ve,time=k-u));u=k
    m.save(f'{W_}/{nombre}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','0.7','-R',str(rev),'-C','0','-r',str(SR),'-F',f'{W_}/{nombre}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{W_}/{nombre}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{W_}/{nombre}.wav','-f','f32le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64).reshape(-1,2);o=np.zeros((N,2));i=int(round(ini*SR));a=a[max(0,-i):];i=max(0,i);a=a[:N-i];o[i:i+len(a)]=a;return o
def lim(x,te=.80,m=.003,s=.12):                                       # limitador suave
    e=np.abs(x).max(1);k=int(m*SR);q=np.lib.stride_tricks.sliding_window_view(np.pad(e,(0,k)),k+1).max(1);g=np.minimum(1,te/np.maximum(q,1e-9));o=np.empty(len(g));a=np.exp(-1/(s*SR));y=1.
    for i,v in enumerate(g): y=v if v<y else 1-(1-y)*a if v>=1 else min(v,1-(1-y)*a);o[i]=y
    w=np.hanning(2*k+1);w/=w.sum();return x*np.convolve(np.pad(o,k,mode='edge'),w,'valid')[:len(x),None]
