/* Los tiempos del video: cuándo suena cada palabra (salen de ../tiempos.json, que escribe sonido/voces.py) y cuándo empieza cada toma. Todo en segundos del video. */
const J=await (await fetch(new URL('../tiempos.json',import.meta.url).href)).json();
export const DUR=J.total,FRASES=J.frases,PASO=J.paso_fuerza,F=Object.fromEntries(J.frases.map(f=>[f.id,f]));
/* segundo en que empieza la palabra i de una frase */
export const W=(id,i)=>F[id].palabras[i][1];
export const PUM=5.90;/* la olla toca el piso */
export const C={ventana:0,adentro:2.78,vuelta:PUM+.40,regresa:10.0,oreja:10.78,oido:11.72,chispa:14.95,lupe:18.85,ojo:20.50,cerebro:21.10,rinon:29.33,corazon:30.24,bronquio:31.76,pupila:33.55,pelo:37.50,gato:40.78,monstruo:43.50,pan:46.55,trio:48.95};
export const PLAN=[[0,'noche'],[C.oido,'oido'],[C.chispa,'noche'],[C.cerebro,'cerebro'],[C.rinon,'rinon'],[C.corazon,'corazon'],[C.bronquio,'bronquio'],[C.pupila,'pupila'],[C.pelo,'pelo'],[C.gato,'gato'],[C.monstruo,'noche']];

/* golpes que comparten la imagen, las letras y el sonido */
export const TAC1=[3.98,4.54,5.10],TAC2=[52.45,52.90,53.35],CLIC=W('cara',1)-.05,ALARMA=W('alarma',6)-.02,MORDIDA=W('pan',3)+.28,CLONC=48.42,LUZP=W('quien',0)+.12,CIERRA=[53.48,53.84];

/* ---------- la boca de Almendra ---------- [abierta, ancha, trompita] por letra, y qué tan fuerte suena */
const VI={a:[.86,.12,0],e:[.54,.42,0],i:[.30,.62,0],o:[.64,-.30,.7],u:[.34,-.50,1],y:[.26,.40,0],m:[0,0,.10],b:[.01,0,.12],p:[0,0,.12],f:[.10,.16,0],v:[.07,.08,.08],l:[.30,.18,0],n:[.22,.18,0],ñ:[.22,.24,0],d:[.24,.14,0],t:[.20,.16,0],r:[.28,.10,.1],s:[.16,.38,0],c:[.22,.24,0],z:[.16,.34,0],g:[.30,.04,.1],j:[.34,.06,.1],q:[.24,-.1,.2],x:[.22,.2,0]},SIN={á:'a',é:'e',í:'i',ó:'o',ú:'u',ü:'u'};
const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const BOCA=[];for(const f of FRASES)if(f.letras){const L=f.letras.map(([c,a,b])=>[SIN[c]||c,a,b]);L.forEach(([c,a,b],i)=>{if(c==='h'||(c==='u'&&i&&'qg'.includes(L[i-1][0])&&'ei'.includes(L[i+1]?.[0])))return;const s=L[i+1]?.[1]??b+.10,d=Math.min(s-a,.17);BOCA.push([a+d*.42,.034+d*.26,VI[c]||[.25,.1,0],'mbp'.includes(c)?2.2:1]);});}
/* qué tan fuerte suena una voz en el segundo t: q = 'N' narrador, 'A' Almendra */
export const fuerza=(q,t)=>{for(const f of FRASES)if(f.q===q&&t>=f.desde&&t<f.hasta){const u=(t-f.desde)/PASO,i=Math.floor(u),a=f.fuerza[i]||0,b=f.fuerza[i+1]||0;return lerp(a,b,u-i);}return 0;};
export function habla(t){let w=0,b=0,a=0,r=0;for(const [m,s,x,k] of BOCA){const u=(t+.025-m)/s;if(Math.abs(u)>3.2)continue;const e=Math.exp(-u*u)*k;w+=e;b+=e*x[0];a+=e*x[1];r+=e*x[2];}const h=cl(w*2.2),z=w+.06,f=lerp(.85,1.25,cl(fuerza('A',t)));return {habla:h,boca:b/z*f,ancho:a/z,trompa:r/z};}
/* ojos que parpadean solos */
export const parpa=(t,s=2.3)=>{const u=(t*.29+s*.37)%1;return Math.max(0,1-Math.abs(u-.5)/.030);};
/* mezcla de poses: L = [[segundo, {…}, cuánto tarda en llegar]…]; números, listas y objetos se mezclan solos */
const mz=(a,b,k)=>{if(b===undefined)return a;if(a===undefined)return b;if(typeof a==='number')return lerp(a,b,k);if(Array.isArray(a))return a.map((x,i)=>mz(x,b[i],k));if(a&&typeof a==='object'){const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=mz(a[q],b[q],k);return o;}return k<.5?a:b;};
const suma=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?suma(a[k]||{},b[k]):b[k];return o;};
export function poses(L){let p=L[0][1];const K=L.map(([t,q,d=.18])=>{p=suma(p,q);return [t,p,d];});return (t)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;let o=K[Math.max(0,i-1)][1];if(i>1){/* si la pose anterior no terminó de llegar, se parte de donde iba */const [ta,pa,da]=K[i-1],pp=K[i-2][1],k=cl((K[i][0]-ta)/da);o=mz(pp,pa,k*k*(3-2*k));}const [ti,pi,di]=K[i];const k=cl((t-ti)/di),e=1-Math.pow(1-k,3);return mz(o,pi,e);};}
