/* El lente mojado: la ola que tapa y destapa la pantalla en un corte, y las gotas que caen en el vidrio y resbalan.
   Es una pasada aparte sobre el cuadro ya terminado (canvas 2D → WebGL2 → canvas 2D). Todo depende solo de t. */
import {cl,lerp,ss,azar} from '../../../personajes/v2/sdf.js';
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tx;uniform float uT,uNiv,uEsp,uFilm,uOnda,uMug;uniform vec2 uBar;uniform vec3 uAgua,uLuz;uniform vec4 uG[24];uniform int uN;
const float A=16./9.;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.55+n2(p*2.03+7.1)*.28+n2(p*4.1+3.7)*.17;}
vec2 gr(vec2 p){float e=.03;return vec2(fb(p+vec2(e,0))-fb(p-vec2(e,0)),fb(p+vec2(0,e))-fb(p-vec2(0,e)))/(2.*e);}
vec3 T(vec2 u,float l){return textureLod(tx,clamp(u,.002,.998),l).rgb;}
void main(){vec2 P=vec2(v.x,v.y*A);vec3 c=T(v,0.);float lb=length(uBar);if(lb>.002){c=vec3(0.);float z=0.,mi=max(log2(lb*1920./30.),0.),ru=h1(gl_FragCoord.xy*.37)-.5;for(int i=0;i<30;i++){float k=(float(i)+.5+ru)/30.-.5,p=1.-k*k*1.6;c+=T(v+k*uBar,mi)*p;z+=p;}c/=z;}
  /* película de agua que escurre después de la ola */
  if(uFilm>.002){float s=n2(vec2(P.x*13.,P.y*1.3+uT*3.2)),s2=n2(vec2(P.x*31.,P.y*2.2+uT*5.));float f=smoothstep(.48,.85,s*.7+s2*.4)*uFilm;vec2 g=gr(vec2(P.x*9.,P.y*1.4+uT*3.2));c=mix(c,T(v+g*vec2(.030,.012)*f,1.2)*mix(vec3(1.),uAgua*1.5+.25,.35*f)+uLuz*.05*f,clamp(f*1.6,0.,1.));}
  /* gotas pegadas al lente: cada una voltea la imagen, como una lupita */
  for(int i=0;i<uN;i++){vec4 g=uG[i];vec2 q=(P-g.xy)/g.z;q.y*=q.y>0.?.80:1.08;q.x*=1.+.22*max(q.y,0.);float r=length(q);if(r<1.12&&g.w>.01){float a=smoothstep(1.,.90,r)*g.w,z=sqrt(max(1.-r*r,0.));vec2 u=(g.xy-q*g.z*(1.4+1.9*(1.-z)))/vec2(1.,A);vec3 d=T(u,1.0)*(.92+.30*smoothstep(-.9,.9,-q.y))*mix(vec3(1.),uAgua*1.3+.35,uMug*.6);d*=1.-.45*smoothstep(.70,1.,r)*smoothstep(-.4,.9,q.y);d+=uLuz*(smoothstep(.26,.05,length(q-vec2(-.34,.42)))*.95+smoothstep(.93,.80,r)*smoothstep(.62,.86,r)*smoothstep(.2,-.9,q.y)*.30);c*=1.-.28*g.w*smoothstep(1.12,.98,length(q-vec2(.05,-.06)))*(1.-a);c=mix(c,d,a);}}
  /* la ola: crestas con pico, luz que entra por arriba, burbujas de todos tamaños (más cerca de la orilla) y espuma */
  float px=P.x+.018*sin(P.x*9.+uT*8.),cr=1.-abs(sin(px*4.6+uT*4.2)),cr2=1.-abs(sin(px*10.7-uT*6.7+1.3));float S=uNiv*A+uOnda*(.060*(cr*cr-.4)+.026*(cr2*cr2-.4)+.050*(n2(vec2(P.x*3.6+uT*2.6,uT*1.7))-.5)+.012*(n2(vec2(P.x*17.-uT*5.,uT*3.))-.5)),d=S-P.y;
  if(d>-.06&&uNiv>-.05){vec2 q=P*vec2(3.4,2.6)+vec2(uT*.7,-uT*2.2),g=gr(q),g2=gr(q*2.7+4.);float dn=smoothstep(0.,.016,d),hon=1.-exp(-max(d,0.)*1.9),arr=exp(-max(d,0.)*2.6);vec2 u=v+(g*vec2(.060,.040)+g2*vec2(.012,.008))*dn*(.5+.5*uEsp);u.y+=.06*exp(-max(d,0.)*22.)*dn;
    vec3 b=T(u,.8+3.0*uEsp),ab=exp(-(1.-uAgua)*(1.0+2.6*uEsp)*(.40+hon));float ra=n2(vec2(P.x*5.5+P.y*1.6-uT*.35,1.7))*.6+n2(vec2(P.x*13.+P.y*3.6+uT*.5,4.))*.4;vec3 lu=uAgua*mix(vec3(1.95),vec3(1.55,1.62,1.72),uMug)+vec3(.05,.05,.04)*(1.-uMug),fo=uAgua*mix(.55,.40,uMug);
    vec3 w=mix(fo,lu,clamp(arr*.85+.12*fb(q*.8),0.,1.));w*=1.+.55*(ra-.45)*(.35+.65*arr);w=mix(b*ab,w,clamp(uMug*.42+uEsp*(.62+.36*hon),0.,.98));float ca=pow(1.-abs(fb(q*1.25+g*.35+vec2(0.,uT*1.1))*2.-1.),9.);w+=lu*ca*.42*(.25+.75*arr)*(1.-.4*uMug);
    if(uMug>.5)for(int k=0;k<2;k++){float fk=float(k),es=10.+fk*13.;vec2 s=P*es+vec2(fk*5.3+uT*(1.+fk),-uT*(4.+fk*5.)),i=floor(s),f=fract(s)-.5;float a=h1(i+fk*29.+3.),R=.07+.20*fract(a*13.7);f-=(vec2(fract(a*31.7),fract(a*57.1))-.5)*.5;f*=mat2(cos(a*40.),-sin(a*40.),sin(a*40.),cos(a*40.));f.y*=1.+1.3*fract(a*91.);float r=length(f)/R+.35*(n2(f*9.+a*50.)-.5);w*=1.-.50*smoothstep(1.,.45,r)*step(.62,a);}
    for(int k=0;k<4;k++){float fk=float(k),es=4.2+fk*fk*3.4;vec2 s=P*es+vec2(fk*3.7+.25*sin(P.y*9.+uT*6.+fk),-uT*(3.4+fk*3.6)),i=floor(s),f=fract(s)-.5;float a=h1(i+fk*17.),b1=fract(a*7.31),R=.05+.30*b1*b1*b1+.05*fk*.3;f-=(vec2(fract(a*31.7),fract(a*57.1))-.5)*(1.-2.2*R);float um=mix(.93,.52,arr)+.05*float(k==0),r=length(f)/R;if(a>um&&r<1.){vec2 z=f/R;float e=smoothstep(1.,.90-.05*fk,r),bo=smoothstep(.50,.97,r);vec3 bb=mix(w*1.12+lu*.05,T(v-z*.05,2.),.18*(1.-uMug)*(1.-uEsp));bb+=lu*(bo*(.30+.45*smoothstep(-.2,1.,z.y))+smoothstep(.36,.06,length(z-vec2(-.30,.38)))*1.1);bb*=1.-.35*smoothstep(.1,1.,-z.y)*bo;w=mix(w,bb,e*.92);}}
    c*=1.-.34*smoothstep(-.060,0.,d)*(1.-dn);c=mix(c,w,dn);
    /* la orilla */
    float va=n2(vec2(P.x*8.+uT*3.,uT)),l=exp(-pow((d-.004)/(.0028+.0050*va),2.));float e1=n2(vec2(P.x*60.+uT*5.,d*88.)),e2=n2(vec2(P.x*24.-uT*4.,d*40.+3.)),an=(.020+.070*n2(vec2(P.x*6.-uT*2.,uT*1.3)))*(.7+.9*uMug),es=smoothstep(.34,.70,e1*.55+e2*.60)*smoothstep(an,an*.15,d)*step(0.,d);vec3 ce=mix(vec3(.97,.99,1.),uAgua*1.15+vec3(.46,.44,.40),uMug);c=mix(c,ce*(.80+.25*e1),es*.88);c+=uLuz*l*(.18+.80*va*va);}
  o=vec4(c,1.);}`;
export function crearMojado(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true}),sh=(t,s)=>{const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(q));return q;},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);const U=(n)=>g.getUniformLocation(p,n);
  /* e: {t,niv,esp,film,onda,mug,agua,luz,gotas:[[x,y,r,k]…]} */
  return {pintar(c,e){g.viewport(0,0,w,h);g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);for(const [n,v] of [['uT',e.t],['uNiv',e.niv],['uEsp',e.esp],['uFilm',e.film],['uOnda',e.onda],['uMug',e.mug]])g.uniform1f(U(n),v);g.uniform2f(U('uBar'),...(e.bar||[0,0]));g.uniform3f(U('uAgua'),...e.agua);g.uniform3f(U('uLuz'),...e.luz);const a=new Float32Array(96);e.gotas.slice(0,24).forEach((q,i)=>a.set(q,i*4));g.uniform4fv(U('uG'),a);g.uniform1i(U('uN'),Math.min(24,e.gotas.length));g.drawArrays(g.TRIANGLES,0,3);g.finish();return cv;}};}

/* ---------- qué pasa en cada momento ---------- */
const CAFE=[.44,.275,.115],AZUL=[.26,.62,.84],VERDE=[.55,.62,.36];
/* olas que tapan la pantalla en un corte: [empieza a subir, tapa todo = corte, termina de bajar, color, mugre] */
export const OLAS=[[11.72,11.93,12.22,CAFE,1],[47.26,47.50,47.84,AZUL,.12],[53.80,54.00,54.24,CAFE,.8]];
/* gotas que caen en el lente: [t, cuántas, semilla, mugre, dura] */
const GOTAS=[[.17,11,3,0,1.6],[12.18,9,8,1,.95],[16.24,14,5,1,1.0],[31.10,6,17,0,.9],[47.98,10,21,0,1.3],[49.08,5,29,0,.8]];
/* cuando la cámara va muy rápido, la imagen se barre en esa dirección. [desde, hasta, cuánto] */
const RAPIDO=[[2.90,3.15,1],[3.15,3.42,1],[16.12,16.44,.5],[16.68,17.0,.5],[20.0,20.36,.45],[21.66,21.92,.85],[27.46,27.68,.8],[44.58,44.90,.85]];
export function barrido(t,cam){const b=RAPIDO.find(([a,c])=>t>=a&&t<c);if(!b)return null;const e=.008,q=(u)=>cl(u,b[0]+1e-4,b[1]-1e-4),a=cam(q(t-e)),c=cam(q(t+e)),dt=q(t+e)-q(t-e)||1e-3,di=Math.hypot(a[0]-a[3],a[1]-a[4],a[2]-a[5]),fo=a[6]*Math.PI/180,al=2*di*Math.tan(fo/2),an=(k,i)=>Math.atan2(k[3+i]-k[i],Math.abs(k[5]-k[2])+1e-4),v=[0,1].map(i=>((an(c,i)-an(a,i))/fo+(c[i]-a[i])/al)/dt*(i?1:16/9)),k=.70/30*b[2]*ss(0,.03,Math.min(t-b[0]+.012,b[1]-t+.012)),L=Math.hypot(v[0],v[1])*k,m=L>.60?.60/L:1;return L*m<.004?null:[v[0]*k*m,v[1]*k*m];}
export function mojado(t,bar=null){const e={t,niv:-1,esp:0,film:0,onda:1,mug:0,agua:AZUL,luz:[1,.98,.94],gotas:[],bar};let on=!!bar;
  for(const [a,b,c,col,m] of OLAS)if(t>a&&t<c+.45){on=true;e.agua=col;e.mug=m;if(t<b){const u=(t-a)/(b-a);e.niv=-.06+1.16*u**1.7;e.esp=ss(.30,.95,u);e.onda=1.1*(1-.5*u);}else{const u=(t-b)/(c-b);e.niv=u<1?1.10-1.20*(1-(1-u)**1.8):-1;e.esp=1-ss(.02,.42,u);e.onda=1.3;e.film=ss(0,.35,u)*(1-ss(c,c+.45,t));}}
  for(const [t0,n,se,m,du] of GOTAS){const u=t-t0;if(u<0||u>du)continue;on=true;if(m>e.mug)e.mug=m;if(m)e.agua=CAFE;for(let i=0;i<n;i++){const a=azar(se+i*3.1),b=azar(se+i*5.7+1),c=azar(se+i*7.9+2),q=azar(se+i*2.3+4),v=u-q*.09;if(v<0)continue;const r=(.011+.036*c*c)*(1+.45*Math.exp(-v*16)),pe=Math.max(0,v-.10-.35*b),y=(.16+.80*b)*16/9-(.10+9*r)*pe*pe*1.6-.010*pe;e.gotas.push([.04+.92*a+.004*Math.sin(pe*14+i),y,r*(1-.35*ss(du*.5,du,u)),ss(0,.035,v)*(1-ss(du*(.55+.40*c),du,u))]);}}
  return on?e:null;}
