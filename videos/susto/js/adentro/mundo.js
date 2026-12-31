/* El mundo de adentro del cuerpo: la misma luz de cine del cuarto (sombras, aire que se ve, fondo borroso), pero con carne que deja pasar la luz.
   La idea de todo el viaje: adentro también hay tormenta (truenos en el oído, rayos en los nervios, lluvia dorada, viento, noche). */
import * as THREE from 'three';
import {crearAire} from '../aire.js';
import {cl,lerp,ss} from '../../../../personajes/v2/sdf.js';
export const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x}),TAU=Math.PI*2,PI=Math.PI;
export const RUI=`
float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){return rr(p)*.55+rr(p*2.1+7.)*.28+rr(p*4.3+3.)*.17;}
vec3 bultos(vec3 vp,vec3 n,float h){vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2)*clamp(.030/max(length(dx),length(dy)),0.,1.);/* de lejos el relieve se apaga: así no salen puntitos */float ad=abs(det),lg=length(g),mx=ad*.9;if(lg>mx)g*=mx/max(lg,1e-20);return normalize(ad*n-g+n*1e-14);}
`;
/* lee las piezas que esculpió hornea.mjs */
const CAJA=new Map();
export async function piezas(g){if(!CAJA.has(g))CAJA.set(g,(async()=>{const ru='assets/adentro/'+g,J=await (await fetch(ru+'.json')).json(),b=await (await fetch(ru+'.bin')).arrayBuffer(),O={};
  for(const [n,q] of Object.entries(J)){const N=q.nv,P=new Uint16Array(b,q.P,N*3),F=new Float32Array(N*3);for(let i=0;i<N*3;i++)F[i]=q.lo[i%3]+P[i]/65535*(q.hi[i%3]-q.lo[i%3]);const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(F,3));e.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b,q.N,N*3),3,true));e.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(b,q.C,N*3),3,true));e.setAttribute('aGro',new THREE.BufferAttribute(new Uint8Array(b,q.G,N*2),2,true));e.setIndex(new THREE.BufferAttribute(q.u32?new Uint32Array(b,q.I,q.ni):new Uint16Array(b,q.I,q.ni),1));e.computeBoundingSphere();O[n]=e;}
  return O;})());return CAJA.get(g);}

const LUCES=`
uniform vec3 uLp,uLd,uLC,uRd,uRC,uA1,uA2,uNi;uniform vec2 uLc;uniform float uLk,uNd,uT,uSR;uniform highp sampler2DShadow tSM;uniform mat4 uSM;uniform vec3 uPp[3],uPc[3];uniform float uPk[3];
float sombra(vec3 p){vec4 c=uSM*vec4(p,1.);c.xyz/=c.w;if(c.x<.002||c.x>.998||c.y<.002||c.y>.998||c.z>1.)return 1.;float s=0.,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*uSR,a=float(i)*2.39996+f;s+=texture(tSM,vec3(c.xy+vec2(cos(a),sin(a))*r,c.z-.0007));}return s/10.;}`;
/* un mundito: su escena, su luz con sombra y sus luces de relleno. luz = {p, a, c, abre:[adentro, afuera] (rad), cae} */
export function crearMundo(ctx,{mapa=1536,cerca=.1,lejos=8,fondo=0x04050a,aire=true,caja=[[-4,-4,-4],[4,4,4]]}={}){
  const {r,w,h,lente}=ctx,S=new THREE.Scene();S.background=new THREE.Color(fondo);const luz=new THREE.SpotLight(0xffffff,1,0,.6,.3,0);luz.castShadow=true;luz.shadow.mapSize.set(mapa,mapa);luz.shadow.camera.near=cerca;luz.shadow.camera.far=lejos;luz.shadow.bias=-.0005;luz.shadow.normalBias=.006;S.add(luz,luz.target);
  const U={uLp:v(V3()),uLd:v(V3(0,-1,0)),uLC:v(V3()),uLc:v(new THREE.Vector2(.8,.9)),uLk:v(0),tSM:v(null),uSM:v(new THREE.Matrix4()),uSR:v(3/mapa),uRd:v(V3(0,.4,-1).normalize()),uRC:v(V3()),uA1:v(V3()),uA2:v(V3()),uNi:v(V3()),uNd:v(0),uT:v(0),uPp:v([V3(),V3(),V3()]),uPc:v([V3(),V3(),V3()]),uPk:v([20,20,20])};
  const cam=new THREE.PerspectiveCamera(40,9/16,.02,30),ai=aire?(ctx.aire||(ctx.aire=crearAire(r,w,h))):null,mini=new THREE.WebGLRenderTarget(4,4);
  function alumbra(o){luz.position.copy(o.p);luz.target.position.copy(o.a);luz.angle=o.abre?.[1]??.6;const c=o.c;luz.color.setRGB(c.x,c.y,c.z);luz.intensity=o.pi?PI:1;luz.target.updateMatrixWorld();luz.updateMatrixWorld();U.uLp.value.copy(o.p);U.uLd.value.subVectors(o.a,o.p).normalize();U.uLC.value.copy(c);U.uLc.value.set(Math.cos(o.abre?.[1]??.6),Math.cos(o.abre?.[0]??.4));U.uLk.value=o.cae??0;}
  /* o: lo mismo que lente.dibujar, más {den: aire que se ve, exp, brillo…} */
  function pinta(t,destino,o={}){U.uT.value=t;cam.updateProjectionMatrix();cam.updateMatrixWorld();if(luz.castShadow&&!luz.shadow.map){r.shadowMap.needsUpdate=true;r.setRenderTarget(mini);r.render(S,cam);}U.tSM.value=luz.shadow.map?.depthTexture??null;r.shadowMap.needsUpdate=true;luz.shadow.updateMatrices(luz);U.uSM.value.copy(luz.shadow.matrix);
    const G=lente.G,an={};const pon={exposicion:o.exp??1,brillo:o.brillo??.12,vineta:o.vineta??.34,sat:o.sat??1.08,contraste:o.contraste??1.05,grano:o.grano??.020,t};for(const k in pon){an[k]=G[k].value;G[k].value=pon[k];}const so=G.sombras.value.clone();G.sombras.value.setRGB(...(o.sombras||[0,.004,.014]));/* siempre se dice: si no, se queda el tono de la escena que se dibujó antes */
    lente.dibujar(S,cam,{destino,foco:o.foco??1,apertura:ctx.sin.has('dof')?0:o.ap??14,maximo:o.max??17,ao:o.ao??.5,radioAO:o.radioAO??.05,umbral:o.umbral??1.15,agua:(A,d,q)=>{let co=A.texture,pr=d;if(ai&&(o.den??0)>0&&!ctx.sin.has('aire'))co=ai.pinta(co,d,q,luz,{uDen:o.den,uG:o.g??.35,uT:t,uEs:o.motas??3.1,uLe:o.hondo??9,uVe:o.pun?.p||V3(0,-50,0),uVC:o.pun?.c||V3(),uAm:o.am||V3(),uVi:o.vi||V3(.05,.02,0),uB0:V3(...caja[0]),uB1:V3(...caja[1]),ext:o.ext});if(o.encima)co=o.encima(co,pr,q)||co;return {color:co,prof:pr};}});
    for(const k in an)G[k].value=an[k];G.sombras.value.copy(so);}
  return {S,luz,U,cam,alumbra,pinta,ctx};}

/* ---------- carne ---------- lisa, húmeda y viva: la luz la atraviesa donde es delgada, brilla en la orilla y su color cambia con el dibujo que se le pida.
   pv: código que mueve los puntos (cambia p y puede cambiar n) · pinta: código que cambia col, ru (0 pulido), hum (mojado), em (luz propia), h (relieve) */
export function carne(M,{pv='',pinta='',cab='',cabV='',u={},ru=.42,hum=.6,sub=[1,.32,.16],gr=3.2,pasa=.9,envuelve=.35,orilla=3,lado=THREE.FrontSide,alfa=false,col=[1,1,1],sin=false,def={}}={}){
  const uni={...M.U,uRu:v(ru),uHum:v(hum),uSub:v(V3(...sub)),uGr:v(gr),uPasa:v(pasa),uW:v(envuelve),uOr:v(orilla),uCol:v(V3(...col)),uAl:v(1),uDir:v(1),...u};
  const VS=`attribute vec3 aCol;attribute vec2 aGro;varying vec3 vW,vN,vR,vC;varying vec2 vG;uniform float uT;${cabV}
    void main(){vec3 p=position,n=normal;vR=position;vC=aCol*aCol;vG=aGro;${pv}
    #ifdef USE_INSTANCING
      mat4 mm=modelMatrix*instanceMatrix;
    #else
      mat4 mm=modelMatrix;
    #endif
      vec4 q=mm*vec4(p,1.);vW=q.xyz;vN=mat3(mm)*n;gl_Position=projectionMatrix*viewMatrix*q;}`;
  const FS=`varying vec3 vW,vN,vR,vC;varying vec2 vG;uniform float uRu,uHum,uGr,uPasa,uW,uOr,uAl,uDir;uniform vec3 uSub,uCol;${RUI}${LUCES}${cab}
    void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);${lado===THREE.DoubleSide?'if(!gl_FrontFacing)N=-N;':''}vec3 col=vC*uCol,em=vec3(0.);float ru=uRu,hum=uHum,h=0.,ao=vG.x,gro=vG.y,al=uAl;
      {${pinta}}
      if(h!=0.)N=bultos(vW-cameraPosition,N,h);
      vec3 L=uLp-vW;float dl=length(L);L/=dl;float ci=smoothstep(uLc.x,uLc.y,dot(-L,uLd));vec3 K0=uLC*ci*uDir/(1.+uLk*dl*dl);float nl=dot(N,L),s=1.;
      #ifndef SIN_SOMBRA
      if(ci>0.&&nl>-uW)s=sombra(vW+N*.004);
      #endif
      vec3 K=K0*s;float di=max((nl+uW)/(1.+uW),0.);di*=di*.35+.65;vec3 c=col*K*di*mix(uSub*.9+.1,vec3(1.),smoothstep(-.1,.55,nl));
      /* la luz que atraviesa */float tr=(pow(max(dot(-V,normalize(L-N*.30)),0.),5.)*1.3+.30*max(-nl,0.))*exp(-gro*uGr);c+=K0*tr*uPasa*uSub*mix(vec3(1.),col,.35);
      /* luces chiquitas: la chispa, la sirena… */for(int i=0;i<3;i++){vec3 q=uPp[i]-vW;float d2=dot(q,q),a=1./(1.+uPk[i]*d2);q*=inversesqrt(d2+1e-6);float e=dot(N,q);c+=uPc[i]*a*(col*max((e+uW)/(1.+uW),0.)+uSub*uPasa*.35*exp(-gro*uGr)*max(-e*.6+.4,0.));vec3 H=normalize(q+V);c+=uPc[i]*a*hum*.35*pow(max(dot(N,H),0.),70.)*step(0.,e);}
      float nv=clamp(dot(N,V),0.,1.),fr=pow(1.-nv,uOr);c+=col*mix(uA2,uA1,N.y*.5+.5)*ao;c+=uRC*fr*(max(dot(N,uRd)*.6+.5,0.))*mix(vec3(1.),uSub,.25)*ao;
      /* brillo de mojado */vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),a2=ru*ru;a2*=a2;float D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.));c+=K*max(nl,0.)*D*.045*(1.+3.*pow(1.-clamp(dot(H,V),0.,1.),5.));float b2=.012;c+=K*max(nl,0.)*hum*.04*b2/(3.1416*pow(nh*nh*(b2-1.)+1.,2.));
      vec3 R=reflect(-V,N);float f5=.04+.5*pow(1.-nv,5.);c+=hum*f5*(mix(uA2,uA1,smoothstep(-.4,.6,R.y))*2.2+uRC*.8*pow(max(dot(R,uRd),0.),18.))*ao;
      c+=em;float z=length(cameraPosition-vW);c=mix(uNi,c,exp(-uNd*z));if(any(isnan(c))||any(isinf(c)))c=uNi;gl_FragColor=vec4(clamp(c,0.,9.),al);}`;
  const m=new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,side:lado,transparent:alfa,depthWrite:!alfa,defines:{...(sin?{SIN_SOMBRA:1}:{}),...def},toneMapped:false});m.extensions={derivatives:true};
  if(pv){const d=new THREE.MeshDepthMaterial({side:lado});d.onBeforeCompile=(s)=>{Object.assign(s.uniforms,uni);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCol;attribute vec2 aGro;varying vec3 vR,vC;varying vec2 vG;uniform float uT;'+cabV).replace('#include <begin_vertex>',`vec3 p=position,n=normal;${pv}\nvec3 transformed=p;`);};d.customProgramCacheKey=()=>'hondo'+pv+cabV;m.userData.hondo=d;}
  m.userData.u=uni;return m;}
export const malla3=(g,m,{sombra=true}={})=>{const q=new THREE.Mesh(g,m);q.castShadow=sombra;q.frustumCulled=false;if(m.userData.hondo)q.customDepthMaterial=m.userData.hondo;return q;};
/* una superficie hecha con una cuenta: f(u,v,o) → punto; col(u,v) → color; ao, gro */
export function hoja(nu,nv,f,{cierra=false,col=()=>[1,1,1],ao=()=>1,gro=()=>.2,inv=false}={}){const n=(nu+1)*(nv+1),P=new Float32Array(n*3),C=new Uint8Array(n*3),G=new Uint8Array(n*2),I=[],o=V3();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=j*(nu+1)+i,u=i/nu,w=j/nv;f(cierra&&i===nu?0:u,w,o);P[k*3]=o.x;P[k*3+1]=o.y;P[k*3+2]=o.z;const c=col(u,w);for(let e=0;e<3;e++)C[k*3+e]=Math.sqrt(cl(c[e]))*255;G[k*2]=cl(ao(u,w))*255;G[k*2+1]=cl(gro(u,w))*255;if(i<nu&&j<nv){const a=k,b=k+1,c2=k+nu+1,d=c2+1;inv?I.push(a,b,c2,b,d,c2):I.push(a,c2,b,b,c2,d);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aCol',new THREE.BufferAttribute(C,3,true));g.setAttribute('aGro',new THREE.BufferAttribute(G,2,true));g.setIndex(I);g.computeVertexNormals();
  if(cierra){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}}return g;}
/* un tubito que sigue unos puntos (nervios, tendones, venas) */
export function tubo(pt,ra,{lados=10,pasos=40,col=[1,1,1]}={}){const c=new THREE.CatmullRomCurve3(pt.map(p=>p.isVector3?p:V3(...p))),F=c.computeFrenetFrames(pasos,false),p=V3();return hoja(lados,pasos,(u,w,o)=>{const i=Math.round(w*pasos);c.getPoint(w,p);const a=u*TAU,q=typeof ra==='function'?ra(w):ra;o.copy(p).addScaledVector(F.normals[i],Math.cos(a)*q).addScaledVector(F.binormals[i],Math.sin(a)*q);},{cierra:true,col:()=>col,gro:()=>.1,inv:true});}
/* reflejos para lo brillante (cascos, ojos, latón): un cielo de dos colores con ventanitas de luz. paneles = [[dirección, ancho, color, fuerza]…] */
export function entorno(r,arriba,abajo,paneles=[]){const E=new THREE.Scene(),m=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,toneMapped:false,uniforms:{a:v(V3(...arriba)),b:v(V3(...abajo))},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.5,.6,normalize(p).y)),1.);}'}));E.add(m);
  for(const [d,an,co,fu] of paneles){const q=new THREE.Mesh(new THREE.PlaneGeometry(an,an*1.4),new THREE.MeshBasicMaterial({color:new THREE.Color(co[0]*fu,co[1]*fu,co[2]*fu),side:THREE.DoubleSide,toneMapped:false}));q.position.set(...d).normalize().multiplyScalar(9);q.lookAt(0,0,0);E.add(q);}
  const pm=new THREE.PMREMGenerator(r),t=pm.fromScene(E,.02).texture;r.setRenderTarget(null);return t;}
/* junta varias formas en una sola */
export function junta(L){let n=0,k=0;for(const g of L){n+=g.attributes.position.count;k+=g.index.count;}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Uint8Array(n*3),G=new Uint8Array(n*2),I=new Uint32Array(k);let o=0,q=0;for(const g of L){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.aCol.array,o*3);G.set(g.attributes.aGro.array,o*2);const ix=g.index.array;for(let i=0;i<ix.length;i++)I[q+i]=ix[i]+o;o+=c;q+=ix.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aCol',new THREE.BufferAttribute(C,3,true));g.setAttribute('aGro',new THREE.BufferAttribute(G,2,true));g.setIndex(new THREE.BufferAttribute(I,1));return g;}
export const suerte=(se)=>{let s=(Math.floor(se*7919)+13)%2147483647;return ()=>{s=(s*16807)%2147483647;return s/2147483647;};};
/* polvito que flota: bolitas de luz que el lente vuelve borrosas */
export function motas(M,{n=160,caja=[[-1,-1,-1],[1,1,1]],r=.004,c=[.5,.6,.9],vel=.05,semilla=1}={}){const az=(k)=>{const q=Math.sin(k*127.1+semilla*311.7)*43758.5453;return q-Math.floor(q);};const g=new THREE.InstancedBufferGeometry(),s=new THREE.IcosahedronGeometry(1,2);g.index=s.index;g.setAttribute('position',s.attributes.position);const A=new Float32Array(n*4);for(let i=0;i<n;i++){A[i*4]=az(i+.1);A[i*4+1]=az(i+.33);A[i*4+2]=az(i+.71);A[i*4+3]=.4+az(i+.9)*1.2;}g.setAttribute('aG',new THREE.InstancedBufferAttribute(A,4));g.instanceCount=n;
  const u={uT:M.U.uT,uA:v(V3(...caja[0])),uB:v(V3(...caja[1])),uR:v(r),uC:v(V3(...c)),uV:v(V3(vel,vel*.6,vel*.3)),uEm:v(V3())};const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,vertexShader:`attribute vec4 aG;uniform float uT,uR;uniform vec3 uA,uB,uV,uEm;varying float vA;void main(){vec3 d=uB-uA,q=uA+mod(aG.xyz*d+uV*uT*aG.w+uEm*aG.w+.03*d*sin(uT*vec3(.7,.9,.5)*aG.w+aG.zxy*6.28),d);vA=.35+.65*abs(sin(aG.x*40.+uT*1.3*aG.w));gl_Position=projectionMatrix*viewMatrix*vec4(q+position*uR*aG.w,1.);}`,fragmentShader:'varying float vA;uniform vec3 uC;void main(){gl_FragColor=vec4(uC*vA,1.);}',toneMapped:false}));m.frustumCulled=false;m.userData.u=u;return m;}
/* ---------- neurona ---------- un cuerpo con luz adentro y ramas que se dividen como un rayo; en el color va guardado qué tan lejos del centro está cada punto */
export function neurona(se,{R=1.7,ramas=6,nivel=3,soma=.15}={}){const q=suerte(se),G=[],ru=()=>V3(q()-.5,q()-.5,q()-.5),LT=R*1.55;
  const rama=(p,d,largo,r,niv,s0)=>{const n=5,P=[p.clone()],a=p.clone(),e=d.clone();for(let i=0;i<n;i++){e.addScaledVector(ru(),.85).normalize();a.addScaledVector(e,largo/n);P.push(a.clone());}const r1=niv?r*.55:r*.16,s1=s0+largo,g=tubo(P,(w)=>lerp(r,r1,Math.pow(w,.8))+(s0?0:soma*.50*Math.exp(-w*9)),{lados:niv>1?9:niv?7:5,pasos:niv>1?14:10}),C2=g.attributes.aCol,k=C2.count/(niv>1?15:11);for(let i=0;i<C2.count;i++){const w=Math.floor(i/k)/(niv>1?14:10);C2.setX(i,Math.sqrt(cl((s0+w*largo)/LT)));}G.push(g);
    if(niv>0){const m=q()<.4?3:2;for(let i=0;i<m;i++)rama(a,e.clone().addScaledVector(ru(),1.9).normalize(),largo*(.60+.32*q()),r*.55,niv-1,s1);}};
  for(let i=0;i<ramas;i++){const y=1-2*(i+.5)/ramas,f=i*2.39996+q()*.6,h=Math.sqrt(1-y*y),d=V3(Math.cos(f)*h,y,Math.sin(f)*h).addScaledVector(ru(),.5).normalize();rama(d.clone().multiplyScalar(soma*.5),d,R*.40,soma*.30,nivel-1,0);}
  G.push(hoja(24,16,(u,w,o)=>{const a=u*TAU,b=w*PI,k=1+.10*Math.sin(a*3+se)*Math.sin(b*2)+.06*Math.cos(b*5+a*2);o.set(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)).multiplyScalar(soma*k);},{cierra:true,inv:true,col:()=>[0,0,0],gro:()=>.5}));return junta(G);}
export {THREE,cl,lerp,ss};
