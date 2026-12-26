/* El personaje dice la misma frase con varias voces (A, B, C…) para que se escoja una antes de grabar.
   datos.json = {"dur":17, "opciones":[{"letra":"A","nombre":"normal","t0":0.2,"fin":5.4,"palabras":[["Es",0.3,0.5],…]}]} · assets/audio.m4a = las voces ya pegadas
   Se exporta igual que los episodios: node personajes/estudio/exportar.js personajes/estudio/muestra_voz <segundos> salida.mp4 4 "esc=0.6666667" */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {crearPersonaje} from '../../v2/personaje.js';
import {ESCALA} from '../../v2/materiales.js';
import '../../v2/tavo.js';
import {MANOS} from '../../v2/manos.js';
import {crearLente} from '../../v2/lente.js';
import {cl,ss} from '../../v2/sdf.js';
import {Actuacion,BASE,vaiven,parpadeo,hablar,ponerHabla,colgante} from '../../v2/movimiento.js';
import {crearTaller} from '../../../videos/motor-v8-por-dentro/js/taller.js';
import {crearGraficos} from '../../../videos/motor-v8-por-dentro/js/graficos.js';
const Q=new URLSearchParams(location.search),ESC=+(Q.get('esc')||1),W=1080,H=1920,w=Math.round(W*ESC),h=Math.round(H*ESC),D=await (await fetch('datos.json')).json(),QUIEN=D.quien||'tavo';
const cv=document.getElementById('c');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});
await Promise.all(['900 40px Marca','800 40px Marca','700 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const gl=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const lente=crearLente(r,w,h),LG=lente.G;LG.vineta.value=.10;LG.brillo.value=.06;LG.grano.value=.005;LG.sat.value=1.07;LG.sombras.value.setRGB(.004,.004,.006);
const s=new THREE.Scene();s.background=new THREE.Color('#fff0cf');{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;}
const cam=new THREE.PerspectiveCamera(30,W/H,.05,30),taller=crearTaller(),P=crearPersonaje(QUIEN);s.add(taller.g,P.root);taller.car.visible=false;
const PAL=D.opciones.flatMap(o=>o.palabras.map(([p,a,b])=>[p,a,b,QUIEN,o.letra])),habla=hablar(PAL.map(p=>p.slice(0,3))),gr=crearGraficos(x,{palabras:PAL,cortes:D.opciones.slice(1).map(o=>o.t0),dur:D.dur});
/* cuántos dedos enseña: 1 = A, 2 = B, 3 = C */
const E=[.02,.06,.04],U=[1.44,1.60,.92],DEDOS=[1,2,3].map(n=>[[.62,.74,.50,-.26],...[.10,-.02,-.12,-.20].map((a,i)=>[...(i<n?E:U),i<n?a:0])]);
const CINTURA={p:[.22,-.80,.12],codo:[1,-.1,-.7],d:[-.55,-.45,.75],n:[-.9,.1,-.4],dedos:MANOS.suave},SUELTA={p:[.18,-.93,.10],codo:[.5,-.1,-1],d:[-.05,-1,.25],n:[-.9,.05,.2],dedos:MANOS.relajada};
const ABIERTA={p:[.50,-.06,.46],codo:[.9,-.6,-.4],d:[.30,.55,.75],n:[-.10,.85,.45],dedos:MANOS.abierta},CUENTA=(n)=>({p:[.44,.30,.46],codo:[1,-.7,-.2],d:[.02,1,.12],n:[.05,-.10,1],dedos:DEDOS[n]});
const base=structuredClone(BASE);base.pos=[0,-.03,0];const L=[[-4,{manoI:SUELTA,manoD:CINTURA,cara:{sonrisa:.9,cejas:.7,ojos:{abre:.3,sonrie:.1,cierra:0}},pecho:{incl:-.02},cab:{incl:-.03,lado:.05}}]];
D.opciones.forEach((o,i)=>{const p=o.palabras,m=p[Math.floor(p.length*.45)][1],z=p[p.length-1][2],k=i%2?-1:1;L.push([o.t0+.02,{manoI:CUENTA(i),manoD:CINTURA,yaw:.10*k,cab:{lado:.09*k,incl:-.06,giro:-.06*k},cara:{cejas:1,sonrisa:1,ojos:{abre:.7}}}],[p[1][1]+.25,{manoI:{...ABIERTA,p:[.48,-.02,.48]},manoD:ABIERTA,pecho:{incl:.05,giro:.08*k},cab:{lado:-.06*k,incl:.02},cara:{cejas:.6,sonrisa:.7,ojos:{abre:.3}}}],[m,{manoI:{...ABIERTA,p:[.56,.12,.44]},manoD:{...ABIERTA,p:[.42,-.16,.52]},pecho:{incl:.01,giro:-.08*k},cab:{lado:.07*k,incl:-.04}}],[z-.15,{manoI:SUELTA,manoD:CINTURA,pecho:{incl:-.02,giro:0},cab:{lado:0,incl:.06,giro:0},cara:{sonrisa:1,cejas:.8,ojos:{abre:.2,sonrie:.5}}}],[z+.30,{cab:{incl:-.03},cara:{ojos:{sonrie:.1}}}]);});
const act=new Actuacion(L,{base}),giro=(t)=>[act.valor('pecho.incl',t)*.55+act.valor('cab.incl',t),act.valor('yaw',t)+act.valor('pecho.giro',t)*.55+act.valor('cab.giro',t),act.valor('pecho.lado',t)*.55+act.valor('cab.lado',t)];
function pose(t){const p=act.en(t),re=Math.sin(t*2.05+9),v=(k,f=1)=>vaiven(t,9+k,f);p.aire=Math.max(0,p.aire+.13+.13*re);p.hombros[0]+=.08*re;p.hombros[1]+=.08*re;p.cad.x+=.006*v(0);p.cad.giro+=.02*v(1);p.pecho.giro+=.03*v(3);p.cab.giro+=.04*v(5,1.15);p.cab.incl+=.026*v(6,1.3);p.cab.lado+=.026*v(7,.9);
  for(const [m,k] of [[p.manoI,8],[p.manoD,11]]){m.p[0]+=.022*v(k,1.1);m.p[1]+=.020*v(k+1,1.2)+.008*re;m.p[2]+=.022*v(k+2,.9);}
  const q=habla(t);if(q){ponerHabla(p,q);p.cab.incl+=.030*q.habla*Math.sin(t*9.5);p.cab.giro+=.020*q.habla*Math.sin(t*5.3);p.cara.cejas+=.12*q.habla*Math.sin(t*4.1);}p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra,parpadeo(t,12.3));p.mirar={p:[0,.95,2.4],w:.85};
  const co=colgante(giro,t);p.cola=[co[0]*2+.03*v(15),co[2]*1.8+.05*v(16),co[1]*1.2];p.cordon=[co[2]*.09,.004*re-co[0]*.05];P.aplicar(p);}
const COL=['#2f80ff','#ff8a1f','#22b573','#d6409f'];
function letrero(t){const i=D.opciones.findLastIndex(o=>t>=o.t0-.02);if(i<0)return;const o=D.opciones[i],u=cl((t-o.t0)/.28),e=1+.35*Math.sin(u*Math.PI)*(1-u)+(u-1)*.6*(1-u);x.save();x.translate(W/2,272);x.scale(e,e);x.textAlign='center';x.textBaseline='middle';
  x.font='800 62px Marca';const an=Math.max(x.measureText(o.nombre).width+110,420);x.shadowColor='rgba(20,25,50,.30)';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle='#fff';x.beginPath();x.roundRect(-an/2,-40,an,150,48);x.fill();x.shadowColor='transparent';x.fillStyle='#20263c';x.fillText(o.nombre,0,48);
  x.fillStyle=COL[i];x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.arc(0,-84,82,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.font='900 112px Marca';x.fillText(o.letra,0,-80);x.restore();}
async function renderAt(t){t=cl(t,0,D.dur-.001);pose(t);const c=[.03*Math.sin(t*.5),.98+.01*Math.sin(t*.7),2.92-.10*ss(0,D.dur,t)];cam.position.set(...c);cam.up.set(0,1,0);cam.lookAt(0,.80,0);cam.fov=30;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);ESCALA.value=1;LG.t.value=t;
  lente.dibujar(s,cam,{foco:2.75,apertura:14,ao:.6,radioAO:.09,umbral:1.3});x.setTransform(1,0,0,1,0,0);x.drawImage(gl,0,0,w,h);x.setTransform(ESC,0,0,ESC,0,0);gr.subtitulos(t);letrero(t);}
window.renderAt=renderAt;window.DUR=D.dur;await renderAt(+(Q.get('t')||.5));window.ready=true;
