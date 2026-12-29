/* El viaje de Clara para la probadita (sin voces): vaso → inodoro → seis peceras → tierra → vaso.
   Aquí solo hay tiempos, caminos, caras y cámaras. Los segundos son del video. */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {camino,pose,rebote,mano,mezcla,BRAZOS} from './actuar.js';
import {TECHO,SUELO,FILA} from './torre.js';
import {parp} from './torre.js';
export const DURA=16.6;
/* cortes de cámara */
export const CORTE={inodoro:2.25,taza:2.95,torre:4.05,vaso:14.72};
/* ---------- camino por la torre (mundo: x, y, z) ---------- */
export const RUTA=camino([[4.02,-.885,3.46,.07],[4.16,-.885,3.24,.09],[4.38,-.870,2.90,.125],[4.75,-.835,2.79,.130],[5.12,-.735,2.87,.130],[5.42,-.615,2.98,.130],[5.62,-.510,3.05,.128],[5.86,-.360,3.15,.120],[6.10,-.170,3.27,.100],[6.28,0,3.335,.090],[6.46,.140,3.24,.095],[6.72,.270,3.00,.120],[7.02,.480,2.91,.130],[7.34,.740,3.05,.120],[7.58,.915,3.25,.085],[7.70,.940,3.12,.075],[7.86,.940,2.20,.075],[7.96,.938,1.90,.090],[8.14,.905,1.66,.115],[8.46,.770,1.58,.125],[8.84,.500,1.65,.125],[9.16,.250,1.84,.115],[9.36,.110,2.03,.095],[9.52,0,2.095,.090],[9.68,-.130,2.00,.095],[9.90,-.270,1.76,.125],[10.14,-.420,1.65,.120],[10.40,-.580,1.68,.105],[10.62,-.750,1.80,.115],[10.80,-.900,2.02,.085],[10.90,-.940,1.90,.075],[11.05,-.940,.96,.075],[11.15,-.936,.66,.090],[11.34,-.895,.45,.120],[11.66,-.705,.36,.135],[11.98,-.430,.47,.135],[12.26,-.170,.74,.110],[12.42,0,.860,.090],[12.58,.120,.77,.095],[12.80,.300,.49,.125],[13.14,.540,.41,.130],[13.48,.760,.53,.125],[13.70,.915,.78,.085],[13.80,.940,.66,.075],[13.94,.940,-.24,.075],[14.04,.930,-.42,.200],[14.20,.850,-.56,.345],[14.40,.775,-.72,.345],[14.58,.725,-.86,.345],[14.72,.700,-.95,.345]]);
/* dónde está: 1 a 6 = adentro del agua de esa pecera, 0 = en el aire, -1 = no se ve (adentro de un tubo) */
export function lugar(P,t){const [x,y]=RUTA(t);if((t>7.62&&t<7.80)||(t>10.83&&t<10.98)||(t>13.73&&t<13.88))return -1;if(t>13.98)return 7;for(let k=1;k<=6;k++){const p=P[k];if(x>p.min.x+.02&&x<p.max.x-.02&&y<p.nivel+.045&&y>p.min.y)return k;}return 0;}
/* cuánta mugre trae en cada momento */
export const mugre=(t)=>t<6.3?1:t<7.7?lerp(1,.80,ss(6.4,7.5,t)):t<9.6?lerp(.80,.30,ss(8.0,9.3,t)):t<10.7?lerp(.30,0,ss(10.05,10.55,t)):0;
/* caras: [desde, {…}] y se mezclan en .14 s */
const CARAS=[[4.0,{abre:.6,cierra:1,boca:.55,sonrisa:-.2,cejas:.8}],[4.52,{abre:.8,boca:.30,sonrisa:-.05,cejas:1,mira:[.3,.7]}],[4.95,{sonrisa:.8,boca:.25,cejas:.6,mira:[.5,.5]}],[5.42,{cierra:.85,sonrisa:-.35,boca:.12,cejas:-.3,enojo:.7}],[5.80,{sonrisa:.9,boca:.42,cejas:.8,mira:[.4,.5]}],[6.60,{sueno:.35,sonrisa:.55,cejas:.3,mira:[.2,-.4]}],[7.30,{abre:.7,boca:.35,sonrisa:.2,cejas:1,mira:[.6,.2]}],[7.85,{cierra:1,boca:.4,sonrisa:.2,cejas:.7}],[8.20,{abre:.9,boca:.28,sonrisa:0,cejas:1,mira:[-.5,.1]}],[8.52,{feliz:1,sonrisa:1,boca:.72,ancho:.3,cejas:.8}],[9.30,{sonrisa:.9,boca:.35,cejas:.7,mira:[-.4,.4]}],[9.95,{abre:.4,sonrisa:.2,cejas:.8,mira:[-.8,0]}],[10.12,{cierra:1,sonrisa:-.4,boca:.10,enojo:.6}],[10.50,{abre:1,boca:.45,sonrisa:.5,cejas:1.1,mira:[0,-.8]}],[11.05,{feliz:.9,sonrisa:1,boca:.6,cejas:.8}],[11.45,{sonrisa:1,boca:.35,cejas:.6,mira:[.5,.1]}],[12.30,{abre:.5,sonrisa:.9,boca:.4,cejas:.9,mira:[.5,-.2]}],[12.92,{feliz:1,sonrisa:1,boca:.62,ancho:.2,cejas:.9}],[13.55,{sonrisa:.9,boca:.3,mira:[.5,.3],cejas:.6}],[13.90,{sueno:.25,sonrisa:.7,cejas:.3}]];
const CK=['abre','cierra','feliz','sueno','boca','sonrisa','ancho','cejas','enojo'];
export function caraEn(L,t){let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const b=L[i][1],a=i?L[i-1][1]:b,k=ss(0,.14,t-L[i][0]),o={};for(const q of CK)o[q]=lerp(a[q]||0,b[q]||0,k);const m=a.mira||[0,0],n=b.mira||[0,0];o.mira=[lerp(m[0],n[0],k),lerp(m[1],n[1],k)];o.cierra=Math.max(o.cierra,parp(t,2.3));return o;}
const modo=(t)=>t<4.5?['arriba','arriba']:t<5.35?['suelto','nada']:t<5.8?['pega','pega']:t<6.5?['nada','nada']:t<7.3?['abre','abre']:t<8.2?['arriba','arriba']:t<8.5?['susto','susto']:t<9.2?['arriba','nada']:t<10.05?['nada','nada']:t<10.5?['pega','pega']:t<11.0?['susto','susto']:t<12.2?['nada','abre']:t<12.8?['nada','nada']:t<13.6?['arriba','arriba']:['nada','suelto'];
const TM=[4.5,5.35,5.8,6.5,7.3,8.2,8.5,9.2,10.05,10.5,11.0,12.2,12.8,13.6];
/* Clara en la torre */
export function claraTorre(P,t){const k=lugar(P,t),v=(q)=>pose({en:RUTA,r:t>13.98?lerp(.095,.042,ss(13.98,14.12,t)):.095,sucia:mugre(t),agua:k>0&&k<7?P[k]:null,I:q[0],D:q[1],cara:caraEn(CARAS,t),yaw:.06,flota:.008,estira:.55*Math.exp(-(((t-5.60)/.11)**2))+.75*Math.exp(-(((t-10.32)/.15)**2))},t);let p=v(modo(t));/* los brazos cambian de modo sin brincar */const c=TM.filter(x=>x<=t).pop();if(c!==undefined&&t-c<.16){const b=v(modo(c-.001)),u=ss(0,.16,t-c);p={...p,I:mezcla(b.I,p.I,u),D:mezcla(b.D,p.D,u)};}p.fin=.6;p.velo=.40;return {p,ver:k!==-1&&t<14.72&&t>=CORTE.torre,k};}

/* ---------- cámaras ---------- */
const prom=(f,t,a,n=7)=>{const s=[0,0,0];let w=0;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,k=1-.75*u*u,p=f(t+u*a);w+=k;for(let j=0;j<3;j++)s[j]+=p[j]*k;}return s.map(x=>x/w);};
export function camara(t,V){/* devuelve [px,py,pz, ax,ay,az, fov, foco, apertura] */
  const {PV,TA}=V;
  if(t<CORTE.inodoro||t>=CORTE.vaso){const u=t<CORTE.inodoro?t:t-CORTE.vaso,z=lerp(1.72,1.50,ss(0,2.4,u)),b=t<CORTE.inodoro?0:.02;return [PV[0]+.15-.04*u,PV[1]+.60+b,PV[2]+z,PV[0]+.015,PV[1]+.425,PV[2],30,z*1.02-.10,24];}
  if(t<CORTE.taza){const u=(t-CORTE.inodoro)/(CORTE.taza-CORTE.inodoro),z=lerp(1.42,1.20,u);return [TA[0]+.46-.10*u,TA[1]+.46,TA[2]+z,TA[0]+.01,TA[1]+.165,TA[2]-.08,31,z*1.05,18];}
  if(t<CORTE.torre){const u=(t-CORTE.taza)/(CORTE.torre-CORTE.taza),k=ss(.45,1,u)**1.6;return [TA[0]+.05*(1-k),TA[1]+lerp(.70,.085,k),TA[2]+lerp(.46,.030,k),TA[0],TA[1]-.02*k+.02*(1-k),TA[2]+.004+.03*(1-k),lerp(37,46,k),lerp(.80,.10,k),lerp(9,5,k)];}
  const q=prom(RUTA,t+.05,.24),a=prom(RUTA,t+.10,.16),z=1.56+.10*Math.sin(t*.7)-.22*ss(8.3,8.9,t)*ss(9.6,9.1,t)-.20*ss(11.3,11.7,t)*ss(12.4,12.0,t)-.16*ss(12.8,13.1,t)*ss(13.8,13.5,t),ti=ss(13.9,14.1,t);
  return [q[0]+.13*Math.sin(t*.9+.6),q[1]+.10-.04*ti,z-.10*ti,lerp(a[0],q[0],.4),lerp(a[1],q[1],.4)+.055*(1-ti),lerp(.02,.33,ti),32,z-.13-.42*ti,22];}

/* ---------- Clara en el vaso: se asoma de golpe, saluda y al final se vuelve a hundir ---------- */
const CV_A=[[0,{abre:1,boca:.62,sonrisa:.1,cejas:1.2}],[.85,{abre:.5,boca:.40,sonrisa:.6,cejas:.9,mira:[.1,.1]}],[1.35,{sonrisa:.55,boca:.12,cejas:.7,mira:[-.55,.95]}]];
const CV_B=[[14.7,{feliz:1,sonrisa:1,boca:.7,ancho:.3,cejas:1}],[15.55,{sonrisa:1,boca:.45,cejas:.7}],[15.95,{sonrisa:1,boca:.25,cejas:.6,guino:1}]];
export function claraVaso(t,V){const {PV,VASO,NIV}=V,A=t<CORTE.inodoro,u=A?t-.10:t-15.02,k=rebote(u,10,7.5)*(A?1:1-ss(16.30,16.58,t)),y=lerp(.140,.466,k),r=.112,te=cl(.9*Math.exp(-Math.max(u,0)*2.6),.10,.9)*(u>0?1:.3);const sal=(t_)=>BRAZOS.saluda(t_),borde=()=>[1.20,-.64,.70],s=ss(.16,.42,u)*(A?1:1-ss(16.2,16.45,t)),se=A?ss(1.30,1.55,t):0;
  const I=mezcla({p:[.7,-.9,.4]},mezcla({p:sal(t)},{p:[-.35+1.2,1.45,.30]},se),s),D=mezcla({p:[-.7,-.9,.4]},{p:[-1.20,-.64,.70]},s);D.codo=[-1.36,-.32,.42];const c=caraEn(A?CV_A:CV_B,t);if(!A)c.guino=ss(15.95,16.05,t)*ss(16.32,16.24,t);
  return {pos:[PV[0],PV[1]+y,PV[2]],r,yaw:A?.06+.05*Math.sin(t*2)-.18*se:-.05+.06*Math.sin(t*2),lado:.05*Math.sin(t*3.1)+(A?.10*se:0),estira:1+.22*Math.exp(-(((u-.10)/.10)**2))-.10*Math.exp(-(((u-.34)/.09)**2)),copete:[.25*Math.sin(t*5)*Math.exp(-Math.max(u,0)*1.4),0],copeteAlto:1,tiembla:te,sucia:0,agua:null,fin:5,mesa:PV[1],vaso:{...VASO,pos:PV,nivel:NIV-.006*s},I,D,cara:c,velo:.46,une:.24+.75*Math.exp(-Math.max(u,0)*5.5)};}

/* ---------- Clara (cafecita) dando vueltas en la taza ---------- */
export const giro=(t)=>{const u=Math.max(t-2.62,0);return 2.2*u+5.6*u*u;};
export const remolino=(t)=>({k:ss(2.66,3.15,t),giro:giro(t),baja:.052*ss(3.62,4.05,t)});
export function claraTaza(t,TA){const g=giro(t)*.92+.6,q=ss(3.25,3.98,t),ra=lerp(.058,.008,q),k=remolino(t),y=TA[1]+.016-.030*q*k.k-k.baja*.9;return {pos:[TA[0]+Math.cos(-g)*ra*.95,y,TA[2]+Math.sin(-g)*ra*1.15],r:lerp(.030,.021,q),yaw:lerp(.1,g*.0,0)+.3*Math.sin(g),incl:-.85,lado:.35*Math.sin(g*1.0),estira:1,copete:[.55*Math.sin(g),.3*Math.cos(g)],tiembla:.5,sucia:1,agua:null,fin:.10,I:{p:[1.35,.85+.2*Math.sin(t*17),.3]},D:{p:[-1.35,.80+.2*Math.sin(t*17+2),.3]},cara:{abre:1,boca:.70,sonrisa:.35,cejas:1.1,mira:[.8*Math.cos(g*1.4),.8*Math.sin(g*1.4)]},velo:.3};}
