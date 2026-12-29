# Pone las letras y las flechas a la imagen de muestra (la torre completa con Clara al frente).
# uso: python3 -B muestra.py <foto.jpg> <salida.jpg>
import sys,os,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F=os.path.dirname(os.path.abspath(__file__))+'/../../motor/public/fuentes/InterDisplay-Black.otf';K=2                    # se dibuja al doble y se reduce: orillas suaves
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size;TI=(8,32,44,255);BL=(255,255,255,255);AM=(255,211,61,255)
hoja=Image.new('RGBA',(W*K,H*K),(0,0,0,0));d=ImageDraw.Draw(hoja)
def letras(t,x,y,s,c,giro=0):
    f=ImageFont.truetype(F,s*K);b=f.getbbox(t,stroke_width=11*K);w,h=b[2]-b[0]+20*K,b[3]-b[1]+20*K;q=Image.new('RGBA',(w,h),(0,0,0,0));ImageDraw.Draw(q).text((10*K-b[0],10*K-b[1]),t,font=f,fill=c,stroke_width=11*K,stroke_fill=TI)
    q2=Image.new('RGBA',(w,h),(0,0,0,0));ImageDraw.Draw(q2).text((10*K-b[0],10*K-b[1]),t,font=f,fill=c);q.alpha_composite(q2);q=q.rotate(giro,Image.BICUBIC,expand=True);hoja.alpha_composite(q,(int(x*K-q.width/2),int(y*K-q.height/2)))
def flecha(P,c,g=15,punta=46):
    n=80;L=[]
    for i in range(n+1):
        t=i/n;L.append(tuple(K*((1-t)**2*P[0][k]+2*t*(1-t)*P[1][k]+t*t*P[2][k]) for k in (0,1)))
    a=math.atan2(L[-1][1]-L[-8][1],L[-1][0]-L[-8][0]);T=[L[-1]]+[(L[-1][0]-K*punta*math.cos(a+s*.52),L[-1][1]-K*punta*math.sin(a+s*.52)) for s in (-1,1)]
    for col,e in ((TI,10),(c,0)):
        r=(g/2+e)*K
        for x,y in L[:-6]: d.ellipse([x-r,y-r,x+r,y+r],fill=col)
        for A,B in ((T[0],T[1]),(T[0],T[2])):
            for i in range(41): x=A[0]+(B[0]-A[0])*i/40;y=A[1]+(B[1]-A[1])*i/40;d.ellipse([x-r,y-r,x+r,y+r],fill=col)
flecha([(640,250),(540,268),(440,205)],AM);letras('DE AQUÍ…',760,150,104,BL,2)
flecha([(420,1815),(560,1850),(655,1750)],AM);letras('…A AQUÍ',318,1745,104,AM,2)
hoja=hoja.resize((W,H),Image.LANCZOS);so=Image.new('RGBA',(W,H),(0,0,0,0));so.paste((0,14,22,150),mask=hoja.getchannel('A'));so=so.filter(ImageFilter.GaussianBlur(12))
r=im.convert('RGBA');r.alpha_composite(so,(0,8));r.alpha_composite(hoja);r.convert('RGB').save(sys.argv[2],quality=93)
