# Mezcla del episodio 3: voces + música original + efectos sincronizados con lo que se ve.
# Uso: python3 ep3_mezcla.py <carpeta de trabajo>
#   voz/L01.wav … L12.wav, voz/lines.json y voz/timeline.json · music/score_raw.wav · sfx/*.wav   →   mix/premaster.wav
import numpy as np,subprocess,json,sys,os,hashlib
TOOLS=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,TOOLS)
from ep3_tiempos import *
SR=48000;DUR=55.0;N=int(DUR*SR)
BASE=os.path.abspath(sys.argv[1])
DIRS=[BASE+'/sfx']
rng=np.random.default_rng(33)
def media(x,k):
    """promedio móvil de k muestras, igual que np.convolve(x, unos/k, 'same') pero rápido"""
    x=np.asarray(x,np.float64);n=len(x);c=np.concatenate([[0.0],np.cumsum(x)]);a=np.arange(n)-(k-1-(k-1)//2);b=a+k
    return (c[np.clip(b,0,n)]-c[np.clip(a,0,n)])/k
MEMO=BASE+'/mix/memo';os.makedirs(MEMO,exist_ok=True)
def memo(clave,fn):
    p=MEMO+'/'+hashlib.sha1(clave).hexdigest()+'.npy'
    if os.path.exists(p): return np.load(p)
    y=fn();np.save(p,y);return y
def load(path,ch=1,af=None):
    st=os.stat(path);return memo(f'{path}|{st.st_mtime_ns}|{st.st_size}|{ch}|{af}'.encode(),lambda: _load(path,ch,af)).copy()
def _load(path,ch=1,af=None):
    cmd=['ffmpeg','-loglevel','error','-i',path]+(['-af',af] if af else [])+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-']
    a=np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,dtype=np.float32).copy()
    return a.reshape(-1,ch) if ch>1 else a
def ff(x,af):
    x=np.ascontiguousarray(x,dtype=np.float32);return memo(x.tobytes()+af.encode(),lambda: _ff(x,af)).copy()
def _ff(x,af):
    p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-f','f32le','-ac','1','-ar',str(SR),'-'],
                     input=np.ascontiguousarray(x,dtype=np.float32).tobytes(),capture_output=True,check=True)
    y=np.frombuffer(p.stdout,dtype=np.float32).copy()
    return np.pad(y,(0,max(0,len(x)-len(y))))[:len(x)]
cache={}
def sfx(name):
    if name not in cache:
        for d in DIRS:
            p=f'{d}/{name}.wav'
            if os.path.exists(p): a=load(p);break
        else: raise FileNotFoundError(name)
        cache[name]=a/(np.abs(a).max()+1e-9)*0.89
    return cache[name]
def rs(a,rate):
    if abs(rate-1)<1e-3: return a
    n=int(len(a)/rate);return np.interp(np.arange(n)*rate,np.arange(len(a)),a).astype(np.float32)
def fades(a,fi=0.004,fo=0.02):
    a=a.copy();ni=min(len(a),int(fi*SR));no=min(len(a),int(fo*SR))
    if ni>0: a[:ni]*=np.linspace(0,1,ni)
    if no>0: a[-no:]*=np.linspace(1,0,no)
    return a
S=np.zeros((N,2),np.float32);SN=np.zeros((N,2),np.float32);A=np.zeros((N,2),np.float32)   # efectos, golpes sin atenuar, ambiente
LOG=[];CUR=['synth']
def put(t,a,db,pan=0.0,bus=None):
    bus=S if bus is None else bus
    if os.environ.get('ANALIZA'): LOG.append((t,CUR[0] if CUR[0]!='synth' else 'synth@%.2f'%t,10**(db/20),np.asarray(a,np.float32) if np.ndim(pan)==0 else np.asarray(a,np.float32),bus is S));CUR[0]='synth'
    i=int(round(t*SR))
    if i>=N: return
    if i<0: a=a[-i:];i=0
    a=a[:N-i];g=10**(db/20)
    if np.ndim(pan)>0: pan=np.interp(np.linspace(0,1,len(a)),np.linspace(0,1,len(pan)),pan)
    L=np.cos((pan+1)*np.pi/4);R=np.sin((pan+1)*np.pi/4)
    bus[i:i+len(a),0]+=a*g*L*1.414;bus[i:i+len(a),1]+=a*g*R*1.414
def ev(t,name,db,s0=0.0,s1=None,rate=1.0,pan=0.0,fi=0.004,fo=0.03,bus=None,af=None,rev=False):
    a=sfx(name);a=a[int(s0*SR):(int(s1*SR) if s1 else len(a))]
    if rev: a=a[::-1].copy()
    a=fades(rs(a,rate),fi,fo)
    if af: a=ff(a,af)
    CUR[0]='%s@%.2f'%(name,t);put(t,a,db,pan,bus)
def loop(name,dur,xf=0.25,s0=0.2,s1=None,seed=0):
    a=sfx(name);a=a[int(s0*SR):(int(s1*SR) if s1 else len(a))];r=np.random.default_rng(seed)
    n=int(dur*SR);out=np.zeros(n+len(a),np.float32);x=int(xf*SR);i=0
    while i<n:
        j=r.integers(0,max(1,len(a)//3));seg=a[j:].copy()
        seg[:x]*=np.linspace(0,1,x);seg[-x:]*=np.linspace(1,0,x)
        out[i:i+len(seg)]+=seg;i+=len(seg)-x
    return out[:n]
def nivel(tramos,suave=960):
    """ganancia lineal por tramos [(t0,t1,dB)], -99 fuera de ellos, con transición corta"""
    lv=np.full(N,-99.0,np.float32)
    for a,b,db in tramos: lv[int(a*SR):int(b*SR)]=db
    return media(10**(lv/20),suave).astype(np.float32)
def tono(n,f,harm,seed=0):
    t=np.arange(n)/SR;r=np.random.default_rng(seed);y=np.zeros(n,np.float32)
    for k,a in harm: y+=a*np.sin(2*np.pi*f*k*t+r.uniform(0,6)).astype(np.float32)
    return y
def ruido(n,af,seed=0):
    x=ff(np.random.default_rng(seed).standard_normal(n).astype(np.float32),af);return x/(np.abs(x).max()+1e-9)
def silbido(puntos,vib=0.0,aire=0.05,seed=0):
    """silbido (flauta de émbolo): puntos [(segundos,Hz)] unidos con deslizamiento"""
    T=puntos[-1][0];n=int(T*SR);t=np.arange(n)/SR
    f=np.exp(np.interp(t,[p[0] for p in puntos],[np.log(p[1]) for p in puntos]));f*=1+vib*np.sin(2*np.pi*6.5*t)
    ph=2*np.pi*np.cumsum(f)/SR;y=np.sin(ph)+0.12*np.sin(2*ph)+0.04*np.sin(3*ph)+aire*ruido(n,'bandpass=f=2500:width_type=q:w=0.8',seed)
    return fades(y.astype(np.float32)*0.8,0.02,0.05)
tt=np.arange(N)/SR
popn=lambda t,db=-17,rate=1.0,name='pop_pin',pan=0.0: ev(t,name,db,rate=rate,pan=pan)
def whoosh(t,db=-19,rate=1.0,name='whoosh_compact',pan=0.0):
    pk={'whoosh_compact':0.18,'whoosh_tick':0.24,'whoosh_streak':0.69}[name]/rate;ev(t-pk*0.55,name,db,rate=rate,pan=pan)
def tick(t,db,rate=1.0,pan=0.0,name='tick_felt'): ev(t,name,db,rate=rate*rng.uniform(0.97,1.03),pan=pan,fo=0.01)
def trueno(t,db,nm='trueno1',s0=0.40,dur=2.6,rate=1.0,golpe=True,bus=None,brillo=0.5):
    ev(t,nm,db,s0,s0+min(dur,brillo)*rate,rate=rate,fi=0.006,fo=min(dur,brillo)*0.75,bus=bus)
    ev(t,nm,db-1,s0,s0+dur*rate,rate=rate,fi=0.02,fo=dur*0.6,bus=bus,af='lowpass=f=230,lowpass=f=260')
    if golpe:
        n=int(0.5*SR);u=np.arange(n)/SR;z=ruido(n,'lowpass=f=5200,highpass=f=90',int(t*100)+1)*np.exp(-u/0.07)*(0.6+0.4*np.sign(np.sin(2*np.pi*23*u)))
        put(t,fades(z.astype(np.float32),0.001,0.05),db+1,0.15,bus=bus)
        ev(t-0.10,'boom_muffled',db-3,0.06,bus=bus,af='lowpass=f=700')
# ===================== AMBIENTES =====================
def tone_room(n,seed,lp=260,db=-52):
    r=np.random.default_rng(seed);x=np.cumsum(r.standard_normal(n)).astype(np.float32);x-=media(x,4800).astype(np.float32)
    x=ff(x,f'highpass=f=40,lowpass=f={lp}');return x/np.abs(x).max()*10**(db/20)
# lluvia detrás de la puerta: se oye apagada con la puerta cerrada y clara cuando se abre
ll=loop('lluvia',DUR,xf=0.6,s0=0.1,seed=3)
ll_ab=ff(ll,'highpass=f=250,lowpass=f=6500');ll_ce=ff(ll,'highpass=f=90,lowpass=f=650')
ab=nivel([(0.12,1.52,-28),(1.52,2.06,-31),(2.06,12.12,-37),(40.1,45.86,-41),(45.86,48.06,-39),(48.06,49.72,-34),(49.72,DUR,-38)],4800)
ce=nivel([(0.0,0.3,-24),(34.6,36.4,-27),(36.4,38.3,-32)],4800)
A[:,0]+=ll_ab*ab+ll_ce*ce;A[:,1]+=np.roll(ll_ab,2400)*ab+np.roll(ll_ce,2400)*ce
vi=ff(loop('viento',DUR,xf=0.6,s0=0.1,seed=4),'lowpass=f=2500')*nivel([(0.0,1.9,-25),(1.9,4.36,-34),(8.6,10.82,-36),(48.06,49.72,-30),(54.6,DUR,-30)],9600)
A[:,0]+=vi;A[:,1]+=np.roll(vi,3600)
room=tone_room(N,4);tl=nivel([(0,12.12,0),(34.6,38.3,0),(40.1,DUR,0)]);A[:,0]+=room*tl*1.2;A[:,1]+=room*tl*1.2
aire=ruido(N,'highpass=f=2500,lowpass=f=9000',5)*nivel([(12.12,20.58,-52),(38.3,40.1,-52)]);A[:,0]+=aire;A[:,1]+=aire
# la banda de los patitos: motor y rodillos; baja de tono cuando frena (25.20–25.62)
n=int((26.9-20.4)*SR);tb=20.4+np.arange(n)/SR;vb=np.array([vel_banda(x) for x in tb[::96]]).repeat(96)[:n]/V_BANDA
ph=np.cumsum(2*np.pi*(38+62*vb)/SR);mot=(0.5*np.sin(ph)+0.35*np.sin(2*ph+1)+0.25*np.sin(3*ph+2)+0.12*np.sin(5*ph))*vb
rod=ruido(n,'bandpass=f=900:width_type=q:w=0.8',6)*(0.35+0.65*np.clip(np.sin(np.cumsum(2*np.pi*V_BANDA*vb/0.105/SR)),0,1)**4)*vb
bn=ff((mot*0.55+rod*0.6).astype(np.float32),'highpass=f=60,lowpass=f=3200');gb=np.where(tb<20.58,0,1.0)*np.where(tb>26.88,0,1.0);gb=media(gb,960)
put(20.4,(bn*gb).astype(np.float32),-29,0.0,bus=A)
# la calle: gente que camina y murmura
gc=loop('gente_camina',7.8,xf=0.4,s0=0.1,seed=8);gm_=loop('gente_murmura',7.8,xf=0.4,s0=0.1,seed=9)
put(26.85,fades(gc,0.08,0.10),-27,0.0,bus=A);put(26.85,fades(gm_,0.08,0.10),-30,0.12,bus=A)
# ===================== 0–1.52 · trueno, puerta, Soledad y murciélagos =====================
trueno(0.0,-8,'trueno1',0.50,2.4,bus=SN,brillo=0.46)
ev(0.0,'puerta2',-13,0.66,1.35,fo=0.3)                                    # la puerta se abre de golpe
def rechinido(dur,f0,f1,seed=0):
    n=int(dur*SR);r=np.random.default_rng(seed);y=np.zeros(n+400,np.float32);t=0.0
    while t<dur:
        k=t/dur;f=f0+(f1-f0)*math.sin(PI*k)*(1+0.0*k);i=int(t*SR);y[i]+=r.uniform(0.6,1);t+=1/f*r.uniform(0.93,1.07)
    y=y[:n];z=sum(ff(y,f'bandpass=f={fc}:width_type=q:w=9')*g for fc,g in ((640,1.0),(1180,0.8),(2150,0.55),(3300,0.3)))
    e=np.sin(np.pi*np.arange(n)/n)**0.5;return (z/np.abs(z).max()*e).astype(np.float32)
put(0.05,rechinido(0.55,95,210,5),-19,0.25);ev(0.50,'low_thump',-17,0.40,0.8,af='lowpass=f=500')   # rechina y pega en la pared
for t in pasos(6.6,0.2,1.52): ev(t-0.005,'bota',-19,rate=0.9,fo=0.05)     # los pasos de Soledad
for i,(a,b,l) in enumerate(murcielagos()):                                 # cada murciélago: aletea y crece al acercarse
    b=min(b,1.55);d=b-a
    if d<0.2: continue
    r_=1.9+0.7*rnd(i);w=rs(sfx('aleteo')[int(0.29*SR*(i%5)):],r_)[:int(d*SR)];n=len(w);u=np.arange(n)/n
    CUR[0]='aleteo@%.2f'%a;put(a,fades((w*(0.12+0.88*u**2.2)).astype(np.float32),0.02,0.06),-20,l*(0.15+0.7*u))
    if i%2==0:                                                             # chillidito
        m=int(0.05*SR);q=np.arange(m)/SR;c_=np.sin(2*np.pi*(5200+500*rnd(i))*q+18*np.sin(2*np.pi*70*q))*np.hanning(m);put(a+0.35*d,c_.astype(np.float32),-35,l*0.5)
w=rs(sfx('aleteo')[int(0.3*SR):],2.6)[:int(0.42*SR)];n=len(w);CUR[0]='aleteo@1.12';put(1.12,fades((w*(np.arange(n)/n)**1.6).astype(np.float32),0.02,0.02),-11,0.1)   # el que se nos viene encima
whoosh(1.52,-14,1.1)
# ===================== 1.52–2.06 · la llave =====================
put(T_CAE,silbido([(0,1750),(T_PISO-T_CAE,620)],seed=2),-25,-0.15)        # cae…
ev(T_PISO,'choque',-6,0,0.25,bus=SN,pan=-0.1,fo=0.10);ev(T_PISO,'metal_clink',-11,0,0.21,bus=SN,rate=0.8,pan=-0.1,fo=0.10)
for t,db,r_ in ((REBOTES[1],-21,1.12),(REBOTES[2],-29,1.3)): ev(t,'metal_clink',db,0,0.16,rate=r_,pan=-0.05,fo=0.1);ev(t,'choque',db-3,0,0.2,rate=1.3,pan=-0.05,fo=0.08)
# ===================== 2.06–4.36 · Lupe susurra =====================
ev(2.12,'buho',-34,rate=0.95,pan=0.5,fo=0.4);popn(2.42,-25,1.0,'pop_send2')
# ===================== 4.36–8.6 · ¡también se desarma! =====================
whoosh(4.36,-24);ev(4.44,'metal_handle',-27,rate=1.2,pan=-0.15);popn(4.57,-25,0.92,'pop_send2')
for j,q in enumerate(PIEZAS): popn(q+0.01,-20,[0.9,1.0,1.13][j],'pop_inflate2',[-0.35,0,0.35][j])
ev(8.14,'whoosh_compact',-25,rate=1.4);ev(8.20-0.02,'assembly_clack',-15,0.13,0.45,rate=1.1);ev(8.205,'lens_click',-14)   # ¡embonan!
# ===================== 8.6–10.82 · Soledad =====================
trueno(8.62,-16,'trueno2',1.55,2.2,golpe=False,brillo=0.22);popn(8.80,-27,0.85,'pop_send2')
ev(9.02,'metal_handle',-23,rate=1.05,pan=-0.6);ev(9.22,'metal_clink',-30,rate=1.2,pan=-0.5)     # la llave se asoma
ev(10.26,'boing2',-22,0,0.4,rate=0.95,fo=0.3)                                  # levanta la ceja
# ===================== 10.82–12.12 · "¡no, no!" =====================
whoosh(10.82,-26)
put(10.98,silbido([(0,640),(0.42,2100)],seed=3),-24,-0.2);whoosh(11.0,-22,1.2,pan=-0.2)          # la llave sale volando…
ev(11.80,'metal_crash',-20,rate=0.95,pan=-0.45,af='lowpass=f=4200',fo=0.2);ev(11.90,'cuac',-19,0.0,0.62,rate=1.15,pan=-0.45,fo=0.12)   # …y cae allá atrás
# ===================== 12.12–13.55 · los accesorios flotan =====================
ev(12.14,'magic_dust',-22,fo=0.3);whoosh(12.2,-19,1.0)
for j,q in enumerate(DESP): popn(q+0.03,-23,[0.85,1.25,1.12,0.95,1.35][j],'pop_bubble',[-0.5,-0.4,0.4,0.5,0.45][j])
for j in range(5): tick(12.38+j*0.09,-32,1.0+0.08*j,[-0.5,-0.4,0.4,0.5,0.45][j],'lens_click')     # sus etiquetas
ev(12.62,'sheen_sweep',-26,rate=0.8)
# ===================== piezas grandes: salen, se nombran y vuelan a su lugar =====================
for j,(a,l,v) in enumerate(SEC):
    popn(a+0.01,-16,[0.9,1.0,1.13][j],'pop_inflate2');popn(l,-24,1.0,'pop_send2')
    whoosh(v+0.2,-22,1.15);ev(v+VUELO-0.01,'lens_click',-17);ev(v+VUELO,'spark_ding',-25,0.12,0.5,rate=[0.94,1.0,1.06][j],fo=0.15)
# ===================== 13.55–20.58 · el contraste =====================
whoosh(13.55,-26,1.0,'whoosh_tick');whoosh(15.66,-27,1.0,'whoosh_tick');popn(15.80,-29,1.0)
ev(16.42,'sheen_sweep',-20,rate=0.62,pan=np.linspace(-0.7,0.7,int(0.58/0.62*SR)+4));ev(16.5,'magic_dust',-25,rate=1.1,fo=0.3)     # el maquillaje pasa de un lado al otro
last=-1
for t in np.arange(16.5,17.26,1/240):                                      # el medidor de contraste sube
    v=int(lerp(0.3,0.88,eio(pr(t,16.5,17.25)))*28)
    if v!=last and t>16.51: tick(t,-31,0.85+0.03*(v-8),0.0,'clock_tick');last=v
popn(17.33,-21,1.05,'pop_pin',0.3);popn(18.07,-21,1.2,'pop_pin',-0.3)     # OJOS · LABIOS
whoosh(18.74,-27)
for j,q in enumerate(FOTO):
    ev(q-0.06,'obturador',-13,pan=0.0);ev(q,'flash_bulb',-19,fo=0.15)               # ¡clic, flash!
    ev(q+0.10,'paper_flick',-19,pan=[-0.35,0.35][j]);popn(q+0.40,-27,[0.9,1.0][j],'pop_send2',[-0.35,0.35][j])   # cae la foto
popn(19.58,-29,1.0)
# ===================== 20.58–26.9 · lo diferente =====================
whoosh(20.58,-25,1.0,'whoosh_tick');whoosh(22.72,-27,1.0,'whoosh_tick')
for t in t_igual(): ev(t-0.02,'patito',-15.5,pan=-0.15)                     # IGUAL, IGUAL, IGUAL: el mismo sonido
ev(24.76,'toggle_click',-19,rate=0.7);ev(24.76,'slowmo_dive',-27,0.45,1.1,fo=0.3)                 # se apagan las luces
ev(25.44,'toggle_click',-17,rate=1.0)                                     # el reflector
ev(T_ALTO-0.02,'low_thump',-19,0.40,0.8,af='lowpass=f=700');ev(T_ALTO,'assembly_clack',-26,0.12,0.5,rate=0.8)   # la banda frena
for j in range(6): ev(25.70+j*0.045,'patito',-31-j%2*2,0,0.3,rate=[1.7,1.9,1.6,2.0,1.8,2.1][j],pan=[-0.6,-0.3,-0.5,0.6,0.4,-0.1][j],fo=0.05)   # todos voltean a verla
popn(25.84,-25,0.95,'pop_bubble',-0.4);popn(25.98,-29,1.0)
ev(26.30,'patito',-13,0,0.42,rate=0.62,fo=0.12)                           # el patito gótico: el mismo sonido, pero grave
# ===================== 26.9–34.6 · la personalidad =====================
whoosh(26.9,-26,1.0,'whoosh_tick')
for i,t in enumerate(pasos(7.4,26.9,34.6)): ev(t-0.005,'bota',(-19 if t<31.95 else -23),rate=0.92+0.05*(i%2),pan=-0.08 if i%2 else 0.08,fo=0.05)
for j,q in enumerate(TABLILLAS): ev(q,'paper_flick',-24,rate=0.95+0.05*j,pan=-0.5+0.25*j);tick(q+0.16,-27,1.2+0.06*j,-0.5+0.25*j,'lens_click')   # cinco estudios
ev(T_HOM-0.06,'whoosh_tick',-25,rate=1.1,pan=-0.3);ev(T_HOM+0.02,'ooh1',-19,0,1.1,pan=-0.35,fo=0.4)       # voltean ellos…
ev(T_MUJ-0.06,'whoosh_tick',-25,rate=1.2,pan=0.3);ev(T_MUJ+0.02,'ooh2',-19,0,1.0,rate=1.08,pan=0.35,fo=0.4)   # …y ellas
for j in range(9): popn(T_HOM+0.12+j*0.055,-30,1.3+0.09*(j%4),'pop_bubble',rng.uniform(-0.7,0.7));popn(T_MUJ+0.14+j*0.055,-30,1.45+0.09*(j%4),'pop_bubble',rng.uniform(-0.7,0.7))   # corazones
whoosh(31.95,-21,1.1,'whoosh_streak')
for j in range(4): whoosh(32.34+j*0.05,-31,1.2+0.06*j,'whoosh_tick',[-0.6,0.6,-0.3,0.3][j])      # flechas blancas
whoosh(33.06,-19,0.85);popn(33.10,-24,0.8,'pop_inflate2')                # la flecha morada, al revés
ev(33.96,'check_chime',-26);ev(34.02,'twinkle',-27,fo=0.2);ev(34.19,'assembly_clack',-19,0.13,0.45,rate=1.15)   # ¡las tres piezas!
# ===================== 34.6–38.3 · la nubecita =====================
whoosh(34.6,-28)
ev(T_RAYITO-0.10-0.30,'puff_trans',-17,fo=0.1);trueno(T_RAYITO,-20,'trueno1',0.55,0.9,rate=1.7,golpe=False)
ev(T_RAYITO,'elec_storm',-19,0.70,1.05,rate=1.5,fo=0.1)                   # rayito
n=int(0.72*SR);g=fades(sfx('lluvia')[int(0.3*SR):int(0.3*SR)+n],0.10,0.12);g=ff(g,'highpass=f=700');CUR[0]='lluvia@36.40';put(36.40,g,-15,0.1)
ev(36.92-0.10,'whoosh_compact',-16,rate=0.9);ev(36.92-0.19,'paper_fan',-12,0.20,0.62,rate=0.95,fo=0.08);ev(36.92-0.03,'snap_release',-17,rate=0.9);ev(36.94,'low_thump',-20,0.42,0.7,af='lowpass=f=900')   # ¡fup! abre la sombrilla
g=fades(loop('lluvia_par',1.35,xf=0.2,s0=0.5,seed=5),0.08,0.06);CUR[0]='lluvia_par@36.98';put(36.98,g,-19,0.05)
ev(37.05-0.02,'tom_hit',-17,rate=0.8,fo=0.2)                              # "NO."
# ===================== 38.3–40.1 · combina con todo =====================
whoosh(38.30,-24)
for j,q in enumerate(POP[1:]): ev(q-0.24/1.5,'persiana',-19,0.0,0.63,rate=1.5,fo=0.12);ev(q-0.04,'obturador',-20)   # cambia el fondo
ev(39.40,'sheen_sweep',-27,rate=0.9)
# ===================== 40.1–45.86 · respeto =====================
whoosh(40.1,-28);whoosh(40.34,-24,1.0,'whoosh_tick');ev(40.34,'vinilo',-24,rate=1.1,fo=0.1)
n=int(2.1*SR);r2=np.random.default_rng(12);cr=np.zeros(n,np.float32)
for _ in range(70):
    i=r2.integers(0,n-120);cr[i:i+120]+=(r2.standard_normal(120)*np.exp(-np.arange(120)/18)*r2.uniform(0.3,1)).astype(np.float32)
cr=ff(cr,'highpass=f=1200,lowpass=f=8000');put(40.36,fades(cr/np.abs(cr).max(),0.1,0.2),-33,0.0)   # el disco girando
put(42.56,silbido([(0,760),(0.24,1900)],aire=0.10,seed=6),-21,0.35);put(42.90,silbido([(0,900),(0.16,1750),(0.40,720)],aire=0.10,seed=7),-21,0.35)   # ¡fiu, fiu!
ev(43.33,'wrong_buzz',-15,pan=0.0);ev(43.33-0.20,'stamp_denied',-13)      # ¡no!
popn(44.18,-22,0.9,'pop_inflate2');ev(44.72-0.05,'swish',-31);ev(44.80,'heartbeat_hit',-19,0.0,1.2,fo=0.3);ev(44.90-0.12,'boom_muffled',-18,0.07,af='lowpass=f=900')
# ===================== 45.86–48.06 · el escáner y la varita =====================
whoosh(45.86,-27);ev(46.05,'scanner',-21,pan=0.35);ev(46.75,'scanner',-25,rate=1.15,pan=0.35,s0=0.0,s1=0.7,fo=0.15)
for j in range(4): ev(46.22+j*0.26,'alert_beep',-33,rate=1.25,pan=0.35)
popn(46.22,-26,1.0,'pop_send2');ev(47.10,'swish',-22,rate=0.7,pan=-0.2);whoosh(47.72,-27,0.9,'whoosh_tick',-0.1)
whoosh(47.96,-20,1.4,pan=0.1);ev(48.02,'clink',-11,rate=1.1,pan=0.3,bus=SN);ev(48.02,'bota',-16,rate=1.5,pan=0.3,bus=SN)        # ¡tac! en el casco
# ===================== 48.06–49.72 · ¡PUF! =====================
trueno(T_PUF,-8,'trueno1',0.50,2.0,bus=SN,brillo=0.8);ev(T_PUF-0.36,'puff_trans',-9,0.0,None,fo=0.1,bus=SN);ev(T_PUF,'magic_dust',-17,rate=0.8,fo=0.4)
for j in range(5): 
    w=rs(sfx('aleteo')[int(0.29*SR*j):],2.0+0.25*j)[:int(0.95*SR)];n=len(w);CUR[0]='aleteo@48.1';put(48.08+j*0.03,fades((w*(1-np.arange(n)/n)**0.8).astype(np.float32),0.01,0.1),-22,np.linspace(0,[-0.9,0.9,-0.6,0.6,0][j],n))
popn(48.42,-26,1.0,'pop_send2');last=-1
for t in np.arange(48.62,49.21,1/240):                                     # el nivel gótico sube a 100
    v=int(eio(pr(t,48.62,49.2))*20)
    if v!=last and t>48.63: tick(t,-25,0.8+0.04*v,0.0,'clock_tick');last=v
ev(49.20-0.02,'spark_ding',-17,0.12,0.56);ev(49.22,'lobo',-15,0.10,1.6,rate=1.1,pan=0.45,fo=0.8,fi=0.05)   # ¡100 %! y aúlla un lobo
w=rs(sfx('aleteo'),3.4)[:int(0.62*SR)];CUR[0]='aleteo@49.08';put(49.08,fades(w,0.02,0.08),-20,0.0)        # el bigote aletea
# ===================== 49.72–55 · la risa y la pregunta =====================
whoosh(49.72,-26)
for j,q in enumerate(JA): popn(q,-27,[1.0,1.12,1.25][j],'pop_send2',[-0.5,-0.2,0][j])
ev(50.66,'titulo_metal',-19,fo=0.2);popn(51.88,-17,1.12,'pop_inflate2',-0.25);popn(52.46,-17,0.85,'pop_inflate2',0.25)
popn(52.94,-20,1.0,'pop_bubble');ev(52.96,'twinkle',-28,0.0,0.6,fo=0.2)
ev(T_VUELA-0.03,'snap_release',-16,rate=1.25);popn(T_VUELA,-15,0.75)      # ¡plop! se suelta el bigote
w=rs(sfx('aleteo')[int(0.29*SR):],2.7)[:int((T_POSA-T_VUELA)*SR)];n=len(w);CUR[0]='aleteo@53.62';put(T_VUELA+0.02,fades(w,0.03,0.08),-12,0.45*np.arange(n)/n)
ev(53.74,'asombro',-20,0.05,0.80,rate=0.95,pan=-0.1,fo=0.25)              # Don Chepe se asombra
ev(T_POSA,'boing2',-21,rate=1.35,pan=0.3,fo=0.2);ev(T_POSA+0.06,'twinkle',-19,rate=0.95,pan=0.25,fo=0.2)   # se posa; ella sonríe
trueno(54.72,-13,'trueno1',0.50,2.0,golpe=True)                           # el trueno empalma con el principio
# ===================== VOCES =====================
TL=json.load(open(BASE+'/voz/timeline.json'));LINES=json.load(open(BASE+'/voz/lines.json'))
V=np.zeros(N,np.float32);VS=np.zeros(N,np.float32)
QUIEN=['lupe','chepe','soledad','chepe','chepe','chepe','chepe','lupe','soledad','chepe','soledad','lupe']
for L in LINES:
    a=load(BASE+'/voz/L%02d.wav'%L['id'],1,'highpass=f=75')
    hop=480;nf=len(a)//hop;e=(a[:nf*hop].reshape(nf,hop)**2).mean(1);act=e>10**(-45/10)*e.max()
    rms=np.sqrt(e[act].mean());a=a*(10**(-19/20)/rms)
    nw=[10*np.log10((a[int(w['s']*SR):max(int(w['e']*SR),int(w['s']*SR)+2400)]**2).mean()+1e-9) for w in L['words']];med=np.median(nw);gan=np.zeros(len(a))
    for w,x in zip(L['words'],nw): gan[int(w['s']*SR):int(w['e']*SR)]=np.clip((med-2.0-x)*0.6,0,4.0)
    a=a*(10**(media(gan,2880)/20)).astype(np.float32)
    i=int(TL['starts'][str(L['id'])]*SR);V[i:i+len(a)]+=a[:N-i]
    if QUIEN[L['id']-1]=='soledad': VS[i:i+len(a)]+=a[:N-i]
V=ff(V,'acompressor=threshold=-24dB:ratio=2.5:attack=6:release=110:makeup=1.6,equalizer=f=3200:t=q:w=1.2:g=1.5,alimiter=limit=0.89')
# un poco de eco de castillo solo en la voz de Soledad
ni=int(1.1*SR);r3=np.random.default_rng(77);REVB=np.zeros((N,2),np.float32)
for c in (0,1):
    ir=(r3.standard_normal(ni)*np.exp(-np.arange(ni)/SR/0.28)).astype(np.float32);ir[:int(0.012*SR)]=0;ir=ff(ir,'highpass=f=350,lowpass=f=4200');ir/=np.sqrt((ir**2).sum())
    m=1<<int(np.ceil(np.log2(N+ni)));REVB[:,c]=np.fft.irfft(np.fft.rfft(VS,m)*np.fft.rfft(ir,m),m)[:N]
REVB*=10**(-15/20)
# ===================== MÚSICA =====================
Mu=load(BASE+'/music/score_raw.wav',2,'highpass=f=35,equalizer=f=1150:t=q:w=0.9:g=-3.0,equalizer=f=3000:t=q:w=1.0:g=-2.5,highshelf=f=9000:g=1.0')
Mu=np.pad(Mu,((0,max(0,N-len(Mu))),(0,0)))[:N]
corte=np.ones(N,np.float32)                                                # silencios de verdad: la llave que cae, el sonido del drama que se corta
for a,b,fl in [(1.50,2.05,0.0),(36.93,37.72,0.12),(42.46,43.31,0.25)]: corte[int(a*SR):int(b*SR)]=fl
corte=media(corte,1440).astype(np.float32);Mu=Mu*corte[:,None]
hop=480;nf=N//hop
def env_db(x): p=(x[:nf*hop].reshape(nf,hop)**2).mean(1);return 10*np.log10(p+1e-12)
vdb=env_db(V);act=vdb>-42
act=np.convolve(act.astype(float),np.ones(5)/5,'same')>0.2
act=np.array([act[i:i+7].any() for i in range(nf)]);act=np.array([act[max(0,i-22):i+1].any() for i in range(nf)])
mono=Mu.mean(1);mp=(mono[:nf*hop].reshape(nf,hop)**2).mean(1);mdb=10*np.log10(np.convolve(mp,np.ones(20)/20,'same')+1e-12)
VREF=np.median(vdb[vdb>-42]);print('voz ref dB',round(VREF,1))
tgt=np.where(act,VREF-16.5,VREF-8.0)
for t0,d,lv_ in [(0.0,0.47,-3.5),(8.20,0.40,-7.0),(13.30,0.28,-9.0),(25.72,0.35,-15.5),(34.17,0.24,-16.5),(34.41,0.16,-7.0),(36.1,0.8,-7.0),(38.70,0.12,-15.0),(39.38,0.3,-15.5),(39.78,0.3,-8.0),(48.05,1.66,-2.5),(53.6,1.4,-6.5)]:
    i0,i1=int(t0*100),int((t0+d)*100);tgt[i0:i1]=np.maximum(tgt[i0:i1],VREF+lv_)
for t0,t1,lv_ in [(29.35,29.8,-20.5),(0.47,1.52,-20.5),(2.06,2.4,-21.0),(8.62,9.0,-20.5),(10.4,10.8,-21.0),(25.7,26.2,-17.0),(34.6,35.0,-20.0),(47.1,47.95,-21.0)]:   # topes: palabras suaves
    i0,i1=int(t0*100),int(t1*100);tgt[i0:i1]=np.minimum(tgt[i0:i1],VREF+lv_)
g=np.minimum(5.0,tgt-mdb);g=np.where(mdb<-50,np.minimum(g,0),g);g=np.maximum(g,-30.0)
sm=np.zeros(nf);cur=g[0]
for i in range(nf):
    a_=0.30 if g[i]<cur else 0.05;cur+=(g[i]-cur)*a_;sm[i]=cur
gm=np.repeat(10**(sm/20),hop);gm=np.concatenate([gm,np.full(N-len(gm),gm[-1])])
gs=np.repeat(np.where(act,10**(-6/20),1.0),hop);gs=np.concatenate([gs,np.full(N-len(gs),1.0)]);gs=media(gs,1200)
ga=np.repeat(np.where(act,10**(-2.5/20),1.0),hop);ga=np.concatenate([ga,np.full(N-len(ga),1.0)]);ga=media(ga,2400)
out=Mu*gm[:,None]+S*gs[:,None]*10**(-2/20)+SN*10**(-2/20)+A*ga[:,None]+REVB;out[:,0]+=V;out[:,1]+=V
fo_=int(0.05*SR);out[-fo_:]*=np.linspace(1,0.0,fo_)[:,None]                 # casi sin fundido: el final se une con el principio
def wav(path,x):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le',path],input=np.ascontiguousarray(x,dtype=np.float32).tobytes(),check=True)
os.makedirs(BASE+'/mix',exist_ok=True)
wav(BASE+'/mix/premaster.wav',out)
wav(BASE+'/mix/stem_voz.wav',np.stack([V,V],1)+REVB);wav(BASE+'/mix/stem_musica.wav',Mu*gm[:,None])
wav(BASE+'/mix/stem_sfx.wav',S*gs[:,None]*10**(-2/20)+SN*10**(-2/20));wav(BASE+'/mix/stem_amb.wav',A*ga[:,None])
print('listo pico',round(20*np.log10(np.abs(out).max()),1),'dB')
# --- control: qué tan por encima queda la voz de todo lo demás, palabra por palabra (banda 300–4000 Hz) ---
def banda(x):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X[(f<300)|(f>4000)]=0;return np.fft.irfft(X,n=len(x))
resto=banda((out-np.stack([V,V],1)-REVB).mean(1));vb_=banda(V);mal=[]
PAL=[(TL['starts'][str(l['id'])]+w['s'],TL['starts'][str(l['id'])]+w['e'],w['w']) for l in LINES for w in l['words']]
for a,b,w_ in PAL:
    i0,i1=int(a*SR),int(max(b,a+0.08)*SR);sv=10*np.log10((vb_[i0:i1]**2).mean()+1e-12);sr_=10*np.log10((resto[i0:i1]**2).mean()+1e-12)
    if sv-sr_<9: mal.append((round(a,2),w_,round(float(sv-sr_),1)))
print('palabras con menos de 9 dB sobre el fondo:',mal)
if os.environ.get('ANALIZA'):
    W=[float(x) for x in os.environ['ANALIZA'].split(',')]
    for w in W:
        i0,i1=int(w*SR),int((w+0.25)*SR);res=[]
        for t,lab,g_,a,ins in LOG:
            j=int(round(t*SR));k0,k1=max(i0,j),min(i1,j+len(a))
            if k1<=k0: continue
            seg=a[max(0,k0-j-4800):k1-j];seg=banda(seg)[-(k1-k0):]*g_*(gs[k0:k1]*10**(-2/20) if ins else 10**(-2/20))
            res.append((10*np.log10((seg**2).sum()/(i1-i0)+1e-12),lab))
        res.sort(reverse=True);mz=10*np.log10((banda((Mu*gm[:,None]).mean(1)[i0:i1])**2).mean()+1e-12);print('%.2f'%w,'música %.0f |'%mz,' | '.join('%s %.0f'%(l,d) for d,l in res[:4]))
