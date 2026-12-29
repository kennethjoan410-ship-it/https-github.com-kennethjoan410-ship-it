# La música del video, original. La idea: la música también se limpia.
#   · empieza tapada y en LA menor (agua sucia) y termina en DO mayor, brillante
#   · cada vez que Clara cae en un agua más limpia suena una nota más alta: la, do, mi, sol, la, do, mi, sol
#   · los golpes caen justo en lo que se ve: la palanca, la bola de boliche, los lentes, el cronómetro, las hojas del calendario, los tragos…
#   · el filtro que la tapa se va abriendo (eso lo hace mezcla.py), y se agacha cuando alguien habla
# uso: python3 -B musica.py <carpeta de trabajo>
import sys,os,numpy as np
A=os.path.dirname(os.path.abspath(__file__));P=.45;TOTAL=57.6
sys.path.insert(0,A+'/../../motor-v8-por-dentro/sonido')
import banda as BA
from banda import DR
BAJO,CLAR,FAG,TREM,CEL,CORO,CAMP,CUER,TROMB,MAR,PIZ,TUBA,VIB,FLA,ARPA=0,1,2,3,4,5,6,7,8,10,11,12,13,14,15
BA.I.update({BAJO:(32,112,16,64),CLAR:(71,84,40,50),FAG:(70,92,30,74),TREM:(44,78,60,60),CEL:(8,100,66,78),CORO:(52,96,84,64),CAMP:(9,80,72,82),CUER:(48,80,70,56),TROMB:(61,88,34,70),DR:(0,104,24,64),MAR:(12,104,44,76),PIZ:(45,108,40,50),TUBA:(58,104,26,60),VIB:(11,92,64,46),FLA:(73,76,50,54),ARPA:(46,104,72,68)})
BA.GRUPO.clear();BA.GRUPO.update({'ritmo':(DR,BAJO,TUBA),'armonia':(CLAR,FAG,TREM,CORO,CUER,VIB),'melodia':(CEL,CAMP,TROMB,MAR,PIZ,FLA,ARPA)})
b=BA.Banda(TOTAL,7);S=lambda s:s/P                                                         # S = de segundos a pulsos
def n(q,d,ch,k,v): b.n(q*P,d*P,ch,k,v)
def ac(q,d,ch,N,v,sep=0): b.ac(q*P,d*P,ch,N,v,sep)
def g(q,k,v): b.g(q*P,k,v)
def nota(q,k,v=104): n(q,1.6,MAR,k,v);n(q,1.6,VIB,k,v-14);n(q,.8,PIZ,k,v-6)                 # la nota de cada chapuzón
def corrida(q0,q1,K,chs,v0,v1,d=.9):                                                       # una fila de notas repartidas entre dos momentos
    for i,k in enumerate(K):
        q=q0+(q1-q0)*i/len(K)
        for ch,s in chs: n(q,(q1-q0)/len(K)*d,ch,k+s,v0+(v1-v0)*i/max(1,len(K)-1))
# ---------- el vaso: «¡Espera! Antes de que me tomes… yo estuve en un» ----------
q=S(.10);ac(q,.5,PIZ,[60,67,72,76],112);ac(q,.35,TROMB,[60,64,67],84);n(q,.6,BAJO,36,108);n(q,.6,TUBA,36,88);g(q,49,60);n(q,1,CAMP,96,70)
for q,k in ((2.5,36),(3.5,43),(4.5,41),(5.5,42),(6.25,43)): n(q,.5,BAJO,k,92);n(q,.35,PIZ,k+12,86)
for q,c in ((3,[64,67,72]),(4,[64,67,72]),(5,[65,69,72]),(6,[66,69,72])): ac(q,.3,PIZ,c,74,.004);g(q,82,40)
corrida(S(2.78),7,(67,69,71,72,74,76,79),((PIZ,0),(FLA,12)),70,104)
# ---------- «inodoro»: coro de ángeles, hasta que jalan la palanca ----------
ac(7,1.35,CORO,[60,64,67,72,76,79],106);ac(7,1.3,CUER,[48,60,64,67,72],80);n(7,1.2,TUBA,36,80);n(7,1,CAMP,96,64);g(7,49,52)
for i,k in enumerate((72,76,79,84,88,91,96)): n(7+i*.08,.8,ARPA,k,92-3*i)
# ---------- la taza: da vueltas en la menor, y se va por el hoyo cada vez más rápido ----------
for q,k in ((9,45),(10,40),(11,45),(12,38),(13,40),(14,45)): n(q,.7,BAJO,k,94);n(q,.55,TUBA,k-12 if k>41 else k,80)
for q,c in ((9.5,[57,60,64]),(10.5,[57,60,64]),(11.5,[57,60,64]),(12.5,[57,62,65]),(13.5,[56,62,64])): ac(q,.3,MAR,c,74,.004);ac(q,.3,PIZ,c,62,.004)
for i,k in enumerate((76,79,84)): n(S(4.98)+i*.12,.35,CEL,k,86)
q,d,k=S(6.50),.24,84
while q<S(7.36): n(q,d*.9,MAR,k,86);n(q,d*.9,PIZ,k-12,78);n(q,d,CLAR,k-5,60) if k%2 else None;q+=d;d=max(.085,d*.93);k-=1
n(S(6.5),1.9,FAG,45,80);n(S(7.30),.6,TUBA,33,94)
# ---------- la tubería: va surfeando; la cuenta sube y en «agua» brilla un segundo ----------
for q0,r,c in ((16.5,45,[57,60,64]),(18.5,41,[57,60,65]),(20.5,43,[59,62,67]),(22.5,48,[60,64,67]),(24.5,40,[56,59,64])):
    for i in range(4): n(q0+i/2,.4,BAJO,r+(7 if i==3 else 0),98 if i%2==0 else 82)
    for i in (0,1): ac(q0+.5+i,.25,PIZ,c,76,.003)
    for i in range(8): g(q0+i/4,42,(58,34,48,34)[i%4])
    g(q0,36,86);g(q0+1,38,50);g(q0+1,39,46)
corrida(S(7.95),S(10.05),(57,60,62,64,67,69,72,74,76,79,81,84,86),((MAR,0),),64,92,1.4)
ac(22.5,1.2,PIZ,[60,67,72,76],104);ac(22.5,1.4,CAMP,[84,91,96],76);ac(22.5,1.6,CUER,[60,64,67,72],72);g(22.5,49,50)
for i,k in enumerate((50,48,47,45,43,41)): g(25.75+i*.2,k,64+7*i)
# ---------- 1 · rejas: a escondidas ----------
nota(27,57)
for q,k in ((27,33),(28,40),(29,33),(30,40),(31,33),(32,36),(33,38),(34,40)): n(q,.6,TUBA,k,90);n(q,.6,BAJO,k+(12 if k<36 else 0),98)
for q in (28.5,30.5,32.5): ac(q,.3,MAR,[57,60,64],76,.004)
ac(S(14.00),.3,PIZ,[69,72,76],92);ac(S(14.92),.3,CEL,[76,81,84],92,.03)
for i in range(12): g(S(15.42)+i*.108,38,34+5*i)                                             # redoble: ¿qué viene?
ac(S(15.42),1.25,TREM,[57,60,63,66],78)
q=S(16.02);ac(q,.3,PIZ,[69,72,76],110);n(q,.6,MAR,81,100);g(q,55,70);corrida(q+.1,S(16.5),(76,72,67,62,57),((CLAR,0),),70,60)
q=S(16.55);g(q,36,118);g(q,41,108);n(q,1.1,TUBA,33,112);n(q,1.1,BAJO,33,112);ac(q,.5,FAG,[45,48],90)
corrida(S(16.76),S(17.02),(64,67,68,71,72,75),((CLAR,0),(PIZ,0)),70,92)
# ---------- 2 · arena y reposo: canción de cuna en fa; la arena baja, la grasa sube ----------
nota(S(17.42),60)
for q,N,k in ((S(17.42),[53,57,60,65],41),(41.5,[52,55,60,64],40),(44,[50,53,57,62],38),(46.5,[46,53,58,62],46)): ac(q,2.45,CUER,N,58);n(q+.3,1.6,BAJO,k,86)
for q,k in ((39.6,69),(40.1,72),(40.6,77),(41.1,76),(42,67),(42.5,72),(43,76)): n(q,.8,VIB,k,72);n(q,.5,CEL,k,58)
corrida(S(19.60),S(20.90),(89,86,84,81,79,77,74,72,69,67,65,62),((CEL,0),(PIZ,-12)),70,50,1.5)
corrida(S(20.90),S(21.66),(60,62,65,67,69,72,74,77),((VIB,0),(FLA,12)),58,84,1.3)
# ---------- 3 · bacterias: ¡a comer! ----------
nota(49,64)
for i,k in enumerate((67,67,67,74)): ac(S(22.96)+i*.19,.16 if i<3 else .5,TROMB,[k-12,k-8,k-5,k],86+6*i);g(S(22.96)+i*.19,38,60+10*i)
for q,k in ((52,43),(53,38),(54,43),(55,40),(56,36),(57,38)): n(q,.55,BAJO,k,102);n(q+.75,.2,BAJO,k,74);n(q,.4,TUBA,k-12 if k>41 else k,84);g(q,36,76)
for q,c in ((52.5,[59,62,67]),(53.5,[60,62,66]),(54.5,[59,62,67]),(55.5,[59,64,67]),(56.5,[60,64,67]),(57.5,[60,62,66])): ac(q,.22,FAG,[c[0]-12,c[1]-12],82);ac(q,.22,PIZ,c,80,.004);g(q,39,50);g(q,37,50)
F=(67,71,74,76,74,71,79,74)
for i in range(24): n(52+i/4,.2,MAR,F[(i*3)%8],(80,60,70,60)[i%4]);g(52+i/4,42,(46,28,38,28)[i%4])
corrida(S(26.12),S(26.46),(67,71,74,79,83),((FLA,0),(PIZ,0)),70,96)
# ---------- 4 · tubitos: el mundo se hace chiquito… y el cabello se ve gigante ----------
nota(S(26.46),67)
for q,k in ((59,48),(60,43)): n(q,.6,BAJO,k,98);ac(q+.5,.25,PIZ,[64,67,72],78,.004)
for i in range(6): g(59+i/2,82,(52,36)[i%2])
corrida(S(27.40),S(27.70),(100,96,91,88,84,79,76,72),((ARPA,0),),84,60,2)
for i in range(17): k=(84,88,91,95,91,88)[i%6];n(61.8+i/4,.3,CEL,k,(66,50)[i%2]);n(61.8+i/4,.2,PIZ,k-12,(56,42)[i%2])
corrida(S(28.36),S(28.93),(62,64,65,67,68,70,71,73),((CLAR,0),),54,84);ac(S(28.95),.3,PIZ,[79,84,91],108);n(S(28.95),.6,CAMP,96,72);g(S(28.95),76,80)
for i in range(5): ac(S(29.72)+i*.2,.24,TREM,[43,50,55,59],44+11*i)
q=S(30.18);ac(q,1.35,CUER,[36,48,55,60,64,67],96);ac(q,1.2,TROMB,[48,55,60,64],86);n(q,1.2,TUBA,36,100);g(q,49,62);g(q,36,96)
# ---------- 5 · ósmosis: la marcha del portero ----------
nota(69,69)
for i in range(16):
    q=69+i/2;n(q,.35,BAJO,(45,None,40,None)[i%4],100) if i%2==0 else ac(q,.2,PIZ,[57,60,64] if i<8 else [57,62,65],74,.003)
    n(q,.3,TUBA,(33,40)[(i//2)%2],86) if i%2==0 else None
    g(q,38,(54,40)[i%2]);g(q+.25,38,30) if i%4==3 else None
for s_,N in ((32.22,[57,60,63]),(33.95,[56,59,62])): q=S(s_);ac(q,.25,TROMB,N,104);n(q,.5,TUBA,33,112);g(q,41,104);g(q,36,104)
corrida(S(34.02),S(34.55),(64,62,59,57,52),((FAG,0),(CLAR,0)),80,58)
ac(S(34.62),2.1,TREM,[64,69,71],50)                                                        # ¿agua?… silencio
q=S(35.98);corrida(q,S(36.75),(60,64,67,72,76,79,84,88,91,96),((ARPA,0),),80,106,3);ac(q,1.9,CORO,[60,64,67,72,76],92);ac(q,1.8,CUER,[48,55,60,64,67],72)
# ---------- 6 · luz ultravioleta: lentes puestos, se pone jazz ----------
nota(S(36.84),72,108);corrida(S(36.86),S(37.28),(84,88,91,96,100),((CEL,0),(CAMP,0)),62,86,2)
for q,k in ((83,48),(84,52),(85,53),(86,54)): n(q,.8,BAJO,k,108);n(q+.67,.2,BAJO,k-1,76)
for q,c in ((83.5,[58,64,69]),(84.67,[58,64,69]),(85.5,[57,63,67]),(86.5,[58,64,68])): ac(q,.3,VIB,c,76)
for q in range(83,87): g(q,51,58);g(q+.67,51,42);g(q+.02,37,70 if q%2==0 else 30);g(q,44,40 if q%2==0 else 20)
q=S(39.21);ac(q,.3,PIZ,[60,64,67,72],104);g(q,55,66);n(q,.8,BAJO,43,104)
# el cronómetro: tic, tac, cada vez más arriba, y ¡din!
for i in range(20): q=S(39.98)+i*(S(41.10)-S(39.98))/20;k=(60,67,64,67)[i%4]+(i//4)*2;n(q,.11,MAR,k,66+2*i);n(q,.11,CEL,k+12,54+2*i)
for i in range(4): n(S(39.70)+i*.62,.5,BAJO,(48,47,45,43)[i],92)
q=S(41.10);ac(q,1.8,CAMP,[84,88,91,96],92);ac(q,1.9,CUER,[48,55,60,64,67,72],82);n(q,1.0,BAJO,36,104)
# tan pura… gira, y el salero marca el ritmo
corrida(S(41.95),S(42.50),(72,76,79,83,84,88,91,95,96),((ARPA,0),),78,100,3);ac(S(42.0),1.2,VIB,[72,76,79,83],64)
for s_,k,c in ((42.98,48,[64,67,72]),(43.30,43,[65,67,71]),(43.62,48,[64,67,72]),(43.94,43,[65,69,74]),(44.26,48,[67,72,76])): q=S(s_);n(q,.45,BAJO,k,104);ac(q,.3,PIZ,c,90,.004);ac(q,.25,TROMB,c,60);g(q,36,70)
corrida(S(44.56),S(44.95),(84,79,76,72,69,67,64,60),((MAR,0),(PIZ,-12)),88,72)
# ---------- 7 · bajo la tierra: una nota por cada mes ----------
nota(100,76,98);ac(100,2.4,CUER,[41,53,57,60,65],60);ac(102.4,2.6,CUER,[43,55,59,62,67],72);n(100,2,BAJO,41,88);n(102.4,1.8,BAJO,43,92)
for i,k in enumerate((72,74,76,79,81)): q=S(45.72+.262*i);n(q,.5,MAR,k,90+3*i);n(q,.5,CEL,k+12,72+4*i);n(q,.3,PIZ,k,80+4*i)
for i in range(9): g(S(46.95)+i*.115,38,24+6*i)
corrida(S(47.02),S(47.56),(67,71,74,77,79,83,86,89,91,95),((ARPA,0),),70,108,3);ac(S(46.95),1.35,TREM,[55,59,62,65],84)
# ---------- el vaso: ¡salud! ----------
nota(S(47.92),79,108)
for q,k in ((106,48),(107,43),(108,45)): n(q,.6,BAJO,k,104);n(q,.4,TUBA,k-12,80);g(q,36,74)
for q,c in ((106.5,[64,67,72]),(107.5,[65,67,71]),(108.35,[64,69,72])): ac(q,.25,PIZ,c,90,.004);g(q,82,54);g(q,39,44)
q=S(49.03);ac(q,1.6,TROMB,[60,64,67,72],98);ac(q,1.0,PIZ,[67,72,76,84],114);n(q,1.4,BAJO,36,112);n(q,1.4,TUBA,36,96);ac(q,1.8,CAMP,[96,91],88);ac(q,1.8,CUER,[48,60,64,67,72,76],90);g(q,49,78);g(q,36,96);n(q,1.4,MAR,84,104);corrida(q,q+.7,(72,76,79,84,88,91,96),((ARPA,0),),90,70,4)
corrida(S(49.42),S(49.92),(60,62,64,65,67),((PIZ,0),),64,86)
# ---------- Don Chepe: tres tragos, qué rico… y la panza ----------
for s_,k in ((50.25,43),(50.70,45),(51.15,47)): q=S(s_);n(q,.38,TUBA,k-12,108);n(q,.38,FAG,k,96);n(q,.3,BAJO,k,100);n(q+.45,.2,PIZ,k+24,76)
q=S(51.52);ac(q,1.35,CUER,[48,60,64,67,72],82);ac(q,1.3,CORO,[64,67,72,76],70);corrida(q,q+.8,(72,76,79,84,88),((ARPA,0),(CEL,0)),84,72,3);n(q,1.2,BAJO,36,96)
q=S(52.20);ac(q,1.7,TREM,[47,50,53,56],74);n(q,.6,TUBA,35,84)
q=S(52.98);ac(q,.25,PIZ,[71,74,77,80],104);g(q,55,60)
corrida(S(53.38),S(53.98),(60,62,64,65,67,69,71,72,74,76,77,79,81,83,84,86),((MAR,0),(PIZ,0)),86,112)
for i in range(12): g(S(53.38)+i*.112,38,60+3*i)
# ---------- otra vez en la taza: el trombón se ríe, jalan la palanca y todo empieza de nuevo ----------
q=S(54.12);n(q,.7,TUBA,33,112);g(q,41,100);g(q,36,90);nota(q,57,90)
for i,(s_,k) in enumerate(((55.06,55),(55.28,54))): n(S(s_),.42,TROMB,k,84);n(S(s_),.42,CLAR,k+12,58)
b.pb(56.22,TROMB,0);n(S(56.22),.9,TROMB,52,92)
for i in range(14): b.pb(56.24+i*.024,TROMB,-.18*i)
b.pb(56.70,TROMB,0)
q,d,k=S(56.30),.20,81
while q<S(57.02): n(q,d*.9,MAR,k,84);n(q,d*.9,PIZ,k-12,76);q+=d;d=max(.085,d*.92);k-=1
corrida(S(57.05),S(57.6),(55,59,62,65,67,71,74,77,79,83,86,89),((ARPA,0),(PIZ,0)),70,112,2);ac(S(57.05),1.2,TREM,[55,59,62,65],88)
for i in range(10): g(S(57.05)+i*.12,38,36+6*i)
R=b.suena(sys.argv[1]+'/mus');np.save(sys.argv[1]+'/musica.npy',np.stack([R['ritmo'],R['armonia'],R['melodia']]).astype(np.float32))
for k,a in R.items(): print(k,'pico',round(20*np.log10(np.abs(a).max()+1e-9),1),'rms',round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1))
