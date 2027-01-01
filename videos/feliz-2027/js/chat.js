/* El chat del principio (diseño propio): llega la pregunta, contestan «¡Aquí va! 🎉» y la reacción explota. Se dibuja a mano en un lienzo de 1080 x 1920. */
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {GLOBO,REACCION,PUM} from './guion.js';
const W=1080,H=1920,TAU=Math.PI*2;
export const REAC=[596,1094];/* dónde cae la reacción, en píxeles */
const caja=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);};
/* dibujitos del fondo: estrella, corazón, cohete que revienta, volcán, teclas de marimba, hueso, nota y bola */
const DIB=[(x)=>{x.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=i%2?.16:.5;x.lineTo(Math.sin(a)*r,-Math.cos(a)*r);}x.closePath();x.stroke();},
  (x)=>{x.beginPath();x.moveTo(0,.38);x.bezierCurveTo(-.75,-.10,-.38,-.58,0,-.22);x.bezierCurveTo(.38,-.58,.75,-.10,0,.38);x.stroke();},
  (x)=>{for(let i=0;i<9;i++){const a=i/9*TAU;x.beginPath();x.moveTo(Math.cos(a)*.18,Math.sin(a)*.18);x.lineTo(Math.cos(a)*(i%2?.5:.38),Math.sin(a)*(i%2?.5:.38));x.stroke();}},
  (x)=>{x.beginPath();x.moveTo(-.55,.35);x.quadraticCurveTo(-.2,.1,-.12,-.35);x.lineTo(.12,-.35);x.quadraticCurveTo(.2,.1,.55,.35);x.closePath();x.stroke();x.beginPath();x.arc(.05,-.55,.09,0,TAU);x.stroke();},
  (x)=>{for(let i=0;i<4;i++){x.beginPath();x.roundRect(-.5+i*.27,-.42+i*.07,.19,.84-i*.14,.05);x.stroke();}},
  (x)=>{x.beginPath();x.moveTo(-.28,-.09);x.lineTo(.28,-.09);x.arc(.36,-.15,.12,2.2,7.2-TAU+1.2);x.arc(.36,.13,.12,-1.4,2.6);x.lineTo(-.28,.09);x.arc(-.36,.15,.12,-1,3.3);x.arc(-.36,-.13,.12,2.0,5.6);x.closePath();x.stroke();},
  (x)=>{x.beginPath();x.ellipse(-.20,.32,.16,.12,-.3,0,TAU);x.stroke();x.beginPath();x.moveTo(-.05,.28);x.lineTo(-.05,-.45);x.lineTo(.35,-.32);x.lineTo(.35,-.12);x.lineTo(-.05,-.25);x.stroke();},
  (x)=>{x.beginPath();x.arc(0,.05,.40,0,TAU);x.stroke();for(const k of [-.5,0,.5]){x.beginPath();x.ellipse(0,.05,.40*Math.abs(k||.001),.40,0,0,TAU);x.stroke();x.beginPath();x.moveTo(-.40*Math.cos(k),.05+.40*Math.sin(k));x.lineTo(.40*Math.cos(k),.05+.40*Math.sin(k));x.stroke();}x.beginPath();x.moveTo(0,-.35);x.lineTo(0,-.60);x.stroke();}];
const salta=(u)=>{if(u<=0)return 0;const e=Math.exp(-7.5*u);return 1-e*(Math.cos(15*u)+.35*Math.sin(15*u));};/* llega, se pasa tantito y se acomoda */
export function crearChat(){
  const F=document.createElement('canvas');F.width=W;F.height=H;{const x=F.getContext('2d');const g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,'#2a2460');g.addColorStop(.5,'#1a1d52');g.addColorStop(1,'#101437');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.lineCap=x.lineJoin='round';let k=0;for(let j=-1;j<14;j++)for(let i=-1;i<8;i++){const a=azar(k*1.7),b=azar(k*3.1);x.save();x.translate(i*158+(j%2?79:0)+(a-.5)*46,j*150+(b-.5)*46);x.rotate((a-.5)*1.1);const s=70+26*b;x.scale(s,s);x.lineWidth=.060;x.strokeStyle=`rgba(168,176,255,${.13+.06*b})`;DIB[(k*5+j)%8<0?0:(k*5+j)%8](x);x.restore();k++;}}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const sombra=(o,b,y)=>{x.shadowColor=o;x.shadowBlur=b;x.shadowOffsetY=y;},sin=()=>{x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;};
  const emo=(e,a,b,s,g=0,al=1)=>{x.save();x.globalAlpha=al;x.translate(a,b);x.rotate(g);x.font=`${s}px "Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,0,s*.06);x.restore();};
  function dibuja(t){x.drawImage(F,0,0);x.textBaseline='alphabetic';
    /* arriba: con quién se está hablando */
    sombra('rgba(0,0,0,.35)',30,10);caja(x,40,96,1000,150,75);x.fillStyle='#37307a';x.fill();sin();x.beginPath();x.arc(118,171,54,0,TAU);const ga=x.createLinearGradient(70,120,170,225);ga.addColorStop(0,'#ffb347');ga.addColorStop(1,'#ff5f6d');x.fillStyle=ga;x.fill();emo('🐶',118,171,70);
    x.textAlign='left';x.fillStyle='#ffffff';x.font='800 46px Marca';x.fillText('Chepe, Lupe y Canelo',200,166);x.fillStyle='#a9f5c4';x.font='700 32px Marca';x.fillText(t<GLOBO?'escribiendo…':'en línea',200,211);
    /* abajo: donde se escribe */
    caja(x,40,1730,850,116,58);x.fillStyle='#37307a';x.fill();x.fillStyle='rgba(214,210,255,.62)';x.font='700 40px Marca';x.fillText('Escribe un mensaje',104,1802);x.beginPath();x.arc(976,1788,58,0,TAU);x.fillStyle='#ffb13b';x.fill();x.save();x.translate(976,1788);x.scale(54,54);x.lineWidth=.13;x.strokeStyle='#3a2050';x.lineJoin='round';DIB[0](x);x.restore();
    /* la pregunta */
    sombra('rgba(0,0,0,.35)',26,10);{const g=x.createLinearGradient(330,640,1030,840);g.addColorStop(0,'#ff6fa8');g.addColorStop(1,'#8a5bff');x.fillStyle=g;x.beginPath();x.roundRect(318,636,712,236,[56,56,16,56]);x.fill();}sin();
    x.fillStyle='#fff';x.font='800 62px Marca';x.textAlign='left';x.fillText('¿Y mi animación',366,724);x.fillText('de Año Nuevo?',366,802);emo('🥲',366+x.measureText('de Año Nuevo?').width+54,780,72);x.font='700 28px Marca';x.fillStyle='rgba(255,255,255,.78)';x.textAlign='right';x.fillText('12:00 a. m.',990,850);
    /* los tres puntitos y luego la respuesta */
    if(t<GLOBO){const k=salta((t+.55)*1.2);x.save();x.translate(50,936);x.scale(k,k);sombra('rgba(0,0,0,.35)',24,10);x.beginPath();x.roundRect(0,0,214,112,[52,52,52,16]);x.fillStyle='#fff7ea';x.fill();sin();for(let i=0;i<3;i++){const b=Math.max(0,Math.sin((t*2.4-i*.16)*TAU));x.beginPath();x.arc(60+i*47,58-15*b,14,0,TAU);x.fillStyle=`rgba(74,52,130,${.45+.55*b})`;x.fill();}x.restore();}
    else{const k=lerp(.45,1,salta(t-GLOBO)),te=t>PUM?Math.exp(-(t-PUM)*9)*14*Math.sin((t-PUM)*70):0;x.save();x.translate(50+te,936+160);x.scale(k,k);x.translate(0,-160);sombra('rgba(0,0,0,.35)',26,10);x.beginPath();x.roundRect(0,0,560,160,[56,56,56,16]);x.fillStyle='#fff7ea';x.fill();sin();x.textAlign='left';x.fillStyle='#3a2468';x.font='900 72px Marca';x.fillText('¡Aquí va!',50,106);emo('🎉',50+x.measureText('¡Aquí va!').width+62,78,82);x.restore();}
    /* la reacción: cae, tiembla y revienta */
    if(t>=REACCION){const [a,b]=REAC,u=t-REACCION,car=ss(REACCION+.22,PUM,t),k=salta(u)*(1+.55*car*car),pf=cl((t-PUM)/.16);if(u<.34){x.beginPath();x.arc(a,b,40+190*ss(0,.34,u),0,TAU);x.lineWidth=14*(1-u/.34);x.strokeStyle=`rgba(255,209,102,${.9*(1-u/.34)})`;x.stroke();}
      if(t<PUM){x.save();x.translate(a+7*car*Math.sin(t*92),b+6*car*Math.cos(t*83));x.scale(k,k);sombra('rgba(0,0,0,.4)',20,8);x.beginPath();x.arc(0,0,58,0,TAU);x.fillStyle='#4a3f9c';x.fill();sin();x.lineWidth=6;x.strokeStyle='#1d1b50';x.stroke();emo('🎉',0,-2,74,.14*car*Math.sin(t*60));x.restore();}
      else if(pf<1){x.beginPath();x.arc(a,b,70+420*pf,0,TAU);x.lineWidth=46*(1-pf);x.strokeStyle=`rgba(255,240,200,${.85*(1-pf)})`;x.stroke();}}}
  return {c,dibuja};}
