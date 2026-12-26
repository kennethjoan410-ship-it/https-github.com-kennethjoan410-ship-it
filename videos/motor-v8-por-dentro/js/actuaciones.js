/* Qué hace cada quien en cada escena. Los tiempos salen de las palabras (guion.js), así que si cambia la voz, los gestos la siguen. */
import {REPOSO} from '../../../personajes/v2/personaje.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {Actuacion,BASE} from '../../../personajes/v2/movimiento.js';
import {S,P,W,WE,FIN,B as PU,DUR} from './guion.js';
export const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};
MANOS.cuatro=[[.62,.74,.50,-.26],[.02,.05,.04,.13],[.02,.06,.04,.03],[.02,.08,.05,-.07],[.02,.10,.06,-.20]];
const CINTURA={p:[.22,-.80,.12],codo:[1,-.1,-.7],d:[-.55,-.45,.75],n:[-.9,.1,-.4],dedos:MANOS.suave};
const SUELTA={p:[.18,-.93,.10],codo:[.5,-.1,-1],d:[-.05,-1,.25],n:[-.9,.05,.2],dedos:MANOS.relajada};
const SENALA={p:[.30,-.12,.80],codo:[.8,-.7,-.2],d:[-.10,-.18,1],n:[-.65,-.70,0],dedos:MANOS.senalar};
const ARRIBA={p:[.40,.34,.62],codo:[.8,-.6,-.2],d:[.05,.72,.70],n:[-.6,-.5,.5],dedos:MANOS.senalar};
const ABIERTA={p:[.62,-.18,.42],codo:[.9,-.6,-.4],d:[.42,.34,.80],n:[-.10,.95,.30],dedos:MANOS.abierta};
const PUNO={p:[.46,.20,.34],codo:[1,-.6,-.3],d:[-.10,1,.10],n:[-.4,0,1],dedos:MANOS.punio};
const OREJA={p:[.30,.34,.16],codo:[1,.0,-.25],d:[-.40,.85,-.10],n:[-1,-.2,.1],dedos:MANOS.suave};
const RODILLAS={p:[.12,-.72,.52],codo:[.8,-.3,-.6],d:[-.2,-.7,.8],n:[-.2,-1,-.3],dedos:MANOS.relajada};
const VUELA={p:[.60,.66,.10],codo:[1,-.2,-.3],d:[.35,1,.10],n:[-.2,-.1,1],dedos:MANOS.abierta};
const MUESTRA=(d)=>({p:[.44,.30,.46],codo:[1,-.7,-.2],d:[.02,1,.12],n:[.05,-.10,1],dedos:d});
const EMPUJA={p:[.30,.18,.62],codo:[.9,-.5,-.2],d:[.1,-.2,1],n:[-.1,-1,-.1],dedos:MANOS.abierta};
const PULGAR={p:[.34,-.02,.58],codo:[.9,-.6,-.3],d:[-.35,.10,.9],n:[-1,.1,-.2],dedos:MANOS.pulgar};
const PECHO={p:[.02,-.42,.46],codo:[1,-.3,-.2],d:[-1,.15,.25],n:[-.2,.1,-1],dedos:MANOS.suave};
/* la mano en la cabeza (rascarse, agarrarse la gorra o los cachetes) */
const ENCABEZA=(p,d,n)=>({cabeza:{w:1,p,d,n},codo:[1,.2,.1],dedos:MANOS.suave}),FUERA={cabeza:{w:0}};
const CX=-.425,TX=.425,Y0=-.03;
export const A={};
/* ---------- 1 y 2. en el taller: Tavo suelta la promesa y Don Chepe invita a entrar ---------- */
const INI_C={manoD:CINTURA,manoI:CINTURA,pecho:{incl:-.03,giro:.05},cab:{giro:.16,lado:.05,incl:0},cara:{sonrisa:.75,cejas:.45,ojos:{abre:.1,sonrie:.25,cierra:0}},cad:{x:0,y:0,z:0,incl:0},pos:[CX,Y0,0],yaw:.40,hombros:[0,0]};
const INI_T={manoD:{...SENALA,p:[.46,.50,.42],d:[.62,-.52,.58],n:[.30,-.60,-.70],codo:[1,-.30,-.2]},manoI:{...PUNO,p:[.40,.12,.40]},pecho:{incl:.16,giro:.10,lado:0},cab:{giro:.18,incl:-.10,lado:-.06},cara:{sonrisa:1,cejas:1,ojos:{abre:.8,sonrie:0,cierra:0}},cad:{x:0,y:0,z:.02,incl:.04},pos:[TX,Y0,0],yaw:-.46,hombros:[.15,.15]};
const once=W('T1',5),antes=W('T1',8),video=W('T1',12);
A.taller1={c:new Actuacion([[-4,INI_C],
    [once+.05,{cab:{giro:.30,incl:-.06,lado:-.05},cara:{cejas:.95,ojos:{abre:.4}}}],
    [antes+.05,{cab:{giro:.05,incl:.10,lado:.06},cara:{cejas:.5,ojos:{abre:.1,sonrie:.4}}}],[antes+.40,{cab:{incl:-.02}}],[antes+.72,{cab:{incl:.10}}],[video+.1,{cab:{incl:0,giro:.10}}],
    [S.dentro-.22,{manoI:{...SENALA,p:[.36,-.24,.74]},pecho:{incl:.05,giro:.14},cab:{giro:-.04,lado:.05,incl:-.02}}],
    [S.dentro+.36,{manoI:{p:[.42,.06,.62],d:[.05,.35,.9]},cab:{incl:-.08,lado:-.05},cara:{cejas:.9}}],
    [W('D1',4)-.06,{manoI:SENALA,pecho:{incl:.14,giro:.20},cab:{incl:.10,giro:.02},cad:{x:.012}}]],{base:B({pos:[CX,Y0,0],yaw:.40})}),
  t:new Actuacion([[-4,INI_T],
    [.40,{manoD:{p:[.50,.60,.38]},cab:{incl:-.04,lado:.05}}],[.78,{manoD:{p:[.44,.44,.46]},cab:{incl:-.12,lado:-.05}}],
    /* «¡once mil veces!»: a la cámara, con los ojos bien abiertos */
    [once-.16,{yaw:-.12,manoD:{...ABIERTA,p:[.50,.16,.50],d:[.35,.80,.45]},manoI:{...ABIERTA,p:[.50,.16,.50],d:[.35,.80,.45]},pecho:{incl:-.02,giro:0},cab:{giro:.02,incl:-.06,lado:.08},cara:{ojos:{abre:1}},hombros:[.5,.5]}],
    [once+.42,{cab:{lado:-.08,incl:.02},manoD:{p:[.60,.28,.42]},manoI:{p:[.60,.28,.42]}}],
    /* «antes de que termine este video»: te señala a ti */
    [antes-.10,{yaw:-.20,manoI:{...CINTURA},manoD:{...SENALA,p:[.34,-.02,.70],d:[.10,.02,1],dedos:MANOS.uno},pecho:{incl:.04,giro:-.05},cab:{lado:.05,incl:0},cara:{ojos:{abre:.5},sonrisa:.8},hombros:[0,.1]}],
    [antes+.45,{manoD:{p:[.40,.10,.66]},cab:{lado:-.05}}],[video,{manoD:{p:[.30,-.10,.84]},pecho:{incl:.12},cab:{incl:-.06,lado:.04}}],
    /* se asoma */
    [S.dentro+.02,{yaw:-.50,manoI:RODILLAS,manoD:RODILLAS,pecho:{incl:.32,giro:0},cad:{incl:.10,z:-.03},cab:{incl:-.24,giro:-.05,lado:-.05},cara:{cejas:.95,sonrisa:.8,ojos:{abre:.7}}}]],{base:B({pos:[TX,Y0,0],yaw:-.46})})};
/* ---------- chiquitos, parados en la llave: cada escena empieza ya en su pose ---------- */
const MC={pos:[-.45,.02,0]},MT={pos:[.34,.05,0]};
const duo=(k,c,t,yc=.5,yt=.2,pc=MC,pt=MT)=>{A[k]={c:new Actuacion(c,{base:B({...pc,yaw:yc})}),t:new Actuacion(t,{base:B({...pt,yaw:yt})})};};
const ini=(o)=>[-4,o];
/* 3. ocho cilindros… cuatro y cuatro */
duo('ocho',[ini({manoD:CINTURA,manoI:CINTURA,cab:{incl:-.12,giro:.05},cara:{sonrisa:.7,cejas:.5}}),[W('T2',2),{cab:{lado:.08,incl:-.02,giro:.25}}],[W('T2',4),{cab:{lado:-.06,incl:.04}}]],
  [ini({manoD:{...ARRIBA,p:[.16,.34,.66]},manoI:SUELTA,pecho:{incl:-.04},cab:{incl:-.20,giro:-.22,lado:.05},cara:{sonrisa:.6,cejas:.95,ojos:{abre:.7}}}),[W('T2',0)+.30,{manoD:{p:[.40,.44,.60]},cab:{giro:.18,lado:-.05}}],
   [W('T2',2)-.16,{yaw:.0,manoD:MUESTRA(MANOS.cuatro),manoI:SUELTA,cab:{giro:-.05,incl:-.02,lado:.08},pecho:{incl:0},cara:{sonrisa:.9}}],[W('T2',4)-.16,{manoI:MUESTRA(MANOS.cuatro),cab:{lado:-.08,giro:.06},hombros:[.2,.2]}]],.35,.10);
/* 4. ¡en V! */
{const v=W('T2',5),v8=W('T2',11);duo('uve',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.35,incl:-.04},cara:{sonrisa:.8,cejas:.6}}),[v+.15,{cab:{giro:.45,incl:-.10},cara:{cejas:1}}],[v8-.10,{manoI:PULGAR,cab:{giro:.10,lado:.08,incl:.03},cara:{sonrisa:1,ojos:{sonrie:.5}}}]],
  [ini({manoI:MUESTRA(MANOS.cuatro),manoD:MUESTRA(MANOS.cuatro),cara:{sonrisa:.8,cejas:.8}}),[v-.12,{manoI:{...VUELA,p:[.52,.80,.06],d:[.55,1,.05]},manoD:{...VUELA,p:[.52,.80,.06],d:[.55,1,.05]},pecho:{incl:-.08},cab:{incl:-.12},cad:{y:.02},cara:{sonrisa:1,cejas:1,ojos:{abre:.8}},hombros:[.8,.8]}],[v+.10,{pos:[1.02,.05,.07]}],[v+.30,{pos:[1.02,.05,0]}],
   [W('T2',7),{manoI:CINTURA,manoD:{...MUESTRA(MANOS.dos),p:[.40,.24,.52]},hombros:[0,.1],cab:{incl:-.02,lado:.08},pecho:{incl:0}}],[v8-.05,{manoD:{p:[.46,.46,.52]},cab:{lado:-.08},pos:[1.02,.05,.05]}],[v8+.18,{pos:[1.02,.05,0]}]],.30,-.25,{pos:[-1.06,.02,0]},{pos:[1.02,.05,0]});}
/* 5. chispa, explosión y pistón */
{const ch=W('D2',4),ga=W('D2',5),ex=W('D2',7),em=W('D2',9),pi=W('D2',11);duo('chispa',[ini({manoD:CINTURA,manoI:{...ARRIBA,p:[.42,.26,.66],d:[.25,.55,.8]},pecho:{giro:.14,incl:-.02},cab:{giro:.06,incl:-.05},cara:{sonrisa:.5,cejas:.5}}),
   [ch-.10,{manoI:{p:[.46,.38,.62]},cab:{incl:-.10,lado:.05},cara:{cejas:.9},cad:{y:.004}}],[ga,{manoI:{p:[.40,.05,.66],d:[.30,.35,.9],n:[-.2,.9,-.3],dedos:MANOS.suave},cab:{incl:-.02,lado:-.04},cara:{cejas:.4}}],
   [ex-.06,{manoI:ABIERTA,manoD:ABIERTA,pecho:{incl:-.08,giro:.05},cab:{incl:-.10,lado:.05},cara:{cejas:1}}],[em-.34,{manoI:EMPUJA,manoD:EMPUJA,pecho:{incl:.02},cab:{incl:.02}}],[em+.10,{manoI:{p:[.30,-.40,.66]},manoD:{p:[.30,-.40,.66]},pecho:{incl:.16},cab:{incl:.06},cad:{y:-.014},cara:{cejas:.6}}]],
  [ini({manoI:SUELTA,manoD:SUELTA,pecho:{incl:.02,giro:.10},cab:{incl:-.14,lado:.06},cara:{sonrisa:.35,cejas:.7,ojos:{abre:.4}}}),[ch,{pecho:{incl:.12},cab:{incl:-.18,lado:-.05},cara:{cejas:.95,ojos:{abre:.8}}}],
   [ex-.26,{manoI:OREJA,manoD:OREJA,pecho:{incl:-.16},cab:{incl:.10},hombros:[.8,.8],cad:{z:-.02,y:-.012},cara:{sonrisa:-.05,cejas:.2,ojos:{cierra:1,abre:0}}},{w:1.9}],[em-.20,{cara:{ojos:{cierra:0,abre:.7},cejas:1,sonrisa:.6},cab:{incl:-.10},hombros:[.2,.2],pecho:{incl:-.02}}],
   [pi-.22,{manoI:PUNO,manoD:PUNO,cara:{sonrisa:1},pecho:{incl:-.04},cab:{lado:.08}}],[pi+.10,{pos:[.34,.05,.09]}],[pi+.32,{pos:[.34,.05,0]}]],.62,.50);}
/* 6. así gira el cigüeñal (las vueltas de la mano las pone escenas.js) */
{const mas=W('D3',4);duo('ciguenal',[ini({manoD:CINTURA,manoI:{...SENALA,p:[.40,.10,.62],dedos:MANOS.uno},cab:{giro:.10,incl:-.05},cara:{sonrisa:.6,cejas:.5}}),[mas-.12,{manoD:{...ABIERTA},cab:{incl:-.10,lado:.06},cara:{cejas:1,sonrisa:.8},pecho:{incl:-.04}}],[mas+.9,{cab:{lado:-.06,incl:-.02}}]],
  [ini({manoI:RODILLAS,manoD:RODILLAS,pecho:{incl:.26},cad:{incl:.08},cab:{incl:-.22,lado:.05},cara:{sonrisa:.5,cejas:.8,ojos:{abre:.6}}}),[mas+.25,{manoI:{...ENCABEZA([.150,-.02,.12],[-.15,1,.1],[-1,0,.1])},manoD:{...ENCABEZA([.150,-.02,.12],[-.15,1,.1],[-1,0,.1])},pecho:{incl:.02},cad:{incl:0},cab:{incl:-.06,lado:-.06},cara:{sonrisa:.35,cejas:1,ojos:{abre:1}},hombros:[.4,.4]}]],.35,.15);}
/* 7. los cuatro pasos, actuados */
{const c1=P('pasos',6),c2=P('pasos',8),c3=P('pasos',10),c4=P('pasos',12);duo('pasos',[ini({manoD:CINTURA,manoI:{...ARRIBA},cab:{giro:.12,incl:-.08},cara:{sonrisa:.6,cejas:.5}}),[W('T3',4)-.12,{manoI:MUESTRA(MANOS.cuatro),cab:{incl:0,lado:.06}}],[c1-.05,{manoI:CINTURA,cab:{incl:-.06,giro:.25},cara:{cejas:.7}}],[c2,{cab:{incl:.08}}],[c2+.35,{cab:{incl:0}}],
   [c3-.05,{manoI:{...ENCABEZA([.17,.13,.06],[-.7,.5,.4],[-.5,-.8,0])},pecho:{incl:-.10},cab:{incl:-.06,lado:-.06},cara:{cejas:1,ojos:{abre:.6}},hombros:[.5,.2]}],[c4-.1,{manoI:{...CINTURA,...FUERA},pecho:{incl:0},hombros:[0,0],cab:{incl:.03,lado:.05},cara:{sonrisa:.9,cejas:.5,ojos:{abre:0,sonrie:.4}}}]],
  [ini({manoI:SUELTA,manoD:{...SENALA,p:[.24,.22,.66],d:[-.1,.5,.9]},cab:{incl:-.14,giro:-.08},cara:{sonrisa:.6,cejas:.8,ojos:{abre:.4}}}),[W('T3',4)-.12,{manoD:MUESTRA(MANOS.cuatro),cab:{incl:-.02,lado:-.06}}],
   [c1-.10,{manoI:{...PECHO,p:[.30,-.16,.62],d:[-.2,.3,.9],dedos:MANOS.abierta},manoD:{...PECHO,p:[.30,-.16,.62],d:[-.2,.3,.9],dedos:MANOS.abierta}}],[c1+.10,{aire:1.5,pecho:{incl:-.16},cab:{incl:-.10,lado:0},manoI:PECHO,manoD:PECHO,hombros:[1,1],cad:{y:.02},cara:{trompa:.9,ancho:-.6,sonrisa:0,cejas:1,ojos:{abre:.7}}}],
   [c2-.05,{manoI:{p:[-.02,-.30,.44],codo:[1,-.2,0],d:[-1,.2,.2],n:[-.1,-1,0],dedos:MANOS.punio},manoD:{p:[-.02,-.30,.44],codo:[1,-.2,0],d:[-1,.2,.2],n:[-.1,-1,0],dedos:MANOS.punio},pecho:{incl:.22},cab:{incl:.12},cad:{y:-.03},aire:.9,cara:{trompa:.2,ancho:.2,inflar:1,cejas:-.3,ojos:{cierra:.95,abre:0}}}],
   [c3-.03,{manoI:VUELA,manoD:VUELA,pecho:{incl:-.14},cab:{incl:-.12},cad:{y:.03},aire:.3,pos:[1.02,.05,.10],hombros:[.9,.9],cara:{inflar:0,trompa:0,ancho:0,sonrisa:1,cejas:1,ojos:{cierra:0,abre:1}}},{w:1.8}],[c3+.24,{pos:[1.02,.05,0]}],
   [c4-.08,{manoI:SUELTA,manoD:{p:[.30,.18,.50],codo:[.9,-.6,-.2],d:[.1,.95,.2],n:[-.2,-.1,1],dedos:MANOS.abierta},hombros:[.1,.1],aire:0,pecho:{incl:.08},cab:{incl:.04,giro:.22},cara:{trompa:.85,ancho:-.5,sonrisa:.1,cejas:.4,ojos:{abre:.1}}}],[c4+.22,{manoD:{p:[.52,.20,.42]}}],[c4+.42,{manoD:{p:[.26,.20,.52]},cara:{sonrisa:.7,trompa:0,ancho:0}}],[c4+.62,{manoD:{p:[.52,.20,.42]}}]],.34,-.26,{pos:[-1.06,.02,0]},{pos:[1.02,.05,0]});}
/* 8. ¿y si explotaran los ocho juntos? (en el taller, en la cabeza de Tavo) */
{const pu=P('juntos',5),no=W('D4',0),no2=W('D4',1);A.juntos={c:new Actuacion([ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.20,lado:-.05},cara:{sonrisa:.4,cejas:.4}}),[W('T4',2),{cab:{giro:.28,incl:-.04},cara:{cejas:.9,sonrisa:.1,ojos:{abre:.4}}}],
   [pu-.02,{pos:[CX-.05,Y0,.13],manoI:VUELA,manoD:VUELA,pecho:{incl:-.16},cab:{incl:-.14},cara:{boca:.5,sonrisa:-.1,cejas:1,ojos:{abre:1}},hombros:[1,1]},{w:1.8}],[pu+.30,{pos:[CX-.05,Y0,0]}],
   [no-.10,{manoI:{p:[.34,.06,.62],codo:[.9,-.6,-.2],d:[0,.95,.2],n:[0,-.1,1],dedos:MANOS.abierta},manoD:{p:[.34,.06,.62],codo:[.9,-.6,-.2],d:[0,.95,.2],n:[0,-.1,1],dedos:MANOS.abierta},pecho:{incl:.06},cab:{incl:.04,giro:.30,lado:0},cara:{boca:0,sonrisa:.1,cejas:.6,ojos:{abre:.3}},hombros:[.2,.2]}],
   [no+.12,{cab:{giro:-.02},manoI:{p:[.52,.06,.54]},manoD:{p:[.10,.06,.64]}}],[no+.36,{cab:{giro:.34},manoI:{p:[.14,.06,.64]},manoD:{p:[.50,.06,.54]}}],[no2,{cab:{giro:-.02},manoI:{p:[.52,.10,.54]},manoD:{p:[.10,.10,.64]}}],[no2+.24,{cab:{giro:.34},manoI:{p:[.14,.10,.64]},manoD:{p:[.50,.10,.54]}}],[no2+.48,{cab:{giro:.14}}]],{base:B({pos:[CX,Y0,0],yaw:.40})}),
  t:new Actuacion([ini({manoI:CINTURA,manoD:{p:[.02,-.10,.42],codo:[.9,-.6,-.2],d:[-.30,.90,.20],n:[-.4,0,-1],dedos:MANOS.uno},pecho:{incl:.03},cab:{lado:.12,incl:-.08,giro:.05},cara:{sonrisa:.1,cejas:.5,cejaL:.5}}),[W('T4',2)-.05,{manoD:{...ABIERTA},manoI:{...ABIERTA},cab:{lado:-.06,giro:.12,incl:-.02},cara:{cejas:.9,cejaL:0,ojos:{abre:.5}}}],[W('T4',5)-.06,{manoD:{p:[.12,-.10,.60],d:[-.3,.2,.9]},manoI:{p:[.12,-.10,.60],d:[-.3,.2,.9]}}],
   [pu-.02,{pos:[TX+.05,Y0,.17],manoI:VUELA,manoD:VUELA,pecho:{incl:-.20},cab:{incl:-.16},cara:{boca:.7,sonrisa:-.1,cejas:1,ojos:{abre:1}},hombros:[1,1]},{w:1.8}],[pu+.34,{pos:[TX+.05,Y0,0]}],[pu+.62,{manoI:{...ENCABEZA([.17,.06,.08],[-.4,.9,.1],[-1,0,.1])},manoD:{...ENCABEZA([.17,.06,.08],[-.4,.9,.1],[-1,0,.1])},pecho:{incl:.05},cab:{incl:0,lado:.08},cara:{boca:.15,sonrisa:-.2,cejas:.8}}]],{base:B({pos:[TX,Y0,0],yaw:-.40})})};}
/* 9. ¡ah, se turnan!: Tavo dirige como en una orquesta (los golpes de mano los pone escenas.js) */
duo('turnos',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.20,incl:-.06},cara:{sonrisa:.8,cejas:.6}}),[S.turnos+.6,{cab:{giro:.05,incl:.06},cara:{ojos:{sonrie:.5}}}],[S.turnos+1.0,{cab:{incl:-.06}}]],
  [ini({manoI:SUELTA,manoD:{...MUESTRA(MANOS.uno),p:[.36,.40,.46]},pecho:{incl:-.04},cab:{incl:-.10,lado:.06},cara:{sonrisa:1,cejas:1,ojos:{abre:.9}}}),[P('turnos',2.6),{manoD:{...MUESTRA(MANOS.uno),p:[.30,.30,.60]},manoI:{...MUESTRA(MANOS.uno),p:[.30,.30,.60]},cab:{incl:-.12,lado:0},cara:{sonrisa:.8,cejas:.8,ojos:{abre:.5}}}]],.30,.02);
/* 10. cuatro en cada vuelta… ¡más de doscientas por segundo! */
{const mas=W('T6',4);duo('vuelta',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.15,incl:-.06},cara:{sonrisa:.7,cejas:.5}}),[mas-.10,{manoD:{...ENCABEZA([.13,.17,.09],[-.8,.3,.5],[-.3,-.9,.1])},cab:{incl:.10,lado:.05},pecho:{incl:.10},cara:{cejas:.9,ojos:{sonrie:.3}}}]],
  [ini({manoI:SUELTA,manoD:MUESTRA(MANOS.cuatro),cab:{lado:.07,incl:-.04},cara:{sonrisa:.9,cejas:.8,ojos:{abre:.4}}}),[W('T6',3)-.1,{cab:{lado:-.07},manoD:{p:[.50,.40,.42]}}],[mas-.14,{manoI:{...VUELA,p:[.62,.40,.20]},manoD:{...VUELA,...FUERA,p:[.62,.40,.20]},pecho:{incl:-.10},cab:{incl:-.10,lado:.05},cara:{cejas:1,sonrisa:.9,ojos:{abre:1}},hombros:[.6,.6]}],[W('T6',7),{manoI:{p:[.66,.52,.16]},manoD:{p:[.66,.52,.16]},cab:{lado:-.07}}]],.30,.04);}
/* 11. ¿y por qué no se rompe? */
duo('porque',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.50},cara:{sonrisa:.6,cejas:.4}}),[S.porque+.8,{cab:{giro:.55,lado:.06},cara:{cejas:.8,sonrisa:.8}}]],
  [ini({manoI:SUELTA,manoD:{...ENCABEZA([.13,.20,.05],[-.6,.7,.2],[-.5,-.8,.1])},cab:{lado:.12,incl:-.06,giro:-.12},pecho:{incl:.02},cara:{sonrisa:-.05,cejas:.5,cejaL:.6,ojos:{abre:.2}}}),[S.porque+.45,{manoI:{...ABIERTA,p:[.52,-.10,.48],d:[.35,.55,.7]},cab:{lado:.05,giro:.08,incl:-.02},cara:{cejas:.9,cejaL:0},hombros:[.7,.4]}],[S.porque+1.05,{cab:{lado:-.06}}]],.55,-.02);
/* 12. el aceite: las dos manos casi se tocan */
{const casi=W('T7',8),to=W('T7',14);duo('aceite',[ini({manoD:CINTURA,manoI:{...ARRIBA},cab:{giro:.15,incl:-.10},cara:{sonrisa:.7,cejas:.6}}),[casi,{manoI:CINTURA,cab:{giro:.35,incl:.02,lado:.05}}],[to,{cab:{incl:.10}}],[to+.3,{cab:{incl:0},cara:{sonrisa:.95,ojos:{sonrie:.4}}}]],
  [ini({manoI:SUELTA,manoD:{...ARRIBA},cab:{incl:-.16,giro:-.05},cara:{sonrisa:.6,cejas:.9,ojos:{abre:.6}}}),[casi-.12,{manoI:{p:[.10,.06,.62],codo:[1,-.4,-.1],d:[-.25,.95,.2],n:[-1,0,0],dedos:MANOS.abierta},manoD:{p:[.10,.06,.62],codo:[1,-.4,-.1],d:[-.25,.95,.2],n:[-1,0,0],dedos:MANOS.abierta},cab:{incl:0,giro:0,lado:.06},cara:{ojos:{abre:.4}}}],[casi+.55,{manoI:{p:[-.02,.16,.62]},manoD:{p:[-.02,-.02,.62]}}],[casi+.95,{manoI:{p:[-.02,-.02,.62]},manoD:{p:[-.02,.16,.62]},cab:{lado:-.06}}],[to,{manoI:{p:[.10,.06,.62]},manoD:{p:[.10,.06,.62]}}]],.40,.05);}
/* 13. el agua se lleva el calor */
{const ca=W('T7',22),nada=W('D5',2);duo('agua',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.25,incl:-.06},cara:{sonrisa:.7,cejas:.5}}),[W('D5',0)-.12,{manoI:{p:[.42,-.12,.56],codo:[.9,-.5,-.3],d:[.1,.10,1],n:[-.1,-1,.1],dedos:MANOS.abierta},manoD:{p:[.42,-.12,.56],codo:[.9,-.5,-.3],d:[.1,.10,1],n:[-.1,-1,.1],dedos:MANOS.abierta},cab:{giro:.05,incl:0},cara:{cejas:.8}}],[nada,{manoI:{p:[.58,-.34,.44]},manoD:{p:[.58,-.34,.44]},cab:{lado:.06,incl:.05}}],[nada+.45,{cab:{lado:-.04},cara:{sonrisa:1,ojos:{sonrie:.5}}}]],
  [ini({manoI:SUELTA,manoD:{...ENCABEZA([.03,.13,.19],[-1,.1,.2],[0,.2,-1])},cab:{incl:.04,lado:-.06},pecho:{incl:.03},cara:{sonrisa:.2,cejas:.4,ojos:{cierra:.3}}}),[ca-.35,{manoD:{...ABIERTA,...FUERA,p:[.66,.10,.36]},cab:{incl:-.10,lado:.08},pecho:{incl:-.04},cara:{sonrisa:.95,cejas:.9,ojos:{cierra:0,abre:.4}}}],[nada+.5,{manoD:PULGAR,cab:{incl:.03}}]],.35,.05);}
/* 14. empuja como… ¡un elefante! */
{const ex=W('T8',4),el=W('T8',7);duo('elefante',[ini({manoD:CINTURA,manoI:CINTURA,cab:{giro:.15,incl:-.10},cara:{sonrisa:.6,cejas:.5}}),[ex,{pecho:{incl:-.08},cara:{cejas:1,ojos:{abre:.5}}}],[el+.10,{manoI:{...ENCABEZA([.15,-.03,.13],[-.15,1,.1],[-1,0,.1])},cab:{incl:-.14,lado:.06},cara:{sonrisa:.9,cejas:1,ojos:{abre:.9}},hombros:[.4,0]}],[el+.75,{cab:{incl:.03,lado:-.05},cara:{ojos:{abre:0,sonrie:.8}}}]],
  [ini({manoI:PUNO,manoD:PUNO,pecho:{incl:.05},cab:{incl:-.12},cara:{sonrisa:.5,cejas:.7,ojos:{abre:.5}}}),[ex-.05,{manoI:EMPUJA,manoD:EMPUJA,cab:{incl:-.08},cara:{cejas:1,ojos:{abre:.8}}}],[W('T8',5),{manoI:{p:[.30,-.36,.66]},manoD:{p:[.30,-.36,.66]},pecho:{incl:.16},cad:{y:-.014}}],
   [el-.10,{manoI:{...VUELA,p:[.72,.56,.08]},manoD:{...VUELA,p:[.72,.56,.08]},pecho:{incl:-.14},cad:{y:.02},cab:{incl:-.16},hombros:[.9,.9],cara:{sonrisa:1,cejas:1,ojos:{abre:1}}},{w:1.4}],[el+.16,{pos:[1.02,.05,.08]}],[el+.36,{pos:[1.02,.05,0]}],[el+.75,{cab:{lado:.10}}],[el+1.05,{cab:{lado:-.10}}]],.34,-.26,{pos:[-1.06,.02,0]},{pos:[1.02,.05,0]});}
/* 15 y 16. once mil… y la máquina ni se despeinó. ¡Uy! ¡Y a armarla otra vez!; termina en la misma pose en que empieza el video */
{const on=W('T9',0),ma=W('T9',2),de=W('T9',7),uy=W('D6',0),ar=W('D7',0),toca=S.remate+2.62,fin=DUR-.95;
A.toca=toca;A.sacude=[ar+.42,ar+1.12];
A.taller2={c:new Actuacion([ini({...INI_C,cara:{sonrisa:.9,cejas:.8,ojos:{abre:.3,sonrie:0,cierra:0}},manoI:PUNO}),[on+.55,{manoI:CINTURA,cab:{giro:.34,incl:-.04},cara:{cejas:1,sonrisa:.6}}],[ma+.25,{manoI:{p:[.10,-.06,.44],codo:[1,-.5,-.1],d:[-.6,.75,.1],n:[-.3,.1,-1],dedos:MANOS.suave},cab:{giro:.36,incl:.06,lado:-.06},cara:{ojos:{sonrie:.9,abre:0},sonrisa:1}}],
   [toca+.06,{manoI:{...ENCABEZA([.17,.13,.06],[-.7,.5,.4],[-.5,-.8,0])},manoD:{...ENCABEZA([.17,.13,.06],[-.7,.5,.4],[-.5,-.8,0])},pos:[CX-.15,Y0,.06],pecho:{incl:-.12},cab:{giro:.20,incl:-.10,lado:0},cara:{sonrisa:-.1,cejas:1,ojos:{sonrie:0,abre:1}},hombros:[.7,.7]},{w:1.5}],[toca+.26,{pos:[CX-.18,Y0,0]}],
   [ar-.10,{manoI:{...PUNO,...FUERA,p:[.40,-.02,.56]},manoD:{...PUNO,...FUERA,p:[.40,-.02,.56]},pecho:{incl:.04},hombros:[.1,.1],cab:{giro:.10,incl:0,lado:.05},cara:{sonrisa:.9,cejas:.7,ojos:{abre:.1}}}],[ar+.98,{pos:[CX,Y0,0]}],[ar+.40,{manoI:{p:[.34,.16,.62]},manoD:{p:[.40,-.14,.60]}}],[ar+.68,{manoI:{p:[.40,-.14,.60]},manoD:{p:[.34,.16,.62]},cab:{lado:-.05}}],[fin,INI_C]],{base:B({pos:[CX,Y0,0],yaw:.40})}),
  t:new Actuacion([ini({...INI_T,manoD:PUNO,yaw:-.25,cab:{giro:.05,incl:-.10,lado:0},pecho:{incl:0,giro:0,lado:0}}),[on-.02,{manoI:VUELA,manoD:VUELA,pecho:{incl:-.10},hombros:[.9,.9],pos:[TX,Y0,.10]},{w:1.4}],[on+.24,{pos:[TX,Y0,0]}],[on+.50,{pos:[TX,Y0,.06]}],[on+.72,{pos:[TX,Y0,0]}],
   [ma-.10,{yaw:-.40,manoI:CINTURA,manoD:{...ABIERTA,p:[.34,-.10,.66],d:[-.1,.10,1],n:[-.2,.95,.1]},hombros:[0,0],pecho:{incl:.02},cab:{giro:.20,incl:-.02,lado:.08},cara:{sonrisa:.9,cejas:.7,ojos:{abre:.2,sonrie:.4}}}],[de-.05,{cab:{giro:.28,incl:.05,lado:-.06}}],
   /* le da una palmadita… */
   [toca-.34,{manoD:{p:[.20,.10,.74],dedos:MANOS.abierta,mundo:{w:.9,p:[.235,.835,.13]}}}],[toca-.09,{manoD:{mundo:{p:[.225,.745,.13]}}},{w:1.7}],
   [toca+.06,{pos:[TX+.14,Y0,.10],manoI:VUELA,manoD:{...VUELA,mundo:{w:0}},pecho:{incl:-.18},cab:{incl:-.12,giro:.10,lado:0},cara:{boca:.35,sonrisa:-.2,cejas:1,ojos:{abre:1,sonrie:0}},hombros:[1,1]},{w:1.7}],[toca+.32,{pos:[TX+.19,Y0,0]}],[toca+.62,{manoI:{...PECHO,p:[.10,-.10,.44],d:[-.6,.75,.1]},manoD:{...PECHO,p:[.10,-.10,.44],d:[-.6,.75,.1]},cara:{boca:.05},pecho:{incl:0},hombros:[.8,.8]}],
   /* se sacude como perrito y queda peinado */
   [A.sacude[0]-.12,{manoI:RODILLAS,manoD:RODILLAS,pecho:{incl:.24},cab:{incl:.10},cara:{boca:0,sonrisa:.4,cejas:.2,ojos:{cierra:1,abre:0}},hombros:[.3,.3]}],[fin,{...INI_T,cara:{boca:0,sonrisa:1,cejas:1,ojos:{abre:.8,sonrie:0,cierra:0}}}]],{base:B({pos:[TX,Y0,0],yaw:-.30})})};}
/* la portada: los dos grandes al frente del motor abierto */
A.portada={c:new Actuacion([ini({manoD:CINTURA,manoI:{...ARRIBA,p:[.34,.40,.50]},pecho:{incl:-.06,giro:.06},cab:{giro:.10,lado:-.07,incl:-.04},cara:{boca:.38,sonrisa:.9,cejas:1,ojos:{abre:.7,sonrie:.1}}})],{base:B({pos:[-.31,Y0,0],yaw:.22})}),
  t:new Actuacion([ini({manoI:ENCABEZA([.21,-.10,.12],[.10,1,.05],[-1,0,.15]),manoD:ENCABEZA([.21,-.10,.12],[.10,1,.05],[-1,0,.15]),pecho:{incl:-.04},cab:{giro:-.06,lado:.07,incl:-.05},cara:{boca:.55,sonrisa:.15,cejas:1,ojos:{abre:1}},hombros:[.4,.4]})],{base:B({pos:[.31,Y0-.02,0],yaw:-.16})})};
