# Partitura original del episodio 3: el tema de la serie en modo gótico (sol menor), con órgano, clavecín, fagot, pizzicato y theremin.
# Escrita en segundos reales: cada sección empieza en su corte y los golpes caen donde pasan las cosas en pantalla.
# Uso: python3 ep3_musica.py <carpeta de trabajo>/music/score.mid   (después se convierte a WAV con fluidsynth; ver LEEME.md)
import mido,sys,os,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ep3_tiempos import *
OUT=sys.argv[1];TPS=1920;EV=[]
def note(t,d,ch,n,v):
    if d<=0.005 or t<0: return
    EV.append((t,1,('on',ch,int(n),max(1,min(127,int(v))))));EV.append((t+d,0,('off',ch,int(n))))
def cc(t,ch,c,v): EV.append((max(0,t),0.5,('cc',ch,c,max(0,min(127,int(round(v)))))))
def ramp(t0,t1,ch,c,v0,v1,steps=24):
    for i in range(steps+1): k=i/steps; cc(t0+(t1-t0)*k,ch,c,v0+(v1-v0)*k)
def pb(t,ch,st): EV.append((max(0,t),0.4,('pb',ch,int(max(-8191,min(8191,st/12*8191))))))
CHO,STR,MAR,HPS,GLK,PIZ,BAS,BSN,BRS,DR,TIM,HIT,TRM,MR2,ORG,THE=range(16)
PROG={CHO:52,STR:48,MAR:12,HPS:6,GLK:9,PIZ:45,BAS:32,BSN:70,BRS:61,TIM:47,HIT:55,TRM:44,MR2:12,ORG:19,THE:78}
VOL={CHO:78,STR:92,MAR:104,HPS:88,GLK:78,PIZ:98,BAS:104,BSN:92,BRS:84,DR:98,TIM:106,HIT:86,TRM:88,MR2:90,ORG:84,THE:64}
REV={CHO:84,STR:70,MAR:40,HPS:46,GLK:80,PIZ:44,BAS:14,BSN:34,BRS:50,DR:30,TIM:60,HIT:62,TRM:70,MR2:36,ORG:92,THE:90}
KICK,RIM,SNR,CLAP,CHH,OHH,CRASH,RIDE,TAMB,CMH,COH,CLO,MARA,CLAV,WBH,WBL,TRI=36,37,38,39,42,46,49,51,54,62,63,64,70,75,76,77,81
PADV={'Gm':[55,58,62,67],'Cm':[55,60,63,67],'D':[54,57,62,66],'D7':[54,57,60,66],'Eb':[55,58,63,67],'F':[53,57,60,65],'Bb':[53,58,62,65],'G':[55,59,62,67],
      'C':[55,60,64,67],'Fo':[54,57,60,63],'Ab':[56,60,63,68],'E':[56,59,64,68],'A':[57,61,64,69],'Bm':[54,59,62,66]}
MV={k:v[:3] for k,v in PADV.items()}
TRI_={'Gm':[67,70,74],'Cm':[67,72,75],'D':[66,69,74],'D7':[66,72,74],'Eb':[67,70,75],'F':[65,69,72],'Bb':[65,70,74],'G':[67,71,74],'C':[67,72,76],'Fo':[66,69,75]}
ROOT={'Gm':43,'Cm':36,'D':38,'D7':38,'Eb':39,'F':41,'Bb':34,'G':43,'C':36,'Fo':42,'Ab':44,'E':40,'A':45,'Bm':35}
def chord(t0,t1,c,ch,v,up=0,gate=1.0):
    for n in PADV[c]: note(t0,(t1-t0)*gate,ch,n+up,v)
def roll(t0,t1,ch,n,v0,v1,r0,r1):
    t=t0
    while t<t1:
        k=(t-t0)/(t1-t0);note(t,0.06,ch,n,v0+(v1-v0)*k);t+=1.0/(r0+(r1-r0)*k)
# ---- el tema de la serie, en menor (en los episodios 1 y 2 suena en mayor: con mayor=True se toca así) ----
THEME={1:[(0,74,2),(2,70,1),(3,74,1),(4,75,1),(5,74,1),(6,70,2)],
       2:[(0,75,2),(2,72,1),(3,75,1),(4,79,1),(5,75,1),(6,74,2)],
       3:[(0,78,2),(2,74,1),(3,78,1),(4,81,1),(5,79,1),(6,78,1),(7,75,1)],
       4:[(0,74,2),(2,70,2),(4,67,4)]}
MAYOR={70:71,75:76,82:83}
def theme(t0,b,k,ch,v,up=0,slots=8,mayor=False,orn=True):
    s=b/2
    for sl,n,ln in THEME[k]:
        if sl>=slots: continue
        if mayor: n=MAYOR.get(n,n)
        note(t0+sl*s,min(ln,slots-sl)*s*0.9,ch,n+up,v+(8 if sl==0 else 0))
        if orn and ln>=2 and ch==HPS:                                   # mordente de clavecín
            note(t0+sl*s-0.045,0.04,ch,n+up+1,v-22)
        elif ln>=2 and ch==MAR: note(t0+sl*s+s*0.5,s*0.4,ch,n+up,v-26)
def groove(t0,b,c,nb=4,lvl=1.0,parts='cbksd'):
    """el son de la serie: comp de marimba, bajo en tresillo, bombo, congas y maracas; aquí con clavecín y fagot"""
    s=b/2;slots=int(round(nb*2))
    for i0 in range(0,slots,8):
        for sl in (1,3,6):
            if i0+sl<slots:
                if 'c' in parts:
                    for n in MV[c]: note(t0+(i0+sl)*s,s*0.8,MR2,n,int(54*lvl))
                if 'h' in parts:
                    for n in MV[c]: note(t0+(i0+sl)*s,s*0.6,HPS,n+12,int(50*lvl))
        if 'b' in parts:
            for sl,iv,ln in ((0,0,1.7),(3,0,1.7),(6,7,0.9)):
                if i0+sl<slots:
                    note(t0+(i0+sl)*s,s*ln,BAS,ROOT[c]+iv,int(86*lvl))
                    if 'f' in parts: note(t0+(i0+sl)*s,s*0.7,BSN,ROOT[c]+iv+12,int(62*lvl))
        if 'k' in parts:
            for sl,v in ((0,88),(3,64),(4,74)):
                if i0+sl<slots: note(t0+(i0+sl)*s,0.1,DR,KICK,int(v*lvl))
        if 'd' in parts:
            for sl,n,v in ((1,CMH,42),(2,CMH,52),(3,COH,66),(5,CMH,46),(6,COH,68),(7,CLO,60)):
                if i0+sl<slots: note(t0+(i0+sl)*s,0.08,DR,n,int(v*lvl))
    if 's' in parts:
        for i in range(slots*2): note(t0+i*s/2,0.04,DR,MARA,int((44 if i%2==0 else 28)*lvl))
def offall(t,chs):
    for ch in chs: cc(t,ch,123,0)
def expr(t,chs,v=110):
    for ch in chs: cc(t,ch,11,v)
def hit(t,c='Gm',v=112,tim=43,bass=31,brs=92,crash=108,org=0,d=0.6):
    for n in PADV[c]: note(t,d,HIT,n,v)
    note(t,0.12,DR,CRASH,crash);note(t,1.1,TIM,tim,min(127,v+6));note(t,min(1.0,d+0.2),BAS,bass,96)
    if brs:
        for n in PADV[c]: note(t,d+0.1,BRS,n,brs)
    if org:
        for n in [ROOT[c]-12 if ROOT[c]>40 else ROOT[c],ROOT[c]+12]+PADV[c]+[PADV[c][0]+12]: note(t,d+0.2,ORG,n,org)
def thera(t0,t1,n0,n1,v=70,vib=70,fin=0.2):
    """theremin: una sola nota que se desliza de n0 a n1, con vibrato"""
    cc(t0-0.01,THE,1,0);pb(t0-0.01,THE,0);note(t0,t1-t0,THE,n0,v)
    for i in range(25):
        k=i/24;pb(t0+(t1-t0)*k*(1-fin),THE,(n1-n0)*eio(k))
    ramp(t0+(t1-t0)*0.35,t0+(t1-t0)*0.7,THE,1,0,vib,8)
    pb(t1+0.25,THE,0)
def arp(t0,ns,step,ch,v0,v1,d=0.5):
    for j,n in enumerate(ns): note(t0+j*step,d,ch,n,v0+(v1-v0)*j/max(1,len(ns)-1))
for c_,v_ in ((101,0),(100,0),(6,12),(38,0)): cc(0,THE,c_,v_)           # el theremin puede doblar 12 semitonos

# ======== 1 · trueno, se abre la puerta (0–1.52) ========
expr(0,[CHO,STR,ORG,TRM],115)
for n in [31,43,55,58,62,67,70,74]: note(0.0,1.42,ORG,n,104)              # ¡el órgano!
hit(0.0,'Gm',112,brs=88,crash=110,d=0.5)
for n in [31,38]: note(0.02,1.2,TIM,n+12,100)
ramp(0.5,1.0,ORG,11,115,74)
chord(0.35,1.5,'Gm',CHO,56,up=12);ramp(0.35,0.36,CHO,11,60,60);ramp(0.36,1.45,CHO,11,60,112)
thera(0.5,1.46,74,79,58,90)                                                # entra Soledad
for j,(a,b,l) in enumerate(murcielagos()): note(a+0.12,0.08,PIZ,[79,75,74,70,79,75,74,70,67,63][j],42+2*j)   # un pizzicato por murciélago
offall(1.5,[ORG,CHO,THE,TRM,STR,BRS,HIT,BAS,TIM])                          # …se le cae la llave: silencio total
note(T_PISO+0.42,0.1,DR,WBL,50)

# ======== 2 · Lupe susurra (2.06–4.36): de puntillas ========
seq=[43,50,46,50,43,50,48,50,43,50];t=2.12;i=0
while t<4.2:
    note(t,0.12,PIZ,seq[i%10]+12,54+(10 if i%4==0 else 0));note(t,0.14,BSN,seq[i%10],40+(8 if i%4==0 else 0))
    if i%2==1: note(t,0.05,DR,WBH if i%4==1 else WBL,26)
    i+=1;t+=0.2333
for t,n in [(2.79,74),(2.905,75),(3.02,74),(3.135,70)]: note(t,0.1,HPS,n,58)          # "TANTO"
for n in [55,58,63,66]: note(3.73,0.55,HPS,n,56)                          # "góticas": acorde raro de clavecín
note(3.73,0.6,CHO,67,40);note(3.73,0.6,CHO,70,40);note(3.73,0.9,GLK,86,44)
offall(4.33,[PIZ,BSN,HPS,CHO])

# ======== 3 · "¡eso también se desarma!" (4.36–8.6): el tema, en menor ========
T=4.36;b=0.53
expr(T-0.02,[CHO,STR,ORG],100);note(T,0.12,DR,CRASH,62)
for t0,c,nb,k in [(T,'Gm',4,1),(T+4*b,'Cm',1.5,2)]:
    groove(t0,b,c,nb=nb,lvl=0.92,parts='hbkdsf');theme(t0,b,k,MAR,86,slots=int(nb*2));theme(t0,b,k,HPS,62,slots=int(nb*2));chord(t0,t0+nb*b,c,STR,34)
for j,q in enumerate(PIEZAS):                                              # una pieza, una nota
    for n in [[62,66],[66,69],[69,74]][j]: note(q,0.24,MAR,n+12,92)
    note(q,0.2,HPS,[74,78,81][j],70);note(q,0.2,BAS,[38,42,45][j],84);note(q,0.08,DR,KICK,80)
roll(7.92,8.2,DR,SNR,30,84,14,30)
for n in [55,59,62,67]: note(8.22,0.30,MR2,n,96);note(8.22,0.30,BRS,n,80)  # ¡embonan! (sol mayor)
note(8.22,0.3,BAS,43,94);note(8.22,0.1,DR,KICK,92);note(8.22,0.1,DR,CLAP,66)
for j,n in enumerate([79,83,86]): note(8.22+j*0.04,0.4,GLK,n,66)
offall(8.56,[STR,HPS,MAR,MR2,BAS,BSN,BRS,GLK])

# ======== 4 · Soledad (8.6–10.82) ========
T=8.62
for n in [31,43,55,58,62,67]: note(T,1.0,ORG,n,84)
ramp(T,T+0.02,ORG,11,110,110);ramp(T+0.2,T+0.9,ORG,11,110,30)
note(T,1.0,TIM,43,104);note(T,0.1,DR,CRASH,56)
chord(T+0.1,10.6,'Gm',CHO,46,up=12)
thera(9.17,9.98,74,70,54,96)
for j,(t,n) in enumerate([(9.02,55),(9.2,58),(9.38,62),(9.56,66),(9.74,69)]): note(t,0.3,HPS,n,48+j*2)   # la llave se acerca
offall(10.24,[CHO,THE]);
note(10.3,0.5,PIZ,79,70);note(10.3,0.3,GLK,91,46)                          # levanta la ceja
offall(10.78,[CHO,ORG,HPS])

# ======== 5 · "¡no, no! ¡solo el misterio!" (10.82–13.55) ========
for j,n in enumerate([62,61,60,59,58,57,56,55]): note(10.84+j*0.115,0.1,BSN,n-12,72-j*2);note(10.84+j*0.115,0.09,PIZ,n+12,66-j*2)
note(10.84,0.2,TIM,45,80)
offall(12.12,[BSN,PIZ])
for j,q in enumerate(DESP): note(q,1.0,GLK,[79,82,86,90,94][j],64+j*3);note(q,0.3,HPS,[67,70,74,78,82][j],58+j*3)   # cada accesorio sale flotando
ramp(12.16,12.17,CHO,11,50,50);ramp(12.17,12.8,CHO,11,50,118)
for n in [54,57,63,69]: note(12.16,1.3,CHO,n+12,58)
note(12.16,1.3,TRM,54,56);note(12.16,1.3,TRM,60,52);note(12.16,1.35,BAS,38,70)
thera(12.62,13.46,78,75,56,100)                                            # "el misterio"
offall(13.52,[CHO,TRM,THE,HPS,BAS,GLK])

# ======== 6 · PIEZA UNO: el contraste (13.55–20.58) ========
expr(13.5,[CHO,STR,ORG,TRM],100)
b=0.5275;T=13.55;note(T,0.1,DR,CRASH,60)
groove(T,b,'Gm',nb=4,lvl=0.8,parts='cbks');theme(T,b,1,MAR,70);chord(T,T+4*b,'Gm',STR,30)
note(13.62,0.3,GLK,79,58);note(14.64,0.3,GLK,82,54)                       # sale el 1 · su nombre
b=0.5133;T=15.66
for i,(c,nb) in enumerate([('Eb',2),('Cm',2),('D7',2)]):                   # el retrato: suave, de pasarela
    t0=T+i*2*b;chord(t0,t0+nb*b,c,STR,34);note(t0,b*1.6,BAS,ROOT[c],66);note(t0+b*1.5,b*0.45,BAS,ROOT[c]+7,54)
    for j in range(8): note(t0+j*b/4,b/4*0.9,HPS,(TRI_[c]+[TRI_[c][0]+12])[[0,1,2,3,2,1,2,3][j]],34+(8 if j%4==0 else 0))
    for j in range(4): note(t0+j*b/2,0.04,DR,MARA,32 if j%2==0 else 22)
    note(t0+b,0.06,DR,RIM,40)
arp(16.52,[74,77,79,82,86,89,91,94],0.09,GLK,38,58,0.5)                    # el maquillaje aparece de un lado al otro
note(17.32,0.7,GLK,86,62);note(18.06,0.7,GLK,90,62)                       # ojos · labios
offall(18.72,[STR,HPS,BAS])
for j,q in enumerate([18.94,19.44,19.94,20.36]):                           # las dos fotos caen a tiempo
    c=['Gm','Cm','D7','D7'][j]
    for n in MV[c]: note(q,0.3,MR2,n+12,84 if j<2 else 60);note(q,0.2,HPS,n+12,60 if j<2 else 46)
    note(q,0.4,BAS,ROOT[c],84);note(q,0.1,DR,KICK,86);note(q+0.25,0.07,DR,CLAP if j<2 else RIM,44)
    for i in range(4): note(q+i*0.125,0.04,DR,MARA,38 if i%2==0 else 24)
for sl,n,ln in THEME[2]: note(19.44+sl*0.125,0.125*ln*0.9,MAR,n,66)
offall(20.56,[MR2,HPS,MAR,BAS,STR])

# ======== 7 · PIEZA DOS: lo diferente (20.58–26.9) ========
b=0.535;T=20.58;note(T,0.1,DR,CRASH,56)
groove(T,b,'Gm',nb=4,lvl=0.8,parts='cbks');theme(T,b,1,MAR,70);chord(T,T+4*b,'Gm',STR,30)
note(20.62,0.3,GLK,79,58);note(21.64,0.3,GLK,82,54)
ig=t_igual();print('igual',ig)
q0=ig[0]-0.5                                                               # cosas iguales: la misma nota, una y otra vez
for i in range(16):
    t=22.735+i*0.125
    if t>24.68: break
    note(t,0.09,MAR,67,56 if i%4 else 66);note(t,0.05,DR,CHH,24+(8 if i%2==0 else 0))
for i in range(4):
    t=22.61+i*0.5
    if t<22.72: continue
    note(t,0.2,BAS,43,78);note(t,0.08,DR,KICK,74);note(t+0.25,0.1,BAS,43,60)
    for n in MV['Gm']: note(t,0.12,MR2,n+12,58)
for t in ig:
    note(t,0.12,PIZ,79,70)
offall(24.69,[MAR,MR2,BAS,STR])
chord(24.72,25.6,'Fo',CHO,36,up=12);ramp(24.72,24.73,TRM,11,40,40);ramp(24.73,25.55,TRM,11,40,112)   # se apaga la luz… ¿qué viene ahí?
for n in [54,60,63]: note(24.72,0.86,TRM,n,56)
for j in range(8): note(24.75+j*0.105,0.09,PIZ,[54,57,60,63,66,69,72,75][j],40+j*4)
offall(25.62,[TRM,CHO,PIZ])
for n in [43,55,58,62,67]: note(25.72,0.95,ORG,n,66)                       # "la distinta": llega la gótica
ramp(25.70,25.71,ORG,11,105,105)
arp(25.74,[67,70,74,79,82,86],0.055,HPS,66,78,0.7);note(25.72,1.0,BAS,31,84);note(25.72,0.1,DR,CRASH,50)
thera(25.95,26.8,79,86,46,90)
note(26.42,0.1,PIZ,91,54)
offall(26.86,[ORG,HPS,BAS,THE])

# ======== 8 · PIEZA TRES: la personalidad (26.9–34.6): la multitud marcha, ella va a su paso ========
expr(26.88,[STR,CHO,ORG,TRM],100)
b=5.05/12;T=26.9;note(T,0.1,DR,CRASH,58)
H=['Gm','Gm','Gm','Gm','Cm','Cm','D7','D7','Gm','Gm','Eb','D7']
for i,c in enumerate(H):
    t0=T+i*b
    note(t0,b*0.5,BAS,ROOT[c]+(0 if i%2==0 else (-5 if ROOT[c]>40 else 7)),82);note(t0,0.08,DR,KICK,76 if i%2==0 else 58)
    note(t0,b*0.4,BSN,ROOT[c]+12+(0 if i%2==0 else 7),50)
    for n in MV[c]: note(t0+b/2,b*0.3,HPS,n+12,46);note(t0+b/2,b*0.3,MR2,n,50)      # marchita gótica: um-pa um-pa
    note(t0+b/2,0.05,DR,SNR,34);note(t0+b*0.75,0.04,DR,SNR,22)
theme(T,b*1.0,1,MAR,74);theme(T+4*b,b,2,MAR,72,slots=4);theme(T+6*b,b,3,MAR,72,slots=4);theme(T+8*b,b,1,MAR,70,slots=4)
note(26.97,0.3,GLK,79,58);note(28.05,0.3,GLK,82,54)
for j,q in enumerate(TABLILLAS): note(q,0.14,GLK,[74,77,79,82,86][j],58+j*4)   # cinco estudios, cinco notas
arp(T_HOM,[74,79,82],0.05,GLK,62,70,0.6);arp(T_MUJ,[75,79,84],0.05,GLK,66,74,0.6)   # corazones
chord(T,T+4*b,'Gm',STR,28);chord(T+4*b,T+6*b,'Cm',STR,30);chord(T+6*b,T+8*b,'D7',STR,32);chord(T+8*b,T+10*b,'Gm',STR,34);chord(T+10*b,31.95,'Eb',STR,36)
offall(31.94,[STR,HPS,MR2,MAR,BSN,BAS])
b=2.65/6;T=31.95                                                           # desde arriba: todos suben, ella baja
for i in range(4):
    c=['Cm','Cm','D7','D7'][i];t0=T+i*b
    note(t0,b*0.5,BAS,[48,46,45,42][i],82);note(t0,0.08,DR,KICK,72);note(t0+b/2,0.05,DR,SNR,34)
    for n in MV[c]: note(t0+b/2,b*0.3,HPS,n+12,46)
    chord(t0,t0+b,c,STR,32+i*3)
for j,n in enumerate([60,62,63,65,67,69,70,72]): note(32.3+j*0.09,0.09,PIZ,n+12,46+j*2)             # flechas blancas: escala que sube
for j,n in enumerate([91,90,86,82,79,78,74,70,67]): note(33.02+j*0.075,0.12,HPS,n,72-j)              # flecha morada: escala que baja
note(33.02,0.5,ORG,55,50);note(33.02,0.5,ORG,62,50)
offall(33.90,[STR,PIZ,ORG])
for j,n in enumerate([67,71,74]): note(33.95+j*0.08,0.2,MAR,n+12,88);note(33.95+j*0.08,0.2,GLK,n+12,64)     # ¡las tres piezas completas!
for n in [55,59,62,67]: note(34.19,0.36,MR2,n,92);note(34.19,0.34,BRS,n,74)
note(34.19,0.36,BAS,43,92);note(34.19,0.1,DR,KICK,88);note(34.19,0.1,DR,CLAP,60);note(34.19,0.6,GLK,91,66)
offall(34.57,[MAR,MR2,BRS,BAS,HPS,GLK])

# ======== 9 · "¿y siempre están tristes?" (34.6–37.05): violín triste… que se calla de golpe ========
EV.append((34.6,0.3,('pc',STR,40)))                                         # violín solo
expr(34.62,[STR],118)
for t,d,n,v in [(34.85,0.42,74,74),(35.27,0.21,75,70),(35.48,0.42,74,72),(35.9,0.42,72,70),(36.32,0.21,70,68),(36.53,0.37,69,70)]:
    note(t,d*1.02,STR,n,v);cc(t,STR,1,0);ramp(t+0.08,t+d*0.8,STR,1,0,80,5)
chord(34.85,35.9,'Gm',CHO,34);chord(35.9,36.9,'Fo',CHO,36)
note(34.85,0.9,BSN,43,44);note(35.9,0.9,BSN,42,44)
offall(36.915,[STR,CHO,BSN])                                               # se abre la sombrilla: fin del drama
EV.append((37.2,0.3,('pc',STR,48)));cc(37.2,STR,1,0)

# ======== 10 · "el negro combina con todo" (37.7–40.1): pasarela ========
b=0.36;expr(37.7,[STR,CHO,ORG,TRM],100)
for i,(n,v) in enumerate([(43,84),(43,60),(46,72),(48,76)]): note(37.80+i*0.125,0.11,BAS,n,v)
note(37.80,0.06,DR,KICK,70);note(38.05,0.06,DR,CLAP,40)
for j,(q,c) in enumerate(zip(POP,['Gm','Bb','Ab','G'])):                   # cada color, un acorde nuevo
    e=(POP+[40.0])[j+1]-q
    for n in PADV[c]: note(q,min(0.3,e*0.8),HPS,n+12,74);note(q,min(0.3,e*0.8),MR2,n,84);note(q,0.2,BRS,n,60)
    note(q,e*0.8,BAS,ROOT[c],92);note(q,0.1,DR,KICK,94);note(q,0.1,DR,CLAP,58);note(q,0.3,GLK,PADV[c][3]+[12,14,16,24][j],58)
    if e>0.3: note(q+e*0.5,0.05,DR,RIM,44)
for j,n in enumerate([79,83,86,91]): note(39.42+j*0.06,0.5,GLK,n,60)
note(39.38,0.6,STR,67,60);note(39.38,0.6,STR,71,60)
offall(40.07,[HPS,MR2,BRS,BAS,STR,GLK])

# ======== 11 · respeto (40.1–45.86) ========
T=40.12;b=0.3275                                                           # la tarjeta del origen: un guiño al rock oscuro de finales de los 70 (línea original)
EV.append((T-0.02,0.3,('pc',BAS,33)))
for i in range(14):
    t=T+i*b/2*1.0
    if t>42.4: break
    note(t,b/2*0.85,BAS,[43,43,43,50,43,43,46,45,43,43,43,50,48,46][i],70+(10 if i%4==0 else 0))
for i in range(7):
    t=T+i*b
    note(t,0.08,DR,KICK if i%2==0 else SNR,62 if i%2==0 else 44);note(t,0.05,DR,CHH,30);note(t+b/2,0.05,DR,CHH,22)
for j,(t,n) in enumerate([(40.45,74),(40.78,79),(41.1,77),(41.43,74),(41.76,70),(42.09,72)]): note(t,0.32,HPS,n,40)
chord(T,42.4,'Gm',CHO,26)
offall(42.44,[BAS,HPS,CHO]);EV.append((42.46,0.3,('pc',BAS,32)))
for n in [42,48,54]: note(43.33,0.45,ORG,n+12,66)                          # ¡eso no!
note(43.33,0.5,TIM,42,96);note(43.33,0.3,BRS,54,70);note(43.33,0.3,BRS,60,70)
offall(43.9,[ORG,BRS])
for q,c,d in [(44.17,'Eb',0.7),(44.9,'G',0.92)]:                           # PRIMERO, RESPETO: de menor a mayor
    chord(q,q+d,c,STR,58);chord(q,q+d,c,CHO,40,up=12);note(q,d,BAS,ROOT[c],82);note(q,0.6,TIM,ROOT[c],72)
    for n in PADV[c]: note(q,d*0.9,BRS,n,54);note(q,0.4,MR2,n,70)
note(44.95,0.6,GLK,83,50);note(45.05,0.6,GLK,86,50)
offall(45.84,[STR,CHO,BAS,BRS,MR2,GLK])

# ======== 12 · "le falta algo, Don Chepe…" (45.86–48.06) ========
seq=[43,50,46,50,42,48,45,48];t=45.95;i=0
while t<47.0:
    note(t,0.12,PIZ,seq[i%8]+12,58+(8 if i%4==0 else 0));note(t,0.14,BSN,seq[i%8],44);i+=1;t+=0.175
thera(46.1,47.0,70,75,42,90)                                               # lo escanea
offall(47.04,[THE,BSN,PIZ])
arp(47.05,[55,58,62,66,67,70,74,78,79],0.05,HPS,50,74,0.25)               # sube la varita
roll(47.5,48.04,TIM,38,34,108,14,32);roll(47.5,48.04,DR,SNR,16,78,16,34)
ramp(47.45,47.46,TRM,11,40,40);ramp(47.46,48.04,TRM,11,40,122)
for n in [50,54,57,60]: note(47.46,0.58,TRM,n,70)
offall(48.05,[TRM,TIM,HPS])

# ======== 13 · ¡PUF! Don Chepe gótico (48.06–49.72) ========
T=48.06;expr(T-0.01,[ORG,CHO,STR],122)
hit(T,'Gm',118,brs=96,crash=118,d=0.6)
for n in [31,43,55,58,62,67,70,74,79]: note(T,0.62,ORG,n,110)
chord(T,T+1.6,'Gm',CHO,70,up=12)
for j,n in enumerate([62,63,65,66,67,69,70,72,74,75,77,78]): note(48.62+j*0.047,0.06,ORG,n,92);note(48.62+j*0.047,0.06,HPS,n+12,70)   # el medidor sube
for n in [43,55,58,62,67,70,74,79]: note(49.2,0.42,ORG,n,112)             # ¡100 %!
for n in PADV['Gm']: note(49.2,0.4,HIT,n,100);note(49.2,0.4,BRS,n,88)
note(49.2,0.4,BAS,31,100);note(49.2,0.8,TIM,43,112);note(49.2,0.1,DR,CRASH,96)
for j in range(6): note(49.26+j*0.075,0.05,PIZ,[86,87][j%2],60)           # aletea el bigote
offall(49.70,[ORG,CHO,HIT,BRS,BAS,PIZ,STR])

# ======== 14 · la risa y la pregunta (49.72–55) ========
for j,q in enumerate(JA): note(q,0.1,MAR,[79,82,86][j],72);note(q,0.1,BSN,[55,58,62][j],52)
T=50.62;b=(53.6-T)/6;expr(T-0.02,[STR,CHO,ORG],100)
for t0,c,nb,k in [(T,'Gm',4,1),(T+4*b,'D7',2,4)]:
    groove(t0,b,c,nb=nb,lvl=0.95,parts='cbkdsf');theme(t0,b,k,MAR,86,slots=int(nb*2));theme(t0,b,k,HPS,60,slots=int(nb*2));chord(t0,t0+nb*b,c,STR,32)
note(51.87,0.25,GLK,86,66);note(52.45,0.25,GLK,79,66)                      # SÍ · NO
offall(53.58,[MAR,HPS,MR2,BAS,STR,BSN])
arp(53.6,[74,75,78,79,82,84,86,87,90,91],0.045,PIZ,56,70,0.08)            # el bigote sale volando…
for j,n in enumerate([91,90,87,86,84,82,79]): note(54.05+j*0.052,0.09,HPS,n,56-j*2)
thera(53.72,54.4,86,79,44,110)
for n in [55,59,62,67]: note(T_POSA,0.40,MR2,n,72);note(T_POSA,0.5,STR,n,46)   # …y Soledad sonríe: sol MAYOR
for j,n in enumerate([79,83,86,91]): note(T_POSA+j*0.035,0.5,GLK,n,64)
note(T_POSA,0.4,BAS,43,70)
offall(54.80,[STR,BAS]);roll(54.72,54.98,TIM,43,40,90,16,26)

# ---------- escribir MIDI ----------
mid=mido.MidiFile(type=0,ticks_per_beat=960);tr=mido.MidiTrack();mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo',tempo=500000,time=0))
for ch,p in PROG.items(): tr.append(mido.Message('program_change',channel=ch,program=p,time=0))
for ch in range(16):
    for c_,v_ in ((7,VOL.get(ch,100)),(91,REV.get(ch,40)),(93,8),(11,127)): tr.append(mido.Message('control_change',channel=ch,control=c_,value=v_,time=0))
evs=sorted(EV,key=lambda e:(int(round(e[0]*TPS)),e[1]));last=0
for t,p,e in evs:
    tk=max(0,int(round(t*TPS)));dt=tk-last;last=tk
    if e[0]=='on': tr.append(mido.Message('note_on',channel=e[1],note=e[2],velocity=e[3],time=dt))
    elif e[0]=='off': tr.append(mido.Message('note_off',channel=e[1],note=e[2],velocity=0,time=dt))
    elif e[0]=='pc': tr.append(mido.Message('program_change',channel=e[1],program=e[2],time=dt))
    elif e[0]=='pb': tr.append(mido.Message('pitchwheel',channel=e[1],pitch=e[2],time=dt))
    else: tr.append(mido.Message('control_change',channel=e[1],control=e[2],value=e[3],time=dt))
tr.append(mido.MetaMessage('end_of_track',time=int(1.0*TPS)));mid.save(OUT)
print('partitura',sum(1 for e in evs if e[2][0]=='on'),'notas, termina en',round(max(e[0] for e in evs),2))
