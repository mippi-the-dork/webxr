import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {newExpedition,encounterEntry,validExpedition,routeOptions,routePreview,enterNode,settleBattle,chooseReward,campOptions,chooseCamp,expeditionCheckpoint} from '../hex-expedition.mjs';
import {refugeExperiment} from '../hex-refuge-experiments.mjs';
import {unit} from '../hex-combat.mjs';
test('E6D1 V12 Refuge matches accepted experiment and preserves V11',()=>{
 const old=encounterState('refuge',null,[],11),next=encounterState('refuge',null,[],12);
 assert.deepEqual(old,refugeExperiment('control'));
 assert.deepEqual(next,refugeExperiment('vanguard-open-center'));
 assert.equal(next.tiles.length,19);
 assert.deepEqual(next.coordinates,old.coordinates);
 assert.deepEqual(next.objective,old.objective);
 assert.deepEqual(next.units.filter(u=>u.team==='enemy'),old.units.filter(u=>u.team==='enemy'));
 assert.deepEqual(next.coordinates[unit(next,'v').pos],[-1,-1]);
 const center=next.coordinates.findIndex(([q,r])=>q===0&&r===0);
 assert.equal(old.tiles[center].wall,true);assert.equal(next.tiles[center].wall,false);
 for(const id of Object.keys(ENCOUNTERS).filter(id=>id!=='refuge'))assert.deepEqual(encounterState(id,null,[],12),encounterState(id,null,[],11),id);
});
test('E6D1 new expeditions use V15 and saved V11 encounter entry remains stable',()=>{
 for(const length of [12,24,36]){
  const fresh=newExpedition(42,null,length);
  assert.equal(fresh.layoutVersion,length===36?15:14);assert.ok(validExpedition(fresh));
  const old=JSON.parse(JSON.stringify({...fresh,layoutVersion:11}));assert.ok(validExpedition(old));
  for(const [run,version] of [[fresh,fresh.layoutVersion],[old,11]]){
   const entry=encounterEntry({...run,node:'refuge'});
   const expected=encounterState('refuge',run.hp,run.modifiers,version);
   assert.deepEqual(entry.tiles,expected.tiles);
   assert.deepEqual(entry.units,expected.units);
  }
 }
});

test('E6D3 V12 Refuge route preview and saved entry agree under real campaign conditions',()=>{
 const observed=new Set();
 for(const version of [11,12])for(const seed of [1,17,31,53,79,101]){
  let r=newExpedition(seed,null,36);r.layoutVersion=version;
  for(let i=0;i<36;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===35)break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r),id=options.includes('refuge')?'refuge':options[seed%options.length];
   const before=JSON.stringify(r),preview=routePreview(r,id);
   assert.equal(JSON.stringify(r),before);
   assert.ok(enterNode(r,id));assert.deepEqual(r.battle,preview.battle);
   if(id==='refuge'){
    observed.add(version);
    assert.deepEqual(r.battle.coordinates[unit(r.battle,'v').pos],version===12?[-1,-1]:[-1,0]);
    r=JSON.parse(JSON.stringify(expeditionCheckpoint(r)));assert.ok(validExpedition(r));
    assert.equal(r.layoutVersion,version);assert.deepEqual(encounterEntry(r),r.battle);
   }
  }
 }
 assert.deepEqual([...observed].sort(),[11,12]);
});

test('E6D18 V13 changes only accepted Storm Court elevation',()=>{
 for(const id of Object.keys(ENCOUNTERS)){
  const expected=encounterState(id,null,[],12);
  if(id==='stormcourt'){
   const p=expected.coordinates.findIndex(([q,r])=>q===3&&r===0);
   assert.ok(p>=0);assert.equal(expected.tiles[p].h,0);expected.tiles[p].h=1;
  }
  assert.deepEqual(encounterState(id,null,[],13),expected,id);
 }
 for(const length of [12,24,36]){
  const fresh=newExpedition(42,null,length);
  assert.equal(fresh.layoutVersion,length===36?15:14);assert.ok(validExpedition(fresh));
  for(const version of [11,12,13]){
   const run={...fresh,layoutVersion:version,node:'stormcourt'};
   const expected=encounterState('stormcourt',run.hp,run.modifiers,version);
   const entry=encounterEntry(run);
   assert.deepEqual(entry.tiles,expected.tiles);assert.deepEqual(entry.units,expected.units);
  }
 }
});

test('E6D19 V12 and V13 Storm Court route preview and saved entry agree',()=>{
 const observed=new Set();
 for(const version of [12,13])for(const seed of [1,17,31,53,79,101]){
  let r=newExpedition(seed,null,36);r.layoutVersion=version;
  for(let i=0;i<36;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===35)break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r),id=options.includes('stormcourt')?'stormcourt':options[seed%options.length];
   const before=JSON.stringify(r),preview=routePreview(r,id);
   assert.equal(JSON.stringify(r),before);
   assert.ok(enterNode(r,id));assert.deepEqual(r.battle,preview.battle);
   if(id==='stormcourt'){
    observed.add(version);
    const p=r.battle.coordinates.findIndex(([q,r])=>q===3&&r===0);
    // Encounter conditions may change elevations; compare the authoritative conditioned preview.
    assert.ok(p>=0);assert.equal(r.battle.tiles[p].h,preview.battle.tiles[p].h);
    r=JSON.parse(JSON.stringify(expeditionCheckpoint(r)));assert.ok(validExpedition(r));
    assert.equal(r.layoutVersion,version);assert.deepEqual(encounterEntry(r),r.battle);
   }
  }
 }
 assert.deepEqual([...observed].sort(),[12,13]);
});

test('E6D27 V14 Far Haven matches accepted rescue corridor and preserves V13',async()=>{
 const {tunedLargeCandidate}=await import('../hex-spatial-candidates.mjs');
 for(const id of Object.keys(ENCOUNTERS)){
  const expected=id==='farhaven'?tunedLargeCandidate('haven'):encounterState(id,null,[],13);
  assert.deepEqual(encounterState(id,null,[],14),expected,id);
 }
 for(const [hp,mods] of [[{v:8,r:5,g:6},[]],[{v:12,r:8,g:9},['sentineljob','pathfinder','lifebinder']],[{v:12,r:8,g:9},['tempo-v','reserve-r']]]){
  assert.deepEqual(encounterState('farhaven',hp,mods,14),tunedLargeCandidate('haven',hp,mods));
 }
});
test('E6D27 V13 and V14 Far Haven route preview and saved entry agree',()=>{
 const observed=new Set();
 for(const version of [13,14])for(let seed=1;seed<=128&&!observed.has(version);seed++){
  let r=newExpedition(seed,null,36);r.layoutVersion=version;
  for(let i=0;i<36;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(i===35)break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r),id=options.includes('farhaven')?'farhaven':options[seed%options.length];
   const before=JSON.stringify(r),preview=routePreview(r,id);
   assert.equal(JSON.stringify(r),before);
   assert.ok(enterNode(r,id));assert.deepEqual(r.battle,preview.battle);
   if(id==='farhaven'){
    observed.add(version);
    assert.equal(r.battle.objective.kind,'rescue');assert.equal(r.battle.objective.limit,7);
    assert.equal(r.battle.objective.escort,'g');
    r=JSON.parse(JSON.stringify(expeditionCheckpoint(r)));assert.ok(validExpedition(r));
    assert.equal(r.layoutVersion,version);assert.deepEqual(encounterEntry(r),r.battle);
    console.log('S05_E6D28_FAR_HAVEN '+JSON.stringify({version,seed,stage:r.stage,condition:r.condition??null}));break;
   }
  }
 }
 assert.deepEqual([...observed].sort(),[13,14]);
});
