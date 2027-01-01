/* La fiesta: Lupe con su estrellita, don Chepe, Tavo sobre una caja, Almendra y Canelo con orejeras (a los perros les asustan los cohetes). Todos bailan al golpe de la música. */
import * as THREE from 'three';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import '../../../personajes/v2/tavo.js';
import {crearCanelo} from '../../../personajes/v2/canelo.js';
import {crearAlmendra} from '../../../personajes/v2/almendra.js';
import {MANOS,mezclaMano} from '../../../personajes/v2/manos.js';
import {Actuacion,BASE,vaiven,parpadeo} from '../../../personajes/v2/movimiento.js';
import {BRINCOS,LADRA,golpe,GRAN,FOTO,ROMPE,BEAT,DUR} from './guion.js';
const V3=(...a)=>new THREE.Vector3(...a),PI=Math.PI,TAU=PI*2;
/* manos: afuera, arriba, adelante (en largos de brazo) */
const ARRIBA={p:[.36,.86,.16],codo:[.9,.1,-.3],d:[.12,1,.05],n:[-.25,0,1],dedos:MANOS.abierta},
  MEDIO={p:[.62,.22,.52],codo:[.7,-.6,-.2],d:[.35,.75,.55],n:[-.4,-.1,.9],dedos:MANOS.abierta},
  PALMA={p:[-.10,.12,.78],codo:[.9,-.5,-.1],d:[-.35,.75,.55],n:[-1,0,.1],dedos:MANOS.suave},
  CADERA={p:[.30,-.60,.30],codo:[1,-.2,-.5],d:[-.75,-.5,.3],n:[-.6,0,-.6],dedos:MANOS.suave},
  PUNIO={p:[.34,.10,.62],codo:[.8,-.8,-.2],d:[.05,.9,.35],n:[-.9,0,.2],dedos:MANOS.punio},
  CIELO={p:[.22,.90,.30],codo:[.9,-.1,-.3],d:[.10,1,.20],n:[-.5,0,.8],dedos:MANOS.senalar};
const feliz={boca:.34,sonrisa:1,cejas:.45,cachetes:.55,ojos:{abre:.25,sonrie:.35}},risa={boca:.52,sonrisa:1,cejas:.7,cachetes:.7,ojos:{abre:0,sonrie:.9}},guau={boca:.50,sonrisa:.55,cejas:1.1,cachetes:.3,ojos:{abre:1.0,sonrie:0}};
const T=(n)=>ROMPE+n*BEAT;/* segundo del golpe n */
/* brinco: parábola entre dos instantes */const brinca=(t,a,b,h)=>{const u=(t-a)/(b-a);return u<=0||u>=1?0:4*h*u*(1-u);};
/* se agacha antes de brincar y al caer */const resorte=(t,a,b)=>.050*Math.exp(-(((t-a+.07)/.07)**2))+.045*Math.exp(-(((t-b-.05)/.07)**2));

export function crearFiesta(S){
  const lupe=crearPersonaje('lupe'),chepe=crearPersonaje('chepe'),tavo=crearPersonaje('tavo'),canelo=crearCanelo(),alme=crearAlmendra();
  const TODOS=[lupe.root,chepe.root,tavo.root,canelo.root,alme.root];for(const g of TODOS){S.add(g);g.traverse(o=>{if(o.isMesh){if(!o.material.isShaderMaterial&&o.castShadow!==false)o.castShadow=o.receiveShadow=true;o.frustumCulled=false;}});}
  /* ---------- orejeras de Canelo ---------- */
  {const g=new THREE.Group(),ro=new THREE.MeshPhysicalMaterial({color:'#ff4f6d',roughness:.35,clearcoat:.8}),fe=new THREE.MeshPhysicalMaterial({color:'#fff3dc',roughness:.95,sheen:1,sheenRoughness:.4,sheenColor:new THREE.Color(1,.9,.8)}),me=new THREE.MeshPhysicalMaterial({color:'#ffd45e',roughness:.25,metalness:.6});
    const ar=new THREE.Mesh(new THREE.TorusGeometry(.148,.0075,12,48,PI),me);ar.scale.set(1,1.02,1.6);ar.position.set(0,.012,-.004);g.add(ar);
    for(const s of [1,-1]){const c=new THREE.Group();c.position.set(s*.146,.004,-.004);c.rotation.z=-s*.06;const f=new THREE.Mesh(new THREE.TorusGeometry(.034,.0175,16,36),fe);f.rotation.y=PI/2;c.add(f);const d=new THREE.Mesh(new THREE.SphereGeometry(.044,32,20),ro);d.scale.set(.46,1,1);d.position.x=s*.017;c.add(d);const e=new THREE.Mesh(new THREE.SphereGeometry(.018,24,16),me);e.scale.set(.35,1,1);e.position.x=s*.037;c.add(e);g.add(c);}
    g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;o.frustumCulled=false;});canelo.cab.add(g);}
  /* ---------- gorritos de fiesta ---------- */
  const gorrito=(a,b)=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,256,128);x.fillStyle=b;for(let i=-4;i<12;i++){x.beginPath();x.moveTo(i*32,128);x.lineTo(i*32+16,128);x.lineTo(i*32+80,0);x.lineTo(i*32+64,0);x.fill();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;const g=new THREE.Group(),m=new THREE.Mesh(new THREE.ConeGeometry(.070,.165,48,1,true),new THREE.MeshPhysicalMaterial({map:t,roughness:.35,clearcoat:.6,side:THREE.DoubleSide}));m.position.y=.0825;g.add(m);const p=new THREE.InstancedMesh(new THREE.SphereGeometry(.0085,8,6),new THREE.MeshStandardMaterial({color:'#fff2b0',roughness:.9}),46),M=new THREE.Matrix4();for(let i=0;i<46;i++){const u=(i+.5)/46,f=Math.acos(1-2*u),h=i*2.39996;M.setPosition(.017*Math.sin(f)*Math.cos(h),.168+.017*Math.cos(f),.017*Math.sin(f)*Math.sin(h));p.setMatrixAt(i,M);}g.add(p);const o=new THREE.Mesh(new THREE.TorusGeometry(.070,.0060,10,40),new THREE.MeshStandardMaterial({color:'#fff2b0',roughness:.9}));o.rotation.x=PI/2;g.add(o);g.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true;q.frustumCulled=false;});return g;};
  {const g=gorrito('#ff4f6d','#ffd45e');g.position.set(-.050,.196,.030);g.rotation.set(.12,0,.26);lupe.cara.g.add(g);}
  /* ---------- la estrellita de Lupe ---------- */
  const estre=new THREE.Group(),al=new THREE.Mesh(new THREE.CylinderGeometry(.0026,.0026,.26,8),new THREE.MeshStandardMaterial({color:'#8d8f98',metalness:.9,roughness:.4}));al.position.y=.13;estre.add(al);const br=new THREE.Mesh(new THREE.SphereGeometry(.012,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(9,7,4),toneMapped:false}));br.position.y=.262;estre.add(br);estre.matrixAutoUpdate=false;S.add(estre);
  const PUNTA=V3(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),uno=V3(1,1,1);
  /* ---------- poses ---------- */
  const b0=(o)=>({...BASE,...o});
  const aL=new Actuacion([[0,{cara:feliz,manoI:CADERA,manoD:MEDIO}],[T(0)-.2,{manoI:{p:[.55,.45,.35],d:[.2,.95,.2]}}],[T(4),{manoI:ARRIBA,cara:risa}],[T(6),{manoI:CADERA,cara:feliz}],[T(8),{manoI:PALMA,cara:{...feliz,mira:[-.2,.1]}}],[T(10.4),{cab:{incl:-.16,giro:.35},pecho:{giro:.15},cara:{...guau,mira:[.3,.35]},manoI:{p:[.5,-.1,.55],d:[.2,.6,.7]}}],[GRAN-.1,{cab:{incl:0,giro:0},pecho:{giro:0},manoI:ARRIBA,cara:{...risa,mira:[0,0]}}],[FOTO-.1,{pos:[-.37,.16,0],yaw:.12,cab:{lado:-.14,giro:.06},manoI:{p:[.10,-.62,.50],codo:[.7,-.5,-.4],d:[-.3,-.5,.8],n:[-.9,0,0],dedos:MANOS.suave},cara:{...risa,mira:[0,0]}}]],{base:b0({pos:[-.43,.12,0],yaw:.16})});
  const aC=new Actuacion([[0,{cara:feliz,manoI:PUNIO,manoD:PUNIO}],[T(4),{manoI:ARRIBA,manoD:CADERA}],[T(6),{manoI:CADERA,manoD:ARRIBA,cara:risa}],[T(8),{manoI:PALMA,manoD:PALMA,cara:feliz}],[T(10.2),{cab:{incl:-.20,giro:-.30},pecho:{giro:-.20,incl:-.06},manoI:CADERA,manoD:CIELO,cara:{...guau,mira:[-.3,.4]}}],[GRAN-.1,{cab:{incl:0,giro:0},pecho:{giro:0,incl:0},manoI:ARRIBA,manoD:ARRIBA,cara:{...risa,mira:[0,0]}}],[FOTO-.1,{pos:[.37,.06,0],yaw:-.10,cab:{lado:.10,giro:-.05},manoD:{p:[.72,.02,.16],codo:[.3,-.9,-.3],d:[.85,-.35,.2],n:[-.1,-.3,.9],dedos:MANOS.suave},manoI:ARRIBA,cara:{...risa,mira:[0,0]}}]],{base:b0({pos:[.43,.04,0],yaw:-.14})});
  const aT=new Actuacion([[0,{cara:risa,manoI:ARRIBA,manoD:ARRIBA}],[T(4),{manoI:MEDIO,manoD:MEDIO,cara:feliz}],[T(8),{manoI:ARRIBA,manoD:ARRIBA}],[T(10.3),{cab:{incl:-.22},cara:{...guau,mira:[0,.4]},manoI:MEDIO,manoD:MEDIO}],[GRAN-.1,{cab:{incl:0},cara:{...risa,mira:[0,0]},manoI:ARRIBA,manoD:ARRIBA}]],{base:b0({pos:[0,-.44,.385],yaw:0})});
  const CAJA=.20;
  function bailar(o,t,s,{hip=.048,baja=.044,cab=.10,fase=0}={}){/* s: cada quien a su manera */
    const g=golpe(t)+fase,en=ss(-1.2,0,golpe(t)),q=.5+.5*Math.cos(TAU*g),la=Math.sin(PI*g+s),fi=1-.55*ss(FOTO+.3,FOTO+1.2,t);
    o.cad={...o.cad,x:(o.cad.x||0)+hip*la*en*fi,y:(o.cad.y||0)-baja*q*en*fi-.004,lado:(o.cad.lado||0)+.15*la*en*fi,giro:(o.cad.giro||0)+.20*Math.sin(PI*g+s+.6)*en*fi};
    o.pecho={...o.pecho,lado:(o.pecho.lado||0)-.15*Math.sin(PI*g+s-.25)*en*fi,giro:(o.pecho.giro||0)+.12*Math.sin(PI*g+s+1)*en*fi,incl:(o.pecho.incl||0)+.03*q*en};
    o.cab={...o.cab,lado:(o.cab.lado||0)+cab*Math.sin(PI*g+s-.5)*en*fi,incl:(o.cab.incl||0)+.05*Math.cos(TAU*g-.7)*en*fi};
    o.aire=.4+.4*Math.sin(t*3.3+s);
    for(const [l,k] of [['manoI',1],['manoD',-1]]){const m=o[l],c=Math.cos(TAU*g-.6),w=Math.sin(PI*g+s),li=.40+.60*ss(-.05,.35,m.p[1]);/* la mano que está arriba va suelta; la de la cintura casi no se mueve */o[l]={...m,p:[m.p[0]+.10*k*w*en*li,m.p[1]+.14*c*en*fi*li+.012*vaiven(t,s+k),m.p[2]+.06*c*en*li],d:[m.d[0]+.30*w*k*en*fi*li,m.d[1],m.d[2]]};}
    /* pasito: el peso va a un pie y el otro se levanta */{const a=Math.pow(Math.max(0,la),1.4)*en*fi,b=Math.pow(Math.max(0,-la),1.4)*en*fi;o.pieD={...o.pieD,y:.052*a,z:.030*a,giro:.10+.10*a,punta:.42*a};o.pieI={...o.pieI,y:.052*b,z:.030*b,giro:.10+.10*b,punta:.42*b};}
    let al=0,ba=0;for(const [a,b,h] of BRINCOS){const a2=a+.018*(s-1.5),b2=b+.018*(s-1.5);al+=brinca(t,a2,b2,h);ba+=resorte(t,a2,b2);}
    o.pos=[o.pos[0],o.pos[1],o.pos[2]+al];o.cad.y-=ba;if(al>0){const k=Math.min(1,al/.1);o.pieI={x:.01,y:-.0,z:-.03*k,giro:.1,punta:.45*k};o.pieD={x:.01,y:.02*k,z:-.05*k,giro:.1,punta:.6*k};}
    const c=o.cara={...o.cara,ojos:{...o.cara.ojos}};c.ojos.cierra=c.ojos.sonrie>.6?0:parpadeo(t,s*3+1);c.cola=[.10*Math.sin(TAU*g-.9)*en,.14*la*en,.06*w0(t,s)];return o;}
  const w0=(t,s)=>vaiven(t,s);
  /* Lupe: la mano de la estrellita dibuja círculos grandes en el aire */
  function ponLupe(t){const o=bailar(aL.en(t),t,.3,{hip:.052}),w=TAU*(t-ROMPE)/1.0,k=ss(ROMPE-.4,ROMPE+.3,t)*(1-.55*ss(GRAN-.5,GRAN,t)),m=o.manoD;const gr=ss(GRAN-.3,GRAN,t);o.manoD={...m,p:[.86+.13*k*Math.cos(w),.40+.20*k*Math.sin(w)+.24*gr,.34],codo:[.9,-.5,-.25],d:[.50+.25*k*Math.cos(w),.78,.35],n:[-.9,.1,.3],dedos:MANOS.agarrar};lupe.aplicar(o);lupe.root.updateMatrixWorld(true);
    /* el palito sale de la mano hacia afuera y arriba, lejos de la cara */const M=m4.multiplyMatrices(lupe.root.matrixWorld,lupe.mano.D.g.matrix);const ba=V3(.004,-.052,.022).applyMatrix4(M),di=V3(-(.52+.42*k*Math.cos(w)),.86+.30*k*Math.sin(w),.40+.18*Math.sin(w*.5)).normalize().transformDirection(lupe.root.matrixWorld);ba.addScaledVector(di,-.035);estre.matrix.compose(ba,q4.setFromUnitVectors(V3(0,1,0),di),uno);estre.matrixWorldNeedsUpdate=true;estre.updateMatrixWorld(true);PUNTA.set(0,.262,0).applyMatrix4(estre.matrixWorld);}
  /* dónde estuvo la punta en otro instante (para el rastro de luz y las chispas); se guarda para no repetir */
  const CP=new Map();function puntaEn(t){const k=Math.round(t*60);if(!CP.has(k)){ponLupe(k/60);CP.set(k,PUNTA.clone());}return CP.get(k);}
  function poner(t){const g=golpe(t);ponLupe(t);
    {const o=bailar(aC.en(t),t,1.9,{hip:.054,baja:.046}),k=ss(7.55,7.95,g)*(1-ss(10.05,10.35,g));if(k>0){/* aplaude justo en el golpe */const c=Math.pow(.5+.5*Math.cos(TAU*g),2.2);for(const l of ['manoI','manoD']){const m=o[l];o[l]={...m,p:[lerp(m.p[0],lerp(.40,-.085,c),k),lerp(m.p[1],.10+.03*Math.sin(TAU*g),k),m.p[2]]};}}chepe.aplicar(o);}
    {const o=bailar(aT.en(t),t,3.4,{baja:.040});o.pos=[o.pos[0],o.pos[1],o.pos[2]];tavo.aplicar(o);}
    {/* Almendra: brinquitos y guantes arriba; su sirena da vueltas despacio */const en=ss(-1,0,g),u=g-Math.floor(g),h=.085*4*u*(1-u)*en,sq=.16*Math.exp(-((Math.min(u,1-u)/.10)**2))*en,la=Math.sin(PI*g),mi=t>T(10.3)&&t<GRAN?[-.2,.4]:[-.12,.05];
      const mano=(k)=>({p:[.235+.03*la*k,.17+.035*Math.cos(TAU*g+k),.06],codo:[.7,.2,-.2],d:[.35+.35*la*k,1,.1],n:[-.1,0,1],dedos:MANOS.abierta});
      alme.aplicar({t,pos:[.50,h,.60],yaw:-.14+.10*la,aplasta:sq,lado:.10*la*en,giro:.12*la,cara:{...(t>GRAN-.1&&t<GRAN+1.4?risa:feliz),cachetes:.5,cejas:.5+.3*Math.cos(TAU*g),mira:mi,ojos:{cierra:parpadeo(t,9),sonrie:.45,abre:.2}},manoI:mano(1),manoD:mano(-1),pieI:{y:.012*(1-u),giro:.1},pieD:{y:.012*u,giro:.1},sirena:{k:.55,a:t*3.0}});}
    {/* Canelo: cabecea al ritmo, mueve la cola y las orejas */const en=ss(-1,0,g),la=Math.sin(PI*g),c=Math.cos(TAU*g),ve=ss(T(10.3),T(10.9),t)*(1-ss(GRAN+.2,GRAN+.6,t)),fo=ss(FOTO,FOTO+.3,t);let al=0;for(const [a,b,h] of BRINCOS)al+=brinca(t,a+.1,b+.02,h*.42);/* guau: abre la boca, sube la cabeza y da un saltito */let gu=0;for(const q of LADRA){const d=t-q-.045;gu+=Math.exp(-((d/(d<0?.040:.075))**2));al+=brinca(t,q-.02,q+.16,.018);}
      canelo.aplicar({pos:[-.16,.60,al],yaw:.03+.05*la*(1-fo),va:[.012*la*en,.004*c*en],aire:.5*Math.sin(t*6),cab:{incl:-.07-.05*c*en-.20*ve-.17*gu,giro:.08*Math.sin(PI*g*.5)*(1-fo),lado:.17*la*en*(1-fo)+.20*fo},boca:(.40+.10*Math.sin(t*12))*(1-.45*Math.min(1,gu))+.62*gu,saca:0,lengua:.5*(1-.5*gu),ojos:{sonrie:.35+.6*fo,abre:.4+.5*ve,cierra:fo>.5?0:parpadeo(t,5)},mira:[0,.10+.35*ve],cejas:.5,orejas:[.20,.20],orejaAng:[.10*c*en,-.10*c*en],cola:.75*Math.sin(TAU*g*1.0+.4)*en,colaSube:.75,placaZ:.25*Math.sin(TAU*g-1)*en});}
    return {PUNTA};}
  return {poner,puntaEn,TODOS,PUNTA,CAJA,lupe,chepe,tavo,canelo,alme,estre};}
