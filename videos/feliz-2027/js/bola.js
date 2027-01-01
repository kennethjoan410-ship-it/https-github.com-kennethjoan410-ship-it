/* La bola de espejos con el 2027 en globos dorados. Cada espejito refleja la fiesta por su lado: por eso unos se prenden y otros no mientras gira. */
import * as THREE from 'three';
import {azar,malla} from '../../../personajes/v2/sdf.js';
import {geoDe} from '../../../personajes/v2/materiales.js';
import {FIESTA,FILAS,U,V3,v} from './luces.js';
import {RB} from './guion.js';
const PI=Math.PI,TAU=PI*2;
/* distancia exacta a la orilla de un dibujo en blanco y negro */
function distancia(M,W,H){const INF=1e9,pasa=(f,n,d,vv,z)=>{let k=0;vv[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<n;q++){let s;do{const p=vv[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);}while(s<=z[k]&&--k>-1);k++;vv[k]=q;z[k]=s;z[k+1]=INF;}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=vv[k];d[q]=(q-p)*(q-p)+f[p];}};
  const una=(quiere)=>{const D=new Float64Array(W*H);for(let i=0;i<W*H;i++)D[i]=(M[i]>.5)===quiere?0:INF;const N=Math.max(W,H),f=new Float64Array(N),d=new Float64Array(N),a=new Int32Array(N),z=new Float64Array(N+1);for(let x=0;x<W;x++){for(let y=0;y<H;y++)f[y]=D[y*W+x];pasa(f,H,d,a,z);for(let y=0;y<H;y++)D[y*W+x]=d[y];}for(let y=0;y<H;y++){for(let x=0;x<W;x++)f[x]=D[y*W+x];pasa(f,W,d,a,z);for(let x=0;x<W;x++)D[y*W+x]=d[x];}return D;};
  const A=una(false),B=una(true),o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=Math.sqrt(A[i])-Math.sqrt(B[i]);return o;}
/* un número inflado como globo metálico: alto en metros */
export function globoNumero(txt,alto,paso=.0034){const W=260,H=300,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.font='800 300px Marca';x.textAlign='center';x.fillStyle='#fff';x.fillText(txt,W/2,258);const d=x.getImageData(0,0,W,H).data,M=new Float32Array(W*H);for(let i=0;i<W*H;i++)M[i]=d[i*4+3]/255;
  const s0=distancia(M,W,H),E=alto/215,sd=(a,b)=>{const px=a/E+W/2-.5,py=150.5-b/E-.5;const i=Math.min(W-2,Math.max(0,Math.floor(px))),j=Math.min(H-2,Math.max(0,Math.floor(py))),u=Math.min(1,Math.max(0,px-i)),w=Math.min(1,Math.max(0,py-j));return ((s0[j*W+i]*(1-u)+s0[j*W+i+1]*u)*(1-w)+(s0[(j+1)*W+i]*(1-u)+s0[(j+1)*W+i+1]*u)*w)*E;};
  let mx=0;for(const q of s0)mx=Math.max(mx,q);const D=mx*E*.96,h=D*.95;const suave=(a,b)=>{const e=.0016;return (sd(a,b)*2+sd(a+e,b)+sd(a-e,b)+sd(a,b+e)+sd(a,b-e))/6;};
  const f=(a,b,z)=>{const q=Math.max(D-suave(a,b),0),k=z*D/h;return (Math.sqrt(q*q+k*k)-D)*.9;};const ax=.62*alto/2+.03,ay=alto/2+.022;const g=geoDe(malla(f,[-ax,-ay,-h-.008],[ax,ay,h+.008],paso));g.userData.ancho=x.measureText(txt).width*E;return g;}

export function crearBola(){
  const g=new THREE.Group(),gira=new THREE.Group();g.add(gira);
  /* ---------- espejitos ---------- */
  const L=[];for(let f=0;f<FILAS;f++){const la=((f+.5)/FILAS-.5)*PI,n=Math.max(3,Math.floor(2*FILAS*Math.cos(la)+.5));for(let k=0;k<n;k++)L.push([la,((k+.5)/n-.5)*TAU,f,k]);}
  const s=PI*RB/FILAS,ge=new THREE.PlaneGeometry(s*.955,s*.955),t=new THREE.InstancedMesh(ge,new THREE.ShaderMaterial({uniforms:{uFD:U.uFD,uFC:U.uFC,uK:v(1),uCa:v(V3())},toneMapped:false,
    vertexShader:'attribute float aR;varying vec3 vN,vW,vT,vB;varying vec2 vU;varying float vR;void main(){vU=uv;vR=aR;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(m)*vec3(0.,0.,1.));vT=normalize(mat3(m)*vec3(1.,0.,0.));vB=normalize(mat3(m)*vec3(0.,1.,0.));gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vN,vW,vT,vB;varying vec2 vU;varying float vR;uniform float uK;uniform vec3 uCa;${FIESTA}
      void main(){vec3 V=normalize(uCa-vW),N=normalize(vN);vec2 e=vU-.5;vec2 b=smoothstep(.40,.50,abs(e))*sign(e);N=normalize(N+.55*(b.x*normalize(vT)+b.y*normalize(vB)));float nv=max(dot(N,V),0.);vec3 R=reflect(-V,N);
      vec3 c=fiesta(R)*mix(vec3(.90,.93,1.),vec3(1.),pow(1.-nv,4.));c+=vec3(.050,.056,.085)*(.35+.65*vR);c*=.72+.56*vR;
      /* uno que otro espejito se prende parejo, como destello */c*=1.-.45*smoothstep(.43,.50,max(abs(e.x),abs(e.y)));gl_FragColor=vec4(c*uK,1.);}`}),L.length);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),aR=new Float32Array(L.length);L.forEach(([la,o,f,k],i)=>{const a=azar(f*31.7+k*3.1),b=azar(f*17.3+k*7.7);E.set(-la+(a-.5)*.055,o+(b-.5)*.055,0);M.compose(V3(Math.sin(o)*Math.cos(la),Math.sin(la),Math.cos(o)*Math.cos(la)).multiplyScalar(RB),Q.setFromEuler(E),V3(1,1,1));t.setMatrixAt(i,M);aR[i]=azar(f*5.1+k*11.3);});ge.setAttribute('aR',new THREE.InstancedBufferAttribute(aR,1));t.frustumCulled=false;gira.add(t);
  const neg=new THREE.Mesh(new THREE.SphereGeometry(RB*.984,48,32),new THREE.MeshBasicMaterial({color:'#0b0d14'}));gira.add(neg);
  const met=new THREE.MeshPhysicalMaterial({color:'#c9ced8',metalness:1,roughness:.25});const tapa=new THREE.Mesh(new THREE.CylinderGeometry(.034,.050,.036,28),met);tapa.position.y=RB+.008;g.add(tapa);const aro=new THREE.Mesh(new THREE.TorusGeometry(.016,.0042,10,24),met);aro.position.y=RB+.040;g.add(aro);const hilo=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,7,8),new THREE.MeshStandardMaterial({color:'#9aa3b5',metalness:.7,roughness:.4}));hilo.position.y=RB+3.54;g.add(hilo);
  /* ---------- 2027 en globos dorados ---------- */
  const oro=new THREE.ShaderMaterial({uniforms:{uFD:U.uFD,uFC:U.uFC,uCa:v(V3()),uT:v(0)},toneMapped:false,vertexShader:'varying vec3 vN,vW,vP;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vN,vW,vP;uniform vec3 uCa;uniform float uT;${FIESTA}float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){vec3 V=normalize(uCa-vW),N=normalize(vN);float or=smoothstep(.030,.004,abs(vP.z));/* arruguitas cerca de la costura */vec3 q=vP*vec3(70.,70.,30.);vec3 ar=vec3(r3(q),r3(q+11.),r3(q+23.))-.5;N=normalize(N+ar*(.10+.42*or));float nv=max(dot(N,V),0.);vec3 R=reflect(-V,N),F=mix(vec3(1.,.70,.23),vec3(1.),pow(1.-nv,5.));
      vec3 e=fiesta(R)+.5*fiesta(normalize(R+.25*N));vec3 c=F*(e*.80+vec3(.30,.27,.24)*(.30+.70*smoothstep(-.5,.9,R.y))+vec3(.42,.36,.30)*pow(max(dot(R,V),0.),2.));c*=1.-.35*or;gl_FragColor=vec4(c,1.);}`});
  const num=new THREE.Group();g.add(num);const ND=[...'2027'].map((c,i)=>{const m=new THREE.Mesh(NUM[c]||(NUM[c]=globoNumero(c,.215)),oro);m.frustumCulled=false;const h=new THREE.Group();h.add(m);num.add(h);return h;});
  const r=RB+.062;function poner(t,cam){gira.rotation.y=U.uGi.value;t&&0;const q=g.worldToLocal(V3().copy(cam.position));num.rotation.y=Math.atan2(q.x,q.z);ND.forEach((h,i)=>{const a=(i-1.5)*.455;h.position.set(Math.sin(a)*r*1.06,-.018+.006*Math.sin(t*2.1+i*1.3),Math.cos(a)*r);h.rotation.set(.04*Math.sin(t*1.7+i),a*.62+.10*Math.sin(t*1.9+i*1.1),.035*Math.sin(t*2.3+i*2));});for(const m of [t_,oro])m.uniforms.uCa.value.copy(cam.position);oro.uniforms.uT.value=t;}
  const t_=t.material;return {g,poner,num,espejos:t};}
const NUM={};
