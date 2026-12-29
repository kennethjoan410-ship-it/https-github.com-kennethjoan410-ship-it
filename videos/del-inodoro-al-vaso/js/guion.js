/* Los tiempos del video completo: cuándo suena cada palabra, cuándo cambia cada escena y cómo se mueve la boca de quien habla.
   Las frases salen de ../tiempos.json (lo escribe sonido/voces.py). Todo está en segundos del video. */
import {cl,lerp,ss} from '../../../personajes/v2/sdf.js';
const J=await (await fetch(new URL('../tiempos.json',import.meta.url).href)).json();
export const TOTAL=J.total,PULSO=J.pulso,FRASES=J.frases,F=Object.fromEntries(J.frases.map(f=>[f.id,f]));
/* segundo en que empieza la palabra i de una frase */
export const W=(id,i)=>F[id].palabras[i][1];
/* cortes de escena (casi todos caen en un golpe de la música) */
export const C={inodoro:3.15,taza:3.825,tubo:7.425,torre:11.93,micro:27.68,torre2:30.84,vaso:47.50,chepe:49.95,bano:54.00,fin:57.60};
/* en qué segundo cae Clara al agua de cada pecera (7 = la lagunita) */
export const CAE=[0,12.15,17.50,22.05,26.55,31.05,36.90,45.00];
/* ---------- bocas ---------- [abierta, ancha, trompita] por letra */
const VI={a:[.86,.12,0],e:[.54,.42,0],i:[.30,.62,0],o:[.64,-.30,.7],u:[.34,-.50,1],y:[.26,.40,0],m:[0,0,.10],b:[.01,0,.12],p:[0,0,.12],f:[.10,.16,0],v:[.07,.08,.08],l:[.30,.18,0],n:[.22,.18,0],ñ:[.22,.24,0],d:[.24,.14,0],t:[.20,.16,0],r:[.28,.10,.1],s:[.16,.38,0],c:[.22,.24,0],z:[.16,.34,0],g:[.30,.04,.1],j:[.34,.06,.1],q:[.24,-.1,.2],x:[.22,.2,0]},SIN={á:'a',é:'e',í:'i',ó:'o',ú:'u',ü:'u'};
const BOCAS={};for(const f of FRASES){const L=f.letras.map(([c,a,b])=>[SIN[c]||c,a,b]),o=BOCAS[f.q]??=[];L.forEach(([c,a,b],i)=>{if(c==='h'||(c==='u'&&i&&'qg'.includes(L[i-1][0])&&'ei'.includes(L[i+1]?.[0])))return;const s=L[i+1]?.[1]??b+.10,d=Math.min(s-a,.17);o.push([a+d*.42,.034+d*.26,VI[c]||[.25,.1,0],'mbp'.includes(c)?2.2:1]);});}
const fuerza=(q,t)=>{for(const f of FRASES)if(f.q===q&&t>=f.desde&&t<f.hasta){const u=(t-f.desde)/J.paso_fuerza,i=Math.floor(u),a=f.fuerza[i]||0,b=f.fuerza[i+1]||0;return lerp(a,b,u-i);}return 0;};
/* → {habla 0..1, boca, ancho, trompa} de quien habla (C = Clara, B = bacteria, G = guardia) */
export function habla(q,t){let w=0,b=0,a=0,r=0;for(const [m,s,v,k] of BOCAS[q]){const u=(t+.025-m)/s;if(Math.abs(u)>3.2)continue;const e=Math.exp(-u*u)*k;w+=e;b+=e*v[0];a+=e*v[1];r+=e*v[2];}const h=cl(w*2.2),z=w+.06,f=lerp(.70,1.12,cl(fuerza(q,t)));return {habla:h,boca:b/z*f,ancho:a/z,trompa:r/z};}
/* le pone la voz a una cara de Clara */
export function conVoz(c,t,q='C'){const h=habla(q,t);if(h.habla<.01)return c;const o={...c},s=c.sonrisa??.6;o.boca=lerp(c.boca||0,h.boca,h.habla);o.ancho=(c.ancho||0)*(1-h.habla)+h.ancho*.8*h.habla-.35*h.trompa*h.habla;o.sonrisa=lerp(s,s*.62+.10,h.habla);return o;}
/* caras escritas como [desde, {…}]: se mezclan en .14 s */
const CK=['abre','cierra','feliz','sueno','boca','sonrisa','ancho','cejas','enojo','guino'];
export function parpa(t,s=2.3){const u=(t*.29+s*.37)%1;return Math.max(0,1-Math.abs(u-.5)/.030);}
export function caraEn(L,t,{parp=true}={}){let i=0;while(i<L.length-1&&t>=L[i+1][0])i++;const b=L[i][1],a=i?L[i-1][1]:b,k=ss(0,.14,t-L[i][0]),o={};for(const q of CK)o[q]=lerp(a[q]||0,b[q]||0,k);const m=a.mira||[0,0],n=b.mira||[0,0];o.mira=[lerp(m[0],n[0],k),lerp(m[1],n[1],k)];if(parp)o.cierra=Math.max(o.cierra,parpa(t));return o;}
/* rebote de llegada y utilidades de tiempo */
export const llega=(u,f=9,a=6)=>u<=0?0:1-Math.exp(-a*u)*Math.cos(f*u);
export const entre=(a,b,c,d,t)=>ss(a,b,t)*(1-ss(c,d,t));
