/* prueba del motor: orden de explosión, tiempos de las válvulas y que nada choque */
import * as M from '../js/motor8.js';
const say=(...a)=>console.log('>',...a),rad=Math.PI/180;
export const listo=(async()=>{const G=await M.cargar('../modelo/');
  /* 1. cada cilindro: ¿está arriba justo cuando le toca explotar? */
  const arr=[];for(let n=1;n<=8;n++){let best=[-1e9,0];for(let f=0;f<720;f+=.25){const y=M.piston(n,f).y;if(y>best[0]+1e-9)best=[y,f];}const y0=M.piston(n,M.FASE[n-1]).y;let bdc=1e9;for(let f=0;f<720;f+=.25)bdc=Math.min(bdc,M.piston(n,f).y);arr.push([n,M.FASE[n-1],+y0.toFixed(3),+best[0].toFixed(3),+(best[0]-bdc).toFixed(2)]);}
  say('cil, grado en que explota, corona ahí (mm bajo la cara), lo más alto, carrera:',JSON.stringify(arr));
  const or=[...arr].sort((a,b)=>a[1]-b[1]);say('orden:',or.map(a=>a[0]).join('-'),' cada',or.slice(1).map((a,i)=>a[1]-or[i][1]).join(','));
  /* 2. válvulas: cuándo abren y cierran (más de 0.2 mm) y cuánto */
  for(const t of ['E','A']){const r=[];for(const v of M.VAL.filter(v=>v.t===t)){let a=null,b=null,mx=0,cx=0,ant=0;for(let c=0;c<=900;c+=.5){const f=M.FASE[v.n-1]+c,w=M.balancin(M.buzoAlza(v.fase-f/2))[1];if(c<=720&&w>mx){mx=w;cx=c;}if(ant<=.2&&w>.2&&a===null&&c>60)a=c;if(ant>.2&&w<=.2&&a!==null&&b===null)b=c;ant=w;}r.push([v.n,a,b,+mx.toFixed(2),cx]);}r.sort((x,y)=>x[0]-y[0]);say(t==='E'?'escape':'admisión','[cil, abre, cierra, alzada mm, centro]',JSON.stringify(r));}
  /* 3. holgura entre válvula y pistón, con los puntos del borde de cada válvula */
  let min={E:[1e9],A:[1e9]};for(const v of M.VAL){const R=v.t==='A'?24.6:19.05;for(let f=0;f<720;f+=1){const w=M.balancin(M.buzoAlza(v.fase-f/2))[1],y=M.piston(v.n,f).y;for(let k=0;k<24;k++){const p=R*Math.cos(k/24*6.2832),q=[M.C0[0]+Math.cos(M.TI)*p+Math.sin(M.TI)*w,M.C0[1]+Math.sin(M.TI)*p-Math.cos(M.TI)*w];if(q[1]-y<min[v.t][0])min[v.t]=[+(q[1]-y).toFixed(2),v.n,f,+w.toFixed(2)];}}}
  say('holgura mínima válvula-pistón mm [mm, cil, grado, alzada]: admisión',JSON.stringify(min.A),'escape',JSON.stringify(min.E));
  /* 4. bielas contra cada leva (en el mismo instante), contra las camisas del bloque y contra el cárter */
  const B=['biela','pernos_biela'].map(k=>G[k].attributes.position.array),alza=(d)=>{d=Math.abs(((d+180)%360+360)%360-180);const h=M.DUR/2;if(d>=h)return 0;const x=d/h;return M.LEVA*Math.pow(Math.max(1-10*x**3+15*x**4-6*x**5,0),1.35);};let gl=[1e9],ymin=1e9,xmax=0,choca=0;const R2=Math.SQRT1_2;
  for(let f=0;f<720;f+=6)for(let n=1;n<=8;n++){const q=M.piston(n,f),{b:bb,j}=M.cil(n),z0=M.ZP[j]+bb*11.95,px=M.RC*Math.sin(q.a),py=M.RC*Math.cos(q.a),wx=q.s*Math.sin(q.be),wy=q.s*Math.cos(q.be),t=Math.atan2(-(wx-px),wy-py),c=Math.cos(t),s=Math.sin(t);const LV=M.VAL.map(v=>[v.b*v.zl+v.b*M.OFF,45*v.b-v.fase+f/2]).filter(v=>Math.abs(v[0]-z0)<18.6);
    for(const P of B)for(let i=0;i<P.length;i+=9){const X=px+P[i]*c-P[i+1]*s,Y=py+P[i]*s+P[i+1]*c,Z=z0+P[i+2],dx=X,dy=Y-M.CAMY,d=Math.hypot(dx,dy);if(d<30)for(const [zl,ang] of LV)if(Math.abs(zl-Z)<6.7){const g=d-(M.RBL+alza(Math.atan2(dx,dy)/rad-ang));if(g<gl[0])gl=[+g.toFixed(2),n,f];}
      ymin=Math.min(ymin,Y);if(Y>0&&Y<16)xmax=Math.max(xmax,Math.abs(X));for(const b of [1,-1]){const xb=R2*(b*X-Y),yb=R2*(b*X+Y)-M.D;if(yb>-143&&yb<0){for(const zc of M.CIL){const r=Math.hypot(xb,Z-(zc+b*M.OFF));if(r>50.8&&r<55.2)choca++;}}}}}
  say('biela-leva: holgura mínima [mm, cil, grado]',JSON.stringify(gl),'· puntos de biela metidos en una camisa:',choca,'· más bajo',ymin.toFixed(1),'· más ancho',xmax.toFixed(1));
  /* 5. contrapesos contra la falda del pistón cuando está abajo */
  const C=G.ciguenal.attributes.position.array;let rc=0;for(let i=0;i<C.length;i+=3)if(Math.abs(C[i+2])<200)rc=Math.max(rc,Math.hypot(C[i],C[i+1]));say('contrapeso hasta',rc.toFixed(1),'mm; falda del pistón abajo llega a',(M.LB-M.RC-29.2).toFixed(1),'mm del centro');
  /* 6. largo de la varilla de empuje y cadena */
  say('varilla de empuje',M.L0.toFixed(1),'mm');})();
export function foto(){}
