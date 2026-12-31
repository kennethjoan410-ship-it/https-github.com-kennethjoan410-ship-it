/* 3:07 a. m. · Todo se calcula para cualquier instante t (window.renderAt), así se puede exportar por pedazos.
   Parámetros para revisar: ?w=540 (tamaño) · ?cam=x,y,z,tx,ty,tz,fov · ?tau=segundo de la noche · ?rayo=fuerza · ?dir=0|1 · ?sin=chepe,aire,espejo,dof,lluvia · ?n=instantes por cuadro · ?proy · ?ms */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crearProyeccion,crearAire,crearEspejo,crearSondas,mezclaSondas,MEDIO} from './aire.js';
import {crearCuarto} from './cuarto.js';
import {crearArbol,crearCielo,crearLluvia,viento,destello,rafaga} from './tormenta.js';
import {DUR,PUM,TOP,RAYOS,CORTE,noche,abierto,pose,camara,pantufla as vuela} from './historia.js';
import {simulaGotas,crearGotas} from './gotas.js';
import {crearFoco} from './foco.js';
import {crearSalpique,crearOnda,crearHojas} from './aireagua.js';
import {letras} from './letras.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {ropaPijama,pieDescalzo,pantufla,crearGorro,simulaGorro,crearVela} from './pijama.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const V3=(...a)=>new THREE.Vector3(...a),Q=new URLSearchParams(location.search),sin=new Set((Q.get('sin')||'').split(',')),PI=Math.PI,num=(k,d)=>Q.has(k)?+Q.get(k):d;
const cv=document.getElementById('c'),w=num('w',1080),h=Math.round(w*16/9);cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;
await Promise.all(['700','800','900'].map(p=>document.fonts.load(`${p} 60px Marca`)));

const S=new THREE.Scene();S.background=new THREE.Color(0x03060d);
const cuarto=await crearCuarto('assets/');S.add(cuarto.m);cuarto.u.uRes.value.set(w,h);
/* ---------- luces ---------- */
const VEN=V3(-2.10,1.52,.05),DIR=[V3(.62,-.125,-.775).normalize(),V3(.92,-.15,-.368).normalize()],LEJOS=12;
const LR=new THREE.Color(.70,.83,1),LC=new THREE.Color(.30,.47,.92),LV=new THREE.Color(1,.58,.255);
const rayo=new THREE.SpotLight(LR,0,0,Math.atan(MEDIO/LEJOS),.02,0);rayo.castShadow=true;rayo.shadow.mapSize.set(2048,2048);rayo.shadow.camera.near=7;rayo.shadow.camera.far=19;rayo.shadow.bias=-.0004;rayo.shadow.normalBias=.012;rayo.shadow.radius=3.2;S.add(rayo,rayo.target);
const apunta=(k)=>{rayo.position.copy(VEN).addScaledVector(DIR[k],-LEJOS);rayo.target.position.copy(VEN);rayo.target.updateMatrixWorld();rayo.updateMatrixWorld();};apunta(0);
const vela=new THREE.PointLight(LV,0,0,2);vela.castShadow=true;vela.shadow.mapSize.set(1024,1024);vela.shadow.camera.near=.03;vela.shadow.camera.far=9;vela.shadow.bias=-.002;vela.shadow.normalBias=.010;vela.shadow.radius=2.4;S.add(vela);
const proy=crearProyeccion(r,1024);rayo.map=proy.tex;proy.dibuja(0,{});
const sonda=new THREE.LightProbe();S.add(sonda);
/* ---------- afuera ---------- */
const cielo=crearCielo();cielo.m.position.set(-19,5.2,-1.5);cielo.m.rotation.y=PI/2;S.add(cielo.m);
const arbol=crearArbol({semilla:5,alto:4.1,pos:[-5.4,-1.0,-1.9],nivel:7});S.add(arbol.m);
const lluvia=crearLluvia({});S.add(lluvia.m);
const salpique=crearSalpique({PUM});S.add(salpique.m);const hojas=crearHojas({PUM});S.add(hojas.g);
const foco=crearFoco();foco.g.position.set(.12,2.77,-.62);S.add(foco.g);
/* ---------- don Chepe en pijama ---------- */
const chepe=crearPersonaje('chepe'),capa=crearGorro(),candil=crearVela(),ZAP={I:pantufla(1),D:pantufla(-1)};
{const p=chepe;for(const m of p.ropa.L)p.root.remove(m);const pj=ropaPijama(p.T,p.F);p.root.add(...pj.L);p.ropa.poner=(e)=>pj.poner(e);p.pijama=pj;p.cara.gorra.g.visible=false;p.cara.g.add(capa.g);
  for(const l of ['I','D']){p.root.remove(p.pie[l]);const g=new THREE.Group();g.add(pieDescalzo(l==='I'?1:-1,p.cara.pielLisa,p.cara.D.piel.piel));p.root.add(g);p.pie[l]=g;ZAP[l].matrixAutoUpdate=false;S.add(ZAP[l]);}
  for(const q of [p.root,ZAP.I,ZAP.D])q.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;}});}
candil.llama.castShadow=candil.llama.receiveShadow=false;S.add(chepe.root,candil.g);const GENTE=[chepe.root,candil.g,ZAP.I,ZAP.D];
if(sin.has('chepe'))GENTE.forEach(o=>o.visible=false);if(sin.has('gorro'))capa.g.visible=false;if(sin.has('vela'))candil.g.visible=false;if(sin.has('ropa'))chepe.pijama.L.forEach(o=>o.visible=false);if(sin.has('zapatos'))ZAP.I.visible=ZAP.D.visible=false;if(sin.has('lluvia'))lluvia.m.visible=false;
/* ---------- la cámara y lo que se pone encima ---------- */
const lente=crearLente(r,w,h,{muestras:4}),aire=crearAire(r,w,h),espejo=crearEspejo(r,w,h);const NADA=new THREE.DataTexture(new Uint8Array(4),1,1);NADA.needsUpdate=true;cuarto.u.tEsp.value=NADA;
{const G=lente.G;G.exposicion.value=1;G.brillo.value=.09;G.vineta.value=.30;G.sat.value=1.05;G.contraste.value=1.05;G.grano.value=.022;G.sombras.value.setRGB(.0006,.0018,.0052);}
const cam=new THREE.PerspectiveCamera(50,9/16,.03,60),gotas=crearGotas(r,w,h,simulaGotas({})),onda=crearOnda(r,w,h),OLLA=V3(1.22,.15,-2.95);
/* fuerza de cada luz: cie = noche, rayo = relámpago, lleno = cuánto alumbran las nubes, vela */
const F={cie:num('fc',2.3),rayo:num('fr',3.4),lleno:num('fl',2.4),vela:num('fv',.42)},POSV=V3(.62,.74,-.42);
/* base: resplandor azul de la noche que entra por la ventana aunque no haya relámpago: así la rama siempre se adivina en la pared */
function luces(b,k,ve,ci=1,base=0){apunta(k);rayo.intensity=F.rayo*PI*(b+base);{const m=b/(b+base+1e-6);rayo.color.setRGB(LC.r+(LR.r-LC.r)*m,LC.g+(LR.g-LC.g)*m,LC.b+(LR.b-LC.b)*m);}const cc=cuarto.u;cc.uC.value.set(LC.r,LC.g,LC.b).multiplyScalar(F.cie*ci);const R=V3(LR.r,LR.g,LR.b).multiplyScalar(F.rayo*b);cc.uR.value.copy(k?V3():R);cc.uR2.value.copy(k?R:V3());
  cc.uC.value.addScaledVector(V3(.62,.78,1),b*F.lleno);vela.intensity=F.vela*ve;cc.uV.value.set(LV.r,LV.g,LV.b).multiplyScalar(F.vela*ve/PI);}
/* ---------- lo que rebota en el cuarto y le llega a los personajes ---------- se mide una vez con cada luz por separado y en cada cuadro se mezcla */
let SON,ENV=[];{const UNO=V3(1,1,1),CERO=V3(),blanco=new THREE.Mesh(new THREE.PlaneGeometry(9,7),new THREE.MeshBasicMaterial({color:0xffffff}));blanco.position.set(-2.9,1.9,0);blanco.rotation.y=PI/2;S.add(blanco);
  const quita=[...GENTE,cielo.m,arbol.m,lluvia.m,salpique.m,hojas.g],vis=quita.map(o=>o.visible);quita.forEach(o=>o.visible=false);const cc=cuarto.u,fondo=S.background;S.background=new THREE.Color(0);rayo.color.setRGB(1,1,1);vela.color.setRGB(1,1,1);vela.position.copy(POSV);
  const solo=(q)=>{cc.uC.value.copy(q==='cielo'?UNO:CERO);cc.uR.value.copy(q==='rayo'?UNO:CERO);cc.uR2.value.copy(q==='rayo2'?UNO:CERO);cc.uV.value.copy(q==='vela'?UNO:CERO);blanco.visible=q==='cielo';rayo.intensity=q==='rayo'||q==='rayo2'?PI:0;apunta(q==='rayo2'?1:0);vela.intensity=q==='vela'?PI:0;r.shadowMap.needsUpdate=true;};
  proy.dibuja(0,{alcance:.3});SON=crearSondas(r,S,[.30,.92,-.50],['cielo','rayo','rayo2','vela'].map(q=>[q,()=>solo(q)])).sh;
  /* reflejos para lo brillante (ojos, botones, latón): el cuarto en calma y con relámpago */
  const pm=new THREE.PMREMGenerator(r);cielo.m.visible=arbol.m.visible=true;blanco.visible=false;S.background=fondo;rayo.color.copy(LR);vela.color.copy(LV);
  for(const b of [0,1]){const rt=new THREE.WebGLCubeRenderTarget(128,{type:THREE.HalfFloatType}),k=new THREE.CubeCamera(.05,40,rt);k.position.set(.30,.95,-.30);S.add(k);cielo.poner(0,b,0,-2.85,1.2);luces(b,1,1);r.shadowMap.needsUpdate=true;k.update(r,S);ENV.push(pm.fromCubemap(rt.texture).texture);S.remove(k);}
  quita.forEach((o,i)=>o.visible=vis[i]);S.remove(blanco);r.setRenderTarget(null);}
function ambiente(b){const cc=cuarto.u;mezclaSondas(sonda.sh,SON,[['cielo',cc.uC.value],['rayo',cc.uR.value],['rayo2',cc.uR2.value],['vela',cc.uV.value]]);S.environment=ENV[b>.12?1:0];S.environmentIntensity=b>.12?Math.min(1.4,.25+b):1;}
/* ---------- lo que se calcula una vez ---------- la borla del gorro cuelga de verdad, la llama se dobla según cómo se mueve la mano y las pantuflas salen del pie en el instante justo */
const AGARRE=V3(.004,-.050,.020),m4=new THREE.Matrix4(),mundoDe=()=>chepe.root.updateMatrixWorld(true),mano=()=>AGARRE.clone().applyMatrix4(m4.multiplyMatrices(chepe.root.matrixWorld,chepe.mano.I.g.matrix));
let borla,velaEn;const U0=-1.4,U1=PUM+.75;{const po=chepe.ropa.poner,ca=chepe.cara.aplicar;chepe.ropa.poner=()=>{};chepe.cara.aplicar=()=>{};const K=[],A=[],f=100;for(let i=0;i<=(U1-U0)*f;i++){chepe.aplicar(pose(U0+i/f));mundoDe();K.push([V3().setFromMatrixPosition(chepe.cara.g.matrixWorld),new THREE.Quaternion().setFromRotationMatrix(chepe.cara.g.matrixWorld)]);A.push(mano());}
  chepe.ropa.poner=po;chepe.cara.aplicar=ca;const a=V3(),q=new THREE.Quaternion(),uno=V3(1,1,1);const en=(t)=>{const y=cl((t-U0)*f,0,K.length-1.001),i=Math.floor(y);return [i,y-i];};
  borla=simulaGorro((t,M)=>{const [i,y]=en(t);a.lerpVectors(K[i][0],K[i+1][0],y);q.copy(K[i][1]).slerp(K[i+1][1],y);return M.compose(a,q,uno);},{t0:U0,t1:U1,aire:(t)=>V3(1.5,0,-.4).multiplyScalar(viento(t,1)*.55)});velaEn=(t)=>{const [i,y]=en(t);return V3().lerpVectors(A[i],A[i+1],y);};}
const pieEn={},pieMundo=(l)=>(u)=>{const k=l+u;if(!pieEn[k]){chepe.aplicar(pose(u));mundoDe();pieEn[k]=chepe.pie[l].matrixWorld.clone();}return pieEn[k];};for(const l of ['I','D'])vuela(l,PUM+.5,pieMundo(l));
/* el aire caliente sube: la llama se inclina al revés de como se mueve la vela, y con el viento */
const llamaEn=(u)=>{const d=.035,a=velaEn(u),b=velaEn(u-d),c=velaEn(u-2.2*d),v=a.clone().sub(b).divideScalar(d).multiplyScalar(.6).add(b.sub(c).divideScalar(1.2*d).multiplyScalar(.4)),q=viento(u,1)*.20;return V3(-v.x*.95+q+.05*Math.sin(u*13)*Math.sin(u*5.1),-cl(v.y,-.5,1.4)*.25,-v.z*.95-q*.3+.04*Math.sin(u*11+2));};
let EST={};
function mundo(t){const u=num('tau',noche(t)),dv=abierto(t),c=camara(t);let k=t<CORTE.adentro?1:t>=CORTE.regresa+.45||u>=RAYOS[RAYOS.length-1].t-.002?1:0;k=num('dir',k);const de=destello(RAYOS,u),b=num('rayo',de.b);
  {const q=u-PUM,E=chepe.pijama.EX;E.t=u;E.vuelo=q>0?ss(.24,.50,q)*.95:0;}chepe.aplicar(pose(u));mundoDe();capa.poner(borla(u));for(const l of ['I','D']){ZAP[l].matrix.copy(vuela(l,u,pieMundo(l))||chepe.pie[l].matrixWorld);ZAP[l].matrixWorldNeedsUpdate=true;}
  candil.g.position.copy(mano());const L=llamaEn(u);candil.g.rotation.set(-.03-cl(L.z,-1,1)*.10,0,cl(L.x,-1,1)*.12);candil.g.updateMatrixWorld(true);
  const pa=.90+.10*Math.sin(u*23.1)*Math.sin(u*7.3+1)+.05*Math.sin(u*41);candil.u.uDo.value.copy(L);candil.u.uT.value=u;candil.u.uAl.value=.078*(1+.10*Math.sin(u*9.1)+.12*cl(-L.y*2,-1,1))*pa;candil.u.uF.value=pa;candil.uL.value=pa;
  vela.position.set(0,.215,0).applyMatrix4(candil.g.matrixWorld).addScaledVector(L,.022);
  const al=ss(3.0,5.3,u),ci=ss(3.9,5.1,u)*(.75+.25*Math.sin(u*2.2));proy.dibuja(u,{alcance:k?.15:al,cierra:k?.1:ci,borroso:c.vidrio?7:5.5});
  luces(b,k,pa,c.cie||1,num('base',c.base??.05));ambiente(b);cielo.poner(u,b,de.dib,-2.85,1.2);arbol.mueve(u);foco.mueve(u);hojas.mueve(u);lluvia.poner(u,Math.max(dv,.0004),new THREE.Color(.10,.15,.24).multiplyScalar(1+b*5),V3(1.6*rafaga(u),0,.5));salpique.poner(u,dv,rafaga(u),{b,LR,LV:new THREE.Color(LV.r,LV.g,LV.b).multiplyScalar(F.vela*pa/PI),am:new THREE.Color(LC.r,LC.g,LC.b).multiplyScalar(F.cie*.10),vela:vela.position,velaEn});EST={u,b,k,c,dv,pa};}
/* ---------- un cuadro ---------- donde algo se mueve muy rápido se promedian varios instantes: así sale el barrido natural de una cámara */
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',TMP=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false}),SUMA=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});
const copia=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},g:{value:1},f:{value:1}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float g,f;void main(){gl_FragColor=vec4(pow(max(texture2D(t,v).rgb,0.),vec3(g))*f,1.);}',depthTest:false,depthWrite:false,toneMapped:false,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation}));
const copiar=(de,a,g,f,mas)=>{const m=copia.material;m.uniforms.t.value=de.texture;m.uniforms.g.value=g;m.uniforms.f.value=f;m.blending=mas?THREE.CustomBlending:THREE.NoBlending;const ac=r.autoClear;r.autoClear=false;r.setRenderTarget(a);copia.render(r);r.autoClear=ac;};
const partes=(t)=>num('n',t>PUM+.10&&t<PUM+.62?4:t>=CORTE.regresa&&t<CORTE.cara?5:1);
function cuadro(t){const n=partes(t);if(n===1)return una(t,null);for(let i=0;i<n;i++){una(t+(i-(n-1)/2)/n*(.55/30),TMP);copiar(TMP,SUMA,2.2,1/n,i>0);}copiar(SUMA,null,1/2.2,1,false);}
function una(t,destino){mundo(t);const {u,c}=EST;r.shadowMap.needsUpdate=true;
  if(Q.has('cam')){const q=Q.get('cam').split(',').map(Number);cam.position.set(q[0],q[1],q[2]);cam.fov=q[6]||50;cam.updateProjectionMatrix();cam.lookAt(q[3],q[4],q[5]);}
  else{const g=c.agita||0;cam.position.set(c.pos[0]+g*Math.sin(t*71),c.pos[1]+g*Math.sin(t*93+1),c.pos[2]);cam.fov=c.fov;cam.updateProjectionMatrix();cam.lookAt(c.a[0]+g*Math.sin(t*83+2)*.8,c.a[1]+g*Math.cos(t*77)*.8,c.a[2]);}cam.updateMatrixWorld();
  if(!sin.has('espejo')){const cc=cuarto.u;cc.uEsp.value=0;cc.tEsp.value=NADA;espejo.toma(S,cam,()=>{cc.uCorte.value=.001;},()=>{cc.uCorte.value=-100;});cc.uEsp.value=1;cc.tEsp.value=espejo.tex;}
  lente.G.t.value=t;lente.G.exposicion.value=c.exp||1;lente.dibujar(S,cam,{destino,foco:num('foco',c.foco),apertura:sin.has('dof')?0:num('ap',c.ap),maximo:c.max,ao:.55,radioAO:.07,umbral:1.2,agua:(A,d,q)=>{let co=A.texture,pr=d;if(!sin.has('aire'))co=aire.pinta(co,d,q,rayo,{uDen:num('den',c.den),uG:.35,uT:u,uVe:vela.position,uVC:V3(LV.r,LV.g,LV.b).multiplyScalar(F.vela*.35*EST.pa),uAm:V3(LC.r,LC.g,LC.b).multiplyScalar(F.cie*.10),uVi:V3(.05,.02,0)});
    {const q=u-PUM,R=343*q;if(q>0&&R<9)co=onda.pinta(co,pr,cam,OLLA,R,1/(1+R*.10));}
    if(c.vidrio)co=gotas.pinta(u,co,{b:EST.b,LR,am:new THREE.Color(LC.r,LC.g,LC.b).multiplyScalar(F.cie*.075),f:c.enfoca,radio:c.radio,em:c.em});return {color:co,prof:pr};}});}
/* para revisar: la silueta que proyecta la ventana */
const verProy=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){vec2 u=vec2(v.x,(v.y-.5)*16./9.+.5);gl_FragColor=vec4(pow(texture2D(t,u).rgb*.6,vec3(.45))*step(abs(u.y-.5),.5),1.);}'}));
window.DUR=DUR;window.renderAt=async(t)=>{const a=performance.now();if(Q.has('proy')){proy.dibuja(t,{alcance:num('alc',0),cierra:num('cie',0)});verProy.material.uniforms.t.value=proy.tex;r.setRenderTarget(null);verProy.render(r);x.drawImage(gl,0,0);return;}
  cuadro(t);x.drawImage(gl,0,0);if(!sin.has('letras'))letras(x,t,noche(t),w/1080);x.getImageData(0,0,1,1);if(Q.has('ms'))console.log('> cuadro ms',Math.round(performance.now()-a));};
if(!Q.has('cap')){const b=document.getElementById('play'),au=document.getElementById('aud');b.onclick=()=>{b.remove();au.play();const f=()=>{window.renderAt(Math.min(au.currentTime,DUR-.02));if(!au.ended)requestAnimationFrame(f);};f();};}
await window.renderAt(1);window.ready=true;
