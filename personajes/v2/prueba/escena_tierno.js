import * as THREE from 'three';
import {crearCara} from '../tierno.js';
const t0=performance.now();const A=crearCara('chepe'),t1=performance.now(),B=crearCara('lupe');console.log('> chepe',Math.round(t1-t0),'ms, lupe',Math.round(performance.now()-t1),'ms');
let nt=0;for(const c of [A,B])c.g.traverse(o=>{if(o.isMesh)nt+=o.geometry.index.count/3*(o.count||1);});console.log('> triángulos',nt);
/* fondo claro y luz de día, para juzgarlos como se van a ver */
export function foto(o,S){const {s,cam}=S;if(!A.g.parent){s.add(A.g,B.g);s.background=new THREE.Color('#bfe0e6');S.key.color.set(0xfff3e2);S.key.intensity=15;S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.15;s.environmentIntensity=0.5;}
  A.g.visible=o.q!=='lupe';B.g.visible=o.q!=='chepe';if(o.q)A.g.position.x=B.g.position.x=0;else{A.g.position.x=0.29;B.g.position.x=-0.29;}
  A.g.rotation.set(o.cab||0,o.giro||0,o.lado||0,'YXZ');B.g.rotation.set(o.cab||0,o.giro||0,o.lado||0,'YXZ');A.aplicar(o.e||{});B.aplicar(o.e||{});cam.position.set(o.cx||0,o.cy??0.02,o.d||1.7);cam.lookAt(o.lx||0,o.ly??0.015,0);cam.updateMatrixWorld(true);}
