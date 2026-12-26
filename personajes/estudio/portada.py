# Le pone el título a la foto limpia de la portada (1080x1920).
# uso: python3 -B personajes/estudio/portada.py <foto.png> <salida.jpg> "RETO" "¿AGUANTAS SIN" "BOSTEZAR?" [color del renglón grande] [cuánto sube el sello] [x,y,radio de un resplandor de fuego]
#   la foto limpia sale con fotos.mjs y los parámetros nohud&retrato=… (el décimo número en 1 = pose de portada)
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
foto,sal,sello,arriba,grande=sys.argv[1:6];color=sys.argv[6] if len(sys.argv)>6 else '#ffffff';sube=int(sys.argv[7]) if len(sys.argv)>7 else 0;fuego=[float(v) for v in sys.argv[8].split(',')] if len(sys.argv)>8 else None
F=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'v2/fuentes/InterDisplay-Black.otf');f=lambda n:ImageFont.truetype(F,n)
im=Image.open(foto).convert('RGB').resize((1080,1920),Image.LANCZOS)
if fuego:   # luz de la explosión: se suma como luz de verdad (no tapa lo que hay debajo)
    import numpy as np
    fx,fy,fr=fuego;yy,xx=np.mgrid[0:1920,0:1080];d=np.hypot(xx-fx,yy-fy)/fr;an=np.arctan2(yy-fy,xx-fx);ra=.5+.5*np.sin(an*9+1.3)*np.sin(an*5+.4)
    a=np.asarray(im).astype(float)/255;l=np.exp(-(d*1.9)**2)[...,None]*np.array([1.,.52,.14])*.80+np.exp(-(d*5.2)**2)[...,None]*np.array([1.,.90,.62])*.85+(np.exp(-d*2.6)*ra**3)[...,None]*np.array([1.,.62,.22])*.34
    im=Image.fromarray((255*(1-(1-a)*(1-np.clip(l,0,1)))).round().astype('uint8'))
def cabe(t,ancho,n):
    while f(n).getlength(t)>ancho: n-=2
    return n
def letrero(t,n,y,col,giro=-2.5,orilla=0.13,borde='#17132e'):   # letras gorditas con borde oscuro, sombra y un poquito de giro
    c=Image.new('RGBA',(1500,int(n*2.2)),(0,0,0,0));d=ImageDraw.Draw(c);p=(750,int(n*1.1));w=int(n*orilla);d.text(p,t,font=f(n),anchor='mm',fill=borde,stroke_width=w,stroke_fill=borde);q=c.getchannel('A').filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21));c=Image.new('RGBA',c.size,borde);c.putalpha(q);d=ImageDraw.Draw(c);so=c.filter(ImageFilter.GaussianBlur(12))
    d.text(p,t,font=f(n),anchor='mm',fill=col);r=lambda q:q.rotate(-giro,Image.BICUBIC);so=r(so);so.putalpha(so.getchannel('A').point(lambda a:int(a*.45)));c=r(c);x=540-750;im.paste(so.convert('RGB'),(x+4,int(y-n*1.1)+16),so);im.paste(c.convert('RGB'),(x,int(y-n*1.1)),c)
n1=cabe(arriba,800,112);n2=cabe(grande,960,196);letrero(arriba,n1,278,'#ffffff');letrero(grande,n2,278+n1*.55+n2*.62,color)
if sello:
    n=62;w=int(f(n).getlength(sello))+74;c=Image.new('RGBA',(w+40,n+82),(0,0,0,0));d=ImageDraw.Draw(c);d.rounded_rectangle((20,20,w+20,n+54),26,fill='#e5322b',outline='#ffffff',width=7);d.text((w/2+20,n/2+37),sello,font=f(n),anchor='mm',fill='#ffffff');c=c.rotate(5,Image.BICUBIC,expand=True);im.paste(c.convert('RGB'),(540-c.width//2,94-sube),c)
im.save(sal,quality=93,subsampling=0);print(im.size,os.path.getsize(sal)//1024,'KB')
