/* Foto de familia: los tres de pie en la sala. Sirve para comparar el estilo y para armar portadas. Se abre con ?retrato */
import * as THREE from 'three';
import {Actuacion,BASE} from '../../../personajes/v2/movimiento.js';
import {MANOS} from '../../../personajes/v2/manos.js';
const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};
export function retrato({s,cam,lente,chepe,lupe,canelo}){
  const L=B({pos:[-0.235,0.50,0.005],yaw:0.10,cad:{x:0.016,lado:0.035,giro:0.05},pecho:{lado:-0.03,giro:0.06,incl:0.03},cab:{lado:0.09,giro:0.03,incl:-0.02},hombros:[0.1,0.25],
    manoD:{p:[0.52,0.10,0.34],codo:[0.9,-0.8,-0.2],d:[-0.16,1,0.12],n:[0.1,0,1],dedos:MANOS.abierta||MANOS.suave},manoI:{p:[0.20,-0.80,0.14],codo:[1,-0.1,-0.7],d:[-0.55,-0.45,0.75],n:[-0.9,0.1,-0.4],dedos:MANOS.suave},
    cara:{sonrisa:0.92,cejas:0.55,boca:0.13,cachetes:0.35}});
  const C=B({pos:[0.255,0.44,0.005],yaw:-0.12,cad:{x:-0.014,lado:-0.025},pecho:{giro:-0.05,incl:-0.02},cab:{lado:-0.06,giro:-0.03,incl:0.0},
    manoI:{p:[0.42,-0.16,0.52],codo:[0.8,-0.8,-0.3],d:[-0.55,0.30,0.62],n:[-0.55,-0.1,-0.8],dedos:MANOS.pulgar||MANOS.punio},manoD:{p:[0.26,-0.78,0.10],codo:[1,-0.1,-0.7],d:[-0.5,-0.5,0.7],n:[-0.9,0.1,-0.4],dedos:MANOS.suave},
    cara:{sonrisa:0.95,cejas:0.60,boca:0.10,cachetes:0.30}});
  const quieto=(b)=>new Actuacion([[-3,{}]],{base:b}).en(0);
  return (v)=>{cam.position.set(v[0],v[1],v[2]);cam.up.set(0,1,0);cam.lookAt(v[3],v[4],v[5]);cam.fov=v[6];cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    const p=quieto(L),q=quieto(C);p.mirar={p:cam.position.toArray(),w:1};q.mirar={p:cam.position.toArray(),w:1};lupe.aplicar(p);chepe.aplicar(q);
    canelo.detalle(1);canelo.aplicar({pos:[0.02,0.84,0.005],yaw:0.06,va:[0,0],aire:0.2,cab:{incl:-0.06,giro:-0.05,lado:-0.10},boca:0.40,saca:0.72,riza:0,baja:0.8,ojos:{sonrie:0.4},mira:[0,0.1],orejas:[0.45,0.75],atras:0,cola:-0.5,colaSube:1,placa:0});
    s.updateMatrixWorld(true);lente.G.t.value=0;lente.dibujar(s,cam,{foco:v[7],apertura:v[8],ao:0.6,umbral:1.25});};}
