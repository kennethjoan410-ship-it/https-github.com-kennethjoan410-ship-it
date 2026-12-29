/* Clara, la gota que cuenta la historia. Su cuerpo es agua de verdad: dobla lo que hay detrás, refleja las ventanas y junta la luz.
   Empieza café (sucia = 1) y termina de cristal (sucia = 0). La forma se calcula por punto de pantalla: cuerpo, copete y brazos se funden como líquido.
   Medidas propias: el cuerpo es una bola de radio 1 con centro en el origen, +z hacia donde mira, +y arriba, +x a su izquierda. */
import * as THREE from 'three';
import {ENV,MEDIO,CAMINA} from './agua.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
const V3=(...a)=>new THREE.Vector3(...a),V4=(...a)=>new THREE.Vector4(...a),v=(x)=>({value:x});
const VER='out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const FORMA=`
uniform vec3 uBI[4],uBD[4],uCop[3];uniform float uTi,uTem,uLen,uLenA;uniform vec2 uGro;
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 u=b-a,q=p-a;float h=clamp(dot(q,u)/max(dot(u,u),1e-6),0.,1.);return length(q-u*h)-mix(ra,rb,h);}
float brazo(vec3 p,vec3 b[4]){float d=cap(p,b[0],b[1],.150,.118);d=smi(d,cap(p,b[1],b[2],.118,.108),.06);d=smi(d,cap(p,b[2],b[3],.108,.130),.06);return smi(d,length(p-b[3])-.200,.12);}
float cuerpo(vec3 p){
  /* tiembla como gelatina */
  p+=uTem*vec3(sin(p.y*2.6+uTi*9.),.7*sin(p.x*2.2+uTi*8.1+1.),.8*sin(p.y*2.1-uTi*8.6+2.))*.055;
  float d=length(p*vec3(1.,1.03,1.03)-vec3(0.,-.02,0.))-1.;d=smi(d,length(p-uCop[0])-.60,.62);d=smi(d,length(p-uCop[1])-.27,.46);return smi(d,length(p-uCop[2])-.085,.30);}
float mapa(vec3 p){float d=cuerpo(p);d=smi(d,brazo(p,uBI),.16);return smi(d,brazo(p,uBD),.16);}
vec3 gra(vec3 p){const vec2 e=vec2(.006,-.006);return normalize(e.xyy*mapa(p+e.xyy)+e.yyx*mapa(p+e.yyx)+e.yxy*mapa(p+e.yxy)+e.xxx*mapa(p+e.xxx));}`;
const CARA=`
uniform vec4 uOj,uBo,uBo2,uCe;uniform vec2 uMi;uniform float uRub,uGuino;
float c2(float x){return x*x;}
/* ojo negro brillante: abre, cierra, feliz (arco) y sueño, igual que en los otros personajes de la serie */
vec4 ojo(vec2 p,float lado,float aa){vec2 c=vec2(lado*.375+uMi.x*.055,.115+uMi.y*.05),S=vec2(.158*(1.+.05*uOj.x),.222*(1.+.13*uOj.x));vec2 q=(p-c)/S;float nx=q.x,ci=max(uOj.y,lado<0.?uGuino:0.),fe=uOj.z;if(abs(nx)>1.12)return vec4(0.);
  float k=max(1.-nx*nx,0.),h=sqrt(k),fw=smoothstep(.25,.75,fe),am=max(smoothstep(0.,1.,ci),smoothstep(.42,.98,fe)),t=h,b=-h;float co=1.10-1.32*uOj.w;t=min(t,co+.10*k+.18*uOj.w*nx*lado);
  float li=mix(-.12-.36*k,-.22+.60*k,fw),g=.115*pow(max(1.-nx*nx*nx*nx,0.),.45);t=mix(t,li+g,am);b=mix(b,li-g,am);float m=smoothstep(-aa,aa,min((t-q.y)*S.y,(q.y-b)*S.y))*smoothstep(1.03,.985,abs(nx));if(m<=0.)return vec4(0.);
  vec3 col=mix(vec3(.012,.010,.014),vec3(.20,.085,.035),smoothstep(-.10,-1.,q.y)*(1.-am)*.75);float a2=aa/S.x;float br=smoothstep(a2,-a2,length((q-vec2(-.30,.40))*vec2(1.,1.25))-.30)+.85*smoothstep(a2,-a2,length((q-vec2(.34,-.34))*vec2(1.,1.25))-.135);col=mix(col,vec3(1.35),clamp(br,0.,1.)*(1.-am));return vec4(col,m);}
void labios(float x,out float yu,out float yl){float n=(x-uBo2.x)/uBo.x,n2=clamp(1.-n*n,0.,1.),b=uBo2.y+uBo.w*n*n*(1.+uBo2.z*n),g=.016*pow(n2,.18);yu=b+max(uBo.y*sqrt(n2),g);yl=b-max(uBo.z*pow(n2,.44),g);}
vec4 boca(vec2 p,float aa){if(abs(p.x-uBo2.x)>uBo.x)return vec4(0.);float yu,yl;labios(p.x,yu,yl);float m=smoothstep(-aa,aa,min(yu-p.y,p.y-yl))*smoothstep(uBo.x,uBo.x-aa*2.,abs(p.x-uBo2.x));if(m<=0.)return vec4(0.);
  vec3 c=mix(vec3(.20,.02,.03),vec3(.33,.05,.062),smoothstep(.5,-.6,(p.y-uBo2.y)/max(uBo.z,.03)));float y1,y0;labios(uBo2.x,y1,y0);vec2 e=(p-vec2(uBo2.x,y0+.10*uBo.z))/vec2(uBo.x*.70,max(.55*uBo.z,.012));c=mix(c,vec3(.90,.27,.26),smoothstep(.06,-.06,length(e)-1.)*step(.05,uBo.z));
  float n=(p.x-uBo2.x)/(uBo.x*.82),h=uBo2.w*pow(clamp(1.-pow(abs(n),5.),0.,1.),.5);c=mix(c,vec3(1.,.965,.92),smoothstep(-aa,aa,h-(yu-p.y))*step(1e-3,h));return vec4(c*mix(.65,1.,smoothstep(0.,.12,yu-p.y)),m);}
vec4 ceja(vec2 p,float lado,float aa){vec2 q=p-vec2(lado*.375+uMi.x*.03,.44+uCe.x);q.x*=lado;float a=uCe.y;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;float d=length(vec2(max(abs(q.x)-.105,0.),q.y+q.x*q.x*1.5))-.030;return vec4(uOscuro,smoothstep(aa,-aa,d)*uCe.w);}`;
const FRA=ENV+MEDIO+CAMINA+FORMA+'uniform vec3 uOscuro;'+CARA+`
in vec3 vP;out vec4 oC;uniform mat4 uIn,uMo;uniform float uAgua,uSucia,uFin,uAlfa,uIorC,uPx;uniform vec3 uTin,uEscC;
void main(){vec2 us=gl_FragCoord.xy/uRes;vec4 atras=textureLod(tC,us,0.);vec3 ro=(uIn*vec4(uCam,1.)).xyz,rw=normalize(vP-uCam),rd=(uIn*vec4(rw,0.)).xyz;float es=length(rd);rd/=es;/* t se mide en la unidad de Clara */
  float t=max(dot((uIn*vec4(vP,1.)).xyz-ro,rd),0.),d,mn=1e3,tm=t,px=uPx*es;bool si=false;
  for(int i=0;i<52;i++){d=mapa(ro+rd*t);if(d<mn){mn=d;tm=t;}if(d<.0022){si=true;break;}t+=d*.92;if(t>tm+3.2||t>60.)break;}
  float an=px*t,cu=si?1.:smoothstep(.75,0.,mn/an);if(cu<=.01)discard;if(!si)t=tm;
  vec3 P=ro+rd*t,N=gra(P);if(dot(N,rd)>-.02)N=normalize(N-rd*(dot(N,rd)+.02));mat3 Mo=mat3(uMo);vec3 Pw=(uMo*vec4(P,1.)).xyz,Nw=normalize(transpose(mat3(uIn))*N);float cn=max(-dot(N,rd),0.);
  vec4 clip=uVP*vec4(Pw,1.);gl_FragDepth=clip.z/clip.w*.5+.5;
  if(dz(us)<clip.w-.0015&&!si)discard;
  /* la mirada se dobla al entrar, cruza el cuerpo y se vuelve a doblar al salir */
  vec3 d1=refract(rd,N,1./uIorC);float s=.06;for(int i=0;i<18;i++){float q=-mapa(P+d1*s);if(q<.003)break;s+=q*.95+.002;if(s>2.8)break;}
  vec3 P2=P+d1*s,N2=gra(P2),d2=refract(d1,-N2,uIorC);bool esp=dot(d2,d2)<.01;if(esp)d2=reflect(d1,-N2);
  vec3 dw=normalize(Mo*d2),P2w=(uMo*vec4(P2,1.)).xyz;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 bg;
  if(uAgua>.5)bg=mirar(P2w,dw,9,j);
  else{vec4 q=uVP*vec4(P2w+dw*uFin,1.);vec2 u=q.xy/q.w*.5+.5;float f=smoothstep(.0,.12,min(min(u.x,1.-u.x),min(u.y,1.-u.y)))*step(0.,q.w);bg=mix(env(dw),textureLod(tC,clamp(u,.01,.99),1.6).rgb,f*(esp?.25:1.));}
  /* mugre que trae adentro: manchas y puntitos */
  float man=0.,pun=0.;if(uSucia>.01){for(int i=0;i<4;i++){vec3 q=P+d1*s*(float(i)+.6)/4.;man+=textureLod(tR,q*.21+vec3(0.,uTi*.03,0.),0.).x;pun=max(pun,smoothstep(.70,.80,textureLod(tR,q*.52+vec3(uTi*.05,float(i)*.3,uTi*.03),0.).x)*(1.-.18*float(i)));}man=man*.25;}
  vec3 ab=mix(vec3(.34,.085,.045),vec3(.95,1.55,2.9),uSucia)*(1.+uSucia*(man-.45)*1.4),tr=exp(-ab*s);float ve=1.-exp(-s*mix(.055,1.10,uSucia));
  /* la luz se junta del lado contrario al sol, como en una gota de verdad */
  vec3 Ls=normalize(mat3(uIn)*uSolW),Q=Ls*.86;float foco=exp(-dot(P-Q,P-Q)/.42)+.55*exp(-dot(P2-Q,P2-Q)/.30),lej=max(dot(N,-Ls),0.);float luzA=1.;if(uAgua>.5){vec3 z=(uMo*vec4(0.,1.,0.,1.)).xyz;float pr=max(uNiv-z.y,0.);luzA=clamp(dot(bajada(pr),vec3(.333))*(.55+.45*cau(z))*mix(.5,1.,som(z)),.16,1.3);}
  vec3 dent=mix(uTin,vec3(.50,.315,.135),uSucia)*(uAmA*.55+uSolC*.20*luzA*(.55+.45*lej))*(1.+uSucia*(man-.45)*1.2);
  vec3 col=mix(bg*tr,dent,ve);col+=mix(vec3(1.,1.02,1.),vec3(1.,.66,.30),uSucia)*uSolC*foco*mix(.42,.20,uSucia)*luzA;col*=mix(vec3(1.),vec3(.30,.22,.15),pun*uSucia*.75);
  /* orilla más oscura para que se lea la silueta */
  col*=mix(mix(.52,.60,uSucia),1.,smoothstep(.0,.46,cn));col=mix(col,uOscuro*(uAmA*.4+.1),(1.-smoothstep(.02,.20,cn))*.40);
  /* la carita, pintada en el frente */
  float aa=an*.75/max(cn,.35);vec2 p=P.xy;if(P.z>.0&&cuerpo(P)<.03){float ch=0.;for(int k=0;k<2;k++){float l=k==0?1.:-1.;ch=max(ch,1.-smoothstep(.45,1.10,length((p-vec2(l*.60,-.155))/vec2(.185,.125))));}col=mix(col,vec3(1.,.36,.42)*(uAmA*.55+uSolC*.13),ch*uRub);
    vec4 b=boca(p,aa);col=mix(col,b.rgb*(uAmA*.75+uSolC*.11),b.a);for(int k=0;k<2;k++){float l=k==0?1.:-1.;vec4 o=ojo(p,l,aa);col=mix(col,o.rgb*(uAmA*.8+.35),o.a);o=ceja(p,l,aa);col=mix(col,o.rgb*(uAmA*.6+.25),o.a);}}
  /* reflejo de las ventanas y brillo del sol, encima de todo */
  vec3 rf=normalize(Mo*reflect(rd,N));float f=.03+.97*pow(1.-cn,5.);float alA=uAgua>.5?.62:1.;vec3 re=env(rf);col=mix(col,re,min(f,.85)*mix(.9,.6,uSucia)*alA);col+=max(re-2.2,0.)*.055*alA;col+=uSolC*pow(max(dot(rf,-uSol),0.),180.)*3.*alA*luzA;
  oC=vec4(mix(atras.rgb,col,cu*uAlfa),1.);if(cu*uAlfa<.5)gl_FragDepth=textureLod(tD,us,0.).x;}`;

export function crearClara(agua){
  const pr=['uIn','uMo'].reduce((o,k)=>(o[k]=v(new THREE.Matrix4()),o),{}),u={...pr,uAgua:v(0),uSucia:v(0),uFin:v(.7),uAlfa:v(1),uIorC:v(1.333),uPx:v(.001),uTin:v(V3(.62,.86,1.)),uEscC:v(V3()),uOscuro:v(V3(.02,.09,.16)),uTi:v(0),uTem:v(0),uLen:v(0),uLenA:v(0),uGro:v(new THREE.Vector2(1,1)),
    uBI:v([0,1,2,3].map(()=>V3())),uBD:v([0,1,2,3].map(()=>V3())),uCop:v([V3(0,.62,0),V3(.03,1.22,0),V3(.20,1.62,0)]),uOj:v(V4()),uBo:v(V4(.2,.01,.01,.05)),uBo2:v(V4(0,-.33,0,0)),uCe:v(V4(0,0,0,0)),uMi:v(new THREE.Vector2()),uRub:v(.6),uGuino:v(0)};
  /* también necesita leer el agua de la pecera donde está */
  const base=agua.peceras[0]?.u||agua.pecera({min:[90,0,0],max:[91,1,1],nivel:.8}).u;for(const k in base)if(!(k in u))u[k]=k in agua.G?agua.G[k]:{value:base[k].value};
  const cab='precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DShadow;\n',mat=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,uniforms:u,vertexShader:VER,fragmentShader:cab+FRA});
  const ge=new THREE.BoxGeometry(5.2,4.6,3.4);ge.translate(0,.35,0);const me=new THREE.Mesh(ge,mat);me.frustumCulled=false;me.matrixAutoUpdate=false;
  /* figura aparte que solo sirve para hacer sombra */
  const pt=[];for(let i=0;i<=24;i++){const a=i/24,y=-1+a*2.75,r=y<.25?Math.sqrt(Math.max(1-y*y,0)):lerp(.968,.05,Math.pow((y-.25)/1.5,.72));pt.push(new THREE.Vector2(Math.max(r,.001),y));}const so=new THREE.Mesh(new THREE.LatheGeometry(pt,28),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));so.castShadow=true;so.matrixAutoUpdate=false;so.frustumCulled=false;
  const Mt=new THREE.Matrix4(),qn=new THREE.Quaternion(),eu=new THREE.Euler();
  /* p: {pos, r (radio en metros), yaw, incl, lado, estira (1 normal, >1 larga), sucia, agua: pecera o null, tiembla, copete:[x,z] hacia dónde se va el copete, copeteAlto,
        I y D: manos {p:[x,y,z], codo:[x,y,z] opcional}, cara:{abre,cierra,feliz,sueno,guino,mira:[x,y],boca,sonrisa,ancho,cejas,enojo,rubor,dientes}} */
  function aplicar(p,t,cam,W){const c=p.cara||{},e=p.estira??1,k=1/Math.sqrt(e),r=p.r??.1;qn.setFromEuler(eu.set(p.incl||0,p.yaw||0,p.lado||0,'YXZ'));Mt.compose(V3(...p.pos),qn,V3(r*k,r*e,r*k));u.uMo.value.copy(Mt);u.uIn.value.copy(Mt).invert();me.matrix.copy(Mt);so.matrix.copy(Mt);u.uTi.value=t;u.uTem.value=p.tiembla??.25;u.uSucia.value=p.sucia??0;u.uAlfa.value=p.alfa??1;so.visible=(p.sombra??1)>0;
    const cx=(p.copete?.[0]??0)+.05*Math.sin(t*2.3),cz=(p.copete?.[1]??0)+.04*Math.sin(t*1.9+1),al=p.copeteAlto??1;u.uCop.value[0].set(cx*.18,.62*al,cz*.18);u.uCop.value[1].set(.03+cx*.62,.62+.60*al,cz*.62);u.uCop.value[2].set(.19+cx*1.25,.62+1.0*al-.35*Math.abs(cx),cz*1.25);
    for(const [B,m,s] of [[u.uBI.value,p.I,1],[u.uBD.value,p.D,-1]]){const h=m?.p??[s*1.42,-.28,.35],a=V3(s*.90,-.16,.22),b=V3(...h),o=m?.codo?V3(...m.codo):a.clone().lerp(b,.5).add(V3(s*.20,-.26,-.06));/* curva suave hombro → codo → mano */const Q=(q)=>a.clone().multiplyScalar((1-q)*(1-q)).addScaledVector(o,2*q*(1-q)).addScaledVector(b,q*q);B[0].copy(a);B[1].copy(Q(.36));B[2].copy(Q(.70));B[3].copy(b);}
    u.uOj.value.set(c.abre||0,cl(c.cierra||0),cl(c.feliz||0),c.sueno||0);u.uGuino.value=cl(c.guino||0);u.uMi.value.set(c.mira?.[0]||0,c.mira?.[1]||0);const b=cl(c.boca||0),so_=c.sonrisa??.6,sp=Math.max(so_,0),an=c.ancho||0;u.uBo.value.set(.215*(1+.34*sp+.24*an)*(1-.10*ss(.05,.5,b)*(1-sp)),lerp(.004,.045,ss(.02,.4,b)),.33*Math.pow(b,.82),lerp(.150*so_,.070*so_,ss(.05,.5,b)));u.uBo2.value.set(0,-.335+.02*sp,0,(c.dientes??1)*ss(.12,.32,b)*.075);u.uCe.value.set(.055*(c.cejas||0),(c.enojo||0)*.42,0,c.verCejas??1);u.uRub.value=c.rubor??.55;
    u.uPx.value=2*Math.tan(cam.fov*Math.PI/360)/W;const pe=p.agua;u.uAgua.value=pe?1:0;u.uIorC.value=pe?1.17:1.333;if(pe)for(const q in pe.u)if(u[q]&&!(q in agua.G))u[q].value=pe.u[q].value;}
  return {me,sombra:so,u,aplicar};}
