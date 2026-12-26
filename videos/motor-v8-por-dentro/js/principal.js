/* Un motor V8 por dentro, con Don Chepe y Tavo. Todo se calcula para cualquier instante t (window.renderAt).
   tiempos.json = voz grabada · actuaciones.js = qué hace cada quien · graficos.js = letras y contador · motor8.js y gas.js = el motor de verdad */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import '../../../personajes/v2/tavo.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {vaiven,parpadeo,hablar,ponerHabla,colgante} from '../../../personajes/v2/movimiento.js';
import * as M from './motor8.js';
import {crearGas} from './gas.js';
import {estudio} from './estudio.js';
import {crearTaller,YM} from './taller.js';
import {crearGraficos} from './graficos.js';
import {A} from './actuaciones.js';
const Q=new URLSearchParams(location.search),CAP=Q.has('cap'),ESC=CAP?+(Q.get('esc')||1):.5,W=1080,H=1920;
const cv=document.getElementById('c');cv.width=W*ESC;cv.height=H*ESC;const x=cv.getContext('2d'),V3=(...a)=>new THREE.Vector3(...a);
const TI=await (await fetch('tiempos.json')).json(),DUR=TI.dur;await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*ESC,H*ESC,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const lente=crearLente(r,W*ESC,H*ESC),LG=lente.G;LG.vineta.value=.10;LG.brillo.value=.06;LG.grano.value=.005;LG.sat.value=1.07;LG.sombras.value.setRGB(.004,.004,.006);
const s=new THREE.Scene();s.background=new THREE.Color('#fff0cf');{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;}
const cam=new THREE.PerspectiveCamera(30,W/H,.05,30),taller=crearTaller(),chepe=crearPersonaje('chepe'),tavo=crearPersonaje('tavo');s.add(taller.g);
const G=await M.cargar(new URL('../modelo/',import.meta.url).href),mo=M.crearMotor(G),gas=crearGas(mo);mo.g.position.y=YM;{const e=estudio(r,{fondo:0xb9c3c9});for(const k in mo.mt)for(const m of [mo.mt[k],mo.mt[k].userData.atras])if(m){m.envMap=e;m.envMapIntensity=.62;}}s.add(mo.g);
const mini=new THREE.Group();mini.add(chepe.root,tavo.root);s.add(mini);
/* el orden en que se dibuja: taller, velo azul, motor y (cuando están chiquitos) los personajes encima del velo */
const orden=(o,n)=>o.traverse(q=>{if(q.isGroup)q.renderOrder=n;});orden(mo.g,2);
const velo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{k:{value:0},ar:{value:H/W}},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float k,ar;void main(){vec2 p=(u-vec2(.5,.52))*vec2(1.,ar);float d=length(p);vec3 c=mix(vec3(.030,.110,.215),vec3(.006,.016,.050),smoothstep(.10,.95,d));gl_FragColor=vec4(c,k);}'}));velo.frustumCulled=false;velo.renderOrder=1;velo.material.transparent=false;s.add(velo);
/* la llave de tuercas voladora donde van parados cuando se hacen chiquitos */
const llave=(()=>{const g=new THREE.Group(),w=.034,L=.150,R=.040,h=L/2,P=Math.PI,q=new THREE.Shape();q.moveTo(-w*.5,-h+R*.8);q.lineTo(-w*.5,h-R*.9);q.absarc(0,h,R,P*1.28,P*.68,true);q.lineTo(-w*.42,h-R*.12);q.lineTo(0,h-R*.42);q.lineTo(w*.42,h-R*.12);q.lineTo(Math.cos(P*.32)*R,h+Math.sin(P*.32)*R);q.absarc(0,h,R,P*.32,-P*.28,true);q.lineTo(w*.5,-h+R*.8);q.absarc(0,-h,R*.95,P*.30,P*.70,true);const o=new THREE.Path();for(let i=0;i<=12;i++){const a=i/12*P*2,e=R*(i%2?.46:.56);i?o.lineTo(Math.cos(a)*e,-h+Math.sin(a)*e):o.moveTo(e,-h);}q.holes.push(o);
  const ge=new THREE.ExtrudeGeometry(q,{depth:.010,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:4,curveSegments:20});ge.rotateX(-P/2);ge.rotateY(P/2);ge.translate(0,-.0130,0);const m=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({color:0xdfe3e8,metalness:1,roughness:.16,envMap:mo.mt.acero.envMap,envMapIntensity:.9}));m.castShadow=m.receiveShadow=true;g.add(m);g.renderOrder=2;s.add(g);return g;})();

/* ---------- voces ---------- */
const PAL=TI.lineas.flatMap(l=>l.w.map(([p,a,b])=>[p,a,b,l.q,l.id])),deBoca=(q)=>hablar(PAL.filter(p=>p[3]===q).map(p=>p.slice(0,3)));const habla={chepe:deBoca('chepe'),tavo:deBoca('tavo')};
/* ---------- cuánto lleva girando el cigüeñal: [segundo, grado]; entre punto y punto va suave ---------- */
export function curva(P){const n=P.length,m=P.map((p,i)=>{const a=i?(p[1]-P[i-1][1])/(p[0]-P[i-1][0]):null,b=i<n-1?(P[i+1][1]-p[1])/(P[i+1][0]-p[0]):null;return a===null?b:b===null?a:a*b<=0?0:2*a*b/(a+b);});return (t)=>{if(t<=P[0][0])return P[0][1]+(t-P[0][0])*m[0];if(t>=P[n-1][0])return P[n-1][1]+(t-P[n-1][0])*m[n-1];let i=0;while(t>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],u=(t-P[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*m[i+1];};}
const C={b:2.45,c:3.92,d:8.74,e:10.36,f:12.82};/* cambios de toma */
const fA=curva([[0,-2880],[1.3,-1620],[2.0,-1130],[2.6,-930],[3.3,-800],[3.92,-690]]),fC=curva([[C.c,-64],[4.55,-32],[4.90,-25],[5.30,-17],[5.95,-11],[6.30,-6],[6.42,8],[6.75,30],[7.25,46],[7.90,92],[8.50,150],[8.74,170]]),fD=curva([[C.d,-40],[9.5,150],[C.e,560]]),fE=curva([[C.e,0],[11.0,420],[11.7,1190],[12.82,2560]]);
const fi=(t)=>t<C.c?fA(t)+7200:t<C.d?fC(t)+720:t<C.e?fD(t)+720:t<C.f?fE(t)+720:(t-C.f)*1000;

/* ---------- vida: respirar, mecerse, parpadear, y lo que cuelga va atrás ---------- */
const giroCab=(a,t)=>[a.valor('pecho.incl',t)*.55+a.valor('cab.incl',t),a.valor('yaw',t)+a.valor('cad.giro',t)*.4+a.valor('pecho.giro',t)*.55+a.valor('cab.giro',t),a.valor('pecho.lado',t)*.55+a.valor('cab.lado',t)];
function vive(P,q,a,t,{mira=null,wm=1,extra=[],toque=null}={}){const p=a.en(t),sm=q==='chepe'?4:9,re=Math.sin(t*2.05+sm),v=(k,f=1)=>vaiven(t,sm+k,f);
  p.aire=Math.max(0,p.aire+.13+.13*re);p.hombros[0]+=.08*re;p.hombros[1]+=.08*re;p.cad.x+=.0045*v(0);p.cad.giro+=.018*v(1);p.cad.lado+=.010*v(2);p.pecho.giro+=.030*v(3);p.pecho.lado+=.016*v(4);p.pecho.incl+=.010*re;p.cab.giro+=.040*v(5,1.15);p.cab.incl+=.026*v(6,1.3)-.008*re;p.cab.lado+=.026*v(7,.9);
  for(const [m,k] of [[p.manoI,8],[p.manoD,11]]){m.p[0]+=.022*v(k,1.1);m.p[1]+=.020*v(k+1,1.2)+.008*re;m.p[2]+=.022*v(k+2,.9);m.d[0]+=.06*v(k+3);m.d[1]+=.04*v(k+4);for(let i=1;i<5;i++)m.dedos[i][0]+=.05*vaiven(t,sm+k+i*.9,1.4);}
  const h=habla[q](t);if(h){ponerHabla(p,h);p.cab.incl+=.030*h.habla*Math.sin(t*9.5+sm);p.cab.giro+=.020*h.habla*Math.sin(t*5.3+sm);p.cara.cejas+=.12*h.habla*Math.sin(t*4.1);}
  p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra,parpadeo(t,sm*1.37,extra));p.cara.mira[0]+=.05*vaiven(t,sm+20,2.2);p.cara.mira[1]+=.03*vaiven(t,sm+21,2);toque?.(p);
  if(mira)p.mirar={p:[mira.x,mira.y,mira.z],w:wm};const co=colgante(u=>giroCab(a,u),t);if(q==='tavo'){p.cola=[co[0]*2+.03*v(15),co[2]*1.8+.05*v(16),co[1]*1.2];p.cordon=[co[2]*.09+.004*v(17),.004*re-co[0]*.05];}else p.cara.meneo=cl(co[2]*1.2+co[0]*.6,-1,1);P.aplicar(p);return p;}

/* ---------- cámara en mano ---------- */
let foco=2,ap=14,ao=.6,rAO=.09;const C0=V3(),C1=V3();
function camara(p,l,fov,t,{sem=0,mano=1,rol=0}={}){const v=(k,f=1)=>vaiven(t,50+sem*7+k,f);C0.set(p[0]+.008*mano*v(0,.8),p[1]+.007*mano*v(1,.9),p[2]+.006*mano*v(2,.7));C1.set(l[0]+.007*mano*v(3,.9),l[1]+.006*mano*v(4,.8),l[2]);cam.position.copy(C0);cam.up.set(Math.sin(rol+.004*mano*v(5)),Math.cos(rol),0);cam.lookAt(C1);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);foco=C0.distanceTo(C1);}
const mix3=(a,b,k)=>a.map((q,i)=>lerp(q,b[i],k)),mm=(X,Y,Z)=>V3(X/1000,Y/1000+YM,Z/1000),punto=(p)=>{const q=V3().copy(p).project(cam);return [(q.x*.5+.5)*W,(.5-q.y*.5)*H];};
/* camino de cámara: [[segundo, posición, a dónde ve, fov],…] con curva suave */
const camino=(P)=>{const f=[0,1,2,3,4,5,6].map(i=>curva(P.map(([t,p,l,v])=>[t,[...p,...l,v][i]])));return (t)=>{const v=f.map(g=>g(t));return [v.slice(0,3),v.slice(3,6),v[6]];};};
const vA=camino([[-.4,[.06,1.06,4.95],[0,.800,0],30],[1.0,[.02,1.04,4.72],[0,.785,0],30],[1.6,[-.06,.99,3.86],[0,.70,0],30.5],[2.35,[-.36,.86,1.95],[.01,.57,.03],32],[3.0,[-.60,.82,1.42],[.01,.545,.02],33],[4.2,[-.78,.80,1.22],[.01,.535,.0],33]]);
const vC=camino([[C.c-.1,[.220,.575,1.150],[.112,.462,.17],29],[6.2,[.205,.565,1.080],[.114,.464,.17],28.5],[6.7,[.190,.555,1.035],[.114,.460,.17],28.5],[C.d+.1,[.160,.530,1.060],[.106,.450,.17],29]]);
const vD=camino([[C.d-.1,[.86,.50,.86],[.0,.440,.0],33],[C.e+.1,[.44,.56,1.18],[.0,.440,.0],33]]),vE=camino([[C.e-.1,[-.60,.90,1.28],[0,.555,.0],33],[C.f+.1,[-1.02,.98,1.62],[0,.56,-.01],33]]),vF=camino([[C.f-.1,[.06,1.02,3.72],[.0,.80,0],28],[DUR+.2,[.0,1.04,4.20],[.0,.80,0],28]]);
/* ---------- tomas ---------- */
const anclas={};
function toma(t){for(const k in anclas)delete anclas[k];const ph=fi(t);mo.poner(ph);gas.est.particulas=t>=C.d&&t<C.e?0:1;gas.poner(ph);mo.sinFrente(false);mo.ver(true,...mo.CADENA,...mo.VALVULAS,'bomba','bancadas','pernos_bancada','cojinetes_bancada','tapones');mo.VI.visible=false;mo.P.A.visible=true;taller.deco.visible=true;taller.car.visible=true;llave.visible=false;velo.material.uniforms.k.value=0;velo.visible=false;chepe.root.visible=tavo.root.visible=true;mini.scale.setScalar(1);mini.position.set(0,0,0);mini.rotation.set(0,0,0);gas.grupo.visible=true;ap=14;ao=.6;rAO=.09;M.cortar([]);
  if(t<C.c){/* taller y adentro de un jalón */
    const k=ss(1.30,2.75,t);mo.cristal(k);velo.visible=k>0;velo.material.uniforms.k.value=.955*ss(1.35,2.45,t);const [p,l,f]=vA(t);camara(p,l,f,t,{mano:1,rol:.05*ss(1.5,2.2,t)*(1-ss(2.4,3.4,t))});const te=V3(0,.62,.12),vis=t<2.30;chepe.root.visible=tavo.root.visible=vis;if(vis){vive(chepe,'chepe',A.chepe1,t,{mira:t<.75?V3(.44,.95,.2):te,wm:.85});vive(tavo,'tavo',A.tavo1,t,{mira:t<.75?V3(-.44,.98,.2):te,wm:.9});}ap=lerp(14,7,k);gas.grupo.visible=k>.02;
    if(t<1.3){const te=.0009*(Math.sin(t*58)+.6*Math.sin(t*91+1));mo.g.position.x=te;mo.g.rotation.z=te*.9;}else{mo.g.position.x=0;mo.g.rotation.z=0;}return;}
  mo.g.position.x=0;mo.g.rotation.z=0;
  if(t<C.d){/* un cilindro partido a la mitad */
    velo.visible=true;velo.material.uniforms.k.value=1;taller.deco.visible=false;mo.sinFrente(true);mo.ver(false,...mo.CADENA);M.cortar([[[0,0,1,178.8]]]);const [p,l,f]=vC(t);const g=Math.exp(-Math.max(t-6.36,0)*7)*(t>6.36?1:0);camara([p[0]+.006*g*Math.sin(t*90),p[1]+.006*g*Math.cos(t*77),p[2]],l,f,t,{sem:1,mano:.32});
    const en=ss(C.c+.02,C.c+.34,t),re=1+.25*Math.sin(Math.min((t-C.c)*7,Math.PI))*(1-en);llave.visible=true;llave.position.set(.087+.002*vaiven(t,3,1),.409+.003*Math.sin(t*2.1)-.004*g,.44);llave.rotation.set(.03+.02*Math.sin(t*1.7),.16,-.02+.02*Math.sin(t*1.3)+.06*g);llave.updateMatrixWorld(true);mini.scale.setScalar(.060*Math.max(en*re,.001));mini.position.copy(llave.position);mini.rotation.copy(llave.rotation);mini.updateMatrixWorld(true);
    const ob=mm(150,190-(t>7.2?50*ss(7.2,8.2,t):0),178);A.chepe2.c['pos.0']&&0;vive(chepe,'chepe',A.chepe2,t,{mira:ob,wm:.8,toque:p=>{p.pos=[-.52,.02,0];}});vive(tavo,'tavo',A.tavo2,t,{mira:ob,wm:.9,toque:p=>{p.pos=[.34,.05,p.pos[2]*1.6];p.pecho.incl-=.30*g;p.cad.z-=.02*g;}});
    anclas.bujia=punto(M4bujia);anclas.piston=punto(mm(...piston1(ph)));foco*=.86;ap=3.2;ao=.75;rAO=.05;return;}
  chepe.root.visible=tavo.root.visible=false;
  if(t<C.e){/* solo lo que se mueve: pistones, bielas, cigüeñal y válvulas */
    velo.visible=true;velo.material.uniforms.k.value=1;taller.deco.visible=false;mo.cristal(1);mo.VI.visible=false;mo.P.A.visible=false;mo.ver(false,...mo.CADENA,...mo.VALVULAS,'bomba','bancadas','pernos_bancada','cojinetes_bancada','tapones');const [p,l,f]=vD(t);camara(p,l,f,t,{sem:2,mano:.4});anclas.ciguenal=punto(mm(18,-30,205));ap=8;ao=.75;rAO=.05;return;}
  if(t<C.f){velo.visible=true;velo.material.uniforms.k.value=1;taller.deco.visible=false;mo.cristal(1);const [p,l,f]=vE(t);const g=.0016*ss(10.9,11.8,t);camara([p[0]+g*Math.sin(t*83),p[1]+g*Math.cos(t*71),p[2]],l,f,t,{sem:3,mano:.6});ap=8;ao=.7;rAO=.05;return;}
  /* de regreso al taller */
  mo.cristal(0);gas.grupo.visible=false;const [p,l,f]=vF(t);camara(p,l,f,t,{sem:4,mano:.9});chepe.root.visible=tavo.root.visible=true;vive(chepe,'chepe',A.chepe3,t,{mira:V3(.44,1.0,.2),wm:.7});vive(tavo,'tavo',A.tavo3,t,{mira:V3(.1,1.05,3),wm:.75});}
/* puntos de las piezas del cilindro 1 */
const M4bujia=(()=>{const {b,j}=M.cil(1),i=b>0?j:3-j,zl=M.CIL[i]-(i%2?-1:1)*7.5,v=V3(62,40,zl).applyMatrix4(mo.MBs[b]);return mm(v.x,v.y,v.z);})();const piston1=(ph)=>{const q=M.piston(1,ph),R=Math.SQRT1_2,s=q.s-4;return [s*R,s*R,178.8];};

const gr=crearGraficos(x,{palabras:PAL,cortes:[C.c,C.d,C.e,C.f],dur:DUR});
const rpm=(t)=>t<1.6?780+20*Math.sin(t*5):t<C.e?800:t<12.0?lerp(800,3000,ss(C.e,11.75,t)):t<C.f?3000+16*Math.sin(t*21):lerp(3000,1500,ss(C.f,DUR+.4,t));
const VER=Q.has('ver')?Q.get('ver').split(',').map(Number):null;/* para revisar desde otro lado: ?ver=x,y,z,ax,ay,az,fov */
let marcas=null;
async function renderAt(t){t=cl(t,0,DUR-.001);const w0=performance.now();toma(t);if(VER){cam.position.set(VER[0],VER[1],VER[2]);cam.up.set(0,1,0);cam.lookAt(VER[3],VER[4],VER[5]);cam.fov=VER[6]||30;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);foco=Math.hypot(VER[0]-VER[3],VER[1]-VER[4],VER[2]-VER[5]);}
  const chi=t>=C.c&&t<C.d?2:0;orden(chepe.root,chi);orden(tavo.root,chi);orden(mini,chi);LG.t.value=t;const w1=performance.now();mo.antes(cam,r,W*ESC,H*ESC);lente.dibujar(s,cam,{foco,apertura:ap,ao,radioAO:rAO,umbral:1.3});
  x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,cv.width,cv.height);const w2=performance.now();x.setTransform(ESC,0,0,ESC,0,0);if(!Q.has('nohud'))rotulos(t);marcas=[w1-w0,w2-w1,performance.now()-w2];}
function rotulos(t){gr.titulo(t,{a:.12,b:1.62,y:398,L:[['UN MOTOR V8',122,'#ffffff'],['POR DENTRO',122,'#ffb02e']]});gr.lenta(t,2.30,C.e+.35);
  gr.senala(t,{a:4.12,b:5.42,txt:'BUJÍA',p:anclas.bujia,q:[800,430],color:'#2f8fe0'});gr.pum(t,{a:6.36,b:7.16,txt:'¡PUM!',X:330,Y:640,tam:150});gr.senala(t,{a:7.72,b:C.d-.02,txt:'PISTÓN',p:anclas.piston,q:[290,560],color:'#e8402f'});gr.senala(t,{a:9.40,b:C.e-.02,txt:'CIGÜEÑAL',p:anclas.ciguenal,q:[730,1320],color:'#8a4fe0'});
  gr.pastilla(t,{a:11.72,b:C.f-.03,txt:'200 EXPLOSIONES',sub:'cada segundo',y:452,tam:88});gr.tablero(t,{n:200*Math.max(t-.1,0),rpm:3000,entra:.05});gr.subtitulos(t);}
window.renderAt=renderAt;window.DUR=DUR;window.K={r,s,cam,mo,gas,chepe,tavo,mini,taller,lente,THREE,C,marcas:()=>marcas};await renderAt(.5);window.ready=true;
/* ---------- ver en el navegador ---------- */
if(!CAP){const aud=document.getElementById('aud'),b=document.getElementById('play');const l=()=>{renderAt(aud.currentTime);if(!aud.paused&&!aud.ended)requestAnimationFrame(l);else b.style.display='';};b.onclick=async()=>{aud.currentTime=0;await aud.play().catch(()=>{});b.style.display='none';l();};}
