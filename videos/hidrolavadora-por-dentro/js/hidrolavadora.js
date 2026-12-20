/* Hidrolavadora a gasolina genérica (sin marcas), modelada a partir de la distribución típica:
   chasis tubular naranja, motor de 4 tiempos con eje horizontal, bomba axial de aluminio acoplada directo al cigüeñal,
   válvula de descarga (unloader), manguera de alta presión, pistola, lanza y boquillas de colores.
   Coordenadas locales (metros): y arriba, +x frente (patas), -x atrás (ruedas y manubrio), +z lado de la bomba.
   Interiores: pistón, biela, cigüeñal, bujía, válvulas; plato inclinado, 3 émbolos, válvulas de retención y agua.
*/
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI,TAU=PI*2;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);
const frac=x=>x-Math.floor(x);

/* materiales base (cada parte clona los suyos para poder resaltarla o volverla fantasma) */
const BASE={
  naranja:{color:0xf26a1b,roughness:0.42,metalness:0.15},
  negro:{color:0x1b1c1f,roughness:0.5,metalness:0.25},
  negroBrillo:{color:0x16171a,roughness:0.28,metalness:0.2},
  plastico:{color:0x202124,roughness:0.62,metalness:0.0},
  goma:{color:0x161616,roughness:0.92,metalness:0.0},
  aluminio:{color:0xc9ccd1,roughness:0.32,metalness:0.85},
  aluminioOsc:{color:0x9a9fa6,roughness:0.38,metalness:0.8},
  laton:{color:0xd4a548,roughness:0.28,metalness:0.95},
  acero:{color:0xb8bcc2,roughness:0.22,metalness:0.95},
  aceroOsc:{color:0x6d7178,roughness:0.35,metalness:0.9},
  ceramica:{color:0xf2f0ea,roughness:0.25,metalness:0.0},
  rojo:{color:0xd8282a,roughness:0.45,metalness:0.1},
  gris:{color:0x3a3d42,roughness:0.55,metalness:0.4},
  cobre:{color:0xc8743f,roughness:0.3,metalness:0.9},
  vidrioAgua:{color:0x8fd3ff,roughness:0.05,metalness:0.0,transparent:true,opacity:0.28,depthWrite:false},
};
function M(nombre,extra={}){return new THREE.MeshStandardMaterial({...BASE[nombre],...extra});}

function malla(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function grp(parent,pos=[0,0,0],nombre=''){const g=new THREE.Group();g.position.set(...pos);g.name=nombre;parent.add(g);return g;}
const rbox=(w,h,d,r=0.01,s=3)=>new RoundedBoxGeometry(w,h,d,s,r);

/* tubo con esquinas redondeadas a partir de una polilínea */
function curvaRedondeada(pts,rc){const path=new THREE.CurvePath();let prev=pts[0].clone();
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1];
    const d1=b.clone().sub(a),d2=c.clone().sub(b);const l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();
    const r=Math.min(rc,l1*0.48,l2*0.48);const p1=b.clone().addScaledVector(d1,-r),p2=b.clone().addScaledVector(d2,r);
    if(prev.distanceTo(p1)>1e-5)path.add(new THREE.LineCurve3(prev.clone(),p1.clone()));
    path.add(new THREE.QuadraticBezierCurve3(p1.clone(),b.clone(),p2.clone()));prev=p2;}
  path.add(new THREE.LineCurve3(prev.clone(),pts[pts.length-1].clone()));return path;}
function tubo(parent,pts,radio,mat,rc=0.05,seg=200){const c=curvaRedondeada(pts,rc);const g=new THREE.TubeGeometry(c,seg,radio,14,false);return malla(parent,g,mat);}

/* resorte helicoidal de largo 1 en +z (se escala en z) */
function resorteGeo(r,vueltas,grosor){const pts=[];const n=vueltas*24;for(let i=0;i<=n;i++){const a=i/24*TAU;pts.push(V3(Math.cos(a)*r,Math.sin(a)*r,i/n));}
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*2,grosor,6,false);}

/* textura de la placa frontal */
function texPlaca(){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
  x.fillStyle='#141416';x.fillRect(0,0,512,128);x.strokeStyle='#f26a1b';x.lineWidth=6;x.strokeRect(8,8,496,112);
  x.fillStyle='#ffffff';x.font='900 58px "Inter Display", Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('3300 PSI',190,66);
  x.fillStyle='#f26a1b';x.font='800 40px "Inter Display", Inter, sans-serif';x.fillText('2.5 GPM',410,68);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
/* rejilla del mofle */
function texRejilla(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#4a4d52';x.fillRect(0,0,256,256);
  x.fillStyle='#121315';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(16+i*32+(j%2)*16,16+j*32,8,0,7);x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}

export function crearHidrolavadora(){
  const root=new THREE.Group();root.name='hidrolavadora';
  const partes={};// nombre → {g, base:{p,r}, exp:{p,r}, delay}
  const parte=(nombre,parent,pos,exp,rotExp=[0,0,0],delay=0)=>{const g=grp(parent,pos,nombre);partes[nombre]={g,base:{p:g.position.clone(),r:g.rotation.clone()},exp:{p:V3(...exp),r:new THREE.Euler(...rotExp)},delay,mats:[]};return g;};

  /* ---------- chasis ---------- */
  const marco=parte('marco',root,[0,0,0],[0,-0.02,0],[0,0,0],0);
  const mNar=M('naranja');
  [-1,1].forEach(s=>{const z=s*0.21;
    tubo(marco,[V3(0.37,0.03,z),V3(0.36,0.13,z),V3(-0.2,0.13,z),V3(-0.31,0.24,z),V3(-0.335,0.84,z),V3(-0.345,0.94,s*0.12)],0.017,mNar,0.06);});
  tubo(marco,[V3(-0.345,0.94,-0.12),V3(-0.345,0.94,0.12)],0.017,mNar,0.01,10);
  malla(marco,new THREE.CylinderGeometry(0.026,0.026,0.26,20),M('goma'),[-0.345,0.94,0],[PI/2,0,0]);// puño de espuma
  tubo(marco,[V3(0.365,0.11,-0.21),V3(0.365,0.11,0.21)],0.016,mNar,0.01,10);// travesaño frontal
  tubo(marco,[V3(-0.33,0.5,-0.21),V3(-0.33,0.5,0.21)],0.015,mNar,0.01,10);// travesaño medio
  [-1,1].forEach(s=>malla(marco,rbox(0.05,0.03,0.05,0.008),M('goma'),[0.37,0.015,s*0.21]));// patas de goma
  // gancho de manguera atrás
  tubo(marco,[V3(-0.34,0.62,0),V3(-0.42,0.62,0),V3(-0.44,0.66,0)],0.012,mNar,0.02,30);
  malla(marco,rbox(0.36,0.012,0.4,0.004),M('gris'),[0.03,0.147,0]);// placa base del motor
  // placa frontal con especificaciones
  const pl=malla(marco,new THREE.PlaneGeometry(0.28,0.075),new THREE.MeshStandardMaterial({map:texPlaca(),roughness:0.45}),[0.385,0.2,0],[0,PI/2,0]);
  malla(marco,rbox(0.01,0.08,0.29,0.004),M('negro'),[0.379,0.2,0]);
  // soportes de la placa
  [-1,1].forEach(s=>malla(marco,new THREE.BoxGeometry(0.02,0.08,0.012),M('aceroOsc'),[0.372,0.165,s*0.12]));
  // portaboquillas en el poste izquierdo
  const porta=parte('porta',marco,[-0.35,0.76,-0.215],[0,0.05,-0.12],[0,0,0],0.2);
  malla(porta,rbox(0.05,0.16,0.035,0.008),M('plastico'),[0,0,0]);
  [[0x2fbf4a,0.055],[0xf4f4f4,0.02],[0xffcf1f,-0.015],[0xe02626,-0.05]].forEach(([c,y])=>{malla(porta,new THREE.CylinderGeometry(0.009,0.011,0.026,14),new THREE.MeshStandardMaterial({color:c,roughness:0.4}),[0.028,y,0],[0,0,PI/2]);});
  // eje trasero
  malla(marco,new THREE.CylinderGeometry(0.011,0.011,0.62,12),M('aceroOsc'),[-0.27,0.125,0],[PI/2,0,0]);
  [-1,1].forEach(s=>malla(marco,rbox(0.05,0.1,0.02,0.006),mNar,[-0.27,0.165,s*0.21]));

  /* ---------- ruedas ---------- */
  const rueda=(s)=>{const g=parte(s>0?'ruedaR':'ruedaL',root,[-0.27,0.125,s*0.305],[0,0.02,s*0.22],[0,0,0],0.05);
    const perfil=[];const R=0.125,w=0.078;for(let i=0;i<=20;i++){const a=-PI/2+i/20*PI;perfil.push(new THREE.Vector2(R-0.035+Math.cos(a)*0.035,Math.sin(a)*w/2));}
    const llanta=new THREE.LatheGeometry(perfil,48);llanta.rotateX(PI/2);
    const ll=malla(g,llanta,M('goma'));ll.rotation.x=0;
    // tacos de la llanta
    const taco=new THREE.BoxGeometry(0.016,0.007,0.05);const tm=M('goma');
    for(let i=0;i<28;i++){const a=i/28*TAU;const m=malla(g,taco,tm,[Math.cos(a)*(R-0.0015),Math.sin(a)*(R-0.0015),0],[0,0,a+PI/2]);m.rotation.y=(i%2?0.35:-0.35);}
    malla(g,new THREE.CylinderGeometry(0.07,0.07,0.06,32),M('negro',{roughness:0.4}),[0,0,0],[PI/2,0,0]);
    malla(g,new THREE.CylinderGeometry(0.03,0.03,0.068,24),M('acero'),[0,0,0],[PI/2,0,0]);
    for(let i=0;i<5;i++){const a=i/5*TAU;malla(g,new THREE.CylinderGeometry(0.009,0.009,0.064,10),M('aceroOsc'),[Math.cos(a)*0.048,Math.sin(a)*0.048,0],[PI/2,0,0]);}
    g.userData.R=R;return g;};
  const ruedaL=rueda(-1),ruedaR=rueda(1);

  /* ---------- motor ---------- */
  const OM=V3(0.03,0.235,-0.02);// centro del cigüeñal
  const motor=parte('motor',root,[OM.x,OM.y,OM.z],[0,0.16,0],[0,0,0],0.0);
  const A=V3(Math.sin(0.35),Math.cos(0.35),0),Bv=V3(Math.cos(0.35),-Math.sin(0.35),0);// eje del cilindro y perpendicular
  const cilPos=(s,b=0)=>A.clone().multiplyScalar(s).addScaledVector(Bv,b);
  const qCil=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),A);
  const mNeg=M('negro');
  const carter=malla(motor,rbox(0.25,0.17,0.22,0.03),mNeg,[0,0.005,0]);
  // cilindro con aletas
  const cil=grp(motor,[0,0,0],'cilindro');cil.quaternion.copy(qCil);
  malla(cil,new THREE.CylinderGeometry(0.052,0.058,0.11,28),M('gris'),[0,0.12,0]);
  for(let i=0;i<7;i++)malla(cil,rbox(0.15,0.007,0.13,0.003,2),M('gris'),[0.005,0.08+i*0.013,0]);
  const culata=malla(cil,rbox(0.13,0.06,0.13,0.012),M('gris'),[0.005,0.185,0]);
  const tapaV=parte('tapaValvulas',cil,[0.005,0.23,0],[0,0.16,0],[0,0,0.3],0.25);
  malla(tapaV,rbox(0.12,0.035,0.11,0.012),M('negroBrillo'));
  [-1,1].forEach(s=>malla(tapaV,new THREE.CylinderGeometry(0.008,0.008,0.012,10),M('acero'),[s*0.045,0.02,0.035]));
  // bujía (sobre la culata, del lado frontal)
  const bujia=parte('bujia',cil,[0.075,0.19,0.0],[0.12,0.06,0],[0,0,-0.8],0.3);bujia.rotation.z=-1.05;
  malla(bujia,new THREE.CylinderGeometry(0.008,0.009,0.03,14),M('ceramica'),[0,0.03,0]);
  malla(bujia,new THREE.CylinderGeometry(0.011,0.011,0.012,6),M('acero'),[0,0.008,0]);
  malla(bujia,new THREE.CylinderGeometry(0.012,0.01,0.032,14),M('goma'),[0,0.058,0]);// capuchón
  tubo(bujia,[V3(0,0.07,0),V3(0,0.1,0),V3(-0.05,0.12,0.02),V3(-0.09,0.06,0.06)],0.0045,M('goma'),0.03,40);
  // tanque de gasolina
  const tanque=parte('tanque',motor,[-0.04,0.235,0],[0.12,0.3,0.02],[0,0.3,0.25],0.08);
  malla(tanque,rbox(0.3,0.13,0.24,0.045,4),M('negroBrillo'),[0,0,0]);
  const tapon=parte('tapon',tanque,[0.06,0.075,0.05],[0,0.18,0],[0,PI,0],0.3);
  malla(tapon,new THREE.CylinderGeometry(0.04,0.042,0.028,24),M('plastico'));
  for(let i=0;i<12;i++){const a=i/12*TAU;malla(tapon,new THREE.BoxGeometry(0.008,0.026,0.01),M('plastico'),[Math.cos(a)*0.041,0,Math.sin(a)*0.041],[0,-a,0]);}
  // arrancador retráctil (lado -z)
  const arranc=parte('arrancador',motor,[-0.01,0.03,-0.115],[0,0.02,-0.26],[0,0,0.4],0.12);
  const domo=malla(arranc,new THREE.SphereGeometry(0.115,40,16,0,TAU,0,PI*0.32),M('negroBrillo'),[0,0,0.045],[-PI/2,0,0],[1,1,0.9]);
  malla(arranc,new THREE.CylinderGeometry(0.118,0.118,0.03,40),mNeg,[0,0,0.012],[PI/2,0,0]);
  for(let i=0;i<10;i++){const a=i/10*TAU;malla(arranc,new THREE.BoxGeometry(0.012,0.04,0.008),M('negro'),[Math.cos(a)*0.06,Math.sin(a)*0.06,-0.025],[0,0,a]);}
  const jaladera=grp(arranc,[0.07,0.075,-0.05],'jaladera');const jalBase=jaladera.position.clone();
  malla(jaladera,new THREE.CapsuleGeometry(0.014,0.07,6,12),M('plastico'),[0,0,0],[0,0,PI/2]);
  const cuerda=malla(arranc,new THREE.CylinderGeometry(0.0068,0.0068,1,8),new THREE.MeshStandardMaterial({color:0xd8361f,roughness:0.7}),[0,0,0]);cuerda.visible=false;cuerda.userData.fijo=true;
  // filtro de aire (frente, lado -z)
  const filtro=parte('filtro',motor,[0.17,0.1,-0.07],[0.26,0.12,-0.12],[0.3,0,-0.4],0.15);
  malla(filtro,rbox(0.07,0.14,0.13,0.02),M('negroBrillo'));
  for(let i=0;i<4;i++)malla(filtro,new THREE.BoxGeometry(0.075,0.006,0.11),M('negro'),[0.004,-0.04+i*0.027,0]);
  // mofle (frente, lado +z)
  const mofle=parte('mofle',motor,[0.2,0.08,0.06],[0.3,0.06,0.14],[0,0.4,0.3],0.18);
  const rej=texRejilla();rej.repeat.set(2,1.5);
  malla(mofle,rbox(0.085,0.11,0.13,0.02),new THREE.MeshStandardMaterial({map:rej,roughness:0.5,metalness:0.6}));
  malla(mofle,new THREE.CylinderGeometry(0.012,0.012,0.04,12),M('aceroOsc'),[0.05,-0.03,0.05],[0,0,PI/2]);
  // interruptor rojo y palanca del ahogador
  malla(motor,new THREE.CylinderGeometry(0.014,0.016,0.02,16),M('rojo'),[0.13,0.02,-0.1],[0,0,PI/2]);
  malla(motor,rbox(0.03,0.012,0.012,0.003),M('plastico'),[0.13,-0.02,-0.1]);
  // volante (interno, bajo el arrancador)
  const volante=parte('volante',motor,[0,0,-0.095],[0,0.02,-0.17],[0,0,0],0.1);
  const vol=grp(volante,[0,0,0],'volGiro');
  malla(vol,new THREE.CylinderGeometry(0.095,0.095,0.016,36),M('aceroOsc'),[0,0,0],[PI/2,0,0]);
  for(let i=0;i<12;i++){const a=i/12*TAU;malla(vol,new THREE.BoxGeometry(0.004,0.05,0.02),M('aceroOsc'),[Math.cos(a)*0.065,Math.sin(a)*0.065,-0.012],[0,0,a]);}
  malla(vol,new THREE.BoxGeometry(0.03,0.02,0.018),M('gris'),[0.08,0,0]);// imán
  // bobina de encendido junto al volante
  malla(motor,rbox(0.03,0.04,0.025,0.005),M('cobre'),[0.0,0.115,-0.085]);

  /* ---------- interiores del motor ---------- */
  const rc=0.027,Lb=0.085;
  const cig=grp(motor,[0,0,0],'cigueñal');// gira en z
  const mAce=M('acero');
  malla(cig,new THREE.CylinderGeometry(0.012,0.012,0.36,18),mAce,[0,0,0.07],[PI/2,0,0]);// muñones + eje de toma de fuerza
  [-1,1].forEach(s=>{const web=grp(cig,[0,0,s*0.022]);
    malla(web,new THREE.CylinderGeometry(0.045,0.045,0.012,30),M('acero',{color:0x9aa0a8}),[-A.x*0.008,-A.y*0.008,0],[PI/2,0,0]);
    malla(web,new THREE.CylinderGeometry(0.019,0.019,0.012,20),M('aceroOsc'),[A.x*rc,A.y*rc,0],[PI/2,0,0]);});
  malla(cig,new THREE.CylinderGeometry(0.011,0.011,0.05,16),mAce,[A.x*rc,A.y*rc,0],[PI/2,0,0]);// muñequilla
  // biela
  const biela=grp(motor,[0,0,0],'biela');
  malla(biela,new THREE.CylinderGeometry(0.019,0.019,0.016,22),M('aluminioOsc'),[0,0,0],[PI/2,0,0]);
  malla(biela,rbox(0.016,Lb,0.012,0.004),M('aluminioOsc'),[0,Lb/2,0]);
  malla(biela,new THREE.CylinderGeometry(0.012,0.012,0.016,18),M('aluminioOsc'),[0,Lb,0],[PI/2,0,0]);
  // pistón
  const piston=grp(motor,[0,0,0],'piston');piston.quaternion.copy(qCil);
  malla(piston,new THREE.CylinderGeometry(0.034,0.034,0.042,30),M('aluminio'),[0,0.008,0]);
  for(let i=0;i<3;i++)malla(piston,new THREE.TorusGeometry(0.0342,0.0016,6,30),M('aceroOsc'),[0,0.02-i*0.0065,0],[PI/2,0,0]);
  malla(piston,new THREE.CylinderGeometry(0.006,0.006,0.07,10),mAce,[0,0,0],[PI/2,0,0]);
  // camisa del cilindro (interior, vidrio tenue para ver el pistón en modo rayos X)
  const camisa=malla(cil,new THREE.CylinderGeometry(0.036,0.036,0.1,30,1,true),new THREE.MeshStandardMaterial({color:0xaab4c0,roughness:0.2,metalness:0.6,transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}),[0,0.11,0]);
  camisa.visible=false;
  // válvulas (admisión y escape)
  const valv=[];[-1,1].forEach(s=>{const g=grp(cil,[s*0.018,0.165,0],'valvula');
    malla(g,new THREE.CylinderGeometry(0.013,0.006,0.005,18),mAce,[0,-0.01,0]);
    malla(g,new THREE.CylinderGeometry(0.0028,0.0028,0.06,8),mAce,[0,0.02,0]);
    const r=malla(g,resorteGeo(0.008,6,0.0014),M('aceroOsc'),[0,0.03,0],[-PI/2,0,0],[1,1,0.025]);
    valv.push({g,base:g.position.y,s});});
  // llama de combustión y chispa
  let llamaMat=new THREE.MeshBasicMaterial({color:0xffa22e,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const llama=malla(cil,new THREE.SphereGeometry(0.034,24,16),llamaMat,[0,0.152,0],[0,0,0],[1,0.4,1]);llama.castShadow=false;
  let chispaMat=new THREE.MeshBasicMaterial({color:0xcfe9ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const chispa=malla(cil,new THREE.SphereGeometry(0.008,12,10),chispaMat,[0.022,0.158,0]);chispa.castShadow=false;
  const luzComb=new THREE.PointLight(0xff9a3a,0,0.6,2);luzComb.position.copy(cilPos(0.15));motor.add(luzComb);

  /* ---------- bomba axial ---------- */
  const OB=V3(OM.x,OM.y,OM.z+0.11);// cara del cárter: inicio de la bomba
  const bomba=parte('bomba',root,[OB.x,OB.y,OB.z],[0,0.0,0.36],[0,0,0],0.1);
  const mAl=M('aluminio');
  malla(bomba,rbox(0.13,0.13,0.016,0.012),mAl,[0,0,0.008]);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>malla(bomba,new THREE.CylinderGeometry(0.007,0.007,0.02,8),M('acero'),[a*0.05,b*0.05,0.016],[PI/2,0,0]));
  const cuerpoB=malla(bomba,new THREE.CylinderGeometry(0.06,0.062,0.095,40),mAl,[0,0,0.062],[PI/2,0,0]);
  const cabezal=parte('cabezal',bomba,[0,0,0.145],[0,0,0.14],[0,0,0],0.25);
  malla(cabezal,rbox(0.13,0.13,0.07,0.014),M('aluminio',{color:0xd2d5d9}),[0,0,0]);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>malla(cabezal,new THREE.CylinderGeometry(0.008,0.008,0.012,6),M('acero'),[a*0.048,b*0.048,0.037],[PI/2,0,0]));
  // conexión de entrada (manguera de jardín), latón, abajo
  const entrada=parte('entrada',cabezal,[0,-0.065,-0.005],[0,-0.1,0],[0,0,0],0.35);
  malla(entrada,new THREE.CylinderGeometry(0.017,0.017,0.05,20),M('laton'),[0,-0.025,0]);
  malla(entrada,new THREE.CylinderGeometry(0.022,0.022,0.016,6),M('laton'),[0,-0.03,0]);
  for(let i=0;i<4;i++)malla(entrada,new THREE.TorusGeometry(0.017,0.002,6,20),M('laton'),[0,-0.04-i*0.006,0],[PI/2,0,0]);
  // descarga (unloader) arriba, latón con tapa negra
  const descarga=parte('descarga',cabezal,[0,0.065,-0.005],[0,0.16,0],[0,0,0],0.4);
  malla(descarga,new THREE.CylinderGeometry(0.02,0.02,0.07,22),M('laton'),[0,0.035,0]);
  malla(descarga,new THREE.CylinderGeometry(0.022,0.022,0.012,6),M('laton'),[0,0.008,0]);
  malla(descarga,new THREE.CylinderGeometry(0.019,0.021,0.022,20),M('plastico'),[0,0.08,0]);
  // salida de alta presión (hacia atrás, -x)
  const salida=parte('salida',cabezal,[-0.065,0.03,-0.005],[-0.1,0.04,0],[0,0,0],0.45);
  malla(salida,new THREE.CylinderGeometry(0.014,0.014,0.04,18),M('laton'),[-0.02,0,0],[0,0,PI/2]);
  malla(salida,new THREE.CylinderGeometry(0.019,0.019,0.014,6),M('laton'),[-0.008,0,0],[0,0,PI/2]);
  // válvula térmica y entrada de jabón
  malla(cabezal,new THREE.CylinderGeometry(0.008,0.008,0.025,12),M('laton'),[0.04,0.03,0.045],[PI/2,0,0]);
  malla(cabezal,new THREE.CylinderGeometry(0.006,0.004,0.03,10),M('plastico'),[0.065,-0.03,0],[0,0,PI/2]);

  /* ---------- interiores de la bomba ---------- */
  const beta=0.26,rp=0.03;
  const plato=grp(bomba,[0,0,0.034],'plato');// gira en z con el cigüeñal
  const platoDisco=grp(plato,[0,0,0]);platoDisco.rotation.x=beta;
  malla(platoDisco,new THREE.CylinderGeometry(0.047,0.047,0.01,40),M('acero'),[0,0,0],[PI/2,0,0]);
  malla(platoDisco,new THREE.TorusGeometry(0.047,0.003,8,40),M('laton'),[0,0,0.004]);
  malla(plato,new THREE.CylinderGeometry(0.018,0.022,0.022,24),M('aceroOsc'),[0,0,-0.012],[PI/2,0,0]);
  const embolos=[],resortes=[];const alfas=[PI/2,PI/2+TAU/3,PI/2+2*TAU/3];
  alfas.forEach((a,k)=>{const e=grp(bomba,[Math.cos(a)*rp,Math.sin(a)*rp,0.08],'embolo'+k);
    malla(e,new THREE.CylinderGeometry(0.0068,0.0068,0.072,18),M('ceramica'),[0,0,0],[PI/2,0,0]);
    malla(e,new THREE.CylinderGeometry(0.012,0.012,0.006,18),M('aceroOsc'),[0,0,-0.033],[PI/2,0,0]);// retén del resorte
    embolos.push(e);
    const r=malla(bomba,resorteGeo(0.0105,7,0.0016),M('acero'),[Math.cos(a)*rp,Math.sin(a)*rp,0.05]);resortes.push(r);
    malla(bomba,new THREE.TorusGeometry(0.0085,0.003,8,18),M('goma'),[Math.cos(a)*rp,Math.sin(a)*rp,0.108]);// sellos
  });
  // canales de agua (vidrio azul tenue) en el cabezal
  const canales=grp(cabezal,[0,0,0],'canales');const mVid=M('vidrioAgua');
  alfas.forEach((a,k)=>{malla(canales,new THREE.CylinderGeometry(0.0095,0.0095,0.045,16,1,true),mVid,[Math.cos(a)*rp,Math.sin(a)*rp,-0.012],[PI/2,0,0]);});
  malla(canales,new THREE.TorusGeometry(0.052,0.0065,10,48),mVid,[0,0,-0.005]);// galería de entrada
  malla(canales,new THREE.TorusGeometry(rp,0.0058,10,40),mVid,[0,0,0.022]);// galería de salida
  // válvulas de retención (bolitas) por cámara
  const vEnt=[],vSal=[];const mBola=M('acero',{emissive:0x000000});
  alfas.forEach((a,k)=>{const c=Math.cos(a),s=Math.sin(a);
    const b1=malla(canales,new THREE.SphereGeometry(0.0052,14,10),mBola.clone(),[c*0.043,s*0.043,-0.005]);vEnt.push({m:b1,c,s});
    const b2=malla(canales,new THREE.SphereGeometry(0.0052,14,10),mBola.clone(),[c*rp,s*rp,0.013]);vSal.push({m:b2,c,s});
    malla(canales,new THREE.TorusGeometry(0.0055,0.0015,6,14),M('laton'),[c*0.047,s*0.047,-0.005],[0,PI/2,a]);// asiento
    malla(canales,new THREE.TorusGeometry(0.0055,0.0015,6,14),M('laton'),[c*rp,s*rp,0.008]);});
  // conducto de bypass (vuelve de la descarga a la entrada)
  const bypassCurva=new THREE.CatmullRomCurve3([V3(0.004,0.07,0.016),V3(0.03,0.072,0.014),V3(0.05,0.045,0.006),V3(0.048,0.018,-0.005)]);
  const bypass=malla(canales,new THREE.TubeGeometry(bypassCurva,40,0.0055,10,false),M('vidrioAgua',{color:0xffd36a,opacity:0.32}));
  // pistón de la descarga
  const descPist=grp(descarga,[0,0.03,0],'descPist');
  malla(descPist,new THREE.CylinderGeometry(0.009,0.009,0.02,14),M('acero'));
  const descRes=malla(descarga,resorteGeo(0.011,6,0.0015),M('acero'),[0,0.042,0],[-PI/2,0,0],[1,1,0.03]);

  /* agua: partículas instanciadas en coordenadas del cabezal */
  const NAG=170;const aguaGeo=new THREE.SphereGeometry(0.0042,10,8);
  const aguaMat=new THREE.MeshStandardMaterial({color:0x52b9ff,emissive:0x1b6fd6,emissiveIntensity:0.55,roughness:0.12,metalness:0});
  const agua=new THREE.InstancedMesh(aguaGeo,aguaMat,NAG);agua.count=0;agua.frustumCulled=false;cabezal.add(agua);
  const ca=a=>[Math.cos(a),Math.sin(a)];
  const ruta=pts=>new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'centripetal');
  const rutas={};
  rutas.entradaComun=ruta([[0,-0.13,-0.005],[0,-0.09,-0.005],[0,-0.06,-0.005],[0,-0.052,-0.005]]);
  alfas.forEach((a,k)=>{// de la galería de entrada a la cámara k
    const pts=[];const a0=-PI/2;let da=((a-a0+PI)%TAU+TAU)%TAU-PI;if(k===0)da=PI*0.999;
    for(let i=0;i<=10;i++){const aa=a0+da*i/10;pts.push([Math.cos(aa)*0.052,Math.sin(aa)*0.052,-0.005]);}
    pts.push([Math.cos(a)*0.04,Math.sin(a)*0.04,-0.005]);pts.push([Math.cos(a)*rp,Math.sin(a)*rp,-0.008]);pts.push([Math.cos(a)*rp,Math.sin(a)*rp,-0.02]);
    rutas['ent'+k]=ruta(pts);
    // de la cámara k a la galería de salida y hasta arriba (puerto de descarga)
    const q=[[Math.cos(a)*rp,Math.sin(a)*rp,-0.02],[Math.cos(a)*rp,Math.sin(a)*rp,0.0],[Math.cos(a)*rp,Math.sin(a)*rp,0.022]];
    let db=((PI/2-a+PI)%TAU+TAU)%TAU-PI;for(let i=1;i<=8;i++){const aa=a+db*i/8;q.push([Math.cos(aa)*rp,Math.sin(aa)*rp,0.022]);}
    if(k===0)q.push([0,rp+0.006,0.022]);
    rutas['sal'+k]=ruta(q);});
  rutas.salidaComun=ruta([[0,rp,0.022],[0,0.05,0.018],[0,0.07,0.012],[0,0.095,0.0],[-0.03,0.095,-0.002],[-0.065,0.095,-0.004],[-0.11,0.095,-0.005]]);
  rutas.bypass=ruta([[0,0.07,0.014],[0.03,0.072,0.014],[0.05,0.045,0.006],[0.048,0.018,-0.005],[0.045,-0.025,-0.005],[0.02,-0.048,-0.005]]);
  const largos={};for(const k in rutas)largos[k]=rutas[k].getLength();

  /* ---------- manguera enrollada en el gancho (vista de almacenamiento) ---------- */
  const rollo=parte('rollo',marco,[-0.43,0.5,0],[-0.14,0,0],[0,0,0],0.15);
  for(let i=0;i<4;i++)malla(rollo,new THREE.TorusGeometry(0.15-i*0.004,0.0085,8,48),M('goma'),[-i*0.006,0,(i-1.5)*0.018],[0,PI/2,0],[1,1.15,1]);

  /* ---------- registro de materiales por parte (para resaltar/fantasma) ---------- */
  const interiores=new Set([cig,biela,piston,llama,chispa,plato,...embolos,...resortes,canales,agua,descPist,descRes,camisa,vol,...valv.map(v=>v.g)]);
  const esInterior=o=>{let p=o;while(p){if(interiores.has(p))return true;p=p.parent;}return false;};
  // clonar materiales por malla para control individual
  root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.material=o.material.clone();o.userData.op0=o.material.opacity;o.userData.tr0=o.material.transparent;o.userData.dw0=o.material.depthWrite;o.userData.em0=o.material.emissive?o.material.emissive.clone():null;}});
  llamaMat=llama.material;chispaMat=chispa.material;
  const grupoParte=new Map();for(const n in partes)grupoParte.set(partes[n].g,n);
  const dueño=o=>{let p=o;while(p){if(grupoParte.has(p))return grupoParte.get(p);p=p.parent;}return null;};
  const cache={};for(const n in partes)cache[n]=[];
  root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!esInterior(o)&&!o.userData.fijo){const n=dueño(o);if(n)cache[n].push(o);}});
  const mallasDe=g=>cache[grupoParte.get(g)]||[];
  root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color)o.userData.col0=o.material.color.clone();});
  const VID=new THREE.Color(0xa8dcff);
  /* capa holográfica (borde brillante) para el modo rayos X: un material por parte */
  const holoV=`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`;
  const holoF=`uniform vec3 uC;uniform float uO;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float a=(0.035+pow(f,2.4)*0.75)*uO;gl_FragColor=vec4(uC*a,a);}`;
  const holo={};for(const n in partes){holo[n]=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(0x63c8ff)},uO:{value:0}},vertexShader:holoV,fragmentShader:holoF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
    for(const m of cache[n]){const ov=new THREE.Mesh(m.geometry,holo[n]);ov.visible=false;ov.castShadow=false;ov.receiveShadow=false;ov.renderOrder=2;ov.userData.holo=true;m.add(ov);m.userData.ov=ov;}}
  const setT=(m,tr)=>{if(m.material.transparent!==tr){m.material.transparent=tr;m.material.needsUpdate=true;}};

  /* ---------- API ---------- */
  const tmp=V3(0,0,0),tq=new THREE.Quaternion(),te=new THREE.Euler();
  const api={root,partes,motor,bomba,cabezal,cig,piston,biela,plato,embolos,ruedaL,ruedaR,jaladera,cuerda,arranc,OM,OB,A,rutas,largos,
    /* explosión: k 0..1 (con escalonamiento por parte) */
    explotar(k,opts={}){const st=opts.escalon??0.35;
      for(const n in partes){const P=partes[n];const kk=ease(cl((k-P.delay*st)/(1-st)));
        P.g.position.copy(P.base.p).addScaledVector(P.exp.p,kk);
        P.g.rotation.set(P.base.r.x+P.exp.r.x*kk,P.base.r.y+P.exp.r.y*kk,P.base.r.z+P.exp.r.z*kk);}},
    /* armado con rebote: k 0..1 desde explotada hasta armada; devuelve tiempos relativos de "clic" por parte */
    armar(k,opts={}){const st=opts.escalon??0.55;
      for(const n in partes){const P=partes[n];const d=1-P.delay;// las últimas en salir son las primeras en volver
        const u=cl((k-d*st)/(1-st));const back=u<1?1-(1-u)*(1-u)*(1+2.6*u):1;
        const kk=1-back;P.g.position.copy(P.base.p).addScaledVector(P.exp.p,kk);
        P.g.rotation.set(P.base.r.x+P.exp.r.x*kk,P.base.r.y+P.exp.r.y*kk,P.base.r.z+P.exp.r.z*kk);}},
    tiemposClic(st=0.55){const out=[];for(const n in partes){const d=1-partes[n].delay;out.push({n,k:d*st+(1-st)});}return out.sort((a,b)=>a.k-b.k);},
    /* explosión de una sola parte (k 0..1, sin escalonar) */
    explotarParte(n,k){const P=partes[n];if(!P)return;P.g.position.copy(P.base.p).addScaledVector(P.exp.p,k);
      P.g.rotation.set(P.base.r.x+P.exp.r.x*k,P.base.r.y+P.exp.r.y*k,P.base.r.z+P.exp.r.z*k);},
    /* brillo de los émbolos (interiores): arreglo de 3 valores 0..1 */
    brilloEmbolos(v,color=0xffb21e){const c=new THREE.Color(color);embolos.forEach((e,k)=>e.children.forEach(m=>{if(m.material&&m.material.emissive)m.material.emissive.copy(c).multiplyScalar((v[k]||0)*0.8);}));},
    /* arrancador: mano (Vector3 en mundo) jalando la cuerda; null = jaladera en su lugar */
    jalar(mano){if(!mano){jaladera.position.copy(jalBase);cuerda.visible=false;return;}
      arranc.updateMatrixWorld(true);const p=arranc.worldToLocal(mano.clone());jaladera.position.copy(p);
      const a=jalBase.clone().add(V3(-0.02,-0.01,0)),d=p.clone().sub(a);const L=d.length();
      cuerda.visible=L>0.012;cuerda.position.copy(a).addScaledVector(d,0.5);cuerda.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());cuerda.scale.set(1,L,1);},
    /* resaltar con color emisivo */
    resaltar(nombres,color,k){const c=new THREE.Color(color);for(const n of nombres){const P=partes[n];if(!P)continue;
      for(const m of mallasDe(P.g)){if(!m.material.emissive)continue;m.material.emissive.copy(m.userData.em0||new THREE.Color(0)).lerp(c,k*0.55);}}},
    /* volver fantasma (rayos X) */
    fantasma(nombres,k,minOp=0.1){for(const n of nombres){const P=partes[n];if(!P)continue;
      if(holo[n])holo[n].uniforms.uO.value=k;
      for(const m of mallasDe(P.g)){const op=lerp(m.userData.op0??1,minOp,k);m.material.opacity=op;setT(m,k>0.001||!!m.userData.tr0);m.material.depthWrite=k<0.5?m.userData.dw0:false;m.visible=op>0.012;
        if(m.userData.ov)m.userData.ov.visible=k>0.01;
        if(m.userData.col0)m.material.color.copy(m.userData.col0).lerp(VID,k*0.65);}}},
    ocultar(nombres,k){for(const n of nombres){const P=partes[n];if(!P)continue;for(const m of mallasDe(P.g)){m.material.opacity=lerp(m.userData.op0??1,0,k);setT(m,k>0.001||!!m.userData.tr0);m.material.depthWrite=k<0.3?m.userData.dw0:false;m.visible=k<0.99;if(m.userData.col0)m.material.color.copy(m.userData.col0);}}},
    rayosX(on){camisa.visible=on;vol.visible=!on;},
    /* ángulo del cigüeñal (rad): mueve pistón, biela, volante, plato y émbolos */
    angulo(th){cig.rotation.z=th;vol.rotation.z=th;
      const pin=V3(A.x*rc,A.y*rc,0).applyAxisAngle(V3(0,0,1),th);
      const pa=pin.dot(A);const perp=pin.clone().addScaledVector(A,-pa);const s=pa+Math.sqrt(Lb*Lb-perp.lengthSq());
      const pp=A.clone().multiplyScalar(s);piston.position.copy(pp);
      biela.position.copy(pin);const dir=pp.clone().sub(pin).normalize();biela.quaternion.setFromUnitVectors(V3(0,1,0),dir);
      // ciclo de 4 tiempos: 0=PMS de combustión; escape ψ∈[π,2π], admisión ψ∈[2π,3π]
      const psi=((th%(2*TAU))+2*TAU)%(2*TAU);
      const lift=(a,b)=>{if(psi<a-0.25||psi>b+0.25)return 0;return Math.sin(cl((psi-a+0.25)/(b-a+0.5))*PI);};
      valv[0].g.position.y=valv[0].base-lift(2*PI,3*PI)*0.006;valv[1].g.position.y=valv[1].base-lift(PI,2*PI)*0.006;
      // bomba: plato inclinado y émbolos
      plato.rotation.z=th;
      alfas.forEach((a,k)=>{const zf=0.034+rp*Math.tan(beta)*Math.cos(a-th-PI/2)+0.006;// cara del plato
        embolos[k].position.z=zf+0.039;const r=resortes[k];const z0=zf+0.004;r.position.z=z0;r.scale.z=Math.max(0.01,0.104-z0);});
      return {psi,s};},
    combustion(I){llamaMat.opacity=cl(I)*0.95;llama.scale.set(0.7+I*0.35,0.25+I*0.55,0.7+I*0.35);luzComb.intensity=I*0.05;},
    chispazo(I){chispaMat.opacity=cl(I);chispa.scale.setScalar(0.6+I*1.6);},
    /* válvulas de retención: estados 0..1 por cámara */
    valvulas(ent,sal){vEnt.forEach((v,k)=>{const o=ent[k];v.m.position.set(v.c*(0.043-o*0.004),v.s*(0.043-o*0.004),-0.005);v.m.material.emissive.setRGB(0.05*o,0.55*o,0.35*o);});
      vSal.forEach((v,k)=>{const o=sal[k];v.m.position.set(v.c*rp,v.s*rp,0.013+o*0.004);v.m.material.emissive.setRGB(0.05*o,0.55*o,0.35*o);});},
    descargaAbierta(k){descPist.position.y=0.03+k*0.014;descRes.scale.z=0.03-k*0.012;bypass.material.opacity=0.22+k*0.35;bypass.material.emissive.setRGB(0.4*k,0.3*k,0.05*k);},
    /* agua dentro de la bomba */
    agua(params){// params: {n:[n0,n1,n2] ciclos por cámara (continuos), salidaS, bypassS, entradaS, vis:0..1}
      const {vis=1}=params;let i=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=V3(1,1,1),p=V3(0,0,0);
      const poner=(curva,L,N,S,esc=1)=>{for(let j=0;j<N&&i<NAG;j++){let u=frac(j/N+S/L);const f=Math.min(1,u*8,(1-u)*8)*vis*esc;if(f<=0.02)continue;
        curva.getPointAt(u,p);sc.setScalar(f);m4.compose(p,q,sc);agua.setMatrixAt(i++,m4);}};
      const uin=n=>Math.floor(n)+ease(cl(frac(n)*2)),uout=n=>Math.floor(n)+ease(cl(frac(n)*2-1));
      let sumIn=0;params.n.forEach((n,k)=>{const sIn=uin(n)*0.022,sOut=uout(n)*0.022;sumIn+=sIn;
        poner(rutas['ent'+k],largos['ent'+k],16,sIn);poner(rutas['sal'+k],largos['sal'+k],12,sOut);});
      poner(rutas.entradaComun,largos.entradaComun,8,sumIn*0.5);
      if(params.salidaS!=null)poner(rutas.salidaComun,largos.salidaComun,18,params.salidaS,params.salidaVis??1);
      if(params.bypassS!=null)poner(rutas.bypass,largos.bypass,14,params.bypassS,params.bypassVis??1);
      agua.count=i;agua.instanceMatrix.needsUpdate=true;},
    /* vibración del motor encendido */
    vibrar(amp,t){root.children.forEach(()=>{});const g=partes.motor.g;g.position.y=partes.motor.base.p.y+Math.sin(t*90)*amp*0.6;g.rotation.z=Math.sin(t*77)*amp*2;
      partes.bomba.g.position.y=partes.bomba.base.p.y+Math.sin(t*90)*amp*0.6;},
    /* puntos útiles en el mundo */
    punto(nombre,out=V3(0,0,0)){root.updateMatrixWorld(true);
      switch(nombre){
        case 'salida':return salida.localToWorld(out.set(-0.04,0,0));
        case 'entrada':return entrada.localToWorld(out.set(0,-0.06,0));
        case 'jaladera':return jaladera.localToWorld(out.set(0,0,0));
        case 'bujia':return bujia.localToWorld(out.set(0,0.03,0));
        case 'piston':return piston.localToWorld(out.set(0,0.03,0));
        case 'cigueñal':return motor.localToWorld(out.set(0,0,0.03));
        case 'motor':return motor.localToWorld(out.set(0,0.12,0));
        case 'bomba':return bomba.localToWorld(out.set(0,0,0.09));
        case 'plato':return bomba.localToWorld(out.set(0,0,0.034));
        case 'embolos':return bomba.localToWorld(out.set(0,0.03,0.08));
        case 'valvulas':return cabezal.localToWorld(out.set(0.04,0.03,0.0));
        case 'descarga':return descarga.localToWorld(out.set(0,0.05,0));
        case 'interruptor':return motor.localToWorld(out.set(0.13,0.02,-0.1));
        case 'tanque':return tanque.localToWorld(out.set(0,0.08,0));
        case 'llama':return cil.localToWorld(out.set(0,0.15,0));
        default:return root.localToWorld(out.set(0,0.4,0));}},
    alfas,beta,rp};
  return api;}

/* ---------- pistola con lanza y boquilla ---------- */
export function crearPistola(colorBoquilla=0xffcf1f){
  const root=new THREE.Group();root.name='pistola';
  const mN=M('plastico'),mA=M('acero');
  // marco local: +x = hacia donde dispara, y arriba; el origen es el puño (donde va la mano derecha)
  malla(root,rbox(0.045,0.12,0.035,0.012),mN,[0,-0.01,0],[0,0,0.32]);// puño
  malla(root,rbox(0.2,0.045,0.04,0.014),mN,[0.07,0.06,0]);// cuerpo
  const gatillo=grp(root,[0.035,0.03,0]);malla(gatillo,rbox(0.014,0.07,0.02,0.005),M('gris'),[0.0,-0.035,0],[0,0,0.25]);
  malla(root,rbox(0.012,0.07,0.024,0.005),mN,[0.055,-0.015,0],[0,0,0.3]);// guarda
  malla(root,new THREE.CylinderGeometry(0.012,0.012,0.04,14),M('laton'),[-0.02,-0.08,0]);// conexión de la manguera
  // lanza
  const lanza=grp(root,[0.17,0.06,0]);
  malla(lanza,new THREE.CylinderGeometry(0.008,0.008,0.5,12),mA,[0.25,0,0],[0,0,PI/2]);
  malla(lanza,new THREE.CylinderGeometry(0.016,0.016,0.03,16),M('laton'),[0.0,0,0],[0,0,PI/2]);
  malla(lanza,new THREE.CylinderGeometry(0.014,0.014,0.03,16),mA,[0.5,0,0],[0,0,PI/2]);
  const boq=malla(lanza,new THREE.CylinderGeometry(0.009,0.012,0.024,14),new THREE.MeshStandardMaterial({color:colorBoquilla,roughness:0.4}),[0.525,0,0],[0,0,-PI/2]);
  // agarre de la lanza (mano izquierda)
  malla(lanza,new THREE.CylinderGeometry(0.016,0.016,0.11,14),M('goma'),[0.15,0,0],[0,0,PI/2]);
  return {root,gatillo,lanza,boq,
    punta(out=V3(0,0,0)){root.updateMatrixWorld(true);return lanza.localToWorld(out.set(0.54,0,0));},
    agarreIzq(out=V3(0,0,0)){root.updateMatrixWorld(true);return lanza.localToWorld(out.set(0.15,0,0));},
    entradaManguera(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.set(-0.02,-0.1,0));},
    direccion(out=V3(0,0,0)){root.updateMatrixWorld(true);return out.set(1,0,0).transformDirection(root.matrixWorld);},
    apretar(k){gatillo.rotation.z=k*0.3;}};}

/* ---------- manguera flexible (se reconstruye cada cuadro) ---------- */
export function crearManguera(radio=0.0085,color=0x111111){
  const mat=new THREE.MeshStandardMaterial({color,roughness:0.55,metalness:0.05});
  const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  return {mesh,actualizar(pts){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');mesh.geometry.dispose();mesh.geometry=new THREE.TubeGeometry(c,Math.max(24,pts.length*10),radio,8,false);return c;}};}

/* ---------- chorro de agua ---------- */
export function crearChorro(){
  const g=new THREE.Group();g.name='chorro';
  // núcleo del chorro: cono con sombreador aditivo de vetas
  const geo=new THREE.CylinderGeometry(1,1,1,24,24,true);geo.translate(0,0.5,0);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    uniforms:{uT:{value:0},uI:{value:1},uR0:{value:0.004},uR1:{value:0.05}},
    vertexShader:`uniform float uR0,uR1;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec3 p=position;float r=mix(uR0,uR1,pow(uv.y,0.8));p.xz*=r;vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uT,uI;varying vec2 vUv;varying vec3 vN;varying vec3 vV;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float fr=abs(dot(normalize(vN),normalize(vV)));float edge=pow(fr,1.5);
        float st=n(vec2(vUv.x*18.,vUv.y*6.-uT*28.))*0.6+n(vec2(vUv.x*40.,vUv.y*14.-uT*45.))*0.4;
        float a=(0.35+0.65*st)*edge*uI*(1.-smoothstep(0.85,1.,vUv.y))*smoothstep(0.,0.03,vUv.y);
        gl_FragColor=vec4(vec3(0.78,0.9,1.)*a*1.2,a);}`});
  const cono=new THREE.Mesh(geo,mat);cono.frustumCulled=false;g.add(cono);
  // gotas / rocío: instanciadas
  const N=260;const gg=new THREE.SphereGeometry(1,6,5);const gm=new THREE.MeshStandardMaterial({color:0xcfe8ff,roughness:0.15,transparent:true,opacity:0.6,emissive:0x5a8fbf,emissiveIntensity:0.12,depthWrite:false});
  const gotas=new THREE.InstancedMesh(gg,gm,N);gotas.frustumCulled=false;gotas.count=0;
  const rnd=i=>{const s=Math.sin(i*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
  const up=V3(0,1,0),q=new THREE.Quaternion(),m4=new THREE.Matrix4(),p=V3(0,0,0),sc=V3(1,1,1);
  return {grupo:g,gotas,
    /* o: origen (boquilla), dir: dirección, largo hasta el impacto, ancho del abanico, I: intensidad, t: tiempo, normalSuelo */
    actualizar(o,dir,largo,ancho,I,t){g.visible=I>0.01;gotas.visible=I>0.01;if(I<=0.01)return;
      g.position.copy(o);q.setFromUnitVectors(up,dir.clone().normalize());g.quaternion.copy(q);g.scale.set(1,largo,1);
      mat.uniforms.uT.value=t;mat.uniforms.uI.value=I;mat.uniforms.uR1.value=ancho/1;
      // salpicadura en el punto de impacto + rocío a lo largo
      const imp=o.clone().addScaledVector(dir.clone().normalize(),largo);let c=0;
      for(let i=0;i<N;i++){const life=0.55+rnd(i)*0.5;const ph=frac(t/life+rnd(i+7));
        let pos;let s;
        if(i<170){// salpicadura: arcos desde el impacto
          const a=rnd(i+3)*Math.PI*2,v=0.25+rnd(i+11)*0.9;const tt=ph*life;
          pos=p.set(imp.x+Math.cos(a)*v*tt*(0.6+ancho*6),imp.y+Math.max(0,(0.6+rnd(i+5)*0.9)*tt-4.9*tt*tt),imp.z+Math.sin(a)*v*tt*(0.6+ancho*6));
          s=(0.0025+rnd(i+13)*0.0035)*(1-ph)*I;}
        else{// rocío fino alrededor del chorro
          const u=rnd(i+17);pos=p.copy(o).lerp(imp,u);const a=rnd(i+19)*Math.PI*2,rr=ancho*u*(0.6+ph);pos.x+=Math.cos(a)*rr;pos.z+=Math.sin(a)*rr;pos.y+=ph*0.06;
          s=0.0014*(1-ph)*I;}
        if(s<0.0005)continue;sc.setScalar(s);m4.compose(pos,new THREE.Quaternion(),sc);gotas.setMatrixAt(c++,m4);}
      gotas.count=c;gotas.instanceMatrix.needsUpdate=true;}};}
