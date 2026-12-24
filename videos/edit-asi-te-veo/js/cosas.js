/* Las cosas de los bloques negros: las dos lociones, el carrito blanco del 80 y un celular grande. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {crearCarro} from '../../edit-chepe-y-lupe/js/carro.js';
import {crearCelular} from './tu.js';
import {RU} from './carrito_formas.js';
const V3=(...a)=>new THREE.Vector3(...a),PI=Math.PI;
const mat=(c,r=0.5,m=0,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
const carga=(f,color=true)=>new Promise((ok,mal)=>new THREE.TextureLoader().load(new URL('../assets/'+f,import.meta.url).href,t=>{t.anisotropy=16;if(color)t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;ok(t);},undefined,mal));
/* ---------- cajas: la cara de enfrente sale de las fotos, ya limpia (cajas.py) ---------- */
async function loc(cual){const v=cual==='verde',alto=v?1.0:1.30,ancho=v?1.0/1.44:1.30/2.13,hondo=v?0.30:0.30;const t=await carga(v?'caja_verde.png':'caja_blanca.png');const g=new RoundedBoxGeometry(ancho,alto,hondo,3,0.006);
  const f=mat(0xffffff,v?0.34:0.55,0,{map:t,clearcoat:v?0.9:0.35,clearcoatRoughness:v?0.10:0.22});
  if(!v){const n=await carga('caja_blanca_negro.png',false);f.onBeforeCompile=q=>{q.uniforms.ne={value:n};q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D ne;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nfloat nk=texture2D(ne,vMapUv).r;material.clearcoat=mix(material.clearcoat,1.,nk);material.clearcoatRoughness=mix(material.clearcoatRoughness,.05,nk);');};}
  const L=v?[mat(0x54281f,0.36,0,{clearcoat:0.9,clearcoatRoughness:0.10}),mat(0xb4d884,0.36,0,{clearcoat:0.9,clearcoatRoughness:0.10})]:[mat(0x0c0c0d,0.25,0,{clearcoat:1,clearcoatRoughness:0.06}),mat(0xe9e8e4,0.6)];
  const m=new THREE.Mesh(g,[L[0],v?L[1]:L[0],v?L[1]:L[1],L[0],f,v?L[1]:L[1]]);m.position.y=alto/2;m.castShadow=m.receiveShadow=true;const root=new THREE.Group(),c=new THREE.Group();root.add(c);c.add(m);
  return {root,caja:c,alto,ancho,hondo,quien:cual,acento:[f,...L],aplicar({pos=[0,0,0],yaw=0,rol=0,cabeceo=0,esc=1}){c.scale.setScalar(esc);c.position.set(...pos);c.rotation.set(cabeceo,yaw,rol,'YXZ');}};}
/* ---------- carrito blanco ---------- */
function ochenta(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),C=S/2;x.fillStyle='#fff';x.beginPath();x.arc(C,C,C-4,0,7);x.fill();x.lineWidth=20;x.strokeStyle='#141416';x.beginPath();x.arc(C,C,C-16,0,7);x.stroke();x.fillStyle='#141416';x.font='900 300px Marca, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('80',C,C+18);const t=new THREE.CanvasTexture(c);t.anisotropy=16;t.colorSpace=THREE.SRGBColorSpace;return t;}
export async function crearCarrito(){const b=await (await fetch(new URL('../assets/carrito.bin',import.meta.url))).arrayBuffer(),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,0,4096)));
  const geo=(n)=>{const m=I[n],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b,4096+m.pos,m.n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(b,4096+m.nor,m.n*3),3,true));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b,4096+m.idx,m.t),1));return g;};
  const root=new THREE.Group(),caja=new THREE.Group();root.add(caja);
  const M={blanco:mat(0xf1f0ec,0.34,0,{clearcoat:1,clearcoatRoughness:0.06}),vidrio:mat(0x0b0a09,0.04,0,{clearcoat:1,clearcoatRoughness:0.02}),negro:mat(0x111113,0.45,0,{clearcoat:0.3}),faro:mat(0xe8eef2,0.08,0.1,{clearcoat:1,emissive:0xffffff,emissiveIntensity:0}),cala:mat(0x8a1510,0.25,0,{clearcoat:1,emissive:0xff2a12,emissiveIntensity:0}),hule:mat(0x0d0d0e,0.75),aro:mat(0xf2f2ef,0.4),rin:mat(0x17171a,0.35,0.6,{clearcoat:0.8}),hoyo:new THREE.MeshStandardMaterial({color:0x020203,roughness:1})};
  /* pintura: cuadrícula negra, franjas de tres colores y el 80 en el capó y en las puertas */
  const oc=ochenta();M.blanco.onBeforeCompile=q=>{q.uniforms.oc={value:oc};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL,vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vNo=normal;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vL,vNo;uniform sampler2D oc;float ra(float p,float paso,float g){float f=abs(fract(p/paso-.5)-.5)*paso;float w=fwidth(p);return 1.-smoothstep(g,g+w*1.3,f);}
      float fr(float v,float a,float b){float w=fwidth(v)*.8+1e-5;return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}`)
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 no=normalize(vNo);float a_=abs(vL.x);vec3 co=diffuseColor.rgb,az=vec3(.10,.42,.70),na=vec3(.020,.045,.16),ro=vec3(.72,.055,.035),ne=vec3(.012);
      if(no.y>.55&&vL.y>.36){float zo=step(.34,vL.z)*step(vL.z,.965)+step(vL.y,.80)*step(.60,vL.y)*step(vL.z,-.04)*step(-.44,vL.z);float g=max(ra(vL.x,.0300,.0011),ra(vL.z,.0300,.0011))*step(a_,.335);co=mix(co,ne,g*zo*.85);
        if(vL.z>.34){float u=vL.x*.86-(vL.z-.34)*.28;co=mix(co,az,fr(u,.055,.100)*step(.42,vL.z));co=mix(co,na,fr(u,.106,.150)*step(.42,vL.z));co=mix(co,ro,fr(u,.156,.200)*step(.42,vL.z));
          vec2 q=(vL.xz-vec2(-.135,.770))/.205;q.y=-q.y;if(max(abs(q.x),abs(q.y))<.5){vec4 k=texture2D(oc,q*vec2(1.,1.)+.5);co=mix(co,k.rgb,smoothstep(.4,.6,k.a));}}}
      if(abs(no.x)>.45&&vL.y<.47&&vL.y>.12){float g=max(ra(vL.y,.0300,.0010),ra(vL.z,.0300,.0010))*step(-.32,vL.z)*step(vL.z,.33);co=mix(co,ne,g*.7);float u=vL.y+(vL.z)*.10;float en=step(vL.z,.335)*step(-.33-(.42-vL.y)*.9,vL.z);co=mix(co,az,fr(u,.372,.408)*en);co=mix(co,na,fr(u,.336,.368)*en);co=mix(co,ro,fr(u,.304,.332)*en);
        vec2 q=vec2(-sign(vL.x)*(vL.z-.150),vL.y-.285)/.215;if(max(abs(q.x),abs(q.y))<.5){vec4 k=texture2D(oc,q+.5);co=mix(co,k.rgb,smoothstep(.4,.6,k.a));}
        float pu=min(abs(vL.z-.345+(vL.y-.3)*.05),abs(vL.z+.235-(vL.y-.3)*.10));co=mix(co,ne,(1.-smoothstep(.0012,.0034,pu))*.8);}
      if(no.y>.55&&vL.z>.30&&vL.z<1.){float b_=lerp_(.336,.300,smoothstep(.4,1.,vL.z));co=mix(co,ne,(1.-smoothstep(.0012,.0032,abs(a_-b_)))*.7*step(vL.z,.985));}
      diffuseColor.rgb=co;`).replace('float fr(float v','float lerp_(float a,float b,float k){return a+(b-a)*k;}\n      float fr(float v');};
  const pon=(n,m,p=caja)=>{const o=new THREE.Mesh(geo(n),m);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  const O={casco:pon('casco',M.blanco),techo:pon('techo',M.blanco),vidrio:pon('vidrio',M.vidrio),aleron:pon('aleron',M.blanco),negro:pon('negro',M.negro),espejo:pon('espejo',M.blanco),faro:pon('faro',M.faro),cala:pon('cala',M.cala)};
  for(const [ax,ay,az,px,py,pz] of [[0.60,0.20,1.70,0,0.215,-0.02]]){const h=new THREE.Mesh(new THREE.BoxGeometry(ax,ay,az),M.hoyo);h.position.set(px,py,pz);caja.add(h);}
  const R=RU.r,ll=(an)=>{const p=[[0.118,-an*0.5],[0.130,-an*0.55],[R-0.012,-an*0.52],[R,-an*0.40],[R,an*0.40],[R-0.012,an*0.52],[0.150,an*0.555],[0.130,an*0.55],[0.118,an*0.5]].map(q=>new THREE.Vector2(...q));const g=new THREE.LatheGeometry(p,80);g.rotateZ(-PI/2);return g;};const gR=geo('rin'),ruedas=[];
  for(const [z,x,an] of [[RU.del,RU.xd,0.130],[RU.tras,RU.xt,0.150]])for(const s of [1,-1]){const eje=new THREE.Group();eje.position.set(s*(x-0.022),RU.y,z);root.add(eje);const gira=new THREE.Group();eje.add(gira);const t=new THREE.Mesh(ll(an),M.hule);t.castShadow=t.receiveShadow=true;gira.add(t);
    const r=new THREE.Mesh(gR,M.rin);r.position.x=s*(an*0.5-0.034);if(s<0)r.rotation.y=PI;gira.add(r);const ar=new THREE.Mesh(new THREE.TorusGeometry(0.1215,0.0058,16,80).rotateY(PI/2),M.aro);ar.position.x=s*(an*0.5+0.004);gira.add(ar);
    const ta=new THREE.Mesh(new THREE.CylinderGeometry(0.119,0.119,0.004,48).rotateZ(PI/2),M.hoyo);ta.position.x=s*(an*0.5-0.060);eje.add(ta);ruedas.push({eje,gira,s,z});}
  return {root,caja,O,M,quien:'carrito',acento:[M.blanco,M.cala],ruedas,aplicar({pos=[0,0,0],yaw=0,giro=0,esc=1,cabeceo=0,rol=0,alto=0}){root.position.set(...pos);root.rotation.set(0,yaw,0);root.scale.setScalar(esc);caja.position.y=alto;caja.rotation.set(cabeceo,0,rol);for(const q of ruedas)q.gira.rotation.x=giro;}};}
/* el carro negro del otro edit, sin la placa de Chepe */
async function carro(){const c=await crearCarro(),fuera=[];c.root.traverse(o=>{if(o.isMesh&&o.geometry===c.O.placa.geometry)fuera.push(o);});for(const o of fuera)o.removeFromParent();return c;}
async function celular(){const c=crearCelular({tam:5.2});c.quien='celular';const g=new THREE.Group();g.add(c.root);return {root:g,cel:c,quien:'celular',acento:[],anclas:()=>({pantalla:c.esquinas()}),aplicar({pos=[0,0.62,0],yaw=0,rol=0,cabeceo=0}){g.position.set(...pos);g.rotation.set(cabeceo,yaw,rol,'YXZ');}};}
export const crearCosas={verde:()=>loc('verde'),blanca:()=>loc('blanca'),carrito:crearCarrito,carro,celular};
