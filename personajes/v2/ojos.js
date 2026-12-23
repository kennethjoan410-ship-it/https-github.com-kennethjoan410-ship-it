/* Ojos: globo con iris, párpados que cierran de verdad, y pestañas. Todo se calcula en la cabeza (el globo gira aparte). */
import * as THREE from 'three';
import {cl,lerp,ss,azar} from './sdf.js';
import {ojo as matOjo,texturaOjo} from './materiales.js';

function globo(R){const g=new THREE.SphereGeometry(R,72,54);g.rotateX(Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i),h=Math.hypot(x,y)||1,r=Math.min(Math.acos(cl(z,-1,1))/(Math.PI/2),1)*0.5;u.setXY(i,0.5+r*x/h,0.5+r*y/h);}
  return g;}
function normalesMalla(P,N,nu,nv,inv){let k=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+Math.min(i+1,nu-1))*3,b=(j*nu+Math.max(i-1,0))*3,c=(Math.min(j+1,nv-1)*nu+i)*3,d=(Math.max(j-1,0)*nu+i)*3;
    const ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=(Math.hypot(x,y,z)||1)*inv;N[k++]=x/l;N[k++]=y/l;N[k++]=z/l;}}

/* C: medidas del ojo (caras.js) · mPiel: material de piel · color: función de color de la cara · pest: opciones de pestañas */
export function crearOjo(C,lado,mPiel,pest){
  const g=new THREE.Group();g.position.set(lado*C.x,C.y,C.z);const R=C.R;
  const tex=texturaOjo(C.iris),mo=matOjo(tex);const eje=new THREE.Group(),bola=new THREE.Mesh(globo(R),mo);bola.receiveShadow=true;eje.add(bola);g.add(eje);
  const A=C.A||1.16,G=(s)=>Math.pow(Math.max(1-s*s,0),C.redondo||0.6),J=C.junta??-0.05;
  const NU=44,NV=17,AM=1.5;
  const par=(arriba)=>{const n=NU*NV,ge=new THREE.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),co=new Float32Array(n*3),re=new Float32Array(n*3),ao=new Float32Array(n),zo=new Float32Array(n);
    const ap=new THREE.BufferAttribute(P,3),an=new THREE.BufferAttribute(N,3);ap.setUsage(THREE.DynamicDrawUsage);an.setUsage(THREE.DynamicDrawUsage);
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const k=j*NU+i,v=j/(NV-1),e=ss(0.55,0.9,v);const c=arriba?C.piel:(C.pielInf||C.piel),b=C.filo;co[k*3]=lerp(c[0],b[0],e);co[k*3+1]=lerp(c[1],b[1],e);co[k*3+2]=lerp(c[2],b[2],e);ao[k]=j>=NV-2?0.55:C.pielInf&&!arriba?1:lerp(0.80,1,ss(0,0.4,v));re[k*3]=lado*C.x+R*(i/NU-0.5)*2;re[k*3+1]=C.y+(arriba?0.03:-0.03)*(1-v);re[k*3+2]=C.z;}
    const ix=[];for(let j=0;j<NV-1;j++)for(let i=0;i<NU-1;i++){const a=j*NU+i,b=a+1,c=a+NU,d=c+1;if(arriba)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);}
    ge.setAttribute('position',ap);ge.setAttribute('normal',an);ge.setAttribute('color',new THREE.BufferAttribute(co,3));ge.setAttribute('aRest',new THREE.BufferAttribute(re,3));ge.setAttribute('aAO',new THREE.BufferAttribute(ao,1));ge.setAttribute('aZona',new THREE.BufferAttribute(zo,1));ge.setIndex(ix);ge.boundingSphere=new THREE.Sphere(new THREE.Vector3(),R*2);
    const m=new THREE.Mesh(ge,mPiel);m.castShadow=false;m.receiveShadow=true;g.add(m);
    return {m,ge,P,N,ap,an,poner(f){const Rl=R*(1+(arriba?(C.grueso||0.075):(C.gruesoInf??C.grueso??0.075))),atras=arriba?1.95:-1.75;
      for(let j=0;j<NV;j++){for(let i=0;i<NU;i++){const a=lerp(-AM,AM,i/(NU-1)),be=f(a);const v=j/(NV-1);let el,r;const s=arriba?1:-1;
          if(j<NV-5){const k=j/(NV-6);el=lerp(atras,be+s*0.045,1-Math.pow(1-k,1.35));r=Rl;}
          else{const q=(j-(NV-6))/5,an=q*Math.PI*0.5;el=be+s*0.045*(1-Math.sin(an));r=lerp(R*0.992,Rl,Math.cos(an));}
          const c=Math.cos(a),o=(j*NU+i)*3;P[o]=r*Math.sin(a);P[o+1]=r*c*Math.sin(el);P[o+2]=r*c*Math.cos(el);}}
      normalesMalla(P,N,NU,NV,arriba?-1:1);ap.needsUpdate=true;an.needsUpdate=true;}};};
  const sup=par(true),inf=par(false);
  /* pestañas: una línea en el filo y mechoncitos afuera */
  let pe=null;if(pest){const L=pest.lista,NS=7,NL=5,nl=26;const n=L.length*NS*NL+nl*NL,P=new Float32Array(n*3),N=new Float32Array(n*3),ix=[];
    for(let q=0;q<L.length;q++)for(let j=0;j<NS-1;j++)for(let i=0;i<NL;i++){const b=q*NS*NL,a=b+j*NL+i,c=b+j*NL+(i+1)%NL,d=b+(j+1)*NL+i,e=b+(j+1)*NL+(i+1)%NL;ix.push(a,c,d,c,e,d);}
    const b0=L.length*NS*NL;for(let j=0;j<nl-1;j++)for(let i=0;i<NL;i++){const a=b0+j*NL+i,c=b0+j*NL+(i+1)%NL,d=b0+(j+1)*NL+i,e=b0+(j+1)*NL+(i+1)%NL;ix.push(a,c,d,c,e,d);}
    const ge=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(P,3),an=new THREE.BufferAttribute(N,3);ge.setAttribute('position',ap);ge.setAttribute('normal',an);ge.setIndex(ix);ge.boundingSphere=new THREE.Sphere(new THREE.Vector3(),R*2.5);
    const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({color:pest.color||0x1a0f0b,roughness:0.55,side:THREE.DoubleSide}));g.add(m);
    const pt=(a,el,r,o)=>{const c=Math.cos(a);return o.set(r*Math.sin(a),r*c*Math.sin(el),r*c*Math.cos(el));};const a0=new THREE.Vector3(),a1=new THREE.Vector3(),a2=new THREE.Vector3(),q=new THREE.Vector3(),T=new THREE.Vector3(),U=new THREE.Vector3(),W=new THREE.Vector3();
    pe={poner(f,b){let o=0;const Rl=R*(1+(C.grueso||0.075));
        const tubo=(fn,ns,ra)=>{for(let j=0;j<ns;j++){const v=j/(ns-1);fn(v,q);fn(Math.min(v+0.02,1.02),T);T.sub(q).normalize();U.copy(q).normalize();W.crossVectors(T,U).normalize();U.crossVectors(W,T);const rr=ra(v);for(let i=0;i<NL;i++){const an=i/NL*Math.PI*2,c=Math.cos(an),s=Math.sin(an);const nx=W.x*c+U.x*s,ny=W.y*c+U.y*s,nz=W.z*c+U.z*s;P[o]=q.x+nx*rr;P[o+1]=q.y+ny*rr;P[o+2]=q.z+nz*rr;N[o]=nx;N[o+1]=ny;N[o+2]=nz;o+=3;}}};
        for(const l of L){const a=l.a*lado,el=f(a);pt(a,el+0.01,Rl*1.0,a0);const d=l.largo*R;const cae=lerp(l.sube,l.sube*0.15-0.35,b);
          a1.set(a0.x+lado*l.abre*d*0.45,a0.y+cae*d*0.25,a0.z+d*0.55);a2.set(a0.x+lado*l.abre*d,a0.y+cae*d,a0.z+d*0.60);
          tubo((v,o2)=>{const u=1-v;o2.set(a0.x*u*u+2*a1.x*u*v+a2.x*v*v,a0.y*u*u+2*a1.y*u*v+a2.y*v*v,a0.z*u*u+2*a1.z*u*v+a2.z*v*v);},NS,(v)=>R*(l.g||0.05)*Math.pow(1-v,0.7)+0.00008);}
        const A0=A*0.97;tubo((v,o2)=>{const a=lerp(-A0,A0,v);pt(a,f(a)+0.012,Rl*1.004,o2);},nl,(v)=>{const s=lado>0?v:1-v;return R*(pest.linea||0.028)*lerp(0.30,pest.cola||1.15,ss(0,0.92,s))*ss(0,0.06,Math.min(v,1-v)+0.01);});
        ap.needsUpdate=true;an.needsUpdate=true;}};}
  const m4=new THREE.Matrix4(),v=new THREE.Vector3();
  /* e: {cierra 0..1, abre -1..1 (sorpresa), sonrie 0..1 (sube el de abajo), sueno 0..1 (baja el de arriba), ladeo -1..1}, mira: [izq-der, arriba-abajo] en radianes */
  function aplicar(e,mira){
    const b=cl(e.cierra||0),x=0.50*Math.tanh(mira[0]/0.50),y=0.36*Math.tanh(mira[1]/0.36);eje.rotation.set(-y,x,0,'YXZ');
    let U=C.abre+0.20*(e.abre||0)+y*0.55,L=C.baja+y*0.35+0.26*(e.sonrie||0)-0.06*Math.max(e.abre||0,0);U=lerp(U,J+0.05,cl(e.sueno||0)*0.8);
    const til=(C.tilt||0)*lado,in_=(C.ladeo||0)+0.30*(e.ladeo||0);const Z=lerp(J,C.baja,0.58);
    const cen=(a)=>J+til*Math.sin(a),cie=(a)=>{const s=a/A,gg=G(s);return cen(a)+(Z-J)*gg;};
    const fU=(a)=>{const s=a/A,gg=G(s);return lerp(cen(a)+(U-J+in_*s*lado)*gg,cie(a),b);},fL=(a)=>{const s=a/A,gg=G(s);return lerp(cen(a)+(L-J)*gg,cie(a)-0.012,b);};
    sup.poner(fU);inf.poner(fL);if(pe)pe.poner(fU,b);
    const u=mo.userData.u;u.uPar.value.set(lerp(U,Z,b)-J,lerp(L,Z,b)-J,J,til);u.uPar2.value.set(A,C.redondo||0.6,in_*lado,0);
    return {fU,fL};}
  function matriz(cab){m4.copy(cab.matrixWorld).invert();mo.userData.u.uInv.value.setFromMatrix4(m4).transpose();mo.userData.u.uInv.value.setFromMatrix4(m4);}
  return {g,eje,bola,aplicar,matriz,mat:mo};
}
