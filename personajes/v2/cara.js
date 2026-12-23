/* Arma la cabeza completa de cada personaje y la mueve con una sola función. */
import * as THREE from 'three';
import {crearCabeza} from './cabeza.js';
import {CARA_CHEPE,CARA_LUPE} from './caras.js';
import {piel,pelo} from './materiales.js';
import {crearOjo} from './ojos.js';
import {crearBoca} from './boca.js';
import {orejas,cejas,bigote,peloLupe,peloChepe,gorra,lin} from './peinado.js';
import {cl,lerp} from './sdf.js';

export function crearCara(quien){
  const ch=quien==='chepe',D=ch?CARA_CHEPE:CARA_LUPE,g=new THREE.Group(),C=crearCabeza(D);const mp=piel(ch?{arrugas:1,barba:0.42}:{pecas:0.62}),mo=piel({});
  const m=new THREE.Mesh(C.geo,mp);m.castShadow=m.receiveShadow=true;g.add(m);
  const cc=[0,0,0];D.color(cc,D.ojo.x,D.ojo.y+0.030,D.ojo.z+0.045);D.ojo.piel=cc.slice();{const R=D.ojo.R*1.03,e=-0.60;D.color(cc,D.ojo.x,D.ojo.y+R*Math.sin(e),D.ojo.z+R*Math.cos(e));D.ojo.pielInf=cc.slice();}
  const pest=ch?{lista:[],linea:0.020,color:0x3b261b}:{lista:[[0.50,0.20,0.86,0.36],[0.66,0.27,0.80,0.52],[0.81,0.33,0.68,0.72],[0.94,0.37,0.50,0.92],[1.05,0.36,0.30,1.08]].map(([a,largo,sube,abre])=>({a,largo,sube,abre,g:0.050})),linea:0.044,cola:1.45,color:0x1c0f0a};
  const oI=crearOjo(D.ojo,1,mo,pest),oD=crearOjo(D.ojo,-1,mo,pest);g.add(oI.g,oD.g);const b=crearBoca(C,D);g.add(b.g);
  g.add(orejas(D,mo,ch?{tam:1.18,pos:[0.168,-0.002,-0.012],abre:0.50}:{tam:0.92,pos:[0.158,-0.004,-0.004],abre:0.40}));
  let cj,bi=null,pe,go=null;
  if(ch){const mc=pelo({color:0xffffff,luz:0xb9b2a8,rugoso:0.55});cj=cejas(C,mc,{n:21,filas:4,largo:0.036,r:0.0043,x0:0.019,x1:0.100,alto:0.017,y:(u)=>0.0860+0.012*Math.sin(u*2.5)-0.020*u*u,dir:(u,q)=>{const a=lerp(0.95,-0.42,Math.pow(u,0.7))+(q-1.5)*0.20;return [Math.cos(a),Math.sin(a)];},color:lin('#3f3a35'),claro:lin('#9d968d')});
    bi=bigote(C,mc,{y0:-0.052,capas:4,n:13,ancho:0.082,l0:0.044,l1:0.066,gordo:0.022,cae:0.010,r:0.0094,color:lin('#4a443e'),claro:lin('#b3aba0')});g.add(bi.m);pe=peloChepe(C);go=gorra();g.add(pe.g,go.g);}
  else{const mc=pelo({color:0xffffff,luz:0x9a6038,rugoso:0.5});cj=cejas(C,mc,{n:12,filas:3,largo:0.046,r:0.0031,x0:0.026,x1:0.088,alto:0.0046,varia:0.07,arco:0.05,y:(u)=>0.0800+0.0200*Math.sin(u*2.10)-0.0065*u*u,dir:(u,q)=>{const a=lerp(0.44,-0.62,Math.pow(u,0.85))+(q-1)*0.06;return [Math.cos(a),Math.sin(a)];},color:lin('#1d110c'),claro:lin('#3a2217')});
    pe=peloLupe(C);g.add(pe.g);}
  g.add(cj.m);
  if(!ch){const or=new THREE.MeshPhysicalMaterial({color:0xffc84a,metalness:1,roughness:0.18});for(const l of [1,-1]){const a=new THREE.Mesh(new THREE.SphereGeometry(0.0062,24,16),or);a.position.set(l*0.1745,-0.0405,0.0075);a.castShadow=true;g.add(a);}}
  /* e: {boca, sonrisa, ancho, trompa, sup, inf, cejas, cejaL, cejaR, enojo, cachetes, nariz, lengua…, ojos:{cierra,abre,sonrie,sueno,ladeo}, mira:[x,y], campanilla} */
  function aplicar(e={}){C.aplicar(e);b.aplicar(e);cj.aplicar(e);if(bi)bi.aplicar(e,e.meneo||0);const o=e.ojos||{},mi=e.mira||[0,0];const son=Math.max(e.sonrisa||0,0)*0.45+(e.cachetes||0)*0.5;const oo={...o,sonrie:cl((o.sonrie||0)+son),abre:(o.abre||0)+Math.max(e.cejas||0,0)*0.25,ladeo:(o.ladeo||0)};
    oI.aplicar({...oo,cierra:Math.max(o.cierra||0,o.cierraI||0)},[mi[0]-D.ojo.giro*0.35,mi[1]]);oD.aplicar({...oo,cierra:Math.max(o.cierra||0,o.cierraD||0)},[mi[0]+D.ojo.giro*0.35,mi[1]]);
    const u=mp.userData.u;u.uFrente.value=cl(Math.max(e.cejas||0,0)+0.4*Math.max(e.cejaL||0,e.cejaR||0,0));u.uSonrisa.value=cl(Math.max(e.sonrisa||0,0));u.uAprieta.value=cl((o.cierra||0)*(0.3+0.7*(e.boca||0)));u.uBoca.value=cl(e.boca||0);
    if(!ch&&e.cola)pe.cola(e.cola[0],e.cola[1],e.cola[2]||0);}
  function matrices(){oI.matriz(g);oD.matriz(g);b.matriz(g);}
  return {g,C,D,boca:b,ojos:[oI,oD],pelo:pe,gorra:go,bigote:bi,piel:mp,pielLisa:mo,aplicar,matrices};
}
