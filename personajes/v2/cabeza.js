/* Cabeza esculpida con boca de verdad.
   La malla nace en los labios: los anillos salen de la boca hacia la nuca, y también entran hacia la garganta.
   Por eso la boca se puede abrir muchísimo (un bostezo) sin romperse, y la cámara puede entrar en ella.
   Unidades en metros, centro de la cabeza en (0,0,0) y la cara mira hacia +z. */
import * as THREE from 'three';
import {cl,lerp,ss,gauss,rayo,grad,pegar,oclusion} from './sdf.js';

const TAU=Math.PI*2;
export const NP=12;// pesos por punto
/* 0 quijada · 1 esquina izq (+x) · 2 esquina der · 3 trompa · 4 labio de arriba · 5 labio de abajo · 6 ceja izq · 7 ceja der · 8 cachete izq · 9 cachete der · 10 nariz · 11 adentro */

export function crearCabeza(D){
  const f=D.forma,B=D.boca,NA=D.na||136,NF=D.nf||112;
  const zc=(x,y)=>{const t=rayo(f,x,y,0.6,0,0,-1,1.2);return t<0?0:0.6-t;};
  const zM=zc(0,B.y)+B.bulto*0.5;const M=[0,B.y,zM];
  const PH=Array.from({length:NA},(_,j)=>TAU*(j+0.5)/NA),CO=PH.map(Math.cos),SI=PH.map(Math.sin);
  const an=[],tipo=[];// anillos y su tipo: 'g' garganta, 'l' labio, 'c' cara

  /* ---- garganta y paredes de la boca ---- */
  const eje=new THREE.CatmullRomCurve3([[0,B.y,zM-0.02],[0,B.y+0.004,zM-0.06],[0,B.y+0.004,zM-0.105],[0,B.y-0.016,zM-0.145],[0,B.y-0.075,zM-0.168],[0,B.y-0.16,zM-0.172]].map(p=>new THREE.Vector3(...p)));
  const NC=26,mw=[B.W*0.98,B.W*1.12+0.006,B.W*0.98+0.008,B.W*0.72+0.004,0.036,0.034],mh=[0.013,0.036,0.041,0.036,0.03,0.03];
  const perfil=(m,t)=>{const u=cl(t)*(m.length-1),i=Math.min(m.length-2,Math.floor(u)),k=u-i;return lerp(m[i],m[i+1],k*k*(3-2*k));};
  const A=new THREE.Vector3(),T=new THREE.Vector3(),EX=new THREE.Vector3(1,0,0),EY=new THREE.Vector3();
  const tG=[];
  for(let q=NC-1;q>=0;q--){const t=Math.pow(q/(NC-1),0.9);eje.getPoint(t,A);eje.getTangent(t,T);EY.crossVectors(EX,T).normalize();const a=perfil(mw,t),b=perfil(mh,t),r=new Float64Array(NA*3);
    for(let j=0;j<NA;j++){r[j*3]=A.x+a*CO[j];r[j*3+1]=A.y+EY.y*b*SI[j];r[j*3+2]=A.z+EY.z*b*SI[j];}an.push(r);tipo.push('g');tG.push(t);}
  /* ---- labios ---- */
  const lab=[[0.97,0.012,-0.016,0],[0.965,0.004,-0.010,0],[0.985,0.0010,-0.35,1],[1,0.0003,0.5,1],[1.02,0.30,1,2],[1.045,0.66,0.74,2],[1.07,1,0,2]];// [ancho, alto, salida, modo]
  const altoLabio=(j)=>{const s=Math.abs(SI[j]),x0=B.W*CO[j];return (SI[j]>=0?B.HU*(1-0.2*gauss(x0*x0,0.011)):B.HL)*Math.pow(s,0.72);};
  for(const [w,h,b,modo] of lab){const r=new Float64Array(NA*3);
    for(let j=0;j<NA;j++){const s=SI[j],sg=s>=0?1:-1,as=Math.abs(s),x=B.W*CO[j]*w,yb=B.y+B.curva*CO[j]*CO[j],bu=B.bulto*Math.sqrt(as);
      const y=modo===2?yb+sg*altoLabio(j)*h:yb+sg*(modo===0?h*Math.sqrt(as):h);
      const z0=zc(x,modo===2?y:yb);r[j*3]=x;r[j*3+1]=y;r[j*3+2]=modo===0?z0+b:z0+bu*b;}
    an.push(r);tipo.push('l');}
  const kB=an.length-1;// borde de afuera del labio
  /* ---- cara: de los labios a la nuca ---- */
  const Cm=D.centro||[0,-0.02,0];const m=new THREE.Vector3(M[0]-Cm[0],M[1]-Cm[1],M[2]-Cm[2]).normalize(),ex=new THREE.Vector3(1,0,0),ey=new THREE.Vector3().crossVectors(m,ex).normalize();
  const borde=an[kB],th0=[],ps0=[];
  for(let j=0;j<NA;j++){const d=new THREE.Vector3(borde[j*3]-Cm[0],borde[j*3+1]-Cm[1],borde[j*3+2]-Cm[2]).normalize();th0.push(Math.acos(cl(d.dot(m),-1,1)));let a=Math.atan2(d.dot(ey),d.dot(ex));while(a-PH[j]>Math.PI)a-=TAU;while(a-PH[j]<-Math.PI)a+=TAU;ps0.push(a);}
  for(let k=1;k<=NF;k++){const s=k/NF,g=0.55*s+0.45*Math.pow(s,1.7),r=new Float64Array(NA*3);
    for(let j=0;j<NA;j++){const th=lerp(th0[j],Math.PI*0.997,g),ps=lerp(ps0[j],PH[j],ss(0,0.25,s));
      const st=Math.sin(th),ct=Math.cos(th),cx=Math.cos(ps),cy=Math.sin(ps);const dx=m.x*ct+(ex.x*cx+ey.x*cy)*st,dy=m.y*ct+(ex.y*cx+ey.y*cy)*st,dz=m.z*ct+(ex.z*cx+ey.z*cy)*st;
      const t=rayo(f,Cm[0]+dx*0.62,Cm[1]+dy*0.62,Cm[2]+dz*0.62,-dx,-dy,-dz,0.62);const R=0.62-(t<0?0.5:t);
      r[j*3]=Cm[0]+dx*R;r[j*3+1]=Cm[1]+dy*R;r[j*3+2]=Cm[2]+dz*R;}
    an.push(r);tipo.push('c');}
  /* acomodar los puntos parejitos sobre la piel */
  const NR=an.length;const q=[0,0,0];
  for(let it=0;it<(D.pulir||46);it++){const par=it&1;
    for(let k=kB+1;k<NR-1;k++){const a=an[k-1],b=an[k+1],c=an[k],la=0.62*ss(0,9,k-kB)+0.05;
      for(let j=par;j<NA;j+=2){const l=(j+NA-1)%NA,r=(j+1)%NA;for(let e=0;e<3;e++)q[e]=lerp(c[j*3+e],(a[j*3+e]+b[j*3+e]+c[l*3+e]+c[r*3+e])*0.25,la);
        pegar(f,q,2);c[j*3]=q[0];c[j*3+1]=q[1];c[j*3+2]=q[2];}}
  }
  /* ---- hueco de los ojos: la piel se mete debajo del globo y deja un filo limpio alrededor, para que los párpados salgan de un pliegue ---- */
  const dentroOjo=new Float32Array(NR*NA);const O=D.ojo,HO=O?.hueco;
  if(HO){const R=O.R,J=O.junta??-0.05,p1=1/(O.redondo||0.6),Ao=(O.A||1.16)*(HO.ancho||1.04),gS=1+(O.grueso||0.075)+0.012,gI=1+(O.gruesoInf??O.grueso??0.075);const liso=new Float32Array(NR*NA);
    for(let k=kB+1;k<NR;k++){const c=an[k];for(let j=0;j<NA;j++){const l=c[j*3]>=0?1:-1,dx=c[j*3]-l*O.x,dy=c[j*3+1]-O.y,dz=c[j*3+2]-O.z,r=Math.hypot(dx,dy,dz);if(r>R*2.2||dz<-R*0.4)continue;
      let a=Math.asin(cl(dx/r,-1,1)),el=Math.atan2(dy,dz);const til=(O.tilt||0)*l;
      const dist=()=>{const cen=J+til*Math.sin(a),lim=el>=cen?HO.arriba-J:J-HO.abajo,h=Math.abs(el-cen)/lim,s=a/Ao,q=Math.pow(h,p1)+s*s;const qa=2*s/Ao,qe=(el>=cen?1:-1)*p1*Math.pow(Math.max(h,1e-4),p1-1)/lim,g2=qa*qa+qe*qe+1e-6;return [(1-q)/Math.sqrt(g2),qa/Math.sqrt(g2),qe/Math.sqrt(g2)];};
      let [t,na,ne]=dist();if(t<-0.80)continue;
      /* lo que ya está lejos del globo (el puente de la nariz, la frente) no se toca */
      const lado=ss(0.2,-0.5,a*l),cer=1-ss(lerp(1.42,1.10,lado),lerp(1.75,1.30,lado),r/R);const i=k*NA+j;liso[i]=ss(-0.75,-0.35,t)*(1-ss(-0.10,-0.04,t))*0.8;if(cer<=0)continue;
      const paso=0.066;if(cer>0.95&&Math.abs(t)<paso){liso[i]=0;for(let v=0;v<5;v++){a+=na*t*0.9;el+=ne*t*0.9;[t,na,ne]=dist();}}
      /* arriba queda un pliegue; abajo la piel nace pareja con el párpado para que no parezca ojera */
      const ab=1-ss(-0.25,0.35,el),gr=R*lerp(gS,gI-0.006+0.020*ss(0.02,-0.24,t),ab),w=r>gr?ss(-(HO.corto||0.30),-0.015,t)*cer:ss(-(HO.suave||0.46),-0.02,t);let r2=lerp(r,gr,w);const d=ss(0.004,0.055,t)*cer;r2=lerp(r2,R*0.86,d);dentroOjo[i]=ss(-0.10,0.03,t)*cer;
      c[j*3]=l*O.x+r2*Math.sin(a);c[j*3+1]=O.y+r2*Math.cos(a)*Math.sin(el);c[j*3+2]=O.z+r2*Math.cos(a)*Math.cos(el);}}
    for(let it=0;it<14;it++)for(let k=kB+2;k<NR-1;k++){const A0=an[k-1],B0=an[k+1],c=an[k];for(let j=0;j<NA;j++){const w=liso[k*NA+j];if(w<=0.001)continue;const l=(j+NA-1)%NA,r=(j+1)%NA;for(let e=0;e<3;e++)c[j*3+e]=lerp(c[j*3+e],(A0[j*3+e]+B0[j*3+e]+c[l*3+e]+c[r*3+e])*0.25,w*0.5);}}}
  /* ---- a arreglos planos ---- */
  const N=NR*NA,rest=new Float32Array(N*3),nor=new Float32Array(N*3),W=new Float32Array(N*NP),col=new Float32Array(N*3),ao=new Float32Array(N),zona=new Float32Array(N);
  const H=D.bisagra;const cin=(v,a,b)=>lerp(v[0],v[1],cl((a-b[0])/(b[1]-b[0])));
  const pesosEn=(x,y,z,s,k,tg,w)=>{// s = seno del ángulo alrededor de la boca (null si es un punto suelto), k = qué tan lejos de los labios (0..1)
    const t=(z-H[1])/(zM-H[1]),yl=lerp(H[0],B.y,cl(t,-0.3,1.05)),band=lerp(0.085,0.034,cl(t));
    let reg=ss(-band,band,yl-y)*ss(H[1]-0.07,H[1]+0.05,z)*ss(-0.31,-0.22,y);
    if(s!==null){const lb=0.5-0.5*Math.sign(s)*Math.pow(Math.abs(s),0.85);reg=lerp(lb,reg,ss(0.0,0.20,k));}
    if(tg!==null)reg=lerp(reg,0.5-0.5*(s||0),1)*lerp(1,0.25,ss(0.45,1,tg));
    w[0]=reg;
    const cy=B.y+B.curva,dy=y-cy,dzz=z-zM+0.02;
    w[1]=gauss((x-B.W)*(x-B.W)+dy*dy*1.1+dzz*dzz*0.5,0.043);w[2]=gauss((x+B.W)*(x+B.W)+dy*dy*1.1+dzz*dzz*0.5,0.043);
    w[3]=gauss(x*x*0.55+(y-B.y)*(y-B.y)*1.3+dzz*dzz*0.35,0.058);
    const arr=s===null?y>B.y:s>=0;
    w[4]=arr?gauss(x*x*0.8+(y-B.y-0.006)*(y-B.y-0.006)*1.6,0.034)*(tg===null?1:0.2):0;w[5]=!arr?gauss(x*x*0.8+(y-B.y+0.006)*(y-B.y+0.006)*1.6,0.034)*(tg===null?1:0.2):0;
    const C=D.ceja,wb=gauss((y-C.y-0.008)*(y-C.y-0.008),0.042)*ss(0.03,0.10,z)*(1-ss(0.13,0.18,Math.abs(x)));const lado=ss(-0.018,0.018,x);w[6]=wb*lado;w[7]=wb*(1-lado);
    const Q=D.cachete,d2=(sx)=>(x-sx*Q[0])**2+(y-Q[1])**2*1.2+(z-Q[2])**2*0.6;w[8]=gauss(d2(1),0.05);w[9]=gauss(d2(-1),0.05);
    const n=D.nariz;w[10]=gauss((x-n[0])**2+(y-n[1])**2+(z-n[2])**2,0.045);w[11]=tg===null?0:1;return w;};
  const g=[0,0,0],w=new Array(NP),cc=[0,0,0];
  for(let k=0;k<NR;k++)for(let j=0;j<NA;j++){const i=k*NA+j,x=an[k][j*3],y=an[k][j*3+1],z=an[k][j*3+2];rest[i*3]=x;rest[i*3+1]=y;rest[i*3+2]=z;
    const tp=tipo[k],dk=tp==='c'?(k-kB)/NF:0,tg=tp==='g'?tG[k]:null;pesosEn(x,y,z,SI[j],dk,tg,w);if(dentroOjo[i]>0)for(let e=6;e<=10;e++)w[e]*=1-dentroOjo[i];for(let e=0;e<NP;e++)W[i*NP+e]=w[e];
    if(tp==='g'){const o=Math.pow(1-tG[k],1.25);cc[0]=lerp(0.13,0.66,o);cc[1]=lerp(0.006,0.15,o);cc[2]=lerp(0.014,0.15,o);ao[i]=lerp(0.30,0.85,o);zona[i]=2;nor[i*3+2]=1;}
    else{grad(f,x,y,z,g);nor.set(g,i*3);ao[i]=tp==='l'?[0.6,0.45,0.35,0.45,0.85,0.95,1][k-NC]:oclusion(f,[x,y,z],g,0.075,1.15);
      zona[i]=tp==='l'?(k-NC<=1?2:1-ss(4.4,6,k-NC)):0;D.color(cc,x,y,z,g);if(tp==='l'){const e=k-NC,L=D.labio;const mz=(e<=1?1:1-0.92*ss(4.2,6.2,e))*(e<=1?1:(D.labioK??1));cc[0]=lerp(cc[0],L[0],mz);cc[1]=lerp(cc[1],L[1],mz);cc[2]=lerp(cc[2],L[2],mz);}
      else if(dk<0.05){const mz=0.08*(D.labioK??1)*(1-dk/0.05);cc[0]=lerp(cc[0],D.labio[0],mz);cc[1]=lerp(cc[1],D.labio[1],mz);cc[2]=lerp(cc[2],D.labio[2],mz);}}
    col.set(cc,i*3);}
  const idx=new Uint32Array((NR-1)*NA*6);let o=0;for(let k=0;k<NR-1;k++)for(let j=0;j<NA;j++){const j2=(j+1)%NA,a=k*NA+j,b=(k+1)*NA+j,c=k*NA+j2,d=(k+1)*NA+j2;idx[o++]=a;idx[o++]=b;idx[o++]=c;idx[o++]=c;idx[o++]=b;idx[o++]=d;}
  const geo=new THREE.BufferGeometry(),pos=new Float32Array(rest),norV=new Float32Array(nor);
  const aP=new THREE.BufferAttribute(pos,3),aN=new THREE.BufferAttribute(norV,3);aP.setUsage(THREE.DynamicDrawUsage);aN.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',aP);geo.setAttribute('normal',aN);geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('aRest',new THREE.BufferAttribute(rest,3));
  geo.setAttribute('aAO',new THREE.BufferAttribute(ao,1));geo.setAttribute('aZona',new THREE.BufferAttribute(zona,1));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),0.6);

  /* ---------- gestos: mueve cada punto según lo que siente el personaje ---------- */
  const J={a:0,ca:1,sa:0,baja:0,atras:0};
  const quijada=(e)=>{const j=e.boca||0;J.a=j*(D.abre||0.52);J.ca=Math.cos(J.a);J.sa=Math.sin(J.a);J.baja=j*(D.cae||0.03);J.atras=j*(D.recorre||0.006);return J;};
  function mover(n,R,Wq,out,e){quijada(e);const {ca,sa,baja,atras}=J,j=e.boca||0,son=e.sonrisa||0,an=(e.ancho||0),tr=e.trompa||0,su=e.sup||0,inf=e.inf||0,cq=e.cachetes||0,inflar=e.inflar||0;
    const cL=(e.cejas||0)+(e.cejaL||0),cR=(e.cejas||0)+(e.cejaR||0),en=e.enojo||0,na=e.nariz||0,la=e.lado||0;const k1=D.bostezoAncho??-0.014;
    const sx=0.012*Math.max(son,0)+0.010*an+k1*Math.pow(j,1.3),sy=0.017*son-0.002*an,sz=-0.012*Math.max(son,0)-0.007*an,Hy=H[0],Hz=H[1];
    for(let i=0,p=0,w=0;i<n;i++,p+=3,w+=NP){let x=R[p],y=R[p+1],z=R[p+2];const wj=Wq[w],a=Wq[w+1],b=Wq[w+2],t=Wq[w+3];
      const bl=Wq[w+6],br=Wq[w+7];if(bl+br>0.001){const ax=Math.abs(x)/0.1;y+=0.024*(bl*cL+br*cR)-0.015*en*(bl+br)*(1.15-ax);z+=0.003*(bl*cL+br*cR);x-=Math.sign(x)*0.004*en*(bl+br);}
      const c8=Wq[w+8],c9=Wq[w+9];const up=(cq+0.55*Math.max(son,0));if(c8+c9>0.001){y+=up*0.012*(c8+c9);z+=up*0.007*(c8+c9)+inflar*0.02*(c8+c9)-j*0.012*(c8+c9);x+=(up*0.004+inflar*0.02-j*0.013)*(c8-c9);}
      x+=sx*(a-b)+la*0.02*t;y+=sy*(a+b);z+=sz*(a+b);
      if(tr>0){x*=1-0.42*tr*t;z+=0.018*tr*t;}
      const u=Wq[w+4],l=Wq[w+5];y+=u*(0.012*su+0.010*j)-l*0.012*inf;z+=u*(0.002*su)+l*0.004*inf;
      const nn=Wq[w+10];if(nn>0.001&&na){y+=0.006*na*nn;x*=1+0.10*na*nn;}
      if(wj>0.0005){x*=1-(D.afila??0.15)*j*wj*wj;const dy=y-Hy,dz=z-Hz;y+=wj*(Hy+dy*ca-dz*sa-baja-y);z+=wj*(Hz+dy*sa+dz*ca-atras-z);}
      out[p]=x;out[p+1]=y;out[p+2]=z;}
    return out;}
  const nn=new Float32Array(N*3);
  function normales(){const P=pos,I=idx;norV.fill(0);for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;norV[a]+=x;norV[a+1]+=y;norV[a+2]+=z;norV[b]+=x;norV[b+1]+=y;norV[b+2]+=z;norV[c]+=x;norV[c+1]+=y;norV[c+2]+=z;}
    for(let i=0;i<N*3;i+=3){const l=Math.hypot(norV[i],norV[i+1],norV[i+2])||1;norV[i]/=l;norV[i+1]/=l;norV[i+2]/=l;}
    }
  /* puntos sueltos pegados a la piel (cejas, bigote, aretes…): se mueven igual que la cara */
  function anclas(lista,{q=1}={}){const n=lista.length,R=new Float32Array(n*3),Wq=new Float32Array(n*NP),No=new Float32Array(n*3),out=new Float32Array(n*3),ww=new Array(NP),gg=[0,0,0];
    lista.forEach((p,i)=>{R.set(p,i*3);pesosEn(p[0],p[1],p[2],null,0,null,ww);ww[0]*=q;Wq.set(ww,i*NP);grad(f,p[0],p[1],p[2],gg);No.set(gg,i*3);});return {n,R,Wq,No,out,mover:(e)=>mover(n,R,Wq,out,e)};}
  function aplicar(e){mover(N,rest,W,pos,e);normales();aP.needsUpdate=true;aN.needsUpdate=true;}
  return {geo,aplicar,anclas,zc,M,zM,NA,NR,J,quijada,H,rest,kB,NC,f,cuantos:N};
}
