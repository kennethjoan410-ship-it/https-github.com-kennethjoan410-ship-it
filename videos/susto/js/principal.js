/* 3:07 a. m. · Decide qué escena se dibuja en cada instante t (window.renderAt); así se puede exportar por pedazos.
   Parámetros para revisar: ?w=540 (tamaño) · ?escena=oido (una sola) · ?n=instantes por cuadro · ?sin=letras,dof,aire · ?ms · los de noche.js */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {letras} from './letras.js';
import {DUR,PLAN} from './guion.js';
import {noche} from './historia.js';
const Q=new URLSearchParams(location.search),sin=new Set((Q.get('sin')||'').split(',')),num=(k,d)=>Q.has(k)?+Q.get(k):d;
const cv=document.getElementById('c'),w=num('w',1080),h=Math.round(w*16/9);cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
await Promise.all(['700','800','900'].map(p=>document.fonts.load(`${p} 60px Marca`)));
const ctx={r,w,h,Q,sin,num,lente:crearLente(r,w,h,{muestras:4})};
/* cada escena se arma la primera vez que se necesita */
const MOD={noche:()=>import('./noche.js'),oido:()=>import('./adentro/oido.js'),cerebro:()=>import('./adentro/cerebro.js'),rinon:()=>import('./adentro/rinon.js'),corazon:()=>import('./adentro/corazon.js'),bronquio:()=>import('./adentro/bronquio.js'),pupila:()=>import('./adentro/pupila.js'),pelo:()=>import('./adentro/pelo.js'),gato:()=>import('./gato.js')};
const H=new Map();const escena=(n)=>{if(!H.has(n))H.set(n,MOD[n]().then(m=>m.crear(ctx)));return H.get(n);};ctx.escena=escena;
const cual=(t)=>{if(Q.has('escena'))return Q.get('escena');let q=PLAN[0][1];for(const [a,n] of PLAN)if(t>=a-1e-6)q=n;return q;};
/* ---------- un cuadro ---------- donde algo se mueve muy rápido se promedian varios instantes: así sale el barrido natural de una cámara */
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',TMP=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false}),SUMA=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
const copia=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},g:{value:1},f:{value:1}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float g,f;void main(){gl_FragColor=vec4(pow(max(texture2D(t,v).rgb,0.),vec3(g))*f,1.);}',depthTest:false,depthWrite:false,toneMapped:false,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation}));
const copiar=(de,a,g,f,mas)=>{const m=copia.material;m.uniforms.t.value=de.texture;m.uniforms.g.value=g;m.uniforms.f.value=f;m.blending=mas?THREE.CustomBlending:THREE.NoBlending;const ac=r.autoClear;r.autoClear=false;r.setRenderTarget(a);copia.render(r);r.autoClear=ac;};
function cuadro(E,t){const n=num('n',E.partes?.(t)??1);if(n===1)return E.una(t,null);for(let i=0;i<n;i++){E.una(t+(i-(n-1)/2)/n*(.55/30),TMP);copiar(TMP,SUMA,2.2,1/n,i>0);}copiar(SUMA,null,1/2.2,1,false);}
window.DUR=DUR;window.renderAt=async(t)=>{const E=await escena(cual(t));await E.prepara?.(t);const a=performance.now();cuadro(E,t);x.drawImage(gl,0,0);if(!sin.has('letras'))letras(x,t,noche(t),w/1080);x.getImageData(0,0,1,1);if(Q.has('ms'))console.log('> cuadro ms',Math.round(performance.now()-a));};
if(!Q.has('cap')){const b=document.getElementById('play'),au=document.getElementById('aud');b.onclick=()=>{b.remove();au.play();const f=async()=>{await window.renderAt(Math.min(au.currentTime,DUR-.02));if(!au.ended)requestAnimationFrame(f);};f();};await window.renderAt(1);}
window.ready=true;
