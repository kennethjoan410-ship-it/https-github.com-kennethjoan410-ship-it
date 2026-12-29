/* Del inodoro al vaso, contado por Clara, la gota. Todo se calcula para cualquier instante t (window.renderAt).
   agua.js = el agua · clara.js = la gota · torre.js = las máquinas · chorro.js y burbujas.js = lo que cae y lo que flota */
import * as THREE from 'three';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {crearAgua,cuarto} from './agua.js';
import {crearClara} from './clara.js';
import {crearTorre,FILA,COL,TECHO,SUELO,MESA} from './torre.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):.5,W=1080,H=1920,w=Math.round(W*ESC),h=Math.round(H*ESC),V3=(...a)=>new THREE.Vector3(...a);
const cv=document.getElementById('c');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const lente=crearLente(r,w,h),LG=lente.G;LG.vineta.value=.16;LG.brillo.value=.10;LG.grano.value=.006;LG.sat.value=1.08;LG.sombras.value.setRGB(.002,.003,.005);
const s=new THREE.Scene();s.environment=cuarto(r);s.environmentIntensity=.55;
const cam=new THREE.PerspectiveCamera(30,W/H,.05,40),agua=crearAgua(r,w,h),G=agua.G;
/* ---------- luces: el sol entra de atrás y arriba, y un relleno suave de frente ---------- */
const sol=new THREE.DirectionalLight(0xfff0d6,3.3);sol.castShadow=true;sol.shadow.mapSize.set(3072,4096);sol.shadow.bias=-.0006;sol.shadow.normalBias=.008;s.add(sol,sol.target);
const rel=new THREE.DirectionalLight(0xe2efff,1.5);rel.position.set(-1.8,2.2,3.4);s.add(rel);s.add(new THREE.HemisphereLight(0xdff1ff,0xffdfb8,.75));
/* ---------- fondo ---------- */
const mF=new THREE.ShaderMaterial({uniforms:{uT:G.uT},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float uT;
  void main(){vec2 p=(u-vec2(.5,.52))*vec2(1.25,1.);vec3 c=mix(vec3(.035,.150,.215),vec3(.115,.42,.53),smoothstep(.62,.05,length(p*vec2(1.,.80))));c=mix(c,vec3(.95,.66,.36),.42*exp(-pow(length((u-vec2(.30,.80))*vec2(1.3,1.))/.20,2.)));
    /* rayos suaves de sol */float a=(u.x-.10)*.9+(u.y-1.05)*.62;c+=vec3(.95,.80,.55)*.085*(smoothstep(-.02,.03,a)*smoothstep(.12,.05,a)+.7*smoothstep(.17,.21,a)*smoothstep(.31,.25,a))*smoothstep(.05,.9,u.y);gl_FragColor=vec4(c,1.);}`});
const fo=new THREE.Mesh(new THREE.PlaneGeometry(16,13),mF),fondo=new THREE.Scene();fo.position.set(0,1.7,-4.5);s.add(fo);{const f=new THREE.Mesh(fo.geometry,mF);f.position.copy(fo.position);fondo.add(f);}
/* mesa de madera */
const mm=new THREE.MeshPhysicalMaterial({color:0xb9773f,roughness:.42,clearcoat:.35,clearcoatRoughness:.3});mm.onBeforeCompile=(q)=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW;float hx(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hx(i),hx(i+vec2(1,0)),f.x),mix(hx(i+vec2(0,1)),hx(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
  {float t=floor(vW.z*3.4),v=fract(vW.z*3.4);vec2 p=vec2(vW.x*1.3+t*7.7,vW.z*17.);float a=nx(p*vec2(1.,1.)+nx(p*.6)*1.6),b=nx(p*vec2(9.,5.));diffuseColor.rgb*=mix(.62,1.18,a)*mix(.90,1.06,b)*(.88+.20*hx(vec2(t,3.)));diffuseColor.rgb*=mix(.42,1.,smoothstep(.0,.025,min(v,1.-v)));}`);};
const mesa=new THREE.Mesh(new THREE.BoxGeometry(9,.12,5),mm);mesa.position.set(0,MESA-.06,.9);mesa.receiveShadow=true;s.add(mesa);

const torre=crearTorre(agua),P=torre.P;s.add(torre.g);
const clara=crearClara(agua);s.add(clara.sombra);
const VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null,VIS=Q.has('vis')?Q.get('vis').split(';').map(q=>q.split(',').map(Number)):null;
window.renderAt=async(t)=>{const vi=VIS&&VIS[Math.min(VIS.length-1,Math.floor(t))];if(vi)t=+(Q.get('tt')||2)+(t%1);G.uT.value=t;LG.t.value=t;torre.mover(t);const c=vi||VER||[.35,1.55,9.6,0,1.32,0,33];cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);cam.fov=c[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  /* la sombra del sol cubre lo que la cámara está viendo */
  const cy=c[4],al=Math.min(3.1,Math.abs(c[2]-c[5])*Math.tan(cam.fov*Math.PI/360)+.55);sol.target.position.set(0,cy,0);sol.position.copy(G.uSol.value).multiplyScalar(-6).add(sol.target.position);Object.assign(sol.shadow.camera,{left:-1.9,right:1.9,top:al,bottom:-al,near:1,far:12});sol.shadow.camera.updateProjectionMatrix();
  const w0=performance.now();clara.aplicar({pos:[-COL-.02,2*FILA+.42,.10],r:.11,sucia:1,agua:P[1],cara:{sonrisa:.2}},t,cam,h);
  lente.dibujar(s,cam,{foco:Math.hypot(c[0]-c[3],c[1]-c[4],c[2]-c[5])-.28,apertura:+(Q.get('ap')||22),ao:.75,radioAO:.05,umbral:1.4,agua:(A,d,k)=>agua.pasar(A,d,k,{sol,fondo})});x.drawImage(gl,0,0,w,h);x.getImageData(0,0,1,1);console.log('> cuadro ms',Math.round(performance.now()-w0));};
agua.antes.add(clara.me);window.K={torre,agua,cam,s,THREE};
await window.renderAt(1);window.ready=true;
