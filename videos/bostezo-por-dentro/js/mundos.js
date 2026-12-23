/* Los mundos de juguete a donde viaja el video cuando sale de la sala. Cada mundo es un grupo en el origen: se enseña solo el que toca.
   Las luces son las mismas de la sala; cada mundo dice a dónde apuntan. */
import * as THREE from 'three';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
import {crearMini,GENTE,MAMA,bostezoMini} from '../../../personajes/v2/gente.js';
import {crearPerrito,bostezoPerrito} from '../../../personajes/v2/perritos.js';
import {bostezoCarita} from '../../../personajes/v2/carita.js';
import {bostezo,vaiven,parpadeo} from '../../../personajes/v2/movimiento.js';
import {V3,TAU,lienzo,fis,M,fondo,piso,rayos,puntos,cieloD,nube,loma,altoLoma,tablero,ANILLOS} from './decorados.js';
import {crearTele,crearPublico,atras} from './publico.js';
import {crearBurbujas,crearDomo,crearCerebro,crearVentilador,crearViento,crearLetrero,crearTanque} from './aire.js';
import {crearVentana,conHueco} from './adentro.js';
import {crearBebe,crearCorazones} from './bebe.js';
import {crearTrastes} from './trastes.js';

const LUZ={key:[-1.35,2.35,2.75],fuerza:34,ap:0.60,mira:[0,0.62,0],lejos:7,amb:0.88,sol:2.2,cal:1.3};
/* pared curva sin esquinas: piso y fondo del mismo color, como estudio de fotos */
const ciclo=(dib,z=-2.2,alto=7,ancho=10)=>fondo(dib,{ancho,alto,z,y:alto/2-0.6,w:1000,h:Math.round(1000*alto/ancho)});

export function crearMundos({camara}){const T={},g=new THREE.Group();const nuevo=(k,luz={})=>{const m=T[k]={g:new THREE.Group(),luz:{...LUZ,...luz}};m.g.visible=false;g.add(m.g);return m;};

  /* 1a. la tele con Don Chepe adentro, vista desde atrás del público */
  {const m=nuevo('tele',{mira:[0,0.95,0.2],fuerza:40,key:[-1.6,2.8,2.6]}),te=crearTele();te.position.set(0,0.98,-0.55);m.tele=te;m.g.add(te,piso('#ffd98f',5),ciclo(puntos('#8fdcd0','#c9f3e6','rgba(255,255,255,.35)',78),-2.6));
    const me=M(new THREE.CylinderGeometry(0.98,0.98,0.05,72),fis('#c78a55',{roughness:0.55}),[0.08,0.175,-0.85]);const pa=M(new THREE.CylinderGeometry(0.80,0.86,0.15,72),fis('#e2a86c',{roughness:0.6}),[0.08,0.075,-0.85]);m.g.add(me,pa);
    const at=atras([[8,-0.62,0.95,-0.12,1.10],[3,-0.12,1.12,-0.22,1.10],[1,0.44,0.98,-0.14,1.12],[16,0.86,0.72,-0.06,1.05],[5,-1.02,0.70,-0.05,1.05]]);m.g.add(at.g);m.mueve=(t)=>{at.aplicar(t);};}
  /* 1b. el público de frente */
  {const m=nuevo('publico',{key:[-2.4,4.2,4.6],fuerza:120,mira:[0,0.9,-0.8],lejos:12,ap:0.55}),p=crearPublico();m.publico=p;m.g.add(p.g,ciclo(rayos('#7fd3f0','#96def6',0.5,0.52,18),-3.2,9,12));const pi=piso('#5fc0ea',7);pi.position.y=-0.40;m.g.add(pi);}
  /* 3. burbuja de oxígeno puro con tres personas */
  {const m=nuevo('domo',{key:[-2.0,3.4,3.6],fuerza:78,mira:[0,0.6,0],lejos:10}),d=crearDomo(0.98),bu=crearBurbujas(46,{caja:[-0.72,0.72,0.14,1.25,-0.55,0.62],radio:[0.018,0.062],vel:0.30});m.g.add(d.g,bu,piso('#ffe2a8',6),ciclo(puntos('#ff9fb0','#ffd0c4','rgba(255,255,255,.30)',84),-2.6));
    const G=[[2,-0.50,0.06,0.16],[14,0.02,0.20,0],[7,0.52,0.04,-0.16]].map(([k,x,z,y],i)=>{const p=crearMini(GENTE[k]);m.g.add(p.root);return {p,x,z,yaw:y,i};});m.gente=G;
    m.mueve=(t,{t0=1e9}={})=>{bu.userData.poner(t);for(const {p,x,z,yaw,i} of G){const v=(q,f=1)=>vaiven(t,i*5.1+q,f),e={pos:[x,z,d.base],yaw,tronco:{lado:0.04*v(0),giro:0.05*v(1)},cab:{lado:0.10*v(2),giro:0.12*v(3),incl:-0.04+0.05*v(4)},sonrisa:0.75,ojos:{cierra:parpadeo(t,i*3.7),abre:0.25},cejas:0.4,brazos:[{alza:0.18+0.10*v(5),abre:0.2,dobla:0.4},{alza:0.18+0.10*v(6),abre:0.2,dobla:0.4}]};bostezoMini(e,bostezo(t,t0+i*0.22,2.3),{brazos:i===1?1:0.35,fuerza:1});p.aplicar(e);}};}
  /* 4. el cerebrito acalorado y su ventilador */
  {const m=nuevo('cerebro',{key:[-1.6,2.5,2.4],fuerza:36,mira:[0,0.55,0]}),c=crearCerebro(),v=crearVentilador(),w=crearViento(14),l=crearLetrero('TEORÍA','todavía se discute',{w:0.74});c.g.scale.setScalar(1.30);v.g.position.set(0.38,0.10,0.16);v.g.scale.setScalar(1.15);m.g.add(c.g,v.g,w.g,l,ciclo(rayos('#ffd27a','#ffdc94',0.5,0.45,16),-1.6,6,8));
    const ped=(x,z,r,h,col)=>{const q=new THREE.Group();q.add(M(new THREE.CylinderGeometry(r,r*1.06,h,64),fis(col,{roughness:0.5,clearcoat:0.4}),[0,h/2,0]),M(new THREE.TorusGeometry(r-0.006,0.012,10,72),fis('#fff6e2'),[0,h,0],[Math.PI/2,0,0]));q.position.set(x,0,z);return q;};m.g.add(ped(-0.17,0,0.29,0.16,'#6cc7e8'),ped(0.38,0.16,0.165,0.10,'#ff8f7d'),piso('#ffcf70',5));
    m.mueve=(t,{t0=0,t1=1}={})=>{const f=ss(t1,t1+0.9,t),k=1-f,pr=ss(t1-0.12,t1+0.35,t);const sal=0.010*Math.abs(Math.sin(t*7.2))*(0.4+f);c.g.position.set(-0.17+0.012*Math.sin(t*2.1)-0.02*f,0.455+sal,0.02);c.g.rotation.set(0.02*Math.sin(t*1.7),0.10*Math.sin(t*1.1)+0.12*f,0.05*Math.sin(t*2.6)-0.07*f);c.g.scale.set(1.30*(1+0.012*Math.sin(t*6)),1.30*(1-0.012*Math.sin(t*6)),1.30);
      c.aplicar({t,calor:k,cara:f<0.4?{sonrisa:-0.55,boca:0.16+0.05*Math.sin(t*8),lengua:0.6,ojos:{sueno:0.42,cierra:parpadeo(t,4.4)},mira:[0,0.1]}:{sonrisa:0.95,cachetes:0.6*f,boca:0.18*f,ojos:{sonrie:1}}});v.gira(t<t1-0.12?0:26*((t-t1+0.12)-0.35*(1-Math.exp(-(t-t1+0.12)/0.35))));v.cabeza.rotation.y=-1.02+0.06*Math.sin(t*1.8);v.cabeza.rotation.x=-0.10;w.poner(t,V3(0.30,0.40,0.20),V3(-0.46,0.50,0.18),pr);
      const cae=1-Math.exp(-Math.max(t-t0-0.25,0)*6)*Math.cos(Math.max(t-t0-0.25,0)*13);l.position.set(0.02,lerp(2.1,1.275,cae),-0.12);l.rotation.z=0.05*Math.sin(t*2.4)*Math.exp(-Math.max(t-t0-0.5,0)*0.8)+0.012*Math.sin(t*1.7);};}
  /* 5. la lomita con 29 perritos */
  {const m=nuevo('perros',{key:[-2.6,4.4,4.2],fuerza:120,mira:[0,0.35,-0.1],lejos:12,ap:0.62}),l=loma(),N=[];for(const [x,y,z,s] of [[-1.15,2.35,-1.5,1.3],[0.95,2.60,-1.8,1.1],[0.05,3.10,-2.0,0.9],[-0.55,1.75,-2.1,0.7],[1.35,1.85,-1.9,0.75]]){const n=nube(s,2.2);n.position.set(x,y,z);m.g.add(n);N.push({n,x,z});}
    const sol=M(new THREE.SphereGeometry(0.24,32,24),new THREE.MeshBasicMaterial({color:0xffd84a}),[0.95,3.25,-2.35],null,false);m.g.add(l,sol,fondo(cieloD('#46b4f4','#d8f4ff'),{ancho:13,alto:9,z:-2.7,y:3.2}));
    /* filas de 5, 6, 5, 6, 4 y 3 = 29 */
    const FI=[[5,0.98,0.375],[6,0.58,0.365],[5,0.18,0.375],[6,-0.22,0.360],[4,-0.62,0.370],[3,-1.02,0.375]],MA=['canela','manchas','negro','miel','gris','choco','nieve'],OR=['caida','parada','mixta'],P=[];let i=0;for(const [n,z,dx] of FI)for(let k=0;k<n;k++){const x=(k-(n-1)/2)*dx+0.03*(azar(i*7)-0.5),zz=z+0.05*(azar(i*11)-0.5),p=crearPerrito({manto:MA[(i*3+(i>>2))%7],oreja:OR[(i*5+(i>>1))%3],collar:i*5%6+(i%2),tam:0.98+0.14*azar(i*13)});m.g.add(p.root);P.push({p,x,z:zz,y:altoLoma(x,zz),i});i++;}m.P=P;
    /* 21 de 29 bostezan: orden revuelto pero siempre el mismo */
    const ord=P.map(q=>q.i).sort((a,b)=>azar(a*17+5)-azar(b*17+5)),si=ord.slice(0,21);m.si=si;
    m.mueve=(t,{t0=1e9,paso=0.085,dura=2.4}={})=>{for(const {n,x,z} of N)n.position.x=x+0.05*Math.sin(t*0.5+z*3);for(const {p,x,y,z,i} of P){const k=si.indexOf(i),v=(q,f=1)=>vaiven(t,i*2.3+q,f),e={pos:[x,z,y],yaw:-x*0.16+0.10*v(0,0.8),cab:{lado:0.12*v(1),giro:0.14*v(2),incl:-0.12+0.05*v(3)},boca:i%4===0?0.22+0.05*Math.sin(t*17+i):0,ojos:{cierra:parpadeo(t,i*1.9)},orejas:0.15+0.12*v(4),orejaAng:0.10*v(5,2),cola:0.55*Math.sin(t*(8+i%5)+i)};
        if(k>=0)bostezoPerrito(e,bostezo(t,t0+k*paso,dura));else if(t>t0+0.5){const u=ss(t0+0.5,t0+1.0,t);e.cab.lado+=0.30*u*(i%2?1:-1);e.orejas+=0.6*u;e.ojos.abre=0.6*u;}p.aplicar(e);}};
    /* cuántos ya bostezaron en el segundo t */
    m.cuenta=(t,{t0,paso=0.085,dura=2.4})=>{let n=0;for(let k=0;k<21;k++)if(t>=t0+k*paso+dura*0.24)n++;return n;};}
  /* 6. mamá y el bebé en la panza */
  {const m=nuevo('mama',{key:[-1.5,2.4,2.6],fuerza:36,mira:[0,0.45,0]}),ma=crearMini(MAMA),ve=crearVentana({flores:true,aro:'#ff9ab4',puerta:false,R:0.115,cuarto:['#ffd9b0','#ff9f8c']}),be=crearBebe(),co=crearCorazones(9);be.g.scale.setScalar(0.40);be.g.position.set(-0.012,0.036,-0.050);ve.g.add(be.g);m.g.add(ma.root,co.g,piso('#ffd9c2',5),ciclo(puntos('#ffb3c1','#ffe0cf','rgba(255,255,255,.38)',90),-1.8,6,8));for(const [x,y,z,s] of [[-0.75,1.25,-0.9,0.7],[0.80,1.45,-1.1,0.8],[-0.55,1.75,-1.3,0.55]]){const n=nube(s,2);n.position.set(x,y,z);m.g.add(n);}
    m.mama=ma;m.ventana=ve;m.bebe=be;ve.g.scale.setScalar(1.10);ma.cue.add(ve.g);const nV=V3(0,-0.04,1).normalize();ve.pegar(V3(0,-0.290,0.078+0.142*1.02),nV,0.004);
    /* el vestido se abre en redondo donde va la ventanita (se llama ya con la cámara puesta) */
    const hu=conHueco(ma.cue.children.filter(q=>q.isMesh),camara,{hondo:0.20,sale:0.10}),cV=V3(),dV=V3();m.k=1;m.antes=()=>{ve.g.getWorldPosition(cV);ve.g.getWorldDirection(dV);hu(cV,dV,m.k<0.02?0:0.115*1.10*m.k*ma.root.scale.x*1.03);};
    m.mueve=(t,{t0=1e9,abre=1}={})=>{const v=(q,f=1)=>vaiven(t,61+q,f);m.k=abre;ve.g.visible=abre>0.02;ve.g.scale.setScalar(1.10*Math.max(abre,0.02));ma.aplicar({pos:[0,0,0],yaw:0.05*v(0,0.7),tronco:{lado:0.045*Math.sin(t*1.9),incl:-0.04},cab:{incl:0.30+0.03*v(1),lado:0.10+0.05*v(2),giro:0.05*v(3)},sonrisa:0.95,cachetes:0.5,ojos:{cierra:parpadeo(t,7.7),sueno:0.25},mira:[0,-0.42],cejas:0.35,brazos:[{alza:0.20+0.02*v(4),abre:0.06,dobla:0.95},{alza:0.20+0.02*v(5),abre:0.06,dobla:0.95}]});
      const b=bostezo(t,t0,2.1),e={sonrisa:0.55,ojos:{cierra:1},boca:0};bostezoCarita(e,b,{fuerza:0.85});be.aplicar({t,mece:0.06*Math.sin(t*1.6),cab:{incl:-0.16*b.atras,lado:0.04*Math.sin(t*1.3)},manos:b.brazos+0.15*Math.sin(t*2.1),patea:1-b.brazos,cara:e});ma.root.updateMatrixWorld(true);const c=ve.g.getWorldPosition(V3());co.poner(t,t0+1.0,[c.x,c.y+0.07,c.z+0.05],0.014);};}
  /* 7. tablero: familia al centro */
  {const m=nuevo('familia',{key:[-2.6,4.6,4.0],fuerza:130,mira:[0,0.2,0],lejos:12,ap:0.62}),tb=tablero(),G=[];m.g.add(tb,piso('#fff0d2',8),ciclo(puntos('#ffcf7a','#fff0d2','rgba(255,255,255,.40)',80),-3.4,8,12));
    const AN=[[1,[0,-0.02]],[3,0.86],[5,1.36],[7,1.84]],alt=[0.200,0.150,0.100,0.050];
    /* familia: abuela, papá, niña y niño juntitos; luego amigos, conocidos y extraños alrededor */
    const pon=(k,x,z,y,an,tam)=>{const p=crearMini({...GENTE[k],tam:(GENTE[k].tam||1)*tam});m.g.add(p.root);G.push({p,x,z,y,an,i:G.length});};[[8,-0.33,-0.12],[2,0.30,-0.16],[3,-0.12,0.22],[1,0.24,0.24]].forEach(([k,x,z])=>pon(k,x,z,alt[0],0,0.62));
    [[4,-2.55],[10,-0.55],[12,0.60],[6,2.45],[17,3.14]].forEach(([k,a])=>pon(k,Math.sin(a)*0.87,Math.cos(a)*0.87*0.98,alt[1],1,0.60));[[14,-2.1],[16,-1.05],[0,1.05],[9,2.05],[18,2.85],[5,-2.9]].forEach(([k,a])=>pon(k,Math.sin(a)*1.36,Math.cos(a)*1.36,alt[2],2,0.60));[[7,-2.45],[11,-1.45],[13,-0.70],[15,0.72],[19,1.45],[12,2.40]].forEach(([k,a])=>pon(k,Math.sin(a)*1.84,Math.cos(a)*1.84,alt[3],3,0.60));m.G=G;
    /* ondas de color que salen del centro y se van apagando */
    const on=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.RingGeometry(0.90,1,96),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));r.rotation.x=-Math.PI/2;r.renderOrder=6;m.g.add(r);return r;});
    m.mueve=(t,{t0=1e9}={})=>{on.forEach((r,i)=>{const u=(t-t0-i*0.42)/1.7,R=lerp(0.25,2.1,cl(u));r.scale.setScalar(Math.max(R,0.01));r.position.y=0.212;r.visible=u>0&&u<1;r.material.opacity=0.75*Math.pow(1-cl(u),1.6)*ss(0,0.05,u);});
      for(const {p,x,z,y,an,i} of G){const v=(q,f=1)=>vaiven(t,i*3.3+q,f),e={pos:[x,z,y],yaw:-x*0.18+0.12*v(0),tronco:{lado:0.05*v(1)},cab:{lado:0.10*v(2),giro:0.14*v(3),incl:-0.16+0.05*v(4)},sonrisa:0.7,cejas:0.2,ojos:{cierra:parpadeo(t,i*2.9)},brazos:[{alza:0.12+0.06*v(5),abre:0.12,dobla:0.3},{alza:0.12+0.06*v(6),abre:0.12,dobla:0.3}]};
        /* toda la familia bosteza; de amigos la mayoría; de conocidos pocos; de extraños casi nadie (sin inventar porcentajes) */
        const cae=an===0||(an===1&&i%5!==4)||(an===2&&i%3===0)||(an===3&&i===G.length-5);if(cae)bostezoMini(e,bostezo(t,t0+0.10+an*0.42+0.09*(i%4),2.3),{brazos:an===0?1:0.4,fuerza:1});p.aplicar(e);}};}
  /* 8. los trastes sucios */
  {const m=nuevo('trastes',{key:[-1.5,2.5,2.7],fuerza:38,mira:[0,0.55,0]}),tr=crearTrastes();m.trastes=tr;const cu=M(new THREE.BoxGeometry(3.4,0.05,0.62),fis('#fff3da',{roughness:0.4,clearcoat:0.5}),[0,0.475,0.42]),fr=M(new THREE.BoxGeometry(3.4,0.46,0.56),fis('#43b9b4',{roughness:0.5,clearcoat:0.3}),[0,0.225,0.42]);tr.g.position.set(0.02,0.50,0.42);m.g.add(cu,fr,tr.g,piso('#ffe2b8',5));
    const az=lienzo(512,512,(x,W)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,W,W);const n=4,s=W/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){x.fillStyle=(i+j)%2?'#bfe9f5':'#ffffff';x.beginPath();x.roundRect(i*s+5,j*s+5,s-10,s-10,12);x.fill();if((i*3+j*5)%7===0){x.fillStyle='#ff9f8c';for(let k=0;k<4;k++){const a=k*TAU/4+0.78;x.beginPath();x.ellipse(i*s+s/2+Math.cos(a)*s*0.17,j*s+s/2+Math.sin(a)*s*0.17,s*0.13,s*0.08,a,0,7);x.fill();}x.fillStyle='#ffd23f';x.beginPath();x.arc(i*s+s/2,j*s+s/2,s*0.075,0,7);x.fill();}}});az.wrapS=az.wrapT=THREE.RepeatWrapping;az.repeat.set(5,3.6);const pa=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),new THREE.MeshStandardMaterial({map:az,roughness:0.35}));pa.position.set(0,1.8,-0.95);pa.receiveShadow=true;m.g.add(pa);
    const re=M(new THREE.BoxGeometry(2.2,0.045,0.22),fis('#c78a55',{roughness:0.5}),[0,1.42,-0.84]);m.g.add(re);for(const [x,c,s] of [[-0.85,'#ff6f61',1],[-0.58,'#ffc93c',0.8],[0.62,'#4aa8e8',0.9],[0.88,'#4cc29a',1.05]]){m.g.add(M(new THREE.CylinderGeometry(0.075*s,0.065*s,0.17*s,36),fis(c,{roughness:0.3,clearcoat:0.7}),[x,1.445+0.085*s,-0.84]),M(new THREE.CylinderGeometry(0.080*s,0.080*s,0.026,36),fis('#fff3da'),[x,1.445+0.18*s,-0.84]),M(new THREE.SphereGeometry(0.018,14,10),fis('#c78a55'),[x,1.445+0.205*s,-0.84]));}
    m.mueve=(t)=>tr.aplicar(t);}
  return {g,T};}
