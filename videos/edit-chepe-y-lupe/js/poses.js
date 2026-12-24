/* Las poses y los movimientos del edit. El tiempo t es relativo al golpe fuerte de cada bloque (t=0 = ¡pum!).
   Las copias se tapan unas a otras de derecha a izquierda, así que los gestos van con la mano que queda del lado izquierdo de la pantalla (manoD). */
import {Actuacion,BASE,vaiven,colgante} from '../../../personajes/v2/movimiento.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
const T=0.35694;/* medio tiempo de la canción (84.05 golpes por minuto) */
const mez=(a,b)=>{const q={...a};for(const k in b)q[k]=b[k]!==null&&typeof b[k]==='object'&&!Array.isArray(b[k])?mez(a[k]||{},b[k]):structuredClone(b[k]);return q;};
const B=(o)=>mez(structuredClone(BASE),o);
/* cabeceo: todos marcan el ritmo con la cabeza */
const nodo=(t,f=1)=>{const u=((t/T)%1+1)%1;return t<-0.02?0:f*Math.pow(1-u,2.2)*ss(0,0.08,u);};
const jarra={p:[0.30,-0.46,0.10],codo:[1,0.05,-0.55],d:[-0.75,-0.35,0.45],n:[-0.5,0.2,-0.9],dedos:MANOS.punio},cuelga={p:[0.27,-0.80,0.12],codo:[1,-0.1,-0.7],d:[-0.35,-0.8,0.45],n:[-0.9,0.1,-0.3],dedos:MANOS.suave};
const seg=(h)=>[-3,{}];
/* cosas que cuelgan van detrás de la cabeza */
const giros=(a)=>(t)=>[a.valor('pecho.incl',t)*0.55+a.valor('cab.incl',t),a.valor('yaw',t)+a.valor('pecho.giro',t)*0.55+a.valor('cab.giro',t),a.valor('pecho.lado',t)*0.55+a.valor('cab.lado',t)];
function persona(P,a,t,o,{nod=1,sem=0}={}){const p=a.en(t),g=nodo(t,nod),re=Math.sin(t*2.1+sem);p.pos=[(p.pos[0]||0)+(o.pos?.[0]||0),(p.pos[1]||0)+(o.pos?.[1]||0),(p.pos[2]||0)+(o.pos?.[2]||0)];p.yaw+=o.yaw||0;p.aire=Math.max(0,p.aire+0.14+0.10*re);
  p.cad.y-=0.010*g;p.cab.incl+=0.055*g;p.pecho.incl+=0.012*g;p.hombros[0]+=0.10*g;p.hombros[1]+=0.10*g;p.cab.lado+=0.010*vaiven(t,sem);p.cad.giro+=0.012*vaiven(t,sem+3);
  p.mirar={p:[o.ojo?.[0]??0,o.ojo?.[1]??0.85,6],w:o.sinmirar?0:1};const c=colgante(giros(a),t);if(P.quien==='lupe'){p.cola=[c[0]*2.0+0.05*g,c[2]*1.9+0.03*vaiven(t,sem+5),c[1]*1.5];p.cordon=[c[2]*0.09,-c[0]*0.05];}else p.cara.meneo=cl(c[2]*1.2+c[0]*0.6+0.12*g,-1,1);P.aplicar(p);}
const A={};
/* ---- Don Chepe ---- */
A.chepeA=new Actuacion([[-3,{}],[-0.06,{cab:{incl:-0.05,lado:-0.05},pecho:{incl:-0.03,giro:0.06},hombros:[0.2,0.2],cara:{sonrisa:0.88,cejas:0.35,enojo:0.12}}],[1.03,{cara:{ojos:{cierraI:1},cejas:0.55,sonrisa:1},cab:{lado:0.10}}],[1.42,{cara:{ojos:{cierraI:0}},cab:{lado:-0.04}}],[2.10,{cab:{incl:-0.10},cara:{sonrisa:1,cejas:0.75,boca:0.14}}]],
  {base:B({yaw:-0.12,cad:{x:-0.01,lado:0.02},cab:{incl:0.25,giro:0.05},manoD:jarra,manoI:jarra,cara:{sonrisa:0.6,cejas:0.05,enojo:0.22}})});
const saludo={cabeza:{w:1,p:[0.245,0.015,0.165],d:[-0.72,0.66,0.12],n:[0.10,-0.42,0.90]},codo:[1,-0.30,-0.10],dedos:[[0.30,0.20,0.10,-0.20],[0.02,0.05,0.04,0.02],[0.02,0.06,0.04,0],[0.02,0.06,0.04,0],[0.03,0.07,0.05,0]]};
A.chepeB=new Actuacion([[-3,{}],[0.62,{cab:{incl:0.10}}],[1.02,{cab:{incl:-0.07,lado:0.07},cara:{sonrisa:1,cejas:0.6,boca:0.10}}],[1.74,{manoD:{cabeza:{w:0},p:[0.70,0.34,0.50],d:[0.10,0.95,0.30],n:[-0.1,-0.3,1],dedos:MANOS.suave,codo:[0.9,-0.8,-0.2]}}],[2.10,{cab:{lado:-0.06},cara:{ojos:{sonrie:0.7},boca:0.18}}]],
  {base:B({yaw:0.05,cad:{lado:0.02},cab:{incl:0.14,lado:0.02},manoD:saludo,manoI:jarra,cara:{sonrisa:0.7,cejas:0.2}})});
const arribaPulgar={p:[0.50,-0.10,0.56],codo:[0.8,-0.8,-0.3],d:[-0.50,0.36,0.62],n:[-0.55,-0.1,-0.8],dedos:MANOS.pulgar};
A.chepeC=new Actuacion([[-3,{}],[2.06,{manoD:{p:[0.58,0.12,0.66]},cab:{incl:-0.06,lado:0.09},cara:{sonrisa:1,cejas:0.8,boca:0.24,ojos:{cierraD:1}}}]],
  {base:B({yaw:0.12,pecho:{giro:-0.06,incl:0.02},cab:{incl:0.02,giro:0.02},manoD:arribaPulgar,manoI:jarra,cara:{sonrisa:0.88,cejas:0.4}})});
/* ---- Lupe ---- */
const bolsa={p:[0.07,-0.63,0.33],codo:[1,-0.15,-0.45],d:[-0.92,-0.25,0.10],n:[-0.05,0.2,-1],dedos:MANOS.relajada};
A.lupeA=new Actuacion([[-3,{}],[-0.06,{yaw:-0.12,cab:{giro:0.04,incl:-0.04,lado:-0.06},pecho:{giro:0.02},cara:{sonrisa:0.9,cejas:0.35}}],[1.03,{cara:{ojos:{cierraI:1},sonrisa:1,cejas:0.5},cab:{lado:0.11}}],[1.42,{cara:{ojos:{cierraI:0}},cab:{lado:-0.05}}],[2.10,{cab:{incl:-0.09},cara:{boca:0.24,sonrisa:1,cejas:0.75}}]],
  {base:B({yaw:-0.75,cad:{x:-0.01,lado:0.03},pecho:{giro:-0.10},cab:{incl:0.10,giro:-0.30},manoD:jarra,manoI:jarra,cara:{sonrisa:0.55,cejas:0.1}})});
A.lupeB=new Actuacion([[-3,{}],[1.02,{cab:{lado:0.16,incl:-0.03},manoD:{cabeza:{w:1,p:[0.235,0.035,0.175],d:[-0.62,0.78,0.10],n:[-0.15,0.05,1]}},cara:{ojos:{cierraD:1},boca:0.16,sonrisa:1,cejas:0.55}}],[1.72,{cara:{ojos:{cierraD:0},boca:0.05}}],[2.10,{cab:{lado:0.06},cara:{boca:0.26,cejas:0.8}}]],
  {base:B({yaw:0.05,cad:{lado:0.02},cab:{lado:0.04},manoD:{cabeza:{w:1,p:[0.300,-0.060,0.170],d:[-0.10,1,0.05],n:[-0.1,0,1]},codo:[0.8,-0.9,-0.1],dedos:MANOS.dos},manoI:jarra,cara:{sonrisa:0.8,cejas:0.35}})});
A.lupeC=new Actuacion([[-3,{}],[2.04,{pos:[0,0,0.02],cad:{y:0.02},manoD:{p:[0.80,0.52,0.16],codo:[0.9,-0.6,-0.4],d:[-0.02,1,0.10],n:[-0.4,0,1]},manoI:{p:[0.80,0.52,0.16],codo:[0.9,-0.6,-0.4],d:[-0.02,1,0.10],n:[-0.4,0,1]},cab:{incl:-0.10},cara:{boca:0.60,sonrisa:1,cejas:0.9,ojos:{cierra:1}}}]],
  {base:B({yaw:0.14,pecho:{giro:-0.06},cab:{lado:-0.03},manoD:{p:[0.42,0.02,0.62],codo:[0.9,-0.6,-0.3],d:[-0.15,0.85,0.40],n:[-0.4,-0.1,0.9],dedos:MANOS.punio},manoI:{p:[0.42,-0.05,0.55],codo:[0.9,-0.6,-0.3],d:[-0.15,0.85,0.40],n:[-0.4,-0.1,0.9],dedos:MANOS.punio},cara:{sonrisa:0.9,cejas:0.45}})});
/* ---- Canelo ---- */
const BP={yaw:0,va:[0,0],aire:0,cab:{incl:0,giro:0,lado:0},boca:0,saca:0,riza:0,baja:0.3,ojos:{cierra:0,cierraI:0,cierraD:0,abre:0,sonrie:0,sueno:0,ladeo:0},orejas:[0.25,0.25],atras:0,colaSube:0.7};
A.caneloA=new Actuacion([[-3,{}],[-0.05,{yaw:-0.10,cab:{giro:0.03,incl:-0.04,lado:-0.05},orejas:[0.62,0.62],boca:0.05}],[1.03,{cab:{lado:0.15},orejas:[0.35,0.80]}],[2.08,{cab:{lado:-0.02,incl:-0.10},orejas:[0.75,0.75],boca:0.0}]],{base:mez(BP,{yaw:-0.62,cab:{giro:-0.42,incl:0.10},orejas:[0.15,0.15]})});
A.caneloB=new Actuacion([[-3,{}],[1.02,{cab:{lado:-0.24},orejas:[0.70,0.25]}],[2.08,{cab:{lado:0.05,incl:-0.08},boca:0.42,saca:0.85}]],{base:mez(BP,{yaw:0.05,cab:{lado:0.24,incl:-0.03},orejas:[0.25,0.70],boca:0.30,saca:0.65})});
A.caneloC=new Actuacion([[-3,{}],[2.08,{cab:{incl:-0.16},boca:0.45}]],{base:mez(BP,{yaw:0.14,cab:{lado:-0.06,incl:-0.05},orejas:[0.45,0.45],boca:0.38,saca:0.85,ojos:{cierra:0,sonrie:1}})});
function perro(P,a,t,o,{sem=0,nod=1,cola=1}={}){const p=a.en(t),g=nodo(t,nod),f=(u)=>[a.valor('cab.incl',u),a.valor('yaw',u)+a.valor('cab.giro',u),a.valor('cab.lado',u)],c=colgante(f,t,{f:11,z:0.30});p.pos=o.pos||[0,0,0];p.yaw+=o.yaw||0;p.cab.incl+=0.075*g;p.va[1]+=0.004*g;p.aire=0.5*Math.sin(t*5.2+sem);p.boca+=p.boca>0.1?0.05*Math.sin(t*20.8):0;p.cola=0.62*cola*Math.sin(t*2*Math.PI/T*0.5+sem);
  p.orejaAng=[c[0]*0.5-c[2]*1.4+0.10*g,c[0]*0.5+c[2]*1.4+0.10*g];p.placaZ=c[2]*2;p.placa=c[0]*2;P.detalle?.(1);P.aplicar(p);const m=P.haciaDonde({x:o.ojo?.[0]??0,y:o.ojo?.[1]??0.45,z:6});p.mira=[cl(m[0]*0.8,-0.45,0.45),cl(m[1]*0.8,-0.35,0.35)];P.aplicar(p);
  if(P.lentes)P.lentes(o.lentes===undefined?null:t-o.lentes);}
/* ---- los tres con el carro ---- */
A.chepeD=new Actuacion([[-3,{}],[1.02,{cab:{lado:0.09}}],[2.08,{manoD:{p:[0.60,0.16,0.64]},cab:{lado:-0.07,incl:-0.08},cara:{sonrisa:1,cejas:0.8,boca:0.26}}]],{base:B({yaw:0.16,cab:{lado:-0.04},manoD:arribaPulgar,manoI:jarra,cara:{sonrisa:0.92,cejas:0.45}})});
A.lupeD=new Actuacion([[-3,{}],[1.02,{cab:{lado:-0.10}}],[2.08,{manoI:{p:[0.78,0.46,0.25]},cab:{lado:0.08,incl:-0.08},cara:{boca:0.5,sonrisa:1,cejas:0.9,ojos:{cierra:1}}}]],{base:B({yaw:-0.14,cab:{lado:0.05},manoI:{p:[0.66,0.24,0.42],codo:[0.8,-0.9,-0.1],d:[-0.12,1,0.08],n:[-0.1,0,1],dedos:MANOS.dos},manoD:jarra,cara:{sonrisa:0.92,cejas:0.5,boca:0.06}})});
A.caneloD=new Actuacion([[-3,{}],[2.08,{cab:{incl:-0.14,lado:-0.05},boca:0.45,ojos:{sonrie:1}}]],{base:mez(BP,{cab:{lado:0.10,incl:-0.04},orejas:[0.5,0.5],boca:0.36,saca:0.8})});
export const POSES={
  /* el carro arranca: se agacha de atrás, patina, gira y se va por la izquierda enseñando la luz roja */
  fuga(P,t,o){P.root.scale.setScalar(o.tam||1);const u=cl((t-2.42)/0.44),k=u*u*(0.35+0.65*u);P.aplicar({pos:[lerp(0.02,-2.75,k),lerp(0.12,-0.55,k)],yaw:lerp(-0.62,-1.98,ss(0,0.72,u)),giro:t*46,volante:0.35*ss(0,0.25,u)*(1-ss(0.4,0.8,u)),cabeceo:-0.035*ss(0,0.12,u)*(1-0.6*u)});},
  carro(P,t,o){P.root.scale.setScalar(o.tam||1);P.aplicar({pos:o.pos||[0,0],yaw:o.yaw||0,giro:o.giro||0,volante:o.volante||0,cabeceo:o.cabeceo||0});},
  ...Object.fromEntries(['chepeA','chepeB','chepeC','lupeA','lupeB','lupeC','chepeD','lupeD'].map((k,i)=>[k,(P,t,o)=>persona(P,A[k],t,o,{sem:i*2.3})])),
  ...Object.fromEntries(['caneloA','caneloB','caneloC','caneloD'].map((k,i)=>[k,(P,t,o)=>perro(P,A[k],t,o,{sem:i*2.1})]))};
export {A,B,BP,persona,perro,Actuacion,MANOS,T,nodo,jarra,cuelga};
