/* la gente mini, en fila. o: {i:[cuáles], e:{pose}, sep, mama, giro, d, cy, ly, fov} */
import * as THREE from 'three';
import {crearMini,GENTE,MAMA} from '../gente.js';
const M={},de=(i)=>M[i]||(M[i]=crearMini(i==='mama'?MAMA:GENTE[i]));let t0=performance.now(),dicho=0;
const suelo=new THREE.Mesh(new THREE.CircleGeometry(6,60),new THREE.MeshStandardMaterial({color:0xe9d9b8,roughness:0.95}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;
export function foto(o,S){const {s,cam}=S;if(!suelo.parent){s.add(suelo);s.background=new THREE.Color('#bfe0e6');s.environmentIntensity=0.42;S.key.color.set(0xfff3e2);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.0;}
  for(const k in M)M[k].root.visible=false;const L=o.i||[0,1,2,3,4],col=o.col||L.length,sep=o.sep||0.46;L.forEach((i,k)=>{const m=de(i);if(!m.root.parent)s.add(m.root);m.root.visible=true;const f=Math.floor(k/col),c=k%col;m.aplicar({pos:[(c-(Math.min(col,L.length)-1)/2)*sep,-f*0.55,f*0.36],yaw:o.giro||0,...structuredClone(o.e||{sonrisa:0.6})});});
  if(!dicho){dicho=1;let n=0;s.traverse(q=>{if(q.isMesh)n+=q.geometry.index?q.geometry.index.count/3:0;});console.log('> gente',Math.round(performance.now()-t0),'ms, triángulos',n);}
  S.key.position.set(-1.6,2.3,2.8);S.key.target.position.set(0,0.4,0);S.key.target.updateMatrixWorld();S.key.intensity=34;cam.fov=o.fov||28;cam.updateProjectionMatrix();cam.position.set(o.cx||0,o.cy??0.55,o.d||4.2);cam.lookAt(o.lx||0,o.ly??0.42,0);cam.updateMatrixWorld(true);}
