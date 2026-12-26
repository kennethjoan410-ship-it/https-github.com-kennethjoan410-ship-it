# El sonido completo del video: voces, motor (con el orden real de encendido), música original y un sonido para cada cosa que se ve.
# uso: python3 -B sonido/mezcla.py <carpeta con voz_chepe.wav y voz_tavo.wav (las escribe armar.py)> <carpeta con los sonidos sueltos> [salida.m4a]
import sys,os,re,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter,stft,istft
AQ=os.path.dirname(os.path.abspath(__file__));V=os.path.dirname(AQ);sys.path.insert(0,AQ)
import motor as M,banda as BA,musica as MUS
SR=48000;W_,SF=sys.argv[1],sys.argv[2];SAL=sys.argv[3] if len(sys.argv)>3 else V+'/assets/audio.m4a';os.makedirs(os.path.dirname(SAL),exist_ok=True)
J=json.loads(subprocess.run(['node',AQ+'/giro.mjs'],capture_output=True,text=True,check=True).stdout);B,RPM,D,S,TMETA=J['B'],J['RPM'],J['DUR'],J['S'],J['TMETA'];FI=np.array(J['fi']);VR=RPM*6
LI=json.load(open(W_+'/lineas.json'));KS=list(S);N=int(round(D*SR));T=np.arange(N)/SR;VOZ=-19.0;rng=np.random.default_rng(8)
FIN=lambda k:S[KS[KS.index(k)+1]] if KS.index(k)+1<len(KS) else D
P=lambda k,p:S[k]+p*B
def _w(i,n): l=next(l for l in LI if l['id']==i and l['n']<=n<l['n']+len(l['w']));return l['w'][n-l['n']]
W=lambda i,n:_w(i,n)[1]
WE=lambda i,n:_w(i,n)[2]
db=lambda x:10**(x/20);ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));filt=M.filt
def ff(args,x=None,ch=1): r=subprocess.run(['ffmpeg','-nostdin' if x is None else '-y','-loglevel','error']+(['-f','f32le','-ar',str(SR),'-ac','1','-i','-'] if x is not None else [])+args+['-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],input=None if x is None else np.ascontiguousarray(x,np.float32).tobytes(),capture_output=True,check=True);a=np.frombuffer(r.stdout,np.float32).astype(np.float64);return a if ch==1 else a.reshape(-1,2)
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
def pega(a,b,g=1.0): a=np.array(a,float);n=max(len(a),len(b));return np.pad(a,(0,n-len(a)))+g*np.pad(b,(0,n-len(b)))
def tono(f,s,d,arm=((1,1),)): t=t_(s);return sum(a*np.sin(2*np.pi*f*m*t+rng.uniform(0,6))*np.exp(-t*m**.35/d) for m,a in arm)
def barrido(f0,f1,s,d,k=.06): t=t_(s);f=f1+(f0-f1)*np.exp(-t/k);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)
def desliza(f0,f1,s,arm=((1,1),(2,.3))): t=t_(s);p=2*np.pi*np.cumsum(f0*(f1/f0)**(t/s))/SR;return sum(a*np.sin(m*p) for m,a in arm)
def pop(f=520,s=.10): t=t_(s);return np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t/.012)))/SR)*np.exp(-t/.022)
def metal(f,s=.6,d=.16,q=1): z=np.random.default_rng(q);t=t_(s);return sum(a*np.sin(2*np.pi*f*m*z.uniform(.99,1.01)*t+z.uniform(0,6))*np.exp(-t/(d*k)) for m,a,k in((1,1,1.3),(2.76,.7,.9),(5.40,.45,.6),(8.93,.28,.4),(13.3,.15,.25)))
def aire(s,f0,f1,pico=.6,Q=1.2):   # aire que pasa: ruido con un filtro que se mueve
    n=int(s*SR);f,t,Z=stft(rng.standard_normal(n),SR,nperseg=1024,noverlap=768);u=np.clip(t/s,0,1);c=(f0*(f1/f0)**u)[None,:];r=np.maximum(f,20)[:,None]/c;Z=Z/np.sqrt(1+(Q*2.2*(r-1/r))**2);y=istft(Z,SR,nperseg=1024,noverlap=768)[1][:n];y=np.pad(y,(0,n-len(y)));u=np.arange(n)/n;return y*np.sin(np.pi*u**(np.log(.5)/np.log(pico)))**2
def bum(c,largo=.55,f=(190,66),sop=.85,semilla=0):   # una explosión en cámara lenta: golpe hondo + bocanada de fuego
    z=np.random.default_rng(100+c+semilla);p=1+.03*((c*37)%7-3)/3;a=barrido(f[0]*p,f[1]*p,largo,largo*.34,.045);a=np.tanh(2.6*a)/np.tanh(2.6);r=filt(z.standard_normal(int(largo*SR)),110,1500)*(1-np.exp(-t_(largo)/.006))*np.exp(-t_(largo)/(largo*.20));r/=np.abs(r).max();k=filt(z.standard_normal(int(.02*SR)),900,4200)*np.exp(-t_(.02)/.004);a[:len(k)]+=.22*k/np.abs(k).max();return a+sop*r
def fuego(s=1.9): t=t_(s);return filt(rng.standard_normal(len(t)),140,2400)*(1-np.exp(-t/.03))*np.exp(-t/(s*.27))
def sello(f=(210,92)): return pega(barrido(f[0],f[1],.22,.07,.02),ruido(.03,900,5000)*np.exp(-t_(.03)/.006),.5)
def suelto(c,ini=0,fin=None,hp=70,tono_=1.0):   # un sonido suelto de la biblioteca, más grave o más agudo
    f=next(os.path.join(SF,c,q) for q in sorted(os.listdir(os.path.join(SF,c))) if q.endswith('.wav'));a=filt(ff(['-i',f]),hp,None)[int(ini*SR):None if fin is None else int(fin*SR)];return a if tono_==1 else np.interp(np.arange(0,len(a)-1,tono_),np.arange(len(a)),a)
cambio=lambda t,p=0,n=-15:ev(t-.11,aire(.30,600,3000,.7),n,[-.4+p,.4+p],'cambio de cámara')

# ---------- voces ----------
def voz(f,q,c):
    a=ff(['-i',f,'-af','highpass=f=75']);k=480;R=np.zeros(N);L=[l for l in LI if l['q']==q];G=np.zeros(N)
    for l in L:                                                                        # cada frase, al mismo volumen
        i,j=int((l['w'][0][1]-.03)*SR),int((l['w'][-1][2]+.05)*SR);i=max(i,0);x=a[i:j];e=10*np.log10(media(x**2,1920)[::k]+1e-12);z=e>e.max()-24;l['g']=VOZ-10*np.log10(np.mean(10**(e[z]/10)))
    med=np.median([l['g'] for l in L])
    for h,l in enumerate(L):
        i=int((L[h-1]['w'][-1][2]+l['w'][0][1])/2*SR) if h else 0;j=int((l['w'][-1][2]+L[h+1]['w'][0][1])/2*SR) if h+1<len(L) else N;G[i:j]=np.clip(l['g'],med-5,med+5)
    a=a*db(media(G,480))[:len(a)];a=ff(['-af',f'acompressor=threshold=-24dB:ratio=2.6:attack=6:release=110:makeup=1.6,{c},alimiter=limit=0.80:level=false'],a);a=np.pad(a,(0,max(0,N-len(a))))[:N];e=10*np.log10(media(a**2,1920)+1e-12);z=e>e.max()-22;return a*db(VOZ-10*np.log10(np.mean(10**(e[z]/10))))
VC=voz(W_+'/voz_chepe.wav','chepe','equalizer=f=3000:t=q:w=1.2:g=1.8');VT=voz(W_+'/voz_tavo.wav','tavo','equalizer=f=3400:t=q:w=1.2:g=1.6,equalizer=f=220:t=q:w=1:g=-1.5')
VV=np.zeros((N,2));suma(VV,VC,0,1.0,-.10);suma(VV,VT,0,1.0,.10);VO=VC+VT

# ---------- motor: suena exactamente al ritmo en que gira en la pantalla ----------
base=M.corriendo(7.2);MO=np.zeros((N,2));RA=np.zeros(N);EX={}
for h,k in enumerate(KS):
    a,z=int(round(S[k]*1000)),int(round(FIN(k)*1000));p=FI[a:z+1].copy();p[-1]=p[-2]+(p[-2]-p[-3]) if len(p)>3 else p[-1];i,j=int(round(S[k]*SR)),int(round(FIN(k)*SR));v=np.clip(np.gradient(p,.001),0,None)/VR
    if k!='juntos' and v.max()>.08: x=M.tocar(p,(j-i)/SR,base)[:j-i];x=np.stack([orilla(x[:,c],.004,.004) for c in(0,1)],1);MO[i:i+len(x)]+=x
    RA[i:j]=np.interp(np.arange(j-i)/SR,np.arange(len(v))/1000,v);EX[k]=[(S[k]+t,c,np.interp(t,np.arange(len(v))/1000,v)) for t,c,_ in M.explosiones(p)]
RA=media(RA,96);viva=ss(.10,.42,RA);dentro=np.zeros(N)
for k in('dentro','ciguenal','vuelta'): dentro[int(S[k]*SR):int(FIN(k)*SR)]=1
MO=MO*viva[:,None];i=int(.4*SR);MO/=np.sqrt((oido(MO[i:int(3.6*SR)].mean(1))**2).mean())
niv=np.full(N,-5.5);niv[:int(S["dentro"]*SR)]=-3.0;niv[int(S['dentro']*SR):int(S['ocho']*SR)]=-5.0;niv[int(S['ciguenal']*SR):int(S['pasos']*SR)]=-3.5;niv[int(S['vuelta']*SR):int(S['porque']*SR)]=-3.0;niv[int(S['remate']*SR):]=-5.0;niv[int(P('gancho',8)*SR):int(P('gancho',9)*SR)]+=4
MO=MO*(db(VOZ+media(niv,960)))[:,None];MO=MO+filt(MO,None,260)*(dentro*.6)[:,None]
# en cámara lenta cada explosión se oye una por una
NB={'dentro':(-4.5,.75),'uve':(-13,.6),'ciguenal':(-7.5,.45),'pasos':(-15,.5),'turnos':(-5.0,.50),'vuelta':(-6.0,.46),'porque':(-15,.5),'agua':(-15,.4),'remate':(-7,.4)}
for k,(nv,lar) in NB.items():
    for t,c,r in EX[k]:
        if r>.22 or t<S[k]+.01: continue
        if k=='turnos' and t<P('turnos',4)-.05: continue
        if (k=='uve' and abs(t-W('T2',11)+.02)<.03) or (k=='pasos' and abs(t-P('pasos',10))<.05): continue
        f=1-np.clip((r-.10)/.12,0,1);ev(t,bum(c,lar),nv+12*np.log10(f+1e-3),(.38 if c%2 else -.38),f'explota el {c}')
def grande(t,c,nv,pan=0.0,largo=1.35): ev(t,bum(c,largo,(230,58),1.05,9),nv,pan,'¡PUM!',.001,.4);ev(t+.02,fuego(),nv-10,[pan+.2,pan-.2],'bocanada de fuego',.02,.4)

# ---------- lo que se ve, escena por escena ----------
fe=lambda g,q=1:pega(suelto('fierro1',tono_=g),metal(900*g,.22,.05,q),.35)
# 1. gancho
g1,g2,s0=P('gancho',3.5),P('gancho',7),S['dentro']
for i in range(int(4.2*14)): ev(.05+i/14,pop(1500+300*(i%2),.03),-31,-.5,'el contador corre' if i==0 else '')
cambio(g1,.1,-14);ev(W('T1',5)+.05,sello((180,60)),-6,.1,'letrero ¡11,000!');ev(g2+.12,pop(620),-15,0,'pregunta')
# las tres probaditas: explosión, motor a toda velocidad y elefante
cambio(g2,-.1,-13);grande(g2+.09,1,-9,.1,.55);cambio(g2+B,.1,-13);ev(g2+B,aire(B+.05,300,4200,.75,1.0),-13,[.3,-.3],'probadita: a toda velocidad',.03,.05);cambio(g2+2*B,-.1,-13);ev(g2+2*B+.03,suelto('elefante1',.155,.56,170),-5,[-.1,.1],'probadita: el elefante',.02,.10);cambio(g2+3*B,0,-14)
# 2. dentro
for i in(0,1): ev(s0+.03+.09*i,pop(430+130*i),-14,-.2+.4*i,'título')
for i,k in enumerate((93,97,100,104,105,109,112)): ev(s0+.34+.15*i,tono(440*2**((k-69)/12),1.0,.32,((1,1),(2.0,.25),(3.01,.10))),-19+i*.4,-.5+i*.16,'el metal se vuelve vidrio',.012,.3)
t=t_(1.4);ev(s0+.28,filt(rng.standard_normal(len(t)),5200,11000)*np.sin(np.pi*np.clip(t/1.4,0,1))**2*(.6+.4*np.sin(2*np.pi*23*t)),-24,[-.6,.6],'brillo del vidrio',.05,.3);ev(s0+.34,aire(1.62,260,1900,.62),-10,[-.3,.5],'la cámara vuela adentro',.05,.15)
# 3. ocho cilindros
s0=S['ocho'];ev(s0-.02,barrido(82,38,.6,.22,.09),-10,0,'adentro');ev(s0+.10,metal(1180,.6,.18,3),-18,-.2,'llave flotante');ev(s0+.22,metal(1560,.3,.07,5),-21,-.3,'Don Chepe cae en la llave');ev(s0+.27,metal(1830,.3,.06,6),-21,.2,'Tavo cae en la llave')
for i in range(8): ev(W('T2',0)+.05+i*.095,pop(420*2**(i/12*1.7)),-16,.34 if i%2==0 else -.34,f'número {i+1}')
for c,p in((W('T2',2),-.36),(W('T2',4),.36)): ev(c,pega(sello((240,130)),tono(880 if p<0 else 1108,.5,.16),.4),-10,p,'se prenden cuatro')
ev(W('T2',4)+.12,pop(700),-14,0,'4 + 4 = 8')
# 4. en V
cambio(S['uve'],0,-15);v=W('T2',5);ev(v-.03,aire(.24,700,3400,.7),-11,[0,-.7],'raya de la V');ev(v+.12,aire(.26,900,4200,.7),-11,[0,.7],'raya de la V');v=W('T2',11)-.02;ev(v,bum(1,.9,(210,56),.9,4),-1.0,.1,'letrero V8 + explota el 1',.001,.3);ev(v+.01,metal(520,1.2,.34,8),-15,0,'letrero de metal')
# 5. la chispa
cambio(S['chispa'],0,-14);ev(W('D2',1)-.01,pop(620),-13,.35,'letrero bujía');tE=W('D2',7);ma0,ma1=P('chispa',2),P('chispa',int((tE-.20-S['chispa'])//B));cambio(ma0,.2,-14);cambio(ma1,-.1,-15);ev(W('D2',4)+.02,sello(),-11,0,'letrero voltios');q=np.interp(T,np.arange(len(FI))/1000,FI)%720;q=np.where(q>360,q-720,q);en=(T>=S['chispa'])&(T<FIN('chispa'));sp=ss(-28,-24,q)*(1-ss(-9,-5,q))*en
z=rng.standard_normal(N);arco=filt(z,1800,8200)*(.30+.70*(media((rng.random(N)<.0012).astype(float),260)*260>0))*(1+.6*np.sign(np.sin(2*np.pi*117*T)));arco+=.5*filt(np.sign(np.sin(2*np.pi*117*T)),1200,6000);i0,i1=np.nonzero(sp>.02)[0][[0,-1]]
cerca=1+1.6*((T>=ma0)&(T<ma1));ev(i0/SR,(arco*sp*media(cerca,480))[i0:i1],-12,.15,'chispa de la bujía',.004,.05)
x=filt(rng.standard_normal(int(.10*SR)),2200,12000)*np.exp(-t_(.10)/.012);ev(i0/SR,pega(x,barrido(2600,700,.06,.02,.01),.5),-5,.1,'¡tzk!',.0005)
g=tE-W('D2',4);x=desliza(110,330,g);u=np.linspace(0,1,len(x))**2;ev(W('D2',4),(x+.3*filt(rng.standard_normal(len(x)),300,1600))*u,-19,.1,'aprieta y aprieta',.1,.02)
grande(tE,1,1.0,.12);ev(tE+.05,metal(640,1.0,.30,7),-21,-.3,'la llave tiembla');ev(tE+.44,pop(520),-18,-.3,'aclaración');ev(W('D2',11)-.08,pop(560),-13,-.35,'letrero pistón')
v=np.gradient(FI,.001);vv=np.interp(T,np.arange(len(v))/1000,v)*(T>tE+.10)*en;vv=media(np.clip(vv/70,0,1),4800);i0,i1=int((tE+.10)*SR),int(FIN('chispa')*SR);ev(tE+.10,(filt(z,240,1150)*vv)[i0:i1],-19,[.3,-.1],'el pistón baja',.1,.05)
# 6. el cigüeñal
s0,f0=S['ciguenal'],FIN('ciguenal');cambio(s0,0,-14);ev(s0+.06,desliza(300,900,.85)*np.linspace(0,1,int(.85*SR))[:len(t_(.85))],-22,-.2,'se pinta de naranja',.05,.2);ev(W('D3',3)-.03,pop(560),-13,-.35,'letrero cigüeñal')
i0,i1=int(s0*SR),int(f0*SR);q=np.interp(T[i0:i1],np.arange(len(FI))/1000,FI)*np.pi/180;x=filt(z[i0:i1],90,650)*(.12+.88*(.5+.5*np.cos(q))**2)*(1-viva[i0:i1]);ev(s0,x,-15,[-.2,.2],'vuelta del cigüeñal',.05,.05)
tm=W('D3',4);r=W('D3',7);ev(tm-.12,aire(r-tm+.25,240,3800,.86,1.0),-9,[-.4,.4],'el tiempo se acelera',.05,.10);ev(W('D3',5),sello(),-9,0,'letrero vueltas')
# 7. los cuatro pasos
s0,c1=S['pasos'],P('pasos',6);cambio(s0,0,-13)
for i in range(4): ev(W('T3',4)-.08+.09*i,pop(480+90*i),-15,-.45+.3*i,'tarjeta')
ev(c1-.02,aire(2*B,260,2300,.55,.9),-7.5,[-.3,.1],'chupa aire y gasolina',.02,.10);ev(c1+.01,metal(2300,.12,.03,9),-20,-.2,'válvula abre');ev(c1+.13,pop(600),-17,.2,'letrero');ev(c1+2*B,metal(2100,.12,.03,10),-19,-.2,'válvula cierra')
x=desliza(120,420,2*B,((1,1),(2,.5),(3,.25)));u=np.linspace(0,1,len(x))**1.6;t=t_(2*B)[:len(x)];ev(c1+2*B,(x*(.75+.25*np.sin(2*np.pi*(9+14*t)*t))+.35*filt(rng.standard_normal(len(x)),500,2600))*u,-13,0,'aprieta',.05,.02)
grande(c1+4*B,3,1.0,0,1.2);ev(c1+4*B+.05,aire(.22,300,1500,.4),-17,.45,'el pelo de Tavo se esponja')
ev(c1+6*B-.02,aire(2*B,2600,300,.34,.9),-8.5,[.1,-.2],'saca el humo',.01,.10);ev(c1+6*B,metal(2200,.12,.03,11),-20,.1,'válvula abre');ev(c1+6*B+.11,pop(500),-17,-.3,'letrero')
# 8. los ocho juntos (en la imaginación de Tavo)
s0,tJ,f0=S['juntos'],P('juntos',5),FIN('juntos');ev(s0-.05,aire(.75,500,2600,.5,.8),-14,[-.5,.5],'nube de imaginar',.05,.2);t=t_(.60);ev(tJ-.62,sum(metal(700+230*i,.60,.5,20+i) for i in range(3))*(.5+.5*np.sign(np.sin(2*np.pi*21*t)))*(t/.6)**1.5,-16,0,'el motor tiembla',.02,.02);ev(tJ-.62,desliza(90,260,.60)*(t/.6)**2,-15,0,'aguanta…',.02,.01)
x=np.zeros(int(2.0*SR))
for i,c in enumerate((1,8,4,3,6,5,7,2)): y=bum(c,1.6,(250,50),1.2,30+c);d=int(.006*i*SR);x[d:d+len(y)]+=y
ev(tJ,np.tanh(x/np.abs(x).max()*2.2),4.0,0,'¡¡PUM!! los ocho a la vez',.001,.5);ev(tJ+.02,fuego(1.6),-7,[-.5,.5],'fuego',.02,.4)
ev(tJ+.41,pega(barrido(120,52,.4,.13,.04),suelto('fierro1',tono_=.62),.8),-3,0,'el motor cae');ev(tJ+.57,pega(barrido(130,70,.25,.07,.03),suelto('fierro1',tono_=.8),.8),-9,.1,'rebota');ev(tJ+.70,suelto('fierro2',0,.24),-14,.2,'algo queda sonando')
for i,d in enumerate((.02,.10,.20)): ev(tJ+.62+d,aire(.40,500,1400,.35),-19,-.4+.4*i,'humito')
ev(f0-.36,aire(.36,900,3800,.75),-13,[-.4,.4],'se va la nube')
# 9. se turnan
s0=S['turnos'];ev(s0+.08,tono(1760,.7,.22,((1,1),(2.01,.4),(3.0,.2))),-14,.2,'¡ah, ya entendí!');ev(s0+.77,pop(600),-15,0,'panel con el orden')
for i,c in enumerate(MUS.ORD): t0=P('turnos',4+i);ev(t0-.02,pop(420*2**((c-1)/12*1.7)),-13,.34 if c%2 else -.34,f'se prende el {c}');ev(t0,fe(.9+.05*c,c),-20,.3 if c%2 else -.3,'golpe de pistón')
# 10. cuatro en cada vuelta
s0,tV=S['vuelta'],P('vuelta',4);cambio(s0,0,-15)
for i in(0,1): ev(s0+.11+.09*i,pop(450+120*i),-15,0,'título')
for i in range(4): ev(s0+i*B,pop(420*2**((MUS.ORD[i]-1)/12*1.7)),-14,(0,.4,0,-.4)[i],'número en el círculo')
ev(tV-B*1.2,aire(B*1.2+.05,300,4200,.9,1.0),-9,[.4,-.4],'el tiempo se acelera',.05,.03);ev(W('T6',6)-.05,sello(),-9,0,'letrero explosiones')
# 11. ¿por qué no se rompe?
s0=S['porque'];ev(s0-.02,desliza(420,60,.34,((1,1),(2,.5),(3,.3))),-13,0,'frenazo',.004,.10);ev(s0+.06,pop(300,.14),-15,.1,'Tavo se asoma')
for i in(0,1): ev(s0+.11+.09*i,pop(450+120*i),-15,0,'título')
# 12. el aceite
s0,f0=S['aceite'],FIN('aceite');cambio(s0,0,-15);ev(s0+.13,pop(480),-16,-.35,'letrero');ev(s0+.23,pop(560),-16,.35,'letrero');ev(W('T7',7)-.01,pop(640),-13,.35,'letrero aceite');ev(W('T7',11)+.01,pop(520),-19,-.3,'aclaración')
i0,i1=int(s0*SR),int(f0*SR);q=np.interp(T[i0:i1],np.arange(len(FI))/1000,FI)*np.pi/180;ev(s0,filt(z[i0:i1],160,620)*(.45+.55*np.sin(q*2)**2),-20,[-.3,.3],'el aceite resbala',.2,.2)
for i in range(11): u=s0+.25+i*(f0-s0-.5)/11+rng.uniform(-.05,.05);fr=rng.uniform(170,330);x=t_(.13);ev(u,np.sin(2*np.pi*np.cumsum(fr*(1+1.5*(x/.13)**2))/SR)*np.sin(np.pi*x/.13)**1.5,-17-rng.uniform(0,3),rng.uniform(-.5,.5),'glup' if i==0 else '')
# 13. el agua
s0,f0=S['agua'],FIN('agua');cambio(s0,0,-15);x=suelto('burbujas',1.1,1.1+f0-s0);ev(s0,x,-12,[-.5,.3],'el agua corre',.15,.25);ev(s0,filt(rng.standard_normal(int((f0-s0)*SR)),500,2600,1)*(.7+.3*np.sin(2*np.pi*.9*t_(f0-s0))),-21,[.4,-.4],'corriente',.2,.25)
ev(W('T7',18)-.04,pega(pop(700),tono(2093,.7,.2,((1,1),(2.7,.3))),.5),-14,.35,'entra fría');ev(W('T7',20)+.01,pop(520),-14,-.35,'sale caliente');ev(W('T7',20)+.05,filt(rng.standard_normal(int(.8*SR)),2600,9000)*np.exp(-t_(.8)/.22),-19,-.4,'calor',.02,.2)
# 14. el elefante
s0,tE,tL,f0=S['elefante'],W('T8',4),W('T8',7),FIN('elefante');cambio(s0,0,-13);g=tE-W('T8',2);x=desliza(110,300,g);ev(W('T8',2),x*np.linspace(0,1,len(x))**2,-19,0,'aprieta',.1,.02);grande(tE,3,.5,0,1.2)
ev(tL-.05,aire(.26,400,2600,.4),-11,0,'¡puf! sale el elefante');ev(tL,pega(barrido(130,40,.7,.24,.06),ruido(.05,300,2500)*np.exp(-t_(.05)/.012),.4),1.0,0,'pisotón',.001,.2);ev(tL+.46,suelto('elefante1',.155,1.30,170),-2.5,[-.1,.1],'el elefante trompetea',.02,.15);ev(tL+.62,sello((170,60)),-9,0,'letrero 5 toneladas')
x=desliza(150,60,f0-tL-.15,((1,1),(2,.4)));ev(tL+.12,x*np.sin(np.pi*np.linspace(0,1,len(x)))**.7,-17,0,'el pistón baja',.1,.1)
# 15. ¡once mil! … y se desarma
s0,toca,uy,ar=S['remate'],S['remate']+2.62,S['remate']+2.86,S['armar'];cambio(s0,0,-15)
for i,p in enumerate((-.65,.65)): ev(TMETA+.01+.07*i,suelto(('popper1','popper2')[i]),(-5,-9)[i],p,'confeti')
for i,k in enumerate((88,93)): ev(TMETA+.02+.10*i,tono(440*2**((k-69)/12),1.1,.35,((1,1),(2.0,.4),(3.0,.2))),-10,0,'¡meta!')
ev(TMETA+.86,pega(barrido(110,55,.3,.09,.04),metal(420,.5,.12,12),.4),-12,0,'el motor se apaga')
for i in range(3): ev(s0+.15+i*.72,aire(.45,400,1300,.35),-22,.5,'humito del pelo')
for d,g in((0,1.25),(.11,1.40)): ev(toca+d,fe(g,13),-7 if d==0 else -11,.25,'Tavo le da dos palmaditas')
for i in range(12): u=toca+.05+.026*i;ev(u,suelto('fierro1',tono_=.8+.09*i),-13,-.6+.11*i,'se sueltan las piezas' if i==0 else '')
t=t_(.55);ev(toca+.06,np.sin(2*np.pi*np.cumsum(190*(1+1.1*t/.55)*(1+.10*np.sin(2*np.pi*17*t)))/SR)*np.exp(-t/.22),-13,0,'¡boing!');ev(toca+.03,aire(.45,300,2600,.45),-13,[0,0],'todo flota');cambio(uy,0,-16)
# 16. a armarla otra vez: cada pieza cae en su lugar
OR=sorted({0.0,.05,.08,.12,.16,.22,.28,.30,.34,.40,.46,.50,.54,.58,.62,.66,.70,.76,.82,.86});
for i,o in enumerate(OR): u=ar+.14+1.02*o+.27;ev(u,pega(suelto('fierro1',tono_=.62+.75*o+.06*(i%3)),barrido(200-60*o,90,.10,.03,.02),.7),-10.5+(2 if i%4==0 else 0),(-1)**i*(.55-.4*o),'pieza en su lugar' if i==0 else '')
ev(ar+.14+1.02+.27,pega(suelto('fierro1',tono_=1.9),tono(2637,.9,.26,((1,1),(2.7,.4))),.8),-7,0,'la última tuerca');t=t_(.70);ev(ar+.42,filt(rng.standard_normal(len(t)),260,2600)*np.abs(np.sin(41*t))**1.5*np.sin(np.pi*t/.70)**.5,-14,.4,'Tavo se sacude el pelo',.03,.08)
lz=D-.42;t=t_(.34);ev(lz,filt(np.sign(np.sin(2*np.pi*np.cumsum(70-120*t)/SR)),700,5000)*.6+.5*desliza(1900,320,.34)[:len(t)],-16,-.4,'el contador regresa a cero',.005,.05);ev(lz-.10,pega(suelto('fierro1',tono_=.7),barrido(90,150,.30,.12,.1),1.0),-11,0,'arranque')

# ---------- música ----------
b=BA.Banda(D);pz=MUS.Pieza(B);TV=P('vuelta',4)
X={'gancho':dict(g1=P('gancho',3.5),g2=P('gancho',7)),'ocho':dict(bolas=[W('T2',0)+.05+i*.095 for i in range(8)],c1=W('T2',2),c2=W('T2',4)),'uve':dict(tr=W('T2',5)-.02,v8=W('T2',11)-.02),'chispa':dict(ex=W('D2',7),gas=W('D2',5),baja=W('D2',9)),
 'ciguenal':dict(exp=EX['ciguenal'],real=W('D3',7)),'pasos':dict(c1=P('pasos',6),tarj=[W('T3',4)-.08+.09*i for i in range(4)]),'juntos':dict(j=P('juntos',5),no1=W('D4',0),no2=W('D4',1)),'turnos':dict(t0=P('turnos',4)),'vuelta':dict(tv=TV),
 'elefante':dict(ex=W('T8',4),el=W('T8',7)),'remate':dict(meta=TMETA,maq=W('T9',2),toca=S['remate']+2.62,uy=WE('D6',0)-.25)}
for k in KS: getattr(pz,k)(b,S[k],int(round((FIN(k)-S[k])/B)),X.get(k,{}))
af=1200*np.log2(RPM/15/220.0);ES=b.suena(W_+'/musica')
# el disco se frena junto con el tiempo en la escena «dentro»
i,j=int(S['dentro']*SR),int(S['ocho']*SR);r=np.exp(np.log(.22)*ss(S['dentro']+.10,S['dentro']+1.45,T[i:j]));pos=i+np.cumsum(r)-r[0];ap=(1-ss(S['dentro']+.9,S['ocho']-.12,T[i:j]))[:,None]
for x in ES.values(): x[i:j]=np.stack([np.interp(pos,np.arange(N),x[:,c]) for c in(0,1)],1)*ap
nivel=lambda x,a,z:10*np.log10((oido(x[int(a*SR):int(z*SR)].mean(1))**2).mean()+1e-12)
ME={'gancho':-24.5,'dentro':-25,'ocho':-25,'uve':-24.5,'chispa':-27.5,'ciguenal':-24.5,'pasos':-25,'juntos':-27,'turnos':-22.5,'vuelta':-22.5,'porque':-26,'aceite':-25.5,'agua':-25,'elefante':-23.5,'remate':-23.5,'armar':-24.5}
su=sum(ES.values());g=np.zeros(N)
for k in KS: g[int(S[k]*SR):int(FIN(k)*SR)]=np.clip(ME[k]-nivel(su,S[k],FIN(k)),-14,14)
g=db(media(g,int(.10*SR)))
e=np.sqrt(media(VO**2,2400));p=np.clip((20*np.log10(e+1e-6)-(VOZ-22))/12,0,1);k=int(.10*SR);p=np.concatenate([p[k:],np.zeros(k)]);q=np.zeros(N//480+1);u=0.0
for i in range(len(q)): x=p[min(i*480,N-1):i*480+480].max() if i*480<N else 0;u=x if x>u else max(x,u-.022);q[i]=u
hab=media(np.interp(np.arange(N),np.arange(len(q))*480,q),2400);bp=butter(2,[600,4600],'band',fs=SR,output='sos')
def aparta(x,d,d2=0): v=sosfiltfilt(bp,x,axis=0);return (x-v)*db(d2*hab)[:,None]+v*db(d*hab)[:,None]
MU=aparta(sum(filt(x,45)*{'ritmo':1.12,'armonia':1.0,'melodia':.95}[k] for k,x in ES.items())*g[:,None],-8,-3.5);MO=aparta(MO,-9,-4);FX=aparta(FX,-3,-1)
# guardián: si algo tapa una palabra, baja solito en ese pedacito
bv=butter(3,[300,4000],'band',fs=SR,output='sos');bg=butter(2,[260,4600],'band',fs=SR,output='sos');G=np.zeros(N);a1=sosfilt(bv,VV,axis=0)**2;a2=sosfilt(bv,MU+FX+MO,axis=0)**2
PAL=[(w,a,z) for l in LI for w,a,z in l['w']]
for w,t0,t1 in PAL:
    i,k=int(t0*SR),int(t1*SR);f=10*np.log10(a1[i:k].mean()/(a2[i:k].mean()+1e-15))
    if f<12: G[max(i-1200,0):k+1200]=np.minimum(G[max(i-1200,0):k+1200],-min(15,(12-f)*1.25))
G=db(media(G,2400));MU,FX,MO=[(lambda v:x-v+v*G[:,None])(sosfiltfilt(bg,x,axis=0)) for x in(MU,FX,MO)];RESTO=MU+FX+MO;mix=VV+RESTO;pk=abs(mix).max()
mix=np.where(abs(mix)>.7,np.sign(mix)*(.7+.3*np.tanh((abs(mix)-.7)/.3)),mix)
def guarda(f,x): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=np.ascontiguousarray(x,np.float32).tobytes(),check=True)
pm=W_+'/premaster.wav';guarda(pm,mix);[guarda(f'{W_}/{n}.wav',x) for n,x in(('c_voz',VV),('c_musica',MU),('c_motor',MO),('c_efectos',FX))]
r=subprocess.run(['ffmpeg','-nostdin','-i',pm,'-af','loudnorm=I=-14:TP=-1.8:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1]);gan=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',pm,'-af',f'volume={gan:.2f}dB,aresample=192000,alimiter=limit={db(-2.2):.4f}:attack=3:release=60:level=false,aresample=48000,afade=t=in:d=0.006,afade=t=out:st={D-.03}:d=0.03','-ar','48000','-c:a','aac','-b:a','192k',SAL],check=True)
a2=sosfilt(bv,RESTO,axis=0)**2;m_=sorted((10*np.log10(a1[int(t0*SR):int(t1*SR)].mean()/(a2[int(t0*SR):int(t1*SR)].mean()+1e-15)),w) for w,t0,t1 in PAL);print('palabras más tapadas (dB arriba de lo demás):',' '.join('%s %.1f'%(w,x) for x,w in m_[:8]),'· mediana %.1f'%np.median([x for x,_ in m_]),'· el motor va %.0f centésimas de semitono arriba de LA'%af)
print('escena            voz música  motor efectos');[print('%-9s %5.2f %6.1f %6.1f %6.1f %6.1f'%(k,S[k],*[nivel(x,S[k],FIN(k)) for x in(VV,MU,MO,FX)])) for k in KS]
r=subprocess.run(['ffmpeg','-nostdin','-i',SAL,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print('final:',*[x.strip() for x in r[r.rindex('Summary'):].splitlines() if any(k in x for k in('I:','LRA:','Peak:'))],'| pico antes',round(20*np.log10(pk),1),'|',len(LOG),'sonidos')
json.dump(LOG,open(W_+'/lista_sonidos.json','w'),ensure_ascii=False)
