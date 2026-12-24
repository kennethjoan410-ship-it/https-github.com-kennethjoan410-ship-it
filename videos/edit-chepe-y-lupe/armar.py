#!/usr/bin/env python3
"""Arma el edit: junta las capas (capas.mjs) con las letras gigantes, el piso con reflejo, el resplandor y las sacudidas al golpe de la canción.
uso: python3 armar.py <carpeta de capas> <salida.mp4> [audio.wav] [--fotos t1,t2,… hoja.jpg] [--desde a --hasta b]"""
import sys,os,json,subprocess,functools,math
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
cv2.setNumThreads(1)
AQUI=os.path.dirname(os.path.abspath(__file__))
P=json.loads(subprocess.run(['node',AQUI+'/plan.mjs'],capture_output=True,text=True,check=True).stdout)
FPS,T,D,DUR=P['FPS'],P['T'],P['D'],P['DUR'];CAPAS={c['id']:c for c in P['CAPAS']}
FW,FH,MX,MY=1080,1920,270,96;CX,CY=110,96;W,H=FW+2*CX,FH+2*CY            # lienzo con margen para sacudir
f32=np.float32;LUM=np.array([.2126,.7152,.0722],f32)
cl=lambda x,a=0.,b=1.:min(max(x,a),b)
def ss(a,b,x):
    t=cl((x-a)/(b-a));return t*t*(3-2*t)
lerp=lambda a,b,k:a+(b-a)*k
RAIZ=None
DEC=((np.arange(256)/255.)**2.2*2).astype(f32)
MAT=np.clip((np.arange(256)-5)/244.,0,1).astype(f32);ACE=np.clip((np.arange(256)-20)/210.,0,1).astype(f32)
@functools.lru_cache(maxsize=40)
def lee(capa,n,pase,e):
    p=f'{RAIZ}/{capa}/{n:04d}{e}_{pase}.jpg';im=cv2.imread(p)
    if im is None:raise FileNotFoundError(p)
    return MAT[im[...,1]] if pase=='mate' else ACE[im[...,1]] if pase=='acento' else DEC[im[...,::-1]]
@functools.lru_cache(maxsize=400)
def caja(capa,n):return json.load(open(f'{RAIZ}/{capa}/{n:04d}.json'))

# ---------- los golpes: sacudida, acercón y destello de luz ----------
GOLPES=[]                                                                  # (t, fuerza)
for k,d in enumerate(D[:4]):GOLPES+=[(d,1.0),(d+2*T,.85),(d+3*T,.62),(d+5*T,.85),(d+6*T,1.0)]
GOLPES+=[(D[3]+4*T,.8),(D[4],1.1),(D[4]+T,1.0)];GOLPES.sort()
SALE={0:D[0]+2.23,1:D[1]+2.23,2:D[2]+2.23,3:D[4]-.10};FIN=D[4]+T                       # cuándo se va cada bloque y cuándo cae el emblema final
def cola(t,tau,f=lambda q:True):return sum(a*math.exp(-(t-g)/tau) for g,a in GOLPES if 0<=t-g<tau*7 and f(g))
def sacude(t):
    x=y=r=0.;z=1.
    for i,(g,a) in enumerate(GOLPES):
        u=t-g
        if 0<=u<.6:
            e=a*math.exp(-u/.062);s=1 if i%2 else -1
            x+=s*13*e*math.cos(u*2*math.pi*10);y+=10*e*math.sin(u*2*math.pi*12+.6*i);r+=s*.0060*e*math.cos(u*2*math.pi*9);z+=.058*a*math.exp(-u/.11)
        elif -.05<u<0:z-=.012*a*(1+u/.05)
    z+=.010*math.sin(t*.9);return x,y,r,z

# ---------- letras ----------
ANTON=AQUI+'/assets/fuentes/Anton-Regular.ttf'
def palabra(filas,ancho,y0,alto,sep=14,entre=26):
    """cada letra por separado: relleno y orilla. filas = lista de palabras; alto = alto de cada fila"""
    S=2;F=ImageFont.truetype(ANTON,1000);out=[]
    for fi,w in enumerate(filas):
        L=[F.getbbox(c) for c in w];an=[b[2]-b[0] for b in L];h=L[0][3]-L[0][1];tot=sum(an);k=(ancho-sep*(len(w)-1))/tot;ky=alto/h;x=(FW-ancho)/2+CX;y=y0+fi*(alto+entre)+CY
        for c,b,a in zip(w,L,an):
            m=Image.new('L',(a+80,h+80),0);ImageDraw.Draw(m).text((40-b[0],40-b[1]),c,255,font=F)
            q=np.zeros((H,W),f32);src=np.asarray(m).astype(f32)/255;M=np.array([[k,0,x-40*k],[0,ky,y-40*ky]],f32)
            src=cv2.GaussianBlur(src,(0,0),max(.5/k*.55,.01));q=np.clip(cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR),0,1)
            er=cv2.erode((q*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(f32)/255;ori=np.clip(q-cv2.GaussianBlur(er,(0,0),.8),0,1)
            ys,xs=np.where(q>.004);y1,y2,x1,x2=ys.min(),ys.max()+1,xs.min(),xs.max()+1;out.append((q[y1:y2,x1:x2],ori[y1:y2,x1:x2],(x1,y1)));x+=a*k+sep
    return out
PAL=[(['CHEPE'],1000,150,680),(['LUPE'],990,150,700),(['CANELO'],1010,170,640),(['POR','DENTRO'],1000,150,330)]
LET=None
def brillo_letra(k,i,n,t):
    d=D[k];u=t-d
    if k==0:                                                               # la primera palabra se enciende letra por letra
        a=t-(d+i*T/2);b=0 if a<0 else ss(0,.10,a)*(1+.55*math.exp(-a/.10));vis=ss(-.10,.0,a)
    else:b=0 if u<0 else ss(-.001,.05,u)*(1+.65*math.exp(-u/.10));vis=ss(-.30,-.12,u)
    b*=1+.22*cola(t,.09,lambda g:g>d+.2);fin=SALE[k]+.01;b*=1-ss(fin,fin+.26,t)*.97;vis*=1-ss(fin+.06,fin+.27,t);return b,vis

# ---------- cámara de cada capa: dónde toca el piso ----------
CAM={'normal':(5.7,.42,24,.44),'cerca':(4.4,.62,21,.02),'perro':(3.7,.26,19.5,.285),'grupo':(7.4,.50,23.6,.58),'motor':(6.0,.42,20.5,.74)}
def piso(cam,z=0.,y=0.):
    d,cy,fov,p=CAM[cam];foc=FH/2/math.tan(math.radians(fov/2));alto=2*d*math.tan(math.radians(fov/2));hor=FH-(cy+p)/alto*FH;return hor+foc*(cy-y)/(d-z)+CY
FONDO={0:('normal',-1.5),1:('normal',-1.5),2:('perro',-1.1),3:('grupo',-2.0)}

# ---------- luces de cada capa ----------
NIV={'A':(.95,.17,.20),'B':(1.05,.27,.45),'C':(1.15,.36,.60),'D':(1.0,.34,.45)}    # contraluz, frente, cuánto sube el frente en cada golpe
def luces(c,t):
    k=c['bloque'];d=c['golpe'];u=t-d;g=cola(t,.13,lambda q:d-.01<=q<d+2.9);fin=1-ss(SALE[k]+.11,SALE[k]+.30,t)
    if c['quien']=='carro':
        if k==0:
            on=ss(.0,.03,t)*(1-.8*ss(.055,.065,t)*(1-ss(.10,.12,t)));r=(.05*ss(.1,.4,t)+.75*ss(0,.03,u))*(1+.5*g)*fin;return dict(contra=r,frente=(.10*ss(0,.03,u)+.16*g)*fin,faros=1.5*on*fin,cala=0)
        on=ss(-T,-T+.03,u)*(1-.8*ss(-T+.05,-T+.06,u)*(1-ss(-T+.10,-T+.12,u)))
        return dict(contra=(.05*ss(-T,0,u)+.85*ss(0,.03,u))*(1+.35*g),frente=.16*ss(0,.03,u)+.22*g+.30*ss(6*T,6*T+.05,u),faros=1.5*on,cala=2.2)
    r0,f0,f1=NIV[c['id'][-1]]
    if c['quien']=='canelo':r0,f0,f1=r0*.50,f0*.66,f1*.26
    if c['quien']=='lupe':r0*=.86
    in_=ss(0,.035,u) if c['id'][-1]=='A' else 1.
    r=(.10*ss(-T,-.05,u)*(1-in_)+in_*r0)*(1+.55*g);f=in_*(f0+f1*g);gr=cola(t,.30,lambda q:abs(q-(d+6*T))<.01);f+=(.13 if c['quien']=='canelo' else .30)*gr
    a=ss(-T,-T+.03,u)*(1-.75*ss(-T+.05,-T+.06,u)*(1-ss(-T+.10,-T+.12,u)))*(1.5-1.25*ss(0,.25,u)) if c.get('pases') and 'firma' in c['pases'] else 0
    return dict(contra=r*fin,frente=f*fin,firma=a*fin)
def color_global(t):return ss(D[3]+6*T-.01,D[3]+6*T+.05,t)
def acento(c,n,e,im):
    """en blanco y negro solo se queda un color: la gorra, el suéter o el collar (máscara), y en el carro lo dorado y lo rojo"""
    if c['quien']!='carro':return lee(c['id'],n,'acento',e)
    R,G,B=im[...,0],im[...,1],im[...,2];m=np.maximum(np.maximum(R,G),B)+1e-4
    return np.maximum(np.clip((.36-G/m)/.10,0,1)*np.clip((R/m-.9)/.1,0,1)*np.clip((.5-B/m)/.1,0,1),np.clip((R/m-.85)/.15,0,1)*np.clip((.16-B/m)/.06,0,1)*.85)

# ---------- movimiento de cada capa: entra, aguanta y se va barrida ----------
def lugar(c,t):
    d=c['golpe'];dx=dy=0.;sq=0.
    if 'entra' in c and c['id'][-1]!='A':
        u=(t-(c['entra']-.23))/.23;lado=-1 if c['id']=='chepeD' else 1
        if c['id']=='caneloD':
            v=(t-(c['entra']-.30))/.30;dy=-1420*(1-cl(v)**2) if v<1 else 0.
            q=t-c['entra'];sq=.16*math.exp(-q/.06)*math.cos(q*30) if q>=0 else 0.
        elif u<1:dx=lado*1050*(1-cl(u))**2.4
        else:q=t-c['entra'];dx=-lado*16*math.exp(-q/.07)*math.sin(q*42+.0)
    if not(c['bloque']==3 and c['quien']=='carro'):
        u=cl((t-SALE[c['bloque']])/.29);dx-=(2500 if c['quien']=='carro' else 1700)*u**2.1
    if c['id']=='carro4':
        q=t-(D[3]+3*T)
        if q>=0:dy+=9*math.exp(-q/.07)*math.cos(q*34)
    return dx,dy,sq
def corre(im,L):return cv2.blur(im,(L,1)) if L>1 else im
def capa(c,t,espejo=False):
    """color, transparencia y esquina de una capa ya iluminada, movida y con su barrido"""
    n=0 if c.get('fijo') else int(round(t*FPS));e='e' if espejo and c.get('espejo') else '';b=caja(c['id'],n)[e or 'n']
    if not b:return None
    l=luces(c,t);col=None;gl=color_global(t) if c['bloque']==3 else 0.;mk=None
    for p in c.get('pases') or ['contra','frente']:
        k=l.get(p,0.)
        if k<.002 and col is not None:continue
        im=lee(c['id'],n,p,e)
        if p in('faros','cala'):q=im*k
        else:
            if gl<1:
                m=np.maximum(acento(c,n,e,im),gl)[...,None];g=(im@LUM)[...,None];q=(g+(im-g)*m)*k
            else:q=im*k
        col=q if col is None else col+q
    al=lee(c['id'],n,'mate',e);dx,dy,sq=lugar(c,t);dx1,dy1,_=lugar(c,t+.55/FPS);x,y=b[0]-MX+CX+dx,b[1]-MY+CY+dy
    if abs(sq)>.004:
        w2,h2=int(b[2]*(1+sq*.7)),int(b[3]*(1-sq));col=cv2.resize(col,(w2,h2));al=cv2.resize(al,(w2,h2));x-=(w2-b[2])/2;y+=b[3]-h2
    v=int(abs(dx1-dx));vy=int(abs(dy1-dy))
    if v>2 or vy>2:
        a=v+2;s=vy+2;col=cv2.copyMakeBorder(col,s,s,a,a,cv2.BORDER_CONSTANT);al=cv2.copyMakeBorder(al,s,s,a,a,cv2.BORDER_CONSTANT);col=cv2.blur(col,(v+1,vy+1));al=cv2.blur(al,(v+1,vy+1));x+=(dx1-dx)/2-a;y+=(dy1-dy)/2-s
    return col,al,int(round(x)),int(round(y))
def pega(cv_,c,k=1.):
    col,al,x,y=c;h,w=al.shape;x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,cv_.shape[1]),min(y+h,cv_.shape[0])
    if x1<=x0 or y1<=y0:return
    a=al[y0-y:y1-y,x0-x:x1-x,None];cv_[y0:y1,x0:x1]=cv_[y0:y1,x0:x1]*(1-a)+col[y0-y:y1-y,x0-x:x1-x]*k

# ---------- emblema que gira ----------
def emblema(S=1024):
    im=Image.new('L',(S,S),0);d=ImageDraw.Draw(im);c=S/2
    d.ellipse((8,8,S-8,S-8),fill=255);d.ellipse((34,34,S-34,S-34),fill=0);r=S*.335;d.ellipse((c-r-14,c-r-14,c+r+14,c+r+14),fill=255);d.ellipse((c-r,c-r,c+r,c+r),fill=0)
    P_=[];n=9
    for i in range(n*4):
        a=(i-.5)/(n*4)*2*math.pi-math.pi/2;q=S*.285 if i%4 in(0,1) else S*.222;P_.append((c+math.cos(a)*q,c+math.sin(a)*q))
    d.polygon(P_,fill=235);q=S*.140;d.ellipse((c-q,c-q,c+q,c+q),fill=0)
    # llave cruzada
    k=Image.new('L',(S,S),0);e=ImageDraw.Draw(k);g=S/512;e.rounded_rectangle((c-19*g,c-66*g,c+19*g,c+150*g),19*g,fill=255);e.ellipse((c-48*g,c-150*g,c+48*g,c-54*g),fill=255);e.rectangle((c-19*g,c-160*g,c+19*g,c-104*g),fill=0)
    bo=Image.new('L',(S,S),0);bo.paste(k);bo=bo.filter(__import__('PIL.ImageFilter',fromlist=['x']).MaxFilter(23));bo=bo.rotate(45,resample=Image.BICUBIC,center=(c,c));k=k.rotate(45,resample=Image.BICUBIC,center=(c,c))
    im.paste(0,(0,0,S,S),bo);im.paste(255,(0,0,S,S),k)
    F=ImageFont.truetype(ANTON,int(S*.098));R=S*.412
    for txt,cen,s in (('DON CHEPE',-math.pi/2,1),('Y LUPE',math.pi/2,-1)):
        w=[F.getlength(ch)+S*.012 for ch in txt];tot=sum(w);a=cen-s*tot/2/R
        for ch,q in zip(txt,w):
            am=a+s*q/2/R;t=Image.new('L',(int(S*.16),int(S*.16)),0);ImageDraw.Draw(t).text((S*.08,S*.08),ch,255,font=F,anchor='mm');t=t.rotate(-math.degrees(am)-90*s,resample=Image.BICUBIC);x,y=c+math.cos(am)*R,c+math.sin(am)*R;im.paste(255,(int(x-S*.08),int(y-S*.08)),t);a+=s*q/R
    for s in(0,math.pi):
        x,y=c+math.cos(s)*R,c+math.sin(s)*R;d.ellipse((x-13,y-13,x+13,y+13),fill=255)
    return np.asarray(im).astype(f32)/255
EMB=None
def giro(t):
    a=0.
    for g,f in GOLPES:
        u=t-g
        if u>0:a+=360*(1-math.exp(-u/.085)) if f>.7 else 180*(1-math.exp(-u/.07))
    return a
def pon_emblema(cv_,t,x,y,d,k):
    if k<.004:return
    a0,a1=giro(t),giro(t+.7/FPS);N=int(cl(abs(a1-a0)/4,1,14));s=int(d*1.06)+4;q=np.zeros((s,s),f32)
    for i in range(N):M=cv2.getRotationMatrix2D((512,512),-lerp(a0,a1,i/max(N,1)),d/1024);M[:,2]+=s/2-512;q+=cv2.warpAffine(EMB,M,(s,s),flags=cv2.INTER_AREA)
    q/=N;x0,y0=int(x+CX-s/2),int(y+CY-s/2);r=cv_[y0:y0+s,x0:x0+s];dis=np.clip((d/2-np.hypot(*np.mgrid[-s/2:s/2,-s/2:s/2][:, :s, :s]))+.5,0,1);r[:]=r*(1-.92*min(k,1)*dis[...,None])+(q*k)[...,None]
def texto(txt,tam,sep,F=None):
    F=ImageFont.truetype(F or ANTON,tam);w=int(sum(F.getlength(c)+sep for c in txt)-sep)+8;im=Image.new('L',(w,int(tam*1.7)),0);d=ImageDraw.Draw(im);x=4
    for c in txt:d.text((x,tam*.1),c,255,font=F);x+=F.getlength(c)+sep
    return np.asarray(im).astype(f32)/255
def pon_texto(cv_,m,cx,y,k):
    h,w=m.shape;x0,y0=int(cx+CX-w/2),int(y+CY);cv_[y0:y0+h,x0:x0+w]+=(m*k)[...,None]
MARCA=None
def ini(raiz):
    global RAIZ,LET,EMB,MARCA,VIN
    RAIZ=raiz;LET=[palabra(*p) for p in PAL];EMB=cv2.GaussianBlur(emblema(),(0,0),.6);MARCA=(texto('ASÍ FUNCIONA POR DENTRO',25,7),texto('DON CHEPE Y LUPE',92,9),texto('ASÍ FUNCIONA POR DENTRO',44,10))
    y,x=np.mgrid[0:FH,0:FW].astype(f32);VIN=(1-.42*np.clip((np.hypot((x-540)/540*.72,(y-900)/960)-.55)/.75,0,1)**1.6)[...,None]

# ---------- un cuadro ----------
def escena(t):
    k=0 if t<D[0]+2.50 else 1 if t<D[1]+2.50 else 2 if t<D[2]+2.50 else 3
    if t>=FIN-.0005:k=4
    cv_=np.zeros((H,W,3),f32);luz_let=0.
    if k<4:
        cam,zf=FONDO[k];yf=piso(cam,zf);prende=ss(D[k]-.02,D[k]+.05,t) if k else .35*ss(0,.3,t)+.65*ss(D[0]-.02,D[0]+.05,t);prende*=1-ss(SALE[k]+.03,SALE[k]+.27,t)
        yy=np.arange(H,dtype=f32);pared=.0022+.0050*np.exp(-((yy-CY-520)/520)**2);pis=(.0095+.012*np.clip((yy-yf)/(H-yf),0,1));m=np.clip((yy-yf+26)/52,0,1);m=m*m*(3-2*m);cv_[:]=((pared*(1-m)+pis*m)*prende)[:,None,None]
        let=np.zeros((H,W),f32);n=len(LET[k])
        cerca=k==3 and D[3]+4*T-.001<=t<D[3]+6*T-.001
        for i,(q,o,(x,y)) in enumerate(LET[k]):
            b,v=brillo_letra(k,i,n,t)
            if cerca:b*=.30
            luz_let+=b/n;let[y:y+q.shape[0],x:x+q.shape[1]]+=q*(.030*v+1.55*b)+o*(.20*v+.8*b)
        dzL=-0.0
        cv_+=let[...,None]*np.array([1.0,1.0,1.0],f32)
        # reflejo en el piso
        ref=np.zeros((H,W,3),f32);lf=cv2.flip(let,0);des=int(2*yf-H);rl=np.zeros_like(let)
        if des<0:rl[:H+des]=lf[-des:]
        else:rl[des:]=lf[:H-des]
        rl=cv2.resize(cv2.GaussianBlur(cv2.resize(rl,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),sigmaX=7,sigmaY=26),(W,H));ref+=rl[...,None]*.9
        act=[c for c in P['CAPAS'] if c['bloque']==k and c['desde']<=t<=c['hasta']]
        if cerca:act=[c for c in act if c['id']=='motor4']
        else:act=[c for c in act if c['id'] not in('motor4','rayos4','fuga4','carro4')]+[c for c in act if c['id'] in(('fuga4',) if t>=D[4]-.0005 else ('carro4','rayos4'))]
        act.sort(key=lambda c:({'chepeD':-3,'lupeD':-2,'carro4':-1,'rayos4':-.5,'fuga4':-1,'caneloD':0}.get(c['id'],0) if k==3 else c['pos'][1] if c['id']!='carro1' else 9))
        if any(c['id']=='caneloD' for c in act) and t<D[3]+3*T-.235:act=[c for c in act if c['id']!='caneloD']
        hechas=[]
        for c in act:
            if c['id'] in('rayos4','motor4'):hechas.append((c,None));continue
            q=capa(c,t);hechas.append((c,q))
            if not q:continue
            # reflejo de la capa
            if c.get('espejo'):
                r=capa(c,t,True)
                if r:pega(ref,(cv2.GaussianBlur(r[0],(0,0),2.2),cv2.GaussianBlur(r[1],(0,0),2.2),r[2],r[3]))
            elif c['quien']!='carro' and len(c['pos'])<3:
                col,al,x,y=q;yp=piso(c['cam'],c['pos'][1]+.05);alto=min(int(H-yp)+4,al.shape[0]);fondo=int(yp-y)
                if alto>4 and fondo<=al.shape[0]+60:
                    a=max(0,fondo-alto);col2=cv2.flip(col[a:fondo],0);al2=cv2.flip(al[a:fondo],0);pega(ref,(cv2.GaussianBlur(col2,(0,0),2.4),cv2.GaussianBlur(al2,(0,0),2.4),x,int(2*yp-(y+min(fondo,al.shape[0])))))
        sua=np.clip((yy-yf)/40,0,1)*(.42*np.exp(-np.clip(yy-yf,0,None)/330)+.05);cv_+=cv2.blur(ref,(1,7))*sua[:,None,None]
        streak=np.zeros((H,W),f32)
        for c,q in hechas:
            if c['id'] in('rayos4','motor4'):
                n_=int(round(t*FPS));b=caja(c['id'],n_)['n'];x,y=b[0]-MX+CX,b[1]-MY+CY;X=lee(c['id'],n_,'rayos','')*.72
                if c['id']=='motor4':                                       # el carro entero y luego la cámara se mete hacia el motor, con reflejo en el piso
                    al=lee(c['id'],n_,'mate','');u=t-(D[3]+4*T);z=.80+.42*ss(0,2.1*T,u)+.10*(1-math.exp(-u/.05));px=.70*b[2];X=cv2.resize(X,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_LINEAR)*(1.0+.9*math.exp(-u/.10));al=cv2.resize(al,(X.shape[1],X.shape[0]));xx,yy_=int(CX+lerp(FW*.66,FW*.53,ss(0,2.1*T,u))-px*z),int(1545+CY-b[3]*z)
                    pega(cv_,(X,al*.86,xx,yy_));R_=cv2.GaussianBlur(cv2.flip(X,0),(0,0),3);y0=yy_+X.shape[0]-6;fa=np.exp(-np.arange(R_.shape[0],dtype=f32)/170)*.30;pega_suma(cv_,R_*fa[:,None,None],xx,y0)
                else:
                    u=t-(D[3]+6*T);a=1-ss(.05,.36,u);al=lee(c['id'],n_,'mate','');pega(cv_,(X*1.25*a,al*a,x,y))
                continue
            if not q:continue
            pega(cv_,q)
            if c['quien']=='carro':
                l=luces(c,t);n_=0 if c.get('fijo') else int(round(t*FPS));b=caja(c['id'],n_)['n'];dx,dy,_=lugar(c,t)
                for p in('faros','cala'):
                    if p in c['pases'] and l.get(p,0)>.01:pega_suma(streak,lee(c['id'],n_,p,'')[...,0]*l[p]*(1 if p=='faros' else 0),int(b[0]-MX+CX+dx),int(b[1]-MY+CY+dy))
                if c['id']=='fuga4':rastro(cv_,c,n_)
        if streak.max()>.05:destellos(cv_,streak)
    # resplandor
    ex=np.maximum(cv_-.55,0);q4=cv2.resize(ex,(W//4,H//4),interpolation=cv2.INTER_AREA);bl=sum(cv2.GaussianBlur(q4,(0,0),s)*w for s,w in((1.6,.20),(5,.16),(14,.11),(40,.075)));cv_=cv_+cv2.resize(bl,(W,H))
    # emblema y firma
    if k<4:
        a=ss(D[0]-.02,D[0]+.05,t)*(1-ss(D[4]+.02,D[4]+.25,t));pon_emblema(cv_,t,100,1622,124,.92*a);pon_texto(cv_,MARCA[0],540,1772,.16*a)
    else:
        u=t-FIN;a=ss(0,.03,u)*(1-ss(.98,1.32,u));q=1+.9*math.exp(-u/.10);pon_emblema(cv_,t,540,790,420*(1+.10*math.exp(-u/.08)+.02*u),1.25*a*q);b=ss(.10,.30,u)*(1-ss(.98,1.32,u));pon_texto(cv_,MARCA[1],540,1058,1.1*b);pon_texto(cv_,MARCA[2],540,1206,.55*b)
        g=cv2.resize(cv2.GaussianBlur(cv2.resize(np.maximum(cv_-.4,0),(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),12),(W,H));cv_+=g*.35
    return cv_
YG,XG=np.mgrid[0:H,0:W].astype(f32)
def destellos(cv_,s):
    """destello de lente en cada faro: línea horizontal fina que se apaga hacia los lados, y un halo suave"""
    q=cv2.resize(s,(W//4,H//4),interpolation=cv2.INTER_AREA);n,_,st,ce=cv2.connectedComponentsWithStats((q>.10).astype(np.uint8))
    for i in range(1,n):
        if st[i][4]<5:continue
        x0,y0,w,h,_=st[i];pes=float(q[y0:y0+h,x0:x0+w].sum());cx,cy=(ce[i][0]+.5)*4,(ce[i][1]+.5)*4;k=min(pes/90,1.6);dy=YG[:,0]-cy;dx=np.abs(XG[0]-cx)
        fx=np.exp(-dx/300)*.75+np.exp(-dx/70)*.9;fx2=np.exp(-(dx/150)**2);a=np.outer(np.exp(-(dy/1.7)**2),fx)*1.15+np.outer(np.exp(-(dy/7)**2),fx*.8)*.22+np.outer(np.exp(-(dy/60)**2),fx2)*.055
        cv_+=(a*k).astype(f32)[...,None]*np.array([.80,.91,1.0],f32)
@functools.lru_cache(maxsize=80)
def luz_roja(capa,n):
    """orilla de la luz trasera en ese cuadro (puntos en el lienzo)"""
    if not os.path.exists(f'{RAIZ}/{capa}/{n:04d}.json'):return None
    b=caja(capa,n)['n']
    if not b:return None
    q=lee(capa,n,'cala','')[...,0];m=q.max()
    if m<.25:return None
    y,x=np.where(q>m*.45);p=np.stack([x+b[0]-MX+CX,y+b[1]-MY+CY],1).astype(np.int32);return cv2.convexHull(p)[:,0]
def rastro(cv_,c,n):
    """la luz trasera deja una cinta roja continua, como foto de larga exposición"""
    m=np.zeros((H//2,W//2),f32);ant=None
    for j in range(0,30):
        p=luz_roja(c['id'],n-j)
        if p is None:
            if j>2 and ant is None:break
            continue
        if ant is not None:
            q=cv2.convexHull(np.concatenate([p,ant]));t_=np.zeros_like(m);cv2.fillConvexPoly(t_,(q*8).astype(np.int32),1.,cv2.LINE_AA,4);np.maximum(m,t_*(.93**j),out=m)
        ant=p
    if m.max()>0:
        m=cv2.GaussianBlur(m,(0,0),1.6);m=cv2.resize(m,(W,H));cv_+=(m[...,None]*np.array([2.3,.10,.06],f32)+(m**3)[...,None]*np.array([.5,.45,.40],f32))*.9
def pega_suma(cv_,im,x,y):
    h,w=im.shape[:2];x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,cv_.shape[1]),min(y+h,cv_.shape[0])
    if x1>x0 and y1>y0:cv_[y0:y1,x0:x1]+=im[y0-y:y1-y,x0-x:x1-x]
def matriz(t):
    x,y,r,z=sacude(t);c,s=math.cos(r)*z,math.sin(r)*z;px,py=FW/2+CX,900+CY
    return np.array([[c,-s,px-c*px+s*py+x-CX],[s,c,py-s*px-c*py+y-CY]],np.float64)
def neutro(c):
    s=.76;d=.15;p=c.max(2,keepdims=True);n=np.where(p<s,p,1-(1-s)**2/(np.maximum(p,s)+1-2*s));k=n/np.maximum(p,1e-6);g=1-1/(d*(p-n)+1);return c*k*(1-g)+n*g
def cuadro(n):
    t=n/FPS;e=escena(t);m0,m1=matriz(t),matriz(t+.6/FPS);p=np.array([[0,0,1],[W,H,1],[W,0,1]],np.float64).T;des=np.abs(m1@p-m0@p).max();N=int(cl(math.ceil(des/2.6),1,14))
    ca=.0045*cola(t,.055)
    if ca<4e-4:o=sum(cv2.warpAffine(e,lerp(m0,m1,i/N),(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) for i in range(N))/N
    else:
        o=np.zeros((FH,FW,3),f32)
        for ch,kz in((0,1+ca),(1,1.),(2,1-ca)):
            E=e[...,ch]
            for i in range(N):
                M=lerp(m0,m1,i/N)*kz;M[0,2]+=FW/2*(1-kz);M[1,2]+=900*(1-kz);o[...,ch]+=cv2.warpAffine(E,M,(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        o/=N
    o=neutro(np.maximum(o*(1+.10*cola(t,.10))*VIN,0));o=np.where(o<.0031308,o*12.92,1.055*np.maximum(o,1e-9)**(1/2.4)-.055).astype(f32)
    o=o+.10*o*(1-o)*(o-.42)*2.4;rng=np.random.default_rng(n);l=o.mean(2);o+=(rng.standard_normal((FH,FW),dtype=f32)*(.0085*(1-.6*l)+.0015))[...,None]
    return (np.clip(o,0,1)*255+.5).astype(np.uint8)
def pedazo(a):
    raiz,n0,n1,sal=a
    if LET is None:ini(raiz)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{FW}x{FH}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','10','-threads','1',sal],stdin=subprocess.PIPE)
    for n in range(n0,n1):ff.stdin.write(cuadro(n).tobytes())
    ff.stdin.close();return ff.wait()
if __name__=='__main__':
    A=sys.argv;raiz,sal=A[1],A[2]
    if '--fotos' in A:
        i=A.index('--fotos');ts=[float(x) for x in A[i+1].split(',')]
        with Pool(4,ini,(raiz,)) as p:im=p.map(cuadro,[int(round(t*FPS)) for t in ts],1)
        k=float(A[i+2]) if len(A)>i+2 else .5;im=[cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for q in im];c=min(len(im),int(A[i+3]) if len(A)>i+3 else 6)
        while len(im)%c:im.append(np.zeros_like(im[0]))
        Image.fromarray(np.concatenate([np.concatenate(im[j:j+c],1) for j in range(0,len(im),c)],0)).save(sal,quality=90);sys.exit()
    a=float(A[A.index('--desde')+1]) if '--desde' in A else 0;b=float(A[A.index('--hasta')+1]) if '--hasta' in A else DUR
    n0,n1=int(round(a*FPS)),int(round(b*FPS));q=sal+'.pedazos';os.makedirs(q,exist_ok=True);PZ=30;J=[(raiz,i,min(i+PZ,n1),f'{q}/{i:05d}.mp4') for i in range(n0,n1,PZ)]
    with Pool(4,ini,(raiz,)) as p:
        for r in p.imap_unordered(pedazo,J,1):assert r==0
    open(q+'/lista.txt','w').write('\n'.join(f"file '{os.path.abspath(j[3])}'" for j in J))
    au=next((x for x in A[3:] if x.endswith(('.wav','.m4a'))),None)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',q+'/lista.txt']+(['-ss',str(a),'-i',au,'-map','0:v','-map','1:a','-c:a','aac','-b:a','256k','-ar','48000'] if au else [])+['-c:v','libx264','-preset','slow','-crf','17','-maxrate','16M','-bufsize','32M','-profile:v','high','-level','4.2','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-t',str((n1-n0)/FPS),'-movflags','+faststart',sal],check=True)
    import shutil;shutil.rmtree(q)
