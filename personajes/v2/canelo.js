/* Canelo: el perro color canela de Don Chepe, en versión peluche: cabezón, hocico cortito, ojos negros brillantes y lengua rosada.
   Está sentado, mueve la cola, para las orejas, jadea y bosteza. No habla. Sin dientes ni colmillos: es un perro tierno.
   Coordenadas: +z hacia donde mira, origen en el piso. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,gauss,elipsoide,esfera,capsula,malla} from './sdf.js';
import {crearOjo,alturas,pielTierna,pinta,relleno,suav} from './tierno.js';
import {geoDe,lin} from './materiales.js';
import {Hoja,V3,PI} from './cuerpo.js';
const CA=lin('#cb8650'),OS=lin('#8d5531'),CR=lin('#fff1d9'),RO=lin('#f2847b'),TAU=PI*2;
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};
/* cuello (donde gira la cabeza), centro de la cabeza, ojos y boca */
const CUE=[0,0.246,0.002],CEN=[0,0.374,0.032];export const OJ={x:0.0570,y:0.0200,W:0.0212,H:0.0295};const BO={y:-0.0490,W:0.0290};

export const craneo=(x,y,z)=>{const s=suav(x);let d=elipsoide(x,y,z,0,0.018,-0.008,0.134,0.117,0.118);d=smin(d,esfera(s,y,z,0.058,-0.032,0.022,0.074),0.09);d=smin(d,elipsoide(x,y,z,0,-0.036,0.092,0.063,0.047,0.060),0.034);return smin(d,elipsoide(x,y,z,0,-0.072,0.080,0.043,0.031,0.049),0.030);};
const cuerpo=(x,y,z)=>{const a=Math.abs(x);
  let d=elipsoide(x,y,z,0,0.110,-0.040,0.108,0.107,0.108);d=smin(d,elipsoide(x,y,z,0,0.180,0.004,0.088,0.096,0.078),0.07);d=smin(d,capsula(x,y,z,0,0.205,0.000,0,0.300,0.012,0.070,0.062),0.045);
  d=smin(d,capsula(a,y,z,0.046,0.160,0.040,0.050,0.040,0.078,0.0330,0.0300),0.022);d=smin(d,elipsoide(a,y,z,0.0505,0.0250,0.095,0.0360,0.0260,0.0430),0.012);
  d=smin(d,elipsoide(a,y,z,0.086,0.074,-0.014,0.048,0.066,0.080),0.022);d=smin(d,elipsoide(a,y,z,0.1130,0.0230,0.052,0.0320,0.0240,0.0480),0.012);
  for(const [px,pz,w] of [[0.0505,0.140,0.0115],[0.1130,0.100,0.0100]])for(const s of [-1,1]){const dx=a-(px+s*w);d+=0.0038*Math.exp(-(dx*dx)/(0.0026*0.0026))*ss(pz-0.034,pz-0.010,z)*ss(0.046,0.030,y);}
  return smax(d,-y+0.001,0.006);};

/* boca de perro: labio de arriba en "ω", y al bostezar se abre redonda. Devuelve cuánto bajó el labio de abajo */
export const FORMA_PERRO={q:[-0.046,-0.098,0.0,0.075],baja:0.036,cx:0.086,cy:-0.030};
export function bocaPerro(u,e={}){const b=cl(e.boca||0),yw=ss(0.55,1,b),hd=0.0400*Math.pow(b,0.85),hu=lerp(0,0.0185,yw),om=0.0078*(1-0.75*yw);u.uOm.value=om;u.uB1.value.set(BO.W*(1+0.10*b),hu,hd,0.0070*(1-yw));u.uB2.value.set(0,BO.y-0.007*yw,0,0.0021);u.uB3.value.set(0,lerp(0.10,0.16,yw)*hd,lerp(0.42,0.50,yw),Math.max(0.62*hd,0.001));u.uQj.value=cl(0.35*ss(0,0.6,b)+0.65*yw);u.uCac.value=0.4*(e.cachetes||0);return hd;}

export function crearCanelo(){
  const root=new THREE.Group(),cab=new THREE.Group();root.add(cab);cab.position.set(...CEN);
  /* cabeza: la boca va pintada con fondo, igual que en las personas, pero con el labio de arriba en "ω" */
  const mC=pielTierna({cara:true,felpa:1,pecas:[[0.0365,-0.0300],[0.0465,-0.0370],[0.0475,-0.0255]],rp:0.0021,forma:FORMA_PERRO}),mL=pielTierna({felpa:1}),u=mC.userData.u;
  const zc=alturas(craneo,-0.125,0.125,-0.108,0.120,0.0020,0.24);
  const cC=(o,x,y,z)=>{const a=Math.abs(x);o[0]=CA[0];o[1]=CA[1];o[2]=CA[2];mz(o,OS,0.35*ss(0.05,0.12,y)*ss(0.05,-0.05,z));const h=elipsoide(x,y,z,0,-0.044,0.094,0.078,0.062,0.074);let c=ss(0.007,-0.006,h);{const w=0.0175*Math.sqrt(Math.max(1-((y-0.012)/0.092)**2,0));c=Math.max(c,ss(w+0.0022,w-0.0022,a)*ss(0.006,0.010,w)*ss(0.020,0.050,z));}c=Math.max(c,ss(-0.066,-0.082,y)*ss(-0.03,0.02,z));mz(o,CR,cl(c));};
  const OI=(x,y,z,s)=>elipsoide(x*s-0.118,y-0.045,z-0.004,0,0,0,0.026,0.060,0.034);const jC=(x,y,z)=>Math.min(craneo(x,y,z),OI(x,y,z,1)+0.012,OI(x,y,z,-1)+0.012);
  cab.add(pinta(craneo,[-0.172,-0.122,-0.140],[0.172,0.148,0.168],0.0044,mC,cC,{junto:jC,alc:0.045,fz:0.9,relaja:1}),relleno(craneo,[-0.172,-0.122,-0.140],[0.172,0.148,0.168],mL,CA,0.005,0.013));
  u.uRu.value.set(0.0960,-0.0300,0.0240,0.0175);u.uRuC.value.setRGB(...RO);u.uRuK.value=0.42;
  /* nariz: botón de corazón */
  const fN=(x,y,z)=>{const s=Math.sqrt(x*x+0.00002);let d=elipsoide(s,y,z,0.0088,0.0025,0,0.0150,0.0118,0.0125);d=smin(d,elipsoide(x,y,z,0,-0.0060,-0.001,0.0105,0.0092,0.0110),0.010);return d;};
  const nz=new THREE.Mesh(geoDe(malla(fN,[-0.028,-0.020,-0.016],[0.028,0.018,0.016],0.0014)),new THREE.MeshPhysicalMaterial({color:0x1d100d,roughness:0.30,clearcoat:0.7,clearcoatRoughness:0.2,envMapIntensity:0.5}));nz.position.set(0,-0.0085,zc(0,-0.0085)+0.0030);nz.rotation.x=-0.42;nz.castShadow=true;cab.add(nz);const bn=new THREE.Mesh(new THREE.SphereGeometry(0.0030,16,12),new THREE.MeshBasicMaterial({color:0xffffff}));bn.scale.set(1.5,0.8,0.5);bn.position.set(-0.0062,0.0085,0.0100);bn.rotation.x=-0.5;nz.add(bn);
  /* ojos y manchitas que hacen de cejas */
  const oj=[1,-1].map(l=>crearOjo(zc,{...OJ,alto:0.0125,glow:[0.16,0.070,0.026]},l));cab.add(oj[0].g,oj[1].g);
  const cj=[1,-1].map(s=>{const m=pinta((x,y,z)=>elipsoide(x,y,z,0,0,0,0.0165,0.0108,0.0072),[-0.020,-0.014,-0.011],[0.020,0.014,0.011],0.0026,mL,(o)=>{o[0]=CR[0];o[1]=CR[1];o[2]=CR[2];},{alc:0.004,fz:0.3});m.castShadow=false;cab.add(m);return {m,s};});
  /* lengua de afuera: solo se ve cuando jadea */
  const mLe=new THREE.MeshPhysicalMaterial({color:0xf07f86,roughness:0.45,clearcoat:0.25,sheen:0.4,sheenColor:new THREE.Color(1,0.7,0.7)}),le=new THREE.Mesh(geoDe(malla((x,y,z)=>{const q=z/0.42;return (capsula(x,y,q,0,0.004,0,0,-0.028,0,0.0145,0.0170)+0.0016*gauss(x*x,0.0022)*(z>0?1:0))*0.42;},[-0.021,-0.050,-0.0105],[0.021,0.022,0.0105],0.0019)),mLe);le.castShadow=true;cab.add(le);
  /* orejas caídas, gorditas; giran desde arriba y se doblan un poquito */
  const fE=(x,y,z)=>{const q=(z+0.10*y*y*8)/0.46;let d=capsula(x,y,q,0,0.004,0,0,-0.050,0,0.0260,0.0385);d=smin(d,capsula(x,y,q,0,-0.050,0,0,-0.092,0,0.0385,0.0290),0.02);return d*0.46;};
  const oE=[1,-1].map(s=>{const g=new THREE.Group();g.position.set(s*0.0990,0.0900,0.0060);const m=pinta(fE,[-0.046,-0.128,-0.036],[0.046,0.036,0.024],0.0038,mL,(o,x,y,z,q)=>{o[0]=OS[0];o[1]=OS[1];o[2]=OS[2];mz(o,CA,0.45*ss(-0.02,0.025,y));},{alc:0.02,fz:0.7});g.add(m);cab.add(g);return {g,m,s};});
  const ponOreja=(o,alza,atras,ang)=>{const f=lerp(0.40,1.75,alza)+ang*0.9;o.g.rotation.set(-0.10-0.25*atras,o.s*(0.62-0.55*alza+0.5*atras),o.s*f,'ZYX');};
  /* cuerpo: respira y se mece */
  const uK={uAire:{value:0},uVa:{value:new THREE.Vector2()}},mK=pielTierna({felpa:1,extraU:uK,extraP:'uniform float uAire;uniform vec2 uVa;',extraV:'{float g=exp(-pow((aRest.y-.19)/.085,2.));transformed.xz*=1.+uAire*g*.07;float h=smoothstep(.03,.30,aRest.y);transformed.x+=uVa.x*h;transformed.z+=uVa.y*h;}'});
  const cK=(o,x,y,z)=>{const a=Math.abs(x);o[0]=CA[0];o[1]=CA[1];o[2]=CA[2];mz(o,OS,0.85*ss(0.006,-0.006,elipsoide(x,y,z,0.028,0.165,-0.110,0.066,0.060,0.070)));let c=ss(0.004,-0.006,elipsoide(x,y,z,0,0.185,0.090,0.056,0.095,0.060));c=Math.max(c,ss(0.050,0.041,y+0.003*Math.sin(a*160))*ss(0.012,0.030,z));mz(o,CR,cl(c));};
  root.add(pinta(cuerpo,[-0.158,-0.004,-0.160],[0.158,0.322,0.150],0.0056,mK,cK,{alc:0.055,fz:1.0,relaja:1,junto:(x,y,z)=>Math.min(cuerpo(x,y,z),craneo(x-CEN[0],y-CEN[1],z-CEN[2]))}),relleno(cuerpo,[-0.158,-0.004,-0.160],[0.158,0.322,0.150],mK,CA,0.006,0.016));
  /* cola: gorda y con la punta crema */
  const NC=24,NV=26,cola=new Hoja({nu:NC,nv:NV,cierra:true,mat:mL,rest:(q,v,o)=>{o[0]=q*0.1;o[1]=v*0.1;o[2]=0;},ao:(q,v)=>lerp(0.55,1,ss(0,0.25,v)),color:(q,v)=>{const c=[...CA];mz(c,CR,ss(0.60,0.68,v+0.025*Math.sin(q*TAU*4)));return c;}});root.add(cola.m);
  const ponCola=(a,sube,vx)=>{const L=0.165,n=NV,C=[];const p=V3(vx*0.2,0.082,-0.128),d=V3();for(let j=0;j<n;j++){const v=j/(n-1),yaw=a*(0.45+0.85*v),el=lerp(0.30,0.55,sube)+(1.25+0.80*sube)*v;d.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),-Math.cos(yaw)*Math.cos(el));const X=V3(Math.cos(yaw),0,Math.sin(yaw)),Y=V3().crossVectors(d,X).normalize();C.push([p.clone(),X,Y]);p.addScaledVector(d,L/(n-1));}
    cola.poner((q,v,o)=>{const [c,X,Y]=C[Math.round(v*(n-1))],f=q*TAU,r=lerp(0.0230,0.0360,ss(0.05,0.62,v))*Math.sqrt(Math.max(1-Math.pow(ss(0.66,1,v),2.2)*0.998,0));o.copy(c).addScaledVector(X,Math.cos(f)*r).addScaledVector(Y,Math.sin(f)*r);});};
  /* collar con su engranaje */
  const co=new THREE.Group();root.add(co);const tg=new THREE.TorusGeometry(0.0685,0.0090,16,64);tg.scale(1,1,1.7);tg.rotateX(PI/2);const an=new THREE.Mesh(tg,new THREE.MeshPhysicalMaterial({color:0xe23b30,roughness:0.42,clearcoat:0.35}));an.castShadow=an.receiveShadow=true;co.add(an);
  const eng=(x,y,z)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x);let d=smax(r-(0.0185+0.0026*cl(1.6*Math.cos(a*8),-1,1)),Math.abs(z)-0.0034,0.0014);d=smax(d,0.0058-r,0.001);return Math.min(d,Math.hypot(Math.hypot(x,y-0.0235)-0.0052,z)-0.0015);};
  const pl=new THREE.Group();co.add(pl);pl.position.set(0,-0.008,0.0805);const mm=new THREE.Mesh(geoDe(malla(eng,[-0.024,-0.024,-0.006],[0.024,0.032,0.006],0.0010)),new THREE.MeshPhysicalMaterial({color:0xffc443,metalness:0.9,roughness:0.26}));mm.position.y=-0.0290;mm.castShadow=true;pl.add(mm);
  const q=new THREE.Quaternion(),E=new THREE.Euler(),v=V3(),q2=new THREE.Quaternion();
  /* la placa cuelga derechita del collar, se mece y descansa sobre el pecho: si lo toca, el pecho la empuja hacia afuera */
  const wP=V3(),eP=new THREE.Euler(),pecho=(p,ai,va)=>{const h=ss(0.03,0.30,p.y),k=1+ai*Math.exp(-Math.pow((p.y-0.19)/0.085,2))*0.07;return cuerpo((p.x-va[0]*h)/k,p.y,(p.z-va[1]*h)/k);};
  function ponPlaca(sx,sz,ai,va){let a=cl(sx,-1.0,0.7);for(let i=0;i<48;i++){eP.set(a,0,sz);let d=1;for(const [x,y] of [[-0.013,-0.016],[0.013,-0.016],[-0.020,-0.030],[0,-0.030],[0.020,-0.030],[-0.013,-0.045],[0,-0.050],[0.013,-0.045]]){wP.set(x,y,-0.0048).applyEuler(eP).add(pl.position).applyQuaternion(co.quaternion).add(co.position);d=Math.min(d,pecho(wP,ai,va));}
      if(d>=0.0014)break;a-=cl((0.0014-d)/0.045,0.005,0.12);}pl.rotation.set(a,0,sz);}
  /* e: {pos:[x,z,y], yaw, va:[lado,frente] (m), aire -1..1, cab:{incl,giro,lado}, boca 0..1, saca 0..1, ojos:{…}, mira:[x,y], cejas, orejas:[izq,der] 0..1, atras 0..1, orejaAng:[izq,der], cola: rad, colaSube 0..1, placa: rad} */
  function aplicar(e={}){root.position.set(e.pos?.[0]||0,e.pos?.[2]||0,e.pos?.[1]||0);root.rotation.y=e.yaw||0;const k=e.cab||{},va=e.va||[0,0];uK.uAire.value=e.aire||0;uK.uVa.value.set(va[0],va[1]);
    q.setFromEuler(E.set(k.incl||0,k.giro||0,k.lado||0,'YXZ'));cab.quaternion.copy(q);v.set(CEN[0]-CUE[0],CEN[1]-CUE[1],CEN[2]-CUE[2]).applyQuaternion(q);const b=cl(e.boca||0),yw=ss(0.55,1,b);cab.position.set(CUE[0]+va[0]+v.x,CUE[1]+v.y+0.006*yw,CUE[2]+va[1]+v.z);
    /* boca */
    const sa=cl(e.saca||0)*(1-ss(0.44,0.58,b)),hd=bocaPerro(u,e);
    const yl=BO.y-hd*0.50;le.visible=sa>0.05&&b>0.05;if(le.visible){le.position.set(0,yl-0.012*u.uQj.value,zc(0,yl)+0.0010);le.scale.set(lerp(0.75,1,sa),lerp(0.25,1.12,sa),1);le.rotation.x=-0.10+0.16*(e.riza||0)-(k.incl||0)*0.6;}
    /* cara */
    const oo=e.ojos||{},mi=e.mira||[0,0],al=e.orejas||[0.25,0.25],oa=e.orejaAng||[0,0];oj[0].aplicar({...oo,cierra:Math.max(oo.cierra||0,oo.cierraI||0)},mi);oj[1].aplicar({...oo,cierra:Math.max(oo.cierra||0,oo.cierraD||0)},mi);
    const ce=e.cejas??((al[0]+al[1])/2-0.25)*0.7;for(const {m,s} of cj){const y=0.0690+0.0105*cl(ce,-0.8,1.4)-0.006*(oo.sueno||0);m.position.set(s*0.0520,y,zc(0.0520,y)-0.0010);m.rotation.set(-0.45,s*0.42,s*(0.20-0.25*cl(ce)));}
    ponOreja(oE[0],al[0],e.atras||0,oa[0]);ponOreja(oE[1],al[1],e.atras||0,oa[1]);ponCola(e.cola||0,e.colaSube??0.5,va[0]);
    q2.identity().slerp(q,0.35);co.quaternion.copy(q2);co.position.set(va[0]*0.95,0.2640,0.0050+va[1]*0.95);co.rotateX(0.16);ponPlaca(-0.16-0.35*(k.incl||0)+(e.placa||0),-0.35*(k.lado||0)+(e.placaZ||0),e.aire||0,va);root.updateMatrixWorld(true);}
  function haciaDonde(p){v.copy(p);cab.updateMatrixWorld(true);cab.worldToLocal(v);v.y-=OJ.y;v.z-=0.09;return [Math.atan2(v.x,Math.max(v.z,0.02)),Math.atan2(v.y,Math.hypot(v.x,v.z))];}
  return {root,cab,aplicar,haciaDonde,quien:'canelo',detalle(){}};}
