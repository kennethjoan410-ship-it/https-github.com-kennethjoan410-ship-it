/* El mundo chiquito del paso 4: la pared del tubito partida por la mitad. Arriba el agua con bacterias, abajo el agua ya filtrada.
   Los hoyitos miden 0.2 micras (300 veces menos que un cabello): la bacteria no cabe y el agua sí. Al final, el cabello y un hoyito a su tamaño de verdad (300 a 1).
   Datos: OCWD, microfiltración (ver GUION.md). Vive lejos de la torre, en x = X1. */
import * as THREE from 'three';
import {pinta} from '../../../personajes/v2/tierno.js';
import {cl,lerp,ss,smax,ruido,azar} from '../../../personajes/v2/sdf.js';
import {crearBacteria} from './torre.js';
import {camino,mano,mezcla,BRAZOS} from './actuar.js';
import {C,conVoz,caraEn,entre,parpa,llega} from './guion.js';
export const X1=60;export const PELO=29.70;/* cuándo se corta al cabello */
const TAU=Math.PI*2;
/* hoyitos que pasan de lado a lado, cortados por la mitad en la cara de enfrente: [x, fase, radio] */
const HO=[[0,.4,.033],[-.152,2.1,.026],[.156,4.0,.026],[-.400,5.2,.028],[.420,1.1,.031]],ZC=.10,G2=.165;
const cx=(h,y)=>h[0]+.016*Math.sin(y*17+h[1])*(h[0]?1:.35);
export function crearMicro(agua){const G=agua.G,g=new THREE.Group();g.position.x=X1;
  const f=(x,y,z)=>{const n=ruido(x*13+5,y*13,z*13)-.5,n2=ruido(x*34,y*34+3,z*34)-.5;let d=Math.max(Math.abs(y)-G2+.020*n+.010*n2,z-ZC,-.42-z);for(const h of HO){const r=h[2]*(1+.22*Math.sin(y*23+h[1]*3))+.010*n+.012*ss(.09,G2+.02,Math.abs(y));d=smax(d,-(Math.hypot(x-cx(h,y),z-ZC)-r),.016);}
    /* los de atrás, y burbujitas de esponja en el corte */for(let i=0;i<9;i++){const hx=-.47+.118*i+.03*Math.sin(i*5),hz=-.11-.15*(i%2);d=smax(d,-(Math.hypot(x-hx,z-hz)-.030),.014);}
    const k=.062,ix=Math.round(x/k),iy=Math.round(y/k);if(z>ZC-.05)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=azar((ix+a)*7.3+(iy+b)*3.1),w=azar((ix+a)*2.9+(iy+b)*9.7),bx=(ix+a+.7*(q-.5))*k,by=(iy+b+.7*(w-.5))*k;d=smax(d,-(Math.hypot(x-bx,y-by,z-ZC)-(.006+.017*azar(q*31+w*17))),.006);}return d;};
  const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.62,clearcoat:.12,sheen:.4});
  const pared=pinta(f,[-.52,-.215,-.44],[.52,.215,.125],.0088,mat,(c,x,y,z)=>{const co=ss(ZC-.018,ZC-.004,z),ho=Math.min(...HO.map(h=>Math.hypot(x-cx(h,y),z-ZC)-h[2])),h=ss(.020,-.004,ho);c[0]=lerp(.66,.70,co)*lerp(1,.72,h);c[1]=lerp(.60,.64,co)*lerp(1,.74,h);c[2]=lerp(.53,.56,co)*lerp(1,.95,h);},{alc:.055,relaja:1});pared.castShadow=pared.receiveShadow=true;g.add(pared);
  /* fondo: arriba turbio, abajo limpio, con manchas de luz */
  const fo=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.ShaderMaterial({uniforms:{uT:G.uT},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){float a=smoothstep(-.10,.10,u.y);vec3 c=mix(mix(vec3(.10,.50,.78),vec3(.015,.16,.34),smoothstep(-.10,-1.1,u.y)),mix(vec3(.24,.40,.30),vec3(.42,.58,.38),smoothstep(.05,.9,u.y)),a);
      for(int i=0;i<16;i++){float f=float(i);vec2 p=vec2(h(vec2(f,1.))*2.4-1.2+.05*sin(uT*.6+f),h(vec2(f,2.))*2.2-1.1+.04*cos(uT*.5+f*2.));float r=.05+.12*h(vec2(f,3.)),d=length(u-p);c+=mix(vec3(.05,.13,.17),vec3(.10,.11,.05),a)*smoothstep(r,r*.72,d)*(.5+.5*h(vec2(f,4.)));}
      float s=u.x*.86+u.y*.5;c+=mix(vec3(.10,.24,.30),vec3(.12,.12,.05),a)*(.5+.5*sin(s*7.+uT*.4))*(.5+.5*sin(s*17.-uT*.3))*.55;gl_FragColor=vec4(c,1.);}`}));fo.position.z=-1.15;g.add(fo);
  /* bacterias que quieren pasar y no caben */
  const ba=[['#3fd0ae',31],['#ff9a76',32],['#9f86ff',33]].map(([c,k])=>{const b=crearBacteria(c,k);g.add(b.g);return b;});
  /* motitas en el agua */
  const n=90,mo=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),n),o=new THREE.Object3D(),cc=['#6b5a34','#8c7a45','#4c4427'].map(c=>new THREE.Color(c));for(let i=0;i<n;i++)mo.setColorAt(i,cc[i%3]);mo.frustumCulled=false;g.add(mo);
  /* ---------- el cabello junto a los hoyitos ---------- */
  const pe=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uS:{value:3},uC:{value:new THREE.Vector2()},uT:G.uT},depthTest:false,vertexShader:'varying vec2 u;void main(){u=vec2(uv.x*1080.,(1.-uv.y)*1920.);gl_Position=vec4(position.xy,.5,1.);}',
    fragmentShader:`precision highp float;varying vec2 u;uniform float uS,uT;uniform vec2 uC;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=(u-uC)/uS;float px=1./uS;
        /* membrana llena de hoyitos (cada uno mide más o menos 1) */
        float g=.62*n(p*.35)+.38*n(p*.05+7.);vec3 c=mix(vec3(.86,.84,.80),vec3(.97,.96,.93),g);float K=2.35;vec2 q=p/K+.5,id=floor(q);float o=0.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 k=id+vec2(a,b);bool z=k.x==0.&&k.y==0.;vec2 j=z?vec2(0.):vec2(h(k+3.),h(k+19.))-.5;vec2 e=(k-.5+.5+j*.75)*K-(p+vec2(0.));float r=z?.5:.30+.28*h(k+41.);float ang=atan(e.y,e.x);float d=length(e*vec2(1.,1.+.16*(h(k+5.)-.5)))-r*(1.+.045*sin(ang*3.+h(k)*6.)*smoothstep(8.,40.,uS));float w=max(px*.75,.035);o=max(o,smoothstep(w,-w,d)*(z?1.:mix(.42,1.,smoothstep(3.5,16.,uS)))*mix(1.,.62+.38*smoothstep(0.,.34,-d),smoothstep(16.,60.,uS)));}
        c=mix(c*1.13,vec3(.20,.16,.20),o*.95);
        /* el cabello: 300 hoyitos de ancho */
        float R=150.,yc=p.y,xc=24.+R+.055*yc+5.*sin(yc*.006+1.),v=(p.x-xc)/R;
        /* sombra */c*=1.-.62*smoothstep(-1.42,-.98,v)*step(v,1.)*smoothstep(-1.42,-1.0,v);
        if(abs(v)<1.){float z=sqrt(1.-v*v),an=asin(v)/1.5708;vec2 s=vec2(an*6.,yc/62.);
          /* escamitas de la cutícula */float w=.55*n(vec2(an*2.2+3.,yc/80.))+.45*n(vec2(an*6.,yc/34.)),e=yc/25.+w*1.05+an*.22+.07*n(vec2(an*20.,yc/9.)),fr=fract(e),bo=smoothstep(.0,.22,fr);float fi=.6*n(vec2(an*52.,yc/210.))+.4*n(vec2(an*19.,yc/300.));
          vec3 N=normalize(vec3(v,.26*(.5-fr),z)),L=normalize(vec3(-.42,-.38,.82)),H=normalize(L+vec3(0.,0.,1.));float di=max(dot(N,L),0.);vec3 b=mix(vec3(.112,.088,.080),vec3(.212,.176,.160),.25+.50*fi+.25*h(floor(vec2(e,1.))));vec3 k=b*(.45+1.05*di);k*=mix(.80,1.,bo);
          float br=max(dot(N,H),0.);k+=vec3(.93,.90,.95)*(pow(br,16.)*.30+pow(br,70.)*.34)*(.35+.95*fi)*(.55+.45*bo);k+=vec3(.70,.60,.56)*smoothstep(.12,.0,abs(fr-.24))*.060*(.35+di);k+=vec3(.74,.54,.42)*pow(1.-z,3.)*.30*step(v,0.);k+=vec3(.30,.46,.66)*pow(1.-z,2.6)*.34*step(0.,v);
          float ed=smoothstep(1.,1.-max(px/R*1.5,.004),abs(v));c=mix(c,k,ed);}
        gl_FragColor=vec4(pow(max(c,0.),vec3(2.0)),1.);}`}));pe.frustumCulled=false;const sP=new THREE.Scene();sP.add(pe);
  /* cuántos pixeles (de 1080 de ancho) mide un hoyito, y dónde está el que señalamos */
  const zoom=(t)=>{const u=ss(PELO-.02,PELO+.50,t),k=1-(1-u)**1.6;return Math.exp(lerp(Math.log(430),Math.log(3.05),k));},donde=(t)=>{const k=ss(PELO+.05,PELO+.50,t);return [lerp(540,96,k),lerp(960,905,k)];};
  const M={g,sP,zoom,donde,esPelo:(t)=>t>=PELO&&t<C.torre2,
    mover(t){g.visible=true;const s=pe.material.uniforms;s.uS.value=zoom(t);s.uC.value.set(...donde(t));
      const em=(k)=>Math.max(0,Math.sin(t*6.5+k))**3;[[-.150,.212,.112,.80,0],[.156,.215,.108,.78,2],[-.10,.60,-.10,.62,4]].forEach(([x,y,z,e,k],i)=>{const b=ba[i],p=i<2?em(k):0,mi=t>28.5&&i<2;b.g.position.set(x+.006*Math.sin(t*2+k),y-.020*p+.004*Math.sin(t*3+k),z);b.g.rotation.set(.05*Math.sin(t*2+k),i===1?-.25:.25,.10*Math.sin(t*2.3+k)+(i===1?-.10:.10));b.g.scale.set(e*(1+.10*p),e*(1-.16*p),e*(1+.05*p));b.mover(t,k);b.cara.aplicar({sonrisa:i<2?-.55:.3,boca:i<2?.10+.30*p:.1,mira:mi?[i?-.5:.5,-.7]:[i===1?-.7:i?0:.7,i<2?.1:-.6],ojos:{cierra:Math.max(parpa(t,k+1.3),p*.8),abre:.35,enojo:i<2?.35*p:0}});});
      for(let i=0;i<n;i++){const a=azar(i*3.1),b=azar(i*5.7),c=azar(i*7.9),y=.20+((b*.9-t*.03*(1+c)+9)%.9);o.position.set(-.5+a*1.0+.01*Math.sin(t+i),y,-.55+.75*c);o.scale.setScalar(.0022+.0055*a*c);o.rotation.set(i,t+i,0);o.updateMatrix();mo.setMatrixAt(i,o.matrix);}mo.instanceMatrix.needsUpdate=true;}};
  /* ---------- Clara pasa por el hoyito ---------- */
  const R=camino([[27.50,.02,.52,.13],[27.80,.01,.415,.12],[28.16,0,.400,.12],[28.34,0,.330,.105],[28.46,0,.200,ZC],[28.62,0,.06,ZC],[28.80,0,-.115,ZC],[28.92,0,-.275,ZC],[29.05,0,-.350,.11],[29.30,0,-.335,.12],[29.9,0,-.335,.12]]);
  const CA=[[27.4,{sonrisa:.6,cejas:.8,mira:[0,-.3]}],[27.86,{sonrisa:.5,cejas:1,mira:[0,-.95],abre:.4}],[28.24,{sonrisa:.7,cejas:.4,enojo:.35,mira:[0,-.9]}],[28.42,{cierra:.9,sonrisa:.1,boca:.05,cejas:-.2}],[28.88,{abre:.8,boca:.5,sonrisa:.7,cejas:1.1}],[29.12,{sonrisa:1,cejas:1,mira:[0,.75]}]];
  const MO=[[27,'nada','nada'],[28.10,'abre','abre'],[28.30,'clava','clava'],[28.90,'arriba','arriba'],[29.35,'cadera','cadera']],B={...BRAZOS,clava:()=>[.30,1.15,.25],cadera:()=>[1.02,-.52,.30]};
  M.clara=(t)=>{const e=.03,p=R(t),a=R(t-e),b=R(t+e),v=(b[1]-a[1])/(2*e),d=entre(28.34,28.50,28.80,28.94,t),q=t-28.94,re=q>0?.30*Math.exp(-q*7)*Math.cos(q*24):0;let i=0;while(i<MO.length-1&&t>=MO[i+1][0])i++;const m=(k)=>({I:mano(B[MO[k][1]],t,1,[0,v/.085,0],.05),D:mano(B[MO[k][2]],t,-1,[0,v/.085,0],.05)}),u=ss(0,.14,t-MO[i][0]),A=m(Math.max(0,i-1)),Z=m(i);
    return {pos:[X1+p[0],p[1]+.006*Math.sin(t*2.7),p[2]],r:lerp(.092,.050,d),yaw:.05*Math.sin(t*2),lado:.05*Math.sin(t*2.2)*(1-d),estira:lerp(1,2.75,d)+re+cl(-v*.03,0,.2)*(1-d),copete:[.1*Math.sin(t*5)*(1-d),0],copeteAlto:1,tiembla:lerp(.18,.05,d)+(q>0?.5*Math.exp(-q*4):0),sucia:.24,agua:null,fin:.7,I:mezcla(A.I,Z.I,u),D:mezcla(A.D,Z.D,u),cara:conVoz(caraEn(CA,t),t),velo:.42};};
  /* ---------- cámara ---------- */
  const K=camino([[27.6,.05,.42,1.15,.02,.33],[27.85,.04,.38,1.44,0,.265],[28.20,.03,.33,1.46,0,.235],[28.60,.02,.08,1.36,0,.005],[28.92,.0,-.22,1.34,0,-.255],[29.15,-.01,-.275,1.34,0,-.312],[29.50,-.02,-.265,1.36,0,-.300],[PELO,-.02,-.16,2.1,0,-.16]]);
  M.cam=(t)=>{const [a,b,z,c,d]=K(t);return [X1+a,b,z,X1+c,d,0,32,z-.12,16];};return M;}
