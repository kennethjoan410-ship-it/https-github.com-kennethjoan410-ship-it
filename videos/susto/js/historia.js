/* La historia: qué pasa en cada instante. t = segundo del video, u (tau) = segundo de la noche: en el susto la noche se detiene, regresa y avanza en cámara lenta.
   Todo es función del tiempo, así un cuadro nunca depende del anterior. */
import * as THREE from 'three';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {Actuacion,BASE,vaiven,parpadeo} from '../../../personajes/v2/movimiento.js';
import {MANOS,mezclaMano} from '../../../personajes/v2/manos.js';
import {viento,ponRafagas,mece} from './tormenta.js';
import {C,DUR,PUM} from './guion.js';
const V3=(...a)=>new THREE.Vector3(...a),PI=Math.PI;
export {DUR,PUM};export const TOP=PUM+.42;/* el golpe y el punto más alto del brinco */
/* relámpagos: [retraso, brillo, dibujo] por golpe; dir 1 le pega a don Chepe, dir 0 pinta la rama en la pared del fondo */
export const RAYOS=[{t:.55,dir:1,golpes:[[0,.42,0],[.16,.24,1]]},{t:2.10,dir:1,golpes:[[0,.62,1],[.15,.40,0]],cae:.10},{t:4.16,dir:0,golpes:[[0,1,2],[.17,.50,3]]},{t:5.34,dir:0,golpes:[[0,.95,3],[.16,.45,2]]},{t:PUM+.37,dir:1,golpes:[[0,1.0,4]],cae:.34}];
ponRafagas([[0,.55],[1.6,.7],[2.7,.45],[3.9,1.15],[4.95,.75],[5.7,.6],[6.5,1.5],[40,1.2]]);

/* ---------- el tiempo de la noche ---------- */
const FRENA=.30,TC=PUM+.35,TX=TC+FRENA*.5;/* se detiene justo a medio segundo del golpe *//* de velocidad 1 a 0 en FRENA segundos */
export const CORTE={ventana:0,adentro:C.adentro,vuelta:C.vuelta,regresa:C.regresa,cara:C.oreja};
export function noche(t){if(t<TC)return t;if(t<TC+FRENA){const q=t-TC;return TC+q-q*q/(2*FRENA);}if(t<CORTE.regresa)return TX+.0004*(t-TC-FRENA);/* casi detenido: así el aire sigue vivo */
  if(t<CORTE.cara){const q=ss(0,1,(t-CORTE.regresa)/(CORTE.cara-CORTE.regresa));return lerp(TX+.004,PUM-.02,q);}
  return PUM+suave(LENTO,t);}
/* cámara lenta después del golpe: [segundo del video, segundo de la noche]. Primero el sonido cruza el cuarto (2.7 metros en 8 milésimas), pasa por la cara y después el cuerpo contesta */
const LENTO=[[C.oreja,-.001],[10.90,0],[11.35,.0062],[C.oido,.0085],[C.chispa,.0125],[15.95,.030],[17.45,.0325],[17.95,.036],[18.50,.082],[C.lupe,.095]];
function suave(P,t){let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const s=(k)=>(P[k+1][1]-P[k][1])/(P[k+1][0]-P[k][0]),m=(k)=>{if(k<=0||k>=P.length-1)return s(cl(k,0,P.length-2));const a=s(k-1),b=s(k);return a*b<=0?0:2*a*b/(a+b);};const [x0,y0]=P[i],[x1,y1]=P[i+1],d=x1-x0,u=cl((t-x0)/d),u2=u*u,u3=u2*u;return y0*(2*u3-3*u2+1)+m(i)*d*(u3-2*u2+u)+y1*(3*u2-2*u3)+m(i+1)*d*(u3-u2);}
/* segundos de la noche que dura abierta la cámara en ese cuadro */
export const abierto=(t,dt=.5/30)=>Math.abs(noche(t+dt)-noche(t));

/* ---------- los pasos ---------- de puntillas, con miedo: [pie, empieza, termina, de z, a z] */
const PASOS=[['D',-.55,.25,-1.62,-1.12],['I',.62,1.42,-1.34,-.72],['D',1.80,2.55,-1.12,-.53]];const FZ={I:-1.34,D:-1.62};
function pie(l,u){let z=FZ[l],y=0,pu=0;for(const [q,a,b,z0,z1] of PASOS){if(q!==l||u<a)continue;const k=cl((u-a)/(b-a)),e=ss(0,1,k);z=lerp(z0,z1,ss(.10,.92,k));y=.105*Math.sin(PI*Math.pow(k,.82));pu=.55*Math.sin(PI*cl(k*1.25))*(k<.8?1:0)-.32*Math.sin(PI*cl((k-.45)/.55));}return {z,y,pu};}
const cuerpoZ=(u)=>{const a=pie('I',u-.05).z,b=pie('D',u-.05).z;return lerp((a+b)/2,Math.max(a,b),.12);};
/* el brinco: el cuerpo se encoge, despega a las .20 y llega arriba a las .42 */
const B0=.19,B1=.42,ALTO=.175;export const brinco=(q)=>{const k=(q-B1)/(B1-B0);return Math.abs(k)<1?ALTO*(1-k*k):0;};

const RP={p:[.60,-.13,.60],codo:[.55,-.75,-.25],d:[-.25,.22,1],n:[-1,0,.05],dedos:MANOS.agarrar};
const act=new Actuacion([
  [-1,{pecho:{incl:.10},cab:{incl:.06,giro:0},manoI:RP,manoD:{p:[.40,-.58,.30],codo:[.5,-.5,-.7],d:[.1,-.9,.5],n:[-.9,0,-.4],dedos:MANOS.suave},hombros:[.35,.35],cara:{sonrisa:-.35,cejas:.55,ojos:{abre:.35},mira:[0,-.05],ancho:-.10}}],
  [.70,{cab:{giro:.55,incl:-.02},hombros:[.75,.75],cara:{cejas:.95,ojos:{abre:.9},mira:[.35,.05],boca:.06}}],
  [1.45,{cab:{giro:.05,incl:.05},hombros:[.45,.45],cara:{cejas:.65,ojos:{abre:.5},mira:[.05,-.05],boca:0}}],
  [2.30,{pecho:{incl:.04},cab:{giro:-.10,incl:0}}],
  /* adentro: tac… tac… tac */
  [4.00,{cara:{ojos:{abre:.75},cejas:.85},cab:{lado:.03}}],
  [4.27,{cara:{mira:[.50,.02]},hombros:[.60,.60]}],
  [4.58,{cara:{mira:[.62,.03],cejas:1.0,ojos:{abre:1.0},boca:.05,ancho:-.25},hombros:[.95,.95],cab:{incl:.05,y:-.012},pecho:{incl:-.02}}],
  [5.13,{cab:{giro:.24,lado:-.05},cara:{mira:[.66,.02],sonrisa:-.55}}],
  [5.45,{cara:{mira:[.60,.0]},hombros:[1.05,1.05]}]],{base:BASE});
/* el susto, en milésimas de verdad: 20–40 párpados, 60–120 cabeza y hombros, después todo el cuerpo */
function susto(p,u){const q=u-PUM;if(q<=0)return p;const c=p.cara,o=c.ojos;
  /* los párpados reciben la orden entre las 20 y las 40 milésimas; se aprietan y luego se abren enormes */
  const par=ss(.034,.085,q)*(1-ss(.17,.27,q));o.cierra=Math.max(o.cierra||0,par);
  const enc=ss(.060,.17,q)*(1-ss(.20,.36,q)),sal=ss(.17,.40,q);
  p.hombros=[lerp(p.hombros[0],1.9,Math.max(enc,sal*.8)),lerp(p.hombros[1],1.9,Math.max(enc,sal*.8))];
  p.cab.incl=lerp(p.cab.incl,.26,enc);p.cab.incl=lerp(p.cab.incl,-.20,sal);p.cab.y=(p.cab.y||0)-.030*enc+.012*sal;p.cab.giro=lerp(p.cab.giro,.30,sal);p.cab.lado=lerp(p.cab.lado,.10,sal);
  p.pecho.incl=lerp(p.pecho.incl,.24,enc);p.pecho.incl=lerp(p.pecho.incl,-.16,sal);p.pecho.giro=.14*sal;p.pecho.lado=-.05*sal;
  p.cad.y=(p.cad.y||0)-.050*enc-.012*sal;p.cad.incl=.10*enc-.08*sal;p.yaw=lerp(p.yaw||0,1.20,ss(.13,.46,q));
  const mz=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
  p.manoI.p=mz(p.manoI.p,[.50,.26,.80],sal);p.manoI.codo=mz(p.manoI.codo,[.8,-.6,-.3],sal);p.manoI.d=mz(p.manoI.d,[.05,.30,1],sal);
  p.manoD.p=mz(p.manoD.p,[.94,.46,.30],sal);p.manoD.codo=mz(p.manoD.codo,[.7,-.7,-.4],sal);p.manoD.d=mz(p.manoD.d,[.50,.95,.25],sal);p.manoD.n=mz(p.manoD.n,[.15,-.2,1],sal);p.manoD.dedos=mezclaMano(p.manoD.dedos,MANOS.abierta,sal);
  p.pieI={x:.045*sal,y:.050*sal,z:lerp(p.pieI.z,.10,sal),giro:.35*sal,punta:.55*sal};p.pieD={x:.060*sal,y:.105*sal,z:lerp(p.pieD.z,-.02,sal),giro:.45*sal,punta:.80*sal};
  c.boca=lerp(c.boca||0,.62,sal);c.trompa=lerp(c.trompa||0,.10,sal);c.ancho=lerp(c.ancho||0,-.05,sal);c.sonrisa=lerp(c.sonrisa||0,-.35,sal);c.cejas=lerp(c.cejas||0,1.7,Math.max(sal,0));c.cejas=lerp(c.cejas,1.05+.65*TOMA.baja,par);o.abre=lerp(o.abre||0,2.1,sal);c.mira=[lerp(c.mira[0],.18,sal),lerp(c.mira[1],-.02,sal)];c.sup=.25*sal;
  p.pos[2]=brinco(q);p.aire=lerp(p.aire||0,1.6,sal);return p;}
export function pose(u){const p=act.en(u),I=pie('I',u),D=pie('D',u),z=cuerpoZ(u);const anda=1-ss(2.5,2.9,u);
  const ade=(I.z-D.z)/2,sube=Math.max(I.y,D.y);p.pos=[.30+.014*anda*(I.y-D.y)/.1,z,0];p.pieI={x:0,y:I.y,z:I.z-z,giro:0,punta:I.pu};p.pieD={x:0,y:D.y,z:D.z-z,giro:0,punta:D.pu};
  p.cad.y=(p.cad.y||0)-.018-.030*Math.min(1,Math.abs(ade)/.3)+.10*sube*.35;p.cad.lado=.05*(D.y-I.y)/.1*anda;p.cad.giro=.16*cl(ade/.3,-1,1)*anda;p.cad.x=(p.cad.x||0)+.016*(D.y-I.y)/.1*anda;p.pecho.giro=(p.pecho.giro||0)-.12*cl(ade/.3,-1,1)*anda;
  /* en la cámara lenta la vela se aparta para que no tape la cara */if(TOMA.baja){const b=TOMA.baja;p.manoI.p=mix3(p.manoI.p,[.78,-.52,.34],b);p.manoI.codo=mix3(p.manoI.codo,[.7,-.6,-.4],b);}
  /* respira, tiembla */const mie=ss(3.95,4.7,u);const tem=mie*(.6+.4*Math.sin(u*3.1))*Math.sin(u*2*PI*8.5);p.aire=(p.aire||0)+.35+.55*Math.sin(u*(2.3+1.2*mie));p.cab.lado+=.012*vaiven(u,2)+.0045*tem;p.cab.giro+=.020*vaiven(u,5,.8);p.pecho.lado+=.010*vaiven(u,1);p.cad.x+=.0016*tem;p.manoI.p[1]+=.010*vaiven(u,7)+.012*tem;p.manoI.p[0]+=.008*vaiven(u,8);p.manoD.p[1]+=.012*vaiven(u,9)+.010*tem;
  p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra||0,u<PUM-.6?parpadeo(u,4,[3.25]):0);p.yaw=0;return susto(p,u);}

/* ---------- las pantuflas ---------- se quedan atrás en el brinco y salen volando: [despega, velocidad, giros] */
export function pantufla(l,u,M){/* M: matriz del pie en el mundo en el instante dado (función) */const s=l==='I'?1:-1,q=u-PUM,t0=l==='I'?.27:.23;if(q<t0)return null;const m=M(PUM+t0),k=q-t0;const v=l==='I'?V3(.95,1.75,.30):V3(-.62,2.05,1.05);
  const p=V3().setFromMatrixPosition(m).addScaledVector(v,k);p.y-=4.6*k*k;const e=new THREE.Quaternion().setFromAxisAngle(V3(l==='I'?.9:-.7,.2,l==='I'?.5:-.9).normalize(),k*(l==='I'?6.2:-8.5));const b=new THREE.Quaternion().setFromRotationMatrix(m).premultiply(e);return new THREE.Matrix4().compose(p,b,V3(1,1,1));}

/* ---------- la cámara ---------- */
const mix3=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
export function camara(t){const u=noche(t);const o={foco:2,ap:5,max:16,den:.032,fov:50,agita:0};
  if(t<CORTE.adentro){/* desde afuera: la cámara gira alrededor de un punto del vidrio para seguirlo sin que se atraviese el marco */const f=ss(1.05,2.05,t),T=V3(.30,.93,cuerpoZ(u-.12)+.06),P=V3(-2.098,1.10,-.392),d=P.clone().sub(T).normalize();const l=lerp(.50,.44,t/CORTE.adentro);o.pos=[P.x+d.x*l,P.y+d.y*l,P.z+d.z*l];o.a=[T.x,T.y,T.z];o.fov=lerp(37,35.5,t/CORTE.adentro);o.vidrio=1;o.enfoca=f;o.radio=54;o.ap=0;o.foco=3;o.den=.008;o.exp=1.32;o.em=lerp(1,.60,f);return o;}
  /* adentro: se acerca despacio; en el golpe la cámara también brinca */
  const B=(tt)=>{const k=ss(0,1,cl((tt-CORTE.adentro)/(PUM-CORTE.adentro)));return {pos:[lerp(.16,.20,k),lerp(1.00,1.03,k),lerp(2.42,1.72,k)],a:[lerp(.16,.24,k),lerp(.98,1.00,k),-1.0],fov:lerp(50,48,k)};};
  if(t<CORTE.vuelta){Object.assign(o,B(Math.min(t,PUM+.1)));o.foco=o.pos[2]+.42;o.exp=lerp(1.74,1.45,ss(PUM-.32,PUM+.04,t));o.cie=1.45;o.agita=t>PUM?.030*Math.exp(-(t-PUM)*7):0;return o;}
  /* media vuelta alrededor de él hasta ver la ventana; la pared de la derecha se quita sola (como en los estudios de cine) */
  const vuelta=(k)=>{const e=k*k*k*(k*(k*6-15)+10),an=lerp(-.044,1.40,e),ra=lerp(2.27,2.66,e);return {pos:[.30+Math.sin(an)*ra,lerp(1.03,.98,e),-.55+Math.cos(an)*ra],a:[lerp(.24,-.40,e),lerp(1.0,1.08,e),lerp(-1.0,-.47,e)],fov:lerp(48,45,e)};};
  if(t<CORTE.regresa){const k=cl((t-CORTE.vuelta)/(CORTE.regresa-CORTE.vuelta-.25));Object.assign(o,vuelta(k));o.foco=Math.hypot(o.pos[0]-.30,o.pos[2]+.55)-.12;o.ap=4;o.den=lerp(.030,.010,k);o.exp=lerp(1.45,1.12,ss(0,.6,k));o.cie=lerp(1.45,1.1,ss(0,.6,k));return o;}
  if(t<CORTE.cara){const k=ss(0,1,(t-CORTE.regresa)/(CORTE.cara-CORTE.regresa)),a=vuelta(1),b=cara(CORTE.cara);o.pos=mix3(a.pos,b.pos,k);o.pos[0]+=.35*Math.sin(PI*k);o.a=mix3(a.a,b.a,k);o.fov=lerp(a.fov,b.fov,k);o.foco=lerp(1.4,b.foco,k);o.den=lerp(.010,.02,k);o.exp=lerp(1.12,1.25,k);o.cie=lerp(1.1,1.7,k);return o;}
  return Object.assign(o,cara(t));}
/* del lado de la cocina: la onda llega por la derecha y la cámara se mete con ella en la oreja */
/* oreja:1 → los números son metros desde su oreja izquierda (la que da a la cocina) */
export const TOMA={baja:0,M:null};const OREJA=[.214,-.017,-.006],MO=(p)=>V3(OREJA[0]+p[0],OREJA[1]+p[1],OREJA[2]+p[2]).applyMatrix4(TOMA.M).toArray();
function cara(t){if(t<C.chispa-.5){const k=cl((t-CORTE.cara)/(C.oido-CORTE.cara)),e=ss(.0,.60,k),d=Math.pow(cl((k-.50)/.50),2.3);const p=mix3([lerp(.80,.62,e),lerp(.10,.05,e),lerp(.34,.17,e)],[.020,.002,.012],d);return {pos:MO(p),a:MO(mix3([lerp(-.075,-.010,e),lerp(-.005,0,e),lerp(.045,.004,e)],[-.10,-.006,-.050],ss(.25,1,d))),fov:lerp(33,50,d),foco:Math.max(.03,Math.hypot(...p)-.012),ap:8,max:19,den:.014,exp:lerp(1.40,1.15,d),cie:2.1,vela:lerp(.80,.42,ss(0,.8,k)),cerca:.006};}
  /* la chispa: de tres cuartos, para ver la oreja, la nuca y los dos ojos */const k=cl((t-C.chispa)/(C.lupe-C.chispa)),e=ss(0,1,k);const g=ss(.04,.58,k),an=lerp(1.18,.26,g),ra=lerp(.98,.90,g)-.06*e;return {pos:[.318+Math.sin(an)*ra,lerp(1.02,.950,g),-.55+Math.cos(an)*ra],a:[lerp(.355,.325,g),lerp(.905,.872,g),lerp(-.575,-.535,g)],fov:lerp(39,38,g),foco:ra-lerp(.19,.20,g),ap:7,max:19,den:.010,exp:1.32,cie:2.2,vela:lerp(.36,.46,g)};}
