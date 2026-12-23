/* Lo de adentro de la boca: dientes, encías, lengua, campanilla. Los de arriba van con la cabeza y los de abajo con la quijada. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,caja,capsula,elipsoide,malla} from './sdf.js';
import {mojado} from './materiales.js';

function geoDe(m,extra){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(m.nor,3));g.setIndex(new THREE.BufferAttribute(m.idx,1));if(extra)for(const k in extra)g.setAttribute(k,extra[k]);return g;}
export {geoDe};

export function crearBoca(C,D){// C: cabeza ya creada, D: ficha
  const B=D.boca,zM=C.zM,H=C.H,g=new THREE.Group(),ar=new THREE.Group(),ab=new THREE.Group();g.add(ar,ab);
  const Wt=B.W*(D.dientes?.ancho||0.88),pr=D.dientes?.fondo||0.052,z0=zM-(D.dientes?.atras||0.015);
  const arco=(u)=>{const a=u*1.35;return [Wt*Math.sin(a)/Math.sin(1.35),z0-pr*(1-Math.cos(a))/(1-Math.cos(1.35)),a];};
  const junto=D.dientes?.junto||0.0008;const nD=D.dientes?.n||12,al=D.dientes?.alto||0.0150;
  /* dientes parejos: se reparten por lo largo del arco, no por ángulo, para que no queden huecos a los lados */
  const LA=[0];{let p=arco(0);for(let i=1;i<=60;i++){const n=arco(i/60);LA.push(LA[i-1]+Math.hypot(n[0]-p[0],n[1]-p[1]));p=n;}}
  const porArco=(v)=>{const s=Math.abs(v)*LA[60];let i=1;while(i<60&&LA[i]<s)i++;return Math.sign(v)*(i-1+(s-LA[i-1])/(LA[i]-LA[i-1]))/60;};
  const lista=[];for(let i=0;i<nD;i++){const v0=((i+0.5)/nD*2-1),u=D.dientes?.parejo?porArco(v0):v0;const [x,z,a]=arco(u);const c=Math.abs(i+0.5-nD/2);const pj=D.dientes?.parejo;const w=(pj?LA[60]*2*1.02:Wt*2.50)/nD*(c<1?(pj?1.04:1.14):c<2?0.99:0.96),h=al*(pj?(c<1?1.04:c<2?1.0:c<3?0.98:0.90):(c<1?1.08:c<2?0.96:c<3?1.04:0.86));lista.push({x,z,a:Math.atan2(Wt*Math.cos(a)*0+ (arco(u+0.01)[1]-arco(u-0.01)[1]),arco(u+0.01)[0]-arco(u-0.01)[0]),w,h,i});}
  const diente=(d,x,y,z,yb,s)=>{const co=Math.cos(d.a),si=Math.sin(d.a),px=x-d.x,pz=z-d.z;const lx=px*co+pz*si,lz=-px*si+pz*co,ly=(y-yb)*s;const an=1-0.10*cl(-ly/d.h);return caja(lx,ly,lz,0,-d.h*0.5,0,d.w*0.5*an,d.h*0.5,0.0040,0.0030);};
  const fila=(yb,s,saltar)=>(x,y,z)=>{let r=9;for(const d of lista){if(saltar===d.i)continue;const q=diente(d,x,y,z,yb,s);r=smin(r,q,junto);}return r;};
  const encia=(yb,s)=>(x,y,z)=>{let r=9;for(let i=0;i<lista.length-1;i++){const a=lista[i],b=lista[i+1];r=smin(r,capsula(x,y,z,a.x*0.98,yb+s*0.003,a.z-0.003,b.x*0.98,yb+s*0.003,b.z-0.003,0.0056,0.0056),0.003);}return r;};
  const ref={uCab:{value:new THREE.Matrix4()},uZ:{value:zM}};const mD=mojado({color:D.dientes?.color||0xf6efdf,rugoso:0.24,min:0.22},ref),mE=mojado({color:0xc05a52,min:0.14},ref);
  const oro=D.dientes?.oro;const ys=B.y+al*0.78,yi=B.y-al*0.70-(D.dientes?.baja||0);const bb=[Wt+0.012,0.028,0];
  const mk=(f,yb,m,paso)=>{const e=new THREE.Mesh(geoDe(malla(f,[-bb[0],yb-0.026,z0-pr-0.014],[bb[0],yb+0.026,z0+0.012],paso)),m);e.receiveShadow=true;return e;};
  ar.add(mk(fila(ys,1,oro),ys,mD,0.0019),mk(encia(ys,1),ys,mE,0.0026));
  if(oro!==undefined){const d=lista[oro];const e=new THREE.Mesh(geoDe(malla((x,y,z)=>diente(d,x,y,z,ys,1),[d.x-0.012,ys-0.024,d.z-0.012],[d.x+0.012,ys+0.008,d.z+0.012],0.0013)),new THREE.MeshPhysicalMaterial({color:0xffc23a,metalness:1,roughness:0.16,envMapIntensity:1.8}));ar.add(e);g.userData.oro=e;g.userData.oroPos=new THREE.Vector3(d.x,ys-d.h*0.5,d.z+0.004);}
  const inf=new THREE.Group();inf.position.set(0,-H[0],-H[1]);ab.add(inf);const fi=fila(yi,-1),ei=encia(yi,-1);inf.add(mk((x,y,z)=>fi(x,y,z+0.004),yi,mD,0.0019),mk((x,y,z)=>ei(x,y,z+0.006),yi,mE,0.0026));
  /* lengua: tira con surco, se mueve cada cuadro */
  const NU=25,NV=34,n=NU*NV,P=new Float32Array(n*3),N=new Float32Array(n*3),col=new Float32Array(n*3),ix=[];for(let j=0;j<NV-1;j++)for(let i=0;i<NU;i++){const i2=(i+1)%NU,a=j*NU+i,b=j*NU+i2,c=(j+1)*NU+i,d=(j+1)*NU+i2;ix.push(a,b,c,b,d,c);}
  const gl=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(P,3),an=new THREE.BufferAttribute(N,3);gl.setAttribute('position',ap);gl.setAttribute('normal',an);
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const k=(j*NU+i)*3,v=j/(NV-1),a=i/NU*Math.PI*2,s=Math.abs(Math.cos(a))<0.25&&Math.sin(a)>0?0.86:1;col[k]=lerp(0.66,0.88,v)*s;col[k+1]=lerp(0.17,0.29,v)*s;col[k+2]=lerp(0.18,0.30,v)*s;}
  gl.setAttribute('color',new THREE.BufferAttribute(col,3));gl.setIndex(ix);gl.boundingSphere=new THREE.Sphere(new THREE.Vector3(),0.4);
  const mL=mojado({color:0xffffff,vertexColors:true,rugoso:0.40,brillo:0.7,min:0.30},ref);const len=new THREE.Mesh(gl,mL);len.receiveShadow=true;inf.add(len);
  const wl=Wt*0.74,la=pr+0.040;
  function lengua(e){const sube=e.lengua||0,atras=e.lenguaAtras||0,ancho=e.lenguaAncho||0,ola=e.lenguaOla||0,alta=ss(0.35,0.95,e.boca||0)*(e.lenguaAlta??1);
    const yb=B.y-0.0215+0.0165*alta,zf=z0-0.006-0.016*atras,zb=z0-la;let o=0;
    for(let j=0;j<NV;j++){const v=j/(NV-1);const t=1-Math.pow(1-v,1.0);const zz=lerp(zb,zf,t);const punta=Math.sqrt(Math.max(1-Math.pow(ss(0.62,1,v)*1.0,2.2)*0.999,0));const w=wl*(1+0.10*ancho)*lerp(0.82,1,ss(0,0.5,v))*Math.max(punta,0.02),h=lerp(0.018,0.0095,v)*Math.max(punta,0.05);
      const yc=yb+0.010*Math.sin(v*Math.PI*0.8)*(1-0.6*atras)+sube*0.022*v*v+0.010*atras*Math.exp(-((v-0.22)**2)/0.03)+ola*0.004*Math.sin(v*9);
      for(let i=0;i<NU;i++){const a=i/NU*Math.PI*2,c=Math.cos(a),s=Math.sin(a);const surco=s>0?-0.0032*Math.exp(-(c*c)/0.03)*ss(0.05,0.3,v)*punta:0;P[o]=w*c;P[o+1]=yc+h*(s>0?s:s*0.8)+surco-0.0025*c*c*punta*(1-ancho);P[o+2]=zz;o+=3;}}
    let k=0;for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=(j*NU+(i+1)%NU)*3,b=(j*NU+(i+NU-1)%NU)*3,c=(Math.min(j+1,NV-1)*NU+i)*3,d=(Math.max(j-1,0)*NU+i)*3;const ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;N[k++]=x/l;N[k++]=y/l;N[k++]=z/l;}
    ap.needsUpdate=true;an.needsUpdate=true;}
  /* campanilla y arcos del paladar */
  const mC=mojado({color:0xd2554c,rugoso:0.26,brillo:0.9,desde:-0.20,min:0.10},ref),mU=mojado({color:0xf0837a,rugoso:0.34,brillo:0.75,desde:-0.20,min:0.42},ref);const cam=new THREE.Group();const yc=B.y+0.016,zc=zM-0.108;cam.position.set(0,yc,zc);
  const fc=(x,y,z)=>{let d=capsula(x,y,z,0,0.012,0,0,-0.014,0.001,0.0085,0.0062);d=smin(d,elipsoide(x,y,z,0,-0.0245,0.002,0.0112,0.0125,0.0105),0.009);d=smin(d,elipsoide(x,y,z,0,0.014,0,0.034,0.009,0.008),0.016);return d;};/* gorda y redonda, como de caricatura */
  cam.add(new THREE.Mesh(geoDe(malla(fc,[-0.042,-0.044,-0.016],[0.042,0.030,0.018],0.0022)),mU));ar.add(cam);
  const fa=(x,y,z)=>{const a=Math.abs(x);let d=capsula(a,y,z,0.0,0.014,0,0.034,0.000,0.000,0.006,0.008);d=smin(d,capsula(a,y,z,0.034,0.000,0.000,0.047,-0.055,-0.004,0.008,0.012),0.012);d=smin(d,capsula(a,y,z,0.047,-0.055,-0.004,0.046,-0.150,0.004,0.012,0.016),0.014);return d;};
  const arcos=new THREE.Mesh(geoDe(malla(fa,[-0.066,-0.170,-0.022],[0.066,0.026,0.024],0.0038)),mC);arcos.position.set(0,yc-0.002,zc-0.006);ar.add(arcos);
  /* luz chiquita de adentro: sin ella un bostezo se ve como un hoyo negro */
  function aplicar(e){const j=C.quijada(e),bo=e.boca||0;{const hondo=!!(e.arcos||g.userData.arcos);/* de lejos la campanilla parece algo colgando del bigote: solo sale cuando la cámara se acerca (cara.arcos=1) */cam.visible=hondo;arcos.visible=hondo&&bo>0.30;}{const k=D.arco||1;arcos.scale.set(lerp(1,0.86,1-k),lerp(0.22,0.86,ss(0.3,1,bo))*k,1);}cam.position.y=yc+0.012*(1-ss(0.25,0.75,bo));ab.position.set(0,H[0]-j.baja,H[1]-j.atras);ab.rotation.x=j.a;lengua(e);cam.rotation.z=e.campanilla||0;cam.rotation.x=e.campanilla2||0;const ver=(e.boca||0)>0.02||(e.sup||0)>0.1||(e.inf||0)>0.1||(e.sonrisa||0)>0.45;g.visible=ver;}
  const matriz=(cab)=>{ref.uCab.value.copy(cab.matrixWorld).invert();};
  return {g,ar,ab,cam,len,aplicar,matriz};
}
