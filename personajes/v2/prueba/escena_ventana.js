/* la ventanita de barco pegada al overol de Don Chepe, y cosas que se llevan en la mano. o.v = altura en el cuerpo, o.q: ventana | reloj | tel */
import * as THREE from 'three';
import {crearPersonaje,REPOSO} from '../personaje.js';
import {MANOS} from '../manos.js';
import {crearVentana,crearPulmones,crearReloj,conHueco} from '/videos/bostezo-por-dentro/js/adentro.js';
await document.fonts.load('900 40px Marca').catch(()=>{});
const V3=(...a)=>new THREE.Vector3(...a);const A=crearPersonaje('chepe');const ve=crearVentana(),pu=crearPulmones();pu.g.scale.setScalar(0.40);pu.g.position.set(0,-0.004,-0.062);ve.g.add(pu.g);A.root.add(ve.g);let hu=null;
const suelo=new THREE.Mesh(new THREE.CircleGeometry(6,60),new THREE.MeshStandardMaterial({color:'#ffe2a8',roughness:0.95}));suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;
export function foto(o,S){const {s,cam}=S;if(!A.root.parent){s.add(A.root,suelo);hu=conHueco(A.ropa.L,cam);s.background=new THREE.Color('#8fdcd0');s.environmentIntensity=0.42;S.key.color.set(0xfff2e0);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.0;}
  const e={cara:{boca:o.boca??0.9,ojos:{cierra:o.boca===0?0:1},cejas:0.8,sonrisa:0.4},aire:o.aire??1,pecho:{incl:-0.12},cab:{incl:-0.12},manoI:{p:[0.60,-0.30,0.30],codo:[0.9,-0.4,-0.5],d:[0.5,0.2,0.8],n:[-0.2,1,0],dedos:MANOS.abierta},manoD:{p:[0.60,-0.30,0.30],codo:[0.9,-0.4,-0.5],d:[0.5,0.2,0.8],n:[-0.2,1,0],dedos:MANOS.abierta},...(o.e||{})};
  A.aplicar({...e,pos:[0,0],yaw:o.yaw||0});const p=V3(),n=V3();A.T.piel(0,o.v??0.62,0,p);A.T.normal(0,o.v??0.62,n);ve.pegar(p,n,o.sale??0.030);ve.g.scale.setScalar(o.tam??1);ve.abre(o.abre??1);pu.aplicar({t:o.t||0.4,lleno:o.lleno??0.9,aire:o.a??0.9,izq:{sonrisa:0.9,ojos:{sonrie:1}},der:{sonrisa:0.9,ojos:{sonrie:1}}});
  S.key.position.set(-1.35,2.35,2.75);S.key.target.position.set(0,0.6,0);S.key.target.updateMatrixWorld();S.key.intensity=34;const c=o.cam||[0.05,0.80,2.6,0,0.66,0,32];cam.fov=c[6];cam.updateProjectionMatrix();cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);cam.updateMatrixWorld(true);A.root.updateMatrixWorld(true);
  const q=V3(),d=V3();ve.g.getWorldPosition(q);ve.g.getWorldDirection(d);hu(q,d,0.108*(o.tam??1)*1.03);console.log('>',o.v,p.toArray().map(k=>k.toFixed(3)).join(' '),'n',n.toArray().map(k=>k.toFixed(2)).join(' '));}
