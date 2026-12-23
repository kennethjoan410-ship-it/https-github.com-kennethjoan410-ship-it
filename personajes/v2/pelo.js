/* Pelo hecho de mechones: cada mechón es una tira que nace gorda y termina en punta. Sirve para bigote, cejas, patillas, fleco y cola. */
import * as THREE from 'three';
import {cl,lerp,ss,azar} from './sdf.js';

/* lista: [{p:[[x,y,z],…], r, plano, n:[x,y,z] (hacia afuera), s (claridad 0..1), raiz, punta, ao0}] */
export function mechones(lista,{ns=11,nl=8,color=[1,1,1],claro=null}={}){
  const M=lista.length,n=M*(ns*nl+1),P=new Float32Array(n*3),N=new Float32Array(n*3),T=new Float32Array(n*3),R=new Float32Array(n*3),Hh=new Float32Array(n*2),AO=new Float32Array(n),Co=new Float32Array(n*3),V=new Float32Array(n),Q=new Uint16Array(n),ix=[];
  const q=new THREE.Vector3(),t=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),nn=new THREE.Vector3();let o=0;
  lista.forEach((l,m)=>{const c=new THREE.CatmullRomCurve3(l.p.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal');const n0=new THREE.Vector3(...(l.n||[0,0,1])),n1=l.n2?new THREE.Vector3(...l.n2):n0;const b0=o,sh=l.s??azar(m*3.7+1.3),pl=l.plano??0.55,rz=l.raiz??0.45,pu=l.punta??0.75,hx=azar(m*9.1)*13;
    for(let j=0;j<ns;j++){const v=j/(ns-1);c.getPoint(v,q);c.getTangent(v,t);nn.copy(n0).lerp(n1,v);a.crossVectors(t,nn);if(a.lengthSq()<1e-8)a.set(1,0,0);a.normalize();b.crossVectors(a,t).normalize();
      const w=l.r*lerp(rz,1,ss(0,0.32,v))*Math.pow(Math.max(1-Math.pow(v,2.1),0),pu)+l.r*0.02;
      for(let i=0;i<nl;i++){const an=i/nl*Math.PI*2,cx=Math.cos(an),sx=Math.sin(an);P[o*3]=q.x+a.x*cx*w+b.x*sx*w*pl;P[o*3+1]=q.y+a.y*cx*w+b.y*sx*w*pl;P[o*3+2]=q.z+a.z*cx*w+b.z*sx*w*pl;
        let x=a.x*cx*pl+b.x*sx,y=a.y*cx*pl+b.y*sx,z=a.z*cx*pl+b.z*sx;const L=Math.hypot(x,y,z)||1;N[o*3]=x/L;N[o*3+1]=y/L;N[o*3+2]=z/L;T[o*3]=t.x;T[o*3+1]=t.y;T[o*3+2]=t.z;Hh[o*2]=hx+cx*0.09*(l.r/0.008);Hh[o*2+1]=v+hx;
        AO[o]=lerp(l.ao0??0.55,1,ss(0,0.45,v))*lerp(0.55,1,ss(-0.9,0.35,sx));const k=cl(sh*0.75+0.25*v*(l.puntaClara??1)),c0=color,c1=claro||color;Co[o*3]=lerp(c0[0],c1[0],k);Co[o*3+1]=lerp(c0[1],c1[1],k);Co[o*3+2]=lerp(c0[2],c1[2],k);V[o]=v;Q[o]=m;o++;}}
    c.getPoint(1,q);c.getTangent(1,t);P[o*3]=q.x+t.x*l.r*0.12;P[o*3+1]=q.y+t.y*l.r*0.12;P[o*3+2]=q.z+t.z*l.r*0.12;N[o*3]=t.x;N[o*3+1]=t.y;N[o*3+2]=t.z;T[o*3]=t.x;T[o*3+1]=t.y;T[o*3+2]=t.z;Hh[o*2]=hx;Hh[o*2+1]=1+hx;AO[o]=1;const pr=(o-nl)*3;Co[o*3]=Co[pr];Co[o*3+1]=Co[pr+1];Co[o*3+2]=Co[pr+2];V[o]=1;Q[o]=m;o++;
    for(let j=0;j<ns-1;j++)for(let i=0;i<nl;i++){const i2=(i+1)%nl,A=b0+j*nl+i,B=b0+j*nl+i2,C=A+nl,D=B+nl;ix.push(A,C,B,B,C,D);}
    for(let i=0;i<nl;i++)ix.push(b0+(ns-1)*nl+(i+1)%nl,b0+(ns-1)*nl+i,o-1);});
  R.set(P);const g=new THREE.BufferGeometry();const ap=new THREE.BufferAttribute(P,3);g.setAttribute('position',ap);g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aRest',new THREE.BufferAttribute(R,3));g.setAttribute('aTan',new THREE.BufferAttribute(T,3));g.setAttribute('aHilo',new THREE.BufferAttribute(Hh,2));g.setAttribute('aAO',new THREE.BufferAttribute(AO,1));g.setAttribute('color',new THREE.BufferAttribute(Co,3));g.setIndex(ix);
  /* arrastra cada mechón con la piel: dR = cuánto se movió la raíz, dT = cuánto se movió la punta */
  g.userData={V,Q,M,base:R,mover(dR,dT){for(let i=0;i<n;i++){const m=Q[i]*3,v=V[i],u=1-v;P[i*3]=R[i*3]+dR[m]*u+dT[m]*v;P[i*3+1]=R[i*3+1]+dR[m+1]*u+dT[m+1]*v;P[i*3+2]=R[i*3+2]+dR[m+2]*u+dT[m+2]*v;}ap.needsUpdate=true;}};
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),0.8);
  return g;}
