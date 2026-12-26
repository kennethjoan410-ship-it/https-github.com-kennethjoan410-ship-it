/* Cuánto lleva girando el cigüeñal en cada segundo del video. Lo usan el dibujo (principal.js) y el sonido (sonido/motor.py), para que cada explosión se vea y se oiga junta.
   La música va a 149 pulsos por minuto (B segundos cada pulso) y los cambios de toma caen en el pulso. */
export const B=60/149;
export const C={b:2.45,c:3.92,d:3.92+12*B,e:3.92+16*B,f:3.92+22*B};/* cambios de toma: 3.920 · 8.752 · 10.363 · 12.779 */
/* [segundo, grado]; entre punto y punto va suave */
export function curva(P){const n=P.length,m=P.map((p,i)=>{const a=i?(p[1]-P[i-1][1])/(p[0]-P[i-1][0]):null,b=i<n-1?(P[i+1][1]-p[1])/(P[i+1][0]-p[0]):null;return a===null?b:b===null?a:a*b<=0?0:2*a*b/(a+b);});return (t)=>{if(t<=P[0][0])return P[0][1]+(t-P[0][0])*m[0];if(t>=P[n-1][0])return P[n-1][1]+(t-P[n-1][0])*m[n-1];let i=0;while(t>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],u=(t-P[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*m[i+1];};}
const fA=curva([[0,-2880],[1.3,-1620],[2.0,-1130],[2.6,-930],[3.3,-800],[3.92,-690]]);
const fC=curva([[C.c,-64],[4.55,-32],[4.90,-25],[5.30,-17],[5.95,-11],[6.28,-6],[6.39,8],[6.75,30],[7.25,46],[7.90,92],[8.50,150],[C.d,170]]);
const fE=curva([[C.e,0],[11.0,380],[11.7,1190],[C.f,2560]]);
/* en la toma D cada explosión cae en media nota: 90° cada medio pulso */
export const fi=(t)=>t<C.c?fA(t)+7200:t<C.d?fC(t)+720:t<C.e?(t-C.d)/(C.e-C.d)*720+720:t<C.f?fE(t)+720:(t-C.f)*1000;
