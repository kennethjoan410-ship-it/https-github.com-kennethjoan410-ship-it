# Música original del susto. Una sola melodía («los pasitos») que cambia de disfraz: misterio, tiempo detenido, bomberos, carrera, caja de música… y al final vuelve a empezar.
# Los instrumentos son de FluidR3 (banco libre). Todo cae en los mismos segundos que la imagen y la voz.
from base import *
NO={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s): return NO[s[0]]+{'#':1,'b':-1}.get(s[1],0)+12*(int(s[-1])+1)
L=lambda s:[n(x) for x in s.split()]
PIZ,CEL,GLO,CAJ,VIB,MAR,XIL,ARP,TIM,CUE,TRE,CON,CEL_O,COR,TRO,TRB,TUB,FAG,CLA,FLA,PAD,TAI,CAM,CHO=45,8,9,10,11,12,13,46,47,48,44,43,42,60,56,57,58,70,71,73,89,116,14,52
en=lambda t0,t1,d0=.02,d1=.08:(ss(t0,t0+d0,T)*(1-ss(t1-d1,t1,T)))[:,None]
def compas(a,b,k): return a+(b-a)*np.arange(k)/k                      # k pulsos iguales entre dos cortes: así la música cambia justo cuando cambia la imagen
def arma(WK):
    R=[]
    FU={PIZ:1.8,CEL:1.4,CAJ:1.35,TUB:1.25,CLA:1.15,PAD:1.45,TAI:1.15}                                              # los que tocan la melodía, más presentes que las cuerdas
    AJ=dict(m1=-3.5,m2=-4,m3=0,m4=-1,m5=-5,m6=-1,m7=-5,m8=-1,m9=0,m10=-1.5,m11=-2,m12=-1,m13=0,m14=-4.5)                # ajuste de cada parte para que la voz quede al frente
    def parte(nom,pistas,g,env=1.): R.append((nom,toca(WK,nom,[(p,[(t,d,x,min(122,v*FU.get(p,1))) for t,d,x,v in q]) for p,q in pistas])*env*db(g+AJ[nom])))
    # 1 · los pasitos (0–5.4): pizzicatos de puntillas en re menor; los tres «tac» caen en su compás
    b=.28;P=[(0,'D3'),(1,'A3'),(2,'D4'),(3,'Bb3'),(4,'A3'),(6,'D3'),(7,'A3'),(8,'Eb4'),(9,'D4'),(10,'A3'),(12,'C#3'),(13,'G#3'),(14,'C#4'),(15,'Bb3'),(16,'G#3'),(18,'C#3')]
    piz=[(.06+k*b,.20,n(x),46+k*1.5) for k,x in P]+[(.06+k*b,.20,n(x)-12,38+k*1.3) for k,x in P if k%3==0]
    cel=[(t,.6,n(x),v) for t,x,v in ((.62,'A5',38),(.90,'Bb5',34),(1.74,'F5',36),(2.58,'G#5',40),(3.98,'A5',44),(4.54,'Bb5',52),(5.10,'C#6',60))]
    tr=[(2.6,2.9,n(x),v) for x,v in (('D3',30),('A3',28),('D4',30),('Eb4',25))]+[(4.54,1.0,n(x),44) for x in ('G#4','A4','D5')]+[(5.10,.42,n(x),62) for x in ('G#5','A5')]
    parte('m1',[(PIZ,piz),(CEL,cel),(TRE,tr),(CON,[(0,2.6,n('D2'),50),(2.6,2.9,n('C#2'),66)])],15,en(0,5.66,.004,.16))
    # 2 · el tiempo se detiene (6.3–10): los pasitos quedan flotando en un acorde abierto
    A=[(6.30,2.0,x,v) for x,v in zip(L('Eb2 Bb2 G3 D4 A4'),(60,56,52,54,50))]+[(8.20,1.8,x,v) for x,v in zip(L('Bb1 F2 D3 A3 C4 E4'),(60,56,50,54,48,44))]
    c2=[(t,.9,n(x),v) for t,x,v in ((6.62,'D5',56),(6.90,'A5',50),(7.18,'D6',48),(7.88,'Bb5',52),(8.20,'A5',50),(8.76,'F5',46),(9.04,'C6',48),(9.32,'E6',52),(9.60,'A6',56),(9.74,'C7',46))]
    parte('m2',[(PAD,A),(CEL,c2),(CAM,[(6.62,1.4,n('Eb4'),40),(8.20,1.4,n('F4'),44)]),(CHO,[(6.4,1.8,x,44) for x in L('D4 G4')]+[(8.2,1.7,x,46) for x in L('C4 F4')])],17,en(6.28,10.10,.01,.12))
    # 3 · la oreja (10.8–14.95): grave y curioso, con tres notitas para los tres milímetros
    parte('m3',[(CON,[(10.80,1.3,n('D1'),70),(12.14,2.7,n('D2'),62),(12.14,2.7,n('A1'),56)]),(TIM,[(12.14,.9,n('D2'),92),(12.76,.6,n('A1'),62)]),(TRE,[(11.72,.42,x,54) for x in L('D4 Eb4')]),
      (CLA,[(t,.19,n(x),v) for t,x,v in ((12.42,'D4',56),(12.70,'A4',54),(12.98,'G#4',56),(13.26,'A4',50))]),(PIZ,[(t,.18,n(x),v) for t,x,v in ((12.42,'D3',60),(12.70,'F3',54),(12.98,'E3',56),(13.26,'C#3',56),(13.54,'D3',64),(14.10,'A2',56),(14.38,'D3',52),(14.66,'A2',50))]),
      (GLO,[(13.86,.3,n('D6'),66),(13.99,.3,n('F6'),68),(14.12,.6,n('A6'),74)]),(ARP,[(13.40+i*.035,.5,x,50) for i,x in enumerate(L('D4 F4 A4 D5 F5 A5'))])],14,en(10.78,15.0,.02,.12))
    # 4 · la chispa (14.95–18.85): arpegio que corre de la oreja a los ojos y se queda esperando
    ar=L('D3 F3 A3 C#4 D4 F4 A4 C#5 D5 F5 A5 C#6 D6 F6 A6');parte('m4',[(ARP,[(14.99+1.53*(i/15)**.92,.5,x,48+2.6*i) for i,x in enumerate(ar)]),(CEL,[(14.99+1.53*(i/15)**.92+.05,.3,x+12,34+2*i) for i,x in enumerate(ar[:12])]+[(16.52,1.4,n('D6'),66),(16.56,1.4,n('A6'),58)]),
      (TRE,[(15.0,1.5,x,44) for x in L('D3 A3')]+[(16.52,1.9,x,46) for x in L('Bb2 F3 D4 E4')]),(PIZ,[(17.08,.2,n('Bb2'),50),(17.36,.2,n('F3'),46),(17.64,.2,n('E3'),50),(17.92,.2,n('C#3'),58)]),(TIM,[(18.44,.5,n('A1'),78)])],14,en(14.94,18.90,.02,.10))
    # 5 · Lupe con la linterna (18.9–21.1): sustito de caja de música
    parte('m5',[(CAJ,[(19.62,.5,n('Bb5'),58),(19.80,.5,n('A5'),54),(19.98,.5,n('F5'),50),(20.16,.6,n('C#5'),54)]),(PIZ,[(19.24,.3,x,88) for x in L('D3 G#3 C#4 F4')]),(TRE,[(19.24,1.2,x,50) for x in L('D4 G#4 C#5')]+[(20.44,.66,x,70) for x in L('C#4 E4 G4 Bb4')]),(ARP,[(20.50+i*.046,.4,x,46+3*i) for i,x in enumerate(L('A3 C#4 E4 G4 Bb4 C#5 E5 G5 Bb5 C#6 E6 G6'))])],14,en(18.90,21.14,.02,.06))
    # 6 · la foto corre y suena la alarma (21.1–26.3): cuerdas apuradas, bomberos y tres golpes que suben
    q=compas(21.10,22.74,15);co=[(t,.09,x,58+3.2*i) for i,(t,x) in enumerate(zip(q,L('D4 A3 D4 F4 D4 A4 F4 D4 D4 A4 F4 Bb4 A4 C#5 E5')))];co+=[(t,.09,x-12,54+3*i) for i,(t,_,x,_v) in enumerate(co)]
    al=22.84;pu=np.arange(8)*(.8696/2);lla=[(al+t,.20,n('B4' if i%2 else 'F5'),92) for i,t in enumerate(pu[:4])];lla+=[(t,d,x-7,v-10) for t,d,x,v in lla]
    st=[(24.30,L('D3 A3 D4 F4 A4')),(24.97,L('Eb3 Bb3 Eb4 Gb4 Bb4')),(25.59,L('E3 B3 E4 G#4 D5'))];go=[(t,.26,x,104) for t,a in st for x in a]
    re=[(al+t,.05,38,34+16*(k%4==0)) for k,t in enumerate(np.arange(0,1.42,.0725))]+[(t,.2,49,86) for t in (al,24.30,25.59)]+[(t,.1,38,96) for t,_ in st]+[(t-.09,.05,38,60) for t,_ in st]
    parte('m6',[(CUE,co+[(al,1.40,x,66) for x in L('D3 G#3 B3 F4')]),(TRO,lla+go),(TRB,[(t,d,x-12,v) for t,d,x,v in go]),(TIM,[(22.74,.5,n('D2'),84),(al,.7,n('F2'),104)]+[(t,.5,a[0]-12,108) for t,a in st]),(CON,[(21.10,1.6,n('D2'),60),(al,1.4,n('F1'),84)]+[(t,.5,a[0]-24,96) for t,a in st]),(-1,re)],8,en(21.08,26.30,.02,.14))
    # 7 · «y tú… ni sabes qué viste» (26.4–28.5): se queda sola la música chistosa
    parte('m7',[(FAG,[(26.62,.20,n('D3'),84),(26.90,.20,n('A2'),80),(27.40,.18,n('G#2'),80),(27.62,.26,n('A2'),84)]),(PIZ,[(26.62,.2,n('D3'),76),(26.90,.2,n('A2'),72),(27.40,.2,n('G#2'),72),(27.62,.2,n('A2'),76)]),(CEL,[(27.87,.5,n('F5'),66),(28.00,.5,n('G#5'),64),(28.13,.7,n('B5'),68)])],14,en(26.40,28.50,.02,.08))
    # 8 · ¡adrenalina! (28.57–30.24): el botón, el arpa sube y llueve oro en re mayor
    parte('m8',[(ARP,[(28.76+i*.045,.6,x,56+2.4*i) for i,x in enumerate(L('D3 F#3 A3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6 E6 F#6'))]),(TIM,[(28.73,.6,n('D2'),110)]+[(28.80+i*.055,.06,n('A1'),44+4*i) for i in range(13)]+[(29.53,.7,n('D2'),108)]),(TRO,[(29.53,.62,x,84) for x in L('A4 D5 F#5')]),(COR,[(28.73,.16,x,96) for x in L('D3 A3')]+[(29.53,.66,x,88) for x in L('D3 A3 D4 F#4')]),(CUE,[(28.76,.75,x,58) for x in L('E4 A4 C#5')]+[(29.53,.68,x,84) for x in L('D4 A4 D5 A5')]),
      (GLO,[(29.55+i*.055,.3,x,72-1.6*i) for i,x in enumerate(L('A6 F#6 D6 B5 A5 F#5 A5 D6 F#6 A6 D6 F#6'))]),(CON,[(28.73,.6,n('D1'),92),(29.53,.7,n('D1'),92)]),(-1,[(29.53,.5,49,84),(28.90,.6,55,40)])],11,en(28.60,30.34,.01,.10))
    # 9 · el corazón se vuelve el tambor (30.24–37.5) y la carrera cambia de acorde en cada corte
    LA=[30.30,30.70,31.03,31.31,31.54];pul=np.concatenate([[LA[4]],compas(31.76,33.55,8),compas(33.55,34.73,5)]);ac=[]
    for i,l in enumerate(LA): ac.append((l,.18,n('D2'),96+3*i))
    tai=[(l,.2,n('D2'),100+3*i) for i,l in enumerate(LA)]+[(l+.11,.1,n('A2'),50+6*i) for i,l in enumerate(LA)]
    pat={0:L('D4 A3 D4 F4 D4'),1:L('Bb3 F3 Bb3 D4 F4 D4 Bb3 F4'),2:L('G3 D4 G4 Bb4 A4')};ost=[(l,.12,x,70) for l,x in zip(LA,pat[0])]+[(LA[i]+.5*(LA[i+1]-LA[i]),.10,n('A3'),58) for i in range(4)]
    ost+=[(t,.12,x,74+(i%2==0)*10) for i,(t,x) in enumerate(zip(compas(31.76,33.55,8),pat[1]))]+[(t,.12,x,70) for t,x in zip(compas(33.55,34.73,5),pat[2])]
    tai+=[(t,.2,n('D2') if i%2==0 else n('A2'),100 if i%4==0 else 66) for i,t in enumerate(compas(31.76,33.55,8))]+[(t,.2,n('D2'),84-8*i) for i,t in enumerate(compas(33.55,34.73,5)[::2])]
    ba=ac+[(31.76,.85,n('Bb1'),92),(32.655,.85,n('F1'),92),(33.55,1.15,n('G1'),84)];me=[(31.76,.86,x,70) for x in L('Bb3 F4 D5')]+[(32.655,.86,x,76) for x in L('A3 F4 C5')]+[(33.55,1.1,x,64) for x in L('Bb3 G4 D5')]
    cre=compas(35.43,36.76,7);sub=[(t,.21,x+i,58+6*i) for i,t in enumerate(cre) for x in (n('A3'),n('C#4'),n('G4'))]
    osc=[(34.76,.70,n('A1'),70),(35.43,1.36,n('A1'),84),(36.76,.40,n('A1'),100)]
    parte('m9',[(CUE,[(t,d,x,v) for t,d,x,v in ost]+[(t,d,x-12,v-8) for t,d,x,v in ost]+sub+[(36.76,.36,x,96) for x in L('E4 A4 C#5 G5')]),(TAI,tai+[(t,.2,n('A2'),50+8*i) for i,t in enumerate(cre)]+[(36.76,.4,n('D2'),110)]+[(37.12+i*.054,.05,n('A2')+i,58+7*i) for i in range(7)]),(CON,ba+osc),(COR,me+[(36.76,.36,x,90) for x in L('A3 E4 G4')]),(TRE,[(34.76,2.0,x,42) for x in L('Bb3 C#4 E4')]),(CEL,[(35.0,.4,n('E6'),36),(35.22,.4,n('Bb5'),34)]),(-1,[(31.76,.5,49,70),(36.76,.5,49,80)]+[(t,.05,42,66 if i%2==0 else 44) for i,t in enumerate(compas(31.76,33.55,8))]+[(t,.05,37,58) for t in compas(31.76,33.55,8)[2::4]]+[(t,.05,42,52-6*i) for i,t in enumerate(compas(33.55,34.73,5))])],8,en(30.20,37.52,.01,.05))
    # 10 · la piel (37.5–40.78): el pulso sigue bajito, el músculo toma aire… y jala
    p1=compas(37.50,39.68,10);p2=compas(39.68,40.78,5);o1=[(t,.11,x,64+(i%2==0)*8) for i,(t,x) in enumerate(zip(p1,L('D3 A3 D4 F4 D4 A3 E4 C#4 G3 A3')))]
    parte('m10',[(PIZ,[(t,.16,x,v+10) for t,_,x,v in o1]),(CUE,[(t,.10,x,v-6) for t,_,x,v in o1[:7]]+[(39.02,.62,x,60) for x in L('A3 C#4 E4 G4')]+[(39.70,1.05,x,80) for x in L('D4 A4 F5')]),(TAI,[(t,.2,n('D2') if i%4==0 else n('A2'),82 if i%4==0 else 46) for i,t in enumerate(p1[:7])]+[(39.68,.4,n('D2'),112)]+[(t,.2,n('D2'),76) for t in p2[2::2]]),(TIM,[(39.10+i*.058,.05,n('A1'),36+6*i) for i in range(10)]+[(39.68,.7,n('D2'),104)]),(CON,[(37.50,1.5,n('D2'),66),(39.02,.6,n('A1'),76),(39.68,1.1,n('D1'),92)]),
      (ARP,[(39.92+i*.040,.5,x,56+2*i) for i,x in enumerate(L('D4 E4 F4 A4 Bb4 D5 E5 F5 A5 Bb5 D6 E6 F6 A6 Bb6'))]),(COR,[(39.68,.5,x,92) for x in L('D3 A3 D4')]),(-1,[(39.68,.5,49,78)]+[(t,.05,42,54 if i%2==0 else 38) for i,t in enumerate(p1[:7])])],9,en(37.48,40.84,.01,.08))
    # 11 · el gatito (40.78–43.5): caja de música en fa mayor; cuando se esponja, la tuba se cree grande
    parte('m11',[(CAJ,[(t,.4,n(x),v) for t,x,v in ((40.86,'F5',60),(41.09,'A5',56),(41.32,'C6',60),(41.55,'A5',54),(41.78,'Bb5',58),(42.01,'G5',54))]),(PIZ,[(t,.2,n(x),v) for t,x,v in ((40.86,'F3',58),(41.32,'C4',50),(41.78,'G3',56),(42.01,'C3',54))]),(CUE,[(42.24,.30,x,96) for x in L('B3 F4 G#4 D5')]),(ARP,[(42.10+i*.022,.3,x,60) for i,x in enumerate(L('F4 G#4 B4 D5 F5 G#5'))]),
      (TUB,[(42.56,.20,n('F2'),104),(42.80,.20,n('C2'),104),(43.04,.34,n('F1'),112)]),(TRB,[(42.56,.18,n('F3'),84),(42.80,.18,n('C3'),84),(43.04,.32,n('F2'),92),(43.04,.32,n('A3'),70)]),(TIM,[(42.24,.5,n('B1'),92),(42.56,.2,n('F2'),86),(42.80,.2,n('C2'),86),(43.04,.4,n('F2'),96)]),(-1,[(42.24,.4,55,84)]),(CAJ,[(43.26,.3,n('F6'),62)])],12,en(40.78,43.56,.01,.06))
    # 12 · «todo listo para pelear» (43.5–46.55): marcha de héroe que se topa con la sombra
    he=[(43.52,.10,'D4 A4'),(43.64,.10,'D4 A4'),(43.76,.10,'D4 A4'),(43.88,.62,'F#4 D5')];pa=[44.71,45.31,45.92]
    parte('m12',[(TRO,[(t,d,x,94) for t,d,a in he for x in L(a)]+[(44.52,.09,x,70) for x in L('E4 A4')]),(COR,[(t,d,x-12,90) for t,d,a in he for x in L(a)]),(TIM,[(43.52,.3,n('D2'),96),(43.88,.5,n('D2'),104)]+[(44.60+i*.054,.05,n('Bb1'),30+2.2*i) for i in range(35)]),(CUE,[(43.88,.66,x,78) for x in L('D4 F#4 A4 D5')]),(TRE,[(44.60,1.92,x,v) for x,v in ((n('Bb2'),70),(n('E3'),66),(n('Bb3'),60))]+[(45.5,1.02,x,72) for x in L('E4 F4 B4')]+[(46.05,.48,x,92) for x in L('F5 F#5')]),
      (TRB,[(t,.42,x,80+7*i) for i,t in enumerate(pa) for x in (n('Bb1')+i,n('E2')+i)]),(TUB,[(t,.42,n('Bb1')+i,92+5*i) for i,t in enumerate(pa)]),(CON,[(43.52,.9,n('D2'),80),(44.60,1.9,n('Bb1'),92)]),(-1,[(43.52+i*.12,.05,38,76) for i in range(3)]+[(43.88+i*.082,.05,38,44+(i%4==0)*26) for i in range(8)]+[(43.88,.4,49,76)])],9,en(43.48,46.56,.008,.03))
    # 13 · solo quería pan (46.55–48.95): silencio, y dos notitas de «ah, era él»
    parte('m13',[(PIZ,[(46.62,.2,n('F3'),56),(48.60,.2,n('F3'),66),(48.60,.2,n('A3'),60),(48.78,.2,n('C3'),70),(48.78,.2,n('E3'),60)]),(CLA,[(46.94,.16,n('C5'),48),(47.10,.22,n('A4'),50)])],13,en(46.56,49.1,.01,.1))
    # 14 · ya pasó… ¿o no? (48.95–53.4): la melodía de los pasitos en mayor, y se vuelve a oscurecer
    parte('m14',[(CAJ,[(t,.6,n(x),v) for t,x,v in ((48.97,'F4',58),(49.25,'C5',56),(49.53,'F5',60),(49.81,'D5',56),(50.09,'C5',54),(50.65,'A4',50))]),(PAD,[(48.95,1.8,x,46) for x in L('F2 C3 A3 E4')]+[(50.72,2.6,x,54) for x in L('D2 A2 D3 Eb3')]),(CUE,[(48.95,1.7,x,56) for x in L('F3 C4 A4')]),(PIZ,[(51.30+k*b,.20,n(x),44+3*k) for k,x in ((0,'D3'),(1,'A3'),(2,'D4'),(3,'Bb3'),(4,'A3'),(6,'D3'))]),(CEL,[(51.62,.7,n('Eb6'),44),(51.70,.7,n('E6'),36),(52.45,.5,n('A5'),44),(52.90,.5,n('Bb5'),52),(53.35,.4,n('C#6'),60)]),
      (TRE,[(51.30,2.06,x,30) for x in L('D3 A3 Eb4')]+[(52.45,.92,x,56) for x in L('G#4 A4 D5')]+[(52.90,.47,x,74) for x in L('G#5 A5')]),(CON,[(50.72,2.6,n('D2'),62)])],14,en(48.93,53.42,.02,.03))
    s=sum(a for _,a in R);s=s*.82+eco(s,GRANDE)*db(-13);s*=(1-ss(53.36,53.62,T)*.97)[:,None];return s,R
