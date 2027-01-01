/* La luz de la fiesta: lo que se ve reflejado en lo brillante (bola, globos, papelitos) y los puntos de luz que avienta la bola de espejos. */
import * as THREE from 'three';
export const v=(x)=>({value:x}),V3=(...a)=>new THREE.Vector3(...a);
/* sombras con orilla suave: 14 lecturas en vez de 5 (antes de compilar nada) */
{const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',i=C[k].indexOf('shadow = (\n'),j=C[k].indexOf(') * 0.2;',i);if(i>0&&j>0)C[k]=C[k].slice(0,i)+'shadow=0.;for(int i=0;i<14;i++)shadow+=texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(i,14,phi)*radius,shadowCoord.z));shadow/=14.;'+C[k].slice(j+8);}
/* lo que comparten todos: luz de los cohetes (dirección y color), giro de la bola y dónde está */
export const U={uFD:v(V3(0,.3,-1).normalize()),uFC:v(V3()),uGi:v(0),uBo:v(V3()),uPu:v(1)};
/* los tres reflectores que le pegan a la bola */
export const LAMPARAS=[V3(-.55,.42,.72).normalize(),V3(.78,.20,.60).normalize(),V3(-.20,-.30,.93).normalize()];
export const COLOR=['vec3(1.,.86,.62)','vec3(.24,.86,1.)','vec3(1.,.36,.80)'];
export const FILAS=30;
const g3=(p)=>`vec3(${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)})`;
export const FIESTA=`uniform vec3 uFD,uFC;
  float lo(vec3 d,vec3 l,float k){return exp((dot(d,l)-1.)*k);}
  vec3 fiesta(vec3 d){vec3 c=mix(vec3(.060,.036,.022),mix(vec3(.040,.046,.110),vec3(.006,.010,.040),smoothstep(0.,.7,d.y)),smoothstep(-.12,.06,d.y));
    float az=atan(d.x,d.z);c+=vec3(1.,.58,.24)*2.3*pow(max(0.,sin(az*15.)),6.)*exp(-pow((d.y-.20-.16*abs(d.x))*13.,2.));
    c+=${COLOR[0]}*(5.4*lo(d,${g3(LAMPARAS[0])},75.)+.34*lo(d,${g3(LAMPARAS[0])},5.));c+=${COLOR[1]}*(4.2*lo(d,${g3(LAMPARAS[1])},85.)+.20*lo(d,${g3(LAMPARAS[1])},6.));c+=${COLOR[2]}*(3.8*lo(d,${g3(LAMPARAS[2])},80.)+.16*lo(d,${g3(LAMPARAS[2])},6.));
    c+=uFC*(2.1*lo(d,uFD,30.)+.34*lo(d,uFD,4.));return c;}`;
/* puntos de luz: para una dirección r que sale de la bola, qué espejito la mandó ahí y de qué color */
export const PUNTOS=`uniform float uGi;
  float hp(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec4 casilla(vec3 n){const float F=${FILAS}.;float la=asin(clamp(n.y,-.9999,.9999)),f=floor((la/3.14159265+.5)*F),lc=((f+.5)/F-.5)*3.14159265,nc=max(3.,floor(2.*F*cos(lc)+.5)),o=atan(n.x,n.z),k=floor((o/6.2831853+.5)*nc),oc=((k+.5)/nc-.5)*6.2831853;return vec4(sin(oc)*cos(lc),sin(lc),cos(oc)*cos(lc),hp(vec2(f*1.7+.3,k*2.3+.7)));}
  float punto(vec3 r,vec3 l,float ra){vec3 n=normalize(r+l);float c=cos(uGi),s=sin(uGi);vec4 q=casilla(vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z));vec3 w=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);vec3 rc=2.*dot(w,l)*w-l;float a=length(r-rc);return smoothstep(ra,ra*.50,a)*(.35+.95*q.w)*step(.02,dot(w,l));}
  vec3 puntos(vec3 r){return ${COLOR.map((c,i)=>`${c}*punto(r,${g3(LAMPARAS[i])},${[.050,.046,.046][i]})`).join('+')};}`;
/* imagen que proyecta la luz de la bola (se usa como «diapositiva» del reflector, con sombras de verdad) */
export function crearPuntos(r,T=1024){const rt=new THREE.WebGLRenderTarget(T,T,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}),u={uGi:U.uGi,uMa:v(new THREE.Matrix3()),uTa:v(1)};
  const S=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 q;uniform mat3 uMa;uniform float uTa;${PUNTOS}void main(){vec3 r=normalize(uMa*vec3(q*uTa,-1.));gl_FragColor=vec4(puntos(r)+vec3(.012,.010,.016),1.);}`}));m.frustumCulled=false;S.add(m);const c=new THREE.Camera(),o=new THREE.Object3D(),c2=new THREE.PerspectiveCamera();
  return {tex:rt.texture,dibuja(luz){c2.position.copy(luz.position);c2.up.set(0,1,0);c2.lookAt(luz.target.position);c2.updateMatrixWorld();u.uMa.value.setFromMatrix4(c2.matrixWorld);u.uTa.value=Math.tan(luz.angle);r.setRenderTarget(rt);r.render(S,c);}};}
