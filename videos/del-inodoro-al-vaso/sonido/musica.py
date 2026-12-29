# La música de la probadita, original. La idea: la música también se limpia.
#   · empieza en LA menor, apagada y grave (agua sucia) y termina en DO mayor, brillante
#   · cada vez que Clara cae en una pecera más limpia suena una nota más alta: la, do, mi, sol, la, do, mi, sol
#   · el filtro que la tapa se va abriendo (eso lo hace mezcla.py)
# uso: python3 -B musica.py <carpeta de trabajo>
import sys,os
from ritmo import P,TOTAL,AQUI
sys.path.insert(0,AQUI+'/../../motor-v8-por-dentro/sonido')
import banda as BA
from banda import DR
BAJO,CLAR,FAG,TREM,CEL,CORO,CAMP,CUER,TROMB,MAR,PIZ,TUBA,VIB,FLA,ARPA=0,1,2,3,4,5,6,7,8,10,11,12,13,14,15
BA.I.update({BAJO:(32,112,16,64),CLAR:(71,84,40,50),FAG:(70,92,30,74),TREM:(44,78,60,60),CEL:(8,100,66,78),CORO:(52,96,84,64),CAMP:(9,80,72,82),CUER:(48,80,70,56),TROMB:(61,88,34,70),DR:(0,104,24,64),MAR:(12,104,44,76),PIZ:(45,108,40,50),TUBA:(58,104,26,60),VIB:(11,92,64,46),FLA:(73,76,50,54),ARPA:(46,104,72,68)})
BA.GRUPO.clear();BA.GRUPO.update({'ritmo':(DR,BAJO,TUBA),'armonia':(CLAR,FAG,TREM,CORO,CUER,VIB),'melodia':(CEL,CAMP,TROMB,MAR,PIZ,FLA,ARPA)})
b=BA.Banda(TOTAL,7);t=lambda q:q*P
def n(q,d,ch,k,v): b.n(t(q),d*P,ch,k,v)
def ac(q,d,ch,N,v,sep=0): b.ac(t(q),d*P,ch,N,v,sep)
def g(q,k,v): b.g(t(q),k,v)
def nota(q,k,v=104):                                                                      # la nota de cada chapuzón
    n(q,1.6,MAR,k,v);n(q,1.6,VIB,k,v-14);n(q,.8,PIZ,k,v-6)
# 0-5 · la mano viene por el vaso: cuerdas con el dedo, de puntitas
for q,k in ((0,36),(1,43),(2,36),(3,43),(4,41)): n(q,.8,BAJO,k,96);n(q,.4,PIZ,k+12,88)
for q in (.5,1.5,2.5,3.5): ac(q,.35,PIZ,[64,67,72] if q<3 else [65,69,72],84,.004);g(q,82,44)
for i,k in enumerate((67,69,71,72,74,76)): n(4+i/6,.18,PIZ,k,80+5*i);n(4+i/6,.18,FLA,k+12,66+4*i)
n(0,.5,CEL,84,84);n(0,.5,CAMP,84,66);g(0,81,50)
# 5-6 · el inodoro… con coro de ángeles; la palanca lo corta de golpe
ac(5,1.02,CORO,[60,64,67,72,76,79],112);ac(5,1.0,CUER,[48,60,64,67,72],86);n(5,1.0,TUBA,36,84)
for i,k in enumerate((72,76,79,84,88,91,96)): n(5+i*.09,.9,ARPA,k,92-3*i)
n(5.0,1,CAMP,96,64);g(5,49,56)
# 7-10 · el remolino: baja, baja y se va por el hoyo
for i in range(19): k=84-i;q=7+i/6.3;n(q,.16,MAR,k,92-i);n(q,.16,PIZ,k-12,84-i);(n(q,.2,CLAR,k-5,76-i) if i%2==0 else None)
n(7,1.4,FAG,45,86);n(8.4,1.6,FAG,42,84);n(9.9,.9,TUBA,33,92);n(9.9,.9,FAG,33,84)
# 11-16 · pecera 1, agua sucia: la menor, tuba y marimba grave
nota(11,57)
for q,k in ((11,33),(12,40),(13,33),(14.5,36),(15.5,38)): n(q,.7,TUBA,k,96);n(q,.8,BAJO,k,100)
for q in (11.5,12.5): ac(q,.35,MAR,[57,60,64],86,.004);ac(q,.35,PIZ,[57,60,64],74,.004)
for i in range(8): n(13+i/8,.13,CLAR,(64,65)[i%2]+i//2,62+6*i);n(13+i/8,.13,PIZ,(64,65)[i%2]+i//2,58+6*i)                # apretada entre las rejas
ac(14,.3,PIZ,[69,72,76],104);n(14,.6,MAR,81,98);g(14,77,84)                                                          # ¡pop!
for i,k in enumerate((57,60,62,64)): n(15+i/4,.24,MAR,k,78+4*i)
# 16-19 · pecera 2, reposo: fa mayor, casi canción de cuna
nota(16,60);n(16,2.6,CUER,41,60);ac(16,2.8,CUER,[53,57,60,64],58)
for q,k in ((16,29),(17.5,36),(18.5,31)): n(q,1.0,BAJO,k,94)
for q,k in ((16.5,69),(17,72),(17.5,76),(18,72),(18.5,74)): n(q,.8,VIB,k,78);n(q,.5,CEL,k,58)
# 19-23 · pecera 3, bacterias: sol mayor, burbujeo de marimba
nota(19,64)
for q,k in ((19,31),(20,38),(21,31),(22,38),(22.5,40)): n(q,.6,BAJO,k,100);n(q,.4,PIZ,k+12,70)
F=(67,71,74,76,74,71,79,74)
for i in range(16): n(19+i/4,.22,MAR,F[(i*3)%8] if i%8<6 else 83,(84,66,74,66)[i%4])
for q in (19.5,20.5,21.5): ac(q,.3,PIZ,[67,71,74],78,.004)
for i,k in enumerate((79,81,83)): n(22.5+i/6,.15,FLA,k,70)
# 23-26 · pecera 4, tubitos: el arpa suena cuando Clara pasa entre ellos
nota(23,67)
for q,k in ((23,40),(24.5,40),(25,41),(25.5,43)): n(q,.6,BAJO,k,98)
for i,k in enumerate((60,64,67,72,76,79,84,88,91,96)): n(23.66+i*.088,.6,ARPA,k,84+3*i)
ac(24.5,.4,PIZ,[72,76,79,84],102);n(24.5,.6,CAMP,96,74);g(24.5,76,80)
for i,k in enumerate((76,79,81,84)): n(25+i/4,.24,MAR,k,82);n(25+i/4,.24,PIZ,k-12,70)
# 26-30 · pecera 5, ósmosis: presión y calma
nota(26,69);ac(26,1.95,CUER,[57,60,64,67],66);ac(28,1.95,CUER,[53,57,60,64],72)
for q,k in ((26,33),(27,40),(28,29),(29,36),(29.5,38)): n(q,.7,BAJO,k,98)
for i,k in enumerate((81,84,88,84,79,84,88,91,81,84,89,84,88,84,81,79)): n(26+i/4,.4,CEL,k,(80,60,68,60)[i%4])
for q in (26.5,27.5,28.5,29.5): ac(q,.3,PIZ,[60,64,69] if q<28 else [60,65,69],76,.004)
# 30-33 · pecera 6, luz: se abre todo y queda cristalina
nota(30,72,108);ac(30,2.9,CUER,[43,55,59,62,67],84);ac(31,1.9,CORO,[67,71,74,79],70)
for q,k in ((30,31),(31,38),(32,43)): n(q,.8,BAJO,k,102)
for i in range(12): k=(79,83,86,91,86,91,95,98,95,98,103,98)[i];n(30+i/4,.5,CAMP,k,58+2*i);n(30+i/4,.5,CEL,k-12,72)
g(31,49,64);g(31,81,70)
# 33-36 · bajo la tierra: baja despacito… y la ola la sube al vaso
nota(33,76,100)
for i,k in enumerate((72,69,67,65,64,60)): n(33.35+i*.27,.4,MAR,k,86);n(33.35+i*.27,.3,PIZ,k-12,72)
for q,k in ((33,29),(34,36)): n(q,.8,BAJO,k,94)
ac(35,.98,TREM,[55,59,62,65],86);n(35,.98,TUBA,31,82)
for i,k in enumerate((67,71,74,77,79,83,86,89,91,95)): n(35.1+i*.088,.5,ARPA,k,72+4*i)
for i in range(8): g(35+i/8,41,40+7*i)
# 36-40 · ¡salud! do mayor, todos juntos, y la entrada para que el video dé la vuelta
nota(36,79,112);ac(36,.8,PIZ,[60,64,67,72],108);n(36,.7,TUBA,36,96);n(36,.8,BAJO,36,108);g(36,49,72);g(36,36,92);ac(36,.7,TROMB,[60,64,67],84)
ac(37,1.0,TROMB,[64,67,72,76],98);ac(37,1.0,PIZ,[67,72,76,84],112);n(37,.9,BAJO,36,110);n(37,1.2,CAMP,96,84);ac(37,1.2,CUER,[60,64,67,72,76],88);g(37,57,62);g(37,36,90);n(37,1.2,MAR,84,104)
n(38,.9,BAJO,43,96);ac(38.5,.3,PIZ,[64,67,72],84);n(38,1.2,CAMP,103,92);n(38,1.2,CEL,100,100);g(38,81,84)
for i,k in enumerate((43,45,47,47)): n(39+i/4,.22,PIZ,k+12,84+4*i);n(39+i/4,.22,BAJO,k,90)
for i,k in enumerate((67,69,71,71)): n(39+i/4,.2,CLAR,k,66+5*i)
# la percusión, ligerita: maraca, tronar de dedos y un bombo suave
for i in range(0,80):
    q=i/2
    if 11<=q<16 or 19<=q<35 or 36<=q<39.6: g(q,82,(54,38)[i%2])
for q in range(11,40):
    if q in (14,16,17,18,35): continue
    if 16<q<19 or 30<=q<31: continue
    g(q,36,74 if q%2 else 58)
    if q>=19 and q%2==0 and q not in (30,36): g(q,39,56);g(q,37,48)
R=b.suena(sys.argv[1]+'/mus')
import numpy as np
np.save(sys.argv[1]+'/musica.npy',np.stack([R['ritmo'],R['armonia'],R['melodia']]).astype(np.float32))
for k,a in R.items(): print(k,'pico',round(20*np.log10(np.abs(a).max()+1e-9),1),'rms',round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1))
