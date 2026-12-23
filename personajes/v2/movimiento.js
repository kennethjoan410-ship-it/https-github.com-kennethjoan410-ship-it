/* Movimiento con peso: cada parte del cuerpo es un resorte amortiguado con su propia velocidad.
   Se escribe una lista de poses [[segundo, {pose}], …] y aquí se calcula cualquier instante t sin depender del cuadro anterior
   (así se puede exportar por pedazos). La cadera arranca primero, luego el pecho, la cabeza, los brazos y al final los dedos: eso es lo que los hace ver sueltos. */
import {cl,lerp,ss,azar} from './sdf.js';
import {MANOS} from './manos.js';
import {REPOSO} from './personaje.js';

/* [frecuencia (rad/s), amortiguación, retraso (s)] según el canal */
const RESORTES=[[/^cad/,7.2,0.80,0],[/^(pos|yaw)/,6.2,0.86,0],[/^aire/,6.0,0.9,0],[/^pecho/,8.6,0.70,0.035],[/^hombros/,9.5,0.66,0.03],[/^cab/,10.5,0.66,0.055],[/^pie/,11,0.85,0],
  [/^mano[ID]\.p\.0/,10.2,0.62,0.05],[/^mano[ID]\.p\.1/,11.8,0.60,0.035],[/^mano[ID]\.p\.2/,9.4,0.64,0.06],[/^mano[ID]\.codo/,8,0.72,0.04],[/^mano[ID]\.[dn]\./,9.8,0.56,0.095],[/^mano[ID]\.(cabeza|mundo)/,11,0.86,0.03],[/^mano[ID]\.dedos/,14,0.66,0.11],
  [/^cara\.mira/,34,0.95,-0.09],[/^cara\.ojos/,20,0.85,-0.02],[/^cara\.(boca|trompa|ancho|sup|inf)/,17,0.86,0],[/^cara/,15,0.74,0.01],[/./,9,0.75,0]];
const resorte=(k)=>RESORTES.find(r=>r[0].test(k));
function paso(tau,w,z){if(tau<=0)return 0;const wd=w*Math.sqrt(Math.max(1-z*z,1e-4)),e=Math.exp(-z*w*tau);return 1-e*(Math.cos(wd*tau)+(z*w/wd)*Math.sin(wd*tau));}
function aplana(o,pre,out){for(const k in o){const v=o[k];if(v===null||v===undefined)continue;const p=pre?pre+'.'+k:k;if(typeof v==='number')out[p]=v;else if(typeof v==='string')out[p]=v;else if(typeof v==='object')aplana(v,p,out);}return out;}
function pon(o,ruta,v){let q=o;for(let i=0;i<ruta.length-1;i++){const k=ruta[i];if(q[k]===undefined)q[k]=isNaN(+ruta[i+1])?{}:[];q=q[k];}q[ruta[ruta.length-1]]=v;}

export const BASE={pos:[0,0,0],yaw:0,aire:0,sienta:0,cad:{x:0,y:0,z:0,incl:0,giro:0,lado:0},pecho:{incl:0,giro:0,lado:0},cab:{incl:0,giro:0,lado:0,y:0},hombros:[0,0],manoI:{...REPOSO,cabeza:{w:0,p:[0.2,0,0.2],d:[0,1,0],n:[-1,0,0]}},manoD:{...REPOSO,cabeza:{w:0,p:[0.2,0,0.2],d:[0,1,0],n:[-1,0,0]}},
  cara:{boca:0,sonrisa:0.25,ancho:0,trompa:0,sup:0,inf:0,cejas:0.1,cejaL:0,cejaR:0,enojo:0,cachetes:0,inflar:0,nariz:0,lado:0,lengua:0,lenguaAtras:0,campanilla:0,mira:[0,0],ojos:{cierra:0,cierraI:0,cierraD:0,abre:0,sonrie:0,sueno:0,ladeo:0}}};

/* claves: [[t, pose parcial], …]. Lo que una pose no menciona se queda como estaba. 'vel' acelera o frena todo. */
export class Actuacion{
  constructor(claves,{base=BASE,vel=1}={}){this.c={};const b=aplana(base,'',{});for(const k in b){const r=resorte(k);this.c[k]={x0:b[k],d:[],w:r[1]*vel,z:r[2],lag:r[3]/vel,u:b[k],ruta:k.split('.')};}
    for(const [t,p,o] of [...claves].sort((a,b)=>a[0]-b[0])){const f=aplana(p,'',{});for(const k in f){let c=this.c[k];if(!c){const r=resorte(k);c=this.c[k]={x0:0,d:[],w:r[1]*vel,z:r[2],lag:r[3]/vel,u:0,ruta:k.split('.')};}const dif=f[k]-c.u;if(Math.abs(dif)<1e-9)continue;c.d.push([t+c.lag,dif,o?.w?o.w*c.w:c.w,o?.z??c.z]);c.u=f[k];}}
    this.L=Object.values(this.c);}
  valor(k,t){const c=this.c[k];if(!c)return 0;let v=c.x0;for(const d of c.d)if(t>d[0])v+=d[1]*paso(t-d[0],d[2],d[3]);return v;}
  en(t){const o={};for(const c of this.L){let v=c.x0;for(const d of c.d)if(t>d[0])v+=d[1]*paso(t-d[0],d[2],d[3]);pon(o,c.ruta,v);}return o;}}

/* ondas lentas que nunca se repiten igual: respirar, mecerse, manos vivas */
export const vaiven=(t,s,f=1)=>0.55*Math.sin(t*f*1.31+s*1.7)+0.30*Math.sin(t*f*2.17+s*3.1+0.6)+0.15*Math.sin(t*f*3.71+s*5.3);
/* parpadeos: cada persona a su ritmo; devuelve 0..1 */
export function parpadeo(t,s,extra=[]){let b=0;const ver=(t0)=>{const u=t-t0;if(u>0&&u<0.24)b=Math.max(b,u<0.075?ss(0,0.075,u):1-ss(0.10,0.24,u));};let q=azar(s)*1.5+0.6;for(let i=0;q<t+0.3&&i<200;i++){ver(q);if(azar(s+i*3.3)>0.78)ver(q+0.30);q+=1.9+2.8*azar(s*7.1+i*1.7);}for(const e of extra)ver(e);return b;}

/* ---------- boca que habla: cada letra tiene su forma ---------- */
const FORMA={a:[0.44,0.10,0,0.10],e:[0.26,0.55,0,0.10],i:[0.13,0.75,0,0.05],o:[0.34,-0.55,0.55,0],u:[0.17,-0.70,0.85,0],// [boca, ancho, trompa, sup]
  m:[-0.02,0,0.10,0],b:[-0.02,0,0.10,0],p:[-0.02,0,0.10,0],f:[0.06,0.20,0,0.35],v:[0.05,0.10,0.05,0.2],l:[0.20,0.20,0,0.1],n:[0.12,0.20,0,0.05],r:[0.16,0.10,0.10,0.05],s:[0.07,0.55,0,0.30],z:[0.07,0.55,0,0.30],c:[0.12,0.30,0,0.15],t:[0.09,0.35,0,0.15],d:[0.13,0.25,0,0.10],g:[0.17,0.10,0,0],q:[0.15,0,0.30,0],j:[0.20,0.10,0,0.05],y:[0.11,0.50,0,0.1],h:[0.10,0,0,0],x:[0.09,0.4,0,0.2],k:[0.15,0.2,0,0],'ñ':[0.10,0.5,0,0.05],w:[0.15,-0.6,0.7,0]};
const limpia=(w)=>w.toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0304-\u036f]/g,'').replace(/n\u0303/g,'ñ').replace(/[^a-zñ]/g,'').replace(/ch/g,'y').replace(/ll/g,'y').replace(/qu(?=[ei])/g,'k').replace(/gu(?=[ei])/g,'g').replace(/h/g,'');
export function hablar(palabras){// palabras: [[texto, t0, t1], …] de un solo personaje → función t → {boca,ancho,trompa,sup,lengua,habla}
  const S=[];for(const [w,a,b] of palabras){const L=[...limpia(w)];if(!L.length)continue;const pes=L.map(c=>'aeiou'.includes(c)?1.75:1);const T=pes.reduce((x,y)=>x+y,0);let q=a;L.forEach((c,i)=>{const d=(b-a)*pes[i]/T;S.push({a:q,b:q+d,f:FORMA[c]||FORMA.e,l:'ltdn'.includes(c)?0.55:0,cierra:'mbp'.includes(c),v:'aeiou'.includes(c)});q+=d;});}
  const AN=0.042;const erf=(x)=>Math.tanh(1.2*x);
  return (t,fuerza=1)=>{let o=[0,0,0,0],l=0,h=0,ci=0;for(const s of S){if(s.b<t-0.22||s.a>t+0.22)continue;const w=0.5*(erf((t+0.03-s.a)/AN)-erf((t+0.03-s.b)/AN));if(w<=0.001)continue;for(let i=0;i<4;i++)o[i]+=s.f[i]*w;l+=s.l*w;h+=w;if(s.cierra)ci+=w;}
    return {boca:Math.max(0,o[0]*lerp(0.72,1.25,fuerza)*(1-0.55*cl(ci))),ancho:o[1],trompa:Math.max(o[2],0),sup:o[3],lengua:l,habla:cl(h)};};}

/* suma lo que dice la boca a la expresión que ya trae la pose */
export function ponerHabla(p,h,{sonrisa=0.5}={}){const c=p.cara,k=h.habla;c.boca=Math.max(c.boca,lerp(c.boca,h.boca,k));c.ancho+=h.ancho*0.8*k;c.trompa=Math.max(c.trompa,h.trompa*0.85*k);c.sup+=h.sup*k;c.lengua+=h.lengua*k;c.sonrisa*=lerp(1,sonrisa+0.35,k);return p;}

/* cosas que cuelgan (cola de caballo, cordones): van detrás de la cabeza. giro(t) devuelve [cabeceo, giro, ladeo] totales en radianes */
export function colgante(giro,t,{f=7.5,z=0.28,n=26,dt=0.03}={}){// respuesta de un péndulo amortiguado a la aceleración de la cabeza
  const g=[];for(let i=0;i<=n+1;i++)g.push(giro(t-i*dt));const o=[0,0,0],wd=f*Math.sqrt(1-z*z);for(let i=0;i<n;i++){const s=(i+0.5)*dt,h=Math.exp(-z*f*s)*Math.cos(wd*s);for(let q=0;q<3;q++)o[q]-=(g[i][q]-g[i+1][q])*h;}return o;}

/* un bostezo completo entre t0 y t0+dur: devuelve cuánto lleva cada cosa (0..1) */
export function bostezo(t,t0,dur=3.2){const u=(t-t0)/dur,o={boca:0,ojos:0,nariz:0,cejas:0,atras:0,aire:0,brazos:0,tiembla:0,saborea:0,u};if(u<=0||u>=1.12)return o;
  const abre=ss(0.02,0.40,u),cierra=1-ss(0.63,0.86,u);o.boca=Math.pow(abre,1.15)*cierra;o.ojos=ss(0.10,0.34,u)*(1-ss(0.80,0.93,u));o.nariz=ss(0.0,0.16,u)*(1-ss(0.5,0.75,u));o.cejas=ss(0.12,0.40,u)*(1-ss(0.70,0.90,u));o.atras=ss(0.04,0.45,u)*(1-ss(0.62,0.90,u));
  o.aire=ss(0.0,0.42,u)*(1-ss(0.60,0.92,u));o.brazos=ss(0.10,0.46,u)*(1-ss(0.70,1.0,u));o.tiembla=ss(0.36,0.46,u)*(1-ss(0.62,0.74,u))*Math.sin(t*41)*(0.6+0.4*Math.sin(t*17));
  o.saborea=(Math.exp(-Math.pow((u-0.925)/0.022,2))+0.8*Math.exp(-Math.pow((u-1.005)/0.022,2)));return o;}
export function ponerBostezo(p,b,{fuerza=1,tapa=0}={}){const c=p.cara,o=c.ojos;const q=1-0.9*b.boca;c.boca=Math.max(c.boca*q,b.boca*fuerza*(1+0.025*b.tiembla))+0.10*b.saborea;c.sonrisa*=1-0.95*Math.max(b.boca,b.ojos*0.5);c.trompa+=0.30*b.saborea+0.25*ss(0,0.25,b.boca)*(1-ss(0.25,0.7,b.boca));c.ancho=c.ancho*q+0.50*b.boca*fuerza;c.nariz=Math.max(c.nariz,0.75*b.nariz);
  o.cierra=Math.max(o.cierra,b.ojos);o.abre*=1-b.ojos;c.cejas=lerp(c.cejas,0.95*fuerza,b.cejas);c.enojo*=1-b.cejas;p.aire=Math.max(p.aire,b.aire*fuerza);p.pecho.incl-=0.17*b.atras*fuerza;p.cab.incl-=0.20*b.atras*fuerza;p.cad.incl-=0.04*b.atras*fuerza;p.hombros[0]+=0.45*b.aire*fuerza;p.hombros[1]+=0.45*b.aire*fuerza;c.lenguaAtras=Math.max(c.lenguaAtras,0.8*b.boca);c.campanilla+=0.10*b.tiembla;c.cachetes+=0.5*b.ojos*(1-b.boca*0.4);return p;}
