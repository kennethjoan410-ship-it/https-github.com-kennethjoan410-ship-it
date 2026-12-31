/* La luz de la noche: sombras más suaves, la ventana que proyecta ramas y agua, el aire con polvo que deja ver los rayos de luz,
   el piso que refleja y la luz que le llega a los personajes desde las paredes. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {mece,viento} from './tormenta.js';
const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x});

/* ---------- arreglos al motor (antes de compilar nada) ---------- */
{const C=THREE.ShaderChunk;const cambia=(k,a,b)=>{if(!C[k].includes(a))throw new Error('cambió three: '+k+' · '+a.slice(0,50));C[k]=C[k].replace(a,b);};
  /* sombras: 14 lecturas en vez de 5, para que la orilla salga suave y sin granito */
  const k='shadowmap_pars_fragment',i=C[k].indexOf('shadow = (\n'),j=C[k].indexOf(') * 0.2;',i);if(i<0||j<0)throw new Error('cambió la sombra de three');
  C[k]=C[k].slice(0,i)+'shadow=0.;for(int i=0;i<14;i++)shadow+=texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(i,14,phi)*radius,shadowCoord.z));shadow/=14.;'+C[k].slice(j+8);
  cambia(k,'for ( int i = 0; i < 5; i ++ ) {\n\t\t\t\tvec2 offset = vogelDiskSample( i, 5, phi );','for ( int i = 0; i < 12; i ++ ) {\n\t\t\t\tvec2 offset = vogelDiskSample( i, 12, phi );');cambia(k,'shadow *= 0.2;','shadow /= 12.;');
  /* la luz pareja ya viene de Blender y de las sondas: del ambiente solo se usa el brillo */
  cambia('lights_fragment_maps','iblIrradiance += getIBLIrradiance( geometryNormal );','');}

const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vUv;'+fs,depthTest:false,depthWrite:false,toneMapped:false});
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
const Q=new FullScreenQuad(),pasa=(r,m,t)=>{Q.material=m;r.setRenderTarget(t);Q.render(r);};
const NO=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;

/* ---------- lo que proyecta la ventana ---------- una rama con forma de mano (dibujada desde el punto de vista del rayo) y el agua que escurre por el vidrio */
export const MEDIO=1.15;/* metros que cubre la imagen a cada lado del centro de la ventana */
export function crearProyeccion(r,T=1024){
  const N=520,P=new Float32Array(N*12),g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(P,3);g.setAttribute('position',ap);const I=[];for(let i=0;i<N;i++)I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);g.setIndex(I);
  const S=new THREE.Scene(),me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));me.frustumCulled=false;S.add(me);const cam=new THREE.OrthographicCamera(-MEDIO,MEDIO,MEDIO,-MEDIO,-1,1);
  const A=RT(T,T,{samples:4,type:THREE.UnsignedByteType}),B=RT(T,T),C=RT(T,T);let k=0;
  const tira=(x0,y0,x1,y1,w0,w1)=>{if(k>=N)return;const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,o=k*12;P[o]=x0+nx*w0;P[o+1]=y0+ny*w0;P[o+3]=x0-nx*w0;P[o+4]=y0-ny*w0;P[o+6]=x1+nx*w1;P[o+7]=y1+ny*w1;P[o+9]=x1-nx*w1;P[o+10]=y1-ny*w1;k++;};
  /* bolita en la unión, para que lo grueso no deje rendijas */
  const bola=(x,y,r)=>{for(let i=0;i<4;i++){const a=i*Math.PI/4;tira(x-Math.cos(a)*r*.924,y-Math.sin(a)*r*.924,x+Math.cos(a)*r*.924,y+Math.sin(a)*r*.924,r*.383,r*.383);}};
  /* dedo: huesos que se doblan, con nudillos y una espina */
  const dedo=(x,y,a,L,w,doblez,s)=>{const F=[.40,.34,.26];let q=a;for(let f=0;f<3;f++){const n=4,l=L*F[f]/n;for(let i=0;i<n;i++){const u=(f+i/n)/3,u2=(f+(i+1)/n)/3;const nud=1+.34*Math.exp(-Math.pow((i/n)/.16,2))*(f>0?1:0);const w0=w*lerp(1,.10,Math.pow(u,.85))*nud,w1=w*lerp(1,.10,Math.pow(u2,.85));q+=doblez*(i===0&&f>0?.62:.13);const nx=x+Math.cos(q)*l,ny=y+Math.sin(q)*l;tira(x,y,nx,ny,w0,w1);
        if(f<2&&i===2&&azar(s+f)>.35){const e=q+(azar(s*3+f)>.5?.85:-.85);tira(nx,ny,nx+Math.cos(e)*L*.13,ny+Math.sin(e)*L*.13,w*.26,w*.02);}x=nx;y=ny;}}};
  const ramita=(x,y,a,L,w,n,s,t)=>{let q=a;const m=5;for(let i=0;i<m;i++){q+=(azar(s+i*1.7)-.5)*.42+.030*mece(t-.1*i,x,1.1,.2);const nx=x+Math.cos(q)*L/m,ny=y+Math.sin(q)*L/m;tira(x,y,nx,ny,w*(1-i/m*.8),w*(1-(i+1)/m*.8));if(n>0&&i>0)ramita(nx,ny,q+(azar(s+i*5.1)>.5?1:-1)*(.55+.35*azar(s+i)),L*.46,w*.45,n-1,s*1.31+i,t);x=nx;y=ny;}};
  const uP=v(new THREE.Vector2()),uT=v(0),uK=v(1),uBo=v(5.5);
  const mB=mat({tI:v(null),uP,uBo},`uniform sampler2D tI;uniform vec2 uP;uniform float uBo;void main(){float s=0.,w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=texture2D(tI,vUv+uP*float(i)*uBo/3.).r*g;w+=g;}gl_FragColor=vec4(s/w);}`);
  /* el agua del vidrio junta y separa la luz: manchas claras que bajan */
  const mF=mat({tI:v(null),uP,uT,uK,uBo},`uniform sampler2D tI;uniform vec2 uP;uniform float uT,uK,uBo;${NO}void main(){float s=0.,w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=texture2D(tI,vUv+uP*float(i)*uBo/3.).r*g;w+=g;}s/=w;vec2 q=vUv*3.1;q.x+=.06*n1(vec2(q.y*5.,3.));
      float a=n1(vec2(q.x*9.,q.y*2.6+uT*.55)),b=n1(vec2(q.x*23.+4.,q.y*5.+uT*1.25)),c=n1(vec2(q.x*46.,q.y*9.+uT*.35+7.));float ag=a*.5+b*.32+c*.18;float l=mix(1.,.80+.40*smoothstep(.34,.72,ag)+.50*smoothstep(.62,.70,ag)*smoothstep(.80,.70,ag),uK);
      gl_FragColor=vec4(vec3((1.-s)*l),1.);}`);
  /* o: {alcance: cuánto se estira la mano (0..1), cierra: cuánto encoge los dedos, agua} */
  function dibuja(t,o={}){k=0;const m=mece(t,-3,.42,.18),al=o.alcance||0,ci=o.cierra||0;const GR=1.34,bx=-1.75+.05*m+.72*al,by=.86-.03*m-.05*al,ab=-.31+.045*(m-1)-.05*al;let x=bx,y=by,a=ab;const n=8,L=1.02;
    for(let i=0;i<n;i++){a+=(i===3?.20:i===6?-.16:-.012);const nx=x+Math.cos(a)*L/n,ny=y+Math.sin(a)*L/n,w0=lerp(.098,.052,i/n)*(i===3?1.16:1),w1=lerp(.098,.052,(i+1)/n);tira(x,y,nx,ny,w0,w1);bola(nx,ny,w1);if(i===1||i===4)ramita(nx,ny,a+(i===1?1.15:.95),.44,.018,1,i*7.7+2,t);x=nx;y=ny;}
    /* la palma y cinco dedos (GR: qué tan grande es la mano) */bola(x,y,.074*GR);const D=[[.98,.52,.034],[.42,.70,.038],[.04,.78,.039],[-.33,.68,.036],[-1.02,.44,.036]];D.forEach(([da,L2,w],i)=>{const r=mece(t-.07*i,-3,.75+.12*i,.15)-1;const px=x+Math.cos(a+da)*.060*GR,py=y+Math.sin(a+da)*.060*GR;tira(x,y,px,py,.060*GR,w*1.15*GR);bola(px,py,w*1.1*GR);dedo(px,py,a+da*(1-.26*ci)+.05*r,L2*(1+.06*al)*GR,w*GR,-(.30+.30*ci+.10*r)*(i===4?-.7:i===0?1.25:1),i*3.3+1);});
    ramita(.98,.95,-2.45,.95,.020,2,11,t);ramita(-.2,1.2,-1.75,.62,.015,1,17,t);
    g.setDrawRange(0,k*6);ap.needsUpdate=true;const cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha();r.setClearColor(0,1);r.setRenderTarget(A);r.clear();r.render(S,cam);r.setClearColor(cc,ca);
    uBo.value=(o.borroso??5.5)*T/1024;uT.value=t;uK.value=o.agua??1;uP.value.set(1/T,0);mB.uniforms.tI.value=A.texture;pasa(r,mB,B);uP.value.set(0,1/T);mF.uniforms.tI.value=B.texture;pasa(r,mF,C);}
  return {tex:C.texture,dibuja};}

/* si la luz no proyecta un dibujo, el chorro es redondo y de orilla suave */
const REDONDA=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=Math.hypot(i+.5-n/2,j+.5-n/2)/(n/2),q=Math.round(255*ss(1,.30,r));d.set([q,q,q,255],(j*n+i)*4);}const t=new THREE.DataTexture(d,n,n);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
/* ---------- el aire ---------- polvo y humedad que dejan ver los rayos de la ventana y el resplandor de la vela */
export function crearAire(r,W,H,{pasos=26}={}){
  const w2=Math.ceil(W/2),h2=Math.ceil(H/2),A=RT(w2,h2),B=RT(w2,h2),C=RT(W,H);
  const u={tD:v(null),tS:v(null),tC:v(null),uSM:v(new THREE.Matrix4()),uIP:v(new THREE.Matrix4()),uCW:v(new THREE.Matrix4()),uCam:v(V3()),uL:v(V3()),uDL:v(V3(1,0,0)),uDen:v(.10),uG:v(.55),uVe:v(V3(0,1,0)),uVC:v(V3()),uAm:v(V3()),uT:v(0),uVi:v(V3()),uN:v(.05),uF:v(60),uB0:v(V3(-1.99,0,-2.29)),uB1:v(V3(1.99,2.8,2.59)),uEs:v(3.1),uLe:v(9),uCa:v(0),uLP:v(V3())};/* uB0 y uB1: la caja donde hay aire (por defecto, el cuarto) */
  const DE={},DV={};for(const k of ['uDen','uG','uT','uEs','uLe','uCa'])DE[k]=u[k].value;for(const k of ['uVe','uVC','uAm','uVi','uB0','uB1','uLP'])DV[k]=u[k].value.clone();
  const mA=mat(u,`
#define PASOS ${pasos}
    uniform sampler2D tD,tC;uniform highp sampler2DShadow tS;uniform mat4 uSM,uIP,uCW;uniform vec3 uCam,uL,uDL,uVe,uVC,uAm,uVi;uniform vec3 uB0,uB1;uniform float uDen,uG,uT,uEs,uLe,uCa;uniform vec3 uLP;/* uLP, uCa: dónde está la luz y cuánto se apaga con la distancia (0 = nada) */
    float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){float z=texture2D(tD,vUv).x;vec4 q=uIP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=(uCW*vec4(q.xyz/q.w,1.)).xyz,d=p-uCam;float L=length(d);d/=L;L=min(L,uLe);
      /* solo adentro del cuarto */vec3 a=(uB0-uCam)/d,b=(uB1-uCam)/d,mi=min(a,b),ma=max(a,b);float t0=max(max(mi.x,max(mi.y,mi.z)),0.),t1=min(min(ma.x,min(ma.y,ma.z)),L);vec3 s=vec3(0.);
      float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(t1>t0){float dt=(t1-t0)/float(PASOS),ac=0.;for(int i=0;i<PASOS;i++){vec3 x=uCam+d*(t0+(float(i)+ph)*dt);vec4 c=uSM*vec4(x,1.);c.xyz/=c.w;if(c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99){float l=texture(tS,vec3(c.xy,c.z-.0008))*texture2D(tC,c.xy).r;if(l>.001&&c.w>0.)ac+=l*(.55+.95*rr(x*uEs-uVi*uT))*(uCa>0.?1./max(pow(length(x-uLP),uCa),.12):1.);}}
        float mu=dot(d,-uDL),g=uG;float fa=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.5+.6;/* más fuerte cuando la luz viene hacia la cámara */s+=uL*ac*dt*uDen*fa;
        /* resplandor de la vela: suma exacta de 1/r² a lo largo de la mirada */vec3 e=uCam-uVe;float tb=-dot(e,d),D=length(e+d*tb);D=max(D,.045);s+=uVC*uDen*(atan((t1-tb)/D)-atan((t0-tb)/D))/D;s+=uAm*(t1-t0)*uDen;}
      gl_FragColor=vec4(s,1.);}`);
  const mB=mat({tI:v(A.texture),tD:u.tD,uP:v(new THREE.Vector2(1/w2,1/h2)),uN:u.uN,uF:u.uF},`uniform sampler2D tI,tD;uniform vec2 uP;uniform float uN,uF;float dz(vec2 u){float q=texture2D(tD,u).x;return uN*uF/(uF-q*(uF-uN));}void main(){float z=dz(vUv);vec3 s=vec3(0.);float w=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 o=vec2(float(i),float(j))*1.15;float g=exp(-dot(o,o)/9.)*exp(-abs(dz(vUv+o*uP)-z)*6./z);s+=texture2D(tI,vUv+o*uP).rgb*g;w+=g;}gl_FragColor=vec4(s/max(w,1e-4),1.);}`);
  const mC=mat({tA:v(null),tI:v(B.texture),uE:v(.05),tD:u.tD,uN:u.uN,uF:u.uF},`uniform sampler2D tA,tI,tD;uniform float uE,uN,uF;void main(){float q=texture2D(tD,vUv).x,z=uN*uF/(uF-q*(uF-uN));gl_FragColor=vec4(texture2D(tA,vUv).rgb*exp(-uE*min(z,8.))+texture2D(tI,vUv).rgb,1.);}`);
  /* devuelve la función que usa el lente: recibe la imagen y la profundidad, y le suma el aire */
  function pinta(col,dep,cam,luz,o){u.tD.value=dep;u.tS.value=luz.shadow.map.depthTexture;u.tC.value=luz.map||REDONDA;u.uSM.value.copy(luz.shadow.matrix);u.uIP.value.copy(cam.projectionMatrixInverse);u.uCW.value.copy(cam.matrixWorld);cam.getWorldPosition(u.uCam.value);u.uN.value=cam.near;u.uF.value=cam.far;
    u.uL.value.set(luz.color.r,luz.color.g,luz.color.b).multiplyScalar(luz.intensity);u.uDL.value.subVectors(luz.target.position,luz.position).normalize();/* lo que no se pide vuelve a su valor de siempre: este aire lo comparten todas las escenas y ninguna debe heredar el de la anterior */for(const k in DE)u[k].value=o[k]??DE[k];for(const k in DV)u[k].value.copy(o[k]||DV[k]);
    pasa(r,mA,A);pasa(r,mB,B);mC.uniforms.tA.value=col;mC.uniforms.uE.value=o.ext??.035;pasa(r,mC,C);return C.texture;}
  return {pinta,u};}

/* ---------- el piso pulido ---------- se dibuja el cuarto visto desde abajo del piso y esa imagen se usa como reflejo */
export function crearEspejo(r,W,H){const A=RT(W/2,H/2,{depthBuffer:true}),c=new THREE.PerspectiveCamera(),x=V3(),y=V3(),z=V3(),p=V3();
  return {tex:A.texture,toma(S,cam,antes,despues){cam.updateMatrixWorld();cam.matrixWorld.extractBasis(x,y,z);p.setFromMatrixPosition(cam.matrixWorld);c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.zoom=cam.zoom;c.updateProjectionMatrix();
    /* cámara reflejada en y = 0; la derecha se voltea para que siga siendo una cámara normal */const X=V3(-x.x,x.y,-x.z),Y=V3(y.x,-y.y,y.z),Z=V3(z.x,-z.y,z.z);c.matrixAutoUpdate=false;c.matrix.makeBasis(X,Y,Z);c.matrix.setPosition(p.x,-p.y,p.z);c.matrixWorldNeedsUpdate=true;c.updateMatrixWorld(true);
    antes&&antes();r.setRenderTarget(A);r.clear();r.render(S,c);despues&&despues();}};}

/* ---------- la luz que le llega a un personaje ---------- se mira el cuarto en las seis direcciones con cada luz prendida por separado y se guarda resumida (9 números por color) */
export function crearSondas(r,S,p,estados,T=48){
  const rt=new THREE.WebGLCubeRenderTarget(T,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.05,40,rt);cc.position.set(...p);S.add(cc);const out={},b=new Uint16Array(T*T*4);const d=V3(),ej=[[0,0,-1,0,-1,0,1,0,0],[0,0,1,0,-1,0,-1,0,0],[1,0,0,0,0,1,0,1,0],[1,0,0,0,0,-1,0,-1,0],[1,0,0,0,-1,0,0,0,1],[-1,0,0,0,-1,0,0,0,-1]];/* por cara: eje s, eje t, eje principal */
  for(const [k,pon] of estados){pon();cc.update(r,S);const sh=new THREE.SphericalHarmonics3(),C=sh.coefficients;let W=0;const B=new Array(9);for(let f=0;f<6;f++){r.readRenderTargetPixels(rt,0,0,T,T,b,f);const e=ej[f];for(let j=0;j<T;j++)for(let i=0;i<T;i++){const s=(i+.5)/T*2-1,t=(j+.5)/T*2-1;d.set(e[6]+s*e[0]+t*e[3],e[7]+s*e[1]+t*e[4],e[8]+s*e[2]+t*e[5]);const l=d.length(),w=1/(l*l*l);d.divideScalar(l);THREE.SphericalHarmonics3.getBasisAt(d,B);const q=(j*T+i)*4,R=THREE.DataUtils.fromHalfFloat(b[q])*w,G=THREE.DataUtils.fromHalfFloat(b[q+1])*w,A=THREE.DataUtils.fromHalfFloat(b[q+2])*w;for(let m=0;m<9;m++){C[m].x+=R*B[m];C[m].y+=G*B[m];C[m].z+=A*B[m];}W+=w;}}
    for(const c of C)c.multiplyScalar(4*Math.PI/W);out[k]=sh;}
  S.remove(cc);return {sh:out,cubo:rt};}
export function mezclaSondas(dest,sondas,pesos){const C=dest.coefficients;for(const c of C)c.set(0,0,0);for(const [k,w] of pesos){const s=sondas[k].coefficients;for(let i=0;i<9;i++){C[i].x+=s[i].x*w.x;C[i].y+=s[i].y*w.y;C[i].z+=s[i].z*w.z;}}}
