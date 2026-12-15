import test from 'node:test';import assert from 'node:assert/strict';
import {newExpedition,settleBattle,chooseReward,routeOptions,enterNode,campOptions,chooseCamp,rewardOptions,expeditionCheckpoint,validExpedition} from '../hex-expedition.mjs';
import {newProfile,recordExpedition,validProfile} from '../hex-profile.mjs';
import {MODIFIERS} from '../hex-combat.mjs';
test('E4F final Stone reward affects permanent collection and completed build without rewriting combat history',()=>{
 for(const length of [12,24,36]){
  const run=newExpedition(17,null,length);
  for(let stage=0;stage<length;stage++){
   run.battle.outcome='victory';assert.ok(settleBattle(run));
   if(stage===length-1)break;
   assert.ok(chooseReward(run,'skip'));
   if(campOptions(run).length)assert.ok(chooseCamp(run,'leave'));
   assert.ok(enterNode(run,routeOptions(run)[0]));
  }
  const stone=rewardOptions(run).find(id=>MODIFIERS[id]&&!run.modifiers.includes(id));assert.ok(stone);
  const before=expeditionCheckpoint(run),claim=structuredClone(before),skip=structuredClone(before),p=newProfile(),q=newProfile();
  recordExpedition(p,claim);recordExpedition(q,skip);
  assert.ok(chooseReward(claim,stone));assert.ok(chooseReward(skip,'skip'));
  assert.ok(recordExpedition(p,claim));assert.ok(recordExpedition(q,skip));
  assert.equal(claim.status,'victory');assert.equal(skip.status,'victory');
  assert.deepEqual(claim.history,skip.history);assert.deepEqual(p.encounters,q.encounters);
  assert.ok(p.discovered.includes(stone));assert.ok(!q.discovered.includes(stone));
  assert.ok(p.buildHistory[0].modifiers.includes(stone));assert.ok(!q.buildHistory[0].modifiers.includes(stone));
  assert.equal(p.completed,1);assert.equal(q.completed,1);assert.equal(recordExpedition(p,claim),false);
  assert.ok(validProfile(p)&&validProfile(q)&&validExpedition(claim)&&validExpedition(skip));
 }
});
