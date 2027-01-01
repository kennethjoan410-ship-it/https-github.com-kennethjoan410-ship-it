/* La escena completa: del chat a la fiesta en el muelle. Todo se calcula para cualquier instante t.
   Para revisar: ?cam=x,y,z,tx,ty,tz,fov · ?sin=gente,haz,dof,papel */
import * as THREE from 'three';
import {U,V3,v,FIESTA,crearPuntos} from './luces.js';
import {crearCielo,crearPueblo,crearAgua,crearMuelle,crearGuirnaldas,CIELO} from './lago.js';
import {crearCohetes} from './cohetes.js';
import {crearBola} from './bola.js';
import {crearChat} from './chat.js';
import {crearPapel} from './papel.js';
import {crearHaz} from './haz.js';
import {crearEstrellita} from './estrellita.js';
import {crearFiesta} from './baile.js';
import {vuela} from '../../susto/js/compartido.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {DUR,PUM,BOLA,ROMPE,GRAN,FOTO,BO,RB,golpe} from './guion.js';
const PI=Math.PI;
/* segundo, dónde está la cámara, a dónde mira, lente */
const CAM=vuela([[0,0,1.18,5.5,0,1.18,0,34],[2.55,0,1.18,5.5,0,1.18,0,34],[3.7,-.24,1.16,4.95,-.05,1.10,0,34],[4.95,-1.16,1.02,4.02,-.33,.96,.06,34],[6.15,.02,.80,4.05,.0,.88,.10,34],[7.15,1.00,.68,4.15,.12,.94,.05,34],[8.20,.14,.58,4.95,.01,1.52,-1,35],[9.5,-.06,.60,5.25,0,1.70,-1,36],[10.6,0,.62,5.22,0,1.66,-1,36],[DUR+.1,0,.64,5.02,0,1.62,-1,35.4]]);
export function crear(ctx){const {r,w,h,Q,sin,lente}=ctx;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,9/16,.05,300);S.add(cam);
  const cielo=crearCielo(),pueblo=crearPueblo(),agua=crearAgua(r,w,h),muelle=crearMuelle(),guir=crearGuirnaldas(),coh=crearCohetes(),bola=crearBola(),estre=crearEstrellita();
  S.add(cielo.m,pueblo.m,agua.m,muelle.g,guir.g,coh.m,bola.g,estre.m);
  /* el chat en el aire, justo del tamaño del cuadro */
  const chat=crearChat(),tx=new THREE.CanvasTexture(chat.c);tx.colorSpace=THREE.SRGBColorSpace;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.anisotropy=8;const DI=3.2,plano={c:V3(0,1.18,5.5-DI),alto:2*DI*Math.tan(17*PI/180)};const papel=crearPapel(tx,plano);S.add(papel.m);
  /* ---------- luces ---------- */
  {const pm=new THREE.PMREMGenerator(r),es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(10,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,toneMapped:false,uniforms:{uFD:v(V3(0,.35,-1).normalize()),uFC:v(V3(.35,.30,.42))},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${FIESTA}void main(){gl_FragColor=vec4(fiesta(normalize(d)),1.);}`})));S.environment=pm.fromScene(es,.03).texture;S.environmentIntensity=.95;}
  const hemi=new THREE.HemisphereLight('#7f93dc','#7a4a34',.62);S.add(hemi);
  const sombra=(l,T,a,b,bi,nb,ra)=>{l.castShadow=true;l.shadow.mapSize.set(T,T);l.shadow.camera.near=a;l.shadow.camera.far=b;l.shadow.bias=bi;l.shadow.normalBias=nb;l.shadow.radius=ra;};
  const cal=new THREE.SpotLight('#ffcf9a',3.3,0,.46,.55,0);cal.position.set(-1.9,2.75,3.9);cal.target.position.set(.02,.45,.05);sombra(cal,2048,2.5,9,-.0005,.012,3.2);S.add(cal,cal.target);
  const disco=new THREE.SpotLight('#ffffff',0,0,1.13,.25,1);sombra(disco,1536,.30,7,-.0012,.014,2.2);S.add(disco,disco.target);const puntos=crearPuntos(r,1024);disco.map=puntos.tex;
  const fuego=new THREE.DirectionalLight('#ffffff',0);sombra(fuego,1536,1,18,-.0008,.020,3.0);Object.assign(fuego.shadow.camera,{left:-2.3,right:2.3,top:2.3,bottom:-2.3});S.add(fuego,fuego.target);
  const chis=new THREE.PointLight('#ffb765',0,2.6,2);S.add(chis);
  /* ---------- los que bailan ---------- */
  const fi=sin.has('gente')?null:crearFiesta(S);
  /* caja de madera donde se para Tavo */
  const caja=new THREE.Group();{const g=new THREE.BoxGeometry(.52,.052,.40);for(let i=0;i<7;i++){const m=new THREE.Mesh(g,muelle.tabla);m.scale.y=i===6?.8:.86;m.position.set(.0,.026+i*.056,-.46);m.castShadow=m.receiveShadow=true;caja.add(m);}S.add(caja);}
  const haz=crearHaz(r,w,h),am=V3(),col=new THREE.Color(),dir=V3(),VACIO=[];
  lente.G.grano.value=.016;lente.G.vineta.value=.30;lente.G.sat.value=1.10;lente.G.contraste.value=1.05;lente.G.sombras.value.setRGB(.0008,.0012,.0050);
  const fijo=Q.has('cam')?Q.get('cam').split(',').map(Number):null;
  const SOLO=[muelle.g,guir.g,agua.m,cielo.m,pueblo.m,coh.m,caja];
  function una(t,destino){const C=fijo||CAM(t),chatSolo=t<ROMPE;
    const tem=t>PUM&&t<ROMPE?Math.exp(-(t-PUM)*7)*.010:0;/* tembladita del cañón */
    cam.position.set(C[0],C[1],C[2]);cam.fov=C[6]||34;cam.up.set(.9*tem*Math.sin(t*61),1,0);cam.lookAt(C[3]+tem*Math.sin(t*77),C[4]+tem*Math.cos(t*69),C[5]);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    for(const o of SOLO)o.visible=!chatSolo;if(fi)for(const o of fi.TODOS)o.visible=!chatSolo;if(fi)fi.estre.visible=!chatSolo;estre.m.visible=!chatSolo;
    /* ---------- bola: baja, se acomoda con rebote y al final la suben ---------- */
    const u=t-PUM-.10,ba=u<=0?1:Math.exp(-6.5*u)*Math.cos(10.5*u),sube=ss(GRAN-.75,GRAN-.10,t);const k=lerp(.60,1,ss(ROMPE+.06,ROMPE+.55,t));const P=V3(BO[0],BO[1]+1.55*cl(ba,-1,1)+2.3*sube,BO[2]);const c0=V3(0,1.18,5.5);P.sub(c0).multiplyScalar(k).add(c0);bola.g.position.copy(P);bola.g.scale.setScalar(k);bola.g.visible=t>PUM-.05&&sube<1;
    bola.g.rotation.z=.05*Math.sin(t*2.6)*Math.exp(-Math.max(0,t-ROMPE)*.35);bola.g.updateMatrixWorld(true);U.uGi.value=.55*t+1.9*Math.exp(-Math.max(0,t-PUM)*1.3)+.10*Math.sin(t*PI);U.uBo.value.copy(P);bola.poner(t,cam);
    /* ---------- cohetes y cielo ---------- */
    cielo.u.uT.value=t;cielo.u.uO.value.copy(cam.position);cielo.m.position.copy(cam.position);pueblo.u.uT.value=t;coh.u.uT.value=t;coh.luz(t,cielo.u,col,dir);U.uFC.value.set(col.r,col.g,col.b);U.uFD.value.copy(dir).sub(V3(0,.8,0)).normalize();
    agua.u.uT.value=t;agua.u.uLuz.value.copy(U.uFC.value);agua.u.uDir.value.copy(dir).sub(V3(0,0,-9));guir.u.uG.value=golpe(t);guir.u.uT.value=t;
    /* ---------- luces ---------- */
    disco.position.copy(P);disco.target.position.set(P.x*.5,-.2,P.z-.55);disco.target.updateMatrixWorld();disco.updateMatrixWorld();disco.intensity=10.5*ss(ROMPE,ROMPE+.5,t)*(1+.75*sube);
    fuego.color.copy(col);{const mx=Math.max(col.r,col.g,col.b,1e-4);fuego.color.multiplyScalar(1/mx);fuego.intensity=2.7*Math.min(mx,1.4);}fuego.position.copy(U.uFD.value).multiplyScalar(8).add(V3(0,.5,0));fuego.target.position.set(0,.5,0);fuego.target.updateMatrixWorld();
    chat.dibuja(Math.min(t,ROMPE));if(t<ROMPE+.05||!una.listo){tx.needsUpdate=true;una.listo=true;}
    const pu=papel.u;pu.uT.value=t;pu.uB.value.copy(P);pu.uCa.value.copy(cam.position);pu.uHay.value=ss(PUM+.08,BOLA-.05,t);pu.uNo.value=lerp(1,.66,ss(PUM+.2,ROMPE,t));
    if(fi&&!chatSolo){const fl=estre.poner(t,fi.puntaEn,1-.0*t);fi.poner(t);chis.position.copy(fi.PUNTA);chis.intensity=.42*fl;}else chis.intensity=0;
    /* ---------- dibujar ---------- */
    lente.G.t.value=t;r.shadowMap.needsUpdate=!chatSolo;
    for(const m of [cal,disco,fuego,hemi,chis])m.visible=!chatSolo;
    if(chatSolo){lente.G.exposicion.value=1;lente.G.brillo.value=.05;lente.dibujar(S,cam,{foco:DI,apertura:0,ao:0,destino,umbral:1.15});return;}
    puntos.dibuja(disco);r.shadowMap.autoUpdate=false;const px=agua.alto*2;pueblo.u.uPx.value=px/2;coh.u.uPx.value=px/2;agua.toma(S,cam);r.shadowMap.needsUpdate=true;pueblo.u.uPx.value=h;coh.u.uPx.value=h;
    const en=ss(ROMPE,ROMPE+.6,t),gr=ss(GRAN-.6,GRAN,t);lente.G.exposicion.value=1.08;lente.G.brillo.value=.075;am.set(.0006,.0009,.0028).addScaledVector(U.uFC.value,.0012);
    const D=V3(0,.75,.1).distanceTo(cam.position);lente.dibujar(S,cam,{foco:lerp(DI,D,ss(ROMPE+.35,ROMPE+.95,t)),apertura:sin.has('dof')?0:lerp(lerp(3,6.5,ss(ROMPE+.6,ROMPE+1.3,t)),1.6,gr),maximo:lerp(7,2.4,gr),ao:.8,radioAO:.075,umbral:1.05,destino,agua:sin.has('haz')?null:(A,dep,c)=>({color:haz(A.texture,dep,c,disco,{den:.0092*en*lerp(.62,1,ss(ROMPE+.9,ROMPE+1.9,t))*(1-.50*gr),t,am}),prof:dep})});}
  return {una,cam,partes:(t)=>(t>PUM&&t<PUM+.24)||(t>ROMPE&&t<ROMPE+.5)?3:1};}
