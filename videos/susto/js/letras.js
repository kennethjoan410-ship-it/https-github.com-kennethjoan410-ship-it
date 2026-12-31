/* Letras del video: subtítulos, el «tac… tac… tac…», el ¡PUM! y el cronómetro en milésimas. x = contexto 2D, t = segundo del video, u = segundo de la noche, k = escala (1 = 1080 de ancho).
   Todo queda dentro de la zona que TikTok y YouTube no tapan. */
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {PUM,CORTE,DUR} from './historia.js';
const AMA='#ffcf4a',CRE='#fff4dc',ROJO='#ff6a4d',brinco=(u)=>u<=0?0:u<.10?ss(0,.10,u)*1.10:1+.10*Math.exp(-(u-.10)*13)*Math.cos((u-.10)*24);
/* [segundo en que sale cada palabra, texto, 1 = resaltada] por renglón; y = altura; hasta = cuándo se va */
const SUB=[
  {y:1330,ta:104,hasta:1.52,R:[[[.42,'TRES DE'],[.62,'LA'],[.74,'MAÑANA…',1]]]},
  {y:1330,ta:104,hasta:3.0,R:[[[1.66,'Y ALGO…']],[[2.08,'CAMINA'],[2.36,'EN TU'],[2.50,'COCINA',1]]]},
  {y:1360,ta:116,hasta:7.28,R:[[[6.22,'PAREMOS'],[6.50,'EL']],[[6.62,'TIEMPO',1]]]},
  {y:1360,ta:104,hasta:8.72,R:[[[7.40,'EN ESTE'],[7.62,'SUSTO,']],[[7.88,'TU CUERPO'],[8.10,'HIZO']],[[8.26,'ALGO'],[8.38,'PERFECTO',1]]]},
  {y:1385,ta:92,hasta:10.62,R:[[[9.92,'EL RUIDO'],[10.10,'LLEGA']],[[10.24,'A TU OÍDO',1]]]},
  {y:1385,ta:92,hasta:12.2,R:[[[10.78,'TUS PÁRPADOS',1]],[[11.02,'YA RECIBIERON']],[[11.20,'LA ORDEN'],[11.36,'DE CERRARSE']]]}];
function palabra(x,k,tx,cx,cy,ta,e,col,gi=0,bo='#0a0f1c'){if(e<.02)return;x.save();x.translate(cx*k,cy*k);x.scale(e,e);x.rotate(gi);x.font=`900 ${ta*k}px Marca, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,4,16,.75)';x.shadowBlur=ta*.22*k;x.shadowOffsetY=ta*.06*k;x.strokeStyle=bo;x.lineWidth=ta*.19*k;x.strokeText(tx,0,0);x.shadowColor='transparent';x.fillStyle=col;x.fillText(tx,0,0);x.restore();}
function renglon(x,k,P,cy,ta,t,s){x.font=`900 ${ta*k}px Marca, sans-serif`;const es=ta*.28,an=P.map(p=>x.measureText(p[1]).width/k),tot=an.reduce((a,b)=>a+b,0)+es*(P.length-1),m=Math.min(1,930/tot);let px=540-tot*m/2;P.forEach((p,i)=>{palabra(x,k,p[1],px+an[i]*m/2,cy,ta*m,brinco(t-p[0]+.03)*s,p[2]?AMA:'#ffffff',(1-cl((t-p[0]+.03)/.12))*(i%2?.05:-.05));px+=(an[i]+es)*m;});}
/* el cronómetro: el tiempo de verdad desde el golpe */
function crono(x,k,t,q){const e=brinco(t-6.10)*(t>DUR-.05?1:1);if(t<6.10)return;const cx=540,cy=262,W=520,H=150;x.save();x.translate(cx*k,cy*k);x.scale(e*k,e*k);x.shadowColor='rgba(0,4,16,.7)';x.shadowBlur=34;x.shadowOffsetY=10;x.fillStyle='rgba(10,16,34,.86)';x.beginPath();x.roundRect(-W/2,-H/2,W,H,75);x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(255,244,220,.9)';x.lineWidth=5;x.beginPath();x.roundRect(-W/2,-H/2,W,H,75);x.stroke();
  /* relojito: la aguja da una vuelta por cada décima de segundo */const rx=-W/2+80;x.fillStyle=CRE;x.beginPath();x.roundRect(rx-9,-62,18,16,4);x.fill();x.beginPath();x.arc(rx,4,48,0,7);x.fill();x.fillStyle='#17223f';x.beginPath();x.arc(rx,4,39,0,7);x.fill();x.strokeStyle='rgba(255,244,220,.55)';x.lineWidth=3;for(let i=0;i<10;i++){const a=i/10*6.2832;x.beginPath();x.moveTo(rx+Math.sin(a)*31,4-Math.cos(a)*31);x.lineTo(rx+Math.sin(a)*37,4-Math.cos(a)*37);x.stroke();}const a=q*10*6.2832;x.strokeStyle=ROJO;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(rx-Math.sin(a)*8,4+Math.cos(a)*8);x.lineTo(rx+Math.sin(a)*30,4-Math.cos(a)*30);x.stroke();x.fillStyle=ROJO;x.beginPath();x.arc(rx,4,6,0,7);x.fill();
  /* números: cada uno en su lugar para que no bailen */const s=Math.max(0,q).toFixed(3);x.font='900 104px Marca, sans-serif';x.textAlign='center';x.textBaseline='middle';let px=-W/2+186;for(let i=0;i<s.length;i++){const p=s[i]==='.',w=p?30:62;x.fillStyle=i>=2?AMA:'#ffffff';x.fillText(s[i],px+w/2-6,7);px+=w;}x.font='900 58px Marca, sans-serif';x.fillStyle='#ffffff';x.fillText('s',px+20,20);x.restore();}
export function letras(x,t,u,k){
  /* la hora, chiquita, como al principio de las historias de miedo */
  if(t<3){const e=ss(.02,.25,t)*(1-ss(2.75,2.98,t));if(e>.01){x.save();x.globalAlpha=e;x.font=`900 ${64*k}px Marca, sans-serif`;x.textAlign='left';x.textBaseline='middle';x.shadowColor='rgba(0,4,16,.9)';x.shadowBlur=16*k;x.fillStyle=CRE;x.fillText('3:07 a. m.',84*k,214*k);if(t%1<.55){x.fillStyle=ROJO;x.beginPath();x.arc((84+330)*k,214*k,13*k,0,7);x.fill();}x.restore();}}
  for(const g of SUB){const a=g.R[0][0][0]-.05;if(t<a||t>g.hasta)continue;const s=1-ss(g.hasta-.10,g.hasta,t);g.R.forEach((P,i)=>renglon(x,k,P,g.y+(i-(g.R.length-1)/2)*g.ta*1.14,g.ta,t,s));}
  /* tac… tac… tac… junto a la puerta: cada vez más cerca */
  [[3.36,810,640,74],[3.96,858,770,92],[4.56,800,560,112]].forEach(([a,X,Y,ta],i)=>{const q=t-a;if(q<0||q>.95)return;const e=brinco(q)*(1-ss(.62,.95,q)*.3);x.save();x.globalAlpha=1-ss(.60,.95,q);palabra(x,k,'tac…',X+6*Math.sin(q*60)*Math.exp(-q*9),Y-26*q,ta,e,CRE,(i-1)*.10+.03*Math.sin(q*50)*Math.exp(-q*8));x.restore();});
  /* ¡PUM! */{const q=t-PUM;if(q>=0&&q<.52){const e=(1+.75*Math.exp(-q*16))*(1-ss(.40,.52,q));x.save();x.globalAlpha=1-ss(.38,.52,q);palabra(x,k,'¡PUM!',540+14*Math.sin(q*90)*Math.exp(-q*8),430+10*Math.cos(q*80)*Math.exp(-q*8),250,e,AMA,-.07,'#7a1410');x.restore();}}
  crono(x,k,t,u-PUM);}
