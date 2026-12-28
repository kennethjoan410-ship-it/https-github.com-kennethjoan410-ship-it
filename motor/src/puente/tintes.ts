/* Los programas que pintan el puente, la niebla y las lucecitas (GLSL ES 3.0). */
const CAB = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
`;
const LIN = `vec3 lin(vec3 s){return s*(s*(s*.305306011+.682171111)+.012522878);}
`;
const AZAR = `float az(vec2 s){vec3 p=fract(vec3(s.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float az3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float va(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+1.),f.x),f.y);}
float nube(vec2 p){float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*va(p);p=p*2.03+17.3;k*=.5;}return a/.9375;}
`;
/** qué faroles están prendidos: los que quedan cerca de uFaro.x, hasta uFaro.y de distancia */
const FAROL = `uniform vec4 uFaro; float faro(float y){return mix(uFaro.z,uFaro.w,step(abs(y-uFaro.x),uFaro.y));}
`;
export const VS_TODO = `${CAB}out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;

// ------------------------------------------------ las piezas: puente, carro, persona, letras y ciudad
export const VS_PIEZA = `${CAB}
layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 c; layout(location=3) in vec4 l; layout(location=4) in vec4 m;
uniform mat4 uPV,uMo; out vec3 vP,vN,vO; flat out vec3 vC; out vec4 vL; flat out vec4 vM;
void main(){ vec4 P=uMo*vec4(p,1.); vP=P.xyz; vO=p; vN=mat3(uMo)*n.xyz; vC=c.rgb; vL=l; vM=m; gl_Position=uPV*P; }`;
export const FS_PIEZA = `${CAB}
in vec3 vP,vN,vO; flat in vec3 vC; in vec4 vL; flat in vec4 vM; out vec4 o;
uniform vec3 uCam; uniform float uTope,uT,uMojado,uLetra; uniform vec4 uCorte; uniform vec4 uGrupo,uExtra; // extra: teléfono, luces del carro, semáforo, letrero
uniform vec3 uCRef,uCFar,uCCie,uCSue,uCFon,uSolD,uSolC; uniform vec4 uLuzP[6],uLuzC[6],uLuzD[6];
uniform vec4 uNieS; uniform vec3 uNieC; uniform sampler2D uEsp,uTexto,uEst; uniform vec2 uPx; uniform vec3 uPinta; uniform float uChico;
${LIN}${AZAR}${FAROL}
vec3 aire(vec3 R,float ro){ float h=R.z; vec3 c=mix(uCSue,uCCie,smoothstep(-.25,.45,h)); c+=uSolC*pow(max(dot(R,uSolD),0.),mix(60.,4.,ro))*mix(.8,.12,ro); return c*uGrupo.z; }
void main(){
  int tipo=int(vM.w*255.+.5); if(uChico>.5&&(dot(uCorte.xyz,vP)+uCorte.w<0.||tipo==5||tipo==15||tipo==16)) discard;
  vec3 V=uCam-vP; float d=length(V); V/=d; vec3 N=normalize(vN); if(dot(N,V)<0.) N=-N;
  vec3 base=lin(vC); float ro=vM.x,me=vM.y,em=vM.z*vM.z*300.; vec4 L4=vL*vL*uTope; float ao=clamp(L4.z,0.,1.);
  // remaches, juntas y manchas de la pintura naranja
  if(tipo==12&&uChico<.5){
    vec3 a=abs(N); vec2 q=a.x>a.y&&a.x>a.z?vP.yz:a.y>a.z?vP.xz:vP.xy; float px=length(fwidth(q)); float ve=smoothstep(.018,.004,px);
    float man=nube(q*vec2(3.1,.9)+7.),gr=va(q*vec2(34.,5.)); base*=.80+.32*man; base*=1.-.22*smoothstep(.55,.9,gr)*smoothstep(.03,.006,px); ro=clamp(ro+.22*(man-.5),.2,.8);
    if(ve>0.){ vec2 k=vec2(.46,.62),g=fract(q/k+.5)-.5; vec2 e=g*k; float ju=min(abs(e.x),abs(e.y)); base*=1.-.5*ve*smoothstep(.0045,.0015,ju);
      vec2 cc=vec2(.075); vec2 r; bool si=false; for(int i=0;i<2;i++){ vec2 s=i==0?vec2(abs(e.x)-.032,(fract(q.y/cc.y)-.5)*cc.y):vec2((fract(q.x/cc.x)-.5)*cc.x,abs(e.y)-.032); if(length(s)<.0135){r=s*(i==0?vec2(sign(e.x),1.):vec2(1.,sign(e.y)));si=true;} }
      if(si){ vec2 b=r/.0135; float l=dot(b,b); vec3 tu=a.x>a.y&&a.x>a.z?vec3(0,1,0):vec3(1,0,0),tv=a.z>a.x&&a.z>a.y?vec3(0,1,0):vec3(0,0,1); N=normalize(N+(tu*b.x+tv*b.y)*.95*ve*sqrt(l)); base*=1.+.10*ve; } }
  }
  float nv=max(dot(N,V),.001); vec3 R=reflect(-V,N);
  float fa=faro(vP.y)*uGrupo.y; vec3 L=uCRef*L4.x*uGrupo.x+uCFar*L4.y*fa+uCFon*L4.w*uGrupo.w+mix(uCSue,uCCie,N.z*.5+.5)*ao*uGrupo.z;
  L+=uSolC*max(dot(N,uSolD),0.)*smoothstep(.12,.75,ao);
  vec3 vivo=vec3(0.); float al=max(ro*ro,.02);
  for(int i=0;i<6;i++){ if(uLuzP[i].w<=0.) continue; vec3 q=uLuzP[i].xyz-vP; float r2=dot(q,q); q*=inversesqrt(r2+1e-6); float at=1./(r2+uLuzP[i].w*uLuzP[i].w); if(uLuzD[i].w>-1.) at*=smoothstep(uLuzD[i].w,mix(uLuzD[i].w,1.,.55),dot(-q,uLuzD[i].xyz));
    float nl=max(dot(N,q),0.); L+=uLuzC[i].rgb*at*nl; vec3 h=normalize(q+V); float nh=max(dot(N,h),0.),k=nh*nh*(al*al-1.)+1.; vivo+=uLuzC[i].rgb*at*nl*min(al*al/(k*k*12.6),8.)*(.04+.96*pow(1.-max(dot(h,V),0.),5.)); }
  vec3 F0=mix(vec3(.04),base,me),F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
  // brillo de los reflectores sobre la pintura: la luz viene de abajo
  vec3 col=base*(1.-me)*L+vivo;
  float tapa=clamp(ao*1.2+.05,0.,1.); vec3 env=aire(R,ro)*tapa+uCRef*L4.x*uGrupo.x*.10*pow(1.-nv,2.)+uCFar*L4.y*fa*.12;
  if(tipo==5||tipo==14){ // asfalto mojado: donde hay charco refleja como espejo; donde no, cada luz se estira en una columna larga
    float ch=tipo==14?1.:smoothstep(.40,.66,nube(vP.xy*vec2(1.5,.42)+3.)); vec2 uv=gl_FragCoord.xy*uPx; float pa=length(fwidth(vP.xy))+1e-5,lj=1./(1.+d*.5);
    vec2 on=(vec2(va(vP.xy*vec2(23.,9.)),va(vP.xy*vec2(19.,11.)+31.))-.5)+(vec2(va(vP.xy*vec2(71.,33.)),va(vP.xy*vec2(63.,37.)+7.))-.5)*.6*smoothstep(.03,.008,pa); float gr=va(vP.xy*260.)*.6+va(vP.xy*610.)*.4; gr=mix(.5,gr,smoothstep(.006,.0012,pa));
    vec3 e=vec3(0.); if(uChico<.5){ vec2 mu=on*lj; vec3 z=textureLod(uEsp,clamp(uv+mu*vec2(.010,.020),vec2(.002),vec2(.998)),.6).rgb,c=texture(uEst,clamp(uv+on*vec2(.028,.05)*lj,vec2(.002),vec2(.998))).rgb; e=mix(c*(.62+.76*gr),z*.72+c*.42,ch); }
    float fr=.075+.925*pow(1.-nv,mix(3.4,4.4,ch)); col=base*L*(1.-.5*ch)*(.7+.6*gr)+e*fr*uMojado+vivo*.6*(.5+gr); env=vec3(0.); F=vec3(0.);
  }
  if(tipo==13){ // agua: olas cortas y espejo
    env=vec3(0.); F=vec3(0.);
  }
  if(tipo==9){ // edificios con ventanas de letras
    vec2 q=abs(N.x)>.5?vec2(vP.y*sign(N.x),vP.z):vec2(vP.x*-sign(N.y),vP.z); float id=az(floor(vec2(vL.w*0.+floor(vO.x*.5)*1.7,floor(vO.y*.4)))); vec2 t=q/vec2(9.6,9.6)+vec2(id*7.31,floor(id*17.)/17.); float te=abs(N.z)>.6?0.:texture(uTexto,t,-.4).r;
    float bl=.35+.9*az(floor(q/vec2(1.7,.6))+id*31.); bl*=.72+.28*sin(uT*(.7+id*2.)+id*40.); vec3 tc=id<.55?vec3(1.,.58,.24):id<.8?vec3(1.,.82,.6):vec3(.55,.74,1.); col+=tc*te*bl*uExtra.w*4.2; }
  vec3 luzc=base; if(tipo==1) {em*=fa;luzc=uCFar;} else if(tipo==2) em*=.35+.65*smoothstep(.2,.8,sin(uT*3.1)); else if(tipo==3) em=uLetra; else if(tipo==4) em*=uExtra.x; else if(tipo==6) em=.25+uExtra.y*9.; else if(tipo==7){em=.6+uExtra.y*26.;} else if(tipo==8) em=uLetra; else if(tipo==11){em=9.;luzc=mix(vec3(1.,.05,.03),vec3(.10,1.,.32),uExtra.z);}
  if(tipo==10) F=max(F,vec3(.06));
  col=col*uPinta+env*F+luzc*em;
  if(uNieS.x>0.){ float h=max(uNieS.z,.01),za=(uCam.z-uNieS.y)/h,zb=(vP.z-uNieS.y)/h,dz=zb-za; float m=abs(dz)<.001?exp(-za):(exp(-za)-exp(-zb))/dz; float n=1.-exp(-d*uNieS.x*(uNieS.w+m)); col=mix(col,uNieC,n); }
  o=vec4(col,d);
}`;

// ------------------------------------------------ el agua: un piso enorme con olas
export const VS_AGUA = `${CAB}layout(location=0) in vec2 p; uniform mat4 uPV; uniform vec3 uCam; out vec3 vP; void main(){ vP=vec3(uCam.xy+(p*2.-1.)*700.,0.); gl_Position=uPV*vec4(vP,1.); }`;
export const FS_AGUA = `${CAB}in vec3 vP; out vec4 o; uniform vec3 uCam,uCCie,uCSue,uSolD,uSolC; uniform float uT,uOla,uRefl; uniform vec4 uGrupo; uniform sampler2D uEsp; uniform vec2 uPx; uniform vec4 uGota; ${AZAR}
float ola(vec2 p){ return nube(p*.42+vec2(uT*.10,uT*.05))*.62+va(p*1.35+vec2(-uT*.22,uT*.28))*.26+va(p*4.3+vec2(uT*.5,-uT*.35))*.10; }
void main(){ vec3 V=uCam-vP; float d=length(V); V/=d; float e=.03+d*.004,k=uOla*exp(-d*.012); float a=ola(vP.xy),b=ola(vP.xy+vec2(e,0.)),c=ola(vP.xy+vec2(0.,e)); vec2 g=vec2(b-a,c-a)/e*k;
  if(uGota.w>0.){ vec2 q=vP.xy-uGota.xy; float r=length(q),f=(r-uGota.z)*5.; g+=q/max(r,.01)*sin(f)*exp(-f*f*.05)*uGota.w; }
  vec3 N=normalize(vec3(-g,1.)); float nv=max(dot(N,V),.001),fr=mix(.03+.97*pow(1.-nv,4.6),1.,uRefl); vec2 uv=gl_FragCoord.xy*uPx; vec2 m=N.xy*vec2(.30,.42)/(1.+d*.02); vec3 s=vec3(0.); float w=0.; for(int i=0;i<5;i++){ float f=float(i)*.5; s+=textureLod(uEsp,clamp(uv+m*(.45+f*.55)+vec2(0.,f*.004),vec2(.002),vec2(.998)),.5+f*.5).rgb*(1.-f*.3); w+=1.-f*.3; } s/=w;
  vec3 col=vec3(.004,.010,.016)*(uCCie*3.+.2)+s*fr+uSolC*pow(max(dot(reflect(-V,N),uSolD),0.),220.)*4.; o=vec4(col,d); }`;

// ------------------------------------------------ la niebla, en pocos pixeles: rayos de los reflectores, faroles, cielo y bancos que se mueven
export const FS_NIEBLA = `${CAB}in vec2 vU; out vec4 o;
uniform sampler2D uA; uniform sampler3D uRui,uAire; uniform vec3 uCam,uF,uR,uU; uniform vec2 uTan; uniform float uT; uniform vec4 uNie,uNie2; // densidad pareja, densidad baja, altura base, grosor · ruido, viento, fuerza de reflectores, fuerza del portal
uniform vec3 uAmbA,uAmbB,uCRef,uCFon,uSolD,uSolC,uCFar; uniform vec4 uGrupo; uniform vec3 uAiMin,uAiMax; uniform vec2 uAiTope; uniform vec4 uFarP[32]; uniform int uNF; uniform vec4 uCono[4]; uniform vec4 uConoD[4]; uniform vec3 uConoC; uniform vec4 uGlo; uniform vec3 uGloC; uniform vec2 uBri; ${FAROL}
float dens(vec3 p){ float b=uNie.y*exp(-max(p.z-uNie.z,0.)/uNie.w); float n=textureLod(uRui,p*.021+vec3(uT*uNie2.y,uT*uNie2.y*.35,-uT*uNie2.y*.2),0.).r*.68+textureLod(uRui,p*.083+vec3(-uT*uNie2.y*1.6,uT*uNie2.y,0.),0.).r*.32; float k=mix(1.,smoothstep(.30,.74,n)*2.1,uNie2.x); return (uNie.x*mix(1.,k,.6)+b*k); }
void main(){
  vec2 q=vU*2.-1.; vec3 dir=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y); float D=min(texture(uA,vU).a,170.);
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 S=vec3(0.); float T=1.; const int N=34; float t0=0.;
  float so=max(dot(dir,uSolD),0.); vec3 sol=uSolC*(pow(so,14.)*.9+pow(so,3.)*.28);
  for(int i=0;i<N;i++){ float u=(float(i)+1.)/float(N),t1=D*pow(u,1.75),t=mix(t0,t1,j),dt=t1-t0; vec3 p=uCam+dir*t; float s=dens(p);
    vec3 L=mix(uAmbA,uAmbB,smoothstep(0.,26.,p.z))+sol; vec3 a=(vec3(p.x,abs(p.y)-64.,p.z)-uAiMin)/(uAiMax-uAiMin);
    if(all(greaterThan(a,vec3(0.)))&&all(lessThan(a,vec3(1.)))){ vec2 v=textureLod(uAire,a,0.).rg; v*=v; vec3 bo=smoothstep(vec3(0.),vec3(.08),a)*smoothstep(vec3(0.),vec3(.08),1.-a); float b=bo.x*bo.y*bo.z; L+=uCRef*v.r*uNie2.z*uGrupo.x*b+(p.y>0.?uCFon*v.g*uNie2.w*uGrupo.w*b:vec3(0.)); }
    for(int c=0;c<4;c++){ if(uCono[c].w<=0.) break; vec3 w=p-uCono[c].xyz; float r2=dot(w,w); float k=smoothstep(uConoD[c].w,mix(uConoD[c].w,1.,.6),dot(w,uConoD[c].xyz)*inversesqrt(r2+1e-5)); L+=uConoC*uCono[c].w*k/(r2+.02); }
    if(uGlo.w>0.){ vec3 w=p-uGlo.xyz; L+=uGloC*exp(-dot(w,w)/(uGlo.w*uGlo.w)); }
    float e=exp(-s*dt); S+=T*(1.-e)*L; T*=e; t0=t1; if(T<.004) break; }
  // los faroles: el resplandor de cada uno tiene fórmula exacta, así que sale limpio
  float sm=uNie.x+uNie.y*.55; vec3 F=vec3(0.);
  for(int i=0;i<uNF;i++){ vec3 w=uFarP[i].xyz-uCam; float b=dot(w,dir),h=sqrt(max(dot(w,w)-b*b,0.)+.0009); float g=(atan((D-b)/h)+atan(b/h))/h*exp(-h*uBri.x); float ba=clamp((w-dir*b).z*-6./(h+.05)*.5+.5,.35,1.); F+=uCFar*uFarP[i].w*g*exp(-sm*length(w)*1.1)*mix(1.,.6,ba); }
  o=vec4(S+F*sm*uGrupo.y*uBri.y,T);
}`;
/** el reflejo del piso mojado se estira hacia quien mira: cada luz deja una columna larga */
export const FS_ESTIRA = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; uniform vec4 uK; // cuánto baja, cuánto sube, ancho, tope
void main(){ float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 s=vec3(0.); float w=0.; const int N=22; for(int i=0;i<N;i++){ float u=(float(i)+j)/float(N)*2.-1.; float d=u>0.?u*uK.x:u*uK.y; float k=exp(-u*u*3.2); float x=sin(float(i)*2.4+j*6.28)*uK.z*(.4+abs(u)); s+=min(textureLod(uA,clamp(vU+vec2(x,d),vec2(.002),vec2(.998)),1.5).rgb,vec3(uK.w))*k; w+=k; } o=vec4(s/w,1.); }`;
export const FS_SUAVEV = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)*.12); s+=texture(uA,vU+vec2(float((i+4)%3-1)*.8,float(i)*1.6)*uPx).rgb*k; w+=k; } o=vec4(s/w,1.); }`;
/** suaviza la niebla sin pasarse de las orillas */
export const FS_SUAVE = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA,uB; uniform vec2 uPx; void main(){ float d=texture(uB,vU).a; vec4 s=vec4(0.); float w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 q=vU+vec2(x,y)*uPx; float e=texture(uB,q).a; float k=exp(-abs(e-d)/(d*.06+.05))*(x==0&&y==0?1.4:1.)+1e-4; s+=texture(uA,q)*k; w+=k; } o=s/w; }`;
const CIELO = `uniform vec3 uCieH,uCieZ,uSolD,uAstro; uniform vec4 uCie; // estrellas, tamaño del sol, nubes, giro
vec3 cielo(vec3 d){ float h=max(d.z,0.); vec3 c=mix(uCieH,uCieZ,pow(h,.42)); float s=dot(d,uSolD); c+=uAstro*(smoothstep(cos(uCie.y),cos(uCie.y*.86),s)*14.+pow(max(s,0.),60.)*.8+pow(max(s,0.),8.)*.16);
  if(uCie.z>0.&&d.z>.01){ vec2 q=d.xy/(d.z+.12)*1.3+uCie.w; float n=nube(q*1.4+nube(q*3.)*.5); c=mix(c,uCieH*1.25+uAstro*pow(max(s,0.),3.)*.35,smoothstep(.42,.85,n)*uCie.z*smoothstep(0.,.2,d.z)); }
  if(uCie.x>0.){ vec2 q=vec2(atan(d.y,d.x)*60.+uCie.w*30.,d.z*95.); vec2 g=floor(q),f=fract(q)-.5; float r=az(g); vec2 k=(vec2(az(g+3.),az(g+7.))-.5)*.7; c+=vec3(.8,.9,1.)*smoothstep(.09,.0,length(f-k))*step(.86,r)*uCie.x*pow(fract(r*77.),3.)*3.; }
  return c; }
`;
/** junta la imagen con la niebla y pone el cielo donde no hay nada */
export const FS_JUNTA = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uC; uniform vec2 uPx,uPxB; uniform vec3 uF,uR,uU; uniform vec2 uTan; uniform float uSin; ${AZAR}${CIELO}
void main(){ vec4 a=texture(uA,vU); float d=a.a; vec2 q=vU*2.-1.; if(d>700.){ vec3 dir=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y); a.rgb=cielo(dir); }
  if(uSin<.5){ vec2 p=vU/uPxB-.5,i=floor(p),f=p-i; vec4 s=vec4(0.); float w=0.; for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec2 u=(i+vec2(x,y)+.5)*uPxB; float e=texture(uC,u).a; float k=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y); k*=exp(-abs(min(e,170.)-min(d,170.))/(min(d,170.)*.08+.05))+.002; s+=texture(uB,u)*k; w+=k; } s/=w; a.rgb=a.rgb*s.a+s.rgb; }
  o=vec4(a.rgb,min(d,900.)); }`;

// ------------------------------------------------ luces sueltas: focos, chispas, polvo y bolas de desenfoque
export const VS_CHISPA = `${CAB}layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform mat4 uPV; uniform vec3 uCam,uR,uU,uF; uniform vec4 uFoco; uniform vec2 uAl; uniform float uSig; out vec2 vQ; out vec3 vC; flat out vec3 vD;
void main(){ vec3 P=a.xyz; float z=dot(P-uCam,uF); float d=length(P-uCam); float cc=clamp(abs(1./max(z,.01)-1./uFoco.x)*uFoco.y,0.,uFoco.z); float r=a.w*uAl.y/max(z,.01); float R=max(r,.8)+cc; vQ=q*(1.+1.2/R); vD=vec3(d,cc/R,R); vC=b.rgb*min(1.,r*r/.64)*min(1.,max(r,.8)*max(r,.8)/(R*R)*3.+.0)*exp(-uSig*d); if(z<.02||R>260.) vC=vec3(0.);
  vec4 c=uPV*vec4(P,1.); c.xy+=q*(R+1.2)*uAl.x*vec2(1.,1.)*c.w*vec2(uFoco.w,1.); gl_Position=c; if(z<.02) gl_Position=vec4(2.,2.,2.,1.); }`;
export const FS_CHISPA = `${CAB}in vec2 vQ; in vec3 vC; flat in vec3 vD; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main(){ float r=length(vQ); if(r>1.) discard; float d=texture(uA,gl_FragCoord.xy*uPx).a; float ve=smoothstep(vD.x-.01,vD.x+.05*vD.x*.05+.01,d); float s=exp(-r*r*4.5)*(1.-r); float k=mix(s,smoothstep(1.,.90,r)*(.72+.28*r*r),smoothstep(.25,.7,vD.y)); o=vec4(vC*k*ve,0.); }`;
/** un dibujo con luz propia parado en el lugar */
export const VS_CARTEL = `${CAB}layout(location=0) in vec2 p; uniform mat4 uPV; uniform vec3 uP,uA,uB; out vec2 vU; out vec3 vP; void main(){ vP=uP+uA*(p.x-.5)+uB*(p.y-.5); vU=p; gl_Position=uPV*vec4(vP,1.); }`;
export const FS_CARTEL = `${CAB}in vec2 vU; in vec3 vP; out vec4 o; uniform sampler2D uTex,uDis; uniform vec3 uCam,uCol; uniform vec4 uQ; uniform vec2 uPx; void main(){ vec4 q=texture(uTex,vU,-.5); float d=length(vP-uCam); float ve=uQ.w>.5?1.:smoothstep(d-.02,d+.02,texture(uDis,gl_FragCoord.xy*uPx).a); float a=q.a*uQ.x*ve; o=vec4(q.rgb*uCol*uQ.x*ve*exp(-uQ.z*d),a*uQ.y); }`;

// ------------------------------------------------ después de pintar
export const FS_CHICO = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; uniform float uCorte; vec4 v(vec2 q){vec4 c=texture(uA,vU+q*uPx);c.rgb=min(c.rgb,vec3(60.));return c;}
void main(){ vec4 a=v(vec2(-1.)),b=v(vec2(1,-1)),c=v(vec2(-1,1)),d=v(vec2(1.)); vec4 w=1./(1.+vec4(dot(a.rgb,vec3(.33)),dot(b.rgb,vec3(.33)),dot(c.rgb,vec3(.33)),dot(d.rgb,vec3(.33)))); if(uCorte<0.) w=vec4(1.); vec4 s=(a*w.x+b*w.y+c*w.z+d*w.w)/(w.x+w.y+w.z+w.w); s.a=min(min(a.a,b.a),min(c.a,d.a)); if(uCorte>0.){ float l=max(s.r,max(s.g,s.b)); s.rgb*=smoothstep(uCorte*.6,uCorte*2.4,l); } o=s; }`;
export const FS_SUBE = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA,uB; uniform vec2 uPx; uniform vec2 uK; void main(){ vec3 s=texture(uA,vU).rgb*4.; s+=(texture(uA,vU+vec2(uPx.x,0.)).rgb+texture(uA,vU-vec2(uPx.x,0.)).rgb+texture(uA,vU+vec2(0.,uPx.y)).rgb+texture(uA,vU-vec2(0.,uPx.y)).rgb)*2.; s+=texture(uA,vU+uPx).rgb+texture(uA,vU-uPx).rgb+texture(uA,vU+uPx*vec2(1.,-1.)).rgb+texture(uA,vU+uPx*vec2(-1.,1.)).rgb; o=vec4(s/16.*uK.x+texture(uB,vU).rgb*uK.y,1.); }`;
/** bolas de desenfoque de lente: junta puntos en espiral */
export const FS_LENTE = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; uniform vec4 uFoco; float cc(float d){return clamp(abs(1./max(d,.01)-1./uFoco.x)*uFoco.y*.5,0.,uFoco.z*.5);}
void main(){ vec4 c=texture(uA,vU); float k0=cc(c.a); vec3 s=min(c.rgb,vec3(40.)); float w=1.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283; float mx=uFoco.z*.5; const int N=30;
  for(int i=0;i<N;i++){ float r=sqrt((float(i)+.6)/float(N)),a=float(i)*2.39996+j; float R=r*mx; vec4 q=texture(uA,vU+vec2(cos(a),sin(a))*R*uPx); float k=cc(q.a); if(q.a>c.a) k=min(k,k0*1.6); float m=smoothstep(R-1.,R+1.,k+.35); s+=min(q.rgb,vec3(40.))*m; w+=m; }
  o=vec4(s/w,k0); }`;
export const FS_BARRE = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA,uB; uniform vec3 uCam,uF,uR,uU; uniform vec2 uTan,uPx; uniform mat4 uPV2; uniform float uDes,uBarre;
uniform vec4 uFoco; float cc(float d){return clamp(abs(1./max(d,.01)-1./uFoco.x)*uFoco.y*.5,0.,uFoco.z*.5);}
vec3 foto(vec2 p){ vec4 c=texture(uA,p); if(uDes>0.) c.rgb=mix(c.rgb,texture(uB,p).rgb,smoothstep(.35,1.5,cc(c.a))); return c.rgb; }
void main(){ vec4 a=texture(uA,vU); vec2 v=vec2(0.); if(uBarre>0.){ vec2 q=vU*2.-1.; vec3 dir=normalize(uF+uR*q.x*uTan.x+uU*q.y*uTan.y); vec4 s=uPV2*vec4(uCam+dir*min(a.a,600.),1.); if(s.w>.01) v=(s.xy/s.w*.5+.5-vU)*uBarre; }
  float n=length(v/uPx); if(n<1.2){ o=vec4(foto(vU),a.a); return; } v*=min(1.,300./n); n=min(n,300.); int N=int(clamp(n/5.,4.,18.)); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; vec3 c=vec3(0.); for(int i=0;i<N;i++) c+=foto(vU+v*((float(i)+.5+j*.9)/float(N)-.5)); o=vec4(c/float(N),a.a); }`;
/** revelado de cine: guarda el naranja bien vivo, sombras frías, luces cálidas, grano y orillas */
export const FS_FINAL = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uC; uniform vec4 uRev,uRev2,uRev3; uniform vec3 uFrio,uCalido,uVelo; uniform vec2 uPx; uniform float uT; // exposición, saturación, contraste, orillas · brillo, raya, grano, aberración · velo, negro, zoom radial, temblor de luz
${AZAR}float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));} vec3 cu(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){ vec2 q=vU-.5; vec3 x; if(uRev2.w>0.){ vec2 e=q*uRev2.w*dot(q,q)*4.; x=vec3(texture(uA,vU+e).r,texture(uA,vU).g,texture(uA,vU-e).b); } else x=texture(uA,vU).rgb;
  if(uRev3.z>0.){ vec3 s=x; for(int i=1;i<9;i++) s+=texture(uA,.5+q*(1.-uRev3.z*float(i)/8.)).rgb; x=mix(x,s/9.,smoothstep(.02,.3,length(q))); }
  x+=texture(uB,vU).rgb*uRev2.x+texture(uC,vU).rgb*uRev2.y; x=x*uRev.x*.62+uVelo*uRev3.x; float L=lum(x)+1e-6; vec3 a=cu(x),b=x/L*cu(vec3(L)).x; b/=max(1.,max(b.r,max(b.g,b.b))); vec3 y=clamp(.55*a+.45*b,0.,1.); float g=lum(y); y=clamp(g+(y-g)*uRev.y,0.,1.); float t=clamp(g*1.7,0.,1.); y*=mix(uFrio,uCalido,t);
  y=pow(clamp(y,0.,1.),vec3(1./2.2)); y=clamp(.5+(y-.5)*(1.06*uRev.z)-.012,0.,1.); y=y*y*(3.-2.*y)*.35+y*.65; float r=length(vec2(q.x,(q.y-.02)*1.05)); y*=1.-uRev.w*pow(clamp(r-.28,0.,1.),1.35); y+=(az(gl_FragCoord.xy+fract(uT*7.31)*911.)+az(gl_FragCoord.yx+fract(uT*3.17)*533.)-1.)*uRev2.z; o=vec4(y*(1.-uRev3.y),1.); }`;

export const FS_ENCIMA = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uA; uniform vec4 uK; ${LIN} void main(){ vec4 a=texture(uA,vU); vec3 c=a.a>0.?lin(a.rgb/a.a)*a.a:vec3(0.); o=vec4(c*uK.rgb,a.a*uK.a); }`;
/** pasillo hecho de números: cuatro capas de paredes con cifras que laten */
export const FS_NUMEROS = `${CAB}in vec2 vU; out vec4 o; uniform sampler2D uDig; uniform vec2 uTan; uniform float uT; uniform vec4 uP; uniform vec3 uCa,uCb,uCc; uniform vec4 uOnda; // P: x, y, avance, giro · onda: fuerza, dónde va el pulso, encendido, luz del fondo
${AZAR}
vec3 capa(vec3 ro,vec3 rd,float R,vec2 cel,float sem,float llena){
  vec2 a=abs(rd.xy)+1e-5,s=(R-sign(rd.xy)*ro.xy)/a; bool la=s.x<s.y; float t=min(s.x,s.y); vec3 p=ro+rd*t; float cara=la?(rd.x>0.?1.:2.):(rd.y>0.?3.:4.); float v=la?-p.y:-p.x; vec2 q=vec2(p.z,v)/cel+vec2(0.,sem*3.7);
  if(la?rd.x>0.:rd.y<0.) q.x=-q.x; vec2 dx=dFdx(q),dy=dFdy(q); float me=max(length(dx),length(dy)); vec2 id=floor(q),f=fract(q); float fi=id.y+cara*131.+sem*977.; float ca=floor(id.x/8.),po=id.x-ca*8.; float h=az(vec2(ca+sem*31.,fi)),h2=az(vec2(ca+7.7,fi*1.3+sem)); if(h>llena) return vec3(0.);
  float ri=floor(uT*(1.+h2*9.)+h*20.)*step(.55,h2); float d=floor(az(vec2(id.x*1.7+ri*3.1,fi+sem*5.))*10.); float gl=po<.5?(h2>.5?11.:15.):po<1.5?(h<.78*llena?0.:1.):po<2.5?10.:po<6.5?d:15.; vec2 g=vec2((gl+clamp(f.x*.86+.07,.0,1.))/16.,f.y); float k=textureGrad(uDig,g,min(abs(dx),vec2(.6))*vec2(1./16.,1.),min(abs(dy),vec2(.6))*vec2(1./16.,1.)).r;
  k=mix(k*1.15,.26,smoothstep(.5,1.5,me)); float on=pow(.5+.5*sin(p.z*.9-uT*7.+sin(fi*.7)*2.2+sem),6.); float pu=exp(-pow((p.z-uOnda.y-sem*.4)*.55,2.)); float br=.055+.30*pow(h2,6.)+on*.30*uOnda.x+pu*.95*uOnda.x; float na=smoothstep(.945,.955,h2); vec3 c=mix(uCa,uCb,smoothstep(.2,.9,h2*.6+on*.55+pu*.3)); c=mix(c,uCc,na); br+=na*.75;
  return c*k*br*exp(-t*.060)*smoothstep(.25,.9,t)*uOnda.z; }
void main(){ vec2 q=(vU*2.-1.)*uTan; float c=cos(uP.w),s=sin(uP.w); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vec3 rd=normalize(vec3(q,1.)),ro=vec3(uP.xy,uP.z); vec3 l=capa(ro,rd,.80,vec2(.125,.215),1.,.40)*1.5+capa(ro,rd,1.40,vec2(.16,.275),2.,.60)+capa(ro,rd,2.5,vec2(.24,.41),3.,.80)*.8+capa(ro,rd,4.4,vec2(.40,.68),4.,.92)*.6;
  float r=length(q); l+=uCb*uOnda.w*(exp(-r*r*26.)*1.6+exp(-r*5.)*.35); o=vec4(l,8.); }`;
