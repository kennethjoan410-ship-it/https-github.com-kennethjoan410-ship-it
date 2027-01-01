/* La estrellita de Lupe: brasa, chispas que salen volando y el rastro de luz que queda al moverla (como en las fotos de larga exposición). */
import * as THREE from 'three';
import {azar} from '../../../personajes/v2/sdf.js';
import {ROMPE} from './guion.js';
import {v} from './luces.js';
const N=170,M=26,TAU=Math.PI*2;
export function crearEstrellita(){const T=N+M+1,a=new Float32Array(T*4),b=new Float32Array(T*4),c=new Float32Array(T*3),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const A=new THREE.InstancedBufferAttribute(a,4),B=new THREE.InstancedBufferAttribute(b,4),C=new THREE.InstancedBufferAttribute(c,3);g.setAttribute('aA',A);g.setAttribute('aB',B);g.setAttribute('aC',C);g.instanceCount=T;
  const u={uAs:v(9/16)};const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:'attribute vec4 aA,aB;attribute vec3 aC;uniform float uAs;varying vec3 vC;varying vec2 vQ;varying float vL;void main(){vec4 A=projectionMatrix*viewMatrix*vec4(aA.xyz,1.),B=projectionMatrix*viewMatrix*vec4(aB.xyz,1.);if(aB.w<=.002||A.w<.05||B.w<.05){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 pa=A.xy/A.w*vec2(uAs,1.),pb=B.xy/B.w*vec2(uAs,1.),d=pa-pb;float L=length(d);d=L>1e-6?d/L:vec2(0.,1.);float w=aA.w*projectionMatrix[1][1]/A.w;vec2 p=mix(pb-d*w,pa+d*w,position.y)+vec2(-d.y,d.x)*position.x*w;vL=L/w;vQ=vec2(position.x,mix(-1.,vL+1.,position.y));vC=aC*aB.w;gl_Position=vec4(p/vec2(uAs,1.),A.z/A.w,1.);}',
    fragmentShader:'varying vec3 vC;varying vec2 vQ;varying float vL;void main(){float y=vQ.y<0.?vQ.y:max(vQ.y-vL,0.),r=length(vec2(vQ.x,y));float g=exp(-r*r*5.5)*smoothstep(1.,.75,r);gl_FragColor=vec4(vC*g,1.);}'}));m.frustumCulled=false;m.renderOrder=26;
  const pon=(i,p,q,w,l,r,gg,bb)=>{a[i*4]=p[0];a[i*4+1]=p[1];a[i*4+2]=p[2];a[i*4+3]=w;b[i*4]=q[0];b[i*4+1]=q[1];b[i*4+2]=q[2];b[i*4+3]=l;c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=bb;};
  /* punta(t): dónde está la punta en cualquier instante */
  function poner(t,punta,k=1){const V=.36;
    for(let i=0;i<N;i++){const of=azar(i*1.37)*V,n=Math.floor((t-of)/V),tb=n*V+of,s=t-tb,r=(j)=>azar(i*3.17+n*7.31+j*1.9);if(tb<ROMPE-.3||k<=0){pon(i,[0,0,0],[0,0,0],.01,0,1,1,1);continue;}const o=punta(tb),vi=V*(.35+.65*r(5));if(s>vi){pon(i,[0,0,0],[0,0,0],.01,0,1,1,1);continue;}
      const z=1-2*r(1),f=r(2)*TAU,q=Math.sqrt(1-z*z),v0=1.1+2.3*r(3)*r(3),ta=.075,P=(x)=>{const e=1-Math.exp(-x/ta);return [o.x+Math.cos(f)*q*v0*ta*e*1.6,o.y+z*v0*ta*e*1.6-1.6*x*x,o.z+Math.sin(f)*q*v0*ta*e*1.6];};const h=s/vi;pon(i,P(s),P(Math.max(0,s-.022)),.0042*(1.1-.5*h),(1-h)*(1-h)*9*k,1,.80-.25*h,.45-.3*h);}
    /* rastro */for(let i=0;i<M;i++){const t1=t-i/60,t2=t-(i+1)/60,h=i/M;if(t2<ROMPE-.3||k<=0){pon(N+i,[0,0,0],[0,0,0],.01,0,1,1,1);continue;}const p=i?punta(t1):punta(t),q2=punta(t2);pon(N+i,[p.x,p.y,p.z],[q2.x,q2.y,q2.z],.0105*(1-.72*h),Math.pow(1-h,2.2)*2.5*k,1,.66-.18*h,.26-.14*h);}
    const p=punta(t),fl=.86+.14*Math.sin(t*71)+.10*Math.sin(t*113);pon(N+M,[p.x,p.y,p.z],[p.x,p.y+.0005,p.z],.052,5.2*fl*k,1,.80,.48);A.needsUpdate=B.needsUpdate=C.needsUpdate=true;return fl;}
  return {m,u,poner};}
