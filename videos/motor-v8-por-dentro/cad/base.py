"""Medidas reales (mm) de un V8 clásico de 5.7 litros a 90°, con varillas y balancines, y cómo se guarda cada pieza.
Ejes: X = derecha viéndolo de frente, Y = arriba, Z = hacia el frente del motor. El cigüeñal está en X=Y=0.
En cada banco (fila de 4 cilindros) se trabaja en su propio marco: x = hacia afuera, y = a lo largo del cilindro desde la cara del bloque, z = igual."""
import math,sys,os,json,time
import numpy as np, cadquery as cq
from cadquery import Workplane as WP, Vector as V
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRep import BRep_Tool
from OCP.TopLoc import TopLoc_Location
from OCP.TopAbs import TopAbs_REVERSED
from OCP.BRepLib import BRepLib_ToolTriangulatedShape
from OCP.GeomAbs import GeomAbs_Plane,GeomAbs_Cylinder
R2=math.sqrt(.5); rad=math.radians
RB=50.8; RC=44.2; LB=144.8; HP=39.6; DECK=229.2; SP=111.76; OFF=11.2; CAMY=114.8   # radio del cilindro, media carrera, biela, alto del pistón, cara del bloque, distancia entre cilindros, desfase entre filas, árbol de levas
ZP=[1.5*SP,.5*SP,-.5*SP,-1.5*SP]                                   # los 4 muñones, de adelante hacia atrás
ANG=[45,135,315,225]                                               # ángulo de cada muñón (0,90,270,180 respecto al primero): cigüeñal en cruz
# válvulas en línea, inclinadas 23°: c0 = centro de la cabeza, a = hacia la punta del vástago, p = hacia afuera
TI=rad(23); C0=(4.,14.); A=(-math.sin(TI),math.cos(TI)); P=(math.cos(TI),math.sin(TI))
def va(p,a): return (C0[0]+P[0]*p+A[0]*a, C0[1]+P[1]*p+A[1]*a)
RVA,RVE=24.6,19.05                                                 # radios de válvula: admisión 1.94", escape 1.50"
DZ=23.2                                                            # separación de cada válvula al centro del cilindro
CIL=[1.5*SP,.5*SP,-.5*SP,-1.5*SP]
# orden real de las válvulas a lo largo de la culata: E A A E E A A E
VAL=[]
for i,z in enumerate(CIL):
    s=1 if i%2==0 else -1
    VAL.append(('E',z+s*DZ,i)); VAL.append(('A',z-s*DZ,i))
def cil(r,h,at=(0,0,0),d=(0,0,1)): return WP(cq.Solid.makeCylinder(r,h,V(*at),V(*d)))
def cono(r1,r2,h,at=(0,0,0),d=(0,0,1)): return WP(cq.Solid.makeCone(r1,r2,h,V(*at),V(*d)))
def esf(r,at): return WP(cq.Solid.makeSphere(r,V(0,0,0),V(0,0,1),-90,90,360).moved(cq.Location(V(*at))))
def caja(x0,x1,y0,y1,z0,z1): return WP(cq.Solid.makeBox(x1-x0,y1-y0,z1-z0,V(x0,y0,z0)))
def tubo(pts):
    """cadena de tramos cónicos con bolitas en las uniones: [(x,y,z,r),…]"""
    o=None
    for i,(x,y,z,r) in enumerate(pts):
        s=esf(r,(x,y,z)); o=s if o is None else o.union(s)
        if i:
            x0,y0,z0,r0=pts[i-1]; d=V(x-x0,y-y0,z-z0); L=d.Length
            t=cil(r,L,(x0,y0,z0),d.toTuple()) if abs(r-r0)<1e-6 else cono(r0,r,L,(x0,y0,z0),d.toTuple()); o=o.union(t)
    return o
def poli(pts,z0,z1): return WP('XY').workplane(offset=z0).polyline(pts).close().extrude(z1-z0)
def rev(pts): return WP('XZ').polyline(pts).close().revolve(360,(0,0,0),(0,1,0))   # perfil (r,z) que gira sobre el eje Z
def revY(pts): return WP('XY').polyline(pts).close().revolve(360,(0,0,0),(0,1,0))  # perfil (r,y) que gira sobre el eje Y
def filete(w,sel,r):
    for k in (r,r*.6,r*.35):
        try: return w.edges(sel).fillet(k)
        except Exception: pass
    print('   sin redondeo',sel,r); return w
def bisel(w,sel,r):
    try: return w.edges(sel).chamfer(r)
    except Exception: print('   sin bisel',sel,r); return w
DIR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'piezas')
def guardar(nombre,forma,tol=.10,ang=.16,maq=None):
    """triángulos con la normal exacta de cada superficie. maq(cara)->0..1: 1 = maquinado (brillante), 0 = fundido"""
    t=time.time(); sh=forma.val() if isinstance(forma,WP) else forma
    if isinstance(forma,WP) and len(forma.vals())>1: sh=cq.Compound.makeCompound(forma.vals())
    BRepMesh_IncrementalMesh(sh.wrapped,tol,False,ang,True); PO,NO,IX,MA=[],[],[],[]; n=0
    for f in sh.Faces():
        loc=TopLoc_Location(); tr=BRep_Tool.Triangulation_s(f.wrapped,loc)
        if tr is None: continue
        BRepLib_ToolTriangulatedShape.ComputeNormals_s(f.wrapped,tr); T=loc.Transformation(); inv=f.wrapped.Orientation()==TopAbs_REVERSED
        k=tr.NbNodes(); p=np.empty((k,3)); q=np.empty((k,3))
        for i in range(1,k+1):
            a=tr.Node(i).Transformed(T); b=tr.Normal(i).Transformed(T); p[i-1]=(a.X(),a.Y(),a.Z()); q[i-1]=(b.X(),b.Y(),b.Z())
        ix=np.array([tr.Triangle(i).Get() for i in range(1,tr.NbTriangles()+1)],np.int64)-1
        if inv: ix=ix[:,::-1]
        # la normal debe apuntar igual que los triángulos
        fn=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]]); s=(fn*q[ix[:,0]]).sum()
        if s<0: q=-q
        m=0. if maq is None else (float(maq) if not callable(maq) else float(maq(f)))
        PO.append(p); NO.append(q); IX.append(ix+n); MA.append(np.full(k,m)); n+=k
    PO=np.concatenate(PO).astype(np.float32); NO=np.concatenate(NO).astype(np.float32); IX=np.concatenate(IX).astype(np.uint32); MA=np.concatenate(MA).astype(np.float32)
    os.makedirs(DIR,exist_ok=True); np.savez(os.path.join(DIR,nombre+'.npz'),p=PO,n=NO,i=IX,m=MA)
    bb=PO.min(0),PO.max(0); vol=sh.Volume()/1e3
    print(f'{nombre:16s} {len(IX):7d} tri {len(PO):7d} pts  vol {vol:8.1f} cm3  x {bb[0][0]:.0f}..{bb[1][0]:.0f} y {bb[0][1]:.0f}..{bb[1][1]:.0f} z {bb[0][2]:.0f}..{bb[1][2]:.0f}  {"ok" if sh.isValid() else "REVISAR"} {time.time()-t:.1f}s',flush=True)
def plana(f): return f.geomType()=='PLANE'
from OCP.BRepAdaptor import BRepAdaptor_Surface
def radio(f):                                                      # radio de una cara cilíndrica
    try: return BRepAdaptor_Surface(f.wrapped).Cylinder().Radius()
    except Exception: return -1.
