# Los sonidos de la noche: lluvia, viento, truenos, pasos, el ¡PUM!, y las escenas del cuarto, la rama del gatito y el final.
# La primera parte se arma en «segundos de la noche» y se toca con el mismo reloj que la imagen: cuando el tiempo se detiene, el sonido se frena y se congela; cuando regresa, suena al revés.
from base import *
from scipy.interpolate import PchipInterpolator
PUM=5.90;TC=PUM+.35;FRENA=.30;TX=TC+FRENA/2;U0=-1.0;U1=8.2;NU=int((U1-U0)*SR);uu=U0+np.arange(NU)/SR
LEN=np.array([[10.78,-.001],[10.90,0],[11.35,.0062],[11.72,.0085],[14.95,.0125],[15.95,.030],[17.45,.0325],[17.95,.036],[18.50,.082],[18.85,.095]])
def noche(t):                                                         # el reloj de js/historia.js
    q=np.clip(t-TC,0,FRENA);u=np.where(t<TC,t,TC+q-q*q/(2*FRENA));u=np.where((t>=TC+FRENA)&(t<10.0),TX+.0004*(t-TC-FRENA),u);k=ss(10.0,10.78,t);u=np.where((t>=10.0)&(t<10.78),(TX+.004)*(1-k)+(PUM-.02)*k,u);return np.where(t>=10.78,PUM+PchipInterpolator(LEN[:,0],LEN[:,1])(np.clip(t,10.78,18.85)),u)
UN=noche(T);VEL=np.gradient(UN,1/SR);RAF=np.array([[0,.55],[1.6,.7],[2.7,.45],[3.9,1.15],[4.95,.75],[5.7,.6],[6.5,1.5]]);raf=np.interp(uu,RAF[:,0],RAF[:,1])
def gota(f): t=tt(.030);return norma(ruido(.030,2200,9500)*np.exp(-t*330)+.8*np.sin(TAU*f*t)*np.exp(-t*260)+.5*np.sin(TAU*260*t)*np.exp(-t*150))
def tic(k): t=tt(.05);f=(3100,2500)[k%2];return norma(np.sin(TAU*f*t)*np.exp(-t*230)+.5*np.sin(TAU*f*1.71*t)*np.exp(-t*320)+.7*ruido(.05,3000,11000)*np.exp(-t*600)+.35*np.sin(TAU*420*t)*np.exp(-t*120))
def una(s):                                                           # uñas en el piso: cuatro clics casi juntos y la almohadilla
    r=np.random.default_rng(s);o=np.zeros(int(.16*SR))
    for i in range(4): t=tt(.05);f=r.uniform(2300,4300);c=(np.sin(TAU*f*t)+.6*np.sin(TAU*f*1.63*t))*np.exp(-t*300)+.9*sosfilt(sos('band',[2500,9000]),r.standard_normal(len(t)))*np.exp(-t*650);j=int((i*.0075+r.uniform(0,.004))*SR);o[j:j+len(c)]+=c*r.uniform(.5,1)
    t=np.arange(len(o))/SR;return norma(o+.55*np.sin(TAU*(150+60*np.exp(-t*50))*t)*np.exp(-t*48))
def silbido(n,ra):                                                    # el viento en la ventana entreabierta: sube y baja con la ráfaga
    x=rng.standard_normal(n);s=np.zeros(n)
    for f0,g in ((430,1),(655,.55),(980,.25)): s+=g*sosfilt(sos('band',[f0*.94,f0*1.07]),x)
    return norma(s)*np.clip(ra-.35,0,2)**1.6
def lluvia(E,n,ra,sem=0):
    o=np.zeros((n,2))
    for k,s in enumerate((0,2.7)): o[:,k]+=cama(np.roll(E['lluvia_ventana'],int((s+sem)*SR)),n)*(.75+.35*ra)
    v=np.zeros((n,2))
    for k,s in enumerate((0,3.9)): v[:,k]+=cama(np.roll(E['viento'],int((s+sem)*SR)),n)*ra**1.5
    return o,v
def arma(E):
    # ---------- primera parte, en segundos de la noche ----------
    ll,vi=lluvia(E,NU,raf);fuera=ll*db(-28)+vi*db(-28);den=np.zeros((NU,2));coc=np.zeros((NU,2));P=lambda b,a,t0,g,**k:pon(b,a,t0,g,base=U0,**k)
    s=silbido(NU,raf)*db(-17);den[:,0]+=s*1.15;den[:,1]+=s*.6
    for i in range(64): P(fuera,gota(rng.uniform(1500,4200)),rng.uniform(-.2,3.0),rng.uniform(-25,-12),pan=rng.uniform(-.85,.85))   # gotas en el vidrio, a un palmo de la cámara
    P(fuera,E['trueno_lejos'],1.32,-10,ini=.85,fin=3.4,fi=.15,fo=.9);P(fuera,fil(E['trueno_rumor'],'low',900),2.92,-9,fin=2.25,fi=.05,fo=.9,pan=-.2);P(fuera,E['trueno_lejos'],4.78,-9,ini=.7,fin=2.6,fi=.10,fo=.8,pan=-.25)   # siempre después de la luz, y cada vez más cerca
    for t0,ini,g,p in ((.24,.915,-20,-.1),(1.41,1.78,-19,.05),(2.54,2.72,-18,.1)): P(den,fil(E['descalzo1'],'low',2600),t0,g,ini=ini,fin=ini+.35,tono=.86,pan=p,fo=.12)   # de puntillas
    for k in range(30): P(den,tic(k),-.75+k*.25,-27+(k%2)*-2,pan=.35)   # el despertador de la mesita
    for t0,g in ((3.62,-19),(4.80,-19),(5.52,-21)): t=tt(.12);f=np.cumsum(620*(1+.9*(1-np.exp(-t*30))))/SR;P(den,norma(np.sin(TAU*f)*np.exp(-t*34)+.25*ruido(.12,1500,6000)*np.exp(-t*90)),t0,g,pan=-.55)   # la gotera cae en la cubeta
    for i,(t0,g) in enumerate(((3.98,-6),(4.54,-3),(5.10,0))): P(coc,una(i+1),t0,g,pan=.45);P(coc,una(i+9),t0+.085,g-7,pan=.5)   # tac… tac… tac
    t=tt(.6);cuerpo=np.sin(TAU*np.cumsum(58+95*np.exp(-t*26))/SR)*np.exp(-t*7.5)+.5*ruido(.6,120,900)*np.exp(-t*22);latas=sum(g*np.sin(TAU*f*t+f)*np.exp(-t*d) for f,g,d in ((412,1,5.5),(655,.8,6.5),(1038,.7,8),(1622,.55,10),(2410,.4,14),(3380,.3,19)))*np.minimum(1,t/.0006)
    P(coc,norma(cuerpo),PUM,-1);P(coc,norma(latas),PUM,-6,pan=.15);P(coc,E['olla2'],PUM,1,ini=.312,fin=1.4,tono=.80,pan=.2,fi=.0005);P(coc,E['metal2'],PUM,-3,fin=.5,tono=.72,pan=.1,fi=.0005);P(coc,E['metal1'],PUM+.004,-7,fin=.5,tono=.84,pan=.3,fi=.0005);P(coc,E['tazon1'],PUM+.13,-3,ini=.165,fin=1.9,tono=.9,pan=.35,fi=.001);P(coc,E['tapa2'],PUM+.24,-7,ini=.14,fin=3.0,tono=.95,pan=.4);P(fuera,E['trueno_cerca'],PUM-.01,9,fin=2.2,fi=.001,pan=-.15)
    P(den,E['susto1'],PUM+.185,-5,fin=.5,tono=1.06,fi=.01,fo=.06);t=tt(.34);P(den,norma(ruido(.34,300,2600)*np.sin(np.pi*t/.34)**2),PUM+.18,-17)   # agarra aire, y la ropa
    for q,g in ((.26,-15),(.31,-17)): P(den,norma(ruido(.05,200,1800)*np.exp(-tt(.05)*70)),PUM+q,g)   # las pantuflas se zafan
    den=den+eco(den,CUARTO)*db(-9);coc=coc+eco(coc,COCINA)*db(-5)
    F2=fil(fuera,'low',1500)+fil(fuera,'high',4500)*.10;D2=fil(den,'low',850);C2=fil(coc,'low',700)
    def reloj(b): x=(UN-U0)*SR;return np.stack([np.interp(x,np.arange(NU),b[:,k]) for k in (0,1)],1)
    corte=(1/(1+np.exp(np.clip((T-2.78)/.0035,-60,60))))[:,None];o=(reloj(fuera)+reloj(D2)*db(-3)+reloj(C2)*db(-6))*corte+(reloj(F2)*db(-1.5)+reloj(den)+reloj(coc))*(1-corte)
    o*=(np.clip(np.abs(VEL)/.9,0,1)**.45*np.where((T>=10.0)&(T<10.78),db(-9),1))[:,None];o*=(1-.86*ss(5.42,5.74,T)*(T<PUM))[:,None]   # si el reloj va despacio, suena más quedito; y un respiro antes del golpe
    le=(T>=10.78);gr=reloj(coc+fuera*.5)*le[:,None];gr=fil(gr,'high',28);gr=np.tanh(gr/(np.abs(gr).max()+1e-9)*2.6);o[le]=0;o+=gr*db(-23)*(ss(10.86,11.1,T)*(1-ss(11.55,11.72,T))+.5*ss(14.95,15.3,T)*(1-ss(16.6,17.6,T)))[:,None]
    # la «foto» del sonido en el instante en que todo se detiene, sostenida
    i=int((TX-.075-U0)*SR);M=16384;foto=(coc+F2+den)[i-M//2:i+M//2];mag=np.abs(np.fft.rfft(foto*np.hanning(M)[:,None],axis=0));h=np.zeros((N+M,2));fr=np.fft.rfftfreq(M,1/SR);mag=mag*(np.exp(-(fr/2600)**1.3)+.06)[:,None]
    for k in range(0,int(4.3*SR),M//8): ph=np.exp(2j*np.pi*rng.random((M//2+1,2)));j=int(6.25*SR)+k;h[j:j+M]+=np.fft.irfft(mag*ph,axis=0)*np.hanning(M)[:,None]
    h=h[:N];h=h/np.sqrt((h[int(6.8*SR):int(9*SR)]**2).mean())*db(-29)*(ss(6.24,6.50,T)*(1-.5*ss(6.6,7.6,T))*(1-ss(9.96,10.12,T)))[:,None]
    # ---------- las escenas que siguen, ya en segundos del video ----------
    B=np.zeros((N,2));Q=lambda a,t0,g,**k:pon(B,a,t0,g,**k);ra=np.interp(T,[0,37.5,39.7,40.6,41.2,42.2,43.5,45,48,51.5,53.9],[1.0,.6,.8,1.25,.7,1.6,.9,.8,.6,.8,.95]);ll,vi=lluvia(E,N,ra,3.3)
    tr=lambda a,b,f=.02:(ss(a-f,a+f,T)*(1-ss(b-f,b+f,T)))[:,None]
    ad=fil(ll,'low',1500)+fil(ll,'high',4500)*.10;av=fil(vi,'low',1500)
    B+=(ad*db(-27)+av*db(-29))*(tr(18.95,20.60,.06)+tr(43.5,46.55)+.75*tr(46.55,48.95)+tr(48.95,53.86))          # adentro del cuarto
    B+=(ll*db(-35)+vi*db(-29))*tr(37.5,40.78)+(ll*db(-30)+vi*db(-26))*tr(40.78,43.5)                              # la piel de noche y la rama del gatito, afuera
    s=silbido(N,ra)[:,None]*db(-20)*np.array([[1.1,.6]]);B+=s*(tr(43.5,46.5)+tr(50.6,53.4,.2))
    for t0 in np.arange(18.95,20.6,.25): Q(tic(int(t0*4)),t0,-30,pan=.35)
    for t0 in np.arange(48.0,53.4,.25): Q(tic(int(t0*4)),t0,-30,pan=.35)
    Q(E['trueno_lejos'],18.90,-15,ini=.6,fin=2.3,fi=.2,fo=.6);Q(fil(E['trueno_golpe'],'low',1800),36.70,-9,ini=.50,fin=1.4,fo=.5);Q(E['trueno_rumor'],40.26,-9,fin=1.3,fi=.03,fo=.6)
    Q(E['trueno_lejos'],41.58,-13,ini=.85,fin=2.0,fi=.1,fo=.4);Q(E['trueno_cerca'],42.27,-3,fin=.30,fi=.002,fo=.16);Q(fil(E['trueno_cerca'],'low',650),42.27,-1,fin=1.9,fi=.05,fo=.9)            # el rayo que esponja al gatito
    Q(E['trueno_golpe'],43.60,-2,ini=.50,fin=.95,fi=.003,fo=.25,pan=.3);Q(fil(E['trueno_golpe'],'low',700),43.60,-5,ini=.50,fin=2.4,fi=.05,fo=1.2,pan=.3);Q(E['trueno_lejos'],50.62,-15,ini=.7,fin=2.8,fi=.3,fo=.8)
    # hojas de la rama: se sacuden con la ráfaga
    x=fil(fil(rng.standard_normal((N,2)),'high',2600),'low',9000);B+=x*db(-37)*((ra**2)*(.6+.4*np.sin(TAU*3.1*T)*np.sin(TAU*.9*T)))[:,None]*tr(40.78,43.5)
    # Canelo camina con la olla puesta: cuatro uñitas por paso, y como la sombra es de monstruo, cada paso retumba
    PA=[(44.71,-5),(45.01,-9),(45.31,-2),(45.61,-6),(45.92,1),(46.22,-3)];K=np.zeros((N,2))
    for i,(t0,g) in enumerate(PA): pon(K,una(20+i),t0,g,pan=.25-.09*i);pon(K,una(40+i),t0+.07,g-5,pan=.30-.09*i)
    for i,(t0,g) in enumerate(PA[::2]): t=tt(.55);pon(K,norma(np.sin(TAU*np.cumsum(41+58*np.exp(-t*22))/SR)*np.exp(-t*7)+.25*ruido(.55,60,300)*np.exp(-t*14)),t0,-7+i*2.0,fi=.002)
    for t0,g in ((44.86,-22),(45.46,-20),(46.06,-17)): pon(K,E['olla4'],t0,g,fin=.35,tono=1.15,pan=.1)            # la olla le baila en la cabeza
    B+=K+eco(K,COCINA)*db(-2)
    K=np.zeros((N,2))                                                                                              # el final: otra vez tac… tac… tac, y nadie sabe quién
    for i,(t0,g) in enumerate(((52.45,-7),(52.90,-4),(53.35,-1))): pon(K,una(i+1),t0,g,pan=.45);pon(K,una(i+9),t0+.085,g-7,pan=.5)
    pon(K,E['miau1'],53.44,-21,ini=.05,tono=1.42,pan=.5,fi=.03,fo=.06)                                             # quien escucha con audífonos lo descubre
    B+=K+eco(K,COCINA)*db(-4);B*=(1-.9*ss(53.60,53.86,T))[:,None]
    return dict(noche=o,hielo=h,cuarto=B)
