/* La pupila (1 unidad = 1 mm): se ve como el ojo de un huracán. La vela se apaga y el hoyito crece de 3 a 8 milímetros en un iris de 12
   (en la oscuridad mide entre 4 y 8 mm: NCBI Bookshelf, ver GUION.md). */
import {THREE,V3,v,TAU,PI,cl,lerp,ss,crearMundo,hoja,motas,RUI} from './mundo.js';
import {C,W} from '../guion.js';
import {MARCA,enPantalla} from '../compartido.js';
const T0=C.pupila,APAGA=W('pupila',3)+.10,CRECE=W('pupila',5)+.02,FIN=W('pupila',9)+.10;
export const diametro=(t)=>{if(t<CRECE-.35)return 3.0+.10*Math.sin(t*9)*.6;const a=lerp(3.0,3.9,ss(CRECE-.35,CRECE+.1,t)),k=cl((t-CRECE)/(FIN-CRECE));return a+(8-a)*(1-Math.pow(1-k,2.2))+.10*Math.sin(t*11)*Math.exp(-Math.max(0,t-FIN)*4)*k;};
export async function crear(ctx){
  const M=crearMundo(ctx,{caja:[[-8,-10,-3],[8,10,9]],mapa:512,cerca:1,lejos:40,fondo:0x020307}),{S,cam}=M;
  const u={uT:M.U.uT,uP:v(1.5),uVe:v(1),uLu:v(0),uRa:v(0),uDi:v(0)};
  const VS='varying vec3 vP,vW;varying vec2 vU;void main(){vP=position;vU=uv;vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
  const ALT=`uniform float uT,uP,uVe,uLu,uRa,uDi;const float R=6.0;
    float fibra(vec2 q,out vec4 o){float r=length(q),a=atan(q.y,q.x),s=clamp((r-uP)/(R-uP),0.,1.);
      /* las fibras giran tantito, como las nubes de un huracán */float g=a+.55*s*s-.10*sin(uT*.35);vec2 d=vec2(cos(g),sin(g));
      float on=.10*(rr(vec3(d*5.,s*2.5))-.5)+.05*(rr(vec3(d*13.,s*5.+3.))-.5);vec2 e=vec2(cos(g+on),sin(g+on));
      float f1=rr(vec3(e*21.,s*1.6)),f2=rr(vec3(e*46.,s*2.6+5.)),f3=rr(vec3(e*98.,s*4.+9.));float fi=1.-abs(f1*2.-1.);float fj=1.-abs(f2*2.-1.);float h=pow(fi,1.6)*.55+pow(fj,1.5)*.32+f3*.16;
      /* el collar: el anillo en zigzag */float cz=.30+.055*sin(g*13.+2.*rr(vec3(d*3.,1.)))+.05*(rr(vec3(d*7.,2.))-.5);float co=exp(-pow((s-cz)/.050,2.));h+=co*.55;
      /* huequitos entre las fibras */float hu=smoothstep(.66,.86,rr(vec3(d*8.5,s*3.4+11.)))*smoothstep(cz,cz+.12,s)*smoothstep(.95,.62,s);h-=hu*.75;
      /* al abrirse, la orilla se arruga en ondas */h+=uDi*.26*sin(s*34.+3.*rr(vec3(d*6.,s*3.)))*smoothstep(.12,.45,s)*smoothstep(1.,.8,s);
      h*=smoothstep(0.,.07,s)*.65+.35;o=vec4(s,co,hu,cz);return h;}`;
  const FS=`varying vec3 vP,vW;varying vec2 vU;${RUI}${ALT}
    void main(){vec2 q=vP.xy;float r=length(q);vec4 o,o2;float h=fibra(q,o);float e=.018;float hx=fibra(q+vec2(e,0.),o2),hy=fibra(q+vec2(0.,e),o2);vec3 N=normalize(vec3(-(hx-h)/e*.62,-(hy-h)/e*.62,1.));float s=o.x;
      vec3 co=mix(vec3(.070,.020,.008),vec3(.52,.20,.045),smoothstep(.15,.95,h));co=mix(co,vec3(1.,.58,.16),smoothstep(.75,1.45,h)*.85);co=mix(co,vec3(.95,.42,.10),o.y*.55);co*=mix(1.,.16,o.z);
      /* más verde azulado hacia afuera y orilla oscura */co=mix(co,co*vec3(.55,.80,.62)+vec3(.0,.018,.016),smoothstep(.45,.9,s)*.8);co*=1.-.88*smoothstep(.80,1.0,s);co*=mix(.35,1.,smoothstep(.0,.10,s));
      /* luces: la vela (tibia, de abajo a la izquierda), la luna y el relámpago por la ventana */vec3 Lv=normalize(vec3(-4.6,-3.4,3.2)-vec3(q,0.)),Ll=normalize(vec3(3.5,6.,4.5)-vec3(q,0.)),V=normalize(cameraPosition-vW);
      float a=max(dot(N,Lv),0.),b=max(dot(N,Ll),0.);vec3 c=co*(vec3(1.,.66,.36)*uVe*(a*2.5+.12)+vec3(.34,.58,1.15)*uLu*(b*1.7+.16)+vec3(.75,.88,1.2)*uRa*(b*3.+.3));
      /* luz que se junta del otro lado, como en un vidrio */float ca=pow(max(dot(normalize(q+1e-4),normalize(vec2(4.6,3.4))),0.),3.)*smoothstep(.25,.85,s)*smoothstep(1.,.86,s);c+=co*vec3(1.,.72,.38)*ca*uVe*3.4+co*vec3(.5,.75,1.3)*pow(max(dot(normalize(q+1e-4),normalize(vec2(-3.5,-6.))),0.),3.)*smoothstep(.25,.85,s)*smoothstep(1.,.86,s)*uLu*2.2;
      vec3 H=normalize(Lv+V);c+=vec3(1.,.75,.45)*uVe*.22*pow(max(dot(N,H),0.),30.);H=normalize(Ll+V);c+=vec3(.5,.75,1.2)*(uLu*.18+uRa*.5)*pow(max(dot(N,H),0.),26.);
      /* el hoyito */float p=r-uP;c=mix(vec3(.0012,.0010,.0020),c,smoothstep(-.045,.05,p+.03*sin(atan(q.y,q.x)*46.)));
      /* el blanco, suave y sin venas */float bl=smoothstep(R-.10,R+.55,r);vec3 bo=vec3(.80,.76,.74)*(vec3(1.,.66,.40)*uVe*(.42+.35*Lv.z)+vec3(.30,.48,.95)*uLu*.62+vec3(.7,.85,1.2)*uRa*.9)*(1.-.35*smoothstep(R+.2,R+3.,r));c=mix(c,bo,bl);
      /* los párpados, bien abiertos: su sombra, el borde mojado y la piel */float ya=vP.y>0.?7.05-.034*q.x*q.x-vP.y:vP.y+6.75-.026*q.x*q.x;c*=mix(.16,1.,smoothstep(-.1,1.9,ya));{float k=smoothstep(.06,-.06,ya),z=-ya;float n=fb3(vec3(q*1.3,2.));vec3 pi=vec3(.60,.32,.18)*(.85+.3*n);float cu=1.-exp(-max(z,0.)*1.1);vec3 lz=vec3(1.,.62,.34)*uVe*(.20+.55*cu*smoothstep(3.,-6.,q.x+q.y))+vec3(.24,.42,.95)*uLu*(.16+.40*cu*smoothstep(-5.,6.,q.x+q.y))+vec3(.7,.85,1.2)*uRa*(.3+.9*cu);vec3 e=pi*lz;e+=vec3(1.,.8,.6)*(uVe*.22+uLu*.10)*exp(-pow((z-.12)/.07,2.));e*=mix(1.,.62,exp(-pow((z-2.0)/.22,2.))*step(0.,vP.y));c=mix(c,e,k);}gl_FragColor=vec4(max(c,0.),1.);}`;
  const iris=new THREE.Mesh(new THREE.PlaneGeometry(22,30),new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,toneMapped:false}));S.add(iris);
  /* la córnea: un domo transparente que refleja la vela y la ventana con lluvia */
  const dom=new THREE.Mesh(new THREE.SphereGeometry(8.2,96,64,0,TAU,0,.98),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,vertexShader:'varying vec3 vN,vW;void main(){vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 vN,vW;uniform float uT,uVe,uLu,uRa;${RUI}
    void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),Rr=reflect(-V,N);float f=.05+.55*pow(clamp(1.-dot(N,V),0.,1.),4.);vec3 c=vec3(0.);
      /* ventana de seis vidrios */vec2 w=vec2(Rr.x/Rr.z,Rr.y/Rr.z)-vec2(.62,.86);w=vec2(w.x*.96+w.y*.10,w.y*.96-w.x*.10);vec2 q=w/vec2(.40,.52);float en=smoothstep(1.02,.96,max(abs(q.x),abs(q.y)));float ma=smoothstep(.035,.075,abs(q.x))*smoothstep(.03,.06,abs(abs(q.y)-.34));float ll=.55+.75*rr(vec3(q*vec2(9.,4.)+vec2(0.,uT*1.6),2.));c+=vec3(.45,.68,1.25)*en*ma*ll*(uLu*1.25+uRa*4.);
      /* la llama */vec2 l=vec2(Rr.x/Rr.z,Rr.y/Rr.z)-vec2(-.60,-.36);l.x+=.006*sin(uT*17.+l.y*9.);float y=(l.y+.105)/.36;float an=.060*pow(max(sin(clamp(y,0.,1.)*3.1416),0.),.75)*(1.-y*.55)*sqrt(max(uVe,0.));float ll2=smoothstep(an+.012,an-.012,abs(l.x))*step(0.,y)*step(y,1.);c+=(vec3(2.6,1.55,.50)*ll2+vec3(2.6,2.2,1.4)*smoothstep(an*.55+.01,an*.55-.01,abs(l.x))*step(.10,y)*step(y,.62))*uVe*1.6;c+=vec3(1.,.45,.12)*.10*exp(-dot(l,l)*26.)*uVe;
      gl_FragColor=vec4(c*(f+.42)+vec3(.35,.5,1.)*pow(clamp(1.-dot(N,V),0.,1.),5.)*.12*(uLu+uRa),1.);}`}));dom.rotation.x=PI/2;dom.position.z=-5.0;S.add(dom);
  /* hilito de humo cuando se apaga */const hu=new THREE.Mesh(new THREE.PlaneGeometry(1.7,5.2),new THREE.ShaderMaterial({uniforms:{uT:M.U.uT,uK:v(0)},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float uT,uK;${RUI}void main(){float x=(u.x-.5)*1.7+.22*sin(u.y*7.-uT*4.)*u.y+.10*sin(u.y*17.-uT*7.)*u.y;float n=rr(vec3(u.x*5.,u.y*6.-uT*3.,1.));float a=exp(-x*x/(.004+.05*u.y))*smoothstep(0.,.06,u.y)*smoothstep(uK*1.6,uK*1.6-.35,u.y)*(.4+.9*n)*(1.-u.y)*(1.-smoothstep(.55,1.,uK));gl_FragColor=vec4(vec3(.55,.62,.80)*a*.55,1.);}`}));hu.position.set(-2.45,1.0,3.3);S.add(hu);
  S.add(motas(M,{n:46,caja:[[-5,-8,3.8],[5,8,8]],r:.022,c:[.5,.65,1.0],vel:.25}));M.luz.castShadow=false;
  function una(t,destino){const w=t-T0,d=diametro(t);u.uP.value=d/2;u.uDi.value=ss(3.2,7.6,d);const ap=ss(APAGA,APAGA+.24,t);u.uVe.value=(1-ap)*(.92+.08*Math.sin(t*23)*Math.sin(t*7))*(1+.35*Math.sin(cl((t-APAGA)/.1)*PI));u.uLu.value=lerp(.30,1.05,ap);const r1=t-(FIN-.34);u.uRa.value=r1>0?Math.exp(-r1*9)*.75+(r1>.14?.5*Math.exp(-(r1-.14)*8):0):0;hu.material.uniforms.uK.value=cl((t-APAGA-.10)/1.3);
    const k=ss(0,4,w);cam.near=.5;cam.far=60;cam.fov=30;cam.up.set(.05*Math.sin(w*.8),1,0);{const me=ss(CRECE-.1,FIN,t),en=Math.pow(cl((t-37.12)/.38),2.4),D=lerp(lerp(22.5,20.5,ss(0,1.8,w)),36.5,me);cam.position.set(lerp(-3.0,1.2,k)*(1-en),lerp(-1.6,-.5,k)*(1-en),lerp(D,4.6,en));}cam.lookAt(0,-.15*(1-ss(37.1,37.4,t)),0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    M.alumbra({p:V3(0,0,20),a:V3(0,0,0),c:V3(0,0,0),abre:[.1,.2]});MARCA.pupila={a:enPantalla(V3(-d/2,0,0),cam),b:enPantalla(V3(d/2,0,0),cam),mm:d,t0:CRECE-.35};
    M.pinta(t,destino,{foco:cam.position.length()-.2,ap:9,max:14,den:0,exp:1.12,ao:0,brillo:.15,umbral:1.0,vineta:.46,sombras:[.001,.001,.004]});}
  return {una,partes:()=>1};}
