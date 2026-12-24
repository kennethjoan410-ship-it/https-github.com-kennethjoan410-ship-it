#!/usr/bin/env python3
"""De las dos fotos de las lociones saca la cara de cada caja vista de frente y la vuelve a dibujar limpia (sin reflejos del flash).
uso: python3 cajas.py <foto caja verde> <foto caja blanca>     → assets/caja_verde.png y assets/caja_blanca.png (no se guardan en el repo)"""
import sys,os,numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));f32=np.float32
def recta(foto,P,w,h):
    im=cv2.imread(foto);return cv2.warpPerspective(im,cv2.getPerspectiveTransform(f32(P),f32([(0,0),(w,0),(w,h),(0,h)])),(w,h),flags=cv2.INTER_LANCZOS4)[...,::-1].astype(f32)/255
def suave(m,s=2.2,k=.5):                                                    # orilla limpia: desenfoca y vuelve a cortar
    g=cv2.GaussianBlur(m.astype(f32),(0,0),s);return np.clip((g-k)*s*1.6+.5,0,1)
def curva(P,n=24):                                                          # curva suave que pasa por los puntos
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1],Q[i],Q[i+1],Q[i+2]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o+[Q[-2]])
def poli(w,h,P):
    m=np.zeros((h*2,w*2),np.uint8);cv2.fillPoly(m,[(np.array(P)*2*16).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(f32)/255
def verde(foto):
    w,h=1000,1440;q=recta(foto,[(422,737),(986,745),(964,1525),(455,1486)],w,h);R,G,B=q[...,0],q[...,1],q[...,2];S=2
    m=((G-B>.10)&(G-R>.012)).astype(f32)
    am=((R>.70)&(G>.62)&(B<.52)&(G-R<.012)).astype(f32)                     # amarillo
    m[(am>0)]=0;m[1290:,:545]=1;m[1250:,:380]=1
    # lo que tapa el reflejo: a la derecha del marco solo hay café
    m[:250,712:]=0;m[:40,:]=np.where(np.arange(w)<500,1,m[:40,:]);m[:,:4]=1;m[:12,505:]=0
    # cuerpo del frasco: liso, con sus tres rayas
    def llena(x0,y0,x1,y1,v):m[y0:y1,x0:x1]=v
    llena(0,0,440,250,1);llena(0,285,440,455,1);llena(0,490,548,1260,1);llena(0,1300,515,1440,1)
    M=cv2.resize(m,(w*S,h*S),interpolation=cv2.INTER_CUBIC);n,la,st,_=cv2.connectedComponentsWithStats((M>.5).astype(np.uint8))
    for i in range(1,n):
        if st[i][4]<260:M[la==i]=0
    M=suave(M,5.4,.47)
    # el marco redondo de arriba a la derecha: se dibuja completo, porque el flash lo borró
    k=np.zeros((h*S,w*S),f32);X0,X1,Y0,Y1,r=470,688,28,372,58;P=[(X0,Y0),(X1-r,Y0)]+[(X1-r+r*np.cos(a),Y0+r+r*np.sin(a)) for a in np.linspace(-np.pi/2,0,20)]+[(X1-r+r*np.cos(a),Y1-r+r*np.sin(a)) for a in np.linspace(0,np.pi/2,20)]+[(X0,Y1)]
    M[int(16*S):int(388*S),int(575*S):int(712*S)]=0;cv2.polylines(k,[(np.array(P)*S*16).astype(np.int32)],False,1.,int(23*S),cv2.LINE_AA,4);k[:,:int(520*S)]=0;M=np.maximum(M,k);V,C,N,A=[np.array(c,f32)/255 for c in((196,226,146),(86,44,40),(240,118,62),(250,226,58))]
    o=C+(V-C)*M[...,None]
    def raya(y0,y1,x1,gr):                                                  # rayas del frasco
        nonlocal o;k=np.zeros((h*S,w*S),f32);cv2.line(k,(0,int(y0*S)),(int(x1*S),int(y1*S)),1.,int(gr*S),cv2.LINE_AA);o=o*(1-k[...,None])+C*k[...,None]
    raya(263,265,446,17);raya(471,474,532,3.0);raya(1279,1284,540,9)
    def disco(cx,cy,rx,ry,c,sem):                                           # círculos recortados a mano: orilla un poquito irregular
        nonlocal o;r=np.random.default_rng(sem);a=np.linspace(0,2*np.pi,17)[:-1];k=1+r.uniform(-.028,.028,16);P=np.stack([cx+rx*k*np.cos(a),cy+ry*k*np.sin(a)],1);P=curva(np.vstack([P,P[:1]]));g=poli(w*S,h*S,P*S);o=o*(1-g[...,None])+c*g[...,None]
    disco(893,146,103,98,N,3);disco(641,750,54,56,N,5);disco(807,1091,138,130,A,8)
    return o
def blanca(foto):
    w,h=1000,2130;q=recta(foto,[(588,282),(1234,257),(1145,1403),(670,1400)],w,h);S=2;k=1/.75
    bor=[(-20,28),(120,28),(240,28),(285,33),(318,48),(336,70),(345,95),(352,135),(362,205),(371,280),(377,350),(380,430),(378,520),(371,595),(371,620),(379,645),(397,655),(416,650),(428,631),(430,602),(424,560),(416,500),(410,420),(408,350),(412,302),(426,266),(450,236),(474,216),(492,209),(506,226),(520,256),(528,292),(530,330),(525,380),(518,420),(517,450),(525,475),(545,487),(566,485),(582,470),(588,440),(585,400),(580,360),(578,322),(583,292),(596,278),(616,277),(637,291),(660,303),(686,300),(706,280),(725,259),(740,249),(752,262),(775,275)]
    P=curva(bor)*k*S;P=np.vstack([P,[w*S+60,-60],[-60,-60]]);ne=poli(w*S,h*S,P)
    # letras: de la foto, comparadas con el papel de alrededor
    L=q.mean(2);fo=cv2.morphologyEx(cv2.resize(L,(w//4,h//4),interpolation=cv2.INTER_AREA),cv2.MORPH_CLOSE,np.ones((61,61),np.uint8));fo=cv2.resize(cv2.GaussianBlur(fo,(0,0),12),(w,h));t=np.clip(1-L/fo,0,1);t[:1350]=0;t[2075:]=0;t[:,:34]=0;t[:,972:]=0;T=cv2.resize(t,(w*S,h*S),interpolation=cv2.INTER_CUBIC);T=np.clip((T-.10)/.42,0,1);T=T*T*(3-2*T)
    y,x=np.mgrid[0:h*S,0:w*S].astype(f32);r=np.random.default_rng(2);tex=(np.sin(x*2*np.pi/23+1.2*np.sin(y/61))*np.sin(y*2*np.pi/19+.8*np.sin(x/47)))*.5+cv2.GaussianBlur(r.standard_normal((h*S,w*S)).astype(f32),(0,0),2.4)*1.7
    pa=np.array([.925,.925,.905],f32)*(1+.018*tex[...,None]);o=pa*(1-T[...,None])+np.array([.085,.075,.075],f32)*T[...,None]
    o=o*(1-ne[...,None])+np.array([.030,.032,.040],f32)*ne[...,None];return o,ne
if __name__=='__main__':
    os.makedirs(AQUI+'/assets',exist_ok=True);g=lambda n,o:cv2.imwrite(f'{AQUI}/assets/{n}.png',(np.clip(o,0,1)*255+.5).astype(np.uint8)[...,::-1] if o.ndim==3 else (np.clip(o,0,1)*255).astype(np.uint8))
    g('caja_verde',verde(sys.argv[1]));o,ne=blanca(sys.argv[2]);g('caja_blanca',o);g('caja_blanca_negro',cv2.resize(ne,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
