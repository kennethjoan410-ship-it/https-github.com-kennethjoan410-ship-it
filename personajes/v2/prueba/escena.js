import * as THREE from 'three';
import {crearCara} from '../cara.js';
const t0=performance.now();const A=crearCara('chepe'),t1=performance.now(),B=crearCara('lupe');console.log('> chepe',Math.round(t1-t0),'ms, lupe',Math.round(performance.now()-t1),'ms');
let nt=0;for(const c of [A,B])c.g.traverse(o=>{if(o.isMesh)nt+=o.geometry.index.count/3*(o.count||1);});console.log('> triángulos',nt);
export function foto(o,S){const {s,cam}=S;if(!A.g.parent){s.add(A.g,B.g);}
  A.g.visible=o.q!=='lupe';B.g.visible=o.q!=='chepe';if(o.q)A.g.position.x=B.g.position.x=0;else{A.g.position.x=-0.25;B.g.position.x=0.25;}
  A.g.rotation.set(o.cab||0,o.giro||0,0,'YXZ');B.g.rotation.set(o.cab||0,o.giro||0,0,'YXZ');A.aplicar(o.e||{});B.aplicar(o.e||{});A.g.updateMatrixWorld(true);B.g.updateMatrixWorld(true);A.matrices();B.matrices();cam.position.set(o.cx||0,o.cy??0.02,o.d||1.35);cam.lookAt(o.lx||0,o.ly??0.015,0);cam.updateMatrixWorld(true);}
