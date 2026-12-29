/* Lo que pasa en la mesa y en la taza: el vaso con Clara asomada (al principio y al brindar), la mano de Don Chepe, y Clara dando vueltas en el inodoro. */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {rebote,mezcla} from './actuar.js';
import {C,conVoz,caraEn,entre} from './guion.js';
const T1=49.42;/* cuándo llega la mano a brindar */
const CV_A=[[0,{abre:1,boca:.62,sonrisa:.1,cejas:1.2}],[.98,{abre:.45,sonrisa:.45,cejas:.9,mira:[.15,.05]}],[1.52,{sonrisa:.4,cejas:1,mira:[.70,.10]}],[2.02,{sonrisa:.35,cejas:.8,mira:[.05,.05]}],[2.44,{sonrisa:.25,cejas:1.1,mira:[-.35,.95],rubor:1}]];
const CV_B=[[47,{sonrisa:.9,boca:.3,cejas:.8}],[48.00,{sonrisa:.95,cejas:.9,mira:[0,.05]}],[48.92,{feliz:1,sonrisa:1,ancho:.2,cejas:1}],[49.52,{guino:1,sonrisa:1,cejas:.7}],[49.78,{abre:.8,boca:.22,sonrisa:.2,cejas:1.2,mira:[.85,.1]}]];
export const esMesa=(t)=>t<C.inodoro||(t>=C.vaso&&t<C.chepe);
/* el nivel del agua mientras se llena de la llave */
export const nivel=(t,N)=>t<C.vaso?N:lerp(.215,N,ss(C.vaso-.05,47.92,t));
export function claraVaso(t,V){const {PV,VASO,NIV}=V,A=t<C.inodoro,u=A?t-.10:t-47.90,k=rebote(u,10,7.5),y=lerp(.120,.466,k),r=.112*lerp(.74,1,ss(.18,.36,y)),te=cl(.9*Math.exp(-Math.max(u,0)*2.6),.10,.9)*(u>0?1:.3),s=ss(.16,.42,u),br=A?0:.030*Math.abs(Math.sin((t-48.98)*Math.PI*2.2))*entre(48.95,49.02,49.40,49.5,t);
  const L=A?[[0,{I:[1.22,.62,.80],D:[-1.22,.62,.80]}],[1.02,{I:[1.52,.30,.55],D:[-1.20,-.64,.70]}],[1.46,{I:[.40,-.44,1.06],D:[-1.20,-.64,.70]}],[2.42,{I:[.95,1.42,.30],D:[-1.20,-.64,.70]}]]:[[47,{I:[1.40,.40,.4],D:[-1.20,-.64,.70]}],[48.10,{I:[1.58,.62,.34],D:[-1.20,-.64,.70]}],[48.90,{I:[1.22,1.22,.32],D:[-1.22,1.22,.32]}],[49.74,{I:[1.05,.10,.92],D:[-1.05,.10,.92]}]];
  let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const q=(o)=>({I:{p:[...o.I]},D:{p:[...o.D]}}),b=q(L[i][1]),a=i?q(L[i-1][1]):b,e=ss(0,.16,t-L[i][0]);let I=mezcla(a.I,b.I,e),D=mezcla(a.D,b.D,e);const viva=(o,f,w)=>{o.p[1]+=.05*Math.sin(t*f+w);o.p[0]+=.03*Math.sin(t*f*.7+w+1);};viva(I,A&&t<1?26:7,0);if(D.p[1]>-.3)viva(D,A&&t<1?26:7,2);if(!A&&t>48.05&&t<48.9)I.p[1]+=.18*Math.sin(t*10);
  I=mezcla({p:[.30,-.35,.15]},I,s);D=mezcla({p:[-.30,-.35,.15]},D,s);const bo=ss(-.3,-.6,D.p[1])*s;D.codo=[lerp(D.p[0]*.62,-1.36,bo),lerp(D.p[1]*.5-.1,-.32,bo),lerp(.25,.42,bo)];if(s<.98)D.codo=D.codo.map((x,j)=>lerp([-.32,-.10,.1][j],x,s));if(s<.98)I.codo=[lerp(.32,I.p[0]*.62,s),lerp(-.10,I.p[1]*.5,s),lerp(.1,.3,s)];
  const c=conVoz(caraEn(A?CV_A:CV_B,t),t);c.rubor=A?lerp(.55,1,ss(2.4,2.7,t)):.6;const se=A?ss(2.42,2.62,t):0;
  return {pos:[PV[0],PV[1]+y+br,PV[2]],r,yaw:A?.06+.05*Math.sin(t*2)+.16*entre(1.5,1.65,1.95,2.1,t)-.18*se:-.05+.06*Math.sin(t*2),lado:.018*Math.sin(t*3.1),estira:1+.22*Math.exp(-(((u-.10)/.10)**2))-.10*Math.exp(-(((u-.34)/.09)**2))+br*3,copete:[.25*Math.sin(t*5)*Math.exp(-Math.max(u,0)*1.4),0],copeteAlto:lerp(.08,1,ss(-.02,.16,u)),tiembla:te,sucia:0,agua:null,fin:5,mesa:PV[1],vaso:{...VASO,pos:PV,nivel:nivel(t,NIV)-.006*s},I,D,cara:c,velo:.46,une:.24+.75*Math.exp(-Math.max(u,0)*5.5)};}
/* u<0 = la mano ya viene */
export function manoChepe(t,V){const {PV}=V,A=t<C.inodoro,u=A?t:t-(T1+.36),ll=(q)=>lerp(.98,.24,ss(-.50,.10,q)),su=A?rebote(t-.13,7.5,6.5):0,x=lerp(ll(u),A?.655+.10*ss(1.0,2.0,t):.8,su),y=lerp(.235+.05*Math.sin((u+.5)*3),.47,su)+(su>.5?.006*Math.sin(t*23)*Math.exp(-(t-.3)*2.2):0),z=lerp(-.255,-.33,su);
  return {w:[PV[0]+x,PV[1]+y,PV[2]+z],susto:cl(su),cierra:ss(-.1,.09,u)*(A?1-ss(.13,.20,t):1)};}
export function camMesa(t,V){const {PV}=V,A=t<C.inodoro;
  if(A){const ab=1-rebote(t-.08,9,7),sac=.010*Math.exp(-Math.max(t-.12,0)*7)*Math.sin(t*90)*(t>.12?1:0),z=lerp(1.66,2.42,ab)+(.10*ss(.3,1.0,t)-.24*ss(1.0,2.8,t)),lat=cl((t-2.95)/.20)**2.6;return [PV[0]+.15-.03*t+.09*ab+sac,PV[1]+.60+.02*ab,PV[2]+z,PV[0]+.015+.125*ab+sac,PV[1]+.425-.045*ab+0.86*lat,PV[2],30,z*1.02-.10,24];}
  const u=t-C.vaso,z=lerp(2.05,1.74,ss(47.85,48.3,t))-.10*ss(48.9,49.1,t)+.62*ss(49.36,49.86,t);return [PV[0]-.10+.05*u,PV[1]+.66-.05*u*.4,PV[2]+z,PV[0]+.02+.07*ss(49.3,49.8,t),PV[1]+lerp(.33,.435,ss(47.8,48.2,t)),PV[2],30,z*1.02-.10,24];}

/* ---------- la taza ---------- */
export const esTaza=(t)=>(t>=C.taza&&t<C.tubo)||t>=C.bano;
const CT=[[3.7,{abre:1,boca:.5,sonrisa:.6,cejas:1.1}],[4.02,{sonrisa:.85,cejas:.8,mira:[0,.1]}],[4.54,{feliz:1,sonrisa:1,cejas:.9}],[4.98,{sonrisa:.8,boca:.2,cejas:.7}],[5.26,{sueno:.42,sonrisa:.15,cejas:.6,mira:[.75,.45]}],[5.94,{sueno:.30,sonrisa:.05,cejas:.4,mira:[-.55,.3]}],[6.42,{sonrisa:.35,cejas:.9,mira:[0,-.95],rubor:1}],[6.98,{sonrisa:.55,cejas:1.1,mira:[0,.1],rubor:1}],[7.16,{abre:1,boca:.72,sonrisa:.2,cejas:1.3}],
  [53.9,{cierra:1,boca:.25,sonrisa:-.2,cejas:.6}],[54.34,{abre:.5,boca:.06,sonrisa:-.1,cejas:.9,mira:[-.8,.1]}],[54.58,{abre:.7,boca:.06,sonrisa:-.35,cejas:1,mira:[.8,.1]}],[54.76,{abre:.9,boca:.10,sonrisa:-.75,cejas:1.2,mira:[0,.05]}],[55.48,{abre:1,sonrisa:-.85,cejas:1.25,mira:[0,.35]}],[56.30,{abre:1,boca:.80,sonrisa:.1,cejas:1.3}]];
const GI=[6.55,56.28];/* cuándo empieza a jalar el agua */
const jala=(t)=>{const g=GI[t>50?1:0];return Math.max(t-g,0);};
export const giro=(t)=>{const u=jala(t);return .9*(t>50?t-54:t-3.8)+3.2*u+11*u*u;};
export const remolino=(t)=>{const u=jala(t),B=t>50;return {k:lerp(B?.10*ss(56,56.3,t)+.05:.42,1,ss(0,.35,u)),giro:giro(t),baja:.052*ss(.45,.86,u)};};
export function claraTaza(t,TA){const B=t>50,u=jala(t),q=ss(.30,.78,u),tr=ss(.55,.745,u),cae=B?t-54.12:1,g=Math.PI/2+.30*Math.sin(t*1.2)-(2.4*u+13*u*u),ra=lerp(.046,.008,q)*(1-tr),k=remolino(t),alt=B&&cae<0?.30*(-cae/.12):B?.014*Math.exp(-cae*6)*Math.sin(cae*22):0,rr=lerp(.034,.022,q)*(1-tr),y=Math.max(TA[1]+.017-.030*q*k.k-k.baja*.9+alt+.0022*Math.sin(t*3.1),TA[1]-.034+1.25*rr),w=B&&cae<0?1:0;
  const L=B?[[53,{I:[1.18,1.05,.3],D:[-1.18,1.05,.3]}],[54.20,{I:[1.35,-.2,.6],D:[-1.35,-.2,.6]}],[54.72,{I:[.42,-.40,1.02],D:[-.42,-.40,1.02]}],[55.44,{I:[1.35,-.05,.80],D:[-1.35,-.05,.80]}],[56.30,{I:[1.2,1.05,.3],D:[-1.2,1.05,.3]}]]:[[3,{I:[1.3,.8,.3],D:[-1.3,.8,.3]}],[4.0,{I:[1.52,.72,.40],D:[-1.25,-.25,.55]}],[4.98,{I:[1.25,-.30,.55],D:[-1.0,-.50,.40]}],[6.40,{I:[1.42,.05,.85],D:[-1.42,.05,.85]}],[7.10,{I:[1.2,1.05,.3],D:[-1.2,1.05,.3]}]];
  let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const b=L[i][1],a=i?L[i-1][1]:b,e=ss(0,.16,t-L[i][0]),M=(n)=>({p:b[n].map((x,j)=>lerp(a[n][j],x,e))}),I=M('I'),D=M('D');if(!B&&t>4&&t<5)I.p[1]+=.22*Math.sin(t*15);if(u>.2||w){I.p[1]+=.18*Math.sin(t*19);D.p[1]+=.18*Math.sin(t*19+2);}
  const c=conVoz(caraEn(CT,t),t);if(t<8&&t>6.4)c.rubor=1;return {pos:[TA[0]+Math.cos(g)*ra*.95,y,TA[2]+Math.sin(g)*ra*1.12],r:Math.max(rr,.0004),oculta:tr>.97,yaw:.10*Math.sin(t*1.7)+.5*q*Math.sin(g),incl:-1.02,lado:.09*Math.sin(t*1.9)+.5*ss(.1,.5,u)*Math.sin(g),estira:1+(w?.25:0)+(B?-.22*Math.exp(-(((cae-.03)/.05)**2)):0),copete:[.18*Math.sin(t*2.2)+.6*ss(.1,.5,u)*Math.sin(g),.2*Math.cos(g)],tiembla:B&&t>54.7&&t<56.2?.30:lerp(.22,.55,ss(0,.3,u)),sucia:1,agua:null,fin:.10,I,D,cara:c,velo:.42};}
export function camTaza(t,TA){const B=t>50,u=jala(t),c=claraTaza(t-.05,TA).pos,k=B?1:ss(3.86,4.55,t),de=ss(.36,.86,u)**1.5,acerca=B?.030*ss(54.8,55.9,t):.022*ss(5.2,6.4,t);
  const p0=[TA[0]-.06,TA[1]+.80,TA[2]+.37],p1=[TA[0]+.012*Math.sin(t*.8),TA[1]+.418-acerca,TA[2]+.196-acerca*.35],p2=[TA[0],TA[1]+.062,TA[2]+.022],m0=[TA[0],TA[1],TA[2]+.016],m1=[lerp(TA[0],c[0],.45),TA[1]+.012,lerp(TA[2],c[2],.40)-.012],m2=[TA[0],TA[1]-.02,TA[2]+.004],M=(a,b,q)=>a.map((x,i)=>lerp(x,b[i],q));const p=M(M(p0,p1,k),p2,de),m=M(M(m0,m1,k),m2,de),d=Math.hypot(p[0]-m[0],p[1]-m[1],p[2]-m[2]);
  return [...p,...m,lerp(lerp(35,33,k),46,de),Math.max(d-.02,.10),lerp(9,5,de)];}
