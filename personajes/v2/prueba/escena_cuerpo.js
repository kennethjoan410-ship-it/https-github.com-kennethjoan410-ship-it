import * as THREE from 'three';
import {crearPersonaje,REPOSO} from '../personaje.js';
import {MANOS} from '../manos.js';
await document.fonts.load('900 40px Marca').catch(()=>{});
const t0=performance.now();const otro=new URLSearchParams(location.search).get('otro')||'lupe';const A=crearPersonaje('chepe'),t1=performance.now(),B=crearPersonaje(otro);console.log('> chepe',Math.round(t1-t0),'ms, lupe',Math.round(performance.now()-t1),'ms');
let nt=0;for(const c of [A,B])c.root.traverse(o=>{if(o.isMesh)nt+=(o.geometry.index||o.geometry.attributes.position).count/3*(o.count||1);});console.log('> triángulos',nt);
const suelo=new THREE.Mesh(new THREE.CircleGeometry(6,60),new THREE.MeshStandardMaterial({color:0x8d8f8a,roughness:0.95}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;
const PO={quieto:{cara:{sonrisa:0.45,cejas:0.25}},
  explica:{yaw:0.25,pecho:{giro:0.15,incl:0.04},cab:{giro:-0.1,lado:0.06},manoI:{p:[0.36,-0.12,0.62],codo:[0.8,-0.6,-0.4],d:[0.35,0.45,0.8],n:[-0.2,0.85,-0.45],dedos:MANOS.suave},manoD:{p:[0.30,-0.62,0.42],codo:[0.7,-0.3,-0.8],d:[-0.3,-0.2,1],n:[-0.6,0.6,0.1],dedos:MANOS.relajada},cara:{boca:0.3,sonrisa:0.5,cejas:0.5}},
  bostezo:{aire:1,cad:{incl:-0.05,z:0.03},pecho:{incl:-0.20},cab:{incl:-0.20,y:0.015},hombros:[0.8,0.8],manoI:{p:[0.72,0.62,-0.05],codo:[0.9,-0.1,-0.6],d:[0.1,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio},manoD:{p:[0.80,0.50,-0.05],codo:[0.9,-0.1,-0.6],d:[-0.2,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio},cara:{boca:1,ojos:{cierra:1},cejas:0.9,nariz:0.5}},
  senala:{yaw:-0.1,pecho:{giro:-0.2,incl:0.08},cab:{giro:0.1},manoI:REPOSO,manoD:{p:[0.42,0.18,0.82],codo:[0.8,-0.7,-0.2],d:[0.05,0.10,1],n:[-0.7,-0.7,0],dedos:MANOS.senalar},cara:{boca:0.35,sonrisa:0.7,cejas:0.6,ojos:{abre:0.4}}}};
export function foto(o,S){const {s,cam}=S;if(!A.root.parent){s.add(A.root,B.root,suelo);suelo.material.color.set('#e9d9b8');s.background=new THREE.Color('#bfe0e6');s.environmentIntensity=0.5;S.key.color.set(0xfff3e2);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.1;}
  A.root.visible=o.q!=='lupe';B.root.visible=o.q!=='chepe';const e=PO[o.p||'quieto'];const x=o.q?0:0.30;A.aplicar({...e,pos:[-x,0],yaw:(e.yaw||0)+(o.giro||0)});B.aplicar({...e,pos:[x,0],yaw:(e.yaw||0)+(o.giro||0)});
  if(o.cerca){cam.fov=24;}
  S.key.position.set(-1.5,2.3,2.6);S.key.target.position.set(0,0.7,0);S.key.target.updateMatrixWorld();S.key.intensity=30;cam.position.set(o.cx||0,o.cy??0.75,o.d||3.4);cam.lookAt(o.lx||0,o.ly??0.62,0);cam.updateMatrixWorld(true);}
