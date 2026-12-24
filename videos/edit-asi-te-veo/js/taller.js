/* Usa el mismo "estudio de fotos" del edit de Chepe y Lupe y le agrega: las cosas nuevas (tú, lociones, carritos, celular) y el modo dibujo a tinta.
   window.capa(...)    → fotos con cada luz aparte (igual que en el otro edit)
   window.dibujo(...)  → el mismo modelo pasado a tinta: orilla gruesa, líneas de adentro, sombra suave y dónde queda cada parte en la pantalla */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crearTu} from './tu.js';
import {crearCosas} from './cosas.js';
import {POSES_TU} from './poses.js';
await document.fonts.load('900 100px Marca');
window.CREAR={tu:crearTu,...crearCosas};/* el carro negro, sin la placa de Chepe */
await import('../../edit-chepe-y-lupe/js/capas.js');
const W=window.taller,{s,cam,r,P,CAM,mundo,ponCam,zona,b64}=W;Object.assign(W.POSES,POSES_TU);
Object.assign(CAM,{entero:{d:9.0,y:0.62,fov:14.0,x:0,piso:0.62},cabeza:{d:9.0,y:0.95,fov:5.2,x:0,piso:-0.52},pecho:{d:9.0,y:0.55,fov:4.3,x:0,piso:-0.205},mano:{d:9.0,y:0.70,fov:4.0,x:0.24,piso:-0.40},espalda:{d:7.4,y:0.50,fov:23.6,x:0,piso:0.58},mesa:{d:6.4,y:0.56,fov:21,x:0,piso:0.46}});
/* ---- modo dibujo ---- */
const G=new Map(),mat=(id,side)=>{const k=id+'|'+side;if(!G.has(k))G.set(k,new THREE.ShaderMaterial({side,uniforms:{uId:{value:id}},vertexShader:`#include <common>
#include <skinning_pars_vertex>
varying vec3 vN;varying float vZ;void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vN=transformedNormal;vZ=-mvPosition.z;}`,fragmentShader:'varying vec3 vN;varying float vZ;uniform float uId;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(n.xy,vZ,uId);}'}));return G.get(k);};
const SS=2;let RT=null;const pide=(a,b)=>{const A=Math.ceil(a/128)*128,B=Math.ceil(b/128)*128;if(!RT||RT.A<A||RT.B<B){if(RT){RT.g.dispose();RT.f.dispose();}const a2=Math.max(A,RT?.A||0),b2=Math.max(B,RT?.B||0);RT={A:a2,B:b2,g:new THREE.WebGLRenderTarget(a2*SS,b2*SS,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),f:new THREE.WebGLRenderTarget(a2,b2,{depthBuffer:false}),u8:new Uint8Array(a2*b2*4)};}return RT;};
const q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},R1:{value:3},R2:{value:1.6},sem:{value:0},modo:{value:0},ac:{value:[-9,-9,-9,-9,-9,-9]},pan:{value:-9},ne:{value:-9},tie:{value:1.5},cz:{value:.004}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float R1,R2,sem,modo,ac[6],pan,tie,cz,ne;
  float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  vec3 nn(vec4 c){return vec3(c.xy,sqrt(max(0.,1.-dot(c.xy,c.xy))));}
  void main(){vec2 q0=gl_FragCoord.xy;vec2 tb=(vec2(no(q0/47.+sem*7.1),no(q0/47.+sem*3.7+90.))-.5)*tie*2.+(vec2(no(q0/11.+sem*5.3),no(q0/11.+sem*9.1+40.))-.5)*tie*.5;
    float ex=0.,in_=0.,to=0.,al=0.,a2=0.,pa=0.,nl=0.;float gr=.78+.5*no(q0/60.+sem*2.3);
    for(int k=0;k<4;k++){vec2 o=(vec2(k%2,k/2)-.5)*.5;vec2 p=(q0+tb+o)*2.;vec4 c=texture2D(t,p*px);float dn=c.w>.5?1.:0.;al+=dn;for(int i=0;i<6;i++)if(abs(c.w-ac[i])<.5)a2+=1.;if(abs(c.w-pan)<.5)pa+=1.;if(abs(c.w-ne)<.5)in_+=1.;
      if(dn>.5){vec3 n=nn(c);float l=dot(n,normalize(vec3(-.55,.62,.56)));to+=l*.5+.5;nl+=n.z;}
      if(modo<.5){float e=0.,w=0.;for(int j=0;j<8;j++){float a=float(j)*.785398;vec2 d=vec2(cos(a),sin(a));vec4 s1=texture2D(t,(p+d*R1*gr*2.)*px);if((s1.w>.5?1.:0.)!=dn)e=1.;
          if(j<4){vec2 d2=d*R2*gr*2.;vec4 a1=texture2D(t,(p+d2)*px),b1=texture2D(t,(p-d2)*px);if(a1.w>.5&&b1.w>.5&&dn>.5){if(abs(a1.w-b1.w)>.5)w=1.;float dz=abs(a1.z+b1.z-2.*c.z);w=max(w,smoothstep(cz*.7,cz*1.6,dz));w=max(w,smoothstep(.30,.62,1.-dot(nn(a1),nn(b1))));}}}
        ex+=e;in_+=w;}}
    float na=max(al,1.);gl_FragColor=modo<.5?vec4(ex/4.,in_/4.,to/na,1.):vec4(al/4.,a2/4.,pa/4.,1.);}`,depthTest:false,depthWrite:false,toneMapped:false}));
const c3=document.createElement('canvas'),x3=c3.getContext('2d',{willReadFrequently:true});
window.dibujo=async(o)=>{for(const k in P)P[k].root.visible=false;const A=await W.dame(o.quien||'tu');A.root.visible=true;W.POSES[o.pose](A,o.t||0,o);ponCam(typeof o.cam==='object'?o.cam:CAM[o.cam||'entero']);mundo.scale.y=1;mundo.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  const anc={};if(A.anclas){const pr=(v)=>{const k=v.clone().project(cam);return [+((k.x*.5+.5)*W.w/W.ESC-W.MX).toFixed(2),+((.5-k.y*.5)*W.h/W.ESC-W.MY).toFixed(2)];};const L=A.anclas();for(const k in L)anc[k]=Array.isArray(L[k])?L[k].map(pr):pr(L[k]);}
  s.environment=null;for(const k in W.L)W.L[k].visible=false;const sale=[],cambio=[];
  const capas=o.capas||['cuerpo','tripas'];const ids=new Map();let ni=1;A.root.traverse(m=>{if(m.isInstancedMesh){cambio.push([m,m.material,m.visible]);m.visible=false;return;}if(!m.isMesh)return;if(!ids.has(m.material.uuid))ids.set(m.material.uuid,ni++);cambio.push([m,m.material,m.visible]);});
  const enTripas=new Set();A.tripas?.traverse(m=>enTripas.add(m));const quita=new Set();if(A.guia)A.guia.traverse(m=>{if(!o.guia)quita.add(m);});const deCap=new Set();if(o.sinCap&&A.cap)A.cap.traverse(m=>deCap.add(m));
  const ACC=(A.acento||[]).map(m=>ids.get(m.uuid)??-9),PAN=A.cel?ids.get(A.cel.pantalla.material.uuid)??-9:-9;while(ACC.length<6)ACC.push(-9);
  if(A.guia)A.guia.visible=!!o.guia;
  for(const [m,q0] of cambio)if(!m.isInstancedMesh)m.material=mat(ids.get(q0.uuid),q0.side);
  for(const n of capas){let hay=false;for(const [m,q0,v] of cambio){if(m.isInstancedMesh)continue;const e=enTripas.has(m);const soloCap=n==='gorra';let ver=n==='todo'?true:n==='tripas'?e:n==='gorra'?false:!e;if(soloCap){let p=m;while(p&&p!==A.cap)p=p.parent;ver=!!p;}m.visible=v&&ver&&!quita.has(m)&&!(n==='cuerpo'&&deCap.has(m));hay||=m.visible;}if(!hay)continue;
    const a0=o.caja||[0,0,W.w,W.h];const Z=pide(a0[2],a0[3]);zona(a0[0],a0[1],Z.A,Z.B);r.setRenderTarget(Z.g);r.setClearColor(0x000000,0);r.clear();r.render(s,cam);
    const U=q.material.uniforms;U.t.value=Z.g.texture;U.px.value.set(1/(Z.A*SS),1/(Z.B*SS));U.R1.value=o.R1??2.6;U.R2.value=o.R2??1.25;U.sem.value=o.sem||0;U.tie.value=o.tie??1.3;U.cz.value=o.cz??.004;U.ac.value=ACC.slice(0,6);U.pan.value=PAN;U.ne.value=A.solido?.length?ids.get(A.solido[0].uuid)??-9:-9;
    c3.width=a0[2];c3.height=a0[3];const im=x3.createImageData(a0[2],a0[3]);for(const [md,no] of [[0,'tinta'],[1,'mascara']]){U.modo.value=md;r.setRenderTarget(Z.f);q.render(r);r.readRenderTargetPixels(Z.f,0,0,Z.A,Z.B,Z.u8);r.setRenderTarget(null);for(let y=0;y<a0[3];y++)im.data.set(Z.u8.subarray((Z.B-1-y)*Z.A*4,(Z.B-1-y)*Z.A*4+a0[2]*4),y*a0[2]*4);x3.putImageData(im,0,0);sale.push({pase:`${n}_${no}`,x:a0[0],y:a0[1],w:a0[2],h:a0[3],b64:await b64(c3,.95)});}}
  for(const [m,q0,v] of cambio){m.material=q0;m.visible=v;}if(A.guia)A.guia.visible=false;return {capas:sale,anclas:anc};};
/* dónde quedan en la pantalla unos puntos (por ejemplo, las 4 esquinas del celular) */
window.anclas=async(o)=>{const A=await W.dame(o.quien);A.root.visible=true;W.POSES[o.pose](A,o.t||0,o);ponCam(typeof o.cam==='object'?o.cam:CAM[o.cam||'normal']);mundo.scale.y=1;mundo.updateMatrixWorld(true);cam.updateMatrixWorld(true);const pr=(v)=>{const k=v.clone().project(cam);return [+((k.x*.5+.5)*W.w/W.ESC).toFixed(2),+((.5-k.y*.5)*W.h/W.ESC).toFixed(2)];};const L=A.anclas(),r_={};for(const k in L)r_[k]=Array.isArray(L[k])?L[k].map(pr):pr(L[k]);return r_;};
window.listo2=true;
