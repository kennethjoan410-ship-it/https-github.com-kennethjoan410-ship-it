/* El plan del edit "Así funcionas tú por dentro". Todo cae en medios tiempos de la música: h(n) = segundo del medio tiempo n.
   0–24 plano a tinta · 24–32 VENDES · 32–40 CREAS · 40–48 SUEÑAS · 48–56 el mensaje y la foto de familia · 56–64 final en el plano */
export const FPS=60,T=0.35694,h=(n)=>+(n*T).toFixed(5),DUR=+(64*T).toFixed(3);
/* ---- dibujos a tinta: 15 por segundo, como animación hecha a mano ---- */
const cl=(v,a=0,b=1)=>Math.min(Math.max(v,a),b),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},salta=(u,w=17,z=0.42)=>u<=0?0:1-Math.exp(-z*w*u)*(Math.cos(w*Math.sqrt(1-z*z)*u)+z/Math.sqrt(1-z*z)*Math.sin(w*Math.sqrt(1-z*z)*u));
export const CAMD={entero:{d:9,y:0.60,fov:13.2,x:0.02,piso:0.300},cabeza:{d:9,y:0.95,fov:7.945,x:0,piso:-0.366},pecho:{d:9,y:0.55,fov:4.9,x:0.012,piso:-0.150},mano:{d:9,y:0.70,fov:2.921,x:0.249,piso:-0.4914},lejos:{d:9,y:0.60,fov:17.4,x:0.02,piso:0.900}};
export const TOMAS=[{id:'d1',cam:'entero',a:0,b:8.5},{id:'d2',cam:'cabeza',a:7.5,b:12.5},{id:'d3',cam:'pecho',a:11.5,b:16.5},{id:'d4',cam:'mano',a:15.5,b:19.5},{id:'d5',cam:'lejos',a:18.5,b:24.2},{id:'d6',cam:'lejos',a:56,b:56.1,fijo:1}];
export const DIBUJOS=[];
for(const q of TOMAS){const f0=Math.ceil(h(q.a)*FPS-1e-6),n=q.fijo?1:Math.ceil((h(q.b)*FPS-f0)/4);q.f0=f0;q.n=n;for(let i=0;i<n;i++){const t=(f0+i*4)/FPS,g=0.150*salta(t-h(8.6))-0.0,mo=t<h(12)?t*5:h(12)*5+(t-h(12))*13+Math.max(0,t-h(22))*26;
  DIBUJOS.push({id:`${q.id}/${String(i).padStart(4,'0')}`,toma:q.id,t,quien:'tu',pose:'plano',cam:CAMD[q.cam],gorra:q.fijo?0:g,gorraInc:q.fijo?0:-0.10*ss(0,1,g/0.15),gorraGiro:0.05*Math.sin(t*2.1),gira:t*3.4,motor:mo,foco:0,guia:q.id==='d1'&&t<h(4.4)?1:0,cara2:q.id==='d1'&&t<h(4.4)?'?':q.fijo?':)':'',sem:Math.floor(i/2)%5,
    capas:q.id==='d1'?(t<h(4.4)?['cuerpo']:['cuerpo','tripas']):q.fijo?['cuerpo']:['cuerpo','tripas','gorra'],sinCap:q.id==='d1'||q.fijo?0:1,R1:2.7,R2:1.3});}}
/* ---- fotos con luces: van a 30 por segundo (cada dos cuadros) ---- */
const MESA={d:6.4,y:0.56,fov:21,x:0,piso:0.50},FAM={d:8.2,y:0.62,fov:21.5,x:0,piso:0.66},CEL={d:6.4,y:0.72,fov:16,x:0,piso:0.142};
const k=(id,a,b,o)=>({id,desde:h(a),hasta:h(b),golpe:h(o.g??a),cada:2,pases:['contra','frente'],...o});
export const CAPAS=[
  k('vA',27.7,32.3,{g:28,cam:MESA,partes:[{quien:'verde',pose:'quieta',pos:[0.02,0,-0.12],giraA:[0.62,0.30]},{quien:'carro',pose:'quieta2',pos:[-0.05,0,0.42],giraA:[0.95,0.72],tam:0.31}]}),
  k('vB',27.7,32.3,{g:28,cam:MESA,partes:[{quien:'blanca',pose:'quieta',pos:[0,0,-0.12],giraA:[-0.62,-0.26]},{quien:'carrito',pose:'quieta',pos:[0.02,0,0.44],giraA:[0.30,0.55],tam:0.33}]}),
  k('cel',31.9,40.3,{g:32,quien:'celular',pose:'quieta',cam:CEL,pos:[0,0.72,0],giraA:[-0.42,0.20],anclas:1}),
  k('chepe',33.2,40.3,{g:33.0,quien:'chepe',pose:'chepeC',cam:'normal',pos:[0,0]}),
  k('lupe',35.2,40.3,{g:33.2,quien:'lupe',pose:'lupeC',cam:'normal',pos:[0,0]}),
  k('canelo',37.2,40.3,{g:33.2,quien:'canelo',pose:'caneloC',cam:'perro',pos:[0,0]}),
  k('palma',39.8,42.1,{g:40,cam:'normal',partes:[{quien:'tu',pose:'tuPalma',pos:[0,0,0]},{quien:'carro',pose:'enMano'}]}),
  k('sueno',42,48.3,{g:40,quien:'tu',pose:'tuPalma',cam:'normal',pos:[0,0,0]}),
  k('grande',41.9,48.3,{g:42,quien:'carro',pose:'carro',pos:[0,0],giraA:[-1.05,-0.62],tam:0.80,cam:{d:7.4,y:0.50,fov:23.6,x:0,piso:0.58},ancho:2000,pases:['contra','frente','faros']}),
  k('familia',51.8,56.2,{g:52,cam:FAM,partes:[{quien:'blanca',pose:'quieta',pos:[-0.40,0,-1.15],yaw:0.16,tam:1.16},{quien:'verde',pose:'quieta',pos:[0.40,0,-1.10],yaw:-0.18,tam:1.30},{quien:'chepe',pose:'chepeD',pos:[-0.56,-0.12]},{quien:'lupe',pose:'lupeD',pos:[0.585,-0.14]},{quien:'tu',pose:'tuFoto',pos:[-0.015,0.12,0]},{quien:'canelo',pose:'caneloD',pos:[-0.335,0.64]},{quien:'carrito',pose:'quieta',pos:[0.36,0,0.72],yaw:-0.55,tam:0.26}]})];
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop()))console.log(JSON.stringify({FPS,T,DUR,TOMAS,DIBUJOS,CAPAS}));
