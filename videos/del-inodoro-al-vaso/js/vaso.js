/* El vaso: vidrio de verdad (orillas que doblan la luz, fondo grueso, borde que brilla) y la luz que junta el agua sobre la mesa.
   El agua de adentro la dibuja Clara (clara.js), porque ella y el agua del vaso son el mismo líquido. Medidas en metros; origen: centro de la base, sobre la mesa. */
import * as THREE from 'three';
import {ENV} from './agua.js';
const V2=(...a)=>new THREE.Vector2(...a),V3=(...a)=>new THREE.Vector3(...a),v=(x)=>({value:x});
export const VASO={rb:.128,rt:.160,alto:.385,grueso:.0075,fondo:.034};
/* radio de adentro a cierta altura */
export const radio=(y,V=VASO)=>V.rb+(V.rt-V.rb)*(y/V.alto)-V.grueso;

export function crearVaso(agua,V=VASO){const G=agua.G,pt=[],R=(y)=>V.rb+(V.rt-V.rb)*y/V.alto,ro=.014,e=V.grueso;pt.push(V2(.0001,0),V2(V.rb-ro,0));for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;pt.push(V2(V.rb-ro+Math.sin(a)*ro,ro-Math.cos(a)*ro));}for(let i=1;i<=14;i++){const y=ro+(V.alto-ro-e/2)*i/14;pt.push(V2(R(y),y));}for(let i=1;i<=8;i++){const a=i/8*Math.PI;pt.push(V2(R(V.alto)-e/2+Math.cos(a)*e/2,V.alto-e/2+Math.sin(a)*e/2));}for(let i=1;i<=14;i++){const y=lerp(V.alto-e/2,V.fondo+.012,i/14);pt.push(V2(R(y)-e,y));}for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;pt.push(V2(R(V.fondo)-e-.012+Math.cos(a)*.012,V.fondo+.012-Math.sin(a)*.012));}pt.push(V2(.0001,V.fondo));
  const ge=new THREE.LatheGeometry(pt,120);
  const u={uT:G.uT,uRes:G.uRes,tC:G.tC,tD:G.tD,uSolC:G.uSolC,uAmA:G.uAmA,uSol:G.uSol,uNf:G.uNf,uFf:G.uFf,uFon:v(V.fondo),uAl:v(V.alto),uIv:v(new THREE.Matrix4())};
  const mat=(lado)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,toneMapped:false,side:lado,depthWrite:lado!==THREE.BackSide,uniforms:{...u,uAt:v(lado===THREE.BackSide?1:0)},vertexShader:'out vec3 vP,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'precision highp float;precision highp int;'+ENV+`in vec3 vP,vN,vL;out vec4 oC;uniform sampler2D tC,tD;uniform vec2 uRes;uniform vec3 uSolC,uAmA,uSol;uniform float uT,uFon,uAl,uAt,uNf,uFf;
      void main(){vec3 d=normalize(vP-cameraPosition),n=normalize(vN);if(uAt>.5)n=-n;float c=clamp(-dot(n,d),0.,1.);vec2 us=gl_FragCoord.xy/uRes;vec3 vn=(viewMatrix*vec4(n,0.)).xyz;float ba=smoothstep(uFon+.004,uFon-.006,vL.y),or=smoothstep(.36,.12,c);
        /* la pared dobla poquito; la orilla y el fondo grueso, mucho */
        vec2 k=us-vn.xy*vec2(uRes.y/uRes.x,1.)*(.006+.050*or+.055*ba*(1.-uAt));vec3 bg=textureLod(tC,clamp(k,.002,.998),ba*1.5+or*.8).rgb;vec3 dr=refract(d,n,.66);
        vec3 col=bg*mix(vec3(1.),vec3(.80,.91,.90),or);col=mix(col,env(normalize(dr+vec3(0.,.25,0.)))*vec3(.55,.68,.68),max(or*.42,ba*.30*(1.-uAt)));col*=1.-.30*smoothstep(.20,.05,c);
        vec3 rf=reflect(d,n);float f=fres(c);vec3 re=env(rf);float to=uAt>.5?.45:1.;col=mix(col,re,min(f*1.5,.85)*to);col+=max(env(reflect(d,normalize(n+vec3(.02,.03,0.))))-2.,0.)*.035*to;
        /* el borde de arriba y las curvas del fondo prenden brillitos */
        float bo=smoothstep(uAl-.010,uAl-.003,vL.y)+.7*smoothstep(.016,.004,vL.y)+.6*smoothstep(.010,.0,abs(vL.y-uFon));col+=bo*(uSolC*.16*pow(max(dot(rf,-uSol),0.),6.)+uAmA*.16*(.3+f))*to;col+=uSolC*pow(max(dot(rf,-uSol),0.),160.)*3.*to;
        oC=vec4(col,1.);}`});
  const atras=new THREE.Mesh(ge,mat(THREE.BackSide)),frente=new THREE.Mesh(ge,mat(THREE.FrontSide));for(const m of [atras,frente])m.frustumCulled=false;
  return {atras,frente,poner(p,t,visible=true){for(const m of [atras,frente]){m.position.set(...p);m.visible=visible;m.rotation.set(0,0,0);}}};}
const lerp=(a,b,k)=>a+(b-a)*k;

/* ---------- la luz sobre la mesa ----------
   Se tiran miles de rayos de sol sobre el vaso, se doblan al entrar y al salir del agua (cada color un poquito distinto) y se cuenta dónde caen.
   dist(x,y,z) = forma del líquido con vidrio (negativo adentro), en metros con origen en la base del vaso. Devuelve una hoja que multiplica la luz de la mesa. */
export function luzMesa(dist,sol,{lado=1.5,n=300,rayos=260,alto=.62,ancho=.24,cx=.16,cz=.36,amb=.34}={}){
  const L=V3(...sol).normalize(),E=.0016,nor=(p)=>{const a=dist(p[0]+E,p[1],p[2])-dist(p[0]-E,p[1],p[2]),b=dist(p[0],p[1]+E,p[2])-dist(p[0],p[1]-E,p[2]),c=dist(p[0],p[1],p[2]+E)-dist(p[0],p[1],p[2]-E),l=Math.hypot(a,b,c)||1;return [a/l,b/l,c/l];};
  const dob=(d,m,k)=>{const c=-(d[0]*m[0]+d[1]*m[1]+d[2]*m[2]),q=1-k*k*(1-c*c);if(q<0){const r=2*c;return {d:[d[0]+r*m[0],d[1]+r*m[1],d[2]+r*m[2]],e:true};}const s=k*c-Math.sqrt(q);return {d:[d[0]*k+m[0]*s,d[1]*k+m[1]*s,d[2]*k+m[2]*s]};};
  const D=[0,1,2].map(()=>new Float32Array(n*n)),S=new Float32Array(n*n),luz=[L.x,L.y,L.z];
  /* plano de salida de los rayos, perpendicular al sol */
  const ej=V3(1,0,0).addScaledVector(L,-L.x).normalize(),ek=V3().crossVectors(L,ej),ce=V3(0,alto/2,0),pon=(A,x,z,w)=>{const a=(x-cx)/lado*n+n/2-.5,b=(z-cz)/lado*n+n/2-.5,i=Math.floor(a),j=Math.floor(b),fa=a-i,fb=b-j;if(i<0||j<0||i>=n-1||j>=n-1)return;A[j*n+i]+=w*(1-fa)*(1-fb);A[j*n+i+1]+=w*fa*(1-fb);A[(j+1)*n+i]+=w*(1-fa)*fb;A[(j+1)*n+i+1]+=w*fa*fb;};
  const paso=.62/rayos;for(let a=0;a<rayos;a++)for(let b=0;b<rayos;b++){const o=ce.clone().addScaledVector(ej,(a+.5-rayos/2)*paso).addScaledVector(ek,(b+.5-rayos/2)*paso).addScaledVector(L,-.7);let p=[o.x,o.y,o.z],s=0,hit=false;for(let i=0;i<70;i++){const q=dist(p[0],p[1],p[2]);if(q<.0008){hit=true;break;}s=Math.max(q,.001);p=[p[0]+luz[0]*s,p[1]+luz[1]*s,p[2]+luz[2]*s];if(p[1]<-.02)break;}
    if(!hit)continue;{const k=(0-p[1])/luz[1];pon(S,p[0]+luz[0]*k,p[2]+luz[2]*k,1);}
    for(let c=0;c<3;c++){const io=[1.325,1.336,1.352][c];let m=nor(p),r=dob(luz,m,1/io),q=[...p],d=r.d,w=.92;for(let re=0;re<3;re++){let ok=false;q=[q[0]+d[0]*.003,q[1]+d[1]*.003,q[2]+d[2]*.003];for(let i=0;i<60;i++){const g=-dist(q[0],q[1],q[2]);if(g<.0008){ok=true;break;}const st_=Math.max(g,.001);q=[q[0]+d[0]*st_,q[1]+d[1]*st_,q[2]+d[2]*st_];}
        if(!ok||q[1]<.002){w*=.5;break;}m=nor(q).map(x=>-x);r=dob(d,m,io);d=r.d;if(!r.e)break;w*=.9;}
      if(d[1]<-.05){const k=-q[1]/d[1];if(k>=0)pon(D[c],q[0]+d[0]*k,q[2]+d[2]*k,w);}}}
  /* un rayo sin estorbos deja esto en cada cuadrito */
  const base=(lado/n)**2*Math.abs(L.y)/(paso*paso),I=new Float32Array(n*n*4);const bl=(A,k=1)=>{let B=A;for(let z=0;z<k;z++){const T=new Float32Array(n*n);for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){let s=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)s+=B[(j+y)*n+i+x]*(x?1:2)*(y?1:2);T[j*n+i]=s/16;}B=T;}return B;};
  const Sb=bl(S,2),Db=D.map(x=>bl(x,1));for(let i=0;i<n*n;i++){const so=Math.max(0,1-Math.min(1,Sb[i]/base));for(let c=0;c<3;c++)I[i*4+c]=amb+(1-amb)*(so+Math.min(Db[c][i]/base,9));I[i*4+3]=1;}
  const t=new THREE.DataTexture(I,n,n,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  const me=new THREE.Mesh(new THREE.PlaneGeometry(lado,lado),new THREE.ShaderMaterial({uniforms:{tI:v(t),uT:v(0),uK:v(1)},toneMapped:false,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,polygonOffset:true,polygonOffsetFactor:-2,
    vertexShader:'varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tI;uniform float uT,uK;varying vec2 u;void main(){vec2 q=u+.0035*vec2(sin(u.y*42.+uT*2.1)+.6*sin(u.x*63.-uT*2.7),cos(u.x*38.+uT*1.8)+.6*sin(u.y*57.+uT*2.3));vec3 c=texture2D(tI,q).rgb;vec2 b=min(u,1.-u);float o=smoothstep(0.,.08,min(b.x,b.y));gl_FragColor=vec4(mix(vec3(1.),c,o*uK),1.);}`}));
  me.rotation.x=-Math.PI/2;me.renderOrder=5;me.position.set(cx,.0015,cz);return me;}
