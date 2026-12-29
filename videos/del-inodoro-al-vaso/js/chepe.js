/* Don Chepe se toma el agua… y el agua hace su trabajo: tres tragos, sonrisa, la panza que ruge y a correr. Segundos del video.
   Está parado atrás de la barra viendo a la cámara. El agua del vaso inclinado se calcula en cada cuadro: siempre queda plana, como la de verdad. */
import * as THREE from 'three';
import {ENV} from './agua.js';
import {VASO,radio} from './vaso.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {MANOS,mezclaMano} from '../../../personajes/v2/manos.js';
import {Actuacion,vaiven,parpadeo} from '../../../personajes/v2/movimiento.js';
import {C,entre,llega} from './guion.js';
const V3=(...a)=>new THREE.Vector3(...a),TAU=Math.PI*2,v=(x)=>({value:x});
export const KC=4.3,ZB=5.35,PISO=-2.02;/* tamaño, dónde se para y piso */
export const TRAGO=[50.25,50.70,51.15],RUGE=52.20,UY=52.98,CORRE=53.38;
/* ---------- agua en un vaso inclinado ---------- */
export function crearLiquido(agua){const G=agua.G,NT=64,NS=10,nv=(NT+1)*(NS+1)+(NT+2)+(NT+2),P=new Float32Array(nv*3),N=new Float32Array(nv*3),S=new Float32Array(nv),I=[];
  for(let j=0;j<NS;j++)for(let i=0;i<NT;i++){const a=j*(NT+1)+i;I.push(a,a+NT+1,a+1,a+1,a+NT+1,a+NT+2);}const c1=(NT+1)*(NS+1),c2=c1+NT+2;for(let i=0;i<NT;i++){I.push(c1,c1+2+i,c1+1+i);I.push(c2,c2+1+i,c2+2+i);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('sup',new THREE.BufferAttribute(S,1));g.setIndex(I);for(let i=0;i<=NT;i++)S[c1+1+i]=1;S[c1]=1;
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,side:THREE.DoubleSide,uniforms:{uRes:G.uRes,tC:G.tC,uSolC:G.uSolC,uAmA:G.uAmA,uSol:G.uSol},vertexShader:'in float sup;out vec3 vP,vN;out float vS;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vS=sup;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'precision highp float;precision highp int;'+ENV+`in vec3 vP,vN;in float vS;out vec4 oC;uniform sampler2D tC;uniform vec2 uRes;uniform vec3 uSolC,uAmA,uSol;void main(){vec3 d=normalize(vP-cameraPosition),n=normalize(vN);if(dot(n,d)>0.)n=-n;float c=clamp(-dot(n,d),0.,1.);vec2 us=gl_FragCoord.xy/uRes;vec3 vn=(viewMatrix*vec4(n,0.)).xyz;vec2 k=us-vn.xy*vec2(uRes.y/uRes.x,1.)*(.030+.050*(1.-c));vec3 bg=textureLod(tC,clamp(k,.002,.998),1.2).rgb;
      vec3 col=bg*mix(vec3(.80,.93,1.),vec3(.52,.80,.96),1.-c)+vec3(.010,.045,.070);vec3 rf=reflect(d,n);float f=fres(c);col=mix(col,env(rf),min(f*1.4+.30*vS,.8));col+=uSolC*pow(max(dot(rf,-uSol),0.),90.)*1.6;oC=vec4(col,1.);}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;const y0=VASO.fondo+.001,H=VASO.alto-.004;
  /* incl = cuánto se inclina el vaso hacia atrás (rad); lleno 0..1 */
  return {me,poner(incl,lleno){const cs=Math.cos(incl),sn=Math.sin(incl);me.visible=lleno>.01;if(!me.visible)return;
      /* altura de mundo de un punto (x,y,z) del vaso: y·cos + z·sin (la boca se va hacia -z) */const alt=(y,z)=>y*cs+z*sn;const R=(y)=>radio(y)-.0012;
      const sup=(th,L)=>{/* hasta dónde llega el agua por la pared en el ángulo th */let a=y0,b=H;const z=Math.sin(th);if(alt(a,z*R(a))>=L)return -1;if(alt(b,z*R(b))<=L)return b;for(let i=0;i<18;i++){const m=(a+b)/2;if(alt(m,z*R(m))<L)a=m;else b=m;}return (a+b)/2;};
      const vol=(L)=>{let s=0;for(let i=0;i<24;i++){const y=sup(i/24*TAU,L);s+=Math.max(0,y-y0);}return s/24/(H-y0);};
      let a=-.4,b=.6;for(let i=0;i<16;i++){const m=(a+b)/2;if(vol(m)<lleno*.86)a=m;else b=m;}const L=(a+b)/2;let cx=0,cy=0,cz=0;const B=[];
      for(let i=0;i<=NT;i++){const th=i/NT*TAU,co=Math.cos(th),si=Math.sin(th),y=sup(th,L);let q;if(y<0){/* esta parte del fondo quedó seca: la orilla del agua corta el piso del vaso */const zc=(L-y0*cs)/(sn||1e-3),r=R(y0),lim=Math.sqrt(Math.max(r*r-zc*zc,0));q=[cl(co*r,-lim,lim),y0,zc];}else q=[co*R(y),y,si*R(y)];B.push(q);cx+=q[0];cy+=q[1];cz+=q[2];
        for(let j=0;j<=NS;j++){const u=j/NS,yy=lerp(y0,q[1],u),r=R(yy),k=(j*(NT+1)+i)*3;P[k]=y<0?q[0]:co*r;P[k+1]=yy;P[k+2]=y<0?q[2]:si*r;N[k]=co;N[k+1]=0;N[k+2]=si;}}
      const pc=(b,q)=>{P[b*3]=q[0];P[b*3+1]=q[1];P[b*3+2]=q[2];},n=(b,q)=>{N[b*3]=q[0];N[b*3+1]=q[1];N[b*3+2]=q[2];};const M=[cx/(NT+1),cy/(NT+1),cz/(NT+1)];pc(c1,M);n(c1,[0,cs,sn]);const fb=B.map(q=>[Math.abs(q[1]-y0)<1e-5?q[0]:q[0]/Math.hypot(q[0],q[2])*R(y0),y0,Math.abs(q[1]-y0)<1e-5?q[2]:q[2]/Math.hypot(q[0],q[2])*R(y0)]);let fx=0,fz=0;fb.forEach(q=>{fx+=q[0];fz+=q[2];});pc(c2,[fx/fb.length,y0,fz/fb.length]);n(c2,[0,-1,0]);for(let i=0;i<=NT;i++){pc(c1+1+i,B[i]);n(c1+1+i,[0,cs,sn]);pc(c2+1+i,fb[i]);n(c2+1+i,[0,-1,0]);}
      for(const k of ['position','normal'])g.attributes[k].needsUpdate=true;}};}

/* ---------- actuación ---------- */
const lleno=(t)=>{let k=.88;for(const a of TRAGO)k-=.293*ss(a-.02,a+.24,t);return Math.max(k,0);};
const incl=(t)=>{let k=0;TRAGO.forEach((a,i)=>{k+=[.52,.24,.24][i]*ss(a-.20,a+.12,t);});return 1.62*k*(1-ss(51.42,51.68,t));};
/* boca del vaso: en los labios mientras toma, y luego baja */
const boca=(t)=>{const b=ss(51.42,51.80,t),s=ss(49.7,50.12,t);return {k:s*(1-b),b};};
const ACT=new Actuacion([[49.5,{pecho:{incl:-.04},cab:{incl:-.10},cara:{ojos:{cierra:.0,sonrie:.4},sonrisa:.5}}],
  [50.02,{cab:{incl:-.20},cara:{ojos:{cierra:1}}}],[50.22,{cab:{incl:-.28,y:.006},cara:{cachetes:.55,inflar:.5}}],[50.42,{cara:{inflar:.15}}],[50.66,{cab:{incl:-.36,y:.010},cara:{inflar:.55}}],[50.88,{cara:{inflar:.15}}],[51.10,{cab:{incl:-.44,y:.012},cara:{inflar:.6}}],[51.32,{cara:{inflar:.1}}],
  [51.46,{cab:{incl:.04,y:0,lado:.05},pecho:{incl:.02},cara:{ojos:{cierra:0,sonrie:1},sonrisa:1,boca:.34,cachetes:.6,inflar:0,cejas:.5}}],[51.80,{cab:{lado:-.06},cara:{boca:.10}}],
  [52.20,{cab:{lado:0,incl:-.02},cara:{ojos:{sonrie:0,abre:1},sonrisa:.05,boca:0,cejas:1,cachetes:0,mira:[0,0]},pecho:{incl:.03}}],[52.52,{cab:{incl:.30},cara:{mira:[0,-.95],ojos:{abre:.7}},pecho:{incl:.10}}],
  [52.92,{cab:{incl:-.06,lado:.10},cara:{mira:[0,0],ojos:{abre:1},boca:.16,trompa:.95,ancho:-.7,sonrisa:-.35,cejas:1,ladeo:.4},pecho:{incl:-.05},hombros:[.8,.8]}],
  [53.22,{cab:{lado:-.12,giro:.35},pecho:{incl:.06,lado:.10,giro:.30},cara:{mira:[.7,0],boca:.10,trompa:.8}}],[53.34,{pecho:{lado:-.20,giro:.6},cab:{giro:.6}}]]);
/* → lo que pide chepe.aplicar y dónde va el vaso */
export function actuaChepe(t){const e=ACT.en(t),{k,b}=boca(t),f=incl(t),tr=ss(RUGE,RUGE+.08,t)*(1-ss(RUGE+.62,RUGE+.80,t)),sa=tr*Math.sin(t*92),go=TRAGO.reduce((s,a)=>s+Math.exp(-(((t-a-.10)/.085)**2)),0),fu=t>CORRE?((t-CORRE)/.20)**2:0,pre=entre(CORRE-.20,CORRE-.04,CORRE,CORRE+.06,t),
    x=.10-.10*pre+6.2*fu+.016*sa,y=PISO-.05*go*.6+.010*Math.abs(sa)+.05*Math.abs(Math.sin((t-UY)*21))*ss(UY,UY+.1,t);
  /* el vaso: boca del vaso en los labios al tomar; después lo baja a la barra */
  const lab=V3(x,1.735+PISO+2.02+.02*k,ZB+.80),eje=V3(0,Math.cos(f),-Math.sin(f)),en=lab.clone().add(V3(0,-.012,.0)).addScaledVector(eje,-VASO.alto).add(V3(0,Math.sin(f)*VASO.rt*.72,Math.cos(f)*VASO.rt*.80)),aba=V3(x-.40,.92+.02*Math.sin(t*3),ZB+1.02),pv=aba.clone().lerp(en,k);pv.x+=.012*sa;pv.y+=.010*sa;
  const of=V3(-.235,.225,-.225),c=Math.cos(f),s=Math.sin(f),w=V3(pv.x+of.x,pv.y+of.y*c+of.z*s,pv.z-of.y*s+of.z*c);
  const pan=ss(52.36,52.56,t),uy=ss(UY-.04,UY+.10,t);
  const D={p:[.3,.1,.8],codo:[.95,-.55,.05],d:[-.10,.10*c+s,c-.1*s],n:[-1,-.04,.12],dedos:mezclaMano(MANOS.suave,MANOS.agarrar,.72),mundo:{w:1,p:w.toArray()}};
  /* la otra mano: colgada, luego sobre la panza */
  const vi=.02*Math.sin(t*5),I={p:[lerp(.34+vi,-.05,pan),lerp(-.72,-.66+.02*sa,pan),lerp(.42,.72,pan)],codo:[1.0,-.35,lerp(-.4,.15,pan)],d:[lerp(-.10,-1,pan),lerp(-.6,-.12,pan),lerp(1,.25,pan)],n:[lerp(-1,0,pan),lerp(0,.05,pan),lerp(-.2,-1,pan)],dedos:mezclaMano(MANOS.suave,MANOS.abierta,.5*pan)};
  e.pos=[x,ZB,y];e.yaw=.04*Math.sin(t*1.3)+.55*ss(CORRE-.04,CORRE+.10,t);e.manoD=D;e.manoI=I;const q=e.cara;q.ojos.cierra=Math.max(q.ojos.cierra,t>51.7&&t<52.1?parpadeo(t,2.7):0);e.pecho.lado+=.035*sa;e.cab.lado+=.025*sa;
  return {e,vaso:pv.toArray(),incl:f,lleno:lleno(t),ver:t<CORRE+.62};}
/* el vaso vacío que se queda bailando en la barra */
export function vasoSolo(t){const u=t-CORRE;if(u<0)return null;const x0=-.30,ca=Math.min(u/.16,1),y=lerp(.92,.42,ca*ca),w=Math.max(u-.16,0),a=.42*Math.exp(-w*2.6),g=w*(16+9*w)+1,R=VASO.rb;return {p:[x0+.10*(1-Math.exp(-u*6))-R*Math.cos(g)*(1-Math.cos(a))*0,y+Math.sin(a)*R,ZB+1.02],rot:[a*Math.sin(g),0,-a*Math.cos(g)],yaw:g*.35};}
/* polvo de la carrera */
export function crearPolvo(){const n=44,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,3),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 vN,vV;void main(){vec4 p=instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vec4 q=modelViewMatrix*p;vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 vN,vV;void main(){float c=max(dot(vN,vV),0.);float l=.5+.5*vN.y;vec3 k=mix(vec3(.62,.50,.38),vec3(1.05,.97,.86),l);float n=.5+.5*sin(vN.x*9.+vN.y*6.)*sin(vN.y*10.-vN.x*7.);float a=smoothstep(.12,1.,c);gl_FragColor=vec4(k,.46*a*a*mix(.55,1.,n));}'}),n),o=new THREE.Object3D();m.frustumCulled=false;m.castShadow=false;return {m,poner(t){const u=t-CORRE;m.visible=u>0&&u<.75;if(!m.visible)return;for(let i=0;i<n;i++){const a=azar(i*3.3),b=azar(i*5.9),c=azar(i*7.1),d=.10*a,w=u-d,k=1-Math.exp(-Math.max(w,0)*6);if(w<=0){o.position.set(0,-9,0);o.scale.setScalar(.001);}else{o.position.set(-.10+1.45*a*(.35+.65*k),.50+.50*b*b+.34*k*c,ZB+.45+.6*c);o.scale.setScalar((.05+.10*b*c+.05*a)*ss(0,.10,w)*(1-ss(.26,.62,w)));}o.rotation.set(i,i*2,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);}m.instanceMatrix.needsUpdate=true;}};}
export function camChepe(t){const u=t-C.chepe,em=ss(0,4,u),tr=ss(RUGE,RUGE+.06,t)*Math.exp(-Math.max(t-RUGE-.35,0)*8),sa=.022*tr*Math.sin(t*81),de=ss(CORRE+.06,CORRE+.44,t),z=lerp(lerp(11.35,10.75,em),8.45,de);return [.10-.05*u*.4+sa-.30*de,lerp(1.42,1.00,de)+sa*.7,z,lerp(.0,-.24,de)+sa,lerp(1.50,.66,de)+sa,ZB+.4*de,34,z-ZB-.75,20];}
