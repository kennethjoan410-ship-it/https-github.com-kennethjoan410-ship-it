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
import {crearChorro,crearGotas} from './chorro.js';
import {crearRemolino} from './remolino.js';
import {C,TOTAL,entre} from './guion.js';
import {claraTorre,camaraTorre,lugar} from './vuelo.js';
import {esMesa,claraVaso,manoChepe,camMesa,nivel,esTaza,claraTaza,camTaza,remolino} from './mesa.js';
import {crearTubo,X0,NIVEL,RT} from './tubo.js';
import {claraTubo,camTubo,bolaTubo} from './surf.js';
import {crearUtileria} from './utileria.js';
import {crearPortero} from './portero.js';
import {crearMicro,X1} from './micro.js';
import {crearLiquido,actuaChepe,vasoSolo,crearPolvo,camChepe} from './chepe.js';
import {crearMojado,mojado,barrido} from './mojado.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {MANOS,mezclaMano} from '../../../personajes/v2/manos.js';
import {ESCALA} from '../../../personajes/v2/materiales.js';
import {letras,conMicro} from './letras.js';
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
/* salpicones: [segundo, x, y, z, cuántas gotas, fuerza, mugre] */
const enTorre=(k,x,z=.09)=>[x,2.0,z];
const SALP=[[.10,PV[0],PV[1]+NIV,PV[2],46,1.25,0],[47.92,PV[0],PV[1]+NIV,PV[2],40,1.15,0],[49.05,PV[0],PV[1]+NIV,PV[2],16,.9,0],
  [12.15,-.885,3.285,.10,46,1.7,1],[16.17,-.80,3.285,.12,70,2.3,1],[17.08,-.19,3.285,.10,26,1.2,.9],[17.42,.16,3.285,.10,30,1.3,.8],[22.05,.935,2.045,.09,44,1.6,.6],[26.12,.16,2.045,.10,26,1.2,.25],[26.46,-.16,2.045,.10,34,1.4,.15],[31.05,-.935,.805,.09,44,1.6,0],[36.50,-.12,.805,.10,28,1.2,0],[36.84,.17,.805,.10,38,1.5,0],[44.50,.80,.805,.10,22,1.0,0],[45.00,.935,-.375,.10,40,1.4,0],
  [54.12,0,0,0,30,.75,1]].map(([t,x,y,z,n,f,su],i)=>{const g=crearGotas(agua,{en:[x,y,z],n,fuerza:f,radio:[.0018,i===4?.0125:.0088],una:1,abre:.8,semilla:i+3,sucia:su});g.u.uIni.value=t;g.t=t;agua.despues.add(g.me);return g;});
/* ---------- la taza: el agua que gira ---------- */
const TI=torre.inodoro.g,TA=[TI.position.x,TI.position.y+.150*TI.scale.x,TI.position.z+.040*TI.scale.x],rem=crearRemolino(agua);rem.me.position.set(...TA);agua.despues.add(rem.me);SALP.at(-1).u.uEn.value.set(...TA);SALP.at(-1).u.uRa.value.set(.0008,.0036);let hoyo;{/* el hoyo de la taza: oscuro con orilla suave, y sombra adentro de la porcelana */const h=new THREE.Mesh(new THREE.CircleGeometry(.105,56),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u*vec2(1.25,1.));gl_FragColor=vec4(.018,.012,.008,max(smoothstep(.36,.20,r),.62*smoothstep(1.,.25,r)));}'}));h.rotation.x=-Math.PI/2;h.position.set(TA[0],TA[1]-.036,TA[2]);h.renderOrder=3;s.add(h);h.material.depthTest=false;h.visible=false;hoyo=h;}
/* ---------- Don Chepe: por ahora solo se le ve la mano (viene por el vaso) ---------- */
const KC=4.3,chepe=crearPersonaje('chepe');chepe.root.scale.setScalar(KC);s.add(chepe.root);
const ponChepe=(t)=>{const m=manoChepe(t,V),q=m.susto,D=mezclaMano(mezclaMano(MANOS.suave,MANOS.agarrar,.35+.35*m.cierra),MANOS.abierta,q);chepe.aplicar({pos:[1.12+.10*q,PV[2]+.50,-2.02],yaw:-Math.PI/2-.10,pecho:{incl:.16-.14*q,giro:.18,lado:0},cab:{},manoD:{p:[.3,.1,.8],codo:[.75,-.62,-.1],d:[-.10,.10+.55*q,1-.35*q],n:[-1,-.05-.1*q,.12],dedos:D,mundo:{w:1,p:m.w}},cara:{sonrisa:.4}});};
/* la llave que llena el vaso */
const llave=new THREE.Group();{const mL=new THREE.MeshStandardMaterial({color:0xd9a441,metalness:1,roughness:.2}),me=(g,p,r)=>{const o=new THREE.Mesh(g,mL);o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=true;llave.add(o);};me(new THREE.TorusGeometry(.17,.026,18,48,Math.PI),[.17,.98,0]);me(new THREE.CylinderGeometry(.026,.026,.98,24),[.34,.49,0]);me(new THREE.CylinderGeometry(.034,.029,.075,28),[0,.955,0]);me(new THREE.CylinderGeometry(.060,.072,.030,36),[.34,.015,0]);llave.position.set(PV[0],PV[1],PV[2]);llave.scale.set(1,.92,1);}s.add(llave);
const ch7=crearChorro(agua,{de:[PV[0],PV[1]+.86,PV[2]],a:[PV[0],PV[1]+.3,PV[2]],r:.017,sucia:0,semilla:5,vel:1.3,espuma:.30,claro:1,tinte:[.92,1.04,1.10]});agua.despues.add(ch7.me);
const cTa=new THREE.Scene();agua.capas.push(cTa);cTa.add(clara.me);
const V={PV,VASO,NIV,TA},VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null,VIS=Q.has('vis')?Q.get('vis').split(';').map(q=>q.split(',').map(Number)):null,fru=new THREE.Frustum(),m4=new THREE.Matrix4(),caj=P.map(p=>p&&new THREE.Box3(p.min,p.max)),cajL=new THREE.Box3(torre.laguna.min,torre.laguna.max);
/* ---------- un cuadro ---------- */
const tubo=crearTubo(agua);tubo.g.visible=false;s.add(tubo.g);const bolaT=torre.rejas.bg.clone();bolaT.position.set(0,0,0);tubo.g.parent.add(bolaT);
const util=crearUtileria(s,torre),portero=crearPortero(s,torre),micro=crearMicro(agua);micro.g.visible=false;s.add(micro.g);const liq=crearLiquido(agua),polvo=crearPolvo();cVL.add(liq.me);liq.me.visible=false;conMicro(micro);s.add(polvo.m);polvo.m.visible=false;/* sombra del vaso cuando se queda solo en la barra */const somV=new THREE.Mesh(new THREE.PlaneGeometry(.62,.46),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float uA;void main(){float a=smoothstep(1.,.12,length(u));gl_FragColor=vec4(.055,.016,.004,a*uA);}'}));somV.rotation.x=-Math.PI/2;somV.visible=false;s.add(somV);
/* en qué escena estamos */
const escena=(t)=>esMesa(t)?'mesa':t>=C.chepe&&t<C.bano?'chepe':t<C.taza?'inodoro':esTaza(t)?'taza':t<C.torre?'tubo':t>=C.micro&&t<C.torre2?'micro':'torre';
const SOLC=G.uSolC.value.clone(),AMA=G.uAmA.value.clone(),FO=fo;
/* ondas en el agua donde cae algo */
{const ev=(k,i,x,z,t0,f)=>P[k].evento(i,x,z,t0,f);ev(1,0,-.885,.10,12.15,.016);ev(1,1,-.80,.12,16.17,.030);ev(1,2,-.19,.10,17.06,.012);ev(2,0,.16,.10,17.42,.016);ev(2,1,.82,.09,21.58,.008);ev(3,0,.935,.09,22.05,.016);ev(3,1,.16,.10,26.12,.012);ev(4,0,-.16,.10,26.46,.016);ev(5,0,-.935,.09,31.05,.016);ev(5,1,-.12,.10,36.50,.010);ev(6,0,.17,.10,36.84,.016);ev(6,1,.80,.10,44.50,.010);}
const camara=(t)=>{const e=escena(t);if(e==='mesa')return camMesa(t,V);if(e==='inodoro'){const u=(t-C.inodoro)/(C.taza-C.inodoro),z=lerp(1.98,1.72,u),lat=Math.exp(-(t-C.inodoro)*17);return [TA[0]-.62+.10*u,TA[1]+.52,TA[2]+z,TA[0]-.030,TA[1]+.200-1.0*lat,TA[2]-.08,31,z*1.08,18];}if(e==='taza')return camTaza(t,TA);if(e==='tubo')return camTubo(t);if(e==='micro')return micro.cam(t);if(e==='chepe')return camChepe(t);return camaraTorre(t);};
/* pinta la escena del segundo t; vi = cámara de prueba */
const pinta=(t,vi)=>{const prueba=!!(vi||VER),e=prueba?'torre':escena(t);G.uT.value=t;LG.t.value=t;torre.mover(t);util.mover(t);portero.mover(t,e==='torre'&&t>31&&t<37);
  const c=vi||VER||camara(t);cam.position.set(c[0],c[1],c[2]);cam.up.set(c[9]||0,1,0);cam.lookAt(c[3],c[4],c[5]);cam.fov=c[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld();util.ponCalendario(cam,e==='torre'?t:0);
  const tor=e==='torre'||e==='mesa'||e==='chepe'||e==='inodoro'||e==='taza';torre.g.visible=mesa.visible=barra.visible=fo.visible=tor;tubo.g.visible=bolaT.visible=e==='tubo';micro.g.visible=e==='micro';if(e==='micro')micro.mover(t);
  /* solo se calculan las peceras que se ven */
  fru.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(let k=1;k<=6;k++)P[k].ver=tor&&fru.intersectsBox(caj[k]);torre.laguna.ver=tor&&fru.intersectsBox(cajL);
  for(const x of [...torre.chorros,...torre.gotas])x.me.visible=tor;for(const g of SALP)g.me.visible=tor&&t>g.t-.01&&t<g.t+1.4&&(g!==SALP.at(-1)||e==='taza');
  /* la sombra del sol cubre lo que la cámara está viendo */
  const di=Math.hypot(c[0]-c[3],c[1]-c[4],c[2]-c[5]),al=Math.min(3.1,di*Math.tan(cam.fov*Math.PI/360)+.75);sol.target.position.set(e==='micro'?X1:0,c[4],0);sol.position.copy(G.uSol.value).multiplyScalar(-6).add(sol.target.position);Object.assign(sol.shadow.camera,{left:-1.9,right:1.9,top:al,bottom:-al,near:1,far:12});sol.shadow.camera.updateProjectionMatrix();
  G.uSolC.value.copy(SOLC);G.uAmA.value.copy(AMA);
  /* ---- el vaso y la mano ---- */
  const enV=e==='mesa'||!!(prueba&&!Q.has('sinvaso'));chepe.root.visible=prueba?Q.has('mano'):e==='chepe'||e==='mesa'&&(t<C.inodoro||t>48.9);ESCALA.value=chepe.root.visible?KC:1;if(chepe.root.visible&&e!=='chepe')ponChepe(t);
  vaso.poner(PV,t,enV);clv.me.visible=lm.visible=enV;clv.sombra.visible=false;lm.material.uniforms.uT.value=t;if(enV){clv.aplicar(claraVaso(prueba?1.1:t,V),t,cam,h);lm.material.uniforms.uK.value=t>47&&t<49.95?ss(47.6,47.95,t):1;}llave.visible=e==='mesa'&&t>40;ch7.me.visible=llave.visible&&t<48.02;if(llave.visible){const n=PV[1]+nivel(t,NIV);ch7.u.uA_.value.set(PV[0],n,PV[2]);ch7.u.uR.value=.017*(1-ss(47.86,48.0,t));}
  /* ---- Don Chepe se la toma ---- */
  liq.me.visible=false;polvo.m.visible=false;somV.visible=false;if(e==='chepe'){const a=actuaChepe(t);chepe.root.visible=a.ver;if(a.ver)chepe.aplicar(a.e);const q=vasoSolo(t);if(q){const al=Math.max(0,q.p[1]-BARRA);somV.visible=true;somV.position.set(q.p[0]+.05+.5*al,BARRA+.003,q.p[2]+.035);somV.scale.setScalar(1+1.4*al);somV.material.uniforms.uA.value=.82*Math.exp(-al*5);}vaso.poner(q?q.p:a.vaso,t,true);for(const m of [vaso.atras,vaso.frente])q?m.rotation.set(q.rot[0],0,q.rot[2]):m.rotation.set(-a.incl,0,0);liq.poner(a.incl,q?0:a.lleno);liq.me.position.set(...a.vaso);liq.me.rotation.set(-a.incl,0,0);clv.me.visible=false;polvo.poner(t);}
  /* ---- la taza ---- */
  const enT=e==='inodoro'||e==='taza';sol.intensity=e==='taza'?1.95:enT?2.8:3.3;rem.me.visible=enT;hoyo.visible=e==='taza';const rm=remolino(t);rem.u.uK.value=rm.k;rem.u.uGi.value=rm.giro;rem.u.uBa.value=rm.baja;{const u=t>54?t-54.12:t-3.6;rem.u.uOt.value=u;rem.u.uOn.value=u<0?0:(t>54?.16+1.25*Math.exp(-u*1.7):.16+.30*Math.exp(-u*.8))*(1-rm.k);}torre.inodoro.cuerpo.receiveShadow=e==='taza';torre.inodoro.palanca.rotation.z=.95*ss(3.42,3.50,t)*ss(4.3,3.9,t);if(enT)torre.chorros[0].me.visible=torre.gotas[0].me.visible=false;
  /* ---- Clara ---- */
  if(enT||e==='tubo'||e==='micro'){if(clara.me.parent!==cTa)cTa.add(clara.me);clara.sombra.visible=false;clara.me.visible=e!=='inodoro';if(e==='taza'){const q=claraTaza(t,TA);clara.me.visible=!q.oculta;clara.aplicar(q,t,cam,h);}else if(e==='micro')clara.aplicar(micro.clara(t),t,cam,h);else if(e==='tubo'){const q=claraTubo(t,tubo);tubo.mover(t,q);bolaT.visible=true;bolaTubo(bolaT,t,tubo);clara.aplicar(q.p,t,cam,h);const r=q.luz;G.uSolC.value.multiplyScalar(.45+.55*r);G.uAmA.value.multiplyScalar(.62+.20*r);}}
  else{if(clara.me.parent!==agua.antes)agua.antes.add(clara.me);let q=claraTorre(P,t);if(prueba){const L=Q.has('cl')?Q.get('cl').split(';'):null,l=L?L[Math.min(L.length-1,vi?VIS.indexOf(vi):0)].split(',').map(Number):[-.78,2.90,.12,.10,1,1];q={ver:true,p:{pos:l.slice(0,3),r:l[3],sucia:l[4],agua:l[5]?P[l[5]]:null,yaw:.1,I:{p:[1.52,.62+.16*Math.sin(t*6),.35]},D:{p:[-1.40,-.42,.55]},cara:{sonrisa:.85,boca:.35,mira:[.1,.1],cejas:.5}}};}clara.me.visible=clara.sombra.visible=q.ver;if(q.ver)clara.aplicar(q.p,t,cam,h);util.ponLentes(q.ver&&e==='torre'?q.p:null,e==='torre'?t:0);}
  /* las lámparas prenden cuando ella llega y bajan cuando se va */
  torre.uv(prueba?1:.55+.45*ss(36.75,36.95,t)*(1-ss(43.92,44.18,t))+.55*Math.exp(-(((t-37.0)/.14)**2))-.35*entre(41.3,41.7,43.92,44.18,t)-(prueba?0:.36*entre(43.92,44.20,45.0,45.3,t)));torre.letreros[6].visible=!(t>44.40&&t<45.2);
  if(e==='micro'&&micro.esPelo(t)){lente.dibujar(micro.sP,cam,{foco:1,apertura:0,ao:0,umbral:1.6});return;}
  lente.dibujar(s,cam,{foco:+(Q.get('foco')||c[7]||di-.28),apertura:+(Q.get('ap')||c[8]||22),ao:e==='tubo'?0:.75,radioAO:.05,umbral:1.4,agua:(A,d,k)=>agua.pasar(A,d,k,{sol,fondo})});
};
const moj=crearMojado(w,h),IRIS=57.00;
window.renderAt=async(t)=>{const w0=performance.now(),vi=VIS&&VIS[Math.min(VIS.length-1,Math.floor(t))];if(vi)t=+(Q.get('tt')||2)+(t%1);
  pinta(t,vi);x.drawImage(gl,0,0,w,h);const e=!vi&&!VER&&mojado(t,barrido(t,camara));if(e)x.drawImage(moj.pintar(x.canvas,e),0,0,w,h);
  /* el video termina donde empieza: el remolino se abre y adentro está el vaso del principio */
  if(!vi&&!VER&&t>IRIS){const u=(t-IRIS)/(TOTAL-IRIS),ra=(.012+1.12*u**2.1)*h*.62,hp=hoyo.position.clone().project(cam),ce=ss(.12,.75,u),cx=lerp((hp.x*.5+.5)*w,w/2,ce),cy=lerp((.5-hp.y*.5)*h,h*.5,ce);pinta(t-TOTAL,null);x.save();const on=(r0,f)=>{x.beginPath();for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,r=r0*(1+f*(.030*Math.sin(a*3+t*14)+.022*Math.sin(a*5-t*19)));x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();};on(ra,1-u);x.save();x.clip();/* adentro del agujero la escena también crece, así el vaso se ve completo desde el principio */const zo=Math.min(1,Math.max(.32,ra/(w*.5)*1.05));x.translate(cx,cy);x.scale(zo,zo);x.drawImage(gl,-cx,-cy,w,h);x.restore();
    const f=Math.max(0,1-u*1.15);x.globalAlpha=Math.min(1,f*2.2);for(const [q,c,l] of [[1.05,'rgba(12,8,6,.42)',.17],[1.0,'rgba(126,206,238,.55)',.115],[.965,'rgba(215,244,255,.55)',.035]]){x.strokeStyle=c;x.lineWidth=Math.max(ra*l,1)*(.35+.65*f);on(ra*q,1-u);x.stroke();}
    x.lineCap='round';x.strokeStyle='rgba(255,255,255,.95)';for(const [a0,a1,l] of [[3.55,4.35,.040],[4.52,4.66,.040],[.55,1.05,.026]]){x.lineWidth=Math.max(ra*l,1);x.beginPath();x.arc(cx,cy,ra*1.0,a0,a1);x.stroke();}x.restore();}
  if((!vi&&!VER||Q.has('letras'))&&!Q.has('nohud'))letras(x,t,w/1080);x.getImageData(0,0,1,1);if(Q.has('ms'))console.log('> cuadro ms',Math.round(performance.now()-w0));};
agua.antes.add(clara.me);window.K={torre,agua,cam,s,sol,clara,THREE};
if(!CAP){const b=document.getElementById('play'),au=document.getElementById('aud');b.onclick=()=>{b.remove();au.play();const f=()=>{window.renderAt(Math.min(au.currentTime,TOTAL-.02));if(!au.ended)requestAnimationFrame(f);};f();};}
await window.renderAt(1);window.ready=true;
