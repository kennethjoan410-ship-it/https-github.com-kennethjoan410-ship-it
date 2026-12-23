/* Las actuaciones del episodio 4: qué hace cada personaje en cada momento. Los segundos son los del video (salen de la voz grabada). */
import {REPOSO} from '../../../personajes/v2/personaje.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {Actuacion,BASE} from '../../../personajes/v2/movimiento.js';
export const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};
const CAB0={w:0,p:[0.2,0,0.2],d:[0,1,0],n:[-1,0,0]};
/* ---------- posturas que se repiten ---------- */
const CINTURA={p:[0.22,-0.80,0.12],codo:[1,-0.1,-0.7],d:[-0.55,-0.45,0.75],n:[-0.9,0.1,-0.4],dedos:MANOS.suave};
const RODILLA=(k=1)=>({p:[0.10,-0.70,0.56],codo:[0.8,-0.3,-0.6],d:[-0.25,-0.62,0.9],n:[-0.2,-1,-0.3],dedos:MANOS.relajada,cabeza:CAB0});
const ESTIRA=[{p:[0.64,0.70,-0.05],codo:[0.9,-0.1,-0.6],d:[0.1,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio},{p:[0.72,0.58,-0.04],codo:[0.9,-0.1,-0.6],d:[-0.25,1,0.05],n:[-0.3,0,1],dedos:MANOS.punio}];
/* brazos a medio estirar, con los puños cerca de los hombros: para cuando el cuadro es angosto */
const MEDIO=[{p:[0.44,0.34,0.06],codo:[1,-0.5,-0.3],d:[-0.10,1,0.05],n:[-0.4,0,1],dedos:MANOS.punio},{p:[0.50,0.24,0.08],codo:[1,-0.5,-0.3],d:[-0.22,1,0.08],n:[-0.4,0,1],dedos:MANOS.punio}];
const MUESTRA={p:[0.60,-0.24,0.44],codo:[0.9,-0.6,-0.4],d:[0.42,0.30,0.85],n:[-0.10,0.95,0.30],dedos:MANOS.abierta};
export const SENTADO={pos:[-0.30,-0.628,0],sienta:1,cad:{y:-0.092,incl:-0.12},pieI:{z:0.180,x:0.035,giro:0.12},pieD:{z:0.172,x:0.045,giro:0.18}};

export const A={
  /* ---------- 1. Lupe reta al espectador ---------- */
  lupeA:new Actuacion([
    [-3,{manoD:{p:[0.30,-0.06,0.68],codo:[0.9,-0.7,-0.2],d:[-0.42,0.42,0.80],n:[-0.60,-0.60,0.25],dedos:MANOS.senalar},manoI:CINTURA,pecho:{incl:0.10,giro:-0.14},cab:{incl:-0.05,giro:0.10,lado:0.08},cara:{sonrisa:0.70,cejas:0.35,enojo:0.10},cad:{x:-0.012,lado:-0.03}}],
    [0.24,{manoD:{p:[0.22,0.06,0.90],d:[-0.36,0.30,0.88]},pecho:{incl:0.17},cab:{incl:0.02,lado:0.02},cara:{cejas:0.75},pos:[0.13,0.55,0]}],
    [0.60,{manoD:{p:[0.26,-0.06,0.72]},pecho:{incl:0.10},cab:{incl:-0.04}}],
    [0.80,{manoD:{p:[0.66,-0.10,0.50],d:[0.55,0.35,0.75],n:[-0.05,0.9,0.40],dedos:MANOS.suave},pecho:{giro:0.10,lado:0.03},cab:{giro:-0.08,lado:-0.08},cad:{x:0.022,lado:0.04},cara:{cejas:0.35,sonrisa:0.6}}],
    [1.42,{manoD:{p:[0.58,-0.26,0.56]},cab:{incl:0.04,lado:-0.03}}],
    [2.08,{manoD:{p:[0.36,0.12,0.56],codo:[0.9,-0.8,-0.1],d:[0.02,1,0.10],n:[0.05,0,1],dedos:MANOS.uno},pecho:{giro:-0.06,lado:0,incl:0.13},cab:{giro:0.02,incl:0.03,lado:0.05},cad:{x:-0.006,lado:-0.01},cara:{cejas:0.95,sonrisa:0.35}}],
    [2.40,{manoD:{p:[0.50,0.12,0.56],d:[0.42,1,0.1]},cab:{lado:-0.05,giro:-0.05}}],[2.64,{manoD:{p:[0.24,0.12,0.56],d:[-0.36,1,0.1]},cab:{lado:0.06,giro:0.05}}],[2.88,{manoD:{p:[0.46,0.12,0.56],d:[0.36,1,0.1]},cab:{lado:-0.03,giro:-0.03},cara:{sonrisa:0.85,cejas:0.5}}],[3.10,{manoD:{p:[0.30,0.06,0.56],d:[-0.1,1,0.1]},cab:{lado:0.05,giro:0.03,incl:-0.03},cara:{cejaL:0.5}}]],
    {base:B({pos:[0.13,0.52,0],yaw:-0.05})}),
  chepeA:new Actuacion([[-3,{manoI:RODILLA(),manoD:RODILLA(),cab:{incl:0.10,lado:0.10},cara:{sonrisa:0.25,cejas:0.40,pena:0.55,ojos:{sueno:0.55}}}],[1.0,{cab:{incl:0.22,lado:0.14},cara:{ojos:{sueno:0.72}}}],[1.9,{cab:{incl:0.0,lado:0.02},cara:{pena:0.1,ojos:{sueno:0.20,abre:0.3},cejas:0.5}}]],{base:B({...SENTADO,yaw:0.16})}),

  /* ---------- 2. "¡Uy, qué fáci…!" y el primer bostezo ---------- */
  chepeB:new Actuacion([
    [-3,{manoI:RODILLA(),manoD:RODILLA(),cab:{incl:0.02,giro:0.05},cara:{sonrisa:0.95,cejas:0.20,enojo:0.42,cejaL:0.55,cachetes:0.45,ojos:{sonrie:0.25}},pecho:{giro:0.05}}],
    [3.36,{manoD:{p:[0.42,-0.18,0.66],codo:[0.8,-0.7,-0.3],d:[0.25,0.75,0.6],n:[0.0,-0.4,1],dedos:MANOS.suave},cab:{lado:0.10,incl:-0.04,giro:-0.05},cara:{cejas:0.35,sonrisa:1.0,cejaL:0.75},pecho:{incl:0.05,giro:-0.06}}],
    [3.76,{manoD:{p:[0.56,-0.34,0.70],d:[0.45,-0.35,0.9],n:[0.1,-0.9,-0.2]},cab:{lado:-0.06,incl:0.05}}],
    [4.16,{manoD:{p:[0.44,-0.16,0.62],d:[0.2,0.6,0.7],n:[0,-0.3,1]},cab:{lado:0.02,incl:-0.02},cara:{cejas:0.3,sonrisa:0.45,enojo:0.1,cejaL:0.2,cachetes:0.1,ojos:{sonrie:0}}}],
    [4.78,{manoI:{...ESTIRA[0],p:[0.50,-0.10,0.30],dedos:MANOS.relajada},manoD:{...ESTIRA[1],p:[0.56,0.02,0.34],dedos:MANOS.relajada},pecho:{giro:0.02,incl:-0.02},cad:{incl:-0.14}},{w:0.72}],
    [5.18,{manoI:ESTIRA[0],manoD:ESTIRA[1],cab:{lado:-0.07,giro:0.05}},{w:0.66}],
    [5.80,{manoI:{p:[0.60,0.76,-0.08]},manoD:{p:[0.68,0.66,-0.08]},cab:{lado:0.05,giro:-0.03},pecho:{lado:0.04}},{w:0.8}],
    [6.52,{manoI:{...RODILLA(),p:[0.22,-0.52,0.52]},manoD:{p:[0.20,-0.42,0.42],codo:[1,-0.2,-0.5],d:[-0.8,-0.3,0.4],n:[-0.3,-0.1,-1],dedos:MANOS.suave},cab:{lado:0.02,giro:0,incl:0.05},pecho:{lado:0,incl:0.05},cad:{incl:-0.10}},{w:0.78}],
    [7.02,{manoI:RODILLA(),cara:{sonrisa:0.25,cejas:0.5,ojos:{sueno:0.35}}}],[7.45,{manoD:RODILLA(),cab:{giro:0.10,incl:0.02},cara:{sonrisa:0.7,cejas:0.9,ojos:{sueno:0,abre:0.3}},hombros:[0.7,0.7]}],
    [8.2,{hombros:[0.1,0.1],cab:{lado:0.10}}],
    /* nivel 2: se agacha a ver a Canelo */
    [28.3,{cab:{incl:0.18,giro:-0.03,lado:0.09},cara:{sonrisa:0.95,cejas:0.55,cachetes:0.40,ojos:{abre:0.05}}}],[30.4,{cab:{incl:0.15,lado:-0.10},cara:{cejas:1.0,sonrisa:0.45,ojos:{abre:0.45}}}]],
    {base:B({...SENTADO,yaw:0.18})}),
  lupeB:new Actuacion([[-3,{manoI:CINTURA,manoD:{...REPOSO},cab:{lado:0.05},cara:{sonrisa:0.5}}],[4.9,{cab:{lado:-0.06,incl:-0.05,y:0.004},pecho:{incl:-0.06},cad:{z:-0.012}}],[5.6,{cab:{lado:0.06,giro:0.10}}]],{base:B({pos:[0.115,0.42,0],yaw:-2.62})}),
  /* "¡Don Chepe!": manos arriba, sorprendida; "¡Ya perdió!": lo señala muerta de risa */
  lupeC:new Actuacion([
    [-3,{manoI:{p:[0.46,-0.10,0.42],codo:[1,-0.6,-0.3],d:[0.1,1,0.2],n:[-0.5,0,1],dedos:MANOS.abierta},manoD:{p:[0.44,0.00,0.40],codo:[1,-0.6,-0.3],d:[0.1,1,0.2],n:[-0.5,0,1],dedos:MANOS.abierta},cab:{giro:-0.26,incl:-0.04,lado:0.04},pecho:{giro:-0.16,incl:-0.06},yaw:-0.40,cara:{cejas:0.95,sonrisa:0.35,ojos:{abre:0.8}}}],
    [7.52,{manoI:{p:[0.52,0.10,0.44]},manoD:{p:[0.50,0.18,0.42]},cab:{incl:0.03,lado:-0.04}}],
    [7.96,{manoI:{p:[0.44,0.02,0.44]},manoD:{p:[0.42,0.10,0.44]},cab:{lado:0.06}}],
    [8.44,{yaw:-0.06,cab:{giro:0.03,incl:0.02,lado:0.10},pecho:{giro:-0.05,incl:0.05},manoI:CINTURA,manoD:{p:[0.80,-0.02,0.30],codo:[0.8,-0.9,-0.2],d:[0.95,0.10,-0.20],n:[0.05,-0.75,0.65],dedos:MANOS.senalar},cara:{cejas:0.6,sonrisa:0.95,cachetes:0.3,ojos:{abre:0.1}}},{w:1.1}],
    [9.0,{manoD:{p:[0.92,0.10,0.18],d:[0.95,0.22,-0.30]},cab:{lado:0.02,incl:-0.04}}],[9.5,{manoD:{p:[0.82,0.02,0.28],d:[0.95,0.12,-0.22]},cab:{lado:0.09,incl:0.02}}]],{base:B({pos:[0.10,0.52,0]})}),
  /* perdió: se rasca la cabeza con pena y encoge los hombros cuando cae el sello */
  chepeC:new Actuacion([
    [-3,{manoI:RODILLA(),manoD:{p:[0.40,0.50,0.30],codo:[1,-0.3,0.1],d:[-0.2,1,-0.1],n:[-1,0,0],dedos:MANOS.suave,cabeza:{w:1,p:[0.215,-0.015,0.060],d:[-0.10,0.95,-0.25],n:[-1,0.05,0.10]}},cab:{lado:-0.10,incl:0.04,giro:0.10},cara:{sonrisa:0.55,pena:0.55,cejas:0.75,cachetes:0.35,ojos:{abre:0.15}},hombros:[0.25,0.25]}],
    [9.05,{cab:{lado:-0.04,giro:-0.06,incl:0.0},cara:{sonrisa:0.85,cejas:0.95}}],
    [9.54,{hombros:[1.0,1.0],cab:{y:-0.012,incl:0.06,lado:-0.08},cara:{ojos:{cierra:1},sonrisa:0.6}}],
    [9.74,{hombros:[0.55,0.55],cab:{y:0,incl:0.0,lado:-0.12},cara:{ojos:{cierra:0},sonrisa:1.0,cachetes:0.6}}]],{base:B({...SENTADO,yaw:0.22})}),

  /* ---------- nivel 1: Don Chepe adentro de la tele ---------- */
  chepeTV:new Actuacion([
    [-3,{manoI:{p:[0.34,-0.30,0.50],codo:[1,-0.4,-0.4],d:[-0.3,0.4,0.8],n:[-0.3,0.9,0.2],dedos:MANOS.relajada},manoD:{p:[0.34,-0.30,0.50],codo:[1,-0.4,-0.4],d:[-0.3,0.4,0.8],n:[-0.3,0.9,0.2],dedos:MANOS.relajada},cara:{sonrisa:0.7,cejas:0.4}}],
    [10.35,{manoI:MEDIO[0],manoD:MEDIO[1],cab:{lado:0.05}},{w:0.7}],[11.2,{manoI:{p:[0.50,0.44,0.04]},cab:{lado:-0.06},pecho:{lado:0.05}},{w:0.8}]],{base:B({pos:[0,0,0]})}),

  /* ---------- "¡Vamos a verlo por dentro!": aparece la ventanita en el pecho ---------- */
  chepeD:new Actuacion([
    [-3,{manoI:CINTURA,manoD:CINTURA,cara:{sonrisa:0.7,cejas:0.3},cab:{lado:0.04}}],
    [14.60,{manoD:{p:[0.44,0.26,0.52],codo:[0.9,-0.8,-0.2],d:[0.05,1,0.12],n:[-0.2,0,1],dedos:MANOS.uno},cab:{lado:-0.06,incl:-0.05},cara:{cejas:0.85,sonrisa:0.95},pecho:{giro:0.08}}],
    [15.00,{manoI:{p:[0.46,-0.44,0.46],codo:[1,-0.3,-0.5],d:[-0.70,0.05,0.55],n:[-0.4,0.75,-0.45],dedos:MANOS.abierta},manoD:{p:[0.46,-0.44,0.46],codo:[1,-0.3,-0.5],d:[-0.70,0.05,0.55],n:[-0.4,0.75,-0.45],dedos:MANOS.abierta},cab:{lado:0.02,incl:0.13},pecho:{giro:0},cara:{cejas:0.6}}],
    [15.50,{manoI:MUESTRA,manoD:MUESTRA,cab:{incl:-0.03,lado:0.06},cara:{sonrisa:1.0,cejas:1.0,cachetes:0.3,ojos:{abre:0.2}}}],
    /* bosteza para enseñar la quijada y los pulmones */
    [16.05,{manoI:{p:[0.40,-0.55,0.34],codo:[1,-0.3,-0.5],d:[0.1,-0.4,0.9],n:[-0.6,0.5,0.2],dedos:MANOS.relajada},manoD:{p:[0.40,-0.55,0.34],codo:[1,-0.3,-0.5],d:[0.1,-0.4,0.9],n:[-0.6,0.5,0.2],dedos:MANOS.relajada},cab:{lado:0,incl:0},cara:{sonrisa:0.3,ojos:{abre:0}}},{w:0.8}],
    [16.70,{manoI:MEDIO[0],manoD:MEDIO[1]},{w:0.7}]],{base:B({pos:[0,0.40,0]})}),
  chepeE:new Actuacion([[-3,{manoI:MEDIO[0],manoD:MEDIO[1],cab:{lado:0.06}}],[19.1,{manoI:{p:[0.48,0.42,0.04]},cab:{lado:-0.05},pecho:{lado:0.05}},{w:0.8}],[19.9,{manoD:{p:[0.54,0.34,0.04]},cab:{lado:0.05},pecho:{lado:-0.02}},{w:0.8}]],{base:B({pos:[-0.195,0.16,0],yaw:0.10})}),
  /* Lupe con el cronómetro */
  lupeD:new Actuacion([
    [-3,{manoI:{p:[0.02,-0.66,0.66],codo:[1,-0.6,-0.2],d:[-0.10,0.80,0.45],n:[-1,0.0,0.05],dedos:MANOS.agarrar},manoD:{p:[0.02,-0.66,0.66],codo:[1,-0.6,-0.2],d:[-0.10,0.80,0.45],n:[-1,0.0,0.05],dedos:MANOS.agarrar},cab:{lado:0.06,giro:-0.05},cara:{sonrisa:0.8,cejas:0.5}}],
    [18.70,{manoI:{p:[0.02,-0.52,0.76]},manoD:{p:[0.02,-0.52,0.76]},pecho:{incl:0.05},cab:{lado:-0.05,incl:0.05},cara:{cejas:0.7}}],
    [19.36,{cab:{lado:0.08,incl:-0.02},cara:{cejas:1.0,sonrisa:0.9}}],
    [19.85,{manoI:{p:[0.02,-0.46,0.84]},manoD:{p:[0.02,-0.46,0.84]},pecho:{incl:0.12},cab:{lado:-0.04},cara:{cachetes:0.4,sonrisa:1.0}}]],{base:B({pos:[0.225,0.47,0],yaw:-0.20})}),

  /* ---------- ¿será porque falta oxígeno? ---------- */
  lupeE:new Actuacion([
    [-3,{manoI:{p:[0.52,-0.10,0.45],codo:[1,-0.2,-0.5],d:[0.4,-0.2,0.8],n:[0,-1,0.1],dedos:MANOS.suave,mundo:{w:1,p:[0.185,0.765,0.475]}},manoD:{p:[0.26,0.05,0.55],codo:[0.8,-1,0.1],d:[-0.3,0.9,0.3],n:[0.1,0.1,-1],dedos:MANOS.uno,cabeza:{w:1,p:[0.052,-0.235,0.185],d:[-0.42,0.86,0.22],n:[0.35,0.10,-0.9]}},cab:{lado:0.12,giro:-0.06,incl:-0.05},pecho:{lado:-0.02},cara:{sonrisa:0.15,cejas:0.55,cejaL:0.8,enojo:0.15,trompa:0.15}}],
    [20.95,{cab:{lado:0.02,giro:0.16,incl:0.02},cara:{cejas:0.9}}],
    [21.38,{cab:{lado:0.13,giro:0.05,incl:-0.04},pecho:{giro:0.08},cara:{cejas:1.0,sonrisa:0.45}}]],{base:B({pos:[-0.135,0.40,0],yaw:0.12,cad:{x:-0.010,lado:-0.03}})}),
  /* "¡No!": menea el dedo y la cabeza */
  chepeF:new Actuacion([
    [-3,{manoI:CINTURA,manoD:{p:[0.36,0.06,0.62],codo:[0.9,-0.8,-0.1],d:[0.02,1,0.10],n:[0.05,0,1],dedos:MANOS.uno},pecho:{incl:0.06},cab:{incl:0.02},cara:{sonrisa:0.30,cejas:0.30,enojo:0.40,cachetes:0.2}}],
    [22.10,{manoD:{p:[0.46,0.12,0.62],d:[0.44,1,0.1]},cab:{giro:-0.20,lado:0.05}}],[22.27,{manoD:{p:[0.22,0.12,0.62],d:[-0.42,1,0.1]},cab:{giro:0.20,lado:-0.05}}],[22.44,{manoD:{p:[0.46,0.12,0.62],d:[0.44,1,0.1]},cab:{giro:-0.18}}],[22.61,{manoD:{p:[0.26,0.10,0.62],d:[-0.30,1,0.1]},cab:{giro:0.10,lado:0.03},cara:{sonrisa:0.8,enojo:0.1,cejas:0.7}}],[22.80,{manoD:{p:[0.36,0.08,0.62],d:[0,1,0.1]},cab:{giro:0}}]],{base:B({pos:[0,0.46,0]})}),

  /* ---------- taparse la boca es educado… ---------- */
  chepeH:new Actuacion([
    [-3,{manoI:RODILLA(),manoD:{p:[0.30,-0.10,0.60],codo:[1,-0.7,0.1],d:[-0.6,0.7,0.2],n:[-0.1,0.1,-1],dedos:MANOS.tapar},cab:{lado:0.04,giro:0.10},cara:{sonrisa:0.4,cejas:0.5}}],
    [39.42,{manoD:{cabeza:{w:1,p:[0.082,-0.205,0.205],d:[-0.80,0.58,0.12],n:[-0.05,0.05,-1]}},cab:{incl:0.02}},{w:1.0}],
    [41.02,{manoD:{p:[0.36,-0.20,0.56],d:[0.1,0.6,0.7],n:[-0.2,0.6,0.7],dedos:MANOS.suave,cabeza:{w:0}},cab:{giro:0.34,lado:-0.05,incl:0.05},cara:{sonrisa:0.6,cejas:0.9,ojos:{abre:0.4}}},{w:0.9}],
    [41.80,{manoD:{p:[0.52,-0.10,0.54],d:[0.4,0.6,0.7]},cab:{lado:0.08},cara:{sonrisa:1.0}}]],{base:B({...SENTADO,yaw:0.10})}),

  /* ---------- "Yo no voy a…": Lupe aguanta, aguanta… y pierde ---------- */
  lupeF:new Actuacion([
    [-3,{manoI:CINTURA,manoD:CINTURA,cab:{incl:-0.10,lado:0.06,giro:-0.05},cara:{sonrisa:0.75,cejas:0.10,enojo:0.25,cejaL:0.35,ojos:{sueno:0.18}},pecho:{incl:-0.05}}],
    [47.20,{manoD:{p:[0.34,0.06,0.58],codo:[0.9,-0.8,-0.1],d:[0.10,1,0.10],n:[0.05,0,1],dedos:MANOS.uno},cab:{giro:0.10,lado:-0.04}}],[47.46,{manoD:{p:[0.22,0.06,0.58],d:[-0.30,1,0.1]},cab:{giro:-0.10,lado:0.04}}],[47.72,{manoD:{p:[0.40,0.06,0.58],d:[0.30,1,0.1]},cab:{giro:0.04}}],
    [48.05,{manoD:{p:[0.30,-0.02,0.56],d:[0,1,0.1],dedos:MANOS.suave},cara:{sonrisa:0.05,cejas:0.85,enojo:0,cejaL:0,ojos:{sueno:0,abre:0.55},inflar:0.35},cab:{incl:0.02,giro:0,lado:0}}],
    /* puños al pecho y cachetes inflados */
    [48.42,{manoI:{p:[0.10,-0.10,0.44],codo:[1,-0.8,0.1],d:[-0.25,1,0.10],n:[-0.7,0,-0.7],dedos:MANOS.punio},manoD:{p:[0.10,-0.10,0.44],codo:[1,-0.8,0.1],d:[-0.25,1,0.10],n:[-0.7,0,-0.7],dedos:MANOS.punio},hombros:[0.6,0.6],cara:{inflar:0.55,pena:0.5,cejas:0.95,ojos:{abre:0.25}},pecho:{incl:0.06}}],
    [49.05,{hombros:[1.0,1.0],cara:{inflar:0.95,pena:0.9,ojos:{abre:0.0,sueno:0.35}},cab:{incl:0.08,lado:-0.05}}],
    [49.52,{hombros:[0.3,0.3],cara:{inflar:0,pena:0.1},cab:{incl:-0.02,lado:0.03},manoI:{...ESTIRA[0],p:[0.40,0.10,0.24]},manoD:{...ESTIRA[1],p:[0.44,0.05,0.24]}},{w:0.8}],
    [49.86,{manoI:{...ESTIRA[0],p:[0.52,0.74,-0.05]},manoD:{...ESTIRA[1],p:[0.58,0.66,-0.05]},pecho:{incl:-0.05}},{w:0.72}],
    [50.45,{cab:{lado:-0.07},pecho:{lado:0.05}},{w:0.8}],
    [51.10,{manoI:{...CINTURA,p:[0.20,-0.70,0.25]},manoD:{p:[0.28,-0.10,0.55],codo:[1,-0.8,0],d:[-0.5,0.8,0.2],n:[0,0.1,-1],dedos:MANOS.suave,cabeza:{w:0.9,p:[0.115,-0.215,0.175],d:[-0.62,0.74,0.10],n:[-0.10,0.05,-1]}},cab:{lado:0.10,incl:0.06},pecho:{lado:0,incl:0.02},cara:{sonrisa:0.6,cejas:0.9,pena:0.4,cachetes:0.3,ojos:{abre:0.35}}},{w:0.85}]],{base:B({pos:[0.02,0.46,0]})}),

  /* ---------- "¿Y usted cuántos lleva? Mándeselo a su familia" ---------- */
  chepeI:new Actuacion([
    [-3,{manoI:CINTURA,manoD:{p:[0.34,-0.20,0.60],codo:[0.9,-0.6,-0.3],d:[-0.1,0.5,0.8],n:[-0.5,0.2,-0.3],dedos:MANOS.suave},cara:{sonrisa:0.85,cejas:0.5},cab:{lado:0.05}}],
    [52.28,{manoD:{p:[0.24,0.02,0.90],codo:[0.9,-0.7,-0.2],d:[-0.36,0.20,0.90],n:[-0.60,-0.60,0.25],dedos:MANOS.senalar},pecho:{incl:0.14,giro:0.10},cab:{incl:0.0,lado:-0.06},cara:{cejas:0.95,sonrisa:0.7,cejaL:0.4},pos:[0,0.54,0]}],
    [52.80,{manoD:{p:[0.30,-0.06,0.76]},cab:{lado:0.08},pecho:{incl:0.09}}],[53.15,{manoD:{p:[0.24,0.03,0.92]},cab:{lado:-0.02},pecho:{incl:0.13},cara:{sonrisa:0.95}}],
    /* enseña el teléfono */
    [53.70,{manoI:{p:[0.30,0.02,0.66],codo:[1,-0.8,-0.2],d:[-0.06,1,0.02],n:[-0.10,0.02,1],dedos:MANOS.tapar},manoD:{p:[0.50,-0.40,0.40],codo:[1,-0.4,-0.4],d:[0.3,-0.1,0.9],n:[-0.3,0.8,0.2],dedos:MANOS.suave},pecho:{incl:0.05,giro:-0.10},cab:{lado:0.07,giro:0.06},cara:{cejas:0.6,sonrisa:1.0,cejaL:0,cachetes:0.35}}],
    [54.10,{manoI:{p:[0.26,0.08,0.80]},manoD:{p:[0.70,0.02,0.46],d:[0.6,0.5,0.6],n:[-0.2,0.6,0.7],dedos:MANOS.abierta},cab:{lado:-0.05}}],[54.50,{manoI:{p:[0.28,0.04,0.74]},cab:{lado:0.06}}]],{base:B({pos:[0,0.46,0]})}),
  /* Lupe en el sofá, vencida por el sueño, al fondo */
  lupeG:new Actuacion([[-3,{manoI:{p:[0.14,-0.72,0.50],codo:[0.8,-0.3,-0.6],d:[-0.25,-0.62,0.9],n:[-0.2,-1,-0.3],dedos:MANOS.relajada},manoD:{p:[0.14,-0.72,0.50],codo:[0.8,-0.3,-0.6],d:[-0.25,-0.62,0.9],n:[-0.2,-1,-0.3],dedos:MANOS.relajada},cab:{lado:0.16,incl:0.10},pecho:{lado:0.05},cara:{sonrisa:0.35,cejas:0.3,ojos:{cierra:0.8}}}]],
    {base:B({pos:[0.24,-0.615,0],sienta:1,yaw:-0.10,cad:{y:-0.085,incl:-0.10},pieI:{z:0.185,x:0.02,giro:0.10},pieD:{z:0.175,x:0.02,giro:0.10}})}),

  /* ---------- "¡el que bostece primero… lava los trastes!" ---------- */
  chepeJ:new Actuacion([
    [-3,{manoI:{p:[0.16,-0.24,0.74],codo:[1,-0.6,-0.3],d:[-0.35,0.75,0.35],n:[-0.75,0.0,0.45],dedos:MANOS.agarrar},manoD:{p:[0.10,-0.34,0.74],codo:[1,-0.6,-0.3],d:[-0.5,0.4,0.6],n:[-0.9,0.1,-0.1],dedos:MANOS.agarrar},pecho:{incl:0.10},cab:{lado:0.08,incl:0.0},cara:{sonrisa:0.85,cejas:0.55,cejaL:0.55,enojo:0.15}}],
    [55.10,{cab:{lado:-0.05,incl:0.05},cara:{cejas:0.75}}],[55.75,{cab:{lado:0.09,incl:-0.02},cara:{cejaL:0.8,sonrisa:1.0,cachetes:0.4}}],
    [56.36,{manoD:{p:[0.76,-0.02,0.46],codo:[1,-0.6,-0.3],d:[0.6,0.5,0.55],n:[-0.2,0.7,0.7],dedos:MANOS.abierta},manoI:{p:[0.34,-0.10,0.70]},pecho:{incl:0.0,giro:0.06},cab:{lado:-0.06,incl:-0.05},cara:{cejas:1.0,cejaL:0.1,enojo:0,ojos:{abre:0.2}}}],
    [57.30,{manoD:{p:[0.26,-0.34,0.66],d:[-0.3,0.4,0.7],n:[-0.8,0.2,0],dedos:MANOS.suave},cab:{lado:0.08,giro:0.20,incl:0.02},cara:{sonrisa:0.35,pena:0.5,cejas:0.8},hombros:[0.5,0.5]}],
    [57.80,{hombros:[0,0],cab:{giro:0,lado:0.02},manoD:{p:[0.34,-0.20,0.62],d:[-0.2,0.7,0.5]},cara:{pena:0.1,cejas:0.5}},{w:0.9}],
    [58.10,{manoD:MEDIO[1]},{w:0.8}]],{base:B({pos:[-0.02,-0.06,0.095]})})};

/* ---------- Canelo ---------- */
export const BP={va:[0,0],aire:0,cab:{incl:0,giro:0,lado:0},boca:0,saca:0,riza:0,baja:0,ojos:{cierra:0,abre:0,sonrie:0,sueno:0,ladeo:0},mira:[0,0],orejas:[0.3,0.3],atras:0,colaSube:0.4,placa:0};
A.canelo=new Actuacion([[-3,{cab:{giro:0.2,incl:-0.05},boca:0.24,saca:0.35,baja:0.8}],[3.2,{cab:{giro:0.35,incl:-0.15}}],
  [8.3,{cab:{giro:-0.30,incl:-0.18,lado:0.20},boca:0.02,saca:0,baja:0,orejas:[0.75,0.55]}],[9.56,{orejas:[0.05,0.05],ojos:{cierra:1}}],[9.76,{orejas:[0.9,0.7],ojos:{cierra:0,abre:0.4},cab:{lado:-0.16,incl:-0.10}}],
  /* nivel 2 */
  [27.0,{cab:{giro:-0.06,incl:-0.42,lado:0.04},boca:0.22,saca:0.35,baja:0.8,ojos:{abre:0.2},orejas:[0.35,0.30]}],[28.55,{cab:{giro:-0.10,lado:-0.24,incl:-0.42},orejas:[0.85,0.70],boca:0.02,saca:0,baja:0,ojos:{abre:0.35}}],
  [29.10,{cab:{giro:0.04,lado:0.10,incl:-0.38},orejas:[1.0,1.0],boca:0.30,saca:0.45,baja:0.8,ojos:{sonrie:0.5,abre:0}}],[29.60,{cab:{giro:0.02,lado:0.02,incl:-0.02},orejas:[0.4,0.3],boca:0.02,saca:0,baja:0,ojos:{sonrie:0}}],[31.0,{cab:{giro:0.10,lado:0.16,incl:0.05},orejas:[0.12,0.12],colaSube:0.2,ojos:{sueno:0.15}}]],{base:BP});
A.caneloB=new Actuacion([[-3,{cab:{giro:-0.34,incl:-0.12,lado:-0.04},orejas:[0.5,0.5]}],[40.2,{cab:{lado:-0.24,giro:-0.30},orejas:[0.95,0.80],ojos:{abre:0.4}}],[40.95,{cab:{giro:-0.02,lado:0.02,incl:-0.04},orejas:[0.35,0.30],ojos:{abre:0}}],[42.3,{cab:{giro:0.05,lado:0.14,incl:0.03},ojos:{sueno:0.2}}]],{base:BP});
