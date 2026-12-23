/* Gente mini: muñequitos redondos para el público, los vecinos y la mamá. Todos comparten las mismas formas
   (así cargan rápido) y cada quien cambia de pelo, piel, ropa y accesorios. Ver GENTE al final.
   Medidas: base en el piso, miran hacia +z, miden unos 0.78 m sin contar el pelo. */
import * as THREE from 'three';
import {cl,lerp,ss,gauss,smin,smax,elipsoide,esfera,capsula,toro,caja} from './sdf.js';
import {pielTierna,peloTierno,crearOjo,alturas,pinta,suav,ponBoca,linea,cadena} from './tierno.js';
import {tela,base,lin} from './materiales.js';
const V3=(...a)=>new THREE.Vector3(...a),TAU=Math.PI*2,G={};
const una=(k,f)=>G[k]||(G[k]=f());/* cada forma se hace una sola vez */
const uno=(c)=>{c[0]=c[1]=c[2]=1;},forma=(f,a,b,paso,color=uno,o={})=>pinta(f,a,b,paso,null,color,o).geometry;

/* ---------- cabeza ---------- */
const craneo=(x,y,z)=>{let d=elipsoide(x,y,z,0,0.016,-0.004,0.176,0.163,0.166);d=smin(d,esfera(suav(x),y,z,0.076,-0.050,0.050,0.086),0.10);return smin(d,elipsoide(x,y,z,0,-0.100,0.045,0.076,0.050,0.074),0.08);};
const cabeza=(x,y,z)=>{const a=Math.abs(x);let d=craneo(x,y,z);if(z>0.1)d=smin(d,elipsoide(a,y,z,0,-0.036,0.1655,0.0150,0.0120,0.0125),0.010);if(a>0.12)d=smin(d,elipsoide(a,y,z,0.184,-0.014,-0.008,0.020,0.034,0.027),0.010);return d;};
const OJO={x:0.0690,y:-0.0020,W:0.0240,H:0.0335},BOCA={W:0.0270,y:-0.0790,rubor:0.55,esc:0.92};
const zc=(x,y)=>una('zc',()=>alturas(craneo,-0.135,0.135,-0.12,0.10,0.0042,0.30))(x,y);

/* ---------- pelo: cada peinado es una forma ---------- */
const casco=(gr,pts,surco=0)=>{const yl=linea(pts);return (x,y,z)=>{const b=craneo(x,y,z);if(b>0.075)return b-0.045;const g=typeof gr==='function'?gr(x,y,z):gr;return smax(b-g+(surco?0.0030*Math.pow(0.5+0.5*Math.cos(Math.atan2(x,z+0.02)*surco),8)*ss(0.17,0.10,y):0),(yl(x,z)-y)*0.9,0.018);};};
const RIZOS=(()=>{const P=[];for(let i=0;i<46;i++){const v=1-(i+0.5)/46*1.34,r=Math.sqrt(Math.max(1-v*v,0)),a=i*2.39996;const d=[r*Math.cos(a),v,r*Math.sin(a)];if(d[2]>0.30&&d[1]<0.50)continue;P.push([d[0]*0.184,0.018+d[1]*0.172,-0.006+d[2]*0.172,0.044+0.008*Math.sin(i*7.1)]);}return P;})();
const PELOS={
  corto:{f:(()=>{const c=casco(0.020,[[0,0.100],[0.5,0.094],[0.9,0.064],[1.2,0.016],[1.45,0.030],[1.7,0.020],[2.0,-0.020],[2.6,-0.066],[3.2,-0.070]]),m=[cadena([[-0.070,0.146,0.060,0.028],[-0.020,0.142,0.118,0.031],[0.036,0.108,0.158,0.020],[0.066,0.078,0.163,0.007]]),cadena([[-0.020,0.166,0.040,0.030],[0.050,0.146,0.104,0.031],[0.105,0.098,0.136,0.018],[0.126,0.066,0.130,0.006]]),cadena([[-0.080,0.140,0.050,0.028],[-0.086,0.116,0.112,0.024],[-0.066,0.084,0.150,0.007]])];return (x,y,z)=>{let d=c(x,y,z);for(const q of m)d=smin(d,q(x,y,z),0.010);return d;};})()},
  melena:{f:(()=>{const c=casco((x,y)=>0.022+0.016*ss(0.05,-0.10,y),[[0,0.070],[0.60,0.066],[0.74,0.02],[0.90,-0.090],[1.4,-0.110],[3.2,-0.118]],13);return (x,y,z)=>c(x,y,z);})(),lazo:true},
  chongo:{f:(()=>{const c=casco(0.019,[[0,0.114],[0.6,0.100],[1.1,0.050],[1.38,0.036],[1.7,0.018],[2.1,-0.034],[3.2,-0.088]],11);return (x,y,z)=>smin(c(x,y,z),esfera(x,y,z,0,0.228,-0.022,0.060)+0.004*Math.pow(0.5+0.5*Math.cos(Math.atan2(y-0.228,x)*1+Math.hypot(x,y-0.228)*120),4),0.012);})()},
  coletas:{f:(()=>{const c=casco(0.019,[[0,0.112],[0.35,0.098],[0.8,0.062],[1.15,0.034],[1.4,0.030],[1.8,0.004],[2.4,-0.060],[3.2,-0.080]]),q=cadena([[0.170,0.074,-0.030,0.022],[0.222,0.082,-0.034,0.044],[0.258,0.028,-0.030,0.051],[0.256,-0.040,-0.018,0.036],[0.238,-0.086,-0.006,0.010]]);return (x,y,z)=>{const s=0.0055*gauss(x*x,0.006)*ss(0.10,0.16,y+z*0.3);return Math.min(c(x,y,z)+s,q(Math.abs(x),y,z));};})(),ligas:[[0.186,0.083,-0.031]]},
  rizos:{f:(x,y,z)=>{const b=craneo(x,y,z);if(b>0.095)return b-0.07;let d=smax(b-0.016,(0.085*ss(0.4,0.0,Math.atan2(Math.abs(x),z)/2.2)+0.02-y)*0.9,0.02);for(const p of RIZOS)d=smin(d,esfera(x,y,z,p[0],p[1],p[2],p[3]),0.010);return d;}},
  calvo:{f:(()=>{const yl=linea([[0,0.20],[1.10,0.20],[1.26,0.030],[1.5,0.026],[1.8,0.010],[2.2,-0.040],[3.2,-0.072]]);return (x,y,z)=>{const b=craneo(x,y,z);if(b>0.075)return b-0.045;let d=smax(smax(b-0.022,(yl(x,z)-y)*0.9,0.014),y-0.066,0.022);return d+0.0035*Math.pow(0.5+0.5*Math.cos(Math.atan2(x,z)*15),6);};})(),bigote:true},
  gorro:{f:(()=>{const yl=(x,z)=>0.066-0.045*ss(0.6,2.6,Math.atan2(Math.abs(x),z));return (x,y,z)=>{const b=craneo(x,y,z);if(b>0.09)return b-0.06;const a=Math.atan2(x,z+0.01),y0=yl(x,z);let d=smax(b-0.0230-0.0026*Math.cos(a*26),(y0+0.012-y)*0.9,0.012);const w=Math.max(Math.abs(y-y0-0.018)-0.016,Math.abs(b-0.0260)-0.0060);return Math.min(d,smax(Math.abs(y-y0-0.018)-0.0240,Math.abs(b-0.0245)-0.0120-0.0016*Math.cos(a*34),0.012));};})(),pompon:true},
  sombrero:{f:(x,y,z)=>{const b=craneo(x,y,z),r=Math.hypot(x,z+0.004),k=ss(0.17,0.31,r);let d=smax(smax(b-0.030,0.080-y,0.010),y-0.200,0.030);const ala=smax(Math.abs(y-0.086-0.030*k*k+0.010*k)-0.0080,r-0.300,0.010);return smin(d,smax(ala,-(b-0.014),0.006),0.012);},cinta:true},
  trenzas:{f:(()=>{const c=casco(0.020,[[0,0.110],[0.30,0.092],[0.8,0.050],[1.1,0.010],[1.35,-0.030],[1.7,-0.040],[2.4,-0.080],[3.2,-0.092]]),B=[];for(let i=0;i<9;i++){const u=i/8;B.push([0.176+0.010*Math.sin(u*2.4),-0.040-0.250*u,0.020+0.095*ss(0,0.7,u),lerp(0.0330,0.0215,u),i%2?0.006:-0.006]);}return (x,y,z)=>{const a=Math.abs(x);let d=c(x,y,z)+0.0055*gauss(x*x,0.006)*ss(0.08,0.16,y+z*0.3);if(a>0.1&&y<0.04)for(const p of B)d=smin(d,elipsoide(a,y,z,p[0]+p[4],p[1],p[2],p[3],p[3]*0.86,p[3]*0.92),0.0055);return d;};})(),ligas:[[0.180,-0.300,0.114]],caja:[-0.25,-0.36,-0.24,0.25,0.25,0.24]},
  copete:{f:(()=>{const c=casco(0.018,[[0,0.106],[0.5,0.098],[0.9,0.064],[1.2,0.014],[1.45,0.030],[1.7,0.020],[2.0,-0.020],[2.6,-0.066],[3.2,-0.070]]),q=cadena([[-0.090,0.128,0.080,0.034],[-0.030,0.168,0.112,0.044],[0.045,0.186,0.104,0.043],[0.105,0.170,0.070,0.026]]);return (x,y,z)=>smin(c(x,y,z),q(x,y,z),0.028);})()}};
const formaPelo=(t)=>una('pelo_'+t,()=>{const P=PELOS[t],B=P.caja||[-0.32,-0.15,-0.31,0.32,0.31,0.31];return pinta(P.f,B.slice(0,3),B.slice(3),0.0086,null,(c,x,y,z,n,a)=>{const k=lerp(0.62,1.12,ss(0.2,0.95,a)*lerp(0.7,1,ss(-0.4,0.9,n[1])));c[0]=c[1]=c[2]=k;},{junto:(x,y,z)=>Math.min(P.f(x,y,z),craneo(x,y,z)),alc:0.04}).geometry;});

/* ---------- ropa: el dibujo se calcula en cada punto, así no se pixelea ---------- */
function telaMini(c1,c2,dib='liso',pant=null){const b=new THREE.Color(c2||c1),m=new THREE.MeshPhysicalMaterial({color:c1,vertexColors:true,roughness:0.86,sheen:0.5,sheenRoughness:0.6,sheenColor:new THREE.Color(c1).lerp(new THREE.Color(1,1,1),0.45),specularIntensity:0.3});const B=`vec3(${b.r.toFixed(4)},${b.g.toFixed(4)},${b.b.toFixed(4)})`;
  const D={liso:'',rayas:`{float q=abs(fract(vRest.y*15.)-.5)*2.,w=fwidth(q)+.02;diffuseColor.rgb=mix(diffuseColor.rgb,${B},smoothstep(.5-w,.5+w,q));}`,
    puntos:`{float an=atan(vRest.x,vRest.z)*2.55,f=vRest.y*19.;float r=floor(f);vec2 q=vec2(fract(an+.5*mod(r,2.))-.5,fract(f)-.5);float l=length(q*vec2(1.05,1.)),w=fwidth(l)+.02;diffuseColor.rgb=mix(diffuseColor.rgb,${B},1.-smoothstep(.26-w,.26+w,l));}`,
    huipil:`{float an=atan(vRest.x,vRest.z)*5.1,h=-vRest.y;float z1=abs(fract(an)-.5)*2.;float w=.05;vec3 p=diffuseColor.rgb;
      float b1=smoothstep(.040,.044,h)*(1.-smoothstep(.066,.070,h));p=mix(p,vec3(.86,.10,.28),b1);float b2=smoothstep(.074,.078,h)*(1.-smoothstep(.126,.130,h));p=mix(p,vec3(.98,.60,.06),b2);float r2=abs((h-.102)/.022);p=mix(p,vec3(.08,.42,.62),b2*(1.-smoothstep(.72-w,.72+w,z1*.9+r2*.72)));p=mix(p,vec3(1.,.94,.82),b2*(1.-smoothstep(.34-w,.34+w,z1*.9+r2*.72)));
      float b3=smoothstep(.134,.138,h)*(1.-smoothstep(.158,.162,h));p=mix(p,vec3(.10,.55,.40),b3);diffuseColor.rgb=p;}`}[dib];
  const pc=pant&&new THREE.Color(pant),PT=pc?`{float w=fwidth(vRest.y)+.0015,k=smoothstep(-.318+w,-.318-w,vRest.y);vec3 pp=vec3(${pc.r.toFixed(4)},${pc.g.toFixed(4)},${pc.b.toFixed(4)});pp*=1.-.42*exp(-pow(vRest.x/.0075,2.))*smoothstep(-.335,-.37,vRest.y);diffuseColor.rgb=mix(diffuseColor.rgb,pp,k);}`:'';
  return base(m,{envoltura:[0.28,0.28,0.28],color:D+PT+`diffuseColor.rgb*=.95+.08*rr(vRest*300.);`,normal:`normal=bultos(-vViewPosition,normal,(rr(vRest*240.)-.5)*.0006);`,aoDir:0.45});}
/* tronco: campanita de bordes suaves; y=0 es el cuello */
const tronco=(x,y,z)=>{let d=elipsoide(x,y,z,0,-0.285,0,0.156,0.190,0.134);d=smin(d,capsula(x,y,z,0,-0.030,0,0,-0.130,0,0.056,0.098),0.07);d=smin(d,elipsoide(x,y,z,0,-0.385,0,0.154,0.090,0.130),0.05);return smax(d,-(y+0.447),0.030);};
const conPanza=(x,y,z)=>smin(tronco(x,y,z),esfera(x,y,z,0,-0.290,0.078,0.142),0.05);
const zapato=(x,y,z)=>smax(smin(elipsoide(x,y,z,0,0.024,0.026,0.047,0.034,0.066),esfera(x,y,z,0,0.036,-0.008,0.040),0.02),-y,0.008);
const manga=(x,y,z)=>smin(capsula(x,y,z,0,0,0,0,-0.128,0,0.0440,0.0375),toro(x,z,y,0,0,-0.134,0.027,0.0135),0.008),mano=(x,y,z)=>smin(elipsoide(x,y,z,0,-0.166,0.002,0.0315,0.0345,0.0280),capsula(x,y,z,0.022,-0.156,0.010,0.034,-0.176,0.016,0.0140,0.0125),0.010);

/* ---------- una persona ---------- */
export function crearMini({piel='#c98e63',pelo='corto',tinte='#2f1a11',ropa='#e8564a',ropa2='#fff1d6',dib='liso',lentes=null,flor=null,aretes=false,bigote=null,tam=1,panza=false,zapatos='#5a3b2b',lazo='#ff5d73',canas=false,pantalon=null}={}){
  const root=new THREE.Group(),cue=new THREE.Group(),cab=new THREE.Group(),som=(m,s=true)=>{m.castShadow=s;m.receiveShadow=true;return m;};root.add(cue);cue.add(cab);root.scale.setScalar(tam);
  /* piel */
  const mp=pielTierna({cara:true,forma:{cx:0.106,cy:-0.050,baja:0.027}}),ml=pielTierna(),u=mp.userData.u,co=new THREE.Color(piel);mp.color.copy(co);ml.color.copy(co);u.uRu.value.set(0.1130,-0.0520,0.0330,0.0235);u.uRuC.value.set('#e0604f').lerp(co,0.12).multiplyScalar(lerp(0.80,1,cl((co.r+co.g+co.b)/1.2)));
  cab.add(som(new THREE.Mesh(una('cabeza',()=>forma(cabeza,[-0.215,-0.170,-0.185],[0.215,0.190,0.190],0.0078,(c,x,y,z)=>{const n=0.55*gauss(x*x+(y+0.036)**2+(z-0.172)**2,0.021),o=0.40*ss(0.168,0.186,Math.abs(x));c[0]=1;c[1]=1-0.26*n-0.22*o;c[2]=1-0.34*n-0.28*o;},{alc:0.05,relaja:1})),mp)));
  /* ojos y cejas */
  const oj=[1,-1].map(s=>crearOjo(zc,{...OJO,alto:0.0130},s));cab.add(oj[0].g,oj[1].g);const hC=new THREE.Color(tinte),mPe=peloTierno({luz:canas?[0.8,0.78,0.76]:[0.6,0.38,0.26],rugoso:canas?0.62:0.5});mPe.color.copy(hC);
  const cj=[1,-1].map(s=>{const m=new THREE.Mesh(una('ceja',()=>{const c=cadena([[-0.026,-0.005,0,0.0046],[-0.006,0.0025,0.002,0.0068],[0.014,0.0022,0,0.0062],[0.027,-0.006,-0.006,0.0032]]);return forma(c,[-0.034,-0.014,-0.014],[0.034,0.012,0.012],0.0030);}),mPe);m.scale.x=s;m.receiveShadow=true;cab.add(m);return {m,s};});
  /* pelo y accesorios */
  const P=PELOS[pelo],mTo=(c,r=0.8)=>tela({color:c,tipo:'algodon',sheen:0.5,rugoso:r}),esT=pelo==='gorro'||pelo==='sombrero',mH=esT?(pelo==='gorro'?tela({color:tinte,tipo:'polar',sheen:0.6}):tela({color:tinte,tipo:'gorra',sheen:0.2})):mPe;cab.add(som(new THREE.Mesh(formaPelo(pelo),mH)));
  let mBi=mPe;if(esT){const c=canas?'#a9a299':'#33201a';const h=new THREE.Mesh(una('nuca',()=>{const k=casco(0.012,[[0,0.20],[1.12,0.19],[1.25,0.020],[1.45,0.026],[1.8,0.006],[2.2,-0.040],[3.2,-0.070]]);return forma((x,y,z)=>smax(k(x,y,z),y-0.10,0.01),[-0.21,-0.12,-0.21],[0.21,0.12,0.10],0.0095);}),peloTierno());h.material.color.set(c);cab.add(som(h));mBi=h.material;for(const q of cj)q.m.material=mBi;}
  if(P.pompon){const m=new THREE.Mesh(una('pompon',()=>forma((x,y,z)=>{const r=Math.hypot(x,y,z)||1;return r-0.045-0.0045*Math.sin(x*190)*Math.sin(y*190)*Math.sin(z*190);},[-0.056,-0.056,-0.056],[0.056,0.056,0.056],0.0050)),mTo('#fff6e6'));m.position.set(0,0.232,-0.008);cab.add(som(m));}
  if(P.cinta){const m=new THREE.Mesh(una('cinta',()=>forma((x,y,z)=>smax(Math.abs(craneo(x,y,z)-0.0300)-0.0070,Math.abs(y-0.109)-0.0125,0.004),[-0.23,0.08,-0.23],[0.23,0.13,0.23],0.0072)),mTo(lazo));cab.add(som(m));}
  if(P.ligas)for(const s of [1,-1])for(const [x,y,z] of P.ligas){const m=new THREE.Mesh(una('liga',()=>forma((x,y,z)=>smin(esfera(x,y,z,0,0,0.004,0.0165),elipsoide(Math.abs(x),y,z,0.021,0.003,0.004,0.0185,0.0165,0.0105),0.004),[-0.044,-0.024,-0.018],[0.044,0.026,0.024],0.0042)),mTo(lazo));m.position.set(s*x,y,z+0.024);cab.add(som(m));}
  if(P.lazo){const m=new THREE.Mesh(una('lazo',()=>forma((x,y,z)=>smin(esfera(x,y,z,0,0,0,0.0185),elipsoide(Math.abs(x),y-Math.abs(x)*0.18,z,0.038,0,0,0.033,0.0275,0.0145),0.005),[-0.076,-0.036,-0.024],[0.076,0.046,0.024],0.0050)),mTo(lazo));m.position.set(0.090,0.156,0.070);m.rotation.set(-0.75,0.35,-0.40);cab.add(som(m));}
  if(flor){const g=new THREE.Group(),mp2=mTo(flor);for(let i=0;i<5;i++){const a=i*TAU/5+0.3,m=new THREE.Mesh(una('petalo',()=>new THREE.SphereGeometry(0.0205,18,12)),new THREE.MeshPhysicalMaterial({color:flor,roughness:0.7,sheen:0.5}));m.scale.z=0.55;m.position.set(Math.cos(a)*0.0245,Math.sin(a)*0.0245,0);g.add(som(m));}const c=new THREE.Mesh(new THREE.SphereGeometry(0.0150,18,12),new THREE.MeshPhysicalMaterial({color:0xffc93c,roughness:0.6}));c.position.z=0.010;g.add(som(c));g.position.set(0.128,0.098,0.108);g.rotation.set(-0.45,0.85,0);cab.add(g);}
  if(lentes){const m=new THREE.Mesh(una('lentes',()=>forma((x,y,z)=>{const a=Math.abs(x),zz=z+0.010*Math.pow(a/0.07,2);let d=toro(a,y,zz,0.0690,0,0,0.0415,0.0052);d=smin(d,capsula(a,y,zz,0,0.010,0.003,0.030,0.010,0.002,0.0045),0.004);return d;},[-0.122,-0.052,-0.034],[0.122,0.052,0.018],0.0040)),new THREE.MeshPhysicalMaterial({color:lentes,roughness:0.28,clearcoat:0.6}));m.position.set(0,-0.002,zc(0.05,0)+0.020);cab.add(som(m));}
  if(bigote||P.bigote){const m=new THREE.Mesh(una('bigote',()=>{const c=cadena([[0.002,-0.052,0.020,0.0165],[0.030,-0.060,0.017,0.0175],[0.058,-0.066,0.004,0.0120],[0.080,-0.058,-0.012,0.0045]]);return forma((x,y,z)=>c(Math.abs(x),y,z),[-0.096,-0.088,-0.032],[0.096,-0.028,0.046],0.0050);}),mBi);m.position.z=zc(0,-0.055)-0.006;cab.add(som(m));m.userData.bigote=1;cab.userData.big=m;}
  if(aretes)for(const s of [1,-1]){const m=new THREE.Mesh(una('arete',()=>new THREE.SphereGeometry(0.0095,18,12)),new THREE.MeshPhysicalMaterial({color:0xffc84a,metalness:1,roughness:0.25}));m.position.set(s*0.186,-0.050,0.004);cab.add(som(m));}
  /* cuerpo */
  const uA={uAire:{value:0}},mr=telaMini(ropa,ropa2,dib,pantalon),mM=pantalon?telaMini(ropa,ropa2,dib):mr;const ob=mr.onBeforeCompile,ck=mr.customProgramCacheKey();mr.onBeforeCompile=(s)=>{ob(s);s.uniforms.uAire=uA.uAire;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uAire;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float g=exp(-pow((aRest.y+.17)/.10,2.));transformed.xz*=1.+uAire*g*.10;}');};mr.customProgramCacheKey=()=>ck+'aire';
  cue.add(som(new THREE.Mesh(panza?una('panza',()=>forma(conPanza,[-0.19,-0.46,-0.16],[0.19,0.05,0.25],0.0092,uno,{alc:0.05})):una('tronco',()=>forma(tronco,[-0.19,-0.46,-0.16],[0.19,0.05,0.16],0.0092,uno,{alc:0.05})),mr)));
  const bz=[1,-1].map(s=>{const g=new THREE.Group();g.position.set(s*0.112,-0.112,0.004);g.add(som(new THREE.Mesh(una('manga',()=>forma(manga,[-0.056,-0.160,-0.056],[0.056,0.056,0.056],0.0080)),mM)),som(new THREE.Mesh(una('mano',()=>forma(mano,[-0.044,-0.212,-0.040],[0.056,-0.110,0.044],0.0062)),ml)));g.children[1].scale.x=-s;cue.add(g);return {g,s};});
  for(const s of [1,-1]){const m=new THREE.Mesh(una('zapato',()=>forma(zapato,[-0.056,-0.004,-0.056],[0.056,0.084,0.100],0.0072)),mTo(zapatos));m.position.set(s*0.062,0,0.014);m.rotation.y=s*0.16;root.add(som(m));}
  cue.position.y=0.480;cab.position.set(0,0.118,0.012);const PIV=V3(0,-0.110,-0.020);
  /* e: {pos:[x,z,y], yaw, tronco:{incl,lado}, aire, cab:{incl,giro,lado}, boca, sonrisa, trompa, ancho, cachetes, inflar, cejas, pena, enojo, ojos:{…}, mira:[x,y], brazos:[izq,der] cada uno {alza 0..1, abre, dobla}} */
  const q=new THREE.Quaternion(),E=new THREE.Euler(),v=V3();
  function aplicar(e={}){root.position.set(e.pos?.[0]||0,e.pos?.[2]||0,e.pos?.[1]||0);root.rotation.y=e.yaw||0;const t=e.tronco||{},k=e.cab||{},b=e.boca||0;cue.rotation.set(t.incl||0,t.giro||0,t.lado||0,'YXZ');uA.uAire.value=e.aire||0;const es=1+0.012*(e.aire||0);cue.scale.set(1,es,1);
    q.setFromEuler(E.set(k.incl||0,k.giro||0,k.lado||0,'YXZ'));v.copy(PIV).negate().applyQuaternion(q).add(PIV);cab.position.set(v.x,0.118+v.y+0.016*Math.pow(cl(b),1.6)+(k.y||0),0.012+v.z);cab.quaternion.copy(q);
    const sp=ponBoca(u,BOCA,e),o=e.ojos||{},mi=e.mira||[0,0],oo={abre:cl((o.abre||0)+Math.max(e.cejas||0,0)*0.15,0,1.2),sonrie:cl(Math.max(o.sonrie||0,0)+(0.30*sp+0.45*(e.cachetes||0))*0.45),sueno:o.sueno||0,cierra:o.cierra||0};oj[0].aplicar(oo,mi);oj[1].aplicar(oo,mi);
    for(const {m,s} of cj){const h=e.cejas||0,y=0.0565+0.0150*cl(h,-0.8,1.5)-0.009*Math.max(e.enojo||0,0);m.position.set(s*OJO.x,y,zc(OJO.x,Math.min(y,0.090))+0.0035);m.rotation.z=s*(-0.15-0.10*Math.max(h,0)+0.40*(e.enojo||0)-0.32*(e.pena||0));m.rotation.y=s*0.36;}
    const bg=cab.userData.big;if(bg){bg.position.y=0.010*ss(0.25,1,b);bg.scale.x=1+0.05*sp;}
    for(const {g,s} of bz){const a=(e.brazos||[])[s>0?0:1]||{},al=a.alza||0;g.rotation.set(lerp(-(a.dobla??0.55),-0.25,al),0,s*lerp(a.abre??0.16,2.62,al),'ZXY');}
    root.updateMatrixWorld(true);}
  aplicar({});function haciaDonde(p){v.copy(p);cab.updateMatrixWorld(true);cab.worldToLocal(v);v.y-=OJO.y;v.z-=0.14;return [Math.atan2(v.x,Math.max(v.z,0.02)),Math.atan2(v.y,Math.hypot(v.x,v.z))];}
  return {root,cab,cue,aplicar,haciaDonde,mano:(l,o)=>bz[l==='I'?0:1].g.localToWorld(o.set(0,-0.166,0))};}

/* le suma un bostezo (ver bostezo() en movimiento.js) a la pose de un mini. brazos: 0 nada, 1 se estira */
export function bostezoMini(e,b,{brazos=0,fuerza=1}={}){e.boca=Math.max(e.boca||0,b.boca*fuerza)+0.10*b.saborea;e.sonrisa=(e.sonrisa??0.3)*(1-0.95*Math.max(b.boca,b.ojos*0.5));e.trompa=(e.trompa||0)+0.30*b.saborea;e.ancho=(e.ancho||0)+0.45*b.boca*fuerza;const o=e.ojos=e.ojos||{};o.cierra=Math.max(o.cierra||0,b.ojos);o.sueno=(o.sueno||0)*(1-b.ojos);e.cejas=lerp(e.cejas??0.1,0.95*fuerza,b.cejas);e.aire=Math.max(e.aire||0,b.aire*fuerza);
  const k=e.cab=e.cab||{};k.incl=(k.incl||0)-0.30*b.atras*fuerza;e.cachetes=(e.cachetes||0)+0.45*b.ojos*(1-0.4*b.boca);if(brazos){const B=e.brazos=e.brazos||[{},{}];for(const i of [0,1]){B[i]={...B[i]};B[i].alza=Math.max(B[i].alza||0,brazos*b.brazos*(i?0.92:1));}}return e;}

/* ---------- el público: gente de todas las edades ---------- */
export const GENTE=[
  {pelo:'chongo',tinte:'#cfc8c0',canas:true,piel:'#c58a62',ropa:'#9b6fd1',ropa2:'#f4e8ff',dib:'puntos',lentes:'#6a3f8c',aretes:true},
  {pelo:'corto',tinte:'#2a1812',piel:'#b97b52',ropa:'#ff7a45',ropa2:'#fff1d6',dib:'rayas',pantalon:'#3f6aa8',tam:0.86},
  {pelo:'melena',tinte:'#5a3018',piel:'#dba880',ropa:'#36b3a8',lazo:'#ff5d8f'},
  {pelo:'calvo',tinte:'#b9b2a9',canas:true,piel:'#b37a54',ropa:'#4b7fd6',ropa2:'#dfeaff',dib:'liso',lentes:'#30343c',pantalon:'#5a5f6e'},
  {pelo:'rizos',tinte:'#2c1711',piel:'#8a5636',ropa:'#ffc93c',ropa2:'#ff6f61',dib:'puntos',aretes:true},
  {pelo:'gorro',tinte:'#e8486a',piel:'#e0b08a',ropa:'#5aa9e6',ropa2:'#ffffff',dib:'rayas',pantalon:'#e8a13c',tam:0.82},
  {pelo:'sombrero',tinte:'#ecc987',piel:'#a56c46',ropa:'#fff3df',ropa2:'#e2574c',dib:'rayas',bigote:true,lazo:'#c8372d',pantalon:'#5d74a6'},
  {pelo:'trenzas',tinte:'#1f120d',piel:'#b97b52',ropa:'#fbf1de',dib:'huipil',lazo:'#ff4f7b',aretes:true},
  {pelo:'copete',tinte:'#33201a',piel:'#cf9a70',ropa:'#58b368',ropa2:'#e8ffe2',dib:'liso',pantalon:'#4a6a9a'},
  {pelo:'coletas',tinte:'#6b3a1c',piel:'#dba880',ropa:'#ff8fb8',ropa2:'#fff',dib:'puntos',lazo:'#ffc93c',tam:0.80},
  {pelo:'corto',tinte:'#8d857c',canas:true,piel:'#c98e63',ropa:'#e2574c',bigote:true,pantalon:'#4c5c7a'},
  {pelo:'chongo',tinte:'#3a2014',piel:'#cf9a70',ropa:'#ffb02e',ropa2:'#fff3df',dib:'rayas',aretes:true},
  {pelo:'gorro',tinte:'#43b9b4',piel:'#8a5636',ropa:'#ff6f61',ropa2:'#fff1d6',dib:'liso',pantalon:'#5a7fb8'},
  {pelo:'melena',tinte:'#231410',piel:'#b97b52',ropa:'#f2709c',ropa2:'#fff',dib:'rayas',lazo:'#58a9f2',tam:0.88},
  {pelo:'rizos',tinte:'#b9b2a9',canas:true,piel:'#c58a62',ropa:'#3fae8f',ropa2:'#e6fff6',dib:'puntos',lentes:'#a8442f'},
  {pelo:'copete',tinte:'#7a4422',piel:'#e0b08a',ropa:'#7a67d8',ropa2:'#efeaff',dib:'rayas',pantalon:'#d9a441',tam:0.90},
  {pelo:'trenzas',tinte:'#2a1812',piel:'#a56c46',ropa:'#38a3d1',ropa2:'#fff',dib:'liso',lazo:'#ffd23f',tam:0.92},
  {pelo:'calvo',tinte:'#4a3022',piel:'#8a5636',ropa:'#f08a3c',ropa2:'#fff',dib:'liso',pantalon:'#5b6b8c'},
  {pelo:'coletas',tinte:'#1f120d',piel:'#c98e63',ropa:'#7ccb5f',ropa2:'#fff',dib:'rayas',lazo:'#ff5d73',tam:0.84},
  {pelo:'corto',tinte:'#a8642c',piel:'#e8bd97',ropa:'#ff5d73',ropa2:'#ffe9ee',dib:'puntos',pantalon:'#4f7fb0',tam:0.88}];
export const MAMA={pelo:'trenzas',tinte:'#2a1610',piel:'#bd8157',ropa:'#fdf3e0',dib:'huipil',lazo:'#ff4f7b',flor:'#ff6f91',aretes:true,panza:true,tam:1.18};
