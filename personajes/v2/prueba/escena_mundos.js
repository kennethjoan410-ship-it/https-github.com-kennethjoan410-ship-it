/* los mundos del episodio 4. o: {m:'tele|publico|domo|cerebro|perros|mama|familia|trastes', t, a:{argumentos de mueve}, cam:[x,y,z,ax,ay,az,fov]} */
import * as THREE from 'three';
import {crearMundos} from '/videos/bostezo-por-dentro/js/mundos.js';
await document.fonts.load('900 40px Marca').catch(()=>{});
let W=null;const CAM={tele:[0,1.15,4.75,0.08,0.86,-0.4,32],publico:[0,1.75,6.4,0,1.02,-0.9,34],domo:[0,1.05,4.6,0,0.66,0,32],cerebro:[0.05,0.80,3.25,0.03,0.74,0,32],perros:[0,1.85,6.2,0,0.80,0,33],mama:[0,0.62,2.0,0,0.52,0,32],familia:[0,4.4,4.9,0,0.0,0.10,36],trastes:[0,0.95,2.6,0,0.78,0,34]};
export function foto(o,S){const {s,cam,key}=S;if(!W){const a=performance.now();W=crearMundos({camara:cam});s.add(W.g);console.log('> mundos',Math.round(performance.now()-a),'ms');s.environmentIntensity=0.42;key.color.set(0xfff2e0);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.0;}
  for(const k in W.T)W.T[k].g.visible=k===o.m;const m=W.T[o.m],L=m.luz;if(m.mueve)m.mueve(o.t??1,o.a||{});if(m.publico)m.publico.aplicar(o.t??1,o.a||{});key.position.set(...L.key);key.target.position.set(...L.mira);key.target.updateMatrixWorld();key.intensity=L.fuerza;key.angle=L.ap;key.shadow.camera.far=L.lejos;key.shadow.camera.updateProjectionMatrix();
  let k=0;m.g.traverse(q=>{if(q.isMesh)k+=q.geometry.index?q.geometry.index.count/3*(q.count||1):0;});console.log('>',o.m,'triángulos',k);const v=o.cam||CAM[o.m];cam.fov=v[6];cam.updateProjectionMatrix();cam.position.set(v[0],v[1],v[2]);cam.lookAt(v[3],v[4],v[5]);cam.updateMatrixWorld(true);m.antes?.();}
