from base import *
# ---------- cigüeñal ----------
def ciguenal():
    def munon(r,L,z,x=0,y=0,f=2.6):  # con su radio de transición a cada lado
        pr=[(0,-L/2-.5),(r+f,-L/2-.5),(r+f,-L/2),(r+f*.42,-L/2+f*.2),(r+f*.12,-L/2+f*.5),(r,-L/2+f),(r,L/2-f),(r+f*.12,L/2-f*.5),(r+f*.42,L/2-f*.2),(r+f,L/2),(r+f,L/2+.5),(0,L/2+.5)]
        return rev(pr).translate((x,y,z))
    o=None; T=16.6
    for z in (2*SP,SP,0,-SP,-2*SP):
        m=munon(31.1,30.4,z); o=m if o is None else o.union(m)
    contra={0:1,1:1,2:1,3:0,4:0,5:1,6:1,7:1}
    for j,z in enumerate(ZP):
        a=rad(ANG[j]); x,y=RC*math.sin(a),RC*math.cos(a); o=o.union(munon(26.65,48.4,z,x,y))
        for k,s in ((0,1),(1,-1)):
            zc=z+s*(24.2+T/2); n=2*j+k
            alma=cil(41,T,(0,0,-T/2)).union(cil(34.5,T,(0,RC,-T/2))).union(poli([(-41,0),(-34.5,RC),(34.5,RC),(41,0)],-T/2,T/2))
            if contra[n]:
                g=14*(1 if n in (1,2,5) else 0)
                c=cil(75.2,T,(0,0,-T/2)).intersect(poli([(-74,-4),(74,-4),(90,-90),(-90,-90)],-T/2,T/2)); c=filete(c,'|Z',7); alma=alma.union(c)
            alma=bisel(alma,'|Z' if False else '%CIRCLE',1.6)
            o=o.union(alma.rotate((0,0,0),(0,0,1),-ANG[j]).translate((0,0,zc)))
    o=o.union(rev([(0,236),(33,236),(33,241),(22.5,243),(22.5,272),(15.8,273),(15.8,330),(14.6,331.5),(0,331.5)]))       # nariz
    o=o.union(rev([(0,-236),(45.5,-236),(45.5,-251),(44.5,-252.5),(0,-252.5)]))
    for i in range(6): o=o.cut(cil(5.6,20,(36*math.cos(rad(60*i)),36*math.sin(rad(60*i)),-254)))
    o=o.cut(cil(9,14,(0,0,-254))).cut(cil(6,30,(0,0,303)))
    for j,z in enumerate(ZP):   # agujeros de aceite
        a=rad(ANG[j]); d=(math.sin(a),math.cos(a),0)
        for s in (12,-12): o=o.cut(cil(2.8,14,(RC*d[0]+16*d[0],RC*d[1]+16*d[1],z+s),d))
    for z in (2*SP,SP,0,-SP,-2*SP): o=o.cut(cil(3,16,(0,18,z),(0,1,0)))
    return o
# ---------- biela ----------
def biela():
    t=23.5; o=cil(37,t,(0,0,-t/2)).union(filete(caja(-41.6,41.6,-24,16.5,-t/2,t/2),'|Z',5)).union(poli([(-30,14),(-17,46),(17,46),(30,14)],-t/2,t/2)); o=filete(o,'|Z',5)
    v=poli([(-15.8,30),(-10.6,LB-10),(10.6,LB-10),(15.8,30)],-8,8); o=o.union(v).union(bisel(cil(17.2,t,(0,LB,-t/2)),'%CIRCLE',1))
    for s in (1,-1):
        b=poli([(-9.6,52),(-6.2,LB-24),(6.2,LB-24),(9.6,52)],0,6); b=filete(b,'|Z',4.5); o=o.cut(b.translate((0,0,2.6 if s>0 else -8.6)))
    o=o.cut(cil(28.4,60,(0,0,-30))).cut(cil(11.85,60,(0,LB,-30)))
    o=o.cut(caja(-60,60,-.35,.35,-20,-t/2+.9)).cut(caja(-60,60,-.35,.35,t/2-.9,20)).cut(caja(-60,-42.6,-.35,.35,-20,20)).cut(caja(42.6,60,-.35,.35,-20,20))
    return o
def cojinete(): return cil(28.4,22.6,(0,0,-11.3)).cut(cil(26.75,30,(0,0,-15)))
def pernos_biela():
    o=None
    for s in (1,-1):
        b=cil(4.8,50,(s*34,-29,0),(0,1,0)).union(WP('XZ',origin=(s*34,-24,0)).polygon(6,15).extrude(7.6)).union(bisel(cil(6.6,4.4,(s*34,16.2,0),(0,1,0)),'%CIRCLE',1)); o=b if o is None else o.union(b)
    return o
# ---------- pistón con sus ranuras ----------
RP=50.55
def piston():
    g=lambda y0,y1,d:[(RP,y1),(RP-d,y1),(RP-d,y0),(RP,y0)]
    pr=[(0,HP),(RP-.9,HP),(RP,HP-.9)]+g(29.9,32.0,4.8)+g(22.9,25.0,4.8)+g(14.8,19.6,4.6)+[(RP,-28.2),(RP-1,-29.2),(44.6,-29.2),(44.6,8),(41,16),(33,24),(18,29),(0,30.4)]
    o=revY(pr)
    for s in (1,-1): # recortes a los lados del perno y sus apoyos
        c=caja(-70,70,-40,9,s*35 if s>0 else -80,80 if s>0 else -35); c=filete(c,'|X',7); o=o.cut(c)
        b=bisel(cil(17.2,30,(0,0,s*13.5),(0,0,s)),'%CIRCLE',1).union(caja(-17.2,17.2,0,27,min(s*13.5,s*43.5),max(s*13.5,s*43.5))); o=o.union(b.intersect(cil(48.5,80,(0,-40,0),(0,1,0))))
    o=o.cut(cil(11.8,140,(0,0,-70)))
    # rebajes en la corona para que las válvulas no toquen, como en los pistones de verdad (cy = +40.2: de la cara del bloque a la corona)
    for z in (DZ,-DZ): p=(C0[0]-A[0]*9.5,C0[1]-A[1]*9.5+.6+HP); o=o.cut(cil(RVA+2.4,40,(p[0],p[1],z),(A[0],A[1],0)))
    return o
def anillo(y0,y1,ri=46.6,gap=1.0,ang=0):
    r=revY([(ri,y0+.12),(RB-.25,y0+.12),(RB,y0+.45),(RB,y1-.45),(RB-.25,y1-.12),(ri,y1-.12)]); return r.cut(caja(30,60,y0-1,y1+1,-gap/2,gap/2).rotate((0,0,0),(0,1,0),ang))
def anillos(): return anillo(29.9,32.0,ang=20).union(anillo(22.9,25.0,ang=200))
def anillo_aceite():
    o=anillo(14.8,15.9,ang=80).union(anillo(18.5,19.6,ang=100)); e=revY([(47.4,15.9),(49.6,15.9),(49.6,18.5),(47.4,18.5)])
    for i in range(24): e=e.cut(caja(44,52,16.3,18.1,-2.2,2.2).rotate((0,0,0),(0,1,0),15*i))
    return o.union(e)
def perno(): return bisel(cil(11.77,73,(0,0,-36.5)),'%CIRCLE',.8).cut(cil(7,90,(0,0,-45)))
# ---------- árbol de levas: 16 levas con la forma de verdad ----------
LEVA=7.7; RBL=16.6                                                  # alzada de la leva y radio base
DUR=136                                                            # grados de leva que dura abierta (272 de cigüeñal)
CEN={'A':(360+108)/2,'E':(360-112)/2}                               # centro de cada leva: admisión 108° después y escape 112° antes del cruce (360° de cigüeñal tras la explosión), en grados de leva
FASE=[0,630,270,180,450,360,540,90]                                 # grados de cigüeñal en que explota cada cilindro 1..8 (orden 1-8-4-3-6-5-7-2)
def alza(d):                                                       # d = grados de leva desde el centro de la leva
    d=abs((d+180)%360-180); h=DUR/2
    if d>=h: return 0.
    x=d/h; return LEVA*(1-10*x**3+15*x**4-6*x**5)**1.35 if x<1 else 0.
def arbol():
    o=None
    for z in (2*SP,SP,0,-SP,-2*SP):
        m=bisel(cil(23.7,20,(0,0,z-10)),'%CIRCLE',.8); o=m if o is None else o.union(m)
    o=o.union(cil(14.2,4*SP+30,(0,0,-2*SP-10)))
    for i in range(3): o=o.cut(cil(3.4,14,(9.5*math.cos(rad(120*i)),9.5*math.sin(rad(120*i)),232)))
    return o
def levas():
    """las 16 levas hechas punto por punto (perfil polar r = base + alza), con su bisel"""
    P,N,I,n=[],[],[],0; K=112; W=6.6; B=.7
    for banco in (1,-1):
        for (t,zl,i) in VAL:
            z=(zl if banco>0 else -zl)+banco*OFF; ci=i if banco>0 else 3-i; c=2*ci+(1 if banco>0 else 2); th0=45*banco-(CEN[t]+FASE[c-1]/2)
            d=np.arange(K)*360/K; r=np.array([RBL+alza(x) for x in d]); e=.05; dr=np.array([(alza(x+e)-alza(x-e))/(2*rad(e)) for x in d]); w=np.radians(th0+d)
            er=np.stack([np.sin(w),np.cos(w)],1); et=np.stack([np.cos(w),-np.sin(w)],1); nn=er*r[:,None]-et*dr[:,None]; nn/=np.linalg.norm(nn,axis=1)[:,None]; p=er*r[:,None]; pi=p-nn*B
            def anillo(q,zz,nr): P.append(np.c_[q,np.full(K,zz)]); N.append(nr); 
            z3=lambda s:np.tile([0,0,s],(K,1)); mz=lambda s:np.c_[nn,np.full(K,s)]/2**.5
            for q,zz,nr in ((p,z-W+B,np.c_[nn,np.zeros(K)]),(p,z+W-B,np.c_[nn,np.zeros(K)]),(p,z+W-B,mz(1)),(pi,z+W,mz(1)),(p,z-W+B,mz(-1)),(pi,z-W,mz(-1)),(pi,z+W,z3(1)),(er*13.9,z+W,z3(1)),(pi,z-W,z3(-1)),(er*13.9,z-W,z3(-1))): anillo(q,zz,nr)
            k=np.arange(K); k1=(k+1)%K
            for a_,b_,s in ((0,1,1),(2,3,1),(5,4,1),(6,7,1),(9,8,1)):
                A_,B_=n+a_*K,n+b_*K; I.append(np.stack([A_+k,B_+k1,A_+k1],1)); I.append(np.stack([A_+k,B_+k,B_+k1],1))
            n+=10*K
    P=np.concatenate(P); N=np.concatenate(N); I=np.concatenate(I); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); m=(f*N[I[:,0]]).sum(1)<0; I[m]=I[m][:,::-1]
    np.savez(os.path.join(DIR,'levas.npz'),p=P.astype(np.float32),n=N.astype(np.float32),i=I.astype(np.uint32),m=np.ones(len(P),np.float32)); print('levas',len(I),'tri',int(m.sum()),'volteados')
if __name__=='__main__':
    q=sys.argv[1:]; P_={'ciguenal':(ciguenal,1),'biela':(biela,lambda f:0 if f.geomType()!='PLANE' and f.geomType()!='CYLINDER' else (1 if abs(f.normalAt().z)>.9 and abs(abs(f.Center().z)-11.8)<.2 else (.0))),'cojinete':(cojinete,1),'pernos_biela':(pernos_biela,1),'piston':(piston,1),'anillos':(anillos,1),'anillo_aceite':(anillo_aceite,1),'perno':(perno,1),'arbol':(arbol,1)}
    if not q or 'arbol' in q: levas()
    for k in (q or P_): guardar(k,P_[k][0](),maq=P_[k][1],tol=.06 if k!='arbol' else .05)
