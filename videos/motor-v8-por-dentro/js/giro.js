/* Cuánto lleva girando el cigüeñal (en grados) en cada segundo del video. Lo usan el dibujo (principal.js) y el sonido (sonido/motor.py), para que cada explosión se vea y se oiga junta.
   El motor va SIEMPRE a las mismas vueltas por minuto; lo que cambia es la velocidad del tiempo: normal (VR grados por segundo) o cámara lenta.
   φ = 0 → explota el cilindro 1; cada 90° explota el siguiente: 1-8-4-3-6-5-7-2. */
import {S,P,W,WE,FIN,B,RPM,DUR,TMETA} from './guion.js';
export {B};export const VR=RPM*6;/* grados por segundo a tiempo normal */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
/* [segundo, valor]; entre punto y punto va suave */
export function curva(P){const n=P.length,m=P.map((p,i)=>{const a=i?(p[1]-P[i-1][1])/(p[0]-P[i-1][0]):null,b=i<n-1?(P[i+1][1]-p[1])/(P[i+1][0]-p[0]):null;return a===null?b:b===null?a:a*b<=0?0:2*a*b/(a+b);});return (t)=>{if(t<=P[0][0])return P[0][1]+(t-P[0][0])*m[0];if(t>=P[n-1][0])return P[n-1][1]+(t-P[n-1][0])*m[n-1];let i=0;while(t>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],u=(t-P[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*m[i+1];};}
/* giro con velocidad que cambia: v(t) grados por segundo, sumada milésima por milésima desde t0 */
const suma=(t0,t1,f0,v)=>{const n=Math.ceil((t1-t0)*1000)+2,L=new Float64Array(n+1);L[0]=f0;for(let i=1;i<=n;i++)L[i]=L[i-1]+v(t0+(i-.5)/1000)*.001;return (t)=>{const x=cl((t-t0)*1000,0,n-1e-6),i=Math.floor(x);return L[i]+(L[i+1]-L[i])*(x-i);};};
const entre=(a,b,k)=>Math.exp(Math.log(a)*(1-k)+Math.log(b)*k),VB=90/B;/* VB: una explosión por pulso */
const G={};
G.gancho=(t)=>VR*t;
/* el tiempo se va frenando mientras el metal se vuelve vidrio */
G.dentro=suma(S.dentro,FIN('dentro'),0,t=>entre(VR,115,ss(S.dentro+.10,S.dentro+1.50,t)));
G.ocho=(t)=>300+115*(t-S.ocho);
G.uve=(t)=>720+115*(t-W('T2',11)+.02);/* el cilindro 1 explota justo cuando cae el letrero «V8» */
/* cilindro 1: chispa en «chispa», explota en «explota» y baja con «empuja el pistón» */
{const w=W('D2',0),c=curva([[S.chispa-.1,-64],[w+.55,-32],[W('D2',4)-.02,-26],[w+1.30,-17],[w+1.95,-11],[W('D2',7)-.05,-6],[W('D2',7)+.06,8],[w+2.75,30],[w+3.25,46],[W('D2',11),92],[w+4.45,150],[FIN('chispa')+.1,178]]);G.chispa=(t)=>c(t)+720;}
/* «así gira el cigüeñal» en cámara lenta y «¡más de tres mil vueltas…!» a tiempo normal */
{const a=W('D3',4)-.10,b=W('D3',7)+.05;G.ciguenal=suma(S.ciguenal,FIN('ciguenal'),720,t=>entre(300,VR,ss(a,b,t)));}
/* cilindro 3 (su ciclo va 270° atrás del 1): los cuatro pasos, uno cada dos pulsos */
{const c=curva([[S.pasos-.1,262],[P('pasos',5.2),347],[P('pasos',6),360]]);G.pasos=(t)=>270+(t<P('pasos',6)?c(t):360+VB*(t-P('pasos',6)));}
G.juntos=(t)=>300;
/* una explosión por pulso, en su orden */
{const c=curva([[S.turnos-.1,-82],[P('turnos',3.4),-20],[P('turnos',4),0]]);G.turnos=(t)=>1440+(t<P('turnos',4)?c(t):VB*(t-P('turnos',4)));}
/* una vuelta completa = cuatro explosiones; después, a tiempo normal */
{const a=P('vuelta',3.35),b=W('T6',5)+.25;G.vuelta=suma(S.vuelta,FIN('vuelta'),720,t=>entre(VB,VR,ss(a,b,t)));}
G.porque=(t)=>200+150*(t-S.porque);
G.aceite=(t)=>330+105*(t-S.aceite);
G.agua=(t)=>60+230*(t-S.agua);
/* cilindro 3 otra vez: explota en «explosión», la llama aguanta… y el elefante empuja */
{const x=W('T8',4),y=W('T8',7),z=FIN('elefante'),c=curva([[S.elefante-.1,-58],[W('T8',2),-30],[x-.06,-7],[x+.05,6],[x+.50,17],[y-.05,24],[y+.12,34],[y+.55,72],[y+1.05,128],[z+.1,168]]);G.elefante=(t)=>720+270+c(t);}
/* llega a 11,000 y lo apagan: se va frenando solo */
{const f=suma(S.remate,FIN('remate'),0,t=>t<TMETA?VR:VR*Math.max(1-(t-TMETA)/.95,0)**1.6);G.remate=(t)=>f(t);}
G.armar=(t)=>{const a=FIN('armar')-.42;return t<a?0:suma2(t-a);};const suma2=(u)=>VR*u*ss(0,.4,u)*.5;
const K=Object.keys(S);
export const fi=(t)=>{let k=K[0];for(const e of K)if(t>=S[e])k=e;return G[k](t);};
/* velocidad del tiempo: 1 = normal, casi 0 = cámara lenta */
export const ritmo=(t)=>{const h=.002;let k=K[0];for(const e of K)if(t>=S[e])k=e;return (G[k](t+h)-G[k](t-h))/(2*h)/VR;};
