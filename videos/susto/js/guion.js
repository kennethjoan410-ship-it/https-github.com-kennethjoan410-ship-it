/* Los tiempos del video: cuándo suena cada palabra (salen de ../tiempos.json, que escribe sonido/voces.py) y cuándo empieza cada toma. Todo en segundos del video. */
const J=await (await fetch(new URL('../tiempos.json',import.meta.url).href)).json();
export const DUR=J.total,FRASES=J.frases,PASO=J.paso_fuerza,F=Object.fromEntries(J.frases.map(f=>[f.id,f]));
/* segundo en que empieza la palabra i de una frase */
export const W=(id,i)=>F[id].palabras[i][1];
export const PUM=5.90;/* la olla toca el piso */
export const C={ventana:0,adentro:2.78,vuelta:PUM+.40,regresa:10.0,oreja:10.78,oido:11.72,chispa:14.95,lupe:18.85,ojo:20.50,cerebro:21.10,rinon:29.40,corazon:30.10,bronquio:31.72,pupila:33.55,pelo:37.50,gato:40.62,monstruo:43.50,pan:46.55,trio:48.95};
export const PLAN=[[0,'noche'],[C.oido,'oido'],[C.chispa,'noche'],[C.cerebro,'cerebro'],[C.rinon,'rinon'],[C.corazon,'corazon'],[C.bronquio,'bronquio'],[C.pupila,'pupila'],[C.pelo,'pelo'],[C.gato,'gato'],[C.monstruo,'noche']];
