import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,settleBattle,rewardOptions,rewardPreview,chooseReward} from '../hex-expedition.mjs';
import {MODIFIERS} from '../hex-combat.mjs';
import {rewardCardData} from '../hex-reward-presentation.mjs';
test('reward cards describe exactly the legal offers without mutating the run',()=>{
 for(const length of [12,24,36])for(const seed of [1,7,42]){
  const run=newExpedition(seed,null,length);assert.equal(rewardCardData(run,'skip'),null);
  run.battle.outcome='victory';settleBattle(run);
  const before=JSON.stringify(run);
  for(const id of rewardOptions(run)){
   const card=rewardCardData(run,id);assert.equal(card.id,id);assert.deepEqual(card.hp,rewardPreview(run,id));
   if(MODIFIERS[id]){assert.equal(card.name,MODIFIERS[id].name);assert.equal(card.description,MODIFIERS[id].description);assert.ok(card.hero);assert.ok(Array.isArray(card.changes));assert.ok(Array.isArray(card.sets));}
   const copy=structuredClone(run);assert.ok(chooseReward(copy,id));assert.deepEqual(copy.hp,card.hp);
  }
  assert.equal(JSON.stringify(run),before);assert.equal(rewardCardData(run,'not-real'),null);
 }
});
