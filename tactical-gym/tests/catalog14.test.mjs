import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,rewardOptions,chooseReward,settleBattle,enterNode,routeOptions,validExpedition,eligibleUpgrade,fullyShared13,JOB_STONES,CURRENT_CATALOG} from '../expedition.mjs';
import {MODIFIERS,copy} from '../sim.mjs';
import {specializationOffers} from './specialization-experiment.mjs';
test('Catalog 14 matches research Epic selector across seeded configurations',()=>{
 let changed=0;
 for(const job of [null,...JOB_STONES])for(let seed=1;seed<=64;seed++)for(let stage=0;stage<12;stage++){
  const a=newExpedition(seed,13,job);a.stage=stage;a.status='reward';a.node=stage%4===1?'defend':'ridge';
  if(seed%3===0)a.hp.r=0;
  const b={...copy(a),catalog:14},original=rewardOptions(a),snapshot=copy(b),actual=rewardOptions(b);
  assert.deepEqual(actual,specializationOffers(a,'epic'));
  assert.deepEqual(b,snapshot);assert.equal(actual.length,original.length);assert.equal(new Set(actual).size,actual.length);
  for(const id of actual.filter(k=>MODIFIERS[k])){assert.ok(eligibleUpgrade(b,id));assert.equal(fullyShared13(id,b.modifiers),false);}
  assert.deepEqual(actual.filter(k=>MODIFIERS[k]?.job),original.filter(k=>MODIFIERS[k]?.job));
  if(![1,3,5,7,9].includes(stage))assert.deepEqual(actual,original);
  changed+=actual.some(k=>!original.includes(k));
 }
 assert.ok(changed>0);
});
test('Catalog 14 strategic checkpoints validate a targeted Epic selection',()=>{
 let found=false;
 for(let seed=1;seed<=64&&!found;seed++){
  const r=newExpedition(seed,14,'guardian');assert.ok(validExpedition(r));
  for(let i=0;i<2;i++){
   for(const u of r.battle.units)if(u.team==='enemy')u.hp=0;
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(validExpedition(r));
   const offers=rewardOptions(r),legacy=rewardOptions({...r,catalog:13});
   const target=offers.find(k=>MODIFIERS[k]?.requires&&!legacy.includes(k));
   const choice=target??'skip';assert.ok(chooseReward(r,choice));assert.ok(validExpedition(r));
   assert.ok(enterNode(r,routeOptions(r)[0]));assert.ok(validExpedition(r));
   if(target){found=true;break;}
  }
 }
 assert.ok(found);
});
test('Catalog 14 is the default while every previous catalog constructs valid checkpoints',()=>{
 assert.equal(CURRENT_CATALOG,14);assert.equal(newExpedition(1).catalog,14);
 for(let c=1;c<=14;c++)assert.ok(validExpedition(newExpedition(1,c)));
});
