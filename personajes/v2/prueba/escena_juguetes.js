/* juguetes del episodio 4, uno por uno. o.q: pulmones | tele | publico | trastes | ventana | reloj | tanque | domo | cerebro | bebe | letrero | loma | tablero */
import * as THREE from 'three';
import {crearPulmones,crearVentana,crearReloj} from '/videos/bostezo-por-dentro/js/adentro.js';
import {crearTanque,crearDomo,crearCerebro,crearVentilador,crearViento,crearLetrero,crearBurbujas} from '/videos/bostezo-por-dentro/js/aire.js';
import {crearBebe,crearCorazones} from '/videos/bostezo-por-dentro/js/bebe.js';
import {crearTele,crearPublico,atras} from '/videos/bostezo-por-dentro/js/publico.js';
import {crearTrastes} from '/videos/bostezo-por-dentro/js/trastes.js';
import {loma,tablero,nube,fondo,piso,rayos,puntos,cieloD} from '/videos/bostezo-por-dentro/js/decorados.js';
await document.fonts.load('900 40px Marca').catch(()=>{});
const C={};const hace={
  pulmones(){const p=crearPulmones();return {g:p.g,pon(o){p.aplicar({t:o.t||0,lleno:o.lleno??0.5,aire:o.aire??null,...(o.e||{})});},cam:[0,0.08,1.15,0,0.08,0,28]};},
  ventana(){const v=crearVentana(),p=crearPulmones();p.g.scale.setScalar(0.40);p.g.position.set(0,-0.004,-0.062);v.g.add(p.g);v.g.position.y=0.3;return {g:v.g,pon(o){v.abre(o.abre??1);p.aplicar({t:o.t||0,lleno:o.lleno??1,aire:o.aire??0.9});},cam:[0.10,0.34,0.62,-0.03,0.30,0,30]};},
  reloj(){const r=crearReloj();r.g.position.y=0.25;return {g:r.g,pon(o){r.poner(o.s??4);},cam:[0.1,0.3,0.95,0,0.27,0,30]};},
  tanque(){const r=crearTanque(),b=crearBurbujas(26,{caja:[0.05,0.55,0.36,1.0,0.05,0.35]});const g=new THREE.Group();g.add(r.g,b);return {g,pon(o){r.cara.aplicar({sonrisa:0.8,...(o.e||{})});g.updateMatrixWorld(true);const v=r.boquilla(new THREE.Vector3());b.userData.poner(o.t??5,{origen:[v.x,v.y,v.z]});},cam:[0.1,0.45,1.9,0.12,0.40,0,30]};},
  domo(){const d=crearDomo(),b=crearBurbujas(40,{caja:[-0.7,0.7,0.15,1.3,-0.6,0.6]});const g=new THREE.Group();g.add(d.g,b);return {g,pon(o){b.userData.poner(o.t??5);},cam:[0,1.0,4.6,0,0.62,0,30]};},
  cerebro(){const c=crearCerebro(),v=crearVentilador(),w=crearViento(),l=crearLetrero('TEORÍA','todavía se discute');const g=new THREE.Group();c.g.position.set(-0.10,0.42,0);v.g.position.set(0.34,0.05,0.10);v.g.rotation.y=-1.0;l.position.set(0,1.02,-0.1);g.add(c.g,v.g,w.g,l);return {g,pon(o){c.aplicar({t:o.t??1,calor:o.calor??0,cara:o.e||{sonrisa:0.8,ojos:{sonrie:1}}});v.gira(o.t??1);w.poner(o.t??1,new THREE.Vector3(0.24,0.32,0.12),new THREE.Vector3(-0.12,0.42,0.10),1-(o.calor??0));},cam:[0.05,0.56,1.75,0.05,0.56,0,32]};},
  bebe(){const v=crearVentana({flores:true,aro:'#ff9ab4',puerta:false,R:0.115,cuarto:['#ffd9b0','#ff9f8c']}),b=crearBebe(),h=crearCorazones();b.g.scale.setScalar(0.40);b.g.position.set(-0.012,0.036,-0.050);v.g.add(b.g,h.g);v.g.position.y=0.3;return {g:v.g,pon(o){b.aplicar({t:o.t||0,...(o.b||{}),cara:o.e||{sonrisa:0.5,ojos:{cierra:1}}});h.poner(o.t||0,0,[0,0.08,0.04]);},cam:[0.0,0.32,0.62,0,0.30,0,30]};},
  tele(){const v=crearTele();v.position.y=0.95;const g=new THREE.Group();g.add(v,piso('#ffe9c9',5));return {g,pon(){},cam:[0.1,1.05,3.6,0.10,0.92,0,34]};},
  publico(){const p=crearPublico();return {g:p.g,pon(o){p.aplicar(o.t??0,{t0:o.t0??1e9});},cam:[0,1.75,5.4,0,0.98,-0.8,34]};},
  trastes(){const p=crearTrastes();return {g:p.g,pon(o){p.aplicar(o.t??3);},cam:[0,0.32,1.9,0,0.17,0,30]};},
  loma(){const l=loma(),g=new THREE.Group(),n=nube();n.position.set(-0.7,1.9,-1.6);const n2=nube(0.8);n2.position.set(0.8,2.2,-1.8);g.add(l,n,n2,fondo(cieloD('#4db8f5','#d6f3ff')));return {g,pon(){},cam:[0,1.5,4.4,0,0.8,-0.4,34]};},
  tablero(){const g=new THREE.Group();g.add(tablero(),piso('#fff0d2',6));return {g,pon(){},cam:[0,4.2,4.4,0,0,0.1,36]};}};
let n0=performance.now();
export function foto(o,S){const {s,cam}=S;const nuevo=!C[o.q];if(nuevo){const a=performance.now();C[o.q]=hace[o.q]();s.add(C[o.q].g);let k=0;C[o.q].g.traverse(q=>{if(q.isMesh)k+=q.geometry.index?q.geometry.index.count/3*(q.count||1):0;});console.log('>',o.q,Math.round(performance.now()-a),'ms, triángulos',k);}
  s.background=new THREE.Color('#cfe9ee');s.environmentIntensity=0.42;S.key.color.set(0xfff2e0);S.rim.intensity=1.6;S.rim2.intensity=0.9;S.fill.intensity=1.0;for(const k in C)C[k].g.visible=k===o.q;const c=C[o.q];c.pon(o);S.key.position.set(-1.35,2.35,2.75);S.key.target.position.set(0,0.4,0);S.key.target.updateMatrixWorld();S.key.intensity=34;const v=o.cam||c.cam;cam.fov=v[6];cam.updateProjectionMatrix();cam.position.set(v[0],v[1],v[2]);cam.lookAt(v[3],v[4],v[5]);cam.updateMatrixWorld(true);}
