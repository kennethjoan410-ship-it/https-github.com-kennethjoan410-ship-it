/* Qué hace cada quien en cada momento. Los segundos son los del video. */
import {REPOSO} from '../../../personajes/v2/personaje.js';
import {MANOS} from '../../../personajes/v2/manos.js';
import {Actuacion,BASE} from '../../../personajes/v2/movimiento.js';
export const B=(o)=>{const q=structuredClone(BASE);for(const k in o)q[k]=typeof o[k]==='object'&&!Array.isArray(o[k])?{...q[k],...structuredClone(o[k])}:structuredClone(o[k]);return q;};
const CINTURA={p:[.22,-.80,.12],codo:[1,-.1,-.7],d:[-.55,-.45,.75],n:[-.9,.1,-.4],dedos:MANOS.suave};
const SUELTA={p:[.18,-.93,.10],codo:[.5,-.1,-1],d:[-.05,-1,.25],n:[-.9,.05,.2],dedos:MANOS.relajada};
const SENALA={p:[.30,-.12,.80],codo:[.8,-.7,-.2],d:[-.10,-.18,1],n:[-.65,-.70,0],dedos:MANOS.senalar};
const ABIERTA={p:[.62,-.18,.42],codo:[.9,-.6,-.4],d:[.42,.34,.80],n:[-.10,.95,.30],dedos:MANOS.abierta};
const PUNO={p:[.46,.20,.34],codo:[1,-.6,-.3],d:[-.10,1,.10],n:[-.4,0,1],dedos:MANOS.punio};
const OREJA={p:[.30,.34,.16],codo:[1,.0,-.25],d:[-.40,.85,-.10],n:[-1,-.2,.1],dedos:MANOS.suave};
const RODILLAS={p:[.12,-.72,.52],codo:[.8,-.3,-.6],d:[-.2,-.7,.8],n:[-.2,-1,-.3],dedos:MANOS.relajada};
export const A={
  /* 1. en el taller: Don Chepe invita a verlo por dentro y Tavo se asoma */
  chepe1:new Actuacion([
    [-3,{manoD:CINTURA,manoI:{...SENALA,p:[.34,-.30,.70]},pecho:{incl:.05,giro:.10},cab:{giro:-.10,lado:.05},cara:{sonrisa:.62,cejas:.35}}],
    [.26,{pecho:{incl:-.03,giro:.02},cab:{incl:-.08,lado:-.05},manoI:{p:[.40,.02,.62],d:[.05,.35,.9]},cara:{cejas:.85}}],
    [.80,{manoI:SENALA,pecho:{incl:.12,giro:.18},cab:{incl:.10,giro:.02,lado:.04},cad:{x:.012}}],
    [1.24,{manoI:ABIERTA,manoD:ABIERTA,pecho:{incl:.02,giro:0},cab:{incl:-.07,lado:.06},cara:{cejas:1,sonrisa:.9},cad:{x:-.008,y:-.006}}],
    [2.2,{pecho:{incl:.08},cara:{cejas:.5}}]],{base:B({pos:[-.425,-.03,0],yaw:.46})}),
  tavo1:new Actuacion([
    [-3,{manoI:SUELTA,manoD:{...CINTURA},pecho:{incl:.04},cab:{lado:-.10,incl:.03},cara:{sonrisa:.45,cejas:.45,ojos:{abre:.2}}}],
    [.34,{cab:{giro:.22,incl:-.02,lado:.04}}],
    [.95,{manoI:RODILLAS,manoD:RODILLAS,pecho:{incl:.34},cad:{incl:.10,z:-.03},cab:{incl:-.24,giro:-.05,lado:-.05},cara:{cejas:.95,sonrisa:.75,ojos:{abre:.6}}}],
    [1.55,{pecho:{incl:.40},cab:{incl:-.28,lado:.08},cara:{ojos:{abre:.8}}}]],{base:B({pos:[.425,-.03,0],yaw:-.46})}),
  /* 2. chiquitos, parados en la llave, viendo explotar un cilindro */
  chepe2:new Actuacion([
    [3,{manoD:CINTURA,manoI:{...SENALA,p:[.42,.26,.66],d:[.25,.55,.8]},pecho:{giro:.14,incl:-.02},cab:{giro:.06,incl:-.05},cara:{sonrisa:.5,cejas:.5}}],
    [4.86,{manoI:{p:[.46,.38,.62]},cab:{incl:-.10,lado:.05},cara:{cejas:.9},cad:{y:.004}}],
    [5.75,{manoI:{p:[.40,.05,.66],d:[.30,.35,.9],n:[-.2,.9,-.3],dedos:MANOS.suave},cab:{incl:-.02,lado:-.04},cara:{cejas:.4}}],
    [6.30,{manoI:ABIERTA,manoD:ABIERTA,pecho:{incl:-.08,giro:.05},cab:{incl:-.10,lado:.05},cara:{cejas:1}}],
    [7.26,{manoI:{p:[.30,.18,.62],codo:[.9,-.5,-.2],d:[.1,-.2,1],n:[-.1,-1,-.1],dedos:MANOS.abierta},manoD:{p:[.30,.18,.62],codo:[.9,-.5,-.2],d:[.1,-.2,1],n:[-.1,-1,-.1],dedos:MANOS.abierta},pecho:{incl:.02},cab:{incl:.02}}],
    [7.70,{manoI:{p:[.30,-.40,.66]},manoD:{p:[.30,-.40,.66]},pecho:{incl:.16},cab:{incl:.06},cad:{y:-.014},cara:{cejas:.6}}]],{base:B({yaw:.62})}),
  tavo2:new Actuacion([
    [3,{manoI:SUELTA,manoD:SUELTA,pecho:{incl:.02,giro:.10},cab:{incl:-.14,lado:.06},cara:{sonrisa:.35,cejas:.7,ojos:{abre:.4}}}],
    [4.95,{pecho:{incl:.12},cab:{incl:-.18,lado:-.05},cara:{cejas:.95,ojos:{abre:.8}}}],
    [6.16,{manoI:OREJA,manoD:OREJA,pecho:{incl:-.16},cab:{incl:.10},hombros:[.8,.8],cad:{z:-.02,y:-.012},cara:{sonrisa:-.05,cejas:.2,ojos:{cierra:1,abre:0}}},{w:1.9}],
    [7.05,{cara:{ojos:{cierra:0,abre:.7},cejas:1,sonrisa:.6},cab:{incl:-.10},hombros:[.2,.2],pecho:{incl:-.02}}],
    [7.60,{manoI:PUNO,manoD:PUNO,cara:{sonrisa:1},pecho:{incl:-.04},cab:{lado:.08}}],[7.95,{pos:[.0,.0,.05]}],[8.18,{pos:[.0,.0,0]}]],{base:B({yaw:.50})}),
  /* 3. de regreso: Tavo feliz, Don Chepe orgulloso */
  chepe3:new Actuacion([[11,{manoD:CINTURA,manoI:{p:[.30,-.10,.52],codo:[.9,-.5,-.4],d:[-.10,1,.2],n:[-.4,0,1],dedos:MANOS.punio},pecho:{incl:-.03,giro:.05},cab:{giro:.20,lado:-.05},cara:{sonrisa:.95,cejas:.5,ojos:{sonrie:.5}}}],[13.0,{cab:{lado:.07,giro:.12,incl:.05}}]],{base:B({pos:[-.425,-.03,0],yaw:.30})}),
  tavo3:new Actuacion([[11,{manoI:PUNO,manoD:PUNO,cab:{giro:.05},cara:{sonrisa:1,cejas:.95,ojos:{abre:.8}}}],[12.86,{manoI:{p:[.50,.62,.10]},manoD:{p:[.50,.62,.10]},pos:[.425,-.03,.07],cab:{incl:-.14},pecho:{incl:-.08}}],[13.10,{pos:[.425,-.03,0],cab:{incl:.02}}],[13.34,{pos:[.425,-.03,.055],cab:{incl:-.10,lado:.08}}],[13.56,{pos:[.425,-.03,0]}]],{base:B({pos:[.425,-.03,0],yaw:-.30})}),
};
