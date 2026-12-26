/* taller + motor + personajes, para revisar en fotos */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as M from '../js/motor8.js';
import {estudio} from '../js/estudio.js';
import {crearGas} from '../js/gas.js';
import {crearTaller,YM} from '../js/taller.js';
import {crearLente} from '../../../personajes/v2/lente.js';
import {crearPersonaje,REPOSO} from '../../../personajes/v2/personaje.js';
import '../../../personajes/v2/tavo.js';
import {MANOS} from '../../../personajes/v2/manos.js';
const W=window.W,H=window.H,cv=document.getElementById('c');cv.width=W;cv.height=H;await Promise.all(['900 40px Marca','800 40px Marca'].map(f=>document.fonts.load(f).catch(()=>{})));
const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const L=crearLente(r,W,H);Object.assign(L.G.vineta,{value:.10});L.G.brillo.value=.05;L.G.grano.value=.005;L.G.sat.value=1.06;L.G.sombras.value.setRGB(.004,.004,.006);
const s=new THREE.Scene();s.background=new THREE.Color('#fff0cf');{const pm=new THREE.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.42;}
const cam=new THREE.PerspectiveCamera(30,W/H,.05,30),T=crearTaller(),env=estudio(r,{fondo:0xb9c3c9});s.add(T.g);let mo,gas,ch,tv;
const PO={mira:{cara:{sonrisa:.55,cejas:.4}},
  explica:{pecho:{giro:.12,incl:.05},manoI:{p:[.30,-.10,.62],codo:[.8,-.6,-.4],d:[.35,.45,.8],n:[-.2,.85,-.45],dedos:MANOS.suave},manoD:{p:[.20,-.66,.42],codo:[.7,-.3,-.8],d:[-.3,-.2,1],n:[-.6,.6,.1],dedos:MANOS.relajada},cara:{boca:.0,sonrisa:.7,cejas:.55}}};
export const listo=(async()=>{const G=await M.cargar(new URL('../modelo/',import.meta.url).href);mo=M.crearMotor(G);mo.g.position.y=YM;for(const k in mo.mt)for(const m of [mo.mt[k],mo.mt[k].userData.atras])if(m){m.envMap=env;m.envMapIntensity=.62;}s.add(mo.g);gas=crearGas(mo);ch=crearPersonaje('chepe');tv=crearPersonaje('tavo');s.add(ch.root,tv.root);window.S={r,s,cam,L,T,mo,gas,ch,tv,M,THREE,MANOS,REPOSO};})();
export function foto(o){mo.poner(o.phi||0);gas.poner(o.phi||0);mo.cristal(o.k||0);if(o.z)M.cortar(o.z);const x=o.x??.46,z=o.zp??-.02;const e=(p,q)=>({...PO[p],pos:[q*x,z],yaw:-q*(o.giro??.5)});ch.root.visible=tv.root.visible=!o.solo;ch.aplicar({...e(o.pc||'explica',-1),mirar:{p:[0,.55,.2],w:.5}});tv.aplicar({...e(o.pt||'mira',1),mirar:{p:[0,.62,.2],w:.7}});if(o.js)new Function('S',o.js)(window.S);
  const c=o.c||[0,1.05,4.4],l=o.l||[0,.72,0];cam.position.set(...c);cam.fov=o.fov||30;cam.updateProjectionMatrix();cam.lookAt(...l);cam.updateMatrixWorld(true);mo.antes(cam,r,W,H);const d=o.foco||Math.hypot(c[0]-l[0],c[1]-l[1],c[2]-l[2]);L.dibujar(s,cam,{foco:d,apertura:o.ap??14,ao:.6,umbral:1.3});}
