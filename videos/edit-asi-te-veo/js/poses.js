/* Poses de "tú" en el plano (quieto, enseñando el celular) y en los bloques negros. */
import {BASE,vaiven,Actuacion} from '../../../personajes/v2/movimiento.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
const mez=(a,b)=>{const q={...a};for(const k in b)q[k]=b[k]!==null&&typeof b[k]==='object'&&!Array.isArray(b[k])?mez(a[k]||{},b[k]):structuredClone(b[k]);return q;};
export const TOMA=[[0.05,0.30,0.22,0.35],[0.18,0.30,0.18,0.05],[0.20,0.30,0.18,0],[0.22,0.32,0.18,0],[0.26,0.34,0.20,-0.04]];
export const CON_CEL={p:[0.60,0.10,0.52],codo:[0.75,-0.85,-0.25],d:[0.02,1,0.10],n:[-0.10,-0.05,1],dedos:TOMA};
export const JARRA={p:[0.30,-0.46,0.10],codo:[1,0.05,-0.55],d:[-0.75,-0.35,0.45],n:[-0.5,0.2,-0.9],dedos:MANOS.punio};
export const POSES_TU={
  plano(P,t,o){const b=mez(structuredClone(BASE),{yaw:o.yaw??-0.10,cad:{lado:0.015,x:-0.006},pecho:{giro:0.03},cab:{incl:0.02,giro:0.06,lado:0.03},manoI:CON_CEL,manoD:JARRA});b.pos=o.pos||[0,0,0];b.gorra=o.gorra||0;b.gorraInc=o.gorraInc||0;b.gorraGiro=o.gorraGiro||0;b.foco=o.foco||0;b.gira=o.gira||0;b.motor=o.motor||0;b.cara2=o.cara2||'';b.aire=0.25*Math.sin(t*2.2);b.cab.lado+=0.012*vaiven(t,3);b.cad.y+=o.tiembla?o.tiembla*Math.sin(t*160)*0.002:0;P.aplicar(b);P.tripas.visible=true;}};
/* cosas quietas o que giran despacio: giraA = [de, a] a lo largo de su bloque (unos 3 s) */
const gira=(o,t)=>o.giraA?lerp(o.giraA[0],o.giraA[1],1-Math.exp(-Math.max(0,t+0.1)*1.15)):(o.yaw||0);
POSES_TU.quieta=(P,t,o)=>P.aplicar({pos:o.pos||[0,0,0],yaw:gira(o,t),rol:o.rol||0,cabeceo:o.cabeceo||0,giro:o.giro||0,esc:o.tam||1});
POSES_TU.quieta2=(P,t,o)=>{P.root.position.set(0,0,0);P.root.scale.setScalar(o.tam||1);P.aplicar({pos:[0,0],yaw:gira(o,t)});P.root.position.set(...(o.pos||[0,0,0]));};
POSES_TU.carro=(P,t,o)=>{P.root.position.set(0,0,0);P.root.scale.setScalar(o.tam||1);P.aplicar({pos:o.pos||[0,0],yaw:gira(o,t),volante:o.volante||0});};
/* ---- tú, a color ---- */
const T=0.35694,nod=(t)=>{const u=((t/T)%1+1)%1;return t<-0.02?0:Math.pow(1-u,2.2)*ss(0,0.08,u);};
const viva=(P,a,t,o,sem=0)=>{const p=a.en(t),g=nod(t);p.pos=[(p.pos[0]||0)+(o.pos?.[0]||0),(p.pos[1]||0)+(o.pos?.[1]||0),(p.pos[2]||0)+(o.pos?.[2]||0)];p.yaw+=o.yaw||0;p.aire=0.2+0.12*Math.sin(t*2.1+sem);p.cad.y-=0.010*g;p.cab.incl+=0.05*g;p.cab.lado+=0.012*vaiven(t,sem);P.aplicar(p);P.tripas.visible=false;};
const B=(o)=>mez(mez(structuredClone(BASE),{cara2:':)',cel:{no:1}}),o);
const ABAJO={p:[0.27,-0.80,0.12],codo:[1,-0.1,-0.7],d:[-0.35,-0.8,0.45],n:[-0.9,0.1,-0.3],dedos:MANOS.suave},ARRIBA={p:[0.74,0.60,0.20],codo:[0.9,-0.6,-0.4],d:[0.10,1,0.10],n:[-0.3,0,1],dedos:MANOS.abierta};
/* sostiene el carrito en la palma, lo mira; el carrito crece y levanta los brazos */
const palma=new Actuacion([[-3,{}],[2*T-0.05,{yaw:-0.10,cab:{incl:-0.02,giro:-0.15,lado:-0.05},pecho:{incl:0,giro:-0.05},manoI:{p:[0.52,-0.20,0.40],d:[0.35,0.75,0.55],n:[-0.4,0.3,0.85],codo:[0.8,-0.8,-0.2],dedos:MANOS.abierta}}],[4*T,{cab:{incl:-0.06,lado:0.06},manoD:{p:[0.50,-0.10,0.45],d:[0.25,0.85,0.45],n:[-0.4,0.2,0.9],codo:[0.8,-0.8,-0.2],dedos:MANOS.abierta}}],[6*T,{pos:[0,0,0.045],yaw:0.08,cab:{incl:-0.14,giro:-0.05,lado:0.05},manoI:ARRIBA,manoD:ARRIBA}]],
  {base:B({yaw:0.16,cad:{lado:0.02},pecho:{incl:0.04,giro:0.05},cab:{incl:0.13,giro:0.28,lado:0.05},manoI:{p:[0.44,-0.32,0.62],codo:[0.8,-0.9,-0.2],d:[-0.45,0.06,0.89],n:[0,-1,0.04],dedos:MANOS.relajada},manoD:JARRA})});
POSES_TU.tuPalma=(P,t,o)=>viva(P,palma,t,o,1.7);
/* el carrito va parado sobre la palma (la mano izquierda de tú) */
POSES_TU.enMano=(P,t,o)=>{const q=window.taller.P.tu,g=q.mano.I.g,p=new g.position.constructor();q.root.updateMatrixWorld(true);p.setFromMatrixPosition(g.matrixWorld);P.root.position.set(0,0,0);P.root.scale.setScalar(0.170);P.aplicar({pos:[0,0],yaw:lerp(-0.95,-0.62,ss(-0.2,2*T,t))});P.root.position.set(p.x-0.015,p.y+0.026,p.z+0.075);};
/* foto de familia: el celular en alto y la otra mano saluda */
const foto=new Actuacion([[-3,{}],[2*T,{cab:{lado:-0.05,incl:-0.05}}]],{base:B({yaw:0.02,cad:{lado:0.02},cab:{incl:-0.02,giro:-0.02,lado:0.07},cel:{no:0,arriba:[0.10,1,-0.05],frente:[0.05,-0.05,-1]},manoI:{p:[0.52,0.50,0.50],codo:[0.8,-0.9,-0.1],d:[0.02,1,0.12],n:[-0.10,-0.05,1],dedos:TOMA},manoD:{p:[0.50,-0.10,0.56],codo:[0.8,-0.8,-0.3],d:[-0.50,0.36,0.62],n:[-0.55,-0.1,-0.8],dedos:MANOS.pulgar}})});
POSES_TU.tuFoto=(P,t,o)=>viva(P,foto,t,o,0.4);
