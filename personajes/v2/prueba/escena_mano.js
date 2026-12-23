import * as THREE from 'three';
import {crearMano,MANOS} from '../manos.js';
import {CARA_CHEPE,CARA_LUPE} from '../caras.js';
import {piel} from '../materiales.js';
CARA_CHEPE.piel.id='c';CARA_LUPE.piel.id='l';const A=crearMano(CARA_CHEPE.piel,piel({}),{gordo:1.12}),B=crearMano(CARA_LUPE.piel,piel({}),{gordo:0.92});
export function foto(o,S){const {s,cam}=S;if(!A.g.parent)s.add(A.g,B.g);const p=MANOS[o.p]||MANOS.relajada;A.dedos(p);B.dedos(p);A.g.position.set(-0.075,0.05,0);B.g.position.set(0.075,0.05,0);A.g.rotation.set(o.rx||0,o.ry||0,o.rz||0);B.g.rotation.set(o.rx||0,o.ry||0,o.rz||0);B.g.scale.set(-1,1,1);cam.position.set(0,0.0,0.62);cam.lookAt(0,-0.005,0);cam.updateMatrixWorld(true);S.key.position.set(-0.6,0.7,1.1);S.key.intensity=5;S.key.shadow.camera.near=0.2;S.key.shadow.normalBias=0.003;}
