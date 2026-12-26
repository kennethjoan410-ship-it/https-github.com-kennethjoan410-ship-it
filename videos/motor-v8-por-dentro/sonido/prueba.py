# Sonido completo de la prueba de 13.9 s: motor (con el orden real), voz de Don Chepe, música original y un sonido para cada cosa que se ve.
# uso: python3 -B sonido/prueba.py <carpeta de trabajo> <L01.wav> <L02.wav> [salida.m4a]
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter
AQ=os.path.dirname(os.path.abspath(__file__));V=os.path.dirname(AQ);sys.path.insert(0,AQ)
import motor as M,banda as BA
from banda import BAJO,LIMPIA,MUTE,ROCK,ORG,PAD,CAMP,CUER,TROMB,DR
SR=48000;W=sys.argv[1];VOCES=sys.argv[2:4];SAL=sys.argv[4] if len(sys.argv)>4 else V+'/assets/audio.m4a';os.makedirs(W,exist_ok=True);os.makedirs(os.path.dirname(SAL),exist_ok=True)
TI=json.load(open(V+'/tiempos.json'));D=TI['dur'];N=int(round(D*SR));T=np.arange(N)/SR;VOZ=-19.0;rng=np.random.default_rng(8)
J=json.loads(subprocess.run(['node',AQ+'/giro.mjs',str(D)],capture_output=True,text=True,check=True).stdout);C=J['C'];B=J['B'];FI=np.array(J['fi'])
db=lambda x:10**(x/20);ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));filt=M.filt
def ff(args,x=None,ch=1): r=subprocess.run(['ffmpeg','-loglevel','error']+(['-f','f32le','-ar',str(SR),'-ac','1','-i','-'] if x is not None else [])+args+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],input=None if x is None else np.ascontiguousarray(x,np.float32).tobytes(),capture_output=True,check=True);a=np.frombuffer(r.stdout,np.float32).astype(np.float64);return a if ch==1 else a.reshape(-1,2)
def oido(a): return lfilter([1,-2,1],[1,-1.99004745483398,0.99007225036621],lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,0.73248077421585],a,axis=0),axis=0)
def media(x,k): c=np.concatenate([[0.0],np.cumsum(x)]);n=len(x);a=np.arange(n)-(k-1)//2;return (c[np.clip(a+k,0,n)]-c[np.clip(a,0,n)])/k
def fuerza(a,v=.05): k=max(1,min(int(v*SR),len(a)));c=np.concatenate([[0.0],np.cumsum(oido(a)**2)]);return 10*np.log10((c[k:]-c[:-k]).max()/k+1e-12)
def orilla(a,fi=.003,fo=.03):
    a=np.array(a,float);i,o=min(len(a),int(fi*SR)),min(len(a),int(fo*SR));a[:i]*=np.linspace(0,1,i) if i else 1
    if o: a[-o:]*=np.linspace(1,0,o)**1.5
    return a
def suma(bus,a,t,g=1.0,pan=0.0):
    i=int(round(t*SR));a=a[-i:] if i<0 else a;i=max(i,0);a=a[:max(0,N-i)]
    if len(a): p=np.interp(np.linspace(0,1,len(a)),np.linspace(0,1,len(pan)),pan) if np.ndim(pan) else pan;bus[i:i+len(a),0]+=a*g*np.cos((p+1)*np.pi/4)*1.414;bus[i:i+len(a),1]+=a*g*np.sin((p+1)*np.pi/4)*1.414
FX=np.zeros((N,2));LOG=[]
def ev(t,x,nivel,pan=0.0,que='',fi=.002,fo=.04): x=orilla(x,fi,fo);suma(FX,x,t,db(VOZ+nivel-fuerza(x)),pan);LOG.append((round(t,2),que,nivel))
t_=lambda s:np.arange(int(s*SR))/SR
ruido=lambda s,lo,hi,o=2:filt(rng.standard_normal(int(s*SR)),lo,hi,o)
def tono(f,s,d,arm=((1,1),)): t=t_(s);return sum(a*np.sin(2*np.pi*f*m*t+rng.uniform(0,6))*np.exp(-t*m**.35/d) for m,a in arm)
def barrido(f0,f1,s,d,k=.06): t=t_(s);f=f1+(f0-f1)*np.exp(-t/k);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)
def pop(f=520,s=.10): t=t_(s);return np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t/.012)))/SR)*np.exp(-t/.022)
def metal(f,s=.6,d=.16,q=1): z=np.random.default_rng(q);t=t_(s);return sum(a*np.sin(2*np.pi*f*m*z.uniform(.99,1.01)*t+z.uniform(0,6))*np.exp(-t/(d*k)) for m,a,k in((1,1,1.3),(2.76,.7,.9),(5.40,.45,.6),(8.93,.28,.4),(13.3,.15,.25)))
def sopla(s,f0,f1,pico=.6,Q=1.2):   # aire que pasa: ruido con un filtro que se mueve
    n=int(s*SR);x=rng.standard_normal(n);y=np.zeros(n);u=np.arange(n)/n;f=f0*(f1/f0)**u;a=np.sin(np.pi*u**(np.log(.5)/np.log(pico)))**2;b1=b2=0.0;g=2*np.sin(np.pi*np.minimum(f,7000)/SR)
    for i in range(n): b2+=g[i]*b1;h=x[i]-b2-b1/Q;b1+=g[i]*h;y[i]=b1
    return y*a
def bum(c,largo=.55,f=(190,66),aire=.85,semilla=0):   # una explosión en cámara lenta: golpe hondo + bocanada de fuego
    z=np.random.default_rng(100+c+semilla);p=1+.03*((c*37)%7-3)/3;a=barrido(f[0]*p,f[1]*p,largo,largo*.34,.045);a=np.tanh(2.6*a)/np.tanh(2.6);r=filt(z.standard_normal(int(largo*SR)),110,1500)*(1-np.exp(-t_(largo)/.006))*np.exp(-t_(largo)/(largo*.20));r/=np.abs(r).max();k=filt(z.standard_normal(int(.02*SR)),900,4200)*np.exp(-t_(.02)/.004);a[:len(k)]+=.22*k/np.abs(k).max();return a+aire*r

# ---------- voz ----------
def voz(f,l):
    a=ff(['-i',f,'-af','highpass=f=75']);k=480;e=10*np.log10(media(a**2,1920)[::k]+1e-12);act=e>e.max()-26;a=a*db(VOZ-10*np.log10(np.mean(10**(e[act]/10))));m=ff(['-af','acompressor=threshold=-24dB:ratio=2.5:attack=6:release=110:makeup=1.6,equalizer=f=3200:t=q:w=1.2:g=1.8,alimiter=limit=0.80:level=false'],a);e=10*np.log10(media(m**2,1920)[::k]+1e-12);return m*db(VOZ-10*np.log10(np.mean(10**(e[act]/10))))
VV=np.zeros((N,2));VO=np.zeros(N)
for f,l in zip(VOCES,TI['lineas']): a=voz(f,l);suma(VV,a,l['t'],1.0,-.04);i=int(l['t']*SR);a=a[:N-i];VO[i:i+len(a)]+=a

# ---------- motor ----------
P,VEL=M.giro_oido(FI,C);E=M.explosiones(P);RA=np.interp(T,np.arange(len(VEL))/1000,VEL)/50     # RA: 1 = tiempo normal, casi 0 = cámara lenta
MO=M.tocar(P,D);viva=ss(.10,.42,RA);den=(ss(2.0,2.9,T)*(1-ss(C['f']-.01,C['f']+.01,T)))                # den: ¿la cámara está adentro?
MO=MO*(viva*(.55+.45*ss(0,.10,T)))[:,None];MO/=np.sqrt((oido(MO[int(.4*SR):int(1.2*SR)].mean(1))**2).mean())
MO=MO*db(VOZ-5.0+1.5*ss(C['e']+.6,C['e']+1.5,T)*(1-ss(C['f'],C['f']+.05,T))-1.0*ss(C['f'],C['f']+.05,T))[:,None]
MO=MO+filt(MO,None,260)*(den*.6)[:,None]
for t,c,g in E:                                                                                             # cuando va lento, cada explosión se oye una por una
    r=np.interp(t,np.arange(len(VEL))/1000,VEL)/50
    if r>.22: continue
    pan=-.38 if c%2 else .38;k=1-np.clip((r-.10)/.12,0,1)
    if abs(t-6.334)<.02: continue                                                                           # la grande va aparte
    lej=C['c']<t<C['d'];ev(t,bum(c,.42 if t>C['d'] else .75),(-3.5 if t>C['d'] else -4.5)-7*lej+20*np.log10(k+1e-3)*.6-(3.5 if C['c']-.3<t<C['c'] else 0),pan*(.6 if lej else 1),f'explota el {c}')

# ---------- lo que se ve ----------
ev(.10,pop(430),-15,-.2,'título');ev(.24,pop(560),-15,.2,'título')
x=sopla(1.95,260,1900,.62);ev(1.42,x,-10,[-.3,.5],'la cámara vuela adentro',.05,.2)
for i,(q,k) in enumerate(((1.38,93),(1.56,97),(1.74,100),(1.92,104),(2.10,105),(2.28,109),(2.46,112))): ev(q,tono(440*2**((k-69)/12),1.1,.34,((1,1),(2.0,.25),(3.01,.10))),-19+i*.4,-.5+i*.16,'el metal se vuelve vidrio',.012,.3)
t=t_(1.5);ev(1.32,filt(rng.standard_normal(len(t)),5200,11000)*np.sin(np.pi*np.clip(t/1.5,0,1))**2*(.6+.4*np.sin(2*np.pi*23*t)),-24,[-.6,.6],'brillo del vidrio',.05,.3)
ev(C['c']-.02,barrido(82,38,.7,.26,.09),-8,0,'entra al cilindro');x=np.concatenate([metal(1180,.7,.20,3)]);ev(C['c']+.16,x,-17,-.25,'la llave aparece');ev(C['c']+.33,metal(1560,.35,.07,5),-20,-.35,'Don Chepe cae en la llave');ev(C['c']+.41,metal(1830,.30,.06,6),-20,-.1,'Tavo cae en la llave')
ev(4.12,pop(620),-13,.35,'letrero bujía')
ch=np.array([0.0]*N);cg=np.interp(T,np.arange(len(FI))/1000,FI)%720;cg=np.where(cg>360,cg-720,cg);sp=ss(-28,-24,cg)*(1-ss(-9,-5,cg))*(T>C['c'])*(T<C['d'])           # chispa: suena mientras se ve
z=rng.standard_normal(N);arco=filt(z,1800,8200)*(.30+.70*(media((rng.random(N)<.0012).astype(float),260)*260>0))*(1+.6*np.sign(np.sin(2*np.pi*117*T)));arco+=.5*filt(np.sign(np.sin(2*np.pi*117*T)),1200,6000)
i0,i1=np.nonzero(sp>.02)[0][[0,-1]];ev(i0/SR,(arco*sp)[i0:i1],-16,.42,'chispa de la bujía',.02,.05);ev(i0/SR,filt(rng.standard_normal(int(.03*SR)),2500,11000)*np.exp(-t_(.03)/.005),-10,.42,'¡tzk!')
t=t_(1.35);sube=np.sin(2*np.pi*np.cumsum(120*2**(t/1.35*1.6))/SR)*(t/1.35)**2;ev(4.98,sube+.3*filt(rng.standard_normal(len(t)),300,1600)*(t/1.35)**2,-19,.1,'aprieta y aprieta',.1,.02)
tb=6.350;big=bum(1,1.35,(230,58),1.05,9);fu=filt(rng.standard_normal(int(1.9*SR)),140,2400)*(1-np.exp(-t_(1.9)/.03))*np.exp(-t_(1.9)/.50);ev(tb,big,1.5,.12,'¡PUM!',.001,.4);ev(tb+.02,fu,-9,[.35,-.05],'bocanada de fuego',.02,.4);ev(tb+.05,metal(640,1.0,.30,7),-21,-.3,'la llave tiembla')
v=np.gradient(FI,.001);vv=np.interp(T,np.arange(len(v))/1000,v)*(T>tb+.08)*(T<C['d']);vv=media(np.clip(vv/70,0,1),4800);i0=int((tb+.08)*SR);i1=int(C['d']*SR);ev(tb+.08,(filt(z,240,1150)*vv)[i0:i1],-20,[.3,-.1],'el pistón baja',.1,.05)
ev(7.72,pop(560),-13,-.4,'letrero pistón');ev(9.40,pop(700),-13,-.3,'letrero cigüeñal');ev(C['d']-.16,sopla(.34,500,2600,.7),-14,[-.4,.4],'cambio');ev(C['e']-.12,sopla(.30,600,3000,.7),-15,[.4,-.4],'cambio')
ev(11.70,barrido(210,92,.22,.07,.02)+.5*np.pad(ruido(.03,900,5000)*np.exp(-t_(.03)/.006),(0,int(.22*SR)-int(.03*SR))),-9,0,'letrero 200 explosiones')
ev(C['f']-.10,sopla(.26,900,3600,.7),-14,[.3,-.3],'de regreso al taller');ev(12.84,sopla(.20,500,1500,.5),-17,.3,'Tavo salta')
for q in (13.10,13.56): ev(q,barrido(170,88,.10,.030,.012)+.35*np.pad(ruido(.025,700,3500)*np.exp(-t_(.025)/.005),(0,int(.10*SR)-int(.025*SR))),-11,.3,'tenis de Tavo')
ev(13.34,sopla(.18,500,1500,.5),-19,.3,'Tavo salta otra vez')

# ---------- música: el ritmo de la batería es el del motor ----------
b=BA.Banda(D);m=B/2;c0=C['c']-B*9;A_=[45,52,57]
def riff(t,L,v=96):
    for p,k in L: b.n(t+p*m,m*.82,BAJO,k,v)
for q in (0,): b.g(c0-m,38,84);b.g(c0-m*.5,38,96)
b.g(c0,36,108);b.g(c0,57,74);b.ac(c0,B*.8,LIMPIA,[57,61,64,69],88,.008);b.n(c0,m*.8,BAJO,33,108)
t=c0+B;BA.bateria_v8(b,t,m,96);riff(t,((0,33),(1,45),(2,43),(3,33),(4,40),(5,33),(6,36),(7,37)),104)
for p,N_ in ((0,[57,61,64,67]),(3,[57,61,64,67]),(5,[57,62,66,69]),(6,[57,61,64,67])): b.ac(t+p*m,m*.7,LIMPIA,N_,84,.006)
for p in range(8): b.n(t+p*m,m*.4,MUTE,45 if p%3 else 57,72)
t+=4*B;BA.bateria_v8(b,t,m,90);riff(t,((0,33),(1,45),(2,43),(3,33)),98)
c=C['c'];b.cc(c-.3,PAD,11,0)
for i in range(30): b.cc(c+i*.08,PAD,11,30+70*i/29)
for k in (45,52,59,61): b.n(c,6*B*.98,PAD,k,74,False)
for i in range(12): b.g(c+i*B,37 if i%4==2 else 42,48 if i%2 else 58)
for i,k in enumerate((57,59,61,64,66,69)): b.n(c+(6+i*.98)*m,m*1.6,CUER,k,46+7*i,False)
t=c+6*B;b.n(t,B*1.9,BAJO,33,112);b.g(t,49,70)
for k in (50,57,62,66): b.n(t,3*B,PAD,k,80,False)
for k in (52,59,64,68): b.n(t+3*B,3*B*.98,PAD,k,80,False)
for i,k in enumerate((45,44,42,40,38,40)): b.n(t+i*B,B*.9,BAJO,k,88)
for i,k in enumerate((81,80,78,76,74,76)): b.n(t+i*B,B*1.2,CAMP,k,50)
t=C['d'];BA.bateria_v8(b,t,m,108);riff(t,((0,33),(1,33),(2,45),(3,33),(4,36),(5,33),(6,38),(7,40)),110)
for p in range(8): b.n(t+p*m,m*.45,MUTE,45,84);b.n(t+p*m,m*.45,MUTE,52,76)
b.ac(t,m*1.4,ROCK,A_,84);b.ac(t+3*m,m*1.4,ROCK,A_,80);b.ac(t+6*m,m*.8,ROCK,[50,57,62],84);b.ac(t+7*m,m*.8,ROCK,[52,59,64],86)
t=C['e'];BA.bateria_v8(b,t,m,112);b.g(t,49,92)
for i in range(16): b.g(t+4*B+i*B/8,38,44+4.6*i)
for i in range(4): b.g(t+(4+i*.5)*B,36,100)
riff(t,((0,33),(1,45),(2,33),(3,45),(4,38),(5,50),(6,38),(7,50),(8,40),(9,40),(10,40),(11,40)),112)
for p,N_ in ((0,A_),(4,[50,57,62]),(8,[52,59,64])): b.ac(t+p*m,4*m*.92,ROCK,N_,90)
for p in range(12): b.n(t+p*m,m*.4,MUTE,(45,45,45,45,50,50,50,50,52,52,52,52)[p],80)
for p,k in ((0,69),(1,72),(2,73),(3,76),(4,78),(5,76),(6,74),(7,78),(8,80),(9,83),(10,85),(11,88)): b.n(t+p*m,m*.8,TROMB,k-12,72+2*p)
t=C['f'];b.g(t,49,108);b.g(t,36,118);b.n(t,B*.9,BAJO,33,118);b.ac(t,B*.9,ROCK,[45,52,57,61],96);b.ac(t,B*.7,LIMPIA,[57,61,64,69],96,.006);b.ac(t,.35,TROMB,[57,61,64],84)
for p,k in ((1.5,40),(2,43),(2.5,44)): b.n(t+p*B,m*.8,BAJO,k,108);b.g(t+p*B,38 if p!=2 else 36,98);b.ac(t+p*B,m*.6,LIMPIA,[k+12,k+19],84)
ES=b.suena(W+'/musica')
# la música también se pone lenta cuando el tiempo se pone lento (de 1.35 a 2.75 s)
r=np.where(T<2.9,np.exp(np.log(.22)*ss(1.32,2.55,T)),1.0);pos=np.cumsum(r)-r[0]
def lenta(x): y=np.stack([np.interp(pos,np.arange(N),x[:,k]) for k in(0,1)],1)*(1-ss(2.0,2.85,T))[:,None];y2=x*(T>=C['c']-.30)[:,None];return np.where((T<2.9)[:,None],y,y2)
ES={k:lenta(x) for k,x in ES.items()}
niv=lambda x,a,z:10*np.log10((oido(x[int(a*SR):int(z*SR)].mean(1))**2).mean()+1e-12)
SEC=[0,1.4,C['c'],tb,C['d'],C['e'],C['f'],D];META=[-25,-30,-29,-28,-24.5,-24,-24.5];su=sum(ES.values());g=np.zeros(N)
for a,z,me in zip(SEC,SEC[1:],META): g[int(a*SR):int(z*SR)]=np.clip(me-niv(su,a,z),-14,14)
g=db(media(g,int(.14*SR)))
e=np.sqrt(media(VO**2,2400));p=np.clip((20*np.log10(e+1e-6)-(VOZ-22))/12,0,1);k=int(.10*SR);p=np.concatenate([p[k:],np.zeros(k)]);q=np.zeros(N//480+1);u=0.0
for i in range(len(q)): x=p[min(i*480,N-1):i*480+480].max() if i*480<N else 0;u=x if x>u else max(x,u-.022);q[i]=u
hab=media(np.interp(np.arange(N),np.arange(len(q))*480,q),2400);bp=butter(2,[600,4600],'band',fs=SR,output='sos')
def aparta(x,d,d2=0): v=sosfiltfilt(bp,x,axis=0);return (x-v)*db(d2*hab)[:,None]+v*db(d*hab)[:,None]
MU=aparta(sum(filt(x,45)*{'ritmo':1.12,'armonia':1.0,'melodia':.9}[k] for k,x in ES.items())*g[:,None],-9,-4);MO=aparta(MO,-8,-3.5);FX=aparta(FX,-3,-1)
# guardián: si algo tapa una palabra, baja solito en ese pedacito
bv=butter(3,[300,4000],'band',fs=SR,output='sos');bg=butter(2,[260,4600],'band',fs=SR,output='sos');G=np.zeros(N);a1=sosfilt(bv,VV,axis=0)**2;a2=sosfilt(bv,MU+FX+MO,axis=0)**2
for l in TI['lineas']:
    for w,t0,t1 in l['w']:
        i,k=int(t0*SR),int(t1*SR);f=10*np.log10(a1[i:k].mean()/(a2[i:k].mean()+1e-15))
        if f<12: G[max(i-1200,0):k+1200]=np.minimum(G[max(i-1200,0):k+1200],-min(10,(12-f)*1.25))
G=db(media(G,2400));MU,FX,MO=[(lambda v:x-v+v*G[:,None])(sosfiltfilt(bg,x,axis=0)) for x in(MU,FX,MO)];RESTO=MU+FX+MO;mix=VV+RESTO;pk=abs(mix).max()
mix=np.where(abs(mix)>.7,np.sign(mix)*(.7+.3*np.tanh((abs(mix)-.7)/.3)),mix)
def guarda(f,x): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=np.ascontiguousarray(x,np.float32).tobytes(),check=True)
pm=W+'/premaster.wav';guarda(pm,mix);[guarda(f'{W}/{n}.wav',x) for n,x in(('c_voz',VV),('c_musica',MU),('c_motor',MO),('c_efectos',FX))]
r=subprocess.run(['ffmpeg','-i',pm,'-af','loudnorm=I=-14:TP=-1.8:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1]);gan=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',pm,'-af',f'volume={gan:.2f}dB,aresample=192000,alimiter=limit={db(-1.9):.4f}:attack=3:release=60:level=false,aresample=48000,afade=t=in:d=0.010,afade=t=out:st={D-.05}:d=0.05','-ar','48000','-c:a','aac','-b:a','192k',SAL],check=True)
a2=sosfilt(bv,RESTO,axis=0)**2;m_=sorted((10*np.log10(a1[int(t0*SR):int(t1*SR)].mean()/(a2[int(t0*SR):int(t1*SR)].mean()+1e-15)),w) for l in TI['lineas'] for w,t0,t1 in l['w']);print('palabras más tapadas (dB arriba de lo demás):',' '.join('%s %.1f'%(w,x) for x,w in m_[:8]),'· mediana %.1f'%np.median([x for x,_ in m_]))
print('sección       voz  música  motor efectos');[print('%5.2f-%5.2f %6.1f %6.1f %6.1f %6.1f'%(a,z,niv(VV,a,z),niv(MU,a,z),niv(MO,a,z),niv(FX,a,z))) for a,z in zip(SEC,SEC[1:])]
r=subprocess.run(['ffmpeg','-i',SAL,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print('final:',*[x.strip() for x in r[r.rindex('Summary'):].splitlines() if any(k in x for k in('I:','LRA:','Peak:'))],'| pico antes',round(20*np.log10(pk),1),'|',len(LOG),'sonidos ·',len(E),'explosiones que se oyen')
