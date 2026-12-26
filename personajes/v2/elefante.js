/* Trompo: el elefantito que enseña cuánto empuja cada explosión del motor. Sentado, cabezón, orejotas rosadas, un copetito y sonrisa.
   Mueve la trompa, aletea las orejas y se puede aplastar o inflar. No habla y no tiene colmillos: es de peluche.
   Coordenadas: +z hacia donde mira, origen en el piso; mide unos 0.47 de alto. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,elipsoide,esfera,capsula} from './sdf.js';
import {crearOjo,alturas,pielTierna,pinta,relleno,suav,ponBoca} from './tierno.js';
import {lin} from './materiales.js';
import {Hoja,V3,PI} from './cuerpo.js';
const AZ=lin('#8fa6cf'),OS=lin('#6f86b4'),CL=lin('#c9d6ee'),RS=lin('#f7a3a8'),UN=lin('#fff3e0'),TAU=PI*2;
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};
const CEN=[0,0.322,0.030],OJ={x:0.0640,y:0.0200,W:0.0218,H:0.0300},BO={y:-0.0690,W:0.0300};
const craneo=(x,y,z)=>{const s=suav(x);let d=elipsoide(x,y,z,0,0.004,-0.014,0.124,0.112,0.108);d=smin(d,esfera(s,y,z,0.046,0.058,-0.012,0.070),0.075);d=smin(d,esfera(s,y,z,0.064,-0.044,0.026,0.066),0.085);
  d=smin(d,elipsoide(x,y,z,0,-0.012,0.088,0.040,0.044,0.046),0.045);return smin(d,elipsoide(x,y,z,0,-0.078,0.068,0.046,0.028,0.044),0.034);};
const cuerpo=(x,y,z)=>{const a=Math.abs(x);let d=elipsoide(x,y,z,0,0.128,-0.030,0.142,0.130,0.122);d=smin(d,elipsoide(x,y,z,0,0.215,-0.004,0.098,0.080,0.084),0.08);
  d=smin(d,capsula(a,y,z,0.094,0.052,0.040,0.112,0.052,0.130,0.050,0.047),0.030);                 // patas de atrás, estiradas hacia adelante
  d=smin(d,capsula(a,y,z,0.098,0.205,0.030,0.118,0.118,0.092,0.040,0.038),0.030);                 // manos sobre la panza
  return smax(d,-y+0.001,0.006);};
/* oreja: hoja gordita y curva; nace en x=0 y crece hacia +x */
const fO=(x,y,z)=>{const q=z+1.5*(x-0.05)*(x-0.05)-0.004;let d=elipsoide(x,y,q,0.072,0.012,0,0.080,0.098,0.0150);d=smin(d,elipsoide(x,y,q,0.058,-0.058,0,0.050,0.050,0.0130),0.05);return smin(d,capsula(x,y,z,-0.006,0.018,-0.002,0.030,0.012,0,0.020,0.017),0.025);};
export function crearElefante(){
  const root=new THREE.Group(),cab=new THREE.Group();root.add(cab);cab.position.set(...CEN);const mats=[];
  const mC=pielTierna({cara:true,felpa:1,forma:{q:[-0.055,-0.110,0.0,0.06],baja:0.020,cx:0.094,cy:-0.026}}),mL=pielTierna({felpa:1}),u=mC.userData.u;mats.push(mC,mL);
  const zc=alturas(craneo,-0.120,0.120,-0.115,0.110,0.0022,0.22);
  const cC=(o,x,y,z)=>{o[0]=AZ[0];o[1]=AZ[1];o[2]=AZ[2];mz(o,CL,0.55*ss(-0.056,-0.086,y)*ss(0,0.05,z));mz(o,OS,0.30*ss(0.05,0.13,y)*ss(0.04,-0.05,z));};
  const c0=[-0.152,-0.128,-0.142],c1=[0.152,0.150,0.150];cab.add(pinta(craneo,c0,c1,0.0044,mC,cC,{alc:0.045,fz:0.8,relaja:1}),relleno(craneo,c0,c1,mL,AZ,0.005,0.013));
  u.uRu.value.set(0.0970,-0.0240,0.0250,0.0180);u.uRuC.value.setRGB(...lin('#ff7f8a'));const B={W:BO.W,y:BO.y,rubor:0.55,esc:0.80,dientes:0};
  const oj=[1,-1].map(l=>crearOjo(zc,{...OJ,alto:0.0125,glow:[0.10,0.075,0.050]},l));cab.add(oj[0].g,oj[1].g);
  const cj=[1,-1].map(s=>{const m=pinta((x,y,z)=>capsula(x,y,z,-0.010,0,0,0.010,0,0,0.0034,0.0034),[-0.017,-0.008,-0.006],[0.017,0.008,0.006],0.0020,mL,(o)=>{o[0]=OS[0]*.55;o[1]=OS[1]*.55;o[2]=OS[2]*.6;},{alc:0.004,fz:0.3});m.castShadow=false;cab.add(m);return {m,s};});
  /* orejotas */
  const oE=[1,-1].map(s=>{const g=new THREE.Group();g.position.set(s*0.108,0.024,-0.030);const m=pinta(fO,[-0.034,-0.118,-0.052],[0.162,0.122,0.030],0.0030,mL,(o,x,y,z,q)=>{o[0]=AZ[0];o[1]=AZ[1];o[2]=AZ[2];const r=Math.hypot((x-0.070)/0.060,(y+0.004-0.10*(x-0.07))/0.080);mz(o,RS,0.92*ss(1.02,0.86,r)*ss(0.2,0.5,q[2]));},{alc:0.03,fz:0.7,relaja:2});
    const h=new THREE.Group();h.add(m);h.scale.x=s;g.add(h);cab.add(g);return {g,s};});
  if(true){const m=oE[1].g.children[0].children[0];m.material=mL.clone();m.material.side=THREE.DoubleSide;m.material.onBeforeCompile=mL.onBeforeCompile;m.material.customProgramCacheKey=mL.customProgramCacheKey;m.material.userData=mL.userData;mats.push(m.material);}
  /* copetito de pelos */
  const fP=(x,y,z)=>{let d=9;for(const [a,b,l] of [[0,0,0.050],[-0.42,0.2,0.040],[0.40,0.1,0.042]]){const c=[Math.sin(a)*l,Math.cos(a)*l,b*l];d=Math.min(d,capsula(x,y,z,0,-0.006,0,c[0]*.6,c[1]*.62,c[2]*.5,0.0065,0.0058),capsula(x,y,z,c[0]*.6,c[1]*.62,c[2]*.5,c[0]*1.15,c[1],c[2]+0.012,0.0058,0.0022));}return d;};
  const pe=pinta(fP,[-0.036,-0.016,-0.014],[0.036,0.058,0.036],0.0022,mL,(o)=>{o[0]=OS[0]*.62;o[1]=OS[1]*.62;o[2]=OS[2]*.68;},{alc:0.012,fz:0.6});pe.position.set(0,0.112,0.006);cab.add(pe);
  /* cuerpo: respira y se mece */
  const uK={uAire:{value:0},uVa:{value:new THREE.Vector2()}},mK=pielTierna({felpa:1,extraU:uK,extraP:'uniform float uAire;uniform vec2 uVa;',extraV:'{float g=exp(-pow((aRest.y-.15)/.09,2.));transformed.xz*=1.+uAire*g*.08;float h=smoothstep(.03,.26,aRest.y);transformed.x+=uVa.x*h;transformed.z+=uVa.y*h;}'});mats.push(mK);
  const cK=(o,x,y,z)=>{const a=Math.abs(x);o[0]=AZ[0];o[1]=AZ[1];o[2]=AZ[2];mz(o,CL,0.85*ss(0.004,-0.010,elipsoide(x,y,z,0,0.130,0.090,0.086,0.092,0.050))*ss(0.092,0.080,a));};
  const k0=[-0.180,-0.004,-0.170],k1=[0.180,0.312,0.196];root.add(pinta(cuerpo,k0,k1,0.0056,mK,cK,{alc:0.055,fz:0.95,relaja:1,junto:(x,y,z)=>Math.min(cuerpo(x,y,z),craneo(x-CEN[0],y-CEN[1],z-CEN[2]))}),relleno(cuerpo,k0,k1,mK,AZ,0.006,0.016));
  const piez=(f,m0,m1,c,x,y,z,rx,ry,rz)=>{const m=pinta(f,m0,m1,0.0024,mK,(o)=>{o[0]=c[0];o[1]=c[1];o[2]=c[2];},{alc:0.004,fz:0.3});m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=false;root.add(m);const R=m.geometry.attributes.aRest,P=m.geometry.attributes.position,w=V3();m.updateMatrix();for(let i=0;i<P.count;i++){w.fromBufferAttribute(P,i).applyMatrix4(m.matrix);R.setXYZ(i,w.x,w.y,w.z);}return m;};
  for(const s of [-1,1]){piez((x,y,z)=>elipsoide(x,y,z,0,0,0,0.0270,0.0270,0.0085),[-0.030,-0.030,-0.011],[0.030,0.030,0.011],RS,s*0.1135,0.0500,0.1745,0,s*0.12,0);
    for(const k of [-1,0,1])piez((x,y,z)=>elipsoide(x,y,z,0,0,0,0.0118,0.0100,0.0075),[-0.014,-0.012,-0.010],[0.014,0.012,0.010],UN,s*0.1130+k*0.0260,0.0900-Math.abs(k)*0.0100,0.1560-Math.abs(k)*0.004,-0.80,k*0.5,-k*0.35);
    for(const k of [-1,0,1])piez((x,y,z)=>elipsoide(x,y,z,0,0,0,0.0090,0.0080,0.0065),[-0.011,-0.010,-0.009],[0.011,0.010,0.009],UN,s*0.1190+k*0.0205,0.0980-Math.abs(k)*-0.0030,0.1230-Math.abs(k)*0.0055,0.25,k*0.55,0);}
  /* trompa: un tubo que se dobla; anillitos y punta rosada con dos hoyitos */
  const NT=26,NV=44,tr=new Hoja({nu:NT,nv:NV,cierra:true,mat:mL,rest:(q,v,o)=>{o[0]=q*0.1;o[1]=v*0.1;o[2]=0;},ao:(q,v)=>lerp(0.72,1,ss(0,0.2,v)),color:(q,v)=>{const c=[...AZ];mz(c,OS,0.55*ss(0.55,0.95,Math.cos(v*TAU*9))*ss(0.12,0.22,v)*ss(0.96,0.88,v));mz(c,RS,0.9*ss(0.955,0.975,v));return c;}});cab.add(tr.m);
  const hy=[1,-1].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.0042,14,10),new THREE.MeshStandardMaterial({color:0xb4525e,roughness:0.8}));m.castShadow=false;cab.add(m);return m;});
  const p=V3(),d=V3(),Yt=V3();
  /* la trompa: {sube 0..1, lado -1..1, riza 0..1} */
  function ponTrompa({sube=0.5,lado=0,riza=0.3,largo=1}={}){const L=0.205*largo,n=NV,C=[];p.set(0,-0.012,0.112);for(let j=0;j<n;j++){const v=j/(n-1),el=lerp(-0.95,0.18,sube)*ss(0,0.35,v)+(lerp(-0.55,1.45,sube)+riza*2.1*ss(0.4,1,v))*Math.pow(v,1.25)*1.05,yw=lado*0.95*ss(0,0.8,v);
      d.set(Math.sin(yw)*Math.cos(el),Math.sin(el),Math.cos(yw)*Math.cos(el));const X=V3(Math.cos(yw),0,-Math.sin(yw));Yt.crossVectors(d,X).normalize();C.push([p.clone(),X,Yt.clone(),d.clone()]);p.addScaledVector(d,L/(n-1));}
    tr.poner((q,v,o)=>{const j=Math.round(v*(n-1)),[c,X,Y,D]=C[j],f=q*TAU,anillo=1-0.045*ss(0.4,1,Math.cos(v*TAU*9))*ss(0.10,0.2,v);let r=lerp(0.0400,0.0195,Math.pow(v,0.7))*anillo*(1+0.16*ss(0.86,0.95,v));const fin=ss(0.965,1,v);r*=Math.sqrt(Math.max(1-fin*fin*0.999,0));o.copy(c).addScaledVector(X,Math.cos(f)*r*1.08).addScaledVector(Y,Math.sin(f)*r);if(fin>0)o.addScaledVector(D,-0.004*fin);});
    const [c,X,,D]=C[NV-1];hy.forEach((m,i)=>{m.position.copy(c).addScaledVector(X,(i?-1:1)*0.0078).addScaledVector(D,-0.0045);});}
  const fuego=new THREE.Color('#ff7a1a'),q=new THREE.Quaternion(),E=new THREE.Euler(),v=V3();
  /* e: {pos,yaw,cab:{incl,giro,lado},boca,sonrisa,ojos,mira,orejas -1..1 (aleteo),nariz:{sube,lado,riza,largo} (la trompa),aire,va,plano 0..1 (aplastado),fuego 0..1} */
  function aplicar(e={}){root.position.set(...(e.pos||[0,0,0]));root.rotation.y=e.yaw||0;const k=e.cab||{},va=e.va||[0,0];uK.uAire.value=e.aire||0;uK.uVa.value.set(va[0],va[1]);const pl=cl(e.plano||0);root.scale.set(1+0.10*pl*(1-pl)*2,Math.max(1-pl,0.02),1);
    q.setFromEuler(E.set(k.incl||0,k.giro||0,k.lado||0,'YXZ'));cab.quaternion.copy(q);v.set(0,0.085,0.026).applyQuaternion(q);cab.position.set(va[0]+v.x,CEN[1]-0.085+v.y,CEN[2]-0.026+va[1]+v.z);
    const o=e.ojos||{},mi=e.mira||[0,0],sp=ponBoca(u,B,{sonrisa:0.6,...e});const oo={abre:o.abre||0,sonrie:cl((o.sonrie||0)+0.12*sp),sueno:o.sueno||0,cierra:o.cierra||0};oj[0].aplicar(oo,mi);oj[1].aplicar(oo,mi);
    for(const {m,s} of cj){const y=0.0665+0.009*(e.cejas||0);m.position.set(s*0.0640,y,zc(0.0640,y)-0.0006);m.rotation.set(-0.45,s*0.45,s*(0.34+0.30*Math.max(-(e.cejas||0),0)));}
    for(const {g,s} of oE){const f=e.orejas||0;g.rotation.set(0.05*f,s*(0.42-0.62*f),s*(0.05+0.10*(e.orejaSube||0)),'YXZ');}
    ponTrompa(e.nariz);const fu=cl(e.fuego||0);for(const m of mats){m.emissive.copy(fuego);m.emissiveIntensity=2.2*fu;}root.updateMatrixWorld(true);}
  aplicar();return {root,cab,aplicar,mats,alto:0.47,quien:'elefante',detalle(){}};}
