/* Lo que una escena le cuenta a las letras: dónde quedó en la pantalla (en fracción de ancho y alto) algo que se va a señalar o medir. */
import {Vector3} from 'three';
export const MARCA={};
const q=new Vector3();
/* punto del mundo → [x, y] en 0..1 */
export const enPantalla=(p,cam)=>{q.copy(p).project(cam);return [q.x*.5+.5,.5-q.y*.5];};
/* cámara que vuela por puntos [t, x, y, z, …] sin detenerse en ninguno (curva suave con velocidad continua) */
export const vuela=(K)=>{const n=K.length,d=K[0].length-1,m=K.map((k,i)=>k.slice(1).map((_,e)=>{if(i===0||i===n-1)return 0;const a=(K[i][e+1]-K[i-1][e+1])/(K[i][0]-K[i-1][0]),b=(K[i+1][e+1]-K[i][e+1])/(K[i+1][0]-K[i][0]);return a*b<=0?0:(a+b)/2;}));
  return (t)=>{let i=0;while(i<n-2&&t>=K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=Math.min(1,Math.max(0,(t-K[i][0])/h)),u2=u*u,u3=u2*u,o=[];for(let e=0;e<d;e++)o.push((2*u3-3*u2+1)*K[i][e+1]+(u3-2*u2+u)*h*m[i][e]+(-2*u3+3*u2)*K[i+1][e+1]+(u3-u2)*h*m[i+1][e]);return o;};};
