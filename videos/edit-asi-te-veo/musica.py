#!/usr/bin/env python3
"""Música propia del edit "Así funcionas tú por dentro": cajita de música y pizzicato en el plano, phonk cuando se pone negro, y un final cálido en mayor.
Hecha solo con números (usa las piezas de ../edit-chepe-y-lupe/musica.py): no lleva grabaciones de nadie.
uso: python3 musica.py <salida.wav>"""
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../edit-chepe-y-lupe'))
import musica as M
from musica import SR,T,S16,Pista,filt,t_,hz,bombo,bajo808,cencerro,palma,hat,platillo,sube,bum,eco,retardo,limita,tono,guarda
from scipy.signal import lfilter
from scipy.ndimage import uniform_filter1d,maximum_filter1d
DUR=64*T;h=lambda n:n*T;rng=np.random.default_rng(17)
def pizz(n,d=.55,br=.5):
    """cuerda pellizcada"""
    f=hz(n);L=SR/f;k=int(L-.5);fr=L-.5-k;N=int(d*SR);e=np.zeros(N);b=rng.standard_normal(k+1);b=np.convolve(b,np.ones(3)/3,'same')*(1-br)+b*br;e[:k+1]=b
    a=np.zeros(k+3);a[0]=1;g=.9955-.0009*(n-60)/12;a[k]-=g*.5*(1-fr);a[k+1]-=g*.5;a[k+2]-=g*.5*fr;y=lfilter([1],a,e);t=t_(d)[:N];y=filt(y,90,6500)*np.minimum(1,t/.001)*np.clip((d-t)/.06,0,1);return y/np.abs(y).max()
def cajita(n,d=1.5):
    t=t_(d);f=hz(n);x=np.sin(2*np.pi*f*t)*np.exp(-t/.55)+.42*np.sin(2*np.pi*f*2.0*t+.5)*np.exp(-t/.30)+.30*np.sin(2*np.pi*f*3.98*t)*np.exp(-t/.12)+.16*np.sin(2*np.pi*f*6.83*t)*np.exp(-t/.045);x+=filt(rng.standard_normal(len(t)),4000)*np.exp(-t/.002)*.10;return x*np.minimum(1,t/.0012)*np.clip((d-t)/.1,0,1)/1.5
def piano(n,d=2.4,v=1.):
    t=t_(d);f=hz(n);y=np.zeros((len(t),2))
    for i,(k,a) in enumerate(((1,1),(2,.55),(3,.32),(4,.17),(5,.10),(6,.06),(7,.03))):
        q=f*k*np.sqrt(1+.00035*k*k)
        if q<16000:
            for c,des in((0,.9994),(1,1.0006)):y[:,c]+=a*np.sin(2*np.pi*q*des*t+i*.7)*(.65*np.exp(-t/(1.7/k**.55*(60/n)**1.6))+.35*np.exp(-t/(.35/k**.4)))
    y+=(filt(rng.standard_normal(len(t)),300,2600)*np.exp(-t/.008)*.10)[:,None];return y*(np.minimum(1,t/.002)*np.clip((d-t)/.2,0,1))[:,None]/2.*v
def colchon(ns,d,a=.35,s=.5,hi=1700):
    t=t_(d);x=np.zeros((len(t),2))
    for n in ns:
        for c in(0,1):
            for q in(.9965,1.0,1.0038):x[:,c]+=((hz(n)*q*(1+.0011*np.sin(2*np.pi*.35*t+c+n))*t+rng.random())%1*2-1)
    return filt(x,150,hi)*(np.minimum(1,t/a)*np.clip((d-t)/s,0,1))[:,None]/len(ns)/2.2
def chasquido():
    t=t_(.12);r=rng.standard_normal((len(t),2));return filt(r,1400,5200)*(np.exp(-t/.011)+.35*np.where(t>.012,np.exp(-(t-.012)/.02),0))[:,None]*.6
def tic(f=2600):
    t=t_(.05);return (np.sin(2*np.pi*f*t)*np.exp(-t/.004)+.5*np.sin(2*np.pi*f*.51*t)*np.exp(-t/.008))*.6
def reversa(x):return x[::-1].copy()
# ---- plano: fa menor, juguetón; cada compás suma algo ----
PIZ=[[(0,65),(3,72),(6,68),(8,65),(10,72),(11,75),(14,72)],[(0,65),(3,72),(6,68),(8,63),(10,70),(11,75),(14,70)],[(0,61),(3,68),(6,65),(8,63),(10,70),(11,67),(13,72),(14,75),(15,77)]]
CAJ=[[(4,80),(12,84)],[(2,84),(5,87),(12,82)],[(2,85),(5,84),(8,82),(9,84),(10,87),(11,89)]]
GRA=[[(0,41),(8,41)],[(0,41),(6,41),(8,39),(14,39)],[(0,37),(6,37),(8,39),(12,40),(14,40)]]
ACO=[(53,60,63,68),(53,60,63,67),(49,56,60,65)]
def plano(P):
    for c in range(3):
        d=c*16*S16
        for s,n in PIZ[c]:P.pon('cenc',pizz(n),d+s*S16,.80 if s in(0,8) else .60,.18*(-1)**s);P.pon('cenc',pizz(n-12,.4,.3),d+s*S16,.22,-.1)
        for s,n in CAJ[c]:P.pon('cenc',cajita(n),d+s*S16,.42,.30*(-1)**(s//2))
        for s,n in GRA[c]:P.pon('bajo',pizz(n,.8,.25),d+s*S16,.95);P.pon('bajo',np.sin(2*np.pi*hz(n)*t_(.4))*np.exp(-t_(.4)/.16),d+s*S16,.62)
        for s in range(0,16,2):P.pon('plato',tic(2600 if s%4==0 else 2050),d+s*S16,.20 if s%4 else .32,.35*(-1)**(s//2))
        P.pon('fondo',colchon(ACO[c],16*S16+.3,.5,.3,900+350*c),d,.50+.16*c)
        if c>=1:
            for s in(4,12):P.pon('caja',chasquido(),d+s*S16,.75,.12)
            for s in(0,8,10):P.pon('bombo',bombo(),d+s*S16,.46 if s!=10 else .30)
    P.pon('fx',bum(1.3,90,41),h(4),.62);P.pon('fx',platillo(1.2),h(4),.10)                                                   # "pero sé cómo eres"
    # antes del golpe: redoble que se aprieta, subida y un hueco de silencio
    d=2*16*S16
    for i,s in enumerate(list(range(8,12))+[12,12.5,13,13.5,14,14.33,14.66]):P.pon('caja',chasquido(),d+s*S16,.30+.05*i,(-.2)**(i%2+1));P.pon('bombo',bombo(),d+s*S16,.14+.03*i)
    P.pon('fx',sube(7*S16,260,9500),d+8*S16,.75);P.pon('cenc',cencerro(77,.16),d+12*S16,.40,-.2);P.pon('cenc',cencerro(80,.16),d+13*S16,.50,.2);P.pon('cenc',cencerro(84,.10),d+14*S16,.60,0)
# ---- negro: phonk con cencerro ----
MEL=[[(0,77,1),(1,77,1),(3,84,2),(5,80,1),(6,82,2),(8,80,1),(9,77,1),(11,75,1),(12,77,2),(14,80,1),(15,82,1)],
     [(0,84,1),(1,84,1),(3,89,2),(5,87,1),(6,84,2),(8,82,1),(9,80,1),(11,82,1),(12,80,2),(14,77,1),(15,75,1)],
     [(0,85,2),(2,85,1),(3,84,2),(5,82,1),(6,84,2),(8,87,2),(10,84,1),(11,82,1),(12,80,2),(14,84,1),(15,89,1)]]
BAJ=[[(0,29,5,None),(6,29,3,None),(10,32,2,None),(12,27,3,29)],[(0,25,5,None),(6,25,3,None),(10,27,2,None),(12,28,3,29)],[(0,25,5,None),(6,27,3,None),(10,29,2,None),(12,32,3,36)]]
FON=[(53,56,60,65),(49,56,60,65),(49,53,58,63)]
def negro(P):
    for c in range(3):
        d=h(24+8*c);P.pon('fx',platillo(),d,.44);P.pon('fx',bum(1.3,120,39),d,.55 if c==0 else .38)
        for s in(0,6,10)+((3,) if c%2 else ()):P.pon('bombo',bombo(),d+s*S16,1. if s!=3 else .7)
        for s in(4,12):P.pon('caja',palma(),d+s*S16,1.)
        for s in range(16):
            if s%2==0:P.pon('plato',hat(.030),d+s*S16,.55 if s%4 else .75,.22)
            elif s in(7,11,15):P.pon('plato',hat(.020),d+s*S16,.42,-.25)
        for i in range(6):P.pon('plato',hat(.018),d+([9,13,5][c]+i/3)*S16,.30+.05*i,-.35+.12*i)
        P.pon('plato',hat(.13),d+2*S16,.42,.3)
        for s,n,l in MEL[c]:P.pon('cenc',cencerro(n,l*S16*.95),d+s*S16,1. if s in(0,6,12) else .80,.10*(-1)**s);P.pon('cenc',cencerro(n-12,l*S16*.95),d+s*S16,.45,0)
        for s,n,l,g in BAJ[c]:P.pon('bajo',bajo808(n,l*S16*1.02,g),d+s*S16,1.)
        for f in FON[c]:
            t=t_(16*S16);x=np.stack([sum(((hz(f)*q*t+o)%1*2-1) for q,o in((1.003,.1),(.996,.6),(1.0005,.3))) for _ in(0,1)],1);x[:,1]=np.roll(x[:,1],311);P.pon('fondo',filt(x,180,1100)*np.minimum(1,t/.05)[:,None]*np.clip((16*S16-t)/.06,0,1)[:,None],d,.16)
        if c<2:P.pon('fx',sube(2*S16,400,10000),d+14*S16,.45)
    for i in range(4):P.pon('caja',palma(),h(46)+i*2*S16*.5,.45+.12*i)                                                          # los últimos golpes del carro
# ---- mensaje y foto: la bemol mayor, tranquilo y luego con palmas ----
def cierre(P):
    P.pon('bombo',bombo(),h(48),.9);P.pon('fx',bum(2.2,95,31),h(48),.60);P.pon('fx',platillo(2.0),h(48),.22)
    for a,ns,bj in((48,(61,65,68,72),37),(50,(63,67,70,75),39)):
        for i,n in enumerate(ns):P.pon('fondo',piano(n,2.6),h(a)+i*.026,.62,-.25+.17*i)
        P.pon('bajo',piano(bj,2.4),h(a),.55);P.pon('fondo',colchon([n-12 for n in ns]+list(ns),2*T+.5,.25,.45,1300),h(a),.55)
    for s,n in((49,80),(49.5,84),(51,82),(51.5,87)):P.pon('cenc',cajita(n),h(s),.36,.2)
    P.pon('fx',reversa(platillo(1.0)),h(52)-1.0,.34);P.pon('fx',sube(1*T,500,9000),h(51),.28)
    # la foto de familia: todo en mayor
    P.pon('fx',platillo(2.2),h(52),.46);P.pon('fx',bum(1.4,110,41),h(52),.45);A=[(52,(56,60,63,68,72),32),(54,(56,61,65,68,73),37)]
    for a,ns,bj in A:
        for i,n in enumerate(ns):P.pon('fondo',piano(n,2.2),h(a)+i*.012,.70,-.3+.15*i)
        P.pon('fondo',colchon(ns,2*T+.12,.03,.12,2600),h(a),1.05);P.pon('bajo',bajo808(bj,2*T*.95),h(a),.72)
    for s in range(52*2,56*2):
        k=s-104
        if k%4==0:P.pon('bombo',bombo(),s*S16,.85)
        if k%4==2:P.pon('caja',palma(),s*S16,.72)
        P.pon('plato',hat(.028),s*S16,.50 if k%2==0 else .34,.2)
    for s,n in((0,80),(1,84),(2,87),(3,84),(4,89),(5,87),(6,84)):P.pon('cenc',cencerro(n,S16*.95),h(52)+s*S16,.62,.12*(-1)**s);P.pon('cenc',cajita(n),h(52)+s*S16,.36,-.12*(-1)**s)
    # de vuelta en el papel: la misma cajita del principio, ahora contenta
    for a,ns,bj in((56,(56,60,63,68),44),(58,(55,58,63,67),39),(60,(53,56,61,65),37),(62,(56,60,63,68,72),32)):
        d=2.4 if a<62 else 1.0
        for i,n in enumerate(ns):P.pon('fondo',piano(n,d if a<62 else 2*T),h(a)+i*(.02 if a<62 else .035),.62,-.25+.15*i)
        P.pon('bajo',piano(bj,2.2 if a<62 else 2*T),h(a),.62);P.pon('fondo',colchon(ns,2*T+(.35 if a<62 else -.02),.2,.35,1200),h(a),.55)
    for s,n in((0,80),(3,84),(4,87),(6,84),(8,82),(11,87),(12,85),(14,84)):P.pon('cenc',cajita(n,1.4),h(56)+s*S16 if s<12 else h(56)+s*S16,.48,.2*(-1)**s);P.pon('cenc',pizz(n-12),h(56)+s*S16,.36,-.2*(-1)**s)
    P.pon('cenc',cajita(92,1.2),h(62),.40,.1)
    for s in range(0,12,2):P.pon('plato',tic(2600 if s%4==0 else 2050),h(56)+s*S16,.15 if s%4 else .24,.35*(-1)**(s//2))
def cancion():
    P=Pista(DUR+.5);plano(P);negro(P);cierre(P);b=P.b;n=P.n
    e=uniform_filter1d(maximum_filter1d(np.abs(b['bombo']).max(1),int(.012*SR)),int(.018*SR));t=np.arange(n)/SR;ne=((t>=h(24)-.002)&(t<h(48))).astype(float);ne=uniform_filter1d(ne,int(.004*SR));du=1-(.45+.35*ne)*np.clip(e/.8,0,1);du=du[:,None];ne=ne[:,None]
    cen=b['cenc'];cen=cen+retardo(cen,3*S16,.30,3)*(.30+.25*ne)+eco(cen,1.4)*.34;ca=b['caja']+eco(b['caja'],.7,400,9000)*.28;fo=b['fondo']+eco(b['fondo'],1.8,220,5000)*.30
    # en el papel y en el cierre todo va más abierto; en lo negro manda el bajo
    m=b['bombo']*1.05+b['bajo']*.92*du+ca*.80+b['plato']*.42+cen*(.40*(.35+.65*du)*ne+.62*(1-ne))+fo*(.80*(.25+.75*du)*ne+.62*(1-ne))+b['fx']*(.4+.6*du)
    m=tono(filt(m,28));m/=np.percentile(np.abs(m[int(h(24)*SR):int(h(48)*SR)]),99.7)
    nivel=np.interp(t,[0,h(4)-.01,h(4),h(16),h(23.4),h(23.5),h(24)-.004,h(24),h(48),h(48)+.05,h(52)-.02,h(52),h(56),h(56)+.05,h(64)],[.56,.56,.68,.74,.92,0,0,1,1,.66,.66,.98,.98,.66,.60])[:,None]
    m=m*nivel;k=int(DUR*SR);m=np.tanh(1.15*m)/np.tanh(1.15)*.95;m=m[:k];q=int(.10*SR);m[-q:]*=np.linspace(1,0,q)[:,None]**1.5;return m
if __name__=='__main__':guarda(limita(cancion()*1.1,.93),sys.argv[1])
