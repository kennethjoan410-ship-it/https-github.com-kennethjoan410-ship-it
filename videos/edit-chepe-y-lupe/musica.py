#!/usr/bin/env python3
"""Música propia estilo phonk (cencerro, 808 y palmas), hecha solo con números: no usa grabaciones de nadie.
uso: python3 musica.py <salida.wav>      cae exactamente en los mismos golpes del edit, para poder cambiarle la canción al mismo video"""
import sys,wave,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.ndimage import uniform_filter1d,maximum_filter1d
SR=48000;T=.35694;S16=T/2;D=[.469,3.325,6.180,9.036,11.891];DUR=13.60;rng=np.random.default_rng(1640)
def filt(x,lo=None,hi=None,o=2):
    s=butter(o,[lo,hi],'band',fs=SR,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos');return sosfilt(s,x,axis=0)
t_=lambda d:np.arange(int(d*SR))/SR
hz=lambda n:440*2**((n-69)/12)
class Pista:
    def __init__(s,d):s.n=int(d*SR);s.b={k:np.zeros((s.n,2)) for k in('bombo','bajo','caja','plato','cenc','fondo','fx')}
    def pon(s,k,x,t,g=1.,pan=0.):
        x=np.stack([x,x],1) if x.ndim==1 else x;i=int(round(t*SR));a=max(0,-i);i=max(0,i);n=min(len(x)-a,s.n-i)
        if n>0:s.b[k][i:i+n]+=x[a:a+n]*g*np.array([min(1,1-pan),min(1,1+pan)])
def bombo():
    t=t_(.34);f=47+150*np.exp(-t/.021)+60*np.exp(-t/.006);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-(t/.17)**1.6);x+=filt(rng.standard_normal(len(t)),2200,7000)*np.exp(-t/.0035)*.35;return np.tanh(2.4*x)*.9
def bajo808(n0,d,n1=None,des=.05):
    t=t_(d);f0,f1=hz(n0),hz(n1 if n1 is not None else n0);f=f0+(f1-f0)*np.clip((t-d*.55)/(d*.30),0,1)+22*np.exp(-t/.018);ph=2*np.pi*np.cumsum(f)/SR;x=np.sin(ph)+.22*np.sin(2*ph+.4)+.10*np.sin(3*ph);e=np.minimum(1,t/.004)*np.exp(-t/(d*1.5))*np.clip((d-t)/des,0,1)
    y=np.tanh(3.6*x*e)*.62+.38*np.tanh(9*filt(x*e,90,None,1))*np.sqrt(e+1e-9);return filt(y,None,3600)
def cencerro(n,d=.30,f_=1.):
    t=t_(d+.10);a,b=hz(n),hz(n)*1.4826;q=lambda f:sum(np.sin(2*np.pi*f*k*t+.3*k)/k for k in range(1,int(min(17000/f,24)),2));x=q(a)+.92*q(b);x=filt(x,a*.72,7200);x=np.tanh(1.7*x);e=np.minimum(1,t/.0012)*(.52*np.exp(-t/.030)+.62*np.exp(-t/(d*.42)))*np.clip((d+.10-t)/.05,0,1);return x*e*f_
def palma():
    t=t_(.42);r=rng.standard_normal((len(t),2));e=sum(np.where(t>=q,np.exp(-(t-q)/.0075),0) for q in(0,.0105,.0215))*.55+np.where(t>=.029,np.exp(-(t-.029)/.085),0);x=filt(r,900,6500)*e[:,None];x=x+(np.sin(2*np.pi*np.cumsum(185+90*np.exp(-t/.012))/SR)*np.exp(-t/.055)*.65)[:,None];return np.tanh(1.8*x)*.7
def hat(d=.045,g=1.):
    t=t_(d*5);return filt(sum(np.sign(np.sin(2*np.pi*f*t+f)) for f in(3170,4210,5330,6410,7790,8870))*.12+rng.standard_normal(len(t))*.6,7600,None,3)*np.exp(-t/d)*g
def platillo(d=1.9):
    t=t_(d);r=np.stack([sum(np.sign(np.sin(2*np.pi*f*q*t+f)) for f in(2510,3340,4190,5470,6890))*.10+rng.standard_normal(len(t))*.7 for q in(1,1.013)],1);return filt(r,3600,None)*(np.exp(-t/.40)*.8+np.exp(-t/.05)*.6)[:,None]
def sube(d,lo=300,hi=9000):
    n=int(d*SR);t=np.linspace(0,1,n);r=rng.standard_normal((n,2));o=np.zeros((n,2))
    for i in range(8):
        c=lo*(hi/lo)**((i+.5)/8);o+=filt(r,c/1.4,min(c*1.4,21000))*np.exp(-((t-(i+.5)/8)/.22)**2)[:,None]
    return o*(t**2.6)[:,None]/2.2
def bum(d=1.8,f0=120,f1=33):
    t=t_(d);return np.tanh(2.0*np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/.05))/SR)*np.exp(-t/(d*.30)))
def eco(x,t60=1.3,lo=280,hi=7000,pre=.012):
    n=int(t60*SR);ir=rng.standard_normal((n,2))*np.exp(-6.9*np.arange(n)/n)[:,None];ir=filt(filt(ir,lo),None,hi);ir/=np.sqrt((ir**2).sum(0));p=int(pre*SR);y=np.zeros_like(x);z=np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1);y[p:]=z[:-p];return y
def retardo(x,d,re=.38,n=3):
    y=np.zeros_like(x)
    for i in range(1,n+1):
        k=int(d*i*SR);y[k:]+=(x[:-k,::-1] if i%2 else x[:-k])*re**i
    return y
def limita(x,techo=.86,atras=.09):
    p=maximum_filter1d(np.abs(x).max(1),int(.003*SR));g=np.minimum(1,techo/np.maximum(p,1e-9));k=int(.003*SR);g=-maximum_filter1d(-g,k);a=np.exp(-1/(atras*SR));o=np.empty_like(g);v=1.
    for i,q in enumerate(g):v=q if q<v else a*v+(1-a)*q;o[i]=v
    return x*uniform_filter1d(o,k)[:,None]
# melodía de cencerro (fa menor), 16 pasos por bloque: (paso, nota, largo)
M=[[(0,77,2),(2,77,1),(3,80,2),(5,77,1),(6,82,2),(8,80,2),(10,77,2),(12,75,1),(13,77,1)],
   [(0,77,2),(2,77,1),(3,80,2),(5,77,1),(6,84,2),(8,82,2),(10,80,2),(12,77,1),(13,75,1)],
   [(0,85,2),(2,85,1),(3,84,2),(5,80,1),(6,82,2),(8,80,2),(10,77,2),(12,80,1),(13,77,1)],
   [(0,77,1),(1,77,1),(2,89,1),(3,87,2),(5,84,1),(6,82,2),(8,84,2),(10,80,2),(12,77,1),(13,89,1)]]
B=[[(0,29,5,None),(6,29,3,None),(10,32,2,None),(12,27,2,29)],[(0,29,5,None),(6,29,3,None),(10,25,2,None),(12,27,2,29)],[(0,25,5,None),(6,25,3,None),(10,27,2,None),(12,28,2,29)],[(0,29,5,None),(6,29,3,None),(10,32,2,None),(12,34,2,36)]]
def bateria(P,d,k,pasos=14):
    for s in(0,6,10)+((3,) if k%2 else ()):P.pon('bombo',bombo(),d+s*S16,1. if s!=3 else .7)
    for s in(4,12):P.pon('caja',palma(),d+s*S16,1.);
    for s in range(0,pasos,1):
        if s%2==0:P.pon('plato',hat(.030),d+s*S16,.55 if s%4 else .75,.22)
        elif s in(7,11):P.pon('plato',hat(.020),d+s*S16,.40,-.25)
    r=8 if k%2 else 9                                                                  # repique de platillo que cambia en cada bloque
    for i in range(6):P.pon('plato',hat(.018),d+(r+i/3)*S16,.30+.05*i,-.35+.12*i)
    P.pon('plato',hat(.13),d+2*S16,.42,.3);P.pon('plato',hat(.13),d+8*S16+S16*6,.0,.3)
def bloque(P,d,k,intro=False):
    bateria(P,d,k);P.pon('fx',platillo(),d,.42);P.pon('fx',bum(1.1,110,41),d,.35)
    for s,n,l in M[k%4]:P.pon('cenc',cencerro(n,l*S16*.95),d+s*S16,1. if s in(0,6,10) else .80,.10*(-1)**s);P.pon('cenc',cencerro(n-12,l*S16*.95),d+s*S16,.45,0)
    for s,n,l,g in B[k%4]:P.pon('bajo',bajo808(n,l*S16*1.02,g),d+s*S16,1.)
    for f in(53,56,60,65):                                                              # acorde oscuro de fondo
        t=t_(14*S16);x=np.stack([sum(((hz(f)*q*t+o)%1*2-1) for q,o in((1.003,.1),(.996,.6),(1.0005,.3))) for _ in(0,1)],1);x[:,1]=np.roll(x[:,1],311);P.pon('fondo',filt(x,180,1100)*np.minimum(1,t/.05)[:,None]*np.clip((14*S16-t)/.08,0,1)[:,None],d,.16)
    P.pon('fx',sube(2*S16+.02,400,10000),d+14*S16-.02,.55)                               # subidita antes del siguiente golpe
# balance de graves, medios y agudos (dB) para que suene lleno también en la bocina de un celular
CURVA=[(20,-9),(40,-5.5),(60,-3),(90,0),(150,3.2),(250,3.2),(400,1.6),(800,1.2),(1600,1.6),(2800,5.0),(5000,4.8),(9000,1.5),(16000,0),(24000,0)]
def tono(x,n=8191):
    f=np.linspace(0,SR/2,4097);g=10**(np.interp(np.log2(np.maximum(f,10)),[np.log2(a) for a,_ in CURVA],[b for _,b in CURVA])/20);h=np.roll(np.fft.irfft(g,8192),4096)*np.hanning(8192);return np.stack([fftconvolve(x[:,c],h,'full')[4096:4096+len(x)] for c in(0,1)],1)
def mezcla(P):
    b=P.b;e=uniform_filter1d(maximum_filter1d(np.abs(b['bombo']).max(1),int(.012*SR)),int(.018*SR));du=1-.80*np.clip(e/.8,0,1);du=du[:,None]
    cen=b['cenc'];cen=cen+retardo(cen,3*S16/2*1.0,.32,3)*.55+eco(cen,1.1)*.30;ca=b['caja']+eco(b['caja'],.7,400,9000)*.28
    m=b['bombo']*1.05+b['bajo']*.92*du+ca*.80+b['plato']*.42+cen*.40*(.35+.65*du)+b['fondo']*.80*(.25+.75*du)+b['fx']*(.4+.6*du);m=tono(filt(m,28));m/=np.percentile(np.abs(m),99.7)
    return np.tanh(1.15*m)/np.tanh(1.15)*.95
def cancion():
    P=Pista(DUR)
    # entrada: el bombo de anuncio y la subida, mientras se prenden los faros
    P.pon('fx',sube(.46,300,9000),D[0]-.47,.8);P.pon('cenc',cencerro(77,.16),D[0]-2*S16,.8,-.2);P.pon('cenc',cencerro(80,.16),D[0]-S16,.9,.2)
    for k in range(4):bloque(P,D[k],k)
    P.pon('bombo',bombo(),D[4],1.);P.pon('fx',bum(1.5),D[4],.9);P.pon('fx',platillo(1.4),D[4],.6);P.pon('caja',palma(),D[4],.8);P.pon('cenc',cencerro(77,.5),D[4],1.);P.pon('cenc',cencerro(65,.6),D[4],.7);P.pon('bajo',bajo808(29,1.1,None,.5),D[4],.9)
    return mezcla(P)
def guarda(m,p):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes());w.close()
if __name__=='__main__':guarda(limita(cancion()*1.1,.93),sys.argv[1])
