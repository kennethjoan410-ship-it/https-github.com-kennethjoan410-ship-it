/* Cómo se mueve Clara: un camino con puntos y tiempos, y de ahí salen solos la inclinación, el estirón, el copete y los brazos que se quedan atrás.
   Todo se calcula para cualquier instante t. */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
/* camino suave que pasa por [t,x,y,z,…]; antes y después se queda quieto en la orilla */
export function camino(K){const n=K.length,D=K[0].length-1,m=[];for(let i=0;i<n;i++){const a=K[Math.max(0,i-1)],b=K[Math.min(n-1,i+1)],h=b[0]-a[0]||1;m.push(Array.from({length:D},(_,k)=>(i===0||i===n-1)?0:(b[k+1]-a[k+1])/h));}
  return (t)=>{if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,u2=u*u,u3=u2*u;return Array.from({length:D},(_,k)=>(2*u3-3*u2+1)*K[i][k+1]+(u3-2*u2+u)*h*m[i][k]+(-2*u3+3*u2)*K[i+1][k+1]+(u3-u2)*h*m[i+1][k]);};}
export const rebote=(u,f=9,a=5)=>u<=0?0:1-Math.exp(-a*u)*Math.cos(f*u);/* llega, se pasa tantito y se acomoda */
/* modos de los brazos: punto donde van las manos, en la medida de Clara (izquierda +x) */
export const BRAZOS={suelto:(t,s)=>[1.40,-.34+.10*Math.sin(t*2.6+s),.38+.06*Math.sin(t*2.1+s)],nada:(t,s)=>[1.30+.16*Math.cos(t*7+s),.05+.50*Math.sin(t*7+s),.42+.20*Math.cos(t*7+s)],arriba:(t,s)=>[1.18+.05*Math.sin(t*9+s),1.02+.10*Math.sin(t*8+s),.32],saluda:(t)=>[1.58,.60+.20*Math.sin(t*9),.34],susto:(t,s)=>[1.05,.10+.04*Math.sin(t*21+s),.92],pega:()=>[.72,-.62,1.05],abre:(t,s)=>[1.62,.22+.06*Math.sin(t*3+s),.25]};
export const mano=(modo,t,lado,v,k=.16)=>{const f=typeof modo==='function'?modo:BRAZOS[modo],p=f(t,lado>0?0:Math.PI*.9);return {p:[lado*p[0]-cl(v[0]*k,-.55,.55),p[1]-cl(v[1]*k,-.6,.6),p[2]-cl(v[2]*k,-.2,.2)]};};
export const mezcla=(a,b,k)=>({p:a.p.map((x,i)=>lerp(x,b.p[i],k))});
/* o: {en: camino, r, sucia, I, D (modos), cara, agua, giro} → lo que pide clara.aplicar */
export function pose(o,t){const e=.045,a=o.en(t-e),b=o.en(t+e),p=o.en(t),r=o.r,v=[0,1,2].map(i=>(b[i]-a[i])/(2*e)/r),q=o.en(t-.10),w=[0,1,2].map(i=>(p[i]-q[i])/.10/r),sp=Math.hypot(...v),yaw=(o.yaw??0)+cl(v[0]*.045,-.45,.45),lado=cl(-v[0]*.050,-.42,.42)+.05*Math.sin(t*1.9)+(o.giro??0),y=p[1]+(o.flota??.010)*Math.sin(t*2.7);
  return {pos:[p[0],y,p[2]],r,yaw,lado,incl:o.incl??0,estira:1+cl(Math.abs(v[1])*.030-Math.abs(v[0])*.006,-.08,.32)+(o.estira??0),copete:[cl(-w[0]*.10,-.75,.75),cl(-w[2]*.08,-.4,.4)],copeteAlto:1+cl(-w[1]*.030,-.35,.40),tiembla:o.tiembla??cl(.16+sp*.03,.1,.6),sucia:o.sucia??0,agua:o.agua??null,I:mano(o.I??'suelto',t,1,v),D:mano(o.D??'suelto',t,-1,v),cara:o.cara??{}};}
