/* Personaje completo: une cabeza, tronco, ropa, brazos, manos, piernas y zapatos, y lo mueve con aplicar({...}).
   Coordenadas del personaje: +z hacia donde mira, +x su izquierda, +y arriba. Las manos se escriben "hacia afuera" (x positivo = lejos del cuerpo) y la derecha es el espejo. */
import * as THREE from 'three';
import {crearCara,OTROS} from './tierno.js';
import './tavo.js';
import {FICHA,crearTronco,curvaMiembro,ik,Hoja} from './cuerpo.js';
import {ropaChepe,ropaLupe,botaChepe,tenisLupe} from './ropa.js';
import {crearMano,MANOS,mezclaMano} from './manos.js';
import {cl,lerp,ss,gauss} from './sdf.js';
import {lin} from './materiales.js';
const V3=(...a)=>new THREE.Vector3(...a),Q=()=>new THREE.Quaternion(),E=(x,y,z)=>new THREE.Euler(x,y,z,'YXZ');

/* op.cara: otra cabeza en vez de la suya (por ejemplo, la del maniquí sin cara) */
export function crearPersonaje(quien,{cara:hazCara=crearCara}={}){
  const ch=quien==='chepe',OT=OTROS[quien],F=FICHA[quien],root=new THREE.Group(),cara=hazCara(quien),T=crearTronco(F);if(hazCara===crearCara)cara.D.piel.id=quien;
  const ropa=(OT?OT.ropa:ch?ropaChepe:ropaLupe)(T,F,cara.pielLisa);root.add(...ropa.L);root.add(cara.g);
  const mano={I:crearMano(cara.D.piel,cara.pielLisa,F.mano),D:crearMano(cara.D.piel,cara.pielLisa,F.mano)};for(const l of ['I','D']){mano[l].g.matrixAutoUpdate=false;root.add(mano[l].g);}
  const zap=OT?OT.zapato:ch?botaChepe:tenisLupe,pie={I:zap(1),D:zap(-1)};root.add(pie.I,pie.D);
  const cv={brI:curvaMiembro(),brD:curvaMiembro(),piI:curvaMiembro(),piD:curvaMiembro()};
  /* cuello */
  const P=cara.D.piel,n0=V3(),n1=V3(),qn0=Q(),qn1=Q(),tq=Q(),tp=V3();const cu=new Hoja({nu:40,nv:14,cierra:true,mat:cara.pielLisa,rest:(u,v,o)=>{o[0]=Math.sin(u*6.2832)*0.07+0.2;o[1]=v*0.1+0.4;o[2]=Math.cos(u*6.2832)*0.07;},color:(u,v)=>[0,1,2].map(i=>lerp(P.piel[i],P.osc[i],0.35+0.25*ss(0.4,1,v))),ao:(u,v)=>0.42+0.45*Math.sin(Math.min(v*1.15,1)*3.1416)});root.add(cu.m);
  const S={I:V3(),D:V3()},H=V3(),W=V3(),K=V3(),po=V3(),X=V3(),Y=V3(),Z=V3(),M=new THREE.Matrix4(),qP=Q(),qC=Q(),qK=Q(),qM=Q(),a=V3();
  const LB=F.brazo[0]+F.brazo[1],sg={I:1,D:-1};const est={T,brI:cv.brI,brD:cv.brD,piI:cv.piI,piD:cv.piD,cordon:[0,0]};
  const ref=new THREE.Group();
  function aplicar(e){
    root.position.set(e.pos?.[0]||0,e.pos?.[2]||0,e.pos?.[1]||0);root.rotation.y=e.yaw||0;
    const c=e.cad||{},p=e.pecho||{},k=e.cab||{};qP.setFromEuler(E(c.incl||0,c.giro||0,c.lado||0));qC.setFromEuler(E(p.incl||0,p.giro||0,p.lado||0));
    T.postura({P:V3(c.x||0,F.y0+(c.y||0),c.z||0),qH:qP,qC,aire:e.aire||0,sienta:e.sienta||0});est.cordon=e.cordon||[0,0];est.quijada=e.cara?.boca||0;
    /* cabeza */
    qK.setFromEuler(E(k.incl||0,k.giro||0,k.lado||0));qK.premultiply(tq.identity().slerp(qC,0.55));T.local(F.cuello,n1,1);n1.y+=(k.y||0)+0.052*Math.pow(Math.max(e.cara?.boca||0,0),1.6);cara.g.position.set(...F.cabeza).applyQuaternion(qK).add(n1);cara.g.quaternion.copy(qK);
    /* piernas */
    for(const l of ['I','D']){const s=sg[l],f=e['pie'+l]||{};T.local([s*F.cadera[0],F.cadera[1],F.cadera[2]],H);W.set(s*(F.pie+(f.x||0)),F.tobillo+(f.y||0),(f.z||0));const g=s*0.16+(f.giro||0)*s;po.set(Math.sin(g)*0.5,0,1);const w0=W.clone();ik(H,W,F.pierna[0],F.pierna[1],po,K);cv['pi'+l].poner(H,K,W,0.050,po);const q=pie[l];q.position.copy(w0);q.rotation.set((f.punta||0),g,0,'YXZ');}
    /* brazos */
    for(const l of ['I','D']){const s=sg[l],m=e['mano'+l]||REPOSO,alza=ss(-0.2,0.9,m.p[1]),sh=(e.hombros?.[l==='I'?0:1]||0);
      T.local([s*(F.hombro[0]-0.012*alza),F.hombro[1]+0.030*alza+0.035*sh+(e.aire||0)*0.008,F.hombro[2]+0.012*cl(m.p[2])],S[l]);
      const R=m.ref==='cabeza'?1:0,rq=qM.copy(qC);W.set(s*m.p[0],m.p[1],m.p[2]).multiplyScalar(LB).applyQuaternion(rq).add(S[l]);
      const wk=m.cabeza;if(wk&&wk.w>0){a.set(s*wk.p[0],wk.p[1],wk.p[2]).applyQuaternion(qK).add(cara.g.position);W.lerp(a,wk.w);}
      if(m.mundo&&m.mundo.w>0){a.set(...m.mundo.p);root.updateMatrixWorld(true);root.worldToLocal(a);W.lerp(a,m.mundo.w);}
      po.set(s*(m.codo?.[0]??0.5),m.codo?.[1]??-0.8,m.codo?.[2]??-0.35).applyQuaternion(rq);ik(S[l],W,F.brazo[0],F.brazo[1],po,K);cv['br'+l].poner(S[l],K,W,F.brazo[0]*0.42,po);
      Y.set(-s*m.d[0],-m.d[1],-m.d[2]).normalize();Z.set(s*m.n[0],m.n[1],m.n[2]);if(wk&&wk.w>0){const y2=V3(-s*wk.d[0],-wk.d[1],-wk.d[2]).normalize().applyQuaternion(qK).applyQuaternion(tq.copy(rq).invert()),z2=V3(s*wk.n[0],wk.n[1],wk.n[2]).applyQuaternion(qK).applyQuaternion(tq);Y.lerp(y2,wk.w).normalize();Z.lerp(z2,wk.w);}
      Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);if(s<0)X.negate();for(const v of [X,Y,Z])v.applyQuaternion(rq);const tm=F.mano.tam;M.makeBasis(X.multiplyScalar(tm),Y.multiplyScalar(tm),Z.multiplyScalar(tm));M.setPosition(W);mano[l].g.matrix.copy(M);mano[l].dedos(m.dedos||MANOS.relajada);}
    ropa.poner(est);
    /* cuello */
    T.local([0,F.cuello[1]-0.030,F.cuello[2]],n0,1);T.marco(1,tp,qn0);const jw=e.cara?.boca||0;n1.set(0,ch?-0.150:-0.130,-0.040).applyQuaternion(qK).add(cara.g.position);const o1=V3(),rr=F.rCuello;cu.poner((u,v,o)=>{const f=u*6.283185,w=v*1.0;o1.copy(n0).lerp(n1,w);qn1.copy(qn0).slerp(qK,ss(0.1,0.9,w));const r=rr*(1.06-0.10*Math.sin(w*3.1416)+0.10*ss(0.6,1,w));const cf=Math.cos(f);o.set(Math.sin(f)*r,-w*w*(0.024+0.075*jw)*(cf>0?cf:cf*0.6)-w*w*0.03*jw,cf*r*(0.96+0.05*gauss(f*f,0.4)*gauss((w-0.45)**2,0.2))).applyQuaternion(qn1).add(o1);});
    const fa={...(e.cara||{})};if(e.cola)fa.cola=e.cola;if(e.mirar&&e.mirar.w>0){root.updateMatrixWorld(true);const m=haciaDonde(a.set(...e.mirar.p)),w=e.mirar.w,m0=fa.mira||[0,0];fa.mira=[lerp(m0[0],m[0],w),lerp(m0[1],m[1],w)];}cara.aplicar(fa);root.updateMatrixWorld(true);cara.matrices();}
  /* convierte un punto del mundo en giro de ojos respecto a la cabeza (e.mirar={p:[x,y,z],w:0..1} lo usa solo) */
  function haciaDonde(pt){const v=V3().copy(pt);cara.g.updateMatrixWorld(true);cara.g.worldToLocal(v);v.y-=cara.D.ojo.y;v.z-=cara.D.ojo.z;return [Math.atan2(v.x,Math.max(v.z,0.02)),Math.atan2(v.y,Math.hypot(v.x,v.z))];}
  return {root,cara,T,F,mano,pie,ropa,cv,aplicar,haciaDonde,quien};
}
/* brazo colgando, suelto */
export const REPOSO={p:[0.24,-0.93,0.10],codo:[0.35,-0.2,-1],d:[-0.05,-1,0.12],n:[-1,0,-0.15],dedos:MANOS.relajada};
