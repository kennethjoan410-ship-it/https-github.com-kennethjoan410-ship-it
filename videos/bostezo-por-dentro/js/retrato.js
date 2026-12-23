/* Foto de familia: los tres de pie en la sala. Sirve para comparar el estilo y para armar portadas. Se abre con ?retrato */
import * as THREE from 'three';
import {Actuacion,BASE,bostezo,ponerBostezo} from '../../../personajes/v2/movimiento.js';
import {A} from './actuaciones.js';
import {fondo,rayos} from './decorados.js';
import {MANOS} from '../../../personajes/v2/manos.js';
const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};
export function retrato({s,cam,lente,chepe,lupe,canelo,sala}){
  const L=B({pos:[-0.235,0.50,0.005],yaw:0.10,cad:{x:0.016,lado:0.035,giro:0.05},pecho:{lado:-0.03,giro:0.06,incl:0.03},cab:{lado:0.09,giro:0.03,incl:-0.02},hombros:[0.1,0.25],
    manoD:{p:[0.52,0.10,0.34],codo:[0.9,-0.8,-0.2],d:[-0.16,1,0.12],n:[0.1,0,1],dedos:MANOS.abierta||MANOS.suave},manoI:{p:[0.20,-0.80,0.14],codo:[1,-0.1,-0.7],d:[-0.55,-0.45,0.75],n:[-0.9,0.1,-0.4],dedos:MANOS.suave},
    cara:{sonrisa:0.92,cejas:0.55,boca:0.13,cachetes:0.35}});
  const C=B({pos:[0.255,0.44,0.005],yaw:-0.12,cad:{x:-0.014,lado:-0.025},pecho:{giro:-0.05,incl:-0.02},cab:{lado:-0.06,giro:-0.03,incl:0.0},
    manoI:{p:[0.42,-0.16,0.52],codo:[0.8,-0.8,-0.3],d:[-0.55,0.30,0.62],n:[-0.55,-0.1,-0.8],dedos:MANOS.pulgar||MANOS.punio},manoD:{p:[0.26,-0.78,0.10],codo:[1,-0.1,-0.7],d:[-0.5,-0.5,0.7],n:[-0.9,0.1,-0.4],dedos:MANOS.suave},
    cara:{sonrisa:0.95,cejas:0.60,boca:0.10,cachetes:0.30}});
  const quieto=(b)=>new Actuacion([[-3,{}]],{base:b}).en(0);
  /* la portada: don Chepe bosteza, Lupe aguanta con los cachetes inflados y a Canelo ya se le pegó (décimo número = 1) */
  let fo=null;
  function portada(v){sala.g.visible=false;if(!fo){fo=fondo(rayos('#ffb92e','#ffd76a',0.5,0.52,18),{ancho:9,alto:9,z:-1.6,y:0.9,w:1400,h:1400});s.add(fo);}
    const q=A.chepeTV.en(11.4);ponerBostezo(q,bostezo(11.4,10.25,2.6));q.pos=[v[10]??0.17,-0.05,0];q.yaw=-0.10;q.cab.lado=-0.08;q.cab.incl-=0.02;
    const L2=A.lupeF.en(48.95);L2.pos=[v[11]??-0.205,v[14]??0.24,v[15]??-0.02];L2.yaw=0.16;L2.cab.lado=0.12;L2.cara.ojos.sueno=0;L2.cara.ojos.abre=0.35;L2.cara.inflar=1.25;L2.cara.trompa=0.3;L2.mirar={p:[0.5,1.05,0.9],w:0.7};lupe.aplicar(L2);chepe.aplicar(q);
    canelo.detalle(1);canelo.aplicar({pos:[v[12]??0.03,0.72,v[13]??0.16],yaw:-0.05,va:[0,0],aire:0.6,cab:{incl:-0.26,giro:0.05,lado:0.10},boca:0.95,saca:0.75,riza:1,baja:0,ojos:{cierra:1},mira:[0,0],orejas:[0.35,0.15],atras:0.4,cola:0.4,colaSube:1,placa:0});}
  return (v)=>{cam.position.set(v[0],v[1],v[2]);cam.up.set(0,1,0);cam.lookAt(v[3],v[4],v[5]);cam.fov=v[6];cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    if(v[9])portada(v);else{const p=quieto(L),q=quieto(C);p.mirar={p:cam.position.toArray(),w:1};q.mirar={p:cam.position.toArray(),w:1};lupe.aplicar(p);chepe.aplicar(q);
    canelo.detalle(1);canelo.aplicar({pos:[0.02,0.84,0.005],yaw:0.06,va:[0,0],aire:0.2,cab:{incl:-0.06,giro:-0.05,lado:-0.10},boca:0.40,saca:0.72,riza:0,baja:0.8,ojos:{sonrie:0.4},mira:[0,0.1],orejas:[0.45,0.75],atras:0,cola:-0.5,colaSube:1,placa:0});}
    s.updateMatrixWorld(true);lente.G.t.value=0;lente.dibujar(s,cam,{foco:v[7],apertura:v[8],ao:0.6,umbral:1.25});};}
