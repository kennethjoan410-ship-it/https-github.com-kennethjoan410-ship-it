/* El cuarto de don Chepe: la malla y la luz que rebota vienen de Blender; aquí se pinta (losa con dibujo, pared de cal, madera, colcha)
   y se suman las luces según la tormenta y la vela. */
import * as THREE from 'three';
const V3=(...a)=>new THREE.Vector3(...a);
const RUIDO=`
float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){return rr(p)*.55+rr(p*2.1+7.)*.28+rr(p*4.3+3.)*.17;}
vec3 bultos(vec3 vp,vec3 n,float h){vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float ad=abs(det),lg=length(g),mx=ad*.9;if(lg>mx)g*=mx/max(lg,1e-20);return normalize(ad*n-g+n*1e-14);}
float ra(float d,float w){float e=max(fwidth(d),1e-5);return 1.-smoothstep(w-e,w+e,d);}
`;
/* los dibujos: a cada material su color, qué tan pulido está y su relieve (metros) */
const PINTA=(id)=>`
uniform sampler2D tFotos,tReloj;
void pinta(int m,vec3 p,vec3 n,vec2 d,inout vec3 c,inout float ru,inout float me,out float h){h=0.;c=vec3(.5);ru=.8;
  if(m==${id('piso')}){/* losa de cemento con dibujo, de 20 cm */vec2 g=p.xz/.20,t=floor(g),q=fract(g)-.5;float az=hh(vec3(t,3.));vec2 a=abs(q);float r=length(q),rc=length(a-.5),an=atan(q.y,q.x);
      vec3 cre=vec3(.56,.47,.34),ter=vec3(.42,.13,.075),ver=vec3(.045,.145,.155);c=cre;float fl=r-(.205+.060*cos(8.*an));c=mix(c,ter,ra(fl,0.));c=mix(c,cre,ra(r-.115,0.));c=mix(c,ver,ra(r-.078,0.));c=mix(c,cre,ra(r-.030,0.));
      c=mix(c,ver,ra(rc-.265,0.));c=mix(c,cre,ra(rc-.200,0.));c=mix(c,ter,ra(rc-.150,0.));c=mix(c,ver,ra(abs(rc-.335)-.012,0.));c=mix(c,ver,ra(abs(a.x-a.y)-.009,0.)*step(.255,r)*step(.345,rc));
      float gas=fb3(vec3(p.xz*3.1,1.)),fin=rr(vec3(p.xz*90.,2.));c*=(.86+.22*az)*(.80+.34*gas)*(.94+.12*fin);c=mix(c,vec3(.30,.25,.19),smoothstep(.62,.86,gas)*.35);
      float j=ra(.5-max(a.x,a.y)-.0095,0.);c=mix(c,vec3(.075,.062,.052),j);ru=mix(.20+.26*gas+.10*fin,.92,j);h=-.0016*smoothstep(.026,.004,.5-max(a.x,a.y))+(rr(vec3(p.xz*9.,5.))-.5)*.0011+(az-.5)*.0006;
      /* charco junto a la cubeta de la gotera */float ch=length((p.xz-vec2(-1.30,-.86))*vec2(1.,1.25))-.30-.22*(fb3(vec3(p.xz*4.5,8.))-.5);float w=1.-smoothstep(-.02,.012,ch);c*=mix(1.,.56,w);ru=mix(ru,.035,w);h*=1.-w*.92;}
  else if(m==${id('pared')}||m==${id('cocina')}){vec3 q=vec3(p.x+p.z,p.y,p.x-p.z);float br=rr(vec3(q.x*7.,q.y*31.,q.z))*.5+rr(vec3(q.x*26.,q.y*8.,q.z+4.))*.5,ma=fb3(q*1.25+3.);c=vec3(.60,.49,.35)*(.80+.20*br)*(.80+.40*ma);
      /* humedad que baja del techo y de las esquinas de la ventana */float hu=smoothstep(.52,.80,fb3(vec3(q.x*2.1,p.y*.55,2.))+.30*smoothstep(1.7,2.75,p.y)-.05);c=mix(c,c*vec3(.60,.56,.50),hu*.75);if(p.x<-1.98){float ch=exp(-pow((abs(p.z-.05)-.70)/.085,2.))*smoothstep(.98,.82,p.y+.18*rr(vec3(p.z*24.,0.,1.)));c=mix(c,c*.55,ch);}
      float gr=abs(fb3(q*vec3(1.7,2.3,1.7)+11.)-.5);float gri=(1.-smoothstep(.0015,.0045,gr))*smoothstep(.46,.60,rr(q*.9+5.));c=mix(c,vec3(.13,.10,.075),gri*.8);ru=.93;h=(br-.5)*.0014+(rr(q*85.)-.5)*.0006+(ma-.5)*.0040-gri*.0016;}
  else if(m==${id('zocalo')}){vec3 q=vec3(p.x+p.z,p.y,p.x-p.z);float ma=fb3(q*2.2+1.),br=rr(vec3(q.x*30.,q.y*5.,q.z));c=vec3(.040,.175,.190)*(.72+.52*ma)*(.92+.16*br);float ds=smoothstep(.70,.735,fb3(q*6.5+9.)+.10*smoothstep(.35,.0,p.y));c=mix(c,vec3(.44,.36,.25)*(.8+.4*br),ds);c*=mix(.62,1.,smoothstep(.0,.30,p.y+.08*ma));ru=mix(.30+.22*ma,.85,ds);h=(br-.5)*.0007+(ma-.5)*.0020-ds*.0007;}
  else if(m==${id('raya')}){c=vec3(.60,.29,.055)*(.75+.4*rr(p*30.));ru=.5;}
  else if(m==${id('techo')}||m==${id('viga')}||m==${id('marco')}||m==${id('madera')}){/* la veta corre a lo largo (d.x) */vec3 q=vec3(d.x*1.1,d.y*15.,3.);float o=rr(q)*2.2+rr(q*vec3(2.1,2.6,1.))*.8;float an=.5+.5*sin((d.y*62.+o*5.4));float po=rr(vec3(d.x*22.,d.y*420.,1.));
      vec3 cl=m==${id('madera')}?vec3(.40,.195,.082):m==${id('marco')}?vec3(.34,.165,.068):m==${id('viga')}?vec3(.180,.096,.050):vec3(.235,.145,.085);c=cl*mix(.58,1.12,an)*(.84+.28*po);c*=.82+.32*rr(vec3(d*1.7,6.));float ny=length((fract(d*vec2(.9,3.1)+vec2(.3,.1))-.5)*vec2(3.4,1.));c=mix(c,cl*.30,(1.-smoothstep(.055,.10,ny))*step(.62,hh(vec3(floor(d*vec2(.9,3.1)+vec2(.3,.1)),2.))));
      ru=m==${id('madera')}?.34+.22*po:m==${id('marco')}?.44+.2*po:.82;h=(an-.5)*.00045-(1.-po)*.00035;}
  else if(m==${id('colcha')}){/* colcha tejida a rayas */float v=d.y,u=d.x;float b=fract(v*5.);vec3 ro=vec3(.36,.040,.060),mo=vec3(.62,.32,.055),te=vec3(.030,.170,.180),cr=vec3(.66,.56,.40);c=ro;c=mix(c,mo,ra(abs(b-.18)-.055,0.));c=mix(c,cr,ra(abs(b-.265)-.012,0.));c=mix(c,te,ra(abs(b-.50)-.115,0.));float zz=abs(fract(u*24.)-.5)*.10;c=mix(c,cr,ra(abs(b-.50-zz+.025)-.018,0.));c=mix(c,cr,ra(abs(b-.735)-.012,0.));c=mix(c,mo,ra(abs(b-.82)-.055,0.));
      float te1=rr(vec3(u*520.,v*150.,1.)),te2=rr(vec3(u*110.,v*640.,4.));c*=.74+.30*te1+.22*te2;ru=.95;h=(te1+te2-1.)*.00045;}
  else if(m==${id('sabana')}||m==${id('almohada')}){float a=rr(p*vec3(420.,90.,420.)),b=fb3(p*7.);c=vec3(.70,.66,.57)*(.90+.08*a+.10*b);if(m==${id('almohada')}){float s=fract(p.x*17.);c=mix(c,vec3(.12,.24,.40),ra(abs(s-.5)-.045,0.)*.8);}ru=.92;h=(b-.5)*.0022+(a-.5)*.0002;}
  else if(m==${id('tapete')}){vec2 q=vec2(p.x+.62,p.z+.58);float b=fract(q.x*4.2);c=mix(vec3(.33,.070,.050),vec3(.52,.27,.060),ra(abs(b-.5)-.13,0.));c=mix(c,vec3(.035,.13,.15),ra(abs(b-.06)-.05,0.));float f=rr(vec3(q*vec2(170.,520.),1.));float ori=min(q.x,1.42-q.x);c=mix(c,vec3(.55,.46,.32)*(.6+.7*step(.5,fract(q.y*70.))),ra(ori-.045,0.));c*=.66+.6*f;ru=.97;h=f*.0016;}
  else if(m==${id('metal')}){float a=rr(p*vec3(60.,14.,60.)),b=fb3(p*12.);c=mix(vec3(.50,.52,.55),vec3(.30,.20,.13),smoothstep(.62,.80,b)*.6)*(.8+.3*a);me=.85;ru=.30+.30*b;h=(b-.5)*.0010;}
  else if(m==${id('laton')}){float b=fb3(p*30.);c=vec3(.78,.50,.17)*(.75+.35*b);me=1.;ru=.24+.22*b;}
  else if(m==${id('barro')}){float b=fb3(p*22.);c=vec3(.42,.17,.085)*(.7+.55*b);ru=.86;h=(b-.5)*.0012;}
  else if(m==${id('pasta')}){c=vec3(.52,.052,.040);ru=.20;}
  else if(m==${id('tela')}){float a=rr(p*vec3(330.,330.,330.)),b=fb3(p*5.);c=vec3(.050,.078,.130)*(.70+.35*a+.35*b);ru=.95;h=(a-.5)*.0004+(b-.5)*.002;}
  else if(m==${id('cuadro')}){float b=fb3(p*26.);c=vec3(.115,.064,.036)*(.75+.45*b);if(abs(p.y-1.648)<.016&&p.x>1.6)c=vec3(.030,.018,.014);ru=.78;h=(b-.5)*.0008;}
  else if(m==${id('papel')}){/* fotos de la pared, carátula del reloj y bocina del radio */if(p.z<-2.2){vec2 u;float k=-1.;if(p.x<-.55){k=0.;u=(p.xy-vec2(-.72,1.62))/vec2(.30,.38);}else if(p.x<0.){k=1.;u=(p.xy-vec2(-.28,1.74))/vec2(.22,.28);}else{k=2.;u=(p.xy-vec2(.38,1.55))/vec2(.20,.26);}u=clamp(u+.5,0.,1.);c=texture2D(tFotos,vec2((k+u.x)/3.,u.y)).rgb;ru=.18;}
      else if(p.x>-1.){vec2 u=(p.xy-vec2(.285,.566))/.112+.5;c=texture2D(tReloj,clamp(u,0.,1.)).rgb;ru=.16;}else{float s=step(.42,fract(p.y*95.))*step(.42,fract(p.z*95.));c=vec3(.50,.40,.24)*(.35+.75*s);ru=.9;h=-s*.0008;}}
  else{c=vec3(.022,.020,.022);ru=.6;}
}`;
/* fotos de la pared: dibujitos propios, hechos con formas sencillas */
function fotos(){const W=300,H=380,c=document.createElement('canvas');c.width=W*3;c.height=H;const x=c.getContext('2d');const marco=(k,f)=>{x.save();x.translate(k*W,0);x.beginPath();x.rect(0,0,W,H);x.clip();x.fillStyle='#cdb88f';x.fillRect(0,0,W,H);x.beginPath();x.rect(20,20,W-40,H-40);x.clip();f();x.restore();};
  const cara=(X,Y,r,o={})=>{x.fillStyle='#c98d62';x.beginPath();x.ellipse(X,Y,r,r*.95,0,0,7);x.fill();x.fillStyle='#20130c';for(const s of [-1,1]){x.beginPath();x.ellipse(X+s*r*.36,Y-r*.04,r*.085,r*.12,0,0,7);x.fill();}x.fillStyle='#b36c4a';x.beginPath();x.arc(X,Y+r*.17,r*.18,0,7);x.fill();if(o.bigote){x.fillStyle='#a39a90';for(const s of [-1,1]){x.beginPath();x.ellipse(X+s*r*.32,Y+r*.42,r*.36,r*.15,s*.25,0,7);x.fill();}}if(o.gorra){x.fillStyle='#a3271c';x.beginPath();x.ellipse(X,Y-r*.55,r*.98,r*.55,0,Math.PI,0);x.fill();x.beginPath();x.ellipse(X,Y-r*.55,r*1.1,r*.13,0,0,7);x.fill();}if(o.pelo){x.fillStyle='#4a2a18';x.beginPath();x.ellipse(X,Y-r*.45,r*1.02,r*.62,0,Math.PI,0);x.fill();x.beginPath();x.ellipse(X+r*1.0,Y-r*.1,r*.24,r*.5,.3,0,7);x.fill();}};
  marco(0,()=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8fb3bd');g.addColorStop(1,'#cdbb8a');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#35516d';x.beginPath();x.ellipse(120,350,96,110,0,0,7);x.fill();cara(120,190,74,{bigote:1,gorra:1});x.fillStyle='#b97540';x.beginPath();x.ellipse(232,330,46,60,0,0,7);x.fill();x.beginPath();x.ellipse(232,258,42,38,0,0,7);x.fill();x.fillStyle='#7d4a27';for(const s of [-1,1]){x.beginPath();x.ellipse(232+s*42,262,13,30,s*-.25,0,7);x.fill();}x.fillStyle='#f2e2c4';x.beginPath();x.ellipse(232,272,20,15,0,0,7);x.fill();x.fillStyle='#1c110a';for(const s of [-1,1]){x.beginPath();x.arc(232+s*15,252,5,0,7);x.fill();}x.beginPath();x.ellipse(232,266,7,5,0,0,7);x.fill();});
  marco(1,()=>{const g=x.createLinearGradient(0,0,0,H*.62);g.addColorStop(0,'#dd9a55');g.addColorStop(1,'#eed193');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#5d6a80';x.beginPath();x.moveTo(-10,235);x.lineTo(92,96);x.lineTo(112,98);x.lineTo(210,235);x.fill();x.fillStyle='#48546a';x.beginPath();x.moveTo(120,235);x.lineTo(216,128);x.lineTo(232,130);x.lineTo(330,235);x.fill();x.fillStyle='#3f7f8c';x.fillRect(0,232,W,H);x.fillStyle='rgba(255,220,160,.5)';for(let i=0;i<9;i++)x.fillRect(70+i*9,246+i*13,150-i*12,4);x.fillStyle='#3a2415';x.beginPath();x.moveTo(168,300);x.quadraticCurveTo(210,322,252,300);x.lineTo(240,316);x.quadraticCurveTo(210,328,180,316);x.fill();});
  marco(2,()=>{x.fillStyle='#d8bf8d';x.fillRect(0,0,W,H);x.fillStyle='#4d9a63';x.beginPath();x.ellipse(150,372,96,116,0,0,7);x.fill();cara(150,196,80,{pelo:1});x.strokeStyle='#7d2e1c';x.lineWidth=6;x.beginPath();x.arc(150,222,26,.25,2.9);x.stroke();});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
/* las 3:07 */
function caratula(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),C=S/2;x.fillStyle='#f3e8cd';x.fillRect(0,0,S,S);x.fillStyle='#2a1c12';x.textAlign='center';x.textBaseline='middle';x.font='900 66px Marca, sans-serif';for(let i=1;i<=12;i++){const a=i/12*Math.PI*2-Math.PI/2;x.fillText(String(i),C+Math.cos(a)*188,C+Math.sin(a)*188);}
  const ag=(a,l,w)=>{x.save();x.translate(C,C);x.rotate(a);x.beginPath();x.moveTo(-w,26);x.lineTo(-w*.45,-l);x.lineTo(w*.45,-l);x.lineTo(w,26);x.fill();x.restore();};ag((3+7/60)/12*Math.PI*2,112,13);ag(7/60*Math.PI*2,168,9);x.fillStyle='#a3271c';x.beginPath();x.arc(C,C,17,0,7);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}

export async function crearCuarto(ruta='assets/'){
  const j=await (await fetch(ruta+'cuarto.json')).json(),b=await (await fetch(ruta+'cuarto.bin')).arrayBuffer(),n=j.nv;let o=0;
  const P=new Uint16Array(b,o,n*3);o+=n*6;const L=new Uint16Array(b.slice(o,o+n*4));o+=n*4;const D=new Float32Array(b.slice(o,o+n*8));o+=n*8;const I=new Uint32Array(b.slice(o,o+j.ni*4));o+=j.ni*4;const N=new Int8Array(b,o,n*3);o+=n*3;const M=new Uint8Array(b,o,n);
  const F=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)F[i*3+k]=j.lo[k]+P[i*3+k]/65535*(j.hi[k]-j.lo[k]);const Nf=new Float32Array(n*3);for(let i=0;i<n*3;i++)Nf[i]=N[i]/127;const Mf=new Float32Array(n);for(let i=0;i<n;i++)Mf[i]=M[i];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(F,3));g.setAttribute('normal',new THREE.BufferAttribute(Nf,3));g.setAttribute('aLuz',new THREE.BufferAttribute(L,2,true));g.setAttribute('aDib',new THREE.BufferAttribute(D,2));g.setAttribute('aMat',new THREE.BufferAttribute(Mf,1));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
  const carga=(q)=>new Promise((si,no)=>new THREE.TextureLoader().load(`${ruta}luz_${q}.png`,(t)=>{t.colorSpace=THREE.NoColorSpace;t.flipY=true;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;si(t);},undefined,no));
  const [lC,lR,lR2,lV]=await Promise.all(['cielo','rayo','rayo2','vela'].map(carga));
  /* cuánto pone cada luz (color por fuerza) */
  const u={tLC:{value:lC},tLR:{value:lR},tLR2:{value:lR2},tLV:{value:lV},uC:{value:V3()},uR:{value:V3()},uR2:{value:V3()},uV:{value:V3()},tFotos:{value:fotos()},tReloj:{value:caratula()},tEsp:{value:null},uEsp:{value:0},uRes:{value:new THREE.Vector2(1080,1920)},uCorte:{value:-100}};
  const esc=j.luz,id=(q)=>j.materiales.indexOf(q);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});m.userData.u=u;
  m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aLuz,aDib;attribute float aMat;varying vec2 vLuz,vDib;varying float vMat;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLuz=aLuz;vDib=aDib;vMat=aMat;vP=position;').replace('#include <project_vertex>','#include <project_vertex>\n/* paredes del pasillo vistas de canto: no se dibujan (dejaban una rayita sobre la pared) */if(position.z<-2.4&&abs(normal.x)>.9&&(position.x<.3||position.x>1.9||abs(cameraPosition.x-position.x)<.07))gl_Position=vec4(2.,2.,2.,1.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec2 vLuz,vDib;varying float vMat;varying vec3 vP;uniform sampler2D tLC,tLR,tLR2,tLV,tEsp;uniform vec3 uC,uR,uR2,uV;uniform float uEsp,uCorte;uniform vec2 uRes;float gH,gRu,gMe;${RUIDO}${PINTA(id)}
      vec3 luz(sampler2D t,float k){vec3 q=texture2D(t,vLuz).rgb;return q*q*k;}`)
      .replace('#include <color_fragment>','if(vP.y<uCorte)discard;if(cameraPosition.x>1.66&&vP.x>1.60)discard;/* la cocina solo se ve por el hueco de la puerta */if(vP.z<-2.34){vec3 dC=vP-cameraPosition;vec2 qC=cameraPosition.xy+dC.xy*((-2.3-cameraPosition.z)/dC.z);if(qC.x<.76||qC.x>1.64||qC.y>1.94)discard;}gMe=0.;vec3 cP;pinta(int(vMat+.5),vP,vec3(0.),vDib,cP,gRu,gMe,gH);diffuseColor.rgb=cP;')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRu;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gMe;')
      .replace('#include <normal_fragment_maps>','normal=bultos(-vViewPosition,normal,gH);')
      .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );',''))/* las sondas son solo para los personajes */
      .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
        {vec3 lI=luz(tLC,${esc.cielo.toFixed(5)})*uC+luz(tLR,${esc.rayo.toFixed(5)})*uR+luz(tLR2,${esc.rayo2.toFixed(5)})*uR2+luz(tLV,${esc.vela.toFixed(5)})*uV;irradiance+=lI*PI;
          /* lo pulido también devuelve un poco de esa luz */radiance+=lI*mix(.55,.95,gMe);
          if(uEsp>.5&&vP.y<.02&&vP.y>-.02){vec2 su=gl_FragCoord.xy/uRes;vec3 nv=normalize(normal),ng=normalize(vNormal);vec2 de=(nv.xy-ng.xy)*.10;float am=gRu*.030;vec3 e=vec3(0.);float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;for(int i=0;i<9;i++){float q=sqrt((float(i)+.5)/9.),a=float(i)*2.39996+ph;e+=min(texture2D(tEsp,vec2(1.-su.x,su.y)+de+vec2(cos(a),sin(a)*1.9)*q*am).rgb,vec3(6.));}radiance=e/9.;}}`);};
  const me=new THREE.Mesh(g,m);me.castShadow=me.receiveShadow=true;return {m:me,u,med:j.medidas,id};}
