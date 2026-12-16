import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,routeOptions,routePreview,objectiveEligible} from '../hex-expedition.mjs';
import {encounterState,V15_ENCOUNTER_IDS} from '../hex-encounters.mjs';
import {PRODUCTION_LAYOUTS_V15} from '../hex-production-layouts-v15.mjs';
import {validState} from '../hex-combat.mjs';

test('V15 static encounters preserve screened geometry and historical gating',()=>{
 for(const row of PRODUCTION_LAYOUTS_V15){
  const id='v15-'+row.id;
  assert.throws(()=>encounterState(id,null,[],14));
  const s=encounterState(id,null,[],15);
  const expected=encounterState(row.base,null,[],14,row.layout);
  assert.deepEqual(s,{...expected,encounter:id});
  assert.ok(validState(s));
 }
});
test('V15 seeded route pool coverage, eligibility and previews',()=>{
 const offered=new Set(),counts={mission:0,combat:0};
 for(let seed=1;seed<=16;seed++){
  const r=newExpedition(seed,null,36);
  r.status='route';
  for(let stage=0;stage<35;stage++){
   r.stage=stage;r.layoutVersion=14;
   const old=routeOptions(r);
   r.layoutVersion=15;
   const options=routeOptions(r),next=stage+1;
   assert.deepEqual(routeOptions(r),options);
   if(next<4||next%4===3)assert.deepEqual(options,old);
   for(const id of options.filter(id=>V15_ENCOUNTER_IDS.includes(id))){
    offered.add(id);counts[next%4===1?'mission':'combat']++;
    assert.ok(objectiveEligible(id,r.hp));
    const p=routePreview(r,id);
    assert.ok(validState(p.battle),id);
    assert.equal(p.battle.encounter,id);
    assert.equal(p.stage,next);
   }
   const hp=r.hp;r.hp={...hp,g:0};
   for(const id of routeOptions(r))assert.ok(objectiveEligible(id,r.hp),id);
   r.hp=hp;
  }
 }
 console.log('S05_E7E5_COVERAGE '+JSON.stringify({offered:offered.size,total:V15_ENCOUNTER_IDS.length,counts,missing:V15_ENCOUNTER_IDS.filter(id=>!offered.has(id))}));
 assert.ok(counts.mission>0&&counts.combat>0);
});
