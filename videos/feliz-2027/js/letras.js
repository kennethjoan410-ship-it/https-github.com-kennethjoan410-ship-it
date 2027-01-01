/* Las letras del final: «¡Feliz Año Nuevo!» cae letra por letra al golpe de la música, arriba del 2027 de cohetes. */
import {cl,ss} from '../../../personajes/v2/sdf.js';
import {GRAN,BEAT} from './guion.js';
const LINEAS=[['¡Feliz',GRAN+BEAT,150,330],['Año Nuevo!',GRAN+BEAT*2,172,492]];
const cae=(u)=>{if(u<=0)return 0;const e=Math.exp(-8*u);return 1-e*(Math.cos(17*u)+.3*Math.sin(17*u));};
export function letras(x,t,k=1){if(t<LINEAS[0][1])return;x.save();x.scale(k,k);x.textAlign='left';x.textBaseline='alphabetic';x.lineJoin='round';
  for(const [txt,t0,tam,y] of LINEAS){x.font=`900 ${tam}px Marca`;x.letterSpacing='-2px';const A=x.measureText(txt).width;let a=540-A/2;[...txt].forEach((c,i)=>{const w=x.measureText(c).width,u=t-t0-i*.045,s=cae(u);if(u>0){const fl=Math.sin(t*2.1-i*.5)*4*ss(.5,1.2,u);x.save();x.translate(a+w/2,y+fl);x.scale(s,s);x.rotate((1-cl(u/.25))*(i%2?.35:-.35));x.globalAlpha=cl(u/.06);
      x.shadowColor='rgba(6,4,30,.75)';x.shadowBlur=26*k;x.shadowOffsetY=8*k;x.lineWidth=15;x.strokeStyle='#2b1552';x.strokeText(c,-w/2,0);x.shadowColor='transparent';const g=x.createLinearGradient(0,-tam*.74,0,tam*.06);g.addColorStop(0,'#fffdf2');g.addColorStop(.48,'#ffe08a');g.addColorStop(.54,'#ffb52e');g.addColorStop(1,'#ffe9a8');x.fillStyle=g;x.fillText(c,-w/2,0);
      /* brillo que pasa de lado a lado */const br=Math.exp(-(((t-t0-1.0)*9-i*1.0)**2)/1.6);if(br>.02){x.globalAlpha=br*.85;x.fillStyle='#ffffff';x.fillText(c,-w/2,0);}x.restore();}a+=w;});}
  x.restore();}
