# Herramientas de sonido de «¡Feliz 2027!». Todo a 48 kHz y en estéreo. Los segundos salen de js/guion.js, para que imagen y sonido siempre digan lo mismo.
import subprocess,json,os,numpy as np,mido
from scipy.signal import butter,sosfilt,fftconvolve
AQUI=os.path.dirname(os.path.abspath(__file__));SR=48000;TAU=2*np.pi
G=json.loads(subprocess.run(['node','--input-type=module','-e',"import * as g from '"+AQUI+"/../js/guion.js';console.log(JSON.stringify({...g}))"],stdout=subprocess.PIPE,check=True).stdout)
DUR=G['DUR'];N=int(round(DUR*SR));T=np.arange(N)/SR
db=lambda x:10**(x/20);tt=lambda d:np.arange(int(d*SR))/SR;ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));norma=lambda a:a/(np.abs(a).max()+1e-9)
sos=lambda tipo,f,o=2:butter(o,f,tipo,fs=SR,output='sos');fil=lambda a,tipo,f,o=2:sosfilt(sos(tipo,f,o),a,axis=0)
rng=np.random.default_rng(2027)
ruido=lambda d,lo,hi,o=2:fil(rng.standard_normal(int(d*SR)),'band',[lo,hi],o)
def lee(ruta): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',ruta,'-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
def tono_(a,k): return a if k==1 else np.interp(np.arange(0,len(a)-1,k),np.arange(len(a)),a)
def pon(b,a,t0,g,pan=0,tono=1,ini=0,fin=None,fi=.002,fo=.02):          # pega un sonido en su segundo, con su volumen y su lado
    a=tono_(a[int(ini*SR):None if fin is None else int(fin*SR)],tono).copy();n=len(a);k=min(int(fi*SR),n//2);a[:k]*=np.linspace(0,1,k);k=min(int(fo*SR),n//2);a[n-k:]*=np.linspace(1,0,k)**1.5
    i=int(round(t0*SR));a=a[max(0,-i):];i=max(i,0);a=a[:max(0,len(b)-i)]*db(g);b[i:i+len(a),0]+=a*np.sqrt((1-pan)/2)*1.414;b[i:i+len(a),1]+=a*np.sqrt((1+pan)/2)*1.414
def cola(rt,d,lp,semilla,pre=0.,hp=160,ecos=()):                       # eco de un lugar; «ecos» = rebotes sueltos (los cerros del lago)
    r=np.random.default_rng(semilla);t=tt(d);x=r.standard_normal((len(t),2))*np.exp(-6.9*t/rt)[:,None]*np.minimum(1,t/.004)[:,None]
    for s,g in ecos: i=int(s*SR);x[i:i+900]+=r.standard_normal((900,2))*np.hanning(900)[:,None]*g
    x=fil(fil(x,'low',lp),'high',hp);x=np.concatenate([np.zeros((int(pre*SR),2)),x]);return x/np.sqrt((x**2).sum(0).mean())
def eco(a,c): return np.stack([fftconvolve(a[:,k],c[:,k])[:len(a)] for k in (0,1)],1)
def barre(d,f0,f1,k=1.): t=tt(d);return np.sin(TAU*np.cumsum(f0*(f1/f0)**((t/d)**k))/SR)
def granos(ts,amps,largo,lo,hi,semilla=1):                            # muchos golpecitos cortos de ruido: papel, chispas, truenitos
    r=np.random.default_rng(semilla);o=np.zeros(N+SR);L=int(.05*SR);t=np.arange(L)/SR;B=fil(r.standard_normal((48,L*2)).T,'band',[lo,hi]).T[:,L:];B/=np.abs(B).max(1,keepdims=True)
    for q,a,l in zip(ts,amps,np.broadcast_to(largo,len(ts))):
        i=int(q*SR)
        if 0<=i<N: o[i:i+L]+=B[r.integers(48)]*np.exp(-t/l)*a
    return o[:N]
def toca(W_,nombre,pistas,rev=0):                                     # instrumentos de FluidR3 (banco libre). pistas: [(programa,[(segundo,dura,nota,fuerza)…])…]; programa −1 = batería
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
    b=f'{W_}/{nombre}';m.save(b+'.mid');subprocess.run(['fluidsynth','-ni','-q','-g','0.7','-R',str(rev),'-C','0','-r',str(SR),'-F',b+'.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',b+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',b+'.wav','-f','f32le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64).reshape(-1,2);o=np.zeros((N,2));i=int(round(ini*SR));a=a[max(0,-i):];i=max(0,i);a=a[:N-i];o[i:i+len(a)]=a;return o
def lim(x,te=.80,m=.003,s=.12):                                       # limitador suave
    e=np.abs(x).max(1);k=int(m*SR);q=np.lib.stride_tricks.sliding_window_view(np.pad(e,(0,k)),k+1).max(1);g=np.minimum(1,te/np.maximum(q,1e-9));o=np.empty(len(g));a=np.exp(-1/(s*SR));y=1.
    for i,v in enumerate(g): y=v if v<y else min(v,1-(1-y)*a);o[i]=y
    w=np.hanning(2*k+1);w/=w.sum();return x*np.convolve(np.pad(o,k,mode='edge'),w,'valid')[:len(x),None]
