/* luz de estudio para metal: cajas de luz grandes que se reflejan */
import * as THREE from 'three';
export function estudio(r,{fondo=0x6d7780,claro=1}={}){const s=new THREE.Scene();const B=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide});
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(fondo)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a;varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(a*.35,a*1.9,smoothstep(.1,.95,h)),1.);}'})));
  const caja=(w,h,p,c,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),B(c,k*claro));m.position.set(...p);m.lookAt(0,0,0);s.add(m);};
  caja(9,3.6,[0,9,1.5],0xffffff,4.2);caja(3.4,8,[-9,3,4],0xfff1dd,4.4);caja(2.8,8,[9.5,2.5,3],0xdcecff,4);caja(6,1.2,[0,2,-10],0xffffff,3.4);caja(1.2,9,[-6,2,-8],0xbfd8ff,3.4);caja(1.2,9,[6.5,2,-8],0xffe2bf,3.4);caja(12,5,[0,-8,4],0xffe6cc,1.1);caja(7,2.4,[-1.5,5.4,9],0xffffff,2.6);caja(1.6,5,[4.4,-.5,9],0xffffff,1.9);caja(1.6,5,[-4.6,-1.5,9],0xffffff,1.5);
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.012,.1,60).texture;p.dispose();return t;}
