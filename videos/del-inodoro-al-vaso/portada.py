# Portada: arriba el inodoro con Clara café, abajo el vaso con Clara cristalina levantando el letrero, y una ola en medio.
# uso: python3 -B portada.py <foto del inodoro.png> <foto del vaso.png> <salida.jpg>
#   las fotos salen con: node personajes/estudio/fotos.mjs videos/del-inodoro-al-vaso <foto.png> 1 "3.93" 1 "nohud"  (y el segundo 49.12 para el vaso)
import sys,os,numpy as np
from scipy.ndimage import binary_fill_holes
from PIL import Image,ImageDraw,ImageFont,ImageFilter
a,b,sal=sys.argv[1:4];W,H=1080,1920;AQ=os.path.dirname(os.path.abspath(__file__));F=os.path.join(AQ,'../../personajes/v2/fuentes/InterDisplay-Black.otf');fu=lambda n:ImageFont.truetype(F,n)
def acomoda(f,z,cx,cy,px,py):                                   # agranda z veces y pone el punto (cx,cy) de la foto en (px,py) de la portada
    im=Image.open(f).convert('RGB');k=W/im.width;return im.transform((W,H),Image.AFFINE,(1/(z*k),0,cx/k-px/(z*k),0,1/(z*k),cy/k-py/(z*k)),Image.BICUBIC)
A=acomoda(a,1.08,600,985,592,452);B=acomoda(b,1.12,484,840,541,1452)
x=np.arange(W);on=948-.05*(x-540)+30*np.sin(x/92+.6)+15*np.sin(x/41+2.1)+7*np.sin(x/19);yy=np.arange(H)[:,None];d=yy-on[None,:]        # orilla de la ola
m=np.clip(d/2+.5,0,1)[...,None];A_=np.asarray(A).astype(float);B_=np.asarray(B).astype(float)
som=np.exp(-np.clip(-d,0,None)/60)[...,None]*(d<0)[...,None]*.42;A_=A_*(1-som)                                                        # la ola hace sombra sobre el inodoro
fr=np.exp(-(d/11.)**2)[...,None];ba=(np.exp(-np.clip(d,0,None)/90)*(d>0))[...,None];o=A_*(1-m)+B_*m;o=o*(1-ba*.5)+np.array([92,200,240.])*ba*.5;o=o*(1-fr)+np.array([244,253,255.])*fr
im=Image.fromarray(np.clip(o,0,255).astype('uint8'));dr=ImageDraw.Draw(im,'RGBA');rng=np.random.default_rng(5)
for _ in range(120):                                             # gotitas y espuma pegadas a la ola
    q=int(rng.uniform(0,W));r=rng.uniform(3,15)*rng.uniform(.4,1);y=on[min(q,W-1)]+rng.normal(-8,34);dr.ellipse((q-r,y-r,q+r,y+r),fill=(226,247,255,150),outline=(255,255,255,235),width=2);dr.ellipse((q-r*.5,y-r*.6,q-r*.1,y-r*.2),fill=(255,255,255,240))
# el título: cada mitad de su lado de la ola
def letrero(t,n,y,col,giro=-2.5,borde='#0b2536'):
    c=Image.new('RGBA',(1500,int(n*2.2)),(0,0,0,0));d=ImageDraw.Draw(c);p=(750,int(n*1.1));w=int(n*.13);d.text(p,t,font=fu(n),anchor='mm',fill=borde,stroke_width=w,stroke_fill=borde);ll=np.asarray(c.getchannel('A'));c.paste(borde,(0,0),Image.fromarray((binary_fill_holes(ll>90)*255).astype('uint8')));d.text(p,t,font=fu(n),anchor='mm',fill=borde,stroke_width=w,stroke_fill=borde);so=Image.new('RGBA',c.size,(5,14,24,0));so.putalpha(c.getchannel('A').filter(ImageFilter.GaussianBlur(12)).point(lambda a:int(a*.55)))
    d.text(p,t,font=fu(n),anchor='mm',fill=col);r=lambda q:q.rotate(-giro,Image.BICUBIC);so=r(so);c=r(c);X=540-750;im.paste(so.convert('RGB'),(X+4,int(y-n*1.1)+16),so);im.paste(c.convert('RGB'),(X,int(y-n*1.1)),c)
def cabe(t,ancho,n):
    while fu(n).getlength(t)>ancho: n-=2
    return n
letrero('DEL INODORO',cabe('DEL INODORO',930,150),806,'#ffd83d');letrero('AL VASO',cabe('AL VASO',800,236),1086,'#ffffff')
im.save(sal,quality=93,subsampling=0);print(im.size,os.path.getsize(sal)//1024,'KB')
