# Los sonidos del viaje por dentro del cuerpo y los objetos: cada uno cae en el mismo instante en que se ve (los tiempos son los de js/guion.js y de cada escena).
from base import *
PUM=5.90;PEGA=11.72+.42;MIDE=W('hueso',9);CLIC=W('cara',1)-.05;ALARMA=W('alarma',6)-.02;PEL=[W('peligro',i) for i in range(3)];QUE=W('nisabes',4);ADR=W('adrenalina',0);ZAS=29.53;LATE=[30.24+x for x in (.06,.50,.87,1.21)];ABRE=W('aire',1)-.06
APAGA=W('pupila',3)+.10;CRECE=W('pupila',5)+.02;FIN=W('pupila',9)+.10;JALA=W('pelito',6)+.02;VER=W('truco',4)-.02;MORDIDA=W('pan',3)+.28;CLONC=48.42;LUZP=W('quien',0)+.12
def tic(k): t=tt(.05);f=(3100,2500)[k%2];return norma(np.sin(TAU*f*t)*np.exp(-t*230)+.5*np.sin(TAU*f*1.71*t)*np.exp(-t*320)+.7*ruido(.05,3000,11000)*np.exp(-t*600)+.35*np.sin(TAU*420*t)*np.exp(-t*120))
def soplido(d,lo,hi,c=.6,an=.2,grave=0):                              # algo grande que pasa: ruido con su lomo en el momento c, más un tono grave
    u=tt(d)/d;e=np.exp(-((u-c)/an)**2);x=ruido(d,lo,hi)*e
    if grave: x=norma(x)+1.1*np.sin(TAU*np.cumsum(grave*(1+.7*e))/SR)*np.exp(-((u-c-.02)/(an*1.2))**2)
    return norma(x)*np.minimum(1,(1-u)/.04)*np.minimum(1,u/.03)
def zas(d,f0,f1,k=1.,q=.35): t=tt(d);f=f0*(f1/f0)**((t/d)**k);x=rng.standard_normal(len(t));fa=TAU*np.cumsum(f)/SR;b=sosfilt(sos('low',60+q*300),x*np.cos(fa))*np.cos(fa)+sosfilt(sos('low',60+q*300),x*np.sin(fa))*np.sin(fa);return norma(b)*np.sin(np.pi*np.clip(t/d,0,1))**.7   # un soplo que resbala de tono
def chispas(d,n0,n1,lo=1800,hi=11000,s=1):                            # crujido eléctrico: cada vez más chispitas
    r=np.random.default_rng(s);o=np.zeros(int(d*SR)+3000);t=0
    t=0
    while t<d:
        k=t/d;L=int(r.uniform(.0008,.004)*SR);i=int(t*SR);o[i:i+L]+=r.standard_normal(L)*np.exp(-np.arange(L)/L*4)*r.uniform(.15,1)**2;t+=r.exponential(1/(n0+(n1-n0)*k))
    return norma(fil(fil(o,'high',lo),'low',hi))
def campana(f,d,k,ar=((1,1),(2.76,.42),(5.4,.20),(8.9,.08))): t=tt(d);return norma(sum(g*np.sin(TAU*f*m*t)*np.exp(-t*k*(1+.55*(m-1))) for m,g in ar)*np.minimum(1,t/.0012))
def glup(f0,f1,d,k=9): t=tt(d);return norma(np.sin(TAU*np.cumsum(f0*(f1/f0)**(t/d))/SR)*np.exp(-t*k)*np.minimum(1,t/.004))   # burbuja
def hueco(f,d,k,cu=.5):                                               # golpe hondo; «cu» es el cuerpo que sí alcanza a sonar en la bocina de un celular
    t=tt(d);x=np.tanh(2.3*(np.sin(TAU*np.cumsum(f*(1+.9*np.exp(-t*42)))/SR)*np.exp(-t*k)+.22*ruido(d,60,420)*np.exp(-t*k*2.2)));y=np.sin(TAU*np.cumsum(f*4.1*(1+.55*np.exp(-t*30)))/SR)*np.exp(-t*k*1.7)+.55*np.sin(TAU*f*6.7*t)*np.exp(-t*k*2.6)+.9*norma(ruido(d,280,1500))*np.exp(-t*(38+k))
    return norma(.62*x+cu*y)
def resorte(f,d,vib=17,k=4.5): t=tt(d);return norma(np.sin(TAU*np.cumsum(f*(1+.34*np.exp(-t*3)*np.sin(TAU*vib*t)))/SR)*np.exp(-t*k)+.35*np.sin(TAU*np.cumsum(2.4*f*(1+.34*np.exp(-t*3)*np.sin(TAU*vib*t)))/SR)*np.exp(-t*k*1.8))
def arma(E):
    S={k:np.zeros((N,2)) for k in ('seco','carne','cerebro','grande','cuarto')};P=lambda b,a,t0,g,**k:pon(S[b],a,t0,g,**k)
    # ---------- el cronómetro: se detiene, regresa y vuelve a andar ----------
    t=tt(.09);q=norma(np.sin(TAU*2900*t)*np.exp(-t*170)+.7*np.sin(TAU*4700*t)*np.exp(-t*240)+.9*ruido(.09,2500,12000)*np.exp(-t*420)+.5*np.sin(TAU*310*t)*np.exp(-t*90));c=np.zeros(int(.14*SR));c[:len(q)]+=q;c[int(.045*SR):int(.045*SR)+len(q)]+=.45*q;P('grande',c,PUM+.50,-9)
    s=ss(10.0,10.78,T);cu=np.floor(s*22).astype(int);[P('seco',tic(k),i/SR,-22,pan=.25*np.sin(k)) for k,i in enumerate(np.where(np.diff(cu)>0)[0])]
    t=tt(.84);u=t/.84;f=np.cumsum(300*(9**(1-np.abs(2*u-1.1)**1.2)))/SR;P('grande',norma(ruido(.84,500,7000)*np.sin(np.pi*u)**2+.35*np.sin(TAU*f)*np.sin(np.pi*u)**2),9.98,-18,fo=.06);P('seco',E['cinta2'][::-1],9.75,-21,fi=.02)
    # ---------- la onda cruza el cuarto y nos metemos en la oreja ----------
    P('grande',soplido(.95,90,2400,.52,.20,46),10.80,-8);P('seco',E['clava1'],11.20,-10,fin=.62,fo=.10);P('carne',soplido(.50,140,1500,.86,.30,60),11.68,-8,fo=.02)
    # ---------- el tímpano y los huesitos ---------- se mecen 3 veces por segundo, igual que en la imagen
    P('carne',hueco(46,1.5,2.6,.95),PEGA,-2);P('carne',hueco(52,1.0,4,.7),PEGA+.62,-9);t=tt(1.9);P('carne',norma(np.sin(TAU*np.cumsum(66+15*np.sin(TAU*3*t))/SR)*np.exp(-t*2.0)*(.55+.45*np.sin(TAU*3*t))),PEGA+.03,-13)
    P('carne',fil(E['olla2'],'low',1500),PEGA,-13,ini=.312,fin=.95,tono=.30,fo=.6)                                 # la misma olla, oída desde adentro
    for k in range(9):
        q=.083+k*.1667;t=tt(.10);P('carne',norma(np.sin(TAU*1180*(1+.06*(k%2))*t)*np.exp(-t*95)+.6*np.sin(TAU*2750*t)*np.exp(-t*170)+.5*ruido(.10,600,5200)*np.exp(-t*260)),PEGA+q,-3-20*np.log10(np.exp(1.5*q)),pan=.2*(-1)**k)
    P('seco',zas(.42,700,2300),MIDE-.14,-14,pan=.4);P('cuarto',E['clic1'],MIDE+.17,-9,fin=.05,tono=.55);P('seco',glup(620,980,.10,24),W('hueso',10)-.02,-13,pan=.35);P('cuarto',norma(ruido(.03,1800,6000)*np.exp(-tt(.03)*190)),MIDE+.36,-12,pan=-.1);P('seco',glup(520,760,.10,24),W('hueso',11)-.08,-15)   # regla, etiqueta de 3 mm, grano de arroz
    # ---------- la chispa: de la oreja a los dos párpados ----------
    P('seco',chispas(1.56,45,230,1200,s=3),14.98,2,pan=.25);P('grande',fil(E['zap1'],'high',900),14.99,-9,fin=1.50,tono=1.12,pan=.3);t=tt(1.53);P('grande',norma(np.sin(TAU*np.cumsum(210*(5.6**((t/1.53)**1.3))*(1+.03*np.sin(TAU*31*t)))/SR)*(t/1.53)**1.4),14.99,-20,fo=.02)
    for i,(f,p) in enumerate(((1318.5,-.55),(1975.5,.55))): P('grande',campana(f,1.3,5),16.52+.035*i,-12,pan=p)
    P('seco',chispas(1.7,95,20,2600,s=5),16.60,-20);t=tt(.56);u=t/.56;P('seco',norma(ruido(.56,160,1500)*u**1.5*np.minimum(1,(1-u)/.06)),17.92,-11);P('seco',hueco(62,.24,22,.9),18.44,-5,fo=.05)     # los párpados se cierran
    # ---------- lo que ve: Lupe ----------
    P('seco',zas(.26,1500,500),18.94,-25);P('cuarto',E['clic1'],CLIC-.012,5);P('cuarto',E['nina1'],20.20,-10,ini=.05,tono=1.08,fi=.01,fo=.08,pan=-.05)
    # ---------- el ojo y la foto que viaja ----------
    P('grande',soplido(.66,120,3200,.74,.24,44),20.42,-13,fo=.03);P('grande',E['brillo1'],21.04,-25,fin=1.3,fo=.7)
    for t0,p,f0,f1 in ((21.24,-.7,900,380),(21.60,.75,1300,480),(21.93,-.75,1000,420),(22.22,.7,1500,560),(22.46,-.5,1200,620)): P('cerebro',zas(.34,f0,f1,.8),t0,-12,pan=p)
    P('cerebro',chispas(8.2,16,16,1500,9000,s=8),21.30,-20,pan=-.2);P('cerebro',chispas(8.2,16,16,1500,9000,s=9),21.30,-20,pan=.3);t=tt(1.64);P('cerebro',norma(np.sin(TAU*np.cumsum(110*(4**(t/1.64)))/SR)*(t/1.64)+.4*ruido(1.64,200,1600)*(t/1.64)**2),21.12,-21,fo=.02)
    P('cerebro',hueco(74,.4,11,.8),22.74,-7);P('cerebro',campana(880,1.0,5),22.74,-15)
    # ---------- la alarma ---------- la sirena sube y baja con la misma vuelta de la luz (0.62 por segundo)
    a,b=ALARMA,28.45;n=int((b-a)*SR);t=np.arange(n)/SR;lf=.5-.5*np.cos(TAU*.62*t);fr=520+520*lf**.8;fa=TAU*np.cumsum(fr)/SR;si=np.tanh(2.2*np.sin(fa)+.5*np.sin(2*fa+.4));si=fil(fil(si,'low',2600),'high',380);le=fil(si,'low',520)*1.5;k=ss(26.24,26.36,a+t)*(1-ss(28.40,28.45,a+t));e=np.minimum(1,t/.03)*(1-.55*ss(24.10,24.30,a+t));P('cerebro',norma(si*(1-k)+le*k*.5)*e,a,-15,fo=.03)
    P('cerebro',E['timbre'],ALARMA,-20,fin=1.35,tono=1.1,pan=-.3,fo=.2);P('cerebro',E['pito1'],ALARMA+.30,-13,fin=.76,fo=.06,pan=.1)
    for i,q in enumerate(PEL): P('cerebro',hueco(70+8*i,.42,10),q-.01,-8+i);P('cerebro',norma(ruido(.12,900,7000)*np.exp(-tt(.12)*36)),q-.01,-20)
    # ---------- el rompecabezas a medias ----------
    P('cerebro',E['piezas1'],26.38,-17,tono=.8,pan=.3);P('cerebro',E['encaja'],26.77,-6,fin=.2,tono=.9,pan=.15);P('cerebro',E['piezas2'],27.10,-21,tono=.75,pan=-.3);P('cerebro',E['encaja'],27.90,-13,fin=.2,tono=.8,pan=-.15)
    for i,(f,p) in enumerate(((520,-.3),(620,.6),(780,.1))): P('cerebro',glup(f,f*1.75,.15,13),QUE-.06+i*.13,-21,pan=p)
    # ---------- ¡adrenalina! ---------- brinco, botonazo y la orden que baja
    P('cerebro',zas(.26,420,1500,1.3),28.44,-20);P('seco',hueco(58,.55,8,.9),ADR,-3);P('cerebro',E['metal1'],ADR,-9,fin=.4,tono=.62);P('seco',E['clic2'],ADR-.04,-8,ini=.44,fin=.56,tono=.6);P('cerebro',resorte(170,.5,15,7),ADR+.05,-19);P('grande',soplido(.62,300,6500,.35,.34),ADR+.02,-15)
    P('carne',zas(.24,2600,500),29.31,-15);t=tt(.24);P('carne',norma(np.sin(TAU*np.cumsum(1500*(.22**(t/.24)))/SR)),29.31,-22)
    for q,p,f in ((ZAS,-.45,330),(ZAS+.05,.45,392)): P('carne',glup(f,f*2.3,.16,14),q,-8,pan=p)                     # los gorritos saltan
    P('grande',E['escarcha'],ZAS-.05,-18,fin=1.2,fo=.6);r=np.random.default_rng(4);ES=[74,76,79,81,83,86,88,91,93,95,98]
    for i in range(34): u=r.uniform(0,1)**1.4*.80;P('grande',campana(440*2**((ES[r.integers(0,11)]-69)/12),.35,16,((1,1),(3.9,.3))),ZAS+.03+u,-27-7*u,pan=r.uniform(-.8,.8))   # lluvia de oro
    # ---------- el corazón ---------- lub-dub en cada apretón, y la ola que corre por las tuberías
    for i,l in enumerate(LATE):
        d=(LATE[i+1] if i<len(LATE)-1 else l+.22)-l;P('carne',hueco(50+3*i,.26,16,1.1),l,-2+.4*i);P('carne',hueco(78+3*i,.16,26,1.1),l+.44*d,-7+.4*i);P('carne',soplido(.30,180,1300,.35,.22),l+.02,-15,pan=(-1)**i*.35)
    # ---------- los caminos del aire se abren: una respiración honda ----------
    d=1.62;t=tt(d);u=t/d;x=ruido(d,260,5200);x=norma(fil(x,'low',2600)+.8*ruido(d,700,1300))*ss(0,.45,u)*(1-ss(.93,1,u));P('grande',x,ABRE-.02,-8);P('grande',E['tunel2'],ABRE+.02,-9,fin=1.6,tono=1.0,fo=.3);P('carne',norma(barre(.75,120,48)*np.sin(np.pi*tt(.75)/.75)**.8),ABRE-.05,-13);P('carne',E['clava2'],31.70,-22,fin=.5)
    # ---------- la pupila ---------- la vela chisporrotea, se apaga de un soplo, y el hoyito crece
    P('cuarto',chispas(1.20,20,20,900,6000,s=12),33.55,-22,pan=-.45);P('cuarto',E['soplo1'],APAGA-.02,-2,ini=1.72,fin=2.15,fi=.02,fo=.12,pan=-.3);P('seco',norma(barre(.9,96,38)*np.exp(-tt(.9)*2.6)),APAGA+.10,-12)
    def di(t): a=3+.9*ss(CRECE-.35,CRECE+.1,t);k=np.clip((t-CRECE)/(FIN-CRECE),0,1);return a+(8-a)*(1-(1-k)**2.2)
    q=np.arange(CRECE-.35,FIN+.02,1/2000);D=di(q);M=[q[np.argmax(D>=m)] for m in np.arange(3.5,8.0,.5)]+[FIN-.10]
    for i,t0 in enumerate(M): P('seco',campana(740*2**(i/12),.16,34,((1,1),(2,.35))),t0,-17,pan=-.25+.05*i)       # una notita por cada medio milímetro
    d=FIN-CRECE+.30;t=tt(d);f=74*(3.2**ss(0,d-.3,t));P('grande',norma((np.sin(TAU*np.cumsum(f)/SR)+.5*np.sin(TAU*np.cumsum(f*1.502)/SR)+.35*np.sin(TAU*np.cumsum(f*2.01)/SR))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.3)),CRECE-.05,-9)
    P('grande',soplido(.56,90,2600,.80,.24,40),36.96,-9,fo=.02)
    # ---------- los pelitos y su músculo ----------
    x=fil(fil(rng.standard_normal(int(.62*SR)),'high',1600),'low',8000)*np.abs(np.sin(TAU*9*tt(.62)))**1.5*np.sin(np.pi*tt(.62)/.62);P('seco',norma(x),37.48,-14)                       # la cámara pasa rozando el pelo
    P('seco',glup(560,840,.11,22),W('pelito',4)+.22,-15,pan=.4);P('carne',norma(barre(.30,150,330,1.6)*np.sin(np.pi*tt(.30)/.30)+.3*ruido(.30,200,900)*np.sin(np.pi*tt(.30)/.30)),JALA-.22,-16);P('carne',hueco(84,.3,15,.9),JALA,-5);P('grande',resorte(294,.8,20,5),JALA+.01,-10)
    r=np.random.default_rng(6)
    for i in range(46): k=i/45;t0=JALA+.24+.62*k**.85+r.uniform(-.006,.006);d=.09;t=tt(d);P('grande',norma(np.sin(TAU*np.cumsum(r.uniform(700,1000)*(1.5+k)*(1+1.2*t/d))/SR)*np.exp(-t*48)+.5*ruido(d,2500,9000)*np.exp(-t*90)),t0,-16-6*k,pan=r.uniform(-.8,.8))   # se paran como una ola
    # ---------- el gatito ----------
    P('cuarto',E['ronroneo'],40.80,-19,ini=.5,fin=.98,fi=.05,fo=.10);P('cuarto',E['puf2'],VER-.13,2,fin=.62,fo=.34);P('cuarto',norma(ruido(.22,1800,9000)*np.exp(-tt(.22)*16)),VER,-10);P('cuarto',E['miau1'],VER+.02,-11,ini=.22,fin=.62,tono=1.55,fo=.08);P('cuarto',E['miau1'],43.20,-14,ini=.10,fin=.60,tono=1.75,fi=.02,fo=.10)
    # ---------- la pantufla ----------
    P('cuarto',zas(.22,500,2200),43.47,-15,pan=-.35);P('cuarto',resorte(330,.9,11,4),43.56,-20,pan=-.15)
    P('cuarto',np.tanh(3*E['rugido1']),44.58,-7,fin=1.5,tono=.92,fo=.7)                                                       # la sombra
    # ---------- Canelo ----------
    P('cuarto',E['pan1'],MORDIDA-.02,-5,ini=.98,fin=1.26,fi=.001);P('cuarto',E['pan1'],MORDIDA+.18,-9,ini=.52,fin=.66,fi=.002);P('cuarto',E['pan1'],MORDIDA+.32,-10,ini=1.02,fin=1.18,fi=.002,tono=1.1);P('cuarto',E['jadeo1'],MORDIDA+.44,-17,ini=.02,fin=.72,tono=1.1,fo=.15)
    for i,t0 in enumerate(np.arange(46.72,47.7,.209)): P('cuarto',norma(ruido(.07,120,1500)*np.exp(-tt(.07)*55)),t0,-24,pan=(-1)**i*.3)   # la cola pega en el piso
    P('cuarto',E['metal2'],CLONC,-9,fin=.45,tono=1.15);P('cuarto',E['olla3'],CLONC-.05,-13,fin=.30,tono=1.1);P('cuarto',norma(barre(.18,320,180)),CLONC-.02,-24)
    for t0 in (49.10,49.52,49.94): P('cuarto',norma(ruido(.07,120,1500)*np.exp(-tt(.07)*55)),t0,-25)
    # ---------- la linterna hacia la puerta ----------
    P('cuarto',norma(ruido(.36,300,2600)*np.sin(np.pi*tt(.36)/.36)**2),LUZP-.02,-20);P('grande',campana(1568,1.4,4),LUZP+.32,-15,pan=.35);P('grande',campana(1661,1.4,4),LUZP+.40,-17,pan=.45)
    def falla(d): t=tt(d);return norma(np.sign(np.sin(TAU*120*t))*np.abs(np.sin(TAU*25.5*t))**.6+.5*ruido(d,2500,9000))
    P('cuarto',falla(.07),52.90,-23,pan=-.2);P('cuarto',falla(.16),53.19,-20,pan=-.2);P('cuarto',E['clic1'],53.345,-11,pan=-.2)
    t=tt(.36);u=t/.36;P('seco',norma(ruido(.36,140,1300)*u**1.5*np.minimum(1,(1-u)/.06)),53.48,-17);P('seco',hueco(60,.10,30,.8),53.80,-9,fo=.03)
    o=S['seco']+S['carne']*1.0+eco(S['carne'],CARNE)*db(-7)+S['cerebro']+eco(S['cerebro'],CEREBRO)*db(-10)+S['grande']+eco(S['grande'],GRANDE)*db(-15)+S['cuarto']+eco(S['cuarto'],CUARTO)*db(-9)
    return o
