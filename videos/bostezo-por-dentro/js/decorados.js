/* Decorados de juguete: fondos pintados, pisos, nubes de algodón, la lomita y el tablero de la familia. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,esfera,elipsoide,azar} from '../../../personajes/v2/sdf.js';
import {pinta} from '../../../personajes/v2/tierno.js';
import {tela} from '../../../personajes/v2/materiales.js';
export const V3=(...a)=>new THREE.Vector3(...a),TAU=Math.PI*2;
export const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.userData={x,w,h};return t;};
export const fis=(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:0.5,clearcoat:0.25,...o});
export const M=(g,m,p,r,som=true)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=som;o.receiveShadow=true;return o;};
export const uno=(c)=>{c[0]=c[1]=c[2]=1;};
/* bloque con orillas redondas: ancho, alto, fondo; el origen queda en el centro de la base */
export function bloque(w,h,d,r,mat){const s=new THREE.Shape(),a=w/2-r,b=h-r;s.moveTo(-a-r+r,0);s.moveTo(-a,r);s.lineTo(a,r);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:5});g.translate(0,0,-d/2+r);return M(g,mat);}
/* fondo pintado (no le afectan las luces) y piso que sí recibe sombras */
export function fondo(dib,{ancho=9,alto=8,z=-2.6,y=2.6,w=900,h=800}={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),new THREE.MeshBasicMaterial({map:lienzo(w,h,dib)}));m.position.set(0,y,z);return m;}
export const piso=(color,r=4.5)=>{const m=M(new THREE.CircleGeometry(r,72),new THREE.MeshStandardMaterial({color,roughness:0.92}),null,[-Math.PI/2,0,0],false);return m;};
/* dibujos para los fondos */
export const rayos=(c1,c2,cx=0.5,cy=0.55,n=16)=>(x,W,H)=>{x.fillStyle=c1;x.fillRect(0,0,W,H);x.fillStyle=c2;const R=W+H;for(let i=0;i<n;i++){const a=i*TAU/n,b=a+TAU/n/2;x.beginPath();x.moveTo(cx*W,cy*H);x.lineTo(cx*W+R*Math.cos(a),cy*H+R*Math.sin(a));x.lineTo(cx*W+R*Math.cos(b),cy*H+R*Math.sin(b));x.fill();}const g=x.createRadialGradient(cx*W,cy*H,0,cx*W,cy*H,W*0.55);g.addColorStop(0,'rgba(255,255,255,.38)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);};
export const puntos=(c1,c2,p,s=62)=>(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle=p;for(let j=-1;j<H/s+1;j++)for(let i=-1;i<W/s+1;i++){x.beginPath();x.arc((i+(j%2?0.5:0))*s,j*s*0.86,s*0.15,0,7);x.fill();}};
export const cieloD=(c1,c2)=>(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(0.72,c2);x.fillStyle=g;x.fillRect(0,0,W,H);};
/* nube de algodón (colgada de un hilo) */
let gN=null;export function nube(s=1,hilo=1.6){gN=gN||pinta((x,y,z)=>{let d=9;for(const [a,b,c,r] of [[-0.20,0,0,0.105],[-0.085,0.055,0.01,0.135],[0.075,0.075,-0.01,0.125],[0.205,0.005,0,0.095],[0.02,-0.030,0.05,0.115]])d=smin(d,esfera(x,y,z,a,b,c,r),0.035);return smax(d,-(y+0.095),0.04);},[-0.33,-0.14,-0.18],[0.33,0.24,0.20],0.014,null,uno,{alc:0.08}).geometry;const g=new THREE.Group();g.add(M(gN,tela({color:0xffffff,tipo:'polar',sheen:0.7}),null,null));g.add(M(new THREE.CylinderGeometry(0.0035,0.0035,hilo,6),new THREE.MeshStandardMaterial({color:0xffffff}),[0,0.12+hilo/2,0],null,false));g.scale.setScalar(s);return g;}

/* ---------- lomita de fieltro con flores ---------- */
/* sube parejo hacia atrás para que se vean todas las filas, y arriba hace cumbre */
export const altoLoma=(x,z)=>{const u=cl((1.20-z)/2.55);return 1.42*Math.exp(-(x*x)/3.0)*(0.55*u+0.45*u*u*(3-2*u))*ss(-2.9,-1.5,z)+0.030*Math.sin(x*2.1+1)*Math.sin(z*1.7)-0.02;};
export function loma(){const g=new THREE.Group(),n=100,m=120,W=8.4,D=8.0,P=[],N=[],R=[],C=[],A=[],I=[],e=0.01;const c1=new THREE.Color('#8ed66b'),c2=new THREE.Color('#63b957'),c=new THREE.Color();for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=(i/n-0.5)*W,z=4.6-j/m*D,y=altoLoma(x,z);P.push(x,y,z);const v=V3(altoLoma(x-e,z)-altoLoma(x+e,z),2*e,altoLoma(x,z-e)-altoLoma(x,z+e)).normalize();N.push(v.x,v.y,v.z);R.push(x,y,z);const f=((Math.sin(x*5.1+z*2)+Math.sin(z*7.3))*0.25+0.5);c.copy(c1).lerp(c2,0.35*f+0.35*ss(0.3,-1.6,z));C.push(c.r,c.g,c.b);A.push(1);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,f=d+1;I.push(a,b,d,b,f,d);}const ge=new THREE.BufferGeometry();for(const [k,v,s] of [['position',P,3],['normal',N,3],['aRest',R,3],['color',C,3],['aAO',A,1]])ge.setAttribute(k,new THREE.Float32BufferAttribute(v,s));ge.setIndex(I);const me=M(ge,tela({color:0xffffff,tipo:'polar',sheen:0.6}));me.castShadow=false;g.add(me);
  /* florecitas */
  const NF=110,pet=new THREE.InstancedMesh(new THREE.SphereGeometry(0.014,10,8),fis(0xffffff,{roughness:0.8,clearcoat:0}),NF*5),cen=new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125,10,8),fis(0xffc93c,{roughness:0.8,clearcoat:0}),NF),o=new THREE.Object3D(),col=['#ffffff','#ffd1e0','#ffe58a','#d9c8ff'].map(k=>new THREE.Color(k));for(let i=0;i<NF;i++){const x=(azar(i*3+1)-0.5)*4.2,z=2.3-3.6*azar(i*5+2),y=altoLoma(x,z)+0.022;for(let k=0;k<5;k++){const a=k*TAU/5+i;o.position.set(x+Math.cos(a)*0.021,y,z+Math.sin(a)*0.021);o.scale.set(1,0.55,1);o.updateMatrix();pet.setMatrixAt(i*5+k,o.matrix);pet.setColorAt(i*5+k,col[i%4]);}o.position.set(x,y+0.006,z);o.scale.set(1,0.7,1);o.updateMatrix();cen.setMatrixAt(i,o.matrix);}g.add(pet,cen);return g;}

/* ---------- tablero redondo: familia al centro, extraños en la orilla ---------- */
export const ANILLOS=[{r:0.62,c:'#ff6f61',t:'FAMILIA'},{r:1.12,c:'#ffb02e',t:'AMIGOS'},{r:1.60,c:'#43c59e',t:'CONOCIDOS'},{r:2.08,c:'#58a9f2',t:'EXTRAÑOS'}];
export function tablero(){const g=new THREE.Group();ANILLOS.forEach((a,i)=>{const h=0.050*(4-i),ge=new THREE.CylinderGeometry(a.r-0.012,a.r,h,96);const m=M(ge,fis(a.c,{roughness:0.55,clearcoat:0.35}),[0,h/2,0]);g.add(m);const to=M(new THREE.TorusGeometry(a.r-0.012,0.012,8,110),fis('#fff6e2'),[0,h-0.002,0],[Math.PI/2,0,0]);g.add(to);
    /* letrero curvo, acostado, al frente de cada anillo */
    const t=lienzo(1024,150,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 112px Marca, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=20;x.strokeStyle='rgba(60,20,30,.35)';x.strokeText(a.t,W/2,H/2+4);x.fillStyle='#fff';x.fillText(a.t,W/2,H/2+4);});
    const r0=i?ANILLOS[i-1].r:0.0,rm=i?(a.r+r0)/2+0.045:0.47,al=0.185,arc=al*1024/150/rm,n=40,P=[],U=[],I=[];for(let k=0;k<=n;k++){const u=k/n,an=(u-0.5)*arc;for(const v of [0,1]){const rr=rm+al*(0.5-v);P.push(Math.sin(an)*rr,h+0.003,Math.cos(an)*rr);U.push(u,v);}}for(let k=0;k<n;k++){const q=k*2;I.push(q,q+2,q+1,q+1,q+2,q+3);}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));gg.setIndex(I);gg.computeVertexNormals();const le=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));g.add(le);(g.userData.letras||=[]).push(le);});return g;}
