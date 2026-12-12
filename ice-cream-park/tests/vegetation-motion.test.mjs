import test from 'node:test';
import assert from 'node:assert/strict';
import {VEGETATION_FINISH,vegetationPose,finishVegetation,animateVegetation} from '../vegetation-motion.mjs';
test('decorative wind is bounded, asynchronous and respects reduced motion',()=>{
 for(const [type,spec] of Object.entries(VEGETATION_FINISH)){
  for(let i=0;i<500;i++){const q=vegetationPose(type,i*.1,7);assert.ok(Math.abs(q.x)<=spec.amplitude+1e-9);assert.ok(Math.abs(q.z)<=spec.amplitude*.65+1e-9);}
  assert.notDeepEqual(vegetationPose(type,1,1),vegetationPose(type,1,2));
  assert.deepEqual(vegetationPose(type,1,1,true),{x:0,z:0});
 }
 const group={rotation:{x:0,y:1.57,z:0},position:{x:3,y:0,z:4}};animateVegetation(group,'tree',4,2,false);assert.equal(group.rotation.y,1.57);assert.deepEqual(group.position,{x:3,y:0,z:4});
});
test('matte finish keeps authored colors, maps and non-vegetation materials intact',()=>{
 const color={},map={},m={isMeshStandardMaterial:true,color,map,roughness:.87,metalness:.04};finishVegetation(m,'tree');assert.equal(m.color,color);assert.equal(m.map,map);assert.equal(m.roughness,.94);assert.equal(m.metalness,0);
 const original={...m,roughness:.7};finishVegetation(original,'statue');assert.equal(original.roughness,.7);
 const authored={...m,roughnessMap:{},metalnessMap:{},roughness:.4,metalness:.2};finishVegetation(authored,'tree');assert.equal(authored.roughness,.4);assert.equal(authored.metalness,.2);
});