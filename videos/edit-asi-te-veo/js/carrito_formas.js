/* El carrito blanco del 80: cupé cuadrado de carreras, diseño propio y sin marca. x = ancho, y = alto, z = adelante. Mide 2.1 de largo. */
import {cl,lerp,ss,smin,smax,elipsoide,caja,capsula} from '../../../personajes/v2/sdf.js';
import {poli} from '../../edit-chepe-y-lupe/js/carro_formas.js';
export const RU={r:0.182,y:0.182,del:0.620,tras:-0.600,xd:0.392,xt:0.400};
const T=(P)=>(z)=>{if(z<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(z<=P[i][0]){const k=(z-P[i-1][0])/(P[i][0]-P[i-1][0]);return lerp(P[i-1][1],P[i][1],k*k*(3-2*k));}return P[P.length-1][1];};
const PC=[[0.940,0.112],[0.985,0.200],[1.030,0.372],[0.985,0.398],[0.320,0.456],[-0.620,0.472],[-0.965,0.466],[-1.000,0.430],[-0.970,0.250],[-0.985,0.150],[-0.930,0.106]];
const PG=[[0.345,0.430],[0.055,0.650],[-0.030,0.674],[-0.440,0.670],[-0.500,0.656],[-0.815,0.462],[-0.815,0.390],[0.345,0.390]];
const AN=T([[-1.02,0.368],[-0.90,0.392],[-0.50,0.398],[0.00,0.396],[0.60,0.398],[0.90,0.388],[1.04,0.360]]);
const rd=(y,z)=>Math.hypot(z-RU.del,y-RU.y),rt=(y,z)=>Math.hypot(z-RU.tras,y-RU.y);
function lam(x,y,z){const a=Math.abs(x);let w=AN(z)-0.030*ss(0.36,0.47,y)-0.014*ss(0.20,0.10,y);w-=0.010*Math.exp(-(((y-0.335)/0.010)**2));let d=smax((a-w)*0.96,poli(z,y,PC)-0.010,0.034);
  const sal=(r,g)=>{const q=Math.max(r-0.250,a-g);return smax(q,0.108-y,0.010)-0.012;};d=smin(d,sal(rd(y,z),0.440),0.030);return smin(d,sal(rt(y,z),0.452),0.030);}
export function casco(x,y,z){const a=Math.abs(x);let d=lam(x,y,z);
  let b=caja(x,y,z,0,0.150,0.985,0.398,0.052,0.072,0.022);b=smin(b,caja(x,y,z,0,0.092,1.010,0.408,0.010,0.082,0.007),0.018);d=smin(d,b,0.014);d=smin(d,caja(x,y,z,0,0.205,-0.985,0.376,0.048,0.038,0.018),0.014);
  d=smax(d,-caja(x,y+(z-1.02)*0.0,z,0,0.312,1.040,0.330,0.036,0.052,0.010),0.006);d=smax(d,-caja(x,y,z,0,0.140,1.075,0.235,0.022,0.050,0.010),0.006);d=smax(d,-caja(x,y,z,0,0.365,-1.020,0.330,0.034,0.040,0.010),0.006);
  /* filos del capó */if(y>0.36&&z>0.30)d-=0.0055*Math.exp(-(((a-lerp(0.150,0.215,ss(1.0,0.32,z)))/0.013)**2))*ss(0.34,0.42,z)*ss(1.0,0.92,z);
  const r=Math.min(rd(y,z),rt(y,z));return smax(d,-Math.max(r-0.205,0.225-a,a<0.33?lam(x,y,z)+0.015:-1),0.007);}
const gw=(y,z)=>lerp(0.358,0.268,cl((y-0.44)/0.23))*(1-0.06*ss(-0.2,-0.8,z));const cab=(x,y,z,o)=>smax((Math.abs(x)-gw(y,z)-o)*0.92,poli(z,y,PG)-0.008-o,0.030);
export const vidrio=(x,y,z)=>Math.max(cab(x,y,z,-0.007),0.40-y);
const VL=[[0.232,0.478],[0.040,0.622],[-0.030,0.640],[-0.430,0.637],[-0.655,0.484]];
export function techo(x,y,z){const a=Math.abs(x);let d=cab(x,y,z,0);const lado=Math.max(poli(z,y,VL)-0.003,0.16-a,0.016-Math.abs(z+0.215-(y-0.55)*0.10));d=smax(d,-lado,0.006);const t=cl((y-0.44)/0.23),wp=lerp(0.312,0.238,t);d=smax(d,-Math.max(a-wp,0.474-y,y-0.640,0.05-z),0.007);const wr=lerp(0.300,0.228,t);d=smax(d,-Math.max(a-wr,0.500-y,y-0.640,z+0.49),0.007);d=Math.max(d,-(cab(x,y,z,0)+0.020));return Math.max(d,0.41-y);}
export function aleron(x,y,z){const a=Math.abs(x);let d=caja(x,y-0.10*(-(z+0.985)),z,0,0.572,-1.000,0.376,0.0095,0.078,0.007);d=smin(d,caja(a,y,z,0.352,0.520,-0.955,0.0105,0.060,0.075,0.007),0.012);return smin(d,caja(x,y,z,0,0.477,-0.900,0.345,0.012,0.070,0.008),0.012);}
export function negro(x,y,z){const a=Math.abs(x);let d=caja(x,y,z,0,0.312,1.000,0.330,0.036,0.012,0.008);d=Math.min(d,caja(x,y,z,0,0.140,1.030,0.235,0.022,0.010,0.006));d=Math.min(d,caja(x,y,z,0,0.365,-0.992,0.330,0.034,0.010,0.006));d=Math.min(d,caja(a,y,z,0.405,0.112,0.010,0.020,0.012,0.370,0.006));d=Math.min(d,caja(x,y,z,0,0.100,0,0.36,0.010,0.92,0.008));for(let i=0;i<4;i++)d=Math.min(d,caja(x,y,z,0,0.292+i*0.0135,1.016,0.085,0.0024,0.010,0.002));return d;}
export const espejo=(x,y,z)=>{const a=Math.abs(x);let d=caja(a,y,z,0.408,0.505,0.225,0.036,0.022,0.018,0.012);return smin(d,capsula(a,y,z,0.350,0.482,0.215,0.390,0.500,0.222,0.008,0.008),0.010);};
export const faro=(x,y,z)=>{const a=Math.abs(x);let d=9;for(const c of [0.150,0.262]){const r=Math.hypot(a-c,y-0.312);d=Math.min(d,Math.max(r-0.0285,Math.abs(z-1.012)-0.012)-0.002);}return d;};
export const cala=(x,y,z)=>{const a=Math.abs(x);return caja(a,y,z,0.245,0.365,-1.004,0.070,0.022,0.006,0.005);};
export function rin(x,y,z){const r=Math.hypot(y,z),n=12,p=Math.PI*2/n;let an=Math.atan2(z,y);an-=Math.round(an/p)*p;const u=r*Math.cos(an),v=Math.abs(r*Math.sin(an));let d=Math.max(v-lerp(0.0055,0.0085,cl(r/0.12)),Math.abs(x-0.012-0.020*ss(0.03,0.11,r))-0.0085,u-0.112);d=smin(d,Math.max(r-0.030,Math.abs(x-0.014)-0.014),0.008);return smin(d,Math.max(Math.abs(r-0.108)-0.006,Math.abs(x-0.020)-0.022),0.006);}
export const PIEZAS={casco:[casco,[-0.50,0.06,-1.06],[0.50,0.50,1.12],0.0068,1],techo:[techo,[-0.40,0.40,-0.86],[0.40,0.70,0.38],0.0062,1],vidrio:[vidrio,[-0.40,0.39,-0.86],[0.40,0.70,0.38],0.0100,1],aleron:[aleron,[-0.40,0.44,-1.10],[0.40,0.62,-0.80],0.0056,0],negro:[negro,[-0.45,0.07,-1.04],[0.45,0.42,1.06],0.0064,0],espejo:[espejo,[-0.47,0.45,0.17],[0.47,0.55,0.27],0.0046,0],faro:[faro,[-0.32,0.26,0.98],[0.32,0.37,1.04],0.0032,0],cala:[cala,[-0.34,0.33,-1.02],[0.34,0.40,-0.98],0.0034,0],rin:[rin,[-0.03,-0.125,-0.125],[0.055,0.125,0.125],0.0030,0]};
