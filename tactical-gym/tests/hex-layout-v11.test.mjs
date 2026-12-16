import test from 'node:test';import assert from 'node:assert/strict';
import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
import {SPATIAL_LAYOUTS_V11} from '../hex-layout-v11.mjs';
import {tunedCompactCandidate,irregularCandidate} from '../hex-spatial-candidates.mjs';
import {validState,checkpoint} from '../hex-combat.mjs';
import {spatialProfile} from '../hex-spatial-audit.mjs';
test('M07 version 11 matches selected candidates and leaves all other encounters unchanged',()=>{
 const expected={stonealley:tunedCompactCandidate('alley'),refuge:tunedCompactCandidate('refuge'),brokenwell:irregularCandidate('well'),threepaths:irregularCandidate('paths')};
 assert.deepEqual(Object.keys(SPATIAL_LAYOUTS_V11).sort(),Object.keys(expected).sort());
 for(const id of Object.keys(ENCOUNTERS)){
  const legacy=encounterState(id,null,[],10),next=encounterState(id,null,[],11);
  assert.ok(validState(next));assert.deepEqual(encounterState(id),legacy);
  assert.deepEqual(next,expected[id]??legacy);
  assert.ok(validState(JSON.parse(JSON.stringify(checkpoint(next)))));
  if(expected[id])assert.equal(spatialProfile(next).components,1);
 }
});

import {newExpedition,routeOptions,routePreview,enterNode,settleBattle,chooseReward,campOptions,chooseCamp,validExpedition,expeditionCheckpoint,encounterEntry} from '../hex-expedition.mjs';
test('M08 version 11 route previews and saved expedition transitions preserve actual sparse battlefields',()=>{
 const observed=new Set(),conditioned=new Set();
 for(const seed of [1,17,31,53,79,101])for(const length of [24,36]){
  let r=newExpedition(seed,null,length);r.layoutVersion=11;assert.equal(r.layoutVersion,11);
  for(let i=0;i<length;i++){
   assert.ok(validExpedition(r));assert.equal(r.layoutVersion,11);
   if(Object.hasOwn(SPATIAL_LAYOUTS_V11,r.node)){
    observed.add(r.node);if(r.condition)conditioned.add(r.node);
    assert.deepEqual(r.battle.coordinates,encounterState(r.node,r.hp,r.modifiers,11).coordinates);
   }
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===length-1)break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r),legacy={...r,layoutVersion:10};
   assert.deepEqual(options,routeOptions(legacy));
   for(const id of options){
    const before=JSON.stringify(r),preview=routePreview(r,id),old=routePreview(legacy,id);
    assert.equal(JSON.stringify(r),before);assert.ok(validState(preview.battle));
    // Contextual conditions are deliberately selected against the actual versioned terrain.
    // Different layouts may have different eligible/preferred conditions.
    if(Object.hasOwn(SPATIAL_LAYOUTS_V11,id)){
     assert.notDeepEqual(preview.battle.coordinates,old.battle.coordinates);
     assert.deepEqual(preview.battle.coordinates,encounterState(id,r.hp,r.modifiers,11).coordinates);
    }else {assert.equal(preview.condition,old.condition);assert.deepEqual(preview.battle,old.battle);}
   }
   const id=options.find(id=>Object.hasOwn(SPATIAL_LAYOUTS_V11,id)&&!observed.has(id))??options[seed%options.length];
   const preview=routePreview(r,id);assert.ok(enterNode(r,id));assert.deepEqual(r.battle,preview.battle);
   assert.deepEqual(encounterEntry(r),r.battle);
   r=JSON.parse(JSON.stringify(expeditionCheckpoint(r)));assert.ok(validExpedition(r));
  }
  assert.equal(r.status,'victory');
 }
 console.log('M08_V11 '+JSON.stringify({observed:[...observed],conditioned:[...conditioned]}));
 assert.deepEqual([...observed].sort(),Object.keys(SPATIAL_LAYOUTS_V11).sort());
});

test('M08 new expeditions default to current layout version without upgrading old saves',()=>{
 for(const length of [12,24,36]){
  const r=newExpedition(17,null,length);assert.equal(r.layoutVersion,length===36?15:14);assert.ok(validExpedition(r));assert.deepEqual(r.battle,encounterEntry(r));
  for(const version of [undefined,1,10,11,12,13,14]){
   const old=structuredClone(r);if(version===undefined)delete old.layoutVersion;else old.layoutVersion=version;
   const restored=JSON.parse(JSON.stringify(expeditionCheckpoint(old)));
   assert.ok(validExpedition(restored));assert.equal(restored.layoutVersion,version);assert.deepEqual(restored.battle,old.battle);
  }
 }
});
