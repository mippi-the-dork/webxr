import test from 'node:test';
import assert from 'node:assert/strict';
import {GATE_FINISH,gateFinishRole,applyGateFinish} from '../gate-finish.mjs';
test('gate roles are semantic rather than color dependent',()=>{
 assert.equal(gateFinishRole('Arch'),'structure');assert.equal(gateFinishRole('Flag'),'cloth');
 assert.equal(gateFinishRole('Mesh','PathAccent'),'accent');assert.equal(gateFinishRole('Path_Accent'),'accent');
 assert.equal(gateFinishRole('Other'),null);
});
test('gate finishes retain route color, maps, and explicit authored material response',()=>{
 for(const [role,spec] of Object.entries(GATE_FINISH)){
  const color={},map={},m={isMeshStandardMaterial:true,color,map,roughness:.5,metalness:.2};applyGateFinish(m,role);
  assert.equal(m.color,color);assert.equal(m.map,map);assert.equal(m.roughness,spec.roughness);assert.equal(m.metalness,spec.metalness);
  const authored={...m,roughnessMap:{},metalnessMap:{},roughness:.4,metalness:.1};applyGateFinish(authored,role);assert.equal(authored.roughness,.4);assert.equal(authored.metalness,.1);
 }
});