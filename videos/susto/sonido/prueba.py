# Sonido de la prueba de 12 segundos. Todo lo del cuarto se arma en «segundos de la noche» y después se toca con el mismo reloj que la imagen:
# cuando el tiempo se detiene, el sonido se frena y se congela; cuando regresa, suena al revés; en cámara lenta, el golpe se vuelve un gruñido grave.
# uso: python3 -B prueba.py <carpeta con los efectos .wav> <carpeta de trabajo> <salida.m4a>
# Los efectos sueltos son de la biblioteca sin costo de vidIQ y no se guardan en el repositorio; lo demás se fabrica aquí. La música es original.
import sys,os,subprocess,numpy as np,mido
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SF,W,SAL=sys.argv[1:4];os.makedirs(W,exist_ok=True);SR=48000;DUR=12.0;N=int(DUR*SR);rng=np.random.default_rng(7);PUM=5.60;U0=-1.0;U1=7.4;NU=int((U1-U0)*SR)
db=lambda x:10**(x/20);tt=lambda d:np.arange(int(d*SR))/SR;ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1));sos=lambda tipo,f,o=2:butter(o,f,tipo,fs=SR,output='sos');fil=lambda a,tipo,f,o=2:sosfilt(sos(tipo,f,o),a,axis=0);norma=lambda a:a/(np.abs(a).max()+1e-9)
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{SF}/{f}.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64)
E={k:lee(k) for k in 'lluvia_ventana viento trueno_lejos trueno_rumor trueno_golpe trueno_cerca olla2 metal1 metal2 tazon1 tazon2 tapa1 tapa2 susto1 descalzo1 cueva gotea cinta2'.split()}
def ruido(d,lo,hi): return sosfilt(sos('band',[lo,hi]),rng.standard_normal(int(d*SR)))
def cama(a,n):                                                       # sonido largo que se repite con cruce
    c=int(.6*SR);x=a.copy()
    while len(x)<n: y=a.copy();y[:c]*=np.sin(np.linspace(0,np.pi/2,c));x[-c:]*=np.cos(np.linspace(0,np.pi/2,c));x=np.concatenate([x[:-c],x[-c:]+y[:c],y[c:]])
    x=x[:n];return x/np.sqrt((x**2).mean())
def pon(b,a,t0,g,ini=0,fin=None,tono=1,pan=0,fi=.003,fo=.03,base=U0):
    a=(E[a] if isinstance(a,str) else a)[int(ini*SR):None if fin is None else int(fin*SR)].copy()
    if tono!=1: a=np.interp(np.arange(0,len(a)-1,tono),np.arange(len(a)),a)
    n=len(a);k=min(int(fi*SR),n//2);a[:k]*=np.linspace(0,1,k);k=min(int(fo*SR),n//2);a[n-k:]*=np.linspace(1,0,k)**1.5;i=int(round((t0-base)*SR));a=a[max(0,-i):];i=max(i,0);a=a[:len(b)-i]*db(g);b[i:i+len(a),0]+=a*np.sqrt((1-pan)/2)*1.414;b[i:i+len(a),1]+=a*np.sqrt((1+pan)/2)*1.414
def cola(rt,d,lp,semilla,pre=.0):                                    # eco de un lugar: ruido que se apaga
    r=np.random.default_rng(semilla);t=tt(d);x=r.standard_normal((len(t),2))*np.exp(-6.9*t/rt)[:,None]*np.minimum(1,t/.004)[:,None];x=fil(x,'low',lp);x=fil(x,'high',160);x=np.concatenate([np.zeros((int(pre*SR),2)),x]);return x/np.sqrt((x**2).sum(0).mean())
def eco(a,c): return np.stack([fftconvolve(a[:,k],c[:,k])[:len(a)] for k in (0,1)],1)
CUARTO=cola(.42,.6,5200,1);COCINA=cola(.95,1.2,4200,2,.012);GRANDE=cola(3.2,3.4,6500,3,.02)
# ---------- el mismo reloj de la imagen ----------
FRENA=.30;TC=PUM+.35;TX=TC+FRENA/2;LEN=np.array([[9.50,-.001],[9.62,0],[10.05,.0062],[10.65,.0095],[11.2,.030],[11.6,.048],[11.95,.084],[12.1,.090]])
from scipy.interpolate import PchipInterpolator
def noche(t):
    q=np.clip(t-TC,0,FRENA);u=np.where(t<TC,t,TC+q-q*q/(2*FRENA));u=np.where((t>=TC+FRENA)&(t<8.7),TX+.0004*(t-TC-FRENA),u);k=ss(8.7,9.5,t);u=np.where((t>=8.7)&(t<9.5),(TX+.004)*(1-k)+(PUM-.02)*k,u);return np.where(t>=9.5,PUM+PchipInterpolator(LEN[:,0],LEN[:,1])(np.clip(t,9.5,12.1)),u)
T=np.arange(N)/SR;UN=noche(T);VEL=np.gradient(UN,1/SR)
RAF=np.array([[0,.55],[1.6,.7],[2.8,.45],[3.7,1.15],[4.7,.75],[5.4,.6],[6.2,1.5]]);uu=U0+np.arange(NU)/SR;raf=np.interp(uu,RAF[:,0],RAF[:,1])
# ---------- la noche ----------
fuera=np.zeros((NU,2));den=np.zeros((NU,2));coc=np.zeros((NU,2))      # afuera, adentro y la cocina
for k,s in enumerate((0,2.7)): a=E['lluvia_ventana'];fuera[:,k]+=cama(np.roll(a,int(s*SR)),NU)*db(-27)*(.75+.35*raf)
for k,s in enumerate((0,3.9)): fuera[:,k]+=cama(np.roll(E['viento'],int(s*SR)),NU)*db(-27)*raf**1.5
n=rng.standard_normal(NU);sil=np.zeros(NU)                            # silbido del viento en la ventana entreabierta: sube y baja con la ráfaga
for f0,g in ((430,1),(655,.55),(980,.25)): sil+=g*sosfilt(sos('band',[f0*.94,f0*1.07]),n)
silb=norma(sil)*np.clip(raf-.35,0,2)**1.6*db(-16);den[:,0]+=silb*1.15;den[:,1]+=silb*.6
def gota(f): t=tt(.030);return norma(ruido(.030,2200,9500)*np.exp(-t*330)+.8*np.sin(2*np.pi*f*t)*np.exp(-t*260)+.5*np.sin(2*np.pi*260*t)*np.exp(-t*150))
for i in range(64): pon(fuera,gota(rng.uniform(1500,4200)),rng.uniform(-.2,3.1),rng.uniform(-24,-11),pan=rng.uniform(-.85,.85))   # gotas que pegan en el vidrio, a un palmo de la cámara
# truenos: siempre después de la luz, y cada vez más cerca
pon(fuera,'trueno_lejos',1.35,-9,.85,3.4,fi=.15,fo=.9);pon(fuera,'trueno_rumor',2.86,-3,0,2.25,fi=.03,fo=.9,pan=-.2);pon(fuera,'trueno_golpe',4.58,2,.50,2.6,fi=.004,fo=.8,pan=-.25)
# pasos descalzos, de puntillas
for t0,ini,g,p in ((.24,.915,-20,-.1),(1.41,1.78,-19,.05),(2.54,2.72,-18,.1)): pon(den,fil(E['descalzo1'],'low',2600),t0,g,ini,ini+.35,tono=.86,pan=p,fo=.12)
def tic(k): t=tt(.05);f=(3100,2500)[k%2];return norma(np.sin(2*np.pi*f*t)*np.exp(-t*230)+.5*np.sin(2*np.pi*f*1.71*t)*np.exp(-t*320)+.7*ruido(.05,3000,11000)*np.exp(-t*600)+.35*np.sin(2*np.pi*420*t)*np.exp(-t*120))
for k in range(26): pon(den,tic(k),-.75+k*.25,-27+(k%2)*-2,pan=.35)   # el despertador de la mesita
for t0,g in ((3.18,-17),(4.27,-16),(5.29,-19)): t=tt(.12);f=np.cumsum(620*(1+.9*(1-np.exp(-t*30))))/SR;pon(den,norma(np.sin(2*np.pi*f)*np.exp(-t*34)+.25*ruido(.12,1500,6000)*np.exp(-t*90)),t0,g,pan=-.55)   # la gotera cae en la cubeta
def una(s):                                                           # uñas en el piso: cuatro clics casi juntos y la almohadilla
    r=np.random.default_rng(s);o=np.zeros(int(.16*SR))
    for i in range(4): t=tt(.05);f=r.uniform(2300,4300);c=(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.63*t))*np.exp(-t*300)+.9*sosfilt(sos('band',[2500,9000]),r.standard_normal(len(t)))*np.exp(-t*650);j=int((i*.0075+r.uniform(0,.004))*SR);o[j:j+len(c)]+=c*r.uniform(.5,1)
    t=np.arange(len(o))/SR;return norma(o+.55*np.sin(2*np.pi*(150+60*np.exp(-t*50))*t)*np.exp(-t*48))
for i,(t0,g) in enumerate(((3.36,-6),(3.96,-3),(4.56,0))): pon(coc,una(i+1),t0,g,pan=.45);pon(coc,una(i+9),t0+.085,g-7,pan=.5)
# ¡PUM!: la olla pega en el piso, rebota y la tapa se queda dando vueltas; el trueno llega al mismo tiempo
t=tt(.6);cuerpo=np.sin(2*np.pi*np.cumsum(58+95*np.exp(-t*26))/SR)*np.exp(-t*7.5)+.5*ruido(.6,120,900)*np.exp(-t*22);latas=sum(g*np.sin(2*np.pi*f*t+f)*np.exp(-t*d) for f,g,d in ((412,1,5.5),(655,.8,6.5),(1038,.7,8),(1622,.55,10),(2410,.4,14),(3380,.3,19)))*np.minimum(1,t/.0006)
pon(coc,norma(cuerpo),PUM,-1);pon(coc,norma(latas),PUM,-6,pan=.15);pon(coc,'olla2',PUM,1,.312,1.4,tono=.80,pan=.2,fi=.0005);pon(coc,'metal2',PUM,-3,0,.5,tono=.72,pan=.1,fi=.0005);pon(coc,'metal1',PUM+.004,-7,0,.5,tono=.84,pan=.3,fi=.0005);pon(coc,'tazon1',PUM+.13,-3,.165,1.9,tono=.9,pan=.35,fi=.001);pon(coc,'tapa2',PUM+.24,-7,.14,3.0,tono=.95,pan=.4);pon(fuera,'trueno_cerca',PUM-.01,9,0,3.2,fi=.001,pan=-.15)
pon(den,'susto1',PUM+.185,-5,.0,.5,tono=1.06,pan=0,fi=.01,fo=.06)    # el brinco: agarra aire
t=tt(.34);pon(den,norma(ruido(.34,300,2600)*np.sin(np.pi*t/.34)**2),PUM+.18,-17)   # la ropa
for q,g in ((.26,-15),(.31,-17)): pon(den,norma(ruido(.05,200,1800)*np.exp(-tt(.05)*70)),PUM+q,g)   # las pantuflas se zafan
den=den+eco(den,CUARTO)*db(-9);coc=coc+eco(coc,COCINA)*db(-5)
# ---------- cómo se oye según dónde está la cámara ----------
F2=fil(fuera,'low',1500)+fil(fuera,'high',4500)*.10;D2=fil(den,'low',850);C2=fil(coc,'low',700);A_=(UN<3.0)&(T<4)
def reloj(b,vel=True):                                               # toca un sonido de la noche con el reloj de la imagen
    x=(UN-U0)*SR;o=np.stack([np.interp(x,np.arange(NU),b[:,k]) for k in (0,1)],1);return o
corte=(1/(1+np.exp(np.clip((T-3.0)/.0035,-60,60))))[:,None];mundo=(reloj(fuera)+reloj(D2)*db(-3)+reloj(C2)*db(-6))*corte+(reloj(F2)*db(-1.5)+reloj(den)+reloj(coc))*(1-corte)
v=np.abs(VEL);mundo*=(np.clip(v/.9,0,1)**.45*np.where((T>=8.7)&(T<9.5),db(-9),1))[:,None]   # si el reloj va despacio, suena más quedito
calla=1-.86*ss(5.20,5.48,T)*(T<PUM);mundo*=calla[:,None]              # un respiro antes del golpe
lento=(T>=9.5);gr=reloj(coc+fuera*.5)*lento[:,None];gr=fil(gr,'high',28);gr=np.tanh(gr/(np.abs(gr).max()+1e-9)*2.6);mundo[lento]=0;mundo+=gr*db(-21)*(ss(9.6,9.9,T)*(1-ss(11.7,11.95,T)))[:,None]
# ---------- el sonido congelado ---------- la «foto» del sonido en el instante en que todo se detiene, sostenida
i=int((TX-.075-U0)*SR);M=16384;foto=(coc+F2+den)[i-M//2:i+M//2];mag=np.abs(np.fft.rfft(foto*np.hanning(M)[:,None],axis=0));hie=np.zeros((N+M,2));fr=np.fft.rfftfreq(M,1/SR);mag=mag*(np.exp(-(fr/2600)**1.3)+.06)[:,None]
for k in range(0,int(3.3*SR),M//8):
    ph=np.exp(2j*np.pi*rng.random((M//2+1,2)));j=int(6.0*SR)+k;hie[j:j+M]+=np.fft.irfft(mag*ph,axis=0)*np.hanning(M)[:,None]
hie=hie[:N];hie=hie/np.sqrt((hie[int(6.5*SR):int(8*SR)]**2).mean())*db(-27)*(ss(5.98,6.22,T)*(1-.45*ss(6.4,7.6,T))*(1-ss(8.66,8.82,T)))[:,None]
# ---------- música original ---------- misterio tierno: pizzicatos y celesta de puntillas; al congelarse, un acorde abierto
def toca(nombre,pistas):
    m=mido.MidiFile(ticks_per_beat=960)
    for ch,(prog,notas) in enumerate(pistas):
        tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=1000000)) if ch==0 else None;tr.append(mido.Message('program_change',channel=ch,program=prog));ev=[]
        for t0,d,no,ve in notas: ev+= [(t0,1,no,ve),(t0+d,0,no,0)]
        ev.sort();u=0
        for q,on,no,ve in ev: k=int(round(q*960));tr.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=no,velocity=int(ve),time=k-u));u=k
    m.save(f'{W}/{nombre}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','0.7','-R','0','-C','0','-r',str(SR),'-F',f'{W}/{nombre}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{W}/{nombre}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'{W}/{nombre}.wav','-f','f32le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(np.float64).reshape(-1,2);o=np.zeros((N,2));n=min(N,len(a));o[:n]=a[:n];return o
b=.30;P=[(0,50),(1,57),(2,62),(3,58),(4,57),(6,50),(7,57),(8,63),(9,62),(10,57),(12,49),(13,56),(14,61),(15,58),(16,56)]   # re menor, de puntillas
piz=[(.06+k*b,.22,n,46+k*1.6) for k,n in P]+[(.06+k*b,.22,n-12,38+k*1.4) for k,n in P if k%3==0];cel=[(.66,.5,81,38),(.96,.5,82,34),(1.86,.7,77,36),(2.76,.5,80,40),(3.36,.5,81,44),(3.96,.5,82,50),(4.56,.6,85,58)]
trem=[(2.7,2.62,n,v) for n,v in ((50,40),(57,38),(62,40),(63,34))]+[(3.98,1.34,n,58) for n in (68,69,74)]+[(4.56,.76,n,72) for n in (80,81)]
con=[(0,2.8,38,50),(2.8,2.5,37,66)]
mis=toca('misterio',[(45,piz),(8,cel),(44,trem),(43,con)]);mis*=(1-ss(5.24,5.40,T))[:,None]
AC=[(6.30,2.35,n,v) for n,v in ((39,60),(46,56),(55,52),(62,54),(69,50))];ca2=[(6.62,.9,75,58),(6.92,.8,82,48),(7.22,.8,86,46),(7.88,.7,79,54),(8.10,.6,82,52),(8.38,.8,87,66),(8.52,.6,91,50)]
mag2=toca('congelado',[(89,AC),(8,ca2),(14,[(6.62,1.4,63,40),(8.38,1.0,75,52)]),(52,[(6.4,2.2,n,46) for n in (62,67)])]);mag2*=(1-ss(8.66,8.80,T))[:,None]
BA=[(9.55,2.3,n,v) for n,v in ((26,64),(38,58))]+[(10.95,.95,45,56)];te3=[(9.62,.9,n,36) for n in (62,65)]+[(10.36,1.5,n,48) for n in (62,65,69)]+[(11.20,.72,n,66) for n in (74,77,80)]
car=toca('cara',[(43,BA),(44,te3)]);car*=(ss(9.5,9.6,T)*(1-ss(11.88,11.95,T)))[:,None]
musica=mis*db(15)+mag2*db(17)+car*db(14);musica=musica*.8+eco(musica,GRANDE)*db(-13)
# ---------- lo que no es del cuarto: cronómetro, regreso, la onda y los párpados ----------
ex=np.zeros((N,2));P_=lambda a,t0,g,**k:pon(ex,a,t0,g,base=0,**k)
t=tt(.09);clic=np.zeros(int(.14*SR));q=norma(np.sin(2*np.pi*2900*t)*np.exp(-t*170)+.7*np.sin(2*np.pi*4700*t)*np.exp(-t*240)+.9*ruido(.09,2500,12000)*np.exp(-t*420)+.5*np.sin(2*np.pi*310*t)*np.exp(-t*90));clic[:len(q)]+=q;clic[int(.045*SR):int(.045*SR)+len(q)]+=.45*q;P_(clic,6.10,-9)
s=ss(8.70,9.50,T);cu=np.floor(s*22).astype(int);[P_(tic(k),i/SR,-21,pan=.25*np.sin(k)) for k,i in enumerate(np.where(np.diff(cu)>0)[0])]   # el cronómetro regresa
t=tt(.86);u=t/.86;f=np.cumsum(300*(9**(1-np.abs(2*u-1.1)**1.2)))/SR;zz=norma(ruido(.86,500,7000)*np.sin(np.pi*u)**2+.35*np.sin(2*np.pi*f)*np.sin(np.pi*u)**2);P_(zz,8.68,-14,fo=.06)
P_(E['cinta2'][::-1],8.45,-17,fi=.02)
q=np.where(np.diff(np.floor(np.clip(UN-PUM,0,1)*100+1e-9)*(T>9.7))>0)[0];[P_(tic(k),i/SR,-15,tono=.9**-(k*.35),pan=(-1)**k*.2) for k,i in enumerate(q)]   # un tic por cada centésima
t=tt(1.05);u=t/1.05;on=norma(ruido(1.05,90,2400)*np.exp(-((u-.62)/.17)**2)+1.2*np.sin(2*np.pi*np.cumsum(46+30*np.exp(-((u-.62)/.14)**2))/SR)*np.exp(-((u-.64)/.2)**2));P_(on,9.70,-7)   # la onda llega a la cara (10.36)
for i,(f,d) in enumerate(((1760,.0),(2217,.05),(2637,.10),(3322,.15))): t=tt(.9);P_(np.sin(2*np.pi*f*t)*np.exp(-t*5.5)*np.minimum(1,t/.02),10.28+d,-29,pan=(-1)**i*.5)   # brillo de burbuja
t=tt(.62);u=t/.62;P_(norma(ruido(.62,160,1500)*u**1.5*np.minimum(1,(1-u)/.06)),11.33,-15);t=tt(.16);P_(norma(np.sin(2*np.pi*np.cumsum(70+90*np.exp(-t*60))/SR)*np.exp(-t*30)+.3*ruido(.16,300,1800)*np.exp(-t*70)),11.92,-5,fo=.05)   # los párpados se cierran
ex+=eco(ex,GRANDE)*db(-19)
# ---------- mezcla ----------
baja=1-.45*np.exp(-np.clip(T-PUM,0,9)/.25)*(T>=PUM);tot=mundo*db(2)+hie+musica*(db(-9)*baja)[:,None]+ex
tot=fil(tot,'high',30);np.save(f'{W}/tot.npy',tot)
def lim(x,te=.97,m=.003,s=.12):                                      # limitador suave
    e=np.abs(x).max(1);k=int(m*SR);from_=np.lib.stride_tricks.sliding_window_view(np.pad(e,(0,k)),k+1).max(1);g=np.minimum(1,te/np.maximum(from_,1e-9));o=np.empty(len(g));a=np.exp(-1/(s*SR));y=1.
    for i,q in enumerate(g): y=q if q<y else 1-(1-y)*a if q>=1 else min(q,1-(1-y)*a);o[i]=y
    w=np.hanning(2*k+1);w/=w.sum();return x*np.convolve(np.pad(o,k,mode='edge'),w,'valid')[:len(x),None]
g=db(float(os.environ.get('GAN','4')));y=lim(tot*g,.80);y[-int(.012*SR):]*=np.linspace(1,0,int(.012*SR))[:,None];y.astype(np.float32).tofile(f'{W}/mix.f32')
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i',f'{W}/mix.f32','-c:a','aac','-b:a','256k',SAL],check=True)
r=lambda a,b:20*np.log10(np.sqrt((y[int(a*SR):int(b*SR)]**2).mean())+1e-9);print('volumen por parte (dB):',{n:round(r(a,b),1) for n,a,b in (('afuera',0,3),('adentro',3,5.2),('respiro',5.4,5.59),('pum',5.6,5.9),('congelado',6.4,8.6),('regreso',8.7,9.5),('cara',9.6,10.3),('onda',10.3,10.6),('final',11.2,11.9))});print(subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',SAL,'-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,text=True).stderr.split('Summary:')[-1].replace('\n',' ')[:420])
