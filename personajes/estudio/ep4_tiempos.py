# Línea de tiempo del episodio 4: cuándo empieza cada frase y cada palabra (medido en la voz grabada). Escribe tiempos.json, que usan la página y la mezcla.
import json,sys,os
AQUI=os.path.dirname(os.path.abspath(__file__));SAL=os.path.join(AQUI,'..','..','videos','bostezo-por-dentro','tiempos.json')
# id, quién, inicio en el video, [(palabra, desde, hasta) dentro de la frase]
L=[
 ('01','lupe',0.10,[('Te',0,.14),('reto',.14,.62),('a',.62,.72),('terminar',.72,1.0),('este',1.0,1.32),('video…',1.32,1.94),('¡sin',2.14,2.46),('bostezar!',2.46,3.2)]),
 ('02','chepe',3.30,[('¡Uy,',.08,.48),('qué',.52,.80),('fáci…!',.84,1.5),('¡Aaaaahhh!',2.08,3.6)]),
 ('03','lupe',7.20,[('¡Don',.38,.66),('Chepe!',.66,1.24),('¡Ya',1.48,2.3),('perdió!',2.36,3.0)]),
 ('04','lupe',10.30,[('En',0,.14),('un',.14,.24),('experimento,',.24,.98),('más',1.02,1.28),('de',1.28,1.42),('la',1.42,1.5),('mitad',1.5,1.7),('bostezó…',1.7,2.36),('¡solo',2.52,2.98),('por',2.98,3.2),('ver',3.2,3.46),('bostezos!',3.46,4.2)]),
 ('05','chepe',14.65,[('¡Vamos',.04,.34),('a',.34,.5),('verlo',.5,.72),('por',.72,.86),('dentro!',.86,1.3)]),
 ('06','lupe',16.15,[('La',0,.14),('quijada',.14,.54),('se',.54,.7),('abre,',.7,1.16),('los',1.38,1.48),('pulmones',1.48,1.9),('se',1.9,2.08),('llenan…',2.08,2.5),('¡y',2.62,2.84),('dura',2.84,3.02),('unos',3.02,3.24),('seis',3.24,3.6),('segundos!',3.6,4.24)]),
 ('07','lupe',20.55,[('¿Será',0,.36),('porque',.36,.54),('falta',.54,.84),('oxígeno?',.84,1.5)]),
 ('08','chepe',22.15,[('¡No!',0,.54),('Respirando',.80,1.28),('oxígeno',1.28,1.8),('puro…',1.8,2.14),('¡bostezaron',2.26,3.0),('igual!',3.0,3.48),('Una',3.76,3.94),('teoría',3.94,4.38),('dice',4.38,4.8),('que',4.8,4.96),('refresca',4.96,5.44),('el',5.44,5.52),('cerebro.',5.52,5.94)]),
 ('09','lupe',28.25,[('Nivel',0,.38),('dos:',.38,.88),('¡perros!',1.04,1.64)]),
 ('10','chepe',30.35,[('En',0,.16),('otro',.16,.32),('experimento,',.32,1.04),('a',1.2,1.34),('veintiuno',1.34,1.92),('de',1.92,2.04),('veintinueve…',2.04,2.72),('¡se',2.84,3.18),('les',3.18,3.38),('pegó!',3.38,3.92)]),
 ('11','lupe',34.65,[('Nivel',0,.4),('tres:',.4,.92),('¡bebés!',1.1,1.86)]),
 ('12','chepe',36.70,[('¡Bostezan',0,.68),('desde',.68,.86),('la',.86,1.08),('panza',1.12,1.6),('de',1.6,1.74),('mamá!',1.74,2.3)]),
 ('13','lupe',39.55,[('Taparse',0,.38),('la',.38,.54),('boca',.54,.76),('es',.76,.94),('educado…',.94,1.6),('¡pero',1.84,2.04),('se',2.04,2.22),('pega',2.22,2.48),('igual!',2.48,3.0)]),
 ('14','lupe',42.80,[('Jefe',.08,.36),('final:',.36,.8),('¡tu',1.0,1.16),('familia!',1.16,1.96),('Entre',2.08,2.34),('más',2.34,2.58),('cercano…',2.58,3.16),('¡más',3.3,3.6),('se',3.6,3.7),('pega!',3.7,4.08)]),
 ('15','lupe',47.05,[('Yo',.14,.32),('no',.32,.5),('voy',.5,.82),('a…',.82,1.26),('no',1.46,1.86),('voy',1.86,2.18),('a…',2.18,2.56),('¡aaaaahhh!',3.12,4.5)]),
 ('16','chepe',51.95,[('¿Y',.34,.52),('usted',.52,.9),('cuántos',.9,1.36),('lleva?',1.36,1.72),('Mándeselo',1.96,2.3),('a',2.3,2.38),('su',2.38,2.48),('familia:',2.48,2.92),('¡el',3.16,3.28),('que',3.28,3.4),('bostece',3.4,3.8),('primero…',3.8,4.36),('lava',4.48,4.72),('los',4.72,4.98),('trastes!',4.98,5.46)])]
DUR=58.9
# cortes entre tomas (las letras son las de js/tomas.js)
C=dict(b=3.28,c=7.30,d=8.62,e=10.28,f=12.02,g=14.60,h=16.08,i=17.45,j=18.70,k=20.50,l=22.10,m=22.86,n=25.75,o=28.20,p=31.40,q=34.60,r=36.62,s=39.50,t=42.72,u=44.82,v=47.00,w=51.90,x=54.92,fin=DUR)
# bostezos que se ven: quién, cuándo empieza, cuánto dura y en qué tomas vale
BOS=[('chepe',4.70,2.55,0,'e'),('chepe',10.20,2.6,'e','f'),('chepe',16.02,3.1,'h','j'),('chepe',16.6,5.2,'j','k'),('chepe',39.35,2.4,'s','t'),('chepe',57.95,2.5,'x',99),('canelo',29.75,1.75,0,'p'),('canelo',41.12,1.65,'s','t'),('lupe',49.60,2.45,'v','w')]
# bostezos que suma el contador: cuándo, cuántos y en cuánto tiempo
CUENTA=[(5.55,1,0),(12.55,11,1.35),(16.85,1,0),(24.55,3,.5),(30.42,1,0),(32.05,21,1.55),(37.75,1,0),(40.05,1,0),(41.75,1,0),(45.35,11,1.3),(50.35,1,0),(58.70,1,0)]
# música: desde, hasta, golpes, ¿los personajes rebotan?
RITMO=[(0,'b',6,1),('c','e',6,1),('e','g',8,1),('g','k',12,1),('k','n',10,1),('n','o',5,1),('o','q',12,1),('q','s',9,0),('s','t',6,1),('t','v',8,1),('w','fin',14,1)]
T=lambda x:C[x] if isinstance(x,str) else x
o={'dur':DUR,'cortes':C,'bos':[{'q':q,'t':t,'d':d,'a':T(a),'b':T(b)} for q,t,d,a,b in BOS],'cuenta':[{'t':t,'n':n,'dura':d} for t,n,d in CUENTA],'ritmo':[[T(a),T(b),n,s] for a,b,n,s in RITMO],'lineas':[{'id':i,'q':q,'s':s,'w':[[p,round(s+a,3),round(s+b,3)] for p,a,b in w]} for i,q,s,w in L]}
ant=0
for l in o['lineas']:
    a,b=l['w'][0][1],l['w'][-1][2];print(l['id'],l['q'],'%.2f'%l['s'],'habla %.2f-%.2f'%(a,b),'hueco %.2f'%(a-ant));ant=b
    for u,v in zip(l['w'],l['w'][1:]):assert u[2]<=v[1]+1e-6 and u[1]<u[2],(u,v)
json.dump(o,open(SAL,'w'),ensure_ascii=False,separators=(',',':'));print('dur',DUR,os.path.getsize(SAL),'bytes')
