/* Personajes recurrentes del canal: DON CHEPE (el mecánico que sabe) y LUPE (la curiosa que pregunta).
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
    brazo:[0.155,0.145],pierna:[0.18,0.17],radioPierna:0.062,cadera:0.39,radioBrazo:0.046,mano:0.047}
};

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
  const esChepe=id==='chepe';
  const ropaArriba=esChepe?mat(d.camisa,0.82):mat(d.sudadera,0.88);
  const ropaPierna=esChepe?mat(d.overol,0.82):mat(d.jeans,0.8);
  const zap=esChepe?mat(d.botas,0.55):mat(d.tenis,0.5),suela=mat(d.suela,0.8);

  /* caderas y piernas */
  const caderas=grupo(cuerpo,[0,d.cadera,0]);P.caderas=caderas;
  const pierna=(lado)=>{const sx=lado==='L'?1:-1;const g=grupo(caderas,[sx*d.piernaSep,0,0]);
    const [lm,lp]=d.pierna,rp=d.radioPierna;
    add(g,new THREE.CapsuleGeometry(rp,lm-0.02,8,20),ropaPierna,[0,-lm/2+0.01,0]);
    const rod=grupo(g,[0,-lm,0]);
    add(rod,new THREE.CapsuleGeometry(rp*0.9,lp-0.05,8,20),ropaPierna,[0,-lp/2,0]);
    add(rod,new THREE.CylinderGeometry(rp*0.98,rp*1.02,0.034,20),esChepe?mat(d.overolOsc,0.8):mat(d.jeansOsc,0.8),[0,-lp+0.04,0]);
    const pie=grupo(rod,[0,-lp,0]);
    add(pie,new THREE.SphereGeometry(esChepe?0.08:0.074,22,14),zap,[0,0.0,0.035],[0,0,0],[0.85,0.58,1.32]);
    add(pie,new THREE.CylinderGeometry(0.07,0.072,0.024,22),suela,[0,-0.03,0.035],[0,0,0],[0.95,1,1.4]);
    if(!esChepe)add(pie,new THREE.TorusGeometry(0.03,0.006,6,16),mat(0xff6b5a,0.6),[0,0.02,0.075],[PI/2-0.6,0,0]);
    else add(pie,new THREE.TorusGeometry(0.034,0.007,6,16),mat(0x2a1d16,0.6),[0,0.02,0.07],[PI/2-0.6,0,0]);
    return {g,rod,pie};};
  P.piernaL=pierna('L');P.piernaR=pierna('R');

  /* torso */
  const spine=grupo(caderas,[0,-0.03,0]);P.spine=spine;
  const T=d.torso;
  const tex=texturaTorso((x,w,h)=>{
    if(esChepe){// camisa blanca arriba, overol azul con peto, tirantes, botones y bolsillo; trapo rojo atrás
      x.fillStyle='#f1ede3';x.fillRect(0,0,w,h);
      const azul='#2f5ea6';x.fillStyle=azul;x.fillRect(0,h*0.5,w,h*0.5);
      x.beginPath();x.moveTo(w*0.37,h*0.52);x.lineTo(w*0.385,h*0.2);x.lineTo(w*0.615,h*0.2);x.lineTo(w*0.63,h*0.52);x.closePath();x.fill();
      x.fillRect(w*0.39,0,w*0.045,h*0.22);x.fillRect(w*0.565,0,w*0.045,h*0.22);// tirantes al frente
      x.beginPath();x.moveTo(w*0.02,h*0.52);x.lineTo(w*0.09,0);x.lineTo(w*0.14,0);x.lineTo(w*0.07,h*0.52);x.fill();// tirantes cruzados atrás
      x.beginPath();x.moveTo(w*0.98,h*0.52);x.lineTo(w*0.91,0);x.lineTo(w*0.86,0);x.lineTo(w*0.93,h*0.52);x.fill();
      x.strokeStyle='rgba(255,214,140,.7)';x.lineWidth=3;x.setLineDash([10,8]);
      x.beginPath();x.moveTo(w*0.395,h*0.24);x.lineTo(w*0.605,h*0.24);x.lineTo(w*0.615,h*0.5);x.moveTo(w*0.395,h*0.24);x.lineTo(w*0.385,h*0.5);x.stroke();
      x.beginPath();x.moveTo(0,h*0.55);x.lineTo(w,h*0.55);x.stroke();x.setLineDash([]);
      x.fillStyle='#244b88';x.fillRect(w*0.45,h*0.28,w*0.1,h*0.12);
      x.fillStyle='#ffcf3a';x.fillRect(w*0.525,h*0.21,w*0.01,h*0.1);x.fillStyle='#333';x.fillRect(w*0.525,h*0.2,w*0.01,h*0.02);
      x.fillStyle='#ffd24a';[0.412,0.588].forEach(u=>{x.beginPath();x.arc(w*u,h*0.225,12,0,7);x.fill();x.strokeStyle='#b88a1a';x.lineWidth=3;x.stroke();});
      x.fillStyle='#244b88';x.fillRect(w*0.94,h*0.62,w*0.06,h*0.16);x.fillRect(0,h*0.62,w*0.06,h*0.16);// bolsillos traseros
      x.fillStyle='#d63a33';x.fillRect(w*0.955,h*0.57,w*0.035,h*0.3);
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
  if(!esChepe){// capucha detrás del cuello
    add(spine,new THREE.TorusGeometry(0.075,0.036,10,24),mat(d.sudaderaOsc,0.88),[0,T.alto-0.02,-0.055],[PI/2+0.4,0,0],[1.15,1,1]);
    add(spine,new THREE.SphereGeometry(0.1,18,12),mat(d.sudadera,0.88),[0,T.alto-0.075,-0.105],[0.2,0,0],[1.05,0.95,0.5]);}
  else add(spine,new THREE.TorusGeometry(0.06,0.017,8,22),mat(0xe8e3d6,0.82),[0,T.alto-0.01,0],[PI/2,0,0]);

  /* brazos (IK de dos huesos) */
  const hombroY=T.alto-0.065;
  const brazo=(lado)=>{const sx=lado==='L'?1:-1;const g=grupo(spine,[sx*d.hombroX,hombroY,0]);
    const [la,lf]=d.brazo,rb=d.radioBrazo;
    add(g,new THREE.SphereGeometry(esChepe?rb*1.25:rb*1.08,18,14),ropaArriba,[0,esChepe?-0.005:-0.012,0]);
    if(esChepe){// manga corta con dobladillo y brazo de piel
      add(g,new THREE.CylinderGeometry(rb*1.25,rb*1.32,0.075,20,1,true),ropaArriba,[0,-0.04,0]);
      add(g,new THREE.TorusGeometry(rb*1.3,0.008,8,22),mat(0xe2dccd,0.85),[0,-0.078,0],[PI/2,0,0]);
      add(g,new THREE.CapsuleGeometry(rb*0.95,la-0.05,8,16),piel,[0,-la/2-0.005,0]);}
    else add(g,new THREE.CapsuleGeometry(rb,la-0.03,8,16),ropaArriba,[0,-la/2,0]);
    const codo=grupo(g,[0,-la,0]);
    if(esChepe)add(codo,new THREE.CapsuleGeometry(rb*0.88,lf-0.04,8,16),piel,[0,-lf/2,0]);
    else{add(codo,new THREE.CapsuleGeometry(rb*0.92,lf-0.06,8,16),ropaArriba,[0,-lf/2+0.01,0]);
      add(codo,new THREE.CylinderGeometry(rb*0.85,rb*0.9,0.03,18),mat(d.sudaderaOsc,0.88),[0,-lf+0.022,0]);}
    const mano=grupo(codo,[0,-lf,0]);
    add(mano,new THREE.SphereGeometry(d.mano,20,14),piel,[0,-0.032,0.0],[0,0,0],[0.92,1.08,0.78]);
    const pulgar=grupo(mano,[-sx*0.03,-0.02,0.022]);add(pulgar,new THREE.CapsuleGeometry(0.015,0.032,4,10),piel,[0,-0.016,0],[0,0,sx*0.65]);
    const dedo=grupo(mano,[0,-0.066,0.012]);add(dedo,new THREE.CapsuleGeometry(0.0135,0.045,4,10),piel,[0,-0.022,0]);
    return {g,codo,mano,pulgar,dedo,sx,la,lf};};
  P.brazoL=brazo('L');P.brazoR=brazo('R');

  /* cabeza */
  const cuello=grupo(spine,[0,T.alto-0.015,0]);P.cuello=cuello;
  add(cuello,new THREE.CylinderGeometry(0.047,0.052,0.07,16),piel,[0,0.02,0]);
  const cabeza=grupo(cuello,[0,0.05,0]);P.cabeza=cabeza;
  const R=d.cabezaR;const cy=R*0.95;P.cy=cy;
  const cab=add(cabeza,new THREE.SphereGeometry(R,48,36),piel,[0,cy,0],[0,0,0],[1,0.97,0.95]);
  const RS=[R,R*0.97,R*0.95];// semiejes de la cabeza
  const superficie=(x,y)=>{// punto y normal sobre el elipsoide de la cabeza (local de 'cabeza')
    const zz=RS[2]*Math.sqrt(Math.max(0,1-(x/RS[0])**2-(y/RS[1])**2));
    const n=V3(x/(RS[0]**2),y/(RS[1]**2),zz/(RS[2]**2)).normalize();return {p:V3(x,cy+y,zz),n};};
  [-1,1].forEach(s=>add(cabeza,new THREE.SphereGeometry(0.042,16,12),pielOsc,[s*R*0.97,cy-0.005,-0.01],[0,0,0],[0.5,0.9,0.75]));
  // ojos
  const ojoM=new THREE.MeshStandardMaterial({color:0x15110f,roughness:0.2}),brillo=new THREE.MeshBasicMaterial({color:0xffffff});
  const ojos=[];[-1,1].forEach(s=>{const sp=superficie(s*0.07,0.005);const g=grupo(cabeza);g.position.copy(sp.p);orientar(g,sp.n);
    const o=add(g,new THREE.SphereGeometry(0.033,20,16),ojoM,[0,0,0],[0,0,0],[0.8,1.12,0.42],false);
    const b=add(g,new THREE.SphereGeometry(0.0095,10,8),brillo,[0.01*s*0+0.009,0.013,0.012],[0,0,0],[1,1,0.6],false);
    if(!esChepe)add(g,new THREE.BoxGeometry(0.022,0.0065,0.006),ojoM,[s*0.026,0.03,0.004],[0,0,s*0.55],[1,1,1],false);
    ojos.push({g,o,b,s,base:g.position.clone()});});
  P.ojos=ojos;
  // cejas
  const cejaM=mat(d.cejas,0.8);const cejas=[];
  [-1,1].forEach(s=>{const sp=superficie(s*0.073,0.072);const g=grupo(cabeza);g.position.copy(sp.p).addScaledVector(sp.n,0.004);orientar(g,sp.n);
    const w=esChepe?0.07:0.056,h=esChepe?0.02:0.012;
    add(g,new THREE.CapsuleGeometry(h/2,w-h,4,10),cejaM,[0,0,0],[0,0,PI/2],[1,1,0.55],false);
    cejas.push({g,s,base:g.position.clone(),q:g.quaternion.clone()});});
  P.cejas=cejas;
  // nariz
  {const sp=superficie(0,-0.025);add(cabeza,new THREE.SphereGeometry(esChepe?0.036:0.025,18,14),pielOsc,[0,sp.p.y,sp.p.z+(esChepe?0.012:0.008)],[0,0,0],[1,0.9,0.85]);}
  // boca: forma de "D" (sonrisa abierta) que se escala con la voz
  const bocaY=esChepe?-0.098:-0.092;const spb=superficie(0,bocaY);
  const bocaG=grupo(cabeza);bocaG.position.copy(spb.p).addScaledVector(spb.n,0.0035);orientar(bocaG,spb.n);
  const bw=esChepe?0.064:0.058;
  const sh=new THREE.Shape();sh.moveTo(-bw/2,0);sh.lineTo(bw/2,0);sh.absarc(0,0,bw/2,0,-PI,true);
  const boca=add(bocaG,new THREE.ShapeGeometry(sh,20),new THREE.MeshStandardMaterial({color:0x4a1515,roughness:0.6,side:THREE.DoubleSide}),[0,0,0],[0,0,0],[1,0.3,1],false);
  const shl=new THREE.Shape();shl.absarc(0,0,bw*0.3,0,PI*2,false);
  const lengua=add(bocaG,new THREE.ShapeGeometry(shl,14),new THREE.MeshStandardMaterial({color:0xe2646e,roughness:0.6,side:THREE.DoubleSide}),[0,-bw*0.32,0.0008],[0,0,0],[1.2,0.6,1],false);
  const dientes=add(bocaG,new THREE.PlaneGeometry(bw*0.74,0.009),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.4,side:THREE.DoubleSide}),[0,-0.0045,0.0012],[0,0,0],[1,1,1],false);
  P.boca={g:bocaG,boca,lengua,dientes,bw};
  if(!esChepe){const mj=new THREE.MeshBasicMaterial({color:0xff7a7a,transparent:true,opacity:0.33,depthWrite:false});
    [-1,1].forEach(s=>{const sp=superficie(s*0.118,-0.045);const m=add(cabeza,new THREE.CircleGeometry(0.027,20),mj,[0,0,0],[0,0,0],[1,0.7,1],false);m.position.copy(sp.p).addScaledVector(sp.n,0.002);orientar(m,sp.n);});}

  if(esChepe){
    const big=mat(d.bigote,0.85);
    [-1,1].forEach(s=>{const sp=superficie(s*0.036,-0.062);const m=add(cabeza,new THREE.SphereGeometry(0.044,18,12),big,[0,0,0],[0,0,0],[1.2,0.56,0.62]);m.position.copy(sp.p).addScaledVector(sp.n,0.012);m.rotation.set(0,s*0.35,s*0.42);});
    const pelo=mat(d.pelo,0.9);
    add(cabeza,nucaGeo(R*1.02,PI*1.05,PI*0.36,PI*0.72),pelo,[0,cy,-0.004]);
    [-1,1].forEach(s=>add(cabeza,new THREE.BoxGeometry(0.022,0.07,0.045),pelo,[s*R*0.955,cy+0.035,0.03]));
    const gor=mat(d.gorra,0.68);
    add(cabeza,new THREE.SphereGeometry(R*1.05,40,20,0,PI*2,0,PI*0.47),gor,[0,cy+0.014,-0.006],[-0.12,0,0],[1,0.95,1.02]);
    add(cabeza,new THREE.CylinderGeometry(0.165,0.165,0.015,32,1,false,-PI/2,PI),gor,[0,cy+0.07,0.12],[0.2,0,0],[1.05,1,0.95]);
    add(cabeza,new THREE.SphereGeometry(0.017,10,8),gor,[0,cy+R*1.02,-0.03]);
    add(cabeza,new THREE.TorusGeometry(R*1.04,0.008,6,44),mat(0xa82420,0.7),[0,cy+0.03,-0.006],[PI/2-0.12,0,0]);
  }else{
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
    const resp=Math.sin(t*2.1+(this.id==='lupe'?1.3:0));
    let bob=resp*0.004,swayZ=Math.sin(t*0.9+(this.id==='lupe'?2:0))*0.012;
    let legL=0,legR=0,kneeL=0,kneeR=0,armSw=0;
    if(st.paso!=null){const ph=st.paso,amp=st.ampPaso??1;legL=Math.sin(ph)*0.5*amp;legR=-legL;
      kneeL=Math.max(0,-Math.cos(ph))*0.75*amp;kneeR=Math.max(0,Math.cos(ph))*0.75*amp;armSw=Math.sin(ph)*0.08*amp;bob+=Math.abs(Math.sin(ph))*0.026*amp-0.01*amp;swayZ+=Math.sin(ph)*0.03*amp;}
    const ag=st.agache||0;
    P.caderas.position.y=d.cadera+bob-ag*0.11;P.caderas.rotation.z=swayZ;
    P.piernaL.g.rotation.x=-legL-ag*0.85;P.piernaR.g.rotation.x=-legR-ag*0.85;
    P.piernaL.rod.rotation.x=kneeL+ag*1.55;P.piernaR.rod.rotation.x=kneeR+ag*1.55;
    P.piernaL.pie.rotation.x=-ag*0.7-kneeL*0.3;P.piernaR.pie.rotation.x=-ag*0.7-kneeR*0.3;
    const sp=pose.spine||[0,0];P.spine.rotation.set(sp[0]+(st.inclina||0)+resp*0.008+ag*0.25,sp[1]+(st.giro||0),-swayZ*0.6);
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
      e.g.position.copy(e.base);e.g.position.x+=cl(hy*0.5,-0.5,0.5)*0.007;e.g.position.y+=-cl(hpch,-0.5,0.5)*0.008;});
    const ce=st.cejas||{};const sube=ce.sube||0,enojo=ce.enojo||0;
    P.cejas.forEach(c=>{c.g.position.copy(c.base);c.g.position.y+=sube*0.017-enojo*0.008;c.g.quaternion.copy(c.q);c.g.rotateZ(c.s*(enojo*0.4-sube*0.14)+c.s*(this.id==='chepe'?-0.06:0.08));});
    const open=cl(st.boca||0),smile=st.sonrisa??0.6;const B=P.boca;
    B.boca.scale.set(lerp(0.85+smile*0.25,0.95,open),lerp(0.24+smile*0.14,1.2,open),1);
    B.lengua.visible=open>0.3;B.lengua.scale.set(1.2,0.6*cl((open-0.3)/0.5),1);B.dientes.visible=open>0.22;
    if(P.cola){const v=st.paso!=null?Math.sin(st.paso*2)*0.15:0;P.cola.rotation.x=0.15+Math.sin(t*1.7)*0.05-hpch*0.5+v*0.3;P.cola.rotation.z=Math.sin(t*1.3)*0.06+v-hy*0.15;P.cola2.rotation.x=Math.sin(t*1.7-0.6)*0.07+v*0.2;P.cola2.rotation.z=Math.sin(t*1.3-0.5)*0.08+v*0.6;}
    P.sombra.scale.setScalar(1-ag*0.1);}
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
