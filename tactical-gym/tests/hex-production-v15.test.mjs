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
 assert.deepEqual(V15_ENCOUNTER_IDS.filter(id=>!offered.has(id)),[],'Registered encounters never offered in seeded campaign routes');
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
 assert.deepEqual(V15_ENCOUNTER_IDS.filter(id=>!entered.has(id)),[],'Registered encounters never entered during sampled progression');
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
 const ids=[...V15_ENCOUNTER_IDS],sources=new Map(PRODUCTION_LAYOUTS_V15.map(row=>['v15-'+row.id,row]));
 const library=ids.map(id=>{
  const row=sources.get(id)??sources.get(id.replace(/-elimination$/,''));
  assert.ok(row,'No source geometry for '+id);
  const {radius,omit=[]}=row.layout;
  const distance=([q,r])=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
  const state=encounterState(id,null,[],15);
  assert.ok(validState(state),id);
  assert.equal(Object.keys(state.tiles).length,1+3*radius*(radius+1)-omit.length,id);
  return {id,archetype:row.archetype,objective:state.objective?.kind??'elimination',adaptation:id.endsWith('-elimination'),tiles:Object.keys(state.tiles).length,interior:omit.some(p=>distance(p)<radius),perimeter:omit.some(p=>distance(p)===radius)};
 });
 const byId=new Map(library.map(row=>[row.id,row]));
 assert.equal(byId.size,ids.length);
 const exposure=[];
 for(const length of [12,24,36]){
  const counts={},sizes={};let offers=0;
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);r.status='route';
   for(let stage=0;stage<length-1;stage++){
    r.stage=stage;
    for(const id of routeOptions(r)){
     if(!id.startsWith('v15-'))continue;
     const row=byId.get(id);assert.ok(row,'Offered expanded encounter missing from audit: '+id);
     assert.equal(row.objective==='elimination',(stage+1)%4!==1,'Wrong slot type for '+id);
     counts[id]=(counts[id]??0)+1;sizes[row.tiles]=(sizes[row.tiles]??0)+1;offers++;
    }
   }
  }
  assert.ok(offers>0);
  assert.ok(Object.keys(counts).length>=20,'Expanded library coverage regressed for '+length);
  const missing=ids.filter(id=>!counts[id]);
  const missingAdaptations=library.filter(row=>row.adaptation&&!counts[row.id]).map(row=>row.id);
  assert.deepEqual(missingAdaptations,[],'Elimination adaptations missing from expedition length '+length);
  if(length>=24)assert.deepEqual(missing,[],'Expanded encounters missing from expedition length '+length);
  const newSeen=library.filter(row=>row.adaptation&&counts[row.id]).length;
  const topTwo=Object.values(counts).sort((a,b)=>b-a).slice(0,2).reduce((n,x)=>n+x,0)/offers;
  exposure.push({length,offers,distinct:Object.keys(counts).length,newSeen,topTwo,sizes,counts,missing});
 }
 console.log('A3_BATTLEFIELD_EXPOSURE '+JSON.stringify({library,exposure}));
});

test('A4 formation inventory measures authored player and enemy spacing',()=>{
 const distance=(a,b)=>Math.max(Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]),Math.abs(a[1]+a[2]-b[1]-b[2]));
 const pairs=units=>units.flatMap((a,i)=>units.slice(i+1).map(b=>distance(a,b)));
 const rows=PRODUCTION_LAYOUTS_V15.map(row=>{
  const {players,enemies}=row.layout;
  assert.equal(players.length,3,row.id);
  assert.ok(enemies.length>0,row.id);
  const positions=[...players,...enemies].map(u=>u.slice(1,3).join(','));
  assert.equal(new Set(positions).size,positions.length,row.id);
  const p=pairs(players),e=pairs(enemies);
  return {id:row.id,opening:row.opening,playerSpacing:p,enemySpacing:e.sort((a,b)=>a-b),nearest:Math.min(...players.flatMap(p=>enemies.map(e=>distance(p,e))))};
 });
 const openings={};
 for(const row of rows)openings[row.opening]=(openings[row.opening]??0)+1;
 console.log('A4_FORMATION_INVENTORY '+JSON.stringify({rows,openings,playerSignatures:new Set(rows.map(r=>r.playerSpacing.join(','))).size,enemySignatures:new Set(rows.map(r=>r.enemySpacing.join(','))).size}));
});
