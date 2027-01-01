# Música original de «¡Feliz 2027!»: marimba de fiesta con ritmo de bola de discoteca, a 120 golpes por minuto.
# Empieza chiquita (como si sonara dentro del teléfono), explota cuando se rompe el chat y sube un tono cuando los cohetes escriben 2027.
from base import *
NO={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s): return NO[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*(int(s[-1])+1)
L=lambda s:[n(x) for x in s.split()]
MAR,XIL,BAJ,GUI,CUE,MET,TRO,PIA,CAM,TIM=12,13,33,28,48,61,56,0,14,47
R=G['ROMPE'];S16=.125;p=lambda c,k:R+c*2+k*S16                        # compás c, dieciseisavo k
en=lambda a,b,d0=.004,d1=.06:(ss(a-d0,a,T)*(1-ss(b-d1,b,T)))[:,None]
# la tonada (compás, lugar, cuánto dura, nota): va en 3+3+2, como se baila
TON=[(0,0,3,'D5'),(0,3,3,'G5'),(0,6,2,'B5'),(0,8,3,'C6'),(0,11,1,'B5'),(0,12,2,'A5'),(0,14,2,'G5'),
     (1,0,3,'A5'),(1,3,3,'F#5'),(1,6,2,'D5'),(1,8,3,'B5'),(1,11,3,'A5'),(1,14,2,'G5'),
     (2,0,3,'E5'),(2,3,3,'G5'),(2,6,2,'C6'),(2,8,3,'D6'),(2,11,1,'C6'),(2,12,1,'E5'),(2,13,1,'G#5'),(2,14,1,'B5'),(2,15,1,'D6'),
     (3,0,3,'C#6'),(3,3,3,'E6'),(3,6,2,'C#6'),(3,8,2,'D6'),(3,10,2,'F#6'),(3,12,1,'E6'),(3,13,1,'D6'),(3,14,1,'B5'),(3,15,1,'G#5')]
ACO=[(0,0,8,'G3 B3 D4','G1'),(0,8,8,'G3 C4 E4','C2'),(1,0,8,'F#3 A3 D4','D2'),(1,8,8,'G3 B3 E4','E2'),(2,0,8,'G3 C4 E4','C2'),(2,8,4,'F#3 A3 D4','D2'),(2,12,4,'G#3 D4 E4','E2'),
     (3,0,8,'A3 C#4 E4','A1'),(3,8,4,'A3 D4 F#4','D2'),(3,12,4,'G#3 D4 E4','E2')]
SOL,LA=[0,2,4,6,7,9,11],[1,2,4,6,8,9,11]                              # escalas de sol y de la
def segunda(x,esc,aco):                                               # la segunda voz: tercera o sexta abajo, con una nota del acorde; si no hay, la tercera de la escala
    for d in (3,4,9,8):
        if (x-d)%12 in aco: return x-d
    q=x-3
    while q%12 not in esc: q-=1
    return q
def acorde(c,k): return {n(z)%12 for a,b,d,s,_ in ACO if a==c and b<=k<b+d for z in s.split()}
def marimba():
    a=[]
    for c,k,d,s in TON:
        x=n(s);y=segunda(x,LA if c==3 or (c==2 and k>=12) else SOL,acorde(c,k));t=p(c,k);f=104+8*(k%8==0)
        if d>=3:                                                      # nota larga: trémolo de baquetas, como en la marimba de verdad
            m=int(round(d*S16/.0625))
            for i in range(m): a.append((t+i*.0625,.09,x if i%2==0 else y,(f if i==0 else f-26+2*i)))
            a.append((t,.1,y,f-14))
        else: a+=[(t,d*S16*.9,x,f),(t,d*S16*.9,y,f-14)]
    return a
def arma(WK):
    P=[]
    def parte(nom,pistas,g,env=1.): P.append((nom,toca(WK,nom,pistas)*env*db(g)))
    # dentro del teléfono: una notita por cada cosa que aparece, y luego la subida
    g0,g1,g2=G['GLOBO'],G['REACCION'],G['PUM'];tele=[(g0,.5,n('D5'),84),(g0,.5,n('B4'),66),(g1,.5,n('G5'),92),(g1,.5,n('D5'),72),(g2,.3,n('B5'),104),(g2,.3,n('G5'),86)]
    sub=[(g2+.125*i,.14,x,70+6*i) for i,x in enumerate(L('D5 E5 F#5 G5 A5 B5 C6 D6'))]+[(g2+.5+.0625*i,.07,n('D4')+(i%2)*12,58+6*i) for i in range(8)]
    a=toca(WK,'tele',[(MAR,tele+sub),(XIL,[(t,d,x+12,v-30) for t,d,x,v in tele])]);ch=fil(fil(a,'high',420),'low',3600)*1.5;k=ss(1.25,2.3,T)[:,None];P.append(('tele',(ch*(1-k)+a*k)*db(12)*en(0,R+.10)))
    red=[(1.85+.0625*i,.05,38,26+11*i) for i in range(8)]+[(1.35+.125*i,.05,38,18+5*i) for i in range(4)];P.append(('redoble',toca(WK,'redoble',[(-1,red),(CUE,[(1.35,1.0,x,40) for x in L('D4 F#4 A4 C5')])])*(ss(1.30,2.32,T)**1.4)[:,None]*en(0,R+.02)*db(16)))
    # la fiesta
    m=marimba();F=G['FOTO'];U=F+1.0                                    # acorde final en trémolo y remate
    tre=[(F+i*.0625,.1,[n('A5'),n('C#6'),n('E6'),n('C#6')][i%4],92-.6*i if i else 116) for i in range(12)]+[(F,.2,x,110) for x in L('A4 E5 A5 C#6 E6')]+[(F+.75,.12,n('E6'),96),(F+.75,.12,n('C#6'),84),(F+.875,.12,n('G#6'),104),(F+.875,.12,n('E6'),88)]
    rem=[(U,.9,x,122) for x in L('A3 A4 E5 A5 C#6 E6 A6')]
    parte('marimba',[(MAR,m+tre+rem)],14.5);parte('xilofono',[(XIL,[(t,d,x+12 if x<88 else x,v-24) for t,d,x,v in m if d>.1]+[(t,d,x,v-20) for t,d,x,v in tre+rem])],24)
    cen=[];baj=[];gui=[];met=[]
    for c,k,d,s,b in ACO:
        A=L(s);B=n(b)
        for i in range(0,d,4): cen+=[(p(c,k+i+2),.13,x,84) for x in A]+[(p(c,k+i+3),.08,x,54) for x in A]
        for i in range(0,d,2): baj.append((p(c,k+i),.20,B+(12 if (i//2)%2 else 0),112 if i%4==0 else 94))
        baj.append((p(c,k+d-1),.10,B+7,82))
        for i in range(d): gui+=[(p(c,k+i),.055,x+12,(70 if i%4==2 else 44)) for x in A[1:]]
    parte('centro',[(MAR,cen)],10);parte('bajo',[(BAJ,baj+[(F,.9,n('A1'),118),(F+.5,.22,n('E2'),96),(F+.75,.2,n('G#1'),100),(U,1.0,n('A1'),124)])],12.5);parte('guitarra',[(GUI,gui)],15)
    # los metales contestan la tonada
    for c,k,d,s in ((0,6,1.4,'B3 D4 G4'),(0,14,1.4,'C4 E4 G4'),(1,6,1.4,'A3 D4 F#4'),(1,14,1.4,'B3 E4 G4'),(2,6,1.4,'C4 E4 G4'),(3,0,2.6,'C#4 E4 A4'),(3,3,2.4,'C#4 E4 A4'),(3,6,1.6,'E4 A4 C#5'),(3,8,1.8,'D4 F#4 A4'),(3,10,1.8,'F#4 A4 D5'),(3,12,3.4,'E4 G#4 B4')): met+=[(p(c,k),d*S16,x,98 if c==3 else 116) for x in L(s)]
    met+=[(p(2,12)+.125*i,.11,x,84+8*i) for i,x in enumerate(L('E4 G#4 B4 D5'))]+[(F,.92,x,98) for x in L('A3 C#4 E4 A4')]+[(U,.55,x,120) for x in L('A3 E4 A4 C#5 E5')]
    parte('metales',[(MET,met),(TRO,[(t,d,x+12,v-22) for t,d,x,v in met if t>p(3,0)-.01])],9.5)
    cu=[(p(0,0),1.9,x,58) for x in L('B5 D6')]+[(p(1,0),.95,x,58) for x in L('A5 D6')]+[(p(1,8),.9,x,60) for x in L('B5 E6')]+[(p(1,12)+.0625*i,.08,x,62+4*i) for i,x in enumerate(L('E5 F#5 G5 A5 B5 C6 D6 E6'))]+[(p(2,0),.95,x,64) for x in L('C6 E6')]+[(p(2,8),.5,x,70) for x in L('A5 D6')]+[(p(2,12),.5,x,80) for x in L('B5 D6 E6')]+[(p(3,0),.98,x,84) for x in L('A5 C#6 E6')]+[(p(3,8),.48,x,84) for x in L('A5 D6 F#6')]+[(p(3,12),.48,x,88) for x in L('B5 D6 G#6')]+[(F,1.0,x,84) for x in L('A4 E5 C#6 A6')]+[(U,.9,x,100) for x in L('A4 E5 C#6 A6')]
    parte('cuerdas',[(CUE,cu)],9.5)
    # ritmo: bombo en cada golpe, platillo abierto en medio, güiro y cencerro de cumbia
    ba=[]
    for c in range(4):
        for k in range(16):
            t=p(c,k);rom=c==2 and k>=12
            if k%4==0 and not rom: ba.append((t,.1,36,118))
            if k%8==4 and not rom: ba+=[(t,.1,39,92),(t,.1,38,82)]
            if k%4==2: ba.append((t,.10,46,70 if c<3 else 80))
            elif not rom: ba.append((t,.04,42,46 if k%2 else 58))
            if k%4==0: ba+=[(t,.2,74,66),(t,.08,56,50)]
            if k%4 in (2,3): ba.append((t,.06,73,62))
            if k in (3,6,11,14): ba.append((t,.08,63 if k%8==3 else 64,74))
    ba+=[(p(2,12)+.0625*i,.05,[65,65,66,65,66,66,38,38][i],82+6*i) for i in range(8)]+[(p(1,14),.05,65,80),(p(1,15),.05,66,86)]
    ba+=[(t,1.5,49,v) for t,v in ((R,112),(G['GRAN'],118),(F,110),(U,118))]+[(p(2,8),1.,57,64)]
    ba+=[(F,.1,36,120),(F+.5,.1,36,104),(F+.5,.1,39,84),(F+.25,.1,46,64),(F+.75,.05,65,96),(F+.8125,.05,65,88),(F+.875,.05,66,104),(F+.9375,.05,38,110),(U,.1,36,124),(U,.1,38,112)]
    parte('bateria',[(-1,ba)],15.5);parte('timbal',[(TIM,[(R,.9,n('G2'),104),(G['GRAN'],.9,n('A2'),112),(F,.8,n('A2'),100),(U,1.,n('A2'),118)]+[(p(2,12)+.0625*i,.1,n('E2'),60+7*i) for i in range(8)]),(CAM,[(G['GRAN'],1.5,x,84) for x in L('A4 E5')]+[(U,1.,n('A4'),80)])],8)
    return P
