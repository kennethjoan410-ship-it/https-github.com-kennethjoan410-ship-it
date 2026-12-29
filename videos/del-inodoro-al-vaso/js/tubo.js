/* La tubería: Clara baja surfeando y la cámara va delante de ella, viéndola de frente. Atrás viene rodando la bola de boliche.
   El tubo es un cilindro largo que se dobla con el tiempo; las paredes corren y tienen juntas, humedad y entradas de luz. Vive lejos de la torre (x = 40). */
import * as THREE from 'three';
import {ENV} from './agua.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const v=(x)=>({value:x}),TAU=Math.PI*2;export const X0=40,RT=.40,NIVEL=-.205;
/* cuánto se dobla el tubo a la distancia z (positiva = más lejos) */
export const doblez=(z,t)=>{const a=Math.sin(t*1.7)*.62+Math.sin(t*.83+1)*.45,b=Math.sin(t*1.25+2)*.30+.10;return [a*z*z*.085,b*z*z*.060];};
const DOB=`uniform vec2 uDob;vec3 dob(vec3 p){float z=-p.z;return p+vec3(uDob.x*z*z,uDob.y*z*z,0.);}`;
const RUI=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.03+7.1)*.28+n2(p*4.1+3.7)*.17;}`;
/* luz: entra por rejillas en el techo cada 2.6 m y corre con las paredes; también viene un resplandor del fondo */
const LUZ=`uniform float uAv,uLargo;float rej(float s){float f=abs(fract(s/2.6)-.5)*2.6;return exp(-f*f*3.2);}
vec3 luzT(vec3 p,vec3 n,float s){float r=rej(s);vec3 L=normalize(vec3(-p.x,.46-p.y,(fract(s/2.6)-.5)*2.6*.6));float a=max(dot(n,L),0.);return vec3(1.,.93,.80)*r*(.35+1.5*a)+vec3(.20,.30,.38)*(.55+.45*n.y);}`;
export function crearTubo(agua){const G=agua.G,g=new THREE.Group();g.position.x=X0;const u={uDob:v(new THREE.Vector2()),uAv:v(0),uLargo:v(9),uT:G.uT,uRes:G.uRes};
  /* pared */
  const ge=new THREE.CylinderGeometry(RT,RT,10,72,160,true);ge.rotateX(Math.PI/2);ge.translate(0,0,-4.6);
  const pared=new THREE.Mesh(ge,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,side:THREE.BackSide,uniforms:u,vertexShader:`${DOB}out vec3 vL,vW;void main(){vL=position;vec4 w=modelMatrix*vec4(dob(position),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;precision highp int;${ENV}${RUI}${LUZ}in vec3 vL,vW;out vec4 oC;uniform float uT;
      void main(){float a=atan(vL.y,vL.x),s=-vL.z-uAv,z=-vL.z;vec3 n=vec3(-normalize(vL.xy),0.),d=normalize(vW-cameraPosition);
        /* juntas: un anillo de latón cada 1.3 m, con tornillos */
        float j=(fract(s/1.3)-.5)*1.3,an=smoothstep(.066,.060,abs(j)),bo=exp(-pow((abs(j)-.060)/.006,2.));vec2 q=vec2(a*RTT,s);float ru=fb(q*vec2(5.,3.)),r2=fb(q*vec2(26.,11.)+3.);
        float e=.006;vec2 gr=vec2(fb((q+vec2(e,0.))*vec2(26.,11.)+3.)-r2,fb((q+vec2(0.,e))*vec2(26.,11.)+3.)-r2)/e;vec3 ta=vec3(-sin(a),cos(a),0.);n=normalize(n+(ta*gr.x+vec3(0.,0.,-1.)*gr.y)*.0065*(1.-an)+vec3(0.,0.,sign(j))*bo*.55);
        vec3 al=mix(vec3(.105,.225,.255),vec3(.150,.300,.315),ru);al=mix(al,vec3(.20,.17,.10),smoothstep(.50,.74,fb(q*vec2(3.,1.2)+9.))*.55);
        /* marca de agua: más sucio abajo, con hilitos que escurren */
        float ba=smoothstep(NIV+.17+.05*ru,NIV-.02,vL.y);al=mix(al,vec3(.150,.098,.045),ba*.85);float hi=smoothstep(.62,.80,n2(vec2(a*34.,s*1.2)))*smoothstep(.36,.05,vL.y);al*=1.-.35*hi;
        vec3 la=mix(vec3(.78,.50,.20),vec3(.95,.68,.32),ru);al=mix(al,la*.75,an);float to=0.;if(an>.5){float c=fract(a/TAU2*18.)-.5;to=smoothstep(.011,.008,length(vec2(c*TAU2*RTT/18.,j)));al=mix(al,la*1.15,to);n=normalize(n+to*.6*vec3(0.,0.,sign(j))*smoothstep(.0,.01,abs(j)));}
        vec3 li=luzT(vL,n,s);vec3 c=al*li*1.75;vec3 re=reflect(d,n);float f=.04+.60*pow(1.-max(-dot(n,d),0.),4.);c+=(env(vec3(re.x,re.y,re.z))*.20+vec3(1.,.90,.72)*rej(s+.3)*.55)*f*mix(1.,1.8,an)*(.4+.6*(1.-ru));
        /* al fondo se va haciendo oscuro y azulado */
        c*=mix(1.,.30,smoothstep(1.2,6.5,z));c=mix(c,vec3(.020,.060,.075),smoothstep(3.5,9.,z)*.85);oC=vec4(c,1.);}`.replaceAll('RTT',RT.toFixed(3)).replaceAll('NIV',`(${NIVEL.toFixed(3)})`).replaceAll('TAU2',TAU.toFixed(6))}));pared.frustumCulled=false;g.add(pared);
  /* rejillas del techo: por ahí entra la luz (un rectángulo claro con barrotes) */
  const rj=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1),new THREE.MeshBasicMaterial());rj.visible=false;g.add(rj);
  /* el agua que corre por el fondo */
  const an=Math.sqrt(RT*RT-NIVEL*NIVEL),ga=new THREE.PlaneGeometry(an*2,10,60,260);ga.rotateX(-Math.PI/2);ga.translate(0,NIVEL,-4.6);
  const OLA=`uniform float uAg;float ola(vec2 p){float s=-p.y-uAg;return .013*sin(s*7.+p.x*5.)+.009*sin(s*13.3-p.x*9.+1.)+.006*sin(s*23.+p.x*17.)+.030*smoothstep(.12,.34,abs(p.x))*sin(s*3.1+sign(p.x));}`;
  const ua={...u,uAg:v(0),uEst:v(new THREE.Vector3(0,.6,.1))};
  const ag=new THREE.Mesh(ga,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,uniforms:ua,vertexShader:`${DOB}${OLA}uniform vec3 uEst;out vec3 vL,vW,vN;void main(){vec3 p=position;/* Clara deja una estela en V */float dz=-p.z-uEst.y,v=exp(-pow((abs(p.x-uEst.x)-max(dz,0.)*.42-.055)/.045,2.))*smoothstep(-.06,.05,dz)*exp(-max(dz,0.)*1.4);float e=.01,h=ola(p.xz),hx=ola(p.xz+vec2(e,0.)),hz=ola(p.xz+vec2(0.,e));p.y+=h+v*uEst.z;vN=normalize(vec3(-(hx-h)/e,1.,-(hz-h)/e));vL=vec3(p.x,v,p.z);vec4 w=modelMatrix*vec4(dob(p),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;precision highp int;${ENV}${RUI}${LUZ}in vec3 vL,vW,vN;out vec4 oC;uniform float uT,uAg;
      void main(){float s=-vL.z-uAg,sp=-vL.z-uAv,z=-vL.z;vec3 n=normalize(vN),d=normalize(vW-cameraPosition);vec2 q=vec2(vL.x,s);float a=fb(q*vec2(9.,2.6)),b=fb(q*vec2(34.,9.)+a*2.);n=normalize(n+vec3(n2(q*vec2(40.,14.))-.5,0.,n2(q*vec2(40.,14.)+9.)-.5)*.30);
        vec3 c=mix(vec3(.150,.082,.028),vec3(.400,.250,.095),a)*(vec3(.42,.50,.55)+vec3(1.,.90,.72)*rej(sp)*1.35);
        float es=smoothstep(.56,.74,b*.75+a*.35)*.60+smoothstep(.30,.95,vL.y)*.95+smoothstep(BOR-.055,BOR,abs(vL.x))*.55;c=mix(c,vec3(.86,.74,.54)*(vec3(.50,.56,.60)+vec3(1.,.9,.72)*rej(sp)*.9),clamp(es*(.55+.7*b),0.,.95));
        vec3 r=reflect(d,n);float f=.03+.97*pow(1.-max(-dot(n,d),0.),5.);c=mix(c,env(vec3(r.x,abs(r.y),r.z))*.30+vec3(1.,.90,.72)*rej(sp+.45)*1.1,min(f,.75));
        c*=mix(1.,.34,smoothstep(1.2,6.5,z));c=mix(c,vec3(.020,.050,.060),smoothstep(3.5,9.,z)*.85);oC=vec4(c,1.);}`.replaceAll('BOR',an.toFixed(3))}));ag.frustumCulled=false;g.add(ag);
  return {g,mover(t,o={}){const av=o.avance??t*4.2,k=doblez(1,t);u.uDob.value.set(k[0],k[1]);u.uAv.value=av;ua.uAg.value=av*.42;if(o.estela)ua.uEst.value.set(...o.estela);},
    /* punto del tubo ya doblado: x,y en el corte del tubo, z = qué tan lejos */
    punto(x,y,z,t){const k=doblez(z,t);return [X0+x+k[0],y+k[1],-z];}};}
