/* Utilería del episodio 2: celular con linterna, foco, ventilador de pie, refrigeradora, enchufes con cable,
   cable de extensión, humo del escape y moléculas de monóxido de carbono (CO). Todo genérico, sin marcas. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI,TAU=2*PI;
const V3=(a,b,c)=>new THREE.Vector3(a,b,c);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rnd=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
const rbox=(w,h,d,r=0.01,s=3)=>new RoundedBoxGeometry(w,h,d,s,r);
function M(color,rough=0.6,metal=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});}
function malla(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],scl=[1,1,1],sombra=true){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);m.castShadow=sombra;m.receiveShadow=true;parent.add(m);return m;}
function texRadial(stops,n=128){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');const g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);stops.forEach(([o,s])=>g.addColorStop(o,s));x.fillStyle=g;x.fillRect(0,0,n,n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const texBrillo=texRadial([[0,'rgba(255,255,255,1)'],[0.18,'rgba(255,250,235,0.85)'],[0.45,'rgba(255,240,210,0.25)'],[1,'rgba(255,240,210,0)']]);

/* ---------- celular con linterna ----------
   Local: pantalla hacia +z, la linterna sale por la espalda (-z). luz: SpotLight; haz: cono visible (aditivo). */
export function crearCelular(){
  const root=new THREE.Group();
  malla(root,rbox(0.072,0.15,0.009,0.0042),M(0x16181d,0.35,0.45));
  const pant=malla(root,new THREE.PlaneGeometry(0.064,0.138),new THREE.MeshStandardMaterial({color:0x07090e,emissive:0x8fb8ff,emissiveIntensity:0,roughness:0.2}),[0,0,0.0047],[0,0,0],[1,1,1],false);
  malla(root,rbox(0.028,0.03,0.004,0.0018),M(0x262a31,0.3,0.5),[0.017,0.053,-0.0058]);
  [[0.011,0.06],[0.011,0.046]].forEach(([a,b])=>malla(root,new THREE.CylinderGeometry(0.0045,0.0045,0.002,14),M(0x050505,0.1,0.6),[a,b,-0.0081],[PI/2,0,0],[1,1,1],false));
  const led=malla(root,new THREE.CircleGeometry(0.0028,12),new THREE.MeshBasicMaterial({color:0x444444,toneMapped:false}),[0.024,0.046,-0.0082],[0,PI,0],[1,1,1],false);
  const P0=V3(0.024,0.046,-0.009);
  const luz=new THREE.SpotLight(0xeef3ff,0,9,0.36,0.6,1.3);luz.position.copy(P0);root.add(luz);
  const obj=new THREE.Object3D();obj.position.set(P0.x,P0.y,-1);root.add(obj);luz.target=obj;
  const L=3.2,R=1.05;const g=new THREE.ConeGeometry(R,L,48,1,true);g.translate(0,-L/2,0);g.rotateX(PI/2);g.translate(P0.x,P0.y,P0.z);
  const haz=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uI:{value:0},uC:{value:new THREE.Color(0xdfe9ff)},uL:{value:L}},
    vertexShader:`uniform float uL;varying float vV;varying vec3 vN;varying vec3 vW;void main(){vV=clamp(-(position.z+0.009)/uL,0.,1.);vec4 mv=modelViewMatrix*vec4(position,1.);vW=-mv.xyz;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform float uI;uniform vec3 uC;varying float vV;varying vec3 vN;varying vec3 vW;void main(){float f=abs(dot(normalize(vN),normalize(vW)));float a=uI*pow(1.-vV,1.8)*pow(f,1.6)*0.11;gl_FragColor=vec4(uC,a);}`,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  haz.renderOrder=4;haz.frustumCulled=false;root.add(haz);
  const brillo=new THREE.Sprite(new THREE.SpriteMaterial({map:texBrillo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,toneMapped:false}));
  brillo.position.copy(P0).add(V3(0,0,-0.004));brillo.scale.setScalar(0.12);brillo.renderOrder=5;root.add(brillo);
  return {root,luz,haz,brillo,
    encender(k,conHaz=1){luz.intensity=k*9;haz.material.uniforms.uI.value=k*conHaz;brillo.material.opacity=k*0.95;led.material.color.setScalar(0.27+0.73*k);},
    pantalla(k){pant.material.emissiveIntensity=k*0.9;},
    /* coloca el celular en la mano (pos) apuntando la linterna hacia 'dir' (mundo) */
    colocar(pos,dir){root.position.copy(pos);root.lookAt(pos.clone().sub(dir));root.updateMatrixWorld(true);},
    puntoLed(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.copy(P0));}};}

/* ---------- foco (bombilla) en su socket ---------- */
export function crearFoco(){
  const root=new THREE.Group();
  const vid=new THREE.MeshStandardMaterial({color:0xfff6e0,roughness:0.08,metalness:0,transparent:true,opacity:0.55,emissive:0xffc469,emissiveIntensity:0});
  const perfil=[];for(let i=0;i<=24;i++){const a=i/24;const y=0.03+a*0.075;const r=a<0.55?0.012+0.026*Math.sin(a/0.55*PI/2):0.038*Math.sqrt(Math.max(0,1-Math.pow((a-0.55)/0.47,2)));perfil.push(new THREE.Vector2(Math.max(0.0005,r),y));}
  malla(root,new THREE.LatheGeometry(perfil,32),vid,[0,0,0],[0,0,0],[1,1,1],false);
  const fil=malla(root,new THREE.TorusGeometry(0.009,0.0012,6,24,PI*1.4),new THREE.MeshBasicMaterial({color:0x553311,toneMapped:false}),[0,0.075,0],[0,0,0.6],[1,1,1],false);
  malla(root,new THREE.CylinderGeometry(0.0125,0.0125,0.028,20),M(0xb7bcc4,0.3,0.9),[0,0.016,0]);
  for(let i=0;i<4;i++)malla(root,new THREE.TorusGeometry(0.0128,0.0012,6,20),M(0x8d939b,0.3,0.9),[0,0.006+i*0.006,0],[PI/2,0,0]);
  malla(root,new THREE.CylinderGeometry(0.02,0.022,0.035,20),M(0x1a1a1a,0.5),[0,-0.012,0]);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:texBrillo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,toneMapped:false,color:0xffd28a}));halo.position.set(0,0.072,0);halo.scale.setScalar(0.22);root.add(halo);
  return {root,encender(k){vid.emissiveIntensity=k*2.2;fil.material.color.setRGB(0.33+k*0.67,0.2+k*0.75,0.07+k*0.5);halo.material.opacity=k*0.85;},
    puntoBase(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.set(0,-0.03,0));}};}

/* ---------- cable flexible (se rehace cuando cambian sus puntos) ---------- */
export function crearCable(radio,color,rough=0.55){
  const mat=M(color,rough,0);let geo=new THREE.BufferGeometry();const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;let clave='';
  return {mesh,actualizar(pts,seg=64){const k=pts.map(p=>p.x.toFixed(4)+','+p.y.toFixed(4)+','+p.z.toFixed(4)).join('|');if(k===clave)return;clave=k;
      const c=new THREE.CatmullRomCurve3(pts,false,'centripetal',0.5);const g=new THREE.TubeGeometry(c,seg,radio,8,false);mesh.geometry.dispose();mesh.geometry=g;}};}

/* ---------- enchufe tipo A/B (dos patas planas y tierra redonda) ----------
   Local: las patas apuntan a -z; el cable sale por +z. */
export function crearEnchufe(color=0x222326){
  const root=new THREE.Group();
  malla(root,rbox(0.024,0.032,0.026,0.006),M(color,0.5),[0,0,0.013]);
  malla(root,new THREE.CylinderGeometry(0.0055,0.007,0.014,12),M(color,0.5),[0,0,0.031],[PI/2,0,0]);
  const met=M(0xd8c58a,0.25,0.95);
  [-0.0063,0.0063].forEach(dx=>malla(root,new THREE.BoxGeometry(0.0016,0.0064,0.016),met,[dx,0.003,-0.008]));
  malla(root,new THREE.CylinderGeometry(0.0021,0.0021,0.018,10),met,[0,-0.0085,-0.009],[PI/2,0,0]);
  return {root,
    /* P: punto del tomacorriente (mundo), N: normal que sale del panel; meter: 0 = afuera, 1 = adentro */
    colocar(P,N,meter,esc=1,giro=0){const d=(1-meter)*0.06*esc+0.0005;root.position.copy(P).addScaledVector(N,d);root.quaternion.setFromUnitVectors(V3(0,0,1),N.clone().normalize());
      if(giro)root.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),giro));root.scale.setScalar(esc);root.updateMatrixWorld(true);},
    salida(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.set(0,0,0.04));}};}

/* ---------- ventilador de pie ---------- */
export function crearVentilador(){
  const root=new THREE.Group();const bl=M(0xf1f3f5,0.45),az=M(0x3d8fd8,0.4),gr=M(0xb9c2cc,0.35,0.6);
  malla(root,new THREE.CylinderGeometry(0.15,0.17,0.035,32),bl,[0,0.018,0]);
  malla(root,new THREE.CylinderGeometry(0.014,0.014,0.6,12),gr,[0,0.33,0]);
  const cab=new THREE.Group();cab.position.set(0,0.66,0);root.add(cab);
  malla(cab,new THREE.CapsuleGeometry(0.045,0.07,6,16),bl,[0,0,-0.05],[PI/2,0,0]);
  malla(cab,new THREE.SphereGeometry(0.022,16,12),az,[0,0.0,0.06]);
  const aspas=new THREE.Group();aspas.position.set(0,0,0.05);cab.add(aspas);
  for(let i=0;i<3;i++){const g=new THREE.Group();g.rotation.z=i*TAU/3;aspas.add(g);malla(g,new THREE.SphereGeometry(0.075,20,10),M(0x7fc1f2,0.35,0,{transparent:true,opacity:0.92}),[0,0.085,0],[0.35,0,0],[0.62,1,0.07]);}
  const rej=M(0xdfe5ea,0.35,0.5);
  [0.02,0.085].forEach(z=>malla(cab,new THREE.TorusGeometry(0.175,0.004,6,48),rej,[0,0,z]));
  for(let i=0;i<16;i++){const a=i/16*TAU;malla(cab,new THREE.BoxGeometry(0.003,0.175,0.003),rej,[Math.cos(a)*0.087,Math.sin(a)*0.087,0.09],[0,0,a-PI/2]);}
  malla(cab,new THREE.CylinderGeometry(0.03,0.03,0.006,20),az,[0,0,0.092],[PI/2,0,0]);
  return {root,aspas,girar(a){aspas.rotation.z=a;},puntoCable(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.set(0,0.03,-0.14));}};}

/* ---------- refrigeradora ---------- */
export function crearRefri(){
  const root=new THREE.Group();const cuerpo=new THREE.Group();root.add(cuerpo);
  const bl=M(0xf4f6f8,0.32,0.15),gr=M(0xb8bfc7,0.3,0.8);
  malla(cuerpo,rbox(0.58,1.02,0.55,0.04),bl,[0,0.53,0]);
  malla(cuerpo,new THREE.BoxGeometry(0.585,0.008,0.004),M(0x9aa2ab,0.5),[0,0.74,0.277]);
  malla(cuerpo,rbox(0.024,0.16,0.03,0.01),gr,[-0.22,0.86,0.29]);malla(cuerpo,rbox(0.024,0.28,0.03,0.01),gr,[-0.22,0.5,0.29]);
  malla(cuerpo,new THREE.BoxGeometry(0.5,0.045,0.01),M(0x3a3f46,0.6),[0,0.06,0.276]);
  [[-0.24,-0.22],[0.24,-0.22],[-0.24,0.22],[0.24,0.22]].forEach(([a,b])=>malla(cuerpo,new THREE.CylinderGeometry(0.02,0.02,0.02,10),M(0x222222,0.6),[a,0.01,b]));
  // imanes de adorno
  malla(cuerpo,new THREE.CylinderGeometry(0.022,0.022,0.008,16),M(0xff5a3c,0.5),[0.12,0.88,0.28],[PI/2,0,0]);malla(cuerpo,rbox(0.05,0.035,0.008,0.004),M(0x3fd67f,0.5),[0.16,0.42,0.28]);
  return {root,cuerpo,vibrar(t,a){cuerpo.position.x=Math.sin(t*130)*a;},puntoCable(out=V3(0,0,0)){root.updateMatrixWorld(true);return root.localToWorld(out.set(0.2,0.12,-0.28));}};}

/* ---------- humo del escape (emisor continuo y determinista) ---------- */
/* textura de bocanada: varias manchas suaves superpuestas (sin bordes duros) */
const texHumo=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  for(let i=0;i<9;i++){const a=rnd(i*5+1)*TAU,r=rnd(i*3+2)*n*0.16,cx=n/2+Math.cos(a)*r,cy=n/2+Math.sin(a)*r,R=n*(0.2+rnd(i*7+3)*0.16);
    const g=x.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'rgba(255,255,255,0.42)');g.addColorStop(0.55,'rgba(255,255,255,0.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
export function crearHumo(n=12){
  const grupo=new THREE.Group();const ps=[];
  for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:texHumo,color:0x9ca3ad,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=3;grupo.add(m);ps.push(m);}
  const tam=(m,s)=>m.scale.setScalar(0.085*s);
  return {grupo,
    /* emisión continua: cada bocanada vive 'vida' s; o: origen, d: dirección de salida (unitaria) */
    actualizar(t,{o,d,cada=0.12,vida=1.3,op=0.5,esc=1,vel=0.45,sube=0.22,desde=-1e9,hasta=1e9,fade=1}){grupo.visible=true;const per=n*cada;
      ps.forEach((m,i)=>{const nac=Math.floor((t-i*cada)/per)*per+i*cada;const age=t-nac;
        if(nac<desde||nac>hasta||age>vida||age<0){m.material.opacity=0;m.visible=false;return;}m.visible=true;const u=age/vida;
        const r1=rnd(i*3+Math.floor(nac*10)),r2=rnd(i*7+Math.floor(nac*10));
        m.position.copy(o).addScaledVector(d,vel*age*(1-0.35*u)*esc).add(V3((r1-0.5)*0.12*u*esc,(sube*age*age+0.04*age)*esc,(r2-0.5)*0.12*u*esc));
        tam(m,(0.5+u*3.2)*esc);m.material.rotation=r1*3+age*0.6;m.material.opacity=op*Math.min(1,u*8)*(1-u)*fade;});},
    /* una sola bocanada grande (arranque) */
    bocanada(t,t0,o,d,esc=1,op=0.6){grupo.visible=true;ps.forEach((m,i)=>{const u=cl((t-t0-i*0.05)/1.1);if(u<=0||u>=1){m.material.opacity=0;m.visible=false;return;}m.visible=true;
        m.position.copy(o).addScaledVector(d,(0.05+0.35*u+0.02*rnd(i))*esc).add(V3((rnd(i)-0.5)*0.1*u*esc,(0.22*u*u+0.05*u)*esc,(rnd(i+3)-0.5)*0.1*u*esc));tam(m,(0.6+u*2.6)*esc);m.material.rotation=rnd(i)*6+u;m.material.opacity=op*(1-u);});},
    apagar(){ps.forEach(m=>{m.material.opacity=0;m.visible=false;});grupo.visible=false;}};}

/* ---------- moléculas de monóxido de carbono: C (gris oscuro) unido a O (rojo) con enlace triple ---------- */
export function crearMoleculasCO(n=16){
  const grupo=new THREE.Group();
  const mC=new THREE.InstancedMesh(new THREE.SphereGeometry(0.02,20,14),new THREE.MeshStandardMaterial({color:0x3a3d42,roughness:0.35,metalness:0.1,emissive:0x111317}),n);
  const mO=new THREE.InstancedMesh(new THREE.SphereGeometry(0.018,20,14),new THREE.MeshStandardMaterial({color:0xe2392f,roughness:0.35,emissive:0x2a0705}),n);
  const mE=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0028,0.0028,0.03,8),new THREE.MeshStandardMaterial({color:0xe9edf2,roughness:0.4}),n*3);
  [mC,mO,mE].forEach(m=>{m.castShadow=false;m.frustumCulled=false;m.renderOrder=4;grupo.add(m);});
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=V3(1,1,1),p=V3(0,0,0),ax=V3(0,0,0),tmp=V3(0,0,0);
  let ult=[];
  return {grupo,
    /* o: salida del escape; d: dirección; vis: 0..1; esc: tamaño; las moléculas se dispersan y quedan flotando */
    actualizar(t,{o,d,vis=1,esc=1,t0=0,dispersion=1}){if(vis<=0.01){grupo.visible=false;return;}grupo.visible=true;ult=[];let k=0;
      for(let i=0;i<n;i++){const nace=t0+i*0.16;const age=Math.max(0,t-nace);const a=cl(age/0.35);
        const r1=rnd(i*5+1),r2=rnd(i*9+2),r3=rnd(i*13+3);
        p.copy(o).addScaledVector(d,(0.06+Math.min(age,2.5)*0.16*(0.6+r1*0.8))*esc*dispersion)
          .add(tmp.set((r2-0.5)*0.34*Math.min(1,age*0.6),(0.02+Math.min(age,3)*0.07*(0.5+r3))+Math.sin(t*1.7+i)*0.012,(r3-0.5)*0.34*Math.min(1,age*0.6)).multiplyScalar(esc*dispersion));
        e.set(t*0.9*(r1-0.5)*2+i,t*0.7*(r2-0.5)*2+i*2,i*0.7);q.setFromEuler(e);ax.set(1,0,0).applyQuaternion(q);
        const s=esc*vis*(age>0?a:0)*(0.85+0.3*r3);sc.setScalar(s);
        m4.compose(tmp.copy(p).addScaledVector(ax,-0.016*s),q,sc);mC.setMatrixAt(i,m4);
        m4.compose(tmp.copy(p).addScaledVector(ax,0.016*s),q,sc);mO.setMatrixAt(i,m4);
        const qb=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),ax);const perp=V3(0,0,1).applyQuaternion(q);
        for(let j=-1;j<=1;j++){m4.compose(tmp.copy(p).addScaledVector(perp,j*0.0065*s),qb,sc);mE.setMatrixAt(k++,m4);}
        ult.push(p.clone());}
      mC.count=mO.count=n;mE.count=k;[mC,mO,mE].forEach(m=>m.instanceMatrix.needsUpdate=true);},
    punto(i){return ult[i]?ult[i].clone():null;}};}
