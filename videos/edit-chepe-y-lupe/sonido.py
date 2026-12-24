#!/usr/bin/env python3
"""Sonido del edit: la música (la del video de referencia o la propia) + el rugido del carro y los efectos de lo que se ve.
uso: python3 sonido.py <musica.wav|.mp4> <salida.wav> [--solo-efectos]"""
import sys,subprocess,numpy as np,wave,os
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=48000;DUR=13.60;N=int(DUR*SR);T=.35694;D=[.469,3.325,6.180,9.036,11.891];rng=np.random.default_rng(80)
BANCO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../motor/public/reel/banco/sfx/')
def lee(p,a=0,b=None,mono=False):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1' if mono else '2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64);x=x if mono else x.reshape(-1,2);return x[int(a*SR):None if b is None else int(b*SR)].copy()
def banda(x,lo,hi,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos');return sosfilt(s,x,axis=0)
def pon(m,x,t,g=1.,pan=0.):
    x=np.stack([x,x],1) if x.ndim==1 else x;i=int(t*SR);a=max(0,-i);i=max(0,i);n=min(len(x)-a,len(m)-i)
    if n>0:m[i:i+n]+=x[a:a+n]*g*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*2**.5
def bordes(x,a=.004,b=.02):
    n,m=int(a*SR),int(b*SR);e=np.ones(len(x));e[:n]=np.linspace(0,1,n);e[-m:]*=np.linspace(1,0,m);return x*(e if x.ndim==1 else e[:,None])
def motor(rev,vol):
    """motor V8: rev y vol son curvas [(t,valor)…]; rev = explosiones por segundo"""
    d=rev[-1][0];n=int(d*SR);t=np.arange(n)/SR;f=np.interp(t,*zip(*rev));f*=1+.012*uniform_filter1d(rng.standard_normal(n),900)*30;ph=np.cumsum(f)/SR;k=np.floor(ph).astype(int);u=ph-k
    cil=np.array([1,.72,.9,.62,1.05,.7,.85,.66]);a=cil[k%8]*(1+.10*rng.standard_normal(k.max()+2)[k]);p=a*(np.exp(-u*5.5)*np.sin(2*np.pi*u*1.0)+.55*np.exp(-u*9)*np.sin(2*np.pi*u*3)+.3*np.exp(-u*12)*np.sin(2*np.pi*u*6))
    p+=.16*rng.standard_normal(n)*np.exp(-u*4)*a;y=np.tanh(2.6*p);r=sum(g*sosfilt(butter(1,[c/1.35,c*1.35],'band',fs=SR,output='sos'),y) for c,g in((95,1.1),(210,1.3),(460,1.1),(1050,.75),(2300,.35)));y=np.tanh(1.5*(r+.25*y));return banda(y,45,6500)*np.interp(t,*zip(*vol))
def paso(x,p0,p1):
    """de un lado al otro"""
    q=np.linspace(p0,p1,len(x));return np.stack([x*np.cos((q+1)*np.pi/4),x*np.sin((q+1)*np.pi/4)],1)*2**.5
def barrido(d,lo=300,hi=5200,pico=.8):
    n=int(d*SR);t=np.linspace(0,1,n);e=np.where(t<pico,(t/pico)**2.4,np.exp(-(t-pico)/(1-pico)*4.5));r=rng.standard_normal((n,2));out=np.zeros((n,2));B=6
    for i in range(B):
        c=lo*(hi/lo)**((i+.5)/B);out+=banda(r,c/1.5,min(c*1.5,20000))*np.exp(-((t*(1.1 if pico>.5 else 1.)-(i+.5)/B)/.30)**2)[:,None]
    return out*e[:,None]/np.abs(out*e[:,None]).max()
def tin(f,d,g=1.):
    t=np.arange(int(d*SR))/SR;return g*sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(d*q)) for r,a,q in((1,1,.32),(2.76,.5,.18),(5.4,.28,.10),(8.9,.14,.06)))
def zumbido(d=.10):
    t=np.arange(int(d*SR))/SR;return banda(np.sign(np.sin(2*np.pi*120*t))*.5+rng.standard_normal(len(t))*.8,1800,9000)*np.exp(-t/.022)
def bum(f0,f1,d):
    t=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-t/.045);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t/(d*.32))
def eco(x,t60,lo=250,hi=6000):
    n=int(t60*SR);ir=rng.standard_normal((n,2))*np.exp(-6.9*np.arange(n)/n)[:,None];ir=banda(banda(ir,lo,None),None,hi);ir/=np.sqrt((ir**2).sum(0));return np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1)
def limita(x,techo=.86,atras=.080):
    p=np.abs(x).max(1);p=maximum_filter1d(p,int(.003*SR));g=np.minimum(1,techo/np.maximum(p,1e-9));k=int(.003*SR);g=-maximum_filter1d(-g,k);a=np.exp(-1/(atras*SR));o=np.empty_like(g);v=1.
    for i,q in enumerate(g):v=q if q<v else a*v+(1-a)*q;o[i]=v
    return x*uniform_filter1d(o,k)[:,None]
def efectos():
    m=np.zeros((N,2))
    # arranque: el carro prende las luces y acelera
    pon(m,lee(BANCO+'enciende.wav'),.0,.35,.35);pon(m,paso(bordes(motor([(0,48),(.10,62),(.36,235),(.47,250),(.70,150),(1.1,88),(1.6,70)],[(0,0),(.05,.5),(.36,1),(.47,.95),(.8,.42),(1.6,0)])),.5,.4),.0,.34)
    for i in range(5):pon(m,zumbido(),D[0]+i*T/2,.22,-.8+.4*i)                                   # cada letra que se prende
    for k in(0,1,2):
        pon(m,barrido(.34),D[k]+2*T-.29,.34,.35);pon(m,barrido(.34),D[k]+5*T-.29,.34,-.15);pon(m,barrido(.52,260,3800,.55),D[k]+2.36-.02,.40,-.3)
    pon(m,tin(2350,.5),D[0]+1.06,.075,.3);pon(m,tin(2640,.5),D[1]+1.06,.075,.3)                 # guiños
    # Canelo: ladra al salir y los lentes le caen encima
    g=lee(BANCO+'perro2.wav',.025,.33);pon(m,bordes(g),D[2]+.02,1.15,.35);pon(m,bordes(lee(BANCO+'perro2.wav',1.13,1.33)),D[2]+2*T+.03,.85,-.05);pon(m,bordes(lee(BANCO+'perro2.wav',2.96,3.14)),D[2]+5*T+.03,.80,-.5)
    pon(m,barrido(.26,900,7000,.9),D[2]+6*T-.24,.22,.4);pon(m,tin(3100,.45),D[2]+6*T,.16,.4);pon(m,lee(BANCO+'enciende.wav'),D[2]+6*T,.20,.4)
    # el carro completo: acelerón, los tres entran, rayos X y se va quemando llanta
    pon(m,bordes(motor([(0,58),(.10,70),(.33,300),(.40,310),(.66,170),(1.1,84),(1.45,74)],[(0,0),(.04,.5),(.33,1),(.40,1),(.8,.45),(1.45,0)])),D[3]-.375,.42,0)
    pon(m,barrido(.32),D[3]+2*T-.27,.30,-.5);pon(m,barrido(.32),D[3]+2*T-.27,.30,.5);pon(m,bordes(lee(BANCO+'perro2.wav',1.13,1.33)),D[3]+3*T+.02,.80,0)
    pon(m,bum(170,62,.26),D[3]+3*T,.34);pon(m,tin(410,.30),D[3]+3*T,.07);pon(m,lee(BANCO+'radar.wav'),D[3]+4*T-.02,.45,0);pon(m,bordes(motor([(0,96),(.72,190)],[(0,0),(.04,.6),(.68,.75),(.72,0)])),D[3]+4*T,.26,0)
    n=int(.34*SR);t=np.arange(n)/SR;ch=(banda(rng.standard_normal(n),900,3800)*.5+np.sin(2*np.pi*np.cumsum(1050+160*np.sin(2*np.pi*23*t)-260*t)/SR)*.55*(1+.4*rng.standard_normal(n)*.3))*np.exp(-t/.13);pon(m,paso(bordes(ch,.006,.05),.2,-.2),D[4]-.01,.24)
    pon(m,paso(bordes(motor([(0,120),(.10,190),(.44,430),(.46,300),(.80,455),(1.3,420),(1.7,360)],[(0,0),(.05,.8),(.40,1.),(.60,.62),(1.0,.26),(1.7,0)]),.004,.1),.25,-1.),D[4]-.03,.46)
    pon(m,barrido(.40,260,4200,.5),D[4]-.10,.30,-.3);pon(m,bum(96,36,1.25),D[4]+T,.62);pon(m,tin(1570,.9),D[4]+T,.07);return m
if __name__=='__main__':
    ent,sal=sys.argv[1],sys.argv[2];fx=efectos()
    c=lee(ent)[:N];c=np.pad(c,((0,N-len(c)),(0,0)));fin=12.28;i=int(fin*SR);f=int(.10*SR);cola=eco(c[int(11.86*SR):i],1.5)*.30;c[i-f:i]*=np.linspace(1,0,f)[:,None]**.7;c[i:]=0;j=int(11.86*SR);h=min(len(cola),N-j);sube=np.clip((np.arange(h)-int(.30*SR))/(.12*SR),0,1);c[j:j+h]+=cola[:h]*sube[:,None]
    c[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR))[:,None]
    # la música baja un poquito solo cuando suena un efecto fuerte
    e=np.sqrt(uniform_filter1d((fx**2).mean(1),int(.03*SR))+1e-12);baja=1-.22*np.clip(uniform_filter1d(maximum_filter1d(e,int(.04*SR)),int(.05*SR))/.16,0,1);m=c*(0 if '--solo-efectos' in sys.argv else .74)*baja[:,None]+fx
    m=limita(m*1.12);n=int(.45*SR);m[-n:]*=np.linspace(1,0,n)[:,None]**1.5
    w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes());w.close()
    k=int(.1*SR);P=lambda x:np.array([20*np.log10(np.sqrt((x[a:a+k]**2).mean())+1e-6) for a in range(0,N-k,k)]);a,b=P(c*.74),P(fx);print('efectos vs música (dB) donde suenan:');print(' '.join(f'{q*.1:.1f}s:{b[q]-a[q]:+.0f}' for q in range(len(a)) if b[q]>-34))
