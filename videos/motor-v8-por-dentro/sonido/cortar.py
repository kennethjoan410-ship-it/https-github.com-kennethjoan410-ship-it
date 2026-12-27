# Corta la toma única de Tavo en sus 9 frases y mide cuándo empieza y termina cada palabra.
# uso: python3 -B sonido/cortar.py <toma.mp3> <carpeta> [guías…]   → T1.wav…T9.wav, palabras.json y cortes.jpg (para revisar con los ojos)
#   guías = carpetas con las mismas 9 frases dichas por otra voz (T1.wav… y palabras.json con tiempos exactos)
#   voz=otra.wav (opcional) = los pedazos se cortan de este archivo, que dura lo mismo (la toma ya pasada por personajes/estudio/voz_joven.py)
#   tiempos=en_la_toma.json (opcional) = usa los tiempos ya medidos y solo corta: así se le cambia la voz a Tavo en un momento, sin guías
# 1) oye la toma con Whisper y la empareja con el guion (frases.py): así sabe dónde va cada frase
# 2) estira cada guía encima de la toma (DTW, por el timbre de cada sonido) y copia dónde empieza cada palabra; manda la mediana de las guías
# 3) si entre dos palabras hay una pausa de verdad, el corte va en la pausa
import sys,os,json,re,subprocess,unicodedata,difflib,numpy as np
from faster_whisper import WhisperModel
from frases import TX,dichas
OP=dict(a.split('=',1) for a in sys.argv[1:] if a.startswith(('voz=','tiempos=')));OTRA=[OP['voz']] if 'voz' in OP else [];TOMA,SAL,*GUIAS=[a for a in sys.argv[1:] if not a.startswith(('voz=','tiempos='))];os.makedirs(SAL,exist_ok=True);SR=48000
def lee(sr,f=None): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f or TOMA,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
a16,a48=lee(16000),lee(SR,*OTRA[:1]);DUR=len(a16)/16000
assert abs(len(a48)/SR-DUR)<.05,'la otra voz no dura lo mismo que la toma'
NUM={'1':'uno','2':'dos','3':'tres','4':'cuatro','5':'cinco','6':'seis','7':'siete','8':'ocho','11':'once','200':'doscientas','1000':'mil','11000':'once mil','v8':'v ocho'}
def norm(w): return re.sub(r'[^a-z0-9]','',''.join(c for c in unicodedata.normalize('NFD',w.lower()) if not unicodedata.combining(c)))
ES=[(k,w,norm(w)) for k,l in dichas().items() for w in l]
# ---------- corta ----------
def corta(R,falta=(),DUDA=()):
    PA={};k0=0;tab=[]
    for k in TX:
        q=[i for i in range(len(ES)) if ES[i][0]==k];ini,fin=R[q[0]][0],R[q[-1]][1];ant=R[q[0]-1][1] if q[0] else 0;sig=R[q[-1]+1][0] if q[-1]+1<len(ES) else DUR
        A=max(ini-min(.12,(ini-ant)/2),0);B=min(fin+min(.30,(sig-fin)*.6),DUR);y=a48[int(A*SR):int(B*SR)]
        subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s24le',f'{SAL}/{k}.wav'],input=y.tobytes(),check=True)
        PA[k]=[[re.sub(r'[¡!¿?.,…:]','',ES[i][1]),round(R[i][0]-A,3),round(R[i][1]-A,3)] for i in q];tab.append((k,A,B,[R[i] for i in q]));print(f'{k} {A:6.2f}–{B:6.2f}  '+' '.join(f"{'*' if i in falta else '?' if i in DUDA else ''}{ES[i][1]}[{R[i][0]-A:.2f}–{R[i][1]-A:.2f}]" for i in q))
    json.dump(PA,open(SAL+'/palabras.json','w'),ensure_ascii=False);json.dump([[ES[i][0],ES[i][1],*map(float,R[i])] for i in range(len(ES))],open(SAL+'/en_la_toma.json','w'),ensure_ascii=False);return PA,tab
if 'tiempos' in OP: corta([[x[2],x[3]] for x in json.load(open(OP['tiempos']))]);sys.exit()
# ---------- lo que oye ----------
seg,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3).transcribe(a16,language='es',word_timestamps=True,condition_on_previous_text=False,initial_prompt='Motor V ocho: bujía, pistón, cigüeñal, cilindros.')
OI=[]
for s in seg:
    for w in s.words:
        n=norm(w.word);l=NUM.get(n,n).split()
        for i,x in enumerate(l): OI.append((x,w.start+(w.end-w.start)*i/len(l),w.start+(w.end-w.start)*(i+1)/len(l)))
# ---------- lo empareja con el guion (cada palabra con la más parecida, sin cambiar el orden) ----------
n,m=len(ES),len(OI);D=np.zeros((n+1,m+1));D[:,0]=np.arange(n+1)*.7;D[0,:]=np.arange(m+1)*.7;par=lambda i,j:1.25*(1-difflib.SequenceMatcher(None,ES[i][2],OI[j][0]).ratio())
C=np.array([[par(i,j) for j in range(m)] for i in range(n)])
for i in range(1,n+1):
    for j in range(1,m+1): D[i,j]=min(D[i-1,j-1]+C[i-1,j-1],D[i-1,j]+.7,D[i,j-1]+.7)
T=[None]*n;i,j=n,m
while i and j:
    if abs(D[i,j]-D[i-1,j-1]-C[i-1,j-1])<1e-9: T[i-1]=[OI[j-1][1],OI[j-1][2]];i-=1;j-=1
    elif abs(D[i,j]-D[i-1,j]-.7)<1e-9: i-=1
    else: j-=1
falta=[i for i in range(n) if T[i] is None]
i=0
while i<n:   # las que no se oyeron igual se reparten en el hueco
    if T[i] is None:
        j=i
        while j<n and T[j] is None: j+=1
        d=T[i-1][1] if i else 0;h=T[j][0] if j<n else DUR
        if h-d<.07*(j-i) and i: d=(T[i-1][0]+T[i-1][1])/2;T[i-1][1]=d
        q=np.cumsum([0]+[max(2,len(ES[k][2])) for k in range(i,j)]);q=d+(h-d)*q/q[-1]
        for k in range(i,j): T[k]=[q[k-i],q[k-i+1]]
        i=j
    else: i+=1
# ---------- huella de cada sonido (MFCC) y estirado de las guías ----------
HP=.01;_f=np.fft.rfftfreq(512,1/16000);_m=lambda f:2595*np.log10(1+f/700);_im=lambda q:700*(10**(q/2595)-1);_c=_im(np.linspace(_m(80),_m(7400),42));BA=np.array([np.clip(np.minimum((_f-_c[k])/(_c[k+1]-_c[k]),(_c[k+2]-_f)/(_c[k+2]-_c[k+1])),0,None) for k in range(40)]);DC=np.cos(np.pi/40*(np.arange(40)+.5)[None]*np.arange(1,14)[:,None])
def huella(a):
    a=np.append(a[:1],a[1:]-.97*a[:-1]);n=max(1,int(len(a)/160));x=np.pad(a,(200,400));F=np.array([x[k*160:k*160+400] for k in range(n)])*np.hamming(400);P=np.abs(np.fft.rfft(F,512))**2;L=np.log(P@BA.T+1e-6);e=L.mean(1,keepdims=True);c=np.hstack([L@DC.T/8,e]);d=np.gradient(c,axis=0)*2.2 if n>2 else c*0;z=np.hstack([c,d]);z=(z-z.mean(0))/(z.std(0)+1e-6);z[:,13]*=1.6;return z
def estira(A,B,p=.55):   # camino más barato entre dos huellas: para cada cuadro de A, dónde cae en B
    C=np.sqrt(((A[:,None]-B[None])**2).mean(2));n,m=C.shape;D=np.full((n+1,m+1),1e9);D[0,0]=0;Q=np.zeros((n+1,m+1),np.int8)
    for q in range(2,n+m+1):
        i=np.arange(max(1,q-m),min(n,q-1)+1);j=q-i;o=np.stack([D[i-1,j-1]+C[i-1,j-1]*1.15,D[i-1,j]+C[i-1,j-1]*.85+p*.25,D[i,j-1]+C[i-1,j-1]*.85+p*.25]);k=o.argmin(0);D[i,j]=o[k,np.arange(len(i))];Q[i,j]=k
    i,j=n,m;V=[[] for _ in range(n)]
    while i>0 and j>0:
        V[i-1].append(j-1);k=Q[i,j]
        if k==0: i-=1;j-=1
        elif k==1: i-=1
        else: j-=1
    u=np.array([np.mean(v) if v else np.nan for v in V]);ok=~np.isnan(u);return np.interp(np.arange(n),np.flatnonzero(ok),u[ok])
R=[list(map(float,t)) for t in T]
if GUIAS:
    VO=[[] for _ in range(n)]
    for g in GUIAS:
        PG=json.load(open(g+'/palabras.json'))
        for k in TX:
            q=[i for i in range(n) if ES[i][0]==k];w=PG[k];assert len(w)==len(q),(g,k);y=lee(16000,f'{g}/{k}.wav');a,b=max(w[0][1]-.06,0),w[-1][2]+.06
            A=max(T[q[0]][0]-.12,T[q[0]-1][1]-.05 if q[0] else 0,0);B=min(T[q[-1]][1]+.12,T[q[-1]+1][0]+.05 if q[-1]+1<n else DUR,DUR)
            u=estira(huella(y[int(a*16000):int(b*16000)]),huella(a16[int(A*16000):int(B*16000)]));f=lambda t:A+HP*float(np.interp((t-a)/HP,np.arange(len(u)),u))
            for i,(_,x0,x1) in zip(q,w): VO[i].append((f(x0),f(x1)))
    R=[[float(np.median([v[0] for v in V])),float(np.median([v[1] for v in V]))] for V in VO]
# ---------- si entre dos palabras hay una pausa de verdad, el corte va en la pausa ----------
h=80;w=200;x=np.pad(a16,w);E=np.array([np.sqrt(np.mean(x[k:k+2*w]**2)) for k in range(0,len(a16),h)]);E=20*np.log10(E+1e-5);tope=np.percentile(E,97);CALLA=max(tope-36,np.percentile(E,4)+5);s_=E<CALLA;PAU=[];k=0
while k<len(s_):
    if s_[k]:
        r=k
        while r<len(s_) and s_[r]: r+=1
        if r-k>=(16 if GUIAS else 9): PAU.append((k*h/16000,r*h/16000))   # 80 ms o más
        k=r
    else: k+=1
for i in range(-1,n):
    a=R[i][1] if i>=0 else 0;b=R[i+1][0] if i+1<n else DUR;c=(a+b)/2;L=[(u,v) for u,v in PAU if v>a-.12 and u<b+.08 and (i<0 or u>R[i][0]+.05) and (i+1>=n or v<R[i+1][1]+.25)]
    if L:
        u,v=min(t[0] for t in L),max(t[1] for t in L)   # si en medio de la pausa hay un ruidito o una risa, queda fuera de las dos palabras
        if i>=0: R[i][1]=u
        if i+1<n:
            R[i+1][0]=v
            if R[i+1][1]<v+.06:   # palabra cortita («Y…») que la guía dejó en el silencio: empieza con el sonido y empuja a la que sigue
                R[i+1][1]=v+max(.06,min(.11,((R[i+2][1] if i+2<n else v+.3)-v)*.35))
                if i+2<n: R[i+2][0]=max(R[i+2][0],R[i+1][1])
    elif 0<=i<n-1 and b-a<.10: R[i][1]=R[i+1][0]=c
for k in range(n):
    if R[k][1]<R[k][0]+.04: R[k][1]=R[k][0]+.04
if os.path.exists(SAL+'/arreglos.json'):   # correcciones a mano, en segundos de la toma: {"T9 0":[33.10,33.42]}
    for k,(u,v) in json.load(open(SAL+'/arreglos.json')).items(): f,i=k.split();q=[j for j in range(n) if ES[j][0]==f][int(i)];R[q]=[u,v]
DUDA=[i for i in range(n) if abs(R[i][0]-T[i][0])>.22]
PA,tab=corta(R,falta,DUDA)
print(f'{DUR:.1f} s de toma · {n} palabras · {len(falta)} sin oírse igual: '+(' '.join(ES[i][1] for i in falta) or 'ninguna'));print('oyó:',' '.join(o[0] for o in OI))
# ---------- dibujo para revisar ----------
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(len(tab),1,figsize=(20,2.05*len(tab)))
for z,(k,A,B,q) in zip(ax,tab):
    y=a16[int(A*16000):int(B*16000)];z.specgram(y+1e-6*np.random.default_rng(1).standard_normal(len(y)),NFFT=400,Fs=16000,noverlap=320,cmap='magma',vmin=-120,vmax=-40);z.set_ylim(0,6000);z.set_ylabel(k);z.set_xlim(0,B-A)
    for (u,v),(w,_,_) in zip(q,PA[k]): z.axvline(u-A,color='#5cf',lw=1.2);z.axvline(v-A,color='#5f5',lw=1.0,ls='--');z.text(u-A+.005,5200,w,color='w',fontsize=10)
plt.tight_layout();plt.savefig(SAL+'/cortes.jpg',dpi=70)
