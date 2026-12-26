/* Los tiempos del video, sacados de las voces (js/tiempos.js, que escribe sonido/armar.py). Todo lo demás pregunta aquí cuándo pasa cada cosa. */
import T from './tiempos.js';
export const DUR=T.dur,B=T.b,RPM=T.rpm,S=T.escenas,LINEAS=T.lineas,ORDEN_ESC=Object.keys(T.escenas);
/* en qué segundo termina una escena, y el pulso p de una escena */
export const FIN=(k)=>{const i=ORDEN_ESC.indexOf(k);return i+1<ORDEN_ESC.length?S[ORDEN_ESC[i+1]]:DUR;},P=(k,p)=>S[k]+p*B;
/* cuándo empieza (W) y termina (WE) la palabra i de una frase */
const busca=(id,i)=>{const l=LINEAS.find(l=>l.id===id&&i>=l.n&&i<l.n+l.w.length);if(!l)throw new Error('no hay palabra '+id+' '+i);return l.w[i-l.n];};
export const W=(id,i)=>busca(id,i)[1],WE=(id,i)=>busca(id,i)[2];
export const escena=(t)=>{let k=ORDEN_ESC[0];for(const e of ORDEN_ESC)if(t>=S[e])k=e;return k;};
/* cuántas explosiones lleva el motor de verdad (el reloj no se frena con la cámara lenta). Llega a 11,000 cuando Tavo dice «¡Once mil!» y ahí lo apagan */
export const META=11000,TMETA=META*15/RPM,cuenta=(t)=>Math.min(RPM/15*Math.max(t,0),META);
