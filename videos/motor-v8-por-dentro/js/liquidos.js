/* El agua que enfría y el aceite que separa los metales, moviéndose.
   Agua: recorrido de un V8 clásico → la bomba la mete por delante del bloque, va hacia atrás alrededor de los cilindros, sube a las culatas y regresa hacia adelante.
   Aceite: anillo entre el muñón del cigüeñal y el cojinete de la biela; se dibuja mucho más grueso que el de verdad para que se vea. */
import * as THREE from 'three';
const RU=`float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function crearAgua(mo){const g=new THREE.Group();g.visible=false;mo.g.add(g);const uT={value:0},uE={value:1};
  const mat=(M,tipo,lado,fz)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:lado,uniforms:{uT,uE,uM:{value:M},uK:{value:tipo},uF:{value:fz}},
    vertexShader:'uniform mat4 uM;varying vec3 p,n,v;void main(){p=(uM*vec4(position,1.)).xyz;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader:`uniform float uT,uE,uK,uF;varying vec3 p,n,v;${RU}
      void main(){float z=clamp((225.-p.z)/450.,0.,1.),u=uK<.5?z*.5:.5+(1.-z)*.5,s=uK<.5?1.:-1.;vec3 q=vec3(p.x*.030,p.y*.030,p.z*.016+s*uT*2.6);float a=ru(q+ru(q*1.7)*1.1),b=ru(vec3(p.x*.085,p.y*.085,p.z*.034+s*uT*5.2));float hilo=smoothstep(.55,.80,a)*.8+smoothstep(.70,.86,b)*.9;
        float ca=smoothstep(.34,1.02,u+.10*(a-.5));vec3 fr=vec3(.03,.36,.98),me=vec3(.20,.66,1.),te=vec3(1.,.50,.16),ro=vec3(1.,.22,.10);vec3 c=mix(fr,me,smoothstep(0.,.35,ca+.15*a));c=mix(c,vec3(.95,.62,.62),smoothstep(.38,.60,ca));c=mix(c,te,smoothstep(.55,.80,ca));c=mix(c,ro,smoothstep(.85,1.,ca)*.6);
        float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6);c=c*(.62+.35*max(dot(normalize(n),normalize(vec3(-.3,.8,.6))),0.))+vec3(1.)*(.30*hilo+.55*f*f);float al=clamp(.42+.20*hilo+.50*f,0.,.94)*uF;gl_FragColor=vec4(c,al*uE);}`});
  const pre=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
  for(const [k,tipo] of [['agua_bloque',0],['agua_culata1',1],['agua_culata-1',1]]){const o=mo.P[k];if(!o)continue;if(o.matrixAutoUpdate)o.updateMatrix();const M=o.matrix.clone();for(const [q,ro] of [[pre,11],[mat(M,tipo,THREE.FrontSide,1),12]]){const m=new THREE.Mesh(o.geometry,q);m.matrixAutoUpdate=false;m.matrix.copy(M);m.frustumCulled=false;m.renderOrder=ro;g.add(m);}}
  return {g,poner(t,k=1){uT.value=t;uE.value=k;}};}
export function crearOleo(mo){const uT={value:0},uE={value:1},uG={value:0},uZ={value:0};const m=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,uE,uG,uZ},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT,uE,uG,uZ;varying vec2 p;${RU}
      void main(){vec2 c=vec2(sin(uG),cos(uG))*-.95;float r=length(p),re=27.0,ri=length(p-c),R=24.6;float w=fwidth(r)*1.2;float m=smoothstep(re+w,re-w,r)*smoothstep(R-w,R+w,ri);if(m<=.001)discard;
        float g0=length(p-c)-R,g1=re-r,k=g1/(g0+g1);float an=atan(p.x,p.y);float v=uT*mix(4.6,.3,k);float a=an-v;vec2 e=vec2(cos(a),sin(a));float n1=ru(vec3(e*2.3,k*1.7+uT*.45)),n2=ru(vec3(e*5.2+3.,k*2.4-uT*.8));float hi=smoothstep(.40,.74,n1)*.62+smoothstep(.52,.80,n2)*.45;
        float cu=k*2.-1.,b=sqrt(max(1.-cu*cu,0.));vec2 d=normalize(p);vec3 n=normalize(vec3(d*cu*.9,b+.25));vec3 L=normalize(vec3(-.45,.75,.6));float di=max(dot(n,L),0.),sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.);vec3 co=mix(vec3(.88,.36,.01),vec3(1.,.70,.08),di*.8+.35*hi);co+=vec3(1.,.80,.35)*hi*.45+vec3(1.,.96,.8)*sp*1.3;gl_FragColor=vec4(co*1.12,m*uE);}`}));
  m.frustumCulled=false;m.renderOrder=6;m.visible=false;mo.g.add(m);return {m,poner(x,y,z,t,giro,k=1){m.position.set(x,y,z);uT.value=t;uG.value=giro;uE.value=k;}};}
