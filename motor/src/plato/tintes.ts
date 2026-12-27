/* Los programas que pintan el plató (GLSL ES 3.0). */
const LIN = `vec3 lin(vec3 s){return s*(s*(s*.305306011+.682171111)+.012522878);}`;
/** neblina: más espesa abajo; el color cambia según hacia dónde se ve */
const NIEBLA = `
uniform vec3 uNieA,uNieB; uniform vec4 uNie; // color abajo, color arriba; densidad, base, alto, tope
vec3 colorNiebla(vec3 dir){return mix(uNieA,uNieB,smoothstep(-.55,.35,dir.z));}
float cuantaNiebla(vec3 a,vec3 b,float d){
  float h=max(uNie.z,.01); float za=(a.z-uNie.y)/h, zb=(b.z-uNie.y)/h; float dz=zb-za;
  float m=abs(dz)<.001?exp(-za):(exp(-za)-exp(-zb))/dz;
  return min(uNie.w,1.-exp(-d*uNie.x*m));
}`;
/** qué tan prendida está la ciudad en ese punto: la ola sale de un centro */
const PRENDE = `
uniform vec4 uEnc; uniform vec2 uEnc2; // centro, radio, ancho; mínimo, brillo del frente
float prende(vec2 p,out float fr){ if(uEnc.w<=0.){fr=0.;return 1.;} float d=distance(p,uEnc.xy)-uEnc.z; fr=exp(-d*d/(uEnc.w*uEnc.w))*uEnc2.y; return mix(uEnc2.x,1.,smoothstep(uEnc.w*.5,-uEnc.w*.5,d)); }`;
/** el dibujo que está parado en el lugar: para su sombra y su reflejo */
const CARTA = `
uniform sampler2D uCarta; uniform vec3 uCP,uCU,uCV; uniform vec4 uCB; uniform float uCOn;
vec4 veCarta(vec3 o,vec3 d,float lod,float mas){
  vec3 n=cross(uCU,uCV); float k=dot(d,n); if(abs(k)<1e-4)return vec4(0.);
  float t=dot(uCP-o,n)/k; if(t<.004||t>mas)return vec4(0.);
  vec3 q=o+d*t-uCP; vec2 uv=(vec2(dot(q,uCU),dot(q,uCV))-uCB.xy)/uCB.zw;
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec4(0.);
  return textureLod(uCarta,uv,lod+t*1.2);
}`;

export const VS_MUNDO = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 c; layout(location=3) in vec4 l; layout(location=4) in vec4 m;
uniform mat4 uPV; uniform vec4 uBoc,uOnda; uniform vec3 uMueve; uniform vec3 uTrae;
out vec3 vP; out vec3 vN; flat out vec3 vC; out vec3 vL; flat out vec4 vM; out float vK;
void main(){
  vec3 P=p+uTrae; vec3 N=n.xyz; int tipo=int(m.w*255.+.5); vK=0.;
  if(tipo==1){vec2 d=P.xy-uBoc.xy; float r=length(d)/uBoc.z; float k=1.-smoothstep(.5,1.,r);
    float o=sin(r*uOnda.y-uOnda.z)*uOnda.x*smoothstep(1.,.8,r); P.z+=uBoc.w*k+o; vK=r;
    N=normalize(N-vec3(d/max(length(d),.01)*(cos(r*uOnda.y-uOnda.z)*uOnda.x*uOnda.y/uBoc.z),0.));}
  else if(tipo==2)P+=uMueve;
  vP=P; vN=N; vC=c.rgb; vL=l.rgb; vM=m; gl_Position=uPV*vec4(P,1.);
}`;
export const FS_MUNDO = `#version 300 es
precision highp float; precision highp int;
in vec3 vP; in vec3 vN; flat in vec3 vC; in vec3 vL; flat in vec4 vM; in float vK;
uniform vec3 uCam; uniform float uTope,uT; uniform samplerCube uEnv; uniform vec4 uOnda; uniform vec3 uAnillo; uniform vec4 uAro; // orilla de la bocina: centro, hasta dónde llega y cuánto brilla
uniform vec4 uLuzP[4]; uniform vec3 uLuzC[4];
uniform vec4 uSuelo; // sombra de contacto: x, y, z del suelo, radio
${LIN}${NIEBLA}${CARTA}${PRENDE}
out vec4 o;
void main(){
  float fr; float pr=prende(vP.xy,fr);
  vec3 N=normalize(vN),V=uCam-vP; float d=length(V); V/=d; float nv=dot(N,V); if(nv<0.){N=-N;nv=-nv;}
  vec3 base=lin(vC); vec3 L=vL*vL*uTope*(pr+fr*.8); float ro=vM.x,me=vM.y,em=vM.z*vM.z*40.*(pr*pr+fr); int tipo=int(vM.w*255.+.5);
  if(uAro.w<1.){ float r=length(vP.xy-uAro.xy),k=mix(uAro.w,1.,smoothstep(uAro.z+3.2,uAro.z+3.8,r)); em*=k; L*=mix(1.,k,smoothstep(uAro.z-.6,uAro.z,r)); }
  vec3 vivo=vec3(0.);
  for(int i=0;i<4;i++){ if(uLuzP[i].w<=0.)continue; vec3 q=uLuzP[i].xyz-vP; float r2=dot(q,q); q*=inversesqrt(r2);
    float at=1./(1.+r2/(uLuzP[i].w*uLuzP[i].w)); at*=at; float nl=max(dot(N,q),0.)*.85+.15; L+=uLuzC[i]*at*nl;
    vec3 h=normalize(q+V); float nh=max(dot(N,h),0.); vivo+=uLuzC[i]*at*pow(nh,mix(160.,8.,ro))*mix(1.6,.12,ro)*step(0.,dot(N,q)); }
  // sombra de contacto
  if(uSuelo.w>0.&&N.z>.5){ vec2 q=(vP.xy-uSuelo.xy)/uSuelo.w; float k=exp(-dot(q,q)*2.2)*smoothstep(1.2,.0,abs(vP.z-uSuelo.z)); L*=1.-.82*k; vivo*=1.-.8*k; }
  vec3 F0=mix(vec3(.04),base,me); vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
  vec3 R=reflect(-V,N); vec3 env=textureLod(uEnv,R,ro*6.).rgb;
  // los metales reflejan además una luz suave de estudio, para que brillen aunque sea de noche
  env+=me*(exp(-abs(R.z-.34)*7.)*vec3(.62,.34,.66)+smoothstep(.5,.98,R.z)*vec3(.8,.84,1.)*.75)*(.35+.65*clamp(dot(L,vec3(.9)),0.,1.));
  float tapa=clamp(dot(L,vec3(1.1))+.12,0.,1.);
  if(uCOn>0.&&ro<.5&&N.z>.35){ vec4 q=veCarta(vP,R,1.+ro*5.,9.)*(1.-ro*1.4); env=env*(1.-q.a)+lin(q.rgb/max(q.a,.004))*q.a*1.1; }
  vec3 col=base*(1.-me*.42)*L+env*F*tapa*(1.+me*.9)+vivo*mix(vec3(1.),base,me)+base*em;
  if(tipo==1){ col*=.82+.18*sin(vK*150.); float a=exp(-pow((vK-fract(uOnda.w))*16.,2.))*smoothstep(1.,.9,vK); col+=uAnillo*a; }
  if(tipo==3)col+=base*em*(.6*sin(uT*2.6-vP.z*.35)+.1);
  if(tipo==4){ float a=fract((vP.x*.031+vP.y*.047)*3.-uT*.55); col=base*(L+.25)+base*em*(.25+2.2*pow(a,9.)); }
  vec3 dir=-V; float nb=cuantaNiebla(uCam,vP,d); o=vec4(mix(col,colorNiebla(dir),nb),d);
}`;

// ------------------------------------------------ el piso de la ciudad, con su luz en una foto
export const VS_PISO = `#version 300 es
precision highp float; layout(location=0) in vec2 p; uniform mat4 uPV; uniform vec4 uCaja; uniform float uZ; out vec3 vP; out vec2 vU;
void main(){vP=vec3(mix(uCaja.xy,uCaja.zw,p),uZ);vU=p;gl_Position=uPV*vec4(vP,1.);}`;
export const FS_PISO = `#version 300 es
precision highp float; in vec3 vP; in vec2 vU; uniform vec3 uCam; uniform float uTope,uT; uniform sampler2D uLuz,uPcb; uniform samplerCube uEnv; uniform vec4 uSuelo;
${LIN}${NIEBLA}${CARTA}${PRENDE}
out vec4 o;
void main(){
  float fr; float pr=prende(vP.xy,fr);
  vec3 V=uCam-vP; float d=length(V); V/=d; vec3 N=vec3(0.,0.,1.);
  vec3 s=texture(uLuz,vU).rgb; vec3 L=s*s*uTope*(pr+fr*.8)+fr*vec3(.1,.5,.9)*.25; vec4 q=texture(uPcb,vP.xy/40.); vec3 base=lin(q.rgb)*.9; float me=q.a;
  if(uSuelo.w>0.){ vec2 k=(vP.xy-uSuelo.xy)/uSuelo.w; L*=1.-.82*exp(-dot(k,k)*2.2)*smoothstep(1.2,.0,abs(vP.z-uSuelo.z)); }
  vec3 F0=mix(vec3(.045),base,me); vec3 F=F0+(vec3(.75)-F0)*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N);
  vec3 env=textureLod(uEnv,R,2.4).rgb; if(uCOn>0.){ vec4 c=veCarta(vP,R,2.5,9.)*.8; env=env*(1.-c.a)+lin(c.rgb/max(c.a,.004))*c.a; }
  vec3 col=base*(1.-me*.8)*L+env*F; float nb=cuantaNiebla(uCam,vP,d); o=vec4(mix(col,colorNiebla(-V),nb),d);
}`;

// ------------------------------------------------ lo de más lejos: pura neblina con el resplandor de la ciudad
export const VS_TODO = `#version 300 es
precision highp float; out vec2 vU; void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,.9999,1.);}`;
export const FS_CIELO = `#version 300 es
precision highp float; in vec2 vU; uniform vec3 uF,uR,uU,uCam; uniform vec2 uTan; uniform float uT,uTecho; ${NIEBLA} out vec4 o;
float az(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=vU*2.-1.;vec3 d=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);vec3 c=colorNiebla(d);
  if(uTecho>0.&&d.z>.02){ float t=(uTecho-uCam.z)/d.z; if(t>0.){ vec2 p=(uCam.xy+d.xy*t)/2.6; vec2 g=floor(p),f=fract(p)-.5; float a=fwidth(p.x)+fwidth(p.y);
    float ve=exp(-t*.0065)*smoothstep(1.1,.25,a); vec3 s=vec3(0.);
    for(int i=0;i<3;i++){ vec2 k=f-vec2((float(i)-1.)*.27,0.); float h=az(g+float(i)*7.1); float r=length(max(abs(k)-vec2(.055,.2),0.)); float b=smoothstep(.07+a*.5,.0,r)*(.1+pow(h,7.)*2.6*(.65+.35*sin(uT*(1.+h*3.)+h*40.)));
      s+=b*(i==0?vec3(1.,.16,.3):i==1?vec3(.2,1.,.55):vec3(.25,.42,1.)); }
    c+=s*ve*.85; } }
  o=vec4(c,600.);}`;

// ------------------------------------------------ lucecitas: puntos y rayitas que brillan
export const VS_LUCES = `#version 300 es
precision highp float; layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c;
uniform mat4 uPV; uniform vec3 uR,uU,uCam; ${NIEBLA} out vec2 vQ; out vec3 vC; out float vS;
void main(){ // a: punto y tamaño; b: hacia dónde se estira y cuánto; c: color y dureza
  vec3 P=a.xyz; float s=a.w; vec3 dir=b.xyz; float l=length(dir)*b.w; vQ=q; vS=c.w;
  if(l>.001){ vec3 e=normalize(dir),v=normalize(uCam-P); vec3 lado=normalize(cross(e,v)); P+=e*q.x*(c.w<0.?l:l*.5+s)+lado*q.y*s; } // dureza negativa: pedazo de aro, que se funde con el que sigue
  else P+=uR*q.x*s+uU*q.y*s;
  float d=length(uCam-P); vC=c.rgb*(1.-cuantaNiebla(uCam,P,d)); gl_Position=uPV*vec4(P,1.); }`;
export const FS_LUCES = `#version 300 es
precision highp float; in vec2 vQ; in vec3 vC; in float vS; out vec4 o;
void main(){if(vS<0.){float k=1.-vQ.y*vQ.y;o=vec4(vC*mix(k*k,smoothstep(0.,.5,k),-vS)*(1.-abs(vQ.x)),0.);return;}float r=dot(vQ,vQ);if(r>1.)discard;float k=1.-r;o=vec4(vC*mix(k*k,smoothstep(0.,.5,k),vS),0.);}`;

// ------------------------------------------------ letreros y dibujos que dan luz propia adentro del lugar
export const VS_CARTEL = `#version 300 es
precision highp float; layout(location=0) in vec2 p; uniform mat4 uPV; uniform vec3 uP,uA,uB; uniform vec4 uCaja; out vec2 vU; out vec3 vP;
void main(){vP=uP+uA*mix(uCaja.x,uCaja.x+uCaja.z,p.x)+uB*mix(uCaja.y,uCaja.y+uCaja.w,p.y);vU=p;gl_Position=uPV*vec4(vP,1.);}`;
export const FS_CARTEL = `#version 300 es
precision highp float; in vec2 vU; in vec3 vP; uniform sampler2D uTex; uniform vec3 uCam; uniform vec2 uFz; ${LIN}${NIEBLA} out vec4 o;
void main(){vec4 q=texture(uTex,vU,-.4);if(q.a<.004)discard;vec3 c=lin(q.rgb/q.a)*uFz.x;float d=length(uCam-vP);float nb=cuantaNiebla(uCam,vP,d);
  c=mix(c,colorNiebla(normalize(vP-uCam)),nb);o=vec4(c*q.a*uFz.y,q.a*uFz.y);}`;

// ------------------------------------------------ muchas piezas iguales (los interruptores del chip)
export const VS_MUCHOS = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float parte;
uniform mat4 uPV; uniform vec4 uRed; uniform ivec2 uN; uniform float uT,uZ; uniform vec4 uOla; uniform float uOn; out vec3 vP; out vec3 vN; flat out vec3 vX; 
float az(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  ivec2 g=ivec2(gl_InstanceID%uN.x,gl_InstanceID/uN.x); vec2 c=vec2(g)+floor(uRed.xy); float h=az(c);
  // cada interruptor se prende y se apaga por su cuenta, y además pasa una ola
  float f=uT*(.5+h*.9)+h*17.; float on=step(1.-uOn,fract(f)); vec2 w=c*uRed.zw; float ola=length(w-uOla.xy)-uOla.z; float k=smoothstep(uOla.w,0.,abs(ola)); on=max(on,step(.35,k));
  float giro=mix(-.42,.42,on); vec3 q=p; vec3 m=n;
  if(parte>.5){float a=cos(giro),b=sin(giro);q=vec3(p.x,p.y*a-p.z*b,p.y*b+p.z*a);m=vec3(n.x,n.y*a-n.z*b,n.y*b+n.z*a);}
  vP=vec3(w,uZ)+q; vN=m; vX=vec3(on,h,parte+k*.0); gl_Position=uPV*vec4(vP,1.); }`;
export const FS_MUCHOS = `#version 300 es
precision highp float; in vec3 vP; in vec3 vN; flat in vec3 vX; uniform vec3 uCam; uniform samplerCube uEnv; uniform vec4 uSuelo; ${LIN}${NIEBLA} out vec4 o;
void main(){ vec3 N=normalize(vN),V=uCam-vP;float d=length(V);V/=d; vec3 luz=vX.y<.33?vec3(.10,.75,1.):vX.y<.66?vec3(1.,.22,.75):vec3(1.,.62,.14);
  vec3 base=vX.z>.5?mix(vec3(.10,.09,.2),luz,.55*vX.x+.08):vec3(.035,.035,.10); float ar=max(N.z,0.); vec3 L=vec3(.16,.17,.42)*(.35+.65*ar)+luz*vX.x*.35;
  vec3 col=base*L*2.; if(vX.z>.5)col+=luz*luz*vX.x*(.34+.5*ar); vec3 R=reflect(-V,N); col+=textureLod(uEnv,R,2.).rgb*(.05+.35*pow(1.-max(dot(N,V),0.),4.));
  if(uSuelo.w>0.){vec2 k=(vP.xy-uSuelo.xy)/uSuelo.w;col*=1.-.75*exp(-dot(k,k)*2.2);}
  float nb=cuantaNiebla(uCam,vP,d);o=vec4(mix(col,colorNiebla(-V),nb),d);}`;

// ------------------------------------------------ después de pintar: desenfoque, brillo y color
export const FS_CHICO = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uCorte; out vec4 o;
vec4 v(vec2 q){vec4 c=texture(uA,vU+q*uPx);c.rgb=min(c.rgb,vec3(30.));return c;}
void main(){vec4 a=v(vec2(-1.,-1.)),b=v(vec2(1.,-1.)),c=v(vec2(-1.,1.)),d=v(vec2(1.,1.));
  // los puntos muy brillantes pesan menos: así no chispean
  float wa=1./(1.+dot(a.rgb,vec3(.33))),wb=1./(1.+dot(b.rgb,vec3(.33))),wc=1./(1.+dot(c.rgb,vec3(.33))),wd=1./(1.+dot(d.rgb,vec3(.33)));
  vec4 s=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd); if(uCorte>0.){float l=max(s.r,max(s.g,s.b));s.rgb*=smoothstep(uCorte,uCorte*2.2,l);} o=s;}`;
export const FS_BORRA = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; out vec4 o;
void main(){vec4 s=texture(uA,vU)*.2270270;s+=(texture(uA,vU+uPx*1.3846154)+texture(uA,vU-uPx*1.3846154))*.3162162;s+=(texture(uA,vU+uPx*3.2307692)+texture(uA,vU-uPx*3.2307692))*.0702703;o=s;}`;
export const FS_FINAL = `#version 300 es
precision highp float; in vec2 vU;
uniform sampler2D uA,uB,uC,uD,uE; uniform sampler2D uK0,uK1,uK2; uniform vec3 uKP[3],uKU[3],uKV[3]; uniform vec4 uKB[3]; uniform vec4 uKX[3]; // prendida, alfa, desenfoque, lo que puede tapar
uniform vec3 uCam,uF,uR,uU; uniform vec2 uTan; uniform vec4 uFoco; // distancia, fuerza, exposición, brillo
uniform vec4 uTono; uniform float uCroma,uZum; uniform vec3 uTinte;
uniform mat4 uPV2; uniform float uBarre; // la cámara cuando se cierra el obturador, y cuánto barre
out vec4 o;
/** la imagen en un punto, con el desenfoque que le toca */
vec3 foto(vec2 p,float cc){vec3 c=cc<.4?texture(uA,p).rgb:vec3(0.); if(cc>.04)c=mix(c,texture(uB,p).rgb,smoothstep(.04,.4,cc)); if(cc>.4)c=mix(c,texture(uC,p).rgb,smoothstep(.4,1.,cc)); return c;}
vec3 tono(vec3 x){x*=uFoco.z; x=max(x,0.); return clamp((x*(2.35*x+.06))/(x*(2.2*x+.62)+.12),0.,1.);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));}
vec4 carta(int i,sampler2D k,vec3 dir,float dz,out float t){
  t=1e9; if(uKX[i].x<=0.)return vec4(0.); vec3 n=cross(uKU[i],uKV[i]); float m=dot(dir,n); if(abs(m)<1e-5)return vec4(0.);
  t=dot(uKP[i]-uCam,n)/m; if(t<.02)return vec4(0.); vec3 q=uCam+dir*t-uKP[i]; vec2 uv=(vec2(dot(q,uKU[i]),dot(q,uKV[i]))-uKB[i].xy)/uKB[i].zw;
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec4(0.); vec4 c=textureLod(k,uv,uKX[i].z); if(uKX[i].z<=0.)c=texture(k,uv,-.7);
  float ve=smoothstep(t-uKX[i].w-.02,t-uKX[i].w+.02,dz); return c*uKX[i].y*ve;
}
void main(){
  vec2 q=vU*2.-1.; vec2 uv=vU; vec3 dir=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y);
  vec4 a=texture(uA,uv); float d=a.a; float cc=clamp(abs(1./max(d,.05)-1./uFoco.x)*uFoco.y,0.,1.);
  // barrido de cámara: cada punto se corre según qué tan lejos está
  vec2 vel=vec2(0.); float nv=0.;
  if(uBarre>0.){ vec4 s=uPV2*vec4(uCam+dir*min(d,500.),1.); if(s.w>.01){ vel=(s.xy/s.w*.5+.5-uv)*uBarre; nv=length(vel*1./vec2(dFdx(uv.x),dFdy(uv.y))); vel*=min(1.,240./max(nv,1.)); nv=min(nv,240.);} }
  vec3 c;
  if(nv>1.5){ int n=int(clamp(nv/3.,5.,36.)); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; float cb=max(cc,smoothstep(3.,30.,nv)*.2); c=vec3(0.); for(int i=0;i<n;i++)c+=foto(uv+vel*((float(i)+.5+j*.35)/float(n)-.5),cb); c/=float(n); }
  else c=foto(uv,cc);
  if(uZum>0.){ vec3 s=c; for(int i=1;i<7;i++){float e=1.-uZum*float(i)/6.; s+=texture(uB,(uv-.5)*e+.5).rgb;} c=mix(c,s/7.,min(1.,uZum*12.)*smoothstep(.05,.5,length(q))); }
  if(uCroma>0.){vec2 e=q*uCroma*dot(q,q); vec3 z=texture(uB,uv).rgb; float qc=.7*(1.-smoothstep(2.,14.,nv)); c.r+=(texture(uB,uv+e).r-z.r)*qc; c.b+=(texture(uB,uv-e).b-z.b)*qc; c=max(c,0.);}
  vec3 brillo=texture(uD,uv).rgb*.6+texture(uE,uv).rgb*.55;
  vec3 p=enc(tono(c+brillo*uFoco.w)*uTinte);
  float t0,t1,t2; vec4 k0=carta(0,uK0,dir,d,t0),k1=carta(1,uK1,dir,d,t1),k2=carta(2,uK2,dir,d,t2);
  // del más lejano al más cercano
  vec4 ks[3]; float ts[3]; ks[0]=k0;ks[1]=k1;ks[2]=k2;ts[0]=t0;ts[1]=t1;ts[2]=t2;
  for(int i=0;i<2;i++)for(int j=0;j<2-i;j++)if(ts[j]<ts[j+1]){float x=ts[j];ts[j]=ts[j+1];ts[j+1]=x;vec4 y=ks[j];ks[j]=ks[j+1];ks[j+1]=y;}
  float tapa=0.; for(int i=0;i<3;i++){p=p*(1.-ks[i].a)+ks[i].rgb;tapa=tapa*(1.-ks[i].a)+ks[i].a;}
  vec3 b=enc(tono(brillo*uFoco.w*.42)); p=1.-(1.-p)*(1.-b*.55*(1.-.76*tapa));
  p=mix(vec3(dot(p,vec3(.3,.55,.15))),p,uTono.x); p=clamp((p-.5)*uTono.y+.5+uTono.z,0.,1.);
  float v=smoothstep(1.75,.45,length(q*vec2(.92,1.))); p*=mix(1.-uTono.w,1.,v);
  o=vec4(p,1.);
}`;
