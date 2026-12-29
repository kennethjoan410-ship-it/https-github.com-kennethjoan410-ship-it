/* Letras de la probadita: pocas, grandes y con brinco. x = contexto 2D, k = escala (1 = 1080 de ancho) */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {PASOS} from './torre.js';
const brinco=(u)=>u<=0?0:u<.10?ss(0,.10,u)*1.14:1+.14*Math.exp(-(u-.10)*13)*Math.cos((u-.10)*24);
/* una línea grande con orilla oscura; las palabras en *asteriscos* van en amarillo */
function linea(x,k,txt,cx,cy,tam,u,s=1,color='#ffffff',fijo='#ffd23c'){const e=brinco(u)*s;if(e<=.01)return;x.save();x.translate(cx*k,cy*k);x.scale(e,e);x.font=`900 ${tam*k}px Marca, sans-serif`;x.textAlign='left';x.textBaseline='middle';x.lineJoin='round';const P=txt.split('*').map((q,i)=>[q,i%2]),W=P.reduce((a,[q])=>a+x.measureText(q).width,0);let px=-W/2;x.shadowColor='rgba(0,12,22,.55)';x.shadowBlur=tam*.20*k;x.shadowOffsetY=tam*.07*k;x.strokeStyle='#07202e';x.lineWidth=tam*.20*k;for(const [q] of P){x.strokeText(q,px,0);px+=x.measureText(q).width;}x.shadowColor='transparent';px=-W/2;for(const [q,a] of P){x.fillStyle=a?fijo:color;x.fillText(q,px,0);px+=x.measureText(q).width;}x.restore();}
const T=[/* [desde, hasta, texto, y, tamaño] */
  [.20,.86,'*¡ESPERA!*',255,150],[.90,2.12,'YO ESTUVE',215,112],[1.33,2.12,'EN UN…',345,112],[2.36,2.95,'*¡INODORO!*',250,158],
  [3.04,3.84,'PASA DE VERDAD',215,92],[3.22,3.84,'*EN CALIFORNIA*',330,104],
  [15.28,16.28,'Y AHORA…',215,108],[15.56,16.28,'*¡SALUD!*',352,150]];
/* el dato real de cada paso (las fuentes están en GUION.md) */
const DATO=[null,['¡hasta una bola de boliche!'],['de 2 a 3 horas quietecita'],['se comen la mugre: 6 a 8 horas'],['hoyitos 300 veces','más finos que un cabello'],['no pasan virus ni medicinas'],['por si quedó algo…'],['unos 6 meses']];
/* paso en el que va, arriba */
const PA=[[4.12,6.24,1],[6.34,7.66,2],[7.90,9.46,3],[9.60,10.84,4],[11.02,12.36,5],[12.50,13.76,6],[13.96,14.72,7]];
export function letras(x,t,k){for(const [a,b,tx,y,ta] of T)if(t>=a&&t<b+.10)linea(x,k,tx,540,y,ta,t-a,t>b?1-ss(b,b+.10,t):1);
  for(const [a,b,n] of PA){if(t<a||t>b)continue;const e=brinco(t-a)*(1-ss(b-.10,b,t)),[no,co]=PASOS[n];if(e<=.01)continue;x.save();x.translate(540*k,262*k);x.scale(e*k,e*k);x.font='900 74px Marca, sans-serif';const w=x.measureText(no).width,W=w+190,H=124;x.shadowColor='rgba(0,12,22,.55)';x.shadowBlur=26*k;x.shadowOffsetY=9*k;x.fillStyle='#fff8e6';x.beginPath();x.roundRect(-W/2,-H/2,W,H,62);x.fill();x.shadowColor='transparent';x.fillStyle=co;x.beginPath();x.arc(-W/2+62,0,48,0,7);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 66px Marca, sans-serif';x.fillText(String(n),-W/2+62,4);x.fillStyle='#14303f';x.font='900 74px Marca, sans-serif';x.textAlign='left';x.fillText(no,-W/2+134,4);x.restore();DATO[n].forEach((d,i)=>linea(x,k,d,540,378+i*66,55,Math.min(t-a-.16-i*.08,9),1-ss(b-.10,b,t)));}}
