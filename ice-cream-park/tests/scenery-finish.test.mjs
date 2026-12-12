import test from 'node:test';
import assert from 'node:assert/strict';
import {PROP_FINISH,sceneryFinish} from '../scenery-finish.mjs';
test('scenery finishes preserve geometry-independent color and authored maps',()=>{
 for(const [type,roughness] of Object.entries(PROP_FINISH)){
  const color={},map={},m={isMeshStandardMaterial:true,color,map,roughness:.5,metalness:.1};sceneryFinish(m,type);
  assert.equal(m.color,color);assert.equal(m.map,map);assert.equal(m.roughness,roughness);assert.equal(m.metalness,0);
  const authored={...m,roughnessMap:{},metalnessMap:{},roughness:.4,metalness:.2};sceneryFinish(authored,type);assert.equal(authored.roughness,.4);assert.equal(authored.metalness,.2);
 }
});
test('mixed baked surfaces use distinct shader variants and preserve original shader hook',()=>{
 const keys=[];for(const type of ['picnic','fountain']){
  let original=0;const m={isMeshStandardMaterial:true,vertexColors:true,onBeforeCompile(){original++;},customProgramCacheKey(){return 'base';}};
  sceneryFinish(m,type);const shader={fragmentShader:'#include <roughnessmap_fragment>'};m.onBeforeCompile(shader);assert.equal(original,1);
  assert.match(shader.fragmentShader,/roughnessmap_fragment/);assert.match(shader.fragmentShader,/roughnessFactor = mix/);assert.match(shader.fragmentShader,/defined\(USE_COLOR\)/);keys.push(m.customProgramCacheKey());
 }assert.notEqual(keys[0],keys[1]);
});