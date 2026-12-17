// Hex-118: structural progression probe, not a combat solver.
// Synthetic victory trajectories retain real route, condition and reward generation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {baseAP,MODIFIERS} from '../hex-combat.mjs';
import {newExpedition,diverseMissionOffers,routeOptions,routePreview,enterNode,settleBattle,rewardOptions,chooseReward,campOptions,chooseCamp} from '../hex-expedition.mjs';
function metrics(b){
 const enemies=b.units.filter(u=>u.team==='enemy'&&u.hp>0), allies=b.units.filter(u=>u.team==='player'&&u.hp>0);
 const sum=(units,fn)=>units.reduce((n,u)=>n+fn(u),0);
 const heights=b.tiles.map(t=>t.h);
 return {enemyHP:sum(enemies,u=>u.hp),enemyAP:sum(enemies,baseAP),enemyCount:enemies.length,enemyKinds:new Set(enemies.map(u=>u.kind)).size,allyHP:sum(allies,u=>u.hp),allyAP:sum(allies,baseAP),heightSpan:Math.max(...heights)-Math.min(...heights),mud:b.tiles.filter(t=>t.surface==='mud').length,wall:b.tiles.filter(t=>t.surface==='wall').length,water:b.tiles.filter(t=>t.surface==='water').length,stones:b.modifiers.length,objective:b.objective?.kind??'elimination'};
}
function probe(length,seed,policy){
 const r=newExpedition(seed,null,length), rows=[{stage:0,node:r.node,condition:null,boss:false,...metrics(r.battle)}];
 for(let stage=1;stage<length;stage++){
  // Deliberately synthetic: no enemy phase, no simulated damage or victory proof.
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  const options=rewardOptions(r);
  const stones=options.filter(id=>Object.hasOwn(MODIFIERS,id));
  const choice=policy==='build'&&stones.length?stones[(seed+stage)%stones.length]:'skip';
  assert.ok(chooseReward(r,choice));
  if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
  const routes=routeOptions(r);assert.ok(routes.length);
  const before=JSON.stringify(r);
  for(const id of routes){
   const p=routePreview(r,id);assert.ok(p);assert.equal(JSON.stringify(r),before);
   const m=metrics(p.battle);
   assert.ok(m.enemyCount>0);assert.ok(m.allyHP>0);
   rows.push({stage,node:id,condition:p.condition,boss:p.boss,...m});
  }
  const id=routes[(seed+stage)%routes.length];assert.ok(enterNode(r,id));
 }
 return rows;
}
test('Hex-118 structural progression audit across lengths and build policies',()=>{
 for(const length of [12,24,36]){
  for(const policy of ['skip','build']){
   const rows=Array.from({length:12},(_,i)=>probe(length,i+1,policy)).flat();
   const keys=['enemyHP','enemyAP','enemyCount','enemyKinds','allyHP','allyAP','heightSpan','mud','wall','water','stones'];
   const report=[];
   for(let act=0;act<length/4;act++){
    for(const boss of [false,true]){
     const group=rows.filter(r=>Math.floor(r.stage/4)===act&&r.boss===boss);
     assert.ok(group.length);
     const summary={act:act+1,boss,offers:group.length,objectives:[...new Set(group.map(r=>r.objective))].sort(),conditions:[...new Set(group.map(r=>r.condition??'none'))].sort()};
     for(const k of keys){const a=group.map(r=>r[k]);assert.ok(a.every(Number.isFinite));summary[k]=[Math.min(...a),Math.round(a.reduce((s,n)=>s+n,0)/a.length*100)/100,Math.max(...a)];}
     report.push(summary);
    }
   }
   console.log('HEX118_PROGRESSION '+JSON.stringify({length,policy,metrics:'min/mean/max; route offers weighted equally, not unique encounters',report}));
  }
 }
});

test('new long expeditions stage advanced mission pools without rewriting old routes',()=>{
 const advanced=new Set(['demolish','construct','rescue','patrol']);
 let legacyAdvanced=0, laterAdvanced=0;
 for(let seed=1;seed<=32;seed++){
  const r=newExpedition(seed,null,36);r.status='route';
  for(const id of routeOptions(r))assert.ok(!advanced.has(routePreview(r,id).battle.objective?.kind));
  const old=structuredClone(r);delete old.progressionRules;
  for(const id of routeOptions(old))if(advanced.has(routePreview(old,id).battle.objective?.kind))legacyAdvanced++;
  r.stage=4;
  for(const id of routeOptions(r))assert.ok(!['construct','demolish'].includes(routePreview(r,id).battle.objective?.kind));
  r.stage=8;
  for(const id of routeOptions(r))if(advanced.has(routePreview(r,id).battle.objective?.kind))laterAdvanced++;
  for(const length of [12,24]){
   const short=newExpedition(seed,null,length);short.status='route';
   const legacy=structuredClone(short);delete legacy.progressionRules;
   for(const id of routeOptions(short))assert.ok(!advanced.has(routePreview(short,id).battle.objective?.kind));
  }
 }
 assert.ok(legacyAdvanced>0);assert.ok(laterAdvanced>0);
});

test('mission diversity preserves first seeded option and fills with distinct objectives where possible',()=>{
 const ordered=['foundation','stoneworks','earthenwall','lostcourier','waystones'];
 assert.deepEqual(diverseMissionOffers(ordered),['foundation','earthenwall','lostcourier']);
 assert.deepEqual(diverseMissionOffers(['foundation','stoneworks']),['foundation','stoneworks']);
 assert.deepEqual(diverseMissionOffers([]),[]);
});
test('new mission route choices retain legacy first choice and improve objective variety',()=>{
 for(const length of [24,36])for(let seed=1;seed<=32;seed++){
  const r=newExpedition(seed,null,length);r.status='route';r.stage=4;
  const legacy=structuredClone(r);delete legacy.replayRules;
  const old=routeOptions(legacy),offers=routeOptions(r);
  assert.equal(offers[0],old[0]);assert.equal(offers.length,old.length);
  const kinds=(run,ids)=>new Set(ids.map(id=>routePreview(run,id).battle.objective?.kind??'elimination')).size;
  assert.ok(kinds(r,offers)>=kinds(legacy,old));
  assert.deepEqual(routeOptions(r),offers);
  for(const id of offers){const clone=structuredClone(r);if(campOptions(clone).length)assert.ok(chooseCamp(clone,'leave'));const p=routePreview(clone,id);assert.ok(enterNode(clone,id));assert.deepEqual(p.battle,clone.battle);}
 }
});
