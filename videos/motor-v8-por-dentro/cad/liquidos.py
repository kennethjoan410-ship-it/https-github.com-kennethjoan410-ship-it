"""El agua y el aceite como sólidos: así también se ven cortados"""
from afuera import *
def agua_bloque():
    o=None
    for b in (1,-1):
        ag=None
        for z in CIL: ag=U(ag,cil(64.2,88,(0,-97,z),(0,1,0)))
        for z in CIL: ag=ag.cut(cil(55.2,100,(0,-103,z),(0,1,0)))
        o=U(o,aGlobal(ag,b))
    return o
def agua_culata():
    mas=None
    for t,z,i in VAL: mas=U(mas,(lumbrera_a if t=='A' else lumbrera_e)(z,i,4.6)); mas=U(mas,eje(12,80,12.5,z))
    for i in range(4): mas=U(mas,camara(i,6.5)); mas=U(mas,buj(4,90,18.5,i))
    for x,z in PERN: mas=U(mas,cil(11.5,120,(x,-2,z),(0,1,0)))
    return poli([(-58,10),(71,10),(71,48),(60,60),(12,77),(-8,75),(-58,51)],-Lh+10,Lh-10).cut(mas)
def aceite():
    e=2.3; o=caja(-116+e,116-e,-198+e,-124,-240+e,60-e); o=filete(o,'|Z',13)
    try: o=o.edges('|X and <Y').fillet(12)
    except Exception: pass
    return o.cut(bomba())
if __name__=='__main__':
    P_=dict(agua_bloque=agua_bloque,agua_culata=agua_culata,aceite=aceite)
    for k in sys.argv[1:] or P_: guardar(k,P_[k](),maq=0,tol=.25,ang=.3)
