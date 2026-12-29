# Busca en qué momento suena cada palabra y cada letra (para subtítulos y bocas). El modelo es gratis y corre aquí mismo.
# uso: python3 -B alinea.py <toma.wav a 48 kHz> <carpeta del modelo wav2vec2 en español> <salida.json>
import sys,json,re,unicodedata,wave,subprocess,numpy as np,torch
from transformers import Wav2Vec2ForCTC
TOMA,MOD,SAL=sys.argv[1:4];SR=16000
GUION=[('C','¡Espera! Antes de que me tomes… yo estuve en un inodoro.',0,3.68),('C','Me llamo Clara. Sí, ya sé… ahorita no parece.',3.68,4.16),('C','Pero soy noventa y nueve punto nueve por ciento agua. ¡Solo falta sacar lo demás!',7.84,5.2),('C','Primero, las rejas: toallitas, juguetes… ¡una bola de boliche!',13.04,4.64),('C','Luego, quietecita: la arena se hunde y la grasa flota.',17.68,4.72),('B','¡A comer!',22.4,1.2),('C','Y estas bacterias buenas… ¡se comen la mugre!',23.6,3.2),('C','Ahora, tubitos con hoyos trescientas veces más finos que un cabello.',26.8,4.16),('G','Virus, no pasan. Medicinas, tampoco. ¿Agua? Adelante.',30.96,4.88),('C','Un baño de luz ultravioleta, por si quedó algo…',35.84,2.811),('C','Y en cuarenta y cinco minutos quedo tan pura… ¡que me tienen que devolver minerales!',38.651,4.789),('C','Después, unos seis meses bajo la tierra.',43.44,3.16),('C','Y ahora sí: ¡salud!',46.6,1.88),('C','No… ¿otra vez?',48.48,1.76)]
V=json.load(open(MOD+'/vocab.json',encoding='utf8'));torch.set_num_threads(4);m=Wav2Vec2ForCTC.from_pretrained(MOD,local_files_only=True,weights_only=True).eval()
a=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',TOMA,'-ar',str(SR),'-ac','1','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32)
def camino(E,F):
    est=[0]
    for f in F: est+=[f,0]
    T,S=len(E),len(est);D=np.full((T,S),-1e9);B=np.zeros((T,S),int);D[0,0],D[0,1]=E[0,est[0]],E[0,est[1]]
    for t in range(1,T):
        for s in range(S):
            op=[D[t-1,s],D[t-1,s-1] if s else -1e9,D[t-1,s-2] if s>1 and est[s] and est[s]!=est[s-2] else -1e9];k=int(np.argmax(op));D[t,s]=op[k]+E[t,est[s]];B[t,s]=k
    s=S-1 if D[-1,S-1]>D[-1,S-2] else S-2;r=[s]
    for t in range(T-1,0,-1): s-=B[t,s];r.append(s)
    return r[::-1]
sale=[]
for i,(q,tx,t0,du) in enumerate(GUION):
    x=a[int(max(t0-.02,0)*SR):int((t0+du)*SR)];n=3200;y=np.concatenate([np.zeros(n,np.float32),x,np.zeros(n,np.float32)]);y=(y-y.mean())/(y.std()+1e-7)
    with torch.no_grad(): E=torch.log_softmax(m(torch.from_numpy(y.copy())[None]).logits[0],-1).numpy()
    P=tx.split();F,D,L=[],[],[]
    for k,p in enumerate(P):
        if k: F.append(V['|']);D.append(-1);L.append('|')
        for c in unicodedata.normalize('NFC',p.lower()):
            if c in V and c.isalpha(): F.append(V[c]);D.append(k);L.append(c)
    r=camino(E,F);paso=len(y)/SR/len(E);ts={}
    for t,s in enumerate(r):
        if s%2: ts.setdefault(s//2,[]).append(t)
    t1=lambda t:round(t*paso-.2+max(t0-.02,0),3);let=[[L[j],t1(v[0]),t1(v[-1]+1),round(float(np.exp(max(E[t][F[j]] for t in v))),2)] for j,v in ts.items() if D[j]>=0]
    pal=[]
    for k,p in enumerate(P):
        J=[j for j in ts if D[j]==k];ini,fin=ts[J[0]][0],ts[J[-1]][-1]+1;no=np.mean([np.exp(max(E[t][F[j]] for t in ts[j])) for j in J]);pal.append([p,t1(ini),t1(fin),round(float(no),2)])
    # orillas de verdad por volumen
    w=int(.01*SR);e=np.array([np.sqrt((x[j:j+w]**2).mean()) for j in range(0,len(x)-w,w)]);on=np.where(e>.012)[0];o0,o1=(on[0]*.01+max(t0-.02,0),(on[-1]+1)*.01+max(t0-.02,0))
    sale.append(dict(q=q,texto=tx,voz=[round(o0,3),round(o1,3)],palabras=pal,letras=let));print(i,q,f'{o0:6.2f}-{o1:6.2f} = {o1-o0:.2f}s ',' '.join(f'{p}@{u-o0:.2f}' + ('' if s>.55 else f'({s})') for p,u,_,s in pal))
json.dump(sale,open(SAL,'w',encoding='utf8'),ensure_ascii=False)
