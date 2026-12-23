/* Episodio 4: el bostezo por dentro. Con Don Chepe, Lupe y Canelo. Todo se calcula para cualquier instante t (window.renderAt).
   tiempos.json = voz grabada · actuaciones.js = qué hace cada quien · tomas.js = cámaras y escenas · rotulos.js = letras y contador */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {crearCanelo} from '../../../personajes/v2/canelo.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {vaiven,parpadeo,hablar,ponerHabla,colgante,bostezo,ponerBostezo} from '../../../personajes/v2/movimiento.js';
import {crearSala} from './sala.js';
import {crearMundos} from './mundos.js';
import {crearRotulos} from './rotulos.js';
import {A,B,BP} from './actuaciones.js';
import {crearTomas} from './tomas.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):0.5,W=1080,H=1920;
const cv=document.getElementById('c');cv.width=W*ESC;cv.height=H*ESC;const x=cv.getContext('2d');
const V3=(...a)=>new THREE.Vector3(...a);
const TIEMPOS=await (await fetch('tiempos.json')).json(),{dur:DUR,cortes:C,bos:BOS,cuenta:CUENTA,ritmo:RITMO}=TIEMPOS;
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*ESC,H*ESC,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;
const lente=crearLente(r,W*ESC,H*ESC);Object.assign(lente.G.vineta,{value:0.10});lente.G.brillo.value=0.05;lente.G.grano.value=0.005;lente.G.sat.value=1.08;lente.G.sombras.value.setRGB(0.004,0.004,0.006);
const s=new THREE.Scene();{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;s.environmentIntensity=0.42;}
const cam=new THREE.PerspectiveCamera(30,W/H,0.05,30);
const sala=crearSala(),chepe=crearPersonaje('chepe'),lupe=crearPersonaje('lupe'),canelo=crearCanelo(),mundos=crearMundos({camara:cam});s.add(sala.g,chepe.root,lupe.root,canelo.root,mundos.g);

/* ---------- la voz: palabras, bocas y ritmo ---------- */
const PAL=TIEMPOS.lineas.flatMap(l=>l.w.map(([p,a,b])=>[p,a,b,l.q,l.id]));
const deBoca=(q)=>hablar(PAL.filter(p=>p[3]===q&&!/a{4,}h/i.test(p[0])).map(p=>p.slice(0,3)));/* los "aaaah" los hace el bostezo, no las letras */
const habla={lupe:deBoca('lupe'),chepe:deBoca('chepe')};
/* los personajes rebotan suavecito con cada golpe de la música: [desde, hasta, golpes, ¿rebotan?] */
const rebote=(t)=>{for(const [a,b,n,si] of RITMO)if(si&&t>=a&&t<b){const u=((t-a)/((b-a)/n))%1;return Math.pow(1-u,2)*ss(0,0.10,u)*1.25;}return 0;};

/* ---------- vida: respirar, mecerse, parpadear, y lo que cuelga va atrás ---------- */
const giroCab=(a,t)=>[a.valor('pecho.incl',t)*0.55+a.valor('cab.incl',t),a.valor('yaw',t)+a.valor('cad.giro',t)*0.4+a.valor('pecho.giro',t)*0.55+a.valor('cab.giro',t),a.valor('pecho.lado',t)*0.55+a.valor('cab.lado',t)];
const bosDe=(q,t)=>BOS.filter(b=>b.q===q&&t>=(b.a??0)&&t<(b.b??99));
function vive(P,a,t,{mira=null,wm=1,sem=1,extra=[],parp=true,toque=null}={}){const p=a.en(t),q=P.quien,sm=sem+(q==='chepe'?3:7),re=Math.sin(t*2.05+sm),v=(k,f=1)=>vaiven(t,sm+k,f);
  p.aire=Math.max(0,p.aire+0.13+0.13*re);p.hombros[0]+=0.08*re;p.hombros[1]+=0.08*re;p.cad.x+=0.0045*v(0);p.cad.giro+=0.018*v(1);p.cad.lado+=0.010*v(2);p.pecho.giro+=0.030*v(3);p.pecho.lado+=0.016*v(4);p.pecho.incl+=0.010*re;p.cab.giro+=0.040*v(5,1.15);p.cab.incl+=0.026*v(6,1.3)-0.008*re;p.cab.lado+=0.026*v(7,0.9);
  for(const [m,k] of [[p.manoI,8],[p.manoD,11]]){m.p[0]+=0.022*v(k,1.1);m.p[1]+=0.020*v(k+1,1.2)+0.008*re;m.p[2]+=0.022*v(k+2,0.9);m.d[0]+=0.06*v(k+3);m.d[1]+=0.04*v(k+4);for(let i=1;i<5;i++)m.dedos[i][0]+=0.05*vaiven(t,sm+k+i*0.9,1.4);}
  const h=habla[q]?habla[q](t):null;if(h){ponerHabla(p,h);p.cab.incl+=0.030*h.habla*Math.sin(t*9.5+sm);p.cab.giro+=0.020*h.habla*Math.sin(t*5.3+sm);p.cara.cejas+=0.12*h.habla*Math.sin(t*4.1);if(h.habla>0)p.cara.inflar=(p.cara.inflar||0)*(1-0.7*h.habla);}
  for(const b of bosDe(q,t))ponerBostezo(p,bostezo(t,b.t,b.d));
  if(parp)p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra,parpadeo(t,sm*1.37,extra));p.cara.mira[0]+=0.05*vaiven(t,sm+20,2.2);p.cara.mira[1]+=0.03*vaiven(t,sm+21,2.0);
  {const g=rebote(t);if(!p.sienta){p.cad.y-=0.0075*g;p.cab.incl+=0.030*g;p.cab.lado+=0.012*g*(Math.floor(t*1.85)%2?1:-1);}else p.cab.incl+=0.018*g;}
  toque?.(p);
  if(mira)p.mirar={p:[mira.x,mira.y,mira.z],w:wm};const col=colgante(u=>giroCab(a,u),t);if(q==='lupe'){p.cola=[col[0]*2.0+0.03*v(15),col[2]*1.8+0.05*v(16),col[1]*1.2];p.cordon=[col[2]*0.09+0.004*v(17),0.004*re-col[0]*0.05];}else p.cara.meneo=cl(col[2]*1.2+col[0]*0.6,-1,1);
  P.aplicar(p);return p;}
function vivePerro(a,t,{mira=null,feliz=1,donde=[-0.34,0.16],yaw=0.15,pelo=0.45}={}){canelo.detalle(pelo);const p=a.en(t),v=(k,f=1)=>vaiven(t,31+k,f);p.pos=donde;p.yaw=yaw;p.aire=0.5*Math.sin(t*5.2)*(p.boca>0.1?1:0.45);p.cab.giro+=0.05*v(0);p.cab.lado+=0.04*v(1);p.cab.incl+=0.03*v(2)+0.010*Math.sin(t*10.4)*(p.boca>0.1?1:0);p.va=[0.006*v(3),0.004*v(4)];p.boca+=0.045*Math.sin(t*20.8)*ss(0.1,0.2,p.boca);
  p.ojos.cierra=Math.max(p.ojos.cierra,parpadeo(t,17.3));{const g=rebote(t);p.cab.incl+=0.050*g;p.va[1]+=0.003*g;}p.cola=0.62*feliz*Math.sin(t*10.5)+0.08*v(5);const g=(u)=>[a.valor('cab.incl',u),a.valor('cab.giro',u),a.valor('cab.lado',u)],c=colgante(g,t,{f:11,z:0.30});p.orejaAng=[c[0]*0.5-c[2]*1.4+0.05*v(6),c[0]*0.5+c[2]*1.4+0.05*v(7)];p.placaZ=c[2]*2+0.05*v(8);p.placa=c[0]*2;
  for(const b of bosDe('canelo',t)){const o=bostezo(t,b.t,b.d);p.boca=Math.max(p.boca*(1-o.boca),o.boca+0.14*o.saborea);p.saca=Math.max(p.saca,0.75*o.boca+0.5*o.saborea);p.riza=Math.max(p.riza,ss(0.45,1,o.boca));p.baja*=1-o.boca;p.ojos.cierra=Math.max(p.ojos.cierra,o.ojos);p.atras=Math.max(p.atras,o.atras);p.orejas=p.orejas.map(q=>q*(1-0.7*o.atras));p.cab.incl-=0.30*o.atras;p.aire+=1.2*o.aire;p.cola*=1-0.9*o.aire;p.va[1]-=0.012*o.atras;}
  canelo.aplicar(p);if(mira){const m=canelo.haciaDonde(mira);p.mira=[cl(m[0]*0.7,-0.45,0.45),cl(m[1]*0.7,-0.35,0.35)];canelo.aplicar(p);}return p;}

/* ---------- cámara en mano ---------- */
let foco=2,ap=30;const C0=V3(),C1=V3();
function camara(p,l,fov,t,{sem=0,mano=1,rol=0}={}){const v=(k,f=1)=>vaiven(t,50+sem*7+k,f);C0.set(p[0]+0.008*mano*v(0,0.8),p[1]+0.007*mano*v(1,0.9),p[2]+0.006*mano*v(2,0.7));C1.set(l[0]+0.007*mano*v(3,0.9),l[1]+0.006*mano*v(4,0.8),l[2]);cam.position.copy(C0);cam.up.set(Math.sin(rol+0.004*mano*v(5)),1,0);cam.lookAt(C1);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);}
const mix3=(a,b,k)=>a.map((q,i)=>lerp(q,b[i],k)),lerp3=(a,b,k)=>V3().copy(a).lerp(b,k);const dist=(p)=>{const d=V3();cam.getWorldDirection(d);return V3().copy(p).sub(cam.position).dot(d);};const cabDe=(P)=>(P.cara?P.cara.g:P.cab).getWorldPosition(V3());
/* dónde cae un punto del mundo en la imagen de 1080 x 1920 */
const punto=(p)=>{const q=V3().copy(p).project(cam);return [(q.x*0.5+0.5)*W,(0.5-q.y*0.5)*H];};
const K={s,cam,r,sala,chepe,lupe,canelo,mundos,vive,vivePerro,camara,mix3,lerp3,dist,cabDe,punto,ESC,anclas:{},luego:null,enfoca:(d,a)=>{foco=d;ap=a;}};
const {toma,L:TOMAS}=crearTomas(K,TIEMPOS);

/* ---------- caritas de los que van perdiendo (fotos de los propios personajes) ---------- */
function caras(){const o={},fo=new THREE.Color();sala.g.visible=false;for(const k in mundos.T)mundos.T[k].g.visible=false;for(const P of [chepe,lupe,canelo])P.root.visible=false;
  for(const [k,P,col,y,z,fv] of [['chepe',chepe,'#ffd98a',0.955,1.55,21],['canelo',canelo,'#bfe8ff',0.44,1.15,21],['lupe',lupe,'#c9f3d6',0.915,1.55,20]]){P.root.visible=true;s.background=fo.set(col).clone();if(k==='canelo')P.aplicar({...structuredClone(BP),pos:[0,0],yaw:0,boca:0.85,riza:1,saca:0.6,ojos:{cierra:1},cab:{incl:-0.12,giro:0,lado:0}});else P.aplicar(B({cara:{boca:0.85,cejas:0.9,ancho:0.4,ojos:{cierra:1}},cab:{incl:-0.05}}));
    cam.position.set(0,y,z);cam.up.set(0,1,0);cam.lookAt(0,y,0);cam.fov=fv/0.5625;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);lente.dibujar(s,cam,{foco:z,apertura:0,ao:0.6,umbral:1.25});const c=document.createElement('canvas');c.width=c.height=150;const a=cv.width,b=c.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(gl,0,(cv.height-a)/2,a,a,0,0,150,150);o[k]=c;P.root.visible=false;}
  s.background=null;return o;}
const ros=Q.has('nohud')?{}:(()=>{for(const l of [sala.key,sala.sol,sala.cal,sala.amb])l.visible=true;return caras();})();
const rot=crearRotulos(x,{palabras:PAL,bostezos:CUENTA,dur:DUR,cortes:[C.b,C.c,C.g,C.o,C.q,C.s,C.t,C.v,C.w],cambios:Object.values(C),usted:[52.25,53.95],
  perdidos:[{t:5.95,img:ros.chepe},{t:30.75,img:ros.canelo},{t:50.75,img:ros.lupe}],
  niveles:[[C.e+0.08,C.f-0.02,'NIVEL 1','MIRAR','#2f8fe0'],[C.o+0.08,29.65,'NIVEL 2','PERROS','#f08a24'],[C.q+0.08,C.r-0.02,'NIVEL 3','BEBÉS','#f0608f'],[C.t+0.08,C.u-0.05,'JEFE FINAL','TU FAMILIA','#8a4fe0']],
  iris:[[C.e,'#2f8fe0',[330,760],[540,900]],[C.o,'#f08a24',[540,860],[540,960]],[C.q,'#f0608f',[540,960],[540,960]],[C.t,'#8a4fe0',[540,900],[540,900]],[C.v,'#ffc93c',[540,960],[540,900]]],
  pastillas:[{a:12.90,b:C.g-0.02,txt:'55 de cada 100',sub:'bostezaron en 5 minutos',color:'#e0533a',tam:88,y:486},{a:19.20,b:C.k-0.02,txt:'unos 6 segundos',color:'#2f8fe0',tam:84},
    {a:21.05,b:C.m-0.02,txt:'¿falta oxígeno?',color:'#1c86b8',tam:84,tacha:22.14},{a:33.10,b:C.q-0.02,txt:'21 de 29',sub:'perros se contagiaron',color:'#f08a24',tam:104,y:492}],
  sellos:[{a:9.54,b:C.e-0.02,txt:'¡PERDIÓ!',X:560,Y:1180,rot:-0.14,tam:138},{a:51.05,b:C.w-0.02,txt:'¡PERDIÓ!',X:540,Y:1230,rot:0.12,tam:138}]});

/* ---------- dibujar un instante ---------- */
const VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null;/* para revisar desde otro lado: ?ver=x,y,z,ax,ay,az,fov */
let foto=null;/* foto de familia: ?retrato=x,y,z,ax,ay,az,fov,foco,apertura */
if(Q.has('retrato')){const {retrato}=await import('./retrato.js');const v=(Q.get('retrato')||'0,0.80,3.05,0,0.60,0.4,31,2.45,14').split(',').map(Number);toma(0.5);chepe.root.visible=lupe.root.visible=canelo.root.visible=true;foto=retrato({s,cam,lente,chepe,lupe,canelo,sala}).bind(null,v);}
async function renderAt(t){if(foto){foto();x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,cv.width,cv.height);return;}t=cl(t,0,DUR-0.001);sala.mueve(t);toma(t);
  if(VER){cam.position.set(VER[0],VER[1],VER[2]);cam.up.set(0,1,0);cam.lookAt(VER[3],VER[4],VER[5]);cam.fov=VER[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);foco=Math.hypot(VER[0]-VER[3],VER[1]-VER[4],VER[2]-VER[5]);ap=6;}
  K.luego?.();lente.G.t.value=t;lente.dibujar(s,cam,{foco,apertura:ap*0.62,ao:0.6,umbral:1.25});
  x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,cv.width,cv.height);x.setTransform(ESC,0,0,ESC,0,0);if(Q.has('nohud'))return;
  if(K.anclas.quijada&&t>=C.h&&t<C.i)rot.flechaAbajo(t,{a:16.22,b:C.i,txt:'QUIJADA',X:K.anclas.quijada[0],Y:K.anclas.quijada[1]});
  rot.dudas(t,20.62,C.l,[[745,590,150,-0.16],[905,500,112,0.22],[930,700,96,0.1]]);rot.sello(t);rot.pastilla(t);rot.nivel(t);rot.cambio(t);rot.juego(t);rot.subtitulos(t);}
window.renderAt=renderAt;window.DUR=DUR;window.taller={r,lente,s,cam,sala,chepe,lupe,canelo,mundos,K,rot,TOMAS,foco:()=>foco};await renderAt(0.5);window.ready=true;

/* ---------- ver en el navegador ---------- */
if(!CAP){const aud=document.getElementById('aud'),b=document.getElementById('play');const l=()=>{renderAt(aud.currentTime);if(!aud.paused&&!aud.ended)requestAnimationFrame(l);else b.style.display='';};b.onclick=async()=>{aud.currentTime=0;await aud.play().catch(()=>{});b.style.display='none';l();};}
