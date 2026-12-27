# Acomoda las voces en el tiempo y de ahí salen TODOS los tiempos del video (escenas, palabras, golpes de la música).
# uso: python3 -B sonido/armar.py <carpeta con palabras.json y las frases T1.wav… de Tavo> <carpeta de trabajo> [segundos en total] [velocidad de Tavo]
#   palabras.json = {"T1":[["Este",0.09,0.36],…],…} (cada palabra con su inicio y su fin dentro de su archivo)
# deja: js/tiempos.js (lo leen el dibujo y el sonido) y <carpeta de trabajo>/voz_chepe.wav, voz_tavo.wav
import sys,json,subprocess,os,numpy as np
SR=48000;TV,W=sys.argv[1:3];TOTAL=float(sys.argv[3]) if len(sys.argv)>3 else 55.0;VEL=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
V=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(W,exist_ok=True)
# ---------- escenas, en pulsos de la música ----------
ESC=[('gancho',11),('dentro',5),('ocho',6),('uve',6),('chispa',12),('ciguenal',10),('pasos',14),('juntos',10),('turnos',12),('vuelta',10),('porque',4),('aceite',8),('agua',8),('elefante',10),('remate',9),('armar',5)]
NP=sum(n for _,n in ESC);B=TOTAL/NP;S={};q=0
for k,n in ESC: S[k]=q*B;q+=n
# ---------- frases de Don Chepe que ya estaban grabadas en otros episodios (sonido/voz/D1.flac…): cuánto duran y sus palabras ----------
CH={
 'D1':(1.862,[('¡Vamos',0,0.4),('a',0.42,0.56),('verlo',0.58,0.8),('por',0.82,0.96),('dentro!',0.98,1.65)]),
 'D2':(4.72,[('La',0,0.14),('bujía',0.16,0.54),('da',0.56,0.72),('una',0.74,0.88),('chispa,',0.9,1.52),('la',1.8,1.9),('gasolina',1.92,2.32),('explota',2.34,2.88),('y',2.94,3.2),('empuja',3.3,3.74),('el',3.78,3.86),('pistón.',3.88,4.5)]),
 'D3':(4.015,[('Así',0.08,0.32),('gira',0.34,0.66),('el',0.68,0.74),('cigüeñal.',0.76,1.44),('¡Más',1.64,1.92),('de',1.96,2.14),('tres',2.16,2.38),('mil',2.42,2.74),('vueltas',2.78,3.18),('por',3.2,3.32),('minuto!',3.34,3.9)]),
 'D4':(1.4,[('¡No!',0,0.52),('¡No!',0.76,1.24)]),
 'D5':(1.64,[('…para',0.04,0.38),('que',0.42,0.56),('nada',0.58,0.86),('reviente.',0.88,1.46)]),
 'D6':(0.655,[('¡Uy…!',0,0.6)]),
 'D7':(1.645,[('¡Y',0,0.22),('a',0.24,0.33),('armarla',0.34,0.8),('otra',0.82,0.97),('vez!',0.98,1.4)])}
# ---------- cómo se escriben las palabras de Tavo en los subtítulos (el número = cuántas palabras dichas junta) ----------
from frases import TX
PA=json.load(open(TV+'/palabras.json'));TA={}
for k,s in TX.items():
    L=[];i=0
    for w in s.split():
        w,_,n=w.partition('|');n=int(n or 1);L.append((w,PA[k][i][1],PA[k][i+n-1][2]));i+=n
    assert i==len(PA[k]),(k,i,len(PA[k]));TA[k]=L
# ---------- dónde va cada pedacito: (frase, primera palabra, última palabra, escena, pulso dentro de la escena, cuántos pulsos puede durar) ----------
PON=[('T1',0,99,'gancho',.30),('D1',0,99,'dentro',.0),('T2',0,1,'ocho',.35),('T2',2,4,'ocho',3.4),('T2',5,6,'uve',.05),('T2',7,99,'uve',2.0),('D2',0,99,'chispa',.2),('D3',0,99,'ciguenal',.25),
 ('T3',0,5,'pasos',.35),('T3',6,6,'pasos',6),('T3',7,7,'pasos',8),('T3',8,8,'pasos',10),('T3',9,99,'pasos',12),('T4',0,99,'juntos',.3),('D4',0,99,'juntos',6.45),
 ('T5',0,2,'turnos',.25)]+[('T5',3+i,3+i,'turnos',4+i,.97) for i in range(8)]+[('T6',0,3,'vuelta',.25),('T6',4,99,'vuelta',4.0),('T7',0,5,'porque',.25),('T7',6,15,'aceite',.25),('T7',16,99,'agua',.2),('D5',0,99,'agua',4.1),
 ('T8',0,6,'elefante',.25),('T8',7,99,'elefante',6.0),('T9',0,1,'remate',.12),('T9',2,99,'remate',3.3),('D6',0,99,'remate',7.35),('D7',0,99,'armar',.15)]
def ff(f,at=1.0):
    a=['ffmpeg','-nostdin','-v','error','-i',f]+(['-af',f'atempo={at}'] if abs(at-1)>1e-3 else [])+['-f','f32le','-ac','1','-ar',str(SR),'-'];return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).astype(float)
def tempo(x,k): return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={k}','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float).copy()   # más rápido sin cambiar el tono
N=int(round(TOTAL*SR));PI={'chepe':np.zeros(N),'tavo':np.zeros(N)};LI=[];cache={}
for z,(f,i0,i1,esc,p,*cabe) in enumerate(PON):
    sig_=PON[z+1] if z+1<len(PON) else None;cupo=(S[sig_[3]]+sig_[4]*B if sig_ else TOTAL)-(S[esc]+p*B)-(.05 if not cabe else 0);cupo=min(cupo,cabe[0]*B) if cabe else cupo   # segundos libres antes de la frase que sigue
    q='chepe' if f[0]=='D' else 'tavo'
    if q=='chepe': a1,ws=CH[f];a0=0;at=1.0;src=f'{V}/sonido/voz/{f}.flac';ws=ws[i0:i1+1]
    else:
        at=VEL;src=f'{TV}/{f}.wav';todas=[(w,a/at,b/at) for w,a,b in TA[f]];ws=todas[i0:i1+1];ini=todas[i0-1][2] if i0 else -9;sig=todas[i1+1][1] if i1+1<len(todas) else 1e9
        a0=max(ws[0][1]-min(.07,max(0,(ws[0][1]-ini)/2)),0);a1=ws[-1][2]+min(.16,max(.01,(sig-ws[-1][2])/2))
    if (src,at) not in cache: cache[src,at]=ff(src,at)
    x=cache[src,at][int(a0*SR):int(a1*SR)].copy();sobra=ws[-1][2]-ws[0][1]-cupo;w_,u,v=ws[-1]
    if q=='tavo' and sobra>0 and v-u>.55: # la última palabra viene estirada («cuatrooo…»): se acorta solo esa, y lo demás queda como se dijo
        c=min(sobra+.002,v-u-.5);k=(v-u)/(v-u-c);i,j=int((u-a0)*SR),int((v-a0)*SR);y=tempo(x[i:j],k);m=int(.004*SR);r=np.linspace(0,1,m);print(f'{f} «{w_}»: {v-u:.2f} → {v-u-c:.2f} s')
        y[:m]=y[:m]*r+x[i:i+m]*(1-r);x=np.concatenate([x[:i],y,x[j:]]);ws=ws[:-1]+[(w_,u,u+len(y)/SR)]
    ap=max(1.0,(ws[-1][2]-ws[0][1])/cupo) if q=='tavo' else 1.0
    if ap>1: # si no cabe antes de la frase que sigue, se dice un poquito más rápido (sin cambiar el tono)
        assert ap<(1.35 if cabe else 1.2),(f,ws,ap);print(f'un poco más rápido ×{ap:.2f}:',f,ws[0][0],'…',ws[-1][0]);x=tempo(x,ap);ws=[(w,a0+(a-a0)/ap,a0+(b-a0)/ap) for w,a,b in ws]
    m=int(.006*SR);x[:m]*=np.linspace(0,1,m);m=int(.018*SR);x[-m:]*=np.linspace(1,0,m)
    t0=S[esc]+p*B-(ws[0][1]-a0);t0=max(t0,0);i=int(round(t0*SR));fin=t0+len(x)/SR
    if fin>TOTAL: x=x[:N-i]
    PI[q][i:i+len(x)]+=x;W_=[[w,round(t0+a-a0,3),round(t0+b-a0,3)] for w,a,b in ws]
    if LI and W_[0][1]<LI[-1]['w'][-1][2]: print('¡ojo! se enciman',LI[-1]['id'],LI[-1]['w'][-1],'con',f,W_[0])
    LI.append({'id':f,'n':i0,'q':q,'esc':esc,'w':W_})
for q,x in PI.items(): subprocess.run(['ffmpeg','-nostdin','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s24le',f'{W}/voz_{q}.wav'],input=x.astype(np.float32).tobytes(),check=True)
# las 11,000 explosiones caen justo cuando Tavo dice «¡Once mil!»: de ahí salen las vueltas por minuto del motor
hito=next(l for l in LI if l['id']=='T9')['w'][0][1]+.10;RPM=round(11000*15/hito/10)*10
json.dump(LI,open(W+'/lineas.json','w'),ensure_ascii=False)
open(V+'/js/tiempos.js','w').write('/* lo escribe sonido/armar.py a partir de las voces: no editar a mano */\nexport default '+json.dumps({'dur':TOTAL,'b':round(B,6),'rpm':RPM,'escenas':{k:round(v,4) for k,v in S.items()}},ensure_ascii=False)[:-1]+',\n"lineas":[\n'+',\n'.join(json.dumps(l,ensure_ascii=False) for l in LI)+']};\n')
print(f'{TOTAL} s · {NP} pulsos de {B:.4f} s ({60/B:.1f} por minuto) · {RPM} vueltas por minuto · {RPM/15:.1f} explosiones por segundo · 11,000 en {11000*15/RPM:.2f} s')
for l in LI:
    s=S[l['esc']];n=dict(ESC)[l['esc']];print('%-9s %-3s %6.2f–%6.2f  pulsos %.2f–%.2f de %d  %s'%(l['esc'],l['id'],l['w'][0][1],l['w'][-1][2],(l['w'][0][1]-s)/B,(l['w'][-1][2]-s)/B,n,' '.join(w for w,_,_ in l['w'])))
