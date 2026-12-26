import * as THREE from 'three';
import * as M from '../js/motor8.js';
import {estudio} from '../js/estudio.js';
import {crearGas} from '../js/gas.js';
import {crearLente} from '/personajes/v2/lente.js';
const W=window.W,H=window.H,cv=document.getElementById('c');cv.width=W;cv.height=H;
const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const s=new THREE.Scene();s.background=new THREE.Color('#3b4a57');s.environment=estudio(r);s.environmentIntensity=.75;
const key=new THREE.SpotLight(0xfff2df,26,0,.5,.7,2);key.position.set(-1.5,2.0,2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0003;key.shadow.normalBias=.004;key.shadow.camera.near=.8;key.shadow.camera.far=6;s.add(key,key.target);
const rim=new THREE.DirectionalLight(0x9fd0ff,1.6);rim.position.set(2,1.2,-1.5);s.add(rim);
const cam=new THREE.PerspectiveCamera(24,W/H,.05,30),L=crearLente(r,W,H,{muestras:4});
let mo;export const listo=(async()=>{const G=await M.cargar('../modelo/');mo=M.crearMotor(G);s.add(mo.g);window.mo=mo;window.gas=crearGas(mo);window.M=M;window.S={r,s,cam,key,rim,L};})();
export function foto(o){mo.poner(o.phi||0);window.gas.poner(o.phi||0);if(o.sin)for(const k of ['faja','polea_agua','alternador','polea_alternador','bomba_agua','damper','damper_hule','polea_ciguenal','tapa_distribucion'])mo.P[k].visible=false;M.cortar(o.z||[]);if(o.js)new Function('S','M','mo','THREE',o.js)(window.S,M,mo,THREE);const az=(o.az||0)*Math.PI/180,el=(o.el??8)*Math.PI/180,d=o.d||2,t=o.t||[0,.13,0];cam.fov=o.fov||24;cam.updateProjectionMatrix();cam.position.set(t[0]+d*Math.sin(az)*Math.cos(el),t[1]+d*Math.sin(el),t[2]+d*Math.cos(az)*Math.cos(el));cam.lookAt(...t);mo.antes(cam,r,W,H);L.dibujar(s,cam,{foco:o.foco||d,apertura:o.ap??0,ao:o.ao??.8,radioAO:.05,umbral:1.4});}
