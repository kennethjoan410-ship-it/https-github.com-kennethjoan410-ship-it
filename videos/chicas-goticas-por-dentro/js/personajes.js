/* Personajes recurrentes del canal: DON CHEPE (el mecánico que sabe), LUPE (la curiosa que pregunta) y SOLEDAD (la gótica, adulta
   y muy seria). También está 'chepeGotico': el mismo Don Chepe con su cambio de estilo del episodio 3.
   Módulo reutilizable: cada video nuevo importa este archivo y anima a los personajes con poses y gestos.
   Unidades en metros. El personaje mira hacia +z; su mano derecha está en -x.
   Uso:
     const chepe=crearPersonaje('chepe'); scene.add(chepe.root);
     chepe.aplicar({t, pos:[x,z], yaw, pose:POSES.senalar, apunta:Vector3, mirar:Vector3, boca:0..1, cejas:{sube,enojo}, parpadeo:0..1, paso:fase|null});
   Los brazos usan cinemática inversa (IK) de dos huesos: cada pose dice dónde va cada mano respecto al hombro.
*/
import * as THREE from 'three';

const PI=Math.PI;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);

function mat(color,rough=0.72,metal=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});}
function add(parent,geo,material,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],sombra=true){
  const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);
  m.castShadow=sombra;m.receiveShadow=true;parent.add(m);return m;}
function grupo(parent,pos=[0,0,0]){const g=new THREE.Group();g.position.set(...pos);parent.add(g);return g;}
const Z=V3(0,0,1);
function orientar(obj,normal){obj.quaternion.setFromUnitVectors(Z,normal.clone().normalize());}

/* Textura pintada para el torso (ropa): u = alrededor (0.5 = frente), v = altura (arriba del lienzo = arriba del torso). */
function texturaTorso(pintar){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');pintar(x,c.width,c.height);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;return t;}

/* Perfil del torso (torno): cintura, panza, pecho, hombros */
function torsoGeo(alto,rCad,rPan,rPec,rHom,prof=0.8){
  const pts=[new THREE.Vector2(0.001,0)];const n=30;
  for(let i=0;i<=n;i++){const v=i/n;const y=v*alto;
    let r=lerp(rCad,rPan,Math.sin(cl(v/0.42)*PI/2));
    if(v>0.42)r=lerp(rPan,rPec,(v-0.42)/0.33);
    if(v>0.75)r=lerp(rPec,rHom,Math.sin((v-0.75)/0.25*PI/2));
    if(v>0.9)r*=Math.cos((v-0.9)/0.1*PI*0.45);
    pts.push(new THREE.Vector2(Math.max(r,0.001),y));}
  const g=new THREE.LatheGeometry(pts,56);
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*prof);g.computeVertexNormals();return g;}

/* parche de pelo en la nuca: centrado atrás (-z) */
function nucaGeo(r,ancho,arriba,abajo){return new THREE.SphereGeometry(r,36,20,1.5*PI-ancho/2,ancho,arriba,abajo-arriba);}

/* ---------- definiciones ---------- */
export const PERSONAJES={
  chepe:{nombre:'DON CHEPE',rol:'EL MECÁNICO',acento:'#e8402f',escala:1.0,
    piel:0xa8694a,pielOsc:0x8f573b,camisa:0xd9d3c6,overol:0x2f5ea6,overolOsc:0x244b88,botas:0x4a3427,suela:0x2a1d16,
    gorra:0xd4302b,pelo:0x57524d,bigote:0x3a3431,cejas:0x2e2825,
    torso:{alto:0.42,rCad:0.16,rPan:0.195,rPec:0.185,rHom:0.155,prof:0.84},cabezaR:0.215,piernaSep:0.088,hombroX:0.19,
    brazo:[0.16,0.15],pierna:[0.17,0.16],radioPierna:0.072,cadera:0.37,radioBrazo:0.043,mano:0.05},
  lupe:{nombre:'LUPE',rol:'LA CURIOSA',acento:'#33c27a',escala:0.95,
    piel:0xc98f68,pielOsc:0xb67a56,sudadera:0x2fa865,sudaderaOsc:0x23864f,jeans:0x35558f,jeansOsc:0x2b467a,tenis:0xf4f2ee,suela:0xff6b5a,
    pelo:0x2a1b14,liga:0xffc93c,cejas:0x2a1b14,
    torso:{alto:0.39,rCad:0.138,rPan:0.148,rPec:0.158,rHom:0.138,prof:0.8},cabezaR:0.212,piernaSep:0.076,hombroX:0.168,
    brazo:[0.155,0.145],pierna:[0.18,0.17],radioPierna:0.062,cadera:0.39,radioBrazo:0.046,mano:0.047},
  /* mujer adulta: más alta que Don Chepe, figura esbelta y ropa que la cubre completa */
  soledad:{nombre:'SOLEDAD',rol:'LA GÓTICA',acento:'#9b5cff',escala:1.05,
    piel:0xf4d9cb,pielOsc:0xe9c4b5,vestido:0x231d2d,vestidoOsc:0x17131e,encaje:0x6a4d8c,medias:0x2a2433,botas:0x1a161f,suela:0x0f0d13,plata:0xd4d8e2,
    pelo:0x1b1622,mechon:0x9a45f0,cejas:0x1c1622,labio:0x86123f,labioNat:0xd79a8d,sombraOjo:0x6b38a0,
    torso:{alto:0.415,rCad:0.13,rPan:0.099,rPec:0.129,rHom:0.113,prof:0.78},cabezaR:0.19,piernaSep:0.058,hombroX:0.141,
    brazo:[0.19,0.176],pierna:[0.258,0.248],radioPierna:0.045,cadera:0.568,radioBrazo:0.0355,mano:0.0395}
};
PERSONAJES.chepeGotico={...PERSONAJES.chepe,nombre:'DON CHEPE',rol:'¿GÓTICO?',acento:'#9b5cff',camisa:0x3b1530,overol:0x1c1922,overolOsc:0x121017,botas:0x17141b,suela:0x0c0b0e,
  gorra:0x1d1a23,pelo:0x1c1822,bigote:0x120f17,cejas:0x120f17};

/* ---------- poses ----------
   Cada mano: [x,y,z] respecto al hombro, en el marco del torso (x hacia afuera del lado de esa mano, y arriba, z al frente),
   y un "polo" que dice hacia dónde apunta el codo. dedo: índice extendido; pulgar: arriba. ola: mano que saluda (bit 1 derecha, 2 izquierda). */
export const POSES={
  reposo:   {L:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},R:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},spine:[0,0]},
  caderas:  {L:{m:[0.0,-0.235,0.0],p:[1,0,-0.4]},R:{m:[0.0,-0.235,0.0],p:[1,0,-0.4]},spine:[-0.04,0]},
  senalar:  {L:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},R:{m:[0.05,0.02,0.3],p:[0.3,-1,0]},spine:[0.02,0.08],dedo:[1,0]},
  senalarIzq:{L:{m:[0.05,0.02,0.3],p:[0.3,-1,0]},R:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},spine:[0.02,-0.08],dedo:[0,1]},
  saludar:  {L:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},R:{m:[0.1,0.2,0.06],p:[1,-0.6,0]},spine:[0,0],ola:1},
  saludarDos:{L:{m:[0.1,0.2,0.06],p:[1,-0.6,0]},R:{m:[0.1,0.2,0.06],p:[1,-0.6,0]},spine:[-0.02,0],ola:3},
  pensar:   {L:{m:[-0.06,-0.2,0.15],p:[0.6,-1,0]},R:{m:[-0.16,0.1,0.17],p:[0.6,-1,0]},spine:[0.03,0]},
  encoger:  {L:{m:[0.17,-0.15,0.15],p:[0.3,-1,-0.4]},R:{m:[0.17,-0.15,0.15],p:[0.3,-1,-0.4]},spine:[0,0]},
  festejo:  {L:{m:[0.1,0.31,0.03],p:[1,0,0]},R:{m:[0.1,0.31,0.03],p:[1,0,0]},spine:[-0.06,0]},
  pulgar:   {L:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},R:{m:[-0.06,-0.08,0.24],p:[0.5,-1,0]},spine:[0,0],pulgar:[1,0]},
  dedoArriba:{L:{m:[0.045,-0.29,0.03],p:[0.3,0,-1]},R:{m:[0.0,0.06,0.2],p:[0.6,-1,0]},spine:[-0.03,0],dedo:[1,0]},
  pistola:  {L:{m:[-0.17,-0.17,0.3],p:[0.5,-1,0]},R:{m:[-0.09,-0.21,0.2],p:[0.5,-1,-0.3]},spine:[0.04,0]},
  manos:    {L:{m:[0.1,-0.13,0.22],p:[0.4,-1,-0.3]},R:{m:[0.1,-0.13,0.22],p:[0.4,-1,-0.3]},spine:[0.02,0]},
  limpiar:  {L:{m:[-0.14,-0.2,0.2],p:[0.5,-1,0]},R:{m:[-0.14,-0.18,0.21],p:[0.5,-1,0]},spine:[0.02,0]},
  asombro:  {L:{m:[-0.07,0.13,0.13],p:[0.6,-1,0]},R:{m:[-0.07,0.13,0.13],p:[0.6,-1,0]},spine:[-0.04,0]},
  brazosCruzados:{L:{m:[-0.2,-0.13,0.15],p:[0.5,-1,0]},R:{m:[-0.19,-0.1,0.17],p:[0.5,-1,0]},spine:[-0.03,0]}
};

/* ---------- construcción ---------- */
export function crearPersonaje(id){
  const d=PERSONAJES[id];const root=new THREE.Group();root.name=id;
  const S=d.escala;const cuerpo=grupo(root);cuerpo.scale.setScalar(S);
  const P={};
  const piel=mat(d.piel,0.6),pielOsc=mat(d.pielOsc,0.62);
  const esChepe=id==='chepe'||id==='chepeGotico',gotico=id==='chepeGotico',esSole=id==='soledad',esLupe=id==='lupe';
  const ropaArriba=esChepe?mat(d.camisa,0.82):esSole?mat(d.vestido,0.86):mat(d.sudadera,0.88);
  const ropaPierna=esChepe?mat(d.overol,0.82):esSole?mat(d.medias,0.7):mat(d.jeans,0.8);
  const zap=esChepe?mat(d.botas,0.55):esSole?mat(d.botas,0.34):mat(d.tenis,0.5),suela=mat(d.suela,0.8);
  const plata=(esSole||gotico)?mat(0xaeb4c4,0.46,0.75):null;

  /* caderas y piernas */
  const caderas=grupo(cuerpo,[0,d.cadera,0]);P.caderas=caderas;
  const pierna=(lado)=>{const sx=lado==='L'?1:-1;const g=grupo(caderas,[sx*d.piernaSep,0,0]);
    const [lm,lp]=d.pierna,rp=d.radioPierna;
    add(g,new THREE.CapsuleGeometry(rp,lm-0.02,8,20),ropaPierna,[0,-lm/2+0.01,0]);
    const rod=grupo(g,[0,-lm,0]);
    add(rod,new THREE.CapsuleGeometry(rp*0.9,lp-0.05,8,20),ropaPierna,[0,-lp/2,0]);
    if(!esSole)add(rod,new THREE.CylinderGeometry(rp*0.98,rp*1.02,0.034,20),esChepe?mat(d.overolOsc,0.8):mat(d.jeansOsc,0.8),[0,-lp+0.04,0]);
    const pie=grupo(rod,[0,-lp,0]);
    if(esSole){// botas altas de plataforma con hebillas de plata
      add(rod,new THREE.CylinderGeometry(0.059,0.051,0.18,24),zap,[0,-lp+0.077,0]);add(rod,new THREE.TorusGeometry(0.059,0.006,8,26),zap,[0,-lp+0.167,0],[PI/2,0,0]);
      [0.02,0.07,0.12].forEach(y=>{add(rod,new THREE.TorusGeometry(0.0555,0.0048,6,24),mat(0x0d0b10,0.5),[0,-lp+y,0],[PI/2,0,0]);
        add(rod,new THREE.BoxGeometry(0.026,0.017,0.006),plata,[sx*0.012,-lp+y,0.0575]);});
      add(pie,new THREE.SphereGeometry(0.063,22,14),zap,[0,0.004,0.036],[0,0,0],[0.86,0.68,1.32]);
      add(pie,new THREE.CylinderGeometry(0.059,0.062,0.044,24),suela,[0,-0.038,0.03],[0,0,0],[0.95,1,1.44]);
      return {g,rod,pie};}
    add(pie,new THREE.SphereGeometry(esChepe?0.08:0.074,22,14),zap,[0,0.0,0.035],[0,0,0],[0.85,0.58,1.32]);
    add(pie,new THREE.CylinderGeometry(0.07,0.072,0.024,22),suela,[0,-0.03,0.035],[0,0,0],[0.95,1,1.4]);
    if(esLupe)add(pie,new THREE.TorusGeometry(0.03,0.006,6,16),mat(0xff6b5a,0.6),[0,0.02,0.075],[PI/2-0.6,0,0]);
    else add(pie,new THREE.TorusGeometry(0.034,0.007,6,16),mat(0x2a1d16,0.6),[0,0.02,0.07],[PI/2-0.6,0,0]);
    return {g,rod,pie};};
  P.piernaL=pierna('L');P.piernaR=pierna('R');

  /* torso */
  const spine=grupo(caderas,[0,-0.03,0]);P.spine=spine;
  const T=d.torso;
  const tex=texturaTorso((x,w,h)=>{
    if(esChepe){// camisa blanca arriba, overol azul con peto, tirantes, botones y bolsillo; trapo rojo atrás
      x.fillStyle=gotico?'#4a1a3c':'#f1ede3';x.fillRect(0,0,w,h);
      const azul=gotico?'#1d1a24':'#2f5ea6',azulOsc=gotico?'#100e15':'#244b88';x.fillStyle=azul;x.fillRect(0,h*0.5,w,h*0.5);
      x.beginPath();x.moveTo(w*0.37,h*0.52);x.lineTo(w*0.385,h*0.2);x.lineTo(w*0.615,h*0.2);x.lineTo(w*0.63,h*0.52);x.closePath();x.fill();
      x.fillRect(w*0.39,0,w*0.045,h*0.22);x.fillRect(w*0.565,0,w*0.045,h*0.22);// tirantes al frente
      x.beginPath();x.moveTo(w*0.02,h*0.52);x.lineTo(w*0.09,0);x.lineTo(w*0.14,0);x.lineTo(w*0.07,h*0.52);x.fill();// tirantes cruzados atrás
      x.beginPath();x.moveTo(w*0.98,h*0.52);x.lineTo(w*0.91,0);x.lineTo(w*0.86,0);x.lineTo(w*0.93,h*0.52);x.fill();
      x.strokeStyle=gotico?'rgba(176,120,255,.95)':'rgba(255,214,140,.7)';x.lineWidth=gotico?4:3;x.setLineDash([10,8]);
      x.beginPath();x.moveTo(w*0.395,h*0.24);x.lineTo(w*0.605,h*0.24);x.lineTo(w*0.615,h*0.5);x.moveTo(w*0.395,h*0.24);x.lineTo(w*0.385,h*0.5);x.stroke();
      x.beginPath();x.moveTo(0,h*0.55);x.lineTo(w,h*0.55);x.stroke();x.setLineDash([]);
      if(!gotico){x.fillStyle=azulOsc;x.fillRect(w*0.45,h*0.28,w*0.1,h*0.12);
        x.fillStyle='#ffcf3a';x.fillRect(w*0.525,h*0.21,w*0.01,h*0.1);x.fillStyle='#333';x.fillRect(w*0.525,h*0.2,w*0.01,h*0.02);}
      else{x.fillStyle='#b98aff';x.save();x.translate(w*0.5,h*0.36);x.scale(1.0,1.25);x.beginPath();x.arc(0,0,24,0.6,PI*2-0.6);x.quadraticCurveTo(-6,0,24*Math.cos(0.6),24*Math.sin(0.6));x.fill();
        [[20,-12,5],[26,8,3.5]].forEach(([a,b,r])=>{x.beginPath();for(let i=0;i<10;i++){const q=i*PI/5-PI/2,rr=i%2?r*0.45:r;x[i?'lineTo':'moveTo'](a+Math.cos(q)*rr,b+Math.sin(q)*rr);}x.fill();});x.restore();}// parche de luna y estrellas
      x.fillStyle=gotico?'#dfe3ec':'#ffd24a';[0.412,0.588].forEach(u=>{x.beginPath();x.arc(w*u,h*0.225,12,0,7);x.fill();x.strokeStyle=gotico?'#7d8494':'#b88a1a';x.lineWidth=3;x.stroke();});
      x.fillStyle=azulOsc;x.fillRect(w*0.94,h*0.62,w*0.06,h*0.16);x.fillRect(0,h*0.62,w*0.06,h*0.16);// bolsillos traseros
      x.fillStyle=gotico?'#7d3fd1':'#d63a33';x.fillRect(w*0.955,h*0.57,w*0.035,h*0.3);
    }else if(esSole){// vestido negro: corsé con varillas y cordón, y canesú de encaje morado
      x.fillStyle='#241d2f';x.fillRect(0,0,w,h);
      x.fillStyle='#3a2a50';x.fillRect(0,0,w,h*0.3);
      x.strokeStyle='rgba(170,125,225,.75)';x.lineWidth=2.5;for(let r=0;r<4;r++)for(let i=0;i<48;i++){const cx=(i+(r%2)*0.5)*w/48,cy=h*(0.03+r*0.066);x.beginPath();x.arc(cx,cy,w/96,0,PI);x.stroke();x.beginPath();x.arc(cx,cy+5,2.4,0,7);x.stroke();}
      x.fillStyle='#241d2f';for(let i=0;i<30;i++){x.beginPath();x.arc((i+0.5)*w/30,h*0.325,w/60,PI,0);x.fill();}
      x.strokeStyle='rgba(178,132,232,.9)';x.lineWidth=4;for(let i=0;i<30;i++){x.beginPath();x.arc((i+0.5)*w/30,h*0.325,w/60,PI,0);x.stroke();}
      x.fillStyle='#1a1522';x.fillRect(0,h*0.4,w,h*0.6);
      x.strokeStyle='rgba(122,86,168,.85)';x.lineWidth=5;for(let i=0;i<20;i++){const cx=i*w/20;x.beginPath();x.moveTo(cx,h*0.4);x.lineTo(cx,h);x.stroke();}
      x.fillStyle='#3a2a50';x.fillRect(0,h*0.385,w,h*0.03);
      x.strokeStyle='#cfd3de';x.lineWidth=5;for(let i=0;i<6;i++){const y0=h*(0.45+i*0.085);x.beginPath();x.moveTo(w*0.478,y0);x.lineTo(w*0.522,y0+h*0.07);x.moveTo(w*0.522,y0);x.lineTo(w*0.478,y0+h*0.07);x.stroke();}
      x.fillStyle='#e4e7ef';for(let i=0;i<7;i++)[0.474,0.526].forEach(u=>{x.beginPath();x.arc(w*u,h*(0.45+i*0.085),5.5,0,7);x.fill();});
    }else{// sudadera verde: bolsa canguro, cordones, rayo amarillo
      x.fillStyle='#2fa865';x.fillRect(0,0,w,h);
      x.fillStyle='#23864f';x.fillRect(0,h*0.9,w,h*0.1);
      x.beginPath();x.moveTo(w*0.37,h*0.88);x.lineTo(w*0.4,h*0.6);x.lineTo(w*0.6,h*0.6);x.lineTo(w*0.63,h*0.88);x.closePath();x.fillStyle='#2a9a5c';x.fill();
      x.strokeStyle='rgba(10,60,30,.5)';x.lineWidth=4;x.stroke();
      x.fillStyle='#f6f6f2';x.fillRect(w*0.468,h*0.03,w*0.008,h*0.27);x.fillRect(w*0.524,h*0.03,w*0.008,h*0.27);
      [0.472,0.528].forEach(u=>{x.beginPath();x.arc(w*u,h*0.31,8,0,7);x.fill();});
      x.fillStyle='#ffd23f';x.beginPath();x.moveTo(w*0.56,h*0.16);x.lineTo(w*0.585,h*0.16);x.lineTo(w*0.572,h*0.25);x.lineTo(w*0.59,h*0.25);x.lineTo(w*0.553,h*0.38);x.lineTo(w*0.562,h*0.28);x.lineTo(w*0.545,h*0.28);x.closePath();x.fill();
    }});
  const torso=add(spine,torsoGeo(T.alto,T.rCad,T.rPan,T.rPec,T.rHom,T.prof),new THREE.MeshStandardMaterial({map:tex,roughness:0.84}),[0,0,0],[0,PI,0]);
  P.torso=torso;
  if(esSole){// cuello de encaje y falda con vuelo
    add(spine,new THREE.TorusGeometry(0.052,0.014,8,28),mat(d.encaje,0.85),[0,T.alto-0.012,0],[PI/2,0,0],[1,0.92,1]);
    P.falda=falda(caderas,d);
  }else if(esLupe){// capucha detrás del cuello
    add(spine,new THREE.TorusGeometry(0.075,0.036,10,24),mat(d.sudaderaOsc,0.88),[0,T.alto-0.02,-0.055],[PI/2+0.4,0,0],[1.15,1,1]);
    add(spine,new THREE.SphereGeometry(0.1,18,12),mat(d.sudadera,0.88),[0,T.alto-0.075,-0.105],[0.2,0,0],[1.05,0.95,0.5]);}
  else add(spine,new THREE.TorusGeometry(0.06,0.017,8,22),mat(gotico?0x5a2049:0xe8e3d6,0.82),[0,T.alto-0.01,0],[PI/2,0,0]);
  if(gotico)P.capa=capa(spine,T.alto);

  /* brazos (IK de dos huesos) */
  const hombroY=T.alto-0.065;
  const brazo=(lado)=>{const sx=lado==='L'?1:-1;const g=grupo(spine,[sx*d.hombroX,hombroY,0]);
    const [la,lf]=d.brazo,rb=d.radioBrazo;
    add(g,new THREE.SphereGeometry(esChepe?rb*1.25:rb*1.08,18,14),ropaArriba,[0,esChepe?-0.005:-0.012,0]);
    if(esChepe){// manga corta con dobladillo y brazo de piel
      add(g,new THREE.CylinderGeometry(rb*1.25,rb*1.32,0.075,20,1,true),ropaArriba,[0,-0.04,0]);
      add(g,new THREE.TorusGeometry(rb*1.3,0.008,8,22),mat(gotico?0x7d3fd1:0xe2dccd,0.85),[0,-0.078,0],[PI/2,0,0]);
      add(g,new THREE.CapsuleGeometry(rb*0.95,la-0.05,8,16),piel,[0,-la/2-0.005,0]);}
    else add(g,new THREE.CapsuleGeometry(rb,la-0.03,8,16),ropaArriba,[0,-la/2,0]);
    const codo=grupo(g,[0,-la,0]);
    if(esChepe){add(codo,new THREE.CapsuleGeometry(rb*0.88,lf-0.04,8,16),piel,[0,-lf/2,0]);
      if(gotico){add(codo,new THREE.CylinderGeometry(rb*0.98,rb*0.98,0.036,22),mat(0x141118,0.5),[0,-lf+0.03,0]);// muñequera con estoperoles
        for(let i=0;i<8;i++){const a=i*PI/4;add(codo,new THREE.ConeGeometry(0.0065,0.014,8),plata,[Math.cos(a)*rb*1.03,-lf+0.03,Math.sin(a)*rb*1.03],[0,-a,-PI/2]);}}}
    else if(esSole){add(codo,new THREE.CapsuleGeometry(rb*0.9,lf-0.05,8,16),ropaArriba,[0,-lf/2+0.01,0]);
      add(codo,new THREE.CylinderGeometry(rb*0.95,rb*1.75,0.062,28,1,true),mat(d.vestido,0.86,0,{side:THREE.DoubleSide}),[0,-lf+0.03,0]);
      add(codo,new THREE.TorusGeometry(rb*1.75,0.0055,8,30),mat(d.encaje,0.8),[0,-lf-0.001,0],[PI/2,0,0]);}
    else{add(codo,new THREE.CapsuleGeometry(rb*0.92,lf-0.06,8,16),ropaArriba,[0,-lf/2+0.01,0]);
      add(codo,new THREE.CylinderGeometry(rb*0.85,rb*0.9,0.03,18),mat(d.sudaderaOsc,0.88),[0,-lf+0.022,0]);}
    const mano=grupo(codo,[0,-lf,0]);
    add(mano,new THREE.SphereGeometry(d.mano,20,14),piel,[0,-0.032,0.0],[0,0,0],[0.92,1.08,0.78]);
    if(esSole)add(mano,new THREE.TorusGeometry(0.0155,0.0035,6,16),plata,[0,-0.079,0.012],[PI/2,0,0]);// anillo
    const pulgar=grupo(mano,[-sx*0.03,-0.02,0.022]);add(pulgar,new THREE.CapsuleGeometry(0.015,0.032,4,10),piel,[0,-0.016,0],[0,0,sx*0.65]);
    const dedo=grupo(mano,[0,-0.066,0.012]);add(dedo,new THREE.CapsuleGeometry(0.0135,0.045,4,10),piel,[0,-0.022,0]);
    return {g,codo,mano,pulgar,dedo,sx,la,lf};};
  P.brazoL=brazo('L');P.brazoR=brazo('R');

  /* cabeza */
  const cuello=grupo(spine,[0,T.alto-0.015,0]);P.cuello=cuello;
  add(cuello,new THREE.CylinderGeometry(esSole?0.035:0.047,esSole?0.039:0.052,0.07,16),piel,[0,0.02,0]);
  if(esSole){// gargantilla con luna de plata
    add(cuello,new THREE.CylinderGeometry(0.0395,0.0412,0.018,26),mat(0x120f16,0.5),[0,0.022,0]);
    const lg=grupo(spine,[0,T.alto-0.075,0]);P.luna=lg;add(lg,lunaGeo(0.025,0.007),plata,[0,-0.004,0.107],[-0.18,0,0]);
    add(lg,new THREE.TorusGeometry(0.055,0.002,5,30,PI),mat(0xaab0bd,0.3,0.9),[0,0.046,0.057],[-0.95,0,PI]);}
  if(gotico){// collar de tuerca
    add(cuello,new THREE.CylinderGeometry(0.0535,0.0565,0.024,24),mat(0x120f16,0.5),[0,0.012,0]);
    const tg=new THREE.CylinderGeometry(0.03,0.03,0.014,6);const tu=add(spine,tg,plata,[0,T.alto-0.082,0.156],[PI/2-0.2,PI/6,0]);add(tu,new THREE.CylinderGeometry(0.0145,0.0145,0.0155,20),mat(0x15121a,0.6),[0,0,0]);
    add(spine,new THREE.TorusGeometry(0.075,0.003,5,30,PI),plata,[0,T.alto-0.012,0.088],[-0.85,0,PI]);}
  const cabeza=grupo(cuello,[0,0.05,0]);P.cabeza=cabeza;
  const R=d.cabezaR;const cy=R*0.95;P.cy=cy;
  const RS=[R,R*0.97,R*0.95];// semiejes de la cabeza
  const ovalo=(x0,y0,z0)=>{const k=Math.max(0,-y0/RS[1]);return [x0*(1-0.25*Math.pow(k,1.7)),y0*(1+0.13*k),z0*(1-0.05*k*k)];};// cara ovalada (Soledad)
  if(esSole){const g=new THREE.SphereGeometry(1,56,44),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=ovalo(a.getX(i)*RS[0],a.getY(i)*RS[1],a.getZ(i)*RS[2]);a.setXYZ(i,...q);}g.computeVertexNormals();
    const n=g.attributes.normal;for(let j=0;j<=44;j++){const a0=j*57,b0=a0+56;const v=V3(n.getX(a0)+n.getX(b0),n.getY(a0)+n.getY(b0),n.getZ(a0)+n.getZ(b0)).normalize();n.setXYZ(a0,v.x,v.y,v.z);n.setXYZ(b0,v.x,v.y,v.z);}add(cabeza,g,piel,[0,cy,0]);}
  else add(cabeza,new THREE.SphereGeometry(R,48,36),piel,[0,cy,0],[0,0,0],[1,0.97,0.95]);
  const supOval=(x,y)=>{let y0=y;for(let i=0;i<6;i++)y0=y/(1+0.13*Math.max(0,-y0/RS[1]));const k=Math.max(0,-y0/RS[1]);const x0=x/(1-0.25*Math.pow(k,1.7));const z0=RS[2]*Math.sqrt(Math.max(0,1-(x0/RS[0])**2-(y0/RS[1])**2));return V3(x,cy+y,z0*(1-0.05*k*k));};
  const superficie=(x,y)=>{// punto y normal sobre el elipsoide de la cabeza (local de 'cabeza')
    if(esSole){const e=0.0015,p=supOval(x,y);return {p,n:supOval(x+e,y).sub(supOval(x-e,y)).cross(supOval(x,y+e).sub(supOval(x,y-e))).normalize()};}
    const zz=RS[2]*Math.sqrt(Math.max(0,1-(x/RS[0])**2-(y/RS[1])**2));
    const n=V3(x/(RS[0]**2),y/(RS[1]**2),zz/(RS[2]**2)).normalize();return {p:V3(x,cy+y,zz),n};};
  [-1,1].forEach(s=>add(cabeza,new THREE.SphereGeometry(0.042,16,12),pielOsc,[s*R*0.97,cy-0.005,-0.01],[0,0,0],esSole?[0.3,0.6,0.5]:[0.5,0.9,0.75]));
  // ojos
  const ojoM=new THREE.MeshStandardMaterial({color:0x15110f,roughness:0.2}),brillo=new THREE.MeshBasicMaterial({color:0xffffff});
  const ojos=[];[-1,1].forEach(s=>{const sp=superficie(s*(esSole?0.068:0.07),esSole?-0.004:0.005);const g=grupo(cabeza);g.position.copy(sp.p);orientar(g,sp.n);if(esSole)g.rotateZ(s*0.13);
    const o=add(g,new THREE.SphereGeometry(esSole?0.036:0.033,28,20),ojoM,[0,0,0],[0,0,0],[esSole?0.88:0.8,esSole?1.06:1.12,0.42],false);
    let par=null;
    if(esSole||gotico){// sombra ahumada, delineado con colita y (Soledad) párpado de sueño
      const k0=esSole?1:0.92,somb=new THREE.Mesh(new THREE.PlaneGeometry(0.125*k0,0.135*k0),new THREE.MeshStandardMaterial({map:texSombra(esSole?'rgba(120,58,190,':'rgba(38,18,58,'),transparent:true,depthWrite:false,roughness:0.75,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
      somb.position.set(s*0.005,0.008,0.0035);somb.renderOrder=1;g.add(somb);
      const del=new THREE.Mesh(delineadoGeo(s,k0*(esSole?1.06:1),esSole),new THREE.MeshBasicMaterial({color:0x0b080e,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
      del.position.z=0.0062;del.renderOrder=2;g.add(del);
      par={somb,del};}
    if(esSole){const ir=new THREE.Mesh(new THREE.PlaneGeometry(0.058,0.07),new THREE.MeshBasicMaterial({map:texIris(),transparent:true,depthWrite:false}));ir.position.z=0.0156;ir.renderOrder=1;g.add(ir);par.iris=ir;
      const lid=grupo(g);lid.scale.set(0.845,1.12,0.51);const giro=grupo(lid);const r=0.0362;
      const lm=mat(d.sombraOjo,0.6);add(giro,new THREE.SphereGeometry(r,26,14,0,PI*2,0,PI/2),lm,[0,0,0],[0,0,0],[1,1,1],false);
      const bordeM=new THREE.MeshBasicMaterial({color:0x0c090f});const borde=add(giro,new THREE.TorusGeometry(r,0.0026,6,40),bordeM,[0,0,0],[PI/2,0,0],[1,1,1],false);
      Object.assign(par,{giro,lm,borde,bordeM});}
    const b=add(g,new THREE.SphereGeometry(0.0095,10,8),brillo,[0.01*s*0+0.009,0.013,0.012],[0,0,0],[1,1,0.6],false);
    if(esLupe)add(g,new THREE.BoxGeometry(0.022,0.0065,0.006),ojoM,[s*0.026,0.03,0.004],[0,0,s*0.55],[1,1,1],false);
    if(esSole){b.position.set(0.0092,0.0075,0.0165);b.scale.set(1.0,1.0,0.6);const b2=add(g,new THREE.SphereGeometry(0.0042,10,8),brillo,[-0.0095,-0.0165,0.0145],[0,0,0],[1,1,0.5],false);par.b2=b2;}
    ojos.push({g,o,b,s,par,base:g.position.clone()});});
  P.ojos=ojos;
  // cejas
  const cejaM=mat(d.cejas,0.8);const cejas=[];
  [-1,1].forEach(s=>{const sp=superficie(s*0.073,esSole?0.058:0.072);const g=grupo(cabeza);g.position.copy(sp.p).addScaledVector(sp.n,0.004);orientar(g,sp.n);
    const w=esChepe?0.07:esSole?0.06:0.056,h=esChepe?0.02:esSole?0.0085:0.012;
    if(esSole)add(g,cejaArco(s),cejaM,[0,0,0],[0,0,0],[1,1,1],false);
    else add(g,new THREE.CapsuleGeometry(h/2,w-h,4,10),cejaM,[0,0,0],[0,0,PI/2],[1,1,0.55],false);
    cejas.push({g,s,base:g.position.clone(),q:g.quaternion.clone()});});
  P.cejas=cejas;
  // nariz
  {const sp=superficie(0,-0.025);add(cabeza,new THREE.SphereGeometry(esChepe?0.036:esSole?0.0155:0.025,18,14),esSole?piel:pielOsc,[0,sp.p.y-(esSole?0.012:0),sp.p.z+(esChepe?0.012:esSole?0.004:0.008)],[0,0,0],esSole?[0.92,0.8,0.95]:[1,0.9,0.85]);}
  // boca: forma de "D" (sonrisa abierta) que se escala con la voz
  const bocaY=esChepe?-0.098:esSole?-0.098:-0.092;const spb=superficie(0,bocaY);
  const bocaG=grupo(cabeza);bocaG.position.copy(spb.p).addScaledVector(spb.n,0.0035);orientar(bocaG,spb.n);
  const bw=esChepe?0.064:0.058;
  const sh=new THREE.Shape();sh.moveTo(-bw/2,0);sh.lineTo(bw/2,0);sh.absarc(0,0,bw/2,0,-PI,true);
  const boca=add(bocaG,new THREE.ShapeGeometry(sh,20),new THREE.MeshStandardMaterial({color:0x4a1515,roughness:0.6,side:THREE.DoubleSide}),[0,0,0],[0,0,0],[1,0.3,1],false);
  const shl=new THREE.Shape();shl.absarc(0,0,bw*0.3,0,PI*2,false);
  const lengua=add(bocaG,new THREE.ShapeGeometry(shl,14),new THREE.MeshStandardMaterial({color:0xe2646e,roughness:0.6,side:THREE.DoubleSide}),[0,-bw*0.32,0.0008],[0,0,0],[1.2,0.6,1],false);
  const dientes=add(bocaG,new THREE.PlaneGeometry(bw*0.74,0.009),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.4,side:THREE.DoubleSide}),[0,-0.0045,0.0012],[0,0,0],[1,1,1],false);
  P.boca={g:bocaG,boca,lengua,dientes,bw};
  if(esSole){boca.visible=lengua.visible=dientes.visible=false;
    const labios=k=>{const q=(X,Y)=>[X*(1+0.24*k),Y+k*(13*X*X-0.0026)];const lb=new THREE.Shape();lb.moveTo(...q(-0.0285,-0.0025));lb.bezierCurveTo(...q(-0.02,0.003),...q(-0.014,0.0105),...q(-0.0085,0.0108));lb.quadraticCurveTo(...q(-0.0035,0.0105),...q(0,0.0072));lb.quadraticCurveTo(...q(0.0035,0.0105),...q(0.0085,0.0108));
      lb.bezierCurveTo(...q(0.014,0.0105),...q(0.02,0.003),...q(0.0285,-0.0025));lb.bezierCurveTo(...q(0.018,-0.0128),...q(0.009,-0.0152),...q(0,-0.0152));lb.bezierCurveTo(...q(-0.009,-0.0152),...q(-0.018,-0.0128),...q(-0.0285,-0.0025));return new THREE.ShapeGeometry(lb,18);};
    const labG=labios(0),labS=labios(1).attributes.position.array.slice(),labN=labG.attributes.position.array.slice();P.boca.labN=labN;P.boca.labS=labS;
    const labM=new THREE.MeshStandardMaterial({color:d.labio,roughness:0.24,side:THREE.DoubleSide});
    const lab=add(bocaG,labG,labM,[0,-0.004,0.0012],[0,0,0],[1.06,1.06,1],false);
    const hu=add(bocaG,new THREE.CircleGeometry(0.0165,28),new THREE.MeshStandardMaterial({color:0x2a0a14,roughness:0.7}),[0,-0.005,0.0024],[0,0,0],[1.1,0.1,1],false);
    P.boca.lab=lab;P.boca.labM=labM;P.boca.hu=hu;
    const br=add(bocaG,new THREE.CircleGeometry(0.0062,20),new THREE.MeshBasicMaterial({color:0xffd9ea,transparent:true,opacity:0.5,depthWrite:false}),[0.002,-0.0135,0.0021],[0,0,0],[1.25,0.34,1],false);P.boca.br=br;
    const rub=new THREE.MeshBasicMaterial({map:texRubor(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});[-1,1].forEach(q=>{const c=superficie(q*0.103,-0.052);const m=add(cabeza,new THREE.PlaneGeometry(0.085,0.05),rub,[0,0,0],[0,0,0],[1,1,1],false);m.position.copy(c.p).addScaledVector(c.n,0.0035);orientar(m,c.n);m.rotateZ(q*0.35);});P.rubor=rub;
    const sp=superficie(0.047,-0.121);const lu=add(cabeza,new THREE.SphereGeometry(0.0034,10,8),mat(0x2a1a1c,0.6),[0,0,0],[0,0,0],[1,1,0.5],false);lu.position.copy(sp.p);orientar(lu,sp.n);}// lunar
  if(esLupe){const mj=new THREE.MeshBasicMaterial({color:0xff7a7a,transparent:true,opacity:0.33,depthWrite:false});
    [-1,1].forEach(s=>{const sp=superficie(s*0.118,-0.045);const m=add(cabeza,new THREE.CircleGeometry(0.027,20),mj,[0,0,0],[0,0,0],[1,0.7,1],false);m.position.copy(sp.p).addScaledVector(sp.n,0.002);orientar(m,sp.n);});}

  if(esChepe){
    const big=mat(d.bigote,0.85);
    if(gotico)P.bigoteMurci=bigoteMurci(cabeza,superficie);
    else [-1,1].forEach(s=>{const sp=superficie(s*0.036,-0.062);const m=add(cabeza,new THREE.SphereGeometry(0.044,18,12),big,[0,0,0],[0,0,0],[1.2,0.56,0.62]);m.position.copy(sp.p).addScaledVector(sp.n,0.012);m.rotation.set(0,s*0.35,s*0.42);});
    const pelo=mat(d.pelo,0.9);
    add(cabeza,nucaGeo(R*1.02,PI*1.05,PI*0.36,PI*0.72),pelo,[0,cy,-0.004]);
    [-1,1].forEach(s=>add(cabeza,new THREE.BoxGeometry(0.022,0.07,0.045),pelo,[s*R*0.955,cy+0.035,0.03]));
    const gor=mat(d.gorra,0.68);
    add(cabeza,new THREE.SphereGeometry(R*1.05,40,20,0,PI*2,0,PI*0.47),gor,[0,cy+0.014,-0.006],[-0.12,0,0],[1,0.95,1.02]);
    add(cabeza,new THREE.CylinderGeometry(0.165,0.165,0.015,32,1,false,-PI/2,PI),gor,[0,cy+0.07,0.12],[0.2,0,0],[1.05,1,0.95]);
    add(cabeza,new THREE.SphereGeometry(0.017,10,8),gor,[0,cy+R*1.02,-0.03]);
    add(cabeza,new THREE.TorusGeometry(R*1.04,0.008,6,44),mat(gotico?0x8a45e6:0xa82420,0.7),[0,cy+0.03,-0.006],[PI/2-0.12,0,0]);
    if(gotico){const el=0.56,rG=R*1.05,e=grupo(cabeza,[0,cy+0.014+rG*0.95*Math.sin(el),-0.006+(rG*1.02+0.004)*Math.cos(el)]);e.rotation.x=-el;calaverita(e);// calaverita en la gorra
      [-1,1].forEach(s=>{const m=add(cabeza,new THREE.CapsuleGeometry(0.014,0.075,6,12),mat(s>0?0x9a45f0:0x1c1822,0.6),[s*R*0.93,cy-0.02,0.075],[0.1,0,s*0.12]);});}// mechones
  }else if(esSole)melena(cabeza,P,d,R,cy,superficie);
  else{
    const pelo=mat(d.pelo,0.5);
    add(cabeza,new THREE.SphereGeometry(R*1.05,40,26,0,PI*2,0,PI*0.5),pelo,[0,cy+0.004,-0.014],[-0.32,0,0]);
    add(cabeza,nucaGeo(R*1.04,PI*1.1,PI*0.3,PI*0.7),pelo,[0,cy,-0.008]);
    // fleco
    [[-0.075,0.122,0.55],[0.0,0.142,0.05],[0.078,0.12,-0.55]].forEach(([fx,fy,rz])=>{const sp=superficie(fx,fy);const m=add(cabeza,new THREE.SphereGeometry(0.062,18,12),pelo,[0,0,0],[0,0,0],[1.05,0.5,0.42]);m.position.copy(sp.p).addScaledVector(sp.n,0.006);orientar(m,sp.n);m.rotateZ(rz);});
    add(cabeza,new THREE.TorusGeometry(0.03,0.012,8,18),mat(d.liga,0.5),[0,cy+0.135,-0.18],[0.9,0,0]);
    const cola=grupo(cabeza,[0,cy+0.135,-0.195]);P.cola=cola;
    add(cola,new THREE.SphereGeometry(0.056,18,14),pelo,[0,-0.05,-0.03],[0,0,0],[0.85,1.3,0.8]);
    const cola2=grupo(cola,[0,-0.1,-0.04]);P.cola2=cola2;
    add(cola2,new THREE.SphereGeometry(0.046,18,14),pelo,[0,-0.05,0],[0,0,0],[0.8,1.4,0.75]);
    add(cola2,new THREE.SphereGeometry(0.031,14,10),pelo,[0,-0.12,0.01],[0,0,0],[0.8,1.3,0.75]);
  }

  /* sombra de contacto */
  const sc=document.createElement('canvas');sc.width=sc.height=128;const sx2=sc.getContext('2d');const gr=sx2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,0.55)');gr.addColorStop(1,'rgba(0,0,0,0)');sx2.fillStyle=gr;sx2.fillRect(0,0,128,128);
  const sombra=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));
  sombra.rotation.x=-PI/2;sombra.position.y=0.004;sombra.renderOrder=1;root.add(sombra);P.sombra=sombra;
  return new Personaje(id,d,root,cuerpo,P);}

/* ---------- piezas góticas ---------- */
/* contorno de murciélago (lienzo 2D o THREE.Shape): ancho total w, centrado */
export function siluetaMurci(x,w){const u=w/2;const P=[[0,0.16],[0.05,0.3],[0.11,0.42],[0.15,0.2],[0.3,0.28],[0.62,0.46],[1,0.4]];
  const f=x.isShape?-1:1;if(!x.isShape)x.beginPath();
  x.moveTo(0,-P[0][1]*u*f);x.lineTo(P[1][0]*u,-P[1][1]*u*f*0.8);x.lineTo(P[2][0]*u,-P[2][1]*u*f);x.lineTo(P[3][0]*u,-P[3][1]*u*f);
  x.quadraticCurveTo(0.45*u,-0.16*u*f,0.62*u,-0.46*u*f);x.quadraticCurveTo(0.86*u,-0.42*u*f,1*u,-0.02*u*f);
  x.quadraticCurveTo(0.8*u,-0.14*u*f,0.68*u,0.14*u*f);x.quadraticCurveTo(0.5*u,-0.02*u*f,0.36*u,0.24*u*f);x.quadraticCurveTo(0.2*u,0.06*u*f,0,0.42*u*f);
  x.quadraticCurveTo(-0.2*u,0.06*u*f,-0.36*u,0.24*u*f);x.quadraticCurveTo(-0.5*u,-0.02*u*f,-0.68*u,0.14*u*f);x.quadraticCurveTo(-0.8*u,-0.14*u*f,-1*u,-0.02*u*f);
  x.quadraticCurveTo(-0.86*u,-0.42*u*f,-0.62*u,-0.46*u*f);x.quadraticCurveTo(-0.45*u,-0.16*u*f,-P[3][0]*u,-P[3][1]*u*f);x.lineTo(-P[2][0]*u,-P[2][1]*u*f);x.lineTo(-P[1][0]*u,-P[1][1]*u*f*0.8);x.lineTo(0,-P[0][1]*u*f);
  return x;}
export function murciGeo(w,prof=0.006){const sh=new THREE.Shape();sh.isShape=true;siluetaMurci(sh,w);const g=new THREE.ExtrudeGeometry(sh,{depth:prof,bevelEnabled:true,bevelThickness:prof*0.4,bevelSize:prof*0.35,bevelSegments:2,curveSegments:10});g.translate(0,0,-prof/2);return g;}
/* calaverita simpática de plata */
function calaverita(g){const pl=mat(0xe6e9f1,0.35,0.35),ne=new THREE.MeshBasicMaterial({color:0x17131d});
  add(g,new THREE.SphereGeometry(0.034,26,20),pl,[0,0.006,0.004],[0,0,0],[1.08,0.95,0.55]);add(g,new THREE.CapsuleGeometry(0.0135,0.016,6,14),pl,[0,-0.028,0.008],[0,0,PI/2],[1,1,0.7]);
  [-1,1].forEach(s=>{add(g,new THREE.SphereGeometry(0.0115,16,12),ne,[s*0.0145,0.002,0.0195],[0,0,s*0.2],[1,1.15,0.45],false);add(g,new THREE.BoxGeometry(0.0022,0.013,0.003),ne,[s*0.007,-0.0285,0.0172],[0,0,0],[1,1,1],false);});
  add(g,new THREE.ConeGeometry(0.0042,0.008,3),ne,[0,-0.0125,0.0215],[0,0,0],[1,1,0.5],false);
  const mo=mat(0x9a45f0,0.5);[-1,1].forEach(s=>add(g,new THREE.ConeGeometry(0.0125,0.026,4),mo,[s*0.026,0.036,0.004],[0,0,s*PI/2+PI],[1,1,0.5]));add(g,new THREE.SphereGeometry(0.0075,12,10),mo,[0,0.036,0.006]);}
/* dobla una pieza plana para que siga la curva de una esfera de radio R */
function curvar(g,R){const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,a.getZ(i)-(x*x+y*y)/(2*R));}g.computeVertexNormals();return g;}
export function lunaGeo(r,prof){const sh=new THREE.Shape();const n=26;for(let i=0;i<=n;i++){const a=-PI*0.72+i/n*PI*1.44+PI;const px=Math.cos(a)*r,py=Math.sin(a)*r;i?sh.lineTo(px,py):sh.moveTo(px,py);}
  const a0=PI-PI*0.72+PI*1.44,ex=Math.cos(a0)*r,ey=Math.sin(a0)*r,sx=Math.cos(PI-PI*0.72)*r,sy=Math.sin(PI-PI*0.72)*r;sh.quadraticCurveTo(-r*0.62,0,sx,sy);
  const g=new THREE.ExtrudeGeometry(sh,{depth:prof,bevelEnabled:true,bevelThickness:prof*0.35,bevelSize:prof*0.3,bevelSegments:2});g.translate(r*0.25,0,-prof/2);return g;}
function texSombra(rgb){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,138,24,128,128,126);g.addColorStop(0,rgb+'0.95)');g.addColorStop(0.5,rgb+'0.78)');g.addColorStop(0.78,rgb+'0.3)');g.addColorStop(1,rgb+'0)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function delineadoGeo(s,k,pest=false){const EX=pest?[0.0348,0.0424]:[0.0335,0.0455],IN=pest?[0.0288,0.0362]:[0.0262,0.0368];const A=[EX[0]*k,EX[1]*k],B=[IN[0]*k,IN[1]*k];const n=28,fs=[];const a0=PI*1.12,a1=-0.1,ab=pest?0.885:0.93;const sh=new THREE.Shape();
  for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);const gr=lerp(0.4,1,Math.min(1,i/n*1.5));const rx=lerp(B[0],A[0],gr),ry=lerp(B[1],A[1],gr);const px=s*rx*Math.cos(a),py=ry*Math.sin(a);i?sh.lineTo(px,py):sh.moveTo(px,py);}
  sh.quadraticCurveTo(s*0.045*k,0.008*k,s*0.062*k,0.031*k);sh.quadraticCurveTo(s*0.045*k,-0.008*k,s*0.026*k,-0.02*k);
  for(let i=0;i<=n;i++){const a=lerp(-0.62,-PI+0.35,i/n);sh.lineTo(s*A[0]*ab*Math.cos(a),A[1]*ab*Math.sin(a));}
  for(let i=0;i<=n;i++){const a=lerp(-PI+0.35,-0.62,i/n);sh.lineTo(s*B[0]*Math.cos(a),B[1]*Math.sin(a));}
  for(let i=0;i<=n;i++){const a=lerp(-0.1,PI*1.12,i/n);sh.lineTo(s*B[0]*Math.cos(a),B[1]*Math.sin(a));}
  fs.push(sh);
  if(pest)[[0.34,0.026],[0.62,0.0255],[0.9,0.0225],[1.18,0.019],[1.46,0.015]].forEach(([a,l])=>{const q=new THREE.Shape(),P=(an,r)=>[s*A[0]*r*Math.cos(an),A[1]*r*Math.sin(an)];const p0=P(a-0.12,0.95),p1=P(a+0.12,0.95);const m=P(a,1),d=[Math.cos(a)*0.9+0.35,Math.sin(a)*0.95],dl=Math.hypot(...d);const t=[m[0]+s*d[0]/dl*l*k,m[1]+d[1]/dl*l*k];const c=[m[0]+s*d[0]/dl*l*k*0.42+s*0.0035,m[1]+d[1]/dl*l*k*0.42-0.003];
    q.moveTo(...p0);q.quadraticCurveTo(c[0]+s*0.0012,c[1]-0.0012,...t);q.quadraticCurveTo(c[0]-s*0.0012,c[1]+0.0022,...p1);fs.push(q);});
  return new THREE.ShapeGeometry(fs,6);}
let _iris=null,_rubor=null,_pelo=null;
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
/* iris: media luna violeta abajo, con destellos */
function texIris(){return _iris||(_iris=lienzo(256,310,(x,w,h)=>{x.save();x.beginPath();x.ellipse(w/2,h/2,w*0.44,h*0.44,0,0,7);x.clip();const g=x.createLinearGradient(0,h*0.3,0,h*0.95);g.addColorStop(0,'rgba(90,40,170,0)');g.addColorStop(0.45,'rgba(122,60,220,.62)');g.addColorStop(0.8,'rgba(176,110,255,.95)');g.addColorStop(1,'rgba(222,180,255,1)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalCompositeOperation='destination-out';const r=x.createRadialGradient(w/2,h*0.47,w*0.12,w/2,h*0.47,w*0.3);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(0.7,'rgba(0,0,0,.9)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
  x.strokeStyle='rgba(240,220,255,.35)';x.lineWidth=2.5;for(let i=0;i<22;i++){const a=0.25+i/21*(PI-0.5);x.beginPath();x.moveTo(w/2+Math.cos(a)*w*0.27,h*0.47+Math.sin(a)*h*0.23);x.lineTo(w/2+Math.cos(a)*w*0.38,h*0.47+Math.sin(a)*h*0.36);x.stroke();}x.restore();}));}
function texRubor(){return _rubor||(_rubor=lienzo(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(226,84,130,.42)');g.addColorStop(0.55,'rgba(226,84,130,.2)');g.addColorStop(1,'rgba(226,84,130,0)');x.fillStyle=g;x.fillRect(0,0,w,w);}));}
/* pelo brillante: banda de luz arriba y puntas violeta */
function texPelo(){return _pelo||(_pelo=lienzo(512,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#17121f');g.addColorStop(0.105,'#1a1424');g.addColorStop(0.14,'#54437a');g.addColorStop(0.165,'#3a2d55');g.addColorStop(0.2,'#1c1627');g.addColorStop(0.6,'#191322');g.addColorStop(0.76,'#2c1b4e');g.addColorStop(0.9,'#6f36c4');g.addColorStop(1,'#9d58ee');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<220;i++){const r=Math.abs(Math.sin(i*91.7)),q=Math.abs(Math.sin(i*37.3));x.strokeStyle=q>0.5?`rgba(255,240,255,${0.02+r*0.05})`:`rgba(0,0,0,${0.05+r*0.13})`;x.lineWidth=1+q*3;const px=r*w;x.beginPath();x.moveTo(px,0);x.lineTo(px+(q-0.5)*16,h);x.stroke();}}));}
/* ceja fina y arqueada */
function cejaArco(s){const n=16,sh=new THREE.Shape();const P=(u,k)=>{const X=lerp(-0.03,0.034,u),Y=0.0105*Math.sin(Math.min(1,u*1.18)*PI*0.72)-0.006*Math.max(0,u-0.72)/0.28;const g=0.0048*Math.sin(PI*Math.min(1,0.22+u*0.78))*(1-u*0.45)+0.0006;return [s*X,Y+k*g];};
  for(let i=0;i<=n;i++){const q=P(i/n,1);i?sh.lineTo(...q):sh.moveTo(...q);}for(let i=n;i>=0;i--)sh.lineTo(...P(i/n,-1));const g=new THREE.ExtrudeGeometry(sh,{depth:0.003,bevelEnabled:true,bevelThickness:0.001,bevelSize:0.0008,bevelSegments:1});g.translate(0,-0.004,0);return g;}
/* superficie paramétrica (nu × nv) con doble cara */
function superficieGeo(nu,nv,fn){const pos=new Float32Array((nu+1)*(nv+1)*3),uv=new Float32Array((nu+1)*(nv+1)*2),idx=[];let k=0;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [a,b,c]=fn(i/nu,j/nv);pos.set([a,b,c],k*3);uv.set([i/nu,1-j/nv],k*2);k++;}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,e=c+1;idx.push(a,c,b,b,c,e);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
function coser(g,nu,nv){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}return g;}
/* falda de dos capas con pliegues y orilla de encaje */
function falda(caderas,d){const g=grupo(caderas,[0,0.03,0]);const TAU=PI*2;
  const capaF=(alto,r0,r1,pl,amp,mt,y0=0)=>{const nu=120,nv=14;const geo=coser(superficieGeo(nu,nv,(u,v)=>{const a=u*TAU;const e=Math.pow(v,0.72);const r=lerp(r0,r1,e)*(1+amp*v*Math.cos(a*pl));return [Math.sin(a)*r,y0-v*alto,Math.cos(a)*r*lerp(0.84,0.95,v)];}),nu,nv);
    const m=new THREE.Mesh(geo,mt);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  capaF(0.335,0.118,0.232,16,0.05,mat(0x6a3fa0,0.9,0,{side:THREE.DoubleSide}));
  capaF(0.298,0.128,0.226,16,0.06,mat(d.vestido,0.86,0,{side:THREE.DoubleSide}));
  capaF(0.12,0.132,0.178,20,0.05,mat(d.vestidoOsc,0.86,0,{side:THREE.DoubleSide}));
  const orla=add(g,superficieGeo(160,2,(u,v)=>{const a=u*TAU;const r=0.2262*(1+0.06*Math.cos(a*16))+0.0015;const pic=0.012*Math.abs(Math.sin(a*32));return [Math.sin(a)*r,-0.291-v*(0.012+pic),Math.cos(a)*r*0.95];}),mat(0x9a6fd8,0.85,0,{side:THREE.DoubleSide}));
  add(g,new THREE.CylinderGeometry(0.131,0.135,0.03,40),mat(0x120f16,0.45),[0,0.004,0],[0,0,0],[1,1,0.83]);
  add(g,new THREE.BoxGeometry(0.036,0.03,0.008),mat(0xd4d8e2,0.25,0.9),[0,0.004,0.112]);add(g,new THREE.BoxGeometry(0.022,0.017,0.0095),mat(0x120f16,0.5),[0,0.004,0.112]);
  return g;}
/* capa negra con forro morado y cuello alto */
function capa(spine,alto){const g=grupo(spine,[0,alto-0.03,0]);
  const f=(u,v)=>{const a=lerp(-1.95,1.95,u);const r=lerp(0.15,0.36,Math.pow(v,0.8))*(1+0.045*v*Math.cos(u*PI*12));const pico=v>0.98?0.035*Math.abs(Math.sin(u*PI*6)):0;return [Math.sin(a)*r*1.1,-v*0.56+pico,-Math.cos(a)*r*0.95-0.01];};
  const c=(u,v)=>{const a=lerp(-2.25,2.25,u);const pun=Math.pow(Math.abs(u-0.5)*2,2.2);const h=0.115+0.06*pun;const r=lerp(0.105,0.235,v);return [Math.sin(a)*r*1.05,-0.005+v*h,-Math.cos(a)*r*0.92-0.012];};
  const ne=mat(0x1a1720,0.75,0,{side:THREE.FrontSide}),mo=mat(0x7a35d6,0.6,0,{side:THREE.BackSide});
  const A=superficieGeo(60,18,f),B=superficieGeo(48,8,c);const partes=[];
  const neA=mat(0x1a1720,0.75,0,{side:THREE.BackSide}),moA=mat(0x7a35d6,0.6,0,{side:THREE.FrontSide});
  [[A,neA],[A,moA],[B,ne],[B,mo]].forEach(([geo,mt])=>{const m=new THREE.Mesh(geo,mt);m.castShadow=true;m.receiveShadow=true;g.add(m);partes.push(m);});
  add(g,new THREE.SphereGeometry(0.016,14,10),mat(0xd4d8e2,0.25,0.9),[0.085,-0.02,0.105]);add(g,new THREE.SphereGeometry(0.016,14,10),mat(0xd4d8e2,0.25,0.9),[-0.085,-0.02,0.105]);
  return g;}
/* bigote de murciélago: dos alas que aletean y una cabecita */
function bigoteMurci(cabeza,superficie){const sp=superficie(0,-0.07);const g=grupo(cabeza);g.position.copy(sp.p).addScaledVector(sp.n,0.03);orientar(g,sp.n);
  const m=mat(0x17131d,0.55),alas=[];
  [-1,1].forEach(s=>{const sh=new THREE.Shape();const u=0.118;const P=(a,b)=>[s*a*u,b*u];
    sh.moveTo(...P(0,0.13));sh.quadraticCurveTo(...P(0.28,0.12),...P(0.5,0.42));sh.quadraticCurveTo(...P(0.8,0.36),...P(1.06,-0.02));sh.quadraticCurveTo(...P(0.86,-0.02),...P(0.74,-0.26));sh.quadraticCurveTo(...P(0.56,-0.06),...P(0.4,-0.3));sh.quadraticCurveTo(...P(0.24,-0.08),...P(0,-0.2));
    const geo=new THREE.ExtrudeGeometry(sh,{depth:0.008,bevelEnabled:true,bevelThickness:0.003,bevelSize:0.003,bevelSegments:2,curveSegments:12});geo.translate(0,0,-0.004);
    const pv=grupo(g);const w=add(pv,geo,m);alas.push({pv,s});});
  const cu=grupo(g,[0,0,0.008]);add(cu,new THREE.SphereGeometry(0.017,16,12),m,[0,0.002,0],[0,0,0],[1,1.15,0.85]);
  [-1,1].forEach(s=>{add(cu,new THREE.ConeGeometry(0.0062,0.017,8),m,[s*0.009,0.023,0],[0,0,-s*0.25]);add(cu,new THREE.SphereGeometry(0.0033,8,6),new THREE.MeshBasicMaterial({color:0xffd23f}),[s*0.0062,0.006,0.0135]);});
  return {g,alas,base:g.position.clone(),n:sp.n.clone(),q:g.quaternion.clone()};}
/* pelo largo y liso con fleco recto y un mechón morado */
function melena(cabeza,P,d,R,cy,superficie){const TAU=PI*2;
  const pelo=new THREE.MeshStandardMaterial({map:texPelo(),roughness:0.36,side:THREE.DoubleSide}),casco=mat(0x241c33,0.3,0,{side:THREE.DoubleSide}),mor=mat(d.mechon,0.42,0,{emissive:0x3a1070,emissiveIntensity:0.35});
  {const g=new THREE.SphereGeometry(R*1.075,56,34,0,TAU,0,PI*0.52);const uv=g.attributes.uv,q=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setY(i,1-(1-q.getY(i)/(R*1.075))*0.26);add(cabeza,g,pelo,[0,cy+0.004,-0.008],[-0.54,0,0],[1.01,1,1]);}
  // fleco recto con puntas
  {const nu=60,nv=10,r=R*1.075;const geo=superficieGeo(nu,nv,(u,v)=>{const ph=lerp(-0.92,0.92,u);const th=lerp(0.1,0.355+0.012*Math.abs(Math.sin(u*PI*11))-0.02*Math.cos(ph*1.2)+0.035*Math.pow(Math.abs(ph)/0.92,3),v)*PI;const rr=r*(1+0.012*v*Math.abs(Math.cos(u*PI*11)));
      return [rr*Math.sin(ph)*Math.sin(th),rr*0.985*Math.cos(th),rr*Math.cos(ph)*Math.sin(th)*0.97];});
    const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,0.985-(1-uv.getY(i))*0.23);const m=new THREE.Mesh(geo,pelo);m.position.set(0,cy,0);m.castShadow=true;m.receiveShadow=true;cabeza.add(m);}
  const ml=grupo(cabeza,[0,cy+0.02,0]);P.melena=ml;
  // cortina de atrás
  {const nu=110,nv=26,a0=1.02;const geo=superficieGeo(nu,nv,(u,v)=>{const a=lerp(a0,TAU-a0,u);const w=cl((v-0.2)/0.8);const y=lerp(0.075,-0.53,v)-0.022*Math.abs(Math.sin(u*PI*16))*w;const rs=Math.sqrt(Math.max(0,(R*1.045)**2-Math.max(0,y)**2));const r=(y>0?rs:lerp(R*1.045,0.178,Math.pow(w,1.2))+0.02*Math.sin(Math.min(1,w*1.6)*PI)*Math.min(1,w*3)+0.014*Math.sin(Math.pow(w,1.3)*PI*2.6)*w)*(1+0.022*Math.cos(u*PI*32)*Math.min(1,w*2.2));
      return [Math.sin(a)*r*lerp(1,1.04,v),y,Math.cos(a)*r*lerp(1,0.86,v)-0.01-0.03*v];});
    const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const v=1-uv.getY(i);uv.setY(i,1-(v<0.2?0.24:0.24+(v-0.2)/0.8*0.76));}
    const m=new THREE.Mesh(geo,pelo);m.castShadow=true;m.receiveShadow=true;ml.add(m);}
  // mechones de adelante, a los lados de la cara
  const mech=(s,mt,dx,largo,gr)=>{const g=grupo(ml,[s*(0.166+dx),0.045,0.078-dx*0.8]);const nu=18,nv=18;
    const geo=coser(superficieGeo(nu,nv,(u,v)=>{const a=u*TAU;const ab=s*0.02*Math.sin(Math.min(1,v*3.2)*PI/2);const w=gr*(1-0.72*Math.pow(v,2.4))*(0.25+0.75*Math.sin(Math.min(1,v*4)*PI/2));return [Math.cos(a)*w+ab-s*0.014*v,-v*largo,Math.sin(a)*w*0.55+0.016*Math.sin(v*PI)];}),nu,nv);
    const m=new THREE.Mesh(geo,mt);m.castShadow=true;m.receiveShadow=true;g.add(m);return g;};
  P.mechones=[mech(-1,pelo,0,0.45,0.03),mech(1,pelo,0.004,0.43,0.028),mech(1,mor,-0.01,0.47,0.0165),mech(-1,pelo,0.014,0.49,0.025)];
  P.mechones[2].position.z+=0.022;
  // broche de murciélago de plata
  const sp=superficie(-0.121,0.103);const b=grupo(cabeza);b.position.copy(sp.p).addScaledVector(sp.n,0.026);orientar(b,sp.n);b.rotateZ(0.35);const pl=mat(0xd4d8e2,0.25,0.9);add(b,murciGeo(0.084,0.005),pl);
  add(b,new THREE.SphereGeometry(0.0135,18,14),pl,[0,0.001,0.004],[0,0,0],[1,1.15,0.8]);[-1,1].forEach(s=>{add(b,new THREE.ConeGeometry(0.0052,0.013,8),pl,[s*0.0075,0.0175,0.003],[0,0,-s*0.25]);add(b,new THREE.SphereGeometry(0.0026,8,6),new THREE.MeshBasicMaterial({color:0x7a35d6}),[s*0.0048,0.004,0.0142]);});}

/* ---------- IK de dos huesos ---------- */
const _u=V3(0,0,0),_v=V3(0,0,0),_w=V3(0,0,0),_e=V3(0,0,0),_dU=V3(0,0,0),_dF=V3(0,0,0),_x=V3(0,0,0),_m=new THREE.Matrix4();
function ik(B,target,pole){// target y pole en coordenadas del padre del hombro (spine), relativos al hombro
  const a=B.la,b=B.lf;let d=target.length();d=cl(d,Math.abs(a-b)+0.005,a+b-0.002);
  _u.copy(target).normalize();
  _v.copy(pole).addScaledVector(_u,-pole.dot(_u));if(_v.lengthSq()<1e-6)_v.set(0,0,-1).addScaledVector(_u,-_u.z);_v.normalize();
  const ca=cl((a*a+d*d-b*b)/(2*a*d),-1,1),al=Math.acos(ca);
  _e.copy(_u).multiplyScalar(Math.cos(al)*a).addScaledVector(_v,Math.sin(al)*a);// codo
  _dU.copy(_e).normalize();_dF.copy(_u).multiplyScalar(d).sub(_e).normalize();
  _w.copy(_dF).addScaledVector(_dU,-_dF.dot(_dU));if(_w.lengthSq()<1e-6)_w.copy(_v).multiplyScalar(-1);_w.normalize();
  // ejes locales del hombro: -y = brazo, +z = hacia donde dobla el antebrazo
  const Y=_dU.clone().multiplyScalar(-1);_x.crossVectors(Y,_w).normalize();
  _m.makeBasis(_x,Y,_w);B.g.quaternion.setFromRotationMatrix(_m);
  const cb=cl((a*a+b*b-d*d)/(2*a*b),-1,1);B.codo.rotation.set(-(PI-Math.acos(cb)),0,0);}

/* ---------- animación ---------- */
const tmpV=V3(0,0,0),tT=V3(0,0,0),tP=V3(0,0,0);
export class Personaje{
  constructor(id,def,root,cuerpo,P){this.id=id;this.def=def;this.root=root;this.cuerpo=cuerpo;this.P=P;}
  /* st: {t,pos:[x,z],y,yaw,pose (mezclada),paso,ampPaso,agache,inclina,giro,mirar,cabeza:[yaw,pitch,roll],boca,sonrisa,cejas,parpadeo,
          manoR/manoL: Vector3 en mundo (sobrescribe la pose), apunta: Vector3 en mundo (la derecha señala ahí), apuntaIzq } */
  aplicar(st){const P=this.P,d=this.def;const t=st.t||0;
    this.root.position.set(st.pos[0],st.y||0,st.pos[1]);this.root.rotation.y=st.yaw||0;
    const pose=st.pose||POSES.reposo;
    const fase=this.id==='lupe'?1.3:this.id==='soledad'?3.7:0;const resp=Math.sin(t*2.1+fase);
    let bob=resp*0.004,swayZ=Math.sin(t*0.9+(this.id==='lupe'?2:0))*0.012;
    let legL=0,legR=0,kneeL=0,kneeR=0,armSw=0;
    if(st.paso!=null){const ph=st.paso,amp=st.ampPaso??1;legL=Math.sin(ph)*0.5*amp;legR=-legL;
      kneeL=Math.max(0,-Math.cos(ph))*0.75*amp;kneeR=Math.max(0,Math.cos(ph))*0.75*amp;armSw=Math.sin(ph)*0.08*amp;bob+=Math.abs(Math.sin(ph))*0.026*amp-0.01*amp;swayZ+=Math.sin(ph)*0.03*amp;}
    const ag=st.agache||0;
    const pe=st.peso||0;P.caderas.position.y=d.cadera+bob-ag*0.11-Math.abs(pe)*0.004;P.caderas.rotation.z=swayZ+pe*0.085;P.caderas.position.x=pe*0.022;
    P.piernaL.g.rotation.x=-legL-ag*0.85;P.piernaR.g.rotation.x=-legR-ag*0.85;
    P.piernaL.rod.rotation.x=kneeL+ag*1.55;P.piernaR.rod.rotation.x=kneeR+ag*1.55;
    P.piernaL.pie.rotation.x=-ag*0.7-kneeL*0.3;P.piernaR.pie.rotation.x=-ag*0.7-kneeR*0.3;
    const sp=pose.spine||[0,0];if(pe){P.piernaL.g.rotation.z=P.piernaR.g.rotation.z=-(swayZ+pe*0.085);const lib=pe>0?P.piernaR:P.piernaL;lib.g.rotation.x-=0.16*Math.abs(pe);lib.rod.rotation.x+=0.3*Math.abs(pe);lib.pie.rotation.x-=0.12*Math.abs(pe);}else{P.piernaL.g.rotation.z=P.piernaR.g.rotation.z=0;}
    P.spine.rotation.set(sp[0]+(st.inclina||0)+resp*0.008+ag*0.25,sp[1]+(st.giro||0),-swayZ*0.6-pe*0.13);
    this.root.updateMatrixWorld(true);
    // brazos
    const brazo=(B,lado)=>{const hp=pose[lado];const s=B.sx;
      let objetivo=null;
      if(lado==='R'&&st.manoR)objetivo=st.manoR;if(lado==='L'&&st.manoL)objetivo=st.manoL;
      const ap=lado==='R'?st.apunta:st.apuntaIzq;
      if(objetivo){tT.copy(objetivo);P.spine.worldToLocal(tT);tT.sub(B.g.position);tP.set(s*0.6,-1,-0.3);}
      else if(ap){tT.copy(ap);P.spine.worldToLocal(tT);tT.sub(B.g.position).normalize().multiplyScalar((B.la+B.lf)*0.93);tP.set(s*0.3,-1,0);}
      else{tT.set(s*hp.m[0],hp.m[1],hp.m[2]);tP.set(s*hp.p[0],hp.p[1],hp.p[2]);
        if(st.paso!=null&&!(st.manosOcupadas)){const sw=(lado==='L'?-1:1)*armSw;tT.z+=sw*1.6;tT.y+=Math.abs(sw)*0.2;}
        const ola=(st.ola??pose.ola??0);if(ola&(lado==='R'?1:2)){tT.x+=s*Math.sin(t*10)*0.045;}
        if(st.gesto){const g=st.gesto;tT.x+=s*Math.sin(t*3.1+(lado==='L'?1:0))*0.025*g;tT.y+=Math.sin(t*4.3+(lado==='L'?2:0))*0.03*g;}}
      ik(B,tT,tP);
      const dd=pose.dedo||[0,0];const ext=lado==='R'?dd[0]:dd[1];const ext2=(ap?1:ext);
      B.dedo.scale.setScalar(0.6+ext2*0.4);B.dedo.rotation.x=(1-ext2)*1.3;
      const pu=(pose.pulgar||[0,0])[lado==='R'?0:1];B.pulgar.rotation.set(0,0,pu?-s*2.2:0);B.pulgar.scale.setScalar(pu?1.35:1);
      B.mano.rotation.set(0,0,0);};
    brazo(P.brazoL,'L');brazo(P.brazoR,'R');
    // cabeza
    let hy=0,hpch=0,hr=0;
    if(st.mirar){tmpV.copy(st.mirar);P.cuello.worldToLocal(tmpV);
      hy=Math.atan2(tmpV.x,tmpV.z);hpch=-Math.atan2(tmpV.y-0.18,Math.hypot(tmpV.x,tmpV.z));hy=cl(hy,-1.1,1.1);hpch=cl(hpch,-0.5,0.45);}
    if(st.cabeza){hy+=st.cabeza[0];hpch+=st.cabeza[1];hr+=st.cabeza[2]||0;}
    hr+=Math.sin(t*1.3+(this.id==='lupe'?2:0))*0.03;
    P.cuello.rotation.set(hpch*0.35,hy*0.35,0);P.cabeza.rotation.set(hpch*0.65,hy*0.65,hr);
    const blink=st.parpadeo||0;
    P.ojos.forEach(e=>{e.o.scale.y=1.12*(1-blink*0.92);e.b.visible=blink<0.5;
      if(e.par&&e.par.giro){const c=Math.max(st.parpados??0.3,blink);e.o.scale.y=1.06;e.par.iris.visible=c<0.9;e.par.b2.visible=c<0.8;e.par.giro.rotation.x=-lerp(0.96,-1.3,c);e.b.visible=c<0.62;}
      e.g.position.copy(e.base);e.g.position.x+=cl(hy*0.5,-0.5,0.5)*0.007;e.g.position.y+=-cl(hpch,-0.5,0.5)*0.008;});
    const ce=st.cejas||{};const sube=ce.sube||0,enojo=ce.enojo||0;
    P.cejas.forEach(c=>{c.g.position.copy(c.base);c.g.position.y+=sube*0.017-enojo*0.008;c.g.quaternion.copy(c.q);const una=c.s<0?(ce.der||0):(ce.izq||0);c.g.position.y+=una*0.017;c.g.rotateZ(c.s*(enojo*0.4-sube*0.14-una*0.22)+c.s*(this.esChepe?-0.06:this.id==='soledad'?0.0:0.08));});
    const open=cl(st.boca||0),smile=st.sonrisa??0.6;const B=P.boca;
    B.boca.scale.set(lerp(0.85+smile*0.25,0.95,open),lerp(0.24+smile*0.14,1.2,open),1);
    if(B.lab){const ks=cl((smile-0.3)/0.6),ap=B.lab.geometry.attributes.position;for(let i=0;i<ap.array.length;i++)ap.array[i]=lerp(B.labN[i],B.labS[i],ks);ap.needsUpdate=true;
      B.lab.scale.set(1.06*(1-0.1*open),1.06*(1+0.95*open),1);B.br.position.y=-0.0135-0.0135*open;B.hu.scale.set(1.18*(1-0.12*open)*(open>0.05?1:1.18),0.075+0.86*open,1);}
    else B.lengua.visible=open>0.3;if(!B.lab){B.lengua.scale.set(1.2,0.6*cl((open-0.3)/0.5),1);B.dientes.visible=open>0.22;}
    if(P.cola){const v=st.paso!=null?Math.sin(st.paso*2)*0.15:0;P.cola.rotation.x=0.15+Math.sin(t*1.7)*0.05-hpch*0.5+v*0.3;P.cola.rotation.z=Math.sin(t*1.3)*0.06+v-hy*0.15;P.cola2.rotation.x=Math.sin(t*1.7-0.6)*0.07+v*0.2;P.cola2.rotation.z=Math.sin(t*1.3-0.5)*0.08+v*0.6;}
    if(P.melena){const v=st.paso!=null?Math.sin(st.paso)*0.035:0;const vi=st.viento||0;P.melena.rotation.set(-hpch*0.6+0.02*Math.sin(t*1.1)-vi*0.12,-hy*0.28,-hr*0.75+0.014*Math.sin(t*1.4)+v+vi*0.05*Math.sin(t*5));
      P.mechones.forEach((m,i)=>{m.rotation.set(0.02*Math.sin(t*1.6+i*1.3)-vi*0.1,0,0.02*Math.sin(t*1.25+i)+v*0.8+vi*0.06*Math.sin(t*6+i));});}
    if(P.falda){const v=st.paso!=null?1:0;P.falda.rotation.set(v*0.05*Math.sin((st.paso||0)*2)+0.008*Math.sin(t*1.3),v*0.07*Math.sin(st.paso||0),0.012*Math.sin(t*1.05)+v*0.05*Math.sin(st.paso||0));}
    if(P.capa){const vi=st.viento||0;P.capa.rotation.set(0.03+0.02*Math.sin(t*1.7)+vi*(0.22+0.06*Math.sin(t*7)),0,0.02*Math.sin(t*1.2));P.capa.scale.set(1+vi*0.18,1,1+vi*0.2);}
    if(P.bigoteMurci){const b=P.bigoteMurci,v=st.vuelo||0,al=st.aleteo??0;b.alas.forEach(w=>{w.pv.rotation.y=-w.s*(0.34+al*(0.55*Math.sin(t*34)-0.15));});
      b.g.position.copy(b.base);b.g.quaternion.copy(b.q);if(st.vueloPos){tmpV.copy(st.vueloPos);P.cabeza.worldToLocal(tmpV);b.g.position.lerp(tmpV,v);}b.g.scale.setScalar(1+(st.bigoteEsc||0));}
    P.sombra.scale.setScalar(1-ag*0.1);}
  get esChepe(){return this.id==='chepe'||this.id==='chepeGotico';}
  /* cuánto maquillaje se ve: 0 = cara lavada, 1 = completo (para comparar el contraste) */
  maquillaje(k){const d=this.def;if(this.id!=='soledad')return;const c0=new THREE.Color(),c1=new THREE.Color();
    this.P.ojos.forEach(e=>{e.par.somb.material.opacity=k;e.par.somb.visible=k>0.01;e.par.del.material.opacity=k;e.par.del.visible=k>0.01;e.par.lm.color.set(d.piel).lerp(c1.set(d.sombraOjo),k);e.par.bordeM.color.set(0x8a6458).lerp(c1.set(0x0c090f),k);});
    this.P.boca.labM.color.set(d.labioNat).lerp(c1.set(d.labio),k);this.P.boca.labM.roughness=lerp(0.6,0.24,k);this.P.boca.br.material.opacity=0.5*k;this.P.rubor.opacity=lerp(0.35,1,k);}
  /* posición de la mano en el mundo (para colgarle objetos) */
  mano(lado='R',out=V3(0,0,0)){const B=lado==='R'?this.P.brazoR:this.P.brazoL;B.mano.updateMatrixWorld(true);return B.mano.localToWorld(out.set(0,-0.035,0.01));}
}

/* mezcla de poses (k: 0..1) */
export function mezclarPose(a,b,k){if(k<=0)return a;if(k>=1)return b;
  const mixH=(u,v)=>({m:u.m.map((x,i)=>lerp(x,v.m[i],k)),p:u.p.map((x,i)=>lerp(x,v.p[i],k))});
  const mx=(u,v)=>(u||[0,0]).map((x,i)=>lerp(x,(v||[0,0])[i],k));
  return {L:mixH(a.L,b.L),R:mixH(a.R,b.R),spine:mx(a.spine,b.spine),dedo:mx(a.dedo,b.dedo),pulgar:k>0.5?b.pulgar:a.pulgar,ola:k>0.5?b.ola:a.ola};}

/* parpadeo determinista: devuelve 0..1 */
export function parpadeo(t,semilla=0){const per=3.1+(semilla%3)*0.7;const ph=((t+semilla*1.37)%per+per)%per;
  const d=0.16;if(ph<d)return Math.sin(ph/d*PI);
  if(semilla%2===0&&ph>0.3&&ph<0.3+d)return Math.sin((ph-0.3)/d*PI)*0.9;return 0;}
