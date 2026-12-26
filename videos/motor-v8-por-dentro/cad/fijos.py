from base import *
from cadquery import Matrix
D=DECK
def bk(x,y,b=1):                                                   # punto del banco b -> global
    return (b*R2*(x+y+D),R2*(-x+y+D))
def aGlobal(w,b):                                                  # sólido hecho en el marco del banco -> global (la fila par es la misma pieza girada, como en el motor real)
    if b>0: m=Matrix([[R2,R2,0,R2*D],[-R2,R2,0,R2*D],[0,0,1,OFF]])
    else:   m=Matrix([[-R2,-R2,0,-R2*D],[-R2,R2,0,R2*D],[0,0,-1,-OFF]])
    return WP(w.val().transformGeometry(m)) if False else WP(w.val().moved(cq.Location(cq.Plane(origin=((R2*D if b>0 else -R2*D),R2*D,b*OFF),xDir=((R2 if b>0 else -R2),-R2,0),normal=(0,0,b)))))
espejo=lambda p:p+[(-x,y) for x,y in reversed(p) if abs(x)>1e-6]
BAYAS=[(-2*SP+12.6,-SP-12.6),(-SP+12.6,-12.6),(12.6,SP-12.6),(SP+12.6,2*SP-12.6)]
# ---------- bloque ----------
def bloque():
    fuera=[(0,0),(137,0),(137,13),(127.5,17),bk(68.5,-117),bk(68.5,-2),bk(66.5,0),bk(-70,0),bk(-70,-60),(58,157),(16,150),(0,150)]
    o=poli(espejo(fuera),-246,243)
    # cuello de la campana, atrás
    c=cil(172,13,(0,8,-250)).intersect(caja(-172,172,0,196,-260,-230)); o=o.union(filete(c,'|Z',6))
    # apoyos de los buzos (donde suben las varillas)
    for b in (1,-1):
        for t,z,i in VAL:
            o=o.union(aGlobal(cil(16.2,44,(-81.2,-134,z),(0,1,0)),b))
    # hueco de cada bahía: cigüeñal, bielas y árbol de levas
    h=[(0,-2),(120,-2),(120,16),bk(61,-117),bk(61,-107),bk(-57,-107),bk(-57,-131),(24,112),(0,143)]
    hu=None
    for z0,z1 in BAYAS:
        v=poli(espejo(h),z0,z1); v=filete(v,'|Z',4) ; v=v.union(cil(28.2,z1-z0,(0,CAMY,z0))); hu=v if hu is None else hu.union(v)
    o=o.cut(hu)
    # camisas que bajan al cárter y chaquetas de agua alrededor
    for b in (1,-1):
        ca=ag=bo=None
        for z in CIL:
            a=cil(55.2,42,(0,-143,z),(0,1,0)); ca=a if ca is None else ca.union(a)
            j=cil(64.2,88,(0,-97,z),(0,1,0)); ag=j if ag is None else ag.union(j)
            q=cil(RB,160,(0,-150,z),(0,1,0)); bo=q if bo is None else bo.union(q)
        for z in CIL: ag=ag.cut(cil(55.2,100,(0,-103,z),(0,1,0)))
        o=o.union(aGlobal(ca,b)).cut(aGlobal(ag,b)).cut(aGlobal(bo,b))
    for z0,z1 in ((219,243),(-246,-222)): o=o.union(poli(espejo([(0,140),(66,156),(113,211),(0,211)]),z0,z1))   # paredes que cierran el valle adelante y atrás
    # túnel de levas, bancadas y buzos
    o=o.cut(cil(25.4,520,(0,CAMY,-262))).cut(cil(33.5,520,(0,0,-262)))
    for b in (1,-1):
        for t,z,i in VAL: o=o.cut(aGlobal(cil(10.75,80,(-81.2,-140,z),(0,1,0)),b))
    # tapones de agua a los lados, apoyos del motor y nervios
    for b in (1,-1):
        for z in (SP*1.0,0,-SP*1.0): o=o.cut(aGlobal(cil(20.8,3.6,(65.2,-52,z),(1,0,0)),b))
        for z in (1.5*SP+4,.5*SP,-.5*SP,-1.5*SP-4): o=o.union(aGlobal(caja(68,73,-112,-8,z-3.2,z+3.2),b))
    o=o.cut(caja(-300,300,-60,0,-300,300))
    return o
def tapones():
    o=None
    for b in (1,-1):
        for z in (SP,0,-SP):
            r=WP('XY').polyline([(0,65.4),(17.6,65.4),(18.4,68.3),(20.7,68.3),(20.7,64),(0,64)]).close().revolve(360,(0,0,0),(0,1,0))   # tacita prensada
            r=r.rotate((0,0,0),(0,0,1),-90).translate((0,-52,z)); g=aGlobal(r,b); o=g if o is None else o.union(g)
    return o
def bancadas():                                                    # las 5 tapas de bancada con sus tornillos
    o=None
    for z in (2*SP,SP,0,-SP,-2*SP):
        c=caja(-64,64,-52,0,z-12,z+12); c=filete(c,'|Z and <Y',14).cut(cil(33.5,60,(0,0,z-30))); c=c.cut(caja(-70,-44,-60,-26,z-20,z+20)).cut(caja(44,70,-60,-26,z-20,z+20)); o=c if o is None else o.union(c)
    return o
def pernos_bancada():
    o=None
    for z in (2*SP,SP,0,-SP,-2*SP):
        for x in (-54,54):
            b=WP('XZ',origin=(x,-26,z)).polygon(6,19).extrude(9).union(cil(9.8,1.8,(x,-27.6,z),(0,1,0))); o=b if o is None else o.union(b)
    return o
def cojinetes_bancada():
    o=None
    for z in (2*SP,SP,0,-SP,-2*SP):
        c=cil(33.5,22,(0,0,z-11)).cut(cil(31.25,40,(0,0,z-20))).cut(cil(32.2,4,(0,0,z-2))); o=c if o is None else o.union(c)
        d=cil(25.4,19,(0,CAMY,z-9.5)).cut(cil(23.85,40,(0,CAMY,z-20))); o=o.union(d)
    return o
if __name__=='__main__':
    lado=lambda f:0
    def mb(f):                                                     # superficies maquinadas: caras de la culata, cilindros, túneles
        g=f.geomType()
        if g=='CYLINDER':
            r=radio(f); return 1 if min(abs(r-k) for k in (RB,25.4,33.5,10.75,20.8))<.02 else 0
        if g=='PLANE':
            n=f.normalAt(); c=f.Center()
            if abs(abs(n.x)-R2)<.01 and abs(n.y-R2)<.01 and abs(abs(c.x)*R2+c.y*R2-D)<.5: return 1
            if abs(n.y+1)<.01 and abs(c.y)<.1: return 1
            if n.z>.99 and c.z>242: return 1
        return 0
    q=sys.argv[1:]; P_={'bloque':(bloque,mb),'tapones':(tapones,1),'bancadas':(bancadas,.0),'pernos_bancada':(pernos_bancada,1),'cojinetes_bancada':(cojinetes_bancada,1)}
    for k in (q or P_): t=time.time(); w=P_[k][0](); print(k,'hecho en',round(time.time()-t,1),'s',flush=True); guardar(k,w,maq=P_[k][1],tol=.12)
