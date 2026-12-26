// node ver.mjs <salida.jpg> <columnas> <w> <h> <escena> '<json de fotos>'
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const req=createRequire('/opt/node22/lib/node_modules/');let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch{({chromium}=req('playwright'));}
const [sal,cols,w,h,esc,js]=process.argv.slice(2);const fotos=JSON.parse(js);const mio=path.resolve(new URL('..',import.meta.url).pathname),raiz=path.resolve(mio,'../..');
const TI={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.otf':'font/otf','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(raiz,u);if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TI[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const n=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-sandbox']});
const p=await n.newPage({viewport:{width:300,height:300}});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||m.text().startsWith('>'))console.log(m.text().slice(0,1200));});p.on('pageerror',e=>console.log('pageerror',e.message));
const t0=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/videos/motor-v8-por-dentro/prueba/ver.html?w=${w}&h=${h}&e=${esc}`);await p.waitForFunction('window.ready',null,{timeout:150000});const t1=Date.now();
const D=sal+'.tmp';fs.mkdirSync(D,{recursive:true});let k=0;
for(const f of fotos){const b=await p.evaluate(async o=>{try{await window.foto(o);}catch(e){return 'ERR '+(e.stack||e);}return document.getElementById('c').toDataURL('image/png');},f);if(b.startsWith('ERR')){console.log(b);break;}fs.writeFileSync(`${D}/${String(k++).padStart(3,'0')}.png`,Buffer.from(b.split(',')[1],'base64'));}
const sa=await p.evaluate(()=>window.salida||null);if(sa)for(const q in sa)fs.writeFileSync(path.join(mio,'modelo',q),Buffer.from(sa[q],'base64'));
console.log(`carga ${t1-t0} ms, ${k} fotos en ${Date.now()-t1} ms`);await n.close();s.close();
if(k){const c=Math.min(+cols,k),r=Math.ceil(k/c);execFileSync('ffmpeg',['-nostdin','-y','-loglevel','error','-framerate','1','-i',`${D}/%03d.png`,'-vf',`tile=${c}x${r}:padding=4:color=0x202020`,'-frames:v','1','-q:v','2',sal]);}
fs.rmSync(D,{recursive:true,force:true});
