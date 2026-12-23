/* Materiales de los personajes: piel con luz suave (no plástico), pelo con brillo de mechón, tela con hilos y ojos con brillo.
   Todos usan la posición "en reposo" (aRest) para que los dibujos no resbalen cuando el personaje se mueve. */
import * as THREE from 'three';

const RUIDO=`
float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bultos(vec3 vp,vec3 n,float h){vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float ad=abs(det),lg=length(g),mx=ad*.9;if(lg>mx)g*=mx/max(lg,1e-20);return normalize(ad*n-g+n*1e-14);}
float fil(float q){return 1.-smoothstep(.05,.15,fwidth(q));}
`;
const LUZ=THREE.ShaderChunk.lights_physical_pars_fragment;
for(const q of ['vec3 irradiance = dotNL * directLight.color;','sheenSpecularDirect += irradiance *','reflectedLight.directSpecular += irradiance *'])if(!LUZ.includes(q))throw new Error('cambió el código de luces de three: '+q);

const LUZL=THREE.ShaderChunk.lights_lambert_pars_fragment;if(!LUZL.includes('vec3 irradiance = dotNL * directLight.color;'))throw new Error('cambió la luz simple de three');

/* base común: piel/tela con envoltura de luz (uEnv) para que la sombra no corte en seco, y rincones oscuros (aAO) */
export function base(m,{envoltura=[0.3,0.3,0.3],varV='',cuerpoV='',varF='',color='',rugo='',normal='',brillo='',final='',uniforms={},ao=true,aoDir=0.35}={}){
  m.userData.u=uniforms;
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute vec3 aRest;${ao?'attribute float aAO;varying float vAO;':''}varying vec3 vRest;${varV}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vRest=aRest;${ao?'vAO=aAO;':''}${cuerpoV}`);
    const e=envoltura.map(v=>v.toFixed(3)).join(',');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vRest;${ao?'varying float vAO;':''}${varF}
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

/* ---------- pelo: brillo que corre a lo largo del mechón ---------- */
export function pelo({color=0x2a1b14,luz=0x8a5a3a,rugoso=0.5,hilos=1,relieve=1}={}){
  const m=new THREE.MeshPhysicalMaterial({color,vertexColors:true,roughness:rugoso,metalness:0,specularIntensity:0.5});const c=new THREE.Color(luz);
  return base(m,{envoltura:[0.28,0.24,0.22],aoDir:0.55,uniforms:{},
    varV:'attribute vec3 aTan;attribute vec2 aHilo;varying vec3 vTan;varying vec2 vHilo;',cuerpoV:'vTan=normalize(normalMatrix*aTan);vHilo=aHilo;',
    varF:'varying vec3 vTan;varying vec2 vHilo;',
    color:`float f1=fil(vHilo.x*46.),f2=fil(vHilo.x*110.);float hi=.5+(rr(vec3(vHilo.x*46.,vHilo.y*2.2,3.))-.5)*.6*f1+(rr(vec3(vHilo.x*110.,vHilo.y*3.1,9.))-.5)*.4*f2;diffuseColor.rgb*=mix(1.,.62+.76*hi,${hilos.toFixed(2)});`,
    normal:`{float h=(rr(vec3(vHilo.x*46.,vHilo.y*2.2,3.))-.5)*.00075*f1+(rr(vec3(vHilo.x*110.,vHilo.y*3.1,9.))-.5)*.00030*f2;normal=bultos(-vViewPosition,normal,h*${relieve.toFixed(2)});}`,
    brillo:`{vec3 V=normalize(vViewPosition),Tn=normalize(vTan+normal*(.12*(hi-.5)-.05)),T2=normalize(vTan+normal*(.30*(hi-.5)+.16));vec3 L0=vec3(0.);
      #if NUM_SPOT_LIGHTS>0
      for(int i=0;i<1;i++){vec3 lv=spotLights[i].position+vViewPosition;vec3 L=normalize(lv);vec3 Hh=normalize(L+V);float a=dot(Tn,Hh),b=dot(T2,Hh);float at=1./max(dot(lv,lv),.01);float nl=smoothstep(-.25,.45,dot(normal,L));
        L0+=spotLights[i].color*at*nl*(pow(sqrt(max(0.,1.-a*a)),90.)*vec3(.42)+pow(sqrt(max(0.,1.-b*b)),22.)*vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})*.55);}
      #endif
      reflectedLight.directSpecular+=L0*vAO*.11;}`});}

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

/* ---------- ojo ---------- */
export function texturaOjo({iris='#5a3418',iris2='#a9682c',borde='#22110a',blanco='#fbf6f0',radio=0.30,pupila=0.42,venas=0.0}){
  const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  /* mapa plano visto de frente: el centro es la pupila; radio 0.5 = 90 grados */
  const g=x.createRadialGradient(S/2,S/2,S*0.1,S/2,S/2,S*0.5);g.addColorStop(0,blanco);g.addColorStop(0.62,blanco);g.addColorStop(1,'#e9c9bd');x.fillStyle=g;x.fillRect(0,0,S,S);
  if(venas){x.strokeStyle=`rgba(200,60,50,${venas})`;for(let i=0;i<26;i++){const a=i/26*7+Math.sin(i*7)*0.2;x.lineWidth=1.2;x.beginPath();let r=S*0.49;x.moveTo(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r);for(let k=0;k<6;k++){r-=S*0.022;const b=a+Math.sin(i*3+k*2)*0.05;x.lineTo(S/2+Math.cos(b)*r,S/2+Math.sin(b)*r);}x.stroke();}}
  const R=S*radio;const cx=S/2,cy=S/2;
  const e=x.createRadialGradient(cx,cy,R*0.93,cx,cy,R*1.09);e.addColorStop(0,borde);e.addColorStop(0.45,borde);e.addColorStop(1,'rgba(60,30,20,0)');x.fillStyle=e;x.beginPath();x.arc(cx,cy,R*1.1,0,7);x.fill();
  const h=x.createRadialGradient(cx,cy+R*0.18,R*pupila*0.8,cx,cy,R);h.addColorStop(0,iris2);h.addColorStop(0.5,iris2);h.addColorStop(0.85,iris);h.addColorStop(1,borde);x.fillStyle=h;x.beginPath();x.arc(cx,cy,R*0.985,0,7);x.fill();
  x.save();x.beginPath();x.arc(cx,cy,R*0.96,0,7);x.clip();
  for(let i=0;i<220;i++){const a=i/220*Math.PI*2+Math.sin(i*13.7)*0.02,r0=R*(pupila+0.02),r1=R*(0.66+0.3*Math.abs(Math.sin(i*5.3)));x.strokeStyle=i%3?'rgba(226,164,96,0.16)':'rgba(30,12,5,0.30)';x.lineWidth=2.2;x.beginPath();x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);x.lineTo(cx+Math.cos(a+0.02)*r1,cy+Math.sin(a+0.02)*r1);x.stroke();}
  const lz=x.createRadialGradient(cx,cy+R*0.62,0,cx,cy+R*0.55,R*0.7);lz.addColorStop(0,'rgba(232,170,96,0.42)');lz.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=lz;x.fillRect(cx-R,cy-R,2*R,2*R);x.restore();
  const p=x.createRadialGradient(cx,cy,R*pupila*0.86,cx,cy,R*pupila*1.08);p.addColorStop(0,'#070303');p.addColorStop(1,'rgba(10,4,2,0)');x.fillStyle=p;x.beginPath();x.arc(cx,cy,R*pupila*1.08,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function ojo(tex){
  const u={uPar:{value:new THREE.Vector4(.5,-.5,0,0)},uPar2:{value:new THREE.Vector4(1.1,.6,0,0)},uSombra:{value:0.62},uInv:{value:new THREE.Matrix3()},uBrillo:{value:1}};
  const m=new THREE.MeshPhysicalMaterial({color:0xffffff,map:tex,roughness:0.22,metalness:0,clearcoat:1,clearcoatRoughness:0.04,specularIntensity:0.5});m.userData.u=u;
  /* la sombra del párpado cae sobre el ojo, para que no parezca pegado; y un reflejo grande que le da vida */
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLoc=(modelMatrix*vec4(normal,0.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uPar,uPar2;uniform float uSombra,uBrillo;varying vec3 vLoc;uniform mat3 uInv;')
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        vec3 lucecita=vec3(0.);
        {vec3 q=normalize(uInv*normalize(vLoc));float el=atan(q.y,q.z);float a=asin(clamp(q.x,-1.,1.));float s0=a/uPar2.x;float gg=pow(max(1.-s0*s0,0.),uPar2.y);float cen=uPar.z+uPar.w*sin(a);
        float up=cen+(uPar.x+uPar2.z*s0)*gg-el,lo=el-(cen+uPar.y*gg);
        float s=(1.-uSombra*(1.-smoothstep(-.02,.34,up)))*(1.-.35*(1.-smoothstep(-.02,.20,lo)))*(1.-.45*smoothstep(.62,1.,abs(s0)));
        reflectedLight.directDiffuse*=s;reflectedLight.indirectDiffuse*=s;reflectedLight.indirectSpecular*=s*.6;
        #if NUM_SPOT_LIGHTS>0
          vec3 V=normalize(vViewPosition),L=normalize(spotLights[0].position+vViewPosition);vec3 Hh=normalize(mix(V,normalize(L+V),.92));float d=dot(normal,Hh);
          vec3 H2=normalize(V*1.-(Hh-V*dot(Hh,V))*1.05);float d2=dot(normal,H2);
          lucecita=vec3(1.,.98,.95)*(smoothstep(.9885,.9925,d)*1.05+smoothstep(.9962,.9985,d2)*.34)*uBrillo*smoothstep(-.02,.05,up);
        #endif
        }`)
      .replace('#include <opaque_fragment>','outgoingLight+=lucecita;\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'ojo2';
  return m;}

/* ---------- mojado (boca por dentro): entre más adentro, más oscuro ---------- */
export function mojado({color=0xb8433f,vertexColors=false,rugoso=0.3,brillo=0.8,desde=-0.13,hasta=-0.004,min=0.16}={},ref){
  const m=new THREE.MeshPhysicalMaterial({color,vertexColors,roughness:rugoso,clearcoat:brillo,clearcoatRoughness:0.16,specularIntensity:0.5});const u={uCab:ref.uCab,uZ:ref.uZ};m.userData.u=u;
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uCab;varying vec3 vCab;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCab=(uCab*(modelMatrix*vec4(position,1.))).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCab;uniform float uZ;').replace('#include <aomap_fragment>',`#include <aomap_fragment>
      {float k=mix(${min.toFixed(3)},1.,smoothstep(${desde.toFixed(3)},${hasta.toFixed(3)},vCab.z-uZ));vec3 kk=vec3(k,pow(k,1.25),pow(k,1.2));reflectedLight.directDiffuse*=kk;reflectedLight.indirectDiffuse*=kk;reflectedLight.directSpecular*=k;reflectedLight.indirectSpecular*=k*k;}`)
      .replace('vec3 outgoingLight = totalDiffuse','float ccK=1.;vec3 outgoingLight = totalDiffuse');};
  m.customProgramCacheKey=()=>'moj'+[desde,hasta,min,vertexColors];return m;}

/* ---------- pelaje: el mismo cuerpo repetido en capas cada vez más afuera; en cada capa solo quedan las puntas de los pelitos ---------- */
/* geo necesita: position, normal, color, aRest, aAO, aLargo (cuánto mide el pelo ahí, en metros), aPeina (hacia dónde va peinado) */
let PELITOS=null;
function pelitos(){if(PELITOS)return PELITOS;const C=16,N=96,D=new Uint8Array(N*N*N*4),h=(x,y,z,k)=>{const s=Math.sin(((x+C)%C)*127.1+((y+C)%C)*311.7+((z+C)%C)*74.7+k*41.3)*43758.5453;return s-Math.floor(s);};
  const F=new Float32Array(C*C*C*5);for(let k=0,o=0;k<C;k++)for(let j=0;j<C;j++)for(let i=0;i<C;i++){for(let q=0;q<3;q++)F[o++]=0.5+(h(i,j,k,q)-0.5)*0.9;F[o++]=h(i,j,k,3);F[o++]=h(i,j,k,4);}
  let o=0;for(let k=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+0.5)*C/N,y=(j+0.5)*C/N,z=(k+0.5)*C/N,a=Math.floor(x-0.5),b=Math.floor(y-0.5),c=Math.floor(z-0.5);let m=9,al=0,to=0;for(let q=0;q<8;q++){const A=a+(q&1),B=b+(q>>1&1),E=c+(q>>2&1),w=(((A+C)%C)+((B+C)%C)*C+((E+C)%C)*C*C)*5;const dx=x-A-F[w],dy=y-B-F[w+1],dz=z-E-F[w+2];const d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<m){m=d;al=F[w+3];to=F[w+4];}}
    D[o++]=Math.min(255,m*255);D[o++]=al*255;D[o++]=to*255;D[o++]=255;}
  const t=new THREE.Data3DTexture(D,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return PELITOS=t;}
/* gruesa: la misma forma con menos puntos, para las capas (el pelo tapa la diferencia) */
export function pelaje(geo,{capas=11,celda=0.0026,deforma='',pars='',uniforms={},luz=0xffd9a8,key='',oscuro=0.42,gruesa=null}={}){
  const u={...uniforms,uPelo:{value:pelitos()},uCapas:{value:capas}};const m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,alphaToCoverage:true});
  const mk=(capa)=>{const mm=capa?m:new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});mm.userData.u=u;
    mm.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
        attribute vec3 aRest;attribute float aAO;attribute float aLargo;attribute vec3 aPeina;varying vec3 vRest;varying float vAO,vK,vLar;varying vec3 vPe;uniform float uCapas;${pars}
        vec3 dfN;vec3 deforma(vec3 p){${deforma||'return p;'}}`)
        .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        {vec3 a=normalize(abs(objectNormal.y)<.9?cross(objectNormal,vec3(0.,1.,0.)):cross(objectNormal,vec3(1.,0.,0.))),b=cross(objectNormal,a);vec3 p0=deforma(position),pa=deforma(position+a*.0015),pb=deforma(position+b*.0015);vec3 q=cross(pa-p0,pb-p0);if(dot(q,q)>1e-20)objectNormal=normalize(q);dfN=objectNormal;}`)
        .replace('#include <begin_vertex>',`vec3 transformed=deforma(position);float kk=${capa?'(uCapas-float(gl_InstanceID))/uCapas':'0.'};vK=kk;vLar=aLargo;vRest=aRest;vAO=aAO;vPe=aPeina;
        {vec3 pe=deforma(position+aPeina*.002)-transformed;pe=pe*500.;transformed+=dfN*aLargo*kk*(1.-.26*kk)+(pe*.80+vec3(0.,-.12,0.))*aLargo*kk*kk;}`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        varying vec3 vRest,vPe;varying float vAO,vK,vLar;
        uniform mediump sampler3D uPelo;`)
        .replace('#include <lights_lambert_pars_fragment>',LUZL.replace('vec3 irradiance = dotNL * directLight.color;','float nlC=dot(geometryNormal,directLight.direction);vec3 irradiance=clamp((vec3(nlC)+vec3(.42,.36,.32))/vec3(1.42,1.36,1.32),0.,1.)*directLight.color;'))
        .replace('#include <color_fragment>',`#include <color_fragment>
        float tono=.5;{${capa?`vec4 pe=texture(uPelo,(vRest-vPe*vLar*vK*(.35+.65*vK)*1.5)/${(celda*16).toFixed(5)});tono=pe.b;float mm=.68*(1.-vK/(.46+.54*pe.g))-pe.r;float al=clamp(mm/max(fwidth(mm),1e-4)+.5,0.,1.);if(al<.05||vLar<.0009)discard;diffuseColor.a=al;`:''}
        diffuseColor.rgb*=mix(${oscuro.toFixed(2)},1.08,smoothstep(0.,.75,vK))*(.88+.22*tono);${capa?'':`diffuseColor.rgb*=mix(1.,.62,step(.0009,vLar))/${oscuro.toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,1.-step(.0009,vLar));`}}`)
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        reflectedLight.indirectDiffuse*=vAO;reflectedLight.indirectSpecular*=vAO*vAO;reflectedLight.directDiffuse*=mix(1.,vAO,.45);{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.8,.6)*fr*.22*vK*vAO;}`)
        .replace('#include <opaque_fragment>','outgoingLight=min(outgoingLight,vec3(2.2));\n#include <opaque_fragment>');};
    mm.customProgramCacheKey=()=>'pelaje'+key+capa+celda+oscuro;return mm;};
  const g=new THREE.Group(),b=new THREE.Mesh(geo,mk(false)),c=new THREE.InstancedMesh(gruesa||geo,mk(true),capas);const I=new THREE.Matrix4();for(let i=0;i<capas;i++)c.setMatrixAt(i,I);b.castShadow=b.receiveShadow=true;c.receiveShadow=true;c.castShadow=false;b.frustumCulled=c.frustumCulled=false;
  /* la sombra también se dobla */
  if(deforma){const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${pars}\nvec3 deforma(vec3 p){${deforma}}`).replace('#include <begin_vertex>','vec3 transformed=deforma(position);');};d.customProgramCacheKey=()=>'sombra'+key;b.customDepthMaterial=d;}
  g.add(b,c);/* de lejos o fuera de foco bastan pocas capas: k de 0 a 1 */
  g.userData={u,base:b,capas:c,detalle(k){const n=Math.max(3,Math.round(capas*k));c.count=n;u.uCapas.value=n;}};return g;}
