/* Del inodoro al vaso, contado por Clara, la gota. Todo se calcula para cualquier instante t (window.renderAt).
   agua.js = el agua · clara.js = la gota · torre.js = las máquinas · chorro.js y burbujas.js = lo que cae y lo que flota */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {crearAgua,cuarto} from './agua.js';
import {crearClara} from './clara.js';
import {crearVaso,luzMesa,VASO,radio} from './vaso.js';
import {crearTorre,FILA,COL,TECHO,SUELO,MESA} from './torre.js';
import {crearGotas} from './chorro.js';
import {crearRemolino} from './remolino.js';
import {CORTE,camara,claraTorre,claraVaso,claraTaza,remolino,manoChepe,barrido} from './viaje.js';
import {crearMojado,mojado} from './mojado.js';
import {crearRitmo} from './ritmo.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {MANOS,mezclaMano} from '../../../personajes/v2/manos.js';
import {ESCALA} from '../../../personajes/v2/materiales.js';
import {letras} from './letras.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):.5,W=1080,H=1920,w=Math.round(W*ESC),h=Math.round(H*ESC),V3=(...a)=>new THREE.Vector3(...a);
const cv=document.getElementById('c');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const lente=crearLente(r,w,h),LG=lente.G;LG.vineta.value=.16;LG.brillo.value=.10;LG.grano.value=.006;LG.sat.value=1.08;LG.sombras.value.setRGB(.002,.003,.005);
const s=new THREE.Scene();s.environment=cuarto(r);s.environmentIntensity=.55;
const cam=new THREE.PerspectiveCamera(30,W/H,.05,40),agua=crearAgua(r,w,h),G=agua.G;
/* ---------- luces: el sol entra de atrás y arriba, y un relleno suave de frente ---------- */
const sol=new THREE.DirectionalLight(0xfff0d6,3.3);sol.castShadow=true;sol.shadow.mapSize.set(3072,4096);sol.shadow.bias=-.0006;sol.shadow.normalBias=.008;s.add(sol,sol.target);
const rel=new THREE.DirectionalLight(0xe2efff,1.5);rel.position.set(-1.8,2.2,3.4);s.add(rel);s.add(new THREE.HemisphereLight(0xdff1ff,0xffdfb8,.55));
/* ---------- fondo ---------- */
/* pared azul profundo con una ventana alta por donde entra el sol (se ve borrosa porque está lejos) */
const mF=new THREE.ShaderMaterial({uniforms:{uT:G.uT},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec2 u;varying vec3 w;uniform float uT;
  float cu(vec2 p,vec2 t,float s){vec2 q=smoothstep(t+s,t-s,abs(p));return q.x*q.y;}
  void main(){vec3 c=mix(vec3(.010,.052,.088),vec3(.040,.200,.285),exp(-dot((w.xy-vec2(.2,1.5))*vec2(.42,.27),(w.xy-vec2(.2,1.5))*vec2(.42,.27))));
    vec2 p=w.xy-vec2(-2.38,4.35);float v=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++)v+=cu(p-vec2(float(i)-.5,(float(j)-.5)*1.32)*.80,vec2(.355,.485),.03);float g=exp(-dot(p*vec2(.62,.50),p*vec2(.62,.50)));c+=vec3(1.,.74,.44)*g*.42;c=mix(c,vec3(3.4,2.75,1.9)*(.82+.18*smoothstep(-1.,1.,p.y)),min(v,1.));
    /* rayos que bajan por el aire */vec2 d=normalize(vec2(.50,-1.));float a=dot(p,vec2(-d.y,d.x)),l=dot(p,d);float ra=0.;for(int i=0;i<4;i++){float k=float(i)*.40-.62;ra+=smoothstep(.17+.05*l,.02,abs(a-k*(1.+.12*l)));}c+=vec3(1.,.78,.48)*.115*ra*smoothstep(-.2,.9,l)*exp(-max(l,0.)*.34);gl_FragColor=vec4(c,1.);}`});
const fo=new THREE.Mesh(new THREE.PlaneGeometry(16,13),mF),fondo=new THREE.Scene();fo.position.set(0,1.7,-4.5);s.add(fo);{const f=new THREE.Mesh(fo.geometry,mF);f.position.copy(fo.position);fondo.add(f);}
/* mesa de madera */
const mm=new THREE.MeshPhysicalMaterial({color:0x74401d,roughness:.44,clearcoat:.35,clearcoatRoughness:.25});mm.onBeforeCompile=(q)=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW;float hx(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hx(i),hx(i+vec2(1,0)),f.x),mix(hx(i+vec2(0,1)),hx(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
  {float t=floor(vW.z*3.4),v=fract(vW.z*3.4);vec2 p=vec2(vW.x*1.3+t*7.7,vW.z*17.);float a=nx(p*vec2(1.,1.)+nx(p*.6)*1.6),b=nx(p*vec2(9.,5.));diffuseColor.rgb*=mix(.62,1.18,a)*mix(.90,1.06,b)*(.88+.20*hx(vec2(t,3.)));diffuseColor.rgb*=mix(.42,1.,smoothstep(.0,.025,min(v,1.-v)));}`);};
const mesa=new THREE.Mesh(new THREE.BoxGeometry(11,.12,10.5),mm);mesa.position.set(0,MESA-.06,3.6);mesa.receiveShadow=true;s.add(mesa);
/* barra de cocina, cerca de la cámara: aquí se para el vaso */
const BARRA=.42,barra=new THREE.Mesh(new RoundedBoxGeometry(7,.09,3.2,4,.02),mm);barra.position.set(0,BARRA-.045,7.55);barra.castShadow=false;s.add(barra);

const torre=crearTorre(agua),P=torre.P;s.add(torre.g);
const clara=crearClara(agua);s.add(clara.sombra);
/* ---------- el vaso, con otra Clara (la limpia) asomada ---------- */
const vaso=crearVaso(agua),clv=crearClara(agua),cVA=new THREE.Scene(),cVL=new THREE.Scene(),cVF=new THREE.Scene();cVA.add(vaso.atras);cVL.add(clv.me);cVF.add(vaso.frente);agua.capas.push(cVA,cVL,cVF);
const PV=Q.has('pv')?Q.get('pv').split(',').map(Number):[-.29,.42,6.75],NIV=.338,RV=.112;
/* forma sencilla del vaso con Clara, para calcular la luz que junta sobre la mesa */
const forma=(px,y,z)=>{const q=Math.hypot(px,z),R=VASO.rb+(VASO.rt-VASO.rb)*y/VASO.alto,va=Math.max(q-R,y-NIV,-y),b=Math.hypot(px,(y-.466)*1.03,z)-RV,u=Math.hypot(px,(y-.536),z)-.066,w=Math.hypot(px-.004,(y-.602),z)-.030;return Math.min(va,b,u,w);};
const lm=luzMesa(forma,[.36,-1,.42]);lm.position.add(V3(...PV));s.add(lm);
const salta=crearGotas(agua,{en:[PV[0],PV[1]+NIV,PV[2]],n:46,fuerza:1.25,radio:[.0022,.0090],una:1,abre:.75}),salta2=crearGotas(agua,{en:[PV[0],PV[1]+NIV,PV[2]],n:40,fuerza:1.15,radio:[.0022,.0085],una:1,abre:.8,semilla:4});agua.despues.add(salta.me,salta2.me);salta.u.uIni.value=.10;salta2.u.uIni.value=CORTE.vaso+.24;for(const g of [salta,salta2])g.u.uFu.value=1.25;
/* ---------- la taza: el agua que gira ---------- */
const TI=torre.inodoro.g,TA=[TI.position.x,TI.position.y+.150*TI.scale.x,TI.position.z+.040*TI.scale.x],rem=crearRemolino(agua);rem.me.position.set(...TA);agua.despues.add(rem.me);let hoyo;{/* el hoyo de la taza: oscuro con orilla suave, y sombra adentro de la porcelana */const h=new THREE.Mesh(new THREE.CircleGeometry(.105,56),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u*vec2(1.25,1.));gl_FragColor=vec4(.018,.012,.008,max(smoothstep(.36,.20,r),.62*smoothstep(1.,.25,r)));}'}));h.rotation.x=-Math.PI/2;h.position.set(TA[0],TA[1]-.036,TA[2]);h.renderOrder=3;s.add(h);h.material.depthTest=false;h.visible=false;hoyo=h;}
/* ---------- Don Chepe: por ahora solo se le ve la mano (viene por el vaso) ---------- */
const KC=4.3,chepe=crearPersonaje('chepe');chepe.root.scale.setScalar(KC);s.add(chepe.root);
const ponChepe=(t)=>{const m=manoChepe(t,V),q=m.susto,D=mezclaMano(mezclaMano(MANOS.suave,MANOS.agarrar,.35+.35*m.cierra),MANOS.abierta,q);chepe.aplicar({pos:[1.12+.10*q,PV[2]+.50,-2.02],yaw:-Math.PI/2-.10,pecho:{incl:.16-.14*q,giro:.18,lado:0},cab:{},manoD:{p:[.3,.1,.8],codo:[.75,-.62,-.1],d:[-.10,.10+.55*q,1-.35*q],n:[-1,-.05-.1*q,.12],dedos:D,mundo:{w:1,p:m.w}},cara:{sonrisa:.4}});};
const cTa=new THREE.Scene();agua.capas.push(cTa);cTa.add(clara.me);
const V={PV,VASO,NIV,TA},VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null,VIS=Q.has('vis')?Q.get('vis').split(';').map(q=>q.split(',').map(Number)):null,fru=new THREE.Frustum(),m4=new THREE.Matrix4(),caj=P.map(p=>p&&new THREE.Box3(p.min,p.max)),cajL=new THREE.Box3(torre.laguna.min,torre.laguna.max);
/* ---------- un cuadro ---------- */
const pinta=(t,vi)=>{G.uT.value=t;LG.t.value=t;torre.mover(t);
  const c=vi||VER||camara(t,V);cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);cam.fov=c[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  /* solo se calculan las peceras que se ven */
  fru.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(let k=1;k<=6;k++)P[k].ver=fru.intersectsBox(caj[k]);torre.laguna.ver=fru.intersectsBox(cajL);
  /* la sombra del sol cubre lo que la cámara está viendo */
  const di=Math.hypot(c[0]-c[3],c[1]-c[4],c[2]-c[5]),al=Math.min(3.1,di*Math.tan(cam.fov*Math.PI/360)+.75);sol.target.position.set(0,c[4],0);sol.position.copy(G.uSol.value).multiplyScalar(-6).add(sol.target.position);Object.assign(sol.shadow.camera,{left:-1.9,right:1.9,top:al,bottom:-al,near:1,far:12});sol.shadow.camera.updateProjectionMatrix();
  /* quién está en escena */
  chepe.root.visible=!Q.has('sinmano')&&(vi?Q.has('mano'):!VER&&(t<CORTE.inodoro||t>16.05));ESCALA.value=chepe.root.visible?KC:1;if(chepe.root.visible)ponChepe(t);
  const enV=vi||VER?!Q.has('sinvaso'):t<CORTE.inodoro||t>=CORTE.vaso,enT=!vi&&!VER&&t>=CORTE.inodoro&&t<CORTE.torre;sol.intensity=enT&&t>=CORTE.taza?1.95:enT?2.8:3.3;vaso.poner(PV,t,enV);clv.me.visible=lm.visible=enV;clv.sombra.visible=false;salta.me.visible=salta2.me.visible=enV;lm.material.uniforms.uT.value=t;if(enV){const tv=vi||VER?1.1+.0*t:t;clv.aplicar(claraVaso(tv,V),t,cam,h);lm.material.uniforms.uK.value=1;}
  rem.me.visible=enT;hoyo.visible=enT&&t>=CORTE.taza;const rm=remolino(t);rem.u.uK.value=rm.k;rem.u.uGi.value=rm.giro;rem.u.uBa.value=rm.baja;torre.inodoro.cuerpo.receiveShadow=t>=CORTE.taza;torre.inodoro.palanca.rotation.z=.95*ss(2.52,2.60,t)*ss(3.4,3.0,t);{const en=!vi&&!VER&&t>=CORTE.inodoro&&t<CORTE.torre;torre.chorros[0].me.visible=torre.gotas[0].me.visible=!en;}
  if(enT){if(clara.me.parent!==cTa)cTa.add(clara.me);clara.me.visible=t>=CORTE.taza-.5;clara.aplicar(claraTaza(t,TA),t,cam,h);clara.sombra.visible=false;}
  else{if(clara.me.parent!==agua.antes)agua.antes.add(clara.me);let q=claraTorre(P,t);if(vi||VER){const L=Q.has('cl')?Q.get('cl').split(';'):null,l=L?L[Math.min(L.length-1,vi?VIS.indexOf(vi):0)].split(',').map(Number):[-.78,2.90,.12,.10,1,1];q={ver:true,p:{pos:l.slice(0,3),r:l[3],sucia:l[4],agua:l[5]?P[l[5]]:null,yaw:.1,I:{p:[1.52,.62+.16*Math.sin(t*6),.35]},D:{p:[-1.40,-.42,.55]},cara:{sonrisa:.85,boca:.35,mira:[.1,.1],cejas:.5}}};}clara.me.visible=q.ver;if(q.ver)clara.aplicar(q.p,t,cam,h);clara.sombra.visible=q.ver;}
  /* las lámparas prenden cuando ella llega */
  const uv=vi||VER?1:(.55+.45*ss(12.80,12.95,t)*(1-ss(15.6,16.5,t))+.55*Math.exp(-(((t-13.02)/.13)**2)))*(1-.90*ss(13.16,13.50,t)*(1-ss(14.3,14.5,t)));/* baja al salir (para que los tubos no crucen como destellos) y al final queda igual que al principio */torre.uv(uv);torre.letreros[6].visible=!(t>13.55&&t<14.6);/* al bajar volando, el letrero blanco cruzaba la pantalla como un destello */
  lente.dibujar(s,cam,{foco:+(Q.get('foco')||c[7]||di-.28),apertura:+(Q.get('ap')||c[8]||22),ao:.75,radioAO:.05,umbral:1.4,agua:(A,d,k)=>agua.pasar(A,d,k,{sol,fondo})});
};
const moj=crearMojado(w,h),RI=await crearRitmo(new URL('../tiempos.json',import.meta.url).href);
window.renderAt=async(t)=>{const w0=performance.now(),vi=VIS&&VIS[Math.min(VIS.length-1,Math.floor(t))];if(vi)t=+(Q.get('tt')||2)+(t%1);else if(!VER)t=RI.anim(t);
  pinta(t,vi);x.drawImage(gl,0,0,w,h);const e=!vi&&!VER&&mojado(t,barrido(t,V));if(e)x.drawImage(moj.pintar(x.canvas,e),0,0,w,h);
  if(!vi&&!VER||Q.has('letras'))letras(x,t,w/1080);x.getImageData(0,0,1,1);if(Q.has('ms'))console.log('> cuadro ms',Math.round(performance.now()-w0));};
agua.antes.add(clara.me);window.K={torre,agua,cam,s,sol,clara,THREE};
await window.renderAt(1);window.ready=true;
