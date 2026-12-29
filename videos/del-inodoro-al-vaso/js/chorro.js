/* El agua que cae: chorros que se doblan, tiemblan y dejan ver lo de atrás, y las gotas que saltan al caer.
   Van en la capa «despues» del agua (leen la imagen que ya tiene las peceras). Todo sale del tiempo t. */
import * as THREE from 'three';
import {ENV} from './agua.js';
import {azar} from '../../../personajes/v2/sdf.js';
const V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x});
const CAB='precision highp float;precision highp int;precision highp sampler3D;\n';
const RU3='float ru(vec3 p){return textureLod(tR,p,0.).x-.5;}';

/* o: {de:[x,y,z], a:[x,y,z], sale:[vx,vy,vz] dirección con la que sale (para el arco), r: radio, sucia: 0 a 1, tinte}
   El arco es una caída de verdad: x avanza parejo y y cae cada vez más rápido. */
export function crearChorro(agua,o){const NS=o.pasos??56,NA=22,P=[],I=[];for(let j=0;j<=NS;j++)for(let i=0;i<=NA;i++)P.push(i/NA,j/NS,0);for(let j=0;j<NS;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;I.push(a,c,b,b,c,d);}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setIndex(I);const G=agua.G;
  const u={uT:G.uT,uRes:G.uRes,tC:G.tC,tD:G.tD,tR:G.tR,uSolC:G.uSolC,uAmA:G.uAmA,uSol:G.uSol,uNf:G.uNf,uFf:G.uFf,uDe:v(V3(...o.de)),uA_:v(V3(...o.a)),uAr:v(o.arco??0),uR:v(o.r??.03),uApl:v(o.aplasta??1),uSu:v(o.sucia??0),uTin:v(V3(...(o.tinte??[.70,.90,1.]))),uVe:v(o.vel??1.5),uSe:v(o.semilla??1),uIni:v(-99),uFin:v(1e4),uEsp:v(o.espuma??.35),uCl:v(o.claro??0)};
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,side:THREE.DoubleSide,uniforms:u,
    vertexShader:`precision highp sampler3D;uniform sampler3D tR;uniform vec3 uDe,uA_;uniform float uT,uAr,uR,uVe,uSe,uIni,uFin,uApl;out vec3 vP;out float vS,vAn;out float vVi;${RU3}
      vec3 cam(float s){vec3 q=mix(uDe,uA_,s);q.y=uDe.y+(uA_.y-uDe.y)*(s*s*(1.-uAr*.35)+s*uAr*.35)+uAr*s*(1.-s)*.55*length(uA_.xz-uDe.xz);return q;}
      vec3 pun(float s,float a){vec3 c=cam(s),t=normalize(cam(s+.01)-cam(s-.01)),e1=normalize(cross(t,abs(t.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.))),e2=cross(t,e1);float L=length(uA_-uDe),y=s*L,q=y-uVe*uT*(1.+.6*s);
        /* se adelgaza al caer y se le corren bultitos hacia abajo */
        float r=uR*mix(1.12,.80,s)*(1.+.42*ru(vec3(cos(a)*.16+uSe,q*1.7,sin(a)*.16))*smoothstep(0.,.25,s)*1.3+.30*ru(vec3(cos(a)*.33,q*4.1,sin(a)*.33+uSe))*smoothstep(.05,.4,s));
        float pu=smoothstep(uIni,uIni+.02,uT-s*L/uVe)*(1.-smoothstep(uFin,uFin+.02,uT-s*L/uVe));vec2 o=vec2(ru(vec3(uSe*2.,q*.6,.3)),ru(vec3(.7,q*.6,uSe)))*uR*.9*s;return c+(e1*(cos(a)*r*uApl+o.x)+e2*(sin(a)*r/uApl+o.y))*pu;}
      void main(){float a=position.x*6.2831853,s=position.y;vP=pun(s,a);vS=s;vAn=a;vVi=smoothstep(uIni,uIni+.02,uT-s*length(uA_-uDe)/uVe);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader:CAB+ENV+`in vec3 vP;in float vS,vAn,vVi;out vec4 oC;uniform sampler2D tC,tD;uniform sampler3D tR;uniform vec3 uSolC,uAmA,uSol,uTin,uDe,uA_;uniform vec2 uRes;uniform float uT,uSu,uVe,uR,uSe,uEsp,uCl;${RU3}
      void main(){if(vVi<.5)discard;vec3 d=normalize(vP-cameraPosition),n=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,d)>0.)n=-n;float L=length(uA_-uDe),q=vS*L-uVe*uT*(1.+.6*vS);
        n=normalize(n+vec3(ru(vec3(vAn*.25,q*7.,.2)),ru(vec3(.5,q*8.,vAn*.25)),ru(vec3(vAn*.3+.4,q*6.,.8)))*.55);float c=max(-dot(n,d),0.);vec2 u=gl_FragCoord.xy/uRes;
        vec3 vn=(viewMatrix*vec4(n,0.)).xyz;vec2 k=u-vn.xy*.055*vec2(uRes.y/uRes.x,1.)*(.4+.6*(1.-c));vec3 bg=textureLod(tC,clamp(k,.003,.997),1.1).rgb;
        float g=pow(c,.7);vec3 su=vec3(.46,.29,.125)*(uAmA*.62+uSolC*.24),col=mix(bg*mix(vec3(1.),uTin,g),su,uSu*mix(.35,.93,g));
        col=mix(col,vec3(.70,.90,.98)*(uAmA*.80+uSolC*.13),uCl*(.16+.26*g));col*=mix(1.,.50+.50*smoothstep(.05,.70,c),uCl);/* agua clara y cerca: que no se coma lo oscuro de la pared */
        vec3 rf=reflect(d,n);float f=fres(c);col=mix(col,env(rf),min(f*1.1,.9)*mix(1.,.6,uSu));col*=mix(.72,1.,smoothstep(0.,.35,c));col+=uSolC*pow(max(dot(rf,-uSol),0.),50.)*1.6*mix(1.,.4,uSu);
        /* hebras blancas de aire que bajan con el agua */
        float h=smoothstep(.10,.30,ru(vec3(cos(vAn)*.45+uSe,q*1.25,sin(vAn)*.45)))*uEsp*smoothstep(.05,.7,vS);col=mix(col,mix(vec3(1.),vec3(.88,.74,.52),uSu)*(uAmA*.7+uSolC*.16),h);
        col+=uCl*vec3(.92,.98,1.)*(smoothstep(.80,.985,dot(n,normalize(vec3(-.50,.22,.84))))*.75+smoothstep(.90,.995,dot(n,normalize(vec3(.62,.05,.78))))*.40);/* brillos que tiemblan a los lados */
        oC=vec4(mix(textureLod(tC,u,0.).rgb,col,smoothstep(.02,.16,c)),1.);}`});
  const me=new THREE.Mesh(ge,m);me.frustumCulled=false;return {me,u};}

/* ---------- gotas que saltan ----------
   o: {en:[x,y,z] dónde cae el chorro, n, fuerza (m/s), radio:[a,b], sucia, piso (altura donde mueren), dura (segundos de cada salto)} */
export function crearGotas(agua,o){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const n=o.n??60,A=[],B=[];for(let i=0;i<n;i++){const s=i+(o.semilla??0)*131;A.push(azar(s*3.1+.3),azar(s*5.7+.9),azar(s*7.3+.1),azar(s*2.9+.6));B.push(azar(s*4.3+.8),azar(s*8.1+.2));}
  g.setAttribute('aA',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('aB',new THREE.InstancedBufferAttribute(new Float32Array(B),2));g.instanceCount=n;const G=agua.G;
  const u={uT:G.uT,uRes:G.uRes,tC:G.tC,tD:G.tD,uSolC:G.uSolC,uAmA:G.uAmA,uSol:G.uSol,uEn:v(V3(...o.en)),uRa:v(new THREE.Vector2(...(o.radio??[.002,.008]))),uFu:v(o.fuerza??.8),uDu:v(o.dura??.42),uSu:v(o.sucia??0),uIni:v(-99),uUna:v(o.una??0),uAb:v(o.abre??1)};
  const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,uniforms:u,
    vertexShader:`in vec4 aA;in vec2 aB;uniform vec3 uEn;uniform vec2 uRa;uniform float uT,uFu,uDu,uIni,uUna,uAb;out vec2 vU;out vec3 vR,vA,vF,vW;
      void main(){float D=uDu*(.6+.8*aB.x),q=(uT-uIni)/D+(uUna>.5?0.:aA.w*7.),vu=floor(q),t=fract(q)*D;if(uUna>.5){vu=0.;t=(uT-uIni)*(.75+.5*aB.x);}float an=6.2832*fract(aA.x+vu*.618),el=mix(.55,1.35,fract(aA.y+vu*.371)),ve=uFu*(.45+.75*fract(aA.z+vu*.217));
        vec3 w=vec3(cos(an)*cos(el)*uAb,sin(el),sin(an)*cos(el)*uAb)*ve,c=uEn+vec3(cos(an),0.,sin(an))*.02+w*t-vec3(0.,4.9*t*t,0.);float e=aB.y,r=mix(uRa.x,uRa.y,e*e*e)*smoothstep(0.,.03,t)*step(uIni,uT)*step(uEn.y-.012,c.y)*(uUna>.5?step(t,2.):1.);
        vF=normalize(cameraPosition-c);vR=normalize(cross(vec3(0.,1.,0.),vF));vA=cross(vF,vR);vU=position.xy*1.06;vW=c+(vR*position.x+vA*position.y)*r*1.06;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:CAB+ENV+`in vec2 vU;in vec3 vR,vA,vF,vW;out vec4 oC;uniform sampler2D tC;uniform vec2 uRes;uniform vec3 uSolC,uAmA,uSol;uniform float uSu;
      void main(){float r2=dot(vU,vU),aa=fwidth(r2);if(r2>1.+aa)discard;float z=sqrt(max(1.-r2,0.));vec3 n=normalize(vR*vU.x+vA*vU.y+vF*z),d=normalize(vW-cameraPosition),e=reflect(d,n);vec2 u=gl_FragCoord.xy/uRes;
        /* una gota es una lente: lo de atrás se ve al revés */
        vec3 bg=mix(textureLod(tC,clamp(u-vU*.030*vec2(uRes.y/uRes.x,1.)*(1.+r2),.003,.997),1.5).rgb,env(refract(d,n,.75)),.45*r2);vec3 c=mix(bg,vec3(.50,.32,.14)*(uAmA*.62+uSolC*.24),uSu*.85);c*=mix(1.,.55,smoothstep(.55,1.,r2));c=mix(c,env(e),min(fres(z)*1.2,.9));c+=uSolC*pow(max(dot(e,-uSol),0.),40.)*2.;c+=uSolC*.28*smoothstep(.5,0.,length(vU-vec2(.30,-.38)))*(1.-uSu*.6);
        oC=vec4(mix(textureLod(tC,u,0.).rgb,c,smoothstep(1.+aa,1.-aa,r2)),1.);}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;return {me,u};}
