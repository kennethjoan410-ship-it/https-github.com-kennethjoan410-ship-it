import * as THREE from 'three';
import {crearPerrito,MANTOS} from '../perritos.js';
const t0=performance.now(),K=Object.keys(MANTOS),P=[];const suelo=new THREE.Mesh(new THREE.CircleGeometry(6,60),new THREE.MeshStandardMaterial({color:0xa8d98a,roughness:0.95}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;
export function foto(o,S){const {s,cam}=S,n=o.n||7;if(!suelo.parent){s.add(suelo);s.background=new THREE.Color('#bfe0e6');s.environmentIntensity=0.42;S.key.color.set(0xfff3e2);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.0;}
  while(P.length<n){const i=P.length;const p=crearPerrito({manto:K[i%7],oreja:['caida','parada','mixta'][(i*2+(i>>2))%3],collar:i,tam:0.92+0.16*((i*37%10)/10)});s.add(p.root);P.push(p);}
  if(!foto.d){foto.d=1;let k=0;s.traverse(q=>{if(q.isMesh)k+=q.geometry.index?q.geometry.index.count/3:0;});console.log('> perritos',n,Math.round(performance.now()-t0),'ms, triángulos',k);}
  P.forEach((p,i)=>p.aplicar({pos:[(i-(n-1)/2)*0.29,0,0],yaw:o.giro||0,...structuredClone(o.e||{})}));S.key.position.set(-1.6,2.3,2.8);S.key.target.position.set(0,0.2,0);S.key.target.updateMatrixWorld();S.key.intensity=34;cam.fov=o.fov||28;cam.updateProjectionMatrix();cam.position.set(0,o.cy??0.42,o.d||2.6);cam.lookAt(0,o.ly??0.21,0);cam.updateMatrixWorld(true);}
