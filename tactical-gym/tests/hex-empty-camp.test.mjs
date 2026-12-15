import test from 'node:test';import assert from 'node:assert/strict';
import {newExpedition,settleBattle,chooseReward,campOptions,chooseCamp,routeOptions,enterNode,expeditionCheckpoint,validExpedition} from '../hex-expedition.mjs';
import {departEmptyCamp} from '../hex-camp-presentation.mjs';
test('E4D empty camp departure matches manual leave and preserves all real opportunities',()=>{
 let empty=0,nonempty=0,afterPurchase=0;
 for(const length of [12,24,36])for(const seed of [7,17,43,79]){
  const r=newExpedition(seed,null,length);
  for(let i=0;i<length;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===length-1)break;
   let offers=campOptions(r);
   const purchase=offers.find(o=>o.id.startsWith('buy-')||o.id.startsWith('medic-'));
   if(purchase){assert.equal(departEmptyCamp(r),false);assert.ok(chooseCamp(r,purchase.id));offers=campOptions(r);afterPurchase++;}
   const before=expeditionCheckpoint(r),routes=routeOptions(r);
   if(offers.length===1&&offers[0].id==='leave'){
    const manual=structuredClone(before);assert.ok(chooseCamp(manual,'leave'));assert.equal(departEmptyCamp(r),true);assert.deepEqual(expeditionCheckpoint(r),expeditionCheckpoint(manual));assert.equal(departEmptyCamp(r),false);empty++;
   }else{
    assert.equal(departEmptyCamp(r),false);assert.deepEqual(expeditionCheckpoint(r),before);
    if(offers.length){nonempty++;assert.ok(chooseCamp(r,'leave'));}
   }
   assert.deepEqual(routeOptions(r),routes);assert.ok(validExpedition(r));assert.ok(enterNode(r,routes[0]));
  }
 }
 assert.ok(empty>0&&nonempty>0&&afterPurchase>0);
 console.log('E4D_CAMP '+JSON.stringify({empty,nonempty,afterPurchase}));
});
