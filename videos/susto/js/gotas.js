/* Gotas en el vidrio. Primero se calcula cómo bajan (se quedan pegadas, se juntan, se sueltan de golpe y van en zigzag, como en los videos medidos)
   y después se dibujan como lentes: cada gota muestra el cuarto de cabeza y más chiquito. El vidrio está un poco empañado y cada gota que baja lo limpia. */
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const v=(x)=>({value:x}),V2=(a,b)=>new THREE.Vector2(a,b),A=9/16;/* todo se mide en altos de pantalla: y de 0 a 1, x de 0 a 9/16 */
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

/* ---------- cómo bajan ---------- [desde, hasta]: segundos de la historia; se guarda cada 1/60 */
export function simulaGotas({semilla=7,desde=-7,hasta=3.3}={}){let k=0;const R=()=>azar(semilla*17.3+(k++)*1.6180339);const dt=1/60,N=Math.round((hasta-desde)/dt);
  const G=[],perlas=[],rastro=[],cu=Array.from({length:N+1},()=>[]);
  /* perlitas de agua que no se mueven: nacen y se borran cuando una gota les pasa encima */
  for(let i=0;i<1500;i++){const r=lerp(.0016,.0085,Math.pow(R(),2.6));perlas.push({x:lerp(-.03,A+.03,R()),y:lerp(-.03,1.03,R()),r,a:desde-1,b:99,s:R()});}
  const nace=(t,x,y,r)=>{G.push({x,y,r,v:0,t,quieta:lerp(.2,3.2,R()),d:R()*6.28,s:R(),ult:y,la:0,viva:true,est:0});};
  for(let i=0;i<62;i++)nace(desde,lerp(-.02,A+.02,R()),lerp(0,1.05,R()),lerp(.011,.034,Math.pow(R(),1.5)));
  /* rejilla para borrar perlitas sin revisar todas */const nx=16,ny=28,rej=Array.from({length:nx*ny},()=>[]),ce=(x,y)=>cl(Math.floor((x+.03)/(A+.06)*nx),0,nx-1)+nx*cl(Math.floor((y+.03)/1.06*ny),0,ny-1);perlas.forEach((p,i)=>rej[ce(p.x,p.y)].push(i));
  for(let n=0;n<=N;n++){const t=desde+n*dt;
    if(R()<dt*10)nace(t,lerp(-.02,A+.02,R()),lerp(.05,1.05,R()),lerp(.008,.024,Math.pow(R(),1.8)));/* pega una gota nueva */
    for(const g of G){if(!g.viva)continue;g.est+=dt;
      /* pegada hasta que pesa mucho o se cansa; luego baja de golpe */const lim=lerp(.022,.033,g.s);
      if(g.v<.004){g.quieta-=dt*(g.r>lim?6:1)*(g.r>.016?1:.25);if(g.quieta<0){g.meta=lerp(.10,.52,Math.pow(R(),1.3))*Math.min(1.35,g.r/.026);g.dura=lerp(.25,1.5,R());g.v=.0045;}}
      if(g.meta){g.v+=(g.meta-g.v)*Math.min(1,dt*7);g.dura-=dt;if(g.dura<0){g.v*=1-Math.min(1,dt*16);if(g.v<.006){g.meta=0;g.v=0;g.quieta=lerp(.15,1.9,R());}}}
      if(g.v>0){/* zigzag: busca el camino mojado y las gotas vecinas */g.d+=(R()-.5)*dt*26;const la=Math.sin(g.d)*g.v*.30;g.la=lerp(g.la,la,.25);const x0=g.x,y0=g.y;g.x+=g.la*dt;g.y-=g.v*dt;g.r-=g.v*dt*.0085;
        rastro.push([x0,y0,g.x,g.y,g.r*.80,t]);
        /* deja perlitas en el camino */if(g.ult-g.y>g.r*lerp(1.5,4.2,g.s)&&R()<.75){const r=g.r*lerp(.16,.36,R());perlas.push({x:g.x+(R()-.5)*g.r*.5,y:g.y+g.r*1.25,r,a:t+.02,b:99,s:R()});rej[ce(g.x,g.y+g.r*1.25)].push(perlas.length-1);g.r-=r*.05;g.ult=g.y;}
        const c=ce(g.x,g.y);for(const q of [c,c-1,c+1,c-nx,c+nx])for(const i of rej[q]||[]){const p=perlas[i];if(p.b<99||p.a>t)continue;const dx=p.x-g.x,dy=p.y-(g.y-g.r*.2);if(dx*dx+dy*dy<(g.r+p.r*.4)**2){p.b=t;g.r=Math.cbrt(g.r**3+p.r**3*.8);}}}
      if(g.y<-.05||g.r<.005)g.viva=false;}
    /* dos gotas que se tocan se vuelven una */
    for(let i=0;i<G.length;i++){const a=G[i];if(!a.viva)continue;for(let j=i+1;j<G.length;j++){const b=G[j];if(!b.viva)continue;const dx=a.x-b.x,dy=(a.y-b.y)*.9;if(dx*dx+dy*dy<((a.r+b.r)*.86)**2){const g=a.v>=b.v?a:b,o=g===a?b:a;g.r=Math.min(.043,Math.cbrt(a.r**3+b.r**3));g.x=lerp(g.x,o.x,.25*Math.min(1,o.r/g.r));o.viva=false;g.junta=t;if(!g.meta){g.quieta=Math.min(g.quieta,.25);}}}}
    for(const g of G)if(g.viva)cu[n].push(g.x,g.y,g.r*Math.min(1,.55+g.est*9)*(1+.18*Math.exp(-g.est*16)*Math.sin(g.est*60)),g.v,g.s,g.junta?Math.exp(-(t-g.junta)*9):0);
    if(n%30===0)for(let i=G.length-1;i>=0;i--)if(!G[i].viva)G.splice(i,1);}
  return {desde,hasta,dt,cu,perlas,rastro};}

export function crearGotas(r,w,h,sim){
  const cua=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);return g;};
  const BUF=RT(w,h),RAS=RT(w/2,h/2),P1=RT(w/6,h/6),P2=RT(w/6,h/6),SAL=RT(w,h),PRO=RT(w,h);
  const cam=new THREE.Camera(),S=new THREE.Scene(),SR=new THREE.Scene();const uT=v(0);
  /* cada gota se dibuja como un bultito: guarda hacia dónde dobla la luz (xy) y qué tan llena está */
  const VG=`attribute vec4 aP;attribute vec4 aQ;varying vec2 vP;varying float vS,vR;uniform float uT;void main(){float r=aP.z,vi=1.;float ve=0.;
      #ifdef PERLA
      vi=step(aQ.x,uT)*step(uT,aQ.y);r*=vi;
      #else
      ve=clamp(aP.w*2.2,0.,1.);
      #endif
      vec2 p=position.xy*1.12;vP=p;vS=aQ.z;vR=ve;vec2 q=p*r*vec2(1.-.10*ve,1.10+.42*ve)*(1.+vec2(-.12,.16)*aQ.w);
      vec2 c=aP.xy+q;gl_Position=vec4(c.x/${A.toFixed(5)}*2.-1.,c.y*2.-1.,0.,1.);}`;
  const FG=`varying vec2 vP;varying float vS,vR;void main(){vec2 p=vP;/* contorno: panza abajo, punta arriba si va bajando, y nunca un círculo perfecto */float an=atan(p.x,p.y);p.x*=1.+(.20+.38*vR)*smoothstep(-.2,1.,p.y)*(.5+vR*.5);p*=1.+.050*sin(an*2.+vS*40.)+.035*sin(an*3.+vS*90.);float d=length(p);if(d>1.)discard;
      float al=smoothstep(1.,.93,d);float z=sqrt(max(1.-d*d,0.));vec2 n=p*(.35+.65*d*d);gl_FragColor=vec4(n*al,al,al*(1.-z));}`;
  const mezcla={transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
  /* perlitas quietas */{const n=sim.perlas.length,a=new Float32Array(n*4),b=new Float32Array(n*4);sim.perlas.forEach((p,i)=>{a.set([p.x,p.y,p.r,0],i*4);b.set([p.a,p.b,p.s,0],i*4);});const g=cua();g.setAttribute('aP',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('aQ',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({defines:{PERLA:1},uniforms:{uT},vertexShader:VG,fragmentShader:FG.replace('gl_FragColor=vec4(n*al,al,al*(1.-z));','gl_FragColor=vec4(n*al,al,al);'),...mezcla}));m.frustumCulled=false;m.renderOrder=0;S.add(m);}
  /* gotas que se mueven */const MX=420,ap=new THREE.InstancedBufferAttribute(new Float32Array(MX*4),4),aq=new THREE.InstancedBufferAttribute(new Float32Array(MX*4),4),gm=cua();gm.setAttribute('aP',ap);gm.setAttribute('aQ',aq);
  {const m=new THREE.Mesh(gm,new THREE.ShaderMaterial({uniforms:{uT},vertexShader:VG,fragmentShader:FG.replace('gl_FragColor=vec4(n*al,al,al*(1.-z));','gl_FragColor=vec4(n*al,al,al);'),...mezcla}));m.frustumCulled=false;m.renderOrder=1;S.add(m);}
  /* el camino limpio que deja cada gota: se vuelve a empañar poco a poco */
  {const n=sim.rastro.length,a=new Float32Array(n*4),b=new Float32Array(n*2);sim.rastro.forEach((q,i)=>{a.set(q.slice(0,4),i*4);b.set(q.slice(4),i*2);});const g=cua();g.setAttribute('aL',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('aW',new THREE.InstancedBufferAttribute(b,2));g.instanceCount=n;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT},vertexShader:`attribute vec4 aL;attribute vec2 aW;uniform float uT;varying float vA,vX;void main(){float e=uT-aW.y;vA=e<0.?0.:exp(-e/3.2);vX=position.x;vec2 d=aL.zw-aL.xy;float l=length(d);d=l>1e-7?d/l:vec2(0.,-1.);vec2 n=vec2(-d.y,d.x);vec2 c=mix(aL.xy,aL.zw,position.y*.5+.5)+d*position.y*.002+n*position.x*aW.x*(e<0.?0.:1.);gl_Position=vec4(c.x/${A.toFixed(5)}*2.-1.,c.y*2.-1.,0.,1.);}`,
      fragmentShader:'varying float vA,vX;void main(){float a=vA*smoothstep(1.,.55,abs(vX));gl_FragColor=vec4(a);}',transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor}));m.frustumCulled=false;SR.add(m);}
  const mat=(u,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vUv;'+fs,depthTest:false,depthWrite:false,toneMapped:false}),q=new FullScreenQuad(),pasa=(m,t)=>{q.material=m;r.setRenderTarget(t);q.render(r);};
  /* el cuarto en chiquito: es lo que se ve adentro de cada gota */
  const mP=mat({tA:v(null),uP:v(V2(0,0))},`uniform sampler2D tA;uniform vec2 uP;void main(){vec3 s=vec3(0.);float w=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 o=vec2(float(i),float(j));float g=exp(-dot(o,o)/7.);s+=min(texture2D(tA,vUv+o*uP).rgb,vec3(14.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
  /* vidrio empañado: revuelve la luz y la levanta un poco; el camino de las gotas queda limpio */
  const mV=mat({tA:v(null),tR:v(RAS.texture),tP:v(P2.texture),uB:v(0),uLR:v(new THREE.Color()),uAm:v(new THREE.Color()),uN:v(1),uPx:v(V2(1/w,1/h))},`uniform sampler2D tA,tR,tP;uniform float uB,uN;uniform vec3 uLR,uAm;uniform vec2 uPx;void main(){float ca=texture2D(tR,vUv).r;vec3 sc=texture2D(tA,vUv).rgb,su=texture2D(tP,vUv).rgb;float em=(1.-ca*.92)*uN;vec3 c=mix(sc,su*.95+uAm*.40+uLR*uB*.022,em*.55);gl_FragColor=vec4(min(c,vec3(30.)),1.);}`);
  /* la gota: una lente que enseña el cuarto de cabeza y con mucho ángulo */
  const mG=mat({tG:v(BUF.texture),tP:v(P2.texture),uB:v(0),uLR:v(new THREE.Color()),uAm:v(new THREE.Color())},`uniform sampler2D tG,tP;uniform float uB;uniform vec3 uLR,uAm;void main(){vec4 g=texture2D(tG,vUv);float a=g.b;if(a<.004){gl_FragColor=vec4(0.);return;}vec2 n=g.rg/max(a,1e-3);float d=clamp(length(n),0.,1.);
      vec2 u=vec2(.5,.50)-n*vec2(.50,.46)+(vUv-.5)*.22;vec3 l=texture2D(tP,clamp(u,.004,.996)).rgb*1.35;
      /* orilla oscura arriba (ve el piso de afuera) y clara abajo (ve el cielo) */float bo=smoothstep(.55,1.,d);l*=mix(1.,.10,bo);l+=uAm*(.06+2.3*pow(d,4.)*smoothstep(.20,-.80,n.y));
      /* brillos: el relámpago viene de atrás de la cámara: pinta una ventanita arriba de cada gota y una luna abajo */float br=smoothstep(.17,.06,length((n-vec2(-.30,.44))*vec2(1.,.72))),lu=smoothstep(.70,.88,d)*smoothstep(1.,.93,d)*smoothstep(.05,-.80,n.y);
      l+=(uLR*uB*1.1+uAm*3.4)*br+(uLR*uB*.60+uAm*1.2)*lu;gl_FragColor=vec4(min(l,vec3(12.))*a,a);}`);
  /* desenfoque redondo en dos pasadas: anillos grandes y luego un disco chico que tapa los huecos */
  const D1=RT(w/2,h/2),D2=RT(w/2,h/2),D3=RT(w/2,h/2),D4=RT(w/2,h/2),GOT=RT(w,h);
  const mR=mat({tI:v(null),uP:v(V2(0,0)),uR:v(1)},`uniform sampler2D tI;uniform vec2 uP;uniform float uR;void main(){vec4 s=texture2D(tI,vUv);float w=1.;for(int k=1;k<=4;k++){int n=k*7;for(int i=0;i<28;i++){if(i>=n)break;float a=6.28318*(float(i)+.5*float(k))/float(n);s+=texture2D(tI,vUv+vec2(cos(a),sin(a))*uP*uR*float(k)/4.);w+=1.;}}gl_FragColor=s/w;}`);
  const redondo=(tex,ra,a,b)=>{const m=mR.uniforms;m.uP.value.set(1/w,1/h);m.tI.value=tex;m.uR.value=Math.max(ra,.7);pasa(mR,a);m.tI.value=a.texture;m.uR.value=Math.max(ra*.20,.5);pasa(mR,b);return b.texture;};
  const mZ=mat({tF:v(null),tFb:v(null),tL:v(null),tLb:v(null),uF:v(0),uL:v(0)},`uniform sampler2D tF,tFb,tL,tLb;uniform float uF,uL;void main(){vec3 f=mix(texture2D(tF,vUv).rgb,texture2D(tFb,vUv).rgb,uF);vec4 l=mix(texture2D(tL,vUv),texture2D(tLb,vUv),uL);gl_FragColor=vec4(f*(1.-l.a)+l.rgb,1.);}`);
  /* t: segundo de la noche · color: la escena · o: {b: rayo, LR, am: luz del cielo, em: qué tan empañado, f: 0 = enfoca el vidrio, 1 = enfoca adentro, radio: puntos} */
  function pinta(t,color,o){uT.value=t;const y=cl((t-sim.desde)/sim.dt,0,sim.cu.length-1.001),i=Math.floor(y),L=sim.cu[i],n=Math.min(MX,L.length/6),fr=(y-i)*sim.dt;for(let k=0;k<n;k++){const j=k*6;ap.array.set([L[j],L[j+1]-L[j+3]*fr,L[j+2],L[j+3]],k*4);aq.array.set([0,0,L[j+4],L[j+5]],k*4);}ap.needsUpdate=aq.needsUpdate=true;gm.instanceCount=n;
    const cc=r.getClearColor(new THREE.Color()),ca=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(BUF);r.clear();r.render(S,cam);r.setRenderTarget(RAS);r.clear();r.render(SR,cam);r.setClearColor(cc,ca);
    mP.uniforms.tA.value=color;mP.uniforms.uP.value.set(4/w,4/h);pasa(mP,P1);mP.uniforms.tA.value=P1.texture;mP.uniforms.uP.value.set(6/w*1.4,6/h*1.4);pasa(mP,P2);
    for(const m of [mV,mG]){const c=m.uniforms;c.uB.value=o.b;c.uLR.value.copy(o.LR);c.uAm.value.copy(o.am);}mV.uniforms.tA.value=color;mV.uniforms.uN.value=o.em??1;pasa(mV,SAL);pasa(mG,GOT);
    const ra=o.radio*h/1920,rf=ra*(1-o.f),rl=ra*o.f*.86,z=mZ.uniforms;z.tF.value=SAL.texture;z.tL.value=GOT.texture;z.uF.value=ss(.5,2.2,rf);z.uL.value=ss(.5,2.2,rl);z.tFb.value=rf>.5?redondo(SAL.texture,rf,D1,D2):SAL.texture;z.tLb.value=rl>.5?redondo(GOT.texture,rl,D3,D4):GOT.texture;pasa(mZ,PRO);return PRO.texture;}
  return {pinta,BUF};}
