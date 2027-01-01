/* El aire de la fiesta: humito que deja ver cada rayo de color que sale de la bola de espejos (con las sombras de los que bailan) y se tiñe con los cohetes. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {V3,v} from './luces.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vUv;'+fs,depthTest:false,depthWrite:false,toneMapped:false});
const RT=(w,h)=>new THREE.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
const Q=new FullScreenQuad(),pasa=(r,m,t)=>{Q.material=m;r.setRenderTarget(t);Q.render(r);};
export function crearHaz(r,W,H,{pasos=20}={}){const w2=Math.ceil(W/2),h2=Math.ceil(H/2),A=RT(w2,h2),B=RT(w2,h2),C=RT(W,H);
  const u={tD:v(null),tS:v(null),tC:v(null),uSM:v(new THREE.Matrix4()),uIP:v(new THREE.Matrix4()),uCW:v(new THREE.Matrix4()),uCam:v(V3()),uL:v(1),uLP:v(V3()),uDen:v(.1),uT:v(0),uAm:v(V3()),uN:v(.05),uF:v(300)};
  const mA=mat(u,`
#define PASOS ${pasos}
    uniform sampler2D tD,tC;uniform highp sampler2DShadow tS;uniform mat4 uSM,uIP,uCW;uniform vec3 uCam,uLP,uAm;uniform float uDen,uT,uL;const vec3 B0=vec3(-1.9,-.3,-2.2),B1=vec3(1.9,2.9,3.6);
    float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){float z=texture2D(tD,vUv).x;vec4 q=uIP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=(uCW*vec4(q.xyz/q.w,1.)).xyz,d=p-uCam;float L=length(d);d/=L;vec3 a=(B0-uCam)/d,b=(B1-uCam)/d,mi=min(a,b),ma=max(a,b);float t0=max(max(mi.x,max(mi.y,mi.z)),0.),t1=min(min(ma.x,min(ma.y,ma.z)),L);vec3 s=vec3(0.);
      float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(t1>t0){float dt=(t1-t0)/float(PASOS);for(int i=0;i<PASOS;i++){vec3 x=uCam+d*(t0+(float(i)+ph)*dt);vec4 c=uSM*vec4(x,1.);if(c.w<=0.)continue;c.xyz/=c.w;if(c.x>.005&&c.x<.995&&c.y>.005&&c.y<.995){float R=length(x-uLP);vec3 l=texture2D(tC,c.xy).rgb;if(dot(l,l)>.0004)s+=l*texture(tS,vec3(c.xy,c.z-.0008))*(.45+1.05*rr(x*3.4-vec3(.25,-.10,.15)*uT))/max(R,.34);}}s*=dt*uDen*uL;s+=uAm*(t1-t0);}
      gl_FragColor=vec4(s,1.);}`);
  const mB=mat({tI:v(A.texture),tD:u.tD,uP:v(new THREE.Vector2(1/w2,1/h2)),uN:u.uN,uF:u.uF},`uniform sampler2D tI,tD;uniform vec2 uP;uniform float uN,uF;float dz(vec2 u){float q=texture2D(tD,u).x;return uN*uF/(uF-q*(uF-uN));}void main(){float z=dz(vUv);vec3 s=vec3(0.);float w=0.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=vec2(float(i),float(j))*1.3;float g=exp(-dot(o,o)/5.)*exp(-abs(dz(vUv+o*uP)-z)*6./z);s+=texture2D(tI,vUv+o*uP).rgb*g;w+=g;}gl_FragColor=vec4(s/max(w,1e-4),1.);}`);
  const mC=mat({tA:v(null),tI:v(B.texture)},'uniform sampler2D tA,tI;void main(){gl_FragColor=vec4(texture2D(tA,vUv).rgb+texture2D(tI,vUv).rgb,1.);}');
  return (col,dep,cam,luz,o)=>{u.tD.value=dep;u.tS.value=luz.shadow.map.depthTexture;u.tC.value=luz.map;u.uSM.value.copy(luz.shadow.matrix);u.uIP.value.copy(cam.projectionMatrixInverse);u.uCW.value.copy(cam.matrixWorld);cam.getWorldPosition(u.uCam.value);u.uN.value=cam.near;u.uF.value=cam.far;u.uLP.value.copy(luz.position);u.uL.value=luz.intensity;u.uDen.value=o.den;u.uT.value=o.t;u.uAm.value.copy(o.am);pasa(r,mA,A);pasa(r,mB,B);mC.uniforms.tA.value=col;pasa(r,mC,C);return C.texture;};}
