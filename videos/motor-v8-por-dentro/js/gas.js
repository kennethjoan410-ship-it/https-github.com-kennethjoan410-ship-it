/* Lo que pasa adentro de cada cilindro, según en qué grado va: mezcla fresca (celeste), chispa, llama que nace en la bujía y barre la cámara, y gas quemado que sale.
   c = grados del cilindro: 0 arriba al explotar, 0-180 fuerza, 180-360 escape, 360-540 admisión, 540-720 compresión. */
import * as THREE from 'three';
import {VAL,CIL,cil,piston,ciclo,ORDEN,buzoAlza,balancin,D,OFF,SP,DZ} from './motor8.js';
const V3=(...a)=>new THREE.Vector3(...a),R2=Math.SQRT1_2,rad=Math.PI/180,ss=(a,b,x)=>{x=Math.min(Math.max((x-a)/(b-a),0),1);return x*x*(3-2*x);};
export const llama=(c)=>{const k=c>360?c-720:c;return k<-16||k>125?0:ss(-16,8,k)*Math.exp(-Math.max(k-14,0)/42)*(1-ss(95,125,k));};
export const chispa=(c)=>{const k=c>360?c-720:c;return k<-27||k>-6?0:Math.min(1,(k+27)/2)*(1-ss(-12,-6,k));};
const NOI=`float hh(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function crearGas(mo){
  const {MBs,G,g}=mo,grupo=new THREE.Group();g.add(grupo);
  const ge=new THREE.CylinderGeometry(50.3,50.3,1,40,1,false);ge.translate(0,.5,0);const n8=()=>new THREE.InstancedBufferAttribute(new Float32Array(8),1).setUsage(THREE.DynamicDrawUsage),aY=n8(),aC=n8(),aB=n8();ge.setAttribute('aY',aY);ge.setAttribute('aC',aC);ge.setAttribute('aB',aB);
  const U={uK:{value:1},uMez:{value:1},uFue:{value:1},uHum:{value:1},uFino:{value:1}};/* uFino 0 = llama sencilla: para velocidad real, donde se juntan muchas fotos y el detalle no se ve */
  const mt=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
    vertexShader:`attribute float aY,aC,aB;varying vec3 vL,vO;varying float vY,vC,vB;void main(){vec3 p=position;float top=37.;p.y=mix(aY,top,position.y);vL=p;vY=aY;vC=aC;vB=aB;mat4 m=modelMatrix*instanceMatrix;vO=(inverse(m)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*m*vec4(p,1.);}`,
    fragmentShader:`varying vec3 vL,vO;varying float vY,vC,vB;uniform float uK,uMez,uFue,uHum,uFino;${NOI}
      void main(){vec3 d=normalize(vL-vO);float t0=dot(vL-vO,d);/* salida del cilindro */vec2 q=vO.xz,e=d.xz;float a=dot(e,e),b=dot(q,e),cc=dot(q,q)-50.3*50.3,h=b*b-a*cc;float t1=h>0.?(-b+sqrt(h))/max(a,1e-6):t0;float ty=d.y>0.?(37.-vO.y)/max(d.y,1e-6):(vY-vO.y)/min(d.y,-1e-6);t1=min(t1,ty);if(t1<=t0)discard;
        float k=vC>360.?vC-720.:vC;float V=max((-vY)+16.,1.);/* alto promedio del gas */
        float rf=smoothstep(-18.,30.,k)*125.;bool ley=k>-20.&&k<200.;float T=k<14.?1.:exp(-(k-14.)/42.),TF=(k<24.?1.:exp(-(k-24.)/78.))*smoothstep(150.,100.,k);
        int N=uFino>.5?15:8;float dt=(t1-t0)/float(N),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 col=vec3(0.);float al=0.;vec3 bu=vec3(29.,15.5,vB);
        for(int i=0;i<15;i++){if(i>=N||al>.985)break;vec3 p=vO+d*(t0+dt*(float(i)+j));float r=length(p.xz);float te=r<47.4?14.+.4245*(p.x-4.)+1.2:0.;te=max(te,0.);float m=smoothstep(.0,2.5,te-p.y)*smoothstep(50.3,48.5,r)*smoothstep(0.,2.,p.y-vY);if(m<=0.)continue;
          float n1=rr(p*.055+vec3(vC*.03,-vC*.05,vB))*.65+rr(p*.13+vec3(3.,-vC*.09,vB*2.))*.35;float quem=0.;if(k>-18.&&k<=360.)quem=k>40.?1.:smoothstep(-9.,9.,rf*(.72+.55*n1)-length(p-bu));
          /* mezcla fresca: más densa mientras más se aprieta */
          float fr=(vC>335.||k<45.)?1.-quem:0.;float dens=fr*.0052*pow(104./V,.62)*(.55+.9*n1)*uMez;vec3 cm=mix(vec3(.30,.66,1.),vec3(.52,.84,1.),n1);float go=smoothstep(.80,.93,rr(p*.36+vec3(0.,vC*.05,vB)));cm=mix(cm,vec3(1.,.80,.36),go*.8);dens*=1.+go*2.2;
          /* llama */
          float f=quem*TF*(k<150.?1.:0.),df=0.;vec3 cf=vec3(0.);
          if(f>.004){/* lenguas de fuego: ruido torcido, rojo oscuro en las orillas y casi blanco en el corazón */vec3 h=vec3(0.,-k*.10,vB),q=uFino>.5?p+20.*(vec3(rr(p*.050+h),rr(p*.050+h+7.),rr(p*.050+h+13.))-.5):p;float le=1.-abs(2.*rr(q*.070+vec3(0.,-k*.12,vB))-1.);if(uFino>.5)le=le*.66+(1.-abs(2.*rr(q*.165+vec3(5.,-k*.20,vB*1.7))-1.))*.34;float cal=clamp(TF*(.06+1.18*le*le+.08*le),0.,1.);
            cf=mix(vec3(.30,.010,.0),vec3(1.,.085,.004)*.95,smoothstep(.08,.30,cal));cf=mix(cf,vec3(1.,.27,.010)*1.45,smoothstep(.28,.56,cal));cf=mix(cf,vec3(1.,.60,.09)*2.5,smoothstep(.58,.92,cal));cf+=vec3(1.,.50,.12)*3.4*quem*(1.-quem)*smoothstep(46.,8.,k);
            df=f*.115*pow(60./(V+22.),.50)*(.22+1.05*smoothstep(.20,.66,le))*uFue;}
          /* gas quemado */
          float hu=quem*smoothstep(35.,120.,k)*(1.-smoothstep(300.,372.,k));float dh=hu*.0085*(.3+1.1*n1)*uHum;vec3 ch=mix(vec3(.30,.27,.26),vec3(.75,.30,.12),exp(-max(k-70.,0.)/45.)*.8);
          float s=(dens+df+dh)*m*dt;float w=1.-exp(-s);vec3 c=(cm*dens*.95+cf*df+ch*dh)/max(dens+df+dh,1e-6);col+=(1.-al)*w*c;al+=(1.-al)*w*(df>dens+dh?.94:1.);}
        gl_FragColor=vec4(col*uK,al*uK);}`});
  const me=new THREE.InstancedMesh(ge,mt,8);me.frustumCulled=false;me.renderOrder=5;grupo.add(me);const zb=[];
  for(let n=1;n<=8;n++){const {b,j}=cil(n),i=b>0?j:3-j,s=i%2?-1:1;me.setMatrixAt(n-1,new THREE.Matrix4().copy(MBs[b]).multiply(new THREE.Matrix4().makeTranslation(0,0,CIL[i])));zb.push(-s*7.5);aB.setX(n-1,-s*7.5);}
  /* chispa en la punta de la bujía */
  const pq=new THREE.PlaneGeometry(1,1),aS=n8();pq.setAttribute('aS',aS);const uCh={uEsc:{value:1},uRa:{value:1}},mc=new THREE.ShaderMaterial({uniforms:uCh,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float aS;varying vec2 u;varying float s;uniform float uEsc;void main(){u=uv*2.-1.;s=aS;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*.072*uEsc*step(.001,aS);p.z+=.004*uEsc;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec2 u;varying float s;uniform float uRa;${NOI}void main(){float r=length(u),a=atan(u.y,u.x);float ra=pow(max(0.,rr(vec3(cos(a)*3.+s*40.,sin(a)*3.,s*17.))),3.)*exp(-r*3.2)*3.;float n=exp(-r*r*70.)*5.+exp(-r*r*12.)*.8+ra*uRa;n*=smoothstep(1.,.6,r)*smoothstep(0.,.25,s);gl_FragColor=vec4(vec3(.62,.80,1.)*n+vec3(1.)*exp(-r*r*120.)*4.*s,1.);}`});
  const ch=new THREE.InstancedMesh(pq,mc,8);ch.frustumCulled=false;ch.renderOrder=7;grupo.add(ch);const tip=[];for(let n=1;n<=8;n++){const {b,j}=cil(n),i=b>0?j:3-j,s=i%2?-1:1,p=V3(28.2,14.6,CIL[i]-s*7.5).applyMatrix4(MBs[b]);tip.push(p);ch.setMatrixAt(n-1,new THREE.Matrix4().makeTranslation(p.x,p.y,p.z));}
  /* luz de la explosión */
  const L=[0,1].map(()=>{const l=new THREE.PointLight(0xff7a1e,0,.55,1.6);grupo.add(l);return l;});
  /* partículas: aire con gasolina que entra y humo que sale, siguiendo los conductos de verdad */
  const NP=46,rn=(i)=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x);};const cam={A:[],E:[]};
  for(const v of VAL){const b=v.b,M=MBs[b],i=b>0?Math.floor((v.n-1)/2):3-Math.floor((v.n-1)/2),s=i%2?-1:1,L_=(x,y,z)=>V3(x,y,z).applyMatrix4(M);let pts;const va=(p,a)=>[4+Math.cos(23*rad)*p-Math.sin(23*rad)*a,14+Math.sin(23*rad)*p+Math.cos(23*rad)*a];
    if(v.t==='A'){const sg=-s,m=v.zl+sg*(SP/2-DZ),zp=m-sg*13.2,Z=b*zp+b*OFF,zf=(Z>0?1:-1)*(Math.abs(zp)>SP?46:18);pts=[V3(b*24,352,zf*.6),V3(b*26,308,zf*.8),V3(b*62,303,Z*.62+zf*.38),L_(-140,40,zp),L_(-118,38,zp),L_(-84,38,zp),L_(-48,40,v.zl+sg*10),L_(...va(-5,24),v.zl),L_(...va(-2,8),v.zl)];}
    else{const h=mo.P.HP[v.n];pts=[L_(...va(2,8),v.zl),L_(...va(3,22),v.zl),L_(28,46,v.zl),L_(58,44,v.zl),...h];}
    v.via=new THREE.CatmullRomCurve3(pts,false,'centripetal');v.larga=v.via.getLength();}
  const pg=new THREE.IcosahedronGeometry(1,0),mk=(col,em)=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(em),transparent:true,opacity:.95});return m;};
  const pA=new THREE.InstancedMesh(pg,mk(0x8fd4ff,1.5),8*NP),pG=new THREE.InstancedMesh(pg,mk(0xffc247,1.6),8*NP),pE=new THREE.InstancedMesh(pg,mk(0xffffff,1),8*NP);for(const q of [pA,pG,pE]){q.frustumCulled=false;q.renderOrder=4;grupo.add(q);}
  pE.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(8*NP*3),3);const o=new THREE.Object3D(),tmp=V3(),cc=new THREE.Color(),NOVA=new THREE.Matrix4().makeScale(0,0,0);
  const VA={},VE={};for(const v of VAL)(v.t==='A'?VA:VE)[v.n]=v;
  const est={particulas:1,luz:1,gas:1,solo:0,corto:1e9,azul:null};/* solo: partículas de un solo cilindro · corto: hasta dónde llega el humo (mm) */
  function poner(phi){
    const F=[];for(let n=1;n<=8;n++){const c=ciclo(n,phi),q=piston(n,phi);aY.setX(n-1,q.y);aC.setX(n-1,c);aS.setX(n-1,chispa(c)*(.75+.25*Math.sin(phi*7.3)));const f=llama(c);if(f>.02)F.push([f,n,q.y]);
      const {b,j}=cil(n),i=b>0?j:3-j,M=MBs[b];
      /* admisión: 332° a 604° */
      {const v=VA[n];for(let k=0;k<NP;k++){const id=(n-1)*NP+k,u=rn(k+n*50),c0=300+u*250,vel=2.6+1.1*rn(k*3.1+n);let s=(c-c0)*vel;const L1=v.larga;let vis=c>c0-30&&c<700&&s>0;if(c>=300&&c<c0&&false)vis=false;if(!vis||!est.particulas||(est.solo&&n!==est.solo)){pA.setMatrixAt(id,NOVA);pG.setMatrixAt(id,NOVA);continue;}
          const f1=rn(k*7.7+n*3)*6.283,ro=Math.sqrt(rn(k*5.3+n))*10;if(s<L1){v.via.getPointAt(s/L1,tmp);tmp.x+=ro*Math.cos(f1)*.8;tmp.y+=ro*Math.sin(f1)*.8;tmp.z+=ro*Math.cos(f1+1.7)*.8;}else{/* ya adentro: baja con el pistón y da vueltas */const e=Math.min((s-L1)/160,1),an=f1+(s-L1)*.012,rr=Math.sqrt(rn(k*9.1+n))*42*(.35+.65*e),yt=6-e*(6-(q.y+4)*(.12+.86*rn(k*2.3+n*7)));tmp.set(rr*Math.cos(an),Math.max(yt,q.y+3),CIL[i]+rr*Math.sin(an)).applyMatrix4(M);}
          const go=k%3===0,r=(go?1.5:1.25)*(1-ss(610,700,c))*ss(0,25,s);o.position.copy(tmp);o.scale.setScalar(Math.max(r,1e-4));o.updateMatrix();(go?pG:pA).setMatrixAt(id,o.matrix);(go?pA:pG).setMatrixAt(id,NOVA);}}
      /* escape: 112° a 384° */
      {const v=VE[n];for(let k=0;k<NP;k++){const id=(n-1)*NP+k,u=rn(k+n*31),c0=120+Math.pow(u,1.5)*235,c1=c<100?c+720:c,s=(c1-c0)*(3.0+1.2*rn(k*3.7+n));if(!est.particulas||(est.solo&&n!==est.solo)||s<=0||s>Math.min(v.larga,est.corto)){pE.setMatrixAt(id,NOVA);continue;}
          v.via.getPointAt(s/v.larga,tmp);const f1=rn(k*7.7+n*5)*6.283,ro=Math.sqrt(rn(k*5.9+n))*11;tmp.x+=ro*Math.cos(f1);tmp.y+=ro*Math.sin(f1);tmp.z+=ro*Math.cos(f1+1.7);const r=2.1*ss(0,30,s)*(1-ss(.70,1,s/Math.min(v.larga,est.corto)));o.position.copy(tmp);o.scale.setScalar(Math.max(r,1e-4));o.updateMatrix();pE.setMatrixAt(id,o.matrix);const ca=Math.exp(-s/330);cc.setRGB(.42+2.6*ca,.36+.72*ca,.33+.10*ca);pE.setColorAt(id,cc);}}
    }
    for(const a of [aY,aC,aS])a.needsUpdate=true;for(const q of [pA,pG,pE])q.instanceMatrix.needsUpdate=true;pE.instanceColor.needsUpdate=true;
    F.sort((a,b)=>b[0]-a[0]);L.forEach((l,i)=>{const f=F[i];if(!f){l.intensity=0;return;}const {b,j}=cil(f[1]),k=b>0?j:3-j;l.position.set(8,Math.max(f[2]*.45,-34)+6,CIL[k]).applyMatrix4(MBs[b]);l.intensity=f[0]*.62*est.luz;});
    /* de cerquita: la luz azul de la chispa */if(est.azul){const l=L[1];l.color.setHex(0x9dbcff);l.position.copy(est.azul.p);l.intensity=est.azul.i;}else L[1].color.setHex(0xff7a1e);
    me.visible=est.gas>0;}
  return {grupo,poner,est,U,uCh,L,VA,VE,me,ch,pA,pG,pE};}
