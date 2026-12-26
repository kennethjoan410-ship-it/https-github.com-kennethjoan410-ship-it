/* Caras tiernas: cabeza redondita y lisa como de plastilina, ojos negros brillantes, cachetes rosados y una boca sencilla.
   Regla de la serie: nada de piel con poros, dientes uno por uno ni ojos con iris; eso da miedo. Lo que cuenta es la forma y la luz.
   Coordenadas de la cabeza: +z hacia donde mira, +y arriba, +x su izquierda. */
import * as THREE from 'three';
import {cl,lerp,ss,gauss,smin,smax,elipsoide,esfera,capsula,malla,oclusion,rayo,podar} from './sdf.js';
import {base,tela,centroide,geoDe,lin} from './materiales.js';
import {gorra} from './gorra.js';
import {Hoja} from './cuerpo.js';
const V3=(...a)=>new THREE.Vector3(...a),BA=(a,n)=>new THREE.BufferAttribute(a,n),TAU=Math.PI*2;
export const suav=(x)=>Math.sqrt(x*x+0.0016);/* |x| sin quiebre en el centro, para que no salga una rayita en la barbilla */
const PELO_GRIS=lin('#7d766f');
const mz=(o,c,k)=>{o[0]=lerp(o[0],c[0],k);o[1]=lerp(o[1],c[1],k);o[2]=lerp(o[2],c[2],k);};

/* ---------- cómo es cada quien: cambiar aquí es "volver a modelar" ---------- */
const oreja=(a,y,z,px,py,pz,t,ab)=>{const c=Math.cos(ab),s=Math.sin(ab),dx=a-px,dz=z-pz,u=(-s*dx+c*dz)/t,w=(c*dx+s*dz)/t,v=(y-py)/t;let d=elipsoide(u,v,w,0,0,0,0.030,0.037,0.0135);d=smax(d,-elipsoide(u,v,w,0.001,0.001,0.0150,0.0185,0.0245,0.0105),0.007);return d*t;};
const LUPE={piel:{piel:lin('#c0855c'),rojo:lin('#e0685a'),osc:lin('#94603f'),nariz:lin('#cc7257'),claro:lin('#d29f79')},
  craneo(x,y,z){let d=elipsoide(x,y,z,0,0.018,-0.006,0.198,0.182,0.186);d=smin(d,esfera(suav(x),y,z,0.084,-0.054,0.056,0.094),0.11);return smin(d,elipsoide(x,y,z,0,-0.112,0.050,0.084,0.054,0.082),0.09);},
  nariz:(a,y,z)=>elipsoide(a,y,z,0,-0.0405,0.1830,0.0150,0.0122,0.0120),kn:0.010,nk:[0,-0.0405,0.192,0.021,0.55],
  oreja:[0.2075,-0.016,-0.006,0.92,0.66],ojo:{x:0.079,y:-0.004,W:0.0305,H:0.0425},boca:{y:-0.0850,W:0.0300},rubor:[0.1260,-0.0560,0.0360,0.0255,0.60],
  ceja:{x:0.079,y:0.0640,largo:0.031,r:0.0064,arco:0.0085,color:lin('#2f1a11')}};
const CHEPE={piel:{piel:lin('#96603f'),rojo:lin('#c25340'),osc:lin('#6e4029'),nariz:lin('#ab5640'),claro:lin('#ac7653')},
  craneo(x,y,z){let d=elipsoide(x,y,z,0,0.020,-0.006,0.197,0.180,0.185);d=smin(d,esfera(suav(x),y,z,0.090,-0.066,0.050,0.100),0.11);return smin(d,elipsoide(x,y,z,0,-0.128,0.048,0.098,0.056,0.086),0.09);},
  nariz:(a,y,z)=>elipsoide(a,y,z,0,-0.0230,0.2010,0.0385,0.0345,0.0340),kn:0.012,nk:[0,-0.023,0.215,0.050,0.62],
  oreja:[0.2120,-0.018,-0.008,1.12,0.66],ojo:{x:0.0730,y:0.0220,W:0.0278,H:0.0385},boca:{y:-0.1150,W:0.0330},rubor:[0.1330,-0.0380,0.0340,0.0240,0.50],
  ceja:{x:0.0730,y:0.0790,largo:0.034,r:0.0112,arco:0.0070,color:lin('#857e76')}};

/* altura de una forma vista de frente: se mide una vez en una cuadrícula y después solo se lee (los ojos la piden miles de veces) */
export function alturas(f,x0,x1,y0,y1,paso=0.0022,lejos=0.34){const nx=Math.ceil((x1-x0)/paso)+1,ny=Math.ceil((y1-y0)/paso)+1,Z=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const t=rayo(f,x0+i*paso,y0+j*paso,lejos,0,0,-1,lejos+0.26);Z[j*nx+i]=t<0?0.02:lejos-t;}
  return (x,y)=>{const u=cl((x-x0)/paso,0,nx-1.001),v=cl((y-y0)/paso,0,ny-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*nx+i;return (Z[k]*(1-a)+Z[k+1]*a)*(1-b)+(Z[k+nx]*(1-a)+Z[k+nx+1]*a)*b;};}
export const PIELES={lupe:LUPE.piel,chepe:CHEPE.piel};

/* ---------- piel de plastilina: lisa, mate y con la luz que se mete un poquito ---------- */
const VD=`uniform float uQj,uInf,uCac;varying vec3 vVo;`;
const n4=(v)=>{const t=v.toFixed(5);return t;};
const VC=({q=[-.050,-.150,-.10,.05],baja=.030,cx=.118,cy=-.052}={})=>`vVo=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-aRest;
  {float j=smoothstep(${n4(q[0])},${n4(q[1])},aRest.y)*smoothstep(${n4(q[2])},${n4(q[3])},aRest.z);transformed.y-=uQj*${n4(baja)}*j;transformed.z-=uQj*.005*j;transformed.x*=1.-uQj*.035*j;
   vec2 q=vec2(abs(aRest.x)-${n4(cx)},aRest.y-(${n4(cy)}));float c=exp(-dot(q,q)/.0026)*smoothstep(.0,.07,aRest.z);transformed+=normal*c*(uInf*.022+uCac*.0065);transformed.y+=c*uCac*.004;}`;
const FB=`float cua(float x){return x*x;}uniform vec4 uB1,uB2,uB3,uRu;uniform vec3 uRuC;uniform float uRuK,uCac,uOm,uHo;varying vec3 vVo;
  void labios(float x,out float yu,out float yl){float n=(x-uB2.x)/uB1.x,n2=clamp(1.-n*n,0.,1.),b=uB2.y+uB1.w*n*n*(1.+uB2.z*n)-uOm*sin(3.14159*min(abs(n)/.84,1.)),g=uB2.w*pow(n2,.18);yu=b+max(uB1.y*sqrt(n2),g);yl=b-max(uB1.z*pow(n2,uB3.z),g);}
  float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-10),0.,1.));}
  float dBoca(vec2 p){float yu,yl;labios(p.x,yu,yl);float s=(abs(p.x-uB2.x)<uB1.x&&p.y<yu&&p.y>yl)?1.:-1.,m=1.;vec2 a=vec2(0.),b=vec2(0.);
    for(int i=0;i<=22;i++){float x=uB2.x-uB1.x*cos(3.14159265*float(i)/22.);labios(x,yu,yl);vec2 u=vec2(x,yu),l=vec2(x,yl);if(i>0)m=min(m,min(seg(p,a,u),seg(p,b,l)));a=u;b=l;}return s*m;}`;
/* boca pintada con fondo de verdad: los dientes y la lengua se corren según desde dónde se mire */
const CB=(pecas,rp,hueco,mancha)=>`float mB=0.,dB=-1.;float aa=max(fwidth(vRest.x)+fwidth(vRest.y),1e-5)*.55;
  if(vRest.z>.02){vec2 r=(vec2(abs(vRest.x),vRest.y)-uRu.xy)/uRu.zw;diffuseColor.rgb=mix(diffuseColor.rgb,uRuC,(1.-smoothstep(.45,1.10,length(r)))*uRuK);
    ${pecas?`float pk=0.;for(int i=0;i<3;i++){vec2 c=i==0?vec2(${n4(pecas[0][0])},${n4(pecas[0][1])}):i==1?vec2(${n4(pecas[1][0])},${n4(pecas[1][1])}):vec2(${n4(pecas[2][0])},${n4(pecas[2][1])});pk=max(pk,1.-smoothstep(${n4(rp)}-aa,${n4(rp)}+aa,length(vec2(abs(vRest.x),vRest.y)-c)));}diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.42,.34),pk*.85);`:''}${mancha||''}}
  if(vRest.z>.05&&abs(vRest.x-uB2.x)<uB1.x+.02&&vRest.y<uB2.y+uB1.y+max(uB1.w,0.)*1.7+.02&&vRest.y>uB2.y-uB1.z+min(uB1.w,0.)*1.7-.02){vec2 p=vRest.xy;dB=dBoca(p);mB=smoothstep(-aa,aa,dB);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.50,.44),exp(-cua(min(dB,0.)/.0036))*.50);
    if(mB>0.){vec3 V=normalize(vVo);vec2 k=clamp(V.xy/max(V.z,.35),-1.4,1.4);float yu,yl;vec3 c;labios(p.x,yu,yl);float som=smoothstep(0.,.020,yu-p.y);
      vec2 q=p-k*.022;c=mix(vec3(.200,.020,.030),vec3(.330,.050,.062),smoothstep(.5,-.6,(q.y-uB2.y)/max(uB1.z,.004)));
      q=p-k*.010;float y1,y0;labios(uB2.x,y1,y0);vec2 e=(q-vec2(uB2.x,y0+uB3.y))/vec2(uB1.x*.70,max(uB3.w,.002));float dl=1.-length(e);c=mix(c,mix(vec3(.74,.165,.170),vec3(.93,.300,.285),smoothstep(-.4,.9,e.y))*(1.-.16*exp(-e.x*e.x/.012)*smoothstep(.9,.2,e.y)),smoothstep(-aa*30.,aa*30.,dl));
      q=p-k*.003;labios(q.x,yu,yl);float nt=(q.x-uB2.x)/(uB1.x*.82),h=uB3.x*pow(clamp(1.-pow(abs(nt),5.),0.,1.),.5);c=mix(c,vec3(1.,.965,.92),smoothstep(-aa,aa,h-(yu-q.y))*step(1e-4,h));${hueco?`c=mix(c,vec3(.235,.030,.040),(1.-smoothstep(${n4(hueco)}-aa,${n4(hueco)}+aa,abs(q.x-uB2.x)))*smoothstep(-aa,aa,h-(yu-q.y))*step(1e-4,h));`:''}
      c*=mix(.62,1.,som)*mix(.80,1.,smoothstep(0.,.006,dB));diffuseColor.rgb=mix(diffuseColor.rgb,c,mB);}}`;
export const PECAS=[[.1130,-.0475],[.1300,-.0540],[.1460,-.0455]];
export function pielTierna({cara=false,pecas=null,rp=.0023,hueco=0,mancha='',forma,felpa=0,extraU={},extraP='',extraV=''}={}){
  const u=cara?{uB1:{value:new THREE.Vector4(.03,.001,.001,0)},uB2:{value:new THREE.Vector4(0,-.085,0,.0014)},uB3:{value:new THREE.Vector4(0,0,.42,0)},uRu:{value:new THREE.Vector4()},uRuC:{value:new THREE.Color()},uRuK:{value:.6},uQj:{value:0},uInf:{value:0},uCac:{value:0},uOm:{value:0},uHo:{value:0}}:{...extraU};
  const m=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:0.62,metalness:0,sheen:0.35+felpa*0.55,sheenRoughness:0.55-felpa*0.15,sheenColor:new THREE.Color(1.0,0.80,0.70),specularIntensity:0.42});
  return base(m,{uniforms:u,envoltura:[0.50,0.34,0.27],aoDir:0.40,varV:cara?VD:extraP,cuerpoV:cara?VC(forma):extraV,varF:cara?FB:'',color:cara?CB(pecas,rp,hueco,mancha):'',
    rugo:cara?'roughnessFactor=mix(roughnessFactor,.95,mB);':'',normal:cara?'{float h=.0020*exp(-cua(min(dB,0.)/.0055))*(1.-mB);normal=bultos(-vViewPosition,normal,h);}':'',
    brillo:`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.60,.30,.22)*fr*.55*vAO;${cara?'reflectedLight.directSpecular*=1.-mB;reflectedLight.indirectSpecular*=1.-mB;':''}}`});}
/* mueve la boca y los cachetes de cualquier cara con piel tierna. B: {W ancho, y altura, rubor intensidad, esc tamaño, barba} */
export function ponBoca(u,B,e={}){const b=cl(e.boca||0,0,1.1),s=cl(e.sonrisa||0,-1,1.1),sp=Math.max(s,0),tr=cl(e.trompa||0),an=cl(e.ancho||0,-1,1),yw=ss(0.62,1.0,b),k=B.esc||1;
  const w=B.W*(1+0.34*sp*(1-0.45*yw)+0.24*an*(1-0.5*yw)-0.46*tr*(1-yw))*lerp(1,1.42,yw)*(1-0.10*ss(0.05,0.5,b)*(1-sp)),hu=k*lerp(0.0065*ss(0.02,0.4,b)*(1-0.5*sp+0.9*tr),0.0300,yw),hd=k*lerp(0.0480*Math.pow(b,0.82)*(1-0.12*tr),0.0550,yw);const cu=k*lerp(0.0225*s,0.0095*s,ss(0.05,0.5,b))*(1-yw);
  u.uB1.value.set(w,hu,hd,cu);u.uB2.value.set(k*0.010*(e.lado||0),B.y+k*(0.0035*sp-0.004*yw-(B.barba||0)*b),cl(e.lado||0,-1,1)*0.7,k*0.0025);
  const di=(B.dientes??1)*ss(0.10,0.30,b)*(1-0.75*tr)*(1-yw)*(0.35+0.65*sp);u.uB3.value.set(di*Math.min(k*0.0118,0.36*(hu+hd)),lerp(0.12,0.20,yw)*hd+k*0.010*(e.lengua||0)*b,lerp(0.40,0.48,yw),Math.max(lerp(0.50,0.62,yw)*hd,0.001)*(1+0.25*(e.lengua||0)));
  u.uQj.value=cl(0.25*ss(0,0.6,b)+0.75*yw);u.uInf.value=e.inflar||0;u.uCac.value=cl(0.75*sp+(e.cachetes||0));u.uRuK.value=B.rubor*(0.80+0.25*cl(sp+(e.cachetes||0)));return sp;}

/* pelo de plastilina: brillo suave y ancho */
export function peloTierno({rugoso=0.48,luz=[0.5,0.32,0.22],fuerza=0.35,aoDir=0.5,extraU={},extraP='',extraV=''}={}){
  const m=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:rugoso,metalness:0,sheen:0.45,sheenRoughness:0.5,sheenColor:new THREE.Color(...luz),specularIntensity:0.5});
  return base(m,{uniforms:extraU,varV:extraP,cuerpoV:extraV,envoltura:[0.30,0.26,0.24],aoDir,brillo:`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.6+.05)*vec3(${luz.map(v=>v.toFixed(3)).join(',')})*fr*${fuerza.toFixed(2)}*vAO;}`});}

/* ---------- ojos: gotas negras brillantes; se cierran en "‿" y se ríen en "∩" ---------- */
function matOjo(glow){const u={uVivo:{value:1}};const m=new THREE.MeshPhysicalMaterial({color:0x120a08,roughness:0.22,metalness:0,clearcoat:0.8,clearcoatRoughness:0.16,envMapIntensity:0.22,specularIntensity:0.5});m.userData.u=u;const G=glow.map(v=>v.toFixed(4)).join(',');
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);centroide(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aOjo;centroid varying vec2 vOjo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOjo=aOjo;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\ncentroid varying vec2 vOjo;uniform float uVivo;float gota(vec2 c,vec2 r){float l=length((vOjo-c)/r),a=max(fwidth(l),1e-4);return 1.-smoothstep(1.-a,1.+a,l);}')
      .replace('#include <opaque_fragment>',`{vec2 q=vOjo;float g=smoothstep(.05,-.85,q.y)*(1.-smoothstep(.55,.98,length(q*vec2(1.,.96))));outgoingLight+=vec3(${G})*g*(.35+.65*uVivo);
        float l=max(gota(vec2(-.27,.43),vec2(.33,.27)),max(gota(vec2(.36,-.42),vec2(.155,.125)),gota(vec2(.46,-.10),vec2(.07,.055))*.7));outgoingLight=mix(outgoingLight,vec3(1.18),l*uVivo);}
        #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'ojoTierno'+G;return m;}
export function crearOjo(zc,{x,y,W,H,alto=0.0165,glow=[0.13,0.055,0.022],pest=[],color=0x120a08},lado){
  const NR=9,NA=44,n=NR*NA+1,P=new Float32Array(n*3),N=new Float32Array(n*3),O=new Float32Array(n*2),ix=[];for(let i=0;i<NA;i++)ix.push(0,1+i,1+(i+1)%NA);
  for(let j=0;j<NR-1;j++)for(let i=0;i<NA;i++){const a=1+j*NA+i,b=1+j*NA+(i+1)%NA,c=a+NA,d=b+NA;ix.push(a,c,b,b,c,d);}
  const ge=new THREE.BufferGeometry(),ap=BA(P,3).setUsage(THREE.DynamicDrawUsage),an=BA(N,3).setUsage(THREE.DynamicDrawUsage),ao=BA(O,2).setUsage(THREE.DynamicDrawUsage);ge.setAttribute('position',ap);ge.setAttribute('normal',an);ge.setAttribute('aOjo',ao);ge.setIndex(ix);ge.boundingSphere=new THREE.Sphere(V3(),0.5);
  const m=matOjo(glow),me=new THREE.Mesh(ge,m);me.castShadow=false;me.receiveShadow=false;const g=new THREE.Group();g.add(me);
  /* pestañas gorditas (solo Lupe) */
  const mP=new THREE.MeshStandardMaterial({color,roughness:0.6}),PE=pest.map(p=>{const L=p.l,q=new THREE.Mesh(geoDe(malla((a,b,c)=>capsula(a,b,c,0,-0.004,0,0.10*L,L,0,0.0040,0.0019),[-0.007,-0.010,-0.006],[0.1*L+0.007,L+0.005,0.006],0.0013)),mP);g.add(q);return {...p,q};});
  const D=[];for(let j=1;j<=NR;j++)for(let i=0;i<NA;i++){const r=Math.pow(j/NR,0.72),a=i/NA*TAU;D.push([r*Math.cos(a),r*Math.sin(a),r]);}
  const e1=V3(),e2=V3(),nn=V3();
  function aplicar(o={},mi=[0,0]){const ab=o.abre||0,Wq=W*(1+0.05*ab),Hq=H*(1+0.13*ab),fel=cl(o.sonrie||0),ci=cl(o.cierra||0),su=cl(o.sueno||0),en=o.enojo||0;const fw=ss(0.25,0.75,fel),am=Math.max(ss(0,1,ci),ss(0.42,0.98,fel));
    const cx=lado*x+0.0085*cl(mi[0]/0.55,-1,1),cy=y+0.0068*cl(mi[1]/0.45,-1,1),gr=0.0050/Hq,an_=1+0.10*am;
    const cur=(nx)=>{const h=Math.sqrt(Math.max(1-nx*nx,0)),k=1-nx*nx;let t=h,b=-h;const co=1.10-1.32*su;t=su>0.001?smin(t,co+0.10*k-0.26*Math.min(1,su*2)*nx*lado,0.22*Math.min(1,su*4)):t;if(en)t=Math.min(t,0.80-0.45*Math.abs(en)-0.55*en*nx*lado*-1);b+=0.42*Math.min(fel*1.6,1)*(1-am)*k*(t-b)*0.5;
      const li=lerp(-0.12-0.36*k,-0.22+0.60*k,fw),hm=gr*Math.pow(Math.max(1-nx*nx*nx*nx,0),0.45);t=lerp(t,li+hm,am);b=lerp(b,li-hm,am);if(t-b<2*hm){const c=(t+b)/2;t=c+hm;b=c-hm;}return [t,b];};
    const al=lerp(alto,0.0062,am)*(1-0.12*su);const pon=(i,ex,ey,r)=>{const h=Math.sqrt(Math.max(1-ex*ex,1e-9)),[t,b]=cur(ex),v=cl(ey/h,-1,1),yy=(t+b)/2+v*(t-b)/2,X=cx+ex*Wq*an_,Y=cy+yy*Hq;P[i*3]=X;P[i*3+1]=Y;P[i*3+2]=zc(X,Y)-0.0022+al*Math.sqrt(Math.max(1-Math.pow(r,2.6),0));O[i*2]=ex*an_;O[i*2+1]=yy;};
    pon(0,0,0,0);D.forEach((d,i)=>pon(i+1,d[0]*0.9999,d[1],d[2]));
    N.fill(0);for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];const X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;for(const k of [a,b,c]){N[k]+=X;N[k+1]+=Y;N[k+2]+=Z;}}
    for(let i=0;i<n;i++){const k=i*3,l=Math.hypot(N[k],N[k+1],N[k+2])||1;N[k]/=l;N[k+1]/=l;N[k+2]/=l;}ap.needsUpdate=an.needsUpdate=ao.needsUpdate=true;m.userData.u.uVivo.value=1-ss(0.35,0.8,am);
    for(const p of PE){const ce=am*(1-fw),ex=lerp(p.n,p.m,ce)*lado,[t,bb]=cur(ex),X=cx+ex*Wq*an_,Y=cy+(lerp(t-0.06,(t+bb)/2,ce))*Hq,z=zc(X,Y);const a=lerp(p.a,p.c,am*(1-fw))+0.15*fw;/* ángulo hacia afuera */e1.set(lado*Math.sin(a),Math.cos(a),0);const z2=zc(X+e1.x*0.01,Y+e1.y*0.01);e1.z=(z2-z)/0.01+0.30;e1.normalize();e2.set(e1.y,-e1.x,0).normalize().multiplyScalar(lado);nn.crossVectors(e2,e1);p.q.matrixAutoUpdate=false;const fi=lerp(1,0.66,am);p.q.matrix.makeBasis(e2.multiplyScalar(fi),e1,nn.multiplyScalar(fi));p.q.matrix.setPosition(X,Y,z+0.0035);}}
  return {g,aplicar,matriz(){}};}

/* ---------- mechones gordos: cadenas suaves de bolitas ---------- */
export function cadena(P,n=9){const c=new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],p[1],p[2])),false,'centripetal'),Q=[],o=V3(),m=P.length-1;for(let i=0;i<=n;i++){const u=i/n;c.getPoint(u,o);const k=Math.min(m-1,Math.floor(u*m)),f=ss(0,1,u*m-k);Q.push([o.x,o.y,o.z,lerp(P[k][3],P[k+1][3],f)]);}
  const b=new THREE.Box3();for(const q of Q)b.expandByPoint(V3(q[0],q[1],q[2]));const ce=b.getCenter(V3());let R=0;for(const q of Q)R=Math.max(R,Math.hypot(q[0]-ce.x,q[1]-ce.y,q[2]-ce.z)+q[3]);
  return (x,y,z)=>{const e=esfera(x,y,z,ce.x,ce.y,ce.z,R);if(e>0.04)return e;let d=9;for(let i=0;i<n;i++){const a=Q[i],q=Q[i+1];d=Math.min(d,capsula(x,y,z,a[0],a[1],a[2],q[0],q[1],q[2],a[3],q[3]));}return d;};}
export const linea=(pts)=>(x,z)=>{const a=Math.atan2(Math.abs(x),z);for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const u=(a-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return lerp(pts[i-1][1],pts[i][1],u*u*(3-2*u));}return pts[pts.length-1][1];};
/* mechón acostado sobre la cabeza, como un gajo de plastilina. camino: [[giro, altura] en grados, …] desde donde nace hasta la punta */
const CE=[0,0.018,-0.004];
export function sobre(cr,az,el,h=0){const a=az*Math.PI/180,e=el*Math.PI/180,d=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],t=rayo(cr,CE[0]+d[0]*0.36,CE[1]+d[1]*0.36,CE[2]+d[2]*0.36,-d[0],-d[1],-d[2],0.36),R=0.36-(t<0?0.17:t)+h;return V3(CE[0]+d[0]*R,CE[1]+d[1]*R,CE[2]+d[2]*R);}
export function mechon(cr,camino,{pts=null,w=0.045,gr=0.015,h=0.014,hp=0.004,mat,osc,cla,brillo=0.5,raiz=0.45,punta=0.52,nv=26,nu=26}){const c=new THREE.CatmullRomCurve3((pts||camino).map(p=>V3(p[0],p[1],pts?p[2]:0)),false,'centripetal'),q=V3(),C=[];for(let i=0;i<nv;i++){const v=i/(nv-1);c.getPoint(v,q);C.push(pts?q.clone():sobre(cr,q.x,q.y,lerp(h,hp,ss(0.35,1,v))));}
  const M=C.map((p,i)=>{const t=V3().subVectors(C[Math.min(i+1,nv-1)],C[Math.max(i-1,0)]).normalize(),n=V3().copy(p).sub(V3(...CE)).normalize();n.addScaledVector(t,-n.dot(t)).normalize();return [p,V3().crossVectors(t,n),n];});
  const an=(v)=>lerp(raiz,1,ss(0,0.42,v))*Math.pow(Math.max(1-Math.pow(ss(0.38,1,v),1.7),0),punta);const H=new Hoja({nu,nv,cierra:true,inv:true,mat,rest:(u,v,o)=>{o[0]=u*0.2;o[1]=v*0.2;o[2]=0;},ao:(u,v)=>lerp(0.50,1,ss(-0.75,0.35,Math.sin(u*TAU)))*lerp(0.72,1,ss(0,0.3,v)),color:(u,v)=>{const k=cl(brillo*(0.25+0.75*ss(-0.2,1,Math.sin(u*TAU)))*lerp(0.75,1,ss(0,0.45,v)));return [0,1,2].map(i=>lerp(osc[i],cla[i],k));}});
  H.poner((u,v,o)=>{const [p,b,n]=M[Math.round(v*(nv-1))],f=u*TAU,k=Math.max(an(v),0.012),co=Math.cos(f),si=Math.sin(f);o.copy(p).addScaledVector(b,Math.sign(co)*Math.pow(Math.abs(co),0.86)*w*k).addScaledVector(n,(si>0?si*gr:si*gr*1.3)*Math.sqrt(k)-gr*0.35*co*co*k);});return H.m;}
/* de una forma a una pieza con color y rincones */
export function pinta(f,min,max,paso,mat,color,{junto=f,alc=0.05,fz=1.05,relaja=0,poda=null,sombra=true}={}){let m=malla(f,min,max,paso,relaja);if(poda)m=podar(m,poda,0.007);const n=m.pos.length/3,A=new Float32Array(n),C=new Float32Array(n*3),c=[1,1,1];for(let i=0;i<n;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],q=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]];A[i]=oclusion(junto,p,q,alc,fz);color(c,p[0],p[1],p[2],q,A[i]);C.set(c,i*3);}
  const me=new THREE.Mesh(geoDe(m,{aRest:BA(new Float32Array(m.pos),3),aAO:BA(A,1),color:BA(C,3)}),mat);me.castShadow=sombra;me.receiveShadow=true;return me;}
/* relleno: una capa sencilla del mismo color por dentro. Al suavizar bordes quedan agujeritos de un cuarto de pixel entre triángulos, y con esto no se nota nada raro atrás */
export const relleno=(f,min,max,mat,c,hondo=0.006,paso=0.019)=>{const m=pinta((x,y,z)=>f(x,y,z)+hondo,min,max,paso,mat,(o)=>{o[0]=c[0];o[1]=c[1];o[2]=c[2];},{alc:0.001,fz:0,sombra:false});m.receiveShadow=false;return m;};

/* ---------- pelo de Lupe: casquito, fleco de lado y cola alta con su liga ---------- */
function peloLupe(D,cr){
  const g=new THREE.Group(),mat=peloTierno({luz:[0.62,0.36,0.24]}),osc=lin('#1f110c'),cla=lin('#472718');const zc=D.zc;
  const pole=V3(0.050,0.180,-0.086).normalize(),e1=V3(1,0,0).addScaledVector(pole,-pole.x).normalize(),e2=V3().crossVectors(pole,e1);const yl=linea([[0,0.122],[0.5,0.112],[0.95,0.076],[1.22,0.034],[1.45,0.040],[1.68,0.036],[1.95,0.004],[2.4,-0.074],[2.8,-0.112],[3.2,-0.120]]);
  const surco=(x,y,z,n)=>{const l=Math.hypot(x,y,z)||1,ph=Math.atan2((x*e2.x+y*e2.y+z*e2.z)/l,(x*e1.x+y*e1.y+z*e1.z)/l),c=(x*pole.x+y*pole.y+z*pole.z)/l;return Math.pow(0.5+0.5*Math.cos(ph*n+0.6),10)*ss(0.985,0.90,c);};
  const cas=(x,y,z)=>{const b=cr(x,y,z);if(b>0.06)return b-0.03;return smax(b-0.0215-0.004*ss(0.08,0.17,y)+0.0040*surco(x,y,z,13),(yl(x,z)-y)*0.9,0.022);};
  const PA=[1,-1].map(s=>cadena([[s*0.180,0.072,0.052,0.017],[s*0.194,0.020,0.054,0.0185],[s*0.187,-0.030,0.064,0.0135],[s*0.172,-0.066,0.078,0.0045]]));const pat=(x,y,z)=>Math.min(PA[0](x,y,z),PA[1](x,y,z));
  const todo=(x,y,z)=>Math.min(cas(x,y,z),pat(x,y,z),cr(x,y,z)),col=(c,x,y,z,q,a)=>{const k=cl(0.18+0.40*ss(0.02,0.20,y)*ss(-0.3,0.9,q[1]))*ss(0.2,0.9,a);for(let i=0;i<3;i++)c[i]=lerp(osc[i],cla[i],k);};
  g.add(pinta(cas,[-0.245,-0.150,-0.232],[0.245,0.240,0.215],0.0062,mat,col,{junto:todo,poda:cr}));
  /* fleco: cinco gajos que nacen en la raya y se van de lado, sin tapar las cejas */
  const ga=(c,w,o={})=>g.add(mechon(cr,c,{w,mat,osc,cla,...o}));ga([[-20,68],[-46,63],[-66,42],[-77,8]],0.046,{h:0.018,hp:0.013});ga([[-19,62],[-38,55],[-52,38],[-59,18]],0.040,{h:0.023,hp:0.009});ga([[-20,70],[20,72],[56,52],[75,10]],0.052,{h:0.018,hp:0.014});ga([[-19,65],[13,62],[42,46],[60,19]],0.046,{h:0.024,hp:0.010});ga([[-18,59],[1,54],[24,42],[41,22]],0.041,{h:0.028,hp:0.008});ga([[-20,55],[-12,48],[0,38],[13,27]],0.032,{h:0.029,hp:0.007});
 for(const s of [1,-1])g.add(pinta(PA[s>0?0:1],s>0?[0.150,-0.076,0.02]:[-0.220,-0.076,0.02],s>0?[0.220,0.100,0.10]:[-0.150,0.100,0.10],0.0040,mat,col,{junto:todo}));
  /* cola: gordita, con surcos que giran; rebota sola */
  const B=V3(0.058,0.200,-0.095),cv=new THREE.CatmullRomCurve3([[0,0,0],[0.030,0.040,-0.006],[0.082,0.066,-0.012],[0.142,0.046,-0.010],[0.180,-0.022,0.002],[0.184,-0.104,0.018],[0.158,-0.176,0.032]].map(p=>V3(...p)),false,'centripetal'),NV=34,NU=48,rad=(v)=>lerp(0.020,0.060,ss(0.02,0.42,v))*lerp(1,0.50,ss(0.55,0.95,v))*Math.sqrt(Math.max(1-Math.pow(ss(0.86,1,v),2.2)*0.996,0));
  const C0=[];for(let j=0;j<NV;j++){const p=V3(),t=V3();cv.getPointAt(j/(NV-1),p);cv.getTangentAt(j/(NV-1),t);C0.push([p,t]);}
  const tubo=(u,v)=>1-0.17*Math.pow(0.5+0.5*Math.cos((u*TAU)*6+v*3.2),7);const cola=new Hoja({nu:NU,nv:NV,cierra:true,mat,rest:(u,v,o)=>{o[0]=u;o[1]=v;o[2]=0;},ao:(u,v)=>lerp(0.55,1,ss(0,0.25,v))*lerp(0.60,1,ss(0.83,0.97,tubo(u,v))),color:(u,v)=>{const k=0.18+0.42*ss(0.1,0.5,v)*(1-ss(0.7,1,v))+0.1*Math.sin(u*TAU*6+v*3.2+3.14);return [0,1,2].map(i=>lerp(osc[i],cla[i],cl(k)));}});cola.g.boundingSphere=new THREE.Sphere(V3(),1);cola.m.position.copy(B);g.add(cola.m);
  const q=new THREE.Quaternion(),E=new THREE.Euler(),Pt=[],T=V3(),A1=V3(),A2=V3(),ref=V3(0,0,1);
  function mueve(ax,az,ay=0){const p=V3();for(let j=0;j<NV;j++){const v=j/(NV-1),k=2.6*Math.pow(v,1.5);q.setFromEuler(E.set(ax*k,ay*k,az*k));T.copy(C0[j][1]).applyQuaternion(q);if(j){const s=C0[j][0].distanceTo(C0[j-1][0]);p.addScaledVector(T,s);}A1.copy(ref).addScaledVector(T,-ref.dot(T)).normalize();A2.crossVectors(T,A1);Pt[j]=[p.clone(),A1.clone(),A2.clone()];}
    cola.poner((u,v,o)=>{const [c,a,b]=Pt[Math.round(v*(NV-1))],f=u*TAU,r=rad(v)*tubo(u,v);o.copy(c).addScaledVector(a,Math.cos(f)*r).addScaledVector(b,Math.sin(f)*r);});}
  mueve(0,0);
  const fl=(x,y,z)=>{const a=Math.atan2(y,x),R=0.0290,k=Math.hypot(x,y)-R;return Math.hypot(k,z*0.90)-(0.0148+0.0020*Math.cos(a*9));};const lg=pinta(fl,[-0.052,-0.052,-0.024],[0.052,0.052,0.024],0.0034,tela({color:0xffc02a,tipo:'liso',sheen:0.5}),(c)=>{c[0]=c[1]=c[2]=1;},{alc:0.02,fz:1.2});lg.position.copy(B).add(cv.getPointAt(0.085));lg.lookAt(lg.position.clone().add(cv.getTangentAt(0.085)));g.add(lg);
  const rz=pinta((x,y,z)=>capsula(x,y,z,-0.014,-0.034,0.006,0.010,0.012,-0.002,0.036,0.0215),[-0.056,-0.076,-0.036],[0.036,0.040,0.048],0.0046,mat,(c)=>{for(let i=0;i<3;i++)c[i]=lerp(osc[i],cla[i],0.22);},{alc:0.02,fz:0.7});rz.position.copy(B);g.add(rz);
  return {g,mat,todo,casco:cas,tono:[0,1,2].map(i=>lerp(osc[i],cla[i],0.18)),cola:mueve};}

/* ---------- Don Chepe: canas abajo de la gorra, bigotón de dos lóbulos y cejas de algodón ---------- */
function peloChepe(D,cr){const mat=peloTierno({luz:[0.80,0.78,0.76],rugoso:0.62,fuerza:0.45}),osc=lin('#6f6862'),cla=lin('#a9a299');const yl=linea([[0,0.20],[1.08,0.185],[1.22,0.120],[1.33,0.056],[1.42,0.046],[1.52,0.044],[1.78,0.040],[2.0,-0.030],[2.4,-0.066],[3.2,-0.074]]);
  const f=(x,y,z)=>{const b=cr(x,y,z);if(b>0.06)return b-0.03;return smax(smax(b-0.0130,(yl(x,z)-y)*0.9,0.014),y-0.135,0.01);};const todo=(x,y,z)=>Math.min(f(x,y,z),cr(x,y,z));
  const me=pinta(f,[-0.236,-0.130,-0.226],[0.236,0.150,0.130],0.0060,mat,(c)=>{for(let i=0;i<3;i++)c[i]=lerp(osc[i],cla[i],0.25);},{junto:todo,poda:cr});const g=new THREE.Group();g.add(me);
  /* dos hileras de gajos cortitos: la de abajo se asoma entre los de arriba */
  for(const s of [1,-1]){const ga=(c,w,o={})=>g.add(mechon(cr,c.map(([a,e])=>[a*s,e]),{w,gr:0.014,h:0.010,hp:0.007,mat,osc,cla,brillo:0.85,raiz:0.8,punta:0.55,nv:18,nu:22,...o}));ga([[70,30],[72,16],[73,3],[76,-8]],0.0190);ga([[79,30],[79,20],[79,11],[80,3]],0.0170);for(let i=0;i<5;i++){const a=106+i*17;ga([[a-6,20],[a-3,4],[a+1,-12],[a+5,-25-3*(i%2)]],0.0330,{h:0.008,hp:0.006});}for(let i=0;i<5;i++){const a=100+i*18;ga([[a-6,32],[a-3,20],[a+1,8],[a+5,-4-4*(i%2)]],0.0340,{h:0.013,hp:0.010});}}
  return {g,mat,todo,casco:(x,y,z)=>y>0.135?-1:f(x,y,z),tono:lin('#8d1c16')};}
function bigote(D,cr){const zc=D.zc,mat=peloTierno({luz:[0.80,0.78,0.76],rugoso:0.60,fuerza:0.45}),u={uSo:{value:0},uSu:{value:0},uMe:{value:0}},osc=lin('#6d6660'),cla=lin('#a8a198');
  const GA=[{p:[[-0.010,-0.0705],[0.032,-0.0800],[0.062,-0.0930],[0.088,-0.0985],[0.106,-0.0930]],w:0.0150,gr:0.0135,h:0.006},{p:[[-0.010,-0.0630],[0.038,-0.0700],[0.076,-0.0830],[0.108,-0.0860],[0.129,-0.0755]],w:0.0158,gr:0.0150,h:0.010},{p:[[-0.010,-0.0545],[0.040,-0.0560],[0.082,-0.0690],[0.118,-0.0700],[0.141,-0.0520]],w:0.0150,gr:0.0155,h:0.014}];
  const vm=mat.onBeforeCompile;mat.onBeforeCompile=(s)=>{vm(s);Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uSo,uSu,uMe;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=abs(position.x),k=smoothstep(.02,.13,a);transformed.y+=uSo*.012*k+uSu*(1.-.3*k)+uMe*k*sign(position.x)+abs(uMe)*.4*k;transformed.x*=1.+.05*uSo;transformed.z+=uSu*.25;}');};mat.customProgramCacheKey=()=>'bigoteTierno';
  const me=new THREE.Group();for(const l of [1,-1])for(const G of GA)me.add(mechon(cr,null,{pts:G.p.map(([x,y])=>[x*l,y,zc(x,Math.max(y,-0.080))+G.h]),w:G.w,gr:G.gr,mat,osc,cla,brillo:0.95,raiz:0.72,punta:0.55,nv:32,nu:26}));
  const L=cadena(GA[1].p.map(([x,y])=>[x,y,zc(x,Math.max(y,-0.080))+0.010,x>0.12?0.008:0.021]),10),f=(x,y,z)=>L(Math.abs(x),y,z);/* bulto sencillo, solo para la sombrita en la piel */
  return {m:me,f,aplicar(e){u.uSo.value=cl(e.sonrisa||0,-1,1)-0.35*(e.trompa||0);u.uSu.value=0.012*ss(0.25,1,e.boca||0)+0.004*(e.nariz||0);u.uMe.value=0.0075*Math.tanh((e.meneo||0)*7);}};}

function cejas(D,mat){const c=D.ceja,g=new THREE.Group(),B=[1,-1].map(s=>{const zc=D.zc,N=[];for(let i=0;i<=4;i++){const u=i/4,x=c.x+(u-0.5)*2*c.largo,y=c.y+c.arco*(1-Math.pow(2*u-1.0+0.12,2))-0.25*c.arco*u;N.push([x-c.x,y-c.y,zc(x,y)-zc(c.x,c.y)+c.r*0.42,c.r*(0.72+0.40*Math.sin(Math.PI*(0.12+0.80*u)))]);}const f=cadena(N,10),r=c.r*1.6;
    const me=pinta((x,y,z)=>f(x*s,y,z),[-c.largo-r,-c.arco-r,-0.022-r],[c.largo+r,c.arco*1.4+r,0.022+r],Math.min(0.0034,c.r*0.42),mat,(o)=>{o[0]=c.color[0];o[1]=c.color[1];o[2]=c.color[2];},{alc:0.01,fz:0.6});me.castShadow=false;g.add(me);return {me,s};});
  return {g,aplicar(e){for(const {me,s} of B){const h=(e.cejas||0)+(s>0?(e.cejaL||0):(e.cejaR||0)),dy=0.0165*cl(h,-0.8,1.5)-0.010*Math.max(e.enojo||0,0),y=c.y+dy;me.position.set(s*(c.x-0.003*(e.enojo||0)),y,D.zc(c.x,Math.min(y,D.topeCeja)));me.rotation.z=s*(0.10*Math.max(h,0)*-1+0.42*(e.enojo||0)-0.30*(e.pena||0));me.rotation.x=-0.35*Math.max(dy,0)/0.02;}}};}

/* ---------- la cabeza completa ---------- */
/* personajes que viven en su propio archivo (tavo.js): {D: ficha de la cara, pelo(D,cr), piel: extras de pielTierna, luz: brillo de las cejas, ropa, zapato, cuello} */
export const OTROS={};
export function crearCara(quien){
  const X=OTROS[quien],ch=quien==='chepe',D=X?X.D:ch?CHEPE:LUPE,g=new THREE.Group(),cr=D.craneo,O=D.oreja,P=D.piel;D.zc=alturas(cr,-0.17,0.17,-0.13,0.19);D.topeCeja=0.125;D.ojo.z=D.zc(D.ojo.x,D.ojo.y);
  const f=(x,y,z)=>{const a=Math.abs(x);let d=cr(x,y,z);if(z>0.12)d=smin(d,D.nariz(a,y,z),D.kn);if(a>0.13)d=smin(d,oreja(a,y,z,...O),0.010);return d;};
  let pe,go=null,bi=null,techo;if(ch){pe=peloChepe(D,cr);go=gorra();const S=1.075,dy=-0.002;go.g.scale.setScalar(S);go.g.position.set(0,dy,0);const cg=go.f;techo=(x,y,z)=>Math.min(pe.todo(x,y,z),cg(x/S,(y-dy)/S,z/S)*S);bi=bigote(D,cr);g.add(pe.g,go.g,bi.m);}else{pe=(X?X.pelo:peloLupe)(D,cr);techo=pe.todo;g.add(pe.g);}
  const junto=(x,y,z)=>{let d=Math.min(f(x,y,z),techo(x,y,z));if(bi&&z>0.1&&y<0)d=Math.min(d,bi.f(x,y,z));return d;};
  const mp=pielTierna(X?{cara:true,...X.piel}:{cara:true,pecas:ch?null:PECAS}),mo=pielTierna(),u=mp.userData.u;const nk=D.nk;
  const m=pinta(f,[-0.264,-0.208,-0.206],[0.264,0.210,0.250],0.0050,mp,(c,x,y,z,q)=>{const a=Math.abs(x);c[0]=P.piel[0];c[1]=P.piel[1];c[2]=P.piel[2];mz(c,P.nariz,nk[4]*gauss(x*x+(y-nk[1])**2+(z-nk[2])**2,nk[3]));mz(c,P.claro,0.30*gauss(x*x+(y-0.09)**2+(z-0.15)**2,0.08));if(a>0.17)mz(c,P.rojo,0.42*ss(0.186,0.205,a)*ss(0.06,0.03,Math.abs(y-O[1])));if(pe.casco(x,y,z)<-0.010)mz(c,ch&&y<0.135?PELO_GRIS:pe.tono,1);},{junto,alc:0.060,fz:0.95,relaja:1});g.add(m,relleno(cr,[-0.236,-0.208,-0.206],[0.236,0.210,0.206],mo,P.piel));
  u.uRu.value.set(...D.rubor.slice(0,4));u.uRuC.value.setRGB(...P.rojo);
  const pest=ch||X?[]:[{n:0.62,a:0.60,c:2.50,l:0.0120,m:0.50},{n:0.88,a:1.05,c:2.06,l:0.0140,m:0.84}],oI=crearOjo(D.zc,{...D.ojo,pest},1),oD=crearOjo(D.zc,{...D.ojo,pest},-1);g.add(oI.g,oD.g);
  const cj=cejas(D,peloTierno(X?X.luz:ch?{luz:[0.80,0.78,0.76],rugoso:0.62,fuerza:0.45}:{luz:[0.62,0.36,0.24]}));g.add(cj.g);
  if(!ch&&!X){const or=new THREE.MeshPhysicalMaterial({color:0xffc84a,metalness:1,roughness:0.22});for(const l of [1,-1]){const a=new THREE.Mesh(new THREE.SphereGeometry(0.0078,24,16),or);a.position.set(l*0.200,-0.0480,0.004);a.castShadow=true;g.add(a);}}
  const B={W:D.boca.W,y:D.boca.y,rubor:D.rubor[4],barba:ch?0.002:0};
  /* e: {boca, sonrisa, ancho, trompa, lado, lengua, cachetes, inflar, nariz, cejas, cejaL, cejaR, enojo, pena, meneo, cola, ojos:{cierra,cierraI,cierraD,abre,sonrie,sueno}, mira:[x,y]} */
  function aplicar(e={}){const o=e.ojos||{},mi=e.mira||[0,0],sp=ponBoca(u,B,e);
    const son=0.30*sp+0.45*(e.cachetes||0),oo={abre:cl((o.abre||0)+Math.max(e.cejas||0,0)*0.15,0,1.2),sonrie:cl(Math.max(o.sonrie||0,0)+(o.sonrie>0.5?0:son*0.45)),sueno:o.sueno||0};
    oI.aplicar({...oo,cierra:Math.max(o.cierra||0,o.cierraI||0)},mi);oD.aplicar({...oo,cierra:Math.max(o.cierra||0,o.cierraD||0)},mi);cj.aplicar(e);if(bi)bi.aplicar(e);if(!ch&&e.cola)pe.cola(e.cola[0],e.cola[1],e.cola[2]||0);}
  aplicar({});return {g,D,ojos:[oI,oD],pelo:pe,gorra:go,bigote:bi,piel:mp,pielLisa:mo,aplicar,matrices(){}};
}
