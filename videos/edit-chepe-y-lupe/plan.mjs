/* El plan del edit: qué capa sale, desde cuándo, hasta cuándo y en qué golpe entra. Tiempos en segundos de la canción.
   La canción va a 84.05 golpes por minuto; los golpes fuertes caen en D. */
export const FPS=60,T=0.35694,D=[0.469,3.325,6.180,9.036,11.891],DUR=13.60;
const b=(k,u)=>+(D[k]+u).toFixed(4);
const copia=(id,k,quien,pose,pos,cam,entra,o={})=>({id,bloque:k,quien,pose,pos,cam,golpe:D[k],desde:b(k,entra===0?-T-0.02:entra*T-0.30),hasta:b(k,2.86),entra:b(k,entra*T),...o});
export const CAPAS=[
  {id:'carro1',bloque:0,quien:'carro',pose:'carro',pos:[0.80,0.66],yaw:-0.86,tam:0.80,cam:'normal',ancho:2900,fijo:1,desde:0,hasta:3.35,golpe:D[0],pases:['contra','frente','faros','cala'],espejo:1},
  copia('chepeA',0,'chepe','chepeA',[0.28,-0.02],'normal',0,{pases:['contra','frente','firma'],desde:0.10}),
  copia('chepeB',0,'chepe','chepeB',[-0.075,-0.40],'normal',2),
  copia('chepeC',0,'chepe','chepeC',[-0.42,-0.74],'normal',5),
  copia('lupeA',1,'lupe','lupeA',[0.33,0.14],'normal',0,{pases:['contra','frente','firma']}),
  copia('lupeB',1,'lupe','lupeB',[-0.035,-0.22],'normal',2),
  copia('lupeC',1,'lupe','lupeC',[-0.395,-0.56],'normal',5),
  copia('caneloA',2,'canelo','caneloA',[0.235,0.10],'perro',0,{pases:['contra','frente','firma'],lentes:6*T}),
  copia('caneloB',2,'canelo','caneloB',[-0.035,-0.16],'perro',2),
  copia('caneloC',2,'canelo','caneloC',[-0.290,-0.42],'perro',5),
  {id:'carro4',bloque:3,quien:'carro',pose:'carro',pos:[0.02,0.12],yaw:-0.62,tam:0.80,cam:'grupo',ancho:2000,fijo:1,desde:b(3,-T-0.04),hasta:b(4,0),golpe:D[3],pases:['contra','frente','faros'],espejo:1},
  {id:'rayos4',bloque:3,quien:'carro',pose:'carro',pos:[0.02,0.12],yaw:-0.62,tam:0.80,cam:'grupo',ancho:2000,desde:b(3,6*T-0.02),hasta:b(3,2.62),golpe:D[3],pases:['rayos'],gira:9},
  {id:'motor4',bloque:3,quien:'carro',pose:'carro',pos:[0,0],yaw:-1.25,tam:0.80,cam:'motor',ancho:2000,desde:b(3,4*T-0.03),hasta:b(3,6*T+0.03),golpe:D[3],pases:['contra','rayos'],gira:9},
  {id:'chepeD',bloque:3,quien:'chepe',pose:'chepeD',pos:[-0.50,-0.62],cam:'grupo',golpe:D[3],desde:b(3,2*T-0.28),hasta:b(4,0.34),entra:b(3,2*T)},
  {id:'lupeD',bloque:3,quien:'lupe',pose:'lupeD',pos:[0.50,-0.62],cam:'grupo',golpe:D[3],desde:b(3,2*T-0.28),hasta:b(4,0.34),entra:b(3,2*T)},
  {id:'caneloD',bloque:3,quien:'canelo',pose:'caneloD',pos:[-0.02,-0.10,0.535],cam:'grupo',golpe:D[3],desde:b(3,3*T-0.24),hasta:b(4,0.34),entra:b(3,3*T)},
  {id:'fuga4',bloque:3,quien:'carro',pose:'fuga',cam:'grupo',tam:0.80,ancho:2000,desde:b(3,2.40)+26/60,hasta:b(3,2.90)+26/60,golpe:D[3]+26/60,pases:['contra','frente','faros','cala'],espejo:1}];
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop()))console.log(JSON.stringify({FPS,T,D,DUR,CAPAS}));
