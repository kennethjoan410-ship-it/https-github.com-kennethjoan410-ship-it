/* Episodio 4: el bostezo por dentro. Con Don Chepe, Lupe y Canelo. Todo se calcula para cualquier instante t (window.renderAt). */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {crearPersonaje,REPOSO} from '../../../personajes/v2/personaje.js';
import {crearCanelo} from '../../../personajes/v2/canelo.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {Actuacion,BASE,vaiven,parpadeo,hablar,ponerHabla,colgante,bostezo,ponerBostezo} from '../../../personajes/v2/movimiento.js';
import {crearSala} from './sala.js';
import {crearRotulos} from './rotulos.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):0.5,W=1080,H=1920;
const cv=document.getElementById('c');cv.width=W*ESC;cv.height=H*ESC;const x=cv.getContext('2d');
const V3=(...a)=>new THREE.Vector3(...a);
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*ESC,H*ESC,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;
const lente=crearLente(r,W*ESC,H*ESC);Object.assign(lente.G.vineta,{value:0.10});lente.G.brillo.value=0.05;lente.G.grano.value=0.005;lente.G.sat.value=1.08;lente.G.sombras.value.setRGB(0.004,0.004,0.006);
const s=new THREE.Scene();{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;s.environmentIntensity=0.42;}
const sala=crearSala();s.add(sala.g);const chepe=crearPersonaje('chepe'),lupe=crearPersonaje('lupe'),canelo=crearCanelo();s.add(chepe.root,lupe.root,canelo.root);
const cam=new THREE.PerspectiveCamera(30,W/H,0.05,30);

/* ---------- tiempos (se cambian por los de la voz cuando esté grabada) ---------- */
const DUR=11.6;
const PAL=[['Te',0.35,0.50,'lupe',1],['reto',0.50,0.86,'lupe',1],['a',0.86,0.94,'lupe',1],['terminar',0.94,1.38,'lupe',1],['este',1.38,1.60,'lupe',1],['video…',1.60,2.02,'lupe',1],['sin',2.14,2.40,'lupe',1],['bostezar.',2.40,3.02,'lupe',1],
  ['¡Uy,',3.42,3.66,'chepe',2],['qué',3.66,3.82,'chepe',2],['fáci…',3.82,4.22,'chepe',2],['¡Aaaaahhh!',4.62,6.60,'chepe',3],['¡Don',7.38,7.58,'lupe',4],['Chepe!',7.58,8.02,'lupe',4],['¡Ya',8.18,8.38,'lupe',4],['perdió!',8.38,8.90,'lupe',4]];
const BOS=[{q:'chepe',t:4.15,d:3.15},{q:'canelo',t:9.70,d:1.75}];
const rot=crearRotulos(x,{palabras:PAL,bostezos:[5.55,10.45],niveles:[],cortes:[3.25,7.20,8.98],dur:58});
const habla={lupe:hablar(PAL.filter(p=>p[3]==='lupe').map(p=>p.slice(0,3))),chepe:hablar(PAL.filter(p=>p[3]==='chepe'&&p[4]!==3).map(p=>p.slice(0,3)))};

/* ritmo de la música: [desde, hasta, segundos por tiempo]. Los personajes rebotan suavecito con cada golpe */
const RITMO=[[0,3.25,3.25/6],[7.20,8.98,1.78/4],[10.86,11.7,0.24]];
const rebote=(t)=>{for(const [a,b,d] of RITMO)if(t>=a&&t<b){const u=((t-a)/d)%1;return Math.pow(1-u,2)*ss(0,0.10,u)*1.25;}return 0;};

/* ---------- poses ---------- */
const CINTURA={p:[0.22,-0.80,0.12],codo:[1,-0.1,-0.7],d:[-0.55,-0.45,0.75],n:[-0.9,0.1,-0.4],dedos:MANOS.suave};
const RODILLA=(k=1)=>({p:[0.10,-0.70,0.56],codo:[0.8,-0.3,-0.6],d:[-0.25,-0.62,0.9],n:[-0.2,-1,-0.3],dedos:MANOS.relajada});
const ESTIRA=[{p:[0.64,0.70,-0.05],codo:[0.9,-0.1,-0.6],d:[0.1,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio},{p:[0.72,0.58,-0.04],codo:[0.9,-0.1,-0.6],d:[-0.25,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio}];
const SENTADO={pos:[-0.30,-0.628,0],sienta:1,cad:{y:-0.092,incl:-0.12},pieI:{z:0.180,x:0.035,giro:0.12},pieD:{z:0.172,x:0.045,giro:0.18}};
const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};

/* ---------- actuaciones ---------- */
const A={
  lupeA:new Actuacion([
    [-3,{manoD:{p:[0.30,-0.06,0.68],codo:[0.9,-0.7,-0.2],d:[-0.42,0.42,0.80],n:[-0.60,-0.60,0.25],dedos:MANOS.senalar},manoI:CINTURA,pecho:{incl:0.10,giro:-0.14},cab:{incl:-0.05,giro:0.10,lado:0.08},cara:{sonrisa:0.70,cejas:0.35,enojo:0.10},cad:{x:-0.012,lado:-0.03}}],
    [0.40,{manoD:{p:[0.22,0.06,0.90],d:[-0.36,0.30,0.88]},pecho:{incl:0.17},cab:{incl:0.02,lado:0.02},cara:{cejas:0.75},pos:[0.13,0.55,0]}],
    [0.78,{manoD:{p:[0.26,-0.06,0.72]},pecho:{incl:0.10},cab:{incl:-0.04}}],
    [0.98,{manoD:{p:[0.66,-0.10,0.50],d:[0.55,0.35,0.75],n:[-0.05,0.9,0.40],dedos:MANOS.suave},pecho:{giro:0.10,lado:0.03},cab:{giro:-0.08,lado:-0.08},cad:{x:0.022,lado:0.04},cara:{cejas:0.35,sonrisa:0.6}}],
    [1.55,{manoD:{p:[0.58,-0.26,0.56]},cab:{incl:0.04,lado:-0.03}}],
    [2.02,{manoD:{p:[0.36,0.12,0.56],codo:[0.9,-0.8,-0.1],d:[0.02,1,0.10],n:[0.05,0,1],dedos:MANOS.uno},pecho:{giro:-0.06,lado:0,incl:0.13},cab:{giro:0.02,incl:0.03,lado:0.05},cad:{x:-0.006,lado:-0.01},cara:{cejas:0.95,sonrisa:0.35}}],
    [2.34,{manoD:{p:[0.50,0.12,0.56],d:[0.42,1,0.1]},cab:{lado:-0.05,giro:-0.05}}],[2.58,{manoD:{p:[0.24,0.12,0.56],d:[-0.36,1,0.1]},cab:{lado:0.06,giro:0.05}}],[2.82,{manoD:{p:[0.46,0.12,0.56],d:[0.36,1,0.1]},cab:{lado:-0.03,giro:-0.03},cara:{sonrisa:0.85,cejas:0.5}}],[3.06,{manoD:{p:[0.30,0.06,0.56],d:[-0.1,1,0.1]},cab:{lado:0.05,giro:0.03,incl:-0.03},cara:{cejaL:0.5}}]],
    {base:B({pos:[0.13,0.52,0],yaw:-0.05})}),
  chepeA:new Actuacion([[-3,{manoI:RODILLA(),manoD:RODILLA(),cab:{incl:0.10,lado:0.10},cara:{sonrisa:0.25,cejas:0.40,pena:0.55,ojos:{sueno:0.55}}}],[1.0,{cab:{incl:0.22,lado:0.14},cara:{ojos:{sueno:0.72}}}],[1.9,{cab:{incl:0.0,lado:0.02},cara:{pena:0.1,ojos:{sueno:0.20,abre:0.3},cejas:0.5}}]],{base:B({...SENTADO,yaw:0.16})}),
  chepeB:new Actuacion([
    [-3,{manoI:RODILLA(),manoD:RODILLA(),cab:{incl:0.02,giro:0.05},cara:{sonrisa:0.95,cejas:0.20,enojo:0.42,cejaL:0.55,cachetes:0.45,ojos:{sonrie:0.25}},pecho:{giro:0.05}}],
    [3.36,{manoD:{p:[0.42,-0.18,0.66],codo:[0.8,-0.7,-0.3],d:[0.25,0.75,0.6],n:[0.0,-0.4,1],dedos:MANOS.suave},cab:{lado:0.10,incl:-0.04,giro:-0.05},cara:{cejas:0.35,sonrisa:1.0,cejaL:0.75},pecho:{incl:0.05,giro:-0.06}}],
    [3.66,{manoD:{p:[0.56,-0.34,0.70],d:[0.45,-0.35,0.9],n:[0.1,-0.9,-0.2]},cab:{lado:-0.06,incl:0.05}}],
    [4.02,{manoD:{p:[0.44,-0.16,0.62],d:[0.2,0.6,0.7],n:[0,-0.3,1]},cab:{lado:0.02,incl:-0.02},cara:{cejas:0.3,sonrisa:0.45,enojo:0.1,cejaL:0.2,cachetes:0.1,ojos:{sonrie:0}}}],
    [4.42,{manoI:{...ESTIRA[0],p:[0.50,-0.10,0.30],dedos:MANOS.relajada},manoD:{...ESTIRA[1],p:[0.56,0.02,0.34],dedos:MANOS.relajada},pecho:{giro:0.02,incl:-0.02},cad:{incl:-0.14}},{w:0.62}],
    [4.92,{manoI:ESTIRA[0],manoD:ESTIRA[1],cab:{lado:-0.07,giro:0.05}},{w:0.60}],
    [5.55,{manoI:{p:[0.60,0.76,-0.08]},manoD:{p:[0.68,0.66,-0.08]},cab:{lado:0.05,giro:-0.03},pecho:{lado:0.04}},{w:0.8}],
    [6.42,{manoI:{...RODILLA(),p:[0.22,-0.52,0.52]},manoD:{p:[0.20,-0.42,0.42],codo:[1,-0.2,-0.5],d:[-0.8,-0.3,0.4],n:[-0.3,-0.1,-1],dedos:MANOS.suave},cab:{lado:0.02,giro:0,incl:0.05},pecho:{lado:0,incl:0.05},cad:{incl:-0.10}},{w:0.72}],
    [7.0,{manoI:RODILLA(),cara:{sonrisa:0.25,cejas:0.5,ojos:{sueno:0.35}}}],[7.35,{manoD:RODILLA(),cab:{giro:0.10,incl:0.02},cara:{sonrisa:0.7,cejas:0.9,ojos:{sueno:0,abre:0.3}},hombros:[0.7,0.7]}],[8.0,{hombros:[0.1,0.1],cab:{lado:0.10}}],
    [9.25,{cab:{incl:0.21,giro:-0.03,lado:0.09},cara:{sonrisa:0.95,cejas:0.55,cachetes:0.40,ojos:{abre:0.05}}}],[10.35,{cab:{incl:0.15,lado:-0.10},cara:{cejas:1.0,sonrisa:0.45,ojos:{abre:0.45}}}],[11.1,{cab:{incl:0.18,lado:0.06},cara:{cejas:0.6,sonrisa:1.0,ojos:{abre:0.1}}}]],
    {base:B({...SENTADO,yaw:0.18})}),
  lupeB:new Actuacion([[-3,{manoI:CINTURA,manoD:{...REPOSO},cab:{lado:0.05},cara:{sonrisa:0.5}}],[4.6,{cab:{lado:-0.06,incl:-0.05,y:0.004},pecho:{incl:-0.06},cad:{z:-0.012}}],[5.3,{cab:{lado:0.06,giro:0.10}}]],{base:B({pos:[0.115,0.42,0],yaw:-2.62})}),
  lupeC:new Actuacion([
    [-3,{manoI:{p:[0.46,-0.10,0.42],codo:[1,-0.6,-0.3],d:[0.1,1,0.2],n:[-0.5,0,1],dedos:MANOS.abierta},manoD:{p:[0.44,0.00,0.40],codo:[1,-0.6,-0.3],d:[0.1,1,0.2],n:[-0.5,0,1],dedos:MANOS.abierta},cab:{giro:-0.26,incl:-0.04,lado:0.04},pecho:{giro:-0.16,incl:-0.06},yaw:-0.40,cara:{cejas:0.95,sonrisa:0.35,ojos:{abre:0.8}}}],
    [7.40,{manoI:{p:[0.52,0.10,0.44]},manoD:{p:[0.50,0.18,0.42]},cab:{incl:0.03,lado:-0.04}}],
    [8.08,{yaw:-0.06,cab:{giro:0.03,incl:0.02,lado:0.10},pecho:{giro:-0.05,incl:0.05},manoI:CINTURA,manoD:{p:[0.80,-0.02,0.30],codo:[0.8,-0.9,-0.2],d:[0.95,0.10,-0.20],n:[0.05,-0.75,0.65],dedos:MANOS.senalar},cara:{cejas:0.6,sonrisa:0.95,cachetes:0.3,ojos:{abre:0.1}}},{w:1.1}],
    [8.46,{manoD:{p:[0.92,0.10,0.18],d:[0.95,0.22,-0.30]},cab:{lado:0.02,incl:-0.04}}],[8.72,{manoD:{p:[0.82,0.02,0.28],d:[0.95,0.12,-0.22]},cab:{lado:0.09,incl:0.02}}]],{base:B({pos:[0.10,0.52,0]})})};
const BP={va:[0,0],aire:0,cab:{incl:0,giro:0,lado:0},boca:0,saca:0,riza:0,baja:0,ojos:{cierra:0,abre:0,sonrie:0,sueno:0,ladeo:0},mira:[0,0],orejas:[0.3,0.3],atras:0,colaSube:0.4,placa:0};
A.canelo=new Actuacion([[-3,{cab:{giro:0.2,incl:-0.05},boca:0.24,saca:0.35,baja:0.8}],[3.2,{cab:{giro:0.35,incl:-0.15}}],
  [8.7,{cab:{giro:-0.42,incl:-0.24,lado:0.05},boca:0.02,saca:0,baja:0,orejas:[0.75,0.55],mira:[-0.2,0.12]}],[9.15,{cab:{giro:-0.30,lado:-0.30,incl:-0.18},orejas:[0.98,0.80],ojos:{abre:0.5}}],[9.62,{cab:{giro:-0.05,lado:-0.02,incl:-0.05},orejas:[0.4,0.3],mira:[0,0],ojos:{abre:0}}],
  [11.05,{cab:{giro:0.10,lado:0.16,incl:0.05},orejas:[0.12,0.12],colaSube:0.2,ojos:{sueno:0.15}}]],{base:BP});

/* ---------- vida: respirar, mecerse, parpadear, y lo que cuelga va atrás ---------- */
const giroCab=(a,t)=>[a.valor('pecho.incl',t)*0.55+a.valor('cab.incl',t),a.valor('yaw',t)+a.valor('cad.giro',t)*0.4+a.valor('pecho.giro',t)*0.55+a.valor('cab.giro',t),a.valor('pecho.lado',t)*0.55+a.valor('cab.lado',t)];
function vive(P,a,t,{mira=null,wm=1,sem=1,extra=[],parp=true}={}){const p=a.en(t),q=P.quien,sm=sem+(q==='chepe'?3:7),re=Math.sin(t*2.05+sm),v=(k,f=1)=>vaiven(t,sm+k,f);
  p.aire=Math.max(0,p.aire+0.13+0.13*re);p.hombros[0]+=0.08*re;p.hombros[1]+=0.08*re;p.cad.x+=0.0045*v(0);p.cad.giro+=0.018*v(1);p.cad.lado+=0.010*v(2);p.pecho.giro+=0.030*v(3);p.pecho.lado+=0.016*v(4);p.pecho.incl+=0.010*re;p.cab.giro+=0.040*v(5,1.15);p.cab.incl+=0.026*v(6,1.3)-0.008*re;p.cab.lado+=0.026*v(7,0.9);
  for(const [m,k] of [[p.manoI,8],[p.manoD,11]]){m.p[0]+=0.022*v(k,1.1);m.p[1]+=0.020*v(k+1,1.2)+0.008*re;m.p[2]+=0.022*v(k+2,0.9);m.d[0]+=0.06*v(k+3);m.d[1]+=0.04*v(k+4);for(let i=1;i<5;i++)m.dedos[i][0]+=0.05*vaiven(t,sm+k+i*0.9,1.4);}
  const h=habla[q]?habla[q](t):null;if(h){ponerHabla(p,h);p.cab.incl+=0.030*h.habla*Math.sin(t*9.5+sm);p.cab.giro+=0.020*h.habla*Math.sin(t*5.3+sm);p.cara.cejas+=0.12*h.habla*Math.sin(t*4.1);}
  for(const b of BOS)if(b.q===q)ponerBostezo(p,bostezo(t,b.t,b.d));
  if(parp)p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra,parpadeo(t,sm*1.37,extra));p.cara.mira[0]+=0.05*vaiven(t,sm+20,2.2);p.cara.mira[1]+=0.03*vaiven(t,sm+21,2.0);
  {const g=rebote(t);if(q==='lupe'&&!p.sienta){p.cad.y-=0.0075*g;p.cab.incl+=0.030*g;p.cab.lado+=0.012*g*(Math.floor(t*1.85)%2?1:-1);}else p.cab.incl+=0.018*g;}
  if(mira)p.mirar={p:[mira.x,mira.y,mira.z],w:wm};const col=colgante(u=>giroCab(a,u),t);if(q==='lupe'){p.cola=[col[0]*2.0+0.03*v(15),col[2]*1.8+0.05*v(16),col[1]*1.2];p.cordon=[col[2]*0.09+0.004*v(17),0.004*re-col[0]*0.05];}else p.cara.meneo=cl(col[2]*1.2+col[0]*0.6,-1,1);
  P.aplicar(p);return p;}
function vivePerro(a,t,{mira=null,feliz=1,donde=[-0.34,0.16],yaw=0.15,pelo=0.45}={}){canelo.detalle(pelo);const p=a.en(t),v=(k,f=1)=>vaiven(t,31+k,f);p.pos=donde;p.yaw=yaw;p.aire=0.5*Math.sin(t*5.2)*(p.boca>0.1?1:0.45);p.cab.giro+=0.05*v(0);p.cab.lado+=0.04*v(1);p.cab.incl+=0.03*v(2)+0.010*Math.sin(t*10.4)*(p.boca>0.1?1:0);p.va=[0.006*v(3),0.004*v(4)];p.boca+=0.045*Math.sin(t*20.8)*ss(0.1,0.2,p.boca);
  p.ojos.cierra=Math.max(p.ojos.cierra,parpadeo(t,17.3));{const g=rebote(t);p.cab.incl+=0.050*g;p.va[1]+=0.003*g;}p.cola=0.62*feliz*Math.sin(t*10.5)+0.08*v(5);const g=(u)=>[a.valor('cab.incl',u),a.valor('cab.giro',u),a.valor('cab.lado',u)],c=colgante(g,t,{f:11,z:0.30});p.orejaAng=[c[0]*0.5-c[2]*1.4+0.05*v(6),c[0]*0.5+c[2]*1.4+0.05*v(7)];p.placaZ=c[2]*2+0.05*v(8);p.placa=c[0]*2;
  for(const b of BOS)if(b.q==='canelo'){const o=bostezo(t,b.t,b.d);p.boca=Math.max(p.boca*(1-o.boca),o.boca+0.14*o.saborea);p.saca=Math.max(p.saca,0.75*o.boca+0.5*o.saborea);p.riza=Math.max(p.riza,ss(0.45,1,o.boca));p.baja*=1-o.boca;p.ojos.cierra=Math.max(p.ojos.cierra,o.ojos);p.atras=Math.max(p.atras,o.atras);p.orejas=p.orejas.map(q=>q*(1-0.7*o.atras));p.cab.incl-=0.30*o.atras;p.aire+=1.2*o.aire;p.cola*=1-0.9*o.aire;p.va[1]-=0.012*o.atras;}
  canelo.aplicar(p);return p;}

/* ---------- cámara en mano ---------- */
let foco=2,ap=30;const C0=V3(),C1=V3();
function camara(p,l,fov,t,{sem=0,mano=1,rol=0}={}){const v=(k,f=1)=>vaiven(t,50+sem*7+k,f);C0.set(p[0]+0.008*mano*v(0,0.8),p[1]+0.007*mano*v(1,0.9),p[2]+0.006*mano*v(2,0.7));C1.set(l[0]+0.007*mano*v(3,0.9),l[1]+0.006*mano*v(4,0.8),l[2]);cam.position.copy(C0);cam.up.set(Math.sin(rol+0.004*mano*v(5)),1,0);cam.lookAt(C1);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);}
const mix3=(a,b,k)=>a.map((q,i)=>lerp(q,b[i],k));const dist=(p)=>{const d=V3();cam.getWorldDirection(d);return V3().copy(p).sub(cam.position).dot(d);};const cabDe=(P)=>(P.cara?P.cara.g:P.cab).getWorldPosition(V3());

/* ---------- tomas ---------- */
const TOMAS=[
  [0,3.25,(t)=>{const k=ss(0,3.3,t);camara(mix3([0.03,0.92,2.98],[0.05,0.94,2.72],k),mix3([0.03,0.775,0],[0.05,0.80,0],k),34,t,{sem:1});vive(lupe,A.lupeA,t,{mira:cam.position});vive(chepe,A.chepeA,t,{});vivePerro(A.canelo,t);foco=dist(cabDe(lupe))-0.13;ap=30;}],
  [3.25,7.20,(t)=>{const k=ss(3.25,6.2,t);camara(mix3([-0.20,0.86,1.66],[-0.23,0.80,1.34],k),mix3([-0.24,0.745,-0.6],[-0.285,0.775,-0.6],k),35,t,{sem:2});vive(chepe,A.chepeB,t,{mira:lerp3(cabDe(lupe),cam.position,0.4),wm:1});vive(lupe,A.lupeB,t,{});vivePerro(A.canelo,t,{donde:[-0.62,0.02],yaw:0.5});foco=dist(cabDe(chepe))-0.14;ap=32;}],
  [7.20,8.98,(t)=>{const k=ss(7.2,9.0,t);camara(mix3([0.03,0.93,2.36],[0.01,0.95,2.50],k),mix3([0.03,0.81,0],[0.02,0.81,0],k),35,t,{sem:3});vive(lupe,A.lupeC,t,{mira:t<8.05?cabDe(chepe):cam.position,wm:t<8.05?0.55:1,extra:[8.02]});vive(chepe,A.chepeB,t,{mira:cabDe(lupe)});vivePerro(A.canelo,t);foco=dist(cabDe(lupe))-0.12;ap=28;}],
  [8.98,DUR+1,(t)=>{const k=ss(8.98,11.6,t);camara(mix3([-0.42,0.47,1.12],[-0.38,0.485,0.98],k),mix3([-0.330,0.492,0.16],[-0.338,0.490,0.16],k),40,t,{sem:4});vive(chepe,A.chepeB,t,{mira:cabDe(canelo),wm:0.8});lupe.root.visible=false;vivePerro(A.canelo,t,{feliz:t<9.6?0.8:0.35,pelo:1});foco=dist(cabDe(canelo))-0.09;ap=11;}]];
function lerp3(a,b,k){return V3().copy(a).lerp(b,k);}

const VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null;/* para revisar desde otro lado: ?ver=x,y,z,ax,ay,az,fov */
let foto=null;/* foto de familia: ?retrato=x,y,z,ax,ay,az,fov,foco,apertura */
if(Q.has('retrato')){const {retrato}=await import('./retrato.js');const v=(Q.get('retrato')||'0,0.80,3.05,0,0.60,0.4,31,2.45,14').split(',').map(Number);foto=retrato({s,cam,lente,chepe,lupe,canelo}).bind(null,v);}
async function renderAt(t){if(foto){foto();x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,cv.width,cv.height);return;}t=cl(t,0,DUR-0.001);const T=TOMAS.find(q=>t>=q[0]&&t<q[1])||TOMAS[TOMAS.length-1];lupe.root.visible=true;T[2](t);if(VER){cam.position.set(VER[0],VER[1],VER[2]);cam.up.set(0,1,0);cam.lookAt(VER[3],VER[4],VER[5]);cam.fov=VER[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);foco=Math.hypot(VER[0]-VER[3],VER[1]-VER[4],VER[2]-VER[5]);ap=6;}
  sala.mueve(t);lente.G.t.value=t;lente.dibujar(s,cam,{foco,apertura:ap*0.62,ao:0.6,umbral:1.25});
  x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,cv.width,cv.height);x.setTransform(ESC,0,0,ESC,0,0);if(!Q.has('nohud')){rot.juego(t);rot.nivel(t);rot.subtitulos(t);}}
window.renderAt=renderAt;window.DUR=DUR;window.taller={r,lente,s,cam,sala,chepe,lupe,canelo,foco:()=>foco};await renderAt(0.5);window.ready=true;

/* ---------- ver en el navegador ---------- */
if(!CAP){const aud=document.getElementById('aud'),b=document.getElementById('play');const l=()=>{renderAt(aud.currentTime);if(!aud.paused&&!aud.ended)requestAnimationFrame(l);else b.style.display='';};b.onclick=async()=>{aud.currentTime=0;await aud.play().catch(()=>{});b.style.display='none';l();};}
