/* El foco que cuelga del techo (apagado: se fue la luz) y se mece con el mismo viento que todo lo demás. */
import * as THREE from 'three';
import {mece} from './tormenta.js';
export function crearFoco({largo=.40}={}){const g=new THREE.Group(),pe=new THREE.Group();g.add(pe);const V=(r,y)=>new THREE.Vector2(r,y);
  const ne=new THREE.MeshStandardMaterial({color:0x14110f,roughness:.55}),la=new THREE.MeshStandardMaterial({color:0xb8863c,metalness:1,roughness:.35});
  const N=14,geo=new THREE.CylinderGeometry(.0042,.0042,1,8,N,true),cu=new THREE.Mesh(geo,ne),b0=geo.attributes.position.array.slice();cu.frustumCulled=false;g.add(cu);
  const pz=(P,m)=>{const q=new THREE.Mesh(new THREE.LatheGeometry(P,36),m);q.castShadow=q.receiveShadow=true;pe.add(q);return q;};
  pz([V(.004,.030),V(.012,.028),V(.020,.012),V(.0225,-.006),V(.0225,-.030),V(.020,-.034),V(.016,-.034)],ne);pz([V(.0150,-.030),V(.0165,-.038),V(.0150,-.046),V(.0160,-.052),V(.0135,-.058)],la);
  /* vidrio: casi transparente, con reflejos */const P=[];for(let i=0;i<=26;i++){const u=i/26;P.push(V(u<.30?.0145+.0165*Math.pow(u/.30,1.6)*1.2:.0345*Math.sqrt(Math.max(0,1-Math.pow((u-.56)/.44,2)))+(u<.56?0:0),-.056-.098*u));}const vi=pz(P,new THREE.MeshPhysicalMaterial({color:0x8fa3b5,roughness:.05,transparent:true,opacity:.20,specularIntensity:1,clearcoat:1,clearcoatRoughness:.03,side:THREE.DoubleSide,depthWrite:false}));vi.castShadow=false;
  const hi=new THREE.Mesh(new THREE.TorusKnotGeometry(.0085,.0009,80,6,2,7),la);hi.position.y=-.112;pe.add(hi);const ta=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.006,.050,10),new THREE.MeshPhysicalMaterial({color:0x9fb0bd,roughness:.1,transparent:true,opacity:.35}));ta.position.y=-.080;pe.add(ta);
  cu.castShadow=true;return {g,mueve(t){/* péndulo: se dobla más abajo que arriba */const a=.085*(mece(t,.1,.78,.045)-.6),b=.055*(mece(t+.4,.1,.70,.05)-.6),p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=b0[i*3+1],u=.5-y;p.setXYZ(i,b0[i*3]+Math.sin(a)*largo*u*(.72+.28*u),-largo*u,b0[i*3+2]+Math.sin(b)*largo*u*(.72+.28*u));}p.needsUpdate=true;geo.computeVertexNormals();
      pe.position.set(Math.sin(a)*largo,-largo-.024,Math.sin(b)*largo);pe.rotation.set(-b*1.25,0,a*1.25);}};}
