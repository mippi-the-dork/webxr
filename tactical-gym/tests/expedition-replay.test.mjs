import test from 'node:test';
import assert from 'node:assert/strict';
import legacy from './expedition-replay-fixture.mjs';
import current from './expedition-replay-catalog13.mjs';
import latest from './expedition-replay-catalog14.mjs';
import {newExpedition,settleBattle,rewardOptions,chooseReward,enterNode,validExpedition} from '../expedition.mjs';
import {act,endRound} from '../sim.mjs';
for(const fixture of [legacy,current,latest])test('Full recorded catalog-'+fixture.catalog+' expedition remains reproducible',()=>{
 const r=newExpedition(fixture.seed,fixture.catalog,fixture.job);
 assert.ok(validExpedition(r));
 for(let i=0;i<fixture.battles.length;i++){
  const b=fixture.battles[i];assert.equal(r.node,b.node);
  for(const step of b.trace){assert.equal(r.battle.outcome,null);r.battle.events=[];if(step[0]==='end')assert.ok(endRound(r.battle));else assert.ok(act(r.battle,...step).ok);}
  assert.equal(r.battle.outcome,'victory');assert.equal(r.battle.round,b.round);
  assert.ok(settleBattle(r));assert.equal(Object.values(r.hp).reduce((a,b)=>a+b,0),b.hp);
  assert.ok(validExpedition(r));assert.deepEqual(rewardOptions(r),b.offers);assert.ok(chooseReward(r,b.choice));assert.ok(validExpedition(r));
  if(i<fixture.battles.length-1){assert.ok(enterNode(r,fixture.battles[i+1].node));assert.ok(validExpedition(r));}
 }
 assert.equal(r.status,'victory');assert.deepEqual(r.modifiers,fixture.build);
});
