// le pasa a Python cuánto va girando el motor: node giro.mjs <segundos>  → {C,B,fi:[un valor cada milésima]}
import {B,C,fi} from '../js/giro.js';
const D=+process.argv[2],L=[];for(let i=0;i<=Math.ceil(D*1000);i++)L.push(+fi(i/1000).toFixed(4));console.log(JSON.stringify({B,C,fi:L}));
