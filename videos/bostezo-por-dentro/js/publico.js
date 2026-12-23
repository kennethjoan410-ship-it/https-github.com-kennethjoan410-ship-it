/* Nivel 1: una tele de juguete donde sale Don Chepe bostezando, y 20 personas mini sentadas en gradas de colores. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,caja,capsula,elipsoide,azar} from '../../../personajes/v2/sdf.js';
import {pinta} from '../../../personajes/v2/tierno.js';
import {crearMini,GENTE,bostezoMini} from '../../../personajes/v2/gente.js';
import {bostezo,vaiven,parpadeo} from '../../../personajes/v2/movimiento.js';
import {V3,TAU,lienzo,fis,M,uno,bloque} from './decorados.js';

/* tele: caja redondita hueca con antenas, perillas y patas. La pantalla mide 1.02 x 0.80 y queda en el origen (z=0 es el vidrio) */
export function crearTele(){const g=new THREE.Group(),mC=fis('#ff6f61',{roughness:0.32,clearcoat:0.7,vertexColors:true}),cr=fis('#fff3da',{roughness:0.4,clearcoat:0.5}),am=fis('#ffc93c',{roughness:0.35,clearcoat:0.6});
  const f=(x,y,z)=>{let d=caja(x,y,z,0.10,0,-0.30,0.78,0.56,0.30,0.13);d=smax(d,-caja(x,y,z,0,0,0.0,0.525,0.415,0.52,0.12),0.03);return d;};const m=pinta(f,[-0.72,-0.60,-0.64],[0.92,0.60,0.06],0.022,mC,uno,{alc:0.10,fz:0.8});g.add(m);
  /* marco crema alrededor de la pantalla */
  const s=new THREE.Shape(),R=(p,w,h,r)=>{p.moveTo(-w+r,-h);p.lineTo(w-r,-h);p.quadraticCurveTo(w,-h,w,-h+r);p.lineTo(w,h-r);p.quadraticCurveTo(w,h,w-r,h);p.lineTo(-w+r,h);p.quadraticCurveTo(-w,h,-w,h-r);p.lineTo(-w,-h+r);p.quadraticCurveTo(-w,-h,-w+r,-h);};R(s,0.565,0.455,0.16);const ho=new THREE.Path();R(ho,0.505,0.395,0.12);s.holes.push(ho);const ge=new THREE.ExtrudeGeometry(s,{depth:0.020,bevelEnabled:true,bevelThickness:0.014,bevelSize:0.014,bevelSegments:5,curveSegments:24});g.add(M(ge,cr,[0,0,-0.012]));
  /* fondo de adentro: programa con rayitos de colores */
  const fo=new THREE.Mesh(new THREE.PlaneGeometry(1.10,0.90),new THREE.MeshBasicMaterial({map:lienzo(640,520,(x,W,H)=>{x.fillStyle='#8fd8f7';x.fillRect(0,0,W,H);x.fillStyle='#b9ebff';for(let i=0;i<14;i++){const a=i*TAU/14;x.beginPath();x.moveTo(W/2,H*0.55);x.arc(W/2,H*0.55,W,a,a+TAU/28);x.fill();}const g=x.createRadialGradient(W/2,H*0.55,0,W/2,H*0.55,W*0.5);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);})}));fo.position.z=-0.47;g.add(fo);
  const vi=new THREE.Mesh(new THREE.PlaneGeometry(1.04,0.82),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=smoothstep(.0,.02,u.x-u.y*.42-.02)*smoothstep(.20,.18,u.x-u.y*.42-.02)*.13+smoothstep(.0,.02,u.x-u.y*.42-.26)*smoothstep(.06,.04,u.x-u.y*.42-.26)*.10;gl_FragColor=vec4(1.,1.,1.,a*smoothstep(0.,.35,u.y));}'}));vi.position.z=0.012;vi.renderOrder=9;g.add(vi);
  /* perillas, bocina y botones a la derecha */
  for(const [y,r,c] of [[0.27,0.066,am],[0.095,0.054,cr]]){const p=new THREE.Group();p.position.set(0.735,y,0.0);p.add(M(new THREE.CylinderGeometry(r,r*1.08,0.050,40),c,[0,0,0.024],[Math.PI/2,0,0]));p.add(M(new THREE.BoxGeometry(0.014,r*1.5,0.022),fis('#30435c'),[0,0,0.054]));p.rotation.z=y*3;g.add(p);}for(let i=0;i<5;i++)g.add(M(new THREE.CapsuleGeometry(0.0085,0.13,4,10),fis('#b8412f'),[0.735,-0.095-i*0.048,0.004],[0,0,Math.PI/2]));
  for(const l of [-1,1]){const a=new THREE.Group();a.position.set(0.08,0.55,-0.30);a.rotation.z=-l*0.52;a.add(M(new THREE.CylinderGeometry(0.0095,0.0120,0.46,14),fis('#cfd6de',{metalness:0.7,roughness:0.3}),[0,0.23,0]));a.add(M(new THREE.SphereGeometry(0.036,24,18),am,[0,0.475,0]));g.add(a);}g.add(M(new THREE.SphereGeometry(0.075,28,18,0,TAU,0,Math.PI/2),fis('#30435c'),[0.08,0.545,-0.30]));
  for(const [x,z] of [[-0.48,-0.12],[0.68,-0.12],[-0.48,-0.50],[0.68,-0.50]])g.add(M(new THREE.CylinderGeometry(0.040,0.024,0.24,20),fis('#c78a55',{roughness:0.6}),[x,-0.655,z],[(z>-0.3?-1:1)*0.12,0,(x>0?1:-1)*0.16]));return g;}

/* gradas de 5 filas con las 20 personas (4 por fila, para que quepan en vertical). Las filas suben hacia atrás; miran hacia +z */
const FILAS=[[0,0,'#58b8f0'],[0.38,-0.56,'#ffc93c'],[0.76,-1.12,'#ff8f7d'],[1.14,-1.68,'#6ccf8e'],[1.52,-2.24,'#b79bf0']];
export function crearPublico(){const g=new THREE.Group();FILAS.forEach(([y,z,c],i)=>{const b=bloque(2.62,0.38,0.56,0.035,fis(c,{roughness:0.55,clearcoat:0.3}));b.position.set(0,y-0.38,z);b.scale.y=1;g.add(b);if(i){const d=bloque(2.62,y,0.54,0.03,fis(c,{roughness:0.6}));d.position.set(0,-0.38,z);g.add(d);}});
  /* quién se sienta dónde: 4 por fila, las filas de atrás quedan entre las cabezas de adelante */
  const orden=[4,8,1,12, 16,2,10,6, 14,0,18,3, 9,13,7,5, 11,15,17,19],P=orden.map((k,i)=>{const fi=Math.floor(i/4),co=i%4,m=crearMini(GENTE[k]),x=(co-1.5)*0.545+(fi%2?0.135:-0.135)+0.03*(azar(i*7)-0.5);m.root.position.set(0,0,0);g.add(m.root);return {m,x,y:FILAS[fi][0],z:FILAS[fi][1]+0.02,yaw:-x*0.10+0.10*(azar(i*3)-0.5),i,fi,co};});
  /* bostezan 11 de 20, salteados y en desorden */
  const quienes=[7,2,13,16,5,9,18,0,11,14,3];
  /* t0: cuándo empieza el primero; paso: cada cuánto se contagia otro; dura: cuánto dura cada bostezo */
  function aplicar(t,{t0=1e9,paso=0.13,dura=2.6,mira=null}={}){for(const p of P){const s=p.i*1.7,k=quienes.indexOf(p.i),v=(q,f=1)=>vaiven(t,s+q,f);const e={pos:[p.x,p.z,p.y],yaw:p.yaw,tronco:{incl:0.03*v(0),giro:0.05*v(1),lado:0.04*v(2)},cab:{incl:-0.02+0.05*v(3),giro:0.08*v(4),lado:0.09*v(5)},sonrisa:0.55+0.25*azar(p.i*5),ojos:{cierra:parpadeo(t,s*1.3),abre:0.12},cejas:0.2,brazos:[{alza:0.10+0.05*v(6),abre:0.10,dobla:0.3},{alza:0.10+0.05*v(7),abre:0.10,dobla:0.3}]};
      if(k>=0){const b=bostezo(t,t0+k*paso,dura*(0.9+0.25*azar(p.i)));bostezoMini(e,b,{brazos:p.i%3===0?1:0.15,fuerza:1});}
      else if(t>t0+0.7){const u=ss(t0+0.7+0.1*(p.i%5),t0+1.2+0.1*(p.i%5),t);e.cab.giro+=u*0.45*(p.i%2?1:-1);e.cejas+=0.5*u;e.ojos.abre+=0.5*u;e.mira=[0.3*u*(p.i%2?1:-1),0];}
      if(mira&&k<0)p.m.haciaDonde&&0;p.m.aplicar(e);}}
  return {g,P,quienes,aplicar};}

/* una cabeza de público vista desde atrás, para el primer plano */
export function atras(indices){const g=new THREE.Group(),P=indices.map(([k,x,z,y=0,t=1])=>{const m=crearMini({...GENTE[k],tam:(GENTE[k].tam||1)*t});g.add(m.root);return {m,x,z,y,k};});return {g,P,aplicar(t,yaw=Math.PI){for(const p of P){const v=(q,f=1)=>vaiven(t,p.k*2.1+q,f);p.m.aplicar({pos:[p.x,p.z,p.y],yaw:yaw+0.10*v(0),cab:{lado:0.10*v(1),incl:0.04*v(2),giro:0.12*v(3)},tronco:{lado:0.03*v(4)},sonrisa:0.6,brazos:[{alza:0.1,abre:0.1,dobla:0.2},{alza:0.1,abre:0.1,dobla:0.2}]});}}};}
