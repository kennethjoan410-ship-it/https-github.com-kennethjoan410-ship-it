/* Tavo, el aprendiz: 18 años, colocho despeinado con gafas de taller, overol mostaza con un tirante suelto,
   playera de rayas, manchita de grasa en el cachete y una ventanita entre los dientes.
   Se registra solo en OTROS y FICHA, así que basta con crearPersonaje('tavo'). */
import * as THREE from 'three';
import {cl,lerp,ss,gauss,smin,smax,elipsoide,esfera,capsula,ruido,azar} from './sdf.js';
import {OTROS,pinta,cadena,linea,peloTierno,sobre,suav} from './tierno.js';
import {FICHA,Hoja,Costura,pieza,V3,PI} from './cuerpo.js';
import {cinta,bordeH,manga,arrugas,parcheNombre,tenisLupe} from './ropa.js';
import {tela,base,lin} from './materiales.js';
const TAU=PI*2,uF=(u)=>u*TAU,BA=(a,n)=>new THREE.BufferAttribute(a,n);

/* ---------- medidas del cuerpo: delgado y un poco más alto que Lupe ---------- */
const tabla=(T)=>(v)=>{for(let i=1;i<T.length;i++)if(v<=T[i][0]){const u=(v-T[i-1][0])/(T[i][0]-T[i-1][0]);const p0=T[Math.max(i-2,0)],p1=T[i-1],p2=T[i],p3=T[Math.min(i+1,T.length-1)],h=p2[0]-p1[0],m1=(p2[1]-p0[1])/Math.max(p2[0]-p0[0],1e-6)*h,m2=(p3[1]-p1[1])/Math.max(p3[0]-p1[0],1e-6)*h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*p1[1]+(u3-2*u2+u)*m1+(3*u2-2*u3)*p2[1]+(u3-u2)*m2;}return T[T.length-1][1];};
FICHA.tavo={y0:0.330,y1:0.772,hombro:[0.121,0.672,-0.006],cadera:[0.064,0.402,0],pie:0.090,brazo:[0.150,0.142],pierna:[0.176,0.162],tobillo:0.068,cuello:[0,0.772,-0.008],cabeza:[0,0.156,0.030],rCuello:0.047,
  alto:tabla([[0,0.330],[0.06,0.346],[0.14,0.384],[0.20,0.412],[0.34,0.478],[0.50,0.552],[0.66,0.624],[0.80,0.684],[0.88,0.717],[0.94,0.744],[1,0.772]]),
  ancho:tabla([[0,0.046],[0.06,0.090],[0.14,0.118],[0.20,0.130],[0.34,0.133],[0.50,0.136],[0.66,0.139],[0.80,0.130],[0.88,0.105],[0.94,0.076],[1,0.053]]),
  frente:tabla([[0,0.040],[0.06,0.074],[0.14,0.094],[0.20,0.106],[0.34,0.114],[0.50,0.111],[0.66,0.107],[0.80,0.095],[0.88,0.080],[0.94,0.064],[1,0.049]]),
  atras:tabla([[0,0.046],[0.06,0.094],[0.14,0.108],[0.20,0.108],[0.34,0.098],[0.50,0.096],[0.66,0.097],[0.80,0.091],[0.88,0.079],[0.94,0.064],[1,0.049]]),cuad:2.3,mano:{gordo:0.92,tam:0.98}};

/* ---------- cabeza ---------- */
const D={piel:{piel:lin('#b0764f'),rojo:lin('#d8604f'),osc:lin('#845338'),nariz:lin('#c46a50'),claro:lin('#c58e68')},
  craneo(x,y,z){let d=elipsoide(x,y,z,0,0.020,-0.006,0.194,0.183,0.184);d=smin(d,esfera(suav(x),y,z,0.080,-0.058,0.054,0.091),0.11);return smin(d,elipsoide(x,y,z,0,-0.120,0.051,0.080,0.054,0.081),0.09);},
  nariz:(a,y,z)=>elipsoide(a,y,z,0,-0.0350,0.1865,0.0200,0.0168,0.0165),kn:0.011,nk:[0,-0.035,0.198,0.029,0.60],
  oreja:[0.2060,-0.012,-0.006,1.16,0.82],ojo:{x:0.0765,y:0.0000,W:0.0296,H:0.0405},boca:{y:-0.0870,W:0.0330},rubor:[0.1230,-0.0560,0.0345,0.0245,0.50],
  ceja:{x:0.0765,y:0.0665,largo:0.036,r:0.0088,arco:0.0070,color:lin('#1d120d')}};
/* manchita de grasa: dos dedazos en el cachete izquierdo */
const MANCHA=`{float gx=0.;for(int i=0;i<3;i++){vec2 c=i==0?vec2(.1190,-.0290):i==1?vec2(.1275,-.0440):vec2(.0990,-.0175);vec2 r=i==0?vec2(.0235,.0062):i==1?vec2(.0185,.0054):vec2(.0090,.0040);vec2 s=vRest.xy-c;s=vec2(.90*s.x+.43*s.y,-.43*s.x+.90*s.y);float nn=rr(vRest*95.)*.55+rr(vRest*260.)*.45;gx=max(gx,1.-smoothstep(.50,1.08,length(s/r)+.75*(nn-.5)));}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.040,.036,.040),gx*.72);}`;

/* ---------- pelo: colochos de caracol, cada uno con su vuelta ---------- */
const HAC=[0.10,0.24,0.02];
const gafaEn=(cr,s)=>{const p=sobre(cr,s*20.5,46,0.040),n=V3().copy(p).sub(V3(0,-0.010,-0.02)).normalize();n.lerp(V3(s*0.10,0.34,1).normalize(),0.55).normalize();return {p,n};};
function pelo(D,cr){
  const g=new THREE.Group(),mat=peloTierno({luz:[0.62,0.44,0.36],rugoso:0.44,fuerza:0.42,aoDir:0.85}),osc=lin('#0f0908'),cla=lin('#43291f');
  const yl=linea([[0,0.120],[0.45,0.112],[0.80,0.086],[1.10,0.044],[1.36,0.028],[1.60,0.026],[1.85,-0.004],[2.3,-0.072],[2.8,-0.104],[3.2,-0.110]]);
  const banda=(p)=>{/* 0..1: qué tan cerca está de la cinta de las gafas */const a=Math.atan2(Math.abs(p.x),p.z),yb=lerp(0.168,0.060,ss(0.2,2.7,a));return Math.exp(-Math.pow((p.y-yb)/0.026,2));};
  const GAF=[1,-1].map(s=>gafaEn(cr,s));const C=[];const mete=(az,el,h,r,giro,libre)=>{if(!libre)for(const q of GAF){const w=V3().subVectors(sobre(cr,az,el,h),q.p),k=w.dot(q.n);const la=Math.sqrt(Math.max(w.lengthSq()-k*k,0));if(la<0.052+r&&k>-0.075){r=la-0.050;if(r<0.019)return;}}const p=sobre(cr,az,el,h),n=V3().copy(p).sub(V3(0,0.018,-0.004)).normalize(),u=V3(0,1,0).addScaledVector(n,-n.y);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();const v=V3().crossVectors(n,u);C.push({p,n,u,v,r,giro,f:azar(C.length*3.1+1)*TAU});};
  /* capa pegada a la cabeza */
  for(let i=0;i<96;i++){const y=1-(i+0.5)/96*1.62,a=i*2.399963,r=Math.sqrt(Math.max(1-y*y,0)),dx=r*Math.sin(a),dz=r*Math.cos(a),az=Math.atan2(dx,dz)*180/PI,el=Math.asin(y)*180/PI;const p=sobre(cr,az,el,0.010),yy=yl(p.x,p.z);if(p.y<yy+0.006)continue;const b=banda(p),alto=ss(0.02,0.20,p.y);mete(az,el,lerp(lerp(0.014,0.034,alto),0.006,b)+0.008*(azar(i*5.3)-0.5),lerp(lerp(0.031,0.043,alto),0.027,b)+0.005*(azar(i*2.7)-0.5),i%2?1:-1);}
  /* segunda capa: volumen arriba, despeinado */
  for(let i=0;i<34;i++){const y=1-(i+0.5)/34*0.78,a=i*2.399963+0.7,r=Math.sqrt(Math.max(1-y*y,0)),az=Math.atan2(r*Math.sin(a),r*Math.cos(a))*180/PI,el=Math.asin(y)*180/PI;const p=sobre(cr,az,el,0.03);if(banda(p)>0.18||(p.z>0.10&&p.y<0.19))continue;mete(az+9*(azar(i*1.9)-0.5),el,lerp(0.036,0.056,ss(0.12,0.21,p.y))+0.016*azar(i*7.7),0.035+0.008*azar(i*4.1),i%2?1:-1);}
  /* los que se salen al frente, abajo de las gafas */
  for(const [az,el,h,r,s] of [[-33,28,0.012,0.0265,1],[-17,30,0.013,0.0285,-1],[-1,29,0.013,0.0270,1],[15,31,0.013,0.0280,-1],[31,28,0.012,0.0270,1],[46,24,0.013,0.0265,-1],[-48,23,0.013,0.0255,-1]])mete(az,el,h,r,s,1);
  const casco=(x,y,z)=>{const b=cr(x,y,z);if(b>0.05)return b-0.02;return smax(b-0.012,(yl(x,z)+0.004-y)*0.9,0.016);};
  const rizo=(x,y,z)=>{let d=9,k=null,m=9,m2=9;for(const c of C){const dx=x-c.p.x,dy=y-c.p.y,dz=z-c.p.z,q=dx*dx+dy*dy+dz*dz,l=c.r+0.05;if(q>l*l)continue;const e=Math.sqrt(q)-c.r;d=smin(d,e,0.007);if(e<m){m2=m;m=e;k=c;}else if(e<m2)m2=e;}
    if(k&&d<0.02){/* la vuelta se mide sobre la bolita (arco), así no se rompe en la orilla */const c=k,dx=x-c.p.x,dy=y-c.p.y,dz=z-c.p.z,l=Math.hypot(dx,dy,dz)||1e-6,a=dx*c.u.x+dy*c.u.y+dz*c.u.z,b=dx*c.v.x+dy*c.v.y+dz*c.v.z,h=dx*c.n.x+dy*c.n.y+dz*c.n.z,an=Math.acos(cl(h/l,-1,1)),r=an*c.r,t=Math.atan2(b,a);
      d+=0.0060*Math.pow(0.5+0.5*Math.cos(c.giro*t-r*TAU/(c.r*0.47)+c.f),2.2)*ss(0.001,0.009,r)*ss(1.55,1.05,an)*ss(0.0005,0.012,m2-m);}
    return d;};
  const f=(x,y,z)=>{const a=casco(x,y,z);if(a>0.14)return a-0.09;return smin(a,rizo(x,y,z),0.008);};
  const todo=(x,y,z)=>Math.min(f(x,y,z),cr(x,y,z));
  g.add(pinta(f,[-0.292,-0.150,-0.286],[0.292,0.330,0.262],0.0046,mat,(c,x,y,z,q,a)=>{const k=cl(0.10+0.62*ss(0.35,0.98,a)*ss(-0.5,0.8,q[1])+0.12*ss(0.1,0.3,y));for(let i=0;i<3;i++)c[i]=lerp(osc[i],cla[i],k);},{junto:todo,poda:cr,alc:0.030,fz:1.25}));
  /* tres resortitos rebeldes que rebotan solos */
  const RE=[];for(const [x,y,z,ax,az,L,r] of [[0.030,0.262,-0.060,-0.15,-0.25,0.105,0.0165],[-0.085,0.245,-0.050,-0.25,0.55,0.090,0.0150],[0.128,0.215,-0.070,-0.35,-0.75,0.082,0.0145]]){const P=[];for(let i=0;i<=54;i++){const u=i/54,a=u*TAU*3.1,k=r*(0.55+0.45*ss(0,0.25,u))*(1-0.45*u);P.push(V3(Math.cos(a)*k,u*L,Math.sin(a)*k));}
    const c=new THREE.CatmullRomCurve3(P),n=180,m=9,q=V3(),t=V3(),b=V3(),w=V3(),G=new THREE.BufferGeometry(),X=[],N=[],R=[],Co=[],I=[],A=[];for(let i=0;i<=n;i++){const u=i/n;c.getPointAt(u,q);c.getTangentAt(u,t);b.set(q.x,0,q.z).normalize();b.addScaledVector(t,-b.dot(t)).normalize();w.crossVectors(t,b);const rr=0.0088*(1-0.35*u)*Math.sqrt(Math.max(1-Math.pow(ss(0.94,1,u),2)*0.98,0));for(let j=0;j<m;j++){const f2=j/m*TAU,cx=Math.cos(f2),sx=Math.sin(f2),nx=b.x*cx+w.x*sx,ny=b.y*cx+w.y*sx,nz=b.z*cx+w.z*sx;X.push(q.x+nx*rr,q.y+ny*rr,q.z+nz*rr);N.push(nx,ny,nz);R.push(u,f2*0.01,0);const kk=0.25+0.45*cl(ny+0.3);Co.push(...[0,1,2].map(e=>lerp(osc[e],cla[e],cl(kk))));A.push(lerp(0.5,1,ss(0,0.2,u)));}if(i<n)for(let j=0;j<m;j++){const p0=i*m+j,p1=i*m+(j+1)%m;I.push(p0,p1,p0+m,p1,p1+m,p0+m);}}
    G.setAttribute('position',new THREE.Float32BufferAttribute(X,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('aRest',new THREE.Float32BufferAttribute(R,3));G.setAttribute('color',new THREE.Float32BufferAttribute(Co,3));G.setAttribute('aAO',new THREE.Float32BufferAttribute(A,1));G.setIndex(I);const me=new THREE.Mesh(G,mat);me.castShadow=me.receiveShadow=true;const pv=new THREE.Group();pv.position.set(x,y,z);pv.rotation.set(ax,0,az);pv.userData.b=[ax,az];pv.add(me);g.add(pv);RE.push(pv);}
  gafas(g,cr);lapiz(g);
  return {g,mat,todo,casco,tono:[0,1,2].map(i=>lerp(osc[i],cla[i],0.10)),cola(ax,az){RE.forEach((p,i)=>{const k=1.5+0.35*i;p.rotation.x=p.userData.b[0]+ax*k;p.rotation.z=p.userData.b[1]+az*k;});}};}

/* ---------- gafas de taller sobre el pelo ---------- */
function gafas(g,cr){
  const cuero=tela({color:0x7a4a2a,tipo:'liso',rugoso:0.55,sheen:0.1}),laton=new THREE.MeshStandardMaterial({color:0xe0a53a,metalness:1,roughness:0.26}),hule=new THREE.MeshStandardMaterial({color:0x2a2320,roughness:0.7}),acero=new THREE.MeshStandardMaterial({color:0xc9ced4,metalness:1,roughness:0.3});
  /* cinta: anillo inclinado que aprieta los colochos */
  const cam=(a,o)=>{const el=lerp(44,8,ss(0.25,2.75,Math.abs(a)));o.copy(sobre(cr,a*180/PI,el,lerp(0.030,0.026,ss(0.5,1.5,Math.abs(a)))));return o;};const N=96,P=[],T=V3(),n=V3(),b=V3();for(let i=0;i<=N;i++)P.push(cam(-PI+TAU*i/N,V3()));
  const M=P.map((p,i)=>{const t=V3().subVectors(P[(i+1)%N],P[(i+N-1)%N]).normalize(),nn=V3().copy(p).sub(V3(0,0.018,-0.004)).normalize();nn.addScaledVector(t,-nn.dot(t)).normalize();return [p,V3().crossVectors(t,nn),nn];});
  const H=new Hoja({nu:20,nv:N+1,cierra:true,mat:cuero,inv:false,rest:(u,v,o)=>{o[0]=u*0.05;o[1]=v*1.2;o[2]=0;},ao:(u)=>lerp(0.55,1,ss(-0.6,0.3,Math.sin(u*TAU)))});H.poner((u,v,o)=>{const [p,bb,nn]=M[Math.round(v*N)],a=u*TAU,c=Math.cos(a),s=Math.sin(a);o.copy(p).addScaledVector(bb,Math.sign(c)*Math.pow(Math.abs(c),0.5)*0.0145).addScaledVector(nn,Math.sign(s)*Math.pow(Math.abs(s),0.7)*0.0052);});H.g.boundingSphere=new THREE.Sphere(V3(),1);g.add(H.m);
  /* dos copas con su aro y su vidrio */
  const mL=new THREE.MeshPhysicalMaterial({color:0x2f8f9c,roughness:0.10,metalness:0,clearcoat:1,clearcoatRoughness:0.05,envMapIntensity:0.7});mL.onBeforeCompile=(s)=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.xy/.0385;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;').replace('#include <color_fragment>','#include <color_fragment>\n{float r=length(vL);diffuseColor.rgb=mix(vec3(.10,.42,.50),vec3(.015,.075,.13),smoothstep(-.6,.9,vL.y*.7+r*.5));}').replace('#include <opaque_fragment>','{float a=vL.x*.72+vL.y*.70,aa=fwidth(a)+.01;float f1=smoothstep(.12-aa,.12+aa,a)*(1.-smoothstep(.34-aa,.34+aa,a)),f2=smoothstep(.44-aa,.44+aa,a)*(1.-smoothstep(.53-aa,.53+aa,a));float r=1.-smoothstep(.80-aa,.80+aa,length(vL));outgoingLight=mix(outgoingLight,vec3(.85,1.,1.05),max(f1,f2)*r*.55);}\n#include <opaque_fragment>');};
  const cop=[];for(const s of [1,-1]){const q=new THREE.Group(),{p,n:nn}=gafaEn(cr,s);q.position.copy(p);q.lookAt(p.clone().add(nn));
    const pf=[[0.030,-0.022],[0.0425,-0.020],[0.0465,-0.004],[0.0480,0.010],[0.0470,0.014],[0.040,0.0145]].map(a=>new THREE.Vector2(...a)),A=(ge,m,z=0)=>{const e=new THREE.Mesh(ge,m);e.position.z=z;e.castShadow=e.receiveShadow=true;q.add(e);return e;};const co=new THREE.LatheGeometry(pf,44);co.rotateX(PI/2);A(co,hule);A(new THREE.TorusGeometry(0.0432,0.0062,14,52),laton,0.0165);A(new THREE.TorusGeometry(0.0478,0.0030,10,52),laton,0.0050);
    const le=new THREE.SphereGeometry(0.0980,40,12,0,TAU,0,0.405);le.rotateX(PI/2);const l=A(le,mL,0.0190-0.0898);l.castShadow=false;for(let i=0;i<6;i++){const a=i/6*TAU+0.3,t=new THREE.Mesh(new THREE.SphereGeometry(0.0024,10,8),acero);t.position.set(Math.cos(a)*0.0432,Math.sin(a)*0.0432,0.0222);q.add(t);}
    g.add(q);cop.push(q);}
  const a=cop[0].position,c=cop[1].position,m=V3().addVectors(a,c).multiplyScalar(0.5);const pu=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.026,m.y,m.z+0.004),V3(0.010,m.y+0.004,m.z+0.015),V3(-0.010,m.y+0.004,m.z+0.015),V3(-0.026,m.y,m.z+0.004)]),16,0.0062,10),laton);pu.castShadow=true;g.add(pu);
  /* hebilla a un lado */
  {const [p,bb,nn]=M[Math.round(N*0.80)],t=V3().crossVectors(nn,bb),h=new THREE.Group();h.matrixAutoUpdate=false;h.matrix.makeBasis(t,bb,nn);h.matrix.setPosition(p.clone().addScaledVector(nn,0.0062));const R=(x,y,w,hh)=>{const e=new THREE.Mesh(new THREE.CapsuleGeometry(0.0024,Math.max(w,hh),4,10),laton);if(w>hh)e.rotation.z=PI/2;e.position.set(x,y,0);e.castShadow=true;h.add(e);};R(0.013,0,0,0.032);R(-0.013,0,0,0.032);R(0,0.017,0.026,0);R(0,-0.017,0.026,0);R(0,0,0,0.032);g.add(h);}}

/* ---------- lápiz detrás de la oreja derecha ---------- */
function lapiz(g){const l=new THREE.Group(),A=(ge,c,z,o={})=>{const m=new THREE.Mesh(ge,new THREE.MeshPhysicalMaterial({color:c,roughness:0.45,clearcoat:0.3,...o}));m.rotation.x=PI/2;m.position.z=z;m.castShadow=m.receiveShadow=true;l.add(m);};
  A(new THREE.CylinderGeometry(0.0072,0.0072,0.105,6),0x2fae62,0,{flatShading:true});A(new THREE.CylinderGeometry(0.0022,0.0072,0.018,18),0xe9c591,0.0615,{clearcoat:0});A(new THREE.ConeGeometry(0.0023,0.0065,14),0x2a2523,0.0735);A(new THREE.CylinderGeometry(0.0076,0.0076,0.012,20),0xc9ced4,-0.0585,{metalness:1,roughness:0.3});A(new THREE.CapsuleGeometry(0.0068,0.006,4,14),0xf07a86,-0.0680);
  l.position.set(-0.2130,0.0330,0.022);l.rotation.set(-0.20,0.10,0);g.add(l);}

/* ---------- ropa ---------- */
const rayas=(c1,c2,k)=>{const b=new THREE.Color(c2),a=new THREE.Color(c1),m=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.88,metalness:0,sheen:0.4,sheenRoughness:0.6,sheenColor:new THREE.Color(1,1,1).lerp(a,0.4),specularIntensity:0.3});const v=(c)=>`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
  return base(m,{envoltura:[0.26,0.26,0.26],aoDir:0.45,color:`{float q=abs(fract(vRest.y*${k.toFixed(2)})-.5)*2.,w=fwidth(q)+.02;diffuseColor.rgb*=mix(${v(a)},${v(b)},smoothstep(.52-w,.52+w,q));float t=rr(vRest*760.)*.5+rr(vRest*130.)*.5;diffuseColor.rgb*=.93+.13*t;}`,normal:`normal=bultos(-vViewPosition,normal,(rr(vRest*620.)-.5)*.00022+(rr(vRest*44.)-.5)*.0016);`});};
export function ropaTavo(T,F,mPiel){
  const L=[],pon=[];const hoja=(o,fn)=>{const h=new Hoja(o);L.push(h.m);pon.push((e)=>h.poner(fn.length===1?fn(e):fn));return h;};
  const mCam=rayas(0xfff4e2,0x1f9aa0,17.5),mCu=tela({color:0x1f9aa0,tipo:'algodon',sheen:0.35}),mOv=tela({color:0xe3a01c,tipo:'algodon',sheen:0.22,rugoso:0.92}),mOv2=tela({color:0xc98612,tipo:'algodon',sheen:0.22,rugoso:0.92}),laton=new THREE.MeshStandardMaterial({color:0xe6b65a,metalness:1,roughness:0.28}),acero=new THREE.MeshStandardMaterial({color:0xc9ced4,metalness:1,roughness:0.3});
  const plg=(f,v)=>{const c=Math.abs(Math.sin(f));return 0.0030*Math.sin(f*5+v*11)*gauss((v-0.20)**2,0.12)+0.0034*Math.sin(v*58+c*3.2)*gauss((v-0.46)**2,0.11)*(0.35+0.65*c)+0.0024*ruido(f*2.2+11,v*13,2.5);};
  const rst=(v0,v1)=>(u,v,o)=>{const f=uF(u),k=lerp(v0,v1,v);o[0]=Math.sin(f)*0.14;o[1]=F.alto(k);o[2]=Math.cos(f)*0.12;};
  /* playera de rayas y su cuello redondo */
  hoja({nu:110,nv:28,cierra:true,mat:mCam,rest:rst(0.38,1),ao:(u,v)=>{const k=lerp(0.38,1,v);return lerp(1,0.62,ss(0.93,1,k))*lerp(0.8,1,ss(0.38,0.50,k));}},(u,v,o)=>{const k=lerp(0.38,0.965,v),f=uF(u);T.crudo(f,k,0.0015+0.0030*Math.sin(k*44+Math.sin(f)*4)*gauss((k-0.66)**2,0.15)*Math.abs(Math.sin(f)),o,plg);});
  hoja({nu:90,nv:10,cierra:true,mat:mCu,rest:(u,v,o)=>{o[0]=u*0.4;o[1]=v*0.03;o[2]=3;},ao:(u,v)=>lerp(1,0.55,ss(0.6,1,v))},(u,v,o)=>{const f=uF(u),w=v*2-1,c=Math.max(0,Math.cos(f));T.crudo(f,lerp(0.918,0.972,v)-0.030*c*c,0.0020+0.0058*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(w),4))),o,null);});
  /* pantalón y pretina */
  hoja({nu:84,nv:26,cierra:true,mat:mOv,rest:rst(0,0.50),ao:(u,v)=>lerp(0.62,1,ss(0,0.30,v))},(u,v,o)=>{const f=uF(u),k=lerp(0,0.505,Math.min(v/0.94,1)),e=v>0.94?(v-0.94)/0.06:0;T.crudo(f,k,0.0095*(1-e*0.9)+0.0018*ss(0.80,0.86,v)*(1-e),o,plg);});
  hoja({nu:84,nv:7,cierra:true,mat:mOv2,rest:rst(0.445,0.50),ao:()=>0.95},(u,v,o)=>{const f=uF(u),w=v*2-1;T.crudo(f,lerp(0.448,0.508,v),0.0106+0.0028*(1-Math.pow(Math.abs(w),5)),o,plg);});
  /* pechera: la esquina derecha se dobla porque ese tirante anda suelto */
  const fm=(b)=>lerp(1.58,0.74,ss(0,0.46,b))-0.05*ss(0.5,1,b),vb=(b)=>lerp(0.485,0.825,b),hP=0.0090,cae=(a,b)=>ss(0.50,1.0,b)*ss(0.05,-0.95,a);
  const pech=(a,b,h,o)=>{const e=bordeH(a,b*2-1,0.05,0.045),k=cae(a,b);T.piel(a*fm(b)*(1-0.05*k),vb(b)-0.012*a*a*ss(0.6,1,b)-0.052*k*k,h*e+0.0005+0.030*k*k,o,plg);};
  hoja({nu:41,nv:30,mat:mOv,rest:(u,v,o)=>{o[0]=(u*2-1)*0.13;o[1]=0.52+v*0.19;o[2]=0.16;},ao:()=>0.97},(u,v,o)=>pech(u*2-1,v,hP+0.002,o));
  hoja({nu:41,nv:30,mat:mOv2,inv:true,rest:(u,v,o)=>{o[0]=(u*2-1)*0.13;o[1]=0.52+v*0.19;o[2]=0.10;},ao:()=>0.7},(u,v,o)=>pech(u*2-1,v,hP-0.0015,o));
  const fb=(b)=>lerp(1.50,0.40,ss(0,0.75,b)),vt=(b)=>lerp(0.485,0.72,b);
  hoja({nu:33,nv:22,mat:mOv,rest:(u,v,o)=>{o[0]=(u*2-1)*0.12;o[1]=0.52+v*0.14;o[2]=-0.13;},ao:()=>0.97},(u,v,o)=>{const a=u*2-1,e=bordeH(a,v*2-1,0.05,0.06);T.piel(PI+a*fb(v),vt(v),(hP+0.001)*e+0.0005,o,plg);});
  /* tirante izquierdo, abrochado */
  const cat=(K)=>(x)=>{let i=1;while(i<K.length-1&&x>K[i][0])i++;const p0=K[Math.max(i-2,0)],p1=K[i-1],p2=K[i],p3=K[Math.min(i+1,K.length-1)],t=cl((x-p1[0])/(p2[0]-p1[0])),cr=(a,b,c,d)=>0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return [1,2,3].map(j=>p0[j]===undefined?undefined:cr(p0[j],p1[j],p2[j],p3[j]));};
  {const K=cat([[0,PI-0.20,0.70],[0.22,PI-0.30,0.84],[0.40,PI-0.62,0.918],[0.54,PI/2+0.05,0.930],[0.68,0.92,0.912],[0.82,0.68,0.872],[1,0.590,0.782]]);hoja({nu:9,nv:46,mat:mOv2,rest:(u,v,o)=>{o[0]=u*0.030;o[1]=v*0.42;o[2]=1;},ao:()=>0.98,inv:true},cinta(T,(v)=>K(v),0.031,0.0088,0.0050,plg));}
  /* tirante derecho: cuelga de la espalda y se mece junto a la cadera */
  const col={x:0,z:0};{const o1=V3(),o2=V3(),t=V3(),n=V3(),s=V3(),Lc=0.265;const cen=(k,o)=>{const f=-(PI-0.55),q=Math.min(k/0.34,1);T.piel(lerp(f,-(PI/2+0.32),ss(0,1,q)),lerp(0.70,0.52,q),0.012+0.006*q,o,plg);if(k>0.34){const e=(k-0.34)/0.66;o.y-=e*Lc*0.66;o.x+=-0.020*Math.sin(e*2.6)+col.x*e*e*0.07;o.z+=-0.012*e+col.z*e*e*0.07;}return o;};
    hoja({nu:9,nv:40,mat:mOv2,rest:(u,v,o)=>{o[0]=u*0.030;o[1]=v*0.36;o[2]=-1;},ao:()=>0.95},(u,v,o)=>{const a=Math.min(v,0.985);cen(a,o1);cen(a+0.015,o2);t.subVectors(o2,o1).normalize();n.set(o1.x,0,o1.z).normalize();n.addScaledVector(t,-n.dot(t)).normalize();s.crossVectors(t,n);const w=u*2-1;o.copy(o1).addScaledVector(s,w*0.0155).addScaledVector(n,0.0048*(1-Math.pow(Math.abs(w),6)));});
    const G=new THREE.Group(),w1=new THREE.Mesh(new THREE.TorusGeometry(0.0135,0.0021,8,30),acero),w2=new THREE.Mesh(new THREE.CapsuleGeometry(0.0021,0.027,3,8),acero);w2.rotation.z=PI/2;w2.position.y=0.013;w1.scale.y=1.25;for(const m of [w1,w2]){m.castShadow=true;G.add(m);}G.matrixAutoUpdate=false;L.push(G);const m=new THREE.Matrix4(),x=V3(),up=V3();pon.push(()=>{cen(1,o1);cen(0.94,o2);up.subVectors(o2,o1).normalize();n.set(o1.x,0,o1.z).normalize();n.addScaledVector(up,-n.dot(up)).normalize();x.crossVectors(up,n);m.makeBasis(x,up,n);m.setPosition(o1.addScaledVector(up,-0.013));G.matrix.copy(m);});}
  const marco=(f,v,h,obj,a=null)=>{const p=V3(),n=V3(),up=V3(),x=V3(),m=new THREE.Matrix4();obj.matrixAutoUpdate=false;L.push(obj);pon.push(()=>{if(a){pech(a[0],a[1],h,p);pech(a[0]+0.06,a[1],h,x);pech(a[0],a[1]+0.03,h,up);x.sub(p).normalize();up.sub(p).normalize();n.crossVectors(x,up).normalize();up.crossVectors(n,x);p.addScaledVector(n,0.003);}else{T.piel(f,v,h,p,plg);T.normal(f,v,n);T.piel(f,v+0.01,h,up,plg);up.sub(p).normalize();x.crossVectors(up,n).normalize();up.crossVectors(n,x);}m.makeBasis(x,up,n);m.setPosition(p);obj.matrix.copy(m);});};
  const boton=()=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.CylinderGeometry(0.0088,0.0098,0.0042,28),laton),c=new THREE.Mesh(new THREE.SphereGeometry(0.0052,20,12,0,TAU,0,PI/2),laton);b.rotation.x=PI/2;b.position.z=0.004;c.rotation.x=PI/2;c.scale.y=0.5;c.position.z=0.006;for(const m of [b,c]){m.castShadow=m.receiveShadow=true;g.add(m);}return g;};
  {const g=boton(),pts=[[-0.013,0.034],[-0.013,0.014],[-0.0095,0.004],[-0.0105,-0.006],[0,-0.0145],[0.0105,-0.006],[0.0095,0.004],[0.013,0.014],[0.013,0.034]].map(p=>V3(p[0],p[1],0.0055)),w=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true,'catmullrom',0.25),70,0.0019,8,true),acero),w2=new THREE.Mesh(new THREE.CapsuleGeometry(0.0019,0.026,3,8),acero);w2.rotation.z=PI/2;w2.position.set(0,0.0225,0.006);for(const m of [w,w2]){m.castShadow=true;g.add(m);}marco(0.590,0.786,0.0130,g);}
  marco(0,0,hP+0.004,boton(),[-0.86,0.91]);
  /* bolsa grande con libreta y llave */
  const bol=(a,b,h,o)=>{const e=bordeH(a,b*2-1,0.07,0.07),esq=1-0.18*ss(0.75,1,Math.abs(a))*ss(0.30,0,b);T.piel(a*0.44*esq,lerp(0.545,0.672,b)+0.012*(1-b)*Math.abs(a)**3,hP+h*e+0.0008+0.006*b*(1-a*a)*(b<0.97?1:0.7),o,plg);};
  hoja({nu:27,nv:18,mat:mOv2,rest:(u,v,o)=>{o[0]=(u*2-1)*0.06;o[1]=0.1+v*0.08;o[2]=0.4;},ao:()=>0.98},(u,v,o)=>bol(u*2-1,v,0.0065,o));
  {const g=new THREE.Group(),A=(ge,c,x,y,z,o={})=>{const m=new THREE.Mesh(ge,new THREE.MeshPhysicalMaterial({color:c,roughness:0.6,...o}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};A(new THREE.BoxGeometry(0.046,0.052,0.0052),0xe0503c,0,0.006,0.002);A(new THREE.BoxGeometry(0.043,0.050,0.0040),0xfff6e4,0,0.0075,-0.0008);for(let i=0;i<6;i++){const t=A(new THREE.TorusGeometry(0.0034,0.0009,6,16),0xc9ced4,-0.019+i*0.0076,0.0330,0.0010,{metalness:1,roughness:0.3});t.rotation.y=PI/2;}g.rotation.z=0.07;const q=new THREE.Group();q.add(g);marco(0.135,0.672,0.0115,q);
    const h=new THREE.Group(),B=(ge,x,y,z)=>{const m=new THREE.Mesh(ge,acero);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;h.add(m);return m;};B(new THREE.BoxGeometry(0.0095,0.060,0.0038),0,0,0);const s=new THREE.Shape();s.absarc(0,0,0.0135,-PI*0.5+0.0,PI*0.5-0.62,true);s.lineTo(0.0045,0.004);s.lineTo(-0.0045,0.004);s.lineTo(-0.0078,0.011);s.absarc(0,0,0.0135,PI*0.5+0.62,PI*1.5,false);const e=new THREE.ExtrudeGeometry(s,{depth:0.0042,bevelEnabled:true,bevelSize:0.0008,bevelThickness:0.0008,bevelSegments:2,curveSegments:18});e.translate(0,0,-0.0021);B(e,0,0.038,0);h.rotation.z=-0.12;const q2=new THREE.Group();h.position.y=0.002;q2.add(h);marco(-0.185,0.676,0.0112,q2);}
  /* gafete con su nombre */
  {const n=20,m2=9,mt=new THREE.MeshStandardMaterial({map:parcheNombre('Tavo','#c8541a','#c04a12'),roughness:0.85}),P=new Float32Array((n+1)*(m2+1)*3),N=new Float32Array(P.length),U=[],I=[],Q=[];for(let j=0;j<=m2;j++)for(let i=0;i<=n;i++){const a=i/n*2-1,b=j/m2*2-1,da=a*Math.sqrt(1-b*b/2),db=b*Math.sqrt(1-a*a/2);Q.push([da,db]);U.push(0.5+da*0.5,0.5+db*0.5);}for(let j=0;j<m2;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',BA(P,3));g.setAttribute('normal',BA(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.boundingSphere=new THREE.Sphere(V3(0,0.6,0),3);const m=new THREE.Mesh(g,mt);m.receiveShadow=true;L.push(m);const o=V3(),q=V3();pon.push(()=>{Q.forEach(([a,b],k)=>{const r=Math.hypot(a,b);T.piel(a*0.300,0.608+b*0.0315,hP+0.0102+0.0022*(b+1)-0.003*ss(0.92,1,r),o,plg);T.normal(a*0.300,0.608+b*0.0315,q);P.set([o.x,o.y,o.z],k*3);N.set([q.x,q.y,q.z],k*3);});g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;});}
  /* costuras */
  const hS=hP+0.0032,cs=new Costura([...[1,-1].flatMap(s=>[[(u)=>{const b=lerp(0.14,s>0?0.95:0.50,u);return [s*(fm(b)*0.93-0.012),vb(b)-0.010*ss(0.6,1,b)];},0.17,hS],[(u)=>[s*0.392,lerp(0.560,0.668,u)],0.050,hS+0.0055],[(u)=>[s*lerp(1.18,0.60,u),lerp(0.42,0.27,Math.pow(u,0.6))],0.12,0.0115]]),[(u)=>[lerp(-0.385,0.385,u),0.563],0.10,hS+0.0055],[(u)=>[lerp(-0.40,0.40,u),0.658],0.11,hS+0.0100],[(u)=>[0,lerp(0.285,0.43,u)],0.085,0.0115]],{color:0xfff0c4});L.push(cs.i);pon.push(()=>cs.poner(T,plg));
  /* mangas cortas con dobladillo, y brazos */
  const codo=F.brazo[0]/(F.brazo[0]+F.brazo[1]);
  for(const l of ['I','D']){const rs=(k,a,d)=>lerp(0.0425,0.0520,ss(0,0.34,k))+arrugas(k,codo-0.12,a,d,0.7)*(1-ss(0.30,0.36,k))+0.0018*Math.sin(k*60+a*1.6)+0.0018*ruido(k*18,Math.cos(a)*2,Math.sin(a)*2);
    hoja({nu:34,nv:28,cierra:true,mat:mCam,rest:(u,v,o)=>{o[0]=Math.sin(u*TAU)*0.05+(l==='I'?1:2);o[1]=-v*0.150-0.013;o[2]=Math.cos(u*TAU)*0.05;},ao:(u,v)=>lerp(0.80,1,ss(0,0.25,v))},(e)=>manga(e['br'+l],rs,{u0:0,u1:0.385,capa:0.24,polo:0.82}));
    hoja({nu:34,nv:12,cierra:true,mat:mCu,rest:(u,v,o)=>{o[0]=Math.sin(u*TAU)*0.05+(l==='I'?3:4);o[1]=-v*0.03;o[2]=Math.cos(u*TAU)*0.05;},ao:(u,v)=>lerp(1,0.55,ss(0.75,1,v))},(e)=>manga(e['br'+l],(k,a)=>{const w=(k-0.350)/0.062*2-1;return 0.0480+0.0090*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(w),4)));},{u0:0.350,u1:0.412}));
    const ra=(k,a,d)=>lerp(0.0400,0.0235,ss(0.40,0.97,k))+0.0032*gauss((k-0.63)**2,0.09)*(1-0.3*Math.cos(a))+0.0035*cl(d)*gauss((k-codo)**2,0.055)*Math.max(0,Math.cos(a));const cp=D.piel.piel,ro=D.piel.nariz;
    hoja({nu:30,nv:28,cierra:true,mat:mPiel,rest:(u,v,o)=>{o[0]=Math.sin(u*TAU)*0.04+0.6;o[1]=-v*0.2+0.6;o[2]=Math.cos(u*TAU)*0.04-0.6;},color:(u,v)=>{const k=0.45*gauss((v-0.28)**2,0.10)*Math.max(0,Math.cos(u*TAU));return [0,1,2].map(i=>lerp(cp[i],ro[i],k));},ao:(u,v)=>lerp(0.42,1,ss(0,0.20,v))},(e)=>manga(e['br'+l],ra,{u0:0.34,u1:1.0}));}
  /* piernas anchas y dobladas abajo */
  for(const l of ['I','D']){const rod=F.pierna[0]/(F.pierna[0]+F.pierna[1]),rp=(k,a,d)=>lerp(0.0885,0.0610,ss(0,0.60,k))+0.0035*ss(0.6,0.9,k)+arrugas(k,rod,a,d,1.15)+0.0042*Math.sin(k*74+Math.cos(a)*1.6)*ss(0.62,0.82,k)*(1-ss(0.82,0.88,k))+0.0024*ruido(k*14,Math.cos(a)*2,Math.sin(a)*2+5);
    hoja({nu:34,nv:34,cierra:true,mat:mOv,rest:(u,v,o)=>{o[0]=Math.sin(u*TAU)*0.07+(l==='I'?1:2);o[1]=-v*0.32;o[2]=Math.cos(u*TAU)*0.07;},ao:(u,v)=>lerp(0.55,1,ss(0.02,0.35,v))},(e)=>manga(e['pi'+l],rp,{u0:0,u1:0.88,capa:0.14,polo:0.5}));
    hoja({nu:34,nv:13,cierra:true,mat:mOv2,rest:(u,v,o)=>{o[0]=Math.sin(u*TAU)*0.07+(l==='I'?3:4);o[1]=-v*0.05;o[2]=Math.cos(u*TAU)*0.07;},ao:(u,v)=>lerp(0.9,0.55,ss(0.8,1,v))},(e)=>manga(e['pi'+l],(k,a)=>{const w=(k-0.815)/0.125*2-1;return 0.0625+0.0095*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(w),5)))+0.001*Math.sin(a*3+1);},{u0:0.815,u1:0.940}));
    hoja({nu:28,nv:8,cierra:true,mat:rayasC,rest:(u,v,o)=>{o[0]=u;o[1]=v*0.05;o[2]=l==='I'?5:6;},ao:(u,v)=>lerp(0.45,0.9,v)},(e)=>manga(e['pi'+l],()=>0.0395,{u0:0.88,u1:1.0}));}
  return {L,poner(e){col.x=e.cordon?.[0]||0;col.z=e.cordon?.[1]||0;for(const p of pon)p(e);},hP,plg};}
const rayasC=tela({color:0xfff4e2,tipo:'algodon'});

/* ---------- registro ---------- */
OTROS.tavo={D,pelo,piel:{hueco:0.0011,mancha:MANCHA},luz:{luz:[0.62,0.44,0.36]},ropa:ropaTavo,zapato:(l)=>tenisLupe(l,{lona:0xc93a2c,suela:0xfff2dc,cinto:0xfff2dc,franja:[1.25,1.9,1.9],punta:[1.30,3.6,3.6]})};
