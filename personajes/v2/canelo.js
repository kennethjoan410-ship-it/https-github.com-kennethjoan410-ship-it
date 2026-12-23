/* Canelo: el perro color canela de Don Chepe. Está sentado, mueve la cola, para las orejas, jadea y bosteza. No habla.
   Coordenadas: +z hacia donde mira, origen en el piso. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,gauss,elipsoide,esfera,capsula,malla,oclusion,ruido,podar} from './sdf.js';
import {piel,pelaje,mojado} from './materiales.js';
import {crearOjo} from './ojos.js';
import {geoDe} from './boca.js';
import {Hoja,V3,BA,PI} from './cuerpo.js';
import {lin} from './peinado.js';
const CA=lin('#ab6431'),OS=lin('#7d4220'),CR=lin('#f6e6ca'),LB=lin('#2c1814'),ADE=lin('#a8434a');
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};
/* bisagra de la quijada (y,z) y qué tan abierta se esculpió la boca */
const HY=-0.044,HZ=0.010,A0=0.42,AU=0.05,CUE=[0,0.345,0.030],CEN=[0,0.428,0.066],OJ={x:0.0435,y:0.0240,z:0.0620,R:0.0305};
const baja=(y,z,a)=>{const dy=y-HY,dz=z-HZ,c=Math.cos(a),s=Math.sin(a);return [HY+dy*c-dz*s,HZ+dz*c+dy*s];};

const sube=(a)=>0.0115*ss(0.012,0.046,a);// las comisuras suben: sonríe solito
function hueco(x,y,z){const a=Math.abs(x),li=sube(a),q=baja(y,z,-A0),ca=Math.cos(AU),sa=Math.sin(AU);const dU=(y-HY-li)*ca+(z-HZ)*sa,dL=-((q[0]-HY-li)*ca+(q[1]-HZ)*sa);const r=Math.hypot(y-HY,z-HZ);
  let c=smax(smax(dU,dL,0.006),smax(0.062-r,a-0.0475,0.012),0.012);
  c=smin(c,elipsoide(x,y,z,0,-0.044,0.102,0.0235,0.0150,0.050),0.006);c=smin(c,elipsoide(x,q[0],q[1],0,-0.053,0.094,0.0205,0.0085,0.048),0.005);
  return smin(c,capsula(x,y,z,0,-0.062,0.074,0,-0.052,-0.010,0.022,0.018),0.012);}
function afuera(x,y,z){const a=Math.abs(x);
  let d=elipsoide(a,y,z,0,0.004,-0.012,0.099,0.090,0.096);
  d=smin(d,elipsoide(a,y,z,0,0.040,0.026,0.074,0.054,0.058),0.05);
  d=smin(d,elipsoide(a,y,z,0.056,-0.028,0.026,0.044,0.042,0.054),0.05);
  d=smin(d,capsula(a,y,z,0,-0.014,0.070,0,-0.019,0.146,0.041,0.0325),0.042);
  d=smin(d,capsula(a,y,z,0.0190,-0.032,0.075,0.0155,-0.034,0.151,0.0260,0.0225),0.018);
  d+=0.004*gauss(x*x,0.004)*ss(0.150,0.172,z)*ss(-0.012,-0.030,y);
  d=smin(d,elipsoide(a,y,z,0.040,0.058,0.066,0.022,0.011,0.017),0.022);
  d=smax(d,-esfera(a,y,z,OJ.x+0.002,OJ.y,OJ.z+0.040,0.0250),0.018);d=smin(d,esfera(a,y,z,OJ.x,OJ.y,OJ.z,OJ.R-0.001),0.009);
  const q=baja(y,z,-A0);let j=capsula(a,q[0],q[1],0.0210,-0.066,0.030,0.0110,-0.0665,0.130,0.0215,0.0170);j=smin(j,capsula(a,q[0],q[1],0,-0.070,0.030,0,-0.069,0.128,0.022,0.0165),0.016);
  d=smin(d,j,0.014);return smin(d,elipsoide(a,y,z,0,-0.064,-0.012,0.060,0.040,0.050),0.045);}
const cabeza=(x,y,z)=>smax(afuera(x,y,z),-hueco(x,y,z),0.0045);

function cuerpo(x,y,z){const a=Math.abs(x);
  let d=elipsoide(a,y,z,0,0.212,0.026,0.080,0.090,0.076);
  d=smin(d,elipsoide(a,y,z,0,0.135,-0.022,0.086,0.096,0.088),0.06);
  d=smin(d,elipsoide(a,y,z,0,0.084,-0.075,0.090,0.080,0.082),0.05);
  d=smin(d,elipsoide(a,y,z,0.080,0.078,-0.012,0.040,0.066,0.078),0.022);
  d=smin(d,capsula(a,y,z,0.092,0.0215,0.018,0.102,0.0205,0.086,0.0215,0.0225),0.022);
  d=smin(d,capsula(a,y,z,0.045,0.190,0.052,0.046,0.034,0.092,0.0285,0.0215),0.026);
  d=smin(d,elipsoide(a,y,z,0.047,0.0205,0.107,0.0265,0.0205,0.0330),0.014);
  for(const [px,pz,w] of [[0.047,0.142,0.0088],[0.102,0.110,0.0078]])for(const s of [-1,1]){const dx=a-(px+s*w);d+=0.0040*Math.exp(-(dx*dx)/(0.0022*0.0022))*ss(pz-0.030,pz-0.008,z)*ss(0.040,0.026,y);}
  d=smin(d,capsula(a,y,z,0,0.250,0.018,0,0.345,0.040,0.064,0.056),0.045);
  return smax(d,-y+0.001,0.006);}

/* pasa una malla a geometría con todo lo que pide el pelaje */
function peluda(m,{f,color,largo,peina,ao,alc=0.05}){const n=m.pos.length/3,A=new Float32Array(n),L=new Float32Array(n),C=new Float32Array(n*3),P=new Float32Array(n*3),c=[1,1,1];
  for(let i=0;i<n;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],q=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]];A[i]=oclusion(ao||f,p,q,alc,1.15);color(c,p[0],p[1],p[2],q);{const me=1+0.16*(0.6*ruido(p[0]*62,p[1]*62,p[2]*62)+0.4*ruido(p[0]*140,p[1]*140,p[2]*140));C.set([c[0]*me,c[1]*me,c[2]*me],i*3);}L[i]=largo(p[0],p[1],p[2],q);const w=peina(p[0],p[1],p[2]);const k=w[0]*q[0]+w[1]*q[1]+w[2]*q[2];let a=w[0]-q[0]*k,b=w[1]-q[1]*k,e=w[2]-q[2]*k;const l=Math.hypot(a,b,e)||1;P[i*3]=a/l;P[i*3+1]=b/l;P[i*3+2]=e/l;}
  return geoDe(m,{aRest:BA(new Float32Array(m.pos),3),aAO:BA(A,1),aLargo:BA(L,1),color:BA(C,3),aPeina:BA(P,3)});}
/* oreja y cola: telas dobles que se doblan, con el pelo peinado a lo largo */
class Peluda extends Hoja{constructor(o){super({...o,mat:null});const n=this.nu*this.nv;this.pe=BA(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);this.g.setAttribute('aPeina',this.pe);const L=new Float32Array(n);for(let j=0;j<this.nv;j++)for(let i=0;i<this.nu;i++)L[j*this.nu+i]=o.largo(o.cierra?i/this.nu:i/(this.nu-1),j/(this.nv-1));this.g.setAttribute('aLargo',BA(L,1));this.g.boundingSphere=new THREE.Sphere(V3(),1.5);this.p=pelaje(this.g,o.pelo);}
  poner(fn){super.poner(fn);const {nu,nv,P}=this,W=this.pe.array;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=(Math.min(j+1,nv-1)*nu+i)*3,b=(Math.max(j-1,0)*nu+i)*3,k=(j*nu+i)*3;const x=P[a]-P[b],y=P[a+1]-P[b+1],z=P[a+2]-P[b+2],l=Math.hypot(x,y,z)||1;W[k]=x/l;W[k+1]=y/l;W[k+2]=z/l;}this.pe.needsUpdate=true;}}

export function crearCanelo(){
  const root=new THREE.Group(),cab=new THREE.Group();root.add(cab);cab.position.set(...CEN);
  /* cabeza */
  const uB={uQ:{value:0}};const PARS=`uniform float uQ;`;
  /* la quijada gira completa en el hocico; en los cachetes el giro se reparte para que la piel se estire y no se marque una raya */
  const DEF=`vec2 d=p.yz-vec2(${HY.toFixed(4)},${HZ.toFixed(4)});float ax=abs(p.x),an=atan(-(d.x-.0115*smoothstep(.012,.046,ax)),d.y),ca=smoothstep(.040,.062,ax);
    float w=mix(smoothstep(${(AU+0.05).toFixed(3)},${(AU+A0-0.03).toFixed(3)},an),smoothstep(${(AU-0.38).toFixed(3)},${(AU+A0+0.42).toFixed(3)},an),ca)*(1.-smoothstep(1.15,2.15,an));
    float b=uQ*w*(1.+.20*smoothstep(.008,.036,ax)*(1.-ca)*smoothstep(-.28,-.46,uQ)),cb=cos(b),sb=sin(b);p.y=${HY.toFixed(4)}+d.x*cb-d.y*sb;p.z=${HZ.toFixed(4)}+d.y*cb+d.x*sb;return p;`;
  const cerrada=(x,y,z)=>{const a=Math.abs(x),dx=y-HY,dy=z-HZ,an=Math.atan2(-(dx-sube(a)),dy),w=lerp(ss(AU+0.05,AU+A0-0.03,an),ss(AU-0.38,AU+A0+0.42,an),ss(0.040,0.062,a))*(1-ss(1.15,2.15,an)),b=(-A0-0.05)*w,c=Math.cos(b),e=Math.sin(b);return [HY+dx*c-dy*e,HZ+dy*c+dx*e];};
  const mC=malla(cabeza,[-0.118,-0.150,-0.125],[0.118,0.112,0.190],0.0042);
  const dentro=(x,y,z)=>1-ss(0.0012,0.0048,Math.abs(hueco(x,y,z)));
  const oC={f:cabeza,alc:0.045,
    color:(o,x,y,z,n)=>{const a=Math.abs(x);o[0]=CA[0];o[1]=CA[1];o[2]=CA[2];mz(o,OS,0.55*ss(0.02,0.085,y)*gauss(x*x,0.055)*ss(0.09,0.02,z));
      const [yc,zc]=cerrada(x,y,z);let c=ss(0.094,0.130,zc+0.25*(-yc-0.02));c=Math.max(c,ss(-0.006,-0.046,yc+0.16*(zc-0.055)+0.006*(ruido(x*90,y*90,z*90)-0.5))*ss(-0.040,0.045,zc)*0.97);c=Math.max(c,ss(0.0165,0.0085,a+0.05*Math.max(y-0.03,0))*ss(0.055,0.075,z)*ss(0.085,0.06,y));c=Math.max(c,gauss((a-0.036)**2+(y-0.064)**2*1.6,0.0125)*1.15*ss(0.04,0.06,z));mz(o,CR,cl(c));
      const h=dentro(x,y,z)*(1-ss(0.118,0.140,z)*ss(-0.080,-0.066,y+(z-0.13)*0.35)*(1-ss(AU+0.10,AU+0.30,Math.atan2(-(y-HY),z-HZ))));if(h>0){const ex=afuera(x,y,z);const hondo=ss(-0.002,-0.012,ex);const q=[lerp(LB[0],ADE[0],hondo),lerp(LB[1],ADE[1],hondo),lerp(LB[2],ADE[2],hondo)];const osc=lerp(1,0.16,ss(0.085,0.010,z));mz(o,[q[0]*osc,q[1]*osc,q[2]*osc],h);}},
    largo:(x,y,z)=>{const a=Math.abs(x);let l=0.0125;l=lerp(l,0.0190,gauss((a-0.075)**2+(y+0.045)**2+(z-0.0)**2,0.045));l=lerp(l,0.0050,ss(0.070,0.125,z));l=lerp(l,0.0070,ss(0.045,0.075,z)*ss(-0.03,0.0,y));const e=Math.hypot(a-OJ.x,y-OJ.y,z-OJ.z);l*=ss(OJ.R*1.02,OJ.R*1.34,e);l*=1-dentro(x,y,z);l*=ss(0.021,0.031,Math.hypot(x,(y+0.004)*1.25,z-0.172));return Math.max(l,0);},
    peina:(x,y,z)=>{const dx=x*1.5,dy=(y+0.01)*0.9-0.030*ss(0.02,-0.08,y)-0.02,dz=z-0.185;const l=Math.hypot(dx,dy,dz)||1;return [dx/l,dy/l,dz/l];}};const gC=peluda(mC,oC),gC2=peluda(malla(cabeza,[-0.118,-0.150,-0.125],[0.118,0.112,0.190],0.0066),oC);
  const pC=pelaje(gC,{key:'cab',deforma:DEF,pars:PARS,uniforms:uB,gruesa:gC2,celda:0.0028});cab.add(pC);
  /* cuerpo: el cuello sigue a la cabeza y el pecho respira */
  const uK={uCab:{value:new THREE.Matrix4()},uAire:{value:0},uVa:{value:new THREE.Vector2()}};
  const PARK='uniform mat4 uCab;uniform float uAire;uniform vec2 uVa;';const DEK=`float g=exp(-pow((p.y-.20)/.085,2.));p.xz=vec2(0.,.0)+(p.xz-vec2(0.,.0))*(1.+uAire*g*.07);float h=smoothstep(.03,.34,p.y);p.x+=uVa.x*h;p.z+=uVa.y*h;float w=smoothstep(.262,.350,p.y)*smoothstep(-.12,-.02,p.z);vec3 q=(uCab*vec4(p,1.)).xyz;return mix(p,q,w);`;
  const mK=malla(cuerpo,[-0.150,-0.004,-0.175],[0.150,0.420,0.165],0.0056);const junto=(x,y,z)=>Math.min(cuerpo(x,y,z),afuera(x-CEN[0],y-CEN[1],z-CEN[2]));
  const oK={f:cuerpo,ao:junto,alc:0.07,
    color:(o,x,y,z,n)=>{const a=Math.abs(x);o[0]=CA[0];o[1]=CA[1];o[2]=CA[2];mz(o,OS,0.62*ss(0.0,-0.09,z)*ss(0.06,0.16,y)*gauss(x*x,0.07));let c=ss(0.050,0.082,z+0.02*Math.sin(y*60)-0.45*a)*ss(0.05,0.10,y);c=Math.max(c,ss(0.062,0.046,y+0.004*Math.sin(x*300))*ss(0.0,0.03,z)*(a<0.075?1:ss(0.030,0.055,z)));mz(o,CR,cl(c));},
    largo:(x,y,z)=>{const a=Math.abs(x);let l=0.0160;l=lerp(l,0.0250,ss(0.045,0.080,z-0.3*a)*ss(0.10,0.17,y));l=lerp(l,0.0075,ss(0.075,0.045,y)*ss(0.02,0.05,z));l=lerp(l,0.0038,ss(0.040,0.028,y)*ss(0.05,0.07,z));l*=ss(0.0,0.012,y);l*=1-0.8*ss(0.36,0.40,y);l=lerp(l,0.0040,ss(0.280,0.297,y)*ss(0.340,0.324,y));l=lerp(l,0.0042,ss(0.040,0.024,a)*ss(0.222,0.246,y)*ss(0.02,0.05,z));/* pelo bajito donde cuelga la placa */return l;},
    peina:(x,y,z)=>{const w=[x*2.2,-1,-0.25];const l=Math.hypot(...w);return w.map(v=>v/l);}};const enCab=(x,y,z)=>y<0.30?1:afuera(x-CEN[0],y-CEN[1],z-CEN[2]);const gK=peluda(podar(mK,enCab,0.010),oK),gK2=peluda(podar(malla(cuerpo,[-0.150,-0.006,-0.175],[0.150,0.420,0.165],0.0094),enCab,0.010),oK);
  const pK=pelaje(gK,{key:'cue',deforma:DEK,pars:PARK,uniforms:uK,gruesa:gK2,capas:12,celda:0.0033});root.add(pK);
  /* ojos */
  const mp=piel({});const base={...OJ,giro:0.10,grueso:0.075,abre:0.64,baja:-0.56,tilt:-0.06,junta:-0.05,A:1.16,redondo:0.58,piel:CA.map((v,i)=>lerp(v,OS[i],0.55)*0.72),filo:lin('#2a1510'),iris:{iris:'#2e170b',iris2:'#6b3d1b',radio:0.345,pupila:0.50,borde:'#120805',blanco:'#efe6da'}};
  const oj=[1,-1].map(l=>crearOjo(base,l,mp,{lista:[],linea:0.075,color:0x1b0d09}));cab.add(oj[0].g,oj[1].g);
  for(const o of oj)for(const m of o.g.children.filter(c=>c.isMesh&&c.geometry.attributes.aZona)){const g=m.geometry,n=g.attributes.position.count,L=new Float32Array(n),P=new Float32Array(n*3),NU=44,NV=17;for(let i=0;i<n;i++){const v=Math.floor(i/NU)/(NV-1);L[i]=0.0042*ss(0.62,0.45,v);P[i*3+1]=-0.6;P[i*3+2]=-0.8;}g.setAttribute('aLargo',BA(L,1));g.setAttribute('aPeina',BA(P,3));const p=pelaje(g,{key:'par',capas:6,celda:0.0024});p.userData.base.castShadow=false;o.g.add(p);m.visible=false;}
  /* nariz */
  const fN=(x,y,z)=>{const a=Math.abs(x);let d=elipsoide(a,y,z,0,0.001,0,0.0205,0.0135,0.0120);d=smin(d,elipsoide(a,y,z,0.0125,-0.0035,-0.001,0.0105,0.0095,0.0105),0.008);d=smin(d,elipsoide(a,y,z,0,-0.009,-0.002,0.007,0.008,0.008),0.007);d=smax(d,-elipsoide(a,y,z,0.0122,-0.0045,0.0115,0.0042,0.0036,0.0080),0.003);d=smax(d,-capsula(a,y,z,0.0135,-0.0055,0.0085,0.0215,-0.0065,0.0035,0.0016,0.0010),0.002);return d+0.0016*gauss(x*x,0.0016)*ss(0.004,0.010,z)*ss(0.002,-0.004,y);};
  const nz=new THREE.Mesh(geoDe(malla(fN,[-0.027,-0.022,-0.018],[0.027,0.018,0.018],0.0012)),new THREE.MeshPhysicalMaterial({color:0x2a1815,roughness:0.42,clearcoat:0.85,clearcoatRoughness:0.22}));nz.position.set(0,-0.0040,0.1735);nz.rotation.x=-0.16;nz.castShadow=true;cab.add(nz);
  /* boca: colmillos arriba y abajo, lengua que se enrosca */
  const jaw=new THREE.Group();jaw.position.set(0,HY,HZ);cab.add(jaw);const jin=new THREE.Group();jin.position.set(0,-HY,-HZ);jaw.add(jin);
  const mD=new THREE.MeshPhysicalMaterial({color:0xfbf4e4,roughness:0.28,clearcoat:0.5});const col=(x,z,h,r)=>(a,b,c)=>{const v=cl((b+h)/h);const q=Math.hypot(a-x,c-z)-r*Math.pow(v,0.75)*1.0;return smax(smax(q*0.8,-b-h,0.002),b,0.002);};
  const fila=(L)=>(x,y,z)=>{const a=Math.abs(x);let d=9;for(const l of L)d=Math.min(d,col(...l)(a,y,z));return d;};
  const ta=fila([[0.0178,0.1500,0.0150,0.0046],[0.0028,0.1660,0.0056,0.0030],[0.0080,0.1645,0.0058,0.0030],[0.0128,0.1600,0.0062,0.0030],[0.0208,0.132,0.0070,0.0040],[0.0226,0.117,0.0078,0.0048],[0.0238,0.100,0.0085,0.0054]]),tb=fila([[0.0132,0.1385,0.0125,0.0040],[0.0025,0.1455,0.0045,0.0026],[0.0070,0.1445,0.0048,0.0026],[0.0160,0.122,0.0062,0.0037],[0.0185,0.107,0.0068,0.0043],[0.0200,0.091,0.0075,0.0048]]);
  /* encías: los dientes salen de algo, no cuelgan en el aire */
  const enc=(P)=>(x,y,z)=>{const a=Math.abs(x);let d=9;for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1];d=smin(d,capsula(a,y,z,A[0],A[2],A[1],B[0],B[2],B[1],A[3],B[3]),0.002);}return d;};/* [x, z, y, grueso] */
  const mE=new THREE.MeshPhysicalMaterial({color:0xa8433f,roughness:0.36,clearcoat:0.6,clearcoatRoughness:0.2});
  const eA=new THREE.Mesh(geoDe(malla(enc([[0,0.1610,0.0008,0.0036],[0.0080,0.1600,0.0008,0.0036],[0.0128,0.1558,0.0016,0.0042],[0.0176,0.1472,0.0030,0.0052],[0.0208,0.130,0.0030,0.0052],[0.0226,0.115,0.0030,0.0054],[0.0238,0.094,0.0030,0.0056]]),[-0.033,-0.006,0.084],[0.033,0.012,0.170],0.0015)),mE);
  const eB=new THREE.Mesh(geoDe(malla((x,y,z)=>enc([[0.0146,0.1300,0.0040,0.0036],[0.0160,0.122,0.0036,0.0042],[0.0185,0.107,0.0034,0.0046],[0.0200,0.088,0.0034,0.0048]])(x,-y,z),[-0.029,-0.012,0.078],[0.029,0.006,0.138],0.0015)),mE);
  const dA=new THREE.Mesh(geoDe(malla(ta,[-0.031,-0.018,0.088],[0.031,0.003,0.172],0.00125)),mD);dA.position.set(0,-0.0475,0);dA.rotation.x=0.02;cab.add(dA);dA.add(eA);const gB=geoDe(malla(tb,[-0.027,-0.015,0.080],[0.027,0.003,0.150],0.00125));const dB=new THREE.Mesh(gB,mD);dB.scale.y=-1;dB.material=mD.clone();dB.material.side=THREE.BackSide;dB.position.set(0,-0.0560,0);jin.add(dB);eB.position.set(0,-0.0560,0);jin.add(eB);
  /* la raíz de la lengua se pierde en lo oscuro de la garganta: donde el color es negro tampoco brilla */
  const mLen=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.34,clearcoat:0.7,clearcoatRoughness:0.2});mLen.onBeforeCompile=(q)=>{q.fragmentShader=q.fragmentShader.replace('vec3 outgoingLight = totalDiffuse','float hondo=smoothstep(0.05,0.50,vColor.r);totalSpecular*=hondo;material.clearcoat*=hondo;vec3 outgoingLight = totalDiffuse');};mLen.customProgramCacheKey=()=>'lenguaPerro';
  const NL=26,NR=40,le=new Hoja({nu:NL,nv:NR,cierra:true,mat:mLen,rest:()=>{},color:(u,v)=>{const s=Math.sin(u*2*PI)>0&&Math.abs(Math.cos(u*2*PI))<0.2?0.82:1,k=lerp(0.05,1,ss(0.05,0.44,v));return [0.80*s*k,0.24*s*k,0.27*s*k];}});jin.add(le.m);le.g.boundingSphere=new THREE.Sphere(V3(),0.6);
  const lengua=(saca,riza,baj)=>{const L=0.092+0.050*saca,pz=[],n=NR;let y=-0.0565,z=0.034,a=0;const pts=[];for(let j=0;j<n;j++){const v=j/(n-1);const hon=1-ss(0,0.30,v);pts.push([y-0.017*hon,z-0.022*hon,a]);const cur=riza*(-0.2*ss(0,0.4,v)+4.6*ss(0.50,1.0,v))-baj*2.6*ss(0.62,0.95,v);a=0.10*Math.sin(v*PI)-0.10+cur*0.62;y+=Math.sin(a)*L/(n-1);z+=Math.cos(a)*L/(n-1);}
    le.poner((u,v,o)=>{const k=Math.min(n-1,Math.round(v*(n-1))),p=pts[k],f=u*2*PI,c=Math.cos(f),s=Math.sin(f);const pu=Math.sqrt(Math.max(1-Math.pow(ss(0.70,1,v),2.4)*0.999,0));const w=lerp(0.0165,0.0185,ss(0.2,0.7,v))*Math.max(pu,0.03),h=lerp(0.0068,0.0042,v)*Math.max(pu,0.08);const sur=s>0?-0.0022*Math.exp(-c*c/0.05)*pu:0,al=0.0030*c*c*pu*(1-baj*0.6);const e=h*s+sur+al;o.set(w*c,p[0]+Math.cos(p[2])*e,p[1]-Math.sin(p[2])*e);});};
  /* orejas */
  const NE=30,NVe=22,oreja=(s)=>{const w=(v)=>0.0385*Math.pow(Math.sin(PI*(v*0.86+0.135)),0.72);const e=new Peluda({nu:NE,nv:NVe,cierra:true,rest:(u,v,o)=>{const f=u*2*PI;o[0]=Math.cos(f)*w(v)+s*0.3;o[1]=v*0.125;o[2]=Math.sin(f)*0.008+0.2;},ao:(u,v)=>lerp(0.55,1,ss(0,0.3,v)),color:(u,v)=>{const c=[...CA];mz(c,OS,0.55+0.35*v);if(Math.sin(u*2*PI)*-s>0.25)mz(c,lin('#c98a74'),0.6*ss(0.95,0.6,v));return c;},largo:(u,v)=>{const inn=Math.sin(u*2*PI)*-s>0.2;return (inn?0.0045:0.0100)*lerp(1,1.35,v);},pelo:{key:'ore',capas:9,celda:0.0026}});e.w=w;cab.add(e.p);return e;};
  const oI=oreja(1),oD=oreja(-1);const T=V3(),Pp=V3(),Wd=V3(),Nn=V3(),cen=V3(),ZZ=V3(0,0,1),ejeY=V3(0,1,0);
  const ponOreja=(e,s,alza,atras,ang)=>{const f0=lerp(0.86,0.20,alza)+ang*0.3,f1=lerp(2.78,1.75,alza)+ang;const L=0.125,n=NVe,C=[];cen.set(s*0.066,0.064,0.004-0.012*atras);for(let j=0;j<n;j++){const v=j/(n-1);const f=f0+(f1-f0)*ss(0.0,lerp(0.62,1.0,alza),v);T.set(s*Math.sin(f),Math.cos(f),0);Pp.set(s*Math.cos(f),-Math.sin(f),0);const ro=lerp(0.62,1.05,alza);Wd.copy(ZZ).multiplyScalar(Math.cos(ro)).addScaledVector(Pp,-Math.sin(ro));const yw=-s*(0.10+0.95*atras*ss(0,0.5,v));for(const q of [T,Wd])q.applyAxisAngle(ejeY,yw*-1);Nn.crossVectors(Wd,T).multiplyScalar(s);C.push([cen.clone(),Wd.clone(),Nn.clone()]);cen.addScaledVector(T,L/(n-1));}
    e.poner((u,v,o)=>{const k=Math.round(v*(n-1)),[c,W,N]=C[k],f=u*2*PI*-s,cx=Math.cos(f),sy=Math.sin(f),w=e.w(v);const th=0.0066*lerp(1.25,0.55,v)*Math.sqrt(Math.max(Math.sin(PI*Math.min(v*0.9+0.1,1)),0.02));const cop=0.012*(1-v*0.5)*(cx*cx-0.5);o.copy(c).addScaledVector(W,cx*w).addScaledVector(N,sy*th-cop);});};
  /* cola */
  const NC=20,NVc=30,cola=new Peluda({nu:NC,nv:NVc,cierra:true,rest:(u,v,o)=>{const f=u*2*PI;o[0]=Math.cos(f)*0.017+0.6;o[1]=v*0.21;o[2]=Math.sin(f)*0.017;},ao:(u,v)=>lerp(0.5,1,ss(0,0.25,v)),color:(u,v)=>{const c=[...CA];mz(c,OS,0.45*(1-ss(0.2,0.7,v)));mz(c,CR,ss(0.72,0.80,v+0.02*Math.sin(u*12)));return c;},largo:(u,v)=>lerp(0.014,0.024,ss(0.1,0.7,v))*lerp(1,0.75,ss(0.9,1,v)),pelo:{key:'col',capas:11,celda:0.0029}});root.add(cola.p);
  const ponCola=(a,sube)=>{const L=0.205,n=NVc,C=[];let p=V3(0,0.066,-0.142);const d=V3();for(let j=0;j<n;j++){const v=j/(n-1);const yaw=a*(0.45+0.85*v),el=lerp(0.35,0.55,sube)+(1.35+0.85*sube)*v+0.25*Math.sin(v*3)*sube;d.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),-Math.cos(yaw)*Math.cos(el));const X=V3(Math.cos(yaw),0,Math.sin(yaw)),Y=V3().crossVectors(d,X).normalize();C.push([p.clone(),X,Y]);p.addScaledVector(d,L/(n-1));}
    cola.poner((u,v,o)=>{const [c,X,Y]=C[Math.round(v*(n-1))],f=u*2*PI,r=lerp(0.0190,0.0165,v)*Math.sqrt(Math.max(1-Math.pow(ss(0.80,1,v),2)*0.98,0.02));o.copy(c).addScaledVector(X,Math.cos(f)*r).addScaledVector(Y,Math.sin(f)*r);});};
  /* collar con su engranaje */
  const co=new THREE.Group();root.add(co);const cu=new THREE.MeshPhysicalMaterial({color:0xc9302a,roughness:0.42,clearcoat:0.35});const tg=new THREE.TorusGeometry(0.0665,0.0066,14,64);tg.scale(1,1,2.1);tg.rotateX(PI/2);const an=new THREE.Mesh(tg,cu);an.castShadow=true;co.add(an);
  const or=new THREE.MeshPhysicalMaterial({color:0xffc443,metalness:1,roughness:0.22});
  const eng=(x,y,z)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x);let d=smax(r-(0.0185+0.0026*cl(1.6*Math.cos(a*8),-1,1)),Math.abs(z)-0.0028,0.0014);d=smax(d,0.0058-r,0.001);return Math.min(d,Math.hypot(Math.hypot(x,y-0.0235)-0.0052,z)-0.0013);};
  const pl=new THREE.Group();co.add(pl);pl.position.set(0,-0.006,0.0790);const mm=new THREE.Mesh(geoDe(malla(eng,[-0.024,-0.024,-0.005],[0.024,0.032,0.005],0.0009)),or);mm.position.y=-0.0290;mm.castShadow=true;pl.add(mm);
  const q=new THREE.Quaternion(),E=new THREE.Euler(),m4=new THREE.Matrix4(),v=V3(),q2=new THREE.Quaternion();
  /* e: {pos:[x,z], yaw, va:[lado,frente] (m), aire -1..1, cab:{incl,giro,lado}, boca 0..1, saca 0..1, riza 0..1, baja 0..1, ojos:{…}, mira:[x,y], orejas:[izq,der] 0..1, atras 0..1, orejaAng:[izq,der], cola: rad, colaSube 0..1, placa: rad} */
  function aplicar(e={}){root.position.set(e.pos?.[0]||0,e.pos?.[2]||0,e.pos?.[1]||0);root.rotation.y=e.yaw||0;const k=e.cab||{},va=e.va||[0,0];uK.uAire.value=e.aire||0;uK.uVa.value.set(va[0],va[1]);
    q.setFromEuler(E.set(k.incl||0,k.giro||0,k.lado||0,'YXZ'));v.set(CUE[0]+va[0],CUE[1],CUE[2]+va[1]);m4.makeRotationFromQuaternion(q);const o=v.clone().applyQuaternion(q);m4.setPosition(v.x-o.x,v.y-o.y,v.z-o.z);uK.uCab.value.copy(m4);
    cab.quaternion.copy(q);cab.position.set(CEN[0]+va[0],CEN[1],CEN[2]+va[1]).applyMatrix4(m4);
    const b=cl(e.boca||0);const an=lerp(-A0-0.050,0.36,b);uB.uQ.value=an;jaw.rotation.x=an+A0;lengua(e.saca||0,e.riza||0,e.baja||0);le.m.visible=b>0.04;dA.visible=dB.visible=eB.visible=b>0.05;
    const oo=e.ojos||{},mi=e.mira||[0,0];oj[0].aplicar({...oo,cierra:Math.max(oo.cierra||0,oo.cierraI||0)},[mi[0]-0.04,mi[1]]);oj[1].aplicar({...oo,cierra:Math.max(oo.cierra||0,oo.cierraD||0)},[mi[0]+0.04,mi[1]]);
    const al=e.orejas||[0.25,0.25],oa=e.orejaAng||[0,0];ponOreja(oI,1,al[0],e.atras||0,oa[0]);ponOreja(oD,-1,al[1],e.atras||0,oa[1]);ponCola(e.cola||0,e.colaSube??0.5);
    q2.identity().slerp(q,0.42);co.quaternion.copy(q2);co.position.set(va[0]*0.95,0.3085,0.0300+va[1]*0.95);co.rotateX(0.24);pl.rotation.x=-0.24+(e.placa||0)-0.10;pl.rotation.z=e.placaZ||0;
    root.updateMatrixWorld(true);oj[0].matriz(cab);oj[1].matriz(cab);}
  function haciaDonde(p){v.copy(p);cab.updateMatrixWorld(true);cab.worldToLocal(v);v.y-=OJ.y;v.z-=OJ.z;return [Math.atan2(v.x,Math.max(v.z,0.02)),Math.atan2(v.y,Math.hypot(v.x,v.z))];}
  const pelos=[];root.traverse(o=>{if(o.userData.detalle)pelos.push(o.userData);});
  return {root,cab,aplicar,haciaDonde,quien:'canelo',detalle(k){for(const q of pelos)q.detalle(k);}};}
