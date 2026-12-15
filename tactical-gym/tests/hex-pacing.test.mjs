import test from 'node:test';import assert from 'node:assert/strict';import {objectiveEligible,diverseCombatOffers,newExpedition,settleBattle,chooseReward,rewardPreview,campOptions,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';import {pacingProbe} from '../tools/audit-hex-pacing.mjs';import {lessonState} from '../hex-training.mjs';import {objectiveInfo} from '../hex-encounters.mjs';
test('objective eligibility excludes impossible objectives with missing heroes',()=>{assert.equal(objectiveEligible('foundation',{v:12,r:8,g:0}),false);assert.equal(objectiveEligible('lostcourier',{v:12,r:8,g:0}),false);assert.equal(objectiveEligible('triad',{v:12,r:8,g:0}),false);assert.equal(objectiveEligible('dualward',{v:12,r:0,g:0}),false);assert.equal(objectiveEligible('ridge',{v:12,r:0,g:0}),true);assert.equal(newExpedition().objectiveEligibility,1);});
test('training objectives render without a campaign encounter entry',()=>{assert.match(objectiveInfo(lessonState('lesson-earthworks')).goal,/Raise/);assert.match(objectiveInfo(lessonState('lesson-extract')).goal,/exit/);});
test('synthetic pacing contract covers all three expedition lengths',()=>{for(const length of [12,24,36]){const r=pacingProbe(length,17,'build');assert.equal(r.rows.length,length);assert.equal(r.rows.filter(x=>x.stage%4===3).length,length/4);}});


// S05-E1: exercise the actual expedition rhythm without simulating combat.
test('act cadence preserves recovery boundaries and objective slots across expedition lengths',()=>{
 for(const length of [12,24,36]){
  const r=newExpedition(17,null,length);let camps=0,bosses=0,missions=0;
  for(let i=0;i<length;i++){
   assert.equal(r.stage,i);
   if(i%4===1){assert.ok(r.battle.objective);missions++;}
   if(i%4===3)bosses++;
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===length-1){assert.equal(r.status,'victory');assert.deepEqual(campOptions(r),[]);assert.deepEqual(routeOptions(r),[]);break;}
   const camp=campOptions(r);
   if(length>=24&&i%4!==3){assert.ok(camp.some(x=>x.id==='leave'));assert.ok(chooseCamp(r,'leave'));camps++;}else assert.equal(camp.length,0);
   const routes=routeOptions(r);assert.ok(routes.length);assert.equal(new Set(routes).size,routes.length);
   assert.ok(routes.every(id=>objectiveEligible(id,r.hp)));assert.ok(enterNode(r,routes[0]));
  }
  assert.equal(bosses,length/4);assert.equal(missions,length/4);assert.equal(camps,length>=24?length*3/4:0);
  assert.equal(r.history.length,length);assert.equal(r.rewards.length,length);
 }
});


// S05-E2: isolate recovery economy from combat difficulty and reward RNG.
test('recovery marginal value respects missing HP, fallen heroes and act boundaries',()=>{
 for(const length of [12,24,36]){
  for(const stage of [0,3,length-1]){
   for(const node of ['ridge','survive']){
    const r=newExpedition(17,null,length);r.stage=stage;r.node=node;r.status='reward';r.hp={v:2,r:0,g:6};
    const before=JSON.stringify(r),skip=rewardPreview(r,'skip'),recover=rewardPreview(r,'recover');
    assert.equal(JSON.stringify(r),before);
    if(stage===3){assert.deepEqual(skip,{v:12,r:4,g:9});assert.deepEqual(recover,skip);}
    else if(stage===length-1){assert.deepEqual(skip,{v:2,r:0,g:6});assert.deepEqual(recover,{v:node==='survive'?9:7,r:0,g:9});}
    else{assert.deepEqual(skip,{v:5,r:0,g:9});assert.deepEqual(recover,{v:node==='survive'?12:10,r:0,g:9});}
    for(const [id,expected] of [['skip',skip],['recover',recover]]){
     const clone=structuredClone(r);assert.ok(chooseReward(clone,id));assert.deepEqual(clone.hp,expected);
    }
   }
  }
 }
});

 test('combat freshness preserves candidates and seeded ties while preferring unfamiliar role compositions',()=>{
 const ordered=['quarry','causeway','terraces'];assert.deepEqual(diverseCombatOffers(ordered,[]),ordered);
 assert.deepEqual(diverseCombatOffers(ordered,['quarry']),['causeway','terraces','quarry']);
 assert.deepEqual(ordered,['quarry','causeway','terraces']);
 assert.equal(newExpedition().combatFreshness,1);
 });
