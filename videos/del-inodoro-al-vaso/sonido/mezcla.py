# Mezcla completa: voces al frente, música que se va limpiando y un sonido por cada cosa que se ve.
# uso: python3 -B mezcla.py <carpeta de trabajo (musica.npy y voces.npy)> <carpeta con los efectos .wav> <salida.m4a>
# Los efectos sueltos vienen de la biblioteca sin costo de vidIQ y no se guardan en el repositorio; los demás se fabrican aquí.
import sys,os,subprocess,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
AQUI=os.path.dirname(os.path.abspath(__file__));W,SF,SAL=sys.argv[1:4];SR=48000;TOTAL=57.6;N=int(TOTAL*SR);L=N+4*SR;rng=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR;db=lambda x:10**(x/20)
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
NOM=[q[:-4] for q in os.listdir(SF) if q.endswith('.wav')]
with ThreadPoolExecutor(4) as x: E=dict(zip(NOM,x.map(lambda n:lee(f'{SF}/{n}.wav'),NOM)))
for k in E: E[k]=E[k]/(np.abs(E[k]).max()+1e-9)
fx=np.zeros((L,2));am=np.zeros((L,2));cu=np.zeros((L,2))                                   # fx = golpes sueltos, am = ambientes largos, cu = lo que lleva eco de baño
def sos(tipo,f): return butter(2,f,tipo,fs=SR,output='sos')
COLA=[(0,1),(.10,1),(.28,.42),(.60,.13),(1.0,.03),(1.6,0)]                                   # los chapuzones se apagan rápido: si no, queda un «shhh» constante
def pon(a,t0,g,ini=0,fin=None,tono=1,hp=None,lp=None,pan=0,fi=.004,fo=.03,eco=0,env=None,bus=None):
    if isinstance(a,str) and a.startswith('chap') and env is None: env=COLA
    a=(E[a] if isinstance(a,str) else a)[int(ini*SR):None if fin is None else int(fin*SR)].copy()
    if tono!=1: a=np.interp(np.arange(0,len(a)-1,tono),np.arange(len(a)),a)
    if hp: a=sosfilt(sos('high',hp),a)
    if lp: a=sosfilt(sos('low',lp),a)
    n=len(a);f=np.ones(n);k=min(int(fi*SR),n//2);f[:k]=np.linspace(0,1,k);k=min(int(fo*SR),n//2);f[n-k:]*=np.linspace(1,0,k)**1.5
    if env: f*=np.interp(np.arange(n)/SR,*zip(*env))
    a=a*f*db(g);i=int(round(t0*SR))
    if i<0: a=a[-i:];i=0
    a=a[:L-i];s=np.stack([a*np.sqrt((1-pan)/2)*1.414,a*np.sqrt((1+pan)/2)*1.414],1);b=fx if bus is None else bus;b[i:i+len(a)]+=s
    if eco: cu[i:i+len(a)]+=s*eco
def cama(a,t0,t1,g,ini=0,tono=1,fi=.12,fo=.18,**k):                                         # un sonido largo que dura de t0 a t1 (se repite con cruce si no alcanza)
    x=E[a][int(ini*SR):] if isinstance(a,str) else a;n=int((t1-t0)*SR*tono)+SR//10;c=int(.25*SR)
    while len(x)<n: y=x.copy();y[:c]*=np.linspace(0,1,c);z=x.copy();z[-c:]*=np.linspace(1,0,c);x=np.concatenate([z[:-c],z[-c:]+y[:c],y[c:]])
    y=x[:n]
    if k.get('hp'): y=sosfilt(sos('high',k['hp']),y)
    if k.get('lp'): y=sosfilt(sos('low',k['lp']),y)
    pon(x[:n]/(np.sqrt((y**2).mean())+1e-9),t0,g,tono=tono,fi=fi,fo=fo,bus=am,**k)
def ruido(d,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.standard_normal(int(d*SR)))
def norma(a): return a/(np.abs(a).max()+1e-9)
# ---------- sonidos fabricados ----------
def gotita(f,d=.15,sube=.75): t=tt(d);fr=f*(1+sube*(1-np.exp(-t*24)));a=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*22)*np.minimum(t/.003,1);return norma(a+.22*np.sin(4*np.pi*np.cumsum(fr)/SR)*np.exp(-t*34)+.05*ruido(d,2500,7000)*np.exp(-t*90))
def palanca():
    t=tt(.35);a=sum(g*np.sin(2*np.pi*f*t+f)*np.exp(-t*d) for f,g,d in ((143,1.2,38),(610,.6,46),(1130,.7,55),(2370,.5,60),(3910,.35,75)))+.9*ruido(.35,1200,8000)*np.exp(-t*140);b=np.zeros(len(t)+int(.075*SR));b[:len(t)]+=a;b[int(.075*SR):]+=.45*a;return norma(b)
def fiu(d,f0,f1): t=tt(d);u=t/d;fr=f0*(f1/f0)**(u**.8);e=np.sin(np.pi*np.clip(u,0,1))**.6;return norma((np.sin(2*np.pi*np.cumsum(fr*(1+.006*np.sin(38*t)))/SR)+.25*np.sin(4*np.pi*np.cumsum(fr)/SR))*e+.35*sosfilt(sos('low',2400),ruido(d,300,6000))*e)
def barrido(d,lo,hi):                                                                       # aire que pasa rápido
    t=tt(d);u=t/d;a=np.zeros(len(t));R=rng.standard_normal(len(t))
    for k in range(6): c=lo*(hi/lo)**(k/5);a+=sosfilt(butter(2,[c*.8,min(c*1.25,SR/2.2)],'band',fs=SR,output='sos'),R)*np.exp(-((u-(k/5)*.8-.1)/.18)**2)
    return norma(a)
def aprieta(d): t=tt(d);u=t/d;f=320+520*u+60*np.sin(2*np.pi*13*t)+rng.standard_normal(len(t)).cumsum()*.02;s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5+np.sin(2*np.pi*np.cumsum(f)/SR);return norma(sosfilt(butter(2,[500,3200],'band',fs=SR,output='sos'),s)*(.35+.65*np.abs(np.sin(2*np.pi*9*t))**2)*np.minimum(1,u*5)*np.minimum(1,(1-u)*14))
def rueda(d):                                                                               # la bola de boliche rodando por el tubo, cada vez más cerca
    t=tt(d);u=t/d;f=np.cumsum(5+7*u)/SR;r=ruido(d,55,240)*1.4+ruido(d,380,1100)*.55;a=r*(.45+.55*(.5+.5*np.sin(2*np.pi*f))**2);k=np.floor(f).astype(int);g=np.where(np.diff(k,prepend=-1)>0)[0]
    for i in g: q=tt(.05);b=(np.sin(2*np.pi*190*q)+.6*np.sin(2*np.pi*640*q))*np.exp(-q*70)*2.2;m=min(len(b),len(a)-i);a[i:i+m]+=b[:m]
    return norma(a*(.12+.88*u**1.8))
def golpe(): t=tt(.7);return norma(np.sin(2*np.pi*np.cumsum(46+75*np.exp(-t*22))/SR)*np.exp(-t*8)+.55*np.sin(2*np.pi*310*t)*np.exp(-t*26)+.35*np.sin(2*np.pi*505*t+1)*np.exp(-t*34)+.5*ruido(.7,180,1600)*np.exp(-t*38))
def tic(k): t=tt(.045);f=(2650,2150)[k%2];return norma(np.sin(2*np.pi*f*t)*np.exp(-t*190)+.6*np.sin(2*np.pi*f*1.93*t)*np.exp(-t*260)+.8*ruido(.045,2500,9000)*np.exp(-t*520))
def campanita(f,d=1.3): t=tt(d);return norma(sum(g*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,g,k in ((1,1,3.2),(2.0,.42,5),(2.76,.30,7),(4.1,.15,12),(5.4,.10,18)))*np.minimum(t/.0015,1))
def broche(f=1): t=tt(.16);a=sum(g*np.sin(2*np.pi*h*f*t+h)*np.exp(-t*d) for h,g,d in ((1450,.8,60),(2280,1,48),(3420,.7,70),(5210,.4,90)));b=np.zeros(len(t)+int(.045*SR));b[:len(t)]+=a*.6;b[int(.045*SR):]+=a;return norma(b)
def puf(): t=tt(.40);return norma(sosfilt(sos('low',5200),ruido(.40,350,9000))*np.minimum(t/.006,1)*np.exp(-t*11)+.7*np.sin(2*np.pi*np.cumsum(190*np.exp(-t*9)+60)/SR)*np.exp(-t*16))
def panza():                                                                               # la panza de Don Chepe: «grrrr»
    d=.80;t=tt(d);u=t/d;f=62+58*np.sin(np.pi*u)**1.3+6*np.sin(2*np.pi*3.7*t);p=np.cumsum(f)/SR%1;s=(1-p)**3*2-.5;v=.30+.70*(.5+.5*np.sin(2*np.pi*np.cumsum(27-9*u)/SR))**1.6;o=np.zeros(len(t))
    for c,g in ((230,1.0),(430,.9),(760,.55),(1250,.22)): k=c*(1+.35*np.sin(np.pi*u));w=np.exp(-2*np.pi*70/SR);o+=g*sosfilt(butter(2,[c*.72,c*1.75],'band',fs=SR,output='sos'),s*v)
    return norma(np.tanh(1.6*norma(o))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.18))
def tambaleo(d=.36):                                                                       # el vaso vacío dando vueltas en la barra, cada vez más rápido
    a=np.zeros(int((d+.2)*SR));q,p,k=0,.082,0
    while q<d: t=tt(.09);i=int(q*SR);b=(np.sin(2*np.pi*(2720+90*(k%2))*t)+.6*np.sin(2*np.pi*4310*t)+.3*np.sin(2*np.pi*6900*t))*np.exp(-t*62);a[i:i+len(b)]+=b*(1-.72*q/d);q+=p;p*=.80;p=max(p,.018);k+=1
    return norma(a)
def soplo(): t=tt(.62);r=rng.standard_normal(len(t));return norma(sum(g*sosfilt(butter(2,[c*.85,c*1.18],'band',fs=SR,output='sos'),r) for c,g in ((720,1),(1180,.8),(2500,.30)))*np.sin(np.pi*np.clip(t/.62,0,1))**1.3)
def granitos(d,n):                                                                         # arena que cae
    a=ruido(d,2600,9000)*.05
    for _ in range(n): i=int(rng.uniform(0,d-.02)*SR);t=tt(.006);a[i:i+len(t)]+=np.sin(2*np.pi*rng.uniform(1800,5200)*t)*np.exp(-t*700)*rng.uniform(.2,1)
    return norma(a*np.sin(np.pi*np.clip(tt(d)/d,0,1))**.7)
T=json.load(open(AQUI+'/../tiempos.json',encoding='utf8'))
# ---------- 1 · el vaso ----------
pon('cristal',.075,-18,tono=.93,hp=900,pan=.2);pon('chap_rapido',.10,-7,eco=.25);pon('gota2',.15,-12,tono=1.2,eco=.4);pon('cristal2',.12-.2,-19,ini=.17,fin=.95,hp=1200,fo=.3)
for q,p in ((.62,-.4),(1.02,.3),(1.45,.1),(1.83,-.2),(2.22,.25)): pon('gota1',q,-26,tono=1.1+.12*q,pan=p)                                            # gotas que resbalan
pon(gotita(620,.14),2.44,-19,eco=.4);pon(barrido(.42,300,3600),2.84,-10,pan=-.1);pon('fium',2.98,-14,fin=.5)
# ---------- 2 · el inodoro ----------
pon(palanca(),3.44,-7,pan=-.35,eco=.5);pon('flush2',3.34,-8,ini=.17,fin=2.7,fo=.8,eco=.35,env=[(0,1),(.5,1),(.9,.42),(2.5,.2)])
cama('remolino',4.0,7.35,-33,ini=.4,fo=.1,lp=5200);pon('flush1',6.42,-9,ini=3.1,fin=4.45,fo=.25,eco=.3,lp=5200)
for i in range(7): pon('burb_pop',7.02+.062*i,-14+i*.8,tono=1.15-.09*i,fin=.12,eco=.3)                                                                # glu, glu, glu… por el hoyo
# ---------- 3 · la tubería ----------
cama('tubo',7.42,11.95,-31,ini=.3,fi=.05,lp=6000);cama('ola2',7.42,9.2,-32,ini=.5,fi=.1,fo=.7)
F=next(f for f in T['frases'] if f['id']=='agua')['palabras'];n0,n1=F[2][1],F[8][1]+.12                                                                # la cuenta: un tic cada 5 %
for i in range(1,20): u=1-(1-.05*i)**(1/2.2);pon(tic(i),n0+(n1-n0)*u,-25,tono=.8+.02*i)
pon(campanita(2093),10.12,-17,eco=.3);pon(campanita(2637),10.16,-21,eco=.3);pon(rueda(2.25),9.55,-9,lp=2600);pon('chupon',10.70,-11,tono=1.25,pan=.3)
pon('ola',11.95-1.41,-7,ini=.73,fin=2.9,fo=.7)
# ---------- 4 · las peceras ----------
AIRE=[(16.96,17.42),(21.42,22.05),(26.10,26.46),(27.60,27.70),(29.70,31.05),(36.46,36.84),(44.40,45.02)]
x=E['bajo_agua'][int(.2*SR):-SR];b=np.concatenate([x]*6)[:int(33.2*SR)];c=np.arange(len(b))/SR+12.1;e=np.interp(c,[12.1,12.4,44.4,45.2],[0,1,1,0])
for a_,b_ in AIRE: e*=1-.85*np.clip(np.minimum((c-a_)/.10,(b_-c)/.10),0,1)
b=sosfilt(sos('low',1100),b);pon(b/np.sqrt((b**2).mean())*e,12.1,-32,bus=am)
pon('chap_pool',12.13,-6,fin=1.3,fo=.7,lp=7000);pon('hundirse',12.15,-9,fo=.8,lp=2500)
pon('cadena',13.26,-25,tono=.72,lp=3200,pan=.4);pon('mojado2',13.98,-17,tono=1.1,fin=.9,pan=.4)                                                       # el rastrillo sube una toallita
pon('patito',15.58,-13,ini=3.40,fin=3.84,pan=-.5)                                                                                                     # el patito
pon('chupon',16.02,-7,tono=.85);pon('chap_pool',16.16,-3,tono=.80,fin=1.4,fo=.7);pon('burb_sube',16.24,-14,ini=.3,fin=1.0,fo=.3);pon(golpe(),16.55,-2.5);pon('cristal',16.56,-20,tono=.45,lp=4000)
pon(aprieta(.27),16.76,-14,lp=2600);pon('chupon2',16.84,-12,tono=1.1,fin=.26);pon('gota2',17.06,-13);cama('arroyo',17.04,17.42,-26,ini=2.6,fi=.05,fo=.08,hp=500)
pon('chap_charco',17.41,-7,fin=1.4,fo=.8);pon('gota3',17.46,-15,tono=.8,lp=2500)
pon(granitos(1.55,230),19.50,-19,pan=.1)                                                                                                              # la arena se hunde
for q,f,p in ((20.84,.80,-.3),(21.06,1.0,.2),(21.26,1.2,-.1)): pon('burb_una',q-.3,-19,ini=.3,tono=f,pan=p)                                           # la grasa sube
pon(fiu(.34,1250,330),21.62,-15,eco=.4);pon('chap_pool',22.04,-6,tono=1.12,fin=1.3,fo=.7)
cama('burbujas',22.05,26.15,-29,ini=.3,fi=.06,fo=.2);cama('burb_flujo',22.3,26.1,-34,ini=1.0,fi=.2)
pon('burb_pop',22.13,-9,tono=.85);pon('hule',22.12,-19,ini=0,fin=.28,tono=1.2)
for i,p in enumerate((-.5,-.35,.45,.3)):                                                                                                              # ñam, ñam: cada bacteria a su ritmo
    q=23.50+.071*i+[0,.3,.13,.5][i]
    while q<25.86: pon('mordida',q,-21+rng.uniform(-2,1.5),tono=1.45+.13*i+rng.uniform(-.06,.06),pan=p,fin=.22);q+=1/3.6
pon('chap_rapido',26.11,-13,tono=1.2,lp=6000);pon('chap_rapido',26.45,-7,tono=1.05);pon('gota2',26.50,-13,tono=1.05)
pon(barrido(.36,380,5200),27.40,-11);pon('aparece',27.70,-20,tono=1.2)                                                                                # nos hacemos chiquitos
pon(aprieta(.58),28.35,-17,tono=1.0,lp=3000);pon('estira2',28.38,-22,fin=.55,tono=1.15);pon('chupon',28.95,-6,tono=1.35);pon('gota2',28.97,-13,tono=1.2)
pon(barrido(.55,4300,210),29.68,-10);pon(golpe(),30.16,-11,lp=900);pon('gota1',30.08,-17,tono=1.7)                                                    # el cabello se ve gigante
cama('arroyo',30.84,31.06,-25,ini=3.0,fi=.03,fo=.06);pon('chap_charco',31.04,-7,tono=1.1,fin=1.3,fo=.7);pon('gota2',31.09,-13,tono=1.2)
z=tt(5.3);pon(norma(np.sin(2*np.pi*98*z)+.5*np.sin(2*np.pi*196*z)+.35*np.sin(2*np.pi*294*z+1)+.35*ruido(5.3,300,900)),31.15,-27,fi=.3,fo=.3,bus=am)   # la presión empuja
pon('mojado1',32.21,-7);pon('patito',32.20,-14,ini=.16,fin=.36,tono=1.25,pan=-.2);pon('no1',32.24,-16,fin=.42);pon('fium',32.30,-14,tono=1.1,pan=-.4)    # el virus topa con la mano y sale volando
for q,a_ in ((32.78,.30),(32.93,.72)): pon('salero',q,-19,ini=a_,fin=a_+.16,tono=1.5,pan=-.3)                                                         # la pastilla suena
pon('no2',33.96,-17);pon('fium',34.52,-20,tono=.85,pan=-.5);pon('mojado1',34.50,-17,tono=.8,pan=-.3);pon('mojado1',34.72,-18,tono=.9,pan=-.3)
pon(broche(),35.58,-12,pan=.1);pon('cadena',35.62,-24,tono=1.3,fin=.3);pon('siseo',35.96,-19,fo=.4);pon('brillo',36.02,-15);cama('arroyo',36.0,36.45,-27,ini=1.0,fi=.08)
pon('chap_rapido',36.49,-12,tono=1.15);pon('chap_rapido',36.83,-7,tono=1.2);pon('gota2',36.87,-13,tono=1.3)
pon('neon',36.78,-13);z=tt(7.3);pon(norma(np.sin(2*np.pi*120*z)+.5*np.sin(2*np.pi*240*z)+.3*np.sin(2*np.pi*480*z+1)),36.95,-29,fi=.3,fo=.4,bus=am)
pon(broche(1.25),37.27,-9);pon('brillo2',37.33,-15,fin=.5);pon('burb_una',38.12,-19,ini=.3,tono=1.6,pan=-.6);pon(puf(),39.20,-9,pan=-.5);pon('chupon',39.20,-12,tono=1.5,pan=-.5);pon('fium',39.42,-19,tono=1.3,pan=.3)
pon(barrido(.24,480,2600),39.58,-15,pan=-.4);pon(broche(1.5),39.93,-17,pan=-.3)
for i in range(18): pon(tic(i),39.98+i*(1.10/18),-11+.2*i,pan=-.3)                                                                                   # el cronómetro corre hasta 45
pon(campanita(2093,1.6),41.09,-10,pan=-.2);pon('campana',41.09,-19,hp=900,fin=1.0,pan=-.2);pon(barrido(.26,2400,500),41.36,-20,pan=-.5)
pon('escarcha',41.72,-19,ini=.3,fin=1.35,fo=.4,hp=700);pon('brillo2',42.12,-14,fin=.6)
for q,a_ in ((42.96,.30),(43.28,.72),(43.60,1.15),(43.92,1.61)): pon('salero',q,-9,ini=a_,fin=a_+.29,tono=1.05,pan=.15)                               # los minerales
pon('chap_rapido',44.48,-13,tono=1.1);pon(fiu(.36,1500,480),44.56,-16,eco=.3);pon('chap_charco',44.99,-6,tono=1.05,fin=1.3,fo=.7);pon('mojado1',45.05,-11)
# ---------- 5 · bajo la tierra: seis meses ----------
for i,q in enumerate((45.22,45.47,45.95,46.4,46.85)): pon('gota2',q,-20-i*.4,tono=.95-.08*i,lp=2600,eco=.25,pan=(-.4,.3)[i%2])
pon('hoja',45.10,-14,ini=.18,fin=.60)
for i in range(5): pon('rasga',45.70+.262*i,-10,ini=.24+.04*(i%3),fin=.72,tono=1.45+.05*i,pan=.25,fo=.05);pon('fium',45.76+.262*i,-25,tono=1.4,pan=.5)  # se arranca cada hoja
pon('ola',47.52-1.41,-6,ini=.70,fin=2.6,fo=.7)
# ---------- 6 · el vaso: ¡salud! ----------
pon('vaso_llena',47.50,-10,fin=.62,fo=.18);z=tt(.44);pon(norma(sosfilt(butter(2,[300,3000],'band',fs=SR,output='sos'),rng.standard_normal(len(z)))*np.sin(2*np.pi*np.cumsum(260+520*(z/.44)**1.4)/SR)),47.50,-18)
pon('chap_rapido',47.91,-6,eco=.25);pon('gota2',47.96,-12,tono=1.25,eco=.4);pon('cristal2',47.92-.2,-18,ini=.17,fin=.95,hp=1200,fo=.3)
for q,p in ((48.35,-.3),(48.72,.3)): pon('gota1',q,-26,tono=1.3,pan=p)
pon('brindis',49.03,-3,eco=.4);pon('cristal',49.04,-7,tono=1.12,eco=.5);pon('brillo',49.06,-14);pon(barrido(.34,250,950),49.42,-21,pan=.5);pon('cristal',49.76,-20,tono=.9,hp=900,pan=.2)
# ---------- 7 · Don Chepe se la toma ----------
for i,(q,a_,b_) in enumerate(((50.25,.06,.40),(50.70,.42,.78),(51.15,1.02,1.42))): pon('trago',q-.03,-8,ini=a_,fin=b_,tono=.92+.05*i,fo=.06);pon(gotita(205+22*i,.20,.9),q+.05,-12)
pon(soplo(),51.50,-19);pon('gota1',51.62,-22,tono=1.4)
pon(panza(),52.18,-6);pon('burb_flujo',52.30,-14,ini=1.2,fin=1.75,tono=.55,lp=1400)
pon('corre',53.35,-8,ini=.665,fin=1.66,tono=1.45,pan=.3,fo=.2);pon(barrido(.40,900,260),53.42,-13,pan=.5)
pon('cristal',53.54,-3,tono=1.05);pon('desliza',53.52,-19);pon(tambaleo(),53.57,-9);pon('ola2',54.0-1.12,-6,ini=.55,fin=2.6,fo=.8)
# ---------- 8 · otra vez en la taza, y todo vuelve a empezar ----------
pon('chap_pool',54.11,-8,tono=1.25,eco=.4);pon('gota3',54.14,-12,fin=.9,eco=.5);pon('gota1',55.28,-19,tono=.9,eco=.9);cama('remolino2',54.3,56.2,-35,ini=.6,lp=3000);cama('remolino2',56.2,57.25,-28,ini=1.4,fi=.10,fo=.12)
pon(palanca(),56.24,-8,pan=-.35,eco=.5);pon('flush2',56.14,-7,ini=.17,fin=1.5,fo=.4,eco=.35);pon('flush1',56.16,-9,ini=3.1,fin=4.4,fo=.3,eco=.3,lp=5200)
for i in range(6): pon('burb_pop',56.72+.062*i,-13+i*.7,tono=1.15-.09*i,fin=.12,eco=.3)
pon(barrido(.60,240,4200),57.02,-9)
# eco de baño para los golpes, y para la voz cuando está en la taza o en el tubo
q=tt(.75);ir=np.stack([rng.standard_normal(len(q)),rng.standard_normal(len(q))],1)*np.exp(-q*9)[:,None];ir=sosfilt(butter(2,[350,6500],'band',fs=SR,output='sos'),ir,axis=0);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0));eco=lambda s:np.stack([fftconvolve(s[:,i],ir[:,i])[:len(s)] for i in (0,1)],1)
fx+=eco(cu)*.55
v=np.load(W+'/voces.npy').astype(np.float64);v=np.pad(v,(0,L-len(v)));u=lee(AQUI+'/../../motor-v8-por-dentro/sonido/voz/D6.flac');u*=.125/np.sqrt((u[np.abs(u)>.1*np.abs(u).max()]**2).mean());i=int(52.97*SR);v[i:i+len(u)]+=u
v=v+.38*sosfilt(butter(1,[2600,6500],'band',fs=SR,output='sos'),v)                           # un poquito más de claridad para el celular
vo=np.stack([v,v],1);c=np.arange(L)/SR;vo+=eco(vo*(.16*((c>3.85)&(c<7.4))+.30*((c>7.4)&(c<11.95))+.16*(c>54.1))[:,None])
# ---------- la música, que se limpia ----------
m=np.load(W+'/musica.npy').astype(np.float64);mu=m[0]*1.0+m[1]*1.5+m[2]*.92;FC=[260,500,1000,2000,4000,8000,19000]
AB=[(0,19000),(3.85,19000),(4.3,5000),(6.5,4200),(7.3,2600),(7.45,1700),(9.9,3000),(10.1,19000),(10.9,9000),(11.7,3000),(12.1,800),(12.6,1200),(16.0,1400),(17.3,1600),(17.5,1900),(21.9,2300),(22.1,2700),(26.3,3300),(26.5,4200),(30.8,6500),(31.1,8000),(35.9,9000),(36.8,19000),(44.5,19000),(45.05,5000),(46.9,4200),(47.4,9000),(47.9,19000),(53.7,19000),(54.1,1900),(56.2,2700),(57.1,6500),(57.5,19000),(57.6,19000)]
x=np.interp(np.arange(N)/SR,[a for a,_ in AB],[np.log2(b) for _,b in AB]);lf=np.log2(FC)
def filtra(k): return sosfiltfilt(butter(2,FC[k],'low',fs=SR,output='sos'),mu,axis=0) if FC[k]<19000 else mu
with ThreadPoolExecutor(4) as ex: ve=list(ex.map(filtra,range(len(FC))))
mf=np.zeros_like(mu)
for k in range(len(FC)): mf+=ve[k]*np.interp(x,lf,np.eye(len(FC))[k])[:,None]
mf*=db(np.interp(x,[8,9,10,11,12,13,14.2],[6.5,5.5,4,2.5,1.2,.4,0]))[:,None]
# ---------- se agachan cuando alguien habla ----------
h=480;ev=np.sqrt(np.convolve(v[:N]**2,np.ones(2400)/2400,'same'))[::h];hab=np.clip((20*np.log10(ev+1e-9)+44)/14,0,1);g=np.zeros(len(hab));y=0
for i in range(len(hab)): y+=(hab[min(i+4,len(hab)-1)]-y)*(.35 if hab[min(i+4,len(hab)-1)]>y else .055);g[i]=y       # entra 40 ms antes y sale despacio
hb=np.interp(np.arange(N),np.arange(len(g))*h,g);du=np.ones(N)
for q in (.10,12.13,16.17,16.55,17.42,22.05,26.46,28.95,31.05,32.22,36.84,41.10,45.0,47.92,49.05,54.12): i=int(q*SR);n=min(int(.30*SR),N-i);du[i:i+n]*=1-.38*np.exp(-np.arange(n)/SR/.11)
q=np.arange(N)/SR
for a_,b_,p in ((11.5,12.1,.5),(47.1,47.6,.45),(53.8,54.15,.7),(52.15,52.95,.55)): du*=1-p*np.clip(np.minimum((q-a_)/.12,(b_-q)/.08),0,1)
mf*=(du*db(-9.5*hb))[:,None];mf[:144]*=np.linspace(0,1,144)[:,None];mf[-480:]*=np.linspace(1,0,480)[:,None]
def vuelta(a): a=a.copy();a[:4*SR]+=a[N:N+4*SR];return a[:N]                               # las colas del final suenan al principio: el video da la vuelta sin corte
G=dict(voz=float(os.environ.get('VOZ','0')),mus=float(os.environ.get('MUS','-2')),fx=float(os.environ.get('FX','-2.5')),am=float(os.environ.get('AM','0')))
V_=vuelta(vo)*db(G['voz']);F_=vuelta(fx)*(db(G['fx']-4.0*hb))[:,None];A_=vuelta(am)*(db(G['am']-6.0*hb))[:,None];M_=mf*db(G['mus']);s=V_+F_+A_+M_
rm=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9);on=hb>.8
print('cuando hablan: voz %.1f · música %.1f · efectos %.1f · ambiente %.1f'%tuple(rm(a[on]) for a in (V_,M_,F_,A_)));print('callados:      música %.1f · efectos %.1f · ambiente %.1f'%tuple(rm(a[hb<.15]) for a in (M_,F_,A_)))
if os.environ.get('VER'):
    for f in T['frases']: i,j=int(f['palabras'][0][1]*SR),int(f['fin']*SR);print(f"{f['id']:8s} voz {rm(V_[i:j]):6.1f}  lo demás {rm((F_+A_+M_)[i:j]):6.1f}  (música {rm(M_[i:j]):6.1f}, efectos {rm(F_[i:j]):6.1f})")
if os.environ.get('GUARDA'): np.save(W+'/fx.npy',np.stack([F_.mean(1),A_.mean(1),V_.mean(1),M_.mean(1)]).astype(np.float32))
if os.environ.get('TABLA'):                                                                   # nivel de cada cosa, segundo por segundo
    for k in range(int(TOTAL)+1): i,j=k*SR,min(N,(k+1)*SR);print('%2d s  voz %6.1f  música %6.1f  efectos %6.1f  ambiente %6.1f'%(k,*(max(-90,rm(a[i:j])) for a in (V_,M_,F_,A_))))
os.makedirs(os.path.dirname(os.path.abspath(SAL)),exist_ok=True);(s*.5).astype(np.float32).tofile(W+'/m.f32')
R=['-f','f32le','-ac','2','-ar',str(SR),'-i',W+'/m.f32'];q=subprocess.run(['ffmpeg','-nostdin','-hide_banner',*R,'-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(q[q.rindex('{'):q.rindex('}')+1]);g=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*R,'-af',f'volume={g}dB,alimiter=limit=0.84:attack=2:release=60:level=false','-c:a','aac','-b:a','224k',SAL],check=True)
q=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',SAL,'-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(q[q.rindex('{'):q.rindex('}')+1]);print('queda en',j['input_i'],'LUFS, pico',j['input_tp'],'dB, variación',j['input_lra'],'subió',round(g,1))
