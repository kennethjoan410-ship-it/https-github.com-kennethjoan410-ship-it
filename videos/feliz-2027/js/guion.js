/* ¡Feliz 2027! · los tiempos de todo, en segundos. La música va a 120 golpes por minuto: cada golpe dura medio segundo y todo cae en un golpe. */
export const DUR=12.4,BEAT=.5;
/* el chat: globo de respuesta, reacción, cañón de confeti, la bola llega a su lugar y el chat se rompe en papelitos */
export const GLOBO=.35,REACCION=.85,PUM=1.35,BOLA=1.85,ROMPE=2.35;
/* el gran final: los cohetes escriben 2027 y la foto de todos */
export const GRAN=8.35,FOTO=10.35;
export const golpe=(t)=>(t-ROMPE)/BEAT;
/* los brincos [despega, cae, altura]: todos caen justo en un golpe de la música · cuándo ladra Canelo */
export const BRINCOS=[[GRAN+.07,GRAN+.48,.155],[GRAN+.60,GRAN+.98,.125],[FOTO+.06,FOTO+.48,.16]];
export const LADRA=[5.35,5.60,11.85,12.10];
/* lugar de la bola, del chat y del agua */
export const BO=[0,2.06,.90],RB=.27,ZCHAT=.55,AGUA=-.45;
/* ---------- los cohetes ---------- t = cuándo revienta; en = dónde; R = tamaño; c = colores; tipo: 0 flor, 1 sauce dorado, 2 con chispitas al final, 3 anillo, 4 corazón */
const A='#ff4a5e',N='#ffb13b',O='#ffd98a',V='#4dffa0',C='#46d4ff',M='#c77bff',Z='#5b8cff',B='#fff6e4',K='#ff7ad0';
export const COHETES=[
  {t:2.48,en:[-5.6,13.5,-38],R:6.6,c:[A,N],tipo:0},
  {t:3.35,en:[6.0,16.5,-41],R:7.6,c:[C,Z],tipo:0},
  {t:3.85,en:[-1.2,20.5,-44],R:7.8,c:[O,N],tipo:1},
  {t:4.60,en:[-7.2,16.0,-40],R:7.2,c:[V,C],tipo:2},
  {t:5.10,en:[4.2,13.0,-37],R:6.2,c:[K,M],tipo:3},
  {t:5.60,en:[-2.4,17.0,-42],R:8.2,c:[B,A],tipo:0},
  {t:6.35,en:[7.0,18.0,-42],R:8.6,c:[N,O],tipo:1,vida:1.75},
  {t:6.85,en:[-6.2,13.0,-38],R:6.8,c:[M,K],tipo:2},
  {t:7.85,en:[-.4,16.8,-38],R:6.0,c:[A,K],tipo:4},
  {t:8.85,en:[-9.6,10.2,-42],R:5.8,c:[C,B],tipo:0},
  {t:9.10,en:[9.6,10.8,-42],R:5.8,c:[A,N],tipo:0},
  {t:9.60,en:[-8.2,24.0,-46],R:8.0,c:[V,O],tipo:2},
  {t:9.85,en:[8.4,25.0,-46],R:8.0,c:[M,Z],tipo:2},
  {t:10.38,en:[-9.3,13.2,-41],R:6.6,c:[N,B],tipo:0},
  {t:10.46,en:[9.4,13.8,-41],R:6.6,c:[K,A],tipo:0},
  {t:11.10,en:[-4.0,26.5,-46],R:8.4,c:[O,N],tipo:1},
  {t:11.35,en:[5.2,25.5,-46],R:8.2,c:[C,V],tipo:0}];
