/* Lo que anda en el aire: la lluvia que la ráfaga mete por la ventana abierta (en el instante congelado se ven las gotas redondas, como canicas de vidrio),
   las gotitas de cera que saltan de la vela y la onda del ruido que cruza el cuarto a 343 metros por segundo. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x});
export function crearSalpique({n=260,PUM=5.6}={}){const g=new THREE.InstancedBufferGeometry(),s=new THREE.IcosahedronGeometry(1,3);g.index=s.index;g.setAttribute('position',s.attributes.position);g.setAttribute('normal',s.attributes.normal);const NC=9,N=n+NC,P=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),D=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('aP',P);g.setAttribute('aD',D);g.instanceCount=N;
  const u={uLR:v(new THREE.Color()),uAm:v(new THREE.Color()),uV:v(V3()),uVC:v(new THREE.Color()),uB:v(0)};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute vec4 aP,aD;varying vec3 vN,vV,vW;varying float vC,vE;void main(){float r=aP.w,L=length(aD.xyz);vec3 d=L>1e-6?aD.xyz/L:vec3(0.,-1.,0.);vec3 e1=normalize(cross(d,vec3(.3,.2,1.))),e2=cross(d,e1);float es=max(L*.5,r);vec3 p=aP.xyz+(e1*position.x+e2*position.z)*r+d*position.y*es;vN=normalize(e1*normal.x+e2*normal.z+d*normal.y*r/es);vW=p;vV=normalize(cameraPosition-p);vC=aD.w;vE=min(1.,r*1.6/es);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 vN,vV,vW;varying float vC,vE;uniform vec3 uLR,uAm,uV,uVC;uniform float uB;void main(){vec3 n=normalize(vN),e=normalize(vV);float f=pow(1.-max(dot(n,e),0.),2.5);
      /* agua: orilla brillante, centro transparente, y una luna de luz del lado contrario al rayo (la luz atraviesa la gota) */vec3 l=normalize(vec3(-.92,.15,.37));vec3 tr=refract(-e,n,.75);float at=pow(max(dot(-tr,-l),0.),3.),br=pow(max(dot(reflect(-e,n),l),0.),60.);vec3 q=uV-vW;float dv=length(q);q/=dv;float bv=pow(max(dot(reflect(-e,n),q),0.),40.);
      vec3 c=uAm*(.5+2.6*f)+uLR*uB*(.10+.9*f+1.6*at+7.*br)+uVC/(dv*dv+.05)*(bv*3.+.12*f);float a=clamp(.16+.75*f+br+at*.5,0.,1.);
      if(vC>.5){/* cera */c=vec3(.95,.86,.68)*(uVC/(dv*dv+.02)*(.35+.5*max(dot(n,q),0.))+uLR*uB*.5*max(dot(n,l),0.)+uAm*.8);a=1.;}gl_FragColor=vec4(c,a*vE);}`}));m.frustumCulled=false;
  const R=[];for(let i=0;i<n;i++)R.push({p:V3(-1.98,lerp(1.0,2.10,azar(i*1.3)),lerp(.06,.62,azar(i*2.7))),v:V3(lerp(1.6,5.2,Math.pow(azar(i*3.9),1.4)),lerp(-.9,1.5,azar(i*5.1)),lerp(-1.7,.9,azar(i*6.3))),L:lerp(.42,.72,azar(i*7.7)),f:azar(i*8.9),r:lerp(.0016,.0056,Math.pow(azar(i*9.7),2.4))});
  const C=[];for(let i=0;i<NC;i++)C.push({v:V3(lerp(-.9,1.1,azar(i*3.1+50)),lerp(.9,2.0,azar(i*4.7+50)),lerp(-.8,1.0,azar(i*5.9+50))),t:.20+.10*azar(i*2.3+50),r:lerp(.0030,.0062,azar(i*7.3+50))});
  /* dv: segundos de la noche que dura abierta la cámara · fu: fuerza de la ráfaga · velaEn: dónde estaba la vela */
  return {m,poner(t,dv,fu,o){const p=P.array,d=D.array;let i=0;for(const g of R){const s=(t*1.0+g.f*g.L+20)%g.L,on=ss(.75,1.25,fu*(.75+.5*g.f))*(t>PUM+.16?1:0);const x=g.p.x+g.v.x*s,y=g.p.y+g.v.y*s-4.9*s*s,z=g.p.z+g.v.z*s;const vy=g.v.y-9.8*s;p.set([x,y,z,y>.004?g.r*on:0],i*4);d.set([g.v.x*dv,vy*dv,g.v.z*dv,0],i*4);i++;}
      for(const c of C){const s=t-PUM-c.t;const a=o.velaEn(PUM+c.t);const y=a.y+.17+c.v.y*s-4.9*s*s;p.set([a.x+c.v.x*s,y,a.z+c.v.z*s,s>0&&y>0?c.r:0],i*4);d.set([c.v.x*dv,(c.v.y-9.8*s)*dv,c.v.z*dv,1],i*4);i++;}
      P.needsUpdate=D.needsUpdate=true;u.uLR.value.copy(o.LR);u.uB.value=o.b;u.uAm.value.copy(o.am);u.uV.value.copy(o.vela);u.uVC.value.copy(o.LV);}};}

/* la onda del ruido: una esfera que crece a la velocidad del sonido; por donde va pasando dobla un poquito la imagen */
export function crearOnda(r,w,h){const A=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false}),u={tA:v(null),tD:v(null),uIP:v(new THREE.Matrix4()),uCW:v(new THREE.Matrix4()),uVP:v(new THREE.Matrix4()),uO:v(V3()),uR:v(0),uK:v(1)};
  const q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:`varying vec2 vUv;uniform sampler2D tA,tD;uniform mat4 uIP,uCW,uVP;uniform vec3 uO;uniform float uR,uK;
    vec3 P(vec2 s){float z=texture2D(tD,s).x;vec4 q=uIP*vec4(s*2.-1.,z*2.-1.,1.);return (uCW*vec4(q.xyz/q.w,1.)).xyz;}
    float on(float d){return exp(-d*d/.0040)-.55*exp(-(d+.13)*(d+.13)/.0060)+.30*exp(-(d+.27)*(d+.27)/.0080);}
    void main(){vec3 p=P(vUv),e=p-uO;float d=length(e)-uR;float a=on(d)*uK;vec4 s0=uVP*vec4(p,1.),s1=uVP*vec4(p+normalize(e)*.075*a,1.);vec2 o=(s1.xy/s1.w-s0.xy/s0.w)*.5;
      /* también se ve en el aire: el borde de la esfera frente a lo que hay atrás */vec3 c=(uCW*vec4(0.,0.,0.,1.)).xyz,ra=normalize(p-c);float L=length(p-c),b=dot(uO-c,ra);float dm=length(uO-c-ra*b);float ai=(b>0.&&b<L)?on((dm-uR)*1.3)*.6*uK:0.;vec4 s2=uVP*vec4(uO,1.);vec2 di=vUv-(s2.xy/s2.w*.5+.5);o+=normalize(di+1e-5)*ai*.012;
      vec3 k=vec3(texture2D(tA,vUv+o*1.10).r,texture2D(tA,vUv+o).g,texture2D(tA,vUv+o*.90).b);k*=1.+.55*max(a,0.)+.30*max(ai,0.);k+=vec3(.05,.075,.12)*(max(a,0.)*.7+max(ai,0.)*.45);gl_FragColor=vec4(k,1.);}`}));
  return {pinta(col,dep,cam,o,R,k){u.tA.value=col;u.tD.value=dep;u.uIP.value.copy(cam.projectionMatrixInverse);u.uCW.value.copy(cam.matrixWorld);u.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.uO.value.copy(o);u.uR.value=R;u.uK.value=k;r.setRenderTarget(A);q.render(r);return A.texture;}};}
