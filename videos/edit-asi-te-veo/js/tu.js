/* "Tú": el maniquí sin cara, con gorra roja y celular, y lo que lleva por dentro (foco, engranes, motor y cables).
   No tiene rasgos a propósito: el edit habla de cómo es, no de cómo se ve. */
import * as THREE from 'three';
import {crearPersonaje} from '../../../personajes/v2/personaje.js';
import {gorra} from '../../../personajes/v2/gorra.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {malla,elipsoide,smin,smax,caja,capsula,rayo,cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {geoDe} from '../../../personajes/v2/materiales.js';
const V3=(...a)=>new THREE.Vector3(...a),PI=Math.PI;
const mat=(c,r=0.5,m=0,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
export const engrane=(r,n,l,m,{hoyo=0.32,diente=0.84,rayos=0}={})=>{const e=new THREE.Shape();for(let i=0;i<n*4;i++){const a=(i-0.5)/(n*4)*PI*2,q=(i%4===0||i%4===1)?r:r*diente;e[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}const h=new THREE.Path();h.absarc(0,0,r*hoyo*0.6,0,7,false);e.holes.push(h);
  for(let i=0;i<rayos;i++){const a=i/rayos*PI*2,w=PI/rayos*0.62,q=new THREE.Path();q.absarc(0,0,r*0.68,a-w,a+w,false);q.absarc(0,0,r*0.36,a+w*0.8,a-w*0.8,true);q.closePath();e.holes.push(q);}const g=new THREE.ExtrudeGeometry(e,{depth:l,bevelEnabled:false,curveSegments:24});g.translate(0,0,-l/2);return new THREE.Mesh(g,m);};
/* ---------- cabeza lisa ---------- */
const CR=(x,y,z)=>smin(elipsoide(x,y,z,0,0.030,-0.004,0.186,0.176,0.184),elipsoide(x,y,z,0,-0.072,0.018,0.138,0.126,0.140),0.11);
function parche(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),C=S/2;x.fillStyle='#f3e6c8';x.beginPath();x.arc(C,C,C,0,7);x.fill();x.lineWidth=20;x.strokeStyle='#8d1f16';x.beginPath();x.arc(C,C,C-22,0,7);x.stroke();x.setLineDash([16,12]);x.lineWidth=5;x.strokeStyle='#fff3d6';x.stroke();x.setLineDash([]);
  x.fillStyle='#2a2a2e';x.font='900 250px Marca, Anton, Impact, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('TÚ',C,C+14);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
function cabeza(){const g=new THREE.Group(),mp=mat(0xd6d0c6,0.52,0,{clearcoat:0.35,clearcoatRoughness:0.45});const m=new THREE.Mesh(geoDe(malla(CR,[-0.21,-0.22,-0.21],[0.21,0.23,0.21],0.0070)),mp);m.castShadow=m.receiveShadow=true;g.add(m);
  const go=gorra();go.g.traverse(o=>{if(o.isMesh&&o.material.map&&o.material.map.image.width===512){o.material.map=parche();o.material.needsUpdate=true;}});const cap=new THREE.Group();cap.add(go.g);go.g.scale.setScalar(1.03);cap.position.set(0,-0.004,0);g.add(cap);
  /* líneas de construcción sobre la cara lisa: solo en el dibujo */
  const guia=new THREE.Group(),mg=mat(0x222222);g.add(guia);const pt=(x,y)=>{const t=rayo(CR,x,y,0.4,0,0,-1,0.8);return V3(x,y,0.4-t+0.0012);};const P=[],Q=[];for(let i=0;i<=30;i++)P.push(pt(0,lerp(0.095,-0.176,i/30)));for(let i=0;i<=40;i++){const a=lerp(-1.32,1.32,i/40),x=Math.sin(a)*0.186;const t=rayo(CR,x*2.2,-0.020,Math.cos(a)*0.186*2.2,-Math.sin(a),0,-Math.cos(a),0.6);const d=0.186*2.2-t;Q.push(V3(Math.sin(a)*(d+0.0012),-0.020,Math.cos(a)*(d+0.0012)));}
  for(const L of [P,Q])guia.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),80,0.0013,6),mg));guia.visible=false;
  /* un "?" rojo y una sonrisa de plumón: se dibujan pegados a la cara */
  const mSig=mat(0xb3241d,0.45),mSon=mat(0x26262a,0.5),signo=new THREE.Group(),sonrisa=new THREE.Group();g.add(signo,sonrisa);const pega=(x,y,o=0.0035)=>{const t=rayo(CR,x,y,0.4,0,0,-1,0.8);return V3(x,y,0.4-t+o);};
  const linea=(P,r,m,p)=>{const L=P.map(q=>pega(q[0],q[1]));const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),90,r,10),m);p.add(o);for(const k of [L[0],L[L.length-1]]){const b=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);b.position.copy(k);p.add(b);}return o;};
  {const Q=[];for(let i=0;i<=16;i++){const a=lerp(PI*1.04,-PI*0.30,i/16);Q.push([Math.cos(a)*0.046,0.020+Math.sin(a)*0.046]);}Q.push([0.007,-0.040],[0.001,-0.062]);linea(Q,0.0095,mSig,signo);const b=new THREE.Mesh(new THREE.SphereGeometry(0.0120,20,14),mSig);b.position.copy(pega(0.001,-0.098));signo.add(b);}
  {for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),mSon);e.scale.set(0.0125,0.0205,0.0055);e.position.copy(pega(s*0.058,0.012,0.0005));e.rotation.y=s*0.32;sonrisa.add(e);}const Q=[];for(let i=0;i<=14;i++){const a=lerp(PI*1.10,PI*1.90,i/14);Q.push([Math.cos(a)*0.052,-0.030+Math.sin(a)*0.040]);}linea(Q,0.0062,mSon,sonrisa);}
  signo.visible=false;sonrisa.visible=false;
  return {g,cap,m,guia,signo,sonrisa,mSig,mSon,gorra:go,pielLisa:mp,D:{piel:{id:'mani',piel:[0.66,0.62,0.56],osc:[0.50,0.46,0.41],rojo:[0.66,0.62,0.56],claro:[0.72,0.68,0.62]},ojo:{x:0.07,y:-0.02,z:0.17}},aplicar(){},matrices(){}};}
/* ---------- por dentro ---------- */
function foco(){const g=new THREE.Group(),V=mat(0xffffff,0.05),M=mat(0xb9bcc2,0.35,1),lat=(p,m,s=48)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),s),m);g.add(o);return o;};
  const p=[];for(let i=0;i<=26;i++){const a=lerp(0,2.36,i/26);p.push([Math.sin(a)*0.062,0.040+Math.cos(a)*0.062]);}p.push([0.0330,-0.016],[0.0250,-0.034],[0.0235,-0.046]);const vidrio=lat(p,V);
  const r=[[0.0,-0.046],[0.0250,-0.046]];for(let i=0;i<4;i++){const y=-0.051-i*0.0115;r.push([0.0262,y],[0.0232,y-0.006]);}r.push([0.0190,-0.100],[0.0090,-0.108],[0,-0.109]);lat(r,M);
  const F=[];for(let i=0;i<=8;i++)F.push(V3(lerp(-0.024,0.024,i/8),0.034+(i%2?0.013:-0.006),0));const hilo=mat(0x222222,0.4),t=(P,q)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'catmullrom',0.2),70,q,7),hilo);g.add(o);return o;};t(F,0.0022);t([V3(-0.024,0.028,0),V3(-0.016,0,0),V3(-0.009,-0.044,0)],0.0017);t([V3(0.024,0.028,0),V3(0.016,0,0),V3(0.009,-0.044,0)],0.0017);return {g,vidrio};}
function motor(){/* de frente, con los cilindros abiertos para ver los pistones; mide 0.25 x 0.26 */
  const g=new THREE.Group(),A=mat(0xaeb2b8,0.42,1),B=mat(0x83878e,0.5,1),O=mat(0xd9a13b,0.32,1),R=mat(0xb3241d,0.42,0.2),N=mat(0x1c1d20,0.7);const mv=[],add=(ge,m,x=0,y=0,z=0,p=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  const rr=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,PI/2,PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,PI,PI*1.5);return s;};
  /* cárter con ventana */
  const ca=rr(0.098,0.050,0.020),ve=rr(0.080,0.036,0.014);ca.holes.push(new THREE.Path(ve.getPoints(20)));const cg=new THREE.ExtrudeGeometry(ca,{depth:0.094,bevelEnabled:true,bevelSize:0.003,bevelThickness:0.003,bevelSegments:2,curveSegments:10});cg.translate(0,-0.082,-0.047);add(cg,A);add(new THREE.BoxGeometry(0.17,0.082,0.004),B,0,-0.082,-0.040);
  for(const s of [-1,1])for(const e of [-1,1])add(new THREE.CylinderGeometry(0.0055,0.0055,0.006,6).rotateX(PI/2),N,s*0.089,-0.082+e*0.040,0.052);
  add(new THREE.BoxGeometry(0.120,0.018,0.080),B,0,-0.139,0);/* cárter de aceite */
  const y0=-0.082,cr=0.021,lb=0.070,X=[-0.047,0.047];X.forEach((x,i)=>{const f=i*PI;/* cilindro abierto al frente y aletas */
    const half=(r0,r1,h,y,m)=>{const s=new THREE.Shape();s.absarc(0,0,r1,-0.18,PI+0.18,false);s.absarc(0,0,r0,PI+0.18,-0.18,true);const q=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:28});q.rotateX(-PI/2);return add(q,m,x,y,0);};
    half(0.0345,0.0385,0.098,-0.032,A);for(let k=0;k<6;k++)half(0.0385,0.0465,0.0042,-0.024+k*0.0145,B);
    const pi=new THREE.Group();g.add(pi);pi.position.x=x;add(new THREE.CylinderGeometry(0.0335,0.0335,0.0115,40),A,0,0.0110,0,pi);add(new THREE.CylinderGeometry(0.0312,0.0312,0.0030,40),N,0,0.0038,0,pi);add(new THREE.CylinderGeometry(0.0335,0.0335,0.0190,40),A,0,-0.0072,0,pi);add(new THREE.CylinderGeometry(0.0062,0.0062,0.0700,20).rotateX(PI/2),O,0,-0.0072,0,pi);
    const bs=new THREE.Shape();bs.absarc(0,-lb/2,0.0125,PI*0.80,PI*2.20,false);bs.absarc(0,lb/2,0.0098,-PI*0.18,PI*1.18,false);bs.closePath();for(const [yy,q] of [[-lb/2,0.0068],[lb/2,0.0060]]){const h=new THREE.Path();h.absarc(0,yy,q,0,7,false);bs.holes.push(h);}const bi=add(new THREE.ExtrudeGeometry(bs,{depth:0.010,bevelEnabled:false,curveSegments:16}).translate(0,0,-0.005),O,x);
    const mu=new THREE.Group();mu.position.set(x,y0,0);g.add(mu);const cs=new THREE.Shape();cs.absarc(0,-0.004,0.0300,PI*1.02,PI*1.98,false);cs.lineTo(0.010,cr+0.006);cs.absarc(0,cr,0.0105,0,PI,false);cs.closePath();add(new THREE.ExtrudeGeometry(cs,{depth:0.008,bevelEnabled:false,curveSegments:20}),B,0,0,-0.018,mu);add(new THREE.CylinderGeometry(0.0066,0.0066,0.034,18).rotateX(PI/2),O,0,cr,-0.002,mu);
    /* bujía */
    const bu=new THREE.Group();bu.position.set(x,0.098,0);g.add(bu);add(new THREE.CylinderGeometry(0.0105,0.0105,0.010,6),B,0,0,0,bu);add(new THREE.CylinderGeometry(0.0062,0.0074,0.020,18),mat(0xf4f1ea,0.3),0,0.015,0,bu);add(new THREE.CylinderGeometry(0.0036,0.0036,0.008,14),O,0,0.029,0,bu);
    mv.push(a=>{const q=a+f,sy=Math.cos(q)*cr,sx=Math.sin(q)*cr,py=Math.sqrt(lb*lb-sx*sx)+sy;mu.rotation.z=-q;pi.position.y=y0+py+0.0072;bi.position.set(x+sx/2,y0+(sy+py)/2,0);bi.rotation.z=Math.atan2(sx,py-sy);});});
  add(new THREE.CylinderGeometry(0.0075,0.0075,0.10,18).rotateX(PI/2),O,0,y0,-0.004);
  const cul=rr(0.100,0.012,0.006),cg2=new THREE.ExtrudeGeometry(cul,{depth:0.082,bevelEnabled:true,bevelSize:0.002,bevelThickness:0.002,bevelSegments:2,curveSegments:8});cg2.translate(0,0.080,-0.041);add(cg2,R);
  /* escape y admisión */
  const tubo=(P,r,m)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V3(...p))),44,r,14),m);for(const [y,k] of [[0.060,0],[0.036,1]])tubo([[-0.088,y,0.010],[-0.116,y-0.002,0.012],[-0.132-k*0.004,y-0.034,0.010],[-0.130,-0.030-k*0.012,0.004],[-0.128,-0.100,0]],0.0085,k?B:A);
  /* polea, banda y engrane del costado */
  const e1=engrane(0.050,18,0.014,O,{rayos:5}),e2=engrane(0.030,11,0.014,B),e3=engrane(0.022,8,0.014,O);e1.position.set(0.140,-0.062,0.020);e2.position.set(0.1185,0.0130,0.020);e3.position.set(0.1500,0.0480,0.020);g.add(e1,e2,e3);mv.push(a=>{e1.rotation.z=-a*0.5;e2.rotation.z=a*0.5*18/11+0.10;e3.rotation.z=-a*0.5*18/8+0.2;});
  return {g,mover:a=>{for(const f of mv)f(a);}};}
/* ---------- celular ---------- */
export function crearCelular({tam=1}={}){const g=new THREE.Group(),w=0.054,h=0.112,r=0.013,d=0.0095,M=mat(0x17181b,0.25,0.4,{clearcoat:1}),V=mat(0x08090b,0.05,0,{clearcoat:1});
  const rr=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,PI/2,PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,PI,PI*1.5);return s;};
  const c=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(w-0.002,h-0.002,r-0.001),{depth:d-0.004,bevelEnabled:true,bevelSize:0.002,bevelThickness:0.002,bevelSegments:4,curveSegments:16}).translate(0,0,-d/2+0.002),M);c.castShadow=true;g.add(c);
  const p=new THREE.Mesh(new THREE.ShapeGeometry(rr(w-0.0045,h-0.0045,r-0.0025),16),V);p.position.z=d/2+0.0004;g.add(p);
  for(const [y,l] of [[0.040,0.016],[0.012,0.010]]){const b=new THREE.Mesh(new THREE.BoxGeometry(0.0022,l,0.0036),M);b.position.set(w+0.0006,y,0);g.add(b);}
  const cb=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(0.017,0.024,0.006),{depth:0.003,bevelEnabled:false}),M);cb.position.set(-0.028,0.078,-d/2-0.003);g.add(cb);for(const y of [0.011,-0.010]){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.0082,0.0082,0.003,28).rotateX(PI/2),V);l.position.set(-0.028,0.078+y,-d/2-0.004);g.add(l);}
  const q=new THREE.Group();q.add(g);g.scale.setScalar(tam);const E=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>V3(a*(w-0.0045),b*(h-0.0045),d/2+0.0004));
  return {root:q,g,pantalla:p,esquinas:()=>E.map(v=>g.localToWorld(v.clone())),MV:V,MC:M};}
/* ---------- todo junto ---------- */
export function crearTu(){const ca=cabeza(),P=crearPersonaje('lupe',{cara:()=>ca});P.quien='tu';
  const C={'2c9a5f':0x3a3d45,'23814e':0x2f3239,'3d5880':0x2a2c33,'7f98b8':0x44474f,'9fe0b8':0x8a8f99,'ff7a5c':0xe9e6df,'ffc22e':0xb3241d},vis=new Set();P.root.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||vis.has(o.material))return;const h=o.material.color?.getHexString();vis.add(o.material);if(C[h]!==undefined){o.material.color.setHex(C[h]);if(o.material.sheenColor)o.material.sheenColor.lerp(new THREE.Color(C[h]),0.6);}});
  /* fuera el rayo del suéter: es de Lupe */
  for(const o of P.ropa.L)if(o.isMesh&&o.material.color?.getHexString()==='b3241d')o.visible=false;
  const cel=crearCelular({tam:1.12});cel.root.matrixAutoUpdate=false;P.root.add(cel.root);P.cel=cel;
  /* adentro */
  const T=new THREE.Group();P.root.add(T);const fo=foco(),mo=motor(),me=mat(0x83878e,0.5,1),mc=mat(0xb3241d,0.5);const g1=engrane(0.060,14,0.018,me,{rayos:5}),g2=engrane(0.039,9,0.018,me),g3=engrane(0.028,7,0.018,me);const cab=new THREE.Group();cab.matrixAutoUpdate=false;T.add(cab);cab.add(fo.g,g1,g2,g3);fo.g.position.set(0.0,0.052,0.0);fo.g.scale.setScalar(1.22);g1.position.set(-0.062,-0.098,0.012);g2.position.set(0.0315,-0.112,0.012);g3.position.set(0.0800,-0.070,0.012);
  const pec=new THREE.Group();T.add(pec);pec.add(mo.g);mo.g.scale.setScalar(0.80);const cables=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),mc);m.frustumCulled=false;T.add(m);return m;});
  P.tripas=T;P.focoG=fo;P.motor=mo;P.cap=ca.cap;P.guia=ca.guia;P.solido=[ca.mSon];const a=V3(),q=new THREE.Quaternion(),t=V3(),n=V3(),X=V3(),Y=V3(),Z=V3(),M=new THREE.Matrix4(),W=V3();
  const ap=P.aplicar;P.aplicar=(e)=>{ap(e);/* la gorra puede flotar */ca.cap.position.y=-0.004+(e.gorra||0);ca.cap.rotation.set(e.gorraInc||0,e.gorraGiro||0,0);ca.signo.visible=e.cara2==='?';ca.sonrisa.visible=e.cara2===':)';
    /* celular en la mano izquierda (la derecha de la pantalla) */
    const m=P.mano.I.g.matrix;const f=e.cel||{};X.setFromMatrixColumn(m,0).normalize();Y.setFromMatrixColumn(m,1).normalize();Z.setFromMatrixColumn(m,2).normalize();W.setFromMatrixPosition(m);
    W.addScaledVector(Y,-(f.y??0.055)).addScaledVector(Z,f.z??0.030).addScaledVector(X,f.x??0.004);const ey=V3(...(f.arriba||[0.06,1,0.02])).normalize(),ez=V3(...(f.frente||[-0.15,0.05,1])).normalize(),ex=V3().crossVectors(ey,ez).normalize();ez.crossVectors(ex,ey);M.makeBasis(ex,ey,ez);M.setPosition(W);cel.root.matrix.copy(M);cel.root.visible=f.no?false:true;
    /* foco y engranes van con la cabeza; el motor con el pecho */
    ca.g.updateMatrix();cab.matrix.copy(ca.g.matrix);const gi=e.gira||0;g1.rotation.z=-gi;g2.rotation.z=gi*14/9+0.20;g3.rotation.z=-gi*14/7+0.10;fo.g.position.y=0.052+(e.foco||0);
    P.T.local([0,0.520,0.006],a);P.T.marco((0.520-P.F.y0)/(P.F.y1-P.F.y0),t,q);pec.position.copy(a);pec.quaternion.copy(q);mo.mover(e.motor||0);
    /* cables: foco → motor → mano → celular */
    const c0=V3(0,-0.075,-0.004).applyMatrix4(ca.g.matrix),c1=P.T.local([0,P.F.cuello[1]-0.02,-0.012],V3()),c2=P.T.local([0.004,0.617,-0.002],V3());const br=P.cv.brI,hom=P.T.local([0.072,0.612,0.0],V3()),L=[P.T.local([0.050,0.585,0.004],V3()),hom];for(let i=0;i<=9;i++)L.push(br.marco(i/9*0.99,V3(),t,n).clone());const fin=V3().setFromMatrixPosition(M).addScaledVector(ey,-0.10);L.push(fin);
    const pon=(m,P_,r)=>{m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P_),90,r,8);};pon(cables[0],[c0,c0.clone().lerp(c1,0.55).add(V3(0.010,0,0.004)),c1,c2],0.0048);pon(cables[1],L,0.0042);pon(cables[2],[P.T.local([-0.03,0.44,0],V3()),P.T.local([-0.05,0.36,0.01],V3()),P.T.local([-0.075,0.28,0],V3()),V3(-0.088,0.16,0.01),V3(-0.090,0.075,0.004)],0.0042);
    P.root.updateMatrixWorld(true);};
  P.anclas=()=>{const G=(p,m)=>V3(...p).applyMatrix4(m),cm=ca.g.matrixWorld,pm=pec.matrixWorld;return {cara:G([0,-0.02,0.17],cm),coronilla:G([0,0.206,0],cm),foco:fo.g.localToWorld(V3(0,0.040,0)),focoB:fo.g.localToWorld(V3(0,-0.10,0)),filamento:fo.g.localToWorld(V3(0,0.036,0)),engrane:G([-0.062,-0.098,0.02],cm),engrane2:G([0.080,-0.070,0.02],cm),gorra:ca.cap.localToWorld(V3(0,0.17,0)),visera:ca.cap.localToWorld(V3(0,0.11,0.24)),barbilla:G([0,-0.195,0.03],cm),
    motor:G([0,0,0],pm),bujiaI:G([-0.0376,0.105,0],pm),bujiaD:G([0.0376,0.105,0],pm),piston:G([-0.0376,0.006,0.03],pm),carter:G([0,-0.112,0.04],pm),engraneM:G([0.112,-0.050,0.02],pm),escape:G([-0.104,-0.05,0],pm),mano:P.mano.I.g.getWorldPosition(V3()),manoD:P.mano.D.g.getWorldPosition(V3()),pantalla:cel.esquinas(),pieI:P.pie.I.getWorldPosition(V3()),pieD:P.pie.D.getWorldPosition(V3())};};
  P.acento=[ca.mSig];P.root.traverse(o=>{const m=o.material;if(o.isMesh&&m&&m.emissive&&['b3241d','e88a72'].includes(m.color.getHexString())&&!P.acento.includes(m)&&m!==mc)P.acento.push(m);if(o.isMesh&&m?.map&&m.map.image?.width===512&&!P.acento.includes(m))P.acento.push(m);});
  return P;}
export {MANOS};
