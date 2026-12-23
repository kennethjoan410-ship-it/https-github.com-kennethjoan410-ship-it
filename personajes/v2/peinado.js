/* Todo lo que va pegado a la cabeza: orejas, cejas, bigote, pelo, gorra y cola de caballo. */
import * as THREE from 'three';
import {cl,lerp,ss,smin,smax,gauss,elipsoide,esfera,capsula,caja,malla,oclusion,grad,rayo,azar,pegar,podar} from './sdf.js';
import {piel,pelo,tela} from './materiales.js';
import {mechones} from './pelo.js';
import {geoDe} from './boca.js';
const V3=(...a)=>new THREE.Vector3(...a);const BA=(a,n)=>new THREE.BufferAttribute(a,n);
export const lin=(h)=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};

/* ---------- orejas ---------- */
export function orejas(D,mp,{tam=1,pos=[0.166,0.004,-0.006],abre=0.42}={}){
  const g=new THREE.Group();const f=(u,v,w)=>{u/=tam;v/=tam;w/=tam;
    let d=elipsoide(u,v,w,0,0.002,0,0.030,0.043,0.0085);const k=Math.sqrt((u/0.0255)**2+((v-0.003)/0.038)**2)-1;const an=Math.atan2(v-0.003,-u);
    const rim=Math.sqrt((k*0.030)**2+(w-0.0065)**2)-lerp(0.0062,0.0035,ss(1.9,2.9,Math.abs(an-0.25)));d=smin(d,rim,0.006);
    d=smax(d,-elipsoide(u,v,w,0.005,-0.003,0.0135,0.0150,0.0195,0.0115),0.006);d=smin(d,esfera(u,v,w,0.010,-0.038,0.002,0.0115),0.010);d=smin(d,elipsoide(u,v,w,0.021,-0.005,0.008,0.006,0.009,0.0055),0.006);
    d=smin(d,capsula(u,v,w,-0.010,0.018,0.006,0.012,0.012,0.007,0.0042,0.0035),0.006);return d*tam;};
  const m=malla(f,[-0.042*tam,-0.060*tam,-0.014*tam],[0.042*tam,0.054*tam,0.022*tam],0.0026*tam),n=m.pos.length/3;const co=new Float32Array(n*3),ao=new Float32Array(n),zo=new Float32Array(n),re=new Float32Array(n*3);const P=D.piel;
  for(let i=0;i<n;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],q=[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]];ao[i]=oclusion(f,p,q,0.022*tam,1.25);const k=0.30+0.35*(1-ao[i])+0.25*ss(0.3,1,Math.abs(p[1])/0.05);for(let e=0;e<3;e++)co[i*3+e]=lerp(P.piel[e],P.rojo[e],cl(k));re[i*3]=p[0]+0.3;re[i*3+1]=p[1]+0.3;re[i*3+2]=p[2]-0.4;}
  const ge=geoDe(m,{color:BA(co,3),aAO:BA(ao,1),aZona:BA(zo,1),aRest:BA(re,3)});
  for(const s of [1,-1]){const e=new THREE.Mesh(ge,mp);e.castShadow=e.receiveShadow=true;const h=new THREE.Group();h.add(e);/* u=+adelante, w=+afuera */
    const X=V3(-Math.sin(abre)*1,0,Math.cos(abre)),W=V3(Math.cos(abre),0,Math.sin(abre)),Y=V3(0,1,0);const M=new THREE.Matrix4();M.makeBasis(X,Y,W);if(s<0){M.premultiply(new THREE.Matrix4().makeScale(-1,1,1));}M.setPosition(s*pos[0],pos[1],pos[2]);h.matrixAutoUpdate=false;h.matrix.copy(M);g.add(h);}
  return g;}

/* ---------- cejas ---------- */
export function cejas(C,mat,o){// o: n, filas, largo, r, x0, x1, y(u), cae
  const L=[],raiz=[],punta=[];for(const s of [1,-1])for(let q=0;q<o.filas;q++)for(let i=0;i<o.n;i++){const u=(i+0.5*(q%2))/(o.n-0.5);if(u>1)continue;const j=azar(i*5.1+q*17+s*3)-0.5;
    const x=lerp(o.x0,o.x1,u),alto=o.alto*(1-0.55*u*u),y=o.y(u)+(q/(Math.max(o.filas-1,1))-0.5)*alto+j*0.0015;const dir=o.dir(u,q),l=o.largo*(1-(o.varia??0.2)+2*(o.varia??0.2)*azar(i*2.3+q*7))*(1-0.25*Math.abs(u-0.45));
    const x1=x+dir[0]*l,y1=y+dir[1]*l;const a=[s*x,y,C.zc(s*x,y)],b=[s*x1,y1,C.zc(s*x1,y1)];const g0=grad(C.f,...a),g1=grad(C.f,...b);const h=o.r*0.55;
    const mid=[(a[0]+b[0])/2+g0[0]*o.r*1.5,(a[1]+b[1])/2+g0[1]*o.r*1.5+(o.arco||0)*l,(a[2]+b[2])/2+g0[2]*o.r*1.5];L.push({p:[[a[0]-g0[0]*0.001,a[1]-g0[1]*0.001,a[2]-g0[2]*0.001],mid,[b[0]+g1[0]*h,b[1]+g1[1]*h,b[2]+g1[2]*h]],n:g0,r:o.r*(1-0.35*u)*(0.85+0.3*azar(i+q*3)),plano:0.62,s:azar(i*7.7+q+s)*0.9,raiz:0.55,ao0:0.75});raiz.push(a);punta.push(b);}
  const ge=mechones(L,{ns:7,nl:6,color:o.color,claro:o.claro}),m=new THREE.Mesh(ge,mat);m.castShadow=false;m.receiveShadow=true;const A=C.anclas(raiz),B=C.anclas(punta);const dA=new Float32Array(L.length*3),dB=new Float32Array(L.length*3);
  return {m,aplicar(e){A.mover(e);B.mover(e);for(let i=0;i<dA.length;i++){dA[i]=A.out[i]-A.R[i];dB[i]=B.out[i]-B.R[i];}ge.userData.mover(dA,dB);}};}

/* ---------- bigote: mechones que salen de abajo de la nariz y caen a los lados ---------- */
export function bigote(C,mat,o){
  const L=[],raiz=[],punta=[];const y0=o.y0,B=C.M[1];let k=0;
  for(const s of [1,-1])for(let q=0;q<o.capas;q++)for(let i=0;i<o.n;i++){const u=(i+(q%2)*0.5)/(o.n-0.5);const r1=azar(k*1.7+0.3)-0.5,r2=azar(k*2.9+5)-0.5,r3=azar(k*4.1+9);k++;
    const x=0.0025+o.ancho*0.62*Math.pow(u,0.95)+r1*0.002,yb=y0-0.010*u*u-q*0.0042;const a=[s*x,yb,C.zc(s*x,yb)];const ga=grad(C.f,...a);
    const an=lerp(-1.45,-0.42,Math.pow(u,0.75))+r2*0.10,l=lerp(o.l0,o.l1,Math.sin(Math.min(u*1.15,1)*Math.PI*0.62))*(0.88+0.24*r3)*(1-0.10*q);
    const dx=Math.cos(an)*l,dy=Math.sin(an)*l;const fuera=lerp(o.gordo,o.gordo*0.62,u)*(1-q*0.20)+0.0015;
    const pt=(v,h,cur)=>{const X=x+dx*v,Y=yb+dy*v-cur*v*v;const z=C.zc(s*X,Math.max(Y,B-0.004));const g=grad(C.f,s*X,Math.max(Y,B+0.004),z);return [s*X+g[0]*h*0.35,Y+Math.min(g[1],0.2)*h*0.2,z+Math.max(g[2],0.55)*h];};
    const c=o.cae*(1-0.3*u);L.push({p:[[a[0]-ga[0]*0.002,a[1]-ga[1]*0.002,a[2]-ga[2]*0.002],pt(0.28,fuera*0.95,c),pt(0.62,fuera*1.0,c),pt(1,fuera*0.55,c)],n:[s*0.25*u,0.15,1],r:o.r*(0.8+0.45*r3),plano:0.6,s:cl(r3*0.75+q*0.12+(1-u)*0.1),raiz:0.6,punta:0.62,ao0:0.45});
    raiz.push(a);const tp=[s*(x+dx),Math.max(yb+dy-c,B+0.001),0];tp[2]=C.zc(tp[0],tp[1]);punta.push(tp);}
  const ge=mechones(L,{ns:11,nl:8,color:o.color,claro:o.claro}),m=new THREE.Mesh(ge,mat);m.castShadow=true;m.receiveShadow=true;const A=C.anclas(raiz,{q:0.15}),Bp=C.anclas(punta,{q:0.30});const dA=new Float32Array(L.length*3),dB=new Float32Array(L.length*3);
  return {m,aplicar(e,meneo=0){const mm=0.0075*Math.tanh(meneo*7);/* rebote: 7 mm como mucho */A.mover(e);Bp.mover(e);for(let i=0;i<dA.length;i+=3){for(let q=0;q<3;q++){dA[i+q]=A.out[i+q]-A.R[i+q];dB[i+q]=Bp.out[i+q]-Bp.R[i+q];}const j=e.boca||0;dA[i+2]+=0.004*j;dB[i+1]+=0.004*j+mm;dB[i+2]+=0.012*j+Math.abs(mm)*0.4;}ge.userData.mover(dA,dB);}};}

/* ---------- pelo por "meridianos": todo peinado hacia un punto (la cola o la coronilla) ---------- */
function capaPelo(f,{centro,eje,grosor,corte,ejeX,color,claro,mat,caja:bb,paso=0.0052,suave=0.012,k=1}){
  const c=V3(...centro),e=V3(...eje).sub(c).normalize(),e1=V3(...(ejeX||[1,0,0])),e2=V3().crossVectors(e,e1).normalize();e1.crossVectors(e2,e).normalize();const d=V3();
  const coord=(x,y,z)=>{d.set(x-c.x,y-c.y,z-c.z);const l=d.length()||1;const th=Math.acos(cl(d.dot(e)/l,-1,1)),ph=Math.atan2(d.dot(e1),d.dot(e2));return [th,ph,l];};
  const F=(x,y,z)=>{const b=f(x,y,z);if(b>0.05)return b-0.02;const [th,ph]=coord(x,y,z);return smax(b-grosor(th,ph,x,y,z),corte(x,y,z),suave);};
  const m=podar(malla(F,bb[0],bb[1],paso),f),n=m.pos.length/3;const T=new Float32Array(n*3),Hh=new Float32Array(n*2),A=new Float32Array(n),Co=new Float32Array(n*3),p=V3(),t=V3(),nn=V3();
  for(let i=0;i<n;i++){p.fromArray(m.pos,i*3);nn.fromArray(m.nor,i*3);const [th,ph]=coord(p.x,p.y,p.z);t.copy(e).addScaledVector(d.normalize(),-e.dot(d)).normalize();t.addScaledVector(nn,-t.dot(nn)).normalize();T.set([t.x,t.y,t.z],i*3);Hh[i*2]=ph*2.2*k;Hh[i*2+1]=th*2;
    A[i]=lerp(0.45,1,ss(-0.0035,0.0045,-corte(p.x,p.y,p.z)-0.004))*oclusion(F,[p.x,p.y,p.z],[nn.x,nn.y,nn.z],0.016,1.0);const s=0.5+0.5*Math.sin(ph*31+Math.sin(ph*9)*2);const q=cl(0.15+0.5*s*0.6);for(let j=0;j<3;j++)Co[i*3+j]=lerp(color[j],claro[j],q);}
  const ge=geoDe(m,{aTan:BA(T,3),aHilo:BA(Hh,2),aAO:BA(A,1),color:BA(Co,3),aRest:BA(new Float32Array(m.pos),3)});const me=new THREE.Mesh(ge,mat);me.castShadow=me.receiveShadow=true;
  /* punto sobre el pelo en una dirección (th,ph) */
  const sobre=(th,ph,h=0)=>{const s=Math.sin(th),q=V3().addScaledVector(e,Math.cos(th)).addScaledVector(e1,s*Math.sin(ph)).addScaledVector(e2,s*Math.cos(ph));const o=0.5,r=rayo(F,c.x+q.x*o,c.y+q.y*o,c.z+q.z*o,-q.x,-q.y,-q.z,0.5);const R=o-(r<0?0.33:r)+h;return [c.x+q.x*R,c.y+q.y*R,c.z+q.z*R,q];};
  return {me,F,coord,sobre,c,e,e1,e2};}

/* línea donde nace el pelo, según hacia dónde mira ese lado de la cabeza (0 = frente, PI = nuca) */
const linea=(pts)=>(x,z)=>{const a=Math.atan2(Math.abs(x),z);for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const u=(a-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return lerp(pts[i-1][1],pts[i][1],u*u*(3-2*u));}return pts[pts.length-1][1];};

/* ---------- pelo de Lupe ---------- */
export function peloLupe(C,o={}){
  const col=lin(o.color||'#1d110c'),cla=lin(o.claro||'#52301f');const mat=pelo({color:0xffffff,luz:0xa8683c,rugoso:0.46});mat.color.set(0xffffff);const g=new THREE.Group();
  const cola=[0.052,0.172,-0.118],yl=linea([[0,0.128],[0.55,0.122],[0.95,0.080],[1.18,0.032],[1.34,-0.014],[1.44,0.026],[1.58,0.052],[1.82,0.044],[1.98,0.024],[2.3,-0.050],[2.75,-0.098],[3.2,-0.104]]);
  const gro=(th,ph)=>0.0145+0.0030*Math.sin(ph*17+Math.sin(ph*5)*1.6)*ss(0.12,0.5,th)+0.0013*Math.sin(ph*43+1.7)*ss(0.2,0.6,th)-0.006*ss(0.32,0.05,th);
  const S=capaPelo(C.f,{centro:[0,0.030,-0.010],eje:cola,ejeX:[1,0,0],grosor:gro,corte:(x,y,z)=>(yl(x,z)-y)*0.85,color:col,claro:cla,mat,caja:[[-0.20,-0.14,-0.215],[0.20,0.235,0.185]],paso:0.0056});g.add(S.me);
  /* mechones que nacen en el borde y corren hacia la cola */
  const L=[];let k=0;const N=o.borde||46;for(let i=0;i<N;i++){const a=lerp(-2.75,2.75,(i+0.5)/N)+(azar(i*3.3)-0.5)*0.06;if(Math.abs(a)>1.36&&Math.abs(a)<1.80)continue;const x=Math.sin(a)*0.17,z=Math.cos(a)*0.17,y=yl(x,z)+0.004+0.006*azar(i*7);
    const r=rayo(C.f,x/0.17*0.4,y,z/0.17*0.4,-x/0.17,0,-z/0.17,0.5);const px=x/0.17*(0.4-r),pz=z/0.17*(0.4-r);const [th,ph]=S.coord(px,y,pz);const th1=lerp(th,0.22,0.55+0.4*azar(i*1.9)),dp=(azar(i*4.7)-0.5)*0.10;const p=[[px*0.985,y-0.002,pz*0.985]];
    for(let q=1;q<=5;q++){const u=q/5;p.push(S.sobre(lerp(th,th1,u),ph+dp*u,lerp(0.0008,-0.0050,u*u)).slice(0,3));}L.push({p,n:[x*5,0.4,z*5],n2:[0,1,-0.2],r:0.0080*(0.75+0.6*azar(i*5.9)),plano:0.42,raiz:0.35,punta:0.8,s:azar(i*2.7),ao0:0.6});k++;}
  /* fleco: barrido hacia su izquierda (+x), más dos mechones sueltos en las sienes */
  const fr=(x,y,h)=>{const z=C.zc(x,y),q=grad(C.f,x,y,z);return [x+q[0]*h,y+q[1]*h,z+q[2]*h];};
  const F=o.fleco||[[-0.030,0.150,0.030,0.138,0.086,0.112,0.128,0.066,1],[-0.036,0.146,0.016,0.128,0.066,0.104,0.112,0.070,1],[-0.026,0.154,0.044,0.147,0.100,0.122,0.139,0.060,1],[-0.040,0.142,0.000,0.121,0.044,0.100,0.086,0.079,0.9],[-0.020,0.158,0.056,0.155,0.112,0.130,0.147,0.050,0.9],[-0.043,0.139,-0.014,0.118,0.022,0.099,0.056,0.086,0.7],
    [-0.046,0.148,-0.082,0.132,-0.112,0.104,-0.134,0.058,0.9],[-0.044,0.152,-0.090,0.140,-0.124,0.112,-0.146,0.052,0.85],[-0.048,0.143,-0.074,0.124,-0.098,0.100,-0.118,0.068,0.7]];
  for(const [i,q] of F.entries()){const h=0.011+0.005*(i%3===0?1:azar(i));L.push({p:[fr(q[0],q[1],0.012),fr(q[2],q[3],h+0.010),fr(q[4],q[5],h+0.008),fr(q[6],q[7],h*0.35+0.003)],n:[0,0.5,1],r:0.0172*q[8],plano:0.44,raiz:0.45,punta:0.66,s:0.25+0.6*azar(i*3.1),ao0:0.7});}
  /* mechones largos que enmarcan la cara */
  for(const s of [1,-1])for(const [i,q] of [[0.158,0.070,0.180,0.018,0.074,0.182,-0.048,0.078,0.163,-0.112,0.092,0.150,-0.150,0.100,0.0118],[0.152,0.080,0.176,0.030,0.090,0.177,-0.030,0.094,0.158,-0.088,0.104,0.150,-0.118,0.108,0.0092],[0.162,0.060,0.183,0.004,0.056,0.186,-0.056,0.058,0.172,-0.104,0.070,0.164,-0.134,0.078,0.0084]].entries()){const k=s>0?1:0.92;const a=fr(s*q[0],q[1],0.003);
    L.push({p:[a,[s*q[2],q[3],q[4]],[s*q[5],q[6]*k,q[7]],[s*q[8],q[9]*k,q[10]],[s*q[11],q[12]*k,q[13]]],n:[s,0,0.6],r:q[14],plano:0.46,raiz:0.5,punta:0.7,s:0.2+0.5*azar(i*3+s),ao0:0.7});}
  const me=new THREE.Mesh(mechones(L,{ns:13,nl:8,color:col,claro:cla}),mat);me.castShadow=me.receiveShadow=true;g.add(me);
  /* cola alta de lado: sale de la coronilla, da la vuelta y cae junto a la cara; con huesitos en cadena para que brinque */
  const base=V3(...S.sobre(0.02,0,-0.003).slice(0,3)),K=[];const nC=o.nCola||60;
  const cam=new THREE.CatmullRomCurve3([[-0.010,-0.016,0.006],[0.024,0.032,-0.006],[0.074,0.062,-0.012],[0.124,0.028,-0.006],[0.150,-0.052,0.010],[0.156,-0.142,0.028],[0.140,-0.226,0.044],[0.118,-0.286,0.056]].map(p=>V3(...p)),false,'centripetal');
  {const pt=V3(),tg=V3(),nr=V3(),bn=V3(),Z=V3(0.15,0,1);for(let i=0;i<nC;i++){const a=i*2.399,r=Math.sqrt((i+0.5)/nC),cx=Math.cos(a)*r,cy=Math.sin(a)*r,j=azar(i*3.9),fin=lerp(0.84,1.0,j)*(1-0.10*r);const P=[];let nn=null;
      for(let q=0;q<8;q++){const v=q/7*fin;cam.getPointAt(Math.min(v,1),pt);cam.getTangentAt(Math.min(v,1),tg);nr.crossVectors(tg,Z).normalize();bn.crossVectors(tg,nr).normalize();const w=lerp(0.016,0.050,ss(0.04,0.42,v))*lerp(1,0.42,ss(0.60,1.0,v))*(1-0.35*gauss((v-0.13)**2,0.05));P.push([pt.x+nr.x*cx*w+bn.x*cy*w*0.86,pt.y+nr.y*cx*w+bn.y*cy*w*0.86,pt.z+nr.z*cx*w+bn.z*cy*w*0.86]);if(q===4)nn=[nr.x*cx+bn.x*cy,nr.y*cx+bn.y*cy,nr.z*cx+bn.z*cy];}
      K.push({p:P,n:[nn[0]+0.05,nn[1]+0.05,nn[2]+0.1],r:0.0128*(0.8+0.5*j),plano:0.58,raiz:0.5,punta:0.62,s:j*0.9,ao0:0.55});}}
  const gc=mechones(K,{ns:18,nl:7,color:col,claro:cla}),nb=7,Vv=gc.userData.V,cnt=Vv.length,si=new Uint16Array(cnt*4),sw=new Float32Array(cnt*4);for(let i=0;i<cnt;i++){const v=cl(Vv[i])*(nb-1.001),b=Math.floor(v),q=v-b;si[i*4]=b;si[i*4+1]=Math.min(b+1,nb-1);sw[i*4]=1-q;sw[i*4+1]=q;}
  gc.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));gc.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
  const huesos=[],pasos=[[0,0,0]];{const u=V3(),w=V3();for(let i=1;i<nb;i++){cam.getPointAt(i/(nb-1),u);cam.getPointAt((i-1)/(nb-1),w);if(i===1)w.set(0,0,0);u.sub(w);pasos.push([u.x,u.y,u.z]);}}for(let i=0;i<nb;i++){const b=new THREE.Bone();b.position.set(...pasos[i]);if(i)huesos[i-1].add(b);huesos.push(b);}
  const sk=new THREE.SkinnedMesh(gc,mat);sk.frustumCulled=false;sk.castShadow=sk.receiveShadow=true;const cg=new THREE.Group();cg.position.copy(base);cg.add(sk);sk.add(huesos[0]);sk.bind(new THREE.Skeleton(huesos));g.add(cg);
  /* liga de tela con pliegues */
  const fl=(x,y,z)=>{const a=Math.atan2(y,x);const R=0.0270,q=Math.sqrt(x*x+y*y)-R;return Math.sqrt(q*q+(z*0.92)**2)-(0.0125+0.0022*Math.sin(a*13+z*90)+0.0010*Math.sin(a*29));};
  const ml=malla(fl,[-0.046,-0.046,-0.020],[0.046,0.046,0.020],0.0034),nl=ml.pos.length/3,ao=new Float32Array(nl),cl2=new Float32Array(nl*3).fill(1);for(let i=0;i<nl;i++)ao[i]=oclusion(fl,[ml.pos[i*3],ml.pos[i*3+1],ml.pos[i*3+2]],[ml.nor[i*3],ml.nor[i*3+1],ml.nor[i*3+2]],0.012,1.3);
  const lg=new THREE.Mesh(geoDe(ml,{aAO:BA(ao,1),aRest:BA(new Float32Array(ml.pos),3),color:BA(cl2,3)}),tela({color:o.liga||0xf6b51e,tipo:'algodon',sheen:0.5}));{const u=V3(),w=V3();cam.getPointAt(0.10,u);cam.getTangentAt(0.10,w);lg.position.copy(base).add(u);lg.lookAt(lg.position.clone().add(w));}lg.castShadow=lg.receiveShadow=true;g.add(lg);
  return {g,mat,cola(ax,az,ay=0){huesos.forEach((h,i)=>{if(!i)return;const k=[0,0.10,0.26,0.44,0.60,0.74,0.86][i];h.rotation.set(ax*k,ay*k,az*k);});}};}

/* ---------- costuras: puntaditas de hilo de verdad ---------- */
export function puntadas(tramos,{color=0xf1e6cf,largo=0.0052,r=0.00075,paso=0.0088}={}){// tramos: [{p:[Vector3…], n:[Vector3…]}]
  const M=[],m=new THREE.Matrix4(),q=V3(),t=V3(),b=V3(),n=V3();for(const tr of tramos){const c=new THREE.CatmullRomCurve3(tr.p),L=c.getLength(),k=Math.max(2,Math.round(L/paso));for(let i=0;i<k;i++){const u=(i+0.5)/k;c.getPointAt(u,q);c.getTangentAt(u,t);const f=u*(tr.n.length-1),j=Math.min(tr.n.length-2,Math.floor(f));n.copy(tr.n[j]).lerp(tr.n[j+1],f-j).normalize();b.crossVectors(t,n).normalize();n.crossVectors(b,t).normalize();m.makeBasis(b,t,n);m.setPosition(q.x+n.x*r*0.35,q.y+n.y*r*0.35,q.z+n.z*r*0.35);M.push(m.clone());}}
  const g=new THREE.CapsuleGeometry(r,largo,2,6),i=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color,roughness:0.8}),M.length);M.forEach((x,k)=>i.setMatrixAt(k,x));i.receiveShadow=true;i.frustumCulled=false;return i;}

/* ---------- gorra de Don Chepe (6 gajos, botón, visera cosida y parche con su engranaje) ---------- */
function dibujoParche(){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const C=S/2;x.fillStyle='#f3e6c8';x.beginPath();x.arc(C,C,C,0,7);x.fill();
  x.lineWidth=20;x.strokeStyle='#8d1f16';x.beginPath();x.arc(C,C,C-22,0,7);x.stroke();x.setLineDash([16,12]);x.lineWidth=5;x.strokeStyle='#fff3d6';x.beginPath();x.arc(C,C,C-22,0,7);x.stroke();x.setLineDash([]);
  x.fillStyle='#2b4a63';x.beginPath();const n=9;for(let i=0;i<n*4;i++){const a=(i-0.5)/(n*4)*Math.PI*2-Math.PI/2,r=(i%4===0||i%4===1)?158:124;x.lineTo(C+Math.cos(a)*r,C+Math.sin(a)*r);}x.closePath();x.fill();x.fillStyle='#f3e6c8';x.beginPath();x.arc(C,C,78,0,7);x.fill();
  /* llave cruzada */
  x.save();x.translate(C,C);x.rotate(-Math.PI/4);x.fillStyle='#e0922a';x.strokeStyle='#5d3510';x.lineWidth=7;x.beginPath();x.moveTo(-17,120);x.lineTo(-17,-60);x.arc(0,-104,46,Math.PI*0.62,Math.PI*1.32);x.lineTo(-18,-92);x.lineTo(18,-92);x.lineTo(25,-143);x.arc(0,-104,46,-Math.PI*0.32,Math.PI*0.38);x.lineTo(17,120);x.arc(0,120,17,0,Math.PI);x.closePath();x.fill();x.stroke();x.restore();
  /* hilos */x.globalAlpha=0.10;x.strokeStyle='#000';x.lineWidth=1.5;for(let i=-S;i<S;i+=6){x.beginPath();x.moveTo(i,0);x.lineTo(i+S,S);x.stroke();}x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function gorra(o={}){
  const g=new THREE.Group(),rojo=o.color||0xb3241d;const cy=0.090,cz=-0.012,RX=0.1925,RY=0.158,RZ=0.198;
  const yb=(z)=>0.110+0.085*z;const cop=(x,y,z)=>{let d=elipsoide(x,y,z,0,cy,cz,RX,RY,RZ);const ph=Math.atan2(x,z-cz),r=Math.hypot(x,z-cz);const s=Math.PI/3;const k=ph-Math.round(ph/s)*s;const arco=Math.abs(k)*r;d+=0.0026*Math.exp(-(arco*arco)/(0.0030*0.0030))*ss(0.004,0.03,r);d-=0.0022*Math.cos(k*3)*ss(0.02,0.12,r);
    const y0=yb(z);d-=0.0022*(1-ss(0.010,0.013,y-y0));return smax(d,(y0-y)*0.98,0.005);};
  const f=(x,y,z)=>smin(cop(x,y,z),elipsoide(x,y,z,0,cy+RY+0.003,cz,0.0135,0.0075,0.0135),0.0025);
  const vis=(x,y,z)=>{const ym=0.1275-2.35*x*x-0.03*(z-0.17)-0.35*Math.max(z-0.20,0)**1.5;const pl=elipsoide(x,0,z,0,0,0.092,0.143,1,0.178);return smax(smax(Math.abs(y-ym)*0.88-0.0052,pl,0.007),(0.10-z),0.006);};
  const M=(fn,a,b,paso)=>{const m=malla(fn,a,b,paso),n=m.pos.length/3,ao=new Float32Array(n),co=new Float32Array(n*3).fill(1);const T=(x,y,z)=>Math.min(f(x,y,z),vis(x,y,z));for(let i=0;i<n;i++)ao[i]=oclusion(T,[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]],[m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]],0.022,1.05);return geoDe(m,{aAO:BA(ao,1),color:BA(co,3),aRest:BA(new Float32Array(m.pos),3)});};
  const mt=tela({color:rojo,tipo:'gorra',sheen:0.35,rugoso:0.82}),a=new THREE.Mesh(M(f,[-0.205,0.070,-0.222],[0.205,0.266,0.200],0.0056),mt),b=new THREE.Mesh(M(vis,[-0.152,0.050,0.085],[0.152,0.146,0.282],0.0044),mt);for(const m of [a,b]){m.castShadow=m.receiveShadow=true;g.add(m);}
  const tr=[];const z0=(x,y)=>{const t=rayo(cop,x,y,0.4,0,0,-1,0.8);return 0.4-t;};const desde=(ph,th)=>{const d=V3(Math.sin(ph)*Math.sin(th),Math.cos(th),Math.cos(ph)*Math.sin(th));const t=rayo(cop,d.x*0.4,cy+d.y*0.4,cz+d.z*0.4,-d.x,-d.y,-d.z,0.4);const p=V3(d.x*(0.4-t),cy+d.y*(0.4-t),cz+d.z*(0.4-t)),n=grad(cop,p.x,p.y,p.z);return [p,V3(...n)];};
  for(let k=0;k<6;k++)for(const s of [-1,1]){const P=[],N=[];for(let i=0;i<9;i++){const th=lerp(0.17,1.36,i/8),r=Math.sin(th)*0.19;const [p,n]=desde(k*Math.PI/3+s*0.0062/Math.max(r,0.02),th);if(p.y<yb(p.z)+0.016)break;P.push(p);N.push(n);}if(P.length>2)tr.push({p:P,n:N});}
  for(const e of [0.016,0.034,0.052,0.070]){const P=[],N=[];for(let i=0;i<=22;i++){const a=lerp(-1.18,1.18,i/22),rx=0.143-e*0.80,rz=0.178-e;const x=Math.sin(a)*rx,z=0.092+Math.cos(a)*rz;if(cop(x,0.12,z)<0.004)continue;const t=rayo(vis,x,0.2,z,0,-1,0,0.2);if(t<0)continue;const p=V3(x,0.2-t,z);P.push(p);N.push(V3(...grad(vis,p.x,p.y,p.z)));}if(P.length>3)tr.push({p:P,n:N});}
  g.add(puntadas(tr,{color:o.hilo||0xe88a72,largo:0.0050,r:0.00062,paso:0.0086}));
  /* parche */
  const n=22,P=[],U=[],N=[],I=[];const R=0.0455,py=0.1800;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let u=i/n*2-1,v=j/n*2-1;const du=u*Math.sqrt(1-v*v/2),dv=v*Math.sqrt(1-u*u/2);const x=du*R,y=py+dv*R*0.92,z=z0(x,y),q=grad(cop,x,y,z);const h=0.0030*(1-ss(0.90,1,Math.hypot(du,dv)))+0.0002;const nl=[x*0.9/0.19,(y-cy)*1.0/0.158,0.9];const l=Math.hypot(...nl);P.push(x+nl[0]/l*h,y+nl[1]/l*h,z+nl[2]/l*h+0.0015);N.push(nl[0]/l,nl[1]/l,nl[2]/l);U.push(0.5+du*0.5,0.5+dv*0.5);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
  const gp=new THREE.BufferGeometry();gp.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gp.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));gp.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));gp.setIndex(I);const pm=new THREE.Mesh(gp,new THREE.MeshStandardMaterial({map:dibujoParche(),roughness:0.85}));pm.receiveShadow=true;g.add(pm);
  return {g,f:cop};}

/* ---------- pelo canoso de Don Chepe (abajo de la gorra) ---------- */
export function peloChepe(C,o={}){
  const col=lin(o.color||'#4c4742'),cla=lin(o.claro||'#a9a29a');const mat=pelo({color:0xffffff,luz:0xb8b0a6,rugoso:0.6});const g=new THREE.Group();
  const yl=linea([[0,0.16],[0.95,0.135],[1.12,0.070],[1.24,0.010],[1.34,-0.030],[1.44,-0.010],[1.54,0.046],[1.78,0.046],[2.0,-0.010],[2.35,-0.070],[2.8,-0.094],[3.2,-0.098]]);
  const S=capaPelo(C.f,{centro:[0,0.02,-0.012],eje:[0,0.22,-0.040],ejeX:[1,0,0],grosor:(th,ph)=>0.0095+0.0020*Math.sin(ph*24+Math.sin(ph*7)*1.8+th*3),corte:(x,y,z)=>(yl(x,z)-y)*0.8,color:col,claro:cla,mat,caja:[[-0.205,-0.125,-0.215],[0.205,0.140,0.150]],paso:0.0054,suave:0.016});g.add(S.me);
  const L=[];const N=92;for(let i=0;i<N;i++)for(let q=0;q<3;q++){const a=lerp(-Math.PI,Math.PI,(i+0.5*q)/N)+(azar(i*3.3+q)-0.5)*0.05,A=Math.abs(a);if(A<1.14||(A>1.47&&A<1.86))continue;const sa=Math.sin(a),ca=Math.cos(a),y=yl(sa,ca)+0.014+q*0.024+0.010*azar(i*7+q);if(y>0.105)continue;
      const r=rayo(C.f,sa*0.4,y,ca*0.4,-sa,0,-ca,0.5),px=sa*(0.4-r),pz=ca*(0.4-r);const l=(A<1.5?0.030:0.044)*(0.8+0.5*azar(i*2.2+q)),at=A<1.5?-0.30:0.10*(azar(i)-0.5);const h=0.010;const sx=at*ca*Math.sign(a)*-1,sz=at*-sa*Math.sign(a)*-1;
      L.push({p:[[px*1.0,y+0.010,pz*1.0],[px+sa*h+sx*l*0.4*-1,y-l*0.35,pz+ca*h+sz*l*0.4*-1],[px+sa*h*0.95-sx*l*0.8,y-l*0.75,pz+ca*h*0.95-sz*l*0.8],[px+sa*h*0.55-sx*l,y-l,pz+ca*h*0.55-sz*l]],n:[sa,0.1,ca],r:0.0060*(0.75+0.5*azar(i*5.9+q)),plano:0.55,raiz:0.5,punta:0.7,s:azar(i*2.7+q*3),ao0:0.6});}
  const me=new THREE.Mesh(mechones(L,{ns:8,nl:7,color:col,claro:cla}),mat);me.castShadow=me.receiveShadow=true;g.add(me);return {g,mat};}
