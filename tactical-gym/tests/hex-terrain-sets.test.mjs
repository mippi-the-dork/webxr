import test from 'node:test';import assert from 'node:assert/strict';
import {STONE_SETS,activeStoneSets,actionSpec,practice} from '../hex-combat.mjs';
import {presetBuild} from '../hex-build-diversity.mjs';
import {buildState,validateBuild} from '../hex-build-lab.mjs';
for(const [set,actions] of [['engineering',[['r','sapperbolt'],['g','ridgeweave']]],['watershed',[['r','washout'],['g','equilibrium']]],['fieldworks',[['r','trenchshot'],['g','anchor']]]]){
 test(set+' requires all three stones and improves only advertised range',()=>{
  const config=presetBuild(set);assert.ok(validateBuild(config));const s=buildState(config);
  assert.ok(activeStoneSets(s.modifiers).includes(set));
  const base=practice();
  for(const [hero,action] of actions){
   const complete=actionSpec(s,hero,action),normal=actionSpec(base,hero,action);
   assert.equal(complete.range,normal.range+1);assert.equal(complete.cost,normal.cost);assert.equal(complete.damage,normal.damage);
   for(const missing of STONE_SETS[set].requires){const partial=structuredClone(s);partial.modifiers=partial.modifiers.filter(m=>m!==missing);assert.ok(!activeStoneSets(partial.modifiers).includes(set));assert.equal(actionSpec(partial,hero,action).range,normal.range);}
  }
 });
}
