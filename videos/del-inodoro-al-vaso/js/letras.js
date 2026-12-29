/* Letras del video: subtítulos palabra por palabra (cada palabra brinca cuando suena), el letrero de cada paso con su dato real,
   el contador del 99.9 % y los letreros del cabello. x = contexto 2D, k = escala (1 = 1080 de ancho). Las fuentes de los datos están en GUION.md */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {PASOS} from './torre.js';
import {F,W,C,entre} from './guion.js';
const brinco=(u)=>u<=0?0:u<.09?ss(0,.09,u)*1.13:1+.13*Math.exp(-(u-.09)*14)*Math.cos((u-.09)*25);
const AMA='#ffd23c',LIMA='#d4ff57',ROJO='#ff8a66';
/* ---------- subtítulos ---------- cada grupo: [frase, y, tamaño, [renglón, renglón], color]; renglón = [[palabra, texto, 1 = resaltada], …] */
const A=300,B=1418,GR=[
  ['espera',A-30,168,[[[0,'¡ESPERA!',1]]]],['espera',A,112,[[[1,'ANTES'],[2,'DE QUE']],[[4,'ME'],[5,'TOMES…',1]]]],['espera',A,116,[[[6,'YO'],[7,'ESTUVE']]]],['espera',A,132,[[[8,'EN UN']],[[10,'INODORO',1]]]],
  ['clara',A,112,[[[0,'ME LLAMO']],[[2,'CLARA',1]]]],['clara',A,112,[[[3,'SÍ,'],[4,'YA SÉ…']]]],['clara',A,112,[[[6,'AHORITA']],[[7,'NO PARECE']]]],
  ['agua',B,108,[[[0,'PERO'],[1,'SOY']]]],['agua',B,132,[[[9,'AGUA',1]]]],['agua',B,108,[[[10,'¡SOLO'],[11,'FALTA']]]],['agua',B,108,[[[12,'SACAR']],[[13,'LO DEMÁS!',1]]]],
  ['rejas',B,108,[[[0,'PRIMERO,']]]],['rejas',B,112,[[[1,'LAS'],[2,'REJAS',1]]]],['rejas',B,112,[[[3,'TOALLITAS',1]]]],['rejas',B,112,[[[4,'JUGUETES…',1]]]],['rejas',B,112,[[[5,'¡UNA'],[6,'BOLA',1]],[[7,'DE'],[8,'BOLICHE!',1]]]],
  ['quieta',B,104,[[[0,'LUEGO,']]]],['quieta',B,108,[[[1,'QUIETECITA',1]]]],['quieta',B,108,[[[2,'LA'],[3,'ARENA',1]],[[4,'SE'],[5,'HUNDE']]]],['quieta',B,108,[[[6,'Y LA'],[8,'GRASA',1]],[[9,'FLOTA']]]],
  ['comer',B-30,168,[[[0,'¡A'],[1,'COMER!']]],LIMA],
  ['mugre',B,108,[[[0,'Y'],[1,'ESTAS']],[[2,'BACTERIAS',1]]]],['mugre',B,108,[[[3,'BUENAS…']]]],['mugre',B,108,[[[4,'¡SE'],[5,'COMEN']],[[6,'LA'],[7,'MUGRE!',1]]]],
  ['tubitos',B,108,[[[0,'AHORA,']],[[1,'TUBITOS',1]]]],['tubitos',B,108,[[[2,'CON'],[3,'HOYOS']]]],['tubitos',B,112,[[[4,'300',1],[5,'VECES',1]],[[6,'MÁS'],[7,'FINOS']]]],['tubitos',B,112,[[[8,'QUE'],[9,'UN']],[[10,'CABELLO',1]]]],
  ['guardia',B,112,[[[0,'VIRUS,',1]],[[1,'NO'],[2,'PASAN']]]],['guardia',B,112,[[[3,'MEDICINAS,',1]],[[4,'TAMPOCO']]]],['guardia',B,132,[[[5,'¿AGUA?',1]]]],['guardia',B,132,[[[6,'ADELANTE',1]]]],
  ['uv',B,108,[[[0,'UN'],[1,'BAÑO']],[[2,'DE'],[3,'LUZ']]]],['uv',B,104,[[[4,'ULTRAVIOLETA,',1]]]],['uv',B,108,[[[5,'POR'],[6,'SI']],[[7,'QUEDÓ'],[8,'ALGO…']]]],
  ['pura',B,108,[[[0,'Y'],[1,'EN']]]],['pura',B,120,[[[2,'45',1],[5,'MINUTOS',1]]]],['pura',B,112,[[[6,'QUEDO'],[7,'TAN']],[[8,'PURA…',1]]]],['pura',B,108,[[[9,'¡QUE'],[10,'ME']],[[11,'TIENEN'],[12,'QUE']]]],['pura',B,108,[[[13,'DEVOLVER']],[[14,'MINERALES!',1]]]],
  ['tierra',B+62,108,[[[0,'DESPUÉS,']]]],['tierra',B+62,112,[[[1,'UNOS']],[[2,'6',1],[3,'MESES',1]]]],['tierra',B+62,112,[[[4,'BAJO']],[[5,'LA'],[6,'TIERRA',1]]]],
  ['salud',A,120,[[[0,'Y'],[1,'AHORA'],[2,'SÍ:']]]],['salud',A,176,[[[3,'¡SALUD!',1]]]],
  ['otra',A,140,[[[0,'NO…']]]],['otra',A,128,[[[1,'¿OTRA',1],[2,'VEZ?',1]]]]];
const G=GR.map(([id,y,ta,R,col])=>({y,ta,R:R.map(r=>r.map(([i,tx,q])=>({t:W(id,i),tx,q}))),col,a:W(id,R[0][0][0]),id}));G.push({y:B,ta:168,R:[[{t:53.0,tx:'¡UY…!'}]],col:ROJO,a:53.0,b:53.62,id:'uy'});G.sort((p,q)=>p.a-q.a);
G.forEach((g,i)=>{const n=G[i+1]?.a??99,f=F[g.id],ul=Math.max(...g.R.flat().map(w=>w.t));const pa=f?.palabras.find(p=>Math.abs(p[1]-ul)<1e-6);g.b??=Math.min(n-.01,(pa?pa[2]:ul+.4)+.34);});
/* un renglón de palabras con orilla oscura */
function renglon(x,k,P,cx,cy,ta,t,s,col){x.font=`900 ${ta*k}px Marca, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const es=ta*.31*k,an=P.map(p=>x.measureText(p.tx).width);let tot=an.reduce((a,b)=>a+b,0)+es*(P.length-1);const m=Math.min(1,(960*k)/tot);let px=cx*k-tot*m/2;P.forEach((p,i)=>{const e=brinco(t-p.t+.03)*s*m,c=px+an[i]*m/2;px+=(an[i]+es)*m;if(e<.02)return;x.save();x.translate(c,cy*k);x.scale(e,e);x.rotate((1-Math.min(1,(t-p.t+.03)/.12))*(i%2?.05:-.05));x.shadowColor='rgba(0,10,20,.6)';x.shadowBlur=ta*.20*k;x.shadowOffsetY=ta*.07*k;x.strokeStyle='#07202e';x.lineWidth=ta*.21*k;x.strokeText(p.tx,0,0);x.shadowColor='transparent';x.fillStyle=p.q?AMA:col||'#ffffff';x.fillText(p.tx,0,0);x.restore();});}
const uno=(x,k,tx,cx,cy,ta,u,s=1,col='#fff')=>renglon(x,k,[{t:0,tx}],cx,cy,ta,u,s,col);
/* ---------- el paso en el que va, con su dato ---------- */
const DATO=[null,'así lo hacen en California, EE. UU.','reposa de 2 a 3 horas','le ayudan de 6 a 8 horas','hoyitos de 0.2 micras','agua empujada a mucha presión','con peróxido de hidrógeno'];
const PA=[[12.52,17.10,1],[17.74,21.60,2],[23.24,26.02,3],[26.66,27.50,4],[27.78,29.58,4],[31.30,36.02,5],[37.02,39.52,6]];
function paso(x,t,k){for(const [a,b,n] of PA){if(t<a||t>b)continue;const nu=n===4&&a>27.7?1:brinco(t-a),e=nu*(1-ss(b-.10,b,t)),[no,co]=PASOS[n];if(e<=.01)continue;x.save();x.translate(540*k,262*k);x.scale(e*k,e*k);x.font='900 74px Marca, sans-serif';const w=x.measureText(no).width,L=w+190,H=124;x.shadowColor='rgba(0,12,22,.55)';x.shadowBlur=26*k;x.shadowOffsetY=9*k;x.fillStyle='#fff8e6';x.beginPath();x.roundRect(-L/2,-H/2,L,H,62);x.fill();x.shadowColor='transparent';x.fillStyle=co;x.beginPath();x.arc(-L/2+62,0,48,0,7);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='900 66px Marca, sans-serif';x.fillText(String(n),-L/2+62,4);x.fillStyle='#14303f';x.font='900 74px Marca, sans-serif';x.textAlign='left';x.fillText(no,-L/2+134,4);x.restore();uno(x,k,DATO[n],540,376,56,n===4&&a>27.7?9:t-a-.18,1-ss(b-.10,b,t));}}
/* ---------- 99.9 % agua, con la barra a su tamaño de verdad ---------- */
const N0=W('agua',2),N1=W('agua',8)+.12,NA=W('agua',9),ND=W('agua',13);
function cuenta(x,t,k){const a=N0-.10,b=11.80;if(t<a||t>b)return;const s=1-ss(b-.12,b,t),u=ss(0,1,(t-N0)/(N1-N0)),v=99.9*(1-(1-u)**2.2),e=brinco(t-a)*s;if(e<.02)return;
  uno(x,k,(Math.floor(v*10+1e-6)/10).toFixed(1)+' %',540,300,190*(1+.06*Math.exp(-(((t-N1-.05)/.07)**2))),t-a,s,'#ffffff');
  /* barra: 100 % = 860 puntos; lo que no es agua = 0.86 puntos */const X=110,L=860,Y=452,H=58;x.save();x.translate(540*k,(Y+H/2)*k);x.scale(e,e);x.translate(-540*k,-(Y+H/2)*k);x.shadowColor='rgba(0,10,20,.55)';x.shadowBlur=22*k;x.fillStyle='#07202e';x.beginPath();x.roundRect((X-9)*k,(Y-9)*k,(L+18)*k,(H+18)*k,20*k);x.fill();x.shadowColor='transparent';x.fillStyle='#16465a';x.fillRect(X*k,Y*k,L*k,H*k);const g=x.createLinearGradient(0,Y*k,0,(Y+H)*k);g.addColorStop(0,'#8fe3ff');g.addColorStop(.5,'#2fb4f2');g.addColorStop(1,'#1784cf');x.fillStyle=g;x.fillRect(X*k,Y*k,L*v/100*k,H*k);x.fillStyle='rgba(255,255,255,.45)';x.fillRect(X*k,(Y+7)*k,L*v/100*k,7*k);if(t>N1){x.fillStyle='#7a4a1c';x.fillRect((X+L*.999)*k,Y*k,Math.max(L*.001*k,1),H*k);}x.restore();
  /* lupa sobre lo demás */const z=brinco(t-(W('agua',10)-.02))*s;if(z>.02){const cx=X+L-14,cy=Y+H+150,R=104;x.save();x.strokeStyle='#ffffff';x.lineWidth=7*k;x.beginPath();x.moveTo((X+L)*k,(Y+H+12)*k);x.lineTo((cx-6)*k,(cy-R*z)*k);x.stroke();x.translate(cx*k,cy*k);x.scale(z*k,z*k);x.shadowColor='rgba(0,10,20,.55)';x.shadowBlur=22*k;x.fillStyle='#ffffff';x.beginPath();x.arc(0,0,R+9,0,7);x.fill();x.shadowColor='transparent';x.save();x.beginPath();x.arc(0,0,R,0,7);x.clip();x.fillStyle='#2fb4f2';x.fillRect(-R,-R,2*R,2*R);x.fillStyle='#8a5722';x.fillRect(16,-R,34,2*R);x.fillStyle='#0d2c3b';x.fillRect(50,-R,R,2*R);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-R,-R,2*R,34);x.restore();x.restore();uno(x,k,'0.1 %',cx-250,cy+4,92,t-W('agua',10)-.10,s,'#ffd9a0');}}
/* ---------- el hoyito y el cabello ---------- */
let MI=null;export const conMicro=(m)=>{MI=m;};
function cabello(x,t,k){if(!MI||!MI.esPelo(t))return;const [hx,hy]=MI.donde(t),a=t-(W('tubitos',10)-.02),b=t-30.06,s=1-ss(C.torre2-.06,C.torre2,t);if(b>0){const r=(30+90*Math.exp(-b*9))*k;x.save();x.strokeStyle='#07202e';x.lineWidth=15*k;x.beginPath();x.arc(hx*k,hy*k,r,0,7);x.stroke();x.strokeStyle=AMA;x.lineWidth=8*k;x.stroke();x.lineCap='round';for(const [w,c] of [[17,'#07202e'],[9,AMA]]){x.strokeStyle=c;x.lineWidth=w*k;x.beginPath();x.moveTo((hx+36)*k,(hy-150)*k);x.quadraticCurveTo((hx+12)*k,(hy-110)*k,(hx+3)*k,(hy-52)*k);x.stroke();}x.restore();uno(x,k,'1 HOYITO',222,hy-206,66,b,s,AMA);}
  uno(x,k,'1 CABELLO',640,560,98,a,s);}
export function letras(x,t,k){paso(x,t,k);cuenta(x,t,k);cabello(x,t,k);
  for(const g of G){if(t<g.a-.03||t>g.b)continue;const s=1-ss(g.b-.07,g.b,t),n=g.R.length;g.R.forEach((r,i)=>renglon(x,k,r,540,g.y+(i-(n-1)/2)*g.ta*1.06,g.ta,t,s,g.col));}
  /* la panza */if(t>52.20&&t<52.90){const u=t-52.20,s=1-ss(.58,.70,u);renglon(x,k,[{t:0,tx:'GRRRR'}],600+9*Math.sin(t*83),1470+8*Math.cos(t*97),132*(.8+.35*ss(0,.5,u)),u+.03,s,ROJO);}}
