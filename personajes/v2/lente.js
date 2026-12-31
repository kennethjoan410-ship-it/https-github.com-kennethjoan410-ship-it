/* La "cámara de cine": dibuja la escena una sola vez y con esa imagen saca rincones oscuros, fondo desenfocado con bolitas de luz, resplandor, color y grano. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COM=`varying vec2 vUv;uniform float uN,uF;
  float dz(sampler2D d,vec2 u){float q=texture2D(d,u).x;return uN*uF/(uF-q*(uF-uN));}`;
const mat=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:COM+fs,depthTest:false,depthWrite:false,toneMapped:false});
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});

export function crearLente(r,W,H,{muestras=4}={}){
  r.toneMapping=THREE.NoToneMapping;const dep=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);dep.minFilter=dep.magFilter=THREE.NearestFilter;
  const A=RT(W,H,{samples:muestras,depthBuffer:true,depthTexture:dep}),w2=Math.ceil(W/2),h2=Math.ceil(H/2),B=RT(w2,h2),C=RT(w2,h2),O=RT(w2,h2),O2=RT(w2,h2);
  const NB=5,D=[],U=[];for(let i=0;i<NB;i++){const k=2**(i+2);D.push(RT(W/k,H/k));U.push(RT(W/k,H/k));}
  const v=(x)=>({value:x}),nf={uN:v(0.01),uF:v(60)},px=v(new THREE.Vector2(1/W,1/H)),px2=v(new THREE.Vector2(1/w2,1/h2)),esc=H/1920;
  /* rincones oscuros a partir de la profundidad */
  const mO=mat({...nf,tD:v(dep),uPx:px2,uP:v(new THREE.Vector2()),uR:v(0.09)},`uniform sampler2D tD;uniform vec2 uPx,uP;uniform float uR;
    vec3 P(vec2 u){float z=dz(tD,u);return vec3((u*2.-1.)*uP*z,-z);}
    void main(){vec3 p=P(vUv);if(-p.z>12.){gl_FragColor=vec4(1.);return;}vec3 a=P(vUv+vec2(uPx.x,0.))-p,b=p-P(vUv-vec2(uPx.x,0.)),c=P(vUv+vec2(0.,uPx.y))-p,d=p-P(vUv-vec2(0.,uPx.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 n=normalize(cross(dx,dy));
      float R=uR/(-p.z)/uP.y*.5,o=0.,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
      for(int i=0;i<14;i++){float q=(float(i)+.5)/14.,an=float(i)*2.39996+f;vec2 s=vec2(cos(an)*uP.y/uP.x,sin(an))*R*sqrt(q)*1.0;vec3 w=P(vUv+s)-p;float l=length(w)+1e-5;o+=max(0.,dot(w/l,n)-.10)*smoothstep(1.,.35,l/uR/1.4);}
      gl_FragColor=vec4(clamp(1.-o/14.*2.1,0.,1.),0.,0.,1.);}`);
  const mO2=mat({...nf,tO:v(O.texture),tD:v(dep),uPx:px2},`uniform sampler2D tO,tD;uniform vec2 uPx;void main(){float z=dz(tD,vUv),s=0.,w=0.;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){vec2 u=vUv+(vec2(float(i),float(j))+.5)*uPx*1.0;float q=exp(-abs(dz(tD,u)-z)*70./z);s+=texture2D(tO,u).x*q;w+=q;}gl_FragColor=vec4(w>1e-3?s/w:texture2D(tO,vUv).x);}`);
  /* imagen a la mitad con cuánto se desenfoca cada punto (círculo de confusión, con signo) */
  const mB=mat({...nf,tC:v(A.texture),tD:v(dep),tO:v(O2.texture),uPx:px,uFo:v(2),uA:v(30),uM:v(20),uAO:v(1)},`uniform sampler2D tC,tD,tO;uniform vec2 uPx;uniform float uFo,uA,uM,uAO;void main(){vec3 c=vec3(0.);float w=0.,m=1e9;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*uPx;m=min(m,dz(tD,vUv+o));}
      float k=clamp(uA*(m-uFo)/m,-uM,uM),tope=mix(40.,1.6,smoothstep(1.5,6.,abs(k)));  /* en lo borroso los brillitos no pasan de este tope: si no, salen puntitos */
      for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*uPx;vec3 s=min(texture2D(tC,vUv+o).rgb,vec3(tope));float q=1./(1.+max(s.r,max(s.g,s.b)));c+=s*q;w+=q;}
      gl_FragColor=vec4(c/w*mix(1.,texture2D(tO,vUv).x,uAO),k);}`);
  /* por cuadritos: cuánto es lo más borroso cerca, para no gastar muestras donde todo está nítido */
  const wT=Math.ceil(w2/8),hT=Math.ceil(h2/8),nn={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter},T1=RT(wT,hT,nn),T2=RT(wT,hT,nn);
  const mT1=mat({...nf,tB:v(B.texture),uPx:px2},`uniform sampler2D tB;uniform vec2 uPx;void main(){float m=0.;vec2 o=floor(gl_FragCoord.xy)*8.;for(int j=0;j<8;j++)for(int i=0;i<8;i++)m=max(m,abs(texture2D(tB,(o+vec2(float(i),float(j))+.5)*uPx).a));gl_FragColor=vec4(m);}`);
  const mT2=mat({...nf,tT:v(T1.texture),uPx:v(new THREE.Vector2(1/wT,1/hT))},`uniform sampler2D tT;uniform vec2 uPx;void main(){float m=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 q=vec2(float(i),float(j));float z=texture2D(tT,vUv+q*uPx).x,d=max(length(q)-1.45,0.)*8.;if(z>=d)m=max(m,z);}gl_FragColor=vec4(m);}`);
  const mC=mat({...nf,tB:v(B.texture),tT:v(T2.texture),uPx:px2,uM:v(20)},`uniform sampler2D tB,tT;uniform vec2 uPx;uniform float uM;void main(){vec4 c=texture2D(tB,vUv);float cs=abs(c.a),mt=min(texture2D(tT,vUv).x+1.,uM);if(mt<1.9){gl_FragColor=vec4(c.rgb,smoothstep(.6,1.9,cs));return;}vec3 col=c.rgb;float tot=1.,near=0.;float f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float N=clamp(ceil(56.*mt*mt/(uM*uM)*1.5),16.,56.);
      for(float i=1.;i<=N;i++){float rr=sqrt(i/N)*mt,a=i*2.39996323+f*.12;vec4 s=texture2D(tB,vUv+vec2(cos(a),sin(a))*rr*uPx);float z=abs(s.a);if(s.a>c.a)z=min(z,cs*2.);float m=smoothstep(rr-1.2,rr+1.2,z);col+=mix(col/tot,s.rgb,m);tot+=1.;if(s.a<0.)near=max(near,m*smoothstep(1.,3.,-s.a));}
      gl_FragColor=vec4(col/tot,max(smoothstep(.6,1.9,cs),near));}`);
  /* resplandor por niveles */
  const mD=mat({...nf,tI:v(null),uPx:v(new THREE.Vector2()),uU:v(0),uK:v(0)},`uniform sampler2D tI;uniform vec2 uPx;uniform float uU,uK;vec3 S(vec2 o){vec3 c=min(texture2D(tI,vUv+o*uPx).rgb,vec3(40.));if(uK>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uU,uU*1.8,l)*(1./(1.+l*.12));}return c;}
      void main(){vec3 c=S(vec2(0.))*.125+(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.125+(S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,-2.))+S(vec2(0.,2.)))*.0625+(S(vec2(-2.,-2.))+S(vec2(2.,-2.))+S(vec2(-2.,2.))+S(vec2(2.,2.)))*.03125;gl_FragColor=vec4(c,1.);}`);
  const mU=mat({...nf,tI:v(null),tP:v(null),uPx:v(new THREE.Vector2()),uK:v(1)},`uniform sampler2D tI,tP;uniform vec2 uPx;uniform float uK;void main(){vec3 c=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=(i==0?2.:1.)*(j==0?2.:1.)/16.;c+=texture2D(tP,vUv+vec2(float(i),float(j))*uPx).rgb*w;}gl_FragColor=vec4(texture2D(tI,vUv).rgb+c*uK,1.);}`);
  const G={exposicion:v(1),brillo:v(0.10),vineta:v(0.34),sat:v(1.06),contraste:v(1.04),grano:v(0.018),tinte:v(new THREE.Color(1,1,1)),sombras:v(new THREE.Color(0.0,0.004,0.014)),t:v(0),negro:v(0),blanco:v(0),lineas:v(0),centro:v(new THREE.Vector2(0.5,0.5))};
  const mF=mat({...nf,tC:v(A.texture),tB:v(C.texture),tG:v(U[0].texture),tO:v(O2.texture),uPx:px,uAO:v(1),uDof:v(1),...Object.fromEntries(Object.entries(G).map(([k,x])=>['g_'+k,x]))},`uniform sampler2D tC,tB,tG,tO;uniform vec2 uPx,g_centro;uniform float uAO,uDof,g_exposicion,g_brillo,g_vineta,g_sat,g_contraste,g_grano,g_t,g_negro,g_blanco,g_lineas;uniform vec3 g_tinte,g_sombras;
      vec3 neutro(vec3 c){const float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;const float dd=1.-s;float n=1.-dd*dd/(p+dd-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
      vec3 aS(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
      void main(){vec3 c=texture2D(tC,vUv).rgb*mix(1.,texture2D(tO,vUv).x,uAO);vec4 b=.25*(texture2D(tB,vUv+uPx*vec2(1.3,1.3))+texture2D(tB,vUv+uPx*vec2(-1.3,1.3))+texture2D(tB,vUv+uPx*vec2(1.3,-1.3))+texture2D(tB,vUv+uPx*vec2(-1.3,-1.3)));if(uDof>.5)c=mix(c,b.rgb,b.a);
        c+=texture2D(tG,vUv).rgb*g_brillo;c*=g_exposicion*g_tinte;vec2 q=(vUv-.5)*vec2(.86,1.);c*=1.-g_vineta*smoothstep(.22,.78,length(q));c+=g_sombras;c=neutro(max(c,0.));c=aS(c);
        float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,g_sat);c=(c-.5)*g_contraste+.5;float n=fract(sin(dot(gl_FragCoord.xy+mod(g_t*61.,97.)*vec2(13.7,7.3),vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*g_grano*(1.-.6*l);c=mix(c,vec3(1.),g_blanco);c*=1.-g_negro;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  const q=new FullScreenQuad();const pasa=(m,t)=>{q.material=m;r.setRenderTarget(t);q.render(r);};
  /* o: {foco (m), apertura (px a la mitad de tamaño, a 1920 de alto), maximo, ao, resplandor} */
  function dibujar(s,cam,o={}){cam.updateMatrixWorld();nf.uN.value=cam.near;nf.uF.value=cam.far;for(const m of [mO,mO2,mB,mT1,mT2,mC,mD,mU,mF]){m.uniforms.uN=nf.uN;m.uniforms.uF=nf.uF;}
    r.setRenderTarget(A);r.clear();r.render(s,cam);
    /* o.agua: quien dibuja encima lo transparente (agua, vidrio) leyendo esta imagen; devuelve la imagen y la profundidad nuevas */
    const ex=o.agua?o.agua(A,dep,cam):null;for(const m of [mO,mO2,mB])m.uniforms.tD.value=ex?ex.prof:dep;for(const m of [mB,mF])m.uniforms.tC.value=ex?ex.color:A.texture;
    const ao=o.ao??0.85,ap=(o.apertura??30)*esc,mx=(o.maximo??19)*esc;const ty=Math.tan(cam.fov*Math.PI/360)/cam.zoom;mO.uniforms.uP.value.set(ty*cam.aspect,ty);mO.uniforms.uR.value=o.radioAO??0.09;
    if(ao>0){pasa(mO,O);pasa(mO2,O2);}mB.uniforms.uAO.value=ao;mF.uniforms.uAO.value=ao;mB.uniforms.uFo.value=o.foco??2;mB.uniforms.uA.value=ap;mB.uniforms.uM.value=mx;mC.uniforms.uM.value=mx;pasa(mB,B);const dof=ap>0.2;if(dof){pasa(mT1,T1);pasa(mT2,T2);pasa(mC,C);}mF.uniforms.uDof.value=dof?1:0;
    let src=dof?C:B;for(let i=0;i<NB;i++){mD.uniforms.tI.value=src.texture;mD.uniforms.uPx.value.set(1/src.width,1/src.height);mD.uniforms.uK.value=i?0:1;mD.uniforms.uU.value=o.umbral??0.95;pasa(mD,D[i]);src=D[i];}
    let pr=D[NB-1];for(let i=NB-2;i>=0;i--){mU.uniforms.tI.value=D[i].texture;mU.uniforms.tP.value=pr.texture;mU.uniforms.uPx.value.set(1/pr.width,1/pr.height);mU.uniforms.uK.value=1.0;pasa(mU,U[i]);pr=U[i];}
    pasa(mF,o.destino||null);/* o.destino: guardar la imagen en vez de mandarla a la pantalla (para promediar varios instantes) */}
  return {dibujar,G,A};}
