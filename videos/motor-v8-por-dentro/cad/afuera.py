from culata import *
XF=-118.                                                            # cara de admisión de la culata
U=lambda a,b:b if a is None else a.union(b)
def tapa_valvulas():                                               # marco del banco
    o=caja(-113,14,88,152,-231,231); o=filete(o,'|Z and >Y',17); o=filete(o,'|Y',12); o=o.faces('<Y').shell(-2.2)
    f=caja(-117.5,18.5,88,91,-235.5,235.5); f=filete(f,'|Y',13).cut(filete(caja(-110.6,11.6,80,100,-228.6,228.6),'|Y',10)); o=o.union(f)
    for x in range(-88,-8,13): o=o.union(filete(caja(x-2.1,x+2.1,150,156.5,-196,196),'|X and >Y',4))
    for z in (-150,-50,50,150):
        for x in (18.5,-117.5): o=o.union(cil(6.4,4,(x-3*(1 if x>0 else -1),90.8,z),(0,1,0)))
    return o
def tapon_aceite(): return revY([(0,150),(15,150),(15,160),(20,161),(20,170),(17,173),(0,173)]).translate((-49.5,0,168))
def multiple():
    o=caja(-54,54,284,322,-74,74); o=filete(o,'|Y',14); i=filete(caja(-46,46,291,330,-66,66),'|Y',10); tu=hu=None
    for b in (1,-1):
        fl=aGlobal(filete(caja(XF-11,XF,16,60,-226,226),'|X',6),b); o=o.union(fl)
        for k in (0,1,2,3):
            zc=CIL[k]; s=1 if k%2==0 else -1; zl=(zc-s*DZ)+(-s)*(SP/2-DZ)+s*13.2; Z=b*zl+b*OFF
            p0=bk(XF,37.5,b); p1=bk(XF-26,39,b); zf=(1 if zl*b>0 else -1)*(46 if abs(zl)>SP else 18)
            P=[(p0[0],p0[1],Z),(p1[0],p1[1],Z*.985),(b*66,302,Z*.62+zf*.38),(b*42,304,zf)]
            tu=U(tu,tubo([(x,y,z,18-1*(j>0)) for j,(x,y,z) in enumerate(P)])); hu=U(hu,tubo([(x+(b*6 if j==0 else 0),y-(6 if j==0 else 0),z,13.4) for j,(x,y,z) in enumerate(P)]))
    o=o.union(tu).cut(i).cut(hu); q0=bk(XF-3,20,1); q1=bk(XF-3,30,1)
    o=o.union(poli(espejo([(0,262),(60,262),(q0[0]+2,q0[1]),(q1[0]-4,q1[1]),(60,270),(0,270)]),-222,222))
    a=poli(espejo([(0,262),(70,262),bk(XF-2,22,1),bk(XF-2,56,1),(80,300),(0,300)]),196,226); o=o.union(filete(a,'|Z',6)); o=o.union(revY([(0,298),(27,298),(27,306),(21,308),(21,334),(23,335),(23,340),(17,340),(17,300),(0,300)]).translate((0,0,211)))
    for z0,z1 in ((219,241),(-244,-222)): o=o.union(poli(espejo([(0,211.4),(110,211.4),(106.5,226),(88.4,256),bk(XF-2,30,1),(60,268),(0,268)]),z0,z1))
    c=caja(-66,66,320,331,-64,64); c=filete(c,'|Y',9)
    for x in (-24,24):
        for z in (-22,22): c=c.cut(cil(20.5,30,(x,310,z),(0,1,0)))
    o=o.union(c); r=filete(caja(-60,60,322,322.1,-60,60),'|Y',5) if False else None
    return o.cut(cil(17.6,80,(-25,250,-206),(0,1,0)))
def carburador():
    o=caja(-65,65,331,339,-63,63); o=filete(o,'|Y',9); o=o.union(filete(caja(-54,54,339,384,-44,44),'|Y',7)).union(filete(caja(-47,47,343,380,44,73),'|Y',7)).union(filete(caja(-47,47,343,380,-73,-44),'|Y',7))
    o=o.union(cil(64.6,14,(0,384,0),(0,1,0)).intersect(caja(-64.6,64.6,380,400,-50,50))).cut(cil(59,30,(0,386.5,0),(0,1,0)).intersect(caja(-60,60,380,400,-45,45)))
    for x in (-24,24):
        for z in (-22,22): o=o.cut(revY([(0,330),(20.5,330),(20.5,342),(16.4,358),(17,363),(20,375),(20.5,387),(0,387)]).translate((x,0,z)))
    for x in (-24,24):
        for z in (-22,22): o=o.union(revY([(4.4,354),(6.6,354),(7.6,362),(7.2,371),(5.4,371),(5,362)]).translate((x,0,z))).union(caja(min(x,x+(28 if x>0 else -28))-0,max(x,x+(28 if x>0 else -28)),366,370,z-1.8,z+1.8).cut(cil(6,20,(x,360,z),(0,1,0))))
    for z in (-73,73):
        for x in (-32,32): o=o.union(cil(4,3,(x,361,z if z>0 else z-3)))
        o=o.union(cil(9,5,(0,361,z if z>0 else z-5)))
    return o
def mariposas():
    o=None
    for x in (-24,24):
        for z in (-22,22): m=cil(20,1.4,(0,-.7,0),(0,1,0)).rotate((0,0,0),(0,0,1),0).translate((x,0,z)); o=U(o,m)
    return o
def filtro_base(): return revY([(66,392),(70,398),(92,400),(118,400),(124,403),(125.4,408),(123.6,408),(122,404.6),(117,402.2),(92,402.2),(68,400.6),(64.6,394)])
def filtro_papel():
    n=96; pts=[]
    for k in range(n*2): r=113.5 if k%2==0 else 101; a=math.pi*k/n; pts.append((r*math.cos(a),r*math.sin(a)))
    o=WP('XZ',origin=(0,403,0)).polyline(pts).close().extrude(-41).cut(cil(97.5,80,(0,390,0),(0,1,0))); return o
def filtro_aro(): return revY([(96,402.4),(117,402.4),(117,407),(96,407)]).union(revY([(96,441),(117,441),(117,445.6),(96,445.6)])).union(revY([(95.4,404),(97,404),(97,444),(95.4,444)]))
def filtro_tapa():
    o=revY([(0,452),(20,452),(60,450),(104,450.4),(120,448),(127,443),(127.6,438.6),(126,438.6),(125,442),(119,446.2),(104,448.4),(60,448),(20,450),(0,450)]); return o
def mariposa_tuerca(): return revY([(0,452),(8,452),(8,456),(5,466),(0,467)]).union(filete(caja(-17,17,458,472,-1.8,1.8),'|Z',5).cut(caja(-5,5,468,480,-5,5)))
def carter():
    def forma(e,y1):                                               # e = cuánto se mete la pared
        o=caja(-116+e,116-e,-110+e,y1,24,238-e).union(caja(-116+e,116-e,-198+e,y1,-240+e,60-e)).clean(); o=filete(o,'|Z',16-e)
        try: o=o.edges('|X and <Y').fillet(15-e)
        except Exception: print('  carter sin redondeo X')
        return o
    o=forma(0,0).cut(forma(2.2,6))
    fl=filete(caja(-138,138,-4,0,-248,244),'|Y',10).cut(filete(caja(-113,113,-10,6,-237,235),'|Y',10)); o=o.union(fl)
    o=o.union(cil(10,8,(0,-176,-240),(0,0,-1)).union(WP('XY',origin=(0,-176,-248)).polygon(6,17).extrude(-7)))
    return o
def pernos_carter():
    o=None
    for z in range(-220,221,55):
        for x in (-127,127): b=WP('XZ',origin=(x,-4,z)).polygon(6,12).extrude(6).union(cil(8,1.4,(x,-5.4,z),(0,1,0))); o=U(o,b)
    return o
def bomba():                                                       # bomba de aceite con su colador, en la última bancada
    o=filete(caja(-32,32,-92,-54,-236,-186),'|Y',7).union(cil(24,8,(0,-100,-211),(0,1,0)))
    t=tubo([(18,-80,-190,7.5),(26,-120,-160,7.5),(22,-168,-128,7.5),(18,-176,-120,7.5)]); o=o.union(t).union(revY([(0,-172),(9,-172),(34,-182),(35,-188),(32,-188),(8,-177),(0,-177)]).translate((18,0,-120)))
    return o.union(cil(5,150,(-25,-70,-206),(0,1,0)))
def engrane(n,paso,r0,ancho,z,agujeros=0,masa=None):
    R=n*paso/(2*math.pi); pts=[]
    for k in range(n):
        for d,r in ((-.30,R-3.0),(-.19,R+.6),(-.09,R+3.1),(.09,R+3.1),(.19,R+.6),(.30,R-3.0)): a=2*math.pi*(k+d)/n; pts.append((r*math.sin(a),r*math.cos(a)))
    o=poli(pts,z,z+ancho)
    if r0: o=o.cut(cil(r0,40,(0,0,z-10)))
    for k in range(agujeros): a=2*math.pi*k/agujeros; o=o.cut(cil(9.5,40,(R*.62*math.sin(a),R*.62*math.cos(a),z-10)))
    return o
PASO=9.49
def pinon_ciguenal(): return engrane(18,PASO,22.4,11,247).union(cil(30,5,(0,0,242)).cut(cil(22.4,20,(0,0,240))))
def pinon_leva():
    o=engrane(36,PASO,0,11,247,6); o=o.union(cil(20,14,(0,0,245))).cut(cil(3,40,(0,0,240)))
    for i in range(3): a=rad(120*i); o=o.union(WP('XY',origin=(9.5*math.cos(a),9.5*math.sin(a),259)).polygon(6,9).extrude(4))
    return o
def tapa_distribucion():
    P0=cil(48,40,(0,0,243)).union(cil(68,40,(0,CAMY,243))).union(poli([(-48,-0),(48,0),(68,CAMY),(-68,CAMY)],243,283)); P0=filete(P0,'>Z',9)
    i=cil(45,38,(0,0,242)).union(cil(65,38,(0,CAMY,242))).union(poli([(-45,-0),(45,0),(65,CAMY),(-65,CAMY)],242,280)); o=P0.cut(i)
    f=cil(57,5,(0,0,243)).union(cil(77,5,(0,CAMY,243))).union(poli([(-57,0),(57,0),(77,CAMY),(-77,CAMY)],243,248)).cut(i); o=o.union(f)
    for x,y in ((-66,60),(66,60),(-74,130),(74,130),(-38,180),(38,180),(-54,10),(54,10)): o=o.union(cil(7.5,6,(x,y,243)).union(WP('XY',origin=(x,y,249)).polygon(6,10).extrude(4)))
    o=o.cut(cil(24.5,80,(0,0,240))).union(cil(29,6,(0,0,281)).cut(cil(23.4,20,(0,0,275)))); return o.intersect(caja(-120,120,-.01,220,200,320)).union(cil(48,40,(0,0,243)).cut(cil(45,60,(0,0,230))).intersect(caja(-60,60,-60,0,200,320))) if False else o.cut(caja(-200,200,-90,-1,200,248))
def damper(): 
    o=rev([(15.9,288),(34,288),(34,292),(66,292),(66,290),(86,290),(87,291),(87,321),(86,322),(69,322),(69,318),(66,318),(66,322),(64,322),(64,303),(33,303),(33,325),(15.9,325)])
    for k in range(3): a=rad(120*k+30); o=o.cut(cil(4,30,(24*math.cos(a),24*math.sin(a),310)))
    return o.cut(caja(-1.2,1.2,84,90,286,325))
def damper_hule(): return rev([(66,292.5),(69,292.5),(69,317.6),(66,317.6)])
def polea(R,z,r0,canales=2,plato=8):
    w=15; pr=[(r0,z),(R-4,z)]
    for k in range(canales): z0=z+k*w; pr+=[(R,z0+1),(R-.4,z0+2.2),(R-12,z0+6.4),(R-12,z0+8.6),(R-.4,z0+12.8),(R,z0+14)]
    zf=z+canales*w; pr+=[(R-4,zf),(R-16,zf),(R-16,z+plato),(r0+14,z+plato),(r0+12,z+plato+5),(r0,z+plato+5)]; return rev(pr)
def polea_ciguenal():
    o=polea(78,325,16,2); 
    for k in range(4): a=rad(90*k); o=o.cut(cil(10,30,(43*math.cos(a),43*math.sin(a),315)))
    return o.union(WP('XY',origin=(0,0,331)).polygon(6,27).extrude(11)).union(cil(21,3,(0,0,330)))
def polea_agua():
    o=polea(74,325,8,2)
    for k in range(4): a=rad(90*k+45); o=o.cut(cil(9,30,(42*math.cos(a),42*math.sin(a),315)))
    for k in range(4): a=rad(90*k); o=o.union(WP('XY',origin=(17*math.cos(a),17*math.sin(a),333)).polygon(6,10).extrude(6))
    return o.union(cil(11,12,(0,0,330)))
def bomba_agua():
    y=176; o=cil(52,24,(0,y,250)).union(cil(27,50,(0,y,272))).union(cil(20,56,(0,y,272))); o=filete(o,'>Z',3)
    for s in (1,-1): o=o.union(tubo([(s*30,y-4,262,17),(s*84,y+2,262,16),(s*104,y+4,250,16)])).union(filete(caja(s*106-26,s*106+26,y-20,y+26,243,251),'|Z',9))
    return o.union(tubo([(-34,y-20,264,19),(-70,y-52,276,19),(-104,y-60,290,19)])).union(tubo([(-98,y-59,288,21),(-105,y-60,290,21)]))
def volante():
    o=rev([(24,-252.5),(150,-252.5),(150,-256),(154,-256),(154,-268),(120,-268),(118,-272),(118,-276),(60,-276),(56,-268),(24,-268)])
    for k in range(6): a=rad(60*k); o=o.cut(cil(5,40,(36*math.cos(a),36*math.sin(a),-280))).union(WP('XY',origin=(36*math.cos(a),36*math.sin(a),-268)).polygon(6,16).extrude(-7))
    return o
def corona():
    n=153; R=162; pts=[]
    for k in range(n):
        for d,r in ((-.32,R-4.6),(-.16,R),(.16,R),(.32,R-4.6)): a=2*math.pi*(k+d)/n; pts.append((r*math.cos(a),r*math.sin(a)))
    return poli(pts,-267,-256.5).cut(cil(153.6,40,(0,0,-280)))
def distribuidor():
    o=revY([(5.2,96),(16,96),(17,150),(17,262),(30,264),(30,270),(20,272),(20,296),(43,304),(43,322),(40,322),(40,307),(5.2,300)]).translate((-25,0,-206)); return o
def distribuidor_eje(): return cil(5,238,(-25,78,-206),(0,1,0)).union(engrane(13,8.6,0,24,0).rotate((0,0,0),(1,0,0),-90).translate((-25,CAMY-12,-206)))
def rotor(): return filete(caja(-9,30,318,325,-7,7),'|Y',5).union(revY([(0,312),(13,312),(13,325),(7,332),(0,332)])).translate((-25,0,-206))
def distribuidor_tapa():
    o=revY([(39,322),(44,322),(44,330),(41,334),(38,352),(33,360),(16,362),(12,362),(12,376),(8,377),(8,364),(0,364),(0,340),(8,340),(8,352),(30,350),(35,334),(39,331)])
    for k in range(8):
        a=rad(45*k); o=o.union(cil(6.6,24,(27*math.cos(a),352,27*math.sin(a)),(0,1,0)))
    return o.translate((-25,0,-206))
def brida_escape():                                                # marco del banco: placa y tornillos en la cara de escape
    o=filete(caja(80,88,18,62,-214,214),'|X',8)
    for t,z,i in VAL:
        if t=='E':
            o=o.cut(cil(17.4,40,(70,40,z),(1,0,0)))
    for i in range(4): o=o.cut(cil(17,60,(70,57,zb(i)),(1,0,0)))
    for z in (-200,-SP,-44,44,SP,200): o=o.union(WP('YZ',origin=(88,30 if abs(z)<190 else 48,z)).polygon(6,12.5).extrude(6))
    return o
def alternador():
    c=(232,258,0); o=cil(62,62,(0,0,250)).cut(cil(56,16,(0,0,296))); o=filete(o,'<Z',10)
    for k in range(12): a=rad(30*k); o=o.cut(caja(-5,5,40,56,290,330).rotate((0,0,0),(0,0,1),30*k)) if False else o
    for k in range(16): o=o.cut(caja(-3.4,3.4,56,70,262,300).rotate((0,0,0),(0,0,1),22.5*k))
    o=o.union(cil(22,8,(0,0,304))).union(cil(54,3,(0,0,298)).cut(cil(48,10,(0,0,290)))).union(filete(caja(-20,20,-84,-50,262,292),'|Z',9))
    return o
def polea_alternador(): return polea(36,325,8,1,6).union(cil(9,20,(0,0,318))).union(WP('XY',origin=(0,0,338)).polygon(6,20).extrude(8))
if __name__=='__main__':
    P_=dict(tapa_valvulas=(tapa_valvulas,1),tapon_aceite=(tapon_aceite,1),multiple=(multiple,lambda f:1 if f.geomType()=='PLANE' and f.normalAt().y>.99 and f.Center().y>320 else 0),carburador=(carburador,0),mariposas=(mariposas,1),filtro_base=(filtro_base,1),filtro_papel=(filtro_papel,0),filtro_aro=(filtro_aro,0),filtro_tapa=(filtro_tapa,1),mariposa_tuerca=(mariposa_tuerca,1),carter=(carter,0),pernos_carter=(pernos_carter,1),bomba=(bomba,0),pinon_ciguenal=(pinon_ciguenal,1),pinon_leva=(pinon_leva,1),tapa_distribucion=(tapa_distribucion,0),damper=(damper,lambda f:1 if f.geomType()=='PLANE' else 0),damper_hule=(damper_hule,0),polea_ciguenal=(polea_ciguenal,1),polea_agua=(polea_agua,1),bomba_agua=(bomba_agua,0),volante=(volante,1),corona=(corona,1),distribuidor=(distribuidor,1),distribuidor_eje=(distribuidor_eje,1),rotor=(rotor,0),distribuidor_tapa=(distribuidor_tapa,0),brida_escape=(brida_escape,1),alternador=(alternador,0),polea_alternador=(polea_alternador,1))
    q=sys.argv[1:]
    for k in (q or P_):
        t=time.time()
        try: guardar(k,P_[k][0](),maq=P_[k][1],tol=.15,ang=.22)
        except Exception as e: print(k,'FALLO',repr(e)[:200],flush=True)
