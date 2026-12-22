/* Utilería del episodio 3: sombrilla de encaje, llave de tuercas, murciélagos, patitos, nubecita, peatones, cámara de fotos, disco de vinilo, niebla y corazones. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {siluetaMurci,lunaGeo} from './personajes.js';
const PI=Math.PI,TAU=PI*2;
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const rnd=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
const M=(color,rough=0.8,metal=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});
function malla(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],sombra=true){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=sombra;m.receiveShadow=true;parent.add(m);return m;}
const grupo=(p,pos=[0,0,0])=>{const g=new THREE.Group();g.position.set(...pos);p&&p.add(g);return g;};
const rbox=(w,h,d,r=0.01,s=3)=>new RoundedBoxGeometry(w,h,d,s,r);
function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}

/* ---------- SOMBRILLA DE ENCAJE ----------
   Origen: la mano (parte media del bastón). abrir(k): 0 cerrada, 1 abierta. colocar(mano, dirección del bastón, giro). */
export function crearSombrilla(){
  const root=new THREE.Group();const LB=1.0,NR=8,RC=0.36;const palo=M(0x15121a,0.4,0.2),plata=M(0xcfd3dd,0.25,0.9);
  const cuerpo=grupo(root,[0,0,0]);
  malla(cuerpo,new THREE.CylinderGeometry(0.0085,0.0085,LB,12),palo,[0,LB/2-0.1,0]);
  // mango curvo
  const cv=new THREE.CatmullRomCurve3([V3(0,-0.1,0),V3(0,-0.15,0),V3(0.012,-0.185,0),V3(0.042,-0.198,0),V3(0.07,-0.18,0),V3(0.074,-0.15,0)]);
  malla(cuerpo,new THREE.TubeGeometry(cv,30,0.011,10,false),M(0x6a3fa0,0.45),[0,0,0]);malla(cuerpo,new THREE.SphereGeometry(0.0125,12,10),plata,[0.074,-0.147,0]);
  malla(cuerpo,new THREE.CylinderGeometry(0.0125,0.0125,0.018,14),plata,[0,-0.095,0]);
  const YT=LB-0.1;// punta de arriba
  malla(cuerpo,new THREE.ConeGeometry(0.008,0.055,10),plata,[0,YT+0.028,0]);
  // tela: malla radial que se recalcula según k
  const nu=NR*14,nv=16;const pos=new Float32Array((nu+1)*(nv+1)*3),uv=new Float32Array((nu+1)*(nv+1)*2),idx=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){uv.set([i/nu,1-j/nv],(j*(nu+1)+i)*2);if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,e=c+1;idx.push(a,c,b,b,c,e);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);
  const tex=canvasTex(1024,512,(x,w,h)=>{x.fillStyle='#1d1824';x.fillRect(0,0,w,h);
    for(let g=0;g<NR;g++){const x0=g*w/NR;x.strokeStyle='#5b3a86';x.lineWidth=5;x.beginPath();x.moveTo(x0,0);x.lineTo(x0,h);x.stroke();}
    x.fillStyle='#4a2c70';x.fillRect(0,h*0.76,w,h*0.24);x.fillStyle='#8f5fd0';for(let i=0;i<64;i++){x.beginPath();x.arc((i+0.5)*w/64,h*0.77,w/128,PI,0);x.fill();}
    x.fillStyle='#1d1824';for(let r=0;r<2;r++)for(let i=0;i<64;i++){x.beginPath();x.arc((i+(r%2)*0.5)*w/64,h*(0.84+r*0.075),4.6,0,7);x.fill();}
    x.fillStyle='#a77be6';x.fillRect(0,h*0.965,w,h*0.035);});
  const mt=new THREE.MeshStandardMaterial({map:tex,roughness:0.8,side:THREE.DoubleSide});const tela=new THREE.Mesh(geo,mt);tela.castShadow=true;tela.receiveShadow=true;tela.frustumCulled=false;cuerpo.add(tela);
  const varillas=[];for(let i=0;i<NR;i++){const v=malla(cuerpo,new THREE.CylinderGeometry(0.0028,0.0028,1,6),plata,[0,0,0]);varillas.push(v);}
  const punto=(a,v,k)=>{// v: 0 punta, 1 orilla
    const ab=lerp(0.045,1.0,k);const ang=lerp(0.06,1.22,k);const seg=0.42;const r=Math.sin(ang*Math.pow(v,0.85))*seg*lerp(0.5,0.93,k)+0.004;const y=YT-(1-Math.cos(ang*v*lerp(0.2,1,k)))*seg*0.72*k-lerp(v*0.40,0,k);
    const fes=1-0.075*k*v*v*Math.pow(Math.abs(Math.sin(a*NR/2)),1.4)-(1-k)*0.35*v*Math.pow(Math.abs(Math.sin(a*NR/2)),2);const pan=-0.022*k*Math.sin(v*PI)*0;
    const pic=v>0.96?0.0:0;return [Math.sin(a)*r*fes,y+pan+pic+(k*0.035*v*v*Math.pow(Math.abs(Math.sin(a*NR/2)),1.6)),Math.cos(a)*r*fes];};
  let kAct=-1;function abrir(k){if(Math.abs(k-kAct)<1e-4)return;kAct=k;let q=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu*TAU;const [px,py,pz]=punto(a,j/nv,k);pos[q++]=px;pos[q++]=py;pos[q++]=pz;}
    geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
    varillas.forEach((v,i)=>{const a=i/NR*TAU;const e=V3(...punto(a,0.98,k)),o=V3(0,YT-lerp(0.3,0.16,k),0);const d=e.clone().sub(o);v.position.copy(o).addScaledVector(d,0.5);v.scale.set(1,d.length(),1);v.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());v.visible=k>0.05;});}
  abrir(1);const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
  return {root,abrir,YT,colocar(mano,dir=V3(0,1,0),giro=0,bajar=0){root.position.copy(mano);qa.setFromUnitVectors(V3(0,1,0),dir.clone().normalize());qb.setFromAxisAngle(V3(0,1,0),giro);root.quaternion.copy(qa).multiply(qb);cuerpo.position.y=-bajar;}};}

/* ---------- LLAVE DE TUERCAS ---------- (eje Y, 0.3 m) */
export function crearLlave(){const root=new THREE.Group();const ac=M(0xc9ced8,0.24,0.95),ro=M(0xd23b30,0.5);
  malla(root,rbox(0.03,0.21,0.013,0.005),ac,[0,0,0]);malla(root,rbox(0.036,0.12,0.02,0.009),ro,[0,-0.035,0]);
  {const sh=new THREE.Shape();sh.absarc(0,0,0.037,PI*0.5+0.62,PI*0.5-0.62+TAU,false);sh.lineTo(0.0165,0.006);sh.lineTo(0.0165,-0.004);sh.lineTo(-0.0165,-0.004);sh.lineTo(-0.0165,0.006);const g=new THREE.ExtrudeGeometry(sh,{depth:0.012,bevelEnabled:true,bevelThickness:0.0025,bevelSize:0.002,bevelSegments:2,curveSegments:24});g.translate(0,0,-0.006);malla(root,g,ac,[0,0.128,0],[0,0,0.18]);}
  malla(root,new THREE.TorusGeometry(0.024,0.0095,10,24),ac,[0,-0.122,0]);
  return {root};}

/* ---------- MURCIÉLAGOS ---------- cada uno: cuerpo + dos alas que aletean */
export function crearMurcielagos(n=9){const grupoM=new THREE.Group();const m=M(0x1c1626,0.7,0,{side:THREE.DoubleSide}),mo=new THREE.MeshBasicMaterial({color:0xffe066});const L=[];
  const wing=s=>{const u=0.11;const sh=new THREE.Shape();const P=(a,b)=>[s*a*u,b*u];sh.moveTo(...P(0,0.16));sh.quadraticCurveTo(...P(0.3,0.2),...P(0.46,0.5));sh.quadraticCurveTo(...P(0.85,0.42),...P(1.15,0));sh.quadraticCurveTo(...P(0.92,0),...P(0.78,-0.26));sh.quadraticCurveTo(...P(0.6,-0.06),...P(0.44,-0.32));sh.quadraticCurveTo(...P(0.24,-0.08),...P(0,-0.2));return new THREE.ShapeGeometry(sh,8);};
  const gL=wing(-1),gR=wing(1);
  for(let i=0;i<n;i++){const g=grupo(grupoM);const c=grupo(g);malla(c,new THREE.SphereGeometry(0.024,14,12),m,[0,0,0],[0,0,0],[1,1.25,1]);malla(c,new THREE.SphereGeometry(0.019,14,12),m,[0,0.032,0.006]);
    [-1,1].forEach(s=>{malla(c,new THREE.ConeGeometry(0.0075,0.021,8),m,[s*0.011,0.053,0.004],[0,0,-s*0.25]);malla(c,new THREE.SphereGeometry(0.0043,8,6),mo,[s*0.0075,0.036,0.023],[0,0,0],[1,1,1],false);});
    const a=grupo(c),b=grupo(c);malla(a,gL,m);malla(b,gR,m);L.push({g,a,b,c});}
  return {grupo:grupoM,L,n,
    /* poner(i, posición, rumbo(yaw), escala, t): lo coloca y aletea */
    poner(i,p,yaw=0,esc=1,t=0,incl=0){const o=L[i];o.g.visible=true;o.g.position.copy(p);o.g.rotation.set(incl,yaw,0);o.g.scale.setScalar(esc);const f=Math.sin(t*(19+rnd(i)*7)+i*2.1);o.a.rotation.y=f*0.95+0.1;o.b.rotation.y=-f*0.95-0.1;o.c.position.y=-f*0.014;},
    ver(v){grupoM.visible=v;if(!v)return;L.forEach(o=>o.g.visible=false);}};}

/* ---------- PATITOS DE HULE ---------- */
export function crearPatito(gotico=false){const root=new THREE.Group();const g=grupo(root);const am=gotico?M(0x241c30,0.32):M(0xffcf1f,0.3),pi=gotico?M(0x6d1038,0.35):M(0xff7a1a,0.35),neg=new THREE.MeshBasicMaterial({color:0x120d16}),bl=new THREE.MeshBasicMaterial({color:0xffffff});
  malla(g,new THREE.SphereGeometry(0.1,34,24),am,[0,0.078,-0.012],[0.1,0,0],[0.93,0.78,1.18]);
  malla(g,new THREE.ConeGeometry(0.05,0.09,22),am,[0,0.125,-0.13],[-1.0,0,0],[1,1,0.6]);
  [-1,1].forEach(s=>malla(g,new THREE.SphereGeometry(0.056,20,16),am,[s*0.084,0.092,-0.022],[0.25,s*0.25,0],[0.36,0.66,1.05]));
  const cab=grupo(g,[0,0.196,0.058]);malla(cab,new THREE.SphereGeometry(0.071,32,24),am,[0,0,0]);
  malla(cab,new THREE.SphereGeometry(0.03,22,14),pi,[0,-0.013,0.072],[0.12,0,0],[1.12,0.38,1.0]);malla(cab,new THREE.SphereGeometry(0.026,22,14),pi,[0,-0.026,0.066],[0.3,0,0],[1.0,0.3,0.9]);
  const ojos=[];[-1,1].forEach(s=>{const o=grupo(cab,[s*0.0335,0.014,0.0585]);o.rotation.y=s*0.5;malla(o,new THREE.SphereGeometry(0.0125,16,12),neg,[0,0,0],[0,0,0],[0.85,1.15,0.5],false);malla(o,new THREE.SphereGeometry(0.0042,8,6),bl,[-s*0.002+0.003,0.0055,0.006],[0,0,0],[1,1,0.5],false);ojos.push(o);});
  const extra={};
  if(gotico){const pe=M(0x120e18,0.45,0,{side:THREE.DoubleSide}),mo=M(0x9a45f0,0.45,0,{emissive:0x3a1070,emissiveIntensity:0.4}),pl=M(0xd4d8e2,0.25,0.9);
    malla(cab,new THREE.SphereGeometry(0.0765,34,20,0,TAU,0,PI*0.5),pe,[0,0.006,-0.006],[-0.42,0,0]);// pelo
    {const nu=40,nv=6,ps=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,ph=lerp(-1.0,1.0,u),th=lerp(0.12,0.36+0.012*Math.abs(Math.sin(u*PI*7)),v)*PI,r=0.0785;ps.push(r*Math.sin(ph)*Math.sin(th),r*Math.cos(th),r*Math.cos(ph)*Math.sin(th));if(i<nu&&j<nv){const a=j*(nu+1)+i;ix.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2);}}
      const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));ge.setIndex(ix);ge.computeVertexNormals();malla(cab,ge,pe);}
    [-1,1].forEach(s=>malla(cab,new THREE.CapsuleGeometry(0.0145,0.075,6,14),s>0?mo:pe,[s*0.069,-0.03,0.012],[0,0,s*0.12],[0.8,1,1]));
    ojos.forEach((o,i)=>{const s=i?1:-1;const sm=new THREE.Mesh(new THREE.CircleGeometry(0.019,24),new THREE.MeshStandardMaterial({color:0x7a3fc0,roughness:0.8}));sm.position.z=-0.0012;sm.scale.set(1,1.25,1);o.add(sm);
      const lid=malla(o,new THREE.SphereGeometry(0.0138,18,10,0,TAU,0,PI/2),M(0x7a3fc0,0.6),[0,0.0005,0],[-0.55,0,0],[0.88,1.16,0.56],false);malla(o,new THREE.BoxGeometry(0.013,0.003,0.002),neg,[s*0.0155,0.0085,0.001],[0,0,s*0.55],[1,1,1],false);});
    malla(g,new THREE.CylinderGeometry(0.052,0.058,0.013,28),M(0x0e0b12,0.5),[0,0.142,0.034],[0.32,0,0]);const l=malla(g,lunaGeo(0.018,0.005),pl,[0,0.118,0.103],[-0.2,0,0]);
    // sombrillita
    const so=grupo(g,[0.098,0.135,0.02]);so.rotation.z=-0.2;malla(so,new THREE.CylinderGeometry(0.0032,0.0032,0.2,8),M(0x15121a,0.5),[0,0.06,0]);const c=new THREE.ConeGeometry(0.085,0.055,8,1,true);malla(so,c,M(0x2a2035,0.8,0,{side:THREE.DoubleSide,flatShading:true}),[0,0.17,0]);malla(so,new THREE.TorusGeometry(0.0825,0.0035,6,8),mo,[0,0.143,0],[PI/2,0,PI/8]);malla(so,new THREE.SphereGeometry(0.005,8,6),pl,[0,0.2,0]);
    extra.sombrilla=so;}
  return {root,g,cab,ojos,...extra,
    /* brinco y apachurrón: k 0..1 */
    apachurrar(k){g.scale.set(1+0.16*k,1-0.24*k,1+0.16*k);},mirar(yaw,pitch=0){cab.rotation.set(-pitch,yaw,0);}};}

/* ---------- NUBECITA CON LLUVIA ---------- (sobre la cabeza) */
export function crearNube(){const root=new THREE.Group();const c=grupo(root);const g1=M(0x8b8fa6,0.95),g2=M(0x6c7089,0.95);
  [[0,0,0,0.15,g1],[-0.15,-0.02,0.01,0.11,g1],[0.16,-0.015,0.0,0.12,g1],[-0.07,0.075,-0.01,0.12,g1],[0.08,0.085,0.0,0.105,g1],[-0.25,-0.045,0,0.07,g2],[0.265,-0.045,0,0.075,g2],[0,-0.05,0.05,0.12,g2],[-0.1,-0.055,-0.05,0.1,g2],[0.12,-0.055,0.04,0.1,g2]].forEach(([a,b,d,r,m])=>malla(c,new THREE.SphereGeometry(r,26,18),m,[a,b,d],[0,0,0],[1.05,0.82,0.95]));
  const N=170;const gt=new THREE.CapsuleGeometry(0.0046,0.05,3,6);const mg=new THREE.MeshBasicMaterial({color:0x9fd4ff,transparent:true,opacity:0.85});const gotas=new THREE.InstancedMesh(gt,mg,N);gotas.frustumCulled=false;root.add(gotas);
  const ra=new THREE.Shape();[[0.01,0],[-0.035,-0.075],[-0.006,-0.072],[-0.03,-0.15],[0.04,-0.052],[0.008,-0.056],[0.036,0]].forEach(([a,b],i)=>i?ra.lineTo(a,b):ra.moveTo(a,b));
  const rayo=malla(root,new THREE.ExtrudeGeometry(ra,{depth:0.012,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffe45c}),[0.03,-0.1,0.08],[0,0,0],[1,1,1],false);
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s1=V3(1,1,1),p=V3(0,0,0);
  return {root,rayo,
    /* k: tamaño 0..1; ll: lluvia 0..1; alto: caída; techo(x,z): altura (local) donde chocan las gotas */
    actualizar(t,{k=1,ll=1,alto=1.0,techo=null,rayoK=0}){root.visible=k>0.01;c.scale.setScalar(Math.max(0.001,k));c.position.x=0.012*Math.sin(t*2.2);rayo.visible=rayoK>0.05;rayo.scale.setScalar(lerp(0.6,1.25,rayoK));let n=0;
      for(let i=0;i<N;i++){const x0=(rnd(i)*2-1)*0.24,z0=(rnd(i+50)*2-1)*0.12;const u=((t*2.4+rnd(i+9))%1);const y=-0.08-u*alto;const lim=techo?techo(x0,z0):-1e9;if(y<lim||i/N>ll)continue;p.set(x0+0.012*Math.sin(t*2.2),y,z0);m4.compose(p,q,s1);gotas.setMatrixAt(n++,m4);}
      gotas.count=n;gotas.instanceMatrix.needsUpdate=true;}};}

/* ---------- PEATONES IGUALES ---------- cuerpo sencillo, todos con la misma ropa. mujer: falda y pelo largo; hombre: pantalón y pelo corto */
export function crearPeaton(i=0,mujer=false){const root=new THREE.Group();const cu=grupo(root);const piel=M([0xe0b08c,0xc98f68,0xeac3a2,0xa8714c][i%4],0.7),ropa=M(0x8f98a8,0.85),osc=M(0x6b7484,0.85),pelo=M([0x4a3a30,0x2e2622,0x6a5240][i%3],0.8),neg=new THREE.MeshBasicMaterial({color:0x1b1a20});
  malla(cu,new THREE.CapsuleGeometry(0.115,0.2,8,22),ropa,[0,0.56,0],[0,0,0],[1,1,0.8]);malla(cu,new THREE.CylinderGeometry(0.045,0.05,0.06,14),piel,[0,0.77,0]);
  if(mujer)malla(cu,new THREE.CylinderGeometry(0.105,0.19,0.24,26),osc,[0,0.38,0],[0,0,0],[1,1,0.85]);
  const cab=grupo(cu,[0,0.93,0]);malla(cab,new THREE.SphereGeometry(0.155,30,22),piel);
  malla(cab,new THREE.SphereGeometry(0.163,30,18,0,TAU,0,PI*0.5),pelo,[0,0.006,-0.008],[-0.38,0,0]);
  if(mujer)malla(cab,new THREE.CapsuleGeometry(0.115,0.12,8,20),pelo,[0,-0.06,-0.075],[0,0,0],[1.15,1,0.6]);
  const ojos=[];[-1,1].forEach(s=>{ojos.push(malla(cab,new THREE.SphereGeometry(0.0165,14,10),neg,[s*0.055,0.012,0.143],[0,s*0.3,0],[0.85,1.2,0.4],false));});
  malla(cab,new THREE.SphereGeometry(0.015,12,10),piel,[0,-0.022,0.156]);const boca=malla(cab,rbox(0.045,0.008,0.004,0.003),M(0x7a3b38,0.8),[0,-0.066,0.142],[0.2,0,0],[1,1,1],false);
  const pie=[-1,1].map(s=>{const p=grupo(cu,[s*0.055,0.36,0]);malla(p,new THREE.CapsuleGeometry(0.043,0.24,6,14),mujer?M(0xc7a58c,0.8):osc,[0,-0.16,0]);malla(p,rbox(0.075,0.05,0.135,0.022),M(0x33363f,0.6),[0,-0.335,0.024]);return p;});
  const bra=[-1,1].map(s=>{const b=grupo(cu,[s*0.135,0.69,0]);b.rotation.z=s*0.12;malla(b,new THREE.CapsuleGeometry(0.033,0.21,6,14),ropa,[0,-0.12,0]);malla(b,new THREE.SphereGeometry(0.035,14,10),piel,[0,-0.265,0]);return b;});
  const mal=grupo(bra[0],[0,-0.31,0]);malla(mal,rbox(0.06,0.11,0.15,0.012),M(0x4c5361,0.6),[0,-0.05,0]);malla(mal,new THREE.TorusGeometry(0.02,0.0045,6,14,PI),neg,[0,0.005,0],[0,PI/2,0]);
  return {root,cab,mujer,
    /* fase: paso; mira: giro de cabeza; sonrie 0..1 */
    andar(fase,mira=0,sonrie=0){pie[0].rotation.x=Math.sin(fase)*0.62;pie[1].rotation.x=-Math.sin(fase)*0.62;bra[0].rotation.x=-Math.sin(fase)*0.38;bra[1].rotation.x=Math.sin(fase)*0.38;cu.position.y=Math.abs(Math.cos(fase))*0.022;cab.rotation.set(0,mira,0);boca.scale.set(1+sonrie*0.4,1+sonrie*2.2,1);ojos.forEach(o=>o.scale.set(0.85*(1+0.25*sonrie),1.2*(1+0.25*sonrie),0.4));}};}

/* ---------- CÁMARA DE FOTOS CON FLASH ---------- (mira a +z) */
export function crearCamara(){const root=new THREE.Group();const ne=M(0x23232b,0.6),pl=M(0xc4c9d4,0.3,0.85);malla(root,rbox(0.2,0.125,0.075,0.016),ne);malla(root,rbox(0.2,0.03,0.077,0.01),pl,[0,0.05,0]);malla(root,rbox(0.07,0.035,0.06,0.01),pl,[0,0.077,0]);
  malla(root,new THREE.CylinderGeometry(0.048,0.05,0.07,30),ne,[0,-0.008,0.065],[PI/2,0,0]);malla(root,new THREE.TorusGeometry(0.046,0.005,10,34),pl,[0,-0.008,0.1]);malla(root,new THREE.CircleGeometry(0.037,30),M(0x1a2b52,0.08,0.4),[0,-0.008,0.1012]);malla(root,new THREE.CircleGeometry(0.009,16),new THREE.MeshBasicMaterial({color:0xcfe3ff}),[-0.013,0.008,0.102]);
  const bra=grupo(root,[0.075,0.11,0]);malla(bra,new THREE.CylinderGeometry(0.008,0.008,0.09,10),ne,[0,0,0]);malla(bra,new THREE.SphereGeometry(0.052,26,16,0,TAU,0,PI/2),pl,[0,0.085,0.01],[-PI/2,0,0],[1,0.55,1]);
  const foco=malla(bra,new THREE.SphereGeometry(0.02,16,12),new THREE.MeshStandardMaterial({color:0xf4f7ff,emissive:0xffffff,emissiveIntensity:0,roughness:0.3}),[0,0.085,0.02],[0,0,0],[1,1,1],false);const luz=new THREE.PointLight(0xffffff,0,5,1.4);luz.position.set(0.075,0.2,0.12);root.add(luz);
  return {root,destello(k){foco.material.emissiveIntensity=k*9;luz.intensity=k*5;}};}

/* ---------- DISCO DE VINILO ---------- */
export function crearVinilo(){const root=new THREE.Group();const t=canvasTex(512,512,(x,w)=>{const c=w/2;x.fillStyle='#17141d';x.beginPath();x.arc(c,c,c,0,7);x.fill();for(let r=92;r<250;r+=3.5){x.strokeStyle=`rgba(255,255,255,${0.035+0.05*rnd(r)})`;x.lineWidth=1.4;x.beginPath();x.arc(c,c,r,0,7);x.stroke();}
    const g=x.createConicGradient(0.4,c,c);[0,0.06,0.12,0.5,0.56,0.62,1].forEach((s,i)=>g.addColorStop(s,`rgba(200,170,255,${[0,0.2,0,0,0.2,0,0][i]})`));x.fillStyle=g;x.beginPath();x.arc(c,c,c-3,0,7);x.fill();
    x.fillStyle='#8a45e6';x.beginPath();x.arc(c,c,84,0,7);x.fill();x.fillStyle='#e9d9ff';x.save();x.translate(c,c-38);x.beginPath();x.arc(0,0,20,0.6,TAU-0.6);x.quadraticCurveTo(-4,0,20*Math.cos(0.6),20*Math.sin(0.6));x.fill();x.restore();x.fillStyle='#e9d9ff';for(let i=0;i<3;i++)x.fillRect(c-36+i*4,c+22+i*13,72-i*8,5);x.fillStyle='#0c0a10';x.beginPath();x.arc(c,c,9,0,7);x.fill();});
  const caras=new THREE.MeshStandardMaterial({map:t,roughness:0.35,metalness:0.1});const d=malla(root,new THREE.CylinderGeometry(0.15,0.15,0.006,64),[M(0x121017,0.5),caras,caras],[0,0,0],[PI/2,0,0]);return {root,giro(a){d.rotation.set(PI/2,a,0);}};}

/* ---------- NIEBLA AL RAS DEL PISO ---------- */
const texNiebla=canvasTex(256,256,(x,w)=>{for(let i=0;i<46;i++){const a=rnd(i)*TAU,r=rnd(i+9)*62,px=w/2+Math.cos(a)*r,py=w/2+Math.sin(a)*r,R=26+rnd(i+3)*40;const g=x.createRadialGradient(px,py,0,px,py,R);g.addColorStop(0,'rgba(255,255,255,0.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w);}});
export function crearNiebla(n=16,color=0xb9b6e0){const g=new THREE.Group();const ps=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texNiebla,color,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=2;g.add(s);ps.push(s);}
  return {grupo:g,
    /* sale de 'o' hacia 'd' y se queda flotando bajo; k: cantidad */
    actualizar(t,{o,d,ancho=0.7,largo=2.6,k=1,alto=0.16,esc=1,vel=0.35,color=null}){g.visible=k>0.01;const lat=V3(-d.z,0,d.x);ps.forEach((s,i)=>{const u=((t*vel*(0.7+0.5*rnd(i))+rnd(i*7))%1);s.position.copy(o).addScaledVector(d,u*largo).addScaledVector(lat,(rnd(i+4)-0.5)*2*ancho*(0.6+u*0.7));s.position.y=alto*(0.7+0.8*rnd(i+2))+0.03*Math.sin(t+i);
        const e=(0.75+0.75*rnd(i+5)+u*0.8)*esc;s.scale.set(e*1.35,e*0.62,1);s.material.rotation=(rnd(i)-0.5)*0.5+0.1*Math.sin(t*0.4+i);s.material.opacity=k*0.62*Math.sin(Math.min(1,u*1.15)*PI);if(color!=null)s.material.color.set(color);});},
    apagar(){g.visible=false;}};}

/* ---------- PEDESTAL, FOCO DE ESTUDIO ---------- */
export function crearSoftbox(){const root=new THREE.Group();const ne=M(0x1f1f27,0.6);malla(root,new THREE.CylinderGeometry(0.012,0.012,1.35,10),ne,[0,0.67,0]);[0,1,2].forEach(i=>{const a=i*TAU/3;malla(root,new THREE.CylinderGeometry(0.009,0.009,0.42,8),ne,[Math.sin(a)*0.13,0.12,Math.cos(a)*0.13],[Math.cos(a)*0.9,0,-Math.sin(a)*0.9]);});
  const c=grupo(root,[0,1.38,0]);malla(c,new THREE.CylinderGeometry(0.3,0.07,0.2,4,1,true),M(0x17171d,0.7,0,{side:THREE.DoubleSide}),[0,0,0.06],[PI/2,PI/4,0]);const pan=malla(c,new THREE.PlaneGeometry(0.41,0.41),new THREE.MeshBasicMaterial({color:0xfff6ea}),[0,0,0.155],[0,0,0],[1,1,1],false);return {root,c,pan};}
