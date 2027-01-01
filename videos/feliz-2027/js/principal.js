/* ¡Feliz 2027! · window.renderAt(t) dibuja cualquier instante, así se puede exportar por pedazos.
   Para revisar: ?w=540 (tamaño) · ?n=instantes por cuadro · ?sin=letras,gente,haz,dof · ?cam=… · ?ms */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {crear} from './escena.js';
import {letras} from './letras.js';
import {DUR} from './guion.js';
const Q=new URLSearchParams(location.search),sin=new Set((Q.get('sin')||'').split(',')),num=(k,d)=>Q.has(k)?+Q.get(k):d;
const cv=document.getElementById('c'),w=num('w',1080),h=Math.round(w*16/9);cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
await Promise.all(['700','800','900'].map(p=>document.fonts.load(`${p} 60px Marca`,'¡Feliz2027')));
const E=crear({r,w,h,Q,sin,num,lente:crearLente(r,w,h,{muestras:4})});
/* donde algo se mueve muy rápido se promedian varios instantes: barrido natural de cámara */
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',TMP=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false}),SUMA=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
const copia=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},g:{value:1},f:{value:1}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float g,f;void main(){gl_FragColor=vec4(pow(max(texture2D(t,v).rgb,0.),vec3(g))*f,1.);}',depthTest:false,depthWrite:false,toneMapped:false,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation}));
const copiar=(de,a,g,f,mas)=>{const m=copia.material;m.uniforms.t.value=de.texture;m.uniforms.g.value=g;m.uniforms.f.value=f;m.blending=mas?THREE.CustomBlending:THREE.NoBlending;const ac=r.autoClear;r.autoClear=false;r.setRenderTarget(a);copia.render(r);r.autoClear=ac;};
function cuadro(t){const n=num('n',E.partes(t));if(n===1)return E.una(t,null);for(let i=0;i<n;i++){E.una(t+(i-(n-1)/2)/n*(.55/30),TMP);copiar(TMP,SUMA,2.2,1/n,i>0);}copiar(SUMA,null,1/2.2,1,false);}
window.DUR=DUR;window.renderAt=async(t)=>{const a=performance.now();cuadro(t);x.drawImage(gl,0,0);if(!sin.has('letras'))letras(x,t,w/1080);x.getImageData(0,0,1,1);if(Q.has('ms'))console.log('> cuadro ms',t.toFixed(2),Math.round(performance.now()-a),'triángulos',r.info.render.triangles);};
if(!Q.has('cap')){const b=document.getElementById('play'),au=document.getElementById('aud');b.onclick=()=>{b.remove();au.play();const f=async()=>{await window.renderAt(Math.min(au.currentTime,DUR-.02));if(!au.ended)requestAnimationFrame(f);};f();};await window.renderAt(FOTOS());}
function FOTOS(){return DUR-.5;}
window.ready=true;
