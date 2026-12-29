/* El agua de la taza cuando se jala la palanca: un disco que gira, se hunde en el centro y arrastra espuma en espiral.
   Va en la capa «despues»: lee la porcelana que ya está dibujada y la ve doblada a través del agua. */
import * as THREE from 'three';
import {ENV} from './agua.js';
const v=(x)=>({value:x});
export function crearRemolino(agua,{rx=.089,rz=.120}={}){const P=[],I=[],NR=44,NA=96;for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,r=j/NR;P.push(Math.cos(a)*r,0,Math.sin(a)*r);}for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;I.push(a,a+NA+1,a+1,a+1,a+NA+1,a+NA+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const G=agua.G,u={uT:G.uT,uRes:G.uRes,tC:G.tC,tD:G.tD,tR:G.tR,uSolC:G.uSolC,uAmA:G.uAmA,uSol:G.uSol,uE:v(new THREE.Vector2(rx,rz)),uK:v(0),uGi:v(0),uSu:v(.8),uBa:v(0),uOn:v(0),uOt:v(0)};
  const AL='float hon(vec2 p,out float an){float r=length(p);an=atan(p.y,p.x);float f=exp(-r*r/.055)*.060+exp(-r*r/.30)*.018;return -f*uK+uK*.0035*sin(an*2.+r*15.-uGi*2.)*smoothstep(.02,.35,r)*(1.-.4*r)+(.00060*sin(dot(p,vec2(9.,5.))+uT*3.6)+.00052*sin(dot(p,vec2(-6.,10.5))-uT*4.1)+.00040*sin(dot(p,vec2(4.,-15.))+uT*4.9)+.00030*sin(dot(p,vec2(17.,8.))-uT*5.6)+.00026*sin(dot(p,vec2(-14.,-12.))+uT*6.4))*(1.-.5*r)+uOn*.0021*sin(r*30.-uOt*20.)*exp(-r*1.3);}';
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,side:THREE.DoubleSide,uniforms:u,
    vertexShader:`uniform float uT,uK,uGi,uBa,uOn,uOt;uniform vec2 uE;out vec2 vQ;out vec3 vP;${AL}void main(){float a;vQ=position.xz;vec4 w=modelMatrix*vec4(position.x*uE.x*(1.-uBa*2.2),hon(position.xz,a)-uBa,position.z*uE.y*(1.-uBa*2.2),1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;precision highp int;precision highp sampler3D;${ENV}
      in vec2 vQ;in vec3 vP;out vec4 oC;uniform sampler2D tC;uniform sampler3D tR;uniform vec2 uRes,uE;uniform vec3 uSolC,uAmA,uSol;uniform float uT,uK,uGi,uSu,uBa,uOn,uOt;${AL}
      void main(){float a,b,e=.012;float h=hon(vQ,a),hx=hon(vQ+vec2(e,0.),b),hz=hon(vQ+vec2(0.,e),b);vec3 n=normalize(vec3(-(hx-h)/(e*uE.x),1.,-(hz-h)/(e*uE.y))),d=normalize(vP-cameraPosition);float c=max(-dot(n,d),0.),r=length(vQ);vec2 us=gl_FragCoord.xy/uRes;
        vec3 bg=textureLod(tC,clamp(us+n.xz*vec2(-.030,.030)*vec2(uRes.y/uRes.x,1.),.003,.997),1.).rgb;float hondo=mix(.62,1.,1.-r*r);vec3 ag=mix(vec3(.62,.88,.95),vec3(.44,.225,.060),uSu),te=vec3(.44,.245,.075)*(uAmA*.6+uSolC*.20);vec3 col=mix(bg*mix(vec3(1.),ag,hondo),te,uSu*.62*hondo);
        /* espuma en espiral: se estira porque el centro gira más rápido */
        float gi=a+uGi*(.55+.9*exp(-r*r*5.))+r*5.5,f=textureLod(tR,vec3(cos(gi)*r*.55,sin(gi)*r*.55,uT*.05),0.).x,s=.5+.5*sin(gi*3.+f*5.),t=textureLod(tR,vec3(gi*.3183099,r*2.6,.4),0.).x;/* 1/π: dos vueltas justas del ruido, sin costura */float es=smoothstep(.60,.86,s*.62+t*.50)*uK*smoothstep(1.02,.80,r)*smoothstep(.05,.22,r)+smoothstep(.93,1.,r)*.55;col=mix(col,mix(vec3(1.),vec3(.90,.76,.52),uSu)*(uAmA*.85+uSolC*.16),clamp(es,0.,1.)*.82);
        col*=1.-.88*uK*smoothstep(.20,.03,r);vec3 rf=reflect(d,n);float fr=fres(c);col=mix(col,min(env(vec3(rf.x,abs(rf.y),rf.z)),vec3(2.2)),min(fr*1.6,.8));float br=max(dot(rf,-uSol),0.);col+=uSolC*(pow(br,900.)*2.6+pow(br,90.)*.085)+min(max(env(rf)-2.2,0.)*.006,vec3(.055,.050,.040));oC=vec4(col,1.);}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;return {me,u};}
