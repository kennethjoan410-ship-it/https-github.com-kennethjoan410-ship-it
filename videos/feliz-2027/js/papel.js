/* El confeti. El chat está hecho de 1,450 cuadritos: cuando la bola da el golpe se desprenden en ola, se dan vuelta (atrás son de papel metálico) y se vuelven el confeti de la fiesta.
   También salen los del cañón y los que siguen cayendo. Todo con fórmula: salen rápido, el aire los frena, caen bailando y se quedan en el muelle. */
import * as THREE from 'three';
import {azar} from '../../../personajes/v2/sdf.js';
import {FIESTA,PUNTOS,U,V3,v} from './luces.js';
import {PUM,ROMPE,BOLA} from './guion.js';
import {REAC} from './chat.js';
const NX=29,NY=50;
const COL=['#ff3b57','#ffc22e','#22d37a','#27b8ff','#ff5fc0','#8b6bff','#ffe9b8','#ff7a2e'].map(h=>new THREE.Color(h));
/* plano: {c: centro del chat en el mundo, alto: metros que mide el cuadro ahí} */
export function crearPapel(tex,plano){
  const S=plano.alto/48,A=[],B=[],C=[];const q=(i,k)=>azar(i*1.913+k*7.77+.5);let n=0;
  const pon=(a,b,c)=>{A.push(...a);B.push(q(n,1),q(n,2),q(n,3),q(n,4));C.push(c.r,c.g,c.b);n++;};
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)pon([i-1,j-1,0,0],0,COL[Math.floor(q(n,9)*8)]);
  const px=(REAC[0]/1080-.5)*plano.alto*9/16,py=(.5-REAC[1]/1920)*plano.alto;for(let i=0;i<190;i++)pon([px,py,2,0],0,COL[Math.floor(q(n,9)*8)]);
  for(let i=0;i<620;i++)pon([0,0,1,0],0,COL[Math.floor(q(n,9)*8)]);
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,-.5,.5,0,.5,.5,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);g.setAttribute('aA',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('aB',new THREE.InstancedBufferAttribute(new Float32Array(B),4));g.setAttribute('aC',new THREE.InstancedBufferAttribute(new Float32Array(C),3));g.instanceCount=n;
  const u={uT:v(0),tX:v(tex),uO:v(plano.c.clone()),uS:v(S),uB:v(V3()),uNo:v(1),uKL:v(V3(-.45,.62,.64).normalize()),uKC:v(V3(1,.82,.62)),uCa:v(V3()),uLuz:v(1),uHay:v(1),...{uFD:U.uFD,uFC:U.uFC,uGi:U.uGi}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,toneMapped:false,
    vertexShader:`attribute vec4 aA,aB;attribute vec3 aC;uniform float uT,uS;uniform vec3 uO,uB;varying vec3 vW,vN,vC;varying vec2 vU,vQ;varying float vS,vK;
    mat3 gira(float a,float b,float c){float ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);return mat3(cb,0.,-sb,0.,1.,0.,sb,0.,cb)*mat3(1.,0.,0.,0.,ca,sa,0.,-sa,ca)*mat3(cc,sc,0.,-sc,cc,0.,0.,0.,1.);}
    void main(){vC=aC;vQ=uv;vK=aA.z;vU=(aA.xy+uv)/vec2(27.,48.);vec3 p0,v0;float s,tau=.20+.16*aB.w,vt=.62+.42*aB.z,esc=1.,pi=0.,ya=0.,ro=0.,gol=0.;
      if(aA.z<.5){/* cuadrito del chat */p0=uO+vec3((aA.x-13.)*uS,(aA.y-23.5)*uS,0.);vec2 d=p0.xy-uB.xy;float l=length(d);s=uT-${(ROMPE-.015).toFixed(3)}-l*.205-aB.x*.045;/* el golpe: todo el chat se raja a la vez, aunque cada pedacito salga después */gol=smoothstep(-.012,.045,uT-${ROMPE.toFixed(3)});vec2 di=d/max(l,.05);v0=vec3(di*(1.6+4.2*aB.y*aB.y),2.2+8.5*aB.z*aB.z)+vec3(0.,1.5+2.2*aB.x,0.);v0.y=max(v0.y,-.25+.9*aB.w);}
      else if(aA.z>1.5){/* cañón */p0=uO+vec3(aA.xy,.012);s=uT-${PUM.toFixed(3)}-aB.x*.05;float a=aB.y*6.2832,r=sqrt(aB.z);v0=vec3(cos(a)*r*5.2+.6,sin(a)*r*5.4+4.2,1.2+6.5*aB.w*aB.w);tau=.16+.14*aB.x;vt=.80+.35*aB.w;}
      else {/* los que siguen cayendo */float T=(3.75)/vt,a=uT-${(ROMPE-.25).toFixed(3)}-aB.x*T;float c=floor(a/T);s=mod(a,T);float h=fract(aB.y*7.13+c*.618);p0=vec3((h-.5)*5.0,3.55,-1.7+5.5*fract(aB.z*5.7+c*.37));/* adelante caen por los lados, para no tapar las caras */if(p0.z>.75){float sg=h<.5?-1.:1.,q=abs(h-.5)*2.;p0.x=sg*mix(.50+.10*(p0.z-.75),1.9,q);}v0=vec3(0.);if(a<0.)s=-1.;s+=.35;}
      float vivo=step(0.,s);if(aA.z>.5&&s<0.){gl_Position=vec4(2.,2.,2.,1.);return;}s=max(s,0.);
      /* cuándo toca el muelle */float sl=(p0.y+(v0.y+vt)*tau-.007)/vt,sf=min(s,sl),e=1.-exp(-sf/tau);vec3 p=p0+v0*tau*e-vec3(0.,vt,0.)*(sf-tau*e);float ba=smoothstep(.05,.8,sf)*smoothstep(0.,.3,sl-sf+.12);
      p.x+=(.085*sin(sf*(4.+3.*aB.x)+aB.y*6.3)+.05*sin(sf*7.7+aB.z*6.3))*smoothstep(.05,.9,sf);p.z+=.07*sin(sf*(3.4+2.5*aB.y)+aB.w*6.3)*smoothstep(.05,.9,sf);
      float en=smoothstep(0.,.10,sf);pi=(sf*(7.+11.*aB.y)+1.1*sin(sf*5.+aB.z*6.))*en;ya=(sf*(3.+7.*aB.x)*(aB.w>.5?1.:-1.))*en;ro=(aB.z-.5)*4.*sf*en;
      if(s>=sl){float enc=step(abs(p.x),1.28);p.y=enc>.5?.0055+.004*aB.w:-9.;pi=-1.5708+.12*(aB.x-.5);ro=aB.y*6.28;ya=0.;}
      if(aA.z<.5){float qu=gol*(1.-smoothstep(0.,.10,s));p.z+=.055*aB.y*qu;pi+=(aB.x-.5)*.30*qu;ya+=(aB.w-.5)*.30*qu;}esc=aA.z<.5?mix(1.004-.075*gol,.56,smoothstep(0.,.28,s)):.56*(.85+.5*aB.y);if(aA.z>1.5)esc*=smoothstep(0.,.05,s);mat3 R=gira(pi,ya,ro);float lar=aA.z>.5?mix(1.,1.9,step(.55,aB.w)):1.;vec3 q=R*(vec3(position.x,position.y*lar,0.)*uS*esc);/* dobladito */vec3 w=p+q;vW=w;vN=R*vec3(0.,0.,1.);vS=s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(vivo<.5&&aA.z>.5)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform sampler2D tX;uniform vec3 uB,uKL,uKC,uCa;uniform float uNo,uLuz,uHay;varying vec3 vW,vN,vC;varying vec2 vU,vQ;varying float vS,vK;${FIESTA}${PUNTOS}
    void main(){vec3 V=normalize(uCa-vW),N=normalize(vN);bool fr=gl_FrontFacing;if(!fr)N=-N;vec3 L=vW-uB;float d=length(L);vec3 pu=puntos(L/d)*max(dot(N,-L/d),0.)*min(1.6/d,2.4)*uHay;
      if(vK<.5&&fr){vec3 t=texture2D(tX,vU).rgb;vec3 a=t*.86*uNo+t*pu*1.5+pu*.05;/* ya suelto, lo alumbra la fiesta */t=mix(t,vC,smoothstep(.04,.34,vS)*.86);vec3 b=t*(.26+uKC*max(dot(N,uKL),0.)*1.1+uFC*max(dot(N,uFD),0.)*.9+pu*1.6)+.04;gl_FragColor=vec4(mix(a,b,smoothstep(0.,.35,vS))*uLuz,1.);return;}
      vec3 c=vC,R=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 F=mix(c*.92+.05,vec3(1.),pow(1.-nv,5.));vec3 o=F*fiesta(R)*1.05+c*(.085+uKC*max(dot(N,uKL),0.)*.42+uFC*max(dot(N,uFD),0.)*.40+uFC*max(-dot(N,uFD),0.)*.16+pu*1.1);gl_FragColor=vec4(o*uLuz,1.);}`}));
  m.frustumCulled=false;return {m,u};}
