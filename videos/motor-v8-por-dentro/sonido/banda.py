# Herramientas de la música: escribe notas, las guarda en .mid y las convierte en sonido con fluidsynth (gratis).
import mido,random,subprocess,os,numpy as np
SR=48000;TPS=1920
BAJO,LIMPIA,MUTE,ROCK,ORG,PAD,CAMP,CUER,TROMB,DR=0,1,2,3,4,5,6,7,8,9
MAR,PIZ,TUBA,VIB,EP,ARPA=10,11,12,13,14,15   # marimba, cuerdas con el dedo, tuba, vibráfono, piano eléctrico, arpa
#      programa, volumen, eco, lado
I={BAJO:(34,116,8,64),LIMPIA:(27,96,34,44),MUTE:(28,104,22,84),ROCK:(29,84,30,76),ORG:(18,78,36,50),PAD:(89,84,70,64),CAMP:(9,84,70,80),CUER:(48,84,60,56),TROMB:(61,92,30,72),DR:(16,112,20,64),
   MAR:(12,92,40,78),PIZ:(45,96,36,54),TUBA:(58,104,22,60),VIB:(11,86,60,46),EP:(4,88,44,58),ARPA:(46,92,70,70)}
GRUPO={'ritmo':(DR,BAJO,TUBA),'armonia':(LIMPIA,MUTE,ROCK,ORG,PAD,CUER,EP),'melodia':(CAMP,TROMB,MAR,PIZ,VIB,ARPA)}
class Banda:
    def __init__(s,dur,semilla=5): s.D=dur;s.E=[];s.az=random.Random(semilla)
    def n(s,t,d,ch,k,v,h=True):
        if h: t+=s.az.uniform(-.004,.005);v+=s.az.uniform(-4,4)
        if d>.005 and 0<=t<s.D: d=min(d,s.D-t);s.E.append((t,1,ch,('on',int(k),max(1,min(127,int(v))))));s.E.append((t+d,0,ch,('off',int(k))))
    def g(s,t,k,v,h=True): s.n(t,.07,DR,k,v,h)
    def cc(s,t,ch,c,v): s.E.append((max(0,t),.5,ch,('cc',c,max(0,min(127,int(round(v)))))))
    def pb(s,t,ch,st): s.E.append((max(0,t),.4,ch,('pb',int(max(-8191,min(8191,st/12*8191))))))
    def ac(s,t,d,ch,N,v,sep=0.0): [s.n(t+i*sep,d,ch,k,v-2*i,False) for i,k in enumerate(N)]
    def guarda(s,sale):
        os.makedirs(sale,exist_ok=True);K=TPS*2
        for nom,chs in GRUPO.items():
            m=mido.MidiFile(ticks_per_beat=TPS);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000,time=0));last=0
            for ch in chs:
                p,vol,rev,pan=I[ch];tr.append(mido.Message('program_change',channel=ch,program=p,time=0))
                for c,v in ((101,0),(100,0),(6,12),(38,0),(7,vol),(91,rev),(10,pan),(11,115)): tr.append(mido.Message('control_change',channel=ch,control=c,value=v,time=0))
            for q,_,ch,e in sorted((e for e in s.E if e[2] in chs),key=lambda x:(x[0],x[1])):
                tk=int(round(q*K));dt=tk-last;last=tk
                tr.append(mido.Message('note_on',channel=ch,note=e[1],velocity=e[2],time=dt) if e[0]=='on' else mido.Message('note_off',channel=ch,note=e[1],velocity=0,time=dt) if e[0]=='off' else mido.Message('control_change',channel=ch,control=e[1],value=e[2],time=dt) if e[0]=='cc' else mido.Message('pitchwheel',channel=ch,pitch=e[1],time=dt))
            tr.append(mido.MetaMessage('end_of_track',time=K));m.save(f'{sale}/{nom}.mid')
    def suena(s,sale):
        """los tres grupos ya hechos sonido: {nombre:(N,2)}"""
        s.guarda(sale);N=int(round(s.D*SR));R={}
        P=[(n,subprocess.Popen(['fluidsynth','-q','-ni','-g','0.5','-r',str(SR),'-F',f'{sale}/{n}.wav','-T','wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{sale}/{n}.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)) for n in GRUPO]
        for n,p in P:
            assert p.wait()==0,n;a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'{sale}/{n}.wav','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64);R[n]=np.pad(a,((0,max(0,N-len(a))),(0,0)))[:N]
        return R
# el ritmo de verdad de un V8: de qué lado explota cada vez (1-8-4-3-6-5-7-2 → izquierda, derecha, derecha, izquierda, derecha, izquierda, izquierda, derecha)
LADO=[c%2 for c in (1,8,4,3,6,5,7,2)]
def bateria_v8(b,t,medio,v=100,fuerte=True):
    """la batería copia al motor: lado izquierdo = bombo, lado derecho = tarola"""
    for i,iz in enumerate(LADO):
        q=t+i*medio
        if iz: b.g(q,36,v+8);b.g(q,41 if fuerte else 45,v-22)
        else: b.g(q,38,v-2);b.g(q,37,v-34)
        b.g(q,42,56 if i%2 else 72)
