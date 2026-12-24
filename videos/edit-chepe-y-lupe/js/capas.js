/* El "estudio de fotos" del edit: saca a cada personaje solo, sobre negro, con las luces por separado.
   Después armar.py junta las capas y prende y apaga cada luz al ritmo de la canción.
   window.capa({quien, pose, t, cam, pases, espejo}) → [{pase, x, y, w, h, b64}] */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {crearCanelo} from '../../../personajes/v2/canelo.js';
import {malla,caja,smin,smax} from '../../../personajes/v2/sdf.js';
import {geoDe} from '../../../personajes/v2/materiales.js';
import {crearCarro} from './carro.js';
import {POSES} from './poses.js';
const Qy=new URLSearchParams(location.search),MX=270,MY=96,FW=1080,FH=1920,W=+(Qy.get('ancho')||1620),H=2112;/* cuadro final con margen, para poder sacudir y deslizar sin que se corten */
const ESC=+(Qy.get('esc')||1);
const cv=document.getElementById('c'),w=Math.round(W*ESC),h=Math.round(H*ESC);
const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true,alpha:false});r.setPixelRatio(1);r.setSize(w,h,false);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.setClearColor(0x000000,0);
const s=new THREE.Scene(),mundo=new THREE.Group();s.add(mundo);
const pm=new THREE.PMREMGenerator(r);const cuarto=pm.fromScene(new RoomEnvironment(),0.04).texture;
/* reflejos de estudio: dos tiras largas de luz arriba y a los lados; es lo que hace que un carro negro se vea caro */
function tiras(lista){const q=new THREE.Scene();q.background=new THREE.Color(0,0,0);for(const [x,y,z,a,b,k] of lista){const m=new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0.3,0);q.add(m);}return pm.fromScene(q,0.012,0.05,40).texture;}
const ENV={contra:tiras([[-5,3.2,-3.2,0.9,7,9],[5,2.6,-3.6,0.8,7,7],[0,6,-2.0,5,0.8,6]]),frente:tiras([[-4.2,2.8,3.6,2.4,3.4,2.2],[4.6,1.8,2.6,0.7,4.5,2.0],[0,6,1.0,6,1.4,1.6]])};
/* luces */
const D=(c,i,x,y,z,som)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);if(som){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=4;l.shadow.bias=-0.0004;l.shadow.normalBias=0.012;const k=l.shadow.camera;k.left=k.bottom=-1.7;k.right=k.top=1.7;k.near=0.1;k.far=9;}s.add(l,l.target);return l;};
const L={contraI:D(0xffffff,5.2,-2.6,1.7,-2.3),contraD:D(0xffffff,4.4,2.7,1.5,-2.2),arriba:D(0xffffff,1.6,0,3.4,-0.9),
  frente:D(0xffffff,2.5,-1.5,2.0,2.9,true),relleno:new THREE.HemisphereLight(0xffffff,0x9a9a9a,0.55)};s.add(L.relleno);
const PASES={faros:{luces:[],env:0,faros:1},cala:{luces:[],env:0,cala:1},rayos:{luces:[],env:0,rayos:1},contra:{luces:['contraI','contraD','arriba'],env:0},frente:{luces:['frente','relleno'],env:0.30},firma:{luces:[],env:0,firma:1},mate:{luces:[],env:0}};
/* cámara con lente corrida hacia arriba (las verticales no se caen) */
const cam=new THREE.PerspectiveCamera(24,FW/FH,0.05,60);
const CAM={normal:{d:5.7,y:0.42,fov:24,x:0,piso:0.44},cerca:{d:4.4,y:0.62,fov:21,x:0,piso:0.02},perro:{d:3.7,y:0.26,fov:19.5,x:0,piso:0.285},grupo:{d:7.4,y:0.50,fov:23.6,x:0,piso:0.58},motor:{d:6.0,y:0.42,fov:20.5,x:-0.03,piso:0.74}};
function ponCam(c){cam.fov=c.fov;cam.position.set(c.x||0,c.y,c.d);cam.rotation.set(0,0,0);const alto=2*c.d*Math.tan(c.fov*Math.PI/360);/* metros de alto en z=0 */
  /* el borde de abajo del cuadro tiene que quedar en y=-piso */
  const centro=-c.piso+alto/2,corre=(centro-c.y)/alto*FH;cam.aspect=FW/FH;ponCam.y=-MY-corre;cam.updateMatrixWorld(true);zona(0,0,w,h);}
/* solo se fotografía el pedazo (x,y,ancho,alto en pixeles del estudio) donde está el personaje: así va varias veces más rápido */
function zona(x,y,a,b){cam.setViewOffset(FW,FH,-MX+x/ESC,ponCam.y+y/ESC,a/ESC,b/ESC);cam.updateProjectionMatrix();}
/* personajes: se construyen cuando se piden */
const P={};
async function dame(q){if(P[q])return P[q];let o;if(window.CREAR?.[q]){o=await window.CREAR[q]();mundo.add(o.root);o.firma=o.firma||[];o.acento=o.acento||[];return P[q]=o;}/* cosas de otros edits */if(q==='carro'){o=await crearCarro();mundo.add(o.root);o.firma=[];return P[q]=o;}if(q==='canelo'){o=crearCanelo();}else o=crearPersonaje(q);mundo.add(o.root);o.firma=[];
  o.root.traverse(m=>{if(!m.isMesh)return;const a=m.material;
    if(q==='chepe'&&a.map&&a.map.image&&a.map.image.width===512){m.material=a.clone();o.firma.push([m.material,()=>{m.material.emissive.set(0xffffff);m.material.emissiveMap=m.material.map;}]);}
    if(q==='lupe'&&a.vertexColors&&a.color.getHexString()==='ffc22e'){const k=a.clone();k.onBeforeCompile=a.onBeforeCompile;k.customProgramCacheKey=a.customProgramCacheKey;k.userData=a.userData;m.material=k;o.firma.push([k,()=>k.emissive.set(0xffc21a)]);}
    if(q==='canelo'&&a.metalness>0.8){m.material=a.clone();o.firma.push([m.material,()=>m.material.emissive.set(0xffa51f)]);}});
  for(const [m,f] of o.firma){f();m.emissiveIntensity=0;}
  /* lo único que se queda a color cuando lo demás está en blanco y negro */
  const AC={chepe:['b3241d','e88a72'],lupe:['2c9a5f','23814e','9fe0b8','ffc22e','ffc02a'],canelo:['e23b30','ffc443']}[q],v=new Set();o.acento=[];o.root.traverse(m=>{const a=m.material;if(!m.isMesh||!a.emissive||v.has(a))return;v.add(a);if(AC.includes(a.color.getHexString())||(q==='chepe'&&a.map&&a.map.image&&a.map.image.width===512))o.acento.push(a);});
  if(q==='canelo')ponLentes(o);return P[q]=o;}
/* lentes oscuros de Canelo: caen del cielo justo en el golpe */
function ponLentes(o){const g=new THREE.Group(),neg=new THREE.MeshPhysicalMaterial({color:0x0b0b0d,roughness:0.12,clearcoat:1,clearcoatRoughness:0.05});
  const f=(x,y,z)=>{const a=Math.abs(x),fr=z+4.2*a*a;let d=caja(a,y+0.05*(0.0585-a),fr,0.0585,0,0,0.0430,0.0335,0.0085,0.0145);d=smax(d,-caja(a,y,fr,0.0585,-0.0005,0.010,0.0355,0.0262,0.0065,0.0095),0.002);d=smin(d,caja(a,y,fr,0,0.0140,0,0.022,0.0062,0.0070,0.005),0.006);return Math.min(d,Math.max(caja(a,y,z,0.1010,0.0170,-0.095,0.0042,0.0062,0.075,0.003)));};
  const m=new THREE.Mesh(geoDe(malla(f,[-0.112,-0.045,-0.175],[0.112,0.045,0.016],0.0022)),neg);m.castShadow=true;g.add(m);o.cab.add(g);
  o.lentes=(t)=>{if(t===null||t<-0.30){g.visible=false;return;}g.visible=true;const k=Math.min(0,t),y=0.022+Math.max(0,(-k)*(-k)*4.2+(-k)*0.35)+(t>0?0.010*Math.exp(-t*9)*Math.abs(Math.sin(t*26)):0);g.position.set(0,y,0.150+(k<0?0.012:0));g.rotation.set(-0.10+0.9*k,0,0.7*k);};o.lentes(null);}
/* foto: blanco y negro no; aquí todo sale en color y en luz lineal, guardado con raíz para no perder las sombras */
const RTS=new Map();/* lienzos por tamaño (de 128 en 128) */
function lienzo(a,b){const A=Math.min(w,Math.ceil(a/128)*128),B=Math.min(h,Math.ceil(b/128)*128),k=A+'x'+B;if(!RTS.has(k)){if(RTS.size>7){const [k0,v]=RTS.entries().next().value;v.g.dispose();v.f.dispose();RTS.delete(k0);}RTS.set(k,{A,B,g:new THREE.WebGLRenderTarget(A,B,{type:THREE.HalfFloatType,samples:4,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),f:new THREE.WebGLRenderTarget(A,B,{depthBuffer:false}),u8:new Uint8Array(A*B*4)});}return RTS.get(k);}
const chico=new THREE.WebGLRenderTarget(Math.ceil(w/4),Math.ceil(h/4),{type:THREE.UnsignedByteType}),uch=new Uint8Array(chico.width*chico.height*4);
const qd=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},m:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float m;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(m>1.5?vec3(clamp(c.r,0.,1.)):m>.5?vec3(c.a):pow(clamp(c.rgb*.5,0.,1.),vec3(1./2.2)),1.);}',depthTest:false,depthWrite:false,toneMapped:false}));
const c3=document.createElement('canvas'),x3=c3.getContext('2d',{willReadFrequently:true});
const FORMATO=Qy.get('formato')||'image/jpeg';const b64=(c,q)=>new Promise(ok=>c.toBlob(async b=>{const a=new Uint8Array(await b.arrayBuffer());let t='';for(let i=0;i<a.length;i+=32768)t+=String.fromCharCode.apply(null,a.subarray(i,i+32768));ok(btoa(t));},FORMATO,q));
window.capa=async(o)=>{for(const k in P)P[k].root.visible=false;const partes=o.partes||[o];
  for(const p of partes){const A=await dame(p.quien);A.root.visible=true;POSES[p.pose](A,p.t,p);}
  ponCam(typeof o.cam==='object'?o.cam:CAM[o.cam||'normal']);mundo.scale.y=o.espejo?-1:1;mundo.updateMatrixWorld(true);
  const F=partes.flatMap(p=>P[p.quien].firma),AC=partes.flatMap(p=>P[p.quien].acento||[]),K=P.carro;const sale=[];let caja=null;
  /* 1) foto chiquita para saber dónde está; 2) fotos buenas solo de ese pedazo */
  for(const k in L)L[k].visible=false;s.environment=null;if(K)K.rayosX(false,o.motor||0);r.setRenderTarget(chico);r.clear();r.render(s,cam);r.readRenderTargetPixels(chico,0,0,chico.width,chico.height,uch);
  {const a=chico.width,b=chico.height;let x0=a,y0=b,x1=-1,y1=-1;for(let y=0,i=3;y<b;y++)for(let x=0;x<a;x++,i+=4)if(uch[i]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}if(x1<0)return [];const f=w/a,g=h/b,X0=Math.max(0,Math.floor((x0-2)*f)),X1=Math.min(w,Math.ceil((x1+3)*f)),Y0=Math.max(0,Math.floor(h-(y1+3)*g)),Y1=Math.min(h,Math.ceil(h-(y0-2)*g));caja=[X0,Y0,X1-X0,Y1-Y0];}
  const Z=lienzo(caja[2],caja[3]);zona(caja[0],caja[1],Z.A,Z.B);c3.width=caja[2];c3.height=caja[3];const im=x3.createImageData(caja[2],caja[3]);
  const saca=async(n,modo,cal)=>{r.setRenderTarget(Z.f);qd.material.uniforms.t.value=Z.g.texture;qd.material.uniforms.m.value=modo;qd.render(r);r.readRenderTargetPixels(Z.f,0,0,Z.A,Z.B,Z.u8);r.setRenderTarget(null);
    for(let y=0;y<caja[3];y++)im.data.set(Z.u8.subarray((Z.B-1-y)*Z.A*4,(Z.B-1-y)*Z.A*4+caja[2]*4),y*caja[2]*4);x3.putImageData(im,0,0);sale.push({pase:n,x:caja[0],y:caja[1],w:caja[2],h:caja[3],b64:await b64(c3,cal)});return true;};
  for(const n of ['mate',...(o.pases||['contra','frente'])]){const p=PASES[n];for(const k in L)L[k].visible=p.luces.includes(k);s.environment=n==='contra'?ENV.contra:n==='frente'?(p.env?cuarto:null):null;s.environmentIntensity=p.env;for(const [m] of F)m.emissiveIntensity=p.firma?1:0;if(K){K.faros.emissiveIntensity=p.faros?(o.kf||1.6):0;K.cala.emissiveIntensity=p.cala?(o.kc||1.6):0;}
    let antes=null;if(n==='mate'&&AC.length){antes=AC.map(m=>[m,m.emissive.clone(),m.emissiveIntensity,m.emissiveMap]);for(const m of AC){m.emissive.set(0xffffff);m.emissiveIntensity=1;if(m.emissiveMap){m.emissiveMap=null;m.needsUpdate=true;}}}
    if(K)K.rayosX(!!p.rayos,o.motor||0);r.setRenderTarget(Z.g);r.clear();r.render(s,cam);if(K&&p.rayos)K.rayosX(false);
    if(antes)for(const [m,c,i,q] of antes){m.emissive.copy(c);m.emissiveIntensity=i;if(q){m.emissiveMap=q;m.needsUpdate=true;}}
    if(n==='mate'){if(!await saca('mate',1,0.98))return [];if(AC.length)await saca('acento',2,0.90);}else await saca(n,0,0.96);}
  return sale;};
window.taller={s,cam,L,PASES,CAM,P,POSES,dame,THREE,r,ENV,mundo,ponCam,zona,b64,w,h,MX,MY,FW,FH,ESC};
for(const q of (Qy.get('q')||'').split(',').filter(Boolean))await dame(q);
window.ready=true;
