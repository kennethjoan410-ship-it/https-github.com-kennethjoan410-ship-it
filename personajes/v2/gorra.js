/* La gorra de Don Chepe, con sus costuras y su parche de engranaje y llave. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,elipsoide,malla,oclusion,grad,rayo} from './sdf.js';
import {tela,geoDe} from './materiales.js';
const V3=(...a)=>new THREE.Vector3(...a);const BA=(a,n)=>new THREE.BufferAttribute(a,n);

/* ---------- costuras: puntaditas de hilo de verdad ---------- */
export function puntadas(tramos,{color=0xf1e6cf,largo=0.0052,r=0.00075,paso=0.0088}={}){// tramos: [{p:[Vector3…], n:[Vector3…]}]
  const M=[],m=new THREE.Matrix4(),q=V3(),t=V3(),b=V3(),n=V3();for(const tr of tramos){const c=new THREE.CatmullRomCurve3(tr.p),L=c.getLength(),k=Math.max(2,Math.round(L/paso));for(let i=0;i<k;i++){const u=(i+0.5)/k;c.getPointAt(u,q);c.getTangentAt(u,t);const f=u*(tr.n.length-1),j=Math.min(tr.n.length-2,Math.floor(f));n.copy(tr.n[j]).lerp(tr.n[j+1],f-j).normalize();b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize();m.makeBasis(b,t,n);m.setPosition(q.x+n.x*r*0.35,q.y+n.y*r*0.35,q.z+n.z*r*0.35);M.push(m.clone());}}
  const g=new THREE.CapsuleGeometry(r,largo,2,6),i=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color,roughness:0.8}),M.length);M.forEach((x,k)=>i.setMatrixAt(k,x));i.receiveShadow=true;i.frustumCulled=false;return i;}

/* ---------- gorra de Don Chepe (6 gajos, botón, visera cosida y parche con su engranaje) ---------- */
function dibujoParche(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const C=S/2;x.fillStyle='#f3e6c8';x.beginPath();x.arc(C,C,C,0,7);x.fill();
  x.lineWidth=20;x.strokeStyle='#8d1f16';x.beginPath();x.arc(C,C,C-22,0,7);x.stroke();x.setLineDash([16,12]);x.lineWidth=5;x.strokeStyle='#fff3d6';x.beginPath();x.arc(C,C,C-22,0,7);x.stroke();x.setLineDash([]);
  x.fillStyle='#2b4a63';x.beginPath();const n=9;for(let i=0;i<n*4;i++){const a=(i-0.5)/(n*4)*Math.PI*2-Math.PI/2,r=(i%4===0||i%4===1)?158:124;x.lineTo(C+Math.cos(a)*r,C+Math.sin(a)*r);}x.closePath();x.fill();x.fillStyle='#f3e6c8';x.beginPath();x.arc(C,C,78,0,7);x.fill();
  /* llave cruzada */
  x.save();x.translate(C,C);x.rotate(-Math.PI/4);x.fillStyle='#e0922a';x.strokeStyle='#5d3510';x.lineWidth=7;x.beginPath();x.moveTo(-17,120);x.lineTo(-17,-60);x.arc(0,-104,46,Math.PI*0.62,Math.PI*1.32);x.lineTo(-18,-92);x.lineTo(18,-92);x.lineTo(25,-143);x.arc(0,-104,46,-Math.PI*0.32,Math.PI*0.38);x.lineTo(17,120);x.arc(0,120,17,0,Math.PI);x.closePath();x.fill();x.stroke();x.restore();
  /* hilos */x.globalAlpha=0.10;x.strokeStyle='#000';x.lineWidth=1.5;for(let i=-S;i<S;i+=6){x.beginPath();x.moveTo(i,0);x.lineTo(i+S,S);x.stroke();}x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function gorra(o={}){
  const g=new THREE.Group(),rojo=o.color||0xb3241d;const cy=0.090,cz=-0.012,RX=0.1925,RY=0.158,RZ=0.198;
  const yb=(z)=>0.110+0.085*z;const cop=(x,y,z)=>{let d=elipsoide(x,y,z,0,cy,cz,RX,RY,RZ);const ph=Math.atan2(x,z-cz),r=Math.hypot(x,z-cz);const s=Math.PI/3;const k=ph-Math.round(ph/s)*s;const arco=Math.abs(k)*r;d+=0.0026*Math.exp(-(arco*arco)/(0.0030*0.0030))*ss(0.004,0.03,r);d-=0.0022*Math.cos(k*3)*ss(0.02,0.12,r);
    const y0=yb(z);d-=0.0022*(1-ss(0.010,0.013,y-y0));return smax(d,(y0-y)*0.98,0.005);};
  const f=(x,y,z)=>smin(cop(x,y,z),elipsoide(x,y,z,0,cy+RY+0.003,cz,0.0135,0.0075,0.0135),0.0025);
  const vis=(x,y,z)=>{const ym=0.1275-2.35*x*x-0.03*(z-0.17)-0.35*Math.max(z-0.20,0)**1.5;const pl=elipsoide(x,0,z,0,0,0.092,0.143,1,0.178);return smax(smax(Math.abs(y-ym)*0.88-0.0052,pl,0.007),(0.10-z),0.006);};
  const M=(fn,a,b,paso)=>{const m=malla(fn,a,b,paso),n=m.pos.length/3,ao=new Float32Array(n),co=new Float32Array(n*3).fill(1);const T=(x,y,z)=>Math.min(f(x,y,z),vis(x,y,z));for(let i=0;i<n;i++)ao[i]=oclusion(T,[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]],0.022,1.05);return geoDe(m,{aAO:BA(ao,1),color:BA(co,3),aRest:BA(new Float32Array(m.pos),3)});};
  const mt=tela({color:rojo,tipo:'gorra',sheen:0.35,rugoso:0.82}),a=new THREE.Mesh(M(f,[-0.205,0.070,-0.222],[0.205,0.266,0.200],0.0056),mt),b=new THREE.Mesh(M(vis,[-0.152,0.050,0.085],[0.152,0.146,0.282],0.0044),mt);for(const m of [a,b]){m.castShadow=m.receiveShadow=true;g.add(m);}
  const tr=[];const z0=(x,y)=>{const t=rayo(cop,x,y,0.4,0,0,-1,0.8);return 0.4-t;};const desde=(ph,th)=>{const d=V3(Math.sin(ph)*Math.sin(th),Math.cos(th),Math.cos(ph)*Math.sin(th));const t=rayo(cop,d.x*0.4,cy+d.y*0.4,cz+d.z*0.4,-d.x,-d.y,-d.z,0.4);const p=V3(d.x*(0.4-t),cy+d.y*(0.4-t),cz+d.z*(0.4-t)),n=grad(cop,p.x,p.y,p.z);return [p,V3(...n)];};
  for(let k=0;k<6;k++)for(const s of [-1,1]){const P=[],N=[];for(let i=0;i<9;i++){const th=lerp(0.17,1.36,i/8),r=Math.sin(th)*0.19;const [p,n]=desde(k*Math.PI/3+s*0.0062/Math.max(r,0.02),th);if(p.y<yb(p.z)+0.016)break;P.push(p);N.push(n);}if(P.length>2)tr.push({p:P,n:N});}
  for(const e of [0.016,0.034,0.052,0.070]){const P=[],N=[];for(let i=0;i<=22;i++){const a=lerp(-1.18,1.18,i/22),rx=0.143-e*0.80,rz=0.178-e;const x=Math.sin(a)*rx,z=0.092+Math.cos(a)*rz;if(cop(x,0.12,z)<0.004)continue;const t=rayo(vis,x,0.2,z,0,-1,0,0.2);if(t<0)continue;const p=V3(x,0.2-t,z);P.push(p);N.push(V3(...grad(vis,p.x,p.y,p.z)));}if(P.length>3)tr.push({p:P,n:N});}
  g.add(puntadas(tr,{color:o.hilo||0xe88a72,largo:0.0050,r:0.00062,paso:0.0086}));
  /* parche */
  const n=22,P=[],U=[],N=[],I=[];const R=0.0455,py=0.1800;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let u=i/n*2-1,v=j/n*2-1;const du=u*Math.sqrt(1-v*v/2),dv=v*Math.sqrt(1-u*u/2);const x=du*R,y=py+dv*R*0.92,z=z0(x,y),q=grad(cop,x,y,z);const h=0.0030*(1-ss(0.90,1,Math.hypot(du,dv)))+0.0002;const nl=[x*0.9/0.19,(y-cy)*1.0/0.158,0.9];const l=Math.hypot(...nl);P.push(x+nl[0]/l*h,y+nl[1]/l*h,z+nl[2]/l*h+0.0015);N.push(nl[0]/l,nl[1]/l,nl[2]/l);U.push(0.5+du*0.5,0.5+dv*0.5);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
  const gp=new THREE.BufferGeometry();gp.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gp.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));gp.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));gp.setIndex(I);const pm=new THREE.Mesh(gp,new THREE.MeshStandardMaterial({map:dibujoParche(),roughness:0.85}));pm.receiveShadow=true;g.add(pm);
  return {g,f:cop};}
