/* El agua de verdad: peceras donde la luz entra, se dobla y se enreda en la mugre.
   En cada cuadro:
   1. olas      una imagen chiquita por pecera con la altura y la inclinación de la superficie (todo sale del tiempo t, sin memoria)
   2. luz       miles de rayos de sol pasan por esas olas y se amontonan a 4 profundidades: son las rayitas de luz del fondo de una alberca
   3. volumen   por cada punto de la pantalla la mirada se dobla al entrar al agua y camina adentro sumando luz, mugre y sombra hasta topar con algo
   Las cosas sólidas ya vienen dibujadas (color y profundidad) y el agua las lee de ahí. Medidas en metros de la maqueta. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const V2=(...a)=>new THREE.Vector2(...a),V3=(...a)=>new THREE.Vector3(...a),V4=(...a)=>new THREE.Vector4(...a),C=(h)=>new THREE.Color(h);
export const IOR=1.333,MARGEN=.22;/* cuánto siguen las olas más allá del vidrio, para que la luz no se corte en la orilla */

/* ---------- lo que se refleja: un cuarto claro con ventanas ---------- */
export const ENV=`
vec2 plano(vec3 d,vec3 c,vec3 a,vec3 b){float k=dot(d,c);return k>.02?vec2(dot(d,a),dot(d,b))/k:vec2(99.);}
float cuadro(vec2 p,vec2 t,float s){vec2 q=smoothstep(t+s,t-s,abs(p));return q.x*q.y;}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.40,.37,.35),vec3(.56,.70,.84),smoothstep(-.45,.45,d.y));c=mix(c,vec3(.95,1.,1.05),smoothstep(.45,1.,d.y));/* del lado de la torre el cuarto es la pared azul, más oscura */c=mix(c,mix(vec3(.16,.085,.045),vec3(.030,.150,.215),smoothstep(-.22,-.10,d.y)),smoothstep(.05,-.45,d.z)*smoothstep(.85,.45,d.y));
  /* ventana de cuatro vidrios, atrás de la cámara a la izquierda */
  vec2 p=plano(d,normalize(vec3(-.62,.42,.66)),normalize(vec3(.73,0.,.68)),normalize(vec3(.21,.90,-.26)));float v=cuadro(p,vec2(.40,.56),.03);v*=1.-.92*max(smoothstep(.045,.020,abs(p.x)),smoothstep(.045,.020,abs(p.y+.06)));c+=v*vec3(5.6,5.9,6.3);
  /* tragaluz de donde viene el sol: atrás, arriba a la izquierda */
  p=plano(d,normalize(vec3(-.34,.80,-.50)),normalize(vec3(.95,.30,-.10)),normalize(vec3(.06,.52,.85)));c+=cuadro(p,vec2(.62,.42),.06)*vec3(9.,8.3,7.);
  /* tira de luz a la derecha */
  p=plano(d,normalize(vec3(.93,.20,.30)),normalize(vec3(-.31,0.,.95)),vec3(0.,1.,0.));c+=cuadro(p,vec2(.10,.75),.03)*vec3(3.2,2.9,2.6);
  return c;}
float fres(float c){return .02+.98*pow(clamp(1.-c,0.,1.),5.);}`;

const VQ='out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const CAB='precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DShadow;\n';
const g3=(o)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,...o,fragmentShader:CAB+o.fragmentShader});

/* ---------- mugre: ruido en 3D que se repite sin costura ---------- */
function ruido3D(n=48){const h=(i,j,k,q,s)=>{const a=Math.sin(((i%q+q)%q)*127.1+((j%q+q)%q)*311.7+((k%q+q)%q)*74.7+s)*43758.5453;return a-Math.floor(a);},f=(x)=>x*x*(3-2*x),L=(a,b,k)=>a+(b-a)*k,D=new Uint8Array(n*n*n);
  const oct=(x,y,z,q,s)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=f(x-i),v=f(y-j),w=f(z-k);return L(L(L(h(i,j,k,q,s),h(i+1,j,k,q,s),u),L(h(i,j+1,k,q,s),h(i+1,j+1,k,q,s),u),v),L(L(h(i,j,k+1,q,s),h(i+1,j,k+1,q,s),u),L(h(i,j+1,k+1,q,s),h(i+1,j+1,k+1,q,s),u),v),w);};
  let p=0;for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n,y=j/n,z=k/n;D[p++]=255*Math.min(1,Math.max(0,.52*oct(x*4,y*4,z*4,4,1)+.30*oct(x*9,y*9,z*9,9,2)+.18*oct(x*19,y*19,z*19,19,3)));}
  const t=new THREE.Data3DTexture(D,n,n,n);t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t;}

/* ---------- olas ---------- */
const NEV=6;
const OLAS=`in vec2 vUv;out vec4 oC;uniform vec2 uA,uB;uniform float uT,uAm,uK0,uSe;uniform vec4 uEv[${NEV}],uFu;
  void main(){vec2 p=mix(uA,uB,vUv);float h=0.;vec2 g=vec2(0.);
    for(int i=0;i<9;i++){float f=float(i),an=f*2.39996+uSe,k=uK0*pow(1.27,f),w=sqrt(9.8*k)*.42,a=uAm*pow(.74,f);vec2 d=vec2(cos(an),sin(an))*k;float q=dot(d,p)-w*uT+f*1.7+uSe*3.;h+=a*sin(q);g+=a*d*cos(q);}
    /* anillos: algo cayó en (x,z) en el momento t0 con esta fuerza */
    for(int i=0;i<${NEV};i++){vec4 e=uEv[i];float q=uT-e.z;if(e.w<=0.||q<=0.||q>4.)continue;vec2 v=p-e.xy;float r=length(v)+1e-4,s=.030+.022*q,u=(r-.34*q)/s,K=2.6,am=e.w*exp(-1.5*q)/(1.+5.*r)*exp(-u*u*.5);h+=am*cos(K*u);g+=v/r*am*(-u*cos(K*u)-K*sin(K*u))/s;}
    /* chorro que cae sin parar */
    if(uFu.z>0.){vec2 v=p-uFu.xy;float r=length(v)+1e-4,k=64.,w=17.,am=uFu.z*exp(-r*4.5),q=k*r-w*uT;h+=am*sin(q);g+=v/r*am*(k*cos(q)-4.5*sin(q));}
    oC=vec4(h,g,0.);}`;

/* ---------- la luz del sol pasando por las olas ---------- */
const NX=150,NZ=84,TX=384,TZ=224;
function rejilla(){const g=new THREE.InstancedBufferGeometry(),P=[],I=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)P.push(i/NX,j/NZ,0);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;I.push(a,b,c,b,d,c);}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.instanceCount=4;return g;}
const LUZ_V=`uniform sampler2D tO;uniform vec2 uA,uB;uniform vec4 uPr;uniform vec3 uSol;out vec2 vO;flat out int vK;
  void main(){vec2 u=position.xy;vec3 o=textureLod(tO,u,0.).xyz;vec2 p=mix(uA,uB,u);vec3 l=refract(uSol,normalize(vec3(-o.y,1.,-o.z)),1./${IOR});float d=uPr[gl_InstanceID]+o.x;vec2 q=p+l.xz/(-l.y)*d;vO=p;vK=gl_InstanceID;gl_Position=vec4((q-uA)/(uB-uA)*2.-1.,0.,1.);}`;
const LUZ_F=`in vec2 vO;flat in int vK;out vec4 oC;uniform float uPix;void main(){vec2 a=dFdx(vO),b=dFdy(vO);float k=min(abs(a.x*b.y-a.y*b.x)/uPix,24.);oC=vec4(vK==0?k:0.,vK==1?k:0.,vK==2?k:0.,vK==3?k:0.);}`;

/* ---------- volumen ---------- */
const VOL_V='out vec3 vP,vNo;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vNo=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}';
/* también lo usan otras cosas que viven adentro del agua */
export const MEDIO=`
uniform vec3 uMin,uMax,uSol,uSolW,uSolC,uAmA,uAmB,uCam,uSg;uniform vec2 uA,uB,uDi,uRes;uniform vec4 uPr;uniform float uNiv,uT,uNf,uFf,uNub,uGra,uFa,uTur,uHayS;
uniform sampler2D tO,tK,tC,tD;uniform sampler2DShadow tS;uniform sampler3D tR;uniform mat4 uVP,uSM;uniform vec3 uSc[2],uAb[2];
uniform vec4 uFo[4];uniform vec3 uFoC[4];
float dz(vec2 u){float q=textureLod(tD,u,0.).x;return uNf*uFf/(uFf-q*(uFf-uNf));}
float sup(vec2 p){return uNiv+textureLod(tO,(p-uA)/(uB-uA),0.).x;}
vec3 nor(vec2 p){vec2 g=textureLod(tO,(p-uA)/(uB-uA),0.).yz;return normalize(vec3(-g.x,1.,-g.y));}
/* cuánta luz del sol se juntó en este punto (1 = lo normal) */
float cau(vec3 q){float d=max(uNiv-q.y,0.);vec4 c=textureLod(tK,(q.xz-uA)/(uB-uA),uTur*d);return d<uPr.x?mix(1.,c.x,d/uPr.x):d<uPr.y?mix(c.x,c.y,(d-uPr.x)/(uPr.y-uPr.x)):d<uPr.z?mix(c.y,c.z,(d-uPr.y)/(uPr.z-uPr.y)):mix(c.z,c.w,min((d-uPr.z)/(uPr.w-uPr.z),1.));}
float som(vec3 q){if(uHayS<.5)return 1.;vec4 s=uSM*vec4(q,1.);s.xyz/=s.w;if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))||s.z>1.)return 1.;return texture(tS,vec3(s.xy,s.z-.002));}
float gM=1.;int gP=0;
void medio(vec3 q,out vec3 sc,out vec3 ex){float m=smoothstep(uDi.x-uDi.y,uDi.x+uDi.y,q.x),d=gM;
  if(uNub>0.&&(gP&1)==0){float a=textureLod(tR,q*1.55+vec3(uT*.035,-uT*.012,0.),0.).x,b=textureLod(tR,q*4.1+vec3(-uT*.05,uT*.03,a*.25),0.).x;d=max(.06,1.+uNub*((a-.5)*3.6+(b-.5)*2.));gM=d;}
  d*=1.+uGra*exp(-(q.y-uMin.y)/.085);sc=mix(uSc[0],uSc[1],m)*d;ex=sc+mix(uAb[0],uAb[1],m);}
/* lámparas adentro del agua */
vec3 focos(vec3 q){vec3 c=vec3(0.);for(int i=0;i<4;i++){if(uFo[i].w<=0.)continue;vec2 v=q.xz-uFo[i].xy;c+=uFoC[i]/(dot(v,v)*60.+uFo[i].w);}return c;}
vec3 bajada(float d){return exp(-uSg*d);}
float fase(float c){float g=uFa;return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5);}`;
export const CAMINA=`
uniform float uLod,uKa,uKb;uniform vec3 uPis;uniform sampler2D tF;
const float GRO=.11;
float dobla(float x){float w=uMax.x-uMin.x,k=mod(x-uMin.x,2.*w);return uMin.x+(k>w?2.*w-k:k);}
/* camina adentro del agua: 0 no topó, 1 topó con algo, 2 ya no se ve nada. gS = cuánto caminó */
float gS=0.;
int camina(vec3 p,vec3 d,float L,int N,float j,inout vec3 T,inout vec3 ac,out vec3 q,out vec2 uh){
  float ds=L/float(N),sa=0.,ph=fase(dot(-d,uSolW));uh=vec2(0.);q=p;
  for(int i=0;i<N;i++){gP=i;float s=(float(i)+j)*ds;q=p+d*s;bool den=q.x>uMin.x&&q.x<uMax.x;q.x=dobla(q.x);vec4 c=uVP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;float g=c.w-dz(u);vec3 sc,ex;
    if(den&&g>0.&&g<GRO&&q.y>uMin.y+.010&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float a=sa,b=s;for(int k=0;k<6;k++){float m=.5*(a+b);vec3 w=p+d*m;w.x=dobla(w.x);vec4 e=uVP*vec4(w,1.);float h=e.w-dz(e.xy/e.w*.5+.5);if(h>0.&&h<GRO)b=m;else a=m;}
      q=p+d*b;q.x=dobla(q.x);c=uVP*vec4(q,1.);uh=c.xy/c.w*.5+.5;medio(q,sc,ex);vec3 Ts=exp(-ex*(b-sa));float pr=max(uNiv-q.y,0.);ac+=T*sc/max(ex,1e-3)*(1.-Ts)*(uSolC*cau(q)*bajada(pr)*som(q)*ph+mix(uAmB,uAmA,exp(-pr*2.2))*bajada(pr*.6)+focos(q));T*=Ts;gS=b;return 1;}
    medio(q,sc,ex);float pr=max(uNiv-q.y,0.);vec3 li=uSolC*cau(q)*bajada(pr)*som(q)*ph+mix(uAmB,uAmA,exp(-pr*2.2))*bajada(pr*.6)+focos(q);vec3 Ts=exp(-ex*(s-sa));ac+=T*sc/max(ex,1e-3)*(1.-Ts)*li;T*=Ts;sa=s;
    if(max(T.r,max(T.g,T.b))<.012){gS=s;return 2;}}
  gS=L;return 0;}
vec2 adentro(vec2 u){vec2 e=1./uRes;float z=dz(u)+.03;return u+e*1.25*vec2(step(z,dz(u-vec2(e.x,0.)))-step(z,dz(u+vec2(e.x,0.))),step(z,dz(u-vec2(0.,e.y)))-step(z,dz(u+vec2(0.,e.y))));}
vec3 solido(vec2 u,vec3 q,vec3 T){vec3 c=textureLod(tC,adentro(u),uLod*(1.-max(T.r,max(T.g,T.b)))).rgb;float pr=max(uNiv-q.y,0.);return c*bajada(pr)*(uKa+uKb*cau(q)*som(q))+c*min(focos(q)*.35,vec3(.55));}
/* lo que hay detrás de la pecera, ya borroso (dibujado aparte, para que las cosas de adelante no manchen) */
vec3 lejos(vec2 u){return textureLod(tF,clamp(u,.002,.998),0.).rgb;}
/* camina hasta la salida y dice de qué color se ve todo eso junto (sin contar la superficie de arriba) */
vec3 mirar(vec3 p,vec3 d,int N,float j){vec3 T=vec3(1.),a=vec3(0.),q;vec2 u;float tz=(d.z<0.?uMin.z-p.z:uMax.z-p.z)/(abs(d.z)<1e-4?1e-4*sign(d.z+1e-9):d.z),ty=(d.y<0.?uMin.y-p.y:uNiv-p.y)/(abs(d.y)<1e-4?1e-4*sign(d.y+1e-9):d.y),L=max(min(tz,ty),.002);int h=camina(p,d,L,N,j,T,a,q,u);vec3 c=vec3(0.);
  if(h==1)c=solido(u,q,T);else if(h==0){vec3 e=p+d*L;e.x=dobla(e.x);if(ty<tz&&d.y<0.)c=uPis*bajada(uNiv-uMin.y)*(uKa+uKb*cau(e)*som(e));else if(ty<tz)c=env(refract(d,-nor(e.xz),1.333)*.98+vec3(0.,.02,0.))*.6;else{vec4 w=uVP*vec4(e,1.);c=lejos(w.xy/w.w*.5+.5);}}return a+T*c;}`;
const VOL_F=ENV+MEDIO+CAMINA+`
in vec3 vP,vNo;layout(location=0) out vec4 oC;layout(location=1) out vec4 oA;uniform float uEs,uEsG,uVid;uniform vec3 uEsC;
#define PASOS 12
/* espuma: burbujitas de tres tamaños pegadas unas con otras */
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec4 burb(vec2 p){vec2 i=floor(p),f=fract(p),v=vec2(0.);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g),w=f-g-.2-.6*o;float r=.46+.44*o.y,d=length(w)/r;if(d<a){b=a;a=d;v=w/r;id=o.x;}else b=min(b,d);}return vec4(v,b-a,id);}
float luzB(vec4 q){return .84+.15*dot(q.xy,vec2(-.55,.75))-.20*smoothstep(.20,.0,q.z)+.32*smoothstep(.26,.05,length(q.xy-vec2(-.30,.36)));}
vec3 colorEsp(vec2 p,float so){vec4 a=burb(p*330.),b=burb(p*150.+4.),c=burb(p*74.+9.);float l=.50+.48*luzB(a);l=mix(l,luzB(b),step(.55,b.w)*smoothstep(1.02,.92,length(b.xy)));l=mix(l,luzB(c)*.98,step(.86,c.w)*smoothstep(1.,.93,length(c.xy)));return uEsC*l*so;}
void main(){
  vec3 rd=normalize(vP-uCam),p=vP,n=normalize(vNo),d,T=vec3(1.),ac=vec3(0.),refl;vec2 us=gl_FragCoord.xy/uRes;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),fr;if(gl_FragCoord.z>textureLod(tD,us,0.).x+1e-6)discard;/* algo sólido tapa la pecera */gl_FragDepth=gl_FragCoord.z;oA=vec4(0.,0.,0.,1e-3);
  float S=sup(p.xz),px=length(fwidth(vP))*.7;bool vidrio=n.y<.5;fr=fres(-dot(rd,n))*uVid;refl=env(reflect(rd,n));
  /* nata de espuma pegada al vidrio */
  float gr=uEs>0.?uEsG*(.35+1.3*textureLod(tR,vec3(p.x*1.4,uT*.015,p.z),0.).x)*uEs:0.;
  if(vidrio&&gr>0.){vec4 bo=burb(vec2(p.x+p.z,p.y)*74.+9.);gr*=1.+.35*(bo.w-.5)*smoothstep(1.,.5,length(bo.xy));}
  if(vidrio&&gr>0.&&p.y>S-gr*.45&&p.y<S+gr*.55){vec3 c=colorEsp(vec2(p.x+p.z,p.y),.72+.40*smoothstep(-gr*.45,gr*.5,p.y-S))*(uSolC*.10+uAmA*.85);oC=vec4(mix(c,refl,fr),1.);return;}
  if(p.y>S){
    /* parte de la pecera sin agua: se ve lo de atrás, y si la mirada va para abajo cae en la superficie */
    vec3 q=p;bool cae=rd.y<-1e-4;if(cae){float t=(p.y-uNiv)/(-rd.y);for(int i=0;i<4;i++){q=p+rd*t;t+=(q.y-sup(q.xz))/(-rd.y)*.8;}q=p+rd*max(t,0.);cae=q.z>uMin.z&&q.z<uMax.z&&q.x>uMin.x&&q.x<uMax.x&&dz(us)>(uVP*vec4(q,1.)).w-.002;}
    if(!cae){vec4 c=textureLod(tC,us,0.);gl_FragDepth=textureLod(tD,us,0.).x;oC=vec4(vidrio?mix(c.rgb,refl,fr):c.rgb,1.);return;}
    vec3 nb=nor(q.xz);if(uEs>0.){float m=smoothstep(.60-.42*uEs,.74-.42*uEs,textureLod(tR,vec3(q.xz*1.7,uT*.02),0.).x);if(m>.5){vec3 c=colorEsp(q.xz,1.)*(uSolC*.16*som(q)+uAmA*.8);oC=vec4(vidrio?mix(c,refl,fr):c,1.);return;}}
    vec3 r2=reflect(rd,nb);float f2=fres(max(-dot(rd,nb),0.));vec3 re=env(vec3(r2.x,abs(r2.y),r2.z));if(vidrio){ac+=T*0.;}
    p=q;d=refract(rd,nb,1./${IOR});T*=1.-f2;ac+=f2*re*.8;}
  else d=refract(rd,n,1./${IOR});
  float tz=(d.z<0.?uMin.z-p.z:uMax.z-p.z)/(abs(d.z)<1e-5?1e-5*sign(d.z+1e-9):d.z),ty=(d.y<0.?uMin.y-p.y:S-p.y)/(abs(d.y)<1e-5?1e-5*sign(d.y+1e-9):d.y),L=min(tz,ty);vec3 q,col=vec3(0.);vec2 uh;bool techo=d.y>0.&&ty<tz;
  int h=camina(p,d,L,PASOS,j,T,ac,q,uh);
  if(h==1)col=solido(uh,q,T);
  else if(h==0){vec3 e=p+d*L;e.x=dobla(e.x);
    if(techo){/* la superficie vista desde abajo: o se ve el cuarto por una ventanita redonda, o es un espejo */
      vec3 ns=-nor(e.xz),tr=refract(d,ns,${IOR});float f=1.;if(dot(tr,tr)>.1){f=fres(-dot(d,ns)*.75+.02);col+=(1.-f)*env(tr)*.8;}
      vec3 d2=reflect(d,ns);if(d2.y>-.02)d2.y=-.02;d2=normalize(d2);float t2=min((uMin.y-e.y)/d2.y,(d2.z<0.?uMin.z-e.z:uMax.z-e.z)/d2.z);vec3 T2=vec3(1.),a2=vec3(0.),q2;vec2 u2;int k=camina(e,d2,max(t2,.01),8,j,T2,a2,q2,u2);vec3 c2=vec3(0.);if(k==1)c2=solido(u2,q2,T2);else if(k==0){vec3 f3=e+d2*t2;f3.x=dobla(f3.x);vec4 c=uVP*vec4(f3,1.);vec2 u=clamp(c.xy/c.w*.5+.5,.002,.998);c2=d2.y*t2<uMin.y-e.y+.01?uPis*bajada(uNiv-uMin.y)*(uKa+uKb*cau(f3)):lejos(u);}
      col+=f*(a2+T2*c2);}
    else{/* salió por el vidrio de atrás (o por el piso): lo que hay allá, borroso */
      vec4 c=uVP*vec4(e,1.);vec2 u=clamp(c.xy/c.w*.5+.5,.002,.998);if(ty<tz){vec3 pi=abs(dz(u)-c.w)<.05?textureLod(tC,u,uLod*(1.-max(T.r,max(T.g,T.b)))).rgb:uPis;col=pi*bajada(uNiv-uMin.y)*(uKa+uKb*cau(e)*som(e))+pi*min(focos(e)*.6,vec3(1.2));}else col=lejos(u);}}
  col*=T;
  if(vidrio){/* rayita de luz donde el agua toca el vidrio */float w=(S-vP.y);if(w>0.&&vP.y<=S){float k=1.-.42*exp(-w*w/(.0045*.0045));col*=k;ac*=k;col+=vec3(.95,1.,1.05)*.55*exp(-(w-.0065)*(w-.0065)/(.0022*.0022));}col=mix(col,refl,fr);ac*=1.-fr;}
  oC=vec4(col,1.);oA=vec4(ac,gS+1e-3);}`;

/* ==================================================================================================== */
export function crearAgua(r,W,H){
  const v=(x)=>({value:x}),tR=v(ruido3D()),q=new FullScreenQuad();
  /* lo que comparten todas las peceras */
  const G={uSol:v(V3(.36,-1,.42).normalize()),uSolW:v(V3()),uSolC:v(V3(3.1,2.85,2.45)),uAmA:v(V3(.62,.70,.78)),uAmB:v(V3(.20,.22,.24)),uCam:v(V3()),uRes:v(V2(W,H)),uT:v(0),uNf:v(.05),uFf:v(30),tC:v(null),tD:v(null),tS:v(null),tR,uVP:v(new THREE.Matrix4()),uSM:v(new THREE.Matrix4()),uHayS:v(0),tF:v(null)};
  const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
  const pantalla=()=>{const d=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;return RT(W,H,{depthBuffer:true,depthTexture:d,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});},P=[pantalla(),pantalla(),pantalla()];
  const fon=RT(Math.ceil(W/8),Math.ceil(H/8)),fon2=RT(Math.ceil(W/8),Math.ceil(H/8));G.tF.value=fon.texture;
  const mBor=g3({depthTest:false,depthWrite:false,uniforms:{tI:v(null),uP:v(V2())},vertexShader:VQ,fragmentShader:'in vec2 vUv;out vec4 oC;uniform sampler2D tI;uniform vec2 uP;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=textureLod(tI,vUv+uP*float(i),0.).rgb*w;s+=w;}oC=vec4(c/s,1.);}'});
  const mCopia=g3({depthFunc:THREE.AlwaysDepth,uniforms:{tC:v(null),tD:v(null),uAl:v(1)},vertexShader:VQ,fragmentShader:'in vec2 vUv;out vec4 oC;uniform sampler2D tC,tD;uniform float uAl;void main(){oC=textureLod(tC,vUv,0.)*vec4(1.,1.,1.,uAl);gl_FragDepth=textureLod(tD,vUv,0.).x;}'});
  /* el agua se dibuja en dos hojas: lo que se ve al fondo y, aparte, la luz enredada en la mugre; esa se suaviza sola (3×3) y se borra el punteado */
  const PV=(()=>{const d=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;return RT(W,H,{count:2,depthBuffer:true,depthTexture:d,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});})();
  const mCopia2=g3({depthFunc:THREE.AlwaysDepth,uniforms:{tC:v(null),tD:v(null)},vertexShader:VQ,fragmentShader:'in vec2 vUv;layout(location=0) out vec4 oC;layout(location=1) out vec4 oA;uniform sampler2D tC,tD;void main(){oC=textureLod(tC,vUv,0.);oA=vec4(0.);gl_FragDepth=textureLod(tD,vUv,0.).x;}'});
  const mJunta=g3({depthFunc:THREE.AlwaysDepth,uniforms:{tC:v(PV.textures[0]),tA:v(PV.textures[1]),tD:v(PV.depthTexture)},vertexShader:VQ,fragmentShader:`out vec4 oC;uniform sampler2D tC,tA,tD;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(tC,p,0),a=texelFetch(tA,p,0);gl_FragDepth=texelFetch(tD,p,0).x;if(a.a<=0.){oC=c;return;}
    vec3 s=vec3(0.);float w=0.;ivec2 t=textureSize(tA,0)-1;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 q=texelFetch(tA,clamp(p+ivec2(i,j),ivec2(0),t),0);float k=q.a>0.?exp(-abs(q.a-a.a)*45.):0.;s+=q.rgb*k;w+=k;}oC=vec4(c.rgb+s/w,1.);}`});
  /* suaviza las orillas dentareadas, solo donde hay agua */
  const mOri=g3({depthTest:false,depthWrite:false,uniforms:{tI:v(null),uP:v(V2(1/W,1/H))},vertexShader:VQ,fragmentShader:`in vec2 vUv;out vec4 oC;uniform sampler2D tI;uniform vec2 uP;float L(vec4 c){float l=dot(c.rgb,vec3(.30,.59,.11));return l/(1.+l);}
    void main(){vec4 m=textureLod(tI,vUv,0.);vec4 a=textureLod(tI,vUv+uP*vec2(-1.,-1.),0.),b=textureLod(tI,vUv+uP*vec2(1.,-1.),0.),c=textureLod(tI,vUv+uP*vec2(-1.,1.),0.),d=textureLod(tI,vUv+uP*vec2(1.,1.),0.);oC=m;if(m.a+a.a+b.a+c.a+d.a<.5)return;
      float lm=L(m),la=L(a),lb=L(b),lc=L(c),ld=L(d),mi=min(lm,min(min(la,lb),min(lc,ld))),ma=max(lm,max(max(la,lb),max(lc,ld)));if(ma-mi<max(.018,ma*.09))return;
      vec2 g=vec2((lc+ld)-(la+lb),(la+lc)-(lb+ld));float k=1./(min(abs(g.x),abs(g.y))+max((la+lb+lc+ld)*.03,.004));g=clamp(g*k,-6.,6.)*uP;vec4 u=.5*(textureLod(tI,vUv-g/6.,0.)+textureLod(tI,vUv+g/6.,0.)),w=.5*u+.25*(textureLod(tI,vUv-g*.5,0.)+textureLod(tI,vUv+g*.5,0.));float lw=L(w);oC=vec4((lw<mi||lw>ma)?u.rgb:w.rgb,1.);}`});
  const PF=RT(W,H);
  const gRej=rejilla(),camN=new THREE.Camera(),peceras=[],antes=new THREE.Scene(),volumen=new THREE.Scene(),despues=new THREE.Scene(),capas=[antes,volumen,despues];

  /* o: {min:[x,y,z], max:[x,y,z] (y de max = orilla de la pecera), nivel, sucia: opciones del medio} */
  function pecera(o){const mi=V3(...o.min),ma=V3(...o.max),hon=o.nivel-mi.y,A=V2(mi.x-MARGEN,mi.z-MARGEN),B=V2(ma.x+MARGEN,ma.z+MARGEN),pr=V4(.10*hon,.30*hon,.62*hon,1.0*hon);
    const olas=RT(192,112),luz=RT(TX,TZ,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});for(const t of [olas,luz])t.texture.wrapS=t.texture.wrapT=THREE.ClampToEdgeWrapping;
    const u={...G,uMin:v(mi),uMax:v(ma),uNiv:v(o.nivel),uA:v(A),uB:v(B),uPr:v(pr),tO:v(olas.texture),tK:v(luz.texture),uSc:v([V3(),V3()]),uAb:v([V3(),V3()]),uDi:v(V2(99,1)),uNub:v(0),uGra:v(0),uFa:v(.45),uTur:v(1),uSg:v(V3()),uLod:v(3),uKa:v(.42),uKb:v(.75),uEs:v(0),uEsG:v(.03),uEsC:v(V3(.92,.86,.74)),uPis:v(V3(.6,.6,.58)),uVid:v(1.15),uFo:v([0,1,2,3].map(()=>V4(0,0,0,0))),uFoC:v([V3(),V3(),V3(),V3()])};
    const uo={uA:u.uA,uB:u.uB,uT:G.uT,uAm:v(.0030),uK0:v(17),uSe:v(o.semilla??peceras.length*1.37),uEv:v(Array.from({length:NEV},()=>V4(0,0,0,0))),uFu:v(V4(0,0,0,0))};
    const mO=g3({uniforms:uo,vertexShader:VQ,fragmentShader:OLAS,depthTest:false,depthWrite:false}),mL=g3({uniforms:{tO:u.tO,uA:u.uA,uB:u.uB,uPr:u.uPr,uSol:G.uSol,uPix:v((B.x-A.x)/TX*(B.y-A.y)/TZ)},vertexShader:LUZ_V,fragmentShader:LUZ_F,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,side:THREE.DoubleSide});
    const sL=new THREE.Scene(),meL=new THREE.Mesh(gRej,mL);meL.frustumCulled=false;sL.add(meL);
    const alto=ma.y-mi.y,ge=new THREE.BoxGeometry(ma.x-mi.x,alto,ma.z-mi.z);ge.translate((mi.x+ma.x)/2,mi.y+alto/2,(mi.z+ma.z)/2);const me=new THREE.Mesh(ge,g3({uniforms:u,vertexShader:VOL_V,fragmentShader:VOL_F}));me.frustumCulled=true;volumen.add(me);
    const pe={u,uo,me,min:mi,max:ma,nivel:o.nivel,ver:true,
      /* lado: 0 = todo (o la parte izquierda), 1 = la parte derecha cuando hay división. esp = cuánto rebota la luz, abs = cuánto se traga, por metro */
      medio(lado,esp,abs){u.uSc.value[lado].set(...esp);u.uAb.value[lado].set(...abs);if(lado===0){u.uSg.value.set(...esp.map((e,i)=>e*.30+abs[i]*.9));}return pe;},
      evento(i,x,z,t0,f){uo.uEv.value[i].set(x,z,t0,f);return pe;},
      chorro(x,z,f){uo.uFu.value.set(x,z,f,0);return pe;},
      /* la misma ola calculada aquí, para lo que flota */
      altura(x,z,t){let h=0;const am=uo.uAm.value,k0=uo.uK0.value,se=uo.uSe.value;for(let i=0;i<9;i++){const an=i*2.39996+se,k=k0*1.27**i,w=Math.sqrt(9.8*k)*.42;h+=am*.74**i*Math.sin(Math.cos(an)*k*x+Math.sin(an)*k*z-w*t+i*1.7+se*3);}return o.nivel+h;}};
    pe.preparar=()=>{q.material=mO;r.setRenderTarget(olas);q.render(r);r.setRenderTarget(luz);r.setClearColor(0,0);r.clear();r.render(sL,camN);};
    peceras.push(pe);return pe;}

  const copia=(c,d,a,al=1)=>{const m=a===PV?mCopia2:mCopia;m.uniforms.tC.value=c;m.uniforms.tD.value=d;if(m===mCopia)m.uniforms.uAl.value=al;q.material=m;r.setRenderTarget(a);q.render(r);};
  /* recibe lo sólido (color y profundidad) y devuelve lo mismo con el agua puesta */
  function pasar(A,dep,cam,{sol=null,fondo=null}={}){const ac=r.autoClear,cc=new THREE.Color(),ca=r.getClearAlpha();r.getClearColor(cc);r.autoClear=false;
    G.uCam.value.setFromMatrixPosition(cam.matrixWorld);G.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);G.uNf.value=cam.near;G.uFf.value=cam.far;const a=G.uSol.value,n=1/IOR,c=-a.y;G.uSolW.value.copy(a).multiplyScalar(n);G.uSolW.value.y+=n*c-Math.sqrt(1-n*n*(1-c*c));G.uSolW.value.normalize();
    if(sol?.shadow?.map){G.tS.value=sol.shadow.map.depthTexture;G.uSM.value.copy(sol.shadow.matrix);G.uHayS.value=1;}else G.uHayS.value=0;
    for(const p of peceras){p.me.visible=p.ver;if(p.ver)p.preparar();}
    if(fondo){r.setRenderTarget(fon);r.setClearColor(0,1);r.clear();r.render(fondo,cam);for(const [a,b,x,y] of [[fon,fon2,1,0],[fon2,fon,0,1]]){mBor.uniforms.tI.value=a.texture;mBor.uniforms.uP.value.set(x/fon.width,y/fon.height);q.material=mBor;r.setRenderTarget(b);q.render(r);}}
    copia(A.texture,dep,P[0],0);let i=0;
    for(const s of capas){if(!s.children.some(o=>o.visible))continue;const k=(i+1)%3,X=s===volumen?PV:P[k];copia(P[i].texture,P[i].depthTexture,X);G.tC.value=P[i].texture;G.tD.value=P[i].depthTexture;r.setRenderTarget(X);r.render(s,cam);if(X===PV){q.material=mJunta;r.setRenderTarget(P[k]);q.render(r);}i=k;}
    mOri.uniforms.tI.value=P[i].texture;q.material=mOri;r.setRenderTarget(PF);q.render(r);
    r.autoClear=ac;r.setClearColor(cc,ca);return {color:PF.texture,prof:P[i].depthTexture};}
  return {G,pecera,peceras,antes,volumen,despues,capas,pasar};}

/* cuarto que se refleja, para los materiales normales de three */
export function cuarto(r){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(10,48,24),g3({side:THREE.BackSide,uniforms:{},vertexShader:'out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:ENV+'in vec3 vD;out vec4 oC;void main(){oC=vec4(env(normalize(vD)),1.);}'})));const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.02,.1,40).texture;p.dispose();return t;}
