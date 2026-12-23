/* Perritos de peluche para las escenas con muchos perros. Son parientes de Canelo (misma cabeza y misma boca), pero cachorros:
   más cabezones, sencillos y livianos para que quepan 29 en la misma toma. Las formas se comparten; cada uno cambia de color, orejas y collar. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,elipsoide,esfera,capsula} from './sdf.js';
import {crearOjo,alturas,pielTierna,pinta,suav} from './tierno.js';
import {tela,lin} from './materiales.js';
import {craneo,OJ,FORMA_PERRO,bocaPerro} from './canelo.js';
const V3=(...a)=>new THREE.Vector3(...a),G={},una=(k,f)=>G[k]||(G[k]=f());
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};
/* a: pelo, b: orejas y manchas, c: hocico y panza, parche: mancha en un ojo, raya: raya clara en la frente */
export const MANTOS={canela:{a:'#cf8a53',b:'#8d5531',c:'#fff1d9',raya:1},manchas:{a:'#fff3e0',b:'#9a6238',c:'#ffffff',parche:1},negro:{a:'#4a423f',b:'#352e2d',c:'#f6e2c8',raya:1},miel:{a:'#edbd6c',b:'#cf9348',c:'#fff5de'},gris:{a:'#9a97a3',b:'#726e7c',c:'#f7f3f6',raya:1},choco:{a:'#8a5636',b:'#643a24',c:'#f3d6b2'},nieve:{a:'#fffaf0',b:'#f0dcc0',c:'#ffffff'}};
const CEN=[0,0.292,0.030],CUE=[0,0.186,0.004];
const cuerpo=(x,y,z)=>{const a=Math.abs(x);let d=elipsoide(x,y,z,0,0.092,-0.026,0.092,0.092,0.088);d=smin(d,capsula(x,y,z,0,0.120,-0.004,0,0.215,0.006,0.074,0.062),0.05);d=smin(d,capsula(a,y,z,0.041,0.120,0.034,0.045,0.034,0.062,0.0290,0.0280),0.020);d=smin(d,elipsoide(a,y,z,0.046,0.0220,0.078,0.0320,0.0230,0.0370),0.012);d=smin(d,elipsoide(a,y,z,0.082,0.044,0.010,0.042,0.046,0.062),0.020);d=smin(d,elipsoide(a,y,z,0.102,0.0200,0.048,0.0290,0.0215,0.0400),0.012);return smax(d,-y+0.001,0.006);};
const cabezaG=(k)=>una('cab_'+k,()=>{const M=MANTOS[k],A=lin(M.a),B=lin(M.b),C=lin(M.c);return pinta(craneo,[-0.172,-0.122,-0.140],[0.172,0.148,0.168],0.0078,null,(o,x,y,z)=>{const a=Math.abs(x);o[0]=A[0];o[1]=A[1];o[2]=A[2];if(M.parche)mz(o,B,ss(0.006,-0.004,elipsoide(x,y,z,0.074,0.040,0.080,0.056,0.056,0.090)));let c=ss(0.007,-0.006,elipsoide(x,y,z,0,-0.044,0.094,0.078,0.062,0.074));if(M.raya){const w=0.0165*Math.sqrt(Math.max(1-((y-0.012)/0.092)**2,0));c=Math.max(c,ss(w+0.003,w-0.003,a)*ss(0.006,0.010,w)*ss(0.020,0.050,z));}c=Math.max(c,ss(-0.066,-0.082,y)*ss(-0.03,0.02,z));mz(o,C,cl(c));},{alc:0.045,fz:0.9,relaja:1}).geometry;});
const cuerpoG=(k)=>una('cue_'+k,()=>{const M=MANTOS[k],A=lin(M.a),B=lin(M.b),C=lin(M.c);return pinta(cuerpo,[-0.140,-0.004,-0.124],[0.140,0.290,0.124],0.0082,null,(o,x,y,z)=>{o[0]=A[0];o[1]=A[1];o[2]=A[2];if(M.parche||M.raya)mz(o,B,0.85*ss(0.006,-0.006,elipsoide(x,y,z,0.030,0.140,-0.090,0.060,0.052,0.060)));let c=ss(0.004,-0.006,elipsoide(x,y,z,0,0.140,0.078,0.048,0.082,0.054));c=Math.max(c,ss(0.044,0.034,y)*ss(0.012,0.030,z));mz(o,C,cl(c));},{alc:0.05,relaja:1}).geometry;});
const fCaida=(x,y,z)=>{const q=(z+0.8*y*y)/0.50;let d=capsula(x,y,q,0,0.004,0,0,-0.046,0,0.0270,0.0370);d=smin(d,capsula(x,y,q,0,-0.046,0,0,-0.076,0,0.0370,0.0290),0.02);return d*0.50;};
const fParada=(x,y,z)=>{const q=(z-0.10*y)/0.50;return smin(capsula(x,y,q,0,-0.006,0,0,0.030,0,0.0360,0.0290),capsula(x,y,q,0,0.030,0,0.002,0.072,0,0.0290,0.0095),0.02)*0.50;};
const orejaG=(k,t)=>una('ore_'+k+t,()=>{const M=MANTOS[k],B=lin(M.b),A=lin(M.a),R=lin('#f3a9a0');return pinta(t==='parada'?fParada:fCaida,[-0.046,-0.112,-0.040],[0.046,0.092,0.034],0.0062,null,(o,x,y,z,n)=>{o[0]=B[0];o[1]=B[1];o[2]=B[2];mz(o,A,0.4*ss(-0.02,0.025,y)*(t==='parada'?0:1));if(t==='parada')mz(o,R,0.75*ss(0.35,0.75,n[2])*ss(0.020,0.012,Math.abs(x)*(1+y*6))*ss(0.070,0.045,y));},{alc:0.02,fz:0.7}).geometry;});
const colaG=(k)=>una('col_'+k,()=>{const M=MANTOS[k],A=lin(M.a),C=lin(M.c);const f=(x,y,z)=>smin(capsula(x,y,z,0,0,0,0,0.040,-0.052,0.0190,0.0260),capsula(x,y,z,0,0.040,-0.052,0,0.108,-0.062,0.0270,0.0135),0.012);return pinta(f,[-0.046,-0.040,-0.106],[0.046,0.142,0.038],0.0066,null,(o,x,y)=>{o[0]=A[0];o[1]=A[1];o[2]=A[2];mz(o,C,ss(0.070,0.082,y));},{alc:0.02}).geometry;});
const zc=(x,y)=>una('zc',()=>alturas(craneo,-0.125,0.125,-0.108,0.120,0.0036,0.24))(x,y);
const COLLAR=['#e23b30','#2fa8e0','#ffb52e','#7a67d8','#34b27a','#ff6fa5'];

export function crearPerrito({manto='canela',oreja='caida',collar=0,tam=1}={}){
  const root=new THREE.Group(),cab=new THREE.Group();root.add(cab);root.scale.setScalar(tam);const som=(m)=>{m.castShadow=m.receiveShadow=true;return m;};
  const mC=pielTierna({cara:true,felpa:1,forma:FORMA_PERRO}),mL=una('mL',()=>pielTierna({felpa:1})),u=mC.userData.u;u.uRu.value.set(0.0960,-0.0300,0.0240,0.0175);u.uRuC.value.set(manto==='negro'?'#b8605a':'#f2847b');u.uRuK.value=0.42;
  cab.add(som(new THREE.Mesh(cabezaG(manto),mC)));root.add(som(new THREE.Mesh(cuerpoG(manto),mL)));
  const nz=new THREE.Mesh(una('nariz',()=>{const g=pinta((x,y,z)=>smin(elipsoide(Math.sqrt(x*x+0.00002),y,z,0.0088,0.0025,0,0.0150,0.0118,0.0125),elipsoide(x,y,z,0,-0.006,-0.001,0.0105,0.0092,0.0110),0.010),[-0.028,-0.020,-0.016],[0.028,0.018,0.016],0.0026,null,(o)=>{o[0]=o[1]=o[2]=1;},{fz:0}).geometry;return g;}),una('mNz',()=>new THREE.MeshPhysicalMaterial({color:0x1d100d,roughness:0.30,clearcoat:0.7,clearcoatRoughness:0.2,envMapIntensity:0.5})));nz.position.set(0,-0.0085,zc(0,-0.0085)+0.0030);nz.rotation.x=-0.42;cab.add(nz);
  const oj=[1,-1].map(l=>crearOjo(zc,{...OJ,alto:0.0125,glow:[0.16,0.070,0.026]},l));cab.add(oj[0].g,oj[1].g);
  const tipos=oreja==='mixta'?['parada','caida']:[oreja,oreja],oE=[1,-1].map((s,i)=>{const g=new THREE.Group();g.add(som(new THREE.Mesh(orejaG(manto,tipos[i]),mL)));g.position.set(s*(tipos[i]==='parada'?0.078:0.0990),tipos[i]==='parada'?0.1060:0.0900,0.0060);cab.add(g);return {g,s,t:tipos[i]};});
  const co=som(new THREE.Mesh(una('collar',()=>{const g=new THREE.TorusGeometry(0.0640,0.0095,12,40);g.rotateX(Math.PI/2);return g;}),una('mCo'+collar%6,()=>new THREE.MeshPhysicalMaterial({color:COLLAR[collar%6],roughness:0.45,clearcoat:0.3}))));co.position.set(0,0.196,0.004);root.add(co);const pl=som(new THREE.Mesh(una('placa',()=>new THREE.SphereGeometry(0.0135,16,12)),una('mPl',()=>new THREE.MeshPhysicalMaterial({color:0xffc443,metalness:0.9,roughness:0.28}))));pl.position.set(0,0.182,0.074);root.add(pl);
  const cola=new THREE.Group();cola.position.set(0,0.062,-0.100);cola.add(som(new THREE.Mesh(colaG(manto),mL)));root.add(cola);
  const q=new THREE.Quaternion(),E=new THREE.Euler(),v=V3();
  /* e: {pos:[x,z,y], yaw, cab:{incl,giro,lado}, boca 0..1, ojos:{…}, mira:[x,y], orejas 0..1 (alza), atras 0..1, orejaAng, cola: rad, salta: m} */
  function aplicar(e={}){root.position.set(e.pos?.[0]||0,(e.pos?.[2]||0)+(e.salta||0),e.pos?.[1]||0);root.rotation.set(0,e.yaw||0,e.mece||0);const k=e.cab||{},b=cl(e.boca||0);q.setFromEuler(E.set(k.incl||0,k.giro||0,k.lado||0,'YXZ'));cab.quaternion.copy(q);v.set(CEN[0]-CUE[0],CEN[1]-CUE[1],CEN[2]-CUE[2]).applyQuaternion(q);cab.position.set(CUE[0]+v.x,CUE[1]+v.y+0.006*ss(0.55,1,b),CUE[2]+v.z);bocaPerro(u,e);
    const o=e.ojos||{},mi=e.mira||[0,0];oj[0].aplicar(o,mi);oj[1].aplicar(o,mi);const al=e.orejas||0,at=e.atras||0,an=e.orejaAng||0;for(const {g,s,t} of oE)if(t==='parada')g.rotation.set(-0.15-0.75*at,s*0.25,s*(-0.34-0.35*at+0.12*al+an*0.5),'ZYX');else g.rotation.set(-0.10-0.25*at,s*(0.62-0.55*al+0.5*at),s*(lerp(0.42,1.55,al)+an),'ZYX');
    cola.rotation.set(0,0,e.cola||0);}
  aplicar({});return {root,cab,aplicar};}
/* le suma un bostezo a un perrito */
export function bostezoPerrito(e,b){e.boca=Math.max((e.boca||0)*(1-b.boca),b.boca+0.14*b.saborea);const o=e.ojos=e.ojos||{};o.cierra=Math.max(o.cierra||0,b.ojos);e.atras=Math.max(e.atras||0,b.atras);const k=e.cab=e.cab||{};k.incl=(k.incl||0)-0.34*b.atras;return e;}
