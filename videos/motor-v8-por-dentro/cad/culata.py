from fijos import *
Lh=236.
TUR,ATIP,ARES,ASEAT=(-36.,122.),126.,115.,72.                      # pivote del balancín (p,a), punta de la válvula, platillo, asiento del resorte
CUP=(-60.5,117.)                                                    # copa donde empuja la varilla
def zi(z,i):                                                       # hacia dónde se junta la lumbrera de admisión con su vecina
    s=1 if i%2==0 else -1; return -s
BUJ=(29.,15.5); BD=(math.cos(rad(37)),math.sin(rad(37)))           # punta de la bujía y hacia dónde sale
def zb(i): return CIL[i]-(1 if i%2==0 else -1)*7.5
def lumbrera_a(z,i,e=0,cara=0):
    s=zi(z,i); m=z+s*(SP/2-DZ); zp=m-s*13.2; zq=z+s*10; r=lambda v:v+e; X=-120-cara; b=va(0,9); c=va(-5,20); d=va(-4,29)
    t1=tubo([(b[0],b[1],z,r(20.6)),(c[0],c[1],z,r(19.4)),(-48,34,zq,r(14.5)),(-86,30,zp,r(12)),(X,30,zp,r(12))])
    t2=tubo([(c[0],c[1],z,r(19.4)),(d[0],d[1],z,r(16.5)),(-48,45,zq,r(14)),(-86,45,zp,r(12)),(X,45,zp,r(12))])
    return t1.union(t2).union(caja(-90,X,30,45,zp-r(12),zp+r(12)) if False else caja(X,-86,30,45,zp-r(12),zp+r(12)))
def lumbrera_e(z,i,e=0,cara=0):
    r=lambda v:v+e; b=va(0,9); c=va(2,22); return tubo([(b[0],b[1],z,r(16.2)),(c[0],c[1],z,r(16)),(28,46,z,r(15)),(58,44,z,r(15.6)),(81+cara,40,z,r(17.2))])
def camara(i,e=0):                                                 # cámara en cuña, de un lado más alta (ahí va la bujía)
    z=CIL[i]; a=va(-34-e,1.2+e); b=va(52+e,1.2+e); w=poli([(a[0],-1),(b[0],-1),b,a],z-50-e,z+50+e).intersect(cil(47.6+e,60,(0,-2,z),(0,1,0)))
    return w if e else filete(w,'>Y or |Y',4)
def eje(a0,a1,r,z,p=0): b=va(p,a0); return cil(r,a1-a0,(b[0],b[1],z),(A[0],A[1],0))
def buj(d0,d1,r,i): return cil(r,d1-d0,(BUJ[0]+BD[0]*d0,BUJ[1]+BD[1]*d0,zb(i)),(BD[0],BD[1],0))
PERN=[(x,k*SP) for k in (-2,-1,0,1,2) for x in (65.,-58.)]
def varilla_xy(y): t=(y+89)/(93.7+89+8); return -81.2+t*(-98.6+81.2)
def culata():
    o=poli([(-72,0),(80,0),(80,57),(67,69),(15,88),(-118,88),(-118,16),(-84,8)],-Lh,Lh); o=filete(o,'|Z',4)
    lum=ag=cam=None; mas=None
    U=lambda a,b:b if a is None else a.union(b)
    for t,z,i in VAL:
        f=lumbrera_a if t=='A' else lumbrera_e; lum=U(lum,f(z,i)); mas=U(mas,f(z,i,4.6)); mas=U(mas,eje(12,80,12.5,z))
    for i in range(4): cam=U(cam,camara(i)); mas=U(mas,camara(i,6.5)); mas=U(mas,buj(4,90,18.5,i))
    for x,z in PERN: mas=U(mas,cil(11.5,120,(x,-2,z),(0,1,0)))
    print('  tubos listos',flush=True)
    # caja de balancines
    p1,p2=va(20,ASEAT),va(-47,ASEAT); hueco=poli([p1,p2,(-111.5,p2[1]),(-111.5,140),(8,140),(8,p1[1]+1)],-Lh+8,Lh-8); hueco=filete(hueco,'|Z',3); o=o.cut(hueco)
    for t,z,i in VAL: o=o.union(eje(ASEAT-14,ASEAT+.1,18.5,z).cut(eje(ASEAT-1.2,ASEAT+3,17.2,z)))
    # agua
    ag=poli([(-58,10),(71,10),(71,48),(60,60),(12,77),(-8,75),(-58,51)],-Lh+10,Lh-10).cut(mas); print('  agua',flush=True)
    o=o.cut(ag).cut(lum).cut(cam); print('  cortes',flush=True)
    for t,z,i in VAL:                                              # asiento, guía y paso del vástago
        R=RVA if t=='A' else RVE; o=o.cut(eje(-9,.3,R+.7,z)); b=va(0,.2); o=o.cut(cono(R+.2,R-3.4,3.6,(b[0],b[1],z),(A[0],A[1],0))).cut(eje(3,9,R-3.5,z))
        g=eje(37 if t=='A' else 34,86,7.3,z); o=o.union(g).cut(eje(20,100,4.5,z))
        v0,v1=varilla_xy(-5),varilla_xy(90); o=o.cut(cil(5.9,100,(v0,-5,z),(v1-v0,95,0)))
    for i in range(4): o=o.cut(buj(-4,19,7,i)).cut(buj(18.8,120,13.6,i))
    for x,z in PERN:
        if x>0: o=o.cut(cil(12.5,60,(x,66,z),(0,1,0)))
    return o
def agua_culata(): pass
# ---------- válvulas, resortes, balancines ----------
def valvula(R):                                                    # a lo largo de Y: cara en y=0, punta en y=ATIP
    pr=[(0,-.2),(R-.6,-.2),(R,.3),(R,1.7),(R-2.2,3.9),(R*.62,7.0),(R*.40,11),(6.2,17),(4.5,25),(4.35,30),(4.35,118.6),(3.7,119.2),(3.7,121),(4.35,121.6),(4.35,ATIP-.6),(3.8,ATIP),(0,ATIP)]
    return revY(pr)
def platillo():
    o=revY([(6.6,ARES-1),(15.8,ARES-1),(15.8,ARES+.8),(14.6,ARES+2),(10.2,ARES+2.2),(9.4,ARES+7),(4.5,ARES+7),(4.5,ARES+1)])
    return o.cut(caja(-.5,.5,ARES+3,ARES+9,-12,12))
def balancin():                                                    # en ejes (p,a) con el pivote en (0,0)
    t0=(0-TUR[0],ATIP-TUR[1]); c0=(CUP[0]-TUR[0],CUP[1]-TUR[1])
    pf=[(c0[0]-7.4,c0[1]+1),(c0[0]-6,c0[1]+7.5),(-12,10.5),(8,12),(t0[0]-8,t0[1]+9.5),(t0[0]+5.6,t0[1]+8.4),(t0[0]+8.4,t0[1]+5),(t0[0]+5.5,t0[1]+1.5),(t0[0]+2.8,t0[1]+.36),(t0[0],t0[1]),(t0[0]-2.8,t0[1]+.36),(t0[0]-5.5,t0[1]+.7),(t0[0]-10,t0[1]-.6),(12,-6.8),(4,-9.6),(-5,-9.4),(-13,-5),(c0[0]+6,c0[1]-1.5),(c0[0],c0[1]-2.2)]
    o=WP('XY').workplane(offset=-10.4).polyline(pf).close().extrude(20.8); o=filete(o,'|Z',2.2)
    o=o.cut(WP('XY').workplane(offset=-7.9).polyline([(-17,-3.4),(-17,13),(23,13),(23,3.5),(10,-4),(4,-6.9),(-5,-6.7)]).close().extrude(15.8))   # canal de lámina
    o=o.cut(caja(-7.2,7.2,-14,14,-5.4,5.4)); ta=caja(t0[0]-12,t0[0]+9,-3,20,-14,14).cut(caja(-20,60,-30,30,-6.4,6.4)); o=o.cut(ta)
    return o.cut(esf(4.2,(c0[0],c0[1]-1.6,0)))
def bola(): return esf(9.6,(0,0,0)).intersect(caja(-12,12,-8,4.6,-12,12)).cut(cil(4.8,40,(0,-20,0),(0,1,0)))
def birlo():                                                       # espárrago del balancín, a lo largo de a
    return cil(4.75,ATIP+13-60,(0,60,0),(0,1,0)).union(WP('XZ',origin=(0,TUR[1]+11.5,0)).polygon(6,16).extrude(6.8)).union(WP('XZ',origin=(0,ASEAT+3.5,0)).polygon(6,17).extrude(9))
def varilla():                                                     # largo 1..: se coloca entre sus dos puntas
    return None
def buzo():
    r=10.7; return revY([(0,0),(r-.7,0),(r,.7),(r,20),(r-1.4,21),(r-1.4,27),(r,28),(r,49.5),(r-1.2,50.8),(7.2,50.8),(7.2,46),(4.2,43.4),(0,42)])
def bujia():                                                       # a lo largo de Y: electrodo en y=0, sale hacia +y
    rosca=[(1.6,0),(1.6,2.4),(4.9,2.4)]; y=2.4
    pr=[(4.9,2.4),(6.2,2.4)]
    n=15
    for k in range(n): pr+=[(7.0,2.9+k*1.05),(6.25,3.42+k*1.05)]
    pr+=[(6.4,18.8),(9.2,19.0),(9.2,21.6),(8.4,21.6),(8.4,24)]
    m=revY(pr+[(4.9,24)]).union(WP('XZ',origin=(0,33,0)).polygon(6,23.2).extrude(9.4)).union(revY([(4.9,33),(9.4,33),(8.6,36),(4.9,36)]))
    # electrodo de tierra: tirita doblada (2.6 x 1.4 mm); el espacio para la chispa es de 1.1 mm
    gancho=WP('YZ').moveTo(3.2,4.9).lineTo(3.2,6.4).lineTo(.1,6.4).threePointArc((-1.314,5.814),(-1.9,4.4)).lineTo(-1.9,-1.6).lineTo(-.5,-1.6).lineTo(-.5,4.3).threePointArc((-.324,4.724),(.1,4.9)).close().extrude(1.3,both=True).faces('|X').edges().fillet(.22)
    centro=revY([(0,.6),(1.0,.6),(1.25,.85),(1.25,3.6),(0,3.6)]); return m.cut(cil(4.9,40,(0,8,0),(0,1,0))).union(gancho).union(centro)
def bujia_blanca():
    pr=[(1.25,1.75),(1.8,1.6),(2.2,1.75),(2.45,2.1),(2.75,3.6),(3.6,7.5),(4.85,13),(4.85,36),(6.1,37)]
    for k in range(4): pr+=[(6.3,41+k*4.2),(5.7,42.6+k*4.2)]
    return revY(pr+[(5.2,60),(4.4,62),(1.25,62)])
def bujia_punta(): return revY([(0,61.8),(3.1,61.8),(3.1,64),(2.4,65),(3.3,67),(3.3,71),(0,71)])
if __name__=='__main__':
    def mc(f):
        g=f.geomType()
        if g=='PLANE':
            n=f.normalAt(); c=f.Center()
            if n.y<-.99 and abs(c.y)<.3: return 1
            if abs(n.x-A[0])<.01 and abs(n.y-A[1])<.01: return 1
            if (n.x>.99 and c.x>79) or (n.x<-.99 and c.x<-116) or (n.y>.99 and c.y>87): return 1
        if g=='CYLINDER':
            r=radio(f); return 1 if min(abs(r-k) for k in (13.6,4.5,17.2,12.5))<.02 else 0
        return 0
    q=sys.argv[1:]; P_={'culata':(culata,mc),'valvula_a':(lambda:valvula(RVA),1),'valvula_e':(lambda:valvula(RVE),1),'platillo':(platillo,1),'balancin':(balancin,1),'bola':(bola,1),'birlo':(birlo,1),'buzo':(buzo,1),'bujia':(bujia,1),'bujia_blanca':(bujia_blanca,1),'bujia_punta':(bujia_punta,1)}
    for k in (q or P_): t=time.time(); w=P_[k][0](); print(k,'hecho en',round(time.time()-t,1),'s',flush=True); guardar(k,w,maq=P_[k][1],tol=.2 if k=='culata' else .05,ang=.27 if k=='culata' else .16)
