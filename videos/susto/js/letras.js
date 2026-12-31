/* Letras del video: subtítulos palabra por palabra (con los tiempos reales de la voz), los «tac…», el ¡PUM!, los cronómetros en milésimas y las medidas.
   x = contexto 2D, t = segundo del video, u = segundo de la noche, k = escala (1 = 1080 de ancho). Todo queda dentro de la zona que TikTok y YouTube no tapan. */
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {PUM,DUR,C,W,F,TAC1,TAC2,CLIC,ALARMA,CIERRA} from './guion.js';
import {MARCA} from './compartido.js';
const AMA='#ffcf4a',CRE='#fff4dc',ROJO='#ff6a4d',brinco=(u)=>u<=0?0:u<.10?lerp(.62,1.10,ss(0,.10,u)):1+.10*Math.exp(-(u-.10)*13)*Math.cos((u-.10)*24);
/* cada grupo: frase, altura, tamaño, renglones de [número de palabra, texto, 1 = resaltada] y, si hace falta, cuándo se va */
const G=[
  ['tres',1340,104,[[[0,'TRES DE'],[2,'LA'],[3,'MAÑANA',1]]]],
  ['tres',1340,104,[[[4,'Y ALGO…']],[[6,'CAMINA'],[7,'EN TU'],[9,'COCINA',1]]],4.25],
  ['paremos',1360,116,[[[0,'PAREMOS'],[1,'EL']],[[2,'TIEMPO',1]]]],
  ['paremos',1370,100,[[[3,'EN ESTE'],[5,'SUSTO,']],[[6,'TU'],[7,'CUERPO']]]],
  ['paremos',1370,100,[[[8,'ACABA DE'],[10,'HACER']],[[11,'ALGO'],[12,'PERFECTO',1]]],10.9],
  ['hueso',1400,100,[[[0,'EL'],[1,'RUIDO'],[2,'MUEVE']],[[3,'EL'],[4,'HUESO',1]]],12.06],
  ['hueso',1420,100,[[[5,'MÁS'],[6,'PEQUEÑO',1]],[[7,'QUE'],[8,'TIENES:']]]],
  ['hueso',1420,108,[[[9,'MIDE'],[10,'3'],[11,'MILÍMETROS',1]]],14.92],
  ['parpados',1452,92,[[[0,'EN'],[1,'UNAS'],[2,'30',1],[3,'MILÉSIMAS,',1]]]],
  ['parpados',1452,92,[[[4,'TUS'],[5,'PÁRPADOS']],[[6,'YA'],[7,'TIENEN']]]],
  ['parpados',1452,92,[[[8,'LA'],[9,'ORDEN'],[10,'DE']],[[11,'CERRARSE',1]]],18.80],
  ['cara',1452,96,[[[0,'VES'],[1,'UNA']],[[2,'CARA'],[3,'ASUSTADA…',1]]],20.46],
  ['alarma',1430,100,[[[0,'Y'],[1,'EN'],[2,'74',1]],[[5,'MILÉSIMAS,',1]]],22.72],
  ['alarma',1440,92,[[[6,'¡SUENA'],[7,'LA'],[8,'ALARMA',1]],[[9,'DE TU'],[11,'CEREBRO!']]],24.26],
  ['nisabes',1430,104,[[[0,'Y'],[1,'TÚ…']]],27.30],
  ['nisabes',1430,104,[[[2,'NI'],[3,'SABES']],[[4,'QUÉ'],[5,'VISTE',1]]],28.62],
  ['corazon',1440,104,[[[0,'TU'],[1,'CORAZÓN',1]],[[2,'ACELERA']]],31.70],
  ['aire',1420,100,[[[0,'SE'],[1,'ABREN'],[2,'LOS']],[[3,'CAMINOS']],[[4,'DEL'],[5,'AIRE',1]]],33.50],
  ['pupila',1440,104,[[[0,'Y TU'],[2,'PUPILA,',1]],[[3,'A'],[4,'OSCURAS,']]],35.34],
  ['pupila',1440,100,[[[5,'PUEDE'],[6,'CRECER']],[[7,'HASTA'],[8,'8',1],[9,'MILÍMETROS',1]]],37.42],
  ['pelito',1440,100,[[[0,'CADA'],[1,'PELITO']],[[2,'TIENE'],[3,'SU']]],38.68],
  ['pelito',1440,100,[[[4,'PROPIO']],[[5,'MÚSCULO,',1]]],39.62],
  ['pelito',1440,116,[[[6,'¡Y'],[7,'SE'],[8,'PARA!',1]]],40.72],
  ['truco',1470,96,[[[0,'TRUCO'],[1,'DE'],[2,'ANIMAL']],[[3,'PELUDO:',1]]],42.20],
  ['truco',1490,104,[[[4,'VERSE'],[5,'MÁS']],[[6,'GRANDE',1]]],43.44],
  ['monstruo',1440,104,[[[0,'TODO'],[1,'LISTO']],[[2,'PARA'],[3,'PELEAR',1]]],45.14],
  ['monstruo',1440,104,[[[4,'CON'],[5,'UN']],[[6,'MONSTRUO…',1]]],46.50],
  ['pan',1476,104,[[[0,'QUE'],[1,'SOLO']],[[2,'QUERÍA'],[3,'PAN',1]]],48.75],
  ['canelo',296,100,[[[0,'PERO'],[1,'SI'],[2,'CANELO',1]],[[3,'ESTÁ'],[4,'AQUÍ…']]],51.12],
  ['quien',296,104,[[[0,'¿QUIÉN'],[1,'CAMINA',1]],[[2,'EN'],[3,'LA'],[4,'COCINA?']]],53.40]];
const SUB=G.map(([id,y,ta,R,h],i)=>{const n=R.at(-1).at(-1)[0],fin=F[id].palabras[n][2],sig=G[i+1]?W(G[i+1][0],G[i+1][3][0][0][0])-.05:DUR;return {y,ta,hasta:h??Math.min(fin+.55,sig),R:R.map(P=>P.map(([j,tx,a])=>[W(id,j),tx,a]))};});
function palabra(x,k,tx,cx,cy,ta,e,col,gi=0,bo='#0a0f1c'){if(e<.02)return;x.save();x.translate(cx*k,cy*k);x.scale(e,e);x.rotate(gi);x.font=`900 ${ta*k}px Marca, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor='rgba(0,4,16,.75)';x.shadowBlur=ta*.22*k;x.shadowOffsetY=ta*.06*k;x.strokeStyle=bo;x.lineWidth=ta*.19*k;x.strokeText(tx,0,0);x.shadowColor='transparent';x.fillStyle=col;x.fillText(tx,0,0);x.restore();}
function renglon(x,k,P,cy,ta,t,s){x.font=`900 ${ta*k}px Marca, sans-serif`;const es=ta*.38,an=P.map(p=>x.measureText(p[1]).width/k),tot=an.reduce((a,b)=>a+b,0)+es*(P.length-1),m=Math.min(1,900/tot);let px=532-tot*m/2;P.forEach((p,i)=>{palabra(x,k,p[1],px+an[i]*m/2,cy,ta*m,brinco(t-p[0]+.03)*s,p[2]?AMA:'#ffffff',(1-cl((t-p[0]+.03)/.12))*(i%2?.05:-.05));px+=(an[i]+es)*m;});}
/* cronómetro: e = qué tan salido está (0..1), q = segundos, ti = desde cuándo se cuenta, al = 1 cuando se detiene en su número */
function crono(x,k,e,q,ti,al=0){if(e<.02)return;const cx=540,cy=262,W2=520,H=150;x.save();x.translate(cx*k,cy*k);x.scale(e*k*(1+.05*al),e*k*(1+.05*al));x.shadowColor='rgba(0,4,16,.7)';x.shadowBlur=34;x.shadowOffsetY=10;x.fillStyle=al>.01?`rgba(${lerp(10,120,al)},${lerp(16,14,al)},${lerp(34,16,al)},.88)`:'rgba(10,16,34,.86)';x.beginPath();x.roundRect(-W2/2,-H/2,W2,H,75);x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(255,244,220,.9)';x.lineWidth=5;x.beginPath();x.roundRect(-W2/2,-H/2,W2,H,75);x.stroke();
  /* relojito: la aguja da una vuelta por cada décima de segundo */const rx=-W2/2+80;x.fillStyle=CRE;x.beginPath();x.roundRect(rx-9,-62,18,16,4);x.fill();x.beginPath();x.arc(rx,4,48,0,7);x.fill();x.fillStyle='#17223f';x.beginPath();x.arc(rx,4,39,0,7);x.fill();x.strokeStyle='rgba(255,244,220,.55)';x.lineWidth=3;for(let i=0;i<10;i++){const a=i/10*6.2832;x.beginPath();x.moveTo(rx+Math.sin(a)*31,4-Math.cos(a)*31);x.lineTo(rx+Math.sin(a)*37,4-Math.cos(a)*37);x.stroke();}const a=q*10*6.2832;x.strokeStyle=ROJO;x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(rx-Math.sin(a)*8,4+Math.cos(a)*8);x.lineTo(rx+Math.sin(a)*30,4-Math.cos(a)*30);x.stroke();x.fillStyle=ROJO;x.beginPath();x.arc(rx,4,6,0,7);x.fill();
  /* números: cada uno en su lugar para que no bailen */const s=Math.max(0,q).toFixed(3);x.font='900 104px Marca, sans-serif';x.textAlign='center';x.textBaseline='middle';let px=-W2/2+186;for(let i=0;i<s.length;i++){const p=s[i]==='.',w=p?30:62;x.fillStyle=i>=2?AMA:'#ffffff';x.fillText(s[i],px+w/2-6,7);px+=w;}x.font='900 58px Marca, sans-serif';x.fillStyle='#ffffff';x.fillText('s',px+20,20);
  /* desde cuándo */x.font='800 40px Marca, sans-serif';x.lineJoin='round';x.strokeStyle='rgba(6,10,24,.92)';x.lineWidth=11;x.fillStyle=CRE;x.strokeText(ti,0,H/2+38);x.fillText(ti,0,H/2+38);x.restore();}
/* etiqueta con una rayita que señala: punta = [x, y] */
function rotulo(x,k,tx,cx,cy,ta,e,punta,col=AMA){if(e<.02)return;x.save();x.font=`900 ${ta*k}px Marca, sans-serif`;const w=x.measureText(tx).width/k+ta*.9,h=ta*1.62;if(punta){const [a,b]=[lerp(cx,punta[0],e),lerp(cy,punta[1],e)];x.lineCap='round';x.strokeStyle='rgba(6,10,24,.85)';x.lineWidth=15*k;x.beginPath();x.moveTo(cx*k,cy*k);x.lineTo(a*k,b*k);x.stroke();x.strokeStyle=col;x.lineWidth=7*k;x.beginPath();x.moveTo(cx*k,cy*k);x.lineTo(a*k,b*k);x.stroke();x.fillStyle=col;x.beginPath();x.arc(a*k,b*k,11*k,0,7);x.fill();}
  x.translate(cx*k,cy*k);x.scale(e*k,e*k);x.shadowColor='rgba(0,4,16,.6)';x.shadowBlur=24;x.shadowOffsetY=7;x.fillStyle='rgba(10,16,34,.90)';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.shadowColor='transparent';x.strokeStyle=col;x.lineWidth=4.5;x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.stroke();x.font=`900 ${ta}px Marca, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffffff';x.fillText(tx,0,ta*.05);x.restore();}
const sale=(t,a,b,d=.12)=>brinco(t-a)*(1-ss(b-d,b,t));
/* los párpados de quien mira: c = 0 abiertos, 1 cerrados */
function parpados(x,k,c){if(c<=0)return;const A=1080*k,H=1920*k,m=H*.56*c;x.save();x.fillStyle='#050308';x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=60*k;for(const s of [0,1]){x.save();if(s){x.translate(0,H);x.scale(1,-1);}x.beginPath();x.moveTo(-80*k,-80*k);x.lineTo(A+80*k,-80*k);x.lineTo(A+80*k,m-(1-c)*190*k-40*k*(1-c));x.quadraticCurveTo(A/2,m+(1-c)*(s?60:-40)*k+150*k*(1-c)*(s?1:-1),-80*k,m-(1-c)*190*k-40*k*(1-c));x.closePath();x.fill();x.restore();}x.restore();}
const tacs=(x,k,t,L)=>L.forEach(([a,X,Y,ta,du=.95],i)=>{const q=t-a;if(q<0||q>du)return;const e=brinco(q)*(1-ss(du*.65,du,q)*.3);x.save();x.globalAlpha=1-ss(du*.63,du,q);palabra(x,k,'tac…',X+6*Math.sin(q*60)*Math.exp(-q*9),Y-26*q,ta,e,CRE,(i-1)*.10+.03*Math.sin(q*50)*Math.exp(-q*8));x.restore();});
export function letras(x,t,u,k){
  /* abre los ojos: lo que ve don Chepe */if(t>=C.lupe&&t<19.4)parpados(x,k,1-Math.pow(ss(18.92,19.24,t),.8));
  /* la hora, como al principio de las historias de miedo */
  if(t<3){const e=ss(.02,.25,t)*(1-ss(2.52,2.74,t));if(e>.01){x.save();x.globalAlpha=e;x.font=`900 ${64*k}px Marca, sans-serif`;x.textAlign='left';x.textBaseline='middle';x.shadowColor='rgba(0,4,16,.9)';x.shadowBlur=16*k;x.fillStyle=CRE;x.fillText('3:07 a. m.',84*k,214*k);if(t%1<.55){x.fillStyle=ROJO;x.beginPath();x.arc((84+330)*k,214*k,13*k,0,7);x.fill();}x.restore();}}
  /* medidas y nombres */
  {const a=W('hueso',10)-.06;rotulo(x,k,'3 mm',800,610,84,sale(t,a,C.chispa));rotulo(x,k,'grano de arroz',540,1205,50,sale(t,W('hueso',11)-.10,C.chispa),null,CRE);}
  rotulo(x,k,'Almendra: tu amígdala',540,474,54,sale(t,23.02,24.26));
  rotulo(x,k,'glándulas suprarrenales',540,470,54,sale(t,29.46,C.corazon));
  if(MARCA.musculo&&t>=39.02&&t<39.72)rotulo(x,k,'su músculo',MARCA.musculo[0]*1080+(MARCA.musculo[0]>.5?-300:300),MARCA.musculo[1]*1920-150,56,sale(t,39.04,39.70),[MARCA.musculo[0]*1080,MARCA.musculo[1]*1920]);
  /* la regla de la pupila */
  if(MARCA.pupila&&t>=C.pupila&&t<C.pelo){const m=MARCA.pupila,e=sale(t,m.t0,37.16);if(e>.02){const x0=m.a[0]*1080,x1=m.b[0]*1080,y=(m.a[1]+m.b[1])*960;x.save();x.globalAlpha=Math.min(1,e);x.lineCap='round';for(const [c,w] of [['rgba(6,10,24,.85)',17],[AMA,8]]){x.strokeStyle=c;x.lineWidth=w*k;x.beginPath();x.moveTo(x0*k,y*k);x.lineTo(x1*k,y*k);x.moveTo(x0*k,(y-38)*k);x.lineTo(x0*k,(y+38)*k);x.moveTo(x1*k,(y-38)*k);x.lineTo(x1*k,(y+38)*k);x.stroke();}x.restore();palabra(x,k,`${m.mm.toFixed(1)} mm`,(x0+x1)/2,y-92,112+14*ss(7.7,8,m.mm),e,m.mm>7.95?AMA:'#ffffff');}}
  for(const g of SUB){const a=g.R[0][0][0]-.05;if(t<a||t>g.hasta)continue;const f=ss(g.hasta-.09,g.hasta,t);x.save();x.globalAlpha=1-f;g.R.forEach((P,i)=>renglon(x,k,P,g.y+(i-(g.R.length-1)/2)*g.ta*1.14-14*f,g.ta,t,1));x.restore();}
  /* tac… tac… tac… junto a la puerta: cada vez más cerca */
  tacs(x,k,t,[[TAC1[0],810,640,74],[TAC1[1],858,770,92],[TAC1[2],800,560,112]]);tacs(x,k,t,[[TAC2[0],770,600,84,.8],[TAC2[1],700,1180,108,.8],[TAC2[2],560,1330,150,.8]]);
  /* ¡PUM! */{const q=t-PUM;if(q>=0&&q<.52){const e=(1+.40*Math.exp(-q*16))*(1-ss(.40,.52,q));x.save();x.globalAlpha=1-ss(.38,.52,q);palabra(x,k,'¡PUM!',540+14*Math.sin(q*90)*Math.exp(-q*8),430+10*Math.cos(q*80)*Math.exp(-q*8),250,e,AMA,-.07,'#7a1410');x.restore();}}
  /* Almendra grita */
  [[0,430,430,140,-.09],[1,600,520,146,.07],[2,540,420,156,-.04]].forEach(([i,X,Y,ta,g])=>{const a=W('peligro',i)-.03,b=i<2?W('peligro',i+1)-.05:26.44,q=t-a;if(q<0||t>b)return;const tm=7*Math.min(1,ta/170);palabra(x,k,'¡PELIGRO!',lerp(540,X,.55)+tm*Math.sin(t*83),Y+tm*Math.cos(t*97),Math.min(ta,176),(1+.30*Math.exp(-q*18))*(1-ss(b-.08,b,t)),i===1?'#ffffff':AMA,g+.015*Math.sin(t*61),'#8f1009');});
  {const a=W('adrenalina',0)-.03,b=C.rinon-.02,q=t-a;if(q>=0&&t<b)palabra(x,k,'¡ADRENALINA!',540+5*Math.sin(t*70)*Math.exp(-q*3),1440,142,(1+.35*Math.exp(-q*16))*(1-ss(b-.08,b,t)),AMA,-.045,'#7a3a06');}
  /* los cronómetros: el primero cuenta desde el golpe; el segundo, desde que ve la cara */
  if(t>PUM+.20&&t<C.lupe)crono(x,k,brinco(t-PUM-.20)*(1-ss(C.lupe-.12,C.lupe,t)),t>PUM+.34&&t<C.regresa?Math.min(.5,u-PUM>.49?.5:u-PUM):u-PUM,'desde el golpe');
  if(t>CLIC+.10&&t<24.30){const q=.074*cl((t-C.ojo)/(ALARMA-C.ojo)),al=t>ALARMA?Math.exp(-(t-ALARMA)*2.2):0;crono(x,k,brinco(t-CLIC-.10)*(1-ss(24.16,24.28,t)),q,'desde que ves la cara',al);}
  /* y al final también se cierran los párpados de quien mira */parpados(x,k,Math.pow(cl((t-CIERRA[0])/(CIERRA[1]-CIERRA[0])),1.7));}
