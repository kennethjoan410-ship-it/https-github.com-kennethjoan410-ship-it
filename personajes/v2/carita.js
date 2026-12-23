/* Carita para cualquier cosa: un pulmón, un cerebro, un corazón, un bebé… Recibe una forma de sdf.js y le pone ojos brillantes, boca y cachetes.
   La carita se dibuja en el lado +z, donde z pasa de 0.05 (por eso conviene esculpir grande, del tamaño de una cabeza, y luego encoger el grupo). */
import * as THREE from 'three';
import {cl} from './sdf.js';
import {pielTierna,crearOjo,alturas,pinta,ponBoca} from './tierno.js';
export function conCarita({f,caja,paso=0.0085,color='#ffffff',pintar=(c)=>{c[0]=c[1]=c[2]=1;},ojo,boca,rubor={},forma={},glow,pest=[],junto,alc=0.05,fz=1.05,relaja=1,felpa=0,lejos}){
  const g=new THREE.Group(),r={x:ojo.x+ojo.W*1.35,y:boca.y+ojo.H*0.55,rx:ojo.W*1.35,ry:ojo.W*0.95,c:'#ff5f74',k:0.55,...rubor},mat=pielTierna({cara:true,felpa,forma:{q:[boca.y+0.02,boca.y-0.07,-0.05,0.06],baja:0.010,cx:r.x,cy:r.y,...forma}}),u=mat.userData.u;mat.color.set(color);
  const m=pinta(f,caja[0],caja[1],paso,mat,pintar,{alc,relaja,fz,...(junto?{junto}:{})});g.add(m);
  const X=ojo.x+ojo.W*1.9,H=ojo.H*1.6+0.02,zc=alturas(f,-X,X,ojo.y-H,ojo.y+H,0.0035,lejos??caja[1][2]+0.04),oj=[1,-1].map(s=>crearOjo(zc,{alto:ojo.H*0.40,pest,...(glow?{glow}:{}),...ojo},s));g.add(oj[0].g,oj[1].g);
  u.uRu.value.set(r.x,r.y,r.rx,r.ry);u.uRuC.value.set(r.c);const B={W:boca.W,y:boca.y,rubor:r.k,esc:boca.esc??0.9,dientes:boca.dientes??1};
  /* e: {boca, sonrisa, trompa, ancho, cachetes, inflar, ojos:{cierra,abre,sonrie,sueno,enojo}, mira:[x,y]} */
  function aplicar(e={}){const o=e.ojos||{},mi=e.mira||[0,0],sp=ponBoca(u,B,e),oo={abre:cl(o.abre||0,0,1.2),sonrie:cl(Math.max(o.sonrie||0,0)+(0.30*sp+0.45*(e.cachetes||0))*0.45),sueno:o.sueno||0,cierra:o.cierra||0,enojo:o.enojo||0};oj[0].aplicar({...oo,cierra:Math.max(oo.cierra,o.cierraI||0)},mi);oj[1].aplicar({...oo,cierra:Math.max(oo.cierra,o.cierraD||0)},mi);}
  aplicar({sonrisa:0.5});return {g,m,mat,u,zc,aplicar};}
/* le suma un bostezo (ver bostezo() en movimiento.js) a una carita */
export function bostezoCarita(e,b,{fuerza=1}={}){e.boca=Math.max(e.boca||0,b.boca*fuerza)+0.10*b.saborea;e.sonrisa=(e.sonrisa??0.4)*(1-0.95*Math.max(b.boca,b.ojos*0.5));e.trompa=(e.trompa||0)+0.30*b.saborea;e.ancho=(e.ancho||0)+0.45*b.boca*fuerza;const o=e.ojos=e.ojos||{};o.cierra=Math.max(o.cierra||0,b.ojos);e.cachetes=(e.cachetes||0)+0.45*b.ojos*(1-0.4*b.boca);return e;}
