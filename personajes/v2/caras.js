/* La cara de cada quien: forma, colores y medidas. Cambiar aquí es "volver a esculpir" al personaje. */
import * as THREE from 'three';
import {smin,smax,elipsoide,esfera,capsula,gauss,ss,lerp} from './sdf.js';
const L=(h)=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};

/* ---------- Don Chepe: quijada ancha, cachetes, narizota y ojos de buena gente ---------- */
const CH={ojo:[0.068,0.030,0.119],R:0.0445};
function formaChepe(x,y,z){const a=Math.abs(x);
  let d=elipsoide(a,y,z,0,0.052,-0.014,0.174,0.158,0.178);
  d=smin(d,elipsoide(a,y,z,0,-0.082,0.010,0.158,0.116,0.140),0.085);
  d=smin(d,esfera(a,y,z,0.072,-0.112,0.052,0.074),0.07);
  d=smin(d,esfera(a,y,z,0.090,-0.050,0.092,0.066),0.05);
  d=smin(d,elipsoide(a,y,z,0,-0.166,0.082,0.082,0.046,0.058),0.07);
  d=smin(d,capsula(a,y,z,0,0.086,0.138,0.092,0.080,0.110,0.031,0.028),0.045);
  d=smin(d,elipsoide(a,y,z,0,-0.100,0.108,0.086,0.050,0.054),0.045);
  d=smax(d,-esfera(a,y,z,CH.ojo[0],CH.ojo[1],0.196,0.050),0.036);
  d=smin(d,esfera(a,y,z,CH.ojo[0],CH.ojo[1],CH.ojo[2],CH.R-0.0015),0.015);
  d=smin(d,capsula(a,y,z,0,0.056,0.142,0,-0.004,0.170,0.019,0.027),0.032);
  d=smin(d,elipsoide(a,y,z,0,-0.018,0.184,0.043,0.038,0.040),0.022);
  d=smin(d,esfera(a,y,z,0.037,-0.028,0.166,0.0225),0.018);
  return d;}
const cp={piel:L('#a9714f'),rojo:L('#b2543f'),osc:L('#7c4a35'),nariz:L('#b55843'),claro:L('#bb835f')};
export const CARA_CHEPE={forma:formaChepe,piel:cp,ojo:{...CH,x:CH.ojo[0],y:CH.ojo[1],z:CH.ojo[2],giro:0.10,grueso:0.062,gruesoInf:0.040,hueco:{arriba:0.90,abajo:-0.72,ancho:1.05,suave:0.46},
    abre:0.50,baja:-0.50,tilt:-0.10,junta:-0.04,A:1.14,redondo:0.58,filo:L('#8e4c37'),iris:{iris:'#3b200e',iris2:'#70421d',radio:0.246,pupila:0.43,borde:'#1a0c06'}},
  boca:{y:-0.110,W:0.052,HU:0.010,HL:0.0145,curva:0.006,bulto:0.0085},bisagra:[-0.030,-0.004],centro:[0,-0.03,0.0],
  ceja:{y:0.086},cachete:[0.092,-0.046,0.125],nariz:[0,-0.018,0.190],labio:L('#92503f'),labioK:0.8,abre:0.58,cae:0.042,recorre:0.004,bostezoAncho:-0.010,dientes:{n:12,oro:8,color:0xefe5d0},
  color(o,x,y,z,n){const a=Math.abs(x);o[0]=cp.piel[0];o[1]=cp.piel[1];o[2]=cp.piel[2];
    mz(o,cp.rojo,0.50*gauss((a-0.098)**2+(y+0.040)**2*1.3+(z-0.12)**2*0.5,0.042));mz(o,cp.nariz,0.66*gauss(x*x+(y+0.022)**2+(z-0.198)**2,0.038));
    mz(o,cp.osc,0.45*gauss((a-0.068)**2*0.8+(y-0.016)**2*1.6+(z-0.15)**2*0.4,0.042));mz(o,cp.claro,0.35*gauss(x*x+(y-0.125)**2+(z-0.15)**2,0.06));
    mz(o,cp.osc,0.45*ss(-0.12,-0.21,y)*ss(0.06,-0.02,z));}};

/* ---------- Lupe: cara redonda, ojos grandes y curiosos, nariz de botón ---------- */
const LU={ojo:[0.068,0.018,0.106],R:0.0525};
function formaLupe(x,y,z){const a=Math.abs(x);
  let d=elipsoide(a,y,z,0,0.044,-0.010,0.168,0.156,0.170);
  d=smin(d,elipsoide(a,y,z,0,-0.064,0.016,0.130,0.100,0.124),0.09);
  d=smin(d,esfera(a,y,z,0.046,-0.090,0.056,0.055),0.07);
  d=smin(d,esfera(a,y,z,0.082,-0.046,0.080,0.060),0.05);
  d=smin(d,elipsoide(a,y,z,0,-0.142,0.086,0.042,0.034,0.042),0.055);
  d=smin(d,elipsoide(a,y,z,0,-0.090,0.106,0.066,0.040,0.040),0.045);
  d=smax(d,-esfera(a,y,z,LU.ojo[0],LU.ojo[1]+0.002,0.194,0.054),0.036);
  d=smin(d,esfera(a,y,z,LU.ojo[0],LU.ojo[1],LU.ojo[2],LU.R-0.0018),0.015);
  d=smin(d,capsula(a,y,z,0,0.026,0.142,0,-0.022,0.160,0.010,0.012),0.030);
  d=smin(d,esfera(a,y,z,0,-0.027,0.1690,0.0172),0.015);
  d=smin(d,esfera(a,y,z,0.0135,-0.031,0.1600,0.0098),0.011);
  return d;}
const lp={piel:L('#cf9670'),rojo:L('#dc7466'),osc:L('#ab7155'),nariz:L('#d58a70'),claro:L('#dba983')};
export const CARA_LUPE={forma:formaLupe,piel:lp,ojo:{...LU,x:LU.ojo[0],y:LU.ojo[1],z:LU.ojo[2],giro:0.11,grueso:0.056,gruesoInf:0.024,hueco:{arriba:1.06,abajo:-0.64,ancho:1.04,suave:0.50},
    abre:0.66,baja:-0.54,tilt:0.09,junta:-0.04,A:1.16,redondo:0.56,filo:L('#a5624b'),iris:{iris:'#4a2611',iris2:'#8b5023',radio:0.244,pupila:0.41,borde:'#1c0e07'}},
  arco:0.60,boca:{y:-0.092,W:0.0405,HU:0.0092,HL:0.0126,curva:0.0085,bulto:0.0080},bisagra:[-0.028,-0.004],centro:[0,-0.03,0.0],
  ceja:{y:0.086},cachete:[0.086,-0.048,0.112],nariz:[0,-0.028,0.172],labio:L('#c4574f'),labioK:0.86,abre:0.50,cae:0.034,recorre:0.004,bostezoAncho:-0.006,dientes:{n:14,alto:0.0172,parejo:1,junto:0.0016,baja:0.0045,color:0xfaf5ea},
  color(o,x,y,z,n){const a=Math.abs(x);o[0]=lp.piel[0];o[1]=lp.piel[1];o[2]=lp.piel[2];
    mz(o,lp.rojo,0.84*gauss((a-0.092)**2+(y+0.040)**2*1.5+(z-0.11)**2*0.5,0.034));mz(o,lp.nariz,0.42*gauss(x*x+(y+0.030)**2+(z-0.182)**2,0.026));
    mz(o,lp.osc,0.24*gauss((a-0.068)**2*0.8+(y-0.046)**2*1.7+(z-0.13)**2*0.4,0.036));mz(o,lp.claro,0.35*gauss(x*x+(y-0.10)**2+(z-0.15)**2,0.06));
    mz(o,lp.osc,0.40*ss(-0.11,-0.18,y)*ss(0.05,-0.02,z));}};
