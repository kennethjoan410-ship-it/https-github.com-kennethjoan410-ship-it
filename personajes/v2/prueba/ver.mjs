// node personajes/v2/prueba/ver.mjs <salida.jpg> <columnas> <w> <h> '<json de fotos>'   (cada foto = objeto que recibe la escena)
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const [sal,cols,w,h,js]=process.argv.slice(2);const fotos=JSON.parse(js);const raiz=path.resolve(new URL('../../..',import.meta.url).pathname);
const TI={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.otf':'font/otf'};
const s=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TI[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const n=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-sandbox']});
const p=await n.newPage({viewport:{width:300,height:300}});let mal=0;p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||m.text().startsWith('>'))console.log(m.text().slice(0,1500));});p.on('pageerror',e=>{mal=1;console.log('pageerror',e.message);});
const t0=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/personajes/v2/prueba/index.html?w=${w}&h=${h}&e=${process.env.ESC||'escena_tierno'}${process.env.OTRO?'&otro='+process.env.OTRO:''}`);await p.waitForFunction('window.ready',null,{timeout:90000});const t1=Date.now();
const D=sal+'.tmp';fs.mkdirSync(D,{recursive:true});let k=0;
for(const f of fotos){const b=await p.evaluate(async o=>{try{await window.foto(o);}catch(e){return 'ERR '+(e.stack||e);}return document.getElementById('c').toDataURL('image/png');},f);if(b.startsWith('ERR')){console.log(b);break;}fs.writeFileSync(`${D}/${String(k++).padStart(3,'0')}.png`,Buffer.from(b.split(',')[1],'base64'));}
console.log(`carga ${t1-t0} ms, ${fotos.length} fotos en ${Date.now()-t1} ms`);await n.close();s.close();
if(k){const c=Math.min(+cols,k),r=Math.ceil(k/c);execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','1','-i',`${D}/%03d.png`,'-vf',`tile=${c}x${r}:padding=6:color=0x202020`,'-frames:v','1','-q:v','2',sal]);}
fs.rmSync(D,{recursive:true,force:true});
