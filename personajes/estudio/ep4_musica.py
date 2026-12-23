# Música alegre de la prueba (11.6 s): el tema de la serie con ukelele, marimba, silbido y palmas. Las "voces" de prueba son una trompeta (Lupe) y un trombón (Don Chepe).
# uso: python3 personajes/estudio/ep4_musica.py <banda.mid> <voces.mid>   (luego fluidsynth los convierte en banda.wav con -g 0.5 y voces.wav con -g 0.6)
import mido,sys,math
BANDA,VOCES=sys.argv[1:3];TPS=1920
class Pista:
    def __init__(s,prog,vol,rev,pan): s.E=[];s.prog=prog;s.vol=vol;s.rev=rev;s.pan=pan
    def n(s,t,d,ch,n,v):
        if d>0.005 and t>=0: s.E.append((t,1,('on',ch,int(n),max(1,min(127,int(v))))));s.E.append((t+d,0,('off',ch,int(n))))
    def cc(s,t,ch,c,v): s.E.append((max(0,t),0.5,('cc',ch,c,max(0,min(127,int(round(v)))))))
    def pb(s,t,ch,st): s.E.append((max(0,t),0.4,('pb',ch,int(max(-8191,min(8191,st/12*8191))))))
    def guarda(s,f):
        for ch in s.prog: s.cc(0,ch,7,s.vol[ch]);s.cc(0,ch,91,s.rev[ch]);s.cc(0,ch,10,s.pan[ch]);s.cc(0,ch,11,115)
        mid=mido.MidiFile(ticks_per_beat=TPS);tr=mido.MidiTrack();mid.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000,time=0));K=TPS*2
        for ch,p in s.prog.items():
            tr.append(mido.Message('program_change',channel=ch,program=p,time=0))
            for c,v in ((101,0),(100,0),(6,12),(38,0)): tr.append(mido.Message('control_change',channel=ch,control=c,value=v,time=0))
        last=0
        for t,_,e in sorted(s.E,key=lambda x:(x[0],x[1])):
            tk=int(round(t*K));dt=tk-last;last=tk
            if e[0]=='on': m=mido.Message('note_on',channel=e[1],note=e[2],velocity=e[3],time=dt)
            elif e[0]=='off': m=mido.Message('note_off',channel=e[1],note=e[2],velocity=0,time=dt)
            elif e[0]=='cc': m=mido.Message('control_change',channel=e[1],control=e[2],value=e[3],time=dt)
            else: m=mido.Message('pitchwheel',channel=e[1],pitch=e[2],time=dt)
            tr.append(m)
        tr.append(mido.MetaMessage('end_of_track',time=K));mid.save(f);print(f.split('/')[-1],len(s.E),'eventos')
UKE,MAR,SIL,PIZ,BAS,GLK,ACO,TBL,DR=0,1,2,3,4,5,6,7,9
M=Pista({UKE:24,MAR:12,SIL:78,PIZ:45,BAS:32,GLK:9,ACO:21,TBL:13,DR:0},
  {UKE:112,MAR:112,SIL:58,PIZ:104,BAS:116,GLK:74,ACO:62,TBL:84,DR:104},{UKE:34,MAR:40,SIL:60,PIZ:38,BAS:10,GLK:62,ACO:40,TBL:36,DR:22},{UKE:48,MAR:80,SIL:66,PIZ:54,BAS:64,GLK:86,ACO:40,TBL:74,DR:64})
AC={'G':[62,67,71,74],'C':[60,64,67,72],'D7':[62,66,69,72],'Em':[64,67,71,76],'Am':[60,64,69,72],'G6':[62,67,71,76]}
def rasgueo(t,ac,d,v,arriba=False,sep=0.011):
    N=AC[ac];N=N[::-1] if arriba else N
    for i,n in enumerate(N): M.n(t+i*sep,d,UKE,n+(0 if not arriba else 0),v-(6*i if arriba else 3*(3-i)))
def compas(t0,b,acordes,sw=0.56,v=86):
    for i,a in enumerate(acordes):
        t=t0+i*b;rasgueo(t,a,b*0.42,v if i%2==0 else v-12);rasgueo(t+b*sw,a,b*0.26,v-22,True,0.008)
def bajo(t0,b,N,v=100):
    for i,n in enumerate(N): M.n(t0+i*b,b*0.62,BAS,n,v if i%2==0 else v-10);M.n(t0+i*b,b*0.30,PIZ,n+12,52)
def palmas(t0,b,k,v=80):
    for i in range(k):
        t=t0+i*b
        if i%2: M.n(t,0.06,DR,39,v);M.n(t+0.006,0.06,DR,39,v-26)
        else: M.n(t,0.06,DR,36,78)
        for j,w in ((0,44),(0.56,30)): M.n(t+j*b,0.05,DR,82,w);M.n(t+j*b,0.05,DR,54,w-16)
# --- A · el reto (6 tiempos): ukelele feliz y el tema en marimba con silbido
b=3.25/6;s=b/2
compas(0,b,['G','G','C','G','D7','D7']);bajo(0,b,[43,50,48,47,50,42]);palmas(0,b,6)
for sl,n,ln in [(0,74,2),(2,71,1),(3,74,1),(4,76,1),(5,74,1),(6,71,2)]:
    t=sl*s+(0.06*b if sl%2 else 0);M.n(t,ln*s*0.8,MAR,n,96 if sl==0 else 86);M.n(t,ln*s*0.92,SIL,n+12,60);M.n(t,ln*s*0.6,GLK,n+12,52)
for i,n in enumerate([62,66,69,72]): M.n(4*b+i*s*0.5,0.12,MAR,n+12,74+6*i)
M.n(5*b,0.14,MAR,86,100);M.n(5*b,0.14,GLK,86,62);M.n(5*b+s*1.12,0.14,MAR,83,92);M.n(5*b+s*1.12,0.14,GLK,83,56);M.n(5*b,0.05,DR,76,74);M.n(5*b+s*1.12,0.05,DR,77,70)
# --- B · don Chepe, muy confiado: pasitos de puntillas, palmitas y silencio
t=3.25
for dt,n,v in [(0,43,102),(0.27,47,84),(0.54,50,96),(0.80,52,84)]: M.n(t+dt,0.14,PIZ,n+12,v);M.n(t+dt,0.14,BAS,n,v-6);M.n(t+dt+0.135,0.05,DR,76,40)
rasgueo(t,'G',0.12,84);rasgueo(t+0.54,'C',0.12,74)
# --- el bostezo: el ukelele se derrite y baja de tono, y todo se vuelve lento y chistoso
rasgueo(4.34,'G6',1.9,70,False,0.035)
for i in range(70):
    tt=4.40+i*0.026;M.pb(tt,UKE,-3.2*(i/69)**1.5);M.cc(tt,UKE,11,115-70*(i/69))
M.pb(6.75,UKE,0);M.cc(6.75,UKE,11,115)
for i,(tt,n) in enumerate([(4.38,55),(4.78,59),(5.24,62)]): M.n(tt,0.30,MAR,n,62-6*i);M.n(tt,0.30,PIZ,n,50-6*i)
for i,n in enumerate([79,83,86,91]): M.n(5.55+i*0.05,0.4,GLK,n,84)
for i,n in enumerate([83,79,76,74,71,67,64,62]): M.n(6.02+i*0.105,0.16,MAR,n,72-4*i)
for i,(dt,q) in enumerate([(0,76),(0.11,76),(0.21,77)]): M.n(6.86+dt,0.05,DR,q,54+8*i)
M.n(7.08,0.05,DR,39,64)
# --- C · ¡perdió!: el tema otra vez, más rápido y con palmas (4 tiempos)
t=7.20;b=1.78/4;s=b/2
compas(t,b,['G','Em','C','D7'],v=92);bajo(t,b,[43,52,48,50],104);palmas(t,b,4,88);M.n(t,0.4,DR,55,44)
for i,(dt,n) in enumerate([(0,86),(0.56,83),(1,86),(1.56,88),(2,86),(2.56,83),(3,81),(3.56,78)]): M.n(t+dt*b,b*0.34,MAR,n-12,88 if i%2==0 else 76);M.n(t+dt*b,b*0.30,TBL,n,46)
# --- D · Canelo: dos notas curiosas, arpegio tierno y remate
t=8.98
M.n(t+0.04,0.12,PIZ,67,88);M.n(t+0.04,0.12,MAR,67,70);M.n(t+0.30,0.12,PIZ,71,82);M.n(t+0.30,0.12,MAR,71,66)
for i,n in enumerate([55,62,67,71,74,71,67,62]): M.n(9.72+i*0.145,0.42,UKE,n+(0),58+2*(i%4));
M.n(9.72,0.5,BAS,43,72);M.n(10.30,0.5,BAS,50,64)
for i,n in enumerate([83,86,91,95]): M.n(10.45+i*0.05,0.4,GLK,n,84)
for i,(tt,a,n) in enumerate([(10.88,'D7',78),(11.12,'D7',81),(11.34,'G',83)]):
    rasgueo(tt,a,0.10 if i<2 else 0.30,88+5*i);M.n(tt,0.10,MAR,n,92+6*i);M.n(tt,0.12,GLK,n,62);M.n(tt,0.12 if i<2 else 0.3,BAS,[50,50,43][i],100);M.n(tt,0.05,DR,39,72+8*i);M.n(tt,0.05,DR,36,80)
M.guarda(BANDA)
# --- voces de prueba: instrumentos que "hablan" (nadie mueve la boca en silencio)
LU,CH=0,1
V=Pista({LU:59,CH:57},{LU:112,CH:104},{LU:20,CH:24},{LU:72,CH:52})
def silaba(ch,a,b,n,n2,v):
    for i in range(9): V.pb(a+(b-a)*i/8,ch,(n2-n)*(i/8)**1.4+(-0.7*(1-i/2.2) if i<2.2 else 0))
    V.n(a+0.004,(b-a)*0.90,ch,n,v)
S=[]
for a,b,n,n2,v in [(.35,.50,71,71,88),(.50,.67,74,74,104),(.67,.86,71,71,88),(.86,.94,69,69,80),(.94,1.07,71,71,88),(1.07,1.21,72,72,88),(1.21,1.38,74,74,100),(1.38,1.49,71,71,86),(1.49,1.60,69,69,84),(1.60,1.74,71,71,94),(1.74,1.87,74,74,92),(1.87,2.04,76,77,96),(2.14,2.38,79,78,112),(2.40,2.56,74,74,96),(2.56,2.73,76,76,98),(2.73,3.04,71,69,108),
                   (7.38,7.57,76,76,90),(7.58,7.78,79,79,96),(7.79,8.04,74,73,84),(8.18,8.36,76,76,88),(8.38,8.55,74,74,84),(8.56,8.92,81,78,100)]: silaba(LU,a,b,n,n2,v);S.append(('L',a,b))
for a,b,n,n2,v in [(3.42,3.65,55,59,108),(3.66,3.81,52,52,92),(3.82,4.02,57,57,106),(4.02,4.18,55,54,86)]: silaba(CH,a,b,n,n2,v);S.append(('C',a,b))
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(max(0,min(1,(x-a)/(b-a))))
t0,d=4.15,3.15;t1=t0+d*0.86
for i in range(121):
    t=t0+0.12+(t1-t0-0.12)*i/120;u=(t-t0)/d;V.pb(t,CH,9*ss(.03,.42,u)-16*ss(.56,.86,u)+0.28*math.sin(t*33)*ss(.32,.45,u)*(1-ss(.6,.7,u)));V.cc(t,CH,11,26+66*ss(.02,.40,u)*(1-ss(.66,.88,u)))
V.n(t0+0.14,t1-t0-0.14,CH,50,96);V.cc(t1+.05,CH,11,115);V.pb(t1+.05,CH,0)
V.guarda(VOCES)
