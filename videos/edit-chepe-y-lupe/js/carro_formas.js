/* Las formas del carro de Don Chepe (diseño propio, sin marca): cuña baja, llantas grandes y alerón.
   Todo son "campos de distancia" como los personajes. x = ancho, y = alto, z = hacia adelante. Mide 2.16 de largo. */
import {cl,lerp,ss,smin,smax,elipsoide,caja,capsula} from '../../../personajes/v2/sdf.js';
export const RUEDA={r:0.206,y:0.206,del:0.690,tras:-0.645,xd:0.408,xt:0.420};
/* distancia a un polígono con signo */
export function poli(px,py,V){let d=1e9,s=1;const n=V.length;for(let i=0,j=n-1;i<n;j=i++){const ex=V[j][0]-V[i][0],ey=V[j][1]-V[i][1],wx=px-V[i][0],wy=py-V[i][1];const h=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*h,by=wy-ey*h;d=Math.min(d,bx*bx+by*by);
    const c1=py>=V[i][1],c2=py<V[j][1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;}return s*Math.sqrt(d);}
const tabla=(T)=>(z)=>{if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const k=(z-T[i-1][0])/(T[i][0]-T[i-1][0]);const p0=T[Math.max(i-2,0)],p1=T[i-1],p2=T[i],p3=T[Math.min(i+1,T.length-1)],dx=p2[0]-p1[0];const m1=(p2[1]-p0[1])/Math.max(p2[0]-p0[0],1e-6)*dx,m2=(p3[1]-p1[1])/Math.max(p3[0]-p1[0],1e-6)*dx;const k2=k*k,k3=k2*k;return (2*k3-3*k2+1)*p1[1]+(k3-2*k2+k)*m1+(-2*k3+3*k2)*p2[1]+(k3-k2)*m2;}return T[T.length-1][1];};
const PC=[[1.00,0.100],[1.075,0.165],[1.072,0.232],[0.92,0.326],[0.46,0.424],[0.08,0.462],[-0.45,0.486],[-0.86,0.506],[-1.00,0.496],[-1.045,0.425],[-1.010,0.225],[-0.93,0.115],[-0.80,0.088],[0.90,0.084]];
const PG=[[0.56,0.370],[0.06,0.640],[-0.08,0.672],[-0.30,0.668],[-0.94,0.494],[-0.94,0.370]];
const ANCHO=tabla([[-1.05,0.400],[-0.98,0.448],[-0.86,0.478],[-0.64,0.488],[-0.30,0.462],[0.05,0.448],[0.40,0.456],[0.70,0.470],[0.88,0.446],[1.00,0.388],[1.08,0.285]]);
const arco=(y,z)=>Math.min(Math.hypot(z-RUEDA.del,y-RUEDA.y),Math.hypot(z-RUEDA.tras,y-RUEDA.y));
function lamina(x,y,z){/* la carrocería antes de los recortes */
  const a=Math.abs(x),rd=Math.hypot(z-RUEDA.del,y-RUEDA.y),rt=Math.hypot(z-RUEDA.tras,y-RUEDA.y);let w=ANCHO(z)*(1-0.13*ss(0.33,0.53,y))*(1-0.05*ss(0.20,0.08,y));
  w-=0.026*Math.exp(-(((y-0.262)/0.055)**2))*ss(0.42,0.18,Math.abs(z-0.05));/* cintura */
  w-=0.062*ss(-0.02,-0.36,z)*ss(-0.425,-0.375,z)*ss(0.075,0.045,Math.abs(y-0.300-0.10*(-0.36-z)));/* toma de aire del costado: se hunde poco a poco hacia atrás */
  const lado=(a-w)*0.93,perfil=poli(z,y,PC)-0.012;let d=smax(lado,perfil,0.058);
  /* salpicaderas: un lomo redondo encima de cada llanta */
  const salp=(r,c,g,R)=>{const q=Math.hypot(Math.max(Math.abs(a-c)-g,0),Math.max(r-R,0))+Math.min(Math.max(Math.abs(a-c)-g,r-R),0);return q-0.030;};
  d=smin(d,smax(salp(rd,0.392,0.066,0.229),0.10-y,0.02),0.075);return smin(d,smax(salp(rt,0.405,0.070,0.232),0.10-y,0.02),0.075);}
export function casco(x,y,z){const a=Math.abs(x),r=arco(y,z);let d=lamina(x,y,z);
  /* quiebres del capó: dos filos que corren hacia la nariz */
  if(y>0.2&&z>0.35){const l=a-(0.120+0.110*ss(1.02,0.42,z));d-=0.0070*Math.exp(-((l/0.018)**2))*ss(0.35,0.50,z);d+=0.009*ss(0.0,-0.08,l)*ss(0.45,0.62,z)*ss(1.05,0.95,z);}
  /* bocas de aire de adelante y panel de atrás */
  if(z>0.80)d=smax(d,-Math.max(poli(a,y,[[0.120,0.118],[0.150,0.205],[0.372,0.205],[0.398,0.150],[0.385,0.118]]),0.94-z),0.012);
  if(z<-0.8)d=smax(d,-caja(x,y,z,0,0.368,-1.075,0.372,0.050,0.050,0.012),0.010);
  /* huecos de las llantas */
  const hueco=Math.max(r-0.226,0.235-a,a<0.352?lamina(x,y,z)+0.017:-1);return smax(d,-hueco,0.009);}
const gw=(y,z)=>lerp(0.412,0.268,cl((y-0.42)/0.25))*(1-0.16*ss(-0.10,-0.95,z))*(1-0.05*ss(0.10,0.55,z));
const cab=(x,y,z,o)=>smax((Math.abs(x)-gw(y,z)-o)*0.88,poli(z,y,PG)-0.010-o,0.050);
export const vidrio=(x,y,z)=>Math.max(cab(x,y,z,-0.007),0.385-y);
/* ventanas: lo que se le quita al cascarón para que se vea el vidrio */
const VL=[[0.335,0.455],[0.030,0.612],[-0.115,0.634],[-0.300,0.622],[-0.470,0.512],[-0.420,0.478]];
export function techo(x,y,z){const a=Math.abs(x);let d=cab(x,y,z,0);
  const lado=Math.max(poli(z,y,VL)-0.004,0.20-a);d=smax(d,-lado,0.008);
  /* parabrisas y vidrio de atrás, vistos de frente */
  const t=cl((y-0.42)/0.25),wp=lerp(0.338,0.232,t);d=smax(d,-Math.max(a-wp,0.448-y,y-0.630,0.02-z),0.010);
  const wr=lerp(0.255,0.200,t);d=smax(d,-Math.max(a-wr,0.500-y,y-0.632,z+0.30),0.010);
  d=Math.max(d,-(cab(x,y,z,0)+0.022));return Math.max(d,0.40-y);}
/* rejas negras del motor sobre el vidrio de atrás */
export function persiana(x,y,z){let d=9;for(let i=0;i<5;i++){const z0=-0.38-i*0.105,y0=0.668-(-0.30-z0)*0.272+0.012;d=Math.min(d,caja(x,y-y0+(z-z0)*0.05,z-z0,0,0,0,0.205-i*0.010,0.0045,0.036,0.004));}return d;}
export function plastico(x,y,z){const a=Math.abs(x);
  let d=smax(caja(x,y,z,0,0.0790,0.92,0.44,0.0090,0.20,0.008),(Math.hypot(a*0.62,z-0.66)-0.475),0.010);/* labio */
  d=smax(d,0.70-z,0.01);
  d=Math.min(d,caja(a,y,z,0.452,0.082,0.03,0.028,0.012,0.435,0.010));/* faldón */
  let q=caja(x,y,z,0,0.110,-0.965,0.36,0.030,0.090,0.012);/* difusor con aletas */
  for(const f of [0.07,0.17,0.27])q=smin(q,caja(a,y,z,f,0.098,-0.985,0.006,0.042,0.110,0.004),0.006);d=Math.min(d,q);
  /* alerón */
  const an=(z+0.965)*0.16;let w=caja(x,y-an,z,0,0.622+0.030*0,-0.965,0.455,0.0085,0.080,0.008);w=smin(w,caja(a,y-an,z,0.452,0.612,-0.965,0.0075,0.036,0.092,0.006),0.006);w=smin(w,Math.max(caja(a,y,z,0.235,0.555,-0.935,0.0085,0.075,0.045,0.006)),0.008);return Math.min(d,w);}
export const espejo=(x,y,z)=>{const a=Math.abs(x);let d=elipsoide(a,y,z,0.475,0.512,0.250,0.046,0.024,0.030);d=smax(d,-(z-0.232),0.006);return smin(d,capsula(a,y,z,0.400,0.462,0.240,0.462,0.505,0.250,0.0085,0.0075),0.010);};
/* faros y calaveras: se pegan a la carrocería como una calcomanía gruesa */
const barra=(px,py,ax,ay,bx,by,g)=>{const ux=bx-ax,uy=by-ay,h=cl(((px-ax)*ux+(py-ay)*uy)/(ux*ux+uy*uy));return Math.hypot(px-ax-ux*h,py-ay-uy*h)-g;};
const pegada=(x,y,z,forma,alto)=>smax(Math.abs(lamina(x,y,z))-alto,forma,0.003);
export const mica=(x,y,z)=>{const a=Math.abs(x);return Math.max(pegada(x,y,z,poli(a,y,[[0.222,0.262],[0.420,0.330],[0.428,0.300],[0.375,0.262],[0.235,0.238]]),0.0035),0.5-z);};
export const led=(x,y,z)=>{const a=Math.abs(x);return Math.max(pegada(x,y,z,Math.min(barra(a,y,0.240,0.2585,0.405,0.3130,0.0062),barra(a,y,0.258,0.2430,0.372,0.2715,0.0042)),0.0070),0.5-z);};
export const calavera=(x,y,z)=>{const a=Math.abs(x);const f=Math.min(barra(a,y,0,0.4415,0.385,0.4415,0.0058),Math.max(barra(a,y,0.300,0.4415,0.385,0.4415,0.0125)));return Math.max(smax(Math.abs(z+1.036)-0.011,f,0.003));};
/* rin de rayos: 10 rayos dobles; el eje de la llanta va en x (hacia afuera = +x) */
export function rin(x,y,z){const r=Math.hypot(y,z),n=10,p=Math.PI*2/n;let an=Math.atan2(z,y);an-=Math.round(an/p)*p;const u=r*Math.cos(an),v=Math.abs(r*Math.sin(an));
  const hondo=0.050-0.052*Math.pow(cl((0.150-r)/0.118),1.2);const cen=lerp(0.0060,0.0190,cl((r-0.03)/0.11));let d=Math.max(Math.abs(v-cen)-lerp(0.0048,0.0066,cl(r/0.15)),Math.abs(x-hondo)-0.0105,0.030-u,u-0.150);
  d=smin(d,Math.max(r-0.040,Math.abs(x-0.010)-0.016),0.012);/* maza */
  d=smin(d,Math.max(Math.abs(r-0.1485)-0.0075,Math.abs(x-0.040)-0.028),0.010);/* aro */
  d=smax(d,-(Math.max(r-0.016,0.018-x)),0.004);return d;}
export const PIEZAS={casco:[casco,[-0.56,0.05,-1.10],[0.56,0.57,1.13],0.0066,1],techo:[techo,[-0.46,0.38,-1.0],[0.46,0.71,0.62],0.0064,1],vidrio:[vidrio,[-0.46,0.37,-1.0],[0.46,0.70,0.62],0.0100,1],persiana:[persiana,[-0.24,0.44,-0.90],[0.24,0.68,-0.32],0.0045,0],
  plastico:[plastico,[-0.50,0.05,-1.12],[0.50,0.69,1.16],0.0062,0],espejo:[espejo,[-0.54,0.44,0.20],[0.54,0.55,0.30],0.0046,0],mica:[mica,[-0.46,0.22,0.70],[0.46,0.35,1.10],0.0036,0],led:[led,[-0.44,0.225,0.74],[0.44,0.33,1.10],0.0028,0],calavera:[calavera,[-0.42,0.42,-1.055],[0.42,0.463,-1.015],0.0030,0],rin:[rin,[-0.055,-0.162,-0.162],[0.075,0.162,0.162],0.0030,0]};
