import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,rewardOptions,eligibleUpgrade,JOB_STONES} from '../expedition.mjs';
import {MODIFIERS,copy} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
import {replacementOffers,compareTrajectory} from './reward-selector-experiment.mjs';
test('Replacement selector preserves all nonredundant offers, eligibility and original state',()=>{
 let replaced=0;
 for(const job of [null,...JOB_STONES])for(let seed=1;seed<=64;seed++){
  const r=newExpedition(seed,12,job);r.status='reward';r.stage=5;r.node='defend';
  const before=copy(r),original=rewardOptions(r),next=replacementOffers(r);
  assert.deepEqual(r,before);assert.deepEqual(next,replacementOffers(r));
  assert.equal(new Set(next).size,next.length);
  assert.ok(next.includes('recover')&&next.includes('skip'));
  for(const id of next.filter(k=>MODIFIERS[k])){assert.ok(eligibleUpgrade(r,id));assert.equal(rewardContext(id,r.modifiers).fullyShared,false);}
  for(const id of original.filter(k=>!MODIFIERS[k]||!rewardContext(k,r.modifiers).fullyShared))assert.ok(next.includes(id));
  replaced+=original.filter(k=>MODIFIERS[k]&&rewardContext(k,r.modifiers).fullyShared).length;
 }
 assert.ok(replaced>0);
});
test('Replacement selector preserves boss job options and excludes fallen heroes',()=>{
 for(let seed=1;seed<=32;seed++){
  const r=newExpedition(seed,12,'guardian');r.status='reward';r.stage=3;r.hp.r=0;
  const next=replacementOffers(r),original=rewardOptions(r);
  assert.deepEqual(next.filter(k=>MODIFIERS[k]?.job),original.filter(k=>MODIFIERS[k]?.job));
  assert.ok(next.every(k=>!MODIFIERS[k]||MODIFIERS[k].unit!=='r'));
 }
});
test('Synthetic comparison is deterministic and completes all twelve stages',()=>{
 for(const health of ['full','pressure'])for(const selector of ['control','replacement']){
  const a=compareTrajectory(42,'runesmith',selector,'avoid-shared',health);
  assert.deepEqual(a,compareTrajectory(42,'runesmith',selector,'avoid-shared',health));assert.equal(a.rows.length,12);
  for(const row of a.rows){assert.ok(row.choice==='recover'||row.choice==='skip'||row.entries.some(e=>e.id===row.choice));if(selector==='replacement')assert.ok(row.entries.every(e=>!e.shared));}
 }
});
