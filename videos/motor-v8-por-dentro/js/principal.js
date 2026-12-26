/* Un motor V8 por dentro, con Don Chepe y Tavo. Todo se calcula para cualquier instante t (window.renderAt).
   tiempos.js = voces (lo escribe sonido/armar.py) · guion.js = cuándo pasa cada cosa · giro.js = cuánto lleva girando el motor · escenas.js = cámaras y escenas
   actuaciones.js = qué hace cada quien · graficos.js = letras y contador · motor8.js, gas.js y liquidos.js = el motor de verdad */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {ESCALA} from '../../../personajes/v2/materiales.js';
import '../../../personajes/v2/tavo.js';
import {crearElefante} from '../../../personajes/v2/elefante.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl} from '../../../personajes/v2/sdf.js';
import * as M from './motor8.js';
import {crearGas} from './gas.js';
import {crearAgua,crearOleo} from './liquidos.js';
import {estudio} from './estudio.js';
import {crearTaller,YM} from './taller.js';
import {crearGraficos} from './graficos.js';
import {crearEscenas} from './escenas.js';
import {fi} from './giro.js';
import {S,DUR,LINEAS} from './guion.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):.5,W=1080,H=1920,w=Math.round(W*ESC),h=Math.round(H*ESC);
const cv=document.getElementById('c');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const lente=crearLente(r,w,h),LG=lente.G;LG.vineta.value=.10;LG.brillo.value=.06;LG.grano.value=.005;LG.sat.value=1.07;LG.sombras.value.setRGB(.004,.004,.006);
const s=new THREE.Scene();s.background=new THREE.Color('#fff0cf');{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;}
const cam=new THREE.PerspectiveCamera(30,W/H,.05,30),taller=crearTaller(),chepe=crearPersonaje('chepe'),tavo=crearPersonaje('tavo');s.add(taller.g);
const G=await M.cargar(new URL('../modelo/',import.meta.url).href),mo=M.crearMotor(G),gas=crearGas(mo);mo.g.position.y=YM;{const e=estudio(r,{fondo:0xb9c3c9});for(const k in mo.mt)for(const m of [mo.mt[k],mo.mt[k].userData.atras])if(m){m.envMap=e;m.envMapIntensity=.62;}for(const o of [mo.P.cigC,mo.P.bieC,mo.P.cojC])for(const m of [o.material,o.material.userData.atras])if(m){m.envMap=e;m.envMapIntensity=.62;}}s.add(mo.g);
const agua=crearAgua(mo),oleo=crearOleo(mo),ele=crearElefante();{const g=new THREE.Group();g.add(ele.root);s.add(g);}
const mini=new THREE.Group();mini.add(chepe.root,tavo.root);s.add(mini);
/* el orden en que se dibuja: taller, velo azul, motor y (cuando están chiquitos) los personajes encima del velo */
const orden=(o,n)=>o.traverse(q=>{if(q.isGroup)q.renderOrder=n;});orden(mo.g,2);orden(ele.root.parent,2);
const velo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{k:{value:0},ar:{value:H/W}},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float k,ar;void main(){vec2 p=(u-vec2(.5,.52))*vec2(1.,ar);float d=length(p);vec3 c=mix(vec3(.030,.110,.215),vec3(.006,.016,.050),smoothstep(.10,.95,d));gl_FragColor=vec4(c,k);}'}));velo.frustumCulled=false;velo.renderOrder=1;velo.material.transparent=false;s.add(velo);
/* la llave de tuercas voladora donde van parados cuando se hacen chiquitos */
const llave=(()=>{const g=new THREE.Group(),w=.034,L=.150,R=.040,h=L/2,P=Math.PI,q=new THREE.Shape();q.moveTo(-w*.5,-h+R*.8);q.lineTo(-w*.5,h-R*.9);q.absarc(0,h,R,P*1.28,P*.68,true);q.lineTo(-w*.42,h-R*.12);q.lineTo(0,h-R*.42);q.lineTo(w*.42,h-R*.12);q.lineTo(Math.cos(P*.32)*R,h+Math.sin(P*.32)*R);q.absarc(0,h,R,P*.32,-P*.28,true);q.lineTo(w*.5,-h+R*.8);q.absarc(0,-h,R*.95,P*.30,P*.70,true);const o=new THREE.Path();for(let i=0;i<=12;i++){const a=i/12*P*2,e=R*(i%2?.46:.56);i?o.lineTo(Math.cos(a)*e,-h+Math.sin(a)*e):o.moveTo(e,-h);}q.holes.push(o);
  const ge=new THREE.ExtrudeGeometry(q,{depth:.010,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:4,curveSegments:20});ge.rotateX(-P/2);ge.rotateY(P/2);ge.translate(0,-.0130,0);const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({color:0xdfe3e8,metalness:1,roughness:.16,envMap:mo.mt.acero.envMap,envMapIntensity:.9}));m.castShadow=m.receiveShadow=true;g.add(m);g.renderOrder=2;s.add(g);return g;})();
const gr=crearGraficos(x,{palabras:LINEAS.flatMap(l=>l.w.map(([p,a,b])=>[p,a,b,l.q,l.id])),cortes:Object.values(S).slice(1),dur:DUR}),esc=crearEscenas({s,cam,mo,gas,taller,chepe,tavo,mini,llave,velo,ele,agua,oleo,gr,x});
const VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null;/* para revisar desde otro lado: ?ver=x,y,z,ax,ay,az,fov */
let marcas=null,suma=null;const LUZ=Float32Array.from({length:256},(_,i)=>(i/255)**2.2),VER_LUZ=Uint8ClampedArray.from({length:4097},(_,i)=>255*(i/4096)**(1/2.2));/* de número de pantalla a luz de verdad, y al revés */
function dibuja(t,ph){const v=esc.toma(t,ph);if(Q.has('portada'))esc.portada(t);window.EXTRA?.(window.K,t);if(VER){cam.position.set(VER[0],VER[1],VER[2]);cam.up.set(0,1,0);cam.lookAt(VER[3],VER[4],VER[5]);cam.fov=VER[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);v.foco=Math.hypot(VER[0]-VER[3],VER[1]-VER[4],VER[2]-VER[5]);}
  const chi=v.esc<.9?2:0;ESCALA.value=v.esc;orden(chepe.root,chi);orden(tavo.root,chi);orden(mini,chi);LG.t.value=t;LG.exposicion.value=v.expo;mo.antes(cam,r,w,h);lente.dibujar(s,cam,{foco:v.foco,apertura:v.ap,ao:v.ao,radioAO:v.rAO,umbral:1.3});}
async function renderAt(t){t=cl(t,0,DUR-.001);const w0=performance.now(),N=Q.has('rapido')?1:esc.muestras(t);x.setTransform(1,0,0,1,0,0);
  const tr=esc.real(t);if(N===1){dibuja(t,fi(tr));x.drawImage(gl,0,0,w,h);}
  else{/* a velocidad de verdad: se suma la LUZ de varias fotos del mismo cuadro, como hace una cámara y el fuego pesa más porque alumbra mucho más que el metal */const br=esc.brasa(t);suma??=new Float32Array(w*h*4);suma.fill(0);for(let i=0;i<N;i++){const u=tr+((i+.5)/N-.5)/30*.96;dibuja(t,fi(cl(u,0,DUR)));x.drawImage(gl,0,0,w,h);const d=x.getImageData(0,0,w,h).data;for(let q=0;q<d.length;q+=4){const c=br?(d[q]-d[q+2]-70)/90:0,p=c>0?1+br*(c<1?c:1):1;suma[q]+=p*LUZ[d[q]];suma[q+1]+=p*LUZ[d[q+1]];suma[q+2]+=p*LUZ[d[q+2]];suma[q+3]+=p;}}const I=x.createImageData(w,h),d=I.data;for(let q=0;q<d.length;q+=4){const e=4096/suma[q+3];d[q]=VER_LUZ[suma[q]*e+.5|0];d[q+1]=VER_LUZ[suma[q+1]*e+.5|0];d[q+2]=VER_LUZ[suma[q+2]*e+.5|0];d[q+3]=255;}x.putImageData(I,0,0);}
  const w1=performance.now();x.setTransform(ESC,0,0,ESC,0,0);if(!Q.has('nohud'))esc.rotulos(t);marcas=[N,Math.round(w1-w0),Math.round(performance.now()-w1)];}
window.renderAt=renderAt;window.DUR=DUR;window.K={r,s,cam,mo,gas,M,llave,velo,chepe,tavo,mini,taller,lente,ele,agua,oleo,gr,esc,fi,THREE,S,marcas:()=>marcas};await renderAt(+(Q.get('t')||.5));window.ready=true;
/* ---------- ver en el navegador ---------- */
if(!CAP){const aud=document.getElementById('aud'),b=document.getElementById('play');const l=()=>{renderAt(aud.currentTime);if(!aud.paused&&!aud.ended)requestAnimationFrame(l);else b.style.display='';};b.onclick=async()=>{aud.currentTime=0;await aud.play().catch(()=>{});b.style.display='none';l();};}
