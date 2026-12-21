/* Planta eléctrica portátil a gasolina, genérica (sin marcas), con la distribución típica de marco abierto:
   marco tubular negro, tanque arriba, motor de 4 tiempos de eje horizontal y, acoplado directo al cigüeñal,
   el ALTERNADOR: un rotor de 2 polos (imán / electroimán) que gira dentro del estator, un anillo de hierro
   laminado con bobinas de cobre. Panel con tomacorrientes de 120 V, voltímetro y breaker.
   El REGULADOR (gobernador) jala el acelerador del carburador cuando la carga frena al motor.
   Coordenadas locales (m): y arriba; eje del cigüeñal en z (+z alternador, -z arrancador);
   +x frente (panel, filtro y carburador); -x atrás (mofle).
*/
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI,TAU=PI*2;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);
const frac=x=>x-Math.floor(x);
const rnd=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};

const BASE={
  rojo:{color:0xd42a26,roughness:0.34,metalness:0.12},
  negro:{color:0x1b1c1f,roughness:0.5,metalness:0.25},
  negroBrillo:{color:0x16171a,roughness:0.28,metalness:0.2},
  marco:{color:0x232428,roughness:0.42,metalness:0.35},
  plastico:{color:0x202124,roughness:0.62,metalness:0.0},
  goma:{color:0x161616,roughness:0.92,metalness:0.0},
  aluminio:{color:0xc9ccd1,roughness:0.32,metalness:0.85},
  aluminioOsc:{color:0x9a9fa6,roughness:0.38,metalness:0.8},
  acero:{color:0xb8bcc2,roughness:0.22,metalness:0.95},
  aceroOsc:{color:0x6d7178,roughness:0.35,metalness:0.9},
  hierro:{color:0x4b4f57,roughness:0.45,metalness:0.8},
  ceramica:{color:0xf2f0ea,roughness:0.25,metalness:0.0},
  gris:{color:0x3a3d42,roughness:0.55,metalness:0.4},
  cobre:{color:0xd9814a,roughness:0.26,metalness:0.92},
  blanco:{color:0xf1f0ec,roughness:0.45,metalness:0.0},
  rojoBoton:{color:0xd8282a,roughness:0.45,metalness:0.1},
};
function M(nombre,extra={}){return new THREE.MeshStandardMaterial({...BASE[nombre],...extra});}
function malla(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function grp(parent,pos=[0,0,0],nombre=''){const g=new THREE.Group();g.position.set(...pos);g.name=nombre;parent.add(g);return g;}
const rbox=(w,h,d,r=0.01,s=3)=>new RoundedBoxGeometry(w,h,d,s,r);

function curvaRedondeada(pts,rc){const path=new THREE.CurvePath();let prev=pts[0].clone();
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1];
    const d1=b.clone().sub(a),d2=c.clone().sub(b);const l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();
    const r=Math.min(rc,l1*0.48,l2*0.48);const p1=b.clone().addScaledVector(d1,-r),p2=b.clone().addScaledVector(d2,r);
    if(prev.distanceTo(p1)>1e-5)path.add(new THREE.LineCurve3(prev.clone(),p1.clone()));
    path.add(new THREE.QuadraticBezierCurve3(p1.clone(),b.clone(),p2.clone()));prev=p2;}
  path.add(new THREE.LineCurve3(prev.clone(),pts[pts.length-1].clone()));return path;}
function tubo(parent,pts,radio,mat,rc=0.05,seg=200){const c=curvaRedondeada(pts,rc);return malla(parent,new THREE.TubeGeometry(c,seg,radio,14,false),mat);}
function resorteGeo(r,vueltas,grosor){const pts=[];const n=vueltas*24;for(let i=0;i<=n;i++){const a=i/24*TAU;pts.push(V3(Math.cos(a)*r,Math.sin(a)*r,i/n));}
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,grosor,6,false);}
function lienzo(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const FUENTE='"Inter Display", Inter, sans-serif';

/* ---------- texturas ---------- */
const texRejilla=()=>{const t=lienzo(256,256,(x)=>{x.fillStyle='#4a4d52';x.fillRect(0,0,256,256);
  x.fillStyle='#121315';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(16+i*32+(j%2)*16,16+j*32,8,0,7);x.fill();}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
/* rendijas de ventilación de la carcasa del alternador (u = alrededor, v = a lo largo) */
const texCarcasa=()=>{const t=lienzo(512,256,(x,w,h)=>{x.fillStyle='#b9bdc3';x.fillRect(0,0,w,h);
  for(let i=0;i<300;i++){x.fillStyle=`rgba(255,255,255,${0.03+rnd(i)*0.04})`;x.fillRect(rnd(i+0.3)*w,rnd(i+0.7)*h,2,2);}
  x.fillStyle='#2a2d33';for(let i=0;i<16;i++){const u=(i+0.5)/16*w;x.beginPath();x.roundRect(u-7,h*0.62,14,h*0.26,7);x.fill();}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,h*0.08,w,5);x.fillRect(0,h*0.5,w,4);});return t;};
/* rejilla de la tapa trasera (planar) */
const texTapa=()=>lienzo(256,256,(x,w,h)=>{x.fillStyle='#8f949b';x.fillRect(0,0,w,h);const c=w/2;
  x.fillStyle='#1d1f23';for(let r=0;r<3;r++){const r0=36+r*30;for(let i=0;i<12;i++){const a=i/12*TAU+r*0.2;x.save();x.translate(c,c);x.rotate(a);x.beginPath();x.roundRect(r0,-5,22,10,5);x.fill();x.restore();}}
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=4;x.beginPath();x.arc(c,c,c-6,0,7);x.stroke();});
/* laminaciones del estator (lado del cilindro: rayas a lo largo del eje) */
const texLam=()=>{const t=lienzo(64,256,(x,w,h)=>{for(let i=0;i<h;i+=4){x.fillStyle=i%8?'#545962':'#3d4148';x.fillRect(0,i,w,4);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,1);return t;};
/* cara del estator: anillo de chapa con ranuras (UV planar de RingGeometry) */
const texCaraEstator=(ri,ro)=>lienzo(512,512,(x,w,h)=>{const c=w/2,s=c/ro;x.fillStyle='#5c626b';x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(30,33,38,.55)';x.lineWidth=2;for(let r=ri;r<ro;r+=0.004){x.beginPath();x.arc(c,c,r*s,0,7);x.stroke();}
  x.fillStyle='#1c1e22';for(let i=0;i<24;i++){const a=i/24*TAU;x.save();x.translate(c,c);x.rotate(a);x.beginPath();x.roundRect(ri*s-2,-7,(ro-ri)*s*0.42,14,5);x.fill();x.restore();}});
/* rotor como imán: mitad roja (N) y mitad azul (S) */
const texIman=()=>lienzo(1024,256,(x,w,h)=>{x.fillStyle='#2f6fe0';x.fillRect(0,0,w,h);x.fillStyle='#e23b33';x.fillRect(w*0.25,0,w*0.5,h);
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,0,w,h*0.12);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,h*0.88,w,h*0.12);
  x.fillStyle='#ffffff';x.font=`900 150px ${FUENTE}`;x.textAlign='center';x.textBaseline='middle';x.fillText('N',w*0.5,h*0.53);x.fillText('S',0,h*0.53);x.fillText('S',w,h*0.53);});
const texImanCara=()=>lienzo(256,256,(x,w,h)=>{x.fillStyle='#e23b33';x.fillRect(0,0,w/2,h);x.fillStyle='#2f6fe0';x.fillRect(w/2,0,w/2,h);
  x.fillStyle='#ffffff';x.font=`900 74px ${FUENTE}`;x.textAlign='center';x.textBaseline='middle';
  [['N',0.27],['S',0.76]].forEach(([s,u])=>{x.save();x.translate(w*u,h/2);x.rotate(-PI/2);x.fillText(s,0,4);x.restore();});
  x.fillStyle='#9aa0a8';x.beginPath();x.arc(w/2,h/2,22,0,7);x.fill();});
/* panel de control */
const texPanel=()=>lienzo(1080,640,(x,w,h)=>{x.fillStyle='#24262b';x.fillRect(0,0,w,h);x.strokeStyle='#3b3e45';x.lineWidth=10;x.strokeRect(14,14,w-28,h-28);
  x.fillStyle='#d42a26';x.fillRect(14,14,w-28,92);
  x.fillStyle='#ffffff';x.font=`900 64px ${FUENTE}`;x.textAlign='center';x.textBaseline='middle';x.fillText('120 V  ~  60 Hz',w/2,62);
  x.font=`800 34px ${FUENTE}`;x.fillStyle='#c9ccd2';x.fillText('VOLTS',w*0.185,372);x.fillText('BREAKER',w*0.185,592);
  x.fillText('120 V',w*0.5,596);x.fillText('120 V',w*0.815,596);});
const texVoltimetro=()=>lienzo(256,256,(x,w,h)=>{const c=w/2;x.fillStyle='#f4f2ea';x.beginPath();x.arc(c,c,c-2,0,7);x.fill();
  const a0=PI*1.15,a1=PI*1.85;x.lineWidth=14;x.strokeStyle='#38c172';x.beginPath();x.arc(c,c+30,c-40,lerp(a0,a1,0.68),lerp(a0,a1,0.92));x.stroke();
  x.strokeStyle='#222';x.lineWidth=4;for(let i=0;i<=15;i++){const a=lerp(a0,a1,i/15);const r1=c-30,r2=i%5?c-42:c-52;x.beginPath();x.moveTo(c+Math.cos(a)*r1,c+30+Math.sin(a)*r1);x.lineTo(c+Math.cos(a)*r2,c+30+Math.sin(a)*r2);x.stroke();}
  x.fillStyle='#222';x.font=`800 26px ${FUENTE}`;x.textAlign='center';x.textBaseline='middle';
  [[0,'0'],[0.333,'50'],[0.667,'100'],[1,'150']].forEach(([k,s])=>{const a=lerp(a0,a1,k);x.fillText(s,c+Math.cos(a)*(c-74),c+30+Math.sin(a)*(c-74));});
  x.font=`900 34px ${FUENTE}`;x.fillText('V',c,c+62);});
const texCombustible=()=>lienzo(128,128,(x,w,h)=>{x.fillStyle='#f4f2ea';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.fillStyle='#d42a26';x.font=`900 26px ${FUENTE}`;x.textAlign='center';x.fillText('E',30,88);x.fillStyle='#222';x.fillText('F',98,88);
  x.strokeStyle='#222';x.lineWidth=6;x.beginPath();x.moveTo(64,74);x.lineTo(92,34);x.stroke();});

export function crearPlanta(){
  const root=new THREE.Group();root.name='planta';
  const partes={};
  const parte=(nombre,parent,pos,exp,rotExp=[0,0,0],delay=0)=>{const g=grp(parent,pos,nombre);partes[nombre]={g,base:{p:g.position.clone(),r:g.rotation.clone()},exp:{p:V3(...exp),r:new THREE.Euler(...rotExp)},delay};return g;};
  const OM=V3(0,0.165,-0.12);// centro del cigüeñal
  const OA=V3(0,0.165,-0.01);// cara del motor: inicio del alternador

  /* ---------- marco tubular ---------- */
  const marco=parte('marco',root,[0,0,0],[0,-0.03,0],[0,0,0],0);
  const mMarco=M('marco');const XF=0.232,YB=0.025,YT=0.6,ZF=0.335;
  [-1,1].forEach(s=>tubo(marco,[V3(0,YB,s*ZF),V3(-XF,YB,s*ZF),V3(-XF,YT,s*ZF),V3(XF,YT,s*ZF),V3(XF,YB,s*ZF),V3(0,YB,s*ZF)],0.0135,mMarco,0.065,160));
  [-1,1].forEach(sx=>{tubo(marco,[V3(sx*XF,YB,-ZF),V3(sx*XF,YB,ZF)],0.0135,mMarco,0.01,12);tubo(marco,[V3(sx*XF,YT,-ZF),V3(sx*XF,YT,ZF)],0.0135,mMarco,0.01,12);});
  [[-0.12],[0.13]].forEach(([z])=>{malla(marco,rbox(0.47,0.012,0.05,0.004),M('gris'),[0,0.034,z]);
    [-1,1].forEach(s=>malla(marco,new THREE.CylinderGeometry(0.016,0.018,0.04,14),M('goma'),[s*0.07,0.058,z]));});
  [-1,1].forEach(sx=>[-1,1].forEach(sz=>malla(marco,rbox(0.045,0.022,0.045,0.008),M('goma'),[sx*XF,0.008,sz*ZF])));

  /* ---------- tanque ---------- */
  const tanque=parte('tanque',root,[0,0.505,0],[0,0.34,0.02],[0,0.2,0.12],0.05);
  malla(tanque,rbox(0.36,0.13,0.5,0.05,4),M('rojo'),[0,0,0]);
  malla(tanque,rbox(0.37,0.02,0.51,0.008,2),M('negro'),[0,-0.058,0]);// ceja inferior
  const tapon=parte('tapon',tanque,[0.075,0.07,-0.14],[0,0.16,0],[0,PI,0],0.3);
  malla(tapon,new THREE.CylinderGeometry(0.042,0.044,0.03,24),M('plastico'));
  for(let i=0;i<12;i++){const a=i/12*TAU;malla(tapon,new THREE.BoxGeometry(0.008,0.028,0.01),M('plastico'),[Math.cos(a)*0.043,0,Math.sin(a)*0.043],[0,-a,0]);}
  malla(tanque,new THREE.CylinderGeometry(0.03,0.03,0.008,20),M('negro'),[-0.07,0.066,0.15]);
  malla(tanque,new THREE.CircleGeometry(0.024,24),new THREE.MeshStandardMaterial({map:texCombustible(),roughness:0.3}),[-0.07,0.0712,0.15],[-PI/2,0,PI/2]);

  /* ---------- motor ---------- */
  const motor=parte('motor',root,[OM.x,OM.y,OM.z],[0,0.12,-0.04],[0,0,0],0.0);
  const A=V3(-Math.sin(0.35),Math.cos(0.35),0);// eje del cilindro (inclinado hacia atrás)
  const qCil=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),A);
  const mNeg=M('negro');
  malla(motor,rbox(0.25,0.17,0.22,0.03),mNeg,[0,0.005,0]);// cárter
  const cil=grp(motor,[0,0,0],'cilindro');cil.quaternion.copy(qCil);
  malla(cil,new THREE.CylinderGeometry(0.052,0.058,0.11,28),M('gris'),[0,0.12,0]);
  for(let i=0;i<7;i++)malla(cil,rbox(0.15,0.007,0.13,0.003,2),M('gris'),[-0.005,0.08+i*0.013,0]);
  malla(cil,rbox(0.13,0.06,0.13,0.012),M('gris'),[-0.005,0.185,0]);// culata
  const tapaV=parte('tapaValvulas',cil,[-0.005,0.23,0],[0,0.16,0],[0,0,-0.3],0.25);
  malla(tapaV,rbox(0.12,0.035,0.11,0.012),M('negroBrillo'));
  [-1,1].forEach(s=>malla(tapaV,new THREE.CylinderGeometry(0.008,0.008,0.012,10),M('acero'),[s*0.045,0.02,0.035]));
  const bujia=parte('bujia',cil,[0.075,0.19,0.0],[0.12,0.06,0],[0,0,-0.8],0.3);bujia.rotation.z=-1.05;
  malla(bujia,new THREE.CylinderGeometry(0.008,0.009,0.03,14),M('ceramica'),[0,0.03,0]);
  malla(bujia,new THREE.CylinderGeometry(0.011,0.011,0.012,6),M('acero'),[0,0.008,0]);
  malla(bujia,new THREE.CylinderGeometry(0.012,0.01,0.032,14),M('goma'),[0,0.058,0]);
  tubo(bujia,[V3(0,0.07,0),V3(0,0.1,0),V3(-0.03,0.12,-0.03),V3(-0.05,0.08,-0.09)],0.0045,M('goma'),0.03,40);
  // arrancador retráctil (lado -z)
  const arranc=parte('arrancador',motor,[-0.01,0.03,-0.115],[0,0.02,-0.26],[0,0,0.4],0.12);
  malla(arranc,new THREE.SphereGeometry(0.115,40,16,0,TAU,0,PI*0.32),M('negroBrillo'),[0,0,0.045],[-PI/2,0,0],[1,1,0.9]);
  malla(arranc,new THREE.CylinderGeometry(0.118,0.118,0.03,40),mNeg,[0,0,0.012],[PI/2,0,0]);
  for(let i=0;i<10;i++){const a=i/10*TAU;malla(arranc,new THREE.BoxGeometry(0.012,0.04,0.008),M('negro'),[Math.cos(a)*0.06,Math.sin(a)*0.06,-0.025],[0,0,a]);}
  const jaladera=grp(arranc,[0.07,0.075,-0.05],'jaladera');const jalBase=jaladera.position.clone();
  malla(jaladera,new THREE.CapsuleGeometry(0.014,0.07,6,12),M('plastico'),[0,0,0],[0,0,PI/2]);
  const cuerda=malla(arranc,new THREE.CylinderGeometry(0.0068,0.0068,1,8),new THREE.MeshStandardMaterial({color:0xd8361f,roughness:0.7}),[0,0,0]);cuerda.visible=false;cuerda.userData.fijo=true;
  // filtro de aire (frente)
  const filtro=parte('filtro',motor,[0.178,0.165,-0.035],[0.24,0.1,-0.06],[0.3,0,-0.4],0.15);
  malla(filtro,rbox(0.065,0.125,0.13,0.02),M('negroBrillo'));
  for(let i=0;i<4;i++)malla(filtro,new THREE.BoxGeometry(0.07,0.006,0.11),M('negro'),[0.004,-0.04+i*0.027,0]);
  malla(filtro,rbox(0.02,0.03,0.02,0.004),M('aceroOsc'),[0.036,0.04,0.0]);
  // carburador con acelerador (mariposa) y palanca
  const carb=parte('carburador',motor,[0.112,0.16,-0.03],[0.15,0.07,-0.02],[0,0,0],0.22);
  malla(carb,rbox(0.046,0.05,0.05,0.008),M('aluminioOsc'),[0,0,0]);
  malla(carb,new THREE.CylinderGeometry(0.014,0.014,0.052,18),M('aceroOsc'),[0,0,0],[0,0,PI/2]);// boca del ducto
  malla(carb,rbox(0.03,0.026,0.034,0.006),M('aluminio'),[0,-0.036,0]);// tazón
  const mariposa=grp(carb,[0,0,0],'mariposa');// gira en y: 0 = cerrada
  malla(mariposa,new THREE.CylinderGeometry(0.0125,0.0125,0.002,20),M('aluminio',{color:0xd4a548,metalness:0.9,roughness:0.3}),[0,0,0],[0,0,PI/2]);
  malla(mariposa,new THREE.CylinderGeometry(0.0022,0.0022,0.05,8),M('acero'),[0,0,0]);
  const palanca=grp(carb,[0,0.03,0],'palanca');
  malla(palanca,new THREE.CylinderGeometry(0.004,0.004,0.012,8),M('acero'),[0,0,0]);
  malla(palanca,rbox(0.03,0.004,0.008,0.002),M('acero'),[0.013,0.004,0]);
  // múltiple de admisión
  tubo(motor,[V3(0.088,0.16,-0.03),V3(0.05,0.17,-0.02),V3(0.018,0.19,-0.006),V3(0.0,0.198,0.0)],0.011,M('aluminioOsc'),0.02,30);
  // regulador (gobernador): brazo que pivotea en el cárter, varilla al acelerador y resorte
  const reg=grp(motor,[0.128,-0.035,-0.108],'regulador');// gira en x
  const regBrazo=grp(reg,[0,0,0]);
  malla(regBrazo,new THREE.CylinderGeometry(0.006,0.006,0.016,10),M('acero'),[0,0,0],[0,0,PI/2]);
  malla(regBrazo,rbox(0.006,0.12,0.012,0.002),M('acero'),[0.004,0.06,0]);
  const varilla=malla(motor,new THREE.CylinderGeometry(0.0018,0.0018,1,6),M('acero'),[0,0,0]);varilla.userData.fijo=true;
  const resorte=malla(motor,resorteGeo(0.0045,9,0.0011),M('acero'),[0,0,0]);resorte.userData.fijo=true;
  const anclaRes=V3(0.13,0.03,-0.165);
  // mofle (atrás) con tubo de escape
  const mofle=parte('mofle',motor,[-0.19,0.085,0.045],[-0.3,0.06,0.04],[0,0.4,-0.3],0.18);
  const rej=texRejilla();rej.repeat.set(2,1.5);
  malla(mofle,rbox(0.075,0.12,0.17,0.02),M('negro'));
  malla(mofle,rbox(0.01,0.125,0.175,0.004),new THREE.MeshStandardMaterial({map:rej,roughness:0.5,metalness:0.6}),[-0.043,0,0]);// guarda de calor perforada
  malla(mofle,new THREE.CylinderGeometry(0.011,0.011,0.05,12),M('aceroOsc'),[-0.06,-0.038,0.06],[0,0,PI/2]);// salida de escape
  tubo(mofle,[V3(0.08,0.07,-0.045),V3(0.05,0.09,-0.04),V3(0.02,0.07,-0.03),V3(0.01,0.05,-0.02)],0.011,M('aceroOsc'),0.02,30);
  // interruptor del motor
  malla(motor,new THREE.CylinderGeometry(0.014,0.016,0.02,16),M('rojoBoton'),[0.13,0.04,0.07],[0,0,PI/2]);
  // volante con imanes (bajo el arrancador)
  const volante=parte('volante',motor,[0,0,-0.095],[0,0.02,-0.17],[0,0,0],0.1);
  const vol=grp(volante,[0,0,0],'volGiro');
  malla(vol,new THREE.CylinderGeometry(0.095,0.095,0.016,36),M('aceroOsc'),[0,0,0],[PI/2,0,0]);
  for(let i=0;i<12;i++){const a=i/12*TAU;malla(vol,new THREE.BoxGeometry(0.004,0.05,0.02),M('aceroOsc'),[Math.cos(a)*0.065,Math.sin(a)*0.065,-0.012],[0,0,a]);}
  malla(vol,new THREE.BoxGeometry(0.03,0.02,0.018),M('gris'),[0.08,0,0]);
  malla(motor,rbox(0.03,0.04,0.025,0.005),M('cobre'),[0.04,0.115,-0.085]);// bobina de encendido

  /* ---------- interiores del motor ---------- */
  const rc=0.027,Lb=0.085;
  const cig=grp(motor,[0,0,0],'cigueñal');
  const mAce=M('acero');
  malla(cig,new THREE.CylinderGeometry(0.012,0.012,0.24,18),mAce,[0,0,0.0],[PI/2,0,0]);
  [-1,1].forEach(s=>{const web=grp(cig,[0,0,s*0.022]);
    malla(web,new THREE.CylinderGeometry(0.045,0.045,0.012,30),M('acero',{color:0x9aa0a8}),[-A.x*0.008,-A.y*0.008,0],[PI/2,0,0]);
    malla(web,new THREE.CylinderGeometry(0.019,0.019,0.012,20),M('aceroOsc'),[A.x*rc,A.y*rc,0],[PI/2,0,0]);});
  malla(cig,new THREE.CylinderGeometry(0.011,0.011,0.05,16),mAce,[A.x*rc,A.y*rc,0],[PI/2,0,0]);
  const biela=grp(motor,[0,0,0],'biela');
  malla(biela,new THREE.CylinderGeometry(0.019,0.019,0.016,22),M('aluminioOsc'),[0,0,0],[PI/2,0,0]);
  malla(biela,rbox(0.016,Lb,0.012,0.004),M('aluminioOsc'),[0,Lb/2,0]);
  malla(biela,new THREE.CylinderGeometry(0.012,0.012,0.016,18),M('aluminioOsc'),[0,Lb,0],[PI/2,0,0]);
  const piston=grp(motor,[0,0,0],'piston');piston.quaternion.copy(qCil);
  malla(piston,new THREE.CylinderGeometry(0.034,0.034,0.042,30),M('aluminio'),[0,0.008,0]);
  for(let i=0;i<3;i++)malla(piston,new THREE.TorusGeometry(0.0342,0.0016,6,30),M('aceroOsc'),[0,0.02-i*0.0065,0],[PI/2,0,0]);
  malla(piston,new THREE.CylinderGeometry(0.006,0.006,0.07,10),mAce,[0,0,0],[PI/2,0,0]);
  const camisa=malla(cil,new THREE.CylinderGeometry(0.036,0.036,0.1,30,1,true),new THREE.MeshStandardMaterial({color:0xaab4c0,roughness:0.2,metalness:0.6,transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}),[0,0.11,0]);
  camisa.visible=false;
  const valv=[];[-1,1].forEach(s=>{const g=grp(cil,[s*0.018,0.165,0],'valvula');
    malla(g,new THREE.CylinderGeometry(0.013,0.006,0.005,18),mAce,[0,-0.01,0]);
    malla(g,new THREE.CylinderGeometry(0.0028,0.0028,0.06,8),mAce,[0,0.02,0]);
    malla(g,resorteGeo(0.008,6,0.0014),M('aceroOsc'),[0,0.03,0],[-PI/2,0,0],[1,1,0.025]);
    valv.push({g,base:g.position.y,s});});
  let llamaMat=new THREE.MeshBasicMaterial({color:0xffa22e,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const llama=malla(cil,new THREE.SphereGeometry(0.034,24,16),llamaMat,[0,0.152,0],[0,0,0],[1,0.4,1]);llama.castShadow=false;
  let chispaMat=new THREE.MeshBasicMaterial({color:0xcfe9ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const chispa=malla(cil,new THREE.SphereGeometry(0.008,12,10),chispaMat,[0.022,0.158,0]);chispa.castShadow=false;
  const luzComb=new THREE.PointLight(0xff9a3a,0,0.6,2);luzComb.position.copy(A.clone().multiplyScalar(0.15));motor.add(luzComb);

  /* ---------- alternador ---------- */
  // carcasa (aluminio) con campana de acople y patas
  const carcasa=parte('carcasa',root,[OA.x,OA.y,OA.z],[0,0.02,0.44],[0,0,0],0.1);
  const tCar=texCarcasa();
  const lat=[];for(let i=0;i<=12;i++){const k=i/12;lat.push(new THREE.Vector2(lerp(0.072,0.112,ease(k)),k*0.036));}
  const camp=new THREE.LatheGeometry(lat,48);camp.rotateX(PI/2);
  malla(carcasa,camp,M('aluminio',{side:THREE.DoubleSide}),[0,0,0]);
  const cuerpoCar=new THREE.CylinderGeometry(0.112,0.112,0.17,56,1,true);cuerpoCar.rotateX(PI/2);
  malla(carcasa,cuerpoCar,new THREE.MeshStandardMaterial({map:tCar,roughness:0.36,metalness:0.75,side:THREE.DoubleSide}),[0,0,0.121]);
  [0.04,0.2].forEach(z=>malla(carcasa,new THREE.TorusGeometry(0.1125,0.004,8,56),M('aluminioOsc'),[0,0,z]));
  malla(carcasa,rbox(0.2,0.014,0.06,0.004),M('aceroOsc'),[0,-0.112,0.12]);// pata
  [-1,1].forEach(s=>malla(carcasa,rbox(0.014,0.03,0.05,0.003),M('aceroOsc'),[s*0.06,-0.1,0.12]));
  // tapa trasera con rejilla, rodamiento y portacarbones
  const tapaAlt=parte('tapaAlt',root,[OA.x,OA.y,OA.z+0.206],[0,0.04,0.66],[0,0,0.3],0.25);
  const tt=texTapa();
  const tapaG=new THREE.CylinderGeometry(0.108,0.108,0.016,56);tapaG.rotateX(PI/2);
  malla(tapaAlt,tapaG,[new THREE.MeshStandardMaterial({color:0x8f949b,roughness:0.4,metalness:0.7}),new THREE.MeshStandardMaterial({map:tt,roughness:0.45,metalness:0.6}),new THREE.MeshStandardMaterial({map:tt,roughness:0.45,metalness:0.6})],[0,0,0.008]);
  malla(tapaAlt,new THREE.CylinderGeometry(0.026,0.028,0.022,24),M('aluminioOsc'),[0,0,0.026],[PI/2,0,0]);
  malla(tapaAlt,rbox(0.05,0.035,0.035,0.006),M('negro'),[0,0.075,0.03]);// caja de carbones / AVR
  // estator: anillo de hierro laminado con bobinas de cobre
  const RI=0.064,RO=0.1,Z0=0.07,Z1=0.16;
  const estator=parte('estator',root,[OA.x,OA.y,OA.z],[0,0,0.28],[0,0,0],0.15);
  const tL=texLam();
  const ladoE=new THREE.CylinderGeometry(RO,RO,Z1-Z0,56,1,true);ladoE.rotateX(PI/2);
  malla(estator,ladoE,new THREE.MeshStandardMaterial({map:tL,color:0xffffff,roughness:0.45,metalness:0.75}),[0,0,(Z0+Z1)/2]);
  const ladoI=new THREE.CylinderGeometry(RI,RI,Z1-Z0,56,1,true);ladoI.rotateX(PI/2);
  malla(estator,ladoI,new THREE.MeshStandardMaterial({map:tL,color:0xffffff,roughness:0.45,metalness:0.75,side:THREE.BackSide}),[0,0,(Z0+Z1)/2]);
  const tCara=texCaraEstator(RI,RO);
  [Z0,Z1].forEach((z,i)=>malla(estator,new THREE.RingGeometry(RI,RO,56,1),new THREE.MeshStandardMaterial({map:tCara,roughness:0.45,metalness:0.7,side:THREE.DoubleSide}),[0,0,z],[i?0:PI,0,0]));
  // bobinas (interiores): 4 grupos a 0°, 90°, 180°, 270°
  const bobinas=grp(estator,[0,0,0],'bobinas');const mCobre=M('cobre',{emissive:0x000000});
  const FIB=[PI/2,0,-PI/2,PI];const DEL=0.5,RB=0.079,ZA=Z0-0.004,ZB=Z1+0.004;
  const P=(a,r,z)=>V3(Math.cos(a)*r,Math.sin(a)*r,z);
  const curvasBob=FIB.map(f=>{const pts=[P(f-DEL,RB,ZA+0.01),P(f-DEL,RB,ZB-0.01),P(f-DEL*0.62,RB+0.004,ZB+0.011),P(f,RB+0.005,ZB+0.016),P(f+DEL*0.62,RB+0.004,ZB+0.011),P(f+DEL,RB,ZB-0.01),
      P(f+DEL,RB,ZA+0.01),P(f+DEL*0.62,RB+0.004,ZA-0.011),P(f,RB+0.005,ZA-0.016),P(f-DEL*0.62,RB+0.004,ZA-0.011)];
    return new THREE.CatmullRomCurve3(pts,true,'centripetal',0.5);});
  const capasBob=curvasBob.map(c=>{const geo=new THREE.TubeGeometry(c,160,0.0085,10,true);const capas=[];
    for(let j=0;j<3;j++){const m=malla(bobinas,geo,mCobre.clone());m.scale.set(1+j*0.075,1+j*0.075,1);capas.push(m);}
    return capas;});
  const mBob=capasBob.map(c=>c[0]);
  // cables de salida de las bobinas hacia el panel
  // rotor: el imán de 2 polos que gira con el cigüeñal
  const rotor=parte('rotor',root,[OA.x,OA.y,OA.z],[0,0,0.13],[0,0,0],0.2);
  const rotGiro=grp(rotor,[0,0,0],'rotGiro');
  malla(rotGiro,new THREE.CylinderGeometry(0.011,0.011,0.25,16),mAce,[0,0,0.125],[PI/2,0,0]);
  const tI=texIman(),tIC=texImanCara();
  const nucleo=new THREE.CylinderGeometry(0.0585,0.0585,0.084,64);
  malla(rotGiro,nucleo,[new THREE.MeshStandardMaterial({map:tI,roughness:0.35,metalness:0.25}),new THREE.MeshStandardMaterial({map:tIC,roughness:0.35,metalness:0.25}),new THREE.MeshStandardMaterial({map:tIC,roughness:0.35,metalness:0.25})],[0,0,(Z0+Z1)/2],[PI/2,0,0]);
  // ventilador del rotor
  malla(rotGiro,new THREE.CylinderGeometry(0.07,0.07,0.004,40),M('aluminioOsc'),[0,0,0.045],[PI/2,0,0]);
  for(let i=0;i<10;i++){const a=i/10*TAU;malla(rotGiro,new THREE.BoxGeometry(0.03,0.004,0.016),M('aluminioOsc'),[Math.cos(a)*0.052,Math.sin(a)*0.052,0.054],[0,0,a]);}
  // anillos rozantes y rodamiento
  [0.182,0.194].forEach(z=>malla(rotGiro,new THREE.CylinderGeometry(0.017,0.017,0.007,24),M('cobre'),[0,0,z],[PI/2,0,0]));
  malla(rotGiro,new THREE.CylinderGeometry(0.02,0.02,0.012,20),M('aceroOsc'),[0,0,0.222],[PI/2,0,0]);
  // carbones que tocan los anillos (fijos al rotor? no: al estator)
  [0.182,0.194].forEach(z=>malla(estator,rbox(0.008,0.02,0.006,0.002),M('negro'),[0,0.028,z]));

  /* ---------- panel de control (frente, sobre el alternador) ---------- */
  const panel=parte('panel',root,[0.226,0.305,0.122],[0.3,0.06,0.04],[0,0.35,0],0.2);
  panel.rotation.z=0.22;partes.panel.base.r.copy(panel.rotation);
  const tP=texPanel();
  malla(panel,rbox(0.022,0.16,0.27,0.006),[M('negro'),M('negro'),M('negro'),M('negro'),M('negro'),M('negro')],[0,0,0]);
  malla(panel,new THREE.PlaneGeometry(0.27,0.16),new THREE.MeshStandardMaterial({map:tP,roughness:0.5}),[0.0115,0,0],[0,PI/2,0]);
  const tomas=[];
  const mBl=M('blanco'),mRan=new THREE.MeshBasicMaterial({color:0x111111});
  [[0.0,-0.012],[-0.085,-0.012]].forEach(([z,y])=>{const g=grp(panel,[0.012,y,z]);
    malla(g,rbox(0.006,0.088,0.052,0.006),mBl,[0,0,0]);
    [0.021,-0.021].forEach(dy=>{malla(g,rbox(0.004,0.034,0.04,0.008),M('blanco',{color:0xe8e6e0}),[0.003,dy,0]);
      [-1,1].forEach(s=>malla(g,new THREE.BoxGeometry(0.003,0.011,0.0028),mRan,[0.0052,dy+0.003,s*0.0068]));
      malla(g,new THREE.CylinderGeometry(0.0028,0.0028,0.003,10),mRan,[0.0052,dy-0.009,0],[0,0,PI/2]);
      tomas.push({g,dy});});});
  const volt=grp(panel,[0.012,0.022,0.085]);
  malla(volt,new THREE.CylinderGeometry(0.031,0.031,0.008,32),M('aceroOsc'),[0,0,0],[0,0,PI/2]);
  malla(volt,new THREE.CircleGeometry(0.027,32),new THREE.MeshStandardMaterial({map:texVoltimetro(),roughness:0.3}),[0.0042,0,0],[0,PI/2,0]);
  const aguja=grp(volt,[0.0048,-0.006,0]);malla(aguja,new THREE.BoxGeometry(0.001,0.024,0.0016),new THREE.MeshBasicMaterial({color:0xd42a26}),[0,0.012,0]);
  malla(volt,new THREE.CylinderGeometry(0.003,0.003,0.003,10),M('negro'),[0.0055,-0.006,0],[0,0,PI/2]);
  malla(panel,new THREE.CylinderGeometry(0.011,0.013,0.012,20),M('negro'),[0.014,-0.045,0.085],[0,0,PI/2]);// breaker
  malla(panel,new THREE.CylinderGeometry(0.015,0.015,0.004,20),M('blanco'),[0.0115,-0.045,0.085],[0,0,PI/2]);
  [0.0,0.245].forEach(z=>malla(root,rbox(0.012,0.21,0.02,0.003),M('marco'),[0.228,0.13,z]));// soportes del panel
  // cable del alternador al panel
  const cable=tubo(root,[V3(0,0.276,0.12),V3(0.05,0.3,0.12),V3(0.13,0.31,0.122),V3(0.2,0.305,0.122)],0.007,M('goma'),0.03,30);cable.userData.fijo=true;

  /* ---------- electrones (partículas brillantes) ---------- */
  const NE=420;const eGeo=new THREE.SphereGeometry(0.0034,10,8);
  const eMat=new THREE.MeshBasicMaterial({color:0xfff3a0,toneMapped:false});
  const elec=new THREE.InstancedMesh(eGeo,eMat,NE);elec.count=0;elec.frustumCulled=false;elec.renderOrder=3;root.add(elec);
  // rutas en coordenadas de root (máquina armada)
  const rutasE=curvasBob.map(c=>{const pts=c.points.map(p=>p.clone().add(OA));return new THREE.CatmullRomCurve3(pts,true,'centripetal',0.5);});
  const rutaCable=new THREE.CatmullRomCurve3([V3(0,0.244,0.115),V3(0,0.276,0.12),V3(0.05,0.3,0.12),V3(0.13,0.31,0.122),V3(0.2,0.305,0.122),V3(0.225,0.3,0.12)],false,'centripetal');

  /* ---------- registro de materiales por parte (para resaltar / fantasma) ---------- */
  const interiores=new Set([cig,biela,piston,llama,chispa,camisa,vol,...valv.map(v=>v.g),bobinas,rotGiro,mariposa,elec]);
  const esInterior=o=>{let p=o;while(p){if(interiores.has(p))return true;p=p.parent;}return false;};
  root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){if(Array.isArray(o.material))o.material=o.material.map(m=>m.clone());else o.material=o.material.clone();
    const m0=Array.isArray(o.material)?o.material[0]:o.material;o.userData.op0=m0.opacity;o.userData.tr0=m0.transparent;o.userData.dw0=m0.depthWrite;o.userData.em0=m0.emissive?m0.emissive.clone():null;}});
  llamaMat=llama.material;chispaMat=chispa.material;
  const grupoParte=new Map();for(const n in partes)grupoParte.set(partes[n].g,n);
  const dueño=o=>{let p=o;while(p){if(grupoParte.has(p))return grupoParte.get(p);p=p.parent;}return null;};
  const cache={};for(const n in partes)cache[n]=[];
  root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!esInterior(o)&&!o.userData.fijo){const n=dueño(o);if(n)cache[n].push(o);}});
  const mats=m=>Array.isArray(m.material)?m.material:[m.material];
  root.traverse(o=>{if(o.isMesh&&o.material)for(const mm of mats(o))if(mm.color)mm.userData.col0=mm.color.clone();});
  const VID=new THREE.Color(0xa8dcff);
  const holoV=`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`;
  const holoF=`uniform vec3 uC;uniform float uO;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float a=(0.035+pow(f,2.4)*0.75)*uO;gl_FragColor=vec4(uC*a,a);}`;
  const holo={};for(const n in partes){holo[n]=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(0x63c8ff)},uO:{value:0}},vertexShader:holoV,fragmentShader:holoF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    for(const m of cache[n]){const ov=new THREE.Mesh(m.geometry,holo[n]);ov.visible=false;ov.castShadow=false;ov.receiveShadow=false;ov.renderOrder=2;ov.userData.holo=true;m.add(ov);m.userData.ov=ov;}}
  const setT=(mm,tr)=>{if(mm.transparent!==tr){mm.transparent=tr;mm.needsUpdate=true;}};

  /* ---------- API ---------- */
  const tq=new THREE.Quaternion();let thAct=0;
  const regular=(k)=>{// k: 0 = acelerador casi cerrado, 1 = muy abierto
    mariposa.rotation.y=lerp(0.22,1.3,k);palanca.rotation.y=lerp(0.0,0.75,k);regBrazo.rotation.x=lerp(0.0,-0.32,k);
    motor.updateMatrixWorld(true);
    const pa=regBrazo.localToWorld(V3(0.004,0.115,0)),pb=palanca.localToWorld(V3(0.027,0.004,0));motor.worldToLocal(pa);motor.worldToLocal(pb);
    const d=pb.clone().sub(pa);varilla.position.copy(pa).addScaledVector(d,0.5);varilla.quaternion.setFromUnitVectors(V3(0,1,0),d.clone().normalize());varilla.scale.set(1,d.length(),1);
    const pm=regBrazo.localToWorld(V3(0.004,0.07,0));motor.worldToLocal(pm);const d2=anclaRes.clone().sub(pm);
    resorte.position.copy(pm);resorte.quaternion.setFromUnitVectors(V3(0,0,1),d2.clone().normalize());resorte.scale.set(1,1,d2.length());};
  regular(0.25);
  const api={root,partes,motor,cig,piston,biela,rotGiro,estator,bobinas,mBob,elec,jaladera,cuerda,arranc,OM,OA,A,tomas,panel,curvasBob,FIB,regBrazo,varilla,resorte,mariposa,palanca,carb,cable,
    ZROT:OA.z+Z1,
    explotar(k,opts={}){const st=opts.escalon??0.35;
      for(const n in partes){const P=partes[n];const kk=ease(cl((k-P.delay*st)/(1-st)));
        P.g.position.copy(P.base.p).addScaledVector(P.exp.p,kk);
        P.g.rotation.set(P.base.r.x+P.exp.r.x*kk,P.base.r.y+P.exp.r.y*kk,P.base.r.z+P.exp.r.z*kk);}
      cable.visible=k<0.02;},
    armar(k,opts={}){const st=opts.escalon??0.55;
      for(const n in partes){const P=partes[n];const d=1-P.delay;
        const u=cl((k-d*st)/(1-st));const back=u<1?1-(1-u)*(1-u)*(1+2.6*u):1;
        const kk=1-back;P.g.position.copy(P.base.p).addScaledVector(P.exp.p,kk);
        P.g.rotation.set(P.base.r.x+P.exp.r.x*kk,P.base.r.y+P.exp.r.y*kk,P.base.r.z+P.exp.r.z*kk);}
      cable.visible=k>0.995;},
    tiemposClic(st=0.55){const out=[];for(const n in partes){const d=1-partes[n].delay;out.push({n,k:d*st+(1-st)});}return out.sort((a,b)=>a.k-b.k);},
    explotarParte(n,k){const P=partes[n];if(!P)return;P.g.position.copy(P.base.p).addScaledVector(P.exp.p,k);
      P.g.rotation.set(P.base.r.x+P.exp.r.x*k,P.base.r.y+P.exp.r.y*k,P.base.r.z+P.exp.r.z*k);},
    resaltar(nombres,color,k){const c=new THREE.Color(color);for(const n of nombres){if(!partes[n])continue;
      for(const m of cache[n])for(const mm of mats(m)){if(!mm.emissive)continue;mm.emissive.copy(m.userData.em0||new THREE.Color(0)).lerp(c,k*0.55);}}},
    fantasma(nombres,k,minOp=0.1){for(const n of nombres){if(!partes[n])continue;
      if(holo[n])holo[n].uniforms.uO.value=k;
      for(const m of cache[n]){const op=lerp(m.userData.op0??1,minOp,k);for(const mm of mats(m)){mm.opacity=op;setT(mm,k>0.001||!!m.userData.tr0);mm.depthWrite=k<0.5?m.userData.dw0:false;
          if(mm.userData.col0)mm.color.copy(mm.userData.col0).lerp(VID,k*0.65);}
        m.visible=op>0.012;if(m.userData.ov)m.userData.ov.visible=k>0.01;}}},
    ocultar(nombres,k){for(const n of nombres){if(!partes[n])continue;for(const m of cache[n]){for(const mm of mats(m)){mm.opacity=lerp(m.userData.op0??1,0,k);setT(mm,k>0.001||!!m.userData.tr0);mm.depthWrite=k<0.3?m.userData.dw0:false;if(mm.userData.col0)mm.color.copy(mm.userData.col0);}m.visible=k<0.99;}}
      if(nombres.includes('panel'))cable.visible=k<0.5;},
    rayosX(on){camisa.visible=on;vol.visible=!on;},
    /* ángulo del cigüeñal (rad): mueve pistón, biela, volante y el rotor del alternador */
    angulo(th){thAct=th;cig.rotation.z=th;vol.rotation.z=th;rotGiro.rotation.z=th;
      const pin=V3(A.x*rc,A.y*rc,0).applyAxisAngle(V3(0,0,1),th);
      const pa=pin.dot(A);const perp=pin.clone().addScaledVector(A,-pa);const s=pa+Math.sqrt(Lb*Lb-perp.lengthSq());
      const pp=A.clone().multiplyScalar(s);piston.position.copy(pp);
      biela.position.copy(pin);const dir=pp.clone().sub(pin).normalize();biela.quaternion.setFromUnitVectors(V3(0,1,0),dir);
      const psi=((th%(2*TAU))+2*TAU)%(2*TAU);
      const lift=(a,b)=>{if(psi<a-0.25||psi>b+0.25)return 0;return Math.sin(cl((psi-a+0.25)/(b-a+0.5))*PI);};
      valv[0].g.position.y=valv[0].base-lift(2*PI,3*PI)*0.006;valv[1].g.position.y=valv[1].base-lift(PI,2*PI)*0.006;
      return {psi,s};},
    combustion(I){llamaMat.opacity=cl(I)*0.95;llama.scale.set(0.7+I*0.35,0.25+I*0.55,0.7+I*0.35);luzComb.intensity=I*0.05;},
    chispazo(I){chispaMat.opacity=cl(I);chispa.scale.setScalar(0.6+I*1.6);},
    acelerador(k){regular(cl(k));},
    voltimetro(v){aguja.rotation.x=-lerp(-1.1,1.1,cl(v/150));},
    /* brillo de las bobinas (0..1 por bobina) */
    brilloBobinas(v,color=0xffb040){const c=new THREE.Color(color);capasBob.forEach((cs,k)=>cs.forEach(m=>m.material.emissive.copy(c).multiplyScalar((v[k]||0)*0.9)));},
    /* electrones: th = ángulo del rotor; vis 0..1; amp = cuánto se mueven (fracción de la ruta); cable: mostrar en el cable */
    electrones({th=thAct,vis=1,amp=0.05,cable:verCable=true,brillo=1,ruido=0,t=0,tam=1}={}){let i=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=V3(1,1,1),p=V3(0,0,0);
      if(vis<=0.01){elec.count=0;return;}
      const polo=PI/2+th;// dirección del polo N
      rutasE.forEach((c,k)=>{const f=FIB[k];const d=amp*Math.cos(polo-f);const I=Math.abs(Math.sin(polo-f));const N=60;
        for(let j=0;j<N&&i<NE;j++){let u=frac(j/N+d+(ruido?(Math.sin(j*12.9+t*41)*ruido):0));c.getPointAt(u,p);
          sc.setScalar(vis*tam*(0.75+0.5*I*brillo));m4.compose(p,q,sc);elec.setMatrixAt(i++,m4);}});
      if(verCable){const d=amp*2.2*Math.cos(th);const N=36;for(let j=0;j<N&&i<NE;j++){let u=frac(j/N+d);c0(u,p);sc.setScalar(vis*tam*0.9);m4.compose(p,q,sc);elec.setMatrixAt(i++,m4);}}
      elec.count=i;elec.instanceMatrix.needsUpdate=true;},
    jalar(mano){if(!mano){jaladera.position.copy(jalBase);cuerda.visible=false;return;}
      arranc.updateMatrixWorld(true);const p=arranc.worldToLocal(mano.clone());jaladera.position.copy(p);
      const a=jalBase.clone().add(V3(-0.02,-0.01,0)),d=p.clone().sub(a);const L=d.length();
      cuerda.visible=L>0.012;cuerda.position.copy(a).addScaledVector(d,0.5);cuerda.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());cuerda.scale.set(1,L,1);},
    vibrar(amp,t){const g=partes.motor.g;g.position.y=partes.motor.base.p.y+Math.sin(t*90)*amp*0.6;g.rotation.z=Math.sin(t*77)*amp*2;
      for(const n of ['carcasa','estator','rotor','tapaAlt']){const P=partes[n];P.g.position.y=P.base.p.y+Math.sin(t*90)*amp*0.6;}
      partes.tanque.g.position.y=partes.tanque.base.p.y+Math.sin(t*90+1)*amp*0.4;},
    normalPanel(out=V3(0,0,0)){root.updateMatrixWorld(true);return out.set(1,0,0).transformDirection(panel.matrixWorld);},
    punto(nombre,out=V3(0,0,0)){root.updateMatrixWorld(true);
      switch(nombre){
        case 'jaladera':return jaladera.localToWorld(out.set(0,0,0));
        case 'bujia':return bujia.localToWorld(out.set(0,0.03,0));
        case 'piston':return piston.localToWorld(out.set(0,0.03,0));
        case 'cigueñal':return motor.localToWorld(out.set(0,0,0.03));
        case 'motor':return motor.localToWorld(out.set(0,0.1,0));
        case 'alternador':return carcasa.localToWorld(out.set(0,0.06,0.12));
        case 'rotor':case 'iman':return rotor.localToWorld(out.set(0,0.035,Z1+0.002));
        case 'bobina':return estator.localToWorld(out.set(0,RB+0.005,ZB+0.016));
        case 'bobinaLado':return estator.localToWorld(out.set(RB+0.006,0,(Z0+Z1)/2));
        case 'estator':return estator.localToWorld(out.set(0,RO,(Z0+Z1)/2));
        case 'panel':return panel.localToWorld(out.set(0.012,0.05,0.0));
        case 'toma0':case 'toma1':case 'toma2':case 'toma3':{const tk=tomas[+nombre[4]];return tk.g.localToWorld(out.set(0.006,tk.dy,0));}
        case 'voltimetro':return volt.localToWorld(out.set(0.005,0,0));
        case 'regulador':return regBrazo.localToWorld(out.set(0.004,0.08,0));
        case 'carburador':case 'acelerador':return carb.localToWorld(out.set(0,0.0,0));
        case 'mofle':return mofle.localToWorld(out.set(-0.04,0.02,0));
        case 'escape':return mofle.localToWorld(out.set(-0.085,-0.038,0.06));
        case 'tanque':return tanque.localToWorld(out.set(0,0.07,0));
        case 'tapon':return tapon.localToWorld(out.set(0,0.015,0));
        case 'filtro':return filtro.localToWorld(out.set(0.03,0,0));
        case 'llama':return cil.localToWorld(out.set(0,0.15,0));
        case 'cable':return root.localToWorld(out.set(0.13,0.31,0.122));
        default:return root.localToWorld(out.set(0,0.35,0));}}};
  function c0(u,p){rutaCable.getPointAt(u,p);}
  return api;}
