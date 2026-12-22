# Tiempos de lo que pasa en pantalla en el episodio 3, con las mismas fórmulas que la página (tools/partes/*.js).
import math
PI=math.pi;TAU=2*PI
def cl(v,a=0.0,b=1.0): return max(a,min(b,v))
def pr(t,a,b): return cl((t-a)/(b-a))
def lerp(a,b,k): return a+(b-a)*k
def eo(t): t=cl(t);return 1-(1-t)**3
def eio(t):
    t=cl(t);return 4*t*t*t if t<0.5 else 1-(-2*t+2)**3/2
def rnd(n):
    s=math.sin(n*12.9898+78.233)*43758.5453;return s-math.floor(s)
T_RAYOS=[0.0,8.62,48.06,54.72];T_RAYITO=36.20
def relamp(t,t0):
    d=t-t0
    if d<0 or d>1.1: return 0
    if d<0.07: return 1
    if d<0.13: return 0.2
    if d<0.2: return 0.85
    return 0.85*math.exp(-(d-0.2)*6.5)
def pasos(w,a,b,fase=0.0):
    """un pie toca el piso cada vez que |sen(w·t+fase)| llega a 1"""
    out=[];k=math.ceil((w*a+fase-PI/2)/PI)
    while True:
        t=(PI/2+k*PI-fase)/w
        if t>=b: break
        if t>=a: out.append(round(t,3))
        k+=1
    return out
# murciélagos de la entrada: salida, llegada y lado de cada uno
def murcielagos(): return [(0.16+i*0.085,0.16+i*0.085+0.95+0.25*rnd(i),1 if i%2 else -1) for i in range(10)]
T_CAE=1.56;H0=0.41;T_PISO=T_CAE+math.sqrt(2*(H0-0.02)/9.8)          # la llave
REBOTES=[T_PISO,T_PISO+0.2,T_PISO+0.3]
PIEZAS=[7.26,7.50,7.76];JUNTA=(8.02,8.22)
DESP=[12.16+i*0.05 for i in range(5)]                                 # los accesorios salen flotando
SEC=[(13.62,14.64,15.12),(20.62,21.64,22.18),(26.97,28.05,28.72)];VUELO=0.42
FOTO=[18.94,19.44]
V_BANDA,SEP,T_ALTO,T_FR,Z_G=0.8,0.4,25.62,0.42,0.62
def vel_banda(t):
    if t<T_ALTO-T_FR: return V_BANDA
    return V_BANDA*(1-pr(t,T_ALTO-T_FR,T_ALTO))
def recorrido(t):
    ta=T_ALTO-T_FR
    if t<ta: return V_BANDA*(t-20)
    d=min(t,T_ALTO)-ta;return V_BANDA*(ta-20)+V_BANDA*d-0.5*V_BANDA/T_FR*d*d
def z_pato(j,t): return Z_G+j*SEP-(recorrido(T_ALTO)-recorrido(t))
def t_igual():
    out=[]
    for j in range(1,40):
        q=22.7
        while q<24.6:
            if z_pato(j,q)<0.78<=z_pato(j,q+1/240): out.append(round(q,3));break
            q+=1/240
    return sorted(out)
TABLILLAS=[29.42+i*0.09 for i in range(5)];T_HOM,T_MUJ=30.78,31.24
POP=[38.30,38.70,39.02,39.38]
JA=[49.8,49.95,50.1]
T_PUF=48.06;T_VUELA,T_POSA=53.6,54.42
if __name__=='__main__':
    print('pasos entrada',pasos(6.6,0,1.52));print('pasos calle',pasos(7.4,26.9,34.6));print('piso',round(T_PISO,3));print('igual',t_igual())
    print('murciélagos',[(round(a,2),round(b,2),c) for a,b,c in murcielagos()])
