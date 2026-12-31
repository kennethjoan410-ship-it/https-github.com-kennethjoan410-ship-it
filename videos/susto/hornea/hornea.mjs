/* Esculpe las piezas de adentro del cuerpo (huesitos, cueva del oído, corazón, riñones…) y las guarda listas para que la página cargue rápido.
   uso: node videos/susto/hornea/hornea.mjs <grupo>…      grupos: los archivos forma_*.mjs de esta carpeta
   sale: videos/susto/assets/adentro/<grupo>.bin y .json (no van a git: se vuelven a hacer con este comando) */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {malla,oclusion,grad,cl} from '../../../personajes/v2/sdf.js';
const AQ=path.dirname(fileURLToPath(import.meta.url)),SAL=path.join(AQ,'../assets/adentro');fs.mkdirSync(SAL,{recursive:true});
/* cuánta carne hay detrás de un punto, siguiendo la normal hacia adentro: con eso la luz atraviesa lo delgado (0 = finito, 1 = grueso) */
function grosor(f,p,n,tope){let s=0;const m=10;for(let i=1;i<=m;i++){const h=tope*i/m;if(f(p[0]-n[0]*h,p[1]-n[1]*h,p[2]-n[2]*h)>0)break;s=h;}return s/tope;}
for(const g of process.argv.slice(2)){const t0=Date.now(),{PIEZAS}=await import('./forma_'+g+'.mjs'),J={},B=[];let o=0;const mete=(a)=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),i=o;B.push(b);o+=b.length;const r=(4-o%4)%4;if(r){B.push(Buffer.alloc(r));o+=r;}return i;};
  for(const [n,q] of Object.entries(PIEZAS)){const m=q.malla?q.malla():malla(q.f,q.min,q.max,q.paso,q.relaja??1),nv=m.pos.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<nv*3;i++){lo[i%3]=Math.min(lo[i%3],m.pos[i]);hi[i%3]=Math.max(hi[i%3],m.pos[i]);}
    const P=new Uint16Array(nv*3),N=new Int8Array(nv*3),C=new Uint8Array(nv*3),G=new Uint8Array(nv*2),alc=q.alc??.12,to=q.tope??.12;
    for(let i=0;i<nv;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],k=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]],c=q.color?q.color(p[0],p[1],p[2],k):[1,1,1];for(let e=0;e<3;e++){P[i*3+e]=Math.round((p[e]-lo[e])/((hi[e]-lo[e])||1)*65535);N[i*3+e]=Math.round(cl(k[e],-1,1)*127);C[i*3+e]=Math.round(Math.sqrt(cl(c[e]))*255);}
      const jf=q.junto||q.f;G[i*2]=jf?Math.round(cl(oclusion(jf,p,k,alc,q.fz??1.2))*255):(m.ao?Math.round(m.ao[i]*255):255);G[i*2+1]=q.f?Math.round(cl(grosor(q.f,p,k,to))*255):255;}
    const I=nv<65536?new Uint16Array(m.idx):m.idx;J[n]={nv,ni:I.length,u32:nv>=65536,lo,hi,P:mete(P),N:mete(N),C:mete(C),G:mete(G),I:mete(I)};console.log(g,n,nv,'puntos',((Date.now()-t0)/1000).toFixed(1)+'s');}
  fs.writeFileSync(path.join(SAL,g+'.bin'),Buffer.concat(B));fs.writeFileSync(path.join(SAL,g+'.json'),JSON.stringify(J));console.log(g,'→',(o/1e6).toFixed(1),'MB');}
