/* Escenarios: PATIO (casa guatemalteca con pila y piso sucio que se limpia) y TALLER de Don Chepe. */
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

/* planta low-poly */
function planta(parent,pos,esc=1,hojas=0x3f9a4a,maceta=0xb8613a,seed=1){const g=new THREE.Group();g.position.set(...pos);g.scale.setScalar(esc);parent.add(g);
  const mp=M(maceta,0.85);malla(g,new THREE.CylinderGeometry(0.16,0.12,0.26,10),mp,[0,0.13,0]);malla(g,new THREE.CylinderGeometry(0.175,0.175,0.05,10),mp,[0,0.25,0]);
  const mh=M(hojas,0.75,0,{flatShading:true});
  for(let i=0;i<7;i++){const a=rnd(seed+i)*TAU,r=0.05+rnd(seed+i*2)*0.1;malla(g,new THREE.IcosahedronGeometry(0.11+rnd(seed+i*3)*0.06,0),mh,[Math.cos(a)*r,0.36+rnd(seed+i*4)*0.25,Math.sin(a)*r],[rnd(i)*3,rnd(i+1)*3,0]);}
  return g;}

/* ---------- PATIO ---------- */
export function crearPatio(){
  const scene=new THREE.Scene();scene.name='patio';
  scene.background=cielo('#7fb6e8','#d9ecf7');
  scene.fog=new THREE.Fog(0xd5e6f0,7,16);
  const hemi=new THREE.HemisphereLight(0xcfe6ff,0x8a7056,0.85);scene.add(hemi);
  const sol=new THREE.DirectionalLight(0xffe7c4,2.3);sol.position.set(2.6,4.2,3.0);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);
  Object.assign(sol.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:0.5,far:14});sol.shadow.bias=-0.0004;sol.shadow.normalBias=0.02;sol.shadow.radius=4;scene.add(sol);scene.add(sol.target);
  const relleno=new THREE.DirectionalLight(0xbfd8ff,0.5);relleno.position.set(-3,2,1);scene.add(relleno);

  /* piso de concreto sucio con máscara de limpieza dinámica */
  const N=2048,SZ=6.0;// 6x6 m → 3 mm por pixel
  const base=document.createElement('canvas');base.width=base.height=N;{const x=base.getContext('2d');
    x.fillStyle='#aaa397';x.fillRect(0,0,N,N);ruido(x,N,N,36000,'rgba(255,255,255,A)',0.10,0.6,2.2,3);ruido(x,N,N,28000,'rgba(80,70,60,A)',0.10,0.6,2.0,9);
    ruido(x,N,N,1000,'rgba(150,140,125,A)',0.12,6,26,21);
    x.strokeStyle='rgba(90,80,70,.55)';x.lineWidth=3;for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*N/6,0);x.lineTo(i*N/6,N);x.stroke();x.beginPath();x.moveTo(0,i*N/6);x.lineTo(N,i*N/6);x.stroke();}}
  const sucio=document.createElement('canvas');sucio.width=sucio.height=N;{const x=sucio.getContext('2d');
    x.fillStyle='#5b5040';x.fillRect(0,0,N,N);
    ruido(x,N,N,5600,'rgba(38,33,25,A)',0.5,8,46,41);ruido(x,N,N,3600,'rgba(84,96,52,A)',0.45,6,40,77);// musgo
    ruido(x,N,N,24000,'rgba(30,25,20,A)',0.35,1,4,91);ruido(x,N,N,2000,'rgba(120,105,80,A)',0.25,4,20,113);
    // hojas secas
    for(let i=0;i<260;i++){x.save();x.translate(rnd(i*3+5)*N,rnd(i*7+9)*N);x.rotate(rnd(i)*TAU);x.fillStyle=`rgba(${120+rnd(i)*50|0},${80+rnd(i+1)*30|0},40,0.8)`;x.beginPath();x.ellipse(0,0,9+rnd(i+2)*6,4,0,0,TAU);x.fill();x.restore();}}
  const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=N;const lx=lienzo.getContext('2d');
  const mascara=document.createElement('canvas');mascara.width=mascara.height=N;const mx=mascara.getContext('2d');
  const rough=document.createElement('canvas');rough.width=rough.height=512;const rx=rough.getContext('2d');
  const texPiso=new THREE.CanvasTexture(lienzo);texPiso.colorSpace=THREE.SRGBColorSpace;texPiso.anisotropy=8;
  const texRough=new THREE.CanvasTexture(rough);
  const piso=malla(scene,new THREE.PlaneGeometry(SZ,SZ),new THREE.MeshStandardMaterial({map:texPiso,roughnessMap:texRough,roughness:1,metalness:0}),[0,0,0],[-PI/2,0,0],[1,1,1],false);
  // piso exterior (fuera del área de 4x4)
  const texFuera=canvasTex(512,512,(x,w,h)=>{x.drawImage(sucio,0,0,w,h);},[3,3]);
  malla(scene,new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({map:texFuera,roughness:0.95}),[0,-0.002,0],[-PI/2,0,0],[1,1,1],false);
  const aPix=(x,z)=>[(x/SZ+0.5)*N,(z/SZ+0.5)*N];// mundo → pixel (plano rotado: +z del mundo = abajo de la textura)
  /* trazos: lista de segmentos {t, x, z, w}; se dibujan los que tengan t<=tActual */
  let trazos=[];let ultimaClave=-1;
  function limpiar(t){let clave=0;for(const tr of trazos)for(const p of tr){if(p.t>t)break;clave++;}if(clave===ultimaClave)return;ultimaClave=clave;
    mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,N,N);mx.lineCap='round';mx.lineJoin='round';
    for(let pase=0;pase<2;pase++){mx.strokeStyle=pase===0?'rgba(255,255,255,0.35)':'rgba(255,255,255,1)';
      for(const tr of trazos){let prev=null;mx.beginPath();let any=false;
        for(const p of tr){if(p.t>t)break;const [px,py]=aPix(p.x,p.z);if(!prev){mx.moveTo(px,py);}else mx.lineTo(px,py);prev=p;any=true;}
        if(any){mx.lineWidth=(tr[0].w/SZ*N)*(pase===0?1.45:1);mx.stroke();}}}
    // compone: base limpia + sucio recortado por la máscara
    lx.globalCompositeOperation='source-over';lx.drawImage(sucio,0,0);
    lx.globalCompositeOperation='destination-out';lx.drawImage(mascara,0,0);
    lx.globalCompositeOperation='destination-over';lx.drawImage(base,0,0);lx.globalCompositeOperation='source-over';
    // brillo de humedad en lo limpio (aclarado sutil)
    
    rx.fillStyle='#f0f0f0';rx.fillRect(0,0,512,512);rx.globalAlpha=0.6;rx.globalCompositeOperation='difference';rx.drawImage(mascara,0,0,512,512);rx.globalCompositeOperation='source-over';rx.globalAlpha=1;
    texPiso.needsUpdate=true;texRough.needsUpdate=true;}

  /* muro de la casa (amarillo con zócalo terracota), ventana con balcón, puerta, pila y llave */
  const pared=new THREE.Group();scene.add(pared);
  const texEst=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#e9b85e';x.fillRect(0,0,w,h);ruido(x,w,h,5000,'rgba(255,240,200,A)',0.12,0.8,3,5);ruido(x,w,h,3000,'rgba(160,110,40,A)',0.10,0.8,3,15);ruido(x,w,h,80,'rgba(180,130,60,A)',0.08,10,40,25);},[3,1.3]);
  const texZoc=canvasTex(256,128,(x,w,h)=>{x.fillStyle='#b4553b';x.fillRect(0,0,w,h);ruido(x,w,h,1500,'rgba(80,30,20,A)',0.15,0.6,2,7);ruido(x,w,h,800,'rgba(230,140,110,A)',0.12,0.6,2,17);},[6,1]);
  malla(pared,new THREE.BoxGeometry(7,2.7,0.2),new THREE.MeshStandardMaterial({map:texEst,roughness:0.95}),[0,1.35,-1.8]);
  malla(pared,new THREE.BoxGeometry(7.02,0.55,0.24),new THREE.MeshStandardMaterial({map:texZoc,roughness:0.9}),[0,0.275,-1.79]);
  malla(pared,new THREE.BoxGeometry(7.1,0.12,0.32),M(0xf3ede2,0.9),[0,2.72,-1.78]);// remate
  // ventana con balcón de hierro
  const vx=0.75;malla(pared,new THREE.BoxGeometry(1.1,1.0,0.08),M(0xf5f1ea,0.8),[vx,1.6,-1.69]);
  malla(pared,new THREE.BoxGeometry(0.96,0.86,0.05),M(0x2a4a66,0.15,0.3,{envMapIntensity:1.4}),[vx,1.6,-1.66]);
  for(let i=0;i<9;i++)malla(pared,new THREE.CylinderGeometry(0.012,0.012,1.0,8),M(0x1a1a1a,0.5,0.6),[vx-0.48+i*0.12,1.6,-1.6]);
  [-0.42,0,0.42].forEach(dy=>malla(pared,new THREE.BoxGeometry(1.02,0.025,0.025),M(0x1a1a1a,0.5,0.6),[vx,1.6+dy,-1.6]));
  for(let i=0;i<4;i++)malla(pared,new THREE.TorusGeometry(0.06,0.008,6,16,PI),M(0x1a1a1a,0.5,0.6),[vx-0.36+i*0.24,2.1,-1.6]);
  // puerta de madera
  const texMad=canvasTex(256,512,(x,w,h)=>{x.fillStyle='#7a4a2b';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${40+rnd(i)*30|0},20,10,${0.2+rnd(i+1)*0.2})`;x.lineWidth=1+rnd(i+2)*2;x.beginPath();const y0=rnd(i+3)*h;x.moveTo(0,y0);x.bezierCurveTo(w*0.3,y0+20,w*0.6,y0-20,w,y0+8);x.stroke();}
    x.strokeStyle='rgba(30,15,5,.6)';x.lineWidth=6;x.strokeRect(20,20,w-40,h/2-30);x.strokeRect(20,h/2+10,w-40,h/2-30);});
  malla(pared,new THREE.BoxGeometry(0.95,2.05,0.08),new THREE.MeshStandardMaterial({map:texMad,roughness:0.7}),[-1.55,1.03,-1.69]);
  malla(pared,new THREE.SphereGeometry(0.03,10,8),M(0xd4a548,0.3,0.9),[-1.18,1.0,-1.63]);
  // pila de concreto con llave
  const pila=new THREE.Group();pila.position.set(-2.55,0,-1.25);scene.add(pila);
  const mPila=M(0xb9b4aa,0.92);
  malla(pila,rbox(1.1,0.85,0.75,0.03),mPila,[0,0.425,0]);
  malla(pila,rbox(1.02,0.05,0.67,0.01),M(0x4d7e9a,0.08,0.0,{transparent:true,opacity:0.85}),[0.0,0.83,0.0]);// agua
  malla(pila,new THREE.BoxGeometry(0.06,0.1,0.75),mPila,[-0.2,0.86,0]);malla(pila,new THREE.BoxGeometry(0.06,0.1,0.75),mPila,[0.2,0.86,0]);
  const llave=new THREE.Group();llave.position.set(0,1.1,-0.42);pila.add(llave);
  const cromo=M(0xdfe3e8,0.18,0.95);
  malla(llave,new THREE.CylinderGeometry(0.018,0.018,0.12,12),cromo,[0,0,0.05],[PI/2,0,0]);
  malla(llave,new THREE.CylinderGeometry(0.016,0.012,0.09,12),cromo,[0,-0.045,0.11]);
  malla(llave,new THREE.CylinderGeometry(0.035,0.035,0.012,4),M(0xd8282a,0.5),[0,0.04,0.05]);
  // chorrito de la llave (se activa en la comparación)
  const chorritoMat=new THREE.MeshStandardMaterial({color:0xbfe6ff,roughness:0.05,transparent:true,opacity:0.7,emissive:0x2a5f88,emissiveIntensity:0.25});
  const chorrito=malla(llave,new THREE.CylinderGeometry(0.008,0.011,0.27,10),chorritoMat,[0,-0.225,0.11],[0,0,0],[1,1,1],false);chorrito.visible=false;
  // llave de pared con la manguera de jardín (verde)
  const llaveJ=new THREE.Group();llaveJ.position.set(-1.0,0.5,-1.68);scene.add(llaveJ);
  malla(llaveJ,new THREE.CylinderGeometry(0.02,0.02,0.1,12),M(0xd4a548,0.3,0.9),[0,0,0.05],[PI/2,0,0]);
  malla(llaveJ,new THREE.CylinderGeometry(0.03,0.03,0.012,4),M(0xd8282a,0.5),[0,0.04,0.06]);
  malla(llaveJ,new THREE.CylinderGeometry(0.018,0.018,0.06,12),M(0xd4a548,0.3,0.9),[0,-0.04,0.1]);
  // macetas, cubeta, escoba, buganvilia sobre el muro
  planta(scene,[1.95,0,-1.45],1.1,0x3b8f45,0xb8613a,3);planta(scene,[2.45,0,-1.2],0.85,0x4fa64f,0x9c4f2e,7);planta(scene,[-0.35,0,-1.5],0.8,0x3f9a4a,0xc06c40,11);
  const cub=new THREE.Group();cub.position.set(2.2,0,-0.5);scene.add(cub);
  malla(cub,new THREE.CylinderGeometry(0.15,0.12,0.3,20,1,true),M(0x2f7fd8,0.5,0,{side:THREE.DoubleSide}),[0,0.15,0]);malla(cub,new THREE.CylinderGeometry(0.12,0.12,0.01,20),M(0x2f7fd8,0.5),[0,0.005,0]);
  malla(cub,new THREE.TorusGeometry(0.15,0.006,6,24,PI),M(0x222222,0.5),[0,0.3,0],[0,0,0]);
  const esc=new THREE.Group();esc.position.set(-0.1,0,-1.62);esc.rotation.z=0.18;scene.add(esc);
  malla(esc,new THREE.CylinderGeometry(0.014,0.014,1.2,8),M(0xd8b070,0.7),[0,0.75,0]);malla(esc,rbox(0.3,0.16,0.06,0.02),M(0xc93c3c,0.8),[0,0.1,0]);
  const bug=M(0xe0479a,0.7,0,{flatShading:true}),bugH=M(0x3a8a3c,0.75,0,{flatShading:true});
  for(let i=0;i<46;i++){const x=-3.2+rnd(i*3)*6.4,y=2.78+rnd(i*5)*0.3,z=-1.8+(rnd(i*7)-0.5)*0.3;malla(scene,new THREE.IcosahedronGeometry(0.1+rnd(i)*0.1,0),rnd(i*11)>0.45?bug:bugH,[x,y,z],[rnd(i),rnd(i+1),0],[1,1,1],false);}
  // muro lateral derecho bajo con portón
  malla(scene,new THREE.BoxGeometry(0.2,1.4,4.0),new THREE.MeshStandardMaterial({map:texEst,roughness:0.95}),[3.4,0.7,0.2]);
  // volcán a lo lejos (silueta suave)
  const volc=new THREE.Mesh(new THREE.ConeGeometry(4.5,3.2,7,1),new THREE.MeshBasicMaterial({color:0x8aa6c4,fog:false,transparent:true,opacity:0.9}));volc.position.set(-3,2.2,-12);scene.add(volc);
  const volc2=new THREE.Mesh(new THREE.ConeGeometry(3.4,2.4,7,1),new THREE.MeshBasicMaterial({color:0x9bb5cf,fog:false,transparent:true,opacity:0.9}));volc2.position.set(3.5,1.9,-13);scene.add(volc2);
  const humo=new THREE.Mesh(new THREE.SphereGeometry(0.6,10,8),new THREE.MeshBasicMaterial({color:0xe8eef4,fog:false,transparent:true,opacity:0.8}));humo.position.set(-3,4.0,-12);humo.scale.set(1.4,0.7,1);scene.add(humo);

  return {scene,sol,hemi,piso,limpiar,setTrazos(t){trazos=t;ultimaClave=-1;},llave,chorrito,llaveJ,pila,
    puntoLlaveJardin:()=>llaveJ.localToWorld(V3(0,-0.07,0.1)),puntoLlave:()=>llave.localToWorld(V3(0,-0.09,0.11))};}

/* ---------- TALLER ---------- */
export function crearTaller(){
  const scene=new THREE.Scene();scene.name='taller';
  scene.background=new THREE.Color(0x2a2724);
  scene.fog=new THREE.Fog(0x2a2724,6,14);
  const hemi=new THREE.HemisphereLight(0xfff0dd,0x3a3028,0.55);scene.add(hemi);
  const clave=new THREE.SpotLight(0xffd9a8,38,9,0.75,0.55,1.6);clave.position.set(0.9,3.1,1.6);clave.castShadow=true;clave.shadow.mapSize.set(2048,2048);clave.shadow.bias=-0.0003;clave.shadow.normalBias=0.02;clave.shadow.radius=4;scene.add(clave);scene.add(clave.target);
  const relleno=new THREE.DirectionalLight(0xbcd2ff,0.55);relleno.position.set(-2.5,2.0,2.5);scene.add(relleno);
  const contra=new THREE.PointLight(0x9fd0ff,5,7,1.6);contra.position.set(2.2,1.6,-1.6);scene.add(contra);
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
  malla(scene,new THREE.BoxGeometry(8,3.2,0.2),mBlock,[0,1.6,-2.3],[0,0,0],[1,1,1],false);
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
  const gab=new THREE.Group();gab.position.set(1.9,0,-1.85);scene.add(gab);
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
  for(let i=0;i<3;i++){malla(scene,new THREE.TorusGeometry(0.28,0.1,10,28),M(0x1b1b1b,0.85),[2.3,0.1+i*0.2,0.9],[PI/2,0,0]);}
  // lámparas colgantes
  [-0.6,0.9].forEach((x,i)=>{const g=new THREE.Group();g.position.set(x,2.55,0.1-i*0.4);scene.add(g);
    malla(g,new THREE.CylinderGeometry(0.004,0.004,0.6,6),negro,[0,0.3,0],[0,0,0],[1,1,1],false);
    malla(g,new THREE.ConeGeometry(0.22,0.16,20,1,true),M(0x2f6b4f,0.5,0.4,{side:THREE.DoubleSide}),[0,0,0],[0,0,0],[1,1,1],false);
    malla(g,new THREE.SphereGeometry(0.05,12,10),new THREE.MeshBasicMaterial({color:0xfff2cf}),[0,-0.05,0],[0,0,0],[1,1,1],false);});
  // ventana con luz de día al fondo derecho
  malla(scene,new THREE.PlaneGeometry(1.4,0.9),new THREE.MeshBasicMaterial({color:0xdff1ff}),[2.6,1.9,-2.19],[0,0,0],[1,1,1],false);
  [0,0.47,-0.47].forEach(dx=>malla(scene,new THREE.BoxGeometry(0.04,0.95,0.03),negro,[2.6+dx,1.9,-2.17],[0,0,0],[1,1,1],false));
  return {scene,clave,hemi,contra,relleno};}
