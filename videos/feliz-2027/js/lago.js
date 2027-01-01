/* El lago de noche: cielo con humo que se pinta del color de los cohetes, volcanes, pueblo con sus luces, agua que lo refleja todo, muelle de madera y guirnaldas de focos.
   Medido en videos reales (ver personajes/estudio/APRENDIDO.md): el reflejo en el agua sale 1.17 veces más ancho, 0.82 de brillante y casi sin correrse de lugar. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {lerp,azar} from '../../../personajes/v2/sdf.js';
import {AGUA} from './guion.js';
const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x}),PI=Math.PI,TAU=PI*2;
export const CIELO=1;/* capa de lo que se refleja en el agua */
export const NE=9;/* cuántos cohetes alumbran a la vez el cielo */
export const RUIDO=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return .54*n1(p)+.29*n1(p*2.13+7.1)+.17*n1(p*4.31+3.7);}`;

export function crearCielo(){
  const u={uT:v(0),uE:v(Array.from({length:NE},()=>new THREE.Vector4())),uC:v(Array.from({length:NE},()=>new THREE.Vector4())),uO:v(V3())};
  const m=new THREE.Mesh(new THREE.SphereGeometry(200,48,32),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,toneMapped:false,
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vD;uniform float uT;uniform vec4 uE[${NE}],uC[${NE}];uniform vec3 uO;${RUIDO}
    /* cerros: silueta según hacia dónde se mira (a = de lado a lado) */
    float cono(float a,float c,float w,float h){float x=abs(a-c)/w;return h*max(0.,1.-pow(x,.82)*.98-.10*x);}
    void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),y=d.y;
      vec3 c=mix(vec3(.0105,.0150,.0420),vec3(.0016,.0030,.0130),smoothstep(-.02,.62,y));c+=vec3(.014,.019,.050)*exp(-max(y,0.)*5.5)+vec3(.040,.020,.022)*exp(-max(y,0.)*15.);/* resplandor del pueblo */
      /* estrellas */
      {vec2 q=vec2(a*92.,asin(clamp(y,-1.,1.))*92.),i=floor(q);float r=h1(i+3.7);if(r>.935){vec2 f=fract(q)-.5-.34*(vec2(h1(i+1.3),h1(i+8.1))-.5);float t=.72+.28*sin(uT*(3.+6.*h1(i+4.4))+r*400.);c+=vec3(.80,.88,1.)*(r-.935)*9.*t*smoothstep(.115,.0,length(f))*smoothstep(.02,.16,y);}}
      /* nubes delgadas */
      float nb=smoothstep(.50,.86,fb(vec2(a*3.2+uT*.006,y*9.)+2.))*smoothstep(.02,.12,y)*smoothstep(.75,.30,y);c=mix(c,vec3(.020,.022,.046),nb*.65);
      /* humo y resplandor de cada cohete */
      vec3 luz=vec3(0.);for(int k=0;k<${NE};k++)luz+=uC[k].rgb;
      for(int k=0;k<${NE};k++){if(uE[k].w<=0.)continue;vec3 b=uE[k].xyz-uO;float L=length(b);b/=L;vec3 q=(d-b)*L;float R=uE[k].w,ed=uC[k].w,l=length(q);
        c+=uC[k].rgb*(.030*exp(-l*l/(R*R*.55))+.010*exp(-l/(R*1.15)));
        float cre=R*(.34+.30*(1.-exp(-ed*1.1)));vec2 p=vec2(q.x-.55*ed,q.y+.10*ed);float g=exp(-dot(p,p)/(cre*cre));if(g>.02&&ed>.05){float f=fb(p/R*3.1+float(k)*5.3+vec2(-.05,.04)*uT);float den=smoothstep(.30,.74,f*.72+g*.42)*g*smoothstep(.05,.45,ed)*smoothstep(5.2,1.6,ed);
          c=mix(c,vec3(.016,.016,.026)+uC[k].rgb*.125*(.45+.75*f)+luz*.016,den*.72);}}
      /* volcanes y cerros, cada vez más cerca y más oscuros */
      float h3=max(cono(a,-.20,.34,.150),cono(a,.27,.40,.118))+.0035*fb(vec2(a*26.,1.)),h2=.026+.030*fb(vec2(a*5.5+9.,2.))+.004*fb(vec2(a*48.,5.)),h1b=.008+.014*fb(vec2(a*13.+3.,8.))+.003*n1(vec2(a*150.,4.));
      float s3=smoothstep(.0018,-.0018,y-h3),s2=smoothstep(.0014,-.0014,y-h2),s1=smoothstep(.0012,-.0012,y-h1b);
      float fi=smoothstep(-.020,-.001,y-h3)*s3;c=mix(c,vec3(.0042,.0058,.0165)+luz*(.0045+.022*fi)+vec3(.006,.008,.020)*fi+vec3(.012,.007,.007)*exp(-max(y,0.)*30.),s3);c=mix(c,vec3(.0050,.0070,.0175)+luz*.0045,s2);c=mix(c,vec3(.0026,.0036,.0080)+luz*.0020,s1);
      gl_FragColor=vec4(c,1.);}`}));
  m.frustumCulled=false;m.renderOrder=20;m.layers.enable(CIELO);return {m,u};}

/* ---------- luces del pueblo, al otro lado del lago ---------- */
export function crearPueblo(){
  const N=420,P=[],C=[],T=[];let s=1;const q=()=>azar(s++*1.37+5.1);
  for(let i=0;i<N;i++){const g=q()<.72?[-9,8,6,-22,1.5][Math.floor(q()*5)]+(q()+q()-1)*7.5:(q()-.5)*64,sub=Math.pow(q(),2.6);P.push(g,AGUA+.35+sub*4.6*(.35+.65*Math.exp(-Math.pow((g+4)/16,2))),-60-sub*6-q()*2);const k=q(),c=new THREE.Color(k<.70?'#ffb45c':k<.88?'#fff0cf':k<.94?'#ff6f5c':'#7fd4ff');const b=(.45+1.5*Math.pow(q(),2.2));C.push(c.r*b,c.g*b,c.b*b);T.push(.50+.75*q()*b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('tam',new THREE.Float32BufferAttribute(T,1));
  const u={uPx:v(1),uT:v(0)};const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,
    vertexShader:'attribute vec3 color;attribute float tam;varying vec3 vC;uniform float uPx,uT;void main(){vC=color*(.90+.10*sin(uT*3.+position.x*40.));vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=max(1.6,tam*.20*uPx*projectionMatrix[1][1]/-p.z);}',
    fragmentShader:'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*(2.6*smoothstep(.42,.10,r)+.30*pow(max(0.,1.-r),2.)),1.);}'}));
  m.frustumCulled=false;m.renderOrder=22;m.layers.enable(CIELO);return {m,u};}

/* ---------- el agua ---------- */
export function crearAgua(r,W,H){
  const RT=new THREE.WebGLRenderTarget(Math.round(W/2),Math.round(H/2),{type:THREE.HalfFloatType}),c=new THREE.PerspectiveCamera(),x=V3(),y=V3(),z=V3(),p=V3(),B=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);c.layers.set(CIELO);
  const u={tR:v(RT.texture),uM:v(new THREE.Matrix4()),uT:v(0),uLuz:v(V3()),uDir:v(V3(0,1,-1)),uCal:v(new THREE.Vector4())};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(150,70,1,1),new THREE.ShaderMaterial({uniforms:u,toneMapped:false,vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vW;uniform sampler2D tR;uniform mat4 uM;uniform float uT;uniform vec3 uLuz,uDir;${RUIDO}
    vec2 ola(vec2 p,float f){vec2 s=vec2(0.);s+=vec2(.42,.90)*.034*cos(dot(p,vec2(.42,.90))*2.3+uT*1.25);s+=vec2(-.61,.79)*.030*cos(dot(p,vec2(-.61,.79))*3.7-uT*1.6+1.);s+=vec2(.93,.36)*.022*cos(dot(p,vec2(.93,.36))*6.1+uT*2.1+2.)*f;
      float a=n1(p*vec2(3.1,7.3)+vec2(uT*.55,-uT*.35)),b=n1(p*vec2(6.3,13.)-vec2(uT*.45,uT*.75)+9.);s+=(vec2(a,b)-.5)*.115*f;return s;}
    void main(){vec3 d=vW-cameraPosition;float L=length(d);d/=L;float f=1./(1.+L*.055);vec2 s=ola(vW.xz,f);vec4 q=uM*vec4(vW,1.);vec2 uv=q.xy/q.w;float co=clamp(-d.y+.02,0.,1.),F=.03+.97*pow(1.-co,5.);
      vec3 c=vec3(0.);float w=0.;float al=.030+.030*f;for(int i=-4;i<=4;i++){float k=float(i)/4.,g=exp(-k*k*2.2);vec2 o=vec2(s.x*.17+(h1(gl_FragCoord.xy*.37+float(i))-.5)*.006,s.y*.60*co*4.+k*al+s.y*.14);c+=max(texture2D(tR,uv+o).rgb,0.)*g;w+=g;}c/=w;
      /* lomito de la ola que mira hacia el cohete */vec3 n=normalize(vec3(-s.x*3.,1.,-s.y*3.)),h=normalize(normalize(uDir)-d);float e=pow(max(dot(n,h),0.),180.);
      gl_FragColor=vec4(vec3(.0016,.0042,.0100)+uLuz*.0016+c*F*.82*1.25+uLuz*e*.030*f,1.);}`}));
  m.rotation.x=-PI/2;m.position.set(0,AGUA,-31);m.frustumCulled=false;m.renderOrder=15;
  /* lo que se refleja, visto desde abajo del agua */
  function toma(S,cam){cam.updateMatrixWorld();cam.matrixWorld.extractBasis(x,y,z);p.setFromMatrixPosition(cam.matrixWorld);c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.updateProjectionMatrix();c.matrixAutoUpdate=false;c.matrix.makeBasis(V3(-x.x,x.y,-x.z),V3(y.x,-y.y,y.z),V3(z.x,-z.y,z.z));c.matrix.setPosition(p.x,2*AGUA-p.y,p.z);c.matrixWorldNeedsUpdate=true;c.updateMatrixWorld(true);c.matrixWorldInverse.copy(c.matrixWorld).invert();
    u.uM.value.copy(B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);r.setRenderTarget(RT);r.clear();r.render(S,c);}
  return {m,u,toma,cam:c,alto:RT.height};}

/* ---------- el muelle ---------- */
const MADERA=(mat,{vetas=1}={})=>{mat.onBeforeCompile=(s)=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMa;varying float vTa;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 mw=modelMatrix*instanceMatrix*vec4(position,1.);vTa=floor(instanceMatrix[3].z*6.6+40.)+floor(instanceMatrix[3].x*3.);\n#else\nvec4 mw=modelMatrix*vec4(position,1.);vTa=floor(modelMatrix[3].x*3.1+modelMatrix[3].z*7.3);\n#endif\nvMa=mw.xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMa;varying float vTa;'+RUIDO).replace('#include <color_fragment>',`#include <color_fragment>
      vec2 qm=${vetas?'vec2(vMa.x*1.1+vTa*3.7,vMa.z*26.+vMa.y*26.)':'vec2(vMa.y*1.2+vTa*3.7,atan(vMa.x,vMa.z)*9.)'};float ve=n1(qm*vec2(1.6,1.)+vec2(0.,1.6*n1(vec2(qm.x*1.3,vTa))*2.)),ve2=n1(qm*vec2(5.,4.)),nu=smoothstep(.10,.0,length(vec2(fract(qm.x*.9)-.5,(fract(vMa.z*6.6+.5)-.5)*.55)-vec2(.2*sin(vTa),.02)));
      diffuseColor.rgb*=mix(.58,1.14,ve*.72+ve2*.28)*(.80+.34*h1(vec2(vTa,2.)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.36,.30,.26),nu*.8);float gRu=ve2;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.22*(gRu-.5),.16,1.);');};return mat;};
export function crearMuelle(){
  const g=new THREE.Group(),tabla=MADERA(new THREE.MeshPhysicalMaterial({color:'#a8774c',roughness:.50,clearcoat:.20,clearcoatRoughness:.42})),poste=MADERA(new THREE.MeshPhysicalMaterial({color:'#7d5a3c',roughness:.72}),{vetas:0});
  const n=33,ge=new RoundedBoxGeometry(2.56,.045,.142,2,.010),t=new THREE.InstancedMesh(ge,tabla,n),M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion();
  for(let i=0;i<n;i++){E.set((azar(i*3.1)-.5)*.010,(azar(i*1.7)-.5)*.006,(azar(i*2.3)-.5)*.004);M.compose(V3((azar(i*5.3)-.5)*.05,-.0235+(azar(i)-.5)*.004,-1.06+i*.150),Q.setFromEuler(E),V3(1,1,1));t.setMatrixAt(i,M);}t.castShadow=t.receiveShadow=true;g.add(t);
  /* clavos */
  {const c=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0065,.0065,.004,10),new THREE.MeshStandardMaterial({color:'#4a4f58',metalness:.8,roughness:.45}),n*4);let k=0;for(let i=0;i<n;i++)for(const x of [-1.16,-1.13,1.13,1.16]){M.makeTranslation(x,.0005,-1.06+i*.150+(x*100%2?.03:-.03));c.setMatrixAt(k++,M);}c.receiveShadow=true;g.add(c);}
  const palo=(x,z,a,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.92,r,a+1.2,22,1),poste);m.position.set(x,a/2-.6,z);m.castShadow=m.receiveShadow=true;g.add(m);const tapa=new THREE.Mesh(new THREE.SphereGeometry(r*.93,22,10,0,TAU,0,PI/2),poste);tapa.scale.y=.35;tapa.position.set(x,a,z);g.add(tapa);return m;};
  for(const s of [1,-1]){palo(s*1.06,-.98,1.98,.040);palo(s*1.33,1.0,.46,.068);palo(s*1.33,-1.02,.40,.068);palo(s*1.33,3.0,.46,.068);}
  return {g,tabla};}

/* ---------- guirnaldas de focos ---------- */
export function crearGuirnaldas(){
  const g=new THREE.Group(),F=[],cab=new THREE.MeshStandardMaterial({color:'#16151c',roughness:.8});
  const tira=(a,b,baja,n)=>{const P=[];for(let i=0;i<=40;i++){const k=i/40;P.push(V3(lerp(a[0],b[0],k),lerp(a[1],b[1],k)-baja*4*k*(1-k),lerp(a[2],b[2],k)));}const c=new THREE.CatmullRomCurve3(P);const m=new THREE.Mesh(new THREE.TubeGeometry(c,60,.0055,6),cab);m.layers.enable(CIELO);g.add(m);for(let i=0;i<n;i++)F.push(c.getPointAt((i+.5)/n));};
  tira([-1.06,1.95,-.98],[1.06,1.95,-.98],.20,11);tira([-1.06,1.95,-.98],[-1.75,2.75,3.4],.26,20);tira([1.06,1.95,-.98],[1.75,2.75,3.4],.26,20);
  const n=F.length,CO=['#ffc46b','#ff8f5a','#ffd98a','#ff7f9f','#8fe0ff','#ffc46b','#b9ff9a'],A=new Float32Array(n*3),S=new Float32Array(n);F.forEach((_,i)=>{const c=new THREE.Color(CO[(i*3)%7]);A.set([c.r,c.g,c.b],i*3);S[i]=azar(i*7.7);});
  const u={uT:v(0),uK:v(1),uG:v(0)};const geo=new THREE.SphereGeometry(.0235,18,14);geo.scale(1,1.22,1);geo.setAttribute('aC',new THREE.InstancedBufferAttribute(A,3));geo.setAttribute('aS',new THREE.InstancedBufferAttribute(S,1));
  const f=new THREE.InstancedMesh(geo,new THREE.ShaderMaterial({uniforms:u,toneMapped:false,vertexShader:'attribute vec3 aC;attribute float aS;varying vec3 vC,vN,vV;varying float vS;void main(){vC=aC;vS=aS;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(position);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'varying vec3 vC,vN,vV;varying float vS;uniform float uT,uK,uG;void main(){float n=max(dot(normalize(vN),normalize(vV)),0.);/* se prenden por turnos al golpe de la música */float p=.62+.38*cos(6.2832*(uG*.5+floor(vS*3.)/3.));vec3 c=mix(vC,vec3(1.,.93,.80),.55*n*n);gl_FragColor=vec4(c*(1.3+4.4*pow(n,1.6))*p*uK,1.);}'}),n);
  const M=new THREE.Matrix4(),so=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0125,.0145,.030,12),cab,n);F.forEach((p,i)=>{M.makeTranslation(p.x,p.y-.046,p.z);f.setMatrixAt(i,M);M.makeTranslation(p.x,p.y-.012,p.z);so.setMatrixAt(i,M);});for(const m of [f,so]){m.frustumCulled=false;m.layers.enable(CIELO);g.add(m);}
  return {g,u,F};}
