#!/usr/bin/env python3
"""Arma el edit «Así funcionas tú por dentro»: el plano a tinta sobre papel, las tres palabras en negro, la foto de familia y el final firmado.
uso: python3 armar.py <carpeta de capas> <salida.mp4> [audio.wav] [--desde a --hasta b]
     python3 armar.py <carpeta de capas> <hoja.jpg> --fotos h0,h4.5,8.2 [escala] [columnas]      (h4.5 = medio tiempo 4.5 de la música)
     python3 armar.py <carpeta de capas> <portada.jpg> --portada"""
import sys,os,json,subprocess,functools,math,importlib.util
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
AQUI=os.path.dirname(os.path.abspath(__file__))
_s=importlib.util.spec_from_file_location('edit_carro',AQUI+'/../edit-chepe-y-lupe/armar.py');E=importlib.util.module_from_spec(_s);_s.loader.exec_module(E)      # resplandor, destellos y tono: los mismos del edit del carro
cv2.setNumThreads(1)
P=json.loads(subprocess.run(['node',AQUI+'/plan.mjs'],capture_output=True,text=True,check=True).stdout)
FPS,T,DUR=P['FPS'],P['T'],P['DUR'];NF=int(round(DUR*FPS));h=lambda n:n*T
CAPAS={c['id']:c for c in P['CAPAS']};TOMAS={c['id']:c for c in P['TOMAS']}
FW,FH,MX,MY=1080,1920,270,96;CX,CY=110,96;W,H=FW+2*CX,FH+2*CY
f32=np.float32;cl=E.cl;ss=E.ss;lerp=E.lerp;pega=E.pega;pega_suma=E.pega_suma
RAIZ=None;LUM=E.LUM
PAP=np.array([.972,.957,.922],f32);TIN=np.array([.10,.095,.09],f32);ROJ=np.array([.80,.12,.09],f32)
srgb=lambda o:np.where(o<.0031308,o*12.92,1.055*np.maximum(o,1e-9)**(1/2.4)-.055).astype(f32)
lin=lambda o:np.where(o<.04045,o/12.92,((o+.055)/1.055)**2.4).astype(f32)
FU={'anton':AQUI+'/../edit-chepe-y-lupe/assets/fuentes/Anton-Regular.ttf','nota':AQUI+'/assets/fuentes/cmunti.ttf','fuerte':AQUI+'/assets/fuentes/cmunbx.ttf','fuerteI':AQUI+'/assets/fuentes/cmunbi.ttf','chat':AQUI+'/../../personajes/v2/fuentes/InterDisplay-Bold.otf'}
@functools.lru_cache(maxsize=64)
def fu(f,tam):return ImageFont.truetype(FU[f],tam)
salta=lambda u,w=26,z=.42:0. if u<=0 else 1-math.exp(-z*w*u)*(math.cos(w*math.sqrt(1-z*z)*u)+z/math.sqrt(1-z*z)*math.sin(w*math.sqrt(1-z*z)*u))

# ---------- tiempos y golpes ----------
TOQUES=[16.5,17,17.5,17.75,18,18.25]                                          # las seis veces que toca «haslo»
CLIC=h(55)                                                                     # la foto
SALEN=[32+.5*i for i in range(8)]+[36+.25*i for i in range(8)]                 # cuándo entra cada una de las 16 portadas: las últimas 8, al doble de rápido (igual que en sonido.py)
cual=lambda n:max(sum(g<=n+1e-6 for g in SALEN)-1,0)
GOLPES=sorted([(h(a),f) for a,f in ((4,.55),(8,.55),(12,.55),(16,.55),(19,.5),(21,.32),(22,.32),(24,1.25),(26,.9),(28,1.),(30,.8),(32,1.),(34,.8),(36,.8),(38,.85),(40,1.),(42,.85),(44,.9),(46,1.15),(48,.5),(52,1.25),(53,.28),(54,.5),(56,.7),(57,.32),(59,.32))]+[(h(a),.13) for a in TOQUES])
def cola(t,tau,f=lambda q:True):return sum(a*math.exp(-(t-g)/tau) for g,a in GOLPES if 0<=t-g<tau*7 and f(g))
def sacude(t):
    x=y=r=0.;z=1.
    for i,(g,a) in enumerate(GOLPES):
        u=t-g
        if 0<=u<.6:e=a*math.exp(-u/.062);s=1 if i%2 else -1;x+=s*13*e*math.cos(u*2*math.pi*10);y+=10*e*math.sin(u*2*math.pi*12+.6*i);r+=s*.0060*e*math.cos(u*2*math.pi*9);z+=.058*a*math.exp(-u/.11)
        elif -.05<u<0 and g>h(24.5):z-=.012*a*(1+u/.05)
    k=ss(h(22),h(23.2),t)*(1-ss(h(23.2),h(23.6),t));x+=2.6*k*math.sin(t*173);y+=2.4*k*math.sin(t*151+1);r+=.0010*k*math.sin(t*131)                 # el motor hace temblar la hoja
    z+=.010*math.sin(t*.9) if h(24)<=t<CLIC else 0;return x,y,r,z
tras=lambda x,y:np.array([[1,0,x],[0,1,y],[0,0,1]],np.float64)
def giro_en(cx,cy,s,a=0.,dx=0.,dy=0.):c_,s_=math.cos(a)*s,math.sin(a)*s;return np.array([[c_,-s_,cx-c_*cx+s_*cy+dx],[s_,c_,cy-s_*cx-c_*cy+dy],[0,0,1]],np.float64)

# ====================================================================== EL PLANO ======================================================================
def toma_de(t):
    if t>=CLIC-1e-6:return 'fin'
    if t>=h(24)-1e-6:return None
    return 'd1' if t<h(8)-1e-6 else 'd2' if t<h(12)-1e-6 else 'd3' if t<h(16)-1e-6 else 'd4' if t<h(19)-.10 else 'd5'
def nd(toma,t):q=TOMAS['d6' if toma=='fin' else toma];return int(cl((int(round(t*FPS))-q['f0'])//4,0,q['n']-1))
@functools.lru_cache(maxsize=400)
def anclas(toma,i):return json.load(open(f'{RAIZ}/{toma}/{i:04d}.json'))['anclas']
@functools.lru_cache(maxsize=16)
def semejanza(a,b,tc):
    """de los puntos de una toma a los de la otra: cuánto crece y qué punto se queda quieto"""
    A,B=anclas(a,nd(a,tc)),anclas(b,nd(b,tc));M=[];v=[]
    for k in('cara','foco','barbilla','motor','carter','bujiaI','bujiaD','mano','manoD','pieI','pieD','engraneM'):
        (x,y),(u,w)=A[k],B[k];M+=[[x,1,0],[y,0,1]];v+=[u,w]
    s,tx,ty=np.linalg.lstsq(np.array(M,float),np.array(v,float),rcond=None)[0];return s,(tx/(1-s),ty/(1-s))
FOTO=dict(cx=366,cy=606,e=.545,a=math.radians(-4.2))                            # dónde queda pegada la foto en la última hoja
def camara(t,toma):
    """de la hoja (en el lienzo) al cuadro"""
    x,y,r,z=sacude(t);S,c=1.,(540,900);a=0.
    if toma=='d1':S=1+.055*math.exp(-t/.16)
    for q,b,tc in(('d1','d2',h(8)),('d2','d3',h(12)),('d3','d4',h(16))):
        if toma==q and t>tc-.18:S2,c=semejanza(q,b,tc);S=S2**(max((t-(tc-.18))/.18,0)**2.6)
    if toma=='d5':
        S2,c2=semejanza('d5','d4',h(19));u=(t-(h(19)-.10))/.34
        if u<1:S,c=S2**((1-cl(u))**3.4),c2
        elif t>h(22.7):S,c=1+.05*ss(h(22.7),h(23.6),t),tuple(anclas('d5',nd('d5',t))['motor']);S*=9**(max((t-h(23.35))/(h(24)-h(23.35)),0)**3)
    M=giro_en(*c,S)
    if toma=='fin':
        e=1-ss(h(55.62),h(56),t) if t<h(56) else 0.;s=math.exp(e*math.log(.93/FOTO['e']))*(1+.03*(t-CLIC)/T*(e>0));tx,ty=lerp(FOTO['cx'],540,e),lerp(FOTO['cy'],880,e);M=tras(tx,ty)@giro_en(0,0,s,-FOTO['a']*e)@tras(-FOTO['cx'],-FOTO['cy'])
    return giro_en(540,900,z,r,x,y)@M@tras(-CX,-CY)
FONDO={}
def fondo_papel(marco):
    rng=np.random.default_rng(5);b=np.ones((H,W,3),f32)*PAP;lo=cv2.resize(rng.standard_normal((H//80,W//80)).astype(f32),(W,H),interpolation=cv2.INTER_CUBIC);fi=cv2.GaussianBlur(rng.standard_normal((H,W)).astype(f32),(0,0),.9)*1.8;b*=(1+.007*lo+.010*fi)[...,None]
    q=np.zeros((H,W),np.uint8);g=np.zeros((H,W),np.uint8);p=54 if marco else 90
    for x in range((CX+540)%p,W,p):cv2.line(q,(x,0),(x,H),255,1)
    for y in range((CY+900)%p,H,p):cv2.line(q,(0,y),(W,y),255,1)
    for x in range((CX+540)%(p*5),W,p*5):cv2.line(g,(x,0),(x,H),255,2)
    for y in range((CY+900)%(p*5),H,p*5):cv2.line(g,(0,y),(W,y),255,2)
    a=(q/255.*.115+g/255.*.095)[...,None].astype(f32);b=b*(1-a)+np.array([.38,.47,.56],f32)*a
    if marco:                                                                 # orilla de plano, con sus letras y números
        m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);x0,y0,x1,y1=CX+26,CY+34,CX+FW-26,CY+FH-34;d.rectangle((x0,y0,x1,y1),outline=255,width=3);d.rectangle((x0-13,y0-13,x1+13,y1+13),outline=150,width=1)
        for i in range(1,4):x=x0+(x1-x0)*i/4;d.line((x,y0-13,x,y0+10),fill=255,width=2);d.line((x,y1-10,x,y1+13),fill=255,width=2)
        for i in range(1,8):y=y0+(y1-y0)*i/8;d.line((x0-13,y,x0+10,y),fill=255,width=2);d.line((x1-10,y,x1+13,y),fill=255,width=2)
        for i in range(8):
            y=y0+(y1-y0)*(i+.5)/8
            for x in(x0+17,x1-17):d.text((x,y),'ABCDEFGH'[i],180,font=fu('fuerte',22),anchor='mm')
        for i in range(4):d.text((x0+(x1-x0)*(i+.5)/4,y0+18),str(i+1),180,font=fu('fuerte',22),anchor='mm')
        a=(np.asarray(m).astype(f32)/255*.62)[...,None];b=b*(1-a)+TIN*a
    return b
DW,DH=1400,2040
def _tinta(toma,i,n):return [cv2.imread(f'{RAIZ}/{toma}/{i:04d}_{n}_{q}.jpg')[...,::-1].astype(f32)/255 for q in('tinta','mascara')]
@functools.lru_cache(maxsize=6)
def dib(toma,i,modo):
    """un dibujo como si fuera película: cuánto papel deja ver y qué color pone encima. modo: solido | rayosx"""
    tr=np.ones((DH,DW,1),f32);co=np.zeros((DH,DW,3),f32)
    def c(n,k,fondo,inn):
        nonlocal tr,co
        t,m=_tinta(toma,i,n);tono=t[...,2:3];s=.60+.40*np.clip((tono-.25)/.6,0,1);r=m[...,1:2];col=(PAP*s+.02)*(1-r)+ROJ*(.48+.62*tono)*r;a=m[...,0:1]*fondo;tr=tr*(1-a);co=co*(1-a)+col*a
        l=np.clip(t[...,0:1]+t[...,1:2]*inn,0,1)*k;tr=tr*(1-l);co=co*(1-l)+TIN*l
    hay=lambda n:os.path.exists(f'{RAIZ}/{toma}/{i:04d}_{n}_tinta.jpg')
    if modo=='solido':c('cuerpo',1,1,.78)
    else:
        c('cuerpo',.36,.34,.36)
        if hay('tripas'):c('tripas',1,1,1)
    if hay('gorra'):c('gorra',1,1,.78)
    return tr,co
def pon_dib(cv_,tr,co,k=None):
    """k: cuánto se ve en cada renglón (para que un letrero se lea encima)"""
    x0,y0=50,36;r=cv_[y0:y0+DH];t,c=tr[:,x0:x0+W],co[:,x0:x0+W]
    if k is not None:q=k[y0:y0+DH,None,None];t,c=1-(1-t)*q,c*q
    r[:]=r*t+c
# ---------- letras y trazos sobre el papel ----------
@functools.lru_cache(maxsize=600)
def letra(txt,f,tam,sep=0):
    F=fu(f,tam);w=int(sum(F.getlength(c)+sep for c in txt)-sep if sep else F.getlength(txt))+24;a,b=F.getmetrics();m=Image.new('L',(max(w,8),a+b+8),0);d=ImageDraw.Draw(m)
    if sep:
        x=10
        for c in txt:d.text((x,2),c,255,font=F);x+=F.getlength(c)+sep
    else:d.text((10,2),txt,255,font=F)
    return np.asarray(m).astype(f32)/255
@functools.lru_cache(maxsize=80)
def titular(filas,ancho,alto=None,entre=.16):
    """letrero en Anton: cada fila es ((texto,color),…); se ajusta al ancho y todas las letras miden lo mismo de alto"""
    F=fu('anton',400);H0=F.getbbox('H');cap=H0[3]-H0[1];largo=max(sum(F.getlength(t) for t,_ in f) for f in filas);k=ancho/largo
    if alto:k=min(k,alto/cap)
    c=cap*k;paso=c*(1+entre);arr=int(c*.30);w,hh=int(largo*k)+24,int(paso*(len(filas)-1)+c+arr+c*.22);S=2;co=np.zeros((hh*S,w*S,3),f32);al=np.zeros((hh*S,w*S),f32);Fk=fu('anton',int(round(400*k*S)));bb=Fk.getbbox('H')
    for i,f in enumerate(filas):
        x=(w*S-sum(Fk.getlength(t) for t,_ in f))/2;y=(arr+i*paso)*S-bb[1]
        for t,col in f:
            m=Image.new('L',(w*S,hh*S),0);ImageDraw.Draw(m).text((x,y),t,255,font=Fk);a=np.asarray(m).astype(f32)/255;co=co*(1-a[...,None])+(ROJ if col=='r' else TIN if col=='n' else PAP)*a[...,None];al=al*(1-a)+a;x+=Fk.getlength(t)
    return cv2.resize(co,(w,hh),interpolation=cv2.INTER_AREA),cv2.resize(al,(w,hh),interpolation=cv2.INTER_AREA)
@functools.lru_cache(maxsize=40)
def etiqueta(txt,tam=40):
    """cartelito rojo con letras color papel"""
    m=letra(txt,'anton',tam,3);F=fu('anton',tam);b=F.getbbox('H');y0=b[1]+2-13;y1=b[3]+2+13;w=m.shape[1]+24;q=np.zeros((y1-y0,w),f32);q[:,12:12+m.shape[1]]=m[y0:y1];al=np.ones_like(q);return (ROJ*(1-q[...,None])+PAP*q[...,None]).astype(f32),al
def estampa(cv_,spr,cx,cy,esc=1.,ang=0.,k=1.):
    """pega un letrero con su centro en (cx,cy) del cuadro"""
    co,al=spr;hh,w=al.shape
    if k<=.003:return
    if abs(esc-1)<.002 and abs(ang)<1e-4:x,y=int(round(cx+CX-w/2)),int(round(cy+CY-hh/2))
    else:
        D=int(math.hypot(w,hh)*esc)+4;M=cv2.getRotationMatrix2D((w/2,hh/2),-math.degrees(ang),esc);M[:,2]+=D/2-w/2,D/2-hh/2;fl=cv2.INTER_LINEAR;co=cv2.warpAffine(co,M,(D,D),flags=fl);al=cv2.warpAffine(al,M,(D,D),flags=fl);x,y=int(round(cx+CX-D/2)),int(round(cy+CY-D/2));hh=w=D
    x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+hh,H)
    if x1>x0 and y1>y0:a=al[y0-y:y1-y,x0-x:x1-x,None]*k;cv_[y0:y1,x0:x1]=cv_[y0:y1,x0:x1]*(1-a)+co[y0-y:y1-y,x0-x:x1-x]*k
def golpea(cv_,spr,cx,cy,t,t0,ang=0.,de=1.55):
    """letrero que cae como sello"""
    u=t-t0
    if u<-.034:return
    if u<0:estampa(cv_,spr,cx,cy,de-(de-1.10)*(u+.034)/.034,ang,.55)
    else:estampa(cv_,spr,cx,cy,1+.10*math.exp(-u/.035)*math.cos(u*38) if u<.22 else 1.,ang,1)
def tinta_en(cv_,m,col,k=1.):
    """pinta una máscara de trazos (0–255) del tamaño del lienzo"""
    y=np.where(m.max(1)>0)[0]
    if len(y):y0,y1=y[0],y[-1]+1;a=(m[y0:y1].astype(f32)/255*k)[...,None];cv_[y0:y1]=cv_[y0:y1]*(1-a)+col*a
def trazo(m,pts,g,k=1.):
    """línea suave por los puntos (del cuadro), dibujada hasta la parte k"""
    p=np.array(pts,np.float64)+(CX,CY);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];q=cl(k)*L[-1]
    if q<=0:return
    n=int(np.searchsorted(L,q));u=np.stack([np.interp(q,L,p[:,j]) for j in(0,1)]);p=np.vstack([p[:n],u[None]]);cv2.polylines(m,[np.round(p*16).astype(np.int32).reshape(-1,1,2)],False,255,g,cv2.LINE_AA,4)
@functools.lru_cache(maxsize=16)
def curva(pts,n=14):
    """curva que pasa por todos los puntos (Catmull-Rom)"""
    p=np.array(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(p)-2):
        for u in np.linspace(0,1,n,endpoint=False):a,b,c,d=p[i-1:i+3];o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return tuple(map(tuple,o+[p[-2]]))
@functools.lru_cache(maxsize=300)
def renglon(txt,f,tam):
    m=letra(txt,f,tam);p=cv2.copyMakeBorder(m,16,16,16,16,cv2.BORDER_CONSTANT);hal=np.clip(cv2.GaussianBlur(cv2.dilate(p,np.ones((13,13),np.uint8)),(0,0),5)*1.1,0,1);return p,hal
def nota(cv_,t,t0,filas,x,y,ancla,tam=45,lado=None,rojo=False,f='fuerteI'):
    """apunte con su línea hasta la pieza: primero la línea, luego se escribe el texto. (x,y) = esquina de arriba"""
    u=(t-t0)/.30
    if u<=0:return
    paso=int(tam*1.02);an=max(letra(q,f,tam).shape[1] for q in filas)-20;der=ancla and (lado or ('i' if ancla[0]<x else 'd'))=='d'
    if ancla:
        m=np.zeros((H,W),np.uint8);xo=x+an+12 if der else x-12;yo=y+tam*.62;xe=xo+(24 if der else -24);trazo(m,[ancla,(xe,yo),(xo,yo)],3,u*2);tinta_en(cv_,m,TIN,.92);m[:]=0;c=(int((ancla[0]+CX)*16),int((ancla[1]+CY)*16));cv2.circle(m,c,int(9*16*min(1,u*4)),255,-1,cv2.LINE_AA,4);tinta_en(cv_,m,ROJ)
    n=int(max(0,u-.25)/.95*sum(map(len,filas)))
    for i,q in enumerate(filas):
        s=q[:max(0,n)] if u<1.3 else q;n-=len(q)
        if not s:break
        p,ha=renglon(s,f,tam);hh,w=p.shape;x0,y0=int(x-26+CX),int(y+i*paso-18+CY);x1,y1=min(x0+w,W),min(y0+hh,H);a=max(0,-x0);r=cv_[y0:y1,x0+a:x1];b=ha[:y1-y0,a:x1-x0,None]*.86;r[:]=r*(1-b)+PAP*b;b=p[:y1-y0,a:x1-x0,None];r[:]=r*(1-b)+(ROJ if rojo else TIN)*b
# ---------- la pantalla del celular dibujado ----------
@functools.lru_cache(maxsize=64)
def pantalla(n,hund):
    """interfaz a tinta con el botón «HASLO»: n toques, hund = botón hundido"""
    w,hh=600,1200;m=Image.new('RGB',(w,hh),(247,243,234));d=ImageDraw.Draw(m);k=(26,24,23);r=(204,31,23);g=(196,190,178);d.text((w/2,92),'video nuevo',k,font=fu('fuerteI',66),anchor='mm');d.line((60,150,w-60,150),fill=k,width=4)
    for i,a in enumerate((420,330,380)):y=205+i*66;d.rounded_rectangle((60,y,60+a,y+34),17,fill=g)
    d.text((w/2,585),f'×{n}' if n else '',r if n else k,font=fu('anton',210),anchor='mm');q=9 if hund else 0;x0,y0,x1,y1=52+q,800+q,w-52-q,1050-q
    if not hund:d.rounded_rectangle((x0,y0+18,x1,y1+18),60,fill=(120,18,14))
    d.rounded_rectangle((x0,y0,x1,y1),60,fill=(160,22,16) if hund else r);d.text((w/2,(y0+y1)/2),'HASLO',(247,243,234),font=fu('anton',158-q),anchor='mm');return np.asarray(m).astype(f32)/255
def pon_pantalla(cv_,quad,n,hund,k=1.):
    w,hh=600,1200;s=np.float32([[0,0],[w,0],[w,hh],[0,hh]]);d=np.float32(quad)+np.float32([CX,CY]);M=cv2.getPerspectiveTransform(s,d);im=pantalla(n,hund);tam=np.hypot(*(d[1]-d[0]))/w
    if tam<.6:im=cv2.GaussianBlur(im,(0,0),.42/tam)
    a=np.zeros((hh,w),f32);cv2.rectangle(a,(3,3),(w-4,hh-4),1.,-1);x0,y0=np.floor(d.min(0)).astype(int)-2;x1,y1=np.ceil(d.max(0)).astype(int)+2;x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,W),min(y1,H)
    if x1-x0<2 or y1-y0<2:return
    M=tras(-x0,-y0)@M;co=cv2.warpPerspective(im,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);al=cv2.warpPerspective(a,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)[...,None]*k;cv_[y0:y1,x0:x1]=cv_[y0:y1,x0:x1]*(1-al)+co*al
def poligono(pts,suave=1.5):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((np.array(pts)+(CX,CY))*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(f32)/255
# ---------- firma ----------
FIRMA=[((-.95,-.52),(-.6,-.60),(-.22,-.55)),
       ((1.42,-1.62),(1.28,-2.02),(.92,-2.16),(.42,-1.82),(.10,-1.12),(.16,-.36),(.62,.02),(1.18,-.12),(1.62,-.55),(2.02,-1.22),(2.26,-1.96),(2.12,-2.32),(1.94,-1.90),(1.88,-.95),(1.96,-.18),(2.22,-.02),(2.52,-.30),(2.86,-.80),(3.12,-.98)),
       ((3.22,-.86),(2.92,-1.02),(2.62,-.66),(2.62,-.18),(2.88,.02),(3.14,-.32),(3.27,-.90),(3.22,-.38),(3.34,-.02),(3.62,-.26),(3.86,-.94),(3.80,-.40),(3.94,-.02),(4.22,-.16),(4.48,-.92),(4.42,-.38),(4.56,-.02),(4.82,-.22),(5.08,-.62)),
       ((5.52,-.84),(5.22,-1.02),(4.96,-.66),(4.96,-.18),(5.20,.02),(5.46,-.34),(5.64,-1.30),(5.76,-2.30),(5.62,-1.20),(5.58,-.34),(5.74,-.02),(6.06,-.22),(6.44,-.62)),
       ((.20,.62),(1.8,.40),(3.9,.36),(6.5,.52),(4.6,.62),(3.2,.80))]
def firma(cv_,k,x,y,u,g=8):
    m=np.zeros((H,W),np.uint8);C=[[(x+a*u,y+b*u) for a,b in curva(s)] for s in FIRMA];L=[sum(math.dist(a,b) for a,b in zip(c,c[1:])) for c in C];q=k*sum(L)
    for c,l in zip(C,L):
        if q<=0:break
        trazo(m,c,g,q/l);q-=l
    tinta_en(cv_,m,ROJ)
# ---------- textos del plano ----------
T1=((('NO SÉ CÓMO','n'),),(('TE VES.','n'),));T2=((('PERO SÉ','n'),),(('CÓMO ','n'),('ERES.','r')))
def flecha_scan(cv_,y):
    yy=np.arange(H,dtype=f32)-(y+CY);a=(np.exp(-(yy/2.2)**2)+.20*np.exp(-np.clip(-yy,0,None)/38)*(yy<0))[:,None,None];x=np.clip((np.arange(W)-CX-150)/40,0,1)*np.clip((CX+930-np.arange(W))/40,0,1);a=a*x[None,:,None].astype(f32);cv_[:]=cv_*(1-a)+ROJ*a
def hoja(t,toma):
    n=t/T;i=nd(toma,t);cv_=FONDO['marco' if toma in('d1','d5','fin') else 'detalle'].copy();yy=np.arange(H,dtype=f32)-CY
    A=anclas('d6' if toma=='fin' else toma,i)
    if toma=='d1':
        if n<4.4:pon_dib(cv_,*dib('d1',i,'solido'))
        else:
            y=lerp(560,1700,ss(4.25,5.5,n));m=np.clip((y-yy[36:36+DH])/26,0,1)[:,None,None]
            if m.min()>=1:pon_dib(cv_,*dib('d1',i,'rayosx'))
            else:
                a,b=dib('d1',i,'solido'),dib('d1',i,'rayosx');pon_dib(cv_,a[0]*(1-m)+b[0]*m,a[1]*(1-m)+b[1]*m);flecha_scan(cv_,y)
        if n<4:
            estampa(cv_,titular(T1,860,146),540,414);r=np.zeros((H,W),np.uint8)
            if n>1.0:p=[(A['cara'][0]+math.cos(a)*(206+6*math.sin(3*a))-4,A['cara'][1]+16+math.sin(a)*(196+7*math.cos(2*a))) for a in np.linspace(-2.2,4.45,60)];trazo(r,p,9,ss(1.0,2.1,n))
            if n>3:trazo(r,curva(((132,362),(310,332),(520,350),(740,322),(950,340))),26,ss(3.0,3.42,n))
            if n>3.4:trazo(r,curva(((268,532),(430,506),(600,526),(826,494))),26,ss(3.4,3.8,n))
            tinta_en(cv_,r,ROJ,.93);estampa(cv_,etiqueta('FIG. 1 · TÚ'),540,190)
        else:
            golpea(cv_,titular(T2,860,138,.27),540,412,t,h(4));estampa(cv_,etiqueta('ASÍ FUNCIONAS TÚ POR DENTRO'),540,190,1+.25*math.exp(-(n-4)/.12))
            nota(cv_,t,h(4.6),('ideas',),56,742,A['foco'],52);nota(cv_,t,h(5.0),('ganas',),52,1262,A['motor'],52);nota(cv_,t,h(5.4),('su herra-','mienta'),800,1130,(A['pantalla'][2][0]-24,A['pantalla'][2][1]-40),50)
    elif toma=='d2':
        pon_dib(cv_,*dib('d2',i,'rayosx'));f=A['foco']
        if n>9:                                                               # el foco se prende: rayitas de idea
            r=np.zeros((H,W),np.uint8);par=1 if (n<9.15 or n>9.3) else 0
            for j in range(9):a=-math.pi/2+(j-4)*.52+.04*math.sin(i*2.1+j);r0,r1=150,150+(44 if (i//2+j)%2 else 62)*ss(9,9.35,n);trazo(r,[(f[0]+math.cos(a)*r0,f[1]+math.sin(a)*r0),(f[0]+math.cos(a)*r1,f[1]+math.sin(a)*r1)],9)
            tinta_en(cv_,r,ROJ,.95*par)
        preguntas(cv_,t,A);c=int(cl(math.floor((n-8.5)/.075)+1,0,21)) if n>8.5 else 0;golpea(cv_,titular(((( str(c),'r'),(' PREGUNTAS','n')),),900,190),540,344,t,h(8.12));estampa(cv_,etiqueta('FIG. 2 · TU CABEZA'),540,198)
        nota(cv_,t,h(9.0),('tapa:','siempre','abierta'),856,500,(A['gorra'][0]+196,A['gorra'][1]+40),48);nota(cv_,t,h(9.4),('ruido','normal:','«ajajaj»'),826,1236,A['engrane2'],48);nota(cv_,t,h(9.8),('engranes:','preguntas'),18,1000,A['engrane'],46)
    elif toma=='d3':
        pon_dib(cv_,*dib('d3',i,'rayosx'),.10+.90*np.clip((yy-560)/110,0,1));golpea(cv_,titular(((('«ME RINDO»:','n'),),(('0','r'),(' VECES','n'))),760,150),540,412,t,h(12.12));estampa(cv_,etiqueta('FIG. 3 · TU MOTOR'),540,198)
        nota(cv_,t,h(12.6),('pistones:','ganas'),14,770,A['piston'],48);nota(cv_,t,h(13.1),('aceite: 10','«porfa»'),796,1290,(A['carter'][0]+92,A['carter'][1]-52),48);nota(cv_,t,h(13.6),('reversa:','no trae'),842,800,A['engraneM'],48)
    elif toma=='d4':
        q=np.array(A['pantalla']);c=q.mean(0);m=poligono(c+(q-c)*[1.13,1.075]);m=cv2.GaussianBlur(m,(0,0),3)[36:36+DH,:];a,b=dib('d4',i,'rayosx'),dib('d4',i,'solido');M=np.zeros((DH,DW,1),f32);M[:,50:50+W,0]=m;tr,co=a[0]*(1-M)+b[0]*M,a[1]*(1-M)+b[1]*M;pon_dib(cv_,tr,co,np.maximum(.08+.92*np.clip((yy-398)/50,0,1),0))
        k=sum(n>=a for a in TOQUES);hu=any(0<=n-a<.20 for a in TOQUES);pon_pantalla(cv_,q,k,hu);ondas(cv_,n,q)
        golpea(cv_,titular(((('1','r'),(' CELULAR','n')),),760,150),540,330,t,h(16.1));estampa(cv_,etiqueta('FIG. 4 · TU HERRAMIENTA'),540,198)
        nota(cv_,t,h(16.5),('arranque:','«haslo» ×6'),790,1180,tuple(q[2]-(18,150)),46,'i');nota(cv_,t,h(17.2),('compu:','no hizo','falta'),826,610,(q[1][0]+22,q[1][1]+330),50,'i')
    elif toma=='d5':
        pon_dib(cv_,*dib('d5',i,'rayosx'));pon_pantalla(cv_,A['pantalla'],6,0);g=ss(22,23.6,n)
        if g>0:
            x,y=A['motor'];X=np.arange(W,dtype=f32)-CX-x;Y=yy-y;a=(np.exp(-(X[None]**2+Y[:,None]**2)/(2*(90+210*g)**2))*.86*g)[...,None];cv_[:]=cv_*(1-a)+cv_*np.array([1.0,.20,.12],f32)*a
        tabla(cv_,n);nota(cv_,t,h(19.4),('tapa:','abierta'),72,440,(A['gorra'][0]-120,A['gorra'][1]+30),42,'d');nota(cv_,t,h(19.7),('engranes:','21 preguntas'),64,730,A['engrane'],42,'d');nota(cv_,t,h(20.0),('motor: no','se rinde'),66,1020,A['motor'],42,'d');nota(cv_,t,h(20.3),('foco:','ideas'),806,470,A['foco'],42);nota(cv_,t,h(20.6),('1 celular',),812,760,(A['pantalla'][1][0],A['pantalla'][1][1]+40),42);nota(cv_,t,h(20.9),('reversa:','no trae'),806,1000,A['engraneM'],42)
        golpea(cv_,titular(((('1 CELULAR × «HASLO»','n'),),),800,96),500,306,t,h(19.25))
        if n>19.6:golpea(cv_,titular(((('6','r'),),),60,62),930,262,t,h(19.75))
        golpea(cv_,titular(((('= ','n'),('16 VIDEOS','r')),),680,140),540,1384,t,h(21));golpea(cv_,titular(((('EN 6 DÍAS','n'),),),400,86),540,1518,t,h(22));estampa(cv_,etiqueta('TÚ, VISTA COMPLETA'),540,198)
    else:final(cv_,t,n)
    return cv_
_r=np.random.default_rng(21);PRE=[(8.5+i*.075,(-1 if i%2 else 1)*_r.uniform(.45,1.25),_r.uniform(.55,1.25),_r.uniform(-.35,.35),int(_r.choice([84,104,126])),i%3==0) for i in range(21)]
def preguntas(cv_,t,A):
    """las 21 preguntas salen brincando por debajo de la gorra, una por una, a los dos lados"""
    x0,y0=A['coronilla'][0],A['coronilla'][1]+10
    for t0,vx,vy,a,tam,ro in PRE:
        u=t-h(t0)
        if 0<=u<.66:
            m=letra('?','anton',tam);x=x0+(150 if vx>0 else -150)*min(1,u/.04)+vx*560*u;y=y0-vy*620*u+1250*u*u;k=min(1,u/.04)*(1-ss(.46,.66,u));estampa(cv_,((ROJ if ro else TIN)*m[...,None],m),x,y,1,a+u*vx*1.6,k)
def ondas(cv_,n,q):
    """círculo que se abre en cada toque"""
    q=np.array(q,float);c=q[0]*.5*.23+q[1]*.5*.23+q[2]*.5*.77+q[3]*.5*.77
    for a in TOQUES:
        u=(n-a)/.55
        if 0<=u<1:m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int((c[0]+CX)*16),int((c[1]+CY)*16)),(int((130+150*u)*16),int((60+110*u)*16)),4,0,360,255,max(2,int(11*(1-u))),cv2.LINE_AA,4);tinta_en(cv_,m,ROJ,.9*(1-u))
CEL=[('PLANO N.º','17'),('MODELO','único'),('REPUESTOS','no hay'),('ESCALA','1 : 1'),('FUENTE','71 mensajes tuyos')]
def tabla(cv_,n):
    """el cuadro de datos que llevan los planos"""
    x0,y0,x1,y1=64,1640,1016,1812;m=np.zeros((H,W),np.uint8);k=ss(19.6,20.8,n);c=[x0,x0+146,x0+316,x0+506,x0+650,x1]
    if k<=0:return
    trazo(m,[(x0,y0),(x1,y0),(x1,y1),(x0,y1),(x0,y0)],3,k)
    for i in range(1,5):trazo(m,[(c[i],y0),(c[i],y1)],2,k*1.4-i*.1)
    tinta_en(cv_,m,TIN)
    for i,(a,b) in enumerate(CEL):
        q=cl((n-20.2-i*.25)/.4)
        if q>0:
            s=letra(a,'fuerte',22);estampa(cv_,(TIN*s[...,None],s),(c[i]+c[i+1])/2,y0+42,1,0,q*.85);g=min(52,int(52*(c[i+1]-c[i]-12)/max(letra(b,'fuerteI',52).shape[1]-20,1)));s=letra(b,'fuerteI',g);estampa(cv_,((ROJ if i in(0,2) else TIN)*s[...,None],s),(c[i]+c[i+1])/2,y0+112,1,0,q)
# ---------- la última hoja ----------
def final(cv_,t,n):
    e,X,Y=.90,852,1034;tr,co=dib('d6',0,'solido');A=anclas('d6',0);px,py=(A['pieI'][0]+A['pieD'][0])/2,A['pieI'][1]+16        # el dibujo, ya con carita, a la derecha
    M=np.float64([[e,0,X-e*(px+160)+CX],[0,e,Y-e*(py+60)+CY]]);tr2=cv2.warpAffine(tr,M,(W,H),flags=cv2.INTER_AREA,borderValue=1.)[...,None];co2=cv2.warpAffine(co,M,(W,H),flags=cv2.INTER_AREA);cv_[:]=cv_*tr2+co2
    golpea(cv_,titular(((('TÚ PONES LAS ','n'),('IDEAS.','r')),),950,122),540,1168,t,h(57));golpea(cv_,titular(((('YO LAS DIBUJO.','n'),),),720,122),540,1316,t,h(59))
    firma(cv_,cl((n-60.4)/1.9),486,1526,54);nota(cv_,t,h(61.6),('hecho desde','1 celular'),92,1440,None,48)
def pon_foto(o,M,t):
    """la foto impresa, con su orilla blanca y su sombra, puesta directo en el cuadro para que se vea nítida"""
    w,hh=1080,1350;b=46;im=IMPRESA;F=tras(CX,CY);Q=M@F@tras(FOTO['cx'],FOTO['cy'])@giro_en(0,0,FOTO['e'],FOTO['a'])@tras(-(w/2+b),-(hh/2+b));s=math.hypot(Q[0,0],Q[1,0]);k=1
    while s*k*2<=1.05:k*=2
    if k>1:im=IMPR[k]
    Q2=Q@np.diag([k,k,1.])@tras(.5-.5/k,.5-.5/k);S=IMPR_S;QS=tras(9*s,15*s)@Q@tras(-80,-80)@np.diag([4,4,1.]);sh=cv2.warpAffine(S,QS[:2],(FW,FH),flags=cv2.INTER_LINEAR)[...,None]*.42;o=o*(1-sh)+o*np.array([.45,.42,.38],f32)*sh
    al=cv2.warpAffine(np.ones(im.shape[:2],f32),Q2[:2],(FW,FH),flags=cv2.INTER_LINEAR)[...,None];return o*(1-al)+cv2.warpAffine(im,Q2[:2],(FW,FH),flags=cv2.INTER_LINEAR)
IMPRESA=None;IMPR={};IMPR_S=None
def imprime():
    """saca la foto de familia del propio edit, en el momento del clic"""
    global IMPRESA,IMPR_S
    f=f'{RAIZ}/impresa.npy'
    im=np.load(f) if os.path.exists(f) else negro(CLIC-1e-4,foto=1)[150:1500].astype(f32)/255
    if not os.path.exists(f):np.save(f'{f}.{os.getpid()}.npy',im);os.replace(f'{f}.{os.getpid()}.npy',f)
    IMPRESA=cv2.copyMakeBorder(im,46,46,46,46,cv2.BORDER_CONSTANT,value=(.985,.982,.970));q=IMPRESA
    for k in(2,4):q=cv2.resize(q,(q.shape[1]//2,q.shape[0]//2),interpolation=cv2.INTER_AREA);IMPR[k]=q
    m=np.zeros(((q.shape[0]*4+160)//4,(q.shape[1]*4+160)//4),f32);m[20:-20,20:-20]=1;IMPR_S=cv2.GaussianBlur(m,(0,0),7)
def papel(t):
    toma=toma_de(t);o=hoja(t,toma);M0,M1=camara(t,toma),camara(t+.6/FPS,toma) if not(toma=='fin' and t<h(56)<=t+.6/FPS) else camara(t,toma);p=np.array([[CX,CY,1],[CX+FW,CY+FH,1],[CX+FW,CY,1],[CX,CY+FH,1]],np.float64).T;d=np.abs((M1@p-M0@p)[:2]).max();N=int(cl(math.ceil(d/3.2),1,26));r=0
    for i in range(N):
        M=lerp(M0,M1,i/N);q=cv2.warpAffine(o,M[:2],(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if toma=='fin':q=pon_foto(q,M,t)
        r=r+q
    r=r/N
    if toma=='fin' and t>h(56):                                                # las cintas van encima de la foto
        for x,y,a,t0 in((FOTO['cx']-276,FOTO['cy']-344,-.62,56.35),(FOTO['cx']+246,FOTO['cy']-384,.50,56.7)):
            if n_(t)>t0:r=cinta(r,M0,x,y,a,(n_(t)-t0)/.35)
    r=r*VINP
    if toma=='fin':u=t-CLIC;r=r+(1-r)*.92*math.exp(-u/.075)                                  # un solo destello, el de la cámara
    if toma=='d5':r=r*(1-ss(h(23.40),h(23.95),t)*.88)                                  # se mete al motor y se apaga
    r=r+GRANO[int(t*FPS)%7][...,None]*.010;return (np.clip(r,0,1)*255+.5).astype(np.uint8)
n_=lambda t:t/T
def cinta(o,M,x,y,a,k):
    k=cl(k*3);w,hh=170,48;e=1+.5*(1-k);Q=M@tras(CX+x,CY+y)@giro_en(0,0,e,a)@tras(-w/2,-hh/2);q=np.ones((hh,w,3),f32)*np.array([.90,.83,.60],f32);q[:,::9]*=.95;al=np.full((hh,w),.72,f32);A=cv2.warpAffine(al,Q[:2],(FW,FH),flags=cv2.INTER_LINEAR)[...,None]*k;return o*(1-A)+cv2.warpAffine(q,Q[:2],(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*A
# ====================================================================== LO NEGRO ======================================================================
@functools.lru_cache(maxsize=60)
def lee(c,n,p):
    im=cv2.imread(f'{RAIZ}/{c}/{n:04d}_{p}.jpg')
    if im is None:raise FileNotFoundError(f'{c}/{n}_{p}')
    return E.MAT[im[...,1]] if p=='mate' else E.ACE[im[...,1]] if p=='acento' else E.DEC[im[...,::-1]]
@functools.lru_cache(maxsize=600)
def info(c,n):return json.load(open(f'{RAIZ}/{c}/{n:04d}.json'))
@functools.lru_cache(maxsize=16)
def rango(c):q=sorted(int(f[:-5]) for f in os.listdir(f'{RAIZ}/{c}') if f.endswith('.json'));return q[0],q[-1]
def cuad(c,t):a,b=rango(c);n=int(round(t*FPS));return int(cl(n-(n-a)%2,a,b))
def piso(cam,z=0.):d,cy,fov,p=E.CAM[cam] if isinstance(cam,str) else (cam['d'],cam['y'],cam['fov'],cam['piso']);foc=FH/2/math.tan(math.radians(fov/2));alto=2*d*math.tan(math.radians(fov/2));return FH-(cy+p)/alto*FH+foc*cy/(d-z)
def dorado(im):
    """en el carro solo se queda a color lo dorado y lo rojo"""
    R,G,B=im[...,0],im[...,1],im[...,2];m=np.maximum(np.maximum(R,G),B)+1e-4;return np.maximum(np.clip((.36-G/m)/.10,0,1)*np.clip((R/m-.9)/.1,0,1)*np.clip((.5-B/m)/.1,0,1),np.clip((R/m-.85)/.15,0,1)*np.clip((.16-B/m)/.06,0,1)*.85)
def capa(c,t,luz,gl=0.,e=1.,X=540,Y=1500,org=None,ey=None,rot=0.,vel=(0,0),yo=None):
    """una capa iluminada: org (punto del piso, en el cuadro) queda en (X,Y), con tamaño e. gl = cuánto color (0 = blanco y negro con un solo acento)"""
    n=cuad(c,t);j=info(c,n);b=j['caja']
    if not b:return None
    col=None
    for p,k in luz.items():
        if k<.002:continue
        im=lee(c,n,p)
        if gl<1 and p!='faros':m=np.maximum(dorado(im) if c=='grande' else lee(c,n,'acento'),gl)[...,None];g=(im@LUM)[...,None];im=g+(im-g)*m
        col=im*k if col is None else col+im*k
    al=lee(c,n,'mate')
    if col is None:col=np.zeros(al.shape+(3,),f32)
    mx=(CAPAS[c].get('ancho',1620)-FW)//2;org=org or (540,yo or piso(CAPAS[c]['cam']));ey=ey or e;x,y=b[0]-mx-org[0],b[1]-MY-org[1];w,hh=max(2,round(b[2]*e)),max(2,round(b[3]*ey));f=cv2.INTER_AREA if e<1 else cv2.INTER_LINEAR
    if (w,hh)!=(b[2],b[3]):col=cv2.resize(col,(w,hh),interpolation=f);al=cv2.resize(al,(w,hh),interpolation=f)
    x,y=X+x*e,Y+y*ey
    if abs(rot)>.003:
        cx,cy=x+w/2,y+hh/2;D=int(math.hypot(w,hh))+6;M=cv2.getRotationMatrix2D((w/2,hh/2),-math.degrees(rot),1);M[:,2]+=D/2-w/2,D/2-hh/2;col=cv2.warpAffine(col,M,(D,D));al=cv2.warpAffine(al,M,(D,D));x,y=cx-D/2,cy-D/2
    v,vy=int(abs(vel[0])),int(abs(vel[1]))
    if v>3 or vy>3:a,s=v+2,vy+2;col=cv2.blur(cv2.copyMakeBorder(col,s,s,a,a,cv2.BORDER_CONSTANT),(v+1,vy+1));al=cv2.blur(cv2.copyMakeBorder(al,s,s,a,a,cv2.BORDER_CONSTANT),(v+1,vy+1));x-=a;y-=s
    return col,al,int(round(x+CX)),int(round(y+CY))
def refleja(ref,q,Y,k=1.):
    """la misma capa de cabeza, borrosa, debajo de su línea de piso"""
    col,al,x,y=q;yp=int(Y+CY);fondo=yp-y;a=max(0,fondo-(H-yp)-4);fondo=min(fondo,al.shape[0])
    if fondo-a>4:pega(ref,(cv2.GaussianBlur(cv2.flip(col[a:fondo],0),(0,0),2.4)*k,cv2.GaussianBlur(cv2.flip(al[a:fondo],0),(0,0),2.4)*k,x,int(2*yp-(y+fondo))))
def palabra(filas,ancho,y0,alto,sep=14,entre=26):
    """letras gigantes, cada una por separado: relleno, orilla y esquina. Respeta tildes, eñes y puntos"""
    F=ImageFont.truetype(FU['anton'],1000);b=F.getbbox('H');top,cap=b[1],b[3]-b[1];out=[]
    for fi,(w,an_) in enumerate(zip(filas,ancho if isinstance(ancho,tuple) else (ancho,)*len(filas))):
        L=[F.getbbox(c) for c in w];an=[q[2]-q[0] if c!=' ' else 150 for c,q in zip(w,L)];k=(an_-sep*(len(w)-1))/sum(an);ky=alto/cap;x=(FW-an_)/2+CX;y=y0+fi*(alto+entre)+CY
        for c,q,a in zip(w,L,an):
            if c!=' ':
                m=Image.new('L',(a+80,q[3]-q[1]+80),0);ImageDraw.Draw(m).text((40-q[0],40-q[1]),c,255,font=F);src=cv2.GaussianBlur(np.asarray(m).astype(f32)/255,(0,0),max(.28/k,.01));M=np.array([[k,0,x-40*k],[0,ky,y+(q[1]-top-40)*ky]],f32);r=np.clip(cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LINEAR),0,1)
                er=cv2.erode((r*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(f32)/255;o=np.clip(r-cv2.GaussianBlur(er,(0,0),.8),0,1);ys,xs=np.where(r>.004);y1,y2,x1,x2=ys.min(),ys.max()+1,xs.min(),xs.max()+1;out.append((r[y1:y2,x1:x2],o[y1:y2,x1:x2],(x1,y1)))
            x+=a*k+sep
    return out
PAL={'vendes':(('VENDES',),1000,170,600),'creas':(('CREAS',),1000,170,600),'suenas':(('SUEÑAS',),1000,250,560),'puedes':(('SÉ QUE','PUEDES.'),(840,1000),236,232)}
BLO=[('vendes',24,32),('creas',32,40),('suenas',40,48),('chat',48,52),('puedes',52,55)]
def rotulo(cv_,txt,y,k,tam=62,sep=6,col=None):
    if k<=.003:return
    m=letra(txt,'anton',tam,sep);hh,w=m.shape;x0,y0=int(540+CX-w/2),int(y+CY-hh/2);r=cv_[y0:y0+hh,x0:x0+w];r[:]=r*(1-.85*cv2.GaussianBlur(m,(0,0),7)[...,None]*k)+(m*k)[...,None]*(1 if col is None else col)
def impreso(cv_,i,cx,cy,ang,esc,k=1.,vel=(0,0)):
    """foto de la persona como impresión con orilla blanca; tapa las letras y les deja sombra"""
    im=FOTOS[i];hh,w=im.shape[:2];r=im;s=esc
    if s<=.75:r=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);s=1.;hh,w=r.shape[:2]
    D=int(math.hypot(w,hh)*s)+60;M=cv2.getRotationMatrix2D((w/2,hh/2),-math.degrees(ang),s);M[:,2]+=D/2-w/2,D/2-hh/2;col=cv2.warpAffine(r,M,(D,D),flags=cv2.INTER_LINEAR);al=cv2.warpAffine(np.ones((hh,w),f32),M,(D,D),flags=cv2.INTER_LINEAR);v=int(max(abs(vel[0]),abs(vel[1])))
    if v>3:f=(int(abs(vel[0]))+1,int(abs(vel[1]))+1);col=cv2.blur(col,f);al=cv2.blur(al,f)
    x,y=int(round(cx+CX-D/2)),int(round(cy+CY-D/2));pega(cv_,(np.zeros((D,D,3),f32),cv2.GaussianBlur(al,(0,0),22)*.75*k,x+10,y+20));pega(cv_,(col*k,al*k,x,y))
# ---------- las portadas en la pantalla ----------
def en_pantalla(cv_,quad,t,k=1.):
    n=t/T;i=cual(n);d_=.5 if i<8 else .25;u=(n-SALEN[i])/d_;a=PORT[i]
    if i>0 and u<.42:                                                          # la nueva sube y empuja a la anterior, como al deslizar el dedo
        s=int(1280*ss(0,1,u/.42)**.8);b=PORT[i-1];a=np.concatenate([b[s:],PORT[i][:s]],0)
        a=cv2.blur(a,(1,max(1,int(60*(1-u/.42)))))
    w,hh=640,1280;S=np.float32([[0,0],[w,0],[w,hh],[0,hh]]);d=np.float32(quad)+np.float32([CX,CY]);M=cv2.getPerspectiveTransform(S,d);tam=np.hypot(*(d[1]-d[0]))/w
    if tam<.75:a=cv2.GaussianBlur(a,(0,0),.40/tam)
    x0,y0=np.floor(d.min(0)).astype(int)-2;x1,y1=np.ceil(d.max(0)).astype(int)+2;x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,W),min(y1,H)
    if x1-x0<2 or y1-y0<2:return
    M=tras(-x0,-y0)@M;co=cv2.warpPerspective(a,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);al=cv2.warpPerspective(ESQ,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)[...,None]
    pul=1+(.35 if i<8 else .10)*math.exp(-u*d_*T/.05);cv_[y0:y1,x0:x1]=cv_[y0:y1,x0:x1]*(1-.94*al)+co*al*k*pul
LET=None;PORT=None;FOTOS=None;ESQ=None;VIN=None;VINP=None;GRANO=None
def ini(raiz):
    global RAIZ,LET,PORT,FOTOS,ESQ,VIN,VINP,GRANO
    RAIZ=raiz;LET={k:palabra(*v) for k,v in PAL.items()};L=lambda f:lin(cv2.imread(f)[...,::-1].astype(f32)/255);PORT=[L(f'{AQUI}/assets/portadas/{i:02d}.jpg')*.95 for i in range(1,17)]
    FOTOS=[cv2.copyMakeBorder(np.clip(L(f'{AQUI}/assets/foto_{i}.jpg')*1.25,0,1)*.9,36,36,36,36,cv2.BORDER_CONSTANT,value=(.80,.79,.76)) for i in(1,2)]
    m=Image.new('L',(640,1280),0);ImageDraw.Draw(m).rounded_rectangle((3,3,636,1276),58,fill=255);ESQ=np.asarray(m).astype(f32)/255
    y,x=np.mgrid[0:FH,0:FW].astype(f32);r=np.hypot((x-540)/540*.72,(y-900)/960);VIN=(1-.42*np.clip((r-.55)/.75,0,1)**1.6)[...,None];VINP=(1-.11*np.clip((r-.50)/.85,0,1)**1.5)[...,None];g=np.random.default_rng(3);GRANO=[g.standard_normal((FH,FW)).astype(f32) for _ in range(7)];FONDO['marco'],FONDO['detalle']=fondo_papel(1),fondo_papel(0)
def letras(cv_,k,b,vis):
    m=np.zeros((H,W),f32)
    for q,o,(x,y) in LET[k]:m[y:y+q.shape[0],x:x+q.shape[1]]+=q*(.030*vis+1.55*b)+o*(.20*vis+.8*b)
    cv_+=m[...,None];return m
arco=lambda u,a,b,alto:(lerp(a[0],b[0],u),lerp(a[1],b[1],u)-alto*4*u*(1-u))
def negro_lienzo(t):
    n=t/T;blo,a,b=next(q for q in BLO if q[1]*T-1e-6<=t<q[2]*T-1e-6);u=t-h(a);cv_=np.zeros((H,W,3),f32);g=cola(t,.13,lambda q:q>=h(a)-.01);yf={'vendes':1452,'creas':1436,'suenas':1428,'chat':1500,'puedes':1476}[blo]
    fin=1-ss(h(b)-.11,h(b)-.01,t) if blo in('vendes','creas') else 1-ss(h(b)-.05,h(b),t) if blo=='suenas' else 1.
    prende=ss(-.001,.04,u) if blo!='chat' else .55*ss(0,.5,u);yy=np.arange(H,dtype=f32)-CY;pared=.0022+.0050*np.exp(-((yy-520)/520)**2);pis=.0095+.012*np.clip((yy-yf)/(FH-yf),0,1);m=np.clip((yy-yf+26)/52,0,1);m=m*m*(3-2*m);cv_[:]=((pared*(1-m)+pis*m)*prende)[:,None,None]
    ref=np.zeros((H,W,3),f32);dib_=[];s=np.zeros((H,W),f32)
    if blo in PAL:
        bl=(1+.65*math.exp(-u/.10))*(1+.22*cola(t,.09,lambda q:q>h(a)+.2))*fin
        if blo=='suenas':bl*=.86
        L=letras(cv_,blo,bl,fin);r=cv2.GaussianBlur(cv2.resize(cv2.flip(L,0),(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),sigmaX=7,sigmaY=26);r=cv2.resize(r,(W,H));d=int(2*(yf+CY)-H);rl=np.zeros_like(r)
        if d<0:rl[:H+d]=r[-d:]
        else:rl[d:]=r[:H-d]
        ref+=rl[...,None]*.9
    barre=lambda t1,dur=.15:-1700*cl((t-(t1-dur))/dur)**2.4                      # se va barrido a la izquierda justo antes del golpe
    if blo=='vendes':
        if n<28:
            sal=cl((t-(h(28)-.13))/.13)**2.2;v=250*sal
            impreso(cv_,0,436-1500*sal,972-40*sal,-.105-.5*sal,.62*(1+.42*math.exp(-u/.040)),vel=(v,0))
            w=t-(h(26)-.10)
            if w>0:q=max(0,1-w/.10);impreso(cv_,1,668+1500*sal+430*q,1024+760*q,.085+.5*sal+.55*q,.62*(1+.30*q**1.3+.05*math.exp(-max(0,t-h(26))/.05)*(t>=h(26))),1,vel=(v+60*q,90*q))
        else:
            w=t-h(28);gl=ss(h(30)-.01,h(30)+.05,t);dx=barre(h(32));vx=abs(barre(h(32))-(-1700*cl((t+1/FPS-(h(32)-.15))/.15)**2.4));lu=dict(contra=(1.0*(1+.5*g)+.25*gl)*fin,frente=(.30+.42*g+.42*gl)*fin)
            for c,X in(('vA',290),('vB',806)):
                e=.755*(1+.10*math.exp(-w/.05));q=capa(c,t,lu,gl,e,X+dx,yf+12,vel=(vx,0));refleja(ref,q,yf+12);dib_.append(q)
        rot=('TUS LOCIONES · TUS FOTOS',1526,ss(h(24.4),h(24.7),t)*fin)
    elif blo=='creas':
        gl=ss(h(38)-.01,h(38)+.05,t);dx=barre(h(40));vx=abs(dx-(-1700*cl((t+1/FPS-(h(40)-.15))/.15)**2.4));en=salta(u+.05,20,.5);e=.735;Yc=930+90*(1-en);k=cuad('cel',t);lu=dict(contra=1.0*(1+.4*g)*fin,frente=.35*fin);q=capa('cel',t,lu,1,e,540+dx,Yc,org=(540,997),vel=(vx,0));dib_.append(q);refleja(ref,q,yf+8,.8)
        pan=np.array(info('cel',k)['anclas']['pantalla'],float)-(MX,MY);pan=(pan-(540,997))*e+(540+dx,Yc);dib_.append(('pantalla',pan))
        for c,t1,X,e,hh in(('chepe',34,196,.60,430),('lupe',36,884,.60,430),('canelo',38,540,.50,330)):
            w=(t-(h(t1)-.24))/.24
            if w>0:
                fin_=(X,yf+(26 if c=='canelo' else 4));p=arco(min(w,1),(540,1240),fin_,hh);p2=arco(min(w+1/FPS/.24,1),(540,1240),fin_,hh);z=lerp(.12,1,min(1,w)**.7);q_=t-h(t1);sq=.15*math.exp(-q_/.06)*math.cos(q_*30) if q_>=0 else -.10*math.sin(math.pi*w);lu=dict(contra=(.62 if c=='canelo' else .95)*(1+.5*g)*fin,frente=(.42+.40*g+.25*gl)*(.75 if c=='canelo' else 1)*fin)
                q=capa(c,t,lu,gl,e*z*(1+sq*.7),p[0]+dx,p[1],ey=e*z*(1-sq),rot=(1-min(w,1))*(-1 if X<540 else 1)*1.1,vel=(p2[0]-p[0]+vx,p2[1]-p[1]));dib_.append(q)
                if w>=1:refleja(ref,q,p[1])
        c=cual(n)+1;rot=(f'{c} VIDEO{"S" if c>1 else ""}' if n<38 else f'{c} VIDEOS EN 6 DÍAS',1520,fin)
    elif blo=='suenas':
        gl=.0;lu=dict(contra=1.05*(1+.5*g),frente=.42+.45*g);e=.86
        if n<42:
            q=capa('palma',t,lu,.35,e,540,yf);refleja(ref,q,yf);dib_.append(q)
        else:
            at=ss(45.75,46.05,n);xt=540-150*(ss(41.8,42.3,n)-at);q=capa('sueno',t,dict(contra=1.05*(1+.4*g),frente=.40+.40*g+.10*(n>=46)),.0,e,xt,yf-92*at);dib_.append(q);refleja(ref,q,yf-92*at)
            pas=[(42,.40),(44,.66),(46,.90)];z=.10
            for a_,v in pas:
                if n>=a_-.3:w=t-h(a_)+.3*T*.6;z=z+(v-z)*salta(w,24,.38)
            on=0 if n<46 else ss(0,.03,t-h(46))*(1-.8*ss(.055,.065,t-h(46))*(1-ss(.10,.12,t-h(46))));l=dict(contra=.95*(1+.35*g),frente=.34+.34*g+.16*on)
            sal=cl((n-41.75)/.5);X=lerp(700,745,sal)-85*ss(43.75,44.05,n)-20*at;Y=yf+18+26*at-(330*(1-sal)+170*4*sal*(1-sal))*(sal<1)
            q=capa('grande',t,l,.0,z,X,Y,vel=(0,0));refleja(ref,q,yf+44);dib_.append(q)
            if on>.01:
                k=cuad('grande',t);b_=info('grande',k)['caja'];F_=lee('grande',k,'faros')*(1.5*on);F_=cv2.resize(F_,None,fx=z,fy=z,interpolation=cv2.INTER_AREA) if z<1 else cv2.resize(F_,None,fx=z,fy=z);o0=piso(CAPAS['grande']['cam']);dib_.append(('faros',F_,int(round(X+(b_[0]-460-540)*z+CX)),int(round(Y+(b_[1]-MY-o0)*z+CY))))
        rot=('HOY CABE EN TU MANO' if n<44 else 'MAÑANA TÚ VAS ADENTRO',1530,(ss(40.4,40.7,n)*(1-ss(42.2,42.6,n)) if n<44 else ss(44,44.2,n))*fin)
    elif blo=='puedes':
        gl=1.;e=.84*(1+.06*math.exp(-u/.07));lu=dict(contra=.62*(1+.4*g),frente=.92+.22*g);q=capa('familia',t,lu,1,e,540,yf);refleja(ref,q,yf);dib_.append(q);rot=None
    else:chat(cv_,t,n);rot=None
    sua=np.clip((yy-yf)/40,0,1)*(.42*np.exp(-np.clip(yy-yf,0,None)/330)+.05);cv_+=cv2.blur(ref,(1,7))*sua[:,None,None]
    for q in dib_:
        if q is None:continue
        if isinstance(q[0],str):
            if q[0]=='pantalla':en_pantalla(cv_,q[1],t,fin)
            else:pega_suma(cv_,q[1],q[2],q[3]);pega_suma(s,q[1][...,0],q[2],q[3])
        else:pega(cv_,q)
    if s.max()>.05:E.destellos(cv_,s)
    if rot:rotulo(cv_,rot[0],rot[1],rot[2]*(1+.5*(cola(t,.07) if blo=='creas' else 0)))
    ex=np.maximum(cv_-.55,0);q4=cv2.resize(ex,(W//4,H//4),interpolation=cv2.INTER_AREA);bl=sum(cv2.GaussianBlur(q4,(0,0),s_)*w for s_,w in((1.6,.20),(5,.16),(14,.11),(40,.075)));return cv_+cv2.resize(bl,(W,H))
# ---------- el mensaje ----------
def chat(cv_,t,n):
    ab=lambda a,b:ss(a,b,n);sal=1-ab(51.5,51.95);k=ab(48.0,48.5)*sal;m=letra('ESTO ME LO DIJISTE TÚ:','anton',50,5);w=m.shape[1];rotulo(cv_,'ESTO ME LO DIJISTE TÚ:',640,.55*k,50,5)
    if n<48.45:return
    txt='vamos, sé que puedes';F=letra(txt,'chat',66);e=salta(t-h(48.45),24,.5);z=salta(t-h(49.25),22,.5);w0,h0=190,118;w1,h1=F.shape[1]+92,150;w_,hh=lerp(w0,w1,z)*lerp(.4,1,e),lerp(h0,h1,z)*lerp(.4,1,e);x1,y1=930,880;x0,y0=x1-w_,y1-hh;S=2;im=Image.new('L',(W*S,400*S),0);d=ImageDraw.Draw(im);oy=600
    q=lambda x,y:((x+CX)*S,(y-oy)*S);r=min(hh/2,60);d.rounded_rectangle((*q(x0,y0),*q(x1,y1)),r*S,fill=255);d.polygon([q(x1-70,y1-26),q(x1+4,y1-40),q(x1+30,y1+18)],fill=255);a=cv2.resize(np.asarray(im).astype(f32)/255,(W,400),interpolation=cv2.INTER_AREA)[...,None]*sal*min(1,e*3);R=cv_[oy+CY:oy+CY+400];R[:]=R*(1-a)+a*np.array([.62,.035,.022],f32)*(1+.6*math.exp(-max(0,t-h(49.25))/.08)*(n>=49.25))
    if n<49.25:
        for i in range(3):b=np.zeros((400,W),f32);cv2.circle(b,(int((x0+w_/2+(i-1)*38+CX)*16),int(((y0+y1)/2-oy-9*max(0,math.sin(t*13-i*.9)))*16)),11*16,1.,-1,cv2.LINE_AA,4);R[:]=R+b[...,None]*.85*sal*min(1,e)
    else:
        L=int(cl((n-49.38)/.85)*len(txt)+.5);g=letra(txt[:L],'chat',66) if L else None
        if g is not None:y=int((y0+y1)/2-oy-g.shape[0]/2-2);x=int(x1-w1+46+CX);R[y:y+g.shape[0],x:x+g.shape[1]]+=g[...,None]*.95*a[y:y+g.shape[0],x:x+g.shape[1]]
    rotulo(cv_,'HOY TE LO DIGO YO:',1090,1.05*ab(50.45,50.7)*(1+.8*math.exp(-max(0,n-50.5)/.2)*(n>50.5))*sal,104,6)
def matriz(t):x,y,r,z=sacude(t);return (giro_en(540,900,z,r,x,y)@tras(-CX,-CY))[:2]
def negro(t,foto=0):
    e=negro_lienzo(t);m0,m1=(matriz(t),matriz(t+.6/FPS)) if not foto else (tras(-CX,-CY)[:2],)*2;p=np.array([[0,0,1],[W,H,1],[W,0,1]],np.float64).T;N=int(cl(math.ceil(np.abs(m1@p-m0@p).max()/2.6),1,14));ca=0 if foto else .0045*cola(t,.055,lambda g:g>=h(24)-.01)
    if ca<4e-4:o=sum(cv2.warpAffine(e,lerp(m0,m1,i/N),(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) for i in range(N))/N
    else:
        o=np.zeros((FH,FW,3),f32)
        for ch,kz in((0,1+ca),(1,1.),(2,1-ca)):
            for i in range(N):M=lerp(m0,m1,i/N)*kz;M[0,2]+=FW/2*(1-kz);M[1,2]+=900*(1-kz);o[...,ch]+=cv2.warpAffine(e[...,ch],M,(FW,FH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        o/=N
    o=srgb(E.neutro(np.maximum(o*(1+.10*cola(t,.10,lambda g:g>=h(24)-.01))*VIN,0)));o=o+.10*o*(1-o)*(o-.42)*2.4;l=o.mean(2);o+=(GRANO[int(t*FPS)%7]*(.0085*(1-.6*l)+.0015))[...,None];return (np.clip(o,0,1)*255+.5).astype(np.uint8)
def cuadro(n):
    t=n/FPS
    if toma_de(t):
        if t>=CLIC-1e-6 and IMPRESA is None:imprime()
        return papel(t)
    return negro(t)
def pedazo(a):
    n0,n1,sal=a;ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{FW}x{FH}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','10','-threads','1',sal],stdin=subprocess.PIPE)
    for n in range(n0,n1):ff.stdin.write(cuadro(n).tobytes())
    ff.stdin.close();return ff.wait()
def portada():
    """la cabeza abierta con el foco prendido y su letrero"""
    t=h(10.62);i=nd('d2',t);A=anclas('d2',i);cv_=FONDO['marco'].copy();y=np.arange(H,dtype=f32)-CY;tr,co=dib('d2',i,'rayosx');M=np.float64([[1,0,0],[0,1,166]]);tr=cv2.warpAffine(tr,M,(DW,DH),borderValue=1.)[...,None];co=cv2.warpAffine(co,M,(DW,DH));pon_dib(cv_,tr,co);f=(A['foco'][0],A['foco'][1]+166);r=np.zeros((H,W),np.uint8)
    for j in range(9):a=-math.pi/2+(j-4)*.52;q=205 if j%2 else 224;trazo(r,[(f[0]+math.cos(a)*150,f[1]+math.sin(a)*150),(f[0]+math.cos(a)*q,f[1]+math.sin(a)*q)],11)
    tinta_en(cv_,r,ROJ,.95)
    for x,y_,a,tam,ro in((150,905,-.30,150,1),(96,1130,.22,118,0),(212,1290,-.12,96,1),(935,900,.28,150,0),(1000,1120,-.20,118,1)):m=letra('?','anton',tam);estampa(cv_,((ROJ if ro else TIN)*m[...,None],m),x,y_,1,a)
    estampa(cv_,titular(((('ASÍ SOY','n'),),(('POR DENTRO','r'),)),940,190,.20),540,430);estampa(cv_,etiqueta('EDIT DE MÍ · HECHO POR UNA IA'),540,140);o=cv_[CY:CY+FH,CX:CX+FW]*VINP;return (np.clip(o,0,1)*255+.5).astype(np.uint8)
seg=lambda s:h(float(s[1:])) if s[0]=='h' else float(s)
if __name__=='__main__':
    A=sys.argv;raiz,sal=os.path.abspath(A[1]),A[2]
    if '--portada' in A:ini(raiz);Image.fromarray(portada()).save(sal,quality=93);sys.exit()
    if '--fotos' in A:
        i=A.index('--fotos');ts=[seg(x) for x in A[i+1].split(',')]
        with Pool(min(4,len(ts)),ini,(raiz,)) as p:im=p.map(cuadro,[min(NF-1,int(math.ceil(t*FPS-1e-6))) for t in ts],1)
        k=float(A[i+2]) if len(A)>i+2 else .5;im=[cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for q in im];c=min(len(im),int(A[i+3]) if len(A)>i+3 else 6)
        while len(im)%c:im.append(np.zeros_like(im[0]))
        Image.fromarray(np.concatenate([np.concatenate(im[j:j+c],1) for j in range(0,len(im),c)],0)).save(sal,quality=90);sys.exit()
    a=seg(A[A.index('--desde')+1]) if '--desde' in A else 0;b=seg(A[A.index('--hasta')+1]) if '--hasta' in A else NF/FPS
    n0,n1=int(round(a*FPS)),int(round(b*FPS));q=sal+'.pedazos';os.makedirs(q,exist_ok=True);PZ=24;J=[(i,min(i+PZ,n1),f'{q}/{i:05d}.mp4') for i in range(n0,n1,PZ)]
    with Pool(4,ini,(raiz,)) as p:
        for i,r in enumerate(p.imap_unordered(pedazo,J,1)):
            assert r==0
            if i%10==9:print(f'{i+1}/{len(J)}',flush=True)
    open(q+'/lista.txt','w').write('\n'.join(f"file '{os.path.abspath(j[2])}'" for j in J));au=next((x for x in A[3:] if x.endswith(('.wav','.m4a'))),None)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',q+'/lista.txt']+(['-ss',str(a),'-i',au,'-map','0:v','-map','1:a','-c:a','aac','-b:a','256k','-ar','48000'] if au else [])+['-c:v','libx264','-preset','slow','-crf','17','-maxrate','16M','-bufsize','32M','-profile:v','high','-level','4.2','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-t',str((n1-n0)/FPS),'-movflags','+faststart',sal],check=True)
    import shutil;shutil.rmtree(q)
