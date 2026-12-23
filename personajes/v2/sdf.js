/* Formas "de plastilina" (campos de distancia): se suman y restan con bordes suaves, y de ahí sale la piel o la tela.
   Con esto se esculpen las cabezas, las manos y la ropa de los personajes de la serie. */
export const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
export const gauss=(d2,s)=>Math.exp(-d2/(s*s));
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*0.25;};
export const smax=(a,b,k)=>-smin(-a,-b,k);

export function elipsoide(x,y,z,cx,cy,cz,rx,ry,rz){
  const px=(x-cx)/rx,py=(y-cy)/ry,pz=(z-cz)/rz;const k0=Math.sqrt(px*px+py*py+pz*pz);
  if(k0<1e-6)return -Math.min(rx,ry,rz);
  const qx=px/rx,qy=py/ry,qz=pz/rz;return k0*(k0-1)/Math.sqrt(qx*qx+qy*qy+qz*qz);}
export const esfera=(x,y,z,cx,cy,cz,r)=>Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy)+(z-cz)*(z-cz))-r;
/* cápsula con un radio distinto en cada punta */
export function capsula(x,y,z,ax,ay,az,bx,by,bz,ra,rb=ra){
  const ux=bx-ax,uy=by-ay,uz=bz-az,px=x-ax,py=y-ay,pz=z-az;const h=cl((px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz));
  const dx=px-ux*h,dy=py-uy*h,dz=pz-uz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*h);}
export function caja(x,y,z,cx,cy,cz,hx,hy,hz,r){
  const qx=Math.abs(x-cx)-hx+r,qy=Math.abs(y-cy)-hy+r,qz=Math.abs(z-cz)-hz+r;
  const ox=Math.max(qx,0),oy=Math.max(qy,0),oz=Math.max(qz,0);
  return Math.sqrt(ox*ox+oy*oy+oz*oz)+Math.min(Math.max(qx,qy,qz),0)-r;}
export function toro(x,y,z,cx,cy,cz,R,r){const px=x-cx,py=y-cy,pz=z-cz;const q=Math.sqrt(px*px+py*py)-R;return Math.sqrt(q*q+pz*pz)-r;}// eje en z

const E=0.0006;
/* hacia dónde mira la superficie en un punto */
export function grad(f,x,y,z,o=[0,0,0]){
  const gx=f(x+E,y,z)-f(x-E,y,z),gy=f(x,y+E,z)-f(x,y-E,z),gz=f(x,y,z+E)-f(x,y,z-E);
  const l=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;o[0]=gx/l;o[1]=gy/l;o[2]=gz/l;return o;}
/* lleva un punto a la superficie más cercana */
export function pegar(f,p,it=6){const g=[0,0,0];for(let i=0;i<it;i++){const d=f(p[0],p[1],p[2]);if(Math.abs(d)<1e-5)break;grad(f,p[0],p[1],p[2],g);p[0]-=g[0]*d*0.95;p[1]-=g[1]*d*0.95;p[2]-=g[2]*d*0.95;}return p;}
/* primer choque viniendo de afuera por un rayo: devuelve la distancia */
export function rayo(f,ox,oy,oz,dx,dy,dz,max=2){let t=0;for(let i=0;i<220&&t<max;i++){const d=f(ox+dx*t,oy+dy*t,oz+dz*t);if(d<2e-5)return t;t+=Math.max(d*0.62,2e-5);}return -1;}
/* qué tan encerrado está un punto (0 = rincón oscuro, 1 = al aire libre) */
export function oclusion(f,p,n,alcance=0.07,fuerza=1.25){let s=0,w=1,t=0;for(let i=1;i<=6;i++){const h=alcance*i/6;s+=w*Math.max(0,h-Math.max(f(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h),0))/h;t+=w;w*=0.78;}return cl(1-fuerza*s/t);}

/* ---------- de la forma a una malla (surface nets) ---------- */
export function malla(f,min,max,paso,relaja=0){
  const nx=Math.ceil((max[0]-min[0])/paso)+1,ny=Math.ceil((max[1]-min[1])/paso)+1,nz=Math.ceil((max[2]-min[2])/paso)+1;
  const v=new Float32Array(nx*ny*nz);let q=0;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[q++]=f(min[0]+i*paso,min[1]+j*paso,min[2]+k*paso);
  const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];const sx=1,sy=nx,sz=nx*ny;
  const esq=[0,sx,sy,sx+sy,sz,sx+sz,sy+sz,sx+sy+sz],C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
  const ar=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const b=i+j*sy+k*sz;let m=0;for(let c=0;c<8;c++)if(v[b+esq[c]]<0)m|=1<<c;if(m===0||m===255)continue;
    let X=0,Y=0,Zz=0,n=0;for(const [a,c] of ar){const va=v[b+esq[a]],vc=v[b+esq[c]];if((va<0)===(vc<0))continue;const t=va/(va-vc);X+=lerp(C[a][0],C[c][0],t);Y+=lerp(C[a][1],C[c][1],t);Zz+=lerp(C[a][2],C[c][2],t);n++;}
    id[b]=pos.length/3;const p0=[min[0]+(i+X/n)*paso,min[1]+(j+Y/n)*paso,min[2]+(k+Zz/n)*paso];let p=pegar(f,[...p0],3);if(Math.hypot(p[0]-p0[0],p[1]-p0[1],p[2]-p0[2])>2.5*paso)p=p0;/* en una orilla muy brusca el punto puede salir volando: mejor se queda */pos.push(p[0],p[1],p[2]);}
  const quad=(a,b,c,d,inv)=>{if(a<0||b<0||c<0||d<0)return;if(inv)idx.push(a,b,c,a,c,d);else idx.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const b=i+j*sy+k*sz,s=v[b]<0;
    if(s!==(v[b+sx]<0))quad(id[b-sy-sz],id[b-sz],id[b],id[b-sy],s);
    if(s!==(v[b+sy]<0))quad(id[b-sx-sz],id[b-sx],id[b],id[b-sz],s);
    if(s!==(v[b+sz]<0))quad(id[b-sx-sy],id[b-sy],id[b],id[b-sx],s);}
  const N=pos.length/3,nor=new Float32Array(N*3),g=[0,0,0];
  /* relajar: cada punto se va al centro de sus vecinos y se vuelve a pegar a la forma; así no quedan triángulos finitos */
  for(let v_=0;v_<relaja;v_++){const s=new Float64Array(N*3),c=new Uint16Array(N);for(let t=0;t<idx.length;t+=3)for(let e=0;e<3;e++){const a=idx[t+e],b=idx[t+(e+1)%3];s[a*3]+=pos[b*3];s[a*3+1]+=pos[b*3+1];s[a*3+2]+=pos[b*3+2];c[a]++;s[b*3]+=pos[a*3];s[b*3+1]+=pos[a*3+1];s[b*3+2]+=pos[a*3+2];c[b]++;}
    for(let i=0;i<N;i++){if(!c[i])continue;const p=pegar(f,[lerp(pos[i*3],s[i*3]/c[i],0.6),lerp(pos[i*3+1],s[i*3+1]/c[i],0.6),lerp(pos[i*3+2],s[i*3+2]/c[i],0.6)],2);pos[i*3]=p[0];pos[i*3+1]=p[1];pos[i*3+2]=p[2];}}
  for(let i=0;i<N;i++){grad(f,pos[i*3],pos[i*3+1],pos[i*3+2],g);nor.set(g,i*3);}
  return {pos:new Float32Array(pos),nor,idx:new Uint32Array(idx)};}

/* ruido suave repetible */
const H=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
export function ruido(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const L=lerp;return L(L(L(H(i,j,k),H(i+1,j,k),u),L(H(i,j+1,k),H(i+1,j+1,k),u),v),L(L(H(i,j,k+1),H(i+1,j,k+1),u),L(H(i,j+1,k+1),H(i+1,j+1,k+1),u),v),w)*2-1;}
export const azar=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};

/* quita los triángulos que quedan escondidos adentro de otra forma (nadie los ve y estorban cuando la cámara entra a la boca) */
export function podar(m,f,hondo=0.004){const n=m.pos.length/3,d=new Uint8Array(n),I=[];for(let i=0;i<n;i++)d[i]=f(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2])<-hondo?1:0;for(let t=0;t<m.idx.length;t+=3)if(!(d[m.idx[t]]&&d[m.idx[t+1]]&&d[m.idx[t+2]]))I.push(m.idx[t],m.idx[t+1],m.idx[t+2]);
  const mapa=new Int32Array(n).fill(-1),P=[],N=[];let k=0;for(let q=0;q<I.length;q++){const i=I[q];if(mapa[i]<0){mapa[i]=k++;P.push(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]);N.push(m.nor[i*3],m.nor[i*3+1],m.nor[i*3+2]);}I[q]=mapa[i];}return {pos:new Float32Array(P),nor:new Float32Array(N),idx:new Uint32Array(I)};}
