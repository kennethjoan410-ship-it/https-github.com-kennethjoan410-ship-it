/* El bebé en la panza: cabezoncito, con pijama amarilla, dormido y calientito. Bosteza chiquito. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,elipsoide,esfera,capsula} from '../../../personajes/v2/sdf.js';
import {pinta,pielTierna} from '../../../personajes/v2/tierno.js';
import {tela} from '../../../personajes/v2/materiales.js';
import {conCarita} from '../../../personajes/v2/carita.js';
import {V3,TAU,fis,M,uno} from './decorados.js';
export function crearBebe(){const g=new THREE.Group(),PI_='#e2a583';
  const cabF=(x,y,z)=>{let d=elipsoide(x,y,z,0,0.018,-0.004,0.158,0.146,0.150);d=smin(d,esfera(Math.sqrt(x*x+0.0016),y,z,0.076,-0.050,0.044,0.080),0.09);const a=Math.abs(x);d=smin(d,elipsoide(a,y,z,0.158,-0.014,-0.006,0.018,0.029,0.022),0.008);return z>0.1?smin(d,elipsoide(x,y,z,0,-0.034,0.150,0.0125,0.0100,0.0110),0.009):d;};
  const ca=conCarita({f:cabF,caja:[[-0.195,-0.155,-0.175],[0.195,0.185,0.180]],paso:0.0080,color:PI_,ojo:{x:0.0620,y:-0.0080,W:0.0225,H:0.0300},boca:{W:0.0215,y:-0.0740,esc:0.72,dientes:0},rubor:{x:0.0980,y:-0.0500,rx:0.0300,ry:0.0215,k:0.62,c:'#ff6f73'},forma:{baja:0.014},lejos:0.22}),cab=new THREE.Group();cab.add(ca.g);g.add(cab);
  /* un rizito */
  const riz=new THREE.CatmullRomCurve3([[0,0.150,0.020],[0.012,0.178,0.030],[-0.006,0.200,0.036],[-0.022,0.186,0.044],[-0.012,0.172,0.050]].map(p=>V3(...p)));cab.add(M(new THREE.TubeGeometry(riz,40,0.0085,10),fis('#4a2a18',{roughness:0.6,clearcoat:0})));for(const [x,y,z] of [[0,0.150,0.020],[-0.012,0.172,0.050]])cab.add(M(new THREE.SphereGeometry(0.0085,12,8),fis('#4a2a18',{roughness:0.6,clearcoat:0}),[x,y,z]));
  /* cuerpo enroscado con su pijama, piernitas y pies */
  const mP=tela({color:0xffdb6e,tipo:'polar',sheen:0.6}),mPi=pielTierna();mPi.color.set(PI_);
  const cu=pinta((x,y,z)=>{let d=elipsoide(x,y,z,0.035,-0.205,-0.030,0.118,0.128,0.105);d=smin(d,elipsoide(x,y,z,-0.010,-0.110,-0.020,0.080,0.070,0.080),0.05);d=smin(d,capsula(x,y,z,0.070,-0.265,0.030,-0.050,-0.225,0.085,0.056,0.044),0.03);return smin(d,capsula(x,y,z,-0.050,-0.225,0.085,-0.030,-0.305,0.075,0.043,0.037),0.02);},[-0.130,-0.365,-0.150],[0.175,-0.030,0.145],0.0085,mP,(c,x,y,z)=>{const k=Math.sin(x*62)*Math.sin(y*62+1)*Math.sin(z*62)>0.42?1.25:1;c[0]=c[1]=c[2]=k;},{alc:0.05});g.add(cu);
  const pi=pinta((x,y,z)=>smin(elipsoide(x,y,z,-0.040,-0.322,0.088,0.032,0.027,0.044),elipsoide(x,y,z,-0.078,-0.306,0.096,0.026,0.024,0.034),0.012),[-0.115,-0.360,0.040],[0.005,-0.270,0.145],0.0065,mP,uno,{alc:0.02});g.add(pi);
  const br=[[-0.075,-0.150,0.105],[0.075,-0.158,0.105]].map(([x,y,z],i)=>{const h=new THREE.Group();h.position.set(x,y,z);const s=i?1:-1;h.add(pinta((a,b,c)=>capsula(a,b,c,0,0,0,s*0.055,-0.050,-0.050,0.030,0.036),[-0.100,-0.095,-0.095],[0.100,0.040,0.040],0.0085,mP,uno,{alc:0.02}));h.add(pinta((a,b,c)=>smin(esfera(a,b,c,0,0.012,0.006,0.0300),capsula(a,b,c,-s*0.018,0.016,0.012,-s*0.030,0.030,0.012,0.0115),0.010),[-0.048,-0.028,-0.034],[0.048,0.055,0.046],0.0062,mPi,uno,{alc:0.02}));g.add(h);return h;});
  g.traverse(q=>{q.receiveShadow=false;});
  /* e: {cara, mece (rad), t, patea 0..1} */
  function aplicar(e={}){const t=e.t||0;g.rotation.z=0.40+(e.mece||0);cab.rotation.set((e.cab?.incl||0)+0.05,(e.cab?.giro||0),-0.16+(e.cab?.lado||0));cab.position.y=0.010*(e.cara?.boca||0);ca.aplicar(e.cara||{sonrisa:0.5,ojos:{cierra:1}});br[0].position.y=-0.150+0.020*(e.manos||0);br[1].position.y=-0.158+0.030*(e.manos||0);br[0].rotation.z=-0.5*(e.manos||0);br[1].rotation.z=0.5*(e.manos||0);pi.position.y=0.010*(e.patea||0)*Math.sin(t*9);}
  aplicar();return {g,aplicar};}
/* corazoncitos que suben */
export function crearCorazones(n=8,color='#ff5d86'){const f=(x,y,z)=>{const a=Math.abs(x);let d=elipsoide(a*0.94-y*0.32,y,z,0.40,0.22,0,0.62,0.68,0.42);return smin(d,capsula(x,y,z,0,-0.1,0,0,-0.72,0,0.40,0.10),0.35);},ge=pinta(f,[-1.25,-1.0,-0.6],[1.25,1.15,0.6],0.10,null,uno,{fz:0}).geometry,g=new THREE.InstancedMesh(ge,fis(color,{roughness:0.35,clearcoat:0.6}),n),o=new THREE.Object3D();g.frustumCulled=false;g.castShadow=false;return {g,poner(t,t0,[X,Y,Z],r=0.022){for(let i=0;i<n;i++){const u=(t-t0-i*0.11)/1.5,s=(u>0&&u<1)?r*(0.7+0.6*((i*7)%5)/5)*ss(0,0.15,u)*(1-ss(0.65,1,u)):0,l=(i%2?1:-1)*(0.05+0.05*((i*3)%4)/4);o.position.set(X+l*(1+u)+0.02*Math.sin(t*5+i),Y+0.34*u,Z);o.rotation.set(0,0.4*Math.sin(t*3+i),0.25*Math.sin(t*4+i*2));o.scale.setScalar(Math.max(s,1e-5));o.updateMatrix();g.setMatrixAt(i,o.matrix);}g.instanceMatrix.needsUpdate=true;}};}
