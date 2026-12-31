/* La tormenta: un solo viento para todo, el relámpago que parpadea, el árbol que se mece, la lluvia y el cielo.
   Los números salen de videos reales medidos (personajes/estudio/APRENDIDO.md): las ramas se mecen de 0.13 a 0.5 veces por segundo,
   el viento cruza de un lado al otro y un relámpago son varios destellos en el mismo lugar. */
import * as THREE from 'three';
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const V3=(...a)=>new THREE.Vector3(...a),TAU=Math.PI*2;

/* ---------- el viento ---------- suma de ondas que viajan; x = metros en la dirección del viento, c = metros por segundo */
const C=7,ON=[[.13,.55,.3],[.21,.62,2.1],[.27,.95,4.0],[.39,.60,1.2],[.50,.42,5.1],[.93,.20,.7],[1.7,.12,3.3],[3.1,.07,2.4]];
/* ráfagas: suben y bajan en unos segundos. Aquí se escribe cuándo sopla fuerte cada momento de la historia */
let RAF=[[0,.55]];export const ponRafagas=(r)=>{RAF=r;};
export const rafaga=(t)=>{if(t<=RAF[0][0])return RAF[0][1];for(let i=1;i<RAF.length;i++)if(t<RAF[i][0]){const u=(t-RAF[i-1][0])/(RAF[i][0]-RAF[i-1][0]);return lerp(RAF[i-1][1],RAF[i][1],u*u*(3-2*u));}return RAF[RAF.length-1][1];};
/* fuerza del viento en el punto x (0 = calma, 1 = ráfaga normal, 2 = ventarrón) */
export function viento(t,x=0){const q=t-x/C;let v=0;for(const [f,a,p] of ON)v+=a*Math.sin(TAU*f*q+p);return rafaga(q)*(1+.62*v);}
/* cuánto se dobla algo que tiene su propio ritmo (f0 = veces por segundo, z = freno): respuesta exacta de un resorte a cada onda, así sirve para cualquier instante */
export function mece(t,x,f0,z){const q=t-x/C;let v=0;for(const [f,a,p] of ON){const r=f/f0,re=1-r*r,im=2*z*r,m=1/Math.hypot(re,im),d=Math.atan2(im,re);v+=a*m*Math.sin(TAU*f*q+p-d);}return rafaga(q-.12/f0)*(1+.62*v);}

/* ---------- el relámpago ---------- cada uno: {t, golpes:[[retraso, brillo, dibujo]], dir} ; brillo como en el video real: uno fuerte y dos más flojos */
export function destello(rayos,t){let b=0,cual=-1,dib=0,mx=0;rayos.forEach((r,i)=>{for(const [d,f,g] of r.golpes){const u=t-r.t-d;if(u<0)continue;const e=f*(u<.012?u/.012:Math.exp(-(u-.012)/(r.cae??.075))+.10*Math.exp(-u/.45));b+=e;if(e>mx){mx=e;cual=i;dib=g;}}});return {b,cual,dib};}

/* ---------- el árbol pelón ---------- ramas en 3D que se doblan con el viento; su sombra es la que hace las garras */
export function crearArbol({semilla=5,alto=3.6,pos=[0,0,0],nivel=7}={}){
  const R=[];let k=0;const rnd=()=>azar(semilla*13.7+(k++)*1.913);
  /* cada rama: punto de arranque sobre la rama madre, dirección en reposo, largo, grueso */
  const crece=(madre,dir,largo,grueso,n)=>{const id=R.length,N=n<=1?4:6,pt=[];let d=dir.clone(),p=V3();const cur=V3(rnd()-.5,(rnd()-.5)*.6,rnd()-.5).multiplyScalar(n>=nivel-1?.10:.34);const seg=[];
    for(let i=0;i<N;i++){d.addScaledVector(cur,.5).addScaledVector(V3(rnd()-.5,rnd()-.42,rnd()-.5),n>=nivel-1?.10:.30).normalize();seg.push(d.clone());}
    R.push({madre,seg,l:largo/N,r0:grueso,r1:grueso*(n<=1?.25:.62),n,f:lerp(2.1,.30,Math.pow(n/nivel,.8))*(.85+.3*rnd()),fase:rnd()*2,x:0});
    if(n<=0)return;const hijos=n>=nivel-1?3:n>2?3:2;
    for(let h=0;h<hijos;h++){const punta=h===0,u=punta?1:lerp(.38,.92,rnd()),i=Math.min(N-1,Math.floor(u*N-1e-6)),b=seg[i];const e=V3(rnd()-.5,rnd()-.5,rnd()-.5).normalize();const lat=e.clone().addScaledVector(b,-e.dot(b)).normalize();const ab=punta?.32:lerp(.75,1.15,rnd());const nd=b.clone().multiplyScalar(Math.cos(ab)).addScaledVector(lat,Math.sin(ab));nd.y+=n>3?.16:.02;nd.normalize();
      crece([id,u],nd,largo*lerp(.62,.82,rnd())*(punta?1:.9),grueso*(punta?.62:.46),n-1);}};
  crece(null,V3(.08,1,.03).normalize(),alto*.36,alto*.045,nivel);
  /* malla: cada tramo es un tubito de 6 lados; se recalcula cuando se mueve */
  const L=6,cu=R.reduce((a,r)=>a+(r.seg.length+1),0),P=new Float32Array(cu*L*3),N=new Float32Array(cu*L*3),I=[];let q=0;for(const r of R){r.ini=q;for(let i=0;i<r.seg.length;i++)for(let j=0;j<L;j++){const a=q+i*L+j,b=q+i*L+(j+1)%L;I.push(a,b,a+L,b,b+L,a+L);}q+=(r.seg.length+1)*L;}
  const g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(P,3),an=new THREE.BufferAttribute(N,3);g.setAttribute('position',ap);g.setAttribute('normal',an);g.setIndex(I);g.boundingSphere=new THREE.Sphere(V3(0,alto*.6,0),alto*2);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x0d1016,roughness:1}));m.position.set(...pos);m.frustumCulled=false;
  /* el viento sopla hacia +x (y un poco a +z); w = eje en el que gira cada rama */
  const eje=V3(.25,0,-1).normalize(),qt=new THREE.Quaternion(),qv=new THREE.Quaternion(),d=V3(),a=V3(),b=V3(),c=V3(),up=V3(.31,.05,.95).normalize();
  function mueve(t){for(const r of R){const M=r.madre?R[r.madre[0]]:null;const p=r.p||(r.p=r.seg.map(()=>V3()).concat([V3()]));const Q=r.q||(r.q=new THREE.Quaternion());
      if(M){const s=r.madre[1]*M.seg.length,i=Math.min(M.seg.length-1,Math.floor(s-1e-6));p[0].lerpVectors(M.p[i],M.p[i+1],s-i);Q.copy(M.q);}else{p[0].set(0,0,0);Q.identity();}
      const x=p[0].x+pos[0],do_=lerp(.085,.016,Math.pow(r.n/nivel,.6))*(mece(t-r.fase*.08,x,r.f,.16));qv.setFromAxisAngle(eje,-do_);Q.premultiply(qv);
      for(let i=0;i<r.seg.length;i++){qt.setFromAxisAngle(eje,-do_*.28*(i+1));d.copy(r.seg[i]).applyQuaternion(Q).applyQuaternion(qt);p[i+1].copy(p[i]).addScaledVector(d,r.l);}
      for(let i=0;i<=r.seg.length;i++){const u=i/r.seg.length,ra=lerp(r.r0,r.r1,u);a.subVectors(p[Math.min(i+1,r.seg.length)],p[Math.max(i-1,0)]).normalize();b.crossVectors(a,up).normalize();c.crossVectors(a,b);const o=r.ini+i*L;for(let j=0;j<L;j++){const e=j/L*TAU,s=Math.sin(e),k2=Math.cos(e),z=(o+j)*3;N[z]=b.x*k2+c.x*s;N[z+1]=b.y*k2+c.y*s;N[z+2]=b.z*k2+c.z*s;P[z]=p[i].x+N[z]*ra;P[z+1]=p[i].y+N[z+1]*ra;P[z+2]=p[i].z+N[z+2]*ra;}}}
    ap.needsUpdate=true;an.needsUpdate=true;}
  return {m,mueve,ramas:R.length,tri:I.length/3};}

/* ---------- el cielo y el rayo que se ve por la ventana ---------- una pared grande, lejos, con nubes iluminadas por dentro */
const RUI=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
export function crearCielo(){
  const u={uT:{value:0},uB:{value:0},uD:{value:0},uC:{value:V3(.30,.52,0)}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(34,20),new THREE.ShaderMaterial({uniforms:u,fog:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float uT,uB,uD;uniform vec3 uC;${RUI}
    /* el canal del rayo: línea quebrada que se parte en dos por cada nivel (desplazamiento a la mitad); uD cambia el dibujo entre golpes */
    float canal(vec2 p,float x0,float s,float am,float an){float x=x0,f=2.2,a=am;for(int i=0;i<6;i++){float y=p.y*f+s*7.3;float i0=floor(y),q=fract(y);x+=a*(mix(h1(vec2(i0,s+float(i)*3.1)),h1(vec2(i0+1.,s+float(i)*3.1)),q)-.5);f*=2.05;a*=.52;}return an/(abs(p.x-x)+an*.55);}
    void main(){vec2 p=(v-.5)*vec2(34.,20.);float al=v.y;vec2 w=vec2(uT*.35,uT*.02);
      float c=fb(p*.16+w*.5),c2=fb(p*.42+w+c*1.6);float nu=smoothstep(.25,.85,c*.62+c2*.5);
      vec3 co=mix(vec3(.010,.020,.046),vec3(.030,.050,.095),nu)*mix(1.25,.75,al);
      float d=length((p-uC.xy)*vec2(.8,1.));float luz=exp(-d*.20)*(.35+1.05*nu*nu)+.16*nu;co+=uB*luz*vec3(.50,.70,1.)*.62;
      if(uB>.004){float s=1.+uD;vec2 q=(p-uC.xy)*.16;float dentro=smoothstep(.62,.30,q.y);float r=canal(q,0.,s,.30,.0050)*dentro;
        /* dos ramales que nacen del canal y se apagan */
        for(int i=0;i<3;i++){float fi=float(i);float y0=.22-.26*fi-.05*uD;float k=(y0-q.y);if(k>0.){float lado=mod(fi+floor(uD),2.)<.5?1.:-1.;r+=canal(q-vec2(lado*k*(.62+.2*fi),0.),0.,s+4.+fi,.26,.0017)*smoothstep(.55,.0,k)*.55;}}
        co+=min(r,16.)*uB*vec3(.80,.88,1.)*1.25;}
      gl_FragColor=vec4(co,1.);}`}));m.frustumCulled=false;
  return {m,poner(t,b,dib,cx,cy){u.uT.value=t;u.uB.value=b;u.uD.value=dib;if(cx!==undefined)u.uC.value.set(cx,cy,0);}};}

/* ---------- la lluvia ---------- cada gota cae a su velocidad; el largo de su raya depende de cuánto tiempo está abierta la cámara (dv = segundos de la historia por cuadro) */
export function crearLluvia({n=2600,caja=[[-9,-.4,-6],[-2.35,5.2,6]],r=.0011,semilla=3}={}){
  const A=new Float32Array(n*4),B=new Float32Array(n*2);const [a,b]=caja;for(let i=0;i<n;i++){A[i*4]=lerp(a[0],b[0],azar(semilla+i*1.7));A[i*4+1]=azar(semilla+i*2.9+.3);A[i*4+2]=lerp(a[2],b[2],azar(semilla+i*3.7+.6));A[i*4+3]=lerp(5.6,8.4,azar(semilla+i*5.3+.9));B[i*2]=lerp(.7,1.5,azar(semilla+i*7.1));B[i*2+1]=azar(semilla+i*9.7);}
  const g=new THREE.InstancedBufferGeometry(),s=new THREE.SphereGeometry(1,8,8);g.index=s.index;g.setAttribute('position',s.attributes.position);g.setAttribute('normal',s.attributes.normal);g.setAttribute('aG',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('aH',new THREE.InstancedBufferAttribute(B,2));g.instanceCount=n;g.boundingSphere=new THREE.Sphere(V3(0,2,0),40);
  const u={uT:{value:0},uDv:{value:.012},uY:{value:new THREE.Vector2(a[1],b[1])},uVi:{value:V3(1.6,0,.5)},uL:{value:new THREE.Color(.1,.14,.22)},uR:{value:r},uCam:{value:V3()}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 aG;attribute vec2 aH;uniform float uT,uDv,uR;uniform vec2 uY;uniform vec3 uVi;varying vec3 vN,vV;varying float vA;
      void main(){float H=uY.y-uY.x,y=uY.x+mod(aG.y*H-uT*aG.w,H);vec3 ve=uVi+vec3(0.,-aG.w,0.);float L=length(ve)*uDv;vec3 d=normalize(ve),c=vec3(aG.x,y,aG.z);c.xz+=uVi.xz*(uY.y-y)/aG.w;float ra=uR*aH.x;
        vec3 e1=normalize(cross(d,vec3(.3,.1,1.))),e2=cross(d,e1);vec3 p=position;float es=max(L*.5,ra);vec3 w=c+e1*p.x*ra+e2*p.z*ra+d*(p.y*es);vec4 mv=viewMatrix*vec4(w,1.);
        vN=normalize(mat3(viewMatrix)*(e1*normal.x+e2*normal.z+d*normal.y*ra/es));vV=normalize(-mv.xyz);vA=min(1.,ra*2.2/es);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vN,vV;varying float vA;uniform vec3 uL;void main(){float f=1.-abs(dot(normalize(vN),vV));gl_FragColor=vec4(uL*(.35+1.8*f*f)*mix(vA,1.,.10),1.);}`}));m.frustumCulled=false;
  return {m,u,poner(t,dv,luz,vi){u.uT.value=t;u.uDv.value=dv;u.uL.value.copy(luz);if(vi)u.uVi.value.copy(vi);}};}
