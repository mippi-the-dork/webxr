import * as T from 'three';
import {FOUNTAIN_DROPLETS,FOUNTAIN_RIPPLES,fountainDrop,fountainRipple} from './fountain-motion.mjs?v=1';
// Shared by the game and title; each view owns its small geometry/material set.
export function createFountainArt(){
 const dropGeo=new T.SphereGeometry(.026,7,5);
 const dropMat=new T.MeshStandardMaterial({color:0xb5dfe8,roughness:.24,metalness:0});
 const rippleGeo=new T.RingGeometry(.94,1,32).rotateX(-Math.PI/2);
 const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Quaternion(),euler=new T.Euler();
 function mount(parent,seed=0){
  const drops=new T.InstancedMesh(dropGeo,dropMat,FOUNTAIN_DROPLETS);drops.frustumCulled=false;drops.userData.sharedFountainGeometry=true;drops.raycast=()=>{};parent.add(drops);
  const ripples=Array.from({length:FOUNTAIN_RIPPLES},()=>{const material=new T.MeshBasicMaterial({color:0xc4edf0,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});material.userData.parkOwnedMaterial=true;const o=new T.Mesh(rippleGeo,material);o.position.y=.297;o.userData.sharedFountainGeometry=true;o.raycast=()=>{};parent.add(o);return o;});
  const v={drops,ripples,seed};animate(v,0);return v;
 }
 function animate(v,clock,reduced=false){
  v.drops.visible=!reduced;
  if(!reduced){for(let i=0;i<FOUNTAIN_DROPLETS;i++){const q=fountainDrop(clock,i,v.seed);position.set(q.x,q.y,q.z);scale.set(q.width,q.height,q.width);euler.set(Math.sin(q.angle)*q.tilt,0,-Math.cos(q.angle)*q.tilt);rotation.setFromEuler(euler);matrix.compose(position,rotation,scale);v.drops.setMatrixAt(i,matrix);}v.drops.instanceMatrix.needsUpdate=true;}
  v.ripples.forEach((o,i)=>{const q=fountainRipple(reduced?0:clock,i,v.seed);o.scale.set(q.radius,1,q.radius);o.material.opacity=q.alpha;});
 }
 return {mount,animate,dispose(){dropGeo.dispose();dropMat.dispose();rippleGeo.dispose();}};
}
