/* El V8 completo: carga las piezas (en milímetros) y las mueve con geometría de verdad.
   φ = grados de cigüeñal (0 a 720 es un ciclo completo). En φ=0 explota el cilindro 1. Todo lo demás sale solo de ahí. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V3=(...a)=>new THREE.Vector3(...a),M4=()=>new THREE.Matrix4(),rad=Math.PI/180,R2=Math.SQRT1_2;
export const D=229.2,RC=44.2,LB=144.8,SP=111.76,OFF=11.2,CAMY=114.8,RBL=16.6,LEVA=7.7,DUR=136,TI=23*rad;
export const ZP=[1.5*SP,.5*SP,-.5*SP,-1.5*SP],ANG=[45,135,315,225],ORDEN=[1,8,4,3,6,5,7,2],FASE=[0,630,270,180,450,360,540,90];
const DZ=23.2,CIL=[1.5*SP,.5*SP,-.5*SP,-1.5*SP],C0=[4,14],TUR=[-36,122],CUP=[-60.5,117],ATIP=126,ASEAT=72,ARES=115;
const CEN={A:(360+108)/2,E:(360-112)/2};
/* las 16 válvulas: banco, z del motor, tipo y número de cilindro (1 a 8) */
export const VAL=[];for(const b of [1,-1])CIL.forEach((z,i)=>{const s=i%2?-1:1;for(const [t,zz] of [['E',z+s*DZ],['A',z-s*DZ]]){const ci=b>0?i:3-i;VAL.push({b,zl:zz,t,n:2*ci+(b>0?1:2),fase:0});}});
for(const v of VAL)v.fase=CEN[v.t]+FASE[v.n-1]/2;
/* alza del buzo plano sobre la leva real */
const alza=(d)=>{d=Math.abs(((d+180)%360+360)%360-180);const h=DUR/2;if(d>=h)return 0;const x=d/h;return LEVA*Math.pow(Math.max(1-10*x**3+15*x**4-6*x**5,0),1.35);};
const NT=720,TAB=new Float32Array(NT);{const r=[];for(let i=0;i<1440;i++)r.push(RBL+alza(i/4));for(let k=0;k<NT;k++){let m=0;const f=k/2;for(let j=-280;j<=280;j++){const i=((Math.round(f*4)+j)%1440+1440)%1440;m=Math.max(m,r[i]*Math.cos(j/4*rad));}TAB[k]=m-RBL;}}
export const buzoAlza=(d)=>{const x=(((d%360)+360)%360)*2,i=Math.floor(x),f=x-i;return TAB[i%NT]*(1-f)+TAB[(i+1)%NT]*f;};
/* balancín: de cuánto sube el buzo a cuánto gira y cuánto baja la válvula */
const rz=(p,t)=>[p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)];
const aB=(p)=>{const q=rz(p,TI);return [C0[0]+q[0],C0[1]+q[1]];};
const copa=(t)=>{const q=rz([CUP[0]-TUR[0],CUP[1]-TUR[1]-1.6],t);return aB([TUR[0]+q[0],TUR[1]+q[1]]);};
const Y0=-R2*0+(CAMY*R2-D)+RBL,PIE=43.6,XL=-CAMY*R2;const L0=(()=>{const c=copa(0);return Math.hypot(c[0]-XL,c[1]-(Y0+PIE));})();
const BAL=[];for(let k=0;k<=80;k++){const l=k/10;let a=-.6,b=.02;for(let i=0;i<40;i++){const m=(a+b)/2,c=copa(m),e=Math.hypot(c[0]-XL,c[1]-(Y0+PIE+l))-L0;if(e>0)a=m;else b=m;}const t=(a+b)/2,Q=[-TUR[0],ATIP-TUR[1]+11],q=rz(Q,t);BAL.push([t,Q[1]-q[1]]);}
export const balancin=(l)=>{const x=Math.min(Math.max(l,0)*10,79.999),i=Math.floor(x),f=x-i;return [BAL[i][0]*(1-f)+BAL[i+1][0]*f,BAL[i][1]*(1-f)+BAL[i+1][1]*f];};
/* pistón: distancia del centro del cigüeñal al perno */
export const cil=(n)=>{const b=n%2?1:-1,j=Math.floor((n-1)/2);return {b,j,z:ZP[j]+b*OFF};};
export function piston(n,phi){const {b,j}=cil(n),a=(ANG[j]+phi)*rad,be=b*45*rad,s=RC*Math.cos(a-be)+Math.sqrt(LB*LB-(RC*Math.sin(a-be))**2);return {s,a,be,y:s+39.6-D};}/* y = qué tan abajo de la cara del bloque va la corona (0 = arriba) */
/* en qué va cada cilindro: 0-180 fuerza, 180-360 escape, 360-540 admisión, 540-720 compresión */
export const ciclo=(n,phi)=>(((phi-FASE[n-1])%720)+720)%720;
export const PASO=['fuerza','escape','admisión','compresión'];

export async function cargar(base){const [m,b]=await Promise.all([fetch(base+'motor.json').then(r=>r.json()),fetch(base+'motor.bin').then(r=>r.arrayBuffer())]);const G={};let X={},xb=null;try{const q=await fetch(base+'expo.json');if(q.ok){X=await q.json();xb=new Uint8Array(await (await fetch(base+'expo.bin')).arrayBuffer());}}catch{}
  for(const k in m){const e=m[k],g=new THREE.BufferGeometry(),n=new Int8Array(b,e.n[0],e.n[1]),c=e.n[1]/4,N=new Int8Array(c*4),Q=new Uint8Array(c*4);for(let i=0;i<c;i++){N[i*4]=n[i*4];N[i*4+1]=n[i*4+1];N[i*4+2]=n[i*4+2];Q[i*4]=n[i*4+3]*2;Q[i*4+1]=X[k]&&X[k][1]===c?xb[X[k][0]+i]:255;}
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b,e.p[0],e.p[1]),3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('aMaq',new THREE.BufferAttribute(Q,4,true));g.setIndex(new THREE.BufferAttribute(e.g?new Uint32Array(b,e.i[0],e.i[1]):new Uint16Array(b,e.i[0],e.i[1]),1));G[k]=g;}
  return G;}

/* ---------- materiales ---------- */
const RUIDO=`float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bultos(vec3 vp,vec3 n,float h){vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float ad=abs(det),lg=length(g),mx=ad*.8;if(lg>mx)g*=mx/max(lg,1e-20);return normalize(ad*n-g+n*1e-14);}`;
/* el corte: hasta 3 zonas quitadas; cada zona es el espacio donde se cumplen sus 3 planos a la vez (en mm del motor) */
export const NZ=3;const uniC={uZ:{value:Array.from({length:NZ*3},()=>new THREE.Vector4(0,0,0,1))},uCam:{value:V3()},uVP:{value:M4()},uMI:{value:M4()},uMN:{value:new THREE.Matrix3()},uMV:{value:M4()},uPre:{value:null}};
/* zonas: lista de listas de [nx,ny,nz,d] → se quita donde n·p>d en todos. Sin zonas, nada se corta */
export function cortar(zonas=[]){const Z=uniC.uZ.value;for(let r=0;r<NZ;r++)for(let i=0;i<3;i++){const z=zonas[r],q=z?(z[i]||[0,0,0,-1]):[0,0,0,1];Z[r*3+i].set(...q);}}
cortar();
const CORTE=`uniform vec4 uZ[${NZ*3}];uniform vec3 uCam;uniform sampler2D uPre;uniform mat4 uVP,uMV;uniform mat3 uMN;varying vec3 vPm;
  bool quitado(vec3 p){for(int r=0;r<${NZ};r++){if(dot(uZ[r*3].xyz,p)>uZ[r*3].w&&dot(uZ[r*3+1].xyz,p)>uZ[r*3+1].w&&dot(uZ[r*3+2].xyz,p)>uZ[r*3+2].w)return true;}return false;}
  /* última salida del rayo de una zona quitada antes de llegar a tf: ahí está la cara cortada */
  float tapa(vec3 o,vec3 d,float tf,out vec3 n){float T=-1.;n=vec3(0.);for(int r=0;r<${NZ};r++){float a=-1e9,b=1e9;vec3 q=vec3(0.);for(int i=0;i<3;i++){vec4 z=uZ[r*3+i];float dn=dot(z.xyz,d),f=dot(z.xyz,o)-z.w;if(abs(dn)<1e-7){if(f<=0.)b=-1e9;}else{float t=-f/dn;if(dn>0.)a=max(a,t);else if(t<b){b=t;q=z.xyz;}}}if(b>a&&b>T&&b<tf+.02){T=b;n=q;}}return T;}`;
const LFB=THREE.ShaderChunk.lights_fragment_begin,cambia=(t,a,b)=>{if(!t.includes(a))throw new Error('cambió three: '+a);return t.replaceAll(a,b);};
export function metal({color=0xffffff,met=1,rug=.4,maq=0xc9ccd0,rugM=.30,bulto=0,corta=false,colorCorte=0xd8402c,anis=0,capa=0,sucio=.0,crudo=false,lado=THREE.FrontSide,env=1,rugoRuido=.10}={}){
  const m=new THREE.MeshPhysicalMaterial({color,metalness:met,roughness:rug,side:corta?THREE.DoubleSide:lado,envMapIntensity:env,clearcoat:capa,clearcoatRoughness:.18});const u={...uniC,uMaq:{value:new THREE.Color(maq)},uCC:{value:new THREE.Color(colorCorte)},uCalor:{value:0},uLuz:{value:new THREE.Color(0,0,0)}};m.userData.u=u;m.userData.corta=corta;
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aMaq;varying float vMaq,vEx;varying vec3 vPo;varying vec3 vPm;uniform mat4 uMI;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMaq=aMaq.x;vEx=aMaq.y;vPo=position;{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvPm=(uMI*modelMatrix*q).xyz;}');
    let f=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vMaq,vEx;varying vec3 vPo;uniform vec3 uMaq,uCC;uniform float uCalor;${RUIDO}${corta?CORTE:'varying vec3 vPm;'}`);
    f=f.replace('void main() {',`void main() {vec3 vVP=vViewPosition;bool tp=false;vec3 tn=vec3(0.),tpos=vPm;${corta?`float fz=fwidth(gl_FragCoord.z);if(quitado(vPm))discard;gl_FragDepth=gl_FragCoord.z;if(!gl_FrontFacing){if(gl_FragCoord.z>texelFetch(uPre,ivec2(gl_FragCoord.xy),0).x+4e-6+fz)discard;vec3 d=vPm-uCam;float L=length(d);d/=L;float t=tapa(uCam,d,L,tn);if(t>0.){tp=true;tpos=uCam+d*t;vec4 c=uVP*vec4(tpos,1.);gl_FragDepth=c.z/c.w*.5+.5;vVP=-(uMV*vec4(tpos,1.)).xyz;}}`:''}`);
    f=f.replace('#include <color_fragment>',`#include <color_fragment>\nfloat mq=smoothstep(.3,.7,vMaq),cru=${crudo?'1.-smoothstep(.17,.23,vEx)':'0.'};${crudo?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.108,.105),cru);':''}diffuseColor.rgb=mix(diffuseColor.rgb,uMaq,mq);float mu=rr(vPo*.021)*.6+rr(vPo*.07)*.4;diffuseColor.rgb*=mix(1.,.80+.36*mu,${sucio.toFixed(2)}*(1.-mq*.5));
      ${corta?'if(tp){float g=rr(tpos*1.9)*.5+rr(tpos*.35)*.5;diffuseColor.rgb=uCC*(.93+.12*g);}':''}`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(roughness,.62,cru),${rugM.toFixed(3)},mq)+(rr(vPo*.16)-.5)*${rugoRuido.toFixed(3)}*(1.-mq);${corta?'if(tp)roughnessFactor=.62;':''}`)
     .replace('#include <metalnessmap_fragment>',`float metalnessFactor=mix(mix(metalness,.35,cru),1.,mq);${corta?'if(tp)metalnessFactor=0.;':''}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${bulto?`{float e=1.-smoothstep(.25,.9,fwidth(vPo.x)+fwidth(vPo.y)+fwidth(vPo.z));float h=(rr(vPo*1.1)*.6+rr(vPo*2.3)*.4)*${bulto.toFixed(3)}*(1.-mq)*e;normal=bultos(-vViewPosition,normal,h*.001);}`:''}${anis?`{float e=1.-smoothstep(.1,.5,fwidth(vPo.y));normal=normalize(normal+(rr(vec3(vPo.y*9.,vPo.y*3.,1.))-.5)*${anis.toFixed(3)}*e*vec3(0.,1.,0.));}`:''}
      ${corta?'if(tp){normal=normalize(uMN*tn);}':''}`)
     .replace('#include <aomap_fragment>',`{float o=mix(.30,1.,smoothstep(.0,.42,vEx));${corta?'if(tp)o=1.;':''}reflectedLight.indirectSpecular*=o;reflectedLight.indirectDiffuse*=mix(1.,o,.7);reflectedLight.directSpecular*=mix(1.,o,.4);}`)
     .replace('#include <lights_fragment_begin>',corta?cambia(LFB,'vViewPosition','vVP'):LFB)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{float k=clamp(uCalor,0.,1.);totalEmissiveRadiance+=vec3(1.,.22*k+.05,.02)*k*k*1.6;}`);
    if(capa&&corta)f=f.replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>\nif(tp){clearcoatNormal=normal;}');
    s.fragmentShader=f;};
  m.customProgramCacheKey=()=>['m8',corta,crudo,bulto,anis,sucio,rugM,rugoRuido,capa>0].join('|');return m;}
/* sombra que también respeta el corte */
export function sombraCorte(){const m=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,uniC);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPm;uniform mat4 uMI;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvPm=(uMI*modelMatrix*q).xyz;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+CORTE).replace('void main() {','void main() {if(quitado(vPm))discard;');};return m;}
/* vidrio: casi invisible de frente y con filo de luz en las orillas. Solo aparece del lado que el "escáner" ya pasó (uG) */
const uniG={uG:{value:new THREE.Vector4(0,0,1,1e9)},uGk:{value:1},uGb:{value:34}};
const VVI=`varying vec3 vN,vV,vPm;uniform mat4 uMI;void main(){vec4 q=vec4(position,1.);vec3 n=normal;vPm=(uMI*modelMatrix*q).xyz;vec4 p=modelViewMatrix*q;vN=normalMatrix*n;vV=-p.xyz;gl_Position=projectionMatrix*p;}`;
export function vidrio({color=0xbfe6f2,fuerza=.75,base=.05,pot=2.6,modo='cara'}={}){const u={uC:{value:new THREE.Color(color)},uF:{value:fuerza},uB:{value:base},uMI:uniC.uMI,...uniG};
  if(modo==='hondo')return new THREE.ShaderMaterial({uniforms:u,colorWrite:false,depthWrite:true,transparent:true,side:THREE.DoubleSide,vertexShader:VVI,fragmentShader:'uniform vec4 uG;varying vec3 vPm;void main(){if(dot(uG.xyz,vPm)<uG.w)discard;gl_FragColor=vec4(0.);}'});
  const ad=modo==='dentro';return new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthFunc:THREE.LessEqualDepth,side:ad?THREE.DoubleSide:THREE.FrontSide,blending:ad?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:VVI,
    fragmentShader:`uniform vec3 uC;uniform vec4 uG;uniform float uF,uB,uGk,uGb;varying vec3 vN,vV,vPm;void main(){float e=dot(uG.xyz,vPm)-uG.w;if(e<0.)discard;vec3 n=normalize(vN),v=normalize(vV);float f=1.-abs(dot(n,v));float a=uB+uF*pow(f,${pot.toFixed(2)});
      vec3 r=reflect(-v,n);float br=smoothstep(.80,.98,r.y)*.30+smoothstep(.90,.99,-r.x*.75+r.y*.55+r.z*.3)*.35;vec3 c=uC*(.70+.8*pow(f,4.));${ad?'':'c+=br;a+=br*.55;'}float s=exp(-e/uGb);c=mix(c,vec3(.55,.95,1.)*1.7,s*.85);a+=s*${ad?'.10':'.42'};gl_FragColor=vec4(c,clamp(a,0.,1.)*uGk);}`});}

/* ---------- armar ---------- */
const uniP={value:Array.from({length:9},()=>new THREE.Vector2(-1,0))};
export function crearMotor(G,{pintura=0x1f6fb2,corteBloque=0xd9432f,corteCulata=0xf0a52c}={}){
  const g=new THREE.Group();g.scale.setScalar(.001);const F=new THREE.Group(),K=new THREE.Group();g.add(F,K);const P={};
  const mt={bloque:metal({color:pintura,met:0,rug:.42,bulto:.55,corta:true,crudo:true,colorCorte:corteBloque,capa:.55,sucio:.35,maq:0xaeb3b8,rugM:.34}),culata:metal({color:pintura,met:0,rug:.42,bulto:.55,corta:true,crudo:true,colorCorte:corteCulata,capa:.55,sucio:.35,maq:0xb4b9be,rugM:.33}),
    bancada:metal({color:0x4a4f55,met:.6,rug:.55,bulto:.5,sucio:.4}),forjado:metal({color:0x9a9fa6,met:1,rug:.36,maq:0xd4d7da,rugM:.16,sucio:.5}),ciguenal:metal({color:0x8b9097,met:1,rug:.38,maq:0xc6cad0,rugM:.2,sucio:.45}),biela:metal({color:0x8f959d,met:1,rug:.42,maq:0xcfd3d7,rugM:.22,bulto:.2,sucio:.5}),
    aluminio:metal({color:0xd9dce0,met:1,rug:.36,maq:0xdfe2e6,rugM:.34,anis:.10,sucio:.25}),anillo:metal({color:0x5d6166,met:1,rug:.3,maq:0x74797f,rugM:.28}),bronce:metal({color:0xd0a264,met:1,rug:.3,maq:0xd6ab70,rugM:.28}),acero:metal({color:0xb9bdc2,met:1,rug:.24,maq:0xc8ccd1,rugM:.2,sucio:.2}),negro:metal({color:0x2b2e33,met:.9,rug:.42,maq:0x3a3e44,rugM:.4}),
    levas:metal({color:0x9da3aa,met:1,rug:.26,maq:0xb7bcc3,rugM:.2,sucio:.2}),resorte:metal({color:0x9fb3c9,met:1,rug:.3,maq:0xa9bdd2,rugM:.28}),valvulaA:metal({color:0xbfc6ce,met:1,rug:.24,maq:0xc9d0d8,rugM:.2}),valvulaE:metal({color:0xb49a82,met:1,rug:.3,maq:0xbda48d,rugM:.26}),porcelana:metal({color:0xf6f4ee,met:0,rug:.18,maq:0xf6f4ee,capa:.6}),cromo:metal({color:0xe9edf0,met:1,rug:.09,maq:0xe9edf0,rugM:.09,corta:true,colorCorte:0xf3d36b,rugoRuido:0}),multiple:metal({color:0xb9bec4,met:1,rug:.46,bulto:.35,corta:true,colorCorte:0x35b38a,sucio:.35,maq:0xc6cbd0,rugM:.3}),carbu:metal({color:0xcaa55a,met:1,rug:.40,bulto:.2,corta:true,colorCorte:0xf6d97a,sucio:.4}),papel:metal({color:0xf3e3b5,met:0,rug:.85,maq:0xf3e3b5,corta:true,colorCorte:0xfff0c4,rugoRuido:0}),hule:metal({color:0x17181b,met:0,rug:.62,maq:0x17181b,corta:true,colorCorte:0x2a2c30,rugoRuido:.05}),
    carter:metal({color:pintura,met:0,rug:.36,corta:true,crudo:true,colorCorte:0xf3d36b,capa:.6,sucio:.25}),tapaD:metal({color:0xcfd4d9,met:1,rug:.24,corta:true,colorCorte:0xf3d36b,bulto:.12,sucio:.15}),damper:metal({color:0x23262b,met:.7,rug:.4,maq:0xb9bec4,rugM:.25,corta:true,colorCorte:0x9aa1a8}),polea:metal({color:0xc3c8cd,met:1,rug:.2,maq:0xc8cdd2,rugM:.18,corta:true,colorCorte:0xf3d36b}),rojo:metal({color:0xc4261f,met:0,rug:.3,maq:0xc4261f,capa:.5,corta:true,colorCorte:0xf08a6a,rugoRuido:0}),poleaE:metal({color:0xc3c8cd,met:1,rug:.2,maq:0xc8cdd2,rugM:.18}),rojoE:metal({color:0xc4261f,met:0,rug:.3,maq:0xc4261f,capa:.5,rugoRuido:0}),cable:metal({color:0xd42a22,met:0,rug:.42,maq:0xd42a22,capa:.25,rugoRuido:0}),bota:metal({color:0x202226,met:0,rug:.5,maq:0x202226,rugoRuido:0}),escape:metal({color:0xb7b2aa,met:1,rug:.26,maq:0xb7b2aa,rugM:.24,sucio:.35}),tornillo:metal({color:0xb9bdc2,met:1,rug:.3,maq:0xc8ccd1,rugM:.26,corta:true,colorCorte:0xb9bdc2}),agua:metal({color:0x2aa7f0,met:0,rug:.2,corta:true,colorCorte:0x27a9ff,rugoRuido:0}),aceite:metal({color:0xd98a12,met:0,rug:.12,corta:true,colorCorte:0xe59a18,rugoRuido:0,capa:.8}),faja:metal({color:0x1b1c1f,met:0,rug:.7,maq:0x1b1c1f}),
    dorado:metal({color:0xe0b45c,met:1,rug:.25,maq:0xe0b45c})};
  for(const k of ['porcelana'])mt[k].onBeforeCompile=()=>{};mt.porcelana.customProgramCacheKey=()=>'porc';
  {const m=mt.cable,v=m.onBeforeCompile;const uP=uniP;m.onBeforeCompile=(s)=>{v(s);s.uniforms.uPul=uP;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aS;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vS;uniform vec2 uPul[9];').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{int k=int(floor(vS*.5+.0001));float u=vS-float(k)*2.;vec2 q=uPul[k];float d=(u-q.x)/.075;totalEmissiveRadiance+=vec3(.55,.85,1.)*q.y*(exp(-d*d)*5.+exp(-d*d*.12)*.5*step(u,q.x));}');};m.customProgramCacheKey=()=>'cable8';}
  const sc=sombraCorte(),som=(o,c)=>{o.castShadow=o.receiveShadow=true;if(c){o.customDepthMaterial=sc;}o.frustumCulled=false;return o;};
  const una=(k,m,pa=F,c=false)=>{if(!G[k]){return null;}const o=som(new THREE.Mesh(G[k],mt[m]),c);o.name=k;pa.add(o);P[k]=o;return o;};
  const varias=(k,m,n,c=false,nom=k)=>{if(!G[k])return null;const o=som(new THREE.InstancedMesh(G[k],mt[m],n),c);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.name=nom;K.add(o);P[nom]=o;return o;};
  const MB=(b)=>M4().makeBasis(V3(b*R2,-R2,0),V3(b*R2,R2,0),V3(0,0,b)).setPosition(b*R2*D,R2*D,b*OFF),MBs={1:MB(1),'-1':MB(-1)},T=(x,y,z)=>M4().makeTranslation(x,y,z),RZ=(a)=>M4().makeRotationZ(a);
  una('bloque','bloque',F,true);una('tapones','bronce');una('bancadas','bancada');una('pernos_bancada','negro');una('cojinetes_bancada','bronce');una('agua_bloque','agua',F,true);una('aceite','aceite',F,true);if(G.agua_culata)for(const b of [1,-1]){const o=una('agua_culata','agua',F,true);o.matrixAutoUpdate=false;o.matrix.copy(MBs[b]);P['agua_culata'+b]=o;}
  if(G.culata)for(const b of [1,-1]){const o=una('culata','culata',F,true);o.matrixAutoUpdate=false;o.matrix.copy(MBs[b]);P['culata'+b]=o;}
  const cg=new THREE.Group(),lv=new THREE.Group();lv.position.y=CAMY;K.add(cg,lv);una('ciguenal','ciguenal',cg);una('arbol','levas',lv);una('levas','levas',lv);P.cg=cg;P.lv=lv;
  const N8=[['biela','biela'],['cojinete','bronce'],['pernos_biela','negro'],['piston','aluminio'],['anillos','anillo'],['anillo_aceite','anillo'],['perno','acero'],['bujia','acero'],['bujia_blanca','porcelana'],['bujia_punta','dorado']];for(const [k,m] of N8)varias(k,m,8);
  varias('valvula_a','valvulaA',8);varias('valvula_e','valvulaE',8);for(const [k,m] of [['platillo','acero'],['balancin','acero'],['bola','negro'],['birlo','negro'],['buzo','acero']])varias(k,m,16);
  /* varillas de empuje y resortes, hechos aquí porque cambian de largo */
  G.varilla=(()=>{const q=new THREE.LatheGeometry([[0,-4.2],[2.4,-3.4],[4,-1.2],[4,1],[4,L0-1],[4,L0+1.2],[2.4,L0+3.4],[0,L0+4.2]].map(p=>new THREE.Vector2(...p)),14);q.setAttribute('aMaq',new THREE.BufferAttribute(new Uint8Array(q.attributes.position.count*4).fill(255),4,true));return q;})();varias('varilla','acero',16);
  {/* resorte: aC = altura del alambre a lo largo (0 a 1) para poder apretarlo sin aplastar el alambre */
    const vu=6.2,na=150,nb=8,r=2.15,Rr=13.6,p=[],no=[],c=[],ix=[],H=1;for(let i=0;i<=na;i++){const u=i/na,a=u*vu*Math.PI*2,h=u<.12?u*.35:u>.88?1-(1-u)*.35:(.042+(u-.12)*(1-.084)/.76);for(let j=0;j<nb;j++){const f=j/nb*Math.PI*2,x=Rr+r*Math.cos(f),y=r*Math.sin(f);p.push(x*Math.cos(a),y,x*Math.sin(a));no.push(Math.cos(f)*Math.cos(a),Math.sin(f),Math.cos(f)*Math.sin(a));c.push(h);if(i<na){const q=i*nb+j,s=i*nb+(j+1)%nb;ix.push(q,q+nb,s,s,q+nb,s+nb);}}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));q.setAttribute('aC',new THREE.Float32BufferAttribute(c,1));q.setAttribute('aMaq',new THREE.BufferAttribute(new Uint8Array(c.length*4).fill(255),4,true));q.setIndex(ix);const aH=new THREE.InstancedBufferAttribute(new Float32Array(16),1).setUsage(THREE.DynamicDrawUsage);q.setAttribute('aH',aH);
    const ap=(m)=>{const v=m.onBeforeCompile;m.onBeforeCompile=(s)=>{v&&v.call(m,s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aC,aH;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=2.15+aC*(aH-4.3);');};const k=m.customProgramCacheKey?.()||'';m.customProgramCacheKey=()=>k+'res';return m;};
    ap(mt.resorte);const o=som(new THREE.InstancedMesh(q,mt.resorte,16));o.customDepthMaterial=ap(new THREE.MeshDepthMaterial());K.add(o);P.resorte=o;P.aH=aH;}
  /* ---------- lo de afuera ---------- */
  const A=new THREE.Group();g.add(A);const af=(k,m,c=true,pa=A)=>una(k,m,pa,c);
  for(const b of [1,-1])for(const [k,m,c] of [['tapa_valvulas','cromo',true],['brida_escape','polea',true]])if(G[k]){const o=af(k,m,c);o.matrixAutoUpdate=false;o.matrix.copy(MBs[b]);P[k+b]=o;}
  if(G.tapon_aceite){const o=af('tapon_aceite','negro',false);o.matrixAutoUpdate=false;o.matrix.copy(MBs[1]);}
  af('multiple','multiple');af('carburador','carbu');af('filtro_base','cromo');af('filtro_papel','papel');af('filtro_aro','hule');af('filtro_tapa','cromo');af('mariposa_tuerca','polea',false);af('carter','carter');af('pernos_carter','tornillo');af('bomba','bancada',false,F);
  af('tapa_distribucion','tapaD');af('bomba_agua','tapaD');af('volante','acero',false,cg);af('corona','negro',false,cg);af('damper','damper',true,cg);af('damper_hule','hule',true,cg);af('polea_ciguenal','polea',true,cg);af('distribuidor','poleaE',false);af('distribuidor_tapa','rojoE',false);
  {const o=af('polea_agua','polea');if(o)o.position.y=176;P.pAgua=o;}
  const ALT=[205,228];{const o=af('alternador','tapaD');if(o)o.position.set(ALT[0],ALT[1],0);const q=af('polea_alternador','polea');if(q)q.position.set(ALT[0],ALT[1],0);P.pAlt=q;}
  const dg=new THREE.Group();dg.position.set(-25,0,-206);A.add(dg);for(const [k,m] of [['distribuidor_eje','acero'],['rotor','hule']]){const o=af(k,m,false,dg);if(o)o.position.set(25,0,206);}P.dg=dg;
  una('pinon_ciguenal','acero',cg);una('pinon_leva','acero',lv);
  const maqT=(q,v=255)=>{q.setAttribute('aMaq',new THREE.BufferAttribute(new Uint8Array(q.attributes.position.count*4).fill(v),4,true));q.deleteAttribute('uv');return q;};
  const tubo=(pts,ra,ns=60,nr=14,ten=.5)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(...p)),false,'centripetal',ten),q=new THREE.TubeGeometry(cv,ns,ra,nr,false);return maqT(q);};
  const gb=(b,x,y,z)=>V3(x,y,z).applyMatrix4(MBs[b]);
  /* escapes: cuatro tubos por lado que se juntan en uno */
  const HE=[],HP={};for(const b of [1,-1]){const L=VAL.filter(v=>v.b===b&&v.t==='E').map(v=>({n:v.n,p:gb(b,88,40,v.zl)})).sort((u,v)=>v.p.z-u.p.z);L.forEach(({n,p},k)=>{const o=[[21,-21],[21,21],[-21,-21],[-21,21]][k],xo=V3(b*R2,-R2,0),xc=b*222+b*o[0],yc=-34+o[1];const pts=[p.clone(),p.clone().addScaledVector(xo,16),p.clone().addScaledVector(xo,34).add(V3(b*2,-6,-10)),V3(b*(286-k*4),62-(3-k)*22,p.z-46),V3(b*(262-k*2)+b*o[0]*.5,(3-k)*-14+18+o[1]*.4,Math.min(p.z-120,-150+(3-k)*18)),V3(xc,yc,-252),V3(xc,yc,-300)];HP[n]=pts;HE.push(tubo(pts,19.4,90,18));});
    const lc=new THREE.LatheGeometry([[43,0],[43,34],[38,66],[33,96],[33,130],[47,130],[47,140],[31,140],[31,96],[36,66],[41,34],[41,0],[43,0]].map(p=>new THREE.Vector2(...p)),36);lc.rotateX(-Math.PI/2);lc.translate(b*222,-34,-286);HE.push(maqT(lc));}
  G.escapes=mergeGeometries(HE);af('escapes','escape',false);P.HP=HP;
  /* cables de bujía en el orden real de explosión, alrededor de la tapa del distribuidor */
  const CA=[],BO=[],WP={};ORDEN.forEach((n,k)=>{const al=(k*45+20)*rad,{b,j}=cil(n),i=b>0?j:3-j,zl=CIL[i]-(i%2?-1:1)*7.5,x=-25+27*Math.sin(al),z=-206-27*Math.cos(al),t0=V3(x,374,z),pf=gb(b,86,58.5,zl),dir=V3(.79,.61,0).transformDirection(MBs[b]);const e=(k%4)*5,zg=pf.z,p1=gb(b,-128+e,176,b*(Math.min(zg,-150)-b*OFF));p1.z=Math.min(zg-20,-168)-e;
    const pts=[t0,V3(x+(x+25)*.5,408,z+(z+206)*.5),p1,...(zg>-120?[gb(b,-112+e,170,b*(zg-b*OFF)-b*40)]:[]),gb(b,-74,170,b*(zg-b*OFF)),gb(b,-8,170,b*(zg-b*OFF)),gb(b,58,140,b*(zg-b*OFF)),pf.clone().addScaledVector(dir,46),pf.clone().addScaledVector(dir,18)];WP[n]=pts;CA.push(tubo(pts,4.1,110,9));
    const bo=new THREE.CylinderGeometry(6.4,8.6,40,14);bo.translate(0,20,0);bo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),dir));bo.translate(pf.x-dir.x*14,pf.y-dir.y*14,pf.z);BO.push(maqT(bo.toNonIndexed().index?bo:bo));const b2=new THREE.CylinderGeometry(5.4,8,26,12);b2.translate(x,381,z);BO.push(maqT(b2));});
  {const bo=tubo([[-25,374,-206],[-25,402,-206],[-60,412,-214],[-96,372,-232]],4.1,40,9);CA.push(bo);const b2=new THREE.CylinderGeometry(5.4,8,26,12);b2.translate(-25,383,-206);BO.push(maqT(b2));const co=new THREE.CylinderGeometry(26,26,86,24);co.translate(-104,322,-236);BO.push(maqT(co));}
  CA.forEach((q,k)=>{const n=q.attributes.position.count,a=new Float32Array(n),nr=10;for(let i=0;i<n;i++)a[i]=k*2+Math.floor(i/nr)/(n/nr-1);q.setAttribute('aS',new THREE.BufferAttribute(a,1));});G.cables=mergeGeometries(CA);G.botas=mergeGeometries(BO);af('cables','cable',false);af('botas','bota',false);P.WP=WP;
  /* cadena de distribución: da una vuelta de leva por cada dos de cigüeñal */
  const PC=9.49,r1=18*PC/2/Math.PI,r2=36*PC/2/Math.PI,be=Math.asin((r2-r1)/CAMY),Lt=CAMY*Math.cos(be),a1=(Math.PI-2*be)*r1,a2=(Math.PI+2*be)*r2,LC=2*Lt+a1+a2,NL=Math.round(LC/PC);
  const cad=(s)=>{s=((s%LC)+LC)%LC;/* empieza abajo a la izquierda del piñón de leva y gira como el reloj, visto de frente */
    if(s<a2){const t=-Math.PI/2-be+s/r2;return [r2*Math.sin(t),CAMY+r2*Math.cos(t),-t];}s-=a2;const u=Math.PI/2+be;if(s<Lt){const f=s/Lt,x0=r2*Math.sin(u),y0=CAMY+r2*Math.cos(u),x1=r1*Math.sin(u),y1=r1*Math.cos(u);return [x0+(x1-x0)*f,y0+(y1-y0)*f,-u];}s-=Lt;if(s<a1){const t=u+s/r1;return [r1*Math.sin(t),r1*Math.cos(t),-t];}s-=a1;const w=-Math.PI/2-be,f=s/Lt,x0=r1*Math.sin(w),y0=r1*Math.cos(w),x1=r2*Math.sin(w),y1=CAMY+r2*Math.cos(w);return [x0+(x1-x0)*f,y0+(y1-y0)*f,-w];};
  {const L=[];const ro=new THREE.CylinderGeometry(3.05,3.05,13,12);ro.rotateX(Math.PI/2);ro.translate(-PC/2,0,0);L.push(maqT(ro));const sh=new THREE.Shape();const R=4.2,h=PC/2;sh.absarc(-h,0,R,Math.PI/2,Math.PI*1.5);sh.quadraticCurveTo(0,-R*.55,h,-R);sh.absarc(h,0,R,-Math.PI/2,Math.PI/2);sh.quadraticCurveTo(0,R*.55,-h,R);const pl=new THREE.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:false,curveSegments:8});for(const z of [-7,5.7]){const q=pl.clone();q.translate(0,0,z);L.push(maqT(q));}G.eslabon=mergeGeometries(L.map(q=>q.index?q.toNonIndexed():q));const o=som(new THREE.InstancedMesh(G.eslabon,mt.negro,NL));K.add(o);P.eslabon=o;}
  /* faja: rodea las tres poleas */
  {const C=[[0,0,72],[0,176,68],[ALT[0],ALT[1],31]],N=220,p=[],ix=[],S=[[-3.6,-4.5],[-3.6,4.5],[3.2,6],[3.2,-6]],Q=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI,u=[Math.cos(t),Math.sin(t)];let m=-1e9,q=null;for(const c_ of C){const h=c_[0]*u[0]+c_[1]*u[1]+c_[2];if(h>m){m=h;q=c_;}}Q.push([q[0]+q[2]*u[0],q[1]+q[2]*u[1],u]);}
    const no=[];for(let i=0;i<N;i++){const [x,y,u]=Q[i];for(let k=0;k<4;k++){const [a,z]=S[k];p.push(x+u[0]*a,y+u[1]*a,332.5+z);}}for(let i=0;i<N;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4,c1=((i+1)%N)*4+k,d=((i+1)%N)*4+(k+1)%4;ix.push(a,b,c1,b,d,c1);}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setIndex(ix);const nq=q.toNonIndexed();nq.computeVertexNormals();G.faja=maqT(nq.clone());G.faja.attributes.uv&&0;af('faja','faja',false);mt.faja.side=THREE.DoubleSide;}
  P.A=A;
  /* fijas del tren de válvulas y bujías */
  VAL.forEach((v,i)=>{const b=M4().copy(MBs[v.b]).multiply(T(C0[0],C0[1],v.zl)).multiply(RZ(TI));v.m=b;P.birlo?.setMatrixAt(i,M4().copy(b).multiply(T(TUR[0],0,0)));P.bola?.setMatrixAt(i,M4().copy(b).multiply(T(TUR[0],TUR[1]+4,0)));});
  for(let n=1;n<=8;n++){const {b,j}=cil(n),i=b>0?j:3-j,zl=CIL[i]-(i%2?-1:1)*7.5,m=M4().copy(MBs[b]).multiply(T(29,15.5,zl)).multiply(RZ(-53*rad));for(const k of ['bujia','bujia_blanca','bujia_punta'])P[k]?.setMatrixAt(n-1,m);}
  const e={};
  function poner(phi){e.phi=phi;cg.rotation.z=-phi*rad;lv.rotation.z=-phi*rad/2;dg.rotation.y=Math.PI/2-(phi/2+20)*rad;if(P.pAgua)P.pAgua.rotation.z=-phi*rad*72/68;if(P.pAlt)P.pAlt.rotation.z=-phi*rad*72/31;{const s0=phi*rad*r1;for(let i=0;i<NL;i++){const q=cad(s0+i*LC/NL),q2=cad(s0+(i+1)*LC/NL),m=RZ(Math.atan2(q2[1]-q[1],q2[0]-q[0]));m.setPosition((q[0]+q2[0])/2,(q[1]+q2[1])/2,252.5);P.eslabon.setMatrixAt(i,m);}}
    for(let n=1;n<=8;n++){const {b,j,z}=cil(n),q=piston(n,phi),px=RC*Math.sin(q.a),py=RC*Math.cos(q.a),wx=q.s*Math.sin(q.be),wy=q.s*Math.cos(q.be),m=RZ(Math.atan2(-(wx-px),wy-py)).setPosition(px,py,ZP[j]+b*11.95);for(const k of ['biela','cojinete','pernos_biela'])P[k]?.setMatrixAt(n-1,m);const m2=RZ(-q.be).setPosition(wx,wy,z);for(const k of ['piston','anillos','anillo_aceite','perno'])P[k]?.setMatrixAt(n-1,m2);}
    ORDEN.forEach((n,k)=>{const c=ciclo(n,phi),u=(c-655)/40;uniP.value[k].set(u,u>-.15&&u<1.2?1:0);});{const u=((phi+65)%90)/45;uniP.value[8].set(1-u,u>-.1&&u<1.1?1:0);}
    let ia=0,ie=0;VAL.forEach((v,i)=>{const l=buzoAlza(v.fase-phi/2),[t,w]=balancin(l);v.l=l;v.w=w;const mv=M4().copy(v.m).multiply(T(0,-w,0));if(v.t==='A')P.valvula_a?.setMatrixAt(ia++,mv);else P.valvula_e?.setMatrixAt(ie++,mv);P.platillo?.setMatrixAt(i,mv);P.balancin?.setMatrixAt(i,M4().copy(v.m).multiply(T(TUR[0],TUR[1],0)).multiply(RZ(t)));
      P.resorte.setMatrixAt(i,M4().copy(v.m).multiply(T(0,ASEAT,0)));P.aH.setX(i,ARES-1-ASEAT-w);P.buzo?.setMatrixAt(i,M4().copy(MBs[v.b]).multiply(T(XL,Y0+l,v.zl)));const c=copa(t),x0=XL,y0=Y0+PIE+l;P.varilla.setMatrixAt(i,M4().copy(MBs[v.b]).multiply(RZ(Math.atan2(-(c[0]-x0),c[1]-y0)).setPosition(x0,y0,v.zl)));});P.aH.needsUpdate=true;
    K.traverse(o=>{if(o.isInstancedMesh)o.instanceMatrix.needsUpdate=true;});}
  /* paso previo del corte: guarda la profundidad de la primera cara de las piezas que se cortan */
  const pre=new THREE.Scene(),mpre=new THREE.ShaderMaterial({uniforms:uniC,side:THREE.DoubleSide,colorWrite:false,vertexShader:'varying vec3 vPm;uniform mat4 uMI;void main(){vec4 q=modelMatrix*vec4(position,1.);vPm=(uMI*q).xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:CORTE+'void main(){if(quitado(vPm))discard;gl_FragColor=vec4(1.);}'});let rt=null,ec=null;
  function previo(r,cam,W,H){if(!ec){ec=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material.userData.corta){const m=new THREE.Mesh(o.geometry,mpre);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.frustumCulled=false;pre.add(m);ec.push([m,o]);}});pre.matrixWorldAutoUpdate=false;}
    if(!rt||rt.width!==W||rt.height!==H){rt?.dispose();const d=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;rt=new THREE.WebGLRenderTarget(W,H,{depthTexture:d,depthBuffer:true});}
    for(const [m,o] of ec){m.visible=o.visible&&(o.parent?.visible??true);m.matrixWorld.copy(o.matrixWorld);}uniC.uPre.value=null;const a=r.getRenderTarget(),ss=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(rt);r.clear();r.render(pre,cam);r.setRenderTarget(a);r.shadowMap.autoUpdate=ss;uniC.uPre.value=rt.depthTexture;}
  /* llamar justo antes de dibujar: lleva la cámara a los milímetros del motor para el corte */
  function antes(cam,r,W,H){g.updateMatrixWorld(true);cam.updateMatrixWorld();const inv=uniC.uMI.value.copy(g.matrixWorld).invert();uniC.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);uniC.uMV.value.copy(cam.matrixWorldInverse).multiply(g.matrixWorld);uniC.uVP.value.copy(cam.projectionMatrix).multiply(uniC.uMV.value);uniC.uMN.value.getNormalMatrix(uniC.uMV.value);if(r)previo(r,cam,W,H);}
  /* ---------- modo vidrio: un escáner pasa de adelante hacia atrás y el metal se vuelve transparente ---------- */
  const VI=new THREE.Group();VI.visible=false;g.add(VI);
  {const mH=vidrio({modo:'hondo'}),tono={bloque:[0xa9dcff,.80,.035],culata:[0xffe2a8,.75,.035],carter:[0xa9dcff,.80,.04],multiple:[0xbff5dc,.70,.03],tapa_valvulas:[0xf4fbff,.85,.05],tapa_distribucion:[0xe8f2f8,.70,.03],carburador:[0xffe0a0,.75,.05],filtro_tapa:[0xffffff,.80,.05],filtro_base:[0xffffff,.70,.03],filtro_papel:[0xfff0c4,.45,.05]};
    const pon=(ge,M,[co,f,b],hondo=true)=>{const A=[[vidrio({color:co,fuerza:f*.16,base:0,pot:3.2,modo:'dentro'}),19],...(hondo?[[mH,20]]:[]),[vidrio({color:co,fuerza:f,base:b}),21]];for(const [m,ro] of A){const o=new THREE.Mesh(ge,m);o.matrixAutoUpdate=false;o.matrix.copy(M);o.renderOrder=ro;o.frustumCulled=false;VI.add(o);}};const I=M4();
    for(const k in tono)if(G[k]){if(k==='culata'||k==='tapa_valvulas')for(const b of [1,-1])pon(G[k],MBs[b],tono[k]);else pon(G[k],I,tono[k]);}}
  const OCULTA=['faja'];
  /* k: 0 = todo de metal, 1 = todo de vidrio */
  function cristal(k){VI.visible=k>0;const z=372-k*760;uniG.uG.value.set(0,0,1,k>0?z:1e9);for(const n of OCULTA)if(P[n])P[n].visible=z>326||k<=0;if(k>0)cortar([[[0,0,1,z]]]);else cortar([]);return z;}
  /* piezas de adelante que estorban cuando se parte el motor para verlo por dentro */
  const ADELANTE=['faja','polea_agua','alternador','polea_alternador','bomba_agua','damper','damper_hule','polea_ciguenal','tapa_distribucion'];
  const sinFrente=(si)=>{for(const n of ADELANTE)if(P[n])P[n].visible=!si;};
  poner(0);return {g,F,K,P,mt,MBs,poner,antes,cristal,sinFrente,VI,e,G,uniG};}
export {C0,TUR,CIL,DZ,L0,rz,aB,MBx};const MBx=null;
