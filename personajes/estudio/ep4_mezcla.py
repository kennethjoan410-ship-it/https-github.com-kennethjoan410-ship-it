# Mezcla del episodio 4 completo: voces + música original + un sonido para cada cosa que se ve, en su segundo exacto.
# uso: python3 -B personajes/estudio/ep4_mezcla.py <carpeta de trabajo> [salida.m4a]
#   lee voz/L01.wav … L16.wav · music2/{ritmo,armonia,melodia}.mid (de ep4_musica.py) · sfx/, sfx2/, sfx3/, sfx4/ y el banco de motor/
#   y los tiempos de videos/bostezo-por-dentro/tiempos.json; deja mix/premaster.wav y el audio final a -14 LUFS
import numpy as np,subprocess,json,sys,os
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter
AQUI=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(os.path.dirname(AQUI));B=os.path.abspath(sys.argv[1]);SAL=sys.argv[2] if len(sys.argv)>2 else REPO+'/videos/bostezo-por-dentro/assets/audio.m4a'
J=json.load(open(REPO+'/videos/bostezo-por-dentro/tiempos.json'));C=J['cortes'];D=J['dur'];SR=48000;N=int(round(D*SR));T=np.arange(N)/SR;VOZ=-19.0   # la voz activa manda: todo lo demás se mide contra ella
os.makedirs(B+'/mix',exist_ok=True);os.makedirs(os.path.dirname(SAL),exist_ok=True)
# ---------- herramientas ----------
def ff(args,x=None,ch=1): r=subprocess.run(['ffmpeg','-loglevel','error']+(['-f','f32le','-ar',str(SR),'-ac','1','-i','-'] if x is not None else [])+args+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],input=None if x is None else np.ascontiguousarray(x,np.float32).tobytes(),capture_output=True,check=True).stdout;a=np.frombuffer(r,np.float32).astype(np.float64);return a.reshape(-1,ch) if ch>1 else a
def busca(n):
    for p in (f'{B}/sfx/{n}.wav',f'{B}/sfx2/{n}.wav',f'{B}/sfx3/{n}/{n}.wav',f'{B}/sfx4/{n}/{n}.wav',f'{REPO}/motor/public/reel/banco/sfx/{n}.wav'):
        if os.path.exists(p): return p
    raise FileNotFoundError(n)
MEM={}
def son(n):
    if n not in MEM: MEM[n]=ff(['-i',busca(n)])
    return MEM[n]
def filt(a,lo=None,hi=None,o=2):
    if lo: a=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),a,axis=0)
    if hi: a=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),a,axis=0)
    return a
def oido(a): return lfilter([1,-2,1],[1,-1.99004745483398,0.99007225036621],lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,0.73248077421585],a,axis=0),axis=0)   # como lo oye la gente (norma de volumen)
def media(x,k): c=np.concatenate([[0.0],np.cumsum(x)]);n=len(x);a=np.arange(n)-(k-1)//2;return (c[np.clip(a+k,0,n)]-c[np.clip(a,0,n)])/k
def fuerza(a,v=0.05):
    k=max(1,min(int(v*SR),len(a)));c=np.concatenate([[0.0],np.cumsum(oido(a)**2)]);return 10*np.log10((c[k:]-c[:-k]).max()/k+1e-12)
db=lambda x:10**(x/20);ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));rng=np.random.default_rng(4)
def orilla(a,fi=0.004,fo=0.03):
    a=np.array(a,np.float64);i=min(len(a),int(fi*SR));o=min(len(a),int(fo*SR))
    if i: a[:i]*=np.linspace(0,1,i)
    if o: a[-o:]*=np.linspace(1,0,o)**1.5
    return a
def vel(a,r): return a if abs(r-1)<1e-3 else np.interp(np.arange(0,len(a)-1,r),np.arange(len(a)),a)
FX=np.zeros((N,2));LARGO=np.zeros((N,2));LOG=[]
def suma(bus,a,t,g,pan):
    i=int(round(t*SR))
    if i<0: a=a[-i:];i=0
    a=a[:max(0,N-i)]
    if not len(a): return
    p=np.interp(np.linspace(0,1,len(a)),np.linspace(0,1,len(pan)),pan) if np.ndim(pan) else pan
    bus[i:i+len(a),0]+=a*g*np.cos((p+1)*np.pi/4)*1.414;bus[i:i+len(a),1]+=a*g*np.sin((p+1)*np.pi/4)*1.414
def ev(t,n,nivel,pan=0.0,a=0.0,b=None,r=1.0,fi=0.003,fo=0.05,lo=None,hi=None,pico=False,bus=None,rev=False):
    """n: nombre del sonido o el sonido mismo · nivel: dB respecto a la voz · a,b: pedazo en segundos · r: velocidad (sube el tono) · se alinea el ARRANQUE del sonido con t (o su punto más fuerte con pico=True)"""
    x=son(n) if isinstance(n,str) else n;x=x[int(a*SR):int(b*SR) if b else None]
    if rev: x=x[::-1]
    x=vel(x,r)
    if lo or hi: x=filt(x,lo,hi)
    e=np.sqrt(media(x**2,240));i=int(e.argmax()) if pico else int(np.argmax(e>e.max()*0.12))
    if not pico: i=max(0,i-60);x=x[i:];i=0
    x=orilla(x,fi,fo);suma(FX if bus is None else bus,x,t-i/SR,db(VOZ+nivel-fuerza(x)),pan);LOG.append((t,n if isinstance(n,str) else 'hecho',nivel))
def capa(t0,t1,x,nivel,pan=0.0,fi=0.15,fo=0.25):   # sonidos largos (aire, pájaros, burbujas): el nivel es el promedio
    n=int((t1-t0)*SR);x=np.tile(x,int(np.ceil(n/len(x))))[:n] if len(x)<n else x[:n];x=orilla(x,fi,fo);suma(LARGO,x,t0,db(VOZ+nivel-10*np.log10((oido(x)**2).mean()+1e-12)),pan)
def lazo(n,seg,cruce=0.4,a=0.0,b=None):
    x=son(n)[int(a*SR):int(b*SR) if b else None];k=int(cruce*SR);out=np.zeros(int(seg*SR)+len(x));i=0
    while i<seg*SR: w=x.copy();w[:k]*=np.linspace(0,1,k);w[-k:]*=np.linspace(1,0,k);out[i:i+len(w)]+=w;i+=len(w)-k
    return out[k:k+int(seg*SR)]
def ruido(seg,lo,hi,o=2): return filt(rng.standard_normal(int(seg*SR)),lo,hi,o)
def loza(f=2350,seg=0.35,s=0):   # platito que choca: varios tonos que no son armónicos y se apagan rápido
    t=np.arange(int(seg*SR))/SR;q=np.random.default_rng(s);return sum(a*np.sin(2*np.pi*f*m*q.uniform(.985,1.015)*t+q.uniform(0,6))*np.exp(-t/(d*q.uniform(.8,1.2))) for m,a,d in((1,1,.075),(1.58,.7,.055),(2.29,.55,.040),(3.05,.35,.028),(4.2,.2,.018)))+0.25*filt(q.standard_normal(len(t)),3000)*np.exp(-t/0.004)
# ---------- voces ----------
def voz(l):
    a=ff(['-i',f"{B}/voz/L{l['id'][-2:]}.wav",'-af','highpass=f=75']);k=480;e=10*np.log10(media(a**2,1920)[::k]+1e-12);act=e>e.max()-26;a=a*db(VOZ-10*np.log10(np.mean(10**(e[act]/10))));g=np.zeros(len(a))
    for w,t0,t1 in l['w']:   # las palabras flojitas suben hasta 4 dB; las muy fuertes bajan hasta 2.5
        i,j=int((t0-l['s'])*SR),int((t1-l['s'])*SR);s=a[max(i,0):j]
        if len(s)<960: continue
        q=media(s**2,960)[::240];n=10*np.log10(np.mean(np.sort(q)[len(q)//3:])+1e-12);g[max(i-480,0):j+480]=np.clip((VOZ+1-n)*0.7,-2.5,4)
    a=a*db(media(g,2880));m=ff(['-af','acompressor=threshold=-24dB:ratio=2.5:attack=6:release=110:makeup=1.6,equalizer=f=3200:t=q:w=1.2:g=1.5,alimiter=limit=0.80:level=false'],a);e=10*np.log10(media(m**2,1920)[::k]+1e-12);return m*db(VOZ-10*np.log10(np.mean(10**(e[e>e.max()-26]/10))))
VO=np.zeros(N);PAN={'lupe':0.05,'chepe':-0.05}
with ThreadPoolExecutor(4) as ex: V=list(ex.map(voz,J['lineas']))
VV=np.zeros((N,2))
for l,a in zip(J['lineas'],V): suma(VV,a,l['s'],1.0,PAN[l['q']]);i=int(l['s']*SR);a=a[:N-i];VO[i:i+len(a)]+=a
# ---------- bostezos de todos, hechos con los bostezos ya grabados ----------
FU={'chepe':ff(['-i',f'{B}/voz/L02.wav'])[int(2.08*SR):int(3.62*SR)],'lupe':ff(['-i',f'{B}/voz/L15.wav'])[int(3.12*SR):int(4.52*SR)]}
def bz(q,semi,tempo=1.0): return orilla(ff(['-af',f'rubberband=pitch={2**(semi/12):.4f}:tempo={tempo}'],FU[q]),0.06,0.18)
PEDI=[('chepe',3,1.1),('lupe',-2,1.0),('chepe',6,1.15),('lupe',2,1.1),('lupe',5,1.2),('chepe',-2,.95),('lupe',-4,1.0),('chepe',0,1.05),('lupe',9,1.25),('lupe',7,1.15),('chepe',8,1.2),('chepe',0,.62),('chepe',0,1.55)]
with ThreadPoolExecutor(4) as ex: BZ=list(ex.map(lambda p:bz(*p),PEDI))
# ---------- ambiente ----------
pa=filt(lazo('pajaros',9.0),1300)
for a,b,q in((0,C['e'],-31),(C['g'],C['m'],-33),(C['o'],C['p'],-32),(C['p'],C['q'],-25),(C['s'],C['t'],-32),(C['v'],C['x'],-33)): capa(a,b,np.roll(pa,int(a*7919)%len(pa)) if b-a<=9 else lazo('pajaros',b-a+.5),q,-0.45)
ja=filt(lazo('jadeo',4.0,0.15),300)
for a,b,q,p in((0.3,3.2,-24,-.6),(7.4,8.6,-26,-.6),(8.7,10.2,-24,.4),(14.7,16.0,-27,-.5),(28.35,29.35,-20,0)): capa(a,b,ja,q,p)
# ---------- 0–10.28 · el reto y don Chepe pierde ----------
def puntos(b,pan=0.62):   # el contador: un golpecito por cada bostezo, cada vez más agudo, y campanita al final
    n,d=b.get('n',1),b.get('dura',0)
    for k in range(n): ev(b['t']+k*d/n,'popito',-10 if n==1 else -17+3*k/n,pan,r=1.0+(0.55*k/max(n-1,1) if n>1 else 0),fo=0.08)
    ev(b['t']+(n-1)*d/n+0.02,'ding',-12,pan,r=1.0 if n==1 else 1.26,fo=0.2)
for b in J['cuenta']: puntos(b)
ev(0.36,'desliza2',-25,0,pico=True);ev(0.66,'pop',-18,0)
te=filt(son('tela'),700,8000);t2=filt(son('tela2'),600,8000)
def ropa(t,d,q,pan=0.0,desde=3.0): ev(t,te,q,pan,desde,desde+d,fi=d*0.35,fo=d*0.45)
ropa(1.0,.40,-20,-.1,4.6);ropa(1.95,.45,-19,.1,5.2)
ropa(4.62,.95,-13,-.1,6.0);ropa(6.55,.7,-15,.1,7.2)                              # se estira y baja los brazos
ev(5.95,'pop',-10,-.35,r=.8);ev(5.97,'boton',-14,-.35)                             # su carita cae en la barra
ev(7.20,'resorte',-12,.1,fo=.15);ropa(7.25,.30,-15,.1,2.2);ropa(8.45,.25,-19,.1,4.0)
def sello(t):
    n=int(.22*SR);u=np.arange(n)/SR;ev(t+.035,np.sin(2*np.pi*(62*u+38*.05*(1-np.exp(-u/.05))))*np.exp(-u/.075),-5,0,hi=400,fi=.001);ev(t+.03,'sello',-6,0,0,.13,fo=.06);ev(t+.03,'golpe_seco',-9,0,fo=.12)
ev(9.50,'whoosh_mid',-15,0,pico=True,b=None);sello(9.54)
def cortina(t,q=-11): ev(t,'barrido',q,[-.5,.5],pico=True,fi=.05,fo=.15)              # el círculo de color que se cierra y se abre
for k,q in(('e',-13),('o',-12),('q',-13),('t',-12),('v',-12)): cortina(C[k],q)
def letrero(a,b,q=-14): ev(a+.10,'desliza2',q-2,[-.7,0],pico=True);ev(a+.22,'golpe_seco',q,0,fo=.15,r=1.15);ev(b-.12,'desliza2',q-5,[0,.8],r=1.2,pico=True)
letrero(C['e']+.08,C['f']-.02,-15);letrero(C['o']+.08,29.65);letrero(C['q']+.08,C['r']-.02,-15);letrero(C['t']+.08,C['u']-.05,-11)
# ---------- 10.28–14.6 · la tele y el público ----------
ev(10.40,'boton',-11,.3);capa(10.40,12.0,ruido(1.7,1800,5200),-34,.1);ev(10.95,filt(FU['chepe'],420,2600,4),-13,.05,fi=.08,fo=.2)
ANC=np.linspace(-.7,.7,11)[[3,8,0,6,10,2,5,9,1,7,4]]
for k in range(11): ev(12.05+k*.115+.62,filt(BZ[k],220,2300),-17.5,ANC[k],fi=.10,fo=.3)
ev(12.92,'pop',-11,0,r=.9)
# ---------- 14.6–20.5 · la ventana: pulmones, corazón y cronómetro ----------
ropa(14.66,.3,-18,0,4.2);ev(15.02,'resorte',-13,0,r=1.12,fo=.15);ev(15.04,'pop',-13,0,r=.75)
ev(15.44,'cerradura',-13,.05,fo=.08);ev(15.46,'manija',-16,-.1,r=1.1);ev(15.74,'golpe_seco',-17,-.35,r=1.3,fo=.1)
ev(16.22,'popito',-16,0,r=1.15);ropa(16.05,.6,-19,0,6.4);ev(16.30,'globo2',-18,0,.55,1.75,fi=.3,fo=.3)                      # la quijada se estira
ev(18.36,'aire2',-11,0,pico=True,fi=.2,fo=.35);ev(17.50,'globo',-17,0,.35,1.45,r=.9,fi=.25,fo=.3)                             # los pulmones se llenan
def corazon(a,b,q):
    t=a
    while t<b:
        for d,g in((0,0),(.16,-3)): u=np.arange(int(.12*SR))/SR;ev(t+d,np.sin(2*np.pi*(58+30*np.exp(-u/.02))*u)*np.exp(-u/.035),q+g,0,fi=.002)
        t+=.62
corazon(17.52,18.6,-11)
ev(18.95,filt(BZ[11],180,2400),-16,-.35,fi=.25,fo=.3)                                                                        # don Chepe sigue bostezando atrás
tk=son('tictac2')
for k in range(6): ev(18.74+k*.2183,tk,-9.5,.3,.40+.5*(k%2),.62+.5*(k%2),r=1.0 if k%2 else 1.12,fo=.05)
ev(20.05,'campanita',-9,.3,fo=.3);ev(19.22,'pop',-13,0,r=.95)
# ---------- 20.5–28.2 · ¿falta oxígeno? ----------
capa(20.5,C['l'],lazo('burbujas',1.8,.2),-19,.45,.05,.1)
for t,r,p in((20.62,1.0,.1),(20.75,1.2,.45),(20.88,1.42,.3)): ev(t,'burbuja2',-14,p,r=r)
ev(21.07,'pop',-12,0,r=1.05);ev(22.14,'pop',-9,.35,r=.7);ev(22.15,'no',-11,.1,r=1.1,fo=.12)
for t,p in((22.24,-.4),(22.40,-.15),(22.56,-.4)): ropa(t,.14,-18,p,3.6)
capa(C['m'],C['n'],lazo('burbujas',3.2,.3),-23,0,.15,.2);ev(22.90,'burbuja3',-15,.2)
for k,(i,p) in enumerate(((3,-.45),(6,0),(4,.45))): ev(23.95+k*.22+.58,filt(BZ[i],220,2600),-15,p,fi=.1,fo=.3)
ev(25.78,'whoosh_low',-19,0,pico=True);ev(26.05,'golpe_seco',-9,0,r=.85,fo=.15);ev(26.07,'cuelga',-16,.05,fo=.3)                 # baja el letrero de TEORÍA
for k,t in enumerate((25.86,26.16,26.46,26.76)): x=ruido(.32,2600,7500);u=np.linspace(0,1,len(x));ev(t,x*np.sin(np.pi*u**.6)**2,-20,-.35+.1*(k%2),fi=.03,fo=.12)   # vapor: el cerebro está caliente
x=ruido(1.4,260,1500);u=np.arange(len(x))/SR;capa(26.98,C['o'],x*(1+.45*np.sin(2*np.pi*13*u))*ss(0,.4,u)+.35*np.sin(2*np.pi*118*u)*ss(0,.3,u),-17,[.6,-.1],.12,.12)      # el ventilador
ev(26.95,'boton',-13,.6);ev(27.42,'brillo',-17,-.3,fo=.4)
# ---------- 28.2–34.6 · nivel 2: perros ----------
ev(28.55,'silbato',-13,0,fo=.15,b=.75);ev(29.10,'popito',-14,.3,r=1.35);ropa(29.5,.4,-21,0,3.2)
ev(29.86,'perro_gime',-7,-.05,.12,1.30,r=.95,fi=.06,fo=.85)
ev(30.75,'pop',-10,.05,r=.8);ev(30.77,'boton',-14,.05)
pe=son('perrito');LAD=[(0,.30),(.92,1.24),(1.46,1.90),(2.40,2.95),(3.26,3.60),(3.86,4.20)]
for t,i,r,p,q in((31.44,0,1.0,-.4,-10),(31.70,1,1.18,.5,-14),(34.32,2,1.0,.1,-9),(34.46,4,1.22,-.5,-13)): ev(t,pe,q,p,*LAD[i],r=r,fo=.06)
gi=son('perro_gime')
for k in range(21): ev(31.45+k*.078+.30,gi,-19.5,(-1)**k*.75*((k*7%21)/21),.10,1.35,r=[.95,1.25,1.6,1.1,1.42,.86,1.33][k%7],fi=.05,fo=.3)
ev(33.12,'pop',-14,0,r=.9)
# ---------- 34.6–39.5 · nivel 3: bebés ----------
ev(35.70,'pop',-14,0,r=.8);ev(35.70,'brillo',-15,0,fo=.4)
ev(37.00+.52,filt(BZ[8],300,3400),-13.5,0,fi=.12,fo=.3);ev(38.0,'brillo2',-19,.2,fo=.4)
for t,r,p in((37.98,1.3,-.2),(38.20,1.5,.15),(38.42,1.7,-.05)): ev(t,'burbuja2',-15,p,r=r)                                     # corazoncitos
# ---------- 39.5–47 · la boca tapada y la familia ----------
ropa(39.36,.35,-16,-.1,5.0);ev(39.98,filt(FU['chepe'],150,650),-14,-.1,fi=.15,fo=.3);ropa(41.0,.4,-18,-.1,6.2)
ev(41.30,'perro_gime',-11.5,.3,.12,1.35,r=1.0,fi=.06,fo=.3)
ev(43.30,'vivas',-15,0,.55,2.05,fi=.15,fo=.4)
for i in range(4): ev(44.95+.42*i,'burbuja',-13+i,0,r=1.25-.13*i,fo=.12)
FAM=[(0,2,-.12),(.06,4,.15),(.10,9,.05),(.14,5,-.2),(.42,0,-.4),(.50,3,.4),(.56,7,-.3),(.62,10,.35),(.84,1,.6),(.92,6,-.6),(1.26,8,.75)]
for d,i,p in FAM: ev(44.95+d+.62,filt(BZ[i],220,2300),-19,p,fi=.1,fo=.3)
# ---------- 47–54.92 · Lupe aguanta… y pierde ----------
x=ruido(1.15,3500,9000);u=np.arange(len(x))/SR;capa(48.4,49.52,x*(.5+.5*np.sin(2*np.pi*15*u))*(.2+.8*(u/1.1)**1.5),-22,0,.1,.03)     # tiembla del esfuerzo
ropa(48.45,.95,-19,0,7.0);ropa(49.66,.6,-16,0,6.0)
ev(50.75,'pop',-10,.35,r=.8);ev(50.77,'boton',-14,.35);ev(51.01,'whoosh_mid',-15,0,pico=True);sello(51.05)
ropa(52.05,.28,-16,-.3,3.0);ev(52.24,'desliza2',-18,-.3,pico=True);ev(52.27,'popito',-13,.45,r=1.1)
ropa(53.45,.3,-16,.3,4.4);ev(53.72,'desliza2',-14,[.7,.35],r=1.1,pico=True);ev(53.98,'chat',-10,.35)                            # saca el teléfono
# ---------- 54.92–58.9 · ¡lava los trastes! ----------
ev(54.93,'chapoteo',-9,.1);capa(54.95,D,lazo('burbujas',4.2,.3),-26,.1,.1,.1)
for k,t in enumerate(np.arange(55.12,56.3,.17)): ev(t,te,-19,.35 if k%2 else .15,4.1+.05*k,4.22+.05*k,r=1.5,lo=1500,fi=.03,fo=.05)     # restriega el plato
for t,r,p in((55.35,1.0,-.4),(55.92,1.25,.5),(56.62,1.1,-.6)): ev(t,'burbuja2',-17,p,r=r)
ev(56.62,'whoosh_low',-20,0,pico=True)
for k,(t,f,p,q) in enumerate(((56.34,2350,-.35,-15),(56.58,2900,.4,-16),(56.81,2050,-.5,-14),(57.02,3200,.55,-16),(57.46,2450,.45,-12),(57.60,2750,.5,-14),(57.71,2150,-.4,-14),(58.12,3000,-.5,-17))): ev(t,loza(f,s=k),q,p,fi=.001,fo=.1)
ev(58.20,BZ[12],-1.5,-.05,fi=.04,fo=.09,b=D-58.20)                                                                # otro bostezo… y el video vuelve a empezar
# ---------- música: cada parte al mismo volumen y se hace a un lado cuando alguien habla ----------
def suena(k):   # la partitura se convierte en sonido solo si cambió
    m,w=(f'{B}/music2/{k}.{x}' for x in('mid','wav'))
    if not os.path.exists(w) or os.path.getmtime(w)<os.path.getmtime(m): subprocess.run(['fluidsynth','-q','-ni','-g','0.5','-r',str(SR),'-F',w,'-T','wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',m],check=True,capture_output=True)
    return ff(['-i',w],ch=2)
with ThreadPoolExecutor(3) as ex: ES=dict(zip(('ritmo','armonia','melodia'),ex.map(suena,('ritmo','armonia','melodia'))))
ES={k:np.pad(a,((0,max(0,N-len(a))),(0,0)))[:N] for k,a in ES.items()}
SEC=sorted([0.0]+[v for v in C.values()]);SEC[-1]=D;su=sum(ES.values());g=np.zeros(N);k2=oido(su.mean(1))**2
for a,b in zip(SEC,SEC[1:]): i,j=int(a*SR),int(b*SR);g[i:j]=np.clip((-27.5-10*np.log10(k2[i:j].mean()+1e-12))*0.75,-7,7)
g=db(media(np.pad(g,(0,0),'edge'),int(.16*SR)))
e=np.sqrt(media(VO**2,2400));p=np.clip((20*np.log10(e+1e-6)-(VOZ-22))/12,0,1);k=int(.12*SR);p=np.concatenate([p[k:],np.zeros(k)])   # se adelanta un poquito a la voz
q=np.zeros(N//480+1);u=0.0
for i in range(len(q)): x=p[min(i*480,N-1):i*480+480].max() if i*480<N else 0;u=x if x>u else max(x,u-0.019);q[i]=u   # baja rápido, vuelve en medio segundo
hab=media(np.interp(np.arange(N),np.arange(len(q))*480,q),2400)*(1-ss(57.42,57.50,T))
def eq(x): return np.stack([ff(['-af','highpass=f=45,equalizer=f=1150:t=q:w=0.9:g=-2.5,equalizer=f=3000:t=q:w=0.9:g=-2'],x[:,c]) for c in(0,1)],1)[:N]
bp=butter(2,[600,4600],'band',fs=SR,output='sos');MU=np.zeros((N,2))
for n,(m,r) in {'ritmo':(-9,-6.5),'armonia':(-12,-8.5),'melodia':(-12.5,-9)}.items():
    x=eq(ES[n])*g[:,None];v=sosfiltfilt(bp,x,axis=0);MU+=v*db(m*hab)[:,None]+(x-v)*db(r*hab)[:,None]
MU*=(db(float(os.environ.get('MUSICA',2)))*db(-5*ss(.05,.16,T)*(1-ss(.75,1.1,T)))*db(3.5*ss(57.42,57.55,T)))[:,None]   # «Te reto» es el gancho: ahí la música casi se calla
# los efectos largos también se apartan de la voz en la zona de las palabras
def aparta(x,d): v=sosfiltfilt(bp,x,axis=0);return x-v+v*db(d*hab)[:,None]
FX=aparta(FX,-2.0);LARGO=aparta(LARGO,-4.0)
# guardián de palabras: si algo tapa una palabra, la zona media de lo demás baja solo en ese pedacito (hasta 9 dB), y nada más ahí
bv=butter(3,[300,4000],'band',fs=SR,output='sos');bg=butter(2,[260,4600],'band',fs=SR,output='sos');G=np.zeros(N);a1=sosfilt(bv,VV,axis=0)**2;a2=sosfilt(bv,MU+FX+LARGO,axis=0)**2
for l in J['lineas']:
    for w,t0,t1 in l['w']:
        i,k=int(t0*SR),int(t1*SR);f=10*np.log10(a1[i:k].mean()/(a2[i:k].mean()+1e-15))
        if f<12: G[max(i-1200,0):k+1200]=np.minimum(G[max(i-1200,0):k+1200],-min(9,(12-f)*1.25))
G=db(media(G,2400));MU,FX,LARGO=[(lambda v:x-v+v*G[:,None])(sosfiltfilt(bg,x,axis=0)) for x in(MU,FX,LARGO)];RESTO=MU+FX+LARGO;mix=VV+RESTO
pk=abs(mix).max();lim=0.97
if pk>lim: mix=np.where(abs(mix)>.7,np.sign(mix)*(.7+.3*np.tanh((abs(mix)-.7)/.3)),mix)
def guarda(f,x): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=np.ascontiguousarray(x,np.float32).tobytes(),check=True)
P=f'{B}/mix/premaster.wav';guarda(P,mix)
r=subprocess.run(['ffmpeg','-i',P,'-af','loudnorm=I=-14:TP=-1.8:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
gan=-14-float(j['input_i']);af=f'volume={gan:.2f}dB,aresample=192000,alimiter=limit={db(-1.9):.4f}:attack=3:release=60:level=false,aresample=48000,afade=t=in:d=0.012,afade=t=out:st={D-.05}:d=0.05'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',P,'-af',af,'-ar','48000','-c:a','aac','-b:a','192k',SAL],check=True)
# ---------- revisión ----------
a2=sosfilt(bv,RESTO,axis=0)**2;m=[]
for l in J['lineas']:
    for w,t0,t1 in l['w']: i,k=int(t0*SR),int(t1*SR);m.append((10*np.log10(a1[i:k].mean()/(a2[i:k].mean()+1e-15)),l['id'],w,round(t0,2)))
m.sort();print('palabras más tapadas (dB por encima de lo demás):',*['%.1f %s «%s» %.2f'%x for x in m[:14]],sep='\n  ');print('palabras con menos de 9 dB:',sum(x[0]<9 for x in m),'de',len(m),'· mediana %.1f'%np.median([x[0] for x in m]))
niv=lambda x,a,b:10*np.log10((oido(x[int(a*SR):int(b*SR)].mean(1))**2).mean()+1e-12)
print('sección     voz   música efectos largo');[print('%5.2f-%5.2f %6.1f %6.1f %6.1f %6.1f'%(a,b,niv(VV,a,b),niv(MU,a,b),niv(FX,a,b),niv(LARGO,a,b))) for a,b in zip(SEC,SEC[1:])]
r=subprocess.run(['ffmpeg','-i',SAL,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print('final:',*[x.strip() for x in r[r.rindex('Summary'):].splitlines() if any(k in x for k in('I:','LRA:','Peak:'))],'| antes',j['input_i'],'pico',round(20*np.log10(pk),1),'|',len(LOG),'sonidos')
if os.environ.get('CAPAS'): [guarda(f'{B}/mix/{n}.wav',x) for n,x in(('voces',VV),('musica',MU),('efectos',FX+LARGO))]
