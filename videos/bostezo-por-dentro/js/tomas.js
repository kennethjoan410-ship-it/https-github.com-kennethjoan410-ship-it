/* Las 24 tomas del episodio 4, en orden. Cada una dice qué se ve, dónde va la cámara y qué está enfocado. */
import * as THREE from 'three';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {bostezo,vaiven} from '../../../personajes/v2/movimiento.js';
import {A} from './actuaciones.js';
import {crearVentana,crearPulmones,crearReloj,conHueco} from './adentro.js';
import {crearTanque,crearBurbujas} from './aire.js';
import {bloque,fondo,rayos,fis,M,V3,TAU,lienzo} from './decorados.js';

export function crearTomas(K,{cortes:C}){const {s,cam,r,sala,chepe,lupe,canelo,mundos,vive,vivePerro,camara,dist,cabDe,mix3,lerp3,enfoca,ESC,anclas}=K,T=mundos.T;
  /* ---------- luces: las mismas para todo; cada mundo las apunta a su manera ---------- */
  const LS={key:[-1.35,2.35,2.75],fuerza:34,ap:0.60,mira:[0,0.62,0],lejos:7,amb:0.88,sol:2.2,cal:1.3};s.add(sala.key,sala.key.target,sala.sol,sala.sol.target,sala.cal,sala.cal.target,sala.amb);
  function luz(L){const k=sala.key;k.position.set(...L.key);k.target.position.set(...L.mira);k.target.updateMatrixWorld();k.intensity=L.fuerza;k.angle=L.ap;k.shadow.camera.far=L.lejos;k.shadow.camera.updateProjectionMatrix();sala.amb.intensity=L.amb;sala.sol.intensity=L.sol;sala.cal.intensity=L.cal;}
  function enSala(){sala.g.visible=true;luz(LS);chepe.root.visible=lupe.root.visible=canelo.root.visible=true;}
  function enMundo(k){sala.g.visible=false;T[k].g.visible=true;luz(T[k].luz);chepe.root.visible=lupe.root.visible=canelo.root.visible=false;return T[k];}

  /* ---------- objetos ---------- */
  const vent=crearVentana(),pul=crearPulmones();pul.g.scale.setScalar(0.40);pul.g.position.set(0,-0.004,-0.062);vent.g.add(pul.g);chepe.root.add(vent.g);const hueco=conHueco(chepe.ropa.L,cam),p0=V3(),n0=V3(),q0=V3(),d0=V3();
  /* ventanita en el pecho: k = tamaño (0 = no está), abre = puertecita, lleno/aire = pulmones */
  function ventana(k,abre,lleno,aire,t,caras){vent.g.visible=k>0.02;if(!vent.g.visible)return;chepe.T.piel(0,0.60,0,p0);chepe.T.normal(0,0.60,n0);vent.pegar(p0,n0,0.030);vent.g.scale.setScalar(1.14*k);vent.abre(abre);pul.aplicar({t,lleno,aire,...caras});chepe.root.updateMatrixWorld(true);K.luego=()=>{vent.g.getWorldPosition(q0);vent.g.getWorldDirection(d0);hueco(q0,d0,0.108*1.14*k*1.03);};}
  const reloj=crearReloj();reloj.g.scale.setScalar(0.74);const tan=crearTanque(),bur=crearBurbujas(26,{caja:[-0.10,0.42,0.40,1.25,0.35,0.75],radio:[0.012,0.040]});tan.g.position.set(0.225,0.165,0.46);tan.g.rotation.y=-0.22;tan.g.scale.setScalar(0.94);const caj=bloque(0.34,0.165,0.34,0.020,fis('#ffc93c',{roughness:0.5,clearcoat:0.4}));caj.position.set(0.225,0,0.46);caj.rotation.y=-0.18;for(const [x,c] of [[-0.09,'#ff6f61'],[0,'#4cc29a'],[0.09,'#4aa8e8']])caj.add(M(new THREE.SphereGeometry(0.026,20,14),fis(c,{roughness:0.35,clearcoat:0.6}),[x,0.082,0.164]));
  /* teléfono de juguete con el video mandado a la familia */
  const tel=new THREE.Group();{const g=new THREE.ExtrudeGeometry((()=>{const q=new THREE.Shape(),w=0.052,h=0.100,k=0.017;q.moveTo(-w+k,-h);q.lineTo(w-k,-h);q.quadraticCurveTo(w,-h,w,-h+k);q.lineTo(w,h-k);q.quadraticCurveTo(w,h,w-k,h);q.lineTo(-w+k,h);q.quadraticCurveTo(-w,h,-w,h-k);q.lineTo(-w,-h+k);q.quadraticCurveTo(-w,-h,-w+k,-h);return q;})(),{depth:0.010,bevelEnabled:true,bevelThickness:0.004,bevelSize:0.004,bevelSegments:4,curveSegments:14});tel.add(M(g,fis('#ff6f61',{roughness:0.35,clearcoat:0.7}),[0,0,-0.005]));
    const pa=new THREE.Mesh(new THREE.PlaneGeometry(0.094,0.186),new THREE.MeshBasicMaterial({map:lienzo(564,1116,(x,W,H)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(0,0,W,H,70);x.fill();x.save();x.beginPath();x.roundRect(0,0,W,H,70);x.clip();x.fillStyle='#e8f6ff';x.fillRect(0,0,W,H);x.fillStyle='#3f7fe0';x.fillRect(0,0,W,190);x.fillStyle='#ffd23f';x.beginPath();x.arc(95,105,52,0,7);x.fill();x.fillStyle='#fff';x.font='900 72px Marca, sans-serif';x.textBaseline='middle';x.fillText('FAMILIA',175,110);
        x.fillStyle='#c9e6ff';x.beginPath();x.roundRect(110,250,410,520,46);x.fill();x.fillStyle='#8fd8f7';x.beginPath();x.roundRect(140,280,350,400,30);x.fill();x.fillStyle='#ffcf4d';x.beginPath();x.arc(315,470,130,0,7);x.fill();x.strokeStyle='#5a2b0a';x.lineWidth=15;x.lineCap='round';for(const q of [-1,1]){x.beginPath();x.arc(315+q*52,440,22,0.2,Math.PI-0.2);x.stroke();}x.fillStyle='#6b1220';x.beginPath();x.ellipse(315,520,34,46,0,0,7);x.fill();x.fillStyle='#ff7d86';x.beginPath();x.ellipse(315,545,24,18,0,0,7);x.fill();x.fillStyle='#3f7fe0';x.font='800 46px Marca, sans-serif';x.fillText('¡No bosteces!',150,712);
        x.fillStyle='#fff';x.beginPath();x.roundRect(40,820,330,110,40);x.fill();x.fillStyle='#30435c';x.font='800 54px Marca, sans-serif';x.fillText('¡Aaaahh!',72,878);x.fillStyle='#c9e6ff';x.beginPath();x.roundRect(200,960,320,100,40);x.fill();x.fillStyle='#30435c';x.fillText('jajaja',262,1012);x.restore();}),toneMapped:false,alphaTest:0.5}));pa.position.z=0.0096;tel.add(pa);}
  const plato=new THREE.Group();plato.add(M(new THREE.LatheGeometry(new THREE.SplineCurve([[0.001,0],[0.060,0],[0.075,0.006],[0.128,0.026],[0.140,0.032],[0.138,0.037],[0.124,0.034],[0.078,0.014],[0.001,0.010]].map(p=>new THREE.Vector2(...p))).getPoints(48),64),fis('#ffc93c',{roughness:0.25,clearcoat:0.8}),null,[Math.PI/2,0,0]));{const e=fis('#ffffff',{roughness:0.55,clearcoat:0.4});for(let i=0;i<11;i++){const a=2.2+i*0.33,R=0.112+0.016*Math.sin(i*3);plato.add(M(new THREE.SphereGeometry(0.012+0.012*Math.abs(Math.sin(i*2.7)),16,12),e,[Math.cos(a)*R,Math.sin(a)*R,0.034]));}}
  /* espuma en la nariz y en la gorra */
  const espu=new THREE.Group();{const e=fis('#ffffff',{roughness:0.55,clearcoat:0.4});for(const [x,y,z,k] of [[0.030,-0.004,0.205,0.018],[0.052,-0.012,0.195,0.014],[0.040,0.014,0.200,0.012],[-0.105,0.180,0.165,0.026],[-0.076,0.195,0.165,0.020],[-0.128,0.166,0.150,0.018],[-0.092,0.162,0.182,0.015]])espu.add(M(new THREE.SphereGeometry(k,20,14),e,[x,y,z]));chepe.cara.g.add(espu);}
  s.add(reloj.g,tan.g,caj,bur,tel,plato);const cosas=[vent.g,reloj.g,tan.g,caj,bur,tel,plato,espu];

  /* pone un objeto en la mano: ejes de la mano = dedos hacia -y, palma hacia +z */
  const mm=new THREE.Matrix4(),X=V3(),Y=V3(),Z=V3(),PO=V3(),QQ=new THREE.Quaternion(),Q2=new THREE.Quaternion(),EU=new THREE.Euler();
  function ejes(P,l){mm.multiplyMatrices(P.root.matrixWorld,P.mano[l].g.matrix);PO.setFromMatrixPosition(mm);Y.setFromMatrixColumn(mm,1).normalize();Z.setFromMatrixColumn(mm,2).normalize();X.crossVectors(Y,Z);return PO;}
  function enMano(P,l,o,p,e=[0,0,0]){ejes(P,l);o.position.copy(PO).addScaledVector(X,p[0]).addScaledVector(Y,p[1]).addScaledVector(Z,p[2]);mm.makeBasis(X,Y,Z);QQ.setFromRotationMatrix(mm);o.quaternion.copy(QQ).multiply(Q2.setFromEuler(EU.set(...e)));}
  /* la tele: un cuadro aparte donde sale Don Chepe bostezando */
  const rt=new THREE.WebGLRenderTarget(Math.max(2,Math.round(880*ESC)),Math.max(2,Math.round(694*ESC)),{type:THREE.HalfFloatType,samples:4}),camTV=new THREE.PerspectiveCamera(30,1.04/0.82,0.05,20),fTV=fondo(rayos('#ffcf6b','#ffe0a0',0.5,0.5,16),{ancho:4.4,alto:3.5,z:-1.1,y:0.95});s.add(fTV);cosas.push(fTV);{const p=new THREE.Mesh(new THREE.PlaneGeometry(1.04,0.82),new THREE.MeshBasicMaterial({map:rt.texture,toneMapped:false}));p.position.z=-0.012;T.tele.tele.add(p);}
  function pintaTele(t){sala.g.visible=false;luz(LS);chepe.root.visible=true;lupe.root.visible=canelo.root.visible=false;fTV.visible=true;vive(chepe,A.chepeTV,t,{parp:false});camTV.position.set(0.02*Math.sin(t*1.3),0.98,1.72);camTV.lookAt(0,0.930+0.01*Math.sin(t*2),0);camTV.updateMatrixWorld(true);r.setRenderTarget(rt);r.clear();r.render(s,camTV);r.setRenderTarget(null);fTV.visible=false;}

  const FELIZ={sonrisa:0.9,ojos:{sonrie:1}},SOPLA={sonrisa:0.1,boca:0.30,trompa:0.4,ojos:{abre:0.3}},LLENO={sonrisa:0.8,cachetes:1,ojos:{sonrie:1}};
  const L=[
  /* 1. el reto */
  [0,t=>{enSala();const k=ss(0,3.3,t);camara(mix3([0.03,0.92,2.98],[0.05,0.94,2.72],k),mix3([0.03,0.775,0],[0.05,0.80,0],k),34,t,{sem:1});vive(lupe,A.lupeA,t,{mira:cam.position});vive(chepe,A.chepeA,t,{});vivePerro(A.canelo,t);enfoca(dist(cabDe(lupe))-0.13,30);}],
  /* 2. Don Chepe se confía… y bosteza */
  [C.b,t=>{enSala();const k=ss(C.b,6.4,t);camara(mix3([-0.20,0.86,1.66],[-0.23,0.80,1.34],k),mix3([-0.24,0.745,-0.6],[-0.285,0.775,-0.6],k),35,t,{sem:2});vive(chepe,A.chepeB,t,{mira:lerp3(cabDe(lupe),cam.position,0.4),wm:1});vive(lupe,A.lupeB,t,{});vivePerro(A.canelo,t,{donde:[-0.62,0.02],yaw:0.5});enfoca(dist(cabDe(chepe))-0.14,32);}],
  /* 3. "¡Don Chepe!" */
  [C.c,t=>{enSala();const k=ss(C.c,C.d,t);camara(mix3([0.03,0.93,2.30],[0.01,0.95,2.50],k),mix3([0.03,0.81,0],[0.02,0.81,0],k),35,t,{sem:3});vive(lupe,A.lupeC,t,{mira:t<8.40?cabDe(chepe):cam.position,wm:t<8.40?0.55:1,extra:[8.38]});vive(chepe,A.chepeB,t,{mira:cabDe(lupe)});vivePerro(A.canelo,t);enfoca(dist(cabDe(lupe))-0.12,28);}],
  /* 4. "¡Ya perdió!" */
  [C.d,t=>{enSala();const k=ss(C.d,C.e,t);camara(mix3([-0.02,0.80,1.62],[-0.06,0.79,1.46],k),mix3([-0.19,0.640,-0.5],[-0.20,0.650,-0.5],k),38,t,{sem:4});vive(chepe,A.chepeC,t,{mira:t<9.05?V3(0.6,0.9,0.7):cam.position,toque:p=>{const u=Math.sin(t*24)*(t<9.45?1:0.35);p.manoD.cabeza.p[1]+=0.013*u;p.manoD.cabeza.p[2]+=0.008*u;p.cab.lado+=0.012*u;}});lupe.root.visible=false;vivePerro(A.canelo,t,{donde:[0.075,-0.20],yaw:-0.42,mira:cabDe(chepe),feliz:0.4});enfoca(dist(cabDe(chepe))-0.13,24);}],
  /* 5. nivel 1: la tele */
  [C.e,t=>{pintaTele(t);const m=enMundo('tele'),k=ss(C.e,C.f+0.3,t);m.mueve(t);camara(mix3([0,1.16,4.85],[0.03,1.12,4.10],k),mix3([0.08,0.88,-0.4],[0.06,0.93,-0.4],k),32,t,{sem:5,mano:0.7});enfoca(dist(V3(0,0.98,-0.55)),10);}],
  /* 6. el público */
  [C.f,t=>{const m=enMundo('publico'),k=ss(C.f,C.g+0.2,t);m.publico.aplicar(t,{t0:12.05,paso:0.115,dura:2.5});camara(mix3([0.05,2.08,7.45],[-0.10,2.06,6.95],k),mix3([-0.03,1.42,-0.9],[-0.05,1.39,-0.9],k),34,t,{sem:6,mano:0.8});enfoca(dist(V3(0,0.9,-0.7)),9);}],
  /* 7. "¡Vamos a verlo por dentro!" */
  [C.g,t=>{enSala();const k=ss(C.g,C.h,t);camara(mix3([0.06,0.93,2.72],[0.02,0.89,2.42],k),mix3([0.0,0.760,0.4],[0,0.745,0.4],k),34,t,{sem:7});vive(chepe,A.chepeD,t,{mira:cam.position});lupe.root.visible=false;vivePerro(A.canelo,t,{donde:[-0.40,0.10],yaw:0.45,mira:cabDe(chepe)});
      const u=t-15.02,e=u<0?0:1-Math.exp(-u*7.5)*Math.cos(u*15);ventana(Math.max(e,0),ss(15.44,15.78,t)+0.10*Math.exp(-Math.max(t-15.74,0)*6)*Math.sin(Math.max(t-15.74,0)*18),0.15+0.1*Math.sin(t*3),null,t,{izq:FELIZ,der:FELIZ});enfoca(dist(cabDe(chepe))-0.13,20);}],
  /* 8. la quijada se abre */
  [C.h,t=>{enSala();const k=ss(C.h,C.i,t);camara(mix3([0.86,0.93,1.92],[0.70,0.90,1.78],k),mix3([0.045,0.835,0.42],[0.040,0.828,0.42],k),33,t,{sem:8});vive(chepe,A.chepeD,t,{mira:cam.position});lupe.root.visible=false;canelo.root.visible=false;ventana(1,1,0.15,null,t,{izq:SOPLA,der:SOPLA});const c=cabDe(chepe);chepe.cara.g.localToWorld(c.set(0.0,-0.186-0.030*bostezo(t,16.02,3.1).boca,0.075));anclas.quijada=K.punto(c);enfoca(dist(cabDe(chepe))-0.13,20);}],
  /* 9. los pulmones se llenan */
  [C.i,t=>{enSala();const k=ss(C.i,C.j,t),ll=ss(17.55,18.62,t);vive(chepe,A.chepeD,t,{mira:cam.position});chepe.root.updateMatrixWorld(true);camara(mix3([0.20,0.70,1.29],[0.08,0.66,1.15],k),mix3([0.0,0.612,0.55],[0,0.606,0.55],k),34,t,{sem:9,mano:0.7});lupe.root.visible=false;canelo.root.visible=false;const cu=ll<0.55?SOPLA:LLENO;ventana(1,1,ll,(t-17.42)*1.15,t,{izq:cu,der:cu,cor:{sonrisa:0.9,ojos:{abre:0.3}}});enfoca(dist(V3(0,0.62,0.55)),14);}],
  /* 10. dura unos seis segundos */
  [C.j,t=>{enSala();const k=ss(C.j,C.k,t);camara(mix3([0.03,0.93,3.02],[0.05,0.93,2.82],k),mix3([0.010,0.755,0.25],[0.020,0.755,0.25],k),35,t,{sem:10});vive(chepe,A.chepeE,t,{});vive(lupe,A.lupeD,t,{mira:cam.position});canelo.root.visible=false;ventana(1,1,0.9+0.1*Math.sin(t*5),(t-17.42)*1.15,t,{izq:LLENO,der:LLENO});
      reloj.g.visible=true;const a=ejes(lupe,'I').clone(),b=ejes(lupe,'D').clone();reloj.g.position.copy(a.add(b).multiplyScalar(0.5));reloj.g.position.y+=0.020;reloj.g.position.z+=0.035;reloj.g.rotation.set(-0.10,-0.10+lupe.root.rotation.y*0.5,0.05*Math.sin(t*3));reloj.poner(6*ss(18.74,20.05,t));enfoca(dist(cabDe(lupe))-0.12,22);}],
  /* 11. ¿será porque falta oxígeno? */
  [C.k,t=>{enSala();const k=ss(C.k,C.l,t);camara(mix3([0.09,0.80,3.32],[0.05,0.81,3.14],k),mix3([0.050,0.622,0.4],[0.050,0.625,0.4],k),36,t,{sem:11});vive(lupe,A.lupeE,t,{mira:t<20.98?V3(-0.5,1.9,1.6):t<21.42?V3(0.225,0.62,0.46):cam.position});chepe.root.visible=false;canelo.root.visible=false;tan.g.visible=bur.visible=caj.visible=true;const sal=0.012*Math.abs(Math.sin(t*6.2));tan.g.position.y=0.165+sal;tan.g.rotation.z=0.03*Math.sin(t*3.1);tan.cara.aplicar({sonrisa:0.9,boca:0.12,cachetes:0.3,ojos:{sonrie:t>21.3?1:0,cierra:0},mira:[-0.25,0.10]});tan.g.updateMatrixWorld(true);const v=tan.boquilla(V3());bur.userData.poner(t,{origen:[v.x,v.y,v.z]});enfoca(dist(cabDe(lupe))-0.12,24);}],
  /* 12. "¡No!" */
  [C.l,t=>{enSala();const k=ss(C.l,C.m,t);camara(mix3([-0.05,0.97,2.62],[-0.04,0.96,2.42],k),mix3([-0.045,0.830,0.46],[-0.04,0.835,0.46],k),34,t,{sem:12});vive(chepe,A.chepeF,t,{mira:cam.position});lupe.root.visible=canelo.root.visible=false;enfoca(dist(cabDe(chepe))-0.13,24);}],
  /* 13. respirando oxígeno puro bostezaron igual */
  [C.m,t=>{const m=enMundo('domo'),k=ss(C.m,C.n,t);m.mueve(t,{t0:23.95});camara(mix3([0.25,1.30,5.60],[-0.08,1.24,4.95],k),mix3([0,0.93,0],[0,0.90,0],k),32,t,{sem:13,mano:0.8});enfoca(dist(V3(0,0.6,0.2)),12);}],
  /* 14. una teoría: refresca el cerebro */
  [C.n,t=>{const m=enMundo('cerebro'),k=ss(C.n,C.o,t);m.mueve(t,{t0:25.80,t1:27.02});camara(mix3([0.16,0.86,3.62],[0.05,0.82,3.34],k),mix3([0.075,0.755,0],[0.075,0.745,0],k),32,t,{sem:14,mano:0.8});enfoca(dist(V3(-0.17,0.5,0.15)),10);}],
  /* 15. nivel 2: Canelo */
  [C.o,t=>{enSala();const k=ss(C.o,29.3,t),k2=ss(29.45,30.30,t),k3=ss(30.2,C.p,t);camara(mix3(mix3(mix3([-0.46,0.98,1.12],[-0.41,0.92,0.98],k),[-0.42,0.58,1.46],k2),[-0.40,0.57,1.38],k3),mix3(mix3([-0.334,0.415,0.16],[-0.338,0.412,0.16],k),[-0.322,0.560,0.16],k2),lerp(36,38,k2),t,{sem:15});vive(chepe,A.chepeB,t,{mira:cabDe(canelo),wm:0.8});lupe.root.visible=false;vivePerro(A.canelo,t,{feliz:t<29.7?1:0.35,pelo:1,mira:t<28.5||t>29.05?cam.position:null});enfoca(dist(cabDe(canelo))-0.09,11);}],
  /* 16. veintiuno de veintinueve */
  [C.p,t=>{const m=enMundo('perros'),k=ss(C.p,C.q,t);m.mueve(t,{t0:31.45,paso:0.078,dura:2.3});camara(mix3([0.15,2.18,7.2],[-0.05,2.08,6.6],k),mix3([0,1.10,0],[0,1.06,0],k),33,t,{sem:16,mano:0.8});enfoca(dist(V3(0,0.75,0.2)),9);}],
  /* 17. nivel 3: mamá y el bebé */
  [C.q,t=>{const m=enMundo('mama'),k=ss(C.q,C.r,t),u=t-35.68,e=u<0?0:1-Math.exp(-u*8)*Math.cos(u*15);m.mueve(t,{abre:Math.max(e,0)});camara(mix3([0.06,0.66,2.92],[0.02,0.60,2.62],k),mix3([0,0.480,0],[0,0.465,0],k),33,t,{sem:17,mano:0.8});K.luego=m.antes;enfoca(dist(V3(0,0.45,0.18)),14);}],
  /* 18. bostezan desde la panza */
  [C.r,t=>{const m=enMundo('mama'),k=ss(C.r,C.s,t);m.mueve(t,{t0:36.98,abre:1});camara(mix3([0.05,0.31,1.20],[0.0,0.285,1.05],k),mix3([0,0.232,0.2],[0,0.232,0.2],k),32,t,{sem:18,mano:0.7});K.luego=m.antes;enfoca(dist(V3(0,0.32,0.20)),12);}],
  /* 19. taparse la boca */
  [C.s,t=>{enSala();const k=ss(C.s,C.t,t),k2=ss(40.9,41.5,t);camara(mix3(mix3([-0.20,0.86,1.66],[-0.18,0.84,1.52],k),[-0.12,0.82,1.42],k2),mix3([-0.215,0.735,-0.6],[-0.165,0.715,-0.6],k2),36,t,{sem:19});vive(chepe,A.chepeH,t,{mira:t<41.05?cam.position:cabDe(canelo)});lupe.root.visible=false;vivePerro(A.caneloB,t,{donde:[0.055,-0.60,0.232],yaw:0.12,mira:t<40.9?cabDe(chepe):null,feliz:0.5,pelo:1});enfoca(dist(cabDe(chepe))-0.14,24);}],
  /* 20. jefe final: tu familia */
  [C.t,t=>{const m=enMundo('familia'),k=ss(C.t,C.u,t);m.mueve(t,{letras:0});camara(mix3([-0.10,2.45,3.30],[0.06,2.22,2.88],k),mix3([0,0.32,0.06],[0,0.33,0.04],k),34,t,{sem:20,mano:0.8});enfoca(dist(V3(0,0.4,0.1)),16);}],
  /* 21. entre más cercano, más se pega */
  [C.u,t=>{const m=enMundo('familia'),k=ss(C.u,C.v,t);m.mueve(t,{t0:44.95});camara(mix3([0,4.0,4.5],[0,4.5,5.05],k),mix3([0,0.06,0.10],[0,0.02,0.10],k),36,t,{sem:21,mano:0.7});enfoca(dist(V3(0,0.2,0.1)),8);}],
  /* 22. Lupe aguanta… y pierde */
  [C.v,t=>{enSala();const k=ss(C.v,49.4,t),k2=ss(49.55,50.1,t),te=ss(48.4,49.4,t)*(1-ss(49.5,49.65,t));camara(mix3(mix3([0.05,0.95,1.92],[0.03,0.90,1.40],k),[0.03,0.93,2.12],k2),mix3(mix3([0.02,0.840,0.46],[0.02,0.850,0.46],k),[0.02,0.850,0.46],k2),34,t,{sem:22,mano:1+1.2*te});vive(lupe,A.lupeF,t,{mira:cam.position,toque:p=>{const q=te*Math.sin(t*47),w=te*Math.sin(t*39+1);p.cab.lado+=0.022*q;p.cab.giro+=0.018*w;p.manoI.p[1]+=0.035*w;p.manoD.p[1]+=0.035*q;p.cara.inflar=(p.cara.inflar||0)*(1+0.10*q);p.cad.x+=0.003*q;}});chepe.root.visible=false;vivePerro(A.canelo,20,{donde:[-0.46,-0.02],yaw:0.7});enfoca(dist(cabDe(lupe))-0.12,24);}],
  /* 23. ¿y usted cuántos lleva? */
  [C.w,t=>{enSala();const k=ss(C.w,53.6,t),k2=ss(53.62,54.1,t);camara(mix3(mix3([-0.05,0.95,2.35],[-0.02,0.94,2.20],k),[0.05,0.93,2.08],k2),mix3([0.0,0.800,0.45],[0.055,0.805,0.45],k2),34,t,{sem:23});vive(lupe,A.lupeG,t,{parp:false});vive(chepe,A.chepeI,t,{mira:cam.position});vivePerro(A.canelo,20,{donde:[-0.40,-0.15],yaw:0.6});tel.visible=t>53.60;if(tel.visible)enMano(chepe,'I',tel,[0.004,-0.070,0.034],[0,0,Math.PI]);enfoca(dist(cabDe(chepe))-0.13,26);}],
  /* 24. ¡lava los trastes! */
  [C.x,t=>{const m=enMundo('trastes');chepe.root.visible=true;m.mueve(t);const k=ss(C.x,56.2,t),k2=ss(56.25,57.05,t);vive(chepe,A.chepeJ,t,{mira:t>57.25&&t<57.75?V3(0.35,1.0,0.5):cam.position});espu.visible=true;plato.visible=true;enMano(chepe,'I',plato,[0,-0.085,0.030],[0.1,0,0]);camara(mix3(mix3([0.02,0.98,1.52],[0.0,0.96,1.40],k),[0.02,1.03,2.75],k2),mix3([-0.01,0.90,0],[0.01,0.765,0],k2),36,t,{sem:24});enfoca(dist(cabDe(chepe))-0.13,18);}]];
  function toma(t){for(const c of cosas)c.visible=false;for(const k in T)T[k].g.visible=false;hueco(p0,n0,0);K.luego=null;let q=L[0];for(const c of L)if(t>=c[0])q=c;q[1](t);}
  return {toma,L};}
