# Música del episodio 4 (58.9 s): el tema de la serie con ukelele, marimba, silbido y palmas, que cambia en cada nivel del reto.
# Los tiempos salen de videos/bostezo-por-dentro/tiempos.json: los cambios de toma caen en el pulso y cada cosa que se ve tiene su notita.
# uso: python3 -B personajes/estudio/ep4_musica.py <carpeta>   (deja ritmo.mid, armonia.mid y melodia.mid; ep4_mezcla.py los convierte en sonido)
import mido,sys,json,os,random
AQUI=os.path.dirname(os.path.abspath(__file__));SALE=sys.argv[1].rstrip('/');os.makedirs(SALE,exist_ok=True)
J=json.load(open(AQUI+'/../../videos/bostezo-por-dentro/tiempos.json'));C=J['cortes'];TPS=1920;AZ=random.Random(7)
R={round(a,2):(a,(b-a)/k) for a,b,k,_ in J['ritmo']}                                             # principio de cada parte → (segundo, lo que dura un tiempo)
UKE,MAR,SIL,PIZ,BAS,GLK,ACO,XIL,CAJ,DR,TUB,CLA,FAG,CLV,TIM,VIB=range(16)
#        programa, volumen, eco, lado
I={UKE:(24,112,34,48),MAR:(12,110,40,80),SIL:(78,58,60,66),PIZ:(45,104,38,54),BAS:(32,114,10,64),GLK:(9,72,62,86),ACO:(21,66,40,40),XIL:(13,84,36,74),CAJ:(10,108,60,70),
   DR:(0,104,22,64),TUB:(58,96,24,60),CLA:(71,80,44,72),FAG:(70,92,34,50),CLV:(6,88,40,44),TIM:(47,92,40,58),VIB:(11,86,54,82)}
GRUPO={'ritmo':(DR,BAS,TUB,TIM,PIZ),'armonia':(UKE,ACO,VIB,CLV),'melodia':(MAR,SIL,GLK,XIL,CAJ,CLA,FAG)}
E=[]
def n(t,d,ch,k,v,h=True):
    """una nota: segundo, duración, instrumento, tono y fuerza (con un temblorcito de tiempo y fuerza para que no suene a máquina)"""
    if h: t+=AZ.uniform(-.005,.006);v+=AZ.uniform(-4,4)
    if d>0.005 and 0<=t<J['dur']: d=min(d,J['dur']-t);E.append((t,1,ch,('on',int(k),max(1,min(127,int(v))))));E.append((t+d,0,ch,('off',int(k))))
def cc(t,ch,c,v): E.append((max(0,t),0.5,ch,('cc',c,max(0,min(127,int(round(v)))))))
def pb(t,ch,st): E.append((max(0,t),0.4,ch,('pb',int(max(-8191,min(8191,st/12*8191))))))
def golpe(t,k,v): n(t,0.06,DR,k,v)
AC={'G':[62,67,71,74],'C':[60,64,67,72],'D7':[62,66,69,72],'Em':[64,67,71,76],'Am':[60,64,69,72],'G6':[62,67,71,76],'A':[61,64,69,73],'D':[62,66,69,74],'E7':[62,64,68,71],
    'F':[60,65,69,72],'G7':[62,65,67,71],'B7':[63,66,69,71],'Bm':[62,66,71,74]}
BJ={'G':(43,50),'C':(48,43),'D7':(50,45),'Em':(40,47),'Am':(45,52),'A':(45,40),'D':(50,45),'E7':(40,47),'F':(41,48),'G7':(43,50),'B7':(47,42),'G6':(43,50),'Bm':(47,42)}
def rasgueo(t,ac,d,v,arriba=False,sep=0.011):
    N=AC[ac][::-1] if arriba else AC[ac]
    for i,k in enumerate(N): n(t+i*sep,d,UKE,k,v-(6*i if arriba else 3*(3-i)),False)
def uke(t0,b,acordes,v=86,sw=0.56):
    for i,a in enumerate(acordes):
        if a: t=t0+i*b;rasgueo(t,a,b*0.42,v if i%2==0 else v-12);rasgueo(t+b*sw,a,b*0.26,v-22,True,0.008)
def bajo(t0,b,acordes,v=98,ch=BAS):
    for i,a in enumerate(acordes):
        if a: k=BJ[a][i%2 if i and acordes[i-1]==a else 0];n(t0+i*b,b*0.60,ch,k,v if i%2==0 else v-8);n(t0+i*b,b*0.28,PIZ,k+12,50)
def palmas(t0,b,k,v=80,desde=0):
    for i in range(desde,k):
        t=t0+i*b
        if i%2: golpe(t,39,v);golpe(t+0.007,39,v-28)
        else: golpe(t,36,76)
        for j,w in ((0,42),(0.56,28)): golpe(t+j*b,82,w);golpe(t+j*b,54,w-16)
def mel(t0,b,L,ch,v,oct=0,largo=0.86):
    for a,d,k in L: n(t0+a*b,d*b*largo,ch,k+oct,v-(0 if a%1<.1 else 9))
def arpegio(t,N,ch,v,paso=0.06,d=0.4,baja=0):
    for i,k in enumerate(N): n(t+i*paso,d,ch,k,v-baja*i,False)
def resbala(t,d,k,sube,cae,v,ch=SIL):
    """un bostezo chiquito hecho con silbido: sube tantito y se cae"""
    for i in range(25):
        u=i/24;s=lambda a,b:(lambda x:x*x*(3-2*x))(max(0,min(1,(u-a)/(b-a))));pb(t+d*u,ch,sube*s(0,.35)-(sube+cae)*s(.40,1));cc(t+d*u,ch,11,40+75*s(0,.3)*(1-s(.62,1)))
    n(t,d*0.97,ch,k,v,False);pb(t+d+.01,ch,0);cc(t+d+.01,ch,11,115)
def nivel(t,N,v=84,extra=()):
    """la tarjeta de cada nivel: cuatro campanitas que suben (cada nivel empieza más arriba)"""
    for i,k in enumerate(N): n(t+i*0.082,0.5,GLK,k,v+3*i,False);n(t+i*0.082,0.22,MAR,k-12,v-2,False);[n(t+i*0.082,0.4,ch,k-12,v-8,False) for ch in extra]
    golpe(t+0.246,81,40)
def pierde(t,v=84,p=0.17,tono=50,ch=(FAG,TUB)):
    """ta, ta, taaa: alguien perdió (chistoso, nunca triste)"""
    for c in ch:
        o=0 if c!=PIZ else 12
        n(t,p*0.8,c,tono+o,v,False);n(t+p,p*0.8,c,tono-1+o,v-4,False);n(t+2*p,p*1.7,c,tono-2+o,v,False)
        for i in range(12): pb(t+2*p+p*1.5*i/11,c,-1.8*(i/11)**1.6)
        pb(t+4.2*p,c,0)
def derrite(t,d,ac,baja=-3.2,v=72):
    """el bostezo: el ukelele se derrite y baja de tono"""
    rasgueo(t,ac,d,v,False,0.035)
    for i in range(70): tt=t+0.06+(d-0.1)*i/69;pb(tt,UKE,baja*(i/69)**1.5);cc(tt,UKE,11,115-72*(i/69))
    pb(t+d+.03,UKE,0);cc(t+d+.03,UKE,11,115)

# --- A · el reto: ukelele feliz y el tema en marimba con silbido
t,b=R[0.0];s=b/2;uke(t,b,['G','G','C','G','D7','D7']);bajo(t,b,['G','G','C','G','D7','D7'],100);palmas(t,b,6)
TEMA=[(0,1,74),(1,.5,71),(1.56,.5,74),(2,.5,76),(2.56,.5,74),(3,1,71)]
mel(t,b,TEMA,MAR,92);mel(t,b,TEMA,SIL,60,12,.95);mel(t,b,TEMA,GLK,50,12,.6)
arpegio(4*b,[74,78,81,84],MAR,76,s*.5,.12)
for i,(q,k) in enumerate([(5,86),(5.56,83)]): n(q*b,0.14,MAR,k,98-6*i);n(q*b,0.14,GLK,k,60);golpe(q*b,76+i,72)
# --- B · don Chepe, muy confiado, de puntillas… y el ukelele se derrite con el bostezo
t=C['b']
for q,k,v in [(0.02,43,102),(0.29,47,84),(0.56,50,96),(0.82,52,84),(1.09,54,90)]: n(t+q,0.14,PIZ,k+12,v);n(t+q,0.14,BAS,k,v-8);golpe(t+q+.135,76,38)
rasgueo(t+.02,'G',0.12,84);rasgueo(t+.56,'C',0.12,74)
derrite(4.72,1.86,'G6')
for q,k in [(4.74,55),(5.06,59),(5.36,62)]: n(q,0.28,MAR,k,60);n(q,0.28,PIZ,k,48)
arpegio(5.55,[79,83,86,91],GLK,82,.05)
arpegio(5.98,[83,79,76,74,71,67,64,62],MAR,72,.098,.16,4)
for i,(q,k) in enumerate([(6.80,76),(6.91,76),(7.01,77)]): golpe(q,k,54+8*i)
# --- C · ¡ya perdió!: el tema más rápido, con palmas, y el sello
t,b=R[7.3];uke(t,b,['G','Em','C','D7'],92);bajo(t,b,['G','Em','C','D7'],104);palmas(t,b,4,88);golpe(t,55,42)
L=[(0,.4,86),(.56,.3,83),(1,.4,86),(1.56,.3,88),(2,.4,86),(2.56,.3,83),(3,.4,81),(3.56,.3,78)];mel(t,b,L,MAR,86,-12);mel(t,b,L,XIL,48)
for i,q in enumerate([9.36,9.42,9.48]): golpe(q,76,46+12*i)
def sello(t):
    rasgueo(t,'G',0.34,104,False,.006);n(t,0.3,BAS,43,110,False);n(t,0.3,TUB,43,88,False);golpe(t,36,104);golpe(t,39,92);golpe(t,55,50);n(t,.18,MAR,79,100,False);n(t,.18,MAR,83,96,False)
sello(9.54);pierde(9.72,80,.16)
# --- E · nivel 1, mirar: musiquita de tele vieja; cuando se pega en el público, la marimba baja un escalón por cada bostezo
t,b=R[10.28];nivel(t,[79,83,86,91]);A=['C','C','D7','D7','G','Em','Am','D7'];bajo(t,b,A,98,TUB);uke(t,b,A,74)
for i,a in enumerate(A):
    for k in AC[a]: n(t+(i+.5)*b,b*0.30,ACO,k,62)
    golpe(t+i*b,36 if i%2==0 else 37,66);golpe(t+(i+.5)*b,42,46);golpe(t+(i+.78)*b,42,28)
mel(t,b,[(1,.5,76),(1.56,.4,79),(2,.9,81),(3,.4,78),(3.5,.4,81)],CLA,70);mel(t,b,[(1,.5,76),(1.56,.4,79),(2,.9,81),(3,.4,78),(3.5,.4,81)],VIB,58)
for i in range(11): n(12.55+1.35*i/11,0.16,MAR,[91,88,86,83,81,79,76,74,71,69,67][i],78-1.5*i)
for q,k in [(12.62,88),(13.04,86),(13.46,83)]: resbala(q,.40,k,1.5,5,52)
for i,k in enumerate([71,73,75]): n(t+(7+i/3)*b,0.13,MAR,k,76+6*i);n(t+(7+i/3)*b,0.13,PIZ,k-12,70+6*i)
golpe(t+7*b,39,76)
# --- G · vamos a verlo por dentro: pizzicato curioso, la quijada que se abre, los pulmones que se inflan y el reloj
t,b=R[14.6]
for q,k,v in [(0,52,98),(.5,55,78),(1,57,88),(1.36,58,80)]: n(t+q*b,0.15,PIZ,k+12,v);n(t+q*b,0.2,BAS,k-12,v-2);n(t+q*b,.12,MAR,k+12,v-20)
golpe(t,36,70);golpe(t+b,37,56);golpe(t+.56*b,82,34)
arpegio(15.46,[76,79,83,86,88,91],GLK,66,.055);arpegio(15.46,[64,67,71,74,76,79],VIB,70,.055,.8);n(15.78,.5,BAS,40,96);golpe(15.78,81,44)
for i in range(4):                                                                                 # la quijada: el fagot baja y el clarinete sube
    q=16.10+.30*i;n(q,.26,FAG,[52,50,48,47][i],82);n(q,.26,CLA,[76,78,79,83][i],64);n(q,.14,PIZ,[64,62,60,59][i],78);golpe(q,76 if i%2==0 else 77,44)
n(16.86,.3,GLK,91,58);n(16.86,.3,GLK,95,52)
for k in (60,64,67,71): n(17.45,1.22,ACO,k,72,False)                                                # el acordeón respira con los pulmones
for i in range(30): u=i/29;cc(17.45+1.20*u,ACO,11,18+104*u if u<.88 else 122-900*(u-.88))
cc(18.72,ACO,11,115);n(17.50,.55,BAS,48,96);n(18.03,.55,BAS,43,88)
arpegio(17.55,[72,76,79,83,86,88,91,95],VIB,60,.135,.7,-2);arpegio(17.55,[60,64,67,71,74,76,79,83],UKE,56,.135,.4,-3)
for i in range(7):                                                                                 # tic, tac, tic, tac… ¡y suena!
    q=18.74+1.31*i/6;golpe(q,76 if i%2==0 else 77,70 if i<6 else 40)
    if i<6: n(q,.12,MAR,[67,69,71,74,76,78][i],74+3*i);n(q,.12,PIZ,[43,50][i%2]+12,72)
    if i in (0,2,4): n(q,.3,BAS,[43,45,50][i//2],92)
for k in (91,95): n(20.05,.5,GLK,k,84,False);n(20.15,.5,GLK,k,64,False)
rasgueo(20.07,'D7',.30,86);n(20.07,.3,BAS,50,90);n(20.30,.12,PIZ,57,70);n(20.40,.12,PIZ,56,66)
# --- K · ¿será falta de oxígeno? … ¡no!: una pregunta que sube, un golpe, y burbujitas en la cúpula
t,b=R[20.5]
for i,k in enumerate([57,60,64,67,66,69]): n(t+i*b/2,.17,PIZ,k,80+2*i);n(t+i*b/2,.2,CLA,k+12,60)
for i,a in enumerate(['Am','Am','D7']): rasgueo(t+i*b,a,.16,74);n(t+i*b,.3,BAS,BJ[a][0],88)
resbala(21.74,.30,84,4,-4,54);n(21.90,.12,GLK,96,58)
for k in (31,43): n(22.15,.30,BAS,k+0,112,False)
n(22.15,.28,TUB,43,104,False);golpe(22.15,36,108);golpe(22.15,39,96);rasgueo(22.15,'D7',.12,96,False,.004)
for i in range(4): golpe(22.34+.135*i,76 if i%2==0 else 77,60);n(22.34+.135*i,.08,MAR,[78,74][i%2],58)
A=['C','G','Am','D7','G']
for i,a in enumerate(A):
    q=t+(5+i)*b;n(q,b*.6,BAS,BJ[a][0],86);n(q,.2,PIZ,BJ[a][0]+12,54)
    if i<4:
        for j,k in enumerate([0,2,3,1]): n(q+j*b/4,.16,MAR,AC[a][k]+12,68-(j%2)*10);n(q+j*b/4+b/8,.12,XIL,AC[a][k]+12,30)
        golpe(q,82,34);golpe(q+b/2,54,24)
arpegio(22.90,[72,76,79,84],VIB,58,.055,.6)
for q,k in [(24.10,86),(24.46,84),(24.82,81)]: resbala(q,.34,k,1.5,5,50)
arpegio(24.55,[91,88,86],GLK,70,.17,.3)
rasgueo(t+9*b,'G',.24,88);golpe(t+9*b,39,84);n(t+9*b,.2,MAR,83,86);n(t+9*b,.2,GLK,83,52)
for i,k in enumerate([50,49,48]): n(t+(9.40+i*.2)*b,.09,PIZ,k,66)
# --- N · una teoría: bajo de detective, tronaditas de dedos… y el ventilador trae la brisa
t,b=R[25.75]
for i,k in enumerate([43,46,48,49]): n(t+i*b,b*.7,BAS,k,104);n(t+i*b,.16,PIZ,k+12,70);golpe(t+i*b,37 if i%2 else 36,70 if i%2 else 58);golpe(t+(i+.62)*b,42,34)
for q,N in [(.56,(58,62,64)),(1.56,(58,62,64)),(2.0,(58,63,64))]:
    for k in N: n(t+q*b,.12,VIB,k+0,66);n(t+q*b,.12,CLV,k,40)
n(26.08,.12,MAR,55,92);golpe(26.08,77,72)                                                            # cae el letrero
arpegio(27.04,[67,71,74,79,83,86,91,95],VIB,62,.062,.9);arpegio(27.10,[79,83,86,91,95,98],GLK,44,.075,.5);cc(27.0,UKE,11,115)
for i in range(9): golpe(27.02+i*.075,82,22+3*i)
rasgueo(t+4*b,'E7',.22,80);n(t+4*b,.3,BAS,40,96);n(t+4.5*b,.2,BAS,44,88);n(t+4.5*b,.14,MAR,80,70)
# --- O · nivel 2, perros: tuba y acordeón juguetones, un tono más arriba; una notita por cada perrito que bosteza
t,b=R[28.2];nivel(t,[81,85,88,93]);A=['A','A','D','A','E7','A','A','A','D','D','E7','A']
for i,a in enumerate(A):
    v=94 if i<3 or i>5 else 72;n(t+i*b,b*.42,TUB,BJ[a][i%2]+(0 if BJ[a][i%2]>40 else 0),v);n(t+i*b,.16,PIZ,BJ[a][i%2]+12,56)
    for k in AC[a]: n(t+(i+.5)*b,b*.26,ACO,k,64 if v>90 else 46);
    rasgueo(t+(i+.5)*b,a,b*.24,70 if v>90 else 54,True,.007);golpe(t+i*b,36,70 if v>90 else 50);golpe(t+(i+.5)*b,42,44)
    if i%2 and (i<3 or i>5): golpe(t+i*b,39,78)
resbala(28.56,.30,85,3,-3,58);n(29.10,.12,MAR,88,84);n(29.19,.12,MAR,93,88);n(29.10,.12,PIZ,69,80)    # ladea la cabeza y para las orejas
resbala(29.98,.95,88,2.5,8,56)                                                                       # el bostezo de Canelo
arpegio(30.42,[81,85,88],GLK,74,.05);pierde(30.76,70,.13,57,(PIZ,FAG))
P=[69,71,73,76,78,81,83,85,88,90,93,95,97,100,97,95,93,90,88,85,83,81,78,76,73,71,69,71,73]
for i,k in enumerate(P): n(31.45+.078*i,.12,MAR,k-0,56+(8 if i%4==0 else 0));
L=[(6,1,76),(7,.5,73),(7.56,.5,76),(8,.5,78),(8.56,.5,76),(9,1,74),(10,.5,71),(10.56,.5,68),(11,.5,69)];mel(t,b,L,CLA,80);mel(t,b,L,SIL,54,12,.95);mel(t,b,L[-3:],MAR,84,12)
n(t+11*b,.3,GLK,93,60);golpe(t+11*b,39,86);n(t+11.5*b,.12,MAR,79,74);n(t+11.75*b,.12,MAR,83,80)
# --- Q · nivel 3, bebés: vals de cajita de música, brillante y con brinquito
t,b=R[34.6];nivel(t,[84,88,91,96],78,(CAJ,))
for i,(a,k) in enumerate([('C',48),('F',41),('G7',43)]):
    q=t+3*i*b;n(q,b*.8,BAS,k,90);n(q,.2,PIZ,k+12,66);golpe(q,81,34)
    for j in (1,2): rasgueo(q+j*b,a,b*.34,66-6*j);golpe(q+j*b,82,34);n(q+j*b,.16,PIZ,AC[a][j]+0,44);golpe(q+(j+.5)*b,82,20)
L=[(1.5,.5,79),(2,.5,76),(2.5,.5,79),(3,1,81),(4,.5,84),(4.5,.5,81),(5,1,77),(6,.5,79),(6.5,.5,83),(7,.5,86),(7.5,.5,83),(8,.5,79),(8.5,.5,74)]
mel(t,b,L,CAJ,88,0,1.4);mel(t,b,L,GLK,38,0,1);mel(t,b,[(6,1,71),(7,1,74),(8,.8,77)],CLA,46)
n(35.68,.3,GLK,100,58);resbala(37.05,.62,93,2,6,44);arpegio(37.98,[96,100,103,108],CAJ,70,.07,.6);arpegio(37.98,[84,88,91,96],GLK,48,.07,.5)
# --- S · taparse la boca es muy educado (clavecín muy fino)… ¡pero se pega igual! (fiesta)
t,b=R[39.5]
for q,d,k in [(0,.5,84),(.5,.25,86),(.75,.25,84),(1,.25,83),(1.25,.25,84),(1.5,.5,86),(2,.25,88),(2.25,.25,86),(2.5,.25,84),(2.75,.25,83),(3,.45,84)]: n(t+q*b,d*b*.9,CLV,k,84);n(t+q*b,d*b*.5,PIZ,k-24,40)
for q,k in [(0,48),(1,43),(2,45),(2.5,43),(3,48)]: n(t+q*b,b*.45,FAG,k,72);n(t+q*b,b*.4,CLV,k+0,70)
for k in (64,67): n(t,.4,CLV,k,64);n(t+3*b,.3,CLV,k,66)
n(40.06,.3,GLK,96,66);golpe(t+3.32*b,76,50);golpe(t+3.40*b,77,56)
for i,a in enumerate(['F','G7','B7']):
    q=t+(3.5+i)*b if i<2 else t+5.4*b
    if i<2: rasgueo(q,a,.2,94);rasgueo(q+.5*b,a,.12,72,True);n(q,.2,TUB,BJ[a][0],100);n(q+.5*b,.16,TUB,BJ[a][1],84);golpe(q,36,86);golpe(q+.5*b,39,90)
    else: rasgueo(q,a,.16,88);n(q,.2,TUB,47,96);golpe(q,39,80)
mel(t,b,[(3.5,.4,77),(4,.3,81),(4.25,.25,84),(4.5,.4,83),(5,.3,79),(5.4,.3,78)],MAR,92);mel(t,b,[(3.5,.4,77),(4,.3,81),(4.25,.25,84),(4.5,.4,83),(5,.3,79),(5.4,.3,78)],XIL,52,12)
n(41.76,.3,GLK,91,64)
# --- T · jefe final: ¡tu familia!: una marcha chistosa que se abre a mayor cuando el bostezo corre de adentro para afuera
t,b=R[42.72];nivel(t,[76,79,83,88],82)
for q,k,v in [(0,40,108),(.75,40,84),(1,43,98),(2,40,104),(2.5,45,88),(3,46,92),(3.5,47,98)]: n(t+q*b,b*.38,TUB,k,v);n(t+q*b,b*.38,BAS,k,v-6);n(t+q*b,.18,TIM,k,v-22);n(t+q*b,.16,PIZ,k+12,v-20)
for q,d,k in [(1.0,.3,79),(1.33,.3,78),(1.66,.3,76),(2,.4,71),(2.5,.3,76),(3,.3,79),(3.5,.3,83)]: n(t+q*b,d*b,XIL,k,80);n(t+q*b,d*b,FAG,k-24,74);n(t+q*b,d*b,MAR,k-12,62)
for i in range(4): golpe(t+i*b,36,90);golpe(t+(i+.5)*b,54,50);golpe(t+(i+.25)*b,82,26);golpe(t+(i+.75)*b,82,26)
golpe(t,57,34);golpe(t+b,39,82);golpe(t+3*b,39,86);golpe(t+3.5*b,39,70)
A=['G','C','G','D7'];uke(t+4*b,b,A,90);bajo(t+4*b,b,A,100);palmas(t+4*b,b,4,84)
for i,k in enumerate([79,83,86,91]): q=44.95+.42*i;n(q,.35,VIB,k,84);n(q,.3,GLK,k,60);n(q,.24,TIM,43,62);n(q,.16,MAR,k-12,78)
for i in range(11): n(45.35+1.3*i/11,.13,MAR,[88,86,83,81,79,83,81,79,76,74,71][i],60)
for q,k in [(45.16,86),(45.62,88),(46.08,91)]: resbala(q,.42,k,1.5,7,50)
n(t+7.5*b,.10,MAR,74,70);n(t+7.75*b,.10,MAR,78,74)
# --- V · Lupe aguanta… aguanta… y no puede: todo sube de puntillas, redoble… y se derrite
k0,t0,t1=59,47.08,49.60;t=t0;i=0
while t<t1:
    u=(t-t0)/(t1-t0);k=k0+int(12*u);n(t,.07,PIZ,k+(12 if i%2 else 0),44+48*u,False);n(t,.07,MAR,k+12,30+46*u,False);t+=.168-.092*u;i+=1
for i,q in enumerate([47.08,47.62,48.12,48.56,48.94,49.26,49.50]): n(q,.10,BAS,43+i,78+4*i);golpe(q,76 if i%2==0 else 77,46+6*i)
t=48.30
while t<49.60: u=(t-48.30)/1.30;golpe(t,38,10+44*u*u);golpe(t+.024,70,18+34*u);t+=.052
derrite(49.74,1.28,'D7',-4.2,78)
for q,k in [(49.78,62),(50.02,66)]: n(q,.26,MAR,k,60);n(q,.26,PIZ,k,50)
arpegio(50.35,[79,83,86,91],GLK,84,.05);arpegio(50.52,[86,83,81,78,74],MAR,72,.095,.16,3)
sello(51.05);pierde(51.24,82,.15)
for i,q in enumerate([51.66,51.74,51.82]): golpe(q,76,48+12*i)
# --- W · final con todos: el tema completo, los trastes y un último bostezo que se une con el principio
t,b=R[51.9];A=['G','G','C','G','D7','D7','Em','Em','C','D7','D7'];uke(t,b,A,94);bajo(t,b,A,104);palmas(t,b,11,90);golpe(t,55,44)
L=TEMA+[(4,.5,69),(4.56,.4,72),(5,.5,74),(5.56,.4,78),(6,.5,79),(6.56,.4,76),(7,.5,79),(7.56,.4,83),(8,.5,84),(8.56,.4,83),(9,.5,81),(9.56,.4,78),(10,.3,74),(10.33,.3,78),(10.66,.3,81)]
mel(t,b,L,MAR,94);mel(t,b,L,SIL,62,12,.95);mel(t,b,L,GLK,50,12,.6)
for i in range(6,11):
    for k in AC[A[i]]: n(t+(i+.5)*b,.12,ACO,k,58)
    golpe(t+(i+.25)*b,80,44);golpe(t+(i+.75)*b,81,30);n(t+i*b,b*.4,TUB,BJ[A[i]][0],80)
sello(t+11*b);n(t+11*b,.3,GLK,91,72)
for q in (57.66,): rasgueo(q,'G',.14,90);n(q,.14,BAS,43,98);golpe(q,39,80);n(q,.12,MAR,86,90)
derrite(58.00,.62,'G6',-3.0,70);n(58.02,.24,MAR,55,54);n(58.26,.24,MAR,59,52)
n(58.70,.3,GLK,91,76,False);arpegio(58.68,[74,78,81,84],MAR,78,.055,.09)

K=TPS*2
for nombre,chs in GRUPO.items():
    mid=mido.MidiFile(ticks_per_beat=TPS);tr=mido.MidiTrack();mid.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000,time=0));X=[]
    for ch in chs:
        p,vol,rev,pan=I[ch];tr.append(mido.Message('program_change',channel=ch,program=p,time=0))
        for c,v in ((101,0),(100,0),(6,12),(38,0),(7,vol),(91,rev),(10,pan),(11,115)): tr.append(mido.Message('control_change',channel=ch,control=c,value=v,time=0))
    last=0;X=sorted((e for e in E if e[2] in chs),key=lambda x:(x[0],x[1]))
    for q,_,ch,e in X:
        tk=int(round(q*K));dt=tk-last;last=tk
        tr.append(mido.Message('note_on',channel=ch,note=e[1],velocity=e[2],time=dt) if e[0]=='on' else mido.Message('note_off',channel=ch,note=e[1],velocity=0,time=dt) if e[0]=='off'
            else mido.Message('control_change',channel=ch,control=e[1],value=e[2],time=dt) if e[0]=='cc' else mido.Message('pitchwheel',channel=ch,pitch=e[1],time=dt))
    tr.append(mido.MetaMessage('end_of_track',time=K));mid.save(f'{SALE}/{nombre}.mid');print(nombre,sum(e[3][0]=='on' for e in X),'notas')
