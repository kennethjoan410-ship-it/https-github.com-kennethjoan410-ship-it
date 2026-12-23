/* Cuerpo y ropa: el tronco, los brazos y las piernas son telas que se doblan enteras (sin cortes en las coyunturas).
   Medidas en metros, el personaje mira hacia +z y su mano izquierda está en +x. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,gauss,capsula,caja,elipsoide,esfera,toro,malla,oclusion,ruido,azar,grad} from './sdf.js';
import {tela,piel} from './materiales.js';
import {geoDe} from './boca.js';
import {crearMano,MANOS,mezclaMano} from './manos.js';
const V3=(...a)=>new THREE.Vector3(...a),BA=(a,n)=>new THREE.BufferAttribute(a,n),PI=Math.PI;
const tabla=(T)=>(v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][0]){const u=(v-T[i-1][0])/(T[i][0]-T[i-1][0]);const p0=T[Math.max(i-2,0)],p1=T[i-1],p2=T[i],p3=T[Math.min(i+1,T.length-1)];const h=p2[0]-p1[0],m1=(p2[1]-p0[1])/Math.max(p2[0]-p0[0],1e-6)*h,m2=(p3[1]-p1[1])/Math.max(p3[0]-p1[0],1e-6)*h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*p1[1]+(u3-2*u2+u)*m1+(3*u2-2*u3)*p2[1]+(u3-u2)*m2;}return T[T.length-1][1];};

/* ---------- hoja: rejilla de puntos que se recalcula cada cuadro ---------- */
export class Hoja{
  constructor({nu,nv,cierra=false,mat,rest,ao=()=>1,color=()=>1,inv=false,sombra=true}){const n=nu*nv;this.nu=nu;this.nv=nv;this.cierra=cierra;this.inv=inv?-1:1;const P=this.P=new Float32Array(n*3),N=this.N=new Float32Array(n*3),R=new Float32Array(n*3),A=new Float32Array(n),C=new Float32Array(n*3),ix=[];const o=[0,0,0];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*nu+i,u=cierra?i/nu:i/(nu-1),v=j/(nv-1);rest(u,v,o);R[k*3]=o[0];R[k*3+1]=o[1];R[k*3+2]=o[2];A[k]=ao(u,v);const c=color(u,v);if(typeof c==='number')C[k*3]=C[k*3+1]=C[k*3+2]=c;else{C[k*3]=c[0];C[k*3+1]=c[1];C[k*3+2]=c[2];}}
    for(let j=0;j<nv-1;j++)for(let i=0;i<(cierra?nu:nu-1);i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;if(inv)ix.push(a,c,b,b,c,d);else ix.push(a,b,c,b,d,c);}
    const g=this.g=new THREE.BufferGeometry();this.ap=BA(P,3).setUsage(THREE.DynamicDrawUsage);this.an=BA(N,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',this.ap);g.setAttribute('normal',this.an);g.setAttribute('aRest',BA(R,3));g.setAttribute('aAO',BA(A,1));g.setAttribute('aZona',BA(new Float32Array(n),1));g.setAttribute('color',BA(C,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(V3(0,0.6,0),3);
    this.m=new THREE.Mesh(g,mat);this.m.castShadow=sombra;this.m.receiveShadow=true;}
  poner(fn){const {nu,nv,P,N,cierra}=this,o=V3();let k=0;for(let j=0;j<nv;j++){const v=j/(nv-1);for(let i=0;i<nu;i++){fn(cierra?i/nu:i/(nu-1),v,o);P[k++]=o.x;P[k++]=o.y;P[k++]=o.z;}}
    k=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const i1=cierra?(i+1)%nu:Math.min(i+1,nu-1),i0=cierra?(i+nu-1)%nu:Math.max(i-1,0),a=(j*nu+i1)*3,b=(j*nu+i0)*3,c=(Math.min(j+1,nv-1)*nu+i)*3,d=(Math.max(j-1,0)*nu+i)*3;const ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;let l=Math.hypot(x,y,z);if(l<1e-13){/* punta: todos los puntos juntos */const q=j?k-nu*3:-1;x=q<0?0:N[q]*this.inv;y=q<0?1:N[q+1]*this.inv;z=q<0?0:N[q+2]*this.inv;l=1;}l*=this.inv;N[k++]=x/l;N[k++]=y/l;N[k++]=z/l;}
    this.ap.needsUpdate=true;this.an.needsUpdate=true;}}

/* ---------- medidas ---------- */
export const FICHA={
  chepe:{y0:0.300,y1:0.800,hombro:[0.146,0.690,-0.006],cadera:[0.088,0.385,0],pie:0.108,brazo:[0.150,0.142],pierna:[0.165,0.150],tobillo:0.072,cuello:[0,0.800,-0.006],cabeza:[0,0.152,0.030],rCuello:0.068,
    alto:tabla([[0,0.322],[0.06,0.336],[0.16,0.376],[0.30,0.442],[0.45,0.520],[0.62,0.612],[0.76,0.682],[0.86,0.733],[0.93,0.768],[1,0.800]]),
    ancho:tabla([[0,0.080],[0.06,0.134],[0.16,0.170],[0.30,0.189],[0.45,0.188],[0.62,0.176],[0.76,0.163],[0.86,0.136],[0.93,0.100],[1,0.072]]),
    frente:tabla([[0,0.062],[0.06,0.108],[0.16,0.150],[0.30,0.182],[0.45,0.182],[0.62,0.152],[0.76,0.124],[0.86,0.101],[0.93,0.082],[1,0.066]]),
    atras:tabla([[0,0.062],[0.06,0.110],[0.16,0.136],[0.30,0.136],[0.45,0.124],[0.62,0.118],[0.76,0.110],[0.86,0.096],[0.93,0.080],[1,0.066]]),cuad:2.35,mano:{gordo:1.0,tam:1.06}},
  lupe:{y0:0.300,y1:0.722,hombro:[0.110,0.624,-0.006],cadera:[0.068,0.365,0],pie:0.084,brazo:[0.140,0.132],pierna:[0.160,0.148],tobillo:0.068,cuello:[0,0.722,-0.008],cabeza:[0,0.158,0.030],rCuello:0.046,
    alto:tabla([[0,0.300],[0.06,0.316],[0.14,0.352],[0.20,0.378],[0.34,0.442],[0.50,0.514],[0.66,0.582],[0.80,0.638],[0.88,0.670],[0.94,0.696],[1,0.722]]),
    ancho:tabla([[0,0.050],[0.06,0.106],[0.14,0.133],[0.20,0.146],[0.34,0.146],[0.50,0.139],[0.66,0.133],[0.80,0.119],[0.88,0.097],[0.94,0.073],[1,0.052]]),
    frente:tabla([[0,0.045],[0.06,0.092],[0.14,0.111],[0.20,0.124],[0.34,0.127],[0.50,0.119],[0.66,0.110],[0.80,0.095],[0.88,0.080],[0.94,0.064],[1,0.048]]),
    atras:tabla([[0,0.045],[0.06,0.096],[0.14,0.112],[0.20,0.118],[0.34,0.110],[0.50,0.102],[0.66,0.098],[0.80,0.090],[0.88,0.078],[0.94,0.063],[1,0.048]]),cuad:2.25,mano:{gordo:0.86,tam:0.92}}};

/* ---------- tronco: función que da el punto de la ropa en (ángulo, altura) ---------- */
export function crearTronco(F){
  const S={P:V3(0,F.y0,0),qH:new THREE.Quaternion(),qC:new THREE.Quaternion(),aire:0,N:V3()};const H=F.y1-F.y0;const tH=V3(),tC=V3(),p0=V3(),p1=V3(),q=new THREE.Quaternion(),e=V3();
  const NT=33,CEN=Array.from({length:NT},()=>V3()),ROT=Array.from({length:NT},()=>new THREE.Quaternion());
  function postura(o){S.P.copy(o.P);S.qH.copy(o.qH);S.qC.copy(o.qC);S.aire=o.aire||0;S.sienta=o.sienta||0;tH.set(0,H,0).applyQuaternion(S.qH);tC.set(0,H,0).applyQuaternion(S.qC);const m=V3().copy(tH).add(tC).multiplyScalar(0.5);p0.copy(S.P);p1.copy(S.P).add(m).addScaledVector(V3(0,1,0),S.aire*0.006);
    for(let i=0;i<NT;i++){const w=i/(NT-1),w2=w*w,w3=w2*w,a=2*w3-3*w2+1,b=w3-2*w2+w,c=3*w2-2*w3,d=w3-w2;CEN[i].set(0,0,0).addScaledVector(p0,a).addScaledVector(tH,b).addScaledVector(p1,c).addScaledVector(tC,d);ROT[i].copy(S.qH).slerp(S.qC,ss(0.05,0.92,w));}}
  const cen=(w,o,r)=>{const x=cl(w)*(NT-1),i=Math.min(NT-2,Math.floor(x)),k=x-i;o.copy(CEN[i]).lerp(CEN[i+1],k);if(r)r.copy(ROT[i]).slerp(ROT[i+1],k);return o;};
  const ex=2/F.cuad,pw=(c)=>Math.sign(c)*Math.pow(Math.abs(c),ex);const cc=V3(),rr=new THREE.Quaternion();
  /* f = ángulo (0 = al frente, + = hacia su izquierda), v = 0 abajo … 1 cuello, h = qué tanto se separa la tela; plg = pliegues */
  function crudo(f,v,h,o,plg){v=cl(v);const y=F.alto(v),w=(y-F.y0)/H,a=F.ancho(v),b=Math.cos(f)>0?F.frente(v)*(1-0.46*S.sienta*Math.exp(-Math.pow((v-0.04)/0.17,2))):F.atras(v);const ai=S.aire;let x=pw(Math.sin(f))*(a*(1+0.045*ai*gauss((v-0.64)**2,0.24))+h),z=pw(Math.cos(f))*(b*(1+(Math.cos(f)>0?0.12:0.03)*ai*gauss((v-0.62)**2,0.26))+h);if(plg){const d=plg(f,v);const l=Math.hypot(x,z)||1;x+=x/l*d;z+=z/l*d;}
    cen(w,cc,rr);o.set(x,0,z).applyQuaternion(rr).add(cc);return o;}
  const A=V3(),B=V3(),C=V3(),D=V3();
  function normal(f,v,o){crudo(f+0.02,v,0,A);crudo(f-0.02,v,0,B);crudo(f,Math.min(v+0.012,1),0,C);crudo(f,Math.max(v-0.012,0),0,D);A.sub(B);C.sub(D);return o.crossVectors(A,C).normalize();}
  const nn=V3();function piel(f,v,h,o,plg){crudo(f,v,0,o,plg);if(h){normal(f,v,nn);o.addScaledVector(nn,h);}return o;}
  const qa=new THREE.Quaternion();function local(p,o,w=null){const ww=w??(p[1]-F.y0)/H;cen(ww,cc,qa);return o.set(p[0],p[1]-(F.y0+cl(ww)*H),p[2]).applyQuaternion(qa).add(cc);}
  function marco(w,o,r){return cen(w,o,r);}
  postura({P:V3(0,F.y0,0),qH:new THREE.Quaternion(),qC:new THREE.Quaternion()});
  return {S,postura,crudo,normal,piel,local,marco,H};}

/* ---------- miembro (brazo o pierna): tubo con codo redondeado ---------- */
export function curvaMiembro(){const S=V3(),E=V3(),W=V3(),b=V3(),t=V3(),n=V3();let l1=1,l2=1,L=2,rho=0.05;const q=V3(),A=V3(),B=V3();
  const poli=(s,o)=>{if(s<l1)return o.copy(S).addScaledVector(t,0).lerpVectors(S,E,s/l1);return o.lerpVectors(E,W,(s-l1)/l2);};
  const cen=(s,o)=>{const k=5;o.set(0,0,0);for(let i=-k;i<=k;i++){poli(s+rho*i/k,q);o.add(q);}return o.multiplyScalar(1/(2*k+1));};
  return {poner(s,e,w,r=0.05,polo=null){S.copy(s);E.copy(e);W.copy(w);l1=S.distanceTo(E);l2=E.distanceTo(W);L=l1+l2;rho=r;A.subVectors(E,S);B.subVectors(W,E);b.crossVectors(A,B);if(b.lengthSq()<1e-7&&polo)b.crossVectors(A,polo);if(b.lengthSq()<1e-9)b.set(1,0,0);b.normalize();this.dobla=1-A.normalize().dot(B.normalize());},
    dobla:0,get L(){return L;},get codo(){return l1/L;},get b(){return b;},
    marco(u,o,oT,oN){const s=u*L;cen(s,o);cen(s+0.004,A);cen(s-0.004,B);oT.subVectors(A,B).normalize();oN.crossVectors(b,oT).normalize();return o;}};}
export function ik(S,W,l1,l2,polo,E){const d=V3().subVectors(W,S);let L=d.length();const mx=(l1+l2)*0.9985;if(L>mx){W.copy(S).addScaledVector(d,mx/L);L=mx;d.subVectors(W,S);}const mn=Math.abs(l1-l2)+0.012;if(L<mn){L=mn;}
  d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-a*a,0));const p=V3().copy(polo).addScaledVector(d,-polo.dot(d));if(p.lengthSq()<1e-8)p.set(0,-1,0.01);p.normalize();return E.copy(S).addScaledVector(d,a).addScaledVector(p,h);}

/* ---------- piezas sueltas de SDF con material de tela o cuero ---------- */
export function pieza(f,min,max,paso,mat,{color=null,alc=0.03,fz=1.1}={}){const m=malla(f,min,max,paso),n=m.pos.length/3,ao=new Float32Array(n),co=new Float32Array(n*3).fill(1),c=[1,1,1];for(let i=0;i<n;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],q=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]];ao[i]=oclusion(f,p,q,alc,fz);if(color){c[0]=c[1]=c[2]=1;color(c,p[0],p[1],p[2],q);co.set(c,i*3);}}
  const me=new THREE.Mesh(geoDe(m,{aAO:BA(ao,1),aZona:BA(new Float32Array(n),1),aRest:BA(new Float32Array(m.pos),3),color:BA(co,3)}),mat);me.castShadow=me.receiveShadow=true;return me;}

/* ---------- puntadas que siguen a la tela ---------- */
export class Costura{constructor(lineas,{color=0xe7c37a,r=0.00085,largo=0.0062,paso=0.0105}={}){// lineas: [(u)->[f,v] , largo aprox en m, h]
    this.s=[];for(const [fn,L,h] of lineas){const k=Math.max(2,Math.round(L/paso));for(let i=0;i<k;i++)this.s.push([fn((i+0.18)/k),fn((i+0.82)/k),h]);}
    this.i=new THREE.InstancedMesh(new THREE.CapsuleGeometry(r,1,2,5),new THREE.MeshStandardMaterial({color,roughness:0.75}),this.s.length);this.i.frustumCulled=false;this.i.receiveShadow=true;this.largo=largo;this.g=new THREE.CapsuleGeometry(r,largo,2,5);this.i.geometry=this.g;this.i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);}
  poner(T,plg){const a=V3(),b=V3(),n=V3(),x=V3(),m=new THREE.Matrix4();this.s.forEach(([p,q,h],k)=>{T.piel(p[0],p[1],h,a,plg);T.piel(q[0],q[1],h,b,plg);T.normal(p[0],p[1],n);b.sub(a);const l=b.length();a.addScaledVector(b,0.5);b.divideScalar(l||1);x.crossVectors(b,n).normalize();n.crossVectors(x,b);const e=l/(this.largo+0.0017);m.makeBasis(x,b.multiplyScalar(e),n);m.setPosition(a);this.i.setMatrixAt(k,m);});this.i.instanceMatrix.needsUpdate=true;}}
export {V3,BA,PI};
