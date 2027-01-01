# Los efectos de «¡Feliz 2027!»: cada uno suena cuando se ve. Los grabados son de la biblioteca gratis de vidIQ (no se guardan en el repositorio); lo demás se fabrica aquí.
from base import *
GL,RE,PU,BO_,RO,GR,FO=[G[k] for k in ('GLOBO','REACCION','PUM','BOLA','ROMPE','GRAN','FOTO')];VIAJE=40/343      # los cohetes revientan a 40 metros: el trueno llega un poquito después que la luz
def arma(SFX):
    E={k:lee(f'{SFX}/{k}.wav') for k in ('burbuja','canon1','canon2','cohete1','cohete2','vivas1','vivas2','grupo','ladrido','palmas','brillo1','brillo2')}
    Z=lambda:np.zeros((N,2));B={k:Z() for k in ('chat','papel','bola','golpe','cohetes','gente','muelle','estrellita','canelo','letras')};r=np.random.default_rng(5)
    timbre=lambda f,d,t60,ar=((1,1),(2.76,.35),(5.4,.14)):sum(a*np.sin(TAU*f*k*tt(d))*np.exp(-6.9*tt(d)*k**.6/t60) for k,a in ar)
    # ---- el chat: puntitos, globo, reacción y el cañón que se aprieta antes de tronar
    for i,t in enumerate((.04,.14,.24)): pon(B['chat'],timbre(900+120*i,.06,.05,((1,1),(2,.2))),t,-36,-.3)
    pon(B['chat'],E['burbuja'],GL-.005,-8,-.25);pon(B['chat'],E['burbuja'],RE-.005,-7,.05,1.38);pon(B['chat'],timbre(1568,.7,.55),RE+.02,-25,.05);pon(B['chat'],timbre(2349,.7,.5),RE+.07,-28,.1)
    d=.25;k=tt(d)/d;pon(B['chat'],barre(d,420,1500,1.5)*(k**2)*(1+.4*np.sin(TAU*26*tt(d)))*.5,PU-d,-22,.05,fo=.006)
    pon(B['chat'],E['canon1'],PU-.004,-3,.05);pon(B['chat'],E['canon2'],PU,-3.5,.05);pon(B['chat'],ruido(.20,220,1400)*np.exp(-tt(.20)/.040),PU,3,.05)
    # ---- papelitos: muchísimos roces cortitos
    def llueve(t0,t1,n0,n1,g,lo=1700,hi=7500,sem=1,la=.006,pan=0):
        m=int((n0+n1)/2*(t1-t0));u=r.random(m);q=t0+(t1-t0)*(u if n0==n1 else (1-np.sqrt(1-u*(1-(n1/n0)**2)))/(1-n1/n0));a=r.random(m)**2
        x=granos(q,a,la*(.5+r.random(m)),lo,hi,sem)
        for j in (0,1): B['papel'][:,j]+=x*db(g)*(1+pan*(1 if j else -1))
    llueve(PU+.02,PU+.95,520,90,-25,sem=2);llueve(PU+.02,PU+.95,520,90,-25,sem=3,pan=.6)
    llueve(RO+.02,RO+2.4,1300,90,-22,sem=4,pan=-.6);llueve(RO+.02,RO+2.4,1300,90,-22,sem=5,pan=.6);llueve(RO+2.4,DUR,55,40,-31,sem=6,pan=.3);llueve(RO+2.4,DUR,55,40,-31,sem=7,pan=-.3)
    # ---- la bola baja girando (vidritos que tintinean), se detiene, y al final la suben
    for i in range(26): u=(i+r.random())/26;pon(B['bola'],timbre((5200-2300*u)*(1+.5*r.random()),.35,.22,((1,1),(1.51,.5))),PU+.10+.42*u,-31+5*u,(r.random()-.5)*1.2)
    pon(B['bola'],E['brillo1'],BO_-.03,-17,0);d=.42;k=tt(d)/d;pon(B['bola'],ruido(d,500,2600)*np.sin(np.pi*k)**1.5,PU+.08,-20)
    for i in range(22): u=(i+r.random())/22;pon(B['bola'],timbre((2700+2900*u)*(1+.4*r.random()),.35,.22,((1,1),(1.51,.5))),GR-.74+.62*u,-35+3*np.sin(np.pi*u),(r.random()-.5)*1.1)
    d=.9;k=tt(d)/d;x=rng.standard_normal(len(k));o=np.zeros(len(k))
    for lo,hi,a,b in ((300,900,0,.6),(900,2600,.25,.9),(2600,7500,.5,1.01)): o+=fil(x,'band',[lo,hi])*np.clip((k-a)/(b-a),0,1)**1.6
    pon(B['bola'],o,GR-d,-21,fo=.02)
    # ---- el golpe: el chat se raja y sale volando
    d=.55;t=tt(d);pon(B['golpe'],np.tanh(2.2*np.sin(TAU*np.cumsum(44+62*np.exp(-t/.045))/SR)*np.exp(-t/.16)),RO,-5,fo=.1);pon(B['golpe'],ruido(.30,170,1300)*np.exp(-tt(.30)/.055),RO,-1);pon(B['golpe'],E['cohete1'],RO,-7,0,1.15)
    q=np.sort(RO+np.concatenate([r.random(70)*.045,.045+r.random(150)*.42]));x=granos(q,.35+.65*r.random(220),.004+.006*r.random(220),900,5200,11);y=granos(q+.0006,.35+.65*r.random(220),.004+.006*r.random(220),1100,6000,12);B['golpe'][:,0]+=x*db(-13);B['golpe'][:,1]+=y*db(-13)
    d=.5;t=tt(d);pon(B['golpe'],ruido(d,900,5200)*np.exp(-t/.16)*(.55+.45*np.sign(np.sin(TAU*(70+90*t)*t))),RO+.01,-16)
    # ---- cohetes: unos suben silbando, el trueno llega tantito después y los que tienen chispitas crepitan
    for i,c in enumerate(G['COHETES']):
        tb,(x,y,z),R,tp=c['t'],c['en'],c['R'],c['tipo'];pa=float(np.clip(x/11,-.75,.75));t1=tb+VIAJE;gr=-2.5+1.2*(R-7)+(3.0 if tb>GR else 0)-(5 if tp==3 else -1.5 if tp==4 else 0)
        if tp in (1,2): d=1.05;k=tt(d)/d;f=1500+1500*k**.8+45*np.sin(TAU*7*tt(d));pon(B['cohetes'],(np.sin(TAU*np.cumsum(f)/SR)+.25*np.sin(2*TAU*np.cumsum(f)/SR))*np.sin(np.pi*np.clip(k,0,1))**.8*(.6+.4*k),tb-1.15+VIAJE,-32.5,pa*.6)
        elif tb>3: d=1.0;k=tt(d)/d;pon(B['cohetes'],ruido(d,1400,5200)*np.sin(np.pi*k)**1.2,tb-1.12+VIAJE,-36,pa*.6)
        pon(B['cohetes'],E['cohete1'],t1,gr-5.5,pa,.82+.22*r.random());pon(B['cohetes'],E['cohete2'],t1-.045,gr-8,pa,.9+.25*r.random());d=.5;pon(B['cohetes'],ruido(d,180,1250)*np.exp(-tt(d)/.075),t1,gr-7,pa)
        if tp==2: q=t1+.84+.56*r.random(150)**.9;B['cohetes']+=granos(q,.3+.7*r.random(150)**2,.0025+.004*r.random(150),1300,8500,20+i)[:,None]*db(-15.5)*np.array([1-pa*.7,1+pa*.7])
        if tp==1: q=t1+.25+2.1*r.random(420);B['cohetes']+=(granos(q,r.random(420)**3*np.exp(-(q-t1)/1.1),.003,2600,9500,20+i))[:,None]*db(-20)*np.array([1-pa*.7,1+pa*.7])
        if tp==4:
            for j,f in enumerate((1318.5,1661.2,1975.5)): pon(B['cohetes'],timbre(f,.9,.7),tb+.06+.07*j,-25,pa)
    # el 2027 se escribe solo, de izquierda a derecha, tronadito por tronadito
    q=GR+.03+np.sort(r.random(46))*.42
    for t in q: u=(t-GR-.03)/.42;pon(B['cohetes'],ruido(.07,500,5200)*np.exp(-tt(.07)/.010)+.9*ruido(.07,160,520)*np.exp(-tt(.07)/.020),t,-15+4*r.random(),-.5+u)
    pon(B['cohetes'],E['cohete1'],GR+.02,-3,0,.78);d=.7;pon(B['cohetes'],ruido(d,150,1150)*np.exp(-tt(d)/.12),GR+.02,-4)
    t=GR+.3+(DUR-GR-.3)*r.random(900);B['cohetes']+=granos(t,r.random(900)**3*(.35+.65*np.exp(-(t-GR)/.9)),.003,2400,9000,77)[:,None]*db(-21)
    # ---- la gente festeja
    pon(B['gente'],E['vivas2'],RO-.16,-13,-.25,1,.45,4.6,.12,1.4);pon(B['gente'],E['vivas1'],RO-.05,-15,.35,1.06,.35,None,.1,.8);pon(B['gente'],E['grupo'],GR-.42,-8,0,1,0,None,.05,.8);pon(B['gente'],E['vivas1'],GR-.1,-11,-.35,1.04,.3,None,.1,.8);pon(B['gente'],E['vivas2'],GR+.1,-13,.3,1.03,.45,4.4,.2,.9)
    pon(B['gente'],E['vivas1'],FO-.30,-11,.25,.97,.25,None,.1,.7);pon(B['gente'],E['palmas'],FO+.18,-19,0,1,0,2.0,.2,.6)
    # ---- el muelle de tablas: cada caída de un brinco, los saltitos de Almendra y los aplausos de don Chepe
    def tabla(f,d=.30): t=tt(d);return sum(a*np.sin(TAU*f*k*t+k)*np.exp(-t/(q/k**.5)) for k,a,q in ((1,1,.060),(1.83,.7,.045),(2.9,.5,.030),(4.7,.3,.018)))+ruido(d,700,3200)*np.exp(-t/.006)*1.1
    for a,b,h in G['BRINCOS']:
        for s,f,pa,g in ((.3,112,-.35,-10),(1.9,92,.35,-8),(3.4,168,0,-10)): pon(B['muelle'],tabla(f),b+.018*(s-1.5),g,pa)
        pon(B['muelle'],tabla(210,.2),b+.02,-17,-.15)
    for i in range(int((DUR-.3-RO)/.5)+1): pon(B['muelle'],tabla(265,.12),RO+.5*i,-25,.4)
    for g in (8,9,10):
        x=sum(np.pad(ruido(.06,850,3400)*np.exp(-tt(.06)/.009),(int(q*SR),2000-int(q*SR)))*a for q,a in ((0,1),(.007,.7)));pon(B['muelle'],x,RO+.5*g,-2,.3)
    # ---- la estrellita de Lupe chisporrotea a la izquierda; más fuerte cuando la cámara se le acerca
    cerca=.62+.38*np.exp(-((T-5.0)/1.2)**2);m=int(95*(DUR-RO));t=RO+(DUR-RO)*r.random(m);x=granos(t,r.random(m)**2.5,.0015+.003*r.random(m),2600,11000,31)*1.3+fil(rng.standard_normal(N),'band',[4200,11000])*.085*(.7+.3*np.sin(TAU*11*T+2*np.sin(TAU*3.1*T)))
    x*=cerca*ss(RO-.02,RO+.12,T)*(1-ss(DUR-.35,DUR-.02,T));B['estrellita'][:,0]=x*db(-11);B['estrellita'][:,1]=x*db(-15.5)
    # ---- Canelo: «guau, guau» en el golpe
    for i,t in enumerate(G['LADRA']): a,b=((0,.235),(.245,.50))[i%2];pon(B['canelo'],E['ladrido'],t,-5.5 if t>FO else -8,-.05,1.16,a,b,.004,.04)
    # ---- letras que caen y el brillo que les pasa encima
    ESC=[659.3,880,1108.7,1318.5,1480,1760,1975.5,2217.5,2637,2960]
    for i in range(6): pon(B['letras'],timbre(ESC[i]*2,.5,.34),GR+.5+i*.045+.05,-25,-.25+.08*i);pon(B['letras'],E['burbuja'],GR+.5+i*.045+.02,-19,-.25+.08*i,1.2+.07*i)
    for i in range(10):
        if i!=3: pon(B['letras'],timbre(ESC[i]*2,.5,.34),GR+1+i*.045+.05,-25,-.45+.1*i);pon(B['letras'],E['burbuja'],GR+1+i*.045+.02,-19,-.45+.1*i,1.1+.06*i)
    pon(B['letras'],E['brillo2'],GR+1.98,-20,.1,1.1)
    # ---- el lugar: cada cosa con su eco (los cerros devuelven los truenos)
    CER=cola(1.9,2.6,3600,3,.03,140,((.34,5.),(.62,3.)));PLAZA=cola(.9,1.1,5200,4,.015,220);CASA=cola(.35,.5,6500,5,.003,300)
    for k,c,g in (('cohetes',CER,-9),('gente',CER,-13),('golpe',CER,-12),('canelo',PLAZA,-14),('muelle',PLAZA,-19),('letras',PLAZA,-13),('bola',PLAZA,-13),('chat',CASA,-19)): B[k]+=eco(B[k],c)*db(g)
    return B
