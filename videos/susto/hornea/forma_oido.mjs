/* El oído medio, en centímetros de verdad (1 = 10 mm). x va de afuera hacia adentro de la cabeza, y hacia arriba, z hacia adelante.
   Medidas: martillo 8–9 mm, yunque 7 mm, estribo 3.3 mm de alto con base de 3 × 1.4 mm (ver GUION.md). */
import {smin,smax,elipsoide,esfera,capsula,caja,ruido,cl,ss,lerp} from '../../../personajes/v2/sdf.js';
const n3=(x,y,z,s)=>ruido(x*s+7,y*s+3,z*s+11)-.5;
export const martillo=(x,y,z)=>{let d=elipsoide(x,y,z,.165,.70,.02,.125,.145,.115);d=smin(d,capsula(x,y,z,.135,.60,.02,.060,.44,.015,.068,.052),.06);d=smin(d,capsula(x,y,z,.058,.43,.015,-.012,.462,.02,.042,.024),.035);
  d=smin(d,capsula(x,y,z,.062,.42,.012,.086,.20,0,.045,.034),.05);d=smin(d,capsula(x,y,z,.086,.20,0,.100,-.015,-.005,.034,.040),.04);return d+.006*n3(x,y,z,22)+.0025*n3(x,y,z,60);};
export const yunque=(x,y,z)=>{let d=elipsoide(x,y,z,.318,.655,-.045,.112,.135,.120);d=smin(d,capsula(x,y,z,.33,.66,-.10,.335,.655,-.45,.074,.028),.06);d=smin(d,capsula(x,y,z,.328,.57,-.06,.302,.26,-.085,.058,.033),.06);d=smin(d,capsula(x,y,z,.302,.26,-.085,.306,.125,-.097,.033,.029),.03);
  d=smin(d,capsula(x,y,z,.306,.116,-.097,.345,.093,-.100,.026,.021),.03);d=smin(d,elipsoide(x,y,z,.360,.092,-.100,.016,.032,.032),.016);
  /* la silla donde se sienta la cabeza del martillo */d=smax(d,-(elipsoide(x,y,z,.165,.70,.02,.137,.157,.127)),.018);return d+.006*n3(x,y,z,21)+.0025*n3(x,y,z,58);};
/* el estribo: cabeza, dos arcos y la plaquita */
const ES=[.092,-.100],GC=Math.cos(.70),GS=Math.sin(.70);const giraE=(y,z)=>{const a=y-ES[0],b=z-ES[1];return [a*GC+b*GS,-a*GS+b*GC];};
export const estribo=(x,y,z)=>{const [Y,Z]=giraE(y,z);let d=elipsoide(x,Y,Z,.402,0,0,.021,.033,.036);d=smax(d,-esfera(x,Y,Z,.360,0,0,.031),.009);d=smin(d,capsula(x,Y,Z,.410,0,0,.446,0,0,.022,.020),.016);
  /* cada arco sale del cuello, se abre y llega a la plaquita */
  const ar=(s,z1,z2)=>{let m=1e9,pz=0,px=.446;for(let i=1;i<=9;i++){const k=i/9,qx=lerp(.446,.700,k),qz=s*(z1*Math.sin(Math.min(1,k*1.18)*1.5708)*(1-.10*ss(.75,1,k))+(z2-z1*.9)*ss(.78,1,k));const r0=.0170-.0035*Math.sin(k*3.1416)+.006*ss(.80,1,k);m=smin(m,capsula(x,Y*1.12,Z,px,0,pz,qx,0,qz,r0,r0),.006);px=qx;pz=qz;}return m;};
  const b=smin(ar(1,.104,.118),ar(-1,.116,.126),.020);d=smin(d,b,.014);
  /* base ovalada de 3 × 1.4 mm con su borde */const q=Math.sqrt((Y/.071)**2+(Z/.151)**2),e=smax((q-1)*.071,Math.abs(x-.7065)-.0085,.008),bo=Math.hypot((q-.94)*.071,(x-.703))-.0105;d=smin(d,smin(e,bo,.010),.014);return d+.0010*n3(x,y,z,40);};
/* la cueva: un cuartito de hueso con piel húmeda; a la izquierda el hoyo del tímpano, a la derecha la ventanita donde empuja el estribo */
const cuarto=(x,y,z)=>{let d=caja(x,y,z,.335,.24,-.02,.385,.86,.80,.24);d=smin(d,elipsoide(x,y,z,.34,.22,1.35,1.25,1.15,1.05),.35);
  for(const [a,b,c,r] of [[.30,1.10,-.30,.17],[.52,1.05,.10,.14],[.10,1.02,.25,.13],[.35,.95,-.78,.18],[.12,.52,-.86,.14],[.45,.35,-.88,.13],[.20,-.62,-.25,.16],[.50,-.66,.15,.15],[.10,-.60,.35,.12],[.55,-.40,-.72,.14],[.05,-.20,-.84,.12]])d=smin(d,esfera(x,y,z,a,b,c,r),.05);return d;};
export const cueva=(x,y,z)=>{let d=-cuarto(x,y,z);/* el cerrito de hueso (promontorio) */d=smin(d,elipsoide(x,y,z,.83,-.22,.05,.20,.24,.30),.10);
  const t=Math.hypot(y-.02,z)-.445;d=smax(d,-smax(t,x-.16,.03),.05);/* hoyo del tímpano */
  const [eY,eZ]=giraE(y,z),q=(Math.sqrt((eY/.082)**2+(eZ/.164)**2)-1)*.082;d=smax(d,-smax(q,.55-x,.02),.045);/* ventana oval */
  /* pico de donde sale el tendón */d=smin(d,capsula(x,y,z,.58,.10,-.86,.50,.10,-.52,.10,.035),.06);
  return d+.020*n3(x,y,z,6)+.010*n3(x,y,z,15)+.004*n3(x,y,z,38);};
export const arroz=(x,y,z)=>{let d=elipsoide(x,y,z,0,0,0,.300,.098,.082);d=smax(d,-esfera(x,y,z,.312,.070,0,.070),.03);const a=Math.atan2(z,y);return d+.0030*Math.cos(a*5)*(1-ss(.2,.32,Math.abs(x)));};
const HU=(x,y,z)=>{const k=n3(x,y,z,9);return [.84+.10*k,.74+.13*k,.60+.15*k];};
export const PIEZAS={
  martillo:{f:martillo,min:[-.08,-.10,-.14],max:[.32,.88,.17],paso:.0050,color:HU,alc:.09,junto:(x,y,z)=>Math.min(martillo(x,y,z),yunque(x,y,z)),tope:.10},
  yunque:{f:yunque,min:[.16,.02,-.50],max:[.46,.82,.10],paso:.0050,color:HU,alc:.09,junto:(x,y,z)=>Math.min(martillo(x,y,z),yunque(x,y,z)),tope:.10},
  estribo:{f:estribo,min:[.365,-.045,-.250],max:[.735,.230,.050],paso:.0026,color:(x,y,z)=>{const c=HU(x,y,z);return c.map(q=>Math.min(1,q*1.06));},alc:.05,tope:.05},
  cueva:{f:cueva,min:[-.14,-.98,-1.10],max:[1.02,1.42,.95],paso:.0135,relaja:1,color:(x,y,z)=>{const k=n3(x,y,z,5),h=n3(x,y,z,13);return [.62+.18*k,.20+.14*k+.08*h,.15+.10*k+.08*h];},alc:.30,fz:1.25,tope:.10},
  arroz:{f:arroz,min:[-.35,-.13,-.11],max:[.35,.13,.11],paso:.0045,color:(x,y,z)=>{const p=ss(.20,.33,x);return [.93-.10*p,.90-.12*p,.82-.16*p];},alc:.05,tope:.10}};
