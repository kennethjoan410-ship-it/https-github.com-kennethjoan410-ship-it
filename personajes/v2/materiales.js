/* Materiales de los personajes: piel con luz suave (no plástico) y tela con hilos.
   Todos usan la posición "en reposo" (aRest) para que los dibujos no resbalen cuando el personaje se mueve. */
import * as THREE from 'three';

/* un color en números, y una forma de sdf.js convertida en geometría */
export const lin=(h)=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
export function geoDe(m,extra){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(m.nor,3));g.setIndex(new THREE.BufferAttribute(m.idx,1));if(extra)for(const k in extra)g.setAttribute(k,extra[k]);return g;}

/* tamaño del personaje: si sale chiquito (por ejemplo 0.06), el relieve de la tela se achica igual y no se ve arrugada */
export const ESCALA={value:1};
const RUIDO=`
uniform float uEscala;
float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bultos(vec3 vp,vec3 n,float h){h*=uEscala;vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float ad=abs(det),lg=length(g),mx=ad*.9;if(lg>mx)g*=mx/max(lg,1e-20);return normalize(ad*n-g+n*1e-14);}
float fil(float q){return 1.-smoothstep(.05,.15,fwidth(q));}
`;
const LUZ=THREE.ShaderChunk.lights_physical_pars_fragment;
for(const q of ['vec3 irradiance = dotNL * directLight.color;','sheenSpecularDirect += irradiance *','reflectedLight.directSpecular += irradiance *'])if(!LUZ.includes(q))throw new Error('cambió el código de luces de three: '+q);


/* con bordes suavizados, un triángulo más chico que un pixel puede "adivinar" mal su luz y deja un puntito oscuro; leyendo el dato adentro del triángulo (centroid) ya no pasa */
const CTR=(q)=>{const t=THREE.ShaderChunk[q];if(!t.includes('varying vec'))throw new Error('cambió '+q);return t.replaceAll('varying vec','centroid varying vec');};
export function centroide(s){s.vertexShader=s.vertexShader.replace('#include <normal_pars_vertex>',CTR('normal_pars_vertex')).replace('#include <color_pars_vertex>',CTR('color_pars_vertex'));s.fragmentShader=s.fragmentShader.replace('#include <normal_pars_fragment>',CTR('normal_pars_fragment')).replace('#include <color_pars_fragment>',CTR('color_pars_fragment'));}

/* base común: piel/tela con envoltura de luz (uEnv) para que la sombra no corte en seco, y rincones oscuros (aAO) */
export function base(m,{envoltura=[0.3,0.3,0.3],varV='',cuerpoV='',varF='',color='',rugo='',normal='',brillo='',final='',uniforms={},ao=true,aoDir=0.35}={}){
  m.userData.u=uniforms;
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,uniforms,{uEscala:ESCALA});centroide(s);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec3 aRest;${ao?'attribute float aAO;centroid varying float vAO;':''}centroid varying vec3 vRest;${varV}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vRest=aRest;${ao?'vAO=aAO;':''}${cuerpoV}`);
    const e=envoltura.map(v=>v.toFixed(3)).join(',');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      centroid varying vec3 vRest;${ao?'centroid varying float vAO;':''}${varF}
      ${RUIDO}`)
      .replace('#include <lights_physical_pars_fragment>',LUZ.replace('sheenSpecularDirect += irradiance *','sheenSpecularDirect += luzDura *').replace('reflectedLight.directSpecular += irradiance *','reflectedLight.directSpecular += luzDura *').replace('vec3 irradiance = dotNL * directLight.color;',
        `vec3 luzDura=smoothstep(0.0,0.10,dotNL)*dotNL*directLight.color;vec3 wEnv=vec3(${e});float nlC=dot(geometryNormal,directLight.direction);vec3 irradiance=clamp((vec3(nlC)+wEnv)/(1.0+wEnv),0.0,1.0);irradiance*=irradiance*0.25+0.75;irradiance*=directLight.color;`))
      .replace('#include <color_fragment>',`#include <color_fragment>
      ${color}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      ${rugo}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      ${normal}`)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      ${ao?`float oc=vAO;reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc*oc;reflectedLight.directDiffuse*=mix(1.0,oc,${aoDir.toFixed(2)});reflectedLight.directSpecular*=mix(1.0,oc,0.6);`:''}
      ${brillo}`)
      .replace('#include <opaque_fragment>',`${final}
      outgoingLight=min(outgoingLight,vec3(2.6));
      #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>[envoltura,varF,color,rugo,normal,brillo,final,varV,cuerpoV,ao,aoDir].join('|');
  return m;}

/* ---------- piel ---------- */
export function piel({arrugas=0,pecas=0,barba=0,color=0xffffff}={}){
  const u={uFrente:{value:0},uSonrisa:{value:0},uAprieta:{value:0},uBoca:{value:0},uArr:{value:arrugas}};
  const m=new THREE.MeshPhysicalMaterial({color,vertexColors:true,roughness:0.50,metalness:0,sheen:0.22,sheenRoughness:0.5,sheenColor:new THREE.Color(1.0,0.72,0.60),specularIntensity:0.62});
  return base(m,{uniforms:u,envoltura:[0.40,0.22,0.16],aoDir:0.42,
    varV:'attribute float aZona;varying float vZona;',cuerpoV:'vZona=aZona;',
    varF:`varying float vZona;uniform float uFrente,uSonrisa,uAprieta,uArr,uBoca;
      float raya(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);float l=length(q-d*h);return exp(-l*l/(w*w))*smoothstep(0.,.18,h)*(1.-smoothstep(.72,1.,h));}`,
    color:`
      ${pecas?`if(vZona<0.5&&vRest.z>0.05){vec3 q=vRest*vec3(150.,150.,60.);vec3 c0=floor(q);float pk=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 c=c0+vec3(float(i),float(j),0.);float r=hh(c*1.7+3.1);vec2 o=vec2(hh(c+7.3),hh(c+11.9))-.5;float d=length(q.xy-c.xy-.5-o*.7);pk=max(pk,step(.72,r)*(1.-smoothstep(.16,.36,d)));}
        float zp=exp(-pow((vRest.y+.028)/.030,2.))*smoothstep(.0,.03,abs(vRest.x)+.012)*(1.-smoothstep(.085,.125,abs(vRest.x)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.44,.34),pk*zp*${pecas.toFixed(2)});}`:''}
      ${barba?`if(vZona<0.5){float b1=rr(vRest*760.),b2=rr(vRest*430.+9.);float zb=smoothstep(-.050,-.090,vRest.y)*smoothstep(-.06,.03,vRest.z);zb=max(zb,exp(-pow((vRest.y+.075)/.028,2.))*(1.-smoothstep(.055,.085,abs(vRest.x)))*smoothstep(.1,.13,vRest.z));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.14,.13),vec3(.34,.31,.29),mix(smoothstep(.55,.85,b2),.35,uBoca*.9)),zb*${barba.toFixed(2)}*mix(.35+.9*smoothstep(.45,.75,b1),.66+.10*b1,uBoca*.92));}`:''}
      float man=rr(vRest*22.)*.6+rr(vRest*58.)*.4;diffuseColor.rgb*=.955+.09*man;`,
    rugo:`if(vZona>1.5){roughnessFactor=.24;}else{roughnessFactor=mix(roughnessFactor,.34,clamp(vZona,0.,1.));float zt=exp(-(vRest.x*vRest.x)/.0022)*smoothstep(-.06,.02,vRest.y);roughnessFactor-=.07*zt;}`,
    normal:`{float h=(rr(vRest*640.)-.5)*.00010+(rr(vRest*210.)-.5)*.00020;h*=1.-step(1.5,vZona);
      if(uArr>.001&&vRest.z>.02&&vZona<.5){vec2 p=vec2(abs(vRest.x),vRest.y);float k=0.;
        for(int i=0;i<3;i++){float fi=float(i)-1.;k+=raya(p,vec2(.1185,.026+fi*.008),vec2(.138-.002*abs(fi),.027+fi*.015),.0027)*(.14+.42*uSonrisa+.55*uAprieta);}
        for(int i=0;i<3;i++){float fi=float(i);float yy=.112+fi*.0165+.006*cos(vRest.x*26.+fi);k+=exp(-pow((vRest.y-yy)/.0019,2.))*(1.-smoothstep(.05,.095,p.x))*(.12+.9*uFrente);}
        k+=raya(p,vec2(.046,-.020),vec2(.082,-.105),.0036)*(.55+.6*uSonrisa);
        k+=raya(p,vec2(.036,.000),vec2(.088,.004),.0021)*.55;
        h-=k*.0021*uArr;}
      normal=bultos(-vViewPosition,normal,h);}`,
    brillo:`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.55,.16,.09)*fr*.35*vAO;}`});}

/* ---------- telas ---------- */
/* tipo: 'mezclilla' (overol, jeans), 'algodon' (camisa), 'polar' (sudadera), 'gorra', 'canale' (puños) */
export function tela({color=0xffffff,tipo='algodon',rugoso=0.86,sheen=0.4,sheenColor=null,vertexColors=true,lado=THREE.FrontSide}={}){
  const c=new THREE.Color(color);const m=new THREE.MeshPhysicalMaterial({color,vertexColors,roughness:rugoso,metalness:0,sheen,sheenRoughness:0.6,sheenColor:sheenColor?new THREE.Color(sheenColor):c.clone().lerp(new THREE.Color(1,1,1),0.45),specularIntensity:0.3,side:lado});
  const T={
    mezclilla:{color:`vec3 q=vRest*520.;float qq=(q.x+q.y+q.z*.6)*.5;float ft=fil(qq);float w=mix(.5,abs(fract(qq)-.5)*2.,ft);float w2=mix(.5,rr(vRest*vec3(900.,260.,900.)),fil(vRest.x*900.+vRest.z*900.));float lav=rr(vRest*9.)*.6+rr(vRest*23.)*.4;diffuseColor.rgb*=.80+.24*smoothstep(.15,.85,w)+.12*w2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.45+.03,smoothstep(.52,.80,lav)*.45);`,
      normal:`float hw=abs(fract(qq)-.5)*ft;normal=bultos(-vViewPosition,normal,hw*.00040+(rr(vRest*60.)-.5)*.0010);`},
    algodon:{color:`float w=rr(vRest*760.)*.5+rr(vRest*130.)*.5;diffuseColor.rgb*=.93+.13*w;`,normal:`normal=bultos(-vViewPosition,normal,(rr(vRest*620.)-.5)*.00022+(rr(vRest*44.)-.5)*.0016);`},
    polar:{color:`float fp=fil(length(vRest)*430.);float w=mix(.5,rr(vRest*430.)*.55+rr(vRest*1100.)*.45,fp);diffuseColor.rgb*=.86+.26*w+.08*(rr(vRest*26.)-.5);`,normal:`normal=bultos(-vViewPosition,normal,(rr(vRest*430.)-.5)*.00055*fp+(rr(vRest*38.)-.5)*.0014);`},
    gorra:{color:`vec3 q=vRest*640.;float qq=(q.x-q.y)*.5;float ft=fil(qq);float w=mix(.5,abs(fract(qq)-.5)*2.,ft);diffuseColor.rgb*=.88+.18*w+.10*(rr(vRest*160.)-.5)+.10*(rr(vRest*18.)-.5);`,normal:`normal=bultos(-vViewPosition,normal,abs(fract(qq)-.5)*.00030*ft+(rr(vRest*46.)-.5)*.0012);`},
    liso:{color:'',normal:''}}[tipo];
  return base(m,{envoltura:[0.26,0.26,0.26],color:T.color,normal:T.normal,aoDir:0.45});}
