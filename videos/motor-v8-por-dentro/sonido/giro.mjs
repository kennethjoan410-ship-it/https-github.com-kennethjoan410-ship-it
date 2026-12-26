// le pasa a Python cuánto va girando el motor: node giro.mjs  → {B,RPM,DUR,S,fi:[un valor cada milésima]}
import {fi} from '../js/giro.js';
import {B,RPM,DUR,S,TMETA} from '../js/guion.js';
const L=[];for(let i=0;i<=Math.ceil(DUR*1000);i++)L.push(+fi(i/1000).toFixed(4));console.log(JSON.stringify({B,RPM,DUR,S,TMETA,fi:L}));
