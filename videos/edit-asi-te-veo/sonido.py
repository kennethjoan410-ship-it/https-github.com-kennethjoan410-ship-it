#!/usr/bin/env python3
"""Sonido del edit «Así funcionas tú por dentro»: la música propia + un efecto por cada cosa que se ve (lápiz, sello, gorra, foco, motor, botón, cajas, celular, brincos, carro, cámara, cinta, firma).
uso: python3 sonido.py <musica.wav> <salida.wav> [--solo-efectos]"""
import sys,os,wave,importlib.util,numpy as np
from scipy.ndimage import maximum_filter1d,uniform_filter1d
AQUI=os.path.dirname(os.path.abspath(__file__))
_s=importlib.util.spec_from_file_location('sonido_carro',AQUI+'/../edit-chepe-y-lupe/sonido.py');E=importlib.util.module_from_spec(_s);_s.loader.exec_module(E)
from numpy import pi
SR=48000;T=.35694;DUR=64*T;N=int(DUR*SR);h=lambda n:n*T;rng=np.random.default_rng(71);E.rng=rng
pon,banda,bordes,barrido,tin,bum,paso,motor,eco,limita=E.pon,E.banda,E.bordes,E.barrido,E.tin,E.bum,E.paso,E.motor,E.eco,E.limita
_c={}
def b(n,a=0,z=None):
    """un sonido del banco, recortado y con la misma fuerza de pico"""
    if (n,a,z) not in _c:x=E.lee(E.BANCO+n+'.wav',a,z);_c[n,a,z]=bordes(x/np.abs(x).max(),.0015,.012)
    return _c[n,a,z]
t_=lambda d:np.arange(int(d*SR))/SR
def raspa(d,perfil,claro=1.):
    """lápiz sobre papel: ruido con grano que suena más donde la mano va más rápido"""
    n=int(d*SR);r=rng.standard_normal(n);x=banda(r,1500*claro,min(7600*claro,20000))+.55*banda(r,420,1300);g=uniform_filter1d(rng.standard_normal(n),70);g=np.clip(.55+.42*g/g.std(),.05,1.7);p=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(perfil)),perfil);x=x*g*p;return bordes(x/np.abs(x).max(),.003,.008)
def apunte(m,t,letras,g=.17,pan=0.):
    """la línea y luego la letra manuscrita, igual que en el dibujo"""
    pon(m,raspa(.13,[.2,1,.9,.3]),t,g*1.1,pan);n=max(3,int(letras*.62));d=.285/n
    for i in range(n):pon(m,raspa(d*rng.uniform(.55,.9),[.3,1,.4],rng.uniform(.85,1.2)),t+.075+i*d,g*rng.uniform(.6,1.),pan+.05*(i/n))
def sello(g=1.):
    t=t_(.22);r=rng.standard_normal(len(t));return (np.sin(2*pi*np.cumsum(62+130*np.exp(-t/.014))/SR)*np.exp(-t/.050)*.95+banda(r,700,5200)*np.exp(-t/.012)*.34+banda(r,250,900)*np.exp(-t/.035)*.30)*g
def corcho():
    t=t_(.14);f=330+1150*(1-np.exp(-t/.030));return np.sin(2*pi*np.cumsum(f)/SR)*np.exp(-t/.030)+banda(rng.standard_normal(len(t)),1500,8000)*np.exp(-t/.004)*.5
def pip(f,d=.06,g=1.):
    t=t_(d);return (np.sin(2*pi*f*t)+.35*np.sin(2*pi*2*f*t)*np.exp(-t/.012)+.18*np.sin(2*pi*4.1*f*t)*np.exp(-t/.006))*np.exp(-t/(d*.32))*np.minimum(1,t/.001)*np.clip((d-t)/.006,0,1)*g
def cinta(d=.13):
    t=t_(d);r=banda(rng.standard_normal(len(t)),1800,9500);a=((t*(150+260*t/d))%1)**2.2;x=r*(.25+a)*np.interp(t,[0,.02,d*.85,d],[0,1,.9,0]);x[-300:]+=banda(rng.standard_normal(300),1000,9000)*1.2;return x/np.abs(x).max()
def ruge(x,k=.75):
    """le suma al motor la parte áspera del medio, que es la que sí se oye en la bocina de un celular"""
    y=banda(x,420,3400);y=np.tanh(3.2*y/(np.abs(y).max()+1e-9));return x+k*banda(y,380,5200)*(np.abs(x)>1e-5)
hz=lambda n:440*2**((n-69)/12);PENTA=[65,68,70,72,75,77,80,82,84,87,89,92,94,96,99,101]
TOQUES=[16.5,17,17.5,17.75,18,18.25]
def aire(m,t1,d=.20,g=.30,p0=-.4,p1=.4,lo=350,hi=6200,pico=.88):x=barrido(d,lo,hi,pico);pon(m,x*np.array([1,1]),t1-d*pico,g,0)
def papel_(m):
    # hoja 1: círculo a lápiz, tachones con plumón, sello y escaneo
    pon(m,b('papel_aire'),0,.20,-.2);pon(m,raspa(1.1*T,[.3,.8,1,.7,.95,1,.8,.4]),h(1.0),.32,-.1)
    for a,d in((3.0,.42),(3.4,.40)):pon(m,paso(raspa(d*T,[.6,1,1,.9,1,.7],.62),-.5,.5),h(a),.42)
    pon(m,sello(),h(4),.62);n=int(1.25*T*SR);t=np.arange(n)/SR;u=t/t[-1];sc=np.sin(2*pi*np.cumsum(1250*(.30)**u)/SR)*(.6+.4*np.sin(2*pi*31*t))*np.interp(u,[0,.06,.85,1],[0,1,.8,0]);pon(m,bordes(sc+.5*banda(rng.standard_normal(n),2500,7000)*np.interp(u,[0,.1,.9,1],[0,.3,.2,0])),h(4.25),.060)
    for a,l,p in((4.6,5,-.5),(5.0,5,-.5),(5.4,13,.5)):apunte(m,h(a),l,pan=p)
    # hoja 2: la gorra salta, salen las 21 preguntas, se prende el foco y giran los engranes
    aire(m,h(8));pon(m,sello(.6),h(8),.40);pon(m,sello(),h(8.12),.34);pon(m,corcho(),h(8.6),.50,0);pon(m,b('resorte'),h(8.62),.10,.1)
    for i in range(21):pon(m,pip(hz(72+i*.95),.045),h(8.5+i*.075),.115,-.45 if i%2 else .45)
    pon(m,b('enciende'),h(9.0),.30,.05);pon(m,E.zumbido(.09),h(9.0),.12);pon(m,b('luz',0,.10),h(9.3),.22,.05);n=int(2.6*T*SR);t=np.arange(n)/SR;zu=sum(np.sin(2*pi*120*k*t+k)/k**1.2 for k in(1,2,3,5,8))*np.interp(t,[0,.05,t[-1]-.1,t[-1]],[0,1,1,0]);pon(m,zu,h(9.3),.018)
    for i in range(18):pon(m,tin(2900 if i%2 else 2350,.05),h(8.7)+i*.066,.045,-.2)
    for a,l,p in((9.0,19,.55),(9.4,21,.5),(9.8,17,-.55)):apunte(m,h(a),l,pan=p)
    pon(m,b('risita'),h(9.95),.26,.45)                                                             # el ruido normal: «ajajaj»
    # hoja 3: el motor arranca; sigue de fondo y al final se revoluciona
    aire(m,h(12));pon(m,sello(.6),h(12),.42);pon(m,sello(),h(12.12),.34)
    pon(m,bordes(ruge(motor([(0,12),(.10,34),(.40,20),(1.43,22),(2.5,23),(3.21,34),(3.57,62),(3.93,160),(4.10,250)],[(0,0),(.04,1.),(.45,.96),(1.38,.94),(1.50,.50),(2.45,.44),(2.60,.50),(3.21,.56),(3.57,.76),(4.03,1.),(4.10,0)])),.004,.03),h(12),.44)
    for a,l,p in((12.6,15,-.6),(13.1,18,.5),(13.6,16,.55)):apunte(m,h(a),l,pan=p)
    # hoja 4: seis veces «haslo»
    aire(m,h(16));pon(m,sello(.6),h(16),.40);pon(m,sello(),h(16.1),.30)
    for i,a in enumerate(TOQUES):pon(m,b('boton'),h(a),.62,.05);pon(m,pip(hz([65,68,72,75,77,80][i]+12),.16),h(a),.20,.05);pon(m,bum(150,85,.10),h(a),.30)
    for a,l,p in((16.5,20,.55),(17.2,18,.55)):apunte(m,h(a),l,.14,p)
    # hoja 5: todo el plano, el resultado y el temblor
    aire(m,h(18.95),.22,.32,hi=5200,pico=.5);pon(m,sello(),h(19.25),.46);pon(m,b('lampara'),h(19.75),.24,.5)
    for i,(a,l) in enumerate(((19.4,12),(19.7,21),(20.0,18),(20.3,10),(20.6,9),(20.9,15))):apunte(m,h(a),l,.12,-.6 if i<3 else .6)
    pon(m,raspa(1.15*T,[.7,1,.2,1,.2,1,.9,.3],.9),h(19.62),.16);pon(m,sello(),h(21),.72);pon(m,sello(),h(22),.56)
    n=int(1.5*T*SR);t=np.arange(n)/SR;q=banda(rng.standard_normal((n,2)),700,6500)*(.30+.70*np.abs(np.sin(173*t/2)))[:,None]*(np.linspace(0,1,n)**1.6)[:,None];pon(m,bordes(q/np.abs(q).max(),.004,.02),h(22),.42);aire(m,h(23.93),.30,.40,lo=200,hi=8500,pico=.95)
def negro_(m):
    # VENDES: caen las fotos, se van volando y aterrizan las cajas con sus carritos
    pon(m,bum(150,36,1.2),h(24),.52);pon(m,b('golpe_bajo'),h(24),.40);pon(m,b('papel_aire'),h(24),.60,-.2);aire(m,h(26),.16,.30);pon(m,b('papel_aire'),h(26),.62,.25);pon(m,b('golpe_seco'),h(26),.34,.25)
    x=barrido(.17,400,6000,.8);pon(m,x*np.array([1.2,.2]),h(28)-.13,.34);pon(m,x*np.array([.2,1.2]),h(28)-.13,.34)
    for a,p in((0,-.45),(.055,.45)):pon(m,b('impacto_cajon',1.555,1.95),h(28)+a,.55,p)
    pon(m,tin(2100,.7)+tin(3170,.7)*.6,h(30),.075,.2);pon(m,b('brillo'),h(30)+.01,.20,0);aire(m,h(31.97),.20,.34)
    # CREAS: 16 videos pasan con el dedo; salen Don Chepe, Lupe y Canelo
    pon(m,b('golpe_bajo'),h(32),.30)
    for i,g in enumerate([32+.5*i for i in range(8)]+[36+.25*i for i in range(8)]):y=barrido(.060 if i<8 else .045,1400,6500,.35);pon(m,y,h(g)-.006,.27 if i<8 else .20,0);pon(m,pip(hz(PENTA[i]+7),.075 if i<8 else .060),h(g)+.018,.20,.25*(-1)**i)
    for a,p,g in((34,-.6,1.),(36,.6,.95),(38,0,.7)):pon(m,b('resorte_c' if a==38 else 'resorte'),h(a)-.235,.34*g,p*.5);pon(m,bum(180,64,.20),h(a),.52*g,p);pon(m,b('golpe_seco'),h(a),.36*g,p)
    pon(m,bordes(E.lee(E.BANCO+'perro2.wav',.025,.33)),h(38)+.05,1.5,.05);pon(m,bordes(E.lee(E.BANCO+'perro2.wav',1.13,1.33)),h(39)+.02,1.45,.05);aire(m,h(39.97),.20,.34)
    # SUEÑAS: carrito de juguete en la mano, brinca al piso, crece y es un carro de verdad
    pon(m,b('golpe_bajo'),h(40),.26);pon(m,b('motorcito'),h(40.35),.46,.35);pon(m,b('motorcito',0,.45),h(41.1),.38,.35);pon(m,b('resorte_c'),h(41.75),.38,.35);pon(m,bum(210,90,.12),h(42.25),.44,.35);pon(m,b('golpe_seco'),h(42.25),.36,.35)
    pon(m,bordes(ruge(motor([(0,60),(.07,95),(.26,190),(.34,180),(.66,92)],[(0,0),(.03,.7),(.26,.9),(.40,.5),(.66,0)]))),h(43.85),.30,.25);pon(m,bum(140,48,.6),h(44),.42)
    pon(m,bordes(ruge(motor([(0,64),(.09,90),(.30,300),(.42,322),(.62,190),(.80,120),(.88,110)],[(0,0),(.04,.6),(.30,1),(.42,1),(.66,.62),(.88,0)])),.004,.05),h(45.75),.46);pon(m,bum(150,38,1.1),h(46),.55);pon(m,b('enciende'),h(46),.34);pon(m,tin(2500,.8),h(46)+.02,.07,-.4)
def cierre_(m):
    # el mensaje: puntitos, globo, teclas
    pon(m,b('globo'),h(48.45),.34,.45)
    for i in range(4):pon(m,pip(620+90*(i%3),.05),h(48.62)+i*.052,.050,.45)
    pon(m,b('burbuja'),h(49.25),.42,.2);k=[.17,.34,.54,.69,.85,1.02,1.20,1.32]
    for i in range(9):a=k[i%8];pon(m,b('teclado',a-.008,a+.055),h(49.40)+i*.034,.20*rng.uniform(.7,1.),.1+.05*i)
    pon(m,bum(95,44,.9),h(50.5),.34);pon(m,b('brillo2'),h(50.5),.13)
    # la foto: todos posan, Canelo ladra, clic
    pon(m,bum(150,36,1.3),h(52),.50);pon(m,b('golpe_bajo'),h(52),.30);pon(m,bordes(E.lee(E.BANCO+'perro2.wav',1.13,1.33)),h(53.5),1.5,-.25);pon(m,b('camara'),h(55)-.045,1.0,0);pon(m,tin(4900,.6),h(55)+.02,.035)
    aire(m,h(55.97),.16,.34);pon(m,b('papel_aire'),h(56),.52,-.3);pon(m,sello(),h(56),.62,-.2)
    for a,p in((56.35,-.6),(56.7,.0)):pon(m,cinta(),h(a)-.02,.24,p);pon(m,bum(230,120,.05),h(a)+.11,.20,p)
    pon(m,sello(),h(57),.66);pon(m,sello(),h(59),.66)
    # la firma: cada trazo suena lo que dura en la pantalla
    L=np.array([.73,14.6,11.6,8.3,8.5]);d=1.9*T*L/L.sum();a=h(60.4)
    for i,q in enumerate(d):pon(m,raspa(max(q,.03),[.4,1,.55,1,.6,.95,.5] if i else [.6,1,.5],.95),a,.44 if i<4 else .50,.1+.08*i);a+=q
    apunte(m,h(61.6),20,.17,-.6)
def efectos():
    p,n,c=np.zeros((N,2)),np.zeros((N,2)),np.zeros((N,2));papel_(p);negro_(n);cierre_(c)
    for x,s,g in((p,.30,.16),(n,.9,.15),(c,.8,.16)):
        i=np.abs(x).max(1).nonzero()[0]
        if len(i):e=eco(x,s)[:N];x+=e*g
    return p*1.0+n+c
if __name__=='__main__':
    ent,sal=sys.argv[1],sys.argv[2];fx=efectos();c=E.lee(ent)[:N];c=np.pad(c,((0,N-len(c)),(0,0)));t=np.arange(N)/SR
    # la música baja un poquito solo cuando suena un efecto fuerte
    e=np.sqrt(uniform_filter1d((fx**2).mean(1),int(.03*SR))+1e-12);baja=1-.24*np.clip(uniform_filter1d(maximum_filter1d(e,int(.04*SR)),int(.05*SR))/.16,0,1);mu=c*(0 if '--solo-efectos' in sys.argv else .76)*baja[:,None]
    m=limita((mu+fx)*1.12);n=int(.10*SR);m[-n:]*=np.linspace(1,0,n)[:,None]
    w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes());w.close()
    q=lambda x,a,z:20*np.log10(np.sqrt((x[int(h(a)*SR):int(h(z)*SR)]**2).mean())+1e-6)
    print('medio tiempo: música / efectos / mezcla (dB)');print(' '.join(f'h{a}: {q(c*.76,a,a+2):.0f}/{q(fx,a,a+2):.0f}/{q(m,a,a+2):.0f}' for a in range(0,64,2)))
