# Mezcla de la probadita: música que se va limpiando + un sonido por cada cosa que se ve.
# uso: python3 -B mezcla.py <carpeta de trabajo> <carpeta con los efectos .wav> <salida.m4a>
# Los efectos sueltos vienen de la biblioteca sin costo de vidIQ y no se guardan en el repositorio; los demás se fabrican aquí.
import sys,os,subprocess,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve,resample_poly
from ritmo import V,P,TOTAL,AQUI
W,SF,SAL=sys.argv[1:4];SR=48000;N=int(TOTAL*SR);L=N+4*SR;rng=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR;db=lambda x:10**(x/20)
def lee(f):
    a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64);return a
NOM=[q[:-4] for q in os.listdir(SF) if q.endswith('.wav')]
with ThreadPoolExecutor(4) as x: E=dict(zip(NOM,x.map(lambda n:lee(f'{SF}/{n}.wav'),NOM)))
for k in E: E[k]/=np.abs(E[k]).max()+1e-9
E['uy']=lee(AQUI+'/../../motor-v8-por-dentro/sonido/voz/D6.flac');E['uy']/=np.abs(E['uy']).max()
fx=np.zeros((L,2));cu=np.zeros((L,2))                                                    # cu = lo que lleva eco de cuarto con azulejos
def sos(tipo,f): return butter(2,f,tipo,fs=SR,output='sos')
COLA=[(0,1),(.10,1),(.28,.42),(.60,.13),(1.0,.03),(1.6,0)]                                   # los chapuzones se apagan rápido: si no, queda un «shhh» constante
def pon(a,t0,g,ini=0,fin=None,tono=1,hp=None,lp=None,pan=0,fi=.004,fo=.03,eco=0,env=None):
    if isinstance(a,str) and a.startswith('chap') and env is None: env=COLA
    a=(E[a] if isinstance(a,str) else a)[int(ini*SR):None if fin is None else int(fin*SR)].copy()
    if tono!=1: a=np.interp(np.arange(0,len(a)-1,tono),np.arange(len(a)),a)
    if hp: a=sosfilt(sos('high',hp),a)
    if lp: a=sosfilt(sos('low',lp),a)
    n=len(a);f=np.ones(n);k=min(int(fi*SR),n//2);f[:k]=np.linspace(0,1,k);k=min(int(fo*SR),n//2);f[n-k:]*=np.linspace(1,0,k)**1.5
    if env: f*=np.interp(np.arange(n)/SR,*zip(*env))
    a=a*f*db(g);i=int(round(t0*SR));j=min(L,i+n)
    if i<0: a=a[-i:];i=0
    a=a[:j-i];s=np.stack([a*np.sqrt((1-pan)/2)*1.414,a*np.sqrt((1+pan)/2)*1.414],1);fx[i:i+len(a)]+=s
    if eco: cu[i:i+len(a)]+=s*eco
def ruido(d,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),rng.standard_normal(int(d*SR)))
def norma(a): return a/(np.abs(a).max()+1e-9)
# ---------- sonidos fabricados ----------
def gotita(f,d=.15,sube=.75):                                                               # la «voz» de Clara mientras no hay voz: una gotita por sílaba
    t=tt(d);fr=f*(1+sube*(1-np.exp(-t*24)));a=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*22)*np.minimum(t/.003,1);return norma(a+.22*np.sin(4*np.pi*np.cumsum(fr)/SR)*np.exp(-t*34)+.05*ruido(d,2500,7000)*np.exp(-t*90))
def palanca():
    t=tt(.35);a=sum(g*np.sin(2*np.pi*f*t+f)*np.exp(-t*d) for f,g,d in ((143,1.2,38),(610,.6,46),(1130,.7,55),(2370,.5,60),(3910,.35,75)))+.9*ruido(.35,1200,8000)*np.exp(-t*140);b=np.zeros(len(t)+int(.075*SR));b[:len(t)]+=a;b[int(.075*SR):]+=.45*a;return norma(b)
def fiu(d,f0,f1):                                                                           # caída por el tubo: silbido que baja y aire
    t=tt(d);u=t/d;fr=f0*(f1/f0)**(u**.8);e=np.sin(np.pi*np.clip(u,0,1))**.6;return norma((np.sin(2*np.pi*np.cumsum(fr*(1+.006*np.sin(38*t)))/SR)+.25*np.sin(4*np.pi*np.cumsum(fr)/SR))*e+.35*sosfilt(sos('low',2400),ruido(d,300,6000))*e)
def barrido(d,lo,hi):
    t=tt(d);u=t/d;a=np.zeros(len(t));R=rng.standard_normal(len(t))
    for k in range(6): c=lo*(hi/lo)**(k/5);a+=sosfilt(butter(2,[c*.8,min(c*1.25,SR/2.2)],'band',fs=SR,output='sos'),R)*np.exp(-((u-(k/5)*.8-.1)/.18)**2)
    return norma(a)
def aprieta(d):                                                                             # hule entre las rejas
    t=tt(d);u=t/d;f=320+520*u+60*np.sin(2*np.pi*13*t)+rng.standard_normal(len(t)).cumsum()*.02;s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5+np.sin(2*np.pi*np.cumsum(f)/SR);return norma(sosfilt(butter(2,[500,3200],'band',fs=SR,output='sos'),s)*(.35+.65*np.abs(np.sin(2*np.pi*9*t))**2)*np.minimum(1,u*5)*np.minimum(1,(1-u)*14))
# ---------- 1 · el vaso ----------
pon('cristal',V(.075),-15,tono=.93,hp=900,pan=.2);pon('chap_rapido',V(.115),-3,eco=.25);pon('gota2',V(.16),-9,tono=1.2,eco=.4);pon('cristal2',V(.13)-.2,-17,ini=.17,fin=.95,hp=1200,fo=.3)
for i,(q,f) in enumerate(((.225,790),(.335,1050),(.45,1330))): pon(gotita(f),q,-7,eco=.5)
pon('uy',.50,-7.5,eco=.3,pan=.45)
for q,f in ((.90,700),(1.0,840),(1.11,940),(1.22,840),(1.38,940),(1.56,1190)): pon(gotita(f,.13),q,-10,eco=.5)
for i,(q,p) in enumerate(((.62,-.4),(1.02,.3),(1.45,.1),(1.83,-.2))): pon('gota1',q,-25,tono=1.1+.15*i,pan=p)          # gotas que resbalan
pon(barrido(.42,300,3600),1.94,-9,pan=-.1);pon('fium',2.10,-13,fin=.5)
# ---------- 2 · el inodoro ----------
pon(palanca(),V(2.535),-5,pan=-.35,eco=.5);pon('flush2',V(2.60)-.15,-6,fin=2.1,fo=.5,eco=.35);pon('flush1',V(3.30)-3.45,-7,ini=3.45,fin=4.55,fo=.25,eco=.3,lp=5200)
for i in range(7): q=V(3.45+.082*i);pon('burb_pop',q,-15+i,tono=1.15-.09*i,fin=.12,eco=.3)                               # glu, glu, glu… por el hoyo
pon('ola2',4.5-1.02,-7,ini=.2,fin=3.2,fo=1.1);pon('hundirse',4.42,-10,lp=1400)
# ---------- 3 · las peceras ----------
AIRE=[(V(6.22),V(6.62)),(V(7.50),V(7.86)),(V(9.38),V(9.72)),(V(10.68),V(11.06)),(V(12.30),V(12.62)),(V(13.58),V(13.92))]
am=E['bajo_agua'];am=np.concatenate([am[:-SR]]*4);c=np.arange(len(am))/SR+4.7;e=np.interp(c,[4.7,5.0,14.6,15.6,15.8],[0,1,1,.6,0])
for a_,b_ in AIRE: e*=1-.8*np.clip(np.minimum((c-a_)/.10,(b_-c)/.10),0,1)
pon(am*e,4.7,-19,lp=900)
pon('chap_pool',V(4.36),-3.5,fin=1.3,fo=.7,lp=7000);pon('hundirse',V(4.38),-6,fo=.8);pon('juguete',V(4.62),-19,tono=.92,lp=2600,pan=.3)
pon(aprieta(V(5.80)-V(5.40)),V(5.40),-13,lp=2600);pon('hule',V(5.80)-.54,-12,ini=.40,fin=1.0,lp=4000);pon('burb_pop',V(5.80),-6,tono=1.35,fin=.16)
for a_,b_ in (AIRE[0],AIRE[2],AIRE[4]): pon('arroyo',a_,-14,ini=2.6,fin=2.6+(b_-a_)+.10,fi=.06,fo=.12,hp=500)          # resbala por la canaleta
pon('chap_charco',V(6.71),-5,fin=1.4,fo=.8);pon('gota3',V(6.76),-12,tono=.8,lp=2500);pon('arena',0,-60) if 'arena' in E else None
sa=sosfilt(sos('low',5200),ruido(1.0,1800,9000))*np.sin(np.pi*np.clip(tt(1.0)/1.0,0,1))**2;pon(norma(sa),V(6.85),-31)       # la arena se asienta
pon(fiu(V(7.92)-V(7.60),1250,330),V(7.60),-15,eco=.4)
pon('chap_pool',V(7.95),-4,tono=1.12,fin=1.3,fo=.7);pon('burb_sube',V(7.96),-9,ini=.3,fin=.3+V(9.42)-V(7.96),fi=.05,fo=.25);pon('burb_flujo',V(8.0),-12,ini=1.0,fin=3.2,fo=.5)
for i,(q,p) in enumerate(((8.18,-.4),(8.36,.3),(8.55,.45),(8.74,-.3),(8.92,.1),(9.08,-.2))): pon('mordida',V(q),-15,tono=1.55+.12*(i%3),pan=p,fin=.22)
pon('chap_rapido',V(9.79),-5,tono=1.1);pon('gota2',V(9.83),-10,tono=1.05)
pon(aprieta(V(10.49)-V(10.12)),V(10.12),-20,tono=1.25);pon('burb_pop',V(10.50),-7,tono=1.6,fin=.14);pon('burb_una',V(10.52)-.1,-17,tono=1.4)
pon(fiu(V(11.08)-V(10.80),1400,420),V(10.80),-16,eco=.4)
pon('chap_charco',V(11.11),-4.5,tono=1.1,fin=1.3,fo=.7);pon('siseo',V(11.35),-23,fo=.5,hp=2500);pon('gota2',V(11.16),-11,tono=1.2)
pon('chap_rapido',V(12.69),-5.5,tono=1.2);pon('neon',V(12.80),-13);zu=np.sin(2*np.pi*120*tt(1.2))+.5*np.sin(2*np.pi*240*tt(1.2))+.3*np.sin(2*np.pi*480*tt(1.2)+1);pon(norma(zu),V(12.9),-29,fi=.2,fo=.3)
pon('escarcha',V(13.02)-.35,-14,fin=2.0,fo=.9,hp=700);pon('brillo',V(13.02),-13,tono=1.15)
pon(fiu(V(13.98)-V(13.70),1500,480),V(13.70),-17,eco=.3)
# ---------- 4 · bajo la tierra y de vuelta al vaso ----------
pon('mojado1',V(13.99),-9);pon('chap_rapido',V(14.0),-9,tono=1.3,lp=5000)
for i,q in enumerate((14.12,14.23,14.33,14.42)): pon('gota2',V(q),-13-i,tono=1.0-.12*i,lp=3000,eco=.2)
pon('ola',15.75-1.36,-8,ini=.45,fin=3.0,fo=1.0);pon('vaso_llena',15.74,-10,fin=.9,fo=.4)
t=tt(.46);pon(norma(sosfilt(butter(2,[300,3000],'band',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.sin(2*np.pi*np.cumsum(260+520*(t/.46)**1.4)/SR)),15.76,-17)   # el vaso se llena: el tono sube
pon('chap_rapido',V(15.015),-2.5,eco=.25);pon('gota2',V(15.05),-9,tono=1.25,eco=.4);pon('cristal2',V(15.03)-.2,-16,ini=.17,fin=.95,hp=1200,fo=.3);pon('brillo',V(15.04),-14)
for q,f in ((16.40,840),(16.49,940),(16.58,1060)): pon(gotita(f,.12),q,-11,eco=.5)
for q,f in ((16.655,1190),(16.80,1580)): pon(gotita(f,.17),q,-7,eco=.6)
pon('cristal',16.65,-7,eco=.5);pon('gota1',17.10,-14,tono=1.6,eco=.6)
pon(barrido(.55,900,250),17.35,-25,pan=.5);pon('hundirse',V(16.44),-7,fin=1.0,fo=.6);pon('burb_una',V(16.47),-12,fo=.2);pon('gota3',V(16.50),-13,tono=1.2,fin=.4,fo=.2)
# eco de cuarto con azulejos
q=tt(.75);ir=np.stack([rng.standard_normal(len(q)),rng.standard_normal(len(q))],1)*np.exp(-q*9)[:,None];ir=sosfilt(butter(2,[350,6500],'band',fs=SR,output='sos'),ir,axis=0);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0));fx+=np.stack([fftconvolve(cu[:,i],ir[:,i])[:L] for i in (0,1)],1)*.55
# ---------- la música, que se limpia ----------
m=np.load(W+'/musica.npy').astype(np.float64);mu=m[0]*1.0+m[1]*1.5+m[2]*.92;FC=[260,500,1000,2000,4000,8000,19000]
AB=[(0,19000),(3.15,19000),(4.30,700),(4.55,300),(4.90,430),(4.95,620),(6.3,800),(7.2,1150),(8.5,1300),(8.55,2000),(10.35,3400),(11.65,3600),(11.7,6200),(13.45,7000),(13.5,9000),(13.95,19000),(14.80,19000),(14.95,3000),(15.6,1900),(15.8,900),(16.12,2500),(16.2,19000),(18,19000)]
x=np.log2(np.interp(np.arange(N)/SR,[a for a,_ in AB],[np.log2(b) for _,b in AB])**1) if False else np.interp(np.arange(N)/SR,[a for a,_ in AB],[np.log2(b) for _,b in AB]);lf=np.log2(FC)
def filtra(k): return sosfiltfilt(butter(2,FC[k],'low',fs=SR,output='sos'),mu,axis=0) if FC[k]<19000 else mu
with ThreadPoolExecutor(4) as ex: ve=list(ex.map(filtra,range(len(FC))))
mf=np.zeros_like(mu)
for k in range(len(FC)): w=np.interp(x,lf,np.eye(len(FC))[k]);mf+=ve[k]*w[:,None]
mf*=db(np.interp(x,[8,9,10,11,12,13,14.2],[6.5,5.5,4,2.5,1.2,.4,0]))[:,None]
# se agacha tantito en cada chapuzón para que el agua se oiga
du=np.ones(N)
for q in (V(.115),V(4.38),V(6.72),V(7.96),V(9.80),V(11.12),V(12.70),V(15.02)): i=int(q*SR);n=int(.30*SR);du[i:i+n]*=1-.35*np.exp(-np.arange(min(n,N-i))/SR/.11)
q=np.arange(N)/SR;du*=1-.55*np.clip(np.minimum((q-4.15)/.2,(4.95-q)/.06),0,1);du*=1-.35*np.clip(np.minimum((q-15.45)/.2,(16.2-q)/.05),0,1)
mf*=du[:,None];mf[:144]*=np.linspace(0,1,144)[:,None];mf[-480:]*=np.linspace(1,0,480)[:,None]
fx[:4*SR]+=fx[N:N+4*SR];fx=fx[:N]                                                       # las colas del final suenan al principio: el video da la vuelta sin corte
G=dict(mus=float(os.environ.get('MUS','0.5')),fx=float(os.environ.get('FX','0')));s=mf*db(G['mus'])+fx*db(G['fx'])
rm=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9)
for a_,b_ in ((0,2.25),(2.25,4.5),(4.95,7.2),(7.2,8.55),(8.55,10.35),(10.35,11.7),(11.7,13.5),(13.5,14.85),(14.85,16.2),(16.2,18)): i,j=int(a_*SR),int(b_*SR);print(f'{a_:5.2f}-{b_:5.2f}  música {rm(mf[i:j]*db(G["mus"])):6.1f}  efectos {rm(fx[i:j]):6.1f}')
os.makedirs(os.path.dirname(SAL),exist_ok=True);(s*.5).astype(np.float32).tofile(W+'/m.f32')
R=['-f','f32le','-ac','2','-ar',str(SR),'-i',W+'/m.f32'];q=subprocess.run(['ffmpeg','-nostdin','-hide_banner',*R,'-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(q[q.rindex('{'):q.rindex('}')+1]);g=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*R,'-af',f'volume={g}dB,alimiter=limit=0.86:attack=2:release=60:level=false','-c:a','aac','-b:a','224k',SAL],check=True)
q=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',SAL,'-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(q[q.rindex('{'):q.rindex('}')+1]);print('queda en',j['input_i'],'LUFS, pico',j['input_tp'],'dB, variación',j['input_lra'],'subió',round(g,1))
