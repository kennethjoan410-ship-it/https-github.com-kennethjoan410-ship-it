/* Las 16 escenas: qué se ve del motor, dónde está la cámara, qué hacen Don Chepe y Tavo, y qué letreros salen. Los tiempos vienen de guion.js. */
import * as THREE from 'three';
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
import {vaiven,parpadeo,hablar,ponerHabla,colgante} from '../../../personajes/v2/movimiento.js';
import * as M from './motor8.js';
import {S,P,W,WE,FIN,B,RPM,DUR,LINEAS,META,TMETA,cuenta,escena} from './guion.js';
import {fi,curva,ritmo} from './giro.js';
import {A} from './actuaciones.js';
import {YM} from './taller.js';
import {crearArco} from './arco.js';
const R2=Math.SQRT1_2,rad=Math.PI/180,V3=(...a)=>new THREE.Vector3(...a),AN=1080,AL=1920;
const atras=(x,s=1.70158)=>{x=cl(x)-1;return x*x*((s+1)*x+s)+1;},golpe=(t,a,f=7)=>t>a?Math.exp(-(t-a)*f):0;
export function crearEscenas({s,cam,mo,gas,taller,chepe,tavo,mini,llave,velo,ele,agua,oleo,gr}){
const P_=mo.P,elG=ele.root.parent;
/* ---------- voces y vida ---------- */
const PAL=LINEAS.flatMap(l=>l.w.map(([p,a,b])=>[p,a,b,l.q,l.id])),deBoca=(q)=>hablar(PAL.filter(p=>p[3]===q).map(p=>p.slice(0,3))),habla={chepe:deBoca('chepe'),tavo:deBoca('tavo')};
const giroCab=(a,t)=>[a.valor('pecho.incl',t)*.55+a.valor('cab.incl',t),a.valor('yaw',t)+a.valor('cad.giro',t)*.4+a.valor('pecho.giro',t)*.55+a.valor('cab.giro',t),a.valor('pecho.lado',t)*.55+a.valor('cab.lado',t)];
function vive(q,a,t,{mira=null,wm=.8,extra=[],toque=null,sacude=0}={}){const Pj=q==='chepe'?chepe:tavo,p=a.en(t),sm=q==='chepe'?4:9,re=Math.sin(t*2.05+sm),v=(k,f=1)=>vaiven(t,sm+k,f);
  p.aire=Math.max(0,p.aire+.13+.13*re);p.hombros[0]+=.08*re;p.hombros[1]+=.08*re;p.cad.x+=.0045*v(0);p.cad.giro+=.018*v(1);p.cad.lado+=.010*v(2);p.pecho.giro+=.030*v(3);p.pecho.lado+=.016*v(4);p.pecho.incl+=.010*re;p.cab.giro+=.040*v(5,1.15);p.cab.incl+=.026*v(6,1.3)-.008*re;p.cab.lado+=.026*v(7,.9);
  for(const [m,k] of [[p.manoI,8],[p.manoD,11]]){m.p[0]+=.022*v(k,1.1);m.p[1]+=.020*v(k+1,1.2)+.008*re;m.p[2]+=.022*v(k+2,.9);m.d[0]+=.06*v(k+3);m.d[1]+=.04*v(k+4);for(let i=1;i<5;i++)m.dedos[i][0]+=.05*vaiven(t,sm+k+i*.9,1.4);}
  const h=habla[q](t);if(h){ponerHabla(p,h);p.cab.incl+=.030*h.habla*Math.sin(t*9.5+sm);p.cab.giro+=.020*h.habla*Math.sin(t*5.3+sm);p.cara.cejas+=.12*h.habla*Math.sin(t*4.1);}
  p.cara.ojos.cierra=Math.max(p.cara.ojos.cierra,parpadeo(t,sm*1.37,extra));p.cara.mira[0]+=.05*vaiven(t,sm+20,2.2);p.cara.mira[1]+=.03*vaiven(t,sm+21,2);toque?.(p);
  if(mira)p.mirar={p:[mira.x,mira.y,mira.z],w:wm};const co=colgante(u=>giroCab(a,u),t);if(q==='tavo'){p.cola=[co[0]*2+.03*v(15)+.5*sacude*Math.sin(t*41+1),co[2]*1.8+.05*v(16)+.9*sacude*Math.sin(t*41),co[1]*1.2];p.cordon=[co[2]*.09+.004*v(17),.004*re-co[0]*.05];}else p.cara.meneo=cl(co[2]*1.2+co[0]*.6,-1,1);Pj.root.visible=true;Pj.aplicar(p);return p;}
/* ---------- cámara en mano ---------- */
const vis={foco:2,ap:14,ao:.6,rAO:.09,esc:1},C0=V3(),C1=V3(),UP=V3(0,1,0);
function camara(p,l,fov,t,{sem=0,mano=1,rol=0,up=null}={}){const v=(k,f=1)=>vaiven(t,50+sem*7+k,f);C0.set(p[0]+.008*mano*v(0,.8),p[1]+.007*mano*v(1,.9),p[2]+.006*mano*v(2,.7));C1.set(l[0]+.007*mano*v(3,.9),l[1]+.006*mano*v(4,.8),l[2]);cam.position.copy(C0);if(up)cam.up.set(...up);else cam.up.set(Math.sin(rol+.004*mano*v(5)),Math.cos(rol),0);cam.lookAt(C1);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);vis.foco=C0.distanceTo(C1);}
const mm=(X,Y,Z)=>V3(X/1000,Y/1000+YM,Z/1000),punto=(p)=>{const q=V3().copy(p).project(cam);return [(q.x*.5+.5)*AN,(.5-q.y*.5)*AL];};
const camino=(L)=>{const f=[0,1,2,3,4,5,6].map(i=>curva(L.map(([t,p,l,v])=>[t,[...p,...l,v][i]])));return (t)=>{const v=f.map(g=>g(t));return [v.slice(0,3),v.slice(3,6),v[6]];};};
/* la llave flotante con los dos chiquitos encima, puesta donde se vea bien desde una cámara fija m. u,v = lugar en la pantalla (-1..1) · px = alto de Tavo en puntos */
const marco=([p,l,f],up=[0,1,0])=>{const O=V3(...p),Z=V3(...p).sub(V3(...l)).normalize(),X=V3().crossVectors(V3(...up),Z).normalize(),Y=V3().crossVectors(Z,X);return {O,X,Y,Z,h:Math.tan(f*rad/2)};};
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),mb=new THREE.Matrix4(),eu=new THREE.Euler();
function flota(t,m,{d=.6,u=0,v=-.52,px=400,yaw=.10,pitch=.05,rol=0,en=1,g=0}={}){const h=m.h*d,esc=px/AL*2*h/1.20;mb.makeBasis(m.X,m.Y,m.Z);qa.setFromRotationMatrix(mb).multiply(qb.setFromEuler(eu.set(pitch+.020*Math.sin(t*1.7),yaw,rol-.012+.02*Math.sin(t*1.3)+.06*g)));
  const f=esc/.060;llave.visible=mini.visible=true;llave.position.copy(m.O).addScaledVector(m.Z,-d).addScaledVector(m.X,u*h*AN/AL+.002*f*vaiven(t,3,1)).addScaledVector(m.Y,v*h+f*(.003*Math.sin(t*2.1)-.004*g));llave.quaternion.copy(qa);llave.scale.setScalar(f);llave.updateMatrixWorld(true);mini.position.copy(llave.position);mini.quaternion.copy(qa);mini.scale.setScalar(Math.max(esc*en,1e-3));mini.updateMatrixWorld(true);vis.esc=esc;}
const cabeza=(x)=>V3(x,.93,.10).applyMatrix4(mini.matrixWorld);
/* los dos chiquitos actuando la escena k */
function duo(k,t,{mc,mt,wc=.75,wt=.85,tc,tt,extra}={}){vive('chepe',A[k].c,t,{mira:mc||mt,wm:wc,toque:tc,extra});vive('tavo',A[k].t,t,{mira:mt||mc,wm:wt,toque:tt,extra});}
/* ---------- piezas ---------- */
const corona=(n,ph,dy=3)=>{const {b,j}=M.cil(n),i=b>0?j:3-j,v=V3(0,M.piston(n,ph).y+dy,M.CIL[i]).applyMatrix4(mo.MBs[b]);return mm(v.x,v.y,v.z);};
const cig=mo.mt.ciguenal,CG0=cig.color.clone(),CG1=new THREE.Color(0xff8a1f);function pintaCig(k){cig.color.copy(CG0).lerp(CG1,k);cig.emissive.setRGB(.20*k,.055*k,0);cig.userData.u.uMaq.value.setHex(0xc6cad0).lerp(CG1,k);}
const CUERPO=['bloque','culata1','culata-1','agua_bloque','agua_culata1','agua_culata-1','aceite','carter','tapa_valvulas1','tapa_valvulas-1'],ESC1=['escapes1','escapes-1','brida_escape1','brida_escape-1','cables','botas'];
const DENTRO=()=>{velo.visible=true;velo.material.uniforms.k.value=1;taller.deco.visible=false;taller.car.visible=false;gas.grupo.visible=true;};
/* solo lo que se mueve: pistones, bielas, cigüeñal y bujías */
const SOLO=()=>{DENTRO();mo.cristal(1);mo.VI.visible=false;P_.A.visible=false;mo.ver(false,...mo.CADENA,...mo.VALVULAS,'bomba','bancadas','pernos_bancada','cojinetes_bancada','tapones');};
const agita=(p,g,t)=>[p[0]+g*Math.sin(t*90),p[1]+g*Math.cos(t*77),p[2]];
const E={},C={};
/* ---------- 1. gancho ---------- */
const g1=P('gancho',3.5),g2=P('gancho',7),D0=S.dentro;
const A0=[[.12,.94,3.74],[.045,.80,0],29.5];/* así empieza y así termina el video */
C.g1=camino([[-.3,...A0],[g1+.1,[.235,.945,2.98],[.145,.83,0],29]]);C.g2=camino([[g1-.1,[.33,.99,2.02],[.415,.850,0],26.5],[g2+.1,[.30,.98,1.84],[.418,.855,0],26]]);
C.g3=camino([[g2-.15,[.86,1.13,5.02],[.02,.800,0],30],[D0+.10,[.10,1.05,4.62],[0,.785,0],30],[D0+.55,[-.06,.99,3.80],[0,.70,0],30.5],[D0+1.05,[-.36,.86,1.95],[.01,.57,.03],32],[D0+1.5,[-.60,.82,1.42],[.01,.545,.02],33],[D0+2.4,[-.76,.80,1.24],[.01,.535,0],33]]);
const tiembla=(t,k=1)=>{const q=.0010*k*(Math.sin(t*58)+.6*Math.sin(t*91+1));mo.g.position.x=q;mo.g.rotation.z=q*.9;};
E.gancho=(t)=>{const [p,l,f]=(t<g1?C.g1:t<g2?C.g2:C.g3)(t);camara(p,l,f,t,{mano:.8});if(t>=g1&&t<g2)vis.ap=22;const motor=V3(0,.66,.14),lente=V3(p[0],p[1],p[2]);tiembla(t);
  vive('chepe',A.taller1.c,t,{mira:t<g2?V3(.44,.95,.25):lerp3(V3(.44,.95,.25),motor,ss(D0-.3,D0,t)),wm:.8});vive('tavo',A.taller1.t,t,{mira:t<g1-.1?motor:lente,wm:t<g1-.1?.75:.95});};
const lerp3=(a,b,k)=>V3().copy(a).lerp(b,k);
/* ---------- 2. dentro: el motor se vuelve de vidrio y el tiempo se frena ---------- */
E.dentro=(t)=>{const u=t-D0,k=ss(.30,1.38,u);mo.cristal(k);velo.visible=k>0;velo.material.uniforms.k.value=.955*ss(.36,1.15,u);const [p,l,f]=C.g3(t);camara(p,l,f,t,{mano:.9,rol:.05*ss(.45,.95,u)*(1-ss(1.1,1.9,u))});gas.grupo.visible=k>.02;vis.ap=lerp(14,7,k);tiembla(t,1-ss(.2,.9,u));
  if(u<1.0){const te=V3(0,.64,.12);vive('chepe',A.taller1.c,t,{mira:te,wm:.8});vive('tavo',A.taller1.t,t,{mira:te,wm:.9});}};
/* ---------- 3. ocho cilindros ---------- */
C.ocho=camino([[S.ocho-.1,[.16,1.44,1.50],[.0,.435,.03],27],[FIN('ocho')+.1,[-.10,1.50,1.44],[.0,.435,.03],26]]);const mOcho=marco(C.ocho((S.ocho+FIN('ocho'))/2));
E.ocho=(t)=>{SOLO();gas.grupo.visible=false;const [p,l,f]=C.ocho(t);camara(p,l,f,t,{sem:2,mano:.4});vis.ap=2.6;vis.ao=.75;vis.rAO=.05;flota(t,mOcho,{d:1.28,px:400,en:atras((t-S.ocho+.10)/.35)});const a=W('T2',2),b=W('T2',4),q=t<a?lerp3(V3(-.2,.62,.1),V3(.2,.62,.1),ss(W('T2',0),W('T2',0)+.7,t)):V3().copy(cam.position);duo('ocho',t,{mc:t<a?V3(0,.62,.1):cabeza(.34),mt:q});};
/* ---------- 4. en V ---------- */
C.uve=camino([[S.uve-.1,[.05,.60,2.26],[0,.475,.18],22.6],[FIN('uve')+.1,[-.03,.60,2.12],[0,.470,.18],22]]);const mUve=marco(C.uve((S.uve+FIN('uve'))/2));
E.uve=(t)=>{DENTRO();mo.sinFrente(true);mo.ver(false,...mo.CADENA);M.cortar([[[0,0,1,178.8]]]);const [p,l,f]=C.uve(t);camara(p,l,f,t,{sem:3,mano:.35});vis.ap=3;vis.ao=.75;vis.rAO=.05;flota(t,mUve,{d:1.35,u:0,px:380,yaw:0});duo('uve',t,{mc:cabeza(1.02),mt:V3().copy(cam.position)});};
/* ---------- 5. la chispa: un cilindro partido a la mitad ---------- */
const tEx=W('D2',7);C.chispa=camino([[S.chispa-.1,[.220,.575,1.150],[.112,.462,.17],29],[tEx-.16,[.205,.565,1.080],[.114,.464,.17],28.5],[tEx+.34,[.190,.555,1.035],[.114,.460,.17],28.5],[FIN('chispa')+.1,[.160,.530,1.060],[.106,.450,.17],29]]);
const mCh={O:V3(.091,.409,.44+.5),X:V3(1,0,0),Y:V3(0,1,0),Z:V3(0,0,1),h:.060/(400/AL*2/1.20)/.5};
/* de cerquita: las dos puntas de la bujía del cilindro 1, con su espacio de verdad (1.1 mm). Dura tres pulsos y regresa antes de que explote */
const mB1=(()=>{const {b,j}=M.cil(1),i=b>0?j:3-j,zl=M.CIL[i]-(i%2?-1:1)*7.5;return new THREE.Matrix4().copy(mo.MBs[b]).multiply(new THREE.Matrix4().makeTranslation(29,15.5,zl)).multiply(new THREE.Matrix4().makeRotationZ(-53*rad));})(),bj=(x,y,z)=>V3(x,y,z).applyMatrix4(mB1),bjm=(...a)=>{const v=bj(...a);return mm(v.x,v.y,v.z);};
const arco=crearArco();mo.g.add(arco.o,arco.halo);const pinta0=mo.mt.culata.color.clone(),alu0=mo.mt.aluminio.userData.u.uMaq.value.clone();const eB=bj(0,1,0).sub(bj(0,0,0)).normalize(),lB=bj(1,0,0).sub(bj(0,0,0)).normalize(),zB=bj(0,0,1).sub(bj(0,0,0)).normalize(),bG=bjm(0,.05,0),ma0=P('chispa',2),ma1=P('chispa',Math.floor((tEx-.20-S.chispa)/B)),tCh=W('D2',4)-.02;
C.mac=(t)=>{const k=ss(ma0-.1,ma1+.1,t),d=.36,q=V3().copy(bG).addScaledVector(eB,lerp(.0010,.0004,k)).addScaledVector(lB,.0004),o=V3().copy(q).addScaledVector(zB,d).addScaledVector(lB,lerp(-.050,-.022,k)).addScaledVector(eB,-.020);return [[o.x,o.y,o.z],[q.x,q.y,q.z],lerp(4.7,3.7,k)];};
const cerca=(t)=>t>=ma0&&t<ma1;
E.chispa=(t,ph)=>{DENTRO();gas.est.particulas=0;mo.sinFrente(true);mo.ver(false,...mo.CADENA);M.cortar([[[0,0,1,178.8]]]);
  if(cerca(t)){const [p,l,f]=C.mac(t),on=t>=tCh?1:0,pa=on*(.72+.28*Math.sin(t*173)*Math.sin(t*61+1));camara(p,l,f,t,{mano:0,up:[eB.x,eB.y,eB.z]});gas.uCh.uEsc.value=.0001;gas.est.gas=0;mo.mt.culata.color.setHex(0x2a2f37);mo.mt.culata.userData.u.uBul.value=.07;gas.est.azul={p:bj(-1.2,.2,4.2),i:.012*pa};
    arco.poner(bj(0,.6,.2),bj(0,-.5,.2),zB.clone().multiplyScalar(.35).addScaledVector(lB,-.94),zB,V3().copy(cam.position).sub(V3(0,YM,0)).multiplyScalar(1000),cam.quaternion,t,on*(.7+.3*pa),.80,13);vis.ap=60;vis.ao=.5;vis.rAO=.004;return;}
  const g=golpe(t,tEx),[p,l,f]=C.chispa(t);camara(agita(p,.006*g,t),l,f,t,{sem:1,mano:.32});flota(t,mCh,{d:.5,u:0,v:0,px:400,yaw:.16,pitch:.03,g});
  const ob=mm(150,190-50*ss(W('D2',9),W('D2',9)+1,t),178);duo('chispa',t,{mc:ob,tt:p=>{p.pecho.incl-=.30*g;p.cad.z-=.02*g;}});vis.foco*=.86;vis.ap=3.2;vis.ao=.75;vis.rAO=.05;vis.expo=ojo(t,tEx);};
/* ---------- 6. el cigüeñal ---------- */
const tMas=W('D3',4);C.cig=camino([[S.ciguenal-.1,[.86,.56,.92],[.0,.350,.03],32],[FIN('ciguenal')+.1,[.46,.60,1.20],[.0,.350,.03],31]]);const mCig=marco(C.cig((S.ciguenal+FIN('ciguenal'))/2));
E.ciguenal=(t,ph)=>{SOLO();const [p,l,f]=C.cig(t),r=ritmo(t);camara(agita(p,.0012*r,t),l,f,t,{sem:2,mano:.4});pintaCig(ss(S.ciguenal+.05,W('D3',3),t));vis.ap=2.6;vis.ao=.75;vis.rAO=.05;flota(t,marco(C.cig(lerp(t,(S.ciguenal+FIN('ciguenal'))/2,.3))),{d:.92,u:.26,v:-.55,px:360,yaw:-.05,g:.15*r*Math.sin(t*61)});
  const vu=(t-S.ciguenal)*Math.PI*2/(4*B),vu2=(t-tMas)*Math.PI*2/(1.02*B),q=mm(...mun(ph),179),ma=ss(tMas-.1,tMas+.2,t);
  duo('ciguenal',t,{mc:cabeza(.34),mt:q,wc:.4,wt:.8*(1-.5*ma),tc:p=>{const r=.17,a=lerp(vu,vu2,ma);p.manoI.p[0]+=r*Math.sin(a);p.manoI.p[1]+=r*Math.cos(a);if(ma>0){p.manoD.p[0]+=r*ma*Math.sin(a+2.4);p.manoD.p[1]+=r*ma*Math.cos(a+2.4);}},tt:p=>{p.cab.giro+=.05*r*Math.sin(t*37);}});};
/* ---------- 7. los cuatro pasos: cilindro 3 partido a lo largo, visto del lado del escape ---------- */
const UPL=[R2,R2,0],largo=(c,d,f,[dx,dz]=[0,0])=>[[c[0]+R2*d+dx,c[1]-R2*d+dx,c[2]+dz],c,f];
/* centro del cilindro 3 movido h a lo largo del cilindro */
const cen=(h,z=.069)=>[h*R2,YM+h*R2,z];
C.pasos=camino([[S.pasos-.1,...largo(cen(.192,.074),1.5,13.6,[.03,.09])],[P('pasos',6),...largo(cen(.194),1.5,12.6,[.0,.02])],[FIN('pasos')+.1,...largo(cen(.194),1.5,12.1)]]);const mPas=marco(largo(cen(.194),1.5,12.6),UPL);
const LARGO=()=>{DENTRO();M.cortar([[[R2,-R2,0,0]]]);mo.ver(false,...ESC1,'tapones','bancadas','pernos_bancada','bomba');};
E.pasos=(t)=>{LARGO();const g=golpe(t,P('pasos',10)+.02),[p,l,f]=C.pasos(t);camara(agita(p,.003*g,t),l,f,t,{sem:4,mano:.10,up:UPL});vis.ap=3;vis.ao=.7;vis.rAO=.04;vis.expo=ojo(t,P('pasos',10),.30,.6);gas.est.solo=3;gas.est.corto=150;flota(t,mPas,{d:1.18,u:.02,v:-.54,px:350,yaw:0,g});const c=t-P('pasos',10);tavo.cara.pelo.esponja(.38*atras(c/.22)*(1-.35*ss(.5,1.6,c)));
  duo('pasos',t,{mc:t>P('pasos',5.7)?cabeza(1.02):corona(3,fi(t),20),mt:corona(3,fi(t),30),wt:.7,wc:.6,tt:p=>{p.pecho.incl-=.20*g;}});};
/* ---------- 8. ¿y si explotaran los ocho juntos? ---------- */
const tJ=P('juntos',5);C.jun=camino([[S.juntos-.1,[.0,1.02,4.95],[0,.78,0],30],[tJ,[.0,1.00,4.70],[0,.78,0],29.5],[FIN('juntos')+.1,[.02,1.02,4.85],[0,.78,0],29.5]]);
E.juntos=(t)=>{const g=golpe(t,tJ,4.2),u=t-tJ,[p,l,f]=C.jun(t);camara(agita(p,.030*g,t),l,f,t,{sem:5,mano:.6});const pre=ss(tJ-.62,tJ-.08,t)*(u<0?1:0),sal=u>0?Math.max(0,.62*u-2.45*u*u*.62):0,s2=u>.42?Math.max(0,.24*(u-.42)-1.6*(u-.42)**2):0,h=u>0&&u<.42?sal:s2;
  const est=1-.07*pre+(u>0?.16*Math.exp(-u*7)*Math.cos(u*24):0);mo.g.scale.set((2-est)*.001,est*.001,(2-est)*.001);mo.g.position.set(.004*pre*Math.sin(t*95),YM+h*1.6,0);mo.g.rotation.z=u>0?.10*Math.exp(-u*3)*Math.sin(u*17):.012*pre*Math.sin(t*80);taller.car.position.y=h*1.6;vis.salto=h;
  const mo_=V3(0,.7+h,.1);vive('chepe',A.juntos.c,t,{mira:t<W('D4',0)-.1?mo_:V3(.44,.95,.2),wm:.8});vive('tavo',A.juntos.t,t,{mira:t<tJ-.05&&t>W('T4',2)?mo_:t<tJ?V3(.1,1.35,.9):t<W('D4',0)?mo_:V3(-.44,.98,.2),wm:.85});};
/* ---------- 9. ¡ah, se turnan! ---------- */
C.tur=camino([[S.turnos-.1,[.0,1.42,1.56],[.0,.430,.03],26.5],[FIN('turnos')+.1,[.0,1.50,1.42],[.0,.430,.03],26]]);const mTur=marco(C.tur((S.turnos+FIN('turnos'))/2)),kT=(t)=>Math.floor((t-P('turnos',4))/B+1e-6);
E.turnos=(t,ph)=>{SOLO();gas.est.particulas=0;const k=kT(t),u=t-P('turnos',4)-k*B,g=k>=0?Math.exp(-u*7):0,n=k>=0&&k<8?M.ORDEN[k]:0,ld=n%2?1:-1,[p,l,f]=C.tur(t);camara(agita(p,.0022*g,t),l,f,t,{sem:6,mano:.3});vis.ap=2.6;vis.ao=.75;vis.rAO=.05;flota(t,mTur,{d:1.28,px:400,yaw:.02,g:.3*g*ld});
  const q=n?corona(n,ph):V3(0,.62,.1),gg=n?Math.exp(-u*4.2):0;duo('turnos',t,{mc:q,mt:n?q:V3().copy(cam.position),wt:n?.75:.95,tt:p=>{if(!n)return;const m=ld>0?p.manoI:p.manoD;m.p[0]+=.34*gg;m.p[1]+=.24*gg;m.p[2]-=.16*gg;p.cab.giro+=.22*ld*gg;p.pecho.giro+=.10*ld*gg;p.cad.y-=.010*g;},tc:p=>{if(n){p.cab.incl+=.10*gg;p.cad.y-=.008*g;}}});};
/* ---------- 10. cuatro en cada vuelta ---------- */
const tV=P('vuelta',4);C.vu=camino([[S.vuelta-.1,[.0,.50,2.06],[.0,.352,.10],25],[tV+.1,[.0,.50,1.96],[.0,.352,.10],25]]);C.vu2=camino([[tV-.1,[-.66,.92,1.34],[0,.500,0],33],[FIN('vuelta')+.1,[-.96,.98,1.56],[0,.505,-.01],33]]);const mVu=marco(C.vu(S.vuelta+.8)),mVu2=marco(C.vu2(tV+1));
E.vuelta=(t,ph)=>{const r=ritmo(t);if(t<tV){SOLO();gas.est.particulas=0;const [p,l,f]=C.vu(t);camara(p,l,f,t,{sem:7,mano:.25});flota(t,mVu,{d:1.42,v:-.56,px:345,yaw:0});pintaCig(.75);}
  else{DENTRO();mo.cristal(1);gas.est.particulas=0;const [p,l,f]=C.vu2(t);camara(agita(p,.0016*r,t),l,f,t,{sem:8,mano:.5});gas.U.uFue.value=1+7*r;gas.U.uFino.value=muestras(t)>3?0:1;flota(t,mVu2,{d:1.02,u:-.02,px:385,yaw:.0,g:.2*r*Math.sin(t*59)});tavo.cara.pelo.esponja(.10+.05*Math.sin(t*33));}
  vis.ap=2.6;vis.ao=.72;vis.rAO=.05;duo('vuelta',t,{mc:t<tV?cabeza(.34):V3(0,.5,.1),mt:t<tV?V3().copy(cam.position):V3(0,.62,.1),wt:.8,tt:p=>{p.cola&&0;p.cab.giro+=.04*r*Math.sin(t*35);}});};
/* ---------- 11. ¿y por qué no se rompe? ---------- */
C.por=camino([[S.porque-.1,[.62,.62,1.20],[.10,.47,.0],30],[FIN('porque')+.1,[.54,.61,1.14],[.10,.47,.0],29]]);const mPor=marco(C.por(S.porque+.8));
E.porque=(t)=>{SOLO();const [p,l,f]=C.por(t);camara(p,l,f,t,{sem:9,mano:.5});vis.ap=9;vis.ao=.7;vis.rAO=.05;flota(t,mPor,{d:.42,u:-.36,v:-.80,px:1010,yaw:.04,en:atras((t-S.porque+.12)/.3)});vis.foco=.46;duo('porque',t,{mc:cabeza(.34),mt:t<S.porque+.5?mm(...mun(fi(t)),60):V3().copy(cam.position),wt:.85});};
/* ---------- 12. el aceite: la biela y el cigüeñal partidos ---------- */
const ZA=179.5,mun=(ph)=>{const a=M.piston(1,ph).a;return [44.2*Math.sin(a),44.2*Math.cos(a)];};
C.ace=(t)=>{const [x,y]=mun(fi(t)),k=ss(S.aceite-.05,S.aceite+1.5,t),d=1.0,f=lerp(16.5,9.6,k),q=mm(x*lerp(.6,1,k)+4,y*lerp(.6,1,k)-lerp(34,17,k),ZA);return [[q.x+.10,q.y+.045,q.z+d],[q.x,q.y,q.z],f];};
const NADA=new THREE.Matrix4().makeScale(0,0,0);
E.aceite=(t,ph)=>{DENTRO();gas.grupo.visible=false;mo.cristal(1);mo.VI.visible=false;mo.ver(false,...TODAS,'biela','cojinete','pernos_biela','volante','corona','damper','damper_hule','polea_ciguenal','balancin');P_.A.visible=false;for(let n=2;n<=8;n++)for(const k of ['piston','anillos','anillo_aceite','perno'])P_[k].setMatrixAt(n-1,NADA);M.cortar([[[0,0,1,ZA]]]);const c=C.ace(t);camara(...c,t,{sem:10,mano:.12});vis.ap=1.6;vis.ao=.6;vis.rAO=.03;const [x,y]=mun(ph);oleo.m.visible=true;oleo.poner(x,y,ZA+.6,t,(ph+150)*rad,1);P_.cigC.material.userData.u.uLim.value.set(x,y,27.6);{const k=M.piston(1,ph),q=Math.atan2(k.s*Math.sin(k.be)-x,k.s*Math.cos(k.be)-y);for(const o of [P_.cigC,P_.cojC,P_.bieC])o.material.userData.u.uEje.value.set(x,y,q);}
  flota(t,marco(c),{d:.62,u:-.02,px:385,yaw:.05});const q=mm(x,y,ZA);duo('aceite',t,{mc:t<W('T7',8)?q:cabeza(.34),mt:t<W('T7',8)-.1||t>W('T7',12)?q:V3().copy(cam.position)});};
/* ---------- 13. el agua ---------- */
C.agu=camino([[S.agua-.1,[-.66,.98,1.52],[.0,.470,.05],27],[S.agua+1.2,[-.95,1.05,1.38],[.0,.475,.02],26.5],[FIN('agua')+.1,[-1.34,1.12,.98],[.0,.478,-.01],26.5]]);
E.agua=(t)=>{DENTRO();mo.cristal(0);mo.sinFrente(false);mo.ver(false,...CUERPO,...ESC1,...mo.CADENA,...mo.VALVULAS,'tapones','bomba','bancadas','pernos_bancada','cojinetes_bancada','multiple','carburador','filtro_tapa','filtro_base','filtro_papel','filtro_aro','mariposa_tuerca','distribuidor','dg','distribuidor_tapa','faja','tapa_distribucion','alternador','polea_alternador','tapon_aceite','pernos_carter');gas.est.particulas=0;mo.mt.aluminio.userData.u.uMaq.value.setHex(0x7f848b);/* si no, la cabeza del pistón se ve blanca detrás del agua */
  const [p,l,f]=C.agu(t);camara(p,l,f,t,{sem:11,mano:.4});vis.ap=2.6;vis.ao=.6;vis.rAO=.05;agua.g.visible=true;agua.poner(t-S.agua,ss(S.agua-.05,S.agua+.35,t));flota(t,marco([p,l,f]),{d:1.22,px:390,yaw:.05});duo('agua',t,{mc:t>W('D5',0)-.1?V3().copy(cam.position):cabeza(.34),mt:t<W('D5',0)-.1?V3(0,.60,.1):cabeza(-.45)});};
/* ---------- 14. el elefante ---------- */
const tE=W('T8',4),tL=W('T8',7);C.ele=camino([[S.elefante-.1,...largo(cen(.207),1.5,12.9,[.02,-.07])],[tL-.1,...largo(cen(.204),1.5,11.8,[.0,-.02])],[tL+.35,...largo(cen(.202),1.5,11.4)],[FIN('elefante')+.1,...largo(cen(.200),1.5,11.8)]]);const mEl=marco(largo(cen(.203),1.5,11.8),UPL),qEl=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(mEl.X,mEl.Y,mEl.Z));
E.elefante=(t,ph)=>{LARGO();gas.est.particulas=0;const g=golpe(t,tE),g2=golpe(t,tL,6),[p,l,f]=C.ele(t);camara(agita(p,.003*g+.004*g2,t),l,f,t,{sem:12,mano:.10,up:UPL});vis.ap=3;vis.ao=.7;vis.rAO=.04;vis.expo=lerp(ojo(t,tE,.30,1.2),1,ss(tL-.05,tL+.15,t));flota(t,mEl,{d:1.18,u:.02,v:-.54,px:350,yaw:0,g:g+g2});
  const u=t-tL,vi=u>-.02;gas.U.uFue.value=1-.94*ss(-.02,.34,u);gas.U.uHum.value=1-ss(-.02,.25,u);tavo.cara.pelo.esponja(.25+.35*atras((t-tE)/.25)+.25*ss(0,.4,u));if(vi){const y0=M.piston(3,ph).y,techo=11.5+2,hu=(techo-y0)/1000,pi=corona(3,ph,1.2),e0=.185,H0=.455*e0,ap=cl(hu/H0,.08,1.30);elG.visible=true;elG.position.copy(pi).addScaledVector(mEl.Z,.006);elG.quaternion.copy(qEl);
    const pl=cl((.72-ap)/.6),sy=ap/(1-.62*pl*1);elG.scale.set(e0*(1+.10*pl),e0*cl(sy,.12,1.35),e0*.92);ele.aplicar({plano:0,fuego:1-ss(.05,.55,u),boca:.15+.75*ss(.10,.35,u)*(1-.6*ss(1.0,1.4,u)),sonrisa:1,ojos:{abre:.5*(1-ss(.4,.7,u)),sonrie:.8*ss(.8,1.1,u)},cejas:.5,mira:[.0,.1],orejas:-.5+.5*Math.sin(u*13)*Math.exp(-u*1.4),orejaSube:.25*Math.exp(-u*3),nariz:{sube:ss(.05,.45,u)*.95,lado:.22*Math.sin(u*7),riza:.25},aire:.3,cab:{incl:-.05,giro:.10*Math.sin(u*5),lado:.06*Math.sin(u*4)}});}
  duo('elefante',t,{mc:corona(3,ph,vi?45:15),mt:t<tL?corona(3,ph,15):corona(3,ph,45),tt:p=>{p.pecho.incl-=.18*g;}});};
/* ---------- 15 y 16. once mil… se desarma y se vuelve a armar ---------- */
const uy=S.remate+2.86,ar=S.armar,toca=A.toca;C.re1=camino([[S.remate-.1,[.30,.99,3.36],[.17,.86,0],29.5],[uy,[.25,.98,3.02],[.18,.85,0],29]]);C.re2=camino([[uy-.1,[.0,1.10,5.35],[0,.87,0],30],[ar+.9,[.0,1.08,5.05],[0,.86,0],30],[DUR-.5,[.10,1.02,4.30],[.04,.84,0],29.6],[DUR+.02,...A0]]);
/* cuándo regresa cada pieza: primero el cigüeñal, al final la tuerca del filtro */
const vuelve=(o)=>ar+.14+1.02*o,LLEGA=.27;
const piezas=(t)=>t<toca+.03?null:(o,n)=>{const f=atras((t-toca-.03-.05*o)/.40,1.4)+.012*Math.sin(t*3.1+o*9),x=cl((t-vuelve(o))/LLEGA);return (n==='tapon_aceite'||n?.startsWith('tapa_valvulas')?.64:n==='cables'||n==='botas'?.82:1)*f*(1-x*x*(1.6-.6*x));};/* las tapas y los cables salen menos: así no cruzan las caras */
E.remate=E.armar=(t)=>{const c=t<uy?C.re1(t):C.re2(t);camara(...c,t,{sem:t<uy?13:14,mano:.8*(1-ss(DUR-.8,DUR-.1,t)*.0)});const g=golpe(t,toca,9),vR=t<TMETA?1:Math.max(1-(t-TMETA)/.95,0);tiembla(t,vR+ss(DUR-.42,DUR-.05,t));mo.g.position.y=YM+.006*g*Math.sin(t*80);const kf=piezas(t);if(kf&&t<vuelve(1)+LLEGA+.02)mo.abre(kf);
  const sa=A.sacude,sc=ss(sa[0]-.05,sa[0]+.12,t)*(1-ss(sa[1]-.18,sa[1],t)),es=t<sa[0]+.25?1:1-ss(sa[0]+.25,sa[1]+.05,t);tavo.cara.pelo.esponja(es*(1+.05*Math.sin(t*4.3)));tavo.cara.piel.userData.u.uHo.value=t<sa[0]+.2?1:1-ss(sa[0]+.2,sa[1]-.1,t);
  const mano=V3(.225,.76,.13),lente=V3().copy(cam.position);vive('chepe',A.taller2.c,t,{mira:t<W('T9',2)?V3(.44,1.0,.2):t<toca?V3(.44,1.14,.15):t<ar?V3(.05,1.0,.1):V3(0,.75,.1),wm:.85});
  vive('tavo',A.taller2.t,t,{sacude:sc,mira:t<W('T9',2)-.1?V3(lente.x,lente.y,lente.z):t<toca-.4?V3(-.44,.98,.2):t<toca?mano:t<sa[0]-.1?V3(0,1.05,.15):V3(0,.66,.14),wm:.85,toque:p=>{if(sc>0){p.cab.giro+=.42*sc*Math.sin(t*41);p.cab.lado+=.16*sc*Math.sin(t*41+1.2);p.pecho.giro+=.08*sc*Math.sin(t*41+.8);}}});};
/* ---------- poner todo como si nada antes de cada escena ---------- */
const TODAS=[...mo.CADENA,...mo.VALVULAS,'bomba','bancadas','pernos_bancada','cojinetes_bancada','tapones','bujia','bujia_blanca','bujia_punta','ciguenal','multiple','carburador','filtro_tapa','filtro_base','filtro_papel','filtro_aro','mariposa_tuerca','distribuidor','dg','distribuidor_tapa','tapon_aceite','pernos_carter',...CUERPO,...ESC1];
/* probaditas del gancho: tres pedacitos de lo que viene, uno por pulso, mientras Tavo dice «antes de que termine este video». Salen sin los personajes: nadie mueve la boca si no se oye */
const PRO=[P('pasos',10)+.05,tV+1.25,tL+.46],avance=(t)=>{const i=Math.floor((t-g2)/B+1e-6);return i>=0&&i<3?PRO[i]+t-g2-i*B:null;};
/* la cámara cierra un poquito el ojo cuando explota: el fuego se ve más fuerte y lo demás se oscurece */
const ojo=(t,e,k=.34,dur=.9)=>1-k*ss(e-.05,e+.07,t)*(1-ss(e+.40,e+.40+dur,t));
const real=(t)=>avance(t)??t;/* qué instante se dibuja de verdad */
function toma(t,ph=fi(real(t))){const av=avance(t);if(av!==null){toma(av,ph);chepe.root.visible=tavo.root.visible=llave.visible=false;return vis;}const k=escena(t);mo.ver(true,'biela','cojinete','pernos_biela','volante','corona');P_.CB.visible=k==='aceite';mo.g.scale.setScalar(.001);mo.g.position.set(0,YM,0);mo.g.rotation.set(0,0,0);taller.car.position.y=0;mo.abre(null);mo.poner(ph);gas.est.particulas=1;gas.est.solo=0;gas.est.corto=1e9;gas.U.uFue.value=1;gas.U.uHum.value=1;gas.U.uFino.value=1;mo.sinFrente(false);mo.ver(true,...TODAS);mo.cristal(0);M.cortar([]);P_.A.visible=true;gas.grupo.visible=false;agua.g.visible=false;oleo.m.visible=false;elG.visible=false;arco.o.visible=arco.halo.visible=false;gas.uCh.uEsc.value=gas.uCh.uRa.value=1;gas.est.gas=1;gas.est.azul=null;mo.mt.culata.color.copy(pinta0);mo.mt.aluminio.userData.u.uMaq.value.copy(alu0);mo.mt.culata.userData.u.uBul.value=1;
  taller.deco.visible=taller.car.visible=true;velo.visible=false;velo.material.uniforms.k.value=0;llave.visible=false;chepe.root.visible=tavo.root.visible=false;mini.visible=true;mini.scale.setScalar(1);mini.position.set(0,0,0);mini.quaternion.identity();mini.updateMatrixWorld(true);pintaCig(0);tavo.cara.pelo.esponja(0);tavo.cara.piel.userData.u.uHo.value=0;Object.assign(vis,{ap:14,ao:.6,rAO:.09,esc:1,salto:0,expo:1});
  E[k](t,ph);if(gas.grupo.visible)gas.poner(ph);return vis;}
/* cuántas fotos se promedian en un cuadro: solo cuando se ve por dentro a velocidad de verdad */
const muestras=(t)=>{const av=avance(t);if(av!==null)return muestras(av);const k=escena(t);if(k!=='ciguenal'&&k!=='vuelta')return 1;const g=ritmo(t)*RPM*6/30;return g<26?1:cl(Math.ceil(g/48),2,14);};
const brasa=(t)=>escena(real(t))==='vuelta'?8:0;
/* ---------- letreros ---------- */
const NAR='#ff8a1f',CEL='#1fa8e8',colN=(n)=>n%2?NAR:CEL;
function rotulos(t){const k=escena(t),ph=fi(t),lanz=DUR-.42;const nu=k==='juntos'?(t<S.juntos+.45?2-ss(S.juntos,S.juntos+.45,t):t>FIN('juntos')-.34?1+ss(FIN('juntos')-.34,FIN('juntos')-.02,t):1):t<S.juntos&&t>S.juntos-.0?0:k==='turnos'&&t<S.turnos+.30?2-2*ss(S.turnos,S.turnos+.30,t):0;
  if(k==='juntos'){const u=t-tJ;if(u>0){const sx=(X)=>punto(V3(X,.60+vis.salto,.1));for(const [X,Y,r,d] of [[-.40,.02,95,0],[.40,.02,95,.03],[-.30,-.14,80,.06],[.30,-.14,80,.05],[0,.36,110,.02],[-.16,.30,70,.08],[.17,.31,70,.07]]){const q=punto(V3(X,.60+Y+vis.salto*.5,.12));gr.humo(t,{a:tJ+d,X:q[0],Y:q[1],R:r,dx:X*260,dy:-150-Y*120,dur:1.15});}}}
  if(velo.visible&&velo.material.uniforms.k.value>=.95)gr.piso();if(nu>0)gr.nube(t,nu);
  /* contador */
  const n=t<lanz?cuenta(t):META*(1-ss(lanz,lanz+.34,t)),rp=t<TMETA?RPM+6*Math.sin(t*9):t<lanz?RPM*Math.max(1-(t-TMETA)/.95,0)**1.6:RPM*ss(lanz,lanz+.36,t);gr.tablero(t,{n,rpm:rp,meta:META,entra:-9,festejo:TMETA});
  const real=W('D3',7)-.10,real2=tV+.05;for(const [a,b] of [[D0+.95,real],[S.pasos+.05,W('T3',4)-.12],[S.turnos+.30,real2],[S.porque+.02,S.remate-.02]])gr.lenta(t,a,b,352);for(const [a,b] of [[real+.02,S.pasos-.02],[real2+.02,S.porque-.02]])gr.lenta(t,a,b,352,'VELOCIDAD REAL','#ff4a3d',392);gr.lenta(t,S.juntos+.40,tJ-.02,352,'LO QUE IMAGINA TAVO','#b58cff',486);
  /* gancho */
  gr.sello(t,{a:W('T1',5)+.04,b:g2-.02,txt:'¡11,000!',X:540,Y:1265,tam:225,rot:-.05});gr.nota(t,{a:g2+.10,b:D0-.02,txt:'¿Llega a 11,000 antes del final?',Y:404,tam:46,color:'#ffd23f'});
  gr.titulo(t,{a:D0+.02,b:D0+1.42,y:455,L:[['UN MOTOR V8',122,'#ffffff'],['POR DENTRO',122,'#ffb02e']]});
  if(k==='ocho'){const a0=W('T2',0)+.05,c1=W('T2',2),c2=W('T2',4);for(let n=8;n>=1;n--){const q=punto(corona(n,ph)),par=n%2===0,c=par?c1:c2,l=golpe(t,c,5);gr.bolita(t,{a:a0+(n-1)*.095,n,X:q[0],Y:q[1],color:t<c?'#5b6078':colN(n),r:50,luz:.0});if(t>c&&t<c+.35)gr.golpe(t,c,q[0],q[1],74);}gr.pastilla(t,{a:c2+.10,b:FIN(k)-.02,txt:'4 + 4 = 8',y:500,tam:84,color:'#2b3150'});}
  if(k==='uve'){const v=W('T2',5),b=W('T2',11)-.02,o=punto(mm(0,0,178.8)),i=punto(mm(-214,214,178.8)),d=punto(mm(214,214,178.8));gr.trazoV(t,{a:v-.02,b:b+.12,v:o,i,d});gr.sello(t,{a:b,b:FIN(k)-.02,txt:'V8',X:540,Y:760,tam:360,rot:-.05});}
  if(k==='chispa'){if(cerca(t)){gr.senala(t,{a:ma0-1,b:ma1+1,txt:'BUJÍA',p:punto(bjm(-6.1,4.6,2.0)),q:[200,1010],color:'#2f8fe0'});gr.pastilla(t,{a:tCh+.02,b:ma1+.3,txt:'+12,000 VOLTIOS',sub:'para saltar 1 milímetro',y:524,tam:84});}else gr.senala(t,{a:W('D2',1)-.02,b:ma0+.001,txt:'BUJÍA',p:punto(BUJ),q:[790,470],color:'#2f8fe0'});gr.pum(t,{a:tEx,b:tEx+.72,txt:'¡PUM!',X:330,Y:660,tam:150});gr.nota(t,{a:tEx+.42,b:FIN(k)-.05,txt:'«Explota» = la gasolina\nse quema rapidísimo',X:330,Y:490,tam:40});gr.senala(t,{a:W('D2',11)-.10,b:FIN(k)-.02,txt:'PISTÓN',p:punto(pis1(ph)),q:[290,690],color:'#e8402f'});}
  if(k==='ciguenal'){gr.senala(t,{a:W('D3',3)-.05,b:tMas+.10,txt:'CIGÜEÑAL',p:punto(mm(18,-30,205)),q:[250,1235],color:'#ff7a1a'});gr.pastilla(t,{a:W('D3',5),b:FIN(k)-.02,txt:mil(RPM)+' VUELTAS',sub:'por minuto',y:500,tam:92});}
  if(k==='pasos'){const c1=P(k,6),i=t<c1?-1:Math.min(Math.floor((t-c1)/(2*B)+1e-6),3);gr.pasos(t,{a:W('T3',4)-.10,b:FIN(k)-.05,activo:i,av:i<0?0:(t-c1)/(2*B)-i,y:440});const va=(tp)=>{const v=M.VAL.find(v=>v.n===3&&v.t===tp),q=V3(tp==='A'?4:2,tp==='A'?22:24,v.zl).applyMatrix4(mo.MBs[1]);return punto(mm(q.x,q.y,q.z));};
    gr.senala(t,{a:c1+.12,b:c1+2*B-.02,txt:'entra aire y gasolina',p:va('A'),q:[700,610],color:'#2f9bff',tam:44});gr.senala(t,{a:c1+6*B+.10,b:FIN(k)-.02,txt:'sale el humo',p:va('E'),q:[340,610],color:'#7d756f',tam:46});gr.pum(t,{a:c1+4*B+.01,b:c1+6*B-.04,txt:'¡PUM!',X:255,Y:790,tam:118});}
  if(k==='juntos')gr.pum(t,{a:tJ+.01,b:tJ+.78,txt:'¡¡PUM!!',X:540,Y:452,tam:165});
  if(k==='turnos'){const kk=kT(t),u=t-P(k,4)-kk*B;gr.orden(t,{a:S.turnos+.75,b:FIN(k)+.6,L:M.ORDEN,k:kk,u,y:505,col:colN});for(let i=0;i<8;i++){const n=M.ORDEN[i],a=P(k,4+i),q=punto(corona(n,ph));if(t>=a)gr.bolita(t,{a:a-.03,b:a+1.9*B,n,X:q[0],Y:q[1],color:colN(n),r:50,luz:Math.exp(-(t-a)*4)});}}
  if(k==='vuelta'){if(t<tV){const o=punto(mm(0,0,200)),e=punto(mm(0,96,200));gr.vuelta(t,{a:S.vuelta+.04,b:tV+.02,X:o[0],Y:o[1],R:o[1]-e[1],g:ph-720,L:M.ORDEN.slice(0,4),col:colN});gr.titulo(t,{a:S.vuelta+.10,b:tV-.02,y:478,L:[['1 VUELTA',96,'#ffd23f'],['4 EXPLOSIONES',96,'#ffffff']]});}
    gr.pastilla(t,{a:W('T6',6)-.05,b:FIN(k)-.02,txt:Math.floor(RPM/15)+' EXPLOSIONES',sub:'cada segundo',y:500,tam:90});}
  if(k==='porque')gr.titulo(t,{a:S.porque+.10,b:FIN(k)-.02,y:480,L:[['¿POR QUÉ NO',104,'#ffffff'],['SE ROMPE?',118,'#ffd23f']]});
  if(k==='aceite'){const [x,y]=mun(ph),q=punto(mm(x+18,y+18.5,ZA));const bi=punto(mm(x+31*Math.sin(2.55),y+31*Math.cos(2.55),ZA)),ci=punto(mm(x-9,y+3,ZA));gr.senala(t,{a:S.aceite+.12,b:W('T7',11)-.05,txt:'cigüeñal',p:ci,q:[235,520],color:'#5b6f8c',tam:48});gr.senala(t,{a:S.aceite+.22,b:W('T7',11)-.05,txt:'biela',p:bi,q:[860,1010],color:'#5a62c8',tam:48});gr.senala(t,{a:W('T7',7)-.02,b:FIN(k)-.02,txt:'ACEITE',p:q,q:[800,470],color:'#e08a00'});gr.nota(t,{a:W('T7',11),b:FIN(k)-.05,txt:'lo dibujamos más grueso\npara que se vea',X:300,Y:480,tam:34});}
  if(k==='agua'){const f=punto(mm(78,168,192)),c=punto(mm(-262,262,190));gr.senala(t,{a:W('T7',18)-.05,b:FIN(k)-.02,txt:'entra fría',p:f,q:[770,560],color:'#1f7fe8',tam:50});gr.senala(t,{a:W('T7',20),b:FIN(k)-.02,txt:'sale caliente',p:c,q:[300,470],color:'#ff6a1f',tam:50});}
  if(k==='elefante'){gr.pum(t,{a:tE,b:tL-.10,txt:'¡PUM!',X:255,Y:800,tam:118});if(t>tL-.02){const q=punto(corona(3,ph,30));gr.golpe(t,tL-.02,q[0],q[1],250);}gr.pastilla(t,{a:tL+.62,b:FIN(k)-.02,txt:'≈ 5 TONELADAS',sub:'sobre el pistón, a toda potencia',y:500,tam:90});}
  gr.confeti(t,TMETA,2.5);if(t>=S.remate&&t<S.armar+1){const q=punto(V3(.225,.77,.16));if(t<uy)gr.golpe(t,toca,q[0],q[1],120);const h=punto(V3(.425,1.22,.05));if(t<uy)for(let i=0;i<3;i++)gr.humo(t,{a:S.remate+.15+i*.72,X:h[0]+[-60,40,-10][i],Y:h[1]+20,R:34,dx:[-25,30,10][i],dy:-120,dur:1.1,gris:.75});}
  gr.subtitulos(t);}
const mil=(n)=>Math.round(n).toLocaleString('en-US');
const BUJ=(()=>{const {b,j}=M.cil(1),i=b>0?j:3-j,zl=M.CIL[i]-(i%2?-1:1)*7.5,v=V3(62,40,zl).applyMatrix4(mo.MBs[b]);return mm(v.x,v.y,v.z);})(),pis1=(ph)=>{const q=M.piston(1,ph),e=q.s+16,l=30;return mm((e-l)*R2,(e+l)*R2,178.8);};
/* ---------- la portada (?portada&nohud): el motor abierto al fondo y los dos grandes al frente ---------- */
function portada(t){const p=[0,.50,2.42],l=[0,.440,.18],f=21.6,m=marco([p,l,f]),d=1.05,h=m.h*d,esc=1000/AL*2*h/1.20;camara(p,l,f,0,{mano:0});llave.visible=false;mb.makeBasis(m.X,m.Y,m.Z);mini.visible=true;mini.quaternion.setFromRotationMatrix(mb);mini.position.copy(m.O).addScaledVector(m.Z,-d).addScaledVector(m.Y,-1.33*h);mini.scale.setScalar(esc);mini.updateMatrixWorld(true);
  vive('chepe',A.portada.c,0,{mira:V3(.12,.80,1.9),wm:.5});vive('tavo',A.portada.t,0,{mira:V3(0,.78,2.4),wm:.8});vis.esc=esc;vis.ap=.6;vis.foco=1.25;}
return {toma,portada,rotulos,muestras,brasa,real,vis,vuelve,LLEGA,toca,PAL};}
