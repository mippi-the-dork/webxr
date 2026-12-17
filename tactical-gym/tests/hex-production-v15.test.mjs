import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,routeOptions,routePreview,objectiveEligible,settleBattle,chooseReward,rewardOptions,campOptions,chooseCamp,enterNode,validExpedition,encounterEntry} from '../hex-expedition.mjs';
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
   if(next%4===3)assert.deepEqual(options,old);
   if(next<4&&next%4===1)for(const id of options)assert.ok(!['construct','demolish','rescue','patrol'].includes(routePreview(r,id).battle.objective?.kind));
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

test('V15 full expedition progression and JSON save round trips',()=>{
 const entered=new Set();let transitions=0;
 for(let seed=1;seed<=8;seed++){
  let r=newExpedition(seed,null,36);r.layoutVersion=15;
  for(let stage=0;stage<36;stage++){
   assert.equal(r.stage,stage);
   assert.ok(validExpedition(r));
   r.battle.outcome='victory';
   assert.ok(settleBattle(r));
   const rewards=rewardOptions(r);
   assert.ok(chooseReward(r,rewards.includes('recover')?'recover':rewards[0]));
   if(stage===35){assert.equal(r.status,'victory');break;}
   for(let i=0;campOptions(r).length&&i<4;i++){
    const offers=campOptions(r);
    assert.ok(chooseCamp(r,offers.find(o=>o.id==='leave')?.id??offers[0].id));
   }
   assert.equal(campOptions(r).length,0);
   const options=routeOptions(r);
   assert.ok(options.length);
   const fresh=options.filter(id=>V15_ENCOUNTER_IDS.includes(id)&&!entered.has(id));
   const id=fresh[0]??options[(seed+stage)%options.length];
   const preview=routePreview(r,id);
   assert.ok(enterNode(r,id));
   assert.deepEqual(r.battle,preview.battle);
   if(V15_ENCOUNTER_IDS.includes(id))entered.add(id);
   const restored=JSON.parse(JSON.stringify(r));
   assert.ok(validExpedition(restored));
   assert.deepEqual(restored.battle,encounterEntry(restored));
   r=restored;transitions++;
  }
 }
 assert.equal(transitions,280);
 assert.ok(entered.size>0);
 console.log('S05_E7E8_PROGRESSION '+JSON.stringify({transitions,entered:entered.size,missing:V15_ENCOUNTER_IDS.filter(id=>!entered.has(id))}));
});

test('V15 production activation covers every new expedition length',()=>{
 for(const length of [12,24,36]){
  const r=newExpedition(17,null,length);
  assert.equal(r.layoutVersion,15);
  assert.ok(validExpedition(r));
  assert.deepEqual(r.battle,encounterEntry(r));
  assert.deepEqual(r.battle.tiles,encounterState('ridge',null,[],14).tiles);
 }
});

test('A3 production battlefield footprint and route exposure across expedition lengths',()=>{
 const ids=[...V15_ENCOUNTER_IDS],library=PRODUCTION_LAYOUTS_V15.map(row=>{
  const {radius,omit=[]}=row.layout;
  const distance=([q,r])=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
  const state=encounterState('v15-'+row.id,null,[],15);
  assert.equal(Object.keys(state.tiles).length,1+3*radius*(radius+1)-omit.length);
  return {id:'v15-'+row.id,archetype:row.archetype,tiles:Object.keys(state.tiles).length,interior:omit.some(p=>distance(p)<radius),perimeter:omit.some(p=>distance(p)===radius)};
 });
 const exposure=[];
 for(const length of [12,24,36]){
  const counts={},sizes={};let offers=0;
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);r.status='route';
   for(let stage=0;stage<length-1;stage++){
    r.stage=stage;
    for(const id of routeOptions(r)){
     const row=library.find(x=>x.id===id);if(!row)continue;
     counts[id]=(counts[id]??0)+1;sizes[row.tiles]=(sizes[row.tiles]??0)+1;offers++;
    }
   }
  }
  assert.ok(offers>0);
  assert.ok(Object.keys(counts).length>=20,'Expanded library coverage regressed for '+length);
  exposure.push({length,offers,distinct:Object.keys(counts).length,sizes,counts,missing:ids.filter(id=>!counts[id])});
 }
 console.log('A3_BATTLEFIELD_EXPOSURE '+JSON.stringify({library,exposure}));
});
