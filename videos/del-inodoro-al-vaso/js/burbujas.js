/* Lo chiquito que anda adentro del agua, por miles: burbujas de aire y motitas de mugre o arena.
   Todo sale del tiempo t: cada una tiene su semilla y su camino. Se dibujan con las cosas sólidas para que el agua las tape según la distancia. */
import * as THREE from 'three';
import {ENV} from './agua.js';
import {azar} from '../../../personajes/v2/sdf.js';
const cuadrito=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g;};
const atr=(g,k,a,n)=>g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(a),n));
const CARA=`/* base que mira a la cámara */
  vec3 F=normalize(cameraPosition-c),R=normalize(cross(vec3(0.,1.,0.),F)),A=cross(F,R);`;

/* ---------- burbujas ----------
   o.salen: [[x,z,ancho,fondo,cuántas,peso]…] de dónde salen (en el piso); min y max de la pecera, nivel del agua; radio: [chica, grande] en metros */
export function crearBurbujas(U,o){const g=cuadrito(),n=o.n??1200,P=[],Q=[],pes=o.salen.map(s=>s[4]??1),tot=pes.reduce((a,b)=>a+b,0);
  for(let i=0;i<n;i++){let k=azar(i*3.1+o.semilla)*tot,j=0;while(k>pes[j]&&j<pes.length-1)k-=pes[j++];const s=o.salen[j],e=azar(i*7.7+2.3+o.semilla),r=o.radio[0]+(o.radio[1]-o.radio[0])*e*e*e;P.push(s[0]+(azar(i*5.3+.7)-.5)*s[2],s[1]+(azar(i*9.1+.2)-.5)*s[3],azar(i*2.7+4.4),r);Q.push(azar(i*4.9+1.1),azar(i*6.3+8.8),s[5]??0,0);}
  atr(g,'aP',P,4);atr(g,'aQ',Q,4);g.instanceCount=n;
  const u={uT:U.uT,uSol:U.uSol,uPiso:{value:o.min[1]},uNiv:{value:o.nivel},uX:{value:new THREE.Vector4(o.min[0],o.max[0],o.min[2],o.max[2])},uAbre:{value:o.abre??.12},uVel:{value:o.vel??1},uCuan:{value:1},uLu:{value:o.luz??1},uDesde:{value:-99}};
  const m=new THREE.ShaderMaterial({uniforms:u,alphaToCoverage:true,
    vertexShader:`attribute vec4 aP,aQ;uniform float uT,uPiso,uNiv,uAbre,uVel,uCuan,uDesde;uniform vec4 uX;varying vec2 vU;varying vec3 vR,vA,vF,vW;varying float vG;
      void main(){float H=uNiv-uPiso,r=aP.w,ve=uVel*(.16+sqrt(r)*2.6),y0=aQ.z,h=H-y0,q=uT*ve/h+aP.z,y=fract(q)*h,k=y/h,vu=floor(q);float an=6.2832*fract(aQ.x+vu*.371);
        /* las que apenas nacen son más chicas, y arriba crecen y se abren */
        r*=mix(.75,1.12,k)*step(aQ.y,uCuan)*smoothstep(0.,.02,y)*step(uDesde,uT-y/ve);
        vec3 c=vec3(aP.x+cos(an)*uAbre*pow(k,.75)*aQ.y+.010*sin(uT*7.+aQ.x*40.+y*18.)*min(1.,k*5.),uPiso+y0+y-r,aP.y+sin(an)*uAbre*pow(k,.75)*aQ.y+.008*cos(uT*6.3+aQ.y*37.+y*15.)*min(1.,k*5.));c.x=clamp(c.x,uX.x+r,uX.y-r);c.z=clamp(c.z,uX.z+r,uX.w-r);
        ${CARA}vU=position.xy;vR=R;vA=A;vF=F;vec2 ap=vec2(1.+.18*smoothstep(.002,.006,r)*(.6+.4*sin(uT*21.+aQ.x*50.)),0.);ap.y=1./ap.x;vW=c+(R*position.x*ap.x+A*position.y*ap.y)*r*1.06;vG=r;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:`varying vec2 vU;varying vec3 vR,vA,vF,vW;varying float vG;uniform vec3 uSol;uniform float uLu;${ENV}
      void main(){vec2 p=vU*1.06;float r2=dot(p,p);float aa=fwidth(r2);if(r2>1.+aa)discard;float z=sqrt(max(1.-r2,0.)),r=sqrt(r2);vec3 n=normalize(vR*p.x+vA*p.y+vF*z),d=normalize(vW-cameraPosition),e=reflect(d,n);
        /* de lado la burbuja es un espejo (por eso se ve el aro), y en el centro deja pasar la luz */
        float es=smoothstep(.46,.88,r),br=pow(max(dot(e,-uSol),0.),60.)*9.+pow(max(dot(refract(d,-n,1.2),-uSol),0.),18.)*1.2;vec3 c=(vec3(.78,.86,.90)+env(e)*.62)*mix(.62,1.05,es)*(.80+.34*p.y)+vec3(1.,.96,.88)*br;c*=mix(1.,.62,smoothstep(.93,1.,r));
        gl_FragColor=vec4(c*uLu,clamp(mix(.10,.92,es)+br,0.,1.)*smoothstep(1.+aa,1.-aa,r2));}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.userData.u=u;return me;}

/* ---------- motitas ----------
   o.colores: lista de colores; tam: [chica, grande]; cae: metros por segundo hacia abajo (negativo = sube); corre: velocidad hacia la derecha; n cuántas */
export function crearMotas(U,o){const g=cuadrito(),n=o.n??900,P=[],Q=[],K=[],col=o.colores.map(c=>new THREE.Color(c));for(let i=0;i<n;i++){const s=i+(o.semilla??0)*97,e=azar(s*7.7+2.3),c=col[Math.floor(azar(s*1.9+3.3)*col.length)],l=.75+.5*azar(s*8.3);P.push(azar(s*3.1+.4),azar(s*5.3+.7),azar(s*9.1+.2),o.tam[0]+(o.tam[1]-o.tam[0])*e*e*e);Q.push(azar(s*4.9+1.1),azar(s*6.3+8.8),azar(s*2.2+5.5),azar(s*3.7+6.1));K.push(c.r*l,c.g*l,c.b*l);}
  atr(g,'aP',P,4);atr(g,'aQ',Q,4);atr(g,'aK',K,3);g.instanceCount=n;
  const u={uT:U.uT,uSol:U.uSol,uMi:{value:new THREE.Vector3(...o.min)},uMa:{value:new THREE.Vector3(o.max[0],o.nivel,o.max[2])},uCae:{value:o.cae??0},uCorre:{value:o.corre??0},uCuan:{value:1},uX:{value:new THREE.Vector2(...(o.franja??[-99,99]))},uLar:{value:o.largo??1}};
  const m=new THREE.ShaderMaterial({uniforms:u,alphaToCoverage:true,
    vertexShader:`attribute vec4 aP,aQ;attribute vec3 aK;uniform float uT,uCae,uCorre,uCuan,uLar;uniform vec3 uMi,uMa;uniform vec2 uX;varying vec2 vU;varying vec3 vK;varying float vS,vG;
      void main(){vec3 D=uMa-uMi;vec3 q=aP.xyz;float v=.5+aQ.w;q.y=fract(q.y-uCae*v*uT/D.y);q.x=fract(q.x+uCorre*v*uT/D.x);vec3 c=uMi+D*(q*.97+.015);
        /* se mecen con el agua */
        c.x+=.016*sin(uT*(.5+aQ.x)+aQ.y*20.);c.y+=.010*sin(uT*(.6+aQ.y)+aQ.x*20.);c.z+=.012*cos(uT*(.4+aQ.z)+aQ.w*20.);c=clamp(c,uMi+.004,uMa-vec3(.004,.006,.004));
        float r=aP.w*step(aQ.z,uCuan)*smoothstep(uX.x-.03,uX.x+.03,c.x)*smoothstep(uX.y+.03,uX.y-.03,c.x);${CARA}float a=6.2832*aQ.x+uT*(aQ.y-.5)*1.6,gi=.35+.65*abs(cos(uT*(.3+aQ.w)+aQ.z*9.));vec2 p=position.xy*vec2(uLar,gi);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;vU=position.xy;vK=aK;vS=aQ.x*40.;vG=gi;gl_Position=projectionMatrix*viewMatrix*vec4(c+(R*p.x+A*p.y)*r,1.);}`,
    fragmentShader:`varying vec2 vU;varying vec3 vK;varying float vS,vG;void main(){float a=atan(vU.y,vU.x),b=.78+.13*sin(a*3.+vS)+.09*sin(a*5.-vS*1.7),r=length(vU)/b,aa=fwidth(r);if(r>1.+aa)discard;float lu=.55+.50*clamp(vU.y*.6-vU.x*.35+.5,0.,1.)+.25*vG*smoothstep(.6,0.,r);gl_FragColor=vec4(vK*lu,smoothstep(1.+aa,1.-aa,r));}`});
  const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.userData.u=u;return me;}
