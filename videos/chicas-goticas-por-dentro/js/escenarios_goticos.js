/* Escenarios del episodio 3: TALLER en noche de tormenta (con puerta doble que se abre), ESTUDIO de fotos de color cambiable,
   BANDA transportadora de patitos y CALLE con la multitud. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI=Math.PI,TAU=PI*2;
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);
const rnd=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
function M(color,rough=0.8,metal=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});}
function malla(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],sombra=true){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=sombra;m.receiveShadow=true;parent.add(m);return m;}
const rbox=(w,h,d,r=0.01,s=2)=>new RoundedBoxGeometry(w,h,d,s,r);
function canvasTex(w,h,fn,rep=[1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);t.anisotropy=8;return t;}
function ruido(x,w,h,n,c1,a,rmin,rmax,seed=0){for(let i=0;i<n;i++){x.fillStyle=c1.replace('A',(a*(0.4+rnd(seed+i*3)*0.6)).toFixed(3));const r=rmin+rnd(seed+i*7)*(rmax-rmin);x.beginPath();x.arc(rnd(seed+i)*w,rnd(seed+i*5+1)*h,r,0,TAU);x.fill();}}
function cielo(top,bot){return canvasTex(16,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,w,h);});}

const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
/* puerta: centro, media anchura y altura */
const DX=1.75,AP=0.68,AH=1.95;

/* ---------- TALLER DE NOCHE CON TORMENTA ---------- */
export function crearTallerTormenta(){
  const scene=new THREE.Scene();scene.name='tallerTormenta';
  scene.background=new THREE.Color(0x1a1726);
  scene.fog=new THREE.Fog(0x1f1b2e,7,17);
  const hemi=new THREE.HemisphereLight(0xd9d2ff,0x3a2d3c,0.62);scene.add(hemi);
  const clave=new THREE.SpotLight(0xffdcb0,14.5,9,0.75,0.55,1.6);clave.position.set(1.0,3.2,2.0);clave.castShadow=true;clave.shadow.mapSize.set(2048,2048);clave.shadow.bias=-0.0003;clave.shadow.normalBias=0.02;clave.shadow.radius=4;scene.add(clave);scene.add(clave.target);
  const relleno=new THREE.DirectionalLight(0xbcd2ff,0.7);relleno.position.set(-2.5,2.0,2.5);scene.add(relleno);
  const contra=new THREE.PointLight(0xa77bff,3.4,7,1.6);contra.position.set(-1.6,1.9,-1.5);scene.add(contra);
  // piso
  const texPiso=canvasTex(1024,1024,(x,w,h)=>{x.fillStyle='#8d8a84';x.fillRect(0,0,w,h);ruido(x,w,h,12000,'rgba(255,255,255,A)',0.07,0.6,2,4);ruido(x,w,h,9000,'rgba(40,36,30,A)',0.08,0.6,2,8);
    ruido(x,w,h,30,'rgba(30,26,22,A)',0.25,20,70,13);// manchas de aceite
    x.strokeStyle='rgba(60,56,50,.5)';x.lineWidth=3;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*w/4,0);x.lineTo(i*w/4,h);x.stroke();x.beginPath();x.moveTo(0,i*h/4);x.lineTo(w,i*h/4);x.stroke();}},[3,3]);
  malla(scene,new THREE.PlaneGeometry(12,12),new THREE.MeshStandardMaterial({map:texPiso,roughness:0.55,metalness:0.05}),[0,0,0],[-PI/2,0,0],[1,1,1],false);
  // franja amarilla de seguridad
  malla(scene,new THREE.PlaneGeometry(4.2,0.08),M(0xf2c230,0.6),[0,0.002,-1.55],[-PI/2,0,0],[1,1,1],false);
  // muros de block pintado
  const texBlock=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#7d8f9c';x.fillRect(0,0,w,h);x.strokeStyle='rgba(50,60,70,.45)';x.lineWidth=4;
    for(let r=0;r<8;r++){x.beginPath();x.moveTo(0,r*64);x.lineTo(w,r*64);x.stroke();for(let c=0;c<4;c++){const xx=c*128+(r%2)*64;x.beginPath();x.moveTo(xx,r*64);x.lineTo(xx,r*64+64);x.stroke();}}
    ruido(x,w,h,4000,'rgba(255,255,255,A)',0.06,0.6,2,3);},[4,2]);
  const mBlock=new THREE.MeshStandardMaterial({map:texBlock,roughness:0.92});
  const bl=(x0,x1,y0,y1)=>{const w=x1-x0,h=y1-y0,g=new THREE.BoxGeometry(w,h,0.2);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+(x0+x1)/2+4)/8,(p.getY(i)+(y0+y1)/2)/3.2);
    malla(scene,g,mBlock,[(x0+x1)/2,(y0+y1)/2,-2.3],[0,0,0],[1,1,1],false);};
  bl(-4,DX-AP,0,3.2);bl(DX+AP,5,0,3.2);bl(DX-AP,DX+AP,AH,3.2);
  malla(scene,new THREE.BoxGeometry(0.2,3.2,8),mBlock,[-2.9,1.6,0],[0,0,0],[1,1,1],false);
  // tablero perforado con herramientas
  const texPeg=canvasTex(512,256,(x,w,h)=>{x.fillStyle='#b98b55';x.fillRect(0,0,w,h);x.fillStyle='rgba(60,40,20,.55)';for(let i=0;i<32;i++)for(let j=0;j<16;j++){x.beginPath();x.arc(8+i*16,8+j*16,2.6,0,TAU);x.fill();}});
  malla(scene,new THREE.BoxGeometry(2.6,1.15,0.03),new THREE.MeshStandardMaterial({map:texPeg,roughness:0.85}),[-0.2,1.55,-2.18],[0,0,0],[1,1,1],false);
  const herr=new THREE.Group();scene.add(herr);
  const acero=M(0xb9bec6,0.3,0.9),rojo=M(0xd33a2f,0.5),amar=M(0xf2b632,0.5),azul=M(0x2f6fd0,0.5),negro=M(0x222222,0.6);
  for(let i=0;i<7;i++){const s=0.16+i*0.025;const g=new THREE.Group();g.position.set(-1.35+i*0.11,1.62,-2.15);herr.add(g);
    malla(g,rbox(0.022,s,0.008,0.004),acero,[0,0,0]);malla(g,new THREE.TorusGeometry(0.02,0.007,6,12,PI*1.4),acero,[0,s/2+0.012,0],[0,0,-PI*0.2]);}
  [[0.05,rojo],[0.13,amar],[0.21,azul],[0.29,rojo]].forEach(([dx,m],i)=>{const g=new THREE.Group();g.position.set(-0.45+dx,1.55,-2.15);herr.add(g);malla(g,new THREE.CylinderGeometry(0.014,0.016,0.11,10),m,[0,0.05,0]);malla(g,new THREE.CylinderGeometry(0.004,0.004,0.13,6),acero,[0,-0.07,0]);});
  {const g=new THREE.Group();g.position.set(0.25,1.6,-2.14);herr.add(g);malla(g,rbox(0.03,0.26,0.025,0.006),M(0x8a5a32,0.6),[0,0,0]);malla(g,rbox(0.12,0.04,0.035,0.008),acero,[0,0.14,0]);}
  {const g=new THREE.Group();g.position.set(0.55,1.55,-2.14);g.rotation.z=0.3;herr.add(g);malla(g,rbox(0.018,0.2,0.012,0.004),rojo,[-0.02,-0.05,0],[0,0,0.12]);malla(g,rbox(0.018,0.2,0.012,0.004),rojo,[0.02,-0.05,0],[0,0,-0.12]);malla(g,rbox(0.03,0.07,0.014,0.005),acero,[0,0.08,0]);}
  {const g=new THREE.Group();g.position.set(0.85,1.6,-2.14);herr.add(g);malla(g,new THREE.BoxGeometry(0.36,0.09,0.004),acero,[0,0,0]);malla(g,rbox(0.1,0.1,0.03,0.01),amar,[-0.21,0,0]);}
  // banco de trabajo
  const banco=new THREE.Group();banco.position.set(-0.2,0,-1.95);scene.add(banco);
  const texTabla=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#a8743f';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.strokeStyle=`rgba(70,40,15,${0.15+rnd(i)*0.2})`;x.lineWidth=1+rnd(i+1)*2;x.beginPath();x.moveTo(0,rnd(i+2)*h);x.lineTo(w,rnd(i+3)*h);x.stroke();}});
  malla(banco,rbox(2.2,0.07,0.6,0.01),new THREE.MeshStandardMaterial({map:texTabla,roughness:0.7}),[0,0.88,0]);
  [[-1.0,-0.24],[1.0,-0.24],[-1.0,0.24],[1.0,0.24]].forEach(([x,z])=>malla(banco,new THREE.BoxGeometry(0.05,0.86,0.05),M(0x3a3f46,0.5,0.6),[x,0.43,z]));
  malla(banco,new THREE.BoxGeometry(2.1,0.03,0.55),M(0x3a3f46,0.6,0.5),[0,0.25,0]);
  // prensa de banco
  const prensa=new THREE.Group();prensa.position.set(-0.85,0.92,0.18);banco.add(prensa);malla(prensa,rbox(0.14,0.1,0.12,0.015),azul,[0,0.05,0]);malla(prensa,new THREE.CylinderGeometry(0.008,0.008,0.22,8),acero,[0,0.06,0.12],[PI/2,0,0]);
  // caja de herramientas roja sobre el banco y latas
  malla(banco,rbox(0.45,0.2,0.22,0.02),rojo,[0.55,1.02,-0.05]);malla(banco,new THREE.TorusGeometry(0.08,0.012,6,16,PI),negro,[0.55,1.12,-0.05]);
  [[0.0,0x2fa2d8],[0.12,0xe8c341],[-0.12,0x58a05a]].forEach(([dx,c])=>malla(banco,new THREE.CylinderGeometry(0.05,0.05,0.12,16),M(c,0.4,0.5),[0.05+dx,0.98,0.1]));
  // gabinete rojo con cajones
  const gab=new THREE.Group();gab.position.set(-1.92,0,-1.88);scene.add(gab);
  malla(gab,rbox(0.8,1.05,0.5,0.025),M(0xc8302a,0.35,0.3),[0,0.6,0]);
  for(let i=0;i<6;i++){malla(gab,rbox(0.74,0.13,0.02,0.006),M(0xd9473d,0.35,0.3),[0,0.2+i*0.16,0.26]);malla(gab,rbox(0.4,0.02,0.03,0.008),acero,[0,0.22+i*0.16,0.28]);}
  [[-0.32,-0.2],[0.32,-0.2],[-0.32,0.2],[0.32,0.2]].forEach(([x,z])=>malla(gab,new THREE.SphereGeometry(0.04,10,8),negro,[x,0.04,z]));
  // estante lateral con latas y cajas
  const est=new THREE.Group();est.position.set(-2.6,0,-0.4);scene.add(est);
  for(let i=0;i<4;i++)malla(est,new THREE.BoxGeometry(0.45,0.03,1.6),M(0x58606a,0.5,0.6),[0,0.35+i*0.5,0]);
  [[-0.78],[0.78]].forEach(([z])=>malla(est,new THREE.BoxGeometry(0.04,2.0,0.04),M(0x58606a,0.5,0.6),[0.2,1.0,z]));
  const colores=[0xe24a3b,0x2f8fd8,0xf0c23b,0x5aa35a,0xeeeeee,0x9a5ad8];
  for(let i=0;i<14;i++){const sh=Math.floor(i/4)%4;const z=-0.6+(i%4)*0.38+rnd(i)*0.05;if(rnd(i*3)>0.5)malla(est,new THREE.CylinderGeometry(0.07,0.07,0.16,16),M(colores[i%6],0.45,0.3),[0,0.45+sh*0.5,z]);
    else malla(est,rbox(0.28,0.2,0.3,0.01),M(0xb9905a,0.9),[0,0.47+sh*0.5,z]);}
  // tambo azul, extintor, llantas
  malla(scene,new THREE.CylinderGeometry(0.28,0.28,0.88,24),M(0x2f5fb0,0.45,0.4),[-2.2,0.44,1.3]);
  [0.25,0.55,0.75].forEach(y=>malla(scene,new THREE.TorusGeometry(0.283,0.012,6,30),M(0x284f94,0.45,0.4),[-2.2,y,1.3],[PI/2,0,0]));
  const ext=new THREE.Group();ext.position.set(-2.72,0,-1.4);scene.add(ext);malla(ext,new THREE.CylinderGeometry(0.08,0.08,0.45,16),rojo,[0,0.4,0]);malla(ext,new THREE.SphereGeometry(0.08,16,8,0,TAU,0,PI/2),rojo,[0,0.625,0]);malla(ext,rbox(0.06,0.06,0.1,0.01),negro,[0,0.7,0]);
  for(let i=0;i<3;i++){malla(scene,new THREE.TorusGeometry(0.28,0.1,10,28),M(0x1b1b1b,0.85),[3.25,0.1+i*0.2,-1.55],[PI/2,0,0]);}
  // lámparas colgantes
  const focos=[];[-0.6,0.75].forEach((x,i)=>{const g=new THREE.Group();g.position.set(x,2.5,0.1-i*0.5);scene.add(g);
    malla(g,new THREE.CylinderGeometry(0.004,0.004,0.6,6),negro,[0,0.3,0],[0,0,0],[1,1,1],false);
    malla(g,new THREE.ConeGeometry(0.22,0.16,24,1,true),M(0x2f6b4f,0.5,0.4,{side:THREE.DoubleSide}),[0,0,0],[0,0,0],[1,1,1],false);
    const b=malla(g,new THREE.SphereGeometry(0.05,14,12),new THREE.MeshBasicMaterial({color:0xfff2cf}),[0,-0.05,0],[0,0,0],[1,1,1],false);focos.push(b);});
  /* ---- puerta doble de madera ---- */
  const texMad=canvasTex(512,1024,(x,w,h)=>{x.fillStyle='#5d4030';x.fillRect(0,0,w,h);for(let c=0;c<5;c++){x.fillStyle=`rgba(${20+rnd(c)*40|0},12,8,${0.12+rnd(c+3)*0.2})`;x.fillRect(c*w/5,0,w/5,h);}
    for(let i=0;i<150;i++){x.strokeStyle=`rgba(${30+rnd(i)*40|0},18,10,${0.18+rnd(i+1)*0.25})`;x.lineWidth=1+rnd(i+2)*2;const px=rnd(i+3)*w;x.beginPath();x.moveTo(px,rnd(i)*h*0.4);x.bezierCurveTo(px+8,h*0.4,px-8,h*0.6,px+4,h*(0.7+rnd(i+5)*0.3));x.stroke();}
    x.strokeStyle='rgba(15,8,5,.85)';x.lineWidth=6;for(let c=1;c<5;c++){x.beginPath();x.moveTo(c*w/5,0);x.lineTo(c*w/5,h);x.stroke();}});
  const mMad=new THREE.MeshStandardMaterial({map:texMad,roughness:0.75}),mHie=M(0x2b2833,0.45,0.75),mMar=M(0x3a2a22,0.8);
  malla(scene,new THREE.BoxGeometry(0.1,AH+0.1,0.3),mMar,[DX-AP-0.03,AH/2+0.05,-2.28]);malla(scene,new THREE.BoxGeometry(0.1,AH+0.1,0.3),mMar,[DX+AP+0.03,AH/2+0.05,-2.28]);malla(scene,new THREE.BoxGeometry(AP*2+0.16,0.12,0.3),mMar,[DX,AH+0.04,-2.28]);
  const hojas=[-1,1].map(s=>{const pv=new THREE.Group();pv.position.set(DX+s*AP,0,-2.2);scene.add(pv);const w=AP-0.01;malla(pv,rbox(w,AH-0.03,0.055,0.008),mMad,[-s*w/2,AH/2,0]);
    [0.22,0.82].forEach(k=>{malla(pv,rbox(w*0.86,0.055,0.012,0.004),mHie,[-s*w*0.43,AH*k,0.032]);malla(pv,rbox(w*0.86,0.055,0.012,0.004),mHie,[-s*w*0.43,AH*k,-0.032]);for(let i=0;i<4;i++)malla(pv,new THREE.SphereGeometry(0.0095,8,6),mHie,[-s*w*(0.12+i*0.2),AH*k,0.038]);});
    const ar=malla(pv,new THREE.TorusGeometry(0.045,0.009,10,24),mHie,[-s*(w-0.09),AH*0.47,0.045]);malla(pv,new THREE.SphereGeometry(0.018,12,10),mHie,[-s*(w-0.09),AH*0.47+0.045,0.04]);return {pv,s};});
  /* ---- afuera: noche de tormenta con luna ---- */
  const texNoche=canvasTex(1024,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#120f2b');g.addColorStop(0.55,'#3a2f6b');g.addColorStop(0.8,'#6b56a8');g.addColorStop(1,'#4a3c80');x.fillStyle=g;x.fillRect(0,0,w,h);
    const cx=w*0.5,cy=h*0.60;let r=x.createRadialGradient(cx,cy,60,cx,cy,430);r.addColorStop(0,'rgba(214,200,255,.85)');r.addColorStop(0.35,'rgba(160,138,235,.45)');r.addColorStop(1,'rgba(90,70,170,0)');x.fillStyle=r;x.fillRect(0,0,w,h);
    x.fillStyle='#f1ecff';x.beginPath();x.arc(cx,cy,132,0,TAU);x.fill();x.fillStyle='rgba(180,168,220,.5)';[[-48,-36,26],[30,-64,15],[52,20,30],[-20,50,18],[-74,28,12],[8,-6,10]].forEach(([a,b,c])=>{x.beginPath();x.arc(cx+a,cy+b,c,0,TAU);x.fill();});
    for(let i=0;i<70;i++){const px=rnd(i)*w,py=h*(0.05+rnd(i+2)*0.55),R=50+rnd(i+4)*110;const n=x.createRadialGradient(px,py,0,px,py,R);const a=0.14+rnd(i+6)*0.12;n.addColorStop(0,`rgba(${30+rnd(i)*30|0},${22+rnd(i)*20|0},${60+rnd(i)*30|0},${a})`);n.addColorStop(1,'rgba(20,16,46,0)');x.fillStyle=n;x.beginPath();x.ellipse(px,py,R*1.7,R*0.7,0,0,TAU);x.fill();}
    x.fillStyle='#130f22';x.beginPath();x.moveTo(0,h);x.lineTo(0,h*0.86);for(let i=0;i<=20;i++)x.lineTo(i*w/20,h*(0.86+0.02*Math.sin(i*1.7)+0.012*rnd(i)));x.lineTo(w,h);x.fill();
    const rama=(px,py,a,l,g)=>{if(l<12)return;const qx=px+Math.cos(a)*l,qy=py+Math.sin(a)*l;x.strokeStyle='#130f22';x.lineWidth=g;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();const k=Math.round(px+py);rama(qx,qy,a-0.35-rnd(k)*0.4,l*0.74,g*0.66);rama(qx,qy,a+0.3+rnd(k+1)*0.4,l*0.7,g*0.64);};rama(w*0.27,h*0.88,-PI/2+0.12,96,22);rama(w*0.79,h*0.89,-PI/2-0.16,82,18);});
  const fondoN=malla(scene,new THREE.PlaneGeometry(7.6,7.6),new THREE.MeshBasicMaterial({map:texNoche,fog:false}),[DX,1.8,-8.4],[0,0,0],[1,1,1],false);
  malla(scene,new THREE.PlaneGeometry(9,6.2),M(0x2a2540,0.35,0.1),[DX,-0.005,-5.4],[-PI/2,0,0],[1,1,1],false);
  // rayo que cae
  const rayoG=new THREE.Group();rayoG.position.set(DX,0,-8.1);scene.add(rayoG);const mRay=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,fog:false,toneMapped:false});
  const trazo=(pts,g)=>{for(let i=0;i<pts.length-1;i++){const A=pts[i],B=pts[i+1],d=B.clone().sub(A);const m=new THREE.Mesh(new THREE.CylinderGeometry(g*(1-i/pts.length*0.6),g*(1-(i+1)/pts.length*0.6),d.length()*1.04,6),mRay);m.position.copy(A).addScaledVector(d,0.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());rayoG.add(m);}};
  {const p=[V3(-0.9,4.6,0)];for(let i=1;i<=9;i++)p.push(V3(-0.9+(rnd(i*3)-0.5)*0.62-0.03*i,4.6-i*0.42,0));trazo(p,0.034);trazo([p[3],V3(p[3].x+0.42,p[3].y-0.3,0),V3(p[3].x+0.6,p[3].y-0.75,0),V3(p[3].x+0.98,p[3].y-1.0,0)],0.018);trazo([p[5],V3(p[5].x-0.35,p[5].y-0.36,0),V3(p[5].x-0.42,p[5].y-0.8,0)],0.015);}
  // lluvia de afuera
  const NL=260,lluvia=new THREE.InstancedMesh(new THREE.BoxGeometry(0.004,0.2,0.004),new THREE.MeshBasicMaterial({color:0xc9c4ff,transparent:true,opacity:0.42,fog:false}),NL);lluvia.frustumCulled=false;scene.add(lluvia);const m4=new THREE.Matrix4();
  // luz de la luna y del relámpago que entra por la puerta
  const afuera=new THREE.SpotLight(0xb7a8ff,30,16,0.5,0.45,1.2);afuera.position.set(DX+0.1,2.6,-6.6);afuera.castShadow=true;afuera.shadow.mapSize.set(1024,1024);afuera.shadow.bias=-0.0004;afuera.shadow.normalBias=0.02;afuera.shadow.radius=3;scene.add(afuera);afuera.target.position.set(DX-0.35,0.25,0.4);scene.add(afuera.target);
  const chispa=new THREE.PointLight(0xdfe0ff,0,10,1.2);chispa.position.set(DX,1.6,-1.4);scene.add(chispa);
  const base={clave:clave.intensity,hemi:hemi.intensity,rell:relleno.intensity,contra:contra.intensity};
  return {scene,clave,hemi,contra,relleno,DX,AP,AH,afuera,hojas,
    puerta(k){hojas.forEach(h=>{h.pv.rotation.y=-h.s*k*1.92;});},
    luces(k){focos.forEach(f=>f.material.color.setRGB(1*(0.12+0.88*k),0.95*(0.1+0.9*k),0.81*(0.1+0.9*k)));clave.intensity=base.clave*k;relleno.intensity=base.rell*(0.35+0.65*k);hemi.intensity=base.hemi*(0.4+0.6*k);contra.intensity=base.contra*(0.6+0.4*k);},
    relampago(k){rayoG.visible=k>0.12;mRay.opacity=cl(k*1.4);afuera.intensity=22+k*95;chispa.intensity=k*3.2;fondoN.material.color.setScalar(1+k*1.6);},
    llover(t,k=1){lluvia.visible=k>0;for(let i=0;i<NL;i++){const u=(t*2.6*(0.9+0.2*rnd(i))+rnd(i*3))%1;m4.makeRotationZ(0.1);m4.setPosition(DX+(rnd(i)-0.5)*4.4-u*0.3,3.3-u*3.4,-2.75-rnd(i+7)*4.2);lluvia.setMatrixAt(i,m4);}lluvia.instanceMatrix.needsUpdate=true;}};}


/* ---------- ESTUDIO DE FOTOS: ciclorama curvo de un solo color ---------- */
export function crearEstudio(){
  const scene=new THREE.Scene();scene.name='estudio';scene.background=new THREE.Color(0xb8b4c4);
  const hemi=new THREE.HemisphereLight(0xffffff,0xb9b0c4,0.7);scene.add(hemi);
  const clave=new THREE.SpotLight(0xfff4e8,15,10,0.62,0.7,1.5);clave.position.set(1.6,2.7,2.9);clave.castShadow=true;clave.shadow.mapSize.set(2048,2048);clave.shadow.bias=-0.0003;clave.shadow.normalBias=0.015;clave.shadow.radius=6;scene.add(clave);clave.target.position.set(0,0.75,0);scene.add(clave.target);
  const relleno=new THREE.DirectionalLight(0xdfe6ff,0.6);relleno.position.set(-2.6,1.8,2.4);scene.add(relleno);
  const contra=new THREE.PointLight(0xffffff,3,6,1.6);contra.position.set(-1.1,1.9,-1.1);scene.add(contra);
  const pts=[];const R=1.1,Z0=-1.9;pts.push([4.5,0]);for(let i=0;i<=16;i++){const a=i/16*PI/2;pts.push([Z0+R-Math.sin(a)*R,R-Math.cos(a)*R]);}pts.push([Z0,6]);
  const nx=2,ps=[],uv=[],ix=[];pts.forEach(([z,y],j)=>{for(let i=0;i<=nx;i++){ps.push((i/nx-0.5)*14,y,z);uv.push(i/nx,j/(pts.length-1));}});for(let j=0;j<pts.length-1;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const mc=new THREE.MeshStandardMaterial({color:0xc9c4d4,roughness:0.95,side:THREE.DoubleSide});const ciclo=new THREE.Mesh(g,mc);ciclo.receiveShadow=true;scene.add(ciclo);
  return {scene,hemi,clave,relleno,contra,mc,color(c,fondo=null){mc.color.set(c);scene.background.set(fondo||c);}};}

/* ---------- BANDA TRANSPORTADORA ---------- corre sobre z, hacia la cámara */
export function crearBanda(){
  const scene=new THREE.Scene();scene.name='banda';scene.background=new THREE.Color(0x2f9fb0);scene.fog=new THREE.Fog(0x2f9fb0,7,15);
  const hemi=new THREE.HemisphereLight(0xeafcff,0x4a6a70,0.7);scene.add(hemi);
  const clave=new THREE.SpotLight(0xfff0d6,17,11,0.72,0.6,1.5);clave.position.set(1.9,3.4,2.4);clave.castShadow=true;clave.shadow.mapSize.set(2048,2048);clave.shadow.bias=-0.0003;clave.shadow.normalBias=0.015;clave.shadow.radius=5;scene.add(clave);clave.target.position.set(0,0.5,-0.9);scene.add(clave.target);
  const relleno=new THREE.DirectionalLight(0xbfe9ff,0.55);relleno.position.set(-3,2,2);scene.add(relleno);
  const seg=new THREE.SpotLight(0xe9d8ff,0,7,0.2,0.35,1.2);seg.position.set(0.1,3.3,-0.2);scene.add(seg);scene.add(seg.target);
  // piso de mosaico y pared de dos tonos
  const tp=canvasTex(512,512,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#dfeceb':'#a9cfd2';x.fillRect(i*64,j*64,64,64);}ruido(x,w,h,2500,'rgba(60,90,95,A)',0.06,0.6,2,3);},[3,3]);
  malla(scene,new THREE.PlaneGeometry(11,11),new THREE.MeshStandardMaterial({map:tp,roughness:0.45}),[0,0,-1],[-PI/2,0,0],[1,1,1],false);
  malla(scene,new THREE.BoxGeometry(11,1.1,0.1),M(0x1f7f90,0.8),[0,0.55,-4.0],[0,0,0],[1,1,1],false);malla(scene,new THREE.BoxGeometry(11,3.6,0.1),M(0x66cbd3,0.9),[0,2.85,-4.02],[0,0,0],[1,1,1],false);malla(scene,new THREE.BoxGeometry(11,0.06,0.13),M(0xfff3d0,0.7),[0,1.1,-4.0],[0,0,0],[1,1,1],false);
  // engranes decorativos que giran en la pared
  const engr=[];[[-1.35,2.15,0.55,0xffb52e,14],[-0.42,2.75,0.36,0xff6f59,10],[1.35,2.35,0.62,0xffd86b,16],[0.62,3.15,0.34,0x3f8fe0,10]].forEach(([a,b,r,c,n])=>{const sh=new THREE.Shape();for(let i=0;i<n*4;i++){const q=i/(n*4)*TAU,rr=(i%4<2)?r:r*0.86;sh[i?'lineTo':'moveTo'](Math.cos(q)*rr,Math.sin(q)*rr);}const ho=new THREE.Path();ho.absarc(0,0,r*0.3,0,TAU);sh.holes.push(ho);
    const e=malla(scene,new THREE.ExtrudeGeometry(sh,{depth:0.1,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:2}),M(c,0.5,0.1),[a,b,-3.92]);engr.push([e,n]);});
  // banda
  const YB=0.52,LZ=5.2,Z1=1.35;const cz=Z1-LZ/2;const met=M(0xb7c0cc,0.35,0.8),osc=M(0x39404c,0.6,0.3);
  const tb=canvasTex(128,512,(x,w,h)=>{x.fillStyle='#2f3440';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=i%2?'#3a4150':'#262a34';x.fillRect(0,i*32,w,32);x.fillStyle='rgba(255,255,255,.07)';x.fillRect(0,i*32,w,3);}},[1,4]);
  malla(scene,rbox(0.52,0.05,LZ,0.02),new THREE.MeshStandardMaterial({color:0x2f3440,roughness:0.8}),[0,YB-0.026,cz]);
  const cinta=malla(scene,new THREE.PlaneGeometry(0.46,LZ-0.02),new THREE.MeshStandardMaterial({map:tb,roughness:0.75}),[0,YB+0.0012,cz],[-PI/2,0,0],[1,1,1],false);
  [-1,1].forEach(s=>{malla(scene,rbox(0.04,0.11,LZ,0.012),M(0xffb52e,0.45,0.2),[s*0.28,YB-0.02,cz]);for(let i=0;i<4;i++){malla(scene,new THREE.CylinderGeometry(0.022,0.022,YB-0.05,12),met,[s*0.25,(YB-0.05)/2,Z1-0.35-i*1.45]);}});
  const rod=malla(scene,new THREE.CylinderGeometry(0.055,0.055,0.5,26),met,[0,YB-0.055,Z1],[0,0,PI/2]);for(let i=0;i<13;i++)malla(scene,new THREE.CylinderGeometry(0.02,0.02,0.6,10),osc,[0,YB-0.09,Z1-0.25-i*0.4],[0,0,PI/2],[1,1,1],false);
  // máquina de donde salen
  const maq=new THREE.Group();maq.position.set(0,0,Z1-LZ+0.28);scene.add(maq);malla(maq,rbox(1.0,1.5,0.7,0.05),M(0xe9503f,0.45,0.15),[0,0.75,-0.2]);malla(maq,rbox(0.56,0.5,0.04,0.02),M(0x1b1e26,0.7),[0,0.77,0.15]);[[-0.32,0x3fd67f],[-0.22,0xffd23f],[0.3,0x4db8ff]].forEach(([dx,c])=>malla(maq,new THREE.SphereGeometry(0.03,14,10),new THREE.MeshBasicMaterial({color:c}),[dx,1.3,0.16],[0,0,0],[1,1,0.5],false));
  malla(maq,new THREE.CylinderGeometry(0.07,0.09,0.5,16),met,[0.28,1.7,-0.2]);
  return {scene,hemi,clave,relleno,seg,YB,Z1,LZ,avanzar(s){tb.offset.y=(s/LZ*4)%1;engr.forEach(([e,n],i)=>{e.rotation.z=(i%2?-1:1)*s*2.2*12/n;});rod.rotation.x=s/0.055;},
    seguidor(k,p){seg.intensity=k*15;if(p)seg.target.position.copy(p);},atenuar(k){hemi.intensity=lerp(0.7,0.3,k);clave.intensity=lerp(17,5.5,k);relleno.intensity=lerp(0.55,0.28,k);}};}

/* ---------- CALLE ---------- la multitud camina hacia −z */
export function crearCalle(){
  const scene=new THREE.Scene();scene.name='calle';scene.background=cielo('#4aa3e6','#ffe2c2');scene.fog=new THREE.Fog(0xf3e2cf,7,19);
  const hemi=new THREE.HemisphereLight(0xe6f3ff,0xa39488,0.7);scene.add(hemi);
  const sol=new THREE.DirectionalLight(0xffe6bf,1.95);sol.position.set(3.2,5.2,3.4);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-3.6,right:3.6,top:4.4,bottom:-4.4,near:0.5,far:16});sol.shadow.bias=-0.0004;sol.shadow.normalBias=0.02;sol.shadow.radius=4;scene.add(sol);sol.target.position.set(0,0,-0.8);scene.add(sol.target);
  const relleno=new THREE.DirectionalLight(0xbfd8ff,0.4);relleno.position.set(-3,2,2);scene.add(relleno);
  const ta=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#8b8f99';x.fillRect(0,0,w,h);ruido(x,w,h,7000,'rgba(40,42,50,A)',0.12,0.6,2,3);ruido(x,w,h,6000,'rgba(255,255,255,A)',0.09,0.6,2,9);},[4,16]);
  malla(scene,new THREE.PlaneGeometry(5.4,26),new THREE.MeshStandardMaterial({map:ta,roughness:0.95}),[0,0,-7],[-PI/2,0,0],[1,1,1],false);
  // paso de cebra
  const cebra=new THREE.Group();scene.add(cebra);const bla=M(0xf2f0ea,0.85);for(let i=0;i<9;i++)malla(cebra,new THREE.PlaneGeometry(0.36,2.6),bla,[-2.4+i*0.6,0.003,-0.6],[-PI/2,0,0],[1,1,1],false);
  // aceras
  [-1,1].forEach(s=>{malla(scene,new THREE.BoxGeometry(1.6,0.12,26),M(0xcfc8bb,0.9),[s*3.5,0.06,-7],[0,0,0],[1,1,1],false);});
  // edificios de colores
  const cols=[0xf2a65a,0xe77f67,0x7fb7be,0xf6d186,0x9d8ec7,0x8ecf9f,0xf09aa9,0x6fa8dc];const tv=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<3;i++)for(let j=0;j<3;j++){x.fillStyle='#4b6a86';x.fillRect(22+i*78,20+j*78,52,52);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(22+i*78,72+j*78);x.lineTo(50+i*78,20+j*78);x.lineTo(66+i*78,20+j*78);x.lineTo(36+i*78,72+j*78);x.fill();x.fillStyle='rgba(0,0,0,.12)';x.fillRect(18+i*78,72+j*78,60,7);}});
  for(let i=0;i<14;i++){const s=i%2?1:-1,z=1.6-Math.floor(i/2)*1.95,h=2.6+rnd(i*5)*2.6;const m=new THREE.MeshStandardMaterial({color:cols[i%8],roughness:0.9,map:tv.clone()});m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.map.repeat.set(1,Math.round(h/1.7));malla(scene,new THREE.BoxGeometry(1.8,h,1.85),m,[s*5.0,h/2,z],[0,0,0],[1,1,1],false);malla(scene,new THREE.BoxGeometry(1.95,0.12,1.95),M(0xfff6e6,0.8),[s*5.0,h,z],[0,0,0],[1,1,1],false);
    if(i%3===0)malla(scene,new THREE.BoxGeometry(0.75,0.06,1.4),M(cols[(i+3)%8],0.8),[s*3.85,1.35,z],[0,0,-s*0.28],[1,1,1],false);}
  for(let i=0;i<6;i++){const s=i%2?1:-1,z=0.6-Math.floor(i/2)*3.2;malla(scene,new THREE.CylinderGeometry(0.03,0.04,2.4,10),M(0x3a4150,0.5,0.4),[s*2.95,1.2,z]);malla(scene,new THREE.SphereGeometry(0.1,16,12),M(0xfff4d8,0.4),[s*2.95,2.45,z],[0,0,0],[1,1,1],false);
    const a=new THREE.Group();a.position.set(s*3.2,0,z-1.5);scene.add(a);malla(a,new THREE.CylinderGeometry(0.05,0.07,1.0,8),M(0x7a5636,0.9),[0,0.5,0]);malla(a,new THREE.IcosahedronGeometry(0.42,1),M(0x5cb85f,0.85,0,{flatShading:true}),[0,1.3,0]);malla(a,new THREE.IcosahedronGeometry(0.3,1),M(0x71cc6d,0.85,0,{flatShading:true}),[s*-0.16,1.62,0.05]);}
  // casas de colores al fondo de la calle
  {const tc=canvasTex(256,384,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<3;j++){const X=34+i*112,Y=34+j*112;x.fillStyle='#fdf6e8';x.fillRect(X-8,Y-8,92,92);x.fillStyle='#4b6a86';x.fillRect(X,Y,76,76);x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(X,Y+76);x.lineTo(X+34,Y);x.lineTo(X+54,Y);x.lineTo(X+20,Y+76);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.fillRect(X+35,Y,5,76);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(X-12,Y+84,100,10);}});
    [[-3.3,1.5,3.5,0xf2a65a],[-1.95,1.35,2.7,0x7fb7be],[-0.6,1.5,3.9,0xe77f67],[0.82,1.4,3.0,0xf6d186],[2.15,1.4,3.7,0x8ecf9f],[3.5,1.5,2.8,0x9d8ec7]].forEach(([X,w,h,c],i)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:0.9,map:tc.clone(),fog:false});m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.map.repeat.set(1,h/2.6);const g=malla(scene,new THREE.BoxGeometry(w,h,0.6),m,[X,h/2+0.1,-9.6],[0,0,0],[1,1,1],false);
      malla(scene,new THREE.BoxGeometry(w+0.1,0.12,0.75),M(0xfff6e6,0.8,0,{fog:false}),[X,h+0.12,-9.55],[0,0,0],[1,1,1],false);
      const te=new THREE.Shape();te.moveTo(-w/2,0);te.lineTo(w/2,0);te.lineTo(0,0.62);malla(scene,new THREE.ExtrudeGeometry(te,{depth:0.5,bevelEnabled:false}),M([0xb8503c,0x5a6f8a,0x7a4a7a][i%3],0.85,0,{fog:false}),[X,h+0.18,-9.85],[0,0,0],[1,1,1],false);
      malla(scene,new THREE.BoxGeometry(0.36,0.72,0.05),M([0x5a3626,0x2f5d62,0x7a2f3a][i%3],0.7,0,{fog:false}),[X,0.46,-9.29],[0,0,0],[1,1,1],false);});
    malla(scene,new THREE.BoxGeometry(9,0.12,1.2),M(0xcfc8bb,0.9),[0,0.06,-9.0],[0,0,0],[1,1,1],false);
    [-2.6,2.55].forEach((X,i)=>{const a=new THREE.Group();a.position.set(X*0.62,0,-8.6);scene.add(a);malla(a,new THREE.CylinderGeometry(0.05,0.07,0.9,8),M(0x7a5636,0.9),[0,0.45,0]);malla(a,new THREE.IcosahedronGeometry(0.4,1),M(0x5cb85f,0.85,0,{flatShading:true}),[0,1.15,0]);malla(a,new THREE.IcosahedronGeometry(0.28,1),M(0x71cc6d,0.85,0,{flatShading:true}),[i?0.16:-0.16,1.48,0.05]);});}
  // flechas pintadas en el piso (solo para la vista desde arriba)
  const flechas=new THREE.Group();scene.add(flechas);flechas.visible=false;
  return {scene,hemi,sol,relleno,cebra,flechas};}
