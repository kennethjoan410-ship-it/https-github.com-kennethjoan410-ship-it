/* Los cohetes. Cada chispa se calcula con una fórmula (sale rápido, el aire la frena y cae), así se puede dibujar cualquier instante suelto.
   Medido en videos reales: llegan a la mitad de su tamaño en 0.13 a 0.33 s, el brillo mayor es a los 0.3–0.5 s y duran de 1.2 a 2.5 s; los dorados que cuelgan, más. */
import * as THREE from 'three';
import {azar,ss} from '../../../personajes/v2/sdf.js';
import {COHETES,GRAN,DUR} from './guion.js';
import {CIELO,NE} from './lago.js';
const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x}),TAU=Math.PI*2;
const SUBE=1.15;/* lo que tarda en subir */
/* puntos del dibujo de un número: se pinta con la letra de los videos y se escogen lugares bien repartidos */
function puntosDe(txt,n,alto){const c=document.createElement('canvas'),W=900,H=300;c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.font='800 300px Marca';x.textAlign='center';x.textBaseline='alphabetic';const m=x.measureText(txt);x.fillStyle='#fff';x.fillText(txt,W/2,258);
  const d=x.getImageData(0,0,W,H).data,dentro=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&d[((b|0)*W+(a|0))*4+3]>128;
  /* borde del número: ahí van las chispas, para que se lea bien */const B=[];for(let b=0;b<H;b+=2)for(let a=0;a<W;a+=2)if(dentro(a,b)&&(!dentro(a-5,b)||!dentro(a+5,b)||!dentro(a,b-5)||!dentro(a,b+5)))B.push([a,b]);const D=[];for(let b=0;b<H;b+=4)for(let a=0;a<W;a+=4)if(dentro(a,b))D.push([a,b]);
  /* reparte: siempre el más lejano de los ya escogidos */const reparte=(L,k,s)=>{const o=[],q=new Float32Array(L.length).fill(1e9);let i=Math.floor(azar(s)*L.length);for(let j=0;j<k;j++){o.push(L[i]);let mj=-1,mv=-1;for(let e=0;e<L.length;e++){const z=(L[e][0]-L[i][0])**2+(L[e][1]-L[i][1])**2;if(z<q[e])q[e]=z;if(q[e]>mv){mv=q[e];mj=e;}}i=mj;}return o;};
  const esc=alto/215;return [...reparte(B,Math.round(n*.74),3).map(p=>[...p,1]),...reparte(D,Math.round(n*.26),8).map(p=>[...p,.55])].map(([a,b,f])=>[(a-W/2)*esc,(150-b)*esc,f,a]);}

export const LETRERO={t:GRAN,en:[0,11.35,-40],alto:3.55};
export function crearCohetes(){
  const D=[],B=[],P=[],Q=[],C=[],E=[];let sem=1;const q=()=>azar(sem++*1.731+2.3),co=(h)=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
  const pon=(d,b,p,qq,c,e)=>{D.push(...d);B.push(...b);P.push(...p);Q.push(...qq);C.push(...c);E.push(...e);};
  const LISTA=COHETES.map(b=>({...b,R:b.R*.74}));
  for(const b of LISTA){const p=[...b.en,b.t],[c1,c2]=b.c.map(co),R=b.R;let L=[],seg=3,paso=.045,tau=.26,vida=1.75,cae=1.15;
    const esfera=(n,f=1,j=.10)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+b.t*7,k=f*(1+j*(q()-.5)*2);L.push([Math.cos(a)*r*k,y*k,Math.sin(a)*r*k]);}};
    if(b.tipo===0){esfera(150);esfera(46,.50,.2);}
    if(b.tipo===1){esfera(118,1,.24);seg=11;paso=.085;tau=.60;vida=2.6;cae=1.9;}
    if(b.tipo===2){esfera(140,1,.14);vida=1.35;}
    if(b.tipo===3){const n=V3(.35,.80,.5).normalize(),u=V3(1,0,0).cross(n).normalize(),w=n.clone().cross(u);for(let i=0;i<86;i++){const a=i/86*TAU;L.push([(u.x*Math.cos(a)+w.x*Math.sin(a))*1.12,(u.y*Math.cos(a)+w.y*Math.sin(a))*1.12,(u.z*Math.cos(a)+w.z*Math.sin(a))*1.12]);}esfera(70,.52,.1);}
    if(b.tipo===4){for(let i=0;i<124;i++){const a=i/124*TAU,x=16*Math.sin(a)**3,y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a),f=i%4===3?.60:1;L.push([x/15*f,(y+1.5)/15*f,(q()-.5)*.08]);}vida=1.15;cae=.45;tau=.22;}if(b.vida)vida=b.vida;
    L.forEach((d,i)=>{const r=q();for(let k=0;k<seg;k++)pon([...d,r],[0,k,paso,seg],p,[R,tau*(.9+.2*r),vida*(.84+.32*r),cae],b.tipo===3&&i>=86?c2:c1,b.tipo===3&&i>=86?c2:c2);
      /* chispitas que truenan al final */if(b.tipo===2&&i%2===0)for(let k=0;k<5;k++)pon([...d,q()],[2,k,.05,vida*(.62+.42*r)],p,[R,tau*(.9+.2*r),.20,cae],co('#fff3d0'),co('#ffd27a'));});
    /* la subida */for(let k=0;k<9;k++)pon([(azar(b.t*3)-.5)*3,0,0,q()],[1,k,.045,9],p,[R,tau,SUBE,cae],co('#ffcf8a'),co('#ffb060'));}
  /* el 2027 del cielo */
  {const c=LETRERO.en,pt=puntosDe('2027',640,LETRERO.alto);for(const [x,y,f] of pt){const r=q(),dt=(x/LETRERO.alto*.16+.30)*.9;for(let k=0;k<3;k++)pon([x,y,(q()-.5)*.25,r],[3,k,.05,3],[c[0],c[1],c[2],LETRERO.t+dt*.35],[1,.17,DUR-GRAN+3,.085],co(f<1?'#ffb13b':'#ffd98a'),co(r<.22?'#ffffff':r<.5?'#ffc452':'#ffe2a0'));}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const at=(n,L,k)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(L),k));at('aD',D,4);at('aB',B,4);at('aP',P,4);at('aQ',Q,4);at('aC',C,3);at('aE',E,3);g.instanceCount=D.length/4;
  const u={uT:v(0),uAs:v(9/16),uPx:v(1920),uK:v(1)};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:`attribute vec4 aD,aB,aP,aQ;attribute vec3 aC,aE;uniform float uT,uAs,uPx;varying vec3 vC;varying vec2 vQ;varying float vL;
    float h(float n){return fract(sin(n*12.9898+78.233)*43758.5453);}
    vec3 chispa(float s){float e=1.-exp(-s/aQ.y);return aP.xyz+aD.xyz*aQ.x*e+vec3(.30,0.,0.)*max(s-.2,0.)-vec3(0.,aQ.w,0.)*(s-aQ.y*e);}
    vec3 sube(float s){float k=clamp(s/aQ.z,0.,1.);float e=1.-pow(1.-k,1.9);return mix(vec3(aP.x+aD.x,-.4,aP.z),aP.xyz,vec3(k*k*.4+k*.6,e,k))+vec3(.10*sin(s*9.+aD.w*6.),0.,0.)*(1.-k);}
    void main(){float ti=aB.x,s0=uT-aP.w,s=s0-aB.y*aB.z,l=0.,an=.055;vec3 a,b;vec3 c=aC;
      if(ti<.5){/* chispa normal */a=chispa(max(s,0.));b=chispa(max(s-aB.z,0.));float k=s0/aQ.z;l=step(0.,s)*step(k,1.);float ap=1.-smoothstep(.55,1.,k);ap*=k>.55?.55+.9*step(.45,h(floor(uT*24.)+aD.w*91.)):1.;l*=ap*pow(1.-aB.y/aB.w,1.5)*mix(3.4,1.9,smoothstep(0.,.5,s0));c=mix(vec3(1.,.96,.88),aC,smoothstep(.02,.22,s0));c=mix(c,aE,smoothstep(.40,.85,k));if(aB.w>8.)an=.046;}
      else if(ti<1.5){/* la que sube */float q=s0+aQ.z-aB.y*aB.z;a=sube(max(q,0.));b=sube(max(q-aB.z,0.));l=step(0.,q)*step(s0,0.)*pow(1.-aB.y/aB.w,1.4)*(aB.y<.5?2.6:.85)*(.7+.6*h(floor(uT*30.)+aB.y));an=aB.y<.5?.060:.040;}
      else if(ti<2.5){/* chispita que truena */float q=s0-aB.w;vec3 o=chispa(aB.w);float r=aD.w*90.+aB.y*13.;vec3 d=normalize(vec3(h(r),h(r+1.),h(r+2.))-.5)*(.30+.42*h(r+3.));float e=1.-exp(-max(q,0.)/.05);a=o+d*e;b=o+d*e*.55;l=step(0.,q)*step(q,aQ.z)*(1.-q/aQ.z)*3.6;an=.032;}
      else {/* el 2027: llega, se queda y titila */a=chispa(max(s,0.));b=chispa(max(s-aB.z,0.));float k=smoothstep(0.,.55,s0);l=step(0.,s)*pow(1.-aB.y/aB.w,1.5)*mix(3.2,1.,k);float ti2=.60+.40*sin(uT*(7.+9.*aD.w)+aD.w*50.);l*=mix(1.,ti2*2.5,k);c=mix(vec3(1.,.97,.9),aC,smoothstep(.0,.3,s0));c=mix(c,aE,k*.8);an=.076;if(aB.y>.5&&s0>.9)l=0.;}
      vec4 A=projectionMatrix*viewMatrix*vec4(a,1.),Bb=projectionMatrix*viewMatrix*vec4(b,1.);if(l<=.002||A.w<.1||Bb.w<.1){gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);vQ=vec2(0.);vL=1.;return;}
      vec2 pa=A.xy/A.w*vec2(uAs,1.),pb=Bb.xy/Bb.w*vec2(uAs,1.),d=pa-pb;float L=length(d);d=L>1e-6?d/L:vec2(0.,1.);float w=max(an*projectionMatrix[1][1]/A.w,2.2/uPx)*2.1;
      vec2 p=mix(pb-d*w,pa+d*w,position.y)+vec2(-d.y,d.x)*position.x*w;vL=L/w;vQ=vec2(position.x,mix(-1.,vL+1.,position.y));vC=c*l;gl_Position=vec4(p/vec2(uAs,1.),A.z/A.w,1.);}`,
    fragmentShader:'varying vec3 vC;varying vec2 vQ;varying float vL;uniform float uK;void main(){float y=vQ.y<0.?vQ.y:max(vQ.y-vL,0.),r=length(vec2(vQ.x,y));float g=smoothstep(.52,.12,r)+.16*pow(max(0.,1.-r),2.);gl_FragColor=vec4((vC+vec3(.5)*max(vC.r,max(vC.g,vC.b))*smoothstep(.30,.05,r)*.5)*g*uK,1.);}'}));
  m.frustumCulled=false;m.renderOrder=24;m.layers.enable(CIELO);
  /* cuánto alumbra cada uno */
  const LU=[...LISTA.map(b=>({p:V3(...b.en),t:b.t,R:b.R,c:co(b.c[0]),c2:co(b.c[1]),k:b.tipo===1?.85:1,la:b.tipo===1?1.3:.55})),{p:V3(...LETRERO.en),t:GRAN+.05,R:5.2,c:co('#ffc86a'),c2:co('#ffd98a'),k:1.05,la:1.0,queda:.30}];
  const brillo=(b,t)=>{const s=t-b.t;if(s<0)return 0;return b.k*(1-Math.exp(-s/.045))*(.72*Math.exp(-s/(b.la*.55))+.34*Math.exp(-s/(b.la*1.6))+(b.queda||0));};
  const color=(b,t,o)=>{const k=ss(.5,1.3,t-b.t);return o.setRGB(b.c[0]+(b.c2[0]-b.c[0])*k,b.c[1]+(b.c2[1]-b.c[1])*k,b.c[2]+(b.c2[2]-b.c[2])*k,THREE.LinearSRGBColorSpace);};
  const k1=new THREE.Color();
  /* llena lo que necesita el cielo y devuelve el color y la dirección de la luz que cae sobre todos */
  function luz(t,cielo,col,dir){const A=LU.map(b=>[b,brillo(b,t),t-b.t]).filter(x=>x[2]>=0&&x[2]<5.2).sort((a,b)=>(b[1]+(b[2]<4?.02:0))-(a[1]+(a[2]<4?.02:0))).slice(0,NE);col.setRGB(0,0,0);dir.set(0,0,0);let W=0;
    for(let i=0;i<NE;i++){const x=A[i];if(!x){cielo.uE.value[i].set(0,0,0,0);cielo.uC.value[i].set(0,0,0,0);continue;}const [b,l,ed]=x;color(b,t,k1);cielo.uE.value[i].set(b.p.x,b.p.y,b.p.z,b.R);cielo.uC.value[i].set(k1.r*l,k1.g*l,k1.b*l,ed);col.r+=k1.r*l;col.g+=k1.g*l;col.b+=k1.b*l;dir.addScaledVector(b.p,l+1e-4);W+=l+1e-4;}
    if(W>0)dir.multiplyScalar(1/W);else dir.set(0,14,-40);return col;}
  return {m,u,luz,LU};}
