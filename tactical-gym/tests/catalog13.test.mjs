import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,CURRENT_CATALOG,fullyShared13,rewardOptions,chooseReward,eligibleUpgrade,JOB_STONES,validExpedition,settleBattle,enterNode,routeOptions} from '../expedition.mjs';
import {replacementOffers} from './reward-selector-experiment.mjs';
import {MODIFIERS,copy,unit} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
test('Catalog 13 matches the tested replacement selector across seeded draws',()=>{
 let replaced=0;
 for(const job of [null,...JOB_STONES])for(let seed=1;seed<=64;seed++)for(const stage of [1,3,5,7,10,11]){
  const a=newExpedition(seed,12,job);a.stage=stage;a.node=stage===1||stage===5?'defend':'warden';a.status='reward';
  if(seed%3===0)a.hp.r=0;
  const b={...copy(a),catalog:13},original=rewardOptions(a),actual=rewardOptions(b);
  assert.deepEqual(actual,replacementOffers(a));
  assert.equal(new Set(actual).size,actual.length);
  for(const id of actual.filter(k=>MODIFIERS[k])){assert.ok(eligibleUpgrade(b,id));assert.equal(rewardContext(id,b.modifiers).fullyShared,false);}
  replaced+=original.filter(k=>MODIFIERS[k]&&rewardContext(k,b.modifiers).fullyShared).length;
 }
 assert.ok(replaced>0);
});
test('Catalog 13 accepts new checkpoints and validates a settled reward and route',()=>{
 const r=newExpedition(1,13,'guardian');assert.ok(validExpedition(r));
 for(const u of r.battle.units)if(u.team==='enemy')u.hp=0;
 r.battle.outcome='victory';
 assert.ok(settleBattle(r));assert.ok(validExpedition(r));
 const id=rewardOptions(r).find(k=>MODIFIERS[k]);assert.ok(id);assert.ok(chooseReward(r,id));assert.ok(validExpedition(r));
 assert.ok(enterNode(r,routeOptions(r)[0]));assert.ok(validExpedition(r));
});
test('Catalog 13 rejects a formerly offered fully shared reward',()=>{
 let found=false;
 for(let seed=1;seed<=64;seed++){
  const r=newExpedition(seed,12,'guardian');r.status='reward';r.stage=1;r.node='defend';
  if(!rewardOptions(r).includes('stance'))continue;
  assert.ok(chooseReward(copy(r),'stance'));
  const next={...copy(r),catalog:13};const snapshot=copy(next);assert.equal(chooseReward(next,'stance'),false);assert.deepEqual(next,snapshot);found=true;
 }
 assert.ok(found);
});

test('Default expedition uses catalog 13 and explicit legacy catalog remains supported',()=>{assert.equal(CURRENT_CATALOG,13);assert.equal(newExpedition(42).catalog,13);assert.ok(validExpedition(newExpedition(42)));for(let c=1;c<=12;c++){const r=newExpedition(42,c);assert.equal(r.catalog,c);assert.ok(validExpedition(r));}});
test('Frozen catalog 13 redundancy contract agrees with existing presentation for every pair',()=>{for(const id of Object.keys(MODIFIERS))for(const other of Object.keys(MODIFIERS)){assert.equal(fullyShared13(id,[other]),rewardContext(id,[other]).fullyShared,id+' / '+other);}});
