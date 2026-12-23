/* Manos gorditas de cinco dedos cortos, con tres coyunturas cada uno. Dedos hacia -y, palma hacia +z, pulgar hacia +x (la otra mano es el espejo). */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,capsula,caja,elipsoide,esfera,malla,oclusion} from './sdf.js';
import {geoDe} from './materiales.js';
const V3=(...a)=>new THREE.Vector3(...a);
const F=[// base, dirección, largos, radios
  {n:'pulgar',b:[0.027,-0.012,0.008],d:[0.76,-0.62,0.20],l:[0.022,0.018,0.013],r:[0.0162,0.0148,0.0136],z:[-0.50,-0.30,0.80],c:0},
  {n:'indice',b:[0.0335,-0.048,0.000],d:[0.17,-1,0],l:[0.020,0.015,0.011],r:[0.0126,0.0122,0.0114],z:[0,0,1],c:-0.09},
  {n:'medio',b:[0.0114,-0.053,0.000],d:[0.045,-1,0],l:[0.021,0.016,0.012],r:[0.0128,0.0123,0.0115],z:[0,0,1],c:-0.03},
  {n:'anular',b:[-0.0110,-0.051,0.000],d:[-0.09,-1,0],l:[0.020,0.015,0.011],r:[0.0124,0.0119,0.0111],z:[0,0,1],c:0.03},
  {n:'menique',b:[-0.0322,-0.044,0.000],d:[-0.24,-1,0],l:[0.016,0.012,0.009],r:[0.0112,0.0107,0.0099],z:[0,0,1],c:0.09}];
/* cada dedo: [coyuntura1, coyuntura2, coyuntura3, abrir] en radianes */
export const MANOS={
  relajada:[[0.10,0.22,0.18,0],[0.26,0.34,0.20,0],[0.36,0.44,0.26,0],[0.44,0.50,0.30,0],[0.46,0.52,0.30,0]],
  abierta:[[-0.18,0.02,0.02,0.10],[-0.05,0.08,0.06,0.10],[-0.04,0.08,0.06,0.02],[-0.02,0.10,0.06,-0.08],[0.00,0.12,0.08,-0.20]],
  suave:[[0.00,0.12,0.10,0.04],[0.10,0.20,0.14,0.05],[0.18,0.26,0.16,0.01],[0.24,0.30,0.18,-0.04],[0.28,0.34,0.20,-0.10]],
  punio:[[0.62,0.72,0.55,-0.25],[1.42,1.62,0.95,0],[1.46,1.64,0.95,0],[1.48,1.62,0.95,0],[1.48,1.58,0.92,0]],
  senalar:[[0.55,0.66,0.45,-0.22],[0.02,0.06,0.04,0],[1.36,1.56,0.90,0],[1.44,1.60,0.92,0],[1.46,1.56,0.90,0]],
  pulgar:[[-0.42,-0.06,-0.04,0.25],[1.42,1.62,0.95,0],[1.46,1.64,0.95,0],[1.48,1.62,0.95,0],[1.48,1.58,0.92,0]],
  uno:[[0.62,0.70,0.45,-0.24],[0.02,0.05,0.04,0],[1.42,1.60,0.92,0],[1.46,1.62,0.92,0],[1.46,1.56,0.90,0]],
  dos:[[0.62,0.74,0.50,-0.26],[0.02,0.05,0.04,0.16],[0.02,0.06,0.04,-0.10],[1.44,1.62,0.92,0],[1.46,1.58,0.90,0]],
  tres:[[0.60,0.76,0.52,-0.26],[0.02,0.05,0.04,0.16],[0.02,0.06,0.04,0.0],[0.04,0.08,0.05,-0.16],[1.46,1.58,0.90,0]],
  tapar:[[0.18,0.18,0.12,-0.05],[0.16,0.18,0.10,-0.03],[0.18,0.20,0.10,0],[0.18,0.20,0.10,0.03],[0.18,0.20,0.10,0.06]],
  agarrar:[[0.40,0.42,0.30,0.05],[0.78,0.90,0.50,0],[0.84,0.94,0.52,0],[0.88,0.94,0.52,0],[0.90,0.94,0.52,0]]};
export const mezclaMano=(a,b,k)=>a.map((d,i)=>d.map((x,j)=>x+(b[i][j]-x)*k));

function base(D){const y=V3(-D.d[0],-D.d[1],-D.d[2]).normalize(),z=V3(...D.z);z.addScaledVector(y,-z.dot(y)).normalize();const x=V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
let _geo={};
function geometria(col,gordo){const key=col.id+gordo;if(_geo[key])return _geo[key];
  const D=F.map(f=>{const d=V3(...f.d).normalize(),p=[V3(...f.b)];for(const l of f.l)p.push(p[p.length-1].clone().addScaledVector(d,l));return {...f,p,dir:d,L:f.l[0]+f.l[1]+f.l[2]};});
  const dedo=(q,x,y,z)=>{const p=q.p,r=q.r;const g=gordo;let d=capsula(x,y,z,p[0].x,p[0].y,p[0].z,p[1].x,p[1].y,p[1].z,r[0]*g,r[1]*g);d=smin(d,capsula(x,y,z,p[1].x,p[1].y,p[1].z,p[2].x,p[2].y,p[2].z,r[1]*g,r[2]*g),0.0012);d=smin(d,capsula(x,y,z,p[2].x,p[2].y,p[2].z,p[3].x,p[3].y,p[3].z,r[2]*g,r[2]*g*0.92),0.0012);return d;};
  const palma=(x,y,z)=>{let d=caja(x,y,z,0.0005,-0.032,-0.0005,0.0410,0.0250,0.0165*gordo,0.0160*gordo);d=smin(d,capsula(x,y,z,0,0.012,0,0,-0.010,0,0.0245*gordo,0.0225*gordo),0.020);d=smin(d,elipsoide(x,y,z,0.0230,-0.024,0.0095,0.0165,0.0220,0.0130*gordo),0.012);d=smin(d,elipsoide(x,y,z,-0.0245,-0.028,0.0070,0.0135,0.0220,0.0115*gordo),0.012);return d;};
  const f=(x,y,z)=>{let d=9;for(let i=1;i<5;i++)d=smin(d,dedo(D[i],x,y,z),0.0036);let p=palma(x,y,z);d=smin(p,d,0.0120);return smin(d,dedo(D[0],x,y,z),0.0125);};
  const m=malla(f,[-0.070,-0.142,-0.031],[0.094,0.047,0.036],0.0028),n=m.pos.length/3;const co=new Float32Array(n*3),ao=new Float32Array(n),zo=new Float32Array(n),re=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  const w=new Array(16),P=V3();for(let i=0;i<n;i++){P.fromArray(m.pos,i*3);w.fill(0);let s=0;const mem=[];for(let q=0;q<5;q++){const d=dedo(D[q],P.x,P.y,P.z);const e=Math.exp(-Math.max(d+0.004,0)/0.0030);mem.push(e);s+=e;}
        for(let q=0;q<5;q++){const D0=D[q],me=s>1e-9?mem[q]/s:0;const v=P.clone().sub(D0.p[0]).dot(D0.dir);const a=ss(q?-0.010:-0.014,q?0.011:0.014,v)*(s>1e-4?1:0),b=ss(-0.007,0.007,v-D0.l[0]),c=ss(-0.006,0.006,v-D0.l[0]-D0.l[1]);w[0]+=me*(1-a);w[1+q*3]+=me*a*(1-b);w[2+q*3]+=me*a*b*(1-c);w[3+q*3]+=me*a*b*c;
    }
    if(s<1e-9)w[0]=1;const or=w.map((x,j)=>[x,j]).sort((a,b)=>b[0]-a[0]).slice(0,4);const t=or.reduce((a,b)=>a+b[0],0)||1;for(let j=0;j<4;j++){si[i*4+j]=or[j][1];sw[i*4+j]=or[j][0]/t;}
    const nn=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]];ao[i]=lerp(1,oclusion(f,[P.x,P.y,P.z],nn,0.014,1.1),0.75);const pal=ss(0.1,0.8,nn[2])*0.42,pun=ss(0.075,0.115,-P.y)*0.25;for(let e=0;e<3;e++){const c=lerp(col.piel[e],col.rojo[e],cl(pal*0.35+pun*0.8));co[i*3+e]=lerp(c,col.claro[e],pal*0.5);}re[i*3]=P.x+0.4;re[i*3+1]=P.y+0.5;re[i*3+2]=P.z-0.5;}
  const g=geoDe(m,{color:new THREE.BufferAttribute(co,3),aAO:new THREE.BufferAttribute(ao,1),aZona:new THREE.BufferAttribute(zo,1),aRest:new THREE.BufferAttribute(re,3),skinIndex:new THREE.BufferAttribute(si,4),skinWeight:new THREE.BufferAttribute(sw,4)});return _geo[key]={g,D};}

export function crearMano(col,mp,{gordo=1,tam=1}={}){
  const {g:geo,D}=geometria(col,gordo);const raiz=new THREE.Group();raiz.scale.setScalar(tam);const m=new THREE.SkinnedMesh(geo,mp);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;const pal=new THREE.Bone(),hu=[pal],dd=[];
  D.forEach((f)=>{const q0=base(f);let pa=pal;const js=[];for(let j=0;j<3;j++){const b=new THREE.Bone();if(!j){b.position.copy(f.p[0]);b.quaternion.copy(q0);}else b.position.set(0,-f.l[j-1],0);pa.add(b);hu.push(b);js.push(b);pa=b;}dd.push({q0,js});});
  m.add(pal);raiz.add(m);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(hu));
  const e=new THREE.Euler(),q=new THREE.Quaternion();
  function dedos(p){for(let i=0;i<5;i++){const d=dd[i],v=p[i];e.set(-v[0],0,v[3]+F[i].c*(1+0.6*Math.min(v[0],1)),'ZXY');d.js[0].quaternion.copy(d.q0).multiply(q.setFromEuler(e));d.js[1].rotation.set(-v[1],0,0);d.js[2].rotation.set(-v[2],0,0);}}
  dedos(MANOS.relajada);return {g:raiz,m,dedos,punta:(i,o)=>dd[i].js[2].localToWorld(o.set(0,-D[i].l[2],0))};}
